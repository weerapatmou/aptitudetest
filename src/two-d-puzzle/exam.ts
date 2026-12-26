import type { Difficulty, DifficultyOrMixed, Puzzle } from './types';

/**
 * Exam-mode penalty base. An item is answered by picking a set of pieces
 * (a–d, or a–e when the gap takes three); scoring uses the usual four-option
 * correction, right − wrong/3, so a wrong set costs a third of a point.
 */
export const EXAM_K = 4;

/**
 * Exam-mode seconds per item, by the item's own level. Our own practice
 * estimate — one piece (easy), one or two (normal), two or three that must
 * be combined (hard) — not an official SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: 25,
  normal: 40,
  hard: 60,
};

/** Exam time for a generated sheet: the sum of its items' per-level times. */
export function examLimitSec(puzzles: readonly Puzzle[]): number {
  return puzzles.reduce((s, p) => s + EXAM_SEC_PER_ITEM[p.difficulty], 0);
}

/** Setup-screen estimate before the sheet exists (null for mixed). */
export function examLimitEstimate(difficulty: DifficultyOrMixed, count: number): number | null {
  return difficulty === 'mixed' ? null : count * EXAM_SEC_PER_ITEM[difficulty];
}
