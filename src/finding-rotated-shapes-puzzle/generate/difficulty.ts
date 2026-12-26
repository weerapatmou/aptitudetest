import type { Difficulty, DistractorKind } from '../types';

/**
 * Finding Rotated Shapes — per-level item specification.
 *
 * The skill is mental rotation of a bare outline. Difficulty rises with the
 * angle, and with how many options are mirror images: a mirror can only be
 * rejected by actually rotating, whereas a distorted outline can sometimes be
 * rejected at a glance. From Medium up there are several mirrors, so "the one
 * with the right number of corners" no longer singles out the answer.
 */
export type FrsRecipe = Exclude<DistractorKind, 'correct'> | 'distortion';

export type FrsLevelSpec = {
  /** |θ| range for the correct option. */
  theta: [number, number];
  /** |θ| range for the wrong options (wider, so five angles fit ≥ minSeparation apart). */
  distractorTheta: [number, number];
  /** Minimum circular distance between any two options' angles. */
  minSeparation: number;
  /** The four wrong options. 'distortion' = one of the distortion kinds, all different. */
  distractors: [FrsRecipe, FrsRecipe, FrsRecipe, FrsRecipe];
  /** Corner edits move a corner by at least this fraction of the bbox diagonal. */
  vertexShift: number;
  /** A distortion must differ from the reference by at least this fraction of the diagonal (rotation-invariant). */
  distortionVisible: number;
};

export const FRS_LEVEL_SPEC: Record<Difficulty, FrsLevelSpec> = {
  easy: {
    theta: [30, 90],
    distractorTheta: [30, 150],
    minSeparation: 30,
    distractors: ['mirror', 'distortion', 'distortion', 'distortion'],
    vertexShift: 0.15,
    distortionVisible: 0.1,
  },
  medium: {
    theta: [60, 150],
    distractorTheta: [45, 180],
    minSeparation: 30,
    distractors: ['mirror', 'mirror', 'vertex-moved', 'vertex-added'],
    vertexShift: 0.15,
    distortionVisible: 0.1,
  },
  hard: {
    theta: [90, 180],
    distractorTheta: [60, 180],
    minSeparation: 30,
    distractors: ['mirror', 'mirror', 'mirror', 'vertex-moved'],
    vertexShift: 0.12,
    distortionVisible: 0.08,
  },
  expert: {
    theta: [120, 180],
    distractorTheta: [90, 180],
    minSeparation: 30,
    distractors: ['mirror', 'mirror', 'mirror-moved', 'vertex-moved'],
    vertexShift: 0.12,
    distortionVisible: 0.08,
  },
};

/** Distortions available to Easy's 'distortion' slots. */
export const DISTORTION_KINDS = [
  'vertex-moved',
  'vertex-added',
  'vertex-removed',
  'stretched',
  'skewed',
] as const;

/**
 * Mirror visibility (rotation-invariant): at least this fraction of the area
 * fails to overlap at the best turn ("10 % relative", with margin) …
 */
export const MIRROR_MIN_AREA_MISMATCH = 0.12;
/** … and some part of the outline is at least this far off (fraction of diagonal) … */
export const MIRROR_MIN_HAUSDORFF = 0.06;
/** … and never less than this many viewBox units (≈ 6 px on a phone card). */
export const MIN_VISIBLE_UNITS = 10;

export function levelBlurb(d: Difficulty): string {
  const s = FRS_LEVEL_SPEC[d];
  const mirrors = s.distractors.filter((r) => r === 'mirror' || r === 'mirror-moved').length;
  return `${s.theta[0]}–${s.theta[1]}° · ${mirrors} mirror${mirrors > 1 ? 's' : ''} + ${4 - mirrors} changed outline${4 - mirrors > 1 ? 's' : ''}`;
}
