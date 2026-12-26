// Easy — one constant operation (+, −, ×2/3/5, ÷2) or a fixed ±a / ±b alternation.
import type { Trap } from '../../types';
import {
  type Op,
  type PatternGenerator,
  emptyTraps,
  mergeTraps,
  n,
  opLabel,
  pattern,
  runOps,
  signed,
  stepTraps,
  surfaceTraps,
} from './helpers';

export type { PatternGenerator } from './helpers';

// Steps that are multiples of 5 (or 2) are left out: with them every option
// would have to share the last digit, and only values above the run would be
// left — the answer would always be the smallest option.
const ADD_STEPS = [3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18] as const;

function constOps(op: Op, length: number): Op[] {
  return Array.from({ length }, () => op);
}

/** Traps for a constant-add series (k may be negative). */
function constAddTraps(terms: number[], k: number): Trap[][] {
  const out = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) {
    const prev = terms[i - 1]!;
    const traps = out[i]!;
    traps.push({
      value: prev + 2 * k,
      kind: 'step-ahead',
      label: `Applied the step twice (${signed(2 * k)}).`,
    });
    const abs = Math.abs(k);
    const slips = abs % 2 === 0 ? [2] : abs >= 3 ? [1, 2] : [];
    for (const d of slips) {
      for (const s of [-1, 1]) {
        const step = k + s * d;
        if (step === 0) continue;
        traps.push({
          value: prev + step,
          kind: 'arithmetic-slip',
          label: `Read the step as ${signed(step)} instead of ${signed(k)}.`,
        });
      }
    }
    if (k > 0) {
      traps.push({ value: prev * 2, kind: 'wrong-op', label: 'Doubled instead of adding a constant.' });
    }
    traps.push(...surfaceTraps(terms, i));
  }
  return out;
}

// E1: constant addition
export const addConst: PatternGenerator = (rng, length) => {
  const k = rng.pick(ADD_STEPS);
  const start = rng.int(1, 41);
  const terms = runOps(start, constOps({ mul: 1, add: k }, length - 1));
  return pattern('add-const', 'easy', {
    formula: `aₙ₊₁ = aₙ + ${k}`,
    explanation: `Each term is ${k} more than the one before.`,
    terms,
    steps: terms.slice(1).map(() => `+${k}`),
    traps: constAddTraps(terms, k),
  });
};

// E2: constant subtraction
export const subConst: PatternGenerator = (rng, length) => {
  const k = rng.pick(ADD_STEPS);
  const minStart = (length - 1) * k + 3;
  const start = rng.int(Math.min(minStart, 199), 201);
  const terms = runOps(start, constOps({ mul: 1, add: -k }, length - 1));
  return pattern('sub-const', 'easy', {
    formula: `aₙ₊₁ = aₙ − ${k}`,
    explanation: `Each term is ${k} less than the one before.`,
    terms,
    steps: terms.slice(1).map(() => `−${k}`),
    traps: constAddTraps(terms, -k),
  });
};

// E3: constant multiplication (×2, ×3, ×5)
export const mulConst: PatternGenerator = (rng, length) => {
  const m = rng.pick([2, 2, 3, 3, 5] as const);
  const start = m === 2 ? rng.int(1, 16) : m === 3 ? rng.int(1, 5) : 1;
  const len = m === 5 ? Math.min(length, 5) : length;
  const ops = constOps({ mul: m, add: 0 }, len);
  const terms = runOps(start, ops.slice(0, len - 1));
  const custom = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) {
    const prev = terms[i - 1]!;
    const t = custom[i]!;
    t.push({ value: prev * (m + 1), kind: 'wrong-op', label: `Multiplied by ${m + 1} instead of ${m}.` });
    if (m > 2) t.push({ value: prev * (m - 1), kind: 'wrong-op', label: `Multiplied by ${m - 1} instead of ${m}.` });
    if (prev * m >= 40) {
      for (const s of [-10, 10]) {
        t.push({
          value: prev * m + s,
          kind: 'arithmetic-slip',
          label: `Right rule (×${m}) but a carry slip of ${signed(s)}.`,
        });
      }
    }
    t.push(...surfaceTraps(terms, i));
  }
  return pattern('mul-const', 'easy', {
    formula: `aₙ₊₁ = aₙ × ${m}`,
    explanation: `Each term is the one before multiplied by ${m}.`,
    terms,
    steps: terms.slice(1).map(() => `×${m}`),
    traps: custom,
  });
};

// E4: halving
export const divConst: PatternGenerator = (rng, length) => {
  // Odd, not a multiple of 5: keeps the last digit varied so it can't be a cue.
  const last = rng.pick([3, 7, 9, 11, 13, 17, 19, 21, 23, 27, 29, 31] as const);
  const start = last * 2 ** (length - 1);
  const terms = Array.from({ length }, (_, i) => start / 2 ** i);
  const custom = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) {
    const prev = terms[i - 1]!;
    const t = custom[i]!;
    if (prev % 4 === 0) t.push({ value: prev / 4, kind: 'step-ahead', label: 'Halved twice (÷4).' });
    if (prev % 3 === 0) t.push({ value: prev / 3, kind: 'wrong-op', label: 'Divided by 3 instead of 2.' });
    t.push({
      value: prev - Math.round(prev / 4),
      kind: 'wrong-op',
      label: `Subtracted ${n(Math.round(prev / 4))} instead of halving.`,
    });
    t.push(...surfaceTraps(terms, i));
  }
  return pattern('div-const', 'easy', {
    formula: 'aₙ₊₁ = aₙ ÷ 2',
    explanation: 'Each term is half of the one before.',
    terms,
    steps: terms.slice(1).map(() => '÷2'),
    traps: custom,
  });
};

// E5: two alternating steps (+a, −b) / (−a, +b) / (+a, +b)
export const altTwoSteps: PatternGenerator = (rng, length) => {
  const variant = rng.pick(['up-down', 'down-up', 'up-up'] as const);
  const a = rng.int(4, 13);
  let b = rng.int(1, 10);
  if (variant !== 'up-up' && b >= a) b = a - rng.int(1, Math.min(3, a - 1) + 1);
  if (variant === 'up-up' && b === a) b = a + 2;
  const s1 = variant === 'down-up' ? -a : a;
  const s2 = variant === 'up-down' ? -b : b;
  const start = variant === 'down-up' ? rng.int(80, 160) : rng.int(5, 50);
  const ops: Op[] = Array.from({ length }, (_, i) => ({ mul: 1, add: i % 2 === 0 ? s1 : s2 }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const net = s1 + s2;
  const custom = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) {
    const prev = terms[i - 1]!;
    custom[i]!.push({
      value: prev + net,
      kind: 'missed-layer',
      label: `Used the net change over two steps (${signed(net)}) as a single step.`,
    });
    custom[i]!.push(...surfaceTraps(terms, i));
  }
  return pattern('alt-two-steps', 'easy', {
    formula: `${signed(s1)}, ${signed(s2)}, ${signed(s1)}, ${signed(s2)}, …`,
    explanation: `The steps alternate: ${signed(s1)}, then ${signed(s2)}, repeating.`,
    terms,
    steps: ops.slice(0, length - 1).map(opLabel),
    traps: mergeTraps(stepTraps(terms, ops), custom),
  });
};

// Weighted pool: constant add ×2, alternation ×2.
export const EASY_GENERATORS: PatternGenerator[] = [
  addConst,
  addConst,
  subConst,
  mulConst,
  mulConst,
  divConst,
  altTwoSteps,
  altTwoSteps,
];
