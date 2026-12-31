// A one-page multiple-choice sheet: every question on one scrolling page, a
// question-number panel to jump around, "Answered x/N" and a count-up clock.
// Click a chosen option again to clear it. Submit any time; the result uses
// +1 per right, −2 per wrong, 0 per blank, never below 0, and the sheet then
// marks every item (the right option in green, a wrong pick in red).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { fmtClock } from '@/shared/exam';
import { ResultHeader } from '@/shared/ResultMascot';

export type McqItem = {
  key: string;
  /** The question itself (shown under "ข้อ n"). */
  body: ReactNode;
  options: string[];
  /** Index of the right option. */
  correct: number;
  /** Shown after submit when the right option is "None" (the real answer). */
  actual?: string;
  /** Optional picture per option (drawn in the button above its letter). */
  art?: ReactNode[];
  /** Extra explanation shown under the item after submit. */
  review?: ReactNode;
};

export type McqResult = {
  right: number;
  wrong: number;
  blank: number;
  total: number;
  score: number;
  elapsedSec: number;
  answers: (number | null)[];
};

export const RIGHT_POINTS = 1;
export const WRONG_POINTS = -2;

/** +1 right, −2 wrong, 0 blank, floored at 0. */
export function sheetScore(right: number, wrong: number): number {
  return Math.max(0, right * RIGHT_POINTS + wrong * WRONG_POINTS);
}

export function gradeSheet(items: McqItem[], answers: (number | null)[], elapsedSec: number): McqResult {
  let right = 0;
  let wrong = 0;
  let blank = 0;
  items.forEach((it, i) => {
    const a = answers[i];
    if (a === null || a === undefined) blank++;
    else if (a === it.correct) right++;
    else wrong++;
  });
  return { right, wrong, blank, total: items.length, score: sheetScore(right, wrong), elapsedSec, answers };
}

const LETTERS = 'abcdefghij';

