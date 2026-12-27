// Small exact-ish polygon toolkit for the two-piece pool generator. Real
// pieces and most near-misses live on the integer lattice; rotations used by
// the tiling proof are floating point, so every comparison takes an explicit
// tolerance.

import type { Polygon, Pt } from '../types';
import { shapeDistanceAtLeast } from './congruence';

export const EPS = 1e-6;

export const sub = (a: Pt, b: Pt): Pt => ({ x: a.x - b.x, y: a.y - b.y });
export const add = (a: Pt, b: Pt): Pt => ({ x: a.x + b.x, y: a.y + b.y });
export const mul = (a: Pt, k: number): Pt => ({ x: a.x * k, y: a.y * k });
export const cross = (a: Pt, b: Pt) => a.x * b.y - a.y * b.x;
export const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
export const len = (a: Pt) => Math.hypot(a.x, a.y);
export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
export const samePt = (a: Pt, b: Pt, eps = EPS) => Math.abs(a.x - b.x) <= eps && Math.abs(a.y - b.y) <= eps;

/** Shoelace area, signed (positive = the orientation all our polygons use). */
export function signedArea(poly: Polygon): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

export const area = (poly: Polygon) => Math.abs(signedArea(poly));

/** Same polygon with positive signed area. */
export function orient(poly: Polygon): Polygon {
  return signedArea(poly) < 0 ? poly.slice().reverse() : poly.slice();
}

/** Drop repeated points and vertices where the boundary goes straight on. */
export function simplify(poly: Polygon, eps = EPS): Polygon {
  let pts = poly.filter((p, i) => !samePt(p, poly[(i + 1) % poly.length]!, eps));
  let changed = true;
  while (changed && pts.length > 3) {
    changed = false;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i - 1 + pts.length) % pts.length]!;
      const b = pts[i]!;
      const c = pts[(i + 1) % pts.length]!;
      const u = sub(b, a);
      const v = sub(c, b);
      if (Math.abs(cross(u, v)) <= eps * Math.max(1, len(u) * len(v)) && dot(u, v) > 0) {
        pts = pts.filter((_, j) => j !== i);
        changed = true;
        break;
      }
    }
  }
  return pts;
}

/** Interior angle at vertex i of a positively oriented polygon, degrees (0–360). */
export function interiorAngle(poly: Polygon, i: number): number {
  const n = poly.length;
  const a = poly[(i - 1 + n) % n]!;
  const b = poly[i]!;
  const c = poly[(i + 1) % n]!;
  const u = sub(a, b);
  const v = sub(c, b);
  // Turn from v to u measured counter-clockwise in a y-up sense = interior angle for positive orientation.
  let ang = (Math.atan2(cross(v, u), dot(v, u)) * 180) / Math.PI;
  if (ang < 0) ang += 360;
  return ang;
}

export function minInteriorAngle(poly: Polygon): number {
  const p = orient(poly);
  let m = Infinity;
  for (let i = 0; i < p.length; i++) m = Math.min(m, interiorAngle(p, i));
  return m;
}

export function minEdge(poly: Polygon): number {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) m = Math.min(m, dist(poly[i]!, poly[(i + 1) % poly.length]!));
  return m;
}

export function perimeter(poly: Polygon): number {
  let t = 0;
  for (let i = 0; i < poly.length; i++) t += dist(poly[i]!, poly[(i + 1) % poly.length]!);
  return t;
}

export function isConvex(poly: Polygon): boolean {
  const p = orient(poly);
  for (let i = 0; i < p.length; i++) {
    const a = p[(i - 1 + p.length) % p.length]!;
    const b = p[i]!;
    const c = p[(i + 1) % p.length]!;
    if (cross(sub(b, a), sub(c, b)) <= EPS) return false;
  }
  return true;
}

function segCrossProper(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross(sub(d, c), sub(a, c));
  const d2 = cross(sub(d, c), sub(b, c));
  const d3 = cross(sub(b, a), sub(c, a));
  const d4 = cross(sub(b, a), sub(d, a));
  return ((d1 > EPS && d2 < -EPS) || (d1 < -EPS && d2 > EPS)) && ((d3 > EPS && d4 < -EPS) || (d3 < -EPS && d4 > EPS));
}

