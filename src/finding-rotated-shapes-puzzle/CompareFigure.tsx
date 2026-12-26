import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { centroid, polygonBounds, rotatePoint } from '@/rotation-puzzle/generate/geometry';
import { displayedCloud } from './generate/viewBox';
import { bestAlignmentRotation } from './generate/equivalence';
import type { Choice, OuterShape, Pt } from './types';

// Boundary sample density for the overlay outlines.
const N = 160;
// A point is "diverging" when it sits more than this far from the aligned
// question outline. Generation guarantees every changed outline differs by
// ≥ 10 units at any angle, while a true rotation aligns to < 5, so 7 sits
// cleanly between: no red on the correct option, red where an outline changed.
const DIVERGE = 7;

type Props = {
  option: Choice;
  reference: OuterShape;
  caption: string;
  tone: 'wrong' | 'correct';
};

/**
 * Overlays the question outline (a faint, dashed "ghost", rotation-aligned for
 * best fit) on top of one option's outline, and paints the parts of the option
 * that diverge from the question in red — so the flaw (moved/added/removed corner,
 * stretch, skew, or a mirror flip) is visible at a glance.
 */
export function CompareFigure({ option, reference, caption, tone }: Props) {
  const { viewBox, optPoints, ghostPoints, redEdges, redDots, marker } = useMemo(() => {
    const opt = displayedCloud(option.shape, option.transform, N);
    const deg = bestAlignmentRotation(reference, option.shape, option.transform);
    const rawGhost = displayedCloud(reference, { rotate: deg, flipX: false }, N);

    // Lay the ghost's centroid on the option's centroid so the two outlines overlap.
    const co = centroid(opt);
    const cg = centroid(rawGhost);
    const ghost = rawGhost.map((p) => ({ x: p.x + (co.x - cg.x), y: p.y + (co.y - cg.y) }));

    const diverge = opt.map((p) => nearestDist(p, ghost) > DIVERGE);

    // One red line per diverging edge; adjacent red edges share endpoints and
    // read as a continuous red arc.
    const redEdges: Array<[Pt, Pt]> = [];
    for (let i = 0; i < opt.length; i++) {
      const j = (i + 1) % opt.length;
      if (diverge[i] || diverge[j]) redEdges.push([opt[i]!, opt[j]!]);
    }
    const redDots = opt.filter((_, i) => diverge[i]);

    const b = polygonBounds([...opt, ...ghost]);
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    const half = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 2;
    const r = half + half * 0.14 + 4;
    const viewBox = `${(cx - r).toFixed(2)} ${(cy - r).toFixed(2)} ${(r * 2).toFixed(2)} ${(r * 2).toFixed(2)}`;

    return {
      viewBox,
      optPoints: toPoints(opt),
      ghostPoints: toPoints(ghost),
      redEdges,
      redDots,
      marker: option.marker ? displayPoint(option.marker, option.transform) : null,
    };
  }, [option, reference]);

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <svg
        viewBox={viewBox}
        className="w-full aspect-square"
        role="img"
        aria-label={caption}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* The question outline, laid over the option. */}
        <polygon
          points={ghostPoints}
          fill="none"
          stroke="var(--text-dim)"
          strokeWidth={2}
          strokeDasharray="4 3"
          strokeLinejoin="round"
          opacity={0.5}
          vectorEffect="non-scaling-stroke"
        />
        {/* The option outline. */}
        <polygon
          points={optPoints}
          fill="none"
          stroke={tone === 'correct' ? 'var(--correct)' : 'var(--text)'}
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* Where the option differs from the question. */}
        {redEdges.map(([a, c], i) => (
          <line
            key={`e${i}`}
            x1={a.x}
            y1={a.y}
            x2={c.x}
            y2={c.y}
            stroke="var(--wrong)"
            strokeWidth={3.5}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {redDots.map((p, i) => (
          <circle key={`d${i}`} cx={p.x} cy={p.y} r={2.4} fill="var(--wrong)" />
        ))}
        {marker && (
          <circle
            cx={marker.x}
            cy={marker.y}
            r={9}
            fill="none"
            stroke="var(--wrong)"
            strokeWidth={2.2}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      <figcaption className="font-mono text-[11px] first-letter:uppercase text-text-dim text-center">
        {caption}
      </figcaption>
    </figure>
  );
}

function toPoints(cloud: Pt[]): string {
  return cloud.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');
}

function nearestDist(p: Pt, cloud: Pt[]): number {
  let best = Infinity;
  for (const q of cloud) {
    const dx = p.x - q.x;
    const dy = p.y - q.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < best) best = d2;
  }
  return Math.sqrt(best);
}

/** Map a point of an option's own outline to where it is drawn on screen. */
function displayPoint(p: Pt, t: { rotate: number; flipX: boolean }): Pt {
  // Same pipeline as displayedCloud: rotate by −θ, then flip.
  const q = rotatePoint(p, -t.rotate);
  return t.flipX ? { x: -q.x, y: q.y } : q;
}

/**
 * Review for a mirror option: the question outline, turned to the option's
 * angle (a legal rotation), flips across the dashed axis and lands on the
 * option. For a "mirror + moved corner" option the corner that is still off
 * after the flip is circled.
 */
export function MirrorCompare({ option, reference, caption }: { option: Choice; reference: OuterShape; caption: string }) {
  const reduced = useReducedMotion();
  const { viewBox, optPoints, ghostPoints, axis, marker } = useMemo(() => {
    const t = option.transform;
    const opt = displayedCloud(option.shape, t, N);
    // The ghost before the flip: the question outline turned by the option's angle.
    const ghost = displayedCloud(reference, { rotate: t.rotate, flipX: false }, N);
    const b = polygonBounds([...opt, ...ghost, { x: 0, y: 0 }]);
    const cx = (b.minX + b.maxX) / 2;
    const cy = (b.minY + b.maxY) / 2;
    const half = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 2;
    const r = half + half * 0.14 + 4;
    return {
      viewBox: `${(cx - r).toFixed(2)} ${(cy - r).toFixed(2)} ${(r * 2).toFixed(2)} ${(r * 2).toFixed(2)}`,
      optPoints: toPoints(opt),
      ghostPoints: toPoints(ghost),
      axis: { y1: cy - r, y2: cy + r },
      marker: option.marker ? displayPoint(option.marker, t) : null,
    };
  }, [option, reference]);

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <svg viewBox={viewBox} className="w-full aspect-square" role="img" aria-label={caption} preserveAspectRatio="xMidYMid meet">
        <line
          x1={0}
          y1={axis.y1}
          x2={0}
          y2={axis.y2}
          stroke="var(--wrong)"
          strokeWidth={1.6}
          strokeDasharray="6 4"
          vectorEffect="non-scaling-stroke"
        />
        <polygon
          points={optPoints}
          fill="none"
          stroke="var(--text)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <motion.g
          initial={{ scaleX: reduced ? -1 : 1 }}
          animate={{ scaleX: -1 }}
          transition={reduced ? { duration: 0 } : { delay: 0.6, duration: 1.0, ease: 'easeInOut' }}
          style={{ originX: '0px', originY: '0px' }}
        >
          <polygon
            points={ghostPoints}
            fill="none"
            stroke="var(--text-dim)"
            strokeWidth={2}
            strokeDasharray="4 3"
            strokeLinejoin="round"
            opacity={0.7}
            vectorEffect="non-scaling-stroke"
          />
        </motion.g>
        {marker && (
          <circle
            cx={marker.x}
            cy={marker.y}
            r={9}
            fill="none"
            stroke="var(--wrong)"
            strokeWidth={2.2}
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      <figcaption className="font-mono text-[11px] first-letter:uppercase text-text-dim text-center">
        {caption}
      </figcaption>
    </figure>
  );
}
