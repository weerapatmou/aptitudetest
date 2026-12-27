// Generator for the Pro 1 approximation sheet: bare expressions such as
// 498 × 21, 7.9% of 3,140, 1,196 ÷ 39, 0.48 × 2,010 and 61² − 8², each with 5
// options on a ladder around the exact value.
//
// Guarantees (checked by `verifyApproxItem`, and by the tests over many seeds):
// - exactly one option is closest to the exact value;
// - no two options are within the level's gap (never under 8%);
// - the level's rounding path lands closest to that same option, with margin;
// - the correct option's rank (= its position, options are ascending) is drawn
//   from a balanced deck per session, so it is not the median by construction.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { APPROX_LEVELS, MIN_GAP_FLOOR, type ApproxLevelSpec } from './difficulty';
import type { ApproxItem, ApproxKind, ApproxOption, PathStep } from './types';

export const N_OPTIONS = 5;
const MAX_ATTEMPTS = 400;

// ---- number helpers ----------------------------------------------------------

/** Round to `s` significant figures. */
export function roundSig(x: number, s = 3): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const p = Math.floor(Math.log10(Math.abs(x))) - (s - 1);
  const f = Math.pow(10, p);
  const r = Math.round(x / f) * f;
  // Strip float noise (e.g. 30.700000000000003).
  return Number(r.toPrecision(Math.max(s, 1)));
}

/** "10,500", "30.7", "0.48". */
export function fmtNum(n: number, maxFrac = 2): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: maxFrac });
}

const signed = (n: number) => (n >= 0 ? `+${n}` : `−${-n}`);
const jitterSign = (rng: Rng) => (rng.bool() ? 1 : -1);

// ---- per-kind raw items ------------------------------------------------------

type Path = { steps: PathStep[]; est: number };
type Raw = {
  kind: ApproxKind;
  expr: string;
  exact: number;
  /** Candidate rounding paths, coarsest first; the first that passes is shown. */
  paths: Path[];
  /** A typical wrong method, used as a distractor when it fits the ladder. */
  trap?: { value: number; note: string };
};

function genMul(rng: Rng, spec: ApproxLevelSpec): Raw {
  let A: number;
  let da: number;
  let b: number;
  let B: number | null = null;
  if (spec.jitter === 1) {
    A = rng.int(1, 10) * 100;
    da = jitterSign(rng) * rng.int(1, 4);
    do b = rng.int(11, 30);
    while (b % 10 === 0);
  } else if (spec.jitter === 2) {
    A = rng.int(3, 20) * 50;
    da = jitterSign(rng) * rng.int(1, 8);
    do b = rng.int(12, 70);
    while (b % 10 === 0);
  } else {
    do A = rng.int(11, 100) * 10;
    while (A % 100 === 0);
    da = jitterSign(rng) * rng.int(1, 5);
    B = rng.int(2, 10) * 10;
    // Off in the opposite direction from a, so rounding both compensates.
    b = B - Math.sign(da) * rng.int(1, 3);
  }
  const a = A + da;
  const paths: Path[] = [];
  if (B !== null) {
    paths.push({
      steps: [
        { text: `${fmtNum(a)} ≈ ${fmtNum(A)}`, note: 'ปัดตัวหนึ่งขึ้น' },
        { text: `${b} ≈ ${B}`, note: 'อีกตัวปัดลง → ชดเชยกัน' },
        { text: `${fmtNum(A)} × ${B} = ${fmtNum(A * B)}` },
      ],
      est: A * B,
    });
  }
  paths.push({
    steps: [
      { text: `${fmtNum(a)} ≈ ${fmtNum(A)}`, note: `ปัด ${signed(-da)}` },
      { text: `${fmtNum(A)} × ${b} = ${fmtNum(A * b)}` },
    ],
    est: A * b,
  });
  return { kind: 'mul', expr: `${fmtNum(a)} × ${b}`, exact: a * b, paths };
}

