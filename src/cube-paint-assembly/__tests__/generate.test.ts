import { describe, expect, it } from 'vitest';
import { quatToMat } from '@/rotated-block-puzzle/generate/vec';
import { scaledTolerance, seedCount, sweepYield } from '@/shared/testing/seeds';
import { GATE_PX, K, MIN_AXIS_VIEW, SPECS, type Level } from '../difficulty';
import {
  FEATURES,
  axesOk,
  generateItem,
  generateSession,
  isNearMove,
  medoids,
  oddOneOut,
  uniqueValue,
  type PaintItem,
} from '../generate';
import {
  DIR_PERM,
  ROTS,
  blueCount,
  canonicalKeyP,
  cellKey,
  isAchiralP,
  mirrorP,
  paintCells,
  popcount,
  shapeOk,
  surfaceMask,
  type Cell,
  type PPiece,
} from '../paint';
import { completes, fitter } from '../verify';
import { painterMismatch, staticFaces, visibility, halfOf, UNIT } from '../render';

const LEVELS: Level[] = ['easy', 'normal', 'hard'];
const N = seedCount(16);
const CHUNK = 8;

const cache = new Map<Level, PaintItem[]>();
function sweep(level: Level): PaintItem[] {
  if (!cache.has(level)) cache.set(level, Array.from({ length: N }, (_, s) => generateItem(9000 + s * 131, level, s % K, s % 4 === 0)));
  return cache.get(level)!;
}

// ---- An independent, deliberately naive checker ---------------------------------
// Its own rotation list (signed permutation matrices, det +1), explicit
// direction vectors and an explicit surface test; no masks permutations,
// bit sets or hashing from the module.

const DIR6: Cell[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const NAIVE_ROTS: number[][][] = (() => {
  const out: number[][][] = [];
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  for (const p of perms)
    for (let s = 0; s < 8; s++) {
      const m = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let r = 0; r < 3; r++) m[r]![p[r]!] = s & (1 << r) ? -1 : 1;
      const det =
        m[0]![0]! * (m[1]![1]! * m[2]![2]! - m[1]![2]! * m[2]![1]!) -
        m[0]![1]! * (m[1]![0]! * m[2]![2]! - m[1]![2]! * m[2]![0]!) +
        m[0]![2]! * (m[1]![0]! * m[2]![1]! - m[1]![1]! * m[2]![0]!);
      if (det === 1) out.push(m);
    }
  return out;
})();
const mul = (m: number[][], v: readonly number[]) => [0, 1, 2].map((i) => m[i]![0]! * v[0]! + m[i]![1]! * v[1]! + m[i]![2]! * v[2]!);
const inside = (c: readonly number[]) => c.every((x) => x >= 0 && x <= 2);

/** Every placement (as a sorted cell list) whose paint agrees with the big cube's surface on every face. */
function naivePlacements(piece: PPiece): string[] {
  const out = new Set<string>();
  for (const m of NAIVE_ROTS) {
    const cells = piece.map((b) => mul(m, b.p));
    const lo = [0, 1, 2].map((k) => Math.min(...cells.map((c) => c[k]!)));
    for (let tx = -3; tx <= 3; tx++)
      for (let ty = -3; ty <= 3; ty++)
        for (let tz = -3; tz <= 3; tz++) {
          const placed = cells.map((c) => [c[0]! - lo[0]! + tx, c[1]! - lo[1]! + ty, c[2]! - lo[2]! + tz]);
          if (!placed.every(inside)) continue;
          let ok = true;
          piece.forEach((b, i) => {
            DIR6.forEach((d, k) => {
              const wd = mul(m, d);
              const n = [placed[i]![0]! + wd[0]!, placed[i]![1]! + wd[1]!, placed[i]![2]! + wd[2]!];
              const onSurface = !inside(n);
              const blue = !!(b.m & (1 << k));
              if (blue !== onSurface) ok = false;
            });
          });
          if (ok) out.add(placed.map((c) => c.join(',')).sort().join(' '));
        }
  }
  return [...out];
}
const ALL27 = (() => {
  const a: string[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) a.push(`${x},${y},${z}`);
  return a;
})();
function naiveCompletes(p1: PPiece, p2: PPiece, o: PPiece): boolean {
  const A = naivePlacements(p1).map((s) => new Set(s.split(' ')));
  const B = naivePlacements(p2).map((s) => new Set(s.split(' ')));
  const C = new Set(naivePlacements(o));
  for (const a of A)
    for (const b of B) {
      if ([...a].some((k) => b.has(k))) continue;
      const rest = ALL27.filter((k) => !a.has(k) && !b.has(k)).sort().join(' ');
      if (C.has(rest)) return true;
    }
  return false;
}

