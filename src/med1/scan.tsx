// One continuous cancellation sheet for Symbol Finding and D2: a long grid of
// cells (20 per row), a 2-minute countdown, tap to strike a cell, tap again
// to undo. Scoring:
//   correct = struck targets, wrong = struck non-targets,
//   missed  = targets left unstruck before the last struck cell,
//   score   = max(0, correct − wrong − missed).

import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { fmtClock } from '@/shared/exam';
import { ResultHeader } from '@/shared/ResultMascot';
import { Stat } from './ui';

export const SCAN_SEC = 120;
export const PER_ROW = 20;

export type ScanScore = { correct: number; wrong: number; missed: number; score: number; reached: number };

export function scoreScan(isTarget: readonly boolean[], marked: ReadonlySet<number>): ScanScore {
  let last = -1;
  for (const i of marked) last = Math.max(last, i);
  let correct = 0;
  let wrong = 0;
  let missed = 0;
  for (let i = 0; i <= last; i++) {
    const t = isTarget[i];
    if (marked.has(i)) {
      if (t) correct++;
      else wrong++;
    } else if (t) missed++;
  }
  return { correct, wrong, missed, score: Math.max(0, correct - wrong - missed), reached: last + 1 };
}

export function ScanSheet({
  isTarget,
  renderCell,
  cellLabel,
  onDone,
  onNew,
  durationSec = SCAN_SEC,
}: {
  isTarget: readonly boolean[];
  /** Draws cell `i`; `struck` says whether it is crossed out. */
  renderCell: (i: number, struck: boolean) => ReactNode;
  cellLabel: (i: number) => string;
  onDone: (s: ScanScore) => void;
  onNew: () => void;
  durationSec?: number;
}) {
  const [marked, setMarked] = useState<Set<number>>(() => new Set());
  const [left, setLeft] = useState(durationSec);
  const [result, setResult] = useState<ScanScore | null>(null);
  const markedRef = useRef(marked);
  markedRef.current = marked;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const t0 = performance.now();
    const id = window.setInterval(() => {
      const l = durationSec - (performance.now() - t0) / 1000;
      setLeft(Math.max(0, l));
      if (l <= 0) {
        window.clearInterval(id);
        const s = scoreScan(isTarget, markedRef.current);
        setResult(s);
        doneRef.current(s);
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [durationSec, isTarget]);

  const toggle = (i: number) => {
    if (result) return;
    setMarked((m) => {
      const n = new Set(m);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  };

  const stop = () => {
    if (result) return;
    if (!window.confirm('จบก่อนหมดเวลา?')) return;
    const s = scoreScan(isTarget, marked);
    setResult(s);
    onDone(s);
  };

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-xl border border-border bg-bg-card/95 backdrop-blur px-4 py-2 font-mono text-xs">
        <span className={clsx('tabular-nums', left <= 10 && !result ? 'text-wrong' : 'text-text')}>⏱ {fmtClock(result ? 0 : left)}</span>
        <span className="text-text-dim">ขีดแล้ว {marked.size}</span>
        {result ? (
          <button onClick={onNew} className="px-3 py-1.5 rounded-lg bg-accent text-bg font-semibold">
            ชุดใหม่
          </button>
        ) : (
          <button onClick={stop} className="px-3 py-1.5 rounded-lg border border-border text-text-dim hover:text-text">
            จบ
          </button>
        )}
      </div>

      {result && (
        <div className="rounded-2xl border border-border bg-bg-card p-5">
          <ResultHeader correct={result.correct} total={result.correct + result.wrong + result.missed} title="ผลการขีด" className="mb-4" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Stat label="คะแนน" value={String(result.score)} tone="text-accent" />
            <Stat label="ขีดถูก" value={String(result.correct)} tone="text-correct" />
            <Stat label="ขีดผิด" value={String(result.wrong)} tone="text-wrong" />
            <Stat label="พลาด (ข้าม)" value={String(result.missed)} tone="text-wrong" />
          </div>
          <p className="mt-3 text-[11px] text-text-dim">
            คะแนน = ถูก − ผิด − พลาด (ไม่ต่ำกว่า 0) · "พลาด" นับเฉพาะเป้าที่ข้ามไปก่อนตัวสุดท้ายที่ขีด · ไปได้ {result.reached}/{isTarget.length} ตัว · บนแผ่น: กรอบเขียว = ถูก แดง = ขีดผิด ฟ้า = พลาด
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-border bg-bg-card p-2 md:p-3 overflow-x-auto">
        <div className="grid gap-y-1 min-w-[640px]" style={{ gridTemplateColumns: `repeat(${PER_ROW}, minmax(0, 1fr))` }}>
          {isTarget.map((t, i) => {
            const struck = marked.has(i);
            const reviewTone =
              result && i < result.reached
                ? struck
                  ? t
                    ? 'ring-2 ring-correct'
                    : 'ring-2 ring-wrong'
                  : t
                    ? 'ring-2 ring-accent'
                    : ''
                : '';
            return (
              <button
                key={i}
                type="button"
                onClick={() => toggle(i)}
                aria-pressed={struck}
                aria-label={cellLabel(i)}
                className={clsx('flex items-center justify-center rounded text-text', !result && 'hover:bg-bg-card-hover', reviewTone)}
              >
                {renderCell(i, struck)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The diagonal strike drawn over a struck cell. */
export function Strike() {
  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 10 10" preserveAspectRatio="none" aria-hidden>
      <line x1={1.5} y1={8.5} x2={8.5} y2={1.5} stroke="var(--color-accent, #1667d9)" strokeWidth={0.9} strokeLinecap="round" />
    </svg>
  );
}
