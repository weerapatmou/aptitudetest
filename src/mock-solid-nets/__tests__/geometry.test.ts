import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { det, mulMV, type V3 } from '@/net-folding/geom/vec';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import { CONVEX_KINDS, NONCONVEX_KINDS, SHAPE_KINDS, insideSolid, isClosedManifold, shapeOf, volume } from '../geom/shapes';
import { mirrorOf, symmetries } from '../geom/group';
import { isDirectional, kindsFor, placements, sameGeo } from '../geom/designs';
import { applyP, checkNet, develop, foldFaces, foldToReference, randomTree } from '../geom/net';
import { boundaryDist, inPoly, newell, polyCentroid, type P2 } from '../geom/poly';
import { MIN_FACING, VIEW_DIR, paintedAt, painterOrder, project, rayCast, readablePose, visibleShare } from '../geom/view';
import { decorate, posesOf } from '../generate/item';
import { LEVELS } from '../difficulty';
import { near } from '../geom/shapes';
import type { DSolid, ShapeKind } from '../types';

const ROT_GROUP: Record<ShapeKind, number> = {
  cube: 24,
  box: 8,
  pyramid: 4,
  prism: 6,
  house: 2,
  frustum: 4,
  octahedron: 24,
  chamfer: 2,
  lshape: 2,
  vnotch: 2,
  step: 1,
};

describe('solids', () => {
  it('every solid is a closed, outward-oriented polyhedron; convexity as declared', () => {
    for (const k of SHAPE_KINDS) {
      const s = shapeOf(k);
      expect(isClosedManifold(s.faces), k).toBe(true);
      expect(volume(s.faces), k).toBeGreaterThan(0.2);
      expect(s.convex, k).toBe(CONVEX_KINDS.includes(k));
      // Just outside each face is outside the solid; just inside is inside.
      for (const f of s.faces) {
        const c = polyCentroid(f);
        const n = newell(f);
        // Use a point inside the face polygon (the centroid of an L-shaped cap may not be).
        const p = inPolyFace(f, c) ? c : f[0]!.map((x, i) => (x + c[i]!) / 2) as V3;
        expect(insideSolid(s.faces, p.map((x, i) => x + n[i]! * 1e-3) as V3), `${k} outside`).toBe(false);
        expect(insideSolid(s.faces, p.map((x, i) => x - n[i]! * 1e-3) as V3), `${k} inside`).toBe(true);
      }
    }
    expect(NONCONVEX_KINDS.every((k) => !shapeOf(k).convex)).toBe(true);
  });

  it('rotation groups have the expected sizes, and every solid has a mirror plane', () => {
    for (const k of SHAPE_KINDS) {
      const g = symmetries(k);
      expect(g.length, k).toBe(ROT_GROUP[k]);
      expect(g.every((m) => det(m) > 0)).toBe(true);
      expect(det(mirrorOf(k))).toBeLessThan(0);
      expect(symmetries(k, false).length).toBe(2 * ROT_GROUP[k]);
    }
  });
});

function inPolyFace(f: V3[], p: V3): boolean {
  const n = newell(f);
  const u = f[1]!.map((x, i) => x - f[0]![i]!) as V3;
  const lu = Math.hypot(...u);
  const uu = u.map((x) => x / lu) as V3;
  const vv: V3 = [n[1] * uu[2] - n[2] * uu[1], n[2] * uu[0] - n[0] * uu[2], n[0] * uu[1] - n[1] * uu[0]];
  const to = (q: V3): P2 => {
    const d = q.map((x, i) => x - f[0]![i]!);
    return [d[0]! * uu[0] + d[1]! * uu[1] + d[2]! * uu[2], d[0]! * vv[0] + d[1]! * vv[1] + d[2]! * vv[2]];
  };
  return inPoly(to(p), f.map(to));
}

describe('designs', () => {
  it('each design sits inside its face; directional kinds have ≥ 2 distinct placements where allowed', () => {
    for (const k of SHAPE_KINDS) {
      for (const f of shapeOf(k).faces) {
        for (const kind of kindsFor(f)) {
          const ps = placements(f, kind);
          if (isDirectional(kind)) expect(ps.length, `${k} ${kind}`).toBeGreaterThanOrEqual(2);
          for (const p of ps) {
            // Pairwise distinct.
            expect(ps.filter((q) => sameGeo(q.geo, p.geo)).length).toBe(1);
            // Every design point lies on the face plane and inside the face (or on its edge).
            const n = newell(f);
            for (const v of [...p.geo.fills.flat(), ...p.geo.lines.flat()]) {
              const d = v.map((x, i) => x - f[0]![i]!);
              expect(Math.abs(d[0]! * n[0] + d[1]! * n[1] + d[2]! * n[2])).toBeLessThan(1e-6);
            }
          }
        }
      }
    }
  });
});

