import type { FillStyle, InternalElement, InternalElementKind } from './types';
import { primitiveOutline } from './generate/primitives';

type Props = {
  kind: InternalElementKind;
  size: number;
  filled: boolean;
  fillStyle?: FillStyle;
};

const STROKE = 2.75;

function fillFor(filled: boolean, fillStyle?: FillStyle): string {
  if (!filled) return 'none';
  if (!fillStyle || fillStyle === 'solid') return 'currentColor';
  if (fillStyle === 'hatched') return 'url(#hatch-pattern)';
  if (fillStyle === 'dotted') return 'url(#dot-pattern)';
  return 'none';
}

/**
 * Draws one internal element in its local frame. The geometry comes from
 * `primitiveOutline`, the same points the generator uses for its clearance and
 * visibility checks.
 */
export function ShapePrimitive({ kind, size, filled, fillStyle }: Props) {
  const fill = fillFor(filled, fillStyle);
  const common = {
    fill,
    stroke: 'currentColor',
    strokeWidth: STROKE,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
    vectorEffect: 'non-scaling-stroke' as const,
  };

  if (kind === 'circle') return <circle cx={0} cy={0} r={size / 2} {...common} />;

  const points = primitiveOutline(kind, size)
    .map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`)
    .join(' ');
  return <polygon points={points} {...common} />;
}

export type ShapePrimitiveProps = Props;
export type { InternalElement };
