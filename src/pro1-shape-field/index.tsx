// TG Pro 1 · Shape Scanning, picture format (part 3): a picture densely
// covered with outline shapes, tilted and overlapping by level, each with an
// upright label "54M" inside. Each item (a card: the kind's outline with the
// number inside) asks for that shape's letter. 50 items in 6 min, strictly in
// order (no skipping), in one of three answer layouts:
// - strip (default): 5 wide strips, each with its 10 cards below; type the letter;
// - sheet: one tall picture with all 50 cards in 4 columns; type the letter;
// - choice (round 5): 5 pictures × 10, pick the letter from 5 buttons.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { useSeed } from '@/shared/seed';
import { reportResult } from '@/shared/progress';
import { LEVEL_LABEL, PartSummary, Pro1Setup, pro1Part, type PartProps, type Pro1Level, type Pro1Start } from '@/pro1';
import clsx from 'clsx';
import { LAYOUT_LEVEL_HINT, LAYOUT_NOTE, LAYOUT_TH, LEVEL_HINT } from './difficulty';
import { exportShapeFieldPdf } from './exportPdf';
import { generateSession } from './generate';
import { gradeSession, roleTh, toPartResult, type Outcome } from './grade';
import { HowToPlay } from './HowToPlay';
import { Review } from './Review';
import { Runner, TEST_ID } from './Runner';
import { TypedRunner } from './TypedRunner';
import { ANSWER_LAYOUTS, LEVELS_ORDER, type AnswerLayout, type Level, type Session } from './types';

export { generateSession } from './generate';
export type { Outcome } from './grade';
export type { AnswerLayout } from './types';
export { TEST_ID };

const SPEC = pro1Part('shape-scanning');
const SETTINGS_KEY = 'pro1ShapeField:settings';
const SEED_KEY = 'pro1ShapeField:lastSeed';

type Settings = { level: Pro1Level; layout: AnswerLayout };

/** Accepts anything from localStorage (old versions, garbage) and returns valid settings (round-5 settings had no layout: strip). */
export function sanitizeSettings(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' ? (raw as { level?: unknown; layout?: unknown }) : {};
  return {
    level: LEVELS_ORDER.includes(o.level as Pro1Level) ? (o.level as Pro1Level) : 'normal',
    layout: ANSWER_LAYOUTS.includes(o.layout as AnswerLayout) ? (o.layout as AnswerLayout) : 'strip',
  };
}

/** Generating the pictures takes a moment: show a note first, then build after a paint. */
function useSessionBuild(seed: number | null, level: Level, layout: AnswerLayout) {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    if (seed === null) return;
    setSession(null);
    const t = setTimeout(() => setSession(generateSession(seed, level, layout)), 16);
    return () => clearTimeout(t);
  }, [seed, level, layout]);
  return session;
}

/** The right runner for the session's layout. */
function AnyRunner(props: {
  session: Session;
  mode: 'practice' | 'exam' | 'simulation';
  badge?: string;
  onHome?: () => void;
  onFinish: (o: Outcome) => void;
}) {
  return props.session.layout === 'choice' ? <Runner {...props} /> : <TypedRunner {...props} />;
}

/** Answer-layout picker on the setup screen (practice and exam both use it). */
function LayoutPicker({ value, onChange }: { value: AnswerLayout; onChange: (l: AnswerLayout) => void }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4">
      <div className="font-display text-lg">รูปแบบการตอบ</div>
      <div className="mt-2 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="รูปแบบการตอบ">
        {ANSWER_LAYOUTS.map((l) => (
          <button
            key={l}
            role="radio"
            aria-checked={value === l}
            onClick={() => onChange(l)}
            className={clsx(
              'rounded-xl border px-3 py-2 text-left',
              value === l ? 'border-accent bg-accent/10' : 'border-border hover:border-border-strong',
            )}
          >
            <div className={clsx('text-sm font-medium', value === l ? 'text-accent' : 'text-text')}>{LAYOUT_TH[l]}</div>
            <div className="mt-0.5 text-xs leading-snug text-text-dim">{LAYOUT_NOTE[l]}</div>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-text-dim">ใช้กับทั้งโหมดฝึกและสอบเสมือนจริง · ทุกแบบ 50 ข้อ 6 นาที ห้ามข้ามข้อ</p>
    </div>
  );
}

function Building() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-text-dim" role="status">
      กำลังสร้างภาพ…
    </div>
  );
}

