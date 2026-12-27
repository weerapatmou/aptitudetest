// Which (kind, number) labels can be mistaken for a target.

import type { DecoyClass, ShapeKind } from '../types';

export const MIN_N = 10;
export const MAX_N = 99;

/** Digits that read alike in bold sans at speed. */
export const LOOKALIKE_PAIRS: Array<[string, string]> = [
  ['1', '7'],
  ['3', '8'],
  ['5', '6'],
  ['6', '9'],
  ['0', '8'],
];

const inRange = (n: number) => Number.isInteger(n) && n >= MIN_N && n <= MAX_N;

/** 43 → 34; none for a repeated digit (44) or a trailing 0 (40 → "04"). */
export function reversalOf(n: number): number | null {
  const s = String(n);
  if (s.length !== 2 || s[0] === s[1] || s[1] === '0') return null;
  return Number(s[1]! + s[0]!);
}

const lookCache = new Map<number, number[]>();

/** One digit swapped for its look-alike; never the reversal, never out of 10–99. */
export function lookalikesOf(n: number): number[] {
  const hit = lookCache.get(n);
  if (hit) return hit;
  const out = computeLookalikes(n);
  lookCache.set(n, out);
  return out;
}

function computeLookalikes(n: number): number[] {
  const s = String(n);
  const rev = reversalOf(n);
  const out = new Set<number>();
  for (let i = 0; i < s.length; i++)
    for (const [a, b] of LOOKALIKE_PAIRS)
      for (const [from, to] of [
        [a, b],
        [b, a],
      ] as const) {
        if (s[i] !== from) continue;
        const m = Number(s.slice(0, i) + to + s.slice(i + 1));
        if (inRange(m) && m !== n && m !== rev && String(m).length === 2) out.add(m);
      }
  return [...out].sort((x, y) => x - y);
}

export type Combo = { kind: ShapeKind; number: number };
export const comboKey = (c: Combo) => `${c.kind}:${c.number}`;

/** Trap class of label `c` for target `t`, or null (a label of another kind with a look-alike number is not a trap). */
export function classify(t: Combo, c: Combo): DecoyClass | null {
  if (c.number === t.number) return c.kind === t.kind ? null : 'otherKind';
  if (c.kind !== t.kind) return null;
  if (reversalOf(t.number) === c.number) return 'reversal';
  if (lookalikesOf(t.number).includes(c.number)) return 'lookalike';
  return null;
}

/** Every same-kind trap number of a target (reversal and look-alikes). */
export function sameKindTraps(n: number): number[] {
  const r = reversalOf(n);
  return [...(r === null ? [] : [r]), ...lookalikesOf(n)];
}
