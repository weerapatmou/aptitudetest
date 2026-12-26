import { describe, expect, it } from 'vitest';
import type { Block, Difficulty, Puzzle, Pt, Vec3 } from '../types';
import { generatePuzzle, generateSession, targetsOf } from '../generate';
import {
  boxCells,
  buildOccupancy,
  cellKey,
  contactsOf,
  countTouchingFaces,
  growCluster,
  isConnected,
  isGrounded,
  isHiddenFace,
} from '../generate/geometry';
import { TIER_SPEC } from '../generate/difficulty';
import { blockTiles, blockViews, tilePoints } from '../generate/tiles';
import { MIN_LABEL_GAP, hasDepthAmbiguity } from '../generate/fairness';
import { U } from '../generate/projection';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { seedCount } from '@/shared/testing/seeds';

const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
/** Seeds per level (SEEDS_SCALE=3 → the old 300). */
const SEEDS = Array.from({ length: seedCount(100) }, (_, i) => i + 1);

function totalCells(blocks: Block[]): number {
  return blocks.reduce((n, b) => n + b.size.x * b.size.y * b.size.z, 0);
}

function sortedDims(b: Block): string {
  return [b.size.x, b.size.y, b.size.z].sort((p, q) => p - q).join('x');
}

const cache = new Map<string, Puzzle>();
function puzzleFor(d: Difficulty, seed: number): Puzzle {
  const k = `${d}:${seed}`;
  let p = cache.get(k);
  if (!p) {
    p = generatePuzzle(d, makeRng(seed), `t-${d}-${seed}`);
    cache.set(k, p);
  }
  return p;
}

function eachPuzzle(fn: (p: Puzzle, d: Difficulty) => void, seeds = SEEDS) {
  for (const d of DIFFICULTIES) for (const seed of seeds) fn(puzzleFor(d, seed), d);
}

/**
 * Brute-force visibility: cast the view ray through a screen point and return
 * the block and face of the nearest unit cell it passes through.
 */
function bruteForceOwner(blocks: Block[], u: number, v: number) {
  const X = (u + v) / 2;
  const Y = (v - u) / 2;
  let best: { owner: number; face: string; t: number } | null = null;
  for (const b of blocks) {
    for (const c of boxCells(b)) {
      const lo = Math.max(c.x - X, c.y - Y, c.z);
      const exits = [c.x + 1 - X, c.y + 1 - Y, c.z + 1];
      const hi = Math.min(...exits);
      if (hi - lo <= 1e-9) continue;
      if (!best || hi > best.t + 1e-9) {
        const face = ['right', 'left', 'top'][exits.indexOf(hi)]!;
        best = { owner: b.id, face, t: hi };
      }
    }
  }
  return best;
}

function inTriangle(p: Pt, [a, b, c]: [Pt, Pt, Pt]): boolean {
  const s = (p1: Pt, p2: Pt, p3: Pt) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
  const d1 = s(p, a, b);
  const d2 = s(p, b, c);
  const d3 = s(p, c, a);
  const neg = d1 < -1e-6 || d2 < -1e-6 || d3 < -1e-6;
  const pos = d1 > 1e-6 || d2 > 1e-6 || d3 > 1e-6;
  return !(neg && pos);
}

