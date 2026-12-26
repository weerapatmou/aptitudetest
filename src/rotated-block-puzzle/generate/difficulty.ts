import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { Difficulty, DistractorKind, RotationClass } from '../types';

export type Mutator = Exclude<DistractorKind, 'correct'>;

/**
 * Per-level spec. Difficulty rises along the skill being tested — mental
 * rotation — not just along clutter:
 *  - Easy: 5 cubes, the correct card is one 90° turn about one axis away.
 *    Wrong cards: one mirror + three others (one may add/remove a cube).
 *  - Normal: 6 cubes, a 180° turn about one axis or two 90° turns about two
 *    axes. Every card has the same cube count (no counting shortcut).
 *  - Hard: 7 cubes, a compound turn about 2–3 axes. Same cube count, with
 *    the subtle "block nudged one step" and "two blocks moved" traps.
 * Every distractor is shown turned by a rotation from the same set as the
 * correct card, so "the card that looks least turned" is never a cue.
 */
export type DifficultySpec = {
  cells: number;
  /** Bounding-cube size options for the base shape. */
  maxDim: readonly number[];
  /** Allowed classes for the reference→card rotation (weighted by repetition). */
  rotations: readonly RotationClass[];
  /** True when every card must have the same number of cubes. */
  sameCount: boolean;
  /** Hard: moved blocks only slide to a spot next to where they were. */
  localMoves: boolean;
  /** The four distractor kinds for one item. */
  distractors: (rng: Rng) => Mutator[];
};

export const DIFFICULTY_SPEC: Record<Difficulty, DifficultySpec> = {
  easy: {
    cells: 5,
    maxDim: [3],
    rotations: ['face90'],
    sameCount: false,
    localMoves: false,
    distractors: (rng) => {
      // One mirror + three distinct others; at most one card changes the count,
      // so counting alone never narrows the choice to the answer.
      const countChange: Mutator = rng.pick(['added-block', 'removed-block'] as const);
      return ['mirror', 'moved-block', 'two-moves', countChange];
    },
  },
  normal: {
    cells: 6,
    maxDim: [3],
    rotations: ['face180', 'vertex120'],
    sameCount: true,
    localMoves: false,
    distractors: (rng) => ['mirror', 'moved-block', 'two-moves', rng.pick(['moved-block', 'two-moves'] as const)],
  },
  hard: {
    cells: 7,
    maxDim: [3, 4],
    rotations: ['edge180', 'edge180', 'vertex120'],
    sameCount: true,
    localMoves: true,
    distractors: () => ['mirror', 'moved-block', 'moved-block', 'two-moves'],
  },
};
