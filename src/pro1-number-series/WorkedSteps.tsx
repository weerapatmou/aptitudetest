import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import type { Item } from './types';
import { Num } from './Num';

const TONE = ['text-accent', 'text-accent-warm'] as const;
const BORDER = ['border-accent/60', 'border-accent-warm/70'] as const;

/**
 * The item's own numbers with the rule drawn on them: the step between each
 * pair (+4, ×2), how the steps change (second row), notes under terms (3²+1,
 * 2+3), two interleaved series in two colours (each lane's step drawn over or
 * under the term it skips), or numerator / denominator steps for fractions.
 * The answer is filled in and ringed. `animate` reveals the labels left to
 * right (practice review only; never in exam or simulation).
 */
export function WorkedSteps({ item, animate }: { item: Item; animate?: boolean }) {
  const reduced = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  // On a phone a 7-term row scrolls sideways: bring the answer into view.
  useEffect(() => {
    const box = scroller.current;
    const cell = box?.querySelector<HTMLElement>('[data-blank]');
    if (!box || !cell || box.scrollWidth <= box.clientWidth) return;
    box.scrollLeft = Math.max(0, cell.offsetLeft + cell.offsetWidth / 2 - box.clientWidth / 2);
  }, [item]);
  const on = !!animate && !reduced;
  const { terms, blank, annot } = item;
  const L = terms.length;
  const cols = 2 * L - 1;
  const termCol = (i: number) => 2 * i + 1;
  const gapCol = (i: number) => 2 * i + 2;
  const lanes = !!annot.lanes;
  const hasTop = lanes || !!annot.num;
  const hasBottom = lanes || !!annot.den || !!annot.notes?.some(Boolean);
  const rowTop = 1;
  const rowMain = hasTop ? 2 : 1;
  const rowBottom = rowMain + 1;
  const rowSecond = rowMain + (hasBottom ? 2 : 1);

  const Label = ({ children, col, row, tone, k, small }: { children: ReactNode; col: number; row: number; tone: string; k: number; small?: boolean }) => (
    <motion.div
      initial={on ? { opacity: 0, y: 4 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: on ? 0.15 + k * 0.12 : 0, duration: 0.2 }}
      className={clsx('whitespace-nowrap px-px text-center font-mono leading-tight md:px-0.5', small ? 'text-[10px]' : 'text-[11px] font-semibold md:text-xs', tone)}
      style={{ gridColumn: col, gridRow: row }}
    >
      {children}
    </motion.div>
  );

  return (
    <div ref={scroller} className="relative overflow-x-auto pb-1" data-testid="worked-steps">
 <div className="mx-auto inline-grid items-center gap-x-0.5 gap-y-1 md:gap-x-1" style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}>
        {terms.map((t, i) => {
          const laneTone = lanes ? (i % 2) as 0 | 1 : null;
          return (
            <div
              key={`t${i}`}
              className={clsx(
                'flex h-10 min-w-[2.1rem] items-center justify-center rounded-md border-2 px-1 text-[15px] font-semibold md:h-12 md:min-w-[2.8rem] md:px-1.5 md:text-lg',
                i === blank
                  ? 'border-correct bg-correct/10 text-correct'
                  : laneTone !== null
                    ? clsx(BORDER[laneTone], 'bg-bg text-text')
                    : 'border-border bg-bg text-text',
              )}
              style={{ gridColumn: termCol(i), gridRow: rowMain }}
              data-blank={i === blank ? '' : undefined}
            >
              <Num v={t} />
            </div>
          );
        })}

        {annot.steps?.map((s, i) => (
          <Label key={`s${i}`} col={gapCol(i)} row={rowMain} tone={TONE[annot.stepTone?.[i] ?? 0]} k={i}>
            {s}
          </Label>
        ))}

        {annot.second?.map((s, j) => (
          <Label key={`2${j}`} col={termCol(j + 1)} row={rowSecond} tone="text-text-dim" k={L + j} small>
            {s}
          </Label>
        ))}

        {annot.notes?.map((n, i) =>
          n ? (
            <Label key={`n${i}`} col={termCol(i)} row={rowBottom} tone="text-text-dim" k={i} small>
              {n}
            </Label>
          ) : null,
        )}

        {annot.lanes?.map((s, i) => (
          <Fragment key={`l${i}`}>
            <Label col={termCol(i + 1)} row={i % 2 === 0 ? rowTop : rowBottom} tone={TONE[(i % 2) as 0 | 1]} k={i}>
              {i % 2 === 0 ? `↷ ${s}` : `↶ ${s}`}
            </Label>
          </Fragment>
        ))}

        {annot.num?.map((s, i) => (
          <Label key={`u${i}`} col={gapCol(i)} row={rowTop} tone={TONE[0]} k={i}>
            {s}
          </Label>
        ))}
        {annot.den?.map((s, i) => (
          <Label key={`d${i}`} col={gapCol(i)} row={rowBottom} tone={TONE[1]} k={i}>
            {s}
          </Label>
        ))}
      </div>
      {annot.second && <p className="mt-1 text-[11px] text-text-dim">แถวล่าง: ผลต่างของผลต่าง (ชั้นที่ 2) — ชั้นเดียวที่ต้องดู ไม่มีชั้นที่ 3</p>}
      {lanes && (
        <p className="mt-1 text-[11px] text-text-dim">
          <span className="text-accent">สีน้ำเงิน</span> = ตัวที่ 1, 3, 5, … · <span className="text-accent-warm">สีส้ม</span> = ตัวที่ 2, 4, 6, … (ก้าวข้ามไปทีละตัว)
        </p>
      )}
      {annot.num && (
        <p className="mt-1 text-[11px] text-text-dim">
          บน = ก้าวของ<span className="text-accent">ตัวเศษ</span> · ล่าง = ก้าวของ<span className="text-accent-warm">ตัวส่วน</span>
        </p>
      )}
    </div>
  );
}
