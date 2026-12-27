import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { CAP_EM, DIGIT_EM, FS, LABEL_H, LABEL_W, MAX_LETTER_EM, NOMINAL, OWN_MARGIN } from '../difficulty';
import { area, clipConvex } from '../generate/geom';
import { lensArea } from '../generate/layout';
import { LETTERS } from '../generate/letters';
import { MAX_N, MIN_N, classify, lookalikesOf, reversalOf } from '../generate/numbers';
import { boxInside, boxRegionDist, inside, lineDist, regionDist } from '../generate/ops';
import { CORNERS, fit, fitScale, labelBox, period, shapeArea, shapePoly } from '../generate/shapes';
import { ALL_KINDS, type ShapeKind } from '../types';

const outline = (kind: ShapeKind, cx: number, cy: number, s: number, rot: number) => ({ kind, cx, cy, s, poly: shapePoly(kind, cx, cy, s, rot) });

describe('numbers', () => {
  it('reversal: 43 ↔ 34; none for 44 or 40; always 10–99', () => {
    expect(reversalOf(43)).toBe(34);
    expect(reversalOf(44)).toBeNull();
    expect(reversalOf(40)).toBeNull();
    for (let n = MIN_N; n <= MAX_N; n++) {
      const r = reversalOf(n);
      if (r !== null) {
        expect(r).toBeGreaterThanOrEqual(MIN_N);
        expect(reversalOf(r)).toBe(n);
      }
    }
  });
  it('look-alikes differ in one digit by a known pair, never the reversal, never the number itself', () => {
    expect(lookalikesOf(43)).toContain(48);
    expect(lookalikesOf(17)).toEqual(expect.arrayContaining([11, 77]));
    for (let n = MIN_N; n <= MAX_N; n++)
      for (const m of lookalikesOf(n)) {
        expect(m).not.toBe(n);
        expect(m).not.toBe(reversalOf(n));
        expect(m).toBeGreaterThanOrEqual(MIN_N);
        const a = String(n);
        const b = String(m);
        expect([0, 1].filter((i) => a[i] !== b[i])).toHaveLength(1);
      }
  });
  it('classify: same number other kind, reversal and look-alike in the same kind; nothing else', () => {
    const t = { kind: 'hexagon' as const, number: 43 };
    expect(classify(t, { kind: 'circle', number: 43 })).toBe('otherKind');
    expect(classify(t, { kind: 'hexagon', number: 34 })).toBe('reversal');
    expect(classify(t, { kind: 'hexagon', number: 48 })).toBe('lookalike');
    expect(classify(t, { kind: 'circle', number: 34 })).toBeNull();
    expect(classify(t, { kind: 'hexagon', number: 43 })).toBeNull();
    expect(classify(t, { kind: 'hexagon', number: 44 })).toBeNull();
  });
  it('letters: A–Z without I, O and Q', () => {
    expect(LETTERS).toHaveLength(23);
    for (const l of 'IOQ') expect(LETTERS).not.toContain(l);
  });
});

