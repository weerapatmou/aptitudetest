import { describe, expect, it } from 'vitest';
import { generateSeriesQuestion, generateSession, GENERATORS_BY_DIFFICULTY } from '../generate';
import { makeRng } from '../generate/rng';
import { LENGTH_OVERRIDE, LEVEL_SPEC } from '../generate/difficulty';
import { completesSimpleFamily, rivalAnswers } from '../generate/ambiguity';
import { matchesSignature, signatureFor, uniqueMidpoint } from '../generate/distractors';
import { maxTermFor } from '../generate/tractability';
import type { Difficulty, SeriesQuestion } from '../types';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const SEEDS = seedCount(600); // per level (SEEDS_SCALE=10 → 6000)

const cache = new Map<Difficulty, SeriesQuestion[]>();
function sample(d: Difficulty): SeriesQuestion[] {
  if (!cache.has(d)) {
    cache.set(
      d,
      Array.from({ length: SEEDS }, (_, s) => generateSeriesQuestion(d, makeRng(s + 1))),
    );
  }
  return cache.get(d)!;
}

describe('pattern generators', () => {
  for (const d of LEVELS) {
    for (const gen of new Set(GENERATORS_BY_DIFFICULTY[d])) {
      it(`[${d}] ${gen.name} builds a consistent pattern`, () => {
        for (let s = 1; s <= 40; s++) {
          const len = LEVEL_SPEC[d].length[1];
          const p = gen(makeRng(s), len);
          expect(p.difficulty).toBe(d);
          const n = p.terms.length;
          expect(n === len || n === LENGTH_OVERRIDE[p.kind] || p.kind === 'mul-const').toBe(true);
          expect(p.terms.every(Number.isFinite)).toBe(true);
          expect(p.steps.length).toBe(n - 1);
          expect(p.traps.length).toBe(n);
          if (p.stepNotes) expect(p.stepNotes.length).toBe(n - 1);
          if (p.layer2) expect(p.layer2.steps.length).toBe(n - 2);
          if (p.lanes) {
            const covered = p.lanes.flatMap((l) => l.indices).sort((a, b) => a - b);
            expect(covered).toEqual(p.terms.map((_, i) => i));
            for (const l of p.lanes) expect(l.steps.length).toBe(l.indices.length - 1);
          }
          expect(p.formula.length).toBeGreaterThan(0);
          expect(p.explanation.length).toBeGreaterThan(0);
        }
      });
    }
  }
});

describe.each(LEVELS)('%s level invariants over many seeds', (d) => {
  const spec = LEVEL_SPEC[d];

  it('every item is well-formed with exactly one correct option', () => {
    for (const q of sample(d)) {
      expect(q.difficulty).toBe(d);
      expect(q.options.length).toBe(4);
      expect(q.options.filter((o) => o.isCorrect).length).toBe(1);
      const values = q.options.map((o) => o.value);
      expect(new Set(values).size).toBe(4);
      const correct = q.options.find((o) => o.isCorrect)!;
      expect(correct.value).toBe(q.correctValue);
      expect(q.pattern.terms[q.missingIndex]).toBe(q.correctValue);
      expect(q.visibleTerms[q.missingIndex]).toBeNull();
      q.visibleTerms.forEach((t, i) => {
        if (i !== q.missingIndex) expect(t).toBe(q.pattern.terms[i]);
      });
      for (const o of q.options) {
        expect(Number.isInteger(o.value)).toBe(true);
        expect(o.rationale.length).toBeGreaterThan(0);
        if (!o.isCorrect) expect(o.distractorKind).toBeDefined();
      }
    }
  });

  it('terms are positive whole numbers within the level cap and length spec', () => {
    for (const q of sample(d)) {
      const { terms, kind } = q.pattern;
      const cap = maxTermFor(q.pattern);
      expect(cap).toBeLessThanOrEqual(spec.maxTermMul ?? spec.maxTerm);
      for (const t of terms) {
        expect(Number.isInteger(t)).toBe(true);
        expect(t).toBeGreaterThan(0);
        expect(t).toBeLessThanOrEqual(cap);
      }
      const want = LENGTH_OVERRIDE[kind];
      if (want !== undefined) expect(terms.length).toBe(want);
      else if (kind !== 'mul-const') {
        expect(terms.length).toBeGreaterThanOrEqual(spec.length[0]);
        expect(terms.length).toBeLessThanOrEqual(spec.length[1]);
      }
    }
  });

  it('has one answer: no simple rule family fits the visible terms with another value', () => {
    for (const q of sample(d)) {
      expect(rivalAnswers(q.pattern.terms, q.missingIndex)).toEqual([]);
      for (const o of q.options) {
        if (!o.isCorrect) {
          expect(completesSimpleFamily(q.pattern.terms, q.missingIndex, o.value)).toBe(false);
        }
      }
    }
  });

  it('no option can be ruled out by sign, parity/last digit, range, or being a visible term', () => {
    for (const q of sample(d)) {
      const sig = signatureFor(q.pattern.terms, q.missingIndex);
      const visible = new Set(q.visibleTerms.filter((t): t is number => t !== null));
      for (const o of q.options) {
        expect(matchesSignature(o.value, sig)).toBe(true);
        if (!o.isCorrect) expect(visible.has(o.value)).toBe(false);
      }
    }
  });

  it("the answer's rank among the option values is ~uniform (no 'pick the middle')", () => {
    const rank = [0, 0, 0, 0];
    let midpointGiveaways = 0;
    for (const q of sample(d)) {
      const sorted = q.options.map((o) => o.value).sort((a, b) => a - b);
      rank[sorted.indexOf(q.correctValue)]!++;
      const wrong = q.options.filter((o) => !o.isCorrect).map((o) => o.value);
      if (uniqueMidpoint(q.correctValue, wrong)) midpointGiveaways++;
    }
    // 0.25 ± 0.08 at 1500 items, rescaled to the sweep size.
    const tol = scaledTolerance(0.08, 1500, SEEDS);
    for (const r of rank) {
      expect(r / SEEDS).toBeGreaterThan(0.25 - tol);
      expect(r / SEEDS).toBeLessThan(0.25 + tol);
    }
    expect(midpointGiveaways).toBe(0);
  });

  it('correct position A–D is ~25% each', () => {
    const pos = [0, 0, 0, 0];
    for (const q of sample(d)) pos[q.options.findIndex((o) => o.isCorrect)]!++;
    // 0.25 ± 0.05 at 1500 items, rescaled to the sweep size.
    const tol = scaledTolerance(0.05, 1500, SEEDS);
    for (const p of pos) {
      expect(p / SEEDS).toBeGreaterThan(0.25 - tol);
      expect(p / SEEDS).toBeLessThan(0.25 + tol);
    }
  });

  it('closeness heuristics (medoid / nearest the mean) do no better than chance', () => {
    let medoid = 0;
    let nearMean = 0;
    for (const q of sample(d)) {
      const vals = q.options.map((o) => o.value);
      const cost = (v: number) => vals.reduce((a, b) => a + Math.abs(b - v), 0);
      if ([...vals].sort((a, b) => cost(a) - cost(b))[0] === q.correctValue) medoid++;
      const mean = vals.reduce((a, b) => a + b, 0) / 4;
      if ([...vals].sort((a, b) => Math.abs(a - mean) - Math.abs(b - mean))[0] === q.correctValue)
        nearMean++;
    }
    expect(medoid / SEEDS).toBeLessThan(0.35);
    expect(nearMean / SEEDS).toBeLessThan(0.35);
  });

  it('uses every rule family of the level', () => {
    const kinds = new Set(sample(d).map((q) => q.pattern.kind));
    const expected = new Set(GENERATORS_BY_DIFFICULTY[d].map((g) => g(makeRng(1), spec.length[1]).kind));
    expect(kinds).toEqual(expected);
  });
});

