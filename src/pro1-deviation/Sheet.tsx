import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { CaptionedLine } from './RowText';
import { describeEdit, rowLesson, verdict } from './stats';
import { SCALES, choiceOf, letterOf, type Answer, type Item, type Scale } from './types';

/** Letter buttons with the count each stands for underneath (A·0 … E·4+). */
export function Choices({
  index,
  scale,
  value,
  correct,
  disabled,
  onPick,
}: {
  index: number;
  scale: Scale;
  value: Answer;
  /** Shown after reveal: the right letter gets a green ring. */
  correct?: number;
  disabled?: boolean;
  onPick?: (v: number) => void;
}) {
  const { letters, hints } = SCALES[scale];
  return (
    <div className="flex gap-1.5" role="group" aria-label={`ข้อ ${index + 1} คำตอบ`}>
      {letters.map((L, v) => {
        const picked = value === v;
        const isRight = correct !== undefined && correct === v;
        return (
          <button
            key={L}
            type="button"
            aria-label={`ข้อ ${index + 1} ตอบ ${L}`}
            aria-pressed={picked}
            disabled={disabled}
            onClick={(e) => {
              e.stopPropagation();
              onPick?.(v);
            }}
            className={clsx(
              'flex h-12 min-w-0 flex-1 flex-col items-center justify-center rounded-lg border leading-none sm:w-11 sm:flex-none',
              picked && correct === undefined && 'border-accent bg-accent text-white',
              picked && correct !== undefined && (isRight ? 'border-correct bg-correct text-white' : 'border-wrong bg-wrong text-white'),
              !picked && isRight && 'border-correct text-correct ring-2 ring-correct/40',
              !picked && !isRight && 'border-border bg-bg-card text-text',
              !disabled && !picked && 'hover:border-accent hover:text-accent',
              disabled && !picked && !isRight && 'opacity-45',
            )}
          >
            <span className="text-[16px] font-semibold">{L}</span>
            <span className={clsx('mt-1 text-[10px] tabular-nums', picked ? 'text-white/85' : 'text-text-dim')}>{hints[v]}</span>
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
  scale,
  animate,
  withAnswer = true,
}: {
  item: Item;
  answer: Answer;
  scale: Scale;
  animate?: boolean;
  withAnswer?: boolean;
}) {
  const v = verdict(item, answer, scale);
  return (
    <div className="mt-2 rounded-lg border border-border bg-white px-3 py-2" data-review>
      <div className="grid gap-2 sm:grid-cols-2 sm:gap-x-6">
        <CaptionedLine item={item} side="left" marked animate={animate} />
        <CaptionedLine item={item} side="right" marked animate={animate} />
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
      <p className={clsx('mt-1.5 text-sm', v === 'right' ? 'text-correct' : v === 'blank' ? 'text-text-dim' : 'text-wrong')}>
        {withAnswer && answer !== null && (
          <span className="font-medium">
            ตอบ {letterOf(answer, scale)} · เฉลย {letterOf(choiceOf(item.answer, scale), scale)} —{' '}
          </span>
        )}
        {rowLesson(item, answer, scale)}
      </p>
    </div>
  );
}

export type RowState = 'done' | 'current' | 'later';

/**
 * One row card: number, LINE A and LINE B side by side (stacked under
 * 640 px), and the letter buttons (right of the card on wide screens, below
 * otherwise). Only the current row takes an answer.
 */
export function SheetRow({
  index,
  item,
  scale,
  answer,
  state,
  reveal,
  animate,
  onPick,
}: {
  index: number;
  item: Item;
  scale: Scale;
  answer: Answer;
  state: RowState;
  /** Practice: show the marked differences under the row. */
  reveal?: boolean;
  animate?: boolean;
  onPick?: (v: number) => void;
}) {
  const current = state === 'current';
  return (
    <div
      id={`dev-row-${index}`}
      data-row={index}
      data-active={current || undefined}
      data-state={state}
      className={clsx(
        'scroll-mt-28 scroll-mb-6 rounded-xl border bg-white px-3 py-2.5',
        current ? 'border-accent ring-1 ring-accent' : 'border-border',
      )}
    >
      <div className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2.5 lg:grid-cols-[2rem_minmax(0,1fr)_auto] lg:gap-x-5">
        <span className="row-span-2 self-start pt-3 text-sm font-semibold tabular-nums text-text-dim lg:row-span-1 lg:self-center lg:pt-0">
          {index + 1}
        </span>
        <div className="grid gap-y-2 sm:grid-cols-2 sm:gap-x-6">
          <CaptionedLine item={item} side="left" />
          <CaptionedLine item={item} side="right" />
        </div>
        <div className="col-start-2 lg:col-start-3">
          <Choices
            index={index}
            scale={scale}
            value={answer}
            correct={reveal ? choiceOf(item.answer, scale) : undefined}
            disabled={!current}
            onPick={onPick}
          />
        </div>
      </div>
      {reveal && <RowExplain item={item} answer={answer} scale={scale} animate={animate} />}
    </div>
  );
}

/** A–E (or A–F) and 1–5 (or 1–6) → option index; anything else → null. */
export function keyToChoice(key: string, scale: Scale): number | null {
  const L = SCALES[scale].letters.length;
  if (/^[1-9]$/.test(key)) {
    const v = Number(key) - 1;
    return v < L ? v : null;
  }
  if (/^[a-z]$/i.test(key)) {
    const v = key.toUpperCase().charCodeAt(0) - 65;
    return v < L ? v : null;
  }
  return null;
}

/**
 * Keyboard while a sheet is live: a letter of the scale or its position
 * number answers the current row. No arrows, no clearing: answers go in
 * order and never back. Detached as soon as `live` goes false, so a finished
 * part that stays mounted (simulation) never reacts to keys meant for the
 * next part.
 */
export function useSheetKeys({ live, scale, onChoice }: { live: boolean; scale: Scale; onChoice: (v: number) => void }) {
  const ref = useRef({ scale, onChoice });
  ref.current = { scale, onChoice };
  useEffect(() => {
    if (!live) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const v = keyToChoice(e.key, ref.current.scale);
      if (v === null) return;
      e.preventDefault();
      ref.current.onChoice(v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [live]);
}

/** Keep the current row on screen (instant: no animation while the clock runs). */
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
