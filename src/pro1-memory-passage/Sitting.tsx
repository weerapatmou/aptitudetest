// One Memory Passage sitting, in the order the candidate reported:
// read (3:30, no notes) → spoken proctor talk (~1 min) → 10 approximation
// items (5 min) → 20 questions from memory → "was the reading time enough?"
// (unscored). Each phase has its own clock; nothing goes back.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { PRO1_MEMORY, PartShell, pro1Part, type Pro1Mode } from '@/pro1';
import { fmtClock } from '@/shared/exam';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import type { ApproxItem } from '@/pro1-approximation/types';
import { ApproxSheetBody, type ApproxAnswers } from '@/pro1-approximation/ApproxRun';
import { toTop, useDwell } from '@/pro1-approximation/ui';
import type { MemorySet } from './types';
import { PassageView } from './PassageView';
import { QuestionsBody, type Answers } from './QuestionCard';
import { createProctorSpeech, proctorScript } from './speech';

export type ReadFeedback = 'short' | 'ok' | 'long';

export type SittingResult = {
  answers: Answers;
  ms: number[];
  /** Questions phase only. */
  elapsedSec: number;
  readSec: number;
  approx: { answers: ApproxAnswers; ms: number[]; elapsedSec: number; skipped: boolean };
  readFeedback: ReadFeedback | null;
};

type Phase = 'read' | 'talk' | 'approx' | 'questions' | 'feedback';

const TITLE = 'Memory Passage';
const THAI = 'ความจำบทความ';

export function MemorySitting({
  set,
  approxItems,
  mode,
  badge,
  onDone,
  onQuit,
  quitLabel,
  onPracticeAnswer,
}: {
  set: MemorySet;
  approxItems: ApproxItem[];
  mode: Pro1Mode;
  badge?: string;
  onDone: (r: SittingResult) => void;
  onQuit?: () => void;
  quitLabel?: string;
  onPracticeAnswer?: (correct: boolean) => void;
}) {
  const practice = mode === 'practice';
  const [phase, setPhase] = useState<Phase>('read');
  const acc = useRef<Partial<SittingResult>>({});
  const doneRef = useRef(false);

  const go = useCallback((p: Phase) => {
    setPhase(p);
    toTop();
  }, []);

  const finish = useCallback(
    (fb: ReadFeedback | null) => {
      if (doneRef.current) return;
      doneRef.current = true;
      onDone({ ...(acc.current as SittingResult), readFeedback: fb });
    },
    [onDone],
  );

  const shell = { title: TITLE, thai: THAI, badge, onHome: onQuit, homeLabel: quitLabel };

  if (phase === 'read') {
    return (
      <ReadPhase
        key="read"
        set={set}
        practice={practice}
        shell={shell}
        onEnd={(sec) => {
          acc.current.readSec = sec;
          go('talk');
        }}
      />
    );
  }
  if (phase === 'talk') {
    return <TalkPhase key="talk" set={set} practice={practice} shell={shell} onEnd={() => go('approx')} />;
  }
  if (phase === 'approx') {
    return (
      <ApproxPhase
        key="approx"
        items={approxItems}
        practice={practice}
        shell={shell}
        onEnd={(r) => {
          acc.current.approx = r;
          go('questions');
        }}
      />
    );
  }
  if (phase === 'questions') {
    return (
      <QuestionsPhase
        key="questions"
        set={set}
        mode={mode}
        shell={shell}
        onPracticeAnswer={onPracticeAnswer}
        onEnd={(r) => {
          Object.assign(acc.current, r);
          go('feedback');
        }}
      />
    );
  }
  return <FeedbackPhase key="feedback" shell={shell} onEnd={finish} />;
}

type Shell = { title: string; thai: string; badge?: string; onHome?: () => void; homeLabel?: string };

// ---- read --------------------------------------------------------------------

function ReadPhase({ set, practice, shell, onEnd }: { set: MemorySet; practice: boolean; shell: Shell; onEnd: (sec: number) => void }) {
  const start = useRef(performance.now());
  const [running, setRunning] = useState(true);
  const end = useCallback(() => {
    if (!running) return;
    setRunning(false);
    onEnd(Math.min(PRO1_MEMORY.readSec, Math.round((performance.now() - start.current) / 1000)));
  }, [running, onEnd]);
  return (
    <PartShell
      {...shell}
      limitSec={PRO1_MEMORY.readSec}
      running={running}
      onExpire={end}
      done={0}
      total={set.questions.length}
      onSubmit={practice ? end : undefined}
      submitLabel="อ่านเสร็จแล้ว →"
    >
      <div className="mx-auto max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-dim">
          <span className="rounded-full border border-accent/40 px-2 py-px text-accent">ช่วงอ่าน {fmtClock(PRO1_MEMORY.readSec)} นาที</span>
          <span>อ่านครั้งเดียว ห้ามจด · หมดเวลาแล้วไปต่ออัตโนมัติ{practice ? ' · โหมดฝึกกด “อ่านเสร็จแล้ว” ได้' : ''}</span>
        </div>
        <PassageView passage={set.passage} reading />
      </div>
    </PartShell>
  );
}

