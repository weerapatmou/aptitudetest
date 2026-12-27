import { describe, it, expect } from 'vitest';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { makeTarget, pickTargetOfKind } from '../generate/target';
import {
  isChordInsidePoly,
  makeCorrectPieces,
  pieceIsUsable,
  polygonArea,
  sliceTargetWithRetry,
  sliceWithTree,
  trySliceTarget,
} from '../generate/slice';
import { CONCAVE_KINDS, CONVEX_KINDS, HOUSE_TRAP_KINDS, LT_KINDS } from '../generate/target';

// The frozen slicer (generate/slice.ts, generate/target.ts) is still used by
// the Jigsaw module, so its tests stay. These were the round-2 Polygon
// Assembly levels that exercised it.
type Level = 'easy' | 'medium' | 'hard' | 'expert';
const LEVELS: Level[] = ['easy', 'medium', 'hard', 'expert'];
const ASSEMBLY_SPEC = {
  easy: { pieces: 3, targetKinds: CONVEX_KINDS, targetScale: 1 },
  medium: { pieces: 4, targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS], targetScale: 1.05 },
  hard: { pieces: 5, targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS], targetScale: 1.2 },
  expert: {
    pieces: 6,
    targetKinds: [...CONVEX_KINDS, ...HOUSE_TRAP_KINDS, ...LT_KINDS, ...CONCAVE_KINDS],
    targetScale: 1.35,
  },
} as const;

describe('slicePolygon', () => {
  for (const level of LEVELS) {
    const spec = ASSEMBLY_SPEC[level];
    it(`${level}: splits every pool target into ${spec.pieces} usable pieces, area conserved, no filler`, () => {
      let ok = 0, tries = 0;
      for (const kind of spec.targetKinds) {
        for (let s = 0; s < 12; s++) {
          const rng = makeRng(1000 * s + spec.pieces);
          const t = pickTargetOfKind(kind, rng).polygon.map((p) => ({
            x: p.x * spec.targetScale,
            y: p.y * spec.targetScale,
          }));
          tries++;
          const pieces = trySliceTarget(t, spec.pieces, rng, 4);
          if (!pieces) continue;
          ok++;
          expect(pieces.length).toBe(spec.pieces);
          for (const p of pieces) {
            // No 1×1 filler triangles, no slivers.
            expect(polygonArea(p)).toBeGreaterThan(80);
            expect(pieceIsUsable(p)).toBe(true);
          }
          const total = pieces.reduce((acc, p) => acc + polygonArea(p), 0);
          expect(Math.abs(total - polygonArea(t)) / polygonArea(t)).toBeLessThan(0.005);
        }
      }
      // The generator re-picks on failure, but most targets must slice first time.
      expect(ok / tries).toBeGreaterThan(0.8);
    });
  }

  it('sliceTargetWithRetry never pads with filler — it throws when a shape cannot split', () => {
    const tiny = [{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 20 }, { x: 0, y: 20 }];
    expect(() => sliceTargetWithRetry(tiny, 4, makeRng(1))).toThrow();
    expect(trySliceTarget(tiny, 4, makeRng(1))).toBeNull();
  });

  it('rejects a chord that clips a reflex corner between the old 5 sample points', () => {
    const L = [
      { x: -40, y: -40 }, { x: -10, y: -40 }, { x: -10, y: 10 },
      { x: 40, y: 10 }, { x: 40, y: 40 }, { x: -40, y: 40 },
    ];
    const p1 = { x: -9.2, y: 10 };
    const p2 = { x: -37.3, y: -40 };
    expect(isChordInsidePoly(L, p1, p2)).toBe(false);
    // A clean chord across the bottom bar is accepted.
    expect(isChordInsidePoly(L, { x: -40, y: 25 }, { x: 40, y: 25 })).toBe(true);
  });

  it('sliceWithTree reports leaf cuts whose two halves are final pieces', () => {
    const rng = makeRng(77);
    const t = makeTarget('rect').map((p) => ({ x: p.x * 1.2, y: p.y * 1.2 }));
    const s = sliceWithTree(t, 4, rng)!;
    expect(s).not.toBeNull();
    expect(s.leafCuts.length).toBeGreaterThan(0);
    for (const c of s.leafCuts) {
      const sum = polygonArea(s.pieces[c.pieceA]!) + polygonArea(s.pieces[c.pieceB]!);
      expect(Math.abs(sum - polygonArea(c.parent))).toBeLessThan(1e-6 * sum + 1e-6);
    }
  });

  it('makeCorrectPieces re-centers each piece at origin and stores assembled offset', () => {
    const rng = makeRng(42);
    const target = makeTarget('hexagon');
    const pieces = sliceTargetWithRetry(target, 4, rng);
    const scattered = makeCorrectPieces(pieces);
    expect(scattered.length).toBe(4);
    for (const sp of scattered) {
      const sx = sp.polygon.reduce((s, p) => s + p.x, 0) / sp.polygon.length;
      const sy = sp.polygon.reduce((s, p) => s + p.y, 0) / sp.polygon.length;
      expect(Math.abs(sx)).toBeLessThan(1e-6);
      expect(Math.abs(sy)).toBeLessThan(1e-6);
      expect(sp.assembledFlipped).toBe(false);
      expect(sp.assembledRotation).toBe(0);
    }
  });
});
