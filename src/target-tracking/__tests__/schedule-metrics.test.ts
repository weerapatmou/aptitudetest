import { describe, expect, it } from 'vitest';
import { seedCount } from '@/shared/testing/seeds';
import { DIGITS_BY_LOAD } from '@/shared/verbal';
import { QUESTION_PHASES } from '../difficulty';
import { accumulate, dualTaskCost, emptyAcc, questionAccuracy } from '../metrics';
import { DT } from '../physics';
import { buildQuestions, phaseAt, questionAt } from '../schedule';

describe('question schedule', () => {
  const N = seedCount(20);

  it('is deterministic per seed', () => {
    expect(buildQuestions(31, 300_000, 'en', 2)).toEqual(buildQuestions(31, 300_000, 'en', 2));
    expect(buildQuestions(31, 300_000, 'en', 2).map((q) => q.item.key)).not.toEqual(
      buildQuestions(32, 300_000, 'en', 2).map((q) => q.item.key),
    );
  });

  it('windows never overlap, all fit in the run, no question repeats, no kind twice in a row', () => {
    for (let seed = 0; seed < N; seed++)
      for (const lang of ['th', 'en'] as const) {
        const qs = buildQuestions(seed, 300_000, lang, seed % 7);
        expect(qs.length).toBeGreaterThanOrEqual(12);
        for (const [i, q] of qs.entries()) {
          expect(q.t).toBeLessThan(q.spokenUntil);
          expect(q.spokenUntil).toBeLessThan(q.answerUntil);
          expect(q.answerUntil).toBeLessThan(q.gradeUntil);
          expect(q.gradeUntil).toBeLessThanOrEqual(300_000);
          if (i) {
            expect(q.t).toBeGreaterThan(qs[i - 1]!.gradeUntil);
            expect(q.item.kind).not.toBe(qs[i - 1]!.item.kind);
          }
        }
        expect(new Set(qs.map((q) => q.item.key)).size).toBe(qs.length);
      }
  });

  it('working-memory load ramps up: phase kinds and loads, longer digit spans later', () => {
    for (let seed = 0; seed < N; seed++) {
      const qs = buildQuestions(seed, 300_000, 'en', 0);
      for (const q of qs) {
        expect(q.phase).toBe(phaseAt(q.t, 300_000));
        expect(QUESTION_PHASES[q.phase]!.kinds).toContain(q.item.kind);
        expect(q.item.load).toBeGreaterThanOrEqual(QUESTION_PHASES[q.phase]!.load === 1 ? 1 : 2);
        if (q.item.kind === 'digitsBack') expect(q.item.accept[0]!.length).toBe(DIGITS_BY_LOAD[q.item.load]);
      }
      expect(qs.some((q) => q.phase === 0)).toBe(true);
      expect(qs.some((q) => q.phase === 2)).toBe(true);
      // Later questions keep the mind busy for longer (longer think windows).
      const think = (p: number) => {
        const xs = qs.filter((q) => q.phase === p).map((q) => q.answerUntil - q.spokenUntil);
        return xs.reduce((x, y) => x + y, 0) / xs.length;
      };
      expect(think(2)).toBeGreaterThan(think(0));
    }
  });

  it('questionAt finds the active question', () => {
    const qs = buildQuestions(3, 120_000, 'th', 1);
    expect(questionAt(qs, qs[0]!.t + 1)).toBe(qs[0]);
    expect(questionAt(qs, qs[0]!.gradeUntil + 1)).toBeNull();
  });
});

describe('dual-task metrics', () => {
  it('tracking with vs without a question', () => {
    const acc = emptyAcc();
    // 30 s free, always near, 6 hits; 30 s loaded, near half the time, 3 hits.
    const steps = Math.round(30 / DT);
    for (let i = 0; i < steps; i++) accumulate(acc, 10, false, i % 300 === 0 ? [{ kind: 'hit', t: 0 }] : []);
    for (let i = 0; i < steps; i++)
      accumulate(acc, i % 2 ? 200 : 10, true, i % 600 === 0 ? [{ kind: 'hit', t: 0 }] : []);
    const c = dualTaskCost(acc);
    expect(c.free.seconds).toBeCloseTo(30, 1);
    expect(c.free.onTarget).toBe(1);
    expect(c.loaded.onTarget).toBeCloseTo(0.5, 6);
    expect(c.onTargetDrop).toBeCloseTo(50, 6);
    expect(c.free.hitsPerMin).toBeCloseTo(12, 1);
    expect(c.loaded.hitsPerMin).toBeCloseTo(6, 1);
    expect(c.hitRateDrop).toBeCloseTo(0.5, 2);
  });

  it('no cost reported with too little time in a bucket', () => {
    const acc = emptyAcc();
    for (let i = 0; i < 100; i++) accumulate(acc, 0, true, []);
    for (let i = 0; i < 3000; i++) accumulate(acc, 0, false, []);
    expect(dualTaskCost(acc).onTargetDrop).toBeNull();
  });

  it('question accuracy counts timeouts as not correct', () => {
    expect(
      questionAccuracy([
        { id: 0, verdict: true },
        { id: 1, verdict: false },
        { id: 2, verdict: null },
        { id: 3, verdict: true },
      ]),
    ).toEqual({ asked: 4, correct: 2, graded: 3, pct: 0.5 });
  });
});
