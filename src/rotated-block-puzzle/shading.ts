/**
 * Face tones for the arm figures. Static cards use three fixed tones ranked by
 * how much each face orientation faces the light (lit / mid / dark ≈ L* 97 /
 * 78 / 60), so every drawing shows three clearly different tones. Moving views
 * (the review animation, the 3D inspector) map the Lambert term continuously
 * onto the same range. Cool neutral greys fit the Sky palette.
 */
export const RANK_FILL = ['#f5f7fa', '#bcc3ce', '#8d94a0'] as const;

/** Changed cubes in the review: warm accent tints on the same lightness ladder. */
export const HIGHLIGHT_RANK_FILL = ['#fed7b8', '#f6a46b', '#d06a26'] as const;

export const EDGE = '#1b1d22';

/** sRGB channel (0–255) for a neutral grey of CIE lightness L*. */
function greyChannel(lStar: number): number {
  const f = (lStar + 16) / 116;
  const y = lStar > 8 ? f * f * f : lStar / 903.3;
  const c = y <= 0.0031308 ? 12.92 * y : 1.055 * Math.pow(y, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, c)) * 255);
}

/** Continuous fill for a Lambert term in [−1, 1]. */
export function lambertFill(lam: number, highlighted = false): string {
  const t = Math.max(0, Math.min(1, (lam + 0.35) / 1.25));
  const l = 58 + 39 * t;
  if (highlighted) return `hsl(24 88% ${Math.round(l * 0.8)}%)`;
  const g = greyChannel(l);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  return `rgb(${clamp(g - 4)},${clamp(g - 1)},${clamp(g + 6)})`;
}
