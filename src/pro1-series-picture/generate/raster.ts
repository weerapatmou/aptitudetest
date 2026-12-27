// A small rasterizer for frame primitives: one sample per pixel centre, the
// same fills and strokes the SVG draws (paper / 45° hatch / ink). Used to
// measure how many rendered pixels two options differ by at phone size.

import type { Frame, Scene } from '../types';
import { HATCH, framePrims, type Prim } from './geometry';

function inPoly(x: number, y: number, pts: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i]!;
    const [xj, yj] = pts[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function segDist(x: number, y: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const L = dx * dx + dy * dy;
  const t = L === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}

function polyEdgeDist(x: number, y: number, pts: Array<[number, number]>): number {
  let d = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    d = Math.min(d, segDist(x, y, pts[j]![0], pts[j]![1], pts[i]![0], pts[i]![1]));
  }
  return d;
}

const SQRT1_2 = Math.SQRT1_2;

function hatchInk(x: number, y: number): boolean {
  const u = (x + y) * SQRT1_2;
  const m = ((u % HATCH.spacing) + HATCH.spacing) % HATCH.spacing;
  return m < HATCH.width;
}

type Box = { x0: number; y0: number; x1: number; y1: number };

function boxOf(p: Prim): Box {
  const pad = p.sw / 2 + 0.5;
  if (p.t === 'circle') return { x0: p.cx - p.r - pad, y0: p.cy - p.r - pad, x1: p.cx + p.r + pad, y1: p.cy + p.r + pad };
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const [x, y] of p.pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad };
}

/**
 * Rasterize primitives into a px × px ink mask (1 = ink). Later primitives
 * paint over earlier ones, like SVG.
 */
export function rasterPrims(prims: Prim[], px: number): Uint8Array {
  const out = new Uint8Array(px * px);
  const k = 100 / px;
  for (const p of prims) {
    const b = boxOf(p);
    const i0 = Math.max(0, Math.floor(b.x0 / k));
    const i1 = Math.min(px - 1, Math.ceil(b.x1 / k));
    const j0 = Math.max(0, Math.floor(b.y0 / k));
    const j1 = Math.min(px - 1, Math.ceil(b.y1 / k));
    for (let j = j0; j <= j1; j++) {
      const y = (j + 0.5) * k;
      for (let i = i0; i <= i1; i++) {
        const x = (i + 0.5) * k;
        let inside: boolean;
        let edge: number;
        if (p.t === 'circle') {
          const d = Math.hypot(x - p.cx, y - p.cy);
          inside = d <= p.r;
          edge = Math.abs(d - p.r);
        } else {
          inside = inPoly(x, y, p.pts);
          edge = p.sw > 0 ? polyEdgeDist(x, y, p.pts) : Infinity;
        }
        const onStroke = p.sw > 0 && edge <= p.sw / 2;
        if (!inside && !onStroke) continue;
        let ink: boolean;
        if (onStroke) ink = true;
        else if (p.fill === 'ink') ink = true;
        else if (p.fill === 'hatch') ink = hatchInk(x, y);
        else ink = false;
        out[j * px + i] = ink ? 1 : 0;
      }
    }
  }
  return out;
}

export function rasterFrame(scene: Scene, f: Frame, px: number): Uint8Array {
  return rasterPrims(framePrims(scene, f), px);
}

export function inkCount(m: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < m.length; i++) n += m[i]!;
  return n;
}

export function diffCount(a: Uint8Array, b: Uint8Array): number {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
  return n;
}
