import { buildIsRight } from '../Practice';
import { resolveEn } from '../route';
import { currentStreak, loadDaily, loadProgress, logDaily, record, status } from '../store';
import { scoreDaily } from '../DailyPage';

const day = (s: string) => new Date(`${s}T10:00:00`);

beforeEach(() => window.localStorage.clear());

describe('english route', () => {
  it('resolves sub paths and falls back to the map', () => {
    expect(resolveEn('')).toEqual({ view: 'map' });
    expect(resolveEn('lesson/s1-04')).toEqual({ view: 'lesson', id: 's1-04' });
    expect(resolveEn('lesson/s8-check')).toEqual({ view: 'lesson', id: 's8-check' });
    expect(resolveEn('lesson/nope')).toEqual({ view: 'map' });
    expect(resolveEn('watch/3')).toEqual({ view: 'watch', stage: 3 });
    expect(resolveEn('watch/all')).toEqual({ view: 'watch', stage: 'all' });
    expect(resolveEn('watch/99')).toEqual({ view: 'watch', stage: 1 });
    expect(resolveEn('shadow/2')).toEqual({ view: 'shadow', stage: 2 });
    expect(resolveEn('daily')).toEqual({ view: 'daily' });
    expect(resolveEn('whatever/else')).toEqual({ view: 'map' });
  });
});

describe('spaced review (same rules as the original site)', () => {
  it('80%+ moves a lesson up a box: 1, 3, 7, 16, 35 days', () => {
    expect(record('s1-01', 100, day('2026-01-01')).due).toBe('2026-01-02');
    expect(record('s1-01', 90, day('2026-01-02')).due).toBe('2026-01-05');
    expect(record('s1-01', 80, day('2026-01-05')).due).toBe('2026-01-12');
    expect(record('s1-01', 100, day('2026-01-12')).due).toBe('2026-01-28');
    expect(record('s1-01', 100, day('2026-01-28')).due).toBe('2026-03-04');
    // capped at the last box
    expect(record('s1-01', 100, day('2026-03-04')).due).toBe('2026-04-08');
  });

  it('below 80% sends it back to tomorrow and keeps the best score', () => {
    record('s1-02', 100, day('2026-01-01'));
    record('s1-02', 90, day('2026-01-02'));
    const r = record('s1-02', 50, day('2026-01-05'));
    expect(r.box).toBe(1);
    expect(r.due).toBe('2026-01-06');
    expect(r.best).toBe(100);
    expect(r.last).toBe(50);
    expect(r.runs).toBe(3);
    expect(loadProgress().lastId).toBe('s1-02');
  });

  it('status is new, then done, then due on its day', () => {
    expect(status('s1-03', loadProgress())).toBe('new');
    record('s1-03', 100, day('2026-01-01'));
    const p = loadProgress();
    expect(status('s1-03', p, day('2026-01-01'))).toBe('done');
    expect(status('s1-03', p, day('2026-01-02'))).toBe('due');
  });
});

describe('daily mix', () => {
  it('counts a streak of consecutive days', () => {
    logDaily(80, day('2026-01-01'));
    logDaily(90, day('2026-01-02'));
    logDaily(70, day('2026-01-02'));
    expect(loadDaily().streak).toBe(2);
    expect(currentStreak(loadDaily(), day('2026-01-03'))).toBe(2);
    expect(currentStreak(loadDaily(), day('2026-01-04'))).toBe(0);
    logDaily(90, day('2026-01-05'));
    expect(loadDaily().streak).toBe(1);
  });

  it('a miss sends the lesson back; all right on a due lesson moves it up', () => {
    scoreDaily(['s1-01', 's1-01', 's1-02'], [true, false, true], ['s1-02']);
    const p = loadProgress();
    expect(p.lessons['s1-01'].box).toBe(1);
    expect(p.lessons['s1-01'].last).toBe(50);
    expect(p.lessons['s1-02'].last).toBe(100);
  });
});

describe('build questions', () => {
  const q = { type: 'build' as const, q: '', words: ['she', 'is', 'working'], answer: 'She [is working].', also: ["She's working."] };
  it('accepts the answer or an alternative, ignoring case and punctuation', () => {
    expect(buildIsRight(q, 'she is working')).toBe(true);
    expect(buildIsRight(q, "she's working")).toBe(true);
    expect(buildIsRight(q, 'is she working')).toBe(false);
  });
});
