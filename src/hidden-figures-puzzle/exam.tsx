import { fmtClock, wrongPenalty } from '@/shared/exam';
import { LEVELS } from './difficulty';
import type { Difficulty } from './types';

// Exam mode for Hidden Figures. The per-item times live in the level spec
// (difficulty.ts); they are PRACTICE ESTIMATES for this task, not official
// SIAP, TG or ETS figures.

/** Options per item (A–E). Formula score = right − wrong/(k−1). */
export const EXAM_K = 5;
export const EXAM_TIME_NOTE = 'เวลาโดยประมาณสำหรับฝึก ไม่ใช่เวลาจริงของการสอบ';

export const examSecPerItem = (d: Difficulty): number => LEVELS[d].examSecPerItem;
export const examLimitSec = (d: Difficulty, count: number): number => count * examSecPerItem(d);

/** Ask before submitting with blanks. The timer's auto-submit skips this. */
export function confirmBlanks(blank: number): boolean {
  if (blank === 0 || typeof window === 'undefined') return true;
  return window.confirm(`ยังเว้นว่าง ${blank} ข้อ ส่งเลยไหม?`);
}

/** Exam rules above the sheet, until submit. */
export function ExamNotice({ limitSec }: { limitSec: number }) {
  return (
    <p className="mb-4 rounded-xl border border-border bg-bg-card px-3 py-2 text-xs text-text-dim leading-relaxed">
      จำลองสอบ: ไม่เฉลยจนกว่าจะส่ง · แตะตัวเลือกเดิมซ้ำเพื่อยกเลิก (เว้นว่าง) · ตอบผิดหักข้อละ 1/{EXAM_K - 1} (
      {wrongPenalty(EXAM_K)} คะแนน) · เวลา {fmtClock(limitSec)} — {EXAM_TIME_NOTE}
    </p>
  );
}

/** Setup-screen line under the mode toggle. */
export function ExamTimeHint({ difficulty, count }: { difficulty: Difficulty; count: number }) {
  const sec = examSecPerItem(difficulty);
  return (
    <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">
      เวลา {fmtClock(count * sec)} ({sec} วินาที/ข้อ) — {EXAM_TIME_NOTE}
    </p>
  );
}
