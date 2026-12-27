import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import {
  LEVEL_LABEL,
  PartShell,
  makePartResult,
  pro1Part,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Mode,
} from '@/pro1';
import type { BoxItem } from './types';
import { Board } from './Board';
import { ItemReview } from './ItemReview';
import { K, generateSession } from './generate/item';
import { LETTERS } from './review';

export const SPEC = pro1Part('box-folding');
/** Items in one practice round. */
export const PRACTICE_COUNT = 12;

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Scroll to the top (skipped under jsdom, which does not implement it). */
export function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

const KEY_TO_OPTION: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };

/**
 * Runs one Box Folding set, one item per screen.
 * - practice: answer → instant key + review (fold replay, a line per option), no countdown;
 * - exam / simulation: the real count and time, no feedback, answers can be
 *   changed or left blank, auto-submit at time-out; picking moves on to the
 *   next item. After finishing, the component stays mounted and shows the
 *   full item-by-item review (the simulation host reveals it at the end).
 */
export function BoxRun({
  items,
  mode,
  level,
  onFinish,
  onHome,
  onAnswer,
  doneHeader,
}: {
  items: BoxItem[];
  mode: Pro1Mode;
  level: Pro1Level;
  onFinish: (r: PartResult) => void;
  onHome?: () => void;
  /** Practice: called once per answered item. */
  onAnswer?: (correct: boolean) => void;
  /** Shown above the review once finished (standalone page: score card and buttons). */
  doneHeader?: (r: PartResult) => ReactNode;
}) {
  const timed = mode !== 'practice';
  const total = items.length;
  const reduced = !!useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [result, setResult] = useState<PartResult | null>(null);
  const finished = result !== null;

  const startRef = useRef(now());
  const enterRef = useRef(now());
  const msRef = useRef<number[]>(items.map(() => 0));
  const firedRef = useRef(false);
  const idxRef = useRef(idx);
  idxRef.current = idx;
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const bank = () => {
    const t = now();
    msRef.current[idxRef.current] = (msRef.current[idxRef.current] ?? 0) + (t - enterRef.current);
    enterRef.current = t;
  };

  const finish = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    bank();
    const a = answersRef.current;
    const outcomes = items.map((it, i) => ({
      correct: a[i] === null || a[i] === undefined ? null : a[i] === it.correctIndex,
      ms: Math.round(msRef.current[i] ?? 0),
    }));
    const elapsed = (now() - startRef.current) / 1000;
    const r = makePartResult('box-folding', outcomes, timed ? Math.min(SPEC.seconds, elapsed) : elapsed, K, { level });
    setResult(r);
    onFinish(r);
    toTop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, timed, level, onFinish]);

  const go = useCallback(
    (i: number) => {
      if (i < 0 || i >= total || i === idxRef.current) return;
      bank();
      setIdx(i);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [total],
  );

  const pick = useCallback(
    (c: number) => {
      if (firedRef.current) return;
      const i = idxRef.current;
      const item = items[i]!;
      if (!timed) {
        if (answersRef.current[i] !== null) return;
        setAnswers((a) => a.map((v, k) => (k === i ? c : v)));
        onAnswer?.(c === item.correctIndex);
        return;
      }
      setAnswers((a) => a.map((v, k) => (k === i ? c : v)));
      if (i < total - 1) go(i + 1);
    },
    [items, timed, total, go, onAnswer],
  );

  const next = useCallback(() => {
    const i = idxRef.current;
    if (answersRef.current[i] === null) return;
    if (i < total - 1) {
      go(i + 1);
      toTop();
    } else finish();
  }, [total, go, finish]);

  useEffect(() => {
    if (finished) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key.toLowerCase();
      if (k in KEY_TO_OPTION) {
        e.preventDefault();
        pick(KEY_TO_OPTION[k]!);
      } else if (timed && e.key === 'ArrowRight') go(idxRef.current + 1);
      else if (timed && e.key === 'ArrowLeft') go(idxRef.current - 1);
      else if (!timed && e.key === 'Enter') {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, pick, go, next, timed]);

  const answered = answers.filter((a) => a !== null).length;
  const badge = mode === 'practice' ? `ฝึก · ${LEVEL_LABEL[level]}` : mode === 'exam' ? 'สอบเสมือนจริง' : 'จำลองสอบ Pro 1';
  const shell = {
    title: SPEC.title,
    thai: SPEC.thai,
    badge,
    limitSec: timed ? SPEC.seconds : null,
    done: answered,
    total,
    onHome,
  };

  if (result) {
    return (
      <PartShell {...shell} running={false} onExpire={() => {}}>
        {doneHeader?.(result)}
        <ReviewList items={items} answers={answers} />
      </PartShell>
    );
  }

  const item = items[idx]!;
  const sel = answers[idx] ?? null;
  const revealedHere = !timed && sel !== null;
  return (
    <PartShell
      {...shell}
      running
      onExpire={finish}
      onSubmit={finish}
      submitLabel={timed ? 'ส่งคำตอบ' : 'จบการฝึก'}
    >
      <div className="mb-2 md:mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-lg md:text-xl">
          ข้อ {idx + 1}
          <span className="text-text-dim text-sm"> / {total}</span>
        </span>
        <span className="text-xs md:text-sm text-text-dim">พับรูปคลี่แล้วได้กล่องใด</span>
        <span className="ml-auto hidden md:inline text-xs text-text-dim">กด A–D หรือ 1–4{timed ? ' · ← → เปลี่ยนข้อ' : ' · Enter ข้อต่อไป'}</span>
      </div>
      {revealedHere ? (
        <ItemReview key={item.id} item={item} index={idx} selected={sel} autoPlay={!reduced} />
      ) : (
        <Board item={item} selected={sel} revealed={false} onPick={pick} />
      )}
      {timed ? (
        <ExamNav idx={idx} answers={answers} onGo={go} />
      ) : (
        <div className="mt-4 flex items-center justify-end gap-3">
          {sel === null ? (
            <span className="text-xs text-text-dim">เลือกคำตอบเพื่อดูเฉลย</span>
          ) : (
            <button
              type="button"
              onClick={next}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              {idx < total - 1 ? 'ข้อต่อไป →' : 'ดูสรุป →'}
            </button>
          )}
        </div>
      )}
    </PartShell>
  );
}

function ExamNav({ idx, answers, onGo }: { idx: number; answers: (number | null)[]; onGo: (i: number) => void }) {
  const total = answers.length;
  const btn = 'rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40 enabled:hover:bg-bg-card-hover';
  return (
    <div className="mt-3 md:mt-5 flex items-center gap-2">
      <button type="button" className={btn} disabled={idx === 0} onClick={() => onGo(idx - 1)} aria-label="ข้อก่อนหน้า">
        ←
      </button>
      <div className="flex flex-1 flex-wrap justify-center gap-1" aria-label="ไปยังข้อ">
        {answers.map((a, i) => (
          <button
            key={i}
            type="button"
            onClick={() => onGo(i)}
            aria-label={`ข้อ ${i + 1}${a !== null ? ` (ตอบ ${LETTERS[a]})` : ''}`}
            aria-current={i === idx}
            className={clsx(
              'h-3 w-3 md:h-4 md:w-4 rounded-sm border',
              i === idx ? 'border-accent ring-2 ring-accent/40' : 'border-border-strong',
              a !== null ? 'bg-accent/70' : 'bg-bg-card',
            )}
          />
        ))}
      </div>
      <button
        type="button"
        className={btn}
        disabled={idx === total - 1}
        onClick={() => onGo(idx + 1)}
        aria-label="ข้อถัดไป"
      >
        →
      </button>
    </div>
  );
}

/** Every item revealed, with its fold replay on demand. */
export function ReviewList({ items, answers }: { items: BoxItem[]; answers: (number | null)[] }) {
  return (
    <section className="mt-6" aria-label="เฉลยรายข้อ">
      <h2 className="font-display text-xl">เฉลยรายข้อ</h2>
      <div className="mt-3 flex flex-col gap-8">
        {items.map((it, i) => (
          <div key={it.id} id={`box-review-${i}`}>
            <div className="mb-2 text-sm text-text-dim">
              <b className="text-text">ข้อ {i + 1}</b>
            </div>
            <ItemReview item={it} index={i} selected={answers[i] ?? null} compact replayOnDemand />
          </div>
        ))}
      </div>
    </section>
  );
}

/** One real-format Box Folding run, for the full Pro 1 simulation (and the standalone exam). */
export function BoxFoldingPart({ seed, mode, level, onFinish }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const count = mode === 'practice' ? PRACTICE_COUNT : SPEC.items;
  const items = useMemo(() => generateSession(lv, seed >>> 0, count), [lv, seed, count]);
  return <BoxRun items={items} mode={mode} level={lv} onFinish={onFinish} />;
}
