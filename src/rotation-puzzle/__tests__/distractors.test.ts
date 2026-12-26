import { describe, it, expect } from 'vitest';
import { buildDistractor, kindAlternatives, pickSwapPair, unitShapeDistance } from '../generate/distractors';
import type { Figure } from '../types';
import { ALL_INTERNAL_KINDS } from '../types';
import { makeRng } from '../generate/rng';
import { placeInternals, placeOptsFor } from '../generate/internals';
import { pickRotationOuter } from '../generate/outerPool';
import { KIND_FAMILY, elementOutline } from '../generate/primitives';
import { layoutValid } from '../generate/figureGeometry';
import { hausdorff } from '../generate/symmetry';

/** A valid expert-style figure (4 elements, ≥ 2 handed) from a seed. */
function sampleFigure(seed: number): Figure {
  const rng = makeRng(seed);
  for (;;) {
    const outer = pickRotationOuter(4, rng);
    if (!outer) continue;
    const internals = placeInternals(outer, placeOptsFor('expert'), rng);
    if (internals) return { outer, internals };
  }
}

describe('distractor builders', () => {
  it('mirror sets flipX and uses exactly the given (normalised) angle', () => {
    const fig = sampleFigure(1);
    const c = buildDistractor('mirror', { figure: fig, theta: 200, rng: makeRng(1) })!;
    expect(c.transform.flipX).toBe(true);
    expect(c.transform.rotate).toBeCloseTo(-160);
    expect(c.figure.internals).toEqual(fig.internals);
  });

  it('swap exchanges the centres of two different-looking elements and records them', () => {
    const fig = sampleFigure(2);
    const c = buildDistractor('swap', { figure: fig, theta: 45, rng: makeRng(2) })!;
    expect(c).not.toBeNull();
    const [i, j] = c.changed!;
    expect(fig.internals[i!]!.kind).not.toBe(fig.internals[j!]!.kind);
    expect(c.figure.internals[i!]!.center).toEqual(fig.internals[j!]!.center);
    expect(c.figure.internals[j!]!.center).toEqual(fig.internals[i!]!.center);
    expect(layoutValid(c.figure)).toBe(true);
  });

  it('mirror-swap is the mirror of the same swap (balanced 2×2 design)', () => {
    const fig = sampleFigure(3);
    const pair = pickSwapPair(fig, makeRng(3))!;
    const s = buildDistractor('swap', { figure: fig, theta: 40, rng: makeRng(3), swapPair: pair })!;
    const ms = buildDistractor('mirror-swap', { figure: fig, theta: 120, rng: makeRng(3), swapPair: pair })!;
    expect(ms.transform.flipX).toBe(true);
    expect(ms.figure.internals).toEqual(s.figure.internals);
    expect(ms.changed).toEqual(s.changed);
  });

  it('shift moves exactly one element, keeps the layout valid, and records it', () => {
    for (let seed = 4; seed < 14; seed++) {
      const fig = sampleFigure(seed);
      const c = buildDistractor('shift', { figure: fig, theta: 100, rng: makeRng(seed) });
      if (!c) continue;
      const moved = fig.internals.filter(
        (e, i) => Math.hypot(e.center.x - c.figure.internals[i]!.center.x, e.center.y - c.figure.internals[i]!.center.y) > 1,
      ).length;
      expect(moved).toBe(1);
      expect(layoutValid(c.figure)).toBe(true);
      expect(c.changed).toHaveLength(1);
    }
  });

  it('inner-rotated turns one element enough to see (≥ 12 units of outline change)', () => {
    for (let seed = 20; seed < 30; seed++) {
      const fig = sampleFigure(seed);
      const c = buildDistractor('inner-rotated', { figure: fig, theta: 0, rng: makeRng(seed), innerTurn: [90, 150] });
      if (!c) continue;
      const [i] = c.changed!;
      const before = elementOutline(fig.internals[i!]!, 32);
      const after = elementOutline(c.figure.internals[i!]!, 32);
      expect(hausdorff(before, after)).toBeGreaterThanOrEqual(11.5);
      const changed = fig.internals.filter((e, k) => e.rotation !== c.figure.internals[k]!.rotation).length;
      expect(changed).toBe(1);
    }
  });

  it('kind-changed swaps one element for a different family, clearly different in outline', () => {
    for (let seed = 40; seed < 50; seed++) {
      const fig = sampleFigure(seed);
      const c = buildDistractor('kind-changed', { figure: fig, theta: 0, rng: makeRng(seed) });
      if (!c) continue;
      const [i] = c.changed!;
      const a = fig.internals[i!]!;
      const b = c.figure.internals[i!]!;
      expect(KIND_FAMILY[a.kind]).not.toBe(KIND_FAMILY[b.kind]);
      expect(unitShapeDistance(a.kind, b.kind) * a.size).toBeGreaterThanOrEqual(11.5);
      expect(layoutValid(c.figure)).toBe(true);
    }
  });
});

describe('kind alternatives', () => {
  it('never offer a same-family kind (no circle ↔ hexagon, square ↔ diamond)', () => {
    for (const k of ALL_INTERNAL_KINDS) {
      for (const alt of kindAlternatives(k, [])) expect(KIND_FAMILY[alt]).not.toBe(KIND_FAMILY[k]);
    }
  });

  it('every offered alternative changes the outline by ≥ 12 units at element size 26', () => {
    let kindsWithAlternatives = 0;
    for (const k of ALL_INTERNAL_KINDS) {
      const alts = kindAlternatives(k, [], 26);
      if (alts.length) kindsWithAlternatives++;
      for (const alt of alts) expect(unitShapeDistance(k, alt) * 26).toBeGreaterThanOrEqual(12);
    }
    // Most kinds can be swapped; for the rest the builder picks another element.
    expect(kindsWithAlternatives).toBeGreaterThanOrEqual(10);
  });
});
