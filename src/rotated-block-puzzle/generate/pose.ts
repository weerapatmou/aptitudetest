// Pose sampling and the visibility gate.

import type { Rng } from '../../rotation-puzzle/generate/rng';
import { GATE, type AxisKind } from '../difficulty';
import type { Arm, Cell } from './figure';
import { armOfCube, cubeCount, endAndCornerCubes } from './figure';
import { buildScene, centroid, cubeVisibility, rasterize, toView, type Raster } from './render';
import {
  DEG,
  cross,
  matApply,
  quatAxisAngle,
  quatToMat,
  randomUnit,
  unit,
  type Quat,
  type Vec3,
} from './vec';

export type GateFailure =
  | 'arm-on-view-axis'
  | 'face-edge-on'
  | 'diagonal-on-view-axis'
  | 'centres-overlap'
  | 'cube-hidden'
  | 'end-hidden'
  | 'corner-hidden'
  | 'near-miss'
  | 'crossing';

export type GateReport = {
  ok: boolean;
  failure?: GateFailure;
  /** Smallest best-face fraction over all cubes. */
  minFace: number;
  /** Smallest angle (deg) between any arm and the view axis. */
  minArmAngle: number;
};

const DIAGONALS: Vec3[] = [
  [1, 1, 1],
  [1, 1, -1],
  [1, -1, 1],
  [-1, 1, 1],
].map((d) => unit(d as Vec3));

/** Angle (deg, 0–90) between a direction and the view axis. */
export function angleFromView(v: Vec3): number {
  return Math.acos(Math.min(1, Math.abs(unit(v)[2]))) / DEG;
}

/**
 * The visibility gate. A pose passes when:
 *  - no arm points within GATE.armFromViewDeg of the view axis;
 *  - all three face orientations are visibly tilted (none edge-on) and no
 *    body diagonal lies near the view axis (generic, non-isometric camera);
 *  - projected cube centres keep apart;
 *  - in a z-buffer ID raster, every cube shows ≥ minFaceVisible of one face,
 *    both chain ends and every corner cube are clearly visible;
 *  - non-adjacent arms never cross in the picture, and no two far-apart
 *    cubes come within a hairline of each other (pictureClash).
 */
export function gatePose(arms: readonly Arm[], cells: readonly Cell[], q: Quat): GateReport {
  const m = quatToMat(q);
  let minArmAngle = 90;
  for (const a of arms) {
    const d: Vec3 = [0, 0, 0];
    d[a.axis] = a.sign;
    minArmAngle = Math.min(minArmAngle, angleFromView(matApply(m, d)));
  }
  const fail = (failure: GateFailure): GateReport => ({ ok: false, failure, minFace: 0, minArmAngle });
  if (minArmAngle < GATE.armFromViewDeg) return fail('arm-on-view-axis');

  const minTilt = Math.sin(GATE.minFaceTiltDeg * DEG);
  for (let k = 0; k < 3; k++) {
    const e: Vec3 = [0, 0, 0];
    e[k] = 1;
    if (Math.abs(matApply(m, e)[2]) < minTilt) return fail('face-edge-on');
  }
  for (const d of DIAGONALS) if (angleFromView(matApply(m, d)) < GATE.diagonalFromViewDeg) return fail('diagonal-on-view-axis');

  const c = centroid(cells);
  const centres = cells.map((cell) => toView(m, c, [cell[0] + 0.5, cell[1] + 0.5, cell[2] + 0.5]));
  for (let i = 0; i < centres.length; i++)
    for (let j = i + 1; j < centres.length; j++) {
      const a = centres[i]!;
      const b = centres[j]!;
      const gap = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (gap < GATE.minCentreGap) return fail('centres-overlap');
      // Cheap early-out for the raster rule below: a projected unit cube
      // contains a disc of radius 0.5, so centres < 1 apart always overlap.
      if (j - i >= 4 && gap < 1) return fail('crossing');
    }

  const scene = buildScene(cells, q);
  const raster = rasterize(scene, GATE.px);
  const vis = cubeVisibility(raster, cells.length, GATE.px);
  const minFace = Math.min(...vis.map((v) => v.bestFace));
  if (minFace < GATE.minFaceVisible) return { ok: false, failure: 'cube-hidden', minFace, minArmAngle };
  const clash = pictureClash(raster, arms);
  if (clash) return { ok: false, failure: clash, minFace, minArmAngle };
  const { ends, corners } = endAndCornerCubes(arms as Arm[]);
  for (const e of ends) if (vis[e]!.total < GATE.minEndVisible) return { ok: false, failure: 'end-hidden', minFace, minArmAngle };
  for (const k of corners)
    if (vis[k]!.total < GATE.minCornerVisible) return { ok: false, failure: 'corner-hidden', minFace, minArmAngle };
  return { ok: true, minFace, minArmAngle };
}

