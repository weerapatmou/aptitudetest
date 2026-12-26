import { describe, it, expect } from 'vitest';
import { generateMatchingPuzzle, generateSession, designPxPerUnit } from '../generate';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import type { Difficulty, MatchingPuzzle, Piece, PieceRole, Polygon } from '../types';
import { signedArea } from '../generate/cuts';
import { posePolygon } from '../generate/layout';
import { couldTile, SAME_TOL } from '../generate/distractors';
import { bounds, polyArea, shapeDistanceAtLeast } from '../generate/congruence';
import { LEVELS, MIN_FAULT_PX, PIECE_GAP } from '../difficulty';
import { seedCount } from '@/shared/testing/seeds';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const CHI_THRESHOLD_3DF = 7.815;
/** Puzzles per level, shared by every sweep (SEEDS_SCALE=10 → 1500). */
const N = seedCount(150);

function chiSquare(observed: number[], expectedEach: number): number {
  let chi = 0;
  for (const o of observed) chi += ((o - expectedEach) ** 2) / expectedEach;
  return chi;
}

const cache = new Map<string, MatchingPuzzle[]>();
/** N puzzles per level, generated once and shared by the invariant tests. */
function sample(diff: Difficulty, n: number, base = 0x51ed): MatchingPuzzle[] {
  const key = `${diff}:${n}:${base}`;
  let list = cache.get(key);
  if (!list) {
    list = Array.from({ length: n }, (_, i) => generateMatchingPuzzle(diff, { seed: base + i * 7919 }));
    cache.set(key, list);
  }
  return list;
}

function byRole(p: MatchingPuzzle, role: PieceRole): Polygon {
  for (const o of p.options) for (const piece of o.pieces) if (piece.role === role) return piece.polygon;
  throw new Error(`role ${role} missing`);
}

describe('matching — structure and the balanced 2×2 design', () => {
  for (const diff of DIFFS) {
    it(`${diff}: 4 options, 2 pieces each; every piece appears in exactly two options`, () => {
      for (const p of sample(diff, N)) {
        expect(p.options.length).toBe(4);
        const counts: Record<string, number> = {};
        for (const o of p.options) {
          expect(o.pieces.length).toBe(2);
          expect(o.pieces[0].role).not.toBe(o.pieces[1].role);
          for (const piece of o.pieces) counts[piece.role!] = (counts[piece.role!] ?? 0) + 1;
        }
        expect(counts).toEqual({ A: 2, B: 2, A2: 2, B2: 2 });
        const roles = p.options[p.correctIndex]!.pieces.map((x) => x.role).sort();
        expect(roles).toEqual(['A', 'B']);
        // No wrong option uses both correct pieces.
        p.options.forEach((o, i) => {
          if (i === p.correctIndex) return;
          const r = o.pieces.map((x) => x.role).sort().join();
          expect(r).not.toBe('A,B');
        });
      }
    });
  }
});

describe('matching — exactly one correct answer', () => {
  for (const diff of DIFFS) {
    it(`${diff}: the correct pair rebuilds the reference; no wrong pair can`, () => {
      for (const p of sample(diff, N)) {
        const refArea = Math.abs(signedArea(p.reference.polygon));
        const A = byRole(p, 'A');
        const B = byRole(p, 'B');
        expect(Math.abs(polyArea(A) + polyArea(B) - refArea)).toBeLessThan(1);
        p.options.forEach((o, i) => {
          if (i === p.correctIndex) return;
          const [x, y] = [o.pieces[0].polygon, o.pieces[1].polygon];
          const areaOff = Math.abs(polyArea(x) + polyArea(y) - refArea) / refArea;
          if (areaOff >= 0.03) return; // cannot tile
          // A notched piece differs locally by its depth (≥ 6 px, checked below).
          const notched = o.pieces.some(
            (pc) => (pc.role === 'A2' || pc.role === 'B2') && p.faults[pc.role].kind === 'overlaps-gaps',
          );
          if (notched) return;
          expect(couldTile(x, y, [[A, B]], (MIN_FAULT_PX - 0.5) / designPxPerUnit(p.viewBox))).toBe(false);
        });
      }
    });
  }
});

describe('matching — every fault is visible at the rendered scale', () => {
  for (const diff of DIFFS) {
    it(`${diff}: each faulty piece differs from its original by ≥ ${MIN_FAULT_PX}px`, () => {
      for (const p of sample(diff, N)) {
        const k = designPxPerUnit(p.viewBox);
        for (const [orig, alt] of [['A', 'A2'], ['B', 'B2']] as const) {
          const X = byRole(p, orig);
          const X2 = byRole(p, alt);
          // Scale faults: the size change itself; everything else: rotation-invariant shape distance.
          const ax = polyArea(X);
          const ax2 = polyArea(X2);
          const s = Math.sqrt(ax2 / ax);
          const fault = p.faults[alt];
          if (fault.kind === 'overlaps-gaps') {
            expect(fault.depth * k).toBeGreaterThanOrEqual(MIN_FAULT_PX);
          } else if (fault.kind === 'scale-error') {
            const b = bounds(p.reference.polygon);
            const size = Math.max(b.maxX - b.minX, b.maxY - b.minY);
            expect(Math.abs(s - 1) * size * k).toBeGreaterThanOrEqual(MIN_FAULT_PX);
          } else {
            expect(shapeDistanceAtLeast(X, X2, (MIN_FAULT_PX - 0.5) / k)).toBe(true);
          }
        }
      }
    });
  }
});

