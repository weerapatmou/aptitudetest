import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import type { IntervalMode, Page, QCategory, QuestionConfig, Settings, Side } from './types';
import { MAX_CIRCLES, MIN_CIRCLES, clampCircleCount, generatePage } from './generate';
import { makeRng } from './generate/rng';
import { createAudioEngine } from './audio';
import { createSpeech } from './speech';
import {
  ALL_CATEGORIES,
  CATEGORY_LABELS,
  DEFAULT_SIAP_QUESTIONS,
  SIAP_CATEGORIES,
  SIAP_CATEGORY_LABELS,
  pickQuestion,
  type Question,
} from './questions/generate';
import { RECALL_WORDS, SPELL_WORDS } from './questions/wordlists';
import { DotColumn } from './DotColumn';
import { HowToPlay } from './HowToPlay';
import { SummaryPanel } from './Summary';
import { summarize, type QuestionRecord, type SessionReport, type TapKind, type TapRecord } from './stats';
import { useLocalStorage } from '../rotation-puzzle/hooks/useLocalStorage';
import { formatDuration, useTimer } from '../rotation-puzzle/hooks/useTimer';
import { LogoMark } from '@/shared/LogoMark';

import { Icon } from '@/shared/Icon';
import { reportResult } from '@/shared/progress';
const CIRCLE_COUNTS = [10, 15, 20];
const LEAD_IN_MS = 700; // pause before the first knock
const FLASH_CORRECT_MS = 320; // brief green flash on a correct tap
const FLASH_WRONG_MS = 550; // brief red flash on a miss (then it clears)
const QUESTION_START_MS = 1500; // delay before the first examiner question

const SETTINGS_CATEGORIES: QCategory[] = [...ALL_CATEGORIES, ...SIAP_CATEGORIES];
const labelOf = (c: QCategory): string =>
  (CATEGORY_LABELS as Record<string, string>)[c] ?? (SIAP_CATEGORY_LABELS as Record<string, string>)[c];

const DEFAULT_QUESTIONS: Record<QCategory, QuestionConfig> = {
  addsub: { enabled: true, answerSec: 6 },
  multiply: { enabled: true, answerSec: 10 },
  time: { enabled: true, answerSec: 8 },
  wordrecall: { enabled: true, answerSec: 8 },
  spellback: { enabled: true, answerSec: 8 },
  numreadback: { enabled: true, answerSec: 8 },
  ...DEFAULT_SIAP_QUESTIONS,
};

const DEFAULT_SETTINGS: Settings = {
  circlesPerSide: 15,
  intervalMode: 'fixed',
  intervalMs: 2000,
  intervalMinMs: 1500,
  intervalMaxMs: 2500,
  jitterMs: 1000,
  responseMs: 1500,
  swapSides: false,
  muted: false,
  questionsEnabled: false,
  mathLang: 'th',
  speechRate: 1,
  questionGapSec: 2,
  questions: DEFAULT_QUESTIONS,
  recallWords: RECALL_WORDS,
  spellWords: SPELL_WORDS,
  numReadbackDigits: 4,
  numReadbackDirection: 'random',
  multiplyHard: false,
};

// Deep-merge the per-category question config so older/partial saved settings stay valid.
function mergeQuestions(raw?: Partial<Record<QCategory, Partial<QuestionConfig>>>): Record<QCategory, QuestionConfig> {
  const out = {} as Record<QCategory, QuestionConfig>;
  for (const c of SETTINGS_CATEGORIES) out[c] = { ...DEFAULT_QUESTIONS[c], ...(raw?.[c] ?? {}) };
  return out;
}

type Phase = 'idle' | 'running' | 'stopped';

type GameState = {
  page: Page;
  rightIdx: number;
  leftIdx: number;
  turn: Side;
  pageCount: number;
};

type Target = { side: Side; order: number };
type FlashState = { side: Side; order: number; kind: 'correct' | 'wrong' };

function sampleInterval(s: Settings): number {
  let ms: number;
  if (s.intervalMode === 'random') {
    const lo = Math.min(s.intervalMinMs, s.intervalMaxMs);
    const hi = Math.max(s.intervalMinMs, s.intervalMaxMs);
    ms = lo + Math.random() * (hi - lo);
  } else if (s.intervalMode === 'mixed') {
    ms = s.intervalMs + Math.random() * Math.max(0, s.jitterMs);
  } else {
    ms = s.intervalMs;
  }
  return Math.max(500, ms);
}

// Time to tap after a knock before red — never longer than the gap to the next knock.
function responseFor(interval: number, s: Settings): number {
  return Math.max(300, Math.min(s.responseMs, interval - 150));
}

function targetOf(g: GameState): Target {
  return { side: g.turn, order: g.turn === 'right' ? g.rightIdx : g.leftIdx };
}

function advance(g: GameState, side: Side): GameState {
  return {
    ...g,
    turn: g.turn === 'right' ? 'left' : 'right',
    rightIdx: side === 'right' ? g.rightIdx + 1 : g.rightIdx,
    leftIdx: side === 'left' ? g.leftIdx + 1 : g.leftIdx,
  };
}

