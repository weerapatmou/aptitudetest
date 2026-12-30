// Turning the round log into "what to train next". Pure: no DOM.
//
// Scoring choices (see the plan in README "Progress"):
// - A timed round scores like the real paper: right − wrong/(k−1) over all
//   items, so items not reached count 0 and blind guessing doesn't pay.
// - A practice round has no clock, so it scores accuracy only.
// - A test's level is a recency-weighted average (EWMA) of its timed rounds,
//   falling back to practice rounds when there are none yet.
// - Retest gains are fast at first and then level off, so a high, flat score
//   means "maintain", not "stuck"; a skill not practised for a week is due a
//   refresher.
// The target is our own practice goal. SIAP publishes no pass mark.

import type { TestId } from '@/demo/home/catalog';
import { DOMAINS, TEST_DOMAIN, isArchived, isExamFormat, testWeight, testsIn, type DomainId } from './domains';
import { counted, type Session } from './sessionLog';

export const TARGET_KEY = 'progress:target';
export const DEFAULT_TARGET = 75;
/** Days without practice before a skill at target is due a refresher. */
export const REFRESH_DAYS = 7;
/** Points between recent and earlier rounds that count as a real change. */
export const TREND_POINTS = 5;
/** A fall this large means "train more" even above target. */
export const DROP_POINTS = 8;
/** Spread across recent rounds that counts as unsteady. */
export const UNSTEADY_SD = 12;
const EWMA_ALPHA = 0.4;
const DAY = 86_400_000;

export type Status = 'focus' | 'improving' | 'maintain' | 'refresh' | 'nodata';
export type Trend = 'up' | 'down' | 'flat';

export const STATUS_TEXT: Record<Status, string> = {
  focus: 'ต้องฝึกเพิ่ม',
  improving: 'กำลังพัฒนา',
  maintain: 'รักษาระดับ',
  refresh: 'ควรทบทวน',
  nodata: 'ยังไม่มีข้อมูล',
};

const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

const isTimed = (s: Session) => s.mode !== 'practice';

/** A round's score, 0–100. */
export function sessionScore(s: Session): number {
  if (!isTimed(s)) {
    const a = accuracy(s);
    return a === null ? 0 : Math.round(a * 1000) / 10;
  }
  const penalty = s.k && s.k > 1 ? s.w / (s.k - 1) : 0;
  return Math.round(clamp(((s.r - penalty) / s.n) * 100) * 10) / 10;
}

/** Right out of answered (0–1), or null when nothing was answered. */
export function accuracy(s: Session): number | null {
  const a = s.r + s.w;
  return a > 0 ? s.r / a : null;
}

/** Share of items reached (0–1). */
export const completion = (s: Session) => (s.r + s.w) / s.n;

/** Items answered per minute, when the time is known. */
export function perMinute(s: Session): number | null {
  return s.sec && s.sec > 0 ? Math.round(((s.r + s.w) / (s.sec / 60)) * 10) / 10 : null;
}

export function ewma(xs: number[], alpha = EWMA_ALPHA): number | null {
  if (!xs.length) return null;
  let v = xs[0]!;
  for (const x of xs.slice(1)) v = alpha * x + (1 - alpha) * v;
  return Math.round(v * 10) / 10;
}

/** Recent rounds against the ones just before them; null with under 3 rounds. */
export function trendDelta(xs: number[]): number | null {
  if (xs.length < 3) return null;
  const k = Math.min(3, Math.floor(xs.length / 2));
  const recent = xs.slice(-k);
  const before = xs.slice(-2 * k, -k);
  return Math.round((mean(recent) - mean(before)) * 10) / 10;
}

export function trendOf(delta: number | null): Trend | null {
  if (delta === null) return null;
  return delta > TREND_POINTS ? 'up' : delta < -TREND_POINTS ? 'down' : 'flat';
}

function sd(xs: number[]): number | null {
  if (xs.length < 3) return null;
  const m = mean(xs);
  return Math.round(Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) * 10) / 10;
}

