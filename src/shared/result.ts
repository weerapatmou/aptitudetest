import type { MascotPose } from '@/shared/brand/MascotArt';

/** Accuracy (%) at which Captain Hoot switches from `oops` to `cheer`. */
export const RESULT_TARGET = 70;

/** Hoot's pose and one short, kind line for a finished set. */
export function resultMood(correct: number, total: number): { pose: MascotPose; line: string } {
  if (total <= 0) return { pose: 'think', line: 'ยังไม่ได้ตอบข้อไหน ลองใหม่อีกชุดได้เลย' };
  const pct = (correct / total) * 100;
  if (pct >= 90) return { pose: 'cheer', line: 'แม่นมาก รักษาระดับนี้ไว้' };
  if (pct >= RESULT_TARGET) return { pose: 'cheer', line: `ผ่านเป้า ${RESULT_TARGET}% แล้ว ลองระดับที่ยากขึ้นดู` };
  if (pct >= 40) return { pose: 'oops', line: 'ใกล้แล้ว ดูเฉลยข้อที่พลาดแล้วลองอีกชุด' };
  return { pose: 'oops', line: 'ไม่เป็นไร ทบทวนเฉลยทีละข้อ แล้วค่อยลองใหม่' };
}
