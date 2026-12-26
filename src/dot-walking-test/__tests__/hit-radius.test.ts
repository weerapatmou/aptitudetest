import { describe, expect, it } from 'vitest';
import { LAYOUT, MAX_CIRCLES, MIN_CIRCLES, clampCircleCount, generatePage, hitRadius, minCenterSpacing } from '../generate';
import { makeRng } from '../generate/rng';

describe('dot touch areas', () => {
  it('no two dots’ hit areas overlap, for every allowed count', () => {
    for (let n = MIN_CIRCLES; n <= MAX_CIRCLES; n++) {
      const hr = hitRadius(n);
      let minD = Infinity;
      for (let seed = 1; seed <= 300; seed++) {
        const page = generatePage(n, makeRng(seed * 7919 + n));
        for (const side of [page.left, page.right]) {
          if (side.length !== n) throw new Error(`n=${n}: got ${side.length}`);
          for (let i = 0; i < side.length; i++)
            for (let j = i + 1; j < side.length; j++)
              minD = Math.min(minD, Math.hypot(side[i]!.x - side[j]!.x, side[i]!.y - side[j]!.y));
        }
      }
      expect(minD, `n=${n}`).toBeGreaterThanOrEqual(2 * hr - 1e-9);
      expect(minD, `n=${n}`).toBeGreaterThanOrEqual(minCenterSpacing(n) - 1e-9);
    }
  });

  it('the hit area always covers the whole visible dot', () => {
    for (let n = MIN_CIRCLES; n <= MAX_CIRCLES; n++) expect(hitRadius(n)).toBeGreaterThan(LAYOUT.R);
  });

  it('counts are capped at 20 (old saves with 40 are clamped)', () => {
    expect(clampCircleCount(40)).toBe(20);
    expect(clampCircleCount(1)).toBe(3);
    expect(clampCircleCount(Number.NaN)).toBe(15);
    expect(generatePage(40, makeRng(1)).left).toHaveLength(20);
  });
});
