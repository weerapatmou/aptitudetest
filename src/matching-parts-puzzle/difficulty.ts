import type { Difficulty } from './types';

/**
 * Per-level spec for Matching Parts. Every level moves along the skill being
 * tested (seeing whether two rotated pieces rebuild the reference): the cut
 * gets more bends, the pieces are turned further, and the faults get smaller —
 * but never below what a person can see at the rendered scale.
 *
 * | level  | cut        | piece rotation     | notch | scale | cut shift | mirror |
 * |--------|------------|--------------------|-------|-------|-----------|--------|
 * | easy   | straight   | ±30–90°            | 12%   | ±25%  | ≥ 25%     | no     |
 * | medium | 1 bend     | ±30–150°           |  9%   | ±20%  | ≥ 18%     | no     |
 * | hard   | 1–2 bends  | any (20–340°)      |  7%   | ±15%  | ≥ 14%     | chiral |
 * | expert | 2 bends    | any (20–340°)      |  5%   | ±12%  | ≥ 12%     | chiral |
 *
 * Notch and cut shift are fractions of the reference size / perimeter.
 */
export type LevelSpec = {
  /** Allowed number of interior bends in the cut (0 = straight chord). */
  bends: readonly number[];
  /** Piece display rotation: |angle| drawn from [min, max] with a random sign. */
  rotation: readonly [number, number];
  /** Notch/bump depth as a fraction of the reference's larger side. */
  notchFrac: number;
  /** Scale-error magnitude (|s − 1|). */
  scaleErr: number;
  /** Minimum shift of an alternative cut's endpoint, as a fraction of the perimeter. */
  cutShift: number;
  /** The alternative cut's shift is drawn from [cutShift, cutShift + cutShiftSpan]. */
  cutShiftSpan: number;
  /** Mirror-image pieces allowed (chiral pieces only). */
  mirror: boolean;
  /** Whole-shape near-twin pair (different proportions) allowed. */
  twin: boolean;
};

export const LEVELS: Record<Difficulty, LevelSpec> = {
  easy: {
    bends: [0],
    rotation: [30, 90],
    notchFrac: 0.12,
    scaleErr: 0.25,
    cutShift: 0.25,
    cutShiftSpan: 0.12,
    mirror: false,
    twin: true,
  },
  medium: {
    bends: [1],
    rotation: [30, 150],
    notchFrac: 0.09,
    scaleErr: 0.2,
    cutShift: 0.18,
    cutShiftSpan: 0.1,
    mirror: false,
    twin: true,
  },
  hard: {
    bends: [1, 2],
    rotation: [20, 180],
    notchFrac: 0.07,
    scaleErr: 0.15,
    cutShift: 0.14,
    cutShiftSpan: 0.08,
    mirror: true,
    twin: false,
  },
  expert: {
    bends: [2],
    rotation: [20, 180],
    notchFrac: 0.05,
    scaleErr: 0.12,
    cutShift: 0.12,
    cutShiftSpan: 0.06,
    mirror: true,
    twin: false,
  },
};

/**
 * Narrowest rendered option figure we design for (px). At 1400 px wide the
 * four option cards sit in one row and each figure is ~290 px wide; on a
 * 390 px phone the cards stack in one column (~326 px). Every fault must stay
 * ≥ MIN_FAULT_PX at this width.
 */
export const DESIGN_FIGURE_PX = 280;
export const MIN_FAULT_PX = 6;
/** Floor on rendered px per unit at the design width, so figures never get tiny. */
export const MIN_PX_PER_UNIT = 0.6;

/** Notch depths never go below this many units, whatever the level. */
export const MIN_NOTCH_UNITS = 9;

/** Gap between the two scrambled pieces inside an option, in units. */
export const PIECE_GAP = 16;
