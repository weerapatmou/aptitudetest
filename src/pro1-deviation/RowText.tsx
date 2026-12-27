import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { segments, type Seg } from './edits';
import { nameOf, type EditType, type Field, type Item } from './types';

/**
 * Proportional, but every confusable glyph is distinct: IBM Plex Sans has a
 * barred capital I, a tailed l, a based 1 and a narrow 0 next to a round O
 * (not slashed, so 0 → O stays a real look-alike). Digits are tabular so
 * numbers line up between original and copy. Verdana / Tahoma are the
 * fallbacks while the web font loads.
 */
export const ROW_FONT: CSSProperties = {
  fontFamily: "'IBM Plex Sans', Verdana, Tahoma, sans-serif",
  fontVariantNumeric: 'tabular-nums lining-nums',
  letterSpacing: '0.01em',
};

const FONT_HREF = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&display=swap';

/** Load the row font once (the app's global CSS is shared, so the module adds its own link). */
export function ensureRowFont(): void {
  if (typeof document === 'undefined' || document.getElementById('pro1-deviation-font')) return;
  const l = document.createElement('link');
  l.id = 'pro1-deviation-font';
  l.rel = 'stylesheet';
  l.href = FONT_HREF;
  document.head.appendChild(l);
}

export const MARK_CLASS: Record<EditType, string> = {
  sub: 'rounded-[3px] font-semibold bg-amber-200 text-amber-950 ring-1 ring-amber-400',
  del: 'rounded-[3px] font-semibold bg-rose-200 text-rose-900 ring-1 ring-rose-400',
  ins: 'rounded-[3px] font-semibold bg-violet-200 text-violet-950 ring-1 ring-violet-400',
  swap: 'rounded-[3px] font-semibold bg-teal-200 text-teal-950 ring-1 ring-teal-500',
};

/** Marked segments of one side of one field. */
function Segs({ segs, animate }: { segs: Seg[]; animate?: boolean }) {
  return (
    <>
      {segs.map((s, i) =>
        s.mark ? (
          <span
            key={i}
            data-mark={s.mark.type}
            className={clsx(MARK_CLASS[s.mark.type], s.text === '' && 'px-px', animate && 'inline-block motion-safe:animate-[devmark_900ms_ease-out_both]')}
            style={animate ? { animationDelay: `${s.mark.idx * 180}ms` } : undefined}
          >
            {s.text === '' ? '‸' : s.text}
          </span>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

export const MARK_KEYFRAMES =
  '@keyframes devmark{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(234,88,12,.0)}35%{transform:scale(1.25);box-shadow:0 0 0 4px rgba(234,88,12,.35)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(234,88,12,0)}}';

export type Side = 'left' | 'right';

/** Name + number of one side, plain or with the differences marked. */
export function SideText({
  item,
  side,
  marked,
  animate,
  className,
}: {
  item: Item;
  side: Side;
  marked?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const field = (f: Field) => {
    const orig = f === 'name' ? nameOf(item.left) : item.left.number;
    if (!marked) return side === 'left' ? orig : f === 'name' ? item.right.name : item.right.number;
    const seg = segments(
      orig,
      item.edits.map((e, idx) => ({ e, idx })).filter((x) => x.e.field === f),
    );
    return <Segs segs={seg[side]} animate={animate} />;
  };
  return (
    <div style={ROW_FONT} className={clsx('grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3', className)}>
      <span className="min-w-0 break-words" data-field="name">
        {field('name')}
      </span>
      <span className="text-right whitespace-nowrap" data-field="number">
        {field('number')}
      </span>
    </div>
  );
}
