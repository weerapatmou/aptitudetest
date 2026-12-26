import { describe, it, expect } from 'vitest';
import {
  cutLineShift,
  generateJigsawPuzzle,
  generateJigsawSheet,
  planSheet,
  previewSheetSignatures,
  signatureOf,
} from '../generate';
import { JIGSAW_SPEC } from '../difficulty';
import type { Difficulty, JigsawPiece, JigsawPuzzle, Polygon } from '../types';
import { pieceIsUsable, polygonArea } from '../../polygon-assembly-puzzle/generate/slice';
import { hausdorff, multisetWithin } from '../../polygon-assembly-puzzle/generate/shapeMetrics';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = seedCount(15); // per level (SEEDS_SCALE=10 → 150)
/** Items per `it`, so a deep sweep yields to the worker between chunks. */
const CHUNK = 5;

const placed = (p: JigsawPiece): Polygon =>
  p.polygon.map((pt) => ({ x: pt.x + p.assembledCenter.x, y: pt.y + p.assembledCenter.y }));
const sameInPlace = (a: Polygon, b: Polygon) => hausdorff(a, b, 0.5) < 0.05;

const cache = new Map<string, JigsawPuzzle>();
function item(d: Difficulty, seed: number) {
  const k = `${d}:${seed}`;
  let p = cache.get(k);
  if (!p) { p = generateJigsawPuzzle(d, seed); cache.set(k, p); }
  return p;
}
const seedFor = (i: number) => 104729 * i + 17;

describe('generateJigsawPuzzle — invariants over many seeds', () => {
  for (const d of LEVELS) {
    for (let from = 0; from < SEEDS; from += CHUNK) {
      const to = Math.min(SEEDS, from + CHUNK);
      it(`${d} items ${from}–${to - 1}: one correct answer, visible differences, no filler pieces`, () => {
        const spec = JIGSAW_SPEC[d];
        for (let i = from; i < to; i++) {
          const pz = item(d, seedFor(i));
          expect(pz.difficulty).toBe(d);
          expect(pz.pieceCount).toBe(spec.pieces);
          expect(pz.options.length).toBe(4);
          expect(pz.options.filter((o) => o.isCorrect).length).toBe(1);
          expect(pz.options[pz.correctIndex]!.isCorrect).toBe(true);
          expect(spec.targetKinds).toContain(pz.targetKind);

          const question = pz.questionPieces.map((p) => p.polygon);
          const tArea = polygonArea(pz.targetPolygon);
          const correct = pz.options[pz.correctIndex]!;
          // The correct outline is cut into exactly the question pieces.
          expect(multisetWithin(question, correct.pieces.map((p) => p.polygon), 0.05)).toBe(true);
          expect(correct.pieces.every((p) => !p.defective)).toBe(true);

          for (const opt of pz.options) {
            // Every option is a clean tiling of the outline: no filler / sliver regions.
            expect(opt.pieces.length).toBe(spec.pieces);
            const sum = opt.pieces.reduce((s, p) => s + polygonArea(p.polygon), 0);
            expect(Math.abs(sum - tArea) / tArea).toBeLessThan(0.005);
            for (const p of opt.pieces) expect(pieceIsUsable(placed(p))).toBe(true);
            if (opt.isCorrect) continue;
            // Single correct answer, with a difference a person can see.
            expect(multisetWithin(question, opt.pieces.map((p) => p.polygon), spec.minShapeDiff)).toBe(false);
            expect(cutLineShift(correct.pieces.map(placed), opt.pieces.map(placed))).toBeGreaterThanOrEqual(spec.minShift);
            // The review marks the mismatching regions — and only those.
            expect(opt.pieces.some((p) => p.defective)).toBe(true);
          }
          // No two options look alike.
          for (let a = 0; a < 4; a++) {
            for (let b = a + 1; b < 4; b++) {
              expect(
                multisetWithin(
                  pz.options[a]!.pieces.map((p) => p.polygon),
                  pz.options[b]!.pieces.map((p) => p.polygon),
                  spec.minShapeDiff / 2,
                ),
              ).toBe(false);
            }
          }
        }
      });
    }
  }

  for (const d of ['normal', 'hard'] as const) {
    it(`${d}: wrong outlines keep N−2 / N−4 pieces, and no majority vote finds the answer`, () => {
      const spec = JIGSAW_SPEC[d];
      for (let i = 0; i < SEEDS; i++) {
        const pz = item(d, seedFor(i));
        const regions = pz.options.map((o) => o.pieces.map(placed));
        const correct = regions[pz.correctIndex]!;
        pz.options.forEach((o, k) => {
          if (o.isCorrect) return;
          const shared = regions[k]!.filter((r) => correct.some((c) => sameInPlace(r, c))).length;
          expect(shared).toBe(o.distractorKind === 'two-cuts-moved' ? spec.pieces - 4 : spec.pieces - 2);
        });
        // Each option's "popularity" (how many options share each of its regions) is identical.
        const pop = regions.map((rs) =>
          rs.reduce((s, r) => s + regions.filter((other) => other.some((q) => sameInPlace(r, q))).length, 0),
        );
        expect(new Set(pop).size).toBe(1);
      }
    });
  }
});

