import { useState } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import { AssembleReplay } from './AssembleReplay';
import { ItemRow, rowScale, useWidth } from './ItemRow';
import { OUTLINE_THAI } from './geom/outlines';
import { KIND_WHY, LETTERS, type JigsawItem } from './types';

/** What to look at first, from the item's own pieces. */
function tip(item: JigsawItem): string {
  const flips = item.pieces.filter((p) => p.flip).length;
  const parts = ['เริ่มจากชิ้นที่เด่นที่สุด (ขอบโค้ง มุมแหลม หรือชิ้นใหญ่สุด) แล้วไล่ดูว่าตัวเลือกไหนมีช่องรูปนั้น ตัวเลือกที่ไม่มีให้ตัดทิ้งเลย'];
  if (flips > 0) parts.push(`ข้อนี้มี ${flips} ชิ้นที่ถูกพลิกคว่ำ — ถ้าหมุนแล้วไม่ตรง ให้ลองนึกภาพพลิกก่อน`);
  parts.push('ตัวเลือกผิดส่วนใหญ่ต่างกันแค่เส้นตัดเส้นเดียว ดูที่ปลายเส้นตัดว่าไปชนขอบตรงไหน');
  return parts.join(' · ');
}

/**
 * Teaching review of one item: the row with the right figure marked, the
 * regions no piece fits filled red on each wrong figure (the right cut lines
 * dashed green over it), the assembly animation, and a line per option.
 */
export function ItemReview({
  item,
  picked,
  ms,
  animate = false,
}: {
  item: JigsawItem;
  picked: number | null;
  /** Time spent on the item (exam review). */
  ms?: number;
  /** Play the assembly on mount (practice feedback). */
  animate?: boolean;
}) {
  const reduced = useReducedMotion();
  const [playKey, setPlayKey] = useState(animate && !reduced ? 1 : 0);
  const [ref, width] = useWidth<HTMLDivElement>();
  const { scale } = rowScale(width);
  const n = item.pieces.length;
  return (
    <div ref={ref} className="space-y-3" data-testid="item-review">
      <ItemRow item={item} picked={picked} reveal showGhost />
      <div className="flex flex-wrap items-start gap-4">
        <div className="rounded-xl border border-border bg-bg p-2">
          <AssembleReplay key={playKey} item={item} play={playKey > 0} scale={Math.min(scale, 1.4)} />
          <button
            type="button"
            onClick={() => setPlayKey((k) => k + 1)}
            className="mt-1 rounded-lg border border-border px-2.5 py-1 text-xs text-text-dim hover:bg-bg-card-hover"
          >
            ▶ ดูชิ้นส่วนประกอบเข้ารูป {LETTERS[item.answer]}
          </button>
        </div>
        <ul className="min-w-[16rem] flex-1 space-y-1 text-sm">
          {item.options.map((o, i) => (
            <li key={i} className={clsx('flex gap-2', i === item.answer ? 'text-correct' : picked === i ? 'text-wrong' : 'text-text-dim')}>
              <b className="w-4 shrink-0 font-mono">{LETTERS[i]}</b>
              <span>
                {KIND_WHY[o.kind](n, o.bad.length)}
                {picked === i && i !== item.answer ? ' (คุณเลือก)' : ''}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <p className="text-xs text-text-dim">
        {OUTLINE_THAI[item.outline]} · {n} ชิ้น
        {ms !== undefined && ms > 0 ? ` · ใช้เวลา ${(ms / 1000).toFixed(1)} วินาที (เป้า 18)` : ''} · {tip(item)}
      </p>
    </div>
  );
}

/** Review list for a finished run. */
export function ReviewList({
  entries,
  title = 'เฉลยทีละข้อ',
}: {
  entries: { item: JigsawItem; picked: number | null; ms?: number }[];
  title?: string;
}) {
  return (
    <section className="mt-6">
      <h2 className="font-display text-xl">{title}</h2>
      <ol className="mt-3 space-y-4">
        {entries.map(({ item, picked, ms }, i) => (
          <li key={item.id} data-review-item className="rounded-2xl border border-border bg-bg-card p-3 md:p-4">
            <div className="mb-2 flex items-baseline gap-2 text-sm">
              <b>ข้อ {i + 1}</b>
              <span className={picked === null ? 'text-text-dim' : picked === item.answer ? 'text-correct' : 'text-wrong'}>
                {picked === null ? 'ไม่ได้ตอบ' : picked === item.answer ? 'ถูก' : `ผิด (ตอบ ${LETTERS[picked]})`}
              </span>
              <span className="ml-auto text-text-dim">เฉลย {LETTERS[item.answer]}</span>
            </div>
            <ItemReview item={item} picked={picked} ms={ms} />
          </li>
        ))}
      </ol>
    </section>
  );
}
