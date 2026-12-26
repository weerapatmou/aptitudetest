import type { Polygon, Pt, ScatteredPiece } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { centroid, polygonBounds, pointInPolygon } from '../../rotation-puzzle/generate/geometry';
import {
  pickBoundaryPointAt,
  signedArea,
  splitPolygonByChord,
} from '../../matching-parts-puzzle/generate/cuts';
import type { BoundaryPoint } from '../../matching-parts-puzzle/types';
import {
  diameter,
  isSimplePolygon,
  minInteriorAngle,
  pointSegDist,
  segmentsIntersect,
  simplifyPolygon,
} from './shapeMetrics';

/** Cut endpoints closer than this to a vertex snap onto it (no invisible stub edges). */
const SNAP = 3;
/** Pieces with a sharper corner than this read as slivers. */
const MIN_ANGLE = 14;

/**
 * True when the straight chord p1→p2 runs through the inside of `poly`: it
 * crosses no edge (other than the ones its endpoints sit on), 20 evenly spaced
 * samples are inside, and it doesn't run along the boundary.
 */
export function isChordInsidePoly(poly: Polygon, p1: Pt, p2: Pt, samples = 20): boolean {
  const n = poly.length;
  const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  if (len < 1e-6) return false;
  // Shrink the chord a hair so touching at its own endpoints doesn't count.
  const ux = (p2.x - p1.x) / len, uy = (p2.y - p1.y) / len;
  const a = { x: p1.x + ux * 0.01, y: p1.y + uy * 0.01 };
  const b = { x: p2.x - ux * 0.01, y: p2.y - uy * 0.01 };
  for (let i = 0; i < n; i++) {
    const c = poly[i]!, d = poly[(i + 1) % n]!;
    if (segmentsIntersect(a, b, c, d, 1e-7)) return false;
  }
  for (let i = 1; i <= samples; i++) {
    const t = i / (samples + 1);
    const pt = { x: p1.x + t * (p2.x - p1.x), y: p1.y + t * (p2.y - p1.y) };
    if (!pointInPolygon(pt, poly)) return false;
  }
  // A chord lying along an edge has its midpoint on the boundary.
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  let near = Infinity;
  for (let i = 0; i < n; i++) near = Math.min(near, pointSegDist(mid, poly[i]!, poly[(i + 1) % n]!));
  return near > 1;
}

export function polygonArea(poly: Polygon): number {
  return Math.abs(signedArea(poly));
}

function translatePoly(poly: Polygon, dx: number, dy: number): Polygon {
  return poly.map((p) => ({ x: p.x + dx, y: p.y + dy }));
}

/** Snap a boundary point onto a polygon vertex when it lands within SNAP of one. */
function snapBoundary(poly: Polygon, bp: BoundaryPoint): BoundaryPoint {
  const n = poly.length;
  const a = poly[bp.edgeIdx]!;
  const b = poly[(bp.edgeIdx + 1) % n]!;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (bp.edgeT * len < SNAP) return { pt: { ...a }, edgeIdx: bp.edgeIdx, edgeT: 0 };
  if ((1 - bp.edgeT) * len < SNAP) {
    return { pt: { ...b }, edgeIdx: (bp.edgeIdx + 1) % n, edgeT: 0 };
  }
  return bp;
}

/** Shape checks every final piece must pass (both modules rely on them). */
export function pieceIsUsable(piece: Polygon): boolean {
  if (piece.length < 3) return false;
  if (!isSimplePolygon(piece)) return false;
  const a = polygonArea(piece);
  if (a < 80) return false;
  const bb = polygonBounds(piece);
  const w = bb.maxX - bb.minX, h = bb.maxY - bb.minY;
  const thin = Math.min(w, h), fat = Math.max(w, h);
  if (thin < 28) return false;
  if (fat > 0 && thin / fat < 0.12) return false;
  // Diagonal slivers have a big bbox but little area per unit length.
  if (a / diameter(piece) < 10) return false;
  if (minInteriorAngle(piece) < MIN_ANGLE) return false;
  return true;
}

/** Split `poly` along a chord if the chord is inside and both halves are usable. */
export function cutWithChord(
  poly: Polygon,
  b1: BoundaryPoint,
  b2: BoundaryPoint,
  minFrac = 0.2,
): [Polygon, Polygon] | null {
  const s1 = snapBoundary(poly, b1);
  const s2 = snapBoundary(poly, b2);
  if (s1.edgeIdx === s2.edgeIdx && Math.abs(s1.edgeT - s2.edgeT) < 1e-6) return null;
  if (!isChordInsidePoly(poly, s1.pt, s2.pt)) return null;
  const raw = splitPolygonByChord(poly, s1, s2);
  const pieces = raw.map((p) => simplifyPolygon(p)) as [Polygon, Polygon];
  if (pieces[0].length < 3 || pieces[1].length < 3) return null;
  const a1 = polygonArea(pieces[0]);
  const a2 = polygonArea(pieces[1]);
  if (Math.min(a1, a2) / (a1 + a2) < minFrac) return null;
  if (!pieceIsUsable(pieces[0]) || !pieceIsUsable(pieces[1])) return null;
  return pieces;
}

