import type { Rng } from './rng';

export function roundDec(n: number, places = 0): number {
  const f = Math.pow(10, places);
  return Math.round(n * f) / f;
}

export function round1(n: number): number {
  return roundDec(n, 1);
}

/**
 * Pick a value near `round`, nudged off it by a relative amount in
 * [minFrac, maxFrac] (either direction) so the solver has to round it back.
 * e.g. messyNear(rng, 15) → 14.8 / 15.3; messyNear(rng, 500) → 492 / 511.
 * Never lands exactly on `round`.
 */
export function messyNear(
  rng: Rng,
  round: number,
  opts?: { decimals?: 0 | 1 | 2; minFrac?: number; maxFrac?: number },
): number {
  const decimals = opts?.decimals ?? (round < 100 ? 1 : 0);
  const lo = opts?.minFrac ?? 0.004;
  const hi = opts?.maxFrac ?? 0.025;
  const frac = rng.range(lo, hi) * (rng.bool() ? 1 : -1);
  const f = Math.pow(10, decimals);
  let v = Math.round(round * (1 + frac) * f) / f;
  if (v === round) v = round + (frac >= 0 ? 1 / f : -1 / f);
  return v;
}

/** Format a number with thousands separators and fixed decimals. */
export function fmt(n: number, precision = 0): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

/** Format with up to `max` decimals, dropping trailing zeros (4.5, 4.75, 12). */
export function fmtLoose(n: number, max = 2): string {
  return n.toLocaleString('en-US', { maximumFractionDigits: max });
}
