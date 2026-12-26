import { describe, expect, it } from 'vitest';
import type { Axis, Brick, Difficulty, Puzzle } from '../types';
import { generatePuzzle, targetsOf, answerOf } from '../generate';
import {
  allFullySupported,
  buildOccupancy,
  brickCells,
  cellKey,
  computeTouching,
  isConnected,
  layerAxis,
  placementBox,
} from '../generate/geometry';
import { newBrick } from '../generate/pile';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: seedCount(24) }, (_, i) => i + 1);
const chunks = <T,>(xs: T[], n: number): T[][] =>
  Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

const cache = new Map<string, Puzzle>();
function puzzleFor(d: Difficulty, seed: number): Puzzle {
  const k = `${d}:${seed}`;
  if (!cache.has(k)) cache.set(k, generatePuzzle(d, makeRng(seed), `g-${k}`));
  return cache.get(k)!;
}

function brick(id: number, x: number, y: number, z: number, axis: Axis): Brick {
  return newBrick(id, { origin: { x, y, z }, axis });
}

/**
 * Independent recount from the box intervals alone: two boxes touch when they
 * meet on one axis (one's max = the other's min) and overlap with positive
 * length on both other axes. Edge contact (overlap 0 on a second axis) and
 * corner contact (0 on both) fail that test.
 */
function bruteForceTouching(bricks: Brick[], id: number): number {
  const a = placementBox(bricks.find((b) => b.id === id)!);
  let n = 0;
  for (const other of bricks) {
    if (other.id === id) continue;
    const b = placementBox(other);
    const lo = [a.lo.x, a.lo.y, a.lo.z];
    const hi = [a.hi.x, a.hi.y, a.hi.z];
    const LO = [b.lo.x, b.lo.y, b.lo.z];
    const HI = [b.hi.x, b.hi.y, b.hi.z];
    const overlap = (k: number) => Math.min(hi[k]!, HI[k]!) - Math.max(lo[k]!, LO[k]!);
    let touches = false;
    for (let k = 0; k < 3; k++) {
      const meet = hi[k] === LO[k] || HI[k] === lo[k];
      const others = [0, 1, 2].filter((m) => m !== k);
      if (meet && others.every((m) => overlap(m) > 0)) touches = true;
    }
    if (touches) n++;
  }
  return n;
}

describe('contact rules (hand-made)', () => {
  it('end-to-end bricks in a row touch', () => {
    const bs = [brick(0, 0, 0, 0, 'x'), brick(1, 3, 0, 0, 'x')];
    computeTouching(bs);
    expect(bs[0]!.touching).toEqual([1]);
  });

  it('side by side with a 1-cell overlap touches; a diagonal (edge-only) neighbour does not', () => {
    const bs = [brick(0, 0, 0, 0, 'x'), brick(1, 2, 1, 0, 'x'), brick(2, 3, -1, 0, 'x')];
    computeTouching(bs);
    expect(bs[0]!.touching).toEqual([1]); // brick 2 meets brick 0 only along a vertical edge
    expect(bruteForceTouching(bs, 0)).toBe(1);
  });

  it('corner-only contact does not count', () => {
    const bs = [brick(0, 0, 0, 0, 'x'), brick(1, 3, 1, 1, 'y')];
    computeTouching(bs);
    expect(bs[0]!.touching).toEqual([]);
    expect(bruteForceTouching(bs, 0)).toBe(0);
  });

  it('a crossing brick on three below touches all three, and counts once each', () => {
    const bs = [brick(0, 0, 0, 0, 'x'), brick(1, 0, 1, 0, 'x'), brick(2, 0, 2, 0, 'x'), brick(3, 1, 0, 1, 'y')];
    computeTouching(bs);
    expect(bs[3]!.touching).toEqual([0, 1, 2]);
    // The middle floor brick touches both side neighbours and the one above.
    expect(bs[1]!.touching).toEqual([0, 2, 3]);
  });

  it('woodpile direction alternates by layer', () => {
    expect([0, 1, 2, 3].map((z) => layerAxis(z, 'x'))).toEqual(['x', 'y', 'x', 'y']);
  });
});

describe.each(LEVELS)('%s piles', (d) => {
  for (const chunk of chunks(SEEDS, 8)) {
    it(`contact counts equal an independent brute-force recount (seeds ${chunk[0]}–${chunk.at(-1)})`, () => {
      for (const s of chunk) {
        const p = puzzleFor(d, s);
        for (const b of p.bricks) expect(b.touching.length).toBe(bruteForceTouching(p.bricks, b.id));
        for (const t of targetsOf(p)) expect(answerOf(t)).toBe(bruteForceTouching(p.bricks, t.id));
      }
    });

    it(`is a valid woodpile: no overlap, fully supported, alternating, connected (seeds ${chunk[0]}–${chunk.at(-1)})`, () => {
      for (const s of chunk) {
        const p = puzzleFor(d, s);
        const occ = buildOccupancy(p.bricks);
        const cells = p.bricks.flatMap((b) => brickCells(b));
        expect(occ.size).toBe(cells.length); // no two bricks share a cell
        expect(cells.length).toBe(p.bricks.length * 3);
        expect(allFullySupported(p.bricks)).toBe(true);
        for (const b of p.bricks) {
          for (const c of brickCells(b)) if (c.z > 0) expect(occ.has(cellKey(c.x, c.y, c.z - 1))).toBe(true);
        }
        const base = p.bricks.find((b) => b.origin.z === 0)!.axis;
        for (const b of p.bricks) expect(b.axis).toBe(layerAxis(b.origin.z, base));
        expect(isConnected(p.bricks)).toBe(true);
      }
    });
  }
});
