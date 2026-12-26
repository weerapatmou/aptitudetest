import type { Command, Difficulty, Placement } from '../types';
import { AXIS, INVERSE } from './cube';

/**
 * Per-level spec. Difficulty rises along what makes mental cube rotation hard:
 * more steps, more axes to switch between, and more steps where the mark is on
 * a face you can't see (it must be tracked purely in the head).
 *  - Easy: 2–3 steps, ≤2 axes, the mark stays visible the whole way.
 *    (A single axis is impossible past 2 steps once inverse pairs and triples
 *    are banned, and 2 same-axis steps only ever spin the mark 180° in place.)
 *  - Normal: 4–5 steps, ≥2 axes, the mark passes a hidden face at least once.
 *  - Hard: 6–7 steps, all 3 axes, at least 2 hidden steps.
 */
export type DifficultySpec = {
  steps: readonly [number, number];
  minAxes: number;
  maxAxes: number;
  minHidden: number;
  maxHidden: number;
};

export const DIFFICULTY_SPEC: Record<Difficulty, DifficultySpec> = {
  easy: { steps: [2, 3], minAxes: 1, maxAxes: 2, minHidden: 0, maxHidden: 0 },
  normal: { steps: [4, 5], minAxes: 2, maxAxes: 3, minHidden: 1, maxHidden: 2 },
  hard: { steps: [6, 7], minAxes: 3, maxAxes: 3, minHidden: 2, maxHidden: 6 },
};

/** Number of distinct rotation axes a sequence uses. */
export function axisCount(commands: readonly Command[]): number {
  return new Set(commands.map((c) => AXIS[c])).size;
}

/** Intermediate steps (not the final one) where the mark is on a hidden face. */
export function hiddenPasses(steps: readonly Placement[]): number {
  return steps.slice(0, -1).filter((s) => s.face === null).length;
}

/** No command followed by its inverse, and never three identical in a row. */
export function isCleanSequence(commands: readonly Command[]): boolean {
  for (let i = 1; i < commands.length; i++) {
    if (commands[i] === INVERSE[commands[i - 1]!]) return false;
    if (i >= 2 && commands[i] === commands[i - 1] && commands[i] === commands[i - 2]) return false;
  }
  return true;
}
