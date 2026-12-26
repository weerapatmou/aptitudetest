import type { ApproxOption, ApproxProblem, ApproxTrap } from '../types';
import type { Rng } from './rng';
import { fmt, roundDec } from './messy';
import { APPROX_LEVEL_SPEC, SHORTCUT_MARGIN, TRAP_MIN_STEPS } from './difficulty';

const NUM_OPTIONS = 5;
const NICE = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8];

const isMultiple = (x: number, u: number) => Math.abs(x / u - Math.round(x / u)) < 1e-9;

/**
 * Ladder step for the level: a "nice" value (1, 1.2, 1.5, 2, 2.5, … × 10ᵏ)
 * whose share of the answer lies in the level's spacing band, preferring steps
 * that divide the answer (so the rungs read 900 / 950 / 1,000). Null if the
 * band holds no value on the display grid.
 */
export function chooseStep(
  correct: number,
  band: [number, number],
  precision: number,
  rng: Rng,
): number | null {
  const lo = band[0] * correct;
  const hi = band[1] * correct;
  const u = Math.pow(10, -precision);
  const nice: number[] = [];
  for (let k = Math.floor(Math.log10(lo)) - 1; k <= Math.ceil(Math.log10(hi)); k++) {
    for (const m of NICE) {
      const s = roundDec(m * Math.pow(10, k), 6);
      if (s >= lo - 1e-9 && s <= hi + 1e-9 && isMultiple(s, u)) nice.push(s);
    }
  }
  const dividing = nice.filter((s) => isMultiple(correct, s));
  if (dividing.length) return rng.pick(dividing);
  if (nice.length) return rng.pick(nice);
  const grid: number[] = [];
  for (let s = Math.ceil(lo / u) * u; s <= hi + 1e-9; s += u) grid.push(roundDec(s, precision));
  return grid.length ? rng.pick(grid) : null;
}

/** Round a trap value for display: 2 significant figures, on the display grid. */
function niceTrap(v: number, precision: number): number {
  if (v <= 0) return v;
  const mag = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return roundDec(Math.round(v / mag) * mag, precision);
}

/** Fallback traps any problem can use: decimal and factor-of-two slips. */
function genericTraps(exact: number): ApproxTrap[] {
  return [
    { value: exact * 10, kind: 'order-of-magnitude', rationale: 'A ×10 slip — an extra zero crept in.' },
    { value: exact / 10, kind: 'order-of-magnitude', rationale: 'A ÷10 slip — a zero was dropped.' },
    { value: exact * 2, kind: 'factor-of-two', rationale: 'Doubled by mistake somewhere in the chain.' },
    { value: exact / 2, kind: 'factor-of-two', rationale: 'Halved by mistake somewhere in the chain.' },
    { value: exact / 100, kind: 'order-of-magnitude', rationale: 'A ÷100 slip — two zeros were dropped.' },
  ];
}

const LADDERS: Array<[number, number]> = [
  [-2, -1],
  [-2, 1],
  [-2, 2],
  [-1, 1],
  [-1, 2],
  [1, 2],
];

function* pairs<T>(xs: T[]): Generator<[T, T]> {
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) yield [xs[i]!, xs[j]!];
}

/**
 * Build 5 options, sorted ascending: the correct rung (the clean estimate),
 * two ladder neighbours one or two steps away, and two trap values from
 * specific mistakes. The step is a fixed share of the answer for the level.
 * Returns null when the problem can't meet the invariants — the caller redraws:
 *  - the exact value lies within step ÷ 2.2 of the correct rung (it is clearly
 *    the closest option);
 *  - traps sit ≥ 1.5 steps from the correct rung and clear of the ladder;
 *  - the correct option's position (A–E) is drawn uniformly from the feasible ones.
 */
export function buildLadderOptions(
  problem: ApproxProblem,
  rng: Rng,
): { options: ApproxOption[]; correctValue: number; step: number } | null {
  const { exactValue: exact, estimateValue, precision } = problem;
  const C = roundDec(estimateValue, precision);
  const u = Math.pow(10, -precision);
  const step = chooseStep(C, APPROX_LEVEL_SPEC[problem.difficulty].spacing, precision, rng);
  if (step === null) return null;
  if (Math.abs(exact - C) >= step / SHORTCUT_MARGIN) return null;

  // Trap candidates: problem-specific first (shuffled), then generic slips.
  const seen = new Set<number>();
  const traps: Array<ApproxTrap & { shown: number }> = [];
  const generic = genericTraps(exact);
  for (const t of [
    ...rng.shuffle(problem.traps),
    ...rng.shuffle(generic.slice(0, 2)),
    ...rng.shuffle(generic.slice(2, 4)),
    generic[4]!,
  ]) {
    const shown = niceTrap(t.value, precision);
    if (!(shown >= u) || shown > C * 100 || shown < C / 1000) continue;
    if (Math.abs(shown - C) < TRAP_MIN_STEPS * step) continue;
    // clearly different from the other traps: a step apart or ≥ 25% relative
    if ([...seen].some((v) => Math.abs(v - shown) < Math.min(step, 0.25 * Math.max(v, shown)))) continue;
    seen.add(shown);
    traps.push({ ...t, shown });
  }

  type Config = { ladder: [number, number]; pair: [(typeof traps)[number], (typeof traps)[number]] };
  const byPosition: Config[][] = Array.from({ length: NUM_OPTIONS }, () => []);
  for (const ladder of rng.shuffle(LADDERS)) {
    const rungs = ladder.map((k) => roundDec(C + k * step, precision));
    if (rungs.some((v) => v < u)) continue;
    for (const pair of pairs(traps)) {
      if (pair.some((t) => rungs.some((r) => Math.abs(r - t.shown) < step / 2))) continue;
      const below = rungs.filter((r) => r < C).length + pair.filter((t) => t.shown < C).length;
      // keep the earliest (most problem-specific) pair per ladder & position
      if (!byPosition[below]!.some((cfg) => cfg.ladder === ladder)) byPosition[below]!.push({ ladder, pair });
    }
  }
  const feasible = byPosition.map((c, i) => (c.length ? i : -1)).filter((i) => i >= 0);
  if (feasible.length === 0) return null;
  const pos = rng.pick(feasible);
  const { ladder, pair } = rng.pick(byPosition[pos]!);

  const options: ApproxOption[] = [
    { value: C, isCorrect: true, rationale: problem.mentalLogic },
    ...ladder.map((k) => ({
      value: roundDec(C + k * step, precision),
      isCorrect: false,
      distractorKind: 'ladder-neighbor' as const,
      rationale: `${Math.abs(k)} step${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'above' : 'below'} the estimate — the exact value (≈ ${fmt(exact, precision + (exact < 100 ? 1 : 0))}) is nearer ${fmt(C, precision)}.`,
    })),
    ...pair.map((t) => ({
      value: t.shown,
      isCorrect: false,
      distractorKind: t.kind,
      rationale: t.rationale,
    })),
  ];
  options.sort((a, b) => a.value - b.value);
  return { options, correctValue: C, step };
}
