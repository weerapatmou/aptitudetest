import { describe, it, expect } from 'vitest';
import {
  chiralityMargin,
  features,
  isAsymmetric,
  isRotationOf,
  isSimpleRegion,
  mapCell,
  mirrorShape,
  outline,
  perimeter,
  bestFit,
  wrapDeg,
  rotationDiff,
  rotationKey,
  symmetryOrder,
  transformShape,
  type Cell,
  type Shape,
} from '../generate/poly';

// Exact lattice congruence: the answer key rests on these.

const F: Cell[] = [[0, 0], [1, 0], [1, 1], [1, 2], [2, 2], [0, 1]]; // asymmetric hexomino
const shape = (cells: Cell[], marks: Shape['marks'] = []): Shape => ({ cells, marks });

describe('D4 on cells', () => {
  it('four quarter-turns are the identity; a turn keeps cell order', () => {
    for (const c of F) expect(mapCell(mapCell(mapCell(mapCell(c, 1, false), 1, false), 1, false), 1, false)).toEqual(c);
    expect(mapCell([0, 0], 1, false)).toEqual([-1, 0]);
    expect(mapCell([2, 1], 0, true)).toEqual([-3, 1]);
  });

  it('a turned figure is a rotation of itself; its mirror image is not', () => {
    const s = shape(F, [{ kind: 'dot', cell: [1, 2] }]);
    for (let q = 0; q < 4; q++) expect(isRotationOf(s, transformShape(s, q, false))).toBe(true);
    for (let q = 0; q < 4; q++) expect(isRotationOf(s, transformShape(s, q, true))).toBe(false);
    expect(rotationKey(s)).toBe(rotationKey(transformShape(s, 3, false)));
  });

  it('a landmark on another cell makes a different figure', () => {
    const a = shape(F, [{ kind: 'dot', cell: [0, 0] }]);
    const b = shape(F, [{ kind: 'dot', cell: [1, 0] }]);
    expect(isRotationOf(a, b)).toBe(false);
    expect(rotationDiff(a, b)).toBe(1);
    expect(rotationDiff(a, transformShape(a, 2, false))).toBe(0);
  });
});

describe('symmetry and chirality', () => {
  it('counts symmetries exactly', () => {
    expect(symmetryOrder([[0, 0], [1, 0], [0, 1], [1, 1]])).toBe(8); // square
    expect(symmetryOrder([[0, 0], [1, 0], [2, 0]])).toBe(4); // I-tromino
    expect(symmetryOrder([[0, 0], [1, 0], [0, 1]])).toBe(2); // L-tromino: one mirror line
    expect(symmetryOrder([[0, 0], [1, 0], [1, 1], [2, 1]])).toBe(2); // S-tetromino: 180° turn
    expect(symmetryOrder(F)).toBe(1);
    expect(isAsymmetric(F)).toBe(true);
  });

  it('chirality margin is 0 for a mirror-symmetric shape and > 0 for a chiral one', () => {
    expect(chiralityMargin([[0, 0], [1, 0], [2, 0], [1, 1]])).toBe(0); // T
    expect(chiralityMargin(F)).toBeGreaterThan(0);
    expect(chiralityMargin(F) % 2).toBe(0);
  });
});

describe('regions and outline', () => {
  it('rejects holes, pinches and disconnected sets', () => {
    expect(isSimpleRegion(F)).toBe(true);
    const ring: Cell[] = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
    expect(isSimpleRegion(ring)).toBe(false);
    expect(isSimpleRegion([[0, 0], [1, 1], [1, 0]])).toBe(true);
    expect(isSimpleRegion([[0, 0], [1, 1]])).toBe(false);
    expect(isSimpleRegion([[0, 0], [1, 0], [1, 1], [2, 1], [0, 2], [0, 1]])).toBe(true);
    expect(isSimpleRegion([[0, 0], [1, 0], [1, 1], [2, 2], [2, 1], [3, 3]])).toBe(false);
  });

  it('traces the outline with collinear points merged', () => {
    expect(outline([[0, 0], [1, 0], [0, 1], [1, 1]])).toHaveLength(4);
    expect(outline([[0, 0], [1, 0], [0, 1]])).toHaveLength(6);
    expect(perimeter([[0, 0], [1, 0], [0, 1]])).toBe(8);
    const f = features(shape(F));
    expect(f.area).toBe(6);
    expect(f.vertices).toBe(outline(F).length);
  });

  it('mirroring keeps every simple feature', () => {
    const s = shape(F, [{ kind: 'ring', cell: [2, 2] }]);
    expect(features(mirrorShape(s))).toEqual(features(s));
  });
});

describe('apparent turn (best visual fit)', () => {
  const R = shape(F, [{ kind: 'dot', cell: [1, 2] }]);
  it('is the rotation itself for a turned copy, at any angle', () => {
    for (const d of [-170, -95, -45, 30, 123, 171]) {
      const f = bestFit(R, R, d, false);
      expect(Math.abs(wrapDeg(f.turn - d))).toBeLessThanOrEqual(0.01);
      expect(f.cost).toBeLessThan(1e-3);
    }
  });

  it('is equivariant for a mirror image, which never fits exactly', () => {
    const f0 = bestFit(R, R, 0, true);
    expect(f0.cost).toBeGreaterThan(0.05);
    for (const d of [-120, 40, 155]) {
      const f = bestFit(R, R, d, true);
      // The same best reading (the optimum can be flat, so compare its quality, then its place).
      expect(Math.abs(f.cost - f0.cost)).toBeLessThanOrEqual(5e-3);
      expect(Math.abs(wrapDeg(f.turn - (f0.turn + d)))).toBeLessThanOrEqual(3);
    }
  });
});
