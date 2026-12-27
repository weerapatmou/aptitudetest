import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession, offAxis, optionTiles, signatureOf, turnBack } from '../generate';
import {
  areaOf,
  cellBounds,
  congruent,
  fullCells,
  halfCellCount,
  isChiral,
  isCleanPiece,
  keySet,
  minus,
  misplacedQuarters,
  polygonOf,
  reflexCount,
  rotationalOrder,
  union,
  type Quarter,
} from '../generate/lattice';
import { outlineArea, outlineMinima, outlinesCongruent } from '../generate/congruence';
import { minMisplaced } from '../generate/nearMiss';
import { LEVELS, MAX_EXTENT } from '../difficulty';
import type { Difficulty, Puzzle } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(16);
const CHUNK = 8;
const items = new Map<string, Puzzle>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!items.has(k)) items.set(k, generatePuzzle(level, 1000 + s * 7919));
  return items.get(k)!;
};

function sweep(name: string, check: (p: Puzzle, level: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

const sameSet = (a: Quarter[], b: Quarter[]) => {
  const ka = keySet(a);
  const kb = keySet(b);
  return ka.size === kb.size && [...ka].every((k) => kb.has(k));
};
const targetsOf = (p: Puzzle) => (p.parts.length ? p.parts : [p.gap]);

sweep('structure: 4 options, one marked correct, same piece count', (p, level) => {
  expect(p.options).toHaveLength(4);
  expect(p.options.filter((o) => o.isCorrect)).toHaveLength(1);
  expect(p.options[p.correctIndex]!.isCorrect).toBe(true);
  for (const o of p.options) {
    expect(o.pieces).toHaveLength(LEVELS[level].pieces);
    expect(o.explanation.length).toBeGreaterThan(10);
  }
});

sweep('exactly one option fills the gap (exhaustive lattice tiling, rotations only)', (p) => {
  const fits = p.options.map((o) => optionTiles(p.gap, o.pieces.map((x) => x.shape)));
  expect(fits.filter(Boolean)).toHaveLength(1);
  expect(fits[p.correctIndex]).toBe(true);
});

sweep('independent proof on the drawn outlines (any angle, no lattice)', (p) => {
  const targets = targetsOf(p).map(polygonOf);
  for (const o of p.options) {
    // Pieces of the answer are congruent to their places in the gap, exactly as drawn.
    const matches = o.pieces.map((x, i) => outlinesCongruent(x.shown, targets[i]!, 1e-6));
    if (o.isCorrect) expect(matches.every(Boolean)).toBe(true);
    else expect(matches.every(Boolean)).toBe(false);
    // A single wrong piece is not congruent to the gap at all; nor is its mirror image equal to it.
    if (p.parts.length === 0 && !o.isCorrect) expect(outlinesCongruent(o.pieces[0]!.shown, p.gapPoly, 1e-6)).toBe(false);
  }
});

sweep('same area and piece count unless size is the error', (p) => {
  const gapArea = areaOf(p.gap);
  expect(outlineArea(p.gapPoly)).toBeCloseTo(gapArea, 9);
  for (const o of p.options) {
    const total = o.pieces.reduce((s, x) => s + outlineArea(x.shown), 0);
    const scaled = o.pieces.find((x) => x.scale !== 1);
    if (scaled) expect(total).toBeCloseTo(gapArea * scaled.scale ** 2, 6);
    else expect(total).toBeCloseTo(gapArea, 6);
  }
});

sweep('the gap is fair: clean, chiral, asymmetric, notched, sized for the level', (p, level) => {
  const spec = LEVELS[level];
  expect(isCleanPiece(p.gap)).toBe(true);
  expect(isChiral(p.gap)).toBe(true);
  expect(rotationalOrder(p.gap)).toBe(1);
  expect(reflexCount(p.gapPoly)).toBeGreaterThanOrEqual(spec.minReflex);
  const b = cellBounds(p.gap);
  expect(Math.max(b.maxX - b.minX, b.maxY - b.minY) + 1).toBeLessThanOrEqual(spec.maxGapSide);
  expect(halfCellCount(p.gap)).toBeLessThanOrEqual(spec.halves[1]);
  const whole = fullCells(p.gap).length;
  expect(whole).toBeGreaterThanOrEqual(spec.cells[0] - spec.halves[1]);
  expect(whole).toBeLessThanOrEqual(spec.cells[1]);
  // Plate + gap = the frame rectangle, disjoint; the plate is one clean region.
  expect(isCleanPiece(p.plate)).toBe(true);
  expect(minus(p.plate, minus(p.plate, p.gap))).toHaveLength(0);
  expect(areaOf(p.plate) + areaOf(p.gap)).toBe(p.frame.w * p.frame.h);
  if (p.parts.length) {
    expect(sameSet(union(...p.parts), p.gap)).toBe(true);
    for (const part of p.parts) {
      expect(isCleanPiece(part)).toBe(true);
      expect(isChiral(part)).toBe(true);
    }
    expect(congruent(p.parts[0]!, p.parts[1]!)).toBe(false);
  }
});

sweep('wrong pieces are visibly wrong; options pairwise distinct', (p) => {
  const targets = targetsOf(p);
  const correct = p.options[p.correctIndex]!;
  for (const o of p.options) {
    if (o.isCorrect) continue;
    let changed = 0;
    o.pieces.forEach((x, i) => {
      if (x.kind === 'correct') return;
      changed++;
      if (x.shape) expect(misplacedQuarters(x.shape, targets[i]!)).toBeGreaterThanOrEqual(minMisplaced(targets[i]!.length));
      else expect(Math.abs(x.scale - 1)).toBeGreaterThanOrEqual(0.2 - 1e-9);
    });
    expect(changed).toBeGreaterThan(0);
  }
  if (correct.pieces.length === 1) {
    const sh = p.options.map((o) => o.pieces[0]!.shape);
    for (let i = 0; i < 4; i++)
      for (let j = i + 1; j < 4; j++) if (sh[i] && sh[j]) expect(congruent(sh[i]!, sh[j]!)).toBe(false);
  } else {
    // Balanced sets: each piece version appears in exactly two options.
    const key = (o: Puzzle['options'][number], i: number) => `${i}:${o.pieces[i]!.kind}:${o.pieces[i]!.shape ? keySet(o.pieces[i]!.shape!).size : 0}:${o.pieces[i]!.kind === 'correct'}`;
    for (const i of [0, 1]) {
      const counts = new Map<string, number>();
      for (const o of p.options) counts.set(key(o, i), (counts.get(key(o, i)) ?? 0) + 1);
      for (const c of counts.values()) expect(c).toBe(2);
    }
  }
});

sweep('angles: own angle per piece, inside the level band, never upright', (p, level) => {
  const turn = LEVELS[level].turn;
  for (const o of p.options)
    for (const x of o.pieces) {
      if (turn === 'right') expect([90, 180, 270]).toContain(x.angle);
      else {
        expect(x.angle).toBeGreaterThanOrEqual(turn.band[0]);
        expect(x.angle).toBeLessThanOrEqual(turn.band[1]);
        expect(offAxis(x.angle)).toBeGreaterThanOrEqual(turn.offAxis);
      }
    }
  // The answer as drawn is exactly the gap turned by its angle (or its parts, each by its own).
  const ans = p.options[p.correctIndex]!;
  ans.pieces.forEach((x, i) => {
    const target = polygonOf(targetsOf(p)[i]!);
    const t = turnBack(x.angle);
    expect(t.deg).toBeGreaterThan(0);
    expect(outlinesCongruent(x.shown, target)).toBe(true);
  });
});

sweep('readable: one scale, everything inside the box, no slivers', (p) => {
  expect(p.extent).toBeLessThanOrEqual(MAX_EXTENT);
  expect(Math.max(p.frame.w, p.frame.h)).toBeLessThanOrEqual(p.extent - 1 + 1e-9);
  const half = p.extent / 2;
  for (const o of p.options) {
    for (const x of o.pieces) {
      for (const v of x.shown) {
        expect(Math.abs(v.x)).toBeLessThanOrEqual(half);
        expect(Math.abs(v.y)).toBeLessThanOrEqual(half);
      }
      const m = outlineMinima(x.shown);
      expect(m.minAngle).toBeGreaterThanOrEqual(45 - 1e-6);
      expect(m.minEdge).toBeGreaterThanOrEqual(0.8 - 1e-6);
    }
  }
  for (const poly of [p.platePoly, p.gapPoly]) expect(outlineMinima(poly).minAngle).toBeGreaterThanOrEqual(45 - 1e-6);
});

sweep('review overlays: the answer covers the gap exactly; each wrong option shows red', (p) => {
  for (const o of p.options) {
    const shapes = o.pieces.map((x) => x.overlayShape);
    if (o.isCorrect) {
      expect(sameSet(union(...(shapes as Quarter[][])), p.gap)).toBe(true);
      continue;
    }
    if (shapes.some((s) => s === null)) {
      // Wrong size: the overlay's area is off by the size error.
      const x = o.pieces[0]!;
      expect(Math.abs(outlineArea(x.overlay) - areaOf(p.gap))).toBeGreaterThan(0.3 * areaOf(p.gap));
      continue;
    }
    const all = shapes as Quarter[][];
    const u = union(...all);
    const uncovered = minus(p.gap, u).length;
    const overhang = minus(u, p.gap).length;
    const overlap = all.reduce((s, a) => s + a.length, 0) - u.length;
    expect(uncovered + overhang + overlap).toBeGreaterThan(0);
  }
});

describe('no shortcuts', () => {
  it('the answer slot is uniform over A–D', async () => {
    const n = seedCount(90);
    const counts = [0, 0, 0, 0];
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      counts[generatePuzzle(LEVEL_IDS[s % 3]!, 31337 + s * 7).correctIndex]!++;
    }
    const tol = scaledTolerance(0.12, 90, n);
    for (const c of counts) expect(Math.abs(c / n - 0.25)).toBeLessThanOrEqual(tol);
  });

  it('the answer is not the least- or most-turned option more than chance', async () => {
    const n = seedCount(60);
    let least = 0;
    let most = 0;
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      const p = generatePuzzle(s % 2 ? 'normal' : 'hard', 777 + s * 13);
      const a = p.options.map((o) => turnBack(o.pieces[0]!.angle).deg);
      const c = a[p.correctIndex]!;
      if (a.every((x, i) => i === p.correctIndex || x > c)) least++;
      if (a.every((x, i) => i === p.correctIndex || x < c)) most++;
    }
    const tol = scaledTolerance(0.15, 60, n);
    expect(Math.abs(least / n - 0.25)).toBeLessThanOrEqual(tol);
    expect(Math.abs(most / n - 0.25)).toBeLessThanOrEqual(tol);
  });

  it('the answer is never the odd one out on corner count, area or bounding box (unique while distractors cluster)', async () => {
    const n = seedCount(45);
    for (let s = 0; s < n; s++) {
      await sweepYield(s, 5);
      const p = generatePuzzle(LEVEL_IDS[s % 3]!, 4242 + s * 31);
      const feats = p.options.map((o) => {
        const corners = o.pieces.reduce((t, x) => t + x.shown.length, 0);
        const area = (o.pieces.reduce((t, x) => t + outlineArea(x.shown), 0) + 1e-7).toFixed(4);
        const boxes = o.pieces
          .map((x) => {
            if (!x.shape) return 'scaled';
            const b = cellBounds(x.shape);
            return [b.maxX - b.minX, b.maxY - b.minY].sort().join('x');
          })
          .join('+');
        return { corners, area, boxes };
      });
      // Odd one out = the answer's value is unique while some distractors share one.
      for (const f of ['corners', 'area', 'boxes'] as const) {
        const mine = feats[p.correctIndex]![f];
        const others = feats.filter((_, i) => i !== p.correctIndex).map((x) => x[f]);
        const answerUnique = !others.includes(mine);
        const othersCluster = new Set(others).size < others.length;
        expect(answerUnique && othersCluster, `${f} seed ${s}: ${feats.map((x) => x[f]).join(' | ')} answer ${p.correctIndex}`).toBe(false);
      }
    }
  });
});

