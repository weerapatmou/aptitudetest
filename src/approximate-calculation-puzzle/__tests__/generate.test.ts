import { describe, expect, it } from 'vitest';
import { generateApproxQuestion, generateSession, makeRng } from '../generate';
import { GENERATORS_BY_LEVEL, makeCtx, timeToFinish } from '../generate/archetypes/problems';
import { APPROX_LEVEL_SPEC, SHORTCUT_MARGIN, TRAP_MIN_STEPS } from '../generate/difficulty';
import type { ApproxQuestion, Difficulty } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const SEEDS = seedCount(500); // per level (SEEDS_SCALE=10 → 5000)

const cache = new Map<Difficulty, ApproxQuestion[]>();
function sample(d: Difficulty): ApproxQuestion[] {
  if (!cache.has(d)) {
    cache.set(d, Array.from({ length: SEEDS }, (_, s) => generateApproxQuestion(d, makeRng(s + 1))));
  }
  return cache.get(d)!;
}

describe('archetype generators', () => {
  for (const d of LEVELS) {
    for (const gen of GENERATORS_BY_LEVEL[d]) {
      it(`[${d}] ${gen.name} returns a finite, positive problem with text and traps`, () => {
        for (let s = 1; s <= 30; s++) {
          const p = gen(makeCtx(makeRng(s), d));
          expect(p.difficulty).toBe(d);
          expect(Number.isFinite(p.exactValue)).toBe(true);
          expect(p.exactValue).toBeGreaterThan(0);
          expect(p.estimateValue).toBeGreaterThan(0);
          expect(p.prompt.length).toBeGreaterThan(0);
          expect(p.mentalLogic.length).toBeGreaterThan(0);
          expect(p.formula.length).toBeGreaterThan(0);
          expect(p.unit.length).toBeGreaterThan(0);
          expect(p.traps.length).toBeGreaterThan(0);
        }
      });
    }
  }
});

describe.each(LEVELS)('%s level invariants over many seeds', (d) => {
  const [lo, hi] = APPROX_LEVEL_SPEC[d].spacing;

  it('5 distinct ascending positive options, exactly one correct (the estimate)', () => {
    for (const q of sample(d)) {
      expect(q.difficulty).toBe(d);
      const vals = q.options.map((o) => o.value);
      expect(vals.length).toBe(5);
      expect(new Set(vals).size).toBe(5);
      expect(vals).toEqual([...vals].sort((a, b) => a - b));
      expect(vals.every((v) => v > 0)).toBe(true);
      expect(q.options.filter((o) => o.isCorrect).length).toBe(1);
      const correct = q.options.find((o) => o.isCorrect)!;
      expect(correct.value).toBe(q.correctValue);
      expect(correct.value).toBe(q.problem.estimateValue);
      for (const o of q.options) {
        expect(o.rationale.length).toBeGreaterThan(0);
        if (!o.isCorrect) expect(o.distractorKind).toBeDefined();
      }
    }
  });

  it('ladder spacing is the level’s fixed share of the answer', () => {
    for (const q of sample(d)) {
      const share = q.step / q.correctValue;
      expect(share).toBeGreaterThanOrEqual(lo - 1e-9);
      expect(share).toBeLessThanOrEqual(hi + 1e-9);
    }
  });

  it('the correct option is clearly the closest to the exact value (shortcut error < step ÷ 2.2)', () => {
    for (const q of sample(d)) {
      const exact = q.problem.exactValue;
      expect(Math.abs(exact - q.correctValue)).toBeLessThan(q.step / SHORTCUT_MARGIN);
      const closest = q.options.reduce((b, o) =>
        Math.abs(o.value - exact) < Math.abs(b.value - exact) ? o : b,
      );
      expect(closest.isCorrect).toBe(true);
    }
  });

  it('two ladder neighbours one or two steps away, and two traps ≥ 1.5 steps away', () => {
    for (const q of sample(d)) {
      const wrong = q.options.filter((o) => !o.isCorrect);
      const ladder = wrong.filter((o) => o.distractorKind === 'ladder-neighbor');
      const traps = wrong.filter((o) => o.distractorKind !== 'ladder-neighbor');
      expect(ladder.length).toBe(2);
      expect(traps.length).toBe(2);
      for (const o of ladder) {
        const k = Math.abs(o.value - q.correctValue) / q.step;
        expect([1, 2]).toContain(Math.round(k));
        expect(Math.abs(k - Math.round(k))).toBeLessThan(1e-6);
      }
      for (const o of traps) {
        expect(Math.abs(o.value - q.correctValue)).toBeGreaterThanOrEqual(TRAP_MIN_STEPS * q.step - 1e-9);
      }
    }
  });

  it('correct position A–E is ~20% each', () => {
    const pos = [0, 0, 0, 0, 0];
    for (const q of sample(d)) pos[q.options.findIndex((o) => o.isCorrect)]!++;
    for (const p of pos) {
      expect(p / SEEDS).toBeGreaterThan(0.14);
      expect(p / SEEDS).toBeLessThan(0.26);
    }
  });

  it('“middle of three evenly spaced values” is no better than chance', () => {
    let hits = 0;
    for (const q of sample(d)) {
      const v = q.options.map((o) => o.value);
      let pick = -1;
      for (let j = 1; j < 4 && pick < 0; j++) {
        for (let i = 0; i < j && pick < 0; i++) {
          for (let k = j + 1; k < 5 && pick < 0; k++) {
            if (Math.abs(v[j]! - v[i]! - (v[k]! - v[j]!)) < 1e-9) pick = j;
          }
        }
      }
      if (pick >= 0 && q.options[pick]!.isCorrect) hits++;
    }
    expect(hits / SEEDS).toBeLessThan(0.3);
  });

  it('the mental logic says which way the exact value lies', () => {
    for (const q of sample(d)) {
      const rel = (q.problem.exactValue - q.problem.estimateValue) / q.problem.estimateValue;
      if (Math.abs(rel) < 0.003) expect(q.problem.mentalLogic).toContain('almost exactly');
      else expect(q.problem.mentalLogic).toContain(rel > 0 ? 'a little above' : 'a little below');
    }
  });

  it('uses every archetype of the level', () => {
    const kinds = new Set(sample(d).map((q) => q.problem.kind));
    expect(kinds.size).toBe(GENERATORS_BY_LEVEL[d].length);
  });
});

