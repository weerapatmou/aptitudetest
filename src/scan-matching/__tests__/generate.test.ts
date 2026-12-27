import { describe, expect, it } from 'vitest';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import { LEVELS } from '../difficulty';
import { generateBoard, sessionSeeds } from '../generate';
import { shapePolygon } from '../shapes/geom';
import { checkBoard, lureDiffs } from '../verify';
import { LETTERS, type Board, type Level, type Pt, type ShapeSpec } from '../types';

const LEVEL_IDS: Level[] = ['easy', 'normal', 'hard'];

/**
 * An independent checker: ray-casting point-in-polygon at every pixel of a
 * 160×160 grid (not the generator's 192² scanline raster), from a JSON copy
 * of each tile's own shape.
 */
function naiveRaster(spec: ShapeSpec): Uint8Array {
  const pts: Pt[] = shapePolygon(JSON.parse(JSON.stringify(spec)) as ShapeSpec);
  const N = 160;
  const out = new Uint8Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = -1 + (2 * (i + 0.5)) / N;
      const y = -1 + (2 * (j + 0.5)) / N;
      let inside = false;
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
        const [xa, ya] = pts[a]!;
        const [xb, yb] = pts[b]!;
        if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
      }
      out[j * N + i] = inside ? 1 : 0;
    }
  return out;
}
const naiveDiff = (a: Uint8Array, b: Uint8Array) => a.reduce((s, v, k) => s + (v !== b[k] ? 1 : 0), 0);

function naiveProof(b: Board) {
  const r1 = b.g1.map((t) => naiveRaster(b.shapes[t.shape]!));
  const r2 = b.g2.map((t) => naiveRaster(b.shapes[t.shape]!));
  // Each number: the letters whose tile is pixel-identical.
  const found: string[] = [];
  r1.forEach((a, i) => {
    const same = r2.flatMap((c, j) => (naiveDiff(a, c) === 0 ? [LETTERS[j]!] : []));
    expect(same.length).toBeLessThanOrEqual(1);
    if (same.length) found.push(`${i + 1}${same[0]}`);
  });
  expect(found.sort()).toEqual(b.pairs.map((p) => `${p.num}${p.letter}`).sort());
  // No two tiles in a group are identical.
  for (const r of [r1, r2]) for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) expect(naiveDiff(r[i]!, r[j]!)).toBeGreaterThan(0);
  // Each lure's nearest tile in the other group is its twin (and not identical).
  for (const l of b.lures) {
    const [own, ownR, otherT, otherR] = l.group === 1 ? [b.g1, r1, b.g2, r2] : [b.g2, r2, b.g1, r1];
    const mine = ownR[own.findIndex((t) => t.shape === l.shape)]!;
    const d = otherT.map((t, k) => ({ s: t.shape, d: naiveDiff(mine, otherR[k]!) })).sort((p, q) => p.d - q.d);
    expect(d[0]!.s).toBe(l.twin);
    expect(d[0]!.d).toBeGreaterThan(0);
    expect(d[1]!.d).toBeGreaterThan(d[0]!.d);
  }
}

