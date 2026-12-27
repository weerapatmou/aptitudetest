import { describe, it, expect } from 'vitest';
import { generateItem, generateSession, isAnswer, signatureOf } from '../generate';
import { canTile, tilings } from '../generate/tiling';
import { isAsymmetric } from '../generate/shape';
import {
  area,
  bbox,
  congruent,
  interiorAngle,
  isConvex,
  isSimple,
  minEdge,
  minInteriorAngle,
  vertexCentroid,
  visiblyApart,
} from '../generate/poly';
import { posePolygon } from '../generate/layout';
import { DESIGN_CELL_PX, GATE, LEVELS, MIN_FAULT_PX, examK } from '../difficulty';
import { LEVEL_IDS, type MatchItem } from '../model';
import type { Difficulty } from '../types';
import { scaledTolerance, seedCount } from '@/shared/testing/seeds';

const N = seedCount(12);
const CHUNK = 6;
const cache = new Map<string, MatchItem>();
const item = (level: Difficulty, s: number) => {
  const k = `${level}:${s}`;
  if (!cache.has(k)) cache.set(k, generateItem(level, (31337 + s * 104729) >>> 0));
  return cache.get(k)!;
};

function sweep(name: string, check: (p: MatchItem, level: Difficulty) => void) {
  describe.each(LEVEL_IDS)(`${name} — %s`, (level) => {
    for (let start = 0; start < N; start += CHUNK)
      it(`seeds ${start}–${Math.min(N, start + CHUNK) - 1}`, () => {
        for (let s = start; s < Math.min(N, start + CHUNK); s++) check(item(level, s), level);
      });
  });
}

const real = (p: MatchItem) => p.answer.map((i) => p.pool[i]!);

sweep('exactly one pair rebuilds the reference, in exactly one way', (p) => {
  const n = p.pool.length;
  let tiling = 0;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const ok = canTile(p.pool[i]!.poly, p.pool[j]!.poly, p.reference);
      if (ok) {
        tiling++;
        expect([i, j]).toEqual(p.answer);
      }
    }
  expect(tiling).toBe(1);
  const [A, B] = real(p);
  expect(tilings(A!.poly, B!.poly, p.reference)).toHaveLength(1);
  expect(p.pool.filter((x) => x.role !== 'near-miss').map((x) => p.pool.indexOf(x))).toEqual(p.answer);
});

sweep('real pieces are an exact split of the reference', (p) => {
  const [A, B] = real(p);
  expect(area(A!.poly) + area(B!.poly)).toBeCloseTo(area(p.reference), 9);
  // Real pieces sit exactly where they belong: every reference corner is a vertex of one of them.
  for (const c of p.reference) {
    const hit = [A!, B!].some((x) => x.poly.some((q) => q.x === c.x && q.y === c.y));
    expect(hit).toBe(true);
  }
});

sweep('reference: convex lattice polygon, no turn or flip symmetry, readable', (p, level) => {
  const R = p.reference;
  expect(isConvex(R)).toBe(true);
  for (const q of R) {
    expect(Number.isInteger(q.x) && Number.isInteger(q.y)).toBe(true);
  }
  expect(R.length).toBeGreaterThanOrEqual(LEVELS[level].corners[0]);
  expect(R.length).toBeLessThanOrEqual(LEVELS[level].corners[1]);
  expect(isAsymmetric(R)).toBe(true);
  expect(minEdge(R)).toBeGreaterThanOrEqual(GATE.refMinEdge);
  for (let i = 0; i < R.length; i++) {
    expect(interiorAngle(R, i)).toBeGreaterThanOrEqual(GATE.refMinAngle);
    expect(interiorAngle(R, i)).toBeLessThanOrEqual(GATE.refMaxAngle);
  }
});

sweep('cut: 2–4 lattice segments as the level says, bent, inside the shape', (p, level) => {
  const segs = p.cut.length - 1;
  expect(LEVELS[level].segments).toContain(segs);
  expect(segs).toBeGreaterThanOrEqual(2);
  expect(segs).toBeLessThanOrEqual(4);
  for (const q of p.cut) expect(Number.isInteger(q.x) && Number.isInteger(q.y)).toBe(true);
  for (let i = 0; i < segs; i++) {
    const a = p.cut[i]!;
    const b = p.cut[i + 1]!;
    expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThanOrEqual(GATE.minSegment);
  }
});

