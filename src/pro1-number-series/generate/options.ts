// Five options: the answer plus four wrong values, each from a near rule
// (a trap from the rule builder) or, to fill a side, a calculation slip.
//
// Every wrong option:
//  - is not accepted by any credible library rule (solver.acceptedBy);
//  - is not a shown term, and differs from every other option;
//  - shares what the series makes visible: sign, integer vs fraction,
//    parity / last-digit pattern, and the monotonic range of the blank;
//  - stays within the answer's order of magnitude.
// The answer's rank among the five sorted values is set by the caller (the
// session deals ranks evenly), and the set is rejected when the answer is the
// odd one out on a simple feature or the unique midpoint of the others.

import type { Option, TrapKind } from '../types';
import { add, cmp, eq, fmt, frac, isInt, key, sane, sub, toNum, type Frac } from './frac';
import { acceptedBy } from './solver';
import type { TrapCand } from './rules';

const mod = (x: number, m: number) => ((x % m) + m) % m;

export type Signature = {
  sign: 1 | -1 | 0;
  nonNeg: boolean;
  integer: boolean;
  residues: { m: number; r: number }[];
  lo: Frac | null;
  hi: Frac | null;
};

export function signatureFor(terms: Frac[], b: number): Signature {
  const sign = terms.every((t) => t.n > 0) ? 1 : terms.every((t) => t.n < 0) ? -1 : 0;
  const residues: Signature['residues'] = [];
  if (terms.every(isInt)) {
    for (const m of [2, 5, 10]) {
      const r = mod(terms[0]!.n, m);
      if (terms.every((t) => mod(t.n, m) === r)) residues.push({ m, r });
    }
  }
  let lo: Frac | null = null;
  let hi: Frac | null = null;
  const inc = terms.every((t, i) => i === 0 || cmp(t, terms[i - 1]!) > 0);
  const dec = terms.every((t, i) => i === 0 || cmp(t, terms[i - 1]!) < 0);
  const before = b > 0 ? terms[b - 1]! : null;
  const after = b < terms.length - 1 ? terms[b + 1]! : null;
  if (inc) {
    lo = before;
    hi = after;
  } else if (dec) {
    lo = after;
    hi = before;
  }
  return { sign, nonNeg: terms.every((t) => t.n >= 0), integer: isInt(terms[b]!), residues, lo, hi };
}

export function matchesSignature(v: Frac, s: Signature): boolean {
  if (s.sign === 1 && v.n <= 0) return false;
  if (s.sign === -1 && v.n >= 0) return false;
  if (s.nonNeg && v.n < 0) return false;
  if (isInt(v) !== s.integer) return false;
  if (s.residues.some(({ m, r }) => mod(v.n, m) !== r)) return false;
  if (s.lo && cmp(v, s.lo) <= 0) return false;
  if (s.hi && cmp(v, s.hi) >= 0) return false;
  return true;
}

function plausible(v: Frac, a: Frac, maxAbs: number): boolean {
  const x = toNum(v);
  const c = toNum(a);
  if (Math.abs(x) > maxAbs) return false;
  if (!isInt(a)) return v.d <= Math.max(12, a.d + 4) && x > 0 === c > 0 && Math.abs(x) >= Math.abs(c) / 3 && Math.abs(x) <= Math.abs(c) * 3;
  if (Math.abs(c) < 10) return Math.abs(x - c) <= 15;
  return Math.abs(x) >= Math.abs(c) / 2.5 && Math.abs(x) <= Math.abs(c) * 2.5 && x > 0 === c > 0;
}

/** At most this many of the four wrong options are plain calculation slips; the rest come from near rules. */
export const MAX_SLIPS = 2;

type Cand = { value: Frac; trap: TrapKind; why: string; slip: boolean };

/** Calculation slips around the answer, sized to the last step and the series' residue pattern. */
function slips(a: Frac, sig: Signature, lastStep: number): Cand[] {
  const out: Cand[] = [];
  if (!isInt(a)) {
    const alts: [number, number][] = [
      [a.n + 1, a.d],
      [a.n - 1, a.d],
      [a.n, a.d + 1],
      [a.n, a.d - 1],
      [a.n + 1, a.d + 1],
      [a.n + 2, a.d + 2],
      [a.n - 1, a.d - 1],
      [a.n, a.d + 2],
      [a.n + 2, a.d],
      [2 * a.n + 1, 2 * a.d],
      [2 * a.n - 1, 2 * a.d],
      [a.n + 1, a.d + 2],
      [a.n + 2, a.d + 1],
    ];
    for (const [n, d] of alts) {
      if (d <= 0) continue;
      const v = frac(n, d);
      out.push({ value: v, trap: 'slip', why: `กฎถูกแต่คิดเศษส่วนพลาด — คำตอบคือ ${fmt(a)}`, slip: true });
    }
    return out;
  }
  const unit = sig.residues.some((r) => r.m === 10) ? 10 : sig.residues.some((r) => r.m === 5) ? 5 : sig.residues.some((r) => r.m === 2) ? 2 : 1;
  const step = Math.max(Math.abs(lastStep), 2);
  const deltas = new Set<number>();
  for (const d of [1, 2, 3, 4, 5, 6, 8, 10, 12, 20, 30, 40, 50, 100]) {
    if (d % unit === 0 && d <= Math.max(unit * 3, step * 0.6)) deltas.add(d);
  }
  if (deltas.size < 3) [unit, unit * 2, unit * 3].forEach((d) => deltas.add(d));
  for (const d of deltas) {
    for (const s of [-1, 1]) {
      out.push({
        value: add(a, frac(s * d)),
        trap: 'slip',
        why: `กฎถูกแต่คิดเลขคลาดไป ${d} — คำตอบคือ ${fmt(a)}`,
        slip: true,
      });
    }
  }
  return out;
}

