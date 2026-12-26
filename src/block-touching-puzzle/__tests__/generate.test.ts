import { describe, expect, it } from 'vitest';
import type { Brick, Difficulty, Puzzle } from '../types';
import {
  answerOf,
  examSeconds,
  generatePuzzle,
  generateSession,
  hasHiddenContact,
  hasSteps,
  sessionItems,
  TARGET_MIN_CELLS,
  targetCellsSeen,
  targetsOf,
} from '../generate';
import { LEVEL_SPEC, MAX_ANSWER } from '../generate/difficulty';
import {
  LETTER_R,
  LETTER_ROOM,
  brickViews,
  findLookalike,
  passesVisibility,
  samePicture,
  uniquenessBuffer,
} from '../generate/fairness';
import { cameraBasis, deg } from '../generate/projection';
import { layerCount } from '../generate/geometry';
import { newBrick } from '../generate/pile';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: seedCount(30) }, (_, i) => i + 1);
const UNIQUE_SEEDS = SEEDS.slice(0, seedCount(10));
const chunks = <T,>(xs: T[], n: number): T[][] =>
  Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

const cache = new Map<string, Puzzle>();
function puzzleFor(d: Difficulty, seed: number): Puzzle {
  const k = `${d}:${seed}`;
  if (!cache.has(k)) cache.set(k, generatePuzzle(d, makeRng(seed), `g-${k}`));
  return cache.get(k)!;
}

describe('determinism', () => {
  it('the same seed rebuilds the same puzzle', () => {
    for (const d of LEVELS) {
      const a = generatePuzzle(d, makeRng(77), 'x');
      const b = generatePuzzle(d, makeRng(77), 'x');
      expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    }
  });

  it('sessionItems (used by the UI) yields exactly generateSession', () => {
    const settings = { count: 6, difficulty: 'mixed' as const };
    const a = generateSession(settings, 4242);
    const b = [...sessionItems(settings, 4242)];
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
  });

  it('exam time is a sum of per-target practice estimates', () => {
    const ps = generateSession({ count: 3, difficulty: 'normal' }, 9);
    expect(examSeconds(ps)).toBe(3 * LEVEL_SPEC.normal.targets * LEVEL_SPEC.normal.examSecPerTarget);
  });
});

describe.each(LEVELS)('%s level', (d) => {
  const spec = LEVEL_SPEC[d];

  for (const chunk of chunks(SEEDS, 10)) {
    const tag = `seeds ${chunk[0]}–${chunk.at(-1)}`;

    it(`stays inside the level band (${tag})`, () => {
      for (const s of chunk) {
        const p = puzzleFor(d, s);
        expect(p.bricks.length).toBeGreaterThanOrEqual(spec.bricks[0]);
        expect(p.bricks.length).toBeLessThanOrEqual(spec.bricks[1]);
        expect(layerCount(p.bricks)).toBe(p.layers);
        expect(p.layers).toBeGreaterThanOrEqual(spec.layers[0]);
        expect(p.layers).toBeLessThanOrEqual(spec.layers[1]);
        expect(targetsOf(p)).toHaveLength(spec.targets);
      }
    });

    it(`passes the visibility gate: a whole unit face and an end of every brick in view, two cells of every target (${tag})`, () => {
      for (const s of chunk) {
        const p = puzzleFor(d, s);
        const views = brickViews(p.bricks, cameraBasis(p.camera));
        expect(passesVisibility(views)).toBe(true);
        for (const v of views.values()) expect(v.fullFaces).toBeGreaterThanOrEqual(1);
        // Asked bricks show two of their three cells: which way they run is in the picture.
        for (const t of targetsOf(p)) expect(targetCellsSeen(views.get(t.id)!)).toBeGreaterThanOrEqual(TARGET_MIN_CELLS);
        if (spec.steps) expect(hasSteps(p.bricks, views)).toBe(true);
      }
    });

    it(`labels targets unambiguously and spreads their answers (${tag})`, () => {
      for (const s of chunk) {
        const p = puzzleFor(d, s);
        const basis = cameraBasis(p.camera);
        const ts = targetsOf(p);
        expect(ts.map((t) => t.label)).toEqual(['A', 'B', 'C', 'D', 'E'].slice(0, spec.targets));
        for (const t of ts) {
          // The letter's circle fits inside the face it sits on.
          expect(t.labelRoom).toBeGreaterThanOrEqual(LETTER_ROOM);
          expect(answerOf(t)).toBeGreaterThanOrEqual(1);
          expect(answerOf(t)).toBeLessThanOrEqual(MAX_ANSWER);
        }
        for (let i = 0; i < ts.length; i++)
          for (let j = i + 1; j < ts.length; j++) {
            const a = ts[i]!.labelAt;
            const b = ts[j]!.labelAt;
            expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * LETTER_R);
          }
        expect(new Set(ts.map(answerOf)).size).toBeGreaterThanOrEqual(spec.minDistinctAnswers);
        const hidden = ts.filter((t) => hasHiddenContact(t, p.bricks, basis)).length;
        expect(hidden).toBeGreaterThanOrEqual(spec.hiddenContactTargets);
        // Other bricks are numbered 1…n for the review.
        const nums = p.bricks.filter((b) => !b.target).map((b) => Number(b.label)).sort((x, y) => x - y);
        expect(nums).toEqual(nums.map((_, i) => i + 1));
      }
    });
  }

  for (const chunk of chunks(UNIQUE_SEEDS, 5)) {
    it(`no single-brick move redraws the same picture (seeds ${chunk[0]}–${chunk.at(-1)})`, async () => {
      for (const s of chunk) {
        await sweepYield(1, 1);
        const p = puzzleFor(d, s);
        expect(findLookalike(p.bricks, cameraBasis(p.camera))).toBeNull();
      }
    });
  }

  it('spreads answers across the level: no single value dominates', async () => {
    const hist = new Map<number, number>();
    let n = 0;
    for (const s of SEEDS) {
      await sweepYield(s, 5);
      for (const t of targetsOf(puzzleFor(d, s))) {
        hist.set(answerOf(t), (hist.get(answerOf(t)) ?? 0) + 1);
        n++;
      }
    }
    const top = Math.max(...hist.values()) / n;
    expect(top).toBeLessThan(0.5 + scaledTolerance(0.05, 90, n));
    expect(hist.size).toBeGreaterThanOrEqual(d === 'easy' ? 3 : 5);
  });
});

