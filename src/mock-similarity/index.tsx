// Past-paper format · Similarity: a filled-black pictogram MODEL and five
// near-copies A–E, exactly one identical. 60 rows in 5 minutes on a sheet of
// 3 pages × 20, free navigation as on paper (the booklet's count and time).

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MOCK_SOURCE, mockPart } from '@/mock';
import {
  MOCK_LEVEL_LABEL,
  PartSummary,
  Pro1Setup,
  makePartResult,
  type ItemOutcome,
  type PartProps,
  type PartResult,
  type Pro1Level,
  type Pro1Start,
} from '@/pro1';
import { reportResult, roundFromPart } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { EXAM_ITEMS, EXAM_SECONDS, K, LEVELS, LEVEL_HINT, PAGE_SIZE } from './difficulty';
import { buildSheetAsync, cachedSheet, generateSheet } from './generate';
import { HowToContent, HowToPlay } from './HowToPlay';
import { FLICKER_CSS, Review, RowExplain, missedKinds } from './Review';
import { PageTabs, Row, SheetPage, pageOf, useScrollActive, useSheetKeys } from './Sheet';
import { PlainHeader, Shell } from './Shell';
import { exportSimilarityPdf } from './exportPdf';
import { CHANGE_LABEL, type Answer, type Sheet } from './types';

export const TEST_ID = 'mock-similarity' as const;
export const SETTINGS_KEY = 'mockSimilarity:settings';
const SPEC = mockPart('similarity');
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

export const practiceCount = (level: Pro1Level) => LEVELS[level].practiceItems;

