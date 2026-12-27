// The verification raster: every glyph is sampled at pixel centres on a
// fixed grid, in painter's order. "Identical" means pixel-identical here, and
// every distractor's change is measured here in pixels.

import { GRID, type Glyph } from '../types';
import { insideLocal, localMap, primBox, prims } from './shapes';

/** Raster pixels per glyph unit. */
export const RES = 6;
/** Raster side, px. */
export const N = GRID * RES;
/** Raster px per square unit. */
export const PX_PER_U2 = RES * RES;

export type Raster = Uint8Array;

/** A pixel window [i0, j0, i1, j1], inclusive. */
export type Win = [number, number, number, number];

export const FULL: Win = [0, 0, N - 1, N - 1];

/** The pixels covering a box in glyph units, padded by `pad` px. */
export function winOf(b: readonly [number, number, number, number], pad = 1): Win {
  return [
    Math.max(0, Math.floor(b[0] * RES) - pad),
    Math.max(0, Math.floor(b[1] * RES) - pad),
    Math.min(N - 1, Math.ceil(b[2] * RES) + pad),
    Math.min(N - 1, Math.ceil(b[3] * RES) + pad),
  ];
}

export function unionWin(a: Win, b: Win): Win {
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
}

/**
 * Sample a glyph. With a window, only the pixels inside it are painted (the
 * rest stay 0): used to re-draw just the place a one-element change touches.
 */
export function rasterize(g: Glyph, win: Win = FULL): Raster {
  if (g.mirror && win !== FULL) throw new Error('rasterize: no window on a mirrored glyph');
  const out = new Uint8Array(N * N);
  for (const e of g.els) {
    const v = e.ink ? 1 : 0;
    for (const p of prims(e)) {
      const b = primBox(p);
      const m = localMap(p);
      const i0 = Math.max(win[0], Math.floor(b[0] * RES) - 1);
      const i1 = Math.min(win[2], Math.ceil(b[2] * RES) + 1);
      const j0 = Math.max(win[1], Math.floor(b[1] * RES) - 1);
      const j1 = Math.min(win[3], Math.ceil(b[3] * RES) + 1);
      for (let j = j0; j <= j1; j++) {
        const dy = (j + 0.5) / RES - p.cy;
        for (let i = i0; i <= i1; i++) {
          const dx = (i + 0.5) / RES - p.cx;
          if (insideLocal(p, m.a * dx + m.b * dy, m.c * dx + m.d * dy)) out[j * N + (g.mirror ? N - 1 - i : i)] = v;
        }
      }
    }
  }
  return out;
}

/** `base` with the window replaced by the same window of `part`. */
export function patch(base: Raster, part: Raster, win: Win): Raster {
  const out = base.slice();
  for (let j = win[1]; j <= win[3]; j++) for (let i = win[0]; i <= win[2]; i++) out[j * N + i] = part[j * N + i]!;
  return out;
}

/** Differing pixels inside a window. */
export function diffCountWin(a: Raster, b: Raster, win: Win): number {
  let s = 0;
  for (let j = win[1]; j <= win[3]; j++) for (let i = win[0]; i <= win[2]; i++) if (a[j * N + i] !== b[j * N + i]) s++;
  return s;
}

export function inkOf(r: Raster): number {
  let s = 0;
  for (let i = 0; i < r.length; i++) s += r[i]!;
  return s;
}

/** Mask of pixels that differ. */
export function diffMask(a: Raster, b: Raster): Raster {
  const out = new Uint8Array(a.length);
  for (let i = 0; i < a.length; i++) out[i] = a[i] !== b[i] ? 1 : 0;
  return out;
}

export function diffCount(a: Raster, b: Raster): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) s++;
  return s;
}

export function sameRaster(a: Raster, b: Raster): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}

/** Left–right mirror of a raster. */
export function mirrorRaster(r: Raster): Raster {
  const out = new Uint8Array(r.length);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) out[j * N + i] = r[j * N + (N - 1 - i)]!;
  return out;
}

/** A window grown by `k` px on every side (clamped to the raster). */
export function grow(w: Win, k: number): Win {
  return [Math.max(0, w[0] - k), Math.max(0, w[1] - k), Math.min(N - 1, w[2] + k), Math.min(N - 1, w[3] + k)];
}

/**
 * Square-window erode (min) or dilate (max) of radius k, separable, computed
 * for the pixels of `win` only. `inv` reads the raster complemented (paper
 * instead of ink); `outside` is the value beyond the raster's edge.
 */
function morph(r: Raster, k: number, max: boolean, win: Win, inv: boolean, outside: number): Raster {
  if (k === 1) return morph1(r, max, win, inv, outside);
  const tmp = new Uint8Array(r.length);
  const out = new Uint8Array(r.length);
  const want = max ? 1 : 0;
  const j0 = Math.max(0, win[1] - k);
  const j1 = Math.min(N - 1, win[3] + k);
  const flip = inv ? 1 : 0;
  for (let j = j0; j <= j1; j++) {
    const row = j * N;
    for (let i = win[0]; i <= win[2]; i++) {
      let v = 1 - want;
      for (let d = -k; d <= k; d++) {
        const ii = i + d;
        const s = ii < 0 || ii >= N ? outside : r[row + ii]! ^ flip;
        if (s === want) {
          v = want;
          break;
        }
      }
      tmp[row + i] = v;
    }
  }
  for (let j = win[1]; j <= win[3]; j++)
    for (let i = win[0]; i <= win[2]; i++) {
      let v = 1 - want;
      for (let d = -k; d <= k; d++) {
        const jj = j + d;
        const s = jj < 0 || jj >= N ? outside : tmp[jj * N + i]!;
        if (s === want) {
          v = want;
          break;
        }
      }
      out[j * N + i] = v;
    }
  return out;
}

