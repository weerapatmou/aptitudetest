import clsx from 'clsx';
import { LEVEL_LABEL, type Level } from './model';

const STYLE: Record<Level, string> = {
  easy: 'border-border bg-bg text-text-dim',
  normal: 'border-border bg-bg text-text-dim',
  hard: 'border-border-strong bg-bg text-text',
  expert: 'border-accent/40 bg-accent/5 text-accent',
};

export function DifficultyBadge({ level, className }: { level: Level; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] first-letter:uppercase',
        STYLE[level],
        className,
      )}
    >
      {LEVEL_LABEL[level]}
    </span>
  );
}
