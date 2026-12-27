// Reference shape and cut for one item. Everything here is on the integer
// lattice: the reference is a convex lattice polygon with even coordinates
// (so every edge has lattice points inside it), the cut runs between two
// lattice points on the boundary through 1–3 lattice bends.

import type { Polygon, Pt } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { GATE, type LevelSpec } from '../difficulty';
import {
  area,
  bbox,
  boundaryDist,
  cross,
  dist,
  dot,
  interiorAngle,
  isSimple,
  len,
  minEdge,
  minInteriorAngle,
  mirrorX,
  orient,
  perimeter,
  primitive,
  segDist,
  signature,
  strictlyInside,
  sub,
  visiblyApart,
} from './poly';
import { tilings } from './tiling';

/** Strict convex hull (no collinear points), positively oriented. */
export function convexHull(pts: Pt[]): Polygon {
  const p = [...new Map(pts.map((q) => [`${q.x},${q.y}`, q])).values()].sort((a, b) => a.x - b.x || a.y - b.y);
  if (p.length < 3) return p;
  const half = (list: Pt[]) => {
    const h: Pt[] = [];
    for (const q of list) {
      while (h.length >= 2 && cross(sub(h[h.length - 1]!, h[h.length - 2]!), sub(q, h[h.length - 1]!)) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return orient([...half(p), ...half(p.slice().reverse())]);
}

/** Near-symmetry on the edge/turn signature: lengths within `lt` units and turns within `at` radians. */
function nearSelfMatch(sigA: { l: number; t: number }[], sigB: { l: number; t: number }[], skipIdentity: boolean, lt: number, at: number) {
  const n = sigA.length;
  if (sigB.length !== n) return false;
  for (let s = skipIdentity ? 1 : 0; s < n; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const x = sigA[i]!;
      const y = sigB[(i + s) % n]!;
      if (Math.abs(x.l - y.l) > lt || Math.abs(x.t - y.t) > at) ok = false;
    }
    if (ok) return true;
  }
  return false;
}

/** No turn of the shape (other than a full turn) and no flip of it looks the same. */
export function isAsymmetric(R: Polygon): boolean {
  const sig = signature(R);
  const sigM = signature(mirrorX(R));
  const at = (10 * Math.PI) / 180;
  if (nearSelfMatch(sig, sig, true, 1.0, at)) return false;
  if (nearSelfMatch(sig, sigM, false, 1.0, at)) return false;
  return visiblyApart(R, mirrorX(R), GATE.refAsymmetry);
}

export function sampleReference(spec: LevelSpec, rng: Rng): Polygon | null {
  const k = rng.int(5, 10);
  const pts: Pt[] = [];
  for (let i = 0; i < k; i++) pts.push({ x: rng.int(0, 8), y: rng.int(0, 8) });
  let R = convexHull(pts);
  if (R.length < spec.corners[0] || R.length > spec.corners[1]) return null;
  R = R.map((p) => ({ x: p.x * 2, y: p.y * 2 }));
  const b = bbox(R);
  if (b.w < GATE.refMinSide || b.h < GATE.refMinSide || b.w > GATE.refMaxSide || b.h > GATE.refMaxSide) return null;
  if (Math.max(b.w, b.h) / Math.min(b.w, b.h) > GATE.refMaxAspect) return null;
  if (minEdge(R) < GATE.refMinEdge) return null;
  for (let i = 0; i < R.length; i++) {
    const a = interiorAngle(R, i);
    if (a < GATE.refMinAngle || a > GATE.refMaxAngle) return null;
  }
  const dx = -Math.round((b.minX + b.maxX) / 2);
  const dy = -Math.round((b.minY + b.maxY) / 2);
  R = R.map((p) => ({ x: p.x + dx, y: p.y + dy }));
  if (!isAsymmetric(R)) return null;
  return R;
}

/** Lattice points strictly inside edge j of R, at least `GATE.endFromCorner` from both corners. */
function edgePoints(R: Polygon, j: number): Pt[] {
  const a = R[j]!;
  const b = R[(j + 1) % R.length]!;
  const d = primitive(sub(b, a));
  const steps = Math.round(len(sub(b, a)) / len(d));
  const out: Pt[] = [];
  for (let k = 1; k < steps; k++) {
    const p = { x: a.x + d.x * k, y: a.y + d.y * k };
    if (dist(p, a) >= GATE.endFromCorner && dist(p, b) >= GATE.endFromCorner) out.push(p);
  }
  return out;
}

export type Cut = {
  /** s, bends…, t. */
  path: Pt[];
  sEdge: number;
  tEdge: number;
};

/**
 * A piece with its structure: which vertices are cut bends (moving one
 * changes the cut), which are corners of the reference (moving one changes
 * the outline), and where the two cut ends are.
 */
export type PieceShape = {
  poly: Polygon;
  bends: number[];
  corners: number[];
  ends: [number, number];
};

function turnDeg(a: Pt, b: Pt, c: Pt): number {
  const u = sub(b, a);
  const v = sub(c, b);
  return Math.abs((Math.atan2(cross(u, v), dot(u, v)) * 180) / Math.PI);
}

function polylineSimple(path: Pt[]): boolean {
  for (let i = 0; i < path.length - 1; i++) {
    for (let j = i + 2; j < path.length - 1; j++) {
      const a = path[i]!, b = path[i + 1]!, c = path[j]!, d = path[j + 1]!;
      // Any contact between non-adjacent segments (proper crossing or touching).
      if (segDist(a, c, d) < 0.5 || segDist(b, c, d) < 0.5 || segDist(c, a, b) < 0.5 || segDist(d, a, b) < 0.5) return false;
      const o = (p: Pt, q: Pt, r: Pt) => cross(sub(q, p), sub(r, p));
      if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return false;
    }
  }
  return true;
}

export function sampleCut(R: Polygon, segments: number, rng: Rng): Cut | null {
  const m = R.length;
  const sEdge = rng.int(0, m);
  const tEdge = (sEdge + rng.int(1, m)) % m;
  const sPts = edgePoints(R, sEdge);
  const tPts = edgePoints(R, tEdge);
  if (!sPts.length || !tPts.length) return null;
  const s = rng.pick(sPts);
  const t = rng.pick(tPts);
  const chord = sub(t, s);
  const L = len(chord);
  if (L < 5) return null;
  const nrm = { x: -chord.y / L, y: chord.x / L };
  const nb = segments - 1;
  const bends: Pt[] = [];
  let sign = rng.bool() ? 1 : -1;
  for (let i = 1; i <= nb; i++) {
    const u = i / (nb + 1) + (rng.next() - 0.5) * (0.22 / nb);
    if (i > 1 && rng.bool(0.6)) sign = -sign; // zig-zag or hook
    const off = sign * (1.6 + rng.next() * Math.max(1, 0.32 * L - 1.6));
    bends.push({ x: Math.round(s.x + chord.x * u + nrm.x * off), y: Math.round(s.y + chord.y * u + nrm.y * off) });
  }
  const path = [s, ...bends, t];
  for (const b of bends) if (!strictlyInside(b, R) || boundaryDist(b, R) < GATE.bendInset) return null;
  for (let i = 0; i < path.length - 1; i++) if (dist(path[i]!, path[i + 1]!) < GATE.minSegment) return null;
  for (let i = 1; i < path.length - 1; i++) {
    const tu = turnDeg(path[i - 1]!, path[i]!, path[i + 1]!);
    if (tu < GATE.bendTurn[0] || tu > GATE.bendTurn[1]) return null;
  }
  if (!polylineSimple(path)) return null;
  let bulge = 0;
  for (const b of bends) bulge = Math.max(bulge, Math.abs(cross(chord, sub(b, s))) / L);
  if (bulge < GATE.minBulge) return null;
  return { path, sEdge, tEdge };
}

/** R vertices met walking (positively) from edge `from` to edge `to`, exclusive of the edges' start corner. */
function cornersBetween(R: Polygon, from: number, to: number): number[] {
  const out: number[] = [];
  for (let j = (from + 1) % R.length; ; j = (j + 1) % R.length) {
    out.push(j);
    if (j === to) break;
  }
  return out;
}

/** Split R along the cut into the two real pieces A and B. */
export function splitByCut(R: Polygon, cut: Cut): [PieceShape, PieceShape] {
  const { path, sEdge, tEdge } = cut;
  const s = path[0]!;
  const t = path[path.length - 1]!;
  const bends = path.slice(1, -1);
  // A: s → corners → t → bends reversed.
  const ca = cornersBetween(R, sEdge, tEdge).map((j) => R[j]!);
  const A: Polygon = [s, ...ca, t, ...bends.slice().reverse()];
  // B: t → corners → s → bends forward.
  const cb = cornersBetween(R, tEdge, sEdge).map((j) => R[j]!);
  const B: Polygon = [t, ...cb, s, ...bends];
  const shapeOf = (poly: Polygon, nCorners: number): PieceShape => ({
    poly,
    corners: Array.from({ length: nCorners }, (_, i) => i + 1),
    ends: [0, nCorners + 1],
    bends: Array.from({ length: bends.length }, (_, i) => nCorners + 2 + i),
  });
  return [shapeOf(A, ca.length), shapeOf(B, cb.length)];
}

export function roundness(poly: Polygon): number {
  const p = perimeter(poly);
  return (4 * Math.PI * area(poly)) / (p * p);
}

/** The two real pieces are readable, balanced, unlike each other, and lock in exactly one way. */
export function piecesOk(R: Polygon, A: PieceShape, B: PieceShape): boolean {
  const total = area(R);
  for (const P of [A, B]) {
    const poly = P.poly;
    if (!isSimple(poly) || area(poly) <= 0) return false;
    const share = area(poly) / total;
    if (share < GATE.pieceShare[0] || share > GATE.pieceShare[1]) return false;
    if (minInteriorAngle(poly) < GATE.pieceMinAngle) return false;
    if (minEdge(poly) < GATE.pieceMinEdge) return false;
    if (roundness(poly) < GATE.pieceMinRoundness) return false;
  }
  if (!visiblyApart(A.poly, B.poly, GATE.pieceTwinGap, true)) return false;
  return tilings(A.poly, B.poly, R).length === 1;
}
