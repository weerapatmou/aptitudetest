import type { Figure as FigureT, Transform } from './types';
import { OuterShape } from './OuterShape';
import { ShapePrimitive } from './ShapePrimitive';
import { footprintRadius } from './generate/primitives';

type Props = {
  figure: FigureT;
  transform?: Transform;
  /** Size of the rendered SVG in CSS pixels. Default is the natural viewBox size. */
  size?: number;
  /** Half-size of the square viewBox (shared by the original and all options). */
  viewBoxHalf?: number;
  className?: string;
  ariaLabel?: string;
  /** Indices of internal elements to ring (review: "this is what changed"). */
  highlight?: number[];
};

/**
 * Fill patterns. The period is 7 units (≈ 5–10 px on screen) so hatched and
 * dotted fills read as clearly different textures rather than the same grey.
 */
export function FigurePatternsDefs() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <pattern
          id="hatch-pattern"
          patternUnits="userSpaceOnUse"
          width={7}
          height={7}
          patternTransform="rotate(45)"
        >
          <line x1={0} y1={0} x2={0} y2={7} stroke="currentColor" strokeWidth={2.6} />
        </pattern>
        <pattern id="dot-pattern" patternUnits="userSpaceOnUse" width={7} height={7}>
          <circle cx={3.5} cy={3.5} r={1.9} fill="currentColor" />
        </pattern>
      </defs>
    </svg>
  );
}

export function FigureBody({ figure, highlight }: { figure: FigureT; highlight?: number[] }) {
  return (
    <>
      <OuterShape shape={figure.outer} />
      {figure.internals.map((el, i) => (
        <g
          key={i}
          transform={`translate(${el.center.x.toFixed(2)},${el.center.y.toFixed(2)}) rotate(${(-el.rotation).toFixed(2)})`}
        >
          <ShapePrimitive kind={el.kind} size={el.size} filled={el.filled} fillStyle={el.fillStyle} />
        </g>
      ))}
      {highlight?.map((i) => {
        const el = figure.internals[i];
        if (!el) return null;
        return (
          <circle
            key={`hl-${i}`}
            cx={el.center.x}
            cy={el.center.y}
            r={footprintRadius(el.kind, el.size) + 4}
            fill="none"
            stroke="var(--wrong)"
            strokeWidth={2.2}
            strokeDasharray="5 3"
            vectorEffect="non-scaling-stroke"
            data-testid="changed-ring"
          />
        );
      })}
    </>
  );
}

export function Figure({
  figure,
  transform = { rotate: 0, flipX: false },
  size,
  viewBoxHalf = 100,
  className,
  ariaLabel,
  highlight,
}: Props) {
  // SVG rotate() is clockwise-positive; our convention is CCW-positive — negate.
  const rotateAttr = -transform.rotate;
  const scaleX = transform.flipX ? -1 : 1;
  const innerTransform = `scale(${scaleX},1) rotate(${rotateAttr})`;

  return (
    <svg
      viewBox={`-${viewBoxHalf} -${viewBoxHalf} ${viewBoxHalf * 2} ${viewBoxHalf * 2}`}
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <g transform={innerTransform}>
        <FigureBody figure={figure} highlight={highlight} />
      </g>
    </svg>
  );
}
