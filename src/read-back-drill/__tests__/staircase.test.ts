import { describe, expect, it } from 'vitest';
import { ADAPTIVE_START, levelFor, stepStair, updateLevels, type Levels } from '../staircase';

const R = { min: 4, max: 10 };

describe('stepStair (2 correct → up, 1 wrong → down)', () => {
  it('needs two correct in a row to go up', () => {
    let s = { level: 5, streak: 0 };
    s = stepStair(s, true, R);
    expect(s).toEqual({ level: 5, streak: 1 });
    s = stepStair(s, true, R);
    expect(s).toEqual({ level: 6, streak: 0 });
  });

  it('one error goes down and resets the streak', () => {
    expect(stepStair({ level: 6, streak: 1 }, false, R)).toEqual({ level: 5, streak: 0 });
    expect(stepStair({ level: 6, streak: 0 }, false, R)).toEqual({ level: 5, streak: 0 });
  });

  it('stays inside the range', () => {
    expect(stepStair({ level: 4, streak: 0 }, false, R).level).toBe(4);
    expect(stepStair({ level: 10, streak: 1 }, true, R).level).toBe(10);
  });

  it('converges near 70.7 % correct', () => {
    // Simulated player: P(correct | length L) falls off around a span of 7.
    let seed = 99;
    const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const p = (L: number) => 1 / (1 + Math.exp((L - 7) * 1.2));
    let s = { level: 5, streak: 0 };
    let correct = 0;
    const T = 20000;
    for (let t = 0; t < T; t++) {
      const ok = rand() < p(s.level);
      if (ok) correct++;
      s = stepStair(s, ok, { min: 3, max: 12 });
    }
    expect(correct / T).toBeGreaterThan(0.66);
    expect(correct / T).toBeLessThan(0.76);
  });
});

describe('per (kind, order) levels', () => {
  it('starts at 5 digits / 4 words, clamped to the range', () => {
    expect(ADAPTIVE_START).toEqual({ numbers: 5, words: 4 });
    expect(levelFor({}, 'numbers', 'backward', R)).toBe(5);
    expect(levelFor({}, 'numbers', 'forward', { min: 6, max: 9 })).toBe(6);
    expect(levelFor({}, 'words', 'forward', { min: 3, max: 6 })).toBe(4);
  });

  it('a result moves only its own (kind, order) staircase', () => {
    let lv: Levels = {};
    lv = updateLevels(lv, 'numbers', 'forward', true, R);
    lv = updateLevels(lv, 'numbers', 'forward', true, R);
    lv = updateLevels(lv, 'numbers', 'backward', false, R);
    expect(levelFor(lv, 'numbers', 'forward', R)).toBe(6);
    expect(levelFor(lv, 'numbers', 'backward', R)).toBe(4);
    expect(levelFor(lv, 'numbers', 'asc', R)).toBe(5);
    expect(levelFor(lv, 'words', 'forward', { min: 3, max: 6 })).toBe(4);
  });
});
