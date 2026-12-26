// Target Tracking (SIAP joystick test, practice version): steer onto a moving
// red/green target, avoid three obstacles, and answer spoken questions at the
// same time. Fixed-step physics (physics.ts) driven by requestAnimationFrame.

import clsx from 'clsx';
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { Icon } from '@/shared/Icon';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { SeedBar, useSeed } from '@/shared/seed';
import { reportResult, useTestScore } from '@/shared/progress';
import { useVerbalSpeech, type VerbalLang } from '@/shared/verbal';
import { DURATIONS, LEVEL_SPEC, QUESTION_PHASES, type Level } from './difficulty';
import { HowToPlay } from './HowToPlay';
import { accumulate, dualTaskCost, emptyAcc, type QuestionResult, type TrackAcc } from './metrics';
import {
  DT_MS,
  WORLD_H,
  WORLD_W,
  applyDeadzone,
  gapToTarget,
  initialState,
  keysInput,
  makeWorld,
  pointerInput,
  step,
  type ControlInput,
  type PhysState,
  type RedRule,
  type Vec,
  type World,
} from './physics';
import { drawArena, type Fx } from './render';
import { buildQuestions, questionAt, type QuestionEvent } from './schedule';
import { Summary, type RunSummary } from './Summary';

type Settings = {
  /** 300 s is the SIAP-described length; shorter runs are practice. */
  durationSec: number;
  level: Level;
  redRule: RedRule;
  lang: VerbalLang;
  muted: boolean;
  showQuestionText: boolean;
  speechRate: number;
};

const DEFAULTS: Settings = {
  durationSec: 120,
  level: 'normal',
  redRule: 'both',
  lang: 'th',
  muted: false,
  showQuestionText: false,
  speechRate: 1,
};

type Source = 'mouse' | 'keys' | 'gamepad';
type QRuntime = { revealedAt?: number; verdict?: boolean | null };

type Game = {
  world: World;
  s: PhysState;
  acc: TrackAcc;
  qs: QuestionEvent[];
  q: Record<number, QRuntime>;
  durationMs: number;
  lang: VerbalLang;
  fx: Fx[];
  lastFrame: number;
  accum: number;
  finished: boolean;
  spoken: number;
  lastHud: number;
  seed: number;
};

type Hud = {
  t: number;
  points: number;
  hits: number;
  collisions: number;
  source: Source;
  q: QuestionEvent | null;
  qr: QRuntime;
};

const MOVE_KEYS: Record<string, 'l' | 'r' | 'u' | 'd'> = {
  ArrowLeft: 'l',
  ArrowRight: 'r',
  ArrowUp: 'u',
  ArrowDown: 'd',
  a: 'l',
  d: 'r',
  w: 'u',
  s: 'd',
  A: 'l',
  D: 'r',
  W: 'u',
  S: 'd',
};

const fmt = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function firstPad(): Gamepad | null {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  for (const p of navigator.getGamepads()) if (p && p.connected) return p;
  return null;
}

