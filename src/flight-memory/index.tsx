import { useCallback, useRef, useState } from 'react';
import { TestStatsButton } from '@/shared/progress/TestStatsButton';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { useSeed } from '@/shared/seed';
import { pickFreshSeed, useSignatureHistory } from '@/shared/coverage';
import { LogoMark } from '@/shared/LogoMark';
import { useTestScore, roundFromTally } from '@/shared/progress';
import { tallyAnswers } from '@/shared/exam';
import { generateSession, sessionSignature } from './generate';
import { HowToPlay } from './HowToPlay';
import { GapScreen, ReadingScreen, SetupScreen, SheetScreen, SummaryScreen, type GapStats } from './screens';
import { DIFFICULTY_LABEL, type FlightMemorySession, type Settings } from './types';

const DEFAULT_SETTINGS: Settings = { difficulty: 'normal', lang: 'th', mode: 'practice' };

type Phase = 'setup' | 'reading' | 'gap' | 'sheet' | 'summary';

export function FlightMemoryTest({ onHome }: { onHome?: () => void }) {
  const [score, reportScore, resetScore] = useTestScore('flight-memory');
  const [stored, setSettings] = useLocalStorage<Settings>('flightMemory:settings', DEFAULT_SETTINGS);
  const settings: Settings = { ...DEFAULT_SETTINGS, ...stored };
  const history = useSignatureHistory('flightMemory:sigHistory', { max: 40 });

  const pickSeed = useCallback(
    () =>
      pickFreshSeed({
        recent: history.recent,
        previewSignatures: (s) => [sessionSignature(generateSession(s, settings.difficulty, settings.lang))],
        candidates: 3,
      }).seed,
    [history.recent, settings.difficulty, settings.lang],
  );
  const seedState = useSeed('flightMemory:lastSeed', undefined, { pickSeed });

  const [phase, setPhase] = useState<Phase>('setup');
  const [session, setSession] = useState<FlightMemorySession | null>(null);
  const [mode, setMode] = useState(settings.mode);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [gap, setGap] = useState<GapStats>({ attempted: 0, correct: 0 });
  const [answerSec, setAnswerSec] = useState(0);
  const [showHelp, setShowHelp] = useState(false);
  const reportedRef = useRef(false);

  const launch = useCallback(
    (seed: number) => {
      seedState.commit(seed);
      const s = generateSession(seed, settings.difficulty, settings.lang);
      history.add([sessionSignature(s)]);
      setSession(s);
      setMode(settings.mode);
      setAnswers(s.questions.map(() => null));
      setGap({ attempted: 0, correct: 0 });
      setAnswerSec(0);
      reportedRef.current = false;
      setPhase('reading');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [seedState, settings.difficulty, settings.lang, settings.mode, history],
  );

  const submit = useCallback(
    (elapsedSec: number) => {
      if (!session || reportedRef.current) return;
      reportedRef.current = true;
      const correct = session.questions.filter((q, i) => answers[i] === q.correctIndex).length;
      const tally = tallyAnswers(answers, (a, i) => a === session.questions[i]!.correctIndex, 4);
      reportScore(correct, session.questions.length, { round: roundFromTally(tally, elapsedSec) });
      setAnswerSec(elapsedSec);
      setPhase('summary');
      if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
    },
    [session, answers, reportScore],
  );

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <div className="min-h-full bg-instrument">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}

      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            aria-label="กลับหน้าแรก"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition min-w-0"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left min-w-0">
              <div className="group-hover:text-text truncate">Flight Story Memory</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← หน้าแรก</div>
            </div>
          </button>
          <TestStatsButton />
          {session && phase !== 'setup' && (
            <div className="hidden md:flex items-center gap-2 ml-2 font-mono text-xs text-text-dim/70">
              <span>{DIFFICULTY_LABEL[session.difficulty]}</span>
              <span className="text-text-dim/40">·</span>
              <span>{mode === 'exam' ? 'จำลองสอบ' : 'ฝึก'}</span>
              <span className="text-text-dim/40">·</span>
              <span>Seed <span className="text-text">#{session.seed}</span></span>
            </div>
          )}
          <div className="ml-auto flex items-center gap-2 font-mono text-xs">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70 hidden sm:inline">คะแนน</span>
              <span className="text-text tabular-nums">
                {score.correct}
                <span className="text-text-dim/60">/{score.total}</span>
              </span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (typeof window !== 'undefined' && !window.confirm('ล้างคะแนนสะสมเป็น 0/0?')) return;
                  resetScore();
                }}
                disabled={score.total === 0}
                aria-label="ล้างคะแนน"
                title="ล้างคะแนน"
                className="ml-0.5 w-5 h-5 inline-flex items-center justify-center rounded text-text-dim/70 hover:text-wrong disabled:opacity-30"
              >
                ↺
              </button>
            </div>
            <button
              onClick={() => setShowHelp(true)}
              aria-label="วิธีทำ"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px]"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 md:px-8 py-6 md:py-8">
        {phase === 'setup' && (
          <SetupScreen
            settings={settings}
            onChange={setSettings}
            seedState={seedState}
            onStart={() => launch(seedState.fresh())}
            onReplay={() => launch(seedState.seed)}
            onApplySeed={() => {
              const n = seedState.applyDraft();
              if (n !== null) launch(n);
            }}
          />
        )}
        {phase === 'reading' && session && (
          <ReadingScreen key={`r${session.seed}`} session={session} onDone={() => setPhase('gap')} />
        )}
        {phase === 'gap' && session && (
          <GapScreen
            key={`g${session.seed}`}
            session={session}
            mode={mode}
            onDone={(stats) => {
              setGap(stats);
              setPhase('sheet');
              if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
            }}
          />
        )}
        {phase === 'sheet' && session && (
          <SheetScreen
            key={`s${session.seed}`}
            session={session}
            mode={mode}
            answers={answers}
            onAnswer={(qi, oi) =>
              setAnswers((prev) => {
                const next = prev.slice();
                // Exam mode: tap the picked option again to leave the question blank.
                next[qi] = prev[qi] === oi && mode === 'exam' ? null : oi;
                return next;
              })
            }
            onSubmit={submit}
            onQuit={() => setPhase('setup')}
          />
        )}
        {phase === 'summary' && session && (
          <SummaryScreen
            session={session}
            mode={mode}
            answers={answers}
            gap={gap}
            answerSec={answerSec}
            onReplay={() => launch(session.seed)}
            onNew={() => launch(seedState.fresh())}
            onSetup={() => setPhase('setup')}
          />
        )}
      </main>
    </div>
  );
}
