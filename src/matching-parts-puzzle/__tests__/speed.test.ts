import { describe, it, expect } from 'vitest';
import { generateItem } from '../generate';
import { LEVEL_IDS } from '../model';

// The setup screen previews a couple of items per candidate seed, and a
// session generates up to 50, so generation must stay quick at every level.
describe('generation speed', () => {
  it.each(LEVEL_IDS)('%s: 8 items in well under a second each', (level) => {
    const t0 = performance.now();
    for (let s = 0; s < 8; s++) generateItem(level, (5150 + s * 104729) >>> 0);
    expect((performance.now() - t0) / 8).toBeLessThan(400);
  });
});
