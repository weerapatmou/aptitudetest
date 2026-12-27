import { LEVELS } from './difficulty';
import { LEVEL_IDS, type LevelOrMixed, type Settings } from './model';

/** Options per item (A–D): a wrong answer costs 1/(k−1) in exam mode. */
export const EXAM_K = 4;

/**
 * Exam-mode seconds per item: our own practice estimate (see LEVELS), not an
 * official SIAP/TG figure. Mixed uses the average of the four levels.
 */
export function examSecPerItem(level: LevelOrMixed): number {
  if (level !== 'mixed') return LEVELS[level].examSecPerItem;
  return Math.round(LEVEL_IDS.reduce((s, l) => s + LEVELS[l].examSecPerItem, 0) / LEVEL_IDS.length);
}

/** Practice-estimate exam time for a whole session. */
export function examLimitSec(settings: Pick<Settings, 'count' | 'difficulty'>): number {
  return settings.count * examSecPerItem(settings.difficulty);
}
