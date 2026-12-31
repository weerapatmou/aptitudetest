import type { ShapeId } from '@/med1/Glyph';

export type Sheet = {
  /** `key[d]` is the symbol worth digit d (0–9). */
  key: ShapeId[];
  /** columns[c][r] = digit value of the symbol at row r of column c. */
  columns: number[][];
};

/** What the user typed: typed[c][r] ('' = empty). */
export type Typed = string[][];

export type ColumnResult = {
  /** Row the user answered at (lowest filled box), or -1 when the column is blank. */
  row: number;
  given: number | null;
  /** Running sum down to that row. */
  expected: number | null;
  ok: boolean;
};
