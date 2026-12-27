// TG Pro 1 · Deviation (Perception): compare a person's name and number,
// original (left) vs copy (right), and count the errors in the copy (0–4).
// 47 rows in 6 minutes in the real part, as one candidate reported.

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { EXAM_ITEMS, EXAM_SECONDS, K, LEVELS, LEVEL_HINT } from './difficulty';
import { generateSheet } from './generate';
import { HowToContent, HowToPlay } from './HowToPlay';
import { MARK_KEYFRAMES, ensureRowFont } from './RowText';
import { Review } from './Review';
import { SheetHeader, SheetRow, useScrollActive, useSheetKeys } from './Sheet';
import { reviewStats } from './stats';
import { exportDeviationPdf } from './exportPdf';
import type { Answer, Sheet } from './types';

export const TEST_ID = 'pro1-deviation' as const;
export const SETTINGS_KEY = 'pro1Deviation:settings';
const SPEC = pro1Part('deviation');
const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];

export type Settings = { level: Pro1Level };

/** Old, partial or garbage settings never crash the page. */
export function sanitizeSettings(raw: unknown): Settings {
  const lv = raw && typeof raw === 'object' ? (raw as { level?: unknown }).level : undefined;
  return { level: LEVEL_IDS.includes(lv as Pro1Level) ? (lv as Pro1Level) : 'normal' };
}

/** Fresh seeds for each run (tests replace `next` to get a known sheet). */
export const seedSource = {
  next: (): number => (Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000)) >>> 0,
};

export function practiceSheet(seed: number, level: Pro1Level): Sheet {
  return generateSheet(seed, level, LEVELS[level].practiceItems);
}
export function examSheet(seed: number): Sheet {
  return generateSheet(seed, 'normal', EXAM_ITEMS);
}

function outcomes(sheet: Sheet, answers: Answer[], ms: number[]): ItemOutcome[] {
  return sheet.items.map((it, i) => ({
    correct: answers[i] === null || answers[i] === undefined ? null : answers[i] === it.answer,
    ms: ms[i] ?? 0,
  }));
}

function resultOf(sheet: Sheet, answers: Answer[], ms: number[], elapsedSec: number): PartResult {
  const s = reviewStats(sheet.items, answers);
  return makePartResult('deviation', outcomes(sheet, answers, ms), elapsedSec, K, { under: s.under, over: s.over });
}

const Btn = ({ onClick, children, primary }: { onClick: () => void; children: ReactNode; primary?: boolean }) => (
  <button
    onClick={onClick}
    className={
      primary
        ? 'rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90'
        : 'rounded-lg border border-border bg-bg-card px-4 py-2 text-sm text-text hover:border-accent hover:text-accent'
    }
  >
    {children}
  </button>
);

const RuleLine = ({ onHelp }: { onHelp?: () => void }) => (
  <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-dim">
    <span>นับจุดที่สำเนาต่างจากต้นฉบับ: แทนที่ · หาย · เกิน · สลับ = 1 จุด</span>
    <span className="hidden md:inline">
      คีย์บอร์ด: <kbd className="rounded border border-border px-1">0</kbd>–<kbd className="rounded border border-border px-1">4</kbd> ตอบแล้วไปข้อถัดไป ·{' '}
      <kbd className="rounded border border-border px-1">↑</kbd> <kbd className="rounded border border-border px-1">↓</kbd> เลื่อนข้อ
    </span>
    {onHelp && (
      <button onClick={onHelp} className="rounded-full border border-border px-2 py-px text-text-dim hover:text-text" aria-label="How to play">
        วิธีทำ ?
      </button>
    )}
  </div>
);

// ── timed sheet: exam (standalone) and simulation (Part) ─────────────────────

/**
 * The real-format run: 47 rows, 6-minute countdown, blanks allowed, answers
 * changeable, no feedback. Finishes once (submit or time-out). Afterwards it
 * stays mounted and renders the review (and, standalone, the score card).
 */
