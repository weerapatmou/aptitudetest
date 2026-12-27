// Pro 1 · 3D Cube — cube comparison with heavy multi-axis rotation.
//
// A reference cube with six asymmetric glyphs is shown from two opposite
// corners (so every face and its heading is known); four options each show
// one view of a cube, exactly one of them the reference turned. See
// difficulty.ts for the level spec and generate.ts for the verification.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import {
  LEVEL_LABEL,
  PartShell,
  PartSummary,
  Pro1Setup,
  makePartResult,
  pro1Part,
  type ItemOutcome,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Start,
} from '@/pro1';
import { LogoMark } from '@/shared/LogoMark';
import { reportResult } from '@/shared/progress';
import { K, LEVEL_HINT, PART_ID, TEST_ID } from './difficulty';
import { generateSession, type CubeItem } from './generate';
import { ItemView } from './ItemView';
import { ReviewPanel } from './ReviewPanel';
import { HowToPlay, HowToText } from './HowToPlay';
import { exportCubePdf } from './exportPdf';
import { LETTERS } from './review';

// The Pro 1 3D part now points at mock-cube-assembly; this dice-comparison
// version ("· ชุดเดิม") keeps its own id and name.
export const SPEC = {
  ...pro1Part(PART_ID),
  testId: 'pro1-cube-3d',
  title: '3D Cube',
  thai: 'ลูกบาศก์ 3 มิติ',
  siap: 'Spatial ability (3D rotation)',
};
export const SETTINGS_KEY = 'pro1Cube3d:settings';
export const SEED_KEY = 'pro1Cube3d:lastSeed';
const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];

export type Settings = { level: Pro1Level };

/** Old or garbage localStorage → safe settings. */
export function sanitizeSettings(raw: unknown): Settings {
  const lv = raw && typeof raw === 'object' ? (raw as { level?: unknown }).level : undefined;
  return { level: LEVELS.includes(lv as Pro1Level) ? (lv as Pro1Level) : 'normal' };
}

function readSettings(): Settings {
  try {
    return sanitizeSettings(JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? 'null'));
  } catch {
    return sanitizeSettings(null);
  }
}

function freshSeed(): number {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.getRandomValues) return c.getRandomValues(new Uint32Array(1))[0]! >>> 0;
  return (Date.now() * 2654435761) >>> 0;
}

function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

const KEY_INDEX: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };

/** A–D / 1–4 pick, ← → move, Enter next. Only while `active`. */
function useItemKeys(active: boolean, handlers: { pick: (c: number) => void; prev: () => void; next: () => void }) {
  const ref = useRef(handlers);
  ref.current = handlers;
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const k = e.key.toLowerCase();
      if (k in KEY_INDEX) {
        e.preventDefault();
        ref.current.pick(KEY_INDEX[k]!);
      } else if (k === 'arrowleft') ref.current.prev();
      else if (k === 'arrowright' || k === 'enter') {
        e.preventDefault();
        ref.current.next();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active]);
}

function ItemBar({ index, total, extra }: { index: number; total: number; extra?: ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3 min-h-6">
      <div className="font-mono text-xs text-text-dim">
        ข้อ <span className="text-text">{index + 1}</span> / {total}
      </div>
      {extra}
    </div>
  );
}

const navBtn =
  'rounded-lg border border-border px-3 py-2 text-sm text-text-dim hover:text-text hover:bg-bg-card-hover disabled:opacity-40 disabled:cursor-default';

// ---- Timed run (exam and simulation) ----------------------------------------

/**
 * The real format: all items on one clock, free movement between items,
 * answers can change or be left blank, no feedback until submit or time-out.
 * After finishing it stays mounted and shows the full item-by-item review.
 */
