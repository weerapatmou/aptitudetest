import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { EXAM_ITEMS, EXAM_SECONDS, GLYPH_PX, K, LEVELS, PAGE_SIZE } from '../difficulty';
import { answerSequence, buildSheetAsync, generateItem, generateSheet, sheetItems } from '../generate';
import { PX_PER_U2, diffCount, inkOf, rasterize, sameRaster } from '../glyph/raster';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { checkItem, features, medoidOf, oddOneOut } from '../verify';
import { CHANGE_KINDS, GRID, type Item } from '../types';

const LV: Pro1Level[] = ['easy', 'normal', 'hard'];

/** Practice-sized sheets per level (memoised by generateSheet, so later tests reuse them). */
const sheetsOf = (level: Pro1Level, n: number, base = 4000) =>
  Array.from({ length: n }, (_, k) => generateSheet(base + k * 131, level, LEVELS[level].practiceItems));
const itemsOf = (level: Pro1Level, n: number) => sheetsOf(level, n).flatMap((s) => s.items);

describe('the booklet format', () => {
  it('60 items in 5:00 with 5 options, 3 pages of 20', () => {
    expect(EXAM_ITEMS).toBe(60);
    expect(EXAM_SECONDS).toBe(300);
    expect(K).toBe(5);
    expect(EXAM_ITEMS / PAGE_SIZE).toBe(3);
  });
});

describe('every item: exactly one identical option, every distractor one visible change', () => {
  for (const level of LV)
    it(`${level}: checkItem on ${seedCount(3)} practice sheets`, async () => {
      let i = 0;
      for (const s of sheetsOf(level, seedCount(3)))
        for (const it of s.items) {
          await sweepYield(i++, 10);
          const c = checkItem(it, level);
          expect(c, JSON.stringify(c)).toEqual({ ok: true });
          // The key is the model itself, pixel for pixel; no distractor is.
          const m = rasterize(it.model);
          expect(it.options.filter((o) => sameRaster(rasterize(o.glyph), m))).toHaveLength(1);
          for (const o of it.options) if (o.change) expect(o.change.text).toMatch(/^[^\s].*[^\s]$/);
          for (const o of it.options) if (o.change) expect(o.change.text).not.toMatch(/undefined|NaN/);
        }
    });

  it('an exam sheet: 60 checked items, exact answer quotas, no letter 4 rows running', async () => {
    const s = generateSheet(77, 'normal', EXAM_ITEMS);
    expect(s.items).toHaveLength(EXAM_ITEMS);
    let i = 0;
    for (const it of s.items) {
      await sweepYield(i++, 10);
      expect(checkItem(it, 'normal')).toEqual({ ok: true });
    }
    const counts = [0, 1, 2, 3, 4].map((a) => s.items.filter((it) => it.answer === a).length);
    expect(counts).toEqual([12, 12, 12, 12, 12]);
    let run = 1;
    for (let k = 1; k < s.items.length; k++) {
      run = s.items[k]!.answer === s.items[k - 1]!.answer ? run + 1 : 1;
      expect(run).toBeLessThanOrEqual(3);
    }
  });

  it('the generator replays a seed exactly, and the sliced builder gives the same sheet', async () => {
    const a = [...sheetItems(991, 'hard', 6)];
    const b = [...sheetItems(991, 'hard', 6)];
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    const c = await buildSheetAsync(992, 'easy', 5, undefined, undefined, 1);
    expect(JSON.stringify(c)).toBe(JSON.stringify({ seed: 992, level: 'easy', items: [...sheetItems(992, 'easy', 5)] }));
    expect(generateItem(5, 'normal', 3).answer).toBe(3);
  });

  it('answer sequences use every letter equally often', () => {
    for (const n of [20, 60]) {
      const s = answerSequence(n, makeRng(n));
      for (let a = 0; a < 5; a++) expect(s.filter((x) => x === a)).toHaveLength(n / 5);
    }
  });
});

describe('levels differ along the skill: the size of the one change', () => {
  const stats = (items: Item[]) => {
    const shares = items.flatMap((it) => it.options.flatMap((o) => (o.change ? [o.change.diffShare] : [])));
    const els = items.map((it) => it.model.els.length);
    return {
      share: shares.reduce((a, b) => a + b, 0) / shares.length,
      small: shares.filter((s) => s < 0.09).length / shares.length,
      els: els.reduce((a, b) => a + b, 0) / els.length,
    };
  };

  it('easy > normal > hard in change size; hard is about 3–5 % of ink; hard glyphs are busier', () => {
    const e = stats(itemsOf('easy', 2));
    const n = stats(itemsOf('normal', 2));
    const h = stats(itemsOf('hard', 2));
    expect(e.share).toBeGreaterThan(n.share);
    expect(n.share).toBeGreaterThan(h.share);
    expect(h.share).toBeGreaterThan(0.03);
    expect(h.share).toBeLessThan(0.055);
    expect(h.els).toBeGreaterThan(e.els);
    // Normal mixes sizes: both small and large changes are common.
    expect(n.small).toBeGreaterThan(0.3);
    expect(n.small).toBeLessThan(0.8);
  });

  it('every change clears the level floor, and is visible at the phone size', () => {
    for (const level of LV) {
      const floor = LEVELS[level].floorU2;
      // px per unit at the phone glyph size, before the per-item crop (which only enlarges).
      const pxPerU = GLYPH_PX.phone / GRID;
      for (const it of itemsOf(level, 1))
        for (const o of it.options)
          if (o.change) {
            expect(o.change.diffPx / PX_PER_U2).toBeGreaterThanOrEqual(floor);
            expect((o.change.diffPx / PX_PER_U2) * pxPerU * pxPerU).toBeGreaterThanOrEqual(15);
          }
    }
  });

  it('all ten kinds of change occur on Normal; each level uses only its kinds', () => {
    const seen = new Set(itemsOf('normal', 3).flatMap((it) => it.options.flatMap((o) => (o.change ? [o.change.kind] : []))));
    expect([...seen].sort()).toEqual([...CHANGE_KINDS].sort());
    for (const level of LV)
      for (const it of itemsOf(level, 1)) for (const o of it.options) if (o.change) expect(LEVELS[level].kinds).toContain(o.change.kind);
  });
});

