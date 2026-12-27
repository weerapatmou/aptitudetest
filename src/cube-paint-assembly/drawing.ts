// Polygons for static drawings (React view and PDF sheet) and for moving
// scenes (review animation, draggable 3D view).

import { matMul, quatToMat, type Quat } from '@/rotated-block-puzzle/generate/vec';
import type { PPiece } from './paint';
import { ACCENT_EDGE, EDGE, MARK, buildFaces, faceFill, staticFaces, viewBoxOf, visibility, type Inst, type Mat3 } from './render';

export type Poly = { key: string; pts: string; fill: string; stroke: string; sw: number };

const ptsStr = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/** Edge width in drawing units (≈1.2 px at ≈ 45 px per cube edge). */
export const EDGE_W = 2.6;
const MARK_W = 9;

export type Marks = { cubes?: readonly number[]; faces?: readonly (readonly [number, number])[] };

/**
 * A piece turned by `q` about its centroid, in a box of half-size `half`.
 * Marked cubes / faces get an orange outline, redrawn on top where the face
 * shows (≥ 30% visible), so a mark is never hidden by its own neighbours.
 */
export function staticDrawing(piece: PPiece, q: Quat, half: number, marks?: Marks) {
  const faces = staticFaces(piece, quatToMat(q));
  const polys: Poly[] = faces.map((f, i) => ({
    key: `${f.cube}-${f.dir}-${i}`,
    pts: ptsStr(f.pts),
    fill: faceFill(f.blue, f.lam),
    stroke: EDGE,
    sw: EDGE_W,
  }));
  const overlay: Poly[] = [];
  const mc = new Set(marks?.cubes ?? []);
  const mf = new Set((marks?.faces ?? []).map(([c, d]) => `${c}:${d}`));
  if (mc.size || mf.size) {
    const vis = visibility(faces, piece.length, 16).faceVis;
    faces.forEach((f, i) => {
      if (!(mc.has(f.cube) || mf.has(`${f.cube}:${f.dir}`))) return;
      if (vis[i]! < 0.3) return;
      overlay.push({ key: `m${i}`, pts: ptsStr(f.pts), fill: 'none', stroke: MARK, sw: MARK_W });
    });
  }
  return { viewBox: viewBoxOf(faces, half), polys, overlay };
}

export function drawingSvgString(d: ReturnType<typeof staticDrawing>, size: number): string {
  const poly = (p: Poly) =>
    `<polygon points="${p.pts}" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${p.sw}" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${d.viewBox}" width="${size}" height="${size}">${d.polys.map(poly).join('')}${d.overlay.map(poly).join('')}</svg>`;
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

/** Polygons of a moving scene. */
export function sceneDrawing(insts: readonly Inst[], cam: Mat3): Poly[] {
  return buildFaces(insts, cam).map((f, i) => {
    const inst = insts[f.inst]!;
    const m = inst.markCubes?.has(f.cube) || inst.markFaces?.has(`${f.cube}:${f.dir}`);
    return {
      key: `${f.inst}-${f.cube}-${f.dir}-${i}`,
      pts: ptsStr(f.pts),
      fill: faceFill(f.blue, f.lam),
      stroke: m ? MARK : inst.accent ? ACCENT_EDGE : EDGE,
      sw: m ? MARK_W : inst.accent ? 5 : EDGE_W,
    };
  });
}

const DEG = Math.PI / 180;
const rotX = (a: number): Mat3 => [1, 0, 0, 0, Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a)];
const rotY = (a: number): Mat3 => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];

/** Camera for moving scenes: from the front-right, a little above; then turned by a user rotation. */
export function sceneCamera(user?: Mat3): Mat3 {
  const base = matMul(rotX(26 * DEG), rotY(-34 * DEG));
  return user ? matMul(user, base) : base;
}
