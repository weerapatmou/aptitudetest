import clsx from 'clsx';
import { LETTERS, type Item } from './types';
import { fmt } from './generate/frac';
import { Num } from './Num';

/**
 * The five options: one row on desktop, 3 + 2 on a phone. In `answer` mode
 * the picked option is outlined (no right/wrong); in `reveal` mode the
 * correct option is green and a wrong pick red.
 */
export function OptionButtons({
  item,
  picked,
  reveal,
  onPick,
  disabled,
}: {
  item: Item;
  picked: number | null;
  reveal?: boolean;
  onPick?: (i: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2 md:flex-nowrap md:gap-3" role="group" aria-label="ตัวเลือก">
      {item.options.map((o, i) => {
        const isPicked = picked === i;
        const tone = reveal
          ? o.correct
            ? 'border-correct bg-correct/10 text-correct'
            : isPicked
              ? 'border-wrong bg-wrong/10 text-wrong'
              : 'border-border text-text-dim'
          : isPicked
            ? 'border-accent bg-accent/10 text-accent'
            : 'border-border text-text hover:border-accent/60 hover:bg-bg-card-hover';
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPick?.(i)}
            disabled={disabled}
            aria-pressed={isPicked}
            aria-label={`ตัวเลือก ${LETTERS[i]}: ${fmt(o.value)}`}
            className={clsx(
              'relative flex h-16 basis-[calc((100%-1rem)/3)] items-center justify-center rounded-xl border-2 bg-bg-card text-2xl font-semibold transition-colors md:h-20 md:flex-1 md:basis-0 md:text-[28px]',
              tone,
              disabled && !reveal && 'cursor-default',
            )}
          >
            <span className="absolute left-2 top-1 font-mono text-[11px] font-normal text-text-dim">{LETTERS[i]}</span>
            <Num v={o.value} />
          </button>
        );
      })}
    </div>
  );
}
