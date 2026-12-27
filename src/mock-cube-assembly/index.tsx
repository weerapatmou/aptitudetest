// Pro 1 · 3D Spatial — cube assembly.
//
// A 3×3×3 cube is cut into three connected parts; every unit cube carries the
// colour of its layer (top light, middle grey, bottom dark). Parts 1 and 2
// are drawn turned; pick the part (A–E, also turned) that completes the cube
// with every colour on its own layer. Format from the mock booklet; 14 items
// on the Pro 1 review's 15:00 (default) or the booklet's 12:00. See
// difficulty.ts for the level spec and generate.ts / verify.ts for the proof
// that exactly one option fits.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import {
  LEVEL_LABEL,
  PRO1_SOURCE,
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
import { MOCK_SOURCE } from '@/mock';
import { LogoMark } from '@/shared/LogoMark';
import { reportResult } from '@/shared/progress';
import { EXAM_CLOCKS, K, LEVEL_HINT, LEVEL_SPEC, PART_ID, TEST_ID, type ExamClock, type SpecId } from './difficulty';
import { generateSession, type AsmItem } from './generate';
import { ItemView } from './ItemView';
import { ReviewPanel } from './ReviewPanel';
import { HowToPlay, HowToText } from './HowToPlay';
import { exportAsmPdf } from './exportPdf';
import { LETTERS } from './review';

export const SPEC = pro1Part(PART_ID);
export const SETTINGS_KEY = 'mockCubeAssembly:settings';
export const SEED_KEY = 'mockCubeAssembly:lastSeed';
/** Both sources: the Pro 1 review (15:00, the part's place in Pro 1) and the mock booklet (format, 12:00). */
export const SOURCE = `${PRO1_SOURCE.split(' — ')[0]} (15 นาที) · ${MOCK_SOURCE.split(' — ')[0]} (รูปแบบข้อ, 12 นาที) — ไม่ใช่ข้อมูลทางการ`;
const LEVELS: Pro1Level[] = ['easy', 'normal', 'hard'];
const CLOCKS: ExamClock[] = ['pro1', 'booklet'];

export type Settings = { level: Pro1Level; clock: ExamClock };

/** Old or garbage localStorage → safe settings. */
export function sanitizeSettings(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' ? (raw as { level?: unknown; clock?: unknown }) : {};
  return {
    level: LEVELS.includes(o.level as Pro1Level) ? (o.level as Pro1Level) : 'normal',
    clock: CLOCKS.includes(o.clock as ExamClock) ? (o.clock as ExamClock) : 'pro1',
  };
}

