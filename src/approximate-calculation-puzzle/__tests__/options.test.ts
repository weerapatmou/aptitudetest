import { describe, expect, it } from 'vitest';
import { buildLadderOptions, chooseStep } from '../generate/options';
import { makeRng } from '../generate/rng';
import type { ApproxProblem } from '../types';

function problem(overrides: Partial<ApproxProblem> = {}): ApproxProblem {
  return {
    kind: 'speed',
    difficulty: 'medium',
    prompt: 'test',
    unit: 'km/h',
    exactValue: 597,
    estimateValue: 600,
    mentalLogic: 'logic',
    formula: 'speed = distance ÷ time',
    precision: 0,
    traps: [{ value: 6000, kind: 'order-of-magnitude', rationale: 'x10' }],
    ...overrides,
  };
}

describe('chooseStep', () => {
  it('picks a nice step inside the band, preferring one that divides the answer', () => {
    const rng = makeRng(1);
    for (let i = 0; i < 50; i++) {
      const s = chooseStep(1000, [0.04, 0.06], 0, rng)!;
      expect(s / 1000).toBeGreaterThanOrEqual(0.04);
      expect(s / 1000).toBeLessThanOrEqual(0.06);
      expect(1000 % s).toBe(0);
    }
  });

  it('returns null when no value on the display grid fits the band', () => {
    expect(chooseStep(3, [0.04, 0.06], 0, makeRng(1))).toBeNull();
  });
});

describe('buildLadderOptions', () => {
  it('builds 5 ascending options with the estimate correct and closest to exact', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 100; i++) {
      const built = buildLadderOptions(problem(), rng);
      expect(built).not.toBeNull();
      const { options, correctValue } = built!;
      expect(options.length).toBe(5);
      const vals = options.map((o) => o.value);
      expect(vals).toEqual([...vals].sort((a, b) => a - b));
      expect(new Set(vals).size).toBe(5);
      expect(correctValue).toBe(600);
      const closest = options.reduce((b, o) => (Math.abs(o.value - 597) < Math.abs(b.value - 597) ? o : b));
      expect(closest.isCorrect).toBe(true);
    }
  });

  it('rejects a problem whose shortcut error is too large for the level’s spacing', () => {
    // 6% off with Expert spacing (4–6%) → the exact value could be nearer a neighbour.
    const p = problem({ difficulty: 'expert', exactValue: 636, estimateValue: 600 });
    expect(buildLadderOptions(p, makeRng(5))).toBeNull();
  });
});
