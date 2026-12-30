import { describe, expect, it } from 'vitest';
import {
  DEFAULT_TARGET,
  activity,
  analyze,
  diagnose,
  ewma,
  normalizeTarget,
  sessionScore,
  statusOf,
  testStats,
  trendDelta,
  trendOf,
} from '../analytics';
import type { Session } from '../sessionLog';
import { dayKey } from '../keys';
import { DOMAIN_TESTS } from '@/demo/progress/useProgressData';

const DAY = 86_400_000;
const NOW = new Date(2026, 11, 30, 12).getTime();
let seq = 0;

/** A timed round scoring `pct` (all reached, no wrong answers unless given). */
function round(test: Session['test'], pct: number, daysAgo: number, more: Partial<Session> = {}): Session {
  const n = 20;
  const r = Math.round((pct / 100) * n);
  return { id: `s${seq++}`, t: NOW - daysAgo * DAY, test, mode: 'exam', n, r, w: 0, b: n - r, ...more };
}

describe('sessionScore', () => {
  it('deducts wrong answers like the real paper and counts items not reached as 0', () => {
    const s: Session = { id: 'a', t: 0, test: 'rotation', mode: 'exam', n: 20, r: 12, w: 4, b: 4, k: 5 };
    // (12 − 4/4) / 20 = 55%
    expect(sessionScore(s)).toBe(55);
  });

  it('has no penalty without k, and never goes below 0', () => {
    expect(sessionScore({ id: 'a', t: 0, test: 'rotation', mode: 'exam', n: 10, r: 7, w: 3, b: 0 })).toBe(70);
    expect(sessionScore({ id: 'a', t: 0, test: 'rotation', mode: 'exam', n: 10, r: 0, w: 10, b: 0, k: 2 })).toBe(0);
  });

  it('scores practice rounds by accuracy only', () => {
    expect(sessionScore({ id: 'a', t: 0, test: 'rotation', mode: 'practice', n: 10, r: 9, w: 1, b: 0 })).toBe(90);
  });
});

describe('ewma / trend', () => {
  it('weights recent rounds more', () => {
    expect(ewma([])).toBeNull();
    expect(ewma([50])).toBe(50);
    // 50 → 0.4·100 + 0.6·50 = 70
    expect(ewma([50, 100])).toBe(70);
  });

  it('compares recent rounds with the ones before, needing at least 3', () => {
    expect(trendDelta([50, 60])).toBeNull();
    // 3 rounds: the last against the one before.
    expect(trendDelta([50, 60, 70])).toBe(10);
    // 6 rounds: the last three against the three before.
    expect(trendDelta([40, 40, 40, 60, 60, 60])).toBe(20);
  });

  it('labels changes over 5 points', () => {
    expect(trendOf(6)).toBe('up');
    expect(trendOf(-6)).toBe('down');
    expect(trendOf(3)).toBe('flat');
    expect(trendOf(null)).toBeNull();
  });
});

describe('statusOf', () => {
  const T = 75;
  it('covers all five states', () => {
    expect(statusOf(null, null, null, T)).toBe('nodata');
    expect(statusOf(60, -2, 1, T)).toBe('focus');
    expect(statusOf(60, 8, 1, T)).toBe('improving');
    expect(statusOf(80, 0, 2, T)).toBe('maintain');
    expect(statusOf(80, 0, 10, T)).toBe('refresh');
  });

  it('a big drop above target still needs work', () => {
    expect(statusOf(80, -10, 0, T)).toBe('focus');
  });
});

describe('diagnose', () => {
  it('accurate but slow → speed', () => {
    const slow = [0, 1, 2].map((d) => round('pro1-deviation', 0, d, { r: 12, w: 1, b: 7 }));
    expect(diagnose(slow)).toBe('speed');
  });

  it('fast but wrong → accuracy', () => {
    const sloppy = [0, 1, 2].map((d) => round('pro1-deviation', 0, d, { r: 12, w: 8, b: 0 }));
    expect(diagnose(sloppy)).toBe('accuracy');
  });

  it('balanced → nothing to say', () => {
    expect(diagnose([round('pro1-deviation', 80, 0, { w: 2, b: 2 })])).toBeNull();
  });
});

