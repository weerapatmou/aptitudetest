import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession } from '../generate';
import { isPureRotationOf, polyRenderSignature, bestAlignmentRotation } from '../generate/equivalence';
import { isSimplePolygon } from '../generate/distractors';
import { displayedCloud } from '../generate/viewBox';
import { areaCentroid, areaMismatch } from '../generate/overlap';
import {
  FRS_LEVEL_SPEC,
  MIN_VISIBLE_UNITS,
  MIRROR_MIN_AREA_MISMATCH,
  MIRROR_MIN_HAUSDORFF,
} from '../generate/difficulty';
import { hausdorff, rotationInvariantDistance } from '../../rotation-puzzle/generate/symmetry';
import {
  angleDistance,
  bboxDiagonal,
  centroid,
  polygonArea,
  polygonBounds,
  samplePolygon,
} from '../../rotation-puzzle/generate/geometry';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import type { Choice, Difficulty, OuterShape, Pt, Puzzle, Transform } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const IDENTITY: Transform = { rotate: 0, flipX: false };
const DIFFS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
/** 30 items per level by default (SEEDS_SCALE=10 → 300). */
const CHUNKS = seedCount(2);
const PER_CHUNK = 15;

function center(cloud: Pt[]): Pt[] {
  const c = centroid(cloud);
  return cloud.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
}

/** Worst-case gap between an option's outline and the best-aligned question outline. */
function alignResidual(ref: OuterShape, option: Choice): number {
  const deg = bestAlignmentRotation(ref, option.shape, option.transform);
  const A = center(displayedCloud(option.shape, option.transform, 72));
  const G = center(displayedCloud(ref, { rotate: deg, flipX: false }, 72));
  return hausdorff(A, G);
}

type Poly = Extract<OuterShape, { vertices: Pt[] }>;
const verts = (s: OuterShape) => (s as Poly).vertices;

/** Outline as drawn, centred on its area centroid (flip applied, rotation irrelevant). */
function outline(s: OuterShape, flipX: boolean): Pt[] {
  const c = areaCentroid(verts(s));
  return samplePolygon(s, 120).map((p) => ({ x: flipX ? -(p.x - c.x) : p.x - c.x, y: p.y - c.y }));
}

const slots: Record<Difficulty, number[]> = { easy: [0, 0, 0, 0, 0], medium: [0, 0, 0, 0, 0], hard: [0, 0, 0, 0, 0], expert: [0, 0, 0, 0, 0] };
const thetas: Record<Difficulty, number[]> = { easy: [], medium: [], hard: [], expert: [] };

function checkItem(p: Puzzle, diff: Difficulty) {
  const spec = FRS_LEVEL_SPEC[diff];
  expect(p.difficulty).toBe(diff);
  expect(p.choices.length).toBe(5);
  expect(p.choices.filter((c) => c.isCorrect).length).toBe(1);
  const correct = p.choices[p.correctIndex]!;
  expect(correct.isCorrect).toBe(true);

  // Reference: a simple polygon outline.
  expect(p.reference.kind).not.toBe('asymmetricEllipse');
  expect(isSimplePolygon(verts(p.reference))).toBe(true);
  const diag = bboxDiagonal(polygonBounds(verts(p.reference)));

  // The mirror is clearly not a rotation: area mismatch and outline gap.
  const mirrored = verts(p.reference).map((q) => ({ x: -q.x, y: q.y }));
  expect(areaMismatch(verts(p.reference), mirrored)).toBeGreaterThanOrEqual(MIRROR_MIN_AREA_MISMATCH - 0.01);
  const refOut = outline(p.reference, false);
  expect(rotationInvariantDistance(refOut, outline(p.reference, true)).distance).toBeGreaterThanOrEqual(
    Math.max(MIN_VISIBLE_UNITS, MIRROR_MIN_HAUSDORFF * diag),
  );

  // Distractor mix follows the level spec.
  const wrong = p.choices.filter((c) => !c.isCorrect);
  const expectedMirrors = spec.distractors.filter((r) => r === 'mirror').length;
  expect(wrong.filter((c) => c.kind === 'mirror').length).toBe(expectedMirrors);
  expect(wrong.filter((c) => c.kind === 'mirror-moved').length).toBe(spec.distractors.filter((r) => r === 'mirror-moved').length);
  if (diff !== 'easy') {
    expect(wrong.map((c) => c.kind).sort()).toEqual([...spec.distractors].sort());
  } else {
    expect(new Set(wrong.filter((c) => c.kind !== 'mirror').map((c) => c.kind)).size).toBe(3);
  }

  // Changed outlines: same area as the reference (size is never the cue) and
  // visibly different from every rotation of it.
  const units = Math.max(MIN_VISIBLE_UNITS, spec.distortionVisible * diag);
  for (const c of wrong) {
    if (c.kind === 'mirror') continue;
    expect(polygonArea(verts(c.shape)) / polygonArea(verts(p.reference))).toBeCloseTo(1, 2);
    expect(rotationInvariantDistance(refOut, outline(c.shape, c.transform.flipX)).distance).toBeGreaterThanOrEqual(units);
    if (c.kind.startsWith('vertex') || c.kind === 'mirror-moved') expect(c.marker).toBeDefined();
  }

  // Angles: normalised, correct in its band, all five ≥ 30° apart.
  const angles = p.choices.map((c) => c.transform.rotate);
  for (const a of angles) {
    expect(a).toBeGreaterThan(-180);
    expect(a).toBeLessThanOrEqual(180);
  }
  expect(Math.abs(p.rotation)).toBeGreaterThanOrEqual(spec.theta[0] - 1e-9);
  expect(Math.abs(p.rotation)).toBeLessThanOrEqual(spec.theta[1] + 1e-9);
  for (let i = 0; i < 5; i++) {
    for (let j = i + 1; j < 5; j++) expect(angleDistance(angles[i]!, angles[j]!)).toBeGreaterThanOrEqual(spec.minSeparation - 1e-9);
  }

  // All five images differ on screen, none equals the reference.
  const refSig = polyRenderSignature(p.reference, IDENTITY);
  const sigs = p.choices.map((c) => polyRenderSignature(c.shape, c.transform));
  expect(new Set(sigs).size).toBe(5);
  for (const s of sigs) expect(s).not.toBe(refSig);
}

