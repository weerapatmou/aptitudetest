import clsx from 'clsx';
import type { AssemblyOption } from './types';
import { polyPath, poseAttr, stageViewBox } from './draw';

type Props = {
  option: AssemblyOption;
  letter: string;
  stageHalf: number;
  selected: boolean;
  /** Show the verdict and mark the near-miss pieces. */
  revealed: boolean;
  disabled: boolean;
  onSelect: () => void;
};

/** One answer option (A–E): a set of pieces, apart and turned, at the item's one scale. */
export function OptionCard({ option, letter, stageHalf, selected, revealed, disabled, onSelect }: Props) {
  const correct = option.isCorrect;
  const tone = revealed ? (correct ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={`Option ${letter}`}
      className={clsx(
        'relative rounded-2xl border-2 bg-bg-card p-1.5 text-left transition focus-visible:outline-none',
        'disabled:cursor-default',
        tone === 'idle' && 'border-border hover:border-accent/50 hover:bg-bg-card-hover',
        tone === 'selected' && 'border-accent bg-accent/5 ring-2 ring-accent/30',
        tone === 'correct' && 'border-correct bg-correct/5',
        tone === 'wrong' && 'border-wrong bg-wrong/5',
        tone === 'muted' && 'border-border',
      )}
    >
      <span
        className={clsx(
          'absolute top-1.5 left-2.5 z-10 font-mono text-sm font-semibold',
          tone === 'correct' ? 'text-correct' : tone === 'wrong' ? 'text-wrong' : selected ? 'text-accent' : 'text-text-dim',
        )}
      >
        {letter}
        {revealed && correct && ' ✓'}
        {revealed && !correct && selected && ' ✗'}
      </span>
      <svg
        data-pa-card={letter}
        viewBox={stageViewBox(stageHalf)}
        className="w-full aspect-square block mt-4"
        role="img"
        aria-label={`Option ${letter} pieces`}
      >
        {option.pieces.map((p, i) => {
          const bad = revealed && p.fault !== null;
          return (
            <path
              key={i}
              data-piece={i}
              data-fault={bad ? p.fault! : undefined}
              d={polyPath(p.local)}
              transform={poseAttr(p.scatter)}
              fill={bad ? 'var(--accent-warm)' : 'var(--accent)'}
              fillOpacity={bad ? 0.32 : 0.2}
              stroke={bad ? 'var(--wrong)' : 'var(--accent)'}
              strokeWidth={bad ? 2.4 : 1.6}
              vectorEffect="non-scaling-stroke"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
    </button>
  );
}
