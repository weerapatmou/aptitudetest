// Hard — two layers. 7 terms (8 for interleaved), blank at the end.
import type { Trap } from '../../types';
import {
  type Op,
  type PatternGenerator,
  PRIMES,
  emptyTraps,
  laneInfo,
  mergeTraps,
  opLabel,
  pattern,
  runOps,
  signed,
  stepTraps,
  surfaceTraps,
} from './helpers';
import { laneTraps } from './medium';

const surface = (terms: number[]) => {
  const out = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) out[i]!.push(...surfaceTraps(terms, i));
  return out;
};

// H1: two lanes of different rule types (one +a, the other ×m)
export const interleavedMixed: PatternGenerator = (rng, length) => {
  const geoLane = rng.int(0, 2);
  const m = rng.pick([2, 2, 3] as const);
  const a = rng.pick([3, 4, 5, 6, 7, 8, 9, 11, 12] as const) * (rng.bool(0.3) ? -1 : 1);
  const laneLen = Math.ceil(length / 2);
  const geoStart = m === 2 ? rng.int(1, 13) : rng.int(1, 6);
  const arStart = a < 0 ? rng.int(-a * laneLen + 2, 100) : rng.int(1, 40);
  const next = (l: number, p: number) => (l === geoLane ? p * m : p + a);
  const lbl = (l: number) => (l === geoLane ? `×${m}` : signed(a));
  const terms: number[] = [];
  const cur = [0, 0];
  cur[geoLane] = geoStart;
  cur[1 - geoLane] = arStart;
  for (let i = 0; i < length; i++) {
    const l = i % 2;
    terms.push(cur[l]!);
    cur[l] = next(l, cur[l]!);
  }
  const traps = laneTraps(terms, 2, next, lbl);
  for (let i = 2; i < length; i++) {
    const l = i % 2;
    const p = terms[i - 2]!;
    if (l === geoLane) traps[i]!.push({ value: p * (m + 1), kind: 'wrong-op', label: `Used ×${m + 1} in the ×${m} lane.` });
    else traps[i]!.push({ value: p + a + (a > 0 ? 2 : -2), kind: 'arithmetic-slip', label: `Used ${signed(a + (a > 0 ? 2 : -2))} in the ${signed(a)} lane.` });
  }
  return pattern('interleaved-mixed', 'hard', {
    formula: `two lanes: odd positions ${lbl(0)}, even positions ${lbl(1)}`,
    explanation: `Two series are woven together with different rules: positions 1, 3, 5, … go ${lbl(0)}; positions 2, 4, 6, … go ${lbl(1)}.`,
    terms,
    steps: terms.slice(1).map(() => ''),
    lanes: laneInfo(terms, 2, ['Positions 1, 3, 5, …', 'Positions 2, 4, 6, …'], (l) => lbl(l)),
    traps,
    blank: 'last',
  });
};

// H2: the multiplier grows (×1, ×2, ×3, …), optional constant addend
export const mulGrows: PatternGenerator = (rng, length) => {
  const k = rng.pick([0, 1, 1, 2, -1] as const);
  const start = rng.int(k < 0 ? 3 : 2, 7);
  const ops: Op[] = Array.from({ length }, (_, i) => ({ mul: i + 1, add: k }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const kTxt = k === 0 ? '' : `, then ${signed(k)}`;
  return pattern('mul-grows', 'hard', {
    formula: `×1, ×2, ×3, …${k === 0 ? '' : ` each ${signed(k)}`}`,
    explanation: `The multiplier grows by one each step (×1, ×2, ×3, …)${kTxt}.`,
    terms,
    steps: ops.slice(0, length - 1).map(opLabel),
    layer2: { label: 'multiplier', steps: ops.slice(1, length - 1).map(() => '+1') },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms)),
    blank: 'last',
  });
};

// H3: ×m plus an addend that grows (or shrinks) steadily
export const mulGrowAdd: PatternGenerator = (rng, length) => {
  const m = rng.pick([2, 2, 3] as const);
  const g0 = rng.int(1, 5);
  const d = rng.pick([1, 1, 2, -1] as const);
  const start = rng.int(1, m === 3 ? 4 : 7);
  const ops: Op[] = Array.from({ length }, (_, i) => ({ mul: m, add: g0 + i * d }));
  const terms = runOps(start, ops.slice(0, length - 1));
  return pattern('mul-grow-add', 'hard', {
    formula: `×${m}, then ${signed(g0)}, ${signed(g0 + d)}, ${signed(g0 + 2 * d)}, …`,
    explanation: `Each step multiplies by ${m}, then adds a number that changes by ${signed(d)} each time.`,
    terms,
    steps: ops.slice(0, length - 1).map(opLabel),
    layer2: { label: 'addend', steps: ops.slice(1, length - 1).map(() => signed(d)) },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms)),
    blank: 'last',
  });
};

