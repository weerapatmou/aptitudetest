// Orthographic renderer for painted pieces (pure TS geometry, no DOM).
//
// A drawing turns the piece by any rotation matrix (non-lattice) about its
// centroid and projects it orthographically (view space: x right, y up, z
// towards the viewer). Every unit cube is shrunk to SCALE around its centre,
// so small gaps show between neighbours, and all of its front-facing faces
// are drawn — faces between neighbours peek through the gaps, grey.
//
// Drawing order is the painter's algorithm: cubes far → near by centre depth,
// then faces by depth within a cube. This is exact for disjoint equal cubes
// on a lattice under orthographic projection: if cube A hides part of cube B,
// then along every axis where their centres differ the view ray runs from B's
// slab to A's, so each term of w·(cA − cB) is positive and A's centre is
// nearer. Within one convex cube the front faces never overlap. The tests
// check it against a sampled z-buffer anyway.

import { matApply, matMul, type Mat3, type Quat, type Vec3 } from '@/rotated-block-puzzle/generate/vec';
import { DIRS, type PPiece } from './paint';

export type { Mat3, Quat, Vec3 };
export type Pt = [number, number];

/** Drawing units per cube edge (SVG user units). */
export const UNIT = 100;
/** Cube size around its centre (1 = touching): the gaps. */
export const SCALE = 0.86;

export const BLUE = '#1F6FD1';
export const GREY = '#5E6875';
export const EDGE = '#141b26';
export const MARK = '#F07C1A';
export const ACCENT_EDGE = '#0f9f6e';

/** One piece in a scene: turned by `m` about `pivot`, then moved by `offset` (world units). */
export type Inst = {
  piece: PPiece;
  m: Mat3;
  pivot: Vec3;
  offset: Vec3;
  /** Cubes outlined in the warning colour. */
  markCubes?: ReadonlySet<number>;
  /** Faces "cube:dir" outlined in the warning colour. */
  markFaces?: ReadonlySet<string>;
  /** Outline every cube of this piece in the accent colour (review: "the answer"). */
  accent?: boolean;
};

export type Face = {
  inst: number;
  cube: number;
  /** Direction index (DIRS) in the piece's own frame. */
  dir: number;
  blue: boolean;
  v3: Vec3[];
  /** SVG points (y down), drawing units. */
  pts: Pt[];
  n: Vec3;
  /** Depth of the cube centre (bigger = nearer). */
  depth: number;
  fdepth: number;
  lam: number;
};

