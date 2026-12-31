import { describe, expect, it } from 'vitest';
import { COLUMNS, emptyTyped, generateSheet, gradeColumn, gradeSheet, ROWS, runningSum } from '../generate';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(40);

describe('Symbol Addition sheet', () => {
  it('is reproducible from its seed', () => {
    expect(generateSheet(5)).toEqual(generateSheet(5));
    expect(generateSheet(5)).not.toEqual(generateSheet(6));
  });

  it('has a 10-symbol key worth 0–9 and 5 columns of 30 digits', () => {
    for (let s = 1; s <= N; s++) {
      const sheet = generateSheet(s * 31);
      expect(new Set(sheet.key).size).toBe(10);
      expect(sheet.columns).toHaveLength(COLUMNS);
      for (const col of sheet.columns) {
        expect(col).toHaveLength(ROWS);
        for (const d of col) expect(d >= 0 && d <= 9).toBe(true);
      }
    }
  });

  it('grades a column at its lowest filled box against the running sum', () => {
    const sheet = generateSheet(11);
    const typed = emptyTyped();
    typed[0]![3] = '999';
    typed[0]![7] = String(runningSum(sheet, 0, 7));
    expect(gradeColumn(sheet, typed, 0)).toMatchObject({ row: 7, ok: true });
    typed[1]![4] = String(runningSum(sheet, 1, 4) + 1);
    expect(gradeColumn(sheet, typed, 1)).toMatchObject({ row: 4, ok: false });
    expect(gradeColumn(sheet, typed, 2)).toMatchObject({ row: -1, ok: false });
  });

  it('scores the symbols covered in correct columns; blank columns count as wrong', () => {
    const sheet = generateSheet(12);
    const typed = emptyTyped();
    typed[0]![9] = String(runningSum(sheet, 0, 9));
    typed[2]![19] = String(runningSum(sheet, 2, 19));
    typed[3]![5] = String(runningSum(sheet, 3, 5) + 2);
    expect(gradeSheet(sheet, typed)).toMatchObject({ correct: 2, wrong: 3, score: 30 });
  });
});
