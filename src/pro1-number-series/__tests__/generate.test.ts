import { describe, expect, it } from 'vitest';
import { seedCount, sweepYield, scaledTolerance } from '@/shared/testing/seeds';
import type { Pro1Level } from '@/pro1';
import { generateSession, rowEm, seriesProblem } from '../generate';
import { cmp, eq, frac, gcd, int, isInt, key, toNum, type Frac } from '../generate/frac';
import { acceptedBy, fittingFamilies, rivals, FAMILIES } from '../generate/solver';
import { majorityWinner, MAX_SLIPS, oddOneOut, spacingTell, uniqueMidpoint } from '../generate/options';
import { BUILDERS } from '../generate/rules';
import { LEVELS, MAX_ROW_EM, PHONE_ROW_PX, SET_SIZE } from '../difficulty';
import { K, RULE_KINDS, type Item } from '../types';

const LEVEL_IDS: Pro1Level[] = ['easy', 'normal', 'hard'];
const SESSIONS = seedCount(6);
const CHUNK = 3;
const seeds = (level: Pro1Level, n = SESSIONS) => Array.from({ length: n }, (_, i) => (i + 1) * 104729 + level.length * 7);

const cache = new Map<string, Item[]>();
function session(level: Pro1Level, seed: number): Item[] {
  const k = `${level}:${seed}`;
  if (!cache.has(k)) cache.set(k, generateSession(level, seed));
  return cache.get(k)!;
}
const ints = (xs: number[]) => xs.map((x) => int(x));
const familyOf = (it: Item) => {
  const fam: Record<string, string> = { arith: 'arith', geo: 'geo', second: 'poly2', interleave: 'lanes2', altops: 'alt', fib: 'fib', product: 'poly2' };
  if (it.kind === 'power') return it.sub === 'sq' ? 'poly2' : it.sub;
  if (it.kind === 'fraction') return it.sub === 'lanes' ? 'fracLanes' : it.sub === 'halve' ? 'geo' : 'arith';
  return fam[it.kind]!;
};

describe('solver', () => {
  it('flags a series that two library rules read differently', () => {
    // 1, 2, 4 → 8 (×2) or 7 (gaps +1, +2, +3): ambiguous with three shown terms
    const r = rivals(ints([1, 2, 4, 8]), 3);
    expect(r.length).toBeGreaterThan(0);
  });
  it('accepts a clean series of each kind', () => {
    expect(rivals(ints([3, 7, 11, 15, 19, 23]), 5)).toEqual([]);
    expect(rivals(ints([2, 6, 18, 54, 162, 486]), 5)).toEqual([]);
    expect(rivals(ints([2, 5, 10, 17, 26, 37]), 5)).toEqual([]);
    expect(rivals(ints([2, 3, 5, 8, 13, 21]), 5)).toEqual([]);
    expect(rivals([frac(1, 2), frac(2, 3), frac(3, 4), frac(4, 5), frac(5, 6), frac(6, 7)], 5)).toEqual([]);
  });
  it('does not count a two-term lane as a rule (it would fit anything)', () => {
    // odd positions 7, 15, ? hold only two terms: no credible lane reading
    expect(rivals(ints([3, 7, 11, 15, 19, 23]), 5)).toEqual([]);
    expect(fittingFamilies(ints([3, 7, 11, 15, 19, 99]), 5).map((f) => f.id)).not.toContain('lanes2');
  });
  it('a wrong value that completes a library rule is caught', () => {
    // 2, 4, 8, 16, ? — 32 completes ×2; 31 completes no library rule
    expect(acceptedBy(ints([2, 4, 8, 16, 32]), 4, int(32))).not.toBeNull();
    expect(acceptedBy(ints([2, 4, 8, 16, 32]), 4, int(31))).toBeNull();
    // squares are read by the constant-second-difference rule
    expect(acceptedBy(ints([1, 4, 9, 16, 25, 36]), 5, int(36))?.id).toBe('poly2');
  });
  it('fractions are exact and reduced', () => {
    expect(frac(6, 8)).toEqual(frac(3, 4));
    expect(eq(frac(-2, -4), frac(1, 2))).toBe(true);
    expect(key(frac(4, 2))).toBe('2/1');
  });
});

