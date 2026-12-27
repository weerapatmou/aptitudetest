import clsx from 'clsx';
import { fmtClock, useExamClock } from '@/shared/exam';
import { LEVELS } from './difficulty';
import { netPerMinute, netScore, type Tally } from './score';
import type { Difficulty } from './types';

// Exam-mode timing. The seconds per row are PRACTICE ESTIMATES for this
// scan-and-mark format (6–10 outlines per row). They are not official SIAP
// or TG figures.
export const EXAM_TIME_NOTE = 'เวลาโดยประมาณสำหรับฝึก ไม่ใช่เวลาจริงของการสอบ';

export function examLimitSec(difficulty: Difficulty, rows: number): number {
  return rows * LEVELS[difficulty].examSecPerRow;
}

/** Ask before submitting with untouched rows. The timer's auto-submit skips this. */
export function confirmUntouched(untouched: number): boolean {
  if (untouched === 0 || typeof window === 'undefined') return true;
  return window.confirm(`ยังไม่ได้กาเลย ${untouched} แถว ส่งเลยไหม?`);
}

/** Header countdown; keyed per run. After submit it shows the time used (from sm up). */
export function ExamClockChip({
  limitSec,
  running,
  onExpire,
  finalSec,
}: {
  limitSec: number;
  running: boolean;
  onExpire: () => void;
  finalSec?: number;
}) {
  const { remaining, elapsed } = useExamClock(limitSec, running, onExpire);
  const low = running && remaining !== null && remaining < 30;
  return (
    <div
      role="timer"
      aria-label={running ? 'เวลาที่เหลือ' : 'เวลาที่ใช้'}
      className={clsx(
        'items-center gap-1.5 px-2.5 py-1.5 rounded-md border bg-bg-card tabular-nums',
        running ? 'flex' : 'hidden sm:flex',
        low ? 'border-wrong text-wrong' : 'border-border text-text',
      )}
    >
      <span className="text-text-dim/70">{running ? 'เหลือ' : 'ใช้'}</span>
      {fmtClock(running ? (remaining ?? limitSec) : (finalSec ?? elapsed))}
    </div>
  );
}

/** Exam rules above the sheet, until submit. */
export function ExamNotice({ limitSec }: { limitSec: number }) {
  return (
    <p className="mb-5 rounded-xl border border-border bg-bg-card px-3 py-2 text-xs text-text-dim leading-relaxed">
      จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง · แตะรูปเพื่อกา แตะซ้ำเพื่อยกเลิก · คะแนน = กาถูก − กาผิด (กาผิด 1 รูปหักเท่ากาถูก 1 รูป)
      · ไม่แน่ใจก็ไม่ต้องกา · เวลา {fmtClock(limitSec)} — {EXAM_TIME_NOTE}
    </p>
  );
}

/** Setup-screen line under the mode toggle. */
export function ExamTimeHint({ difficulty, rows }: { difficulty: Difficulty; rows: number }) {
  const sec = LEVELS[difficulty].examSecPerRow;
  return (
    <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">
      เวลา {fmtClock(rows * sec)} ({sec} วินาที/แถว) — {EXAM_TIME_NOTE}
    </p>
  );
}

/**
 * Result block for a scan-and-mark sheet (same look as the shared
 * ExamResult, with the four signal-detection counts and the net score).
 */
export function TallyResult({
  tally,
  elapsedSec,
  title,
}: {
  tally: Tally;
  elapsedSec: number;
  title: string;
}) {
  const net = netScore(tally);
  const cell = (value: string, label: string, tone = 'text-text') => (
    <div className="text-center">
      <div className={`text-2xl font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-xs text-text-dim mt-0.5">{label}</div>
    </div>
  );
  const marked = tally.hits + tally.falseAlarms;
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
      <div className="text-sm font-semibold text-text">{title}</div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {cell(String(tally.hits), 'กาถูก (เจอ)', 'text-correct')}
        {cell(String(tally.falseAlarms), 'กาผิด', 'text-wrong')}
        {cell(String(tally.misses), 'ตกหล่น', 'text-text-dim')}
        {cell(`${net % 1 === 0 ? net : net.toFixed(2)}/${tally.matches}`, 'คะแนนสุทธิ', 'text-accent')}
      </div>
      <p className="text-xs text-text-dim leading-relaxed">
        คะแนนสุทธิ = กาถูก − กาผิด · รูปที่ไม่กาไม่ได้ไม่เสีย (ไม่กาภาพกลับด้านหรือรูปที่ถูกแก้ = ถูกแล้ว {tally.correctRejections} รูป)
        {tally.falseAlarms > 0 && ` — ถ้าไม่กา ${tally.falseAlarms} รูปที่ผิด จะได้ ${tally.hits} แทน ${net}`}
      </p>
      <p className="text-xs text-text-dim leading-relaxed">
        เวลา {fmtClock(elapsedSec)}
        {elapsedSec >= 20 && (
          <>
            {' · '}
            <span className="text-text">{netPerMinute(tally, elapsedSec)}</span> คะแนนสุทธิต่อนาที
          </>
        )}
        {marked > 0 && ` · กาแม่น ${Math.round((tally.hits / marked) * 100)}%`}
        {tally.matches > 0 && ` · เจอ ${Math.round((tally.hits / tally.matches) * 100)}% ของรูปที่ต้องกา`}
        {` · ทำ ${tally.touchedRows}/${tally.rows} แถว ถูกครบทั้งแถว ${tally.exactRows}`}
      </p>
    </div>
  );
}
