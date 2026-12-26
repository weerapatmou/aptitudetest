import type { Piece, Polygon, Pt } from '../types';
import { centroid, normalizeAngle, rotatePoint } from '../../rotation-puzzle/generate/geometry';
import type { Rng } from '../../rotation-puzzle/generate/rng';

export type LayoutOptions = {
  /** |rotation| drawn from [min, max] degrees with a random sign. */
  rotation?: readonly [number, number];
  /** Clear gap between the two pieces' bounding boxes, in units. */
  gap?: number;
};

const DEFAULT_ROTATION: readonly [number, number] = [25, 180];
const DEFAULT_GAP = 16;

function drawRotation(rng: Rng, range: readonly [number, number]): number {
  const mag = range[0] + (range[1] - range[0]) * rng.next();
  const sign = rng.bool() ? 1 : -1;
  return normalizeAngle(sign * mag);
}

/**
 * Screen-space polygon of a piece in its scrambled pose — exactly what
 * `<Piece>` draws: the polygon is shifted so its vertex centroid is at the
 * origin, rotated by −displayRotation (SVG coordinates), then moved to
 * displayCenter.
 */
export function posePolygon(piece: Piece): Polygon {
  const c = centroid(piece.polygon);
  return piece.polygon.map((p) => {
    const r = rotatePoint({ x: p.x - c.x, y: p.y - c.y }, -piece.displayRotation);
    return { x: r.x + piece.displayCenter.x, y: r.y + piece.displayCenter.y };
  });
}

function boxOf(poly: Polygon) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of poly) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  return { minX, minY, maxX, maxY };
}

/**
 * Take two raw piece polygons (in reference-shape local coords) and produce
 * display-ready `Piece` records: each piece gets a random rotation, then the
 * two rotated pieces are placed side by side so their bounding boxes are
 * separated by `gap` units — they can never overlap.
 */
export function layoutPieces(
  pieceA: Polygon,
  pieceB: Polygon,
  rng: Rng,
  opts: LayoutOptions = {},
): [Piece, Piece] {
  const range = opts.rotation ?? DEFAULT_ROTATION;
  const gap = opts.gap ?? DEFAULT_GAP;
  const rotA = drawRotation(rng, range);
  const rotB = drawRotation(rng, range);
  const a: Piece = { polygon: pieceA, displayRotation: rotA, displayCenter: { x: 0, y: 0 } };
  const b: Piece = { polygon: pieceB, displayRotation: rotB, displayCenter: { x: 0, y: 0 } };
  const ba = boxOf(posePolygon(a));
  const bb = boxOf(posePolygon(b));
  a.displayCenter = { x: -gap / 2 - ba.maxX, y: -(ba.minY + ba.maxY) / 2 };
  b.displayCenter = { x: gap / 2 - bb.minX, y: -(bb.minY + bb.maxY) / 2 };
  return [a, b];
}

/**
 * Maximum distance from a polygon's centroid to any of its vertices — the
 * radius of the bounding circle around the centroid.
 */
export function maxRadius(poly: Polygon): number {
  const c = centroid(poly);
  let r = 0;
  for (const p of poly) {
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > r) r = d;
  }
  return r;
}

/** Scale a polygon uniformly about its centroid by factor `s`. */
export function scalePolygonAboutCentroid(poly: Polygon, s: number): Polygon {
  const c = centroid(poly);
  return poly.map((p) => ({
    x: c.x + (p.x - c.x) * s,
    y: c.y + (p.y - c.y) * s,
  }));
}

export type ViewBox = { vbX: number; vbY: number; vbW: number; vbH: number };

/**
 * ViewBox that fits both pieces of one option in their scrambled pose and in
 * their snapped pose (the polygon itself, in reference coords), plus padding.
 */
export function computeOptionBounds(pieces: readonly Piece[], padding = 10): ViewBox {
  return computeSharedBounds([pieces], padding);
}

/**
 * One viewBox for a whole question: the union over every option of the
 * scrambled and snapped poses. Using it for all four options gives them the
 * same px-per-unit.
 */
export function computeSharedBounds(optionPieces: ReadonlyArray<readonly Piece[]>, padding = 10): ViewBox {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const take = (poly: Polygon) => {
    const b = boxOf(poly);
    if (b.minX < minX) minX = b.minX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.maxY > maxY) maxY = b.maxY;
  };
  for (const pieces of optionPieces) {
    for (const piece of pieces) {
      take(posePolygon(piece));
      take(piece.polygon);
    }
  }
  // Keep it centred on the origin so the snap animation never drifts sideways.
  const hx = Math.max(Math.abs(minX), Math.abs(maxX)) + padding;
  const hy = Math.max(Math.abs(minY), Math.abs(maxY)) + padding;
  return { vbX: -hx, vbY: -hy, vbW: 2 * hx, vbH: 2 * hy };
}

/** Screen-space bbox of a piece in its scrambled pose. */
export function piecePoseBounds(piece: Piece): { minX: number; minY: number; maxX: number; maxY: number } {
  return boxOf(posePolygon(piece));
}

/** Point helper kept for callers that need the pose of a single vertex. */
export function posePoint(piece: Piece, p: Pt): Pt {
  const c = centroid(piece.polygon);
  const r = rotatePoint({ x: p.x - c.x, y: p.y - c.y }, -piece.displayRotation);
  return { x: r.x + piece.displayCenter.x, y: r.y + piece.displayCenter.y };
}