/** Key light in view space: upper left, towards the viewer. */
const LIGHT: Vec3 = (() => {
  const l: Vec3 = [-0.45, 0.8, 0.5];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();
const lambert = (n: Vec3) => n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];

export const centroidOf = (p: PPiece): Vec3 => {
  const s: Vec3 = [0, 0, 0];
  for (const b of p) for (let k = 0; k < 3; k++) s[k] += b.p[k]! + 0.5;
  return [s[0] / p.length, s[1] / p.length, s[2] / p.length];
};

const ID: Mat3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/** Front-facing faces of every cube, far → near. */
export function buildFaces(insts: readonly Inst[], cam: Mat3 = ID): Face[] {
  type Cube = { depth: number; faces: Face[]; order: number };
  const cubes: Cube[] = [];
  const h = SCALE / 2;
  insts.forEach((inst, ii) => {
    const M = matMul(cam, inst.m);
    const o = matApply(cam, [inst.pivot[0] + inst.offset[0], inst.pivot[1] + inst.offset[1], inst.pivot[2] + inst.offset[2]]);
    const toView = (p: Vec3): Vec3 => {
      const q = matApply(M, [p[0] - inst.pivot[0], p[1] - inst.pivot[1], p[2] - inst.pivot[2]]);
      return [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
    };
    inst.piece.forEach((b, bi) => {
      const c: Vec3 = [b.p[0] + 0.5, b.p[1] + 0.5, b.p[2] + 0.5];
      const centre = toView(c);
      const faces: Face[] = [];
      DIRS.forEach((d, di) => {
        const n = matApply(M, [d[0], d[1], d[2]]);
        if (n[2] <= 1e-6) return;
        const k = d.findIndex((x) => x !== 0);
        const s = d[k]!;
        const u = (k + 1) % 3;
        const v = (k + 2) % 3;
        const corner = (du: number, dv: number): Vec3 => {
          const p: Vec3 = [c[0], c[1], c[2]];
          p[k] += s * h;
          p[u] += du * h;
          p[v] += dv * h;
          return toView(p);
        };
        const v3 = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
        faces.push({
          inst: ii,
          cube: bi,
          dir: di,
          blue: !!(b.m & (1 << di)),
          v3,
          pts: v3.map((p) => [p[0] * UNIT, -p[1] * UNIT] as Pt),
          n,
          depth: centre[2],
          fdepth: (v3[0]![2] + v3[2]![2]) / 2,
          lam: lambert(n),
        });
      });
      faces.sort((a, b) => a.fdepth - b.fdepth);
      cubes.push({ depth: centre[2], faces, order: cubes.length });
    });
  });
  cubes.sort((a, b) => a.depth - b.depth || a.order - b.order);
  return cubes.flatMap((c) => c.faces);
}

/** A static drawing: the piece turned by `m` about its centroid, no camera. */
export function staticFaces(piece: PPiece, m: Mat3): Face[] {
  return buildFaces([{ piece, m, pivot: centroidOf(piece), offset: [0, 0, 0] }]);
}

export function facesBox(faces: readonly Face[]): { cx: number; cy: number; w: number; h: number } {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const f of faces)
    for (const [x, y] of f.pts) {
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}

/** Half-size (drawing units) of the square box a drawing needs. */
export const halfOf = (faces: readonly Face[]) => {
  const b = facesBox(faces);
  return Math.max(b.w, b.h) / 2;
};

/** SVG viewBox centring the drawing in a box of half-size `half` (one scale for every drawing of an item). */
export function viewBoxOf(faces: readonly Face[], half: number): string {
  const b = facesBox(faces);
  return `${(b.cx - half).toFixed(1)} ${(b.cy - half).toFixed(1)} ${(2 * half).toFixed(1)} ${(2 * half).toFixed(1)}`;
}

// ---- Colours -------------------------------------------------------------------

const hex = (s: string) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const BLUE_RGB = hex(BLUE);
const GREY_RGB = hex(GREY);

/** Face fill: blue or grey, lighter the more the face points at the light. */
export function faceFill(blue: boolean, lam: number): string {
  const t = Math.max(0, Math.min(1, (lam + 0.25) / 1.2));
  const f = 0.8 + 0.42 * t; // 0.80 (turned away) … 1.22 (lit)
  const c = (blue ? BLUE_RGB : GREY_RGB).map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ---- Rasterisation (visibility gate, readable faces, painter check) ------------------

type Raster = { vis: Int32Array; area: Int32Array; pid: Int32Array; zid: Int32Array; px: number };

function rasterise(faces: readonly Face[], px: number): Raster {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const f of faces)
    for (const p of f.v3) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
    }
  const w = Math.ceil((x1 - x0) * px) + 1;
  const h = Math.ceil((y1 - y0) * px) + 1;
  const pid = new Int32Array(w * h).fill(-1);
  const zid = new Int32Array(w * h).fill(-1);
  const depth = new Float64Array(w * h).fill(-Infinity);
  const area = new Int32Array(faces.length);
  const OX = 0.5 + 0.0137;
  const OY = 0.5 + 0.0071;
  faces.forEach((f, fi) => {
    const xs = f.v3.map((p) => (p[0] - x0) * px);
    const ys = f.v3.map((p) => (y1 - p[1]) * px);
    const [nx, ny, nz] = f.n;
    const p0 = f.v3[0]!;
    const j0 = Math.max(0, Math.floor(Math.min(...ys)));
    const j1 = Math.min(h - 1, Math.ceil(Math.max(...ys)));
    for (let j = j0; j <= j1; j++) {
      const sy = j + OY;
      let xl = Infinity;
      let xr = -Infinity;
      for (let e = 0; e < 4; e++) {
        const ax = xs[e]!;
        const ay = ys[e]!;
        const bx = xs[(e + 1) % 4]!;
        const by = ys[(e + 1) % 4]!;
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) {
          const x = ax + ((sy - ay) * (bx - ax)) / (by - ay);
          if (x < xl) xl = x;
          if (x > xr) xr = x;
        }
      }
      if (xl > xr) continue;
      const ia = Math.max(0, Math.ceil(xl - OX));
      const ib = Math.min(w - 1, Math.floor(xr - OX));
      for (let i = ia; i <= ib; i++) {
        area[fi]++;
        const k = j * w + i;
        pid[k] = fi; // painter: later faces overwrite
        const z = p0[2] - (nx * (x0 + (i + OX) / px - p0[0]) + ny * (y1 - sy / px - p0[1])) / nz;
        if (z > depth[k]!) {
          depth[k] = z;
          zid[k] = fi;
        }
      }
    }
  });
  const vis = new Int32Array(faces.length);
  for (const v of zid) if (v >= 0) vis[v]++;
  return { vis, area, pid, zid, px };
}

/** Face counts as "seen" for the gate when its projected area is at least this share of a full face. */
export const GATE_MIN_FACING = 0.25;
/** A face's colour counts as readable when it faces the viewer this much and this share of it shows. */
export const READ_MIN_FACING = 0.2;
export const READ_MIN_VISIBLE = 0.4;

export type Visibility = {
  /** Per cube of instance 0: best visible fraction of one not-edge-on face. */
  cubeBest: number[];
  /** Per cube: bit mask (own-frame directions) of faces whose colour is readable. */
  known: number[];
  /** Per face: visible fraction. */
  faceVis: number[];
};

export function visibility(faces: readonly Face[], cubeCount: number, px: number): Visibility {
  const r = rasterise(faces, px);
  const cubeBest = new Array<number>(cubeCount).fill(0);
  const known = new Array<number>(cubeCount).fill(0);
  const faceVis = faces.map((_, fi) => (r.area[fi]! ? r.vis[fi]! / r.area[fi]! : 0));
  faces.forEach((f, fi) => {
    if (f.inst !== 0) return;
    const v = faceVis[fi]!;
    if (f.n[2] >= GATE_MIN_FACING) cubeBest[f.cube] = Math.max(cubeBest[f.cube]!, v);
    if (f.n[2] >= READ_MIN_FACING && v >= READ_MIN_VISIBLE) known[f.cube] |= 1 << f.dir;
  });
  return { cubeBest, known, faceVis };
}

/** Painter's order vs z-buffer: share of covered pixels where they disagree (tests). */
export function painterMismatch(faces: readonly Face[], px: number): number {
  const r = rasterise(faces, px);
  let bad = 0;
  let tot = 0;
  for (let k = 0; k < r.pid.length; k++) {
    if (r.zid[k]! < 0) continue;
    tot++;
    if (r.pid[k] !== r.zid[k]) bad++;
  }
  return tot ? bad / tot : 0;
}
