import type { ShapeDef } from './types';
import { LABELS } from './types';
import { LEGEND_UNITS } from './generate/shapes';
import { STROKE, polyPoints } from './FigureSvg';

/** One legend shape, centred in a LEGEND_UNITS box at the figures' scale. */
export function LegendShape({ shape, units = LEGEND_UNITS }: { shape: ShapeDef; units?: number }) {
  const ox = (units - shape.w) / 2;
  const oy = (units - shape.h) / 2;
  return (
    <svg
      viewBox={`0 0 ${units} ${units}`}
      className="block"
      style={{ width: `calc(var(--hf-u) * ${units})`, height: `calc(var(--hf-u) * ${units})` }}
      role="img"
      aria-label={`Shape ${shape.id}`}
    >
      <polygon
        points={polyPoints(shape.pts.map((p) => [p[0] + ox, p[1] + oy] as const))}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinejoin="round"
        className="text-text"
      />
    </svg>
  );
}

/**
 * The five simple shapes. Cells use the same px per unit (--hf-u) as the
 * figures, so each shape is shown at exactly the size it is hidden at.
 */
export function ShapeLegend({ legend, highlight = null }: { legend: readonly ShapeDef[]; highlight?: number | null }) {
  return (
    <div className="flex items-start justify-center gap-1.5 sm:gap-3 md:gap-4">
      {legend.map((shape, i) => (
        <div key={shape.id} className="flex flex-col items-center gap-0.5">
          <div
            className={
              'rounded-lg border bg-bg p-px ' + (highlight === i ? 'border-accent' : 'border-border')
            }
          >
            <LegendShape shape={shape} units={4.3} />
          </div>
          <span className="font-mono text-xs font-semibold text-accent">{LABELS[i]}</span>
        </div>
      ))}
    </div>
  );
}
