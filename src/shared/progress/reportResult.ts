// The one place modules report answered items to the home dashboard.
//
// Call `reportResult(testId, correct, total)` once per revealed item (practice
// mode) or once per submitted sheet. It adds to the test's cumulative score,
// adds `total` to today's answered-items log, and fires `PROGRESS_EVENT`.
// Call it from an event handler, never from a state updater or an effect
// body (React StrictMode runs those twice).

import type { TestId } from '@/demo/home/catalog';
import {
  DAILY_KEY,
  PROGRESS_EVENT,
  SCORE_KEYS,
  addScore,
  bumpDaily,
  dayKey,
  normalizeScore,
  type DailyLog,
  type Score,
} from './keys';

function readJson(key: string): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode */
  }
}

function notify(testId: TestId) {
  try {
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: { testId } }));
  } catch {
    /* non-DOM environment */
  }
}

/** The test's cumulative score as stored (zeros when nothing is stored). */
export function readTestScore(testId: TestId): Score {
  return normalizeScore(readJson(SCORE_KEYS[testId]));
}

/** Items answered today across all tests. */
export function readDailyLog(): DailyLog | null {
  const raw = readJson(DAILY_KEY) as Partial<DailyLog> | null;
  if (!raw || typeof raw.date !== 'string') return null;
  return { date: raw.date, count: typeof raw.count === 'number' ? raw.count : 0 };
}

export function reportResult(testId: TestId, correct: number, total: number, now: Date = new Date()): void {
  if (typeof window === 'undefined' || !(total > 0)) return;
  const next = addScore(readTestScore(testId), correct, total);
  writeJson(SCORE_KEYS[testId], next);
  writeJson(DAILY_KEY, bumpDaily(readDailyLog(), dayKey(now), Math.round(total)));
  notify(testId);
}

/** Zero one test's cumulative score. Today's answered count is kept. */
export function resetTestScore(testId: TestId): void {
  if (typeof window === 'undefined') return;
  writeJson(SCORE_KEYS[testId], { correct: 0, total: 0 });
  notify(testId);
}
