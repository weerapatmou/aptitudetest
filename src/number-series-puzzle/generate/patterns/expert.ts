// Expert — three layers: three lanes, third differences, recurrences with an
// extra term, mixed-rule lanes. 8–9 terms (10 for three lanes), blank at the end.
import {
  type Op,
  type PatternGenerator,
  diffs,
  emptyTraps,
  laneInfo,
  mergeTraps,
  n,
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

type LaneRule = { label: string; next: (p: number) => number; start: number };

// X1: three interleaved lanes, each with its own rule type
export const interleaved3: PatternGenerator = (rng, length) => {
  const laneLen = Math.ceil(length / 3);
  const up = rng.pick([2, 3, 4, 5, 6, 7, 8, 9] as const);
  const down = rng.pick([2, 3, 4, 5, 6, 7] as const);
  const m = 2;
  const pool: LaneRule[] = [
    { label: `+${up}`, next: (p) => p + up, start: rng.int(1, 30) },
    { label: `−${down}`, next: (p) => p - down, start: rng.int(down * laneLen + 2, 80) },
    { label: `×${m}`, next: (p) => p * m, start: rng.int(1, 10) },
  ];
  const rules = rng.shuffle(pool);
  const cur = rules.map((r) => r.start);
  const terms: number[] = [];
  for (let i = 0; i < length; i++) {
    const l = i % 3;
    terms.push(cur[l]!);
    cur[l] = rules[l]!.next(cur[l]!);
  }
  const lbl = (l: number) => rules[l]!.label;
  const traps = laneTraps(terms, 3, (l, p) => rules[l]!.next(p), lbl);
  for (let i = 4; i < length; i++) {
    // Misread as two lanes: continue the pattern of the term two places back.
    const two = terms[i - 2]!;
    traps[i]!.push({
      value: two + (two - terms[i - 4]!),
      kind: 'wrong-lane',
      label: 'Read it as two lanes (every other term) — there are three.',
    });
  }
  return pattern('interleaved-3', 'expert', {
    formula: `three lanes: ${lbl(0)} | ${lbl(1)} | ${lbl(2)}`,
    explanation: `Three series take turns. Positions 1, 4, 7, … go ${lbl(0)}; positions 2, 5, 8, … go ${lbl(1)}; positions 3, 6, 9, … go ${lbl(2)}.`,
    terms,
    steps: terms.slice(1).map(() => ''),
    lanes: laneInfo(
      terms,
      3,
      ['Positions 1, 4, 7, …', 'Positions 2, 5, 8, …', 'Positions 3, 6, 9, …'],
      (l) => lbl(l),
    ),
    traps,
    blank: 'last',
  });
};

// X2: constant third difference
export const thirdDiff: PatternGenerator = (rng, length) => {
  const start = rng.int(1, 21);
  const g0 = rng.int(1, 7);
  const h0 = rng.int(1, 6);
  const c = rng.int(1, 4);
  const gaps: number[] = [];
  let g = g0;
  let h = h0;
  for (let i = 0; i < length; i++) {
    gaps.push(g);
    g += h;
    h += c;
  }
  const ops: Op[] = gaps.map((x) => ({ mul: 1, add: x }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const d1 = diffs(terms);
  const d2 = diffs(d1);
  return pattern('third-diff', 'expert', {
    formula: `gaps ${d1.slice(0, 3).map(signed).join(', ')}, …; their changes ${d2.slice(0, 3).map(signed).join(', ')}, … grow by ${c}`,
    explanation: `The gaps grow, and the amount they grow by itself goes up by ${c} each time (third difference = ${c}).`,
    terms,
    steps: d1.map(signed),
    layer2: { label: `gap change (+${c} each)`, steps: d2.map(signed) },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms)),
    blank: 'last',
  });
};

/** Traps for an "add the previous terms" recurrence. */
function sumTraps(terms: number[], order: 2 | 3, k: number) {
  const out = surface(terms);
  for (let i = order; i < terms.length; i++) {
    const p1 = terms[i - 1]!;
    const p2 = terms[i - 2]!;
    const t = out[i]!;
    t.push({ value: 2 * p1 + k, kind: 'wrong-op', label: 'Doubled the last term instead of adding the earlier ones.' });
    if (order === 2) {
      if (k !== 0) {
        t.push({ value: p1 + p2, kind: 'missed-layer', label: `Added the previous two but forgot the ${signed(k)}.` });
        t.push({ value: p1 + p2 - k, kind: 'wrong-offset', label: `Added the previous two but used ${signed(-k)} instead of ${signed(k)}.` });
        t.push({ value: p1 + p2 + 2 * k, kind: 'wrong-offset', label: `Applied the ${signed(k)} twice.` });
      }
    } else {
      t.push({ value: p1 + p2, kind: 'missed-layer', label: 'Added only the previous two terms — it is the previous three.' });
      if (i >= 4) {
        t.push({ value: p1 + p2 + terms[i - 3]! + terms[i - 4]!, kind: 'wrong-op', label: 'Added the previous four terms instead of three.' });
      }
    }
  }
  return out;
}

// X3: sum of the previous two, plus k
export const fibPlusK: PatternGenerator = (rng, length) => {
  const a = rng.int(1, 9);
  const b = rng.int(1, 11);
  const k = rng.pick([-2, -1, 1, 2, 3] as const);
  const terms = [a, b];
  while (terms.length < length) terms.push(terms[terms.length - 1]! + terms[terms.length - 2]! + k);
  const kTxt = `${k > 0 ? '+' : '−'} ${Math.abs(k)}`;
  return pattern('fib-plus-k', 'expert', {
    formula: `aₙ = aₙ₋₁ + aₙ₋₂ ${kTxt}`,
    explanation: `Each term is the sum of the two before it, ${k > 0 ? 'plus' : 'minus'} ${Math.abs(k)} (${n(terms[2]!)} = ${n(a)} + ${n(b)} ${kTxt}).`,
    terms,
    steps: diffs(terms).map(signed),
    stepNotes: terms.slice(1).map((_, i) => (i === 0 ? '' : `${n(terms[i - 1]!)} + ${n(terms[i]!)} ${kTxt}`)),
    traps: sumTraps(terms, 2, k),
    blank: 'last',
  });
};

// X4: tribonacci-like (sum of the previous three)
export const tribonacci: PatternGenerator = (rng, length) => {
  const s = [rng.int(1, 5), rng.int(1, 6), rng.int(2, 8)];
  const terms = [...s];
  while (terms.length < length) {
    const L = terms.length;
    terms.push(terms[L - 1]! + terms[L - 2]! + terms[L - 3]!);
  }
  return pattern('tribonacci', 'expert', {
    formula: 'aₙ = aₙ₋₁ + aₙ₋₂ + aₙ₋₃',
    explanation: `Each term is the sum of the three before it (${n(terms[3]!)} = ${n(s[0]!)} + ${n(s[1]!)} + ${n(s[2]!)}).`,
    terms,
    steps: diffs(terms).map(signed),
    stepNotes: terms.slice(1).map((_, i) =>
      i < 2 ? '' : `${n(terms[i - 2]!)} + ${n(terms[i - 1]!)} + ${n(terms[i]!)}`,
    ),
    traps: sumTraps(terms, 3, 0),
    blank: 'last',
  });
};

// X5: two lanes, each with a two-layer rule
export const mixedLanes: PatternGenerator = (rng, length) => {
  // Lane A (positions 1, 3, 5, …): gap grows by d. Lane B: ×2 or ×3 or ×2+1.
  const g0 = rng.int(1, 6);
  const d = rng.int(1, 4);
  const aStart = rng.int(1, 20);
  const bKind = rng.pick(['×2', '×3', '×2+1', '×2−1'] as const);
  const bStart = bKind === '×3' ? rng.int(1, 4) : rng.int(2, 9);
  const bNext = (p: number) =>
    bKind === '×2' ? p * 2 : bKind === '×3' ? p * 3 : bKind === '×2+1' ? p * 2 + 1 : p * 2 - 1;
  const swap = rng.bool();
  const laneA = swap ? 1 : 0;
  const aTerms: number[] = [aStart];
  const bTerms: number[] = [bStart];
  const laneLen = Math.ceil(length / 2);
  for (let j = 1; j < laneLen; j++) {
    aTerms.push(aTerms[j - 1]! + g0 + (j - 1) * d);
    bTerms.push(bNext(bTerms[j - 1]!));
  }
  const terms = Array.from({ length }, (_, i) => {
    const l = i % 2;
    const j = Math.floor(i / 2);
    return l === laneA ? aTerms[j]! : bTerms[j]!;
  });
  const lanes = laneInfo(
    terms,
    2,
    ['Positions 1, 3, 5, …', 'Positions 2, 4, 6, …'],
    (l, _j, from, to) => (l === laneA ? signed(to - from) : bKind),
  );
  const aLabel = `gaps ${signed(g0)}, ${signed(g0 + d)}, ${signed(g0 + 2 * d)}, …`;
  const lbl = (l: number) => (l === laneA ? aLabel : bKind);
  const traps = surface(terms);
  for (let i = 2; i < length; i++) {
    const l = i % 2;
    const j = Math.floor(i / 2);
    const p = terms[i - 2]!;
    const t = traps[i]!;
    if (l === laneA) {
      const gap = g0 + (j - 1) * d;
      t.push({ value: p + gap - d, kind: 'kept-step', label: `Kept the lane's last gap (${signed(gap - d)}) — it grows by ${d}.` });
      t.push({ value: p + gap + d, kind: 'step-ahead', label: `Grew the lane's gap twice (${signed(gap + d)}).` });
      t.push({ value: bNext(p), kind: 'wrong-lane', label: `Applied the other lane's rule (${bKind}).` });
    } else {
      t.push({ value: p * (bKind === '×3' ? 2 : 3), kind: 'wrong-op', label: `Used ×${bKind === '×3' ? 2 : 3} in the ${bKind} lane.` });
      if (bKind.length > 2) t.push({ value: p * 2, kind: 'missed-layer', label: `Doubled but forgot the ${bKind.slice(2)}.` });
      t.push({ value: p + (p - terms[i - 4 >= 0 ? i - 4 : i - 2]!), kind: 'wrong-lane', label: 'Continued the lane with a constant gap.' });
    }
  }
  return pattern('mixed-lanes', 'expert', {
    formula: `two lanes: ${lbl(0)} | ${lbl(1)}`,
    explanation: `Two series are woven together. One lane adds a gap that grows by ${d} (${aLabel}); the other goes ${bKind} each time.`,
    terms,
    steps: terms.slice(1).map(() => ''),
    lanes,
    traps,
    blank: 'last',
  });
};

// X6: the second difference doubles
export const secondDiffDoubles: PatternGenerator = (rng, length) => {
  const start = rng.int(1, 21);
  const g0 = rng.int(1, 6);
  const h0 = rng.int(1, 4);
  const gaps: number[] = [];
  let g = g0;
  let h = h0;
  for (let i = 0; i < length; i++) {
    gaps.push(g);
    g += h;
    h *= 2;
  }
  const ops: Op[] = gaps.map((x) => ({ mul: 1, add: x }));
  const terms = runOps(start, ops.slice(0, length - 1));
  const d1 = diffs(terms);
  const d2 = diffs(d1);
  const custom = emptyTraps(length);
  for (let i = 1; i < length; i++) {
    if (i >= 2) {
      custom[i]!.push({
        value: terms[i - 1]! + 2 * gaps[i - 2]!,
        kind: 'wrong-op',
        label: 'Doubled the gap itself — it is the change in the gap that doubles.',
      });
    }
  }
  return pattern('second-diff-doubles', 'expert', {
    formula: `gaps ${d1.slice(0, 3).map(signed).join(', ')}, …; their changes ${d2.slice(0, 3).map(signed).join(', ')}, … double`,
    explanation: 'The gaps grow, and the amount they grow by doubles each time.',
    terms,
    steps: d1.map(signed),
    layer2: { label: 'gap change (×2 each)', steps: d2.map(signed) },
    traps: mergeTraps(stepTraps(terms, ops), surface(terms), custom),
    blank: 'last',
  });
};

export const EXPERT_GENERATORS: PatternGenerator[] = [
  interleaved3,
  thirdDiff,
  fibPlusK,
  tribonacci,
  mixedLanes,
  secondDiffDoubles,
];
