import type { SeriesOption, SeriesPattern, Trap } from '../types';
import { fmtNum } from '../types';
import type { Rng } from './rng';
import { completesSimpleFamily } from './ambiguity';

const mod = (x: number, m: number) => ((x % m) + m) % m;

/**
 * Constraints every option must share with the series, so no option can be
 * ruled out without working out the rule: sign, parity / last-digit pattern,
 * and (for a monotonic run) the range the blank must fall in.
 */
export type OptionSignature = {
  sign: 1 | -1 | 0; // 1: all terms positive, -1: all negative, 0: mixed
  residues: Array<{ m: number; r: number }>; // all terms ≡ r (mod m)
  lo: number; // exclusive bounds implied by monotonicity
  hi: number;
};

export function signatureFor(terms: number[], blank: number): OptionSignature {
  const sign = terms.every((t) => t > 0) ? 1 : terms.every((t) => t < 0) ? -1 : 0;
  const residues: OptionSignature['residues'] = [];
  for (const m of [2, 5, 10]) {
    const r = mod(terms[0]!, m);
    if (terms.every((t) => mod(t, m) === r)) residues.push({ m, r });
  }
  let lo = -Infinity;
  let hi = Infinity;
  // Monotonic over the whole run (answer included): then the blank's range is
  // visible to the solver and every option must fall inside it.
  const inc = terms.every((t, i) => i === 0 || t > terms[i - 1]!);
  const dec = terms.every((t, i) => i === 0 || t < terms[i - 1]!);
  if (inc || dec) {
    const before = blank > 0 ? terms[blank - 1]! : undefined;
    const after = blank < terms.length - 1 ? terms[blank + 1]! : undefined;
    if (inc) {
      if (before !== undefined) lo = before;
      if (after !== undefined) hi = after;
    } else {
      if (before !== undefined) hi = before;
      if (after !== undefined) lo = after;
    }
  }
  return { sign, residues, lo, hi };
}

export function matchesSignature(v: number, s: OptionSignature): boolean {
  if (s.sign === 1 && v <= 0) return false;
  if (s.sign === -1 && v >= 0) return false;
  if (s.residues.some(({ m, r }) => mod(v, m) !== r)) return false;
  return v > s.lo && v < s.hi;
}

/** Wrong values must stay in the same order of magnitude as the answer. */
function plausibleMagnitude(v: number, correct: number): boolean {
  const c = Math.abs(correct);
  if (c < 10) return Math.abs(v - correct) <= 15;
  return Math.abs(v) >= c / 2.5 && Math.abs(v) <= c * 2.5;
}

type Candidate = Trap & { slip: boolean };

function slipCandidates(correct: number, sig: OptionSignature, lastGap: number): Candidate[] {
  const unit = sig.residues.some((r) => r.m === 10)
    ? 10
    : sig.residues.some((r) => r.m === 5)
      ? 5
      : sig.residues.some((r) => r.m === 2)
        ? 2
        : 1;
  // A slip is a mistake in working out the step, so its size scales with the
  // step (4–50% of it), on "nice" values a miscalculation produces (1, 2, 5 × 10ᵏ).
  const step = Math.max(Math.abs(lastGap), Math.abs(correct) * 0.1, 1);
  const lo = Math.max(unit, step * 0.04);
  const hi = Math.max(unit, step * 0.5);
  const deltas: number[] = [];
  for (let p = 1; p <= 100000; p *= 10) {
    for (const m of [1, 2, 3, 5]) {
      const d = m * p;
      if (d >= lo && d <= hi && d % unit === 0) deltas.push(d);
    }
  }
  if (deltas.length === 0) deltas.push(unit, 2 * unit);
  const out: Candidate[] = [];
  for (const d of deltas) {
    for (const s of [-1, 1]) {
      out.push({
        value: correct + s * d,
        kind: 'arithmetic-slip',
        label: `Arithmetic slip — the rule is right, but the result is off by ${fmtNum(d)}.`,
        slip: true,
      });
    }
  }
  return out;
}

