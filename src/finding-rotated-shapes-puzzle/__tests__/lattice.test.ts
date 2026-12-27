import { describe, expect, it } from 'vitest';
import {
  area2,
  areaPreservingStep,
  classify,
  hasMirrorSymmetry,
  isSimple,
  properlyCongruent,
  reflectX,
  rotationalSymmetryOrder,
  slide,
  type IPoly,
} from '../generate/lattice';
import { areaMismatch, cornerGap, place, sizeOf } from '../generate/fit';

/** Exact lattice turn by 90° (x, y) → (−y, x), plus a shift. */
const turn90 = (p: IPoly, dx = 0, dy = 0): IPoly => p.map((v) => ({ x: -v.y + dx, y: v.x + dy }));
// A chiral outline: a quadrilateral with an off-centre notch.
const SHAPE: IPoly = [
  { x: 0, y: 0 },
  { x: 60, y: 0 },
  { x: 60, y: 36 },
  { x: 42, y: 36 },
  { x: 36, y: 18 },
  { x: 30, y: 36 },
  { x: 0, y: 30 },
];

describe('exact lattice congruence', () => {
  it('a turned and shifted copy is a rotation, whatever the vertex order start', () => {
    const t = turn90(turn90(SHAPE, 7, -3), 1, 1);
    const shifted = [...t.slice(3), ...t.slice(0, 3)];
    expect(properlyCongruent(shifted, SHAPE)).toBe(true);
    expect(classify(shifted, SHAPE)).toBe('rotation');
  });

  it('a mirror image is never a rotation of a chiral outline', () => {
    expect(classify(reflectX(SHAPE), SHAPE)).toBe('mirror');
    expect(classify(turn90(reflectX(SHAPE), 5, 5), SHAPE)).toBe('mirror');
    expect(hasMirrorSymmetry(SHAPE)).toBe(false);
    expect(rotationalSymmetryOrder(SHAPE)).toBe(1);
  });

  it('detects symmetric outlines exactly', () => {
    const square: IPoly = [
      { x: 0, y: 0 },
      { x: 10, y: 0 },
      { x: 10, y: 10 },
      { x: 0, y: 10 },
    ];
    expect(rotationalSymmetryOrder(square)).toBe(4);
    const kite: IPoly = [
      { x: 0, y: 0 },
      { x: 6, y: 4 },
      { x: 0, y: 20 },
      { x: -6, y: 4 },
    ];
    expect(hasMirrorSymmetry(kite)).toBe(true);
    expect(rotationalSymmetryOrder(kite)).toBe(1);
    const parallelogram: IPoly = [
      { x: 0, y: 0 },
      { x: 20, y: 0 },
      { x: 26, y: 10 },
      { x: 6, y: 10 },
    ];
    expect(rotationalSymmetryOrder(parallelogram)).toBe(2);
  });

  it('rejects self-intersections and straight corners', () => {
    const bowtie: IPoly = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
      { x: 10, y: 0 },
      { x: 0, y: 10 },
    ];
    expect(isSimple(bowtie)).toBe(false);
    const straight: IPoly = [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 10, y: 0 },
      { x: 5, y: 8 },
    ];
    expect(isSimple(straight)).toBe(false);
    expect(isSimple(SHAPE)).toBe(true);
  });

  it('corner and edge slides keep the area exactly and change the outline', () => {
    for (const kind of ['corner', 'edge'] as const) {
      for (let i = 0; i < SHAPE.length; i++) {
        const step = areaPreservingStep(SHAPE, kind, i);
        expect(Number.isInteger(step.x) && Number.isInteger(step.y)).toBe(true);
        for (const k of [1, 2, -1]) {
          const { poly, changed } = slide(SHAPE, kind, i, k);
          expect(area2(poly)).toBe(area2(SHAPE));
          expect(changed.length).toBe(kind === 'corner' ? 1 : 2);
          if (isSimple(poly)) expect(classify(poly, SHAPE)).toBe('different');
        }
      }
    }
  });
});

describe('measured visibility', () => {
  it('a turned copy overlays exactly; the mirror image does not', () => {
    const t = turn90(SHAPE, 11, 4);
    expect(cornerGap(t, SHAPE).dist).toBeLessThan(1e-9);
    // Any float turn + shift, with the corner list started elsewhere.
    const f = place(SHAPE, { x: 3, y: -2 }, 37.5);
    expect(cornerGap([...f.slice(2), ...f.slice(0, 2)], SHAPE).dist).toBeLessThan(1e-9);
    expect(areaMismatch(t, SHAPE)).toBeLessThan(0.03);
    expect(cornerGap(reflectX(SHAPE), SHAPE).dist / sizeOf(SHAPE)).toBeGreaterThan(0.08);
    expect(areaMismatch(reflectX(SHAPE), SHAPE)).toBeGreaterThan(0.05);
  });

  it('a single moved corner shows up as a corner gap of about its move', () => {
    const moved = SHAPE.map((v, i) => (i === 4 ? { x: v.x, y: v.y - 12 } : v));
    const g = cornerGap(moved, SHAPE).dist;
    expect(g).toBeGreaterThan(12 * 0.5);
    expect(g).toBeLessThanOrEqual(12 + 1e-9);
    expect(cornerGap(SHAPE, SHAPE, { skipIdentity: true }).dist).toBeGreaterThan(5);
  });
});
