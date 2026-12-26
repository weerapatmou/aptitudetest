import { useCallback, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Puzzle, Settings, SheetResult } from './types';
import { ChoiceCard } from './ChoiceCard';
import { ShapeFigure } from './ShapeFigure';
import { CompareFigure, MirrorCompare } from './CompareFigure';
import { DifficultyChips } from '@/rotation-puzzle/DifficultyChips';
import { levelBlurb } from './generate/difficulty';
import { HowToPlay } from './HowToPlay';
import { generateSession, signatureOf } from './generate';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { exportFindingRotatedPdf } from './exportPdf';

import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, ExamResult, tallyAnswers, type ExamTally, type PracticeMode } from '@/shared/exam';
import { EXAM_K, ExamClockChip, ExamNotice, ExamTimeHint, confirmBlanks, examLimitSec } from './exam';
const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
const COUNT_PRESETS = [10, 15, 20, 30] as const;

type Phase = 'setup' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

export function FindingRotatedShapesPuzzle({ onHome }: Props = {}) {
  const [storedSettings, setSettings] = useLocalStorage<Settings>('findingRotatedShapes:settings', {
    count: 10,
    difficulty: 'medium',
  });
  // Older saved settings have no difficulty.
  const settings = useMemo<Settings>(
    () => ({ ...storedSettings, difficulty: storedSettings.difficulty ?? 'medium', mode: storedSettings.mode ?? 'practice' }),
    [storedSettings],
  );
  const history = useSignatureHistory('findingRotatedShapes:sigHistory', { max: 40 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          generateSession({ ...settings, count: Math.min(settings.count, 8) }, s).map(signatureOf),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('findingRotatedShapes:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const reduced = useReducedMotion();
  // Exam mode is fixed per run; the clock chip is keyed by runId so it restarts at 0.
  const [sheetMode, setSheetMode] = useState<PracticeMode>('practice');
  const [runId, setRunId] = useState(0);
  const examStartRef = useRef(0);
  const [examElapsed, setExamElapsed] = useState(0);
  const isExam = sheetMode === 'exam';

  const { elapsed, reset: resetTimer } = useTimer(phase === 'sheet' && !submitted);

  const launch = useCallback(
    (useSeed: number) => {
      seedState.commit(useSeed);
      const pz = generateSession(settings, useSeed);
      setPuzzles(pz);
      history.add(pz.map(signatureOf));
      setAnswers({});
      setSubmitted(false);
      resetTimer();
      setSheetMode(settings.mode ?? 'practice');
      setRunId((n) => n + 1);
      examStartRef.current = performance.now();
      setExamElapsed(0);
      setPhase('sheet');
    },
    [settings, resetTimer, seedState, history],
  );

  // A fresh set of brand-new shape patterns (new random seed each time).
  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  // The exact same set again, rebuilt deterministically from the stored seed.
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  // Reproduce an exact set from a typed/pasted seed.
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const selectChoice = useCallback(
    (qIdx: number, choiceIdx: number) => {
      if (submitted) return;
      setAnswers((prev) => ({
        ...prev,
        [qIdx]: prev[qIdx] === choiceIdx ? null : choiceIdx,
      }));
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
        const selected = answers[i] ?? null;
        return { puzzle: p, selected, correct: selected === p.correctIndex };
      }),
    [puzzles, answers],
  );

  const score = results.filter((r) => r.correct).length;
  const total = puzzles.length;
  const examLimit = useMemo(() => examLimitSec(puzzles), [puzzles]);
  const examTally = useMemo<ExamTally | null>(
    () =>
      isExam
        ? tallyAnswers(
            puzzles.map((_, i) => answers[i] ?? null),
            (a, i) => a === puzzles[i]!.correctIndex,
            EXAM_K,
          )
        : null,
    [isExam, puzzles, answers],
  );

  // One report per submitted sheet, for the home page's progress (both modes).
  const submit = useCallback(() => {
    if (submitted) return;
    setSubmitted(true);
    if (isExam) setExamElapsed(Math.min(examLimit, Math.ceil((performance.now() - examStartRef.current) / 1000)));
    reportResult('finding-rotated-shapes', score, total);
  }, [submitted, score, total, isExam, examLimit]);

  const answeredCount = useMemo(
    () => Object.values(answers).filter((a) => a !== null && a !== undefined).length,
    [answers],
  );
  const showScore = phase === 'sheet' && submitted;
  const showTimer = phase === 'sheet';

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
                <div className="group-hover:text-text">Finding Rotated Shapes</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Finding Rotated Shapes</div>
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
            {showTimer && isExam && (
              <ExamClockChip
                key={runId}
                limitSec={examLimit}
                running={!submitted}
                onExpire={submit}
                finalSec={examElapsed}
              />
            )}
            {showTimer && !isExam && (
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
            exam={isExam ? { limitSec: examLimit, tally: examTally!, elapsedSec: examElapsed } : null}
            onSelect={selectChoice}
            onSubmit={submit}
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
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-2">Finding Rotated Shapes</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        One outline is shown as the question. Pick the one choice (A–E) that is the same outline
        simply turned. Every choice is drawn at its own angle. The others are mirror images or
        have a changed outline (a corner moved, added or removed, or the proportions changed).
        Answer the whole sheet, then submit to reveal everything at once.
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">
            Difficulty
          </label>
          <DifficultyChips
            value={settings.difficulty ?? 'medium'}
            onChange={(d) => onChange({ ...settings, difficulty: d })}
          />
          <p className="mt-2 text-[11px] text-text-dim/80 font-mono">
            {levelBlurb(settings.difficulty ?? 'medium')}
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
        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle
            value={settings.mode ?? 'practice'}
            onChange={(m) => onChange({ ...settings, mode: m })}
          />
          {settings.mode === 'exam' && (
            <ExamTimeHint difficulty={settings.difficulty ?? 'medium'} count={settings.count} />
          )}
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
  exam,
  onSelect,
  onSubmit,
  onEndSession,
  onViewSummary,
}: {
  results: SheetResult[];
  answers: Record<number, number | null>;
  submitted: boolean;
  answeredCount: number;
  score: number;
  total: number;
  seed: number;
  reduced: boolean;
  /** Exam mode: time limit and, after submit, the tally. null = practice. */
  exam: { limitSec: number; tally: ExamTally; elapsedSec: number } | null;
  onSelect: (qIdx: number, choiceIdx: number) => void;
  onSubmit: () => void;
  onEndSession: () => void;
  onViewSummary: () => void;
}) {
  const scorePct = total > 0 ? Math.round((score / total) * 100) : 0;
  const accuracyPct = answeredCount > 0 ? Math.round((score / answeredCount) * 100) : 0;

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
      <div className="flex flex-col gap-12 pb-28">
        {results.map((r, i) => {
          const selected = answers[i] ?? null;
          const vb = r.puzzle.viewBox;
          return (
            <section key={r.puzzle.id} id={`q-${i}`} data-pdf-q={i} className="flex flex-col gap-4 scroll-mt-24">
              <div className="flex items-center justify-between gap-3">
                <div className="font-mono text-xs text-text-dim">
                  Question <span className="text-text">{i + 1}</span> / {total}
                </div>
                {!submitted && (
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span className="text-text-dim/70 first-letter:uppercase">Your answer:</span>
                    <span className={clsx('tabular-nums', selected !== null ? 'text-accent' : 'text-text-dim/50')}>
                      {selected !== null ? LETTERS[selected] : '—'}
                    </span>
                    {selected !== null && (
                      <button
                        onClick={() => onSelect(i, selected)}
                        className="ml-1 rounded border border-border px-1.5 py-0.5 text-[11px] first-letter:uppercase text-text-dim hover:text-text hover:bg-bg-card-hover transition"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-col md:flex-row gap-3 md:items-start">
                {/* The question stays in view on phones while the choices scroll under it. */}
                <div
                  className="sticky top-[57px] z-10 -mx-1 px-1 pt-1 pb-2 bg-bg md:static md:m-0 md:p-0 md:bg-transparent md:w-[calc((100%-3.75rem)/6)] md:shrink-0"
                  data-frs-reference
                >
                  <div className="relative mx-auto w-36 sm:w-40 md:w-full rounded-2xl border-2 border-accent/40 bg-bg-card p-3 text-text">
                    <div className="absolute top-2 left-2 z-10 font-mono text-[11px] text-accent">
                      Question
                    </div>
                    <div className="w-full aspect-square flex items-center justify-center">
                      <ShapeFigure
                        shape={r.puzzle.reference}
                        viewBox={vb}
                        className="w-full h-full"
                        ariaLabel="Question outline"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 md:grid-cols-5 gap-3 items-start flex-1">
                  {r.puzzle.choices.map((choice, ci) => (
                    <ChoiceCard
                      key={`${r.puzzle.id}-${ci}`}
                      choice={choice}
                      letter={LETTERS[ci]!}
                      index={ci}
                      selected={selected === ci}
                      revealed={submitted}
                      viewBox={vb}
                      onSelect={() => onSelect(i, ci)}
                      reduced={reduced}
                    />
                  ))}
                </div>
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
              onClick={() => exportFindingRotatedPdf(results.map((r) => r.puzzle))}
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

function isMirrorChoice(c: { kind: string }): boolean {
  return c.kind === 'mirror' || c.kind === 'mirror-moved';
}

function RevealPanel({ result }: { result: SheetResult }) {
  const { puzzle, selected, correct } = result;
  const correctLetter = LETTERS[puzzle.correctIndex];
  const unanswered = selected === null;
  const firstMirror = puzzle.choices.findIndex((c) => c.kind === 'mirror');

  return (
    <div className="rounded-xl border border-border bg-bg-card p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className={clsx('text-sm font-medium', correct ? 'text-correct' : 'text-wrong')}>
          {unanswered ? 'Not answered' : correct ? 'Correct' : 'Incorrect'}
        </div>
        <div className="font-mono text-xs text-text-dim">
          Answer: <span className="text-accent">{correctLetter}</span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {puzzle.choices.map((c, i) => {
          const picked = selected === i;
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
              <span className="font-semibold mr-1 first-letter:uppercase">{LETTERS[i]}</span>
              <span className="opacity-90">
                {c.isCorrect
                  ? picked
                    ? '— the same outline, just turned ✓'
                    : '— the same outline, just turned (you missed it)'
                  : `— ${c.explanation}`}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-border/60 pt-4">
        <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim">
            Compare with the question
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px] text-text-dim/70">
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-4 border-t border-dashed border-text-dim/70" /> question
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-4 border-t-2 border-wrong" /> differs
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block w-4 border-t-2 border-dashed border-wrong" /> mirror axis
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <div className="w-32 md:w-36">
            <CompareFigure
              option={puzzle.choices[puzzle.correctIndex]!}
              reference={puzzle.reference}
              caption="Correct vs question"
              tone="correct"
            />
          </div>
          {selected !== null && !correct && (
            <div className="w-32 md:w-36">
              {isMirrorChoice(puzzle.choices[selected]!) ? (
                <MirrorCompare
                  option={puzzle.choices[selected]!}
                  reference={puzzle.reference}
                  caption="Your answer: flip needed"
                />
              ) : (
                <CompareFigure
                  option={puzzle.choices[selected]!}
                  reference={puzzle.reference}
                  caption="Your answer vs question"
                  tone="wrong"
                />
              )}
            </div>
          )}
          {firstMirror >= 0 && firstMirror !== selected && (
            <div className="w-32 md:w-36">
              <MirrorCompare
                option={puzzle.choices[firstMirror]!}
                reference={puzzle.reference}
                caption={`${LETTERS[firstMirror]}: mirror — flip needed`}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- Summary ----

function SummaryScreen({
  results,
  elapsedMs,
  seed,
  exam,
  onBack,
  onReplay,
  onAgain,
}: {
  results: SheetResult[];
  elapsedMs: number;
  seed: number;
  exam: { tally: ExamTally; elapsedSec: number } | null;
  onBack: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const attempted = results.filter((r) => r.selected !== null).length;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <ResultHeader correct={correct} total={total} className="mb-4" />
      <p className="text-text-dim text-sm mb-6">
        You solved {correct} of {total} correctly in {formatDuration(elapsedMs)}.
      </p>

      {exam && (
        <div className="mb-5">
          <ExamResult tally={exam.tally} elapsedSec={exam.elapsedSec} />
        </div>
      )}

      <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 mb-5">
        <div className="font-mono text-[11px] first-letter:uppercase text-accent mb-2">Overall</div>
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
    </div>
  );
}


export default FindingRotatedShapesPuzzle;
