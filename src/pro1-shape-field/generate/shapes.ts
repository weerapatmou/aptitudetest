// The 7 outline kinds, and fitting the upright label inside each at any tilt.

import { LABEL_H, LABEL_W, OWN_MARGIN } from '../difficulty';
import type { Box, Pt, ShapeKind } from '../types';
import { centroid, clipHalfPlane, halfPlanes } from './geom';

const DEG = Math.PI / 180;
/** Sides of the polygon that stands for a circle in area / distance maths (inscribed; error < 0.2 % of r). */
export const CIRCLE_SIDES = 64;

const regular = (n: number, startDeg: number): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = (startDeg + (i * 360) / n) * DEG;
    return { x: Math.cos(a), y: Math.sin(a) };
  });

/** Rhombus half-diagonals: wide 1.6 : 1, so its angles are 64° / 116° — never mistaken for a square. */
export const DIAMOND_RATIO = 1.6;
/** Isosceles trapezoid: top half-width, bottom half-width, half-height. */
export const TRAP = { top: 0.55, bottom: 1, half: 0.62 } as const;

/** Unit outlines (y down, apex up). The shape's centre is the origin. */
const UNIT: Record<Exclude<ShapeKind, 'circle'>, Pt[]> = {
  square: [
    { x: -1, y: -1 },
    { x: 1, y: -1 },
    { x: 1, y: 1 },
    { x: -1, y: 1 },
  ],
  // Centroid at the origin (circumradius 1).
  triangle: regular(3, -90),
  pentagon: regular(5, -90),
  // Flat top and bottom.
  hexagon: regular(6, 0),
  diamond: [
    { x: 0, y: -1 },
    { x: DIAMOND_RATIO, y: 0 },
    { x: 0, y: 1 },
    { x: -DIAMOND_RATIO, y: 0 },
  ],
  trapezoid: [
    { x: -TRAP.top, y: -TRAP.half },
    { x: TRAP.top, y: -TRAP.half },
    { x: TRAP.bottom, y: TRAP.half },
    { x: -TRAP.bottom, y: TRAP.half },
  ],
};
const UNIT_CIRCLE = regular(CIRCLE_SIDES, 0);

/** Rotational period of a kind's outline, degrees. */
export function period(kind: ShapeKind): number {
  switch (kind) {
    case 'circle':
      return 360;
    case 'square':
      return 90;
    case 'triangle':
      return 120;
    case 'pentagon':
      return 72;
    case 'hexagon':
      return 60;
    case 'diamond':
      return 180;
    case 'trapezoid':
      return 360;
  }
}

/** Number of corners (0 for a circle). */
export const CORNERS: Record<ShapeKind, number> = { square: 4, circle: 0, triangle: 3, pentagon: 5, hexagon: 6, diamond: 4, trapezoid: 4 };

export function shapePoly(kind: ShapeKind, cx: number, cy: number, s: number, rotDeg: number): Pt[] {
  const unit = kind === 'circle' ? UNIT_CIRCLE : UNIT[kind];
  const c = Math.cos(rotDeg * DEG);
  const n = Math.sin(rotDeg * DEG);
  return unit.map((p) => ({ x: cx + s * (p.x * c - p.y * n), y: cy + s * (p.x * n + p.y * c) }));
}

/** SVG path of an outline (a true circle for circles). */
export function shapePath(kind: ShapeKind, cx: number, cy: number, s: number, rot: number): string {
  if (kind === 'circle')
    return `M${(cx - s).toFixed(2)} ${cy.toFixed(2)}a${s.toFixed(2)} ${s.toFixed(2)} 0 1 0 ${(2 * s).toFixed(2)} 0a${s.toFixed(2)} ${s.toFixed(2)} 0 1 0 ${(-2 * s).toFixed(2)} 0Z`;
  const pts = shapePoly(kind, cx, cy, s, rot);
  return `M${pts.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L')}Z`;
}

// ── fitting the label ────────────────────────────────────────────────────────

const HX = LABEL_W / 2;
const HY = LABEL_H / 2;

/** Region of label centres (relative to the shape centre) that keep the label box OWN_MARGIN inside the outline. */
export function labelRegion(kind: ShapeKind, rot: number, s: number): Pt[] {
  if (kind === 'circle') {
    // Box corners within s − margin of the centre: a small rounded region; its centre is the origin.
    const k = s - OWN_MARGIN - Math.hypot(HX, HY);
    if (k < 0) return [];
    return [
      { x: -k / 2, y: -k / 2 },
      { x: k / 2, y: -k / 2 },
      { x: k / 2, y: k / 2 },
      { x: -k / 2, y: k / 2 },
    ];
  }
  const poly = shapePoly(kind, 0, 0, s, rot);
  let region: Pt[] = [
    { x: -s * 2, y: -s * 2 },
    { x: s * 2, y: -s * 2 },
    { x: s * 2, y: s * 2 },
    { x: -s * 2, y: s * 2 },
  ];
  for (const h of halfPlanes(poly)) {
    const k = HX * Math.abs(h.nx) + HY * Math.abs(h.ny) + OWN_MARGIN;
    region = clipHalfPlane(region, { nx: h.nx, ny: h.ny, c: h.c - k });
    if (region.length < 3) return [];
  }
  return region;
}

type Fit = { s: number; ox: number; oy: number };
const fitCache = new Map<string, Fit>();

/**
 * Smallest scale at which the label fits (rotations are whole degrees), and
 * the label centre there: the centroid of the feasible region. At any larger
 * scale λ·s the offset λ·(ox, oy) still fits (each edge moves out by λ while
 * the label's need grows by less), so the label stays centred and inside.
 */
export function fit(kind: ShapeKind, rotDeg: number): Fit {
  const p = period(kind);
  const rot = ((Math.round(rotDeg) % p) + p) % p;
  const key = `${kind}:${rot}`;
  const hit = fitCache.get(key);
  if (hit !== undefined) return hit;
  let f: Fit;
  if (kind === 'circle') f = { s: Math.hypot(HX, HY) + OWN_MARGIN + 0.05, ox: 0, oy: 0 };
  else {
    let lo = 0;
    let hi = 200;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (labelRegion(kind, rot, mid).length >= 3) hi = mid;
      else lo = mid;
    }
    const s = hi * 1.0005 + 0.02;
    const c = centroid(labelRegion(kind, rot, s));
    f = { s, ox: c.x, oy: c.y };
  }
  fitCache.set(key, f);
  return f;
}

export const fitScale = (kind: ShapeKind, rotDeg: number) => fit(kind, rotDeg).s;

/** The label box of a shape at scale s ≥ the fitted scale, centred as `fit` explains. */
export function labelBox(kind: ShapeKind, cx: number, cy: number, s: number, rot: number): Box | null {
  const f = fit(kind, rot);
  if (s < f.s) return null;
  const k = s / f.s;
  return { cx: cx + f.ox * k, cy: cy + f.oy * k, w: LABEL_W, h: LABEL_H };
}

/** Outline area at scale s (exact for a circle). */
export function shapeArea(kind: ShapeKind, s: number): number {
  if (kind === 'circle') return Math.PI * s * s;
  const u = UNIT[kind];
  let a = 0;
  for (let i = 0; i < u.length; i++) {
    const p = u[i]!;
    const q = u[(i + 1) % u.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return (Math.abs(a) / 2) * s * s;
}
