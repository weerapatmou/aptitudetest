import { describe, it, expect } from 'vitest';
import { generateAssemblyPuzzle, previewSignature, signatureOf } from '../generate';
import { ASSEMBLY_SPEC, MIN_FEATURE_PX, MIN_SLOT_PX } from '../difficulty';
import { assembledPolygon, scatteredPolygon } from '../generate/scatter';
import {
  area,
  diameter,
  hausdorff,
  isSimplePolygon,
  mirrorDistance,
  mirrorX,
  multisetWithin,
  pointInPoly,
  pointSegDist,
  polygonsClash,
  shapeDistance,
} from '../generate/shapeMetrics';
import type { AssemblyPuzzle, Difficulty, Mode, ScatteredPiece } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const MODES: Mode[] = ['mirror', 'strict'];
const SEEDS = seedCount(10); // per level × mode (SEEDS_SCALE=10 → 100); each item runs the full geometry checks below
/** Items per `it`, so a deep sweep yields to the worker between chunks. */
const CHUNK = 5;

const shown = (p: ScatteredPiece) => (p.scatterFlipped ? mirrorX(p.polygon) : p.polygon);

const cache = new Map<string, AssemblyPuzzle>();
function item(d: Difficulty, m: Mode, seed: number): AssemblyPuzzle {
  const key = `${d}:${m}:${seed}`;
  let p = cache.get(key);
  if (!p) { p = generateAssemblyPuzzle(d, m, seed); cache.set(key, p); }
  return p;
}
const seedFor = (i: number) => 7919 * i + 13;

describe('generateAssemblyPuzzle — invariants over many seeds', () => {
  for (const d of LEVELS) {
    for (const m of MODES) {
      for (let from = 0; from < SEEDS; from += CHUNK) {
        const to = Math.min(SEEDS, from + CHUNK);
        it(`${d}/${m} items ${from}–${to - 1}: one correct answer, no filler, clean scatter, balanced pieces`, () => {
          const spec = ASSEMBLY_SPEC[d];
          for (let i = from; i < to; i++) {
            const pz = item(d, m, seedFor(i));
            expect(pz.options.length).toBe(4);
            expect(pz.pieceCount).toBe(spec.pieces);
            expect(spec.targetKinds).toContain(pz.targetKind);
            const corrects = pz.options.filter((o) => o.defect === 'correct');
            expect(corrects.length).toBe(1);
            expect(pz.options[pz.correctIndex]!.defect).toBe('correct');

            const allowMirror = m === 'mirror';
            const correct = pz.options[pz.correctIndex]!;
            const minDiam = Math.min(...correct.pieces.map((p) => diameter(p.polygon)));
            const pxPerUnit = MIN_SLOT_PX / pz.stage.side;

            // The correct set tiles the target exactly.
            const tArea = area(pz.target.polygon);
            const sum = correct.pieces.reduce((s, p) => s + area(p.polygon), 0);
            expect(Math.abs(sum - tArea) / tArea).toBeLessThan(0.005);
            for (const p of correct.pieces) {
              const poly = assembledPolygon(p);
              for (const v of poly) {
                const t = pz.target.polygon;
                const onEdge = t.some((a, k) => pointSegDist(v, a, t[(k + 1) % t.length]!) < 0.01);
                const inside = pointInPoly(v, t) || onEdge;
                expect(inside).toBe(true);
              }
            }

            for (const opt of pz.options) {
              expect(opt.pieces.length).toBe(spec.pieces);
              // No filler / degenerate pieces.
              for (const p of opt.pieces) {
                expect(area(p.polygon)).toBeGreaterThan(60);
                expect(isSimplePolygon(p.polygon)).toBe(true);
                expect(p.scatterScale).toBe(1);
              }
              // Scatter: inside the stage, no overlaps; easy keeps pieces near upright.
              const polys = opt.pieces.map(scatteredPolygon);
              const half = pz.stage.side / 2 + 1e-6;
              for (const poly of polys) {
                for (const v of poly) {
                  expect(Math.abs(v.x - pz.stage.cx)).toBeLessThanOrEqual(half);
                  expect(Math.abs(v.y - pz.stage.cy)).toBeLessThanOrEqual(half);
                }
              }
              for (let a = 0; a < polys.length; a++) {
                for (let b = a + 1; b < polys.length; b++) {
                  expect(polygonsClash(polys[a]!, polys[b]!, 1)).toBe(false);
                }
              }
              if (spec.scatterRotation < 180) {
                for (const p of opt.pieces) expect(Math.abs(p.scatterRotation)).toBeLessThanOrEqual(spec.scatterRotation);
              }
              // Flips: Mirror OK flips the same number of pieces in every set; Strict flips only traps.
              const flipped = opt.pieces.filter((p) => p.scatterFlipped && p.alteration !== 'mirror-trap').length;
              if (m === 'strict') expect(flipped).toBe(0);
              else {
                expect(flipped).toBeGreaterThanOrEqual(spec.flips[0]);
                expect(flipped).toBeLessThanOrEqual(spec.flips[1]);
              }
              if (opt === correct) continue;

              // Single correct answer: no wrong set is interchangeable with the right one.
              expect(
                multisetWithin(correct.pieces.map(shown), opt.pieces.map(shown), 0.05 * minDiam, { allowMirror }),
              ).toBe(false);

              // Every altered piece is visibly different (≥ 6 px on the smallest card).
              opt.pieces.forEach((p, k) => {
                if (!p.defective) return;
                const orig = correct.pieces[k]!;
                expect(shapeDistance(orig.polygon, shown(p), { allowMirror })).toBeGreaterThan(
                  0.06 * diameter(orig.polygon),
                );
                if (p.alteration === 'scale') {
                  const dd = Math.abs(diameter(p.polygon) - diameter(orig.polygon));
                  expect(dd * pxPerUnit).toBeGreaterThanOrEqual(MIN_FEATURE_PX - 1e-6);
                } else if (p.alteration === 'mirror-trap') {
                  expect(mirrorDistance(orig.polygon) * pxPerUnit).toBeGreaterThanOrEqual(MIN_FEATURE_PX - 1e-6);
                  expect(mirrorDistance(orig.polygon)).toBeGreaterThanOrEqual(0.1 * diameter(orig.polygon) - 1e-6);
                } else {
                  const inPlace = hausdorff(assembledPolygon(orig), assembledPolygon(p));
                  expect(inPlace * pxPerUnit).toBeGreaterThanOrEqual(MIN_FEATURE_PX - 1e-6);
                }
              });
            }

            // No odd-one-out: every piece shown in a set also appears (congruent) in another set.
            const tol = 0.05 * minDiam;
            pz.options.forEach((opt, oi) => {
              for (const p of opt.pieces) {
                const elsewhere = pz.options.some((o2, oj) =>
                  oj !== oi &&
                  o2.pieces.some((q) =>
                    Math.abs(area(q.polygon) - area(p.polygon)) < 0.05 * area(p.polygon) &&
                    shapeDistance(shown(p), shown(q), { allowMirror, cap: tol }) < tol,
                  ),
                );
                expect(elsewhere).toBe(true);
              }
            });

            // Mode-specific traps.
            const traps = pz.options.filter((o) => o.defects.includes('mirror-trap')).length;
            expect(traps).toBe(m === 'strict' ? 2 : 0);
          }
        });
      }
    }
  }
});

