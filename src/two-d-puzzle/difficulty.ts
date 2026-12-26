import type { Difficulty, DistractorKind } from './types';

/**
 * Per-level spec for 2D Puzzle (fill the gap). Levels move along the skill —
 * judging whether a rotated piece fits a gap — not just the piece count:
 *
 * | level  | pieces | wrong-piece kinds                               | area-matched |
 * |--------|--------|-------------------------------------------------|--------------|
 * | easy   | 1      | scale, unrelated piece, proportion              | no           |
 * | normal | 1–2    | angle 22–32°, edge ±35–50%, bump/notch, mirror  | ±5%          |
 * | hard   | 2–3    | chiral mirror, edge ±20–30%, angle 12–20°       | ±5%          |
 *
 * Every wrong piece differs from every correct piece by a best-rotation
 * boundary distance ≥ max(10, 0.18 · maxRadius), and there are always at
 * least two wrong pieces (5 choices when the gap takes 3 pieces).
 */
export type LevelSpec = {
  pieces: readonly number[];
  kinds: ReadonlyArray<[DistractorKind, number]>;
  /** Wrong pieces are rescaled to the source piece's area ± this fraction (null = not matched). */
  areaMatch: number | null;
  /** Corner-angle change range for angle-mismatch (degrees). */
  angle: readonly [number, number];
  /** Edge-length change range for incompatible-cut (fraction). */
  edge: readonly [number, number];
  /** Show the faint dashed completed outline on the prompt for every base shape. */
  outlineAlways: boolean;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    pieces: [1],
    kinds: [
      ['scale-error', 3],
      ['redundant', 2],
      ['proportion', 3],
    ],
    areaMatch: null,
    angle: [26, 40],
    edge: [0.45, 0.55],
    outlineAlways: true,
  },
  normal: {
    pieces: [1, 2],
    kinds: [
      ['angle-mismatch', 2],
      ['incompatible-cut', 2],
      ['overlap', 1],
      ['gap-short', 1],
      ['mirror-only', 2],
    ],
    areaMatch: 0.05,
    angle: [22, 32],
    edge: [0.35, 0.5],
    outlineAlways: false,
  },
  hard: {
    pieces: [2, 3],
    kinds: [
      ['mirror-only', 3],
      ['incompatible-cut', 2],
      ['angle-mismatch', 2],
    ],
    areaMatch: 0.05,
    angle: [12, 20],
    edge: [0.2, 0.3],
    outlineAlways: false,
  },
};

/** Wrong pieces per question: always at least two. */
export function choiceCount(k: number): number {
  return Math.max(4, k + 2);
}

/** Minimum best-rotation boundary distance between a wrong piece and every correct piece. */
export function minDistinct(maxRadius: number): number {
  return Math.max(10, 0.18 * maxRadius);
}
