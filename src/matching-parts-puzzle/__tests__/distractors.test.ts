import { describe, it, expect } from 'vitest';
import { generateReferenceShape } from '../generate/shapes';
import {
  buildAltCut,
  buildMirror,
  buildNotch,
  buildOptions,
  notchDepth,
  sampleMainCut,
  type BuildCtx,
} from '../generate/distractors';
import { bboxDiag, chiralityDistance, isSimplePolygon, polyArea, scaleAbout } from '../generate/congruence';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import { REFERENCE_KINDS, type Difficulty } from '../types';

function makeCtx(seed: number, difficulty: Difficulty): BuildCtx | null {
  const rng = makeRng(seed);
  const spec = LEVELS[difficulty];
  const reference = generateReferenceShape(rng.pick(REFERENCE_KINDS), rng);
  const main = sampleMainCut(reference.polygon, rng.pick(spec.bends), rng);
  if (!main) return null;
  return { reference, params: main.params, cut: main.cut, pieces: main.pieces, difficulty, spec, rng };
}

describe('distractors — notch', () => {
  for (const diff of ['easy', 'medium', 'hard', 'expert'] as const) {
    it(`${diff}: the notch is ${LEVELS[diff].notchFrac * 100}% of the reference size (≥ 9 units) and keeps the piece simple`, () => {
      let built = 0;
      for (let i = 0; i < 80; i++) {
        const ctx = makeCtx(0x3300 + i, diff);
        if (!ctx) continue;
        const v = buildNotch(ctx, (i % 2) as 0 | 1, i % 3 === 0);
        if (!v) continue;
        built++;
        expect(isSimplePolygon(v.poly)).toBe(true);
        expect(v.fault.kind).toBe('overlaps-gaps');
        if (v.fault.kind === 'overlaps-gaps') {
          expect(v.fault.depth).toBeCloseTo(notchDepth(ctx.reference.polygon, ctx.spec), 6);
          expect(v.fault.depth).toBeGreaterThanOrEqual(9);
        }
        // A dent removes area, a bump adds it — by a visible amount.
        const d = polyArea(v.poly) - polyArea(ctx.pieces[i % 2]!);
        expect(Math.abs(d)).toBeGreaterThan(50);
      }
      expect(built).toBeGreaterThan(60);
    });
  }
});

describe('distractors — alternative cut', () => {
  it('builds a visibly different piece whose partner is not the original partner', () => {
    let built = 0;
    for (let i = 0; i < 60; i++) {
      const ctx = makeCtx(0x9000 + i, 'expert');
      if (!ctx) continue;
      const v = buildAltCut(ctx, 0);
      if (!v) continue;
      built++;
      expect(isSimplePolygon(v.poly)).toBe(true);
      expect(v.complements.length).toBe(1);
    }
    expect(built).toBeGreaterThan(45);
  });
});

describe('distractors — mirror (hard / expert)', () => {
  it('only mirrors clearly chiral pieces (≥ 0.12 · diag from every rotation)', () => {
    let built = 0;
    let refused = 0;
    for (let i = 0; i < 120; i++) {
      const ctx = makeCtx(0x7100 + i, 'hard');
      if (!ctx) continue;
      const v = buildMirror(ctx, 0);
      const chi = chiralityDistance(ctx.pieces[0]) / bboxDiag(ctx.pieces[0]);
      if (v) {
        built++;
        expect(chi).toBeGreaterThan(0.11);
      } else {
        refused++;
        expect(chi).toBeLessThan(0.13);
      }
    }
    expect(built).toBeGreaterThan(10);
    expect(refused).toBeGreaterThan(10);
  });
});

describe('distractors — pair-scale scales about the shared origin', () => {
  it('the two scaled pieces still meet edge to edge (union = scaled reference)', () => {
    let checked = 0;
    for (let i = 0; i < 40; i++) {
      const ctx = makeCtx(0x5500 + i, 'medium');
      if (!ctx) continue;
      const built = buildOptions(ctx, 'pair-scale');
      if (!built) continue;
      checked++;
      const both = built.wrong.find((o) => o.faultyPieces?.length === 2)!;
      const s = (built.faults[0] as { scale: number }).scale;
      const sum = polyArea(both.pieces[0].polygon) + polyArea(both.pieces[1].polygon);
      expect(sum).toBeCloseTo(polyArea(scaleAbout(ctx.reference.polygon, s)), 3);
      expect(both.kind).toBe('scale-error');
      expect(both.explanation).toMatch(/whole shape/);
    }
    expect(checked).toBeGreaterThan(30);
  });
});

describe('distractors — independent design never pairs two notches or two mirrors', () => {
  it('A2 and B2 faults', () => {
    let checked = 0;
    for (let i = 0; i < 80; i++) {
      const ctx = makeCtx(0x6600 + i, 'expert');
      if (!ctx) continue;
      const built = buildOptions(ctx, 'independent');
      if (!built) continue;
      checked++;
      const [a, b] = built.faults;
      if (a.kind === b.kind) expect(a.kind).toBe('incompatible-cut');
    }
    expect(checked).toBeGreaterThan(40);
  });
});
