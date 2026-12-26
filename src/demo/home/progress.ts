// Local, pure progress helpers for the home dashboard: streaks, today's
// question count, and badges. All state lives in localStorage; the helpers
// here take plain values so they're easy to unit-test.

/** localStorage keys that hold `{ correct, total }` running scores. */
export const SCORE_KEYS = {
  rotation: 'rotation:score',
  matching: 'matching:score',
  'polygon-assembly': 'assembly:score',
  'jigsaw-puzzle': 'jigsaw:score',
  'hidden-figures': 'hiddenFigures:score',
  'dot-walking': 'dotWalk:score',
  'read-back': 'readBack:score',
} as const;

export type Score = { correct: number; total: number };

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, delta: number): string {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + delta);
  return dayKey(date);
}

/** Add today to the practice-day list (sorted, unique, capped). */
export function recordDay(days: string[], today: string, cap = 400): string[] {
  if (days.includes(today)) return days;
  return [...days, today].sort().slice(-cap);
}

/**
 * Consecutive practice days ending today — or ending yesterday, so a streak
 * isn't shown as broken before you've had a chance to practise today.
 */
export function streak(days: string[], today: string): number {
  const set = new Set(days);
  let cursor = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(cursor)) {
    n++;
    cursor = addDays(cursor, -1);
  }
  return n;
}

/** Last `n` days (oldest first) with whether each was practised. */
export function lastDays(days: string[], today: string, n = 7): { key: string; done: boolean }[] {
  const set = new Set(days);
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(today, i - (n - 1));
    return { key, done: set.has(key) };
  });
}

export type DaySnapshot = { date: string; baseTotal: number };

/**
 * Roll the daily snapshot: on a new day, the base becomes the current total.
 * Returns the (possibly new) snapshot and questions answered today.
 */
export function rollDay(
  snap: DaySnapshot | null,
  today: string,
  currentTotal: number,
): { snap: DaySnapshot; todayCount: number } {
  if (!snap || snap.date !== today || snap.baseTotal > currentTotal) {
    const fresh = { date: today, baseTotal: currentTotal };
    return { snap: fresh, todayCount: 0 };
  }
  return { snap, todayCount: currentTotal - snap.baseTotal };
}

export function sumScores(scores: Score[]): Score {
  return scores.reduce((a, s) => ({ correct: a.correct + s.correct, total: a.total + s.total }), {
    correct: 0,
    total: 0,
  });
}

export type BadgeId = 'first' | 'streak3' | 'streak7' | 'q100' | 'q500' | 'sharp' | 'explorer';

export type Badge = { id: BadgeId; title: string; hint: string; earned: boolean };

export function badges(input: {
  bestStreak: number;
  totals: Score;
  visitedCount: number;
  moduleCount: number;
}): Badge[] {
  const { bestStreak, totals, visitedCount, moduleCount } = input;
  const acc = totals.total > 0 ? totals.correct / totals.total : 0;
  return [
    { id: 'first', title: 'ก้าวแรก', hint: 'เริ่มฝึกครั้งแรก', earned: visitedCount > 0 || totals.total > 0 },
    { id: 'streak3', title: 'ติดต่อ 3 วัน', hint: 'ฝึก 3 วันติดกัน', earned: bestStreak >= 3 },
    { id: 'streak7', title: 'ติดต่อ 7 วัน', hint: 'ฝึก 7 วันติดกัน', earned: bestStreak >= 7 },
    { id: 'q100', title: '100 ข้อ', hint: 'ทำโจทย์ครบ 100 ข้อ', earned: totals.total >= 100 },
    { id: 'q500', title: '500 ข้อ', hint: 'ทำโจทย์ครบ 500 ข้อ', earned: totals.total >= 500 },
    { id: 'sharp', title: 'แม่นยำ', hint: 'ความแม่นยำ ≥ 80% (50 ข้อขึ้นไป)', earned: totals.total >= 50 && acc >= 0.8 },
    {
      id: 'explorer',
      title: 'นักสำรวจ',
      hint: `ลองครบทุกแบบทดสอบ (${moduleCount})`,
      earned: visitedCount >= moduleCount,
    },
  ];
}

/** Longest run of consecutive days anywhere in the list. */
export function bestStreak(days: string[]): number {
  const sorted = Array.from(new Set(days)).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** Thai greeting by hour. */
export function greeting(hour: number): string {
  if (hour < 5) return 'ดึกแล้วนะ';
  if (hour < 12) return 'สวัสดีตอนเช้า';
  if (hour < 17) return 'สวัสดีตอนบ่าย';
  return 'สวัสดีตอนเย็น';
}
