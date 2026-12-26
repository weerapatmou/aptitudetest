import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Difficulty, Session, Settings } from './types';
import { DIFFICULTY_LABEL } from './types';
import { DIFFICULTY_HINT, LEVELS } from './difficulty';
import { K_OPTIONS, generateSession, itemSignature } from './generate';
import { DIM_TH } from './generate/explain';
import { ItemCard } from './ItemCard';
import { HowToPlay } from './HowToPlay';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultBadge, ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, ExamResult, fmtClock, tallyAnswers, useExamClock } from '@/shared/exam';

const TEST_ID = 'instrument-reading';
const QUESTION_COUNTS = [6, 10, 16, 20];
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const DEFAULT_SETTINGS: Settings = { difficulty: 'easy', questionCount: 10, mode: 'practice' };

type Phase = 'setup' | 'sheet' | 'summary';

export function InstrumentReadingTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore(TEST_ID);
  const [stored, setSettings] = useLocalStorage<Settings>('instrumentReading:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const history = useSignatureHistory('instrumentReading:sigHistory', { max: 120 });

  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => generateSession(s, 3, settings.difficulty).items.map(itemSignature),
      }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('instrumentReading:lastSeed', undefined, { pickSeed });

  const [phase, setPhase] = useState<Phase>('setup');
  const [session, setSession] = useState<Session | null>(null);
  const [mode, setMode] = useState(settings.mode);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const total = session?.items.length ?? 0;
  const answered = answers.filter((a) => a !== null).length;
  const isExam = mode === 'exam';
  const practiceDone = !isExam && total > 0 && answered === total;

  const { elapsed: practiceMs, reset: resetPracticeTimer } = useTimer(phase === 'sheet' && !isExam && !practiceDone);
  const examLimit = session && isExam ? session.items.length * LEVELS[session.difficulty].examSecPerItem : null;

  const submitExam = useCallback(() => {
    if (!session || submitted) return;
    const right = session.items.filter((it, i) => answers[i] === it.correctIndex).length;
    reportScore(right, session.items.length);
    setSubmitted(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  }, [session, submitted, answers, reportScore]);

  // The exam clock lives in a child keyed per run, so every session starts from 0.
  const [runId, setRunId] = useState(0);
  const [examClock, setExamClock] = useState<ClockState>({ remaining: null, elapsed: 0 });

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const s = generateSession(seed, settings.questionCount, settings.difficulty);
      history.add(s.items.map(itemSignature));
      setSession(s);
      setMode(settings.mode);
      setAnswers(s.items.map(() => null));
      setSubmitted(false);
      resetPracticeTimer();
      setRunId((n) => n + 1);
      setExamClock({ remaining: null, elapsed: 0 });
      setPhase('sheet');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [seedState, settings.questionCount, settings.difficulty, settings.mode, history, resetPracticeTimer],
  );
  const start = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replay = useCallback(() => launch(seedState.seed), [launch, seedState.seed]);
  const applySeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const pick = useCallback(
    (qi: number, oi: number) => {
      if (!session) return;
      if (isExam) {
        if (submitted) return;
        // Exam: change freely; tap the same picture again to leave it blank.
        setAnswers((prev) => prev.map((a, i) => (i === qi ? (a === oi ? null : oi) : a)));
        return;
      }
      if (answers[qi] !== null) return;
      setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)));
      reportScore(oi === session.items[qi]!.correctIndex ? 1 : 0, 1);
    },
    [session, isExam, submitted, answers, reportScore],
  );

  const backToSetup = useCallback(() => {
    setPhase('setup');
    setSession(null);
    setAnswers([]);
    setSubmitted(false);
  }, []);

  const right = session ? session.items.filter((it, i) => answers[i] === it.correctIndex).length : 0;
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      {session && isExam && (
        <ExamClock
          key={runId}
          limitSec={examLimit}
          running={phase === 'sheet' && !submitted}
          onExpire={submitExam}
          onTick={setExamClock}
        />
      )}

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-7xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3 md:gap-4">
          <button
            onClick={onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">Instrument Reading</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
            </div>
          </button>
          {phase !== 'setup' && session && (
            <div className="hidden md:flex items-center gap-2 ml-4 font-mono text-xs text-text-dim">
              <span className="text-text-dim/70">{DIFFICULTY_LABEL[session.difficulty]}</span>
              <span className="text-text-dim/40">·</span>
              <span className="text-text-dim/70">{isExam ? 'จำลองสอบ' : 'ฝึก'}</span>
              <span className="text-text-dim/40">·</span>
              <span className="text-text-dim/70">Seed</span>
              <span className="text-text font-medium">#{session.seed}</span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 md:gap-4 font-mono text-xs">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70">Score</span>
              <span className="text-text tabular-nums">
                {score.correct}
                <span className="text-text-dim/60">/{score.total}</span>
              </span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
                  resetScore();
                }}
                disabled={score.total === 0}
                aria-label="Reset score"
                className="ml-1 text-text-dim/70 hover:text-wrong disabled:opacity-30"
              >
                ↺
              </button>
            </div>
            {phase === 'sheet' && (
              <div
                className={clsx(
                  'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card tabular-nums',
                  isExam && examClock.remaining !== null && examClock.remaining < 30 && !submitted
                    ? 'border-wrong text-wrong'
                    : 'border-border text-text',
                )}
              >
                <span className="text-text-dim/70">{isExam ? '⏱' : 'T'}</span>
                {isExam
                  ? submitted
                    ? fmtClock(examClock.elapsed)
                    : fmtClock(examClock.remaining ?? examLimit ?? 0)
                  : formatDuration(practiceMs)}
              </div>
            )}
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px]"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 md:px-8 py-5 md:py-8">
        {phase === 'setup' && (
          <SetupScreen
            settings={settings}
            onChange={setSettings}
            onStart={start}
            seedState={seedState}
            onApplySeed={applySeed}
            onReplay={replay}
            onHelp={() => setShowHelp(true)}
          />
        )}

        {phase === 'sheet' && session && (
          <div className="pb-28 space-y-4">
            {isExam && submitted && (
              <ExamResult
                tally={tallyAnswers(answers, (a, i) => a === session.items[i]!.correctIndex, K_OPTIONS)}
                elapsedSec={examClock.elapsed}
              />
            )}
            {isExam && !submitted && (
              <p className="text-xs text-text-dim rounded-xl border border-border bg-bg-card px-3 py-2">
                จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง · แตะภาพเดิมซ้ำเพื่อยกเลิก (เว้นว่าง) · ตอบผิดหัก 1/3 ·
                เวลา {fmtClock(examLimit ?? 0)} เป็นค่าประมาณเพื่อฝึก ไม่ใช่เวลาทางการ
              </p>
            )}
            {session.items.map((it, i) => (
              <ItemCard
                key={`${session.seed}-${i}`}
                item={it}
                answer={answers[i] ?? null}
                revealed={isExam ? submitted : answers[i] !== null}
                onPick={(oi) => pick(i, oi)}
              />
            ))}
          </div>
        )}

        {phase === 'summary' && session && (
          <SummaryScreen
            session={session}
            answers={answers}
            isExam={isExam}
            elapsedSec={isExam ? examClock.elapsed : practiceMs / 1000}
            onBack={() => setPhase('sheet')}
            onReplay={replay}
            onAgain={backToSetup}
          />
        )}
      </main>

      {phase === 'sheet' && session && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
          <div className="max-w-7xl mx-auto px-3 md:px-8 py-3 flex items-center justify-between gap-3">
            <button
              onClick={backToSetup}
              className="px-3 py-2 rounded-lg font-mono text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border shrink-0"
            >
              ← {submitted || practiceDone ? 'ชุดใหม่' : 'เลิก'}
            </button>
            {isExam && !submitted ? (
              <>
                <div className="font-mono text-xs text-text-dim text-center">
                  ตอบแล้ว <span className="text-text font-semibold">{answered}/{total}</span>
                  <span className="hidden sm:inline"> · เว้นว่าง {total - answered}</span>
                </div>
                <button
                  onClick={() => {
                    if (total - answered > 0 && typeof window !== 'undefined' && !window.confirm(`ยังเว้นว่าง ${total - answered} ข้อ ส่งเลยไหม?`)) return;
                    submitExam();
                  }}
                  className="px-5 py-2 rounded-lg font-mono text-xs bg-accent text-bg shrink-0"
                >
                  ส่งคำตอบ
                </button>
              </>
            ) : (
              <>
                <div className="font-mono text-sm flex items-center gap-2 min-w-0">
                  <ResultBadge correct={right} total={Math.max(1, isExam ? total : answered)} showLine={false} size={30} />
                  <span className="tabular-nums">
                    <span className="font-semibold text-text">{right}</span>
                    <span className="text-text-dim">/{isExam ? total : answered}</span>
                    {!isExam && <span className="text-text-dim/70 text-xs ml-1">({answered}/{total} ข้อ)</span>}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setPhase('summary');
                    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
                  }}
                  disabled={answered === 0 && !submitted}
                  className={clsx(
                    'px-4 py-2 rounded-lg font-mono text-xs shrink-0 transition',
                    answered > 0 || submitted ? 'bg-accent text-bg' : 'bg-bg-card text-text-dim/50 border border-border',
                  )}
                >
                  สรุปผล →
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Exam clock ────────────────────────────────────────────────────────────────

type ClockState = { remaining: number | null; elapsed: number };

function ExamClock({
  limitSec,
  running,
  onExpire,
  onTick,
}: {
  limitSec: number | null;
  running: boolean;
  onExpire: () => void;
  onTick: (c: ClockState) => void;
}) {
  const { remaining, elapsed } = useExamClock(limitSec, running, onExpire);
  useEffect(() => onTick({ remaining, elapsed }), [remaining, elapsed, onTick]);
  return null;
}

// ── Setup ─────────────────────────────────────────────────────────────────────

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      role="radio"
      aria-checked={active}
      className={clsx(
        'px-3 py-1.5 rounded-lg text-xs font-mono transition',
        active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
      )}
    >
      {children}
    </button>
  );
}

