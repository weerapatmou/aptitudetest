// SIAP Multitask (MU) practice: five easy tasks at once for 330 s (SIAP-described
// length) or a shorter practice run. Everything is driven by a seeded schedule;
// user actions are logged with their time and scored afterwards (scoring.ts).

import clsx from 'clsx';
import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { Icon } from '@/shared/Icon';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { SeedBar, useSeed } from '@/shared/seed';
import { reportResult, useTestScore } from '@/shared/progress';
import { useVerbalSpeech } from '@/shared/verbal';
import { DURATIONS, PACE_SPEC } from './difficulty';
import { HowToPlay } from './HowToPlay';
import { buildSchedule } from './schedule';
import { resolveGauge, scoreSession, type SessionResult } from './scoring';
import { Summary } from './Summary';
import { ArrowTask, GaugeTask, MathTask, PlotTask, VerbalTask, type VerbalState } from './tasks';
import { emptyLogs, type Logs, type Pace, type Schedule, type Settings } from './types';

const DEFAULTS: Settings = {
  durationSec: 120,
  pace: 'standard',
  lang: 'th',
  muted: false,
  showQuestionText: false,
  speechRate: 1,
};

type Phase = 'setup' | 'running' | 'summary';
type Run = { sched: Schedule; pace: Pace; lang: 'th' | 'en' };