function TimedRun({
  sheet,
  variant,
  onFinish,
  onHome,
  onAgain,
}: {
  sheet: Sheet;
  variant: 'exam' | 'simulation';
  onFinish: (r: PartResult) => void;
  onHome?: () => void;
  onAgain?: () => void;
}) {
  const n = sheet.items.length;
  useEffect(ensureRowFont, []);
  const [answers, setAnswers] = useState<Answer[]>(() => Array(n).fill(null));
  const [active, setActive] = useState(0);
  const [result, setResult] = useState<PartResult | null>(null);
  const msRef = useRef<number[]>(Array(n).fill(0));
  const startRef = useRef(performance.now());
  const lastRef = useRef(startRef.current);
  const doneRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const live = result === null;

  const finish = useCallback(
    (expired: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const el = expired ? EXAM_SECONDS : Math.min(EXAM_SECONDS, (performance.now() - startRef.current) / 1000);
      const r = resultOf(sheet, answersRef.current, msRef.current, el);
      setResult(r);
      if (variant === 'exam') reportResult(TEST_ID, r.right, r.total);
      onFinish(r);
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [sheet, variant, onFinish],
  );

  const submit = () => {
    const blanks = answersRef.current.filter((a) => a === null).length;
    if (blanks > 0 && typeof window !== 'undefined' && !window.confirm(`ยังไม่ได้ตอบ ${blanks} ข้อ ส่งคำตอบเลยไหม?`)) return;
    finish(false);
  };

  const answer = useCallback(
    (i: number, v: number) => {
      if (doneRef.current) return;
      const now = performance.now();
      msRef.current[i] = Math.round(now - lastRef.current);
      lastRef.current = now;
      setAnswers((a) => a.map((x, j) => (j === i ? v : x)));
      setActive(Math.min(n - 1, i + 1));
    },
    [n],
  );
  const clear = useCallback((i: number) => {
    if (doneRef.current) return;
    setAnswers((a) => a.map((x, j) => (j === i ? null : x)));
  }, []);

  useSheetKeys({ live, count: n, active, setActive, answer, clear });
  useScrollActive(active, live);

  const done = answers.filter((a) => a !== null).length;
  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={variant === 'exam' ? `สอบเสมือนจริง · #${sheet.seed}` : 'จำลองสอบ'}
      limitSec={EXAM_SECONDS}
      running={live}
      onExpire={() => finish(true)}
      done={done}
      total={n}
      onSubmit={live ? submit : undefined}
      onHome={variant === 'exam' ? onHome : undefined}
    >
      {live ? (
        <div data-sheet>
          <RuleLine />
          <SheetHeader />
          <div className="space-y-1.5">
            {sheet.items.map((it, i) => (
              <SheetRow
                key={i}
                index={i}
                item={it}
                answer={answers[i] ?? null}
                active={i === active}
                onActivate={() => setActive(i)}
                onPick={(v) => answer(i, v)}
              />
            ))}
          </div>
          <div className="mt-5 flex justify-end">
            <Btn primary onClick={submit}>
              ส่งคำตอบ
            </Btn>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl" data-finished>
          {variant === 'exam' && result && (
            <PartSummary
              result={result}
              spec={SPEC}
              actions={
                <>
                  {onAgain && (
                    <Btn primary onClick={onAgain}>
                      สอบอีกชุด
                    </Btn>
                  )}
                  <Btn onClick={() => exportDeviationPdf(sheet)}>พิมพ์ชุดนี้ (PDF + เฉลย)</Btn>
                  {onHome && <Btn onClick={onHome}>กลับหน้าแรก</Btn>}
                </>
              }
            >
              <p className="mt-3 text-sm text-text-dim">
                นับขาด {result.extra?.under ?? 0} ข้อ · นับเกิน {result.extra?.over ?? 0} ข้อ — ดูชนิดจุดที่พลาดด้านล่าง
              </p>
            </PartSummary>
          )}
          {variant === 'simulation' && (
            <h1 className="font-display text-2xl">Deviation — เฉลยทีละข้อ</h1>
          )}
          <Review items={sheet.items} answers={answers} />
        </div>
      )}
    </PartShell>
  );
}

// ── practice: chosen level, per-row feedback, no countdown ───────────────────

