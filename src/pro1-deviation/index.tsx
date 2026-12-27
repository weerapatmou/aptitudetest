// TG Pro 1 · Deviation (Perception): two typed lines, LINE A and LINE B
// (FIRST LAST NN:NNNNNN, upper-case typewriter face); count the errors in
// LINE B and answer on a letter scale — A–E on the computer test (E = 4 or
// more), or A–F on paper (F = 5 or more). 47 rows in 6 minutes in the real
// part, as one candidate reported. No skipping, no going back, in every mode.

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import {
  LEVEL_LABEL,
  PartShell,
  PartSummary,
  Pro1Setup,
  makePartResult,
  pro1Part,
  useNoSkipCursor,
  type ItemOutcome,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Start,
} from '@/pro1';
import { LogoMark } from '@/shared/LogoMark';
import { reportResult } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { EXAM_ITEMS, EXAM_SECONDS, LEVELS, LEVEL_HINT } from './difficulty';
import { generateSheet } from './generate';
import { HowToContent, HowToPlay, ScaleTable } from './HowToPlay';
import { MARK_KEYFRAMES } from './RowText';
import { Review } from './Review';
import { SheetRow, useScrollActive, useSheetKeys } from './Sheet';
import { reviewStats } from './stats';
import { exportDeviationPdf } from './exportPdf';
import { SCALES, SCALE_IDS, choiceOf, type Answer, type Scale, type Sheet } from './types';

export const TEST_ID = 'pro1-deviation' as const;
export const SETTINGS_KEY = 'pro1Deviation:settings';
const SPEC = pro1Part('deviation');
const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];

export type Settings = { level: Pro1Level; scale: Scale };

/** Old, partial or garbage settings never crash the page. */
export function sanitizeSettings(raw: unknown): Settings {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { level?: unknown; scale?: unknown }) : {};
  return {
    level: LEVEL_IDS.includes(o.level as Pro1Level) ? (o.level as Pro1Level) : 'normal',
    scale: SCALE_IDS.includes(o.scale as Scale) ? (o.scale as Scale) : 'cbt',
  };
}

/** Fresh seeds for each run (tests replace `next` to get a known sheet). */
export const seedSource = {
  next: (): number => (Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000)) >>> 0,
};

export function practiceSheet(seed: number, level: Pro1Level, scale: Scale = 'cbt'): Sheet {
  return generateSheet(seed, level, LEVELS[level].practiceItems, scale);
}
export function examSheet(seed: number, scale: Scale = 'cbt'): Sheet {
  return generateSheet(seed, 'normal', EXAM_ITEMS, scale);
}

function outcomes(sheet: Sheet, answers: Answer[], ms: number[]): ItemOutcome[] {
  return sheet.items.map((it, i) => {
    const a = answers[i];
    return { correct: a === null || a === undefined ? null : a === choiceOf(it.answer, sheet.scale), ms: ms[i] ?? 0 };
  });
}

/** k = 5 on the computer scale, 6 on paper. */
export function resultOf(sheet: Sheet, answers: Answer[], ms: number[], elapsedSec: number): PartResult {
  const s = reviewStats(sheet.items, answers, sheet.scale);
  return makePartResult('deviation', outcomes(sheet, answers, ms), elapsedSec, SCALES[sheet.scale].k, {
    under: s.under,
    over: s.over,
    scale: sheet.scale,
  });
}

/**
 * Answers strictly in order (kit `useNoSkipCursor`): only the current row
 * takes an answer, and an answer can't be changed. One answer per row even
 * if two keys land before React re-renders. Also keeps per-row times and an
 * always-current copy of the answers for time-outs.
 */
