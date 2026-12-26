// Orthographic renderer for arm figures (pure TS, no DOM).
//
// A pose is a quaternion applied to the figure's cube centres taken relative
// to their centroid. View space: x right, y up, z towards the viewer; the
// drawing drops z. The camera is generic — poses are arbitrary rotations and
// the gate (pose.ts) keeps every lattice direction off the view axis — so no
// lattice direction collapses the way the old isometric (1,1,1) view did.
//
// Drawing order is the painter's algorithm by cube-centre depth. For disjoint
// unit cubes on a lattice under orthographic projection this order is exact;
// `rasterize` + the tests check it against a z-buffer.

import type { Cell } from './figure';
import { cellKey } from './figure';
import { quatToMat, matApply, type Quat, type Vec3, type Mat3 } from './vec';

export type Pt = [number, number];
export type EdgeKind = 'silhouette' | 'crease' | 'seam';

export type DrawFace = {
  cube: number;
  /** Lattice normal (one of ±e_k). */
  normal: Vec3;
  /** Normal in view space. */
  viewNormal: Vec3;
  /** Projected corners (view x, y; y up). */
  pts: Pt[];
  /** One view-space corner, for the plane equation. */
  p0: Vec3;
  edges: { a: Pt; b: Pt; kind: EdgeKind }[];
};

export type DrawCube = { cube: number; depth: number; centre: Vec3; faces: DrawFace[] };

export type Scene = {
  /** Cubes far → near (painter's order). */
  cubes: DrawCube[];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  /** View-space position of the figure's centroid offset (always 0,0,0). */
  rot: Mat3;
};

const AXES: Vec3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** Centroid of the cube centres. */
export function centroid(cells: readonly Cell[]): Vec3 {
  const s: Vec3 = [0, 0, 0];
  for (const c of cells) {
    s[0] += c[0] + 0.5;
    s[1] += c[1] + 0.5;
    s[2] += c[2] + 0.5;
  }
  return [s[0] / cells.length, s[1] / cells.length, s[2] / cells.length];
}

/** A canonical (lattice) point → view space under rotation matrix `m` about the centroid `c`. */
export function toView(m: Mat3, c: Vec3, p: Vec3): Vec3 {
  return matApply(m, [p[0] - c[0], p[1] - c[1], p[2] - c[2]]);
}

/**
 * Build the drawable scene for `cells` in pose `q`. Only exposed, front-facing
 * faces are emitted. Each face edge is classed:
 *  - silhouette: the surface folds away from the viewer there (outline);
 *  - crease: a visible fold between two visible faces;
 *  - seam: the face continues flat into the next cube (faint line).
 */
