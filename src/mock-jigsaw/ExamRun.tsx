import { useCallback, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartShell, makePartResult, type ItemOutcome, type PartResult } from '@/pro1';
import { mockPart } from '@/mock';
import { K, PART_ID, type JigsawItem } from './types';
import { ItemRow } from './ItemRow';
import { optionKey, useHotkeys } from './useHotkeys';

const SPEC = mockPart('jigsaw');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

export type RunEnd = { result: PartResult; answers: (number | null)[]; ms: number[] };

/**
 * One timed run at the booklet's count and time: one item per screen (the
 * pieces, then A–E in one row), answer with a tap or A–E / 1–5 (moves on),
 * skip and go back with the arrows or the item strip, change answers freely.
 * No feedback and no animation. Ends once, on submit or time-out.
 */
export function ExamRun({
  get,
  total,
  badge,
  onHome,
  onDone,
  after,
}: {
  get: (i: number) => JigsawItem;
  total: number;
  badge: string;
  onHome?: () => void;
  onDone: (end: RunEnd) => void;
  after: (end: RunEnd) => ReactNode;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [cur, setCur] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<RunEnd | null>(null);
  const startRef = useRef(now());
  const enterRef = useRef(now());
  const msRef = useRef<number[]>(Array(total).fill(0));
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
    const outcomes: ItemOutcome[] = final.map((a, i) => ({
      correct: a === null ? null : a === get(i).answer,
      ms: Math.round(msRef.current[i]!),
    }));
    const elapsed = Math.min(SPEC.seconds, (t - startRef.current) / 1000);
    const end: RunEnd = { result: makePartResult(PART_ID, outcomes, elapsed, K), answers: final, ms: msRef.current.slice() };
    setConfirm(false);
    setDone(end);
    onDone(end);
  }, [get, onDone]);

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

  return (
    <PartShell
      prefix="ข้อสอบเก่า · "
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
        after(done)
      ) : (
        <div className="mx-auto max-w-6xl" data-testid="exam-item">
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
              ข้อ <b className="text-text">{cur + 1}</b> / {total} · รูปไหนต่อจากชิ้นส่วนทางซ้ายได้พอดี
            </span>
            <span className="hidden md:inline">กด A–E หรือ 1–5 เพื่อตอบ · ← → เลื่อนข้อ</span>
          </div>
          <div className="mt-2">
            <ItemRow item={get(cur)} picked={answers[cur] ?? null} onPick={pick} />
          </div>
          <div className="mt-4 flex items-center justify-between">
            <button onClick={() => go(cur - 1)} disabled={cur === 0} className="rounded-lg border border-border px-3 py-2 text-sm disabled:opacity-40">
              ← ก่อนหน้า
            </button>
            <button onClick={() => (cur < total - 1 ? go(cur + 1) : setConfirm(true))} className="rounded-lg border border-border px-3 py-2 text-sm">
              {cur < total - 1 ? 'ข้าม →' : 'ส่งคำตอบ'}
            </button>
          </div>
          <nav className="mt-4 flex flex-wrap justify-center gap-1.5" aria-label="ไปยังข้อ">
            {answers.map((a, i) => (
              <button
                key={i}
                onClick={() => go(i)}
                aria-label={`ข้อ ${i + 1}${a !== null ? ' (ตอบแล้ว)' : ''}`}
                aria-current={i === cur ? 'step' : undefined}
                className={clsx(
                  'h-8 w-8 rounded-md border text-xs tabular-nums',
                  i === cur ? 'border-accent text-accent' : 'border-border text-text-dim',
                  a !== null && 'bg-accent/15',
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
