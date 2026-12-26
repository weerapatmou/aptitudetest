import { describe, it, expect } from 'vitest';
import { generatePuzzle, mirrorPlaneFair, reflectionNormal } from '../generate';
import { gatePose, angleFromView } from '../generate/pose';
import { centroid } from '../generate/render';
import { GATE, LEVELS } from '../difficulty';
import {
  DEG,
  matApply,
  quatAngle,
  quatConj,
  quatMul,
  quatAxisAngle,
  quatToMat,
  reflectionMat,
  matMul,
  matDet,
  type Mat3,
  type Quat,
  type Vec3,
} from '../generate/vec';
import type { Difficulty, Puzzle } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(16);
const CHUNK = 8;
const items = new Map<string, Puzzle>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!items.has(k)) items.set(k, generatePuzzle(level, 900 + s * 104729));
  return items.get(k)!;
};

function sweep(name: string, check: (p: Puzzle, level: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

const centred = (cells: readonly [number, number, number][]) => {
  const c = centroid(cells);
  return cells.map((x) => [x[0] + 0.5 - c[0], x[1] + 0.5 - c[1], x[2] + 0.5 - c[2]] as Vec3);
};
const close = (a: Vec3, b: Vec3, eps = 1e-6) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < eps;
const sameRotation = (a: Quat, b: Quat) => {
  const d = Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]);
  return Math.abs(d - 1) < 1e-6;
};

sweep('visibility gate', (p) => {
  for (const f of [p.reference, ...p.options]) {
    const g = gatePose(f.arms, f.cells, f.pose);
    expect(g.ok, g.failure).toBe(true);
    expect(g.minFace).toBeGreaterThanOrEqual(GATE.minFaceVisible);
    // No arm points within 25° of the view axis.
    const m = quatToMat(f.pose);
    for (const a of f.arms) {
      const d: Vec3 = [0, 0, 0];
      d[a.axis] = a.sign;
      expect(angleFromView(matApply(m, d))).toBeGreaterThanOrEqual(GATE.armFromViewDeg);
    }
  }
});

sweep('angle bands', (p, level) => {
  const spec = LEVELS[level];
  for (const o of p.options) {
    expect(o.turn.angleDeg).toBeGreaterThanOrEqual(spec.angle[0]);
    expect(o.turn.angleDeg).toBeLessThanOrEqual(spec.angle[1]);
    expect(spec.axes).toContain(o.turn.axisKind);
    const ax = o.turn.axis;
    if (o.turn.axisKind === 'vertical') expect(Math.abs(ax[1])).toBeCloseTo(1, 9);
    if (o.turn.axisKind === 'horizontal') expect(Math.abs(ax[0])).toBeCloseTo(1, 9);
    if (o.turn.axisKind === 'oblique') {
      for (const k of [0, 1, 2]) expect(Math.abs(ax[k]!)).toBeLessThanOrEqual(Math.cos(25 * DEG) + 1e-9);
      expect(Math.abs(ax[2])).toBeGreaterThanOrEqual(Math.sin(25 * DEG) - 1e-9);
    }
  }
  // The answer is exactly the reference turned by its turn, and (no symmetry) that turn is the only one.
  const ans = p.options[p.correctIndex]!;
  const tq = quatAxisAngle(ans.turn.axis, ans.turn.angleDeg * DEG);
  expect(sameRotation(ans.pose, quatMul(tq, p.reference.pose))).toBe(true);
  const rel = quatMul(ans.pose, quatConj(p.reference.pose));
  expect(quatAngle(rel) / DEG).toBeCloseTo(Math.min(ans.turn.angleDeg, 360 - ans.turn.angleDeg), 6);
});

sweep('mirror plane reflects the option into the turned reference', (p) => {
  const ref = centred(p.reference.cells);
  for (const o of p.options) {
    if (o.kind !== 'mirror') continue;
    expect(o.mirrorNormal).not.toBeNull();
    // The plane drawn in the review is visibly tilted.
    expect(Math.abs(o.mirrorNormal![2])).toBeGreaterThanOrEqual(0.3 - 1e-9);
    expect(Math.abs(o.mirrorNormal![2])).toBeLessThanOrEqual(0.85 + 1e-9);
    const S = reflectionMat(o.mirrorNormal!);
    const shown = centred(o.cells).map((v) => matApply(S, matApply(quatToMat(o.pose), v)));
    const target = ref.map((v) => matApply(quatToMat(quatMul(quatAxisAngle(o.turn.axis, o.turn.angleDeg * DEG), p.reference.pose)), v));
    // Same point set (the plane maps the option onto the reference turned by the option's own turn).
    for (const v of shown) expect(target.some((t) => close(t, v, 1e-6))).toBe(true);
  }
});

sweep('mirror-family pictures are neither a plain flip nor a depth flip of the reference', (p) => {
  const Rx: Mat3 = [-1, 0, 0, 0, 1, 0, 0, 0, 1];
  const ref = quatToMat(p.reference.pose);
  const refT: Mat3 = [ref[0], ref[3], ref[6], ref[1], ref[4], ref[7], ref[2], ref[5], ref[8]];
  for (const o of p.options) {
    if (o.family !== 'M') continue;
    // Option picture = C · reference picture, C a reflection.
    const C = matMul(quatToMat(o.pose), matMul(Rx, refT));
    expect(matDet(C)).toBeCloseTo(-1, 9);
    expect(mirrorPlaneFair(reflectionNormal(C))).toBe(true);
  }
});

describe('no position or "least turned" shortcut', () => {
  it('the answer slot is uniform over A–D', async () => {
    const n = seedCount(80);
    const counts = [0, 0, 0, 0];
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      counts[generatePuzzle(LEVEL_IDS[s % 3]!, 31337 + s * 7).correctIndex]!++;
    }
    const tol = scaledTolerance(0.12, 80, n);
    for (const c of counts) expect(Math.abs(c / n - 0.25)).toBeLessThanOrEqual(tol);
  });

  it('the answer is not the least- or most-turned option more than chance', async () => {
    const n = seedCount(60);
    let least = 0;
    let most = 0;
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      const p = generatePuzzle(LEVEL_IDS[s % 3]!, 777 + s * 13);
      const a = p.options.map((o) => o.turn.angleDeg);
      const c = a[p.correctIndex]!;
      if (a.every((x) => x >= c)) least++;
      if (a.every((x) => x <= c)) most++;
    }
    const tol = scaledTolerance(0.15, 60, n);
    expect(Math.abs(least / n - 0.25)).toBeLessThanOrEqual(tol);
    expect(Math.abs(most / n - 0.25)).toBeLessThanOrEqual(tol);
  });
});