export function practiceSheet(seed: number, level: Pro1Level): Sheet {
  return generateSheet(seed, level, practiceCount(level));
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
  const focal = sheet.items.flatMap((it, i) => (it.focal ? [i] : []));
  const top = missedKinds(sheet.items, answers)[0];
  return makePartResult('similarity', outcomes(sheet, answers, ms), elapsedSec, K, {
    focalRight: focal.filter((i) => answers[i] === sheet.items[i]!.answer).length,
    focalTotal: focal.length,
    ...(top ? { mostMissed: CHANGE_LABEL[top[0]] } : {}),
  });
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

const RuleLine = ({ onHelp, extra }: { onHelp?: () => void; extra?: ReactNode }) => (
  <div className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-dim">
    <span>เลือกตัวที่เหมือนต้นแบบทุกจุด — ตัวอื่นต่าง 1 จุด</span>
    <span className="hidden md:inline">
      <Kbd>A</Kbd>–<Kbd>E</Kbd> หรือ <Kbd>1</Kbd>–<Kbd>5</Kbd> ตอบ · <Kbd>↑</Kbd> <Kbd>↓</Kbd> เลื่อนข้อ · <Kbd>PgUp</Kbd> <Kbd>PgDn</Kbd> เปลี่ยนหน้า
    </span>
    {extra}
    {onHelp && (
      <button onClick={onHelp} className="rounded-full border border-border px-2 py-px text-text-dim hover:text-text" aria-label="How to play">
        วิธีทำ ?
      </button>
    )}
  </div>
);

// ── building a sheet without freezing the page ───────────────────────────────

/** The sheet for (seed, level, count): at once when memoised, else built in slices. */
export function useSheet(seed: number, level: Pro1Level, count: number): { sheet: Sheet | null; done: number } {
  const [state, setState] = useState<{ key: string; sheet: Sheet | null; done: number }>(() => ({
    key: `${seed}:${level}:${count}`,
    sheet: cachedSheet(seed, level, count) ?? null,
    done: 0,
  }));
  const key = `${seed}:${level}:${count}`;
  useEffect(() => {
    if (state.key === key && state.sheet) return;
    let cancelled = false;
    const hit = cachedSheet(seed, level, count);
    if (hit) {
      setState({ key, sheet: hit, done: count });
      return;
    }
    void buildSheetAsync(
      seed,
      level,
      count,
      (done) => !cancelled && setState({ key, sheet: null, done }),
      () => cancelled,
    ).then((sheet) => {
      if (!cancelled && sheet) setState({ key, sheet, done: count });
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? { sheet: state.sheet, done: state.done } : { sheet: null, done: 0 };
}

function Building({ done, total }: { done: number; total: number }) {
  return (
    <div className="mx-auto mt-16 max-w-sm text-center" data-building>
      <p className="text-sm text-text-dim">กำลังสร้างชุดข้อสอบ {total} ข้อ… (นาฬิกายังไม่เริ่ม)</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-border">
        <div className="h-full bg-accent" style={{ width: `${Math.round((done / total) * 100)}%` }} />
      </div>
    </div>
  );
}

// ── timed sheet: exam (standalone) and simulation (Part) ─────────────────────

/**
 * The booklet-format run: 60 rows on 3 pages, 5:00 countdown, free
 * navigation, blanks allowed, answers changeable, no feedback. Finishes once
 * (submit or time-out); afterwards it stays mounted and shows the review
 * (and, standalone, the score card).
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
  const page = pageOf(active);
  const pages = Math.ceil(n / PAGE_SIZE);

  const finish = useCallback(
    (expired: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      const el = expired ? EXAM_SECONDS : Math.min(EXAM_SECONDS, (performance.now() - startRef.current) / 1000);
      const r = resultOf(sheet, answersRef.current, msRef.current, el);
      setResult(r);
      if (variant === 'exam') reportResult(TEST_ID, r.right, r.total, { round: roundFromPart(r, EXAM_SECONDS) });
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
      msRef.current[i] = (msRef.current[i] ?? 0) + Math.round(now - lastRef.current);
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
  const goPage = (p: number) => {
    setActive(p * PAGE_SIZE);
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
  };

  const done = answers.filter((a) => a !== null).length;
  const perPage = Array.from({ length: pages }, (_, p) => answers.slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE).filter((a) => a !== null).length);
  return (
    <Shell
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
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <PageTabs pages={pages} page={page} answered={perPage} onPage={goPage} />
            <RuleLine />
          </div>
          <SheetPage
            items={sheet.items}
            page={page}
            renderRow={(i) => (
              <Row
                key={i}
                index={i}
                item={sheet.items[i]!}
                answer={answers[i] ?? null}
                active={i === active}
                onActivate={() => setActive(i)}
                onPick={(v) => answer(i, v)}
              />
            )}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            {page > 0 ? <Btn onClick={() => goPage(page - 1)}>← หน้า {page}</Btn> : <span />}
            {page < pages - 1 ? (
              <Btn primary onClick={() => goPage(page + 1)}>
                หน้า {page + 2} →
              </Btn>
            ) : (
              <Btn primary onClick={submit}>
                ส่งคำตอบ
              </Btn>
            )}
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl" data-finished>
          {variant === 'exam' && result && (
            <PartSummary
              result={result}
              spec={SPEC}
              source={MOCK_SOURCE}
              actions={
                <>
                  {onAgain && (
                    <Btn primary onClick={onAgain}>
                      สอบอีกชุด
                    </Btn>
                  )}
                  <Btn onClick={() => exportSimilarityPdf(sheet)}>พิมพ์ชุดนี้ (PDF + เฉลย)</Btn>
                  {onHome && <Btn onClick={onHome}>กลับหน้าแรก</Btn>}
                </>
              }
            >
              <SummaryNote result={result} />
            </PartSummary>
          )}
          {variant === 'simulation' && <h1 className="font-display text-2xl">Similarity — เฉลยทีละข้อ</h1>}
          <Review items={sheet.items} answers={answers} />
        </div>
      )}
    </Shell>
  );
}

function SummaryNote({ result }: { result: PartResult }) {
  const fr = Number(result.extra?.focalRight ?? 0);
  const ft = Number(result.extra?.focalTotal ?? 0);
  return (
    <p className="mt-3 text-sm text-text-dim">
      {ft > 0 && (
        <>
          ข้อที่ทุกตัวเลือกต่างกันตรงส่วนเดียว (ต้องเทียบกับต้นแบบ) ถูก {fr} จาก {ft} ข้อ ·{' '}
        </>
      )}
      {result.extra?.mostMissed ? <>จุดต่างที่มองข้ามบ่อยสุด: {String(result.extra.mostMissed)}</> : null}
    </p>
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
  const page = pageOf(active);
  const pages = Math.ceil(n / PAGE_SIZE);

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
  const right = answers.filter((a, i) => a !== null && a === sheet.items[i]!.answer).length;
  const perPage = Array.from({ length: pages }, (_, p) => answers.slice(p * PAGE_SIZE, (p + 1) * PAGE_SIZE).filter((a) => a !== null).length);
  return (
    <Shell
      badge={`ฝึก · ${MOCK_LEVEL_LABEL[sheet.level]}`}
      limitSec={null}
      running={live}
      onExpire={() => {}}
      done={done}
      total={n}
      onSubmit={live ? finish : undefined}
      submitLabel="จบชุดฝึก"
      onHome={onHome}
    >
      <style>{FLICKER_CSS}</style>
      {help && <HowToPlay onClose={() => setHelp(false)} />}
      {live ? (
        <div data-sheet className="mx-auto max-w-3xl">
          <PageTabs pages={pages} page={page} answered={perPage} onPage={(p) => setActive(p * PAGE_SIZE)} />
          <RuleLine onHelp={() => setHelp(true)} extra={<span className="tabular-nums">ถูก {right}/{done}</span>} />
          <p className="mb-2 text-xs text-text-dim">{LEVEL_HINT[sheet.level]} · ตอบแล้วเฉลยทันที วงแดง = จุดที่ต่าง · ไม่จับเวลาถอยหลัง</p>
          <SheetPage
            items={sheet.items}
            page={page}
            columns={1}
            renderRow={(i) => (
              <Row
                key={i}
                index={i}
                item={sheet.items[i]!}
                answer={answers[i] ?? null}
                active={i === active}
                reveal={answers[i] !== null}
                locked={answers[i] !== null}
                onActivate={() => setActive(i)}
                onPick={(v) => answer(i, v)}
              >
                {/* Feedback stays under every miss and under the latest answer. */}
                {answers[i] !== null && (i === last || answers[i] !== sheet.items[i]!.answer) && (
                  <RowExplain item={sheet.items[i]!} answer={answers[i] ?? null} />
                )}
              </Row>
            )}
          />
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
              source={MOCK_SOURCE}
              actions={
                <>
                  {onAgain && (
                    <Btn primary onClick={onAgain}>
                      ฝึกอีกชุด
                    </Btn>
                  )}
                  {onSetup && <Btn onClick={onSetup}>เปลี่ยนระดับ / สอบเสมือนจริง</Btn>}
                  <Btn onClick={() => exportSimilarityPdf(sheet)}>พิมพ์ชุดนี้ (PDF)</Btn>
                </>
              }
            >
              <SummaryNote result={result} />
            </PartSummary>
          )}
          <Review items={sheet.items} answers={answers} />
        </div>
      )}
    </Shell>
  );
}

