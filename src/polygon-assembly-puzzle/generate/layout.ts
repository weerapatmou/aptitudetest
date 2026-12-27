// Scatter layout: pieces apart, turned, inside one square stage.

import type { Rng } from '../../rotation-puzzle/generate/rng';
import { pointInPoly, segSegDist } from './shapeMetrics';
import type { XY } from './lattice';
import type { Pose } from '../types';

/** Turn a polygon by `deg` (SVG convention, y down) about the origin, then move it. */
export function placePoly(local: readonly XY[], pose: Pose): XY[] {
  const a = (pose.rot * Math.PI) / 180;
  const c = Math.cos(a), s = Math.sin(a);
  return local.map((p) => ({ x: p.x * c - p.y * s + pose.x, y: p.x * s + p.y * c + pose.y }));
}

/** Smallest distance between two polygons' boundaries; −1 if they overlap. */
export function polyClearance(a: readonly XY[], b: readonly XY[]): number {
  if (pointInPoly(a[0]!, b as XY[]) || pointInPoly(b[0]!, a as XY[])) return -1;
  let best = Infinity;
  for (let i = 0; i < a.length; i++) {
    const p = a[i]!, q = a[(i + 1) % a.length]!;
    for (let j = 0; j < b.length; j++) {
      const d = segSegDist(p, q, b[j]!, b[(j + 1) % b.length]!);
      if (d < best) best = d;
    }
  }
  return best < 1e-9 ? -1 : best;
}

export function polyArea(p: readonly XY[]): number {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!;
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

/**
 * Place every piece (already given its turn) inside [−half, half]² with at
 * least `gap` between pieces and `margin` to the stage edge. First tries a
 * spread-out layout (best-candidate sampling); if the pieces don't fit that
 * way, packs them corner-first on a fine grid. Null if they don't fit.
 */
export function scatter(
  locals: ReadonlyArray<readonly XY[]>,
  turns: readonly number[],
  half: number,
  gap: number,
  margin: number,
  rng: Rng,
): Pose[] | null {
  return place(locals, turns, half, gap, margin, rng, 'spread') ?? place(locals, turns, half, gap, margin, rng, 'pack');
}

function place(
  locals: ReadonlyArray<readonly XY[]>,
  turns: readonly number[],
  half: number,
  gap: number,
  margin: number,
  rng: Rng,
  mode: 'spread' | 'pack',
): Pose[] | null {
  const order = locals.map((_, i) => i).sort((i, j) => polyArea(locals[j]!) - polyArea(locals[i]!));
  const poses: Pose[] = new Array(locals.length);
  const placed: XY[][] = [];
  // Pack mode starts from a random corner so packed sets don't all look alike.
  const sx = rng.bool() ? 1 : -1, sy = rng.bool() ? 1 : -1;
  for (const i of order) {
    const turned = placePoly(locals[i]!, { x: 0, y: 0, rot: turns[i]! });
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of turned) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    const x0 = -half + margin - minX, x1 = half - margin - maxX;
    const y0 = -half + margin - minY, y1 = half - margin - maxY;
    if (x0 > x1 + 1e-9 || y0 > y1 + 1e-9) return null;
    const clearOf = (pose: Pose) => {
      const poly = turned.map((p) => ({ x: p.x + pose.x, y: p.y + pose.y }));
      let clear = Infinity;
      for (const q of placed) {
        clear = Math.min(clear, polyClearance(poly, q));
        if (clear < gap) break;
      }
      return { poly, clear };
    };
    let best: { pose: Pose; poly: XY[]; score: number } | null = null;
    if (mode === 'spread') {
      let valid = 0;
      for (let t = 0; t < 160 && valid < 24; t++) {
        const pose = { x: rng.range(x0, x1), y: rng.range(y0, y1), rot: turns[i]! };
        const { poly, clear } = clearOf(pose);
        if (clear < gap) continue;
        valid++;
        const score = Math.min(clear, 6 * gap);
        if (!best || score > best.score) best = { pose, poly, score };
      }
    } else {
      const G = 16;
      for (let a = 0; a <= G && !best; a++) {
        for (let b = 0; b <= G && !best; b++) {
          // Rows from the chosen corner.
          const fx = sx > 0 ? b / G : 1 - b / G, fy = sy > 0 ? a / G : 1 - a / G;
          const pose = { x: x0 + (x1 - x0) * fx, y: y0 + (y1 - y0) * fy, rot: turns[i]! };
          const { poly, clear } = clearOf(pose);
          if (clear >= gap) best = { pose, poly, score: 0 };
        }
      }
    }
    if (!best) return null;
    poses[i] = best.pose;
    placed.push(best.poly);
  }
  return poses;
}
