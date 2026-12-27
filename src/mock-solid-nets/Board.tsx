import clsx from 'clsx';
import type { SolidItem } from './types';
import { NetDrawing } from './render/NetDrawing';
import { SolidDrawing } from './render/SolidDrawing';
import { shapeExtent } from './generate/item';
import { LETTERS, optionMarks } from './review';

/**
 * One item: the net on top, the five solids below (one row on desktop,
 * 3 + 2 on a phone), sized so it all fits one screen at 1400×900 and at
 * 390×844 without scrolling. Every solid of the item is drawn at one scale.
 */
export function Board({
  item,
  selected,
  revealed,
  focus,
  netHighlight,
  onPick,
  disabled,
  compact,
}: {
  item: SolidItem;
  selected: number | null;
  /** Show the key and the review marks. */
  revealed: boolean;
  /** Option whose deciding faces are marked (review). */
  focus?: number | null;
  /** Solid face ids to outline on the net (review). */
  netHighlight?: number[] | null;
  onPick?: (i: number) => void;
  disabled?: boolean;
  /** Smaller drawings (review list). */
  compact?: boolean;
}) {
  const extent = shapeExtent(item.shape);
  return (
    <div className="flex flex-col gap-2 md:gap-4">
      <div className="rounded-2xl border border-border bg-bg-card p-2 md:p-4 flex items-center justify-center">
        <NetDrawing
          net={item.net}
          highlight={revealed ? netHighlight : null}
          className={clsx('w-full h-auto', compact ? 'max-h-[170px] md:max-h-[240px]' : 'max-h-[200px] md:max-h-[330px]')}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-5 md:gap-3" role="group" aria-label="ตัวเลือก">
        {item.options.map((o, i) => {
          const isKey = i === item.correctIndex;
          const isSel = selected === i;
          const focused = revealed && (focus ?? item.correctIndex) === i;
          return (
            <button
              key={i}
              type="button"
              aria-label={`ตัวเลือก ${LETTERS[i]}`}
              aria-pressed={isSel}
              data-option={i}
              disabled={disabled}
              onClick={() => onPick?.(i)}
              className={clsx(
                'relative rounded-xl border-2 bg-bg-card p-0.5 md:p-1 flex items-center justify-center transition-colors',
                !revealed && isSel && 'border-accent bg-accent/5',
                !revealed && !isSel && 'border-border enabled:hover:border-border-strong enabled:hover:bg-bg-card-hover',
                revealed && isKey && 'border-correct bg-correct/5',
                revealed && !isKey && isSel && 'border-wrong bg-wrong/5',
                revealed && !isKey && !isSel && 'border-border',
                focused && 'ring-2 ring-accent-warm/60',
                disabled && 'cursor-default',
              )}
            >
              <span
                className={clsx(
                  'absolute left-1.5 top-1 rounded-md px-1.5 text-sm font-semibold',
                  !revealed && isSel ? 'bg-accent text-white' : 'text-text-dim',
                  revealed && isKey && 'bg-correct text-white',
                )}
              >
                {LETTERS[i]}
              </span>
              <SolidDrawing
                solid={o.solid}
                extent={extent}
                marks={focused ? optionMarks(item, i) : null}
                title={`ทรง ${LETTERS[i]}`}
                className={clsx('w-full h-auto aspect-square', compact ? 'max-h-[150px]' : 'max-h-[210px]')}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
