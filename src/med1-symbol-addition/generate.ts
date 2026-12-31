// Symbol Addition (Medical Class 1): a key of 10 symbols worth 0–9 stays on top.
// The sheet has 5 columns × 30 symbols. Each column gets 30 seconds: add the
// symbols' values from the top down in your head, and when time is up type the
// running total in the box next to the last symbol you reached. The column's
// frame blinks in its last 5 seconds and there are 3 more seconds to type.
// Score = number of symbols covered in the columns answered correctly.

import { makeRng } from '@/rotation-puzzle/generate/rng';
import { SHAPES } from '@/med1/Glyph';
import type { ColumnResult, Sheet, Typed } from './types';

export const COLUMNS = 5;
export const ROWS = 30;
export const COLUMN_SEC = 30;
export const BLINK_SEC = 5;
export const GRACE_SEC = 3;

export function generateSheet(seed: number): Sheet {
  const rng = makeRng(seed);
  const key = rng.shuffle([...SHAPES]);
  const columns = Array.from({ length: COLUMNS }, () => Array.from({ length: ROWS }, () => rng.int(0, 10)));
  return { key, columns };
}

/** Running total of column `c` down to and including row `r`. */
export function runningSum(sheet: Sheet, c: number, r: number): number {
  let s = 0;
  for (let i = 0; i <= r; i++) s += sheet.columns[c]![i]!;
  return s;
}

export function gradeColumn(sheet: Sheet, typed: Typed, c: number): ColumnResult {
  const col = typed[c] ?? [];
  let row = -1;
  for (let r = 0; r < ROWS; r++) if ((col[r] ?? '').trim() !== '') row = r;
  if (row < 0) return { row, given: null, expected: null, ok: false };
  const given = Number(col[row]!.trim());
  const expected = runningSum(sheet, c, row);
  return { row, given, expected, ok: given === expected };
}

export type SheetResult = { columns: ColumnResult[]; correct: number; wrong: number; score: number };

/** CORRECT/WRONG count columns (a blank column is wrong); SCORE = symbols covered in correct columns. */
export function gradeSheet(sheet: Sheet, typed: Typed): SheetResult {
  const columns = Array.from({ length: COLUMNS }, (_, c) => gradeColumn(sheet, typed, c));
  const correct = columns.filter((r) => r.ok).length;
  const score = columns.reduce((s, r) => s + (r.ok ? r.row + 1 : 0), 0);
  return { columns, correct, wrong: COLUMNS - correct, score };
}

export const emptyTyped = (): Typed => Array.from({ length: COLUMNS }, () => Array.from({ length: ROWS }, () => ''));