export function statusOf(level: number | null, delta: number | null, daysSince: number | null, target: number): Status {
  if (level === null) return 'nodata';
  if (level >= target) {
    if (delta !== null && delta <= -DROP_POINTS) return 'focus';
    return daysSince !== null && daysSince > REFRESH_DAYS ? 'refresh' : 'maintain';
  }
  return delta !== null && delta > TREND_POINTS ? 'improving' : 'focus';
}

export type Diagnosis = 'speed' | 'accuracy';

export const DIAGNOSIS_TEXT: Record<Diagnosis, string> = {
  speed: 'แม่นแล้ว ฝึกให้เร็วขึ้น — ข้อที่ทำไม่ทันนับเป็น 0',
  accuracy: 'ทำทันแต่ผิดเยอะ — ช้าลงนิด เน้นแม่น (ตอบผิดถูกหักคะแนน)',
};

/** Why timed rounds lose points: not reaching items, or getting them wrong. */
export function diagnose(timed: Session[]): Diagnosis | null {
  const recent = timed.slice(-3);
  if (!recent.length) return null;
  const accs = recent.map(accuracy).filter((a): a is number => a !== null);
  if (!accs.length) return null;
  const acc = mean(accs);
  const done = mean(recent.map(completion));
  if (acc >= 0.85 && done < 0.8) return 'speed';
  if (acc < 0.7 && done >= 0.9) return 'accuracy';
  return null;
}

export type TestStats = {
  test: TestId;
  domain: DomainId | null;
  /** Counted rounds, oldest first. */
  rounds: Session[];
  /** The rounds the level comes from: timed ones, or practice when there are none. */
  basis: Session[];
  levelFrom: 'timed' | 'practice' | null;
  level: number | null;
  /** Only one round so far. */
  provisional: boolean;
  delta: number | null;
  trend: Trend | null;
  sd: number | null;
  unsteady: boolean;
  best: number | null;
  last: number | null;
  daysSince: number | null;
  status: Status;
  diagnosis: Diagnosis | null;
  /** Average over the last 3 timed rounds (0–1). */
  recentAccuracy: number | null;
  recentCompletion: number | null;
  items: number;
};

export function testStats(test: TestId, all: Session[], now: number, target: number): TestStats {
  const rounds = counted(all)
    .filter((s) => s.test === test)
    .sort((a, b) => a.t - b.t);
  const timed = rounds.filter(isTimed);
  const basis = timed.length ? timed : rounds;
  const scores = basis.map(sessionScore);
  const level = ewma(scores);
  const delta = trendDelta(scores);
  const spread = sd(scores.slice(-5));
  const last = rounds.length ? rounds[rounds.length - 1]!.t : null;
  const daysSince = last === null ? null : Math.floor((now - last) / DAY);
  const recent = timed.slice(-3);
  const accs = recent.map(accuracy).filter((a): a is number => a !== null);
  return {
    test,
    domain: TEST_DOMAIN[test],
    rounds,
    basis,
    levelFrom: timed.length ? 'timed' : rounds.length ? 'practice' : null,
    level,
    provisional: basis.length === 1,
    delta,
    trend: trendOf(delta),
    sd: spread,
    unsteady: spread !== null && spread > UNSTEADY_SD,
    best: scores.length ? Math.max(...scores) : null,
    last,
    daysSince,
    status: statusOf(level, delta, daysSince, target),
    diagnosis: diagnose(timed),
    recentAccuracy: accs.length ? mean(accs) : null,
    recentCompletion: recent.length ? mean(recent.map(completion)) : null,
    items: rounds.reduce((a, s) => a + s.n, 0),
  };
}

export type DomainStats = {
  domain: DomainId;
  tests: TestStats[];
  level: number | null;
  delta: number | null;
  trend: Trend | null;
  daysSince: number | null;
  status: Status;
  /** Current tests tried / current tests in the domain (archived ones not counted). */
  tried: number;
  total: number;
};

function weighted(pairs: [value: number, weight: number][]): number | null {
  const w = pairs.reduce((a, [, x]) => a + x, 0);
  if (!w) return null;
  return Math.round((pairs.reduce((a, [v, x]) => a + v * x, 0) / w) * 10) / 10;
}

