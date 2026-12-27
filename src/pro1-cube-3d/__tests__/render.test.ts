import { describe, expect, it } from 'vitest';
import { I3 } from '@/net-folding/geom/vec';
import { BOX_HALF, CAM1, CAM2, cubeFaces, displayFaces, drawFaces, glyphSigmaMin, svgString, toneOf } from '../render';
import { ROTS, displayOf } from '../geom';
import { generateItem } from '../generate';
import { poseAt } from '../ReviewPanel';
import { PATHS } from '../geom';
import { MOBILE_CUBE_PX, DESKTOP_CUBE_PX, MIN_GLYPH_PX, MIN_STROKE_PX, GLYPH_MIN_STROKE } from '../layout';

const item = generateItem(123, 'normal', 0);

describe('3D Cube renderer', () => {
  it('uses a generic, non-isometric camera; view 2 is the same camera from the opposite corner', () => {
    const t = CAM1.T.map((x) => Math.abs(x));
    expect(new Set(t.map((x) => x.toFixed(2))).size).toBe(3);
    expect(Math.min(...t)).toBeGreaterThan(0.45);
    expect(CAM2.T.map((x, i) => x + CAM1.T[i]!)).toEqual([0, 0, 0]);
    // Right-handed frames.
    const r = CAM2.R;
    const u = CAM2.U;
    const cross = [u[1] * CAM2.T[2] - u[2] * CAM2.T[1], u[2] * CAM2.T[0] - u[0] * CAM2.T[2], u[0] * CAM2.T[1] - u[1] * CAM2.T[0]];
    cross.forEach((x, i) => expect(x).toBeCloseTo(r[i]!, 9));
  });

  it('view 1 shows right/top/front, view 2 shows left/bottom/back', () => {
    const faces = cubeFaces(item.cube, I3);
    expect(drawFaces(faces, CAM1).map((f) => f.key).sort()).toEqual(['f0', 'f2', 'f4']);
    expect(drawFaces(faces, CAM2).map((f) => f.key).sort()).toEqual(['f1', 'f3', 'f5']);
  });

  it('glyphs are never drawn mirrored, in any of the 24 poses or either camera', () => {
    for (let r = 0; r < 24; r++)
      for (const cam of [CAM1, CAM2])
        for (const f of drawFaces(cubeFaces(item.cube, ROTS[r]!), cam)) {
          const [a, b, c, d] = f.matrix;
          expect(a * d - b * c).toBeGreaterThan(0);
        }
  });

  it('three clearly different tones on every static view', () => {
    for (const cam of [CAM1, CAM2]) {
      const drawn = drawFaces(cubeFaces(item.cube, I3), cam);
      expect(new Set(drawn.map((f) => toneOf(f, drawn))).size).toBe(3);
    }
  });

  it('every cube fits one shared box (one scale for all cubes)', () => {
    for (let r = 0; r < 24; r++)
      for (const cam of [CAM1, CAM2])
        for (const f of drawFaces(cubeFaces(item.cube, ROTS[r]!), cam))
          for (const [x, y] of f.pts) expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThan(BOX_HALF);
  });

  it.each([
    ['390 px', MOBILE_CUBE_PX],
    ['desktop', DESKTOP_CUBE_PX],
  ])('glyphs are readable at %s (rendered px)', (_, cubePx) => {
    const pxPerUnit = cubePx / (2 * BOX_HALF);
    for (const cam of [CAM1, CAM2]) {
      const drawn = drawFaces(cubeFaces(item.cube, I3), cam);
      for (const f of drawn) {
        const s = glyphSigmaMin(f) * pxPerUnit; // px per glyph unit, worst direction
        expect(s * 10).toBeGreaterThanOrEqual(MIN_GLYPH_PX);
        expect(s * GLYPH_MIN_STROKE).toBeGreaterThanOrEqual(MIN_STROKE_PX);
      }
    }
    for (const o of item.options)
      for (const f of drawFaces(displayFaces(o.display), CAM1)) {
        const s = glyphSigmaMin(f) * pxPerUnit;
        expect(s * 10).toBeGreaterThanOrEqual(MIN_GLYPH_PX);
      }
  });

  it('an option is drawn exactly as the reference cube turned (same pixels as the full cube in that pose)', () => {
    for (let r = 0; r < 24; r++) {
      const a = drawFaces(displayFaces(displayOf(item.cube, r)), CAM1);
      const b = drawFaces(cubeFaces(item.cube, ROTS[r]!), CAM1);
      expect(a.map((f) => [f.glyph, f.matrix, f.pts])).toEqual(
        expect.arrayContaining(b.map((f) => [f.glyph, f.matrix, f.pts])),
      );
      expect(a).toHaveLength(b.length);
    }
  });

  it("the review animation ends exactly in the answer's pose", () => {
    for (let r = 0; r < 24; r++) {
      const m = poseAt(PATHS[r]!, PATHS[r]!.length);
      m.forEach((row, i) => row.forEach((x, j) => expect(x).toBeCloseTo(ROTS[r]![i]![j]!, 9)));
      // Halfway through a step is a true in-between pose (not a lattice rotation).
      if (PATHS[r]!.length) expect(poseAt(PATHS[r]!, 0.5).flat().some((x) => Math.abs(x - Math.round(x)) > 0.2)).toBe(true);
    }
  });

  it('svg export draws three faces with their glyphs', () => {
    const svg = svgString(drawFaces(displayFaces(displayOf(item.cube, item.answerRot)), CAM1), { size: 90 });
    expect(svg.match(/<polygon/g)).toHaveLength(3);
    expect(svg.match(/<path/g)).toHaveLength(3);
  });
});
