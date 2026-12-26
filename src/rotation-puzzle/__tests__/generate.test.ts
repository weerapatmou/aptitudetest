import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession } from '../generate';
import { makeRng } from '../generate/rng';
import { ALL_INTERNAL_KINDS, type Difficulty } from '../types';
import { isPureRotationOf } from '../validation';
import { LEVEL_SPEC } from '../generate/difficulty';
import { seedCount } from '@/shared/testing/seeds';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

describe('exact correctness contract', () => {
  for (const diff of DIFFS) {
    it(`${diff}: exactly the canonical correct candidate passes isPureRotationOf`, () => {
      for (let i = 0; i < seedCount(15); i++) {
        const p = generatePuzzle(diff, { rng: makeRng(0xbe11 + i) });
        const passing = p.candidates
          .map((c, j) => ({ c, j, ok: isPureRotationOf(p.original, c) }))
          .filter((x) => x.ok);
        expect(passing.length).toBe(1);
        expect(passing[0]!.j).toBe(p.correctIndex);
        expect(passing[0]!.c.kind).toBe('correct');
      }
    });
  }
});

describe('distractor mix follows the level spec', () => {
  for (const diff of DIFFS) {
    it(`${diff}: wrong options are exactly ${LEVEL_SPEC[diff].distractors.join(', ')}`, () => {
      for (let i = 0; i < 25; i++) {
        const p = generatePuzzle(diff, { seed: 0x5eed + i });
        const kinds = p.candidates.filter((c) => c.kind !== 'correct').map((c) => c.kind).sort();
        expect(kinds).toEqual([...LEVEL_SPEC[diff].distractors].sort());
        expect(p.original.internals.length).toBe(LEVEL_SPEC[diff].elements);
      }
    });
  }
});

describe('internal-element kind coverage', () => {
  it('every internal-element kind appears across Medium ∪ Hard ∪ Expert', () => {
    const seen = new Set<string>();
    for (const diff of ['medium', 'hard', 'expert'] as const) {
      for (let i = 0; i < 40; i++) {
        const p = generatePuzzle(diff, { seed: 0xa55e + i * 7 });
        for (const el of p.original.internals) seen.add(el.kind);
      }
    }
    for (const k of ALL_INTERNAL_KINDS) expect(seen, `missing kind "${k}"`).toContain(k);
  });
});

describe('determinism', () => {
  it('the same seed replays the same session; different seeds differ', () => {
    const s = { count: 4, difficulty: 'hard' as const, mode: 'sheet' as const };
    expect(generateSession(s, 4242)).toEqual(generateSession(s, 4242));
    expect(generateSession(s, 1)).not.toEqual(generateSession(s, 2));
  });
});

describe('generatePuzzle smoke', () => {
  it('always produces 4 candidates with a valid correctIndex', () => {
    for (let i = 0; i < 30; i++) {
      const p = generatePuzzle('expert', { rng: makeRng(i) });
      expect(p.candidates.length).toBe(4);
      expect(p.correctIndex).toBeGreaterThanOrEqual(0);
      expect(p.correctIndex).toBeLessThan(4);
      expect(p.candidates[p.correctIndex]!.kind).toBe('correct');
      expect(p.viewHalf).toBeGreaterThanOrEqual(72);
      expect(p.viewHalf).toBeLessThanOrEqual(100);
    }
  });
});