/**
 * Picture-level readability, from the ID raster:
 *  - 'crossing': two cubes ≥3 apart along the chain touch, overlap or come
 *    within the gap in the picture — an arm drawn across another makes the
 *    chain hard to trace. The one exception: cubes exactly 3 apart across a
 *    single corner may overlap (a foreshortened bend);
 *  - 'near-miss': those corner neighbours come within a hairline without
 *    overlapping, which reads as a false joint.
 */
export function pictureClash(r: Raster, arms: readonly Arm[]): 'crossing' | 'near-miss' | null {
  const n = cubeCount(arms);
  const armOf = armOfCube(arms);
  const { corners } = endAndCornerCubes(arms as Arm[]);
  const cornerSet = new Set(corners);
  // Arms a cube belongs to (a corner belongs to both arms it joins).
  const lo = (c: number) => armOf[c]!;
  const hi = (c: number) => (cornerSet.has(c) ? armOf[c]! + 1 : armOf[c]!);
  const nonAdjacentArms = (a: number, b: number) => (a < b ? lo(b) - hi(a) : lo(a) - hi(b)) >= 2;
  const cubeAt = new Int32Array(r.w * r.h).fill(-1);
  r.id.forEach((f, i) => {
    if (f >= 0) cubeAt[i] = r.faces[f]!.cube;
  });
  const far = (a: number, b: number) => Math.abs(a - b) >= 3;
  const key = (a: number, b: number) => Math.min(a, b) * n + Math.max(a, b);
  const touching = new Set<number>();
  const near = new Set<number>();
  const R = Math.max(1, Math.round(GATE.nearMissGap * GATE.px));
  const W = r.w;
  const H = r.h;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const a = cubeAt[y * W + x]!;
      if (a < 0) continue;
      const l = x > 0 ? cubeAt[y * W + x - 1]! : -1;
      const rr = x < W - 1 ? cubeAt[y * W + x + 1]! : -1;
      const u = y > 0 ? cubeAt[(y - 1) * W + x]! : -1;
      const d = y < H - 1 ? cubeAt[(y + 1) * W + x]! : -1;
      if (l === a && rr === a && u === a && d === a) continue;
      for (const b of [l, rr, u, d]) if (b >= 0 && far(a, b)) touching.add(key(a, b));
      // Only pixels next to the background can face a gap.
      if (l >= 0 && rr >= 0 && u >= 0 && d >= 0) continue;
      for (let dy = -R; dy <= R; dy++) {
        const yy = y + dy;
        if (yy < 0 || yy >= H) continue;
        for (let dx = -R; dx <= R; dx++) {
          const xx = x + dx;
          if (xx < 0 || xx >= W) continue;
          const b = cubeAt[yy * W + xx]!;
          if (b >= 0 && far(a, b)) near.add(key(a, b));
        }
      }
    }
  const pairOf = (k: number) => [Math.floor(k / n), k % n] as const;
  // Only cubes 3 apart in adjacent arms (across one corner) may overlap.
  const mayOverlap = (a: number, b: number) => Math.abs(a - b) === 3 && !nonAdjacentArms(a, b);
  for (const k of touching) if (!mayOverlap(...pairOf(k))) return 'crossing';
  for (const k of near) {
    if (!mayOverlap(...pairOf(k))) return 'crossing';
    if (!touching.has(k)) return 'near-miss';
  }
  return null;
}

/** A random unit axis for the level's axis kind (view space). */
export function sampleAxis(kind: AxisKind, rng: Rng): Vec3 {
  if (kind === 'vertical') return [0, 1, 0];
  if (kind === 'horizontal') return [1, 0, 0];
  // Oblique: at least 25° away from each view axis, so it reads as neither
  // a vertical, a horizontal nor an in-the-picture turn, and at least 25° out
  // of the picture plane, so a half turn never just flips the drawing.
  for (;;) {
    const v = randomUnit(rng);
    if ([0, 1, 2].every((k) => Math.abs(v[k]!) <= Math.cos(25 * DEG)) && Math.abs(v[2]) >= Math.sin(25 * DEG)) return v;
  }
}

export type SampledTurn = { axis: Vec3; angleDeg: number; axisKind: AxisKind; q: Quat };

/** A turn about a level axis by an angle in [lo, hi] degrees, random direction. */
export function sampleTurn(kinds: readonly AxisKind[], band: readonly [number, number], rng: Rng): SampledTurn {
  const axisKind = rng.pick(kinds);
  let axis = sampleAxis(axisKind, rng);
  const angleDeg = rng.range(band[0], band[1]);
  if (rng.bool()) axis = [-axis[0], -axis[1], -axis[2]];
  return { axis, angleDeg, axisKind, q: quatAxisAngle(axis, angleDeg * DEG) };
}

/** A random unit vector perpendicular to `axis`. */
export function perpendicular(axis: Vec3, rng: Rng): Vec3 {
  const t = randomUnit(rng);
  const p = cross(axis, t);
  const n = Math.hypot(...p);
  if (n < 1e-3) return perpendicular(axis, rng);
  return [p[0] / n, p[1] / n, p[2] / n];
}

