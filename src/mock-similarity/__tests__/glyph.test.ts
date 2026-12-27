import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { LEVELS } from '../difficulty';
import { candidates } from '../glyph/changes';
import { makeModel, readable, readableAfter } from '../glyph/model';
import {
  FULL,
  N,
  RES,
  components,
  diffCount,
  enclosedHoles,
  mirrorRaster,
  openedCount,
  patch,
  rasterize,
  sameRaster,
  thinCount,
  winOf,
  type Raster,
} from '../glyph/raster';
import { elBox, glyphPaths, insideEl, rotQ } from '../glyph/shapes';
import { changedWin } from '../generate';
import { CHANGE_KINDS, type El, type Glyph } from '../types';

const LV: Pro1Level[] = ['easy', 'normal', 'hard'];

const el = (p: Partial<El>): El => ({ id: 0, role: 'part', kind: 'rect', cx: 6, cy: 6, w: 2, h: 2, rot: 0, ink: true, ...p });
const px = (r: Raster, x: number, y: number) => r[Math.floor(y * RES) * N + Math.floor(x * RES)]!;

function models(level: Pro1Level, n: number, base = 1): Glyph[] {
  const out: Glyph[] = [];
  for (let s = base; out.length < n; s++) {
    const m = makeModel(LEVELS[level], makeRng(s * 7919));
    if (m) out.push(m.glyph);
  }
  return out;
}

