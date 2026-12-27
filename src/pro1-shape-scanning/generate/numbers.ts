// Which (shape, number) pairs can be mistaken for a target.

import { SHAPE_KINDS, type DecoyClass, type ShapeKind } from '../types';

export const MIN_N = 1;
export const MAX_N = 99;

const SWAPS: Array<[string, string]> = [
  ['1', '7'],
  ['7', '1'],
  ['3', '8'],
  ['8', '3'],
  ['6', '9'],
  ['9', '6'],
];

const inRange = (n: number) => Number.isInteger(n) && n >= MIN_N && n <= MAX_N;

/** 47 → 74; none for one digit, a repeated digit or a trailing 0 (40 → "04"). */
export function reversalOf(n: number): number | null {
  const s = String(n);
  if (s.length !== 2 || s[0] === s[1] || s[1] === '0') return null;
  return Number(s[1]! + s[0]!);
}

/** One digit swapped for a look-alike (1/7, 3/8, 6/9); never the reversal. */
export function lookalikesOf(n: number): number[] {
  const s = String(n);
  const rev = reversalOf(n);
  const out = new Set<number>();
  for (let i = 0; i < s.length; i++)
    for (const [from, to] of SWAPS) {
      if (s[i] !== from) continue;
      const m = Number(s.slice(0, i) + to + s.slice(i + 1));
      if (inRange(m) && m !== n && m !== rev) out.add(m);
    }
  return [...out].sort((a, b) => a - b);
}

/** n ± 1 that is neither the reversal nor a look-alike. */
export function nearOf(n: number): number[] {
  const rev = reversalOf(n);
  const look = lookalikesOf(n);
  return [n - 1, n + 1].filter((m) => inRange(m) && m !== rev && !look.includes(m));
}

/** The class of a same-shape number m relative to target n, or null when m is not a trap. */
export function sameShapeClass(n: number, m: number): Exclude<DecoyClass, 'otherShape'> | null {
  if (m === n) return null;
  if (reversalOf(n) === m) return 'reversal';
  if (lookalikesOf(n).includes(m)) return 'lookalike';
  if (nearOf(n).includes(m)) return 'near';
  return null;
}

export type Combo = { kind: ShapeKind; number: number };
export const comboKey = (c: Combo) => `${c.kind}:${c.number}`;

/** Trap class of cell `c` for target `t`, or null. */
export function classify(t: Combo, c: Combo): DecoyClass | null {
  if (c.number === t.number) return c.kind === t.kind ? null : 'otherShape';
  if (c.kind !== t.kind) return null;
  return sameShapeClass(t.number, c.number);
}

/** Every trap combo for a target, by class. */
export function trapsOf(t: Combo): Record<DecoyClass, Combo[]> {
  const rev = reversalOf(t.number);
  return {
    otherShape: SHAPE_KINDS.filter((k) => k !== t.kind).map((kind) => ({ kind, number: t.number })),
    reversal: rev === null ? [] : [{ kind: t.kind, number: rev }],
    lookalike: lookalikesOf(t.number).map((number) => ({ kind: t.kind, number })),
    near: nearOf(t.number).map((number) => ({ kind: t.kind, number })),
  };
}
