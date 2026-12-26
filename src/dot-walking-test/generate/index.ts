import type { Circle, Page } from '../types';
import { makeRng, type Rng } from './rng';

// Shared layout constants — one column's SVG coordinate space. DotColumn renders
// with this viewBox, and the generator places circles inside it.
export const LAYOUT = {
  VB_W: 100,
  VB_H: 320,
  /** Visible circle radius (viewBox units). */
  R: 6.5,
  /** Gap kept between a circle edge and its band edge / the column sides. */
  PAD: 1.5,
  /** Preferred touch radius (×R) when the dots are far enough apart. */
  HIT_SCALE: 1.7,
} as const;

/** Allowed circles per side. Above 20 the bands (320/n) get thinner than 2·(R+PAD) and dots would touch. */
export const MIN_CIRCLES = 3;
export const MAX_CIRCLES = 20;

export function clampCircleCount(n: number): number {
  return Math.max(MIN_CIRCLES, Math.min(MAX_CIRCLES, Math.floor(Number.isFinite(n) ? n : 15)));
}

/** Vertical jitter (±) inside a dot's band: at most 20 % of the band, never past the band edge. */
function yHalfJitterFor(n: number): number {
  const { VB_H, R, PAD } = LAYOUT;
  const band = VB_H / n;
  return Math.max(0, Math.min(band / 2 - R - PAD, band * 0.2));
}

/**
 * Smallest possible centre distance between two dots on one side for `n` dots.
 * Dots sit in separate horizontal bands, so neighbours are ≥ band − 2·jitter apart vertically.
 */
export function minCenterSpacing(n: number): number {
  const band = LAYOUT.VB_H / clampCircleCount(n);
  return band - 2 * yHalfJitterFor(clampCircleCount(n));
}

/**
 * Invisible touch radius around each dot: generous (1.7·R) but never more than half
 * the smallest centre spacing, so two dots' touch areas can never overlap and a tap
 * can't be "stolen" by the neighbour drawn on top.
 */
export function hitRadius(n: number): number {
  return Math.min(LAYOUT.R * LAYOUT.HIT_SCALE, minCenterSpacing(n) / 2);
}

/**
 * Build one side's trail: `n` circles, one per horizontal band, ascending
 * bottom → top (order 0 is the bottom-most). Bands never overlap, so `y`
 * strictly decreases as `order` increases and no two circles can collide
 * (center spacing ≥ 2·(R + PAD)). Horizontal jitter gives the winding look.
 */
function generateSide(n: number, rng: Rng): Circle[] {
  const { VB_W, VB_H, R, PAD } = LAYOUT;
  const band = VB_H / n;
  const yHalfJitter = yHalfJitterFor(n);
  const xMargin = R + PAD + 2;
  const circles: Circle[] = [];
  for (let order = 0; order < n; order++) {
    // order 0 → bottom band (largest y in SVG's top-down coords).
    const bandCenter = VB_H - (order + 0.5) * band;
    const y = bandCenter + rng.range(-yHalfJitter, yHalfJitter);
    const x = rng.range(xMargin, VB_W - xMargin);
    circles.push({ id: order, x, y, order });
  }
  return circles;
}

/**
 * Generate a full page: independent left/right trails with the same count but
 * different random layouts.
 */
export function generatePage(circlesPerSide: number, rng?: Rng): Page {
  const r = rng ?? makeRng((Date.now() * 2654435761) >>> 0);
  const n = clampCircleCount(circlesPerSide);
  // Draw right first, then left, from the same stream → distinct trails.
  const right = generateSide(n, r);
  const left = generateSide(n, r);
  return { right, left };
}
