// Painted polycubes — the structural core of the painted cube-assembly test.
//
// Cube frame: x right, y up, z towards the viewer; cells are min corners in
// {0,1,2}³ of the finished 3×3×3 cube. The big cube is painted blue on its
// outside before it is cut, so each face of each unit cube is blue exactly
// when it lies on the big cube's surface, and grey otherwise (faces that were
// inside, including faces between two cubes of the same part).
//
// A painted cube is a cell plus a 6-bit mask of its blue faces; bit i is the
// face pointing along DIRS[i] = +x, −x, +y, −y, +z, −z. The mask turns with
// the piece (DIR_PERM), so a piece's paint travels with it.
//
// Lattice tools (the 24 rotations, connectivity, the piece rules) are reused
// read-only from the layer-coloured cube-assembly module.

import {
  DIRS,
  ROTS,
  add,
  applyM,
  cellKey,
  inCube,
  pieceFromCells,
  pieceOk as layerPieceOk,
  type Cell,
} from '@/mock-cube-assembly/poly';

export { ROTS, DIRS, cellKey, inCube, add, type Cell };

export type PCube = { p: Cell; m: number };
export type PPiece = PCube[];

export const FULL_MASK = 63;

/** Index of a unit direction in DIRS. */
export function dirIndex(d: readonly number[]): number {
  const i = DIRS.findIndex((x) => x[0] === d[0] && x[1] === d[1] && x[2] === d[2]);
  if (i < 0) throw new Error('not a unit direction');
  return i;
}

/** DIR_PERM[r][i] = index of ROTS[r] · DIRS[i]. */
export const DIR_PERM: readonly number[][] = ROTS.map((m) => DIRS.map((d) => dirIndex(applyM(m, d))));

/** The blue mask of a cube after the piece is turned by lattice rotation r. */
export function rotMask(mask: number, r: number): number {
  let out = 0;
  const perm = DIR_PERM[r]!;
  for (let i = 0; i < 6; i++) if (mask & (1 << i)) out |= 1 << perm[i]!;
  return out;
}

/** Index of the inverse rotation. */
export const INV_ROT: readonly number[] = ROTS.map((m) => {
  const t = [
    [m[0][0], m[1][0], m[2][0]],
    [m[0][1], m[1][1], m[2][1]],
    [m[0][2], m[1][2], m[2][2]],
  ];
  const k = t.flat().map((x) => x || 0).join(',');
  return ROTS.findIndex((x) => x.flat().map((v) => v || 0).join(',') === k);
});

/** Faces of a cube-frame cell that lie on the big cube's surface (blue). */
export function surfaceMask(c: readonly number[]): number {
  let m = 0;
  for (let i = 0; i < 6; i++) {
    const n = add(c, DIRS[i]!);
    if (!inCube(n)) m |= 1 << i;
  }
  return m;
}

export const popcount = (m: number) => {
  let n = 0;
  for (let x = m; x; x &= x - 1) n++;
  return n;
};

/** A cube-frame cell set painted as it sat in the big cube. */
export const paintCells = (cells: readonly Cell[]): PPiece => cells.map((p) => ({ p: [p[0], p[1], p[2]], m: surfaceMask(p) }));

export const cellsOf = (piece: PPiece): Cell[] => piece.map((b) => b.p);
export const blueCount = (piece: PPiece) => piece.reduce((s, b) => s + popcount(b.m), 0);

export function rotateP(piece: PPiece, r: number): PPiece {
  const m = ROTS[r]!;
  return piece.map((b) => ({ p: applyM(m, b.p), m: rotMask(b.m, r) }));
}

