// Medium — one extra layer on top of a single operation.
import {
  type Op,
  type PatternGenerator,
  diffs,
  emptyTraps,
  laneInfo,
  mergeTraps,
  n,
  opLabel,
  pattern,
  runOps,
  signed,
  stepTraps,
  surfaceTraps,
} from './helpers';

const surface = (terms: number[]) => {
  const out = emptyTraps(terms.length);
  for (let i = 1; i < terms.length; i++) out[i]!.push(...surfaceTraps(terms, i));
  return out;
};

// M1: the gap grows by a constant (constant 2nd difference)
export const gapGrows: PatternGenerator = (rng, length) => {
  const g0 = rng.int(1, 9);
  const d = rng.int(1, 5);
  const start = rng.int(1, 31);
  const ops: Op[] = Array.from({ length }, (_, i) => ({ mul: 1, add: g0 + i * d }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const gaps = diffs(terms);
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    custom[i]!.push({
      value: terms[i - 1]! + ops[i - 1]!.add + 1,
      kind: 'arithmetic-slip',
      label: `Grew the gap by ${d + 1} instead of ${d}.`,
    });
  }
  return pattern('gap-grows', 'medium', {
    formula: `gap grows by ${d}: ${signed(g0)}, ${signed(g0 + d)}, ${signed(g0 + 2 * d)}, …`,
    explanation: `The difference between terms grows by ${d} each step.`,
    terms,
    steps: gaps.map(signed),
    layer2: { label: 'gap change', steps: gaps.slice(1).map(() => `+${d}`) },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
  });
};

// M2: the gap doubles
export const gapDoubles: PatternGenerator = (rng, length) => {
  const g0 = rng.int(1, 6);
  const start = rng.int(1, 31);
  const ops: Op[] = Array.from({ length }, (_, i) => ({ mul: 1, add: g0 * 2 ** i }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const gaps = diffs(terms);
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    custom[i]!.push({
      value: terms[i - 1]! + ops[i - 1]!.add * 1.5,
      kind: 'wrong-op',
      label: `Grew the gap by half again (×1.5) instead of doubling it.`,
    });
  }
  return pattern('gap-doubles', 'medium', {
    formula: `gap doubles: ${signed(g0)}, ${signed(2 * g0)}, ${signed(4 * g0)}, …`,
    explanation: 'The difference between terms doubles each step.',
    terms,
    steps: gaps.map(signed),
    layer2: { label: 'gap change', steps: gaps.slice(1).map(() => '×2') },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
  });
};

// M3: squares ± c
export const squaresOffset: PatternGenerator = (rng, length) => {
  const k0 = rng.int(1, 22 - length);
  const c = rng.pick([-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6] as const);
  const ks = Array.from({ length }, (_, i) => k0 + i);
  const terms = ks.map((k) => k * k + c);
  const gaps = diffs(terms);
  const cTxt = c === 0 ? '' : ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}`;
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    const k = ks[i]!;
    const t = custom[i]!;
    if (c !== 0) {
      t.push({ value: k * k, kind: 'wrong-offset', label: `Used ${k}² = ${k * k} but forgot the ${signed(c)}.` });
      t.push({ value: k * k - c, kind: 'wrong-offset', label: `Used ${k}² but flipped the offset (${signed(-c)}).` });
    }
    t.push({
      value: k * (k + 1) + c,
      kind: 'wrong-op',
      label: `Used ${k}×${k + 1} instead of ${k}².`,
    });
    t.push({
      value: (k - 1) * (k + 1) + c,
      kind: 'wrong-op',
      label: `Used ${k - 1}×${k + 1} instead of ${k}².`,
    });
  }
  return pattern('squares-offset', 'medium', {
    formula: `k²${cTxt}, k = ${k0}, ${k0 + 1}, ${k0 + 2}, …`,
    explanation:
      c === 0
        ? `Square numbers: ${k0}², ${k0 + 1}², ${k0 + 2}², … (the gaps grow by 2).`
        : `Square numbers ${c > 0 ? 'plus' : 'minus'} ${Math.abs(c)}: ${k0}²${cTxt}, ${k0 + 1}²${cTxt}, … (the gaps grow by 2).`,
    terms,
    steps: gaps.map(signed),
    stepNotes: ks.slice(1).map((k) => `→ ${k}²${cTxt}`),
    layer2: { label: 'gap change', steps: gaps.slice(1).map(() => '+2') },
    traps: mergeTraps(surface(terms), custom),
  });
};

// M4: cubes ± c
export const cubesOffset: PatternGenerator = (rng, length) => {
  const k0 = rng.int(1, 12 - length);
  const c = rng.pick([-2, -1, 0, 1, 2, 3] as const);
  const ks = Array.from({ length }, (_, i) => k0 + i);
  const terms = ks.map((k) => k ** 3 + c);
  const gaps = diffs(terms);
  const cTxt = c === 0 ? '' : ` ${c > 0 ? '+' : '−'} ${Math.abs(c)}`;
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    const k = ks[i]!;
    const t = custom[i]!;
    if (c !== 0) {
      t.push({ value: k ** 3, kind: 'wrong-offset', label: `Used ${k}³ = ${k ** 3} but forgot the ${signed(c)}.` });
      t.push({ value: k ** 3 - c, kind: 'wrong-offset', label: `Used ${k}³ but flipped the offset (${signed(-c)}).` });
    }
    t.push({ value: k * k * (k - 1) + c, kind: 'wrong-op', label: `Used ${k}²×${k - 1} instead of ${k}³.` });
  }
  return pattern('cubes-offset', 'medium', {
    formula: `k³${cTxt}, k = ${k0}, ${k0 + 1}, ${k0 + 2}, …`,
    explanation:
      c === 0
        ? `Cube numbers: ${k0}³, ${k0 + 1}³, ${k0 + 2}³, …`
        : `Cube numbers ${c > 0 ? 'plus' : 'minus'} ${Math.abs(c)}: ${k0}³${cTxt}, ${k0 + 1}³${cTxt}, …`,
    terms,
    steps: gaps.map(signed),
    stepNotes: ks.slice(1).map((k) => `→ ${k}³${cTxt}`),
    traps: mergeTraps(surface(terms), custom),
  });
};

/** Traps for any "sum of previous terms" recurrence. */
function recurrenceTraps(terms: number[], extra: number, order: 2 | 3) {
  const out = surface(terms);
  for (let i = 2; i < terms.length; i++) {
    const p1 = terms[i - 1]!;
    const p2 = terms[i - 2]!;
    const t = out[i]!;
    t.push({ value: 2 * p1, kind: 'wrong-op', label: `Doubled the last term instead of adding the earlier ones.` });
    if (order === 2 && i >= 3) {
      t.push({
        value: p1 + p2 + terms[i - 3]! + extra,
        kind: 'wrong-op',
        label: 'Added the previous three terms instead of two.',
      });
    }
    if (order === 3) {
      t.push({ value: p1 + p2, kind: 'missed-layer', label: 'Added only the previous two terms — it is the previous three.' });
    }
  }
  return out;
}

// M5: Fibonacci-like (sum of the previous two)
export const fibLike: PatternGenerator = (rng, length) => {
  const a = rng.int(1, 10);
  const b = rng.int(1, 13);
  const terms = [a, b];
  while (terms.length < length) terms.push(terms[terms.length - 1]! + terms[terms.length - 2]!);
  return pattern('fib-like', 'medium', {
    formula: 'aₙ = aₙ₋₁ + aₙ₋₂',
    explanation: `Each term is the sum of the two before it (${n(terms[2]!)} = ${n(a)} + ${n(b)}, ${n(terms[3]!)} = ${n(b)} + ${n(terms[2]!)}, …).`,
    terms,
    steps: diffs(terms).map(signed),
    stepNotes: terms.slice(1).map((_, i) => (i === 0 ? '' : `${n(terms[i - 1]!)} + ${n(terms[i]!)}`)),
    traps: recurrenceTraps(terms, 0, 2),
  });
};

// M6: +k then ×m, alternating
export const addThenMul: PatternGenerator = (rng, length) => {
  const k = rng.int(1, 7);
  const m = rng.pick([2, 2, 3] as const);
  const start = rng.int(1, 10);
  const addFirst = rng.bool();
  const ops: Op[] = Array.from({ length }, (_, i) =>
    (i % 2 === 0) === addFirst ? { mul: 1, add: k } : { mul: m, add: 0 },
  );
  const terms = runOps(start, ops.slice(0, length - 1));
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    const prev = terms[i - 1]!;
    const op = ops[i - 1]!;
    if (op.mul !== 1) custom[i]!.push({ value: prev * (m + 1), kind: 'wrong-op', label: `Multiplied by ${m + 1} instead of ${m}.` });
    else custom[i]!.push({ value: prev + k + 1, kind: 'arithmetic-slip', label: `Added ${k + 1} instead of ${k}.` });
  }
  const [o1, o2] = addFirst ? [`+${k}`, `×${m}`] : [`×${m}`, `+${k}`];
  return pattern('add-then-mul', 'medium', {
    formula: `${o1}, ${o2}, ${o1}, ${o2}, …`,
    explanation: `Two operations take turns: ${o1}, then ${o2}.`,
    terms,
    steps: ops.slice(0, length - 1).map(opLabel),
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
  });
};

// M7: ×m then ±k every step
export const mulAddConst: PatternGenerator = (rng, length) => {
  const m = rng.pick([2, 2, 3] as const);
  const k = rng.pick([-3, -2, -1, 1, 2, 3, 4, 5] as const);
  const start = rng.int(k < 0 ? -k + 1 : 1, m === 3 ? 5 : 11);
  const op: Op = { mul: m, add: k };
  const ops = Array.from({ length }, () => op);
  const terms = runOps(start, ops.slice(0, length - 1));
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    custom[i]!.push({
      value: terms[i - 1]! * m - k,
      kind: 'wrong-offset',
      label: `Multiplied by ${m} but ${k > 0 ? 'subtracted' : 'added'} ${Math.abs(k)} — the sign is ${signed(k)}.`,
    });
  }
  return pattern('mul-add-const', 'medium', {
    formula: `aₙ₊₁ = ${m}·aₙ ${k > 0 ? '+' : '−'} ${Math.abs(k)}`,
    explanation: `Each term is the one before ×${m}, then ${signed(k)}.`,
    terms,
    steps: terms.slice(1).map(() => opLabel(op)),
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
  });
};

/** Traps shared by interleaved patterns: wrong lane, skipped lane step, adjacent-gap misread. */
export function laneTraps(
  terms: number[],
  laneCount: number,
  laneNext: (lane: number, prevInLane: number) => number,
  laneStepLabel: (lane: number) => string,
) {
  const out = surface(terms);
  for (let i = laneCount; i < terms.length; i++) {
    const lane = i % laneCount;
    const prevInLane = terms[i - laneCount]!;
    for (let other = 0; other < laneCount; other++) {
      if (other === lane) continue;
      out[i]!.push({
        value: laneNext(other, prevInLane),
        kind: 'wrong-lane',
        label: `Applied the other lane's rule (${laneStepLabel(other)}) — this position follows ${laneStepLabel(lane)}.`,
      });
    }
    out[i]!.push({
      value: laneNext(lane, laneNext(lane, prevInLane)),
      kind: 'step-ahead',
      label: `Applied the lane's rule twice (${laneStepLabel(lane)} twice).`,
    });
  }
  return out;
}

