import { describe, expect, it } from 'vitest';
import { PACE_SPEC } from '../difficulty';
import { buildSchedule, needleAt, zoneOf } from '../schedule';
import { balanceOf, median, resolveGauge, scoreSession } from '../scoring';
import { emptyLogs, type Logs, type Schedule } from '../types';

const PACE = 'standard' as const;
const sched = buildSchedule(2024, 120, PACE, 4);
const END = sched.durationMs;

/** A perfect run: every signal answered 800 ms after it appears. */
function perfectLogs(s: Schedule): Logs {
  const L = emptyLogs();
  for (const l of s.lamps) L.plotClicks.push({ t: l.t + 800, col: l.col, row: l.row });
  for (const a of s.arrows) if (a.end - a.t >= 3000) L.arrowEntries.push({ t: a.t + 800, value: a.value });
  const target = Math.ceil(END / 1000 / PACE_SPEC[PACE].mathTargetSec);
  for (let i = 0; i < target; i++) L.mathAnswers.push({ t: i * 1000, id: i, value: s.math[i]!.answer });
  const resolved: Record<number, number> = {};
  for (const e of s.excursions) {
    L.gaugePresses.push({ t: e.exitT + 800, dir: e.dir });
    resolved[e.id] = e.exitT + 800;
  }
  for (const r of s.reports) {
    const pos = needleAt(s, r.t + 800, resolved);
    L.gaugeReports.push({ t: r.t + 800, reportId: r.id, zone: zoneOf(pos), pos });
  }
  for (const v of s.verbal) L.verbalAnswers.push({ t: v.t + 5000, id: v.id, correct: true, method: 'typed' });
  return L;
}

describe('per-task scoring', () => {
  it('a perfect run scores 100% on every task with balance 1', () => {
    const r = scoreSession(sched, perfectLogs(sched), END, PACE);
    for (const t of Object.values(r.tasks)) expect(t.score, t.id).toBe(1);
    expect(r.balance).toBe(1);
    expect(r.overall).toBe(1);
    expect(r.medianRt).toBe(800);
    expect(r.correct).toBe(r.total);
  });

  it('doing nothing scores 0 everywhere, with every signal counted as a miss', () => {
    const r = scoreSession(sched, emptyLogs(), END, PACE);
    for (const t of Object.values(r.tasks)) expect(t.score).toBe(0);
    expect(r.balance).toBe(0);
    expect(r.tasks.plot.misses).toBe(sched.lamps.length);
    expect(r.medianRt).toBeNull();
  });

  it('plot: the first click in the window decides; clicks with the lamp red are errors', () => {
    const l = sched.lamps[0]!;
    const L = emptyLogs();
    L.plotClicks.push({ t: l.t + 300, col: (l.col + 1) % 6, row: l.row }); // wrong first
    L.plotClicks.push({ t: l.t + 600, col: l.col, row: l.row }); // right, but too late to count
    L.plotClicks.push({ t: l.t - 2000, col: 0, row: 0 }); // lamp still red
    const r = scoreSession(sched, L, END, PACE).tasks.plot;
    expect(r.successes).toBe(0);
    expect(r.commissions).toBe(1);
  });

  it('arrow: the previous number still counts just after a change; a number is captured once', () => {
    const [a0, a1] = sched.arrows as [Schedule['arrows'][0], Schedule['arrows'][0]];
    const L = emptyLogs();
    L.arrowEntries.push({ t: a1.t + 500, value: a0.value }); // grace
    L.arrowEntries.push({ t: a1.t + 700, value: a0.value }); // duplicate → error
    L.arrowEntries.push({ t: a1.t + 3000, value: a0.value }); // stale → error
    L.arrowEntries.push({ t: a1.t + 900, value: a1.value });
    const r = scoreSession(sched, L, END, PACE).tasks.arrow;
    expect(r.successes).toBe(2);
    expect(r.commissions).toBe(2);
    expect(r.rts).toContain(a1.t + 500 - a0.t);
  });

  it('gauge: right direction resolves; wrong direction and in-band presses are errors', () => {
    const e = sched.excursions[0]!;
    const wrong = e.dir === 'up' ? 'down' : 'up';
    const g = resolveGauge(sched.excursions, [
      { t: e.t - 3000, dir: 'up' },
      { t: e.exitT + 200, dir: wrong },
      { t: e.exitT + 900, dir: e.dir },
      { t: e.exitT + 1200, dir: e.dir },
    ]);
    expect(g.hits).toEqual([{ id: e.id, rt: 900 }]);
    expect(g.wrongDir).toBe(1);
    expect(g.falseAlarms).toBe(2);
    expect(g.resolved[e.id]).toBe(e.exitT + 900);
    // A press after the deadline does not rescue it.
    expect(resolveGauge(sched.excursions, [{ t: e.deadline + 100, dir: e.dir }]).hits).toEqual([]);
  });

  it('math: half a point off per wrong sum; repeated answers to one item count once', () => {
    const L = emptyLogs();
    L.mathAnswers.push({ t: 1, id: 0, value: sched.math[0]!.answer });
    L.mathAnswers.push({ t: 2, id: 0, value: -1 });
    L.mathAnswers.push({ t: 3, id: 1, value: sched.math[1]!.answer + 1 });
    const r = scoreSession(sched, L, END, PACE).tasks.math;
    expect(r.successes).toBe(1);
    expect(r.commissions).toBe(1);
    expect(r.score).toBeCloseTo(0.5 / (END / 1000 / PACE_SPEC[PACE].mathTargetSec), 6);
  });

  it('a run stopped early only counts signals that were due', () => {
    const L = perfectLogs(sched);
    const r = scoreSession(sched, { ...L, verbalAnswers: [] }, 30_000, PACE);
    expect(r.tasks.verbal.opportunities).toBe(sched.verbal.filter((v) => v.deadline <= 30_000).length);
  });
});

