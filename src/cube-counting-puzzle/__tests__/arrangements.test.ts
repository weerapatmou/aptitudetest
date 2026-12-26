import { describe, it, expect } from 'vitest';
import { buildArrangement, DIFFICULTY_CONFIG, isReadable, isConnected } from '../generate/arrangements';
import { hiddenCubes } from '../generate/counting';
import { occupancySet, cellKey } from '../generate/iso';
import { allColumnTopsVisible, drawingSignature } from '../generate/visibility';
import { makeRng } from '../generate/rng';
import type { Difficulty } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];

type HMap = { cols: number; rows: number; height: number[][]; archetype?: string };

function footprintCols(a: HMap): number {
  let n = 0;
  for (let x = 0; x < a.cols; x++)
    for (let y = 0; y < a.rows; y++) if (a.height[x]![y]! > 0) n++;
  return n;
}

describe('arrangements — support validity', () => {
  for (const diff of DIFFS) {
    it(`${diff}: every cube above the floor rests on a cube below it`, () => {
      for (let i = 0; i < seedCount(100); i++) {
        const a = buildArrangement(diff, makeRng(0x5eed + i));
        const occ = occupancySet(a.cells);
        for (const c of a.cells) {
          if (c.z > 0) {
            expect(occ.has(cellKey(c.x, c.y, c.z - 1))).toBe(true);
          }
        }
      }
    });
  }
});

