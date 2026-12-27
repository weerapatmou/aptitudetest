import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import { MOCK_LEVEL_LABEL, PartShell, makePartResult, type PartProps, type PartResult, type Pro1Level, type Pro1Mode } from '@/pro1';
import { mockPart } from '@/mock';
import type { SolidItem } from './types';
import { Board } from './Board';
import { ItemReview } from './ItemReview';
import { K, planItem, sessionPlan } from './generate/item';
import { LETTERS } from './review';

export const SPEC = mockPart('solid-nets');

/** Level names for this booklet format (Normal = the booklet, not Pro 1). */
export { MOCK_LEVEL_LABEL };
/** Items in one practice round. */
export const PRACTICE_COUNT = 10;

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Scroll to the top (skipped under jsdom, which does not implement it). */
export function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

const KEY_TO_OPTION: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, e: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };

/**
 * A session's items, built on demand: item i is generated the first time it
 * is needed, and the rest fill in one per tick in the background, so the
 * first item shows at once even on a slow phone.
 */
export function useSessionItems(level: Pro1Level, seed: number, count: number) {
  const plan = useMemo(() => sessionPlan(level, seed, count), [level, seed, count]);
  const cache = useRef(new Map<number, SolidItem>());
  const planRef = useRef(plan);
  if (planRef.current !== plan) {
    planRef.current = plan;
    cache.current = new Map();
  }
  const get = useCallback(
    (i: number): SolidItem => {
      let it = cache.current.get(i);
      if (!it) {
        it = planItem(plan, i);
        cache.current.set(i, it);
      }
      return it;
    },
    [plan],
  );
  useEffect(() => {
    let i = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const tick = () => {
      while (i < count && cache.current.has(i)) i++;
      if (i >= count) return;
      get(i);
      timer = setTimeout(tick, 0);
    };
    timer = setTimeout(tick, 30);
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [get, count]);
  return get;
}

/**
 * Runs one Solid Nets set, one item per screen.
 * - practice: answer → instant key + review (fold replay, a line per option), no countdown;
 * - exam / simulation: the real count and time, no feedback, answers can be
 *   changed or left blank, auto-submit at time-out; picking moves on. After
 *   finishing, the component stays mounted and shows the item-by-item review.
 */
export function SolidRun({
  getItem,
  total,
  mode,
  level,
  onFinish,
  onHome,
  onAnswer,
  doneHeader,
}: {
  getItem: (i: number) => SolidItem;
  total: number;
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
  const reduced = !!useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [result, setResult] = useState<PartResult | null>(null);
  const finished = result !== null;

  const startRef = useRef(now());
  const enterRef = useRef(now());
  const msRef = useRef<number[]>(Array(total).fill(0));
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
    const outcomes = a.map((x, i) => ({
      correct: x === null || x === undefined ? null : x === getItem(i).correctIndex,
      ms: Math.round(msRef.current[i] ?? 0),
    }));
    const elapsed = (now() - startRef.current) / 1000;
    const r = makePartResult('solid-nets', outcomes, timed ? Math.min(SPEC.seconds, elapsed) : elapsed, K, { level });
    setResult(r);
    onFinish(r);
    toTop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getItem, timed, level, onFinish]);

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
      if (!timed) {
        if (answersRef.current[i] !== null) return;
        setAnswers((a) => a.map((v, k) => (k === i ? c : v)));
        onAnswer?.(c === getItem(i).correctIndex);
        return;
      }
      setAnswers((a) => a.map((v, k) => (k === i ? c : v)));
      if (i < total - 1) go(i + 1);
    },
    [getItem, timed, total, go, onAnswer],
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
  const badge = mode === 'practice' ? `ฝึก · ${MOCK_LEVEL_LABEL[level]}` : mode === 'exam' ? 'สอบเสมือนจริง' : 'จำลองสอบ';
  const shell = {
    prefix: 'ข้อสอบเก่า · ',
    title: SPEC.title,
    thai: SPEC.thai,
    badge,
    limitSec: timed ? SPEC.seconds : null,
    done: answered,
    total,
    onHome,
    homeLabel: '← Aptitude Practice',
  };

  if (result) {
    return (
      <PartShell {...shell} running={false} onExpire={() => {}}>
        {doneHeader?.(result)}
        <ReviewList getItem={getItem} answers={answers} />
      </PartShell>
    );
  }

  const item = getItem(idx);
  const sel = answers[idx] ?? null;
  const revealedHere = !timed && sel !== null;
  return (
    <PartShell {...shell} running onExpire={finish} onSubmit={finish} submitLabel={timed ? 'ส่งคำตอบ' : 'จบการฝึก'}>
      <div className="mb-2 md:mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="font-display text-lg md:text-xl">
          ข้อ {idx + 1}
          <span className="text-text-dim text-sm"> / {total}</span>
        </span>
        <span className="text-xs md:text-sm text-text-dim">พับรูปคลี่แล้วได้ทรงใด</span>
        <span className="ml-auto hidden md:inline text-xs text-text-dim">
          กด A–E หรือ 1–5{timed ? ' · ← → เปลี่ยนข้อ' : ' · Enter ข้อต่อไป'}
        </span>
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
            <button type="button" onClick={next} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90">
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
    <div className="mt-3 md:mt-4 flex items-center gap-2">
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
      <button type="button" className={btn} disabled={idx === total - 1} onClick={() => onGo(idx + 1)} aria-label="ข้อถัดไป">
        →
      </button>
    </div>
  );
}

/** Every item revealed, with its fold replay on demand. */
export function ReviewList({ getItem, answers }: { getItem: (i: number) => SolidItem; answers: (number | null)[] }) {
  return (
    <section className="mt-6" aria-label="เฉลยรายข้อ">
      <h2 className="font-display text-xl">เฉลยรายข้อ</h2>
      <div className="mt-3 flex flex-col gap-8">
        {answers.map((a, i) => {
          const it = getItem(i);
          return (
            <div key={it.id}>
              <div className="mb-2 text-sm text-text-dim">
                <b className="text-text">ข้อ {i + 1}</b>
              </div>
              <ItemReview item={it} index={i} selected={a ?? null} compact replayOnDemand />
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** One real-format Solid Nets run (25 items, 8:00, level Normal), for a full simulation and the standalone exam. */
export function SolidNetsPart({ seed, mode, level, onFinish }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const count = mode === 'practice' ? PRACTICE_COUNT : SPEC.items;
  const getItem = useSessionItems(lv, seed >>> 0, count);
  return <SolidRun getItem={getItem} total={count} mode={mode} level={lv} onFinish={onFinish} />;
}
