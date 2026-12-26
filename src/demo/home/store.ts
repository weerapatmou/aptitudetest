// localStorage-backed wrapper around the pure progress helpers.

import type { TestId } from './catalog';
import { bestStreak, recordDay, streak, sumScores, type Score } from './progress';
import { dailyCount, dayKey } from '@/shared/progress/keys';
import { readDailyLog, readTestScore } from '@/shared/progress/reportResult';

const K = {
  days: 'home:days',
  goal: 'home:goal',
  visited: 'home:visited',
  last: 'home:last',
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota / privacy mode */
  }
}

/** Cumulative score for one test (every test in the catalog has a key). */
export function readScore(id: TestId): Score {
  return readTestScore(id);
}

/** Called whenever a module is opened. */
export function recordVisit(id: TestId) {
  const today = dayKey();
  write(K.days, recordDay(read<string[]>(K.days, []), today));
  const visited = new Set(read<string[]>(K.visited, []));
  visited.add(id);
  write(K.visited, [...visited]);
  write(K.last, id);
}

export function setGoal(goal: number) {
  write(K.goal, goal);
}

export type HomeSnapshot = {
  scores: Partial<Record<TestId, Score>>;
  totals: Score;
  todayCount: number;
  goal: number;
  days: string[];
  streak: number;
  bestStreak: number;
  visited: Set<TestId>;
  last: TestId | null;
};

export function loadHome(ids: TestId[]): HomeSnapshot {
  const scores: Partial<Record<TestId, Score>> = {};
  for (const id of ids) scores[id] = readScore(id);
  const totals = sumScores(Object.values(scores) as Score[]);
  const today = dayKey();
  // Kept by reportResult, so resetting a module's score doesn't wipe today's count.
  const todayCount = dailyCount(readDailyLog(), today);
  const days = read<string[]>(K.days, []);
  const last = read<string | null>(K.last, null);
  return {
    scores,
    totals,
    todayCount,
    goal: Math.max(1, read<number>(K.goal, 30)),
    days,
    streak: streak(days, today),
    bestStreak: bestStreak(days),
    visited: new Set(read<string[]>(K.visited, []).filter((v) => ids.includes(v as TestId)) as TestId[]),
    last: last && ids.includes(last as TestId) ? (last as TestId) : null,
  };
}
