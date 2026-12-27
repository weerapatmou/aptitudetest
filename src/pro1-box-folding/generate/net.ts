// Cube nets: layout on the grid, painting, and folding into the integer cube
// model. Folding reuses the verified hinge-folding code of the old Net Folding
// module (read-only import), so the review animation and the answer key come
// from the same simulation.

import { CUBE_NETS, cellsOf, foldPlacements, netFromCells, transformCells, type Cell } from '@/net-folding/geom/fold';
import type { Net } from '@/net-folding/types';
import type { M3, V3 } from '@/net-folding/geom/vec';
import { isCornerPattern, pkey, type Cube, type Face, type P3, type Pattern } from './cube';

export type NetFamily = '1-4-1' | '2-3-1' | '2-2-2' | '3-3';

/**
 * One square of a net. `anchor` says which way the pattern points, as an
 * index into the square's corners [top-left, top-right, bottom-right,
 * bottom-left] (screen coordinates, y down):
 *   dot / arc / tri → the corner it sits in (0–3)
 *   diag            → 0: top-left↘bottom-right, 1: top-right↙bottom-left
 *   stripes         → 0: horizontal stripes, 1: vertical stripes
 */
export type NetCell = { c: number; r: number; pattern: Pattern; anchor: number };

export type NetLayout = {
  name: string;
  family: NetFamily;
  cols: number;
  rows: number;
  cells: NetCell[];
};

export const NET_SHAPES = CUBE_NETS;

/** Corner points of a square, screen coordinates: TL, TR, BR, BL. */
export const cellCorners = (c: number, r: number): [number, number][] => [
  [c, r],
  [c + 1, r],
  [c + 1, r + 1],
  [c, r + 1],
];

/** Indices of the square's corners the pattern uses. */
export function featureCornerIdx(pattern: Pattern, anchor: number): number[] {
  if (isCornerPattern(pattern)) return [anchor & 3];
  if (pattern === 'diag') return [anchor & 1, (anchor & 1) + 2];
  if (pattern === 'stripes') return [anchor & 1, (anchor & 1) + 1];
  return [];
}

/** How many distinct anchors a pattern has on a square. */
export const anchorCount = (p: Pattern) => (isCornerPattern(p) ? 4 : p === 'diag' || p === 'stripes' ? 2 : 1);

/**
 * Grid placements of a net shape that read well on screen: landscape
 * (at least as wide as tall). Returns cells for the chosen symmetry.
 */
export function shapeCells(name: string, sym: number): Cell[] {
  const def = NET_SHAPES.find((n) => n.name === name);
  if (!def) throw new Error(`unknown net ${name}`);
  return transformCells(cellsOf(def.rows), sym);
}

export function landscapeSyms(name: string): number[] {
  const out: number[] = [];
  const seen = new Set<string>();
  for (let k = 0; k < 8; k++) {
    const cells = shapeCells(name, k);
    const w = Math.max(...cells.map((c) => c[0])) + 1;
    const h = Math.max(...cells.map((c) => c[1])) + 1;
    const key = cells
      .map((c) => c.join(','))
      .sort()
      .join(';');
    if (w >= h && !seen.has(key)) {
      seen.add(key);
      out.push(k);
    }
  }
  return out;
}

// ── folding ─────────────────────────────────────────────────────────────────

export type Folding = {
  /** Hinge net in the old module's format (faces in BFS order). */
  net: Net;
  /** cellOfFace[k] = index into layout.cells of net face k. */
  cellOfFace: number[];
  /** Cube centre when fully folded (net coordinates). */
  centre: V3;
};

const cellKey = (c: number, r: number) => `${c},${r}`;

export function makeFolding(cells: { c: number; r: number }[]): Folding {
  const grid: Cell[] = cells.map((x) => [x.c, x.r]);
  const net = netFromCells(grid, 0, 'pro1-box');
  const idx = new Map(cells.map((x, i) => [cellKey(x.c, x.r), i]));
  const cellOfFace = net.faces.map((f) => {
    // poly[3] is the square's top-left corner (c, −r, 0).
    const c = Math.round(f.poly[3]![0]);
    const r = Math.round(-f.poly[3]![1]);
    const i = idx.get(cellKey(c, r));
    if (i === undefined) throw new Error('fold face without a cell');
    return i;
  });
  const P = foldPlacements(net, 1);
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let n = 0;
  net.faces.forEach((f, k) => {
    for (const v of f.poly) {
      const w = applyPlaced(P[k]!, v);
      sx += w[0];
      sy += w[1];
      sz += w[2];
      n++;
    }
  });
  return { net, cellOfFace, centre: [sx / n, sy / n, sz / n] };
}

