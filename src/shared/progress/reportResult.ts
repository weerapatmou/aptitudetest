// The one place modules report answered items to the home dashboard.
//
// Call `reportResult(testId, correct, total)` once per revealed item (practice
// mode) or once per submitted sheet. It adds to the test's cumulative score,
// adds `total` to today's answered-items log, and fires `PROGRESS_EVENT`.
// Call it from an event handler, never from a state updater or an effect
// body (React StrictMode runs those twice).
//
// For the progress page's per-round log (see ./sessions.ts):
// - practice items (no options) build up into one practice round;
// - a finished timed round passes `{ round }`, which asks the user whether to
//   count it; the full simulation also passes `parts`, one per exam part.

import type { TestId } from '@/demo/home/catalog';
import { addPractice, closePractice, requestConfirm, sessionFromRound, type RoundDetail } from './sessions';
import { newSessionId } from './sessionLog';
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

export type ReportOptions = {
  now?: Date;
  /** This call is a whole finished timed round: log it as one (after the user confirms). */
  round?: RoundDetail;
  /** With `round` on the full simulation: each part, logged under its own test. */
  parts?: { test: TestId; round: RoundDetail }[];
  /**
   * Without `round`: a whole practice sheet was submitted. It is saved as a
   * practice round now (with any practice just before it) and its statistics
   * are shown, instead of waiting for the user to leave the test.
   */
  sheet?: boolean;
};

export function reportResult(testId: TestId, correct: number, total: number, opts: Date | ReportOptions = {}): void {
  if (typeof window === 'undefined' || !(total > 0)) return;
  const o: ReportOptions = opts instanceof Date ? { now: opts } : opts;
  const now = o.now ?? new Date();
  const next = addScore(readTestScore(testId), correct, total);
  writeJson(SCORE_KEYS[testId], next);
  writeJson(DAILY_KEY, bumpDaily(readDailyLog(), dayKey(now), Math.round(total)));
  if (o.round) {
    const t = now.getTime();
    // Practice done just before this round is a round of its own.
    closePractice(t, { test: testId });
    const main = sessionFromRound(testId, { ...o.round, right: correct, total }, t, 'exam', { cum: 1 });
    if (o.parts?.length) {
      const sim = newSessionId(t);
      main.sim = sim;
      main.mode = 'sim';
      const parts = o.parts.map((p, i) => sessionFromRound(p.test, p.round, t + i + 1, 'sim', { sim }));
      requestConfirm([main, ...parts]);
    } else {
      requestConfirm([main]);
    }
  } else {
    addPractice(testId, Math.max(0, Math.min(correct, total)), Math.round(total), now.getTime());
    if (o.sheet) closePractice(now.getTime(), { test: testId, sheet: true });
  }
  notify(testId);
}

/** Zero one test's cumulative score. Today's answered count is kept. */
export function resetTestScore(testId: TestId): void {
  if (typeof window === 'undefined') return;
  writeJson(SCORE_KEYS[testId], { correct: 0, total: 0 });
  notify(testId);
}