// ---- talk --------------------------------------------------------------------

function TalkPhase({ set, practice, shell, onEnd }: { set: MemorySet; practice: boolean; shell: Shell; onEnd: () => void }) {
  const [muted, setMuted] = useLocalStorage<boolean>('pro1Memory:mute', false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  const lines = useMemo(
    () =>
      proctorScript({
        approxItems: PRO1_MEMORY.approxItems,
        approxMin: Math.round(PRO1_MEMORY.approxSec / 60),
        questions: set.questions.length,
      }),
    [set.questions.length],
  );
  const [line, setLine] = useState(0);
  const [spoken, setSpoken] = useState(false);
  const [running, setRunning] = useState(true);
  const speech = useMemo(() => createProctorSpeech(() => mutedRef.current === true), []);
  useEffect(() => {
    speech.speak(
      lines.map((l) => l.en),
      setLine,
      () => setSpoken(true),
    );
    return () => speech.cancel();
  }, [speech, lines]);
  const end = useCallback(() => {
    if (!running) return;
    setRunning(false);
    speech.cancel();
    onEnd();
  }, [running, speech, onEnd]);
  const cur = lines[Math.min(line, lines.length - 1)]!;
  return (
    <PartShell
      {...shell}
      limitSec={PRO1_MEMORY.talkSec}
      running={running}
      onExpire={end}
      done={0}
      total={set.questions.length}
      onSubmit={practice ? end : undefined}
      submitLabel="ข้ามช่วงพูด →"
    >
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-border bg-bg-card p-5 md:p-7">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs text-text-dim">ผู้คุมสอบกำลังพูด (คำบรรยาย)</div>
            <button
              onClick={() => setMuted(!muted)}
              className="rounded-md border border-border px-2 py-1 text-[11px] text-text-dim hover:text-text"
              aria-pressed={muted}
            >
              {muted ? 'เปิดเสียง' : 'ปิดเสียง'}
            </button>
          </div>
          <p className="mt-4 min-h-[4.5rem] text-xl md:text-2xl leading-snug text-text" lang="en" aria-live="polite" data-testid="caption">
            {cur.en}
          </p>
          <p className="mt-2 text-sm text-text-dim">{cur.th}</p>
          <div className="mt-5 flex gap-1" aria-hidden>
            {lines.map((_, i) => (
              <span key={i} className={clsx('h-1 flex-1 rounded-full', i <= line ? 'bg-accent' : 'bg-border')} />
            ))}
          </div>
          {spoken && <p className="mt-4 text-sm text-text-dim">รอสัญญาณเริ่มแบบประมาณค่า…</p>}
        </div>
        <p className="mt-3 text-xs text-text-dim">
          ช่วงพูดคั่นราว {PRO1_MEMORY.talkSec} วินาที (ค่าประมาณ) ทำให้ต้องเก็บบทความไว้ในความจำนานขึ้น เหมือนในห้องสอบจริง
        </p>
      </div>
    </PartShell>
  );
}

// ---- approximation -------------------------------------------------------------

function ApproxPhase({
  items,
  practice,
  shell,
  onEnd,
}: {
  items: ApproxItem[];
  practice: boolean;
  shell: Shell;
  onEnd: (r: SittingResult['approx']) => void;
}) {
  const [answers, setAnswers] = useState<ApproxAnswers>(() => items.map(() => null));
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(true);
  const start = useRef(performance.now());
  const dwell = useDwell(items.length, active, running);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const end = useCallback(
    (skipped: boolean) => {
      if (!running) return;
      setRunning(false);
      onEnd({
        answers: answersRef.current.slice(),
        ms: dwell.read(),
        elapsedSec: Math.min(PRO1_MEMORY.approxSec, (performance.now() - start.current) / 1000),
        skipped,
      });
    },
    [running, onEnd, dwell],
  );
  const select = (i: number, c: number) => {
    if (!running) return;
    const was = answersRef.current[i];
    setAnswers((a) => a.map((v, j) => (j === i ? (v === c ? null : c) : v)));
    if (was !== c && i < items.length - 1) setActive(i + 1);
  };
  return (
    <PartShell
      {...shell}
      thai="ช่วงคั่น · ประมาณค่า"
      limitSec={PRO1_MEMORY.approxSec}
      running={running}
      onExpire={() => end(false)}
      done={answers.filter((a) => a !== null).length}
      total={items.length}
      onSubmit={() => end(false)}
      submitLabel="ส่งแบบประมาณค่า"
    >
      <div className="mx-auto mb-3 max-w-4xl flex flex-wrap items-center justify-between gap-2 text-xs text-text-dim">
        <span>ช่วงคั่น: ประมาณค่า {items.length} ข้อ — เลือกค่าที่ใกล้คำตอบจริงที่สุด (ไม่นับรวมคะแนนพาร์ทความจำ)</span>
        {practice && (
          <button onClick={() => end(true)} className="rounded-md border border-border px-2 py-1 hover:text-text">
            ข้ามไปตอบคำถาม →
          </button>
        )}
      </div>
      <ApproxSheetBody
        items={items}
        answers={answers}
        active={active}
        onActive={setActive}
        onSelect={select}
        practice={false}
        revealed={[]}
        onNext={() => {}}
        keysEnabled={running}
        animate={false}
      />
    </PartShell>
  );
}

// ---- questions -----------------------------------------------------------------

function QuestionsPhase({
  set,
  mode,
  shell,
  onEnd,
  onPracticeAnswer,
}: {
  set: MemorySet;
  mode: Pro1Mode;
  shell: Shell;
  onEnd: (r: Pick<SittingResult, 'answers' | 'ms' | 'elapsedSec'>) => void;
  onPracticeAnswer?: (correct: boolean) => void;
}) {
  const practice = mode === 'practice';
  const qs = set.questions;
  const limit = practice ? null : pro1Part('memory-passage').seconds;
  const [answers, setAnswers] = useState<Answers>(() => qs.map(() => null));
  const [revealed, setRevealed] = useState<boolean[]>(() => qs.map(() => false));
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState(true);
  const start = useRef(performance.now());
  const dwell = useDwell(qs.length, active, running);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const end = useCallback(() => {
    if (!running) return;
    setRunning(false);
    const raw = (performance.now() - start.current) / 1000;
    onEnd({ answers: answersRef.current.slice(), ms: dwell.read(), elapsedSec: limit ? Math.min(limit, raw) : raw });
  }, [running, onEnd, dwell, limit]);
  const select = (i: number, c: number) => {
    if (!running) return;
    if (practice) {
      if (revealed[i]) return;
      setAnswers((a) => a.map((v, j) => (j === i ? c : v)));
      setRevealed((r) => r.map((v, j) => (j === i ? true : v)));
      onPracticeAnswer?.(c === qs[i]!.correctIndex);
      return;
    }
    const was = answersRef.current[i];
    setAnswers((a) => a.map((v, j) => (j === i ? (v === c ? null : c) : v)));
    if (was !== c && i < qs.length - 1) setActive(i + 1);
  };
  return (
    <PartShell
      {...shell}
      limitSec={limit}
      running={running}
      onExpire={end}
      done={answers.filter((a) => a !== null).length}
      total={qs.length}
      onSubmit={end}
      submitLabel={practice ? 'จบคำถาม' : 'ส่งคำตอบ'}
    >
      <QuestionsBody
        questions={qs}
        passage={set.passage}
        answers={answers}
        active={active}
        onActive={setActive}
        onSelect={select}
        practice={practice}
        revealed={revealed}
        onNext={() => (active < qs.length - 1 ? setActive(active + 1) : end())}
        keysEnabled={running}
      />
    </PartShell>
  );
}

// ---- unscored read-time question ---------------------------------------------------

export const FEEDBACK_AUTO_SEC = 30;

const FEEDBACK_OPTIONS: { v: ReadFeedback; label: string }[] = [
  { v: 'short', label: 'ไม่พอ' },
  { v: 'ok', label: 'พอดี' },
  { v: 'long', label: 'เหลือเวลา' },
];

function FeedbackPhase({ shell, onEnd }: { shell: Shell; onEnd: (fb: ReadFeedback | null) => void }) {
  const [running, setRunning] = useState(true);
  const end = (fb: ReadFeedback | null) => {
    if (!running) return;
    setRunning(false);
    onEnd(fb);
  };
  return (
    <PartShell {...shell} limitSec={FEEDBACK_AUTO_SEC} running={running} onExpire={() => end(null)} done={0} total={1}>
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-bg-card p-5 md:p-7">
        <div className="text-xs text-text-dim">คำถามท้ายพาร์ท · ไม่คิดคะแนน</div>
        <h3 className="mt-2 text-xl font-medium">เวลาอ่าน {fmtClock(PRO1_MEMORY.readSec)} นาที พอหรือไม่?</h3>
        <p className="mt-1 text-sm text-text-dim">ในข้อสอบจริงผู้สอบถูกถามคำถามนี้ด้วย (ไม่มีผลต่อคะแนน)</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {FEEDBACK_OPTIONS.map((o) => (
            <button
              key={o.v}
              onClick={() => end(o.v)}
              className="min-h-12 rounded-xl border-2 border-border bg-bg px-3 py-2 text-sm hover:border-accent"
            >
              {o.label}
            </button>
          ))}
        </div>
        <button onClick={() => end(null)} className="mt-3 text-xs text-text-dim underline">
          ข้าม
        </button>
      </div>
    </PartShell>
  );
}
