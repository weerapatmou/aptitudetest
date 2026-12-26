// Pure scoring for a Multitask run: per-task score, reaction times, and a balance
// metric (SIAP tells candidates to give every task equal effort). The rules here
// are practice rules, not SIAP's official scoring.

import { ARROW_GRACE_MS, ARROW_MIN_EPOCH_MS, ERROR_WEIGHT, PACE_SPEC } from './difficulty';
import { zoneOk } from './schedule';
import { TASK_IDS, type GaugeExcursion, type Logs, type Pace, type Schedule, type TaskId } from './types';

export type TaskResult = {
  id: TaskId;
  /** Items the task offered (for the self-paced list: the practice target count). */
  opportunities: number;
  successes: number;
  /** Responses nobody asked for: wrong numbers, clicks with the lamp red, false Up/Down, wrong sums. */
  commissions: number;
  /** Opportunities that went by without a right response. */
  misses: number;
  /** 0–1: (successes − ½·commissions) / opportunities, clamped. */
  score: number;
  /** Reaction times (ms) of the successes, where the task has a signal to react to. */
  rts: number[];
  medianRt: number | null;
  /** Items to count on the home page (answered or presented). */
  reported: { correct: number; total: number };
};

export type SessionResult = {
  tasks: Record<TaskId, TaskResult>;
  /** Mean score of the tasks that offered something (a run stopped early may leave a task empty), 0–1. */
  overall: number;
  /** 0–1: 1 = equal scores on all tasks; falls as one task is neglected. Null with fewer than 2 scored tasks. */
  balance: number | null;
  weakest: TaskId;
  strongest: TaskId;
  /** Median reaction time over the signalled tasks (plot, arrow, gauge). */
  medianRt: number | null;
  correct: number;
  total: number;
  endMs: number;
};

export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function result(
  id: TaskId,
  opportunities: number,
  successes: number,
  commissions: number,
  rts: number[],
  reported: { correct: number; total: number },
): TaskResult {
  return {
    id,
    opportunities,
    successes,
    commissions,
    misses: Math.max(0, Math.round(opportunities) - successes),
    score: opportunities > 0 ? clamp01((successes - ERROR_WEIGHT * commissions) / opportunities) : 0,
    rts,
    medianRt: median(rts),
    reported,
  };
}

/**
 * Up/Down presses resolved in time order. A press counts for the excursion whose
 * needle is out of the band (from 150 ms before it crosses the line, to its
 * deadline). The right direction reports it; the wrong one, or a press with the
 * needle in the band, is a commission error.
 */
export function resolveGauge(excursions: GaugeExcursion[], presses: Logs['gaugePresses']) {
  const resolved: Record<number, number> = {};
  const hits: { id: number; rt: number }[] = [];
  let wrongDir = 0;
  let falseAlarms = 0;
  for (const p of [...presses].sort((a, b) => a.t - b.t)) {
    const e = excursions.find((x) => resolved[x.id] === undefined && p.t >= x.exitT - 150 && p.t <= x.deadline);
    if (!e) falseAlarms++;
    else if (p.dir === e.dir) {
      resolved[e.id] = p.t;
      hits.push({ id: e.id, rt: Math.max(0, p.t - e.exitT) });
    } else wrongDir++;
  }
  return { resolved, hits, wrongDir, falseAlarms };
}

export function scorePlot(s: Schedule, logs: Logs, endMs: number): TaskResult {
  const clicks = [...logs.plotClicks].sort((a, b) => a.t - b.t);
  let hits = 0;
  let falseClicks = 0;
  const rts: number[] = [];
  const used = new Set<number>();
  for (const e of s.lamps) {
    const first = clicks.find((c) => c.t >= e.t && c.t <= e.end);
    if (first) {
      clicks.forEach((c, i) => c.t >= e.t && c.t <= e.end && used.add(i));
      if (first.col === e.col && first.row === e.row) {
        hits++;
        rts.push(first.t - e.t);
      }
    }
  }
  clicks.forEach((_, i) => !used.has(i) && falseClicks++);
  const n = s.lamps.filter((e) => e.end <= endMs || clicks.some((c) => c.t >= e.t && c.t <= e.end)).length;
  return result('plot', n, hits, falseClicks, rts, { correct: hits, total: n });
}