export function buildScene(cells: readonly Cell[], q: Quat): Scene {
  const m = quatToMat(q);
  const c = centroid(cells);
  const occ = new Set(cells.map(cellKey));
  const has = (p: readonly number[]) => occ.has(cellKey(p));
  const viewDir = (n: readonly number[]) => matApply(m, [n[0]!, n[1]!, n[2]!]);
  const front = (n: readonly number[]) => viewDir(n)[2] > 1e-9;

  const cubes: DrawCube[] = cells.map((cell, idx) => {
    const centre = toView(m, c, [cell[0] + 0.5, cell[1] + 0.5, cell[2] + 0.5]);
    const faces: DrawFace[] = [];
    for (let k = 0; k < 3; k++) {
      for (const s of [1, -1]) {
        const n = [0, 0, 0];
        n[k] = s;
        if (has([cell[0] + n[0]!, cell[1] + n[1]!, cell[2] + n[2]!])) continue; // internal face
        if (!front(n)) continue;
        const u = (k + 1) % 3;
        const v = (k + 2) % 3;
        const corner = (du: number, dv: number): Vec3 => {
          const p: Vec3 = [cell[0], cell[1], cell[2]];
          p[k] += s > 0 ? 1 : 0;
          p[u] += du;
          p[v] += dv;
          return toView(m, c, p);
        };
        const vs = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
        const pts = vs.map((p) => [p[0], p[1]] as Pt);
        // Outward in-plane direction of each edge (0-1: −v, 1-2: +u, 2-3: +v, 3-0: −u).
        const outs: [number, number][] = [
          [v, -1],
          [u, 1],
          [v, 1],
          [u, -1],
        ];
        const edges = outs.map(([ax, sg], i) => {
          const off = [0, 0, 0];
          off[ax] = sg;
          const side = [cell[0] + off[0]!, cell[1] + off[1]!, cell[2] + off[2]!];
          const diag = [side[0]! + n[0]!, side[1]! + n[1]!, side[2]! + n[2]!];
          let neighbourNormal: number[];
          let kind: EdgeKind;
          if (has(diag)) {
            neighbourNormal = off.map((x) => -x); // concave fold into the next cube
            kind = front(neighbourNormal) ? 'crease' : 'silhouette';
          } else if (has(side)) {
            kind = 'seam'; // same plane continues
          } else {
            neighbourNormal = off; // convex fold over this cube's own edge
            kind = front(neighbourNormal) ? 'crease' : 'silhouette';
          }
          return { a: pts[i]!, b: pts[(i + 1) % 4]!, kind };
        });
        faces.push({ cube: idx, normal: n as Vec3, viewNormal: viewDir(n), pts, p0: vs[0]!, edges });
      }
    }
    return { cube: idx, depth: centre[2], centre, faces };
  });

  cubes.sort((a, b) => a.depth - b.depth || a.cube - b.cube);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const cell of cells)
    for (let i = 0; i < 8; i++) {
      const p = toView(m, c, [cell[0] + (i & 1), cell[1] + ((i >> 1) & 1), cell[2] + ((i >> 2) & 1)]);
      minX = Math.min(minX, p[0]);
      maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    }
  return { cubes, minX, maxX, minY, maxY, rot: m };
}

/** Half-size (in cube units) of the square box that holds the drawing, centred on its bbox. */
export function halfExtent(scene: Scene): number {
  return Math.max(scene.maxX - scene.minX, scene.maxY - scene.minY) / 2;
}

/** Largest distance from the centroid to a cube corner: a box that fits the figure in any pose. */
export function boundingRadius(cells: readonly Cell[]): number {
  const c = centroid(cells);
  let r = 0;
  for (const cell of cells)
    for (let i = 0; i < 8; i++)
      r = Math.max(
        r,
        Math.hypot(cell[0] + (i & 1) - c[0], cell[1] + ((i >> 1) & 1) - c[1], cell[2] + ((i >> 2) & 1) - c[2]),
      );
  return r;
}

// ---- Lighting --------------------------------------------------------------