describe('generated puzzle invariants', () => {
  it('touchingFaces is in [0,6] and matches a fresh recount', () => {
    eachPuzzle((p) => {
      const occ = buildOccupancy(p.blocks);
      for (const b of p.blocks) {
        expect(b.touchingFaces).toBeGreaterThanOrEqual(0);
        expect(b.touchingFaces).toBeLessThanOrEqual(6);
        expect(b.touchingFaces).toBe(countTouchingFaces(b, occ));
      }
    });
  });

  it('touching is symmetric (A touches B ⇒ B touches A)', () => {
    eachPuzzle((p) => {
      const occ = buildOccupancy(p.blocks);
      const touches = new Set<string>();
      for (const b of p.blocks) {
        for (const c of contactsOf(b, occ)) for (const o of c.partners) touches.add(`${b.id}->${o}`);
      }
      for (const pair of touches) {
        const [a, b] = pair.split('->');
        expect(touches.has(`${b}->${a}`)).toBe(true);
      }
    });
  });

  it('blocks form one connected, non-overlapping, congruent, grounded cluster', () => {
    eachPuzzle((p) => {
      expect(isConnected(p.blocks)).toBe(true);
      expect(buildOccupancy(p.blocks).size).toBe(totalCells(p.blocks));
      expect(new Set(p.blocks.map(sortedDims)).size).toBe(1);
      expect(isGrounded(p.blocks)).toBe(true);
    });
  });

  it('targets are lettered A… (spec count); the other blocks are numbered 1…', () => {
    eachPuzzle((p, d) => {
      const targets = targetsOf(p);
      expect(targets.map((b) => b.label)).toEqual(
        Array.from({ length: TIER_SPEC[d].targets }, (_, i) => String.fromCharCode(65 + i)),
      );
      const others = p.blocks.filter((b) => !b.target).map((b) => Number(b.label));
      expect(others.sort((a, b) => a - b)).toEqual(others.map((_, i) => i + 1));
    });
  });

  it('target answers vary, include contacts you cannot see, and reach the tier floor', () => {
    eachPuzzle((p, d) => {
      const spec = TIER_SPEC[d];
      const targets = targetsOf(p);
      expect(new Set(targets.map((b) => b.touchingFaces)).size).toBeGreaterThanOrEqual(2);
      expect(Math.max(...targets.map((b) => b.touchingFaces))).toBeGreaterThanOrEqual(spec.minTopAnswer);
      const occ = buildOccupancy(p.blocks);
      const hidden = targets.filter((b) => contactsOf(b, occ).some((c) => isHiddenFace(c.face)));
      expect(hidden.length).toBeGreaterThanOrEqual(spec.hiddenContactTargets);
      const vertical = targets.some((b) => contactsOf(b, occ).some((c) => c.face.axis === 'z'));
      expect(vertical).toBe(true);
    });
  });

  it('honours the per-level spec (blocks, beam length, layers, 6×6×4 box)', () => {
    eachPuzzle((p, d) => {
      const spec = TIER_SPEC[d];
      expect(p.blocks.length).toBeGreaterThanOrEqual(spec.blocks[0]);
      expect(p.blocks.length).toBeLessThanOrEqual(spec.blocks[1]);
      const L = Math.max(p.blocks[0]!.size.x, p.blocks[0]!.size.y, p.blocks[0]!.size.z);
      expect(L).toBeGreaterThanOrEqual(spec.length[0]);
      expect(L).toBeLessThanOrEqual(spec.length[1]);
      const ext = (axis: keyof Vec3) =>
        Math.max(...p.blocks.map((b) => b.origin[axis] + b.size[axis])) -
        Math.min(...p.blocks.map((b) => b.origin[axis]));
      expect(ext('z')).toBeGreaterThanOrEqual(spec.layers[0]);
      expect(ext('z')).toBeLessThanOrEqual(spec.layers[1]);
      expect(ext('x')).toBeLessThanOrEqual(spec.box.x);
      expect(ext('y')).toBeLessThanOrEqual(spec.box.y);
    });
  });

  it('levels really differ: more blocks, longer beams and more layers as difficulty rises', () => {
    const mean = (d: Difficulty, f: (p: Puzzle) => number) =>
      SEEDS.reduce((s, seed) => s + f(puzzleFor(d, seed)), 0) / SEEDS.length;
    const cells = DIFFICULTIES.map((d) => mean(d, (p) => totalCells(p.blocks)));
    const layers = DIFFICULTIES.map((d) =>
      mean(d, (p) => Math.max(...p.blocks.map((b) => b.origin.z + b.size.z))),
    );
    expect(cells[0]!).toBeLessThan(cells[1]!);
    expect(cells[1]!).toBeLessThan(cells[2]!);
    expect(layers[0]!).toBeLessThan(layers[1]!);
    expect(layers[1]!).toBeLessThan(layers[2]!);
  });

  it('every block is readable on the exact drawing', () => {
    eachPuzzle((p) => {
      const views = blockViews(p.blocks, blockTiles(p.blocks));
      for (const b of p.blocks) {
        const v = views.get(b.id)!;
        expect(v.triangles).toBeGreaterThanOrEqual(2);
        const isBeam = b.size.x > 1 || b.size.y > 1 || b.size.z > 1;
        if (isBeam) expect(v.seenCells.size).toBeGreaterThanOrEqual(2);
      }
    });
  });

  it("every label sits on its own block's visible surface, and labels keep apart", () => {
    eachPuzzle((p) => {
      const tiles = [...blockTiles(p.blocks).values()];
      for (const b of p.blocks) {
        const own = tiles.filter((t) => t.owner === b.id).map((t) => tilePoints(t.corners));
        expect(own.some((tri) => inTriangle(b.labelAt, tri))).toBe(true);
      }
      for (let i = 0; i < p.blocks.length; i++) {
        for (let j = i + 1; j < p.blocks.length; j++) {
          const a = p.blocks[i]!.labelAt;
          const c = p.blocks[j]!.labelAt;
          expect(Math.hypot(a.x - c.x, a.y - c.y)).toBeGreaterThanOrEqual(MIN_LABEL_GAP * U - 1e-6);
        }
      }
    });
  });

  it('no block can slide along the view ray to a resting place with the same picture', () => {
    eachPuzzle((p) => expect(hasDepthAmbiguity(p.blocks)).toBe(false), SEEDS.slice(0, seedCount(50)));
  });

  it('the depth check fires on raw clusters (a buried back cube that looks one layer up)', () => {
    let fired = 0;
    for (let seed = 1; seed <= 400 && fired === 0; seed++) {
      const blocks = growCluster(makeRng(seed), { x: 1, y: 1, z: 1 }, 6, 2);
      if (blocks && hasDepthAmbiguity(blocks)) fired++;
    }
    expect(fired).toBeGreaterThan(0);
  });

  it('viewBox is a well-formed "x y w h" with positive size', () => {
    eachPuzzle((p) => {
      const parts = p.viewBox.split(' ').map(Number);
      expect(parts).toHaveLength(4);
      expect(parts.every((n) => Number.isFinite(n))).toBe(true);
      expect(parts[2]!).toBeGreaterThan(0);
      expect(parts[3]!).toBeGreaterThan(0);
    });
  });
});

