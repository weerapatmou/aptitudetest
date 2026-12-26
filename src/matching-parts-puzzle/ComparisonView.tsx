import { useId } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { MatchingPuzzle, Option, Polygon } from './types';
import { polygonPath } from './Piece';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

/** Two piece hues from the Sky palette: horizon blue (left piece) and warm orange (right piece). */
const HUE = ['var(--accent)', 'var(--accent-warm)'] as const;

type Props = {
  puzzle: MatchingPuzzle;
  /** The picked option, or −1 when unanswered. */
  pick: number;
  reduced: boolean;
};

/** Half-size of one square viewBox that fits the reference and every snapped option. */
function reviewHalf(puzzle: MatchingPuzzle): number {
  let m = 0;
  const take = (poly: Polygon) => {
    for (const p of poly) m = Math.max(m, Math.abs(p.x), Math.abs(p.y));
  };
  take(puzzle.reference.polygon);
  for (const o of puzzle.options) for (const p of o.pieces) take(p.polygon);
  return m + 8;
}

/**
 * Review: every option snapped into the reference outline at one shared
 * scale. The two pieces get two hues; overlaps are hatched red; gaps show as
 * the grey reference silhouette; the faulty piece is outlined in red; each
 * option carries a one-line reason.
 */
export function ComparisonView({ puzzle, pick, reduced }: Props) {
  const half = reviewHalf(puzzle);
  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { delay: 0.55, duration: 0.25 }}
      className="w-full max-w-5xl mx-auto rounded-2xl border border-border bg-bg-card p-4 md:p-5"
      role="region"
      aria-label="Review all options against the reference"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-text-dim">
          <span>All four options, snapped into the reference outline</span>
          <Legend />
        </div>

        <div className="w-full grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
          <ReferencePanel polygon={puzzle.reference.polygon} half={half} />
          {puzzle.options.map((option, i) => (
            <SnappedOptionPanel
              key={i}
              option={option}
              reference={puzzle.reference.polygon}
              half={half}
              letter={LETTERS[i]!}
              isCorrect={i === puzzle.correctIndex}
              isUserPick={i === pick}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function Legend() {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Swatch color={HUE[0]} label="left piece" />
      <Swatch color={HUE[1]} label="right piece" />
      <span className="inline-flex items-center gap-1">
        <svg width={12} height={12} aria-hidden="true">
          <rect width={12} height={12} fill="var(--border)" stroke="var(--text-dim)" strokeDasharray="2 2" />
        </svg>
        gap
      </span>
      <span className="inline-flex items-center gap-1">
        <svg width={12} height={12} aria-hidden="true">
          <rect width={12} height={12} fill="none" stroke="var(--wrong)" />
          <path d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9" stroke="var(--wrong)" strokeWidth={1.5} />
        </svg>
        overlap
      </span>
    </span>
  );
}

function Swatch({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-block w-3 h-3 rounded-sm" style={{ background: color, opacity: 0.8 }} />
      {label}
    </span>
  );
}

function ReferencePanel({ polygon, half }: { polygon: Polygon; half: number }) {
  return (
    <div className="flex flex-col items-center gap-1.5 min-w-0">
      <div className="font-mono text-[11px] first-letter:uppercase text-accent">Reference</div>
      <div className="w-full aspect-square rounded-xl border border-accent/40 bg-bg/40 p-1.5 text-text">
        <svg
          viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`}
          className="w-full h-full"
          role="img"
          aria-label="Reference shape"
          preserveAspectRatio="xMidYMid meet"
        >
          <path d={polygonPath(polygon)} fill="currentColor" />
        </svg>
      </div>
    </div>
  );
}

function SnappedOptionPanel({
  option,
  reference,
  half,
  letter,
  isCorrect,
  isUserPick,
}: {
  option: Option;
  reference: Polygon;
  half: number;
  letter: string;
  isCorrect: boolean;
  isUserPick: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const wrongPick = isUserPick && !isCorrect;
  const tone: 'correct' | 'wrong' | 'neutral' = isCorrect ? 'correct' : wrongPick ? 'wrong' : 'neutral';
  const faulty = new Set(option.faultyPieces ?? []);
  const [p0, p1] = option.pieces;
  const clip0 = `mp-clip0-${uid}`;
  const hatch = `mp-hatch-${uid}`;

  return (
    <div className="flex flex-col items-center gap-1.5 min-w-0">
      <div
        className={clsx(
          'flex items-center gap-1.5 font-mono text-[11px]',
          tone === 'correct' && 'text-correct',
          tone === 'wrong' && 'text-wrong',
          tone === 'neutral' && 'text-text-dim',
        )}
      >
        <span>{letter}</span>
        <span>· {labelFor(option, isCorrect)}</span>
        {isUserPick && <span>(your pick)</span>}
      </div>

      <div
        className={clsx(
          'w-full aspect-square rounded-xl border bg-bg/40 p-1.5',
          tone === 'correct' && 'border-correct',
          tone === 'wrong' && 'border-wrong',
          tone === 'neutral' && 'border-border',
        )}
        style={{
          boxShadow:
            tone === 'correct' ? '0 0 0 1px var(--correct)' : tone === 'wrong' ? '0 0 0 1px var(--wrong)' : undefined,
        }}
      >
        <svg
          viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`}
          className="w-full h-full"
          role="img"
          aria-label={`Option ${letter} snapped into the reference outline`}
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <clipPath id={clip0}>
              <path d={polygonPath(p0.polygon)} />
            </clipPath>
            <pattern id={hatch} width={6} height={6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={6} height={6} fill="var(--bg-card)" />
              <line x1={0} y1={0} x2={0} y2={6} stroke="var(--wrong)" strokeWidth={3} />
            </pattern>
          </defs>
          {/* Grey silhouette: anything still grey after the pieces are drawn is a gap. */}
          <path d={polygonPath(reference)} fill="var(--border)" />
          <PiecePath poly={p0.polygon} color={HUE[0]} faulty={faulty.has(0)} />
          <PiecePath poly={p1.polygon} color={HUE[1]} faulty={faulty.has(1)} />
          {/* Overlap: piece 2 clipped to piece 1, hatched red. */}
          <path d={polygonPath(p1.polygon)} fill={`url(#${hatch})`} clipPath={`url(#${clip0})`} />
          {/* Reference outline on top, dashed. */}
          <path
            d={polygonPath(reference)}
            fill="none"
            stroke="var(--text)"
            strokeWidth={1.25}
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <div
        className={clsx(
          'text-center text-[11px] leading-snug',
          tone === 'correct' ? 'text-correct' : tone === 'wrong' ? 'text-wrong' : 'text-text-dim',
        )}
      >
        {option.explanation}
      </div>
    </div>
  );
}

function PiecePath({ poly, color, faulty }: { poly: Polygon; color: string; faulty: boolean }) {
  return (
    <path
      d={polygonPath(poly)}
      fill={color}
      fillOpacity={0.55}
      stroke={faulty ? 'var(--wrong)' : color}
      strokeWidth={faulty ? 2.25 : 1.5}
      strokeLinejoin="round"
      vectorEffect="non-scaling-stroke"
    />
  );
}

function labelFor(option: Option, isCorrect: boolean): string {
  if (isCorrect) return 'fits';
  switch (option.kind) {
    case 'proportion-mismatch':
      return 'wrong proportions';
    case 'incompatible-cut':
      return "cuts don't match";
    case 'scale-error':
      return 'wrong size';
    case 'overlaps-gaps':
      return 'gap or overlap';
    case 'mirror':
      return 'mirror image';
    case 'double':
      return 'two faults';
    default:
      return '';
  }
}
