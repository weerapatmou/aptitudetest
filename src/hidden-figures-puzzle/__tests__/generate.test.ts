import { describe, expect, it } from 'vitest';
import { generateSession, signatureOf, legendSignature, balancedAnswers } from '../generate';
import { LEVELS } from '../difficulty';
import { segEnds, type P, type Seg } from '../generate/lattice';
import { Drawing } from '../generate/lattice';
import { findFits } from '../generate/verify';
import type { Difficulty, HiddenItem, HiddenSession, ShapeDef } from '../types';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

// Invariants of the Hidden Figures generator, checked with an oracle that
// does not use the engine: plain point geometry on the raw segment list.

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const SESSIONS = seedCount(10);
const PER_SESSION = 6;
const CHUNK = 5;

const cache = new Map<string, HiddenSession>();
const session = (d: Difficulty, s: number) => {
  const key = `${d}:${s}`;
  if (!cache.has(key)) cache.set(key, generateSession(1000 + s * 7919, PER_SESSION, d));
  return cache.get(key)!;
};
const allItems = (d: Difficulty) => {
  const out: { sess: HiddenSession; item: HiddenItem }[] = [];
  for (let s = 0; s < SESSIONS; s++) {
    const sess = session(d, s);
    for (const item of sess.items) out.push({ sess, item });
  }
  return out;
};