describe('matching — scrambled pieces never overlap and stay inside the shared viewBox', () => {
  for (const diff of DIFFS) {
    it(`${diff}: bbox gap ≥ ${PIECE_GAP} units; both poses inside the viewBox`, () => {
      for (const p of sample(diff, N)) {
        const { vbX, vbY, vbW, vbH } = p.viewBox;
        const inside = (poly: Polygon) => {
          const b = bounds(poly);
          return b.minX >= vbX - 1e-6 && b.minY >= vbY - 1e-6 && b.maxX <= vbX + vbW + 1e-6 && b.maxY <= vbY + vbH + 1e-6;
        };
        for (const o of p.options) {
          const l = bounds(posePolygon(o.pieces[0]));
          const r = bounds(posePolygon(o.pieces[1]));
          expect(r.minX - l.maxX).toBeGreaterThanOrEqual(PIECE_GAP - 1e-6);
          for (const piece of o.pieces) {
            expect(inside(posePolygon(piece))).toBe(true);
            expect(inside(piece.polygon)).toBe(true); // snapped pose
          }
        }
      }
    });
  }
});

describe('matching — correct-answer slot is uniform', () => {
  for (const diff of DIFFS) {
    it(`${diff}: chi² < ${CHI_THRESHOLD_3DF} over ${N} seeds`, () => {
      const buckets = [0, 0, 0, 0];
      for (const p of sample(diff, N)) buckets[p.correctIndex]!++;
      expect(chiSquare(buckets, N / 4)).toBeLessThan(CHI_THRESHOLD_3DF);
    });
  }
});

describe('matching — levels really differ', () => {
  const rot = (pc: Piece) => Math.abs(pc.displayRotation);
  for (const diff of DIFFS) {
    it(`${diff}: cut bends, rotation band and fault sizes follow the spec`, () => {
      const spec = LEVELS[diff];
      for (const p of sample(diff, N)) {
        expect(spec.bends).toContain(p.cutSegments - 2);
        for (const o of p.options) {
          for (const pc of o.pieces) {
            expect(rot(pc)).toBeGreaterThanOrEqual(spec.rotation[0] - 1e-6);
            expect(rot(pc)).toBeLessThanOrEqual(spec.rotation[1] + 1e-6);
          }
          if (!spec.mirror) expect(o.kind).not.toBe('mirror');
          if (!spec.twin) expect(o.kind).not.toBe('proportion-mismatch');
        }
        if (p.design === 'pair-scale') {
          const s = Math.sqrt(polyArea(byRole(p, 'A2')) / polyArea(byRole(p, 'A')));
          expect(Math.abs(Math.abs(s - 1) - spec.scaleErr)).toBeLessThan(1e-6);
        }
      }
    });
  }

  it('mirror options appear on hard and expert (more on expert)', () => {
    const share = (d: Difficulty) =>
      sample(d, N).filter((p) => p.options.some((o) => o.kind === 'mirror' || o.explanation.includes('mirror'))).length / N;
    expect(share('easy')).toBe(0);
    expect(share('medium')).toBe(0);
    expect(share('hard')).toBeGreaterThan(0.15);
    expect(share('expert')).toBeGreaterThan(share('hard'));
  });

  it('notch depth shrinks with level', () => {
    const depth = (d: Difficulty) => {
      const ds: number[] = [];
      for (const p of sample(d, N)) {
        const m = /dent|bump/;
        if (!p.options.some((o) => m.test(o.explanation))) continue;
        const b = bounds(p.reference.polygon);
        ds.push(Math.max(9, LEVELS[d].notchFrac * Math.max(b.maxX - b.minX, b.maxY - b.minY)));
      }
      return ds.reduce((a, b) => a + b, 0) / ds.length;
    };
    const e = depth('easy');
    const m = depth('medium');
    const h = depth('hard');
    const x = depth('expert');
    expect(e).toBeGreaterThan(m);
    expect(m).toBeGreaterThan(h);
    expect(h).toBeGreaterThan(x);
  });
});

describe('matching — every fault kind is used', () => {
  it('each kind shows up somewhere across levels', () => {
    const seen = new Set<string>();
    for (const d of DIFFS) for (const p of sample(d, N)) for (const o of p.options) seen.add(o.kind);
    for (const k of ['correct', 'incompatible-cut', 'overlaps-gaps', 'scale-error', 'proportion-mismatch', 'mirror', 'double']) {
      expect(seen.has(k)).toBe(true);
    }
  });
});

describe('matching — seedable reproducibility', () => {
  it('same seed produces an identical puzzle', () => {
    const a = generateMatchingPuzzle('hard', { seed: 12345 });
    const b = generateMatchingPuzzle('hard', { seed: 12345 });
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
  it('same session seed produces identical sessions', () => {
    const s = { count: 6, difficulty: 'expert' as const, mode: 'sheet' as const };
    expect(JSON.stringify(generateSession(s, 99))).toBe(JSON.stringify(generateSession(s, 99)));
  });
  it('rng-driven generation works too', () => {
    const p = generateMatchingPuzzle('medium', { rng: makeRng(7) });
    expect(p.options.length).toBe(4);
  });
});

describe('matching — SAME_TOL sanity', () => {
  it('a piece is "the same" as a rotated copy of itself', () => {
    const p = sample('easy', 1)[0]!;
    const A = byRole(p, 'A');
    const rotated = A.map((q) => ({ x: -q.y + 40, y: q.x - 15 }));
    expect(shapeDistanceAtLeast(A, rotated, SAME_TOL)).toBe(false);
  });
});
