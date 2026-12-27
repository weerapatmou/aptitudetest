import clsx from 'clsx';
import type { MQuestion, Passage } from './types';
import { ItemNavigator, KeyHint, LETTERS, OptionButton, useSheetKeys, type OptionState } from '@/pro1-approximation/ui';
import { KIND_TAG, optionReason } from './PassageView';
import { K } from './generate';

export type Answers = (number | null)[];

export function QuestionCard({
  q,
  index,
  total,
  selected,
  revealed,
  onSelect,
}: {
  q: MQuestion;
  index: number;
  total: number;
  selected: number | null;
  revealed: boolean;
  onSelect?: (c: number) => void;
}) {
  return (
    <section data-pdf-q={index} className="rounded-2xl border border-border bg-bg-card p-4 md:p-6">
      <div className="font-mono text-xs text-text-dim">
        คำถาม <span className="text-text">{index + 1}</span> / {total}
      </div>
      <h3 className="mt-2 mb-4 text-lg md:text-xl font-medium leading-snug text-text" lang="en">
        {q.stem}
      </h3>
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, c) => {
          let state: OptionState = 'idle';
          if (revealed) {
            if (c === q.correctIndex) state = selected === c ? 'correct' : 'missed';
            else if (selected === c) state = 'wrong';
            else state = 'dim';
          } else if (selected === c) state = 'selected';
          return (
            <OptionButton key={c} letter={LETTERS[c]!} state={state} disabled={revealed || !onSelect} onClick={() => onSelect?.(c)}>
              <span className="text-base md:text-lg" lang="en">
                {o.text}
              </span>
            </OptionButton>
          );
        })}
      </div>
    </section>
  );
}

/** Practice feedback right after answering: no passage quote (it could give away later answers). */
export function PracticeFeedback({ q, selected, passage }: { q: MQuestion; selected: number | null; passage: Passage }) {
  const ok = selected === q.correctIndex;
  const picked = selected !== null ? q.options[selected]! : null;
  return (
    <div className="rounded-xl border border-border bg-bg-card p-3 md:p-4 text-sm">
      <div className={clsx('font-medium', ok ? 'text-correct' : 'text-wrong')}>
        {ok ? 'ถูกต้อง' : 'ยังไม่ถูก'}
        <span className="ml-2 font-mono text-xs text-text-dim">
          เฉลย <span className="text-correct">{LETTERS[q.correctIndex]} · {q.options[q.correctIndex]!.text}</span>
        </span>
      </div>
      {!ok && picked && <p className="mt-1 text-text-dim">ที่เลือก ({picked.text}): {optionReason(q, picked, passage, false)}</p>}
      <ul className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
        {q.options.map((o, i) =>
          i === q.correctIndex ? null : (
            <li key={i} className="rounded-full border border-border px-2 py-0.5 text-text-dim">
              {LETTERS[i]} {o.text} — {KIND_TAG[o.kind]}
            </li>
          ),
        )}
      </ul>
      <p className="mt-2 text-[11px] text-text-dim/80">ประโยคในบทความจะแสดงในเฉลยตอนท้าย (ไม่โชว์ตอนนี้ เพราะอาจเฉลยข้ออื่น)</p>
    </div>
  );
}

/** Navigator + current question (+ practice feedback). */
export function QuestionsBody({
  questions,
  passage,
  answers,
  active,
  onActive,
  onSelect,
  practice,
  revealed,
  onNext,
  keysEnabled,
}: {
  questions: MQuestion[];
  passage: Passage;
  answers: Answers;
  active: number;
  onActive: (i: number) => void;
  onSelect: (i: number, c: number) => void;
  practice: boolean;
  revealed: boolean[];
  onNext: () => void;
  keysEnabled: boolean;
}) {
  const q = questions[active]!;
  const isRevealed = practice && !!revealed[active];
  useSheetKeys({
    enabled: keysEnabled,
    k: K,
    onAnswer: (c) => {
      if (!isRevealed) onSelect(active, c);
    },
    onMove: (d) => onActive(Math.max(0, Math.min(questions.length - 1, active + d))),
    onEnter: practice && isRevealed ? onNext : undefined,
  });
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <ItemNavigator
        total={questions.length}
        active={active}
        answered={(i) => answers[i] !== null}
        marks={practice ? (i) => (revealed[i] ? answers[i] === questions[i]!.correctIndex : null) : undefined}
        onJump={onActive}
      />
      <QuestionCard
        q={q}
        index={active}
        total={questions.length}
        selected={answers[active] ?? null}
        revealed={isRevealed}
        onSelect={isRevealed ? undefined : (c) => onSelect(active, c)}
      />
      {isRevealed && (
        <>
          <PracticeFeedback q={q} selected={answers[active] ?? null} passage={passage} />
          <div className="flex justify-end">
            <button onClick={onNext} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
              {active < questions.length - 1 ? 'ข้อต่อไป →' : 'จบคำถาม →'}
            </button>
          </div>
        </>
      )}
      <KeyHint k={K} practice={practice} />
    </div>
  );
}