describe('outlines and label fitting', () => {
  it('the label box is sized for two digits plus the widest letter', () => {
    expect(LABEL_W).toBeCloseTo((2 * DIGIT_EM + MAX_LETTER_EM) * FS, 6);
    expect(LABEL_H).toBeGreaterThan(CAP_EM * FS);
  });

  it('at every whole-degree tilt, the label fits inside every kind with its margin, from the fitted size up', () => {
    for (const kind of ALL_KINDS)
      for (let rot = 0; rot < 360; rot += kind === 'circle' ? 360 : 1)
        for (const k of [1, NOMINAL * 0.85, NOMINAL * 1.25]) {
          const s = fitScale(kind, rot) * k;
          const box = labelBox(kind, 100, 100, s, rot)!;
          expect(box, `${kind} ${rot}`).not.toBeNull();
          expect(boxInside(box, outline(kind, 100, 100, s, rot)), `${kind} ${rot} ×${k}`).toBeGreaterThanOrEqual(OWN_MARGIN - 0.03);
        }
  });

  it('the fit is the smallest: 2 % smaller and the label no longer fits', () => {
    for (const kind of ALL_KINDS.filter((k) => k !== 'circle'))
      for (const rot of [0, 17, 33]) {
        const f = fit(kind, rot);
        const s = f.s * 0.98;
        // No centre position works: check a fine grid around the fitted spot.
        let any = false;
        for (let dx = -6; dx <= 6 && !any; dx += 0.5)
          for (let dy = -6; dy <= 6 && !any; dy += 0.5)
            if (boxInside({ cx: f.ox * 0.98 + dx, cy: f.oy * 0.98 + dy, w: LABEL_W, h: LABEL_H }, outline(kind, 0, 0, s, rot)) >= OWN_MARGIN) any = true;
        expect(any, `${kind} ${rot}`).toBe(false);
      }
  });

  it('periods and corners: each kind repeats with its symmetry', () => {
    for (const kind of ALL_KINDS.filter((k) => k !== 'circle')) {
      const a = shapePoly(kind, 0, 0, 10, 7);
      const b = shapePoly(kind, 0, 0, 10, 7 + period(kind));
      // Same vertex set.
      for (const p of a) expect(b.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6)).toBe(true);
      expect(a).toHaveLength(CORNERS[kind]);
    }
  });

  it('the diamond is a rhombus far from square (64°/116°); the trapezoid has one pair of parallel sides', () => {
    const d = shapePoly('diamond', 0, 0, 10, 0);
    const ang = (o: { x: number; y: number }, a: { x: number; y: number }, b: { x: number; y: number }) =>
      (Math.acos(((a.x - o.x) * (b.x - o.x) + (a.y - o.y) * (b.y - o.y)) / (Math.hypot(a.x - o.x, a.y - o.y) * Math.hypot(b.x - o.x, b.y - o.y))) * 180) / Math.PI;
    const angles = d.map((o, i) => ang(o, d[(i + 3) % 4]!, d[(i + 1) % 4]!));
    expect(Math.min(...angles)).toBeLessThan(66);
    expect(Math.max(...angles)).toBeGreaterThan(114);
    const t = shapePoly('trapezoid', 0, 0, 10, 0);
    const len = (i: number) => Math.hypot(t[(i + 1) % 4]!.x - t[i]!.x, t[(i + 1) % 4]!.y - t[i]!.y);
    expect(len(0)).toBeLessThan(0.7 * len(2));
  });

  it('areas: polygon formula, convex clip and the circle lens agree with Monte Carlo', () => {
    const rng = makeRng(7);
    for (let t = 0; t < 12; t++) {
      const kinds: ShapeKind[] = [ALL_KINDS[t % 7]!, ALL_KINDS[(t * 3 + 1) % 7]!];
      const a = outline(kinds[0]!, 0, 0, 20, rng.int(0, 360));
      const b = outline(kinds[1]!, rng.range(-20, 20), rng.range(-20, 20), 18, rng.int(0, 360));
      const exact = a.kind === 'circle' && b.kind === 'circle' ? lensArea(20, 18, Math.hypot(b.cx, b.cy)) : area(clipConvex(a.poly, b.poly));
      let hit = 0;
      const N = 40000;
      for (let i = 0; i < N; i++) {
        const p = { x: rng.range(-45, 45), y: rng.range(-45, 45) };
        if (inside(p, a) && inside(p, b)) hit++;
      }
      expect(Math.abs(exact - (hit / N) * 8100)).toBeLessThan(0.03 * Math.min(shapeArea(a.kind, 20), shapeArea(b.kind, 18)) + 8);
    }
  });

  it('distances: box/outline and outline/outline distances match a dense sampling', () => {
    const rng = makeRng(11);
    for (let t = 0; t < 30; t++) {
      const kind = ALL_KINDS[t % 7]!;
      const o = outline(kind, 0, 0, 20, rng.int(0, 360));
      const box = { cx: rng.range(-60, 60), cy: rng.range(-60, 60), w: LABEL_W, h: LABEL_H };
      // Sample the box region; the distance to the shape region is the min over samples (0 when any is inside).
      let best = Infinity;
      for (let i = 0; i <= 40; i++)
        for (let j = 0; j <= 14; j++) {
          const p = { x: box.cx - box.w / 2 + (box.w * i) / 40, y: box.cy - box.h / 2 + (box.h * j) / 14 };
          best = Math.min(best, inside(p, o) ? 0 : lineDist(p, o));
        }
      expect(Math.abs(boxRegionDist(box, o) - best)).toBeLessThan(0.6);
      const o2 = outline(ALL_KINDS[(t + 3) % 7]!, rng.range(-70, 70), rng.range(-70, 70), 16, rng.int(0, 360));
      let b2 = Infinity;
      for (const p of o2.kind === 'circle' ? Array.from({ length: 720 }, (_, k) => ({ x: o2.cx + 16 * Math.cos((k * Math.PI) / 360), y: o2.cy + 16 * Math.sin((k * Math.PI) / 360) })) : o2.poly.flatMap((a, k) => {
        const b = o2.poly[(k + 1) % o2.poly.length]!;
        return Array.from({ length: 200 }, (_, u) => ({ x: a.x + ((b.x - a.x) * u) / 200, y: a.y + ((b.y - a.y) * u) / 200 }));
      }))
        b2 = Math.min(b2, inside(p, o) ? 0 : lineDist(p, o));
      if (b2 > 0.5) expect(Math.abs(regionDist(o, o2) - b2)).toBeLessThan(0.5);
      else expect(regionDist(o, o2)).toBeLessThan(0.6);
    }
  });
});
