// Scan Similarity Matching (จับคู่รูปที่เหมือน): two 5×5 grids of outline
// shapes, captions 1–25 and A–Y. 20 shapes appear in both grids; 5 lures in
// each grid are near twins with no partner. Type each pair found ("7S") or
// click one tile in each grid. Exam: 20 pairs in 2:15 / 3:00 / 4:30, score
// = right − wrong. Format imitated from an online practice site the user
// sent; every shape is generated here.

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PartSummary, Pro1Setup, makePartResult, type ItemOutcome, type PartId, type PartResult, type Pro1Start } from '@/pro1';
import { LogoMark } from '@/shared/LogoMark';
import { reportResult } from '@/shared/progress';
import { useLocalStorage } from '@/rotation-puzzle/hooks/useLocalStorage';
import { DEFAULT_SECONDS, ITEMS, LEVELS, TIME_CHOICES } from './difficulty';
import { boardFor, cachedBoard, sessionSeeds } from './generate';
import { HowToContent, HowToPlay } from './HowToPlay';
import { LEVEL_NAME, PILL, SETTINGS_KEY, SOURCE, TEST_ID, THAI, TITLE } from './meta';
import { ReviewBoard } from './Review';
import { BoardRun, type BoardRecord } from './Run';
import { boardScore, type RunMode } from './session';
import { exportBoardPdf } from './exportPdf';
import type { Board, Level } from './types';

export { TEST_ID, SETTINGS_KEY } from './meta';

const LEVEL_IDS: Level[] = ['easy', 'normal', 'hard'];

export type Settings = { level: Level };

/** Old, partial or garbage settings never crash the page. */
export function sanitizeSettings(raw: unknown): Settings {
  const lv = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { level?: unknown }).level : undefined;
  return { level: LEVEL_IDS.includes(lv as Level) ? (lv as Level) : 'normal' };
}

