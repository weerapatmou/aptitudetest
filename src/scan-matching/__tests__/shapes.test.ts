import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import { makeLure, randomShape } from '../generate';
import { FAMILIES } from '../shapes/families';
import { FIT, MIN_GAP, minEdgeGap, shapeOk, shapePolygon } from '../shapes/geom';
import { PHONE_PX2_PER_PIXEL, R, coreDiffPx, diffCount, diffPx, diffRing, rasterize, type Raster } from '../shapes/raster';
import type { ShapeSpec } from '../types';

const turnRaster = (r: Raster) => {
  // 90° clockwise on screen: (i, j) → (R−1−j, i).
  const out = new Uint8Array(R * R);
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) out[i * R + (R - 1 - j)] = r.px[j * R + i]!;
  return out;
};
const mirrorRaster = (r: Raster) => {
  const out = new Uint8Array(R * R);
  for (let j = 0; j < R; j++) for (let i = 0; i < R; i++) out[j * R + (R - 1 - i)] = r.px[j * R + i]!;
  return out;
};
const count = (a: Uint8Array, b: Uint8Array) => a.reduce((s, v, k) => s + (v !== b[k] ? 1 : 0), 0);

describe('Scan matching — shape library', () => {
  it('has about 40 distinct families, each drawable and inside the tile', () => {
    expect(FAMILIES.length).toBeGreaterThanOrEqual(40);
    expect(new Set(FAMILIES.map((f) => f.id)).size).toBe(FAMILIES.length);
    const rng = makeRng(11);
    for (const f of FAMILIES) {
      let ok = 0;
      for (let k = 0; k < 40; k++) {
        const s = randomShape(rng, f, LEVELS.hard);
        if (!s) continue;
        ok++;
        const pts = shapePolygon(s);
        for (const [x, y] of pts) {
          expect(Math.abs(x)).toBeLessThanOrEqual(FIT + 1e-6);
          expect(Math.abs(y)).toBeLessThanOrEqual(FIT + 1e-6);
        }
        expect(minEdgeGap(pts)).toBeGreaterThanOrEqual(MIN_GAP);
      }
      expect(ok, f.id).toBeGreaterThanOrEqual(20);
    }
  });

  it('a turn lure is the exact 90° turn of its twin, a mirror lure its exact mirror image', () => {
    const rng = makeRng(5);
    let checked = 0;
    for (const f of FAMILIES) {
      const s = randomShape(rng, f, LEVELS.normal);
      if (!s) continue;
      const base = rasterize(shapePolygon(s));
      const turned = rasterize(shapePolygon({ ...s, rot: (s.rot + 2) % 8 }));
      const mirrored = rasterize(shapePolygon({ ...s, mir: !s.mir, rot: (8 - s.rot) % 8 }));
      // Pixel centres map onto pixel centres; allow a few boundary ties.
      expect(count(turnRaster(base), turned.px)).toBeLessThanOrEqual(12);
      expect(count(mirrorRaster(base), mirrored.px)).toBeLessThanOrEqual(12);
      checked++;
    }
    expect(checked).toBeGreaterThan(35);
  });

  it('every lure kind changes the outline; a notch lure differs only near its notch', () => {
    const rng = makeRng(99);
    const twin: ShapeSpec = { fam: 'rect', p: [0.6, 0.9], rot: 0, mir: false, notch: null, cut: null };
    const notched = makeLure(rng, twin, 'notch-add', LEVELS.hard)!;
    expect(notched.spec.notch).not.toBeNull();
    const a = rasterize(shapePolygon(twin));
    const b = rasterize(shapePolygon(notched.spec));
    const d = diffPx(a, b);
    // ≈ notch area (w × d) in phone px².
    const nArea = notched.spec.notch!.w * notched.spec.notch!.d * (40 / 2.2) ** 2;
    expect(Math.abs(d - nArea)).toBeLessThan(nArea * 0.5);
    const ring = diffRing(a, b)!;
    expect(ring.r).toBeLessThan(0.45);
    // The rectangle is symmetric: its mirror image is identical (such a lure is never accepted).
    const mir = makeLure(rng, twin, 'mirror', LEVELS.normal)!;
    expect(diffCount(a, rasterize(shapePolygon(mir.spec)))).toBe(0);
    for (const op of ['turn', 'stretch', 'cut'] as const) {
      const l = makeLure(rng, twin, op, op === 'turn' ? LEVELS.normal : LEVELS.easy)!;
      expect(l, op).not.toBeNull();
      expect(diffCount(a, rasterize(shapePolygon(l.spec))), op).toBeGreaterThan(0);
    }
    const back = makeLure(rng, notched.spec, 'notch-remove', LEVELS.hard)!;
    expect(diffCount(a, rasterize(shapePolygon(back.spec)))).toBe(0);
  });

  it('a hair-line edge shift has area but no thick core, so it never counts as a visible difference', () => {
    const thin: ShapeSpec = { fam: 'cross', p: [0.14, -0.3, 0.6, 0], rot: 0, mir: false, notch: null, cut: null };
    const a = rasterize(shapePolygon(thin));
    const b = rasterize(shapePolygon({ ...thin, p: [0.147, -0.3, 0.6, 0] }));
    expect(diffPx(a, b)).toBeGreaterThan(2);
    expect(coreDiffPx(a, b)).toBe(0);
    const notch = rasterize(shapePolygon({ ...thin, fam: 'rect', p: [0.6, 0.9], notch: { edge: 1, at: 0.5, w: 0.24, d: 0.18 } }));
    expect(coreDiffPx(rasterize(shapePolygon({ ...thin, fam: 'rect', p: [0.6, 0.9] })), notch)).toBeGreaterThan(4);
  });

  it('the packed-bit thick-difference count equals a plain 5×5 erosion', () => {
    const rng = makeRng(3);
    for (let k = 0; k < 12; k++) {
      const p = randomShape(rng, FAMILIES[k * 3]!, LEVELS.normal);
      const q = randomShape(rng, FAMILIES[k * 3 + 1]!, LEVELS.normal);
      if (!p || !q) continue;
      const a = rasterize(shapePolygon(p));
      const b = rasterize(shapePolygon(q));
      let n = 0;
      for (let j = 2; j < R - 2; j++)
        for (let i = 2; i < R - 2; i++) {
          let all = true;
          for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) if (a.px[(j + dj) * R + i + di] === b.px[(j + dj) * R + i + di]) all = false;
          if (all) n++;
        }
      expect(coreDiffPx(a, b)).toBeCloseTo(n * PHONE_PX2_PER_PIXEL, 6);
    }
  });

  it('rejects self-crossing or sliver outlines', () => {
    const bad: ShapeSpec = { fam: 'hourglass', p: [0.8, 0.8, 0.0, 0.9], rot: 0, mir: false, notch: null, cut: null };
    expect(shapeOk(bad)).toBe(false);
    // One raster pixel is a small fraction of a phone pixel.
    expect(PHONE_PX2_PER_PIXEL).toBeGreaterThan(0.02);
    expect(PHONE_PX2_PER_PIXEL).toBeLessThan(0.05);
  });
});
