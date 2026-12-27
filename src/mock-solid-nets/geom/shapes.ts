// The solids of the Solid Nets test. Units: about 1 = one cube edge. z is up.
// Every solid is centred on its vertex centroid (which every symmetry of the
// solid fixes) and its faces are oriented CCW seen from outside, checked by
// a ray-parity inside/outside test so non-convex solids are oriented right.

import { add, cross, dot, norm, scale, sub, type V3 } from '@/net-folding/geom/vec';
import { inPoly, newell, planeFrame, polyCentroid, probes, to2, vertexMean, type P2 } from './poly';
import type { ShapeKind } from '../types';

export type Shape = {
  kind: ShapeKind;
  /** Face polygons, CCW from outside, in the reference pose. */
  faces: V3[][];
  convex: boolean;
};

export const SHAPE_KINDS: ShapeKind[] = [
  'cube',
  'box',
  'pyramid',
  'prism',
  'house',
  'frustum',
  'octahedron',
  'chamfer',
  'lshape',
  'vnotch',
  'step',
];

export const CONVEX_KINDS: ShapeKind[] = ['cube', 'box', 'pyramid', 'prism', 'house', 'frustum', 'octahedron', 'chamfer'];
export const NONCONVEX_KINDS: ShapeKind[] = ['lshape', 'vnotch', 'step'];

function box(dx: number, dy: number, dz: number): V3[][] {
  return extrude(
    [
      [0, 0],
      [dx, 0],
      [dx, dz],
      [0, dz],
    ],
    dy,
  );
}

/** A prism: a section in the xz-plane (x right, z up), extruded along y by `depth`. */
function extrude(section: P2[], depth: number): V3[][] {
  const at = ([x, z]: P2, y: number): V3 => [x, y, z];
  const front = section.map((p) => at(p, 0));
  const back = section.map((p) => at(p, depth));
  const faces: V3[][] = [front, back];
  for (let i = 0; i < section.length; i++) {
    const j = (i + 1) % section.length;
    faces.push([at(section[i]!, 0), at(section[j]!, 0), at(section[j]!, depth), at(section[i]!, depth)]);
  }
  return faces;
}

function pyramid(b: number, h: number): V3[][] {
  const base: V3[] = [
    [0, 0, 0],
    [b, 0, 0],
    [b, b, 0],
    [0, b, 0],
  ];
  const apex: V3 = [b / 2, b / 2, h];
  const faces: V3[][] = [base];
  for (let i = 0; i < 4; i++) faces.push([base[i]!, base[(i + 1) % 4]!, apex]);
  return faces;
}

function frustum(b: number, t: number, h: number): V3[][] {
  const o = (b - t) / 2;
  const lo: V3[] = [
    [0, 0, 0],
    [b, 0, 0],
    [b, b, 0],
    [0, b, 0],
  ];
  const hi: V3[] = [
    [o, o, h],
    [o + t, o, h],
    [o + t, o + t, h],
    [o, o + t, h],
  ];
  const faces: V3[][] = [lo, hi];
  for (let i = 0; i < 4; i++) faces.push([lo[i]!, lo[(i + 1) % 4]!, hi[(i + 1) % 4]!, hi[i]!]);
  return faces;
}

function octahedron(r: number): V3[][] {
  const faces: V3[][] = [];
  for (const sx of [-1, 1])
    for (const sy of [-1, 1])
      for (const sz of [-1, 1]) faces.push([[sx * r, 0, 0], [0, sy * r, 0], [0, 0, sz * r]]);
  return faces;
}

const RAW: Record<ShapeKind, () => V3[][]> = {
  cube: () => box(1, 1, 1),
  box: () => box(1.5, 1, 1),
  pyramid: () => pyramid(1.1, 0.95),
  prism: () =>
    extrude(
      [
        [0, 0],
        [1.1, 0],
        [0.55, 0.55 * Math.sqrt(3)],
      ],
      1.4,
    ),
  house: () =>
    extrude(
      [
        [0, 0],
        [1, 0],
        [1, 0.62],
        [0.5, 1.12],
        [0, 0.62],
      ],
      1.3,
    ),
  frustum: () => frustum(1.25, 0.65, 0.75),
  octahedron: () => octahedron(0.8),
  chamfer: () =>
    extrude(
      [
        [0, 0],
        [1.2, 0],
        [1.2, 0.55],
        [0.88, 0.87],
        [0.32, 0.87],
        [0, 0.55],
      ],
      1.3,
    ),
  lshape: () =>
    extrude(
      [
        [0, 0],
        [1.25, 0],
        [1.25, 0.5],
        [0.5, 0.5],
        [0.5, 1.25],
        [0, 1.25],
      ],
      0.85,
    ),
  vnotch: () =>
    extrude(
      [
        [0, 0],
        [1.4, 0],
        [1.4, 0.95],
        [0.7, 0.42],
        [0, 0.95],
      ],
      0.9,
    ),
  step: () =>
    extrude(
      [
        [0, 0],
        [1.5, 0],
        [1.5, 0.45],
        [1.0, 0.45],
        [1.0, 0.9],
        [0.5, 0.9],
        [0.5, 1.35],
        [0, 1.35],
      ],
      0.85,
    ),
};

