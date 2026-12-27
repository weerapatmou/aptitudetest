import { POSITIONS, POS_NORMAL, faceCorners, pkey, type Face, type P3, type View } from '../generate/cube';
import { cubeBounds, project, type Pt } from './camera';
import { EDGE, FACE_FILL, HILITE, Ink, WRONG } from './Ink';

/** Nominal px per cube unit (the cube spans 2 units). The SVG scales to its box. */
export const CUBE_K = 40;
export const CUBE_PAD = 6;

const B = cubeBounds();
export const CUBE_VIEWBOX = {
  w: (B.maxX - B.minX) * CUBE_K + 2 * CUBE_PAD,
  h: (B.maxY - B.minY) * CUBE_K + 2 * CUBE_PAD,
};

export const toCubePx = (p: P3 | readonly number[]): Pt => {
  const [x, y] = project(p);
  return [(x - B.minX) * CUBE_K + CUBE_PAD, (y - B.minY) * CUBE_K + CUBE_PAD];
};

/** Index of the corner the pattern is drawn from, in faceCorners order. */
export function anchorOnFace(f: Face): number {
  const cs = faceCorners(f.n).map(pkey);
  if (!f.feat.length) return 0;
  const i = cs.indexOf(pkey(f.feat[0]!));
  if (f.pattern === 'stripes') {
    // Stripes run from the anchor toward the NEXT corner.
    const j = cs.indexOf(pkey(f.feat[1]!));
    return (i + 1) % 4 === j ? i : j;
  }
  return i;
}

const pts = (ps: Pt[]) => ps.map((p) => p.map((x) => x.toFixed(2)).join(',')).join(' ');

/**
 * A cube showing its top, front and right faces. Optional review marks: the
 * deciding edge (orange) and the face that carries the fault (red outline).
 */
export function CubeDrawing({
  view,
  edge,
  faultPos,
  title,
  className,
}: {
  view: View;
  edge?: [P3, P3] | null;
  faultPos?: number[] | null;
  title?: string;
  className?: string;
}) {
  const stroke = 2.2;
  return (
    <svg
      viewBox={`0 0 ${CUBE_VIEWBOX.w.toFixed(1)} ${CUBE_VIEWBOX.h.toFixed(1)}`}
      className={className}
      role="img"
      aria-label={title}
    >
      {POSITIONS.map((pos, i) => {
        const f = view[i]!;
        const corners = faceCorners(POS_NORMAL[pos]).map(toCubePx);
        return (
          <g key={pos} data-face={pos}>
            <polygon points={pts(corners)} fill={FACE_FILL[pos]} />
            <Ink corners={corners} anchor={anchorOnFace(f)} pattern={f.pattern} stroke={stroke} />
          </g>
        );
      })}
      {POSITIONS.map((pos) => (
        <polygon
          key={`e-${pos}`}
          points={pts(faceCorners(POS_NORMAL[pos]).map(toCubePx))}
          fill="none"
          stroke={EDGE}
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      ))}
      {faultPos?.map((i) => (
        <polygon
          key={`fault-${i}`}
          points={pts(insetCorners(faceCorners(POS_NORMAL[POSITIONS[i]!]).map(toCubePx), 3))}
          fill="none"
          stroke={WRONG}
          strokeWidth={2.4}
          strokeDasharray="5 3"
          data-fault-face={POSITIONS[i]}
        />
      ))}
      {edge && (
        <line
          x1={toCubePx(edge[0])[0]}
          y1={toCubePx(edge[0])[1]}
          x2={toCubePx(edge[1])[0]}
          y2={toCubePx(edge[1])[1]}
          stroke={HILITE}
          strokeWidth={5}
          strokeLinecap="round"
          opacity={0.9}
          data-decider-edge
        />
      )}
    </svg>
  );
}

/** Shrink a convex polygon toward its centroid by `d` px (for outlines inside a face). */
export function insetCorners(cs: Pt[], d: number): Pt[] {
  const cx = cs.reduce((s, p) => s + p[0], 0) / cs.length;
  const cy = cs.reduce((s, p) => s + p[1], 0) / cs.length;
  return cs.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const l = Math.hypot(dx, dy) || 1;
    return [x - (dx / l) * d, y - (dy / l) * d] as Pt;
  });
}
