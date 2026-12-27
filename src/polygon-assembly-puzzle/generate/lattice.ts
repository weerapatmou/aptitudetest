// Triangular-lattice geometry for the form board.
//
// Every target and piece is a union of unit equilateral triangles ("cells").
// Lattice points are P(i, j) = i·a + j·b with a = (1, 0), b = (½, √3/2).
// A cell is named by 3 × its centroid in that basis, (u, v):
//   up cell   (i, j): vertices P(i,j), P(i+1,j), P(i,j+1)      → (3i+1, 3j+1)
//   down cell (i, j): vertices P(i+1,j), P(i+1,j+1), P(i,j+1)  → (3i+2, 3j+2)
// so u ≡ v ≡ 1 (up) or 2 (down) mod 3. Turning by 60° and mirroring are
// linear maps on (u, v), and translation by a lattice vector adds (3di, 3dj),
// so every congruence test below is exact integer arithmetic.

export type Cell = readonly [number, number];
export type LPt = readonly [number, number]; // lattice point (i, j)

const OFF = 4096;
const SPAN = 8192;

export const cellKey = (c: Cell): number => (c[0] + OFF) * SPAN + (c[1] + OFF);
export const keyCell = (k: number): Cell => [Math.floor(k / SPAN) - OFF, (k % SPAN) - OFF];
const mod3 = (n: number) => ((n % 3) + 3) % 3;

export const isUp = (c: Cell): boolean => mod3(c[0]) === 1;

/** Turn 60° counter-clockwise (in lattice / math coordinates) about the origin. */
export const rot60 = (c: Cell): Cell => [-c[1], c[0] + c[1]];
/** Reflect in the x-axis. */
export const mirrorCell = (c: Cell): Cell => [c[0] + c[1], -c[1]];
export const shiftCell = (c: Cell, di: number, dj: number): Cell => [c[0] + 3 * di, c[1] + 3 * dj];

export function rotate(cells: readonly Cell[], k: number): Cell[] {
  let out = cells.map((c) => [c[0], c[1]] as Cell);
  for (let r = 0; r < ((k % 6) + 6) % 6; r++) out = out.map(rot60);
  return out;
}
export const mirror = (cells: readonly Cell[]): Cell[] => cells.map(mirrorCell);
export const shift = (cells: readonly Cell[], di: number, dj: number): Cell[] =>
  cells.map((c) => shiftCell(c, di, dj));

/** The three edge-neighbours of a cell. */
export function neighbors(c: Cell): Cell[] {
  const [u, v] = c;
  return isUp(c)
    ? [[u + 1, v - 2], [u - 2, v + 1], [u + 1, v + 1]]
    : [[u - 1, v + 2], [u + 2, v - 1], [u - 1, v - 1]];
}

/** Lattice vertices of a cell, counter-clockwise. */
export function cellVertices(c: Cell): [LPt, LPt, LPt] {
  if (isUp(c)) {
    const i = (c[0] - 1) / 3, j = (c[1] - 1) / 3;
    return [[i, j], [i + 1, j], [i, j + 1]];
  }
  const i = (c[0] - 2) / 3, j = (c[1] - 2) / 3;
  return [[i + 1, j], [i + 1, j + 1], [i, j + 1]];
}

/** Order used everywhere: lowest row first, then leftmost. Translation-invariant. */
export const cellOrder = (a: Cell, b: Cell): number => a[1] - b[1] || a[0] - b[0];

/** Translate so the first cell (in cellOrder) lands in the base rhombus; sorted. */
export function normalize(cells: readonly Cell[]): Cell[] {
  const sorted = cells.slice().sort(cellOrder);
  const f = sorted[0]!;
  const du = f[0] - mod3(f[0]);
  const dv = f[1] - mod3(f[1]);
  return sorted.map((c) => [c[0] - du, c[1] - dv] as Cell);
}

const str = (cells: readonly Cell[]) => cells.map((c) => `${c[0]},${c[1]}`).join(';');

/** Key that is equal for two shapes iff one is a turned + moved copy of the other. */
export function rotKey(cells: readonly Cell[]): string {
  let best: string | null = null;
  for (let k = 0; k < 6; k++) {
    const s = str(normalize(rotate(cells, k)));
    if (best === null || s < best) best = s;
  }
  return best!;
}

/** Key that also identifies mirror images. */
export function shapeKey(cells: readonly Cell[]): string {
  const a = rotKey(cells), b = rotKey(mirror(cells));
  return a < b ? a : b;
}

export const isChiral = (cells: readonly Cell[]): boolean => rotKey(cells) !== rotKey(mirror(cells));

/** Number of the 11 non-identity turns/mirrors that map the shape onto itself. */
export function symmetryCount(cells: readonly Cell[]): number {
  const base = str(normalize(cells));
  let n = 0;
  for (let m = 0; m < 2; m++) {
    const src = m ? mirror(cells) : cells;
    for (let k = 0; k < 6; k++) {
      if (m === 0 && k === 0) continue;
      if (str(normalize(rotate(src, k))) === base) n++;
    }
  }
  return n;
}

