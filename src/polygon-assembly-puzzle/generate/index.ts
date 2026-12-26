import type { AssemblyOption, AssemblyPuzzle, Difficulty, Mode, Polygon, ScatteredPiece } from '../types';
import { explain } from '../types';
import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import {
  ASSEMBLY_SPEC,
  CHIRAL_FLIP,
  CHIRAL_TRAP,
  MIN_FEATURE_PX,
  MIN_SLOT_PX,
  MIN_SHAPE_DIFF,
} from '../difficulty';
import { pickTargetOfKind, type TargetKind } from './target';
import { makeCorrectPieces, trySliceTarget } from './slice';
import { makeStage, scatterPieces } from './scatter';
import { alterPiece, clonePiece, pickAlterations, type Alteration, type AlterContext } from './distractors';
import { centered, diameter, mirrorDistance, mirrorX, multisetWithin } from './shapeMetrics';

const MAX_ATTEMPTS = 80;

/** Derived seed for retry `attempt` — a seed always replays the same item. */
export function attemptSeed(seed: number, attempt: number): number {
  return attempt === 0 ? seed >>> 0 : (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;
}

/** The target kind an item seed starts from (cheap; used for anti-repeat previews). */
export function kindForSeed(difficulty: Difficulty, seed: number): TargetKind {
  return makeRng(seed).pick(ASSEMBLY_SPEC[difficulty].targetKinds);
}

/** The pieces as the solver sees them (flips applied) — used to check the answer key. */
function shownShapes(pieces: ScatteredPiece[]): Polygon[] {
  return pieces.map((p) => (p.scatterFlipped ? mirrorX(p.polygon) : p.polygon));
}

function tryBuild(
  difficulty: Difficulty,
  mode: Mode,
  kind: TargetKind,
  rng: Rng,
): AssemblyPuzzle | null {
  const spec = ASSEMBLY_SPEC[difficulty];
  const N = spec.pieces;
  const raw = pickTargetOfKind(kind, rng).polygon;
  const targetPoly = raw.map((p) => ({ x: p.x * spec.targetScale, y: p.y * spec.targetScale }));
  const sliced = trySliceTarget(targetPoly, N, rng, 3);
  if (!sliced) return null;
  const master = makeCorrectPieces(sliced);
  const stage = makeStage(targetPoly, spec.stageFactor);
  const minUnits = (MIN_FEATURE_PX * stage.side) / MIN_SLOT_PX;

  const diam = master.map((p) => diameter(p.polygon));
  const mirrorD = master.map((p) => mirrorDistance(p.polygon));

  // Mirror OK: some pieces are shown flipped in every option (un-flipping is part of the task).
  const flipCount = mode === 'mirror' ? rng.int(spec.flips[0], spec.flips[1] + 1) : 0;
  const flippable = master
    .map((_, i) => i)
    .filter((i) => mirrorD[i]! >= Math.max(CHIRAL_FLIP * diam[i]!, minUnits * 0.75));
  if (flippable.length < flipCount) return null;

  // Substitutes: pieces from other slicings of the same target.
  const [alt1, alt2] = pickAlterations(mode, rng);
  let substitutes: Polygon[] = [];
  if (alt1 === 'substitution' || alt2 === 'substitution') {
    for (let k = 0; k < 4; k++) {
      const other = trySliceTarget(targetPoly, N + rng.int(-1, 2), rng, 2);
      if (other) substitutes = substitutes.concat(other.map(centered));
    }
  }

  const ctxFor = (i: number): AlterContext => ({
    rng,
    mode,
    scale: spec.scale,
    edge: spec.edge,
    angle: spec.angle,
    minUnits,
    substitutes,
    chiralTrap: CHIRAL_TRAP,
    mirrorDist: mirrorD[i]!,
  });

  // Two different pieces carry the two alterations (X → X′, Y → Y′).
  const pickAltered = (defect: Alteration, exclude: number): [number, ScatteredPiece] | null => {
    for (const i of rng.shuffle(master.map((_, k) => k))) {
      if (i === exclude) continue;
      const altered = alterPiece(master[i]!, defect, ctxFor(i));
      if (altered) return [i, altered];
    }
    return null;
  };
  const a1 = pickAltered(alt1, -1);
  if (!a1) return null;
  const a2 = pickAltered(alt2, a1[0]);
  if (!a2) return null;
  const [ix, xAlt] = a1;
  const [iy, yAlt] = a2;

  // Balanced 2×2 design: (X,Y) (X′,Y) (X,Y′) (X′,Y′). Every piece version appears in
  // exactly two of the four sets, so neither odd-one-out nor majority vote finds the answer.
  const build = (useX: boolean, useY: boolean): ScatteredPiece[] =>
    master.map((p, i) => {
      if (i === ix && useX) return clonePiece(xAlt);
      if (i === iy && useY) return clonePiece(yAlt);
      return clonePiece(p);
    });
  const sets: Array<{ pieces: ScatteredPiece[]; defects: Alteration[] }> = [
    { pieces: build(false, false), defects: [] },
    { pieces: build(true, false), defects: [alt1] },
    { pieces: build(false, true), defects: [alt2] },
    { pieces: build(true, true), defects: [alt1, alt2] },
  ];

  // Answer key check: no wrong set may be interchangeable with the right one.
  const allowMirror = mode === 'mirror';
  const correctShapes = shownShapes(sets[0]!.pieces);
  const minDiam = Math.min(...diam);
  for (const s of sets.slice(1)) {
    if (multisetWithin(correctShapes, shownShapes(s.pieces), MIN_SHAPE_DIFF * minDiam, { allowMirror })) return null;
  }

  // Flips (Mirror OK mode): the same number in every set, on chiral pieces.
  if (flipCount > 0) {
    for (const s of sets) {
      for (const i of rng.shuffle(flippable).slice(0, flipCount)) {
        s.pieces[i]!.scatterFlipped = !s.pieces[i]!.scatterFlipped;
      }
    }
  }

  for (const s of sets) {
    if (!scatterPieces(s.pieces, rng, stage, spec.scatterRotation)) return null;
  }

  const options: AssemblyOption[] = sets.map((s) => ({
    pieces: s.pieces,
    defect: s.defects[0] ?? 'correct',
    defects: s.defects,
    explanation: explain(s.defects),
  }));
  const correctOption = options[0]!;
  const shuffled = rng.shuffle(options);
  return {
    target: { polygon: targetPoly },
    options: shuffled,
    correctIndex: shuffled.indexOf(correctOption),
    difficulty,
    mode,
    pieceCount: N,
    targetKind: kind,
    stage,
  };
}

/**
 * Build one item. Ambiguous or unbuildable candidates are rejected and rebuilt
 * from a derived seed (never Math.random), so the same seed always gives the
 * same item. The target kind comes from the seed; only if that kind keeps
 * failing does a later attempt move on to another kind of the level.
 */
export function generateAssemblyPuzzle(
  difficulty: Difficulty,
  mode: Mode,
  seed?: number,
): AssemblyPuzzle {
  const base = seed ?? ((Math.random() * 0xffffffff) >>> 0);
  const spec = ASSEMBLY_SPEC[difficulty];
  const firstKind = kindForSeed(difficulty, base);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng(attemptSeed(base, attempt + 1));
    const kind = attempt < MAX_ATTEMPTS / 2 ? firstKind : rng.pick(spec.targetKinds);
    const item = tryBuild(difficulty, mode, kind, rng);
    if (item) return item;
  }
  throw new Error(`polygon-assembly: no valid ${difficulty}/${mode} item for seed ${base}`);
}

/**
 * Compact, repeat-detection signature for a puzzle. Two puzzles with the same
 * target silhouette + piece count + mode look "the same" to the practiser, so
 * the anti-repeat picker treats them as equivalent.
 */
export function signatureOf(puzzle: AssemblyPuzzle): string {
  return `${puzzle.targetKind}:${puzzle.pieceCount}:${puzzle.mode}`;
}

/** Signature of the item a seed will produce, without building it. */
export function previewSignature(difficulty: Difficulty, mode: Mode, seed: number): string {
  return `${kindForSeed(difficulty, seed)}:${ASSEMBLY_SPEC[difficulty].pieces}:${mode}`;
}

export type { Defect } from '../types';
