import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { mockPart } from '@/mock';
import { generateItem, generateSession, judge, planSession } from '../generate';
import { bruteDist, certifyFar, prep } from '../geom/match';
import { area, bounds, perimeter, polyGap, pose } from '../geom/vec';
import { ALL_OUTLINES } from '../geom/outlines';
import { LEVELS, MATCH_TOL, MIN_DIFF_PX, MIN_THICK, PANEL_W, PHONE_PX_PER_UNIT, PIECE_GAP, SET_SIZE } from '../difficulty';
import { rowScale } from '../ItemRow';
import { K, type JigsawItem } from '../types';

const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];

/** The pieces exactly as the panel shows them (turned, maybe turned over, placed). */
const shownPolys = (it: JigsawItem) => it.pieces.map((p) => pose(p.shape, p.at, p.deg, p.flip));

/** Build a sweep of items for a level (cached across the tests of this file). */
const cache = new Map<string, JigsawItem[]>();
function sweep(level: Pro1Level, n: number): JigsawItem[] {
  const key = `${level}:${n}`;
  if (!cache.has(key)) cache.set(key, Array.from({ length: n }, (_, i) => generateItem(level, 1000 + i * 7919)));
  return cache.get(key)!;
}

const N = seedCount(12);

describe.each(LEVEL_IDS)('%s items', (level) => {
  const spec = LEVELS[level];

  it('exactly one figure is made of the shown pieces (re-proved from the panel geometry)', async () => {
    const items = sweep(level, N);
    for (let i = 0; i < items.length; i++) {
      await sweepYield(i, 4);
      const it = items[i]!;
      // fresh shapes from the posed pieces: nothing cached from the generator
      const pieces = shownPolys(it).map((p) => prep(p.map((q) => ({ ...q }))));
      const matched = it.options.map((o) => judge(o.figure.regions.map((r) => r.map((q) => ({ ...q }))), pieces, spec.minDiff + 2));
      expect(matched.filter((v) => v.matched)).toHaveLength(1);
      expect(matched[it.answer]!.matched).toBe(true);
      it.options.forEach((o, j) => {
        if (j === it.answer) return;
        const v = matched[j]!;
        // visibly wrong: its recorded worst region is certified far from every shown
        // piece under any turn or flip (branch and bound over the angle). The generator
        // certified minDiff on its own boundary samples; the posed pieces are sampled
        // from other starting points, which can cost up to one dense step.
        expect(v.worstDist, `${it.id} option ${j}`).toBeGreaterThanOrEqual(spec.minDiff - 1.6);
        const r = prep(o.figure.regions[o.worst]!.map((q) => ({ ...q })));
        expect(pieces.every((p) => certifyFar(r, p, spec.minDiff - 1.5)), `${it.id} option ${j} certificate`).toBe(true);
        expect(o.bad).toContain(o.worst);
      });
    }
  });

  it('every-degree scan confirms each wrong figure’s worst region is far from every piece', () => {
    // the scan is slow (720 alignments per pair), so it checks a few items per level
    const items = sweep(level, N).slice(0, seedCount(3));
    for (const it of items) {
      const pieces = shownPolys(it).map(prep);
      it.options.forEach((o, j) => {
        if (j === it.answer) return;
        const r = prep(o.figure.regions[o.worst]!);
        const d = Math.min(...pieces.map((p) => bruteDist(r, p)));
        // discrete sampling can move the distance by one sampling step at most
        expect(d, `${it.id} option ${j}`).toBeGreaterThanOrEqual(spec.minDiff - 0.75);
      });
      // and the answer's regions do match, by the scan as well
      const ans = it.options[it.answer]!.figure.regions.map(prep);
      for (const r of ans) expect(Math.min(...pieces.map((p) => bruteDist(r, p)))).toBeLessThanOrEqual(MATCH_TOL);
    }
  });

  it('follows the level table: pieces, arcs, outlines, flips, turns', () => {
    for (const it of sweep(level, N)) {
      const n = it.pieces.length;
      expect(n).toBeGreaterThanOrEqual(spec.pieces[0]);
      expect(n).toBeLessThanOrEqual(spec.pieces[1]);
      const ans = it.options[it.answer]!.figure;
      const arcs = ans.cuts.filter((c) => c.arc).length;
      expect(arcs).toBeGreaterThanOrEqual(Math.min(n - 1, spec.arcs[0]));
      expect(arcs).toBeLessThanOrEqual(spec.arcs[1]);
      expect(spec.outlines).toContain(it.outline);
      const flips = it.pieces.filter((p) => p.flip).length;
      expect(flips).toBeLessThanOrEqual(Math.ceil(spec.flipShare * n));
      for (const p of it.pieces) {
        if (p.flip) continue;
        const d = ((p.deg % 360) + 360) % 360;
        expect(Math.min(d, 360 - d)).toBeGreaterThanOrEqual(spec.minTurn - 1e-9);
      }
      // the option kinds of the level's plan
      const kinds = it.options.map((o) => o.kind).sort();
      if (spec.plan === 'moves') expect(kinds).toEqual(['answer', 'layout', 'moved', 'moved', 'moved2']);
      else {
        expect(kinds.filter((k) => k === 'layout')).toHaveLength(3);
        expect(kinds.filter((k) => k === 'missing' || k === 'extra')).toHaveLength(1);
      }
    }
  });

  it('pieces are chunky, never overlap, and sit inside the panel', () => {
    for (const it of sweep(level, N)) {
      const polys = shownPolys(it);
      const total = area(it.outlinePoly);
      for (const p of polys) {
        expect(area(p)).toBeGreaterThanOrEqual((spec.minAreaShare * total) / it.pieces.length - 1e-6);
        expect((2 * area(p)) / perimeter(p)).toBeGreaterThanOrEqual(MIN_THICK - 1e-6);
        const b = bounds(p);
        expect(b.minX).toBeGreaterThanOrEqual(PIECE_GAP - 0.01);
        expect(b.minY).toBeGreaterThanOrEqual(PIECE_GAP - 0.01);
        expect(b.maxX).toBeLessThanOrEqual(PANEL_W - PIECE_GAP + 0.01);
        expect(b.maxY).toBeLessThanOrEqual(it.panel.h - PIECE_GAP + 0.01);
      }
      for (let i = 0; i < polys.length; i++)
        for (let j = i + 1; j < polys.length; j++) expect(polyGap(polys[i]!, polys[j]!)).toBeGreaterThanOrEqual(PIECE_GAP - 0.01);
    }
  });

  it('options share one outline; Normal/Hard options have the same region, cut and arc counts', () => {
    for (const it of sweep(level, N)) {
      const ans = it.options[it.answer]!.figure;
      const total = area(it.outlinePoly);
      for (const o of it.options) {
        expect(o.figure.regions.reduce((s, r) => s + area(r), 0)).toBeCloseTo(total, 2);
        if (spec.plan === 'moves') {
          expect(o.figure.regions).toHaveLength(ans.regions.length);
          expect(o.figure.cuts.filter((c) => c.arc)).toHaveLength(ans.cuts.filter((c) => c.arc).length);
        }
      }
    }
  });

  it('a seed replays the same item', () => {
    const a = generateItem(level, 4242);
    const b = generateItem(level, 4242);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe('sessions', () => {
  it('20 items at the booklet count; each letter is the answer exactly 4 times; outlines spread', () => {
    expect(mockPart('jigsaw').items).toBe(SET_SIZE);
    for (const level of LEVEL_IDS) {
      for (const seed of [1, 99, 2026]) {
        const plan = planSession(level, seed);
        expect(plan).toHaveLength(20);
        const counts = Array(K).fill(0);
        for (const p of plan) counts[p.answerPos]++;
        expect(counts).toEqual([4, 4, 4, 4, 4]);
        // every outline of the level appears before any repeats
        const first = new Set(plan.slice(0, LEVELS[level].outlines.length).map((p) => p.outline));
        expect(first.size).toBe(LEVELS[level].outlines.length);
      }
    }
  });
  it('a built session places the answer where the plan says', () => {
    const items = generateSession('normal', 5, 5);
    const plan = planSession('normal', 5, 5);
    items.forEach((it, i) => expect(it.answer).toBe(plan[i]!.answerPos));
  });
  it('every outline can be built at every level that lists it', () => {
    for (const level of LEVEL_IDS)
      for (const k of LEVELS[level].outlines) {
        const it = generateItem(level, 11, { outline: k });
        expect(ALL_OUTLINES).toContain(it.outline);
      }
  });
});

describe('readability gates', () => {
  it('the smallest difference is at least 6 px on a 390 px phone', () => {
    // a 390 px phone leaves 366 px for the row (page padding 2 × 12)
    const phone = rowScale(366);
    expect(phone.stacked).toBe(true);
    expect(phone.scale).toBeGreaterThanOrEqual(PHONE_PX_PER_UNIT);
    for (const l of LEVEL_IDS) expect(LEVELS[l].minDiff * PHONE_PX_PER_UNIT).toBeGreaterThanOrEqual(MIN_DIFF_PX);
  });
  it('desktop shows the whole item in one row at ≥ 1.2 px per unit', () => {
    const desk = rowScale(1088);
    expect(desk.stacked).toBe(false);
    expect(desk.scale).toBeGreaterThanOrEqual(1.2);
  });
});
