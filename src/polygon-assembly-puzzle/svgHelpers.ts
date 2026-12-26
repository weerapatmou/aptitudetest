import type { Polygon } from './types';
import type { BoundingBox } from '../rotation-puzzle/types';

export function pathFromPolygon(poly: Polygon): string {
  if (poly.length === 0) return '';
  let d = `M ${poly[0]!.x.toFixed(2)} ${poly[0]!.y.toFixed(2)}`;
  for (let i = 1; i < poly.length; i++) {
    d += ` L ${poly[i]!.x.toFixed(2)} ${poly[i]!.y.toFixed(2)}`;
  }
  return d + ' Z';
}

export function viewBoxFromBounds(b: BoundingBox, pad = 0.1, minSize = 30): string {
  let w = b.maxX - b.minX;
  let h = b.maxY - b.minY;
  // Square it up — we use square SVG slots, so equalize w/h to avoid distortion-induced shrinking.
  const side = Math.max(w, h, minSize);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const padded = side * (1 + pad * 2);
  return `${(cx - padded / 2).toFixed(2)} ${(cy - padded / 2).toFixed(2)} ${padded.toFixed(2)} ${padded.toFixed(2)}`;
}

/** Square viewBox for a stage (centre + side), with a small padding fraction. */
export function stageViewBox(stage: { cx: number; cy: number; side: number }, pad = 0.03): string {
  const s = stage.side * (1 + pad * 2);
  return `${(stage.cx - s / 2).toFixed(2)} ${(stage.cy - s / 2).toFixed(2)} ${s.toFixed(2)} ${s.toFixed(2)}`;
}

/** Placement of a piece: centre, turn (degrees), horizontal flip sign × scale, vertical scale. */
export type PiecePose = { x: number; y: number; rotate: number; scaleX: number; scaleY: number };

/**
 * SVG `transform` attribute for a pose, about the user-space origin (the
 * piece's local (0,0)). Applied right to left: flip/scale, turn, move. This
 * matches `transformPiecePoly` in generate/scatter.ts exactly, so the pieces
 * drawn are the pieces the generator checked for overlaps.
 */
export function poseTransform(p: PiecePose): string {
  return (
    `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) ` +
    `rotate(${p.rotate.toFixed(3)}) ` +
    `scale(${p.scaleX.toFixed(4)} ${p.scaleY.toFixed(4)})`
  );
}

export function lerpPose(a: PiecePose, b: PiecePose, t: number): PiecePose {
  const m = (u: number, v: number) => u + (v - u) * t;
  return {
    x: m(a.x, b.x),
    y: m(a.y, b.y),
    rotate: m(a.rotate, b.rotate),
    scaleX: m(a.scaleX, b.scaleX),
    scaleY: m(a.scaleY, b.scaleY),
  };
}

/** Pose of a piece in the scatter (question phase). */
export function scatterPose(p: {
  scatterCenter: { x: number; y: number };
  scatterRotation: number;
  scatterFlipped: boolean;
  scatterScale: number;
}): PiecePose {
  return {
    x: p.scatterCenter.x,
    y: p.scatterCenter.y,
    rotate: p.scatterRotation,
    scaleX: (p.scatterFlipped ? -1 : 1) * p.scatterScale,
    scaleY: p.scatterScale,
  };
}

/**
 * Pose of a piece in its assembled slot. A mirror-trap piece stays flipped
 * (Strict 2D can't un-flip it), so it lands mirrored to show the fault.
 */
export function assembledPose(p: {
  assembledCenter: { x: number; y: number };
  assembledRotation: number;
  assembledFlipped: boolean;
  alteration?: string;
}): PiecePose {
  const flipped = p.alteration === 'mirror-trap' ? !p.assembledFlipped : p.assembledFlipped;
  return {
    x: p.assembledCenter.x,
    y: p.assembledCenter.y,
    rotate: p.assembledRotation,
    scaleX: flipped ? -1 : 1,
    scaleY: 1,
  };
}
