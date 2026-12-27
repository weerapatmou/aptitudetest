import { useCallback, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartShell, makePartResult, pro1Part, type ItemOutcome, type PartResult } from '@/pro1';
import { K, type Item } from './types';
import { SeriesRow } from './SeriesRow';
import { OptionButtons } from './OptionButtons';
import { optionKey, useHotkeys } from './useHotkeys';

const SPEC = pro1Part('number-series');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * One timed run at the real count and time: one item per screen, answer with
 * a tap or 1–5 / A–E (moves on to the next item), skip and go back with the
 * arrows or the item strip, change answers freely. No feedback and no
 * animation. Ends once, on submit or time-out; the shell's clock stops and
 * `after` (the review, plus a score card in the standalone exam) replaces the
 * items in the same page.
 */
export function ExamRun({
  items,
  badge,
  onHome,
  onDone,
  after,
}: {
  items: Item[];
  badge: string;
  onHome?: () => void;
  onDone: (result: PartResult, answers: (number | null)[]) => void;
  after: (result: PartResult, answers: (number | null)[]) => ReactNode;
}) {
  const total = items.length;
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [cur, setCur] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<{ result: PartResult; answers: (number | null)[] } | null>(null);
  const startRef = useRef(now());
  const enterRef = useRef(now());
  const msRef = useRef<number[]>(items.map(() => 0));
  const curRef = useRef(0);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const finishedRef = useRef(false);

  const go = useCallback(
    (to: number) => {
      const t = now();
      msRef.current[curRef.current]! += t - enterRef.current;
      enterRef.current = t;
      const next = Math.max(0, Math.min(total - 1, to));
      curRef.current = next;
      setCur(next);
    },
    [total],
  );

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const t = now();
    msRef.current[curRef.current]! += t - enterRef.current;
    const final = answersRef.current;
    const outcomes: ItemOutcome[] = items.map((it, i) => ({
      correct: final[i] === null ? null : final[i] === it.answer,
      ms: Math.round(msRef.current[i]!),
    }));
    const elapsed = Math.min(SPEC.seconds, (t - startRef.current) / 1000);
    const result = makePartResult('number-series', outcomes, elapsed, K);
    setConfirm(false);
    setDone({ result, answers: final });
    onDone(result, final);
  }, [items, onDone]);

  const pick = useCallback(
    (i: number) => {
      if (finishedRef.current) return;
      const at = curRef.current;
      const next = answersRef.current.map((v, j) => (j === at ? i : v));
      answersRef.current = next;
      setAnswers(next);
      if (at < total - 1) go(at + 1);
    },
    [go, total],
  );

  useHotkeys(!done, (e) => {
    const o = optionKey(e);
    if (o !== null) {
      e.preventDefault();
      pick(o);
    } else if (e.key === 'ArrowRight') go(curRef.current + 1);
    else if (e.key === 'ArrowLeft') go(curRef.current - 1);
    else if (e.key === 'Enter' && confirm) finish();
    else if (e.key === 'Escape') setConfirm(false);
  });

  const answered = answers.filter((a) => a !== null).length;
  const item = items[cur]!;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={SPEC.seconds}
      running={!done}
      onExpire={finish}
      done={answered}
      total={total}
      onSubmit={done ? undefined : () => setConfirm(true)}
      onHome={onHome}
    >
      {done ? (
        after(done.result, done.answers)
      ) : (
        <div className="mx-auto max-w-4xl" data-testid="exam-item">
          {confirm && (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-accent/40 bg-accent/5 p-3 text-sm" role="alertdialog" aria-label="ยืนยันส่งคำตอบ">
              <span>
                {answered < total ? `ยังไม่ได้ตอบ ${total - answered} ข้อ — ` : ''}ส่งคำตอบเลยไหม? ส่งแล้วแก้ไม่ได้
              </span>
              <div className="ml-auto flex gap-2">
                <button onClick={() => setConfirm(false)} className="rounded-lg border border-border px-3 py-1.5">
                  ทำต่อ
                </button>
                <button onClick={finish} className="rounded-lg bg-accent px-3 py-1.5 font-medium text-white">
                  ส่งเลย
                </button>
              </div>
            </div>
          )}
          <div className="flex items-baseline justify-between text-sm text-text-dim">
            <span>
              ข้อ <b className="text-text">{cur + 1}</b> / {total}
            </span>
            <span className="hidden md:inline">กด 1–5 หรือ A–E เพื่อตอบ · ← → เลื่อนข้อ</span>
          </div>
          <div className="mt-2 rounded-2xl border border-border bg-bg-card px-3 py-6 md:px-6 md:py-10">
            <SeriesRow item={item} />
          </div>
          <div className="mt-4">
            <OptionButtons item={item} picked={answers[cur] ?? null} onPick={pick} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <button
              onClick={() => go(cur - 1)}
              disabled={cur === 0}
              className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40"
            >
              ← ก่อนหน้า
            </button>
            <button
              onClick={() => (cur < total - 1 ? go(cur + 1) : setConfirm(true))}
              className="rounded-lg border border-border px-3 py-2 text-sm"
            >
              {cur < total - 1 ? 'ข้าม →' : 'ส่งคำตอบ'}
            </button>
          </div>
          <nav className="mt-4 flex flex-wrap justify-center gap-1.5" aria-label="ไปยังข้อ">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`ข้อ ${i + 1}${answers[i] !== null ? ' (ตอบแล้ว)' : ''}`}
                aria-current={i === cur ? 'step' : undefined}
                className={clsx(
                  'h-8 w-8 rounded-md border text-xs tabular-nums',
                  i === cur ? 'border-accent text-accent' : 'border-border text-text-dim',
                  answers[i] !== null && 'bg-accent/15',
                )}
              >
                {i + 1}
              </button>
            ))}
          </nav>
        </div>
      )}
    </PartShell>
  );
}
