import { describe, expect, it } from 'vitest';
import { generateRefSheet, isRefTarget, REF_COUNT } from '../ref';

describe('D2 2-minute sheet', () => {
  it('has 800 letters with 0–2 marks above and below, reproducible', () => {
    const s = generateRefSheet(9);
    expect(s).toEqual(generateRefSheet(9));
    expect(s).toHaveLength(REF_COUNT);
    for (const c of s) {
      expect(c.top >= 0 && c.top <= 2).toBe(true);
      expect(c.bottom >= 0 && c.bottom <= 2).toBe(true);
    }
  });

  it('targets are the letters with exactly two marks, about a third', () => {
    expect(isRefTarget({ top: 2, bottom: 0 })).toBe(true);
    expect(isRefTarget({ top: 1, bottom: 1 })).toBe(true);
    expect(isRefTarget({ top: 2, bottom: 1 })).toBe(false);
    const share = generateRefSheet(10).filter(isRefTarget).length / REF_COUNT;
    expect(share).toBeGreaterThan(0.27);
    expect(share).toBeLessThan(0.4);
  });
});
