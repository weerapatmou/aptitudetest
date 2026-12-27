import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../generate';
import { netPerMinute, netScore, outcomeOf, rowTally, sheetTally } from '../score';

const p = generatePuzzle('medium', 2024);
const truth = p.candidates.map((c) => c.isMatch);
const matches = truth.filter(Boolean).length;
const others = truth.length - matches;

describe('scan-and-mark scoring', () => {
  it('maps every mark to hit / miss / false alarm / correct rejection', () => {
    expect(outcomeOf(true, true)).toBe('hit');
    expect(outcomeOf(true, false)).toBe('miss');
    expect(outcomeOf(false, true)).toBe('false-alarm');
    expect(outcomeOf(false, false)).toBe('correct-rejection');
  });

  it('a perfect row scores every match; leaving non-matches unmarked is right, not blank', () => {
    const t = rowTally(p, truth);
    expect(t).toMatchObject({ hits: matches, misses: 0, falseAlarms: 0, correctRejections: others, exactRows: 1, touchedRows: 1 });
    expect(netScore(t)).toBe(matches);
  });

  it('an untouched row scores 0 (no free points for reaching it)', () => {
    const t = rowTally(p, truth.map(() => false));
    expect(netScore(t)).toBe(0);
    expect(t.touchedRows).toBe(0);
    expect(t.misses).toBe(matches);
  });

  it('k = 2: one false alarm cancels one hit; marking everything is negative', () => {
    const oneWrong = truth.map((m, i) => m || i === truth.findIndex((x) => !x));
    expect(netScore(rowTally(p, oneWrong))).toBe(matches - 1);
    expect(netScore(rowTally(p, truth.map(() => true)))).toBe(matches - others);
    expect(matches - others).toBeLessThan(matches);
  });

  it('sheet totals and the speed line', () => {
    const t = sheetTally([p, p], [truth, truth.map(() => false)]);
    expect(t.rows).toBe(2);
    expect(t.hits).toBe(matches);
    expect(t.exactRows).toBe(1);
    expect(netPerMinute(t, 30)).toBe(matches * 2);
    expect(netPerMinute(t, 0)).toBe(0);
  });
});
