import clsx from 'clsx';
import type { ReactNode } from 'react';
import { FrameSvg } from './FrameSvg';
import { LETTERS, type Picks, type SeriesItem } from './types';

export type Slot = 0 | 1;

/** First empty slot (6 before 7), or null when both are filled. */
export function nextActive(p: Picks): Slot | null {
  return p[0] === null ? 0 : p[1] === null ? 1 : null;
}

/** Put option `opt` in the active slot. An option sits in one slot only. */
export function placePick(p: Picks, active: Slot | null, opt: number): { picks: Picks; active: Slot | null } {
  const slot = active ?? nextActive(p);
  if (slot === null) return { picks: p, active: null };
  const next: Picks = [p[0], p[1]];
  const other: Slot = slot === 0 ? 1 : 0;
  if (next[other] === opt) next[other] = null;
  next[slot] = opt;
  return { picks: next, active: nextActive(next) };
}

/** Tapping a slot clears it (if filled) and makes it the active slot. */
export function tapSlot(p: Picks, s: Slot): { picks: Picks; active: Slot } {
  const next: Picks = [p[0], p[1]];
  next[s] = null;
  return { picks: next, active: s };
}

export const FRAME_CELL = 'relative aspect-square rounded-lg border bg-white';

export function FrameCell({ n, children, className, note }: { n: number; children: ReactNode; className?: string; note?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-0.5 min-w-0">
      <div className={clsx(FRAME_CELL, 'w-full', className ?? 'border-border')}>{children}</div>
      <span className="font-mono text-[11px] leading-none text-text-dim tabular-nums">
        {n}
        {note}
      </span>
    </div>
  );
}

/**
 * One item: frames 1–5, the two empty slots (6, 7) and options A–F. The
 * taker fills slot 6 then slot 7; the active slot is outlined.
 */
export function ItemBoard({
  item,
  picks,
  active,
  onPick,
  onSlot,
  locked,
  footer,
}: {
  item: SeriesItem;
  picks: Picks;
  active: Slot | null;
  onPick: (opt: number) => void;
  onSlot: (s: Slot) => void;
  locked?: boolean;
  footer?: ReactNode;
}) {
  const { scene } = item;
  return (
    <div data-testid="item-board">
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1 sm:gap-2" aria-label="ภาพที่ 1–5 และช่องคำตอบ 6, 7">
        {item.frames.slice(0, 5).map((f, i) => (
          <FrameCell key={i} n={i + 1}>
            <FrameSvg scene={scene} frame={f} className="block w-full h-full" title={`ภาพที่ ${i + 1}`} />
          </FrameCell>
        ))}
        {([0, 1] as Slot[]).map((s) => {
          const opt = picks[s];
          const isActive = active === s && !locked;
          return (
            <div key={s} className="flex flex-col items-center gap-0.5 min-w-0">
              <button
                type="button"
                onClick={() => !locked && onSlot(s)}
                disabled={locked}
                aria-label={`ช่องภาพที่ ${s + 6}${opt !== null ? ` (ตัวเลือก ${LETTERS[opt]})` : ' (ว่าง)'}`}
                aria-current={isActive ? 'true' : undefined}
                className={clsx(
                  FRAME_CELL,
                  'w-full border-2 transition-colors',
                  isActive ? 'border-accent ring-2 ring-accent/25' : opt !== null ? 'border-border-strong' : 'border-dashed border-border-strong',
                  !locked && 'cursor-pointer hover:border-accent',
                )}
              >
                {opt !== null ? (
                  <>
                    <FrameSvg scene={scene} frame={item.options[opt]!} className="block w-full h-full" />
                    <span className="absolute left-1 top-0.5 font-mono text-[11px] font-semibold text-accent">{LETTERS[opt]}</span>
                  </>
                ) : (
                  <span className={clsx('absolute inset-0 flex items-center justify-center font-display text-2xl', isActive ? 'text-accent' : 'text-text-dim/50')}>
                    ?
                  </span>
                )}
              </button>
              <span className={clsx('font-mono text-[11px] leading-none tabular-nums', isActive ? 'text-accent font-semibold' : 'text-text-dim')}>{s + 6}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 mb-1.5 flex items-center justify-between gap-2 text-xs text-text-dim">
        <span aria-live="polite">
          {locked
            ? 'ส่งแล้ว'
            : active === null
              ? 'เลือกครบแล้ว — แตะช่อง 6 หรือ 7 เพื่อแก้'
              : <>เลือกภาพที่ <b className="text-accent">{active + 6}</b></>}
        </span>
        <span className="hidden sm:inline text-text-dim/70">แป้น A–F · Backspace ลบ</span>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3" role="group" aria-label="ตัวเลือก">
        {item.options.map((o, i) => {
          const at = picks[0] === i ? 6 : picks[1] === i ? 7 : null;
          return (
            <button
              key={i}
              type="button"
              disabled={locked}
              onClick={() => onPick(i)}
              aria-label={`ตัวเลือก ${LETTERS[i]}`}
              aria-pressed={at !== null}
              className={clsx(
                'relative aspect-square rounded-xl border-2 bg-white p-0.5 transition-colors',
                at !== null ? 'border-accent bg-accent/5' : 'border-border',
                !locked && 'hover:border-accent/60 cursor-pointer',
              )}
            >
              <FrameSvg scene={scene} frame={o} className="block w-full h-full" />
              <span className="absolute left-1.5 top-1 font-mono text-xs font-semibold text-text-dim">{LETTERS[i]}</span>
              {at !== null && (
                <span className="absolute right-1 top-1 rounded-md bg-accent px-1.5 py-px font-mono text-[11px] font-semibold text-white">
                  {at}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {footer}
    </div>
  );
}
