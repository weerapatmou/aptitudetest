import type { Command, Glyph, Placement } from './types';
import { FACE_FILL } from './palette';
import {
  commandArrow,
  CUBE_FACES,
  GLYPH_STROKES,
  HIDDEN_EDGES,
  hiddenMarkMapper,
  markMapper,
  polygonPath,
  project,
  VIEWBOX,
  type Pt,
} from './generate/iso';

type Props = {
  placement: Placement;
  /** Which glyph to draw for the mark (defaults to the asymmetric arrow-cross). */
  glyph?: Glyph;
  viewBox?: string;
  className?: string;
  ariaLabel?: string;
  /** Mark colour — accent by default; a muted tone for legend/replay frames. */
  markColor?: string;
  /** Draw the tip/turn direction of this command above the cube (legend). */
  arrow?: Command;
  /** When the mark is on a hidden face, draw it faintly as if seen through the cube. */
  showHidden?: boolean;
};

/** A single isometric cube with an optional oriented mark on a visible face. */
export function CubeFigure({
  placement,
  glyph = 'arrow-cross',
  viewBox = VIEWBOX,
  className,
  ariaLabel,
  markColor = 'var(--accent)',
  arrow,
  showHidden = false,
}: Props) {
  const mark = placement.face ? buildMark(glyph, placement.face, placement.angle) : null;
  const ghost =
    showHidden && !placement.face && placement.hidden && placement.hiddenUp
      ? GLYPH_STROKES[glyph].map((stroke) => {
          const map = hiddenMarkMapper(placement.hidden!, placement.hiddenUp!);
          return stroke.map(([gx, gy]) => map(gx, gy));
        })
      : null;
  const arrowPath = arrow ? commandArrow(arrow) : null;
  // Vertical axis tick, like the worksheet's dashed centre line.
  const axisTop = project(0.5, 0.5, 1);

  return (
    <svg
      viewBox={viewBox}
      className={className}
      role="img"
      aria-label={ariaLabel ?? 'Cube with mark'}
    >
      {/* hidden back edges */}
      {HIDDEN_EDGES.map(([a, b], i) => (
        <line
          key={`h${i}`}
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke="var(--border, #3a3f4b)"
          strokeWidth={1}
          strokeDasharray="3 3"
          opacity={0.7}
        />
      ))}

      {/* dashed vertical axis */}
      {!arrowPath && <line
        x1={axisTop.x}
        y1={axisTop.y}
        x2={axisTop.x}
        y2={axisTop.y - 12}
        stroke="var(--border, #3a3f4b)"
        strokeWidth={1}
        strokeDasharray="3 3"
        opacity={0.7}
      />}

      {/* three visible faces */}
      {(['left', 'right', 'top'] as const).map((face) => (
        <path
          key={face}
          d={polygonPath(CUBE_FACES[face])}
          fill={FACE_FILL[face]}
          fillOpacity={ghost ? 0.55 : 1}
          stroke="var(--text, #0b1b3f)"
          strokeWidth={1.4}
          strokeLinejoin="round"
        />
      ))}

      {/* mark on a hidden face, drawn dashed over the (then translucent) faces, as if seen through the cube — replay only */}
      {ghost && (
        <g stroke={markColor} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="2.6 1.8" opacity={0.85}>
          {ghost.map((stroke, i) => (
            <polyline key={i} points={stroke.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
          ))}
        </g>
      )}

      {/* the mark */}
      {mark && (
        <g stroke={markColor} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" fill="none">
          {mark.map((stroke, i) => (
            <polyline key={i} points={stroke.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
          ))}
        </g>
      )}
      {/* command direction */}
      {arrowPath && (
        <g stroke="var(--accent-warm, #ea580c)" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline points={arrowPath.line.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
          <polyline points={arrowPath.head.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
        </g>
      )}
    </svg>
  );
}

function buildMark(glyph: Glyph, face: 'top' | 'right' | 'left', angle: Placement['angle']): Pt[][] {
  const map = markMapper(face, angle);
  return GLYPH_STROKES[glyph].map((stroke) => stroke.map(([gx, gy]) => map(gx, gy)));
}
