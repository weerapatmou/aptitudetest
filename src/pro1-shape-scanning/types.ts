import type { Pro1Level } from '@/pro1';

export type Level = Pro1Level;
export const LEVELS_ORDER: Level[] = ['easy', 'normal', 'hard'];

export type ShapeKind = 'triangle' | 'square' | 'circle' | 'pentagon';
export const SHAPE_KINDS: ShapeKind[] = ['triangle', 'square', 'circle', 'pentagon'];

export const SHAPE_TH: Record<ShapeKind, string> = {
  triangle: 'สามเหลี่ยม',
  square: 'สี่เหลี่ยม',
  circle: 'วงกลม',
  pentagon: 'ห้าเหลี่ยม',
};

/**
 * The traps around a target (kind K, number N):
 * - `otherShape`: N inside a different shape (○47 when the target is ⬠47);
 * - `reversal`:   the digits swapped, same shape (⬠74);
 * - `lookalike`:  one digit swapped for a look-alike 1/7, 3/8, 6/9, same shape (⬠41);
 * - `near`:       N ± 1, same shape (⬠46, ⬠48).
 */
export type DecoyClass = 'otherShape' | 'reversal' | 'lookalike' | 'near';
export const DECOY_CLASSES: DecoyClass[] = ['otherShape', 'reversal', 'lookalike', 'near'];

/** Role of an answer choice. */
export type ChoiceRole = 'target' | DecoyClass | 'neighbour' | 'random';

export type Pt = { x: number; y: number };
export type Box = { cx: number; cy: number; w: number; h: number };

export type Cell = {
  kind: ShapeKind;
  number: number;
  letter: string;
  /** Shape centre (polygon centre) and circumradius, page units. */
  cx: number;
  cy: number;
  r: number;
  /** Rotation in degrees (0 = canonical: apex up, square axis-aligned). */
  rot: number;
  /** Polygon outline (a circle is drawn as a circle; this is its covering 32-gon). */
  poly: Pt[];
  /** Number box (2-digit width, so size never leaks the digit count) and letter box. */
  numBox: Box;
  letBox: Box;
};

export type Decoy = { cellIndex: number; cls: DecoyClass };

export type Choice = { letter: string; role: ChoiceRole; cellIndex: number | null };

export type Item = {
  /** 0-based index within the whole session. */
  index: number;
  page: number;
  kind: ShapeKind;
  number: number;
  cellIndex: number;
  decoys: Decoy[];
  /** Exactly 5 distinct letters; `choices[answer]` is the target's letter. */
  choices: Choice[];
  answer: number;
};

export type Page = {
  index: number;
  level: Level;
  width: number;
  height: number;
  cells: Cell[];
  /** Items asked on this page, in order. */
  items: Item[];
};

export type Session = {
  seed: number;
  level: Level;
  pages: Page[];
  items: Item[];
};
