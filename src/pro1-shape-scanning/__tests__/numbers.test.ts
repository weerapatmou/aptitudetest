import { describe, expect, it } from 'vitest';
import { classify, lookalikesOf, nearOf, reversalOf, trapsOf } from '../generate/numbers';
import { boxPoly, fitNumber, pointInPoly, polyDist, shapePoly } from '../generate/geometry';
import { DIGIT_H, DIGIT_W, NUM_MARGIN } from '../difficulty';
import { SHAPE_KINDS } from '../types';

describe('trap numbers', () => {
  it('reversal: two distinct digits, no trailing zero', () => {
    expect(reversalOf(47)).toBe(74);
    expect(reversalOf(17)).toBe(71);
    expect(reversalOf(44)).toBeNull();
    expect(reversalOf(40)).toBeNull();
    expect(reversalOf(7)).toBeNull();
  });

  it('look-alikes swap one digit 1/7, 3/8, 6/9 and never equal the reversal', () => {
    expect(lookalikesOf(47)).toEqual([41]);
    expect(lookalikesOf(16)).toEqual([19, 76]);
    expect(lookalikesOf(38)).toEqual([33, 88]); // 83 is the reversal
    expect(lookalikesOf(7)).toEqual([1]);
    expect(lookalikesOf(42)).toEqual([]);
    for (let n = 1; n <= 99; n++) expect(lookalikesOf(n)).not.toContain(reversalOf(n));
  });

  it('near is ±1 within 1–99, minus the other classes', () => {
    expect(nearOf(47)).toEqual([46, 48]);
    expect(nearOf(1)).toEqual([2]);
    expect(nearOf(99)).toEqual([98]);
    expect(nearOf(12)).toEqual([11, 13]);
    expect(nearOf(32)).toEqual([31, 33]);
  });

  it('classify covers exactly the trap sets', () => {
    for (const kind of SHAPE_KINDS)
      for (let n = 1; n <= 99; n++) {
        const t = { kind, number: n };
        const traps = trapsOf(t);
        for (const k of SHAPE_KINDS)
          for (let m = 1; m <= 99; m++) {
            const cls = classify(t, { kind: k, number: m });
            const listed = (Object.keys(traps) as (keyof typeof traps)[]).find((c) => traps[c].some((x) => x.kind === k && x.number === m)) ?? null;
            expect(cls).toBe(listed);
          }
      }
  });
});

describe('geometry', () => {
  it('the fitted size holds a 2-digit number with clearance at every rotation, and scaling keeps it', () => {
    for (const kind of SHAPE_KINDS)
      for (let rot = 0; rot < 360; rot += 7)
        for (const size of [1, 1.3]) {
          const f = fitNumber(kind, rot);
          const r = f.r * size;
          const box = { cx: f.ox * size, cy: f.oy * size, w: 2 * DIGIT_W, h: DIGIT_H };
          if (kind === 'circle') {
            const far = Math.max(...boxPoly(box).map((p) => Math.hypot(p.x, p.y)));
            expect(r - far).toBeGreaterThanOrEqual(NUM_MARGIN);
          } else {
            // Every corner inside the outline shrunk by the margin ⇒ ≥ margin from the outline.
            const n = ({ triangle: 3, square: 4, pentagon: 5 } as const)[kind];
            const inner = shapePoly(kind, 0, 0, r - NUM_MARGIN / Math.cos(Math.PI / n), rot);
            for (const c of boxPoly(box)) expect(pointInPoly(c, inner)).toBe(true);
          }
        }
  });

  it('polyDist: 0 when overlapping, exact gap otherwise', () => {
    const a = boxPoly({ cx: 0, cy: 0, w: 10, h: 10 });
    expect(polyDist(a, boxPoly({ cx: 4, cy: 0, w: 10, h: 10 }))).toBe(0);
    expect(polyDist(a, boxPoly({ cx: 0, cy: 0, w: 2, h: 2 }))).toBe(0);
    expect(polyDist(a, boxPoly({ cx: 17, cy: 0, w: 10, h: 10 }))).toBeCloseTo(7);
  });
});
