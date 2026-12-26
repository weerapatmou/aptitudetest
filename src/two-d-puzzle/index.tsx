import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, DifficultyOrMixed, Puzzle, Settings, ShapeScope, SheetResult } from './types';
import { DIFFICULTY_LABEL } from './types';
import { DifficultyBadge } from './DifficultyBadge';
import { PromptFigure } from './PromptFigure';
import { ChoiceCard } from './ChoiceCard';
import { SolutionFigure } from './SolutionFigure';
import { HowToPlay } from './HowToPlay';
import { generateSession, signatureOf } from './generate';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { exportTwoDPdf } from './exportPdf';

import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, ExamResult, tallyAnswers, type ExamTally } from '@/shared/exam';
import { EXAM_K, EXAM_SEC_PER_ITEM, examLimitEstimate, examLimitSec } from './exam';
import {
  CLOCK_ZERO,
  ExamAnswerTag,
  ExamClock,
  ExamClockChip,
  ExamSetupTime,
  ExamSheetNotice,
  scrollTop,
  type ExamClockState,
} from '../rotation-puzzle/examKit';
const LETTERS = ['a', 'b', 'c', 'd', 'e'] as const;
const COUNT_PRESETS = [10, 20, 30, 40] as const;

type Phase = 'setup' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

function setsEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sb = new Set(b);
  return a.every((x) => sb.has(x));
}

