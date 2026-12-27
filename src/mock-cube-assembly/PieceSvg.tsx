import { useMemo } from 'react';
import type { Piece } from './poly';
import { staticDrawing } from './drawing';
import { MARK } from './render';

/**
 * One piece as a static drawing. Every static drawing uses the same box
 * (BOX_HALF), so drawings at the same CSS width share one scale.
 */
export function PieceSvg({
  piece,
  rot,
  view,
  marks,
  className,
  label,
}: {
  piece: Piece;
  rot: number;
  view: number;
  marks?: readonly number[];
  className?: string;
  label: string;
}) {
  const d = useMemo(() => staticDrawing(piece, rot, view, marks), [piece, rot, view, marks]);
  return (
    <svg viewBox={d.viewBox} className={className} role="img" aria-label={label}>
      {d.polys.map((p) => (
        <polygon key={p.key} points={p.pts} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
      ))}
      {d.dots.map((t) => (
        <circle key={t.key} data-mark cx={t.x} cy={t.y} r={13} fill={MARK} stroke="#fff" strokeWidth={4} />
      ))}
    </svg>
  );
}
