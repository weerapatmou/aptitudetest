// Cube Assembly · Painted (ประกอบลูกบาศก์ทาสีผิว) — an extra practice format.
//
// A 3×3×3 cube is painted blue on its outside, then cut into three parts, so
// the faces that were inside are grey. Parts 1 and 2 are drawn at arbitrary
// 3D rotations, small cubes with gaps between them; pick part 3 among four
// options (also turned) — the one that fills the gap with every blue face
// outward. Exam: 14 items in 15:00. See difficulty.ts for the level spec and
// generate.ts / verify.ts for the proof that exactly one option fits.

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { useReducedMotion } from 'framer-motion';
import { PartShell, PartSummary, Pro1Setup, makePartResult, type ItemOutcome, type PartId, type PartResult, type Pro1Start } from '@/pro1';
import { LogoMark } from '@/shared/LogoMark';
import { reportResult } from '@/shared/progress';
import { EXAM, K, LEVEL_HINT, LEVEL_LABELS, PRACTICE_ITEMS, TEST_ID, type Level } from './difficulty';
import { generateSession, type PaintItem } from './generate';
import { ItemView } from './ItemView';
import { ReviewPanel } from './ReviewPanel';
import { HowToPlay, HowToText } from './HowToPlay';
import { exportPaintPdf } from './exportPdf';
import { LETTERS } from './review';

export const TITLE = 'Cube Assembly · Painted';
export const THAI = 'ประกอบลูกบาศก์ทาสีผิว';
export const SOURCE = 'รูปแบบจากแบบฝึกออนไลน์ที่ผู้ใช้ส่งมา — ไม่ใช่ข้อมูลทางการ';
export const SETTINGS_KEY = 'cubePaintAssembly:settings';
export const SEED_KEY = 'cubePaintAssembly:lastSeed';
/** Not a Pro 1 part: the kit's PartId has no entry for extra tests, so the result carries this test's id. */
const PART_ID = TEST_ID as unknown as PartId;
const SPEC = { title: TITLE, items: EXAM.items, seconds: EXAM.seconds };
const LEVELS: Level[] = ['easy', 'normal', 'hard'];

export type Settings = { level: Level };