sweep('every piece is readable (simple, no slivers, min angle and edge in rendered px)', (p) => {
  const ppu = DESIGN_CELL_PX / p.cellSpan;
  for (const x of p.pool) {
    expect(isSimple(x.poly)).toBe(true);
    expect(minInteriorAngle(x.poly)).toBeGreaterThanOrEqual(GATE.pieceMinAngle - 1e-9);
    expect(minEdge(x.poly) * ppu).toBeGreaterThanOrEqual(8);
  }
});

sweep('every pool piece is visibly different from every other (turning allowed)', (p, level) => {
  const ppu = DESIGN_CELL_PX / p.cellSpan;
  expect(LEVELS[level].minVisible * ppu).toBeGreaterThanOrEqual(MIN_FAULT_PX);
  for (let i = 0; i < p.pool.length; i++)
    for (let j = i + 1; j < p.pool.length; j++) {
      expect(visiblyApart(p.pool[i]!.poly, p.pool[j]!.poly, LEVELS[level].minVisible)).toBe(true);
      expect(congruent(p.pool[i]!.poly, p.pool[j]!.poly)).toBe(false);
    }
});

sweep('one scale: the shared cell fits every turned piece and the reference', (p) => {
  expect(p.cellSpan).toBeLessThanOrEqual(GATE.maxCellSpan);
  for (const x of p.pool) {
    const b = bbox(posePolygon({ polygon: x.poly, displayRotation: x.rotation, displayCenter: x.center }));
    expect(b.maxX).toBeLessThanOrEqual(p.cellSpan / 2);
    expect(b.minX).toBeGreaterThanOrEqual(-p.cellSpan / 2);
    expect(b.maxY).toBeLessThanOrEqual(p.cellSpan / 2);
    expect(b.minY).toBeGreaterThanOrEqual(-p.cellSpan / 2);
  }
  // The reference is drawn at the same px per unit; its box is bounded the same way.
  const rb = bbox(p.reference);
  expect(Math.max(rb.w, rb.h) + 1.6).toBeLessThanOrEqual(GATE.maxCellSpan);
});

sweep('no shortcut: area, vertex count, turn band', (p, level) => {
  const refA = area(p.reference);
  // Some wrong pair adds up to within 4 % of the reference's area.
  let decoy = false;
  for (let i = 0; i < p.pool.length; i++)
    for (let j = i + 1; j < p.pool.length; j++) {
      if (isAnswer(p, [i, j])) continue;
      if (Math.abs(area(p.pool[i]!.poly) + area(p.pool[j]!.poly) - refA) <= GATE.areaDecoyShare * refA) decoy = true;
    }
  expect(decoy).toBe(true);
  // Each real piece shares its vertex count with at least one near-miss.
  for (const r of real(p)) {
    expect(p.pool.some((x) => x.role === 'near-miss' && x.poly.length === r!.poly.length)).toBe(true);
  }
  // Every piece is turned within the level's band.
  for (const x of p.pool) {
    expect(Math.abs(x.rotation)).toBeLessThanOrEqual(LEVELS[level].rotation[1]);
  }
});

sweep('near-misses: each is built from a real piece and says why it fails', (p) => {
  for (const x of p.pool) {
    if (x.role === 'near-miss') {
      expect(x.ops.length).toBeGreaterThanOrEqual(1);
      expect(x.ops.length).toBeLessThanOrEqual(2);
      expect(x.highlight.length).toBeGreaterThan(0);
      expect(x.reason).toMatch(/^เหมือนชิ้น \d แต่/);
    } else {
      expect(x.ops).toHaveLength(0);
      expect(x.reason).toMatch(/^ชิ้นจริง/);
    }
  }
  const sizes = p.families.map((f) => f.size).sort();
  expect(sizes.reduce((a, b) => a + b, 0)).toBe(p.pool.length);
});

