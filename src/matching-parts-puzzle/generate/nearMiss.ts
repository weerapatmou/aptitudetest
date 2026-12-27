// Near-miss pieces: each is a real piece with one small, deliberate change.
// A vertex moves along an exact direction (one of its edges, or the line
// through its two neighbours, which keeps the area exactly the same) by a
// distance from the level's band.

import type { Polygon, Pt } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { NearMissKind, NearMissOp } from '../model';
import { GATE, type LevelSpec } from '../difficulty';
import { areaCentroid, bbox, dist, interiorAngle, isSimple, len, minEdge, minInteriorAngle, signedArea, sub, visiblyApart } from './poly';
import type { PieceShape } from './shape';

export type Built = { shape: PieceShape; op: NearMissOp };

/**
 * Shift length drawn from the level's band. A shear (cut-angle) and an
 * outline move show less per unit moved than sliding a bend along its edge,
 * so their band is stretched to give a similar visible change.
 */
const KIND_GAIN: Record<'cut-length' | 'cut-angle' | 'outline', number> = { 'cut-length': 1, 'cut-angle': 1.4, outline: 1.3 };
function drawShift(spec: LevelSpec, rng: Rng, kind: keyof typeof KIND_GAIN): number {
  return KIND_GAIN[kind] * (spec.shift[0] + (spec.shift[1] - spec.shift[0]) * rng.next());
}

const unit = (v: Pt): Pt => {
  const l = len(v);
  return { x: v.x / l, y: v.y / l };
};

function moveVertex(shape: PieceShape, i: number, to: Pt): PieceShape {
  return { ...shape, poly: shape.poly.map((p, k) => (k === i ? to : p)) };
}

const n = (shape: PieceShape) => shape.poly.length;
const at = (shape: PieceShape, i: number) => shape.poly[((i % n(shape)) + n(shape)) % n(shape)]!;

/** Slide a vertex along one of its edges: that edge gets longer or shorter. */
function slideAlongEdge(shape: PieceShape, i: number, rng: Rng, spec: LevelSpec, kind: 'cut-length' | 'outline', avoid: number[]): Built | null {
  const nbrs = rng.shuffle([i - 1, i + 1]);
  for (const j of nbrs) {
    const jj = ((j % n(shape)) + n(shape)) % n(shape);
    if (kind === 'outline' && shape.bends.includes(jj)) continue; // an outline edge, not a cut edge
    const d = unit(sub(at(shape, i), at(shape, jj)));
    const u = drawShift(spec, rng, kind);
    const sign: 1 | -1 = rng.bool() ? 1 : -1;
    const p = at(shape, i);
    const to = { x: p.x + sign * u * d.x, y: p.y + sign * u * d.y };
    const before = dist(p, at(shape, jj));
    const after = dist(to, at(shape, jj));
    if (Math.abs(after - before) < 0.1 * before) continue;
    if (avoid.includes(i)) continue;
    return { shape: moveVertex(shape, i, to), op: { kind, sign, vertices: [i], units: u } };
  }
  return null;
}

/** Move a bend parallel to the line through its two neighbours: both cut angles change, the area does not. */
function shear(shape: PieceShape, i: number, rng: Rng, spec: LevelSpec): Built | null {
  const a = at(shape, i - 1);
  const c = at(shape, i + 1);
  const d = unit(sub(c, a));
  const u = drawShift(spec, rng, 'cut-angle');
  const sign = rng.bool() ? 1 : -1;
  const p = at(shape, i);
  const to = { x: p.x + sign * u * d.x, y: p.y + sign * u * d.y };
  return { shape: moveVertex(shape, i, to), op: { kind: 'cut-angle', sign: 0, vertices: [i], units: u } };
}

/** Flip the piece over (about a vertical lattice line near its middle). */
function mirror(shape: PieceShape): Built {
  const b = bbox(shape.poly);
  const c = Math.round(b.minX + b.maxX);
  const N = n(shape);
  // Reflection reverses orientation; reverse the order to keep it positive and remap indices.
  const poly = shape.poly.map((p) => ({ x: c - p.x, y: p.y })).reverse();
  const map = (k: number) => N - 1 - k;
  return {
    shape: {
      poly,
      bends: shape.bends.map(map),
      corners: shape.corners.map(map),
      ends: [map(shape.ends[0]), map(shape.ends[1])],
    },
    op: { kind: 'mirror', sign: 0, vertices: [], units: 0 },
  };
}