describe('primitives', () => {
  it('quarter turns compose and invert', () => {
    for (const [x, y] of [
      [1, 0],
      [0.5, -2],
    ])
      for (let k = 0; k < 4; k++) {
        const [a, b] = rotQ(x!, y!, k);
        expect(rotQ(a, b, 4 - k).map((v) => v + 0)).toEqual([x, y]);
      }
    expect(rotQ(1, 0, 1)).toEqual([-0, 1]); // clockwise on screen: right → down
  });

  it('shapes: a right triangle is chiral, its flip is the mirror image', () => {
    const t = el({ kind: 'rtri', w: 3, h: 2 });
    // Right angle at the bottom-left at rot 0.
    expect(insideEl(t, 6 - 1.4, 6 + 0.9)).toBe(true);
    expect(insideEl(t, 6 + 1.4, 6 - 0.9)).toBe(false);
    const f = { ...t, flip: true };
    expect(insideEl(f, 6 + 1.4, 6 + 0.9)).toBe(true);
    expect(insideEl(f, 6 - 1.4, 6 - 0.9)).toBe(false);
  });

  it('rings and arcs are hollow; holes paint white over ink', () => {
    const g: Glyph = { els: [el({ kind: 'ring', w: 4, h: 4, t: 1 })] };
    const r = rasterize(g);
    expect(px(r, 6, 6)).toBe(0);
    expect(px(r, 6 + 1.5, 6)).toBe(1);
    const a: Glyph = { els: [el({ kind: 'arc', w: 4, h: 2, t: 1 })] };
    const ra = rasterize(a);
    expect(px(ra, 6, 6 - 0.5)).toBe(1); // top of the ∩
    expect(px(ra, 6, 6 + 0.9)).toBe(0); // open at the bottom
    const h: Glyph = { els: [el({ w: 6, h: 6 }), el({ id: 1, role: 'hole', kind: 'disc', ink: false })] };
    const rh = rasterize(h);
    expect(px(rh, 6, 6)).toBe(0);
    expect(px(rh, 8.5, 8.5)).toBe(1);
    expect(enclosedHoles(rh)).toBe(1);
    expect(components(rh)).toBe(1);
  });

  it('a group lays out n sub-shapes along its direction', () => {
    const g = el({ kind: 'group', cx: 3, cy: 3, n: 3, gap: 2, sub: 'disc', sw: 1, sh: 1, rot: 1 });
    const b = elBox(g);
    expect(b).toEqual([2.5, 2.5, 3.5, 7.5]);
    expect(components(rasterize({ els: [g] }))).toBe(3);
  });

  it('the mirrored glyph rasterises to the mirrored raster', () => {
    for (const g of models('normal', 6)) expect(sameRaster(rasterize({ ...g, mirror: true }), mirrorRaster(rasterize(g)))).toBe(true);
  });

  it('SVG paths and the raster come from the same elements, in painter order', () => {
    for (const g of models('hard', 4)) {
      const paths = glyphPaths(g);
      const nPrims = g.els.reduce((s, e) => s + (e.kind === 'group' ? e.n! : 1), 0);
      expect(paths).toHaveLength(nPrims);
      expect(paths.map((p) => p.fill)).toEqual(g.els.flatMap((e) => Array(e.kind === 'group' ? e.n! : 1).fill(e.ink ? 'ink' : 'paper')));
      for (const p of paths) expect(p.d).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('local re-drawing equals a full redraw', () => {
  it('changedWin + patch gives the full raster for every candidate of every kind', async () => {
    let i = 0;
    for (const lv of LV)
      for (const g of models(lv, seedCount(4), 100)) {
        const base = rasterize(g);
        const rng = makeRng(++i);
        for (const k of CHANGE_KINDS)
          for (const c of candidates(k, g, rng)) {
            await sweepYield(i++);
            const win = changedWin(g, c.glyph);
            const full = rasterize(c.glyph);
            const local = win === FULL ? full : patch(base, rasterize(c.glyph, win), win);
            expect(sameRaster(local, full)).toBe(true);
          }
      }
  });

  it('readableAfter (local thin re-count) agrees with readable (full)', async () => {
    let i = 0;
    for (const lv of LV)
      for (let s = 1; s < 40 && i < seedCount(400); s++) {
        const m = makeModel(LEVELS[lv], makeRng(s * 31 + 7));
        if (!m) continue;
        const rng = makeRng(s);
        for (const k of CHANGE_KINDS)
          for (const c of candidates(k, m.glyph, rng).slice(0, 4)) {
            await sweepYield(i++);
            const r = rasterize(c.glyph);
            expect(readableAfter(c.glyph, r, m.stats, changedWin(m.glyph, c.glyph))).toBe(readable(c.glyph, r));
          }
      }
  });

  it('windowed morphology: counts over a partition of windows add up to the full count', () => {
    const half = N / 2;
    const parts: [number, number, number, number][] = [
      [0, 0, half - 1, half - 1],
      [half, 0, N - 1, half - 1],
      [0, half, half - 1, N - 1],
      [half, half, N - 1, N - 1],
    ];
    for (const g of models('normal', 5, 300)) {
      const r = rasterize(g);
      for (const paper of [false, true]) expect(parts.reduce((s, w) => s + thinCount(r, 1, w, paper), 0)).toBe(thinCount(r, 1, FULL, paper));
      expect(parts.reduce((s, w) => s + openedCount(r, 1, w), 0)).toBe(openedCount(r, 1));
    }
    expect(winOf([0, 0, 12, 12], 3)).toEqual(FULL);
  });
});

describe('model gates', () => {
  it('every model is readable, asymmetric, inside the canvas, and every element shows', () => {
    for (const lv of LV)
      for (const g of models(lv, seedCount(15), 500)) {
        const r = rasterize(g);
        expect(readable(g, r)).toBe(true);
        expect(diffCount(r, mirrorRaster(r))).toBeGreaterThan(0);
        for (const e of g.els) {
          const b = elBox(e);
          expect(b[0]).toBeGreaterThanOrEqual(0.5);
          expect(b[3]).toBeLessThanOrEqual(11.5);
        }
        const nEls = g.els.length;
        const spec = LEVELS[lv];
        expect(nEls).toBeGreaterThanOrEqual(1 + spec.parts[0] + spec.holes[0]);
        expect(nEls).toBeLessThanOrEqual(1 + spec.parts[1] + spec.holes[1]);
      }
  });

  it('glyphs on a level have 4–7 elements and use several body shapes', () => {
    const all = LV.flatMap((lv) => models(lv, 20, 900));
    for (const g of all) {
      expect(g.els.length).toBeGreaterThanOrEqual(4);
      expect(g.els.length).toBeLessThanOrEqual(7);
    }
    expect(new Set(all.map((g) => g.els[0]!.kind)).size).toBeGreaterThanOrEqual(4);
  });
});
