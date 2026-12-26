// Pure-TS ID buffer: ray-cast every pixel against the brick boxes.
//
// Ray casting is exact for axis-aligned boxes and needs no draw order, so it
// is the ground truth the generator gates use (visibility, labels,
// uniqueness) and that the SVG painter's order is tested against.

import type { Brick } from '../types';
import { placementBox, type Placement } from './geometry';
import { unproject, type Basis, type V3 } from './projection';

export type Box = { id: number; lo: V3; hi: V3 };

/** Pixel classes. 0–5 = brick face (+x, −x, +y, −y, +z, −z); 6 floor; 7 empty. */
export const CLASS_FLOOR = 6;
export const CLASS_EMPTY = 7;
export const FACE_CODES = ['+x', '-x', '+y', '-y', '+z', '-z'] as const;

export function boxOf(id: number, p: Placement): Box {
  const { lo, hi } = placementBox(p);
  return { id, lo, hi };
}

export const boxesOf = (bricks: ReadonlyArray<Pick<Brick, 'id' | 'origin' | 'axis'>>): Box[] =>
  bricks.map((b) => boxOf(b.id, b));

const EPS = 1e-9;

/**
 * Slab test of the ray P(t) = s + t·v against a box. Returns the parameter
 * interval inside the box and the axis that bounds it on the camera side.
 */
function slab(s: V3, v: V3, b: Box): { t0: number; t1: number; exitAxis: 0 | 1 | 2 } | null {
  let t0 = -Infinity;
  let t1 = Infinity;
  let exitAxis: 0 | 1 | 2 = 0;
  const S = [s.x, s.y, s.z];
  const D = [v.x, v.y, v.z];
  const L = [b.lo.x, b.lo.y, b.lo.z];
  const H = [b.hi.x, b.hi.y, b.hi.z];
  for (let k = 0; k < 3; k++) {
    const d = D[k]!;
    if (Math.abs(d) < EPS) {
      if (S[k]! <= L[k]! || S[k]! >= H[k]!) return null;
      continue;
    }
    let a = (L[k]! - S[k]!) / d;
    let c = (H[k]! - S[k]!) / d;
    if (a > c) [a, c] = [c, a];
    if (a > t0) t0 = a;
    if (c < t1) {
      t1 = c;
      exitAxis = k as 0 | 1 | 2;
    }
  }
  return t1 - t0 > 1e-7 ? { t0, t1, exitAxis } : null;
}

/** The visible face class where the ray meets a box on its camera side. */
function faceClass(axis: 0 | 1 | 2, v: V3): number {
  const d = axis === 0 ? v.x : axis === 1 ? v.y : v.z;
  return axis * 2 + (d > 0 ? 0 : 1);
}

export type Hit = { id: number; cls: number };

/** What the pixel at screen (X, Y) shows. id −1 = floor/empty. */
export function castPixel(boxes: ReadonlyArray<Box>, basis: Basis, X: number, Y: number, floor: FloorRect | null): Hit {
  const s = unproject(basis, X, Y);
  let best = -Infinity;
  let hit: Hit = { id: -1, cls: CLASS_EMPTY };
  for (const b of boxes) {
    const r = slab(s, basis.v, b);
    if (r && r.t1 > best) {
      best = r.t1;
      hit = { id: b.id, cls: faceClass(r.exitAxis, basis.v) };
    }
  }
  if (hit.id === -1 && floor && basis.v.z > EPS) {
    const t = -s.z / basis.v.z;
    const x = s.x + t * basis.v.x;
    const y = s.y + t * basis.v.y;
    if (x >= floor.x0 && x <= floor.x1 && y >= floor.y0 && y <= floor.y1) hit = { id: -1, cls: CLASS_FLOOR };
  }
  return hit;
}

export type FloorRect = { x0: number; y0: number; x1: number; y1: number };

export type IdBuffer = {
  w: number;
  h: number;
  /** Screen coords of pixel (0,0)'s top-left corner. */
  x0: number;
  y0: number;
  /** Pixels per screen unit. */
  px: number;
  /** Brick id per pixel (−1 = floor/empty). */
  id: Int16Array;
  /** Pixel class per pixel. */
  cls: Uint8Array;
};

export type ScreenRect = { minX: number; minY: number; maxX: number; maxY: number };

export function renderIdBuffer(
  boxes: ReadonlyArray<Box>,
  basis: Basis,
  rect: ScreenRect,
  px: number,
  floor: FloorRect | null,
): IdBuffer {
  const w = Math.ceil((rect.maxX - rect.minX) * px);
  const h = Math.ceil((rect.maxY - rect.minY) * px);
  const id = new Int16Array(w * h);
  const cls = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    const Y = rect.minY + (j + 0.5) / px;
    for (let i = 0; i < w; i++) {
      const hit = castPixel(boxes, basis, rect.minX + (i + 0.5) / px, Y, floor);
      id[j * w + i] = hit.id;
      cls[j * w + i] = hit.cls;
    }
  }
  return { w, h, x0: rect.minX, y0: rect.minY, px, id, cls };
}

