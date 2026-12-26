import { describe, expect, it } from 'vitest';
import { isMentallyTractable, maxTermFor } from '../generate/tractability';
import { generateSeriesQuestion } from '../generate';
import { makeRng } from '../generate/rng';
import type { Difficulty, PatternKind, SeriesPattern } from '../types';

function pattern(kind: PatternKind, difficulty: Difficulty, terms: number[]): SeriesPattern {
  return {
    kind,
    difficulty,
    formula: 'f',
    explanation: 'e',
    terms,
    steps: terms.slice(1).map(() => ''),
    traps: terms.map(() => []),
    blank: 'any',
  };
}

describe('isMentallyTractable', () => {
  it('applies the per-level magnitude caps', () => {
    expect(isMentallyTractable(pattern('add-const', 'easy', [150, 160, 170, 180, 190, 200]))).toBe(true);
    expect(isMentallyTractable(pattern('add-const', 'easy', [170, 180, 190, 200, 210]))).toBe(false);
    // ×/÷ series on Easy get the looser 1000 cap
    expect(isMentallyTractable(pattern('mul-const', 'easy', [3, 9, 27, 81, 243, 729]))).toBe(true);
    expect(isMentallyTractable(pattern('mul-const', 'easy', [5, 15, 45, 135, 405, 1215]))).toBe(false);
    expect(maxTermFor(pattern('fib-like', 'medium', [1]))).toBe(1000);
    expect(maxTermFor(pattern('mul-grows', 'hard', [1]))).toBe(5000);
    expect(maxTermFor(pattern('tribonacci', 'expert', [1]))).toBe(10000);
  });

  it('keeps closed-form terms small enough to recognise', () => {
    expect(isMentallyTractable(pattern('squares-offset', 'medium', [289, 324, 361, 400]))).toBe(true);
    expect(isMentallyTractable(pattern('squares-offset', 'medium', [441, 484, 529]))).toBe(false);
    expect(isMentallyTractable(pattern('cubes-offset', 'medium', [343, 512, 729, 1000]))).toBe(true);
  });

  it('rejects fractional terms', () => {
    expect(isMentallyTractable(pattern('div-const', 'easy', [12, 6, 3, 1.5]))).toBe(false);
  });
});

describe('generated questions are always mentally tractable', () => {
  it.each(['easy', 'medium', 'hard', 'expert', 'mixed'] as const)(
    'every %s question passes the gate across many seeds',
    (difficulty) => {
      for (let seed = 1; seed <= 200; seed++) {
        const rng = makeRng(seed);
        for (let i = 0; i < 3; i++) {
          const q = generateSeriesQuestion(difficulty, rng);
          expect(isMentallyTractable(q.pattern)).toBe(true);
          expect(q.options.every((o) => Number.isInteger(o.value))).toBe(true);
        }
      }
    },
  );
});