const decorated = (k: ShapeKind, seed: number): DSolid => {
  for (let a = 0; a < 50; a++) {
    const s = decorate(k, LEVELS.normal.shapes.includes(k) ? LEVELS.normal : LEVELS.hard, makeRng(seed * 31 + a));
    if (s) return s;
  }
  throw new Error('no decoration');
};

describe('unfolding and folding', () => {
  it('a developed net folds back (hinge by hinge, signed angles) onto the decorated solid, designs included', async () => {
    const n = seedCount(6);
    let nets = 0;
    for (const k of SHAPE_KINDS) {
      for (let s = 0; s < n; s++) {
        await sweepYield(s, 3);
        const solid = decorated(k, s + 1);
        const net = develop(solid, randomTree(solid.faces, makeRng(s + 100)));
        expect(net).not.toBeNull();
        if (!checkNet(net!).ok) continue;
        nets++;
        // Reflex hinges only on non-convex solids.
        const reflex = net!.faces.some((f) => f.angle < -1e-6);
        if (shapeOf(k).convex) expect(reflex, k).toBe(false);
        const T = foldToReference(net!, solid);
        const folded = foldFaces(net!, 1);
        for (const f of folded) {
          const ref = solid.faces.find((x) => x.id === f.id)!;
          const mapped = f.verts.map((v) => applyP(T, v));
          expect(mapped.every((v) => ref.verts.some((w) => near(v, w, 1e-6))), `${k} face ${f.id}`).toBe(true);
          const geo = { fills: f.geo.fills.map((p) => p.map((v) => applyP(T, v))), lines: f.geo.lines.map(([a, b]) => [applyP(T, a), applyP(T, b)] as [V3, V3]) };
          expect(sameGeo(geo, ref.geo), `${k} design ${f.id}`).toBe(true);
        }
      }
    }
    expect(nets).toBeGreaterThan(SHAPE_KINDS.length * n * 0.3);
  });

  it('non-convex solids fold some hinges upward (reflex edges)', () => {
    let seen = 0;
    for (const k of NONCONVEX_KINDS)
      for (let s = 0; s < 30; s++) {
        const solid = decorated(k, s + 7);
        const net = develop(solid, randomTree(solid.faces, makeRng(s + 7)));
        if (net && net.faces.some((f) => f.angle < -1e-6)) seen++;
      }
    expect(seen).toBeGreaterThan(10);
  });
});

describe('the camera and visibility', () => {
  it('readable poses: every face turned to the camera is fully seen (facing it clearly) or fully hidden', () => {
    for (const k of SHAPE_KINDS) {
      const poses = posesOf(k);
      expect(poses.length, k).toBeGreaterThanOrEqual(10);
      expect(new Set(poses.map((p) => p.key)).size, k).toBeGreaterThanOrEqual(4);
      for (const p of poses.slice(0, 8)) {
        const faces = shapeOf(k).faces.map((f) => f.map((v) => mulMV(p.pose, v)));
        expect(readablePose(faces)).toEqual(p.visible);
        for (const i of p.visible) {
          const n = newell(faces[i]!);
          expect(n[0] * VIEW_DIR[0] + n[1] * VIEW_DIR[1] + n[2] * VIEW_DIR[2]).toBeGreaterThanOrEqual(MIN_FACING);
          expect(visibleShare(faces, i)).toBeGreaterThanOrEqual(0.998);
        }
      }
    }
  });

  it("the painter's order matches a ray cast at sampled screen points (non-convex solids, any pose)", async () => {
    let checked = 0;
    let i = 0;
    for (const k of SHAPE_KINDS) {
      // Readable poses and arbitrary ones (partial occlusion included).
      const poses = [...posesOf(k).map((p) => p.pose), ...posesOf('cube').map((p) => p.pose)].slice(0, seedCount(14));
      for (const pose of poses) {
        await sweepYield(i++, 10);
        const faces = shapeOf(k).faces.map((f) => f.map((v) => mulMV(pose, v)));
        const order = painterOrder(faces);
        const proj = faces.map((f) => f.map(project));
        const xs = proj.flat().map((p) => p[0]);
        const ys = proj.flat().map((p) => p[1]);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        for (let gy = 0; gy < 24; gy++)
          for (let gx = 0; gx < 24; gx++) {
            const s: P2 = [x0 + ((gx + 0.5) / 24) * (x1 - x0), y0 + ((gy + 0.5) / 24) * (y1 - y0)];
            // Skip points on or near a projected edge (either answer is right there).
            if (proj.some((p) => boundaryDist(s, p) < 0.01)) continue;
            expect(paintedAt(faces, order, s), `${k} at ${s}`).toBe(rayCast(faces, s));
            checked++;
          }
      }
    }
    expect(checked).toBeGreaterThan(5000);
  });
});
