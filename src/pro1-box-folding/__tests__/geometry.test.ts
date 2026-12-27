import { describe, expect, it } from 'vitest';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import type { M3 } from '@/net-folding/geom/vec';
import {
  PATTERNS,
  PERIOD,
  POSITIONS,
  POS_NORMAL,
  ROTATIONS,
  apply,
  faceCorners,
  faceKey,
  isCornerPattern,
  meq,
  mul,
  padd,
  pcross,
  pkey,
  pscale,
  psub,
  quarterTurn,
  transformCube,
  transposeM,
  turnFace,
  validCube,
  viewOf,
  type Cube,
  type Face,
  type P3,
  type Pattern,
} from '../generate/cube';
import {
  NET_SHAPES,
  anchorCount,
  cellCorners,
  cellVertices,
  featureCornerIdx,
  foldToCube,
  landscapeSyms,
  makeFolding,
  netSegmentsOfEdge,
  shapeCells,
  type NetLayout,
} from '../generate/net';
import { axisAngleOf } from '../render/FoldReplay';
import { axisAngle } from '@/net-folding/geom/vec';

describe('cube model', () => {
  it('has the 24 distinct proper rotations, closed under composition', () => {
    expect(ROTATIONS).toHaveLength(24);
    const keys = new Set(ROTATIONS.map((m) => JSON.stringify(m)));
    expect(keys.size).toBe(24);
    for (const a of ROTATIONS) for (const b of ROTATIONS) expect(ROTATIONS.some((m) => meq(m, mul(a, b)))).toBe(true);
  });

  it('a quarter turn about n is a right-hand 90° turn', () => {
    expect(apply(quarterTurn([0, 0, 1]), [1, 0, 0])).toEqual([0, 1, 0]);
    expect(apply(quarterTurn([1, 0, 0]), [0, 1, 0])).toEqual([0, 0, 1]);
    expect(apply(quarterTurn([0, 1, 0]), [0, 0, 1])).toEqual([1, 0, 0]);
  });

  it('each pattern has exactly PERIOD distinct looks under quarter turns', () => {
    for (const p of PATTERNS) {
      for (const n of Object.values(POS_NORMAL)) {
        const cs = faceCorners(n);
        const feat: P3[] =
          p === 'diag' ? [cs[0], cs[2]] : p === 'stripes' ? [cs[0], cs[1]] : isCornerPattern(p) ? [cs[0]] : [];
        const f: Face = { n, pattern: p, feat };
        const looks = new Set([0, 1, 2, 3].map((k) => faceKey(turnFace(f, k))));
        expect(looks.size).toBe(PERIOD[p]);
      }
    }
  });

  it('face corners go counter-clockwise seen from outside', () => {
    for (const n of [...Object.values(POS_NORMAL), ...Object.values(POS_NORMAL).map((v) => pscale(v, -1))] as P3[]) {
      const [a, b, , d] = faceCorners(n);
      expect(pcross(psub(b, a), psub(d, a)).map((x) => Math.sign(x) + 0)).toEqual(n.map((x) => Math.sign(x) + 0));
    }
  });

  it('turning a fold-replay pose back out of axis–angle gives the same rotation', () => {
    for (const q of ROTATIONS) {
      const { axis, angle } = axisAngleOf(q);
      const r = axisAngle(axis, angle).map((row) => row.map((x) => Math.round(x))) as M3;
      expect(meq(r, q)).toBe(true);
    }
  });
});

// ── An independent fold: roll a cube under the net, square by square ────────

const DIRS: Record<string, [number, number, P3]> = {
  right: [1, 0, [1, 0, 0]],
  left: [-1, 0, [-1, 0, 0]],
  up: [0, -1, [0, 1, 0]],
  down: [0, 1, [0, -1, 0]],
};

