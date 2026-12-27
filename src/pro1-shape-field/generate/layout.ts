// Placing the outlines on a picture. Geometry only: numbers and letters are
// assigned afterwards (plan.ts). Every pair rule here is re-checked by
// verify.ts on the finished picture.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import {
  DIAMOND_TILT_CAP,
  LABEL_GAP,
  LEVELS,
  MARGIN,
  MIN_CLEAR_OUTLINE,
  MIN_OVERLAP,
  NOMINAL,
  OTHER_CLEAR,
  SHAPE_GAP,
  SQUARE_TILT_CAP,
  VERTEX_CLEAR,
} from '../difficulty';
import type { Box, Level, Pt, ShapeKind } from '../types';
import { area, bboxGap, bboxOf, boxPoly, clipConvex, outlineSamples, type BBox } from './geom';
import { boxBoxDist, boxRegionDist, cornersOf, inside, lineDist, regionDist } from './ops';
import { fitScale, labelBox, shapeArea, shapePoly } from './shapes';

export type Placed = {
  kind: ShapeKind;
  cx: number;
  cy: number;
  s: number;
  rot: number;
  poly: Pt[];
  label: Box;
  labelPoly: Pt[];
  bbox: BBox;
  area: number;
  /** Indices of the shapes this one overlaps. */
  overlaps: number[];
  /** Area of this shape covered by others (sum over pairs, an upper bound of the union). */
  covered: number;
};

/** A request: a fixed kind, optionally confined to a region (targets go to their 3×3 cell). */
export type Slot = { kind: ShapeKind; region?: { x0: number; y0: number; x1: number; y1: number } };

const OUTLINE_STEP = 3;

export function sampleRot(level: Level, kind: ShapeKind, rng: Rng): number {
  if (kind === 'circle') return 0;
  const t = LEVELS[level].tilt;
  if (t === 'none') return 0;
  let cap = t === 'any' ? 180 : t;
  if (kind === 'square') cap = Math.min(cap, SQUARE_TILT_CAP);
  if (kind === 'diamond') cap = Math.min(cap, DIAMOND_TILT_CAP[level]);
  if (cap >= 180) return rng.int(0, 360);
  return rng.int(-cap, cap + 1);
}

export function makePlaced(kind: ShapeKind, cx: number, cy: number, s: number, rot: number): Placed | null {
  const label = labelBox(kind, cx, cy, s, rot);
  if (!label) return null;
  const poly = shapePoly(kind, cx, cy, s, rot);
  const labelPoly = boxPoly(label);
  return { kind, cx, cy, s, rot, poly, label, labelPoly, bbox: bboxOf(poly), area: shapeArea(kind, s), overlaps: [], covered: 0 };
}

/** The share of `a`'s outline lying outside every shape in `others`. */
export function clearOutlineShare(a: Pick<Placed, 'poly'>, others: Pick<Placed, 'kind' | 'cx' | 'cy' | 's' | 'poly' | 'bbox'>[]): number {
  if (others.length === 0) return 1;
  const pts = outlineSamples(a.poly, OUTLINE_STEP);
  let clear = 0;
  for (const p of pts) {
    let hidden = false;
    for (const o of others) {
      if (p.x < o.bbox.x0 || p.x > o.bbox.x1 || p.y < o.bbox.y0 || p.y > o.bbox.y1) continue;
      if (inside(p, o)) {
        hidden = true;
        break;
      }
    }
    if (!hidden) clear++;
  }
  return clear / pts.length;
}

/** Area shared by two circles of radii r1, r2 whose centres are d apart. */
export function lensArea(r1: number, r2: number, d: number): number {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
  const a1 = Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1));
  const a2 = Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2));
  return r1 * r1 * (a1 - Math.sin(2 * a1) / 2) + r2 * r2 * (a2 - Math.sin(2 * a2) / 2);
}

/** Gap between a label box and a bounding box (a lower bound of their distance). */
const labelGap = (l: Box, b: BBox) => Math.max(b.x0 - (l.cx + l.w / 2), l.cx - l.w / 2 - b.x1, b.y0 - (l.cy + l.h / 2), l.cy - l.h / 2 - b.y1);

const REACH = Math.max(OTHER_CLEAR, SHAPE_GAP, LABEL_GAP, VERTEX_CLEAR) + 0.5;