function sweep(name: string, check: (sess: HiddenSession, d: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (d) => {
    for (let start = 0; start < SESSIONS; start += CHUNK)
      it(`sessions ${start}–${Math.min(SESSIONS, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(SESSIONS, start + CHUNK); s++) check(session(d, s), d);
      });
  });
}

// ── Oracle ───────────────────────────────────────────────────────────────────

type Pt = readonly [number, number];
const ends = (segs: Seg[]) => segs.map((s) => segEnds(s) as [Pt, Pt]);
const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** Undrawn length of edge a→b: union of collinear drawn pieces, by projection. */
function undrawn(a: Pt, b: Pt, lines: [Pt, Pt][]): number {
  const L2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
  const iv: [number, number][] = [];
  for (const [p, q] of lines) {
    if (cross(a, b, p) !== 0 || cross(a, b, q) !== 0) continue;
    const tp = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / L2;
    const tq = ((q[0] - a[0]) * (b[0] - a[0]) + (q[1] - a[1]) * (b[1] - a[1])) / L2;
    const lo = Math.max(0, Math.min(tp, tq));
    const hi = Math.min(1, Math.max(tp, tq));
    if (hi > lo) iv.push([lo, hi]);
  }
  iv.sort((x, y) => x[0] - y[0]);
  let covered = 0;
  let end = 0;
  for (const [lo, hi] of iv) {
    if (hi <= end) continue;
    covered += hi - Math.max(lo, end);
    end = hi;
  }
  return (1 - covered) * Math.sqrt(L2);
}

/** Every integer translation in the figure box at which the shape's outline is fully drawn. */
function oracleFits(shape: ShapeDef, item: HiddenItem): { fits: P[]; minMissing: number } {
  const lines = ends(item.segments);
  const fits: P[] = [];
  let minMissing = Infinity;
  for (let ty = 0; ty <= item.size - shape.h; ty++) {
    for (let tx = 0; tx <= item.size - shape.w; tx++) {
      let miss = 0;
      for (let i = 0; i < shape.pts.length; i++) {
        const a = shape.pts[i]!;
        const b = shape.pts[(i + 1) % shape.pts.length]!;
        miss += undrawn([a[0] + tx, a[1] + ty], [b[0] + tx, b[1] + ty], lines);
      }
      if (miss < 1e-9) fits.push([tx, ty]);
      else minMissing = Math.min(minMissing, miss);
    }
  }
  return { fits, minMissing };
}

// ── Correctness ──────────────────────────────────────────────────────────────

sweep('exactly one legend shape fits, in exactly one place (independent oracle)', (sess) => {
  for (const item of sess.items) {
    sess.legend.forEach((shape, i) => {
      const { fits, minMissing } = oracleFits(shape, item);
      if (i === item.answerIndex) {
        expect(fits).toEqual([item.answerAt]);
      } else {
        expect(fits).toEqual([]);
        // Any wrong placement misses at least one whole lattice unit (≥ 13 px on a phone).
        expect(minMissing).toBeGreaterThanOrEqual(1 - 1e-9);
      }
    });
  }
});

sweep('the engine verifier agrees with the oracle', (sess) => {
  for (const item of sess.items) {
    const dr = new Drawing();
    for (const s of item.segments) dr.add(s);
    sess.legend.forEach((shape, i) => {
      expect(findFits(shape, dr)).toEqual(i === item.answerIndex ? [item.answerAt] : []);
    });
  }
});

sweep('readable drawing: lattice ends, 45° steps, no loose ends, no double lines', (sess) => {
  for (const item of sess.items) {
    const lines = ends(item.segments);
    const parities = new Set<number>();
    for (const s of item.segments) {
      expect(['H', 'V', 'D', 'A']).toContain(s.dir);
      expect(Number.isInteger(s.lo) && Number.isInteger(s.hi) && Number.isInteger(s.k)).toBe(true);
      expect(s.hi - s.lo).toBeGreaterThanOrEqual(1);
      if (s.dir === 'D' || s.dir === 'A') parities.add(((s.k % 2) + 2) % 2);
    }
    // One diagonal parity per figure: every crossing is a lattice point, so
    // distinct crossings are ≥ 1 unit apart and parallel lines ≥ 1 unit apart.
    expect(parities.size).toBeLessThanOrEqual(1);
    for (const [a, b] of lines) {
      for (const p of [a, b]) {
        expect(p[0]).toBeGreaterThanOrEqual(0);
        expect(p[1]).toBeGreaterThanOrEqual(0);
        expect(p[0]).toBeLessThanOrEqual(item.size);
        expect(p[1]).toBeLessThanOrEqual(item.size);
        // No loose end: every end lies on another, non-parallel line.
        const onOther = lines.some(
          ([c, d]) =>
            !(cross(a, b, c) === 0 && cross(a, b, d) === 0) && // not the same line
            cross(c, d, p) === 0 &&
            Math.min(c[0], d[0]) <= p[0] &&
            p[0] <= Math.max(c[0], d[0]) &&
            Math.min(c[1], d[1]) <= p[1] &&
            p[1] <= Math.max(c[1], d[1]),
        );
        expect(onOther).toBe(true);
      }
    }
    // Collinear pieces never touch or overlap (they would be one line).
    for (let i = 0; i < lines.length; i++) {
      for (let j = i + 1; j < lines.length; j++) {
        const [a, b] = lines[i]!;
        const [c, d] = lines[j]!;
        if (cross(a, b, c) !== 0 || cross(a, b, d) !== 0) continue;
        const s1 = item.segments[i]!;
        const s2 = item.segments[j]!;
        expect(s1.hi < s2.lo || s2.hi < s1.lo).toBe(true);
      }
    }
    // Every direction is present, so no shape is ruled out by "that slant isn't there".
    for (const d of ['H', 'V', 'D', 'A']) expect(item.segments.filter((s) => s.dir === d).length).toBeGreaterThanOrEqual(2);
  }
});

sweep('the answer is the legend shape translated, inside the frame', (sess) => {
  for (const item of sess.items) {
    const shape = sess.legend[item.answerIndex]!;
    const [tx, ty] = item.answerAt;
    expect(Number.isInteger(tx) && Number.isInteger(ty)).toBe(true);
    expect(tx).toBeGreaterThanOrEqual(0);
    expect(ty).toBeGreaterThanOrEqual(0);
    expect(tx + shape.w).toBeLessThanOrEqual(item.size);
    expect(ty + shape.h).toBeLessThanOrEqual(item.size);
    expect(item.near[item.answerIndex]!.coveredCount).toBe(shape.edges.length);
  }
});

sweep('near placements are honest: wrong shapes miss ≥ 1 edge, and "almost there" per level', (sess, d) => {
  const spec = LEVELS[d];
  for (const item of sess.items) {
    const lines = ends(item.segments);
    let almost = 0;
    sess.legend.forEach((shape, i) => {
      if (i === item.answerIndex) return;
      const near = item.near[i]!;
      const n = shape.edges.length;
      expect(near.coveredCount).toBeLessThan(n);
      // Recompute coverage of the shown placement independently.
      shape.pts.forEach((a, e) => {
        const b = shape.pts[(e + 1) % n]!;
        const miss = undrawn([a[0] + near.t[0], a[1] + near.t[1]], [b[0] + near.t[0], b[1] + near.t[1]], lines);
        expect(miss < 1e-9).toBe(near.covered[e]);
        if (!near.covered[e]) expect(miss).toBeGreaterThanOrEqual(1 - 1e-9);
      });
      if (near.coveredCount === n - 1) almost++;
    });
    expect(almost).toBe(item.stats.nearMisses);
    expect(almost).toBeGreaterThanOrEqual(spec.nearMisses);
    if (d === 'hard') expect(almost).toBe(4);
  }
});

sweep('camouflage follows the level spec', (sess, d) => {
  const spec = LEVELS[d];
  for (const item of sess.items) {
    const n = sess.legend[item.answerIndex]!.edges.length;
    expect(item.size).toBe(spec.size);
    expect(item.stats.continued).toBeGreaterThanOrEqual(Math.round(spec.continueFrac * n));
    expect(item.stats.crossings).toBeGreaterThanOrEqual(spec.crossings[0]);
    expect(item.stats.regions).toBeGreaterThanOrEqual(spec.regions[0]);
    // The total line count comes from a band independent of the target.
    expect(item.stats.lines).toBeGreaterThanOrEqual(spec.lines[0]);
    expect(item.stats.lines).toBeLessThanOrEqual(spec.lines[1]);
  }
});

// ── Levels and shortcuts ─────────────────────────────────────────────────────

describe('hidden-figures levels differ along the camouflage', () => {
  const mean = (d: Difficulty, f: (it: HiddenItem, sess: HiddenSession) => number) => {
    const all = allItems(d);
    return all.reduce((s, { item, sess }) => s + f(item, sess), 0) / all.length;
  };
  it('more lines, more continued edges and more "almost there" shapes as the level rises', () => {
    const lines = LEVEL_IDS.map((d) => mean(d, (it) => it.stats.lines));
    const cont = LEVEL_IDS.map((d) => mean(d, (it, s) => it.stats.continued / s.legend[it.answerIndex]!.edges.length));
    const near = LEVEL_IDS.map((d) => mean(d, (it) => it.stats.nearMisses));
    const sides = LEVEL_IDS.map((d) => mean(d, (it, s) => s.legend[it.answerIndex]!.edges.length));
    for (let i = 1; i < 3; i++) {
      expect(lines[i]!).toBeGreaterThan(lines[i - 1]! + 3);
      expect(cont[i]!).toBeGreaterThan(cont[i - 1]! + 0.15);
      expect(near[i]!).toBeGreaterThan(near[i - 1]! + 0.5);
      expect(sides[i]!).toBeGreaterThan(sides[i - 1]! + 0.5);
    }
  });
});

describe.each(LEVEL_IDS)('hidden-figures shortcuts — %s', (d) => {
  const all = () => allItems(d);

  it('each answer letter is used about 20% of the time', () => {
    const tally = [0, 0, 0, 0, 0];
    for (const { item } of all()) tally[item.answerIndex]!++;
    const n = all().length;
    const tol = scaledTolerance(0.08, 60, n);
    for (const c of tally) expect(Math.abs(c / n - 0.2)).toBeLessThan(tol);
  });

  it('counting lines does not reveal the answer', () => {
    // Guess the legend shape whose side count best matches the extra lines.
    let hits = 0;
    const items = all();
    const meanLines = items.reduce((s, { item }) => s + item.stats.lines, 0) / items.length;
    const meanSides = items.reduce((s, { item, sess }) => s + sess.legend[item.answerIndex]!.edges.length, 0) / items.length;
    for (const { item, sess } of items) {
      const est = item.stats.lines - meanLines + meanSides;
      let best = 0;
      sess.legend.forEach((s, i) => {
        if (Math.abs(s.edges.length - est) < Math.abs(sess.legend[best]!.edges.length - est)) best = i;
      });
      if (best === item.answerIndex) hits++;
    }
    expect(hits / items.length).toBeLessThan(0.2 + scaledTolerance(0.15, 60, items.length));
  });

  it('the mix of slants in the figure does not reveal the answer', () => {
    // Guess the legend shape whose direction profile best matches the figure's.
    let hits = 0;
    const items = all();
    const DIRS = ['H', 'V', 'D', 'A'] as const;
    for (const { item, sess } of items) {
      const fig = DIRS.map((dd) => item.segments.filter((s) => s.dir === dd).reduce((t, s) => t + s.hi - s.lo, 0));
      const cos = (v: number[]) => {
        const dot = v.reduce((t, x, i) => t + x * fig[i]!, 0);
        return dot / (Math.hypot(...v) * Math.hypot(...fig) || 1);
      };
      const scores = sess.legend.map((s) => cos(DIRS.map((dd) => s.edges.filter((e) => e.dir === dd).reduce((t, e) => t + e.hi - e.lo, 0))));
      if (scores.indexOf(Math.max(...scores)) === item.answerIndex) hits++;
    }
    expect(hits / items.length).toBeLessThan(0.2 + scaledTolerance(0.15, 60, items.length));
  });
});

// ── Session ──────────────────────────────────────────────────────────────────

describe('hidden-figures session', () => {
  it('is deterministic per seed', () => {
    for (const d of LEVEL_IDS) expect(JSON.stringify(generateSession(4242, 4, d))).toBe(JSON.stringify(generateSession(4242, 4, d)));
  });

  it('balanced answers: counts differ by at most one, never three in a row', () => {
    for (let s = 0; s < 40; s++) {
      const n = 5 + (s % 23);
      const a = balancedAnswers(makeRng(s), n);
      const counts = [0, 1, 2, 3, 4].map((k) => a.filter((x) => x === k).length);
      expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(1);
      for (let i = 2; i < a.length; i++) expect(a[i] === a[i - 1] && a[i] === a[i - 2]).toBe(false);
    }
  });

  it('the signature is the legend only, and matches the preview', () => {
    const sess = generateSession(99, 3, 'normal');
    const sig = signatureOf(sess);
    expect(sig).toBe(legendSignature(99, 'normal'));
    for (const s of sess.legend) expect(sig).toContain(s.id);
  });
});
