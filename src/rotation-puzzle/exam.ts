import type { Difficulty } from './types';

/** Options per item (A–D): wrong answers cost 1/(k−1) in exam mode. */
export const EXAM_K = 4;

/**
 * Exam-mode seconds per item. Our own practice estimate — each of the four
 * options is shown at its own angle and has to be turned back in the head,
 * and the higher levels add elements and closer traps — not an official
 * SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: 20,
  medium: 25,
  hard: 30,
  expert: 40,
};
