import { describe, it, expect } from 'vitest';
import {
  centreCloud,
  hausdorff,
  mirrorSymmetryDistances,
  partsDistanceAtLeast,
  rotationalSymmetryAngles,
  rotationInvariantDistance,
  rotationInvariantMirrorDistance,
  rotationInvariantPartsDistance,
} from '../generate/symmetry';
import { resamplePolygon, rotatePolygon } from '../generate/geometry';

describe('hausdorff', () => {
  it('is symmetric', () => {
    const a = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 0, y: 5 }];
    const b = [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 1, y: 6 }];
    expect(hausdorff(a, b)).toBeCloseTo(hausdorff(b, a));
  });

  it('is zero for identical sets', () => {
    const a = [{ x: 0, y: 0 }, { x: 5, y: 0 }, { x: 0, y: 5 }];
    expect(hausdorff(a, a)).toBe(0);
  });
});

describe('mirrorSymmetryDistances', () => {
  it('returns ~0 for an axis-symmetric square', () => {
    const sq = [
      { x: -10, y: -10 }, { x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 },
    ];
    const d = mirrorSymmetryDistances(sq);
    expect(d.x).toBeLessThan(0.001);
    expect(d.y).toBeLessThan(0.001);
  });

  it('returns large value for an asymmetric polygon', () => {
    const asym = [
      { x: 0, y: 0 }, { x: 30, y: 5 }, { x: 25, y: 20 }, { x: 5, y: 15 }, { x: -10, y: 8 },
    ];
    const d = mirrorSymmetryDistances(asym);
    const min = Math.min(d.x, d.y, d.diag, d.antidiag);
    expect(min).toBeGreaterThan(3);
  });
});

describe('rotationalSymmetryAngles', () => {
  it('detects 90° symmetry on a square', () => {
    const sq = [
      { x: -10, y: -10 }, { x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 },
    ];
    // resample-ish - generate boundary points
    const boundary: { x: number; y: number }[] = [];
    for (let i = 0; i < 80; i++) {
      const t = i / 80;
      const seg = Math.floor(t * 4);
      const u = t * 4 - seg;
      const a = sq[seg]!, b = sq[(seg + 1) % 4]!;
      boundary.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    }
    const found = rotationalSymmetryAngles(boundary);
    expect(found).toContain(90);
    expect(found).toContain(180);
  });

  it('returns empty for an asymmetric shape', () => {
    const asym: { x: number; y: number }[] = [];
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * Math.PI * 2;
      const r = 30 + 12 * Math.cos(t) + 6 * Math.sin(2 * t);
      asym.push({ x: r * Math.cos(t), y: r * Math.sin(t) });
    }
    const found = rotationalSymmetryAngles(asym);
    expect(found).toEqual([]);
  });

  it('is invariant under additional CCW rotation', () => {
    const sq = [
      { x: -10, y: -10 }, { x: 10, y: -10 }, { x: 10, y: 10 }, { x: -10, y: 10 },
    ];
    const boundary: { x: number; y: number }[] = [];
    for (let i = 0; i < 80; i++) {
      const t = i / 80;
      const seg = Math.floor(t * 4);
      const u = t * 4 - seg;
      const a = sq[seg]!, b = sq[(seg + 1) % 4]!;
      boundary.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
    }
    const rotated = rotatePolygon(boundary, 30);
    const found = rotationalSymmetryAngles(rotated);
    expect(found).toContain(90);
  });
});

describe('rotation-invariant chirality', () => {
  const L = [
    { x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 60 }, { x: 50, y: 60 }, { x: 50, y: 80 }, { x: 0, y: 80 },
  ];
  const isoTrapezoid = [{ x: -30, y: -20 }, { x: 30, y: -20 }, { x: 15, y: 20 }, { x: -15, y: 20 }];
  const dense = (poly: { x: number; y: number }[]) =>
    centreCloud(resamplePolygon(poly, 160));

  it('is ~0 for a mirror-symmetric shape at ANY orientation (the old 4-axis check missed tilted axes)', () => {
    for (const ang of [0, 17, 33, 61, 108]) {
      const tilted = rotatePolygon(dense(isoTrapezoid), ang);
      expect(rotationInvariantMirrorDistance(tilted)).toBeLessThan(2);
    }
  });

  it('is large for a handed shape (an L vs its mirror)', () => {
    expect(rotationInvariantMirrorDistance(dense(L))).toBeGreaterThan(8);
  });

  it('the decision gate agrees with the measured value', () => {
    const c = dense(L);
    const m = c.map((p) => ({ x: -p.x, y: p.y }));
    const d = rotationInvariantPartsDistance([c], [m]).distance;
    expect(partsDistanceAtLeast([c], [m], d - 3)).toBe(true);
    expect(partsDistanceAtLeast([c], [m], d + 1)).toBe(false);
  });

  it('a rotated copy is at distance ~0', () => {
    const c = dense(L);
    expect(rotationInvariantDistance(c, rotatePolygon(c, 77)).distance).toBeLessThan(1.5);
  });
});