describe('builders', () => {
  it('every family builds at every level it appears in', () => {
    for (const level of LEVEL_IDS) {
      for (const kind of RULE_KINDS) {
        if (LEVELS[level].mix[kind] === 0) continue;
        const items = seeds(level, 2).flatMap((s) => session(level, s)).filter((i) => i.kind === kind);
        expect(items.length, `${level} ${kind}`).toBeGreaterThan(0);
      }
    }
    expect(Object.keys(BUILDERS).sort()).toEqual([...RULE_KINDS].sort());
  });
});

for (const level of LEVEL_IDS) {
  const spec = LEVELS[level];
  describe(`${level} sets`, () => {
    const all = seeds(level);
    for (let c = 0; c < all.length; c += CHUNK) {
      const chunk = all.slice(c, c + CHUNK);
      it(`seeds ${c}–${c + chunk.length - 1}: one answer, proven; options and gates`, async () => {
        for (const [si, seed] of chunk.entries()) {
          await sweepYield(si, 1);
          const items = session(level, seed);
          expect(items).toHaveLength(SET_SIZE);
          // family quotas, fraction count, inner blanks, answer positions
          for (const k of RULE_KINDS) expect(items.filter((i) => i.kind === k).length).toBe(spec.mix[k]);
          expect(items.filter((i) => i.kind === 'fraction').length).toBe(spec.mix.fraction);
          expect(items.filter((i) => i.blank !== i.terms.length - 1).length).toBe(spec.inner);
          for (let p = 0; p < K; p++) expect(items.filter((i) => i.answer === p).length).toBe(SET_SIZE / K);
          expect(new Set(items.map((i) => i.terms.map(key).join())).size).toBe(SET_SIZE);

          for (const it of items) {
            const tag = `${level} ${seed} ${it.kind}/${it.sub} ${it.terms.map(key).join(' ')} b${it.blank}`;
            const a = it.terms[it.blank]!;
            // exactly one correct option, equal to the missing term
            expect(it.options).toHaveLength(K);
            expect(it.options.filter((o) => o.correct)).toHaveLength(1);
            expect(it.options[it.answer]!.correct).toBe(true);
            expect(eq(it.options[it.answer]!.value, a)).toBe(true);
            expect(it.options.filter((o) => eq(o.value, a))).toHaveLength(1);
            // distinct, sorted ascending
            expect(new Set(it.options.map((o) => key(o.value))).size).toBe(K);
            for (let i = 1; i < K; i++) expect(cmp(it.options[i - 1]!.value, it.options[i]!.value)).toBeLessThan(0);
            // no library rule reads the shown terms differently...
            expect(rivals(it.terms, it.blank), tag).toEqual([]);
            // ...and none accepts a wrong option
            const shown = it.terms.filter((_, i) => i !== it.blank);
            for (const o of it.options) {
              if (o.correct) continue;
              expect(acceptedBy(it.terms, it.blank, o.value), `${tag} opt ${key(o.value)}`).toBeNull();
              expect(shown.some((t) => eq(t, o.value))).toBe(false);
              expect(o.why.length).toBeGreaterThan(5);
              expect(isInt(o.value)).toBe(isInt(a));
            }
            // the intended rule is visible with two terms to spare, and nothing simpler fits
            const fam = FAMILIES.find((f) => f.id === familyOf(it))!;
            expect(fittingFamilies(it.terms, it.blank, 2), tag).toContain(fam);
            expect(seriesProblem(it.terms, it.blank, fam.id, level, it.kind), tag).toBeNull();
            // shortcut guards
            const wrong = it.options.filter((o) => !o.correct).map((o) => o.value);
            expect(uniqueMidpoint(a, wrong), tag).toBe(false);
            expect(oddOneOut(a, wrong), tag).toBeNull();
            expect(majorityWinner(a, wrong), tag).toBe(false);
            expect(spacingTell(a, wrong), tag).toBe(false);
            expect(it.options.filter((o) => o.trap === 'slip').length).toBeLessThanOrEqual(MAX_SLIPS);
            // readability and range
            expect(rowEm(it.terms, it.blank)).toBeLessThanOrEqual(MAX_ROW_EM);
            // the gate means ≥ 16 px digits in the 340 px a 390 px phone gives the row
            expect(PHONE_ROW_PX / rowEm(it.terms, it.blank)).toBeGreaterThanOrEqual(16);
            for (const t of [...it.terms, ...it.options.map((o) => o.value)]) {
              expect(Math.abs(toNum(t))).toBeLessThanOrEqual(spec.maxAbs);
              expect(gcd(t.n, t.d)).toBe(1);
              if (!spec.negativeTerms) expect(t.n).toBeGreaterThanOrEqual(0);
            }
            expect(it.terms.length).toBeGreaterThanOrEqual(spec.length[0]);
            expect(it.terms.length).toBeLessThanOrEqual(it.kind === 'interleave' ? 7 : spec.length[1]);
            if (it.kind !== 'fraction') expect(it.terms.every(isInt)).toBe(true);
            else expect(isInt(a)).toBe(false);
            expect(it.rule.length).toBeGreaterThan(5);
          }
        }
      });
    }
  });
}