/** Pair rules between a new shape and one already placed. Returns the overlap area, or null when the pair is not allowed. */
export function pairCheck(a: Placed, b: Placed, maxOverlap: number, corners: boolean): number | null {
  const gap = bboxGap(a.bbox, b.bbox);
  if (gap > REACH) return 0;
  // Labels: never touched, crossed or covered by another outline; apart from each other.
  if (labelGap(a.label, b.bbox) < OTHER_CLEAR && boxRegionDist(a.label, b) < OTHER_CLEAR) return null;
  if (labelGap(b.label, a.bbox) < OTHER_CLEAR && boxRegionDist(b.label, a) < OTHER_CLEAR) return null;
  if (boxBoxDist(a.label, b.label) < LABEL_GAP) return null;
  // Far enough apart that the outlines cannot touch (and no corner can be near the other outline).
  if (gap >= SHAPE_GAP) return 0;
  const both = a.kind === 'circle' && b.kind === 'circle';
  const cd = both ? Math.hypot(a.cx - b.cx, a.cy - b.cy) : 0;
  const d = regionDist(a, b);
  let inter = 0;
  if (d > 0) {
    if (d < SHAPE_GAP) return null;
  } else {
    if (maxOverlap <= 0) return null;
    inter = both ? lensArea(a.s, b.s, cd) : area(clipConvex(a.poly, b.poly));
    if (inter < MIN_OVERLAP * Math.min(a.area, b.area)) return null;
  }
  // Corners never sit on (or right next to) another outline.
  if (corners) {
    if (cornersOf(a).some((p) => lineDist(p, b) < VERTEX_CLEAR)) return null;
    if (cornersOf(b).some((p) => lineDist(p, a) < VERTEX_CLEAR)) return null;
  }
  return inter;
}

type Grid = { cell: number; cols: number; buckets: number[][] };

function gridAdd(g: Grid, i: number, b: BBox) {
  const c0 = Math.max(0, Math.floor(b.x0 / g.cell));
  const c1 = Math.max(0, Math.floor(b.x1 / g.cell));
  const r0 = Math.max(0, Math.floor(b.y0 / g.cell));
  const r1 = Math.max(0, Math.floor(b.y1 / g.cell));
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) (g.buckets[r * g.cols + c] ??= []).push(i);
}

function gridNear(g: Grid, b: BBox): number[] {
  const pad = REACH;
  const c0 = Math.max(0, Math.floor((b.x0 - pad) / g.cell));
  const c1 = Math.max(0, Math.floor((b.x1 + pad) / g.cell));
  const r0 = Math.max(0, Math.floor((b.y0 - pad) / g.cell));
  const r1 = Math.max(0, Math.floor((b.y1 + pad) / g.cell));
  const out = new Set<number>();
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) for (const i of g.buckets[r * g.cols + c] ?? []) out.add(i);
  return [...out];
}

export type Layout = { placed: Placed[]; slots: number; fillerKinds: ShapeKind[] };

/** Free-space raster cell, picture units. */
const RC = 5;
/** A cell is blocked when its centre is inside a placed outline or this close to one (a label there would touch it). */
const BLOCK_NEAR = 9;
/** Tries per sampled spot, per kind. */
const SPOT_TRIES = 2;
/** A spot that failed this many times is given up. */
const DEAD_AFTER = 2;

/**
 * Places the fixed slots (targets in their regions, then decoys), then fillers
 * — the least-used kinds first, so each kind holds about shapes / kinds —
 * until the picture holds the level's shape count. Candidate centres are drawn
 * from a raster of free space, so the picture fills to its real capacity.
 * Returns null when the picture cannot be filled.
 */
