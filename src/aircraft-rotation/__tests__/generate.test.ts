import { describe, expect, it } from 'vitest';
import { ANSWERS, BADGE_COUNT, generateSheet, headingAfter, QUESTION_COUNT, shortestTurn } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(40);

describe('Aircraft Rotation', () => {
  it('writes the shortest turn, with 180 always as 180R', () => {
    expect(shortestTurn(0, 0)).toBe('0');
    expect(shortestTurn(0, 90)).toBe('90R');
    expect(shortestTurn(0, 270)).toBe('90L');
    expect(shortestTurn(90, 270)).toBe('180R');
    expect(shortestTurn(315, 45)).toBe('90R');
    expect(shortestTurn(45, 0)).toBe('45L');
  });

  it('applies right turns clockwise and left turns anticlockwise', () => {
    expect(headingAfter(0, [{ deg: 90, dir: 'R' }, { deg: 135, dir: 'L' }])).toBe(315);
    expect(headingAfter(45, [{ deg: 720, dir: 'R' }])).toBe(45);
  });

  it('30 items, 5 badges of 45–720°, a valid key, and exactly 5 None items', () => {
    for (let s = 1; s <= N; s++) {
      const sheet = generateSheet(s * 101);
      expect(sheet).toHaveLength(QUESTION_COUNT);
      expect(sheet.filter((q) => q.correct === 4)).toHaveLength(5);
      for (const q of sheet) {
        expect(q.turns).toHaveLength(BADGE_COUNT);
        for (const t of q.turns) {
          expect(t.deg % 45).toBe(0);
          expect(t.deg >= 45 && t.deg <= 720).toBe(true);
        }
        expect(q.answer).toBe(shortestTurn(headingAfter(q.start, q.turns), q.target));
        expect(ANSWERS).toContain(q.answer);
        expect(new Set(q.options).size).toBe(4);
        if (q.correct === 4) expect(q.options).not.toContain(q.answer);
        else expect(q.options[q.correct]).toBe(q.answer);
      }
    }
  });
});