function pageComplete(g: GameState): boolean {
  const n = g.page.right.length;
  return g.rightIdx >= n && g.leftIdx >= n;
}

type Props = {
  onHome?: () => void;
};

export function DotWalkingTest({ onHome }: Props = {}) {
  const [rawSettings, setSettings] = useLocalStorage<Settings>('dotWalk:settings', DEFAULT_SETTINGS);
  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...rawSettings,
    // Older saves allowed up to 40 dots per side, where dots overlap → clamp to 3–20.
    circlesPerSide: clampCircleCount(rawSettings.circlesPerSide ?? DEFAULT_SETTINGS.circlesPerSide),
    questions: mergeQuestions(rawSettings.questions),
  };
  const [score, setScore] = useLocalStorage('dotWalk:score', { correct: 0, total: 0 });

  const [game, setGameState] = useState<GameState | null>(null);
  const [phase, setPhaseState] = useState<Phase>('idle');
  const [armed, setArmed] = useState(false);
  const [flash, setFlash] = useState<FlashState | null>(null);
  const [session, setSession] = useState({ green: 0, red: 0, pages: 0 });
  const [swapFlash, setSwapFlash] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Examiner-question layer.
  const [currentQ, setCurrentQ] = useState<Question | null>(null);
  const [qStatus, setQStatus] = useState<'idle' | 'asking' | 'answering' | 'revealing' | 'gap'>('idle');
  const [answerLeft, setAnswerLeft] = useState(0);
  /** Self-grade of the current examiner question (null = not graded yet). */
  const [qVerdict, setQVerdict] = useState<boolean | null>(null);
  const [report, setReport] = useState<SessionReport>(() => summarize([], []));

  // Session metrics (refs: written from timers, read once at Stop).
  const tapLogRef = useRef<TapRecord[]>([]);
  const qLogRef = useRef<QuestionRecord[]>([]);
  const beatAtRef = useRef(0); // performance.now() of the last knock
  const qLoadRef = useRef(false); // an examiner question is being asked/answered

  const gameRef = useRef<GameState | null>(null);
  const phaseRef = useRef<Phase>('idle');
  const settingsRef = useRef(settings);
  const windowOpenRef = useRef(false);
  const prematureFlaggedRef = useRef(false); // one red per silent gap for early taps
  const beatRef = useRef<number | null>(null);
  const deadlineRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const swapTimerRef = useRef<number | null>(null);
  const onBeatRef = useRef<() => void>(() => {});
  const onDeadlineRef = useRef<() => void>(() => {});
  const audioRef = useRef(createAudioEngine(() => settingsRef.current.muted));

  // Examiner-question refs.
  const speechRef = useRef(createSpeech(() => settingsRef.current.muted, () => settingsRef.current.speechRate));
  const qTimerRef = useRef<number | null>(null);
  const qCountdownRef = useRef<number | null>(null);
  const answerEndRef = useRef(0);
  const askNextRef = useRef<() => void>(() => {});
  const onPromptEndRef = useRef<(q: Question) => void>(() => {});
  const revealRef = useRef<(q: Question) => void>(() => {});

  settingsRef.current = settings;

  const timerRunning = phase === 'running';
  const { elapsed, reset: resetTimer } = useTimer(timerRunning);

  const commit = (g: GameState | null) => {
    gameRef.current = g;
    setGameState(g);
  };
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };
  const openWindow = (open: boolean) => {
    windowOpenRef.current = open;
    setArmed(open);
    if (!open) prematureFlaggedRef.current = false; // a new silent gap begins
  };
  const clearBeat = () => {
    if (beatRef.current !== null) {
      clearTimeout(beatRef.current);
      beatRef.current = null;
    }
  };
  const clearDeadline = () => {
    if (deadlineRef.current !== null) {
      clearTimeout(deadlineRef.current);
      deadlineRef.current = null;
    }
  };
  const clearTimers = () => {
    clearBeat();
    clearDeadline();
  };

  const pageErrorsRef = useRef(0); // reds on the current page (home progress)
  const registerResult = (correct: boolean) => {
    setSession((s) => ({ ...s, green: s.green + (correct ? 1 : 0), red: s.red + (correct ? 0 : 1) }));
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
    if (!correct) pageErrorsRef.current++;
  };

  /** Home progress counts one item per completed page (correct = no red on it), not per tap. */
  const reportPage = () => {
    reportResult('dot-walking', pageErrorsRef.current === 0 ? 1 : 0, 1);
    pageErrorsRef.current = 0;
  };

  /** Log one tap outcome for the summary (separate from the score). */
  const track = (kind: TapKind) => {
    const rt = kind === 'hit' || kind === 'wrong' ? Math.round(performance.now() - beatAtRef.current) : undefined;
    tapLogRef.current.push({ kind, loaded: qLoadRef.current, rt });
  };

  const showFlash = (t: Target, kind: 'correct' | 'wrong') => {
    setFlash({ ...t, kind });
    if (flashTimerRef.current !== null) clearTimeout(flashTimerRef.current);
    const dur = kind === 'wrong' ? FLASH_WRONG_MS : FLASH_CORRECT_MS;
    flashTimerRef.current = window.setTimeout(() => setFlash(null), dur);
  };

  const buildPage = (pageCount: number): GameState => {
    const s = settingsRef.current;
    const n = s.circlesPerSide;
    const page = generatePage(n, makeRng((Date.now() * 2654435761) >>> 0));
    // First page always leads with the right hand; later pages may swap.
    const turn: Side = pageCount > 1 && s.swapSides && Math.random() < 0.5 ? 'left' : 'right';
    return { page, rightIdx: 0, leftIdx: 0, turn, pageCount };
  };

  const flashSwap = () => {
    setSwapFlash(true);
    if (swapTimerRef.current !== null) clearTimeout(swapTimerRef.current);
    swapTimerRef.current = window.setTimeout(() => setSwapFlash(false), 1600);
  };

  const beginNewPage = (pageCount: number): GameState => {
    const g = buildPage(pageCount);
    setSession((s) => ({ ...s, pages: s.pages + 1 }));
    if (g.turn === 'left') flashSwap();
    return g;
  };

  const armBeat = (delay: number) => {
    clearBeat();
    beatRef.current = window.setTimeout(() => onBeatRef.current(), delay);
  };

  // A knock sounds → open the tap window and schedule the next knock (steady).
  const onBeat = () => {
    if (phaseRef.current !== 'running') return;
    if (!gameRef.current) return;
    audioRef.current.beep();
    beatAtRef.current = performance.now();
    openWindow(true);
    const iv = sampleInterval(settingsRef.current);
    const resp = responseFor(iv, settingsRef.current);
    clearBeat();
    beatRef.current = window.setTimeout(() => onBeatRef.current(), iv);
    clearDeadline();
    deadlineRef.current = window.setTimeout(() => onDeadlineRef.current(), resp);
  };

  // No tap within the window → red flash on the target, then the next knock re-cues it.
  const onDeadline = () => {
    if (phaseRef.current !== 'running' || !windowOpenRef.current) return;
    const g = gameRef.current;
    if (!g) return;
    deadlineRef.current = null;
    track('lapse');
    showFlash(targetOf(g), 'wrong');
    registerResult(false);
    audioRef.current.warn();
    openWindow(false);
    // The already-scheduled next knock re-cues the same target (no advance).
  };

  onBeatRef.current = onBeat;
  onDeadlineRef.current = onDeadline;

  const fail = (g: GameState) => {
    track('wrong');
    clearDeadline();
    openWindow(false);
    showFlash(targetOf(g), 'wrong'); // brief red on where it should have been
    registerResult(false);
    audioRef.current.warn();
    // Keep the pending knock → same target is re-cued next beat (no advance).
  };

  // Tapped before the knock (window closed) → wrong, but only once per silent gap.
  const prematureFail = (g: GameState) => {
    if (prematureFlaggedRef.current) return;
    prematureFlaggedRef.current = true;
    track('early');
    showFlash(targetOf(g), 'wrong');
    registerResult(false);
    audioRef.current.warn();
    // Don't touch the pending knock or the (already closed) window.
  };

  const handleTap = (side: Side, order: number) => {
    if (phaseRef.current !== 'running') return;
    const g = gameRef.current;
    if (!g) return;
    if (!windowOpenRef.current) {
      prematureFail(g); // tapped before the knock
      return;
    }
    const target = targetOf(g);

    if (side === target.side && order === target.order) {
      // Correct — score green, flash briefly (no lasting colour), move on.
      track('hit');
      clearDeadline();
      openWindow(false);
      registerResult(true);
      showFlash(target, 'correct');
      let next = advance(g, target.side);
      if (pageComplete(next)) {
        reportPage();
        next = beginNewPage(next.pageCount + 1);
      }
      commit(next);
      // The pending knock cues the next target.
    } else {
      fail(g);
    }
  };

  const handleTapEmpty = (_side: Side) => {
    if (phaseRef.current !== 'running') return;
    const g = gameRef.current;
    if (!g) return;
    if (!windowOpenRef.current) {
      prematureFail(g); // tapped before the knock
      return;
    }
    fail(g);
  };

  // ── Examiner questions (parallel to the metronome) ──
  const clearQTimer = () => {
    if (qTimerRef.current !== null) {
      clearTimeout(qTimerRef.current);
      qTimerRef.current = null;
    }
  };
  const stopCountdown = () => {
    if (qCountdownRef.current !== null) {
      clearInterval(qCountdownRef.current);
      qCountdownRef.current = null;
    }
  };
  const startCountdown = (sec: number) => {
    answerEndRef.current = Date.now() + sec * 1000;
    setAnswerLeft(sec);
    stopCountdown();
    qCountdownRef.current = window.setInterval(() => {
      setAnswerLeft(Math.max(0, Math.ceil((answerEndRef.current - Date.now()) / 1000)));
    }, 250);
  };
  const stopQuestions = () => {
    clearQTimer();
    stopCountdown();
    speechRef.current.cancel();
    qLoadRef.current = false;
    setQStatus('idle');
    setCurrentQ(null);
  };

  /** Self-grade the examiner question just revealed (✓ / ✗ or Y / N). */
  const gradeQuestion = (ok: boolean) => {
    const last = qLogRef.current[qLogRef.current.length - 1];
    if (!last) return;
    last.verdict = ok;
    setQVerdict(ok);
  };

  const askNext = () => {
    if (phaseRef.current !== 'running' || !settingsRef.current.questionsEnabled) return;
    const q = pickQuestion(settingsRef.current);
    if (!q) {
      // Nothing enabled right now — check again shortly.
      qTimerRef.current = window.setTimeout(() => askNextRef.current(), 1500);
      return;
    }
    setCurrentQ(q);
    setQVerdict(null);
    qLogRef.current.push({ category: q.category, verdict: null });
    qLoadRef.current = true;
    setQStatus('asking');
    speechRef.current.speakParts(q.prompt, () => onPromptEndRef.current(q));
  };
  const onPromptEnd = (q: Question) => {
    if (phaseRef.current !== 'running') return;
    setQStatus('answering');
    startCountdown(q.answerSec);
    qTimerRef.current = window.setTimeout(() => revealRef.current(q), q.answerSec * 1000);
  };
  const reveal = (q: Question) => {
    if (phaseRef.current !== 'running') return;
    stopCountdown();
    qLoadRef.current = false;
    setQStatus('revealing');
    speechRef.current.speakParts(q.answer, () => {
      if (phaseRef.current !== 'running') return;
      setQStatus('gap');
      qTimerRef.current = window.setTimeout(() => askNextRef.current(), settingsRef.current.questionGapSec * 1000);
    });
  };
  askNextRef.current = askNext;
  onPromptEndRef.current = onPromptEnd;
  revealRef.current = reveal;

  const start = () => {
    audioRef.current.resume(); // unlock audio on the Start gesture (iOS)
    const g = buildPage(1);
    setSession({ green: 0, red: 0, pages: 1 });
    pageErrorsRef.current = 0;
    setSwapFlash(false);
    setFlash(null);
    resetTimer();
    tapLogRef.current = [];
    qLogRef.current = [];
    qLoadRef.current = false;
    setQVerdict(null);
    openWindow(false);
    commit(g);
    setPhase('running');
    armBeat(LEAD_IN_MS);
    // Kick off the examiner layer if enabled.
    stopQuestions();
    if (settings.questionsEnabled) {
      speechRef.current.prime(); // unlock TTS on this gesture
      qTimerRef.current = window.setTimeout(() => askNextRef.current(), QUESTION_START_MS);
    }
  };

  const stop = () => {
    clearTimers();
    stopQuestions();
    openWindow(false);
    setReport(summarize(tapLogRef.current, qLogRef.current));
    setPhase('stopped');
  };

  // Y / N (or Enter / Backspace) self-grade the revealed examiner answer.
  const canGrade =
    phase === 'running' && settings.questionsEnabled && (qStatus === 'revealing' || qStatus === 'gap') && !!currentQ;
  useEffect(() => {
    if (!canGrade) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'y' || k === 'enter') gradeQuestion(true);
      else if (k === 'n' || k === 'backspace') gradeQuestion(false);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Cleanup on unmount.
  useEffect(() => {
    const audio = audioRef.current;
    const speech = speechRef.current;
    return () => {
      if (beatRef.current !== null) clearTimeout(beatRef.current);
      if (deadlineRef.current !== null) clearTimeout(deadlineRef.current);
      if (flashTimerRef.current !== null) clearTimeout(flashTimerRef.current);
      if (swapTimerRef.current !== null) clearTimeout(swapTimerRef.current);
      if (qTimerRef.current !== null) clearTimeout(qTimerRef.current);
      if (qCountdownRef.current !== null) clearInterval(qCountdownRef.current);
      speech.cancel();
      audio.close();
    };
  }, []);

  const handleHome = () => {
    clearTimers();
    stopQuestions();
    onHome?.();
  };

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const red = score.total - score.correct;

  const inPlay = phase === 'running';

  return (
    <div className="h-[100dvh] flex flex-col bg-instrument overflow-hidden">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}

      {/* Header */}
      <header className="shrink-0 border-b border-border bg-bg">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          <button
            onClick={handleHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="font-mono text-xs first-letter:uppercase text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">เดินจุด · Dot Walking</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
            </div>
          </button>

          <div className="ml-auto flex items-center gap-3 md:gap-4 font-mono text-xs">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="inline-flex items-center gap-1 text-correct tabular-nums">
                <span className="w-2 h-2 rounded-full bg-correct" />
                {score.correct}
              </span>
              <span className="text-text-dim/40">·</span>
              <span className="inline-flex items-center gap-1 text-wrong tabular-nums">
                <span className="w-2 h-2 rounded-full bg-wrong" />
                {red}
              </span>
              <span className="text-text-dim/40">·</span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
                  setScore({ correct: 0, total: 0 });
                }}
                disabled={score.total === 0}
                aria-label="Reset score"
                title="Reset score"
                className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded text-text-dim/70 hover:text-wrong hover:bg-wrong/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                </svg>
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-text-dim/70">T</span>
              <span className="text-text tabular-nums">{formatDuration(elapsed)}</span>
            </div>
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

      {phase === 'idle' && (
        <SetupPanel
          settings={settings}
          setSettings={setSettings}
          onStart={start}
          speechSupported={speechRef.current.supported}
        />
      )}

      {phase === 'stopped' && (
        <SummaryPanel
          session={session}
          report={report}
          questionsOn={settings.questionsEnabled}
          elapsed={elapsed}
          onStart={start}
          onHome={handleHome}
        />
      )}

      {inPlay && game && (
        <>
          {/* Turn / control strip */}
          <div className="shrink-0 border-b border-border bg-bg/60">
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <div className="font-mono text-[11px] first-letter:uppercase text-text-dim">
                Page <span className="text-text">#{game.pageCount}</span>
              </div>
              {swapFlash && (
                <span className="font-mono text-[11px] first-letter:uppercase px-2 py-1 rounded-md bg-accent-warm/20 text-accent-warm">
                  <Icon name="swap" className="mr-1.5" />
                  สลับฝั่ง
                </span>
              )}
              <div
                className={clsx(
                  'font-mono text-xs first-letter:uppercase px-3 py-1 rounded-md transition-colors',
                  armed ? 'bg-accent/15 text-accent' : 'bg-bg-card text-text-dim',
                )}
                aria-live="polite"
              >
                {!armed ? 'รอเสียงเคาะ…' : 'แตะ'}
              </div>

              {settings.questionsEnabled && qStatus !== 'idle' && (
                // Mobile: own full-width row under the controls; desktop: inline.
                <div
                  className="order-last w-full md:order-none md:w-auto flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs px-2.5 py-1 rounded-md bg-accent-warm/10 text-accent-warm"
                  aria-live="polite"
                >
                  <Icon name="headphones" />
                  {qStatus === 'asking' && <span>ฟังคำถาม…</span>}
                  {qStatus === 'answering' && <span className="tabular-nums">ตอบใน {answerLeft}s</span>}
                  {(qStatus === 'revealing' || qStatus === 'gap') && currentQ && (
                    <span className="text-text">
                      เฉลย: <strong>{currentQ.answerText}</strong>
                    </span>
                  )}
                  {currentQ && (qStatus === 'asking' || qStatus === 'answering') && (
                    <span className="opacity-60">· {currentQ.label}</span>
                  )}
                  {canGrade && (
                    <span className="ml-auto inline-flex items-center gap-1">
                      {qVerdict === null ? (
                        <>
                          <button
                            onClick={() => gradeQuestion(true)}
                            className="rounded border border-correct/50 px-2 py-0.5 text-correct hover:bg-correct/10 transition"
                            aria-label="ตอบถูก (Y)"
                            title="ตอบถูก (Y)"
                          >
                            ✓ <span className="hidden sm:inline opacity-60">Y</span>
                          </button>
                          <button
                            onClick={() => gradeQuestion(false)}
                            className="rounded border border-wrong/50 px-2 py-0.5 text-wrong hover:bg-wrong/10 transition"
                            aria-label="ตอบผิด (N)"
                            title="ตอบผิด (N)"
                          >
                            ✗ <span className="hidden sm:inline opacity-60">N</span>
                          </button>
                        </>
                      ) : (
                        <span className={qVerdict ? 'text-correct' : 'text-wrong'}>
                          {qVerdict ? '✓ บันทึกว่าถูก' : '✗ บันทึกว่าผิด'}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              )}

              <div className="ml-auto flex items-center gap-3 font-mono text-xs">
                <span className="text-correct tabular-nums">{session.green}</span>
                <span className="text-text-dim/40">/</span>
                <span className="text-wrong tabular-nums">{session.red}</span>
                <button
                  onClick={() => setSettings({ ...settings, muted: !settings.muted })}
                  aria-label={settings.muted ? 'Unmute' : 'Mute'}
                  className="px-2 py-1 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition"
                >
                  {settings.muted ? <Icon name="volume-off" /> : <Icon name="volume-on" />}
                </button>
                <button
                  onClick={stop}
                  className="px-3 py-1 rounded-md border border-wrong/40 text-wrong hover:bg-wrong/10 transition first-letter:uppercase"
                >
                  Stop
                </button>
              </div>
            </div>
          </div>

          {/* Two columns — left dashed, right solid */}
          <div className="flex-1 min-h-0 max-w-7xl w-full mx-auto px-3 md:px-8 py-3 flex gap-3 md:gap-6">
            <DotColumn
              side="left"
              label="ซ้าย · Left"
              dashed
              circles={game.page.left}
              flash={flash?.side === 'left' ? { order: flash.order, kind: flash.kind } : null}
              onTap={handleTap}
              onTapEmpty={handleTapEmpty}
            />
            <DotColumn
              side="right"
              label="ขวา · Right"
              dashed={false}
              circles={game.page.right}
              flash={flash?.side === 'right' ? { order: flash.order, kind: flash.kind } : null}
              onTap={handleTap}
              onTapEmpty={handleTapEmpty}
            />
          </div>
        </>
      )}
    </div>
  );
}

// ─── Setup panel ──────────────────────────────────────────────────────────────

function SetupPanel({
  settings,
  setSettings,
  onStart,
  speechSupported,
}: {
  settings: Settings;
  setSettings: (v: Settings | ((p: Settings) => Settings)) => void;
  onStart: () => void;
  speechSupported: boolean;
}) {
  const [countDraft, setCountDraft] = useState(String(settings.circlesPerSide));

  const cfgOf = (c: QCategory): QuestionConfig => settings.questions[c] ?? DEFAULT_QUESTIONS[c];
  const setCat = (c: QCategory, patch: Partial<QuestionConfig>) =>
    setSettings({ ...settings, questions: { ...settings.questions, [c]: { ...cfgOf(c), ...patch } } });

  const applyCount = (raw: string) => {
    const n = clampCircleCount(parseInt(raw, 10) || settings.circlesPerSide);
    setCountDraft(String(n));
    setSettings({ ...settings, circlesPerSide: n });
  };

  const modes: { id: IntervalMode; label: string }[] = [
    { id: 'fixed', label: 'คงที่' },
    { id: 'random', label: 'สุ่ม' },
    { id: 'mixed', label: 'คงที่+สุ่ม' },
  ];

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-lg mx-auto px-4 py-8 md:py-12 space-y-6">
        <div className="text-center">
          <h1 className="font-display text-2xl md:text-3xl font-medium text-text mb-2">เดินจุด</h1>
          <p className="text-text-dim text-sm">
            ฝึก multitask สองมือ — รอเสียงเคาะแล้วแตะจุดตามลำดับให้ทัน เริ่มขวาก่อนแล้วสลับซ้าย
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-5">
          {/* Circles per side */}
          <div>
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70 mb-2">วงกลมต่อฝั่ง</div>
            <div className="inline-flex items-center gap-1 rounded-xl border border-border bg-bg p-1">
              {CIRCLE_COUNTS.map((n) => (
                <button
                  key={n}
                  onClick={() => {
                    setCountDraft(String(n));
                    setSettings({ ...settings, circlesPerSide: n });
                  }}
                  className={clsx(
                    'rounded-lg px-3 py-1 font-mono text-xs transition',
                    n === settings.circlesPerSide
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {n}
                </button>
              ))}
              <input
                type="number"
                min={MIN_CIRCLES}
                max={MAX_CIRCLES}
                value={countDraft}
                onChange={(e) => setCountDraft(e.target.value)}
                onBlur={(e) => applyCount(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') applyCount((e.target as HTMLInputElement).value);
                }}
                className="w-[4ch] rounded-lg bg-transparent px-1 py-1 font-mono text-xs text-text-dim text-center outline-none hover:bg-bg-card-hover focus:bg-bg-card-hover focus:text-text transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                aria-label="Custom circle count"
              />
            </div>
          </div>

          {/* Tempo mode */}
          <div>
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70 mb-2">จังหวะเสียงเคาะ</div>
            <div className="inline-flex items-center gap-1 rounded-xl border border-border bg-bg p-1">
              {modes.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSettings({ ...settings, intervalMode: m.id })}
                  className={clsx(
                    'rounded-lg px-3 py-1 font-mono text-xs transition',
                    m.id === settings.intervalMode
                      ? 'bg-accent text-bg'
                      : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Knock interval per mode */}
          <div className="space-y-3">
            {settings.intervalMode === 'fixed' && (
              <SecondsField
                label="เคาะทุก ๆ (วินาที)"
                ms={settings.intervalMs}
                onChange={(ms) => setSettings({ ...settings, intervalMs: ms })}
              />
            )}
            {settings.intervalMode === 'random' && (
              <div className="flex gap-3">
                <SecondsField
                  label="เคาะถี่สุด (วิ)"
                  ms={settings.intervalMinMs}
                  onChange={(ms) => setSettings({ ...settings, intervalMinMs: ms })}
                />
                <SecondsField
                  label="เคาะห่างสุด (วิ)"
                  ms={settings.intervalMaxMs}
                  onChange={(ms) => setSettings({ ...settings, intervalMaxMs: ms })}
                />
              </div>
            )}
            {settings.intervalMode === 'mixed' && (
              <div className="flex gap-3">
                <SecondsField
                  label="ฐาน (วิ)"
                  ms={settings.intervalMs}
                  onChange={(ms) => setSettings({ ...settings, intervalMs: ms })}
                />
                <SecondsField
                  label="สุ่มเพิ่ม สูงสุด (วิ)"
                  ms={settings.jitterMs}
                  onChange={(ms) => setSettings({ ...settings, jitterMs: ms })}
                />
              </div>
            )}
            <SecondsField
              label="กดภายในหลังเคาะ (วิ) — เกินขึ้นแดง"
              ms={settings.responseMs}
              onChange={(ms) => setSettings({ ...settings, responseMs: ms })}
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-col gap-3 pt-1">
            <Toggle
              label="สุ่มสลับฝั่งเริ่มเมื่อขึ้นหน้าใหม่ (ไขว่ซ้าย-ขวา)"
              checked={settings.swapSides}
              onChange={(v) => setSettings({ ...settings, swapSides: v })}
            />
            <Toggle
              label="เปิดเสียง"
              checked={!settings.muted}
              onChange={(v) => setSettings({ ...settings, muted: !v })}
            />
          </div>
        </div>

        {/* Examiner questions */}
        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
          <Toggle
            label="กรรมการถามคำถามระหว่างเดินจุด (ออกเสียง)"
            checked={settings.questionsEnabled}
            onChange={(v) => setSettings({ ...settings, questionsEnabled: v })}
          />
          {!speechSupported && (
            <div className="rounded-lg border border-wrong/40 bg-wrong/5 p-2.5 font-mono text-[11px] text-wrong">
              เครื่องนี้ไม่รองรับการอ่านออกเสียง (TTS) — ฟีเจอร์นี้จะไม่มีเสียง
            </div>
          )}
          {settings.questionsEnabled && (
            <div className="space-y-4">
              <div>
                <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70 mb-2">
                  ภาษา (คำถามเลข/เวลา)
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-border bg-bg p-1">
                  {(['th', 'en'] as const).map((l) => (
                    <button
                      key={l}
                      onClick={() => setSettings({ ...settings, mathLang: l })}
                      className={clsx(
                        'rounded-lg px-3 py-1 font-mono text-xs transition',
                        settings.mathLang === l
                          ? 'bg-accent text-bg'
                          : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                      )}
                    >
                      {l === 'th' ? 'ไทย' : 'อังกฤษ'}
                    </button>
                  ))}
                </div>
                <p className="mt-1 font-mono text-[11px] text-text-dim/50">
                  ใช้กับเลข เวลา และทวนตัวเลข · คำอังกฤษ (ทวนคำ/สะกด) เป็นภาษาอังกฤษเสมอ
                </p>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between font-mono text-[11px] first-letter:uppercase text-text-dim/70">
                  <span>ความเร็วเสียงพูด</span>
                  <span className="text-accent tabular-nums">{settings.speechRate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1.5}
                  step={0.1}
                  value={settings.speechRate}
                  onChange={(e) => setSettings({ ...settings, speechRate: parseFloat(e.target.value) })}
                  className="w-full accent-[var(--accent)]"
                  aria-label="ความเร็วเสียงพูด"
                />
                <div className="flex justify-between font-mono text-[11px] text-text-dim/50">
                  <span>ช้า</span>
                  <span>ปกติ</span>
                  <span>เร็ว</span>
                </div>
              </div>

              <SecondsField
                label="เว้นช่วงหลังเฉลย (วิ)"
                ms={settings.questionGapSec * 1000}
                onChange={(ms) => setSettings({ ...settings, questionGapSec: Math.max(0, Math.round(ms / 1000)) })}
              />

              <div className="space-y-2.5">
                <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">
                  หมวดคำถาม + เวลาให้ตอบ (วินาที)
                </div>
                {SETTINGS_CATEGORIES.map((c) => (
                  <div key={c}>
                    <div className="flex items-center justify-between gap-3">
                      <Toggle
                        label={labelOf(c)}
                        checked={cfgOf(c).enabled}
                        onChange={(v) => setCat(c, { enabled: v })}
                      />
                      <label className="flex shrink-0 items-center gap-1 font-mono text-[11px] text-text-dim/70">
                        ตอบใน
                        <input
                          type="number"
                          min={2}
                          max={30}
                          value={cfgOf(c).answerSec}
                          onChange={(e) =>
                            setCat(c, {
                              answerSec: Math.max(2, Math.min(30, parseInt(e.target.value, 10) || cfgOf(c).answerSec)),
                            })
                          }
                          className="w-[3.5ch] rounded bg-bg border border-border px-1 py-0.5 text-center text-text outline-none focus:border-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          aria-label={`เวลาให้ตอบ ${labelOf(c)}`}
                        />
                        วิ
                      </label>
                    </div>
                    {c === 'multiply' && settings.questions[c].enabled && (
                      <div className="mt-2 ml-6">
                        <Toggle
                          label="โหมดยาก: 2 หลัก × 2 หลัก (ปกติ 11–19 × 2–9)"
                          checked={!!settings.multiplyHard}
                          onChange={(v) => setSettings({ ...settings, multiplyHard: v })}
                        />
                      </div>
                    )}
                    {c === 'numreadback' && settings.questions[c].enabled && (
                      <div className="mt-2 ml-6 flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-1.5 font-mono text-[11px] text-text-dim/70">
                          หลัก
                          <input
                            type="number"
                            min={3}
                            max={8}
                            value={settings.numReadbackDigits}
                            onChange={(e) =>
                              setSettings((s) => ({
                                ...s,
                                numReadbackDigits: Math.max(3, Math.min(8, parseInt(e.target.value, 10) || s.numReadbackDigits)),
                              }))
                            }
                            className="w-[3.5ch] rounded bg-bg border border-border px-1 py-0.5 text-center text-text outline-none focus:border-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            aria-label="จำนวนหลัก"
                          />
                        </label>
                        <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg p-0.5">
                          {(['forward', 'backward', 'random'] as const).map((d) => (
                            <button
                              key={d}
                              onClick={() => setSettings((s) => ({ ...s, numReadbackDirection: d }))}
                              className={clsx(
                                'rounded px-2 py-0.5 font-mono text-[11px] transition',
                                settings.numReadbackDirection === d
                                  ? 'bg-accent text-bg'
                                  : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                              )}
                            >
                              {d === 'forward' ? 'ตาม' : d === 'backward' ? 'ย้อน' : 'สุ่ม'}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <WordListEditor
                title="คำสำหรับ “ทวนชุดคำ”"
                words={settings.recallWords}
                defaults={RECALL_WORDS}
                onChange={(w) => setSettings({ ...settings, recallWords: w })}
              />
              <WordListEditor
                title="คำสำหรับ “สะกดย้อนหลัง”"
                words={settings.spellWords}
                defaults={SPELL_WORDS}
                onChange={(w) => setSettings({ ...settings, spellWords: w })}
              />
            </div>
          )}
        </div>

        <button
          onClick={onStart}
          className="w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm first-letter:uppercase transition"
        >
          เริ่ม
        </button>
      </div>
    </div>
  );
}

function SecondsField({
  label,
  ms,
  onChange,
}: {
  label: string;
  ms: number;
  onChange: (ms: number) => void;
}) {
  const [draft, setDraft] = useState((ms / 1000).toFixed(1));
  useEffect(() => {
    setDraft((ms / 1000).toFixed(1));
  }, [ms]);
  const apply = (raw: string) => {
    const sec = Math.max(0, Math.min(10, parseFloat(raw) || 0));
    onChange(Math.round(sec * 1000));
  };
  return (
    <label className="flex-1 block">
      <span className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">{label}</span>
      <input
        type="number"
        min={0}
        max={10}
        step={0.1}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => apply(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') apply((e.target as HTMLInputElement).value);
        }}
        className="mt-1 w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-sm text-text outline-none focus:border-accent transition [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      role="switch"
      aria-checked={checked}
      className="inline-flex items-center gap-2 font-mono text-xs text-text-dim hover:text-text transition text-left"
    >
      <span
        className={clsx(
          'shrink-0 w-9 h-5 rounded-full p-0.5 transition-colors',
          checked ? 'bg-accent' : 'bg-border-strong',
        )}
      >
        <span
          className={clsx(
            'block w-4 h-4 rounded-full bg-bg transition-transform',
            checked ? 'translate-x-4' : 'translate-x-0',
          )}
        />
      </span>
      {label}
    </button>
  );
}

function WordListEditor({
  title,
  words,
  defaults,
  onChange,
}: {
  title: string;
  words: string[];
  defaults: string[];
  onChange: (w: string[]) => void;
}) {
  const [draft, setDraft] = useState(words.join(', '));
  useEffect(() => {
    setDraft(words.join(', '));
  }, [words]);
  const apply = (raw: string) => {
    const parsed = Array.from(new Set(raw.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean)));
    onChange(parsed);
  };
  return (
    <details className="rounded-lg border border-border bg-bg/50">
      <summary className="cursor-pointer select-none px-3 py-2 font-mono text-[11px] text-text-dim hover:text-text">
        {title} · <span className="text-accent">{words.length}</span> คำ — ดู/แก้ไข
      </summary>
      <div className="px-3 pb-3 space-y-2">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => apply(e.target.value)}
          rows={5}
          spellCheck={false}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs text-text outline-none focus:border-accent resize-y"
          aria-label={title}
        />
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-text-dim/60">
          <span>คั่นด้วยลูกน้ำ ( , ) หรือขึ้นบรรทัดใหม่</span>
          <span className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => apply(draft)}
              className="rounded border border-accent/40 text-accent px-2 py-0.5 hover:bg-accent/10 transition"
            >
              บันทึก
            </button>
            <button
              type="button"
              onClick={() => {
                setDraft(defaults.join(', '));
                onChange([...defaults]);
              }}
              className="rounded border border-border px-2 py-0.5 hover:text-text transition"
            >
              คืนค่าเริ่มต้น
            </button>
          </span>
        </div>
      </div>
    </details>
  );
}

export default DotWalkingTest;
