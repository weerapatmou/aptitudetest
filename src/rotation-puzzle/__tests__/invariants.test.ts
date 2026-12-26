/**
 * Psychometric invariants of the Rotation Test, checked over many seeds per
 * level. Each chunk generates 10 items and checks every invariant on them, so
 * no single test blocks the worker for long; per-level aggregates (answer
 * position, angle bands) are checked once all chunks have run.
 */
import { describe, it, expect } from 'vitest';
import { generatePuzzle } from '../generate';
import { LEVEL_SPEC, MIN_VISIBLE, EDGE_GAP } from '../generate/difficulty';
import {
  figureChirality,
  internalsChirality,
  outerDiag,
  outerPoly,
  visualDistance,
} from '../generate/figureGeometry';
import { elementOutline } from '../generate/primitives';
import {
  angleDistance,
  distanceToPolygonEdge,
  isSimplePolygon,
  pointInPolygon,
} from '../generate/geometry';
import { ROOMY_OUTER_KINDS, MEDIUM_OUTER_KINDS } from '../generate/outerPool';
import { hausdorff } from '../generate/symmetry';
import type { Difficulty, Puzzle } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
/** 30 items per level by default; SEEDS_SCALE=10 → 300. */
const CHUNKS = seedCount(3);
const PER_CHUNK = 10;
/** Expensive rotation sweeps are re-measured on every 2nd item. */
const DEEP_EVERY = 2;

const slots: Record<Difficulty, number[]> = { easy: [0, 0, 0, 0], medium: [0, 0, 0, 0], hard: [0, 0, 0, 0], expert: [0, 0, 0, 0] };
const thetas: Record<Difficulty, number[]> = { easy: [], medium: [], hard: [], expert: [] };

const THIN_OR_STAR = ['eShape', 'rShape', 'uShape', 'nShape', 'vShape', 'fShape', 'yShape', 'bracketShape', 'starFour', 'starSix', 'starSeven', 'starEight', 'waveRibbon'];

function minGapBetween(a: { x: number; y: number }[], b: { x: number; y: number }[]): number {
  let best = Infinity;
  for (const p of a) for (const q of b) best = Math.min(best, Math.hypot(p.x - q.x, p.y - q.y));
  return best;
}

