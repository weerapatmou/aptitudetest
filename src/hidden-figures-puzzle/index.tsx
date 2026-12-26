import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Difficulty, HiddenFiguresSession, Settings } from './types';
import { DIFFICULTY_LABEL } from './types';
import { LABELS, generateSession, legendSignature, signatureOf } from './generate';
import { DIFFICULTY_HINT } from './generate/difficulty';
import { ShapeLegend } from './ShapeLegend';
import { ComplexFigureCard } from './ComplexFigureCard';
import { HowToPlay } from './HowToPlay';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { SeedBar, useSeed, type UseSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { ResultBadge, ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
import { exportHiddenFiguresPdf } from './exportPdf';
import { ExamModeToggle, ExamResult, tallyAnswers, type ExamTally, type PracticeMode } from '@/shared/exam';
import { EXAM_K, EXAM_SEC_PER_ITEM, ExamClockChip, ExamNotice, ExamTimeHint, confirmBlanks } from './exam';

const QUESTION_COUNTS = [7, 14, 21, 28];
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

const DEFAULT_SETTINGS: Settings = {
  questionCount: 7,
  difficulty: 'normal',
  mode: 'practice',
};

type Phase = 'setup' | 'sheet' | 'summary';

type Props = {
  onHome?: () => void;
};

export function HiddenFiguresPuzzle({ onHome }: Props = {}) {
  // Cumulative score, shared with the home page (key 'hiddenFigures:score').
  const [score, reportScore, resetScore] = useTestScore('hidden-figures');
  const [storedSettings, setSettings] = useLocalStorage<Settings>('hiddenFigures:settings', DEFAULT_SETTINGS);
  // Older saved settings have no difficulty.
  const settings: Settings = { ...DEFAULT_SETTINGS, ...storedSettings };
  const history = useSignatureHistory('hiddenFigures:sigHistory', { max: 60 });

  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [legendSignature(s, settings.difficulty)],
      }).seed,
    [history.recent, settings.difficulty],
  );
  const seedState = useSeed('hiddenFigures:lastSeed', undefined, { pickSeed });
  const seed = seedState.seed;

  const [phase, setPhase] = useState<Phase>('setup');
  const [session, setSession] = useState<HiddenFiguresSession | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  // Exam mode is fixed per run; the clock chip is keyed by runId so it restarts at 0.
  const [sheetMode, setSheetMode] = useState<PracticeMode>('practice');
  const [runId, setRunId] = useState(0);
  const examStartRef = useRef(0);
  const [examElapsed, setExamElapsed] = useState(0);
  const isExam = sheetMode === 'exam';

  const { elapsed, reset: resetTimer } = useTimer(phase === 'sheet' && !submitted);

  const launch = useCallback(
    (useSeedValue: number) => {
      seedState.commit(useSeedValue);
      const sess = generateSession(useSeedValue, settings.questionCount, settings.difficulty);
      history.add([signatureOf(sess)]);
      setSession(sess);
      setAnswers({});
      setSubmitted(false);
      resetTimer();
      setSheetMode(settings.mode ?? 'practice');
      setRunId((n) => n + 1);
      examStartRef.current = performance.now();
      setExamElapsed(0);
      setPhase('sheet');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [settings.questionCount, settings.difficulty, settings.mode, seedState, history, resetTimer],
  );

  const startSession = useCallback(() => launch(seedState.fresh()), [launch, seedState]);
  const replaySet = useCallback(() => launch(seed), [launch, seed]);
  const applyTypedSeed = useCallback(() => {
    const n = seedState.applyDraft();
    if (n !== null) launch(n);
  }, [seedState, launch]);

  const handlePick = useCallback(
    (qIdx: number, labelIdx: number) => {
      if (submitted) return;
      if (isExam) {
        // Exam: tap the same letter again to clear it (leave the item blank).
        setAnswers((prev) => {
          const next = { ...prev };
          if (next[qIdx] === labelIdx) delete next[qIdx];
          else next[qIdx] = labelIdx;
          return next;
        });
        return;
      }
      setAnswers((prev) => ({ ...prev, [qIdx]: labelIdx }));
    },
    [submitted, isExam],
  );

  const examLimit = session ? session.questions.length * EXAM_SEC_PER_ITEM[session.difficulty] : 0;

  // One report per submitted sheet (both modes).
  const handleSubmit = useCallback(() => {
    if (submitted || !session) return;
    let correct = 0;
    session.questions.forEach((q, i) => {
      if (answers[i] === q.correctIndex) correct++;
    });
    reportScore(correct, session.questions.length);
    if (isExam) setExamElapsed(Math.min(examLimit, Math.ceil((performance.now() - examStartRef.current) / 1000)));
    setSubmitted(true);
  }, [submitted, session, answers, reportScore, isExam, examLimit]);

  const backToSetup = useCallback(() => {
    setPhase('setup');
    setSession(null);
    setAnswers({});
    setSubmitted(false);
  }, []);

  const answeredCount = Object.keys(answers).length;
  const totalCount = session?.questions.length ?? 0;
  const sheetCorrect = session ? session.questions.filter((q, i) => answers[i] === q.correctIndex).length : 0;
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const examTally = useMemo<ExamTally | null>(
    () =>
      isExam && session
        ? tallyAnswers(
            session.questions.map((_, i) => answers[i] ?? null),
            (a, i) => a === session.questions[i]!.correctIndex,
            EXAM_K,
          )
        : null,
    [isExam, session, answers],
  );

  return (
    // --hf-u: px per figure unit, shared by the legend and every figure.
    <div className="min-h-full bg-instrument [--hf-u:0.8px] md:[--hf-u:1.3px]">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}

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
                <div className="group-hover:text-text">Hidden Figures</div>
                <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <LogoMark />
              <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight">
                <div>Hidden Figures</div>
                <div className="text-[11px] text-text-dim/70">Aptitude Practice</div>
              </div>
            </div>
          )}

          {phase !== 'setup' && session && (
            <div className="hidden md:flex items-center gap-2 ml-4 font-mono text-xs text-text-dim">
              <span className="text-text-dim/70">{DIFFICULTY_LABEL[session.difficulty]}</span>
              <span className="text-text-dim/40">·</span>
              <span className="text-text-dim/70">Seed</span>
              <span className="text-text font-medium">#{session.seed}</span>
            </div>
          )}

          <div className="ml-auto flex items-center gap-3 md:gap-5 font-mono text-xs">
            {/* Exam on a phone: the countdown takes this slot until submit, so the running score steps aside. */}
            <div className={clsx(phase === 'sheet' && isExam && !submitted && 'hidden sm:block')}>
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
            </div>
            {phase === 'sheet' && isExam && (
              <ExamClockChip
                key={runId}
                limitSec={examLimit}
                running={!submitted}
                onExpire={handleSubmit}
                finalSec={examElapsed}
              />
            )}
            {phase === 'sheet' && !isExam && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-text-dim/70">T</span>
                <span className="text-text tabular-nums">{formatDuration(elapsed)}</span>
              </div>
            )}
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px] first-letter:uppercase"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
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

        {phase === 'sheet' && session && (
          <div className="pb-28">
            {isExam && !submitted && <ExamNotice limitSec={examLimit} />}
            {examTally && submitted && (
              <div className="mb-5">
                <ExamResult tally={examTally} elapsedSec={examElapsed} />
              </div>
            )}
            <div className="sticky top-[57px] z-20 mb-5 rounded-xl border border-border bg-bg-card px-3 md:px-4 py-3 shadow-sm">
              <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/60 mb-2 text-center">
                Simple shapes — hidden at exactly this size and angle
              </div>
              <div data-pdf-preamble>
                <ShapeLegend shapes={session.simpleShapes} />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {session.questions.map((question, qIdx) => (
                <div key={`${session.seed}-${qIdx}`} data-pdf-q={qIdx}>
                  <ComplexFigureCard
                    question={question}
                    qIdx={qIdx}
                    shapes={session.simpleShapes}
                    answer={answers[qIdx] ?? -1}
                    submitted={submitted}
                    onPick={(labelIdx) => handlePick(qIdx, labelIdx)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {phase === 'summary' && session && (
          <SummaryScreen
            session={session}
            answers={answers}
            elapsedMs={isExam ? examElapsed * 1000 : elapsed}
            exam={examTally ? { tally: examTally, elapsedSec: examElapsed } : null}
            onBack={() => setPhase('sheet')}
            onReplay={replaySet}
            onAgain={backToSetup}
          />
        )}
      </main>

      {phase === 'sheet' && session && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-bg">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={backToSetup}
                className="px-3 py-2 rounded-lg font-mono first-letter:uppercase text-[11px] text-text-dim hover:text-text hover:bg-bg-card-hover border border-border"
              >
                {submitted ? '← New session' : '← End session'}
              </button>
              <button
                onClick={() => exportHiddenFiguresPdf(session)}
                className="hidden sm:inline-block px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs border border-accent/40 text-accent hover:bg-accent/10 transition"
              >
                Export PDF
              </button>
            </div>

            {submitted ? (
              <>
                <div className="font-mono text-sm flex items-center gap-3 min-w-0">
                  <ResultBadge correct={sheetCorrect} total={totalCount} showLine={false} size={32} />
                  <span className="shrink-0">
                    <span
                      className={clsx(
                        'font-semibold',
                        sheetCorrect === totalCount
                          ? 'text-correct'
                          : sheetCorrect >= totalCount * 0.6
                            ? 'text-accent'
                            : 'text-wrong',
                      )}
                    >
                      {sheetCorrect}/{totalCount}
                    </span>
                    <span className="text-text-dim/60 text-xs ml-2">
                      ({Math.round((sheetCorrect / Math.max(1, totalCount)) * 100)}%)
                    </span>
                  </span>
                </div>
                <button
                  onClick={() => setPhase('summary')}
                  className="px-4 py-2 rounded-lg font-mono first-letter:uppercase text-xs bg-accent text-bg transition shrink-0"
                >
                  Summary →
                </button>
              </>
            ) : (
              <>
                <div className="font-mono text-xs text-text-dim">
                  Answered{' '}
                  <span className={clsx('font-medium', answeredCount === totalCount ? 'text-accent' : 'text-text')}>
                    {answeredCount}/{totalCount}
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (isExam && !confirmBlanks(totalCount - answeredCount)) return;
                    handleSubmit();
                  }}
                  disabled={answeredCount === 0 && !isExam}
                  className={clsx(
                    'px-5 py-2 rounded-lg font-mono first-letter:uppercase text-xs transition shrink-0',
                    answeredCount > 0 || isExam
                      ? 'bg-accent text-bg'
                      : 'bg-bg-card text-text-dim/50 border border-border cursor-not-allowed',
                  )}
                >
                  {isExam ? 'ส่งคำตอบ' : 'Submit'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Setup ─────────────────────────────────────────────────────────────────────

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      role="radio"
      aria-checked={active}
      className={clsx(
        'px-3 py-1.5 rounded-lg text-xs first-letter:uppercase font-mono transition',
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
      <h2 className="font-display text-2xl font-medium text-text mb-2">Hidden Figures</h2>
      <p className="text-text-dim text-sm mb-6 leading-relaxed">
        Five simple shapes (A–E) sit at the top of the sheet. Each complex figure hides exactly one of them — at the{' '}
        <strong className="text-text">same size and the same angle</strong>, never turned or resized. Find which one, for
        every figure, then submit to check them all.
      </p>

      <div className="space-y-5">
        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">Difficulty</label>
          <div role="radiogroup" aria-label="Difficulty" className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {DIFFICULTIES.map((d) => (
              <Chip key={d} active={settings.difficulty === d} onClick={() => onChange({ ...settings, difficulty: d })}>
                {DIFFICULTY_LABEL[d]}
              </Chip>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-text-dim/80">{DIFFICULTY_HINT[settings.difficulty]}</p>
        </div>

        <div>
          <label className="block font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">Questions</label>
          <div role="radiogroup" aria-label="Questions" className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-bg p-1.5">
            {QUESTION_COUNTS.map((c) => (
              <Chip key={c} active={settings.questionCount === c} onClick={() => onChange({ ...settings, questionCount: c })}>
                {c}
              </Chip>
            ))}
            <div className="flex items-center gap-2 px-2 py-1">
              <span className="text-[11px] text-text-dim font-mono">Custom:</span>
              <input
                type="number"
                min={1}
                max={40}
                value={settings.questionCount}
                onChange={(e) => {
                  const n = Math.max(1, Math.min(40, Number(e.target.value) || 1));
                  onChange({ ...settings, questionCount: n });
                }}
                aria-label="Custom question count"
                className="w-16 px-2 py-1 rounded-md border border-border bg-bg-card text-text font-mono text-xs tabular-nums focus:outline-none focus:border-accent"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block font-mono text-[11px] text-text-dim mb-2">โหมด · Mode</label>
          <ExamModeToggle value={settings.mode ?? 'practice'} onChange={(m) => onChange({ ...settings, mode: m })} />
          {settings.mode === 'exam' && <ExamTimeHint difficulty={settings.difficulty} count={settings.questionCount} />}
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

// ── Summary ───────────────────────────────────────────────────────────────────

function SummaryScreen({
  session,
  answers,
  elapsedMs,
  exam,
  onBack,
  onReplay,
  onAgain,
}: {
  session: HiddenFiguresSession;
  answers: Record<number, number>;
  elapsedMs: number;
  exam: { tally: ExamTally; elapsedSec: number } | null;
  onBack: () => void;
  onReplay: () => void;
  onAgain: () => void;
}) {
  const total = session.questions.length;
  const correct = session.questions.filter((q, i) => answers[i] === q.correctIndex).length;
  const attempted = Object.keys(answers).length;
  const accuracyPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
  const scorePct = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Which hidden shapes were hardest to find.
  const byShape = useMemo(
    () =>
      session.simpleShapes.map((_, si) => {
        const qs = session.questions.map((q, i) => ({ q, i })).filter(({ q }) => q.correctIndex === si);
        return { total: qs.length, found: qs.filter(({ q, i }) => answers[i] === q.correctIndex).length };
      }),
    [session, answers],
  );

  return (
    <div className="max-w-2xl mx-auto rounded-2xl border border-border bg-bg-card p-6 md:p-8">
      <ResultHeader correct={correct} total={total} className="mb-4" />
      <p className="text-text-dim text-sm mb-6">
        {DIFFICULTY_LABEL[session.difficulty]} · you found {correct} of {total} hidden shapes in{' '}
        {formatDuration(elapsedMs)}.
      </p>

      {exam && (
        <div className="mb-5">
          <ExamResult tally={exam.tally} elapsedSec={exam.elapsedSec} />
        </div>
      )}

      <div className="rounded-xl border border-accent/30 bg-accent/5 p-4 mb-5 grid grid-cols-2 gap-4">
        <div>
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">Accuracy</div>
          <div className="flex items-baseline gap-2">
            <div className="font-display text-4xl text-text tabular-nums">{accuracyPct}%</div>
            <div className="text-text-dim text-sm tabular-nums">
              {correct}/{attempted}
            </div>
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-1">Score</div>
          <div className="flex items-baseline gap-2">
            <div className="font-display text-4xl text-text tabular-nums">{scorePct}%</div>
            <div className="text-text-dim text-sm tabular-nums">
              {correct}/{total}
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="font-mono text-[11px] first-letter:uppercase text-text-dim mb-2">Found, by hidden shape</div>
        <div className="grid grid-cols-5 gap-2">
          {byShape.map((s, i) => (
            <div key={i} className="rounded-md border border-border bg-bg/30 px-2 py-2 text-center font-mono text-xs">
              <div className="text-accent font-semibold">{LABELS[i]}</div>
              <div className="text-text tabular-nums">
                {s.total === 0 ? '–' : `${s.found}/${s.total}`}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6 font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        Seed <span className="text-text-dim">#{session.seed}</span>{' '}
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

// ── Score readout ─────────────────────────────────────────────────────────────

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
        {score}
        <span className="text-text-dim/60">/{total}</span>
      </span>
      <span className="text-text-dim/40">·</span>
      <span className="text-accent tabular-nums">{accuracy}%</span>
      {onReset && (
        <button
          onClick={onReset}
          disabled={total === 0}
          aria-label="Reset score"
          title="Reset score"
          className="ml-1 -mr-0.5 inline-flex items-center justify-center w-5 h-5 rounded text-text-dim/70 hover:text-wrong hover:bg-wrong/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
        >
          <svg
            width={12}
            height={12}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
        </button>
      )}
    </div>
  );
}
