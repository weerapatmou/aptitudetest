import { useCallback, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { PartShell, type Pro1Mode } from '@/pro1';
import type { ApproxItem } from './types';
import { N_OPTIONS } from './generate';
import { ApproxCard, ApproxReview } from './ApproxCard';
import { ItemNavigator, KeyHint, toTop, useDwell, useSheetKeys } from './ui';

export type ApproxAnswers = (number | null)[];

/**
 * The sheet body: navigator, one item at a time, and (practice) the item's
 * review right after answering. Controlled, so the Memory Passage interlude
 * can host it inside its own `PartShell`.
 */
export function ApproxSheetBody({
  items,
  answers,
  active,
  onActive,
  onSelect,
  practice,
  revealed,
  onNext,
  keysEnabled,
  animate,
}: {
  items: ApproxItem[];
  answers: ApproxAnswers;
  active: number;
  onActive: (i: number) => void;
  onSelect: (i: number, c: number) => void;
  /** Practice: answering reveals the item and shows its review. */
  practice: boolean;
  revealed: boolean[];
  /** Practice: go to the next item (or finish after the last). */
  onNext: () => void;
  keysEnabled: boolean;
  animate: boolean;
}) {
  const item = items[active]!;
  const isRevealed = practice && !!revealed[active];
  useSheetKeys({
    enabled: keysEnabled,
    k: N_OPTIONS,
    onAnswer: (c) => {
      if (!isRevealed) onSelect(active, c);
    },
    onMove: (d) => onActive(Math.max(0, Math.min(items.length - 1, active + d))),
    onEnter: practice && isRevealed ? onNext : undefined,
  });
  return (
    <div className="mx-auto max-w-4xl space-y-4">
      <ItemNavigator
        total={items.length}
        active={active}
        answered={(i) => answers[i] !== null}
        marks={practice ? (i) => (revealed[i] ? answers[i] === items[i]!.correctIndex : null) : undefined}
        onJump={onActive}
      />
      <ApproxCard
        item={item}
        index={active}
        total={items.length}
        selected={answers[active] ?? null}
        revealed={isRevealed}
        onSelect={isRevealed ? undefined : (c) => onSelect(active, c)}
      />
      {isRevealed && (
        <>
          <ApproxReview item={item} selected={answers[active] ?? null} animate={animate} />
          <div className="flex justify-end">
            <button onClick={onNext} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
              {active < items.length - 1 ? 'ข้อต่อไป →' : 'ดูสรุปผล →'}
            </button>
          </div>
        </>
      )}
      <KeyHint k={N_OPTIONS} practice={practice} />
    </div>
  );
}

export type ApproxRunResult = { answers: ApproxAnswers; ms: number[]; elapsedSec: number };

/**
 * A full approximation run in a `PartShell`: countdown (exam / simulation) or
 * elapsed clock (practice). Calls `onDone` exactly once, on submit, time-out
 * or (practice) after the last item.
 */
export function ApproxRun({
  items,
  mode,
  limitSec,
  badge,
  onDone,
  onHome,
  homeLabel,
  onAnswerPractice,
}: {
  items: ApproxItem[];
  mode: Pro1Mode;
  limitSec: number | null;
  badge?: string;
  onDone: (r: ApproxRunResult) => void;
  onHome?: () => void;
  homeLabel?: string;
  /** Practice: called once per revealed item (score reporting). */
  onAnswerPractice?: (correct: boolean) => void;
}) {
  const practice = mode === 'practice';
  const [answers, setAnswers] = useState<ApproxAnswers>(() => items.map(() => null));
  const [revealed, setRevealed] = useState<boolean[]>(() => items.map(() => false));
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(true);
  const doneRef = useRef(false);
  const start = useRef(performance.now());
  const dwell = useDwell(items.length, active, running);
  const animate = !useReducedMotion() && practice;
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setRunning(false);
    const raw = (performance.now() - start.current) / 1000;
    onDone({
      answers: answersRef.current.slice(),
      ms: dwell.read(),
      elapsedSec: limitSec ? Math.min(limitSec, raw) : raw,
    });
    toTop();
  }, [onDone, dwell, limitSec]);

  const select = useCallback(
    (i: number, c: number) => {
      if (doneRef.current) return;
      if (practice) {
        if (revealed[i]) return;
        setAnswers((a) => a.map((v, j) => (j === i ? c : v)));
        setRevealed((r) => r.map((v, j) => (j === i ? true : v)));
        onAnswerPractice?.(c === items[i]!.correctIndex);
        return;
      }
      setAnswers((a) => a.map((v, j) => (j === i ? (v === c ? null : c) : v)));
      // Toggling off stays; a new pick moves on.
      if (answersRef.current[i] !== c && i < items.length - 1) setActive(i + 1);
    },
    [practice, revealed, items, onAnswerPractice],
  );

  const next = useCallback(() => {
    if (active < items.length - 1) setActive(active + 1);
    else finish();
  }, [active, items.length, finish]);

  return (
    <PartShell
      title="Approximation"
      thai="ประมาณค่า"
      badge={badge}
      limitSec={limitSec}
      running={running}
      onExpire={finish}
      done={answers.filter((a) => a !== null).length}
      total={items.length}
      onSubmit={finish}
      submitLabel={practice ? 'จบ' : 'ส่งคำตอบ'}
      onHome={onHome}
      homeLabel={homeLabel}
    >
      <ApproxSheetBody
        items={items}
        answers={answers}
        active={active}
        onActive={setActive}
        onSelect={select}
        practice={practice}
        revealed={revealed}
        onNext={next}
        keysEnabled={running}
        animate={animate}
      />
    </PartShell>
  );
}

/** Every item with its answer and full review (after submit). */
export function ApproxReviewList({ items, answers, animate }: { items: ApproxItem[]; answers: ApproxAnswers; animate: boolean }) {
  return (
    <div className="space-y-6">
      {items.map((it, i) => (
        <div key={it.id}>
          <ApproxCard item={it} index={i} total={items.length} selected={answers[i] ?? null} revealed />
          <ApproxReview item={it} selected={answers[i] ?? null} animate={animate} />
        </div>
      ))}
    </div>
  );
}
