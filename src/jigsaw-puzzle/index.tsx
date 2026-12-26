import { useCallback, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import type { Difficulty, DifficultyOrMixed, JigsawPuzzle as Puzzle, Settings, SheetResult } from './types';
import { generateJigsawSheet, previewSheetSignatures, signatureOf } from './generate';
import { PiecePanel, useElementWidth } from './PiecePanel';
import { AssembledOptionCard } from './AssembledOptionCard';
import { DifficultyBadge } from './DifficultyBadge';
import { HowToPlay } from './HowToPlay';
import { exportJigsawPdf } from './exportPdf';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultBadge, ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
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

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const COUNT_PRESETS = [5, 10, 20] as const;

type Phase = 'setup' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

export function JigsawPuzzle({ onHome }: Props = {}) {
  const [settings, setSettings] = useLocalStorage<Settings>('jigsaw:settings', {
    count: 5,
    difficulty: 'normal',
  });
  // Cumulative score, shared with the home page (key 'jigsaw:score').
  const [score, reportScore] = useTestScore('jigsaw-puzzle');
  const history = useSignatureHistory('jigsaw:sigHistory', { max: 60 });
  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) =>
          previewSheetSignatures({ ...settings, count: Math.min(settings.count, 8) }, s),
      }).seed,
    [history.recent, settings],
  );
  const seedState = useSeed('jigsaw:sessionSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [puzzles, setPuzzles] = useState<Puzzle[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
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
      // One RNG per sheet, seeded by the sheet seed: a new set never repeats the last one.
      const pz = generateJigsawSheet(settings, useSeed);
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
      window.scrollTo?.({ top: 0 });
    },
    [settings, resetTimer, seedState, history],
  );

  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const pick = useCallback(
    (qIdx: number, optIdx: number) => {
      if (submitted) return;
      if (isExam) {
        // Exam: change freely; tap the same option again to leave it blank.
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
    [submitted, isExam],
  );

  const clearAnswer = useCallback(
    (qIdx: number) => {
      if (submitted) return;
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[qIdx];
        return next;
      });
    },
    [submitted],
  );

  const results = useMemo<SheetResult[]>(
    () =>
      puzzles.map((p, i) => {
        const selected = answers[i] ?? -1;
        return { puzzle: p, selected, correct: selected === p.correctIndex };
      }),
    [puzzles, answers],
  );
  const sheetCorrect = results.filter((r) => r.correct).length;
  const answeredCount = Object.keys(answers).length;
  const total = puzzles.length;

  const submit = useCallback(() => {
    if (submitted) return;
    reportScore(sheetCorrect, total);
    setSubmitted(true);
    if (isExam) scrollTop();
  }, [submitted, reportScore, sheetCorrect, total, isExam]);

  const examTally: ExamTally | null = isExam
    ? tallyAnswers(
        puzzles.map((_, i) => answers[i] ?? null),
        (a, i) => a === puzzles[i]!.correctIndex,
        EXAM_K,
      )
    : null;

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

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
                <div className="group-hover:text-text">Jigsaw Puzzle</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Jigsaw Puzzle</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}
          <div className="ml-auto flex items-center gap-3 md:gap-5 font-mono text-xs">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70">Score</span>
              <span className="text-text tabular-nums">
                {score.correct}<span className="text-text-dim/60">/{score.total}</span>
              </span>
              <span className="text-text-dim/40">·</span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
            </div>
            {phase === 'sheet' && isExam ? (
              <ExamClockChip clock={examClock} limitSec={examLimit} submitted={submitted} />
            ) : phase === 'sheet' && (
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
          <>
            <div className="mb-6 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
              Seed <span className="text-text-dim">#{seed}</span>
            </div>
            {isExam && examTally && (
              <div className="mb-8">
                {submitted ? (
                  <ExamResult tally={examTally} elapsedSec={examClock.elapsed} />
                ) : (
                  <ExamSheetNotice limitSec={examLimit} k={EXAM_K} />
                )}
              </div>
            )}
            <div className="flex flex-col gap-10 pb-28">
              {results.map((r, i) => (
                <SheetRow
                  key={r.puzzle.id}
                  result={r}
                  qIdx={i}
                  total={total}
                  submitted={submitted}
                  reduced={!!reduced}
                  onPick={(optIdx) => pick(i, optIdx)}
                  onClear={isExam && !submitted ? () => clearAnswer(i) : undefined}
                />
              ))}
            </div>
            <SheetFooter
              exam={isExam}
              submitted={submitted}
              answeredCount={answeredCount}
              total={total}
              sheetCorrect={sheetCorrect}
              onExport={() => exportJigsawPdf(puzzles)}
              onSubmit={submit}
              onEnd={() => setPhase('setup')}
              onSummary={() => setPhase('summary')}
            />
          </>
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

function ChipRow<T extends string | number>({
  items,
  value,
  onChange,
}: {
  items: Array<{ value: T; label: string }>;
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
      {items.map((it) => (
        <button
          key={String(it.value)}
          onClick={() => onChange(it.value)}
          className={clsx(
            'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
            it.value === value ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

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
  const hint: Record<DifficultyOrMixed, string> = {
    easy: '3 pieces. The wrong outlines are cut completely differently.',
    normal: '4 pieces. In wrong outlines one or two cut lines are shifted by 20–30% of the width.',
    hard: '5 pieces, concave outlines too. Cut lines shifted by only 12–18%.',
    mixed: 'Each question rolls easy, normal or hard.',
  };
  const testMode = settings.mode ?? 'practice';
  const sec = EXAM_SEC_PER_ITEM;
  return (
    <div className="max-w-xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <h2 className="font-display text-2xl font-medium text-text mb-2">Jigsaw Puzzle</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        Loose pieces are shown turned at random angles. Pick the outline whose cut lines make exactly
        those pieces — turning is allowed, flipping is not. Answer the whole sheet, then submit to
        see the review.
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
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">Difficulty</label>
          <ChipRow
            items={difficulties}
            value={settings.difficulty}
            onChange={(v) => onChange({ ...settings, difficulty: v })}
          />
          <p className="mt-2 text-[11px] text-text-dim/80">{hint[settings.difficulty]}</p>
        </div>
        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">Questions</label>
          <ChipRow
            items={COUNT_PRESETS.map((c) => ({ value: c as number, label: String(c) }))}
            value={settings.count}
            onChange={(v) => onChange({ ...settings, count: v })}
          />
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

function SheetRow({
  result,
  qIdx,
  total,
  submitted,
  reduced,
  onPick,
  onClear,
}: {
  result: SheetResult;
  qIdx: number;
  total: number;
  submitted: boolean;
  reduced: boolean;
  onPick: (optIdx: number) => void;
  /** Running exam only: shows the answer tag with a clear button. */
  onClear?: () => void;
}) {
  const { puzzle, selected } = result;
  // Measure one option's drawing box: the piece panel uses the same px per unit.
  const [boxRef, boxWidth] = useElementWidth<HTMLDivElement>();
  const pxPerUnit = boxWidth > 0 ? boxWidth / puzzle.viewSide : 0;
  const correctPieces = puzzle.options[puzzle.correctIndex]!.pieces;

  return (
    <section id={`q-${qIdx}`} data-pdf-q={qIdx} className="flex flex-col gap-3 scroll-mt-24">
      <div className="flex items-center justify-between gap-3">
        <div className="font-mono text-xs text-text-dim">
          Question <span className="text-text">{qIdx + 1}</span> / {total}
        </div>
        <div className="flex items-center gap-2">
          {onClear && <ExamAnswerTag label={selected >= 0 ? LETTERS[selected]! : null} onClear={onClear} />}
          {submitted && (
            <span className={clsx('font-mono text-[11px]', result.correct ? 'text-correct' : 'text-wrong')}>
              {selected < 0 ? 'Not answered' : result.correct ? 'Correct' : 'Incorrect'} · answer {LETTERS[puzzle.correctIndex]}
            </span>
          )}
          <DifficultyBadge difficulty={puzzle.difficulty} />
        </div>
      </div>
      <PiecePanel pieces={puzzle.questionPieces} pieceCount={puzzle.pieceCount} pxPerUnit={pxPerUnit} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 items-start">
        {puzzle.options.map((option, i) => (
          <AssembledOptionCard
            key={i}
            option={option}
            correctPieces={correctPieces}
            letter={LETTERS[i]!}
            index={i}
            selected={selected === i}
            isCorrect={puzzle.correctIndex === i}
            phase={submitted ? 'revealed' : 'answering'}
            targetPolygon={puzzle.targetPolygon}
            viewSide={puzzle.viewSide}
            reduced={reduced}
            boxRef={i === 0 ? boxRef : undefined}
            onPick={() => onPick(i)}
          />
        ))}
      </div>
    </section>
  );
}

function SheetFooter({
  exam = false,
  submitted,
  answeredCount,
  total,
  sheetCorrect,
  onExport,
  onSubmit,
  onEnd,
  onSummary,
}: {
  /** Exam run: Thai labels, blanks allowed (submit is never disabled). */
  exam?: boolean;
  submitted: boolean;
  answeredCount: number;
  total: number;
  sheetCorrect: number;
  onExport: () => void;
  onSubmit: () => void;
  onEnd: () => void;
  onSummary: () => void;
}) {
  return (
    <div className="fixed bottom-0 inset-x-0 z-20 border-t border-border bg-bg">
      <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onEnd}
            className="px-3 py-2 rounded-lg font-mono first-letter:uppercase text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
          >
            {submitted ? '← New session' : '← End session'}
          </button>
          <button
            onClick={onExport}
            disabled={total === 0}
            className="hidden sm:block px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs border border-accent/40 text-accent hover:bg-accent/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Export PDF
          </button>
        </div>
        {submitted ? (
          <>
            <div className="font-mono text-xs flex items-center gap-2 min-w-0">
              <ResultBadge correct={sheetCorrect} total={total} size={32} showLine={false} />
              <span className="text-text tabular-nums">
                {sheetCorrect}<span className="text-text-dim/60">/{total}</span>
              </span>
            </div>
            <button
              onClick={onSummary}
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
              Answered <span className="text-text tabular-nums">{answeredCount}</span>
              <span className="text-text-dim/60">/{total}</span>
            </div>
            <button
              onClick={onSubmit}
              disabled={answeredCount === 0}
              className={clsx(
                'px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs transition shrink-0',
                answeredCount > 0 ? 'bg-accent text-bg' : 'bg-bg-card text-text-dim/50 border border-border cursor-not-allowed',
              )}
            >
              Submit
            </button>
          </>
        )}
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
  const attempted = results.filter((r) => r.selected >= 0).length;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const byDifficulty: Record<Difficulty, { correct: number; total: number }> = {
    easy: { correct: 0, total: 0 },
    normal: { correct: 0, total: 0 },
    hard: { correct: 0, total: 0 },
  };
  for (const r of results) {
    byDifficulty[r.puzzle.difficulty].total += 1;
    if (r.correct) byDifficulty[r.puzzle.difficulty].correct += 1;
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
      <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 mb-5 grid grid-cols-2 gap-4">
        <div>
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">Accuracy</div>
          <div className="flex items-baseline gap-2">
            <div className="font-display text-4xl text-text tabular-nums">{accuracyPct}%</div>
            <div className="text-text-dim text-sm tabular-nums">{correct}/{attempted}</div>
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">Score</div>
          <div className="flex items-baseline gap-2">
            <div className="font-display text-4xl text-text tabular-nums">{scorePct}%</div>
            <div className="text-text-dim text-sm tabular-nums">{correct}/{total}</div>
          </div>
        </div>
      </div>
      <div className="space-y-2 mb-6">
        <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">Breakdown by difficulty</div>
        {(Object.entries(byDifficulty) as Array<[Difficulty, { correct: number; total: number }]>).map(([d, s]) =>
          s.total === 0 ? null : (
            <div key={d} className="flex items-center justify-between gap-3 rounded-md border border-border bg-bg/30 px-3 py-2">
              <DifficultyBadge difficulty={d} />
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-text tabular-nums">
                  {s.correct}<span className="text-text-dim/60">/{s.total}</span>
                </span>
                <span className="text-accent tabular-nums w-10 text-right">{Math.round((s.correct / s.total) * 100)}%</span>
              </div>
            </div>
          ),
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
    </div>
  );
}

export default JigsawPuzzle;
