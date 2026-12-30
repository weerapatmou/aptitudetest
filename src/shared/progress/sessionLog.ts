// The per-round practice log behind the progress page. Pure: no DOM, so the
// sync merge (src/shared/sync/merge.ts) can use it too.
//
// One `Session` is one finished round of one test: a timed sheet, one part of
// a Pro 1 simulation, or a stretch of practice items. Rounds the user chose
// not to count stay in the log with `x: 1`, so the choice syncs and can be
// undone; `e` is when that choice was last made, and the newer choice wins
// when two devices disagree.

import type { TestId } from '@/demo/home/catalog';

export type SessionMode = 'exam' | 'practice' | 'sim';

/** Why a round was not counted. */
export type SkipReason = 'disturbed' | 'tech' | 'trial' | 'other';

export type Session = {
  id: string;
  /** When the round ended (ms). */
  t: number;
  test: TestId;
  mode: SessionMode;
  /** Items in the round, right, wrong, blank (or not reached). */
  n: number;
  r: number;
  w: number;
  b: number;
  /** Seconds used, and the time limit. */
  sec?: number;
  lim?: number;
  /** Options per item, for the guessing correction. */
  k?: number;
  /** Difficulty level, when the test has one. */
  lvl?: string;
  /** Id shared by the parts of one Pro 1 simulation. */
  sim?: string;
  /** Test-specific extras (e.g. median reaction time). */
  ex?: Record<string, number>;
  /** 1 = this round also went into the test's running `*:score`. */
  cum?: 1;
  /** 1 = not counted in the statistics. */
  x?: 1;
  why?: SkipReason;
  /** When `x` was last changed (ms). */
  e?: number;
};

/** Rounds kept per test; older ones drop off. */
export const PER_TEST_CAP = 60;

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Keep only well-formed sessions (the log is user-editable storage). */
export function normalizeSessions(raw: unknown): Session[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (s): s is Session =>
      !!s &&
      typeof s === 'object' &&
      typeof (s as Session).id === 'string' &&
      typeof (s as Session).test === 'string' &&
      isNum((s as Session).t) &&
      isNum((s as Session).n) &&
      (s as Session).n > 0 &&
      isNum((s as Session).r) &&
      isNum((s as Session).w) &&
      isNum((s as Session).b),
  );
}

/** Sort by end time and keep the newest `cap` rounds of each test. */
export function capSessions(list: Session[], cap = PER_TEST_CAP): Session[] {
  const sorted = list.slice().sort((a, b) => a.t - b.t || a.id.localeCompare(b.id));
  const kept = new Map<string, number>();
  const out: Session[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const s = sorted[i]!;
    const n = kept.get(s.test) ?? 0;
    if (n >= cap) continue;
    kept.set(s.test, n + 1);
    out.push(s);
  }
  return out.reverse();
}

/** Every round either side has; for a round both have, the copy whose count/skip choice is newer. */
export function mergeSessions(a: Session[], b: Session[]): Session[] {
  const byId = new Map<string, Session>();
  for (const s of [...a, ...b]) {
    const prev = byId.get(s.id);
    if (!prev || (s.e ?? 0) > (prev.e ?? 0)) byId.set(s.id, s);
  }
  return capSessions(Array.from(byId.values()));
}

export function newSessionId(t: number, rand: () => number = Math.random): string {
  return `${t.toString(36)}-${Math.floor(rand() * 36 ** 4)
    .toString(36)
    .padStart(4, '0')}`;
}

/** Rounds that count, oldest first. */
export const counted = (list: Session[]) => list.filter((s) => !s.x);
