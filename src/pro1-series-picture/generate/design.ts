// Option design by attribute bisection, for an item with two answers.
//
// Each bisected attribute ("coordinate") has 2 or 3 levels: the values of
// frame 6 and frame 7, and a third wrong value (usually frame 8's). The six
// options are six distinct level vectors such that
//   - both answers and the "frame 8" trap are present;
//   - on every coordinate each level is used equally often (2/2/2 or 3/3),
//     so no answer value is the most common one or the odd one out;
//   - no answer is uniquely the most or least "central" option (shares the
//     most / fewest values with the others);
//   - as many distractors as possible break exactly one rule (Hamming
//     distance 1 from an answer).
// With three 3-level coordinates the last goal cannot be met for all three
// distractors (parity: the 6s, 7s and trap values cannot each fill their
// columns), so the best designs have one distractor that breaks two rules.

import type { Rng } from '@/rotation-puzzle/generate/rng';

export type CoordSpec = {
  /** Number of levels (2 or 3). */
  levels: number;
  /** Level index of frame 6, frame 7 and the trap (frame 8). */
  a6: number;
  a7: number;
  trap: number;
};

export type Design = {
  /** Six level vectors; [0] is frame 6, [1] frame 7. */
  vectors: number[][];
  /** Index (in `vectors`) of the trap vector, or −1. */
  trapIndex: number;
  /** Distractors at distance ≥ 2 from both answers (trap excluded). */
  cost: number;
};

function product(sizes: number[]): number[][] {
  let out: number[][] = [[]];
  for (const n of sizes) {
    const next: number[][] = [];
    for (const v of out) for (let l = 0; l < n; l++) next.push([...v, l]);
    out = next;
  }
  return out;
}

const key = (v: number[]) => v.join('');
const dist = (a: number[], b: number[]) => a.reduce((s, x, i) => s + (x === b[i] ? 0 : 1), 0);

function combos<T>(arr: T[], k: number): T[][] {
  const out: T[][] = [];
  const pick = (start: number, acc: T[]) => {
    if (acc.length === k) {
      out.push(acc.slice());
      return;
    }
    for (let i = start; i < arr.length; i++) {
      acc.push(arr[i]!);
      pick(i + 1, acc);
      acc.pop();
    }
  };
  pick(0, []);
  return out;
}

export function balanced(vectors: number[][], coords: CoordSpec[]): boolean {
  return coords.every((c, j) => {
    const counts = Array(c.levels).fill(0) as number[];
    for (const v of vectors) counts[v[j]!]!++;
    return counts.every((n) => n === vectors.length / c.levels);
  });
}

/** Shared values with every other option. */
export function centrality(vectors: number[][]): number[] {
  return vectors.map((v, i) => vectors.reduce((s, w, k) => (k === i ? s : s + v.length - dist(v, w)), 0));
}

function centralOk(vectors: number[][]): boolean {
  const c = centrality(vectors);
  const ans = [c[0]!, c[1]!];
  const rest = c.slice(2);
  return Math.max(...rest) >= Math.max(...ans) && Math.min(...rest) <= Math.min(...ans);
}

const cache = new Map<string, Design[]>();

/** Every best design for these coordinates (cached by shape). */
export function bestDesigns(coords: CoordSpec[]): Design[] {
  const ck = coords.map((c) => `${c.levels}${c.a6}${c.a7}${c.trap}`).join('|');
  const hit = cache.get(ck);
  if (hit) return hit;
  for (const c of coords) if (6 % c.levels !== 0) throw new Error('levels must divide 6');
  const A6 = coords.map((c) => c.a6);
  const A7 = coords.map((c) => c.a7);
  const T = coords.map((c) => c.trap);
  if (key(A6) === key(A7)) throw new Error('answers must differ');
  const fixed = [A6, A7];
  const hasTrap = key(T) !== key(A6) && key(T) !== key(A7);
  if (hasTrap) fixed.push(T);
  const used = new Set(fixed.map(key));
  const pool = product(coords.map((c) => c.levels)).filter((v) => !used.has(key(v)));
  let best: Design[] = [];
  let bestCost = Infinity;
  for (const extra of combos(pool, 6 - fixed.length)) {
    const vectors = [...fixed, ...extra];
    if (!balanced(vectors, coords) || !centralOk(vectors)) continue;
    const cost = extra.filter((v) => Math.min(dist(v, A6), dist(v, A7)) >= 2).length;
    if (cost < bestCost) {
      bestCost = cost;
      best = [];
    }
    if (cost === bestCost) best.push({ vectors, trapIndex: hasTrap ? 2 : -1, cost });
  }
  cache.set(ck, best);
  return best;
}

export function pickDesign(coords: CoordSpec[], rng: Rng): Design | null {
  const all = bestDesigns(coords);
  return all.length ? rng.pick(all) : null;
}
