import clsx from 'clsx';
import type { BoxItem, Fault } from './types';
import { CubeDrawing } from './render/CubeDrawing';
import { NetDrawing, type NetHighlight } from './render/NetDrawing';
import { LETTERS } from './review';

/** Faces a fault sits on (for the red outline in the review). */
export function faultFaces(f: Fault | null): number[] {
  if (!f) return [];
  if (f.kind === 'turn') return [f.pos];
  if (f.kind === 'swap') return [...f.pos];
  if (f.kind === 'opposite') return [f.pos, f.oppositeOf];
  return [];
}

/**
 * One item: the net on the left (top on phones) and the four cube drawings
 * in a 2×2 grid, sized so everything fits on one screen at 1400×900 and at
 * 390×844 without scrolling.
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
  item: BoxItem;
  selected: number | null;
  /** Show the key and the review marks. */
  revealed: boolean;
  /** Option whose fault / deciding edge is drawn (review). */
  focus?: number | null;
  netHighlight?: NetHighlight | null;
  onPick?: (i: number) => void;
  disabled?: boolean;
  /** Smaller drawings (review list). */
  compact?: boolean;
}) {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-6 md:items-center">
      <div className="rounded-2xl border border-border bg-bg-card p-2 md:p-4 flex items-center justify-center">
        <NetDrawing
          layout={item.layout}
          highlight={revealed ? netHighlight : null}
          className={clsx('w-full h-auto', compact ? 'max-h-[180px] md:max-h-[220px]' : 'max-h-[210px] md:max-h-[330px]')}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 md:gap-3" role="group" aria-label="ตัวเลือก">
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
                'relative rounded-xl border-2 bg-bg-card px-1 pt-1 pb-1 flex items-center justify-center transition-colors',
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
              <CubeDrawing
                view={o.view}
                edge={focused ? o.viewEdge : null}
                faultPos={revealed ? faultFaces(o.fault) : null}
                title={`กล่อง ${LETTERS[i]}`}
                className={clsx('w-full', compact ? 'h-[104px] md:h-[130px]' : 'h-[128px] md:h-[176px]')}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
