import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { Cell, Polycube, RotationClass } from '../types';

/** A 3×3 integer matrix, row-major. */
type Mat = readonly [
  readonly [number, number, number],
  readonly [number, number, number],
  readonly [number, number, number],
];

function det(m: Mat): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

/** Every signed permutation matrix is a column with a single ±1 per row/col. */
function buildSignedPermutations(): Mat[] {
  const perms: number[][] = [];
  const base = [0, 1, 2];
  const permute = (arr: number[], k: number) => {
    if (k === arr.length) {
      perms.push(arr.slice());
      return;
    }
    for (let i = k; i < arr.length; i++) {
      [arr[k]!, arr[i]!] = [arr[i]!, arr[k]!];
      permute(arr, k + 1);
      [arr[k]!, arr[i]!] = [arr[i]!, arr[k]!];
    }
  };
  permute(base, 0);

  const mats: Mat[] = [];
  for (const p of perms) {
    for (let signs = 0; signs < 8; signs++) {
      const s = [signs & 1 ? -1 : 1, signs & 2 ? -1 : 1, signs & 4 ? -1 : 1];
      const rows: number[][] = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let r = 0; r < 3; r++) rows[r]![p[r]!] = s[r]!;
      mats.push(rows as unknown as Mat);
    }
  }
  return mats;
}

const SIGNED_PERMS = buildSignedPermutations();

/** The 24 orientation-preserving rotations of the cube symmetry group. */
export const ROTATIONS: Mat[] = SIGNED_PERMS.filter((m) => det(m) === 1);

/** All 48 symmetries (24 rotations + 24 reflections). */
export const SYMMETRIES: Mat[] = SIGNED_PERMS;

function applyMat(m: Mat, c: Cell): Cell {
  return {
    x: m[0][0] * c.x + m[0][1] * c.y + m[0][2] * c.z,
    y: m[1][0] * c.x + m[1][1] * c.y + m[1][2] * c.z,
    z: m[2][0] * c.x + m[2][1] * c.y + m[2][2] * c.z,
  };
}

/** Apply a matrix to every cell of a solid. */
export function transform(solid: Polycube, m: Mat): Polycube {
  return solid.map((c) => applyMat(m, c));
}

/** Shift a solid so its minimum corner sits at (0,0,0). */
export function normalize(solid: Polycube): Polycube {
  if (solid.length === 0) return [];
  let mx = Infinity,
    my = Infinity,
    mz = Infinity;
  for (const c of solid) {
    if (c.x < mx) mx = c.x;
    if (c.y < my) my = c.y;
    if (c.z < mz) mz = c.z;
  }
  return solid.map((c) => ({ x: c.x - mx, y: c.y - my, z: c.z - mz }));
}

/** A stable, order-independent string for a normalized solid. */
function cellsKey(solid: Polycube): string {
  return solid
    .map((c) => `${c.x},${c.y},${c.z}`)
    .sort()
    .join('|');
}

/**
 * Canonical form under the 24 rotations: the lexicographically smallest
 * normalized cell key over every rotation. Two solids are rotation-equivalent
 * iff their canonical keys are equal.
 */
export function canonicalForm(solid: Polycube): Polycube {
  let best: string | null = null;
  let bestSolid: Polycube = solid;
  for (const m of ROTATIONS) {
    const o = normalize(transform(solid, m));
    const key = cellsKey(o);
    if (best === null || key < best) {
      best = key;
      bestSolid = o;
    }
  }
  return bestSolid;
}

export function canonicalKey(solid: Polycube): string {
  return cellsKey(canonicalForm(solid));
}

/** True if `a` can be rotated (no reflection) to coincide with `b`. */
export function isRotationCongruent(a: Polycube, b: Polycube): boolean {
  if (a.length !== b.length) return false;
  return canonicalKey(a) === canonicalKey(b);
}

