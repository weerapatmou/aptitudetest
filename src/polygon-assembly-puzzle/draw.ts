import type { Pose, XY } from './types';
import { RENDER } from './difficulty';

/** SVG path for a closed polygon. */
export function polyPath(poly: readonly XY[]): string {
  if (poly.length === 0) return '';
  return `M${poly.map((p) => `${p.x.toFixed(3)} ${p.y.toFixed(3)}`).join('L')}Z`;
}

/**
 * SVG transform for a pose: turn about the piece's own origin (its
 * centroid), then move. Same maths as `placePoly` in generate/layout.ts, so
 * what is drawn is exactly what the generator checked for overlaps.
 */
export function poseAttr(p: Pose): string {
  return `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) rotate(${p.rot.toFixed(2)})`;
}

/** Square viewBox for the item's stage (shared by the target and all options: one scale). */
export function stageViewBox(half: number): string {
  const h = half * (1 + 2 * RENDER.PAD);
  return `${(-h).toFixed(3)} ${(-h).toFixed(3)} ${(2 * h).toFixed(3)} ${(2 * h).toFixed(3)}`;
}

/** Interpolate two poses; the turn takes the short way round. */
export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  let d = (((b.rot - a.rot) % 360) + 540) % 360 - 180;
  if (d === -180) d = 180;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, rot: a.rot + d * t };
}
