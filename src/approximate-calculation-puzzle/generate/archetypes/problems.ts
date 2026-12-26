import type { ApproxProblem, ApproxTrap, ArchetypeKind, Difficulty } from '../../types';
import type { Rng } from '../rng';
import { fmt, fmtLoose, messyNear } from '../messy';
import { APPROX_LEVEL_SPEC } from '../difficulty';

/** What a problem generator gets: the rng, the level, and a level-aware "messy" helper. */
export type Ctx = {
  rng: Rng;
  level: Difficulty;
  /** A value near `round`, nudged by this level's jitter. */
  m: (round: number, decimals?: 0 | 1 | 2) => number;
  name: () => string;
};

export type ProblemGenerator = (ctx: Ctx) => ApproxProblem;

const NAMES = [
  'Somchai', 'Napha', 'Manoch', 'Kanda', 'Weera', 'Suda', 'Anan', 'Pim', 'Niran', 'Ploy',
  'Krit', 'Mali', 'Decha', 'Arthit', 'Fon', 'Kamol', 'Lalita', 'Prasert', 'Sunan', 'Yupha',
] as const;

export function makeCtx(rng: Rng, level: Difficulty): Ctx {
  const [lo, hi] = APPROX_LEVEL_SPEC[level].jitter;
  return {
    rng,
    level,
    m: (round, decimals) => messyNear(rng, round, { decimals, minFrac: lo, maxFrac: hi }),
    name: () => rng.pick(NAMES),
  };
}

/** A whole number near `round` (counts can't be fractional): ±1…±k. */
function nearInt(rng: Rng, round: number, k = 2): number {
  const d = rng.int(1, k + 1) * (rng.bool() ? 1 : -1);
  return round + d;
}

type Spec = {
  kind: ArchetypeKind;
  prompt: string;
  unit: string;
  exact: number;
  estimate: number;
  /** [messy as shown, rounded] pairs the solver should round. */
  rounds: Array<[string, string]>;
  /** The clean calculation, e.g. "600 ÷ 4 = 150 km/h". */
  calc: string;
  formula: string;
  traps: ApproxTrap[];
  note?: string;
  precision?: number;
};

function make(ctx: Ctx, s: Spec): ApproxProblem {
  const rel = (s.exact - s.estimate) / s.estimate;
  const dir =
    Math.abs(rel) < 0.003
      ? 'The exact value is almost exactly that.'
      : `The exact value is a little ${rel > 0 ? 'above' : 'below'} (about ${fmtLoose(Math.abs(rel) * 100, 1)}% ${rel > 0 ? 'over' : 'under'}).`;
  const rounds = s.rounds.length
    ? `Round ${s.rounds.map(([a, b]) => `${a} → ${b}`).join(', ')}. `
    : '';
  return {
    kind: s.kind,
    difficulty: ctx.level,
    prompt: s.prompt,
    unit: s.unit,
    exactValue: s.exact,
    estimateValue: s.estimate,
    mentalLogic: `${rounds}${s.note ? `${s.note} ` : ''}${s.calc}. ${dir}`,
    formula: s.formula,
    precision: s.precision ?? 0,
    traps: s.traps,
  };
}

const trap = (value: number, kind: ApproxTrap['kind'], rationale: string): ApproxTrap => ({
  value,
  kind,
  rationale,
});

// ─────────────────────────────────────────────────────────────────────────────
// Easy — one operation
// ─────────────────────────────────────────────────────────────────────────────

export const speed: ProblemGenerator = (c) => {
  const t = c.rng.int(2, 7);
  const dists = [200, 250, 300, 350, 400, 450, 500, 600, 700, 750, 800, 900].filter((d) => d % t === 0);
  const D = c.rng.pick(dists);
  const dist = c.m(D, 0);
  const est = D / t;
  const vehicle = c.rng.pick(['car', 'train', 'bus', 'truck', 'coach'] as const);
  return make(c, {
    kind: 'speed',
    prompt: c.rng.pick([
      `A ${vehicle} travels ${fmt(dist)} km in ${t} hours. Estimate its average speed.`,
      `Over ${t} hours a ${vehicle} covers ${fmt(dist)} km. About what is its average speed?`,
    ]),
    unit: 'km/h',
    exact: dist / t,
    estimate: est,
    rounds: [[fmt(dist), fmt(D)]],
    calc: `${fmt(D)} ÷ ${t} = ${fmt(est)} km/h`,
    formula: 'speed = distance ÷ time',
    traps: [
      trap(dist * t, 'wrong-operation', `Multiplied distance by time instead of dividing.`),
      trap(dist / (t * 60), 'forgot-conversion', 'Divided by minutes (×60) — the time is already in hours.'),
    ],
  });
};

export const unitPrice: ProblemGenerator = (c) => {
  const P = c.rng.pick([5, 8, 12, 15, 20, 25, 40] as const);
  const Q = c.rng.pick([10, 20, 25, 30, 40, 50] as const);
  const price = c.m(P, 2);
  const qty = nearInt(c.rng, Q, 1);
  const est = P * Q;
  const who = c.name();
  const item = c.rng.pick(['notebooks', 'mugs', 'books', 'lamps', 'tickets', 'chargers'] as const);
  return make(c, {
    kind: 'unit-price',
    prompt: `${who} buys ${qty} ${item} at $${price.toFixed(2)} each. About how much is the total?`,
    unit: '$',
    exact: qty * price,
    estimate: est,
    rounds: [[String(qty), String(Q)], [`$${price.toFixed(2)}`, `$${P}`]],
    calc: `${Q} × $${P} = $${fmt(est)}`,
    formula: 'total = quantity × unit price',
    traps: [trap(qty + price, 'wrong-operation', 'Added the quantity and the price instead of multiplying.')],
  });
};

