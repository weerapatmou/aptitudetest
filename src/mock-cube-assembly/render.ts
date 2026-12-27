// Orthographic renderer for coloured pieces (pure TS, no DOM).
//
// Camera: a generic axonometric view from above (not exact isometric, so no
// two lattice directions project onto one line). Static drawings turn the
// piece by a lattice rotation first; the review's animation and 3D view turn
// pieces by any rotation. Drawing order is the painter's algorithm by cube
// centre depth — exact for disjoint unit cubes of one rigid piece under an
// orthographic camera (the tests check it against a z-buffer).
//
// Fill = the cube's layer colour (light / mid / dark), shaded a little by how
// its face points (static drawings: three fixed steps; moving ones:
// continuous). The steps between layers are far larger than the shading
// steps, so a cube's layer always reads first.

import { matApply, matMul, type Mat3, type Vec3 } from '@/rotated-block-puzzle/generate/vec';
import { ROTS, type Piece, type Tone } from './poly';

export type { Mat3, Vec3 };
export type Pt = [number, number];

/** Drawing units per cube edge (SVG user units). */
export const UNIT = 100;
const DEG = Math.PI / 180;
const rotX = (a: number): Mat3 => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
const rotY = (a: number): Mat3 => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];

/** Camera: look down by `el`, from the front-right (az < 0) or front-left (az > 0). */
export const cameraMat = (azDeg: number, elDeg: number): Mat3 => matMul(rotX(elDeg * DEG), rotY(azDeg * DEG));

/** The camera views a static drawing may use (front-right / front-left, from above). */
export const VIEWS: readonly { az: number; el: number }[] = [
  { az: -32, el: 28 },
  { az: 32, el: 28 },
];
export const viewMat = (v: number) => cameraMat(VIEWS[v]!.az, VIEWS[v]!.el);

/**
 * Half-size of the square box every static drawing sits in, in cube units.
 * Any piece in any lattice pose fits a 3×3×3 box, so the widest projection
 * of that box in the two views (plus a hair of margin) holds every drawing
 * centred on its own bounding box: one box, one scale.
 */
export const BOX_HALF = (() => {
  let h = 0;
  for (let v = 0; v < VIEWS.length; v++) {
    const m = viewMat(v);
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      const p = matApply(m, [i & 1 ? 3 : 0, i & 2 ? 3 : 0, i & 4 ? 3 : 0]);
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
    }
    h = Math.max(h, (x1 - x0) / 2, (y1 - y0) / 2);
  }
  return h + 0.06;
})();

export const imToMat = (r: number): Mat3 => ROTS[r]!.flat() as Mat3;

/** One piece in a scene: turned by `m` about `pivot`, then moved by `offset` (world units). */
export type Inst = {
  piece: Piece;
  m: Mat3;
  pivot: Vec3;
  offset: Vec3;
  /** Block indices drawn with the warning outline. */
  marks?: ReadonlySet<number>;
  /** Outline every block of this piece in the accent colour (review: "the answer"). */
  accent?: boolean;
};

export type Face = {
  inst: number;
  block: number;
  tone: Tone;
  /** View-space corners. */
  v3: Vec3[];
  /** SVG points (y down), drawing units. */
  pts: Pt[];
  /** View-space normal. */
  n: Vec3;
  /** View-space depth of the cube centre (bigger = nearer). */
  depth: number;
  lam: number;
};

