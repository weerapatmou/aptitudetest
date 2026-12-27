import type { ReactNode } from 'react';
import type { Change, Mark, Shape } from './generate/poly';
import type { Display } from './model';
import { INK, MARK_SIZE, displayTransform, outlinePath } from './draw';

type Props = {
  shape: Shape;
  display: Display;
  /** Half-size of the drawing box in cell units (one scale per item). */
  extent: number;
  /** Review: the changed cell / landmark (orange = now, dashed = where it should be). */
  change?: Change | null;
  /** Review: mirror axis in the drawn frame (degrees), shown as a dashed line. */
  axis?: number | null;
  /** Review: loop a flip across the axis (the option becomes the base shape turned). */
  flip?: boolean;
  /** Extra drawing in the same y-up, centred frame (e.g. a ghost outline). */
  under?: ReactNode;
  className?: string;
  ariaLabel?: string;
};

const FLIP_DUR = '4.8s';

/** A polyomino figure with its landmarks, drawn turned (and maybe mirrored) about its centroid. */
export function PolyFigure({ shape, display, extent, change, axis = null, flip = false, under, className, ariaLabel }: Props) {
  const E = extent;
  const body = (
    <g transform={displayTransform(shape, display)}>
      <FigureBody shape={shape} change={change ?? null} />
    </g>
  );
  return (
    <svg viewBox={`${-E} ${-E} ${2 * E} ${2 * E}`} className={className} role="img" aria-label={ariaLabel}>
      <g transform="scale(1 -1)">
        {under}
        {axis !== null && flip ? (
          <g transform={`rotate(${axis.toFixed(3)})`}>
            <g>
              <animateTransform
                attributeName="transform"
                type="scale"
                values="1 1;1 1;1 -1;1 -1;1 1"
                keyTimes="0;0.3;0.45;0.85;1"
                dur={FLIP_DUR}
                repeatCount="indefinite"
              />
              <g transform={`rotate(${(-axis).toFixed(3)})`}>{body}</g>
            </g>
          </g>
        ) : (
          body
        )}
        {axis !== null && <AxisLine angle={axis} length={E * 0.96} />}
      </g>
    </svg>
  );
}

export function FigureBody({ shape, change, outlineOnly = false }: { shape: Shape; change: Change | null; outlineOnly?: boolean }) {
  return (
    <>
      {!outlineOnly &&
        shape.cells.map(([x, y]) => (
          <rect
            key={`${x},${y}`}
            x={x}
            y={y}
            width={1}
            height={1}
            fill={INK.fill}
            stroke={INK.grid}
            strokeWidth={0.75}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      {change?.type === 'cell' && (
        <g data-review="change">
          <rect
            x={change.to[0]}
            y={change.to[1]}
            width={1}
            height={1}
            fill={INK.change}
            fillOpacity={0.45}
          />
          <rect
            x={change.from[0] + 0.06}
            y={change.from[1] + 0.06}
            width={0.88}
            height={0.88}
            fill="none"
            stroke={INK.change}
            strokeWidth={2}
            strokeDasharray="4 3"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
      <path
        d={outlinePath(shape.cells)}
        fill="none"
        stroke={INK.edge}
        strokeWidth={outlineOnly ? 1.75 : 2.25}
        strokeDasharray={outlineOnly ? '5 4' : undefined}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      {!outlineOnly && shape.marks.map((m) => <MarkGlyph key={`${m.kind}`} mark={m} />)}
      {change?.type === 'mark' && (
        <g data-review="change" fill="none" stroke={INK.change} strokeWidth={2.25} vectorEffect="non-scaling-stroke">
          <circle cx={change.to[0] + 0.5} cy={change.to[1] + 0.5} r={0.4} vectorEffect="non-scaling-stroke" />
          <circle
            cx={change.from[0] + 0.5}
            cy={change.from[1] + 0.5}
            r={0.36}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
    </>
  );
}

export function MarkGlyph({ mark }: { mark: Mark }) {
  const x = mark.cell[0] + 0.5;
  const y = mark.cell[1] + 0.5;
  if (mark.kind === 'dot') return <circle cx={x} cy={y} r={MARK_SIZE.dot} fill={INK.mark} />;
  if (mark.kind === 'ring')
    return (
      <circle
        cx={x}
        cy={y}
        r={MARK_SIZE.ring}
        fill={INK.markHollow}
        stroke={INK.mark}
        strokeWidth={2}
        vectorEffect="non-scaling-stroke"
      />
    );
  const h = MARK_SIZE.square / 2;
  return <rect x={x - h} y={y - h} width={MARK_SIZE.square} height={MARK_SIZE.square} fill={INK.mark} />;
}

function AxisLine({ angle, length }: { angle: number; length: number }) {
  const r = (angle * Math.PI) / 180;
  const dx = Math.cos(r) * length;
  const dy = Math.sin(r) * length;
  return (
    <line
      data-review="axis"
      x1={-dx}
      y1={-dy}
      x2={dx}
      y2={dy}
      stroke={INK.axis}
      strokeWidth={2}
      strokeDasharray="6 4"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}
