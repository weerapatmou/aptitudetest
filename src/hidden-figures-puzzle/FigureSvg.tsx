import { motion } from 'framer-motion';
import type { HiddenItem, ShapeDef } from './types';
import { segEnds, translatePts, type P } from './generate/lattice';

/** Stroke width in figure units (≈1.8 px at 14 px/unit). */
export const STROKE = 0.13;
/** Margin around the frame, figure units. */
const PAD = 0.35;

export const polyPoints = (pts: readonly P[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');

/**
 * One complex figure, drawn at --hf-u px per lattice unit (the legend uses the
 * same scale, so the hidden shape is exactly the legend's size on screen).
 *
 * Review overlays:
 *  - `showAnswer`: the other lines fade and the hidden shape is traced in orange;
 *  - `focus` (a wrong legend shape): its closest placement, drawn edges solid
 *    red and the missing edge(s) dashed.
 */
export function FigureSvg({
  item,
  legend,
  showAnswer = false,
  focus = null,
  reduced = false,
  label,
}: {
  item: HiddenItem;
  legend: readonly ShapeDef[];
  showAnswer?: boolean;
  focus?: number | null;
  reduced?: boolean;
  label: string;
}) {
  const n = item.size;
  const answer = legend[item.answerIndex]!;
  const answerPts = translatePts(answer.pts, item.answerAt);
  const wrong = focus !== null && focus !== item.answerIndex ? focus : null;
  const near = wrong !== null ? item.near[wrong]! : null;
  const nearShape = wrong !== null ? legend[wrong]! : null;
  return (
    <svg
      viewBox={`${-PAD} ${-PAD} ${n + 2 * PAD} ${n + 2 * PAD}`}
      className="block"
      style={{ width: `calc(var(--hf-u) * ${n + 2 * PAD})`, height: `calc(var(--hf-u) * ${n + 2 * PAD})` }}
      role="img"
      aria-label={label}
    >
      <g
        className="text-text"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        style={{ opacity: showAnswer ? 0.38 : 1, transition: 'opacity 400ms' }}
      >
        {item.segments.map((s, i) => {
          const [a, b] = segEnds(s);
          return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
        })}
      </g>
      {showAnswer && (
        <g data-review>
          <polygon points={polyPoints(answerPts)} fill="var(--color-accent-warm)" fillOpacity={0.14} stroke="none" />
          <motion.polygon
            points={polyPoints(answerPts)}
            fill="none"
            stroke="var(--color-accent-warm)"
            strokeWidth={STROKE * 2.2}
            strokeLinejoin="round"
            initial={reduced ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
          />
        </g>
      )}
      {near && nearShape && (
        <g data-review fill="none" stroke="var(--color-wrong)" strokeLinecap="round">
          {nearShape.edges.map((e, i) => {
            const pts = translatePts(nearShape.pts, near.t);
            const a = pts[e.from]!;
            const b = pts[(e.from + 1) % pts.length]!;
            const drawn = near.covered[i];
            return (
              <line
                key={i}
                data-missing={drawn ? undefined : true}
                x1={a[0]}
                y1={a[1]}
                x2={b[0]}
                y2={b[1]}
                strokeWidth={drawn ? STROKE * 1.4 : STROKE * 2}
                strokeDasharray={drawn ? undefined : '0.28 0.22'}
                opacity={drawn ? 0.8 : 1}
              />
            );
          })}
        </g>
      )}
    </svg>
  );
}
