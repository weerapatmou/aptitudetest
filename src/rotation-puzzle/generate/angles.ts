import type { Difficulty } from '../types';
import type { Rng } from './rng';
import { angleDistance, normalizeAngle } from './geometry';
import { LEVEL_SPEC } from './difficulty';

export type AngleSample = {
  /** Angle in (−180, 180]. */
  theta: number;
  /** Kept for API compatibility; chirality is now checked on the whole figure. */
  needsChiralInternals: boolean;
};

/** Signed angle with |θ| uniform in [lo, hi], normalised to (−180, 180]. */
function signedInBand([lo, hi]: [number, number], rng: Rng): number {
  const mag = rng.range(lo, hi);
  return normalizeAngle(rng.bool() ? mag : -mag);
}

function nearSymmetry(theta: number, outerSymmetries: number[]): boolean {
  for (const s of outerSymmetries) {
    if (angleDistance(theta, s) < 8 || angleDistance(theta, -s) < 8) return true;
  }
  return false;
}

/**
 * The correct option's angle: |θ| inside the level band, normalised to
 * (−180, 180], and not within 8° of a rotational symmetry of the outline.
 */
export function sampleAngle(difficulty: Difficulty, outerSymmetries: number[], rng: Rng): AngleSample {
  const band = LEVEL_SPEC[difficulty].theta;
  let theta = signedInBand(band, rng);
  for (let i = 0; i < 100 && nearSymmetry(theta, outerSymmetries); i++) theta = signedInBand(band, rng);
  return { theta, needsChiralInternals: false };
}

/**
 * Angles for all four options: [correct, d1, d2, d3]. The correct one is in
 * the level band; wrong options are in the (wider) distractor band; every two
 * options are at least `minSeparation`° apart, so no two options share an
 * orientation and the answer can't be found by spotting the odd angle out or
 * the majority layout. Returns null if the constraints could not be met.
 */
export function sampleOptionAngles(
  difficulty: Difficulty,
  outerSymmetries: number[],
  rng: Rng,
  count = 4,
): number[] | null {
  const spec = LEVEL_SPEC[difficulty];
  for (let attempt = 0; attempt < 50; attempt++) {
    const out = [sampleAngle(difficulty, outerSymmetries, rng).theta];
    for (let tries = 0; tries < 200 && out.length < count; tries++) {
      const t = signedInBand(spec.distractorTheta, rng);
      if (out.every((o) => angleDistance(o, t) >= spec.minSeparation)) out.push(t);
    }
    if (out.length === count) return out;
  }
  return null;
}

export function formatAngle(theta: number): string {
  const norm = normalizeAngle(theta);
  const mag = Math.abs(Math.round(norm));
  if (Math.abs(norm) < 0.5 || Math.abs(Math.abs(norm) - 180) < 0.5) return `${mag}°`;
  const dir = norm > 0 ? 'counterclockwise' : 'clockwise';
  return `${mag}° ${dir}`;
}

/** Correct-option angle band per level (|θ| in degrees). */
export const ANGLE_SPEC: Record<Difficulty, { min: number; max: number; floor: number }> = {
  easy: { min: LEVEL_SPEC.easy.theta[0], max: LEVEL_SPEC.easy.theta[1], floor: LEVEL_SPEC.easy.theta[0] },
  medium: { min: LEVEL_SPEC.medium.theta[0], max: LEVEL_SPEC.medium.theta[1], floor: LEVEL_SPEC.medium.theta[0] },
  hard: { min: LEVEL_SPEC.hard.theta[0], max: LEVEL_SPEC.hard.theta[1], floor: LEVEL_SPEC.hard.theta[0] },
  expert: { min: LEVEL_SPEC.expert.theta[0], max: LEVEL_SPEC.expert.theta[1], floor: LEVEL_SPEC.expert.theta[0] },
};
