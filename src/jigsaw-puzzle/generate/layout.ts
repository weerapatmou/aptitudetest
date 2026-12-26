import type { JigsawPiece } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { polygonBounds, rotatePolygon } from '../../rotation-puzzle/generate/geometry';

/** Gap between pieces in the question row (target units). */
export const PIECE_GAP = 10;

/**
 * Give every question piece its own random turn and lay them out left→right in
 * one row (used by the PDF; the on-screen panel re-flows them to fit its width).
 */
export function layoutPieces(pieces: JigsawPiece[], rng: Rng): void {
  let x = 0;
  for (const p of pieces) {
    p.displayRotation = rng.range(0, 360);
    p.displayScale = 1;
    const b = polygonBounds(rotatePolygon(p.polygon, p.displayRotation));
    p.displayCenter = { x: x - b.minX, y: -(b.minY + b.maxY) / 2 };
    x += b.maxX - b.minX + PIECE_GAP;
  }
  const shift = (x - PIECE_GAP) / 2;
  for (const p of pieces) p.displayCenter = { x: p.displayCenter.x - shift, y: p.displayCenter.y };
}
