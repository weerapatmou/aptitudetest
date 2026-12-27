// Shared rules of the format: look-alike tables, where an edit may go, and
// the answer quotas. Used by the generator and re-checked by verify.ts.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { LEVELS, type LevelSpec } from './difficulty';
import { footprint } from './edits';
import type { EditType, Field } from './types';

// ── look-alikes ──────────────────────────────────────────────────────────────

const LOWER_LIKE: Record<string, string[]> = {
  a: ['o', 'e'], b: ['h', 'd'], c: ['e', 'o'], d: ['b'], e: ['c', 'o'], f: ['t'], g: ['q', 'y'], h: ['n', 'b'],
  i: ['l', 'j'], j: ['i'], k: ['h'], l: ['i', 't'], m: ['n'], n: ['m', 'h', 'u'], o: ['a', 'c', 'e'], p: ['q'],
  q: ['g', 'p'], r: ['n'], s: ['z'], t: ['f', 'l'], u: ['n', 'v'], v: ['u', 'y'], w: ['v'], x: ['k'], y: ['v', 'g'], z: ['s'],
};
/** Word-start capitals. I → l (lower-case L) is the classic. */
const UPPER_LIKE: Record<string, string[]> = {
  A: ['R'], B: ['R', 'E'], C: ['G', 'O'], D: ['O'], E: ['F', 'B'], F: ['E', 'P'], G: ['C'], H: ['N'], I: ['l'], J: ['I'],
  K: ['X', 'R'], L: ['I'], M: ['N'], N: ['M', 'H'], O: ['Q', 'D'], P: ['R', 'F'], R: ['P', 'B'], S: ['G'], T: ['I', 'Y'],
  U: ['V', 'O'], V: ['U', 'Y'], W: ['V', 'M'], Y: ['V', 'T'],
};
const DIGIT_LIKE: Record<string, string[]> = {
  '0': ['8', '6'], '1': ['7'], '2': ['7'], '3': ['8'], '4': ['9'], '5': ['6'], '6': ['8', '5'], '7': ['1'], '8': ['3', '6'], '9': ['4'],
};

export function lookalikesOf(ch: string, field: Field, allowO: boolean): string[] {
  if (field === 'number') return [...(DIGIT_LIKE[ch] ?? []), ...(allowO && ch === '0' ? ['O'] : [])];
  if (ch >= 'A' && ch <= 'Z') return UPPER_LIKE[ch] ?? [];
  return LOWER_LIKE[ch] ?? [];
}

export const LOWER = 'abcdefghijklmnopqrstuvwxyz'.split('');
const UPPER = 'ABCDEFGHIJKLMNOPRSTUVWY'.split('');
export const DIGITS = '0123456789'.split('');

/** A clearly different character of the same kind (not a look-alike). */
export function plainSub(rng: Rng, ch: string, field: Field): string | null {
  const pool = field === 'number' ? DIGITS : ch >= 'A' && ch <= 'Z' ? UPPER : LOWER;
  const avoid = new Set([ch, ...lookalikesOf(ch, field, true)]);
  const opts = pool.filter((c) => !avoid.has(c));
  return opts.length ? rng.pick(opts) : null;
}

// ── field anatomy ────────────────────────────────────────────────────────────

export const isLetter = (c: string | undefined) => !!c && /[A-Za-z]/.test(c);
export const isLower = (c: string | undefined) => !!c && c >= 'a' && c <= 'z';

export type Anatomy = {
  s: string;
  field: Field;
  /** Index of each word's first and last character (name: two words; number: one). */
  words: Array<[number, number]>;
};

export function anatomy(s: string, field: Field): Anatomy {
  if (field === 'number') return { s, field, words: [[0, s.length - 1]] };
  const comma = s.indexOf(', ');
  return { s, field, words: [[0, comma - 1], [comma + 2, s.length - 1]] };
}

export const wordOf = (a: Anatomy, p: number) => a.words.find(([w0, w1]) => p >= w0 && p <= w1);

/** Does the edit sit in, or right next to, a doubled character (tt, ss, 44)? */
export function touchesDouble(s: string, type: EditType, p: number): boolean {
  const [a, b] = footprint({ type, pos: p });
  // Characters a-1 … b (inclusive): the footprint plus one neighbour each side.
  for (let i = Math.max(0, a - 2); i <= b && i + 1 < s.length; i++) if (s[i] === s[i + 1]) return true;
  return false;
}

/** Candidate positions for an edit type under the level's placement rule. */
export function positions(a: Anatomy, type: EditType, spec: LevelSpec): number[] {
  const { s, field } = a;
  const out: number[] = [];
  const n = s.length;
  const range = type === 'ins' ? n + 1 : n;
  for (let p = 0; p < range; p++) {
    if (field === 'name') {
      if (type === 'ins') {
        // After a letter only: never an extra capital at a word start.
        if (!isLetter(s[p - 1])) continue;
      } else if (type === 'swap') {
        if (!isLower(s[p]) || !isLower(s[p + 1]) || s[p] === s[p + 1]) continue;
      } else if (!isLetter(s[p])) continue;
      const w = wordOf(a, type === 'ins' ? p - 1 : p)!;
      const [w0, w1] = w;
      // A deleted capital leaves a lower-case word start: allowed only as an easy, salient error.
      if (type === 'del' && p === w0 && spec.placement !== 'salient') continue;
      // Never delete a letter of a 3-letter word (it reads as a different name).
      if (type === 'del' && w1 - w0 < 3) continue;
      if (spec.placement === 'salient') {
        const ok =
          type === 'ins' ? p === w0 + 1 || p === w0 + 2 : type === 'swap' ? p === w0 + 1 : p === w0 || p === w0 + 1;
        if (!ok) continue;
      } else if (spec.placement === 'interior') {
        const ok = type === 'ins' ? p > w0 + 1 && p <= w1 : type === 'swap' ? p > w0 && p + 1 < w1 : type === 'sub' ? p < w1 : p > w0 && p < w1;
        if (!ok) continue;
      }
    } else {
      if (type === 'swap' && (p + 1 >= n || s[p] === s[p + 1])) continue;
      if (spec.placement === 'salient') {
        const ok =
          type === 'ins'
            ? p <= 1 || p >= n - 1
            : type === 'swap'
              ? p === 0 || p === n - 2
              : p <= 1 || p === n - 1;
        if (!ok) continue;
      } else if (spec.placement === 'interior') {
        const ok = type === 'ins' ? p >= 1 && p <= n - 1 : type === 'swap' ? p >= 1 && p + 2 <= n - 1 : p >= 1 && p <= n - 2;
        if (!ok) continue;
      }
    }
    out.push(p);
  }
  return out;
}

// ── answers ──────────────────────────────────────────────────────────────────

/** Exact counts of each answer for `n` rows (largest remainder). */
export function answerQuotas(level: Pro1Level, n: number): number[] {
  const w = LEVELS[level].answerWeights;
  const raw = w.map((x) => x * n);
  const q = raw.map(Math.floor);
  let left = n - q.reduce((s, x) => s + x, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (const [, i] of order) {
    if (left <= 0) break;
    q[i]!++;
    left--;
  }
  return q;
}

