// Distances between outlines, labels and points, exact for circles (a circle
// is a true circle here, not its polygon) and for convex polygons.

import type { Box, Pt, ShapeKind } from '../types';
import { boxPoly, outlineDist, pointInPoly, polyDist } from './geom';

export type Outline = { kind: ShapeKind; cx: number; cy: number; s: number; poly: Pt[] };

const isCircle = (o: Outline) => o.kind === 'circle';

/** Strictly inside the outline. */
export function inside(p: Pt, o: Outline): boolean {
  if (isCircle(o)) return Math.hypot(p.x - o.cx, p.y - o.cy) < o.s;
  return pointInPoly(p, o.poly);
}

/** Distance from a point to the outline (the drawn line). */
export function lineDist(p: Pt, o: Outline): number {
  if (isCircle(o)) return Math.abs(Math.hypot(p.x - o.cx, p.y - o.cy) - o.s);
  return outlineDist(p, o.poly);
}

/** Distance from a point to the closed region (0 inside). */
function regionPointDist(p: Pt, o: Outline): number {
  return inside(p, o) ? 0 : lineDist(p, o);
}

/** Clear distance between a box and an outline's closed region (0 when the box touches, crosses or lies inside it). */
export function boxRegionDist(b: Box, o: Outline): number {
  if (isCircle(o)) {
    const dx = Math.max(Math.abs(o.cx - b.cx) - b.w / 2, 0);
    const dy = Math.max(Math.abs(o.cy - b.cy) - b.h / 2, 0);
    return Math.max(0, Math.hypot(dx, dy) - o.s);
  }
  return polyDist(boxPoly(b), o.poly);
}

/** Clearance of a box inside an outline (min distance from the box to the line), or −1 if any part is outside. */
export function boxInside(b: Box, o: Outline): number {
  const corners = boxPoly(b);
  if (isCircle(o)) {
    const far = Math.max(...corners.map((c) => Math.hypot(c.x - o.cx, c.y - o.cy)));
    return far < o.s ? o.s - far : -1;
  }
  if (!corners.every((c) => pointInPoly(c, o.poly))) return -1;
  return Math.min(...corners.map((c) => outlineDist(c, o.poly)));
}

/** Clear distance between two outlines' regions (0 when they overlap or nest). */
export function regionDist(a: Outline, b: Outline): number {
  if (isCircle(a) && isCircle(b)) return Math.max(0, Math.hypot(a.cx - b.cx, a.cy - b.cy) - a.s - b.s);
  if (isCircle(a)) return Math.max(0, regionPointDist({ x: a.cx, y: a.cy }, b) - a.s);
  if (isCircle(b)) return Math.max(0, regionPointDist({ x: b.cx, y: b.cy }, a) - b.s);
  return polyDist(a.poly, b.poly);
}

/** The corners of an outline (none for a circle). */
export const cornersOf = (o: Outline): Pt[] => (isCircle(o) ? [] : o.poly);

/** Clear distance between two upright boxes (0 when they touch or overlap). */
export function boxBoxDist(a: Box, b: Box): number {
  const dx = Math.max(Math.abs(a.cx - b.cx) - (a.w + b.w) / 2, 0);
  const dy = Math.max(Math.abs(a.cy - b.cy) - (a.h + b.h) / 2, 0);
  return Math.hypot(dx, dy);
}