function useOrdered(sheet: Sheet) {
  const n = sheet.items.length;
  const { answers, cursor, answer } = useNoSkipCursor<number>(n);
  const answersRef = useRef<Answer[]>(answers);
  const cursorRef = useRef(cursor);
  const answerRef = useRef(answer);
  answersRef.current = answers;
  cursorRef.current = cursor;
  answerRef.current = answer;
  const takenRef = useRef(-1);
  const msRef = useRef<number[]>(Array(n).fill(0));
  const lastRef = useRef(performance.now());

  /** Answer the current row; returns its index, or null if nothing was taken. */
  const take = useCallback(
    (v: number): number | null => {
      const i = cursorRef.current;
      if (i >= n || takenRef.current >= i) return null;
      takenRef.current = i;
      const now = performance.now();
      msRef.current[i] = Math.round(now - lastRef.current);
      lastRef.current = now;
      answersRef.current = answersRef.current.map((x, j) => (j === i ? v : x));
      answerRef.current(v);
      return i;
    },
    [n],
  );
  return { answers, cursor, take, answersRef, msRef };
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

const Kbd = ({ children }: { children: ReactNode }) => <kbd className="rounded border border-border px-1">{children}</kbd>;

const RuleLine = ({ scale, onHelp }: { scale: Scale; onHelp?: () => void }) => {
  const s = SCALES[scale];
  const last = s.letters[s.letters.length - 1]!;
  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-dim">
      <span>
        LINE B ต่างจาก LINE A กี่จุด · {s.letters.map((L, i) => `${L}=${s.hints[i]}`).join(' ')} · ห้ามข้าม · ห้ามย้อน
      </span>
      <span className="hidden md:inline">
        คีย์บอร์ด: <Kbd>A</Kbd>–<Kbd>{last}</Kbd> หรือ <Kbd>1</Kbd>–<Kbd>{s.letters.length}</Kbd> (ลำดับปุ่ม)
      </span>
      {onHelp && (
        <button onClick={onHelp} className="rounded-full border border-border px-2 py-px text-text-dim hover:text-text" aria-label="How to play">
          วิธีทำ ?
        </button>
      )}
    </div>
  );
};

const stateOf = (i: number, cursor: number) => (i < cursor ? 'done' : i === cursor ? 'current' : 'later');

// ── timed sheet: exam (standalone) and simulation (Part) ─────────────────────

