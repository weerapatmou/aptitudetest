// Deciding which copy of a key wins when this browser and the cloud disagree.
// Pure: no DOM, no Firebase.
//
// Every key carries `t`, the time it was last edited, and the browser also
// remembers `s`, the cloud's `t` the last time the two agreed. That makes it
// a three-way merge:
//   - only the cloud changed since then  -> take the cloud copy
//   - only this browser changed          -> keep it (and push it)
//   - both changed (offline on two devices, or the very first sign-in on a
//     browser that already had progress) -> combine them with the key's rule
// Combining only ever happens for real conflicts, so deleting something on
// one device isn't undone by a union on the next pull.

import { mergeSessions, normalizeSessions } from '@/shared/progress/sessionLog';

/** One key's value as stored: the raw localStorage string, or null once removed. */
export type Entry = { v: string | null; t: number };

export type Resolution =
  /** Keep this browser's copy; push it if the cloud doesn't have it. */
  | { take: 'local' }
  /** Write the cloud's copy into this browser. */
  | { take: 'remote' }
  /** A combination of both: write it here and push it. */
  | { take: 'merged'; v: string };

export function resolve(key: string, local: Entry | undefined, remote: Entry | undefined, synced: number | undefined): Resolution {
  if (!remote) return { take: 'local' };
  if (!local) return { take: 'remote' };
  if (local.v === remote.v) return { take: 'remote' };
  const localChanged = synced === undefined || local.t > synced;
  const remoteChanged = synced === undefined || remote.t !== synced;
  if (!localChanged) return { take: 'remote' };
  if (!remoteChanged) return { take: 'local' };
  if (local.v !== null && remote.v !== null) {
    const merged = combine(key, parse(local.v), parse(remote.v), local.t > remote.t);
    if (merged !== undefined) {
      const v = JSON.stringify(merged);
      if (v === remote.v) return { take: 'remote' };
      if (v === local.v) return { take: 'local' };
      return { take: 'merged', v };
    }
  }
  // No rule for this key: the later edit wins, and the cloud wins a tie
  // (two browsers that both had data before sync existed).
  return local.t > remote.t ? { take: 'local' } : { take: 'remote' };
}

function parse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === 'string' ? v : '');

/**
 * Combine two edited copies of `key`. `localNewer` says which side was edited
 * last, for fields where only one value can be kept. Returns undefined when
 * the key has no rule or a side isn't the expected shape.
 */
function combine(key: string, a: unknown, b: unknown, localNewer: boolean): unknown {
  const [newer, older] = localNewer ? [a, b] : [b, a];
  switch (key) {
    case 'gg.progress.v1':
      return isObj(a) && isObj(b) ? englishProgress(newer as Obj, older as Obj) : undefined;
    case 'gg.daily.v1':
      return isObj(a) && isObj(b) ? englishDaily(a, b) : undefined;
    case 'gg.phrases.v1':
    case 'gg.vocab.v1':
      return isObj(a) && isObj(b) ? srsBook(newer as Obj, older as Obj) : undefined;
    case 'gg.shadow.v1':
      return isObj(a) && isObj(b) ? { ...(older as Obj), ...(newer as Obj) } : undefined;
    case 'bk:progress':
      return isObj(a) && isObj(b) ? bkProgress(newer as Obj, older as Obj) : undefined;
    case 'home:days':
      return Array.isArray(a) && Array.isArray(b) ? unionStrings(a, b).sort() : undefined;
    case 'home:visited':
    case 'interview:stars':
      return Array.isArray(a) && Array.isArray(b) ? unionStrings(a, b) : undefined;
    case 'progress:daily':
      return isObj(a) && isObj(b) ? dailyCount(a, b) : undefined;
    case 'interview:answers':
      return isObj(a) && isObj(b) ? newestPerId(a, b) : undefined;
    case 'progress:sessions':
      return Array.isArray(a) && Array.isArray(b) ? mergeSessions(normalizeSessions(a), normalizeSessions(b)) : undefined;
  }
  if (key.endsWith(':score') || key.endsWith(':pages')) return isObj(a) && isObj(b) ? score(newer as Obj, older as Obj) : undefined;
  return undefined;
}