// ---- Model sanity -------------------------------------------------------------------

describe('painted cube model', () => {
  it('24 rotations; direction permutations agree with the matrices; 54 blue faces on the big cube', () => {
    expect(ROTS).toHaveLength(24);
    expect(NAIVE_ROTS).toHaveLength(24);
    DIR_PERM.forEach((perm, r) => perm.forEach((j, i) => expect(DIR6[j]).toEqual(mul(ROTS[r]!.map((x) => [...x]), DIR6[i]!).map((v) => v || 0))));
    let total = 0;
    for (const k of ALL27) total += popcount(surfaceMask(k.split(',').map(Number)));
    expect(total).toBe(54);
    expect(popcount(surfaceMask([0, 0, 0]))).toBe(3);
    expect(popcount(surfaceMask([1, 1, 1]))).toBe(0);
  });

  it('a near (one-step) move to a face-adjacent cell always changes the blue count; an edge-adjacent one can keep it', () => {
    for (const a of ALL27.map((k) => k.split(',').map(Number) as Cell))
      for (const d of DIR6) {
        const b = a.map((x, i) => x + d[i]!) as Cell;
        if (!inside(b)) continue;
        expect(Math.abs(popcount(surfaceMask(a)) - popcount(surfaceMask(b)))).toBe(1);
      }
    expect(isNearMove([0, 0, 1], [1, 0, 0])).toBe(true);
    expect(popcount(surfaceMask([0, 0, 1]))).toBe(popcount(surfaceMask([1, 0, 0])));
    expect(isNearMove([0, 0, 0], [1, 1, 1])).toBe(false);
  });
});

// ---- Items, per level ------------------------------------------------------------------

