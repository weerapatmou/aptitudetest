import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { AssemblyPuzzle, Difficulty, Mode } from './types';
import { generateAssemblyPuzzle, previewSignature, signatureOf } from './generate';
import { PromptCard } from './PromptCard';
import { OptionCard } from './OptionCard';
import { HowToPlay } from './HowToPlay';
import { ModeChips } from './ModeChips';
import { DifficultyChips } from '../rotation-puzzle/DifficultyChips';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, useSeedSequence } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { exportPolygonAssemblyPdf } from './exportPdf';

import { ResultBadge } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { ExamModeToggle, tallyAnswers, type PracticeMode } from '@/shared/exam';
import { EXAM_K, EXAM_SEC_PER_ITEM } from './exam';
import { ExamSetup, ExamSheet } from './ExamView';
import { CLOCK_ZERO, ExamClock, ExamClockChip, scrollTop, type ExamClockState } from '../rotation-puzzle/examKit';
const LETTERS = ['A', 'B', 'C', 'D'] as const;

type Phase = 'answering' | 'revealing' | 'revealed';

type Props = {
  difficulty?: Difficulty;
  onHome?: () => void;
};

export function PolygonAssemblyPuzzle({ difficulty: difficultyProp, onHome }: Props = {}) {
  const [difficulty, setDifficulty] = useLocalStorage<Difficulty>(
    'assembly:difficulty',
    difficultyProp ?? 'medium',
  );
  const [mode, setMode] = useLocalStorage<Mode>('assembly:mode', 'mirror');
  // Cumulative score, shared with the home page (key 'assembly:score').
  const [score, reportScore, resetScore] = useTestScore('polygon-assembly');
  const [showHelp, setShowHelp] = useState(false);
  const [puzzleNumber, setPuzzleNumber] = useState(1);
  const [puzzle, setPuzzle] = useState<AssemblyPuzzle | null>(null);
  const [phase, setPhase] = useState<Phase>('answering');
  const [pick, setPick] = useState<number | null>(null);
  const [focused, setFocused] = useState(0);
  const reduced = useReducedMotion();

  const { elapsed } = useTimer(true);

  const history = useSignatureHistory('assembly:sigHistory', { max: 60 });

  // ── Exam mode: a timed sheet of items, scored right − wrong/3 at submit. ──
  // Stored under its own keys, like the other settings here (absent = practice).
  const [testMode, setTestMode] = useLocalStorage<PracticeMode>('assembly:testMode', 'practice');
  const [examCount, setExamCount] = useLocalStorage<number>('assembly:examCount', 10);
  const isExamMode = testMode === 'exam';
  const examPickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          Array.from({ length: Math.min(examCount, 5) }, (_, i) => previewSignature(difficulty, mode, s + i)),
      }).seed,
    [history.recent, difficulty, mode, examCount],
  );
  const examSeed = useSeed('assembly:examSeed', undefined, { pickSeed: examPickSeed });
  const [examPhase, setExamPhase] = useState<'setup' | 'sheet'>('setup');
  const [examItems, setExamItems] = useState<AssemblyPuzzle[]>([]);
  const [examAnswers, setExamAnswers] = useState<Array<number | null>>([]);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examLimit, setExamLimit] = useState(0);
  const [examRunId, setExamRunId] = useState(0);
  const [examClock, setExamClock] = useState<ExamClockState>(CLOCK_ZERO);
  const inExamSheet = isExamMode && examPhase === 'sheet';

  const launchExam = useCallback(
    (base: number) => {
      examSeed.commit(base);
      // Item i uses seed base + i, the same stream the practice sequence walks.
      const items = Array.from({ length: examCount }, (_, i) => generateAssemblyPuzzle(difficulty, mode, base + i));
      history.add(items.map(signatureOf));
      setExamItems(items);
      setExamAnswers(items.map(() => null));
      setExamSubmitted(false);
      setExamLimit(items.length * EXAM_SEC_PER_ITEM[difficulty]);
      setExamRunId((n) => n + 1);
      setExamClock(CLOCK_ZERO);
      setExamPhase('sheet');
      scrollTop();
    },
    // history.add is stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [examSeed, examCount, difficulty, mode],
  );

  const pickExam = useCallback(
    (q: number, c: number) => {
      if (examSubmitted) return;
      // Change freely; tap the same option again to leave it blank.
      setExamAnswers((a) => a.map((v, i) => (i === q ? (v === c ? null : c) : v)));
    },
    [examSubmitted],
  );
  const clearExam = useCallback(
    (q: number) => {
      if (examSubmitted) return;
      setExamAnswers((a) => a.map((v, i) => (i === q ? null : v)));
    },
    [examSubmitted],
  );

  const submitExam = useCallback(() => {
    if (examSubmitted) return;
    const right = examItems.filter((p, i) => examAnswers[i] === p.correctIndex).length;
    reportScore(right, examItems.length);
    setExamSubmitted(true);
    scrollTop();
  }, [examSubmitted, examItems, examAnswers, reportScore]);

  const examTally = tallyAnswers(examAnswers, (a, i) => a === examItems[i]!.correctIndex, EXAM_K);

  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          Array.from({ length: 5 }, (_, i) => previewSignature(difficulty, mode, s + i)),
      }).seed,
    [history.recent, difficulty, mode],
  );

  const seedSeq = useSeedSequence('assembly:sessionSeed', undefined, { pickSeed });

  const regenerate = useCallback(
    (useSeed: number) => {
      const next = generateAssemblyPuzzle(difficulty, mode, useSeed);
      setPuzzle(next);
      history.add([signatureOf(next)]);
      setPhase('answering');
      setPick(null);
      setFocused(0);
    },
    // history.add is stable; omit to avoid re-running the difficulty/mode effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [difficulty, mode],
  );

  // Re-base the sequence when difficulty OR mode changes (treat mode like difficulty).
  // Dependency list is intentionally [difficulty, mode] only — adding seedSeq/regenerate
  // would re-run on every render and loop.
  useEffect(() => {
    regenerate(seedSeq.restart());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [difficulty, mode]);

  const newPuzzle = useCallback(() => {
    regenerate(seedSeq.advance());
    setPuzzleNumber((n) => n + 1);
  }, [regenerate, seedSeq]);

  const handlePick = useCallback(
    (idx: number) => {
      if (!puzzle || phase !== 'answering') return;
      const correct = idx === puzzle.correctIndex;
      setPick(idx);
      setPhase('revealing');
      reportScore(correct ? 1 : 0, 1);
      const dur = reduced ? 50 : 1250;
      window.setTimeout(() => setPhase('revealed'), dur);
    },
    [puzzle, phase, reportScore, reduced],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!puzzle || showHelp || isExamMode) return;
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        newPuzzle();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        setFocused((f) => {
          if (e.key === 'ArrowLeft') return (f + LETTERS.length - 1) % LETTERS.length;
          return (f + 1) % LETTERS.length;
        });
        return;
      }
      if (e.key === 'Enter') {
        if (phase === 'answering') {
          e.preventDefault();
          handlePick(focused);
        } else if (phase === 'revealed') {
          e.preventDefault();
          newPuzzle();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [puzzle, phase, focused, handlePick, newPuzzle, showHelp, isExamMode]);

  const options = puzzle?.options ?? [];
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="min-h-full bg-instrument">
      <HowToPlay open={showHelp} onClose={() => setShowHelp(false)} />
      {examItems.length > 0 && (
        <ExamClock
          key={examRunId}
          limitSec={examLimit}
          running={inExamSheet && !examSubmitted}
          onExpire={submitExam}
          onTick={setExamClock}
        />
      )}

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          {onHome ? (
            <button
              onClick={onHome}
              aria-label="Back to home"
              className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
            >
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight text-left">
                <div className="group-hover:text-text">Polygon Assembly</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Polygon Assembly</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}
          {!isExamMode && (
            <div className="hidden md:flex items-center gap-2 ml-4 font-mono text-xs text-text-dim">
              <span className="text-text-dim/70">Question</span>
              <span className="text-text font-medium">#{String(puzzleNumber).padStart(3, '0')}</span>
            </div>
          )}
          {inExamSheet && (
            <div className="hidden md:flex items-center gap-2 ml-4 font-mono text-xs text-text-dim">
              <span className="text-text-dim/70">จำลองสอบ</span>
              <span className="text-text-dim/40">·</span>
              <span className="text-text-dim/70">Seed</span>
              <span className="text-text font-medium">#{examSeed.seed}</span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-3 md:gap-5 font-mono text-xs">
            {(() => {
              const readout = (
                <ScoreReadout
                  score={score.correct}
                  total={score.total}
                  accuracy={accuracy}
                  onReset={() => {
                    if (score.total === 0) return;
                    if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
                    resetScore();
                  }}
                />
              );
              // On a phone the exam clock takes the score chip's place.
              return inExamSheet ? <div className="hidden sm:block">{readout}</div> : readout;
            })()}
            {inExamSheet ? (
              <ExamClockChip clock={examClock} limitSec={examLimit} submitted={examSubmitted} />
            ) : (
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

      <main
        className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-10"
        style={{
          // One drawing size for the target and all four options: as large as fits four
          // cards in a row, never below the phone slot (then the row scrolls).
          ['--pa-slot' as string]: 'clamp(13rem, calc((min(100vw, 80rem) - 7rem) / 4 - 2.2rem), var(--svg-slot))',
        }}
      >
        {!inExamSheet && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <DifficultyChips value={difficulty} onChange={setDifficulty} />
              <ModeChips value={mode} onChange={setMode} />
              {!isExamMode && (
                <SeedBar
                  variant="full"
                  seed={seedSeq.current}
                  draft={seedSeq.draft}
                  draftValid={seedSeq.draftValid}
                  onDraftChange={seedSeq.setDraft}
                  onNew={() => regenerate(seedSeq.fresh())}
                  onReplay={() => regenerate(seedSeq.restart())}
                  onApply={() => {
                    const n = seedSeq.applyDraft();
                    if (n !== null) regenerate(n);
                  }}
                />
              )}
            </div>
            <div className="mb-6 max-w-md">
              <div className="font-mono text-[11px] text-text-dim mb-2">โหมด · Practice / Exam</div>
              <ExamModeToggle value={testMode} onChange={setTestMode} />
            </div>
          </>
        )}

        {isExamMode && examPhase === 'setup' && (
          <ExamSetup
            difficulty={difficulty}
            count={examCount}
            onCount={setExamCount}
            seedState={examSeed}
            onStart={() => launchExam(examSeed.fresh())}
            onReplay={() => launchExam(examSeed.seed)}
            onApplySeed={() => {
              const n = examSeed.applyDraft();
              if (n !== null) launchExam(n);
            }}
          />
        )}

        {inExamSheet && (
          <ExamSheet
            items={examItems}
            answers={examAnswers}
            submitted={examSubmitted}
            tally={examTally}
            limitSec={examLimit}
            elapsedSec={examClock.elapsed}
            reduced={!!reduced}
            onPick={pickExam}
            onClear={clearExam}
            onSubmit={submitExam}
            onExit={() => setExamPhase('setup')}
            onReplay={() => launchExam(examSeed.seed)}
          />
        )}

        {!isExamMode && (
        <div data-pdf-q="0" className="flex flex-col items-center gap-6">
          <section aria-label="Target shape" className="flex justify-center">
            {puzzle && <PromptCard puzzle={puzzle} />}
          </section>

          <section aria-label="Candidate options" className="w-full">
            <div className="overflow-x-auto pb-3 -mx-4 px-4 md:-mx-8 md:px-8">
              <div
                className="flex flex-row flex-nowrap gap-3 md:gap-4"
                style={{ justifyContent: 'safe center' }}
              >
                {puzzle && options.map((option, i) => (
                  <OptionCard
                    key={`${puzzleNumber}-${i}`}
                    option={option}
                    letter={LETTERS[i]!}
                    index={i}
                    focused={focused === i}
                    selected={pick === i}
                    isCorrect={puzzle.correctIndex === i}
                    phase={phase}
                    target={puzzle.target.polygon}
                    stage={puzzle.stage}
                    reduced={!!reduced}
                    onPick={() => handlePick(i)}
                    onFocus={() => setFocused(i)}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 mx-auto max-w-4xl">
              <div className="mt-4 flex items-center justify-between gap-3">
                <div
                  role="status"
                  aria-live="polite"
                  className="font-mono text-xs text-text-dim min-h-10 flex items-center gap-2"
                >
                  {phase === 'revealed' && puzzle && pick !== null && (
                    <>
                      <ResultBadge correct={pick === puzzle.correctIndex ? 1 : 0} total={1} size={40} showLine={false} />
                      {pick === puzzle.correctIndex
                        ? 'Correct — these pieces assemble into the target.'
                        : `Incorrect — the correct answer was ${LETTERS[puzzle.correctIndex]}.`}
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => exportPolygonAssemblyPdf(puzzle ?? null)}
                    disabled={!puzzle}
                    className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs border border-accent/40 text-accent hover:bg-accent/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
                  >
                    Export PDF
                  </button>
                  <button
                    onClick={newPuzzle}
                    disabled={phase !== 'revealed'}
                    className={clsx(
                      'px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs transition shrink-0',
                      phase === 'revealed'
                        ? 'bg-accent text-bg'
                        : 'bg-bg-card text-text-dim/60 cursor-not-allowed border border-border',
                    )}
                  >
                    Next →
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
        )}
      </main>
    </div>
  );
}

function ScoreReadout({
  score,
  total,
  accuracy,
  onReset,
}: {
  score: number;
  total: number;
  accuracy: number;
  onReset?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
      <span className="text-text-dim/70">Score</span>
      <span className="text-text tabular-nums">
        {score}<span className="text-text-dim/60">/{total}</span>
      </span>
      <span className="text-text-dim/40">·</span>
      <span className="text-accent tabular-nums">{accuracy}%</span>
      {onReset && (
        <button
          onClick={onReset}
          disabled={total === 0}
          aria-label="Reset score"
          title="Reset score"
          className="ml-1 -mr-0.5 inline-flex items-center justify-center w-5 h-5 rounded text-text-dim/70 hover:text-wrong hover:bg-wrong/10 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-text-dim/70 transition"
        >
          <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        </button>
      )}
    </div>
  );
}


export default PolygonAssemblyPuzzle;
