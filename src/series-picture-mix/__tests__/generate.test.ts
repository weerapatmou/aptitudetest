import { describe, expect, it } from 'vitest';
import { FRAMES, LEVELS, OPTION_COUNT, QUESTION_COUNT, fitsMatrix, fitsSequence, generateSheet, picKey } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(40);

describe('Series Picture (mixed sheet)', () => {
  it('is reproducible from its seed', () => {
    expect(generateSheet(5, 'medium')).toEqual(generateSheet(5, 'medium'));
    expect(generateSheet(5, 'medium')).not.toEqual(generateSheet(6, 'medium'));
  });

  it.each(LEVELS)('%s: 20 items mixing sequences and matrices, exactly one option fits the rules', (level) => {
    for (let s = 1; s <= N; s++) {
      const sheet = generateSheet(s * 7919, level);
      expect(sheet).toHaveLength(QUESTION_COUNT);
      expect(sheet.some((q) => q.kind === 'sequence')).toBe(true);
      expect(sheet.some((q) => q.kind === 'matrix')).toBe(true);
      for (const q of sheet) {
        expect(q.pics).toHaveLength(q.kind === 'sequence' ? FRAMES : 9);
        expect(q.options).toHaveLength(OPTION_COUNT);
        // Options look different from each other.
        expect(new Set(q.options.map((o) => picKey(o, q.kind))).size).toBe(OPTION_COUNT);
        // The keyed option is the hidden picture, and only it satisfies the rules.
        expect(picKey(q.options[q.correct]!, q.kind)).toBe(picKey(q.pics[q.missing]!, q.kind));
        const fits = q.options.map((o) => (q.kind === 'sequence' ? fitsSequence(q, o) : fitsMatrix(q, o)));
        expect(fits.filter(Boolean)).toHaveLength(1);
        expect(fits[q.correct]).toBe(true);
        expect(q.explain.length).toBeGreaterThan(0);
      }
    }
  });

  it('uses one rule on Easy, two on Medium, three on Hard (sequences)', () => {
    const want = { easy: 1, medium: 2, hard: 3 } as const;
    for (const level of LEVELS)
      for (const q of generateSheet(11, level).filter((x) => x.kind === 'sequence')) expect(q.rules).toHaveLength(want[level]);
  });

  it('the missing frame in sequences takes every position, and answer letters are balanced', () => {
    const where = new Set<number>();
    const letters = [0, 0, 0, 0];
    for (let s = 1; s <= 10; s++)
      for (const q of generateSheet(s, 'medium')) {
        if (q.kind === 'sequence') where.add(q.missing);
        letters[q.correct]!++;
      }
    expect([...where].sort()).toEqual([0, 1, 2, 3, 4]);
    for (const n of letters) expect(n).toBe(50);
  });

  it('a shape that shows only once in a cycle is never the missing frame', () => {
    for (let s = 1; s <= N; s++)
      for (const q of generateSheet(s, 'medium').filter((x) => x.kind === 'sequence' && x.rules.includes('shape'))) {
        const ans = q.pics[q.missing]!.shape;
        expect(q.pics.some((p, i) => i !== q.missing && p.shape === ans)).toBe(true);
      }
  });
});
