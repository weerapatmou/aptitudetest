import { describe, expect, it } from 'vitest';
import { seedCount } from '@/shared/testing/seeds';
import { BAND, PACE_SPEC, RETURN_RAMP_MS } from '../difficulty';
import { arrowYAt, buildSchedule, needleAt, outOfBand, wanderAt, zoneOf, zoneOk } from '../schedule';
import type { Pace } from '../types';

const PACES: Pace[] = ['relaxed', 'standard', 'busy'];
const N = seedCount(12);

describe('schedule is seeded', () => {
  it('same seed → identical run; another seed → a different run', () => {
    const a = buildSchedule(1234, 330, 'standard', 2);
    expect(buildSchedule(1234, 330, 'standard', 2)).toEqual(a);
    const b = buildSchedule(1235, 330, 'standard', 2);
    expect(b.lamps.map((l) => [l.col, l.row])).not.toEqual(a.lamps.map((l) => [l.col, l.row]));
    expect(b.arrows.map((x) => x.value)).not.toEqual(a.arrows.map((x) => x.value));
  });

  it('a shorter run is a prefix-compatible schedule of its own (no event past the end)', () => {
    for (const sec of [60, 120, 180, 330]) {
      const s = buildSchedule(7, sec, 'standard', 0);
      const end = sec * 1000;
      for (const l of s.lamps) expect(l.end).toBeLessThanOrEqual(end);
      for (const e of s.excursions) expect(e.deadline + RETURN_RAMP_MS).toBeLessThanOrEqual(end);
      for (const r of s.reports) expect(r.deadline).toBeLessThanOrEqual(end);
      for (const v of s.verbal) expect(v.deadline).toBeLessThanOrEqual(end);
      expect(s.arrows.at(-1)!.end).toBe(end);
    }
  });
});

for (const pace of PACES)
  describe(`invariants — ${pace}`, () => {
    const spec = PACE_SPEC[pace];
    it('every task has events, and events of one task never overlap', () => {
      for (let seed = 0; seed < N; seed++) {
        const s = buildSchedule(seed, 330, pace, seed % 7);
        expect(s.lamps.length).toBeGreaterThan(8);
        expect(s.excursions.length).toBeGreaterThan(5);
        expect(s.reports.length).toBeGreaterThan(3);
        expect(s.verbal.length).toBeGreaterThan(6);
        for (let i = 1; i < s.lamps.length; i++) {
          expect(s.lamps[i]!.t).toBeGreaterThanOrEqual(s.lamps[i - 1]!.end + 2000);
          expect(s.lamps[i]!.col * 10 + s.lamps[i]!.row).not.toBe(s.lamps[i - 1]!.col * 10 + s.lamps[i - 1]!.row);
        }
        for (let i = 1; i < s.excursions.length; i++)
          expect(s.excursions[i]!.t).toBeGreaterThan(s.excursions[i - 1]!.deadline + RETURN_RAMP_MS);
        for (let i = 1; i < s.verbal.length; i++) expect(s.verbal[i]!.t).toBeGreaterThan(s.verbal[i - 1]!.deadline);
        // Arrow numbers are back to back and each change alters both digits.
        for (let i = 1; i < s.arrows.length; i++) {
          const [p, q] = [s.arrows[i - 1]!, s.arrows[i]!];
          expect(q.t).toBe(p.end);
          expect(Math.floor(q.value / 10)).not.toBe(Math.floor(p.value / 10));
          expect(q.value % 10).not.toBe(p.value % 10);
          expect(q.value).toBeGreaterThanOrEqual(10);
          expect(q.value).toBeLessThanOrEqual(99);
        }
        for (const l of s.lamps) expect(l.end - l.t).toBe(spec.lampWindow * 1000);
      }
    });

    it('the needle stays in the band except during excursions, and every excursion leaves it', () => {
      for (let seed = 0; seed < N; seed++) {
        const s = buildSchedule(seed, 330, pace, 0);
        for (let t = 0; t < s.durationMs; t += 97) expect(outOfBand(wanderAt(s.wander, t))).toBe(false);
        for (const e of s.excursions) {
          expect(outOfBand(needleAt(s, e.exitT - 30))).toBe(false);
          expect(outOfBand(needleAt(s, e.exitT + 10))).toBe(true);
          expect(needleAt(s, e.exitT + 10) > BAND[1]).toBe(e.dir === 'up');
          // Unreported: still out until the deadline, back in the band after the return ramp.
          expect(outOfBand(needleAt(s, e.deadline - 50))).toBe(true);
          expect(outOfBand(needleAt(s, e.deadline + RETURN_RAMP_MS + 20))).toBe(false);
          // Reported at exit + 1 s: back in the band soon after.
          const resolved = { [e.id]: e.exitT + 1000 };
          expect(outOfBand(needleAt(s, e.exitT + 1000 + RETURN_RAMP_MS + 20, resolved))).toBe(false);
        }
      }
    });

    it('report prompts never fall while the needle is out of the band', () => {
      for (let seed = 0; seed < N; seed++) {
        const s = buildSchedule(seed, 330, pace, 0);
        for (const r of s.reports)
          for (let t = r.t; t <= r.deadline; t += 50) expect(outOfBand(needleAt(s, t)), `seed ${seed} t ${t}`).toBe(false);
      }
    });

    it('math list items are easy and right', () => {
      const s = buildSchedule(3, 330, pace, 0);
      for (const m of s.math) {
        const [a, op, b] = m.text.split(' ') as [string, string, string];
        const x = Number(a);
        const y = Number(b);
        const want = op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : x / y;
        expect(m.answer).toBe(want);
        expect(Number.isInteger(m.answer)).toBe(true);
        expect(m.answer).toBeGreaterThan(0);
        expect(m.answer).toBeLessThan(120);
      }
    });
  });

describe('gauge zones and arrow motion', () => {
  it('zones are 1 (bottom) … 5 (top); a reading on a line accepts both neighbours', () => {
    expect(zoneOf(5)).toBe(1);
    expect(zoneOf(50)).toBe(3);
    expect(zoneOf(95)).toBe(5);
    expect(zoneOk(50, 3)).toBe(true);
    expect(zoneOk(50, 2)).toBe(false);
    expect(zoneOk(40.5, 2)).toBe(true);
    expect(zoneOk(40.5, 3)).toBe(true);
    expect(zoneOk(45, 2)).toBe(false);
  });

  it('arrow stays on its track', () => {
    const s = buildSchedule(9, 120, 'standard', 0);
    for (let t = 0; t < 120000; t += 113) {
      const y = arrowYAt(s.arrowMotion, t);
      expect(y).toBeGreaterThanOrEqual(0.05);
      expect(y).toBeLessThanOrEqual(0.95);
    }
  });
});
