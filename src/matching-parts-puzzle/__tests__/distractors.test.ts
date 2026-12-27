import { describe, it, expect } from 'vitest';
import { generateItem } from '../generate';
import { canTile } from '../generate/tiling';
import { area, congruent, dist, interiorAngle, mirrorX, visiblyApart } from '../generate/poly';
import { LEVELS } from '../difficulty';
import { LEVEL_IDS, type MatchItem, type PoolPiece } from '../model';
import { seedCount } from '@/shared/testing/seeds';

const N = seedCount(10);
const items: MatchItem[] = LEVEL_IDS.flatMap((level) => Array.from({ length: N }, (_, s) => generateItem(level, (2024 + s * 65537) >>> 0)));

const sourceOf = (p: MatchItem, x: PoolPiece) => p.pool.find((y) => y.role === x.source)!;
const partnerOf = (p: MatchItem, x: PoolPiece) => p.pool.find((y) => y.role !== 'near-miss' && y.role !== x.source)!;
const singles = (kind: string) =>
  items.flatMap((p) => p.pool.filter((x) => x.ops.length === 1 && x.ops[0]!.kind === kind).map((x) => ({ p, x })));

describe('near-miss kinds do exactly what they say', () => {
  it('cut-angle: one bend moved, area exactly the same', () => {
    const list = singles('cut-angle');
    expect(list.length).toBeGreaterThan(0);
    for (const { p, x } of list) {
      const src = sourceOf(p, x);
      expect(area(x.poly)).toBeCloseTo(area(src.poly), 9);
      const moved = x.poly.filter((q, i) => dist(q, src.poly[i]!) > 1e-9);
      expect(moved).toHaveLength(1);
    }
  });

  it('cut-length / outline: one vertex slid along one of its edges by the stated distance', () => {
    for (const kind of ['cut-length', 'outline']) {
      const list = singles(kind);
      expect(list.length).toBeGreaterThan(0);
      for (const { p, x } of list) {
        const src = sourceOf(p, x);
        const v = x.ops[0]!.vertices[0]!;
        const n = x.poly.length;
        expect(dist(x.poly[v]!, src.poly[v]!)).toBeCloseTo(x.ops[0]!.units, 9);
        x.poly.forEach((q, i) => {
          if (i !== v) expect(dist(q, src.poly[i]!)).toBeLessThan(1e-9);
        });
        // One adjacent edge keeps its direction and changes length by exactly that distance.
        const changed = [(v - 1 + n) % n, (v + 1) % n].some(
          (j) => Math.abs(Math.abs(dist(x.poly[v]!, x.poly[j]!) - dist(src.poly[v]!, src.poly[j]!)) - x.ops[0]!.units) < 1e-9,
        );
        expect(changed).toBe(true);
      }
    }
  });

  it('outline: the cut still locks with the partner, yet the pair is not the reference', () => {
    for (const { p, x } of singles('outline')) {
      const src = sourceOf(p, x);
      // Every vertex of the real piece's cut (its highlight edges) is unchanged.
      for (const e of src.highlight) {
        expect(dist(x.poly[e]!, src.poly[e]!)).toBeLessThan(1e-9);
        expect(dist(x.poly[(e + 1) % x.poly.length]!, src.poly[(e + 1) % src.poly.length]!)).toBeLessThan(1e-9);
      }
      expect(canTile(x.poly, partnerOf(p, x).poly, p.reference)).toBe(false);
      // No give-away dent: every outer corner stays convex, as on a real piece of a convex shape.
      const onCut = new Set(src.highlight.flatMap((e) => [e, (e + 1) % src.poly.length]));
      for (let c = 0; c < x.poly.length; c++) if (!onCut.has(c)) expect(interiorAngle(x.poly, c)).toBeLessThanOrEqual(170);
    }
  });

  it('mirror: the flipped real piece, never the same under any turn', () => {
    const list = singles('mirror');
    expect(list.length).toBeGreaterThan(0);
    for (const { p, x } of list) {
      const src = sourceOf(p, x);
      expect(congruent(mirrorX(src.poly), x.poly)).toBe(true);
      expect(congruent(src.poly, x.poly)).toBe(false);
      expect(visiblyApart(src.poly, x.poly, LEVELS[p.difficulty].minVisible)).toBe(true);
    }
  });

  it('scale: the whole piece resized by the level’s error', () => {
    const list = singles('scale');
    expect(list.length).toBeGreaterThan(0);
    for (const { p, x } of list) {
      const src = sourceOf(p, x);
      const s = 1 + x.ops[0]!.sign * LEVELS[p.difficulty].scaleErr;
      expect(area(x.poly) / area(src.poly)).toBeCloseTo(s * s, 9);
    }
  });
});

describe('every near-miss is proven unable to complete the reference', () => {
  it('with its real partner, with the other real piece, and with every other pool piece', () => {
    for (const p of items) {
      for (const x of p.pool) {
        if (x.role !== 'near-miss') continue;
        for (const y of p.pool) {
          if (y === x) continue;
          expect(canTile(x.poly, y.poly, p.reference)).toBe(false);
        }
      }
    }
  });

  it('highlights point at real edges of the piece', () => {
    for (const p of items)
      for (const x of p.pool) for (const e of x.highlight) expect(e >= 0 && e < x.poly.length).toBe(true);
  });
});
