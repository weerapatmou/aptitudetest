import { describe, expect, it } from 'vitest';
import { generateItem, generateSession, optionsDistinct, panelKey, validOptions } from '../generate';
import { fits, colsOf, explain, COLUMN_KINDS, predict } from '../generate/rules';
import { CENTER_SIZES, FILL_LUMA, GRID_SIZES, domainOf, ringShift, RING } from '../generate/attributes';
import { LEVELS } from '../difficulty';
import { DIFFICULTIES, type Difficulty, type MatrixItem } from '../types';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

const PER_LEVEL = seedCount(120);
const CHUNK = 20;

const cache = new Map<Difficulty, MatrixItem[]>();
function items(d: Difficulty): MatrixItem[] {
  let list = cache.get(d);
  if (!list) {
    list = [];
    for (let s = 1; s <= PER_LEVEL; s++) list.push(generateItem(s * 7919 + 13, d));
    cache.set(d, list);
  }
  return list;
}

const chunks = (n: number) => Array.from({ length: Math.ceil(n / CHUNK) }, (_, i) => [i * CHUNK, Math.min(n, (i + 1) * CHUNK)] as const);

const ARITH_LOGIC = ['add', 'sub', 'union', 'xor'];

describe('rule checker', () => {
  const ord = { kind: 'ordinal' as const, min: 1, max: 9 };
  it('recognises the generator rules', () => {
    expect(fits('add', [[1, 2, 3], [2, 2, 4], [3, 1, 4]], ord)).toBeTruthy();
    expect(fits('sub', [[5, 2, 3], [4, 1, 3], [3, 1, 2]], ord)).toBeTruthy();
    expect(fits('progression', [[1, 2, 3], [2, 3, 4], [3, 4, 5]], ord)?.step).toBe(1);
    expect(fits('distribute3', [[1, 2, 3], [2, 3, 1], [3, 1, 2]], ord)).toBeTruthy();
    expect(fits('distribute3', [[1, 2, 3], [1, 2, 3], [3, 1, 2]], ord)).toBeNull();
    expect(fits('constant', [[4, 4, 4], [2, 2, 2], [7, 7, 7]], ord)).toBeTruthy();
    const set = { kind: 'set' as const, cells: 9, ring: RING[9]! };
    expect(fits('xor', [[0b11, 0b110, 0b101], [1, 3, 2], [7, 1, 6]], set)).toBeTruthy();
    expect(fits('union', [[0b11, 0b110, 0b111], [1, 3, 3], [7, 8, 15]], set)).toBeTruthy();
    expect(ringShift(0b1, 1, RING[9]!)).toBe(0b10);
    expect(ringShift(0b10000, 3, RING[9]!)).toBe(0b10000); // centre stays
  });
  it('predicts the single completion of a progression', () => {
    expect([...predict('size', { kind: 'ordinal', min: 0, max: 4 }, [0, 1, 2, 1, 2, 3, 2, 3, 0])]).toEqual([4]);
  });
});

describe.each(DIFFICULTIES)('abstract matrices — %s', (d) => {
  for (const [a, b] of chunks(PER_LEVEL)) {
    it(`items ${a}–${b}: exactly one option satisfies every row rule`, () => {
      for (const item of items(d).slice(a, b)) {
        expect(item.options).toHaveLength(6);
        expect(validOptions(item)).toEqual([item.answerIndex]);
        expect(optionsDistinct(item)).toBe(true);
        expect(panelKey(item, item.options[item.answerIndex]!)).toBe(panelKey(item, item.grid[8]!));
      }
    });

    it(`items ${a}–${b}: every distractor breaks a rule; answer is never the mode or the odd one out`, () => {
      for (const item of items(d).slice(a, b)) {
        item.options.forEach((_, i) => {
          if (i === item.answerIndex) expect(item.broken[i]).toEqual([]);
          else {
            expect(item.broken[i]!.length).toBeGreaterThan(0);
            for (const k of item.broken[i]!) expect(item.splitAttrs).toContain(k);
            // Hard/Expert/Normal: every distractor breaks a rule that changes along the rows.
            if (d !== 'easy') expect(item.broken[i]!.some((k) => item.attrs.find((x) => x.key === k)!.ruled)).toBe(true);
          }
        });
        for (const key of item.splitAttrs) {
          const counts = new Map<number, number>();
          for (const o of item.options) counts.set(o[key]!, (counts.get(o[key]!) ?? 0) + 1);
          const ans = counts.get(item.options[item.answerIndex]![key]!)!;
          const max = Math.max(...counts.values());
          const tied = [...counts.values()].filter((c) => c === max).length;
          // The answer's value is never the unique most-frequent one.
          expect(ans < max || tied > 1).toBe(true);
        }
        // Odd-one-out: the answer's profile of differences to the others is shared by another option.
        const profile = (i: number) =>
          item.options
            .map((o, j) => (j === i ? -1 : item.splitAttrs.filter((k) => o[k] !== item.options[i]![k]).length))
            .filter((x) => x >= 0)
            .sort()
            .join(',');
        const ap = profile(item.answerIndex);
        expect(item.options.some((_, j) => j !== item.answerIndex && profile(j) === ap)).toBe(true);
      }
    });

    it(`items ${a}–${b}: columns agree with a column rule`, () => {
      for (const item of items(d).slice(a, b)) {
        for (const at of item.attrs) {
          if (!COLUMN_KINDS.includes(at.rule.kind)) continue;
          const vals = item.grid.map((p) => p[at.key]!);
          expect(explain(COLUMN_KINDS, colsOf(vals), domainOf(item.layout, at.key))).not.toBeNull();
        }
      }
    });
  }

  it('matches the level spec', () => {
    const spec = LEVELS[d];
    for (const item of items(d)) {
      const ruled = item.attrs.filter((a) => a.ruled);
      expect(ruled.length).toBeGreaterThanOrEqual(spec.ruledCount[0]);
      expect(ruled.length).toBeLessThanOrEqual(spec.ruledCount[1]);
      expect(spec.layouts).toContain(item.layout.kind);
      const kinds = new Set(ruled.map((a) => a.rule.kind));
      if (d === 'easy') expect(kinds.size).toBe(1);
      if (d === 'normal') expect(kinds.size).toBe(2);
      if (d === 'hard' || d === 'expert') expect(ruled.some((a) => ARITH_LOGIC.includes(a.rule.kind))).toBe(true);
      if (d === 'easy' || d === 'normal') expect(ruled.some((a) => ARITH_LOGIC.includes(a.rule.kind))).toBe(false);
      if (d === 'expert') {
        expect(item.layout.kind).toBe('outIn');
        expect(ruled.some((a) => a.key === 'outer')).toBe(true);
      }
    }
  });

  it('answer position is uniform over A–F', () => {
    const list = items(d);
    const counts = Array(6).fill(0);
    for (const it of list) counts[it.answerIndex]++;
    const tol = scaledTolerance(0.09, 120, list.length);
    for (const c of counts) expect(Math.abs(c / list.length - 1 / 6)).toBeLessThan(tol);
  });

  it('is deterministic per seed', () => {
    expect(generateItem(4242, d)).toEqual(generateItem(4242, d));
  });
});

