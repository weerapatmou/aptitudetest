import { describe, it, expect } from 'vitest';
import {
  canonical,
  cell,
  congruent,
  half,
  isChiral,
  isCleanPiece,
  mirror,
  misplacedQuarters,
  normalize,
  outline,
  polygonOf,
  reflexCount,
  rot90,
  rotN,
  rotationalOrder,
  tiles,
  translate,
  union,
} from '../generate/lattice';
import { outlinesCongruent, outlineArea } from '../generate/congruence';
import { rotatePts } from '../generate';

const cells = (...xy: Array<[number, number]>) => union(...xy.map(([x, y]) => cell(x, y)));
// L-tetromino (chiral, no rotational symmetry) and S-tetromino (chiral, 2-fold).
const L = cells([0, 0], [0, 1], [0, 2], [1, 2]);
const S = cells([1, 0], [2, 0], [0, 1], [1, 1]);
const square = cells([0, 0], [1, 0], [0, 1], [1, 1]);

describe('lattice shapes', () => {
  it('rotation and mirroring are exact involutions', () => {
    const k = canonical(L);
    expect(canonical(rotN(L, 4))).toBe(k);
    expect(canonical(rot90(L))).toBe(k);
    expect(canonical(translate(L, 7, -3))).toBe(k);
    expect(canonical(mirror(mirror(L)))).toBe(k);
    expect(canonical(mirror(L))).not.toBe(k);
  });

  it('chirality and rotational order', () => {
    expect(isChiral(L)).toBe(true);
    expect(rotationalOrder(L)).toBe(1);
    expect(isChiral(S)).toBe(true);
    expect(rotationalOrder(S)).toBe(2);
    expect(isChiral(square)).toBe(false);
    expect(rotationalOrder(square)).toBe(4);
  });

  it('outlines: corners merged, half-cells give 45° edges, pinches and holes are caught', () => {
    expect(polygonOf(cell(0, 0))).toHaveLength(4);
    expect(polygonOf(square)).toHaveLength(4);
    expect(polygonOf(L)).toHaveLength(6);
    expect(reflexCount(polygonOf(L))).toBe(1);
    const tri = half(0, 0, 0); // top + right quarters: triangle (0,0),(1,0),(1,1)
    expect(polygonOf(tri)).toHaveLength(3);
    expect(outlineArea(polygonOf(tri))).toBeCloseTo(0.5, 12);
    // Two cells touching at a corner only: pinched.
    expect(isCleanPiece(cells([0, 0], [1, 1]))).toBe(false);
    // A ring has a hole: two loops.
    const ring = cells([0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2]);
    expect(outline(ring).loops).toHaveLength(2);
    expect(isCleanPiece(ring)).toBe(false);
    // A lone quarter breaks the half-cell rule.
    expect(isCleanPiece([{ x: 0, y: 0, q: 0 }])).toBe(false);
  });

  it('tiling is exact and rotation-only', () => {
    const region = cells([0, 0], [1, 0], [2, 0], [0, 1]); // L-tetromino
    const a = cells([0, 0], [1, 0]);
    const b = cells([0, 0], [0, 1]);
    expect(tiles(region, [a, b])).toBe(true);
    // Mirror of an L cannot fill an L.
    expect(tiles(L, [mirror(L)])).toBe(false);
    expect(tiles(L, [rot90(L)])).toBe(true);
    // Area mismatch never tiles.
    expect(tiles(L, [square])).toBe(false);
    expect(misplacedQuarters(rot90(L), L)).toBe(0);
    expect(misplacedQuarters(mirror(L), L)).toBeGreaterThan(0);
  });

  it('the independent outline test agrees with the lattice key at arbitrary angles', () => {
    const shapes = [L, S, union(L, half(1, 1, 2)), normalize(union(cells([0, 0], [1, 0], [1, 1], [2, 1], [2, 2]), half(0, 1, 0)))];
    for (const a of shapes) {
      expect(isCleanPiece(a)).toBe(true);
      const pa = polygonOf(a);
      for (const b of shapes) {
        for (const deg of [0, 37, 90, 133, 211, 299]) {
          const pb = rotatePts(polygonOf(rotN(b, 1)), deg, { x: 0, y: 0 });
          expect(outlinesCongruent(pa, pb, 1e-6)).toBe(congruent(a, b));
          const pm = rotatePts(polygonOf(mirror(b)), deg, { x: 3, y: 1 });
          expect(outlinesCongruent(pa, pm, 1e-6)).toBe(congruent(a, mirror(b)));
        }
      }
    }
  });
});
