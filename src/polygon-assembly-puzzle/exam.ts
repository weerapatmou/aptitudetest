import type { Difficulty, DifficultyOrMixed, Settings } from './types';
import { LEVELS } from './difficulty';
import type { PracticeMode } from '@/shared/exam';

/** Options per item (A–E): a wrong answer costs 1/(k−1) = 1/4 in exam mode. */
export const EXAM_K = 5;

export const COUNT_PRESETS = [5, 10, 15, 20] as const;

export const DEFAULT_SETTINGS: Settings = { count: 10, difficulty: 'medium', mode: 'practice' };

/**
 * Exam-mode time for a sheet: our own practice estimate per item, scaled
 * with the number of pieces (LEVELS[*].examSecPerItem) — not an official
 * SIAP/TG figure. Mixed sheets use the Medium/Hard average.
 */
export function examLimitSec(s: Pick<Settings, 'count' | 'difficulty'>): number {
  const per = s.difficulty === 'mixed' ? 45 : LEVELS[s.difficulty].examSecPerItem;
  return s.count * per;
}

const LEVEL_IDS: DifficultyOrMixed[] = ['easy', 'medium', 'hard', 'expert', 'mixed'];

/**
 * Read stored settings defensively. Unknown or broken fields fall back to
 * defaults; the round-1/2 keys (`assembly:difficulty`, `assembly:testMode`,
 * `assembly:examCount`) seed the defaults the first time.
 */
export function loadSettings(raw: unknown, legacy: (key: string) => unknown = () => undefined): Settings {
  const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const legacyLevel = legacy('assembly:difficulty');
  const legacyMode = legacy('assembly:testMode');
  const legacyCount = legacy('assembly:examCount');
  const level = LEVEL_IDS.includes(o.difficulty as DifficultyOrMixed)
    ? (o.difficulty as DifficultyOrMixed)
    : LEVEL_IDS.includes(legacyLevel as Difficulty)
      ? (legacyLevel as Difficulty)
      : DEFAULT_SETTINGS.difficulty;
  const mode: PracticeMode =
    o.mode === 'practice' || o.mode === 'exam'
      ? o.mode
      : legacyMode === 'practice' || legacyMode === 'exam'
        ? legacyMode
        : DEFAULT_SETTINGS.mode;
  const rawCount = typeof o.count === 'number' ? o.count : typeof legacyCount === 'number' ? legacyCount : DEFAULT_SETTINGS.count;
  const count = Number.isFinite(rawCount) ? Math.max(1, Math.min(40, Math.round(rawCount))) : DEFAULT_SETTINGS.count;
  return { count, difficulty: level, mode };
}