function PracticeRun({
  sheet,
  onDone,
  onAgain,
  onSetup,
  onHome,
  report = true,
}: {
  sheet: Sheet;
  onDone?: (r: PartResult) => void;
  onAgain?: () => void;
  onSetup?: () => void;
  onHome?: () => void;
  report?: boolean;
}) {
  const n = sheet.items.length;
  useEffect(ensureRowFont, []);
  const [answers, setAnswers] = useState<Answer[]>(() => Array(n).fill(null));
  const [active, setActive] = useState(0);
  const [last, setLast] = useState<number | null>(null);
  const [result, setResult] = useState<PartResult | null>(null);
  const [help, setHelp] = useState(false);
  const msRef = useRef<number[]>(Array(n).fill(0));
  const startRef = useRef(performance.now());
  const lastRef = useRef(startRef.current);
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const doneRef = useRef(false);
  const live = result === null;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const r = resultOf(sheet, answersRef.current, msRef.current, (performance.now() - startRef.current) / 1000);
    setResult(r);
    onDone?.(r);
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
  }, [sheet, onDone]);

  const answer = useCallback(
    (i: number, v: number) => {
      if (doneRef.current || answersRef.current[i] !== null) return;
      const now = performance.now();
      msRef.current[i] = Math.round(now - lastRef.current);
      lastRef.current = now;
      if (report) reportResult(TEST_ID, v === sheet.items[i]!.answer ? 1 : 0, 1);
      const next = answersRef.current.map((x, j) => (j === i ? v : x));
      answersRef.current = next;
      setAnswers(next);
      setLast(i);
      const after = next.findIndex((a, j) => a === null && j > i);
      const any = next.findIndex((a) => a === null);
      setActive(after >= 0 ? after : any >= 0 ? any : i);
    },
    [sheet, report],
  );

  useSheetKeys({ live, count: n, active, setActive, answer });
  useScrollActive(active, live);

  const done = answers.filter((a) => a !== null).length;
  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={`ฝึก · ${LEVEL_LABEL[sheet.level]}`}
      limitSec={null}
      running={live}
      onExpire={() => {}}
      done={done}
      total={n}
      onSubmit={live ? finish : undefined}
      submitLabel="จบชุดฝึก"
      onHome={onHome}
    >
      <style>{MARK_KEYFRAMES}</style>
      {help && <HowToPlay onClose={() => setHelp(false)} />}
      {live ? (
        <div data-sheet className="mx-auto max-w-5xl">
          <RuleLine onHelp={() => setHelp(true)} />
          <p className="mb-3 text-xs text-text-dim">{LEVEL_HINT[sheet.level]} · ตอบแล้วเฉลยทันที ไม่จับเวลาถอยหลัง</p>
          <SheetHeader />
          <div className="space-y-1.5">
            {sheet.items.map((it, i) => (
              <SheetRow
                key={i}
                index={i}
                item={it}
                answer={answers[i] ?? null}
                active={i === active}
                reveal={answers[i] !== null}
                animate={i === last}
                locked={answers[i] !== null}
                onActivate={() => setActive(i)}
                onPick={(v) => answer(i, v)}
              />
            ))}
          </div>
          {done === n && (
            <div className="mt-5 flex justify-end">
              <Btn primary onClick={finish}>
                ดูสรุปผล →
              </Btn>
            </div>
          )}
        </div>
      ) : (
        <div className="mx-auto max-w-4xl" data-finished>
          {result && (
            <PartSummary
              result={result}
              spec={SPEC}
              actions={
                <>
                  {onAgain && (
                    <Btn primary onClick={onAgain}>
                      ฝึกอีกชุด
                    </Btn>
                  )}
                  {onSetup && <Btn onClick={onSetup}>เปลี่ยนระดับ / สอบเสมือนจริง</Btn>}
                  <Btn onClick={() => exportDeviationPdf(sheet)}>พิมพ์ชุดนี้ (PDF)</Btn>
                </>
              }
            />
          )}
          <Review items={sheet.items} answers={answers} />
        </div>
      )}
    </PartShell>
  );
}

// ── standalone page ──────────────────────────────────────────────────────────

