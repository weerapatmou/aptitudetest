import type { Difficulty, PatternKind } from '../types';

/**
 * Per-level spec for Number Series. Difficulty rises along the skill being
 * tested — the number of rule layers the solver must hold at once — not along
 * raw magnitude or clutter.
 *
 * | Level  | Target p | Content                                                        | Max term |
 * | Easy   | ~85%     | one constant op (+, −, ×2/3/5, ÷2), alternating ±a/±b          | ≤200 (≤1000 for ×/÷) |
 * | Medium | ~65%     | one extra layer: growing / doubling gap, squares/cubes ±c,     | ≤1000    |
 * |        |          | Fibonacci-like, +k then ×m, ×m+k, two interleaved              |          |
 * | Hard   | ~45%     | two layers: mixed-type lanes, ×n chains, ×2 + growing addend,  | ≤5000    |
 * |        |          | gaps are squares/cubes/primes, (a+k)×m; 7 terms, blank at end  |          |
 * | Expert | ~30%     | three lanes, third differences, sum of previous two + k,      | ≤10000   |
 * |        |          | tribonacci, mixed-rule lanes, doubling 2nd differences; 8–9 terms |       |
 */
export type LevelSpec = {
  targetP: number; // intended share of test-takers answering correctly
  length: [number, number]; // [min, max] total terms (the blank counts as one)
  maxTerm: number; // largest |term| allowed
  maxTermMul?: number; // looser cap for pure ×/÷ series (Easy only)
  middleBlankP: number; // probability the blank is mid-series (if the kind allows)
};

export const LEVEL_SPEC: Record<Difficulty, LevelSpec> = {
  easy: { targetP: 0.85, length: [6, 6], maxTerm: 200, maxTermMul: 1000, middleBlankP: 0.3 },
  medium: { targetP: 0.65, length: [6, 7], maxTerm: 1000, middleBlankP: 0.3 },
  hard: { targetP: 0.45, length: [7, 7], maxTerm: 5000, middleBlankP: 0 },
  expert: { targetP: 0.3, length: [8, 9], maxTerm: 10000, middleBlankP: 0 },
};

/**
 * Kinds that need a longer run than the level default so the rule is
 * determined by the visible terms (each lane needs ≥ 3 visible members).
 */
export const LENGTH_OVERRIDE: Partial<Record<PatternKind, number>> = {
  'interleaved-arith': 8,
  'interleaved-mixed': 8,
  'interleaved-3': 10,
  'mixed-lanes': 9,
};

/** Closed-form kinds: each term must be recognised on its own, so keep them small. */
export const RECOGNITION_CAP: Partial<Record<PatternKind, number>> = {
  'squares-offset': 410, // up to 20²
  'cubes-offset': 1010, // up to 10³
};
