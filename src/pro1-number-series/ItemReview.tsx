import { useState } from 'react';
import clsx from 'clsx';
import { LETTERS, RULE_LABEL, type Item, type TrapKind } from './types';
import { Num } from './Num';
import { WorkedSteps } from './WorkedSteps';

export const TRAP_LABEL: Record<TrapKind, string> = {
  'kept-step': 'ใช้ก้าวเดิมซ้ำ',
  'over-step': 'เลยไปหนึ่งขั้น',
  'second-slip': 'ผิดชั้นที่ 2',
  'wrong-op': 'ผิดการดำเนินการ',
  'wrong-lane': 'สลับชุด',
  'missed-alt': 'ไม่เห็นการสลับ',
  offset: 'ค่าคงที่ผิด',
  'frac-part': 'เศษ/ส่วนผิด',
  slip: 'คิดเลขพลาด',
};

/** The teaching block for one item: worked steps, the rule in one Thai line, and why each wrong option is wrong. */
export function ItemReview({ item, picked, animate }: { item: Item; picked: number | null; animate?: boolean }) {
  return (
    <div>
      <WorkedSteps item={item} animate={animate} />
      <p className="mt-3 text-sm leading-relaxed">
        <span className="font-semibold text-accent">กฎ:</span> {item.rule}
      </p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {item.options.map((o, i) => (
          <li key={i} className={clsx('flex items-start gap-2 rounded-md px-2 py-1', o.correct ? 'bg-correct/10' : picked === i ? 'bg-wrong/10' : '')}>
            <span className={clsx('w-4 shrink-0 font-mono text-xs leading-6', o.correct ? 'text-correct' : 'text-text-dim')}>{LETTERS[i]}</span>
            <span className={clsx('min-w-[3rem] shrink-0 text-lg font-semibold leading-6', o.correct ? 'text-correct' : picked === i ? 'text-wrong' : 'text-text')}>
              <Num v={o.value} />
            </span>
            <span className="leading-6 text-text-dim">
              {o.correct ? (
                <span className="font-medium text-correct">คำตอบที่ถูก{picked === i ? ' (คุณเลือก)' : ''}</span>
              ) : (
                <>
                  {o.trap && <span className="mr-1.5 rounded bg-bg-card-hover px-1.5 py-px text-[11px] text-text">{TRAP_LABEL[o.trap]}</span>}
                  {o.why}
                  {picked === i && <span className="ml-1 font-medium text-wrong">(คุณเลือก)</span>}
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export type ReviewEntry = { item: Item; picked: number | null };

/** The full item-by-item review after a run (exam, simulation, or the end of practice). */
export function ReviewList({ entries, title = 'เฉลยทีละข้อ' }: { entries: ReviewEntry[]; title?: string }) {
  const [onlyMissed, setOnlyMissed] = useState(false);
  const missed = entries.filter((e) => e.picked !== e.item.answer).length;
  const shown = entries.map((e, i) => ({ ...e, n: i + 1 })).filter((e) => !onlyMissed || e.picked !== e.item.answer);
  return (
    <section className="mt-6" aria-label={title}>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-xl">{title}</h2>
        {missed > 0 && (
          <label className="flex items-center gap-1.5 text-sm text-text-dim">
            <input type="checkbox" checked={onlyMissed} onChange={(e) => setOnlyMissed(e.target.checked)} />
            เฉพาะข้อที่ผิดหรือไม่ได้ตอบ ({missed})
          </label>
        )}
      </div>
      <ol className="mt-3 space-y-3">
        {shown.map(({ item, picked, n }) => {
          const status = picked === null ? 'blank' : picked === item.answer ? 'right' : 'wrong';
          return (
            <li key={item.id} className="rounded-2xl border border-border bg-bg-card p-4" data-review-item={n}>
              <div className="mb-2 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold">ข้อ {n}</span>
                <span
                  className={clsx(
                    'rounded-full px-2 py-px text-xs',
                    status === 'right' ? 'bg-correct/10 text-correct' : status === 'wrong' ? 'bg-wrong/10 text-wrong' : 'bg-bg-card-hover text-text-dim',
                  )}
                >
                  {status === 'right' ? 'ถูก' : status === 'wrong' ? 'ผิด' : 'ไม่ได้ตอบ'}
                </span>
                <span className="text-xs text-text-dim">{RULE_LABEL[item.kind]}</span>
              </div>
              <ItemReview item={item} picked={picked} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
