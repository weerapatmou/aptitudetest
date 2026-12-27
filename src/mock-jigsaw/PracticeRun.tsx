import { useCallback, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartShell, makePartResult, type ItemOutcome, type Pro1Level } from '@/pro1';
import { mockPart } from '@/mock';
import { reportResult } from '@/shared/progress';
import { K, LEVEL_NAME, PART_ID, TEST_ID, type JigsawItem } from './types';
import { ItemRow } from './ItemRow';
import { ItemReview } from './ItemReview';
import { optionKey, useHotkeys } from './useHotkeys';
import type { RunEnd } from './ExamRun';

const SPEC = mockPart('jigsaw');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Practice: one item at a time, no countdown (the header shows time used).
 * Answering shows the answer at once with the assembly animation and why
 * each wrong figure fails; Enter / → / the button moves on. "จบ" ends early;
 * unanswered items count as blank.
 */
export function PracticeRun({
  get,
  total,
  level,
  onHome,
  onDone,
  after,
  report = true,
}: {
  get: (i: number) => JigsawItem;
  total: number;
  level: Pro1Level;
  onHome?: () => void;
  onDone?: (end: RunEnd) => void;
  after: (end: RunEnd) => ReactNode;
  /** Report each answered item to the home dashboard (off inside the simulation). */
  report?: boolean;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(total).fill(null));
  const [cur, setCur] = useState(0);
  const [done, setDone] = useState<RunEnd | null>(null);
  const startRef = useRef(now());
  const shownAt = useRef(now());
  const msRef = useRef<number[]>(Array(total).fill(0));
  const answersRef = useRef(answers);
  const finishedRef = useRef(false);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const final = answersRef.current;
    const outcomes: ItemOutcome[] = final.map((a, i) => ({
      correct: a === null ? null : a === get(i).answer,
      ms: Math.round(msRef.current[i]!),
    }));
    const end: RunEnd = { result: makePartResult(PART_ID, outcomes, (now() - startRef.current) / 1000, K), answers: final, ms: msRef.current.slice() };
    setDone(end);
    onDone?.(end);
  }, [get, onDone]);

  const item = get(cur);
  const revealed = answers[cur] !== null && answers[cur] !== undefined;

  const pick = useCallback(
    (i: number) => {
      if (finishedRef.current || answersRef.current[cur] !== null) return;
      msRef.current[cur] = now() - shownAt.current;
      const next = answersRef.current.map((v, j) => (j === cur ? i : v));
      answersRef.current = next;
      setAnswers(next);
      if (report) reportResult(TEST_ID, i === get(cur).answer ? 1 : 0, 1);
    },
    [cur, get, report],
  );

  const next = useCallback(() => {
    if (cur >= total - 1) {
      finish();
      return;
    }
    setCur(cur + 1);
    shownAt.current = now();
  }, [cur, total, finish]);

  useHotkeys(!done, (e) => {
    const o = optionKey(e);
    if (!revealed && o !== null) {
      e.preventDefault();
      pick(o);
    } else if (revealed && (e.key === 'Enter' || e.key === 'ArrowRight')) {
      e.preventDefault();
      next();
    }
  });

  const picked = answers[cur] ?? null;
  const answered = answers.filter((a) => a !== null).length;
  const right = answers.filter((a, i) => a !== null && a === get(i).answer).length;

  return (
    <PartShell
      prefix="ข้อสอบเก่า · "
      title={SPEC.title}
      thai={SPEC.thai}
      badge={`ฝึก · ${LEVEL_NAME[level]}`}
      limitSec={null}
      running={!done}
      onExpire={() => {}}
      done={answered}
      total={total}
      onSubmit={done ? undefined : finish}
      submitLabel="จบ"
      onHome={onHome}
    >
      {done ? (
        after(done)
      ) : (
        <div className="mx-auto max-w-6xl" data-testid="practice-item">
          <div className="flex items-baseline justify-between text-sm text-text-dim">
            <span>
              ข้อ <b className="text-text">{cur + 1}</b> / {total} · ถูก {right}
            </span>
            <span className="hidden md:inline">{revealed ? 'Enter หรือ → ไปข้อต่อไป' : 'กด A–E หรือ 1–5 เพื่อตอบ'}</span>
          </div>
          {!revealed ? (
            <div className="mt-2">
              <ItemRow item={item} picked={picked} onPick={pick} />
            </div>
          ) : (
            <div className="mt-2 rounded-2xl border border-border bg-bg-card p-3" data-testid="practice-feedback">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span className={clsx('text-lg font-semibold', picked === item.answer ? 'text-correct' : 'text-wrong')}>
                  {picked === item.answer ? 'ถูกต้อง' : 'ยังไม่ถูก'}
                </span>
                <button onClick={next} className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90">
                  {cur < total - 1 ? 'ข้อต่อไป →' : 'ดูสรุป'}
                </button>
              </div>
              <ItemReview item={item} picked={picked} ms={msRef.current[cur]} animate />
            </div>
          )}
        </div>
      )}
    </PartShell>
  );
}
