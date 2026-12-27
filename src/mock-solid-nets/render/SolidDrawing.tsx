import { useMemo } from 'react';
import type { V3 } from '@/net-folding/geom/vec';
import type { P2 } from '../geom/poly';
import { facing, painterOrder, project, screenBounds } from '../geom/view';
import type { DSolid } from '../types';
import { DesignInk, EDGE, WRONG, faceTone, pts } from './ink';

/** Nominal px per unit (viewBox units). */
export const SOLID_K = 60;

/**
 * A decorated solid in its drawing pose, from the fixed 3/4 camera. Faces
 * are painted in painter's order (correct for the non-convex solids too —
 * checked against ray casting in the tests). `extent` (units) is shared by
 * every option of an item, so all are drawn at one scale.
 */
export function SolidDrawing({
  solid,
  extent,
  marks,
  title,
  className,
}: {
  solid: DSolid;
  extent: number;
  /** Face ids to outline in red (review). */
  marks?: number[] | null;
  title?: string;
  className?: string;
}) {
  const { order, b } = useMemo(() => {
    const vs = solid.faces.map((f) => f.verts);
    return { order: painterOrder(vs), b: screenBounds(vs) };
  }, [solid]);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const S = extent * SOLID_K;
  const to = (v: V3): P2 => {
    const [x, y] = project(v);
    return [(x - cx) * SOLID_K + S / 2, (y - cy) * SOLID_K + S / 2];
  };
  const mk = new Set(marks ?? []);
  return (
    <svg viewBox={`0 0 ${S.toFixed(1)} ${S.toFixed(1)}`} className={className} role="img" aria-label={title}>
      {order.map((i) => {
        const f = solid.faces[i]!;
        const P = f.verts.map(to);
        return (
          <g key={i} data-face={f.id}>
            <polygon points={pts(P)} fill={faceTone(facing(f.verts))} />
            <DesignInk kind={f.kind} geo={f.geo} to={to} stroke={4.2} />
            <polygon points={pts(P)} fill="none" stroke={EDGE} strokeWidth={2} strokeLinejoin="round" />
          </g>
        );
      })}
      {order
        .filter((i) => mk.has(solid.faces[i]!.id))
        .map((i) => (
          <polygon
            key={`m${i}`}
            points={pts(solid.faces[i]!.verts.map(to))}
            fill="none"
            stroke={WRONG}
            strokeWidth={3.4}
            strokeDasharray="7 4"
            strokeLinejoin="round"
            data-mark={solid.faces[i]!.id}
          />
        ))}
    </svg>
  );
}
