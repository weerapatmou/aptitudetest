import type { Difficulty, DifficultyOrMixed, JigsawPuzzle } from './types';

/** Options per item (A–D): wrong answers cost 1/(k−1) in exam mode. */
export const EXAM_K = 4;

/**
 * Exam-mode seconds per item, by the item's own level. Our own practice
 * estimate, scaled with the pieces to match (3 / 4 / 5) and how close the
 * wrong cuts are — not an official SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: 30,
  normal: 45,
  hard: 60,
};

/** Exam time for a generated sheet: the sum of its items' per-level times. */
export function examLimitSec(puzzles: readonly JigsawPuzzle[]): number {
  return puzzles.reduce((s, p) => s + EXAM_SEC_PER_ITEM[p.difficulty], 0);
}

/** Setup-screen estimate before the sheet exists (null for mixed). */
export function examLimitEstimate(difficulty: DifficultyOrMixed, count: number): number | null {
  return difficulty === 'mixed' ? null : count * EXAM_SEC_PER_ITEM[difficulty];
}
