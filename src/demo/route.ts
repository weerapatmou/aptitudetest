import { isMode, type Mode } from './home/catalog';

/** Pages that own a sub path after their mode, e.g. `#/bk/tang/physics/incline`, `#/english/lesson/s1-04`, `#/progress/rotation`. */
const NESTED: readonly Mode[] = ['bk', 'english', 'progress'];

export type Route = { mode: Mode; sub: string };

/**
 * Parses a location hash (`#/rotation`, `#/bk/tang/physics/incline`) into a
 * mode plus the rest of the path. Returns null for an empty or unknown hash.
 */
export function parseHash(hash: string): Route | null {
  const h = hash.replace(/^#\/?/, '').replace(/\/+$/, '');
  if (!h) return null;
  if (isMode(h)) return { mode: h, sub: '' };
  const slash = h.indexOf('/');
  if (slash < 0) return null;
  const head = h.slice(0, slash);
  if (!isMode(head) || !NESTED.includes(head)) return null;
  return { mode: head, sub: h.slice(slash + 1) };
}

export const hashFor = (mode: Mode, sub = '') => `#/${mode}${sub ? `/${sub}` : ''}`;
