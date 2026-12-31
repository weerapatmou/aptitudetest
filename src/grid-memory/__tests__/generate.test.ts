import { describe, expect, it } from 'vitest';
import { COLS, generateGrid, generateMath, gridScore, MATH_COUNT, ROWS, scoreGrid, type CodeMode } from '../generate';

describe('Grid Memory', () => {
  it('builds a 4×7 grid of distinct codes for each mode', () => {
    const shape: Record<CodeMode, RegExp> = { numbers: /^[1-9]\d\d$/, letters: /^[A-Z]{3}$/, mixed: /^(?=.*[A-Z])(?=.*\d)[A-Z\d]{3}$/ };
    for (const mode of ['numbers', 'letters', 'mixed'] as const) {
      for (let s = 1; s < 20; s++) {
        const g = generateGrid(s, mode);
        expect(g).toHaveLength(ROWS);
        for (const row of g) expect(row).toHaveLength(COLS);
        const flat = g.flat();
        expect(new Set(flat).size).toBe(ROWS * COLS);
        for (const c of flat) expect(shape[mode].test(c)).toBe(true);
      }
    }
  });

  it('interference questions are 2-digit × 1-digit ± 2-digit with the right answer', () => {
    const qs = generateMath(5);
    expect(qs).toHaveLength(MATH_COUNT);
    for (const q of qs) {
      const m = /^(\d+) × (\d) ([+−]) (\d+)$/.exec(q.text)!;
      expect(m).not.toBeNull();
      const [a, b, c] = [Number(m[1]), Number(m[2]), Number(m[4])];
      expect(q.answer).toBe(a * b + (m[3] === '+' ? c : -c));
    }
  });

  it('scores 3 per cell, 2 per sum, −2 per wrong cell, −1 per wrong sum; blanks free', () => {
    expect(gridScore(6, 3, 4, 1)).toBe(15);
    expect(gridScore(0, 0, 5, 2)).toBe(0);
    expect(gridScore(28, 5, 0, 0)).toBe(94);
  });

  it('marks cells right, misplaced, wrong or blank', () => {
    const answer = generateGrid(1, 'numbers');
    const typed = answer.map((r) => r.map(() => ''));
    typed[0]![0] = answer[0]![0]!;
    typed[0]![1] = answer[3]![6]!;
    typed[0]![2] = 'ZZZ';
    const r = scoreGrid(answer, typed);
    expect(r).toMatchObject({ correct: 1, misplaced: 1, blank: ROWS * COLS - 3 });
    expect(r.cells[0]!.slice(0, 4)).toEqual(['right', 'misplaced', 'wrong', 'blank']);
  });
});