function scale(shape: PieceShape, rng: Rng, spec: LevelSpec): Built {
  const sign: 1 | -1 = rng.bool() ? 1 : -1;
  const s = 1 + sign * spec.scaleErr;
  const c = areaCentroid(shape.poly);
  const b = bbox(shape.poly);
  return {
    shape: { ...shape, poly: shape.poly.map((p) => ({ x: c.x + (p.x - c.x) * s, y: c.y + (p.y - c.y) * s })) },
    op: { kind: 'scale', sign, vertices: [], units: spec.scaleErr * Math.max(b.w, b.h) },
  };
}

/** A near-miss piece must be as readable as a real one. */
export function readable(poly: Polygon, moved: number[]): boolean {
  if (!isSimple(poly)) return false;
  if (signedArea(poly) <= 0) return false;
  if (minInteriorAngle(poly) < GATE.pieceMinAngle) return false;
  if (minEdge(poly) < GATE.pieceMinEdge) return false;
  // A moved vertex stays a clear corner (not nearly straight).
  for (const i of moved) {
    const a = interiorAngle(poly, i);
    if (Math.abs(a - 180) < 15) return false;
  }
  return true;
}

/** Every reference corner of the piece is still a convex corner (≤ 170°). */
export function outlineConvex(shape: PieceShape): boolean {
  return shape.corners.every((c) => interiorAngle(shape.poly, c) <= 170);
}

/**
 * Apply one change of `kind` to `shape`. `avoid` lists vertices already moved
 * (a second change never touches the same corner). Null when no valid change
 * of that kind exists here.
 */
export function applyNearMiss(shape: PieceShape, kind: NearMissKind, rng: Rng, spec: LevelSpec, avoid: number[] = []): Built | null {
  for (let attempt = 0; attempt < 12; attempt++) {
    let built: Built | null = null;
    if (kind === 'mirror') {
      if (!visiblyApart(shape.poly, mirror(shape).shape.poly, GATE.mirrorChirality)) return null;
      built = mirror(shape);
    } else if (kind === 'scale') {
      built = scale(shape, rng, spec);
    } else if (kind === 'cut-angle') {
      const cand = shape.bends.filter((i) => !avoid.includes(i));
      if (!cand.length) return null;
      built = shear(shape, rng.pick(cand), rng, spec);
    } else if (kind === 'cut-length') {
      const cand = shape.bends.filter((i) => !avoid.includes(i));
      if (!cand.length) return null;
      built = slideAlongEdge(shape, rng.pick(cand), rng, spec, 'cut-length', avoid);
    } else {
      const cand = shape.corners.filter((i) => !avoid.includes(i));
      if (!cand.length) return null;
      built = slideAlongEdge(shape, rng.pick(cand), rng, spec, 'outline', avoid);
    }
    if (!built) continue;
    if (!readable(built.shape.poly, built.op.vertices)) continue;
    // The reference is convex, so a real piece's outer corners are all convex.
    // A dent in the outline would give the near-miss away without the reference.
    if (!outlineConvex(built.shape)) continue;
    if (!visiblyApart(shape.poly, built.shape.poly, spec.minVisible)) continue;
    return built;
  }
  return null;
}

/** Edges i → i+1 of the cut chain (ends and bends are consecutive in the polygon). */
export function cutEdges(shape: PieceShape): number[] {
  const N = shape.poly.length;
  const onCut = new Set([...shape.ends, ...shape.bends]);
  const out: number[] = [];
  for (let i = 0; i < N; i++) if (onCut.has(i) && onCut.has((i + 1) % N)) out.push(i);
  return out;
}

/**
 * Edges to highlight in the review, as start-vertex indices (edge i runs
 * i → i+1): the edges next to a moved vertex, or the whole cut for a flipped
 * or resized piece (its joining edge is what no longer matches).
 */
export function faultEdges(shape: PieceShape, ops: NearMissOp[]): number[] {
  const N = shape.poly.length;
  const set = new Set<number>();
  for (const op of ops) {
    if (op.kind === 'mirror' || op.kind === 'scale') for (const e of cutEdges(shape)) set.add(e);
    for (const v of op.vertices) {
      set.add((v - 1 + N) % N);
      set.add(v);
    }
  }
  return [...set].sort((a, b) => a - b);
}
