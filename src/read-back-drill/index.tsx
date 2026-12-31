import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { BackBrand } from '@/shared/layout';
import clsx from 'clsx';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { Icon } from '@/shared/Icon';
import { createSpeech } from '@/dot-walking-test/speech';
import { RECALL_WORDS } from '@/dot-walking-test/questions/wordlists';
import {
  DEFAULT_SETTINGS,
  NUMBER_LIMITS,
  NUMBER_ORDERS,
  ORDER_LABELS,
  WORD_LIMITS,
  WORD_ORDERS,
  instructionText,
  itemSpeech,
  makeRound,
  normalizeRange,
  wordPool,
} from './generate';
import { explainGrade, gradeText, normalize } from './grade';
import { createRecognizer } from './recognition';
import { levelFor, updateLevels, type Levels } from './staircase';
import { HowToPlay } from './HowToPlay';
import type {
  AlignOp,
  AnswerMode,
  DrillKind,
  Grade,
  Mark,
  KindSetting,
  Order,
  Present,
  Round,
  RoundResult,
  Settings,
  StatsMap,
} from './types';

import { ResultHeader } from '@/shared/ResultMascot';
import { useTestScore } from '@/shared/progress';
type Phase = 'setup' | 'presenting' | 'answering' | 'revealed' | 'summary';

type Props = { onHome?: () => void };

type Pending = { given: string[]; raw: string; auto: Grade | null };

const statKey = (r: Round) => `${r.kind}|${r.order}|${r.items.length}`;

/** Settings schema version. v2: adaptive staircase is on by default. */
const SETTINGS_VERSION = 2;

function mergeSettings(raw: Partial<Settings> | null | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  // One-time migration: older saves stored adaptive:false (the old default) → switch it on once.
  if ((raw?.settingsVersion ?? 1) < SETTINGS_VERSION) s.adaptive = true;
  return {
    ...s,
    settingsVersion: SETTINGS_VERSION,
    wordRange: normalizeRange(s.wordRange, WORD_LIMITS),
    numberRange: normalizeRange(s.numberRange, NUMBER_LIMITS),
    wordOrders: { ...DEFAULT_SETTINGS.wordOrders, ...(raw?.wordOrders ?? {}) },
    numberOrders: { ...DEFAULT_SETTINGS.numberOrders, ...(raw?.numberOrders ?? {}) },
    words: Array.isArray(s.words) ? s.words : [],
  };
}

function useLazyRef<T>(init: () => T): { current: T } {
  const ref = useRef<T | null>(null);
  if (ref.current === null) ref.current = init();
  return ref as { current: T };
}

const wait = (ms: number) => new Promise<void>((res) => window.setTimeout(res, ms));

