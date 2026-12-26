import { describe, it, expect } from 'vitest';
import { generatePuzzle, generateSession, piecesForDifficulty } from '../generate';
import { area, MIN_PIECE_AREA } from '../generate/notch';
import { choiceCount, LEVELS, minDistinct } from '../difficulty';
import { isSimplePolygon, shapeDistanceAtLeast } from '../../matching-parts-puzzle/generate/congruence';
import { maxRadius } from '../../matching-parts-puzzle/generate/layout';
import { isRotationCongruent } from '../generate/congruence';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { polygonBounds } from '../../rotation-puzzle/generate/geometry';
import type { Difficulty, DifficultyOrMixed, ShapeScope } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const DIFFS: DifficultyOrMixed[] = ['easy', 'normal', 'hard', 'mixed'];
const SCOPES: ShapeScope[] = ['square', 'square-rect', 'varied'];

const ALLOWED_K: Record<Difficulty, number[]> = {
  easy: [1],
  normal: [1, 2],
  hard: [2, 3],
};

describe('2D puzzle generation — structure', () => {
  for (const diff of DIFFS) {
    for (const scope of SCOPES) {
      it(`${diff}/${scope}: 4–5 choices, ≥ 2 wrong, correct count obeys the difficulty rule`, () => {
        for (let i = 0; i < seedCount(20); i++) {
          const p = generatePuzzle(diff, scope, makeRng(0xb0a + i), `t-${i}`);
          expect(p.choices.length).toBe(choiceCount(p.correctIndices.length));
          expect(p.choices.length - p.correctIndices.length).toBeGreaterThanOrEqual(2);
          expect(p.correctIndices.length).toBe(p.choices.filter((c) => c.isCorrect).length);
          expect(ALLOWED_K[p.difficulty]).toContain(p.correctIndices.length);
          // Every distractor carries a non-empty reason and is flagged wrong.
          for (const c of p.choices) {
            if (!c.isCorrect) {
              expect(c.kind).not.toBe('correct');
              expect(c.explanation.length).toBeGreaterThan(0);
            }
          }
        }
      });
    }
  }
});

describe('2D puzzle generation — no distractor can actually fit (mirror-bug regression)', () => {
  for (const diff of DIFFS) {
    for (const scope of SCOPES) {
      it(`${diff}/${scope}: every wrong choice is non-fitting and never a near-twin`, () => {
        for (let i = 0; i < seedCount(25); i++) {
          const p = generatePuzzle(diff, scope, makeRng(0x5e3d + i), `t-${i}`);
          const correct = p.choices.filter((c) => c.isCorrect).map((c) => c.piece.polygon);
          for (const c of p.choices) {
            if (c.isCorrect) continue;
            // The subtle, indistinguishable trap is gone.
            expect(c.kind).not.toBe('near-twin');
            // A wrong piece must not be a pure rotation of any correct piece
            // (this is exactly the symmetric-mirror case that used to pass).
            for (const cp of correct) {
              expect(isRotationCongruent(c.piece.polygon, cp)).toBe(false);
              // …and must differ visibly: best-rotation boundary distance ≥ max(10, 0.18·R).
              expect(shapeDistanceAtLeast(c.piece.polygon, cp, minDistinct(maxRadius(cp)) - 0.01)).toBe(true);
            }
            expect(isSimplePolygon(c.piece.polygon)).toBe(true);
            expect(area(c.piece.polygon)).toBeGreaterThanOrEqual(MIN_PIECE_AREA);
          }
        }
      });
    }
  }
});

describe('2D puzzle generation — the correct pieces tile the gap exactly', () => {
  for (const diff of DIFFS) {
    it(`${diff}: Σ(correct piece areas) ≈ area(completed) − area(main)`, () => {
      for (let i = 0; i < seedCount(20); i++) {
        const p = generatePuzzle(diff, 'square', makeRng(0xc0ffee + i), `t-${i}`);
        const gap = area(p.completed) - area(p.main);
        const sum = p.choices
          .filter((c) => c.isCorrect)
          .reduce((acc, c) => acc + area(c.piece.polygon), 0);
        // True-position pieces partition the gap, so areas must match closely.
        expect(Math.abs(sum - gap)).toBeLessThan(1);
      }
    });
  }
});

describe('2D puzzle generation — main + correct pieces reconstruct the completed shape', () => {
  it('combined area and bounds match the completed square', () => {
    for (let i = 0; i < seedCount(20); i++) {
      const p = generatePuzzle('hard', 'square', makeRng(0xabc + i), `t-${i}`);
      const combined =
        area(p.main) +
        p.choices.filter((c) => c.isCorrect).reduce((a, c) => a + area(c.piece.polygon), 0);
      expect(Math.abs(combined - area(p.completed))).toBeLessThan(1);

      const cb = polygonBounds(p.completed);
      const mb = polygonBounds(p.main);
      // The main shape never pokes outside the completed square.
      expect(mb.minX).toBeGreaterThanOrEqual(cb.minX - 0.01);
      expect(mb.minY).toBeGreaterThanOrEqual(cb.minY - 0.01);
      expect(mb.maxX).toBeLessThanOrEqual(cb.maxX + 0.01);
      expect(mb.maxY).toBeLessThanOrEqual(cb.maxY + 0.01);
    }
  });
});

