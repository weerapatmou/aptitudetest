import { useMemo, useState } from 'react';
import clsx from 'clsx';
import type { PracticeMode } from '@/shared/exam';
import type { HiddenItem, ShapeDef } from './types';
import { LABELS } from './types';
import { FigureSvg } from './FigureSvg';
import { LegendShape } from './ShapeLegend';
import { explainItem } from './generate/explain';

/**
 * One numbered figure with its A–E answer buttons. Once revealed (practice:
 * on the first pick; exam: after submit) the hidden shape is traced in orange
 * and each option gets a one-line reason; tap a wrong option to see where it
 * comes closest, with its missing edge dashed red.
 */
export function ItemCard({
  item,
  index,
  legend,
  selected,
  revealed,
  mode,
  reduced,
  onSelect,
}: {
  item: HiddenItem;
  index: number;
  legend: readonly ShapeDef[];
  selected: number | null;
  revealed: boolean;
  mode: PracticeMode;
  reduced: boolean;
  onSelect: (choice: number) => void;
}) {
  const reasons = useMemo(() => (revealed ? explainItem(item, legend) : []), [revealed, item, legend]);
  // Which wrong option's near-placement is shown: the user's wrong pick first.
  const [focusPick, setFocus] = useState<number | null>(null);
  const defaultFocus = selected !== null && selected !== item.answerIndex ? selected : null;
  const focus = focusPick ?? defaultFocus;

  return (
    <section
      id={`q-${index}`}
      data-pdf-q={index}
      className="flex flex-col gap-2 rounded-xl border border-border bg-bg-card p-2.5 md:p-3 scroll-mt-40"
    >
      <div className="flex items-center justify-between font-mono text-[11px] text-text-dim">
        <span>
          ข้อ <span className="text-text">{index + 1}</span>
        </span>
        {mode === 'exam' && !revealed && (
          <span className={selected !== null ? 'text-accent' : 'text-text-dim/50'}>
            {selected !== null ? `ตอบ ${LABELS[selected]}` : 'เว้นว่าง'}
          </span>
        )}
        {revealed && (
          <span className={selected === null ? 'text-text-dim' : selected === item.answerIndex ? 'text-correct' : 'text-wrong'}>
            {selected === null ? 'ไม่ได้ตอบ' : selected === item.answerIndex ? 'ถูกต้อง' : 'ยังไม่ถูก'} · เฉลย{' '}
            <span className="font-semibold text-correct">{LABELS[item.answerIndex]}</span>
          </span>
        )}
      </div>

      <div className="flex justify-center rounded-lg border border-border/60 bg-bg py-1.5">
        <FigureSvg
          item={item}
          legend={legend}
          showAnswer={revealed}
          focus={revealed ? focus : null}
          reduced={reduced}
          label={`Figure ${index + 1}`}
        />
      </div>

      <div className="flex items-center justify-center gap-1.5" role="group" aria-label={`Answer for figure ${index + 1}`}>
        {LABELS.map((label, i) => {
          const isSel = selected === i;
          const isAns = revealed && i === item.answerIndex;
          const wrongPick = revealed && isSel && !isAns;
          return (
            <button
              key={label}
              onClick={() => !revealed && onSelect(i)}
              disabled={revealed}
              aria-label={`Choice ${label}`}
              aria-pressed={isSel}
              className={clsx(
                'w-10 h-9 md:w-9 md:h-8 rounded-lg font-mono text-xs font-semibold transition border',
                isAns
                  ? 'bg-correct/15 border-correct text-correct'
                  : wrongPick
                    ? 'bg-wrong/15 border-wrong text-wrong'
                    : isSel
                      ? 'bg-accent text-bg border-accent'
                      : revealed
                        ? 'border-border text-text-dim/40 bg-bg cursor-default'
                        : 'border-border text-text-dim hover:bg-bg-card-hover hover:text-text hover:border-accent/50',
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {revealed && (
        <ul className="grid gap-1 text-[11px] leading-snug" role="note" aria-label="Review">
          {reasons.map((r, i) => {
            const active = r.isAnswer || focus === i;
            return (
              <li key={r.label}>
                <button
                  onClick={() => !r.isAnswer && setFocus(i)}
                  className={clsx(
                    'w-full flex items-start gap-2 rounded-md border px-1.5 py-1 text-left transition',
                    r.isAnswer
                      ? 'border-correct/30 bg-correct/5 text-text cursor-default'
                      : focus === i
                        ? 'border-wrong/40 bg-wrong/5 text-text'
                        : 'border-border text-text-dim hover:bg-bg-card-hover',
                  )}
                  aria-pressed={!r.isAnswer ? focus === i : undefined}
                >
                  <span className="shrink-0 rounded border border-border/60 bg-bg [--hf-u:5px]">
                    <LegendShape shape={legend[i]!} units={4.6} />
                  </span>
                  <span className="min-w-0">
                    <span
                      className={clsx(
                        'font-mono font-semibold mr-1',
                        r.isAnswer ? 'text-correct' : active ? 'text-wrong' : selected === i ? 'text-wrong' : '',
                      )}
                    >
                      {r.label}
                    </span>
                    {r.text}
                  </span>
                </button>
              </li>
            );
          })}
          <li className="text-[10px] text-text-dim/70 px-0.5">แตะตัวเลือกที่ผิดเพื่อดูว่ารูปนั้นเกือบครบที่ไหน และขาดด้านไหน</li>
        </ul>
      )}
    </section>
  );
}
