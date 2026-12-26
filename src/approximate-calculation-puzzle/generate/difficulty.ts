import type { Difficulty } from '../types';

/**
 * Per-level spec for Approximate Calculation. The skill is estimation
 * precision: how finely the solver must round. The option ladder's spacing is
 * a fixed share of the answer, so a coarse 1-significant-figure estimate is
 * enough on Easy but not on Expert. Input jitter shrinks with the spacing so the
 * rounding shortcut's error always stays under spacing ÷ 2.2 (the correct rung
 * is unambiguously the closest).
 *
 * | Level  | Operations                                   | Spacing (of answer) | Input jitter |
 * | Easy   | one operation                                | 20–25%              | ±1–3%        |
 * | Medium | two operations, or a percentage complement   | 10–15%              | ±0.8–2.5%    |
 * | Hard   | 2–3 operations + a unit conversion + traps   | 6–10%               | ±0.5–1.5%    |
 * | Expert | 3 operations, roundings that partly offset   | 4–6%                | ±0.3–1.2%    |
 */
export type ApproxLevelSpec = {
  spacing: [number, number]; // ladder step as a fraction of the correct value
  jitter: [number, number]; // |relative nudge| applied to each round input
};

export const APPROX_LEVEL_SPEC: Record<Difficulty, ApproxLevelSpec> = {
  easy: { spacing: [0.2, 0.25], jitter: [0.01, 0.03] },
  medium: { spacing: [0.1, 0.15], jitter: [0.008, 0.025] },
  hard: { spacing: [0.06, 0.1], jitter: [0.005, 0.015] },
  expert: { spacing: [0.04, 0.06], jitter: [0.003, 0.012] },
};

/** The shortcut's error must stay below spacing ÷ this. */
export const SHORTCUT_MARGIN = 2.2;

/** Traps must sit at least this many ladder steps from the correct value. */
export const TRAP_MIN_STEPS = 1.5;
