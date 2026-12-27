import { describe, it, expect } from 'vitest';
import { makeRng } from '../generate/rng';
import { applyTransform, centroid as polyCentroid, outerEdgePoly, rotatePolygon } from '../generate/geometry';
import { pickOuterShape } from '../generate/outerShapes';
import { hausdorff } from '../generate/symmetry';
import { centroid, placePt, type Shape } from '../generate/poly';
import { seedCount } from '@/shared/testing/seeds';

// The shared geometry helpers (other modules import them) keep their contract,
// and the rebuilt figure's drawing transform uses the same convention:
// reflect x → −x first, then turn counter-clockwise.

const N = seedCount(30);

describe('shared geometry: applyTransform', () => {
  it('without a flip it is a plain CCW rotation', () => {
    for (let i = 0; i < N; i++) {
      const rng = makeRng(0xbeef + i);
      const outer = outerEdgePoly(pickOuterShape(rng), 80);
      const deg = rng.range(-180, 180);
      expect(hausdorff(applyTransform(outer, { rotate: deg, flipX: false }), rotatePolygon(outer, deg))).toBeLessThan(1e-9);
    }
  });

  it('flipping twice is the identity; a flip is x → −x before the turn', () => {
    const rng = makeRng(7);
    const outer = outerEdgePoly(pickOuterShape(rng), 40);
    const once = applyTransform(outer, { rotate: 0, flipX: true });
    expect(hausdorff(applyTransform(once, { rotate: 0, flipX: true }), outer)).toBeLessThan(1e-9);
    once.forEach((p, i) => {
      expect(p.x).toBeCloseTo(-outer[i]!.x, 12);
      expect(p.y).toBeCloseTo(outer[i]!.y, 12);
    });
  });
});

describe('rotation figure: placePt matches applyTransform', () => {
  const shape: Shape = { cells: [[0, 0], [1, 0], [2, 0], [2, 1], [0, 1], [0, 2]], marks: [] };
  it.each([
    [37, false],
    [-112, true],
    [165, true],
  ])('rotation %s°, mirrored %s', (rot, mirrored) => {
    const c = centroid(shape.cells);
    const pts = shape.cells.map(([x, y]) => ({ x: x + 0.5, y: y + 0.5 }));
    const centred = pts.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
    const viaShared = applyTransform(centred, { rotate: rot, flipX: mirrored });
    const viaPlace = pts.map((p) => placePt(p, c, rot, mirrored));
    viaPlace.forEach((p, i) => {
      expect(p.x).toBeCloseTo(viaShared[i]!.x, 12);
      expect(p.y).toBeCloseTo(viaShared[i]!.y, 12);
    });
    // Drawn about the centroid.
    const m = polyCentroid(viaPlace);
    expect(Math.hypot(m.x, m.y)).toBeLessThan(1e-12);
  });
});
