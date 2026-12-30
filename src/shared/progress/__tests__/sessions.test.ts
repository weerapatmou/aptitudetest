import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SCORE_KEYS, readTestScore, reportResult } from '..';
import {
  IDLE_MS,
  PENDING_KEY,
  ROUND_EVENT,
  SESSIONS_KEY,
  closePractice,
  pendingConfirms,
  readSessions,
  resolveConfirm,
  setCounted,
} from '../sessions';
import { PER_TEST_CAP, capSessions, mergeSessions, type Session } from '../sessionLog';
import { roundFromPart, roundFromTally } from '../round';
import { makePartResult } from '@/pro1/types';
import { resolve } from '@/shared/sync/merge';
import { isSynced } from '@/shared/sync/keys';

const T0 = new Date(2026, 11, 30, 9, 0).getTime();
const at = (min: number) => new Date(T0 + min * 60_000);

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

describe('practice rounds', () => {
  it('builds up items and closes them into one round when the user leaves', () => {
    for (let i = 0; i < 5; i++) reportResult('rotation', i < 4 ? 1 : 0, 1, at(i));
    expect(readSessions()).toEqual([]);
    const events: unknown[] = [];
    const on = (e: Event) => events.push((e as CustomEvent).detail);
    window.addEventListener(ROUND_EVENT, on);
    closePractice(at(6).getTime(), { keep: 'home' });
    window.removeEventListener(ROUND_EVENT, on);
    const [s] = readSessions();
    expect(s).toMatchObject({ test: 'rotation', mode: 'practice', n: 5, r: 4, w: 1, b: 0, sec: 240, cum: 1 });
    expect(events).toEqual([{ kind: 'practice', session: s }]);
    expect(window.localStorage.getItem(PENDING_KEY)).toBeNull();
  });

  it('stays open while the user is still on that test, and closes once idle', () => {
    for (let i = 0; i < 3; i++) reportResult('rotation', 1, 1, at(i));
    expect(closePractice(at(5).getTime(), { keep: 'rotation' })).toBeNull();
    expect(closePractice(at(2).getTime() + IDLE_MS + 1, { keep: 'rotation' })).not.toBeNull();
  });

  it('closes when another test starts or after a long gap', () => {
    for (let i = 0; i < 3; i++) reportResult('rotation', 1, 1, at(i));
    reportResult('matching', 1, 1, at(4));
    expect(readSessions().map((s) => s.test)).toEqual(['rotation']);
    for (let i = 0; i < 3; i++) reportResult('matching', 1, 1, at(5 + i));
    reportResult('matching', 1, 1, at(100));
    expect(readSessions().map((s) => [s.test, s.n])).toEqual([
      ['rotation', 3],
      ['matching', 4],
    ]);
  });

  it('drops stretches shorter than 3 items', () => {
    reportResult('rotation', 1, 1, at(0));
    reportResult('rotation', 1, 1, at(1));
    expect(closePractice(at(2).getTime())).toBeNull();
    expect(readSessions()).toEqual([]);
  });

  it('keeps the pending stretch on this device only', () => {
    expect(isSynced(PENDING_KEY)).toBe(false);
    expect(isSynced(SESSIONS_KEY)).toBe(true);
  });
});

