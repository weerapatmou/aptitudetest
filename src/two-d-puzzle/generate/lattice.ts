// Exact lattice shapes for the 2D Puzzle (completion) test.
//
// A shape is a set of QUARTER-CELLS: every unit cell (x, y) of the integer
// grid is split by both diagonals into four right triangles, q = 0 top,
// 1 right, 2 bottom, 3 left (y grows downwards, as on screen). A cell is used
// whole (all four quarters) or as a half-cell (two adjacent quarters, a right
// triangle with unit legs), never as a lone quarter or a bow-tie. So every
// outline edge is axis-aligned with integer length or a 45° diagonal of
// length k·√2, and every corner is 45°, 90°, 135°, 225° or 270°.
//
// Everything here is integer arithmetic: rotation by 90°, mirroring, the
// rotation-only canonical key, set difference and the outline. Two shapes are
// congruent by a proper motion iff their canonical keys are equal. That this
// 4-rotation check is complete follows from the edge set: axis edges have
// integer lengths and diagonal edges lengths k·√2, so no rotation other than
// a multiple of 90° maps an outline with an axis edge onto another lattice
// outline (the tests also check it with an independent, angle-free method).

export type Quarter = { x: number; y: number; q: 0 | 1 | 2 | 3 };
export type Shape = readonly Quarter[];
export type Pt = { x: number; y: number };

const OFF = 512;
/** Integer key of one quarter (coordinates within ±OFF). */
export const qKey = (x: number, y: number, q: number): number => ((x + OFF) * 1024 + (y + OFF)) * 4 + q;
export const keyOf = (t: Quarter): number => qKey(t.x, t.y, t.q);
export function fromKey(k: number): Quarter {
  const q = (k & 3) as Quarter['q'];
  const r = k >> 2;
  return { x: Math.floor(r / 1024) - OFF, y: (r % 1024) - OFF, q };
}

export const keySet = (s: Shape): Set<number> => new Set(s.map(keyOf));

/** A whole unit cell. */
export const cell = (x: number, y: number): Quarter[] => [0, 1, 2, 3].map((q) => ({ x, y, q: q as Quarter['q'] }));

/** The half-cell made of quarters q and q+1 (mod 4), i.e. the triangle in that corner. */
export const half = (x: number, y: number, q: number): Quarter[] => [
  { x, y, q: (q % 4) as Quarter['q'] },
  { x, y, q: ((q + 1) % 4) as Quarter['q'] },
];

/** Area in unit cells. */
export const areaOf = (s: Shape): number => s.length / 4;

/** Rotate 90° clockwise on screen (y down): (X, Y) → (−Y, X). */
export function rot90(s: Shape): Quarter[] {
  return s.map((t) => ({ x: -t.y - 1, y: t.x, q: ((t.q + 1) % 4) as Quarter['q'] }));
}

/** Rotate by r quarter-turns clockwise. */
export function rotN(s: Shape, r: number): Quarter[] {
  let out: Quarter[] = s.slice();
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) out = rot90(out);
  return out;
}

/** Mirror left–right: (X, Y) → (−X, Y). */
export function mirror(s: Shape): Quarter[] {
  return s.map((t) => ({ x: -t.x - 1, y: t.y, q: (t.q === 1 ? 3 : t.q === 3 ? 1 : t.q) as Quarter['q'] }));
}

export function translate(s: Shape, dx: number, dy: number): Quarter[] {
  return s.map((t) => ({ x: t.x + dx, y: t.y + dy, q: t.q }));
}

export function cellBounds(s: Shape): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const t of s) {
    if (t.x < minX) minX = t.x;
    if (t.y < minY) minY = t.y;
    if (t.x > maxX) maxX = t.x;
    if (t.y > maxY) maxY = t.y;
  }
  return { minX, minY, maxX, maxY };
}

/** Translate so the bounding cells start at (0, 0). */
export function normalize(s: Shape): Quarter[] {
  const b = cellBounds(s);
  return translate(s, -b.minX, -b.minY);
}

const plainKey = (s: Shape): string =>
  s
    .map(keyOf)
    .sort((a, b) => a - b)
    .join(',');

/** Canonical key under translation and the four rotations (mirrors differ). */
export function canonical(s: Shape): string {
  let best = '';
  let cur: Quarter[] = s.slice();
  for (let r = 0; r < 4; r++) {
    const k = plainKey(normalize(cur));
    if (best === '' || k < best) best = k;
    cur = rot90(cur);
  }
  return best;
}

/** Proper congruence (rotation + translation, no flip). */
export const congruent = (a: Shape, b: Shape): boolean => a.length === b.length && canonical(a) === canonical(b);

/** True when the mirror image is NOT a rotation of the shape. */
export const isChiral = (s: Shape): boolean => !congruent(s, mirror(s));

/** Number of quarter-turns (1, 2 or 4) that map the shape onto itself. */
export function rotationalOrder(s: Shape): number {
  const base = plainKey(normalize(s));
  let n = 1;
  let cur: Quarter[] = s.slice();
  for (let r = 1; r < 4; r++) {
    cur = rot90(cur);
    if (plainKey(normalize(cur)) === base) n++;
  }
  return n;
}