export function CubeRun({
  items,
  limitSec,
  badge,
  onHome,
  onFinish,
  after,
}: {
  items: CubeItem[];
  limitSec: number;
  badge: string;
  onHome?: () => void;
  onFinish: (r: PartResult) => void;
  /** Rendered above the review once finished (standalone exam: the score card). */
  after?: (r: PartResult) => ReactNode;
}) {
  const n = items.length;
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [cursor, setCursor] = useState(0);
  const [result, setResult] = useState<PartResult | null>(null);
  const finishedRef = useRef(false);
  const startRef = useRef(performance.now());
  const spent = useRef<number[]>(items.map(() => 0));
  const enteredAt = useRef(performance.now());
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const cursorRef = useRef(cursor);
  cursorRef.current = cursor;

  const leaveItem = () => {
    const now = performance.now();
    spent.current[cursorRef.current] = (spent.current[cursorRef.current] ?? 0) + (now - enteredAt.current);
    enteredAt.current = now;
  };

  const finish = useCallback(
    (expired: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      leaveItem();
      const a = answersRef.current;
      const outcomes: ItemOutcome[] = items.map((it, i) => ({
        correct: a[i] === null || a[i] === undefined ? null : a[i] === it.correctIndex,
        ms: Math.round(spent.current[i] ?? 0),
      }));
      const elapsed = expired ? limitSec : Math.min(limitSec, (performance.now() - startRef.current) / 1000);
      const r = makePartResult(PART_ID, outcomes, elapsed, K);
      setResult(r);
      onFinish(r);
      toTop();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, limitSec, onFinish],
  );

  const submit = () => {
    if (finishedRef.current) return;
    const blanks = answersRef.current.filter((x) => x === null).length;
    if (blanks > 0 && !window.confirm(`ยังไม่ได้ตอบ ${blanks} ข้อ — ส่งคำตอบเลยไหม?`)) return;
    finish(false);
  };

  const go = (i: number) => {
    if (i < 0 || i >= n || i === cursorRef.current) return;
    leaveItem();
    setCursor(i);
  };
  const pick = (c: number) => {
    if (finishedRef.current) return;
    const q = cursorRef.current;
    setAnswers((prev) => prev.map((v, i) => (i === q ? (v === c ? null : c) : v)));
  };

  useItemKeys(!result, { pick, prev: () => go(cursorRef.current - 1), next: () => go(cursorRef.current + 1) });

  const done = answers.filter((x) => x !== null).length;
  const item = items[cursor]!;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={limitSec}
      running={!result}
      onExpire={() => finish(true)}
      done={done}
      total={n}
      onSubmit={result ? undefined : submit}
      onHome={onHome}
    >
      {!result ? (
        <div data-run>
          <ItemBar
            index={cursor}
            total={n}
            extra={
              <div className="flex items-center gap-2 font-mono text-[11px] text-text-dim">
                คำตอบ:
                <span className={answers[cursor] !== null ? 'text-accent' : 'text-text-dim/50'}>
                  {answers[cursor] !== null ? LETTERS[answers[cursor]!] : 'เว้นว่าง'}
                </span>
              </div>
            }
          />
          <div id={`q-${cursor}`}>
            <ItemView item={item} selected={answers[cursor] ?? null} revealed={false} locked={false} onSelect={pick} />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button className={navBtn} onClick={() => go(cursor - 1)} disabled={cursor === 0}>
              ←
            </button>
            <div className="flex flex-1 flex-wrap justify-center gap-1" aria-label="ข้อทั้งหมด">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => go(i)}
                  aria-label={`ไปข้อ ${i + 1}`}
                  aria-current={i === cursor ? 'step' : undefined}
                  className={clsx(
                    'h-7 w-7 rounded-md border font-mono text-[11px] tabular-nums',
                    i === cursor
                      ? 'border-accent bg-accent text-white'
                      : answers[i] !== null
                        ? 'border-accent/40 bg-accent/10 text-accent'
                        : 'border-border text-text-dim hover:bg-bg-card-hover',
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button className={navBtn} onClick={() => go(cursor + 1)} disabled={cursor === n - 1}>
              →
            </button>
          </div>
        </div>
      ) : (
        <div data-finished>
          {after?.(result)}
          <ReviewList items={items} answers={answers} />
        </div>
      )}
    </PartShell>
  );
}

/** Every item revealed, with its teaching review (animations start paused). */
export function ReviewList({ items, answers }: { items: CubeItem[]; answers: (number | null)[] }) {
  return (
    <div className="mt-6 flex flex-col gap-8">
      <h2 className="font-display text-xl">เฉลยทีละข้อ</h2>
      {items.map((it, i) => (
        <section key={it.id} id={`r-${i}`} data-pdf-q={i}>
          <ItemBar index={i} total={items.length} />
          <ItemView item={it} selected={answers[i] ?? null} revealed locked onSelect={() => {}} />
          <ReviewPanel item={it} selected={answers[i] ?? null} autoPlay={false} />
        </section>
      ))}
    </div>
  );
}

