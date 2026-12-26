import { describe, it, expect } from 'vitest';
import { buildScene, rasterize, toneRanks } from '../generate/render';
import { generatePuzzle } from '../generate';
import { cellsFromArms, type Cell } from '../generate/figure';
import { matDet, matToQuat, quatNormalize, quatToMat, randomQuat, reflectionMat, type Quat } from '../generate/vec';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Difficulty } from '../types';

describe('quaternion kit', () => {
  it('matrix ↔ quaternion round-trips (up to sign)', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 200; i++) {
      const q = randomQuat(rng);
      const back = matToQuat(quatToMat(q));
      const d = Math.abs(q[0] * back[0] + q[1] * back[1] + q[2] * back[2] + q[3] * back[3]);
      expect(d).toBeCloseTo(1, 9);
      expect(matDet(quatToMat(q))).toBeCloseTo(1, 9);
    }
    expect(matDet(reflectionMat([0.3, -0.2, 0.9]))).toBeCloseTo(-1, 9);
  });
});

describe('edge classes', () => {
  const q: Quat = quatNormalize([0.92, 0.2, 0.3, 0.1]);

  it('a single cube: 3 faces, 3 creases (each seen twice) and a 6-edge outline', () => {
    const scene = buildScene([[0, 0, 0]], q);
    const faces = scene.cubes[0]!.faces;
    expect(faces).toHaveLength(3);
    const edges = faces.flatMap((f) => f.edges);
    expect(edges.filter((e) => e.kind === 'crease')).toHaveLength(6);
    expect(edges.filter((e) => e.kind === 'silhouette')).toHaveLength(6);
    expect(edges.filter((e) => e.kind === 'seam')).toHaveLength(0);
  });

  it('a straight bar has faint seams between its cubes and no internal faces', () => {
    const bar: Cell[] = cellsFromArms([{ axis: 0, sign: 1, len: 1 }]);
    const scene = buildScene(bar, q);
    const edges = scene.cubes.flatMap((c) => c.faces.flatMap((f) => f.edges));
    // Two visible long faces run along the bar: one seam line each, drawn by both cubes.
    expect(edges.filter((e) => e.kind === 'seam').length).toBe(4);
    for (const c of scene.cubes) for (const f of c.faces) expect(Math.abs(f.normal[0]) + Math.abs(f.normal[1]) + Math.abs(f.normal[2])).toBe(1);
  });

  it('three-tone ranks are a permutation', () => {
    const rng = makeRng(9);
    for (let i = 0; i < 50; i++) expect([...toneRanks(quatToMat(randomQuat(rng)))].sort()).toEqual([0, 1, 2]);
  });
});

describe("painter's order by cube-centre depth equals the z-buffer", () => {
  const levels: Difficulty[] = ['easy', 'normal', 'hard'];
  const n = seedCount(12);
  for (const level of levels)
    it(`${level}: generated figures in random poses`, async () => {
      const rng = makeRng(level.length * 101);
      let checked = 0;
      for (let s = 0; s < n; s++) {
        await sweepYield(s, 1);
        const p = generatePuzzle(level, 2024 + s * 17);
        const figs = [p.reference, ...p.options];
        for (const f of figs) {
          // The drawn pose plus random (ungated) poses with heavy overlap.
          for (const pose of [f.pose, randomQuat(rng), randomQuat(rng)]) {
            const scene = buildScene(f.cells, pose);
            const z = rasterize(scene, 24, 'zbuffer');
            const paint = rasterize(scene, 24, 'painter');
            let covered = 0;
            let diff = 0;
            for (let i = 0; i < z.id.length; i++) {
              if (z.id[i]! >= 0) covered++;
              const fz = z.id[i]! >= 0 ? z.faces[z.id[i]!]!.cube : -1;
              const fp = paint.id[i]! >= 0 ? paint.faces[paint.id[i]!]!.cube : -1;
              if (fz !== fp) diff++;
            }
            // Only pixels sampled exactly on a shared edge can disagree.
            expect(diff / covered).toBeLessThan(0.002);
            checked++;
          }
        }
      }
      expect(checked).toBeGreaterThan(0);
    });
});
