import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import {
  N_OPTIONS,
  closestIndex,
  fmtNum,
  generateApproxSet,
  minPairGap,
  relGap,
  roundSig,
  verifyApproxItem,
} from '../generate';
import { APPROX_LEVELS, MIN_GAP_FLOOR } from '../difficulty';
import type { ApproxItem } from '../types';
import { approxSheetHtml } from '../exportPdf';

const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];
const COUNT = 10;

async function sweep(level: Pro1Level, n: number): Promise<ApproxItem[]> {
  const out: ApproxItem[] = [];
  for (let s = 1; s <= n; s++) {
    await sweepYield(s);
    out.push(...generateApproxSet(level, s * 7919, COUNT));
  }
  return out;
}

const SETS = seedCount(60);

describe('helpers', () => {
  it('rounds and formats', () => {
    expect(roundSig(10458, 3)).toBe(10500);
    expect(roundSig(30.666, 3)).toBe(30.7);
    expect(roundSig(0.04567, 2)).toBe(0.046);
    expect(fmtNum(10500)).toBe('10,500');
    expect(relGap(100, 108)).toBeCloseTo(0.074, 3);
    expect(closestIndex([1, 3], 2)).toBe(-1);
    expect(closestIndex([1, 3, 10], 2.5)).toBe(1);
  });
});

describe.each(LEVELS)('approximation · %s', (level) => {
  it('every item passes verification: one closest option, gaps ≥ 8%, the rounding path finds it', async () => {
    const items = await sweep(level, SETS);
    for (const it of items) {
      expect(verifyApproxItem(it), `${it.expr}`).toBeNull();
      expect(it.options).toHaveLength(N_OPTIONS);
      const values = it.options.map((o) => o.value);
      expect(minPairGap(values)).toBeGreaterThanOrEqual(Math.max(MIN_GAP_FLOOR, APPROX_LEVELS[level].minGap) - 1e-9);
      expect(closestIndex(values, it.exact)).toBe(it.correctIndex);
      expect(closestIndex(values, it.estimate)).toBe(it.correctIndex);
      expect(it.path.length).toBeGreaterThanOrEqual(2);
      expect(it.path.at(-1)!.text).toContain(it.options[it.correctIndex]!.label);
      expect(it.options.every((o) => o.note.length > 0)).toBe(true);
    }
  });

  it('answer rank (= position) is balanced in every sheet, so the median is not favoured', () => {
    for (let s = 1; s <= SETS; s++) {
      const items = generateApproxSet(level, s * 31, COUNT);
      const counts = Array(N_OPTIONS).fill(0);
      items.forEach((it) => counts[it.correctIndex]++);
      expect(counts.every((c) => c === COUNT / N_OPTIONS)).toBe(true);
    }
  });

  it('no shortcut: median, mean, roundness and leading-digit mode stay near chance', async () => {
    const items = await sweep(level, SETS);
    const n = items.length;
    const hit = (pick: (it: ApproxItem) => number) => items.filter((it) => pick(it) === it.correctIndex).length / n;
    const median = hit(() => 2);
    const mean = hit((it) => {
      const m = it.options.reduce((s, o) => s + o.value, 0) / N_OPTIONS;
      return closestIndex(it.options.map((o) => o.value), m);
    });
    const sigDigits = (v: number) => String(roundSig(v, 3)).replace(/[.,-]/g, '').replace(/^0+/, '').replace(/0+$/, '').length;
    const roundest = hit((it) => {
      const d = it.options.map((o) => sigDigits(o.value));
      const min = Math.min(...d);
      return d.filter((x) => x === min).length === 1 ? d.indexOf(min) : -1;
    });
    const leadMode = hit((it) => {
      const lead = it.options.map((o) => String(o.value).replace(/^[0.]+/, '')[0]);
      const freq = lead.map((l) => lead.filter((x) => x === l).length);
      const max = Math.max(...freq);
      const idx = freq.map((f, i) => (f === max ? i : -1)).filter((i) => i >= 0);
      return idx.length === 1 ? idx[0]! : -1;
    });
    expect(median).toBeLessThanOrEqual(0.21);
    expect(mean).toBeLessThan(0.36);
    expect(roundest).toBeLessThan(0.3);
    expect(leadMode).toBeLessThan(0.3);
  });

  it('uses every kind of the level and only those', async () => {
    const items = await sweep(level, Math.max(4, Math.round(SETS / 4)));
    const kinds = new Set(items.map((i) => i.kind));
    expect([...kinds].sort()).toEqual([...APPROX_LEVELS[level].kinds].sort());
  });

  it('is deterministic per seed and has no repeated expression in a sheet', () => {
    const a = generateApproxSet(level, 99, COUNT);
    const b = generateApproxSet(level, 99, COUNT);
    expect(a.map((i) => i.expr)).toEqual(b.map((i) => i.expr));
    expect(new Set(a.map((i) => i.expr)).size).toBe(COUNT);
  });
});

describe('levels differ along the skill (rounding precision)', () => {
  it('option ladders get tighter from Easy to Hard', async () => {
    const meanGap = async (level: Pro1Level) => {
      const items = await sweep(level, Math.max(5, Math.round(SETS / 3)));
      return items.reduce((s, it) => s + minPairGap(it.options.map((o) => o.value)), 0) / items.length;
    };
    const e = await meanGap('easy');
    const n = await meanGap('normal');
    const h = await meanGap('hard');
    expect(e).toBeGreaterThan(n);
    expect(n).toBeGreaterThan(h);
    expect(h).toBeGreaterThanOrEqual(MIN_GAP_FLOOR);
  });

  it('Hard needs compensating rounding: chained items appear only there', () => {
    expect(APPROX_LEVELS.easy.kinds).not.toContain('chain');
    expect(APPROX_LEVELS.normal.kinds).not.toContain('chain');
    expect(APPROX_LEVELS.hard.kinds).toContain('chain');
  });
});

describe('PDF sheet', () => {
  it('lists every item, an answer key and the rounding paths', () => {
    const items = generateApproxSet('normal', 5, COUNT);
    const html = approxSheetHtml(items);
    for (const it of items) expect(html).toContain(it.expr.replace(/&/g, '&amp;'));
    expect(html).toContain('ANSWER KEY');
    expect(html).toContain('ROUNDING PATHS');
  });
});