describe('rendering: per-tile ownership matches a brute-force depth check', () => {
  it('the audit case: a long x-beam never paints over the z-beam in front of it', () => {
    const mk = (id: number, origin: Vec3, size: Vec3): Block => ({
      id,
      label: '',
      target: false,
      labelAt: { x: 0, y: 0 },
      origin,
      size,
      touchingFaces: 0,
    });
    const blocks = [mk(0, { x: 0, y: 0, z: 1 }, { x: 5, y: 1, z: 1 }), mk(1, { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 2 })];
    const tiles = blockTiles(blocks);
    let zShown = 0;
    for (const [key, t] of tiles) {
      const [su, sv] = key.split(',').map(Number) as [number, number];
      const bf = bruteForceOwner(blocks, su / 3, sv / 3)!;
      expect(t.owner).toBe(bf.owner);
      expect(t.face).toBe(bf.face);
      if (t.owner === 1) zShown++;
    }
    // The z-beam's front-left face (+y) is in front of the x-beam and fully shows.
    const leftTris = [...tiles.values()].filter((t) => t.owner === 1 && t.face === 'left').length;
    expect(leftTris).toBe(4);
    expect(zShown).toBeGreaterThan(4);
  });

  it('every triangle of every generated figure shows the nearest face', () => {
    eachPuzzle(
      (p) => {
        for (const [key, t] of blockTiles(p.blocks)) {
          const [su, sv] = key.split(',').map(Number) as [number, number];
          const bf = bruteForceOwner(p.blocks, su / 3, sv / 3);
          expect(bf).not.toBeNull();
          expect(t.owner).toBe(bf!.owner);
          expect(t.face).toBe(bf!.face);
          expect(cellKey(t.cell)).toBeTruthy();
        }
      },
      SEEDS.slice(0, seedCount(27)),
    );
  });
});

describe('determinism and sessions', () => {
  it('same seed produces an identical session', () => {
    const settings = { count: 8, difficulty: 'mixed' as const };
    const a = generateSession(settings, 4242);
    const b = generateSession(settings, 4242);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('generateSession honours the requested count', () => {
    for (const count of [1, 5, 12]) {
      expect(generateSession({ count, difficulty: 'normal' }, 7).length).toBe(count);
    }
  });

  it('every difficulty fills a full session', () => {
    for (const d of DIFFICULTIES) {
      expect(generateSession({ count: 30, difficulty: d }, 99)).toHaveLength(30);
    }
  });
});