describe('timed rounds', () => {
  const part = makePartResult(
    'box-folding',
    [...Array(18).fill({ correct: true, ms: 1 }), ...Array(4).fill({ correct: false, ms: 1 }), ...Array(2).fill({ correct: null, ms: 0 })],
    300,
    4,
  );

  it('waits for the user, then logs the round with its details', () => {
    reportResult('pro1-box-folding', part.right, part.total, { now: at(0), round: roundFromPart(part, 360) });
    expect(readSessions()).toEqual([]);
    const [req] = pendingConfirms();
    expect(req!.sessions[0]).toMatchObject({ test: 'pro1-box-folding', mode: 'exam', n: 24, r: 18, w: 4, b: 2, sec: 300, lim: 360, k: 4, cum: 1 });
    resolveConfirm(req!.id, true);
    expect(pendingConfirms()).toEqual([]);
    expect(readSessions()).toHaveLength(1);
    expect(readTestScore('pro1-box-folding')).toEqual({ correct: 18, total: 24 });
  });

  it('"don’t count" keeps it marked and takes it back out of the running score', () => {
    reportResult('pro1-box-folding', 5, 10, { now: at(0) }); // earlier history
    closePractice(at(1).getTime());
    reportResult('pro1-box-folding', part.right, part.total, { now: at(2), round: roundFromPart(part) });
    resolveConfirm(pendingConfirms()[0]!.id, false, 'disturbed', at(3).getTime());
    const exam = readSessions().find((s) => s.mode === 'exam')!;
    expect(exam).toMatchObject({ x: 1, why: 'disturbed' });
    expect(readTestScore('pro1-box-folding')).toEqual({ correct: 5, total: 10 });

    setCounted(exam.id, true, undefined, at(4).getTime());
    expect(readSessions().find((s) => s.id === exam.id)!.x).toBeUndefined();
    expect(readTestScore('pro1-box-folding')).toEqual({ correct: 23, total: 34 });
  });

  it('closes practice of the same test first, as its own round', () => {
    for (let i = 0; i < 4; i++) reportResult('rotation', 1, 1, at(i));
    reportResult('rotation', 8, 10, { now: at(5), round: roundFromTally({ right: 8, wrong: 1, blank: 1, k: 5 }) });
    expect(readSessions().map((s) => s.mode)).toEqual(['practice']);
    resolveConfirm(pendingConfirms()[0]!.id, true);
    expect(readSessions().map((s) => s.mode)).toEqual(['practice', 'exam']);
  });

  it('logs a full simulation as one confirmation with every part under its own test', () => {
    reportResult('pro1-sim', 30, 44, {
      now: at(0),
      round: { right: 30, wrong: 8, blank: 6, total: 44 },
      parts: [
        { test: 'pro1-box-folding', round: roundFromPart(part) },
        { test: 'pro1-number-series', round: { right: 12, wrong: 4, blank: 4, total: 20, k: 5 } },
      ],
    });
    const [req] = pendingConfirms();
    expect(req!.sessions.map((s) => [s.test, s.mode])).toEqual([
      ['pro1-sim', 'sim'],
      ['pro1-box-folding', 'sim'],
      ['pro1-number-series', 'sim'],
    ]);
    expect(new Set(req!.sessions.map((s) => s.sim)).size).toBe(1);
    resolveConfirm(req!.id, true);

    // Leaving one part out leaves out the whole sitting; only the sim had a running score.
    const part1 = readSessions().find((s) => s.test === 'pro1-box-folding')!;
    setCounted(part1.id, false, 'tech');
    expect(readSessions().every((s) => s.x === 1)).toBe(true);
    expect(readTestScore('pro1-sim')).toEqual({ correct: 0, total: 0 });
    expect(window.localStorage.getItem(SCORE_KEYS['pro1-box-folding'])).toBeNull();
  });
});

describe('log merge across devices', () => {
  const s = (id: string, t: number, more: Partial<Session> = {}): Session => ({ id, t, test: 'rotation', mode: 'exam', n: 10, r: 5, w: 0, b: 5, ...more });

  it('keeps every round from both sides, and the newer count/skip choice', () => {
    const a = [s('1', 1), s('2', 2, { x: 1, e: 50 })];
    const b = [s('2', 2), s('3', 3)];
    const m = mergeSessions(a, b);
    expect(m.map((x) => x.id)).toEqual(['1', '2', '3']);
    expect(m[1]!.x).toBe(1);
    // Restored later on the other device: the newer choice wins.
    expect(mergeSessions(a, [s('2', 2, { e: 60 })])[1]!.x).toBeUndefined();
  });

  it('caps each test at the newest rounds', () => {
    const many = Array.from({ length: PER_TEST_CAP + 5 }, (_, i) => s(`r${i}`, i));
    const kept = capSessions([...many, s('m', 0, { test: 'matching' })]);
    expect(kept.filter((x) => x.test === 'rotation')).toHaveLength(PER_TEST_CAP);
    expect(kept[0]!.id).toBe('m');
    expect(kept.find((x) => x.id === 'r0')).toBeUndefined();
  });

  it('is the sync rule for the log key', () => {
    const local = JSON.stringify([s('1', 1)]);
    const remote = JSON.stringify([s('2', 2)]);
    const r = resolve('progress:sessions', { v: local, t: 10 }, { v: remote, t: 11 }, 5);
    expect(r.take).toBe('merged');
    expect(JSON.parse((r as { v: string }).v).map((x: Session) => x.id)).toEqual(['1', '2']);
  });
});

describe('reportResult stays compatible', () => {
  it('still takes a Date as the 4th argument', () => {
    vi.useFakeTimers();
    try {
      reportResult('number-series', 3, 4, new Date(2026, 11, 26));
      expect(readTestScore('number-series')).toEqual({ correct: 3, total: 4 });
    } finally {
      vi.useRealTimers();
    }
  });
});
