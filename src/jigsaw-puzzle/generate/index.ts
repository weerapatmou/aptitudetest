import type {
  AssembledOption,
  Difficulty,
  DistractorKind,
  JigsawPiece,
  JigsawPuzzle,
  Polygon,
  Settings,
} from '../types';
import { DISTRACTOR_EXPLANATIONS } from '../types';
import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { polygonBounds } from '../../rotation-puzzle/generate/geometry';
import { generateDistinctSession } from '@/shared/coverage';
import { pickTargetOfKind, type TargetKind } from '../../polygon-assembly-puzzle/generate/target';
import { sliceWithTree, trySliceTarget, type Slicing } from '../../polygon-assembly-puzzle/generate/slice';
import {
  area,
  areaCentroid,
  hausdorff,
  multisetWithin,
  shapeDistance,
} from '../../polygon-assembly-puzzle/generate/shapeMetrics';
import { JIGSAW_SPEC, OPTION_PAD } from '../difficulty';
import { layoutPieces } from './layout';
import { moveLeafCut } from './distractors';

const OPTION_COUNT = 4;
const MAX_ATTEMPTS = 60;
/** A region "matches" a question piece when a turn brings it within this many units. */
export const MATCH_TOL = 3;

export function attemptSeed(seed: number, attempt: number): number {
  return attempt === 0 ? seed >>> 0 : (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;
}

function toPieces(polys: Polygon[]): JigsawPiece[] {
  return polys.map((poly) => {
    const c = areaCentroid(poly);
    return {
      polygon: poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y })),
      displayCenter: { x: 0, y: 0 },
      displayRotation: 0,
      displayScale: 1,
      assembledCenter: { x: c.x, y: c.y },
      assembledRotation: 0,
      assembledFlipped: false,
      defective: false,
    };
  });
}

/** Mark the option's regions that no question piece matches (shown in the review). */
function markMismatches(option: JigsawPiece[], question: Polygon[]): void {
  for (const p of option) {
    const a = area(p.polygon);
    p.defective = !question.some(
      (q) =>
        Math.abs(area(q) - a) < 0.08 * a &&
        shapeDistance(q, p.polygon, { cap: MATCH_TOL }) < MATCH_TOL,
    );
  }
}

type Candidate = { polys: Polygon[]; kind: DistractorKind | 'correct' };

/**
 * How far the option's cut pattern is from the correct one, in place: the
 * largest Hausdorff distance between a correct piece and the option region
 * that overlaps it most (pieces kept by a moved-cut option score 0).
 */
export function cutLineShift(correct: Polygon[], option: Polygon[]): number {
  let worst = 0;
  for (const c of correct) {
    let best = Infinity;
    for (const o of option) best = Math.min(best, hausdorff(c, o, best));
    worst = Math.max(worst, best);
  }
  return worst;
}

function freshDistractors(target: Polygon, n: number, rng: Rng): Candidate[] | null {
  const out: Candidate[] = [];
  for (let k = 0; k < 12 && out.length < OPTION_COUNT - 1; k++) {
    const polys = trySliceTarget(target, n, rng, 3);
    if (polys) out.push({ polys, kind: 'different-cut' });
  }
  return out.length === OPTION_COUNT - 1 ? out : null;
}

/**
 * Balanced 2×2 design on two leaf cuts c1, c2: (c1,c2) correct, (c1′,c2),
 * (c1,c2′), (c1′,c2′). Each cut position appears in exactly two options, so
 * "pick the cut pattern most options agree on" finds nothing.
 */
function movedDistractors(
  slicing: Slicing,
  width: number,
  lo: number,
  hi: number,
  rng: Rng,
): Candidate[] | null {
  if (slicing.leafCuts.length < 2) return null;
  const [c1, c2] = rng.shuffle(slicing.leafCuts.slice());
  const m1 = moveLeafCut(c1!.parent, c1!.chord, lo, hi, width, rng);
  if (!m1) return null;
  const m2 = moveLeafCut(c2!.parent, c2!.chord, lo, hi, width, rng);
  if (!m2) return null;
  const build = (use1: boolean, use2: boolean): Polygon[] =>
    slicing.pieces.map((p, i) => {
      if (use1 && i === c1!.pieceA) return m1[0];
      if (use1 && i === c1!.pieceB) return m1[1];
      if (use2 && i === c2!.pieceA) return m2[0];
      if (use2 && i === c2!.pieceB) return m2[1];
      return p;
    });
  return [
    { polys: build(true, false), kind: 'cut-moved' },
    { polys: build(false, true), kind: 'cut-moved' },
    { polys: build(true, true), kind: 'two-cuts-moved' },
  ];
}