/**
 * The real-format run: 47 rows, 6-minute countdown, answers in order, no
 * changing, no feedback. Rows not reached at time-out are blank. Finishes
 * once (submit or time-out). Afterwards it stays mounted and renders the
 * review (and, standalone, the score card).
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
  const { answers, cursor, take, answersRef, msRef } = useOrdered(sheet);
  const [result, setResult] = useState<PartResult | null>(null);
  const startRef = useRef(performance.now());
  const doneRef = useRef(false);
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
    [sheet, variant, onFinish, answersRef, msRef],
  );

  const submit = () => {
    const blanks = answersRef.current.filter((a) => a === null).length;
    if (blanks > 0 && typeof window !== 'undefined' && !window.confirm(`ยังไม่ได้ตอบ ${blanks} ข้อ ส่งคำตอบเลยไหม? (ข้อที่เหลือนับเป็นไม่ได้ตอบ)`))
      return;
    finish(false);
  };

  const choose = useCallback(
    (v: number) => {
      if (!doneRef.current) take(v);
    },
    [take],
  );

  useSheetKeys({ live, scale: sheet.scale, onChoice: choose });
  useScrollActive(cursor, live);

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={variant === 'exam' ? `สอบเสมือนจริง · ${SCALES[sheet.scale].letters.join('')} · #${sheet.seed}` : 'จำลองสอบ'}
      limitSec={EXAM_SECONDS}
      running={live}
      onExpire={() => finish(true)}
      done={cursor}
      total={n}
      onSubmit={live ? submit : undefined}
      onHome={variant === 'exam' ? onHome : undefined}
      noSkip
    >
      {live ? (
        <div data-sheet className="mx-auto max-w-6xl">
          <RuleLine scale={sheet.scale} />
          <div className="space-y-2">
            {sheet.items.map((it, i) => (
              <SheetRow
                key={i}
                index={i}
                item={it}
                scale={sheet.scale}
                answer={answers[i] ?? null}
                state={stateOf(i, cursor)}
                onPick={i === cursor ? choose : undefined}
              />
            ))}
          </div>
          <div className="mt-5 flex items-center justify-end gap-3">
            {cursor >= n && <span className="text-sm text-text-dim">ตอบครบ {n} ข้อแล้ว</span>}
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
                นับขาด {result.extra?.under ?? 0} ข้อ · นับเกิน {result.extra?.over ?? 0} ข้อ · สเกล {SCALES[sheet.scale].label} — ดูชนิดจุดที่พลาดด้านล่าง
              </p>
            </PartSummary>
          )}
          {variant === 'simulation' && <h1 className="font-display text-2xl">Deviation — เฉลยทีละข้อ</h1>}
          <Review items={sheet.items} answers={answers} scale={sheet.scale} />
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
  const { answers, cursor, take, answersRef, msRef } = useOrdered(sheet);
  const [last, setLast] = useState<number | null>(null);
  const [result, setResult] = useState<PartResult | null>(null);
  const [help, setHelp] = useState(false);
  const startRef = useRef(performance.now());
  const doneRef = useRef(false);
  const live = result === null;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const r = resultOf(sheet, answersRef.current, msRef.current, (performance.now() - startRef.current) / 1000);
    setResult(r);
    onDone?.(r);
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
  }, [sheet, onDone, answersRef, msRef]);

  const choose = useCallback(
    (v: number) => {
      if (doneRef.current || help) return;
      const i = take(v);
      if (i === null) return;
      if (report) reportResult(TEST_ID, v === choiceOf(sheet.items[i]!.answer, sheet.scale) ? 1 : 0, 1);
      setLast(i);
    },
    [take, sheet, report, help],
  );

  useSheetKeys({ live, scale: sheet.scale, onChoice: choose });
  useScrollActive(cursor, live);

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={`ฝึก · ${LEVEL_LABEL[sheet.level]} · ${SCALES[sheet.scale].letters.join('')}`}
      limitSec={null}
      running={live}
      onExpire={() => {}}
      done={cursor}
      total={n}
      onSubmit={live ? finish : undefined}
      submitLabel="จบชุดฝึก"
      onHome={onHome}
      noSkip
    >
      <style>{MARK_KEYFRAMES}</style>
      {help && <HowToPlay onClose={() => setHelp(false)} />}
      {live ? (
        <div data-sheet className="mx-auto max-w-6xl">
          <RuleLine scale={sheet.scale} onHelp={() => setHelp(true)} />
          <p className="mb-3 text-xs text-text-dim">{LEVEL_HINT[sheet.level]} · ตอบแล้วเฉลยทันที ไม่จับเวลาถอยหลัง</p>
          <div className="space-y-2">
            {sheet.items.map((it, i) => (
              <SheetRow
                key={i}
                index={i}
                item={it}
                scale={sheet.scale}
                answer={answers[i] ?? null}
                state={stateOf(i, cursor)}
                reveal={answers[i] !== null && answers[i] !== undefined}
                animate={i === last}
                onPick={i === cursor ? choose : undefined}
              />
            ))}
          </div>
          {cursor >= n && (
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
                  {onSetup && <Btn onClick={onSetup}>เปลี่ยนระดับ / สเกล / สอบเสมือนจริง</Btn>}
                  <Btn onClick={() => exportDeviationPdf(sheet)}>พิมพ์ชุดนี้ (PDF)</Btn>
                </>
              }
            />
          )}
          <Review items={sheet.items} answers={answers} scale={sheet.scale} />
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

/** Computer A–E (default) or the paper A–F scale; persisted. */
function ScaleChooser({ value, onChange }: { value: Scale; onChange: (s: Scale) => void }) {
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
      <div className="font-display text-lg">สเกลคำตอบ</div>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="สเกลคำตอบ">
        {SCALE_IDS.map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={value === s}
            onClick={() => onChange(s)}
            className={clsx(
              'rounded-full border px-3 py-1 text-sm',
              value === s ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
            )}
          >
            {s === 'cbt' ? 'คอมพิวเตอร์ A–E' : 'สเกลกระดาษ A–F'}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <ScaleTable scale={value} />
        <span className="text-xs text-text-dim">
          {value === 'cbt'
            ? 'แบบข้อสอบคอมพิวเตอร์ — E = 4 จุดขึ้นไป (การสอบจำลองเต็มชุดใช้สเกลนี้เสมอ)'
            : 'แบบข้อสอบกระดาษ — F = 5 จุดขึ้นไป · ใช้กับการฝึก สอบเสมือนจริง และ PDF ในหน้านี้'}
        </span>
      </div>
    </div>
  );
}

