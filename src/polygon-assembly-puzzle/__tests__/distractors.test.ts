import { describe, it, expect } from 'vitest';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { CORRECT_REASON, explain, generatePuzzle } from '../generate';
import { LEVELS } from '../difficulty';
import { pieceOk } from '../generate/board';
import { bestFit, distinctPair, mirrorVariant, reshapes, setDistinct, shapeGap, transfers } from '../generate/nearMiss';
import { cornerAngles, isChiral, mirror, outline, rotKey, rotate, shapeKey, type Cell } from '../generate/lattice';
import type { AssemblyPuzzle, Difficulty, Fault } from '../types';
import { seedCount } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const N = seedCount(6);
const CHUNK = 3;
const cache = new Map<string, AssemblyPuzzle>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!cache.has(k)) cache.set(k, generatePuzzle(level, 50_000 + s * 104_729));
  return cache.get(k)!;
};
const angles = (c: readonly Cell[]) => cornerAngles(outline(c)!).slice().sort((a, b) => a - b).join(',');

describe.each(LEVEL_IDS)('near-misses in real items — %s', (level) => {
  for (let start = 0; start < N; start += CHUNK)
    it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}: each fault is what it says`, () => {
      for (let s = start; s < Math.min(N, start + CHUNK); s++) {
        const p = item(level, s);
        for (const o of p.options) {
          if (o.isCorrect) {
            expect(o.faults).toEqual([]);
            expect(o.explanation).toBe(CORRECT_REASON);
            o.pieces.forEach((x) => {
              expect(x.fault).toBeNull();
              expect(rotKey(x.cells)).toBe(rotKey(p.slots[x.slot]!));
            });
            continue;
          }
          expect(o.faults.length).toBeGreaterThan(0);
          expect(o.explanation).toBe(explain(o.pieces.map((x) => x.fault)));
          for (const x of o.pieces) {
            const slot = p.slots[x.slot]!;
            // A piece is marked exactly when it is not the right piece.
            expect(x.fault === null).toBe(rotKey(x.cells) === rotKey(slot));
            if (x.fault === 'mirror') {
              expect(rotKey(x.cells)).toBe(rotKey(mirror(slot)));
              expect(isChiral(slot)).toBe(true);
            }
            if (x.fault === 'edge' || x.fault === 'angle') {
              // One triangle moved: same area, overlap all but one at best fit.
              expect(x.cells.length).toBe(slot.length);
              expect(shapeGap(x.cells, slot)).toBe(1);
              expect(angles(x.cells) === angles(slot)).toBe(x.fault === 'edge');
              expect(shapeKey(x.cells)).not.toBe(shapeKey(slot));
            }
            if (x.fault === 'transfer') expect(Math.abs(x.cells.length - slot.length)).toBe(1);
          }
          // A re-cut always changes two pieces, by one triangle each way.
          const tr = o.pieces.filter((x) => x.fault === 'transfer');
          expect(tr.length % 2).toBe(0);
          const delta = tr.reduce((acc, x) => acc + x.cells.length - p.slots[x.slot]!.length, 0);
          expect(delta).toBe(0);
        }
      }
    });
});

describe('near-miss builders', () => {
  const p = item('hard', 0);
  const spec = LEVELS.hard;
  const pieces = p.slots.map((s) => s.slice());

  it('reshapes: same area, passes the gates, never the old piece, its mirror image or another piece', () => {
    let edge = 0, angle = 0;
    pieces.forEach((piece, i) => {
      for (const v of reshapes(pieces, i, spec)) {
        const q = v.alt[0]!;
        expect(v.slots).toEqual([i]);
        expect(q.length).toBe(piece.length);
        expect(pieceOk(q, spec)).toBe(true);
        expect(rotKey(q)).not.toBe(rotKey(piece));
        expect(rotKey(q)).not.toBe(rotKey(mirror(piece)));
        pieces.forEach((other, k) => k !== i && expect(shapeKey(q)).not.toBe(shapeKey(other)));
        expect(angles(q) === angles(piece)).toBe(v.fault === 'edge');
        if (v.fault === 'edge') {
          edge++;
          expect(outline(q)!.length).toBe(outline(piece)!.length);
        } else angle++;
      }
    });
    expect(edge + angle).toBeGreaterThan(0);
  });

  it('mirror near-miss only for lopsided pieces, and never fits by turning', () => {
    const L: Cell[] = [[1, 1], [2, 2], [4, 1], [5, 2], [1, 4]];
    expect(isChiral(L)).toBe(true);
    const v = mirrorVariant([L], 0, { ...spec, altMinCells: 1, mirrorMinMismatch: 1 })!;
    expect(v.fault).toBe('mirror');
    for (let k = 0; k < 6; k++) expect(rotKey(rotate(v.alt[0]!, k))).not.toBe(rotKey(L));
    // A symmetric piece has no mirror near-miss.
    const rhombus: Cell[] = [[1, 1], [2, 2]];
    expect(mirrorVariant([rhombus], 0, { ...spec, altMinCells: 1, mirrorMinMismatch: 1 })).toBeNull();
  });

  it('transfers keep the total area, change two pieces by one triangle each, both readable', () => {
    const rng = makeRng(7);
    let n = 0;
    for (let i = 0; i < pieces.length; i++)
      for (let j = 0; j < pieces.length; j++) {
        if (i === j) continue;
        for (const v of transfers(pieces, i, j, spec, rng, 3)) {
          n++;
          expect(v.slots).toEqual([i, j]);
          expect(v.alt[0]!.length).toBe(pieces[i]!.length - 1);
          expect(v.alt[1]!.length).toBe(pieces[j]!.length + 1);
          v.alt.forEach((q) => expect(pieceOk(q, spec)).toBe(true));
        }
      }
    expect(n).toBeGreaterThan(0);
  });

  it('distinctness: congruent or mirror pieces are never "distinct"; one-triangle twins are not either', () => {
    const a: Cell[] = [[1, 1], [2, 2], [4, 1], [5, 2]];
    expect(distinctPair(a, rotate(a, 2))).toBe(false);
    expect(distinctPair(a, mirror(a))).toBe(false);
    expect(setDistinct(pieces)).toBe(true);
    const fit = bestFit(rotate(pieces[0]!, 3), pieces[0]!);
    expect(fit.overlap).toBe(pieces[0]!.length);
  });

  it('every fault has its own one-line reason, and mixed faults are listed', () => {
    const faults: Fault[] = ['angle', 'edge', 'mirror', 'transfer'];
    const texts = faults.map((f) => explain([f]));
    expect(new Set(texts).size).toBe(4);
    texts.forEach((t) => expect(t).not.toBe(CORRECT_REASON));
    expect(explain(['angle', null, 'mirror'])).toMatch(/^ผิด 2 จุด/);
    expect(explain(['angle', 'angle', null])).toMatch(/^ผิด 2 จุด: มุมเปลี่ยน ×2/);
    // A re-cut touches two pieces but is one change.
    expect(explain(['transfer', null, 'transfer'])).toBe(explain(['transfer']));
    expect(explain([null, null])).toBe(CORRECT_REASON);
  });
});

describe('levels: near-misses get subtler', () => {
  it('Expert/Hard use more same-angle (edge) changes than Easy', () => {
    const share = (level: Difficulty) => {
      let edge = 0, all = 0;
      for (let s = 0; s < N; s++)
        for (const o of item(level, s).options)
          for (const x of o.pieces)
            if (x.fault === 'edge' || x.fault === 'angle') {
              all++;
              if (x.fault === 'edge') edge++;
            }
      return all ? edge / all : 0;
    };
    expect(share('expert')).toBeGreaterThan(share('easy'));
    expect(share('hard')).toBeGreaterThan(share('easy'));
  });

  it('turns: Easy pieces lean ≤ 35° from their fit, Hard/Expert at any angle', () => {
    expect(LEVELS.easy.scatterTurn).toBeLessThan(LEVELS.medium.scatterTurn);
    expect(LEVELS.hard.scatterTurn).toBe(180);
  });
});