/** Fresh seeds for each run (tests replace `next` to get a known board). */
export const seedSource = {
  next: (): number => (Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000)) >>> 0,
};

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Result over one or more boards. Items = the true pairs; wrong = wrong pairs (see boardScore). */
export function resultOf(records: BoardRecord[]): PartResult {
  const items: ItemOutcome[] = records.flatMap((r) =>
    r.board.pairs.map((p) => ({ correct: r.entries.some((e) => e.correct && e.num === p.num && e.letter === p.letter) ? true : null, ms: 0 })),
  );
  const elapsed = records.reduce((s, r) => s + r.elapsedSec, 0);
  // The kit's PartId names Pro 1 / past-paper parts only; PartSummary never reads it.
  const base = makePartResult(TEST_ID as unknown as PartId, items, elapsed);
  const wrong = records.reduce((s, r) => s + boardScore(r.entries, r.mode, r.wrongTotal).wrong, 0);
  const score = base.right - wrong;
  return {
    ...base,
    wrong,
    attempted: base.right + wrong,
    extra: {
      score,
      secPerRight: base.right > 0 ? Math.round((elapsed / base.right) * 10) / 10 : '—',
      bestStreak: Math.max(0, ...records.map((r) => r.bestStreak)),
    },
  };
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

function PlainHeader({ onHome }: { onHome?: () => void }) {
  return (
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
              {TITLE} · {THAI}
            </div>
            {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
          </div>
        </button>
      </div>
    </header>
  );
}

// ── one run: practice (1 or 2 boards) or exam ─────────────────────────────────

type Run = { kind: 'practice'; level: Level; seed: number } | { kind: 'exam'; seed: number; seconds: number };

function Session({ run, onHome, onAgain, onSetup }: { run: Run; onHome?: () => void; onAgain: () => void; onSetup: () => void }) {
  const mode: RunMode = run.kind;
  const level: Level = run.kind === 'practice' ? run.level : 'normal';
  const seeds = useMemo(() => (run.kind === 'practice' ? sessionSeeds(run.seed, level) : [run.seed]), [run, level]);
  const [records, setRecords] = useState<BoardRecord[]>([]);
  const [help, setHelp] = useState(false);
  const i = records.length;
  // Build the board after a paint (a "building" line shows meanwhile) unless it is cached.
  const [built, setBuilt] = useState<{ i: number; board: Board } | null>(() =>
    seeds.length > 0 && cachedBoard(seeds[0]!, level) ? { i: 0, board: cachedBoard(seeds[0]!, level)! } : null,
  );
  useEffect(() => {
    if (i >= seeds.length || built?.i === i) return;
    const hit = cachedBoard(seeds[i]!, level);
    if (hit) {
      setBuilt({ i, board: hit });
      return;
    }
    const id = window.setTimeout(() => setBuilt({ i, board: boardFor(seeds[i]!, level) }), 30);
    return () => window.clearTimeout(id);
  }, [i, seeds, level, built]);
  const board = i < seeds.length && built?.i === i ? built.board : null;

  const done = useCallback((r: BoardRecord) => {
    reportResult(TEST_ID, Math.max(0, boardScore(r.entries, r.mode, r.wrongTotal).score), ITEMS);
    setRecords((rs) => [...rs, r]);
    if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
  }, []);

  if (i < seeds.length && !board)
    return (
      <div className="min-h-screen bg-bg text-text">
        <PlainHeader onHome={onHome} />
        <p className="mx-auto mt-16 max-w-sm text-center text-sm text-text-dim" data-building>
          กำลังสร้างกระดาน… (นาฬิกายังไม่เริ่ม)
        </p>
      </div>
    );

  if (board)
    return (
      <>
        {help && <HowToPlay onClose={() => setHelp(false)} />}
        <BoardRun
          key={i}
          board={board}
          mode={mode}
          limitSec={run.kind === 'exam' ? run.seconds : null}
          badge={run.kind === 'exam' ? `สอบ · ${fmt(run.seconds)} · #${run.seed}` : `ฝึก · ${LEVEL_NAME[level]}`}
          onDone={done}
          onHome={onHome}
          onHelp={mode === 'practice' ? () => setHelp(true) : undefined}
          boardNo={i + 1}
          boards={seeds.length}
        />
      </>
    );

  const result = resultOf(records);
  const seconds = run.kind === 'exam' ? run.seconds : DEFAULT_SECONDS * records.length;
  const score = Number(result.extra?.score ?? 0);
  return (
    <div className="min-h-screen bg-bg text-text">
      <PlainHeader onHome={onHome} />
      <main className="mx-auto max-w-5xl px-3 py-5 md:px-8 md:py-8" data-finished>
        <PartSummary
          result={result}
          spec={{ title: TITLE, items: ITEMS * records.length, seconds }}
          source={SOURCE}
          paceLabel="เวลาที่กำหนดเฉลี่ย"
          actions={
            <>
              <Btn primary onClick={onAgain}>
                {run.kind === 'exam' ? 'สอบอีกกระดาน' : 'ฝึกอีกชุด'}
              </Btn>
              <Btn onClick={onSetup}>{run.kind === 'exam' ? 'เปลี่ยนเวลา / ไปฝึก' : 'เปลี่ยนระดับ / สอบ'}</Btn>
              <Btn onClick={() => exportBoardPdf(records[0]!.board)}>พิมพ์กระดานนี้ (PDF + เฉลย)</Btn>
              {onHome && <Btn onClick={onHome}>กลับหน้าแรก</Btn>}
            </>
          }
        >
          <p className="mt-3 text-sm" data-score>
            คะแนน (ถูก − ผิด): <b className="tabular-nums">{score}</b> / {ITEMS * records.length}
            {' · '}ความเร็ว: {result.extra?.secPerRight === '—' ? '—' : `${result.extra?.secPerRight} วินาที ต่อคู่ที่ถูก`}
            {mode === 'practice' && <> · ถูกติดกันสูงสุด {result.extra?.bestStreak} คู่</>}
          </p>
          {mode === 'practice' && result.wrong > 0 && <p className="mt-1 text-xs text-text-dim">ตอนฝึก ผิดนับทุกครั้งที่ใส่ผิด รวมคู่ที่ลบออกแล้ว</p>}
        </PartSummary>
        {records.map((r, k) => (
          <ReviewBoard
            key={k}
            board={r.board}
            entries={r.mode === 'practice' ? [...r.entries.filter((e) => e.correct), ...r.wrongLog] : r.entries}
            title={records.length > 1 ? `กระดาน ${k + 1} — เฉลย` : 'เฉลย'}
          />
        ))}
      </main>
    </div>
  );
}

// ── standalone page ──────────────────────────────────────────────────────────

export function ScanMatchingTest({ onHome }: { onHome?: () => void }) {
  const [stored, setStored] = useLocalStorage<unknown>(SETTINGS_KEY, { level: 'normal' });
  const settings = sanitizeSettings(stored);
  // Exam time is chosen per run only (not saved).
  const [seconds, setSeconds] = useState<number>(DEFAULT_SECONDS);
  const [run, setRun] = useState<Run | null>(null);
  const [nonce, setNonce] = useState(0);

  const start = useCallback(
    (s: Pro1Start) => {
      const seed = seedSource.next();
      if (s.mode === 'practice') {
        setStored({ level: s.level });
        setRun({ kind: 'practice', level: s.level, seed });
      } else setRun({ kind: 'exam', seed, seconds });
      setNonce((x) => x + 1);
      if (typeof window !== 'undefined') window.scrollTo?.({ top: 0 });
    },
    [setStored, seconds],
  );

  if (run)
    return (
      <Session
        key={nonce}
        run={run}
        onHome={onHome}
        onAgain={() => start(run.kind === 'practice' ? { mode: 'practice', level: run.level } : { mode: 'exam' })}
        onSetup={() => setRun(null)}
      />
    );

  return (
    <div className="min-h-screen bg-bg text-text">
      <PlainHeader onHome={onHome} />
      <main className="mx-auto max-w-6xl px-3 py-5 md:px-8 md:py-8">
        <Pro1Setup
          title={TITLE}
          thai={THAI}
          spec={{ items: ITEMS, seconds }}
          pill={PILL}
          source={SOURCE}
          levelLabels={LEVEL_NAME}
          defaultLevel={settings.level}
          intro={
            <>
              รูปทรงเส้นขอบ 2 กลุ่ม กลุ่มละ 25 รูป หา<strong>คู่ที่เหมือนกันทุกจุด</strong>ข้ามสองกลุ่มให้ครบ {ITEMS} คู่ โดยมีตัวหลอกที่เกือบเหมือนปนอยู่
              — ฝึกความเร็วในการรับรู้และค้นหาด้วยสายตา (Perceptual speed / visual search ในชุด SIAP) แบบเดียวกับการกวาดตาเทียบสัญลักษณ์บนจอในห้องนักบิน ·
              ทุกรูปสร้างขึ้นใหม่ ไม่ได้คัดลอกจากเว็บต้นทาง
              <span className="mt-1 block text-xs text-text-dim">{SOURCE}</span>
            </>
          }
          howTo={
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5">
                <div className="mb-2 font-display text-lg">วิธีทำ</div>
                <HowToContent />
                <ul className="mt-3 space-y-0.5 text-xs text-text-dim">
                  {LEVEL_IDS.map((l) => (
                    <li key={l}>
                      <b className="text-text">{LEVEL_NAME[l]}</b>: {LEVELS[l].hint}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-bg-card p-4" data-time-choice>
                <div className="text-sm font-medium">เวลาสอบ (เลือกได้ทุกรอบ)</div>
                <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="เวลาสอบ">
                  {TIME_CHOICES.map((t) => (
                    <button
                      key={t}
                      role="radio"
                      aria-checked={seconds === t}
                      onClick={() => setSeconds(t)}
                      className={clsx(
                        'rounded-full border px-3 py-1 text-sm tabular-nums',
                        seconds === t ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
                      )}
                    >
                      {fmt(t)}
                      {t === DEFAULT_SECONDS ? ' (มาตรฐาน)' : ''}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-xs text-text-dim">
                  สอบ: {ITEMS} คู่ ระดับปกติ ไม่บอกผลจนจบ — จบเมื่อหมดเวลา หรือเมื่อใส่ครบ 20 คู่ (มีถามยืนยัน) · ฝึก: บอก ✓/✗ ทุกครั้ง ไม่จับเวลาถอยหลัง
                </p>
              </div>
            </div>
          }
          onStart={start}
        />
        <div className="mx-auto mt-4 max-w-3xl text-right">
          <button onClick={() => exportBoardPdf(boardFor(seedSource.next(), 'normal'))} className="text-sm text-accent underline-offset-2 hover:underline">
            พิมพ์กระดานฝึกบนกระดาษ (PDF พร้อมเฉลย)
          </button>
        </div>
      </main>
    </div>
  );
}
