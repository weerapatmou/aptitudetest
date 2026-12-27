import { K, LEVELS } from './difficulty';
import type { Difficulty, DifficultyOrMixed } from './types';

/** Exam-mode penalty base: one answer from 4 options (A–D), so a wrong answer costs 1/3. */
export const EXAM_K = K;

/**
 * Exam time for a session: per-item seconds by level — our own practice
 * estimate, not an official SIAP/TG figure. Mixed uses the Normal rate.
 */
export function examLimitSec(difficulty: DifficultyOrMixed, count: number): number {
  const level: Difficulty = difficulty === 'mixed' ? 'normal' : difficulty;
  return count * LEVELS[level].examSecPerItem;
}
