import { useState } from 'react';
import clsx from 'clsx';
import type { SolidItem } from './types';
import { Board } from './Board';
import { FoldReplay } from './render/FoldReplay';
import { LETTERS, answerTip, netMarks, optionLine } from './review';

/**
 * A revealed item: the board with the key marked, the fold replay, and one
 * line per option. Picking a line moves the marks (net in orange, drawing in
 * red) to that option's deciding faces.
 */
export function ItemReview({
  item,
  index,
  selected,
  autoPlay,
  compact,
  replayOnDemand,
}: {
  item: SolidItem;
  index: number;
  selected: number | null;
  autoPlay?: boolean;
  compact?: boolean;
  /** Show the fold replay only after a click (long review lists). */
  replayOnDemand?: boolean;
}) {
  const [focus, setFocus] = useState<number>(selected !== null && selected !== item.correctIndex ? selected : item.correctIndex);
  const [showReplay, setShowReplay] = useState(!replayOnDemand);
  const hl = netMarks(item, focus);
  const right = selected === item.correctIndex;
  return (
    <div data-review-item={index}>
      <Board item={item} selected={selected} revealed focus={focus} netHighlight={hl} disabled compact={compact} />
      <div className="mt-3 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
        <div className="rounded-2xl border border-border bg-bg-card p-3 md:p-4">
          {showReplay ? (
            <FoldReplay item={item} highlight={hl} autoPlay={autoPlay} />
          ) : (
            <button
              type="button"
              onClick={() => setShowReplay(true)}
              className="w-full rounded-lg border border-border px-3 py-6 text-sm text-text-dim hover:bg-bg-card-hover hover:text-text"
            >
              ▶ ดูการพับรูปคลี่เป็นทรงตัน
            </button>
          )}
        </div>
        <div className="text-sm">
          <p className={clsx('font-medium', selected === null ? 'text-text-dim' : right ? 'text-correct' : 'text-wrong')}>
            {selected === null ? 'ไม่ได้ตอบ' : right ? 'ถูกต้อง' : `ยังไม่ถูก — ตอบ ${LETTERS[selected]}`} · เฉลย {LETTERS[item.correctIndex]}
          </p>
          <p className="mt-1 text-text-dim leading-relaxed">{answerTip(item)}</p>
          <ul className="mt-3 space-y-1.5">
            {item.options.map((_, i) => (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => setFocus(i)}
                  aria-pressed={focus === i}
                  className={clsx(
                    'w-full rounded-lg border px-2.5 py-1.5 text-left leading-snug',
                    focus === i ? 'border-accent-warm/60 bg-accent-warm/5' : 'border-transparent hover:bg-bg-card-hover',
                  )}
                >
                  <b className={i === item.correctIndex ? 'text-correct' : 'text-wrong'}>{LETTERS[i]}</b>{' '}
                  <span className="text-text">{optionLine(item, i)}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[11px] text-text-dim">
            กรอบส้ม = หน้าบนรูปคลี่ที่ใช้ตัดสิน · กรอบแดงประ = หน้าที่ผิดในรูป · แตะบรรทัดเพื่อดูทีละตัวเลือก
          </p>
        </div>
      </div>
    </div>
  );
}