function genPct(rng: Rng, spec: ApproxLevelSpec): Raw {
  const P = spec.jitter === 1 ? rng.pick([5, 10, 15, 20, 25, 30, 40, 50]) : rng.int(3, 46);
  const dp = spec.jitter === 1 ? 0 : (jitterSign(rng) * rng.int(1, spec.jitter === 2 ? 3 : 4)) / 10;
  const p = Math.round((P + dp) * 10) / 10;
  const M = rng.int(10, 99) * 100;
  const dn = jitterSign(rng) * rng.int(1, spec.jitter === 1 ? 4 : spec.jitter === 2 ? 7 : 9) * 10;
  const N = M + dn;
  const exact = (p * N) / 100;
  const steps: PathStep[] = [];
  if (dp !== 0) steps.push({ text: `${fmtNum(p, 1)}% ≈ ${P}%` });
  steps.push({ text: `${fmtNum(N)} ≈ ${fmtNum(M)}` });
  steps.push({ text: `${P}% × ${fmtNum(M)} = ${fmtNum((P * M) / 100)}`, note: `${P}% = ${P}/100` });
  const fine: Path = {
    steps: [
      ...(dp !== 0 ? [{ text: `${fmtNum(p, 1)}% ≈ ${P}%` }] : []),
      { text: `${P}% × ${fmtNum(N)} = ${fmtNum((P * N) / 100)}`, note: 'ปัดแค่เปอร์เซ็นต์ จำนวนคงไว้' },
    ],
    est: (P * N) / 100,
  };
  return {
    kind: 'pct',
    expr: `${fmtNum(p, 1)}% of ${fmtNum(N)}`,
    exact,
    paths: [{ steps, est: (P * M) / 100 }, fine],
  };
}

function genDiv(rng: Rng, spec: ApproxLevelSpec): Raw {
  const B = rng.int(spec.jitter === 1 ? 2 : 3, 10) * 10;
  const db = jitterSign(rng) * (spec.jitter === 1 ? 1 : rng.int(1, 3));
  const b = B + db;
  const q = rng.int(spec.jitter === 1 ? 11 : 12, spec.jitter === 1 ? 50 : 90);
  const target = B * q;
  // a sits close to B·q, rounded to a plain integer.
  const ja = Math.round(target * rng.range(0.002, spec.jitter === 3 ? 0.02 : 0.012)) * jitterSign(rng);
  const a = target + (ja === 0 ? jitterSign(rng) * 2 : ja);
  return {
    kind: 'div',
    expr: `${fmtNum(a)} ÷ ${b}`,
    exact: a / b,
    paths: [
      {
        steps: [
          { text: `${fmtNum(a)} ≈ ${fmtNum(target)}` },
          { text: `${b} ≈ ${B}`, note: `${fmtNum(target)} หาร ${B} ลงตัว` },
          { text: `${fmtNum(target)} ÷ ${B} = ${q}` },
        ],
        est: q,
      },
    ],
  };
}

const DEC_BASE: { d: number; label: string; mult: number }[] = [
  { d: 0.25, label: '¼', mult: 400 },
  { d: 0.5, label: '½', mult: 200 },
  { d: 0.75, label: '¾', mult: 400 },
  { d: 0.2, label: '⅕', mult: 500 },
  { d: 0.4, label: '⅖', mult: 500 },
];

function genDec(rng: Rng, spec: ApproxLevelSpec): Raw {
  const base = rng.pick(DEC_BASE);
  const dd = (jitterSign(rng) * rng.int(1, spec.jitter === 3 ? 4 : 3)) / 100;
  const d = Math.round((base.d + dd) * 100) / 100;
  const M = rng.int(3, 25) * base.mult;
  const dn = jitterSign(rng) * rng.int(1, spec.jitter === 3 ? 6 : 4) * 10;
  const N = M + dn;
  const est = base.d * M;
  return {
    kind: 'dec',
    expr: `${d.toFixed(2)} × ${fmtNum(N)}`,
    exact: d * N,
    paths: [
      {
        steps: [
          { text: `${d.toFixed(2)} ≈ ${base.d} (${base.label})` },
          { text: `${fmtNum(N)} ≈ ${fmtNum(M)}` },
          { text: `${base.label} × ${fmtNum(M)} = ${fmtNum(est)}` },
        ],
        est,
      },
      {
        steps: [
          { text: `${d.toFixed(2)} ≈ ${base.d} (${base.label})` },
          { text: `${base.label} × ${fmtNum(N)} = ${fmtNum(base.d * N)}`, note: 'ปัดแค่ทศนิยม' },
        ],
        est: base.d * N,
      },
    ],
  };
}