describe('balance metric', () => {
  it('equal effort → 1; one neglected task → 0.5; nothing → 0', () => {
    expect(balanceOf([0.8, 0.8, 0.8, 0.8, 0.8])).toBe(1);
    expect(balanceOf([1, 1, 1, 1, 0])).toBeCloseTo(0.5, 6);
    expect(balanceOf([0, 0, 0, 0, 0])).toBe(0);
  });

  it('is scale-free and falls as effort concentrates', () => {
    expect(balanceOf([0.4, 0.4, 0.4, 0.4, 0.2])).toBeCloseTo(balanceOf([0.8, 0.8, 0.8, 0.8, 0.4]), 6);
    const spread = [
      [0.7, 0.7, 0.7, 0.7, 0.7],
      [0.9, 0.8, 0.7, 0.6, 0.5],
      [1, 1, 0.7, 0.4, 0.4],
      [1, 1, 1, 0.2, 0.1],
    ].map(balanceOf);
    for (let i = 1; i < spread.length; i++) expect(spread[i]!).toBeLessThan(spread[i - 1]!);
  });

  it('names the weakest and strongest task', () => {
    const L = perfectLogs(sched);
    const r = scoreSession(sched, { ...L, gaugePresses: [], gaugeReports: [] }, END, PACE);
    expect(r.weakest).toBe('gauge');
    expect(r.balance).toBeLessThan(0.6);
  });

  it('a task that offered nothing yet (run stopped early) is left out of the mean and the balance', () => {
    const r = scoreSession(sched, emptyLogs(), 2000, PACE);
    expect(r.tasks.plot.opportunities).toBe(0);
    expect(r.balance).toBeNull(); // only math has a (pro-rated) target that early
    const L = perfectLogs(sched);
    const firstLampEnd = sched.lamps[0]!.end;
    const r2 = scoreSession(sched, L, firstLampEnd + 1, PACE);
    expect(r2.tasks.plot.score).toBe(1);
    expect(r2.overall).toBeGreaterThan(0);
  });

  it('median', () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });
});
