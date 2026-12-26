import { describe, expect, it } from 'vitest';
import { summarize, type TapRecord } from '../stats';

describe('summarize', () => {
  it('splits tap accuracy and RT by examiner load, counts lapses and self-grades', () => {
    const taps: TapRecord[] = [
      { kind: 'hit', loaded: false, rt: 400 },
      { kind: 'hit', loaded: false, rt: 600 },
      { kind: 'wrong', loaded: false, rt: 300 },
      { kind: 'hit', loaded: true, rt: 800 },
      { kind: 'lapse', loaded: true },
      { kind: 'early', loaded: true },
      { kind: 'lapse', loaded: false },
    ];
    const r = summarize(taps, [
      { category: 'addsub', verdict: true },
      { category: 'time', verdict: false },
      { category: 'multiply', verdict: true },
      { category: 'spellback', verdict: null },
    ]);
    expect(r.free).toEqual({ total: 4, hits: 2, accuracy: 50, meanRt: 500 });
    expect(r.loaded).toEqual({ total: 3, hits: 1, accuracy: 33, meanRt: 800 });
    expect(r.all.meanRt).toBe(600);
    expect(r.lapses).toBe(2);
    expect(r.wrong).toBe(1);
    expect(r.early).toBe(1);
    expect(r.questions).toEqual({ asked: 4, graded: 3, correct: 2, accuracy: 67 });
  });

  it('empty session', () => {
    const r = summarize([], []);
    expect(r.all.accuracy).toBeNull();
    expect(r.questions.accuracy).toBeNull();
  });
});
