import clsx from 'clsx';
import { ShapeFigure } from './ShapeFigure';
import type { Outcome, Pt } from './types';

type Props = {
  number: number;
  points: Pt[];
  half: number;
  marked: boolean;
  /** Set once the row is checked / the sheet submitted. */
  outcome: Outcome | null;
  /** This card is the one shown in the review panel. */
  focused: boolean;
  onClick: () => void;
};

const OUTCOME_LABEL: Record<Outcome, string> = {
  hit: '✓ กาถูก',
  miss: 'ตกหล่น',
  'false-alarm': '✗ กาผิด',
  'correct-rejection': 'ไม่ใช่',
};

/**
 * One candidate. Before checking: tap to mark / unmark ("this is the
 * reference, only turned"). After: the outcome, and tap to review it.
 */
export function CandidateCard({ number, points, half, marked, outcome, focused, onClick }: Props) {
  const revealed = outcome !== null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={marked}
      aria-current={focused ? 'true' : undefined}
      aria-label={`Candidate ${number}`}
      data-outcome={outcome ?? undefined}
      className={clsx(
        'relative rounded-xl border-2 bg-bg-card p-1.5 pt-5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50',
        !revealed && !marked && 'border-border hover:border-accent/50 hover:bg-bg-card-hover',
        !revealed && marked && 'border-accent bg-accent/5',
        outcome === 'hit' && 'border-correct bg-correct/5',
        outcome === 'miss' && 'border-correct border-dashed',
        outcome === 'false-alarm' && 'border-wrong bg-wrong/5',
        outcome === 'correct-rejection' && 'border-border',
        focused && 'ring-2 ring-accent/60 ring-offset-1 ring-offset-bg',
      )}
    >
      <span
        className={clsx(
          'absolute top-1 left-1.5 z-10 font-mono text-[11px] font-semibold',
          marked && !revealed ? 'text-accent' : 'text-text-dim',
        )}
      >
        {number}
      </span>
      {marked && !revealed && (
        <span
          aria-hidden
          className="absolute top-1 right-1 z-10 grid h-5 w-5 place-items-center rounded-full bg-accent text-[11px] font-bold text-bg"
        >
          ✓
        </span>
      )}
      {revealed && (
        <span
          className={clsx(
            'absolute top-1 right-1 z-10 rounded px-1 font-mono text-[10px] leading-4',
            outcome === 'hit' && 'bg-correct text-bg',
            outcome === 'miss' && 'bg-correct/15 text-correct',
            outcome === 'false-alarm' && 'bg-wrong text-bg',
            outcome === 'correct-rejection' && 'text-text-dim/70',
          )}
        >
          {OUTCOME_LABEL[outcome]}
        </span>
      )}
      <ShapeFigure points={points} half={half} fig className="block w-full aspect-square" ariaLabel={`Candidate ${number} outline`} />
    </button>
  );
}
