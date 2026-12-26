import type { Difficulty } from './types';

/** Options per item (A–D): wrong answers cost 1/(k−1) in exam mode. */
export const EXAM_K = 4;

/** Items per exam sheet. */
export const EXAM_COUNTS = [5, 10, 20] as const;

/**
 * Exam-mode seconds per item. Our own practice estimate, scaled with the
 * number of pieces to fit (3 / 4 / 5 / 6) — not an official SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: 25,
  medium: 35,
  hard: 45,
  expert: 55,
};