describe('levels differ along the skill', () => {
  it('gap size, piece count, turn and near-miss closeness rise with the level', () => {
    const n = seedCount(20);
    const stat = (level: Difficulty) => {
      let cells = 0;
      let corners = 0;
      let dist = 0;
      let dn = 0;
      for (let s = 0; s < n; s++) {
        const p = generatePuzzle(level, 5000 + s * 101);
        cells += areaOf(p.gap);
        corners += p.gapPoly.length;
        for (const o of p.options)
          for (const x of o.pieces)
            if (x.moveDist !== undefined) {
              dist += x.moveDist;
              dn++;
            }
      }
      return { cells: cells / n, corners: corners / n, dist: dn ? dist / dn : null };
    };
    const e = stat('easy');
    const m = stat('normal');
    const h = stat('hard');
    expect(m.cells).toBeGreaterThan(e.cells);
    expect(h.cells).toBeGreaterThan(m.cells);
    expect(h.corners).toBeGreaterThan(e.corners);
    expect(m.dist!).toBeGreaterThanOrEqual(2);
    expect(h.dist!).toBeLessThan(m.dist!);
    if (e.dist !== null) expect(e.dist).toBeGreaterThanOrEqual(3);
  });
});

describe('sessions', () => {
  it('same seed → same session; items distinct', () => {
    const a = generateSession({ count: 8, difficulty: 'mixed' }, 2024);
    const b = generateSession({ count: 8, difficulty: 'mixed' }, 2024);
    expect(a.map(signatureOf)).toEqual(b.map(signatureOf));
    expect(a.map((p) => p.correctIndex)).toEqual(b.map((p) => p.correctIndex));
    expect(new Set(a.map(signatureOf)).size).toBe(8);
  });
});
