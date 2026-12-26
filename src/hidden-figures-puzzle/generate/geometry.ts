import type { Pt, Segment } from '../types';

export const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
export const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
export const mul = (a: Pt, f: number): Pt => [a[0] * f, a[1] * f];
export const dot = (a: Pt, b: Pt): number => a[0] * b[0] + a[1] * b[1];
export const crossV = (a: Pt, b: Pt): number => a[0] * b[1] - a[1] * b[0];
export const len = (a: Pt): number => Math.hypot(a[0], a[1]);
export const dist = (a: Pt, b: Pt): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const unit = (a: Pt): Pt => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};

export const seg = (a: Pt, b: Pt): Segment => ({ x1: a[0], y1: a[1], x2: b[0], y2: b[1] });
export const segA = (s: Segment): Pt => [s.x1, s.y1];
export const segB = (s: Segment): Pt => [s.x2, s.y2];
export const segLen = (s: Segment): number => Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
export const segDir = (s: Segment): Pt => unit([s.x2 - s.x1, s.y2 - s.y1]);

export function polyEdges(pts: Pt[]): Segment[] {
  return pts.map((p, i) => seg(p, pts[(i + 1) % pts.length]!));
}

export function translate(pts: Pt[], t: Pt): Pt[] {
  return pts.map((p) => add(p, t));
}

export function bbox(pts: Pt[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

export function polygonArea(pts: Pt[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) a += crossV(pts[i]!, pts[(i + 1) % pts.length]!);
  return a / 2;
}

/** Sine of the angle between two directions, ignoring sense (0 = parallel). */
export function sinBetween(u: Pt, v: Pt): number {
  return Math.abs(crossV(unit(u), unit(v)));
}

/**
 * Clip the infinite line p + t·d to a convex polygon (Cyrus–Beck).
 * Returns the chord inside the polygon, or null when the line misses it.
 */
export function clipLineToConvex(p: Pt, d: Pt, poly: Pt[]): [Pt, Pt] | null {
  const orient = Math.sign(polygonArea(poly)) || 1;
  let t0 = -Infinity;
  let t1 = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const e = sub(b, a);
    // Outward normal for the polygon's winding.
    const n: Pt = orient > 0 ? [e[1], -e[0]] : [-e[1], e[0]];
    const num = dot(n, sub(p, a));
    const den = dot(n, d);
    if (Math.abs(den) < 1e-12) {
      if (num > 1e-9) return null;
      continue;
    }
    const t = -num / den;
    if (den > 0) t1 = Math.min(t1, t);
    else t0 = Math.max(t0, t);
  }
  if (!(t0 < t1 - 1e-6) || !Number.isFinite(t0) || !Number.isFinite(t1)) return null;
  return [add(p, mul(d, t0)), add(p, mul(d, t1))];
}

/** Point inside a convex polygon with at least `margin` clearance from every edge. */
export function insideConvex(pt: Pt, poly: Pt[], margin = 0): boolean {
  const orient = Math.sign(polygonArea(poly)) || 1;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const e = sub(b, a);
    const n = unit(orient > 0 ? [e[1], -e[0]] : [-e[1], e[0]]);
    if (dot(n, sub(pt, a)) > -margin + 1e-9) return false;
  }
  return true;
}

/**
 * Intersection of two segments (endpoints included, small tolerance).
 * Returns null for parallel / collinear pairs.
 */
export function segIntersection(s: Segment, t: Segment, eps = 1e-6): Pt | null {
  const p = segA(s);
  const r = sub(segB(s), p);
  const q = segA(t);
  const v = sub(segB(t), q);
  const den = crossV(r, v);
  if (Math.abs(den) < 1e-9 * len(r) * len(v)) return null;
  const qp = sub(q, p);
  const a = crossV(qp, v) / den;
  const b = crossV(qp, r) / den;
  const ea = eps / (len(r) || 1);
  const eb = eps / (len(v) || 1);
  if (a < -ea || a > 1 + ea || b < -eb || b > 1 + eb) return null;
  return add(p, mul(r, a));
}

/** Distance from point to the infinite line through segment s. */
export function lineDistance(pt: Pt, s: Segment): number {
  const a = segA(s);
  const d = segDir(s);
  return Math.abs(crossV(d, sub(pt, a)));
}

/** Same infinite line (direction and offset within tolerances). */
export function collinear(s: Segment, t: Segment, tol = 0.5): boolean {
  if (sinBetween(segDir(s), segDir(t)) > 0.01) return false;
  return lineDistance(segA(t), s) < tol && lineDistance(segB(t), s) < tol;
}