export function layout(level: Level, slots: Slot[], rng: Rng, opts: { shapes?: number; partial?: boolean } = {}): Layout | null {
  const spec = LEVELS[level];
  const want = opts.shapes ?? spec.shapes;
  const W = spec.width;
  const H = spec.height;
  const grid: Grid = { cell: 48, cols: Math.ceil(W / 48) + 1, buckets: [] };
  const placed: Placed[] = [];
  const count = new Map<ShapeKind, number>(spec.kinds.map((k) => [k, 0]));
  const corners = spec.maxOverlap > 0;

  const cols = Math.floor(W / RC);
  const rows = Math.floor(H / RC);
  const fails = new Uint8Array(cols * rows);
  const blocked = new Uint8Array(cols * rows);
  const block = (p: Placed) => {
    const c0 = Math.max(0, Math.floor((p.bbox.x0 - BLOCK_NEAR) / RC));
    const c1 = Math.min(cols - 1, Math.floor((p.bbox.x1 + BLOCK_NEAR) / RC));
    const r0 = Math.max(0, Math.floor((p.bbox.y0 - BLOCK_NEAR) / RC));
    const r1 = Math.min(rows - 1, Math.floor((p.bbox.y1 + BLOCK_NEAR) / RC));
    for (let r = r0; r <= r1; r++)
      for (let c = c0; c <= c1; c++) {
        const k = r * cols + c;
        if (blocked[k]) continue;
        const q = { x: (c + 0.5) * RC, y: (r + 0.5) * RC };
        if (inside(q, p) || lineDist(q, p) < BLOCK_NEAR) blocked[k] = 1;
      }
  };
  const isFree = (k: number) => !blocked[k] && fails[k]! < DEAD_AFTER;
  /** A random free cell in the region: rejection sampling, then a full scan when the region is nearly full. */
  const sampleCell = (region?: Slot['region']): number | null => {
    const c0 = region ? Math.max(0, Math.floor(region.x0 / RC)) : 0;
    const c1 = region ? Math.min(cols - 1, Math.floor(region.x1 / RC)) : cols - 1;
    const r0 = region ? Math.max(0, Math.floor(region.y0 / RC)) : 0;
    const r1 = region ? Math.min(rows - 1, Math.floor(region.y1 / RC)) : rows - 1;
    for (let t = 0; t < 40; t++) {
      const k = rng.int(r0, r1 + 1) * cols + rng.int(c0, c1 + 1);
      if (isFree(k)) return k;
    }
    const out: number[] = [];
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (isFree(r * cols + c)) out.push(r * cols + c);
    return out.length ? rng.pick(out) : null;
  };

  const tryAt = (kind: ShapeKind, x: number, y: number): boolean => {
    const rot = sampleRot(level, kind, rng);
    const s = fitScale(kind, rot) * NOMINAL * rng.range(spec.sizeMin, spec.sizeMax);
    const cand = makePlaced(kind, x, y, s, rot);
    if (!cand) return false;
    const bb = cand.bbox;
    if (bb.x0 < MARGIN || bb.y0 < MARGIN || bb.x1 > W - MARGIN || bb.y1 > H - MARGIN) return false;
    const hits: Array<[number, number]> = [];
    for (const j of gridNear(grid, bb)) {
      const q = placed[j]!;
      const inter = pairCheck(cand, q, spec.maxOverlap, corners);
      if (inter === null) return false;
      if (inter > 0) {
        if ((q.covered + inter) / q.area > spec.maxOverlap) return false;
        hits.push([j, inter]);
      }
    }
    const covered = hits.reduce((acc, [, v]) => acc + v, 0);
    if (covered / cand.area > spec.maxOverlap) return false;
    if (hits.length) {
      // The new outline and every outline it overlaps keep ≥ 60 % of their outline clear.
      if (clearOutlineShare(cand, hits.map(([j]) => placed[j]!)) < MIN_CLEAR_OUTLINE) return false;
      for (const [j] of hits) {
        const q = placed[j]!;
        if (clearOutlineShare(q, [...q.overlaps.map((k) => placed[k]!), cand]) < MIN_CLEAR_OUTLINE) return false;
      }
    }
    const i = placed.length;
    cand.covered = covered;
    cand.overlaps = hits.map(([j]) => j);
    for (const [j, v] of hits) {
      placed[j]!.overlaps.push(i);
      placed[j]!.covered += v;
    }
    placed.push(cand);
    gridAdd(grid, i, bb);
    block(cand);
    count.set(kind, (count.get(kind) ?? 0) + 1);
    return true;
  };

  /** One sampled spot: tries the given kinds there; marks the spot on failure. */
  const trySpot = (kinds: ShapeKind[], region?: Slot['region']): ShapeKind | null | 'full' => {
    const k = sampleCell(region);
    if (k === null) return 'full';
    const x = ((k % cols) + rng.next()) * RC;
    const y = (Math.floor(k / cols) + rng.next()) * RC;
    for (const kind of kinds) for (let t = 0; t < SPOT_TRIES; t++) if (tryAt(kind, x, y)) return kind;
    fails[k]!++;
    return null;
  };

  for (const slot of slots) {
    let done = false;
    for (let t = 0; t < 400 && !done; t++) {
      const r = trySpot([slot.kind], slot.region);
      if (r === 'full') return null;
      done = r !== null;
    }
    if (!done) return null;
  }

  const fillerKinds: ShapeKind[] = [];
  while (placed.length < want) {
    // Least-used kinds first (ties random).
    const order = rng.shuffle([...spec.kinds]).sort((a, b) => count.get(a)! - count.get(b)!);
    const r = trySpot(order.slice(0, 3));
    if (r === 'full') {
      if (opts.partial) break;
      return null;
    }
    if (r) fillerKinds.push(r);
  }
  return { placed, slots: slots.length, fillerKinds };
}
