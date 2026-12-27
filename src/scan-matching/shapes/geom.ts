// From a ShapeSpec to the final outline polygon, plus the geometry gates:
// simple polygon (no self-crossing) and no slivers (non-adjacent edges stay
// apart).

import type { Cut, Notch, Pt, ShapeSpec } from '../types';
import { family } from './families';

/** Half-extent the final shape fits in (shape units). The tile view is ±VIEW. */
export const FIT = 0.95;
export const VIEW = 1.1;

export function signedArea(pts: readonly Pt[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i]!;
    const b = pts[(i + 1) % pts.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}

export function basePolygon(spec: Pick<ShapeSpec, 'fam' | 'p'>): Pt[] {
  return family(spec.fam).build(spec.p);
}

export function edgeLength(pts: readonly Pt[], e: number): number {
  const a = pts[e]!;
  const b = pts[(e + 1) % pts.length]!;
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

/** Notch margin from the edge's ends, shape units. */
export const NOTCH_MARGIN = 0.16;

/** Can this edge take a notch of width w? */
export function notchFits(pts: readonly Pt[], e: number, w: number, at: number): boolean {
  const L = edgeLength(pts, e);
  const s = at * L;
  return s - w / 2 >= NOTCH_MARGIN && s + w / 2 <= L - NOTCH_MARGIN;
}

/** Is vertex v convex (the interior angle < 180°)? */
export function isConvex(pts: readonly Pt[], v: number): boolean {
  const n = pts.length;
  const a = pts[(v - 1 + n) % n]!;
  const b = pts[v]!;
  const c = pts[(v + 1) % n]!;
  const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  return Math.sign(cross) === Math.sign(signedArea(pts)) && Math.abs(cross) > 1e-9;
}

/** Can vertex v lose a corner of leg c? */
export function cutFits(pts: readonly Pt[], v: number, c: number): boolean {
  const n = pts.length;
  return isConvex(pts, v) && c <= 0.45 * edgeLength(pts, (v - 1 + n) % n) && c <= 0.45 * edgeLength(pts, v);
}

/** The base polygon with its notch and cut corner applied (before mirror / turn). */
export function featured(base: readonly Pt[], notch: Notch | null, cut: Cut | null): Pt[] {
  const n = base.length;
  const inwardSign = signedArea(base) > 0 ? 1 : -1;
  const out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const v = base[i]!;
    if (cut && cut.v === i) {
      const prev = base[(i - 1 + n) % n]!;
      const next = base[(i + 1) % n]!;
      const lp = Math.hypot(prev[0] - v[0], prev[1] - v[1]);
      const ln = Math.hypot(next[0] - v[0], next[1] - v[1]);
      out.push([v[0] + ((prev[0] - v[0]) / lp) * cut.c, v[1] + ((prev[1] - v[1]) / lp) * cut.c]);
      out.push([v[0] + ((next[0] - v[0]) / ln) * cut.c, v[1] + ((next[1] - v[1]) / ln) * cut.c]);
    } else out.push(v);
    if (notch && notch.edge === i) {
      const b = base[(i + 1) % n]!;
      const L = Math.hypot(b[0] - v[0], b[1] - v[1]);
      const ux = (b[0] - v[0]) / L;
      const uy = (b[1] - v[1]) / L;
      // Left normal (−uy, ux) points inside when the polygon's signed area is positive.
      const nx = -uy * inwardSign;
      const ny = ux * inwardSign;
      const s0 = notch.at * L - notch.w / 2;
      const s1 = notch.at * L + notch.w / 2;
      out.push([v[0] + ux * s0, v[1] + uy * s0]);
      out.push([v[0] + ux * s0 + nx * notch.d, v[1] + uy * s0 + ny * notch.d]);
      out.push([v[0] + ux * s1 + nx * notch.d, v[1] + uy * s1 + ny * notch.d]);
      out.push([v[0] + ux * s1, v[1] + uy * s1]);
    }
  }
  return out;
}

/** Mirror (x → −x) then turn clockwise on screen by rot × 45°. */
function orient(pts: readonly Pt[], rot: number, mir: boolean): Pt[] {
  const a = ((((rot % 8) + 8) % 8) * Math.PI) / 4;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return pts.map(([x0, y]) => {
    const x = mir ? -x0 : x0;
    return [x * c - y * s, x * s + y * c] as Pt;
  });
}

function bbox(pts: readonly Pt[]): [number, number, number, number] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of pts) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return [x0, y0, x1, y1];
}

const snap = (v: number) => Math.round(v * 1e9) / 1e9;

/**
 * The final outline. It is centred on the BASE polygon's box (so a notch or
 * a cut corner does not shift the shape) and scaled down only if the turned
 * base would not fit in ±FIT. A mirror or a 90° turn keeps the same scale,
 * so those lures are exact mirror images / turns of their twins.
 */
export function shapePolygon(spec: ShapeSpec): Pt[] {
  const base = basePolygon(spec);
  const ob = orient(base, spec.rot, spec.mir);
  const [x0, y0, x1, y1] = bbox(ob);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const m = Math.max((x1 - x0) / 2, (y1 - y0) / 2);
  const k = m > FIT ? FIT / m : 1;
  const full = orient(featured(base, spec.notch, spec.cut), spec.rot, spec.mir);
  return full.map(([x, y]) => [snap((x - cx) * k), snap((y - cy) * k)] as Pt);
}

function segDist(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (segCross(a, b, c, d)) return 0;
  return Math.min(ptSeg(a, c, d), ptSeg(b, c, d), ptSeg(c, a, b), ptSeg(d, a, b));
}

function ptSeg(p: Pt, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L2 = dx * dx + dy * dy;
  const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}

function orient3(a: Pt, b: Pt, c: Pt): number {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function segCross(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = orient3(c, d, a);
  const d2 = orient3(c, d, b);
  const d3 = orient3(a, b, c);
  const d4 = orient3(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/**
 * The smallest distance between two edges that share no vertex; 0 if any
 * two cross. A simple, sliver-free outline keeps this ≥ MIN_GAP.
 */
export function minEdgeGap(pts: readonly Pt[]): number {
  const n = pts.length;
  let best = Infinity;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const g = segDist(pts[i]!, pts[(i + 1) % n]!, pts[j]!, pts[(j + 1) % n]!);
      if (g < best) best = g;
    }
  }
  return best;
}

/** Non-adjacent edges stay this far apart (shape units ≈ 1.8 px on a phone tile). */
export const MIN_GAP = 0.1;

/** The outline is simple, without slivers, and inside ±FIT. */
export function shapeOk(spec: ShapeSpec): boolean {
  const pts = shapePolygon(spec);
  if (pts.some(([x, y]) => !Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > FIT + 1e-6 || Math.abs(y) > FIT + 1e-6)) return false;
  return minEdgeGap(pts) >= MIN_GAP;
}

/** SVG `points` attribute. */
export function pointsAttr(pts: readonly Pt[]): string {
  return pts.map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`).join(' ');
}