describe('Scan matching — boards', () => {
  for (const level of LEVEL_IDS) {
    it(`${level}: every board passes verify and an independent raster proof`, async () => {
      const n = seedCount(8);
      for (let k = 0; k < n; k++) {
        await sweepYield(k, 4);
        const b = generateBoard(1000 + k * 7717, level);
        expect(checkBoard(b)).toEqual([]);
        naiveProof(b);
      }
    });
  }

  it('is deterministic per seed, and different seeds give different boards', () => {
    const a = generateBoard(4242, 'normal');
    const b = generateBoard(4242, 'normal');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(JSON.stringify(generateBoard(4243, 'normal').shapes)).not.toBe(JSON.stringify(a.shapes));
  });

  it('25 tiles per group: 20 true pairs + 5 lures each; captions 1–25 and A–Y', () => {
    const b = generateBoard(77, 'hard');
    expect(b.g1.map((t) => t.label)).toEqual(Array.from({ length: 25 }, (_, i) => String(i + 1)));
    expect(b.g2.map((t) => t.label)).toEqual(LETTERS);
    expect(b.pairs).toHaveLength(20);
    expect(b.lures.filter((l) => l.group === 1)).toHaveLength(5);
    expect(b.lures.filter((l) => l.group === 2)).toHaveLength(5);
    expect(new Set(b.pairs.map((p) => p.num)).size).toBe(20);
    expect(new Set(b.pairs.map((p) => p.letter)).size).toBe(20);
  });

  it('levels differ: lure kinds, lure closeness, family siblings; Hard practice serves 2 boards', async () => {
    const n = seedCount(10);
    const median: Record<string, number> = {};
    for (const level of LEVEL_IDS) {
      const L = LEVELS[level];
      const diffs: number[] = [];
      for (let k = 0; k < n; k++) {
        await sweepYield(k, 4);
        const b = generateBoard(3000 + k * 31, level);
        for (const l of b.lures) expect(L.lureOps).toContain(l.op);
        diffs.push(...lureDiffs(b));
        // Families used twice among the 20 pairs.
        const fams = b.shapes.slice(0, 20).map((s) => s.fam);
        const doubles = fams.length - new Set(fams).size;
        expect(doubles).toBe(L.siblings / 2);
        // A lure's family always appears in the other group too (its twin), so "odd family out" finds nothing.
        for (const l of b.lures) {
          const other = l.group === 1 ? b.g2 : b.g1;
          expect(other.some((t) => b.shapes[t.shape]!.fam === b.shapes[l.shape]!.fam)).toBe(true);
        }
      }
      for (const d of diffs) {
        expect(d).toBeGreaterThanOrEqual(L.lureMin);
        expect(d).toBeLessThanOrEqual(L.lureMax);
      }
      diffs.sort((a, b) => a - b);
      median[level] = diffs[diffs.length >> 1]!;
    }
    // Hard lures are far subtler than Easy / Normal ones.
    expect(median.hard! * 2.5).toBeLessThan(median.easy!);
    expect(median.hard! * 2.5).toBeLessThan(median.normal!);
    expect(sessionSeeds(5, 'hard')).toHaveLength(2);
    expect(new Set(sessionSeeds(5, 'hard')).size).toBe(2);
    expect(sessionSeeds(5, 'normal')).toEqual([5]);
  });

  it('answers sit anywhere: pair letters and lure tiles are spread over all 25 places', async () => {
    const n = seedCount(60);
    const letterHits = Array(25).fill(0);
    const lureSlots = Array(25).fill(0);
    for (let k = 0; k < n; k++) {
      await sweepYield(k, 10);
      const b = generateBoard(9000 + k, 'normal');
      for (const p of b.pairs) letterHits[LETTERS.indexOf(p.letter)]++;
      for (const l of b.lures) {
        const g = l.group === 1 ? b.g1 : b.g2;
        lureSlots[g.findIndex((t) => t.shape === l.shape)]++;
      }
    }
    // Each letter is a pair partner 20/25 of the time; each place holds a lure 10/50 of the time.
    const tol = scaledTolerance(0.12, 60, n);
    for (const h of letterHits) expect(Math.abs(h / n - 0.8)).toBeLessThan(tol * 2.2);
    for (const h of lureSlots) expect(Math.abs(h / n - 0.4)).toBeLessThan(tol * 3);
  });

  it('no simple shortcut: same-family matching finds well under 20, and notches / cut corners do not mark lures', async () => {
    const n = seedCount(16);
    for (const level of ['normal', 'hard'] as const) {
      let score = 0;
      for (let k = 0; k < n; k++) {
        await sweepYield(k, 4);
        const b = generateBoard(5000 + k * 13, level);
        const used = new Set<string>();
        for (const t of b.g1) {
          const f = b.shapes[t.shape]!.fam;
          const c = b.g2.filter((u) => b.shapes[u.shape]!.fam === f);
          if (c.length !== 1 || used.has(c[0]!.label)) continue;
          used.add(c[0]!.label);
          score += b.pairs.some((p) => String(p.num) === t.label && p.letter === c[0]!.label) ? 1 : -1;
        }
      }
      expect(score / n).toBeLessThan(12);
    }
    for (const [level, feature] of [
      ['hard', 'notch'],
      ['easy', 'cut'],
    ] as const) {
      let lureWith = 0;
      let lures = 0;
      let pairWith = 0;
      let pairs = 0;
      for (let k = 0; k < n * 2; k++) {
        await sweepYield(k, 4);
        const b = generateBoard(7000 + k * 17, level);
        const lureSet = new Set(b.lures.map((l) => l.shape));
        b.shapes.forEach((s, i) => {
          if (lureSet.has(i)) {
            lures++;
            if (s[feature]) lureWith++;
          } else {
            pairs++;
            if (s[feature]) pairWith++;
          }
        });
      }
      // A tile with the feature is a lure at most a little more often than any tile is.
      const pLureGivenFeature = lureWith / (lureWith + pairWith);
      expect(pLureGivenFeature).toBeLessThan(lures / (lures + pairs) + 0.2);
    }
  });
});