function genSqdiff(rng: Rng, spec: ApproxLevelSpec): Raw {
  let a: number;
  do a = rng.int(21, 80);
  while (a % 10 === 0);
  const b = rng.int(3, Math.max(4, Math.floor(a / (spec.jitter === 3 ? 2.5 : 3))));
  const x = a - b;
  const y = a + b;
  const exact = a * a - b * b;
  const paths: Path[] = [];
  // Round the factor that is closest to a multiple of 10.
  const offX = Math.abs(x - Math.round(x / 10) * 10);
  const offY = Math.abs(y - Math.round(y / 10) * 10);
  const roundY = offY <= offX;
  const X = roundY ? x : Math.round(x / 10) * 10;
  const Y = roundY ? Math.round(y / 10) * 10 : y;
  const first: PathStep = { text: `${a}² − ${b}² = (${a} − ${b})(${a} + ${b}) = ${x} × ${y}`, note: 'ผลต่างกำลังสอง' };
  if (X !== x || Y !== y) {
    paths.push({ steps: [first, { text: `≈ ${X} × ${Y} = ${fmtNum(X * Y)}` }], est: X * Y });
  }
  paths.push({ steps: [first, { text: `${x} × ${y} = ${fmtNum(exact)}`, note: 'คูณตรง ๆ ก็ได้' }], est: exact });
  return {
    kind: 'sqdiff',
    expr: `${a}² − ${b}²`,
    exact,
    paths,
    trap: { value: x * x, note: `กับดัก: (${a} − ${b})² = ${fmtNum(x * x)} — a² − b² ไม่เท่ากับ (a − b)²` },
  };
}

function genChain(rng: Rng): Raw {
  const A = rng.int(2, 10) * 10;
  const B = rng.int(2, 10) * 10;
  const da = rng.int(1, 4);
  const sgn = jitterSign(rng);
  const a = A + sgn * da;
  const b = B - sgn * rng.int(1, 4);
  const C = rng.pick([4, 5, 8, 10, 20, 25]);
  const dc = (jitterSign(rng) * rng.int(1, C >= 10 ? 4 : 2)) / 10;
  const c = Math.round((C + dc) * 10) / 10;
  const est = (A * B) / C;
  return {
    kind: 'chain',
    expr: `${a} × ${b} ÷ ${fmtNum(c, 1)}`,
    exact: (a * b) / c,
    paths: [
      {
        steps: [
          { text: `${a} ≈ ${A}, ${b} ≈ ${B}`, note: 'ปัดขึ้นตัวหนึ่ง ลงอีกตัว' },
          { text: `${fmtNum(c, 1)} ≈ ${C}` },
          { text: `${A} × ${B} ÷ ${C} = ${fmtNum(est)}` },
        ],
        est,
      },
    ],
  };
}

const GEN: Record<ApproxKind, (rng: Rng, spec: ApproxLevelSpec) => Raw> = {
  mul: genMul,
  pct: genPct,
  div: genDiv,
  dec: genDec,
  sqdiff: genSqdiff,
  chain: (rng) => genChain(rng),
};

// ---- options -----------------------------------------------------------------

export function relGap(a: number, b: number): number {
  return Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b));
}

