import type { Candidate, Difficulty, Figure, Puzzle, RotationSettings } from '../types';
import { sampleOptionAngles } from './angles';
import { buildDistractor, correctExplanation, pickSwapPair } from './distractors';
import { placeInternals, placeOptsFor } from './internals';
import { pickRotationOuter } from './outerPool';
import { defaultRng, makeRng, type Rng } from './rng';
import { outerRotationalSymmetries } from './symmetry';
import { LEVEL_SPEC, MIN_VISIBLE, type DistractorRecipe } from './difficulty';
import {
  chiralityGateFor,
  internalsChiralityAtLeast,
  layoutValid,
  outerDiag,
  viewHalfFor,
  visuallyDistinct,
} from './figureGeometry';
import { isPureRotationOf } from '../validation';

export type GenerateOptions = {
  rng?: Rng;
  seed?: number;
};

const ATTEMPTS_PER_ROUND = 60;
const ROUNDS = 6;

/**
 * Build one Rotation Test item. Every check is a hard gate: an item that
 * fails any of them is discarded and rebuilt from the same seeded stream (and,
 * if a whole round fails, from a derived seed) — never patched with a
 * fallback, so a seed always replays the same item.
 */
export function generatePuzzle(difficulty: Difficulty, opts: GenerateOptions = {}): Puzzle {
  const base: Rng = opts.rng ?? (opts.seed !== undefined ? makeRng(opts.seed) : defaultRng);
  const seed0 = opts.seed ?? base.int(1, 0x7fffffff);
  for (let round = 0; round < ROUNDS; round++) {
    const rng = round === 0 ? base : makeRng((seed0 ^ Math.imul(round, 0x9e3779b1)) >>> 0);
    for (let attempt = 0; attempt < ATTEMPTS_PER_ROUND; attempt++) {
      const p = tryBuild(difficulty, rng);
      if (p) return p;
    }
  }
  throw new Error(`rotation-puzzle: could not build a valid ${difficulty} item for seed ${seed0}`);
}

/** Diagnostics only: how often each gate rejected an attempt. */
export const rejectionCounts: Record<string, number> = {};

function reject(why: string): null {
  rejectionCounts[why] = (rejectionCounts[why] ?? 0) + 1;
  return null;
}

function tryBuild(difficulty: Difficulty, rng: Rng): Puzzle | null {
  const spec = LEVEL_SPEC[difficulty];

  // 1. A roomy outline and elements that genuinely fit inside it.
  const outer = pickRotationOuter(spec.elements, rng);
  if (!outer) return reject('outer not simple');
  const diag = outerDiag(outer);

  // 2. The whole figure must look clearly different from its mirror image at
  //    every angle — otherwise the mirror option could pass for a rotation.
  //    Several layouts are tried per outline (placement is cheap once the
  //    outline's clearance grid is built).
  const chiralEnough = chiralityGateFor(outer, spec.chirality * diag);
  let figure: Figure | null = null;
  for (let layout = 0; layout < 16 && !figure; layout++) {
    const internals = placeInternals(outer, placeOptsFor(difficulty), rng);
    if (!internals) { reject('placement'); break; }
    const f: Figure = { outer, internals };
    if (!layoutValid(f)) { reject('layout'); continue; }
    if (!chiralEnough(f)) { reject('chirality'); continue; }
    if (difficulty === 'expert' && !internalsChiralityAtLeast(f, spec.chirality * diag)) {
      reject('internals chirality');
      continue;
    }
    figure = f;
  }
  if (!figure) return null;

  // 3. Every option gets its own angle (≥ minSeparation apart).
  const angles = sampleOptionAngles(difficulty, outerRotationalSymmetries(outer), rng);
  if (!angles) return reject('angles');
  const [theta, ...dAngles] = angles as [number, number, number, number];

  const correct: Candidate = {
    figure,
    transform: { rotate: theta, flipX: false },
    kind: 'correct',
    explanation: correctExplanation(theta),
  };

  // 4–5. The three wrong options for this level. Each must be clearly visible
  //      as different from the correct option AND from every other option at
  //      any relative angle (no two options are rotations of each other, so
  //      spotting a matching pair never eliminates options).
  //      Randomised builders (shift, kind change, self-turn) get a few tries.
  const needsSwap = spec.distractors.some((r) => r === 'swap' || r === 'mirror-swap');
  const swapPair = needsSwap ? pickSwapPair(figure, rng) : null;
  if (needsSwap && !swapPair) return reject('swap');
  const options: Candidate[] = [correct];
  for (let k = 0; k < 3; k++) {
    const recipe: DistractorRecipe = spec.distractors[k]!;
    const randomised = recipe === 'shift' || recipe === 'kind-changed' || recipe === 'inner-rotated';
    let accepted: Candidate | null = null;
    for (let tryNo = 0; tryNo < (randomised ? 6 : 1) && !accepted; tryNo++) {
      const c = buildDistractor(recipe, {
        figure,
        theta: dAngles[k]!,
        rng,
        innerTurn: spec.innerTurn,
        swapPair: swapPair ?? undefined,
      });
      if (!c) { reject(`build ${recipe}`); break; }
      if (!layoutValid(c.figure)) { reject(`layout ${recipe}`); continue; }
      const clash = options.find((o) => {
        // A mirror must be far from the answer by the level's chirality margin;
        // any other pair of options just has to look clearly different.
        const vsAnswer = o.kind === 'correct' && c.transform.flipX;
        const need = vsAnswer ? spec.chirality * diag : MIN_VISIBLE;
        return !visuallyDistinct(o, c, need);
      });
      if (clash) { reject(`visible ${clash.kind}/${c.kind}`); continue; }
      accepted = c;
    }
    if (!accepted) return null;
    options.push(accepted);
  }
  const distractors = options.slice(1);
  const all = options;

  // 6. Structural answer key: exactly the correct option is a pure rotation.
  if (distractors.some((d) => isPureRotationOf(figure, d))) return reject('structural');

  const shuffled = rng.shuffle(all);
  return {
    original: figure,
    candidates: shuffled,
    correctIndex: shuffled.indexOf(correct),
    rotation: theta,
    difficulty,
    viewHalf: viewHalfFor(outer),
  };
}

export { formatAngle } from './angles';

export function generateSession(settings: RotationSettings, seed: number): Puzzle[] {
  return Array.from({ length: settings.count }, (_, i) =>
    generatePuzzle(settings.difficulty, { seed: seed + i * 997 }),
  );
}

/**
 * A stable signature capturing the memorable structure of a puzzle — the outer
 * shape kind plus the (order-independent) multiset of internal elements by
 * kind/fill/style. Deliberately EXCLUDES the rotation angle and any continuous
 * position/size jitter, so two puzzles that "look the same to practice" collapse
 * to the same signature. Used only for anti-repeat seed selection.
 */
export function signatureOf(puzzle: Puzzle): string {
  const { outer, internals } = puzzle.original;
  const tuples = internals
    .map((el) => `${el.kind}|${el.filled}|${el.fillStyle ?? 'none'}`)
    .sort();
  return `${outer.kind}:${internals.length}:${tuples.join(',')}`;
}
