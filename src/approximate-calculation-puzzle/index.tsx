import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type {
  ApproxQuestion,
  ApproxSettings,
  Difficulty,
  DistractorKind,
  ExamMode,
  PracticeMode,
  SessionResult,
} from './types';
import { QuestionCard } from './QuestionCard';
import { HowToPlay } from './HowToPlay';
import { DEFAULT_DIFFICULTY, generateSession, signatureOf } from './generate';
import { DifficultyChips } from '@/rotation-puzzle/DifficultyChips';
import { APPROX_LEVEL_SPEC } from './generate/difficulty';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { exportApproxPdf } from './exportPdf';

import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, ExamResult, tallyAnswers, type ExamTally } from '@/shared/exam';
import { EXAM_K, ExamClockChip, ExamNotice, ExamTimeHint, confirmBlanks, examLimitSec } from './exam';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const COUNT_PRESETS = [5, 10, 20, 50] as const;

type Phase = 'setup' | 'answering' | 'revealed' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

/** Format an option value. The unit is shown once in the stem, not on each option. */
function formatValue(value: number, precision: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

/** A value with its unit, for the review ("$1,200", "1,200 kg"). */
function withUnit(value: string, unit: string): string {
  return unit === '$' ? `$${value}` : `${value} ${unit}`;
}

/** Short tag for the mistake each wrong option models. */
const DISTRACTOR_LABEL: Record<DistractorKind, string> = {
  'order-of-magnitude': 'decimal slip',
  'wrong-operation': 'wrong operation',
  'partial-step': 'stopped a step early',
  'forgot-conversion': 'missed a conversion',
  'factor-of-two': 'factor-of-two slip',
  'ladder-neighbor': 'neighbouring rung',
};

export function ApproximateCalculationPuzzle({ onHome }: Props = {}) {
  const [settings, setSettings] = useLocalStorage<ApproxSettings>('approxCalc:settings', {
    count: 10,
    mode: 'sequential',
    difficulty: DEFAULT_DIFFICULTY,
    examMode: 'practice',
  });

  const mode: PracticeMode = settings.mode ?? 'sequential';
  const examMode: ExamMode = settings.examMode ?? 'practice';
  const history = useSignatureHistory('approxCalc:sigHistory', { max: 50 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          generateSession({ ...settings, count: Math.min(settings.count, 8) }, s).map((q) =>
            signatureOf(q.problem),
          ),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('approxCalc:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [questions, setQuestions] = useState<ApproxQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [focused, setFocused] = useState(0);
  const [results, setResults] = useState<SessionResult[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [sheetSubmitted, setSheetSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const reduced = useReducedMotion();
  // Exam mode is fixed per run (always the sheet layout); the clock chip is
  // keyed by runId so it restarts at 0.
  const [sheetExamMode, setSheetExamMode] = useState<ExamMode>('practice');
  const [runId, setRunId] = useState(0);
  const examStartRef = useRef(0);
  const [examElapsed, setExamElapsed] = useState(0);
  const isExam = sheetExamMode === 'exam';

  const timerRunning =
    phase === 'answering' ||
    phase === 'revealed' ||
    (phase === 'sheet' && !sheetSubmitted);
  const { elapsed, reset: resetTimer } = useTimer(timerRunning);

  const current = questions[currentIdx] ?? null;

  const launch = useCallback(
    (useSeed: number) => {
      seedState.commit(useSeed);
      const qs = generateSession(settings, useSeed);
      setQuestions(qs);
      history.add(qs.map((q) => signatureOf(q.problem)));
      setResults([]);
      resetTimer();
      setSheetExamMode(examMode);
      setRunId((n) => n + 1);
      examStartRef.current = performance.now();
      setExamElapsed(0);
      if (mode === 'sheet' || examMode === 'exam') {
        setAnswers({});
        setSheetSubmitted(false);
        setPhase('sheet');
      } else {
        setCurrentIdx(0);
        setPick(null);
        setFocused(0);
        setPhase('answering');
      }
    },
    [settings, mode, examMode, resetTimer, seedState, history],
  );

  // A fresh set of brand-new problems (new random seed each time).
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  // The exact same set again, rebuilt deterministically from the stored seed.
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  // Reproduce an exact set from a typed/pasted seed.
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const handleSheetPick = useCallback(
    (qIdx: number, optIdx: number) => {
      if (sheetSubmitted) return;
      if (isExam) {
        // Exam: tap the same option again to clear it (leave the item blank).
        setAnswers((prev) => {
          const next = { ...prev };
          if (next[qIdx] === optIdx) delete next[qIdx];
          else next[qIdx] = optIdx;
          return next;
        });
        return;
      }
      setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
    },
    [sheetSubmitted, isExam],
  );

  const examLimit = useMemo(() => examLimitSec(questions), [questions]);
  const examTally = useMemo<ExamTally | null>(
    () =>
      isExam
        ? tallyAnswers(
            questions.map((_, i) => answers[i] ?? null),
            (a, i) => questions[i]!.options[a]!.isCorrect,
            EXAM_K,
          )
        : null,
    [isExam, questions, answers],
  );

  const submitSheet = useCallback(() => {
    if (sheetSubmitted) return;
    const computed: SessionResult[] = questions.map((q, i) => {
      const picked = answers[i];
      if (picked === undefined) {
        return { question: q, pickedIndex: -1, correct: false };
      }
      return { question: q, pickedIndex: picked, correct: q.options[picked]!.isCorrect };
    });
    setResults(computed);
    setSheetSubmitted(true);
    if (isExam) setExamElapsed(Math.min(examLimit, Math.ceil((performance.now() - examStartRef.current) / 1000)));
    reportResult('approximate-calculation', computed.filter((r) => r.correct).length, computed.length);
  }, [questions, answers, sheetSubmitted, isExam, examLimit]);

  const handlePick = useCallback(
    (idx: number) => {
      if (!current || phase !== 'answering') return;
      const opt = current.options[idx]!;
      setPick(idx);
      setPhase('revealed');
      reportResult('approximate-calculation', opt.isCorrect ? 1 : 0, 1);
      setResults((prev) => [
        ...prev,
        { question: current, pickedIndex: idx, correct: opt.isCorrect },
      ]);
    },
    [current, phase],
  );

  const nextQuestion = useCallback(() => {
    if (phase !== 'revealed') return;
    if (currentIdx + 1 >= questions.length) {
      setPhase('summary');
      return;
    }
    setCurrentIdx((i) => i + 1);
    setPick(null);
    setFocused(0);
    setPhase('answering');
  }, [phase, currentIdx, questions.length]);

  const backToSetup = useCallback(() => {
    setPhase('setup');
    setQuestions([]);
    setCurrentIdx(0);
    setPick(null);
    setResults([]);
    setAnswers({});
    setSheetSubmitted(false);
  }, []);

  // Keyboard navigation during answering / revealed.
  useEffect(() => {
    if (phase !== 'answering' && phase !== 'revealed') return;
    if (showHelp) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'n' || e.key === 'N') {
        if (phase === 'revealed') {
          e.preventDefault();
          nextQuestion();
        }
        return;
      }
      if (
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown'
      ) {
        if (phase !== 'answering') return;
        e.preventDefault();
        setFocused((f) => {
          const delta = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
          return Math.max(0, Math.min(LETTERS.length - 1, f + delta));
        });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (phase === 'answering') handlePick(focused);
        else if (phase === 'revealed') nextQuestion();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, focused, handlePick, nextQuestion, showHelp]);

  const score = useMemo(() => results.filter((r) => r.correct).length, [results]);
  const accuracy = results.length > 0 ? Math.round((score / results.length) * 100) : 0;

  const showScore =
    phase === 'answering' || phase === 'revealed' || (phase === 'sheet' && sheetSubmitted);
  const showTimer =
    phase === 'answering' || phase === 'revealed' || phase === 'sheet';

  return (
    <div className="min-h-full bg-instrument">
      <HowToPlay open={showHelp} onClose={() => setShowHelp(false)} />

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          {onHome ? (
            <button
              onClick={onHome}
              aria-label="Back to home"
              className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
            >
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight text-left">
                <div className="group-hover:text-text">Approximation</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Approximation</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}
          <div className="ml-auto flex items-center gap-3 md:gap-5 font-mono text-xs">
            {showScore && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">Score</span>
                <span className="text-text tabular-nums">
                  {score}<span className="text-text-dim/60">/{results.length}</span>
                </span>
                {results.length > 0 && (
                  <>
                    <span className="text-text-dim/40">·</span>
                    <span className="text-accent tabular-nums">{accuracy}%</span>
                  </>
                )}
              </div>
            )}
            {phase === 'sheet' && isExam && (
              <ExamClockChip
                key={runId}
                limitSec={examLimit}
                running={!sheetSubmitted}
                onExpire={submitSheet}
                finalSec={examElapsed}
              />
            )}
            {showTimer && !(phase === 'sheet' && isExam) && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">T</span>
                <span className="text-text tabular-nums">{formatDuration(elapsed)}</span>
              </div>
            )}
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card hover:bg-bg-card-hover text-text-dim hover:text-text"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-10">
        {phase === 'setup' && (
          <SetupScreen
            settings={settings}
            onChange={setSettings}
            onStart={startSession}
            seedState={seedState}
            onApplySeed={applyTypedSeed}
            onReplay={replaySet}
          />
        )}

        {(phase === 'answering' || phase === 'revealed') && current && (
          <div className="flex flex-col gap-6">
            <QuestionCard
              question={current}
              questionNumber={currentIdx + 1}
              totalQuestions={questions.length}
            />
            <OptionsGrid
              question={current}
              phase={phase}
              pick={pick}
              focused={focused}
              onPick={handlePick}
              onFocus={setFocused}
              reduced={!!reduced}
            />
            <AnimatePresence mode="wait">
              {phase === 'revealed' && pick !== null && (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.25 }}
                  className="rounded-xl border border-border bg-bg-card p-4 md:p-5"
                >
                  <RevealPanel question={current} pickedIndex={pick} />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="flex items-center justify-between gap-3">
              <button
                onClick={backToSetup}
                className="px-3 py-2 rounded-lg font-mono first-letter:uppercase text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
              >
                ← End session
              </button>
              <button
                onClick={nextQuestion}
                disabled={phase !== 'revealed'}
                className={clsx(
                  'px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs transition shrink-0',
                  phase === 'revealed'
                    ? 'bg-accent text-bg'
                    : 'bg-bg-card text-text-dim/60 cursor-not-allowed border border-border',
                )}
              >
                {currentIdx + 1 >= questions.length ? 'Finish' : 'Next →'}
              </button>
            </div>
          </div>
        )}

        {phase === 'sheet' && (
          <SheetScreen
            questions={questions}
            answers={answers}
            submitted={sheetSubmitted}
            seed={seed}
            reduced={!!reduced}
            exam={isExam ? { limitSec: examLimit, tally: examTally!, elapsedSec: examElapsed } : null}
            onPick={handleSheetPick}
            onSubmit={submitSheet}
            onEndSession={backToSetup}
            onViewSummary={() => setPhase('summary')}
          />
        )}

        {phase === 'summary' && (
          <SummaryScreen
            results={results}
            elapsedMs={isExam ? examElapsed * 1000 : elapsed}
            seed={seed}
            exam={isExam ? { tally: examTally!, elapsedSec: examElapsed } : null}
            onReplay={replaySet}
            onAgain={() => {
              setPhase('setup');
            }}
          />
        )}
      </main>
    </div>
  );
}

// ---- Sub-components ----

function SetupScreen({
  settings,
  onChange,
  onStart,
  seedState,
  onApplySeed,
  onReplay,
}: {
  settings: ApproxSettings;
  onChange: (s: ApproxSettings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
}) {
  const modes: Array<{ value: PracticeMode; label: string; hint: string }> = [
    { value: 'sequential', label: 'One at a time', hint: 'Answer → instant feedback → next.' },
    {
      value: 'sheet',
      label: 'Practice sheet',
      hint: 'All questions on one page — answer in any order, then submit to reveal everything.',
    },
  ];
  const activeMode: PracticeMode = settings.mode ?? 'sequential';
  const activeExam: ExamMode = settings.examMode ?? 'practice';
  const level: Difficulty = settings.difficulty ?? DEFAULT_DIFFICULTY;
  const [lo, hi] = APPROX_LEVEL_SPEC[level].spacing;
  const levelHint: Record<Difficulty, string> = {
    easy: 'One operation. A rough one-digit rounding is enough.',
    medium: 'Two operations or a percentage complement. Round to two digits.',
    hard: 'Two or three operations with a unit conversion (×60, L → kg, round trips).',
    expert: 'Three operations; options sit close together, so round carefully.',
  };

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-2">Approximate Calculation</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        Real-world word problems with numbers chosen to sit just off round values. Round, estimate
        in your head, and pick the closest of five answers — no exact arithmetic needed.
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle value={activeExam} onChange={(m) => onChange({ ...settings, examMode: m })} />
          {activeExam === 'exam' && (
            <>
              <ExamTimeHint difficulty={level} count={settings.count} />
              <p className="mt-1 text-[11px] text-text-dim/80">ทุกข้ออยู่ในหน้าเดียว ตอบข้อไหนก่อนก็ได้ (all questions on one sheet)</p>
            </>
          )}
        </div>

        {activeExam === 'practice' && (
        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Layout
          </label>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {modes.map((m) => {
              const active = activeMode === m.value;
              return (
                <button
                  key={m.value}
                  onClick={() => onChange({ ...settings, mode: m.value })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
                    active
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">
            {modes.find((m) => m.value === activeMode)?.hint}
          </p>
        </div>
        )}

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Difficulty
          </label>
          <DifficultyChips value={level} onChange={(d) => onChange({ ...settings, difficulty: d })} />
          <p className="mt-2 text-[11px] text-text-dim/80">
            {levelHint[level]} Options are {Math.round(lo * 100)}–{Math.round(hi * 100)}% apart.
          </p>
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Questions
          </label>
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {COUNT_PRESETS.map((c) => {
              const active = settings.count === c;
              return (
                <button
                  key={c}
                  onClick={() => onChange({ ...settings, count: c })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
                    active
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {c}
                </button>
              );
            })}
            <div className="flex items-center gap-2 px-2 py-1">
              <span className="text-[11px] text-text-dim font-mono">Custom:</span>
              <input
                type="number"
                min={1}
                max={100}
                value={settings.count}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                  onChange({ ...settings, count: n });
                }}
                className="w-16 px-2 py-1 rounded-md border border-border bg-bg-card text-text font-mono text-xs tabular-nums focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
          Seed <span className="text-text-dim/50 normal-case tracking-normal">— paste one to replay an exact set</span>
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

      <button
        onClick={onStart}
        className="mt-7 w-full px-4 py-3 rounded-xl bg-accent text-bg font-mono first-letter:uppercase text-sm font-semibold transition"
      >
        Start session →
      </button>
    </div>
  );
}

function OptionsGrid({
  question,
  phase,
  pick,
  focused,
  onPick,
  onFocus,
  reduced,
}: {
  question: ApproxQuestion;
  phase: Phase;
  pick: number | null;
  focused: number;
  onPick: (i: number) => void;
  onFocus: (i: number) => void;
  reduced: boolean;
}) {
  const { precision } = question.problem;
  return (
    <section aria-label="Answer choices">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4">
        {question.options.map((opt, i) => (
          <OptionCard
            key={`${question.id}-${i}`}
            label={formatValue(opt.value, precision)}
            letter={LETTERS[i]!}
            isCorrect={opt.isCorrect}
            selected={pick === i}
            focused={focused === i}
            phase={phase}
            onPick={() => onPick(i)}
            onFocus={() => onFocus(i)}
            index={i}
            reduced={reduced}
          />
        ))}
      </div>
    </section>
  );
}

function OptionCard({
  label,
  letter,
  isCorrect,
  selected,
  focused,
  phase,
  onPick,
  onFocus,
  index,
  reduced,
}: {
  label: string;
  letter: string;
  isCorrect: boolean;
  selected: boolean;
  focused: boolean;
  phase: Phase;
  onPick: () => void;
  onFocus: () => void;
  index: number;
  reduced: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const revealed = phase === 'revealed';
  const showCorrectRing = revealed && isCorrect;
  const showWrongRing = revealed && selected && !isCorrect;
  const showPendingRing = !revealed && selected;

  useEffect(() => {
    if (focused && ref.current) ref.current.focus({ preventScroll: true });
  }, [focused]);

  return (
    <motion.button
      ref={ref}
      onClick={onPick}
      onFocus={onFocus}
      disabled={revealed}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduced ? { duration: 0 } : { delay: index * 0.05, duration: 0.2 }}
      whileTap={revealed || reduced ? undefined : { scale: 0.98 }}
      aria-label={`Option ${letter}: ${label}`}
      className={clsx(
        'relative rounded-2xl border bg-bg-card p-5 md:p-6 transition-colors text-text card-focus-ring',
        !revealed && 'hover:bg-bg-card-hover hover:border-border-strong',
        showCorrectRing && 'border-correct',
        showWrongRing && 'border-wrong',
        showPendingRing && 'border-accent',
        !showCorrectRing && !showWrongRing && !showPendingRing && 'border-border',
      )}
      style={
        showCorrectRing
          ? { boxShadow: '0 0 0 2px var(--correct)' }
          : showWrongRing
          ? { boxShadow: '0 0 0 2px var(--wrong)' }
          : showPendingRing
          ? { boxShadow: '0 0 0 2px var(--accent)' }
          : undefined
      }
    >
      <div className="absolute top-2 left-2 font-mono text-[11px] text-text-dim">
        {letter}
      </div>
      {revealed && (
        <div className="absolute top-2 right-2">
          {isCorrect ? <CheckIcon /> : selected ? <XIcon /> : null}
        </div>
      )}
      <div className="flex items-center justify-center mt-3 font-mono tabular-nums text-lg md:text-xl">
        {label}
      </div>
    </motion.button>
  );
}

function RevealPanel({
  question,
  pickedIndex,
}: {
  question: ApproxQuestion;
  pickedIndex: number;
}) {
  const { unit, precision, exactValue } = question.problem;
  const pickedOption = pickedIndex >= 0 ? question.options[pickedIndex] : undefined;
  const correct = pickedOption?.isCorrect ?? false;
  const unanswered = pickedIndex < 0;
  const correctLetter =
    LETTERS[question.options.findIndex((o) => o.isCorrect)] ?? LETTERS[0];
  const exactPrecision = precision + (exactValue < 100 ? 1 : 0);
  return (
    <div>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div
          className={clsx('text-sm font-medium', correct ? 'text-correct' : 'text-wrong')}
        >
          {unanswered ? 'Not answered' : correct ? 'Correct' : 'Incorrect'}
        </div>
        <div className="font-mono text-xs text-text-dim">
          Correct answer: <span className="text-text">{correctLetter}</span>{' '}
          <span className="text-accent tabular-nums">
            ({withUnit(formatValue(question.correctValue, precision), unit)})
          </span>
        </div>
      </div>

      <div className="mt-3 rounded-lg border border-border bg-bg/40 px-3 py-2 font-mono text-xs text-text-dim tabular-nums">
        Exact ≈ <span className="text-text">{withUnit(formatValue(exactValue, exactPrecision), unit)}</span>
        <span className="text-text-dim/50"> · </span>
        nearest option <span className="text-correct">{formatValue(question.correctValue, precision)}</span>
        <span className="text-text-dim/50"> · </span>
        options {formatValue(question.step, precision)} apart (
        {Math.round((question.step / question.correctValue) * 100)}%)
      </div>

      <div className="mt-3 rounded-lg border border-accent/30 bg-accent/5 p-3 md:p-4">
        <div className="font-mono text-[11px] first-letter:uppercase text-accent mb-1">
          Quick mental logic
        </div>
        <div className="font-mono text-sm text-text mb-2">{question.problem.formula}</div>
        <div className="text-sm text-text-dim leading-relaxed">
          {question.problem.mentalLogic}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {question.options.map((opt, i) => (
          <div
            key={i}
            className={clsx(
              'rounded-md p-2 border',
              opt.isCorrect
                ? 'border-correct/30 bg-correct/5 text-correct'
                : i === pickedIndex
                  ? 'border-wrong/40 bg-wrong/5 text-text-dim'
                  : 'border-border bg-bg/30 text-text-dim',
            )}
          >
            <div className="font-mono">
              <span className="font-semibold mr-1">{LETTERS[i]}</span>
              <span className="tabular-nums mr-2 text-text">{formatValue(opt.value, precision)}</span>
              <span className="text-[11px] opacity-80">
                {opt.isCorrect ? 'closest to exact' : DISTRACTOR_LABEL[opt.distractorKind ?? 'ladder-neighbor']}
              </span>
            </div>
            {!opt.isCorrect && <div className="mt-0.5 leading-snug opacity-90">{opt.rationale}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function SheetScreen({
  questions,
  answers,
  submitted,
  seed,
  reduced,
  exam,
  onPick,
  onSubmit,
  onEndSession,
  onViewSummary,
}: {
  questions: ApproxQuestion[];
  answers: Record<number, number>;
  submitted: boolean;
  seed: number;
  reduced: boolean;
  /** Exam mode: time limit and, after submit, the tally. null = practice. */
  exam: { limitSec: number; tally: ExamTally; elapsedSec: number } | null;
  onPick: (qIdx: number, optIdx: number) => void;
  onSubmit: () => void;
  onEndSession: () => void;
  onViewSummary: () => void;
}) {
  const answeredCount = Object.keys(answers).length;
  const total = questions.length;
  const score = questions.reduce((acc, q, i) => {
    const picked = answers[i];
    return acc + (picked !== undefined && q.options[picked]?.isCorrect ? 1 : 0);
  }, 0);
  const accuracyPct = answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0;
  const scorePct = total > 0 ? Math.round((score / total) * 100) : 0;

  return (
    <>
      <div className="mb-6 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        Seed <span className="text-text-dim">#{seed}</span>
      </div>
      {exam && !submitted && <ExamNotice limitSec={exam.limitSec} />}
      {exam && submitted && (
        <div className="mb-8">
          <ExamResult tally={exam.tally} elapsedSec={exam.elapsedSec} />
        </div>
      )}
      <div className="flex flex-col gap-10 pb-28">
        {questions.map((q, i) => {
          const picked = answers[i];
          const cardPhase: Phase = submitted ? 'revealed' : 'answering';
          return (
            <section key={q.id} id={`q-${i}`} data-pdf-q={i} className="flex flex-col gap-4 scroll-mt-24">
              <QuestionCard question={q} questionNumber={i + 1} totalQuestions={total} />
              <OptionsGrid
                question={q}
                phase={cardPhase}
                pick={picked ?? null}
                focused={-1}
                onPick={(optIdx) => onPick(i, optIdx)}
                onFocus={() => {}}
                reduced={reduced}
              />
              {submitted && (
                <div className="rounded-xl border border-border bg-bg-card p-4 md:p-5">
                  <RevealPanel question={q} pickedIndex={picked ?? -1} />
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="fixed bottom-0 inset-x-0 z-20 border-t border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={onEndSession}
              className="px-3 py-2 rounded-lg font-mono first-letter:uppercase text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
            >
              {submitted ? '← New session' : '← End session'}
            </button>
            <button
              onClick={() => exportApproxPdf(questions)}
              disabled={questions.length === 0}
              className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs border border-accent/40 text-accent hover:bg-accent/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
            >
              Export PDF
            </button>
          </div>
          {submitted ? (
            <>
              <div className="font-mono text-xs text-text-dim flex flex-wrap items-center gap-x-2 gap-y-0.5 justify-center">
                <span>
                  Accuracy{' '}
                  <span className="text-text tabular-nums">
                    {score}<span className="text-text-dim/60">/{answeredCount}</span>
                  </span>{' '}
                  <span className="text-accent tabular-nums">({accuracyPct}%)</span>
                </span>
                <span className="text-text-dim/40">·</span>
                <span>
                  Score{' '}
                  <span className="text-text tabular-nums">
                    {score}<span className="text-text-dim/60">/{total}</span>
                  </span>{' '}
                  <span className="text-accent tabular-nums">({scorePct}%)</span>
                </span>
              </div>
              <button
                onClick={onViewSummary}
                className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs bg-accent text-bg transition shrink-0"
              >
                View summary →
              </button>
            </>
          ) : (
            <>
              <div className="font-mono text-xs text-text-dim">
                Answered{' '}
                <span className="text-text tabular-nums">{answeredCount}</span>
                <span className="text-text-dim/60">/{total}</span>
              </div>
              <button
                onClick={() => {
                  if (exam && !confirmBlanks(total - answeredCount)) return;
                  onSubmit();
                }}
                className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs bg-accent text-bg transition shrink-0"
              >
                {exam ? 'ส่งคำตอบ' : 'Submit'}
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function SummaryScreen({
  results,
  elapsedMs,
  seed,
  exam,
  onReplay,
  onAgain,
}: {
  results: SessionResult[];
  elapsedMs: number;
  seed: number;
  exam: { tally: ExamTally; elapsedSec: number } | null;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const attempted = results.filter((r) => r.pickedIndex >= 0).length;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <ResultHeader correct={correct} total={total} className="mb-4" />
      <p className="text-text-dim text-sm mb-6">
        You answered {correct} of {total} correctly in {formatDuration(elapsedMs)}.
      </p>

      {exam && (
        <div className="mb-5">
          <ExamResult tally={exam.tally} elapsedSec={exam.elapsedSec} />
        </div>
      )}

      <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 mb-5">
        <div className="font-mono text-[11px] first-letter:uppercase text-accent mb-2">
          Overall
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">
              Accuracy
            </div>
            <div className="flex items-baseline gap-2">
              <div className="font-display text-4xl text-text tabular-nums">{accuracyPct}%</div>
              <div className="text-text-dim text-sm tabular-nums">
                {correct}/{attempted}
              </div>
            </div>
          </div>
          <div>
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">
              Score
            </div>
            <div className="flex items-baseline gap-2">
              <div className="font-display text-4xl text-text tabular-nums">{scorePct}%</div>
              <div className="text-text-dim text-sm tabular-nums">
                {correct}/{total}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        Seed <span className="text-text-dim">#{seed}</span>{' '}
        <span className="text-text-dim/50">— replay to retry this exact set</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onReplay}
          className="sm:w-auto px-4 py-3 rounded-xl border border-accent/40 text-accent hover:bg-accent/10 font-mono first-letter:uppercase text-sm transition"
        >
          Replay this set
        </button>
        <button
          onClick={onAgain}
          className="flex-1 px-4 py-3 rounded-xl bg-accent text-bg font-mono first-letter:uppercase text-sm font-semibold transition"
        >
          New session
        </button>
      </div>

      <div className="mt-6">
        <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
          Question log
        </div>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {results.map((r, i) => (
            <div
              key={i}
              className="flex items-center gap-2 rounded-md border border-border bg-bg/30 px-2.5 py-1.5 text-[11px] font-mono"
            >
              <span className="text-text-dim w-6 tabular-nums">{i + 1}.</span>
              <span className="flex-1 truncate text-text-dim/90">{r.question.problem.formula}</span>
              <span className={clsx('shrink-0', r.correct ? 'text-correct' : 'text-wrong')}>
                {r.correct ? '✓' : '✕'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function CheckIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx={12} cy={12} r={10} fill="var(--correct)" opacity={0.18} />
      <path
        d="M7 12l3.5 3.5L17 9"
        stroke="var(--correct)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx={12} cy={12} r={10} fill="var(--wrong)" opacity={0.18} />
      <path d="M8 8l8 8M16 8l-8 8" stroke="var(--wrong)" strokeWidth={2.4} strokeLinecap="round" />
    </svg>
  );
}

export default ApproximateCalculationPuzzle;
