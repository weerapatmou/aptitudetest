// Exact lattice geometry for the Rotation Test figures.
//
// A figure is a polyomino (unit cells on the integer lattice, joined edge to
// edge) with a few landmarks sitting on cells. Because every edge is axis-
// aligned, any rotation that maps one such figure onto another must map edge
// directions onto edge directions, i.e. be a multiple of 90°. So "is B the
// same figure as A, only turned?" is decided EXACTLY by comparing A with B's
// four quarter-turns (no reflections) — no tolerances, no sampling.

export type Cell = readonly [number, number];
export type MarkKind = 'dot' | 'ring' | 'square';
export type Mark = { kind: MarkKind; cell: Cell };
export type Shape = { cells: Cell[]; marks: Mark[] };

/** What a variant changed, in its own lattice coordinates. */
export type Change =
  | { type: 'cell'; from: Cell; to: Cell }
  | { type: 'mark'; kind: MarkKind; from: Cell; to: Cell };

export type Pt = { x: number; y: number };

export const MARK_KINDS: readonly MarkKind[] = ['dot', 'ring', 'square'];

const ck = (x: number, y: number) => `${x},${y}`;
export const cellKey = (c: Cell) => ck(c[0], c[1]);
export const sameCell = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
export const chebyshev = (a: Cell, b: Cell) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

const N4: readonly Cell[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// ---- D4 on cells ---------------------------------------------------------------

/**
 * Map a cell by `quarter` CCW quarter-turns, after an optional reflection
 * x → −x. Works on doubled centre coordinates so everything stays integer.
 */
export function mapCell(c: Cell, quarter: number, mirror: boolean): Cell {
  let X = 2 * c[0] + 1;
  let Y = 2 * c[1] + 1;
  if (mirror) X = -X;
  for (let i = 0; i < (((quarter % 4) + 4) % 4); i++) [X, Y] = [-Y, X];
  return [(X - 1) / 2, (Y - 1) / 2];
}

export function bounds(cells: readonly Cell[]) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of cells) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/** Translate so the lowest-left cell bound is (0, 0). */
export function normalize(s: Shape): Shape {
  const { minX, minY } = bounds(s.cells);
  const t = (c: Cell): Cell => [c[0] - minX, c[1] - minY];
  return { cells: s.cells.map(t), marks: s.marks.map((m) => ({ kind: m.kind, cell: t(m.cell) })) };
}

/** Apply a D4 element. Cell order is preserved (cell i ↦ cell i), which the Procrustes angle relies on. */
export function transformShape(s: Shape, quarter: number, mirror: boolean): Shape {
  return {
    cells: s.cells.map((c) => mapCell(c, quarter, mirror)),
    marks: s.marks.map((m) => ({ kind: m.kind, cell: mapCell(m.cell, quarter, mirror) })),
  };
}

export const mirrorShape = (s: Shape): Shape => transformShape(s, 0, true);

/** Position key of a shape as placed (after normalising). */
export function shapeKey(s: Shape): string {
  const n = normalize(s);
  const cells = n.cells.map(cellKey).sort().join(';');
  const marks = n.marks.map((m) => `${m.kind}@${cellKey(m.cell)}`).sort().join(';');
  return `${cells}|${marks}`;
}

/** Key shared by exactly the shapes that are this one turned (mirror images differ). */
export function rotationKey(s: Shape): string {
  let best = '';
  for (let q = 0; q < 4; q++) {
    const k = shapeKey(transformShape(s, q, false));
    if (best === '' || k < best) best = k;
  }
  return best;
}

/** Exact: is `b` the same figure as `a`, only turned (no flip)? */
export function isRotationOf(a: Shape, b: Shape): boolean {
  return rotationKey(a) === rotationKey(b);
}

/** Number of D4 elements (of 8) mapping the cell set onto itself: 1 = no rotational and no mirror symmetry. */
export function symmetryOrder(cells: readonly Cell[]): number {
  const s: Shape = { cells: [...cells], marks: [] };
  const k0 = shapeKey(s);
  let n = 0;
  for (const m of [false, true]) for (let q = 0; q < 4; q++) if (shapeKey(transformShape(s, q, m)) === k0) n++;
  return n;
}

/** Cells alone: no rotational symmetry (90/180/270) and no mirror line in any direction. */
export function isAsymmetric(cells: readonly Cell[]): boolean {
  return symmetryOrder(cells) === 1;
}

// ---- Region checks -------------------------------------------------------------

/**
 * A readable polyomino: edge-connected, no holes, and no pinch point (two
 * cells touching only at a corner with both other cells of the 2×2 empty) —
 * so its outline is one simple polygon.
 */
