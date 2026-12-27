import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import {
  FACE_NORMALS,
  PATHS,
  ROTS,
  SLOTS,
  axesUsed,
  compose,
  consistentRotations,
  diagnose,
  dist,
  displayOf,
  faceOf,
  inverse,
  mirrorCube,
  mirrorDisplay,
  rotClass,
  rotIndex,
  sameDisplay,
  swapSlots,
  tangents,
  turnMatrix,
  turnSlot,
  type CubeLabels,
  type Slot,
} from '../geom';

function randomCube(seed: number): CubeLabels {
  const rng = makeRng(seed);
  const g = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
  return FACE_NORMALS.map((_, f) => ({ glyph: g[f]!, up: rng.pick(tangents(f)) }));
}

describe('rotation group', () => {
  it('has 24 distinct proper rotations, identity first, closed under composition', () => {
    expect(ROTS).toHaveLength(24);
    expect(new Set(ROTS.map((m) => m.flat().join())).size).toBe(24);
    expect(rotClass(0)).toBe('identity');
    for (let a = 0; a < 24; a++) {
      expect(compose(a, inverse(a))).toBe(0);
      for (let b = 0; b < 24; b += 5) expect(compose(a, b)).toBeGreaterThanOrEqual(0);
    }
  });

  it('classes and quarter-turn distances match the cube group', () => {
    const count: Record<string, number> = {};
    for (let r = 0; r < 24; r++) count[`${rotClass(r)}:${dist(r)}`] = (count[`${rotClass(r)}:${dist(r)}`] ?? 0) + 1;
    expect(count).toEqual({ 'identity:0': 1, 'quarter:1': 6, 'face180:2': 3, 'vertex120:2': 8, 'edge180:3': 6 });
    for (let r = 0; r < 24; r++) {
      if (rotClass(r) === 'quarter') expect(axesUsed(r)).toBe(1);
      if (rotClass(r) === 'vertex120' || rotClass(r) === 'edge180') expect(axesUsed(r)).toBe(2);
    }
  });

  it('every shortest path composes back to its rotation', () => {
    for (let r = 0; r < 24; r++) {
      let m = 0;
      for (const t of PATHS[r]!) m = compose(rotIndex(turnMatrix(t)), m);
      expect(m).toBe(r);
    }
  });
});

describe('displays and edits', () => {
  it('view 1 (identity) shows right, top, front', () => {
    const c = randomCube(1);
    const d = displayOf(c, 0);
    expect(d.map((x) => x.glyph)).toEqual([c[0]!.glyph, c[2]!.glyph, c[4]!.glyph]);
  });

  it('a labelled cube shows each display under exactly one rotation', () => {
    for (let s = 0; s < 20; s++) {
      const c = randomCube(s);
      for (let r = 0; r < 24; r++) expect(consistentRotations(c, displayOf(c, r))).toEqual([r]);
    }
  });

  it('turns invert, swaps and reflections are involutions', () => {
    const c = randomCube(7);
    for (let r = 0; r < 24; r++) {
      const d = displayOf(c, r);
      for (const s of SLOTS) {
        for (const k of [1, 2, 3]) expect(sameDisplay(turnSlot(turnSlot(d, s, k), s, -k), d)).toBe(true);
        expect(sameDisplay(mirrorDisplay(mirrorDisplay(d, s), s), d)).toBe(true);
      }
      for (const [a, b] of [
        [0, 1],
        [0, 2],
        [1, 2],
      ] as [Slot, Slot][])
        expect(sameDisplay(swapSlots(swapSlots(d, a, b), a, b), d)).toBe(true);
    }
  });

  it('the mirror cube never matches the reference, and every reflected display is the mirror cube', () => {
    for (let s = 0; s < 20; s++) {
      const c = randomCube(100 + s);
      const m = mirrorCube(c);
      for (let r = 0; r < 24; r++) {
        expect(consistentRotations(c, displayOf(m, r))).toEqual([]);
        for (const f of SLOTS) expect(consistentRotations(m, mirrorDisplay(displayOf(c, r), f))).toHaveLength(1);
        expect(diagnose(c, displayOf(m, r)).explanations.map((e) => e.kind)).toContain('mirror');
      }
    }
  });

  it("view 2's layout cannot be shown by any rotation (only the point reflection would do it)", () => {
    // View 2 shows −y below, −z on the left, −x on the right; in the options camera
    // that layout would put −x/−y/−z in the right/top/front slots.
    for (let r = 0; r < 24; r++) {
      const shown = SLOTS.map((s) => faceOf(ROTS[r]![0].map((_, i) => ROTS[r]![s]![i]!)));
      expect(shown).not.toEqual([1, 3, 5]);
    }
  });
});
