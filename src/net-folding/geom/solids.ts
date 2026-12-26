import type { Face3, Solid, SolidKind } from '../types';
import { axisAngle, centroid, cross, dot, mulMV, norm, scale, snap, sub, type M3, type V3 } from './vec';

export const faceNormal = (f: { verts: V3[] }): V3 =>
  norm(cross(sub(f.verts[1]!, f.verts[0]!), sub(f.verts[2]!, f.verts[0]!)));
export const faceCenter = (f: { verts: V3[] }): V3 => centroid(f.verts);

type Geometry = { verts: V3[]; faces: number[][] };

const H = Math.sqrt(3) / 2;
/** Prism length (along x). */
export const PRISM_LEN = 1.5;

function geometry(kind: SolidKind): Geometry {
  if (kind === 'prism') {
    const L = PRISM_LEN / 2;
    const tri: [number, number][] = [
      [-0.5, -H / 3],
      [0.5, -H / 3],
      [0, (2 * H) / 3],
    ];
    const verts: V3[] = [...tri.map(([y, z]) => [-L, y, z] as V3), ...tri.map(([y, z]) => [L, y, z] as V3)];
    return {
      verts,
      faces: [
        [0, 1, 2],
        [3, 4, 5],
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [2, 0, 3, 5],
      ],
    };
  }
  const hz = kind === 'box' ? 1 : 0.5;
  const verts: V3[] = [];
  for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-hz, hz]) verts.push([x, y, z]);
  const idx = (x: number, y: number, z: number) => (x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0);
  const quad = (pts: [number, number, number][]) => pts.map(([x, y, z]) => idx(x, y, z));
  return {
    verts,
    faces: [
      quad([[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]),
      quad([[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]]),
      quad([[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]),
      quad([[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]),
      quad([[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]),
      quad([[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]),
    ],
  };
}

/** Blank reference solid: faces oriented CCW from outside, glyph −1, up along the first edge. */
export function referenceSolid(kind: SolidKind): Solid {
  const g = geometry(kind);
  const faces: Face3[] = g.faces.map((ix, id) => {
    let verts = ix.map((i) => g.verts[i]!);
    const n = norm(cross(sub(verts[1]!, verts[0]!), sub(verts[2]!, verts[0]!)));
    if (dot(n, centroid(verts)) < 0) verts = verts.slice().reverse();
    return { id, verts, glyph: -1, up: norm(sub(verts[1]!, verts[0]!)) };
  });
  return { kind, faces };
}

/** Directions a glyph may point on a face: along the edges for quads, to the corners for triangles. */
export function allowedUps(f: Face3): V3[] {
  const c = faceCenter(f);
  if (f.verts.length === 3) return f.verts.map((v) => norm(sub(v, c)));
  const e1 = norm(sub(f.verts[1]!, f.verts[0]!));
  const e2 = norm(sub(f.verts[2]!, f.verts[1]!));
  return [e1, e2, scale(e1, -1), scale(e2, -1)];
}

/** Quarter turns for quads, third turns for triangles. */
export const turnAngle = (f: Face3): number => (f.verts.length === 3 ? (2 * Math.PI) / 3 : Math.PI / 2);

export function rotateUp(f: Face3, steps: number): V3 {
  return snap(mulMV(axisAngle(faceNormal(f), steps * turnAngle(f)), f.up));
}

export function cloneSolid(s: Solid): Solid {
  return { kind: s.kind, faces: s.faces.map((f) => ({ ...f, verts: f.verts.map((v) => [...v] as V3), up: [...f.up] as V3 })) };
}

/** The solid turned by rotation `m`. */
export function rotateSolid(s: Solid, m: M3): Solid {
  return {
    kind: s.kind,
    faces: s.faces.map((f) => ({ ...f, verts: f.verts.map((v) => snap(mulMV(m, v))), up: snap(mulMV(m, f.up)) })),
  };
}

/**
 * Mirror arrangement: reflect the solid in the plane x = 0 (every reference
 * solid is symmetric in it) but keep each glyph readable — the glyph keeps
 * its own handedness, only where it sits and where it points are mirrored.
 */
export function mirrorSolid(s: Solid): Solid {
  const r = (v: V3): V3 => [-v[0], v[1], v[2]];
  return {
    kind: s.kind,
    faces: s.faces.map((f) => ({ ...f, verts: f.verts.map(r).reverse(), up: r(f.up) })),
  };
}

/** Faces sharing an edge with face `id`. */
export function neighbours(s: Solid, id: number): number[] {
  const f = s.faces.find((x) => x.id === id)!;
  return s.faces
    .filter((g) => g.id !== id && g.verts.filter((v) => f.verts.some((w) => dist2(v, w) < 1e-8)).length >= 2)
    .map((g) => g.id);
}

const dist2 = (a: V3, b: V3) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

/** Two faces are opposite when their normals are antiparallel. */
export function areOpposite(s: Solid, a: number, b: number): boolean {
  const fa = s.faces.find((f) => f.id === a)!;
  const fb = s.faces.find((f) => f.id === b)!;
  return dot(faceNormal(fa), faceNormal(fb)) < -0.999;
}

export const faceById = (s: Solid, id: number): Face3 => {
  const f = s.faces.find((x) => x.id === id);
  if (!f) throw new Error(`no face ${id}`);
  return f;
};

export const faceByGlyph = (s: Solid, glyph: number): Face3 => {
  const f = s.faces.find((x) => x.glyph === glyph);
  if (!f) throw new Error(`no glyph ${glyph}`);
  return f;
};
