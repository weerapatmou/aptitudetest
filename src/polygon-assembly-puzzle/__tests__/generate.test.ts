import { describe, it, expect } from 'vitest';
import {
  DESIGNS,
  featureLeak,
  generatePuzzle,
  generateSession,
  OPTION_COUNT,
  signatureOf,
  versionScore,
} from '../generate';
import { LEVELS, MAX_STAGE_SIDE, RENDER } from '../difficulty';
import { pieceOk } from '../generate/board';
import { setDistinct } from '../generate/nearMiss';
import { canTile } from '../generate/tiling';
import { placePoly, polyClearance } from '../generate/layout';
import { cellKey, cornerAngles, outline, rotKey, symmetryCount, toScreen, cellsCentroid } from '../generate/lattice';
import type { AssemblyPuzzle, Difficulty } from '../types';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const N = seedCount(6);
const CHUNK = 3;
const cache = new Map<string, AssemblyPuzzle>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!cache.has(k)) cache.set(k, generatePuzzle(level, 1000 + s * 7919));
  return cache.get(k)!;
};

function sweep(name: string, check: (p: AssemblyPuzzle, level: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

const cellsOf = (p: AssemblyPuzzle, o: number) => p.options[o]!.pieces.map((x) => x.cells);

sweep('exactly one set tiles the target (exhaustive search)', (p) => {
  expect(p.options).toHaveLength(OPTION_COUNT);
  expect(p.options.filter((o) => o.isCorrect)).toHaveLength(1);
  expect(p.options[p.correctIndex]!.isCorrect).toBe(true);
  p.options.forEach((o, i) => {
    expect(canTile(p.target.cells, cellsOf(p, i))).toBe(o.isCorrect);
    // Even with flipping allowed, the answer still tiles (sanity), and the
    // correct cut really is a partition of the target.
  });
  const slotCells = p.slots.flat().map(cellKey).sort();
  expect(slotCells).toEqual(p.target.cells.map(cellKey).sort());
});

sweep('same piece count and total area in every set; no odd one out', (p) => {
  const counts = p.options.map((o) => o.pieces.length);
  const areas = p.options.map((o) => o.pieces.reduce((s, x) => s + x.cells.length, 0));
  expect(new Set(counts).size).toBe(1);
  expect(new Set(areas)).toEqual(new Set([p.target.cells.length]));
  const sets = p.options.map((_, i) => cellsOf(p, i));
  expect(featureLeak(sets, p.correctIndex)).toBeNull();
  // Every piece version that appears, appears in at least two sets (no set holds a unique piece).
  const freq = new Map<string, number>();
  for (const s of sets) for (const k of new Set(s.map(rotKey))) freq.set(k, (freq.get(k) ?? 0) + 1);
  for (const n of freq.values()) expect(n).toBeGreaterThanOrEqual(2);
  // Majority / minority vote over pieces does not single out the answer.
  const score = sets.map((s) => s.reduce((acc, piece) => acc + freq.get(rotKey(piece))!, 0));
  const v = score[p.correctIndex]!;
  const others = score.filter((_, i) => i !== p.correctIndex);
  expect(others.every((o) => o < v) || others.every((o) => o > v)).toBe(false);
  // Sets are all different.
  expect(new Set(sets.map((s) => s.map(rotKey).sort().join('|'))).size).toBe(OPTION_COUNT);
});

sweep('readable pieces: gates, distinct within a set, minimum px', (p, level) => {
  const spec = LEVELS[level];
  for (const o of p.options) {
    for (const x of o.pieces) expect(pieceOk(x.cells, spec)).toBe(true);
    expect(setDistinct(o.pieces.map((x) => x.cells))).toBe(true);
  }
  // One scale per item; the shortest edge (1 unit) is ≥ MIN_UNIT_PX on a phone card.
  const side = 2 * p.stageHalf;
  expect(side).toBeLessThanOrEqual(MAX_STAGE_SIDE + 1e-9);
  const unitPx = RENDER.PHONE_BOX_PX / (side * (1 + 2 * RENDER.PAD));
  expect(unitPx).toBeGreaterThanOrEqual(RENDER.MIN_UNIT_PX - 1e-9);
  // Corners are 60° or more by construction (no slivers).
  for (const o of p.options) for (const x of o.pieces) expect(Math.min(...cornerAngles(outline(x.cells)!))).toBeGreaterThanOrEqual(60);
});

sweep('scatter: inside the stage, pieces apart by the minimum gap, turns within the level band', (p, level) => {
  const spec = LEVELS[level];
  const side = 2 * p.stageHalf;
  const unitPx = RENDER.PHONE_BOX_PX / (side * (1 + 2 * RENDER.PAD));
  const gap = RENDER.MIN_GAP_PX / unitPx;
  for (const pt of p.target.outline) {
    expect(Math.abs(pt.x)).toBeLessThanOrEqual(p.stageHalf + 1e-9);
    expect(Math.abs(pt.y)).toBeLessThanOrEqual(p.stageHalf + 1e-9);
  }
  for (const o of p.options) {
    const polys = o.pieces.map((x) => placePoly(x.local, x.scatter));
    for (const poly of polys)
      for (const pt of poly) {
        expect(Math.abs(pt.x)).toBeLessThanOrEqual(p.stageHalf + 1e-9);
        expect(Math.abs(pt.y)).toBeLessThanOrEqual(p.stageHalf + 1e-9);
      }
    for (let i = 0; i < polys.length; i++)
      for (let j = i + 1; j < polys.length; j++) expect(polyClearance(polys[i]!, polys[j]!)).toBeGreaterThanOrEqual(gap - 1e-6);
    for (const x of o.pieces) {
      // Unchanged pieces fit at turn 0, so their shown turn is the turn to undo.
      if (x.fault === null && spec.scatterTurn < 180) expect(Math.abs(x.scatter.rot)).toBeLessThanOrEqual(spec.scatterTurn + 1e-9);
    }
  }
});

sweep('review: the answer closes up exactly; every wrong set shows its fault', (p) => {
  const off = (() => {
    const pts = outline(p.target.cells)!.map(toScreen);
    const xs = pts.map((q) => q.x), ys = pts.map((q) => q.y);
    return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
  })();
  p.options.forEach((o) => {
    if (o.isCorrect) {
      expect(o.faults).toEqual([]);
      expect(o.gaps).toEqual([]);
      expect(o.overflow).toEqual([]);
      o.pieces.forEach((x) => {
        expect(x.fault).toBeNull();
        // Flying to `fit` lands the piece exactly on its slot.
        const landed = placePoly(x.local, x.fit);
        const slot = outline(p.slots[x.slot]!)!.map(toScreen).map((q) => ({ x: q.x - off.x, y: q.y - off.y }));
        expect(landed).toHaveLength(slot.length);
        for (const q of slot) expect(landed.some((l) => Math.hypot(l.x - q.x, l.y - q.y) < 1e-6)).toBe(true);
        const c = cellsCentroid(p.slots[x.slot]!);
        expect(x.fit.x).toBeCloseTo(c.x - off.x, 9);
      });
    } else {
      expect(o.faults.length).toBeGreaterThan(0);
      expect(o.pieces.some((x) => x.fault !== null)).toBe(true);
      expect(o.gaps.length + o.overflow.length).toBeGreaterThan(0);
      expect(o.explanation.length).toBeGreaterThan(10);
    }
  });
});

sweep('target: asymmetric, irregular enough for the level, in size range', (p, level) => {
  const spec = LEVELS[level];
  expect(symmetryCount(p.target.cells)).toBe(0);
  expect(p.target.cells.length).toBeGreaterThanOrEqual(spec.targetCells[0]);
  expect(p.target.cells.length).toBeLessThanOrEqual(spec.targetCells[1]);
  const ang = cornerAngles(outline(p.target.cells)!);
  expect(ang.filter((a) => a > 180).length).toBeGreaterThanOrEqual(spec.targetReflex);
  expect(p.slots).toHaveLength(spec.pieces);
});

describe('design table', () => {
  it('every design: 4 distinct wrong vectors, each version in ≥ 2 sets, answer not a unique extreme', () => {
    expect(DESIGNS.length).toBeGreaterThan(5);
    for (const d of DESIGNS) {
      expect(new Set(d).size).toBe(4);
      const all = [0, ...d];
      for (let col = 0; col < 3; col++) {
        const ones = all.filter((v) => (v >> col) & 1).length;
        expect(ones).toBeGreaterThanOrEqual(2);
        expect(5 - ones).toBeGreaterThanOrEqual(2);
      }
      const s = all.map((v) => versionScore(all, v));
      const others = s.slice(1);
      expect(others.every((o) => o < s[0]!) || others.every((o) => o > s[0]!)).toBe(false);
    }
  });
});

describe('determinism and sessions', () => {
  it('the same seed replays the same item; sessions are reproducible', () => {
    expect(JSON.stringify(generatePuzzle('medium', 4242))).toBe(JSON.stringify(generatePuzzle('medium', 4242)));
    const a = generateSession({ count: 3, difficulty: 'mixed' }, 99);
    const b = generateSession({ count: 3, difficulty: 'mixed' }, 99);
    expect(a.map(signatureOf)).toEqual(b.map(signatureOf));
    expect(a.map((p) => p.correctIndex)).toEqual(b.map((p) => p.correctIndex));
  });
});

describe('answer position', () => {
  it('each of A–E holds the answer about 20% of the time', () => {
    const n = seedCount(50);
    const counts = [0, 0, 0, 0, 0];
    for (let s = 0; s < n; s++) counts[generatePuzzle(s % 2 ? 'easy' : 'medium', 50000 + s * 131).correctIndex]!++;
    const tol = scaledTolerance(0.13, 50, n);
    for (const c of counts) expect(Math.abs(c / n - 0.2)).toBeLessThanOrEqual(tol);
  });
});

describe('levels really differ', () => {
  const stats = (level: Difficulty) => {
    const items = Array.from({ length: N }, (_, s) => item(level, s));
    const alt = items.flatMap((p) => p.options.flatMap((o) => o.pieces.filter((x) => x.fault !== null && x.fault !== 'transfer')));
    return {
      pieces: items[0]!.slots.length,
      cells: items.reduce((s, p) => s + p.target.cells.length, 0) / items.length,
      reflex: items.reduce((s, p) => s + cornerAngles(outline(p.target.cells)!).filter((a) => a > 180).length, 0) / items.length,
      // A one-triangle change is subtler on a bigger piece.
      change: alt.reduce((s, x) => s + 1 / x.cells.length, 0) / Math.max(1, alt.length),
      edgeShare: alt.filter((x) => x.fault === 'edge').length / Math.max(1, alt.length),
      side: items.reduce((s, p) => s + p.stageHalf, 0) / items.length,
    };
  };
  it('more pieces, bigger and more irregular targets, subtler near-misses', () => {
    const s = LEVEL_IDS.map(stats);
    for (let i = 1; i < s.length; i++) {
      expect(s[i]!.pieces).toBe(s[i - 1]!.pieces + 1);
      expect(s[i]!.cells).toBeGreaterThan(s[i - 1]!.cells);
    }
    expect(s[3]!.reflex).toBeGreaterThan(s[0]!.reflex);
    expect(s[3]!.change).toBeLessThan(s[0]!.change);
    expect(s[3]!.edgeShare).toBeGreaterThanOrEqual(s[0]!.edgeShare);
    expect(LEVELS.easy.scatterTurn).toBeLessThan(LEVELS.medium.scatterTurn);
    expect(LEVELS.medium.scatterTurn).toBeLessThan(LEVELS.hard.scatterTurn);
  });
});