function SetupScreen({
  settings,
  onChange,
  onStart,
  seedState,
  onApplySeed,
  onReplay,
  onHelp,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
  onHelp: () => void;
}) {
  const spec = LEVELS[settings.difficulty];
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-5 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-1">Instrument Reading</h2>
      <p className="text-sm text-text-dim mb-1">อ่านเครื่องวัด · Instrument Comprehension</p>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        ดูขอบฟ้าเทียมและเข็มทิศ (ระดับสูงขึ้นมีเครื่องวัดความสูงและ VSI) แล้วเลือกภาพเครื่องบินที่
        <strong className="text-text"> เอียง เชิด/กดหัว และหันทิศ</strong> ตรงกับเครื่องวัด จาก 4 ภาพ — ภาพมองไปทางทิศเหนือ
        เสมอ{' '}
        <button onClick={onHelp} className="text-accent underline underline-offset-2">
          วิธีอ่าน
        </button>
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">ความยาก · Difficulty</label>
          <div role="radiogroup" aria-label="Difficulty" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {DIFFICULTIES.map((d) => (
              <Chip key={d} active={settings.difficulty === d} onClick={() => onChange({ ...settings, difficulty: d })}>
                {DIFFICULTY_LABEL[d]}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/90 leading-relaxed">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>

        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">จำนวนข้อ · Questions</label>
          <div role="radiogroup" aria-label="Questions" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {QUESTION_COUNTS.map((c) => (
              <Chip key={c} active={settings.questionCount === c} onClick={() => onChange({ ...settings, questionCount: c })}>
                {c}
              </Chip>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle value={settings.mode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && (
            <p className="mt-1 text-[11px] text-text-dim/80">
              เวลา {fmtClock(settings.questionCount * spec.examSecPerItem)} ({spec.examSecPerItem} วินาที/ข้อ) —
              ค่าประมาณเพื่อฝึก ไม่ใช่เวลาทางการของ SIAP
            </p>
          )}
        </div>
      </div>

      <div className="mt-6">
        <label className="block font-mono text-[11px] text-text-dim mb-2">
          Seed <span className="text-text-dim/50">— ใส่เลขเดิมเพื่อเล่นชุดเดิม</span>
        </label>
        <SeedBar
          seed={seedState.seed}
          draft={seedState.draft}
          draftValid={seedState.draftValid}
          onDraftChange={seedState.setDraft}
          onApply={onApplySeed}
          onNew={onStart}
          onReplay={onReplay}
        />
      </div>

      <button onClick={onStart} className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold transition">
        เริ่ม · Start →
      </button>
    </div>
  );
}

// ── Summary ───────────────────────────────────────────────────────────────────

function SummaryScreen({
  session,
  answers,
  isExam,
  elapsedSec,
  onBack,
  onReplay,
  onAgain,
}: {
  session: Session;
  answers: Array<number | null>;
  isExam: boolean;
  elapsedSec: number;
  onBack: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = session.items.length;
  const answered = answers.filter((a) => a !== null).length;
  const right = session.items.filter((it, i) => answers[i] === it.correctIndex).length;

  // Which reading went wrong, over all wrong picks.
  const misses = useMemo(() => {
    const c = { bank: 0, pitch: 0, heading: 0 };
    session.items.forEach((it, i) => {
      const a = answers[i];
      if (a === null || a === undefined || a === it.correctIndex) return;
      for (const d of it.diffs[a]!) c[d]++;
    });
    return c;
  }, [session, answers]);
  const wrong = answered - right;

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="rounded-2xl border border-border bg-bg-card p-5 md:p-8">
        <ResultHeader correct={right} total={isExam ? total : Math.max(answered, 1)} className="mb-4" />
        <p className="text-text-dim text-sm mb-5">
          {DIFFICULTY_LABEL[session.difficulty]} · {isExam ? 'จำลองสอบ' : 'ฝึก'} · ถูก {right} จาก {isExam ? total : answered} ข้อ ·
          เวลา {fmtClock(elapsedSec)}
        </p>

        <div className="grid grid-cols-3 gap-3 mb-5">
          <Stat label="ความแม่นยำ" value={answered ? `${Math.round((right / answered) * 100)}%` : '–'} />
          <Stat label="ตอบแล้ว" value={`${answered}/${total}`} />
          <Stat label="วินาที/ข้อ" value={answered ? (elapsedSec / answered).toFixed(1) : '–'} />
        </div>

        <div className="mb-5">
          <div className="font-mono text-[11px] text-text-dim mb-2">ตอบผิดเพราะอ่านพลาดเรื่อง… (จาก {wrong} ข้อที่ผิด)</div>
          <div className="grid grid-cols-3 gap-2">
            {(['bank', 'pitch', 'heading'] as const).map((d) => (
              <div key={d} className="rounded-md border border-border bg-bg/40 px-2 py-2 text-center">
                <div className="text-xs text-text-dim">{DIM_TH[d]}</div>
                <div className={clsx('font-display text-xl tabular-nums', misses[d] ? 'text-wrong' : 'text-text')}>{misses[d]}</div>
              </div>
            ))}
          </div>
          {wrong > 0 && (
            <p className="mt-2 text-[11px] text-text-dim leading-relaxed">
              {misses.bank >= Math.max(misses.pitch, misses.heading)
                ? 'พลาดเรื่องการเอียงบ่อยสุด: จำไว้ว่าเส้นขอบฟ้าเอียงสวนทางกับเครื่อง — ดูสามเหลี่ยมชี้ฟ้าเทียบขีด 0'
                : misses.pitch >= misses.heading
                  ? 'พลาดเรื่องเชิด/กดหัวบ่อยสุด: เส้นขอบฟ้าอยู่ใต้สัญลักษณ์ = เชิดหัว และดู VSI ยืนยัน (ขึ้น = ไต่)'
                  : 'พลาดเรื่องทิศบ่อยสุด: ภาพมองไปทางเหนือเสมอ E อยู่ขวา W อยู่ซ้าย หัวที่ห่างออกไป = มุ่งไปทางเหนือ'}
            </p>
          )}
        </div>

        <div className="mb-5 font-mono text-[11px] text-text-dim/70">
          Seed <span className="text-text-dim">#{session.seed}</span> — เล่นซ้ำเพื่อทำชุดเดิม
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={onBack} className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-sm">
            ← ดูเฉลย
          </button>
          <button onClick={onReplay} className="px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono text-sm">
            เล่นชุดนี้ซ้ำ
          </button>
          <button onClick={onAgain} className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono text-sm font-semibold">
            ชุดใหม่
          </button>
        </div>
      </div>
      {isExam && (
        <ExamResult tally={tallyAnswers(answers, (a, i) => a === session.items[i]!.correctIndex, K_OPTIONS)} elapsedSec={elapsedSec} />
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-accent/30 bg-accent/5 p-3 text-center">
      <div className="font-mono text-[11px] text-text-dim mb-1">{label}</div>
      <div className="font-display text-2xl text-text tabular-nums">{value}</div>
    </div>
  );
}
