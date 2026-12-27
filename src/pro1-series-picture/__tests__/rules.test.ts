import { describe, expect, it } from 'vitest';
import { predictedPairs, predictions } from '../generate/rules';
import type { Domain } from '../generate/attrs';
import { bestDesigns, balanced, centrality } from '../generate/design';

const ROT: Domain = { type: 'cyclic', m: 8 };
const SHADE: Domain = { type: 'cyclic', m: 3 };
const COUNT: Domain = { type: 'bounded', lo: 1, hi: 9 };
const KIND: Domain = { type: 'nominal', n: 2 };

const names = (d: Domain, v: number[]) => [...new Set(predictions(d, v).map((p) => p.rule))].sort();

describe('rule library', () => {
  it('reads a plain step, wrapping on cyclic attributes', () => {
    expect(predictedPairs(ROT, [6, 0, 2, 4, 6])).toEqual([[0, 2]]);
    expect(predictedPairs(COUNT, [1, 2, 3, 4, 5])).toEqual([[6, 7]]);
    expect(predictedPairs(SHADE, [2, 0, 1, 2, 0])).toEqual([[1, 2]]);
    expect(names(ROT, [6, 0, 2, 4, 6])).toContain('step');
  });

  it('does not continue a count past its range', () => {
    expect(predictedPairs(COUNT, [5, 6, 7, 8, 9])).toEqual([]);
  });

  it('finds the readings that would make an item ambiguous', () => {
    // A swing back and forth: the pendulum reading bounces at the seen extremes.
    expect(names(ROT, [0, 1, 2, 1, 0])).toContain('osc');
    // Growing steps 1, 2, 3, 4 (45°, 90°, 135°, 180°).
    expect(predictedPairs(ROT, [0, 1, 3, 6, 2])).toEqual([[7, 5]]);
    // Two interleaved series: odd +2, even −1.
    const v = [0, 5, 2, 4, 4];
    expect(names(ROT, v)).toContain('inter');
    expect(predictedPairs(ROT, v)).toContainEqual([3, 6]);
    // An alternation of figures.
    expect(predictedPairs(KIND, [0, 1, 0, 1, 0])).toEqual([[1, 0]]);
  });

  it('a pendulum that never turned at one end has two readings', () => {
    // 2,3,4,3,2: bounce back up at 2, or run on down to 1?
    expect(predictedPairs(ROT, [2, 3, 4, 3, 2])).toEqual(expect.arrayContaining([[3, 4], [1, 0]]));
  });

  it('an even sub-series seen twice is read as a step, so 0/180 alternation stays unique', () => {
    expect(predictedPairs(ROT, [0, 4, 0, 4, 0])).toEqual([[4, 0]]);
  });
});

describe('option designs (attribute bisection)', () => {
  const shapes = [
    [{ levels: 3, a6: 0, a7: 1, trap: 2 }, { levels: 2, a6: 0, a7: 0, trap: 0 }], // Easy: rule + constant
    [{ levels: 3, a6: 0, a7: 1, trap: 2 }, { levels: 3, a6: 0, a7: 1, trap: 2 }], // Normal
    [{ levels: 3, a6: 0, a7: 1, trap: 2 }, { levels: 3, a6: 0, a7: 1, trap: 2 }, { levels: 3, a6: 0, a7: 1, trap: 2 }], // Hard
    [{ levels: 2, a6: 0, a7: 1, trap: 0 }, { levels: 3, a6: 0, a7: 1, trap: 2 }, { levels: 3, a6: 0, a7: 1, trap: 2 }], // interleaved
  ];
  it.each(shapes.map((s, i) => [i, s] as const))('shape %i: balanced, trap included, answers never the most or least central', (_, coords) => {
    const designs = bestDesigns(coords);
    expect(designs.length).toBeGreaterThan(0);
    for (const d of designs) {
      expect(d.vectors).toHaveLength(6);
      expect(new Set(d.vectors.map((v) => v.join(''))).size).toBe(6);
      expect(balanced(d.vectors, coords)).toBe(true);
      expect(d.trapIndex).toBe(2);
      const c = centrality(d.vectors);
      const rest = c.slice(2);
      expect(Math.max(...rest)).toBeGreaterThanOrEqual(Math.max(c[0]!, c[1]!));
      expect(Math.min(...rest)).toBeLessThanOrEqual(Math.min(c[0]!, c[1]!));
    }
  });

  it('two rules: every distractor but the trap breaks exactly one rule', () => {
    expect(bestDesigns(shapes[1]!)[0]!.cost).toBe(0);
  });

  it('three 3-level rules: one distractor must break two rules (parity), never more', () => {
    expect(bestDesigns(shapes[2]!)[0]!.cost).toBe(1);
  });
});
