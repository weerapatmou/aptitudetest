import { useCallback, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartShell, LEVEL_LABEL, makePartResult, pro1Part, type ItemOutcome, type PartResult, type Pro1Level } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { K, TEST_ID, type Item } from './types';
import { SeriesRow } from './SeriesRow';
import { OptionButtons } from './OptionButtons';
import { ItemReview } from './ItemReview';
import { optionKey, useHotkeys } from './useHotkeys';

const SPEC = pro1Part('number-series');
const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/**
 * Practice: one item at a time, no countdown (the header shows time used).
 * Answering reveals the answer at once with the worked steps, the rule and
 * why each wrong option is wrong; Enter / → / the button moves on. "จบ"
 * ends early; unanswered items count as blank.
 */
export function PracticeRun({
  items,
  level,
  onHome,
  onDone,
  after,
  report = true,
}: {
  items: Item[];
  level: Pro1Level;
  onHome?: () => void;
  onDone?: (result: PartResult, answers: (number | null)[]) => void;
  after: (result: PartResult, answers: (number | null)[]) => ReactNode;
  /** Report each answered item to the home dashboard (off inside the simulation). */
  report?: boolean;
}) {
  const total = items.length;
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [cur, setCur] = useState(0);
  const [done, setDone] = useState<{ result: PartResult; answers: (number | null)[] } | null>(null);
  const startRef = useRef(now());
  const shownAt = useRef(now());
  const msRef = useRef<number[]>(items.map(() => 0));
  const answersRef = useRef(answers);
  const finishedRef = useRef(false);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const final = answersRef.current;
    const outcomes: ItemOutcome[] = items.map((it, i) => ({
      correct: final[i] === null ? null : final[i] === it.answer,
      ms: Math.round(msRef.current[i]!),
    }));
    const result = makePartResult('number-series', outcomes, (now() - startRef.current) / 1000, K);
    setDone({ result, answers: final });
    onDone?.(result, final);
  }, [items, onDone]);

  const revealed = answers[cur] !== null && answers[cur] !== undefined;

  const pick = useCallback(
    (i: number) => {
      if (finishedRef.current || answersRef.current[cur] !== null) return;
      msRef.current[cur] = now() - shownAt.current;
      const next = answersRef.current.map((v, j) => (j === cur ? i : v));
      answersRef.current = next;
      setAnswers(next);
      if (report) reportResult(TEST_ID, i === items[cur]!.answer ? 1 : 0, 1);
    },
    [cur, items, report],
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

  const item = items[cur]!;
  const picked = answers[cur] ?? null;
  const answered = answers.filter((a) => a !== null).length;
  const right = items.filter((it, i) => answers[i] === it.answer).length;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={`ฝึก · ${LEVEL_LABEL[level]}`}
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
        after(done.result, done.answers)
      ) : (
        <div className="mx-auto max-w-4xl" data-testid="practice-item">
          <div className="flex items-baseline justify-between text-sm text-text-dim">
            <span>
              ข้อ <b className="text-text">{cur + 1}</b> / {total} · ถูก {right}
            </span>
            <span className="hidden md:inline">{revealed ? 'Enter หรือ → ไปข้อต่อไป' : 'กด 1–5 หรือ A–E เพื่อตอบ'}</span>
          </div>
          <div className="mt-2 rounded-2xl border border-border bg-bg-card px-3 py-6 md:px-6 md:py-10">
            <SeriesRow item={item} reveal={revealed} />
          </div>
          <div className="mt-4">
            <OptionButtons item={item} picked={picked} reveal={revealed} onPick={pick} disabled={revealed} />
          </div>
          {revealed && (
            <div className="mt-4 rounded-2xl border border-border bg-bg-card p-4" data-testid="practice-feedback">
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <span className={clsx('text-lg font-semibold', picked === item.answer ? 'text-correct' : 'text-wrong')}>
                  {picked === item.answer ? 'ถูกต้อง' : 'ยังไม่ถูก'}
                </span>
                <button
                  onClick={next}
                  className="ml-auto rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                  {cur < total - 1 ? 'ข้อต่อไป →' : 'ดูสรุป'}
                </button>
              </div>
              <ItemReview item={item} picked={picked} animate />
            </div>
          )}
        </div>
      )}
    </PartShell>
  );
}