/** Single cut attempt that tries to split `poly` roughly in half (≥20% each side). */
function attemptCut(poly: Polygon, rng: Rng): { pieces: [Polygon, Polygon]; chord: [Pt, Pt] } | null {
  for (let i = 0; i < 32; i++) {
    const t1 = rng.next();
    const sep = 0.30 + rng.next() * 0.40;
    const t2 = (t1 + sep) % 1;
    const b1 = pickBoundaryPointAt(poly, t1);
    const b2 = pickBoundaryPointAt(poly, t2);
    if (b1.edgeIdx === b2.edgeIdx) continue;
    const pieces = cutWithChord(poly, b1, b2);
    if (pieces) return { pieces, chord: [snapBoundary(poly, b1).pt, snapBoundary(poly, b2).pt] };
  }
  return null;
}

/**
 * A slicing that remembers its cut tree. `leafCuts` are the cuts whose two
 * halves are both final pieces: moving one of those chords changes exactly two
 * pieces and leaves the rest untouched (jigsaw distractors rely on this).
 */
export type Slicing = {
  pieces: Polygon[];
  leafCuts: Array<{ parent: Polygon; chord: [Pt, Pt]; pieceA: number; pieceB: number }>;
};

/** Recursively slice `target` into exactly N pieces, or null when it can't. */
export function sliceWithTree(target: Polygon, n: number, rng: Rng): Slicing | null {
  const clean = simplifyPolygon(target);
  if (n <= 1) return { pieces: [clean], leafCuts: [] };
  type Node = { poly: Polygon; parentCut: number | null };
  type CutRec = { parent: Polygon; chord: [Pt, Pt]; children: [Node, Node] };
  let live: Node[] = [{ poly: clean, parentCut: null }];
  const cuts: CutRec[] = [];
  let stuck = 0;
  while (live.length < n) {
    live.sort((a, b) => polygonArea(b.poly) - polygonArea(a.poly));
    // Try the largest piece first, then the next ones.
    let done = false;
    for (let k = 0; k < Math.min(live.length, 2) && !done; k++) {
      const head = live[k]!;
      const res = attemptCut(head.poly, rng);
      if (!res) continue;
      const idx = cuts.length;
      const c0: Node = { poly: res.pieces[0], parentCut: idx };
      const c1: Node = { poly: res.pieces[1], parentCut: idx };
      cuts.push({ parent: head.poly, chord: res.chord, children: [c0, c1] });
      live = [...live.slice(0, k), c0, c1, ...live.slice(k + 1)];
      done = true;
    }
    if (!done) {
      stuck++;
      if (stuck > 2) return null;
    }
  }
  const pieces = live.map((l) => l.poly);
  const leafCuts: Slicing['leafCuts'] = [];
  for (const c of cuts) {
    const ia = live.indexOf(c.children[0]);
    const ib = live.indexOf(c.children[1]);
    if (ia >= 0 && ib >= 0) leafCuts.push({ parent: c.parent, chord: c.chord, pieceA: ia, pieceB: ib });
  }
  return { pieces, leafCuts };
}

/** Recursively slice `target` into exactly N pieces; null if it fails. */
export function slicePolygon(target: Polygon, n: number, rng: Rng): Polygon[] | null {
  return sliceWithTree(target, n, rng)?.pieces ?? null;
}

/** Try a few times to slice `target` into N usable pieces; null when the shape won't split. */
export function trySliceTarget(target: Polygon, n: number, rng: Rng, attempts = 12): Polygon[] | null {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const result = slicePolygon(target, n, rng);
    if (result && result.length === n) return result;
  }
  return null;
}

/**
 * Slice `target` into exactly N usable pieces. There is no filler fallback any
 * more: if the shape really can't be split it throws, and callers that can pick
 * another target should use `trySliceTarget` instead.
 */
export function sliceTargetWithRetry(target: Polygon, n: number, rng: Rng): Polygon[] {
  const result = trySliceTarget(target, n, rng, 60);
  if (!result) throw new Error(`Could not slice target into ${n} usable pieces`);
  return result;
}

/**
 * Convert a list of pieces in target coords into ScatteredPiece records with
 * local-centered polygon + precomputed assembled transform (translate-only).
 */
export function makeCorrectPieces(piecesInTargetFrame: Polygon[]): ScatteredPiece[] {
  return piecesInTargetFrame.map((poly) => {
    const c = centroid(poly);
    const localPoly = translatePoly(poly, -c.x, -c.y);
    return {
      polygon: localPoly,
      scatterCenter: { x: 0, y: 0 },        // filled later by scatter()
      scatterRotation: 0,
      scatterFlipped: false,
      scatterScale: 1,
      assembledCenter: { x: c.x, y: c.y },
      assembledRotation: 0,
      assembledFlipped: false,
      defective: false,
    };
  });
}
