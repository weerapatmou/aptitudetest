import type { Difficulty } from '../types';

/**
 * Per-level spec. Difficulty grows along the skill being tested: more bricks
 * and layers means more contacts per target, more of them on faces you cannot
 * see (bottom, back), and more bricks to keep apart in the mind's eye.
 */
export type LevelSpec = {
  /** Brick count, inclusive. */
  bricks: [number, number];
  /** Layer count, inclusive. */
  layers: [number, number];
  /** Lettered target bricks per figure. */
  targets: number;
  /** Largest footprint across the picture (x, cells). */
  maxWidth: number;
  /** Largest footprint away from the camera (y, cells). */
  maxDepth: number;
  /** Fewest different answers among a figure's targets. */
  minDistinctAnswers: number;
  /** Fewest targets that touch a brick through a face you cannot see. */
  hiddenContactTargets: number;
  /** The pile steps: all but one of the layers below the top show a tread (an uncovered top). */
  steps: boolean;
  /** Exam mode: practice-estimate seconds per target brick (not an official figure). */
  examSecPerTarget: number;
};

export const LEVEL_SPEC: Record<Difficulty, LevelSpec> = {
  easy: {
    bricks: [4, 6],
    layers: [1, 2],
    targets: 3,
    maxWidth: 6,
    maxDepth: 5,
    minDistinctAnswers: 2,
    hiddenContactTargets: 1,
    steps: false,
    examSecPerTarget: 15,
  },
  normal: {
    bricks: [7, 10],
    layers: [3, 3],
    targets: 4,
    maxWidth: 8,
    maxDepth: 3,
    minDistinctAnswers: 3,
    hiddenContactTargets: 2,
    steps: false,
    examSecPerTarget: 20,
  },
  hard: {
    bricks: [10, 14],
    layers: [4, 4],
    targets: 5,
    maxWidth: 9,
    maxDepth: 3,
    minDistinctAnswers: 3,
    hiddenContactTargets: 3,
    steps: true,
    examSecPerTarget: 25,
  },
};

/** Largest answer a target may have (the answer pad runs 0–8). */
export const MAX_ANSWER = 8;
