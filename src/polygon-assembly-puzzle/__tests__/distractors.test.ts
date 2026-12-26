import { describe, it, expect } from 'vitest';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { makeTarget } from '../generate/target';
import { makeCorrectPieces, trySliceTarget } from '../generate/slice';
import { alterPiece, type AlterContext } from '../generate/distractors';
import { area, centered, diameter, mirrorDistance, shapeDistance } from '../generate/shapeMetrics';
import type { Mode, ScatteredPiece } from '../types';

function ctx(piece: ScatteredPiece, mode: Mode, seed: number, substitutes = [] as AlterContext['substitutes']): AlterContext {
  return {
    rng: makeRng(seed),
    mode,
    scale: 0.15,
    edge: 0.2,
    angle: 15,
    minUnits: 3,
    substitutes,
    chiralTrap: 0.1,
    mirrorDist: mirrorDistance(piece.polygon),
  };
}

function pieces(seed: number, n = 4) {
  const rng = makeRng(seed);
  const t = makeTarget('hexagon').map((p) => ({ x: p.x * 1.2, y: p.y * 1.2 }));
  return makeCorrectPieces(trySliceTarget(t, n, rng)!);
}

const triangle: ScatteredPiece = makeCorrectPieces([
  [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 18, y: 44 }],
])[0]!;

describe('alterPiece', () => {
  for (const defect of ['scale', 'edge-length', 'angle'] as const) {
    it(`"${defect}" visibly changes the shape (> 6% of its diameter, rotation-invariant) — triangles too`, () => {
      let made = 0;
      for (let s = 0; s < 10; s++) {
        for (const p of [...pieces(s), triangle]) {
          for (const mode of ['mirror', 'strict'] as Mode[]) {
            const out = alterPiece(p, defect, ctx(p, mode, s));
            if (!out) continue;
            made++;
            expect(out.defective).toBe(true);
            expect(out.alteration).toBe(defect);
            const d = shapeDistance(p.polygon, out.polygon, { allowMirror: mode === 'mirror' });
            expect(d).toBeGreaterThan(0.06 * diameter(p.polygon));
          }
        }
      }
      expect(made).toBeGreaterThan(50);
    });
  }

  it('edge/angle defects work on a triangle (no silent no-op)', () => {
    for (const defect of ['edge-length', 'angle'] as const) {
      const out = alterPiece(triangle, defect, ctx(triangle, 'strict', 3));
      expect(out).not.toBeNull();
      expect(out!.polygon.length).toBe(3);
    }
  });

  it('"scale" changes size by the spec factor', () => {
    const p = pieces(5)[0]!;
    const out = alterPiece(p, 'scale', ctx(p, 'strict', 1))!;
    const ratio = Math.sqrt(area(out.polygon) / area(p.polygon));
    expect(Math.abs(ratio - 1)).toBeCloseTo(0.15, 6);
  });

  it('"mirror-trap" is refused for a mirror-symmetric piece', () => {
    const iso: ScatteredPiece = makeCorrectPieces([
      [{ x: -30, y: 0 }, { x: 30, y: 0 }, { x: 0, y: 50 }],
    ])[0]!;
    expect(alterPiece(iso, 'mirror-trap', ctx(iso, 'strict', 1))).toBeNull();
    // ...and never used in Mirror OK mode, where a flipped piece is still correct.
    const boot: ScatteredPiece = makeCorrectPieces([
      [{ x: 0, y: 0 }, { x: 60, y: 0 }, { x: 60, y: 15 }, { x: 20, y: 15 }, { x: 20, y: 40 }, { x: 0, y: 40 }],
    ])[0]!;
    expect(alterPiece(boot, 'mirror-trap', ctx(boot, 'mirror', 1))).toBeNull();
    const out = alterPiece(boot, 'mirror-trap', ctx(boot, 'strict', 1))!;
    expect(out).not.toBeNull();
    expect(out.scatterFlipped).toBe(true);
  });

  it('"substitution" takes a similar-area piece from another cut, not a regular polygon', () => {
    let made = 0;
    for (let s = 0; s < 12; s++) {
      const base = pieces(s);
      const subs = [...pieces(s + 100), ...pieces(s + 200, 5)].map((p) => centered(p.polygon));
      for (const p of base) {
        const out = alterPiece(p, 'substitution', ctx(p, 'mirror', s, subs));
        if (!out) continue;
        made++;
        expect(Math.abs(area(out.polygon) / area(p.polygon) - 1)).toBeLessThanOrEqual(0.1 + 1e-9);
        expect(Math.abs(out.polygon.length - p.polygon.length)).toBeLessThanOrEqual(1);
        expect(shapeDistance(p.polygon, out.polygon, { allowMirror: true })).toBeGreaterThanOrEqual(
          0.1 * diameter(p.polygon) - 1e-9,
        );
        // It is one of the cut pieces, not a synthetic shape.
        expect(subs.some((z) => shapeDistance(z, out.polygon) < 0.01)).toBe(true);
      }
    }
    expect(made).toBeGreaterThan(5);
  });
});
