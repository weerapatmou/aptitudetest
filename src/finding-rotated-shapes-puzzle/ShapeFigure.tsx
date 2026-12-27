import type { ReactNode } from 'react';
import type { Pt } from './types';

export const pointsAttr = (pts: ReadonlyArray<Pt>) => pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

type Props = {
  /** Outline as drawn (already turned, pivot at the origin). */
  points: ReadonlyArray<Pt>;
  /** Half-size of the square drawing box: one scale for the whole row. */
  half: number;
  className?: string;
  ariaLabel?: string;
  /** Overlays drawn above the outline (review only). */
  children?: ReactNode;
  /** Tag for the PDF export (question figures only). */
  fig?: boolean;
  /** Fainter outline (behind a review overlay). */
  faded?: boolean;
};

/**
 * One filled outline. Strokes don't scale with the box, so every card draws
 * the same 2 px line whatever its size.
 */
export function ShapeFigure({ points, half, className, ariaLabel, children, fig, faded }: Props) {
  return (
    <svg
      viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
      {...(fig ? { 'data-frs-fig': '' } : {})}
    >
      <polygon
        points={pointsAttr(points)}
        fill="var(--color-accent)"
        fillOpacity={faded ? 0.06 : 0.14}
        stroke="var(--color-text)"
        strokeOpacity={faded ? 0.35 : 1}
        strokeWidth={2}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {children}
    </svg>
  );
}