describe('generateAssemblyPuzzle — design properties', () => {
  it('is deterministic per seed', () => {
    const a = generateAssemblyPuzzle('hard', 'strict', 4242);
    const b = generateAssemblyPuzzle('hard', 'strict', 4242);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('balanced 2×2 design: one clean set, two single-fault sets, one double-fault set', () => {
    for (const d of LEVELS) {
      const pz = item(d, 'mirror', seedFor(1));
      const counts = pz.options.map((o) => o.defects.length).sort();
      expect(counts).toEqual([0, 1, 1, 2]);
    }
  });

  it('the correct answer sits in each slot about 25% of the time', async () => {
    const hits = [0, 0, 0, 0];
    const N = seedCount(64);
    for (let i = 0; i < N; i++) {
      await sweepYield(i, 10);
      hits[generateAssemblyPuzzle('easy', i % 2 ? 'mirror' : 'strict', 50_000 + i).correctIndex]!++;
    }
    // ±18 items at N = 160 (≈ 3.3σ) — as a share, ±0.1125 — rescaled to the sweep size.
    const tol = N * scaledTolerance(18 / 160, 160, N);
    for (const h of hits) {
      expect(h).toBeGreaterThan(N * 0.25 - tol);
      expect(h).toBeLessThan(N * 0.25 + tol);
    }
  });

  it('levels really differ: pieces, scatter angle, fault size, target pool', () => {
    const levels = LEVELS.map((d) => ASSEMBLY_SPEC[d]);
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i]!.pieces).toBeGreaterThan(levels[i - 1]!.pieces);
      expect(levels[i]!.scale).toBeLessThan(levels[i - 1]!.scale);
      expect(levels[i]!.edge).toBeLessThan(levels[i - 1]!.edge);
      expect(levels[i]!.angle).toBeLessThan(levels[i - 1]!.angle);
      expect(levels[i]!.targetKinds.length).toBeGreaterThanOrEqual(levels[i - 1]!.targetKinds.length);
    }
    expect(ASSEMBLY_SPEC.easy.targetKinds).not.toContain('lShape');
    expect(ASSEMBLY_SPEC.expert.targetKinds).toContain('plus');
    // Scale faults shrink with level in the generated items too.
    const scaleOf = (d: Difficulty) => {
      for (let i = 0; i < SEEDS; i++) {
        const pz = item(d, 'mirror', seedFor(i));
        const c = pz.options[pz.correctIndex]!;
        for (const o of pz.options) {
          const k = o.pieces.findIndex((p) => p.alteration === 'scale');
          if (k >= 0) return Math.sqrt(area(o.pieces[k]!.polygon) / area(c.pieces[k]!.polygon));
        }
      }
      return NaN;
    };
    expect(Math.abs(scaleOf('easy') - 1)).toBeCloseTo(0.25, 5);
    expect(Math.abs(scaleOf('expert') - 1)).toBeCloseTo(0.12, 5);
  });

  it('preview signature matches the built item for almost every seed', () => {
    let same = 0;
    for (let i = 0; i < SEEDS; i++) {
      const pz = item('medium', 'mirror', seedFor(i));
      if (previewSignature('medium', 'mirror', seedFor(i)) === signatureOf(pz)) same++;
    }
    expect(same / SEEDS).toBeGreaterThan(0.9);
  });
});
