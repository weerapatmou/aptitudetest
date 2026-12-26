import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';
import { consistentOptions, generateItem } from '../generate';
import { CUBE_NETS } from '../geom/fold';
import { showsOpposites, visibleGlyphs } from '../geom/view';
import { foldNet } from '../geom/fold';
import { itemLayout } from '../layout';
import type { Difficulty, NetItem } from '../types';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const N = seedCount(24);
const CHUNK = 8;

const cache = new Map<string, NetItem>();
function item(seed: number, d: Difficulty): NetItem {
  const k = `${seed}|${d}`;
  let it = cache.get(k);
  if (!it) {
    it = generateItem(seed * 7907 + 5, seed % 3, d);
    cache.set(k, it);
  }
  return it;
}

describe('net-folding generator', () => {
  for (const d of LEVEL_IDS) {
    for (let c = 0; c < N; c += CHUNK) {
      it(`${d}: exactly one option folds from the net (seeds ${c}–${Math.min(N, c + CHUNK) - 1})`, () => {
        for (let s = c; s < Math.min(N, c + CHUNK); s++) {
          const it = item(s, d);
          expect(it.options).toHaveLength(4);
          const ok = consistentOptions(it);
          expect(ok.filter(Boolean)).toHaveLength(1);
          expect(ok[it.correctIndex]).toBe(true);
          expect(it.errors[it.correctIndex]).toBeNull();
          it.errors.forEach((e, i) => i !== it.correctIndex && expect(e).not.toBeNull());

          if (it.direction === 'forward') {
            const folded = foldNet(it.net);
            // Each option in its own pose with its own face set: no majority vote over faces.
            const sets = it.options.map((o) => visibleGlyphs(o).join(','));
            expect(new Set(sets).size).toBe(4);
            it.options.forEach((o, i) => {
              const opp = showsOpposites(o, folded);
              if (d === 'easy' && it.errors[i]?.type === 'opposite') expect(opp).toBe(true);
              else expect(opp, `option ${i} shows opposite faces`).toBe(false);
            });
          }
          // Shared scale, readable glyphs.
          const lay = itemLayout(it);
          expect(lay.minGlyphPx, 'smallest glyph in px').toBeGreaterThanOrEqual(18);
        }
      });
    }
  }

  it('is deterministic per seed', () => {
    expect(JSON.stringify(generateItem(99, 2, 'hard'))).toBe(JSON.stringify(generateItem(99, 2, 'hard')));
  });

  it('places the answer uniformly over A–D', () => {
    const counts = [0, 0, 0, 0];
    let total = 0;
    for (const d of LEVEL_IDS) {
      for (let s = 0; s < N; s++) {
        counts[item(s, d).correctIndex]!++;
        total++;
      }
    }
    // extra draws to make the frequency check meaningful
    const extra = seedCount(120);
    for (let s = 0; s < extra; s++) {
      counts[generateItem(s * 104729 + 1, 0, 'easy').correctIndex]!++;
      total++;
    }
    const tol = scaledTolerance(0.07, 200, total);
    for (const c of counts) expect(Math.abs(c / total - 0.25)).toBeLessThan(tol);
  });

  it('levels differ: nets, solids, direction and distractor kinds', () => {
    const n = Math.max(N, 24);
    const family141 = new Set(CUBE_NETS.filter((x) => x.family === '1-4-1').map((x) => x.name));
    const stats = LEVEL_IDS.map((d) => {
      let non141 = 0;
      let nonCube = 0;
      let reverse = 0;
      const types = new Set<string>();
      for (let s = 0; s < n; s++) {
        const it = item(s, d);
        if (it.kind !== 'cube') nonCube++;
        if (it.direction === 'reverse') reverse++;
        if (it.direction === 'forward' && it.kind === 'cube' && !family141.has(it.net.shape)) non141++;
        it.errors.forEach((e) => e && types.add(e.type));
      }
      return { non141, nonCube, reverse, types };
    });
    const [e, nn, h] = stats as [(typeof stats)[0], (typeof stats)[0], (typeof stats)[0]];
    expect(e.non141).toBe(0);
    expect(nn.non141).toBeGreaterThan(0);
    expect(e.nonCube + nn.nonCube).toBe(0);
    expect(h.nonCube).toBeGreaterThan(0);
    expect(e.reverse + nn.reverse).toBe(0);
    expect(h.reverse).toBeGreaterThan(0);
    expect(e.types.has('opposite')).toBe(true);
    expect(nn.types.has('opposite') || h.types.has('opposite')).toBe(false);
    expect(e.types.has('mirror')).toBe(false);
    expect(nn.types.has('mirror')).toBe(true);
  });
});
