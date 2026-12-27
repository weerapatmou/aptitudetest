// Polygons for a static drawing (shared by the React view and the PDF sheet)
// and for moving scenes (review animation, 3D view).

import { matToQuat, quatToMat, type Quat } from '@/rotated-block-puzzle/generate/vec';
import type { Piece } from './poly';
import {
  ACCENT_EDGE,
  EDGE,
  MARK,
  UNIT,
  buildFaces,
  cameraMat,
  faceRanks,
  imToMat,
  movingFill,
  staticFaces,
  staticFill,
  staticViewBox,
  type Inst,
  type Mat3,
  type Vec3,
} from './render';

export type Poly = { key: string; pts: string; fill: string; stroke: string; sw: number };
export type Dot = { key: string; x: number; y: number };

const ptsStr = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/** Edge width in drawing units (≈1.3 px at 36 px per cube edge). */
export const EDGE_W = 3.6;
const MARK_W = 11;

/** A piece turned by lattice rotation `rot`, seen from `view`; `marks` outlined in the warning colour. */
export function staticDrawing(piece: Piece, rot: number, view: number, marks?: readonly number[]) {
  const faces = staticFaces(piece, rot, view);
  const ranks = faceRanks(faces);
  const marked = new Set(marks ?? []);
  const polys: Poly[] = [];
  const dots: Dot[] = [];
  faces.forEach((f, i) => {
    const m = marked.has(f.block);
    polys.push({
      key: `${f.block}-${i}`,
      pts: ptsStr(f.pts),
      fill: staticFill(f.tone, ranks[i]!),
      stroke: m ? MARK : EDGE,
      sw: m ? MARK_W : EDGE_W,
    });
  });
  // One dot per marked cube, on its largest drawn face (drawn last, on top).
  for (const b of marked) {
    let best: { a: number; x: number; y: number } | null = null;
    for (const f of faces) {
      if (f.block !== b) continue;
      const a = Math.abs(f.n[2]);
      const x = f.pts.reduce((s, p) => s + p[0], 0) / 4;
      const y = f.pts.reduce((s, p) => s + p[1], 0) / 4;
      if (!best || a > best.a) best = { a, x, y };
    }
    if (best) dots.push({ key: `d${b}`, x: best.x, y: best.y });
  }
  return { viewBox: staticViewBox(faces), polys, dots };
}

export function drawingSvgString(d: ReturnType<typeof staticDrawing>, size: number): string {
  const polys = d.polys
    .map((p) => `<polygon points="${p.pts}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linejoin="round"/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.viewBox}" width="${size}" height="${size}">${polys}</svg>`;
}

// ---- Moving scenes ----------------------------------------------------------------

export function slerp(a: Quat, b: Quat, t: number): Quat {
  let [bw, bx, by, bz] = b;
  let cos = a[0] * bw + a[1] * bx + a[2] * by + a[3] * bz;
  if (cos < 0) {
    cos = -cos;
    bw = -bw;
    bx = -bx;
    by = -by;
    bz = -bz;
  }
  let k0: number;
  let k1: number;
  if (cos > 0.9995) {
    k0 = 1 - t;
    k1 = t;
  } else {
    const th = Math.acos(cos);
    const s = Math.sin(th);
    k0 = Math.sin((1 - t) * th) / s;
    k1 = Math.sin(t * th) / s;
  }
  const q: Quat = [a[0] * k0 + bw * k1, a[1] * k0 + bx * k1, a[2] * k0 + by * k1, a[3] * k0 + bz * k1];
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

export const rotQuat = (rot: number): Quat => matToQuat(imToMat(rot));
export { quatToMat };

export const centroidOf = (p: Piece): Vec3 => {
  const s: Vec3 = [0, 0, 0];
  for (const b of p) for (let k = 0; k < 3; k++) s[k] += b.p[k]! + 0.5;
  return [s[0] / p.length, s[1] / p.length, s[2] / p.length];
};

/** Polygons of a moving scene (continuous shading), in a fixed box of `half` cube units. */
export function sceneDrawing(insts: readonly Inst[], cam: Mat3) {
  const faces = buildFaces(insts, cam);
  return faces.map((f, i): Poly => {
    const inst = insts[f.inst]!;
    const m = inst.marks?.has(f.block);
    return {
      key: `${f.inst}-${f.block}-${i}`,
      pts: ptsStr(f.pts),
      fill: movingFill(f.tone, f.lam),
      stroke: m ? MARK : inst.accent ? ACCENT_EDGE : EDGE,
      sw: m ? MARK_W : inst.accent ? 7 : EDGE_W,
    };
  });
}

/** Camera for moving scenes: the front-right view, then turned about the screen axes by a user rotation. */
export const sceneCamera = (user?: Mat3): Mat3 => {
  const base = cameraMat(-32, 28);
  if (!user) return base;
  const r = new Array(9).fill(0) as number[];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i * 3 + j] += user[i * 3 + k]! * base[k * 3 + j]!;
  return r as unknown as Mat3;
};

export const SCENE_UNIT = UNIT;