const unionStrings = (a: unknown[], b: unknown[]) => Array.from(new Set([...a, ...b].filter((x): x is string => typeof x === 'string')));

/** English lessons: every lesson either side has; for one both have, the copy practised more. */
function englishProgress(newer: Obj, older: Obj) {
  const nl = isObj(newer.lessons) ? newer.lessons : {};
  const ol = isObj(older.lessons) ? older.lessons : {};
  const lessons: Obj = { ...ol };
  for (const [id, rec] of Object.entries(nl)) {
    const other = lessons[id];
    if (!isObj(other) || !isObj(rec)) {
      lessons[id] = rec;
      continue;
    }
    const byRuns = num(rec.runs) - num(other.runs);
    const byDue = str(rec.due).localeCompare(str(other.due));
    lessons[id] = byRuns > 0 || (byRuns === 0 && byDue >= 0) ? rec : other;
  }
  const lastId = typeof newer.lastId === 'string' ? newer.lastId : older.lastId;
  return lastId === undefined ? { ...older, ...newer, lessons } : { ...older, ...newer, lessons, lastId };
}

/** English Phrases / Vocab review books: every item either side has; for one both have, the copy reviewed more. */
function srsBook(newer: Obj, older: Obj) {
  const merged = englishProgress({ ...newer, lessons: newer.items }, { ...older, lessons: older.items });
  const { lessons, ...rest } = merged;
  return { ...rest, items: lessons };
}

/** English Daily Mix: every day's scores from both sides, the streak of the side that played last. */
function englishDaily(a: Obj, b: Obj) {
  const seen = new Set<string>();
  const history = [...(Array.isArray(a.history) ? a.history : []), ...(Array.isArray(b.history) ? b.history : [])]
    .filter((h): h is { d: string; score: number } => isObj(h) && typeof h.d === 'string')
    .filter((h) => {
      const id = `${h.d}|${h.score}`;
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .sort((x, y) => x.d.localeCompare(y.d))
    .slice(-60);
  const cmp = str(a.last).localeCompare(str(b.last));
  const lead = cmp > 0 ? a : cmp < 0 ? b : num(a.streak) >= num(b.streak) ? a : b;
  return { ...lead, history };
}

/** Basic Knowledge: lessons done on either side, every quick-check answered, the best exam score. */
function bkProgress(newer: Obj, older: Obj) {
  const done = unionStrings(Array.isArray(older.done) ? older.done : [], Array.isArray(newer.done) ? newer.done : []);
  const checks = { ...(isObj(older.checks) ? older.checks : {}), ...(isObj(newer.checks) ? newer.checks : {}) };
  const ne = isObj(newer.exams) ? newer.exams : {};
  const oe = isObj(older.exams) ? older.exams : {};
  const exams: Obj = { ...oe };
  for (const [id, x] of Object.entries(ne)) {
    const y = exams[id];
    if (!isObj(x) || !isObj(y)) {
      exams[id] = x;
      continue;
    }
    const latest = num(x.at) >= num(y.at) ? x : y;
    exams[id] = { ...latest, best: Math.max(num(x.best), num(y.best)) };
  }
  const last = typeof newer.last === 'string' ? newer.last : older.last;
  return last === undefined ? { done, checks, exams } : { done, checks, exams, last };
}

/** Items answered today: the later day, or the larger count for the same day. */
function dailyCount(a: Obj, b: Obj) {
  const cmp = str(a.date).localeCompare(str(b.date));
  if (cmp !== 0) return cmp > 0 ? a : b;
  return num(a.count) >= num(b.count) ? a : b;
}

/** Interview answers: for each question, the answer edited last. */
function newestPerId(a: Obj, b: Obj) {
  const out: Obj = { ...b };
  for (const [id, x] of Object.entries(a)) {
    const y = out[id];
    out[id] = isObj(x) && isObj(y) && num(y.updated) > num(x.updated) ? y : x;
  }
  return out;
}

/** A running score: the side with more items answered, unless the later edit was a reset. */
function score(newer: Obj, older: Obj) {
  if (num(newer.total) === 0) return newer;
  return num(newer.total) >= num(older.total) ? newer : older;
}
