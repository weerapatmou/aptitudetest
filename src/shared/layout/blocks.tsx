import clsx from 'clsx';
import type { ReactNode } from 'react';

/** "Next step" card that ends a page or chapter: one clear way on. */
export function NextStep({
  kicker = 'ขั้นต่อไป',
  title,
  text,
  onClick,
  secondary,
  cta = 'ไปต่อ →',
}: {
  kicker?: string;
  title: string;
  text?: ReactNode;
  onClick: () => void;
  /** Smaller links beside the main one. */
  secondary?: { label: string; onClick: () => void }[];
  /** Button text (default Thai "ไปต่อ →"). */
  cta?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex-1 min-w-0">
        <div className="text-xs text-text-dim">{kicker}</div>
        <div className="mt-0.5 font-display text-xl font-medium text-text">{title}</div>
        {text && <div className="mt-1 text-sm text-text-dim leading-relaxed">{text}</div>}
        {secondary && secondary.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {secondary.map((s) => (
              <button key={s.label} onClick={s.onClick} className="text-accent hover:underline underline-offset-4">
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        onClick={onClick}
        className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform]"
      >
        {cta}
      </button>
    </div>
  );
}

/** Two columns: what to do and what to avoid. Colour always comes with a mark. */
export function DoDont({
  dos,
  donts,
  doLabel = 'ควรทำ',
  dontLabel = 'ไม่ควรทำ',
  className,
}: {
  dos: ReactNode[];
  donts: ReactNode[];
  doLabel?: string;
  dontLabel?: string;
  className?: string;
}) {
  return (
    <div className={clsx('grid sm:grid-cols-2 gap-3', className)}>
      <DoList tone="do" label={doLabel} items={dos} />
      <DoList tone="dont" label={dontLabel} items={donts} />
    </div>
  );
}

function DoList({ tone, label, items }: { tone: 'do' | 'dont'; label: string; items: ReactNode[] }) {
  const mark = tone === 'do' ? '✓' : '✗';
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
      <div className={clsx('text-sm font-medium', tone === 'do' ? 'text-correct' : 'text-wrong')}>
        {mark} {label}
      </div>
      <ul className="mt-2 space-y-1.5 text-[15px] leading-relaxed">
        {items.map((x, i) => (
          <li key={i} className="flex gap-2">
            <span className={clsx('shrink-0', tone === 'do' ? 'text-correct' : 'text-wrong')} aria-hidden>
              {mark}
            </span>
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Small numbered label above a chapter heading, e.g. "รอบที่ 1". */
export function Kicker({ children }: { children: ReactNode }) {
  return <div className="text-sm text-accent font-medium">{children}</div>;
}