describe('no shortcuts', () => {
  const fifths = (items: Item[]) => [0, 1, 2, 3, 4].map((a) => items.filter((it) => it.answer === a).length / items.length);

  it('answer position is uniform within every sheet', () => {
    for (const level of LV) for (const s of sheetsOf(level, 2)) expect(fifths(s.items)).toEqual([0.2, 0.2, 0.2, 0.2, 0.2]);
  });

  it('no simple feature (ink, pieces, holes, width, height) makes the answer the odd one out', () => {
    for (const level of LV)
      for (const it of itemsOf(level, 2)) {
        const fs = it.options.map((o) => features(rasterize(o.glyph)));
        for (const k of Object.keys(fs[0]!) as (keyof (typeof fs)[0])[]) expect(oddOneOut(fs.map((f) => f[k]))).not.toBe(it.answer);
      }
  });

  /** Fractional credit for a heuristic that picks among tied options at random. */
  const credit = (vals: number[], target: number, answer: number) => {
    const at = vals.flatMap((v, i) => (v === target ? [i] : []));
    return at.includes(answer) ? 1 / at.length : 0;
  };

  it('amount of black does not give the answer away (median / most / least / most common)', () => {
    for (const level of LV) {
      const items = itemsOf(level, 3);
      const n = items.length;
      const tol = scaledTolerance(0.1, 60, n);
      let median = 0;
      let most = 0;
      let least = 0;
      let mode = 0;
      for (const it of items) {
        const ink = it.options.map((o) => inkOf(rasterize(o.glyph)));
        const sorted = ink.slice().sort((a, b) => a - b);
        median += credit(ink, sorted[2]!, it.answer);
        most += credit(ink, sorted[4]!, it.answer);
        least += credit(ink, sorted[0]!, it.answer);
        const count = (v: number) => ink.filter((x) => x === v).length;
        const best = Math.max(...ink.map(count));
        const at = ink.flatMap((v, i) => (count(v) === best ? [i] : []));
        mode += at.includes(it.answer) ? 1 / at.length : 0;
      }
      // Chance is 0.2. Exact ink cannot be judged by eye; these bounds keep even a pixel-counter well short of a key.
      expect(median / n, `${level} median`).toBeLessThan(0.37 + tol);
      expect(most / n, `${level} most`).toBeLessThan(0.25 + tol);
      expect(least / n, `${level} least`).toBeLessThan(0.25 + tol);
      expect(mode / n, `${level} mode`).toBeLessThan(0.37 + tol);
    }
  });

  it('comparing the options with each other (the medoid) fails on every focal item and on a share of each sheet', () => {
    for (const level of LV) {
      const items = itemsOf(level, 3);
      const focal = items.filter((it) => it.focal);
      expect(focal.length / items.length).toBeCloseTo(LEVELS[level].focalP, 1);
      for (const it of focal) {
        const rs = it.options.map((o) => rasterize(o.glyph));
        expect(medoidOf(rs)).not.toBe(it.answer);
        // All four changes on one element, and all five versions of it differ.
        expect(new Set(it.options.flatMap((o) => (o.change ? [o.change.target] : []))).size).toBe(1);
      }
      const hits = items.filter((it) => medoidOf(it.options.map((o) => rasterize(o.glyph))) === it.answer).length;
      expect(hits / items.length).toBeLessThanOrEqual(1 - LEVELS[level].focalP + 0.05);
    }
  });

  it('each row is a new pictogram: far from the previous eight, and a different body from the last', () => {
    const s = generateSheet(77, 'normal', EXAM_ITEMS);
    const rs = s.items.map((it) => rasterize(it.model));
    for (let i = 1; i < rs.length; i++) {
      expect(s.items[i]!.model.els[0]!.kind).not.toBe(s.items[i - 1]!.model.els[0]!.kind);
      for (let j = Math.max(0, i - 8); j < i; j++) expect(diffCount(rs[i]!, rs[j]!)).toBeGreaterThanOrEqual(0.35 * inkOf(rs[i]!));
    }
  });
});