/** Index of the unique closest value to x, or -1 on a tie. */
export function closestIndex(values: number[], x: number): number {
  let best = -1;
  let bestD = Infinity;
  let tie = false;
  values.forEach((v, i) => {
    const d = Math.abs(v - x);
    if (d < bestD - 1e-9) {
      best = i;
      bestD = d;
      tie = false;
    } else if (Math.abs(d - bestD) <= 1e-9) tie = true;
  });
  return tie ? -1 : best;
}

function pctText(rel: number): string {
  const p = Math.abs(rel) * 100;
  return p < 1 ? 'ไม่ถึง 1%' : `${Math.round(p)}%`;
}

function optionNote(value: number, exact: number, isCorrect: boolean, trapNote?: string): string {
  const rel = (value - exact) / exact;
  if (isCorrect) return `ใกล้ค่าจริง (${fmtNum(roundSig(exact, 5))}) ที่สุด — ต่าง${pctText(rel).startsWith('ไม่') ? '' : 'แค่ '}${pctText(rel)}`;
  const side = rel > 0 ? 'มากกว่า' : 'น้อยกว่า';
  return trapNote ? `${trapNote} (${side}ค่าจริงราว ${pctText(rel)})` : `${side}ค่าจริงราว ${pctText(rel)}`;
}

/**
 * Ladder of 5 values with the correct one (exact, to 3 s.f.) at `rank`.
 * Returns null when the ladder breaks a rule; the caller redraws.
 */
function buildLadder(raw: Raw, rank: number, spec: ApproxLevelSpec, rng: Rng): { values: number[]; trapAt: number } | null {
  const C = roundSig(raw.exact, 3);
  const values: number[] = [C];
  let v = C;
  for (let i = 0; i < rank; i++) {
    v = v / (1 + rng.range(spec.step[0], spec.step[1]));
    values.unshift(roundSig(v, 3));
  }
  v = C;
  for (let i = rank + 1; i < N_OPTIONS; i++) {
    v = v * (1 + rng.range(spec.step[0], spec.step[1]));
    values.push(roundSig(v, 3));
  }
  let trapAt = -1;
  // Swap one ladder rung for the trap when it keeps the order and the gaps.
  if (raw.trap) {
    const t = roundSig(raw.trap.value, 3);
    for (let i = 0; i < N_OPTIONS; i++) {
      if (i === rank) continue;
      const lo = i === 0 ? -Infinity : values[i - 1]!;
      const hi = i === N_OPTIONS - 1 ? Infinity : values[i + 1]!;
      if (t <= lo || t >= hi) continue;
      const next = values.slice();
      next[i] = t;
      if (minPairGap(next) >= spec.minGap) {
        values[i] = t;
        trapAt = i;
        break;
      }
    }
  }
  return { values, trapAt };
}

export function minPairGap(values: number[]): number {
  let m = Infinity;
  for (let i = 0; i < values.length; i++)
    for (let j = i + 1; j < values.length; j++) m = Math.min(m, relGap(values[i]!, values[j]!));
  return m;
}

/** Why an item is invalid, or null when it passes every rule. */
export function verifyApproxItem(item: ApproxItem): string | null {
  const spec = APPROX_LEVELS[item.level];
  const values = item.options.map((o) => o.value);
  if (values.length !== N_OPTIONS) return 'option count';
  if (new Set(item.options.map((o) => o.label)).size !== N_OPTIONS) return 'duplicate labels';
  for (let i = 1; i < values.length; i++) if (!(values[i]! > values[i - 1]!)) return 'not ascending';
  if (item.options.filter((o) => o.isCorrect).length !== 1) return 'correct flag count';
  if (!item.options[item.correctIndex]?.isCorrect) return 'correct index';
  const gap = minPairGap(values);
  if (gap < Math.max(MIN_GAP_FLOOR, spec.minGap) - 1e-9) return `gap ${gap.toFixed(3)}`;
  if (closestIndex(values, item.exact) !== item.correctIndex) return 'exact not closest to correct';
  // The exact value must sit well inside the correct option's cell.
  const dC = Math.abs(values[item.correctIndex]! - item.exact);
  const dOther = Math.min(...values.filter((_, i) => i !== item.correctIndex).map((v) => Math.abs(v - item.exact)));
  if (dC > 0.25 * dOther) return 'exact too close to a neighbour';
  // The rounding path must find the answer with margin.
  if (closestIndex(values, item.estimate) !== item.correctIndex) return 'estimate not closest to correct';
  const eC = Math.abs(values[item.correctIndex]! - item.estimate);
  const eOther = Math.min(...values.filter((_, i) => i !== item.correctIndex).map((v) => Math.abs(v - item.estimate)));
  if (eC > spec.margin * eOther) return 'estimate margin';
  if (!(item.exact > 0) || !Number.isFinite(item.exact)) return 'exact';
  return null;
}

