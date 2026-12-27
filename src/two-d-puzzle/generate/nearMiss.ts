// Near-miss pieces: the same area as the original, one whole cell moved.
// That one change is what "a notch moved", "a step shifted" or "one edge a
// unit too long and another a unit too short" look like on a lattice piece.
// Each candidate is checked: clean outline, chiral, no rotational symmetry,
// not congruent (rotation only) to the original or its mirror image, and at
// least max(1 cell, 10% of the area) misplaced under the best placement, so
// the difference is real and visible.

import type { Rng } from '../../rotation-puzzle/generate/rng';
import { MIN_MISPLACED_SHARE, type LevelSpec } from '../difficulty';
import {
  cell,
  cellBounds,
  cellMasks,
  congruent,
  fullCells,
  isChiral,
  isCleanPiece,
  minus,
  mirror,
  misplacedQuarters,
  normalize,
  polygonOf,
  rotationalOrder,
  union,
  type Quarter,
  type Shape,
} from './lattice';

/** Least misplaced area (quarters) a wrong piece must show against a piece of `quarters` area. */
export function minMisplaced(quarters: number): number {
  return Math.max(4, Math.ceil(MIN_MISPLACED_SHARE * quarters));
}

export type Moved = { shape: Quarter[]; dist: number };

export function moveVariant(src: Shape, spec: LevelSpec, rng: Rng): Moved | null {
  const S = normalize(src);
  const masks = cellMasks(S);
  const b = cellBounds(S);
  const mS = mirror(S);
  const corners = polygonOf(S).length;
  const need = minMisplaced(S.length);
  const cands: Moved[] = [];
  for (const [rx, ry] of fullCells(S)) {
    const without = minus(S, cell(rx, ry));
    for (let ax = b.minX - 1; ax <= b.maxX + 1; ax++)
      for (let ay = b.minY - 1; ay <= b.maxY + 1; ay++) {
        if (masks.has(`${ax},${ay}`)) continue;
        const dist = Math.abs(ax - rx) + Math.abs(ay - ry);
        if (dist < spec.moveDist[0] || dist > spec.moveDist[1]) continue;
        cands.push({ shape: union(without, cell(ax, ay)), dist });
      }
  }
  for (const c of rng.shuffle(cands)) {
    const V = c.shape;
    if (!isCleanPiece(V) || !isChiral(V) || rotationalOrder(V) !== 1) continue;
    if (congruent(V, S) || congruent(V, mS)) continue;
    if (spec.sameCorners && polygonOf(V).length !== corners) continue;
    if (misplacedQuarters(V, S) < need || misplacedQuarters(mirror(V), S) < need) continue;
    return { shape: normalize(V), dist: c.dist };
  }
  return null;
}
