import type { DecoyType, Difficulty } from './types';

/**
 * Per-level spec. Difficulty grows along the skill — visual search for one
 * number among look-alikes on a busy page, under time pressure — not by
 * shrinking the print (font sizes are the same at every level).
 *
 * | Level  | Page        | Targets | Time (practice est.) | Decoy kinds               | Targets with a decoy | Clutter               |
 * |--------|-------------|---------|----------------------|---------------------------|----------------------|-----------------------|
 * | Easy   | 6×5 = 30    | 12      | 2:00 (10 s each)     | reversal 17/71            | 6 of 12 (50 %)       | upright frames        |
 * | Normal | 8×6 = 48    | 18      | 2:00 (6.7 s each)    | + 6/9, 3/8                | 12 of 18 (67 %)      | tilted frames, strokes|
 * | Hard   | 10×7 = 70   | 24      | 2:00 (5 s each)      | + 1/7, often two decoys   | 20 of 24 (83 %)      | overlapping frames,   |
 * |        |             |         |                      |                           |                      | dense strokes         |
 */
export type LevelSpec = {
  cols: number;
  rows: number;
  /** Cell pitch in page units. */
  pitch: number;
  targets: number;
  timeSec: number;
  decoyTypes: DecoyType[];
  /** Fraction of targets that have ≥ 1 look-alike on the page (exact: round(rate × targets)). */
  decoyRate: number;
  /** Chance a decoy target gets two look-alikes (when it has two of an allowed kind). */
  twoDecoyP: number;
  /** Max jitter of a cell centre, as a fraction of the pitch. */
  jitter: number;
  /** Frame radius as a fraction of half the pitch (≥ 1 → frames overlap their neighbours). */
  frameScale: number;
  frameTilt: boolean;
  clutterStrokes: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    cols: 6,
    rows: 5,
    pitch: 100,
    targets: 12,
    timeSec: 120,
    decoyTypes: ['reversal'],
    decoyRate: 0.5,
    twoDecoyP: 0,
    jitter: 0.06,
    frameScale: 0.8,
    frameTilt: false,
    clutterStrokes: 0,
  },
  normal: {
    cols: 8,
    rows: 6,
    pitch: 90,
    targets: 18,
    timeSec: 120,
    decoyTypes: ['reversal', 'sixNine', 'threeEight'],
    decoyRate: 2 / 3,
    twoDecoyP: 0.25,
    jitter: 0.1,
    frameScale: 0.95,
    frameTilt: true,
    clutterStrokes: 24,
  },
  hard: {
    cols: 10,
    rows: 7,
    pitch: 84,
    targets: 24,
    timeSec: 120,
    decoyTypes: ['reversal', 'sixNine', 'threeEight', 'oneSeven'],
    decoyRate: 5 / 6,
    twoDecoyP: 0.5,
    jitter: 0.12,
    frameScale: 1.12,
    frameTilt: true,
    clutterStrokes: 60,
  },
};

/** Font sizes (page units) — identical at every level. */
export const NUM_SIZE = 24;
export const LET_SIZE = 17;

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: 'หน้า 30 ช่อง · ตัวลวงแบบสลับหลัก (17/71) · 12 เป้าหมาย ใน 2 นาที',
  normal: 'หน้า 48 ช่อง · เพิ่มตัวลวง 6/9 และ 3/8 · 18 เป้าหมาย ใน 2 นาที',
  hard: 'หน้า 70 ช่องที่รก · ตัวลวงทุกแบบ รวม 1/7 · 24 เป้าหมาย ใน 2 นาที',
};

/** Unambiguity thresholds checked for every cell. */
export const NEAREST_RATIO = 1.6;
export const NEAREST_MARGIN = 0.5 * NUM_SIZE;
