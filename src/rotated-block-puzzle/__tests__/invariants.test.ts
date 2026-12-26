import { describe, it, expect } from 'vitest';
import { generatePuzzle, imageSet } from '../generate';
import {
  easiestRotationBetween,
  isRotationCongruent,
  reflect,
  ROTATION_TURNS,
} from '../generate/polycube';
import { DIFFICULTY_SPEC } from '../generate/difficulty';
import { hiddenCellCount, renderSignature } from '../generate/iso';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import type { Difficulty, Puzzle } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(100); // seeds per level (SEEDS_SCALE=4 → the old 400)

const cache = new Map<Difficulty, Puzzle[]>();
/**
 * Generated in batches with event-loop yields so a long synchronous run never
 * starves vitest's worker RPC ("Timeout calling onTaskUpdate").
 */
async function items(level: Difficulty): Promise<Puzzle[]> {
  let out = cache.get(level);
  if (!out) {
    out = [];
    for (let i = 0; i < N; i++) {
      if (i % 20 === 0) await new Promise((r) => setTimeout(r, 0));
      const seed = (0x6b10c ^ (i * 0x9e3779b1)) >>> 0;
      out.push(generatePuzzle(level, makeRng(seed), `${level}-${i}`));
    }
    cache.set(level, out);
  }
  return out;
}

describe.each(LEVELS)('rotated-block invariants — %s', (level) => {
  const spec = DIFFICULTY_SPEC[level];

  it('exactly one card is a rotation of the reference; the others are not', async () => {
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      expect(p.choices).toHaveLength(5);
      const rotations = p.choices.filter((c) => isRotationCongruent(c.solid, p.reference));
      expect(rotations).toHaveLength(1);
      expect(rotations[0]).toBe(p.choices[p.correctIndex]);
      expect(p.choices[p.correctIndex]!.isCorrect).toBe(true);
    }
  });

  it('no picture is ambiguous: no distractor could be a view of the original, and the reference/correct card could not be a view of any distractor', async () => {
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      const original = imageSet(p.reference);
      const refSig = renderSignature(p.reference);
      const corSig = renderSignature(p.choices[p.correctIndex]!.solid);
      for (const c of p.choices) {
        if (c.isCorrect) continue;
        expect(original.has(renderSignature(c.solid))).toBe(false);
        const theirs = imageSet(c.solid);
        expect(theirs.has(refSig)).toBe(false);
        expect(theirs.has(corSig)).toBe(false);
      }
    }
  });

  it('every card shows all its cubes and all six images differ', async () => {
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      expect(hiddenCellCount(p.reference)).toBe(0);
      for (const c of p.choices) expect(hiddenCellCount(c.solid)).toBe(0);
      const sigs = [p.reference, ...p.choices.map((c) => c.solid)].map(renderSignature);
      expect(new Set(sigs).size).toBe(6);
    }
  });

  it(`uses ${spec.cells} cubes and always includes exactly one mirror`, async () => {
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      expect(p.reference).toHaveLength(spec.cells);
      const mirrors = p.choices.filter((c) => c.kind === 'mirror');
      expect(mirrors).toHaveLength(1);
      expect(isRotationCongruent(mirrors[0]!.solid, reflect(p.reference))).toBe(true);
    }
  });

  it('the reference→correct rotation is in the level band (easiest way)', async () => {
    const allowed = new Set(spec.rotations);
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      const cls = easiestRotationBetween(p.reference, p.choices[p.correctIndex]!.solid);
      expect(cls).not.toBeNull();
      expect(allowed.has(cls!)).toBe(true);
      expect(p.rotation).toBe(cls);
    }
  });

  if (spec.sameCount) {
    it('no counting shortcut: every card has the same number of cubes', async () => {
      for (const [i, p] of (await items(level)).entries()) {
        await sweepYield(i);
        for (const c of p.choices) expect(c.solid).toHaveLength(p.reference.length);
      }
    });
  } else {
    it('counting rules out at most one card', async () => {
      for (const [i, p] of (await items(level)).entries()) {
        await sweepYield(i);
        const off = p.choices.filter((c) => c.solid.length !== p.reference.length);
        expect(off.length).toBeLessThanOrEqual(1);
      }
    });
  }

  it('moved / added blocks are highlighted for the review', async () => {
    for (const [i, p] of (await items(level)).entries()) {
      await sweepYield(i);
      for (const c of p.choices) {
        if (c.kind === 'moved-block' || c.kind === 'added-block') expect(c.changed.length).toBe(1);
        if (c.kind === 'two-moves') expect(c.changed.length).toBe(2);
        if (c.kind === 'correct' || c.kind === 'mirror') expect(c.changed).toHaveLength(0);
      }
    }
  });

  it('the correct answer is spread evenly over A–E', async () => {
    const counts = [0, 0, 0, 0, 0];
    for (const p of await items(level)) counts[p.correctIndex]!++;
    // 0.2 ± 0.07 at 400 items, rescaled to the sweep size.
    const tol = scaledTolerance(0.07, 400, N);
    for (const n of counts) {
      expect(n / N).toBeGreaterThan(0.2 - tol);
      expect(n / N).toBeLessThan(0.2 + tol);
    }
  });
});

describe('levels really differ', () => {
  it('mean rotation effort and cube count rise with level', async () => {
    const all = [];
    for (const l of LEVELS) all.push(await items(l));
    const effort = all.map((ps) => ps.reduce((s, p) => s + ROTATION_TURNS[p.rotation], 0) / ps.length);
    expect(effort[0]).toBe(1);
    expect(effort[1]).toBe(2);
    expect(effort[2]).toBeGreaterThan(2.3);
    const cubes = all.map((ps) => ps[0]!.reference.length);
    expect(cubes).toEqual([5, 6, 7]);
  });
});
