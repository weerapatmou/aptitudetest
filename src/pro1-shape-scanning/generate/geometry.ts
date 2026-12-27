// Exact 2D geometry for the scanning page: regular polygons, fitting the
// number inside a shape (a tiny LP solved by bisection + half-plane clipping),
// and clear distances between outlines and text boxes.

import { DIGIT_H, DIGIT_W, NUM_MARGIN } from '../difficulty';
import type { Box, Pt, ShapeKind } from '../types';

export const SIDES: Record<Exclude<ShapeKind, 'circle'>, number> = { triangle: 3, square: 4, pentagon: 5 };
/** Sides of the polygon that stands in for a circle in distance checks (circumscribed). */
export const CIRCLE_SIDES = 32;

const DEG = Math.PI / 180;

/** Vertex angles (deg) of a regular polygon: apex up at rot 0; a square is axis-aligned at rot 0. */
function vertexAngles(kind: ShapeKind, rot: number): number[] {
  const n = kind === 'circle' ? CIRCLE_SIDES : SIDES[kind];
  const base = kind === 'square' ? 45 : 0;
  return Array.from({ length: n }, (_, i) => rot + base - 90 + (i * 360) / n);
}

/** Outline points. For a circle: a 48-gon that contains the circle (for distances). */
export function shapePoly(kind: ShapeKind, cx: number, cy: number, r: number, rot: number): Pt[] {
  const rr = kind === 'circle' ? r / Math.cos(Math.PI / CIRCLE_SIDES) : r;
  return vertexAngles(kind, rot).map((a) => ({ x: cx + rr * Math.cos(a * DEG), y: cy + rr * Math.sin(a * DEG) }));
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

export function bounds(p: Pt[]): { x0: number; y0: number; x1: number; y1: number } {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const q of p) {
    x0 = Math.min(x0, q.x);
    y0 = Math.min(y0, q.y);
    x1 = Math.max(x1, q.x);
    y1 = Math.max(y1, q.y);
  }
  return { x0, y0, x1, y1 };
}

// ── distances ────────────────────────────────────────────────────────────────

function segPointDist(a: Pt, b: Pt, p: Pt): number {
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

/** Point in a convex or simple polygon (ray casting). */
export function pointInPoly(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Clear distance between two polygons (0 when they touch, overlap or nest). */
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

/** Gap between the bounding boxes (negative when they overlap) — a cheap lower bound for polyDist. */
export function bboxGap(A: Pt[], B: Pt[]): number {
  const a = bounds(A);
  const b = bounds(B);
  return Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
}

/** Distance from a box to the polygon *outline*, and whether the box is fully inside. */
export function boxInsideClearance(box: Box, poly: Pt[]): number {
  const corners = boxPoly(box);
  if (!corners.every((c) => pointInPoly(c, poly))) return -1;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    for (const c of corners) best = Math.min(best, segPointDist(a, b, c));
  }
  return best;
}

// ── fitting the number inside a shape ────────────────────────────────────────

/** Half-sizes of the 2-digit number box plus its clearance. */
export const NUM_HX = DIGIT_W; // two digits → width 2·DIGIT_W
export const NUM_HY = DIGIT_H / 2;

type HalfPlane = { nx: number; ny: number; c: number }; // nx·x + ny·y ≤ c

function clip(poly: Pt[], h: HalfPlane): Pt[] {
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

function centroid(poly: Pt[]): Pt {
  let a = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const k = p.x * q.y - q.x * p.y;
    a += k;
    x += (p.x + q.x) * k;
    y += (p.y + q.y) * k;
  }
  if (Math.abs(a) < 1e-9) {
    const n = poly.length || 1;
    return { x: poly.reduce((s, p) => s + p.x, 0) / n, y: poly.reduce((s, p) => s + p.y, 0) / n };
  }
  return { x: x / (3 * a), y: y / (3 * a) };
}

/** Feasible number-centre region for circumradius R (relative to the shape centre). */
function feasible(kind: Exclude<ShapeKind, 'circle'>, rot: number, R: number): Pt[] {
  const n = SIDES[kind];
  const ap = R * Math.cos(Math.PI / n);
  let region: Pt[] = [
    { x: -R, y: -R },
    { x: R, y: -R },
    { x: R, y: R },
    { x: -R, y: R },
  ];
  for (const a of vertexAngles(kind, rot)) {
    const m = (a + 180 / n) * DEG;
    const nx = Math.cos(m);
    const ny = Math.sin(m);
    const s = NUM_HX * Math.abs(nx) + NUM_HY * Math.abs(ny) + NUM_MARGIN;
    region = clip(region, { nx, ny, c: ap - s });
    if (region.length < 3) return [];
  }
  return region;
}

export type Fit = { r: number; ox: number; oy: number };
const fitCache = new Map<string, Fit>();

/**
 * Smallest circumradius at which a 2-digit number box (with clearance) fits
 * inside the shape, and where its centre goes (relative to the shape centre).
 * The offset is the centroid of the feasible region at r, so the number sits
 * in the roomiest spot (low in an upright triangle, centred in a square).
 * Scaling r and the offset by λ ≥ 1 keeps the fit.
 */
export function fitNumber(kind: ShapeKind, rotDeg: number): Fit {
  // A regular n-gon repeats every 360/n degrees.
  const period = kind === 'circle' ? 360 : 360 / SIDES[kind];
  const rot = ((rotDeg % period) + period) % period;
  const key = `${kind}:${rot}`;
  const hit = fitCache.get(key);
  if (hit) return hit;
  let fit: Fit;
  if (kind === 'circle') fit = { r: Math.hypot(NUM_HX, NUM_HY) + NUM_MARGIN + 0.5, ox: 0, oy: 0 };
  else {
    let lo = 0;
    let hi = 80;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (feasible(kind, rot, mid).length >= 3) hi = mid;
      else lo = mid;
    }
    const r = hi + 0.5;
    const c = centroid(feasible(kind, rot, r));
    fit = { r, ox: c.x, oy: c.y };
  }
  fitCache.set(key, fit);
  return fit;
}

/** SVG path for a shape (a true circle for circles). */
export function shapePath(kind: ShapeKind, cx: number, cy: number, r: number, rot: number): string {
  if (kind === 'circle')
    return `M${(cx - r).toFixed(2)} ${cy.toFixed(2)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0Z`;
  const pts = shapePoly(kind, cx, cy, r, rot);
  return `M${pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L')}Z`;
}

export function rotationalOrder(kind: ShapeKind): number {
  return kind === 'circle' ? Infinity : SIDES[kind];
}