export function isSimpleRegion(cells: readonly Cell[]): boolean {
  if (cells.length === 0) return false;
  const set = new Set(cells.map(cellKey));
  if (set.size !== cells.length) return false;
  // Connected.
  const seen = new Set([cellKey(cells[0]!)]);
  const stack: Cell[] = [cells[0]!];
  while (stack.length) {
    const [x, y] = stack.pop()!;
    for (const [dx, dy] of N4) {
      const k = ck(x + dx, y + dy);
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push([x + dx, y + dy]);
      }
    }
  }
  if (seen.size !== set.size) return false;
  const b = bounds(cells);
  // No pinch.
  for (let x = b.minX - 1; x <= b.maxX; x++)
    for (let y = b.minY - 1; y <= b.maxY; y++) {
      const a = set.has(ck(x, y));
      const r = set.has(ck(x + 1, y));
      const u = set.has(ck(x, y + 1));
      const d = set.has(ck(x + 1, y + 1));
      if ((a && d && !r && !u) || (r && u && !a && !d)) return false;
    }
  // No hole: every empty cell of the padded box is reachable from outside.
  const x0 = b.minX - 1;
  const y0 = b.minY - 1;
  const x1 = b.maxX + 1;
  const y1 = b.maxY + 1;
  const out = new Set([ck(x0, y0)]);
  const q: Cell[] = [[x0, y0]];
  while (q.length) {
    const [x, y] = q.pop()!;
    for (const [dx, dy] of N4) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < x0 || ny < y0 || nx > x1 || ny > y1) continue;
      const k = ck(nx, ny);
      if (set.has(k) || out.has(k)) continue;
      out.add(k);
      q.push([nx, ny]);
    }
  }
  const empties = (x1 - x0 + 1) * (y1 - y0 + 1) - set.size;
  return out.size === empties;
}

/** Empty cells edge-adjacent to the region. */
export function frontier(cells: readonly Cell[]): Cell[] {
  const set = new Set(cells.map(cellKey));
  const out = new Map<string, Cell>();
  for (const [x, y] of cells)
    for (const [dx, dy] of N4) {
      const k = ck(x + dx, y + dy);
      if (!set.has(k)) out.set(k, [x + dx, y + dy]);
    }
  return [...out.values()];
}

// ---- Outline -------------------------------------------------------------------

/**
 * The outline as one CCW polygon (y up), collinear points merged. Assumes a
 * simple region (see isSimpleRegion).
 */
export function outline(cells: readonly Cell[]): Pt[] {
  const set = new Set(cells.map(cellKey));
  const next = new Map<string, [number, number]>();
  const add = (ax: number, ay: number, bx: number, by: number) => next.set(ck(ax, ay), [bx, by]);
  for (const [x, y] of cells) {
    if (!set.has(ck(x, y - 1))) add(x, y, x + 1, y);
    if (!set.has(ck(x + 1, y))) add(x + 1, y, x + 1, y + 1);
    if (!set.has(ck(x, y + 1))) add(x + 1, y + 1, x, y + 1);
    if (!set.has(ck(x - 1, y))) add(x, y + 1, x, y);
  }
  const start = [...next.keys()].sort()[0]!;
  const loop: [number, number][] = [];
  let cur = start;
  for (let guard = 0; guard <= next.size; guard++) {
    const [x, y] = cur.split(',').map(Number) as [number, number];
    loop.push([x, y]);
    const nx = next.get(cur)!;
    cur = ck(nx[0], nx[1]);
    if (cur === start) break;
  }
  // Merge collinear vertices.
  const pts: Pt[] = [];
  const n = loop.length;
  for (let i = 0; i < n; i++) {
    const p = loop[(i - 1 + n) % n]!;
    const c = loop[i]!;
    const q = loop[(i + 1) % n]!;
    const cross = (c[0] - p[0]) * (q[1] - c[1]) - (c[1] - p[1]) * (q[0] - c[0]);
    if (cross !== 0) pts.push({ x: c[0], y: c[1] });
  }
  return pts;
}

/** Outline edge count in unit steps. */
export function perimeter(cells: readonly Cell[]): number {
  const set = new Set(cells.map(cellKey));
  let p = 0;
  for (const [x, y] of cells) for (const [dx, dy] of N4) if (!set.has(ck(x + dx, y + dy))) p++;
  return p;
}

/** Simple features a test-taker could compare without turning anything. */
export function features(s: Shape) {
  const b = bounds(s.cells);
  return {
    area: s.cells.length,
    vertices: outline(s.cells).length,
    perimeter: perimeter(s.cells),
    box: `${Math.min(b.w, b.h)}x${Math.max(b.w, b.h)}`,
    marks: s.marks.map((m) => m.kind).sort().join(','),
  };
}

// ---- Distances -----------------------------------------------------------------

