import clsx from 'clsx';
import { fmtClock, useExamClock, wrongPenalty } from '@/shared/exam';
import type { Difficulty } from './types';

// Exam-mode timing for Number Series. These per-item times are PRACTICE
// ESTIMATES for this task (one to three rule layers, four options). They are
// not official SIAP or TG figures.
export const EXAM_SEC_PER_ITEM: Record<Difficulty, number> = { easy: 20, medium: 30, hard: 40, expert: 50 };
const LEVEL_TH: Record<Difficulty, string> = { easy: 'ง่าย', medium: 'กลาง', hard: 'ยาก', expert: 'ยากมาก' };

/** Options per item (A–D). Formula score = right − wrong/(k−1). */
export const EXAM_K = 4;
export const EXAM_TIME_NOTE = 'เวลาโดยประมาณสำหรับฝึก ไม่ใช่เวลาจริงของการสอบ';

export function examLimitSec(items: ReadonlyArray<{ difficulty: Difficulty }>): number {
  return items.reduce((s, it) => s + EXAM_SEC_PER_ITEM[it.difficulty], 0);
}

/** Ask before submitting with blanks. The timer's auto-submit skips this. */
export function confirmBlanks(blank: number): boolean {
  if (blank === 0 || typeof window === 'undefined') return true;
  return window.confirm(`ยังเว้นว่าง ${blank} ข้อ ส่งเลยไหม?`);
}

/**
 * Header countdown. Key it per run so each sheet starts from 0; calls onExpire
 * at 0. After submit it shows the time used (`finalSec`), from sm up.
 */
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
        // After submit the time used is in the result card; on phones the header needs the room.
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
  const pen = wrongPenalty(EXAM_K);
  return (
    <p className="mb-5 rounded-xl border border-border bg-bg-card px-3 py-2 text-xs text-text-dim leading-relaxed">
      จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง · แตะตัวเลือกเดิมซ้ำเพื่อยกเลิก (เว้นว่าง)
      {pen > 0 && ` · ตอบผิดหักข้อละ 1/${EXAM_K - 1}`} · เวลา {fmtClock(limitSec)} — {EXAM_TIME_NOTE}
    </p>
  );
}

/** Setup-screen line under the mode toggle. Mixed: each item gets its own level's time. */
export function ExamTimeHint({ difficulty, count }: { difficulty: Difficulty | 'mixed'; count: number }) {
  const all = (Object.keys(EXAM_SEC_PER_ITEM) as Difficulty[]).map((d) => `${LEVEL_TH[d]} ${EXAM_SEC_PER_ITEM[d]}`).join(' · ');
  if (difficulty === 'mixed') {
    return (
      <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">
        เวลาตามระดับของแต่ละข้อ ({all} วินาที/ข้อ) — {EXAM_TIME_NOTE}
      </p>
    );
  }
  const sec = EXAM_SEC_PER_ITEM[difficulty];
  return (
    <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">
      เวลา {fmtClock(count * sec)} ({sec} วินาที/ข้อ) — {EXAM_TIME_NOTE}
    </p>
  );
}