describe('testStats', () => {
  it('builds the level from timed rounds and ignores rounds left out', () => {
    const rounds = [round('rotation', 50, 3), round('rotation', 60, 2), round('rotation', 100, 1, { x: 1 }), round('rotation', 70, 0)];
    const s = testStats('rotation', rounds, NOW, DEFAULT_TARGET);
    expect(s.rounds).toHaveLength(3);
    expect(s.levelFrom).toBe('timed');
    expect(s.level).toBeCloseTo(ewma([50, 60, 70])!, 5);
    expect(s.daysSince).toBe(0);
    expect(s.best).toBe(70);
  });

  it('falls back to practice accuracy when there is no timed round', () => {
    const p: Session = { id: 'p', t: NOW, test: 'rotation', mode: 'practice', n: 10, r: 9, w: 1, b: 0 };
    const s = testStats('rotation', [p], NOW, DEFAULT_TARGET);
    expect(s.levelFrom).toBe('practice');
    expect(s.level).toBe(90);
    expect(s.provisional).toBe(true);
    expect(s.status).toBe('maintain');
  });

  it('has no level without rounds', () => {
    const s = testStats('rotation', [], NOW, DEFAULT_TARGET);
    expect(s.level).toBeNull();
    expect(s.status).toBe('nodata');
  });
});

describe('analyze', () => {
  it('weights exam-format tests above basic and archived ones in a domain', () => {
    const a = analyze(
      [round('pro1-box-folding', 90, 0), round('block-touching', 60, 0), round('net-folding', 30, 0)],
      DOMAIN_TESTS,
      NOW,
    );
    const d = a.domains.find((x) => x.domain === 'spatial-3d')!;
    // (90·2 + 60·1 + 30·0.5) / 3.5
    expect(d.level).toBeCloseTo((90 * 2 + 60 + 30 * 0.5) / 3.5, 1);
    expect(d.tried).toBe(2); // archived net-folding not counted in coverage
  });

  it('recommends the biggest gaps first, one per domain', () => {
    const a = analyze(
      [
        round('pro1-deviation', 40, 0),
        round('mock-similarity', 50, 0),
        round('pro1-box-folding', 70, 0),
        round('rotation', 95, 20),
      ],
      DOMAIN_TESTS,
      NOW,
    );
    const recs = a.recommendations;
    expect(recs).toHaveLength(3);
    expect(recs[0]!.test).toBe('pro1-deviation');
    expect(new Set(recs.map((r) => r.domain)).size).toBe(recs.length);
    expect(recs.some((r) => r.test === 'mock-similarity')).toBe(false); // same domain as the first
  });

  it('suggests refreshing a skill at target that went quiet', () => {
    const a = analyze([round('rotation', 95, 20)], DOMAIN_TESTS, NOW);
    expect(a.byTest.get('rotation')!.status).toBe('refresh');
    expect(a.recommendations.find((r) => r.test === 'rotation')?.reason).toContain('20 วัน');
  });
});

describe('activity / target', () => {
  it('counts days, rounds and items in the window', () => {
    const s = [round('rotation', 50, 0), round('rotation', 50, 0.1), round('rotation', 50, 3), round('rotation', 50, 10)];
    expect(activity(s, NOW, 7, (d) => dayKey(d))).toEqual({ days: 2, rounds: 3, items: 60 });
  });

  it('keeps the target in range', () => {
    expect(normalizeTarget(80)).toBe(80);
    expect(normalizeTarget('70')).toBe(70);
    expect(normalizeTarget(5)).toBe(DEFAULT_TARGET);
    expect(normalizeTarget(null)).toBe(DEFAULT_TARGET);
  });
});