/**
 * Smallest visible difference between `a` and `b` over all turns of `b` (no
 * flips) and all translations: cells in one but not the other, plus landmarks
 * of `a` without a same-kind landmark on the same cell. 0 iff `b` is `a`
 * turned. One unit = one cell side on screen.
 */
export function rotationDiff(a: Shape, b: Shape, withMarks = true): number {
  const A = new Set(a.cells.map(cellKey));
  const AM = new Set(a.marks.map((m) => `${m.kind}@${cellKey(m.cell)}`));
  const ba = bounds(a.cells);
  let best = Infinity;
  for (let q = 0; q < 4; q++) {
    const B = transformShape(b, q, false);
    const bb = bounds(B.cells);
    for (let dx = ba.minX - bb.maxX; dx <= ba.maxX - bb.minX; dx++)
      for (let dy = ba.minY - bb.maxY; dy <= ba.maxY - bb.minY; dy++) {
        let common = 0;
        for (const [x, y] of B.cells) if (A.has(ck(x + dx, y + dy))) common++;
        let d = A.size + B.cells.length - 2 * common;
        if (withMarks) {
          let hit = 0;
          for (const m of B.marks) if (AM.has(`${m.kind}@${ck(m.cell[0] + dx, m.cell[1] + dy)}`)) hit++;
          d += a.marks.length - hit;
        }
        if (d < best) best = d;
      }
  }
  return best;
}

/** How far the cells alone are from looking like their own mirror image (cells that differ at best). */
export function chiralityMargin(cells: readonly Cell[]): number {
  const s: Shape = { cells: [...cells], marks: [] };
  return rotationDiff(s, mirrorShape(s), false);
}

// ---- Continuous helpers ----------------------------------------------------------

/** Centroid of the cell centres (= area centroid of the region). */
export function centroid(cells: readonly Cell[]): Pt {
  let x = 0;
  let y = 0;
  for (const c of cells) {
    x += c[0] + 0.5;
    y += c[1] + 0.5;
  }
  return { x: x / cells.length, y: y / cells.length };
}

/** Normalise degrees to (−180, 180]. */
export function wrapDeg(d: number): number {
  let a = d % 360;
  if (a <= -180) a += 360;
  if (a > 180) a -= 360;
  return a;
}

export const cellCentres = (cells: readonly Cell[]): Pt[] => cells.map((c) => ({ x: c[0] + 0.5, y: c[1] + 0.5 }));

/** Rotate a point (degrees, CCW) about the origin. */
export function rotPt(p: Pt, deg: number): Pt {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/**
 * Where a base-lattice point is drawn: centred on the base centroid, reflected
 * (x → −x) if mirrored, then turned.
 */
export function placePt(p: Pt, centre: Pt, rotation: number, mirrored: boolean): Pt {
  const x = p.x - centre.x;
  const y = p.y - centre.y;
  return rotPt({ x: mirrored ? -x : x, y }, rotation);
}

// ---- Apparent turn (what the eye matches) -----------------------------------------

/** Points every 1/PER_UNIT along the outline, centred on the shape's centroid. */
const PER_UNIT = 4;

function outlineSamples(poly: readonly Pt[], c: Pt, perUnit: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const n = Math.round(Math.hypot(b.x - a.x, b.y - a.y) * perUnit);
    for (let k = 0; k < n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n - c.x, y: a.y + ((b.y - a.y) * k) / n - c.y });
  }
  return out;
}

function segDist2(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)));
  const x = a.x + t * dx - p.x;
  const y = a.y + t * dy - p.y;
  return x * x + y * y;
}

function meanDistTo(pts: readonly Pt[], poly: readonly Pt[], cos: number, sin: number, flip: boolean): number {
  let sum = 0;
  for (const p of pts) {
    let x = p.x * cos - p.y * sin;
    const y = p.x * sin + p.y * cos;
    if (flip) x = -x;
    const q = { x, y };
    let best = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const d = segDist2(q, poly[i]!, poly[(i + 1) % poly.length]!);
      if (d < best) best = d;
    }
    sum += Math.sqrt(best);
  }
  return sum / pts.length;
}

/**
 * How far the reference's outline, turned `deg`, is from the option's drawn
 * outline: the symmetric mean distance between the two outlines (cell
 * units). 0 exactly when the option is the reference turned `deg`.
 */
