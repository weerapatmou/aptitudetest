// Recording rounds into the practice log (`progress:sessions`).
//
// - A finished timed round (`reportResult(..., { round })`) waits for the user
//   to confirm it: `<RoundConfirm/>` asks "count this round?". A disturbed
//   round can be left out so it doesn't skew the statistics.
// - Practice items (`reportResult` without a round) build up in
//   `progress:pending` (this device only) and close as one practice round
//   when the user leaves the test, goes idle, or starts a timed round. A toast
//   then offers to leave it out.
//
// Leaving a round out also takes it back out of the test's running score.

import type { TestId } from '@/demo/home/catalog';
import { PROGRESS_EVENT, SCORE_KEYS, normalizeScore } from './keys';
import { capSessions, newSessionId, normalizeSessions, type Session, type SkipReason } from './sessionLog';

export const SESSIONS_KEY = 'progress:sessions';
/** Practice items not yet closed into a round. Device-only (see sync/keys.ts). */
export const PENDING_KEY = 'progress:pending';
/** Timed rounds waiting for the user's yes/no; per tab, survives a reload. */
const CONFIRM_KEY = 'progress:confirm';

/** Fired when a round waits for confirmation or a practice round was saved. */
export const ROUND_EVENT = 'tg:round';
/** Fired after the log changes. */
export const SESSIONS_EVENT = 'tg:sessions';

/** Practice closes after this long without an answer. */
export const IDLE_MS = 20 * 60 * 1000;
/** Shorter practice stretches aren't worth a data point. */
export const MIN_PRACTICE_ITEMS = 3;

/** What a module knows about a finished timed round. */
export type RoundDetail = {
  right: number;
  wrong: number;
  /** Blank or not reached; defaults to total − right − wrong. */
  blank?: number;
  total: number;
  elapsedSec?: number;
  limitSec?: number;
  /** Options per item (guessing correction); omit for free-entry answers. */
  k?: number;
  level?: string;
  extra?: Record<string, number | string>;
};

type Pending = { test: TestId; r: number; n: number; t0: number; t1: number };

export type ConfirmRequest = { id: string; sessions: Session[] };

/** `sheet`: a whole practice sheet was just submitted (show its statistics, not a toast). */
export type RoundEventDetail = { kind: 'confirm' } | { kind: 'practice'; session: Session; sheet?: boolean };

// ---------------------------------------------------------------- storage

function read(key: string, store: 'local' | 'session' = 'local'): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const raw = (store === 'local' ? window.localStorage : window.sessionStorage).getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, store: 'local' | 'session' = 'local') {
  try {
    const s = store === 'local' ? window.localStorage : window.sessionStorage;
    if (value === null) s.removeItem(key);
    else s.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode */
  }
}

function emit(name: string, detail?: unknown) {
  try {
    window.dispatchEvent(new CustomEvent(name, { detail }));
  } catch {
    /* non-DOM environment */
  }
}

export function readSessions(): Session[] {
  return normalizeSessions(read(SESSIONS_KEY));
}

function writeSessions(list: Session[]) {
  write(SESSIONS_KEY, capSessions(list));
  emit(SESSIONS_EVENT);
}

function appendSessions(add: Session[]) {
  if (add.length) writeSessions([...readSessions(), ...add]);
}

/** Add (sign +1) or take back (sign −1) a round's items in the running score. */
function adjustScore(s: Session, sign: 1 | -1) {
  if (!s.cum) return;
  const prev = normalizeScore(read(SCORE_KEYS[s.test]));
  const correct = Math.max(0, prev.correct + sign * s.r);
  const total = Math.max(0, prev.total + sign * s.n);
  write(SCORE_KEYS[s.test], { correct: Math.min(correct, total), total });
  emit(PROGRESS_EVENT, { testId: s.test });
}

// --------------------------------------------------------------- practice

function readPending(): Pending | null {
  const p = read(PENDING_KEY) as Partial<Pending> | null;
  if (!p || typeof p.test !== 'string' || typeof p.n !== 'number' || typeof p.t1 !== 'number') return null;
  return { test: p.test as TestId, r: p.r ?? 0, n: p.n, t0: p.t0 ?? p.t1, t1: p.t1 };
}

/** The open (not yet saved) practice round, if it belongs to `test`. */
export function pendingPractice(test: TestId): { r: number; n: number } | null {
  const p = readPending();
  return p && p.test === test ? { r: Math.min(p.r, p.n), n: p.n } : null;
}

/** Add practice items to the open practice round (closing an older one first). */
export function addPractice(test: TestId, correct: number, total: number, now: number) {
  let p = readPending();
  if (p && (p.test !== test || now - p.t1 > IDLE_MS)) {
    closePractice(now);
    p = null;
  }
  const next: Pending = p
    ? { ...p, r: p.r + correct, n: p.n + total, t1: now }
    : { test, r: correct, n: total, t0: now, t1: now };
  write(PENDING_KEY, next);
}

