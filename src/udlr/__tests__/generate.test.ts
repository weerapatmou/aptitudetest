import { describe, expect, it } from 'vitest';
import { correctMarks, decode, digitSum, generateSet, SEQUENCES_PER_SET, setScore, SIZE, spoken, type Mark } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(60);

describe('UDLR sets', () => {
  it('is reproducible from its seed', () => {
    expect(generateSet(7)).toEqual(generateSet(7));
    expect(generateSet(7)).not.toEqual(generateSet(8));
  });

  it('every sequence is 2 vertical + 2 horizontal words, then a side word, and decodes back to its square', () => {
    for (let s = 1; s <= N; s++) {
      const set = generateSet(s * 7919);
      expect(set).toHaveLength(SEQUENCES_PER_SET);
      for (const q of set) {
        expect(q.words).toHaveLength(5);
        const four = q.words.slice(0, 4);
        expect(four.filter((w) => w === 'UP' || w === 'DOWN')).toHaveLength(2);
        expect(four.filter((w) => w === 'LEFT' || w === 'RIGHT')).toHaveLength(2);
        expect(['LEFT', 'RIGHT']).toContain(q.words[4]);
        expect(q.row).toBeGreaterThanOrEqual(0);
        expect(q.row).toBeLessThan(SIZE);
        expect(q.col).toBeGreaterThanOrEqual(0);
        expect(q.col).toBeLessThan(SIZE);
        expect(decode(q.words)).toEqual({ row: q.row, col: q.col, side: q.side });
        if (q.digit !== undefined) {
          expect(q.digit).toBeGreaterThanOrEqual(1);
          expect(q.digit).toBeLessThanOrEqual(9);
        }
      }
    }
  });

  it('decodes the worked example: DOWN UP RIGHT LEFT → row 3, col 3 (1-based), left half', () => {
    expect(decode(['DOWN', 'UP', 'RIGHT', 'LEFT', 'LEFT'])).toEqual({ row: 2, col: 2, side: 'L' });
    expect(decode(['LEFT', 'RIGHT', 'UP', 'DOWN', 'RIGHT'])).toEqual({ row: 1, col: 1, side: 'R' });
  });

  it('digits appear on most sequences, and the sum adds them', () => {
    let withDigit = 0;
    let all = 0;
    for (let s = 1; s <= N; s++) {
      const set = generateSet(s);
      all += set.length;
      withDigit += set.filter((q) => q.digit !== undefined).length;
      expect(digitSum(set)).toBe(set.reduce((a, q) => a + (q.digit ?? 0), 0));
    }
    expect(withDigit / all).toBeGreaterThan(0.55);
    expect(withDigit / all).toBeLessThan(0.85);
  });

  it('matches clicks by count per half-square, not by order', () => {
    const set = generateSet(99);
    const marks: Mark[] = set.map((q) => ({ row: q.row, col: q.col, side: q.side })).reverse();
    expect(correctMarks(set, marks)).toBe(set.length);
    // Clicking the same half twice only counts as often as it was called.
    const one = set[0]!;
    const twice = [one, one].map((q) => ({ row: q.row, col: q.col, side: q.side }));
    const want = set.filter((q) => q.row === one.row && q.col === one.col && q.side === one.side).length;
    expect(correctMarks(set, twice)).toBe(Math.min(2, want));
    expect(correctMarks(set, [])).toBe(0);
  });

  it('scores a set as max(0, round(2 × speed × (2·right − 1.5·wrong ± sum)))', () => {
    expect(setScore(10, 10, true, 0.5)).toBe(25);
    expect(setScore(7, 10, true, 0.7)).toBe(20);
    expect(setScore(8, 10, false, 0.5)).toBe(11);
    expect(setScore(0, 10, false, 0.5)).toBe(0);
  });

  it('speaks the words, then the digit', () => {
    const q = { words: ['UP', 'DOWN', 'LEFT', 'RIGHT', 'LEFT'] as const, row: 1, col: 1, side: 'L' as const, digit: 4 };
    expect(spoken({ ...q, words: [...q.words] }, 'en')).toBe('UP DOWN LEFT RIGHT LEFT 4');
    expect(spoken({ ...q, words: [...q.words] }, 'th')).toBe('ขึ้น ลง ซ้าย ขวา ซ้าย สี่');
  });
});
