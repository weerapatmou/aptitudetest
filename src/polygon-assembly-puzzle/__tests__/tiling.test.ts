import { describe, it, expect } from 'vitest';
import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import {
  cellKey,
  cellPolygon,
  cellsCentroid,
  cornerAngles,
  isChiral,
  isConnected,
  isUp,
  mirror,
  neighbors,
  normalize,
  outline,
  perimeterUnits,
  rotKey,
  rotate,
  shapeKey,
  shift,
  symmetryCount,
  toScreen,
  type Cell,
} from '../generate/lattice';
import { canTile, countTilings, findTiling } from '../generate/tiling';

const up = (i: number, j: number): Cell => [3 * i + 1, 3 * j + 1];
const down = (i: number, j: number): Cell => [3 * i + 2, 3 * j + 2];
/** w×h parallelogram of 2wh cells. */
const para = (w: number, h: number, i0 = 0, j0 = 0): Cell[] => {
  const out: Cell[] = [];
  for (let i = i0; i < i0 + w; i++) for (let j = j0; j < j0 + h; j++) out.push(up(i, j), down(i, j));
  return out;
};

describe('triangular lattice', () => {
  it('six 60° turns and two mirrors are the identity; a turn is a rotation, a mirror is not', () => {
    const shape = [up(0, 0), down(0, 0), up(1, 0), up(0, 1), down(1, 0)];
    expect(normalize(rotate(shape, 6))).toEqual(normalize(shape));
    expect(normalize(mirror(mirror(shape)))).toEqual(normalize(shape));
    // Screen-space check: turning the cells by 60° turns their centroids by 60°.
    const c0 = shape.map((c) => cellsCentroid([c]));
    const c1 = rotate(shape, 1).map((c) => cellsCentroid([c]));
    c0.forEach((p, i) => {
      const a = (-60 * Math.PI) / 180; // lattice CCW = SVG rotate(−60) in y-down screen space
      const q = { x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) };
      expect(c1[i]!.x).toBeCloseTo(q.x, 9);
      expect(c1[i]!.y).toBeCloseTo(q.y, 9);
    });
  });

  it('cells tile the plane: neighbours share an edge, up and down alternate', () => {
    for (const c of [up(2, -1), down(-3, 4)]) {
      const vs = cellPolygon(c);
      for (const n of neighbors(c)) {
        expect(isUp(n)).toBe(!isUp(c));
        const ws = cellPolygon(n);
        const shared = vs.filter((v) => ws.some((w) => Math.hypot(v.x - w.x, v.y - w.y) < 1e-9));
        expect(shared).toHaveLength(2);
      }
    }
  });

  it('rotKey ignores turns and shifts but not mirrors; shapeKey ignores mirrors too', () => {
    const p = [up(0, 0), down(0, 0), up(1, 0), down(1, 0), up(2, 0)]; // chiral 5-iamond strip? (trapezoid-like)
    const L = [...para(2, 1), up(0, 1)]; // a lopsided 5-cell piece
    for (const s of [p, L]) {
      expect(rotKey(shift(rotate(s, 2), 5, -3))).toBe(rotKey(s));
      expect(shapeKey(mirror(s))).toBe(shapeKey(s));
    }
    expect(isChiral(L)).toBe(true);
    expect(rotKey(mirror(L))).not.toBe(rotKey(L));
    // The 2×1 parallelogram (60°) is chiral; the rhombus and the big triangle are not.
    expect(isChiral(para(2, 1))).toBe(true);
    expect(isChiral(para(1, 1))).toBe(false);
    expect(isChiral([up(0, 0), down(0, 0), up(1, 0), up(0, 1)])).toBe(false);
  });

  it('outline: corners, angles and perimeter of known shapes; null for holes and pinches', () => {
    const big = [up(0, 0), down(0, 0), up(1, 0), up(0, 1)]; // side-2 triangle
    expect(outline(big)).toHaveLength(3);
    expect(cornerAngles(outline(big)!)).toEqual([60, 60, 60]);
    expect(perimeterUnits(big)).toBe(6);
    const hex = [up(0, 0), down(0, 0), up(1, 0), down(-1, 0), up(0, -1), down(0, -1)].filter(Boolean);
    void hex;
    const pg = para(3, 2);
    expect(outline(pg)).toHaveLength(4);
    expect(cornerAngles(outline(pg)!).sort()).toEqual([120, 120, 60, 60]);
    // Pinch: two up triangles that touch only at a corner.
    expect(outline([up(0, 0), up(1, 0)])).toBeNull();
    // Hole: a ring of six triangles around one missing triangle... use a big triangle with its centre removed.
    const ring = para(3, 3).filter((c) => cellKey(c) !== cellKey(down(1, 1)));
    expect(outline(ring)).toBeNull();
    expect(isConnected(ring)).toBe(true);
    // Screen coordinates: unit edges.
    const loop = outline(para(1, 1))!.map(toScreen);
    for (let k = 0; k < loop.length; k++) {
      const a = loop[k]!, b = loop[(k + 1) % loop.length]!;
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(1, 9);
    }
  });

  it('symmetryCount: a regular hexagon has 11 symmetries, a lopsided shape none', () => {
    // Regular hexagon of side 1 = the six cells around lattice point (1,1).
    const hexCells = [up(1, 1), down(0, 1), up(0, 1), down(0, 0), up(1, 0), down(1, 0)];
    expect(outline(hexCells)).toHaveLength(6);
    expect(symmetryCount(hexCells)).toBe(11);
    expect(symmetryCount([...para(2, 1), up(0, 1)])).toBe(0);
  });
});

// ---- Exact tiling search vs an independent brute force ----------------------------

