import { useId, useMemo } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { AssembledOption, JigsawPiece, Polygon } from './types';
import { polygonBounds, rotatePolygon } from '../rotation-puzzle/generate/geometry';
import { pathFromPolygon } from '../polygon-assembly-puzzle/svgHelpers';

type Phase = 'answering' | 'revealed';

type Props = {
  option: AssembledOption;
  /** The correct option's regions: drawn dashed over a wrong option in the review. */
  correctPieces: JigsawPiece[];
  letter: string;
  index: number;
  selected: boolean;
  isCorrect: boolean;
  phase: Phase;
  targetPolygon: Polygon;
  viewSide: number;
  reduced: boolean;
  /** Attach to the square drawing box (used to measure px per unit). */
  boxRef?: (el: HTMLDivElement | null) => void;
  onPick: () => void;
};

/** Square viewBox of side `side` centred on the target. */
export function optionViewBox(target: Polygon, side: number): string {
  const b = polygonBounds(target);
  const cx = (b.minX + b.maxX) / 2;
  const cy = (b.minY + b.maxY) / 2;
  return `${(cx - side / 2).toFixed(2)} ${(cy - side / 2).toFixed(2)} ${side.toFixed(2)} ${side.toFixed(2)}`;
}

const placed = (p: JigsawPiece): Polygon =>
  p.polygon.map((pt) => ({ x: pt.x + p.assembledCenter.x, y: pt.y + p.assembledCenter.y }));

export function AssembledOptionCard({
  option,
  correctPieces,
  letter,
  index,
  selected,
  isCorrect,
  phase,
  targetPolygon,
  viewSide,
  reduced,
  boxRef,
  onPick,
}: Props) {
  const revealed = phase === 'revealed';
  const showCorrectRing = revealed && isCorrect;
  const showWrongRing = revealed && selected && !isCorrect;
  const showSelectedRing = !revealed && selected;

  const viewBox = useMemo(() => optionViewBox(targetPolygon, viewSide), [targetPolygon, viewSide]);
  const targetPath = useMemo(() => pathFromPolygon(targetPolygon), [targetPolygon]);
  const correctPaths = useMemo(() => correctPieces.map((p) => pathFromPolygon(placed(p))), [correctPieces]);
  const uid = useId();
  const clipId = `jigsaw-clip-${uid}`;
  const dashId = `jigsaw-dash-${uid}`;

  return (
    <motion.button
      onClick={onPick}
      disabled={revealed}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { delay: index * 0.05, duration: 0.22 }}
      whileTap={revealed || reduced ? undefined : { scale: 0.98 }}
      aria-label={`Option ${letter}`}
      className={clsx(
        'group relative rounded-xl border bg-bg-card transition-colors text-text card-focus-ring p-1.5 w-full flex flex-col',
        !revealed && !showSelectedRing && 'hover:bg-bg-card-hover hover:border-border-strong',
        showCorrectRing && 'border-correct',
        showWrongRing && 'border-wrong',
        showSelectedRing && 'border-accent bg-accent/10',
        !showCorrectRing && !showWrongRing && !showSelectedRing && 'border-border',
      )}
      style={
        showCorrectRing
          ? { boxShadow: '0 0 0 2px var(--correct)' }
          : showWrongRing
          ? { boxShadow: '0 0 0 2px var(--wrong)' }
          : showSelectedRing
          ? { boxShadow: '0 0 0 2px var(--accent)' }
          : undefined
      }
    >
      <div
        className={clsx(
          'absolute top-1.5 left-2 z-10 font-mono text-[11px]',
          showSelectedRing ? 'text-accent' : 'text-text-dim group-hover:text-accent',
        )}
      >
        {letter}
      </div>
      <div ref={boxRef} className="w-full aspect-square mt-3">
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full overflow-visible"
          aria-label={`Option ${letter} assembled`}
        >
          <defs>
            <clipPath id={clipId}>
              <path d={targetPath} />
            </clipPath>
            {/* Checker mask: makes the correct cut lines read as dashed even where two
                pieces' outlines lie on top of each other (plain dasharrays would interleave). */}
            <pattern id={`${dashId}-p`} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
              <rect width={4} height={4} fill="white" />
              <rect x={4} y={4} width={4} height={4} fill="white" />
            </pattern>
            <mask id={dashId} maskUnits="userSpaceOnUse" x={-1000} y={-1000} width={2000} height={2000}>
              <rect x={-1000} y={-1000} width={2000} height={2000} fill={`url(#${dashId}-p)`} />
            </mask>
          </defs>

          <g clipPath={`url(#${clipId})`}>
            {option.pieces.map((piece, i) => {
              const bad = revealed && !isCorrect && piece.defective;
              return (
                <path
                  key={i}
                  d={pathFromPolygon(placed(piece))}
                  fill={bad ? 'var(--wrong)' : 'var(--accent)'}
                  fillOpacity={bad ? 0.22 : 0.16}
                  stroke="var(--accent)"
                  strokeWidth={1.6}
                  strokeLinejoin="round"
                />
              );
            })}
          </g>

          {/* Review: the correct cut lines, dashed, over a wrong outline. */}
          {revealed && !isCorrect && (
            <g clipPath={`url(#${clipId})`}>
              <g mask={`url(#${dashId})`}>
                {correctPaths.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="var(--correct)"
                    strokeWidth={2}
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            </g>
          )}

          <path
            d={targetPath}
            fill="none"
            stroke="var(--accent)"
            strokeOpacity={0.55}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {revealed && (
        <div
          className={clsx(
            'mt-1 text-left font-mono text-[10px] leading-snug px-0.5',
            isCorrect ? 'text-correct' : 'text-wrong',
          )}
        >
          {option.explanation}
        </div>
      )}
    </motion.button>
  );
}

/** Compute combined bounds of all pieces in their assembled positions. */
export function assembledBoundsFromPieces(pieces: JigsawPiece[]) {
  const allPts: Array<{ x: number; y: number }> = [];
  for (const p of pieces) {
    const flipped = p.assembledFlipped
      ? p.polygon.map((pt) => ({ x: -pt.x, y: pt.y }))
      : p.polygon;
    const rotated = rotatePolygon(flipped, p.assembledRotation);
    for (const pt of rotated) {
      allPts.push({ x: pt.x + p.assembledCenter.x, y: pt.y + p.assembledCenter.y });
    }
  }
  return polygonBounds(allPts);
}
