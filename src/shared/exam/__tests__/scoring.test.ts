import { describe, expect, it } from 'vitest';
import { fmtClock, formulaScore, summarizeExam, tallyAnswers, wrongPenalty } from '../scoring';

describe('exam scoring', () => {
  it('penalises 1/(k-1) per wrong answer', () => {
    expect(wrongPenalty(4)).toBeCloseTo(1 / 3);
    expect(wrongPenalty(5)).toBeCloseTo(0.25);
    expect(formulaScore({ right: 10, wrong: 3, blank: 2, k: 4 })).toBe(9);
  });
  it('free entry has no penalty', () => {
    expect(wrongPenalty(Infinity)).toBe(0);
    expect(wrongPenalty(0)).toBe(0);
    expect(formulaScore({ right: 5, wrong: 5, blank: 0, k: Infinity })).toBe(5);
  });
  it('blind guessing has zero expected value', () => {
    // 4 options: 1 right per 3 wrong on average
    expect(formulaScore({ right: 25, wrong: 75, blank: 0, k: 4 })).toBe(0);
  });
  it('summarizes and tallies', () => {
    const t = tallyAnswers([1, 2, null, 3], (a, i) => a === [1, 0, 0, 3][i], 4);
    expect(t).toEqual({ right: 2, wrong: 1, blank: 1, k: 4 });
    const s = summarizeExam(t);
    expect(s.total).toBe(4);
    expect(s.formula).toBe(1.67);
    expect(s.guessCost).toBeCloseTo(0.33, 2);
  });
  it('formats the clock', () => {
    expect(fmtClock(65)).toBe('1:05');
    expect(fmtClock(-3)).toBe('0:00');
  });
});
