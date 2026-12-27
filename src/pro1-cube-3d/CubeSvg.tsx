import { useMemo } from 'react';
import { glyphPath } from './glyphs';
import { BOX_HALF, EDGE, INK, drawFaces, lambertTone, toneOf, type Camera, type WorldFace } from './render';

/**
 * One cube as SVG. Every cube in the module uses the same box (BOX_HALF), so
 * cubes drawn at the same CSS width share one scale. `marks` outlines faces
 * (by key) on top of everything; `axis` draws a dashed rotation axis.
 */
export function CubeSvg({
  faces,
  cam,
  continuous = false,
  marks,
  markColor = 'var(--color-accent-warm)',
  axis,
  className,
  label,
}: {
  faces: WorldFace[];
  cam: Camera;
  continuous?: boolean;
  marks?: string[];
  markColor?: string;
  /** World direction of a rotation axis to draw through the centre. */
  axis?: [number, number, number] | null;
  className?: string;
  label: string;
}) {
  const drawn = useMemo(() => drawFaces(faces, cam), [faces, cam]);
  const h = BOX_HALF;
  let axisLine = null;
  if (axis) {
    const ax = axis[0] * cam.R[0] + axis[1] * cam.R[1] + axis[2] * cam.R[2];
    const ay = -(axis[0] * cam.U[0] + axis[1] * cam.U[1] + axis[2] * cam.U[2]);
    const len = Math.hypot(ax, ay);
    if (len > 0.15) {
      const k = (h * 0.98) / len;
      axisLine = (
        <line
          x1={-ax * k}
          y1={-ay * k}
          x2={ax * k}
          y2={ay * k}
          stroke="var(--color-accent)"
          strokeWidth={2.5}
          strokeDasharray="7 6"
          strokeLinecap="round"
        />
      );
    } else {
      axisLine = <circle r={6} fill="var(--color-accent)" />;
    }
  }
  return (
    <svg viewBox={`${-h} ${-h} ${2 * h} ${2 * h}`} className={className} role="img" aria-label={label}>
      {drawn.map((f) => (
        <g key={f.key}>
          <polygon
            points={f.pts.map((p) => p.join(',')).join(' ')}
            fill={continuous ? lambertTone(f.lambert) : toneOf(f, drawn)}
            stroke={EDGE}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {f.glyph >= 0 && (
            <path d={glyphPath(f.glyph)} transform={`matrix(${f.matrix.join(' ')})`} fill={INK} fillRule="evenodd" />
          )}
        </g>
      ))}
      {marks?.map((k) => {
        const f = drawn.find((d) => d.key === k);
        return f ? (
          <polygon
            key={`m-${k}`}
            data-mark={k}
            points={f.pts.map((p) => p.join(',')).join(' ')}
            fill="none"
            stroke={markColor}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        ) : null;
      })}
      {axisLine}
    </svg>
  );
}
