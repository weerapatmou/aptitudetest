import { describe, expect, it } from 'vitest';
import { addDays, badges, bestStreak, dayKey, greeting, lastDays, recordDay, rollDay, streak, sumScores } from '../progress';

describe('dates', () => {
  it('dayKey formats local dates', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('addDays crosses month and year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
});

describe('recordDay', () => {
  it('adds once, keeps sorted', () => {
    expect(recordDay(['2026-12-20'], '2026-12-19')).toEqual(['2026-12-19', '2026-12-20']);
    const same = ['2026-12-20'];
    expect(recordDay(same, '2026-12-20')).toBe(same);
  });
});

describe('streak', () => {
  const days = ['2026-12-20', '2026-12-22', '2026-12-23', '2026-12-24'];
  it('counts consecutive days ending today', () => {
    expect(streak(days, '2026-12-24')).toBe(3);
  });
  it('still counts when today is not yet practised', () => {
    expect(streak(days, '2026-12-25')).toBe(3);
  });
  it('resets after a missed day', () => {
    expect(streak(days, '2026-12-26')).toBe(0);
  });
  it('bestStreak finds the longest run anywhere', () => {
    expect(bestStreak([...days, '2026-12-01', '2026-12-02'])).toBe(3);
    expect(bestStreak([])).toBe(0);
  });
});

describe('lastDays', () => {
  it('returns n days oldest first with done flags', () => {
    const r = lastDays(['2026-12-24'], '2026-12-26', 3);
    expect(r).toEqual([
      { key: '2026-12-24', done: true },
      { key: '2026-12-25', done: false },
      { key: '2026-12-26', done: false },
    ]);
  });
});

describe('rollDay', () => {
  it('starts a fresh snapshot on a new day', () => {
    const r = rollDay({ date: '2026-12-25', baseTotal: 10 }, '2026-12-26', 40);
    expect(r).toEqual({ snap: { date: '2026-12-26', baseTotal: 40 }, todayCount: 0 });
  });
  it('counts questions answered since the snapshot', () => {
    const snap = { date: '2026-12-26', baseTotal: 40 };
    expect(rollDay(snap, '2026-12-26', 52).todayCount).toBe(12);
  });
  it('re-bases when a score was reset below the snapshot', () => {
    expect(rollDay({ date: '2026-12-26', baseTotal: 40 }, '2026-12-26', 5)).toEqual({
      snap: { date: '2026-12-26', baseTotal: 5 },
      todayCount: 0,
    });
  });
  it('handles no snapshot', () => {
    expect(rollDay(null, '2026-12-26', 7).todayCount).toBe(0);
  });
});

describe('badges', () => {
  it('earns by thresholds', () => {
    const b = badges({ bestStreak: 7, totals: { correct: 90, total: 100 }, visitedCount: 15, moduleCount: 15 });
    expect(b.filter((x) => x.earned).map((x) => x.id)).toEqual(['first', 'streak3', 'streak7', 'q100', 'sharp', 'explorer']);
  });
  it('nothing earned for a fresh user', () => {
    const b = badges({ bestStreak: 0, totals: { correct: 0, total: 0 }, visitedCount: 0, moduleCount: 15 });
    expect(b.some((x) => x.earned)).toBe(false);
  });
  it('sharp needs at least 50 answers', () => {
    const b = badges({ bestStreak: 0, totals: { correct: 10, total: 10 }, visitedCount: 1, moduleCount: 15 });
    expect(b.find((x) => x.id === 'sharp')!.earned).toBe(false);
  });
});

describe('misc', () => {
  it('sumScores', () => {
    expect(sumScores([{ correct: 1, total: 2 }, { correct: 3, total: 4 }])).toEqual({ correct: 4, total: 6 });
  });
  it('greeting by hour', () => {
    expect(greeting(8)).toBe('สวัสดีตอนเช้า');
    expect(greeting(14)).toBe('สวัสดีตอนบ่าย');
    expect(greeting(20)).toBe('สวัสดีตอนเย็น');
  });
});