export function union(...parts: Shape[]): Quarter[] {
  const seen = new Set<number>();
  const out: Quarter[] = [];
  for (const p of parts)
    for (const t of p) {
      const k = keyOf(t);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(t);
      }
    }
  return out;
}

export function minus(a: Shape, b: Shape): Quarter[] {
  const kb = keySet(b);
  return a.filter((t) => !kb.has(keyOf(t)));
}

export function intersectCount(a: Shape, b: Shape): number {
  const kb = keySet(b);
  let n = 0;
  for (const t of a) if (kb.has(keyOf(t))) n++;
  return n;
}

export function isSubset(a: Shape, b: Shape): boolean {
  const kb = keySet(b);
  return a.every((t) => kb.has(keyOf(t)));
}

// ---- cells ------------------------------------------------------------------

/** Quarters present per cell, as a 4-bit mask, keyed by "x,y". */
export function cellMasks(s: Shape): Map<string, number> {
  const m = new Map<string, number>();
  for (const t of s) {
    const k = `${t.x},${t.y}`;
    m.set(k, (m.get(k) ?? 0) | (1 << t.q));
  }
  return m;
}

const HALF_MASKS = new Set([0b0011, 0b0110, 0b1100, 0b1001]);

/** Every cell is empty, whole, or a half-cell (two adjacent quarters). */
export function obeysHalfCellRule(s: Shape): boolean {
  for (const mask of cellMasks(s).values()) if (mask !== 0b1111 && !HALF_MASKS.has(mask)) return false;
  return true;
}

export const fullCells = (s: Shape): Array<[number, number]> =>
  [...cellMasks(s).entries()].filter(([, m]) => m === 0b1111).map(([k]) => k.split(',').map(Number) as [number, number]);

export const halfCellCount = (s: Shape): number => [...cellMasks(s).values()].filter((m) => HALF_MASKS.has(m)).length;

// ---- outline -------------------------------------------------------------------
// Doubled coordinates: cell corners are even, cell centres odd. Every quarter
// triangle is listed with the same winding, so an edge shared by two quarters
// appears once in each direction and cancels; what remains is the outline.

type V = readonly [number, number];

function triangle(t: Quarter): [V, V, V] {
  const X = 2 * t.x;
  const Y = 2 * t.y;
  const c: V = [X + 1, Y + 1];
  const tl: V = [X, Y];
  const tr: V = [X + 2, Y];
  const br: V = [X + 2, Y + 2];
  const bl: V = [X, Y + 2];
  switch (t.q) {
    case 0:
      return [tl, tr, c];
    case 1:
      return [tr, br, c];
    case 2:
      return [br, bl, c];
    default:
      return [bl, tl, c];
  }
}

const vk = (v: V) => `${v[0]},${v[1]}`;

export type Outline = {
  /** Outline loops in unit coordinates, collinear points merged. */
  loops: Pt[][];
  /** A boundary vertex is used by two loops' corners (shapes touching at a point). */
  pinched: boolean;
};

export function outline(s: Shape): Outline {
  const edges = new Map<string, [V, V]>();
  for (const t of s) {
    const [a, b, c] = triangle(t);
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ] as Array<[V, V]>) {
      const rev = `${vk(q)}>${vk(p)}`;
      if (edges.has(rev)) edges.delete(rev);
      else edges.set(`${vk(p)}>${vk(q)}`, [p, q]);
    }
  }
  const next = new Map<string, V[]>();
  for (const [p, q] of edges.values()) {
    const k = vk(p);
    const list = next.get(k) ?? [];
    list.push(q);
    next.set(k, list);
  }
  let pinched = false;
  for (const l of next.values()) if (l.length > 1) pinched = true;
  const used = new Set<string>();
  const loops: Pt[][] = [];
  for (const [p0] of edges.values()) {
    if (used.has(vk(p0))) continue;
    const loop: V[] = [];
    let p: V = p0;
    let guard = 0;
    while (!used.has(vk(p)) && guard++ < 100000) {
      used.add(vk(p));
      loop.push(p);
      const outs = next.get(vk(p));
      if (!outs || outs.length === 0) break;
      p = outs[0]!;
    }
    loops.push(mergeCollinear(loop).map(([x, y]) => ({ x: x / 2, y: y / 2 })));
  }
  return { loops, pinched };
}

function mergeCollinear(loop: V[]): V[] {
  const n = loop.length;
  const out: V[] = [];
  for (let i = 0; i < n; i++) {
    const a = loop[(i + n - 1) % n]!;
    const b = loop[i]!;
    const c = loop[(i + 1) % n]!;
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (cross !== 0) out.push(b);
  }
  return out;
}

/**
 * A shape is a clean piece when it is one connected region without holes,
 * touches itself nowhere at a single point, and obeys the half-cell rule.
 */