export function bboxMinP(piece: PPiece): Cell {
  const m: Cell = [Infinity, Infinity, Infinity];
  for (const b of piece) for (let k = 0; k < 3; k++) m[k] = Math.min(m[k]!, b.p[k]!);
  return m;
}
export function bboxDimsP(piece: PPiece): Cell {
  const lo = bboxMinP(piece);
  const hi: Cell = [-Infinity, -Infinity, -Infinity];
  for (const b of piece) for (let k = 0; k < 3; k++) hi[k] = Math.max(hi[k]!, b.p[k]!);
  return [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
}
export const translateP = (piece: PPiece, t: readonly number[]): PPiece => piece.map((b) => ({ p: add(b.p, t), m: b.m }));
export function normalizeP(piece: PPiece): PPiece {
  const lo = bboxMinP(piece);
  return translateP(piece, [-lo[0], -lo[1], -lo[2]]);
}

/** Key equal for two painted pieces iff one is a rotation + translation of the other (paint included). */
export function canonicalKeyP(piece: PPiece): string {
  const d = bboxDimsP(piece);
  const lo = bboxMinP(piece);
  const pts = piece.map((b) => [b.p[0] - lo[0], b.p[1] - lo[1], b.p[2] - lo[2], b.m] as const);
  if (d.some((x) => x > 3)) {
    let best = '';
    for (let r = 0; r < ROTS.length; r++) {
      const k = normalizeP(rotateP(piece, r))
        .map((b) => `${b.p.join(',')}:${b.m}`)
        .sort()
        .join(' ');
      if (best === '' || k < best) best = k;
    }
    return best;
  }
  // Fast path: every pose fits a 3×3×3 box; the key is its 27 cells (mask + 1, 0 = empty).
  let best = '';
  const buf = new Array<number>(27);
  for (let r = 0; r < ROTS.length; r++) {
    const m = ROTS[r]!;
    buf.fill(40);
    let mx = 9;
    let my = 9;
    let mz = 9;
    const rp = pts.map(([x, y, z, mask]) => {
      const rx = m[0][0] * x + m[0][1] * y + m[0][2] * z;
      const ry = m[1][0] * x + m[1][1] * y + m[1][2] * z;
      const rz = m[2][0] * x + m[2][1] * y + m[2][2] * z;
      if (rx < mx) mx = rx;
      if (ry < my) my = ry;
      if (rz < mz) mz = rz;
      return [rx, ry, rz, rotMask(mask, r)] as const;
    });
    for (const [x, y, z, mask] of rp) buf[x - mx + 3 * (y - my) + 9 * (z - mz)] = 41 + mask;
    const k = String.fromCharCode(...buf);
    if (best === '' || k < best) best = k;
  }
  return best;
}

/** Key of the cell set only (paint ignored), up to rotation + translation. */
export const shapeKey = (piece: PPiece) => canonicalKeyP(piece.map((b) => ({ p: b.p, m: 0 })));

export const samePainted = (a: PPiece, b: PPiece) => a.length === b.length && canonicalKeyP(a) === canonicalKeyP(b);

/** Swap the +x and −x bits (reflection x → −x). */
const mirrorMask = (m: number) => (m & ~3) | ((m & 1) << 1) | ((m >> 1) & 1);

/** Reflection in a vertical plane (x → −x), paint reflected with it. */
export function mirrorP(piece: PPiece): PPiece {
  return normalizeP(piece.map((b) => ({ p: [-b.p[0], b.p[1], b.p[2]] as Cell, m: mirrorMask(b.m) })));
}

/** True when the painted piece equals its own mirror image under some rotation. */
export const isAchiralP = (piece: PPiece) => samePainted(piece, mirrorP(piece));

/**
 * The structural piece rules of the cube-assembly module: 7–11 cubes are
 * checked by the partition; here connected, not flat, not a bar, no cube
 * buried inside the piece, fits a 3×3×3 box.
 */
export function shapeOk(cells: readonly Cell[]): boolean {
  if (!cells.length) return false;
  const lo: Cell = [Infinity, Infinity, Infinity];
  for (const c of cells) for (let k = 0; k < 3; k++) lo[k] = Math.min(lo[k]!, c[k]!);
  return layerPieceOk(pieceFromCells(cells.map((c) => [c[0] - lo[0], c[1] - lo[1], c[2] - lo[2]] as Cell)));
}

/** Cells of the piece next to cube `i` along direction `d` (own-piece neighbour → the face is internal). */
export function ownNeighbour(piece: PPiece, i: number, d: number): boolean {
  const n = add(piece[i]!.p, DIRS[d]!);
  return piece.some((b) => b.p[0] === n[0] && b.p[1] === n[1] && b.p[2] === n[2]);
}

/** Faces facing out of the piece (no own neighbour): the faces a fault may flip. */
export function exposedFaces(piece: PPiece): [number, number][] {
  const keys = new Set(piece.map((b) => cellKey(b.p)));
  const out: [number, number][] = [];
  piece.forEach((b, i) => {
    for (let d = 0; d < 6; d++) if (!keys.has(cellKey(add(b.p, DIRS[d]!)))) out.push([i, d]);
  });
  return out;
}

/** Number of blue faces of a cube-frame cell: 3 corner, 2 edge, 1 face centre, 0 core. */
export const cellBlue = (c: readonly number[]) => popcount(surfaceMask(c));

export const DIR_TH = ['ขวา', 'ซ้าย', 'บน', 'ล่าง', 'หน้า', 'หลัง'] as const;
