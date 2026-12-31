import { describe, expect, it } from 'vitest';
import { generateSheet, isTarget, scoreRow, scoreSheet, ROW_LENGTH, TARGETS_MAX, TARGETS_MIN } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(60);

describe('D2 sheet', () => {
  it('is reproducible from its seed', () => {
    expect(generateSheet(42, 14, 20)).toEqual(generateSheet(42, 14, 20));
    expect(generateSheet(42, 14, 20)).not.toEqual(generateSheet(43, 14, 20));
  });

  it('every row has 47 valid characters and the set number of targets', () => {
    for (let s = 1; s <= N; s++) {
      const sheet = generateSheet(s * 7919, 14, 20);
      expect(sheet.rows).toHaveLength(14);
      for (const row of sheet.rows) {
        expect(row).toHaveLength(ROW_LENGTH);
        for (const c of row) {
          expect(['d', 'p']).toContain(c.letter);
          expect(c.top).toBeGreaterThanOrEqual(0);
          expect(c.top).toBeLessThanOrEqual(2);
          expect(c.bottom).toBeGreaterThanOrEqual(0);
          expect(c.bottom).toBeLessThanOrEqual(2);
          const total = c.top + c.bottom;
          expect(total).toBeGreaterThanOrEqual(1);
          expect(total).toBeLessThanOrEqual(4);
        }
        const t = row.filter(isTarget).length;
        expect(t).toBeGreaterThanOrEqual(TARGETS_MIN);
        expect(t).toBeLessThanOrEqual(TARGETS_MAX);
      }
    }
  });

  it('uses the strong lures (p with two marks, d with one or three)', () => {
    const rows = generateSheet(5, 14, 20).rows.flat();
    expect(rows.some((c) => c.letter === 'p' && c.top + c.bottom === 2)).toBe(true);
    expect(rows.some((c) => c.letter === 'd' && c.top + c.bottom === 1)).toBe(true);
    expect(rows.some((c) => c.letter === 'd' && c.top + c.bottom === 3)).toBe(true);
  });
});

describe('D2 scoring', () => {
  const row = generateSheet(9, 1, 20).rows[0]!;
  const targets = row.map((c, i) => (isTarget(c) ? i : -1)).filter((i) => i >= 0);
  const others = row.map((c, i) => (isTarget(c) ? -1 : i)).filter((i) => i >= 0);

  it('a perfect row: all targets, nothing else', () => {
    const r = scoreRow(row, new Set(targets));
    expect(r.hits).toBe(targets.length);
    expect(r.e1).toBe(0);
    expect(r.e2).toBe(0);
    expect(r.tn).toBe(targets[targets.length - 1]! + 1);
  });

  it('counts skipped targets only up to the last mark (E1), and false marks (E2)', () => {
    const half = targets.slice(0, Math.floor(targets.length / 2));
    const skipped = half.filter((_, k) => k % 2 === 1);
    const marked = new Set([...half.filter((_, k) => k % 2 === 0), others[0]!]);
    const r = scoreRow(row, marked);
    const last = Math.max(...marked);
    const expectedE1 = targets.filter((i) => i < last && !marked.has(i)).length;
    expect(r.e1).toBe(expectedE1);
    expect(skipped.length).toBeGreaterThan(0);
    expect(r.e2).toBe(1);
  });

  it('an untouched row has TN 0 and no errors', () => {
    expect(scoreRow(row, new Set())).toMatchObject({ tn: 0, hits: 0, e1: 0, e2: 0 });
  });

  it('sheet totals: CP = hits − E2, FR = TN range', () => {
    const sheet = generateSheet(11, 3, 20);
    const marks = sheet.rows.map((r, k) => new Set(r.map((c, i) => (isTarget(c) && i < 10 * (k + 1) ? i : -1)).filter((i) => i >= 0)));
    const sc = scoreSheet(sheet, marks);
    expect(sc.cp).toBe(sc.hits - sc.e2);
    const tns = sc.rows.map((r) => r.tn);
    expect(sc.fr).toBe(Math.max(...tns) - Math.min(...tns));
  });
});