export function TargetTrackingTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<Partial<Settings>>('targetTracking:settings', DEFAULTS);
  const settings: Settings = { ...DEFAULTS, ...stored };
  const setSettings = (p: Partial<Settings>) => setStored({ ...settings, ...p });
  const seedState = useSeed('targetTracking:seed');
  const [score, , resetScore] = useTestScore('target-tracking');
  const speech = useVerbalSpeech(settings.muted, settings.speechRate);

  const [phase, setPhase] = useState<'setup' | 'running' | 'summary'>('setup');
  const [showHelp, setShowHelp] = useState(false);
  const [hud, setHud] = useState<Hud | null>(null);
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [padName, setPadName] = useState<string | null>(null);

  const gameRef = useRef<Game | null>(null);
  const rafRef = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef({ w: 0, dpr: 1 });
  const keysRef = useRef(new Set<'l' | 'r' | 'u' | 'd'>());
  const pointerRef = useRef<Vec | null>(null);
  const sourceRef = useRef<Source>('mouse');
  const padInputRef = useRef<ControlInput>({ x: 0, y: 0 });
  const padPrevRef = useRef<boolean[]>([]);

  const showText = settings.showQuestionText || settings.muted || !speech.engine.supported;

  // ── question actions ───────────────────────────────────────────────────────

  const snapshot = useCallback((g: Game) => {
    const q = questionAt(g.qs, g.s.t);
    setHud({
      t: g.s.t,
      points: g.s.points,
      hits: g.s.hits,
      collisions: g.s.collisions,
      source: sourceRef.current,
      q,
      qr: q ? { ...g.q[q.id] } : {},
    });
  }, []);

  const reveal = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.finished) return;
    const q = questionAt(g.qs, g.s.t);
    if (!q || g.q[q.id]?.revealedAt !== undefined) return;
    g.q[q.id] = { ...g.q[q.id], revealedAt: g.s.t };
    snapshot(g);
  }, [snapshot]);

  const grade = useCallback(
    (ok: boolean) => {
      const g = gameRef.current;
      if (!g || g.finished) return;
      const q = questionAt(g.qs, g.s.t);
      const r = q ? g.q[q.id] : undefined;
      if (!q || !r || r.revealedAt === undefined || r.verdict !== undefined) return;
      g.q[q.id] = { ...r, verdict: ok };
      reportResult('target-tracking', ok ? 1 : 0, 1);
      snapshot(g);
    },
    [snapshot],
  );

  // ── run control ────────────────────────────────────────────────────────────

  const finish = useCallback(() => {
    const g = gameRef.current;
    if (!g || g.finished) return;
    g.finished = true;
    cancelAnimationFrame(rafRef.current);
    speech.cancel();
    const end = g.s.t;
    const asked = g.qs.filter((q) => q.answerUntil <= end || g.q[q.id]?.verdict !== undefined);
    const results: QuestionResult[] = asked.map((q) => {
      const v = g.q[q.id]?.verdict;
      if (v === undefined) {
        g.q[q.id] = { ...g.q[q.id], verdict: null };
        reportResult('target-tracking', 0, 1);
      }
      return { id: q.id, verdict: v ?? null };
    });
    setSummary({
      points: g.s.points,
      hits: g.s.hits,
      collisions: g.s.collisions,
      redTouches: g.s.redTouches,
      seconds: end / 1000,
      cost: dualTaskCost(g.acc),
      questions: asked,
      results,
      lang: g.lang,
    });
    setPhase('summary');
  }, [speech]);

  const currentInput = (p: Vec): ControlInput => {
    if (sourceRef.current === 'gamepad') return padInputRef.current;
    if (sourceRef.current === 'keys') {
      const k = keysRef.current;
      return keysInput(k.has('l'), k.has('r'), k.has('u'), k.has('d'));
    }
    return pointerRef.current ? pointerInput(pointerRef.current, p) : { x: 0, y: 0 };
  };

  const pollPad = () => {
    const pad = firstPad();
    if (!pad) return;
    const inp = applyDeadzone(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
    padInputRef.current = inp;
    if (inp.x !== 0 || inp.y !== 0) sourceRef.current = 'gamepad';
    const pressed = pad.buttons.map((b) => b.pressed);
    const edge = (i: number) => pressed[i] && !padPrevRef.current[i];
    if (edge(0)) grade(true);
    if (edge(1)) grade(false);
    if (edge(2) || edge(3)) reveal();
    padPrevRef.current = pressed;
  };

  const frame = (now: number) => {
    const g = gameRef.current;
    if (!g || g.finished) return;
    g.accum += Math.min(100, now - g.lastFrame);
    g.lastFrame = now;
    pollPad();
    while (g.accum >= DT_MS) {
      if (g.s.t + DT_MS > g.durationMs) {
        finish();
        return;
      }
      const q = questionAt(g.qs, g.s.t);
      const loaded = !!q && g.s.t < Math.min(q.answerUntil, g.q[q.id]?.revealedAt ?? Infinity);
      const before = g.s.target;
      const r = step(g.world, g.s, currentInput(g.s.p));
      accumulate(g.acc, gapToTarget(g.world, r.s), loaded, r.events);
      for (const e of r.events) {
        const at = e.kind === 'collision' ? r.s.p : before;
        g.fx.push({ kind: e.kind, t: e.t, x: at.x, y: at.y });
      }
      if (g.fx.length > 12) g.fx.splice(0, g.fx.length - 12);
      g.s = r.s;
      g.accum -= DT_MS;
    }

    // Question lifecycle on game time.
    const t = g.s.t;
    const cur = questionAt(g.qs, t);
    if (cur && g.spoken < cur.id) {
      g.spoken = cur.id;
      speech.ask(cur.item, g.lang);
    }
    let changed = false;
    for (const q of g.qs) {
      if (q.t > t) break;
      const r = g.q[q.id] ?? {};
      if (t >= q.answerUntil && r.revealedAt === undefined) {
        g.q[q.id] = { ...r, revealedAt: q.answerUntil };
        changed = true;
      }
      if (t > q.gradeUntil && g.q[q.id]?.verdict === undefined) {
        g.q[q.id] = { ...g.q[q.id], verdict: null };
        reportResult('target-tracking', 0, 1);
        changed = true;
      }
    }

    const c = canvasRef.current;
    const ctx = c?.getContext('2d');
    if (ctx && sizeRef.current.w > 0)
      drawArena(ctx, sizeRef.current.w, sizeRef.current.dpr, g.world, g.s, g.fx, sourceRef.current === 'mouse' ? pointerRef.current : null);

    if (changed || now - g.lastHud > 100) {
      g.lastHud = now;
      snapshot(g);
    }
    rafRef.current = requestAnimationFrame(frame);
  };

  const start = (seed: number) => {
    cancelAnimationFrame(rafRef.current);
    const durationMs = settings.durationSec * 1000;
    const world = makeWorld(seed, settings.level, durationMs, settings.redRule);
    const g: Game = {
      world,
      s: initialState(world),
      acc: emptyAcc(),
      qs: buildQuestions(seed, durationMs, settings.lang, new Date().getDay()),
      q: {},
      durationMs,
      lang: settings.lang,
      fx: [],
      lastFrame: performance.now(),
      accum: 0,
      finished: false,
      spoken: -1,
      lastHud: 0,
      seed,
    };
    gameRef.current = g;
    keysRef.current.clear();
    pointerRef.current = null;
    padPrevRef.current = [];
    speech.engine.prime();
    setSummary(null);
    setPhase('running');
    snapshot(g);
    rafRef.current = requestAnimationFrame((now) => {
      g.lastFrame = now;
      frame(now);
    });
  };

  useEffect(
    () => () => {
      if (gameRef.current) gameRef.current.finished = true;
      cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  // Keyboard while running.
  useEffect(() => {
    if (phase !== 'running') return;
    const down = (e: KeyboardEvent) => {
      const m = MOVE_KEYS[e.key];
      if (m) {
        keysRef.current.add(m);
        sourceRef.current = 'keys';
        e.preventDefault();
        return;
      }
      const k = e.key.toLowerCase();
      if (k !== ' ' && k !== 'y' && k !== 'n') return;
      // A focused button must not also fire on Space/Enter after the panel changes under it.
      (document.activeElement as HTMLElement | null)?.blur?.();
      e.preventDefault();
      if (k === ' ') reveal();
      else grade(k === 'y');
    };
    const up = (e: KeyboardEvent) => {
      const m = MOVE_KEYS[e.key];
      if (m) keysRef.current.delete(m);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, [phase, reveal, grade]);

  // Canvas size: fit the 1000×640 arena into its box.
  useEffect(() => {
    if (phase !== 'running') return;
    const box = boxRef.current;
    const c = canvasRef.current;
    if (!box || !c) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.floor(Math.min(box.clientWidth, (box.clientHeight * WORLD_W) / WORLD_H));
      const h = Math.floor((w * WORLD_H) / WORLD_W);
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      sizeRef.current = { w, dpr };
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [phase]);

  // Gamepad detection on the settings screen.
  useEffect(() => {
    if (phase !== 'setup') return;
    const check = () => setPadName(firstPad()?.id ?? null);
    check();
    const id = window.setInterval(check, 800);
    window.addEventListener('gamepadconnected', check);
    window.addEventListener('gamepaddisconnected', check);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('gamepadconnected', check);
      window.removeEventListener('gamepaddisconnected', check);
    };
  }, [phase]);

  const toWorld = (e: ReactPointerEvent<HTMLCanvasElement>): Vec => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * WORLD_W, y: ((e.clientY - r.top) / r.height) * WORLD_H };
  };

  const goHome = () => {
    if (gameRef.current) gameRef.current.finished = true;
    cancelAnimationFrame(rafRef.current);
    speech.cancel();
    onHome?.();
  };
  const startFresh = () => start(seedState.fresh());
  const replay = () => start(seedState.seed);
  const applySeed = () => {
    const s = seedState.applyDraft();
    if (s !== null) start(s);
  };

  const accuracy = score.total ? Math.round((score.correct / score.total) * 100) : 0;
  const g = gameRef.current;

  return (
    <div className="h-[100dvh] flex flex-col bg-instrument overflow-hidden">
      {showHelp && <HowToPlay onClose={() => setShowHelp(false)} />}
      <header className="shrink-0 border-b border-border bg-bg">
        <div className="max-w-[1360px] mx-auto px-4 py-2.5 flex items-center gap-3">
          <button
            onClick={goHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="hidden sm:block font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">บังคับเป้า · Target Tracking</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2 font-mono text-xs">
            {phase === 'running' && hud && g && (
              <span className="px-3 py-1.5 rounded-md border border-border bg-bg-card text-text tabular-nums text-sm" aria-label="เวลาที่เหลือ">
                {fmt(g.durationMs - hud.t)}
              </span>
            )}
            {phase !== 'running' && (
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card">
                <span className="text-correct tabular-nums">{score.correct}</span>
                <span className="text-text-dim/40">/</span>
                <span className="text-text tabular-nums">{score.total}</span>
                <span className="text-text-dim/40">·</span>
                <span className="text-accent tabular-nums">{accuracy}%</span>
                <button
                  onClick={() => score.total > 0 && window.confirm('Reset score to 0/0?') && resetScore()}
                  disabled={score.total === 0}
                  aria-label="Reset score"
                  className="ml-1 inline-flex items-center justify-center w-5 h-5 rounded text-text-dim/70 hover:text-wrong disabled:opacity-30"
                >
                  <Icon name="replay" size={14} />
                </button>
              </div>
            )}
            <button
              onClick={() => setSettings({ muted: !settings.muted })}
              aria-label={settings.muted ? 'Unmute' : 'Mute'}
              className="px-2 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text"
            >
              <Icon name={settings.muted ? 'volume-off' : 'volume-on'} />
            </button>
            <button
              onClick={() => setShowHelp(true)}
              aria-label="How to play"
              className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text text-[11px]"
            >
              ?
            </button>
            {phase === 'running' && (
              <button onClick={finish} className="px-3 py-1.5 rounded-md border border-wrong/40 text-wrong hover:bg-wrong/10">
                Stop
              </button>
            )}
          </div>
        </div>
      </header>

      {phase === 'setup' && (
        <Setup
          settings={settings}
          setSettings={setSettings}
          onStart={startFresh}
          onHelp={() => setShowHelp(true)}
          padName={padName}
          ttsSupported={speech.engine.supported}
          seedBar={
            <SeedBar
              seed={seedState.seed}
              draft={seedState.draft}
              draftValid={seedState.draftValid}
              onDraftChange={seedState.setDraft}
              onApply={applySeed}
              onNew={startFresh}
              onReplay={replay}
            />
          }
        />
      )}

      {phase === 'running' && hud && (
        <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 p-3 max-w-[1360px] w-full mx-auto overflow-auto lg:overflow-hidden">
          <div className="lg:flex-1 min-h-0 flex flex-col gap-2 min-w-0">
            <div className="flex items-center gap-2 font-mono text-xs text-text-dim">
              <span className="px-2.5 py-1 rounded-md bg-bg-card border border-border">
                คะแนน <strong className="text-accent tabular-nums text-sm">{hud.points}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-md bg-bg-card border border-border">
                แตะเป้า <strong className="text-correct tabular-nums">{hud.hits}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-md bg-bg-card border border-border">
                ชน <strong className="text-wrong tabular-nums">{hud.collisions}</strong>
              </span>
              <span className="ml-auto hidden sm:inline">
                ควบคุม: {hud.source === 'mouse' ? 'เมาส์' : hud.source === 'keys' ? 'คีย์บอร์ด' : 'จอยสติ๊ก'}
              </span>
            </div>
            <div ref={boxRef} className="lg:flex-1 min-h-0 flex items-start justify-center aspect-[1000/640] lg:aspect-auto">
              <canvas
                ref={canvasRef}
                aria-label="สนามบังคับเป้า"
                className="rounded-xl touch-none cursor-crosshair"
                onPointerMove={(e) => {
                  pointerRef.current = toWorld(e);
                  sourceRef.current = 'mouse';
                }}
                onPointerDown={(e) => {
                  pointerRef.current = toWorld(e);
                  sourceRef.current = 'mouse';
                }}
                onPointerLeave={() => (pointerRef.current = null)}
                onPointerUp={(e) => {
                  if (e.pointerType !== 'mouse') pointerRef.current = null;
                }}
              />
            </div>
          </div>
          <QuestionPanel hud={hud} lang={g?.lang ?? settings.lang} showText={showText} onReveal={reveal} onGrade={grade} />
        </div>
      )}

      {phase === 'summary' && summary && (
        <Summary r={summary} onHome={goHome} onSetup={() => setPhase('setup')} onAgain={startFresh} onReplay={replay} />
      )}
    </div>
  );
}

// ── question panel ───────────────────────────────────────────────────────────

const LOAD_LABEL = ['เบา', 'กลาง', 'หนัก'];

function QuestionPanel({
  hud,
  lang,
  showText,
  onReveal,
  onGrade,
}: {
  hud: Hud;
  lang: VerbalLang;
  showText: boolean;
  onReveal: () => void;
  onGrade: (ok: boolean) => void;
}) {
  const q = hud.q;
  const r = hud.qr;
  const revealed = r.revealedAt !== undefined;
  const span = q ? (revealed ? q.gradeUntil - (r.revealedAt ?? q.answerUntil) : q.answerUntil - q.t) : 1;
  const left = q ? (revealed ? q.gradeUntil - hud.t : q.answerUntil - hud.t) : 0;
  return (
    <aside className="lg:w-80 shrink-0 rounded-2xl border border-border bg-bg-card p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Icon name="volume-on" size={14} className="text-accent" />
        <h2 className="text-sm font-medium text-text">คำถาม</h2>
        <span className="text-[11px] text-text-dim/70">Questions</span>
        {q && (
          <span className="ml-auto text-[11px] text-text-dim">
            ภาระความจำ {LOAD_LABEL[q.item.load - 1]} · ข้อ {q.id + 1}
          </span>
        )}
      </div>
      {!q ? (
        <p className="text-sm text-text-dim/70 py-4">รอคำถาม… บังคับต่อไป</p>
      ) : (
        <>
          <div className="h-1.5 rounded-full bg-border overflow-hidden">
            <div
              className={clsx('h-full', revealed ? 'bg-accent-warm/70' : 'bg-accent/60')}
              style={{ width: `${Math.max(0, Math.min(1, left / span)) * 100}%` }}
            />
          </div>
          {showText || revealed ? (
            <p className="text-base text-text leading-snug">{q.item.prompt[lang]}</p>
          ) : (
            <p className="text-sm text-text-dim">ฟังแล้วตอบออกเสียง</p>
          )}
          {!revealed ? (
            <button
              onClick={onReveal}
              className="py-2 rounded-lg border border-accent/40 text-accent hover:bg-accent/10 text-sm"
            >
              ตอบแล้ว ดูเฉลย <kbd className="ml-1 text-[11px] opacity-70">Space</kbd>
            </button>
          ) : (
            <>
              <div className="rounded-lg bg-bg border border-border px-3 py-2 text-sm text-text">
                เฉลย: <strong className="font-mono text-base">{q.item.answer[lang]}</strong>
              </div>
              {r.verdict === undefined ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => onGrade(true)}
                    className="flex-1 py-2 rounded-lg border border-correct/50 text-correct hover:bg-correct/10 text-sm"
                  >
                    ✓ ถูก <kbd className="text-[11px] opacity-70">Y</kbd>
                  </button>
                  <button
                    onClick={() => onGrade(false)}
                    className="flex-1 py-2 rounded-lg border border-wrong/50 text-wrong hover:bg-wrong/10 text-sm"
                  >
                    ✗ ผิด <kbd className="text-[11px] opacity-70">N</kbd>
                  </button>
                </div>
              ) : (
                <div className={clsx('text-sm', r.verdict ? 'text-correct' : 'text-wrong')}>
                  {r.verdict ? '✓ บันทึกว่าถูก' : r.verdict === false ? '✗ บันทึกว่าผิด' : 'หมดเวลา'}
                </div>
              )}
            </>
          )}
        </>
      )}
      <p className="mt-auto text-[11px] text-text-dim/70 leading-relaxed">
        บังคับ: เมาส์ · ลูกศร/WASD · จอยสติ๊ก — Space ดูเฉลย · Y ถูก · N ผิด (จอย A/B/X)
      </p>
    </aside>
  );
}

// ── setup ────────────────────────────────────────────────────────────────────

function Setup({
  settings,
  setSettings,
  onStart,
  onHelp,
  padName,
  ttsSupported,
  seedBar,
}: {
  settings: Settings;
  setSettings: (p: Partial<Settings>) => void;
  onStart: () => void;
  onHelp: () => void;
  padName: string | null;
  ttsSupported: boolean;
  seedBar: ReactNode;
}) {
  const chip = (on: boolean) =>
    clsx(
      'px-3 py-1.5 rounded-lg border text-xs transition',
      on ? 'bg-accent text-bg border-accent' : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
    );
  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center">
          <h1 className="font-display text-2xl md:text-3xl font-medium text-text mb-2">บังคับเป้า</h1>
          <p className="text-text-dim text-sm">
            SIAP joystick test (ฉบับฝึก): บังคับไปแตะเป้าที่เคลื่อนที่ หลบสิ่งกีดขวาง 3 ชิ้น พร้อมตอบคำถามที่ได้ยิน
          </p>
          <button onClick={onHelp} className="mt-2 font-mono text-[11px] text-accent hover:underline">
            วิธีเล่น →
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-5">
          <Field label="ความยาว">
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button key={d.sec} onClick={() => setSettings({ durationSec: d.sec })} className={chip(settings.durationSec === d.sec)}>
                  {d.label} <span className="opacity-70">· {d.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-text-dim/70">300 วินาทีคือความยาวตามคำอธิบายของ SIAP รอบสั้นใช้ฝึก</p>
          </Field>

          <Field label="ความเร็วเป้าและสิ่งกีดขวาง (ค่าฝึก)">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(LEVEL_SPEC) as Level[]).map((l) => (
                <button key={l} onClick={() => setSettings({ level: l })} className={chip(settings.level === l)}>
                  {LEVEL_SPEC[l].label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="กติกาสีเป้า">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setSettings({ redRule: 'both' })} className={chip(settings.redRule === 'both')}>
                แตะได้ทั้งแดงและเขียว
              </button>
              <button onClick={() => setSettings({ redRule: 'greenOnly' })} className={chip(settings.redRule === 'greenOnly')}>
                แตะได้เฉพาะเขียว (แดง = ห้ามแตะ)
              </button>
            </div>
          </Field>

          <Field label="ภาษาคำถาม">
            <div className="flex gap-2">
              {(['th', 'en'] as const).map((l) => (
                <button key={l} onClick={() => setSettings({ lang: l })} className={chip(settings.lang === l)}>
                  {l === 'th' ? 'ไทย' : 'English'}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-text-dim/70">
              ภาระความจำเพิ่มตามเวลา: {QUESTION_PHASES.map((p) => ['เบา', 'กลาง', 'หนัก'][p.load - 1]).join(' → ')}
            </p>
          </Field>

          <label className="flex items-center gap-2 text-sm text-text">
            <input
              type="checkbox"
              checked={settings.showQuestionText}
              onChange={(e) => setSettings({ showQuestionText: e.target.checked })}
              className="accent-[var(--accent)]"
            />
            แสดงคำถามเป็นตัวหนังสือด้วย (ง่ายขึ้น)
          </label>
          {(!ttsSupported || settings.muted) && (
            <p className="text-[11px] text-accent-warm">
              {ttsSupported ? 'ปิดเสียงอยู่' : 'เบราว์เซอร์นี้ไม่มีเสียงพูด'} — คำถามจะแสดงเป็นตัวหนังสือแทน
            </p>
          )}

          <div className="rounded-xl border border-border/70 bg-bg px-3 py-2 text-xs text-text-dim flex items-center gap-2">
            <span className={clsx('w-2 h-2 rounded-full', padName ? 'bg-correct' : 'bg-border-strong')} />
            {padName ? (
              <span>
                พบจอยสติ๊ก: <span className="text-text">{padName.slice(0, 48)}</span> — ขยับคันโยกเพื่อใช้
              </span>
            ) : (
              <span>ยังไม่พบจอยสติ๊ก (เสียบแล้วกดปุ่มใดก็ได้) · ใช้เมาส์หรือลูกศร/WASD ได้เลย</span>
            )}
          </div>
        </div>

        {seedBar}

        <button
          onClick={onStart}
          className="w-full py-3 rounded-xl bg-accent text-bg font-display text-lg font-medium transition hover:brightness-110"
        >
          เริ่ม
        </button>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-xs text-text-dim mb-2">{label}</div>
      {children}
    </div>
  );
}

export default TargetTrackingTest;
