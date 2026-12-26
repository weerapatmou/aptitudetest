import { describe, expect, it } from 'vitest';
import { generatePage, lookalikes, LETTERS } from '../generate';
import { checkPage, nearestLetterStats } from '../verify';
import { gradePage, correctPerMinute } from '../grade';
import { LEVELS, NEAREST_MARGIN, NEAREST_RATIO } from '../difficulty';
import { DIFFICULTIES, type Difficulty, type Page } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const PER_LEVEL = seedCount(40);
const CHUNK = 10;
const cache = new Map<Difficulty, Page[]>();
function pages(d: Difficulty): Page[] {
  let list = cache.get(d);
  if (!list) {
    list = [];
    for (let s = 1; s <= PER_LEVEL; s++) list.push(generatePage(s * 104729 + 7, d));
    cache.set(d, list);
  }
  return list;
}
const chunks = (n: number) => Array.from({ length: Math.ceil(n / CHUNK) }, (_, i) => [i * CHUNK, Math.min(n, (i + 1) * CHUNK)] as const);

describe('look-alikes', () => {
  it('covers reversal and the three digit swaps', () => {
    const m = (n: number) => Object.fromEntries(lookalikes(n).map((x) => [x.number, x.type]));
    expect(m(17)).toMatchObject({ 71: 'reversal', 11: 'oneSeven', 77: 'oneSeven' });
    expect(m(16)).toMatchObject({ 61: 'reversal', 19: 'sixNine', 76: 'oneSeven' });
    expect(m(38)).toMatchObject({ 83: 'reversal', 88: 'threeEight', 33: 'threeEight' });
    expect(m(6)).toEqual({ 9: 'sixNine' });
    expect(m(20)).toEqual({});
    expect(m(10)).toMatchObject({ 70: 'oneSeven' }); // 01 is not a reversal
  });
  it('is symmetric', () => {
    for (let n = 1; n <= 99; n++) for (const x of lookalikes(n)) expect(lookalikes(x.number).some((y) => y.number === n)).toBe(true);
  });
});

describe.each(DIFFICULTIES)('perceptual speed page — %s', (d) => {
  for (const [a, b] of chunks(PER_LEVEL)) {
    it(`pages ${a}–${b}: pass every invariant`, () => {
      for (const p of pages(d).slice(a, b)) expect(checkPage(p)).toEqual([]);
    });

    it(`pages ${a}–${b}: every target appears exactly once and its letter is unambiguous`, () => {
      for (const p of pages(d).slice(a, b)) {
        const stats = nearestLetterStats(p);
        for (const t of p.targets) {
          expect(p.cells.filter((c) => c.number === t.number)).toHaveLength(1);
          const s = stats[t.cellIndex]!;
          expect(s.other).toBeGreaterThanOrEqual(NEAREST_RATIO * s.own);
          expect(s.other - s.own).toBeGreaterThanOrEqual(NEAREST_MARGIN);
          expect(s.ownLetterNearestNumber).toBe(true);
          expect(LETTERS).toContain(p.cells[t.cellIndex]!.letter);
        }
      }
    });

    it(`pages ${a}–${b}: decoy rate and kinds hold exactly`, () => {
      const spec = LEVELS[d];
      for (const p of pages(d).slice(a, b)) {
        const on = new Set(p.cells.map((c) => c.number));
        const withDecoy = p.targets.filter((t) => lookalikes(t.number).some((x) => on.has(x.number)));
        expect(withDecoy).toHaveLength(Math.round(spec.decoyRate * spec.targets));
        for (const t of withDecoy)
          for (const x of lookalikes(t.number).filter((y) => on.has(y.number))) expect(spec.decoyTypes).toContain(x.type);
      }
    });
  }

  it('uses every allowed decoy kind across pages', () => {
    const seen = new Set(pages(d).flatMap((p) => p.targets.flatMap((t) => t.decoys.map((x) => x.type))));
    for (const k of LEVELS[d].decoyTypes) expect(seen.has(k)).toBe(true);
  });

  it('is deterministic per seed', () => {
    expect(generatePage(31337, d)).toEqual(generatePage(31337, d));
  });
});

describe('levels differ', () => {
  it('page size, density, targets and time per target all step up', () => {
    const [e, n, h] = DIFFICULTIES.map((d) => LEVELS[d]);
    expect(e!.cols * e!.rows).toBeLessThan(n!.cols * n!.rows);
    expect(n!.cols * n!.rows).toBeLessThan(h!.cols * h!.rows);
    expect(e!.pitch).toBeGreaterThan(n!.pitch);
    expect(n!.pitch).toBeGreaterThan(h!.pitch);
    expect(e!.timeSec / e!.targets).toBeGreaterThan(n!.timeSec / n!.targets);
    expect(n!.timeSec / n!.targets).toBeGreaterThan(h!.timeSec / h!.targets);
    expect(e!.decoyRate).toBeLessThan(n!.decoyRate);
    expect(n!.decoyRate).toBeLessThan(h!.decoyRate);
    expect(e!.decoyTypes.length).toBeLessThan(n!.decoyTypes.length);
    expect(n!.decoyTypes.length).toBeLessThan(h!.decoyTypes.length);
  });
  it('hard pages carry more decoys per target than normal', () => {
    const avg = (d: Difficulty) => {
      const ts = pages(d).flatMap((p) => p.targets);
      return ts.reduce((s, t) => s + t.decoys.length, 0) / ts.length;
    };
    expect(avg('easy')).toBeLessThan(avg('normal'));
    expect(avg('normal')).toBeLessThan(avg('hard'));
  });
});

describe('grading', () => {
  it('scores right / wrong / blank and attributes decoy errors', () => {
    const p = pages('hard')[0]!;
    const withDecoy = p.targets.findIndex((t) => t.decoys.length > 0);
    const answers = p.targets.map((t) => p.cells[t.cellIndex]!.letter as string | null);
    answers[0] = null;
    const t = p.targets[withDecoy]!;
    if (withDecoy !== 0) answers[withDecoy] = p.cells[t.decoys[0]!.cellIndex]!.letter.toLowerCase();
    const g = gradePage(p, answers);
    expect(g.blank).toBe(1);
    expect(g.right + g.wrong + g.blank).toBe(p.targets.length);
    if (withDecoy !== 0) {
      expect(g.wrong).toBe(1);
      expect(g.items[withDecoy]!.decoyHit?.number).toBe(t.decoys[0]!.number);
      expect(g.byType[t.decoys[0]!.type].decoyHits).toBe(1);
    }
  });
  it('correct per minute', () => {
    expect(correctPerMinute(12, 60)).toBe(12);
    expect(correctPerMinute(10, 120)).toBe(5);
    expect(correctPerMinute(3, 0)).toBe(0);
  });
});
