import { describe, expect, it } from 'vitest';
import { emptyAnswers, GRID, ITEMS, makePlan, matchInOrder, MATH_COUNT, scoreSheet, showing } from '../generate';

describe('Multitasking (Pro 3) plan', () => {
  it('is reproducible and has 40 distinct coordinates and a permutation of 0–39', () => {
    const p = makePlan(77);
    expect(makePlan(77)).toEqual(p);
    expect(p.coords).toHaveLength(ITEMS);
    expect(new Set(p.coords.map((c) => c.value)).size).toBe(ITEMS);
    for (const c of p.coords) expect(/^[A-L](\d+)$/.test(c.value) && Number(c.value.slice(1)) <= GRID).toBe(true);
    const nums = p.numbers.map((n) => n.value);
    expect(new Set(nums).size).toBe(nums.length);
    expect(nums.every((n) => n >= 0 && n < ITEMS)).toBe(true);
    expect(p.math).toHaveLength(MATH_COUNT);
  });

  it('runs about six minutes and every timed item fits before the end', () => {
    for (let s = 1; s < 30; s++) {
      const p = makePlan(s);
      expect(p.endsAt).toBeGreaterThan(5 * 60);
      expect(p.endsAt).toBeLessThan(8 * 60);
      for (const list of [p.numbers, p.coords, p.questions, p.excursions])
        for (let i = 1; i < list.length; i++) expect(list[i]!.t).toBeGreaterThan(list[i - 1]!.t);
      expect(p.questions.length).toBeGreaterThan(15);
    }
  });

  it('finds the item on screen at a given time', () => {
    const list = [{ t: 1, value: 'a' }, { t: 10, value: 'b' }];
    expect(showing(list, 2, 3)?.value).toBe('a');
    expect(showing(list, 5, 3)).toBeNull();
    expect(showing(list, 11, 3)?.value).toBe('b');
  });

  it('matches answers in order: out-of-order or unknown entries are wrong, gaps are skipped', () => {
    const real = [5, 2, 9, 1, 7];
    expect(matchInOrder([5, 9, 7], real)).toMatchObject({ right: 3, wrong: 0, skipped: 2, skippedItems: [1, 3] });
    expect(matchInOrder([9, 5, 33], real)).toMatchObject({ right: 1, wrong: 2, skipped: 2 });
    expect(matchInOrder([], real)).toMatchObject({ right: 0, wrong: 0, skipped: 0 });
  });

  it('scores math + 2·(scale + grid) − every wrong and skipped entry, floored at 0', () => {
    const p = makePlan(3);
    const a = emptyAnswers();
    a.math[0] = String(p.math[0]!.answer);
    a.math[1] = String(p.math[1]!.answer + 1);
    a.scale[0]![0] = String(p.numbers[0]!.value);
    a.scale[0]![1] = String(p.numbers[2]!.value);
    a.marks = [p.coords[0]!.value, p.coords[1]!.value];
    const r = scoreSheet(p, a);
    expect(r).toMatchObject({ mathRight: 1, mathWrong: 1 });
    expect(r.scale).toMatchObject({ right: 2, skipped: 1 });
    expect(r.grid).toMatchObject({ right: 2, wrong: 0 });
    expect(r.score).toBe(1 + 2 * (2 + 2) - 1 - 1);
    expect(scoreSheet(p, emptyAnswers()).score).toBe(0);
  });
});
