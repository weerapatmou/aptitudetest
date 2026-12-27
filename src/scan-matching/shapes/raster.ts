// The verification raster. Every tile is filled (even-odd) at pixel centres
// on an R×R grid over [−1, 1]². "Identical" means pixel-identical here, and
// every "differs by at least …" is the count of differing pixels, converted to
// px² as drawn on a phone tile.

import type { Pt } from '../types';
import { VIEW } from './geom';

/**
 * Raster side, px. Point sampling misplaces each long straight edge by up to
 * half a pixel, so the grid is fine (≈ 0.2 px on a phone tile per pixel) to
 * keep differing areas within a few px² of the exact value.
 */
export const R = 192;
const SPAN = 1;
const STEP = (2 * SPAN) / R;

/** Glyph box of a tile, px: desktop and phone. */
export const DESK_GLYPH_PX = 56;
export const PHONE_GLYPH_PX = 40;

/** Phone px per shape unit (the tile's SVG shows ±VIEW). */
export const PHONE_PX_PER_UNIT = PHONE_GLYPH_PX / (2 * VIEW);
/** Phone px² covered by one raster pixel. */
export const PHONE_PX2_PER_PIXEL = (PHONE_PX_PER_UNIT * STEP) ** 2;

/** Pixels (0/1, row-major) and the same bits packed 32 to a word for fast XOR counts. */
export type Raster = { px: Uint8Array; bits: Uint32Array };

function pack(px: Uint8Array): Uint32Array {
  const bits = new Uint32Array(Math.ceil(px.length / 32));
  for (let i = 0; i < px.length; i++) if (px[i]) bits[i >>> 5]! |= 1 << (i & 31);
  return bits;
}

function popcount(x: number): number {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24);
}

/** Scanline fill with the even-odd rule, sampled at pixel centres. */
export function rasterize(pts: readonly Pt[]): Raster {
  const out = new Uint8Array(R * R);
  const n = pts.length;
  const xs: number[] = [];
  for (let j = 0; j < R; j++) {
    const y = -SPAN + (j + 0.5) * STEP;
    xs.length = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i]!;
      const b = pts[(i + 1) % n]!;
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const i0 = Math.max(0, Math.ceil((xs[k]! + SPAN) / STEP - 0.5));
      const i1 = Math.min(R - 1, Math.ceil((xs[k + 1]! + SPAN) / STEP - 0.5) - 1);
      for (let i = i0; i <= i1; i++) out[j * R + i] = 1;
    }
  }
  return { px: out, bits: pack(out) };
}

/** Differing pixels. */
export function diffCount(a: Raster, b: Raster): number {
  let s = 0;
  const x = a.bits;
  const y = b.bits;
  for (let i = 0; i < x.length; i++) s += popcount((x[i]! ^ y[i]!) >>> 0);
  return s;
}

/** Differing area between two rasters, in px² on a phone tile. */
export function diffPx(a: Raster, b: Raster): number {
  return diffCount(a, b) * PHONE_PX2_PER_PIXEL;
}

/**
 * Differing area that is at least 5 raster px (≈ 1 px on a phone) thick:
 * differing pixels whose whole 5×5 neighbourhood differs too, in phone px².
 * A change that only shifts an edge by a hair scores 0 here, however long
 * the edge.
 */
export function coreDiffPx(a: Raster, b: Raster): number {
  // On the packed bits: each row is W words; bit i of a row = pixel i.
  const W = R / 32;
  let x = new Uint32Array(R * W);
  for (let k = 0; k < x.length; k++) x[k] = (a.bits[k]! ^ b.bits[k]!) >>> 0;
  // Horizontal erosion by 1, twice: a pixel stays if it and both side neighbours differ.
  for (let pass = 0; pass < 2; pass++) {
    const h = new Uint32Array(R * W);
    for (let j = 0; j < R; j++) {
      const o = j * W;
      for (let w = 0; w < W; w++) {
        const cur = x[o + w]!;
        const left = (cur << 1) | (w > 0 ? x[o + w - 1]! >>> 31 : 0); // bit i ← pixel i−1
        const right = (cur >>> 1) | (w < W - 1 ? x[o + w + 1]! << 31 : 0); // bit i ← pixel i+1
        h[o + w] = (cur & left & right) >>> 0;
      }
    }
    x = h;
  }
  // Vertical erosion by 2, and count.
  let s = 0;
  for (let j = 2; j < R - 2; j++)
    for (let w = 0; w < W; w++)
      s += popcount((x[(j - 2) * W + w]! & x[(j - 1) * W + w]! & x[j * W + w]! & x[(j + 1) * W + w]! & x[(j + 2) * W + w]!) >>> 0);
  return s * PHONE_PX2_PER_PIXEL;
}

export function inkCount(a: Raster): number {
  let s = 0;
  for (let i = 0; i < a.px.length; i++) s += a.px[i]!;
  return s;
}

/** Raster pixel (i, j) centre in shape units. */
export function pixelCentre(i: number, j: number): Pt {
  return [-SPAN + (i + 0.5) * STEP, -SPAN + (j + 0.5) * STEP];
}

/**
 * Where two shapes differ: a circle around the largest connected blob of
 * differing pixels (4-neighbour), in shape units. Used to ring the
 * difference in the review.
 */
export function diffRing(ra: Raster, rb: Raster): { cx: number; cy: number; r: number } | null {
  const a = ra.px;
  const b = rb.px;
  const seen = new Uint8Array(R * R);
  let best: number[] = [];
  for (let s = 0; s < R * R; s++) {
    if (seen[s] || a[s] === b[s]) continue;
    const blob: number[] = [];
    const stack = [s];
    seen[s] = 1;
    while (stack.length) {
      const p = stack.pop()!;
      blob.push(p);
      const i = p % R;
      const j = (p - i) / R;
      const nb = [i > 0 ? p - 1 : -1, i < R - 1 ? p + 1 : -1, j > 0 ? p - R : -1, j < R - 1 ? p + R : -1];
      for (const q of nb) if (q >= 0 && !seen[q] && a[q] !== b[q]) {
        seen[q] = 1;
        stack.push(q);
      }
    }
    if (blob.length > best.length) best = blob;
  }
  if (best.length === 0) return null;
  let sx = 0;
  let sy = 0;
  for (const p of best) {
    const [x, y] = pixelCentre(p % R, Math.floor(p / R));
    sx += x;
    sy += y;
  }
  const cx = sx / best.length;
  const cy = sy / best.length;
  let r = 0;
  for (const p of best) {
    const [x, y] = pixelCentre(p % R, Math.floor(p / R));
    r = Math.max(r, Math.hypot(x - cx, y - cy));
  }
  return { cx, cy, r: Math.max(0.2, r + 0.08) };
}
