import type { CSSProperties } from 'react';
import clsx from 'clsx';
import { segments, type Seg } from './edits';
import { nameOf, type EditType, type Field, type Item } from './types';

/**
 * Typewriter face, as on the test: upper case, monospace, black on white.
 * No webfont is bundled in the repo, so this is a pure stack — Courier Prime
 * where the taker has it installed, else Courier New, else the system mono.
 * Monospace keeps LINE A and LINE B column-aligned, so a missing or extra
 * letter shows as a shifted tail.
 */
export const ROW_FONT_STACK = '"Courier Prime", "Courier New", ui-monospace, monospace';

export const ROW_FONT: CSSProperties = {
  fontFamily: ROW_FONT_STACK,
  // Courier New's regular strokes are hairlines at 15 px; its bold reads like a typewriter ribbon.
  fontWeight: 700,
  fontVariantLigatures: 'none',
  letterSpacing: '0.02em',
};

/**
 * Kept for the call sites: the face is a local stack now, so there is
 * nothing to load. (The old version linked a Google font.)
 */
export function ensureRowFont(): void {}

export const MARK_CLASS: Record<EditType, string> = {
  sub: 'rounded-[3px] font-bold bg-amber-200 text-amber-950 ring-1 ring-amber-400',
  del: 'rounded-[3px] font-bold bg-rose-200 text-rose-900 ring-1 ring-rose-400',
  ins: 'rounded-[3px] font-bold bg-violet-200 text-violet-950 ring-1 ring-violet-400',
  swap: 'rounded-[3px] font-bold bg-teal-200 text-teal-950 ring-1 ring-teal-500',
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
            className={clsx(MARK_CLASS[s.mark.type], animate && 'inline-block motion-safe:animate-[devmark_900ms_ease-out_both]')}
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

export const SIDE_CAPTION: Record<Side, string> = { left: 'LINE A', right: 'LINE B' };

/** FIRST LAST NN:NNNNNN of one side, plain or with the differences marked. */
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
    <div style={ROW_FONT} className={clsx('break-words uppercase text-[#111]', className)} data-side={side}>
      <span data-field="name">{field('name')}</span> <span className="whitespace-nowrap" data-field="number">
        {field('number')}
      </span>
    </div>
  );
}

/** One captioned line: small bold blue "LINE A" above the typewriter text. */
export function CaptionedLine({
  item,
  side,
  marked,
  animate,
}: {
  item: Item;
  side: Side;
  marked?: boolean;
  animate?: boolean;
}) {
  return (
    <div className="min-w-0">
      <div className="font-sans text-[11px] font-bold leading-none tracking-wide text-accent">{SIDE_CAPTION[side]}</div>
      <SideText item={item} side={side} marked={marked} animate={animate} className="mt-1 text-[15px] leading-snug" />
    </div>
  );
}
