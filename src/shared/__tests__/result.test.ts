import { describe, expect, it } from 'vitest';
import { RESULT_TARGET, resultMood } from '../result';

describe('resultMood', () => {
  it('thinks when nothing was answered', () => {
    expect(resultMood(0, 0).pose).toBe('think');
  });

  it('cheers at or above the target', () => {
    expect(RESULT_TARGET).toBe(70);
    expect(resultMood(7, 10).pose).toBe('cheer');
    expect(resultMood(10, 10).pose).toBe('cheer');
  });

  it('says oops below the target, kindly and without exclamation marks', () => {
    for (const [c, t] of [
      [6, 10],
      [3, 10],
      [0, 10],
    ] as const) {
      const m = resultMood(c, t);
      expect(m.pose).toBe('oops');
      expect(m.line).not.toMatch(/!/);
    }
  });
});
