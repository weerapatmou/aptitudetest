import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { TestHeader } from '@/shared/layout';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { randomSeed } from '@/shared/seed';
import { useTestScore } from '@/shared/progress';
import { ResultHeader } from '@/shared/ResultMascot';
import { fmtClock } from '@/shared/exam';
import { ChipRow, ClockPill, HelpButton, HelpModal, ScorePill, Stat } from '@/med1/ui';
import {
  MATH_COUNT,
  QUESTION_COUNT,
  READ_SEC,
  checkAnswer,
  generateMath,
  generatePassage,
  type MathQ,
  type Passage,
  type PatternId,
} from './generate';

type Phase = 'setup' | 'read' | 'math' | 'answer' | 'result';

const PATTERN_OPTIONS: { value: PatternId; label: string }[] = [
  { value: 1, label: `แบบ 1 · เรื่องเล่าเที่ยวบิน (${QUESTION_COUNT[1]} ข้อ)` },
  { value: 2, label: `แบบ 2 · หลายช่วงบิน ตัวพิมพ์ใหญ่ (${QUESTION_COUNT[2]} ข้อ)` },
];

/** Seconds left on a countdown that starts when `running` turns true. */
function useCountdown(sec: number, running: boolean, onDone: () => void) {
  const [left, setLeft] = useState(sec);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!running) return;
    const t0 = performance.now();
    setLeft(sec);
    let fired = false;
    const id = window.setInterval(() => {
      const l = sec - (performance.now() - t0) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 0 && !fired) {
        fired = true;
        done.current();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [sec, running]);
  return left;
}

function useElapsed(running: boolean) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!running) return;
    const t0 = performance.now();
    setSec(0);
    const id = window.setInterval(() => setSec((performance.now() - t0) / 1000), 500);
    return () => window.clearInterval(id);
  }, [running]);
  return sec;
}

