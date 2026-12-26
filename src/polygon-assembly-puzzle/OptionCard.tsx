import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { animate, motion } from 'framer-motion';
import clsx from 'clsx';
import type { AssemblyOption, Polygon, ScatteredPiece, Stage } from './types';
import { polygonBounds, pointInPolygon } from '../rotation-puzzle/generate/geometry';
import {
  assembledPose,
  lerpPose,
  pathFromPolygon,
  poseTransform,
  scatterPose,
  stageViewBox,
  type PiecePose,
} from './svgHelpers';
import { assembledPolygon } from './generate/scatter';

type Phase = 'answering' | 'revealing' | 'revealed';

type Props = {
  option: AssemblyOption;
  letter: string;
  index: number;
  focused: boolean;
  selected: boolean;
  isCorrect: boolean;
  phase: Phase;
  target: Polygon;
  stage: Stage;
  reduced: boolean;
  onPick: () => void;
  onFocus: () => void;
};

/** Where a piece lands on reveal. A mirror-trap piece stays flipped (Strict 2D can't un-flip it). */
function transformedAssembled(p: ScatteredPiece): Polygon {
  if (p.alteration === 'mirror-trap') {
    return assembledPolygon({ ...p, assembledFlipped: !p.assembledFlipped });
  }
  return assembledPolygon(p);
}

/** Coarse grid sampler that classifies each cell as: outside, gap, single-piece, overlap. */
type ErrorCells = { gaps: Array<[number, number]>; overlaps: Array<[number, number]>; cell: number };

function detectGapsOverlaps(target: Polygon, pieces: ScatteredPiece[]): ErrorCells {
  const tb = polygonBounds(target);
  const W = tb.maxX - tb.minX;
  const H = tb.maxY - tb.minY;
  const STEPS = 36;
  const cell = Math.max(W, H) / STEPS;
  const gaps: Array<[number, number]> = [];
  const overlaps: Array<[number, number]> = [];
  // Pre-transform all pieces to assembled positions
  const transformed = pieces.map(transformedAssembled);
  for (let i = 0; i <= STEPS; i++) {
    for (let j = 0; j <= STEPS; j++) {
      const px = tb.minX + (i + 0.5) * (W / STEPS);
      const py = tb.minY + (j + 0.5) * (H / STEPS);
      const inTarget = pointInPolygon({ x: px, y: py }, target);
      let count = 0;
      for (const poly of transformed) {
        if (pointInPolygon({ x: px, y: py }, poly)) count++;
        if (count > 1) break;
      }
      if (inTarget && count === 0) gaps.push([px, py]);
      else if (count > 1) overlaps.push([px, py]);
    }
  }
  return { gaps, overlaps, cell };
}

