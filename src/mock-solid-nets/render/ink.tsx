// Greys only, like the booklet: white faces, dark-grey designs, light-grey
// shading, black edges. Review marks are the only colour.

import type { DesignGeo, DesignKind } from '../types';
import type { P2 } from '../geom/poly';
import type { V3 } from '@/net-folding/geom/vec';

export const EDGE = '#141414';
export const DARK = '#4a4a4a';
export const LIGHT = '#bdbdbd';
export const FACE = '#ffffff';
export const BACK = '#d4d4d4';
export const HILITE = '#ea580c';
export const WRONG = '#dc2626';
export const RIGHT = '#16a34a';

/** A face tone that hints at depth without reading as shading: 100% → 93% white. */
export const faceTone = (facing: number) => `hsl(0 0% ${(93 + 7 * Math.max(0, Math.min(1, facing))).toFixed(1)}%)`;

export const pts = (ps: P2[]) => ps.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(' ');

/** A design drawn through a 3D → screen map. `stroke` is the line width (px). */
export function DesignInk({
  kind,
  geo,
  to,
  stroke,
}: {
  kind: DesignKind;
  geo: DesignGeo;
  to: (v: V3) => P2;
  stroke: number;
}) {
  const fill = kind === 'light' ? LIGHT : DARK;
  return (
    <g data-design={kind}>
      {geo.fills.map((f, i) => (
        <polygon key={`f${i}`} points={pts(f.map(to))} fill={fill} stroke={fill} strokeWidth={0.6} strokeLinejoin="round" />
      ))}
      {geo.lines.map(([a, b], i) => {
        const [p, q] = [to(a), to(b)];
        // A design line is a dark-grey bar, so it never reads as an edge or a cut.
        return <line key={`l${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={DARK} strokeWidth={stroke} strokeLinecap="butt" />;
      })}
    </g>
  );
}

/** Shrink a polygon toward its vertex mean by d px (outlines drawn inside a face). */
export function inset(ps: P2[], d: number): P2[] {
  const cx = ps.reduce((s, p) => s + p[0], 0) / ps.length;
  const cy = ps.reduce((s, p) => s + p[1], 0) / ps.length;
  return ps.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const l = Math.hypot(dx, dy) || 1;
    return [x - (dx / l) * d, y - (dy / l) * d] as P2;
  });
}
