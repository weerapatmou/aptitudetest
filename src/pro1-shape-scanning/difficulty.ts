import type { DecoyClass, Level } from './types';

/**
 * Per-level spec. Difficulty grows along the skill — finding one (shape,
 * number) pair on a dense page among traps — not by shrinking the print:
 * font sizes are the same at every level.
 *
 * | Level          | Cells/page | Rotation   | Size var. | Targets (of 10) carrying a trap: other shape · reversal · look-alike · near | 2nd trap of a kind |
 * |----------------|------------|------------|-----------|-----------------------------------------------------------------------------|--------------------|
 * | Easy           | 7×10 = 70  | none       | 1.00–1.10 | 4 · 2 · 0 · 0                                                               | never              |
 * | Normal ≈ Pro 1 | 8×14 = 112 | ±30°       | 1.00–1.25 | 7 · 3 · 3 · 3                                                               | 25 %               |
 * | Hard           | 8×16 = 128 | any angle  | 1.00–1.20 | 9 · 4 · 5 · 5                                                               | 50 %               |
 *
 * Size is a multiple of the smallest outline that fits a 2-digit number at that
 * rotation; triangles (the largest outline) are capped at 1.08.
 * Every level: 4 pages × 10 items = 40 items (Pro 1: 40 items in 6 min, 9 s each).
 */
export type LevelSpec = {
  cols: number;
  rows: number;
  pitchX: number;
  pitchY: number;
  /** Max jitter of a cell, page units. */
  jitter: number;
  /** 'none' = canonical; number = ±deg tilt; 'any' = full turn. */
  rotation: 'none' | number | 'any';
  /** Shape size as a multiple of the smallest size that fits a 2-digit number. */
  sizeMin: number;
  sizeMax: number;
  /** Exact number of the page's 10 targets that carry each trap class. */
  decoys: Record<DecoyClass, number>;
  /** Chance that a target carrying a class gets two traps of it (where two exist). */
  twoP: number;
};

export const ITEMS_PER_PAGE = 10;
export const PAGES = 4;
export const SESSION_ITEMS = ITEMS_PER_PAGE * PAGES;
export const CHOICES = 5;
/** At most this many trap letters among the 5 choices. */
export const MAX_DECOY_CHOICES = 3;

export const LEVELS: Record<Level, LevelSpec> = {
  easy: {
    cols: 7,
    rows: 10,
    pitchX: 82,
    pitchY: 64,
    jitter: 5,
    rotation: 'none',
    sizeMin: 1,
    sizeMax: 1.1,
    decoys: { otherShape: 4, reversal: 2, lookalike: 0, near: 0 },
    twoP: 0,
  },
  normal: {
    cols: 8,
    rows: 14,
    pitchX: 72,
    pitchY: 50,
    jitter: 4,
    rotation: 30,
    sizeMin: 1,
    sizeMax: 1.25,
    decoys: { otherShape: 7, reversal: 3, lookalike: 3, near: 3 },
    twoP: 0.25,
  },
  hard: {
    cols: 8,
    rows: 16,
    pitchX: 72,
    pitchY: 48,
    jitter: 4,
    rotation: 'any',
    sizeMin: 1,
    sizeMax: 1.2,
    decoys: { otherShape: 9, reversal: 4, lookalike: 5, near: 5 },
    twoP: 0.5,
  },
};

/** Page margin, page units. */
export const MARGIN = 8;
export const pageSize = (l: Level) => {
  const s = LEVELS[l];
  return { width: s.cols * s.pitchX + 2 * MARGIN, height: s.rows * s.pitchY + 2 * MARGIN };
};

// ── print metrics (page units; identical at every level) ─────────────────────
export const NUM_FS = 19;
export const LET_FS = 18;
/** Digit advance: numbers are drawn with textLength = digits × DIGIT_W so the box is exact. */
export const DIGIT_W = 0.58 * NUM_FS;
/** Digit ink box height (measured Nunito 700: ascent ≈ 0.73 em, overshoot below the baseline ≈ 0.05 em). */
export const DIGIT_H = 0.8 * NUM_FS;
/** Letter box: wide enough for the widest letter used (no M / W); drawn anchored at its left edge. */
export const LET_W = 0.8 * LET_FS;
export const LET_H = 0.8 * LET_FS;
/** Baseline sits this far above the bottom of a text box (room for the overshoot of round glyphs). */
export const BASE_LIFT = 0.06;
/** Clearance between the number box and the shape outline. */
export const NUM_MARGIN = 2;
/** The letter sits this far right of its own outline, raised by LET_RAISE above the number's centre. */
export const LET_GAP = 2.5;
export const LET_RAISE = 6;
/** Any other outline is ≥ max(RATIO × own gap, own gap + ATTACH_MARGIN) from a letter. */
export const ATTACH_RATIO = 2.4;
export const ATTACH_MARGIN = 6;
/** Minimum clear gap between two outlines / two letters. */
export const SHAPE_GAP = 3;

// ── readability gates (rendered px) ──────────────────────────────────────────
/** Content width of the page at a 390 px phone (12 px side padding). */
export const PHONE_CONTENT_W = 366;
export const MIN_NUM_PX_PHONE = 11.5;
export const MIN_LET_PX_PHONE = 11;
export const MIN_SHAPE_R_PX_PHONE = 9;

export const LEVEL_HINT: Record<Level, string> = {
  easy: 'หน้าละ 70 รูป · รูปตั้งตรง · กับดักน้อย (เลขเดียวกันต่างรูป, เลขสลับหลัก)',
  normal: 'หน้าละ 112 รูป · รูปเอียง ±30° · กับดักครบ 4 แบบ ใกล้เคียง Pro 1',
  hard: 'หน้าละ 128 รูป · หมุนได้ทุกมุม · กับดักถี่และซ้อนกัน',
};
