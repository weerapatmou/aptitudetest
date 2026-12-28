import clsx from 'clsx';
import type { ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import type { Mode } from '@/demo/home/catalog';
import type { CompetencyId } from './types';
import { COMPETENCY_BY_ID } from './data/competencies';

export type Nav = (m: Mode) => void;

const TABS: { id: Mode; label: string }[] = [
  { id: 'interview', label: 'คลังคำถาม' },
  { id: 'interview-mock', label: 'จำลองสัมภาษณ์' },
  { id: 'interview-form', label: 'ฟอร์ม Pro 2' },
  { id: 'captain-drill', label: 'Drill กัปตัน' },
  { id: 'interview-guide', label: 'คู่มือ: เขาวัดอะไร' },
];

export function InterviewShell({
  current,
  title,
  onHome,
  onNav,
  children,
  wide = false,
}: {
  current: Mode;
  title: string;
  onHome: () => void;
  onNav: Nav;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-full bg-bg text-text">
      <header className="sticky top-0 z-20 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center gap-3">
          <button onClick={onHome} aria-label="กลับหน้าแรก" className="shrink-0">
            <LogoMark />
          </button>
          <div className="leading-tight min-w-0">
            <div className="font-display text-lg font-medium text-text truncate">{title}</div>
            <button onClick={onHome} className="text-xs text-text-dim hover:text-accent">
              ← หน้าแรก
            </button>
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-4 md:px-8 flex gap-1 overflow-x-auto -mb-px" aria-label="เตรียมสัมภาษณ์">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onNav(t.id)}
              aria-current={t.id === current ? 'page' : undefined}
              className={clsx(
                'shrink-0 px-3 py-2 text-sm border-b-2 transition-colors',
                t.id === current ? 'border-accent text-text font-medium' : 'border-transparent text-text-dim hover:text-text',
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <main className={clsx('mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-20', wide ? 'max-w-6xl' : 'max-w-3xl')}>{children}</main>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-2xl bg-bg-card border border-border p-5 md:p-6', className)}>{children}</div>;
}

export function Section({ title, kicker, children, id }: { title: string; kicker?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="space-y-4 scroll-mt-28" id={id}>
      <div>
        <h2 className="font-display text-2xl font-medium text-text">{title}</h2>
        {kicker && <p className="text-sm text-text-dim mt-1">{kicker}</p>}
      </div>
      {children}
    </section>
  );
}

export function Chip({ children, tone = 'plain', title }: { children: ReactNode; tone?: 'plain' | 'accent' | 'warm'; title?: string }) {
  return (
    <span
      title={title}
      className={clsx(
        'inline-flex items-center rounded-full border px-2 py-px text-[11px] leading-5 whitespace-nowrap',
        tone === 'accent' && 'border-accent/40 text-accent',
        tone === 'warm' && 'border-accent-warm/40 text-accent-warm',
        tone === 'plain' && 'border-border text-text-dim',
      )}
    >
      {children}
    </span>
  );
}

export function CompetencyChips({ ids }: { ids: CompetencyId[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <Chip key={id} tone="accent" title={COMPETENCY_BY_ID[id].looksFor}>
          {COMPETENCY_BY_ID[id].name}
        </Chip>
      ))}
    </span>
  );
}

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50 disabled:pointer-events-none';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong text-text px-4 h-10 text-sm font-medium hover:bg-bg-card-hover transition-colors disabled:opacity-50 disabled:pointer-events-none';
export const btnSmall =
  'inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text-dim hover:text-text hover:bg-bg-card-hover transition-colors';

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-border bg-bg-card p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'rounded-[10px] px-3 py-1.5 text-sm transition-colors',
            o.value === value ? 'bg-accent text-white font-medium' : 'text-text-dim hover:text-text',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