describe('jigsaw design properties', () => {
  it('is deterministic per seed', () => {
    expect(JSON.stringify(generateJigsawPuzzle('hard', 99))).toBe(JSON.stringify(generateJigsawPuzzle('hard', 99)));
  });

  it('the correct answer sits in each slot about 25% of the time', async () => {
    const hits = [0, 0, 0, 0];
    const N = seedCount(80);
    for (let i = 0; i < N; i++) {
      await sweepYield(i, 10);
      hits[generateJigsawPuzzle(i % 2 ? 'easy' : 'normal', 70_000 + i).correctIndex]!++;
    }
    // ±18 items at N = 160 (≈ 3.3σ) — as a share, ±0.1125 — rescaled to the sweep size.
    const tol = N * scaledTolerance(18 / 160, 160, N);
    for (const h of hits) {
      expect(h).toBeGreaterThan(N * 0.25 - tol);
      expect(h).toBeLessThan(N * 0.25 + tol);
    }
  });

  it('levels differ along the skill: more pieces, closer wrong cuts', () => {
    expect(JIGSAW_SPEC.easy.pieces).toBeLessThan(JIGSAW_SPEC.normal.pieces);
    expect(JIGSAW_SPEC.normal.pieces).toBeLessThan(JIGSAW_SPEC.hard.pieces);
    expect(JIGSAW_SPEC.easy.distractor).toBe('fresh');
    expect(JIGSAW_SPEC.hard.move[1]).toBeLessThan(JIGSAW_SPEC.normal.move[0]);
    expect(JIGSAW_SPEC.hard.minShapeDiff).toBeLessThan(JIGSAW_SPEC.normal.minShapeDiff);
    const kindsEasy = new Set(Array.from({ length: SEEDS }, (_, i) => item('easy', seedFor(i)).targetKind));
    expect(kindsEasy.has('lShape') || kindsEasy.has('plus')).toBe(false);
  });
});

describe('jigsaw sheets', () => {
  it('replays the same sheet for the same seed', () => {
    const s = { count: 5, difficulty: 'mixed' as const };
    expect(JSON.stringify(generateJigsawSheet(s, 1234))).toBe(JSON.stringify(generateJigsawSheet(s, 1234)));
  });

  it('a new set does not repeat the previous one (no seed+i overlap)', () => {
    const s = { count: 5, difficulty: 'normal' as const };
    for (const seed of [10, 500, 77777]) {
      const a = planSheet(s, seed).map((p) => p.seed);
      const b = planSheet(s, seed + 1).map((p) => p.seed);
      expect(a.filter((x) => b.includes(x)).length).toBe(0);
    }
    const a = generateJigsawSheet(s, 10).map((q) => JSON.stringify(q.targetPolygon));
    const b = generateJigsawSheet(s, 11).map((q) => JSON.stringify(q.targetPolygon));
    expect(a.filter((x) => b.includes(x)).length).toBe(0);
  });

  it('a sheet does not repeat a level+silhouette while the pool has room', () => {
    for (const seed of [1, 2, 3, 4]) {
      const sheet = generateJigsawSheet({ count: 5, difficulty: 'easy' }, seed);
      expect(new Set(sheet.map(signatureOf)).size).toBe(5);
      expect(previewSheetSignatures({ count: 5, difficulty: 'easy' }, seed)).toEqual(sheet.map(signatureOf));
    }
  });
});
