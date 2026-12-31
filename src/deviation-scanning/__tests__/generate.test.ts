import { describe, expect, it } from 'vitest';
import { countDiffs, generateSheet, LINE_LENGTH, QUESTION_COUNT } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(40);

describe('Deviation Scanning', () => {
  it('counts differing positions', () => {
    expect(countDiffs('abcd', 'abcd')).toBe(0);
    expect(countDiffs('abcd', 'xbcy')).toBe(2);
  });

  it('pairs are 31 printable characters and the key matches the real count (4+ for 4 or more)', () => {
    const buckets = [0, 0, 0, 0, 0];
    for (let s = 1; s <= N; s++) {
      const sheet = generateSheet(s * 13);
      expect(sheet).toHaveLength(QUESTION_COUNT);
      for (const q of sheet) {
        expect(q.a).toHaveLength(LINE_LENGTH);
        expect(q.b).toHaveLength(LINE_LENGTH);
        expect(/^[!-~]+$/.test(q.a + q.b)).toBe(true);
        expect(countDiffs(q.a, q.b)).toBe(q.diffs);
        expect(q.correct).toBe(Math.min(q.diffs, 4));
        expect(q.diffs).toBeLessThanOrEqual(6);
        buckets[q.correct]!++;
      }
    }
    // Every answer turns up; 4+ is the rarest.
    for (const b of buckets) expect(b).toBeGreaterThan(0);
    expect(buckets[4]).toBeLessThan(Math.min(...buckets.slice(1, 4)));
  });
});
