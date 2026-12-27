import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { ALL_OUTLINES, CONVEX, outline } from '../geom/outlines';
import { chordPts, pointAt, split } from '../geom/cut';
import { bruteDist, certifyFar, fit, lowerBound, mirrorSymmetric, prep } from '../geom/match';
import { area, centroid, cornerAngles, dist, pose, selfIntersects, signedArea, simplify, pointPolyDist } from '../geom/vec';
import { slice, figureOf } from '../generate/slice';
import { MATCH_TOL } from '../difficulty';

describe('outlines', () => {
  it.each(ALL_OUTLINES)('%s is a simple CCW polygon about 100 units across, centred', (k) => {
    const p = outline(k);
    expect(signedArea(p)).toBeGreaterThan(0);
    expect(selfIntersects(p)).toBe(false);
    const xs = p.map((q) => q.x), ys = p.map((q) => q.y);
    const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
    expect(Math.max(w, h)).toBeGreaterThan(85);
    expect(Math.max(w, h)).toBeLessThanOrEqual(100.5);
    expect(Math.abs(Math.max(...xs) + Math.min(...xs))).toBeLessThan(0.5);
    expect(Math.abs(Math.max(...ys) + Math.min(...ys))).toBeLessThan(0.5);
  });
  it('convex outlines are convex; star, cross and stick figure are not', () => {
    for (const k of ALL_OUTLINES) {
      const convex = cornerAngles(outline(k), 0.01).every((a) => a <= 180.01);
      expect(convex, k).toBe(CONVEX.includes(k));
    }
  });
});

describe('cuts', () => {
  it('an arc chord bulges by its sagitta and keeps both ends', () => {
    const a = { x: 0, y: 0 }, b = { x: 60, y: 0 };
    for (const sag of [12, -15]) {
      const c = chordPts(a, b, sag);
      expect(dist(c[0]!, a)).toBe(0);
      expect(dist(c[c.length - 1]!, b)).toBe(0);
      const far = Math.max(...c.map((q) => Math.abs(q.y)));
      expect(far).toBeCloseTo(Math.abs(sag), 0);
      // all on one side of the chord, the opposite sides for opposite signs
      const side = Math.sign(c[Math.floor(c.length / 2)]!.y);
      expect(c.slice(1, -1).every((q) => Math.sign(q.y) === side)).toBe(true);
      if (sag === 12) expect(side).toBe(1);
      else expect(side).toBe(-1);
    }
  });
  it('a split keeps the area and gives two simple polygons', () => {
    const sq = outline('square');
    const a = pointAt(sq, 10), b = pointAt(sq, 200);
    for (const sag of [0, 14, -14]) {
      const [p, q] = split(sq, a, b, chordPts(a.pt, b.pt, sag));
      expect(area(p) + area(q)).toBeCloseTo(area(sq), 4);
      expect(selfIntersects(p)).toBe(false);
      expect(selfIntersects(q)).toBe(false);
    }
  });
  it('slicing covers the outline exactly with n pieces, in every outline', () => {
    const rng = makeRng(31);
    for (const k of ALL_OUTLINES) {
      for (const n of [3, 5]) {
        let s = null;
        for (let t = 0; t < 20 && !s; t++) s = slice(outline(k), n, 1, rng, 0.4);
        expect(s, `${k} ${n}`).not.toBeNull();
        const f = figureOf(s!);
        expect(f.regions).toHaveLength(n);
        expect(f.cuts).toHaveLength(n - 1);
        expect(f.cuts.filter((c) => c.arc)).toHaveLength(1);
        const sum = f.regions.reduce((acc, r) => acc + area(r), 0);
        expect(sum).toBeCloseTo(area(outline(k)), 3);
        for (const r of f.regions) expect(selfIntersects(r)).toBe(false);
      }
    }
  });
});

describe('congruence (turn and flip)', () => {
  const rng = makeRng(77);
  const pieces: ReturnType<typeof figureOf>['regions'] = [];
  for (const k of ALL_OUTLINES) {
    const s = slice(outline(k), 4, 2, rng, 0.4);
    if (s) pieces.push(...figureOf(s).regions);
  }

  it('a piece turned, moved and turned over still matches itself', () => {
    expect(pieces.length).toBeGreaterThan(20);
    for (const p of pieces) {
      const c = centroid(p);
      const centred = p.map((q) => ({ x: q.x - c.x, y: q.y - c.y }));
      for (const flip of [false, true]) {
        const moved = pose(centred, { x: rng.range(-50, 50), y: rng.range(-50, 50) }, rng.range(0, 360), flip);
        const f = fit(prep(p), prep(moved));
        expect(f.d).toBeLessThanOrEqual(MATCH_TOL);
        expect(certifyFar(prep(p), prep(moved), 3)).toBe(false);
      }
    }
  });

  it('the fast search agrees with an every-degree scan', () => {
    let checked = 0;
    for (let i = 0; i + 1 < pieces.length && checked < 30; i += 2, checked++) {
      const a = prep(pieces[i]!), b = prep(pieces[i + 1]!);
      const fast = fit(a, b).d;
      const brute = bruteDist(a, b);
      // the fast search evaluates real alignments, so it never finds less than the scan
      // (up to the sampling step); for near shapes it finds the scan's minimum
      expect(fast).toBeGreaterThanOrEqual(brute - 1.6);
      if (brute <= 8) expect(fast).toBeLessThanOrEqual(brute + 1.6);
      expect(lowerBound(a, b)).toBeLessThanOrEqual(brute + 1.6);
      // the certificate is sound: whatever it certifies, the scan confirms
      for (const t of [4, 8, 12, 20]) if (certifyFar(a, b, t)) expect(brute).toBeGreaterThanOrEqual(t - 0.75);
    }
  });

  it('a mirror-symmetric piece is recognised as such, an asymmetric one is not', () => {
    const rect = prep([{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 20 }, { x: 0, y: 20 }]);
    const lshape = prep([{ x: 0, y: 0 }, { x: 40, y: 0 }, { x: 40, y: 12 }, { x: 14, y: 12 }, { x: 14, y: 30 }, { x: 0, y: 30 }]);
    const tri = prep([{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 12, y: 25 }]);
    expect(mirrorSymmetric(rect, MATCH_TOL)).toBe(true);
    expect(mirrorSymmetric(lshape, MATCH_TOL)).toBe(false);
    expect(mirrorSymmetric(tri, MATCH_TOL)).toBe(false);
  });

  it('simplify stays within its tolerance', () => {
    for (const p of pieces.slice(0, 20)) {
      const s = simplify(p, 0.3);
      expect(s.length).toBeLessThanOrEqual(p.length);
      for (const q of p) expect(pointPolyDist(q, s)).toBeLessThanOrEqual(0.3 + 1e-9);
    }
  });
});