/** Reflect a solid across the x = 0 plane (a chirality flip). */
export function reflect(solid: Polycube): Polycube {
  return solid.map((c) => ({ x: -c.x, y: c.y, z: c.z }));
}

/**
 * A solid is chiral when its mirror image is NOT a rotation of itself — i.e. the
 * mirror is a genuinely different orientation. Only chiral solids make the
 * "mirror" distractor a valid trap and rotations unambiguously distinguishable.
 */
export function isChiral(solid: Polycube): boolean {
  return canonicalKey(solid) !== canonicalKey(reflect(solid));
}

/** A random rotation drawn from the 24. */
export function randomRotation(rng: Rng): Mat {
  return rng.pick(ROTATIONS);
}

/**
 * Every distinct normalized orientation of a solid under the 24 rotations.
 * Deduplicated by cell key, so a symmetric solid yields fewer than 24.
 */
export function orientations(solid: Polycube): Polycube[] {
  const seen = new Set<string>();
  const out: Polycube[] = [];
  for (const m of ROTATIONS) {
    const o = normalize(transform(solid, m));
    const k = cellsKey(o);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(o);
    }
  }
  return out;
}

export { cellsKey };

// ---- mutation helpers (used to build distractors) ----

const NEIGHBOUR_OFFSETS: Cell[] = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];

function has(set: Set<string>, c: Cell): boolean {
  return set.has(`${c.x},${c.y},${c.z}`);
}

function toSet(solid: Polycube): Set<string> {
  return new Set(solid.map((c) => `${c.x},${c.y},${c.z}`));
}

/** Cells whose removal keeps the remaining solid face-connected. */
function connected(solid: Polycube): boolean {
  if (solid.length <= 1) return true;
  const set = toSet(solid);
  const seen = new Set<string>();
  const start = `${solid[0]!.x},${solid[0]!.y},${solid[0]!.z}`;
  const queue = [solid[0]!];
  seen.add(start);
  while (queue.length) {
    const c = queue.shift()!;
    for (const o of NEIGHBOUR_OFFSETS) {
      const n = { x: c.x + o.x, y: c.y + o.y, z: c.z + o.z };
      const k = `${n.x},${n.y},${n.z}`;
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        queue.push(n);
      }
    }
  }
  return seen.size === solid.length;
}

/** Remove one cell, keeping the solid connected. Returns null if impossible. */
export function removeBlock(solid: Polycube, rng: Rng): Polycube | null {
  const order = rng.shuffle(solid.map((_, i) => i));
  for (const i of order) {
    const candidate = solid.filter((_, j) => j !== i);
    if (candidate.length >= 2 && connected(candidate)) return normalize(candidate);
  }
  return null;
}

/** Add one cell on a free face-adjacent position. */
export function addBlock(solid: Polycube, rng: Rng): Polycube | null {
  const set = toSet(solid);
  const candidates: Cell[] = [];
  for (const c of solid) {
    for (const o of NEIGHBOUR_OFFSETS) {
      const n = { x: c.x + o.x, y: c.y + o.y, z: c.z + o.z };
      if (!has(set, n)) candidates.push(n);
    }
  }
  if (candidates.length === 0) return null;
  const add = rng.pick(candidates);
  return normalize([...solid.map((c) => ({ ...c })), add]);
}

/**
 * Relocate one block: remove a cell whose removal keeps the solid connected and
 * re-attach it on a different free face-adjacent spot. The cell count stays the
 * same, so the result can't be ruled out by counting. With `local`, the block
 * only slides to a spot within one step (incl. diagonals) of where it was — the
 * subtle "nudged block" trap used on hard. Returns null if no move exists.
 */
