import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Piece as PieceT, Polygon } from './types';
import { centroid, normalizeAngle } from '../rotation-puzzle/generate/geometry';

type Props = {
  piece: PieceT;
  /**
   * When true, the piece animates to its snapped pose: zero rotation, drawn at
   * its own polygon coordinates (its true place inside the reference shape).
   */
  snap?: boolean;
  /** Staggers the snap animation across pieces in the same option. */
  staggerIndex?: number;
  /** Optional fill / stroke overrides (default: currentColor). */
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  fillOpacity?: number;
};

export function polygonPath(poly: Polygon): string {
  if (poly.length === 0) return '';
  let d = `M ${poly[0]!.x.toFixed(2)} ${poly[0]!.y.toFixed(2)}`;
  for (let i = 1; i < poly.length; i++) {
    d += ` L ${poly[i]!.x.toFixed(2)} ${poly[i]!.y.toFixed(2)}`;
  }
  d += ' Z';
  return d;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** 0 → 1 tween that follows `target`, driven by requestAnimationFrame. */
function useTween(target: 0 | 1, durationMs: number, delayMs: number, instant: boolean): number {
  const [t, setT] = useState<number>(target);
  const tRef = useRef<number>(target);
  useEffect(() => {
    if (instant || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      tRef.current = target;
      setT(target);
      return;
    }
    const from = tRef.current;
    if (from === target) return;
    let raf = 0;
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const elapsed = now - start - delayMs;
      const k = elapsed <= 0 ? 0 : Math.min(1, elapsed / durationMs);
      const v = from + (target - from) * easeOut(k);
      tRef.current = v;
      setT(v);
      if (k < 1) raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [target, durationMs, delayMs, instant]);
  return t;
}

/**
 * One puzzle piece. Scrambled pose: the polygon's vertex centroid sits at
 * `displayCenter`, rotated by `displayRotation` (CCW-positive, so SVG gets the
 * negated angle). Snapped pose: the polygon at its own coordinates. Both poses
 * use plain SVG transform attributes (rotation about the user-space origin),
 * so what is drawn matches `posePolygon` in generate/layout.ts exactly.
 */
export function Piece({
  piece,
  snap = false,
  staggerIndex = 0,
  fill = 'currentColor',
  stroke = 'currentColor',
  strokeWidth = 0.5,
  fillOpacity,
}: Props) {
  const reduced = useReducedMotion();
  const t = useTween(snap ? 1 : 0, 500, snap ? staggerIndex * 60 : 0, !!reduced);
  const c = centroid(piece.polygon);
  const rot0 = normalizeAngle(-piece.displayRotation);
  const x = piece.displayCenter.x + (c.x - piece.displayCenter.x) * t;
  const y = piece.displayCenter.y + (c.y - piece.displayCenter.y) * t;
  const rot = rot0 * (1 - t);
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) translate(${(-c.x).toFixed(2)} ${(-c.y).toFixed(2)})`}>
      <path
        d={polygonPath(piece.polygon)}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </g>
  );
}
