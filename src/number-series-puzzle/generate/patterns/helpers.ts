import type { Difficulty, PatternKind, SeriesLane, SeriesPattern, Trap } from '../../types';
import { fmtNum } from '../../types';
import type { Rng } from '../rng';

export type PatternGenerator = (rng: Rng, length: number) => SeriesPattern;

export const n = fmtNum;

/** Signed step text: +5, −3. */
export const signed = (k: number): string => (k >= 0 ? `+${fmtNum(k)}` : `−${fmtNum(-k)}`);

/** An affine step t → t·mul + add (mul may be fractional only for ÷). */
export type Op = { mul: number; add: number };

export const applyOp = (t: number, op: Op): number => t * op.mul + op.add;

export function opLabel(op: Op): string {
  const { mul, add } = op;
  if (mul === 1) return signed(add);
  const m = mul < 1 ? `÷${fmtNum(Math.round(1 / mul))}` : `×${fmtNum(mul)}`;
  return add === 0 ? m : `${m}${signed(add)}`;
}

const sameOp = (a: Op, b: Op) => a.mul === b.mul && a.add === b.add;

/** Run `ops` from `start`; returns ops.length + 1 terms. */
export function runOps(start: number, ops: Op[]): number[] {
  const out = [start];
  for (const op of ops) out.push(applyOp(out[out.length - 1]!, op));
  return out;
}

/** Signed differences of a run. */
export const diffs = (xs: number[]): number[] => xs.slice(1).map((x, i) => x - xs[i]!);

/**
 * Generic traps for an affine-step series. `ops` must hold one more op than
 * there are transitions (ops[terms.length − 1] is the step after the last term)
 * so "jumped ahead" has a value for a blank at the end.
 */
export function stepTraps(terms: number[], ops: Op[]): Trap[][] {
  const out: Trap[][] = terms.map(() => []);
  for (let i = 1; i < terms.length; i++) {
    const prev = terms[i - 1]!;
    const cur = ops[i - 1]!;
    const traps = out[i]!;
    if (i >= 2 && !sameOp(ops[i - 2]!, cur)) {
      traps.push({
        value: applyOp(prev, ops[i - 2]!),
        kind: 'kept-step',
        label: `Repeated the previous step (${opLabel(ops[i - 2]!)}) — the step here is ${opLabel(cur)}.`,
      });
    }
    const nextOp = ops[i];
    if (nextOp && !sameOp(nextOp, cur)) {
      traps.push({
        value: applyOp(prev, nextOp),
        kind: 'step-ahead',
        label: `Used the step that comes next (${opLabel(nextOp)}) — the step here is ${opLabel(cur)}.`,
      });
    }
    if (cur.mul !== 1 && cur.add !== 0 && cur.mul >= 1) {
      traps.push({
        value: prev * cur.mul,
        kind: 'missed-layer',
        label: `Only multiplied (×${cur.mul}) — forgot the ${signed(cur.add)}.`,
      });
      // (x + add)·mul : added before multiplying
      traps.push({
        value: (prev + cur.add) * cur.mul,
        kind: 'wrong-op',
        label: `Added ${signed(cur.add)} before multiplying — the order is ×${cur.mul} first, then ${signed(cur.add)}.`,
      });
    }
  }
  return out;
}

/** Traps shared by every series: the classic "constant difference / ratio" misreads. */
export function surfaceTraps(terms: number[], i: number): Trap[] {
  const out: Trap[] = [];
  if (i >= 2) {
    const a = terms[i - 2]!;
    const b = terms[i - 1]!;
    const gap = b - a;
    out.push({
      value: b + gap,
      kind: 'plausible-ap',
      label: `Kept the last gap (${signed(gap)}) — treats it as a constant-difference series.`,
    });
    if (a !== 0 && b % a === 0 && Math.abs(b / a) >= 2) {
      const r = b / a;
      out.push({
        value: b * r,
        kind: 'plausible-gp',
        label: `Kept the last ratio (×${r}) — treats it as a constant-ratio series.`,
      });
    }
  }
  if (i >= 3) {
    const [a, b, c] = [terms[i - 3]!, terms[i - 2]!, terms[i - 1]!];
    const g1 = b - a;
    const g2 = c - b;
    const v = c + g2 + (g2 - g1);
    out.push({
      value: v,
      kind: 'plausible-ap',
      label: `Assumed the gap keeps changing by ${signed(g2 - g1)} (constant 2nd difference).`,
    });
  }
  return out;
}

/** Concatenate per-index trap lists. */
export function mergeTraps(...lists: Trap[][][]): Trap[][] {
  const len = Math.max(...lists.map((l) => l.length));
  return Array.from({ length: len }, (_, i) => lists.flatMap((l) => l[i] ?? []));
}

export function emptyTraps(len: number): Trap[][] {
  return Array.from({ length: len }, () => []);
}

/** Per-lane step labels for interleaved series. */
export function laneInfo(terms: number[], laneCount: number, labels: string[], stepLabel: (lane: number, j: number, from: number, to: number) => string): SeriesLane[] {
  const lanes: SeriesLane[] = [];
  for (let l = 0; l < laneCount; l++) {
    const indices: number[] = [];
    for (let i = l; i < terms.length; i += laneCount) indices.push(i);
    const steps = indices.slice(1).map((idx, j) => stepLabel(l, j, terms[indices[j]!]!, terms[idx]!));
    lanes.push({ label: labels[l]!, indices, steps });
  }
  return lanes;
}

export function pattern(
  kind: PatternKind,
  difficulty: Difficulty,
  fields: Omit<SeriesPattern, 'kind' | 'difficulty' | 'blank'> & { blank?: 'last' | 'any' },
): SeriesPattern {
  return { ...fields, kind, difficulty, blank: fields.blank ?? 'any' };
}

export const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53];