export const rowsTimesPerRow: ProblemGenerator = (c) => {
  const R = c.rng.pick([20, 25, 30, 40] as const);
  const S = c.rng.pick([20, 30, 40, 50] as const);
  const rows = nearInt(c.rng, R, 1);
  const seats = nearInt(c.rng, S, 1);
  const est = R * S;
  const place = c.rng.pick(['The auditorium', 'The hangar briefing room', 'The lecture hall', 'The cinema'] as const);
  return make(c, {
    kind: 'rows-times-per-row',
    prompt: `${place} has ${rows} rows with ${seats} seats in each row. About how many seats is that?`,
    unit: 'seats',
    exact: rows * seats,
    estimate: est,
    rounds: [[String(rows), String(R)], [String(seats), String(S)]],
    calc: `${R} × ${S} = ${fmt(est)}`,
    formula: 'seats = rows × seats per row',
    traps: [trap(rows + seats, 'wrong-operation', 'Added rows and seats instead of multiplying.')],
  });
};

export const divisionPerUnit: ProblemGenerator = (c) => {
  const q = c.rng.pick([150, 200, 250, 300, 400, 500, 600] as const);
  const D = c.rng.pick([20, 30, 40, 50] as const);
  const divisor = D - 1;
  const total = c.m(q * D, 0);
  const ctx = c.rng.pick([
    { thing: 'parcels', holder: 'trucks', per: 'on each truck', verb: 'loaded equally onto' },
    { thing: 'meal trays', holder: 'flights', per: 'for each flight', verb: 'shared equally between' },
    { thing: 'books', holder: 'shelves', per: 'on each shelf', verb: 'arranged equally onto' },
  ] as const);
  return make(c, {
    kind: 'division-per-unit',
    prompt: `${fmt(total)} ${ctx.thing} are ${ctx.verb} ${divisor} ${ctx.holder}. About how many ${ctx.per}?`,
    unit: ctx.thing,
    exact: total / divisor,
    estimate: q,
    rounds: [[fmt(total), fmt(q * D)], [String(divisor), String(D)]],
    calc: `${fmt(q * D)} ÷ ${D} = ${fmt(q)}`,
    formula: 'each = total ÷ number of groups',
    traps: [
      trap(total / (divisor * 10), 'order-of-magnitude', 'Dropped a zero while dividing.'),
      trap(total / divisor / 2, 'factor-of-two', `Divided by ${D * 2} — doubled the number of ${ctx.holder}.`),
    ],
  });
};

export const percentageOf: ProblemGenerator = (c) => {
  const T = c.rng.pick([400, 600, 800, 1200, 2000, 4000, 5000, 8000] as const);
  const p = c.rng.pick([10, 20, 25, 30, 40] as const);
  const pct = c.m(p, 1);
  const total = T;
  const est = (T * p) / 100;
  const ctx = c.rng.pick([
    { who: 'An airline', whole: 'passengers', verb: 'checked in online' },
    { who: 'A university', whole: 'students', verb: 'live on campus' },
    { who: 'A clinic', whole: 'patients', verb: 'booked online' },
  ] as const);
  return make(c, {
    kind: 'percentage-of',
    prompt: `${ctx.who} has ${fmt(total)} ${ctx.whole}. If ${pct}% of them ${ctx.verb}, about how many is that?`,
    unit: ctx.whole,
    exact: (total * pct) / 100,
    estimate: est,
    rounds: [[`${pct}%`, `${p}%`]],
    calc: `${p}% of ${fmt(T)} = ${fmt(est)}`,
    formula: 'part = percent × total',
    traps: [
      trap((total * (100 - pct)) / 100, 'wrong-operation', `Found the other part (${100 - p}%) instead of ${p}%.`),
      trap(total / pct, 'wrong-operation', `Divided by ${p} instead of taking ${p}% (÷100 × ${p}).`),
    ],
  });
};

export const currencyConversion: ProblemGenerator = (c) => {
  const A = c.rng.pick([200, 300, 400, 500, 800, 1000] as const);
  const R = c.rng.pick([30, 35, 40] as const);
  const amount = c.m(A, 0);
  const rate = c.m(R, 2);
  const est = A * R;
  const who = c.name();
  return make(c, {
    kind: 'currency-conversion',
    prompt: `${who} changes ${fmt(amount)} dollars at ${rate.toFixed(2)} baht per dollar. About how many baht is that?`,
    unit: 'baht',
    exact: amount * rate,
    estimate: est,
    rounds: [[fmt(amount), fmt(A)], [rate.toFixed(2), String(R)]],
    calc: `${fmt(A)} × ${R} = ${fmt(est)} baht`,
    formula: 'baht = dollars × rate',
    traps: [
      trap(amount / rate, 'wrong-operation', 'Divided by the rate instead of multiplying.'),
      trap(amount + rate, 'wrong-operation', 'Added the rate instead of multiplying.'),
    ],
  });
};

export const timeToFinish: ProblemGenerator = (c) => {
  const per = c.rng.pick([20, 25, 30, 50, 100] as const);
  const days = c.rng.int(12, 41);
  const total = c.m(per * days, 0);
  const perShown = per - 1;
  return make(c, {
    kind: 'time-to-finish',
    prompt: c.rng.pick([
      `A manual has ${fmt(total)} pages. Reading ${perShown} pages a day, about how many days will it take?`,
      `A store has ${fmt(total)} items and sells about ${perShown} a day. About how many days will the stock last?`,
    ]),
    unit: 'days',
    exact: total / perShown,
    estimate: days,
    rounds: [[fmt(total), fmt(per * days)], [String(perShown), String(per)]],
    calc: `${fmt(per * days)} ÷ ${per} = ${days} days`,
    formula: 'days = total ÷ per day',
    traps: [
      trap(total / perShown / 10, 'order-of-magnitude', 'Dropped a zero while dividing.'),
      trap(total - perShown, 'wrong-operation', 'Subtracted one day’s amount instead of dividing.'),
    ],
  });
};

