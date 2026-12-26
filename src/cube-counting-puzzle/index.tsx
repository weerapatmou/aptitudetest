import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, DifficultyOrMixed, Puzzle, Settings, SheetResult } from './types';
import { DIFFICULTY_LABEL } from './types';
import { DifficultyBadge } from './DifficultyBadge';
import { ColumnHeightMap, CubeFigure } from './CubeFigure';
import { ChoiceCard } from './ChoiceCard';
import { HowToPlay } from './HowToPlay';
import { generateSession, signatureOf } from './generate';
import { visibleCubes, hiddenCubes } from './generate/counting';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '@/rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { exportCubeCountingPdf } from './exportPdf';

import { ResultHeader } from '@/shared/ResultMascot';
import { reportResult } from '@/shared/progress';
import { ExamModeToggle, ExamResult, tallyAnswers, type ExamTally, type PracticeMode } from '@/shared/exam';
import { EXAM_K, ExamClockChip, ExamNotice, ExamTimeHint, confirmBlanks, examLimitSec } from './exam';
const LETTERS = ['a', 'b', 'c', 'd'] as const;
const COUNT_PRESETS = [10, 20, 30, 40] as const;

type Phase = 'setup' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

export function CubeCountingPuzzle({ onHome }: Props = {}) {
  const [storedSettings, setSettings] = useLocalStorage<Settings>('cubeCounting:settings', {
    count: 20,
    difficulty: 'mixed',
    mode: 'practice',
  });
  // Settings saved before exam mode existed have no `mode`.
  const settings = useMemo<Settings>(
    () => ({ ...storedSettings, mode: storedSettings.mode ?? 'practice' }),
    [storedSettings],
  );
  const history = useSignatureHistory('cubeCounting:sigHistory', { max: 120 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          generateSession({ ...settings, count: Math.min(settings.count, 8) }, s).map(signatureOf),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('cubeCounting:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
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

  // A fresh set of brand-new stacks (new random seed each time).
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
      if (isExam) {
        // Exam: tap the same choice again to clear it (leave the item blank).
        setAnswers((prev) => {
          const next = { ...prev };
          if (next[qIdx] === choiceIdx) delete next[qIdx];
          else next[qIdx] = choiceIdx;
          return next;
        });
        return;
      }
      setAnswers((prev) => ({ ...prev, [qIdx]: choiceIdx }));
    },
    [submitted, isExam],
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
    reportResult('cube-counting', score, total);
  }, [submitted, score, total, isExam, examLimit]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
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
                <div className="group-hover:text-text">Block Counting</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Block Counting</div>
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
  const difficulties: Array<{ value: DifficultyOrMixed; label: string }> = [
    { value: 'easy', label: 'Easy' },
    { value: 'normal', label: 'Normal' },
    { value: 'hard', label: 'Hard' },
    { value: 'mixed', label: 'Mixed' },
  ];

  const difficultyHint: Record<DifficultyOrMixed, string> = {
    easy: '6–14 cubes, up to 3 high, 2–4 hidden.',
    normal: '12–25 cubes, up to 4 high, 4–8 hidden.',
    hard: '20–40 cubes, up to 5 high, 8–15 hidden.',
    mixed: 'Each question independently rolls easy, normal, or hard.',
  };

  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-2">Block Counting</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        A stack of identical cubes is shown in 3D. Count how many cubes there are in total —
        including the hidden ones underneath that hold up what you can see. Answer the whole sheet,
        then submit to reveal everything at once.
      </p>

      <div className="space-y-5">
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

        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle
            value={settings.mode ?? 'practice'}
            onChange={(m) => onChange({ ...settings, mode: m })}
          />
          {settings.mode === 'exam' && <ExamTimeHint difficulty={settings.difficulty} count={settings.count} />}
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
  answers: Record<number, number>;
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
        {results.map((r, i) => (
          <QuestionCard
            key={r.puzzle.id}
            result={r}
            index={i}
            total={total}
            selected={answers[i] ?? null}
            submitted={submitted}
            reduced={reduced}
            onSelect={(ci) => onSelect(i, ci)}
          />
        ))}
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
              onClick={() => exportCubeCountingPdf(results.map((r) => r.puzzle))}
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

function QuestionCard({
  result,
  index,
  total,
  selected,
  submitted,
  reduced,
  onSelect,
}: {
  result: SheetResult;
  index: number;
  total: number;
  selected: number | null;
  submitted: boolean;
  reduced: boolean;
  onSelect: (choiceIdx: number) => void;
}) {
  const [viewAngleState, setViewAngle] = useState<0 | 1 | 2 | 3>(0);
  const [layer, setLayer] = useState<number | null>(null);
  // The exam shows one static picture: no turning the stack until the answer
  // is in. Rotation and the layer stepper are review tools only.
  const viewAngle = submitted ? viewAngleState : 0;
  useEffect(() => {
    if (!submitted) {
      setViewAngle(0);
      setLayer(null);
    }
  }, [submitted]);
  const rotateLeft = () => setViewAngle((a) => ((a + 3) % 4) as 0 | 1 | 2 | 3);
  const rotateRight = () => setViewAngle((a) => ((a + 1) % 4) as 0 | 1 | 2 | 3);
  const a = result.puzzle.arrangement;
  const maxLayer = Math.max(...a.height.flat());

  return (
    <section id={`q-${index}`} data-pdf-q={index} className="flex flex-col gap-4 scroll-mt-24">
      <div className="flex items-center justify-between gap-3">
        <div className="font-mono text-xs text-text-dim">
          Question <span className="text-text">{index + 1}</span> / {total}
        </div>
        {submitted && <DifficultyBadge difficulty={result.puzzle.difficulty} />}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 items-center">
        <div className="relative rounded-2xl border-2 border-accent/40 bg-bg-card p-4">
          <div className="absolute top-2 left-3 z-10 font-mono text-[11px] text-accent">
            {submitted
              ? layer
                ? `${layer === 1 ? 'Layer 1' : `Layers 1–${layer}`} · tinted = hidden in the picture`
                : 'Pick a layer or turn the stack to see the hidden cubes'
              : 'How many cubes?'}
          </div>
          <div className="w-full aspect-[4/3] flex items-center justify-center">
            <CubeFigure
              arrangement={a}
              viewBox={result.puzzle.viewBox}
              viewAngle={viewAngle}
              layer={submitted ? layer : null}
              markHidden={submitted}
              className="w-full h-full max-h-64"
            />
          </div>
          {submitted && (
            <div className="absolute bottom-2 right-3 flex items-center gap-1">
              <button
                onClick={rotateLeft}
                aria-label="Rotate left"
                className="px-2 py-1 rounded font-mono text-[11px] text-text-dim hover:text-accent hover:bg-bg-card-hover border border-border/60 transition"
              >
                ◁
              </button>
              <span className="font-mono text-[11px] text-text-dim/50 tabular-nums w-7 text-center">
                {viewAngle * 90}°
              </span>
              <button
                onClick={rotateRight}
                aria-label="Rotate right"
                className="px-2 py-1 rounded font-mono text-[11px] text-text-dim hover:text-accent hover:bg-bg-card-hover border border-border/60 transition"
              >
                ▷
              </button>
            </div>
          )}
          {submitted && (
            <div className="absolute bottom-2 left-3 flex items-center gap-1" role="group" aria-label="Show layers">
              <button
                onClick={() => setLayer(null)}
                aria-pressed={layer === null}
                className={clsx(
                  'px-2 py-1 rounded font-mono text-[11px] border transition',
                  layer === null
                    ? 'border-accent text-accent'
                    : 'border-border/60 text-text-dim hover:text-accent',
                )}
              >
                All
              </button>
              {Array.from({ length: maxLayer }, (_, i) => i + 1).map((l) => (
                <button
                  key={l}
                  onClick={() => setLayer(l)}
                  aria-pressed={layer === l}
                  aria-label={`Show layers 1 to ${l}`}
                  className={clsx(
                    'w-6 py-1 rounded font-mono text-[11px] border tabular-nums transition',
                    layer === l
                      ? 'border-accent text-accent'
                      : 'border-border/60 text-text-dim hover:text-accent',
                  )}
                >
                  {l}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {result.puzzle.choices.map((choice, ci) => (
            <ChoiceCard
              key={`${result.puzzle.id}-${ci}`}
              choice={choice}
              letter={LETTERS[ci]!}
              index={ci}
              selected={selected === ci}
              revealed={submitted}
              onToggle={() => onSelect(ci)}
              reduced={reduced}
            />
          ))}
        </div>
      </div>

      {submitted && <RevealPanel result={result} />}
    </section>
  );
}

function RevealPanel({ result }: { result: SheetResult }) {
  const { puzzle, selected, correct } = result;
  const a = puzzle.arrangement;
  const visible = visibleCubes(a);
  const hidden = hiddenCubes(a);
  const maxLayer = Math.max(...a.height.flat());
  const perLayer = Array.from(
    { length: maxLayer },
    (_, z) => a.height.flat().filter((h) => h > z).length,
  );
  const correctLetter = LETTERS[puzzle.correctIndex];
  const unanswered = selected === null;

  return (
    <div className="rounded-xl border border-border bg-bg-card p-4 md:p-5">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className={clsx('text-sm font-medium', correct ? 'text-correct' : 'text-wrong')}>
          {unanswered ? 'Not answered' : correct ? 'Correct' : 'Incorrect'}
        </div>
        <div className="font-mono text-xs text-text-dim">
          Answer: <span className="text-accent">{correctLetter}</span>{' '}
          <span className="text-text">= {a.total} cubes</span>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 mb-3">
        <div className="flex-1 font-mono text-[11px] text-text-dim space-y-1.5">
          <div>
            <span className="text-text tabular-nums">{visible}</span> visible
            {' + '}
            <span className="text-text tabular-nums">{hidden}</span> hidden
            {' = '}
            <span className="text-accent tabular-nums">{a.total}</span> total
          </div>
          <div>
            By layer:{' '}
            {perLayer.map((n, i) => (
              <span key={i}>
                {i > 0 && ' + '}
                <span className="text-text tabular-nums">{n}</span>
              </span>
            ))}
            {' = '}
            <span className="text-accent tabular-nums">{a.total}</span>
          </div>
          <div className="text-text-dim/80 leading-snug">
            Every hidden cube sits under a column top you can see. Count each column from the
            top down to the floor (heights on the map), or use the layer buttons on the figure.
          </div>
        </div>
        <div className="shrink-0 sm:w-44">
          <div className="font-mono text-[10px] text-text-dim mb-1">Column heights (from above)</div>
          <ColumnHeightMap arrangement={a} className="w-full h-24" />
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
              <span className="font-semibold mr-1 lowercase">{LETTERS[i]}</span>
              <span className="tabular-nums mr-1">{c.value}</span>
              <span className="opacity-90">
                {c.isCorrect ? '— correct total' : `— ${c.rationale}`}
              </span>
            </div>
          );
        })}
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


export default CubeCountingPuzzle;
