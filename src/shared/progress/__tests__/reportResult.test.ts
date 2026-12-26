import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { TEST_IDS } from '@/demo/home/catalog';
import { loadHome } from '@/demo/home/store';
import {
  DAILY_KEY,
  PROGRESS_EVENT,
  SCORE_KEYS,
  readDailyLog,
  readTestScore,
  reportResult,
  resetTestScore,
  useTestScore,
} from '..';

const NOW = new Date(2026, 11, 26, 10, 0, 0);
const get = (key: string) => JSON.parse(window.localStorage.getItem(key) ?? 'null');

beforeEach(() => window.localStorage.clear());
afterEach(() => window.localStorage.clear());

describe('reportResult', () => {
  it('adds to the test score and to today’s log', () => {
    reportResult('number-series', 1, 1, NOW);
    reportResult('number-series', 0, 1, NOW);
    reportResult('number-series', 7, 10, NOW);
    expect(get(SCORE_KEYS['number-series'])).toEqual({ correct: 8, total: 12 });
    expect(get(DAILY_KEY)).toEqual({ date: '2026-12-26', count: 12 });
  });

  it('adds to existing history under the legacy key', () => {
    window.localStorage.setItem('jigsaw:score', JSON.stringify({ correct: 30, total: 50 }));
    reportResult('jigsaw-puzzle', 4, 5, NOW);
    expect(get('jigsaw:score')).toEqual({ correct: 34, total: 55 });
  });

  it('starts a new daily count on a new day', () => {
    reportResult('cube-counting', 3, 4, new Date(2026, 11, 25, 23, 0));
    reportResult('cube-counting', 1, 2, NOW);
    expect(readDailyLog()).toEqual({ date: '2026-12-26', count: 2 });
    expect(readTestScore('cube-counting')).toEqual({ correct: 4, total: 6 });
  });

  it('ignores empty results and clamps correct to [0, total]', () => {
    reportResult('flip-box', 0, 0, NOW);
    expect(window.localStorage.getItem(SCORE_KEYS['flip-box'])).toBeNull();
    expect(window.localStorage.getItem(DAILY_KEY)).toBeNull();
    reportResult('flip-box', 5, 2, NOW);
    reportResult('flip-box', -1, 1, NOW);
    expect(readTestScore('flip-box')).toEqual({ correct: 2, total: 3 });
  });

  it('survives corrupt stored values', () => {
    window.localStorage.setItem(SCORE_KEYS.rotation, '{oops');
    window.localStorage.setItem(DAILY_KEY, '"x"');
    reportResult('rotation', 1, 1, NOW);
    expect(readTestScore('rotation')).toEqual({ correct: 1, total: 1 });
    expect(readDailyLog()).toEqual({ date: '2026-12-26', count: 1 });
  });

  it('fires the progress event', () => {
    const seen: unknown[] = [];
    const on = (e: Event) => seen.push((e as CustomEvent).detail);
    window.addEventListener(PROGRESS_EVENT, on);
    reportResult('matching', 1, 1, NOW);
    window.removeEventListener(PROGRESS_EVENT, on);
    expect(seen).toEqual([{ testId: 'matching' }]);
  });

  it('every catalog test can report', () => {
    for (const id of TEST_IDS) reportResult(id, 1, 2, NOW);
    for (const id of TEST_IDS) expect(readTestScore(id)).toEqual({ correct: 1, total: 2 });
    expect(readDailyLog()!.count).toBe(TEST_IDS.length * 2);
  });
});

describe('resetting a score', () => {
  it('zeros the test but keeps today’s count', () => {
    reportResult('read-back', 3, 5, NOW);
    reportResult('two-d-puzzle', 1, 1, NOW);
    resetTestScore('read-back');
    expect(readTestScore('read-back')).toEqual({ correct: 0, total: 0 });
    expect(readDailyLog()).toEqual({ date: '2026-12-26', count: 6 });
  });
});

describe('home snapshot', () => {
  it('shows every test and today’s count from the daily log', () => {
    reportResult('number-series', 2, 3);
    reportResult('cube-counting', 1, 1);
    resetTestScore('cube-counting');
    const snap = loadHome(TEST_IDS);
    expect(Object.keys(snap.scores).sort()).toEqual([...TEST_IDS].sort());
    expect(snap.scores['number-series']).toEqual({ correct: 2, total: 3 });
    expect(snap.scores['cube-counting']).toEqual({ correct: 0, total: 0 });
    expect(snap.totals).toEqual({ correct: 2, total: 3 });
    expect(snap.todayCount).toBe(4);
  });
});

describe('useTestScore', () => {
  it('reads, reports and resets through the shared storage', () => {
    window.localStorage.setItem('assembly:score', JSON.stringify({ correct: 2, total: 4 }));
    const { result } = renderHook(() => useTestScore('polygon-assembly'));
    expect(result.current[0]).toEqual({ correct: 2, total: 4 });
    act(() => result.current[1](1, 1));
    expect(result.current[0]).toEqual({ correct: 3, total: 5 });
    expect(get('assembly:score')).toEqual({ correct: 3, total: 5 });
    act(() => result.current[2]());
    expect(result.current[0]).toEqual({ correct: 0, total: 0 });
    expect(readDailyLog()!.count).toBe(1);
  });
});