export const lbToKg: ProblemGenerator = (c) => {
  const K = c.rng.pick([200, 300, 400, 500, 600, 800, 900, 1000, 1200] as const);
  const L = K * 2.2;
  const lb = c.m(L, 0);
  return make(c, {
    kind: 'lb-to-kg',
    prompt: `The baggage loaded on a flight weighs ${fmt(lb)} lb. About how many kilograms is that? (1 kg ≈ 2.2 lb)`,
    unit: 'kg',
    exact: lb / 2.2,
    estimate: K,
    rounds: [[fmt(lb), fmt(L)]],
    note: `${fmt(L)} lb is a handy anchor: ${fmt(K)} × 2.2 = ${fmt(L)}.`,
    calc: `So ${fmt(L)} ÷ 2.2 = ${fmt(K)} kg`,
    formula: 'kg = lb ÷ 2.2',
    traps: [
      trap(lb * 2.2, 'wrong-operation', 'Multiplied by 2.2 instead of dividing (lb → kg gets smaller).'),
      trap(lb / 22, 'order-of-magnitude', 'Divided by 22 instead of 2.2.'),
    ],
  });
};

export const litresToKg: ProblemGenerator = (c) => {
  const L = c.rng.pick([1000, 1500, 2000, 2500, 3000, 4000, 5000, 6000] as const);
  const litres = c.m(L, 0);
  const est = L * 0.8;
  return make(c, {
    kind: 'litres-to-kg',
    prompt: `A fuel truck pumps ${fmt(litres)} L of Jet A-1 into a wing tank. Jet fuel weighs about 0.8 kg per litre. About how many kilograms is that?`,
    unit: 'kg',
    exact: litres * 0.8,
    estimate: est,
    rounds: [[fmt(litres), fmt(L)]],
    calc: `${fmt(L)} × 0.8 = ${fmt(est)} kg`,
    formula: 'kg = litres × 0.8',
    traps: [
      trap(litres / 0.8, 'wrong-operation', 'Divided by 0.8 instead of multiplying (kerosene is lighter than water).'),
      trap(litres * 8, 'order-of-magnitude', 'Used 8 instead of 0.8.'),
      trap(litres * 0.08, 'order-of-magnitude', 'Used 0.08 instead of 0.8.'),
    ],
  });
};

