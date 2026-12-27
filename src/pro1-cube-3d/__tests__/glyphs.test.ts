import { describe, expect, it } from 'vitest';
import { GLYPHS, glyphDiff } from '../glyphs';

// Diff = differing raster samples / union. A quarter turn of a glyph on a face
// must be obvious, and no glyph may pass for another one turned or flipped.
const MIN_TURN = 0.35;
const MIN_MIRROR = 0.25;
const MIN_PAIR = 0.3;

describe('3D Cube glyphs', () => {
  it('has enough glyphs for six different faces', () => {
    expect(GLYPHS.length).toBeGreaterThanOrEqual(6);
    expect(new Set(GLYPHS.map((g) => g.name)).size).toBe(GLYPHS.length);
  });

  it.each(GLYPHS.map((g, i) => [g.name, i] as const))('%s has no rotational symmetry', (_, i) => {
    for (const q of [1, 2, 3]) expect(glyphDiff(i, i, q, false)).toBeGreaterThan(MIN_TURN);
  });

  it.each(GLYPHS.map((g, i) => [g.name, i] as const))('%s has no mirror symmetry (any axis)', (_, i) => {
    for (const q of [0, 1, 2, 3]) expect(glyphDiff(i, i, q, true)).toBeGreaterThan(MIN_MIRROR);
  });

  it('no glyph looks like another one turned or flipped', () => {
    for (let i = 0; i < GLYPHS.length; i++)
      for (let j = i + 1; j < GLYPHS.length; j++)
        for (const f of [false, true])
          for (const q of [0, 1, 2, 3]) expect(glyphDiff(i, j, q, f), `${GLYPHS[i]!.name}/${GLYPHS[j]!.name}`).toBeGreaterThan(MIN_PAIR);
  });
});