function applyPlaced(p: { R: M3; t: V3 }, v: V3): V3 {
  const R = p.R;
  return [
    R[0][0] * v[0] + R[0][1] * v[1] + R[0][2] * v[2] + p.t[0],
    R[1][0] * v[0] + R[1][1] * v[1] + R[1][2] * v[2] + p.t[1],
    R[2][0] * v[0] + R[2][1] * v[1] + R[2][2] * v[2] + p.t[2],
  ];
}

/** Screen point (x, y) of the net → 3D net plane point. */
const netPoint = ([x, y]: [number, number]): V3 => [x, -y, 0];

/**
 * Every cell's 4 corners in 3D at fold fraction `f` (0 flat, 1 closed),
 * centred on the closed cube's centre and scaled so the closed cube spans
 * [−1, 1]³. Indexed like `cells`, corners TL, TR, BR, BL.
 */
export function foldedCorners(layout: { cells: { c: number; r: number }[] }, folding: Folding, f: number): V3[][] {
  const P = foldPlacements(folding.net, f);
  const out: V3[][] = new Array(layout.cells.length);
  folding.cellOfFace.forEach((ci, k) => {
    const cell = layout.cells[ci]!;
    out[ci] = cellCorners(cell.c, cell.r).map((p) => {
      const w = applyPlaced(P[k]!, netPoint(p));
      return [2 * (w[0] - folding.centre[0]), 2 * (w[1] - folding.centre[1]), 2 * (w[2] - folding.centre[2])] as V3;
    });
  });
  return out;
}

/** Closed-cube corners per cell as exact integer points. */
export function cellVertices(layout: NetLayout, folding: Folding): P3[][] {
  return foldedCorners(layout, folding, 1).map((cs) => cs.map((v) => v.map((x) => Math.round(x)) as P3));
}

/** Outward normal of each cell's face on the closed cube. */
export function cellNormals(verts: P3[][]): P3[] {
  return verts.map((cs) => {
    const s = cs.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]] as P3, [0, 0, 0] as P3);
    return s.map((x) => x / 4) as P3;
  });
}

/** Fold a painted net into the cube model. */
export function foldToCube(layout: NetLayout, folding: Folding = makeFolding(layout.cells)): Cube {
  const verts = cellVertices(layout, folding);
  const normals = cellNormals(verts);
  return layout.cells.map(
    (cell, i): Face => ({
      n: normals[i]!,
      pattern: cell.pattern,
      feat: featureCornerIdx(cell.pattern, cell.anchor).map((j) => verts[i]![j]!),
    }),
  );
}

/** Pairs of cells that share an edge in the flat net (the folds). */
export function netAdjacentPairs(cells: { c: number; r: number }[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < cells.length; i++)
    for (let j = i + 1; j < cells.length; j++)
      if (Math.abs(cells[i]!.c - cells[j]!.c) + Math.abs(cells[i]!.r - cells[j]!.r) === 1) out.push([i, j]);
  return out;
}

/**
 * The net segments that become one cube edge (v1–v2): either one fold line
 * shared by two squares, or two outline edges that meet when folded.
 * Returns [cell, edge] pairs; edge j runs from corner j to corner j+1.
 */
export function netSegmentsOfEdge(verts: P3[][], v1: P3, v2: P3): [number, number][] {
  const want = [pkey(v1), pkey(v2)].sort().join('|');
  const out: [number, number][] = [];
  verts.forEach((cs, i) => {
    for (let j = 0; j < 4; j++) {
      const k = [pkey(cs[j]!), pkey(cs[(j + 1) % 4]!)].sort().join('|');
      if (k === want) out.push([i, j]);
    }
  });
  return out;
}

/** Net corners (cell, corner) that fold onto the cube vertex v. */
export function netCornersOfVertex(verts: P3[][], v: P3): [number, number][] {
  const out: [number, number][] = [];
  verts.forEach((cs, i) => cs.forEach((p, j) => pkey(p) === pkey(v) && out.push([i, j])));
  return out;
}
