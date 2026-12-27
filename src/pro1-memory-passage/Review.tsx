import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { LETTERS } from '@/pro1-approximation/ui';
import type { MemorySet, OptionKind } from './types';
import { KIND_TAG, PassageView, optionReason, type FactMark } from './PassageView';
import type { Answers } from './QuestionCard';

/** What the wrong picks were: passage values (swap / intrusion) or look-alikes. */
export function errorProfile(set: MemorySet, answers: Answers): Record<Exclude<OptionKind, 'correct'>, number> {
  const out = { swap: 0, intrusion: 0, near: 0, far: 0 };
  set.questions.forEach((q, i) => {
    const a = answers[i];
    if (a === null || a === undefined || a === q.correctIndex) return;
    const k = q.options[a]!.kind;
    if (k !== 'correct') out[k]++;
  });
  return out;
}

/**
 * Full review: the passage with every asked fact marked by its question
 * number (green right, red wrong, grey blank), and per question the answer,
 * the passage sentence, and where each distractor came from. Selecting a
 * question highlights its fact, and the passage value that fooled the taker.
 */
export function MemoryReview({ set, answers }: { set: MemorySet; answers: Answers }) {
  const [focus, setFocus] = useState<number | null>(null);
  const marks = useMemo(() => {
    const m = new Map<string, FactMark>();
    set.questions.forEach((q, i) => {
      const a = answers[i];
      m.set(q.factId, { n: i + 1, tone: a === null || a === undefined ? 'blank' : a === q.correctIndex ? 'right' : 'wrong' });
    });
    return m;
  }, [set, answers]);
  const fq = focus !== null ? set.questions[focus] : null;
  const fa = focus !== null ? answers[focus] : null;
  const source = fq && fa !== null && fa !== undefined ? (fq.options[fa]!.sourceFact ?? null) : null;
  const prof = errorProfile(set, answers);
  const fooled = prof.swap + prof.intrusion;

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-bg-card p-3 text-sm text-text-dim">
        ผิดเพราะเลือก<span className="text-text">ค่าที่มีในบทความแต่ผิดเรื่อง</span> {fooled} ข้อ (สลับเหตุการณ์ {prof.swap} ·
        ค่าจากเรื่องอื่น {prof.intrusion}) · เลือก<span className="text-text">ค่าใกล้เคียงที่ไม่มีในบทความ</span> {prof.near + prof.far} ข้อ
        {fooled > prof.near + prof.far
          ? ' — จำตัวเลขได้แต่ผูกผิดเหตุการณ์: ลองจับคู่ “ใคร–ทำอะไร–เมื่อไร” ตอนอ่าน'
          : prof.near + prof.far > 0
            ? ' — จำได้คร่าว ๆ แต่ไม่แม่น: ลองพูดตัวเลขในใจซ้ำตอนอ่าน'
            : ''}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start">
        <div className="lg:sticky lg:top-20">
          <PassageView
            passage={set.passage}
            marks={marks}
            focusFact={fq?.factId ?? null}
            sourceFact={source}
            onFactClick={(id) => setFocus(set.questions.findIndex((q) => q.factId === id))}
          />
          <p className="mt-2 text-[11px] text-text-dim">
            ตัวเลขยก = ข้อที่ถาม · เส้นเขียว ถูก · แดง ผิด · เทา ไม่ได้ตอบ · คลิกข้อเพื่อดูตำแหน่ง (กรอบส้ม = ค่าที่หลอกให้เลือกผิด)
          </p>
        </div>
        <ol className="space-y-3">
          {set.questions.map((q, i) => {
            const a = answers[i] ?? null;
            const right = a === q.correctIndex;
            return (
              <li
                key={q.id}
                onClick={() => setFocus(i)}
                className={clsx(
                  'cursor-pointer rounded-xl border bg-bg-card p-3 text-sm',
                  focus === i ? 'border-accent' : 'border-border',
                )}
              >
                <div className="flex items-baseline gap-2">
                  <span className={clsx('font-mono text-xs font-semibold', a === null ? 'text-text-dim' : right ? 'text-correct' : 'text-wrong')}>
                    {i + 1}.
                  </span>
                  <span className="text-text" lang="en">
                    {q.stem}
                  </span>
                </div>
                <ul className="mt-2 grid gap-1">
                  {q.options.map((o, c) => (
                    <li
                      key={c}
                      className={clsx(
                        'rounded-md border px-2 py-1 text-xs leading-snug',
                        c === q.correctIndex ? 'border-correct/40 bg-correct/5' : a === c ? 'border-wrong/40 bg-wrong/5' : 'border-border text-text-dim',
                      )}
                    >
                      <span className={clsx('mr-1.5 font-mono font-semibold', c === q.correctIndex ? 'text-correct' : a === c ? 'text-wrong' : '')}>
                        {LETTERS[c]} {o.text}
                      </span>
                      {c === q.correctIndex || a === c ? (
                        optionReason(q, o, set.passage, true)
                      ) : (
                        <span className="text-text-dim/80">{KIND_TAG[o.kind]}</span>
                      )}
                      {a === c && c !== q.correctIndex && <span className="ml-1 font-medium text-wrong">← ที่เลือก</span>}
                    </li>
                  ))}
                </ul>
                {a === null && <p className="mt-1 text-[11px] text-text-dim">ไม่ได้ตอบ</p>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