/** Cube under the root square, outside facing the viewer; roll it under each neighbour. */
function rollFold(layout: NetLayout): Cube {
  const at = new Map(layout.cells.map((c, i) => [`${c.c},${c.r}`, i]));
  const I: M3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const state = new Map<number, { O: M3; centre: [number, number, number] }>();
  const c0 = layout.cells[0]!;
  state.set(0, { O: I, centre: [c0.c + 0.5, -c0.r - 0.5, -0.5] });
  const queue = [0];
  while (queue.length) {
    const i = queue.shift()!;
    const { O, centre } = state.get(i)!;
    const cell = layout.cells[i]!;
    for (const [dc, dr, d] of Object.values(DIRS)) {
      const j = at.get(`${cell.c + dc},${cell.r + dr}`);
      if (j === undefined || state.has(j)) continue;
      // Rolling toward d: a quarter turn about d × ẑ.
      const R = quarterTurn(pcross(d, [0, 0, 1]));
      state.set(j, { O: mul(R, O), centre: [centre[0] + d[0], centre[1] + d[1], centre[2]] });
      queue.push(j);
    }
  }
  return layout.cells.map((cell, i) => {
    const { O, centre } = state.get(i)!;
    const OT = transposeM(O);
    const toCube = ([x, y]: [number, number]): P3 =>
      apply(OT, [2 * (x - centre[0]), 2 * (-y - centre[1]), 2 * (0 - centre[2])] as P3).map((v) => Math.round(v)) as P3;
    const cs = cellCorners(cell.c, cell.r);
    return {
      n: apply(OT, [0, 0, 1]),
      pattern: cell.pattern,
      feat: featureCornerIdx(cell.pattern, cell.anchor).map((k) => toCube(cs[k]!)),
    };
  });
}

const cubeKey = (c: Cube) =>
  c
    .map((f) => `${pkey(f.n)}=${faceKey(f)}`)
    .sort()
    .join(' ');

function randomLayout(name: string, sym: number, seed: number): NetLayout {
  const rng = makeRng(seed);
  const grid = shapeCells(name, sym);
  const pats = rng.shuffle(PATTERNS.filter((p) => p !== 'blank')).slice(0, 6) as Pattern[];
  return {
    name,
    family: NET_SHAPES.find((n) => n.name === name)!.family,
    cols: Math.max(...grid.map((g) => g[0])) + 1,
    rows: Math.max(...grid.map((g) => g[1])) + 1,
    cells: grid.map(([c, r], i) => ({ c, r, pattern: pats[i]!, anchor: rng.int(0, anchorCount(pats[i]!)) })),
  };
}

describe('folding', () => {
  it('there are 11 nets, each with landscape placements', () => {
    expect(NET_SHAPES).toHaveLength(11);
    for (const n of NET_SHAPES) expect(landscapeSyms(n.name).length).toBeGreaterThan(0);
  });

  it('the hinge simulation agrees with an independent rolling fold on every net, placement and pattern', () => {
    let checked = 0;
    for (const n of NET_SHAPES)
      for (let sym = 0; sym < 8; sym++)
        for (let s = 0; s < 4; s++) {
          const layout = randomLayout(n.name, sym, 1000 * sym + s + n.name.length);
          const a = foldToCube(layout);
          const b = rollFold(layout);
          expect(validCube(a)).toBe(true);
          expect(validCube(b)).toBe(true);
          // Same cube in the same frame (root face out toward the viewer).
          expect(cubeKey(a)).toBe(cubeKey(b));
          checked++;
        }
    expect(checked).toBe(11 * 8 * 4);
  });

  it('rows of three: the squares at both ends become opposite faces', () => {
    const layout = randomLayout('141-a', 0, 5); // '#...', '####', '#...'
    const cube = foldToCube(layout);
    const row = layout.cells.filter((c) => c.r === 1).sort((x, y) => x.c - y.c);
    const n = (cell: NetLayout['cells'][number]) => cube[layout.cells.indexOf(cell)]!.n;
    expect(padd(n(row[0]!), n(row[2]!))).toEqual([0, 0, 0]);
    expect(padd(n(row[1]!), n(row[3]!))).toEqual([0, 0, 0]);
  });

  it('every cube edge is one fold line or two outline edges that meet', () => {
    for (const net of NET_SHAPES) {
      const layout = randomLayout(net.name, 0, 9);
      const verts = cellVertices(layout, makeFolding(layout.cells));
      let total = 0;
      for (const x of [-1, 1])
        for (const y of [-1, 1]) {
          for (const [a, b] of [
            [
              [x, y, -1],
              [x, y, 1],
            ],
            [
              [x, -1, y],
              [x, 1, y],
            ],
            [
              [-1, x, y],
              [1, x, y],
            ],
          ] as [P3, P3][]) {
            const segs = netSegmentsOfEdge(verts, a, b);
            expect(segs).toHaveLength(2);
            total += segs.length;
          }
        }
      expect(total).toBe(24); // 12 edges × 2 sides
    }
  });

  it('a view shows the faces at top, front, right', () => {
    const layout = randomLayout('33', 0, 3);
    const cube = foldToCube(layout);
    for (const q of ROTATIONS) {
      const v = viewOf(cube, q);
      v.forEach((f, i) => expect(f.n).toEqual(POS_NORMAL[POSITIONS[i]!]));
      expect(transformCube(cube, q).filter((f) => v.some((g) => pkey(g.n) === pkey(f.n)))).toHaveLength(3);
    }
  });
});
