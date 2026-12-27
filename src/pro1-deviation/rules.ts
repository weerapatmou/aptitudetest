// Shared rules of the format: look-alike tables, where an edit may go, the
// gap between edits and the answer quotas. Used by the generator and
// re-checked by verify.ts.
//
// Counting rule (documented once, here): every error unit counts 1 —
// a changed letter or digit, a missing letter, an extra letter, and two
// neighbouring characters in swapped order (1, not 2). This is exactly the
// optimal-string-alignment distance (osa.ts), and every row is proven to
// have that distance equal to its answer.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { LevelSpec } from './difficulty';
import { footprint, gapBetween } from './edits';
import { SCALES, type Edit, type EditType, type Field, type Scale } from './types';

// ── look-alikes ──────────────────────────────────────────────────────────────

/** Upper-case look-alikes in a typewriter face: I/L, E/F, N/H, O/Q, C/G, M/N, U/V, R/P, plus a few close pairs. */
const UPPER_LIKE: Record<string, string[]> = {
  I: ['L'],
  L: ['I'],
  E: ['F'],
  F: ['E'],
  N: ['H', 'M'],
  H: ['N'],
  M: ['N'],
  O: ['Q', 'D'],
  Q: ['O'],
  D: ['O'],
  C: ['G'],
  G: ['C'],
  U: ['V'],
  V: ['U', 'Y'],
  Y: ['V'],
  R: ['P'],
  P: ['R'],
  K: ['X'],
  X: ['K'],
  B: ['R'],
};
const DIGIT_LIKE: Record<string, string[]> = {
  '0': ['8', '6'], '1': ['7'], '2': ['7'], '3': ['8'], '4': ['9'], '5': ['6'], '6': ['8', '5'], '7': ['1'], '8': ['3', '6'], '9': ['4'],
};

export function lookalikesOf(ch: string, field: Field): string[] {
  return (field === 'number' ? DIGIT_LIKE[ch] : UPPER_LIKE[ch]) ?? [];
}

export const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const DIGITS = '0123456789'.split('');

/** A clearly different character of the same kind (not a look-alike). */
export function plainSub(rng: Rng, ch: string, field: Field): string | null {
  const pool = field === 'number' ? DIGITS : UPPER;
  const avoid = new Set([ch, ...lookalikesOf(ch, field)]);
  const opts = pool.filter((c) => !avoid.has(c));
  return opts.length ? rng.pick(opts) : null;
}

// ── field anatomy ────────────────────────────────────────────────────────────

const isUpper = (c: string | undefined) => !!c && c >= 'A' && c <= 'Z';
const isDigit = (c: string | undefined) => !!c && c >= '0' && c <= '9';
/** A character that may carry an error: a letter in the name, a digit in the number (never the space or colon). */
export const isBody = (field: Field, c: string | undefined) => (field === 'name' ? isUpper(c) : isDigit(c));

export type Anatomy = {
  s: string;
  field: Field;
  /** First and last index of each word (name: FIRST, LAST) or digit group (number: NN, NNNNNN). */
  words: Array<[number, number]>;
};

export function anatomy(s: string, field: Field): Anatomy {
  const sep = field === 'name' ? ' ' : ':';
  const k = s.indexOf(sep);
  return { s, field, words: [[0, k - 1], [k + 1, s.length - 1]] };
}

export const wordOf = (a: Anatomy, p: number) => a.words.find(([w0, w1]) => p >= w0 && p <= w1);

/** Does the edit sit in, or right next to, a doubled character (TT, SS, 44)? */
export function touchesDouble(s: string, type: EditType, p: number): boolean {
  const [a, b] = footprint({ type, pos: p });
  for (let i = Math.max(0, a - 2); i <= b && i + 1 < s.length; i++) if (s[i] === s[i + 1] && s[i] !== ' ') return true;
  return false;
}

function placementOk(spec: LevelSpec, field: Field, type: EditType, p: number, w0: number, w1: number, n: number): boolean {
  if (spec.placement === 'mixed') return true;
  if (spec.placement === 'salient') {
    // Word / group starts and ends.
    if (type === 'ins') return p === w0 + 1 || p === w1 + 1;
    if (type === 'swap') return p === w0 || p === w1 - 1;
    return p <= w0 + 1 || p >= w1 - 1;
  }
  // interior
  if (field === 'name') {
    if (type === 'ins') return p > w0 + 1 && p <= w1;
    if (type === 'swap') return p > w0 && p + 1 < w1;
    if (type === 'sub') return p < w1; // word-start look-alikes are a Hard trap
    return p > w0 && p < w1;
  }
  // number: anything but the very first and very last digit
  if (type === 'swap') return p >= 1 && p + 1 <= n - 2;
  return p >= 1 && p <= n - 2;
}

/** Candidate positions for an edit type under the level's placement rule. */
export function positions(a: Anatomy, type: EditType, spec: LevelSpec): number[] {
  const { s, field } = a;
  const out: number[] = [];
  // Numbers keep their NN:NNNNNN shape: only changed or swapped digits.
  if (field === 'number' && (type === 'del' || type === 'ins')) return out;
  const n = s.length;
  const range = type === 'ins' ? n + 1 : n;
  for (let p = 0; p < range; p++) {
    // An insertion is anchored on the letter before it (never at a word start).
    const at = type === 'ins' ? p - 1 : p;
    if (!isBody(field, s[at])) continue;
    if (type === 'swap' && (!isBody(field, s[p + 1]) || s[p] === s[p + 1])) continue;
    const [w0, w1] = wordOf(a, at)!;
    if (type === 'del') {
      // A missing first letter is an Easy, salient error only; never shorten a word below 3 letters.
      if (p === w0 && spec.placement !== 'salient') continue;
      if (w1 - w0 < 3) continue;
    }
    if (!placementOk(spec, field, type, p, w0, w1, n)) continue;
    out.push(p);
  }
  return out;
}

/** May `b` be added next to `a` under the level's gap rule? */
export function gapOk(a: Pick<Edit, 'type' | 'pos'>, b: Pick<Edit, 'type' | 'pos'>, spec: LevelSpec): boolean {
  const g = gapBetween(a, b);
  if (g >= spec.minGap) return true;
  return spec.adjacentSubs && g >= 0 && a.type === 'sub' && b.type === 'sub';
}

// ── answers ──────────────────────────────────────────────────────────────────

/** Rows per answer letter on an `n`-row sheet: every letter gets ⌊n/L⌋ or ⌈n/L⌉. */
export function letterBounds(scale: Scale, n: number): [number, number] {
  const L = SCALES[scale].letters.length;
  return [Math.floor(n / L), Math.ceil(n / L)];
}

/** Exact rows per letter: the remainder goes to letters picked by the seeded RNG. */
export function letterQuotas(rng: Rng, scale: Scale, n: number): number[] {
  const L = SCALES[scale].letters.length;
  const q = Array<number>(L).fill(Math.floor(n / L));
  const order = rng.shuffle(Array.from({ length: L }, (_, i) => i));
  for (let k = 0; k < n - Math.floor(n / L) * L; k++) q[order[k]!]!++;
  return q;
}