// ---- Practice ------------------------------------------------------------------

function PracticeRun({
  items,
  level,
  onHome,
  onAgain,
  onSetup,
}: {
  items: CubeItem[];
  level: Pro1Level;
  onHome?: () => void;
  onAgain: () => void;
  onSetup: () => void;
}) {
  const n = items.length;
  const reduced = !!useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => items.map(() => null));
  const [summary, setSummary] = useState<PartResult | null>(null);
  const startRef = useRef(performance.now());
  const shownAt = useRef(performance.now());
  const spent = useRef<number[]>(items.map(() => 0));
  const checked = answers[idx] !== null;

  const pick = (c: number) => {
    if (summary || answers[idx] !== null) return;
    spent.current[idx] = performance.now() - shownAt.current;
    setAnswers((a) => a.map((v, i) => (i === idx ? c : v)));
    reportResult(TEST_ID, c === items[idx]!.correctIndex ? 1 : 0, 1);
  };
  const finish = () => {
    const outcomes = items.map((it, i) => ({
      correct: answers[i] === null ? null : answers[i] === it.correctIndex,
      ms: Math.round(spent.current[i] ?? 0),
    }));
    setSummary(makePartResult(PART_ID, outcomes, (performance.now() - startRef.current) / 1000, K));
    toTop();
  };
  const next = () => {
    if (!checked) return;
    if (idx + 1 >= n) finish();
    else {
      setIdx(idx + 1);
      shownAt.current = performance.now();
      toTop();
    }
  };
  useItemKeys(!summary, { pick, prev: () => {}, next });

  const done = answers.filter((x) => x !== null).length;
  const right = answers.filter((x, i) => x !== null && x === items[i]!.correctIndex).length;

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={`ฝึก · ${LEVEL_LABEL[level]}`}
      limitSec={null}
      running={!summary}
      onExpire={() => {}}
      done={done}
      total={n}
      onSubmit={summary ? undefined : finish}
      submitLabel="จบการฝึก"
      onHome={onHome}
    >
      {summary ? (
        <PartSummary
          result={summary}
          spec={SPEC}
          actions={
            <>
              <button onClick={onAgain} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                ฝึกอีกชุด
              </button>
              <button onClick={onSetup} className={navBtn}>
                เปลี่ยนระดับ / สอบ
              </button>
            </>
          }
        >
          <p className="mt-3 text-xs text-text-dim">ฝึกระดับ {LEVEL_LABEL[level]} — {LEVEL_HINT[level]}</p>
        </PartSummary>
      ) : (
        <div data-practice>
          <ItemBar
            index={idx}
            total={n}
            extra={<span className="font-mono text-[11px] text-text-dim">ถูก {right}/{done}</span>}
          />
          <div id={`q-${idx}`}>
            <ItemView key={items[idx]!.id} item={items[idx]!} selected={answers[idx] ?? null} revealed={checked} locked={checked} onSelect={pick} />
            {checked && <ReviewPanel key={`rv-${idx}`} item={items[idx]!} selected={answers[idx] ?? null} autoPlay={!reduced} />}
          </div>
          <div className="mt-3 flex justify-end">
            <button
              onClick={next}
              disabled={!checked}
              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
            >
              {idx + 1 >= n ? 'ดูสรุป →' : 'ข้อต่อไป →'}
            </button>
          </div>
        </div>
      )}
    </PartShell>
  );
}

// ---- Standalone page -------------------------------------------------------------

type Phase = { kind: 'setup' } | { kind: 'practice'; level: Pro1Level; seed: number } | { kind: 'exam'; seed: number };