describe('levels differ along the skill', () => {
  it('pool size, cut segments, turn band and closeness all rise', () => {
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const stat = LEVEL_IDS.map((level) => {
      const list = Array.from({ length: N }, (_, s) => item(level, s));
      return {
        pool: mean(list.map((p) => p.pool.length)),
        segs: mean(list.map((p) => p.cut.length - 1)),
        turn: mean(list.flatMap((p) => p.pool.map((x) => Math.abs(x.rotation)))),
        shift: mean(list.flatMap((p) => p.pool.flatMap((x) => x.ops.filter((o) => o.units > 0).map((o) => o.units)))),
      };
    });
    for (let i = 1; i < stat.length; i++) {
      expect(stat[i]!.pool).toBeGreaterThanOrEqual(stat[i - 1]!.pool);
      expect(stat[i]!.segs).toBeGreaterThanOrEqual(stat[i - 1]!.segs);
      expect(stat[i]!.shift).toBeLessThanOrEqual(stat[i - 1]!.shift + 1e-9);
    }
    expect(stat[3]!.segs).toBeGreaterThan(stat[0]!.segs);
    expect(stat[2]!.turn).toBeGreaterThan(stat[0]!.turn);
    expect(stat[3]!.shift).toBeLessThan(stat[0]!.shift);
    expect(examK('easy')).toBe(10);
    expect(examK('expert')).toBe(15);
  });

  it('mirror near-misses only from Hard up; size near-misses only below Hard', () => {
    for (const level of LEVEL_IDS) {
      const kinds = new Set(Array.from({ length: N }, (_, s) => item(level, s)).flatMap((p) => p.pool.flatMap((x) => x.ops.map((o) => o.kind))));
      const allowed = new Set(LEVELS[level].kinds);
      for (const k of kinds) expect(allowed.has(k)).toBe(true);
    }
  });
});

describe('fairness over many items', () => {
  const M = seedCount(40);
  it('answer positions are spread evenly over the pool slots', () => {
    for (const level of ['medium', 'hard'] as const) {
      const n = LEVELS[level].poolSize;
      const hits = new Array(n).fill(0);
      for (let s = 0; s < M; s++) {
        const p = generateItem(level, (900 + s * 7919) >>> 0);
        for (const a of p.answer) hits[a]++;
      }
      const expected = (2 * M) / n;
      const tol = scaledTolerance(0.55, 40, M);
      for (const h of hits) expect(Math.abs(h - expected) / expected).toBeLessThanOrEqual(tol);
    }
  });

  it('the real piece is the "middle" of its family only about a third of the time', () => {
    let three = 0;
    let star = 0;
    for (let s = 0; s < M; s++) {
      const p = generateItem('hard', (4242 + s * 7919) >>> 0);
      for (const f of p.families) {
        if (f.size !== 3) continue;
        three++;
        if (f.structure === 'star') star++;
      }
    }
    expect(Math.abs(star / three - 1 / 3)).toBeLessThanOrEqual(scaledTolerance(0.17, 80, three));
  });

  it('the real pair is not the one whose pieces are least turned', () => {
    let least = 0;
    for (let s = 0; s < M; s++) {
      const p = generateItem('hard', (777 + s * 7919) >>> 0);
      const turns = p.pool.map((x) => Math.abs(x.rotation));
      const sorted = turns.slice().sort((a, b) => a - b);
      const pairTurn = p.answer.map((i) => turns[i]!).sort((a, b) => a - b);
      if (pairTurn[0] === sorted[0] && pairTurn[1] === sorted[1]) least++;
    }
    // Pure chance is 1/15 for a pool of 6.
    expect(least / M).toBeLessThanOrEqual(0.25);
  });
});

describe('determinism and sessions', () => {
  it('a seed always replays the same item', () => {
    for (const level of LEVEL_IDS) {
      const a = generateItem(level, 123456);
      const b = generateItem(level, 123456);
      expect(JSON.stringify(a)).toEqual(JSON.stringify(b));
    }
  });

  it('a session has the requested count and stable signatures', () => {
    const s = generateSession({ count: 4, difficulty: 'medium' }, 99);
    expect(s).toHaveLength(4);
    expect(s.map(signatureOf)).toEqual(generateSession({ count: 4, difficulty: 'medium' }, 99).map(signatureOf));
    for (const p of s) expect(vertexCentroid(p.reference)).toBeTruthy();
  });

  it('isAnswer accepts either order and rejects partial picks', () => {
    const p = item('easy', 0);
    expect(isAnswer(p, [p.answer[1], p.answer[0]])).toBe(true);
    expect(isAnswer(p, [p.answer[0]])).toBe(false);
    expect(isAnswer(p, null)).toBe(false);
  });
});
