// Seeded event schedule for one Multitask run, plus the pure motion functions the
// UI and the scorer share. Same seed + settings → the same run, event for event.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { makeVerbalSequence } from '@/shared/verbal';
import {
  BAND,
  EXCURSION_RAMP_MS,
  EXCURSION_TARGET,
  GRID_COLS,
  GRID_ROWS,
  MU_VERBAL_KINDS,
  PACE_SPEC,
  RETURN_RAMP_MS,
  ZONES,
  ZONE_TOLERANCE,
  type Range,
} from './difficulty';
import type {
  ArrowEpoch,
  ArrowMotion,
  GaugeExcursion,
  GaugeReport,
  GaugeWander,
  LampEvent,
  MathItem,
  Pace,
  Schedule,
  VerbalEvent,
} from './types';

const S = 1000;
const between = (rng: Rng, [lo, hi]: Range) => rng.range(lo, hi) * S;
/** Independent stream per task, so changing one task's rules never shifts another's events. */
const stream = (seed: number, k: number) => makeRng(seed ^ Math.imul(k + 1, 0x9e3779b1));

// ── motion ───────────────────────────────────────────────────────────────────

const smooth = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

/** In-band needle drift (0–100), without excursions. */
export function wanderAt(w: GaugeWander, tMs: number): number {
  const t = tMs / S;
  return 50 + w.a1 * Math.sin(2 * Math.PI * w.f1 * t + w.p1) + w.a2 * Math.sin(2 * Math.PI * w.f2 * t + w.p2);
}

/** When an excursion lets go of the needle: at the user's correct report, else at the deadline. */
export const releaseTime = (e: GaugeExcursion, resolvedAt: number | undefined) =>
  resolvedAt !== undefined ? Math.min(resolvedAt, e.deadline) : e.deadline;

/** How far (0–1) the needle is pulled towards the excursion target at time t. */
export function excursionPull(e: GaugeExcursion, tMs: number, resolvedAt?: number): number {
  if (tMs < e.t) return 0;
  const rel = releaseTime(e, resolvedAt);
  if (tMs < rel) return smooth((tMs - e.t) / EXCURSION_RAMP_MS);
  const atRelease = smooth((rel - e.t) / EXCURSION_RAMP_MS);
  return atRelease * (1 - smooth((tMs - rel) / RETURN_RAMP_MS));
}

/** Needle position (0–100) at time t, given which excursions were already reported. */
export function needleAt(
  sched: Pick<Schedule, 'wander' | 'excursions'>,
  tMs: number,
  resolved: Readonly<Record<number, number>> = {},
): number {
  const base = wanderAt(sched.wander, tMs);
  for (const e of sched.excursions) {
    if (e.t > tMs) break;
    const pull = excursionPull(e, tMs, resolved[e.id]);
    if (pull > 0) {
      const target = EXCURSION_TARGET[e.dir] + 1.5 * Math.sin(tMs / 260);
      return base + (target - base) * pull;
    }
  }
  return base;
}

export const outOfBand = (pos: number) => pos < BAND[0] || pos > BAND[1];

/** Zone 1 (bottom) … 5 (top) of a needle position. */
export const zoneOf = (pos: number) => Math.max(1, Math.min(ZONES, Math.floor(pos / (100 / ZONES)) + 1));

/** A reported zone is right if it is the needle's zone, or a neighbour when the needle sits on the line. */
export function zoneOk(pos: number, zone: number): boolean {
  return zoneOf(pos) === zone || zoneOf(pos - ZONE_TOLERANCE) === zone || zoneOf(pos + ZONE_TOLERANCE) === zone;
}

/** Arrow height (0 bottom … 1 top) at time t: a slow up-and-down drift. */
export function arrowYAt(m: ArrowMotion, tMs: number): number {
  const t = tMs / S;
  const s = Math.sin((2 * Math.PI * t) / m.period + m.phase);
  return 0.5 + 0.42 * s;
}

// ── generators ───────────────────────────────────────────────────────────────

function lamps(rng: Rng, pace: Pace, durationMs: number): LampEvent[] {
  const spec = PACE_SPEC[pace];
  const out: LampEvent[] = [];
  let t = rng.range(5, 9) * S;
  let prev = -1;
  while (t + spec.lampWindow * S <= durationMs - 500) {
    let cell: number;
    do cell = rng.int(0, GRID_COLS.length * GRID_ROWS);
    while (cell === prev);
    prev = cell;
    out.push({ id: out.length, t, end: t + spec.lampWindow * S, col: cell % GRID_COLS.length, row: Math.floor(cell / GRID_COLS.length) });
    t += between(rng, spec.lampGap);
  }
  return out;
}

function arrows(rng: Rng, pace: Pace, durationMs: number): ArrowEpoch[] {
  const out: ArrowEpoch[] = [];
  let t = 0;
  let prev = -1;
  while (t < durationMs) {
    let v: number;
    // A new number differs in both digits, so a change is never a one-digit flicker.
    do v = rng.int(10, 100);
    while (prev >= 0 && (Math.floor(v / 10) === Math.floor(prev / 10) || v % 10 === prev % 10));
    prev = v;
    const end = Math.min(durationMs, t + between(rng, PACE_SPEC[pace].arrowEpoch));
    out.push({ id: out.length, t, end, value: v });
    t = end;
  }
  return out;
}

