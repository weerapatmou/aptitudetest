import { describe, expect, it } from 'vitest';
import type { Camera, Difficulty, Pt } from '../types';
import { generatePuzzle } from '../generate';
import { CAMERA_PRESETS, cameraBasis, deg, dot, project } from '../generate/projection';
import { buildTiles } from '../generate/tiles';
import { boxesOf, renderIdBuffer } from '../generate/idbuffer';
import { floorOf, sceneRect } from '../generate/fairness';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: seedCount(6) }, (_, i) => 100 + i);

function inPoly(p: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!;
    const b = poly[j]!;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

describe('camera', () => {
  it('is never isometric: no small lattice step projects onto (nearly) the same point', () => {
    for (const cam of CAMERA_PRESETS) {
      const b = cameraBasis(cam);
      for (let x = -4; x <= 4; x++)
        for (let y = -4; y <= 4; y++)
          for (let z = -4; z <= 4; z++) {
            if (!x && !y && !z) continue;
            const p = project(b, { x, y, z });
            expect(Math.hypot(p.x, p.y)).toBeGreaterThan(0.3);
          }
    }
  });

  it('an isometric camera would collapse (1, −1, 1)', () => {
    const iso = cameraBasis({ az: deg(45), el: Math.atan(1 / Math.SQRT2) });
    const p = project(iso, { x: 1, y: -1, z: 1 });
    expect(Math.hypot(p.x, p.y)).toBeLessThan(1e-9);
  });

  it('builds an orthonormal right-handed basis looking down at the pile', () => {
    for (const cam of CAMERA_PRESETS) {
      const { v, r, u } = cameraBasis(cam);
      expect(dot(v, v)).toBeCloseTo(1, 9);
      expect(dot(r, r)).toBeCloseTo(1, 9);
      expect(dot(u, u)).toBeCloseTo(1, 9);
      expect(dot(v, r)).toBeCloseTo(0, 9);
      expect(dot(v, u)).toBeCloseTo(0, 9);
      expect(u.z).toBeGreaterThan(0);
      expect(v.z).toBeGreaterThan(0);
    }
  });
});

describe.each(LEVELS)('%s painter order vs ray-cast ID buffer', (d) => {
  const orbit: Camera[] = [
    { az: deg(140), el: deg(25) },
    { az: deg(-100), el: deg(60) },
  ];
  it(`the SVG tiles, drawn far→near, show the same brick in every pixel (seeds ${SEEDS[0]}–${SEEDS.at(-1)})`, () => {
    for (const s of SEEDS) {
      const p = generatePuzzle(d, makeRng(s), 'p');
      for (const cam of [p.camera, ...orbit]) {
        const basis = cameraBasis(cam);
        const floor = floorOf(p.bricks);
        const rect = sceneRect(p.bricks, basis, floor, 0.2);
        const px = 6;
        const buf = renderIdBuffer(boxesOf(p.bricks), basis, rect, px, null);
        const tiles = buildTiles(p.bricks, basis);
        let mismatch = 0;
        let covered = 0;
        for (let j = 0; j < buf.h; j++) {
          for (let i = 0; i < buf.w; i++) {
            const pt = { x: rect.minX + (i + 0.5) / px, y: rect.minY + (j + 0.5) / px };
            let painted = -1;
            for (const t of tiles) if (inPoly(pt, t.pts)) painted = t.brickId;
            const truth = buf.id[j * buf.w + i]!;
            if (truth >= 0) covered++;
            if (painted !== truth) mismatch++;
          }
        }
        // Only pixels sitting exactly on a shared edge may disagree.
        expect(mismatch / Math.max(1, covered)).toBeLessThan(0.01);
      }
    }
  });

  it('draws no internal unit seams: every outlined tile edge borders another brick or air', () => {
    for (const s of SEEDS.slice(0, 3)) {
      const p = generatePuzzle(d, makeRng(s), 'p');
      const basis = cameraBasis(p.camera);
      const tiles = buildTiles(p.bricks, basis);
      // A seam between two unit faces of one brick would be outlined by both
      // tiles: the same segment twice for that brick and face.
      const seen = new Map<string, number>();
      for (const t of tiles) {
        for (const [a, b] of t.edges) {
          const k = [a, b]
            .map((q) => `${q.x.toFixed(3)},${q.y.toFixed(3)}`)
            .sort()
            .join('|');
          const key = `${t.brickId}:${t.face}:${k}`;
          seen.set(key, (seen.get(key) ?? 0) + 1);
        }
      }
      for (const n of seen.values()) expect(n).toBe(1);
    }
  });
});
