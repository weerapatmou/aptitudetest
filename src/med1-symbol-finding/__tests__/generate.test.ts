import { describe, expect, it } from 'vitest';
import { ALL_SYMS, DEFAULT_TARGETS, generateSheet, randomTargets, sameSym, SYMBOL_COUNT } from '../generate';
import { scoreScan } from '@/med1/scan';
import { makeRng } from '@/rotation-puzzle/generate/rng';

describe('Symbol Finding sheet', () => {
  it('is reproducible and has 1,100 symbols of 6 kinds', () => {
    const a = generateSheet(3);
    expect(a).toEqual(generateSheet(3));
    expect(a.cells).toHaveLength(SYMBOL_COUNT);
    expect(ALL_SYMS).toHaveLength(6);
  });

  it('marks exactly the cells that match a target, about a third of the sheet', () => {
    const sheet = generateSheet(4, DEFAULT_TARGETS);
    sheet.cells.forEach((c, i) => expect(sheet.isTarget[i]).toBe(DEFAULT_TARGETS.some((t) => sameSym(t, c))));
    const share = sheet.isTarget.filter(Boolean).length / sheet.cells.length;
    expect(share).toBeGreaterThan(0.27);
    expect(share).toBeLessThan(0.4);
  });

  it('random targets are two different kinds', () => {
    for (let s = 1; s < 30; s++) {
      const [a, b] = randomTargets(makeRng(s));
      expect(sameSym(a!, b!)).toBe(false);
    }
  });
});

describe('scanning score', () => {
  const isTarget = [true, false, true, true, false, true, false, true];

  it('counts misses only up to the last mark: max(0, correct − wrong − missed)', () => {
    expect(scoreScan(isTarget, new Set([0, 2, 4]))).toEqual({ correct: 2, wrong: 1, missed: 1, score: 0, reached: 5 });
    expect(scoreScan(isTarget, new Set([0, 5]))).toEqual({ correct: 2, wrong: 0, missed: 2, score: 0, reached: 6 });
    expect(scoreScan(isTarget, new Set([0, 2, 3, 5]))).toEqual({ correct: 4, wrong: 0, missed: 0, score: 4, reached: 6 });
    expect(scoreScan(isTarget, new Set([0, 2, 3, 5, 7]))).toEqual({ correct: 5, wrong: 0, missed: 0, score: 5, reached: 8 });
  });

  it('never goes below 0 and is 0 when nothing is marked', () => {
    expect(scoreScan(isTarget, new Set([1, 4, 6])).score).toBe(0);
    expect(scoreScan(isTarget, new Set())).toEqual({ correct: 0, wrong: 0, missed: 0, score: 0, reached: 0 });
  });
});