export function PassageRecallTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('passage-recall');
  const [pattern, setPattern] = useLocalStorage<PatternId>('passageRecall:pattern', 1);
  const [phase, setPhase] = useState<Phase>('setup');
  const [passage, setPassage] = useState<Passage | null>(null);
  const [math, setMath] = useState<MathQ[]>([]);
  const [mathIn, setMathIn] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  /** Final marks after the player's own corrections. */
  const [marks, setMarks] = useState<boolean[]>([]);
  const [saved, setSaved] = useState(false);
  const [showPassage, setShowPassage] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const answerSec = useRef(0);

  const readLeft = useCountdown(READ_SEC, phase === 'read', () => setPhase('math'));
  const elapsed = useElapsed(phase === 'answer');

  const start = () => {
    const seed = randomSeed();
    const p = generatePassage(seed, pattern);
    setPassage(p);
    const m = generateMath(seed);
    setMath(m);
    setMathIn(m.map(() => ''));
    setAnswers(p.questions.map(() => ''));
    setMarks([]);
    setSaved(false);
    setShowPassage(false);
    setPhase('read');
    window.scrollTo?.({ top: 0 });
  };

  const submit = () => {
    if (!passage) return;
    const blank = answers.filter((a) => !a.trim()).length;
    if (blank > 0 && !window.confirm(`ยังเว้นอยู่ ${blank} ข้อ ส่งเลยไหม?`)) return;
    answerSec.current = elapsed;
    setMarks(passage.questions.map((q, i) => checkAnswer(q, answers[i] ?? '')));
    setPhase('result');
    window.scrollTo?.({ top: 0 });
  };

  const save = () => {
    if (!passage || saved) return;
    const total = passage.questions.length;
    const right = marks.filter(Boolean).length;
    const blank = answers.filter((a, i) => !a.trim() && !marks[i]).length;
    const mathRight = math.filter((q, i) => mathIn[i]?.trim() && Number(mathIn[i]) === q.answer).length;
    reportScore(right, total, {
      round: {
        right,
        wrong: total - right - blank,
        blank,
        total,
        elapsedSec: answerSec.current,
        level: `pattern-${passage.pattern}`,
        extra: { math: mathRight },
      },
    });
    setSaved(true);
  };

  const right = marks.filter(Boolean).length;
  const caps = passage?.caps ?? false;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && (
        <HelpModal
          title="วิธีทำ: Passage Recall"
          onClose={() => setShowHelp(false)}
          steps={[
            <>เลือกแบบบทความ แล้วกดเริ่ม บทความเที่ยวบินภาษาอังกฤษจะแสดง {READ_SEC / 60} นาที อ่านได้ครั้งเดียว</>,
            <>หมดเวลาบทความหายไป ทำเลข {MATH_COUNT} ข้อคั่น (ไม่คิดคะแนน)</>,
            <>เขียนคำตอบสั้น ๆ จากความจำ ลำดับคำถามไม่เรียงตามบทความ แบบ 2 บางข้อต้องบวกลบจำนวนผู้โดยสารเอง</>,
            <>ส่งแล้วดูเฉลยทีละข้อ ระบบตรวจให้แบบยืดหยุ่น (ตัวเลข หน่วย ตัวพิมพ์) ถ้าเห็นว่าตอบถูกแต่ระบบให้ผิด แตะเพื่อแก้ได้ แล้วกดบันทึก</>,
          ]}
          note={<>เคล็ดลับ: จำเป็นกลุ่ม เช่น เครื่องบินและที่นั่ง เวลาและวันที่ ผู้โดยสารป่วยกับคนช่วย · ทุกบทความสุ่มค่าใหม่ทุกครั้ง</>}
        />
      )}
      <TestHeader
        title="Passage Recall · ความจำบทความ"
        onHome={onHome}
        right={
          <>
            {phase === 'read' && <ClockPill sec={readLeft} warnAt={20} label="เวลาอ่าน" />}
            {phase === 'answer' && (
              <span className="font-mono text-xs tabular-nums text-text-dim">⏱ {fmtClock(elapsed)}</span>
            )}
            <ScorePill score={score} onReset={resetScore} />
            <HelpButton onClick={() => setShowHelp(true)} />
          </>
        }
      />
      <main className="max-w-3xl mx-auto px-3 md:px-8 py-4 md:py-8">
        {phase === 'setup' && (
          <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
            <h2 className="font-display text-2xl font-medium text-text">Passage Recall</h2>
            <p className="text-sm text-text-dim mt-1 mb-6 leading-relaxed">
              อ่านบทความเที่ยวบิน {READ_SEC / 60} นาที → เลขคั่น {MATH_COUNT} ข้อ → เขียนคำตอบจากความจำ
              ไม่มีตัวเลือก ต้องจำเลขเที่ยวบิน ที่นั่ง เวลา รันเวย์ และรายละเอียดเอง
            </p>
            <ChipRow label="แบบบทความ" value={pattern} options={PATTERN_OPTIONS} onChange={setPattern} />
            <button onClick={start} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              เริ่มจับเวลา
            </button>
          </div>
        )}

        {phase === 'read' && passage && (
          <div className="space-y-4">
            <p className="text-sm text-text-dim text-center">อ่านให้ละเอียด บทความจะหายไปเมื่อหมดเวลา และกลับมาดูไม่ได้</p>
            <PassageCard passage={passage} />
            <button
              onClick={() => window.confirm('จบการอ่านก่อนเวลา?') && setPhase('math')}
              className="block mx-auto px-4 py-2 rounded-lg border border-border text-xs text-text-dim hover:text-text"
            >
              อ่านเสร็จแล้ว ไปต่อ
            </button>
          </div>
        )}

        {phase === 'math' && (
          <div className="max-w-md mx-auto rounded-2xl border border-border bg-bg-card p-6">
            <h2 className="font-display text-lg font-medium text-text mb-1">เลขคั่น {MATH_COUNT} ข้อ</h2>
            <p className="text-xs text-text-dim mb-5">คิดในใจ ไม่คิดคะแนน ทำเสร็จแล้วไปตอบคำถาม</p>
            <div className="space-y-3">
              {math.map((q, i) => (
                <label key={i} className="flex items-center gap-3">
                  <span className="flex-1 font-mono text-xl text-text">{q.text} =</span>
                  <input
                    autoFocus={i === 0}
                    inputMode="numeric"
                    value={mathIn[i] ?? ''}
                    onChange={(e) => setMathIn((m) => m.map((x, k) => (k === i ? e.target.value.replace(/[^\d-]/g, '') : x)))}
                    aria-label={`เลขข้อ ${i + 1}`}
                    className="w-28 px-3 py-2 rounded-lg border border-border bg-bg text-center font-mono text-lg tabular-nums text-text"
                  />
                </label>
              ))}
            </div>
            <button onClick={() => setPhase('answer')} className="mt-6 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              ไปตอบคำถาม →
            </button>
          </div>
        )}

        {phase === 'answer' && passage && (
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <p className="text-sm text-text-dim">
              ตอบแล้ว {answers.filter((a) => a.trim()).length}/{passage.questions.length} · พิมพ์คำตอบสั้น ๆ เป็นภาษาอังกฤษหรือตัวเลข
            </p>
            {passage.questions.map((q, i) => (
              <label key={i} className="block rounded-xl border border-border bg-bg-card p-4">
                <span className={clsx('block text-sm font-medium text-text mb-2', caps && 'uppercase')}>
                  {i + 1}. {q.text}
                </span>
                <input
                  value={answers[i] ?? ''}
                  onChange={(e) => setAnswers((a) => a.map((x, k) => (k === i ? e.target.value : x)))}
                  onKeyDown={(e) => {
                    // Enter moves to the next box instead of submitting the whole sheet.
                    if (e.key !== 'Enter') return;
                    e.preventDefault();
                    const next = (e.currentTarget.closest('form')?.querySelectorAll('input') ?? [])[i + 1];
                    (next as HTMLInputElement | undefined)?.focus();
                  }}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={`คำตอบข้อ ${i + 1}`}
                  placeholder="คำตอบ"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-bg font-mono text-sm text-text"
                />
              </label>
            ))}
            <button type="submit" className="w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
              ส่งและดูเฉลย
            </button>
          </form>
        )}

        {phase === 'result' && passage && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8 space-y-5">
              <ResultHeader correct={right} total={passage.questions.length} title="ผล Passage Recall" />
              <div className="grid grid-cols-3 gap-3">
                <Stat label="ถูก" value={`${right}/${passage.questions.length}`} tone="text-correct" />
                <Stat label="ผิด" value={String(passage.questions.length - right - answers.filter((a, i) => !a.trim() && !marks[i]).length)} tone="text-wrong" />
                <Stat label="เว้น" value={String(answers.filter((a, i) => !a.trim() && !marks[i]).length)} tone="text-text-dim" />
              </div>
              <p className="text-xs text-text-dim">
                ระบบตรวจแบบยืดหยุ่น ถ้าคำตอบคุณหมายถึงสิ่งเดียวกับเฉลย แตะ ✓/✗ เพื่อแก้ก่อนบันทึก · เลขคั่นถูก{' '}
                {math.filter((q, i) => mathIn[i]?.trim() && Number(mathIn[i]) === q.answer).length}/{math.length}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={save}
                  disabled={saved}
                  className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold disabled:opacity-50"
                >
                  {saved ? 'บันทึกแล้ว' : `บันทึกคะแนน ${right}/${passage.questions.length}`}
                </button>
                <button onClick={() => setShowPassage((v) => !v)} className="px-4 py-3 rounded-xl border border-border text-sm text-text">
                  {showPassage ? 'ซ่อนบทความ' : 'ดูบทความ'}
                </button>
                <button onClick={() => setPhase('setup')} className="px-4 py-3 rounded-xl border border-border text-sm text-text">
                  ทำชุดใหม่
                </button>
              </div>
            </div>
            {showPassage && <PassageCard passage={passage} />}
            <ol className="space-y-2">
              {passage.questions.map((q, i) => (
                <li
                  key={i}
                  className={clsx('rounded-xl border bg-bg-card p-4', marks[i] ? 'border-correct/50' : 'border-wrong/40')}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className={clsx('text-sm font-medium text-text', caps && 'uppercase')}>
                        {i + 1}. {q.text}
                      </p>
                      <p className="mt-1 font-mono text-sm text-text-dim break-words">
                        คุณตอบ: {answers[i]?.trim() ? answers[i] : <span className="italic">เว้น</span>}
                      </p>
                      <p className={clsx('font-mono text-sm text-correct break-words', caps && 'uppercase')}>เฉลย: {q.answer}</p>
                    </div>
                    <button
                      onClick={() => !saved && setMarks((m) => m.map((x, k) => (k === i ? !x : x)))}
                      disabled={saved}
                      aria-label={`ข้อ ${i + 1} ${marks[i] ? 'นับถูก แตะเพื่อนับผิด' : 'นับผิด แตะเพื่อนับถูก'}`}
                      className={clsx(
                        'shrink-0 w-10 h-10 rounded-lg border font-mono text-lg',
                        marks[i] ? 'border-correct text-correct bg-correct/10' : 'border-wrong text-wrong bg-wrong/10',
                      )}
                    >
                      {marks[i] ? '✓' : '✗'}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </main>
    </div>
  );
}

function PassageCard({ passage }: { passage: Passage }) {
  return (
    <article className="rounded-2xl border border-border bg-bg-card p-5 md:p-7 space-y-4">
      <h2 className="font-display text-lg font-medium text-text">{passage.caps ? passage.title.toUpperCase() : passage.title}</h2>
      {passage.paragraphs.map((p, i) => (
        <p key={i} className={clsx('text-[15px] leading-7 text-text', passage.caps && 'uppercase tracking-wide')}>
          {p}
        </p>
      ))}
    </article>
  );
}
