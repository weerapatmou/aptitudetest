import { useCallback, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { LogoMark } from '@/shared/LogoMark';
import { fmtClock, useExamClock } from '@/shared/exam';

/**
 * Page frame shared by every Pro 1 part: sticky header with the part name, a
 * countdown (or elapsed clock when `limitSec` is null), the item counter and
 * a submit button. Calls `onExpire` once when the clock runs out.
 */
export function PartShell({
  title,
  thai,
  badge,
  limitSec,
  running,
  onExpire,
  done,
  total,
  onSubmit,
  submitLabel = 'ส่งคำตอบ',
  onHome,
  homeLabel = '← Aptitude Practice',
  noSkip,
  prefix = 'Pro 1 · ',
  children,
}: {
  title: string;
  thai?: string;
  /** Small pill next to the title, e.g. "ฝึก · Normal" or "สอบจริง". */
  badge?: string;
  limitSec: number | null;
  running: boolean;
  onExpire: () => void;
  done: number;
  total: number;
  onSubmit?: () => void;
  submitLabel?: string;
  onHome?: () => void;
  homeLabel?: string;
  /** Shows the "ห้ามข้ามข้อ" rule in the header. */
  noSkip?: boolean;
  /** Text before the title in the header (mock-file formats pass 'ข้อสอบเก่า · '). */
  prefix?: string;
  children: ReactNode;
}) {
  const { remaining, elapsed } = useExamClock(limitSec, running, onExpire);
  const low = remaining !== null && remaining <= 30;
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3 md:gap-4">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex min-w-0 items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition disabled:cursor-default"
          >
            <LogoMark />
            <div className="min-w-0 font-mono text-xs text-text-dim leading-tight text-left">
              <div className="truncate group-hover:text-text">
                {prefix}
                {title}
                {thai && <span className="hidden text-text-dim sm:inline"> · {thai}</span>}
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">{homeLabel}</div>}
            </div>
          </button>
          {badge && (
            <span className="hidden sm:inline rounded-full border border-border px-2 py-px text-[11px] text-text-dim">
              {badge}
            </span>
          )}
          {noSkip && (
            <span className="hidden sm:inline rounded-full border border-accent-warm/40 px-2 py-px text-[11px] text-accent-warm">
              ห้ามข้ามข้อ
            </span>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-2 md:gap-3">
            <span className="text-xs text-text-dim tabular-nums">
              {done}/{total}
            </span>
            <span
              className={clsx(
                'rounded-lg border px-2.5 py-1 font-mono text-sm tabular-nums',
                low ? 'border-wrong text-wrong' : 'border-border text-text',
              )}
              aria-label={remaining !== null ? 'เวลาที่เหลือ' : 'เวลาที่ใช้'}
            >
              {fmtClock(remaining !== null ? remaining : elapsed)}
            </span>
            {onSubmit && (
              <button
                onClick={onSubmit}
                className="whitespace-nowrap rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                {submitLabel}
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-5 md:py-8">{children}</main>
    </div>
  );
}

/**
 * In-order answering with no going back (Shape Scanning). `cursor` is the
 * only item that may be answered; answering advances it. Returns the answers
 * array (null = not reached).
 */
export function useNoSkipCursor<T>(total: number) {
  const [answers, setAnswers] = useState<(T | null)[]>(() => Array(total).fill(null));
  const [cursor, setCursor] = useState(0);
  const answer = useCallback(
    (value: T) => {
      setAnswers((prev) => {
        if (cursor >= total) return prev;
        const next = prev.slice();
        next[cursor] = value;
        return next;
      });
      setCursor((c) => Math.min(total, c + 1));
    },
    [cursor, total],
  );
  const reset = useCallback(() => {
    setAnswers(Array(total).fill(null));
    setCursor(0);
  }, [total]);
  return { answers, cursor, answer, reset, finished: cursor >= total };
}