/** All k-subsets of `xs` in lexicographic order (earlier = preferred). */
function* subsets<T>(xs: T[], k: number, from = 0): Generator<T[]> {
  if (k === 0) {
    yield [];
    return;
  }
  for (let i = from; i <= xs.length - k; i++) {
    for (const rest of subsets(xs, k - 1, i + 1)) yield [xs[i]!, ...rest];
  }
}

function firstCombo(
  lows: Candidate[],
  nLow: number,
  highs: Candidate[],
  nHigh: number,
  ok: (vals: number[]) => boolean,
): Candidate[] | null {
  for (const a of subsets(lows, nLow)) {
    for (const b of subsets(highs, nHigh)) {
      const pick = [...a, ...b];
      if (ok(pick.map((p) => p.value))) return pick;
    }
  }
  return null;
}

/**
 * "Pick the middle one" giveaway: the answer is the midpoint of two other
 * options while no other option is a midpoint of any pair (e.g. 94, 95, 97, 98 → 96).
 */
export function uniqueMidpoint(correct: number, wrong: number[]): boolean {
  const all = [correct, ...wrong];
  const isMid = (x: number) =>
    all.some((a, i) => all.some((b, j) => j > i && a !== x && b !== x && a + b === 2 * x));
  return isMid(correct) && !wrong.some(isMid);
}

/**
 * Build 4 options: the answer plus 3 wrong values, each modelling a specific
 * mistake (a competing rule or a slip in applying the right one). Returns null
 * when three valid wrong values can't be found — the caller regenerates.
 *
 * Invariants:
 *  - every option shares the series' sign, parity / last-digit pattern and
 *    monotonic range, so none can be eliminated without solving;
 *  - no option is a visible term, and none completes a simpler rule family;
 *  - the answer's rank among the four values is drawn uniformly (0–3) where
 *    possible, so "pick the middle one" doesn't work.
 */
export function buildOptions(
  pattern: SeriesPattern,
  missingIndex: number,
  rng: Rng,
): SeriesOption[] | null {
  const terms = pattern.terms;
  const correct = terms[missingIndex]!;
  const visible = new Set(terms.filter((_, i) => i !== missingIndex));
  const sig = signatureFor(terms, missingIndex);
  const lastGap = missingIndex >= 2 ? terms[missingIndex - 1]! - terms[missingIndex - 2]! : 0;

  const raw: Candidate[] = [
    ...(pattern.traps[missingIndex] ?? []).map((t) => ({ ...t, slip: false })),
    ...slipCandidates(correct, sig, lastGap),
  ];

  const seen = new Set<number>([correct]);
  const valid: Candidate[] = [];
  for (const c of raw) {
    const v = c.value;
    if (!Number.isInteger(v) || seen.has(v) || visible.has(v)) continue;
    if (!matchesSignature(v, sig) || !plausibleMagnitude(v, correct)) continue;
    if (completesSimpleFamily(terms, missingIndex, v)) continue;
    seen.add(v);
    valid.push(c);
  }

  const below = valid.filter((c) => c.value < correct);
  const above = valid.filter((c) => c.value > correct);
  const feasible = [0, 1, 2, 3].filter((r) => below.length >= r && above.length >= 3 - r);
  if (feasible.length === 0) return null;
  const rank = rng.pick(feasible);

  // Rule-based candidates first (shuffled), slips only to fill a side.
  const order = (pool: Candidate[]): Candidate[] => [
    ...rng.shuffle(pool.filter((c) => !c.slip)),
    ...rng.shuffle(pool.filter((c) => c.slip)),
  ];
  const lows = order(below).slice(0, 8);
  const highs = order(above).slice(0, 8);
  const picked = firstCombo(lows, rank, highs, 3 - rank, (vals) => !uniqueMidpoint(correct, vals));
  if (!picked) return null;

  const options: SeriesOption[] = [
    { value: correct, isCorrect: true, rationale: pattern.explanation },
    ...picked.map((d) => ({
      value: d.value,
      isCorrect: false,
      distractorKind: d.kind,
      rationale: d.label,
    })),
  ];
  return rng.shuffle(options);
}