/** Key light in view space: upper left, towards the viewer. */
const LIGHT: Vec3 = (() => {
  const l: Vec3 = [-0.4, 0.85, 0.45];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();
const lambert = (n: Vec3) => n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];

const FACE_DIRS: Vec3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

/** Visible faces of every exposed cube face, far → near. */
export function buildFaces(insts: readonly Inst[], cam: Mat3): Face[] {
  type Cube = { depth: number; faces: Face[]; order: number };
  const cubes: Cube[] = [];
  insts.forEach((inst, ii) => {
    const occ = new Set(inst.piece.map((b) => b.p.join(',')));
    const M = matMul(cam, inst.m);
    const toView = (p: Vec3): Vec3 => {
      const q = matApply(M, [p[0] - inst.pivot[0], p[1] - inst.pivot[1], p[2] - inst.pivot[2]]);
      const o = matApply(cam, [inst.pivot[0] + inst.offset[0], inst.pivot[1] + inst.offset[1], inst.pivot[2] + inst.offset[2]]);
      return [q[0] + o[0], q[1] + o[1], q[2] + o[2]];
    };
    inst.piece.forEach((b, bi) => {
      const centre = toView([b.p[0] + 0.5, b.p[1] + 0.5, b.p[2] + 0.5]);
      const faces: Face[] = [];
      FACE_DIRS.forEach((d) => {
        if (occ.has(`${b.p[0] + d[0]},${b.p[1] + d[1]},${b.p[2] + d[2]}`)) return;
        const n = matApply(M, d);
        if (n[2] <= 1e-6) return;
        const k = d.findIndex((x) => x !== 0);
        const s = d[k]!;
        const u = (k + 1) % 3;
        const v = (k + 2) % 3;
        const corner = (du: number, dv: number): Vec3 => {
          const p: Vec3 = [b.p[0], b.p[1], b.p[2]];
          p[k] += s > 0 ? 1 : 0;
          p[u] += du;
          p[v] += dv;
          return toView(p);
        };
        const v3 = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
        faces.push({
          inst: ii,
          block: bi,
          tone: b.c,
          v3,
          pts: v3.map((p) => [p[0] * UNIT, -p[1] * UNIT] as Pt),
          n,
          depth: centre[2],
          lam: lambert(n),
        });
      });
      cubes.push({ depth: centre[2], faces, order: cubes.length });
    });
  });
  cubes.sort((a, b) => a.depth - b.depth || a.order - b.order);
  return cubes.flatMap((c) => c.faces);
}

/** Static drawing of one piece turned by lattice rotation `rot`, seen from view `view`. */
export function staticFaces(piece: Piece, rot: number, view: number, marks?: ReadonlySet<number>): Face[] {
  return buildFaces([{ piece, m: imToMat(rot), pivot: [0, 0, 0], offset: [0, 0, 0], marks }], viewMat(view));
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

/** SVG viewBox that centres the drawing in the shared box (one scale for every static drawing). */
export function staticViewBox(faces: readonly Face[], half = BOX_HALF): string {
  const b = facesBox(faces);
  const h = half * UNIT;
  return `${(b.cx - h).toFixed(1)} ${(b.cy - h).toFixed(1)} ${(2 * h).toFixed(1)} ${(2 * h).toFixed(1)}`;
}

// ---- Colours -------------------------------------------------------------------

/** sRGB channel (0–255) for a neutral grey of CIE lightness L*. */
function greyChannel(lStar: number): number {
  const f = (lStar + 16) / 116;
  const y = lStar > 8 ? f * f * f : lStar / 903.3;
  const c = y <= 0.0031308 ? 12.92 * y : 1.055 * Math.pow(y, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, c)) * 255);
}
const cool = (l: number) => {
  const g = greyChannel(l);
  const cl = (v: number) => Math.max(0, Math.min(255, v));
  return `rgb(${cl(g - 6)},${cl(g - 2)},${cl(g + 6)})`;
};

/** Layer lightness (CIE L*) of each tone's best-lit face: dark, mid, light. */
export const TONE_L: readonly number[] = [42, 70, 97];
/** Shading steps of the three face orientations in a static drawing (L*). */
export const SHADE_STEP = 6;
export const TONE_NAME = ['เข้ม', 'เทา', 'อ่อน'] as const;
export const LAYER_NAME = ['ล่าง', 'กลาง', 'บน'] as const;

/** Fill of a static face: tone lightness minus its orientation rank. */
export const staticFill = (tone: Tone, rank: number) => cool(TONE_L[tone]! - SHADE_STEP * rank);
/** Swatch of a tone (its lit face). */
export const toneSwatch = (tone: Tone) => cool(TONE_L[tone]!);
/** Fill of a moving face: same range, continuous in the Lambert term. */
export function movingFill(tone: Tone, lam: number) {
  const t = Math.max(0, Math.min(1, (lam + 0.1) / 1.0));
  return cool(TONE_L[tone]! - 2 * SHADE_STEP * (1 - t));
}

/** Rank (0 = most lit) of each face among the distinct visible normals. */
export function faceRanks(faces: readonly Face[]): number[] {
  const normals: { n: Vec3; lam: number }[] = [];
  const idx = faces.map((f) => {
    let j = normals.findIndex((x) => Math.abs(x.n[0] - f.n[0]) + Math.abs(x.n[1] - f.n[1]) + Math.abs(x.n[2] - f.n[2]) < 1e-6);
    if (j < 0) {
      normals.push({ n: f.n, lam: f.lam });
      j = normals.length - 1;
    }
    return j;
  });
  const rankOf = normals.map((x) => normals.filter((y) => y.lam > x.lam + 1e-9).length);
  return idx.map((j) => Math.min(2, rankOf[j]!));
}