// H4: the gaps are squares, cubes or primes
export const gapsSpecial: PatternGenerator = (rng, length) => {
  const family = rng.pick(['squares', 'squares', 'cubes', 'primes'] as const);
  const start = rng.int(1, 31);
  let gaps: number[];
  let notes: string[];
  let name: string;
  if (family === 'squares') {
    const k0 = rng.int(1, 7);
    gaps = Array.from({ length }, (_, i) => (k0 + i) ** 2);
    notes = gaps.map((_, i) => `${k0 + i}²`);
    name = 'square numbers';
  } else if (family === 'cubes') {
    const k0 = rng.int(1, 3);
    gaps = Array.from({ length }, (_, i) => (k0 + i) ** 3);
    notes = gaps.map((_, i) => `${k0 + i}³`);
    name = 'cube numbers';
  } else {
    const off = rng.int(0, 6);
    gaps = PRIMES.slice(off, off + length);
    notes = gaps.map(() => 'prime');
    name = 'consecutive primes';
  }
  const ops: Op[] = gaps.map((g) => ({ mul: 1, add: g }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    const prev = terms[i - 1]!;
    const g = gaps[i - 1]!;
    const t: Trap[] = custom[i]!;
    if (family === 'primes') {
      t.push({ value: prev + g + 2, kind: 'arithmetic-slip', label: `Added ${g + 2} — the next gap is the prime ${g}.` });
      if (g > 2) t.push({ value: prev + g - 2, kind: 'arithmetic-slip', label: `Added ${g - 2} — the next gap is the prime ${g}.` });
    }
  }
  return pattern('gaps-special', 'hard', {
    formula: `gaps are ${name}: ${(family === 'primes' ? gaps.map(String) : notes).slice(0, 3).join(', ')}, …`,
    explanation: `The differences between terms are ${name} (${gaps.slice(0, 4).join(', ')}, …).`,
    terms,
    steps: ops.slice(0, length - 1).map(opLabel),
    stepNotes: notes.slice(0, length - 1),
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
    blank: 'last',
  });
};

// H5: (a + k) × m
export const addMulChain: PatternGenerator = (rng, length) => {
  const m = rng.pick([2, 2, 3] as const);
  const k = rng.pick([1, 2, 3, 4, 5, -1, -2] as const);
  // Negative k needs a large enough start for the run to grow: (s + k)·m > s.
  const minStart = k < 0 ? Math.floor((-k * m) / (m - 1)) + 1 : 1;
  const start = rng.int(minStart, minStart + (m === 3 ? 4 : 7));
  const terms = [start];
  while (terms.length < length) terms.push((terms[terms.length - 1]! + k) * m);
  const traps = surface(terms);
  for (let i = 1; i < length; i++) {
    const p = terms[i - 1]!;
    traps[i]!.push(
      { value: p * m + k, kind: 'wrong-op', label: `Multiplied first, then ${signed(k)} — the order is ${signed(k)} first, then ×${m}.` },
      { value: p * m, kind: 'missed-layer', label: `Only multiplied by ${m} — forgot to ${k > 0 ? 'add' : 'subtract'} ${Math.abs(k)} first.` },
      { value: (p + k + (k > 0 ? 1 : -1)) * m, kind: 'arithmetic-slip', label: `Used ${signed(k + (k > 0 ? 1 : -1))} before ×${m}.` },
    );
    traps[i]!.push({ value: (p + k) * (m + 1), kind: 'wrong-op', label: `Multiplied by ${m + 1} instead of ${m}.` });
  }
  const step = `${signed(k)} then ×${m}`;
  return pattern('add-mul-chain', 'hard', {
    formula: `aₙ₊₁ = (aₙ ${k > 0 ? '+' : '−'} ${Math.abs(k)}) × ${m}`,
    explanation: `Each step: ${k > 0 ? 'add' : 'subtract'} ${Math.abs(k)}, then multiply by ${m}.`,
    terms,
    steps: terms.slice(1).map(() => step),
    traps,
    blank: 'last',
  });
};

export const HARD_GENERATORS: PatternGenerator[] = [
  interleavedMixed,
  mulGrows,
  mulGrowAdd,
  gapsSpecial,
  addMulChain,
];