// ── runs that wait for their sheet ───────────────────────────────────────────

function PracticeGate({ seed, level, ...rest }: { seed: number; level: Pro1Level } & Omit<Parameters<typeof PracticeRun>[0], 'sheet'>) {
  const { sheet, done } = useSheet(seed, level, practiceCount(level));
  if (!sheet)
    return (
      <div className="min-h-screen bg-bg text-text">
        <PlainHeader onHome={rest.onHome} />
        <Building done={done} total={practiceCount(level)} />
      </div>
    );
  return <PracticeRun sheet={sheet} {...rest} />;
}

function TimedGate({ seed, ...rest }: { seed: number } & Omit<Parameters<typeof TimedRun>[0], 'sheet'>) {
  const { sheet, done } = useSheet(seed, 'normal', EXAM_ITEMS);
  if (!sheet)
    return (
      <div className="min-h-screen bg-bg text-text">
        <PlainHeader onHome={rest.variant === 'exam' ? rest.onHome : undefined} />
        <Building done={done} total={EXAM_ITEMS} />
      </div>
    );
  return <TimedRun sheet={sheet} {...rest} />;
}

// ── standalone page ──────────────────────────────────────────────────────────

type Run = { kind: 'practice'; level: Pro1Level; seed: number } | { kind: 'exam'; seed: number };

