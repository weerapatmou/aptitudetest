import clsx from 'clsx';
import { createContext, useContext, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { TestStatsButton } from '@/shared/progress/TestStatsButton';

/**
 * Where a test page's back button goes. App sets it from the page the reader
 * came from (the Aptitude list, or e.g. the Captain drill in Interview), so
 * the label always names the real destination.
 */
export const BackLabelContext = createContext<string>('Aptitude Test');
export const useBackLabel = () => useContext(BackLabelContext);

/**
 * Left end of every test header: logo, where Back goes, and the test name.
 * Disabled (no `onHome`) during a timed exam. On a test page it is followed
 * by the test's "สถิติ" button (not during a timed exam).
 */
export function BackBrand({
  title,
  onHome,
  backText,
  className,
}: {
  title: ReactNode;
  onHome?: () => void;
  /** Replaces "← {destination}", e.g. "← ออกจากการสอบ" inside a timed sitting. */
  backText?: string;
  className?: string;
}) {
  const label = useBackLabel();
  return (
    <>
    <button
      onClick={onHome}
      disabled={!onHome}
      aria-label={`Back to ${label}`}
      title={onHome ? `กลับไป ${label}` : undefined}
      className={clsx(
        'group -mx-1 flex min-w-0 items-center gap-3 rounded-md px-1 py-0.5 text-left transition enabled:hover:bg-bg-card-hover disabled:cursor-default',
        className,
      )}
    >
      <LogoMark />
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] text-text-dim group-enabled:group-hover:text-accent">{onHome ? (backText ?? `← ${label}`) : label}</span>
        <span className="block truncate text-sm font-medium text-text">{title}</span>
      </span>
    </button>
    {onHome && <TestStatsButton />}
    </>
  );
}

/** Sticky header for a test page: BackBrand on the left, anything on the right. */
export function TestHeader({
  title,
  onHome,
  right,
  children,
  wide = false,
  className,
}: {
  title: ReactNode;
  onHome?: () => void;
  right?: ReactNode;
  /** Second row under the bar. */
  children?: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  return (
    <header className={clsx('sticky top-0 z-30 border-b border-border bg-bg', className)}>
      <div className={clsx('mx-auto flex items-center gap-3 px-3 py-2.5 md:gap-4 md:px-8', wide ? 'max-w-7xl' : 'max-w-6xl')}>
        <BackBrand title={title} onHome={onHome} />
        {right && <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">{right}</div>}
      </div>
      {children}
    </header>
  );
}
