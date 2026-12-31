import { useSyncExternalStore } from 'react';
import type { Lang } from './types';

/**
 * Progress and spaced review, kept exactly as the original Picture Grammar
 * site stored them (same localStorage keys and rules): a score of 80% or more
 * moves a lesson up one box, less sends it back to box 1 (tomorrow).
 */
const KEY = 'gg.progress.v1';
const LANG_KEY = 'gg.lang';
const SHADOW_KEY = 'gg.shadow.v1';
const DAILY_KEY = 'gg.daily.v1';
export const INTERVALS = [1, 3, 7, 16, 35];

export type LessonRecord = { box: number; runs: number; best?: number; last?: number; due?: string; done?: string };
export type Progress = { lessons: Record<string, LessonRecord>; lastId?: string };
export type Status = 'new' | 'due' | 'done';

export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const startOfDay = (now: Date) => {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked */
  }
}

// One tiny pub/sub for everything here, so the map and lesson pages update together.
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

export function loadProgress(): Progress {
  const p = readJson<Progress>(KEY, { lessons: {} });
  return p && typeof p === 'object' && p.lessons ? p : { lessons: {} };
}
function saveProgress(p: Progress) {
  writeJson(KEY, p);
  emit();
}

/** Score a finished practice round and schedule the next review. */
export function record(id: string, pct: number, now = new Date()): LessonRecord {
  const p = loadProgress();
  const r: LessonRecord = { ...(p.lessons[id] ?? { box: 0, runs: 0 }) };
  r.runs++;
  r.best = Math.max(r.best ?? 0, pct);
  r.last = pct;
  r.box = pct >= 80 ? Math.min((r.box || 0) + 1, INTERVALS.length) : 1;
  const due = startOfDay(now);
  due.setDate(due.getDate() + INTERVALS[r.box - 1]);
  r.due = ymd(due);
  r.done = r.done ?? ymd(now);
  p.lessons[id] = r;
  p.lastId = id;
  saveProgress(p);
  return r;
}

export function status(id: string, p: Progress, now = new Date()): Status {
  const r = p.lessons[id];
  if (!r) return 'new';
  return r.due && r.due <= ymd(startOfDay(now)) ? 'due' : 'done';
}

export function setLastId(id: string) {
  const p = loadProgress();
  if (p.lastId === id) return;
  p.lastId = id;
  saveProgress(p);
}

let progressRaw: string | null = null;
let progressSnap: Progress = { lessons: {} };
function progressSnapshot(): Progress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    /* ignore */
  }
  if (raw !== progressRaw) {
    progressRaw = raw;
    progressSnap = loadProgress();
  }
  return progressSnap;
}
export const useProgress = () => useSyncExternalStore(subscribe, progressSnapshot, progressSnapshot);

// Language (TH explanations or plain-English explanations)
export function readLang(): Lang {
  try {
    return window.localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'th';
  } catch {
    return 'th';
  }
}
export function setLang(l: Lang) {
  try {
    window.localStorage.setItem(LANG_KEY, l);
  } catch {
    /* ignore */
  }
  emit();
}
export const useLangValue = () => useSyncExternalStore(subscribe, readLang, readLang);

// Shadowing: sentences the learner can say ("got it"), keyed "<lessonId>|<plain sentence>".
export const loadShadow = () => readJson<Record<string, string>>(SHADOW_KEY, {});
export function toggleShadow(key: string, now = new Date()): Record<string, string> {
  const m = loadShadow();
  if (m[key]) delete m[key];
  else m[key] = ymd(now);
  writeJson(SHADOW_KEY, m);
  return m;
}