export function MockSimilarityTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal' });
  const settings = sanitizeSettings(stored);
  const [run, setRun] = useState<Run | null>(null);
  const [nonce, setNonce] = useState(0);

  const start = useCallback(
    (s: Pro1Start) => {
      const seed = seedSource.next();
      if (s.mode === 'practice') {
        setStored({ level: s.level });
        setRun({ kind: 'practice', level: s.level, seed });
      } else setRun({ kind: 'exam', seed });
      setNonce((x) => x + 1);
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [setStored],
  );
  const noop = useCallback(() => {}, []);

  if (run?.kind === 'practice')
    return (
      <PracticeGate
        key={nonce}
        seed={run.seed}
        level={run.level}
        onAgain={() => start({ mode: 'practice', level: run.level })}
        onSetup={() => setRun(null)}
        onHome={onHome}
      />
    );
  if (run?.kind === 'exam')
    return <TimedGate key={nonce} seed={run.seed} variant="exam" onFinish={noop} onHome={onHome} onAgain={() => start({ mode: 'exam' })} />;

  return (
    <div className="min-h-screen bg-bg text-text">
      <PlainHeader onHome={onHome} />
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-8 md:py-8">
        <Pro1Setup
          title="Similarity"
          thai={SPEC.thai}
          spec={SPEC}
          pill="ข้อสอบเก่า"
          source={MOCK_SOURCE}
          levelLabels={MOCK_LEVEL_LABEL}
          defaultLevel={settings.level}
          intro={
            <>
              รูปสัญลักษณ์สีดำ<strong>ต้นแบบ</strong>กับ 5 รูปที่เกือบเหมือน หา<strong>รูปเดียวที่เหมือนทุกจุด</strong> — วัดความเร็วในการรับรู้และเปรียบเทียบภาพ
              (Perceptual speed ในชุด SIAP) แบบเดียวกับการกวาดตาตรวจหน้าปัดและสัญลักษณ์บนจอในห้องนักบิน · รูปแบบ จำนวนข้อ และเวลาตามไฟล์ข้อสอบเก่า (
              {EXAM_ITEMS} ข้อ {EXAM_SECONDS / 60} นาที) ทุกรูปสร้างขึ้นใหม่ ไม่ได้คัดลอกจากไฟล์
              <span className="mt-1 block text-xs text-text-dim">{MOCK_SOURCE}</span>
            </>
          }
          howTo={
            <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
              <div className="mb-2 font-display text-lg">วิธีทำ</div>
              <HowToContent />
              <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
                {LEVEL_IDS.map((l) => (
                  <li key={l}>
                    <b className="text-text">{MOCK_LEVEL_LABEL[l]}</b>: {LEVEL_HINT[l]}
                  </li>
                ))}
              </ul>
            </div>
          }
          onStart={start}
        />
        <div className="mx-auto mt-4 max-w-3xl text-right">
          <button
            onClick={() => exportSimilarityPdf(examSheet(seedSource.next()))}
            className="text-sm text-accent underline-offset-2 hover:underline"
          >
            พิมพ์ชุดฝึกบนกระดาษ {EXAM_ITEMS} ข้อ (PDF พร้อมเฉลย)
          </button>
        </div>
      </main>
    </div>
  );
}

// ── Part for a full simulation ───────────────────────────────────────────────

export function SimilarityPart({ seed, mode, level, onFinish }: PartProps) {
  const finishedRef = useRef(false);
  const once = useCallback(
    (r: PartResult) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinish(r);
    },
    [onFinish],
  );
  // One run per mount.
  const lv = useMemo(() => level ?? 'normal', []); // eslint-disable-line react-hooks/exhaustive-deps
  if (mode === 'practice') return <PracticeGate seed={seed} level={lv} onDone={once} report={false} />;
  return <TimedGate seed={seed} variant={mode === 'exam' ? 'exam' : 'simulation'} onFinish={once} />;
}