/**
 * Close the open practice round into the log.
 * - `test`: only if it belongs to that test (a timed round of it is starting).
 * - `keep`: leave it open if it belongs to this test and hasn't gone idle
 *   (the page the user is on now; called on every route change and at start-up).
 */
export function closePractice(now: number = Date.now(), opts: { test?: TestId; keep?: string; sheet?: boolean } = {}): Session | null {
  const p = readPending();
  if (!p) return null;
  if (opts.test && opts.test !== p.test) return null;
  if (opts.keep === p.test && now - p.t1 <= IDLE_MS) return null;
  write(PENDING_KEY, null);
  if (p.n < MIN_PRACTICE_ITEMS) return null;
  const s: Session = {
    id: newSessionId(p.t1),
    t: p.t1,
    test: p.test,
    mode: 'practice',
    n: p.n,
    r: Math.min(p.r, p.n),
    w: Math.max(0, p.n - p.r),
    b: 0,
    sec: Math.max(0, Math.round((p.t1 - p.t0) / 1000)),
    cum: 1,
  };
  appendSessions([s]);
  emit(ROUND_EVENT, { kind: 'practice', session: s, ...(opts.sheet ? { sheet: true } : {}) } satisfies RoundEventDetail);
  return s;
}

// ------------------------------------------------------------ timed rounds

export function sessionFromRound(
  test: TestId,
  round: RoundDetail,
  t: number,
  mode: Session['mode'] = 'exam',
  extra: Partial<Session> = {},
): Session {
  const n = Math.max(0, Math.round(round.total));
  const r = Math.min(n, Math.max(0, Math.round(round.right)));
  const w = Math.min(n - r, Math.max(0, Math.round(round.wrong)));
  const b = Math.max(0, n - r - w);
  const s: Session = { id: newSessionId(t), t, test, mode, n, r, w, b, ...extra };
  if (round.elapsedSec !== undefined) s.sec = Math.max(0, Math.round(round.elapsedSec));
  if (round.limitSec) s.lim = Math.round(round.limitSec);
  if (round.k && Number.isFinite(round.k) && round.k > 1) s.k = round.k;
  if (round.level) s.lvl = round.level;
  if (round.extra) {
    const ex = Object.fromEntries(
      Object.entries(round.extra).filter((e): e is [string, number] => typeof e[1] === 'number' && Number.isFinite(e[1])),
    );
    if (Object.keys(ex).length) s.ex = ex;
  }
  return s;
}

function readConfirms(): ConfirmRequest[] {
  const q = read(CONFIRM_KEY, 'session');
  return Array.isArray(q) ? (q as ConfirmRequest[]).filter((c) => c && typeof c.id === 'string' && Array.isArray(c.sessions)) : [];
}

/** Rounds waiting for "count this round?", oldest first. */
export function pendingConfirms(): ConfirmRequest[] {
  return readConfirms();
}

/** Queue finished rounds for confirmation. The first session is the one the prompt describes. */
export function requestConfirm(sessions: Session[]) {
  if (!sessions.length) return;
  write(CONFIRM_KEY, [...readConfirms(), { id: sessions[0]!.id, sessions }], 'session');
  emit(ROUND_EVENT, { kind: 'confirm' } satisfies RoundEventDetail);
}

/**
 * The user's answer. Kept rounds go into the log; rounds left out go in
 * marked `x` (so they can be restored later) and leave the running score.
 */
export function resolveConfirm(id: string, keep: boolean, why?: SkipReason, now: number = Date.now()) {
  const q = readConfirms();
  const req = q.find((c) => c.id === id);
  write(CONFIRM_KEY, q.filter((c) => c.id !== id), 'session');
  if (!req) return;
  if (keep) {
    appendSessions(req.sessions);
  } else {
    appendSessions(req.sessions.map((s) => ({ ...s, x: 1 as const, e: now, ...(why ? { why } : {}) })));
    req.sessions.forEach((s) => adjustScore(s, -1));
  }
  emit(ROUND_EVENT, { kind: 'confirm' } satisfies RoundEventDetail);
}

/** Count or stop counting a saved round (and the rounds of the same simulation). */
export function setCounted(id: string, count: boolean, why?: SkipReason, now: number = Date.now()) {
  const list = readSessions();
  const target = list.find((s) => s.id === id);
  if (!target) return;
  const group = target.sim ? new Set(list.filter((s) => s.sim === target.sim).map((s) => s.id)) : new Set([id]);
  const next = list.map((s) => {
    if (!group.has(s.id) || !s.x === count) return s;
    adjustScore(s, count ? 1 : -1);
    if (count) {
      const { x: _x, why: _w, ...rest } = s;
      return { ...rest, e: now };
    }
    return { ...s, x: 1 as const, e: now, ...(why ? { why } : {}) };
  });
  writeSessions(next);
}

export const __testing = { readPending, CONFIRM_KEY };
