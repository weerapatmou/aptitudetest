import { useEffect, useRef, type ReactNode } from 'react';
import clsx from 'clsx';
import { GlyphSvg } from './Glyph';
import { PAGE_SIZE } from './difficulty';
import { LETTERS, type Answer, type Item } from './types';

/**
 * Cell sizes. The glyph is 42 px on a phone and 52 px from md up (GLYPH_PX
 * in difficulty.ts); the cell adds a 2 px border and 2–3 px padding. The
 * item's shared view crops to the pictograms, so a unit is ≥ 3.5 px on a
 * phone and ≥ 4.3 px on desktop (more on most items).
 */
export const CELL = 'h-[50px] w-[50px] p-[2px] md:h-[62px] md:w-[62px] md:p-[3px]';
/** Row grid: number · model · options. */
const ROW_GRID = 'grid grid-cols-[1.25rem_50px_auto] md:grid-cols-[2rem_62px_auto] items-center gap-x-1.5 md:gap-x-2.5';

function ColumnHeader() {
  return (
    <div className={clsx(ROW_GRID, 'px-2 pb-1 text-[11px] text-text-dim')} aria-hidden>
      <span>ข้อ</span>
      <span className="text-center font-medium text-text">ต้นแบบ</span>
      <span className="flex gap-[3px] md:gap-1.5">
        {LETTERS.map((l) => (
          <span key={l} className="w-[50px] text-center font-semibold text-text md:w-[62px]">
            {l}
          </span>
        ))}
      </span>
    </div>
  );
}

export function Row({
  index,
  item,
  answer,
  active,
  reveal,
  locked,
  onActivate,
  onPick,
  children,
}: {
  index: number;
  item: Item;
  answer: Answer;
  active: boolean;
  /** Practice: colour the key green and a wrong pick red. */
  reveal?: boolean;
  locked?: boolean;
  onActivate?: () => void;
  onPick?: (v: number) => void;
  children?: ReactNode;
}) {
  return (
    <div
      id={`sim-row-${index}`}
      data-row={index}
      data-active={active || undefined}
      onClick={onActivate}
      className={clsx(
        'scroll-mt-32 scroll-mb-6 rounded-xl border px-2 py-0.5',
        active ? 'border-accent bg-accent/5 ring-1 ring-accent' : 'border-border bg-bg-card',
      )}
    >
      <div className={ROW_GRID}>
        <span className="text-xs font-semibold tabular-nums text-text-dim">{index + 1}</span>
        <div className={clsx(CELL, 'rounded-md border-2 border-text/60 bg-white')} title="ต้นแบบ">
          <GlyphSvg glyph={item.model} size="100%" view={item.view} title={`ข้อ ${index + 1} ต้นแบบ`} />
        </div>
        <div className="flex gap-[3px] md:gap-1.5" role="group" aria-label={`ข้อ ${index + 1} ตัวเลือก`}>
          {item.options.map((o, k) => {
            const picked = answer === k;
            const isKey = reveal && k === item.answer;
            return (
              <button
                key={k}
                type="button"
                aria-label={`ข้อ ${index + 1} ตอบ ${LETTERS[k]}`}
                aria-pressed={picked}
                disabled={locked}
                onClick={(e) => {
                  e.stopPropagation();
                  onPick?.(k);
                }}
                className={clsx(
                  CELL,
                  'relative rounded-md border-2 bg-white',
                  !reveal && picked && 'border-accent ring-2 ring-accent/40',
                  reveal && isKey && 'border-correct ring-2 ring-correct/40',
                  reveal && picked && !isKey && 'border-wrong ring-2 ring-wrong/40',
                  !picked && !isKey && 'border-border',
                  !locked && !picked && 'hover:border-accent',
                )}
              >
                <GlyphSvg glyph={o.glyph} size="100%" view={item.view} />
                {(picked || isKey) && (
                  <span
                    className={clsx(
                      'absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white',
                      reveal ? (isKey ? 'bg-correct' : 'bg-wrong') : 'bg-accent',
                    )}
                    aria-hidden
                  >
                    {LETTERS[k]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Which page (0-based) a row is on. */
export const pageOf = (row: number) => Math.floor(row / PAGE_SIZE);

/**
 * One page of the sheet: up to 20 rows in two columns of 10 on wide screens
 * (the whole page fits a 1400 × 900 screen) and one column below that.
 */
export function SheetPage({
  items,
  page,
  renderRow,
  columns = 2,
}: {
  items: Item[];
  page: number;
  renderRow: (index: number) => ReactNode;
  /** 2: two columns of 10 on wide screens; 1: always one column (practice, with feedback under rows). */
  columns?: 1 | 2;
}) {
  const start = page * PAGE_SIZE;
  const end = Math.min(items.length, start + PAGE_SIZE);
  const half = columns === 2 ? Math.ceil((end - start) / 2) : end - start;
  const cols = [
    [start, start + half],
    [start + half, end],
  ].filter(([a, b]) => b! > a!);
  return (
    <div className={clsx('grid gap-x-6 gap-y-3', columns === 2 && 'xl:grid-cols-2')} data-page={page}>
      {cols.map(([a, b]) => (
        <div key={a}>
          <ColumnHeader />
          <div className="space-y-1">{Array.from({ length: b! - a! }, (_, k) => renderRow(a! + k))}</div>
        </div>
      ))}
    </div>
  );
}

/** Page tabs with the answered count per page. */
export function PageTabs({
  pages,
  page,
  answered,
  onPage,
}: {
  pages: number;
  page: number;
  /** Answered rows per page. */
  answered: number[];
  onPage: (p: number) => void;
}) {
  if (pages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="หน้า">
      {Array.from({ length: pages }, (_, p) => (
        <button
          key={p}
          role="tab"
          aria-selected={p === page}
          onClick={() => onPage(p)}
          className={clsx(
            'rounded-lg border px-3 py-1.5 text-sm',
            p === page ? 'border-accent bg-accent text-white' : 'border-border bg-bg-card text-text hover:border-accent',
          )}
        >
          หน้า {p + 1}
          <span className={clsx('ml-1.5 text-xs tabular-nums', p === page ? 'text-white/80' : 'text-text-dim')}>
            {answered[p] ?? 0}/{PAGE_SIZE}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * Keyboard while a sheet is live: A–E or 1–5 answer the active row and move
 * on, ↑ / ↓ move (across pages), PageUp / PageDown change page, Backspace /
 * Delete clear (when allowed). Detached as soon as `live` goes false.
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
      const k = e.key.toLowerCase();
      const letter = 'abcde'.indexOf(k);
      const digit = '12345'.indexOf(k);
      const v = k.length === 1 ? (letter >= 0 ? letter : digit) : -1;
      if (v >= 0) {
        e.preventDefault();
        r.answer(r.active, v);
      } else if (e.key === 'ArrowDown' || e.key === 'Enter') {
        e.preventDefault();
        r.setActive(Math.min(r.count - 1, r.active + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        r.setActive(Math.max(0, r.active - 1));
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        r.setActive(Math.min(r.count - 1, (pageOf(r.active) + 1) * PAGE_SIZE));
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        r.setActive(Math.max(0, (pageOf(r.active) - 1) * PAGE_SIZE));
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
    const el = typeof document !== 'undefined' ? document.getElementById(`sim-row-${active}`) : null;
    el?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
  }, [active, live]);
}