// M8: two interleaved arithmetic lanes
export const interleavedArith: PatternGenerator = (rng, length) => {
  const sa = rng.pick([2, 3, 4, 5, 6, 7, 8, 9] as const) * (rng.bool(0.25) ? -1 : 1);
  let sb = rng.pick([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const) * (rng.bool(0.4) ? -1 : 1);
  if (sb === sa) sb = sa + 3;
  const laneLen = Math.ceil(length / 2);
  const a0 = sa < 0 ? rng.int(-sa * laneLen + 2, 90) : rng.int(1, 41);
  const b0 = sb < 0 ? rng.int(-sb * laneLen + 2, 120) : rng.int(5, 81);
  const step = [sa, sb];
  const starts = [a0, b0];
  const terms = Array.from({ length }, (_, i) => starts[i % 2]! + step[i % 2]! * Math.floor(i / 2));
  const lbl = (l: number) => signed(step[l]!);
  return pattern('interleaved-arith', 'medium', {
    formula: `two lanes: odd positions ${lbl(0)}, even positions ${lbl(1)}`,
    explanation: `Two series are woven together. Positions 1, 3, 5, … go ${lbl(0)} each time; positions 2, 4, 6, … go ${lbl(1)}.`,
    terms,
    steps: terms.slice(1).map(() => ''),
    lanes: laneInfo(terms, 2, ['Positions 1, 3, 5, …', 'Positions 2, 4, 6, …'], (l) => lbl(l)),
    traps: laneTraps(terms, 2, (l, p) => p + step[l]!, lbl),
  });
};

export const MEDIUM_GENERATORS: PatternGenerator[] = [
  gapGrows,
  gapDoubles,
  squaresOffset,
  cubesOffset,
  fibLike,
  addThenMul,
  mulAddConst,
  interleavedArith,
];