function readSettings(): Settings {
  try {
    return sanitizeSettings(JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? 'null'));
  } catch {
    return sanitizeSettings(null);
  }
}
function saveSettings(s: Settings) {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {
    /* storage full or blocked: settings just don't persist */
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

const KEY_INDEX: Record<string, number> = { a: 0, b: 1, c: 2, d: 3, e: 4, '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 };

/** A–E / 1–5 pick, ← → move, Enter next. Only while `active`. */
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
export function AsmRun({
  items,
  limitSec,
  badge,
  onHome,
  onFinish,
  after,
}: {
  items: AsmItem[];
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

/** Every item revealed, with its teaching review (animations start paused, shown assembled). */
export function ReviewList({ items, answers }: { items: AsmItem[]; answers: (number | null)[] }) {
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
  items: AsmItem[];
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
          source={SOURCE}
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
          <p className="mt-3 text-xs text-text-dim">
            ฝึกระดับ {LEVEL_LABEL[level]} — {LEVEL_HINT[level]}
          </p>
        </PartSummary>
      ) : (
        <div data-practice>
          <ItemBar index={idx} total={n} extra={<span className="font-mono text-[11px] text-text-dim">ถูก {right}/{done}</span>} />
          <div id={`q-${idx}`}>
            <ItemView key={items[idx]!.id} item={items[idx]!} selected={answers[idx] ?? null} revealed={checked} locked={checked} onSelect={pick} />
            {checked && <ReviewPanel key={`rv-${idx}`} item={items[idx]!} selected={answers[idx] ?? null} autoPlay={!reduced} />}
          </div>
          <div className="mt-3 flex justify-end">
            <button onClick={next} disabled={!checked} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-40">
              {idx + 1 >= n ? 'ดูสรุป →' : 'ข้อต่อไป →'}
            </button>
          </div>
        </div>
      )}
    </PartShell>
  );
}

// ---- Standalone page -------------------------------------------------------------

type Phase = { kind: 'setup' } | { kind: 'practice'; level: Pro1Level; seed: number } | { kind: 'exam'; clock: ExamClock; seed: number };

/** Exam clock picker, shown above the start cards. */
function ClockPicker({ clock, onChange }: { clock: ExamClock; onChange: (c: ExamClock) => void }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4">
      <div className="text-sm font-medium">เวลาสอบเสมือนจริง</div>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="เวลาสอบ">
        {CLOCKS.map((c) => (
          <button
            key={c}
            role="radio"
            aria-checked={clock === c}
            onClick={() => onChange(c)}
            className={clsx(
              'rounded-full border px-3 py-1 text-sm',
              clock === c ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
            )}
          >
            {EXAM_CLOCKS[c].label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-text-dim">{EXAM_CLOCKS[clock].note}</p>
    </div>
  );
}

export function MockCubeAssemblyTest({ onHome }: { onHome?: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const [help, setHelp] = useState(false);
  const [settings, setSettings] = useState<Settings>(readSettings);

  const update = (s: Settings) => {
    setSettings(s);
    saveSettings(s);
  };

  const launch = (s: Pro1Start) => {
    const seed = freshSeed();
    try {
      window.localStorage.setItem(SEED_KEY, JSON.stringify(seed));
    } catch {
      /* ignore */
    }
    if (s.mode === 'practice') {
      update({ ...settings, level: s.level });
      setPhase({ kind: 'practice', level: s.level, seed });
    } else setPhase({ kind: 'exam', clock: settings.clock, seed });
    toTop();
  };

  const items = useMemo(() => {
    if (phase.kind === 'practice') return generateSession(phase.seed, SPEC.items, LEVEL_SPEC[phase.level]);
    if (phase.kind === 'exam') return generateSession(phase.seed, SPEC.items, EXAM_CLOCKS[phase.clock].spec);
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
  if (phase.kind === 'exam') {
    const secs = EXAM_CLOCKS[phase.clock].seconds;
    return (
      <AsmRun
        key={phase.seed}
        items={items}
        limitSec={secs}
        badge={`สอบเสมือนจริง · ${EXAM_CLOCKS[phase.clock].label}`}
        onHome={onHome}
        onFinish={onExamFinish}
        after={(r) => (
          <PartSummary
            result={r}
            spec={{ ...SPEC, seconds: secs }}
            source={SOURCE}
            actions={
              <>
                <button onClick={() => launch({ mode: 'exam' })} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                  สอบอีกครั้ง
                </button>
                <button onClick={() => setPhase({ kind: 'setup' })} className={navBtn}>
                  กลับหน้าเริ่ม
                </button>
                <button onClick={() => exportAsmPdf(items)} className={navBtn}>
                  PDF ชุดนี้ + เฉลย
                </button>
              </>
            }
          />
        )}
      />
    );
  }

  const examSpec = { ...SPEC, seconds: EXAM_CLOCKS[settings.clock].seconds };
  return (
    <div className="min-h-screen bg-bg text-text">
      <HowToPlay open={help} onClose={() => setHelp(false)} />
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex min-w-0 items-center gap-3 rounded-md px-1 -mx-1 hover:bg-bg-card-hover transition disabled:cursor-default"
          >
            <LogoMark />
            <div className="min-w-0 font-mono text-xs text-text-dim leading-tight text-left">
              <div className="truncate group-hover:text-text">
                Pro 1 · {SPEC.title} · {SPEC.thai}
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => exportAsmPdf(generateSession(freshSeed(), SPEC.items, LEVEL_SPEC[settings.level]))}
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
          title={`${SPEC.title} · Cube Assembly`}
          thai={SPEC.thai}
          spec={examSpec}
          source={SOURCE}
          defaultLevel={settings.level}
          intro={
            <p>
              ลูกบาศก์ 3×3×3 ถูกตัดเป็น 3 ชิ้น ทุกก้อนมีสีตามชั้น (บนอ่อน กลางเทา ล่างเข้ม) โจทย์ให้ชิ้นที่ 1 และ 2 ที่ถูกหมุนมา
              ให้เลือกชิ้นที่ 3 จาก 5 ตัวเลือกที่ประกอบแล้วได้ลูกบาศก์ครบ และทุกสีอยู่ชั้นของตัวเอง — ฝึกการหมุนและประกอบภาพ 3 มิติในใจ
              (SIAP: spatial ability)
            </p>
          }
          howTo={
            <div className="grid gap-3">
              <details className="rounded-2xl border border-border bg-bg-card p-4">
                <summary className="cursor-pointer text-sm font-medium">วิธีทำ ตัวหลอก และระดับ</summary>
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
              <ClockPicker clock={settings.clock} onChange={(c) => update({ ...settings, clock: c })} />
            </div>
          }
          onStart={launch}
        />
      </main>
    </div>
  );
}

// ---- Pro 1 simulation part -----------------------------------------------------

/** Spec used by the simulation part at each mode (practice may pick a level). */
export const partSpec = (mode: PartProps['mode'], level?: Pro1Level): SpecId => (mode === 'practice' ? LEVEL_SPEC[level ?? 'normal'] : LEVEL_SPEC.normal);

/** One real-format run (14 items, 15 min, Pro 1 level) for the full simulation. */
export function CubeAssemblyPart({ seed, mode, level, onFinish }: PartProps) {
  const spec = partSpec(mode, level);
  const items = useMemo(() => generateSession(seed, SPEC.items, spec), [seed, spec]);
  return <AsmRun items={items} limitSec={SPEC.seconds} badge={mode === 'simulation' ? 'จำลองสอบ Pro 1' : 'สอบ'} onFinish={onFinish} />;
}

export default MockCubeAssemblyTest;
