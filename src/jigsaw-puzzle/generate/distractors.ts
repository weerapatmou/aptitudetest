import type { Polygon, Pt } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { BoundaryPoint } from '../../matching-parts-puzzle/types';
import { pickBoundaryPointAt } from '../../matching-parts-puzzle/generate/cuts';
import { cutWithChord } from '../../polygon-assembly-puzzle/generate/slice';
import { perimeter, pointSegDist } from '../../polygon-assembly-puzzle/generate/shapeMetrics';

/** Perimeter parameter (0..1) of the boundary point of `poly` nearest to `pt`. */
function perimeterParam(poly: Polygon, pt: Pt): number {
  const per = perimeter(poly);
  let acc = 0;
  let best = Infinity;
  let bestT = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const d = pointSegDist(pt, a, b);
    if (d < best) {
      best = d;
      const u = len < 1e-9 ? 0 : Math.max(0, Math.min(1,
        ((pt.x - a.x) * (b.x - a.x) + (pt.y - a.y) * (b.y - a.y)) / (len * len)));
      bestT = (acc + u * len) / per;
    }
    acc += len;
  }
  return bestT;
}

const at = (poly: Polygon, t: number): BoundaryPoint => pickBoundaryPointAt(poly, ((t % 1) + 1) % 1);

/**
 * Re-cut a leaf region (the union of two neighbouring pieces) with its chord
 * shifted by `lo..hi` × `width` along the region's boundary. Only those two
 * pieces change. Returns the two new pieces, or null if no clean shift exists.
 */
export function moveLeafCut(
  parent: Polygon,
  chord: [Pt, Pt],
  lo: number,
  hi: number,
  width: number,
  rng: Rng,
): [Polygon, Polygon] | null {
  const per = perimeter(parent);
  const t1 = perimeterParam(parent, chord[0]);
  const t2 = perimeterParam(parent, chord[1]);
  for (let attempt = 0; attempt < 40; attempt++) {
    const shift = (rng.range(lo, hi) * width) / per;
    const dir = rng.bool() ? 1 : -1;
    // slide: both ends move toward each other along the outline (a parallel-ish shift);
    // pivot: one end moves, the other stays.
    const slide = rng.bool(0.6);
    const moveFirst = rng.bool();
    const n1 = slide || moveFirst ? t1 + dir * shift : t1;
    const n2 = slide ? t2 - dir * shift : moveFirst ? t2 : t2 + dir * shift;
    const b1 = at(parent, n1);
    const b2 = at(parent, n2);
    if (b1.edgeIdx === b2.edgeIdx) continue;
    const disp = Math.max(
      Math.hypot(b1.pt.x - chord[0].x, b1.pt.y - chord[0].y),
      Math.hypot(b2.pt.x - chord[1].x, b2.pt.y - chord[1].y),
    );
    if (disp < lo * width * 0.85 || disp > hi * width * 1.2) continue;
    const pieces = cutWithChord(parent, b1, b2, 0.15);
    if (pieces) return pieces;
  }
  return null;
}