export function makeMathItems(rng: Rng, n: number): MathItem[] {
  const out: MathItem[] = [];
  let prevKind = -1;
  while (out.length < n) {
    let kind = rng.int(0, 4);
    if (kind === prevKind) kind = (kind + 1 + rng.int(0, 3)) % 4;
    prevKind = kind;
    let text: string;
    let answer: number;
    if (kind === 0) {
      const a = rng.int(12, 80);
      const b = rng.bool(0.6) ? rng.int(3, 10) : rng.int(11, 30);
      text = `${a} + ${b}`;
      answer = a + b;
    } else if (kind === 1) {
      const a = rng.int(25, 100);
      const b = rng.bool(0.6) ? rng.int(3, 10) : rng.int(11, 20);
      text = `${a} − ${b}`;
      answer = a - b;
    } else if (kind === 2) {
      const a = rng.int(3, 10);
      const b = rng.int(3, 10);
      text = `${a} × ${b}`;
      answer = a * b;
    } else {
      const b = rng.int(3, 10);
      const q = rng.int(3, 10);
      text = `${b * q} ÷ ${b}`;
      answer = q;
    }
    out.push({ id: out.length, text, answer });
  }
  return out;
}

/** Find when the needle actually leaves the band after an excursion starts (unreported). */
function exitTimeOf(w: GaugeWander, e: Omit<GaugeExcursion, 'exitT' | 'deadline'>): number {
  const probe: GaugeExcursion = { ...e, exitT: e.t, deadline: Number.POSITIVE_INFINITY };
  for (let dt = 0; dt <= EXCURSION_RAMP_MS; dt += 10) {
    if (outOfBand(needleAt({ wander: w, excursions: [probe] }, e.t + dt))) return e.t + dt;
  }
  throw new Error('excursion never leaves the band');
}

function excursions(rng: Rng, pace: Pace, durationMs: number, w: GaugeWander): GaugeExcursion[] {
  const spec = PACE_SPEC[pace];
  const out: GaugeExcursion[] = [];
  let t = rng.range(10, 16) * S;
  for (;;) {
    const dir = rng.bool() ? 'up' : 'down';
    const exitT = exitTimeOf(w, { id: out.length, t, dir });
    const deadline = exitT + spec.excursionWindow * S;
    if (deadline + RETURN_RAMP_MS > durationMs - 500) break;
    out.push({ id: out.length, t, exitT, deadline, dir });
    t = Math.max(t + between(rng, spec.excursionGap), deadline + RETURN_RAMP_MS + 1500);
  }
  return out;
}

function reports(rng: Rng, pace: Pace, durationMs: number, exc: GaugeExcursion[]): GaugeReport[] {
  const spec = PACE_SPEC[pace];
  const win = spec.reportWindow * S;
  const out: GaugeReport[] = [];
  let t = rng.range(15, 25) * S;
  for (;;) {
    // Never while the needle is out of the band (or coming back): the report is about the band position.
    let moved = true;
    while (moved) {
      moved = false;
      for (const e of exc) {
        const busyFrom = e.t - 500;
        const busyTo = e.deadline + RETURN_RAMP_MS + 500;
        if (t < busyTo && t + win > busyFrom) {
          t = busyTo;
          moved = true;
        }
      }
    }
    if (t + win > durationMs - 500) break;
    out.push({ id: out.length, t, deadline: t + win });
    t += between(rng, spec.reportGap);
  }
  return out;
}

function verbalTimes(rng: Rng, pace: Pace, durationMs: number): { t: number; deadline: number }[] {
  const spec = PACE_SPEC[pace];
  const out: { t: number; deadline: number }[] = [];
  let t = rng.range(6, 10) * S;
  while (t + spec.verbalWindow * S <= durationMs - 500) {
    out.push({ t, deadline: t + spec.verbalWindow * S });
    t = Math.max(t + between(rng, spec.verbalGap), t + (spec.verbalWindow + 2) * S);
  }
  return out;
}

/** Number of arithmetic items on the self-paced list (more than anyone can do). */
export const MATH_LIST_SIZE = 150;

export function buildSchedule(seed: number, durationSec: number, pace: Pace, today: number): Schedule {
  const durationMs = Math.round(durationSec * S);
  const wr = stream(seed, 0);
  const wander: GaugeWander = {
    a1: wr.range(10, 13),
    f1: 1 / wr.range(9, 13),
    p1: wr.range(0, 2 * Math.PI),
    a2: wr.range(4, 6),
    f2: 1 / wr.range(3.5, 5.5),
    p2: wr.range(0, 2 * Math.PI),
  };
  const arrowMotion: ArrowMotion = { period: wr.range(6, 9), phase: wr.range(0, 2 * Math.PI) };
  const exc = excursions(stream(seed, 4), pace, durationMs, wander);
  const vt = verbalTimes(stream(seed, 6), pace, durationMs);
  const items = makeVerbalSequence(seed ^ 0x51a9, vt.length, {
    kinds: MU_VERBAL_KINDS,
    load: PACE_SPEC[pace].verbalLoad,
    today,
  });
  const verbal: VerbalEvent[] = vt.map((v, i) => ({ id: i, ...v, item: items[i]! }));
  return {
    seed,
    durationMs,
    lamps: lamps(stream(seed, 1), pace, durationMs),
    arrows: arrows(stream(seed, 2), pace, durationMs),
    math: makeMathItems(stream(seed, 3), MATH_LIST_SIZE),
    excursions: exc,
    reports: reports(stream(seed, 5), pace, durationMs, exc),
    verbal,
    wander,
    arrowMotion,
  };
}