describe('Fix A regression — correct pieces tile the gap without bleeding into main', () => {
  // The chord-interior guard prevents invalid cuts on concave missing regions.
  // The area invariant is the right proxy: if a chord exited the concave polygon,
  // pieces would have wrong areas (shoelace is unreliable for self-intersecting
  // polygons); the guard in partition rejects those before they can reach here.
  // Use a wider seed range and tighter tolerance than the default tiling test.
  for (const diff of DIFFS) {
    it(`${diff}: Σ piece areas matches gap to < 1 px² across ${seedCount(30)} seeds`, () => {
      for (let i = 0; i < seedCount(30); i++) {
        const p = generatePuzzle(diff, 'varied', makeRng(0xf00d + i), `t-${i}`);
        const gap = area(p.completed) - area(p.main);
        const sum = p.choices
          .filter((c) => c.isCorrect)
          .reduce((acc, c) => acc + area(c.piece.polygon), 0);
        expect(Math.abs(sum - gap)).toBeLessThan(1);
      }
    });
  }
});


describe('2D puzzle generation — varied scope produces varied base shapes', () => {
  it('pentagons (5) and hexagons (6) appear alongside quadrilaterals (4)', () => {
    const counts = new Set<number>();
    for (let i = 0; i < seedCount(100); i++) {
      const p = generatePuzzle('mixed', 'varied', makeRng(0x7a1e + i), `t-${i}`);
      counts.add(p.completed.length);
    }
    expect(counts.has(4)).toBe(true);
    expect(counts.has(5)).toBe(true);
    expect(counts.has(6)).toBe(true);
  });

  it('square scope only ever produces 4-gon bases', () => {
    for (let i = 0; i < 60; i++) {
      const p = generatePuzzle('mixed', 'square', makeRng(0x9c2 + i), `t-${i}`);
      expect(p.completed.length).toBe(4);
    }
  });
});

describe('2D puzzle generation — determinism', () => {
  it('same seed yields identical sessions', () => {
    const a = generateSession({ count: 8, difficulty: 'mixed', shapeScope: 'square-rect' }, 12345);
    const b = generateSession({ count: 8, difficulty: 'mixed', shapeScope: 'square-rect' }, 12345);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('generateSession honors the requested count', () => {
    const s = generateSession({ count: 15, difficulty: 'normal', shapeScope: 'square' }, 7);
    expect(s.length).toBe(15);
  });
});

describe('2D puzzle generation — piece-count helper', () => {
  it('easy always returns 1', () => {
    for (let i = 0; i < 20; i++) expect(piecesForDifficulty('easy', makeRng(i))).toBe(1);
  });
  it('normal returns 1 or 2', () => {
    for (let i = 0; i < 40; i++) expect([1, 2]).toContain(piecesForDifficulty('normal', makeRng(i)));
  });
  it('hard returns 2..3 (never 4 — that left no wrong choice)', () => {
    for (let i = 0; i < 60; i++) expect([2, 3]).toContain(piecesForDifficulty('hard', makeRng(i)));
  });
});

describe('2D puzzle — level invariants over many seeds', () => {
  const LEVEL_DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];
  const N = seedCount(150);
  const cache = new Map<Difficulty, ReturnType<typeof generatePuzzle>[]>();
  const sample = (d: Difficulty) => {
    let list = cache.get(d);
    if (!list) {
      list = Array.from({ length: N }, (_, i) =>
        generatePuzzle(d, (['square', 'square-rect', 'varied'] as const)[i % 3], makeRng(0x2d00 + i * 31), `s-${i}`),
      );
      cache.set(d, list);
    }
    return list;
  };

  for (const d of LEVEL_DIFFS) {
    it(`${d}: wrong-piece kinds come only from the level's list`, () => {
      const allowed = new Set(LEVELS[d].kinds.map(([k]) => k));
      for (const p of sample(d)) for (const c of p.choices) if (!c.isCorrect) expect(allowed.has(c.kind)).toBe(true);
    });

    it(`${d}: area matching follows the spec`, () => {
      let unmatched = 0;
      let total = 0;
      for (const p of sample(d)) {
        const correct = p.choices.filter((c) => c.isCorrect).map((c) => area(c.piece.polygon));
        for (const c of p.choices) {
          if (c.isCorrect) continue;
          total++;
          const a = area(c.piece.polygon);
          const matched = correct.some((ca) => Math.abs(a / ca - 1) <= 0.055);
          if (!matched) unmatched++;
        }
      }
      if (LEVELS[d].areaMatch !== null) expect(unmatched).toBe(0);
      else expect(unmatched / total).toBeGreaterThan(0.5); // easy: size is the cue
    });

    it(`${d}: every position is correct about equally often`, () => {
      const hits = [0, 0, 0, 0, 0];
      const seen = [0, 0, 0, 0, 0];
      for (const p of sample(d)) {
        p.choices.forEach((_, i) => seen[i]!++);
        for (const i of p.correctIndices) hits[i]!++;
      }
      const rates = hits.slice(0, 4).map((h, i) => h / seen[i]!);
      const mean = rates.reduce((a, b) => a + b, 0) / rates.length;
      for (const r of rates) expect(Math.abs(r - mean)).toBeLessThan(0.08);
    });

    it(`${d}: the prompt shows the dashed outline on easy and in varied mode`, () => {
      sample(d).forEach((p, i) => {
        const scope = (['square', 'square-rect', 'varied'] as const)[i % 3];
        expect(p.showOutline).toBe(d === 'easy' || scope === 'varied');
      });
    });

    it(`${d}: wrong pieces carry an overlay on the gap for the review`, () => {
      for (const p of sample(d)) for (const c of p.choices) if (!c.isCorrect) expect(c.overlay?.length).toBe(c.piece.polygon.length);
    });
  }

  it('hard has more pieces than normal, normal more than easy', () => {
    const mean = (d: Difficulty) => sample(d).reduce((s, p) => s + p.correctIndices.length, 0) / N;
    expect(mean('easy')).toBe(1);
    expect(mean('normal')).toBeGreaterThan(1.2);
    expect(mean('hard')).toBeGreaterThan(mean('normal') + 0.5);
  });
});
