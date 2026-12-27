// Decorated solids: the blank reference solid, turning one, its mirror
// image, and the drawing of a solid in a pose.

import { dot, mulMV, type M3, type V3 } from '@/net-folding/geom/vec';
import { mapGeo, rotGeo } from '../geom/designs';
import { mirrorOf } from '../geom/group';
import { newell, polyCentroid } from '../geom/poly';
import { near, shapeOf } from '../geom/shapes';
import type { DFace, DSolid, ShapeKind } from '../types';

export function blankSolid(kind: ShapeKind): DSolid {
  return {
    shape: kind,
    faces: shapeOf(kind).faces.map((verts, id) => ({ id, verts, kind: 'blank', geo: { fills: [], lines: [] } })),
  };
}

export function rotateD(s: DSolid, m: M3): DSolid {
  return {
    shape: s.shape,
    faces: s.faces.map((f) => ({ ...f, verts: f.verts.map((v) => mulMV(m, v)), geo: rotGeo(f.geo, m) })),
  };
}

/** Index of the reference face with the same vertex set as `verts`. */
export function facePosition(kind: ShapeKind, verts: V3[]): number {
  const faces = shapeOf(kind).faces;
  const i = faces.findIndex((g) => g.length === verts.length && verts.every((v) => g.some((w) => near(v, w, 1e-4))));
  if (i < 0) throw new Error('face is not on the solid');
  return i;
}

/**
 * The mirror-image solid: reflected in one of the blank solid's mirror
 * planes, so it has the same shape (same face positions) but every design
 * sits mirrored. Faces are re-listed by position; `src` keeps which face of
 * the true solid each design came from.
 */
export function mirrorD(s: DSolid): DSolid {
  const M = mirrorOf(s.shape);
  const faces: DFace[] = new Array(s.faces.length);
  for (const f of s.faces) {
    const verts = f.verts.map((v) => mulMV(M, v)).reverse();
    const p = facePosition(s.shape, verts);
    faces[p] = { id: p, verts, kind: f.kind, geo: mapGeo(f.geo, (v) => mulMV(M, v)), src: f.src ?? f.id };
  }
  return { shape: s.shape, faces };
}

/** Faces whose outward normals are antiparallel to face `id` (they can never be seen together). */
export function oppositeOf(s: DSolid, id: number): number | null {
  const n = newell(s.faces[id]!.verts);
  const j = s.faces.findIndex((g) => dot(newell(g.verts), n) < -0.999);
  return j >= 0 ? j : null;
}

export const centroidOf = (f: DFace) => polyCentroid(f.verts);

/** The source face of a drawn face's design. */
export const srcOf = (f: DFace) => f.src ?? f.id;