describe('levels really differ', () => {
  const stats = async (d: Difficulty) => {
    let bricks = 0;
    let answer = 0;
    let hidden = 0;
    let targets = 0;
    for (const s of SEEDS) {
      await sweepYield(s, 5);
      const p = puzzleFor(d, s);
      bricks += p.bricks.length;
      const basis = cameraBasis(p.camera);
      for (const t of targetsOf(p)) {
        answer += answerOf(t);
        if (hasHiddenContact(t, p.bricks, basis)) hidden++;
        targets++;
      }
    }
    return { bricks: bricks / SEEDS.length, answer: answer / targets, hidden: hidden / targets };
  };
  it('more bricks, more contacts per target and more of them hidden from easy to hard', async () => {
    const [e, n, h] = [await stats(LEVELS[0]!), await stats(LEVELS[1]!), await stats(LEVELS[2]!)];
    expect(e!.bricks).toBeLessThan(n!.bricks);
    expect(n!.bricks).toBeLessThan(h!.bricks);
    expect(e!.answer).toBeLessThan(n!.answer);
    expect(n!.answer).toBeLessThan(h!.answer + 0.25);
    expect(e!.hidden).toBeLessThan(h!.hidden);
  });
});

describe('uniqueness detector', () => {
  const one = (): Brick[] => [newBrick(0, { origin: { x: 0, y: 0, z: 0 }, axis: 'x' })];

  it('reports the same picture when nothing moves', () => {
    const bricks = one();
    const basis = cameraBasis({ az: deg(28), el: deg(30) });
    const buf = uniquenessBuffer(bricks, basis);
    expect(samePicture(bricks, buf, basis, { brickId: 0, placement: { origin: { x: 0, y: 0, z: 0 }, axis: 'x' } })).toBe(true);
  });

  it('catches the isometric depth trap and clears it under the generic camera', () => {
    const bricks = one();
    const moved = { brickId: 0, placement: { origin: { x: 1, y: -1, z: 1 }, axis: 'x' as const } };
    const iso = cameraBasis({ az: deg(45), el: Math.atan(1 / Math.SQRT2) });
    // Isometric: the brick one step along (1, −1, 1) draws identically.
    expect(samePicture(bricks, uniquenessBuffer(bricks, iso), iso, moved)).toBe(true);
    const generic = cameraBasis({ az: deg(28), el: deg(30) });
    expect(samePicture(bricks, uniquenessBuffer(bricks, generic), generic, moved)).toBe(false);
  });

  it('tells a one-cell shift apart', () => {
    const bricks = one();
    const basis = cameraBasis({ az: deg(-34), el: deg(29) });
    const buf = uniquenessBuffer(bricks, basis);
    expect(samePicture(bricks, buf, basis, { brickId: 0, placement: { origin: { x: 1, y: 0, z: 0 }, axis: 'x' } })).toBe(false);
    expect(samePicture(bricks, buf, basis, { brickId: 0, placement: { origin: { x: 0, y: 0, z: 0 }, axis: 'y' } })).toBe(false);
  });
});
