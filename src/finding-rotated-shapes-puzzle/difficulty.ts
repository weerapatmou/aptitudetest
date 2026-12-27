import type { Difficulty, DistortionKind } from './types';
import type { Recipe } from './generate/shape';

/**
 * Finding Rotated Shapes: per-level item specification.
 *
 * Format: one reference outline and a row of candidates. The test-taker marks
 * every candidate that is the reference only turned (not flipped, not
 * changed). It is a speeded scan-and-mark task, like the classic card-rotation
 * tests: many quick same/different rotation judgements per minute.
 *
 * Difficulty rises along the skill being tested:
 *  - more candidates to scan per row (6 → 8 → 8 → 10);
 *  - more corners and features on the outline (7 → 10), so there is more to compare;
 *  - a larger turn band (every candidate, match or not, uses the same band,
 *    so "least turned" is never a cue);
 *  - subtler differences: the mirror image sits closer to the original (a
 *    nearly symmetric outline is harder to tell from its flip), and a
 *    distorted copy changes less.
 *
 * Matches and mirror images are drawn from the same count range,
 * independently, so "the larger look-alike group must be the answer" is a
 * coin toss. The rest of the row are distorted copies with the same area and
 * the same number of corners.
 */
export type FrsLevelSpec = {
  /** Candidates per row. */
  candidates: number;
  /** Outline recipes (convex body + off-centre notches/tabs). */
  recipes: readonly Recipe[];
  /** Matches per row (inclusive); mirror images use the same range, drawn independently. */
  matches: readonly [number, number];
  /** |turn| band in degrees for every candidate. */
  turn: readonly [number, number];
  /**
   * Corner gap between the outline and its mirror image, as a fraction of the
   * outline's size: after the best turn-and-shift overlay, the farthest
   * corner is this far off (fit.ts cornerGap).
   */
  mirrorGap: readonly [number, number];
  /** Corner gap between a distorted copy and the outline (fraction of size). */
  distortionGap: readonly [number, number];
  distortionKinds: readonly DistortionKind[];
  /** Chance that a distorted outline is shown twice (at two turns), so "one-off shapes are wrong" is no rule. */
  pairDistortion: number;
  /** Practice-estimate seconds per row in exam mode (not an official figure). */
  examSecPerRow: number;
};

export const LEVELS: Record<Difficulty, FrsLevelSpec> = {
  easy: {
    candidates: 6,
    recipes: [{ body: 4, features: ['V'] }],
    matches: [1, 3],
    turn: [25, 90],
    mirrorGap: [0.18, 1],
    distortionGap: [0.16, 0.26],
    distortionKinds: ['corner', 'edge'],
    pairDistortion: 0.25,
    examSecPerRow: 14,
  },
  medium: {
    candidates: 8,
    recipes: [
      { body: 4, features: ['U'] },
      { body: 5, features: ['V'] },
    ],
    matches: [1, 4],
    turn: [25, 150],
    mirrorGap: [0.15, 1],
    distortionGap: [0.13, 0.2],
    distortionKinds: ['corner', 'edge'],
    pairDistortion: 0.35,
    examSecPerRow: 18,
  },
  hard: {
    candidates: 8,
    recipes: [
      { body: 5, features: ['U'] },
      { body: 6, features: ['V'] },
    ],
    matches: [2, 4],
    turn: [40, 180],
    mirrorGap: [0.12, 0.2],
    distortionGap: [0.115, 0.165],
    distortionKinds: ['corner', 'edge'],
    pairDistortion: 0.45,
    examSecPerRow: 20,
  },
  expert: {
    candidates: 10,
    recipes: [
      { body: 4, features: ['V', 'V'] },
      { body: 6, features: ['U'] },
    ],
    matches: [2, 5],
    turn: [40, 180],
    mirrorGap: [0.1, 0.17],
    distortionGap: [0.1, 0.14],
    distortionKinds: ['corner', 'edge'],
    pairDistortion: 0.5,
    examSecPerRow: 25,
  },
};

/** Readability gates, as fractions of the outline's size (2 × max radius from the area centroid). */
export const SHAPE_GATE = {
  /** Shortest edge. */
  minEdge: 0.11,
  /** Sharpest convex corner (degrees). */
  minAngle: 35,
  /** Every corner turns at least this much (no near-straight corner that reads as an edge). */
  minTurn: 22,
  /** A vertex stays this far from every edge it is not on (no narrow necks). */
  minNeck: 0.09,
  /** Area / (π R²): no spidery outlines. */
  minFill: 0.3,
  /** A mirror image differs from every turn of the outline in at least this fraction of its area. */
  minMirrorArea: 0.1,
  /** Under any non-trivial corner pairing the outline stays this far from itself (corner gap): no near rotational symmetry, so the solved turn is unique. */
  minSelfTurnGap: 0.15,
} as const;

/** Rotation between two candidates showing the same outline (so no two look identical). */
export const SAME_SHAPE_MIN_SEPARATION = 25;

/**
 * Smallest drawn card (px, inner drawing area) the layout uses: 3 columns on
 * a 390 px phone. Visibility gates are converted to px at this size.
 */
export const CARD_MIN_PX = 96;
/** Every wrong candidate differs from every turn of the reference by at least this many px at CARD_MIN_PX. */
export const MIN_VISIBLE_PX = 6;
/** Shortest edge at CARD_MIN_PX. */
export const MIN_EDGE_PX = 8;

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  easy: '6 รูปต่อแถว · รูป 7 มุม · หมุน 25–90° · ตัวหลอกต่างชัด',
  medium: '8 รูปต่อแถว · รูป 8 มุม · หมุน 25–150°',
  hard: '8 รูปต่อแถว · รูป 9 มุม · หมุน 40–180° · ภาพกลับด้านคล้ายต้นแบบมากขึ้น',
  expert: '10 รูปต่อแถว · รูป 10 มุม · หมุน 40–180° · มุมที่ถูกเลื่อนน้อยลง',
};
