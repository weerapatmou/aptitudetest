import type { ReferenceShape } from './types';
import { polygonPath } from './Piece';
import { bounds } from './generate/congruence';

type Props = {
  reference: ReferenceShape;
  /**
   * Rendered px per unit — pass the options' scale so the reference is drawn
   * at exactly the same size as the pieces. Without it the figure fills its box.
   */
  pxPerUnit?: number;
  className?: string;
  ariaLabel?: string;
};

const PAD = 6;

export function referenceBox(reference: ReferenceShape) {
  const b = bounds(reference.polygon);
  return { x: b.minX - PAD, y: b.minY - PAD, w: b.maxX - b.minX + 2 * PAD, h: b.maxY - b.minY + 2 * PAD };
}

export function ReferenceFigure({ reference, pxPerUnit, className, ariaLabel }: Props) {
  const box = referenceBox(reference);
  const sized = pxPerUnit !== undefined && pxPerUnit > 0;
  return (
    <svg
      viewBox={`${box.x.toFixed(2)} ${box.y.toFixed(2)} ${box.w.toFixed(2)} ${box.h.toFixed(2)}`}
      className={sized ? undefined : className}
      width={sized ? box.w * pxPerUnit : undefined}
      height={sized ? box.h * pxPerUnit : undefined}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={polygonPath(reference.polygon)} fill="currentColor" />
    </svg>
  );
}