export function domainStats(domain: DomainId, byTest: Map<TestId, TestStats>, target: number): DomainStats {
  const tests = testsIn(domain).map((t) => byTest.get(t)!);
  const withLevel = tests.filter((t) => t.level !== null);
  const level = weighted(withLevel.map((t) => [t.level!, testWeight(t.test)]));
  const delta = weighted(tests.filter((t) => t.delta !== null).map((t) => [t.delta!, testWeight(t.test)]));
  const days = tests.map((t) => t.daysSince).filter((d): d is number => d !== null);
  const daysSince = days.length ? Math.min(...days) : null;
  const current = tests.filter((t) => !isArchived(t.test));
  return {
    domain,
    tests,
    level,
    delta,
    trend: trendOf(delta),
    daysSince,
    status: statusOf(level, delta, daysSince, target),
    tried: current.filter((t) => t.rounds.length > 0).length,
    total: current.length,
  };
}

export type Recommendation = { test: TestId; domain: DomainId; reason: string; priority: number };

/**
 * What to practise today: the biggest gaps below target, skills due a
 * refresher, and exam-format tests never measured. At most one per domain.
 */
export function recommend(byTest: Map<TestId, TestStats>, target: number, count = 3): Recommendation[] {
  const out: Recommendation[] = [];
  for (const s of byTest.values()) {
    if (!s.domain || isArchived(s.test)) continue;
    const boost = (isExamFormat(s.test) ? 1.5 : 1) * testWeight(s.test);
    let priority = 0;
    let reason = '';
    if (s.status === 'focus' || s.status === 'improving') {
      const gap = Math.max(0, target - (s.level ?? 0));
      priority = boost * Math.max(gap, s.delta !== null && s.delta < 0 ? -s.delta : 0, 5);
      reason =
        s.level !== null && s.level >= target
          ? `คะแนนลดลง ${Math.abs(s.delta ?? 0).toFixed(0)} แต้มจากช่วงก่อน`
          : `ต่ำกว่าเป้า ${Math.round(gap)} แต้ม`;
    } else if (s.status === 'refresh') {
      priority = boost * 10 * ((s.daysSince ?? 0) / 7);
      reason = `ไม่ได้ทบทวน ${s.daysSince} วัน`;
    } else if (s.status === 'nodata' && isExamFormat(s.test)) {
      priority = boost * 8;
      reason = 'รูปแบบสอบจริงที่ยังไม่เคยวัดผล';
    } else continue;
    out.push({ test: s.test, domain: s.domain, reason, priority });
  }
  out.sort((a, b) => b.priority - a.priority);
  const seen = new Set<DomainId>();
  return out.filter((r) => (seen.has(r.domain) ? false : (seen.add(r.domain), true))).slice(0, count);
}

export type Analysis = {
  target: number;
  byTest: Map<TestId, TestStats>;
  domains: DomainStats[];
  recommendations: Recommendation[];
};

export function analyze(sessions: Session[], tests: readonly TestId[], now: number, target = DEFAULT_TARGET): Analysis {
  const byTest = new Map<TestId, TestStats>();
  for (const t of tests) byTest.set(t, testStats(t, sessions, now, target));
  return {
    target,
    byTest,
    domains: DOMAINS.map((d) => domainStats(d.id, byTest, target)),
    recommendations: recommend(byTest, target),
  };
}

export type Activity = { days: number; rounds: number; items: number };

/** Practice in the last `days` days: distinct days, counted rounds, items. */
export function activity(sessions: Session[], now: number, days: number, dayKey: (d: Date) => string): Activity {
  const from = now - days * DAY;
  const recent = counted(sessions).filter((s) => s.t > from && s.t <= now);
  return {
    days: new Set(recent.map((s) => dayKey(new Date(s.t)))).size,
    rounds: recent.length,
    items: recent.reduce((a, s) => a + s.n, 0),
  };
}

/** Parse the stored target, falling back to the default. */
export function normalizeTarget(raw: unknown): number {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN;
  return Number.isFinite(n) && n >= 40 && n <= 100 ? Math.round(n) : DEFAULT_TARGET;
}
