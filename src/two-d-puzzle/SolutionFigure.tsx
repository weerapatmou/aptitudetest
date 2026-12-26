import { useEffect, useState } from 'react';
import type { Choice, Puzzle } from './types';
import { Piece, polygonPath } from '../matching-parts-puzzle/Piece';
import { polygonBounds } from '../rotation-puzzle/generate/geometry';

type Props = {
  puzzle: Puzzle;
  /** Wrong pieces the solver picked — laid over the gap to show why they don't fit. */
  wrongPicks?: Choice[];
  className?: string;
};

/**
 * The completed shape: the main shape (dimmed), then each correct piece
 * animates from its card angle into the gap (one after another). Any wrong
 * piece the solver picked is then laid over the gap in red, dashed, so the
 * mismatch — wrong size, turned corner, mirror — is visible in place.
 */
export function SolutionFigure({ puzzle, wrongPicks = [], className }: Props) {
  const correct = puzzle.choices.filter((c) => c.isCorrect);
  const pts = [puzzle.completed, ...wrongPicks.flatMap((c) => (c.overlay ? [c.overlay] : []))].flat();
  const b = polygonBounds(pts);
  const pad = 10;
  const x = b.minX - pad;
  const y = b.minY - pad;
  const w = b.maxX - b.minX + 2 * pad;
  const h = b.maxY - b.minY + 2 * pad;
  const [snap, setSnap] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSnap(true), 250);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <svg
      viewBox={`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`}
      className={className}
      role="img"
      aria-label="Completed shape with the pieces moving into place"
      preserveAspectRatio="xMidYMid meet"
    >
      <path d={polygonPath(puzzle.main)} fill="var(--text-dim)" opacity={0.35} />
      <path
        d={polygonPath(puzzle.completed)}
        fill="none"
        stroke="var(--text-dim)"
        strokeOpacity={0.6}
        strokeDasharray="4 4"
        strokeWidth={1.25}
        vectorEffect="non-scaling-stroke"
      />
      {correct.map((c, i) => (
        <Piece
          key={i}
          piece={c.piece}
          snap={snap}
          staggerIndex={i * 6}
          fill="var(--correct)"
          fillOpacity={0.25}
          stroke="var(--correct)"
          strokeWidth={1.2}
        />
      ))}
      {snap &&
        wrongPicks.map((c, i) =>
          c.overlay ? (
            <path
              key={`w${i}`}
              d={polygonPath(c.overlay)}
              fill="var(--wrong)"
              fillOpacity={0.12}
              stroke="var(--wrong)"
              strokeWidth={1.5}
              strokeDasharray="5 3"
              vectorEffect="non-scaling-stroke"
            />
          ) : null,
        )}
    </svg>
  );
}
