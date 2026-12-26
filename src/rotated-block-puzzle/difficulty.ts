import type { Difficulty } from './types';
import type { VariantOp } from './generate/figure';

/** Which way the correct card is turned from the reference (view-space axis). */
export type AxisKind = 'vertical' | 'horizontal' | 'oblique';

/**
 * Per-level spec. Difficulty rises along the skill being tested — mental
 * rotation of a Shepard–Metzler arm figure:
 *  - more cubes and arms to hold in mind (6 → 8 → 10 cubes);
 *  - a larger turn (30–75° → 60–120° → 100–180°);
 *  - a harder axis: a turn about the vertical keeps every arm's height, a
 *    horizontal turn tips the figure, an oblique turn changes everything;
 *  - Hard pairs its distractors as two mirror pairs, so nothing short of
 *    rotating the figure separates the answer from the plain mirror image.
 * Every option (not only the answer) is shown at its own angle from the same
 * band, so "the card that looks least turned" is never a cue.
 */
export type LevelSpec = {
  cubes: number;
  /** Allowed arm counts. */
  arms: readonly number[];
  /** Shortest middle arm (cubes added). End arms may be 1. */
  minMiddle: number;
  /** Longest arm (cubes added). */
  maxArm: number;
  /** Turn angle band, degrees (every option). */
  angle: readonly [number, number];
  axes: readonly AxisKind[];
  /** Pure mirror-image distractors: 1, or 2 on Hard (mirror + mirror of the variant). */
  mirrors: 1 | 2;
  /** Structural operations for the non-mirror distractors. */
  ops: readonly VariantOp[];
  /** May a structural distractor be flat (all arms in one plane)? */
  allowPlanar: boolean;
  /** Practice-estimate seconds per item in exam mode (not an official figure). */
  examSecPerItem: number;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    cubes: 6,
    arms: [3],
    minMiddle: 1,
    maxArm: 3,
    angle: [30, 75],
    axes: ['vertical'],
    mirrors: 1,
    ops: ['bend', 'swap', 'move'],
    allowPlanar: true,
    examSecPerItem: 25,
  },
  normal: {
    cubes: 8,
    arms: [3, 4],
    minMiddle: 2,
    maxArm: 4,
    angle: [60, 120],
    axes: ['vertical', 'horizontal'],
    mirrors: 1,
    ops: ['bend', 'swap', 'move'],
    allowPlanar: false,
    examSecPerItem: 35,
  },
  hard: {
    cubes: 10,
    arms: [4],
    minMiddle: 2,
    maxArm: 4,
    angle: [100, 180],
    axes: ['oblique'],
    mirrors: 2,
    ops: ['bend', 'swap'],
    allowPlanar: false,
    examSecPerItem: 45,
  },
};

/** Visibility gate (pose.ts). */
export const GATE = {
  /**
   * No arm may point within this angle of the view axis. The spec floor is
   * 25°; 38° keeps every arm's drawn length ≥ 0.6 of its true length, so a
   * short arm going "into the page" never shrinks to a stub.
   */
  armFromViewDeg: 38,
  /** Each cube shows at least this fraction of one face. */
  minFaceVisible: 0.35,
  /** Chain ends show at least this fraction of their visible surface. */
  minEndVisible: 0.5,
  /** Corner cubes (where arms meet) show at least this fraction. */
  minCornerVisible: 0.35,
  /** Every face orientation is tilted at least this far from edge-on (|n·view| ≥ sin). */
  minFaceTiltDeg: 12,
  /** Body diagonals (the isometric collapse directions) stay this far from the view axis. */
  diagonalFromViewDeg: 10,
  /** Projected cube centres stay this far apart (cube units). */
  minCentreGap: 0.4,
  /**
   * Two cubes ≥3 apart along the chain must either overlap in the picture
   * (one arm visibly passes in front) or keep at least this gap (cube units):
   * a hairline gap reads as a false joint.
   */
  nearMissGap: 0.3,
  /** Raster resolution for the ID buffer (pixels per cube). */
  px: 18,
} as const;

export const DIFFICULTY_HINT: Record<Difficulty | 'mixed', string> = {
  easy: '6 ลูก 3 แขน · หมุนรอบแกนตั้ง 30–75°',
  normal: '8 ลูก 3–4 แขน · หมุนรอบแกนตั้งหรือแกนนอน 60–120°',
  hard: '10 ลูก 4 แขน · หมุนรอบแกนเฉียง 100–180° · ตัวหลอกเป็นภาพกระจก 2 คู่',
  mixed: 'สุ่มระดับง่าย / กลาง / ยาก ทีละข้อ',
};
