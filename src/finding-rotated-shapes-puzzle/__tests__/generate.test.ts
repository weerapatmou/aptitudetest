import { describe, expect, it } from 'vitest';
import { angleGap, drawnOutline, generatePuzzle, generateSession } from '../generate';
import { area2, classify, hasMirrorSymmetry, properlyCongruent, reflectX, rotationalSymmetryOrder } from '../generate/lattice';
import { areaMismatch, cornerGap, maxRadius, minEdge, place, sizeOf } from '../generate/fit';
import { readable } from '../generate/shape';
import {
  CARD_MIN_PX,
  LEVELS,
  MIN_EDGE_PX,
  MIN_VISIBLE_PX,
  SAME_SHAPE_MIN_SEPARATION,
  SHAPE_GATE,
} from '../difficulty';
import type { Difficulty, Puzzle } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const N = seedCount(12);
const CHUNK = 6;
/** The corner gap is closed-form, so a re-measure agrees to rounding. */
const TOL = 1e-9;

const cache = new Map<string, Puzzle>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!cache.has(k)) cache.set(k, generatePuzzle(level, 7000 + s * 104729));
  return cache.get(k)!;
};

function sweep(name: string, check: (p: Puzzle, level: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

const close = (a: { x: number; y: number }[], b: { x: number; y: number }[]) => {
  expect(a.length).toBe(b.length);
  a.forEach((p, i) => {
    expect(Math.abs(p.x - b[i]!.x)).toBeLessThan(1e-9);
    expect(Math.abs(p.y - b[i]!.y)).toBeLessThan(1e-9);
  });
};

sweep('every candidate status is proved exactly', (p, level) => {
  const spec = LEVELS[level];
  expect(p.candidates).toHaveLength(spec.candidates);
  const matches = p.candidates.filter((c) => c.isMatch).length;
  const mirrors = p.candidates.filter((c) => c.kind === 'mirror').length;
  expect(matches).toBeGreaterThanOrEqual(spec.matches[0]);
  expect(matches).toBeLessThanOrEqual(spec.matches[1]);
  expect(mirrors).toBeGreaterThanOrEqual(spec.matches[0]);
  expect(mirrors).toBeLessThanOrEqual(spec.matches[1]);
  for (const c of p.candidates) {
    const cls = classify(c.base, p.reference);
    if (c.isMatch) {
      expect(c.kind).toBe('match');
      expect(cls).toBe('rotation');
      expect(c.base).toEqual(p.reference);
      // What is drawn is exactly the reference turned by the recorded angle.
      close(drawnOutline(c), place(p.reference, p.centre, c.turn));
    } else if (c.kind === 'mirror') {
      expect(cls).toBe('mirror');
      // Drawn = the reference turned by −θ, then flipped over the vertical axis.
      close(
        drawnOutline(c),
        place(p.reference, p.centre, -c.turn).map((q) => ({ x: -q.x, y: q.y })),
      );
    } else {
      expect(cls).toBe('different');
      expect(properlyCongruent(c.base, reflectX(p.reference))).toBe(false);
    }
  }
});

sweep('reference outline: readable, no symmetry, clear mirror image', (p, level) => {
  const spec = LEVELS[level];
  const ref = p.reference;
  expect(readable(ref).ok).toBe(true);
  expect(rotationalSymmetryOrder(ref)).toBe(1);
  expect(hasMirrorSymmetry(ref)).toBe(false);
  const size = sizeOf(ref);
  expect(cornerGap(ref, ref, { skipIdentity: true }).dist / size).toBeGreaterThanOrEqual(SHAPE_GATE.minSelfTurnGap - TOL);
  const m = cornerGap(reflectX(ref), ref).dist / size;
  expect(m).toBeCloseTo(p.gaps.mirror, 9);
  expect(m).toBeGreaterThanOrEqual(spec.mirrorGap[0] - TOL);
  expect(m).toBeLessThanOrEqual(spec.mirrorGap[1] + TOL);
  expect(areaMismatch(reflectX(ref), ref)).toBeGreaterThanOrEqual(SHAPE_GATE.minMirrorArea - 0.02);
});

sweep('distorted copies: same area and corners, one local change, gap in band', (p, level) => {
  const spec = LEVELS[level];
  const ref = p.reference;
  const size = sizeOf(ref);
  for (const c of p.candidates) {
    if (c.kind !== 'corner' && c.kind !== 'edge') continue;
    expect(area2(c.base)).toBe(area2(ref));
    expect(c.base).toHaveLength(ref.length);
    expect(readable(c.base).ok).toBe(true);
    // Exactly the recorded corners moved, nothing else.
    const moved = c.base.map((v, i) => (v.x !== ref[i]!.x || v.y !== ref[i]!.y ? i : -1)).filter((i) => i >= 0);
    expect(moved).toEqual([...c.changed].sort((a, b) => a - b));
    expect(moved.length).toBe(c.kind === 'corner' ? 1 : 2);
    const gap = cornerGap(c.base, ref).dist / size;
    expect(p.gaps.distortions.some((g) => Math.abs(g - gap) < 1e-9)).toBe(true);
    expect(gap).toBeGreaterThanOrEqual(spec.distortionGap[0] - TOL);
    expect(gap).toBeLessThanOrEqual(spec.distortionGap[1] + TOL);
    expect(cornerGap(c.base, reflectX(ref)).dist / size).toBeGreaterThanOrEqual(spec.distortionGap[0] - TOL);
    // No size cue.
    expect(maxRadius(c.base, p.centre)).toBeLessThanOrEqual(maxRadius(ref, p.centre) * 1.06 + 1e-9);
  }
});

sweep('one scale, turn band, readable at the smallest card', (p, level) => {
  const spec = LEVELS[level];
  const px = CARD_MIN_PX / (2 * p.half);
  for (const c of p.candidates) {
    const t = Math.abs(c.turn);
    expect(t).toBeGreaterThanOrEqual(spec.turn[0]);
    expect(t).toBeLessThanOrEqual(spec.turn[1]);
    // Every outline fits the shared box at its turn.
    expect(maxRadius(drawnOutline(c), { x: 0, y: 0 })).toBeLessThanOrEqual(p.half);
    expect(minEdge(c.base) * px).toBeGreaterThanOrEqual(MIN_EDGE_PX);
  }
  expect(maxRadius(p.reference, p.centre)).toBeLessThanOrEqual(p.half);
  const size = sizeOf(p.reference);
  expect(p.gaps.mirror * size * px).toBeGreaterThanOrEqual(MIN_VISIBLE_PX);
  for (const g of p.gaps.distortions) expect(g * size * px).toBeGreaterThanOrEqual(MIN_VISIBLE_PX);
  // Two candidates showing the same outline are never drawn at nearly the same turn.
  const group = (i: number) => {
    const c = p.candidates[i]!;
    return c.kind === 'match' || c.kind === 'mirror' ? c.kind : `d${c.shapeId}`;
  };
  for (let i = 0; i < p.candidates.length; i++)
    for (let j = i + 1; j < p.candidates.length; j++)
      if (group(i) === group(j)) expect(angleGap(p.candidates[i]!.turn, p.candidates[j]!.turn)).toBeGreaterThanOrEqual(SAME_SHAPE_MIN_SEPARATION);
});

describe('reproducible', () => {
  it('the same seed replays the same item and session', () => {
    expect(generatePuzzle('hard', 4242)).toEqual(generatePuzzle('hard', 4242));
    const a = generateSession({ count: 3, difficulty: 'expert' }, 99);
    const b = generateSession({ count: 3, difficulty: 'expert' }, 99);
    expect(a).toEqual(b);
    expect(new Set(a.map((p) => p.shapeKey)).size).toBe(3);
  });

  it('old or odd settings fall back to Medium', () => {
    const s = generateSession({ count: 1, difficulty: 'mixed' as unknown as Difficulty }, 5);
    expect(s[0]!.difficulty).toBe('medium');
  });
});
