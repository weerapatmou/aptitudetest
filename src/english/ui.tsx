import clsx from 'clsx';
import { useState, type ReactNode } from 'react';
import { Icon } from '@/shared/Icon';
import { useT } from './i18n';
import { plain } from './Rich';
import { say } from './speech';

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50 disabled:pointer-events-none';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong bg-bg-card text-text px-4 h-10 text-sm font-medium hover:bg-bg-card-hover transition-colors disabled:opacity-40 disabled:pointer-events-none';
export const btnGhost =
  'inline-flex items-center justify-center gap-2 rounded-xl text-text-dim px-3 h-10 text-sm hover:text-text hover:bg-bg-card-hover transition-colors disabled:opacity-40 disabled:pointer-events-none';
export const btnIcon =
  'inline-flex items-center justify-center rounded-xl text-text-dim w-10 h-10 hover:text-text hover:bg-bg-card-hover transition-colors disabled:opacity-30 disabled:pointer-events-none';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-2xl bg-bg-card border border-border', className)}>{children}</div>;
}

/** Small speaker button that reads an English sentence aloud. */
export function SayButton({ text, className }: { text: string; className?: string }) {
  const { t } = useT();
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      title={t.listen}
      aria-label={`${t.listen}: ${plain(text)}`}
      onClick={() => {
        setOn(true);
        if (!say(text, { onEnd: () => setOn(false) })) setOn(false);
      }}
      className={clsx(
        'shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-lg border transition-colors',
        on ? 'border-accent text-accent' : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
        className,
      )}
    >
      <Icon name="volume-on" size={15} />
    </button>
  );
}

/** "3 / 8" step counter. */
export function Steps({ children }: { children: ReactNode }) {
  return <span className="text-xs text-text-dim tabular-nums whitespace-nowrap">{children}</span>;
}

/** Section heading for a lesson beat: number, name, one-line purpose. */
export function BeatHead({ no, title, sub }: { no: string; title: string; sub?: string }) {
  return (
    <div className="mb-5">
      <h2 className="font-display text-2xl font-medium text-text flex items-baseline gap-3">
        <span className="text-sm text-accent tabular-nums">{no}</span>
        {title}
      </h2>
      {sub && <p className="mt-1 text-text-dim text-base">{sub}</p>}
    </div>
  );
}
