import { useEffect, useRef, useState } from 'react';
import type { MatchItem, PoolPiece } from './model';
import type { Polygon, Pt } from './types';
import { polygonPath } from './Piece';
import { posePolygon } from './generate/layout';
import { bbox, vertexCentroid } from './generate/poly';

/** Units of padding around the reference drawing. */
const REF_PAD = 0.8;

export function poseOf(p: PoolPiece): Polygon {
  return posePolygon({ polygon: p.poly, displayRotation: p.rotation, displayCenter: p.center });
}

/** The reference shape, drawn at `ppu` px per unit (the pool's scale). */
export function ReferenceFigure({ item, ppu, className }: { item: MatchItem; ppu: number; className?: string }) {
  const b = bbox(item.reference);
  const vb = [b.minX - REF_PAD, b.minY - REF_PAD, b.w + 2 * REF_PAD, b.h + 2 * REF_PAD];
  const ok = Number.isFinite(ppu) && ppu > 0;
  return (
    <svg
      data-fig="ref"
      viewBox={vb.map((v) => v.toFixed(2)).join(' ')}
      width={ok ? vb[2]! * ppu : undefined}
      height={ok ? vb[3]! * ppu : undefined}
      className={className}
      role="img"
      aria-label="Reference shape"
    >
      <path
        d={polygonPath(item.reference)}
        fill="var(--text)"
        fillOpacity={0.1}
        stroke="var(--text)"
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** One loose pool piece in its turned pose, centred in a square cell of side `span` units. */
export function PoolFigure({ piece, span, label }: { piece: PoolPiece; span: number; label: string }) {
  const h = span / 2;
  return (
    <svg data-fig="pool" viewBox={`${-h} ${-h} ${span} ${span}`} className="block w-full aspect-square" role="img" aria-label={label}>
      <path
        d={polygonPath(poseOf(piece))}
        fill="var(--accent)"
        fillOpacity={0.16}
        stroke="var(--accent)"
        strokeWidth={1.75}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** 0 → 1 over `ms`, restarting whenever `runKey` changes. Instant under reduced motion. */
function useProgress(runKey: number, ms: number, reduced: boolean): number {
  const [t, setT] = useState(reduced ? 1 : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (reduced || typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
      setT(1);
      return;
    }
    setT(0);
    let start: number | null = null;
    const tick = (now: number) => {
      if (start === null) start = now;
      const k = Math.min(1, (now - start) / ms);
      setT(k);
      if (k < 1) raf.current = window.requestAnimationFrame(tick);
    };
    raf.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf.current);
  }, [runKey, ms, reduced]);
  return t;
}

/**
 * Pose of a piece between its loose pose (rotation `rot0`, vertex centroid at
 * `from`) and its place in the reference, at progress e ∈ [0, 1].
 */
function between(poly: Polygon, rot0: number, from: Pt, e: number): Polygon {
  const c = vertexCentroid(poly);
  const at = { x: from.x + (c.x - from.x) * e, y: from.y + (c.y - from.y) * e };
  return posePolygon({ polygon: poly, displayRotation: rot0 * (1 - e), displayCenter: at });
}

/**
 * Review animation: the two real pieces start apart, turned as in the pool,
 * then slide and turn into the reference outline.
 */
export function AssemblyReplay({ item, reduced, runKey }: { item: MatchItem; reduced: boolean; runKey: number }) {
  const t = useProgress(runKey, 1600, reduced);
  const R = item.reference;
  const rb = bbox(R);
  const [a, b] = item.answer.map((i) => item.pool[i]!) as [PoolPiece, PoolPiece];
  // Left piece = the one whose centroid is further left in the reference.
  const [L, Rt] = vertexCentroid(a.poly).x <= vertexCentroid(b.poly).x ? [a, b] : [b, a];
  // Start each piece just outside the reference, turned as in the pool.
  const half = (p: PoolPiece) => {
    const b = bbox(posePolygon({ polygon: p.poly, displayRotation: p.rotation, displayCenter: { x: 0, y: 0 } }));
    return { w: b.w / 2, h: b.h / 2 };
  };
  const hL = half(L);
  const hR = half(Rt);
  const cy = (rb.minY + rb.maxY) / 2;
  const fromL = { x: rb.minX - hL.w - 1, y: cy };
  const fromR = { x: rb.maxX + hR.w + 1, y: cy };
  // Hold the loose pose briefly, then move; the second piece trails a little.
  const eL = easeInOut(Math.min(1, Math.max(0, (t - 0.12) / 0.7)));
  const eR = easeInOut(Math.min(1, Math.max(0, (t - 0.25) / 0.7)));
  const pL = between(L.poly, L.rotation, fromL, eL);
  const pR = between(Rt.poly, Rt.rotation, fromR, eR);
  const x0 = fromL.x - hL.w - 0.6;
  const x1 = fromR.x + hR.w + 0.6;
  const hh = Math.max(rb.h, 2 * hL.h, 2 * hR.h) + 1.2;
  const w = x1 - x0;
  const numL = item.pool.indexOf(L) + 1;
  const numR = item.pool.indexOf(Rt) + 1;
  const cL = vertexCentroid(pL);
  const cR = vertexCentroid(pR);
  return (
    <svg viewBox={`${x0} ${cy - hh / 2} ${w} ${hh}`} className="block w-full" role="img" aria-label="The two real pieces sliding together">
      <path
        d={polygonPath(R)}
        fill="none"
        stroke="var(--text-dim)"
        strokeWidth={1.25}
        strokeDasharray="5 4"
        vectorEffect="non-scaling-stroke"
      />
      <path d={polygonPath(pL)} fill="var(--accent)" fillOpacity={0.28} stroke="var(--accent)" strokeWidth={1.75} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={polygonPath(pR)} fill="var(--accent-warm)" fillOpacity={0.24} stroke="var(--accent-warm)" strokeWidth={1.75} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <text x={cL.x} y={cL.y} fontSize={1.3} textAnchor="middle" dominantBaseline="central" fill="var(--accent)" fontWeight={700}>
        {numL}
      </text>
      <text x={cR.x} y={cR.y} fontSize={1.3} textAnchor="middle" dominantBaseline="central" fill="var(--accent-warm)" fontWeight={700}>
        {numR}
      </text>
    </svg>
  );
}

function edgePath(poly: Polygon, edges: number[]): string {
  return edges
    .map((i) => {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} L ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
    })
    .join(' ');
}

/**
 * Why one pool piece does or doesn't fit: the reference outline (dashed), the
 * partner real piece in place (pale), and this piece where its real twin
 * belongs, with the edges that no longer match drawn heavy in red. For a real
 * piece, its cut is drawn heavy in green.
 */
export function FitFigure({ item, index, className }: { item: MatchItem; index: number; className?: string }) {
  const piece = item.pool[index]!;
  const R = item.reference;
  const partner = item.pool.find((p) => p.role !== 'near-miss' && p.source !== piece.source)!;
  const real = piece.role !== 'near-miss';
  const all = [R, piece.poly];
  const minX = Math.min(...all.map((p) => bbox(p).minX)) - 0.8;
  const minY = Math.min(...all.map((p) => bbox(p).minY)) - 0.8;
  const maxX = Math.max(...all.map((p) => bbox(p).maxX)) + 0.8;
  const maxY = Math.max(...all.map((p) => bbox(p).maxY)) + 0.8;
  return (
    <svg viewBox={`${minX} ${minY} ${maxX - minX} ${maxY - minY}`} className={className} role="img" aria-label={`Piece ${index + 1} in place`}>
      <path d={polygonPath(R)} fill="none" stroke="var(--text-dim)" strokeWidth={1} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
      <path d={polygonPath(partner.poly)} fill="var(--text)" fillOpacity={0.08} stroke="var(--text-dim)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <path
        d={polygonPath(piece.poly)}
        fill={real ? 'var(--correct)' : 'var(--accent-warm)'}
        fillOpacity={0.22}
        stroke={real ? 'var(--correct)' : 'var(--accent-warm)'}
        strokeWidth={1.25}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={edgePath(piece.poly, piece.highlight)}
        fill="none"
        stroke={real ? 'var(--correct)' : 'var(--wrong)'}
        strokeWidth={3}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
