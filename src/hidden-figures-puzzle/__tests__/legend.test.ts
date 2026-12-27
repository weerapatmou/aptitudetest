import { describe, expect, it } from 'vitest';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import { pickLegend } from '../generate/legend';
import { explainItem, edgeName } from '../generate/explain';
import { generateSession } from '../generate';
import { SHAPE_BY_ID } from '../generate/shapes';
import type { Difficulty, ShapeDef } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(40);

/** Oracle containment: b's every edge lies on a line of a's edges, at some integer translation. */
function oracleContains(a: ShapeDef, b: ShapeDef): boolean {
  const lineKeys = new Set(a.edges.map((e) => `${e.dir}:${e.k}`));
  const shift = (dir: string, tx: number, ty: number) =>
    dir === 'H' ? ty : dir === 'V' ? tx : dir === 'D' ? tx - ty : tx + ty;
  for (let tx = -8; tx <= 8; tx++)
    for (let ty = -8; ty <= 8; ty++)
      if (b.edges.every((e) => lineKeys.has(`${e.dir}:${e.k + shift(e.dir, tx, ty)}`))) return true;
  return false;
}

describe.each(LEVEL_IDS)('hidden-figures legend — %s', (d) => {
  const spec = LEVELS[d];
  it('five shapes, one per family, in range, similar size, none containing another', () => {
    for (let s = 0; s < N; s++) {
      const legend = pickLegend(makeRng(31 + s * 977), spec);
      expect(legend).toHaveLength(5);
      expect(new Set(legend.map((x) => x.family)).size).toBe(5);
      for (const x of legend) {
        expect(x.pts.length).toBeGreaterThanOrEqual(spec.sides[0]);
        expect(x.pts.length).toBeLessThanOrEqual(spec.sides[1]);
      }
      const areas = legend.map((x) => x.area);
      expect(Math.max(...areas) / Math.min(...areas)).toBeLessThanOrEqual(2.5);
      expect(legend.filter((x) => !x.convex).length).toBeGreaterThanOrEqual(spec.minConcave);
      if (spec.sharedSides) {
        const counts = new Map<number, number>();
        for (const x of legend) counts.set(x.pts.length, (counts.get(x.pts.length) ?? 0) + 1);
        expect(Math.max(...counts.values())).toBeGreaterThanOrEqual(2);
        expect([...counts.values()].filter((c) => c === 1).length).toBeLessThanOrEqual(1);
      }
      for (const a of legend) for (const b of legend) if (a !== b) expect(oracleContains(a, b), `${a.id} ⊃ ${b.id}`).toBe(false);
    }
  });
});

describe('hidden-figures review text', () => {
  it('names edges by where they sit', () => {
    const house = SHAPE_BY_ID.get('house-up')!;
    const names = house.edges.map((e) => edgeName(house, e));
    expect(names).toContain('ด้านแนวนอนด้านล่าง');
    expect(names).toContain('ด้านแนวตั้งด้านซ้าย');
    expect(names).toContain('ด้านเฉียงขวาบน');
    expect(names).toContain('ด้านเฉียงซ้ายบน');
  });

  it('one reason per option: the answer, "almost there" with its missing edge, or far off', () => {
    const sess = generateSession(777, 6, 'hard');
    for (const item of sess.items) {
      const reasons = explainItem(item, sess.legend);
      expect(reasons).toHaveLength(5);
      expect(reasons.filter((r) => r.isAnswer).map((r) => r.label)).toEqual(['ABCDE'[item.answerIndex]]);
      for (const r of reasons) {
        expect(r.text.length).toBeGreaterThan(10);
        if (!r.isAnswer) {
          // Hard: every wrong shape is "almost there", missing one named edge.
          expect(r.almost).toBe(true);
          expect(r.text).toMatch(/^เกือบครบ: มี \d\/\d ด้าน แต่ขาดด้าน/);
          expect(r.missingEdge).not.toBeNull();
        }
      }
    }
  });
});
