import { useId } from 'react';
import type { Option, Polygon, Puzzle } from './types';
import { boundsOf } from './generate';

/** SVG path for a closed polygon. */
export function pathOf(poly: readonly { x: number; y: number }[]): string {
  return poly.map((p, i) => `${i ? 'L' : 'M'}${+p.x.toFixed(4)} ${+p.y.toFixed(4)}`).join(' ') + ' Z';
}

export const PLATE_FILL = 'var(--text)';
export const PIECE_FILL = 'var(--accent)';

/** The plate with its gap, centred in a square box of side `extent` (the item's one scale). */
export function PlateFigure({ puzzle, className }: { puzzle: Puzzle; className?: string }) {
  const { frame, extent } = puzzle;
  const cx = frame.x + frame.w / 2;
  const cy = frame.y + frame.h / 2;
  return (
    <svg
      viewBox={`${cx - extent / 2} ${cy - extent / 2} ${extent} ${extent}`}
      className={className}
      role="img"
      aria-label="Shape with a missing region"
    >
      <PlateDrawing puzzle={puzzle} />
    </svg>
  );
}

/** Plate + dashed frame + faint gap tint (shared by the prompt, the replay and the review). */
export function PlateDrawing({ puzzle, dim = false }: { puzzle: Puzzle; dim?: boolean }) {
  const { frame } = puzzle;
  return (
    <g>
      <path d={pathOf(puzzle.gapPoly)} fill="var(--accent)" fillOpacity={0.06} />
      <rect
        x={frame.x}
        y={frame.y}
        width={frame.w}
        height={frame.h}
        fill="none"
        stroke="var(--text-dim)"
        strokeOpacity={0.7}
        strokeWidth={1.25}
        strokeDasharray="4 3"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={pathOf(puzzle.platePoly)}
        fill={PLATE_FILL}
        fillOpacity={dim ? 0.28 : 0.86}
        stroke={PLATE_FILL}
        strokeWidth={1}
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

/** One option's piece(s) as drawn on the card. */
export function OptionFigure({ option, extent, className, label }: { option: Option; extent: number; className?: string; label: string }) {
  const h = extent / 2;
  return (
    <svg viewBox={`${-h} ${-h} ${extent} ${extent}`} className={className} role="img" aria-label={label}>
      {option.pieces.map((p, i) => (
        <path
          key={i}
          d={pathOf(p.shown)}
          fill={PIECE_FILL}
          fillOpacity={0.82}
          stroke={PIECE_FILL}
          strokeWidth={1.25}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

/**
 * The review overlay: an option laid on the gap where it fits best. Green
 * when it fills the gap exactly; otherwise the gap area it leaves uncovered,
 * the part sticking out and any overlap between its pieces are red.
 */
export function OverlayFigure({ puzzle, option, className }: { puzzle: Puzzle; option: Option; className?: string }) {
  const uid = useId().replace(/:/g, '');
  const pieces: Polygon[] = option.pieces.map((p) => p.overlay);
  // Crop to the gap and the laid-over pieces (plus a margin of plate).
  const b = boundsOf([...pieces, puzzle.gapPoly]);
  const pad = 0.9;
  const side = Math.max(b.w, b.h) + 2 * pad;
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  const vb = { x: cx - side / 2, y: cy - side / 2, w: side, h: side };
  const good = option.isCorrect;
  const tone = good ? 'var(--correct)' : 'var(--text-dim)';
  return (
    <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className={className} role="img" aria-label={good ? 'Fits the gap' : 'Does not fit the gap'}>
      <defs>
        <mask id={`np${uid}`} maskUnits="userSpaceOnUse" x={vb.x} y={vb.y} width={vb.w} height={vb.h}>
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="white" />
          {pieces.map((p, i) => (
            <path key={i} d={pathOf(p)} fill="black" stroke="black" strokeWidth={0.06} />
          ))}
        </mask>
        <mask id={`ng${uid}`} maskUnits="userSpaceOnUse" x={vb.x} y={vb.y} width={vb.w} height={vb.h}>
          <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="white" />
          <path d={pathOf(puzzle.gapPoly)} fill="black" stroke="black" strokeWidth={0.06} />
        </mask>
        {pieces.length > 1 && (
          <clipPath id={`c0${uid}`}>
            <path d={pathOf(pieces[0]!)} />
          </clipPath>
        )}
      </defs>
      <PlateDrawing puzzle={puzzle} dim />
      {pieces.map((p, i) => (
        <path key={`f${i}`} d={pathOf(p)} fill={tone} fillOpacity={good ? 0.35 : 0.22} />
      ))}
      {!good && (
        <>
          <path d={pathOf(puzzle.gapPoly)} fill="var(--wrong)" fillOpacity={0.75} mask={`url(#np${uid})`} />
          {pieces.map((p, i) => (
            <path key={`o${i}`} d={pathOf(p)} fill="var(--wrong)" fillOpacity={0.75} mask={`url(#ng${uid})`} />
          ))}
          {pieces.length > 1 && <path d={pathOf(pieces[1]!)} fill="var(--wrong)" fillOpacity={0.75} clipPath={`url(#c0${uid})`} />}
        </>
      )}
      {pieces.map((p, i) => (
        <path
          key={`s${i}`}
          d={pathOf(p)}
          fill="none"
          stroke={good ? 'var(--correct)' : 'var(--text)'}
          strokeWidth={1.25}
          strokeDasharray={good ? undefined : '3 2'}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}