describe.each(LEVELS)('painted cube items — %s', (level) => {
  const spec = SPECS[level];

  it('the three parts partition the cube (7–11 cubes, piece rules) and carry the surface paint', () => {
    for (const it of sweep(level)) {
      const all = it.parts.flatMap((p) => p.map((b) => cellKey(b.p)));
      expect(new Set(all).size).toBe(27);
      for (const p of it.parts) {
        expect(p.length).toBeGreaterThanOrEqual(7);
        expect(p.length).toBeLessThanOrEqual(11);
        expect(shapeOk(p.map((b) => b.p))).toBe(true);
        for (const b of p) expect(b.m).toBe(surfaceMask(b.p));
      }
      expect(it.parts.reduce((s, p) => s + blueCount(p), 0)).toBe(54);
    }
  });

  for (let c0 = 0; c0 < N; c0 += CHUNK)
    it(`exactly one option completes the cube — naive brute force over 24 rotations × translations, all paint checked (items ${c0}–${Math.min(N, c0 + CHUNK) - 1})`, async () => {
      const list = sweep(level).slice(c0, c0 + CHUNK);
      for (let s = 0; s < list.length; s++) {
        await sweepYield(s, 2);
        const it = list[s]!;
        const fits = it.options.map((o) => naiveCompletes(it.parts[0], it.parts[1], o.piece));
        expect(fits.filter(Boolean)).toHaveLength(1);
        expect(fits[it.correctIndex]).toBe(true);
        it.options.forEach((o, i) => expect(!!completes(it.parts[0], it.parts[1], o.piece)).toBe(fits[i]));
      }
    });

  it('every wrong option is visibly wrong: with only the faces the drawings show clearly, it still fits no gap', () => {
    for (const it of sweep(level)) {
      const seen = fitter(it.parts[0], it.parts[1], it.p1.known, it.p2.known);
      it.options.forEach((o) => expect(seen(o.piece, o.drawing.known)).toBe(o.correct));
      // The known masks are what the drawing really shows.
      const k = visibility(staticFaces(it.parts[0], quatToMat(it.p1.q)), it.parts[0].length, GATE_PX).known;
      expect(k).toEqual(it.p1.known);
    }
  });

  it('four different painted pieces; exactly one fault each, of the level\'s kinds', () => {
    for (const it of sweep(level)) {
      const ans = it.parts[2];
      const keys = it.options.map((o) => canonicalKeyP(o.piece));
      expect(new Set(keys).size).toBe(K);
      expect(it.options.filter((o) => o.correct)).toHaveLength(1);
      expect(canonicalKeyP(it.options[it.correctIndex]!.piece)).toBe(canonicalKeyP(ans));
      const kinds = it.options.filter((o) => o.fault).map((o) => o.fault!.kind);
      for (const k of kinds) expect(spec.kinds).toContain(k);
      for (const r of spec.required) expect(kinds).toContain(r);
      for (const o of it.options) {
        expect(o.correct).toBe(o.fault === null);
        expect(shapeOk(o.piece.map((b) => b.p))).toBe(true);
        const f = o.fault;
        if (!f) continue;
        if (f.kind === 'mirror') {
          expect(isAchiralP(ans)).toBe(false);
          expect(canonicalKeyP(o.piece)).toBe(canonicalKeyP(mirrorP(ans)));
        }
        if (f.kind === 'copy') expect(canonicalKeyP(o.piece)).toBe(canonicalKeyP(it.parts[f.of - 1]!));
        if (f.kind === 'moved') {
          // The answer minus one cube plus one free cell of the big cube, painted for where it sits.
          const cells = ans.map((b) => b.p).filter((c) => cellKey(c) !== cellKey(f.from));
          expect(cells).toHaveLength(ans.length - 1);
          expect(it.parts[0].concat(it.parts[1]).some((b) => cellKey(b.p) === cellKey(f.to))).toBe(true);
          expect(canonicalKeyP(o.piece)).toBe(canonicalKeyP(paintCells([...cells, f.to])));
          expect(o.markCubes.length).toBeGreaterThan(0);
        }
        if (f.kind === 'flip') {
          // Same cells as the answer, one face's paint different.
          const flipped = ans.map((b) => ({ p: b.p, m: cellKey(b.p) === cellKey(f.at) ? b.m ^ (1 << f.dir) : b.m }));
          expect(canonicalKeyP(o.piece)).toBe(canonicalKeyP(flipped));
          expect(o.markFaces).toHaveLength(1);
          expect(o.markCubes).toHaveLength(0);
        }
        if (f.kind === 'paint') {
          // Right shape (paint ignored), wrong paint.
          const bare = (p: PPiece) => canonicalKeyP(p.map((b) => ({ p: b.p, m: 0 })));
          expect(bare(o.piece)).toBe(bare(ans));
          expect(o.markFaces.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it(`counts: at least ${spec.minSameCounts} wrong option(s) share the answer's cube AND blue-face counts${spec.nearMoveRequired ? '; a near move is always there' : ''}`, () => {
    for (const it of sweep(level)) {
      const a = it.options[it.correctIndex]!.piece;
      const same = it.options.filter((o) => !o.correct && o.piece.length === a.length && blueCount(o.piece) === blueCount(a)).length;
      expect(same).toBeGreaterThanOrEqual(spec.minSameCounts);
      if (spec.nearMoveRequired) expect(it.options.some((o) => o.fault?.kind === 'moved' && o.fault.near && isNearMove(o.fault.from, o.fault.to))).toBe(true);
    }
  });

  it('no shortcut: the answer is never the odd one out on cubes / blue faces / bounding box (never even unique at Normal/Hard); medoid only when marked', () => {
    for (const it of sweep(level)) {
      const pieces = it.options.map((o) => o.piece);
      for (const { f } of FEATURES) {
        expect(oddOneOut(pieces, it.correctIndex, f)).toBe(false);
        if (spec.noUniqueFeature) expect(uniqueValue(pieces, it.correctIndex, f)).toBe(false);
      }
      const med = medoids(pieces);
      expect(med).toHaveLength(1);
      expect(med[0] === it.correctIndex).toBe(it.centre);
    }
  });

  it('drawings: random non-lattice rotations (no edge-on face family), gate ≥ 25% of a face per cube, one shared scale, painter = z-buffer', () => {
    for (const it of sweep(level)) {
      const all: [PPiece, PaintItem['p1']][] = [[it.parts[0], it.p1], [it.parts[1], it.p2], ...it.options.map((o) => [o.piece, o.drawing] as [PPiece, PaintItem['p1']])];
      const qs = new Set<string>();
      for (const [piece, d] of all) {
        const m = quatToMat(d.q);
        expect(axesOk(d.q)).toBe(true);
        expect(Math.min(Math.abs(m[6]), Math.abs(m[7]), Math.abs(m[8]))).toBeGreaterThanOrEqual(MIN_AXIS_VIEW);
        const faces = staticFaces(piece, m);
        expect(Math.min(...visibility(faces, piece.length, GATE_PX).cubeBest)).toBeGreaterThanOrEqual(0.25);
        // Re-measured on a finer raster (small tolerance for pixel rounding).
        expect(Math.min(...visibility(faces, piece.length, 40).cubeBest)).toBeGreaterThanOrEqual(0.21);
        expect(halfOf(faces)).toBeLessThanOrEqual(it.half - 0.1 * UNIT);
        expect(painterMismatch(faces, 24)).toBeLessThan(0.003);
        if (level === 'easy') {
          // Near upright: the piece's up axis within 25° tilt + 34° camera elevation of screen-up.
          expect(Math.acos(Math.max(-1, Math.min(1, m[4])))).toBeLessThanOrEqual(((25 + 34) * Math.PI) / 180 + 1e-9);
        }
        qs.add(d.q.join(','));
      }
      expect(qs.size).toBe(6);
    }
  });

  it('seeded: the same seed gives the same item', () => {
    const a = generateItem(4242, level, 3, false);
    const b = generateItem(4242, level, 3, false);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(a.correctIndex).toBe(3);
  });
});

describe('painted cube — levels differ and sessions are balanced', () => {
  it('Normal and Hard turn pieces every way (some upside down); Easy keeps them near upright', () => {
    const tilt = (lv: Level) => sweep(lv).flatMap((it) => [it.p1, it.p2, ...it.options.map((o) => o.drawing)]).map((d) => Math.acos(Math.max(-1, Math.min(1, quatToMat(d.q)[4]))));
    expect(Math.max(...tilt('easy'))).toBeLessThan(Math.PI / 3);
    expect(tilt('normal').some((t) => t > Math.PI / 2)).toBe(true);
    expect(tilt('hard').some((t) => t > Math.PI / 2)).toBe(true);
  });

  it('answer letters balanced in a session and uniform over sessions; the "most typical option" strategy (and its opposite) stays near 1/4', async () => {
    const counts = [0, 0, 0, 0];
    let medoidHits = 0;
    let antiHits = 0;
    let items = 0;
    const S = seedCount(4);
    for (let s = 0; s < S; s++) {
      await sweepYield(s, 1);
      const list = generateSession(500 + s, 14, 'normal');
      const c = [0, 0, 0, 0];
      for (const it of list) {
        c[it.correctIndex]++;
        const med = medoids(it.options.map((o) => o.piece));
        if (med.includes(it.correctIndex)) medoidHits += 1 / med.length;
        else antiHits += 1 / (K - med.length);
        items++;
      }
      expect(Math.max(...c) - Math.min(...c)).toBeLessThanOrEqual(1);
      c.forEach((x, i) => (counts[i] += x));
      expect(new Set(list.map((it) => it.parts.map((p) => canonicalKeyP(p)).sort().join('|'))).size).toBe(14);
    }
    const total = counts.reduce((a, b) => a + b, 0);
    for (const x of counts) expect(Math.abs(x / total - 0.25)).toBeLessThan(scaledTolerance(0.06, 56, total));
    expect(Math.abs(medoidHits / items - 0.25)).toBeLessThan(scaledTolerance(0.07, 56, items));
    expect(Math.abs(antiHits / items - 0.25)).toBeLessThan(scaledTolerance(0.07, 56, items));
  });
});
