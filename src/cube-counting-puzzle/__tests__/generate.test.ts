import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession } from '../generate';
import { distractorRadius } from '../generate/distractors';
import { hiddenCubes } from '../generate/counting';
import { makeRng } from '../generate/rng';
import type { Difficulty, DifficultyOrMixed } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const DIFFS: DifficultyOrMixed[] = ['easy', 'normal', 'hard', 'mixed'];
const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];

describe('cube-counting puzzle — structure', () => {
  for (const diff of DIFFS) {
    it(`${diff}: 4 unique choices, exactly one correct = total`, async () => {
      for (let i = 0; i < seedCount(75); i++) {
        await sweepYield(i);
        const p = generatePuzzle(diff, makeRng(0xaa + i), `t-${i}`);
        expect(p.choices.length).toBe(4);

        const correct = p.choices.filter((c) => c.isCorrect);
        expect(correct.length).toBe(1);
        expect(correct[0]!.value).toBe(p.arrangement.total);
        expect(p.choices[p.correctIndex]!.isCorrect).toBe(true);

        // All option values are distinct positive integers.
        const values = p.choices.map((c) => c.value);
        expect(new Set(values).size).toBe(4);
        for (const v of values) expect(v).toBeGreaterThanOrEqual(1);

        // Every distractor carries a non-empty rationale and a wrong-kind tag.
        for (const c of p.choices) {
          expect(c.rationale.length).toBeGreaterThan(0);
          if (!c.isCorrect) expect(c.kind).not.toBe('correct');
        }

        // viewBox is a well-formed "minX minY w h" string with positive size.
        const parts = p.viewBox.split(' ').map(Number);
        expect(parts).toHaveLength(4);
        expect(parts[2]!).toBeGreaterThan(0);
        expect(parts[3]!).toBeGreaterThan(0);
      }
    });
  }
});

describe('cube-counting distractors — no shortcuts', () => {
  for (const diff of LEVELS) {
    it(`${diff}: every wrong answer is within ±35% (min ±3) of the answer`, async () => {
      for (let i = 0; i < seedCount(250); i++) {
        await sweepYield(i);
        const p = generatePuzzle(diff, makeRng(0x5a1 + i));
        const t = p.arrangement.total;
        const r = distractorRadius(t);
        expect(r).toBe(Math.max(3, Math.round(t * 0.35)));
        for (const c of p.choices) expect(Math.abs(c.value - t)).toBeLessThanOrEqual(r);
      }
    });

    it(`${diff}: the answer's rank among the 4 values and its letter are uniform`, async () => {
      const N = seedCount(600);
      const rank = [0, 0, 0, 0];
      const pos = [0, 0, 0, 0];
      for (let i = 0; i < N; i++) {
        await sweepYield(i);
        const p = generatePuzzle(diff, makeRng(0xbeef + i * 31));
        const t = p.arrangement.total;
        rank[p.choices.filter((c) => c.value < t).length]! += 1;
        pos[p.correctIndex]! += 1;
      }
      // 0.25 ± 0.05 at 1200 items (4σ), rescaled to the sweep size.
      const tol = scaledTolerance(0.05, 1200, N);
      for (const n of [...rank, ...pos]) {
        expect(n / N).toBeGreaterThan(0.25 - tol);
        expect(n / N).toBeLessThan(0.25 + tol);
      }
    });

    it(`${diff}: parity never singles out the answer`, async () => {
      let withOddOneOut = 0;
      let correctIsOddOneOut = 0;
      for (let i = 0; i < seedCount(400); i++) {
        await sweepYield(i);
        const p = generatePuzzle(diff, makeRng(0x9a7 + i));
        const par = p.choices.map((c) => c.value % 2);
        const ones = par.filter((x) => x === 1).length;
        if (ones === 1 || ones === 3) {
          withOddOneOut++;
          const odd = ones === 1 ? 1 : 0;
          if (par[p.correctIndex] === odd) correctIsOddOneOut++;
        }
      }
      expect(correctIsOddOneOut / withOddOneOut).toBeLessThan(0.35);
    });

    it(`${diff}: the "forgot the hidden cubes" trap appears often`, async () => {
      let trap = 0;
      const N = seedCount(200);
      for (let i = 0; i < N; i++) {
        await sweepYield(i);
        const p = generatePuzzle(diff, makeRng(0x7a + i));
        const v = p.arrangement.total - hiddenCubes(p.arrangement);
        if (p.choices.some((c) => c.kind === 'visible-only' && c.value === v)) trap++;
      }
      expect(trap / N).toBeGreaterThan(0.35);
    });
  }
});

describe('cube-counting session — determinism', () => {
  it('same seed reproduces the same session', () => {
    const settings = { count: 12, difficulty: 'mixed' as const };
    const a = generateSession(settings, 777);
    const b = generateSession(settings, 777);
    expect(a.map((p) => p.choices.map((c) => c.value))).toEqual(
      b.map((p) => p.choices.map((c) => c.value)),
    );
    expect(a.map((p) => p.arrangement.total)).toEqual(b.map((p) => p.arrangement.total));
  });

  it('produces the requested number of puzzles', () => {
    expect(generateSession({ count: 20, difficulty: 'easy' }, 1).length).toBe(20);
    expect(generateSession({ count: 40, difficulty: 'hard' }, 2).length).toBe(40);
  });
});