type Phase =
  | { kind: 'setup' }
  | { kind: 'run'; mode: 'practice' | 'exam'; level: Level; layout: AnswerLayout; seed: number; run: number }
  | { kind: 'result'; mode: 'practice' | 'exam'; session: Session; outcome: Outcome };

function Frame({ onHome, children }: { onHome?: () => void; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 md:px-8">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group -mx-1 flex items-center gap-3 rounded-md px-1 transition hover:bg-bg-card-hover disabled:cursor-default"
          >
            <LogoMark />
            <div className="text-left font-mono text-xs leading-tight text-text-dim">
              <div className="group-hover:text-text">
                Pro 1 · {SPEC.title} · {SPEC.thai}
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-8 md:py-8">{children}</main>
    </div>
  );
}

function Run({
  phase,
  onSetup,
  onFinish,
}: {
  phase: Extract<Phase, { kind: 'run' }>;
  onSetup: () => void;
  onFinish: (session: Session, o: Outcome) => void;
}) {
  const session = useSessionBuild(phase.seed, phase.level, phase.layout);
  if (!session)
    return (
      <Frame onHome={onSetup}>
        <Building />
      </Frame>
    );
  const badge = phase.mode === 'exam' ? 'สอบเสมือนจริง' : `ฝึก · ${LEVEL_LABEL[session.level]}`;
  return (
    <AnyRunner
      session={session}
      mode={phase.mode}
      badge={`${badge} · ${LAYOUT_TH[session.layout]} · #${session.seed}`}
      onHome={onSetup}
      onFinish={(o) => onFinish(session, o)}
    />
  );
}