/** Key light in view space: upper left, towards the viewer. */
export const LIGHT: Vec3 = (() => {
  const l: Vec3 = [-0.45, 0.8, 0.55];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();

/** Lambert term in [−1, 1] for a view-space normal. */
export const lambert = (vn: Vec3) => vn[0] * LIGHT[0] + vn[1] * LIGHT[1] + vn[2] * LIGHT[2];

/**
 * Three-tone rank (0 = lit, 1 = mid, 2 = dark) for each lattice axis in pose
 * `rot`: the three visible face orientations are ranked by their Lambert term,
 * so a static drawing always shows three clearly different tones.
 */
export function toneRanks(rot: Mat3): [number, number, number] {
  const lam = AXES.map((e) => {
    const v = matApply(rot, e);
    const vn: Vec3 = v[2] >= 0 ? v : [-v[0], -v[1], -v[2]]; // the front-facing side
    return lambert(vn);
  });
  const order = [0, 1, 2].sort((a, b) => lam[b]! - lam[a]!);
  const rank: [number, number, number] = [0, 0, 0];
  order.forEach((axis, r) => (rank[axis] = r));
  return rank;
}

// ---- Rasterization (ID buffer) ---------------------------------------------

export type Raster = {
  w: number;
  h: number;
  /** Face index (into `faces`) per pixel, −1 = background. */
  id: Int32Array;
  faces: DrawFace[];
  /** Pixels each face covers when drawn alone. */
  area: Int32Array;
};

/**
 * Rasterize the scene at `px` pixels per cube unit. `mode` 'zbuffer' keeps the
 * nearest face per pixel (plane depth); 'painter' just overwrites in the
 * scene's painter's order. Pixel centres sample at a small irrational offset
 * so they rarely land exactly on a shared edge.
 */
export function rasterize(scene: Scene, px: number, mode: 'zbuffer' | 'painter' = 'zbuffer'): Raster {
  const faces = scene.cubes.flatMap((cb) => cb.faces);
  const x0 = scene.minX;
  const y1 = scene.maxY;
  const w = Math.ceil((scene.maxX - scene.minX) * px) + 1;
  const h = Math.ceil((scene.maxY - scene.minY) * px) + 1;
  const id = new Int32Array(w * h).fill(-1);
  const depth = new Float64Array(w * h).fill(-Infinity);
  const area = new Int32Array(faces.length);
  const OX = 0.5 + 0.0137;
  const OY = 0.5 + 0.0071;
  faces.forEach((f, fi) => {
    const xs = f.pts.map((p) => (p[0] - x0) * px);
    const ys = f.pts.map((p) => (y1 - p[1]) * px);
    const pts: Pt[] = xs.map((x, i) => [x, ys[i]!]);
    const i0 = Math.max(0, Math.floor(Math.min(...xs)));
    const i1 = Math.min(w - 1, Math.ceil(Math.max(...xs)));
    const j0 = Math.max(0, Math.floor(Math.min(...ys)));
    const j1 = Math.min(h - 1, Math.ceil(Math.max(...ys)));
    const [nx, ny, nz] = f.viewNormal;
    for (let j = j0; j <= j1; j++) {
      const sy = j + OY;
      // Convex polygon ∩ horizontal line = one interval [xl, xr].
      let xl = Infinity;
      let xr = -Infinity;
      for (let e = 0; e < pts.length; e++) {
        const a = pts[e]!;
        const b = pts[(e + 1) % pts.length]!;
        if ((a[1] <= sy && b[1] > sy) || (b[1] <= sy && a[1] > sy)) {
          const x = a[0] + ((sy - a[1]) * (b[0] - a[0])) / (b[1] - a[1]);
          if (x < xl) xl = x;
          if (x > xr) xr = x;
        }
      }
      if (xl > xr) continue;
      const ia = Math.max(i0, Math.ceil(xl - OX));
      const ib = Math.min(i1, Math.floor(xr - OX));
      for (let i = ia; i <= ib; i++) {
        const sx = i + OX;
        area[fi]++;
        const idx = j * w + i;
        if (mode === 'painter') {
          id[idx] = fi;
          continue;
        }
        // View-space point on the face plane under this pixel.
        const vx = x0 + sx / px;
        const vy = y1 - sy / px;
        const z = f.p0[2] - (nx * (vx - f.p0[0]) + ny * (vy - f.p0[1])) / nz;
        if (z > depth[idx]!) {
          depth[idx] = z;
          id[idx] = fi;
        }
      }
    }
  });
  return { w, h, id, faces, area };
}

export type CubeVisibility = {
  /** Best single-face visible fraction (visible px / that face's px). */
  bestFace: number;
  /** Projected area (unit²) of that best face. */
  bestFaceArea: number;
  /** Visible px / px of all the cube's faces drawn alone. */
  total: number;
};

/** Per-cube visibility from a z-buffer raster. */
export function cubeVisibility(r: Raster, cubeCount: number, px: number): CubeVisibility[] {
  const visible = new Int32Array(r.faces.length);
  for (const v of r.id) if (v >= 0) visible[v]++;
  const out: CubeVisibility[] = Array.from({ length: cubeCount }, () => ({ bestFace: 0, bestFaceArea: 0, total: 0 }));
  const sumAll = new Array<number>(cubeCount).fill(0);
  const sumVis = new Array<number>(cubeCount).fill(0);
  r.faces.forEach((f, fi) => {
    const a = r.area[fi]!;
    if (a === 0) return;
    sumAll[f.cube] += a;
    sumVis[f.cube] += visible[fi]!;
    const frac = visible[fi]! / a;
    const o = out[f.cube]!;
    // Only faces that are not nearly edge-on count as "showing a face".
    const unitArea = a / (px * px);
    if (unitArea >= 0.25 && frac > o.bestFace) {
      o.bestFace = frac;
      o.bestFaceArea = unitArea;
    }
  });
  out.forEach((o, i) => (o.total = sumAll[i]! > 0 ? sumVis[i]! / sumAll[i]! : 0));
  return out;
}
