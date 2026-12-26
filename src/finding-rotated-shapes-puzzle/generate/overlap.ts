import { pointInPolygon, polygonBounds } from '@/rotation-puzzle/generate/geometry';
import type { Pt } from '../types';

/** Area centroid of a simple polygon. */
export function areaCentroid(v: Pt[]): Pt {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < v.length; i++) {
    const p = v[i]!;
    const q = v[(i + 1) % v.length]!;
    const c = p.x * q.y - q.x * p.y;
    a += c;
    cx += (p.x + q.x) * c;
    cy += (p.y + q.y) * c;
  }
  a /= 2;
  if (Math.abs(a) < 1e-9) return { x: 0, y: 0 };
  return { x: cx / (6 * a), y: cy / (6 * a) };
}

const CELL = 2.5;

type Raster = { R: number; W: number; bits: Uint8Array };

function rasterize(poly: Pt[], R: number): Raster {
  const W = Math.ceil((2 * R) / CELL);
  const bits = new Uint8Array(W * W);
  for (let j = 0; j < W; j++) {
    const y = -R + (j + 0.5) * CELL;
    for (let i = 0; i < W; i++) {
      const x = -R + (i + 0.5) * CELL;
      if (pointInPolygon({ x, y }, poly)) bits[j * W + i] = 1;
    }
  }
  return { R, W, bits };
}

function interiorPoints(r: Raster): Pt[] {
  const pts: Pt[] = [];
  for (let j = 0; j < r.W; j++) {
    for (let i = 0; i < r.W; i++) {
      if (r.bits[j * r.W + i]) pts.push({ x: -r.R + (i + 0.5) * CELL, y: -r.R + (j + 0.5) * CELL });
    }
  }
  return pts;
}

function centredOn(poly: Pt[]): Pt[] {
  const c = areaCentroid(poly);
  return poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
}

/**
 * Rotation-invariant area mismatch: the smallest fraction of `b`'s area that
 * falls outside `a` when `b` is turned to the best-fitting angle (both laid
 * on their area centroids). ~0 when `b` is a rotation of `a`; for a mirror
 * image it measures how much of the shape is visibly "on the wrong side".
 * Both outlines should have (about) the same area.
 */
export function areaMismatch(a: Pt[], b: Pt[], step = 2): number {
  const A = centredOn(a);
  const B = centredOn(b);
  const bbA = polygonBounds(A);
  const bbB = polygonBounds(B);
  const R =
    Math.max(-bbA.minX, bbA.maxX, -bbA.minY, bbA.maxY, -bbB.minX, bbB.maxX, -bbB.minY, bbB.maxY) + CELL;
  const ra = rasterize(A, R);
  const ptsB = interiorPoints(rasterize(B, R));
  if (ptsB.length === 0) return 1;
  const outsideAt = (deg: number, cap: number) => {
    const r = (deg * Math.PI) / 180;
    const c = Math.cos(r);
    const s = Math.sin(r);
    let out = 0;
    for (const p of ptsB) {
      const x = p.x * c - p.y * s;
      const y = p.x * s + p.y * c;
      const i = Math.floor((x + R) / CELL);
      const j = Math.floor((y + R) / CELL);
      if (i < 0 || j < 0 || i >= ra.W || j >= ra.W || !ra.bits[j * ra.W + i]) {
        out++;
        if (out >= cap) return out;
      }
    }
    return out;
  };
  let best = Infinity;
  let bestDeg = 0;
  for (let deg = 0; deg < 360; deg += step) {
    const o = outsideAt(deg, best);
    if (o < best) { best = o; bestDeg = deg; }
  }
  for (let deg = bestDeg - step; deg <= bestDeg + step; deg += 0.5) {
    const o = outsideAt(deg, best);
    if (o < best) best = o;
  }
  return best / ptsB.length;
}
