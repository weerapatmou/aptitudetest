// Exact 2D helpers for convex outlines and upright label boxes. Every polygon
// here is convex; the generator and the verifier share these functions so the
// geometry that is checked is the geometry that is drawn.

import type { Box, Pt } from '../types';

export type BBox = { x0: number; y0: number; x1: number; y1: number };

export function bboxOf(p: Pt[]): BBox {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const q of p) {
    if (q.x < x0) x0 = q.x;
    if (q.y < y0) y0 = q.y;
    if (q.x > x1) x1 = q.x;
    if (q.y > y1) y1 = q.y;
  }
  return { x0, y0, x1, y1 };
}

/** Gap between two boxes (negative when they overlap). */
export function bboxGap(a: BBox, b: BBox): number {
  return Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
}

export function boxPoly(b: Box): Pt[] {
  const x0 = b.cx - b.w / 2;
  const x1 = b.cx + b.w / 2;
  const y0 = b.cy - b.h / 2;
  const y1 = b.cy + b.h / 2;
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

/** Signed area (positive for clockwise on screen, i.e. counter-clockwise in y-up maths). */
export function signedArea(p: Pt[]): number {
  let a = 0;
  for (let i = 0; i < p.length; i++) {
    const u = p[i]!;
    const v = p[(i + 1) % p.length]!;
    a += u.x * v.y - v.x * u.y;
  }
  return a / 2;
}

export const area = (p: Pt[]) => Math.abs(signedArea(p));

/** The polygon with positive signed area (a fixed winding for half-plane maths). */
export function orient(p: Pt[]): Pt[] {
  return signedArea(p) < 0 ? p.slice().reverse() : p;
}

export function centroid(p: Pt[]): Pt {
  let a = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < p.length; i++) {
    const u = p[i]!;
    const v = p[(i + 1) % p.length]!;
    const k = u.x * v.y - v.x * u.y;
    a += k;
    x += (u.x + v.x) * k;
    y += (u.y + v.y) * k;
  }
  if (Math.abs(a) < 1e-9) {
    const n = p.length || 1;
    return { x: p.reduce((s, q) => s + q.x, 0) / n, y: p.reduce((s, q) => s + q.y, 0) / n };
  }
  return { x: x / (3 * a), y: y / (3 * a) };
}

/** Point strictly inside a simple polygon (ray casting). */
export function pointInPoly(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function segPointDist(a: Pt, b: Pt, p: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y);
}

const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

function segsIntersect(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** Distance from a point to a polygon's outline. */
export function outlineDist(p: Pt, poly: Pt[]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) best = Math.min(best, segPointDist(poly[i]!, poly[(i + 1) % poly.length]!, p));
  return best;
}

/** Clear distance between two polygons as regions (0 when they touch, cross or nest). */
export function polyDist(A: Pt[], B: Pt[]): number {
  if (pointInPoly(A[0]!, B) || pointInPoly(B[0]!, A)) return 0;
  let best = Infinity;
  for (let i = 0; i < A.length; i++) {
    const a = A[i]!;
    const b = A[(i + 1) % A.length]!;
    for (let j = 0; j < B.length; j++) {
      const c = B[j]!;
      const d = B[(j + 1) % B.length]!;
      if (segsIntersect(a, b, c, d)) return 0;
      best = Math.min(best, segPointDist(a, b, c), segPointDist(c, d, a));
    }
  }
  return best;
}

/** Clearance of a box inside a polygon: min distance from its corners to the outline, or −1 if a corner is outside. */
export function boxInsideClearance(box: Box, poly: Pt[]): number {
  const corners = boxPoly(box);
  if (!corners.every((c) => pointInPoly(c, poly))) return -1;
  // For a convex polygon the box's distance to the outline is reached at a corner.
  return Math.min(...corners.map((c) => outlineDist(c, poly)));
}

// ── half-planes and convex clipping ──────────────────────────────────────────

/** nx·x + ny·y ≤ c */
export type HalfPlane = { nx: number; ny: number; c: number };

export function clipHalfPlane(poly: Pt[], h: HalfPlane): Pt[] {
  const out: Pt[] = [];
  const f = (p: Pt) => h.nx * p.x + h.ny * p.y - h.c;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const fa = f(a);
    const fb = f(b);
    if (fa <= 0) out.push(a);
    if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) {
      const t = fa / (fa - fb);
      out.push({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
    }
  }
  return out;
}

/** The half-planes of a convex polygon (interior side), whatever its winding. */
export function halfPlanes(poly: Pt[]): HalfPlane[] {
  const p = orient(poly);
  const out: HalfPlane[] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const len = Math.hypot(ex, ey);
    if (len < 1e-12) continue;
    // Positive signed area in screen coords (y down) → interior is on the right of a→b … use the outward normal (ey, −ex).
    const nx = ey / len;
    const ny = -ex / len;
    out.push({ nx, ny, c: nx * a.x + ny * a.y });
  }
  return out;
}

/** Intersection of two convex polygons. */
export function clipConvex(subject: Pt[], clipper: Pt[]): Pt[] {
  let out = subject;
  for (const h of halfPlanes(clipper)) {
    out = clipHalfPlane(out, h);
    if (out.length < 3) return [];
  }
  return out;
}

/** Points along the outline, about `step` apart (closed). */
export function outlineSamples(poly: Pt[], step: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * (k + 0.5)) / n, y: a.y + ((b.y - a.y) * (k + 0.5)) / n });
  }
  return out;
}
