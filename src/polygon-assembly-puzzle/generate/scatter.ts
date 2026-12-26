import type { Polygon, Pt, ScatteredPiece, Stage } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { polygonBounds, rotatePolygon } from '../../rotation-puzzle/generate/geometry';
import { polygonsClash } from './shapeMetrics';

/** Clear space kept between scattered pieces and from the stage border (target units). */
const GAP = 4;
const BORDER = 3;

function transformPiecePoly(
  poly: Polygon,
  flip: boolean,
  rotDeg: number,
  scale: number,
  cx: number,
  cy: number,
): Polygon {
  const flipped: Polygon = flip ? poly.map((p) => ({ x: -p.x, y: p.y })) : poly;
  const rotated = rotatePolygon(flipped, rotDeg);
  return rotated.map((p) => ({ x: p.x * scale + cx, y: p.y * scale + cy }));
}

/** A piece as drawn in the scatter. */
export function scatteredPolygon(p: ScatteredPiece): Polygon {
  return transformPiecePoly(
    p.polygon,
    p.scatterFlipped,
    p.scatterRotation,
    p.scatterScale,
    p.scatterCenter.x,
    p.scatterCenter.y,
  );
}

/** A piece in its assembled slot (scale always 1). */
export function assembledPolygon(p: ScatteredPiece): Polygon {
  return transformPiecePoly(
    p.polygon,
    p.assembledFlipped,
    p.assembledRotation,
    1,
    p.assembledCenter.x,
    p.assembledCenter.y,
  );
}

/**
 * Square stage, centred on the target, `factor` × the target's larger side.
 * Every card of an item (target + 4 options) is drawn in this same square, so
 * all of them share one px-per-unit and sizes can be compared directly.
 */
export function makeStage(target: Polygon, factor: number): Stage {
  const b = polygonBounds(target);
  return {
    cx: (b.minX + b.maxX) / 2,
    cy: (b.minY + b.maxY) / 2,
    side: Math.max(b.maxX - b.minX, b.maxY - b.minY) * factor,
  };
}

/**
 * Scatter the pieces inside the stage at scale 1, each at its own random turn
 * (±`maxRotation`° around upright; 180 = any angle), with no overlaps and a
 * clear gap between pieces. Returns false if no clean layout was found.
 */
export function scatterPieces(
  pieces: ScatteredPiece[],
  rng: Rng,
  stage: Stage,
  maxRotation = 180,
): boolean {
  const half = stage.side / 2 - BORDER;
  const order = pieces
    .map((p, i) => ({ i, r: Math.max(...p.polygon.map((q) => Math.hypot(q.x, q.y))) }))
    .sort((a, b) => b.r - a.r)
    .map((o) => o.i);

  for (let round = 0; round < 6; round++) {
    const placed: Polygon[] = [];
    let ok = true;
    for (const k of order) {
      const piece = pieces[k]!;
      let found = false;
      for (let attempt = 0; attempt < 250 && !found; attempt++) {
        const rot = maxRotation >= 180 ? rng.range(0, 360) : rng.range(-maxRotation, maxRotation);
        const local = transformPiecePoly(piece.polygon, piece.scatterFlipped, rot, 1, 0, 0);
        const lb = polygonBounds(local);
        const minX = stage.cx - half - lb.minX, maxX = stage.cx + half - lb.maxX;
        const minY = stage.cy - half - lb.minY, maxY = stage.cy + half - lb.maxY;
        if (minX > maxX || minY > maxY) continue;
        const cx = rng.range(minX, maxX);
        const cy = rng.range(minY, maxY);
        const poly = local.map((p) => ({ x: p.x + cx, y: p.y + cy }));
        if (placed.some((q) => polygonsClash(poly, q, GAP))) continue;
        piece.scatterRotation = rot;
        piece.scatterScale = 1;
        piece.scatterCenter = { x: cx, y: cy };
        placed.push(poly);
        found = true;
      }
      if (!found) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

function boundsOf(polys: Polygon[]) {
  const all: Pt[] = [];
  for (const p of polys) for (const pt of p) all.push(pt);
  return polygonBounds(all);
}

/** Compute combined bounds of all pieces in their scattered positions. */
export function scatterBounds(pieces: ScatteredPiece[]) {
  return boundsOf(pieces.map(scatteredPolygon));
}

/** Compute combined bounds of all pieces in their ASSEMBLED positions (scale always 1). */
export function assembledBounds(pieces: ScatteredPiece[]) {
  return boundsOf(pieces.map(assembledPolygon));
}
