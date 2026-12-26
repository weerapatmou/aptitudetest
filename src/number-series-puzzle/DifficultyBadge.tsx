import clsx from 'clsx';
import type { Difficulty } from './types';
import { DIFFICULTY_LABEL } from './types';

const STYLE: Record<Difficulty, string> = {
  easy: 'border-border bg-bg text-text-dim',
  medium: 'border-border bg-bg text-text-dim',
  hard: 'border-border-strong bg-bg text-text',
  expert: 'border-border-strong bg-bg text-text',
};

type Props = {
  difficulty: Difficulty;
  className?: string;
};

export function DifficultyBadge({ difficulty, className }: Props) {
  return (
    <span
      className={clsx(
        'inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] first-letter:uppercase',
        STYLE[difficulty],
        className,
      )}
    >
      {DIFFICULTY_LABEL[difficulty]}
    </span>
  );
}