export function isConnected(cells: readonly Cell[]): boolean {
  if (cells.length === 0) return false;
  const set = new Set(cells.map(cellKey));
  const seen = new Set<number>([cellKey(cells[0]!)]);
  const stack: Cell[] = [cells[0]!];
  while (stack.length) {
    const c = stack.pop()!;
    for (const n of neighbors(c)) {
      const k = cellKey(n);
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push(n);
      }
    }
  }
  return seen.size === set.size;
}

const vk = (p: LPt) => `${p[0]},${p[1]}`;

/**
 * Outline of a union of cells as one counter-clockwise loop of lattice points
 * with collinear points merged. Null when the cells are not one simple region:
 * disconnected, with a hole, or pinched at a vertex.
 */
export function outline(cells: readonly Cell[]): LPt[] | null {
  if (cells.length === 0) return null;
  const edges = new Map<string, [LPt, LPt]>();
  for (const c of cells) {
    const v = cellVertices(c);
    for (let e = 0; e < 3; e++) {
      const a = v[e]!, b = v[(e + 1) % 3]!;
      const rev = `${vk(b)}>${vk(a)}`;
      if (edges.has(rev)) edges.delete(rev);
      else edges.set(`${vk(a)}>${vk(b)}`, [a, b]);
    }
  }
  const out = new Map<string, LPt>();
  for (const [a, b] of edges.values()) {
    if (out.has(vk(a))) return null; // two boundary edges leave one vertex: pinch
    out.set(vk(a), b);
  }
  const first = edges.values().next().value![0];
  const loop: LPt[] = [first];
  let cur = out.get(vk(first))!;
  while (vk(cur) !== vk(first)) {
    loop.push(cur);
    if (loop.length > edges.size) return null;
    cur = out.get(vk(cur))!;
  }
  if (loop.length !== edges.size) return null; // hole or second component
  // Merge collinear runs.
  const n = loop.length;
  const merged: LPt[] = [];
  for (let k = 0; k < n; k++) {
    const p = loop[(k - 1 + n) % n]!, q = loop[k]!, r = loop[(k + 1) % n]!;
    const d1 = [q[0] - p[0], q[1] - p[1]], d2 = [r[0] - q[0], r[1] - q[1]];
    if (d1[0] === d2[0] && d1[1] === d2[1]) continue;
    merged.push(q);
  }
  return merged;
}

/** Number of unit edges on the boundary (perimeter in lattice units). */
export function perimeterUnits(cells: readonly Cell[]): number {
  const set = new Set(cells.map(cellKey));
  let n = 0;
  for (const c of cells) for (const m of neighbors(c)) if (!set.has(cellKey(m))) n++;
  return n;
}

/** Direction index 0..5 (multiples of 60°) of a lattice step. */
function dirIndex(dx: number, dy: number): number {
  const g = Math.max(Math.abs(dx), Math.abs(dy));
  const x = dx / g, y = dy / g;
  const dirs: Array<[number, number]> = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  return dirs.findIndex((d) => d[0] === x && d[1] === y);
}

/** Interior angles (degrees) at each outline corner, in outline order. */
export function cornerAngles(loop: readonly LPt[]): number[] {
  const n = loop.length;
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    const p = loop[(k - 1 + n) % n]!, q = loop[k]!, r = loop[(k + 1) % n]!;
    const a = dirIndex(q[0] - p[0], q[1] - p[1]);
    const b = dirIndex(r[0] - q[0], r[1] - q[1]);
    const turn = (((b - a) % 6) + 6) % 6; // CCW turn in 60° steps (1, 2, 4, 5)
    const t = turn > 3 ? turn - 6 : turn;
    out.push(180 - t * 60);
  }
  return out;
}

/** Edge lengths (lattice units) of an outline, in order. */
export function edgeLengths(loop: readonly LPt[]): number[] {
  return loop.map((p, k) => {
    const q = loop[(k + 1) % loop.length]!;
    return Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
  });
}

// ---- Cartesian (screen) coordinates -------------------------------------------

const H = Math.sqrt(3) / 2;
export type XY = { x: number; y: number };

/** Lattice point → screen coordinates (y down). */
export const toScreen = (p: LPt): XY => ({ x: p[0] + p[1] / 2, y: -p[1] * H });

/** Centroid of a cell in screen coordinates. */
export const cellCenter = (c: Cell): XY => ({ x: c[0] / 3 + c[1] / 6, y: -(c[1] / 3) * H });

/** Area-weighted centroid of a union of cells (all cells have equal area). */
export function cellsCentroid(cells: readonly Cell[]): XY {
  let x = 0, y = 0;
  for (const c of cells) {
    const p = cellCenter(c);
    x += p.x;
    y += p.y;
  }
  return { x: x / cells.length, y: y / cells.length };
}

export const CELL_AREA = Math.sqrt(3) / 4;

/** Screen-space polygon of a cell. */
export const cellPolygon = (c: Cell): XY[] => cellVertices(c).map(toScreen);
