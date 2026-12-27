import type { Pro1Level } from '@/pro1';

export type Level = Pro1Level;

/** A point in shape units, y pointing down (SVG). Shapes fit in [-0.95, 0.95]². */
export type Pt = readonly [number, number];

/** A small rectangular notch cut inward into one edge of the base polygon. */
export type Notch = { edge: number; at: number; w: number; d: number };
/** One convex corner cut off (adds a corner). */
export type Cut = { v: number; c: number };

/**
 * One outline shape: a family's polygon built from its parameters, with
 * optional notch / cut corner, then mirrored (x → −x) and turned by `rot`×45°.
 */
export type ShapeSpec = {
  fam: string;
  p: number[];
  rot: number;
  mir: boolean;
  notch: Notch | null;
  cut: Cut | null;
};

/** How a lure was made from its twin. */
export type LureOp = 'stretch' | 'cut' | 'mirror' | 'turn' | 'notch-add' | 'notch-remove';

export type Lure = {
  /** Index into `Board.shapes` of the lure and of its near twin (a true-pair shape). */
  shape: number;
  twin: number;
  group: 1 | 2;
  op: LureOp;
  /** For 'stretch': which parameter changed and by how much (signed fraction). */
  param?: number;
  frac?: number;
  /** Differing area against the twin, rendered px² at phone tile size. */
  diffPx: number;
};

/** A tile on the board: a caption (1–25 or A–Y) and the unique shape it shows. */
export type Tile = { label: string; shape: number };

export type Board = {
  seed: number;
  level: Level;
  /** Unique shapes: 0–19 are the true-pair shapes, 20–29 the lures. */
  shapes: ShapeSpec[];
  /** Group 1 (captions 1–25) and group 2 (A–Y), row-major 5×5. */
  g1: Tile[];
  g2: Tile[];
  lures: Lure[];
  /** The 20 answers, sorted by number: "7S" = { num: 7, letter: 'S' }. */
  pairs: { num: number; letter: string; shape: number }[];
};

/** Group 2 captions. */
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXY'.split('');
export const PAIRS = 20;
export const LURES_PER_GROUP = 5;
export const GRID_N = 25;

/** One pair the user entered. `correct` is checked at once in practice, at the end in the exam. */
export type Entry = { num: number; letter: string; correct: boolean };
