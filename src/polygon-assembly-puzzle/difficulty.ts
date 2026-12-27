import type { Difficulty } from './types';

/**
 * Per-level spec for the form board ("which set of pieces makes the target?").
 * Difficulty rises along the skill being tested — mentally turning several
 * pieces and fitting them into one outline:
 *  - more pieces to hold in mind (3 → 6) and a bigger, more irregular target
 *    (more notches/bumps, more corners);
 *  - pieces shown at larger turns from their fitting orientation (±35° on
 *    Easy, any angle from Hard);
 *  - subtler near-misses: Easy prefers changing a corner angle and uses
 *    strongly lopsided mirror images; Hard/Expert prefer changes that keep
 *    every corner angle and move one unit of edge length on a bigger piece,
 *    so the wrong piece has the same corners and area as the right one.
 *    (Preferences, not rules: whichever near-misses are proven untileable
 *    and leak nothing are used.)
 */
export type LevelSpec = {
  pieces: number;
  /** Unit triangles in the target. */
  targetCells: readonly [number, number];
  /** Unit triangles per piece. */
  pieceCells: readonly [number, number];
  /** Corners per piece (readability). */
  maxPieceVerts: number;
  /** Notches/bumps added to the convex base outline. */
  targetFeatures: readonly [number, number];
  maxTargetVerts: number;
  /** At least this many reflex (inward) corners on the target: how irregular it is. */
  targetReflex: number;
  /** Largest turn (degrees) of a shown piece from its fitting orientation; 180 = any. */
  scatterTurn: number;
  /**
   * Which single-piece reshape is tried first for near-misses: a changed
   * corner angle (obvious), no preference, or a changed edge length with
   * the same corners (the subtlest).
   */
  reshape: 'angle-first' | 'any' | 'edge-first';
  /** Only pieces of at least this many triangles are altered (a 1-triangle change is subtler on a bigger piece). */
  altMinCells: number;
  /** A mirror near-miss must leave at least this many triangles uncovered at its best fit. */
  mirrorMinMismatch: number;
  /** Two-piece re-cuts (one piece loses a triangle, another gains one elsewhere). */
  allowTransfer: boolean;
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    pieces: 3,
    targetCells: [13, 17],
    pieceCells: [4, 7],
    maxPieceVerts: 6,
    targetFeatures: [0, 1],
    maxTargetVerts: 8,
    targetReflex: 0,
    scatterTurn: 35,
    reshape: 'angle-first',
    altMinCells: 4,
    mirrorMinMismatch: 2,
    allowTransfer: true,
    examSecPerItem: 30,
  },
  medium: {
    pieces: 4,
    targetCells: [17, 22],
    pieceCells: [3, 7],
    maxPieceVerts: 6,
    targetFeatures: [1, 1],
    maxTargetVerts: 9,
    targetReflex: 1,
    scatterTurn: 100,
    reshape: 'any',
    altMinCells: 3,
    mirrorMinMismatch: 2,
    allowTransfer: true,
    examSecPerItem: 40,
  },
  hard: {
    pieces: 5,
    targetCells: [23, 28],
    pieceCells: [3, 8],
    maxPieceVerts: 6,
    targetFeatures: [1, 2],
    maxTargetVerts: 10,
    targetReflex: 1,
    scatterTurn: 180,
    reshape: 'edge-first',
    altMinCells: 4,
    mirrorMinMismatch: 1,
    allowTransfer: true,
    examSecPerItem: 50,
  },
  expert: {
    pieces: 6,
    targetCells: [32, 38],
    pieceCells: [4, 9],
    maxPieceVerts: 7,
    targetFeatures: [1, 2],
    maxTargetVerts: 11,
    targetReflex: 2,
    scatterTurn: 180,
    reshape: 'edge-first',
    altMinCells: 5,
    mirrorMinMismatch: 1,
    allowTransfer: true,
    examSecPerItem: 60,
  },
};

export const DIFFICULTY_HINT: Record<Difficulty | 'mixed', string> = {
  easy: '3 ชิ้น · ชิ้นเอียงไม่เกิน 35° · ชิ้นผิดมีมุมต่างไปชัด ๆ',
  medium: '4 ชิ้น · เป้ามีรอยบาก/ส่วนยื่น · ชิ้นหมุนได้ถึง 100°',
  hard: '5 ชิ้น · หมุนได้ทุกมุม · ชิ้นผิดต่างจากชิ้นจริงแค่สามเหลี่ยมเดียว',
  expert: '6 ชิ้น · เป้ามีรอยบากหลายจุด · ชิ้นผิดมักมุมเหมือนเดิม ต่างแค่ความยาวด้าน',
  mixed: 'สุ่มระดับง่าย / กลาง / ยาก / ยากมาก ทีละข้อ',
};

/** Readability gate for pieces. */
export const PIECE_GATE = {
  /** area / diameter² — rejects long one-row strips (a 1×4 parallelogram scores 0.165). */
  minCompact: 0.2,
} as const;

export const TARGET_GATE = {
  /** Screen bounding-box aspect ratio. */
  maxAspect: 1.8,
  /** The stage is at least this many times the target's larger side. */
  stageMargin: 1.12,
} as const;

/**
 * Rendering gate. Every card of an item (target and options A–E) uses one
 * px-per-unit. On a 390 px phone a card's drawing box is at least
 * PHONE_BOX_PX wide; the stage is sized so one lattice unit (the shortest
 * edge any piece can have) is still ≥ MIN_UNIT_PX there — the round-1
 * Expert pieces were unreadably small.
 */
export const RENDER = {
  PHONE_BOX_PX: 156,
  MIN_UNIT_PX: 20,
  /** viewBox padding around the stage, as a fraction of the stage side. */
  PAD: 0.04,
  /** Clear space between scattered pieces, in px at the phone size. */
  MIN_GAP_PX: 8,
} as const;

/** Largest stage side (lattice units) that keeps MIN_UNIT_PX on a phone. */
export const MAX_STAGE_SIDE = RENDER.PHONE_BOX_PX / (RENDER.MIN_UNIT_PX * (1 + 2 * RENDER.PAD));