describe('arrangements — per-level spec (hidden-cube ladder, no exemptions)', () => {
  for (const diff of DIFFS) {
    const cfg = DIFFICULTY_CONFIG[diff];
    it(`${diff}: total, max height and hidden count stay in the tier's band`, () => {
      for (let i = 0; i < seedCount(150); i++) {
        const a = buildArrangement(diff, makeRng(0xc0de + i));
        expect(a.total).toBeGreaterThanOrEqual(cfg.totalMin);
        expect(a.total).toBeLessThanOrEqual(cfg.totalMax);
        expect(Math.max(...a.height.flat())).toBeLessThanOrEqual(cfg.hMax);
        expect(new Set(a.height.flat()).size).toBeGreaterThanOrEqual(cfg.minLevels);
        const hidden = hiddenCubes(a);
        expect(hidden).toBeGreaterThanOrEqual(cfg.hiddenMin);
        expect(hidden).toBeLessThanOrEqual(cfg.hiddenMax);
      }
    });
  }

  it('levels really differ: hidden cubes and totals climb easy → normal → hard', () => {
    const mean = (d: Difficulty, f: (a: ReturnType<typeof buildArrangement>) => number) => {
      let s = 0;
      for (let i = 0; i < 200; i++) s += f(buildArrangement(d, makeRng(0xabc + i)));
      return s / 200;
    };
    const hid = DIFFS.map((d) => mean(d, hiddenCubes));
    const tot = DIFFS.map((d) => mean(d, (a) => a.total));
    expect(hid[0]!).toBeLessThan(hid[1]!);
    expect(hid[1]!).toBeLessThan(hid[2]!);
    expect(tot[0]!).toBeLessThan(tot[1]!);
    expect(tot[1]!).toBeLessThan(tot[2]!);
  });

  it('each tier draws on several archetypes (variety)', () => {
    for (const diff of DIFFS) {
      const kinds = new Set<string>();
      for (let i = 0; i < 300; i++) kinds.add(buildArrangement(diff, makeRng(0x77 + i)).archetype);
      expect(kinds.size).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('arrangements — what you see determines the answer', () => {
  for (const diff of DIFFS) {
    it(`${diff}: every column top (or bare floor) shows in the drawing`, () => {
      for (let i = 0; i < seedCount(300); i++) {
        const a = buildArrangement(diff, makeRng(0x70b + i));
        expect(allColumnTopsVisible(a)).toBe(true);
      }
    });

    it(`${diff}: raising or lowering any single column changes the drawing`, () => {
      for (let i = 0; i < seedCount(60); i++) {
        const a = buildArrangement(diff, makeRng(0xd1a + i));
        const base = drawingSignature(a);
        for (let x = 0; x < a.cols; x++) {
          for (let y = 0; y < a.rows; y++) {
            for (const d of [-1, 1]) {
              const h = a.height[x]![y]! + d;
              if (h < 0) continue;
              const height = a.height.map((col) => col.slice());
              height[x]![y] = h;
              expect(drawingSignature({ cols: a.cols, rows: a.rows, height })).not.toBe(base);
            }
          }
        }
      }
    });
  }

  it('rejects the 3×3 step pyramid whose back corner column is invisible', () => {
    // Back corner (0,0) height 1 sits behind (1,1) height 2: its top projects
    // onto (1,1)'s cube one level up, so the cube there can never be seen.
    const height = [
      [1, 1, 1],
      [1, 2, 1],
      [1, 1, 1],
    ];
    expect(allColumnTopsVisible({ cols: 3, rows: 3, height })).toBe(false);
    const lowered = height.map((c) => c.slice());
    lowered[0]![0] = 0;
    expect(drawingSignature({ cols: 3, rows: 3, height: lowered })).toBe(
      drawingSignature({ cols: 3, rows: 3, height }),
    );
  });
});

describe('arrangements — readability (no ambiguous figures)', () => {
  for (const diff of DIFFS) {
    it(`${diff}: every generated stack is connected and readable`, () => {
      for (let i = 0; i < seedCount(100); i++) {
        const a = buildArrangement(diff, makeRng(0xf00d + i));
        expect(isConnected(a.cols, a.rows, a.height)).toBe(true);
        expect(isReadable(a.cols, a.rows, a.height)).toBe(true);
      }
    });
  }

  it('isReadable rejects an interior hole', () => {
    // ring of height-2 columns around an empty centre
    const height = [
      [2, 2, 2],
      [2, 0, 2],
      [2, 2, 2],
    ];
    expect(isReadable(3, 3, height)).toBe(false);
  });

  it('isReadable rejects a deep pit', () => {
    const height = [
      [3, 3, 3],
      [3, 1, 3],
      [3, 3, 3],
    ];
    expect(isReadable(3, 3, height)).toBe(false);
  });

  it('isReadable rejects an isolated spike', () => {
    const height = [
      [1, 1, 1],
      [1, 4, 1],
      [1, 1, 1],
    ];
    expect(isReadable(3, 3, height)).toBe(false);
  });

  it('isReadable accepts a clean staircase', () => {
    const height = [
      [1, 2, 3],
      [1, 2, 3],
      [1, 2, 3],
    ];
    expect(isReadable(3, 3, height)).toBe(true);
  });

  it('isReadable accepts a hollow frame (≥2-wide ring)', () => {
    // 4×4 frame, wall thickness 1, inner 2×2 hole to the floor
    const height = [
      [3, 3, 3, 3],
      [3, 0, 0, 3],
      [3, 0, 0, 3],
      [3, 3, 3, 3],
    ];
    expect(isReadable(4, 4, height)).toBe(true);
  });

  it('isReadable accepts a recessed well (≥2-wide sunken centre)', () => {
    const height = [
      [4, 4, 4, 4],
      [4, 1, 1, 4],
      [4, 1, 1, 4],
      [4, 4, 4, 4],
    ];
    expect(isReadable(4, 4, height)).toBe(true);
  });
});

describe('arrangements — complex archetypes appear on hard', () => {
  it('hard yields some figures with footprint gaps (L / U / trench / cross)', () => {
    let structural = 0;
    for (let i = 0; i < 200; i++) {
      const a = buildArrangement('hard', makeRng(0x900d + i));
      if (footprintCols(a) < a.cols * a.rows) structural++;
    }
    expect(structural).toBeGreaterThan(10);
  });
});

describe('arrangements — determinism', () => {
  it('same seed reproduces the same arrangement', () => {
    const a = buildArrangement('hard', makeRng(123));
    const b = buildArrangement('hard', makeRng(123));
    expect(b.total).toBe(a.total);
    expect(b.cells).toEqual(a.cells);
  });
});
