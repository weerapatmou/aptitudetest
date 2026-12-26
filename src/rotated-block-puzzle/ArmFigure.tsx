import { memo, useMemo } from 'react';
import type { Cell } from './generate/figure';
import { buildScene, lambert, toneRanks, type Pt } from './generate/render';
import { cross, unit, type Quat, type Vec3 } from './generate/vec';
import { EDGE, HIGHLIGHT_RANK_FILL, RANK_FILL, lambertFill } from './shading';

type Props = {
  cells: readonly Cell[];
  pose: Quat;
  /** Half-size of the square drawing box in cube units (shared per item = one scale). */
  extent: number;
  /**
   * 'bbox' centres the drawing's bounding box (static cards); 'centroid' keeps
   * the figure's centre fixed (moving views, so nothing jitters).
   */
  centre?: 'bbox' | 'centroid';
  /** 'rank' = three fixed tones; 'continuous' = Lambert (moving views). */
  tones?: 'rank' | 'continuous';
  /** Cube indices to tint (the changed arm in the review). */
  highlight?: readonly number[];
  /** View-space normal of a mirror plane to overlay (through the figure centre). */
  mirrorNormal?: Vec3 | null;
  /** View-space rotation axis to overlay (dashed line through the centre). */
  axis?: Vec3 | null;
  className?: string;
  ariaLabel?: string;
};

const MARGIN = 0.3;
const fmt = (n: number) => (Math.round(n * 1000) / 1000).toString();
const path = (pts: readonly Pt[], dx: number, dy: number) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p[0] + dx)} ${fmt(-(p[1] + dy))}`).join('') + 'Z';

/**
 * An arm figure drawn in orthographic projection: painter's order by cube
 * depth, three-tone faces, a heavy outline where the surface turns away from
 * the viewer, thin fold lines, and faint seams between cubes of one face.
 */
export const ArmFigure = memo(function ArmFigure({
  cells,
  pose,
  extent,
  centre = 'bbox',
  tones = 'rank',
  highlight,
  mirrorNormal,
  axis,
  className,
  ariaLabel,
}: Props) {
  const scene = useMemo(() => buildScene(cells, pose), [cells, pose]);
  const ranks = useMemo(() => toneRanks(scene.rot), [scene]);
  const hi = useMemo(() => new Set(highlight ?? []), [highlight]);
  const dx = centre === 'bbox' ? -(scene.minX + scene.maxX) / 2 : 0;
  const dy = centre === 'bbox' ? -(scene.minY + scene.maxY) / 2 : 0;
  const E = extent + MARGIN;

  const fillOf = (normal: Vec3, viewNormal: Vec3, lit: boolean) => {
    if (tones === 'continuous') return lambertFill(lambert(viewNormal), lit);
    const axisIdx = normal[0] !== 0 ? 0 : normal[1] !== 0 ? 1 : 2;
    const r = ranks[axisIdx]!;
    return lit ? HIGHLIGHT_RANK_FILL[r]! : RANK_FILL[r]!;
  };

  let plane: string | null = null;
  if (mirrorNormal) {
    const n = unit(mirrorNormal);
    const helper: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = unit(cross(n, helper));
    const w = unit(cross(n, u));
    const R = extent * 0.92;
    const corners: Pt[] = [
      [R * (u[0] + w[0]), R * (u[1] + w[1])],
      [R * (u[0] - w[0]), R * (u[1] - w[1])],
      [R * (-u[0] - w[0]), R * (-u[1] - w[1])],
      [R * (-u[0] + w[0]), R * (-u[1] + w[1])],
    ];
    // The plane passes through the figure's centroid (view origin).
    plane = path(corners, dx, dy);
  }

  return (
    <svg
      viewBox={`${fmt(-E)} ${fmt(-E)} ${fmt(2 * E)} ${fmt(2 * E)}`}
      className={className}
      role="img"
      aria-label={ariaLabel}
      preserveAspectRatio="xMidYMid meet"
    >
      {axis && <AxisLine axis={axis} len={E * 0.98} dx={dx} dy={dy} />}
      {scene.cubes.map((cb) => {
        const lit = hi.has(cb.cube);
        return (
          <g key={cb.cube}>
            {cb.faces.map((f, i) => (
              <path key={i} d={path(f.pts, dx, dy)} fill={fillOf(f.normal, f.viewNormal, lit)} stroke="none" />
            ))}
            {cb.faces.map((f, i) =>
              f.edges.map((e, j) => (
                <line
                  key={`${i}-${j}`}
                  x1={fmt(e.a[0] + dx)}
                  y1={fmt(-(e.a[1] + dy))}
                  x2={fmt(e.b[0] + dx)}
                  y2={fmt(-(e.b[1] + dy))}
                  stroke={EDGE}
                  strokeWidth={e.kind === 'silhouette' ? 2.6 : e.kind === 'crease' ? 1.15 : 0.8}
                  strokeOpacity={e.kind === 'seam' ? 0.3 : e.kind === 'crease' ? 0.8 : 1}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              )),
            )}
          </g>
        );
      })}
      {plane && (
        <path
          d={plane}
          fill="var(--color-accent, #2b7bd8)"
          fillOpacity={0.16}
          stroke="var(--color-accent, #2b7bd8)"
          strokeWidth={1.6}
          strokeDasharray="5 4"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
});

function AxisLine({ axis, len, dx, dy }: { axis: Vec3; len: number; dx: number; dy: number }) {
  const a = unit(axis);
  const planar = Math.hypot(a[0], a[1]);
  const common = {
    stroke: 'var(--color-accent, #2b7bd8)',
    strokeWidth: 1.6,
    vectorEffect: 'non-scaling-stroke' as const,
  };
  if (planar < 0.25) {
    // Axis points (almost) at the viewer: a dot in a ring.
    return (
      <g>
        <circle cx={dx} cy={-dy} r={len * 0.06} fill="none" {...common} />
        <circle cx={dx} cy={-dy} r={len * 0.02} fill="var(--color-accent, #2b7bd8)" />
      </g>
    );
  }
  const x = (a[0] / planar) * len;
  const y = (a[1] / planar) * len;
  return (
    <line
      x1={fmt(-x + dx)}
      y1={fmt(y - dy)}
      x2={fmt(x + dx)}
      y2={fmt(-y - dy)}
      strokeDasharray="6 5"
      strokeLinecap="round"
      {...common}
    />
  );
}
