import { describe, expect, it } from 'vitest';
import { digitWord, makeDigitSequence } from '../digits';
import { makeRng } from '../../rotation-puzzle/generate/rng';

describe('makeDigitSequence (shared by Read Back and Dot Walking)', () => {
  it('never repeats a digit back-to-back; no repeats at all up to 10 digits', () => {
    for (let seed = 1; seed <= 1000; seed++) {
      const rng = makeRng(seed);
      for (const n of [3, 4, 5, 8, 10]) {
        const d = makeDigitSequence(n, rng.next);
        expect(d).toHaveLength(n);
        expect(new Set(d).size).toBe(n);
        d.forEach((x, i) => {
          expect(x).toMatch(/^\d$/);
          if (i) expect(x).not.toBe(d[i - 1]);
        });
      }
    }
  });

  it('longer sequences use each digit at most twice, still no adjacent repeats', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const d = makeDigitSequence(14, makeRng(seed).next);
      const counts = new Map<string, number>();
      d.forEach((x, i) => {
        counts.set(x, (counts.get(x) ?? 0) + 1);
        if (i) expect(x).not.toBe(d[i - 1]);
      });
      for (const c of counts.values()) expect(c).toBeLessThanOrEqual(2);
    }
  });

  it('terminates even with a degenerate random source', () => {
    expect(makeDigitSequence(10, () => 0)).toHaveLength(10);
    expect(makeDigitSequence(10, () => 0.999999)).toHaveLength(10);
  });

  it('speaks Thai digit words', () => {
    expect(digitWord('7', 'th')).toBe('เจ็ด');
    expect(digitWord('7', 'en')).toBe('7');
  });
});