describe('Pro 1 profile', () => {
  it('Normal: 20 items, exactly 2 fraction items, no third-order differences, mostly simple families', () => {
    for (const seed of seeds('normal')) {
      const items = session('normal', seed);
      expect(items.filter((i) => i.kind === 'fraction')).toHaveLength(2);
      for (const it of items) {
        expect(it.sub).not.toBe('cube');
        // the rule is never "constant third difference" only
        const fits = fittingFamilies(it.terms, it.blank, 2).map((f) => f.id);
        expect(fits.some((f) => f !== 'poly3')).toBe(true);
      }
      const simple = items.filter((i) => ['arith', 'geo', 'second', 'fraction'].includes(i.kind)).length;
      expect(simple).toBeGreaterThanOrEqual(10);
    }
  });
  it('levels differ along the skill: size of numbers, inner blanks, rule mix', () => {
    const stat = (level: Pro1Level) => {
      const items = seeds(level, 4).flatMap((s) => session(level, s));
      // integer items (fraction items are small by design)
      const maxAbs = items.filter((i) => i.kind !== 'fraction').map((i) => Math.max(...i.terms.map((t) => Math.abs(toNum(t)))));
      return {
        // mean order of magnitude of the largest term
        size: maxAbs.reduce((s, v) => s + Math.log10(v + 1), 0) / maxAbs.length,
        inner: items.filter((i) => i.blank !== i.terms.length - 1).length / items.length,
        neg: items.some((i) => i.terms.some((t) => t.n < 0)),
        complex: items.filter((i) => ['interleave', 'altops', 'fib', 'power', 'product'].includes(i.kind)).length / items.length,
        fractions: items.filter((i) => i.kind === 'fraction').length / items.length,
      };
    };
    const e = stat('easy');
    const n = stat('normal');
    const h = stat('hard');
    expect(e.size).toBeLessThan(n.size);
    expect(n.size).toBeLessThan(h.size);
    expect(e.inner).toBe(0);
    expect(n.inner).toBeGreaterThan(0.1);
    expect(n.inner).toBeLessThan(0.2);
    expect(h.inner).toBeGreaterThan(n.inner);
    expect(e.neg || n.neg).toBe(false);
    expect(h.neg).toBe(true);
    expect(e.complex).toBeLessThan(n.complex);
    expect(n.complex).toBeLessThan(h.complex);
    expect(h.fractions).toBeGreaterThan(n.fractions);
  });
});