type Run = { kind: 'practice'; level: Pro1Level; sheet: Sheet } | { kind: 'exam'; sheet: Sheet };

function SetupHeader({ onHome }: { onHome?: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-3 py-3 md:px-8">
        <button onClick={onHome} aria-label="Back to home" className="group -mx-1 flex items-center gap-3 rounded-md px-1 transition hover:bg-bg-card-hover">
          <LogoMark />
          <div className="text-left font-mono text-xs leading-tight text-text-dim">
            <div className="group-hover:text-text">Pro 1 · Deviation · {SPEC.thai}</div>
            <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>
          </div>
        </button>
      </div>
    </header>
  );
}

export function Pro1DeviationTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal' });
  const settings = sanitizeSettings(stored);
  const [run, setRun] = useState<Run | null>(null);
  const [nonce, setNonce] = useState(0);
  useEffect(ensureRowFont, []);

  const start = useCallback(
    (s: Pro1Start) => {
      const seed = seedSource.next();
      if (s.mode === 'practice') {
        setStored({ level: s.level });
        setRun({ kind: 'practice', level: s.level, sheet: practiceSheet(seed, s.level) });
      } else setRun({ kind: 'exam', sheet: examSheet(seed) });
      setNonce((x) => x + 1);
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [setStored],
  );
  const noop = useCallback(() => {}, []);

  if (run?.kind === 'practice')
    return (
      <PracticeRun
        key={nonce}
        sheet={run.sheet}
        onAgain={() => start({ mode: 'practice', level: run.level })}
        onSetup={() => setRun(null)}
        onHome={onHome}
      />
    );
  if (run?.kind === 'exam')
    return <TimedRun key={nonce} sheet={run.sheet} variant="exam" onFinish={noop} onHome={onHome} onAgain={() => start({ mode: 'exam' })} />;

  return (
    <div className="min-h-screen bg-bg text-text">
      <SetupHeader onHome={onHome} />
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-8 md:py-8">
        <Pro1Setup
          title="Deviation"
          thai={SPEC.thai}
          spec={SPEC}
          defaultLevel={settings.level}
          intro={
            <>
              เทียบ<strong>ชื่อคนกับตัวเลข</strong> ต้นฉบับ (ซ้าย) กับสำเนา (ขวา) แล้วตอบว่าสำเนาผิดกี่จุด 0–4 —
              วัดความเร็วและความแม่นในการรับรู้รายละเอียด (Perceptual speed ในชุด SIAP) แบบเดียวกับงานตรวจเอกสารการบิน เช่น
              ทะเบียนเครื่อง เลขเที่ยวบิน ชื่อผู้โดยสาร
            </>
          }
          howTo={
            <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
              <div className="mb-2 font-display text-lg">วิธีนับ</div>
              <HowToContent />
              <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
                {LEVEL_IDS.map((l) => (
                  <li key={l}>
                    <b className="text-text">{LEVEL_LABEL[l]}</b>: {LEVEL_HINT[l]}
                  </li>
                ))}
              </ul>
            </div>
          }
          onStart={start}
        />
        <div className="mx-auto mt-4 max-w-3xl text-right">
          <button
            onClick={() => exportDeviationPdf(examSheet(seedSource.next()))}
            className="text-sm text-accent underline-offset-2 hover:underline"
          >
            พิมพ์ชุดฝึกบนกระดาษ 47 ข้อ (PDF พร้อมเฉลย)
          </button>
        </div>
      </main>
    </div>
  );
}

// ── Part for the full simulation ─────────────────────────────────────────────

export function DeviationPart({ seed, mode, level, onFinish }: PartProps) {
  const sheet = useMemo(
    () => (mode === 'practice' ? practiceSheet(seed, level ?? 'normal') : examSheet(seed)),
    // One sheet per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const finishedRef = useRef(false);
  const once = useCallback(
    (r: PartResult) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(r);
    },
    [onFinish],
  );
  if (mode === 'practice') return <PracticeRun sheet={sheet} onDone={once} report={false} />;
  return <TimedRun sheet={sheet} variant={mode === 'exam' ? 'exam' : 'simulation'} onFinish={once} />;
}