/** Old or garbage localStorage → safe settings. */
export function sanitizeSettings(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' ? (raw as { level?: unknown }) : {};
  return { level: LEVELS.includes(o.level as Level) ? (o.level as Level) : 'normal' };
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
    /* storage blocked: settings just don't persist */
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

/**
 * Items for a run, built after the first paint (a session takes about a
 * second: every option is proved wrong by brute force and every drawing is
 * gated), so the page can say it is preparing instead of freezing.
 */
export function useSession(seed: number, n: number, level: Level): PaintItem[] | null {
  const [items, setItems] = useState<{ key: string; list: PaintItem[] } | null>(null);
  const key = `${seed}:${n}:${level}`;
  useEffect(() => {
    const id = setTimeout(() => setItems({ key, list: generateSession(seed, n, level) }), 30);
    return () => clearTimeout(id);
  }, [key, seed, n, level]);
  return items && items.key === key ? items.list : null;
}

function Preparing({ onHome }: { onHome?: () => void }) {
  return (
    <div className="min-h-screen bg-bg text-text flex flex-col items-center justify-center gap-3 p-8" data-preparing>
      <LogoMark />
      <div className="text-sm text-text-dim">กำลังสร้างโจทย์และตรวจว่ามีคำตอบเดียว…</div>
      {onHome && (
        <button onClick={onHome} className="rounded-lg border border-border px-3 py-1.5 text-xs text-text-dim">
          ← กลับหน้าแรก
        </button>
      )}
    </div>
  );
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

// ---- Timed run (exam) ------------------------------------------------------------

/**
 * All items on one clock, free movement between items, answers can change or
 * be left blank, no feedback until submit or time-out; then the review of
 * every item (3D view, no animation).
 */
export function PaintRun({
  items,
  limitSec,
  badge,
  onHome,
  onFinish,
  after,
}: {
  items: PaintItem[];
  limitSec: number;
  badge: string;
  onHome?: () => void;
  onFinish: (r: PartResult) => void;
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
      title={TITLE}
      thai={THAI}
      prefix=""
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

/** Every item revealed, with its review (3D view; the assembly animation is for practice only). */
export function ReviewList({ items, answers }: { items: PaintItem[]; answers: (number | null)[] }) {
  return (
    <div className="mt-6 flex flex-col gap-8">
      <h2 className="font-display text-xl">เฉลยทีละข้อ</h2>
      {items.map((it, i) => (
        <section key={it.id} id={`r-${i}`} data-pdf-q={i}>
          <ItemBar index={i} total={items.length} />
          <ItemView item={it} selected={answers[i] ?? null} revealed locked onSelect={() => {}} />
          <ReviewPanel item={it} selected={answers[i] ?? null} animate={false} autoPlay={false} />
        </section>
      ))}
    </div>
  );
}

// ---- Practice ----------------------------------------------------------------------

function PracticeRun({
  items,
  level,
  onHome,
  onAgain,
  onSetup,
}: {
  items: PaintItem[];
  level: Level;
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
      title={TITLE}
      thai={THAI}
      prefix=""
      badge={`ฝึก · ${LEVEL_LABELS[level]}`}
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
          spec={{ ...SPEC, items: n }}
          source={SOURCE}
          paceLabel="เวลาที่กำหนดเฉลี่ย"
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
            ฝึกระดับ{LEVEL_LABELS[level]} — {LEVEL_HINT[level]} · ข้อสอบเต็มเฉลี่ย {Math.round(EXAM.seconds / EXAM.items)} วินาที/ข้อ
          </p>
        </PartSummary>
      ) : (
        <div data-practice>
          <ItemBar index={idx} total={n} extra={<span className="font-mono text-[11px] text-text-dim">ถูก {right}/{done}</span>} />
          <div id={`q-${idx}`}>
            <ItemView key={items[idx]!.id} item={items[idx]!} selected={answers[idx] ?? null} revealed={checked} locked={checked} onSelect={pick} />
            {checked && <ReviewPanel key={`rv-${idx}`} item={items[idx]!} selected={answers[idx] ?? null} animate autoPlay={!reduced} />}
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

// ---- Standalone page -------------------------------------------------------------------

type Phase = { kind: 'setup' } | { kind: 'practice'; level: Level; seed: number } | { kind: 'exam'; seed: number };

function PracticePhase({ seed, level, onHome, onAgain, onSetup }: { seed: number; level: Level; onHome?: () => void; onAgain: () => void; onSetup: () => void }) {
  const items = useSession(seed, PRACTICE_ITEMS, level);
  if (!items) return <Preparing onHome={onHome} />;
  return <PracticeRun key={seed} items={items} level={level} onHome={onHome} onAgain={onAgain} onSetup={onSetup} />;
}

function ExamPhase({ seed, onHome, onAgain, onSetup }: { seed: number; onHome?: () => void; onAgain: () => void; onSetup: () => void }) {
  const items = useSession(seed, EXAM.items, EXAM.level);
  const onFinish = useCallback((r: PartResult) => reportResult(TEST_ID, r.right, r.total), []);
  if (!items) return <Preparing onHome={onHome} />;
  return (
    <PaintRun
      key={seed}
      items={items}
      limitSec={EXAM.seconds}
      badge="สอบเสมือนจริง · 15:00"
      onHome={onHome}
      onFinish={onFinish}
      after={(r) => (
        <PartSummary
          result={r}
          spec={SPEC}
          source={SOURCE}
          paceLabel="เวลาที่กำหนดเฉลี่ย"
          actions={
            <>
              <button onClick={onAgain} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white">
                สอบอีกครั้ง
              </button>
              <button onClick={onSetup} className={navBtn}>
                กลับหน้าเริ่ม
              </button>
              <button onClick={() => exportPaintPdf(items)} className={navBtn}>
                PDF ชุดนี้ + เฉลย
              </button>
            </>
          }
        />
      )}
    />
  );
}

export function CubePaintAssemblyTest({ onHome }: { onHome?: () => void }) {
  const [phase, setPhase] = useState<Phase>({ kind: 'setup' });
  const [help, setHelp] = useState(false);
  const [settings, setSettings] = useState<Settings>(readSettings);
  const [pdfBusy, setPdfBusy] = useState(false);

  const launch = (s: Pro1Start) => {
    const seed = freshSeed();
    try {
      window.localStorage.setItem(SEED_KEY, JSON.stringify(seed));
    } catch {
      /* ignore */
    }
    if (s.mode === 'practice') {
      const next = { ...settings, level: s.level as Level };
      setSettings(next);
      saveSettings(next);
      setPhase({ kind: 'practice', level: s.level as Level, seed });
    } else setPhase({ kind: 'exam', seed });
    toTop();
  };

  const pdf = () => {
    setPdfBusy(true);
    setTimeout(() => {
      try {
        exportPaintPdf(generateSession(freshSeed(), PRACTICE_ITEMS, settings.level));
      } finally {
        setPdfBusy(false);
      }
    }, 30);
  };

  if (phase.kind === 'practice')
    return (
      <PracticePhase
        key={phase.seed}
        seed={phase.seed}
        level={phase.level}
        onHome={onHome}
        onAgain={() => launch({ mode: 'practice', level: phase.level })}
        onSetup={() => setPhase({ kind: 'setup' })}
      />
    );
  if (phase.kind === 'exam')
    return <ExamPhase key={phase.seed} seed={phase.seed} onHome={onHome} onAgain={() => launch({ mode: 'exam' })} onSetup={() => setPhase({ kind: 'setup' })} />;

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
                {TITLE} · {THAI}
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={pdf}
              disabled={pdfBusy}
              className="rounded-md border border-border bg-bg-card px-2.5 py-1.5 text-xs text-text-dim hover:text-text disabled:opacity-50"
            >
              {pdfBusy ? 'กำลังสร้าง…' : 'PDF'}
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
          title={TITLE}
          thai={THAI}
          spec={SPEC}
          pill="ฝึกเพิ่ม"
          source={SOURCE}
          levelLabels={LEVEL_LABELS}
          defaultLevel={settings.level}
          intro={
            <p>
              ลูกบาศก์ 3×3×3 ทาสีน้ำเงินที่ผิวนอก แล้วตัดเป็น 3 ชิ้น หน้าที่เคยอยู่ด้านในจึงเป็นสีเทา โจทย์ให้ชิ้นที่ 1 และ 2
              ที่หมุนมาแบบ 3 มิติทุกทิศ ให้เลือกชิ้นที่ 3 จาก 4 ตัวเลือกที่เติมช่องว่างได้พอดีและหน้าน้ำเงินหันออกนอกครบ —
              ฝึกการหมุนภาพในใจและการประกอบชิ้นส่วน 3 มิติ (SIAP: spatial ability) · ฝึก {PRACTICE_ITEMS} ข้อ ไม่จับเวลา
              <span className="mt-2 block text-xs text-text-dim">ที่มา: {SOURCE}</span>
            </p>
          }
          howTo={
            <details className="rounded-2xl border border-border bg-bg-card p-4">
              <summary className="cursor-pointer text-sm font-medium">วิธีทำ ตัวหลอก และระดับ</summary>
              <div className="mt-3">
                <HowToText />
                <ul className="mt-3 space-y-1 text-xs text-text-dim">
                  {LEVELS.map((l) => (
                    <li key={l}>
                      <span className="text-text">{LEVEL_LABELS[l]}:</span> {LEVEL_HINT[l]}
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-text-dim">สอบเสมือนจริงใช้ระดับปกติ · ที่มา: {SOURCE}</p>
              </div>
            </details>
          }
          onStart={launch}
        />
      </main>
    </div>
  );
}

export default CubePaintAssemblyTest;
