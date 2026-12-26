// Adaptive length staircase for the Read Back drill.
//
// Rule: two correct answers in a row → one item longer; any error → one item
// shorter. This transformed up-down staircase (Levitt, 1971: two successes to
// make it harder, one failure to make it easier) converges on the length
// answered correctly ≈ 70.7 % of the time — a good working estimate of the
// player's span for that order.
//
// A separate staircase runs for every (kind, order) pair: backward or sorted
// recall has a shorter span (≈ 5 ± 1 digits) than forward (≈ 7 ± 2), so one
// shared level would be too hard for one order and too easy for another.

import type { DrillKind, Order, Range } from './types';

export type Stair = {
  /** Current sequence length. */
  level: number;
  /** Consecutive correct answers at this level (0 or 1). */
  streak: number;
};

/** Staircases keyed by `${kind}|${order}`. Missing key → start level. */
export type Levels = Record<string, Stair>;

/** Starting lengths: 5 digits; 4 words (word lists top out at 6). */
export const ADAPTIVE_START: Record<DrillKind, number> = { numbers: 5, words: 4 };

export const stairKey = (kind: DrillKind, order: Order) => `${kind}|${order}`;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function startLevel(kind: DrillKind, range: Range): number {
  return clamp(ADAPTIVE_START[kind], range.min, range.max);
}

/** Current length for (kind, order), clamped into the active range. */
export function levelFor(levels: Levels, kind: DrillKind, order: Order, range: Range): number {
  const s = levels[stairKey(kind, order)];
  return s ? clamp(s.level, range.min, range.max) : startLevel(kind, range);
}

/** One staircase step: 2 correct in a row → +1, one error → −1. */
export function stepStair(s: Stair, correct: boolean, range: Range): Stair {
  const level = clamp(s.level, range.min, range.max);
  if (!correct) return { level: Math.max(range.min, level - 1), streak: 0 };
  if (s.streak + 1 >= 2) return { level: Math.min(range.max, level + 1), streak: 0 };
  return { level, streak: s.streak + 1 };
}

/** Apply a result to the right staircase and return the new map. */
export function updateLevels(
  levels: Levels,
  kind: DrillKind,
  order: Order,
  correct: boolean,
  range: Range,
): Levels {
  const key = stairKey(kind, order);
  const cur = levels[key] ?? { level: startLevel(kind, range), streak: 0 };
  return { ...levels, [key]: stepStair(cur, correct, range) };
}