export const fuelBurnHours: ProblemGenerator = (c) => {
  const B = c.rng.pick([600, 800, 1200, 2000, 2400, 2500, 3000] as const);
  const h = c.rng.int(2, 6);
  const burn = c.m(B, 0);
  const est = B * h;
  return make(c, {
    kind: 'fuel-burn-hours',
    prompt: `An aircraft burns about ${fmt(burn)} kg of fuel per hour. About how much fuel does a ${h}-hour flight use?`,
    unit: 'kg',
    exact: burn * h,
    estimate: est,
    rounds: [[fmt(burn), fmt(B)]],
    calc: `${fmt(B)} × ${h} = ${fmt(est)} kg`,
    formula: 'fuel = burn rate × time',
    traps: [
      trap(burn * h * 60, 'forgot-conversion', 'Multiplied by minutes (×60) as well — the rate is already per hour.'),
      trap(burn / h, 'wrong-operation', 'Divided the burn rate by the hours instead of multiplying.'),
    ],
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Medium — two operations or a percentage complement
// ─────────────────────────────────────────────────────────────────────────────

export const percentageComplement: ProblemGenerator = (c) => {
  const T = c.rng.pick([12000, 15000, 16000, 20000, 24000] as const);
  const F = c.rng.pick([70, 75, 80, 85, 90] as const);
  const total = c.m(T, 0);
  // Jitter the filled share in absolute points: a relative nudge on 85% would
  // swing the 15% complement by far more than the ladder spacing.
  const filled = Math.round((F + c.rng.range(0.1, 0.6) * (c.rng.bool() ? 1 : -1)) * 10) / 10;
  const est = (T * (100 - F)) / 100;
  const ctx = c.rng.pick([
    { who: 'A stadium', unit: 'seats', filled: 'filled', empty: 'empty' },
    { who: 'An airline’s weekly schedule', unit: 'seats', filled: 'booked', empty: 'unsold' },
    { who: 'A car park', unit: 'spaces', filled: 'occupied', empty: 'free' },
  ] as const);
  return make(c, {
    kind: 'percentage-complement',
    prompt: `${ctx.who} has ${fmt(total)} ${ctx.unit}. If ${filled}% are ${ctx.filled}, about how many are ${ctx.empty}?`,
    unit: ctx.unit,
    exact: (total * (100 - filled)) / 100,
    estimate: est,
    rounds: [[fmt(total), fmt(T)], [`${filled}%`, `${F}%`]],
    note: `${ctx.empty[0]!.toUpperCase()}${ctx.empty.slice(1)} = 100% − ${F}% = ${100 - F}%.`,
    calc: `${100 - F}% of ${fmt(T)} = ${fmt(est)}`,
    formula: 'empty = (100% − filled%) × total',
    traps: [trap((total * filled) / 100, 'wrong-operation', `Used the ${ctx.filled} share (${F}%) instead of the ${ctx.empty} share.`)],
  });
};

export const discountPrice: ProblemGenerator = (c) => {
  const P = c.rng.pick([200, 300, 400, 500, 600, 800, 1000] as const);
  const d = c.rng.pick([10, 20, 25, 30, 40] as const);
  const price = c.m(P, 0);
  const est = (P * (100 - d)) / 100;
  const who = c.name();
  const item = c.rng.pick(['a jacket', 'a flight bag', 'a headset', 'a watch'] as const);
  return make(c, {
    kind: 'discount-price',
    prompt: `${who} buys ${item} listed at $${fmt(price)} with ${d}% off. About what is the sale price?`,
    unit: '$',
    exact: (price * (100 - d)) / 100,
    estimate: est,
    rounds: [[`$${fmt(price)}`, `$${fmt(P)}`]],
    note: `Pay 100% − ${d}% = ${100 - d}%.`,
    calc: `${100 - d}% of $${fmt(P)} = $${fmt(est)}`,
    formula: 'sale price = price × (100% − discount)',
    traps: [
      trap((price * d) / 100, 'wrong-operation', 'Gave the discount amount, not the price paid.'),
      trap((price * (100 + d)) / 100, 'wrong-operation', 'Added the discount instead of taking it off.'),
    ],
  });
};

export const profitMarkup: ProblemGenerator = (c) => {
  const C0 = c.rng.pick([3, 4, 5, 6] as const);
  const Q = c.rng.pick([1500, 2000, 2500, 3000] as const);
  const mk = c.rng.pick([10, 20, 25] as const);
  const cost = c.m(C0, 2);
  const qty = c.m(Q, 0);
  const est = (Q * C0 * mk) / 100;
  return make(c, {
    kind: 'profit-markup',
    prompt: `A shop buys ${fmt(qty)} items at $${cost.toFixed(2)} each and sells them for ${mk}% more than cost. About how much profit is that?`,
    unit: '$',
    exact: (qty * cost * mk) / 100,
    estimate: est,
    rounds: [[fmt(qty), fmt(Q)], [`$${cost.toFixed(2)}`, `$${C0}`]],
    calc: `${fmt(Q)} × $${C0} = $${fmt(Q * C0)}; ${mk}% of that = $${fmt(est)}`,
    formula: 'profit = quantity × cost × markup%',
    traps: [
      trap(qty * cost, 'partial-step', 'Stopped at the total cost — the question asks for the profit.'),
      trap((qty * cost * (100 + mk)) / 100, 'partial-step', 'Gave the selling total (cost + profit), not the profit.'),
    ],
  });
};

export const ratioSplit: ProblemGenerator = (c) => {
  const { a, b } = c.rng.pick([
    { a: 2, b: 3 },
    { a: 3, b: 2 },
    { a: 1, b: 3 },
    { a: 3, b: 5 },
    { a: 2, b: 5 },
  ] as const);
  const parts = a + b;
  const per = c.rng.pick([1200, 1500, 1800, 2400, 3000] as const);
  const T = per * parts;
  const total = c.m(T, 0);
  const est = per * a;
  const w1 = c.name();
  const w2 = c.rng.pick(NAMES.filter((x) => x !== w1));
  return make(c, {
    kind: 'ratio-split',
    prompt: `${w1} and ${w2} share $${fmt(total)} in the ratio ${a}:${b}. About how much does ${w1} get?`,
    unit: '$',
    exact: (total * a) / parts,
    estimate: est,
    rounds: [[`$${fmt(total)}`, `$${fmt(T)}`]],
    note: `One part = $${fmt(T)} ÷ ${parts} = $${fmt(per)}.`,
    calc: `${a} parts = $${fmt(est)}`,
    formula: 'share = total × part ÷ (sum of parts)',
    traps: [
      trap((total * b) / parts, 'wrong-operation', `Gave ${w2}'s share (${b} parts) instead.`),
      trap((total * a) / b, 'wrong-operation', `Divided by ${b} instead of by ${parts} (the sum of the parts).`),
    ],
  });
};

export const averageSpeedRoundtrip: ProblemGenerator = (c) => {
  const T = c.rng.pick([3, 4, 5, 6] as const);
  const legs = [60, 90, 120, 150, 180, 240, 300].filter((d) => (2 * d) % T === 0);
  const L = c.rng.pick(legs);
  const leg = c.m(L, 0);
  const est = (2 * L) / T;
  return make(c, {
    kind: 'average-speed-roundtrip',
    prompt: `A driver goes ${fmt(leg)} km to the airport and the same distance back, ${T} hours in total. About what is the average speed for the whole trip?`,
    unit: 'km/h',
    exact: (2 * leg) / T,
    estimate: est,
    rounds: [[fmt(leg), fmt(L)]],
    note: `Total distance = 2 × ${fmt(L)} = ${fmt(2 * L)} km.`,
    calc: `${fmt(2 * L)} ÷ ${T} = ${fmt(est)} km/h`,
    formula: 'average speed = total distance ÷ total time',
    traps: [trap(leg / T, 'forgot-conversion', 'Used the one-way distance — the trip is there and back (×2).')],
  });
};

export const descentDistance: ProblemGenerator = (c) => {
  const A = c.rng.pick([31000, 33000, 35000, 36000, 37000, 39000] as const);
  const target = c.rng.pick([2000, 3000, 5000, 10000] as const);
  const alt = c.m(A, 0);
  const est = ((A - target) / 1000) * 3;
  return make(c, {
    kind: 'descent-distance',
    prompt: `Using the 3-to-1 rule (3 nm for every 1,000 ft), about how many nm out should a descent from ${fmt(alt)} ft to ${fmt(target)} ft begin?`,
    unit: 'nm',
    exact: ((alt - target) / 1000) * 3,
    estimate: est,
    rounds: [[`${fmt(alt)} ft`, `${fmt(A)} ft`]],
    note: `Height to lose = ${fmt(A)} − ${fmt(target)} = ${fmt(A - target)} ft.`,
    calc: `${fmt((A - target) / 1000)} × 3 = ${fmt(est)} nm`,
    formula: 'descent distance (nm) = height to lose (ft) ÷ 1,000 × 3',
    traps: [
      trap((alt - target) / 1000 / 3, 'wrong-operation', 'Divided by 3 instead of multiplying (it is 3 nm per 1,000 ft).'),
      trap(((alt - target) / 1000) * 30, 'order-of-magnitude', 'Divided the height by 100 instead of 1,000.'),
    ],
  });
};

export const rateOfDescent: ProblemGenerator = (c) => {
  const TAS = c.rng.pick([130, 140, 150, 160, 170, 180] as const);
  const W = c.rng.pick([10, 20, 30] as const);
  const tas = c.m(TAS, 0);
  const wind = nearInt(c.rng, W, 2);
  const gs = TAS - W;
  const est = gs * 5;
  return make(c, {
    kind: 'rate-of-descent',
    prompt: `On a 3° glidepath, rate of descent ≈ groundspeed × 5. Flying at ${tas} kt TAS into a ${wind} kt headwind, about what rate of descent (ft/min) is needed?`,
    unit: 'ft/min',
    exact: (tas - wind) * 5,
    estimate: est,
    rounds: [[`${tas} kt`, `${TAS} kt`], [`${wind} kt`, `${W} kt`]],
    note: `Groundspeed = ${TAS} − ${W} = ${gs} kt.`,
    calc: `${gs} × 5 = ${fmt(est)} ft/min`,
    formula: 'ROD (ft/min) ≈ groundspeed (kt) × 5',
    traps: [
      trap((tas - wind) * 10, 'wrong-operation', 'Used ×10 instead of ×5.'),
      trap((tas + wind) * 5, 'wrong-operation', 'Added the headwind — a headwind lowers groundspeed.'),
    ],
  });
};

export const flightTimeMinutes: ProblemGenerator = (c) => {
  const perMin = c.rng.pick([2, 3, 4, 5, 6, 7, 8] as const);
  const GS = perMin * 60;
  const mins = [20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80].filter((x) => (perMin * x) % 10 === 0);
  const M = c.rng.pick(mins);
  const D = perMin * M;
  const dist = c.m(D, 0);
  return make(c, {
    kind: 'flight-time-minutes',
    prompt: `An aircraft has ${fmt(dist)} nm to go at a groundspeed of ${GS} kt. About how many minutes will it take?`,
    unit: 'min',
    exact: (dist / GS) * 60,
    estimate: M,
    rounds: [[`${fmt(dist)} nm`, `${fmt(D)} nm`]],
    note: `${GS} kt = ${perMin} nm per minute.`,
    calc: `${fmt(D)} ÷ ${perMin} = ${M} min`,
    formula: 'time (min) = distance ÷ groundspeed × 60',
    traps: [
      trap((GS / dist) * 60, 'wrong-operation', 'Divided speed by distance — it is distance ÷ speed.'),
      trap((dist / GS) * 100, 'forgot-conversion', 'Turned hours into minutes with ×100 instead of ×60.'),
    ],
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Hard — 2–3 operations with a unit conversion
// ─────────────────────────────────────────────────────────────────────────────

export const roundTripTime: ProblemGenerator = (c) => {
  const kmPerMin = c.rng.pick([1, 1.5, 2, 2.5, 3] as const);
  const V = kmPerMin * 60;
  const oneWay = c.rng.pick([12, 14, 16, 18, 20, 24, 30, 36, 40] as const);
  const D = kmPerMin * oneWay;
  const v = c.m(V, 0);
  const d = c.m(D, 1);
  const est = 2 * oneWay;
  return make(c, {
    kind: 'round-trip-time',
    prompt: `A helicopter flies at ${v} km/h to a platform ${d} km away and straight back. About how many minutes is the round trip?`,
    unit: 'min',
    exact: ((2 * d) / v) * 60,
    estimate: est,
    rounds: [[`${v} km/h`, `${V} km/h`], [`${d} km`, `${fmtLoose(D)} km`]],
    note: `${V} km/h = ${fmtLoose(kmPerMin)} km per minute.`,
    calc: `2 × ${fmtLoose(D)} ÷ ${fmtLoose(kmPerMin)} = ${est} min`,
    formula: 'time (min) = 2 × distance ÷ speed × 60',
    traps: [
      trap((d / v) * 60, 'forgot-conversion', 'Timed only one way — the trip is out and back (×2).'),
      trap(((2 * d) / v) * 100, 'forgot-conversion', 'Turned hours into minutes with ×100 instead of ×60.'),
    ],
  });
};

export const fuelBurnMinutes: ProblemGenerator = (c) => {
  const perMin = c.rng.pick([30, 40, 50, 60, 80] as const);
  const B = perMin * 60;
  const mins = c.rng.pick([65, 70, 75, 80, 85, 95, 100, 105, 110] as const);
  const h = Math.floor(mins / 60);
  const mm = mins % 60;
  const burn = c.m(B, 0);
  const est = perMin * mins;
  return make(c, {
    kind: 'fuel-burn-minutes',
    prompt: `An aircraft burns ${fmt(burn)} kg of fuel per hour. About how much does it burn in ${h} h ${mm} min?`,
    unit: 'kg',
    exact: (burn * mins) / 60,
    estimate: est,
    rounds: [[`${fmt(burn)} kg/h`, `${fmt(B)} kg/h`]],
    note: `${fmt(B)} kg/h = ${perMin} kg per minute; ${h} h ${mm} min = ${mins} min.`,
    calc: `${perMin} × ${mins} = ${fmt(est)} kg`,
    formula: 'fuel = burn rate × time (h:mm → minutes ÷ 60)',
    traps: [
      trap(burn * (h + mm / 100), 'forgot-conversion', `Read ${h} h ${mm} min as ${h}.${String(mm).padStart(2, '0')} h — minutes are sixtieths of an hour.`),
      trap(burn * h, 'partial-step', `Used only the ${h} whole hour${h > 1 ? 's' : ''} and dropped the ${mm} min.`),
    ],
  });
};

export const endurance: ProblemGenerator = (c) => {
  // E min = L × 0.8 ÷ B × 60 → pick E and B so that L comes out round.
  const combos: Array<[number, number]> = [];
  for (const E of [90, 120, 150, 180, 210, 240]) {
    for (const B of [1200, 1500, 1800, 2000, 2400, 3000]) {
      const L = (B * E) / 48;
      if (Number.isInteger(L) && L % 250 === 0) combos.push([E, B]);
    }
  }
  const [E, B] = c.rng.pick(combos);
  const L = (B * E) / 48;
  const litres = c.m(L, 0);
  const burn = c.m(B, 0);
  return make(c, {
    kind: 'endurance',
    prompt: `The tanks hold ${fmt(litres)} L of jet fuel (0.8 kg/L) and the engines burn ${fmt(burn)} kg/h. About how many minutes of endurance is that?`,
    unit: 'min',
    exact: ((litres * 0.8) / burn) * 60,
    estimate: E,
    rounds: [[`${fmt(litres)} L`, `${fmt(L)} L`], [`${fmt(burn)} kg/h`, `${fmt(B)} kg/h`]],
    note: `${fmt(L)} L × 0.8 = ${fmt(L * 0.8)} kg.`,
    calc: `${fmt(L * 0.8)} ÷ ${fmt(B)} = ${fmtLoose(E / 60)} h = ${E} min`,
    formula: 'endurance = litres × 0.8 ÷ burn (kg/h) × 60',
    traps: [
      trap((litres / burn) * 60, 'forgot-conversion', 'Skipped L → kg (×0.8): litres were treated as kilograms.'),
      trap((litres / 0.8 / burn) * 60, 'wrong-operation', 'Divided by 0.8 instead of multiplying for L → kg.'),
    ],
  });
};

export const tripFuel: ProblemGenerator = (c) => {
  const GS = c.rng.pick([200, 240, 250, 300, 400, 450, 480] as const);
  const hrs = c.rng.pick([1.5, 2, 2.5, 3] as const);
  const B = c.rng.pick([1200, 1800, 2000, 2400, 3000] as const);
  const D = GS * hrs;
  const dist = c.m(D, 0);
  const burn = c.m(B, 0);
  const est = hrs * B;
  return make(c, {
    kind: 'trip-fuel',
    prompt: `A leg is ${fmt(dist)} nm at a groundspeed of ${GS} kt, burning ${fmt(burn)} kg/h. About how much fuel does the leg need?`,
    unit: 'kg',
    exact: (dist / GS) * burn,
    estimate: est,
    rounds: [[`${fmt(dist)} nm`, `${fmt(D)} nm`], [`${fmt(burn)} kg/h`, `${fmt(B)} kg/h`]],
    note: `Time = ${fmt(D)} ÷ ${GS} = ${fmtLoose(hrs)} h.`,
    calc: `${fmtLoose(hrs)} × ${fmt(B)} = ${fmt(est)} kg`,
    formula: 'fuel = distance ÷ groundspeed × burn rate',
    traps: [
      trap((GS / dist) * burn, 'wrong-operation', 'Divided groundspeed by distance — time is distance ÷ speed.'),
      trap((dist / GS) * burn * 60, 'forgot-conversion', 'Multiplied by 60 — the time is already in hours.'),
    ],
  });
};

export const simpleInterest: ProblemGenerator = (c) => {
  const P = c.rng.pick([4000, 5000, 6000, 8000, 10000] as const);
  const r = c.rng.pick([4, 5, 6, 8] as const);
  const t = c.rng.pick([2, 3, 4, 5] as const);
  const principal = c.m(P, 0);
  const rate = c.m(r, 2);
  const est = (P * r * t) / 100;
  return make(c, {
    kind: 'simple-interest',
    prompt: `$${fmt(principal)} earns ${rate.toFixed(2)}% simple interest a year. About how much interest does it earn in ${t} years?`,
    unit: '$',
    exact: (principal * rate * t) / 100,
    estimate: est,
    rounds: [[`$${fmt(principal)}`, `$${fmt(P)}`], [`${rate.toFixed(2)}%`, `${r}%`]],
    note: `One year = ${r}% of $${fmt(P)} = $${fmt((P * r) / 100)}.`,
    calc: `× ${t} years = $${fmt(est)}`,
    formula: 'interest = principal × rate × years',
    traps: [
      trap((principal * rate) / 100, 'partial-step', 'Stopped after one year — multiply by the number of years.'),
      trap(principal + (principal * rate * t) / 100, 'partial-step', 'Gave the final balance (principal + interest), not the interest.'),
    ],
  });
};

export const compoundPercentage: ProblemGenerator = (c) => {
  const B = c.rng.pick([2000, 4000, 5000, 6000, 8000, 10000] as const);
  const r = c.rng.pick([10, 20] as const);
  const base = c.m(B, 0);
  const f = (1 + r / 100) ** 2;
  const est = Math.round(B * f);
  const ctx = c.rng.pick([
    { who: 'A flying club', noun: 'members' },
    { who: 'A regional airport', noun: 'daily passengers' },
    { who: 'A town', noun: 'residents' },
  ] as const);
  return make(c, {
    kind: 'compound-percentage',
    prompt: `${ctx.who} has ${fmt(base)} ${ctx.noun} and grows by ${r}% a year. About how many after two years?`,
    unit: ctx.noun,
    exact: base * f,
    estimate: est,
    rounds: [[fmt(base), fmt(B)]],
    note: `Two years of +${r}% = ×${fmtLoose(1 + r / 100)} × ${fmtLoose(1 + r / 100)} = ×${fmtLoose(f)}.`,
    calc: `${fmt(B)} × ${fmtLoose(f)} = ${fmt(est)}`,
    formula: 'amount = start × (1 + rate)²',
    traps: [
      trap(base * (f - 1), 'partial-step', 'Gave only the growth, not the new total.'),
      trap(base * (1 + r / 100) * 10, 'order-of-magnitude', 'A ×10 slip on one year’s total.'),
    ],
  });
};

// ─────────────────────────────────────────────────────────────────────────────
// Expert — 3 operations; roundings that partly offset
// ─────────────────────────────────────────────────────────────────────────────

export const rateChain: ProblemGenerator = (c) => {
  const R = c.rng.pick([12, 15, 18, 24, 25, 35, 45] as const);
  const D = c.rng.pick([5, 6, 12, 15, 20] as const);
  const H = c.rng.pick([6, 7.5, 8, 9, 10].filter((h) => Number.isInteger(R * h * D)));
  const rate = c.m(R, 1);
  const hours = c.m(H, 2);
  const est = R * H * D;
  return make(c, {
    kind: 'rate-chain',
    prompt: `A crew repaints ${rate} m² of hangar floor per hour, works ${hours} hours a day, for ${D} days. About how many m² do they repaint?`,
    unit: 'm²',
    exact: rate * hours * D,
    estimate: est,
    rounds: [[String(rate), String(R)], [String(hours), fmtLoose(H)]],
    calc: `${R} × ${fmtLoose(H)} × ${D} = ${fmt(est)}`,
    formula: 'total = rate × hours/day × days',
    traps: [
      trap(rate * hours, 'partial-step', 'Stopped at one day — multiply by the number of days.'),
      trap(rate * D, 'partial-step', 'Left out the hours per day.'),
    ],
  });
};

export const tankLitres: ProblemGenerator = (c) => {
  const W = c.rng.pick([1.5, 2, 2.5, 3] as const);
  const L = c.rng.pick([3, 4, 5, 6] as const);
  const H = c.rng.pick([1.2, 1.5, 2, 2.5] as const);
  const w = c.m(W, 2);
  const l = c.m(L, 2);
  const h = c.m(H, 2);
  const m3 = W * L * H;
  const est = Math.round(m3 * 1000);
  return make(c, {
    kind: 'tank-litres',
    prompt: `A water tank is ${w} m wide, ${l} m long and ${h} m high. About how many litres does it hold? (1 m³ = 1,000 L)`,
    unit: 'L',
    exact: w * l * h * 1000,
    estimate: est,
    rounds: [[`${w}`, fmtLoose(W)], [`${l}`, fmtLoose(L)], [`${h}`, fmtLoose(H)]],
    calc: `${fmtLoose(W)} × ${fmtLoose(L)} × ${fmtLoose(H)} = ${fmtLoose(m3)} m³ = ${fmt(est)} L`,
    formula: 'litres = width × length × height × 1,000',
    traps: [
      trap(w * l * h * 100, 'forgot-conversion', 'Used 100 L per m³ — a cubic metre is 1,000 L.'),
      trap(w * l * 1000, 'partial-step', 'Left out the height.'),
    ],
  });
};

export const tripFuelReserve: ProblemGenerator = (c) => {
  const GS = c.rng.pick([240, 300, 360, 400, 450] as const);
  const hrs = c.rng.pick([1.5, 2, 2.5, 3] as const);
  const B = c.rng.pick([1800, 2000, 2400, 3000] as const);
  const reserve = c.rng.pick([1200, 1500, 2000] as const);
  const D = GS * hrs;
  const dist = c.m(D, 0);
  const gs = c.m(GS, 0);
  const burn = c.m(B, 0);
  const est = hrs * B + reserve;
  return make(c, {
    kind: 'trip-fuel-reserve',
    prompt: `Plan a ${fmt(dist)} nm leg at ${gs} kt groundspeed, burning ${fmt(burn)} kg/h, plus a fixed ${fmt(reserve)} kg reserve. About how much fuel is needed in total?`,
    unit: 'kg',
    exact: (dist / gs) * burn + reserve,
    estimate: est,
    rounds: [[`${fmt(dist)} nm`, `${fmt(D)} nm`], [`${gs} kt`, `${GS} kt`], [`${fmt(burn)} kg/h`, `${fmt(B)} kg/h`]],
    note: `Time = ${fmt(D)} ÷ ${GS} = ${fmtLoose(hrs)} h; trip fuel = ${fmtLoose(hrs)} × ${fmt(B)} = ${fmt(hrs * B)} kg.`,
    calc: `+ ${fmt(reserve)} reserve = ${fmt(est)} kg`,
    formula: 'fuel = distance ÷ groundspeed × burn + reserve',
    traps: [
      trap((dist / gs) * burn, 'partial-step', 'Left out the reserve.'),
      trap((gs / dist) * burn + reserve, 'wrong-operation', 'Divided speed by distance for the time.'),
    ],
  });
};

export const descentTime: ProblemGenerator = (c) => {
  const ROD = c.rng.pick([1500, 2000, 2500, 3000] as const);
  const mins = c.rng.pick([8, 10, 12, 14, 16].filter((x) => ROD * x <= 30000));
  const lose = ROD * mins;
  const perMin = c.rng.pick([4, 5, 6, 7] as const);
  const GS = perMin * 60;
  const rod = c.m(ROD, 0);
  const gs = c.m(GS, 0);
  const est = mins * perMin;
  return make(c, {
    kind: 'descent-time',
    prompt: `An aircraft must lose ${fmt(lose)} ft descending at ${fmt(rod)} ft/min, with a groundspeed of ${gs} kt. About how many nm does it cover during the descent?`,
    unit: 'nm',
    exact: (lose / rod) * (gs / 60),
    estimate: est,
    rounds: [[`${fmt(rod)} ft/min`, `${fmt(ROD)} ft/min`], [`${gs} kt`, `${GS} kt`]],
    note: `Time = ${fmt(lose)} ÷ ${fmt(ROD)} = ${mins} min; ${GS} kt = ${perMin} nm/min.`,
    calc: `${mins} × ${perMin} = ${est} nm`,
    formula: 'distance = (height ÷ rate of descent) × groundspeed ÷ 60',
    traps: [
      trap((lose / rod) * gs, 'forgot-conversion', 'Multiplied minutes by knots — divide the speed by 60 first.'),
      trap(lose / rod, 'partial-step', 'Stopped at the time (minutes) — the question asks for distance.'),
    ],
  });
};

export const payloadMass: ProblemGenerator = (c) => {
  const N = c.rng.pick([120, 150, 160, 180, 200] as const);
  const w = c.rng.pick([75, 80, 85, 90] as const);
  const bagKg = c.rng.pick([1000, 1500, 2000, 2500] as const);
  const pax = nearInt(c.rng, N, 2);
  const bagLb = c.m(bagKg * 2.2, 0);
  const est = N * w + bagKg;
  return make(c, {
    kind: 'payload-mass',
    prompt: `A flight carries ${pax} passengers at a standard ${w} kg each, plus ${fmt(bagLb)} lb of baggage (1 kg ≈ 2.2 lb). About what is the total payload in kg?`,
    unit: 'kg',
    exact: pax * w + bagLb / 2.2,
    estimate: est,
    rounds: [[String(pax), String(N)], [`${fmt(bagLb)} lb`, `${fmt(bagKg * 2.2)} lb`]],
    note: `Passengers = ${N} × ${w} = ${fmt(N * w)} kg; bags = ${fmt(bagKg * 2.2)} ÷ 2.2 = ${fmt(bagKg)} kg.`,
    calc: `${fmt(N * w)} + ${fmt(bagKg)} = ${fmt(est)} kg`,
    formula: 'payload = passengers × standard mass + baggage (lb ÷ 2.2)',
    traps: [
      trap(pax * w + bagLb, 'forgot-conversion', 'Added the baggage in lb — convert to kg first (÷2.2).'),
      trap(pax * w, 'partial-step', 'Left out the baggage.'),
    ],
  });
};

export const fxWithFee: ProblemGenerator = (c) => {
  const A = c.rng.pick([400, 500, 800, 1000, 1200] as const);
  const R = c.rng.pick([25, 30, 35, 40] as const);
  const fee = c.rng.pick([5, 10] as const);
  const amount = c.m(A, 0);
  const rate = c.m(R, 2);
  const est = (A * R * (100 - fee)) / 100;
  const who = c.name();
  return make(c, {
    kind: 'fx-with-fee',
    prompt: `${who} changes ${fmt(amount)} dollars at ${rate.toFixed(2)} baht per dollar, and the exchange keeps a ${fee}% fee. About how many baht does ${who} receive?`,
    unit: 'baht',
    exact: amount * rate * (1 - fee / 100),
    estimate: est,
    rounds: [[fmt(amount), fmt(A)], [rate.toFixed(2), String(R)]],
    note: `${fmt(A)} × ${R} = ${fmt(A * R)}; keep ${100 - fee}%.`,
    calc: `${100 - fee}% of ${fmt(A * R)} = ${fmt(est)} baht`,
    formula: 'baht = dollars × rate × (100% − fee)',
    traps: [
      trap((amount * rate * fee) / 100, 'wrong-operation', 'Gave the fee itself, not what is received.'),
      trap((amount / rate) * (1 - fee / 100), 'wrong-operation', 'Divided by the rate instead of multiplying.'),
    ],
  });
};

export const GENERATORS_BY_LEVEL: Record<Difficulty, ProblemGenerator[]> = {
  easy: [speed, unitPrice, rowsTimesPerRow, divisionPerUnit, percentageOf, currencyConversion, timeToFinish, lbToKg, litresToKg, fuelBurnHours],
  medium: [percentageComplement, discountPrice, profitMarkup, ratioSplit, averageSpeedRoundtrip, descentDistance, rateOfDescent, flightTimeMinutes],
  hard: [roundTripTime, fuelBurnMinutes, endurance, tripFuel, simpleInterest, compoundPercentage],
  expert: [rateChain, tankLitres, tripFuelReserve, descentTime, payloadMass, fxWithFee],
};

export const ALL_GENERATORS: ProblemGenerator[] = Object.values(GENERATORS_BY_LEVEL).flat();