describe('levels differ', () => {
  it('ruled-attribute count rises with level', () => {
    const mean = (d: Difficulty) => items(d).reduce((s, i) => s + i.attrs.filter((a) => a.ruled).length, 0) / items(d).length;
    expect(mean('easy')).toBeLessThan(mean('normal'));
    expect(mean('normal')).toBeLessThan(mean('hard'));
    expect(mean('hard')).toBeLessThanOrEqual(mean('expert'));
  });
  it('easy uses all three basic rule kinds', () => {
    const kinds = new Set(items('easy').flatMap((i) => i.attrs.filter((a) => a.ruled).map((a) => a.rule.kind)));
    for (const k of ['constant', 'progression', 'distribute3']) expect(kinds.has(k as never)).toBe(true);
  });
  it('hard/expert use every arithmetic and logic rule', () => {
    const kinds = new Set(['hard', 'expert'].flatMap((d) => items(d as Difficulty).flatMap((i) => i.attrs.map((a) => a.rule.kind))));
    for (const k of ARITH_LOGIC) expect(kinds.has(k as never)).toBe(true);
  });
});

describe('visible differences', () => {
  // Smallest rendered option panel (mobile) is ~100 px; centre radius 42 % of it, grid cell 88 %/3.
  const PANEL_PX = 100;
  it('adjacent size levels differ by ≥ 6 px and ≥ 10 %', () => {
    const centreR = 0.42 * PANEL_PX;
    for (let i = 1; i < CENTER_SIZES.length; i++) {
      const a = CENTER_SIZES[i - 1]! * centreR * 2;
      const b = CENTER_SIZES[i]! * centreR * 2;
      expect(b - a).toBeGreaterThanOrEqual(6);
      expect((b - a) / b).toBeGreaterThanOrEqual(0.1);
    }
    const cellR = ((0.88 * PANEL_PX) / 3) * 0.45;
    for (let i = 1; i < GRID_SIZES.length; i++) {
      const a = GRID_SIZES[i - 1]! * cellR * 2;
      const b = GRID_SIZES[i]! * cellR * 2;
      expect(b - a).toBeGreaterThanOrEqual(6);
      expect((b - a) / b).toBeGreaterThanOrEqual(0.1);
    }
  });
  it('adjacent fills differ in luminance by ≥ 0.08', () => {
    for (let i = 1; i < FILL_LUMA.length; i++) expect(FILL_LUMA[i - 1]! - FILL_LUMA[i]!).toBeGreaterThanOrEqual(0.08);
  });
  it('ordinal distractor values do not always sit on one side of the answer', () => {
    let above = 0;
    let below = 0;
    for (const d of DIFFICULTIES)
      for (const item of items(d))
        for (const key of item.splitAttrs) {
          const dom = domainOf(item.layout, key);
          if (dom.kind !== 'ordinal' || dom.mod) continue;
          const ans = item.options[item.answerIndex]![key]!;
          for (const o of item.options) {
            if (o[key]! > ans) above++;
            if (o[key]! < ans) below++;
          }
        }
    const share = above / (above + below);
    expect(share).toBeGreaterThan(0.3);
    expect(share).toBeLessThan(0.7);
  });
});

describe('sessions', () => {
  it('builds distinct items per session', () => {
    const s = generateSession(99, 10, 'hard');
    expect(s.items).toHaveLength(10);
    expect(new Set(s.items.map((i) => i.seed)).size).toBe(10);
  });
});
