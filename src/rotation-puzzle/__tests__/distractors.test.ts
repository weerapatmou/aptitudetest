import { describe, it, expect } from 'vitest';
import { makeRng } from '../generate/rng';
import { LEVELS } from '../difficulty';
import { LEVEL_IDS } from '../model';
import { MARK_GAP, cellMoves, cellsReadable, markMoves, sampleFigure } from '../generate/figure';
import { chebyshev, features, isRotationOf, mirrorShape, rotationDiff, sameCell } from '../generate/poly';
import { seedCount } from '@/shared/testing/seeds';

// The one-change variants: each is a different figure (never the reference
// turned, never its mirror image), visibly different, and indistinguishable
// from the reference by any simple feature.

const N = seedCount(12);

describe.each(LEVEL_IDS)('variants — %s', (level) => {
  const spec = LEVELS[level];
  it('reference figures pass the gates', () => {
    const rng = makeRng(99 + level.length);
    for (let i = 0; i < N; i++) {
      const R = sampleFigure(spec, rng)!;
      expect(R).not.toBeNull();
      expect(cellsReadable(R.cells, spec)).toBe(true);
      expect(spec.cells).toContain(R.cells.length);
      expect(R.marks).toHaveLength(spec.marks);
      expect(new Set(R.marks.map((m) => m.kind)).size).toBe(spec.marks);
      for (const m of R.marks) expect(R.cells.some((c) => sameCell(c, m.cell))).toBe(true);
      for (let a = 0; a < R.marks.length; a++)
        for (let b = a + 1; b < R.marks.length; b++) expect(chebyshev(R.marks[a]!.cell, R.marks[b]!.cell)).toBeGreaterThanOrEqual(MARK_GAP);
    }
  });

  it('every variant changes exactly one thing, by the level’s distance, and keeps every simple feature', () => {
    const rng = makeRng(4242 + level.length);
    for (let i = 0; i < N; i++) {
      const R = sampleFigure(spec, rng)!;
      const f0 = features(R);
      for (const v of [...cellMoves(R, spec), ...markMoves(R, spec)]) {
        expect(features(v.shape)).toEqual(f0);
        expect(isRotationOf(R, v.shape)).toBe(false);
        expect(isRotationOf(mirrorShape(R), v.shape)).toBe(false);
        expect(rotationDiff(R, v.shape)).toBeGreaterThanOrEqual(1);
        const d = chebyshev(v.change.from, v.change.to);
        if (spec.change === 'bold') expect(d).toBeGreaterThanOrEqual(3);
        else expect(d === 1 || d === 2).toBe(true);
        if (v.change.type === 'cell') {
          expect(cellsReadable(v.shape.cells, spec)).toBe(true);
          // The region itself changed (not just turned with the landmarks shifted).
          expect(isRotationOf({ cells: R.cells, marks: [] }, { cells: v.shape.cells, marks: [] })).toBe(false);
          expect(isRotationOf(mirrorShape({ cells: R.cells, marks: [] }), { cells: v.shape.cells, marks: [] })).toBe(false);
          expect(v.shape.marks).toEqual(R.marks);
          const moved = v.shape.cells.filter((c, j) => !sameCell(c, R.cells[j]!));
          expect(moved).toHaveLength(1);
          expect(moved[0]).toEqual(v.change.to);
        } else {
          expect(v.shape.cells).toEqual(R.cells);
          const moved = v.shape.marks.filter((m, j) => !sameCell(m.cell, R.marks[j]!.cell));
          expect(moved).toHaveLength(1);
          expect(moved[0]!.kind).toBe(v.change.kind);
        }
      }
    }
  });
});
