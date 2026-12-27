import { describe, expect, it } from 'vitest';
import { Drawing, lineCross, offsetOf, paramOf, pointAt, segFrom, DIRS, type P } from '../generate/lattice';
import { SHAPE_POOL } from '../generate/shapes';
import { REGION_SHAPES } from '../generate/regions';
import { contains } from '../generate/legend';
import { SHAPE_BY_ID } from '../generate/shapes';
import { findFits, placementsWith } from '../generate/verify';

describe('hidden-figures lattice', () => {
  it('pointAt / offsetOf / paramOf round-trip in every direction', () => {
    for (const d of DIRS) {
      for (let k = -5; k <= 5; k++) {
        for (let p = -3; p <= 3; p++) {
          const q = pointAt(d, k, p);
          expect(offsetOf(d, q)).toBe(k);
          expect(paramOf(d, q)).toBe(p);
        }
      }
    }
  });

  it('lines cross at integer points when diagonal offsets share a parity', () => {
    for (const d1 of DIRS) {
      for (const d2 of DIRS) {
        if (d1 === d2) {
          expect(lineCross(d1, 1, d2, 3)).toBeNull();
          continue;
        }
        for (const k1 of [-2, 0, 4]) {
          for (const k2 of [-4, 2, 6]) {
            const p = lineCross(d1, k1, d2, k2)!;
            expect(p).not.toBeNull();
            expect(offsetOf(d1, p)).toBe(k1);
            expect(offsetOf(d2, p)).toBe(k2);
          }
        }
      }
    }
    // D × A with mixed parity would cross off the lattice: refused.
    expect(lineCross('D', 0, 'A', 1)).toBeNull();
  });

  it('merges collinear pieces and measures coverage exactly', () => {
    const dr = new Drawing();
    dr.add(segFrom([0, 0], [3, 0]));
    dr.add(segFrom([3, 0], [5, 0])); // touching: merges
    dr.add(segFrom([7, 0], [9, 0]));
    expect(dr.segments()).toHaveLength(2);
    expect(dr.covers('H', 0, 1, 5)).toBe(true);
    expect(dr.covers('H', 0, 4, 8)).toBe(false);
    expect(dr.uncovered('H', 0, 4, 8)).toBe(2);
    dr.add(segFrom([4, 0], [8, 0])); // bridges the gap
    expect(dr.segments()).toHaveLength(1);
    expect(dr.covers('H', 0, 0, 9)).toBe(true);
  });

  it('finds stops, vertices and loose ends', () => {
    const dr = new Drawing();
    for (const [a, b] of [
      [[0, 0], [4, 0]],
      [[4, 0], [4, 4]],
      [[4, 4], [0, 4]],
      [[0, 4], [0, 0]],
    ] as [P, P][])
      dr.add(segFrom(a, b));
    expect(dr.looseEnds()).toHaveLength(0);
    expect(dr.stops('D', 0)).toEqual([0, 4]); // the diagonal of the square meets the frame at its corners
    dr.add(segFrom([1, 1], [3, 3]));
    expect(dr.looseEnds()).toHaveLength(2);
    expect(dr.vertices()).toHaveLength(6);
  });
});

describe('hidden-figures shape pool', () => {
  const all = [...SHAPE_POOL, ...REGION_SHAPES];

  it('every shape is a simple lattice polygon, clockwise, without collinear neighbours', () => {
    for (const s of all) {
      expect(s.area).toBeGreaterThan(0);
      for (let i = 0; i < s.edges.length; i++) {
        const e = s.edges[i]!;
        const f = s.edges[(i + 1) % s.edges.length]!;
        expect(e.dir === f.dir && e.k === f.k, `${s.id} edges ${i}/${i + 1} collinear`).toBe(false);
        expect(e.hi - e.lo).toBeGreaterThanOrEqual(1);
      }
      // No two non-adjacent edges touch or cross.
      for (let i = 0; i < s.pts.length; i++) {
        for (let j = i + 2; j < s.pts.length; j++) {
          if (i === 0 && j === s.pts.length - 1) continue;
          expect(segmentsTouch(s.pts[i]!, s.pts[(i + 1) % s.pts.length]!, s.pts[j]!, s.pts[(j + 1) % s.pts.length]!), `${s.id} ${i}×${j}`).toBe(false);
        }
      }
    }
  });

  it('legend shapes share one size class: a 4-unit box, at least 2 units the other way', () => {
    for (const s of SHAPE_POOL) {
      expect(Math.max(s.w, s.h)).toBe(4);
      expect(Math.min(s.w, s.h)).toBeGreaterThanOrEqual(2);
      expect(s.area).toBeGreaterThanOrEqual(4);
      expect(s.area).toBeLessThanOrEqual(14);
    }
    for (const r of REGION_SHAPES) expect(Math.max(r.w, r.h)).toBeLessThanOrEqual(3);
  });

  it('no two pool shapes have the same outline', () => {
    // Outline = the set of its edges (vertex sets alone can repeat: the four V-notches).
    const keys = SHAPE_POOL.map((s) => JSON.stringify(s.edges.map((e) => `${e.dir}:${e.k}:${e.lo}:${e.hi}`).sort()));
    expect(new Set(keys).size).toBe(keys.length);
    expect(new Set(SHAPE_POOL.map((s) => s.id)).size).toBe(SHAPE_POOL.length);
  });

  it('containment: an L holds a rectangle on its extended lines, a triangle holds no square', () => {
    expect(contains(SHAPE_BY_ID.get('l-1')!, SHAPE_BY_ID.get('rect-w')!)).toBe(true);
    expect(contains(SHAPE_BY_ID.get('tri-tl')!, SHAPE_BY_ID.get('rect-43')!)).toBe(false);
  });

  it('a shape fits its own outline exactly once; missing one edge, it is "almost there"', () => {
    for (const s of SHAPE_POOL) {
      const dr = new Drawing();
      s.edges.forEach((e, i) => {
        if (i > 0) dr.add({ dir: e.dir, k: e.k, lo: e.lo, hi: e.hi });
      });
      expect(findFits(s, dr)).toHaveLength(0);
      const almost = placementsWith(s, dr, s.edges.length - 1);
      expect(almost.some((p) => p.t[0] === 0 && p.t[1] === 0 && p.covered.indexOf(false) === 0)).toBe(true);
      const e0 = s.edges[0]!;
      dr.add({ dir: e0.dir, k: e0.k, lo: e0.lo, hi: e0.hi });
      expect(findFits(s, dr)).toEqual([[0, 0]]);
    }
  });
});

function segmentsTouch(a: P, b: P, c: P, d: P): boolean {
  const cr = (o: P, p: P, q: P) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const on = (o: P, p: P, q: P) =>
    Math.min(o[0], p[0]) <= q[0] && q[0] <= Math.max(o[0], p[0]) && Math.min(o[1], p[1]) <= q[1] && q[1] <= Math.max(o[1], p[1]);
  const d1 = cr(c, d, a);
  const d2 = cr(c, d, b);
  const d3 = cr(a, b, c);
  const d4 = cr(a, b, d);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return true;
  return (d1 === 0 && on(c, d, a)) || (d2 === 0 && on(c, d, b)) || (d3 === 0 && on(a, b, c)) || (d4 === 0 && on(a, b, d));
}
