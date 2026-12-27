// No way to the answer without matching the pieces: features read off the
// five figures alone (never looking at the pieces) must not single out the
// answer more often than chance, and the "pick the figure the others agree
// with" vote must never single it out.

import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { agreementNeutral, agreementScores, generateItem } from '../generate';
import { area, perimeter } from '../geom/vec';
import type { Figure, JigsawItem } from '../types';

const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];
const N = seedCount(30);

const items = new Map<Pro1Level, JigsawItem[]>();
async function sweep(level: Pro1Level): Promise<JigsawItem[]> {
  if (!items.has(level)) {
    const out: JigsawItem[] = [];
    for (let i = 0; i < N; i++) {
      await sweepYield(i, 3);
      out.push(generateItem(level, 50_000 + i * 104_729));
    }
    items.set(level, out);
  }
  return items.get(level)!;
}

const cutLen = (f: Figure) => f.cuts.reduce((s, c) => s + perimeter(c.pts) / 2, 0);
const areas = (f: Figure) => f.regions.map(area);
const sd = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
};

/** Features a test-wise candidate could compare across the five figures without the pieces. */
const FEATURES: Record<string, (f: Figure) => number> = {
  'total cut length': cutLen,
  'smallest region': (f) => Math.min(...areas(f)),
  'largest region': (f) => Math.max(...areas(f)),
  'region size spread': (f) => sd(areas(f)),
  'arc cuts': (f) => f.cuts.filter((c) => c.arc).length,
};
/** Counting regions or cuts is allowed at Easy only (a missing / extra cut). */
const COUNT_FEATURES: Record<string, (f: Figure) => number> = {
  regions: (f) => f.regions.length,
  cuts: (f) => f.cuts.length,
};

/** Index picked by a strategy on feature values, or -1 when it does not single one out. */
function strategies(v: number[]): Record<string, number> {
  const uniq = (x: number) => v.filter((y) => Math.abs(y - x) < 1e-6).length === 1;
  const max = Math.max(...v), min = Math.min(...v);
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const odd = v.map((x) => Math.abs(x - mean));
  const oddMax = Math.max(...odd);
  const sorted = v.slice().sort((a, b) => a - b);
  const med = sorted[2]!;
  return {
    max: uniq(max) ? v.indexOf(max) : -1,
    min: uniq(min) ? v.indexOf(min) : -1,
    'odd one out': odd.filter((x) => Math.abs(x - oddMax) < 1e-6).length === 1 ? odd.indexOf(oddMax) : -1,
    median: uniq(med) ? v.indexOf(med) : -1,
  };
}

describe.each(LEVEL_IDS)('%s: no shortcut', (level) => {
  it('no figure-only feature picks the answer above chance', async () => {
    const all = await sweep(level);
    const feats = level === 'easy' ? FEATURES : { ...FEATURES, ...COUNT_FEATURES };
    // Chance is 1/5, or up to 1/4 when one figure is predictably extreme (Easy's
    // count-different figure). Allow 3.5 binomial SDs above that: loose on a quick
    // run, tight on a SEEDS_SCALE deep run, and rarely tripped by noise across the
    // many feature × strategy checks.
    const bound = 0.25 + 3.5 * Math.sqrt((0.25 * 0.75) / all.length);
    for (const [name, fn] of Object.entries(feats)) {
      const hits: Record<string, number> = {};
      for (const it of all) {
        const v = it.options.map((o) => fn(o.figure));
        for (const [s, pick] of Object.entries(strategies(v))) hits[s] = (hits[s] ?? 0) + (pick === it.answer ? 1 : 0);
      }
      for (const [s, h] of Object.entries(hits)) {
        expect(h / all.length, `${level} · ${name} · ${s}`).toBeLessThanOrEqual(bound);
      }
    }
  });

  it('the cut-agreement vote never singles out the answer', async () => {
    for (const it of await sweep(level)) {
      const scores = agreementScores(it.options.map((o) => o.figure.cuts));
      expect(agreementNeutral(scores, it.answer), `${it.id} ${scores.join(',')}`).toBe(true);
    }
  });

  it('answer letters are spread evenly over a sweep of single items', async () => {
    const all = await sweep(level);
    const counts = [0, 0, 0, 0, 0];
    for (const it of all) counts[it.answer]!++;
    const tol = 3.5 * Math.sqrt((0.2 * 0.8) / all.length);
    for (const c of counts) expect(Math.abs(c / all.length - 0.2)).toBeLessThanOrEqual(tol);
  });
});

describe('Easy: the one count-different figure', () => {
  it('is always wrong, and is the only figure whose count differs', async () => {
    for (const it of await sweep('easy')) {
      const n = it.pieces.length;
      const diff = it.options.map((o, i) => (o.figure.regions.length !== n ? i : -1)).filter((i) => i >= 0);
      expect(diff).toHaveLength(1);
      expect(diff[0]).not.toBe(it.answer);
    }
  });
});