describe('levels differ along the skill', () => {
  it('rule families do not overlap between levels', () => {
    const byLevel = LEVELS.map((d) => new Set(sample(d).map((q) => q.pattern.kind)));
    for (let i = 0; i < byLevel.length; i++) {
      for (let j = i + 1; j < byLevel.length; j++) {
        for (const k of byLevel[i]!) expect(byLevel[j]!.has(k)).toBe(false);
      }
    }
  });

  it('hard and expert always blank the last term; easy and medium sometimes blank mid-series', () => {
    for (const d of ['hard', 'expert'] as const) {
      for (const q of sample(d)) expect(q.missingIndex).toBe(q.visibleTerms.length - 1);
    }
    for (const d of ['easy', 'medium'] as const) {
      const mid = sample(d).filter((q) => q.missingIndex !== q.visibleTerms.length - 1).length;
      expect(mid / SEEDS).toBeGreaterThan(0.15);
      expect(mid / SEEDS).toBeLessThan(0.45);
    }
  });

  it('series get longer and more layered as the level rises', () => {
    const meanLen = LEVELS.map(
      (d) => sample(d).reduce((a, q) => a + q.pattern.terms.length, 0) / SEEDS,
    );
    for (let i = 1; i < meanLen.length; i++) expect(meanLen[i]!).toBeGreaterThan(meanLen[i - 1]!);
    // Easy items are single-operation: every step label is identical or alternates with period 2.
    for (const q of sample('easy')) {
      const s = q.pattern.steps;
      expect(s.every((x, i) => i < 2 || x === s[i - 2])).toBe(true);
    }
  });
});

describe('generateSeriesQuestion / generateSession', () => {
  it('mixed difficulty produces every level', () => {
    const rng = makeRng(7);
    const seen = new Set<string>();
    for (let i = 0; i < 80; i++) seen.add(generateSeriesQuestion('mixed', rng).difficulty);
    expect(seen.size).toBe(4);
  });

  it('seeded generation is deterministic', () => {
    const a = generateSession({ count: 10, difficulty: 'mixed' }, 12345);
    const b = generateSession({ count: 10, difficulty: 'mixed' }, 12345);
    expect(a.map((q) => q.options.map((o) => o.value))).toEqual(b.map((q) => q.options.map((o) => o.value)));
    expect(a.map((q) => q.pattern.terms)).toEqual(b.map((q) => q.pattern.terms));
  });

  it('produces the requested number of questions at the chosen level', () => {
    for (const d of LEVELS) {
      const session = generateSession({ count: 8, difficulty: d }, 5);
      expect(session.length).toBe(8);
      for (const q of session) expect(q.difficulty).toBe(d);
    }
  });
});

describe('ambiguity guard', () => {
  it('flags a run that a constant-ratio rule completes differently', () => {
    // 1, 2, 4, 8, 16 → 32 by ×2; a "31" answer would be ambiguous.
    expect(rivalAnswers([1, 2, 4, 8, 16, 31], 5).map((r) => r.value)).toContain(32);
    expect(rivalAnswers([1, 2, 4, 8, 16, 32], 5)).toEqual([]);
  });

  it('rejects a wrong option that turns the run into a simple family', () => {
    // gap-grows 3, 4, 6, 9, 13 → 18; 17 is just "+4 again" (not a family), 18 is the answer.
    expect(completesSimpleFamily([3, 4, 6, 9, 13, 18], 5, 17)).toBe(false);
    // 5, 10, 15, 20 → 25 fits a constant difference.
    expect(completesSimpleFamily([5, 10, 15, 20, 26], 4, 25)).toBe(true);
  });
});