describe('levels differ', () => {
  it('spacing narrows level by level', () => {
    const mean = LEVELS.map(
      (d) => sample(d).reduce((a, q) => a + q.step / q.correctValue, 0) / SEEDS,
    );
    for (let i = 1; i < mean.length; i++) expect(mean[i]!).toBeLessThan(mean[i - 1]!);
  });

  it('archetypes do not overlap between levels', () => {
    const sets = LEVELS.map((d) => new Set(sample(d).map((q) => q.problem.kind)));
    for (let i = 0; i < sets.length; i++)
      for (let j = i + 1; j < sets.length; j++)
        for (const k of sets[i]!) expect(sets[j]!.has(k)).toBe(false);
  });
});

describe('content fixes', () => {
  it('jet fuel uses a realistic 0.8 kg/L', () => {
    const qs = [...sample('easy'), ...sample('hard')].filter((q) =>
      ['litres-to-kg', 'endurance'].includes(q.problem.kind),
    );
    expect(qs.length).toBeGreaterThan(0);
    for (const q of qs) expect(q.problem.prompt).toContain('0.8 kg');
  });

  it('time-to-finish answers vary', () => {
    const answers = new Set<number>();
    for (let s = 1; s <= 80; s++) answers.add(timeToFinish(makeCtx(makeRng(s), 'easy')).estimateValue);
    expect(answers.size).toBeGreaterThan(10);
  });

  it('there are aviation items at every level', () => {
    const aviation = /\b(kt|nm|Jet A-1|jet fuel|kg\/h|glidepath|lb)\b/;
    for (const d of LEVELS) expect(sample(d).some((q) => aviation.test(q.problem.prompt))).toBe(true);
  });
});

describe('generateSession', () => {
  it('produces the requested number of questions at the chosen level', () => {
    const session = generateSession({ count: 12, difficulty: 'hard' }, 1);
    expect(session.length).toBe(12);
    for (const q of session) expect(q.difficulty).toBe('hard');
  });

  it('defaults to medium for settings saved before difficulty existed', () => {
    for (const q of generateSession({ count: 6 }, 3)) expect(q.difficulty).toBe('medium');
  });

  it('seeded generation is deterministic', () => {
    const a = generateSession({ count: 15, difficulty: 'expert' }, 12345);
    const b = generateSession({ count: 15, difficulty: 'expert' }, 12345);
    expect(a.map((q) => q.options.map((o) => o.value))).toEqual(b.map((q) => q.options.map((o) => o.value)));
    expect(a.map((q) => q.problem.prompt)).toEqual(b.map((q) => q.problem.prompt));
  });

  it('different seeds produce different sessions', () => {
    const a = generateSession({ count: 15 }, 1);
    const b = generateSession({ count: 15 }, 2);
    expect(a.map((q) => q.problem.prompt)).not.toEqual(b.map((q) => q.problem.prompt));
  });
});