function tryBuild(difficulty: Difficulty, kind: TargetKind, rng: Rng, id: string): JigsawPuzzle | null {
  const spec = JIGSAW_SPEC[difficulty];
  const raw = pickTargetOfKind(kind, rng).polygon;
  const target = raw.map((p) => ({ x: p.x * spec.targetScale, y: p.y * spec.targetScale }));
  const b = polygonBounds(target);
  const width = Math.max(b.maxX - b.minX, b.maxY - b.minY);

  let slicing: Slicing | null = null;
  for (let k = 0; k < 4 && !slicing; k++) {
    const s = sliceWithTree(target, spec.pieces, rng);
    if (s && (spec.distractor === 'fresh' || s.leafCuts.length >= 2)) slicing = s;
  }
  if (!slicing) return null;

  const wrong = spec.distractor === 'fresh'
    ? freshDistractors(target, spec.pieces, rng)
    : movedDistractors(slicing, width, spec.move[0], spec.move[1], rng);
  if (!wrong) return null;

  // Answer key: every wrong option's cut lines visibly differ in place, its regions
  // can't be matched to the pieces (rotation-invariant, no flipping), and no two
  // options look alike.
  const all: Candidate[] = [{ polys: slicing.pieces, kind: 'correct' }, ...wrong];
  for (let i = 1; i < all.length; i++) {
    if (cutLineShift(slicing.pieces, all[i]!.polys) < spec.minShift) return null;
    if (multisetWithin(slicing.pieces, all[i]!.polys, spec.minShapeDiff)) return null;
    for (let j = 1; j < i; j++) {
      if (multisetWithin(all[j]!.polys, all[i]!.polys, spec.minShapeDiff / 2)) return null;
    }
  }

  const questionPieces = rng.shuffle(toPieces(slicing.pieces));
  layoutPieces(questionPieces, rng);
  const questionShapes = questionPieces.map((p) => p.polygon);

  const options: AssembledOption[] = all.map((c) => {
    const pieces = toPieces(c.polys);
    if (c.kind !== 'correct') markMismatches(pieces, questionShapes);
    return {
      pieces,
      isCorrect: c.kind === 'correct',
      distractorKind: c.kind,
      explanation: DISTRACTOR_EXPLANATIONS[c.kind],
    };
  });
  // The review must be able to point at the fault: a wrong option whose every region
  // happens to match some piece (only the combination is wrong) teaches nothing — retry.
  if (options.some((o) => !o.isCorrect && !o.pieces.some((p) => p.defective))) return null;
  const correctOption = options[0]!;
  const shuffled = rng.shuffle(options);
  return {
    id,
    difficulty,
    questionPieces,
    options: shuffled,
    correctIndex: shuffled.indexOf(correctOption),
    pieceCount: spec.pieces,
    targetKind: kind,
    targetPolygon: target,
    viewSide: width * (1 + 2 * OPTION_PAD),
  };
}

/**
 * One jigsaw item. Rejected candidates are rebuilt from a derived seed, so a
 * seed always replays the same item. `kind` pins the target silhouette (the
 * sheet planner uses it to keep a sheet varied).
 */
export function generateJigsawPuzzle(
  difficulty: Difficulty,
  seed?: number,
  opts: { kind?: TargetKind; id?: string } = {},
): JigsawPuzzle {
  const base = seed ?? ((Math.random() * 0xffffffff) >>> 0);
  const spec = JIGSAW_SPEC[difficulty];
  const id = opts.id ?? `jigsaw-${base}`;
  const firstKind = opts.kind ?? makeRng(base).pick(spec.targetKinds);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng(attemptSeed(base, attempt + 1));
    const kind = attempt < MAX_ATTEMPTS / 2 ? firstKind : rng.pick(spec.targetKinds);
    const item = tryBuild(difficulty, kind, rng, id);
    if (item) return item;
  }
  throw new Error(`jigsaw: no valid ${difficulty} item for seed ${base}`);
}

type Plan = { difficulty: Difficulty; kind: TargetKind; seed: number };

/**
 * Plan a sheet from ONE rng seeded by the sheet seed: each question gets its own
 * derived seed, and the plan avoids repeating a level+silhouette inside a sheet.
 * (Sheets no longer use seed+i per question, so a new set never re-uses the
 * previous set's questions.)
 */
export function planSheet(settings: Settings, seed: number): Plan[] {
  const rng = makeRng(seed);
  const levels: Difficulty[] = ['easy', 'normal', 'hard'];
  return generateDistinctSession(
    settings.count,
    () => {
      const difficulty = settings.difficulty === 'mixed' ? rng.pick(levels) : settings.difficulty;
      const kind = rng.pick(JIGSAW_SPEC[difficulty].targetKinds);
      return { difficulty, kind, seed: (rng.next() * 0x100000000) >>> 0 };
    },
    planSignature,
    { retriesPerItem: 12 },
  );
}

function planSignature(p: Pick<Plan, 'difficulty' | 'kind'>): string {
  return `jigsaw:${p.difficulty}:${p.kind}`;
}

export function generateJigsawSheet(settings: Settings, seed: number): JigsawPuzzle[] {
  return planSheet(settings, seed).map((p, i) =>
    generateJigsawPuzzle(p.difficulty, p.seed, { kind: p.kind, id: `jg-${seed}-${i}` }),
  );
}

/** Signatures of a sheet without building it (cheap preview for the anti-repeat seed picker). */
export function previewSheetSignatures(settings: Settings, seed: number): string[] {
  return planSheet(settings, seed).map(planSignature);
}

export function signatureOf(puzzle: JigsawPuzzle): string {
  return planSignature({ difficulty: puzzle.difficulty, kind: puzzle.targetKind as TargetKind });
}