export function Pro1DeviationTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal', scale: 'cbt' });
  const settings = sanitizeSettings(stored);
  const [run, setRun] = useState<Run | null>(null);
  const [nonce, setNonce] = useState(0);

  const start = useCallback(
    (s: Pro1Start) => {
      const seed = seedSource.next();
      if (s.mode === 'practice') {
        setStored({ level: s.level, scale: settings.scale });
        setRun({ kind: 'practice', level: s.level, sheet: practiceSheet(seed, s.level, settings.scale) });
      } else setRun({ kind: 'exam', sheet: examSheet(seed, settings.scale) });
      setNonce((x) => x + 1);
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [setStored, settings.scale],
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
              เทียบ <strong>LINE A กับ LINE B</strong> — ชื่อ นามสกุล และตัวเลข แล้วตอบว่า LINE B ผิดกี่จุดเป็นตัวอักษร ({SCALES[settings.scale].letters[0]}–{SCALES[settings.scale].letters[SCALES[settings.scale].letters.length - 1]}) —
              วัดความเร็วและความแม่นในการรับรู้รายละเอียด (Perceptual speed ในชุด SIAP) แบบเดียวกับงานตรวจเอกสารการบิน
              เช่น ทะเบียนเครื่อง เลขเที่ยวบิน ชื่อผู้โดยสาร
              <span className="mt-2 block font-medium text-text">ห้ามข้าม · ห้ามย้อน · ห้ามทด</span>
              <span className="block text-text-dim">
                ตอบตามลำดับทีละข้อ ตอบแล้วแก้ไม่ได้ · เคล็ดลับ: กวาดสายตาซ้าย–ขวาเร็ว ๆ เทียบเป็นก้อน อย่าอ่านทีละตัวอักษร
              </span>
            </>
          }
          howTo={
            <div className="space-y-4">
              <ScaleChooser value={settings.scale} onChange={(scale) => setStored({ ...settings, scale })} />
              <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
                <div className="mb-2 font-display text-lg">วิธีนับ</div>
                <HowToContent scaleTable={false} />
                <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
                  {LEVEL_IDS.map((l) => (
                    <li key={l}>
                      <b className="text-text">{LEVEL_LABEL[l]}</b>: {LEVEL_HINT[l]}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          }
          onStart={start}
        />
        <div className="mx-auto mt-4 max-w-3xl text-right">
          <button
            onClick={() => exportDeviationPdf(examSheet(seedSource.next(), settings.scale))}
            className="text-sm text-accent underline-offset-2 hover:underline"
          >
            พิมพ์ชุดฝึกบนกระดาษ 47 ข้อ · {SCALES[settings.scale].letters.join('')} (PDF พร้อมเฉลย)
          </button>
        </div>
      </main>
    </div>
  );
}

// ── Part for the full simulation ─────────────────────────────────────────────

/** The simulation always uses the computer scale (A–E, E = 4 or more). */
export function DeviationPart({ seed, mode, level, onFinish }: PartProps) {
  const sheet = useMemo(
    () => (mode === 'practice' ? practiceSheet(seed, level ?? 'normal', 'cbt') : examSheet(seed, 'cbt')),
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
