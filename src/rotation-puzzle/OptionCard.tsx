import clsx from 'clsx';
import type { Option } from './model';
import { PolyFigure } from './PolyFigure';

type Props = {
  option: Option;
  letter: string;
  extent: number;
  selected: boolean;
  /** Show the verdict and the teaching overlays (mirror axis, changed cell). */
  revealed: boolean;
  disabled: boolean;
  reduced: boolean;
  onSelect: () => void;
};

const TAG: Record<Option['kind'], string> = {
  correct: 'หมุน',
  mirror: 'กระจก',
  variant: 'ต่าง 1 จุด',
  'mirror-variant': 'กระจก + ต่าง',
};

/** One answer option (A–D). Before reveal: a plain figure; after: verdict + overlays. */
export function OptionCard({ option, letter, extent, selected, revealed, disabled, reduced, onSelect }: Props) {
  const correct = option.isCorrect;
  const tone = revealed ? (correct ? 'correct' : selected ? 'wrong' : 'muted') : selected ? 'selected' : 'idle';
  return (
    <button
      type="button"
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={selected}
      aria-label={`Choice ${letter}`}
      className={clsx(
        'relative rounded-2xl border-2 bg-bg-card p-2 text-left transition focus-visible:outline-none',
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
          'absolute top-1.5 left-2 z-10 font-mono text-sm font-semibold',
          tone === 'correct' ? 'text-correct' : tone === 'wrong' ? 'text-wrong' : selected ? 'text-accent' : 'text-text-dim',
        )}
      >
        {letter}
        {revealed && correct && ' ✓'}
        {revealed && !correct && selected && ' ✗'}
      </span>
      {revealed && (
        <span
          className={clsx(
            'absolute top-1.5 right-2 z-10 rounded px-1.5 py-0.5 font-mono text-[10px] leading-none',
            correct ? 'bg-correct/10 text-correct' : 'bg-bg text-text-dim border border-border',
          )}
        >
          {TAG[option.kind]}
        </span>
      )}
      <PolyFigure
        shape={option.base}
        display={option.display}
        extent={extent}
        change={revealed ? option.change : null}
        axis={revealed ? option.axis : null}
        flip={revealed && !reduced && option.axis !== null}
        className="w-full aspect-square block"
        ariaLabel={`Option ${letter}`}
      />
    </button>
  );
}