// Daily Mix: streak and recent scores.
export type DailyLog = { last?: string; streak?: number; history?: { d: string; score: number }[] };
export const loadDaily = () => readJson<DailyLog>(DAILY_KEY, {});
export function isYesterday(d: string | undefined, now = new Date()) {
  if (!d) return false;
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  return d === ymd(y);
}
export function currentStreak(log: DailyLog, now = new Date()) {
  return log.last === ymd(now) || isYesterday(log.last, now) ? (log.streak ?? 0) : 0;
}
export function logDaily(score: number, now = new Date()): DailyLog {
  const log = loadDaily();
  const today = ymd(now);
  if (log.last !== today) {
    log.streak = isYesterday(log.last, now) ? (log.streak ?? 0) + 1 : 1;
    log.last = today;
  }
  log.history = [...(log.history ?? []), { d: today, score }].slice(-60);
  writeJson(DAILY_KEY, log);
  return log;
}

// Accent for speech: American, British, Australian, or a mix of whichever are installed.
const ACCENT_KEY = 'gg.accent';
export type Accent = 'us' | 'gb' | 'au' | 'mix';
const ACCENT_VALUES: Accent[] = ['us', 'gb', 'au', 'mix'];
export function readAccent(): Accent {
  try {
    const v = window.localStorage.getItem(ACCENT_KEY) as Accent | null;
    return v && ACCENT_VALUES.includes(v) ? v : 'us';
  } catch {
    return 'us';
  }
}
export function setAccent(a: Accent) {
  try {
    window.localStorage.setItem(ACCENT_KEY, a);
  } catch {
    /* ignore */
  }
  emit();
}
export const useAccent = () => useSyncExternalStore(subscribe, readAccent, readAccent);

/**
 * Spaced review for Phrases (one record per situation) and Vocab (one per
 * card), on the same 1/3/7/16/35-day boxes as the lessons, each in its own key.
 */
export const PHRASES_KEY = 'gg.phrases.v1';
export const VOCAB_KEY = 'gg.vocab.v1';
export type SrsKey = typeof PHRASES_KEY | typeof VOCAB_KEY;
export type SrsBook = { items: Record<string, LessonRecord>; lastId?: string };

export function loadBook(key: SrsKey): SrsBook {
  const b = readJson<SrsBook>(key, { items: {} });
  return b && typeof b === 'object' && b.items && typeof b.items === 'object' ? b : { items: {} };
}

/** How a review went: a score (80%+ moves up), or a flash-card grade. */
export type Grade = number | 'good' | 'almost' | 'again';

export function review(key: SrsKey, id: string, grade: Grade, now = new Date()): LessonRecord {
  const b = loadBook(key);
  const r: LessonRecord = { ...(b.items[id] ?? { box: 0, runs: 0 }) };
  const pct = typeof grade === 'number' ? grade : grade === 'good' ? 100 : grade === 'almost' ? 60 : 0;
  r.runs++;
  r.best = Math.max(r.best ?? 0, pct);
  r.last = pct;
  // "almost" keeps the box (at least 1) and comes back tomorrow; below 80% otherwise restarts at box 1
  r.box = pct >= 80 ? Math.min((r.box || 0) + 1, INTERVALS.length) : grade === 'almost' ? Math.max(1, r.box || 0) : 1;
  const due = startOfDay(now);
  due.setDate(due.getDate() + (grade === 'almost' ? 1 : INTERVALS[r.box - 1]));
  r.due = ymd(due);
  r.done = r.done ?? ymd(now);
  b.items[id] = r;
  b.lastId = id;
  writeJson(key, b);
  emit();
  return r;
}

export function itemStatus(b: SrsBook, id: string, now = new Date()): Status {
  const r = b.items[id];
  if (!r) return 'new';
  return r.due && r.due <= ymd(startOfDay(now)) ? 'due' : 'done';
}

const bookRaw: Partial<Record<SrsKey, string | null>> = {};
const bookSnap: Partial<Record<SrsKey, SrsBook>> = {};
function bookSnapshot(key: SrsKey): SrsBook {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    /* ignore */
  }
  if (!(key in bookSnap) || raw !== bookRaw[key]) {
    bookRaw[key] = raw;
    bookSnap[key] = loadBook(key);
  }
  return bookSnap[key]!;
}
export function useBook(key: SrsKey): SrsBook {
  return useSyncExternalStore(
    subscribe,
    () => bookSnapshot(key),
    () => bookSnapshot(key),
  );
}
