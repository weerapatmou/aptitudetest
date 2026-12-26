import type { Polygon } from './types';
import { polygonPath } from '../matching-parts-puzzle/Piece';

type Props = {
  main: Polygon;
  /** When given, the completed outline is drawn faintly dashed so the intended shape is clear. */
  completed?: Polygon;
  /** Shared origin-centered viewBox so the main shape and pieces share one scale. */
  viewBox: string;
  className?: string;
  ariaLabel?: string;
};

/** The notched main shape shown as the question. */
export function PromptFigure({ main, completed, viewBox, className, ariaLabel }: Props) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label={ariaLabel ?? 'Main shape with a missing piece'}
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={polygonPath(main)} fill="currentColor" stroke="currentColor" strokeWidth={0.5} />
      {completed && (
        <path
          d={polygonPath(completed)}
          fill="none"
          stroke="var(--text-dim)"
          strokeOpacity={0.6}
          strokeWidth={1.25}
          strokeDasharray="4 4"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
