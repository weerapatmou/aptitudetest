import type { Face3, Solid, SolidView } from '../types';
import { congruences } from './fold';
import { areOpposite, faceCenter, faceNormal, rotateSolid } from './solids';
import { cross, dot, mulMV, near, norm, type V3 } from './vec';

/** Viewer direction (from the object toward the eye): right-front-top, an oblique 3-face view. */
export const CAM_DIR: V3 = norm([0.55, -0.82, 0.62]);
/** Screen right and up for CAM_DIR (orthographic). */
export const CAM_RIGHT: V3 = norm(cross([0, 0, 1], CAM_DIR));
export const CAM_UP: V3 = cross(CAM_DIR, CAM_RIGHT);

/** Screen projection (SVG: y down) for a camera basis. */
export type Camera = { dir: V3; right: V3; up: V3 };
export const OBLIQUE: Camera = { dir: CAM_DIR, right: CAM_RIGHT, up: CAM_UP };
export const TOP: Camera = { dir: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0] };

export const project = (cam: Camera, p: V3): [number, number] => [dot(p, cam.right), -dot(p, cam.up)];

/** Cosine below which a face counts as edge-on (not readable). */
export const MIN_FACING = 0.25;

export function posed(v: SolidView): Solid {
  return rotateSolid(v.solid, v.pose);
}

/** Faces turned toward the camera. */
export function visibleFaces(s: Solid, cam: Camera = OBLIQUE): Face3[] {
  return s.faces.filter((f) => dot(faceNormal(f), cam.dir) > 0.02);
}

/** A pose is readable when every visible face faces the camera clearly, and at least `min` faces show. */
export function goodPose(s: Solid, min = 3): boolean {
  const vis = visibleFaces(s);
  return vis.length >= min && vis.every((f) => dot(faceNormal(f), CAM_DIR) >= MIN_FACING);
}

/** Glyphs visible in a view (sorted), used to keep options' face sets apart. */
export function visibleGlyphs(v: SolidView): number[] {
  return visibleFaces(posed(v))
    .map((f) => f.glyph)
    .sort((a, b) => a - b);
}

/**
 * Could the drawing `v` be the solid `truth`, seen in some orientation?
 * True when one rotation of `truth` puts the same glyph, pointing the same
 * way, on every face the drawing shows.
 */
export function consistent(v: SolidView, truth: Solid): boolean {
  return matchingRotations(v, truth).length > 0;
}

export function matchingRotations(v: SolidView, truth: Solid) {
  const shown = posed(v);
  const vis = visibleFaces(shown);
  return congruences(truth, shown).filter((R) =>
    vis.every((sf) => {
      const tf = truth.faces.find((f) => near(mulMV(R, faceCenter(f)), faceCenter(sf)));
      return !!tf && tf.glyph === sf.glyph && near(mulMV(R, tf.up), sf.up);
    }),
  );
}

/** Does the drawing show two glyphs that sit on opposite faces of `truth`? (a giveaway) */
export function showsOpposites(v: SolidView, truth: Solid): boolean {
  const g = visibleGlyphs(v);
  const ids = g.map((x) => truth.faces.find((f) => f.glyph === x)!.id);
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (areOpposite(truth, ids[i]!, ids[j]!)) return true;
  return false;
}