function* subsets<T>(xs: T[], k: number, from = 0): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = from; i <= xs.length - k; i++) for (const rest of subsets(xs, k - 1, i + 1)) yield [xs[i]!, ...rest];
}

/** "Pick the middle one": the answer is a midpoint of two options and no wrong option is. */
export function uniqueMidpoint(a: Frac, wrong: Frac[]): boolean {
  const all = [a, ...wrong];
  const isMid = (x: Frac) =>
    all.some((p, i) => all.some((q, j) => j > i && !eq(p, x) && !eq(q, x) && eq(add(p, q), add(x, x))));
  return isMid(a) && !wrong.some(isMid);
}

/** Simple features a test-wise candidate could vote on without solving. */
export function features(v: Frac): Record<string, string> {
  const f: Record<string, string> = {
    sign: v.n < 0 ? '-' : v.n === 0 ? '0' : '+',
    int: isInt(v) ? 'int' : 'frac',
  };
  if (isInt(v)) {
    f.parity = String(mod(v.n, 2));
    f.digits = String(String(Math.abs(v.n)).length);
    f.five = String(mod(v.n, 5) === 0);
  } else {
    f.den = String(v.d);
    f.num = String(Math.abs(v.n));
  }
  return f;
}

/**
 * Spacing giveaways: four options evenly spaced (32, 33, 34, 35 — the answer
 * is either in the run or the one outside it), or the answer at one end, set
 * apart from a tight cluster of the other four.
 */
export function spacingTell(a: Frac, wrong: Frac[]): boolean {
  const all = [a, ...wrong].sort(cmp);
  for (let i = 0; i + 3 < all.length; i++) {
    const run = all.slice(i, i + 4);
    const d = sub(run[1]!, run[0]!);
    if (run.every((x, j) => j === 0 || eq(sub(x, run[j - 1]!), d))) return true;
  }
  const w = wrong.slice().sort(cmp);
  const span = toNum(w[w.length - 1]!) - toNum(w[0]!);
  const gap = eq(all[0]!, a) ? toNum(all[1]!) - toNum(a) : eq(all[all.length - 1]!, a) ? toNum(a) - toNum(all[all.length - 2]!) : 0;
  return gap > 0 && gap > span;
}

/** The answer differs on some feature from four options that all agree. */
export function oddOneOut(a: Frac, wrong: Frac[]): string | null {
  const fa = features(a);
  const fw = wrong.map(features);
  for (const k of Object.keys(fa)) {
    const vals = fw.map((f) => f[k]);
    if (vals.every((v) => v === vals[0]) && vals[0] !== fa[k]) return k;
  }
  return null;
}

/**
 * Majority vote: each option scores the number of others it shares a
 * numerator / denominator (fractions) or last digit (integers) with. True when
 * the answer alone has the top score.
 */
export function majorityWinner(a: Frac, wrong: Frac[]): boolean {
  const all = [a, ...wrong];
  const score = (x: Frac) =>
    all.filter((y) => y !== x && (isInt(x) ? mod(x.n, 10) === mod(y.n, 10) : x.n === y.n || x.d === y.d)).length;
  const sa = score(a);
  return sa > 0 && wrong.every((w) => score(w) < sa);
}

/**
 * Option sets for every answer rank 0–4 (the answer's place among the five
 * sorted values); null where that rank cannot be built for this series.
 */
export function buildOptionSets(
  terms: Frac[],
  b: number,
  traps: TrapCand[],
  maxAbs: number,
  shuffle: <T>(xs: T[]) => T[],
): (Option[] | null)[] {
  const a = terms[b]!;
  const sig = signatureFor(terms, b);
  const shown = terms.filter((_, i) => i !== b);
  const lastStep = b >= 2 ? toNum(sub(terms[b - 1]!, terms[b - 2]!)) : toNum(sub(terms[b + 1]!, terms[b]!));

  const raw: Cand[] = [...traps.map((t) => ({ value: t.value!, trap: t.trap, why: t.why, slip: false })), ...slips(a, sig, lastStep)];
  const seen = new Set<string>([key(a)]);
  const valid: Cand[] = [];
  for (const c of raw) {
    const v = c.value;
    if (!sane(v) || seen.has(key(v))) continue;
    if (shown.some((t) => eq(t, v))) continue;
    if (!matchesSignature(v, sig) || !plausible(v, a, maxAbs)) continue;
    if (acceptedBy(terms, b, v)) continue;
    seen.add(key(v));
    valid.push(c);
  }
  const order = (pool: Cand[]) => [...shuffle(pool.filter((c) => !c.slip)), ...shuffle(pool.filter((c) => c.slip))].slice(0, 8);
  const lows = order(valid.filter((c) => cmp(c.value, a) < 0));
  const highs = order(valid.filter((c) => cmp(c.value, a) > 0));
  return Array.from({ length: 5 }, (_, rank) => {
    if (lows.length < rank || highs.length < 4 - rank) return null;
    for (const lo of subsets(lows, rank)) {
      for (const hi of subsets(highs, 4 - rank)) {
        const pick = [...lo, ...hi];
        if (pick.filter((p) => p.slip).length > MAX_SLIPS) continue;
        const vals = pick.map((p) => p.value);
        if (uniqueMidpoint(a, vals) || oddOneOut(a, vals) || majorityWinner(a, vals) || spacingTell(a, vals)) continue;
        const opts: Option[] = [
          { value: a, correct: true, why: '' },
          ...pick.map((p) => ({ value: p.value, correct: false, trap: p.trap, why: p.why })),
        ];
        return opts.sort((x, y) => cmp(x.value, y.value));
      }
    }
    return null;
  });
}
