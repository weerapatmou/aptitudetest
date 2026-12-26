import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession, signatureOf } from '../generate';
import {
  armMultiset,
  armsFromCells,
  cellsFromArms,
  congruent,
  isReadable,
  mirrorArms,
  rotationKey,
  spansThreeAxes,
  symmetryOrder,
} from '../generate/figure';
import { LEVELS } from '../difficulty';
import type { Difficulty, Puzzle } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(20);
const CHUNK = 10;

function sweep(level: Difficulty, check: (p: Puzzle) => void) {
  for (let start = 0; start < N; start += CHUNK) {
    it(`${level} seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
      for (let s = start; s < Math.min(N, start + CHUNK); s++) check(generatePuzzle(level, 1000 + s * 7919));
    });
  }
}

describe('determinism and sessions', () => {
  it('the same seed replays the same item', () => {
    for (const level of LEVEL_IDS) {
      expect(JSON.stringify(generatePuzzle(level, 4242))).toBe(JSON.stringify(generatePuzzle(level, 4242)));
    }
  });

  it('a session is deterministic per seed and has distinct signatures', () => {
    for (const difficulty of ['easy', 'normal', 'hard', 'mixed'] as const) {
      const a = generateSession({ count: 6, difficulty }, 777);
      const b = generateSession({ count: 6, difficulty }, 777);
      expect(a.map(signatureOf)).toEqual(b.map(signatureOf));
      expect(new Set(a.map(signatureOf)).size).toBe(6);
    }
  });
});

describe.each(LEVEL_IDS)('figure spec — %s', (level) => {
  const spec = LEVELS[level];
  sweep(level, (p) => {
    const F = p.reference;
    expect(p.difficulty).toBe(level);
    expect(F.cells.length).toBe(spec.cubes);
    expect(spec.arms).toContain(F.arms.length);
    expect(armsFromCells(F.cells)).toEqual(F.arms);
    expect(isReadable(F.arms)).toBe(true);
    expect(spansThreeAxes(F.arms)).toBe(true);
    // No rotational symmetry: the turn relating two poses is unique.
    expect(symmetryOrder(F.cells)).toBe(1);
    // Chiral: the mirror image is a different shape.
    expect(congruent(F.cells, cellsFromArms(mirrorArms(F.arms)))).toBe(false);
    for (let i = 1; i < F.arms.length - 1; i++) expect(F.arms[i]!.len).toBeGreaterThanOrEqual(spec.minMiddle);
  });
});

describe.each(LEVEL_IDS)('one answer — %s', (level) => {
  const spec = LEVELS[level];
  sweep(level, (p) => {
    expect(p.options).toHaveLength(4);
    expect(p.options.filter((o) => o.isCorrect)).toHaveLength(1);
    expect(p.options[p.correctIndex]!.isCorrect).toBe(true);

    // Exactly one option is congruent (proper rotations) to the reference.
    const congruentIdx = p.options.map((o, i) => (congruent(o.cells, p.reference.cells) ? i : -1)).filter((i) => i >= 0);
    expect(congruentIdx).toEqual([p.correctIndex]);

    // All four options are pairwise non-congruent (no two identical shapes to rule out).
    const keys = p.options.map((o) => rotationKey(o.cells));
    expect(new Set(keys).size).toBe(4);

    // Same cube count and the same multiset of arm lengths everywhere.
    const lens = armMultiset(p.reference.arms);
    for (const o of p.options) {
      expect(o.cells.length).toBe(p.reference.cells.length);
      expect(armMultiset(armsFromCells(o.cells))).toEqual(lens);
      expect(isReadable(o.arms)).toBe(true);
      if (!spec.allowPlanar) expect(spansThreeAxes(o.arms)).toBe(true);
    }

    // Mirror distractors.
    const mirrorKey = rotationKey(cellsFromArms(mirrorArms(p.reference.arms)));
    const mirrors = p.options.filter((o) => o.kind === 'mirror');
    expect(mirrors).toHaveLength(1);
    expect(rotationKey(mirrors[0]!.cells)).toBe(mirrorKey);
    const structural = p.options.filter((o) => !o.isCorrect && o.kind !== 'mirror');
    expect(structural).toHaveLength(2);
    const [x, y] = structural;
    const isMirrorPair = rotationKey(y!.cells) === rotationKey(cellsFromArms(mirrorArms(x!.arms)));
    // Hard: the two structural distractors are each other's mirror image (two mirror pairs).
    expect(isMirrorPair).toBe(spec.mirrors === 2);

    // Highlights: none for the answer and the plain mirror, some (not all) cubes otherwise.
    for (const o of p.options) {
      if (o.isCorrect || o.kind === 'mirror') expect(o.changed).toEqual([]);
      else {
        expect(o.changed.length).toBeGreaterThan(0);
        expect(o.changed.length).toBeLessThan(o.cells.length);
      }
    }
  });
});

describe('levels differ along the skill', () => {
  it('cube count, arm count and turn angle rise with the level', () => {
    const mean = (level: Difficulty) => {
      const angles: number[] = [];
      for (let s = 0; s < 15; s++) {
        const p = generatePuzzle(level, 50 + s * 31);
        for (const o of p.options) angles.push(o.turn.angleDeg);
      }
      return angles.reduce((a, b) => a + b, 0) / angles.length;
    };
    const [e, n, h] = LEVEL_IDS.map(mean);
    expect(e).toBeLessThan(n!);
    expect(n).toBeLessThan(h!);
    expect(LEVELS.easy.cubes).toBeLessThan(LEVELS.normal.cubes);
    expect(LEVELS.normal.cubes).toBeLessThan(LEVELS.hard.cubes);
  });
});
