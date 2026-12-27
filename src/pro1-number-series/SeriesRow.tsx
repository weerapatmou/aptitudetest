import { Fragment, useLayoutEffect, useRef, useState } from 'react';
import type { Item } from './types';
import { rowEm } from './generate';
import { Num } from './Num';

const MAX_PX = 46;
/** Horizontal space the row never gets on a phone: page + card padding and borders. */
const SIDE_PX = 50;

/**
 * The question: the terms in one line, the blank as "?". The font starts at
 * the size the row's computed width (rowEm, gated at generation) allows for
 * the viewport, capped at 46 px; after layout it is measured and shrunk if the
 * real glyphs need more room, so the row never wraps or scrolls.
 */
export function SeriesRow({ item, reveal }: { item: Item; reveal?: boolean }) {
  const em = rowEm(item.terms, item.blank) + (reveal ? 0.4 : 0);
  const css = `min(${MAX_PX}px, calc((100vw - ${SIDE_PX}px) / ${em.toFixed(2)}))`;
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [fitPx, setFitPx] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    const fit = () => {
      el.style.fontSize = css;
      const base = parseFloat(getComputedStyle(el).fontSize);
      const need = inner.offsetWidth;
      const have = el.clientWidth;
      setFitPx(need > have && have > 0 && base > 0 ? Math.floor(base * (have / need) * 0.98 * 10) / 10 : null);
    };
    fit();
    // Web fonts change glyph widths: measure again once they are in.
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    window.addEventListener('resize', fit);
    return () => {
      live = false;
      window.removeEventListener('resize', fit);
    };
  }, [css, item.id, reveal]);

  return (
    <div ref={ref} className="flex justify-center font-semibold text-text" style={{ fontSize: fitPx !== null ? `${fitPx}px` : css }} data-testid="series-row">
      <div ref={innerRef} className="inline-flex flex-none flex-nowrap items-center gap-[0.4em]">
      {item.terms.map((t, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="-ml-[0.32em] text-text-dim/50">,</span>}
          {i === item.blank ? (
            reveal ? (
              <span className="rounded-lg border-2 border-correct bg-correct/10 px-[0.15em] text-correct">
                <Num v={t} />
              </span>
            ) : (
              <span className="inline-flex h-[1.45em] min-w-[1.5em] items-center justify-center rounded-lg border-2 border-dashed border-accent text-accent">
                ?
              </span>
            )
          ) : (
            <Num v={t} />
          )}
        </Fragment>
      ))}
      </div>
    </div>
  );
}