const fmt = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function SiapMultitaskTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<Partial<Settings>>('siapMultitask:settings', DEFAULTS);
  const settings: Settings = { ...DEFAULTS, ...stored };
  const setSettings = (p: Partial<Settings>) => setStored({ ...settings, ...p });
  const seedState = useSeed('siapMultitask:seed');
  const [score, , resetScore] = useTestScore('siap-multitask');
  const speech = useVerbalSpeech(settings.muted, settings.speechRate);

  const [phase, setPhase] = useState<Phase>('setup');
  const [showHelp, setShowHelp] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [t, setT] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [verbal, setVerbal] = useState<Record<number, VerbalState>>({});
  const [lastClick, setLastClick] = useState<{ col: number; row: number; t: number } | null>(null);
  const [lastArrow, setLastArrow] = useState<number | null>(null);
  const [, bump] = useReducer((x: number) => x + 1, 0);

  const logsRef = useRef<Logs>(emptyLogs());
  const startRef = useRef(0);
  const rafRef = useRef(0);
  const runRef = useRef<Run | null>(null);
  const finishedRef = useRef(true);
  const spokenRef = useRef(-1);

  const now = () => performance.now() - startRef.current;

  const finish = useCallback(
    (endMs: number) => {
      const r = runRef.current;
      if (!r || finishedRef.current) return;
      finishedRef.current = true;
      cancelAnimationFrame(rafRef.current);
      speech.cancel();
      const res = scoreSession(r.sched, logsRef.current, Math.min(endMs, r.sched.durationMs), r.pace);
      // Called from a timer callback / click handler, never inside a state updater.
      reportResult('siap-multitask', res.correct, res.total);
      setResult(res);
      setPhase('summary');
    },
    [speech],
  );

  const start = (seed: number) => {
    const sched = buildSchedule(seed, settings.durationSec, settings.pace, new Date().getDay());
    const r: Run = { sched, pace: settings.pace, lang: settings.lang };
    runRef.current = r;
    logsRef.current = emptyLogs();
    finishedRef.current = false;
    spokenRef.current = -1;
    setRun(r);
    setVerbal({});
    setLastClick(null);
    setLastArrow(null);
    setResult(null);
    setT(0);
    speech.engine.prime();
    setPhase('running');
    startRef.current = performance.now();
    const tick = () => {
      if (finishedRef.current) return;
      const el = now();
      if (el >= sched.durationMs) {
        finish(sched.durationMs);
        return;
      }
      setT(el);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(
    () => () => {
      finishedRef.current = true;
      cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const sched = run?.sched;
  const lang = run?.lang ?? settings.lang;
  const logs = logsRef.current;
  const showText = settings.showQuestionText || settings.muted || !speech.engine.supported;

  // Active signals at time t.
  const lamp = sched?.lamps.find((l) => t >= l.t && t <= l.end) ?? null;
  const clickedInWindow = !!lamp && logs.plotClicks.some((c) => c.t >= lamp.t && c.t <= lamp.end);
  const arrowValue = sched?.arrows.find((a) => t >= a.t && t < a.end)?.value ?? sched?.arrows.at(-1)?.value ?? 0;
  const resolved = sched ? resolveGauge(sched.excursions, logs.gaugePresses).resolved : {};
  const report = sched?.reports.find((r) => t >= r.t && t <= r.deadline) ?? null;
  const reported = !!report && logs.gaugeReports.some((g) => g.reportId === report.id);
  const verbalIdx = sched ? sched.verbal.findIndex((v) => t >= v.t && t <= v.deadline) : -1;
  const ev = verbalIdx >= 0 && sched ? sched.verbal[verbalIdx]! : null;

  // Speak each question once, when it becomes active.
  useEffect(() => {
    if (phase !== 'running' || !ev || spokenRef.current === ev.id) return;
    spokenRef.current = ev.id;
    speech.ask(ev.item, lang);
  }, [phase, ev, lang, speech]);

  const stop = () => finish(now());
  const goHome = () => {
    finishedRef.current = true;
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
              <div className="group-hover:text-text">ทำ 5 งานพร้อมกัน · SIAP Multitask</div>
              <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2 font-mono text-xs">
            {phase === 'running' && sched && (
              <span
                className="px-3 py-1.5 rounded-md border border-border bg-bg-card text-text tabular-nums text-sm"
                aria-label="เวลาที่เหลือ"
              >
                {fmt(sched.durationMs - t)}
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
              <button onClick={stop} className="px-3 py-1.5 rounded-md border border-wrong/40 text-wrong hover:bg-wrong/10">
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

      {phase === 'running' && sched && (
        <div className="flex-1 min-h-0 overflow-auto">
          <p className="lg:hidden mx-3 mt-3 rounded-xl border border-accent-warm/40 bg-accent-warm/5 px-3 py-2 text-xs text-text-dim">
            แบบทดสอบนี้ออกแบบสำหรับจอกว้าง (≥ 1024 px) เพื่อเห็นทั้ง 5 งานพร้อมกัน บนจอเล็กงานจะเรียงลงมา ต้องเลื่อนดู
          </p>
          <div className="max-w-[1360px] mx-auto p-3 grid gap-3 grid-cols-1 lg:h-full lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.8fr)_minmax(0,1fr)] lg:grid-rows-2">
            <div className="lg:row-span-2 min-h-0">
              <PlotTask
                lamp={lamp}
                clickedInWindow={clickedInWindow}
                lastClick={lastClick && t - lastClick.t < 1200 ? lastClick : null}
                onPlot={(col, row) => {
                  const at = now();
                  logs.plotClicks.push({ t: at, col, row });
                  setLastClick({ col, row, t: at });
                }}
              />
            </div>
            <div className="min-h-[260px] lg:min-h-0">
              <ArrowTask
                sched={sched}
                t={t}
                value={arrowValue}
                lastEntry={lastArrow}
                onEnter={(value) => {
                  logs.arrowEntries.push({ t: now(), value });
                  setLastArrow(value);
                }}
              />
            </div>
            <div className="min-h-[200px] lg:min-h-0">
              <VerbalTask
                ev={ev}
                index={verbalIdx}
                t={t}
                lang={lang}
                showText={showText}
                state={ev ? verbal[ev.id] : undefined}
                onTyped={(correct) => {
                  if (!ev) return;
                  logs.verbalAnswers.push({ t: now(), id: ev.id, correct, method: 'typed' });
                  setVerbal((v) => ({ ...v, [ev.id]: { result: correct } }));
                }}
                onReveal={() => ev && setVerbal((v) => ({ ...v, [ev.id]: { revealed: true } }))}
                onSelfGrade={(correct) => {
                  if (!ev) return;
                  logs.verbalAnswers.push({ t: now(), id: ev.id, correct, method: 'self' });
                  setVerbal((v) => ({ ...v, [ev.id]: { result: correct } }));
                }}
              />
            </div>
            <div className="min-h-[330px] lg:min-h-0">
              <GaugeTask
                sched={sched}
                t={t}
                resolved={resolved}
                report={report}
                reported={reported}
                onPress={(dir) => {
                  logs.gaugePresses.push({ t: now(), dir });
                  bump();
                }}
                onReport={(zone, pos) => {
                  if (!report) return;
                  logs.gaugeReports.push({ t: now(), reportId: report.id, zone, pos });
                  bump();
                }}
              />
            </div>
            <div className="min-h-[240px] lg:min-h-0">
              <MathTask
                items={sched.math}
                answers={logs.mathAnswers}
                onAnswer={(id, value) => {
                  if (value !== null) logs.mathAnswers.push({ t: now(), id, value });
                  bump();
                }}
              />
            </div>
          </div>
        </div>
      )}

      {phase === 'summary' && result && run && (
        <Summary
          result={result}
          sched={run.sched}
          logs={logsRef.current}
          lang={run.lang}
          onHome={goHome}
          onSetup={() => setPhase('setup')}
          onAgain={startFresh}
          onReplay={replay}
        />
      )}
    </div>
  );
}

// ── setup ────────────────────────────────────────────────────────────────────

function Setup({
  settings,
  setSettings,
  onStart,
  onHelp,
  ttsSupported,
  seedBar,
}: {
  settings: Settings;
  setSettings: (p: Partial<Settings>) => void;
  onStart: () => void;
  onHelp: () => void;
  ttsSupported: boolean;
  seedBar: ReactNode;
}) {
  return (
    <div className="flex-1 min-h-0 overflow-auto">
      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center">
          <h1 className="font-display text-2xl md:text-3xl font-medium text-text mb-2">ทำ 5 งานพร้อมกัน</h1>
          <p className="text-text-dim text-sm">
            SIAP Multitask: พล็อตพิกัด · อ่านเลขบนลูกศร · คิดเลข · คุมเกจ · ตอบคำถามที่ได้ยิน ทั้งหมดพร้อมกัน
            ให้ความสำคัญทุกงานเท่ากัน
          </p>
          <button onClick={onHelp} className="mt-2 font-mono text-[11px] text-accent hover:underline">
            วิธีเล่น →
          </button>
        </div>

        <p className="lg:hidden rounded-xl border border-accent-warm/40 bg-accent-warm/5 px-3 py-2 text-xs text-text-dim">
          แนะนำให้ทำบนคอมพิวเตอร์หรือแท็บเล็ตแนวนอน (จอ ≥ 1024 px) บนมือถือ 5 งานจะเรียงลงมา ต้องเลื่อนดู
        </p>

        <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-5">
          <Field label="ความยาว">
            <div className="flex flex-wrap gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d.sec}
                  onClick={() => setSettings({ durationSec: d.sec })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg border text-xs transition',
                    settings.durationSec === d.sec
                      ? 'bg-accent text-bg border-accent'
                      : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {d.label} <span className="opacity-70">· {d.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[11px] text-text-dim/70">330 วินาทีคือความยาวตามคำอธิบายของ SIAP รอบสั้นใช้ฝึก</p>
          </Field>

          <Field label="ความถี่เหตุการณ์ (ค่าฝึก)">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PACE_SPEC) as Pace[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setSettings({ pace: p })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg border text-xs transition',
                    settings.pace === p
                      ? 'bg-accent text-bg border-accent'
                      : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {PACE_SPEC[p].label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="ภาษาคำถามเสียง">
            <div className="flex gap-2">
              {(['th', 'en'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setSettings({ lang: l })}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg border text-xs transition',
                    settings.lang === l
                      ? 'bg-accent text-bg border-accent'
                      : 'border-border text-text-dim hover:text-text hover:bg-bg-card-hover',
                  )}
                >
                  {l === 'th' ? 'ไทย' : 'English'}
                </button>
              ))}
            </div>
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

export default SiapMultitaskTest;
