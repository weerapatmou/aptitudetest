import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { PANEL_W, VIEW_SIDE } from './difficulty';
import { FigureSvg, PiecePanel } from './draw';
import { LETTERS, type JigsawItem } from './types';

/** Width of an element, kept current with a ResizeObserver. */
export function useWidth<T extends HTMLElement>(): [(el: T | null) => void, number] {
  const [el, setEl] = useState<T | null>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!el) return;
    setW(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((e) => {
      const x = e[0]?.contentRect.width;
      if (x !== undefined) setW(x);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [el]);
  return [setEl, w];
}

/** Below this row width the item stacks: pieces on top, options 3 + 2. */
export const ROW_BREAK = 760;
/** Gap between cards, and card chrome (border 2×2 + padding 2×6; 2×2 + 2×4 when stacked). */
const GAP = 8;
const CARD = 16;
const GAP_S = 6;
const CARD_S = 12;

/**
 * px per unit for a row of `width` px: one row (panel + 5 figures) when wide,
 * else 3 figures per line. The panel uses the same scale.
 */
export function rowScale(width: number): { scale: number; stacked: boolean } {
  if (width <= 0) return { scale: 1, stacked: false };
  if (width >= ROW_BREAK) {
    const s = (width - 5 * GAP - 6 * CARD) / (PANEL_W + 5 * VIEW_SIDE);
    return { scale: Math.min(1.9, s), stacked: false };
  }
  const s = (width - 2 * GAP_S - 3 * CARD_S) / (3 * VIEW_SIDE);
  return { scale: Math.min(1.9, s), stacked: true };
}

export type OptionState = 'idle' | 'picked' | 'right' | 'wrong' | 'dim';

/**
 * One item as a booklet row: the loose pieces, then figures A–E. In review
 * (`reveal`) the right figure is green, a wrong pick red, and each wrong
 * figure shows the regions no piece fits.
 */
export function ItemRow({
  item,
  picked,
  reveal = false,
  onPick,
  disabled,
  showGhost = false,
}: {
  item: JigsawItem;
  picked: number | null;
  reveal?: boolean;
  onPick?: (i: number) => void;
  disabled?: boolean;
  showGhost?: boolean;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const { scale, stacked } = rowScale(width);
  const answerFig = item.options[item.answer]!.figure;
  return (
    <div ref={ref} className="w-full" data-testid="item-row" data-scale={scale.toFixed(3)}>
      <div className={clsx('flex', stacked ? 'flex-col items-center gap-2' : 'items-stretch gap-2')}>
        <div className="flex shrink-0 items-center justify-center rounded-xl border-2 border-accent/40 bg-bg-card p-1.5">
          <PiecePanel item={item} scale={scale} showFlips={reveal} />
        </div>
        <div
          className={clsx(stacked ? 'grid w-full grid-cols-3 justify-items-center gap-1.5' : 'flex gap-2')}
          role="group"
          aria-label="ตัวเลือก"
        >
          {item.options.map((o, i) => {
            const state: OptionState = reveal
              ? i === item.answer
                ? 'right'
                : picked === i
                  ? 'wrong'
                  : 'dim'
              : picked === i
                ? 'picked'
                : 'idle';
            return (
              <button
                key={i}
                type="button"
                onClick={() => onPick?.(i)}
                disabled={disabled}
                aria-pressed={picked === i}
                aria-label={`ตัวเลือก ${LETTERS[i]}`}
                data-option={i}
                className={clsx(
                  'relative flex flex-col items-center rounded-xl border-2 bg-bg-card pt-5 transition-colors',
                  stacked ? 'px-1 pb-1' : 'px-1.5 pb-1.5',
                  state === 'idle' && 'border-border hover:border-accent/60 hover:bg-bg-card-hover',
                  state === 'picked' && 'border-accent bg-accent/10',
                  state === 'right' && 'border-correct bg-correct/5',
                  state === 'wrong' && 'border-wrong bg-wrong/5',
                  state === 'dim' && 'border-border',
                  disabled && !reveal && 'cursor-default',
                )}
              >
                <span
                  className={clsx(
                    'absolute left-2 top-0.5 font-mono text-sm font-semibold',
                    state === 'right' ? 'text-correct' : state === 'wrong' ? 'text-wrong' : state === 'picked' ? 'text-accent' : 'text-text-dim',
                  )}
                >
                  {LETTERS[i]}
                </span>
                <FigureSvg
                  outline={item.outlinePoly}
                  figure={o.figure}
                  scale={scale}
                  bad={reveal && i !== item.answer ? o.bad : []}
                  worst={o.worst}
                  ghost={reveal && showGhost && i !== item.answer ? answerFig : undefined}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