export function ReadBackDrill({ onHome }: Props = {}) {
  const [rawSettings, setRawSettings] = useLocalStorage<Settings>('readBack:settings', DEFAULT_SETTINGS);
  const settings = mergeSettings(rawSettings);
  const setSettings = useCallback(
    (patch: Partial<Settings>) => setRawSettings((prev) => ({ ...mergeSettings(prev), ...patch })),
    [setRawSettings],
  );
  // Cumulative score, shared with the home page (key 'readBack:score').
  const [score, reportScore, resetScore] = useTestScore('read-back');
  const [stats, setStats] = useLocalStorage<StatsMap>('readBack:stats', {});

  const [phase, setPhase] = useState<Phase>('setup');
  const [round, setRound] = useState<Round | null>(null);
  const [roundNo, setRoundNo] = useState(0);
  const [results, setResults] = useState<RoundResult[]>([]);
  const [levels, setLevels] = useState<Levels>({});
  const [showHelp, setShowHelp] = useState(false);
  /** Audio-only was asked for but nothing can be heard (muted / no TTS) → items are shown instead. */
  const [visualFallback, setVisualFallback] = useState(false);

  // Presentation display
  const [shownItem, setShownItem] = useState<string | null>(null);
  const [shownInstr, setShownInstr] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);

  // Answering
  const [typed, setTyped] = useState('');
  const [transcript, setTranscript] = useState('');
  const [listening, setListening] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);

  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const runIdRef = useRef(0);
  const speechRef = useLazyRef(() =>
    createSpeech(() => settingsRef.current.muted, () => settingsRef.current.speechRate),
  );
  const recRef = useLazyRef(createRecognizer);
  const typedRef = useRef('');
  typedRef.current = typed;
  const transcriptRef = useRef('');
  transcriptRef.current = transcript;
  const timerRef = useRef<number | null>(null);
  const autoStopRef = useRef<number | null>(null);
  const roundRef = useRef<Round | null>(null);
  const phaseRef = useRef<Phase>('setup');
  phaseRef.current = phase;
  roundRef.current = round;

  const clearTimers = () => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current);
    if (autoStopRef.current !== null) window.clearTimeout(autoStopRef.current);
    timerRef.current = null;
    autoStopRef.current = null;
  };

  const haltAll = useCallback(() => {
    runIdRef.current++;
    clearTimers();
    speechRef.current.cancel();
    recRef.current.abort();
    setListening(false);
    setSpeaking(false);
  }, []);

  useEffect(() => () => haltAll(), [haltAll]);

  const speak = (text: string, lang: 'th' | 'en') =>
    new Promise<void>((res) => speechRef.current.speakParts([{ text, lang }], () => res()));

  // ── Answer finalisation ────────────────────────────────────────────────────
  const finishAnswer = useCallback((raw: string, source: 'type' | 'speak') => {
    const r = roundRef.current;
    if (!r || phaseRef.current !== 'answering') return;
    clearTimers();
    recRef.current.abort();
    setListening(false);
    const s = settingsRef.current;
    const trimmed = raw.trim();
    if (source === 'speak' && !trimmed) {
      // Nothing heard → self-grade.
      setPending({ given: [], raw: '', auto: null });
    } else {
      const vocab = r.kind === 'words' ? [...wordPool(s), ...RECALL_WORDS] : [];
      const { given, grade } = gradeText(r.expected, trimmed, r.kind, s.numberLang, vocab);
      setPending({ given, raw: trimmed, auto: grade });
    }
    setPhase('revealed');
  }, []);

  const startListening = useCallback(() => {
    const r = roundRef.current;
    if (!r) return;
    const s = settingsRef.current;
    setRecError(null);
    setTranscript('');
    if (!recRef.current.supported) {
      setRecError('unsupported');
      return;
    }
    const lang = r.kind === 'numbers' && s.numberLang === 'th' ? 'th-TH' : 'en-US';
    setListening(true);
    recRef.current.start(lang, {
      onText: (t) => {
        setTranscript(t);
        // Once enough tokens are heard, stop shortly after (lets the last word finalise).
        if (autoStopRef.current !== null) window.clearTimeout(autoStopRef.current);
        if (normalize(t, r.kind, s.numberLang).length >= r.expected.length) {
          autoStopRef.current = window.setTimeout(() => recRef.current.stop(), 900);
        }
      },
      onEnd: (finalText) => {
        setListening(false);
        if (phaseRef.current !== 'answering') return;
        if (finalText.trim()) finishAnswer(finalText, 'speak');
      },
      onError: (code) => {
        if (code !== 'no-speech' && code !== 'aborted') setRecError(code);
      },
    });
  }, [finishAnswer]);

  const beginAnswering = useCallback(() => {
    const s = settingsRef.current;
    setPhase('answering');
    phaseRef.current = 'answering';
    setTyped('');
    setTranscript('');
    setRecError(null);
    if (s.answerSec > 0) {
      const deadline = Date.now() + s.answerSec * 1000;
      setTimeLeft(s.answerSec);
      timerRef.current = window.setInterval(() => {
        const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
        setTimeLeft(left);
        if (left <= 0) {
          if (timerRef.current !== null) window.clearInterval(timerRef.current);
          timerRef.current = null;
          if (settingsRef.current.answerMode === 'speak') finishAnswer(transcriptRef.current, 'speak');
          else finishAnswer(typedRef.current, 'type');
        }
      }, 200);
    } else {
      setTimeLeft(null);
    }
    if (s.answerMode === 'speak') startListening();
  }, [startListening, finishAnswer]);

  // ── Presentation sequencer ─────────────────────────────────────────────────
  const present = useCallback(
    async (r: Round, opts: { withInstruction: boolean; thenAnswer: boolean }) => {
      const id = ++runIdRef.current;
      const alive = () => runIdRef.current === id;
      const s = settingsRef.current;
      const wantAudio = s.present !== 'visual';
      // Audio is only real if speech can be heard right now. Muted or no TTS in
      // audio-only mode would leave a blank screen → show the items instead.
      const canHear = () => speechRef.current.audible();
      const fallback = s.present === 'audio' && !canHear();
      setVisualFallback(fallback);
      const audio = wantAudio && !fallback;
      const visual = s.present !== 'audio' || fallback;
      const instr = instructionText(r.order, r.kind, s.numberLang);
      const instrLang = s.numberLang;

      const doInstruction = async () => {
        setShownInstr(instr);
        if (audio) await speak(instr, instrLang);
        else await wait(1500);
        if (!alive()) return;
        await wait(500);
      };

      setShownItem(null);
      setShownInstr(null);
      setSpeaking(true);
      await wait(400);
      if (!alive()) return;
      if (opts.withInstruction && s.instructionTiming === 'before') {
        await doInstruction();
        if (!alive()) return;
        setShownInstr(null);
      }
      for (const item of r.items) {
        if (!alive()) return;
        // Muted mid-presentation in audio-only mode → switch to showing the items.
        const showNow = visual || !canHear();
        if (showNow && !visual) setVisualFallback(true);
        if (showNow) setShownItem(item);
        else setShownItem('•');
        if (audio && canHear()) {
          const part = itemSpeech(item, r.kind, s.numberLang);
          await speak(part.text, part.lang);
          if (!alive()) return;
          if (showNow) await wait(Math.max(0, s.itemShowMs - 500));
        } else {
          await wait(s.itemShowMs);
        }
        if (!alive()) return;
        setShownItem(null);
        await wait(s.itemGapMs);
      }
      if (!alive()) return;
      if (opts.withInstruction && s.instructionTiming === 'after') {
        await doInstruction();
        if (!alive()) return;
      }
      setSpeaking(false);
      setShownItem(null);
      if (opts.thenAnswer) beginAnswering();
    },
    [beginAnswering],
  );

  const nextRound = useCallback(
    (lv: Levels, done = 0) => {
      const s = settingsRef.current;
      const r = makeRound(s, lv, Math.random, done);
      setRound(r);
      roundRef.current = r;
      setPending(null);
      setRoundNo((n) => n + 1);
      setPhase('presenting');
      phaseRef.current = 'presenting';
      void present(r, { withInstruction: true, thenAnswer: true });
    },
    [present],
  );

  /** When the current session started (ms), for the round's time. */
  const sessionT0 = useRef(0);

  /** A finished (or stopped) session goes into the statistics as one round. */
  const finishSession = (all: RoundResult[]) => {
    if (!all.length) return;
    const right = all.filter((x) => x.correct).length;
    reportScore(right, all.length, {
      round: {
        right,
        wrong: all.length - right,
        total: all.length,
        elapsedSec: sessionT0.current ? (Date.now() - sessionT0.current) / 1000 : undefined,
        level: settings.ladder ? 'ladder' : settings.adaptive ? 'adaptive' : undefined,
      },
    });
  };

  const start = () => {
    haltAll();
    sessionT0.current = Date.now();
    speechRef.current.prime();
    // Fresh staircases each session: every (kind, order) starts at its start level.
    const lv: Levels = {};
    setLevels(lv);
    setResults([]);
    setRoundNo(0);
    nextRound(lv, 0);
  };

  /** Record the verdict for the current round, then advance. */
  const commit = (correct: boolean) => {
    const r = round;
    if (!r || !pending) return;
    const res: RoundResult = { round: r, given: pending.given, raw: pending.raw, auto: pending.auto, correct };
    const all = [...results, res];
    setResults(all);
    setStats((p) => {
      const k = statKey(r);
      const cur = p[k] ?? { correct: 0, total: 0 };
      return { ...p, [k]: { correct: cur.correct + (correct ? 1 : 0), total: cur.total + 1 } };
    });

    let lv = levels;
    if (settings.adaptive) {
      // 2 correct in a row → +1, one error → −1, tracked per (kind, order).
      const range = r.kind === 'words' ? settings.wordRange : settings.numberRange;
      lv = updateLevels(lv, r.kind, r.order, correct, range);
      setLevels(lv);
    }

    if (settings.rounds > 0 && all.length >= settings.rounds) {
      haltAll();
      setPhase('summary');
      finishSession(all);
      return;
    }
    nextRound(lv, all.length);
  };

  const stop = () => {
    haltAll();
    setPhase(results.length > 0 ? 'summary' : 'setup');
    finishSession(results);
  };

  const handleHome = () => {
    haltAll();
    onHome?.();
  };

  /** Speak the original sequence again on the reveal screen (audio only). */
  const replay = async () => {
    if (!round) return;
    const id = ++runIdRef.current;
    const s = settingsRef.current;
    setSpeaking(true);
    for (const item of round.items) {
      if (runIdRef.current !== id) return;
      const part = itemSpeech(item, round.kind, s.numberLang);
      await speak(part.text, part.lang);
      await wait(s.itemGapMs);
    }
    if (runIdRef.current === id) setSpeaking(false);
  };

  // Enter = accept auto verdict on the reveal screen.
  useEffect(() => {
    if (phase !== 'revealed') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && pending?.auto) {
        e.preventDefault();
        commit(pending.auto.correct);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  const inPlay = phase === 'presenting' || phase === 'answering' || phase === 'revealed';
  const sessionCorrect = results.filter((r) => r.correct).length;

  return (
    <div className="h-[100dvh] flex flex-col bg-instrument overflow-hidden">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      {/* Header */}
      <header className="shrink-0 border-b border-border bg-bg">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 flex items-center gap-4">
          <BackBrand onHome={handleHome} title="ทวนคำ/ตัวเลข · Read Back" />

          <div className="ml-auto flex items-center gap-2 sm:gap-3 font-mono text-xs">
            <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
              <span className="text-correct tabular-nums">{score.correct}</span>
              <span className="text-text-dim/40">/</span>
              <span className="text-text tabular-nums">{score.total}</span>
              <span className="text-text-dim/40">·</span>
              <span className="text-accent tabular-nums">{accuracy}%</span>
              <button
                onClick={() => {
                  if (score.total === 0) return;
                  if (!window.confirm('Reset score to 0/0?')) return;
                  resetScore();
                }}
                disabled={score.total === 0}
                aria-label="Reset score"
                title="Reset score"
                className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded text-text-dim/70 hover:text-wrong hover:bg-wrong/10 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <Icon name="replay" size={14} />
              </button>
            </div>
            <button
              onClick={() => setSettings({ muted: !settings.muted })}
              aria-label={settings.muted ? 'Unmute' : 'Mute'}
              className="px-2 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition"
            >
              {settings.muted ? <Icon name="volume-off" /> : <Icon name="volume-on" />}
            </button>
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text transition text-[11px]"
            >
              ?
            </button>
            {inPlay && (
              <button
                onClick={stop}
                className="px-3 py-1.5 rounded-md border border-wrong/40 text-wrong hover:bg-wrong/10 transition first-letter:uppercase"
              >
                Stop
              </button>
            )}
          </div>
        </div>
      </header>

      {phase === 'setup' && (
        <SetupPanel
          settings={settings}
          setSettings={setSettings}
          onStart={start}
          stats={stats}
          onResetStats={() => setStats({})}
          ttsSupported={speechRef.current.supported}
          recSupported={recRef.current.supported}
          onHelp={() => setShowHelp(true)}
        />
      )}

      {phase === 'summary' && (
        <SummaryPanel
          results={results}
          stats={stats}
          levels={settings.adaptive ? levels : null}
          settings={settings}
          onStart={start}
          onSetup={() => setPhase('setup')}
          onHome={handleHome}
        />
      )}

      {inPlay && round && (
        <div className="flex-1 min-h-0 overflow-auto">
          <div className="max-w-2xl mx-auto px-4 py-6 md:py-10 space-y-6">
            {/* Round strip */}
            <div className="flex items-center gap-3 font-mono text-[11px] first-letter:uppercase text-text-dim">
              <span>
                ข้อ <span className="text-text">{roundNo}</span>
                {settings.rounds > 0 && <span className="text-text-dim/60"> / {settings.rounds}</span>}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-bg-card border border-border">
                {round.kind === 'words' ? 'คำศัพท์' : 'ตัวเลข'}
                {(phase !== 'presenting' || settings.instructionTiming === 'before') && (
                  <> · {ORDER_LABELS[round.order]}</>
                )}
              </span>
              {(settings.adaptive || settings.ladder) && (
                <span className="px-2 py-0.5 rounded-md bg-accent-warm/15 text-accent-warm">Lv {round.items.length}</span>
              )}
              <span className="ml-auto">
                <span className="text-correct">{sessionCorrect}</span>
                <span className="text-text-dim/40"> / </span>
                <span>{results.length}</span>
              </span>
            </div>

            {phase === 'presenting' && (
              <PresentingView
                item={shownItem}
                instruction={shownInstr}
                present={visualFallback ? 'visual' : settings.present}
                kind={round.kind}
                fallback={visualFallback}
              />
            )}

            {phase === 'answering' && (
              <AnsweringView
                round={round}
                mode={settings.answerMode}
                instruction={instructionText(round.order, round.kind, settings.numberLang)}
                typed={typed}
                setTyped={setTyped}
                transcript={transcript}
                listening={listening}
                recError={recError}
                recSupported={recRef.current.supported}
                timeLeft={timeLeft}
                onSubmitTyped={() => finishAnswer(typed, 'type')}
                onListen={startListening}
                onStopListening={() => {
                  recRef.current.stop();
                  if (!listening) finishAnswer(transcript, 'speak');
                }}
                onSelfGrade={() => finishAnswer('', 'speak')}
              />
            )}

            {phase === 'revealed' && pending && (
              <RevealView
                round={round}
                pending={pending}
                mode={settings.answerMode}
                onVerdict={commit}
                onReplay={() => void replay()}
                replaying={speaking}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Play views ───────────────────────────────────────────────────────────────

function PresentingView({
  item,
  instruction,
  present,
  kind,
  fallback,
}: {
  item: string | null;
  instruction: string | null;
  present: Present;
  kind: DrillKind;
  fallback: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-8 min-h-[260px] flex flex-col items-center justify-center gap-6">
      <div className="font-mono text-[11px] first-letter:uppercase text-text-dim" aria-live="polite">
        {present === 'visual' ? 'ดู…' : 'ฟัง…'}
      </div>
      {fallback && (
        <div className="-mt-3 rounded-md border border-accent-warm/40 bg-accent-warm/10 px-2.5 py-1 font-mono text-[11px] text-accent-warm">
          ปิดเสียงอยู่ / ไม่มีเสียงอ่าน — แสดงเป็นภาพแทน
        </div>
      )}
      <div className="h-24 flex items-center justify-center">
        {item && present !== 'audio' ? (
          <span
            className={clsx(
              'font-display font-semibold text-text',
              kind === 'numbers' ? 'text-7xl tabular-nums' : 'text-5xl',
            )}
          >
            {item}
          </span>
        ) : item ? (
          <span className="w-5 h-5 rounded-full bg-accent-warm animate-pulse" />
        ) : (
          <span className="w-3 h-3 rounded-full bg-border-strong" />
        )}
      </div>
      <div className="h-8 text-accent-warm font-mono text-sm">{instruction && present !== 'audio' ? instruction : ''}</div>
    </div>
  );
}

function AnsweringView({
  round,
  mode,
  instruction,
  typed,
  setTyped,
  transcript,
  listening,
  recError,
  recSupported,
  timeLeft,
  onSubmitTyped,
  onListen,
  onStopListening,
  onSelfGrade,
}: {
  round: Round;
  mode: AnswerMode;
  instruction: string;
  typed: string;
  setTyped: (v: string) => void;
  transcript: string;
  listening: boolean;
  recError: string | null;
  recSupported: boolean;
  timeLeft: number | null;
  onSubmitTyped: () => void;
  onListen: () => void;
  onStopListening: () => void;
  onSelfGrade: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (mode === 'type') inputRef.current?.focus();
  }, [mode]);

  const canRecognize = recSupported && recError !== 'not-allowed' && recError !== 'service-not-allowed';
  const errorText: Record<string, string> = {
    unsupported: 'เบราว์เซอร์นี้ไม่รองรับการจับเสียง — พูดออกเสียงแล้วกดเฉลย',
    'not-allowed': 'ไม่ได้รับอนุญาตใช้ไมโครโฟน — พูดออกเสียงแล้วกดเฉลย',
    'service-not-allowed': 'บริการจับเสียงถูกปิด — พูดออกเสียงแล้วกดเฉลย',
    network: 'จับเสียงไม่ได้ (network) — ลองใหม่ หรือกดเฉลย',
    'audio-capture': 'ไม่พบไมโครโฟน — พูดออกเสียงแล้วกดเฉลย',
  };

  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">คำสั่ง</div>
          <div className="text-lg text-accent-warm font-semibold">{instruction}</div>
        </div>
        {timeLeft !== null && (
          <div
            className={clsx(
              'font-mono text-2xl tabular-nums px-3 py-1 rounded-lg border',
              timeLeft <= 3 ? 'border-wrong/50 text-wrong' : 'border-border text-text',
            )}
          >
            {timeLeft}s
          </div>
        )}
      </div>

      {mode === 'type' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitTyped();
          }}
          className="space-y-3"
        >
          <input
            ref={inputRef}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            inputMode={round.kind === 'numbers' ? 'numeric' : 'text'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={round.kind === 'numbers' ? 'เช่น 4729 หรือ 4 7 2 9' : 'เช่น apple mango cloud'}
            className="w-full rounded-xl border border-border bg-bg px-4 py-3 font-mono text-xl text-text outline-none focus:border-accent transition"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm first-letter:uppercase transition"
          >
            ส่งคำตอบ
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              className={clsx(
                'shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-xl transition',
                listening ? 'bg-wrong/20 text-wrong animate-pulse' : 'bg-bg border border-border text-text-dim',
              )}
              aria-hidden
            >
              <Icon name="mic" size={20} />
            </span>
            <div className="min-h-[3rem] flex-1 rounded-xl border border-border bg-bg px-4 py-3 font-mono text-lg text-text">
              {transcript || (
                <span className="text-text-dim/60 text-sm">
                  {listening ? 'กำลังฟัง… พูดได้เลย' : canRecognize ? 'กดปุ่มไมค์เพื่อเริ่มพูด' : 'พูดออกเสียงคำตอบ'}
                </span>
              )}
            </div>
          </div>
          {recError && errorText[recError] && (
            <div className="font-mono text-xs text-wrong">{errorText[recError]}</div>
          )}
          <div className="flex gap-3">
            {canRecognize &&
              (listening ? (
                <button
                  onClick={onStopListening}
                  className="flex-1 py-3 rounded-xl bg-accent text-bg font-mono text-sm first-letter:uppercase transition"
                >
                  เสร็จ
                </button>
              ) : (
                <button
                  onClick={onListen}
                  className="flex-1 py-3 rounded-xl border border-accent/50 text-accent font-mono text-sm first-letter:uppercase hover:bg-accent/10 transition"
                >
                  <Icon name="mic" className="mr-2" />
                  {transcript ? 'พูดใหม่' : 'เริ่มพูด'}
                </button>
              ))}
            {!listening && transcript && (
              <button
                onClick={onStopListening}
                className="flex-1 py-3 rounded-xl bg-accent text-bg font-mono text-sm first-letter:uppercase transition"
              >
                ตรวจคำตอบ
              </button>
            )}
            <button
              onClick={onSelfGrade}
              className="flex-1 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-sm first-letter:uppercase transition"
            >
              เฉลย (ให้คะแนนเอง)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RevealView({
  round,
  pending,
  mode,
  onVerdict,
  onReplay,
  replaying,
}: {
  round: Round;
  pending: Pending;
  mode: AnswerMode;
  onVerdict: (correct: boolean) => void;
  onReplay: () => void;
  replaying: boolean;
}) {
  const auto = pending.auto;
  const reason = auto ? explainGrade(auto, round.items, pending.given, round.order, round.kind) : null;
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-6 md:p-8 space-y-6">
      <div className="text-center">
        {auto ? (
          <div className={clsx('font-display text-3xl font-semibold', auto.correct ? 'text-correct' : 'text-wrong')}>
            {auto.correct ? '✓ ถูกต้อง' : '✗ ยังไม่ถูก'}
          </div>
        ) : (
          <div className="font-display text-2xl font-semibold text-text">เฉลย — ตอบถูกไหม?</div>
        )}
        <div className="mt-1 font-mono text-xs text-text-dim">
          {round.kind === 'words' ? 'คำศัพท์' : 'ตัวเลข'} · {ORDER_LABELS[round.order]} · {round.items.length}{' '}
          {round.kind === 'words' ? 'คำ' : 'ตัว'}
        </div>
        {reason && !auto?.correct && (
          <div className="mt-2 inline-block rounded-md bg-accent-warm/10 px-2.5 py-1 font-mono text-xs text-accent-warm">
            {reason}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>ที่ได้ยิน / ที่เห็น</Label>
        <ChipRow items={round.items} />
      </div>

      {auto ? (
        <div className="space-y-2">
          <Label>
            เทียบคำตอบทีละตำแหน่ง · บน = ที่ถูก ({ORDER_LABELS[round.order]}) · ล่าง ={' '}
            {mode === 'speak' ? 'ที่จับเสียงได้' : 'ที่คุณพิมพ์'}
          </Label>
          <AlignedDiff ops={auto.aligned} />
          {mode === 'speak' && pending.raw && (
            <div className="font-mono text-[11px] text-text-dim/60">"{pending.raw}"</div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          <Label>คำตอบที่ถูก ({ORDER_LABELS[round.order]})</Label>
          <ChipRow items={round.expected} />
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          onClick={onReplay}
          disabled={replaying}
          className="px-4 py-3 rounded-xl border border-border text-text-dim hover:text-text font-mono text-xs first-letter:uppercase transition disabled:opacity-40"
        >
          <Icon name="replay" className="mr-2" />
          ฟังอีกครั้ง
        </button>
        <button
          onClick={() => onVerdict(false)}
          className={clsx(
            'flex-1 py-3 rounded-xl border font-mono text-sm first-letter:uppercase transition',
            auto && !auto.correct ? 'border-wrong bg-wrong/15 text-wrong' : 'border-wrong/40 text-wrong hover:bg-wrong/10',
          )}
        >
          ✗ ผิด
        </button>
        <button
          onClick={() => onVerdict(true)}
          className={clsx(
            'flex-1 py-3 rounded-xl border font-mono text-sm first-letter:uppercase transition',
            auto?.correct ? 'border-correct bg-correct/15 text-correct' : 'border-correct/40 text-correct hover:bg-correct/10',
          )}
        >
          ✓ ถูก
        </button>
      </div>
      {auto && (
        <div className="text-center font-mono text-[11px] text-text-dim/60">
          Enter = ยืนยันผลตรวจอัตโนมัติ · กด ✓ / ✗ เพื่อแก้ผลถ้าระบบจับผิด
        </div>
      )}
    </div>
  );
}

/**
 * Edit-distance alignment shown as columns: expected item on top, the response
 * below. A missing item leaves a dashed gap; an extra token has no item above it.
 */
function AlignedDiff({ ops }: { ops: AlignOp[] }) {
  const tone: Record<Mark, string> = {
    ok: 'border-correct/50 bg-correct/10 text-correct',
    wrong: 'border-wrong/50 bg-wrong/10 text-wrong',
    missing: 'border-dashed border-wrong/50 text-wrong/70',
    extra: 'border-wrong/50 bg-wrong/10 text-wrong',
  };
  const tag: Record<Mark, string> = { ok: '', wrong: 'ผิด', missing: 'ขาด', extra: 'เกิน' };
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-3" role="table" aria-label="Aligned answer">
      {ops.map((o, i) => (
        <div key={i} className="flex flex-col items-stretch gap-1 min-w-[2.75rem]" role="row">
          <span
            role="cell"
            className={clsx(
              'px-3 py-1.5 rounded-lg border font-mono text-lg tabular-nums text-center',
              o.exp === null ? 'border-transparent text-transparent select-none' : 'border-border text-text',
            )}
          >
            {o.exp ?? '·'}
          </span>
          <span
            role="cell"
            className={clsx('px-3 py-1.5 rounded-lg border font-mono text-lg tabular-nums text-center', tone[o.mark])}
          >
            {o.got ?? '—'}
          </span>
          <span className="h-3 text-center font-mono text-[10px] leading-3 text-wrong/80">{tag[o.mark]}</span>
        </div>
      ))}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">{children}</div>;
}

function ChipRow({
  items,
  marks,
  muted,
}: {
  items: string[];
  marks?: (Grade['marks'][number])[];
  muted?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((it, i) => {
        const m = marks?.[i];
        return (
          <span
            key={i}
            className={clsx(
              'px-3 py-1.5 rounded-lg border font-mono text-lg tabular-nums',
              m === 'ok' && 'border-correct/50 bg-correct/10 text-correct',
              (m === 'wrong' || m === 'extra') && 'border-wrong/50 bg-wrong/10 text-wrong',
              m === 'missing' && 'border-dashed border-border-strong text-text-dim',
              !m && (muted ? 'border-border text-text-dim' : 'border-border text-text'),
            )}
          >
            {it}
          </span>
        );
      })}
    </div>
  );
}

// ─── Setup panel ──────────────────────────────────────────────────────────────

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-bg p-1">
      {options.map((o) => (
        <button
          key={String(o.id)}
          onClick={() => onChange(o.id)}
          className={clsx(
            'rounded-lg px-3 py-1 font-mono text-xs transition',
            o.id === value
              ? 'bg-accent text-bg'
              : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function CheckChip({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={clsx(
        'rounded-lg border px-3 py-1 font-mono text-xs transition',
        checked ? 'border-accent bg-accent/15 text-accent' : 'border-border text-text-dim hover:text-text',
      )}
    >
      {checked ? '✓ ' : ''}
      {label}
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70 mb-2">{label}</div>
      {children}
    </div>
  );
}

function RangeField({
  label,
  limits,
  value,
  onChange,
}: {
  label: string;
  limits: { min: number; max: number };
  value: { min: number; max: number };
  onChange: (r: { min: number; max: number }) => void;
}) {
  const nums = Array.from({ length: limits.max - limits.min + 1 }, (_, i) => limits.min + i);
  return (
    <Field label={`${label} · ${value.min === value.max ? value.min : `${value.min}–${value.max}`}`}>
      <div className="space-y-1.5">
        {(['min', 'max'] as const).map((end) => (
          <div key={end} className="flex items-center gap-2">
            <span className="w-10 font-mono text-[11px] text-text-dim/70">{end === 'min' ? 'จาก' : 'ถึง'}</span>
            <Segmented
              value={value[end]}
              options={nums.map((n) => ({ id: n, label: String(n) }))}
              onChange={(n) =>
                onChange(
                  end === 'min'
                    ? { min: n, max: Math.max(n, value.max) }
                    : { min: Math.min(n, value.min), max: n },
                )
              }
            />
          </div>
        ))}
      </div>
    </Field>
  );
}

function SetupPanel({
  settings,
  setSettings,
  onStart,
  stats,
  onResetStats,
  ttsSupported,
  recSupported,
  onHelp,
}: {
  settings: Settings;
  setSettings: (p: Partial<Settings>) => void;
  onStart: () => void;
  stats: StatsMap;
  onResetStats: () => void;
  ttsSupported: boolean;
  recSupported: boolean;
  onHelp: () => void;
}) {
  const showWords = settings.kind !== 'numbers';
  const showNumbers = settings.kind !== 'words';
  const wordOrdersOn = WORD_ORDERS.some((o) => settings.wordOrders[o]);
  const numberOrdersOn = NUMBER_ORDERS.some((o) => settings.numberOrders[o]);
  const canStart = (!showWords || wordOrdersOn) && (!showNumbers || numberOrdersOn);

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-xl mx-auto px-4 py-8 md:py-10 space-y-6">
        <div className="text-center">
          <h1 className="font-display text-2xl md:text-3xl font-medium text-text mb-2">ทวนคำ / ตัวเลข</h1>
          <p className="text-text-dim text-sm">
            ฟังหรือดูชุดคำ/ตัวเลข แล้วทวนตามลำดับ ย้อนกลับ หรือเรียงจากมากไปน้อย / น้อยไปมาก
          </p>
          <button onClick={onHelp} className="mt-2 font-mono text-[11px] text-accent hover:underline">
            วิธีเล่น / ทำไมต้องฝึก read back →
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-5">
          <Field label="ประเภทโจทย์">
            <Segmented<KindSetting>
              value={settings.kind}
              options={[
                { id: 'words', label: 'คำศัพท์' },
                { id: 'numbers', label: 'ตัวเลข' },
                { id: 'mixed', label: 'สลับทั้งสอง' },
              ]}
              onChange={(kind) => setSettings({ kind })}
            />
          </Field>

          {showWords && (
            <div className="space-y-3 rounded-xl border border-border/70 p-4">
              <RangeField
                label="จำนวนคำ"
                limits={WORD_LIMITS}
                value={settings.wordRange}
                onChange={(wordRange) => setSettings({ wordRange })}
              />
              <Field label="รูปแบบ (คำศัพท์)">
                <div className="flex flex-wrap gap-2">
                  {WORD_ORDERS.map((o) => (
                    <CheckChip
                      key={o}
                      label={ORDER_LABELS[o]}
                      checked={settings.wordOrders[o]}
                      onChange={(v) => setSettings({ wordOrders: { ...settings.wordOrders, [o]: v } })}
                    />
                  ))}
                </div>
              </Field>
              <WordListEditor words={settings.words} onChange={(words) => setSettings({ words })} />
            </div>
          )}

          {showNumbers && (
            <div className="space-y-3 rounded-xl border border-border/70 p-4">
              <RangeField
                label="จำนวนตัวเลข"
                limits={NUMBER_LIMITS}
                value={settings.numberRange}
                onChange={(numberRange) => setSettings({ numberRange })}
              />
              <Field label="รูปแบบ (ตัวเลข)">
                <div className="flex flex-wrap gap-2">
                  {NUMBER_ORDERS.map((o) => (
                    <CheckChip
                      key={o}
                      label={ORDER_LABELS[o]}
                      checked={settings.numberOrders[o]}
                      onChange={(v) => setSettings({ numberOrders: { ...settings.numberOrders, [o]: v } })}
                    />
                  ))}
                </div>
              </Field>
            </div>
          )}

          <Field label="ภาษาคำสั่ง และการอ่านตัวเลข (คำศัพท์เป็นอังกฤษเสมอ)">
            <Segmented
              value={settings.numberLang}
              options={[
                { id: 'en', label: 'English' },
                { id: 'th', label: 'ไทย' },
              ]}
              onChange={(numberLang) => setSettings({ numberLang })}
            />
          </Field>

          <Field label="ความยาว">
            <Segmented
              value={settings.ladder ? 'ladder' : settings.adaptive ? 'adaptive' : 'random'}
              options={[
                { id: 'random', label: 'สุ่มในช่วง' },
                { id: 'adaptive', label: 'ปรับตามฝีมือ (Adaptive)' },
                { id: 'ladder', label: 'ไล่ความยาว 2 ชุด/ขั้น' },
              ]}
              onChange={(v) => setSettings({ adaptive: v === 'adaptive', ladder: v === 'ladder' })}
            />
            {settings.ladder && (
              <p className="mt-1.5 font-mono text-[11px] text-text-dim/70">
                เริ่มที่ค่าต่ำสุดของช่วงด้านบน · ทำครบ 2 ชุดแล้วเพิ่ม 1 ตัว ไม่ว่าถูกหรือผิด จนถึงค่าสูงสุด
              </p>
            )}
            {settings.adaptive && !settings.ladder && (
              <p className="mt-1.5 font-mono text-[11px] text-text-dim/70">
                เริ่ม 5 ตัวเลข / 4 คำ · ถูก 2 ข้อติด +1 · ผิด 1 ข้อ −1 · แยกระดับตามรูปแบบ (ตาม/ย้อน/เรียง) ·
                อยู่ในช่วงที่ตั้งไว้ด้านบน
              </p>
            )}
          </Field>

          <Field label="การนำเสนอ">
            <Segmented<Present>
              value={settings.present}
              options={[
                { id: 'audio', label: 'ฟัง' },
                { id: 'visual', label: 'ดู' },
                { id: 'both', label: 'ฟัง + ดู' },
              ]}
              onChange={(present) => setSettings({ present })}
            />
            {!ttsSupported && settings.present !== 'visual' && (
              <p className="mt-1.5 font-mono text-[11px] text-wrong">
                เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน (TTS){settings.present === 'audio' && ' — โหมดฟังจะแสดงเป็นภาพแทน'}
              </p>
            )}
            {ttsSupported && settings.muted && settings.present !== 'visual' && (
              <p className="mt-1.5 font-mono text-[11px] text-accent-warm">
                ปิดเสียงอยู่{settings.present === 'audio' ? ' — โหมดฟังจะแสดงเป็นภาพแทน (กดปุ่มลำโพงด้านบนเพื่อเปิดเสียง)' : ' — จะเห็นแต่ภาพ'}
              </p>
            )}
          </Field>

          <Field label="บอกคำสั่ง (ตาม/ย้อน/เรียง)">
            <Segmented
              value={settings.instructionTiming}
              options={[
                { id: 'after', label: 'หลังจบชุด (เหมือนสอบจริง)' },
                { id: 'before', label: 'ก่อนเริ่ม' },
              ]}
              onChange={(instructionTiming) => setSettings({ instructionTiming })}
            />
          </Field>

          <Field label="วิธีตอบ">
            <Segmented<AnswerMode>
              value={settings.answerMode}
              options={[
                { id: 'type', label: 'พิมพ์' },
                { id: 'speak', label: 'พูด' },
              ]}
              onChange={(answerMode) => setSettings({ answerMode })}
            />
            {settings.answerMode === 'speak' && (
              <p className="mt-1.5 font-mono text-[11px] text-text-dim/70 leading-relaxed">
                {recSupported
                  ? 'จับเสียงด้วยระบบของเบราว์เซอร์ (Chrome/Edge ส่งเสียงไปประมวลผลบน cloud) · ถ้าจับผิดกด ✓/✗ แก้ได้'
                  : 'เบราว์เซอร์นี้จับเสียงไม่ได้ — พูดออกเสียงแล้วกดเฉลยและให้คะแนนเอง (ใช้ Chrome/Edge เพื่อตรวจอัตโนมัติ)'}
              </p>
            )}
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="จำนวนข้อ">
              <Segmented
                value={settings.rounds}
                options={[
                  { id: 10, label: '10' },
                  { id: 20, label: '20' },
                  { id: 0, label: '∞' },
                ]}
                onChange={(rounds) => setSettings({ rounds })}
              />
            </Field>
            <Field label="เวลาตอบ">
              <Segmented
                value={settings.answerSec}
                options={[
                  { id: 0, label: 'ไม่จำกัด' },
                  { id: 10, label: '10s' },
                  { id: 20, label: '20s' },
                ]}
                onChange={(answerSec) => setSettings({ answerSec })}
              />
            </Field>
          </div>

          <details className="rounded-lg border border-border bg-bg/50">
            <summary className="cursor-pointer select-none px-3 py-2 font-mono text-[11px] text-text-dim hover:text-text">
              ความเร็ว / จังหวะ
            </summary>
            <div className="px-3 pb-3 pt-1 space-y-3">
              <SliderField
                label="ความเร็วเสียงอ่าน"
                value={settings.speechRate}
                min={0.5}
                max={1.5}
                step={0.05}
                format={(v) => `${v.toFixed(2)}×`}
                onChange={(speechRate) => setSettings({ speechRate })}
              />
              <SliderField
                label="เว้นระหว่างแต่ละคำ/ตัว"
                value={settings.itemGapMs / 1000}
                min={0}
                max={3}
                step={0.1}
                format={(v) => `${v.toFixed(1)}s`}
                onChange={(v) => setSettings({ itemGapMs: Math.round(v * 1000) })}
              />
              <SliderField
                label="เวลาแสดงแต่ละคำ/ตัว (โหมดดู)"
                value={settings.itemShowMs / 1000}
                min={0.3}
                max={3}
                step={0.1}
                format={(v) => `${v.toFixed(1)}s`}
                onChange={(v) => setSettings({ itemShowMs: Math.round(v * 1000) })}
              />
            </div>
          </details>
        </div>

        <button
          onClick={onStart}
          disabled={!canStart}
          className="w-full py-3 rounded-xl bg-accent text-bg font-mono text-sm first-letter:uppercase transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {canStart ? 'เริ่มฝึก' : 'เลือกรูปแบบอย่างน้อย 1 แบบ'}
        </button>

        <StatsGrid stats={stats} onReset={onResetStats} />
      </div>
    </div>
  );
}

function SliderField({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex justify-between font-mono text-[11px] first-letter:uppercase text-text-dim/70">
        <span>{label}</span>
        <span className="text-text">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full accent-[var(--accent)]"
      />
    </label>
  );
}

function WordListEditor({ words, onChange }: { words: string[]; onChange: (w: string[]) => void }) {
  const [draft, setDraft] = useState(words.join(', '));
  useEffect(() => setDraft(words.join(', ')), [words]);
  const apply = (raw: string) =>
    onChange(Array.from(new Set(raw.split(/[\n,]+/).map((w) => w.trim()).filter(Boolean))));
  return (
    <details className="rounded-lg border border-border bg-bg/50">
      <summary className="cursor-pointer select-none px-3 py-2 font-mono text-[11px] text-text-dim hover:text-text">
        คลังคำ · <span className="text-accent">{words.length || RECALL_WORDS.length}</span> คำ
        {words.length === 0 && ' (ค่าเริ่มต้น)'} — ดู/แก้ไข
      </summary>
      <div className="px-3 pb-3 space-y-2">
        <textarea
          value={draft}
          placeholder={RECALL_WORDS.join(', ')}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => apply(e.target.value)}
          rows={4}
          spellCheck={false}
          className="w-full rounded-lg border border-border bg-bg px-3 py-2 font-mono text-xs text-text outline-none focus:border-accent resize-y"
          aria-label="Word pool"
        />
        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-text-dim/60">
          <span>คั่นด้วย , หรือขึ้นบรรทัดใหม่ · ว่าง = ใช้คลังคำเริ่มต้น</span>
          <button
            type="button"
            onClick={() => {
              setDraft('');
              onChange([]);
            }}
            className="rounded border border-border px-2 py-0.5 hover:text-text transition"
          >
            คืนค่าเริ่มต้น
          </button>
        </div>
      </div>
    </details>
  );
}

// ─── Stats ────────────────────────────────────────────────────────────────────

function pctTone(p: number) {
  if (p >= 80) return 'bg-correct/20 text-correct';
  if (p >= 50) return 'bg-accent-warm/20 text-accent-warm';
  return 'bg-wrong/20 text-wrong';
}

function StatsTable({
  title,
  kind,
  orders,
  limits,
  stats,
}: {
  title: string;
  kind: DrillKind;
  orders: Order[];
  limits: { min: number; max: number };
  stats: StatsMap;
}) {
  const lengths = Array.from({ length: limits.max - limits.min + 1 }, (_, i) => limits.min + i);
  return (
    <div className="space-y-1.5">
      <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">{title}</div>
      <div className="overflow-x-auto">
        <table className="font-mono text-[11px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th />
              {lengths.map((n) => (
                <th key={n} className="w-11 text-text-dim font-normal">
                  {n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o}>
                <td className="pr-2 text-text-dim whitespace-nowrap">{ORDER_LABELS[o]}</td>
                {lengths.map((n) => {
                  const s = stats[`${kind}|${o}|${n}`];
                  if (!s || s.total === 0)
                    return (
                      <td key={n} className="text-center text-text-dim/30 rounded bg-bg">
                        ·
                      </td>
                    );
                  const p = Math.round((s.correct / s.total) * 100);
                  return (
                    <td
                      key={n}
                      title={`${s.correct}/${s.total}`}
                      className={clsx('text-center rounded py-1 tabular-nums', pctTone(p))}
                    >
                      {p}%
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatsGrid({ stats, onReset }: { stats: StatsMap; onReset?: () => void }) {
  const has = Object.values(stats).some((s) => s.total > 0);
  if (!has) return null;
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="font-display text-base font-semibold text-text">สถิติสะสม (แยกตามความยาว)</div>
        {onReset && (
          <button
            onClick={() => {
              if (window.confirm('ล้างสถิติสะสมทั้งหมด?')) onReset();
            }}
            className="font-mono text-[11px] text-text-dim hover:text-wrong transition"
          >
            ล้างสถิติ
          </button>
        )}
      </div>
      <StatsTable title="ตัวเลข (จำนวนตัว)" kind="numbers" orders={NUMBER_ORDERS} limits={NUMBER_LIMITS} stats={stats} />
      <StatsTable title="คำศัพท์ (จำนวนคำ)" kind="words" orders={WORD_ORDERS} limits={WORD_LIMITS} stats={stats} />
    </div>
  );
}

// ─── Summary ──────────────────────────────────────────────────────────────────

function SummaryPanel({
  results,
  stats,
  levels,
  settings,
  onStart,
  onSetup,
  onHome,
}: {
  results: RoundResult[];
  stats: StatsMap;
  /** Final staircase levels (adaptive sessions only). */
  levels: Levels | null;
  settings: Settings;
  onStart: () => void;
  onSetup: () => void;
  onHome: () => void;
}) {
  // Final adaptive length for each (kind, order) actually practised this session.
  const practised = Array.from(new Set(results.map((r) => `${r.round.kind}|${r.round.order}`)));
  const spans = levels
    ? practised.map((k) => {
        const [kind, order] = k.split('|') as [DrillKind, Order];
        const range = kind === 'words' ? settings.wordRange : settings.numberRange;
        return { k, kind, order, level: levelFor(levels, kind, order, range) };
      })
    : [];
  const correct = results.filter((r) => r.correct).length;
  const acc = results.length ? Math.round((correct / results.length) * 100) : 0;

  // Session breakdown by kind × order.
  const groups = new Map<string, { correct: number; total: number }>();
  for (const r of results) {
    const k = `${r.round.kind === 'words' ? 'คำศัพท์' : 'ตัวเลข'} · ${ORDER_LABELS[r.round.order]}`;
    const g = groups.get(k) ?? { correct: 0, total: 0 };
    g.total++;
    if (r.correct) g.correct++;
    groups.set(k, g);
  }

  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-xl mx-auto px-4 py-8 md:py-10 space-y-6">
        <ResultHeader correct={correct} total={results.length} title="สรุปผล" as="h1" center />
        <div className="rounded-2xl border border-border bg-bg-card p-6 grid grid-cols-3 gap-4">
          <Stat label="ถูก" value={correct} tone="text-correct" />
          <Stat label="ผิด" value={results.length - correct} tone="text-wrong" />
          <Stat label="ความแม่นยำ" value={`${acc}%`} tone="text-accent" />
        </div>

        {spans.length > 0 && (
          <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-2">
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">
              ความยาวล่าสุดของแต่ละรูปแบบ (Adaptive) — ใกล้ช่วงความจำที่ตอบถูก ~70%
            </div>
            <div className="flex flex-wrap gap-2">
              {spans.map((s) => (
                <span key={s.k} className="rounded-lg border border-border bg-bg px-2.5 py-1 font-mono text-xs text-text">
                  {s.kind === 'words' ? 'คำศัพท์' : 'ตัวเลข'} · {ORDER_LABELS[s.order]}{' '}
                  <strong className="text-accent-warm tabular-nums">{s.level}</strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {groups.size > 0 && (
          <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-2">
            <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">รอบนี้ แยกตามรูปแบบ</div>
            {[...groups.entries()].map(([k, g]) => {
              const p = Math.round((g.correct / g.total) * 100);
              return (
                <div key={k} className="flex items-center gap-3 font-mono text-xs">
                  <span className="flex-1 text-text">{k}</span>
                  <span className="text-text-dim tabular-nums">
                    {g.correct}/{g.total}
                  </span>
                  <span className={clsx('w-12 text-center rounded px-1.5 py-0.5 tabular-nums', pctTone(p))}>{p}%</span>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-2">
          <div className="font-mono text-[11px] first-letter:uppercase text-text-dim/70">ทุกข้อในรอบนี้</div>
          <ol className="space-y-1.5">
            {results.map((r, i) => (
              <li key={i} className="flex items-start gap-2 font-mono text-xs">
                <span className={clsx('w-4 shrink-0', r.correct ? 'text-correct' : 'text-wrong')}>
                  {r.correct ? '✓' : '✗'}
                </span>
                <span className="text-text-dim shrink-0 w-24">
                  {ORDER_LABELS[r.round.order]} · {r.round.items.length}
                </span>
                <span className="text-text">
                  {r.round.expected.join(r.round.kind === 'numbers' ? ' ' : ' · ')}
                  {!r.correct && r.given.length > 0 && (
                    <span className="block text-wrong/80">
                      ตอบ: {r.given.join(r.round.kind === 'numbers' ? ' ' : ' · ')}
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <StatsGrid stats={stats} />

        <div className="flex gap-3">
          <button
            onClick={onHome}
            className="flex-1 py-2.5 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-xs first-letter:uppercase transition"
          >
            หน้าแรก
          </button>
          <button
            onClick={onSetup}
            className="flex-1 py-2.5 rounded-xl border border-border text-text-dim hover:text-text hover:bg-bg-card-hover font-mono text-xs first-letter:uppercase transition"
          >
            ตั้งค่า
          </button>
          <button
            onClick={onStart}
            className="flex-1 py-2.5 rounded-xl bg-accent text-bg font-mono text-xs first-letter:uppercase transition"
          >
            เริ่มใหม่
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone: string }) {
  return (
    <div className="flex flex-col items-center gap-1 py-2">
      <span className={clsx('font-display text-2xl font-semibold tabular-nums', tone)}>{value}</span>
      <span className="font-mono text-[11px] first-letter:uppercase text-text-dim">{label}</span>
    </div>
  );
}

export default ReadBackDrill;
