import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { SideText } from './RowText';
import { describeEdit, rowLesson, verdict } from './stats';
import type { Answer, Item } from './types';

export const CHOICES = [0, 1, 2, 3, 4] as const;

/** Desktop grid: row number · original · copy · answer chips. Phones stack original over copy. */
export const ROW_GRID =
  'grid grid-cols-[1.75rem_minmax(0,1fr)] md:grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)_auto] gap-x-3 md:gap-x-5';

export function SheetHeader() {
  return (
    <div className={clsx(ROW_GRID, 'px-3 pb-1 text-[11px] text-text-dim')}>
      <span>ข้อ</span>
      <span className="md:hidden">บรรทัดบน = ต้นฉบับ · บรรทัดล่าง = สำเนา · กดจำนวนจุดผิด</span>
      <span className="hidden md:block">ต้นฉบับ</span>
      <span className="hidden md:block">สำเนา</span>
      <span className="hidden md:block w-[12.75rem] text-center">จำนวนจุดผิด</span>
    </div>
  );
}

export function Chips({
  index,
  value,
  correct,
  disabled,
  onPick,
}: {
  index: number;
  value: Answer;
  /** Shown after reveal: the right count gets a green ring. */
  correct?: number;
  disabled?: boolean;
  onPick?: (v: number) => void;
}) {
  return (
    <div className="flex gap-1.5" role="group" aria-label={`ข้อ ${index + 1} จำนวนจุดผิด`}>
      {CHOICES.map((v) => {
        const picked = value === v;
        const isRight = correct !== undefined && correct === v;
        return (
          <button
            key={v}
            type="button"
            aria-label={`ข้อ ${index + 1} ตอบ ${v}`}
            aria-pressed={picked}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onPick?.(v);
            }}
            className={clsx(
              'h-10 w-10 md:h-9 md:w-9 rounded-lg border text-[15px] font-semibold tabular-nums',
              picked && correct === undefined && 'border-accent bg-accent text-white',
              picked && correct !== undefined && (isRight ? 'border-correct bg-correct text-white' : 'border-wrong bg-wrong text-white'),
              !picked && isRight && 'border-correct text-correct ring-2 ring-correct/40',
              !picked && !isRight && 'border-border bg-bg-card text-text',
              !disabled && !picked && 'hover:border-accent hover:text-accent',
              disabled && !picked && !isRight && 'opacity-50',
            )}
          >
            {v}
          </button>
        );
      })}
    </div>
  );
}

/** The marked pair, the counted errors and the lesson — the teaching part of a row. */
export function RowExplain({
  item,
  answer,
  animate,
  withAnswer = true,
}: {
  item: Item;
  answer: Answer;
  animate?: boolean;
  withAnswer?: boolean;
}) {
  const v = verdict(item, answer);
  return (
    <div className="mt-2 rounded-lg border border-border bg-bg px-3 py-2" data-review>
      <div className="grid gap-1 md:grid-cols-2 md:gap-x-5 text-[15px]">
        <div>
          <div className="text-[11px] text-text-dim">ต้นฉบับ</div>
          <SideText item={item} side="left" marked animate={animate} />
        </div>
        <div>
          <div className="text-[11px] text-text-dim">สำเนา</div>
          <SideText item={item} side="right" marked animate={animate} />
        </div>
      </div>
      {item.edits.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {item.edits.map((e, k) => (
            <li key={k} className="rounded-full border border-border bg-bg-card px-2 py-0.5">
              {k + 1}. {describeEdit(e)}
            </li>
          ))}
        </ul>
      )}
      <p
        className={clsx(
          'mt-1.5 text-sm',
          v === 'right' ? 'text-correct' : v === 'blank' ? 'text-text-dim' : 'text-wrong',
        )}
      >
        {withAnswer && answer !== null && <span className="font-medium">ตอบ {answer} · เฉลย {item.answer} — </span>}
        {rowLesson(item, answer)}
      </p>
    </div>
  );
}

export function SheetRow({
  index,
  item,
  answer,
  active,
  reveal,
  animate,
  locked,
  onActivate,
  onPick,
}: {
  index: number;
  item: Item;
  answer: Answer;
  active: boolean;
  /** Practice: show the marked differences under the row. */
  reveal?: boolean;
  animate?: boolean;
  locked?: boolean;
  onActivate?: () => void;
  onPick?: (v: number) => void;
}) {
  return (
    <div
      id={`dev-row-${index}`}
      data-row={index}
      data-active={active || undefined}
      onClick={onActivate}
      className={clsx(
        'scroll-mt-28 scroll-mb-6 rounded-xl border px-3 py-2',
        active ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-border bg-bg-card',
      )}
    >
      <div className={clsx(ROW_GRID, 'items-center gap-y-1')}>
        <span className="row-span-3 md:row-span-1 self-start md:self-center pt-0.5 md:pt-0 text-xs font-semibold text-text-dim tabular-nums">
          {index + 1}
        </span>
        <SideText item={item} side="left" className="text-[15px] md:text-base" />
        <SideText
          item={item}
          side="right"
          className="text-[15px] md:text-base rounded bg-bg md:bg-transparent -mx-1 px-1 md:mx-0 md:px-0"
        />
        <div className="pt-1 md:pt-0">
          <Chips index={index} value={answer} correct={reveal ? item.answer : undefined} disabled={locked} onPick={onPick} />
        </div>
      </div>
      {reveal && <RowExplain item={item} answer={answer} animate={animate} />}
    </div>
  );
}

/**
 * Keyboard while a sheet is live: 0–4 answer the active row and move on,
 * ↑ / ↓ move, Enter skips, Backspace / Delete clears (when allowed).
 * Detached as soon as `live` goes false, so a finished part that stays
 * mounted (simulation) never reacts to keys meant for the next part.
 */
export function useSheetKeys({
  live,
  count,
  active,
  setActive,
  answer,
  clear,
}: {
  live: boolean;
  count: number;
  active: number;
  setActive: (i: number) => void;
  answer: (i: number, v: number) => void;
  clear?: (i: number) => void;
}) {
  const ref = useRef({ active, setActive, answer, clear, count });
  ref.current = { active, setActive, answer, clear, count };
  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const r = ref.current;
      if (/^[0-4]$/.test(e.key)) {
        e.preventDefault();
        r.answer(r.active, Number(e.key));
      } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
        e.preventDefault();
        r.setActive(Math.min(r.count - 1, r.active + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        r.setActive(Math.max(0, r.active - 1));
      } else if ((e.key === 'Backspace' || e.key === 'Delete') && r.clear) {
        e.preventDefault();
        r.clear(r.active);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live]);
}

/** Keep the active row on screen (instant: no animation while the clock runs). */
export function useScrollActive(active: number, live: boolean) {
  const first = useRef(true);
  useEffect(() => {
    if (!live) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const el = typeof document !== 'undefined' ? document.getElementById(`dev-row-${active}`) : null;
    el?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
  }, [active, live]);
}