export function scoreArrow(s: Schedule, logs: Logs, endMs: number): TaskResult {
  const captured = new Map<number, number>();
  let wrong = 0;
  for (const en of [...logs.arrowEntries].sort((a, b) => a.t - b.t)) {
    const i = s.arrows.findIndex((ep) => en.t >= ep.t && en.t < ep.end);
    const cands = [s.arrows[i], i > 0 && en.t < s.arrows[i - 1]!.end + ARROW_GRACE_MS ? s.arrows[i - 1] : undefined];
    const hit = cands.find((ep) => ep && ep.value === en.value && !captured.has(ep.id));
    if (hit) captured.set(hit.id, en.t - hit.t);
    else wrong++;
  }
  const n = s.arrows.filter(
    (ep) => captured.has(ep.id) || (ep.t < endMs && Math.min(ep.end, endMs) - ep.t >= ARROW_MIN_EPOCH_MS),
  ).length;
  return result('arrow', n, captured.size, wrong, [...captured.values()], {
    correct: captured.size,
    total: n,
  });
}

export function scoreMath(s: Schedule, logs: Logs, endMs: number, pace: Pace): TaskResult {
  const byId = new Map(s.math.map((m) => [m.id, m]));
  let right = 0;
  let wrong = 0;
  const seen = new Set<number>();
  for (const a of logs.mathAnswers) {
    if (seen.has(a.id)) continue;
    seen.add(a.id);
    if (byId.get(a.id)?.answer === a.value) right++;
    else wrong++;
  }
  const target = Math.max(1, endMs / 1000 / PACE_SPEC[pace].mathTargetSec);
  return result('math', target, right, wrong, [], { correct: right, total: right + wrong });
}

export function scoreGauge(s: Schedule, logs: Logs, endMs: number): TaskResult {
  const g = resolveGauge(s.excursions, logs.gaugePresses);
  const nExc = s.excursions.filter((e) => e.deadline <= endMs || g.resolved[e.id] !== undefined).length;
  const answered = new Map<number, Logs['gaugeReports'][number]>();
  for (const r of [...logs.gaugeReports].sort((a, b) => a.t - b.t)) if (!answered.has(r.reportId)) answered.set(r.reportId, r);
  const reportsOk = [...answered.values()].filter((r) => zoneOk(r.pos, r.zone));
  const nRep = s.reports.filter((r) => r.deadline <= endMs || answered.has(r.id)).length;
  const successes = g.hits.length + reportsOk.length;
  return result('gauge', nExc + nRep, successes, g.wrongDir + g.falseAlarms, g.hits.map((h) => h.rt), {
    correct: successes,
    total: nExc + nRep,
  });
}

export function scoreVerbal(s: Schedule, logs: Logs, endMs: number): TaskResult {
  const first = new Map<number, Logs['verbalAnswers'][number]>();
  for (const a of [...logs.verbalAnswers].sort((x, y) => x.t - y.t)) if (!first.has(a.id)) first.set(a.id, a);
  const n = s.verbal.filter((v) => v.deadline <= endMs || first.has(v.id)).length;
  const ok = [...first.values()].filter((a) => a.correct);
  const rts = ok.map((a) => a.t - s.verbal[a.id]!.t);
  return result('verbal', n, ok.length, 0, rts, { correct: ok.length, total: n });
}

/**
 * Balance of effort: 1 − coefficient of variation of the five task scores.
 * Equal scores → 1. One task at 0 and four at 100% → 0.5. Nothing done → 0.
 */
export function balanceOf(scores: number[]): number {
  const m = scores.reduce((a, b) => a + b, 0) / scores.length;
  if (m <= 0) return 0;
  const sd = Math.sqrt(scores.reduce((a, b) => a + (b - m) ** 2, 0) / scores.length);
  return clamp01(1 - sd / m);
}

export function scoreSession(s: Schedule, logs: Logs, endMs: number, pace: Pace): SessionResult {
  const tasks: Record<TaskId, TaskResult> = {
    plot: scorePlot(s, logs, endMs),
    arrow: scoreArrow(s, logs, endMs),
    math: scoreMath(s, logs, endMs, pace),
    gauge: scoreGauge(s, logs, endMs),
    verbal: scoreVerbal(s, logs, endMs),
  };
  const scored = TASK_IDS.filter((id) => tasks[id].opportunities > 0);
  const scores = scored.map((id) => tasks[id].score);
  const order = [...(scored.length ? scored : TASK_IDS)].sort((a, b) => tasks[a].score - tasks[b].score);
  const all = TASK_IDS.map((id) => tasks[id].reported);
  return {
    tasks,
    overall: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0,
    balance: scores.length >= 2 ? balanceOf(scores) : null,
    weakest: order[0]!,
    strongest: order[order.length - 1]!,
    medianRt: median([...tasks.plot.rts, ...tasks.arrow.rts, ...tasks.gauge.rts]),
    correct: all.reduce((a, r) => a + r.correct, 0),
    total: all.reduce((a, r) => a + r.total, 0),
    endMs,
  };
}
