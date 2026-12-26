import type { SimpleShape } from './types';
import { LEGEND_SIZE, LEGEND_VIEWBOX } from './generate/buildComplexFigure';

type Props = {
  shapes: SimpleShape[];
};

export const STROKE = 1.8;

export function shapeToPath(points: [number, number][]): string {
  if (points.length === 0) return '';
  const [first, ...rest] = points;
  return `M ${first![0]} ${first![1]} ` + rest.map(([x, y]) => `L ${x} ${y}`).join(' ') + ' Z';
}

/**
 * Legend cells use a fixed viewBox and the same px-per-unit (`--hf-u`) as the
 * complex figures, so each shape is shown at exactly the size it is hidden at.
 */
export function ShapeLegend({ shapes }: Props) {
  return (
    <div className="flex items-start justify-center gap-2 md:gap-4 flex-wrap">
      {shapes.map((shape) => (
        <div key={shape.label} className="flex flex-col items-center gap-1">
          <div className="rounded-lg border border-border bg-bg">
            <svg
              viewBox={LEGEND_VIEWBOX}
              className="block"
              style={{ width: `calc(var(--hf-u) * ${LEGEND_SIZE})`, height: `calc(var(--hf-u) * ${LEGEND_SIZE})` }}
              aria-label={`Shape ${shape.label}`}
            >
              <path
                d={shapeToPath(shape.def.points)}
                stroke="currentColor"
                strokeWidth={STROKE}
                fill="none"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="text-text"
              />
            </svg>
          </div>
          <span className="font-mono text-xs font-semibold text-accent">({shape.label})</span>
        </div>
      ))}
    </div>
  );
}
