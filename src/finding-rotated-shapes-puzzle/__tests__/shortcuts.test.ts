import { describe, expect, it } from 'vitest';
import { generatePuzzle } from '../generate';
import { canonicalKey } from '../generate/shape';
import { sizeOf } from '../generate/fit';
import { LEVELS } from '../difficulty';
import { netScore, rowTally } from '../score';
import type { Difficulty, Puzzle } from '../types';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';

const LEVEL_IDS: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];
const N = seedCount(48);

async function sample(level: Difficulty, base: number): Promise<Puzzle[]> {
  const out: Puzzle[] = [];
  for (let s = 0; s < N; s++) {
    await sweepYield(s, 6);
    out.push(generatePuzzle(level, base + s * 7919));
  }
  return out;
}
const pools = new Map<Difficulty, Promise<Puzzle[]>>();
const pool = (level: Difficulty) => {
  if (!pools.has(level)) pools.set(level, sample(level, 31337 + LEVEL_IDS.indexOf(level) * 17));
  return pools.get(level)!;
};

/** Candidates grouped by exact outline (what a "spot the look-alikes" strategy would see). */
function groups(p: Puzzle): number[][] {
  const m = new Map<string, number[]>();
  p.candidates.forEach((c, i) => {
    const k = canonicalKey(c.base);
    m.set(k, [...(m.get(k) ?? []), i]);
  });
  return [...m.values()];
}

/** Mean net score of a marking strategy, as a fraction of the mean best score. */
function strategy(ps: Puzzle[], mark: (p: Puzzle) => boolean[]): number {
  let net = 0;
  let best = 0;
  for (const p of ps) {
    const t = rowTally(p, mark(p));
    net += netScore(t);
    best += t.matches;
  }
  return net / best;
}

describe.each(LEVEL_IDS)('no shortcut — %s', (level) => {
  it('each slot holds a match about equally often', async () => {
    const ps = await pool(level);
    const n = LEVELS[level].candidates;
    const counts = Array.from({ length: n }, () => 0);
    let total = 0;
    for (const p of ps)
      p.candidates.forEach((c, i) => {
        if (c.isMatch) {
          counts[i]!++;
          total++;
        }
      });
    const mean = total / n;
    // Binomial noise per slot ≈ √mean; allow 3.5σ.
    for (const c of counts) expect(Math.abs(c - mean)).toBeLessThanOrEqual(3.5 * Math.sqrt(mean) + 1);
  });

  it('the look-alike groups do not give the answer away', async () => {
    const ps = await pool(level);
    // Matches outnumber mirrors as often as the reverse.
    let more = 0;
    let fewer = 0;
    for (const p of ps) {
      const a = p.candidates.filter((c) => c.isMatch).length;
      const b = p.candidates.filter((c) => c.kind === 'mirror').length;
      if (a > b) more++;
      if (a < b) fewer++;
    }
    expect(Math.abs(more - fewer) / ps.length).toBeLessThanOrEqual(scaledTolerance(0.3, 48, ps.length));
    // Strategies that never look at the reference score near zero or below.
    const largest = strategy(ps, (p) => {
      const g = groups(p).sort((x, y) => y.length - x.length)[0]!;
      return p.candidates.map((_, i) => g.includes(i));
    });
    const repeated = strategy(ps, (p) => {
      const rep = groups(p).filter((g) => g.length >= 2).flat();
      return p.candidates.map((_, i) => rep.includes(i));
    });
    const all = strategy(ps, (p) => p.candidates.map(() => true));
    expect(largest).toBeLessThanOrEqual(0.3);
    expect(repeated).toBeLessThanOrEqual(0.1);
    expect(all).toBeLessThan(0);
  });

  it('turn size is no cue: matches and non-matches use the same band', async () => {
    const ps = await pool(level);
    const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
    const m = ps.flatMap((p) => p.candidates.filter((c) => c.isMatch).map((c) => Math.abs(c.turn)));
    const o = ps.flatMap((p) => p.candidates.filter((c) => !c.isMatch).map((c) => Math.abs(c.turn)));
    const [lo, hi] = LEVELS[level].turn;
    expect(Math.abs(mean(m) - mean(o))).toBeLessThanOrEqual(scaledTolerance(0.12, 48, ps.length) * (hi - lo));
    // "Mark the least-turned half" scores no better than chance.
    const least = strategy(ps, (p) => {
      const order = p.candidates.map((c, i) => [Math.abs(c.turn), i] as const).sort((x, y) => x[0] - y[0]);
      const pick = new Set(order.slice(0, Math.floor(order.length / 2)).map(([, i]) => i));
      return p.candidates.map((_, i) => pick.has(i));
    });
    expect(least).toBeLessThanOrEqual(0.1);
  });
});

describe('levels differ along the skill', () => {
  it('more to scan, more corners, subtler differences as the level rises', async () => {
    const stats = await Promise.all(
      LEVEL_IDS.map(async (l) => {
        const ps = await pool(l);
        const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / Math.max(1, xs.length);
        return {
          candidates: ps[0]!.candidates.length,
          corners: mean(ps.map((p) => p.reference.length)),
          mirror: mean(ps.map((p) => p.gaps.mirror)),
          distortion: mean(ps.flatMap((p) => p.gaps.distortions)),
          maxTurn: Math.max(...ps.flatMap((p) => p.candidates.map((c) => Math.abs(c.turn)))),
          size: mean(ps.map((p) => sizeOf(p.reference))),
        };
      }),
    );
    for (let i = 1; i < stats.length; i++) {
      expect(stats[i]!.candidates).toBeGreaterThanOrEqual(stats[i - 1]!.candidates);
      expect(stats[i]!.corners).toBeGreaterThanOrEqual(stats[i - 1]!.corners);
      expect(stats[i]!.distortion).toBeLessThanOrEqual(stats[i - 1]!.distortion);
      expect(stats[i]!.mirror).toBeLessThanOrEqual(stats[i - 1]!.mirror + 0.005);
      expect(stats[i]!.maxTurn).toBeGreaterThanOrEqual(stats[i - 1]!.maxTurn - 1);
    }
    expect(stats[3]!.candidates).toBeGreaterThan(stats[0]!.candidates);
    expect(stats[3]!.distortion).toBeLessThan(stats[0]!.distortion * 0.8);
    expect(stats[3]!.mirror).toBeLessThan(stats[0]!.mirror);
  });
});