/** Where a ray meets one box on its camera side, or null. */
export function hitBox(s: V3, v: V3, b: Box): { t: number; cls: number } | null {
  const r = slab(s, v, b);
  return r ? { t: r.t1, cls: faceClass(r.exitAxis, v) } : null;
}

/**
 * The nearest and second-nearest box per pixel. With it, the picture after
 * moving one brick needs one box test per pixel: the moved brick's new box
 * against whatever is nearest among the others.
 */
export type Top2Buffer = IdBuffer & {
  t: Float64Array;
  id2: Int16Array;
  cls2: Uint8Array;
  t2: Float64Array;
};

export function renderTop2Buffer(
  boxes: ReadonlyArray<Box>,
  basis: Basis,
  rect: ScreenRect,
  px: number,
  floor: FloorRect | null,
): Top2Buffer {
  const w = Math.ceil((rect.maxX - rect.minX) * px);
  const h = Math.ceil((rect.maxY - rect.minY) * px);
  const n = w * h;
  const id = new Int16Array(n);
  const cls = new Uint8Array(n);
  const t = new Float64Array(n);
  const id2 = new Int16Array(n);
  const cls2 = new Uint8Array(n);
  const t2 = new Float64Array(n);
  for (let j = 0; j < h; j++) {
    const Y = rect.minY + (j + 0.5) / px;
    for (let i = 0; i < w; i++) {
      const X = rect.minX + (i + 0.5) / px;
      const s = unproject(basis, X, Y);
      let t1 = -Infinity;
      let i1 = -1;
      let c1 = 0;
      let tt2 = -Infinity;
      let ii2 = -1;
      let c2 = 0;
      for (const b of boxes) {
        const hit = hitBox(s, basis.v, b);
        if (!hit) continue;
        if (hit.t > t1) {
          tt2 = t1;
          ii2 = i1;
          c2 = c1;
          t1 = hit.t;
          i1 = b.id;
          c1 = hit.cls;
        } else if (hit.t > tt2) {
          tt2 = hit.t;
          ii2 = b.id;
          c2 = hit.cls;
        }
      }
      // Nothing (else) on this ray: the floor or empty background shows.
      const ground = i1 < 0 || ii2 < 0 ? castPixel([], basis, X, Y, floor).cls : 0;
      const k = j * w + i;
      id[k] = i1;
      cls[k] = i1 < 0 ? ground : c1;
      t[k] = t1;
      id2[k] = ii2;
      cls2[k] = ii2 < 0 ? ground : c2;
      t2[k] = tt2;
    }
  }
  return { w, h, x0: rect.minX, y0: rect.minY, px, id, cls, t, id2, cls2, t2 };
}

/** Pixel key: which brick face (or floor/empty) a pixel shows. */
export const keyAt = (buf: IdBuffer, k: number): number => (buf.id[k]! + 2) * 8 + buf.cls[k]!;

/**
 * Is the point q (just outside a brick face) seen from the camera? True when
 * the ray q + t·v (t > 0) meets no other box.
 */
export function pointVisible(q: V3, v: V3, boxes: ReadonlyArray<Box>, ownId: number): boolean {
  for (const b of boxes) {
    if (b.id === ownId) continue;
    const r = slab(q, v, b);
    if (r && r.t1 > 1e-7 && r.t1 > r.t0) return false;
  }
  return true;
}

/**
 * Distance (in pixels) from each pixel to the nearest pixel showing something
 * else — the room a label centred there has inside its own face region.
 * Two-pass chamfer (1, √2), propagated only within a region.
 */
export function regionDistance(buf: IdBuffer): Float32Array {
  const { w, h } = buf;
  const d = new Float32Array(w * h);
  const key = new Int32Array(w * h);
  for (let k = 0; k < w * h; k++) key[k] = keyAt(buf, k);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const k = j * w + i;
      const kk = key[k]!;
      const edge =
        i === 0 || j === 0 || i === w - 1 || j === h - 1 ||
        key[k - 1] !== kk || key[k + 1] !== kk || key[k - w] !== kk || key[k + w] !== kk;
      d[k] = edge ? 0.5 : 1e9;
    }
  }
  const S2 = Math.SQRT2;
  const relax = (k: number, n: number, c: number) => {
    if (key[n] === key[k] && d[n]! + c < d[k]!) d[k] = d[n]! + c;
  };
  for (let j = 1; j < h; j++) {
    for (let i = 1; i < w - 1; i++) {
      const k = j * w + i;
      relax(k, k - 1, 1);
      relax(k, k - w, 1);
      relax(k, k - w - 1, S2);
      relax(k, k - w + 1, S2);
    }
  }
  for (let j = h - 2; j >= 0; j--) {
    for (let i = w - 2; i >= 1; i--) {
      const k = j * w + i;
      relax(k, k + 1, 1);
      relax(k, k + w, 1);
      relax(k, k + w + 1, S2);
      relax(k, k + w - 1, S2);
    }
  }
  return d;
}