// Scratch buffers for morph1: one pair for erosion, one for dilation. Only
// the pixels of the window (and the rows/columns around it that the next
// pass reads) are ever written or read, so they are never cleared. A result
// is valid until the next call of the same operation.
const SCRATCH = [new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N), new Uint8Array(N * N)];

/** `morph` for k = 1 (3 × 3), unrolled, on scratch buffers: the hot path of every readability gate. */
function morph1(r: Raster, max: boolean, win: Win, inv: boolean, outside: number): Raster {
  const tmp = SCRATCH[max ? 2 : 0]!;
  const out = SCRATCH[max ? 3 : 1]!;
  const flip = inv ? 1 : 0;
  const j0 = Math.max(0, win[1] - 1);
  const j1 = Math.min(N - 1, win[3] + 1);
  for (let j = j0; j <= j1; j++) {
    const row = j * N;
    for (let i = win[0]; i <= win[2]; i++) {
      const a = i > 0 ? r[row + i - 1]! ^ flip : outside;
      const b = r[row + i]! ^ flip;
      const c = i < N - 1 ? r[row + i + 1]! ^ flip : outside;
      tmp[row + i] = max ? a | b | c : a & b & c;
    }
  }
  for (let j = win[1]; j <= win[3]; j++) {
    const row = j * N;
    for (let i = win[0]; i <= win[2]; i++) {
      const a = j > 0 ? tmp[row - N + i]! : outside;
      const b = tmp[row + i]!;
      const c = j < N - 1 ? tmp[row + N + i]! : outside;
      out[row + i] = max ? a | b | c : a & b & c;
    }
  }
  return out;
}

/** Pixels inside `win` that survive a morphological opening (they are at least 2k + 1 px thick). */
export function openedCount(r: Raster, k: number, win: Win = FULL): number {
  const o = morph(morph(r, k, false, grow(win, k), false, 0), k, true, win, false, 0);
  let s = 0;
  for (let j = win[1]; j <= win[3]; j++) for (let i = win[0]; i <= win[2]; i++) s += o[j * N + i]!;
  return s;
}

/**
 * Pixels inside `win` that belong to a feature thinner than (2k + 1) px: of
 * the ink, or with `paper` of the white (the canvas beyond the edge counts as
 * white, so only gaps between parts are thin). A pixel's status depends only
 * on its (2k)-neighbourhood, so a local change can be re-counted locally.
 */
export function thinCount(r: Raster, k: number, win: Win = FULL, paper = false): number {
  return countIn(thinMap(r, k, win, paper), win);
}

/** 1 where a pixel of `win` belongs to a thin feature (see `thinCount`); 0 elsewhere. */
export function thinMap(r: Raster, k: number, win: Win = FULL, paper = false): Raster {
  const outside = paper ? 1 : 0;
  const o = morph(morph(r, k, false, grow(win, k), paper, outside), k, true, win, false, outside);
  const flip = paper ? 1 : 0;
  const out = new Uint8Array(r.length);
  for (let j = win[1]; j <= win[3]; j++)
    for (let i = win[0]; i <= win[2]; i++) {
      const p = j * N + i;
      if (r[p]! ^ flip && !o[p]) out[p] = 1;
    }
  return out;
}

/** Set pixels inside a window. */
export function countIn(r: Raster, win: Win): number {
  let s = 0;
  for (let j = win[1]; j <= win[3]; j++) for (let i = win[0]; i <= win[2]; i++) s += r[j * N + i]!;
  return s;
}

/** Bounding box of the set pixels, in glyph units, or null when empty. */
export function maskBox(r: Raster): [number, number, number, number] | null {
  let x0 = N;
  let y0 = N;
  let x1 = -1;
  let y1 = -1;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++)
      if (r[j * N + i]) {
        if (i < x0) x0 = i;
        if (i > x1) x1 = i;
        if (j < y0) y0 = j;
        if (j > y1) y1 = j;
      }
  if (x1 < 0) return null;
  return [x0 / RES, y0 / RES, (x1 + 1) / RES, (y1 + 1) / RES];
}

/** 4-connected components of the set pixels. */
export function components(r: Raster): number {
  const seen = new Uint8Array(r.length);
  const stack = new Int32Array(r.length);
  let count = 0;
  for (let s = 0; s < r.length; s++) {
    if (!r[s] || seen[s]) continue;
    count++;
    seen[s] = 1;
    let top = 0;
    stack[top++] = s;
    while (top > 0) {
      const p = stack[--top]!;
      const i = p % N;
      if (i > 0 && r[p - 1] && !seen[p - 1]) {
        seen[p - 1] = 1;
        stack[top++] = p - 1;
      }
      if (i < N - 1 && r[p + 1] && !seen[p + 1]) {
        seen[p + 1] = 1;
        stack[top++] = p + 1;
      }
      if (p >= N && r[p - N] && !seen[p - N]) {
        seen[p - N] = 1;
        stack[top++] = p - N;
      }
      if (p + N < r.length && r[p + N] && !seen[p + N]) {
        seen[p + N] = 1;
        stack[top++] = p + N;
      }
    }
  }
  return count;
}

/** White regions fully enclosed by ink (holes in the topological sense). */
export function enclosedHoles(r: Raster): number {
  const paper = new Uint8Array(r.length);
  for (let i = 0; i < r.length; i++) paper[i] = r[i] ? 0 : 1;
  // Paper connected to the border is the outside; count the rest.
  const total = components(paper);
  return Math.max(0, total - 1);
}