export function McqSheet({
  items,
  onSubmit,
  onNew,
  columns = 1,
}: {
  items: McqItem[];
  onSubmit: (r: McqResult) => void;
  onNew: () => void;
  /** Options laid out in this many columns (1 = stacked). */
  columns?: 1 | 2 | 4 | 5;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [result, setResult] = useState<McqResult | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const t0 = useRef(performance.now());

  useEffect(() => {
    if (result) return;
    const id = window.setInterval(() => setElapsed((performance.now() - t0.current) / 1000), 500);
    return () => window.clearInterval(id);
  }, [result]);

  const answered = answers.filter((a) => a !== null).length;

  const pick = (qi: number, oi: number) => {
    if (result) return;
    setAnswers((prev) => prev.map((a, i) => (i === qi ? (a === oi ? null : oi) : a)));
  };

  const submit = () => {
    if (result) return;
    if (answered < items.length && !window.confirm(`ยังไม่ได้ตอบ ${items.length - answered} ข้อ ส่งเลยไหม? (ข้อที่เว้นได้ 0 คะแนน)`)) return;
    const r = gradeSheet(items, answers, (performance.now() - t0.current) / 1000);
    setResult(r);
    onSubmit(r);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jump = (i: number) => document.getElementById(`mcq-q-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  return (
    <div className="flex gap-4 items-start">
      <div className="flex-1 min-w-0 space-y-3">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-card/95 backdrop-blur px-4 py-2.5 font-mono text-xs">
          <span className="text-text">
            ตอบแล้ว <strong className="tabular-nums">{answered}</strong>/{items.length}
          </span>
          <span className="text-text-dim tabular-nums">⏱ {fmtClock(result ? result.elapsedSec : elapsed)}</span>
          {result ? (
            <button onClick={onNew} className="px-3 py-1.5 rounded-lg bg-accent text-bg font-semibold">
              ชุดใหม่
            </button>
          ) : (
            <button onClick={submit} className="px-3 py-1.5 rounded-lg bg-accent text-bg font-semibold">
              ส่งคำตอบ
            </button>
          )}
        </div>

        {result && <ResultCard r={result} />}

        {!result && <p className="text-[11px] text-text-dim px-1">แตะตัวเลือกเดิมอีกครั้งเพื่อล้างคำตอบ</p>}

        {items.map((it, qi) => {
          const a = answers[qi];
          return (
            <section key={it.key} id={`mcq-q-${qi}`} className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
              <h3 className="font-display text-sm font-medium text-text-dim mb-3">ข้อ {qi + 1}</h3>
              <div className="mb-4">{it.body}</div>
              <div
                className={clsx(
                  'grid gap-2',
                  columns === 5 ? 'grid-cols-5' : columns === 4 ? 'grid-cols-2 md:grid-cols-4' : columns === 2 ? 'grid-cols-2' : 'grid-cols-1',
                )}
              >
                {it.options.map((o, oi) => {
                  const chosen = a === oi;
                  const isRight = result && oi === it.correct;
                  const isWrongPick = result && chosen && oi !== it.correct;
                  return (
                    <button
                      key={oi}
                      type="button"
                      onClick={() => pick(qi, oi)}
                      aria-pressed={chosen}
                      disabled={!!result}
                      className={clsx(
                        'text-left px-3 py-2 rounded-lg border font-mono text-sm transition',
                        isRight
                          ? 'border-correct bg-correct/15 text-text'
                          : isWrongPick
                            ? 'border-wrong bg-wrong/15 text-text'
                            : chosen
                              ? 'border-accent bg-accent text-bg'
                              : 'border-border bg-bg text-text hover:bg-bg-card-hover',
                      )}
                    >
                      {it.art?.[oi] !== undefined ? (
                        <span className="flex flex-col items-center gap-1">
                          {it.art[oi]}
                          <span>{LETTERS[oi]}){o ? ` ${o}` : ''}</span>
                        </span>
                      ) : (
                        <>
                          {LETTERS[oi]}) {o}
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
              {result && it.actual && (
                <p className="mt-2 text-xs font-mono text-text-dim">(คำตอบจริง: {it.actual})</p>
              )}
              {result && it.review && <div className="mt-3">{it.review}</div>}
            </section>
          );
        })}

        {!result && (
          <button onClick={submit} className="w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
            ส่งคำตอบ
          </button>
        )}
      </div>

      <nav aria-label="ไปที่ข้อ" className="hidden md:grid sticky top-2 grid-cols-5 gap-1 w-48 shrink-0 rounded-xl border border-border bg-bg-card p-2">
        {items.map((it, i) => {
          const a = answers[i];
          const tone = result
            ? a === null
              ? 'border-border text-text-dim'
              : a === it.correct
                ? 'border-correct bg-correct/15 text-text'
                : 'border-wrong bg-wrong/15 text-text'
            : a !== null
              ? 'border-accent bg-accent text-bg'
              : 'border-border text-text-dim';
          return (
            <button key={it.key} onClick={() => jump(i)} className={clsx('h-7 rounded border font-mono text-[11px]', tone)}>
              {i + 1}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

function ResultCard({ r }: { r: McqResult }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 md:p-6">
      <ResultHeader correct={r.right} total={r.total} title="ผลการทำ" className="mb-4" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
        <Box label="คะแนน" value={String(r.score)} tone="text-accent" />
        <Box label="ถูก" value={String(r.right)} tone="text-correct" />
        <Box label="ผิด" value={String(r.wrong)} tone="text-wrong" />
        <Box label="เว้น" value={String(r.blank)} tone="text-text-dim" />
      </div>
      <p className="mt-3 text-[11px] text-text-dim">ถูก +1 · ผิด −2 · เว้น 0 · คะแนนไม่ต่ำกว่า 0 · เวลา {fmtClock(r.elapsedSec)}</p>
    </div>
  );
}

function Box({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-lg border border-border bg-bg/40 px-3 py-2">
      <div className={clsx('text-xl font-semibold tabular-nums', tone)}>{value}</div>
      <div className="text-[11px] text-text-dim mt-0.5">{label}</div>
    </div>
  );
}

/** Setup card shared by the sheet tests: title, what to do, a start button. */
export function SheetIntro({
  title,
  lines,
  children,
  onStart,
  startLabel = 'เริ่มจับเวลา',
}: {
  title: string;
  lines: ReactNode[];
  children?: ReactNode;
  onStart: () => void;
  startLabel?: string;
}) {
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-4">{title}</h2>
      <ul className="space-y-2 text-sm text-text-dim leading-relaxed list-disc pl-5">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
      {children && <div className="mt-6 space-y-5">{children}</div>}
      <button onClick={onStart} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
        {startLabel}
      </button>
    </div>
  );
}
