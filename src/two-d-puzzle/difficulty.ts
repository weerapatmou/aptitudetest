import type { Difficulty } from './types';

/**
 * Per-level spec for 2D Puzzle (completion: "which option fills the gap
 * exactly?"). Every item has 4 options built as a 2×2 design — {the gap's
 * shape, a near-miss} × {as is, mirrored} — so the answer is never the odd one
 * out and never the "centre" of the others. Difficulty rises along the skill:
 *
 * | level  | pieces | gap (cells)  | half-cells | notches | turn of each option         | near-miss                                        |
 * |--------|--------|--------------|------------|---------|-----------------------------|--------------------------------------------------|
 * | easy   | 1      | 5–6          | 0          | ≥ 1     | 90°, 180° or 270°           | wrong size (×0.8 / ×1.25) or 1 cell moved ≥ 3    |
 * | normal | 1      | 6–7 (+½)     | 0–1        | ≥ 2     | 30–330°, ≥ 12° off the axes | 1 cell moved 2–3 units                           |
 * | hard   | 2      | 8–10 (+½,+1) | 1–2        | ≥ 2     | 100–260°, ≥ 20° off the axes | 1 cell moved 1–2 units, same corner count       |
 *
 * Hard options are 2-piece sets: piece 1 ∈ {P, P′} × piece 2 ∈ {Q, Q′}, so each
 * piece appears in exactly two options and only {P, Q} tiles the gap.
 */
export type NearMiss = 'scale' | 'move';

export type LevelSpec = {
  /** Pieces per option. */
  pieces: 1 | 2;
  /** Whole cells in the gap. */
  cells: readonly [number, number];
  /** Half-cells (45° cuts) in the gap. */
  halves: readonly [number, number];
  /** Minimum reflex corners (notches/steps) of the gap outline. */
  minReflex: number;
  /** Largest gap bounding box side, in cells. */
  maxGapSide: number;
  /** Cells per piece on 2-piece levels. */
  pieceCells: readonly [number, number];
  /** Near-miss kinds (weighted). */
  nearMiss: ReadonlyArray<[NearMiss, number]>;
  /** How far the moved cell travels (Manhattan distance between cell centres). */
  moveDist: readonly [number, number];
  /** Near-misses keep the gap's corner count (closest look-alikes). */
  sameCorners: boolean;
  /** Display turn: 'right' = 90/180/270 only; else a band in degrees (clockwise). */
  turn: 'right' | { band: readonly [number, number]; offAxis: number };
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    pieces: 1,
    cells: [5, 6],
    halves: [0, 0],
    minReflex: 1,
    maxGapSide: 4,
    pieceCells: [0, 0],
    nearMiss: [
      ['scale', 1],
      ['move', 1],
    ],
    moveDist: [3, 6],
    sameCorners: false,
    turn: 'right',
    examSecPerItem: 25,
  },
  normal: {
    pieces: 1,
    cells: [6, 7],
    halves: [0, 1],
    minReflex: 2,
    maxGapSide: 4,
    pieceCells: [0, 0],
    nearMiss: [['move', 1]],
    moveDist: [2, 3],
    sameCorners: false,
    turn: { band: [30, 330], offAxis: 12 },
    examSecPerItem: 35,
  },
  hard: {
    pieces: 2,
    cells: [8, 10],
    halves: [1, 2],
    minReflex: 2,
    maxGapSide: 4,
    pieceCells: [4, 6],
    nearMiss: [['move', 1]],
    moveDist: [1, 2],
    sameCorners: true,
    turn: { band: [100, 260], offAxis: 20 },
    examSecPerItem: 50,
  },
};

/** Wrong-size factors for the 'scale' near-miss (≥ 20% / 25% linear: clearly visible). */
export const SCALE_FACTORS = [0.8, 1.25] as const;

/** Options per item (A–D) and the exam-mode penalty base. */
export const K = 4;

/**
 * Readability: the shared drawing box (one scale per item) is at most this
 * many units across, so a unit is ≥ 14 px even in a 390 px-wide phone layout
 * (two option cards per row, ≈ 158 px of drawing each).
 */
export const MAX_EXTENT = 11;

/**
 * Minimum visible difference of a near-miss from the gap: under the best
 * placement at least this share of its area is misplaced (and at least one
 * whole cell), so a wrong option is never a hairline off.
 */
export const MIN_MISPLACED_SHARE = 0.1;

export const DIFFICULTY_HINT: Record<Difficulty | 'mixed', string> = {
  easy: 'ชิ้นเดียว · หมุน 90°/180°/270° · ตัวหลอก: ภาพกลับด้าน, ขนาดผิด หรือช่องหนึ่งย้ายไปไกล',
  normal: 'ชิ้นเดียว รูปซับซ้อนขึ้น มีมุมเฉียง · หมุนมุมใดก็ได้ · ตัวหลอก: ภาพกลับด้าน, ช่องหนึ่งย้าย 2–3 หน่วย',
  hard: 'ชุด 2 ชิ้น · หมุน 100–260° · ตัวหลอกต่างแค่ 1 ช่องที่ย้าย 1–2 หน่วย หรือภาพกลับด้าน',
  mixed: 'สุ่มระดับง่าย / กลาง / ยาก ทีละข้อ',
};