function fitCost(
  rs: Pt[],
  rPoly: Pt[],
  os: Pt[],
  oPoly: Pt[],
  rotation: number,
  mirrored: boolean,
  deg: number,
): number {
  // Into the option's base frame: Rot(deg − rotation), then the reflection.
  const r = ((deg - rotation) * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  const there = meanDistTo(rs, oPoly, c, s, mirrored);
  // And back: reflect first, then Rot(rotation − deg) — sample the option's outline against R's.
  let back = 0;
  for (const p of os) {
    const x0 = mirrored ? -p.x : p.x;
    const q = { x: x0 * c + p.y * s, y: -x0 * s + p.y * c };
    let best = Infinity;
    for (let i = 0; i < rPoly.length; i++) {
      const d = segDist2(q, rPoly[i]!, rPoly[(i + 1) % rPoly.length]!);
      if (d < best) best = d;
    }
    back += Math.sqrt(best);
  }
  return (there + back / os.length) / 2;
}

/**
 * The turn (degrees, CCW, (−180, 180]) that best lays the reference's
 * outline onto the option's drawn outline — how far the option LOOKS turned,
 * whatever it is. For a pure rotation it is the rotation itself (cost 0); for
 * a mirror image it is wherever the outlines match best. Equivariant: drawing
 * the option turned φ further adds φ.
 */
export function bestFit(
  ref: Shape,
  base: Shape,
  rotation: number,
  mirrored: boolean,
): { turn: number; cost: number; runnerUp: number } {
  const f = fitFunction(ref, base, rotation, mirrored, PER_UNIT);
  const rough = fitFunction(ref, base, rotation, mirrored, 2);
  const STEP = 3;
  const coarse: number[] = [];
  for (let d = -180; d < 180; d += STEP) coarse.push(rough(d));
  const n = coarse.length;
  // The five best local minima of the coarse scan, each refined by a fine scan.
  const FINE = 0.25;
  const refined = coarse
    .map((v, i) => ({ v, i }))
    .filter(({ v, i }) => v <= coarse[(i + 1) % n]! && v <= coarse[(i - 1 + n) % n]!)
    .sort((a, b) => a.v - b.v)
    .slice(0, 5)
    .map(({ i }) => {
      const c0 = -180 + i * STEP;
      let m = { turn: c0, cost: Infinity };
      for (let k = -STEP / FINE; k <= STEP / FINE; k++) {
        const v = f(c0 + k * FINE);
        if (v < m.cost) m = { turn: c0 + k * FINE, cost: v };
      }
      return m;
    })
    .sort((a, b) => a.cost - b.cost);
  let best = refined[0]!;
  // Golden-section polish of the best.
  const g = (Math.sqrt(5) - 1) / 2;
  let lo = best.turn - FINE;
  let hi = best.turn + FINE;
  let x1 = hi - g * (hi - lo);
  let x2 = lo + g * (hi - lo);
  let f1 = f(x1);
  let f2 = f(x2);
  while (hi - lo > 1e-4) {
    if (f1 <= f2) {
      hi = x2;
      x2 = x1;
      f2 = f1;
      x1 = hi - g * (hi - lo);
      f1 = f(x1);
    } else {
      lo = x1;
      x1 = x2;
      f1 = f2;
      x2 = lo + g * (hi - lo);
      f2 = f(x2);
    }
  }
  const x = (lo + hi) / 2;
  const v = f(x);
  if (v <= best.cost) best = { turn: x, cost: v };
  // The best clearly different reading (another fit ≥ 30° away).
  const far = refined.filter((m) => Math.abs(wrapDeg(m.turn - best.turn)) >= 30);
  const runnerUp = far.length ? Math.min(...far.map((m) => m.cost)) : Infinity;
  return { turn: wrapDeg(best.turn), cost: best.cost, runnerUp };
}

/** The outline-fit cost of the reference turned `deg` against the drawn option (0 = exact). */
export function fitCostAt(ref: Shape, base: Shape, rotation: number, mirrored: boolean, deg: number): number {
  return fitFunction(ref, base, rotation, mirrored, PER_UNIT)(deg);
}

function fitFunction(ref: Shape, base: Shape, rotation: number, mirrored: boolean, perUnit: number): (deg: number) => number {
  const cr = centroid(ref.cells);
  const cb = centroid(base.cells);
  const rOut = outline(ref.cells);
  const oOut = outline(base.cells);
  const rPoly = rOut.map((p) => ({ x: p.x - cr.x, y: p.y - cr.y }));
  const oPoly = oOut.map((p) => ({ x: p.x - cb.x, y: p.y - cb.y }));
  const rs = outlineSamples(rOut, cr, perUnit);
  const os = outlineSamples(oOut, cb, perUnit);
  return (d: number) => fitCost(rs, rPoly, os, oPoly, rotation, mirrored, d);
}

/** Largest distance from the centroid to an outline corner (rotation-invariant drawing radius). */
export function drawRadius(cells: readonly Cell[]): number {
  const c = centroid(cells);
  let r = 0;
  for (const [x, y] of cells)
    for (const [dx, dy] of [
      [0, 0],
      [1, 0],
      [0, 1],
      [1, 1],
    ] as const)
      r = Math.max(r, Math.hypot(x + dx - c.x, y + dy - c.y));
  return r;
}
