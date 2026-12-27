import type { Difficulty } from './types';
import { LEVELS, examK } from './difficulty';

/**
 * Exam mode for the two-piece pool format. An answer is an unordered pair of
 * pool pieces, so k = C(n, 2): 10 pairs with a pool of 5, 15 with 6. A wrong
 * pair costs 1/(k − 1); a blank (or a single piece) costs nothing.
 */
export { examK };

/**
 * Exam-mode seconds per item. Our own practice estimate — the pool has to be
 * searched for the pair whose cuts lock and whose outline matches, and that
 * takes longer as the pool grows and the near-misses get closer — not an
 * official SIAP/TG figure.
 */
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = {
  easy: LEVELS.easy.examSecPerItem,
  medium: LEVELS.medium.examSecPerItem,
  hard: LEVELS.hard.examSecPerItem,
  expert: LEVELS.expert.examSecPerItem,
};
