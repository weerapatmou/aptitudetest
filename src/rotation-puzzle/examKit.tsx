// Small exam-mode building blocks shared by the spatial sheet modules
// (rotation, matching parts, polygon assembly, 2D puzzle, jigsaw). The scoring,
// toggle, clock and result card themselves come from `@/shared/exam`.

import { useEffect } from 'react';
import clsx from 'clsx';
import { fmtClock, useExamClock } from '@/shared/exam';

/** Every exam time limit in these modules is our own practice estimate. */
export const EXAM_TIME_NOTE = 'เวลาโดยประมาณสำหรับฝึก ไม่ใช่เวลาจริงของการสอบ';

export type ExamClockState = { remaining: number | null; elapsed: number };
export const CLOCK_ZERO: ExamClockState = { remaining: null, elapsed: 0 };

/** Scroll to the top (skipped under jsdom, which does not implement it). */
export function scrollTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

/**
 * Runs the exam countdown and reports it upward. Mount it with a fresh `key`
 * per run so every run starts from 0, and keep it mounted until the run is
 * left (remounting would reset the elapsed time shown in the result).
 */
export function ExamClock({
  limitSec,
  running,
  onExpire,
  onTick,
}: {
  limitSec: number;
  running: boolean;
  onExpire: () => void;
  onTick: (c: ExamClockState) => void;
}) {
  const { remaining, elapsed } = useExamClock(limitSec, running, onExpire);
  useEffect(() => onTick({ remaining, elapsed }), [remaining, elapsed, onTick]);
  return null;
}

/** Header countdown chip. Visible at every width (the exam clock must be). */
export function ExamClockChip({
  clock,
  limitSec,
  submitted,
}: {
  clock: ExamClockState;
  limitSec: number;
  submitted: boolean;
}) {
  const remaining = clock.remaining ?? limitSec;
  const low = !submitted && remaining < 30;
  return (
    <div
      role="timer"
      aria-label={submitted ? 'Time used' : 'Time left'}
      className={clsx(
        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card tabular-nums',
        low ? 'border-wrong text-wrong' : 'border-border text-text',
      )}
    >
      <span className={low ? 'text-wrong/80' : 'text-text-dim/70'}>{submitted ? 'ใช้' : 'เหลือ'}</span>
      {submitted ? fmtClock(clock.elapsed) : fmtClock(remaining)}
    </div>
  );
}

/** Banner above an exam sheet that is still running. */
export function ExamSheetNotice({
  limitSec,
  k,
  clearHint = 'แตะตัวเลือกเดิมซ้ำหรือกด "ล้าง" เพื่อเว้นว่าง',
}: {
  limitSec: number;
  k: number;
  clearHint?: string;
}) {
  return (
    <p className="text-xs text-text-dim leading-relaxed rounded-xl border border-border bg-bg-card px-3 py-2">
      <span className="text-text font-medium">จำลองสอบ (Exam)</span> · ไม่เฉลยจนกว่าจะส่ง · {clearHint} · ตอบผิดหักข้อละ 1/
      {k - 1} · หมดเวลาแล้วส่งให้อัตโนมัติ · เวลา {fmtClock(limitSec)} — {EXAM_TIME_NOTE}
    </p>
  );
}

/** Setup-screen line under the exam toggle. */
export function ExamSetupTime({ totalSec, perItem }: { totalSec: number | null; perItem: string }) {
  return (
    <p className="mt-2 text-[11px] text-text-dim/90 leading-relaxed">
      {totalSec !== null ? <>เวลา {fmtClock(totalSec)} · </> : null}
      {perItem} — {EXAM_TIME_NOTE} (ไม่ใช่ตัวเลขทางการของ SIAP/TG)
    </p>
  );
}

/** Per-item "your answer" tag on a running exam sheet, with a clear button. */
export function ExamAnswerTag({ label, onClear }: { label: string | null; onClear: () => void }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[11px] text-text-dim">
      คำตอบ:
      <span className={label !== null ? 'text-accent' : 'text-text-dim/50'}>{label ?? 'เว้นว่าง'}</span>
      {label !== null && (
        <button
          type="button"
          onClick={onClear}
          className="rounded border border-border px-1.5 py-0.5 hover:text-text hover:bg-bg-card-hover transition"
        >
          ล้าง
        </button>
      )}
    </div>
  );
}
