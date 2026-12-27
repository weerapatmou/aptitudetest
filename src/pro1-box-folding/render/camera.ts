// One fixed camera for every cube drawing and the fold replay: a little above,
// in front and to the right, so the top, front and right faces all show
// clearly (no face is foreshortened below ~50% of its area).

import { cross, dot, norm, type V3 } from '@/net-folding/geom/vec';

export const VIEW_DIR: V3 = norm([0.8, 0.9, 1.0]);
export const SCREEN_RIGHT: V3 = norm(cross([0, 1, 0], VIEW_DIR));
export const SCREEN_UP: V3 = cross(VIEW_DIR, SCREEN_RIGHT);

export type Pt = [number, number];

/** Orthographic projection to SVG coordinates (y down), in cube units. */
export const project = (p: V3 | readonly number[]): Pt => [
  p[0]! * SCREEN_RIGHT[0] + p[1]! * SCREEN_RIGHT[1] + p[2]! * SCREEN_RIGHT[2],
  -(p[0]! * SCREEN_UP[0] + p[1]! * SCREEN_UP[1] + p[2]! * SCREEN_UP[2]),
];

/** Distance toward the viewer (bigger = nearer). */
export const depth = (p: V3 | readonly number[]) => dot(p as V3, VIEW_DIR);

/** How squarely a face with outward normal n faces the camera (1 = head-on). */
export const facing = (n: V3 | readonly number[]) => dot(n as V3, VIEW_DIR);

/** Screen bounds of the closed cube [−1,1]³. */
export function cubeBounds(): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1]) {
        const [a, b] = project([x, y, z]);
        minX = Math.min(minX, a);
        maxX = Math.max(maxX, a);
        minY = Math.min(minY, b);
        maxY = Math.max(maxY, b);
      }
  return { minX, minY, maxX, maxY };
}
