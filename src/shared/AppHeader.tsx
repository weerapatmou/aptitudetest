import clsx from 'clsx';
import { useEffect, useRef, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import type { Mode } from '@/demo/home/catalog';

/** The three top-level parts of the site. */
export type Section = 'aptitude' | 'interview' | 'bk';

export const SECTIONS: { id: Section; mode: Mode; label: string; thai: string }[] = [
  { id: 'aptitude', mode: 'home', label: 'Aptitude Test', thai: 'แบบทดสอบความถนัด' },
  { id: 'interview', mode: 'interview-prep', label: 'Interview', thai: 'เตรียมสัมภาษณ์' },
  { id: 'bk', mode: 'bk', label: 'Basic Knowledge', thai: 'ข้อเขียนความรู้พื้นฐาน' },
];

/** Section tabs: a segmented control at the top of every main page. `className` sets its display (e.g. "flex", "hidden md:flex"). */
export function TopNav({ current, onNav, className = 'flex' }: { current: Section; onNav: (m: Mode) => void; className?: string }) {
  return (
    <nav aria-label="ส่วนของเว็บ" className={clsx('w-max rounded-xl border border-border bg-bg-card p-0.5', className)}>
      {SECTIONS.map((s) => {
        const active = s.id === current;
        return (
          <button
            key={s.id}
            onClick={() => onNav(s.mode)}
            aria-current={active ? 'page' : undefined}
            title={s.thai}
            className={clsx(
              'rounded-[10px] px-3 sm:px-4 h-9 text-sm whitespace-nowrap transition-colors',
              active ? 'bg-accent text-white font-medium' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
            )}
          >
            {s.label}
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Sticky site header: logo and name, the section tabs, an optional right-hand
 * slot (stats, language switch) and an optional second row (sub-tabs).
 * On phones the section tabs move to their own row under the logo.
 */
export function AppHeader({
  section,
  onNav,
  subtitle = 'ฝึกแบบทดสอบความถนัดนักบิน',
  right,
  children,
}: {
  section: Section;
  onNav: (m: Mode) => void;
  subtitle?: ReactNode;
  right?: ReactNode;
  /** Second row, e.g. sub-tabs. */
  children?: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  // Publish the header height so in-page jumps and sticky bars sit under it.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
    set();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <header ref={ref} className="sticky top-0 z-20 border-b border-border bg-bg">
      <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center gap-3">
        <button onClick={() => onNav('home')} aria-label="หน้าแรก" className="shrink-0">
          <LogoMark />
        </button>
        <div className="leading-tight min-w-0">
          <div className="font-display text-lg font-medium text-text truncate">TG Aptitude</div>
          <div className="hidden sm:block text-xs text-text-dim truncate">{subtitle}</div>
        </div>
        <TopNav current={section} onNav={onNav} className="hidden md:flex ml-4" />
        {right && <div className="ml-auto flex items-center gap-3 text-sm text-text-dim">{right}</div>}
      </div>
      <div className="md:hidden max-w-6xl mx-auto px-4 pb-2 overflow-x-auto">
        <TopNav current={section} onNav={onNav} />
      </div>
      {children}
    </header>
  );
}