export function OptionCard({
  option,
  letter,
  index,
  focused,
  selected,
  isCorrect,
  phase,
  target,
  stage,
  reduced,
  onPick,
  onFocus,
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const revealed = phase === 'revealed' || phase === 'revealing';
  const showCorrectRing = phase === 'revealed' && isCorrect;
  const showWrongRing = phase === 'revealed' && selected && !isCorrect;
  // Exam sheet: a pick stays in the answering phase until submit. (In practice a
  // pick leaves the answering phase at once, so this never shows there.)
  const showPendingRing = phase === 'answering' && selected;

  useEffect(() => {
    if (focused && ref.current) ref.current.focus({ preventScroll: true });
  }, [focused]);

  // Every card of the item shares the target's stage → one px-per-unit for all of them.
  const viewBox = useMemo(() => stageViewBox(stage), [stage]);
  const errors = useMemo(() => detectGapsOverlaps(target, option.pieces), [option, target]);

  return (
    <motion.button
      ref={ref}
      onClick={onPick}
      onFocus={onFocus}
      disabled={revealed}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { delay: index * 0.05, duration: 0.22 }}
      whileTap={revealed || reduced ? undefined : { scale: 0.98 }}
      aria-label={`Option ${letter}`}
      className={clsx(
        'group relative rounded-2xl border bg-bg-card p-4 transition-colors text-text card-focus-ring shrink-0',
        !revealed && 'hover:bg-bg-card-hover hover:border-border-strong',
        showCorrectRing && 'border-correct',
        showWrongRing && 'border-wrong',
        showPendingRing && 'border-accent',
        !showCorrectRing && !showWrongRing && !showPendingRing && 'border-border',
      )}
      style={{
        // Fixed width so the review line wraps instead of widening the card.
        width: 'calc(var(--pa-slot, var(--svg-slot)) + 2rem + 2px)',
        ...(showCorrectRing
          ? { boxShadow: '0 0 0 2px var(--correct)' }
          : showWrongRing
          ? { boxShadow: '0 0 0 2px var(--wrong)' }
          : showPendingRing
          ? { boxShadow: '0 0 0 2px var(--accent)' }
          : {}),
      }}
    >
      <div className="absolute top-2 left-2 z-10 font-mono text-[11px] text-text-dim group-hover:text-accent">
        {letter}
      </div>
      <div
        className="flex items-center justify-center mt-5"
        style={{ width: 'var(--pa-slot, var(--svg-slot))', height: 'var(--pa-slot, var(--svg-slot))' }}
      >
        <svg
          viewBox={viewBox}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-full overflow-visible"
          aria-label={`Option ${letter} pieces`}
        >
          {/* Dashed target outline visible during reveal */}
          {revealed && (
            <path
              d={pathFromPolygon(target)}
              fill="none"
              stroke="#d97706"
              strokeOpacity={0.95}
              strokeWidth={2.2}
              strokeDasharray="5 4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* Gap markers (drawn behind pieces) */}
          {phase === 'revealed' &&
            errors.gaps.map(([x, y], i) => (
              <rect
                key={`gap-${i}`}
                x={x - errors.cell / 2}
                y={y - errors.cell / 2}
                width={errors.cell}
                height={errors.cell}
                fill="var(--wrong)"
                fillOpacity={0.45}
              />
            ))}

          {/* Pieces */}
          {option.pieces.map((piece, i) => (
            <AnimatedPiece
              key={i}
              piece={piece}
              phase={phase}
              reduced={reduced}
            />
          ))}

          {/* Overlap markers (drawn above pieces with dark fill) */}
          {phase === 'revealed' &&
            errors.overlaps.map(([x, y], i) => (
              <rect
                key={`over-${i}`}
                x={x - errors.cell / 2}
                y={y - errors.cell / 2}
                width={errors.cell}
                height={errors.cell}
                fill="#ff6a2a"
                fillOpacity={0.55}
              />
            ))}
        </svg>
      </div>
      <div
        className={clsx(
          'mt-2 min-h-[1.25rem] text-center font-mono text-[11px] leading-tight px-1',
          phase === 'revealed'
            ? isCorrect
              ? 'text-correct'
              : 'text-wrong'
            : 'text-text-dim/0',
        )}
      >
        {phase === 'revealed' ? option.explanation : ' '}
      </div>
    </motion.button>
  );
}

function AnimatedPiece({
  piece,
  phase,
  reduced,
}: {
  piece: ScatteredPiece;
  phase: Phase;
  reduced: boolean;
}) {
  const gRef = useRef<SVGGElement>(null);
  const shown = useRef<PiecePose | null>(null);
  const isAnswering = phase === 'answering';
  const isMirrorDefect = piece.alteration === 'mirror-trap';
  const useDefectColor = !isAnswering && piece.defective;
  const d = pathFromPolygon(piece.polygon);
  const pose = isAnswering ? scatterPose(piece) : assembledPose(piece);
  const poseKey = poseTransform(pose);

  // The pose is written straight to the SVG `transform` attribute, which turns
  // and flips about the piece's own origin, the same maths the generator used
  // for its overlap check. (framer-motion's x/rotate/scaleX on a <g> pivot
  // about the element's bounding-box centre instead, so the drawn pieces
  // drifted away from the checked layout and could overlap.)
  useLayoutEffect(() => {
    const g = gRef.current;
    if (!g) return;
    const write = (p: PiecePose) => {
      shown.current = p;
      g.setAttribute('transform', poseTransform(p));
    };
    const stops: Array<() => void> = [];
    const from = shown.current;
    const duration = phase === 'answering' ? 0.3 : phase === 'revealing' ? 1.2 : 0;
    if (!from || reduced || duration === 0 || poseTransform(from) === poseKey) {
      write(pose);
    } else {
      const c = animate(0, 1, {
        duration,
        ease: 'easeInOut',
        onUpdate: (t) => write(lerpPose(from, pose, t)),
      });
      stops.push(() => c.stop());
    }
    if (phase === 'revealed' && isMirrorDefect && !reduced) {
      // A small side-to-side shake on the mirrored piece.
      const c = animate(-0.6, 0.6, {
        duration: 0.45,
        repeat: Infinity,
        repeatType: 'reverse',
        onUpdate: (dx) => g.setAttribute('transform', poseTransform({ ...pose, x: pose.x + dx })),
      });
      stops.push(() => c.stop());
    }
    return () => stops.forEach((s) => s());
    // poseKey captures every pose field.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poseKey, phase, reduced, isMirrorDefect]);

  return (
    <g ref={gRef} data-piece="">
      <path
        d={d}
        fill={useDefectColor ? 'var(--accent-warm)' : 'var(--accent)'}
        fillOpacity={useDefectColor ? 0.28 : 0.22}
        stroke={useDefectColor ? 'var(--accent-warm)' : 'var(--accent)'}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {/* The changed edge of a wrong piece, ringed once the answer is shown. */}
      {phase === 'revealed' && piece.highlightEdge && (
        <line
          x1={piece.highlightEdge[0].x}
          y1={piece.highlightEdge[0].y}
          x2={piece.highlightEdge[1].x}
          y2={piece.highlightEdge[1].y}
          stroke="var(--wrong)"
          strokeWidth={3.2}
          strokeLinecap="round"
        />
      )}
    </g>
  );
}