for (const diff of DIFFS) {
  describe(`finding-rotated invariants — ${diff}`, () => {
    for (let chunk = 0; chunk < CHUNKS; chunk++) {
      it(`items ${chunk * PER_CHUNK}–${(chunk + 1) * PER_CHUNK - 1}: valid, fair, visible`, () => {
        for (let k = 0; k < PER_CHUNK; k++) {
          const n = chunk * PER_CHUNK + k;
          const p = generatePuzzle(makeRng(0x2000 + n * 211 + diff.length), `t-${n}`, diff);
          checkItem(p, diff);
          slots[diff][p.correctIndex]!++;
          thetas[diff].push(Math.abs(p.rotation));
        }
      });
    }

    it('answer position is uniform over A–E (chi², p > 0.01)', () => {
      const obs = slots[diff];
      const total = obs.reduce((a, b) => a + b, 0);
      expect(total).toBe(CHUNKS * PER_CHUNK);
      const e = total / 5;
      const chi = obs.reduce((acc, o) => acc + (o - e) ** 2 / e, 0);
      expect(chi).toBeLessThan(13.277);
    });
  });
}

describe('levels really differ', () => {
  it('the answer angle rises with level, and so does the number of mirror traps', () => {
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    const m = DIFFS.map((d) => mean(thetas[d]));
    for (let i = 1; i < m.length; i++) expect(m[i]!).toBeGreaterThan(m[i - 1]!);
    const mirrors = DIFFS.map(
      (d) => FRS_LEVEL_SPEC[d].distractors.filter((r) => r === 'mirror' || r === 'mirror-moved').length,
    );
    for (let i = 1; i < mirrors.length; i++) expect(mirrors[i]!).toBeGreaterThanOrEqual(mirrors[i - 1]!);
    expect(mirrors[3]!).toBeGreaterThan(mirrors[0]!);
  });
});

describe('fairness: correct is a rotation, distractors are not', () => {
  for (const diff of DIFFS) {
    it(`${diff}: isPureRotationOf holds exactly for the correct option`, () => {
      for (let i = 0; i < 8; i++) {
        const p = generatePuzzle(makeRng(0xfa12 + i), `t-${i}`, diff);
        for (const c of p.choices) expect(isPureRotationOf(p.reference, c.shape, c.transform)).toBe(c.isCorrect);
      }
    });
  }
});

describe('reveal comparison overlay alignment', () => {
  it('correct option aligns to the question (tiny residual); every unflipped distractor diverges clearly', () => {
    for (const diff of DIFFS) {
      for (let i = 0; i < 6; i++) {
        const p = generatePuzzle(makeRng(0xc0117 + i), `t-${i}`, diff);
        expect(alignResidual(p.reference, p.choices[p.correctIndex]!)).toBeLessThan(5);
        for (const c of p.choices) {
          if (c.isCorrect) continue;
          expect(alignResidual(p.reference, c)).toBeGreaterThanOrEqual(8);
        }
      }
    }
  });
});

describe('determinism', () => {
  it('same seed yields identical sessions', () => {
    const s = { count: 6, difficulty: 'hard' as const };
    expect(generateSession(s, 4242)).toEqual(generateSession(s, 4242));
  });

  it('different seeds generally differ', () => {
    const s = { count: 4 };
    expect(generateSession(s, 1)).not.toEqual(generateSession(s, 2));
  });
});
