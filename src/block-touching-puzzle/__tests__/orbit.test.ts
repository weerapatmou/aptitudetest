import { describe, expect, it } from 'vitest';
import type { Difficulty } from '../types';
import { answerOf, generatePuzzle, targetsOf } from '../generate';
import { ORBIT_EL_MAX, ORBIT_EL_MIN, clampOrbit, contactRows, initialOrbit } from '../generate/orbit';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { seedCount } from '@/shared/testing/seeds';

const LEVELS: Difficulty[] = ['easy', 'normal', 'hard'];
const SEEDS = Array.from({ length: seedCount(8) }, (_, i) => 500 + i);

describe.each(LEVELS)('%s review contact list', (d) => {
  it('lists exactly the touching bricks, once each, and marks every bottom contact hidden', () => {
    for (const s of SEEDS) {
      const p = generatePuzzle(d, makeRng(s), 'r');
      for (const t of targetsOf(p)) {
        const rows = contactRows(p, t);
        expect(rows).toHaveLength(answerOf(t));
        expect(rows.map((r) => r.other.id).sort((a, b) => a - b)).toEqual(t.touching);
        for (const r of rows) {
          if (r.kind === 'below') {
            expect(r.hidden).toBe(true);
            expect(r.other.origin.z).toBe(t.origin.z - 1);
          }
          if (r.kind === 'above') expect(r.other.origin.z).toBe(t.origin.z + 1);
          if (r.kind === 'side') expect(r.other.origin.z).toBe(t.origin.z);
        }
      }
    }
  });
});

describe('orbit camera', () => {
  it('starts at the question camera and keeps the floor below', () => {
    const p = generatePuzzle('easy', makeRng(3), 'o');
    expect(initialOrbit(p)).toEqual(p.camera);
    expect(clampOrbit({ az: 1, el: -1 }).el).toBe(ORBIT_EL_MIN);
    expect(clampOrbit({ az: 1, el: 3 }).el).toBe(ORBIT_EL_MAX);
  });
});