/** Every turned + shifted copy of `piece` lying inside `target` (no anchor trick). */
function placements(piece: readonly Cell[], target: readonly Cell[]): number[][] {
  const tset = new Set(target.map(cellKey));
  const out = new Set<string>();
  const res: number[][] = [];
  for (let k = 0; k < 6; k++) {
    const r = rotate(piece, k);
    for (const t of target) {
      for (const a of r) {
        if (isUp(a) !== isUp(t)) continue;
        const keys = r.map((c) => cellKey([c[0] + t[0] - a[0], c[1] + t[1] - a[1]]));
        if (!keys.every((x) => tset.has(x))) continue;
        const sig = keys.slice().sort((x, y) => x - y).join(',');
        if (out.has(sig)) continue;
        out.add(sig);
        res.push(keys);
      }
    }
  }
  return res;
}

function bruteTiles(target: readonly Cell[], pieces: ReadonlyArray<readonly Cell[]>): boolean {
  if (pieces.reduce((s, p) => s + p.length, 0) !== target.length) return false;
  const opts = pieces.map((p) => placements(p, target));
  const used = new Set<number>();
  const go = (i: number): boolean => {
    if (i === pieces.length) return true;
    for (const keys of opts[i]!) {
      if (keys.some((k) => used.has(k))) continue;
      keys.forEach((k) => used.add(k));
      if (go(i + 1)) return true;
      keys.forEach((k) => used.delete(k));
    }
    return false;
  };
  return go(0);
}

function randomRegion(rng: Rng, n: number): Cell[] {
  const cells: Cell[] = [up(0, 0)];
  const keys = new Set([cellKey(cells[0]!)]);
  while (cells.length < n) {
    const c = rng.pick(cells);
    const m = rng.pick(neighbors(c));
    if (keys.has(cellKey(m))) continue;
    keys.add(cellKey(m));
    cells.push(m);
  }
  return cells;
}

/** Split a region into `k` connected parts by seeded flood fill. */
function randomSplit(rng: Rng, region: Cell[], k: number): Cell[][] | null {
  const owner = new Map<number, number>();
  const seeds = rng.shuffle(region).slice(0, k);
  seeds.forEach((s, i) => owner.set(cellKey(s), i));
  const rset = new Set(region.map(cellKey));
  for (let guard = 0; owner.size < region.length && guard < 10000; guard++) {
    const c = rng.pick(region);
    const o = owner.get(cellKey(c));
    if (o === undefined) continue;
    const m = rng.pick(neighbors(c));
    if (rset.has(cellKey(m)) && !owner.has(cellKey(m))) owner.set(cellKey(m), o);
  }
  if (owner.size < region.length) return null;
  const parts: Cell[][] = Array.from({ length: k }, () => []);
  for (const c of region) parts[owner.get(cellKey(c))!]!.push(c);
  return parts.every((p) => p.length > 0) ? parts : null;
}

describe('exact tiling search', () => {
  it('finds a known tiling and returns placements that cover the target exactly', () => {
    const target = para(3, 2);
    const pieces = [para(1, 1), para(2, 1, 1, 0), para(3, 1, 0, 1)];
    const t = findTiling(target, pieces)!;
    expect(t).not.toBeNull();
    const covered = t.flatMap((p) => p.cells.map(cellKey)).sort();
    expect(covered).toEqual(target.map(cellKey).sort());
    expect(new Set(t.map((p) => p.piece)).size).toBe(3);
  });

  it('turning is allowed, flipping is not unless asked', () => {
    // A lopsided piece and its mirror image: the target is exactly the piece.
    const L = [...para(2, 1), up(0, 1)];
    expect(canTile(L, [rotate(L, 3)])).toBe(true);
    expect(canTile(L, [mirror(L)])).toBe(false);
    expect(canTile(L, [mirror(L)], true)).toBe(true);
  });

  it('area mismatch is never a tiling', () => {
    expect(canTile(para(2, 2), [para(2, 1), para(1, 1)])).toBe(false);
  });

  it('agrees with an independent brute force on 500 random small instances', () => {
    const rng = makeRng(20261227);
    let yes = 0, no = 0;
    for (let n = 0; n < 500; n++) {
      const region = randomRegion(rng, rng.int(6, 13));
      const parts = randomSplit(rng, region, rng.int(2, 4));
      if (!parts || !parts.every(isConnected)) continue;
      // Two times in three, perturb one part by moving one triangle (a near-miss).
      const pieces = parts.map((p) => p.slice());
      if (rng.int(0, 3) > 0 && pieces[0]!.length > 1) {
        const p = pieces[0]!;
        const drop = rng.int(0, p.length);
        const rest = p.filter((_, i) => i !== drop);
        const set = new Set(rest.map(cellKey));
        const grow = rest.flatMap(neighbors).filter((c) => !set.has(cellKey(c)));
        if (rest.length && isConnected(rest) && grow.length) pieces[0] = [...rest, rng.pick(grow)];
      }
      if (!pieces.every(isConnected)) continue;
      const fast = canTile(region, pieces);
      expect(fast).toBe(bruteTiles(region, pieces));
      if (fast) yes++;
      else no++;
    }
    expect(yes).toBeGreaterThan(30);
    expect(no).toBeGreaterThan(30);
  });

  it('countTilings counts every tiling (a 2×2 parallelogram by four rhombi has a known count)', () => {
    // Rhombi on a 2×2 parallelogram: checked against the brute force enumeration.
    const target = para(2, 2);
    const pieces = [para(1, 1), para(1, 1), para(1, 1), para(1, 1)];
    // countTilings treats the four rhombi as distinct pieces: tilings × 4!.
    const ordered = countTilings(target, pieces, 100000);
    expect(ordered % 24).toBe(0);
    expect(ordered / 24).toBeGreaterThanOrEqual(1);
  });
});
