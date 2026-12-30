// Which localStorage keys follow the account to other devices, and where
// they live in Firestore. Pure: no DOM, no Firebase.
//
// Everything syncs unless it is listed here as device-only, so a module added
// later syncs without anyone remembering to register it.

/** Firestore documents under `users/{uid}/sections/`. Each stays well under the 1 MiB limit. */
export type Section = 'english' | 'bk' | 'interview' | 'scores' | 'settings';
export const SECTIONS: readonly Section[] = ['english', 'bk', 'interview', 'scores', 'settings'];

/** The sync engine's own bookkeeping (edit times, which uid this browser holds). */
export const META_KEY = 'sync:meta';
export const OWNER_KEY = 'sync:owner';

const DEVICE_ONLY_EXACT = new Set([
  'site:unlock', // the old PIN gate
  'puzzle:active', // which page this tab was on
  'puzzle:active-sub',
  'puzzle:return',
  'progress:pending', // practice items not yet closed into a round
]);

/** Device-only by suffix: generator seeds and the "don't repeat a question" history. */
const DEVICE_ONLY_SUFFIX = [':lastSeed', ':sessionSeed', ':sigHistory'];

/** Device-only by prefix: an exam run in progress, and the sync engine itself. */
const DEVICE_ONLY_PREFIX = ['sync:', 'pro1sim:run:'];

export function isSynced(key: string): boolean {
  if (!key || DEVICE_ONLY_EXACT.has(key)) return false;
  if (DEVICE_ONLY_PREFIX.some((p) => key.startsWith(p))) return false;
  if (DEVICE_ONLY_SUFFIX.some((s) => key.endsWith(s))) return false;
  return true;
}

export function sectionOf(key: string): Section {
  if (key.startsWith('gg.')) return 'english';
  if (key.startsWith('bk:')) return 'bk';
  if (key.startsWith('interview:')) return 'interview';
  if (key.startsWith('home:') || key.startsWith('progress:') || key.endsWith(':score') || key.endsWith(':pages')) return 'scores';
  return 'settings';
}

/**
 * Firestore field paths can't hold every character a localStorage key might
 * (`.` splits a path, `/` is reserved), so keys are stored escaped.
 */
export const encodeKey = (key: string) => encodeURIComponent(key).replace(/\./g, '%2E');
export const decodeKey = (field: string) => {
  try {
    return decodeURIComponent(field);
  } catch {
    return field;
  }
};