// ---- items and sets ----------------------------------------------------------

function buildItem(raw: Raw, rank: number, level: Pro1Level, rng: Rng, id: string): ApproxItem | null {
  const spec = APPROX_LEVELS[level];
  const ladder = buildLadder(raw, rank, spec, rng);
  if (!ladder) return null;
  const C = ladder.values[rank]!;
  // First path (coarsest) whose estimate lands on the answer with margin.
  for (const path of raw.paths) {
    const options: ApproxOption[] = ladder.values.map((value, i) => ({
      value,
      label: fmtNum(value),
      isCorrect: i === rank,
      rel: (value - raw.exact) / raw.exact,
      note: optionNote(value, raw.exact, i === rank, i === ladder.trapAt ? raw.trap?.note : undefined),
    }));
    const item: ApproxItem = {
      id,
      kind: raw.kind,
      level,
      expr: raw.expr,
      exact: raw.exact,
      options,
      correctIndex: rank,
      path: [...path.steps, { text: `ใกล้ ${fmtNum(C)} ที่สุด → ตอบ ${fmtNum(C)}` }],
      estimate: path.est,
    };
    if (verifyApproxItem(item) === null) return item;
  }
  return null;
}

/** A balanced deck: each value 0..k-1 appears ⌊n/k⌋ or ⌈n/k⌉ times, shuffled. */
export function balancedDeck(n: number, k: number, rng: Rng): number[] {
  const offset = rng.int(0, k);
  return rng.shuffle(Array.from({ length: n }, (_, i) => (i + offset) % k));
}

export function generateApproxItem(level: Pro1Level, kind: ApproxKind, rank: number, seed: number, id = 'a'): ApproxItem {
  const spec = APPROX_LEVELS[level];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const r = makeRng((seed ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0);
    const raw = GEN[kind](r, spec);
    if (!(raw.exact > 0)) continue;
    const item = buildItem(raw, rank, level, r, id);
    if (item) return item;
  }
  throw new Error(`pro1-approximation: no valid ${level}/${kind} item for seed ${seed}`);
}

/** A sheet of `count` items: kinds cycle evenly, answer ranks are balanced. */
export function generateApproxSet(level: Pro1Level, seed: number, count: number): ApproxItem[] {
  const rng = makeRng(seed);
  const spec = APPROX_LEVELS[level];
  const kinds: ApproxKind[] = [];
  while (kinds.length < count) kinds.push(...rng.shuffle(spec.kinds.slice()));
  kinds.length = count;
  const ranks = balancedDeck(count, N_OPTIONS, rng);
  const items: ApproxItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < count; i++) {
    let s = Math.floor(rng.next() * 0x100000000) >>> 0;
    let item = generateApproxItem(level, kinds[i]!, ranks[i]!, s, `ap${i}-${s.toString(36)}`);
    for (let k = 1; seen.has(item.expr) && k < 20; k++) {
      s = (s ^ Math.imul(k, 0x85ebca6b)) >>> 0;
      item = generateApproxItem(level, kinds[i]!, ranks[i]!, s, `ap${i}-${s.toString(36)}`);
    }
    if (seen.has(item.expr)) throw new Error('pro1-approximation: duplicate item');
    seen.add(item.expr);
    items.push(item);
  }
  return items;
}
