// Instrument geometry, kept separate from the SVG so it can be unit-tested.
// SVG coordinates: x right, y DOWN; `rotate(a)` turns clockwise on screen.

import type { PitchCat } from '../types';

/** Attitude-indicator dial: viewBox 200×200, centre (100,100). */
export const AI = { cx: 100, cy: 100, r: 84, pxPerDeg: 2.4 } as const;

/**
 * Horizon-card transform for the attitude indicator. The miniature aircraft is
 * fixed to the case; the sky/ground card moves around it:
 * - bank right → the card turns the opposite way (counter-clockwise), so the
 *   horizon slopes down to the left ("tilts left");
 * - nose up → the horizon drops below the miniature aircraft.
 * Returned as an SVG transform: rotate(rollDeg about centre), then translate(0, pitchPx)
 * along the card's own vertical.
 */
export function horizonTransform(bankDeg: number, pitchDeg: number): { rollDeg: number; pitchPx: number } {
  return { rollDeg: -bankDeg, pitchPx: pitchDeg * AI.pxPerDeg };
}

export function horizonSvgTransform(bankDeg: number, pitchDeg: number): string {
  const t = horizonTransform(bankDeg, pitchDeg);
  return `rotate(${fmt(t.rollDeg)} ${AI.cx} ${AI.cy}) translate(0 ${fmt(t.pitchPx)})`;
}

/** Apply an SVG `rotate(deg about c)` to a point (clockwise on screen for +deg). */
export function rotateSvg(x: number, y: number, deg: number, cx: number, cy: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  const dx = x - cx;
  const dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
}

/** Screen points of a card point (x, y in card coordinates) for an attitude. */
export function cardToScreen(x: number, y: number, bankDeg: number, pitchDeg: number): [number, number] {
  const t = horizonTransform(bankDeg, pitchDeg);
  return rotateSvg(x, y + t.pitchPx, t.rollDeg, AI.cx, AI.cy);
}

/** The horizon line's two ends (half-length `half`) on screen. */
export function horizonEnds(bankDeg: number, pitchDeg: number, half = AI.r): { left: [number, number]; right: [number, number] } {
  return {
    left: cardToScreen(AI.cx - half, AI.cy, bankDeg, pitchDeg),
    right: cardToScreen(AI.cx + half, AI.cy, bankDeg, pitchDeg),
  };
}

/** Sky pointer (on the card, at the top of the roll scale): screen position. */
export function skyPointer(bankDeg: number): [number, number] {
  return rotateSvg(AI.cx, AI.cy - (AI.r - 12), -bankDeg, AI.cx, AI.cy);
}

/** Fixed bank-scale marks on the case (degrees either side of the top). */
export const BANK_MARKS = [10, 20, 30, 45, 60] as const;

/** Pitch ladder rungs (degrees). */
export const PITCH_RUNGS = [-20, -15, -10, -5, 5, 10, 15, 20] as const;

// ── Heading indicator ────────────────────────────────────────────────────────

/** The compass card turns by −heading, so the heading sits under the top lubber line. */
export function headingCardRotation(headingDeg: number): number {
  return -headingDeg;
}

/** Screen angle (clockwise from the top) of a card mark at `markDeg`. */
export function headingMarkScreenAngle(markDeg: number, headingDeg: number): number {
  return (((markDeg + headingCardRotation(headingDeg)) % 360) + 360) % 360;
}

// ── VSI ──────────────────────────────────────────────────────────────────────

export const VSI_MAX = 2000;
/** Needle sweep each side of the zero mark (9 o'clock). */
export const VSI_SWEEP = 165;

/** VSI needle angle in SVG degrees (0 = pointing right, clockwise). Zero → 180 (left), climb → up. */
export function vsiNeedleAngle(fpm: number): number {
  const v = Math.max(-VSI_MAX, Math.min(VSI_MAX, fpm));
  return 180 + (v / VSI_MAX) * VSI_SWEEP;
}

// ── Altimeter ────────────────────────────────────────────────────────────────

/** Needle angles clockwise from the top: long = hundreds, short = thousands. */
export function altimeterNeedles(ft: number): { hundreds: number; thousands: number } {
  return { hundreds: ((ft % 1000) / 1000) * 360, thousands: ((ft % 10000) / 10000) * 360 };
}

// ── Readings in words ─────────────────────────────────────────────────────────

/** Climb / level / descent from pitch, cross-checked with the VSI when shown. */
export function pitchCatOf(pitchDeg: number, vsi?: number): PitchCat {
  const fromPitch: PitchCat = pitchDeg > 0.5 ? 'up' : pitchDeg < -0.5 ? 'down' : 'level';
  if (vsi === undefined) return fromPitch;
  const fromVsi: PitchCat = vsi > 50 ? 'up' : vsi < -50 ? 'down' : 'level';
  if (fromVsi !== fromPitch) throw new Error(`pitch ${pitchDeg} and VSI ${vsi} disagree`);
  return fromVsi;
}

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type CompassPoint = (typeof POINTS)[number];
export const POINT_TH: Record<CompassPoint, string> = {
  N: 'เหนือ',
  NE: 'ตะวันออกเฉียงเหนือ',
  E: 'ตะวันออก',
  SE: 'ตะวันออกเฉียงใต้',
  S: 'ใต้',
  SW: 'ตะวันตกเฉียงใต้',
  W: 'ตะวันตก',
  NW: 'ตะวันตกเฉียงเหนือ',
};

export function compassPoint(headingDeg: number): CompassPoint {
  const i = Math.round((((headingDeg % 360) + 360) % 360) / 45) % 8;
  return POINTS[i]!;
}

export const fmtHeading = (h: number) => String(Math.round((((h % 360) + 360) % 360)) % 360).padStart(3, '0');

function fmt(n: number): string {
  return String(Math.round(n * 100) / 100);
}