// ── inside / outside ────────────────────────────────────────────────────────

const RAY: V3 = norm([0.2718, 0.5772, 0.7711]);

/** Ray parity: is p inside the closed polyhedron? */
export function insideSolid(faces: V3[][], p: V3): boolean {
  let hits = 0;
  for (const f of faces) {
    const fr = planeFrame(f);
    const den = dot(RAY, fr.n);
    if (Math.abs(den) < 1e-12) continue;
    const t = dot(sub(f[0]!, p), fr.n) / den;
    if (t <= 1e-9) continue;
    const q = add(p, scale(RAY, t));
    if (inPoly(to2(fr, q), f.map((v) => to2(fr, v)))) hits++;
  }
  return hits % 2 === 1;
}

/** Orient every face so its Newell normal points out of the solid. */
function orient(faces: V3[][]): V3[][] {
  return faces.map((f) => {
    const fr = planeFrame(f);
    const ps = f.map((v) => to2(fr, v));
    const probe = probes(ps, 1e-3)[0] ?? ps[0]!;
    const p = add(add(fr.o, add(scale(fr.u, probe[0]), scale(fr.v, probe[1]))), scale(fr.n, 1e-4));
    return insideSolid(faces, p) ? f.slice().reverse() : f;
  });
}

const snap6 = (v: V3): V3 => v.map((x) => Math.round(x * 1e6) / 1e6 + 0) as V3;

const cache = new Map<ShapeKind, Shape>();

/** The blank solid of a kind, centred on its vertex centroid, faces oriented outward. */
export function shapeOf(kind: ShapeKind): Shape {
  const hit = cache.get(kind);
  if (hit) return hit;
  const raw = RAW[kind]();
  const verts = uniqueVerts(raw);
  const c = vertexMean(verts);
  const faces = orient(raw.map((f) => f.map((v) => snap6(sub(v, c)))));
  const convex = faces.every((f) => {
    const n = newell(f);
    return faces.every((g) => g.every((v) => dot(sub(v, f[0]!), n) < 1e-6));
  });
  const s: Shape = { kind, faces, convex };
  cache.set(kind, s);
  return s;
}

export function uniqueVerts(faces: V3[][]): V3[] {
  const out: V3[] = [];
  for (const f of faces) for (const v of f) if (!out.some((w) => near(v, w))) out.push(v);
  return out;
}

export const near = (a: V3, b: V3, eps = 1e-5) =>
  Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps && Math.abs(a[2] - b[2]) < eps;

/** Signed volume (positive when every face points outward). */
export function volume(faces: V3[][]): number {
  let v = 0;
  for (const f of faces) {
    const n = newell(f);
    let s: V3 = [0, 0, 0];
    for (let i = 0; i < f.length; i++) s = add(s, cross(f[i]!, f[(i + 1) % f.length]!));
    const area = dot(s, n) / 2;
    v += (area * dot(n, polyCentroid(f))) / 3;
  }
  return v;
}

/** Every edge is shared by exactly two faces, traversed in opposite directions. */
export function isClosedManifold(faces: V3[][]): boolean {
  const k = (v: V3) => v.map((x) => Math.round(x * 1e4)).join(',');
  const dir = new Map<string, number>();
  for (const f of faces)
    for (let i = 0; i < f.length; i++) {
      const e = `${k(f[i]!)}>${k(f[(i + 1) % f.length]!)}`;
      dir.set(e, (dir.get(e) ?? 0) + 1);
    }
  for (const [e, n] of dir) {
    if (n !== 1) return false;
    const [a, b] = e.split('>');
    if (dir.get(`${b}>${a}`) !== 1) return false;
  }
  return true;
}

/** Thai names, for the UI and the review. */
export const SHAPE_TH: Record<ShapeKind, string> = {
  cube: 'ลูกบาศก์',
  box: 'กล่องสี่เหลี่ยม',
  pyramid: 'พีระมิดฐานสี่เหลี่ยม',
  prism: 'ปริซึมสามเหลี่ยม',
  house: 'ทรงบ้าน',
  frustum: 'พีระมิดยอดตัด',
  octahedron: 'ทรงแปดหน้า',
  chamfer: 'กล่องลบมุม',
  lshape: 'ทรงตัว L',
  vnotch: 'ทรงร่อง V',
  step: 'ทรงขั้นบันได',
};
