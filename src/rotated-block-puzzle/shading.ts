/**
 * Face tones for the block drawings. The three visible faces sit ~97 / 78 / 62
 * CIE L* apart (top / right / left) so they stay distinct on small cards; the
 * old 97 / 89 / 82 tones merged at 150 px. Cool neutral greys fit the Sky palette.
 */
export const FACE_FILL = {
  top: '#f5f7fa', // L* ≈ 97
  right: '#bcc3ce', // L* ≈ 78.6
  left: '#9097a3', // L* ≈ 62.3
} as const;

/** Changed cubes in the review (moved / added block): warm accent tints, same L* ladder. */
export const HIGHLIGHT_FILL = {
  top: '#fed7b8',
  right: '#f6a46b',
  left: '#d9752f',
} as const;

export const EDGE = '#1b1d22';

// render3d's Lambert shade at rest for the top / right / left faces.
const SHADE_TOP = 0.45 + 0.55 * (0.85 / Math.hypot(0.45, 0.12, 0.85));
const SHADE_LEFT = 0.45 + 0.55 * (0.12 / Math.hypot(0.45, 0.12, 0.85));

/** sRGB channel (0–255) for a neutral grey of CIE lightness L*. */
function greyChannel(lStar: number): number {
  const f = (lStar + 16) / 116;
  const y = lStar > 8 ? f * f * f : lStar / 903.3;
  const c = y <= 0.0031308 ? 12.92 * y : 1.055 * Math.pow(y, 1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, c)) * 255);
}

/** Map a render3d shade to L* so the rest pose matches the static cards' 97/62 ends. */
function shadeToLightness(shade: number): number {
  const l = 62 + ((shade - SHADE_LEFT) * (97 - 62)) / (SHADE_TOP - SHADE_LEFT);
  return Math.max(50, Math.min(98, l));
}

/** Fill for a rotatable-view face: a cool grey, or a warm tint when highlighted. */
export function shadeFill(shade: number, highlighted = false): string {
  const l = shadeToLightness(shade);
  if (highlighted) return `hsl(24 88% ${Math.round(l * 0.82)}%)`;
  const g = greyChannel(l);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  return `rgb(${clamp(g - 4)},${clamp(g - 1)},${clamp(g + 6)})`;
}