export function Pro1ShapeFieldTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal', layout: 'strip' });
  const settings = sanitizeSettings(stored);
  const seedState = useSeed(SEED_KEY);
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const runCount = useRef(0);

  const start = useCallback(
    (s: Pro1Start) => {
      const level: Pro1Level = s.mode === 'practice' ? s.level : 'normal';
      if (s.mode === 'practice') setStored({ level: s.level, layout: settings.layout });
      runCount.current++;
      setPhase({ kind: 'run', mode: s.mode, level, layout: settings.layout, seed: seedState.fresh(), run: runCount.current });
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [seedState, setStored, settings.layout],
  );
  const setLayout = useCallback((layout: AnswerLayout) => setStored({ level: settings.level, layout }), [setStored, settings.level]);

  const finish = useCallback((session: Session, mode: 'practice' | 'exam', outcome: Outcome) => {
    if (mode === 'exam') reportResult(TEST_ID, gradeSession(session, outcome).right, session.items.length);
    setPhase({ kind: 'result', mode, session, outcome });
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
  }, []);

  if (phase.kind === 'run')
    return <Run key={phase.run} phase={phase} onSetup={() => setPhase({ kind: 'setup' })} onFinish={(session, o) => finish(session, phase.mode, o)} />;

  if (phase.kind === 'result') {
    const { session, outcome, mode } = phase;
    const result = toPartResult(session, outcome);
    const g = gradeSession(session, outcome);
    return (
      <Frame onHome={onHome}>
        <PartSummary
          result={result}
          spec={mode === 'exam' ? SPEC : { ...SPEC, title: `${SPEC.title} · ฝึก ${LEVEL_LABEL[session.level]}` }}
          actions={
            <>
              <button
                onClick={() => start(mode === 'exam' ? { mode: 'exam' } : { mode: 'practice', level: session.level })}
                className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:opacity-90"
              >
                ทำชุดใหม่
              </button>
              <button onClick={() => setPhase({ kind: 'setup' })} className="rounded-lg border border-border px-3 py-1.5 text-sm">
                กลับหน้าตั้งค่า
              </button>
              <button onClick={() => exportShapeFieldPdf(session)} className="rounded-lg border border-border px-3 py-1.5 text-sm">
                PDF ชุดนี้ + เฉลย
              </button>
            </>
          }
        >
          <p className="mt-3 text-sm">
            ถูก <b>{g.perMin}</b> ข้อ/นาที · กับดักที่หลอกได้มากสุด: <b>{g.top ? roleTh(session, g.top) : 'ไม่มี'}</b>
          </p>
          <p className="mt-1 text-xs text-text-dim">
            รูปแบบ {LAYOUT_TH[session.layout]} · รีวิวบอก 40 ข้อใน 6 นาที รูป 4 แบบ — ชุดนี้ 50 ข้อในเวลาเท่ากัน (เร็วกว่าเล็กน้อย)
            {session.layout !== 'choice' && ' · พิมพ์ตอบมี 26 ตัวอักษร คะแนนสูตรแทบไม่หักเดา (k = 26)'}
          </p>
        </PartSummary>
        <Review session={session} outcome={outcome} />
      </Frame>
    );
  }

  return (
    <Frame onHome={onHome}>
      <Pro1Setup
        title={SPEC.title}
        thai={SPEC.thai}
        spec={SPEC}
        defaultLevel={settings.level}
        intro={
          <>
            ภาพเต็มไปด้วย<b>รูปทรงเส้นขอบ</b> (สามเหลี่ยม วงกลม สี่เหลี่ยม หกเหลี่ยม …) ทุกรูปมีป้าย <b>เลข 2 หลัก + ตัวอักษร</b> (เช่น 54M) อยู่ข้างใน
            โจทย์แต่ละข้อเป็นรูปทรงที่มีเลขอยู่ข้างใน ให้หารูปนั้นในภาพแล้ว<b>พิมพ์ตัวอักษร</b>ในป้าย — 50 ข้อ ตอบตามลำดับ <b>ห้ามข้ามข้อ</b> ·
            เลือกได้ 3 รูปแบบ: แถบ 10 ข้อ (ค่าเริ่มต้น), แผ่นเต็ม หรือเลือก 1 ใน 5 (Perceptual speed ในแบตเตอรี SIAP)
          </>
        }
        howTo={
          <div className="space-y-3">
            <HowToPlay layout={settings.layout} />
            <ul className="text-xs text-text-dim">
              {LEVELS_ORDER.map((l) => (
                <li key={l}>
                  <b className="text-text">{LEVEL_LABEL[l]}</b>: {settings.layout === 'choice' ? LEVEL_HINT[l] : LAYOUT_LEVEL_HINT[settings.layout][l]}
                </li>
              ))}
            </ul>
            <button
              onClick={() => exportShapeFieldPdf(generateSession(seedState.fresh(), settings.level, settings.layout))}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:text-text"
            >
              พิมพ์ชุดฝึก (PDF + เฉลย) · {LAYOUT_TH[settings.layout]} · {LEVEL_LABEL[settings.level]}
            </button>
            <LayoutPicker value={settings.layout} onChange={setLayout} />
          </div>
        }
        onStart={start}
      />
    </Frame>
  );
}

/**
 * One real-format run for the full Pro 1 simulation: 50 items in 6 min at
 * level normal, no feedback, in the given answer layout (default `strip`, the
 * one the simulation uses). Calls onFinish once (submit, last answer or
 * time-out), then stays mounted and shows the item-by-item review.
 */
export function ShapeFieldPart({ seed, mode, level, onFinish, layout = 'strip' }: PartProps & { layout?: AnswerLayout }) {
  const lvl: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const session = useSessionBuild(seed, lvl, layout);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const fired = useRef(false);
  const handle = useCallback(
    (o: Outcome) => {
      if (fired.current || !session) return;
      fired.current = true;
      setOutcome(o);
      onFinish(toPartResult(session, o));
    },
    [onFinish, session],
  );
  if (!session) return <Building />;
  if (outcome)
    return (
      <div className="mx-auto max-w-6xl px-3 py-4 md:px-8">
        <h2 className="font-display text-xl">
          {SPEC.title} <span className="text-sm text-text-dim">· {SPEC.thai} · เฉลยรายข้อ</span>
        </h2>
        <Review session={session} outcome={outcome} />
      </div>
    );
  return <AnyRunner session={session} mode={mode} badge={mode === 'simulation' ? 'จำลองสอบ' : undefined} onFinish={handle} />;
}
