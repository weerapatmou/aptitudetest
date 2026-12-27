import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { ApproxItem } from './types';
import { fmtNum, roundSig } from './generate';
import { LETTERS, OptionButton, type OptionState } from './ui';

/** The expression and its 5 options (ascending), sized for a fast pace. */
export function ApproxCard({
  item,
  index,
  total,
  selected,
  revealed,
  onSelect,
}: {
  item: ApproxItem;
  index: number;
  total: number;
  selected: number | null;
  revealed: boolean;
  onSelect?: (c: number) => void;
}) {
  return (
    <section data-pdf-q={index} className="rounded-2xl border border-border bg-bg-card p-4 md:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <div className="font-mono text-xs text-text-dim">
          ข้อ <span className="text-text">{index + 1}</span> / {total}
        </div>
        <div className="text-[11px] text-text-dim">เลือกค่าที่ใกล้คำตอบจริงที่สุด</div>
      </div>
      <div className="mt-3 mb-4 text-center font-mono text-3xl md:text-4xl font-semibold tabular-nums tracking-tight text-text" aria-label="โจทย์">
        {item.expr}
      </div>
      <div className="grid gap-2 sm:grid-cols-5">
        {item.options.map((o, c) => {
          let state: OptionState = 'idle';
          if (revealed) {
            if (o.isCorrect) state = selected === c ? 'correct' : 'missed';
            else if (selected === c) state = 'wrong';
            else state = 'dim';
          } else if (selected === c) state = 'selected';
          return (
            <OptionButton
              key={c}
              letter={LETTERS[c]!}
              state={state}
              disabled={revealed || !onSelect}
              onClick={() => onSelect?.(c)}
              className="sm:flex-col sm:items-center sm:justify-center sm:gap-1 sm:py-3"
            >
              <span className="block font-mono text-lg md:text-xl tabular-nums sm:text-center">{o.label}</span>
            </OptionButton>
          );
        })}
      </div>
    </section>
  );
}

/** Log-scale number line: options as ticks, the exact value and the estimate as markers. */
export function NumberLine({ item, selected, animate }: { item: ApproxItem; selected: number | null; animate: boolean }) {
  const vals = item.options.map((o) => o.value);
  const lo = Math.log(Math.min(...vals, item.exact, item.estimate)) - 0.06;
  const hi = Math.log(Math.max(...vals, item.exact, item.estimate)) + 0.06;
  const W = 560;
  const x = (v: number) => 20 + ((Math.log(v) - lo) / (hi - lo)) * (W - 40);
  const ex = x(item.exact);
  const es = x(item.estimate);
  return (
    <svg viewBox={`0 0 ${W} 100`} className="mx-auto w-full max-w-xl h-auto block" role="img" aria-label="เส้นจำนวนของตัวเลือก">
      <line x1={14} x2={W - 14} y1={50} y2={50} stroke="var(--border-strong, #94a3b8)" strokeWidth={2} />
      {item.options.map((o, i) => {
        const cx = x(o.value);
        const color = o.isCorrect ? 'var(--correct)' : selected === i ? 'var(--wrong)' : 'var(--text-dim)';
        return (
          <g key={i}>
            <line x1={cx} x2={cx} y1={40} y2={60} stroke={color} strokeWidth={o.isCorrect || selected === i ? 3 : 2} />
            <text x={cx} y={76} textAnchor="middle" fontSize={13} fill={color} fontWeight={o.isCorrect ? 700 : 400}>
              {LETTERS[i]} {o.label}
            </text>
          </g>
        );
      })}
      <motion.g initial={animate ? { x: ex - es } : false} animate={{ x: 0 }} transition={{ duration: 0.9, ease: 'easeOut' }}>
        <path d={`M ${es} 36 l -6 -10 h 12 z`} fill="var(--accent)" />
      </motion.g>
      <text x={es} y={18} textAnchor="middle" fontSize={12} fill="var(--accent)">
        ปัดได้ ≈ {fmtNum(item.estimate)}
      </text>
      <circle cx={ex} cy={50} r={5} fill="var(--correct)" stroke="white" strokeWidth={1.5} />
      <text x={ex} y={96} textAnchor="middle" fontSize={11} fill="var(--correct)">
        จริง {fmtNum(roundSig(item.exact, 4))}
      </text>
    </svg>
  );
}

/** Review: rounding path, number line, and why each option is right or wrong. */
export function ApproxReview({ item, selected, animate }: { item: ApproxItem; selected: number | null; animate: boolean }) {
  const correct = selected === item.correctIndex;
  return (
    <div className="mt-3 rounded-xl border border-border bg-bg-card p-3 md:p-4">
      <div className={clsx('text-sm font-medium', selected === null ? 'text-text-dim' : correct ? 'text-correct' : 'text-wrong')}>
        {selected === null ? 'ไม่ได้ตอบ' : correct ? 'ถูกต้อง' : 'ยังไม่ถูก'}
        <span className="ml-2 font-mono text-xs text-text-dim">
          เฉลย <span className="text-correct">{LETTERS[item.correctIndex]} · {item.options[item.correctIndex]!.label}</span>
        </span>
      </div>
      <div className="mt-3 grid gap-4 md:grid-cols-[1fr_1fr]">
        <div>
          <div className="text-xs text-text-dim mb-1.5">ทางลัดการปัด (rounding path)</div>
          <ol className="space-y-1">
            {item.path.map((s, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-2 font-mono text-sm">
                <span className="text-text-dim/70 text-[11px]">{i + 1}.</span>
                <span className="text-text">{s.text}</span>
                {s.note && <span className="font-sans text-[11px] text-text-dim">— {s.note}</span>}
              </li>
            ))}
          </ol>
        </div>
        <ul className="grid gap-1 text-xs">
          {item.options.map((o, i) => (
            <li
              key={i}
              className={clsx(
                'rounded-md border px-2 py-1 leading-snug',
                o.isCorrect ? 'border-correct/40 bg-correct/5 text-text' : selected === i ? 'border-wrong/40 bg-wrong/5 text-text' : 'border-border text-text-dim',
              )}
            >
              <span className={clsx('font-mono font-semibold mr-1.5', o.isCorrect ? 'text-correct' : selected === i ? 'text-wrong' : '')}>
                {LETTERS[i]} {o.label}
              </span>
              {o.note}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 border-t border-border pt-3">
        <NumberLine item={item} selected={selected} animate={animate} />
      </div>
    </div>
  );
}