export function isCleanPiece(s: Shape): boolean {
  if (s.length === 0 || !obeysHalfCellRule(s)) return false;
  const o = outline(s);
  return !o.pinched && o.loops.length === 1;
}

/** The single outline polygon of a clean piece (unit coordinates). */
export function polygonOf(s: Shape): Pt[] {
  const o = outline(s);
  if (o.loops.length !== 1) throw new Error('polygonOf: not a single-loop shape');
  return o.loops[0]!;
}

export function signedArea(poly: readonly Pt[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** Corners whose interior angle exceeds 180° (notches and steps). */
export function reflexCount(poly: readonly Pt[]): number {
  const s = Math.sign(signedArea(poly));
  let n = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[(i + poly.length - 1) % poly.length]!;
    const b = poly[i]!;
    const c = poly[(i + 1) % poly.length]!;
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    if (Math.sign(cross) === -s) n++;
  }
  return n;
}

export function centroidOf(poly: readonly Pt[]): Pt {
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const f = p.x * q.y - q.x * p.y;
    a += f;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

// ---- atoms (whole cells and half-cells) ----------------------------------------

/** The shape split into atoms: each whole cell or half-cell is one atom. */
export function atoms(s: Shape): Quarter[][] {
  const by = new Map<string, Quarter[]>();
  for (const t of s) {
    const k = `${t.x},${t.y}`;
    const l = by.get(k) ?? [];
    l.push(t);
    by.set(k, l);
  }
  return [...by.values()];
}

/** Two atoms share an outline segment of positive length (a cell side or a diagonal). */
export function atomsTouch(a: Shape, b: Shape): boolean {
  const ea = new Set<string>();
  for (const t of a) {
    const [p, q, r] = triangle(t);
    for (const [u, v] of [
      [p, q],
      [q, r],
      [r, p],
    ] as Array<[V, V]>)
      ea.add(`${vk(u)}>${vk(v)}`);
  }
  for (const t of b) {
    const [p, q, r] = triangle(t);
    for (const [u, v] of [
      [p, q],
      [q, r],
      [r, p],
    ] as Array<[V, V]>)
      if (ea.has(`${vk(v)}>${vk(u)}`)) return true;
  }
  return false;
}

// ---- fitting ---------------------------------------------------------------------

/** Every lattice placement (rotation r, translation) of `piece` lying inside `region`. */
export function placementsInside(piece: Shape, region: Shape): Quarter[][] {
  const reg = keySet(region);
  const out: Quarter[][] = [];
  const seen = new Set<string>();
  for (let r = 0; r < 4; r++) {
    const p = rotN(piece, r);
    const anchor = p[0]!;
    for (const t of region) {
      if (t.q !== anchor.q) continue;
      const moved = translate(p, t.x - anchor.x, t.y - anchor.y);
      if (!moved.every((m) => reg.has(keyOf(m)))) continue;
      const k = plainKey(moved);
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(moved);
    }
  }
  return out;
}

/**
 * Do these pieces (rotations allowed, no flips) tile `region` exactly — no
 * gap, no overlap? Exhaustive over lattice placements: the first piece is
 * tried in every placement inside the region, and the rest must tile what is
 * left. Exact; the area must match first.
 */
export function tiles(region: Shape, pieces: readonly Shape[]): boolean {
  const total = pieces.reduce((s, p) => s + p.length, 0);
  if (total !== region.length) return false;
  if (pieces.length === 0) return region.length === 0;
  if (pieces.length === 1) return congruent(region, pieces[0]!);
  const [first, ...rest] = pieces;
  for (const placed of placementsInside(first!, region)) {
    if (tiles(minus(region, placed), rest)) return true;
  }
  return false;
}

/**
 * The lattice placement of `piece` (rotations only) that overlaps `target`
 * most; ties go to the first found. Used by the review to lay a wrong piece
 * over the gap where it fits best.
 */
export function bestOverlay(piece: Shape, target: Shape): { placed: Quarter[]; overlap: number } {
  const tk = keySet(target);
  const tb = cellBounds(target);
  let best: { placed: Quarter[]; overlap: number } | null = null;
  for (let r = 0; r < 4; r++) {
    const p = normalize(rotN(piece, r));
    const pb = cellBounds(p);
    for (let dx = tb.minX - pb.maxX; dx <= tb.maxX; dx++)
      for (let dy = tb.minY - pb.maxY; dy <= tb.maxY; dy++) {
        let n = 0;
        for (const t of p) if (tk.has(qKey(t.x + dx, t.y + dy, t.q))) n++;
        if (!best || n > best.overlap) best = { placed: translate(p, dx, dy), overlap: n };
      }
  }
  return best!;
}

/**
 * How much of `piece` cannot be made to coincide with `target` under the best
 * lattice placement, in quarters (equal areas: what is left uncovered equals
 * what sticks out). 0 iff congruent.
 */
export function misplacedQuarters(piece: Shape, target: Shape): number {
  return piece.length - bestOverlay(piece, target).overlap;
}
