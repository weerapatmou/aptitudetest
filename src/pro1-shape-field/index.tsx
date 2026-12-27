// TG Pro 1 · Shape Scanning, picture format (part 3): a picture densely
// covered with outline shapes of 7 kinds, tilted and overlapping, each with
// an upright label "54M" inside. Each item names a kind and a number; pick
// that shape's letter from 5. 5 pictures × 10 items = 50 items in 6 min,
// strictly in order (no skipping).

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { LogoMark } from '@/shared/LogoMark';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { useSeed } from '@/shared/seed';
import { reportResult } from '@/shared/progress';
import { LEVEL_LABEL, PartSummary, Pro1Setup, pro1Part, type PartProps, type Pro1Level, type Pro1Start } from '@/pro1';
import { LEVEL_HINT } from './difficulty';
import { exportShapeFieldPdf } from './exportPdf';
import { generateSession } from './generate';
import { gradeSession, ROLE_TH, toPartResult, type Outcome } from './grade';
import { HowToPlay } from './HowToPlay';
import { Review } from './Review';
import { Runner, TEST_ID } from './Runner';
import { LEVELS_ORDER, type Level, type Session } from './types';

export { generateSession } from './generate';
export type { Outcome } from './grade';
export { TEST_ID };

const SPEC = pro1Part('shape-scanning');
const SETTINGS_KEY = 'pro1ShapeField:settings';
const SEED_KEY = 'pro1ShapeField:lastSeed';

type Settings = { level: Pro1Level };

/** Accepts anything from localStorage (old versions, garbage) and returns valid settings. */
export function sanitizeSettings(raw: unknown): Settings {
  const lvl = raw && typeof raw === 'object' ? (raw as { level?: unknown }).level : undefined;
  return { level: LEVELS_ORDER.includes(lvl as Pro1Level) ? (lvl as Pro1Level) : 'normal' };
}

/** Generating 5 pictures takes a moment: show a note first, then build after a paint. */
function useSessionBuild(seed: number | null, level: Level) {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => {
    if (seed === null) return;
    setSession(null);
    const t = setTimeout(() => setSession(generateSession(seed, level)), 16);
    return () => clearTimeout(t);
  }, [seed, level]);
  return session;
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
  | { kind: 'run'; mode: 'practice' | 'exam'; level: Level; seed: number; run: number }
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
  const session = useSessionBuild(phase.seed, phase.level);
  if (!session)
    return (
      <Frame onHome={onSetup}>
        <Building />
      </Frame>
    );
  const badge = phase.mode === 'exam' ? 'สอบเสมือนจริง' : `ฝึก · ${LEVEL_LABEL[session.level]}`;
  return <Runner session={session} mode={phase.mode} badge={`${badge} · #${session.seed}`} onHome={onSetup} onFinish={(o) => onFinish(session, o)} />;
}

export function Pro1ShapeFieldTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal' });
  const settings = sanitizeSettings(stored);
  const seedState = useSeed(SEED_KEY);
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const runCount = useRef(0);

  const start = useCallback(
    (s: Pro1Start) => {
      const level: Pro1Level = s.mode === 'practice' ? s.level : 'normal';
      if (s.mode === 'practice') setStored({ level: s.level });
      runCount.current++;
      setPhase({ kind: 'run', mode: s.mode, level, seed: seedState.fresh(), run: runCount.current });
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [seedState, setStored],
  );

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
            ถูก <b>{g.perMin}</b> ข้อ/นาที · กับดักที่หลอกได้มากสุด: <b>{g.top ? ROLE_TH[g.top] : 'ไม่มี'}</b>
          </p>
          <p className="mt-1 text-xs text-text-dim">
            รีวิวบอก 40 ข้อใน 6 นาที รูป 4 แบบ — ชุดนี้ใช้รูปแบบภาพ 5 ภาพ × 10 ข้อ = 50 ข้อในเวลาเท่ากัน (เร็วกว่าเล็กน้อย)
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
            แต่ละภาพเต็มไปด้วย<b>รูปทรงเส้นขอบ 7 แบบ</b> เอียงและซ้อนกัน ทุกรูปมีป้าย <b>เลข 2 หลัก + ตัวอักษร</b> (เช่น 54M) อยู่ข้างใน
            โจทย์ให้รูปกับเลข ให้หาแล้วเลือกตัวอักษร — ภาพละ 10 ข้อ 5 ภาพ ตอบตามลำดับ <b>ห้ามข้ามข้อ</b> (Perceptual speed ในแบตเตอรี SIAP)
          </>
        }
        howTo={
          <div className="space-y-2">
            <HowToPlay />
            <ul className="text-xs text-text-dim">
              {LEVELS_ORDER.map((l) => (
                <li key={l}>
                  <b className="text-text">{LEVEL_LABEL[l]}</b>: {LEVEL_HINT[l]}
                </li>
              ))}
            </ul>
            <button
              onClick={() => exportShapeFieldPdf(generateSession(seedState.fresh(), settings.level))}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim hover:text-text"
            >
              พิมพ์ชุดฝึก (PDF + เฉลย) · {LEVEL_LABEL[settings.level]}
            </button>
          </div>
        }
        onStart={start}
      />
    </Frame>
  );
}

/**
 * One real-format run for the full Pro 1 simulation: 50 items (5 pictures ×
 * 10), 6 min, level normal, no feedback. Calls onFinish once (submit, last
 * answer or time-out), then stays mounted and shows the item-by-item review.
 */
export function ShapeFieldPart({ seed, mode, level, onFinish }: PartProps) {
  const lvl: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const session = useSessionBuild(seed, lvl);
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
  return <Runner session={session} mode={mode} badge={mode === 'simulation' ? 'จำลองสอบ' : undefined} onFinish={handle} />;
}
