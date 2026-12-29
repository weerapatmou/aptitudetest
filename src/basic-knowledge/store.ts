import { useCallback, useEffect, useState } from 'react';

// Progress for Basic Knowledge stays in this browser (localStorage).

export const PROGRESS_KEY = 'bk:progress';

export type ExamScore = { best: number; last: number; total: number; at: number };

export type Progress = {
  /** Lesson keys "course/subject/lesson" marked as done. */
  done: string[];
  /** Quick-check results by "lessonKey#blockIndex": true = answered right first time. */
  checks: Record<string, boolean>;
  exams: Record<string, ExamScore>;
  /** The lesson key opened most recently, for the course page's "continue" button. */
  last?: string;
};

const empty = (): Progress => ({ done: [], checks: {}, exams: {} });

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseProgress(raw: unknown): Progress {
  if (!isObj(raw)) return empty();
  const done = Array.isArray(raw.done) ? Array.from(new Set(raw.done.filter((x): x is string => typeof x === 'string'))) : [];
  const checks: Record<string, boolean> = {};
  if (isObj(raw.checks)) for (const [k, v] of Object.entries(raw.checks)) if (typeof v === 'boolean') checks[k] = v;
  const exams: Record<string, ExamScore> = {};
  if (isObj(raw.exams))
    for (const [k, v] of Object.entries(raw.exams))
      if (isObj(v) && typeof v.best === 'number' && typeof v.last === 'number' && typeof v.total === 'number')
        exams[k] = { best: v.best, last: v.last, total: v.total, at: typeof v.at === 'number' ? v.at : 0 };
  return typeof raw.last === 'string' ? { done, checks, exams, last: raw.last } : { done, checks, exams };
}

function read(): Progress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    return parseProgress(raw === null ? null : JSON.parse(raw));
  } catch {
    return empty();
  }
}

export function useProgress(): [Progress, (f: (p: Progress) => Progress) => void] {
  const [p, setP] = useState<Progress>(() => (typeof window === 'undefined' ? empty() : read()));
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === PROGRESS_KEY) setP(read());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  const update = useCallback((f: (p: Progress) => Progress) => {
    setP((prev) => {
      const next = f(prev);
      if (next === prev) return prev;
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        /* quota / private mode */
      }
      return next;
    });
  }, []);
  return [p, update];
}

export const toggleDone = (p: Progress, key: string): Progress => ({
  ...p,
  done: p.done.includes(key) ? p.done.filter((k) => k !== key) : [...p.done, key],
});

export const recordCheck = (p: Progress, key: string, right: boolean): Progress =>
  key in p.checks ? p : { ...p, checks: { ...p.checks, [key]: right } };

export const recordExam = (p: Progress, id: string, score: number, total: number): Progress => {
  const prev = p.exams[id];
  return { ...p, exams: { ...p.exams, [id]: { best: Math.max(prev?.best ?? 0, score), last: score, total, at: Date.now() } } };
};

export const setLast = (p: Progress, key: string): Progress => (p.last === key ? p : { ...p, last: key });
