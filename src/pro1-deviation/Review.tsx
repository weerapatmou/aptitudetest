import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { MARK_CLASS } from './RowText';
import { RowExplain } from './Sheet';
import { reviewStats, verdict } from './stats';
import { EDIT_LABEL, EDIT_TYPES, choiceOf, letterOf, type Answer, type Item, type Scale } from './types';

const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : '—');

/** Which kinds of error the taker tends to miss. */
export function MissStats({ items, answers, scale }: { items: Item[]; answers: Answer[]; scale: Scale }) {
  const s = useMemo(() => reviewStats(items, answers, scale), [items, answers, scale]);
  if (s.answered === 0) return <p className="text-sm text-text-dim">ยังไม่ได้ตอบข้อไหนเลย จึงยังไม่มีสถิติจุดที่พลาด</p>;
  const rows: Array<[string, number, number]> = [
    ...s.types.map((t) => [EDIT_LABEL[t.type], t.seen, t.inUnder] as [string, number, number]),
    ['ตัวหน้าตาคล้าย', s.lookalike.seen, s.lookalike.inUnder],
    ['จุดผิดในชื่อ', s.fields.name.seen, s.fields.name.inUnder],
    ['จุดผิดในตัวเลข', s.fields.number.seen, s.fields.number.inUnder],
  ];
  const worst = s.types.filter((t) => t.seen >= 2).sort((a, b) => b.inUnder / b.seen - a.inUnder / a.seen)[0];
  return (
    <div data-stats>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <span>
          นับขาด <b className="text-wrong">{s.under}</b> ข้อ
        </span>
        <span>
          นับเกิน <b className="text-wrong">{s.over}</b> ข้อ
        </span>
        <span>
          ข้อที่ไม่มีจุดผิด ตอบ A ถูก {s.zero.right}/{s.zero.answered}
        </span>
      </div>
      <table className="mt-3 w-full max-w-md text-sm">
        <thead>
          <tr className="text-left text-xs text-text-dim">
            <th className="py-1 font-normal">ชนิดจุดผิด</th>
            <th className="py-1 font-normal text-right">พบในข้อที่ทำ</th>
            <th className="py-1 font-normal text-right">อยู่ในข้อที่นับขาด</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, seen, under]) => (
            <tr key={label} className="border-t border-border">
              <td className="py-1">{label}</td>
              <td className="py-1 text-right tabular-nums">{seen}</td>
              <td className={clsx('py-1 text-right tabular-nums', under > 0 && 'text-wrong')}>
                {under} <span className="text-xs text-text-dim">({pct(under, seen)})</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {worst && worst.inUnder > 0 && (
        <p className="mt-2 text-sm text-text-dim">
          จุดที่พลาดบ่อยสุด: <b className="text-text">{EDIT_LABEL[worst.type]}</b> —{' '}
          {worst.type === 'swap'
            ? 'อ่านตัวเลขเป็นก้อนสองตัว เช่น 50-72-84 แล้วเทียบก้อนต่อก้อน'
            : worst.type === 'del'
              ? 'ดูความยาวคำและตัวซ้ำ (TT, SS) — ตัวอักษรฟอนต์พิมพ์ดีดกว้างเท่ากัน ตัวที่หายทำให้ท้ายคำเลื่อน'
              : worst.type === 'ins'
                ? 'สังเกตคำที่ยาวกว่าต้นฉบับ โดยเฉพาะตัวที่พิมพ์ซ้ำ'
                : 'ดูรูปร่างตัวอักษรจริง ๆ ไม่ใช่รูปคำ: I/L, E/F, N/H, O/Q, C/G, 3/8'}
        </p>
      )}
    </div>
  );
}

export function Legend() {
  return (
    <div className="flex flex-wrap gap-2 text-xs text-text-dim">
      {EDIT_TYPES.map((t) => (
        <span key={t} className="flex items-center gap-1">
          <span className={clsx(MARK_CLASS[t], 'px-1')}>{t === 'del' || t === 'ins' ? '‸' : 'A'}</span>
          {EDIT_LABEL[t]}
        </span>
      ))}
      <span>· ‸ = ตำแหน่งที่ตัวหายไป (ใน LINE B) หรือตัวที่เกินมา (ใน LINE A)</span>
    </div>
  );
}

/** Full item-by-item review with the differences marked on both sides. */
export function Review({ items, answers, scale }: { items: Item[]; answers: Answer[]; scale: Scale }) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const shown = items.map((it, i) => ({ it, i })).filter(({ it, i }) => !onlyWrong || verdict(it, answers[i] ?? null, scale) !== 'right');
  return (
    <section className="mt-6" aria-label="เฉลยทีละข้อ">
      <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
        <h2 className="font-display text-lg">จุดที่พลาด แยกตามชนิด</h2>
        <div className="mt-2">
          <MissStats items={items} answers={answers} scale={scale} />
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <h2 className="font-display text-lg">เฉลยทีละข้อ</h2>
        <div className="flex gap-1 rounded-full border border-border bg-bg-card p-0.5 text-sm">
          {[false, true].map((w) => (
            <button
              key={String(w)}
              onClick={() => setOnlyWrong(w)}
              aria-pressed={onlyWrong === w}
              className={clsx('rounded-full px-3 py-0.5', onlyWrong === w ? 'bg-accent text-white' : 'text-text-dim')}
            >
              {w ? 'เฉพาะข้อที่ผิด / ไม่ได้ตอบ' : 'ทั้งหมด'}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-2">
        <Legend />
      </div>
      <ol className="mt-3 space-y-2">
        {shown.map(({ it, i }) => {
          const a = answers[i] ?? null;
          const v = verdict(it, a, scale);
          return (
            <li key={i} aria-label="Review" className="rounded-xl border border-border bg-bg-card px-3 py-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold tabular-nums text-text-dim">ข้อ {i + 1}</span>
                <span
                  className={clsx(
                    'rounded-full px-2 py-px text-xs',
                    v === 'right' ? 'bg-correct/10 text-correct' : v === 'blank' ? 'bg-bg text-text-dim' : 'bg-wrong/10 text-wrong',
                  )}
                >
                  {v === 'right' ? 'ถูก' : v === 'blank' ? 'ไม่ได้ตอบ' : v === 'under' ? 'นับขาด' : 'นับเกิน'}
                </span>
                <span className="ml-auto text-xs text-text-dim">
                  คุณตอบ {a === null ? '—' : letterOf(a, scale)} · เฉลย <b className="text-text">{letterOf(choiceOf(it.answer, scale), scale)}</b> ({it.answer} จุด)
                </span>
              </div>
              <RowExplain item={it} answer={a} scale={scale} withAnswer={false} />
            </li>
          );
        })}
        {shown.length === 0 && <li className="text-sm text-text-dim">ถูกทุกข้อ</li>}
      </ol>
    </section>
  );
}