export function TwoDPuzzle({ onHome }: Props = {}) {
  const [settings, setSettings] = useLocalStorage<Settings>('twoDPuzzle:settings', {
    count: 20,
    difficulty: 'mixed',
    shapeScope: 'varied',
  });
  const history = useSignatureHistory('twoDPuzzle:sigHistory', { max: 80 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          generateSession({ ...settings, count: Math.min(settings.count, 8) }, s).map(signatureOf),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('twoDPuzzle:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<Record<number, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  /** Exam run: fixed at launch, so changing the setting mid-run changes nothing. */
  const [isExam, setIsExam] = useState(false);
  const [examLimit, setExamLimit] = useState(0);
  const [runId, setRunId] = useState(0);
  const [examClock, setExamClock] = useState<ExamClockState>(CLOCK_ZERO);
  const reduced = useReducedMotion();

  const { elapsed, reset: resetTimer } = useTimer(phase === 'sheet' && !submitted);

  const launch = useCallback(
    (useSeed: number) => {
      seedState.commit(useSeed);
      const pz = generateSession(settings, useSeed);
      setPuzzles(pz);
      history.add(pz.map(signatureOf));
      setAnswers({});
      setSubmitted(false);
      const exam = settings.mode === 'exam';
      setIsExam(exam);
      if (exam) {
        setExamLimit(examLimitSec(pz));
        setRunId((n) => n + 1);
        setExamClock(CLOCK_ZERO);
      }
      resetTimer();
      setPhase('sheet');
    },
    [settings, resetTimer, seedState, history],
  );

  // A fresh set of brand-new puzzles (new random seed each time).
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  // The exact same set again, rebuilt deterministically from the stored seed.
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  // Reproduce an exact set from a typed/pasted seed.
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const toggleChoice = useCallback(
    (qIdx: number, choiceIdx: number) => {
      if (submitted) return;
      setAnswers((prev) => {
        const cur = prev[qIdx] ?? [];
        const next = cur.includes(choiceIdx)
          ? cur.filter((i) => i !== choiceIdx)
          : [...cur, choiceIdx];
        return { ...prev, [qIdx]: next };
      });
    },
    [submitted],
  );

  const clearChoices = useCallback(
    (qIdx: number) => {
      if (submitted) return;
      setAnswers((prev) => ({ ...prev, [qIdx]: [] }));
    },
    [submitted],
  );

  const backToSetup = useCallback(() => {
    setPhase('setup');
    setPuzzles([]);
    setAnswers({});
    setSubmitted(false);
  }, []);

  const results = useMemo<SheetResult[]>(
    () =>
      puzzles.map((p, i) => {
        const selected = answers[i] ?? [];
        return { puzzle: p, selected, correct: setsEqual(selected, p.correctIndices) };
      }),
    [puzzles, answers],
  );

  const score = results.filter((r) => r.correct).length;
  const total = puzzles.length;

  // One report per submitted sheet, for the home page's progress.
  const submit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    reportResult('two-d-puzzle', score, total);
    if (isExam) scrollTop();
  }, [submitted, score, total, isExam]);

  // Exam: an item with no piece selected is a blank.
  const examTally: ExamTally | null = isExam
    ? tallyAnswers(
        results.map((r) => (r.selected.length > 0 ? r : null)),
        (r) => r.correct,
        EXAM_K,
      )
    : null;

  const answeredCount = useMemo(
    () => Object.values(answers).filter((a) => a.length > 0).length,
    [answers],
  );
  const showScore = phase === 'sheet' && submitted;
  const showTimer = phase === 'sheet';

  return (
    <div className="min-h-full bg-instrument">
      <HowToPlay open={showHelp} onClose={() => setShowHelp(false)} />
      {isExam && puzzles.length > 0 && (
        <ExamClock
          key={runId}
          limitSec={examLimit}
          running={phase === 'sheet' && !submitted}
          onExpire={submit}
          onTick={setExamClock}
        />
      )}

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
                <div className="group-hover:text-text">2D Puzzle</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>2D Puzzle</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}
          <div className="ml-auto flex items-center gap-3 md:gap-5 font-mono text-xs">
            {showScore && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">Score</span>
                <span className="text-text tabular-nums">
                  {score}<span className="text-text-dim/60">/{total}</span>
                </span>
              </div>
            )}
            {showTimer && isExam ? (
              <ExamClockChip clock={examClock} limitSec={examLimit} submitted={submitted} />
            ) : showTimer && (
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

        {phase === 'sheet' && (
          <SheetScreen
            results={results}
            answers={answers}
            submitted={submitted}
            answeredCount={answeredCount}
            score={score}
            total={total}
            seed={seed}
            reduced={!!reduced}
            onToggle={toggleChoice}
            onSubmit={submit}
            onEndSession={backToSetup}
            onViewSummary={() => setPhase('summary')}
            exam={
              isExam && examTally
                ? { tally: examTally, limitSec: examLimit, elapsedSec: examClock.elapsed, onClear: clearChoices }
                : undefined
            }
          />
        )}

        {phase === 'summary' && (
          <SummaryScreen
            results={results}
            elapsedMs={isExam ? examClock.elapsed * 1000 : elapsed}
            examTally={examTally}
            seed={seed}
            onBack={() => setPhase('sheet')}
            onReplay={replaySet}
            onAgain={() => setPhase('setup')}
          />
        )}
      </main>
    </div>
  );
}

// ---- Setup ----

function SetupScreen({
  settings,
  onChange,
  onStart,
  seedState,
  onApplySeed,
  onReplay,
}: {
  settings: Settings;
  onChange: (s: Settings) => void;
  onStart: () => void;
  seedState: UseSeed;
  onApplySeed: () => void;
  onReplay: () => void;
}) {
  const difficulties: Array<{ value: DifficultyOrMixed; label: string }> = [
    { value: 'easy', label: 'Easy' },
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Hard' },
    { value: 'mixed', label: 'Mixed' },
  ];
  const scopes: Array<{ value: ShapeScope; label: string; hint: string }> = [
    { value: 'square', label: 'Square only', hint: 'Every puzzle completes to a perfect square.' },
    {
      value: 'square-rect',
      label: 'Square + Rectangle',
      hint: 'Puzzles complete to a square or a rectangle, for more variety.',
    },
    {
      value: 'varied',
      label: 'Varied shapes',
      hint: 'Squares, rectangles, rotated squares, parallelograms, trapezoids, pentagons and hexagons — the most variety.',
    },
  ];

  const difficultyHint: Record<DifficultyOrMixed, string> = {
    easy: 'Exactly one piece fills the gap.',
    normal: 'One or two pieces combine to fill the gap.',
    hard: 'Two or three pieces combine; wrong pieces have the same area.',
    mixed: 'Each question independently rolls easy, normal, or hard.',
  };
  const testMode = settings.mode ?? 'practice';
  const sec = EXAM_SEC_PER_ITEM;

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-2">2D Puzzle</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        A shape is shown with a chunk missing. Pick the combination of pieces that — rotated and
        combined — fills the gap to complete the shape. Answer the whole sheet, then submit to
        reveal everything at once.
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Practice / Exam</label>
          <ExamModeToggle value={testMode} onChange={(m) => onChange({ ...settings, mode: m })} />
          {testMode === 'exam' && (
            <ExamSetupTime
              totalSec={examLimitEstimate(settings.difficulty, settings.count)}
              perItem={
                settings.difficulty === 'mixed'
                  ? `ต่อข้อตามระดับของข้อ: ง่าย ${sec.easy} · ปกติ ${sec.normal} · ยาก ${sec.hard} วินาที`
                  : `${sec[settings.difficulty]} วินาที/ข้อ × ${settings.count} ข้อ`
              }
            />
          )}
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Shape mode
          </label>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {scopes.map((s) => {
              const active = settings.shapeScope === s.value;
              return (
                <button
                  key={s.value}
                  onClick={() => onChange({ ...settings, shapeScope: s.value })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
                    active
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">
            {scopes.find((s) => s.value === settings.shapeScope)?.hint}
          </p>
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Difficulty
          </label>
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {difficulties.map((d) => {
              const active = settings.difficulty === d.value;
              return (
                <button
                  key={d.value}
                  onClick={() => onChange({ ...settings, difficulty: d.value })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
                    active
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{difficultyHint[settings.difficulty]}</p>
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

// ---- Sheet ----

function SheetScreen({
  results,
  answers,
  submitted,
  answeredCount,
  score,
  total,
  seed,
  reduced,
  onToggle,
  onSubmit,
  onEndSession,
  onViewSummary,
  exam,
}: {
  results: SheetResult[];
  answers: Record<number, number[]>;
  submitted: boolean;
  answeredCount: number;
  score: number;
  total: number;
  seed: number;
  reduced: boolean;
  onToggle: (qIdx: number, choiceIdx: number) => void;
  onSubmit: () => void;
  onEndSession: () => void;
  onViewSummary: () => void;
  /** Exam run: no feedback until submit, blanks allowed, formula score. */
  exam?: { tally: ExamTally; limitSec: number; elapsedSec: number; onClear: (qIdx: number) => void };
}) {
  const scorePct = total > 0 ? Math.round((score / total) * 100) : 0;
  const accuracyPct = answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0;

  return (
    <>
      <div className="mb-6 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        Seed <span className="text-text-dim">#{seed}</span>
      </div>
      {exam && (
        <div className="mb-8">
          {submitted ? (
            <ExamResult tally={exam.tally} elapsedSec={exam.elapsedSec} />
          ) : (
            <ExamSheetNotice
              limitSec={exam.limitSec}
              k={EXAM_K}
              clearHint='แตะชิ้นเดิมซ้ำเพื่อเอาออก หรือกด "ล้าง" เพื่อเว้นว่าง'
            />
          )}
        </div>
      )}
      <div className="flex flex-col gap-12 pb-28">
        {results.map((r, i) => {
          const selected = answers[i] ?? [];
          // One shared scale for the main shape and all four pieces of this question.
          const vb = r.puzzle.viewBox;
          return (
            <section key={r.puzzle.id} id={`q-${i}`} data-pdf-q={i} className="flex flex-col gap-4 scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-xs text-text-dim">
                  Question <span className="text-text">{i + 1}</span> / {total}
                </div>
                {submitted && <DifficultyBadge difficulty={r.puzzle.difficulty} />}
                {exam && !submitted && (
                  <ExamAnswerTag
                    label={
                      selected.length > 0
                        ? selected
                            .slice()
                            .sort((a, b) => a - b)
                            .map((c) => LETTERS[c])
                            .join(', ')
                        : null
                    }
                    onClear={() => exam.onClear(i)}
                  />
                )}
              </div>

              <div
                className={clsx(
                  'grid grid-cols-2 sm:grid-cols-3 gap-3 items-start',
                  r.puzzle.choices.length > 4 ? 'md:grid-cols-6' : 'md:grid-cols-5',
                )}
              >
                <div className="relative rounded-2xl border-2 border-accent/40 bg-bg-card p-3 text-text">
                  <div className="absolute top-2 left-2 z-10 font-mono text-[11px] text-accent">
                    ?
                  </div>
                  <div className="w-full aspect-square flex items-center justify-center">
                    <PromptFigure
                      main={r.puzzle.main}
                      completed={r.puzzle.showOutline ? r.puzzle.completed : undefined}
                      viewBox={vb}
                      className="w-full h-full"
                    />
                  </div>
                </div>

                {r.puzzle.choices.map((choice, ci) => (
                  <ChoiceCard
                    key={`${r.puzzle.id}-${ci}`}
                    choice={choice}
                    letter={LETTERS[ci]!}
                    index={ci}
                    selected={selected.includes(ci)}
                    revealed={submitted}
                    focused={false}
                    viewBox={vb}
                    onToggle={() => onToggle(i, ci)}
                    onFocus={() => {}}
                    reduced={reduced}
                  />
                ))}
              </div>

              {submitted && <RevealPanel result={r} />}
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
              onClick={() => exportTwoDPdf(results.map((r) => r.puzzle))}
              disabled={results.length === 0}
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
          ) : exam ? (
            <>
              <div className="font-mono text-xs text-text-dim text-center">
                ตอบแล้ว <span className="text-text tabular-nums">{answeredCount}</span>
                <span className="text-text-dim/60">/{total}</span>
                <span className="hidden sm:inline"> · เว้นว่าง {total - answeredCount}</span>
              </div>
              <button
                onClick={onSubmit}
                className="px-4 py-2 rounded-lg font-mono text-xs bg-accent text-bg transition shrink-0"
              >
                ส่งคำตอบ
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
                onClick={onSubmit}
                className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs bg-accent text-bg transition shrink-0"
              >
                Submit
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function RevealPanel({ result }: { result: SheetResult }) {
  const { puzzle, selected, correct } = result;
  const correctLetters = puzzle.correctIndices
    .slice()
    .sort((a, b) => a - b)
    .map((i) => LETTERS[i])
    .join(', ');
  const unanswered = selected.length === 0;

  return (
    <div className="rounded-xl border border-border bg-bg-card p-4 md:p-5">
      <div className="flex flex-col sm:flex-row gap-4 md:gap-6">
        <div className="shrink-0 self-center">
          <div
            className="flex items-center justify-center"
            style={{ width: 'calc(var(--svg-slot) * 0.9)', height: 'calc(var(--svg-slot) * 0.9)' }}
          >
            <SolutionFigure
              puzzle={puzzle}
              wrongPicks={selected.map((i) => puzzle.choices[i]!).filter((c) => !c.isCorrect)}
              className="w-full h-full"
            />
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
            <div
              className={clsx('text-sm font-medium', correct ? 'text-correct' : 'text-wrong')}
            >
              {unanswered ? 'Not answered' : correct ? 'Correct' : 'Incorrect'}
            </div>
            <div className="font-mono text-xs text-text-dim">
              Answer: <span className="text-accent">{correctLetters}</span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {puzzle.choices.map((c, i) => {
              const picked = selected.includes(i);
              return (
                <div
                  key={i}
                  className={clsx(
                    'rounded-md p-2 border font-mono',
                    c.isCorrect
                      ? 'border-correct/30 bg-correct/5 text-correct'
                      : picked
                        ? 'border-wrong/30 bg-wrong/5 text-wrong'
                        : 'border-border bg-bg/30 text-text-dim',
                  )}
                >
                  <span className="font-semibold mr-1 lowercase">{LETTERS[i]}</span>
                  <span className="opacity-90">
                    {c.isCorrect
                      ? picked
                        ? '— fits the gap ✓'
                        : '— fits the gap (you missed it)'
                      : `— ${c.explanation}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Summary ----

function SummaryScreen({
  results,
  elapsedMs,
  examTally,
  seed,
  onBack,
  onReplay,
  onAgain,
}: {
  results: SheetResult[];
  elapsedMs: number;
  /** Exam run: shown with the formula score. */
  examTally?: ExamTally | null;
  seed: number;
  onBack: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const attempted = results.filter((r) => r.selected.length > 0).length;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const byDifficulty: Record<Difficulty, { correct: number; total: number }> = {
    easy: { correct: 0, total: 0 },
    normal: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };
  for (const r of results) {
    const d = r.puzzle.difficulty;
    byDifficulty[d].total += 1;
    if (r.correct) byDifficulty[d].correct += 1;
  }

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <ResultHeader correct={correct} total={total} className="mb-4" />
      <p className="text-text-dim text-sm mb-6">
        You solved {correct} of {total} correctly in {formatDuration(elapsedMs)}.
      </p>

      {examTally && (
        <div className="mb-5">
          <ExamResult tally={examTally} elapsedSec={elapsedMs / 1000} />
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

      <div className="space-y-2 mb-6">
        <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">
          Breakdown by difficulty
        </div>
        {(Object.entries(byDifficulty) as Array<[Difficulty, { correct: number; total: number }]>).map(
          ([d, s]) => {
            if (s.total === 0) return null;
            const pct = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
            return (
              <div
                key={d}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-bg/30 px-3 py-2"
              >
                <DifficultyBadge difficulty={d} />
                <div className="flex items-center gap-3 font-mono text-xs">
                  <span className="text-text tabular-nums">
                    {s.correct}<span className="text-text-dim/60">/{s.total}</span>
                  </span>
                  <span className="text-accent tabular-nums w-10 text-right">{pct}%</span>
                </div>
              </div>
            );
          },
        )}
      </div>

      <div className="mb-6 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        Seed <span className="text-text-dim">#{seed}</span>{' '}
        <span className="text-text-dim/50">— replay to retry this exact set</span>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={onBack}
          className="sm:w-auto px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono first-letter:uppercase text-sm transition"
        >
          ← Review answers
        </button>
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

      <span className="sr-only">{DIFFICULTY_LABEL.easy}</span>
    </div>
  );
}


export default TwoDPuzzle;
