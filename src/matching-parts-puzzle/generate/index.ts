import type { Difficulty, MatchingPuzzle, Option, ReferenceShape, ReferenceShapeKind } from '../types';
import { REFERENCE_KINDS } from '../types';
import { buildOptions, pickDesign, sampleMainCut, type BuildCtx, type BuiltOptions, type Design } from './distractors';
import { generateReferenceShape } from './shapes';
import { computeSharedBounds } from './layout';
import { defaultRng, makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { DESIGN_FIGURE_PX, LEVELS, MIN_FAULT_PX, MIN_PX_PER_UNIT } from '../difficulty';

export type GenerateOptions = {
  rng?: Rng;
  seed?: number;
};

const KIND_WEIGHTS: Record<Difficulty, Partial<Record<ReferenceShapeKind, number>>> = {
  easy:   { hexagon: 3, square: 3, triangle: 2, circle: 1, oval: 1, kite: 1, pentagon: 1, parallelogram: 2, octagon: 1, trapezoid: 2 },
  medium: { hexagon: 2, square: 2, triangle: 2, circle: 2, oval: 2, kite: 2, pentagon: 2, parallelogram: 2, octagon: 2, trapezoid: 2 },
  hard:   { hexagon: 2, square: 2, triangle: 2, circle: 2, oval: 2, kite: 2, pentagon: 2, parallelogram: 2, octagon: 2, trapezoid: 2 },
  expert: { hexagon: 1, square: 1, triangle: 2, circle: 2, oval: 2, kite: 3, pentagon: 2, parallelogram: 2, octagon: 2, trapezoid: 2 },
};

function pickReferenceKind(difficulty: Difficulty, rng: Rng): ReferenceShapeKind {
  const weights = KIND_WEIGHTS[difficulty];
  const entries: Array<[ReferenceShapeKind, number]> = REFERENCE_KINDS.map((k) => [k, weights[k] ?? 1]);
  const total = entries.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [k, w] of entries) {
    r -= w;
    if (r <= 0) return k;
  }
  return entries[entries.length - 1]![0];
}

/** Share of independent-design items that must include a mirror-image piece. */
const MIRROR_SHARE: Record<Difficulty, number> = { easy: 0, medium: 0, hard: 0.4, expert: 0.7 };

/** Rendered px per unit for the narrowest option figure we design for. */
export function designPxPerUnit(viewBox: { vbW: number }): number {
  return DESIGN_FIGURE_PX / viewBox.vbW;
}

type Plan = { correctSlot: number; design: Design; wantMirror: boolean };

/** The item's plan is drawn once, before any retry, so retries never skew the slot or design mix. */
function drawPlan(difficulty: Difficulty, rng: Rng): Plan {
  const spec = LEVELS[difficulty];
  const correctSlot = rng.int(0, 4);
  const design = pickDesign(spec, difficulty, rng);
  const wantMirror = design === 'independent' && spec.mirror && rng.bool(MIRROR_SHARE[difficulty]);
  return { correctSlot, design, wantMirror };
}

/** One attempt; null when any constraint fails (the caller retries with a derived seed). */
function tryGenerate(difficulty: Difficulty, rng: Rng, plan: Plan): MatchingPuzzle | null {
  const { correctSlot, design, wantMirror } = plan;
  const spec = LEVELS[difficulty];
  let built: BuiltOptions | null = null;
  let reference: ReferenceShape | null = null;
  let main: NonNullable<ReturnType<typeof sampleMainCut>> | null = null;
  for (let i = 0; i < 12 && !built; i++) {
    const kind = pickReferenceKind(difficulty, rng);
    reference = generateReferenceShape(kind, rng);
    main = sampleMainCut(reference.polygon, rng.pick(spec.bends), rng);
    if (!main) continue;
    const ctx: BuildCtx = {
      reference,
      params: main.params,
      cut: main.cut,
      pieces: main.pieces,
      difficulty,
      spec,
      rng,
      wantMirror,
    };
    built = buildOptions(ctx, design);
  }
  if (!built || !reference || !main) return null;

  const wrong = rng.shuffle(built.wrong.slice());
  const options: Option[] = [];
  let d = 0;
  for (let slot = 0; slot < 4; slot++) options.push(slot === correctSlot ? built.correct : wrong[d++]!);

  const viewBox = computeSharedBounds(options.map((o) => o.pieces));
  // Every fault must stay visible at the design width.
  const k = designPxPerUnit(viewBox);
  if (built.minFaultUnits * k < MIN_FAULT_PX) return null;
  // Keep a very wide figure from shrinking everything.
  if (k < MIN_PX_PER_UNIT) return null;

  return {
    reference,
    options,
    correctIndex: correctSlot,
    difficulty,
    cutStrategy: main.cut.strategy,
    cutSegments: main.cut.cutPath.length,
    viewBox,
    design: built.design,
    faults: { A2: built.faults[0], B2: built.faults[1] },
  };
}

export function generateMatchingPuzzle(difficulty: Difficulty, opts: GenerateOptions = {}): MatchingPuzzle {
  const baseSeed = opts.seed ?? ((defaultRng.next() * 0xffffffff) >>> 0);
  const plan = drawPlan(difficulty, opts.rng ?? makeRng(baseSeed));
  for (let attempt = 1; attempt <= 400; attempt++) {
    const rng = opts.rng ?? makeRng((baseSeed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const p = tryGenerate(difficulty, rng, plan);
    if (p) return p;
  }
  throw new Error(`matching-parts: could not build a ${difficulty} item`);
}

/**
 * Structural signature of a puzzle, used by the anti-repeat seed picker to avoid
 * showing the user the same shape-family + cut-shape combination back-to-back.
 * `${reference kind}:${cut strategy}:${cut segment count}`.
 */
export function signatureOf(puzzle: MatchingPuzzle): string {
  return `${puzzle.reference.kind}:${puzzle.cutStrategy}:${puzzle.cutSegments}`;
}

import type { MatchingSettings } from '../types';

export function generateSession(settings: MatchingSettings, seed: number): MatchingPuzzle[] {
  return Array.from({ length: settings.count }, (_, i) =>
    generateMatchingPuzzle(settings.difficulty, { seed: seed + i * 997 }),
  );
}