/** Distance from p to segment ab. */
export function segDist(p: Pt, a: Pt, b: Pt): number {
  const ab = sub(b, a);
  const l2 = dot(ab, ab);
  let t = l2 > 0 ? dot(sub(p, a), ab) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return dist(p, add(a, mul(ab, t)));
}

/**
 * Simple polygon: no zero-length edges, no two non-adjacent edges touching or
 * crossing, and no vertex lying on a non-adjacent edge.
 */
export function isSimple(poly: Polygon): boolean {
  const n = poly.length;
  if (n < 3) return false;
  for (let i = 0; i < n; i++) if (dist(poly[i]!, poly[(i + 1) % n]!) < EPS) return false;
  for (let i = 0; i < n; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    for (let j = 0; j < n; j++) {
      if (j === i || j === (i + 1) % n || (j + 1) % n === i) continue;
      const c = poly[j]!;
      const d = poly[(j + 1) % n]!;
      if (segCrossProper(a, b, c, d)) return false;
      if (segDist(c, a, b) < 1e-4) return false;
    }
  }
  return Math.abs(signedArea(poly)) > EPS;
}

/** Strictly inside (false on the boundary) — even–odd ray casting. */
export function strictlyInside(p: Pt, poly: Polygon, eps = 1e-6): boolean {
  for (let i = 0; i < poly.length; i++) if (segDist(p, poly[i]!, poly[(i + 1) % poly.length]!) <= eps) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Distance from p to the polygon's boundary. */
export function boundaryDist(p: Pt, poly: Polygon): number {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) m = Math.min(m, segDist(p, poly[i]!, poly[(i + 1) % poly.length]!));
  return m;
}

export function bbox(poly: Polygon) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

export function vertexCentroid(poly: Polygon): Pt {
  let x = 0, y = 0;
  for (const p of poly) { x += p.x; y += p.y; }
  return { x: x / poly.length, y: y / poly.length };
}

export function areaCentroid(poly: Polygon): Pt {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const c = p.x * q.y - q.x * p.y;
    a += c;
    cx += (p.x + q.x) * c;
    cy += (p.y + q.y) * c;
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

/** Rotate p by `deg` about the origin, in the same sense as `rotatePoint` (geometry.ts). */
export function rot(p: Pt, deg: number): Pt {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Shortest lattice step along an integer vector. */
export function primitive(v: Pt): Pt {
  const g = gcd(v.x, v.y) || 1;
  return { x: v.x / g, y: v.y / g };
}

/**
 * Edge-length / turn signature: for each vertex, the length of the outgoing
 * edge and the signed turn into the next edge. Two simplified, positively
 * oriented polygons are congruent by rotation + translation iff one signature
 * is a cyclic shift of the other.
 */
export function signature(poly: Polygon): { l: number; t: number }[] {
  const p = orient(simplify(poly));
  const n = p.length;
  return p.map((a, i) => {
    const b = p[(i + 1) % n]!;
    const c = p[(i + 2) % n]!;
    const u = sub(b, a);
    const v = sub(c, b);
    return { l: len(u), t: Math.atan2(cross(u, v), dot(u, v)) };
  });
}

/** Rotation-only congruence (mirror images are different), within the given tolerances. */
export function congruent(a: Polygon, b: Polygon, lenTol = 1e-5, angTol = 1e-6): boolean {
  const sa = signature(a);
  const sb = signature(b);
  if (sa.length !== sb.length) return false;
  const n = sa.length;
  for (let s = 0; s < n; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const x = sa[i]!;
      const y = sb[(i + s) % n]!;
      if (Math.abs(x.l - y.l) > lenTol || Math.abs(x.t - y.t) > angTol) ok = false;
    }
    if (ok) return true;
  }
  return false;
}

/** Mirror image (x → c − x), kept positively oriented. */
export function mirrorX(poly: Polygon, c = 0): Polygon {
  return orient(poly.map((p) => ({ x: c - p.x, y: p.y })));
}

/**
 * "At least `thr` units apart to the eye": rotation-invariant boundary
 * Hausdorff distance (congruence.ts), evaluated at ×10 so its 5-unit boundary
 * sampling is fine enough for our 8–14-unit figures.
 */
export function visiblyApart(a: Polygon, b: Polygon, thr: number, allowMirror = false): boolean {
  const k = (p: Polygon) => p.map((q) => ({ x: q.x * 10, y: q.y * 10 }));
  return shapeDistanceAtLeast(k(a), k(b), thr * 10, { allowMirror });
}
