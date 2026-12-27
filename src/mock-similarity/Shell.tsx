import type { ReactNode } from 'react';
import clsx from 'clsx';
import { LogoMark } from '@/shared/LogoMark';
import { fmtClock, useExamClock } from '@/shared/exam';

/**
 * Page frame for the Similarity part. The same frame as the Pro 1 kit's
 * `PartShell` (sticky header, countdown with one `onExpire`, counter, submit),
 * but labelled as a past-paper format instead of "Pro 1", which the kit's
 * shell hard-codes.
 */
export function Shell({
  badge,
  limitSec,
  running,
  onExpire,
  done,
  total,
  onSubmit,
  submitLabel = 'ส่งคำตอบ',
  onHome,
  children,
}: {
  badge?: string;
  limitSec: number | null;
  running: boolean;
  onExpire: () => void;
  done: number;
  total: number;
  onSubmit?: () => void;
  submitLabel?: string;
  onHome?: () => void;
  children: ReactNode;
}) {
  const { remaining, elapsed } = useExamClock(limitSec, running, onExpire);
  const low = remaining !== null && remaining <= 30;
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 md:gap-4 md:px-8">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group -mx-1 flex min-w-0 items-center gap-3 rounded-md px-1 transition hover:bg-bg-card-hover disabled:cursor-default"
          >
            <LogoMark />
            <div className="min-w-0 text-left font-mono text-xs leading-tight text-text-dim">
              <div className="truncate group-hover:text-text">
                ข้อสอบเก่า · Similarity<span className="hidden text-text-dim sm:inline"> · หารูปที่เหมือน</span>
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
          {badge && <span className="hidden rounded-full border border-border px-2 py-px text-[11px] text-text-dim sm:inline">{badge}</span>}
          <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">
            <span className="text-xs tabular-nums text-text-dim">
              {done}/{total}
            </span>
            <span
              className={clsx('rounded-lg border px-2.5 py-1 font-mono text-sm tabular-nums', low ? 'border-wrong text-wrong' : 'border-border text-text')}
              aria-label={remaining !== null ? 'เวลาที่เหลือ' : 'เวลาที่ใช้'}
            >
              {fmtClock(remaining !== null ? remaining : elapsed)}
            </span>
            {onSubmit && (
              <button onClick={onSubmit} className="whitespace-nowrap rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90">
                {submitLabel}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-4 md:px-8 md:py-6">{children}</main>
    </div>
  );
}

/** The header alone, for the start screen and the loading screen. */
export function PlainHeader({ onHome }: { onHome?: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 md:px-8">
        <button
          onClick={onHome}
          disabled={!onHome}
          aria-label="Back to home"
          className="group -mx-1 flex items-center gap-3 rounded-md px-1 transition hover:bg-bg-card-hover disabled:cursor-default"
        >
          <LogoMark />
          <div className="text-left font-mono text-xs leading-tight text-text-dim">
            <div className="group-hover:text-text">ข้อสอบเก่า · Similarity · หารูปที่เหมือน</div>
            {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
          </div>
        </button>
      </div>
    </header>
  );
}
