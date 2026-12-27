// Scatter the loose pieces in the left panel: each turned (and some turned
// over), placed where it keeps at least PIECE_GAP from every other piece and
// the panel edge. Among the free spots the one with the most room is taken,
// so the pieces spread out like on a page rather than huddling in a corner.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { bounds, polyGap, pose, simplify, type Poly, type Pt } from '../geom/vec';
import { PANEL_H, PANEL_W, PIECE_GAP } from '../difficulty';

const SIMPLIFY = 0.3;
const ROOM_CAP = 24;
const CANDIDATES = 40;

export type Placement = { at: Pt; deg: number; flip: boolean };

/** Shortest turn distance (deg) from 0. */
const turnFrom0 = (deg: number) => {
  const d = ((deg % 360) + 360) % 360;
  return Math.min(d, 360 - d);
};

/**
 * Place `shapes` (centred) with the given flips. Returns the placements (in
 * the input order) and the panel height used, or null if they do not fit.
 */
export function scatter(
  shapes: Poly[],
  flips: boolean[],
  minTurn: number,
  rng: Rng,
): { places: Placement[]; h: number } | null {
  // simplified outlines (within SIMPLIFY of the true ones) keep the gap test cheap;
  // the gap they must keep is widened by twice that
  const coarse = shapes.map((s) => simplify(s, SIMPLIFY));
  const need = PIECE_GAP + 2 * SIMPLIFY;
  // ...and the true outline can sit up to SIMPLIFY outside the simplified one at a wall
  const wall = PIECE_GAP + SIMPLIFY;
  const order = shapes.map((_, i) => i).sort((a, b) => bounds(shapes[b]!).w * bounds(shapes[b]!).h - bounds(shapes[a]!).w * bounds(shapes[a]!).h);
  for (const H of PANEL_H) {
    for (let attempt = 0; attempt < 6; attempt++) {
      const places: (Placement | null)[] = shapes.map(() => null);
      const posed: { poly: Poly; bb: ReturnType<typeof bounds> }[] = [];
      let ok = true;
      for (const i of order) {
        let best: { score: number; place: Placement; poly: Poly; bb: ReturnType<typeof bounds> } | null = null;
        for (let r = 0; r < 8 && !best; r++) {
          let deg = rng.range(0, 360);
          if (turnFrom0(deg) < minTurn && !flips[i]) deg += 180;
          const p0 = pose(coarse[i]!, { x: 0, y: 0 }, deg, flips[i]!);
          const b0 = bounds(p0);
          const xLo = wall - b0.minX, xHi = PANEL_W - wall - b0.maxX;
          const yLo = wall - b0.minY, yHi = H - wall - b0.maxY;
          if (xHi < xLo || yHi < yLo) continue;
          for (let c = 0; c < CANDIDATES; c++) {
            const at = { x: rng.range(xLo, xHi), y: rng.range(yLo, yHi) };
            const poly = p0.map((q) => ({ x: q.x + at.x, y: q.y + at.y }));
            const bb = bounds(poly);
            // room: how much space the piece keeps (walls count half; capped, beyond that it is all "spread out")
            let room = Math.min(ROOM_CAP, Math.min(bb.minX, bb.minY, PANEL_W - bb.maxX, H - bb.maxY) * 0.5);
            let clash = false;
            for (const o of posed) {
              // bounding boxes far apart: no need for the exact gap
              const bx = Math.max(o.bb.minX - bb.maxX, bb.minX - o.bb.maxX);
              const by = Math.max(o.bb.minY - bb.maxY, bb.minY - o.bb.maxY);
              const boxGap = Math.max(bx, by);
              const upTo = Math.max(room, need);
              if (boxGap >= upTo) continue;
              const g = polyGap(poly, o.poly, upTo);
              if (g < need) {
                clash = true;
                break;
              }
              room = Math.min(room, g);
            }
            if (clash) continue;
            const score = room + rng.range(0, 2);
            if (!best || score > best.score) best = { score, place: { at, deg, flip: flips[i]! }, poly, bb };
          }
        }
        if (!best) {
          ok = false;
          break;
        }
        places[i] = best.place;
        posed.push({ poly: best.poly, bb: best.bb });
      }
      if (ok) return { places: places as Placement[], h: H };
    }
  }
  return null;
}
