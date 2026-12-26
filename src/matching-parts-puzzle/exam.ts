import type { Difficulty } from './types';

/** Options per item (A–D): wrong answers cost 1/(k−1) in exam mode. */
export const EXAM_K = 4;

/**
 * Exam-mode seconds per item. Our own practice estimate — the pair has to be
 * fitted to the reference and checked for size, cut and mirror faults, which
 * get subtler at higher levels — not an official SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: 20,
  medium: 25,
  hard: 35,
  expert: 45,
};