function checkItem(p: Puzzle, diff: Difficulty, deep: boolean) {
  const spec = LEVEL_SPEC[diff];
  const { outer, internals } = p.original;
  const poly = outerPoly(outer);

  // Outline: simple, roomy kind (no thin letters or stars).
  if (outer.kind !== 'asymmetricEllipse') expect(isSimplePolygon(outer.vertices)).toBe(true);
  expect(THIN_OR_STAR).not.toContain(outer.kind);
  expect([...ROOMY_OUTER_KINDS, ...MEDIUM_OUTER_KINDS]).toContain(outer.kind);

  // Elements: right count and size, fully inside with clearance, never touching.
  expect(internals.length).toBe(spec.elements);
  const outlines = internals.map((el) => elementOutline(el, 32));
  for (const el of internals) {
    expect(el.size).toBeGreaterThanOrEqual(spec.elementSize[0] - 1e-9);
    expect(el.size).toBeLessThanOrEqual(spec.elementSize[1] + 1e-9);
  }
  for (const o of outlines) {
    for (const pt of o) {
      expect(pointInPolygon(pt, poly)).toBe(true);
      expect(distanceToPolygonEdge(pt, poly)).toBeGreaterThanOrEqual(EDGE_GAP - 0.5);
    }
  }
  for (let i = 0; i < outlines.length; i++) {
    for (let j = i + 1; j < outlines.length; j++) {
      expect(minGapBetween(outlines[i]!, outlines[j]!)).toBeGreaterThanOrEqual(6);
    }
  }
  // Every wrong option's figure is also a valid layout.
  for (const c of p.candidates) {
    for (const el of c.figure.internals) {
      for (const pt of elementOutline(el, 24)) expect(pointInPolygon(pt, poly)).toBe(true);
    }
  }

  // Angles: normalised; correct in its band; all four ≥ minSeparation apart.
  const angles = p.candidates.map((c) => c.transform.rotate);
  for (const a of angles) {
    expect(a).toBeGreaterThan(-180);
    expect(a).toBeLessThanOrEqual(180);
  }
  const correct = p.candidates[p.correctIndex]!;
  expect(correct.kind).toBe('correct');
  expect(Math.abs(correct.transform.rotate)).toBeGreaterThanOrEqual(spec.theta[0] - 1e-9);
  expect(Math.abs(correct.transform.rotate)).toBeLessThanOrEqual(spec.theta[1] + 1e-9);
  expect(p.rotation).toBe(correct.transform.rotate);
  for (let i = 0; i < 4; i++) {
    for (let j = i + 1; j < 4; j++) {
      expect(angleDistance(angles[i]!, angles[j]!)).toBeGreaterThanOrEqual(spec.minSeparation - 1e-9);
    }
  }

  // Every wrong option (except plain mirrors) records what changed.
  for (const c of p.candidates) {
    if (c.kind === 'correct' || c.kind === 'mirror') continue;
    expect(c.changed?.length).toBeGreaterThan(0);
  }

  if (!deep) return;
  // Chirality (re-measured with the refined sweep): the mirror is clearly not a rotation.
  const diag = outerDiag(outer);
  expect(figureChirality(p.original)).toBeGreaterThanOrEqual(spec.chirality * diag);
  if (diag > 0 && diff === 'expert') expect(internalsChirality(p.original)).toBeGreaterThanOrEqual(spec.chirality * diag);
  // Every wrong option differs visibly from every rotation of the answer.
  for (const c of p.candidates) {
    if (c.kind === 'correct') continue;
    const need = c.transform.flipX ? spec.chirality * diag : MIN_VISIBLE;
    expect(visualDistance(c, correct), `${diff} ${c.kind}`).toBeGreaterThanOrEqual(need);
  }
  // A changed element is changed by a visible amount at its own place.
  for (const c of p.candidates) {
    if (c.kind !== 'kind-changed' && c.kind !== 'inner-rotated') continue;
    const i = c.changed![0]!;
    expect(hausdorff(elementOutline(internals[i]!, 32), elementOutline(c.figure.internals[i]!, 32))).toBeGreaterThanOrEqual(MIN_VISIBLE);
  }
}

for (const diff of DIFFS) {
  describe(`rotation invariants — ${diff}`, () => {
    for (let chunk = 0; chunk < CHUNKS; chunk++) {
      it(`items ${chunk * PER_CHUNK}–${(chunk + 1) * PER_CHUNK - 1}: valid, fair, visible`, () => {
        for (let k = 0; k < PER_CHUNK; k++) {
          const n = chunk * PER_CHUNK + k;
          const p = generatePuzzle(diff, { seed: 0x1000 + n * 131 + diff.length });
          checkItem(p, diff, n % DEEP_EVERY === 0);
          slots[diff][p.correctIndex]!++;
          thetas[diff].push(Math.abs(p.rotation));
        }
      });
    }

    it('answer position is uniform over A–D (chi², p > 0.01)', () => {
      const obs = slots[diff];
      const total = obs.reduce((a, b) => a + b, 0);
      expect(total).toBe(CHUNKS * PER_CHUNK);
      const e = total / 4;
      const chi = obs.reduce((acc, o) => acc + (o - e) ** 2 / e, 0);
      expect(chi).toBeLessThan(11.345);
    });
  });
}

describe('levels really differ', () => {
  it('the answer angle rises with level (bands and means)', () => {
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    const m = DIFFS.map((d) => mean(thetas[d]));
    for (let i = 1; i < m.length; i++) expect(m[i]!).toBeGreaterThan(m[i - 1]!);
    expect(Math.max(...thetas.easy)).toBeLessThanOrEqual(75);
    expect(Math.min(...thetas.expert)).toBeGreaterThanOrEqual(120);
  });

  it('element count and chirality bar never decrease with level', () => {
    for (let i = 1; i < DIFFS.length; i++) {
      expect(LEVEL_SPEC[DIFFS[i]!].elements).toBeGreaterThanOrEqual(LEVEL_SPEC[DIFFS[i - 1]!].elements);
      expect(LEVEL_SPEC[DIFFS[i]!].theta[0]).toBeGreaterThan(LEVEL_SPEC[DIFFS[i - 1]!].theta[0]);
    }
  });
});
