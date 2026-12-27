import { describe, it, expect } from 'vitest';
import { canTile, tilings } from '../generate/tiling';
import { congruent, mirrorX, rot } from '../generate/poly';
import type { Polygon } from '../types';

// A 10 × 8 lattice trapezoid-ish convex shape (no symmetry), cut by an L-shaped polyline.
const R: Polygon = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 12, y: 8 },
  { x: 2, y: 8 },
  { x: -2, y: 4 },
];
// Cut from (4, 0) up to (4, 4), across to (8, 4), up to (8, 8).
const A: Polygon = [
  { x: 4, y: 0 },
  { x: 10, y: 0 },
  { x: 12, y: 8 },
  { x: 8, y: 8 },
  { x: 8, y: 4 },
  { x: 4, y: 4 },
];
const B: Polygon = [
  { x: 8, y: 8 },
  { x: 2, y: 8 },
  { x: -2, y: 4 },
  { x: 0, y: 0 },
  { x: 4, y: 0 },
  { x: 4, y: 4 },
  { x: 8, y: 4 },
];

const turn = (p: Polygon, deg: number, dx: number, dy: number) =>
  p.map((q) => {
    const r = rot(q, deg);
    return { x: r.x + dx, y: r.y + dy };
  });

describe('tiling — exact two-piece check', () => {
  it('the real pair tiles in exactly one way, from any turn and position', () => {
    for (const deg of [0, 37, 90, 163, 271]) {
      const t = tilings(turn(A, deg, 30, -7), turn(B, -deg * 2, -11, 50), R);
      expect(t).toHaveLength(1);
      expect(congruent(t[0]!, A)).toBe(true);
      // Placed exactly where A sits in R.
      for (const p of A) expect(t[0]!.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 1e-6)).toBe(true);
    }
  });

  it('order of the two pieces does not matter', () => {
    expect(canTile(B, A, R)).toBe(true);
  });

  it('a flipped piece never fits (rotation only)', () => {
    expect(canTile(mirrorX(A), B, R)).toBe(false);
    expect(canTile(A, mirrorX(B), R)).toBe(false);
  });

  it('a one-unit change to a cut bend breaks the fit', () => {
    const A2 = A.map((p) => (p.x === 8 && p.y === 4 ? { x: 9, y: 4 } : p));
    expect(canTile(A2, B, R)).toBe(false);
    // Same area but different shape (shear of the bend along its neighbours' line).
    const A3 = A.map((p) => (p.x === 8 && p.y === 4 ? { x: 9, y: 5 } : p));
    expect(canTile(A3, B, R)).toBe(false);
  });

  it('pieces with the right total area but a wrong outline do not fit', () => {
    const A4 = A.map((p) => (p.x === 12 ? { x: 11, y: 8 } : p)); // outline changed, cut intact
    expect(canTile(A4, B, R)).toBe(false);
  });

  it('a symmetric reference admits the mirrored dissection (sanity: the search is not too strict)', () => {
    const S: Polygon = [
      { x: 0, y: 0 },
      { x: 8, y: 0 },
      { x: 8, y: 6 },
      { x: 0, y: 6 },
    ];
    const P: Polygon = [
      { x: 0, y: 0 },
      { x: 3, y: 0 },
      { x: 3, y: 2 },
      { x: 5, y: 2 },
      { x: 5, y: 6 },
      { x: 0, y: 6 },
    ];
    const Q: Polygon = [
      { x: 3, y: 0 },
      { x: 8, y: 0 },
      { x: 8, y: 6 },
      { x: 5, y: 6 },
      { x: 5, y: 2 },
      { x: 3, y: 2 },
    ];
    expect(canTile(P, Q, S)).toBe(true);
    // The rectangle is symmetric, so the mirrored pieces also tile it.
    expect(canTile(mirrorX(P), mirrorX(Q), S)).toBe(true);
    // The rectangle also has a half-turn symmetry: the turned dissection is a second placement of P.
    expect(tilings(P, Q, S).length).toBe(2);
  });
});
