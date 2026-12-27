import type { V3 } from '@/net-folding/geom/vec';
import { collinearOverlap, type P2 } from '../geom/poly';
import { netBounds } from '../geom/net';
import type { Net } from '../types';
import { DesignInk, EDGE, FACE, HILITE, pts } from './ink';

/** Nominal px per unit (viewBox units); the SVG scales to its box. */
export const NET_K = 64;
const PAD = 8;

export const netViewBox = (net: Net) => {
  const b = netBounds(net);
  return { w: (b.maxX - b.minX) * NET_K + 2 * PAD, h: (b.maxY - b.minY) * NET_K + 2 * PAD, b };
};

/**
 * The flat net, seen from outside: white faces with their designs, cut
 * edges solid and thick, fold lines dashed. Net y points up in the model, so
 * it is flipped for SVG.
 */
export function NetDrawing({
  net,
  highlight,
  className,
  title = 'รูปคลี่',
}: {
  net: Net;
  /** Solid face ids to outline (review). */
  highlight?: number[] | null;
  className?: string;
  title?: string;
}) {
  const { w, h, b } = netViewBox(net);
  const to = (v: V3): P2 => [(v[0] - b.minX) * NET_K + PAD, (b.maxY - v[1]) * NET_K + PAD];
  const hinges: [P2, P2][] = net.faces.filter((f) => f.hinge).map((f) => [to(f.hinge![0]), to(f.hinge![1])]);
  const isHinge = (a: P2, c: P2) => hinges.some(([p, q]) => collinearOverlap(a, c, p, q, 0.5) > 1);
  const hl = new Set(highlight ?? []);
  return (
    <svg viewBox={`0 0 ${w.toFixed(1)} ${h.toFixed(1)}`} className={className} role="img" aria-label={title}>
      {net.faces.map((f, i) => (
        <g key={i} data-net-face={f.faceId}>
          <polygon points={pts(f.poly.map(to))} fill={FACE} />
          <DesignInk kind={f.kind} geo={f.geo} to={to} stroke={6} />
        </g>
      ))}
      {hinges.map(([p, q], i) => (
        <line
          key={`h${i}`}
          x1={p[0]}
          y1={p[1]}
          x2={q[0]}
          y2={q[1]}
          stroke={EDGE}
          strokeWidth={2}
          strokeDasharray="7 4"
          data-fold
        />
      ))}
      {net.faces.flatMap((f, i) => {
        const ps = f.poly.map(to);
        return ps.map((a, j) => {
          const c = ps[(j + 1) % ps.length]!;
          if (isHinge(a, c)) return null;
          return (
            <line key={`c${i}-${j}`} x1={a[0]} y1={a[1]} x2={c[0]} y2={c[1]} stroke={EDGE} strokeWidth={2.8} strokeLinecap="round" data-cut />
          );
        });
      })}
      {net.faces
        .filter((f) => hl.has(f.faceId))
        .map((f) => (
          <polygon
            key={`hl${f.faceId}`}
            points={pts(f.poly.map(to))}
            fill={HILITE}
            fillOpacity={0.05}
            stroke={HILITE}
            strokeWidth={3.5}
            strokeDasharray="8 4"
            strokeLinejoin="round"
            data-hl-net={f.faceId}
          />
        ))}
    </svg>
  );
}