export const EDGE = '#1a2332';
export const MARK = '#e0711b';
export const ACCENT_EDGE = '#1d6fd6';

// ---- Rasterisation (visibility gate) ------------------------------------------

/**
 * Per block of instance 0: the best visible fraction of a single face (z-buffer
 * at `px` pixels per cube unit), counting only faces that are not edge-on
 * (projected area ≥ 0.25 unit²). Pixel centres are offset by a small
 * irrational amount so they rarely land exactly on a shared edge.
 */
export function blockVisibility(faces: readonly Face[], blockCount: number, px: number): number[] {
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
  const id = new Int32Array(w * h).fill(-1);
  const depth = new Float64Array(w * h).fill(-Infinity);
  const area = new Int32Array(faces.length);
  const OX = 0.5 + 0.0137;
  const OY = 0.5 + 0.0071;
  faces.forEach((f, fi) => {
    const xs = f.v3.map((p) => (p[0] - x0) * px);
    const ys = f.v3.map((p) => (y1 - p[1]) * px);
    const j0 = Math.max(0, Math.floor(Math.min(...ys)));
    const j1 = Math.min(h - 1, Math.ceil(Math.max(...ys)));
    const [nx, ny, nz] = f.n;
    const p0 = f.v3[0]!;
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
        const vx = x0 + (i + OX) / px;
        const vy = y1 - sy / px;
        const z = p0[2] - (nx * (vx - p0[0]) + ny * (vy - p0[1])) / nz;
        const k = j * w + i;
        if (z > depth[k]!) {
          depth[k] = z;
          id[k] = fi;
        }
      }
    }
  });
  const vis = new Int32Array(faces.length);
  for (const v of id) if (v >= 0) vis[v]++;
  const best = new Array<number>(blockCount).fill(0);
  faces.forEach((f, fi) => {
    if (f.inst !== 0) return;
    const a = area[fi]!;
    if (a / (px * px) < 0.25) return;
    best[f.block] = Math.max(best[f.block]!, vis[fi]! / a);
  });
  return best;
}

/** Painter's order vs z-buffer: fraction of pixels where they disagree (tests). */
export function painterMismatch(faces: readonly Face[], px: number): number {
  // Painter: later faces overwrite. Z-buffer: nearest plane. Compare ids.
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
  const OX = 0.5 + 0.0137;
  const OY = 0.5 + 0.0071;
  faces.forEach((f, fi) => {
    const xs = f.v3.map((p) => (p[0] - x0) * px);
    const ys = f.v3.map((p) => (y1 - p[1]) * px);
    const [nx, ny, nz] = f.n;
    const p0 = f.v3[0]!;
    for (let j = Math.max(0, Math.floor(Math.min(...ys))); j <= Math.min(h - 1, Math.ceil(Math.max(...ys))); j++) {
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
          xl = Math.min(xl, x);
          xr = Math.max(xr, x);
        }
      }
      if (xl > xr) continue;
      for (let i = Math.max(0, Math.ceil(xl - OX)); i <= Math.min(w - 1, Math.floor(xr - OX)); i++) {
        const k = j * w + i;
        pid[k] = fi;
        const z = p0[2] - (nx * (x0 + (i + OX) / px - p0[0]) + ny * (y1 - sy / px - p0[1])) / nz;
        if (z > depth[k]!) {
          depth[k] = z;
          zid[k] = fi;
        }
      }
    }
  });
  let bad = 0;
  let tot = 0;
  for (let k = 0; k < pid.length; k++) {
    if (zid[k]! < 0) continue;
    tot++;
    if (pid[k] !== zid[k]) {
      // Same plane & tone (coplanar neighbours) is not a visible error.
      const a = faces[pid[k]!]!;
      const b = faces[zid[k]!]!;
      const coplanar = a.tone === b.tone && Math.abs(a.n[0] - b.n[0]) + Math.abs(a.n[1] - b.n[1]) + Math.abs(a.n[2] - b.n[2]) < 1e-6;
      if (!coplanar) bad++;
    }
  }
  return tot ? bad / tot : 0;
}

export const rotOf = (r: number) => ROTS[r]!;