describe('no shortcuts across many items', () => {
  it('the answer is not systematically the median, max, min or the option nearest the mean', () => {
    const items = LEVEL_IDS.flatMap((l) => seeds(l).flatMap((s) => session(l, s)));
    const n = items.length;
    const tol = scaledTolerance(0.08, 360, n);
    const rate = (f: (i: Item) => boolean) => items.filter(f).length / n;
    expect(Math.abs(rate((i) => i.answer === 2) - 0.2)).toBeLessThan(tol);
    expect(Math.abs(rate((i) => i.answer === 0) - 0.2)).toBeLessThan(tol);
    expect(Math.abs(rate((i) => i.answer === K - 1) - 0.2)).toBeLessThan(tol);
    const nearestMean = (i: Item) => {
      const vs = i.options.map((o) => toNum(o.value));
      const m = vs.reduce((s, v) => s + v, 0) / vs.length;
      let best = 0;
      vs.forEach((v, j) => {
        if (Math.abs(v - m) < Math.abs(vs[best]! - m)) best = j;
      });
      return best === i.answer;
    };
    expect(rate(nearestMean)).toBeLessThan(0.2 + 2 * tol);
    // "pick the option whose last digit / parity is shared by most others"
    const parityVote = (i: Item) => {
      if (!isInt(i.options[0]!.value)) return false;
      const par = i.options.map((o) => ((o.value.n % 2) + 2) % 2);
      const odd = par.filter((p) => p === 1).length;
      const major = odd >= 3 ? 1 : 0;
      return par[i.answer] === major && par.filter((p) => p === major).length === 3;
    };
    // with a 3–2 split the majority side holds 3 of 5 options: blind voting gives 1/3 at best
    const split = items.filter((i) => isInt(i.options[0]!.value)).filter((i) => {
      const odd = i.options.filter((o) => ((o.value.n % 2) + 2) % 2 === 1).length;
      return odd === 2 || odd === 3;
    });
    if (split.length > 30) expect(split.filter(parityVote).length / split.length).toBeLessThan(0.75);
  });
  it('wrong options model several distinct mistakes, mostly near rules rather than slips', () => {
    const items = LEVEL_IDS.flatMap((l) => seeds(l, 3).flatMap((s) => session(l, s)));
    const kinds = new Set(items.flatMap((i) => i.options.map((o) => o.trap).filter(Boolean)));
    for (const k of ['kept-step', 'over-step', 'second-slip', 'wrong-op', 'wrong-lane', 'missed-alt', 'offset', 'frac-part', 'slip']) expect(kinds).toContain(k);
    const wrong = items.flatMap((i) => i.options.filter((o) => !o.correct));
    expect(wrong.filter((o) => o.trap === 'slip').length / wrong.length).toBeLessThan(0.4);
  });
});

describe('replay', () => {
  it('a seed always gives the same set', () => {
    const a = generateSession('normal', 4242);
    const b = generateSession('normal', 4242);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(generateSession('normal', 4243))).not.toBe(JSON.stringify(a));
  });
  it('sets for other levels from the same seed are not the same items', () => {
    const e = generateSession('easy', 99).map((i) => i.terms.map(key).join());
    const h = generateSession('hard', 99).map((i) => i.terms.map(key).join());
    expect(e.filter((x) => h.includes(x)).length).toBeLessThan(3);
  });
});

// keep the fraction helper honest on a hand example
describe('fraction gates', () => {
  it('fraction items show at least one fraction and use lowest terms', () => {
    for (const level of LEVEL_IDS) {
      for (const seed of seeds(level, 3)) {
        for (const it of session(level, seed).filter((i) => i.kind === 'fraction')) {
          const shown: Frac[] = it.terms.filter((_, i) => i !== it.blank);
          expect(shown.some((t) => !isInt(t))).toBe(true);
          for (const t of it.terms) expect(gcd(t.n, t.d)).toBe(1);
        }
      }
    }
  });
});