export function moveBlock(
  solid: Polycube,
  rng: Rng,
  opts: { local?: boolean } = {},
): Polycube | null {
  const order = rng.shuffle(solid.map((_, i) => i));
  for (const i of order) {
    const removed = solid[i]!;
    const rest = solid.filter((_, j) => j !== i);
    if (!connected(rest)) continue;
    const set = toSet(rest);
    const spots: Cell[] = [];
    const seen = new Set<string>();
    for (const c of rest) {
      for (const o of NEIGHBOUR_OFFSETS) {
        const n = { x: c.x + o.x, y: c.y + o.y, z: c.z + o.z };
        const k = `${n.x},${n.y},${n.z}`;
        if (set.has(k) || seen.has(k)) continue;
        if (n.x === removed.x && n.y === removed.y && n.z === removed.z) continue;
        if (
          opts.local &&
          Math.max(Math.abs(n.x - removed.x), Math.abs(n.y - removed.y), Math.abs(n.z - removed.z)) > 1
        )
          continue;
        seen.add(k);
        spots.push(n);
      }
    }
    for (const spot of rng.shuffle(spots)) {
      const moved = normalize([...rest.map((c) => ({ ...c })), spot]);
      if (!isRotationCongruent(moved, solid)) return moved;
    }
  }
  return null;
}

/**
 * Relocate two blocks (two successive single moves). Same cell count as the
 * original; guarded so the result is neither the original nor its mirror.
 */
export function twoMoves(solid: Polycube, rng: Rng): Polycube | null {
  const first = moveBlock(solid, rng);
  if (!first) return null;
  const second = moveBlock(first, rng);
  if (!second) return null;
  if (isRotationCongruent(second, solid)) return null;
  if (isRotationCongruent(second, reflect(solid))) return null;
  return second;
}

// ---- rotation classes (how much mental rotation a pose change needs) ----

/**
 * The 24 cube rotations fall into five classes. `turns` is the fewest 90°
 * quarter-turns about the x/y/z axes that produce the rotation:
 *  - identity (0), face90 (1: one axis, 90°), face180 (2: one axis, 180°),
 *  - vertex120 (2: two different axes, 90° + 90°),
 *  - edge180 (3: a compound of 90° + 180° about two axes).
 */

export const ROTATION_TURNS: Record<RotationClass, number> = {
  identity: 0,
  face90: 1,
  face180: 2,
  vertex120: 2,
  edge180: 3,
};

export function rotationClass(m: Mat): RotationClass {
  const trace = m[0][0] + m[1][1] + m[2][2];
  if (trace === 3) return 'identity';
  if (trace === 1) return 'face90';
  if (trace === 0) return 'vertex120';
  // trace −1: a half-turn — about a face axis (diagonal matrix) or an edge axis.
  const diagonal = m[0][1] === 0 && m[0][2] === 0 && m[1][0] === 0 && m[1][2] === 0 && m[2][0] === 0 && m[2][1] === 0;
  return diagonal ? 'face180' : 'edge180';
}

export function rotationsOfClass(cls: RotationClass): Mat[] {
  return ROTATIONS.filter((m) => rotationClass(m) === cls);
}

/**
 * The easiest rotation that turns pose `from` into pose `to` (both already
 * normalized), or null when `to` is not a rotation of `from`. A symmetric solid
 * can be related by several rotations; the solver only needs the easiest one,
 * so that is what sets the item's difficulty.
 */
export function easiestRotationBetween(from: Polycube, to: Polycube): RotationClass | null {
  const target = cellsKey(normalize(to));
  let best: RotationClass | null = null;
  for (const m of ROTATIONS) {
    if (cellsKey(normalize(transform(from, m))) !== target) continue;
    const cls = rotationClass(m);
    if (best === null || ROTATION_TURNS[cls] < ROTATION_TURNS[best]) best = cls;
  }
  return best;
}

/** Reflect a solid across the plane perpendicular to `axis` (a mirror image). */
export function reflectAcross(solid: Polycube, axis: 'x' | 'y' | 'z'): Polycube {
  return solid.map((c) => ({ ...c, [axis]: -c[axis] }));
}

export type { Mat, RotationClass };