export function Pro1Cube3dTest({ onHome }: { onHome?: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const [help, setHelp] = useState(false);
  const [settings, setSettings] = useState<Settings>(readSettings);

  const launch = (s: Pro1Start) => {
    const seed = freshSeed();
    window.localStorage.setItem(SEED_KEY, JSON.stringify(seed));
    if (s.mode === 'practice') {
      const next = { level: s.level };
      setSettings(next);
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      setPhase({ kind: 'practice', level: s.level, seed });
    } else setPhase({ kind: 'exam', seed });
    toTop();
  };

  const items = useMemo(() => {
    if (phase.kind === 'practice') return generateSession(phase.seed, SPEC.items, phase.level);
    if (phase.kind === 'exam') return generateSession(phase.seed, SPEC.items, 'normal');
    return [];
  }, [phase]);

  const onExamFinish = useCallback((r: PartResult) => reportResult(TEST_ID, r.right, r.total), []);

  if (phase.kind === 'practice')
    return (
      <PracticeRun
        key={phase.seed}
        items={items}
        level={phase.level}
        onHome={onHome}
        onAgain={() => launch({ mode: 'practice', level: phase.level })}
        onSetup={() => setPhase({ kind: 'setup' })}
      />
    );
  if (phase.kind === 'exam')
    return (
      <CubeRun
        key={phase.seed}
        items={items}
        limitSec={SPEC.seconds}
        badge="สอบเสมือนจริง"
        onHome={onHome}
        onFinish={onExamFinish}
        after={(r) => (
          <PartSummary
            result={r}
            spec={SPEC}
            actions={
              <>
                <button onClick={() => launch({ mode: 'exam' })} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                  สอบอีกครั้ง
                </button>
                <button onClick={() => setPhase({ kind: 'setup' })} className={navBtn}>
                  กลับหน้าเริ่ม
                </button>
                <button onClick={() => exportCubePdf(items)} className={navBtn}>
                  PDF ชุดนี้ + เฉลย
                </button>
              </>
            }
          />
        )}
      />
    );

  return (
    <div className="min-h-screen bg-bg text-text">
      <HowToPlay open={help} onClose={() => setHelp(false)} />
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition disabled:cursor-default"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-hover:text-text">Pro 1 · {SPEC.title} · {SPEC.thai}</div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => exportCubePdf(generateSession(freshSeed(), SPEC.items, settings.level))}
              className="rounded-md border border-border bg-bg-card px-2.5 py-1.5 text-xs text-text-dim hover:text-text"
            >
              PDF
            </button>
            <button
              onClick={() => setHelp(true)}
              aria-label="How to play"
              className="rounded-md border border-border bg-bg-card px-2.5 py-1.5 text-xs text-text-dim hover:text-text"
            >
              ?
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-6 md:py-10">
        <Pro1Setup
          title={SPEC.title}
          thai={SPEC.thai}
          spec={SPEC}
          defaultLevel={settings.level}
          intro={
            <p>
              ลูกบาศก์ต้นแบบมีสัญลักษณ์ต่างกัน 6 หน้า ให้ดู 2 มุม (บน-หน้า-ขวา และมองจากใต้: ล่าง-หลัง-ซ้าย)
              แล้วเลือกตัวเลือกเดียวที่เป็นลูกเดิมซึ่งถูกหมุนไปหลายแกน ฝึกการหมุนภาพ 3 มิติในใจ (SIAP: spatial ability)
            </p>
          }
          howTo={
            <details className="rounded-2xl border border-border bg-bg-card p-4">
              <summary className="cursor-pointer text-sm font-medium">วิธีทำและตัวหลอก</summary>
              <div className="mt-3">
                <HowToText />
                <ul className="mt-3 space-y-1 text-xs text-text-dim">
                  {LEVELS.map((l) => (
                    <li key={l}>
                      <span className="text-text">{LEVEL_LABEL[l]}:</span> {LEVEL_HINT[l]}
                    </li>
                  ))}
                </ul>
              </div>
            </details>
          }
          onStart={launch}
        />
      </main>
    </div>
  );
}

// ---- Pro 1 simulation part -----------------------------------------------------

/** One real-format run (14 items, 15 min, level `normal`) for the full simulation. */
export function Cube3dPart({ seed, mode, level, onFinish }: PartProps) {
  const lv: Pro1Level = mode === 'practice' ? (level ?? 'normal') : 'normal';
  const items = useMemo(() => generateSession(seed, SPEC.items, lv), [seed, lv]);
  return <CubeRun items={items} limitSec={SPEC.seconds} badge={mode === 'simulation' ? 'จำลองสอบ Pro 1' : 'สอบ'} onFinish={onFinish} />;
}

export default Pro1Cube3dTest;
