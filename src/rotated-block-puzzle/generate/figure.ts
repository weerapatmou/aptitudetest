// Shepard–Metzler arm figures on the integer lattice: a chain of unit cubes
// made of straight arms joined at right angles. Everything structural lives
// here: building cells from arms, readability rules, the 24 proper rotations,
// congruence keys, symmetry/chirality, the distractor operations and the
// best-alignment diff used to highlight the changed arm in the review.

export type Axis = 0 | 1 | 2;
export type Sign = 1 | -1;
/** One straight arm: `len` cubes added along ±axis from the previous corner. */
export type Arm = { axis: Axis; sign: Sign; len: number };
/** Integer cube position (min corner). */
export type Cell = [number, number, number];

export const cellKey = (c: readonly number[]) => `${c[0]},${c[1]},${c[2]}`;

/** The chain's cubes in path order, starting at the origin. */
export function cellsFromArms(arms: readonly Arm[]): Cell[] {
  const out: Cell[] = [[0, 0, 0]];
  let cur: Cell = [0, 0, 0];
  for (const a of arms) {
    for (let s = 0; s < a.len; s++) {
      const next: Cell = [cur[0], cur[1], cur[2]];
      next[a.axis] += a.sign;
      out.push(next);
      cur = next;
    }
  }
  return out;
}

export const cubeCount = (arms: readonly Arm[]) => 1 + arms.reduce((s, a) => s + a.len, 0);

/** Arm lengths, sorted (the multiset every option must share). */
export const armMultiset = (arms: readonly Arm[]) => arms.map((a) => a.len).sort((x, y) => x - y);

/**
 * Recover the arms from a path of cells (consecutive cells face-adjacent).
 * Throws if the path is broken — used by tests to re-derive what is drawn.
 */
export function armsFromCells(cells: readonly Cell[]): Arm[] {
  const arms: Arm[] = [];
  for (let i = 1; i < cells.length; i++) {
    const d = [0, 1, 2].map((k) => cells[i]![k]! - cells[i - 1]![k]!);
    const axis = d.findIndex((v) => v !== 0) as Axis;
    if (axis < 0 || d.reduce((s, v) => s + Math.abs(v), 0) !== 1) throw new Error('cells are not a chain');
    const sign = d[axis]! as Sign;
    const last = arms[arms.length - 1];
    if (last && last.axis === axis && last.sign === sign) last.len++;
    else arms.push({ axis, sign, len: 1 });
  }
  return arms;
}

/** Index of the arm each cube belongs to (corner cubes belong to the arm that ends there; cube 0 to arm 0). */
export function armOfCube(arms: readonly Arm[]): number[] {
  const out = [0];
  arms.forEach((a, i) => {
    for (let s = 0; s < a.len; s++) out.push(i);
  });
  return out;
}

/** Cube indices of the two chain ends and every corner. */
export function endAndCornerCubes(arms: readonly Arm[]): { ends: number[]; corners: number[] } {
  const corners: number[] = [];
  let idx = 0;
  for (let i = 0; i < arms.length - 1; i++) {
    idx += arms[i]!.len;
    corners.push(idx);
  }
  return { ends: [0, cubeCount(arms) - 1], corners };
}

/**
 * Readability rules for a drawable arm figure:
 *  - consecutive arms are perpendicular, every arm has ≥1 cube;
 *  - the chain never revisits a cube;
 *  - cubes 3 apart along the chain never share a face or an edge, and cubes
 *    ≥4 apart keep at least one cube-width gap — so arms never touch each other.
 */
export function isReadable(arms: readonly Arm[]): boolean {
  for (let i = 0; i < arms.length; i++) {
    if (arms[i]!.len < 1) return false;
    if (i > 0 && arms[i]!.axis === arms[i - 1]!.axis) return false;
  }
  const cells = cellsFromArms(arms);
  const seen = new Set<string>();
  for (const c of cells) {
    const k = cellKey(c);
    if (seen.has(k)) return false;
    seen.add(k);
  }
  for (let i = 0; i < cells.length; i++) {
    for (let j = i + 3; j < cells.length; j++) {
      const a = cells[i]!;
      const b = cells[j]!;
      const d2 = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      if (j - i === 3 ? d2 < 3 : d2 < 4) return false;
    }
  }
  return true;
}

export const spansThreeAxes = (arms: readonly Arm[]) => new Set(arms.map((a) => a.axis)).size === 3;

// ---- Lattice transforms ----------------------------------------------------

/** A signed permutation: output[k] = sign[k] · input[perm[k]]. */
export type LatticeMap = { perm: [Axis, Axis, Axis]; sign: [Sign, Sign, Sign]; det: Sign };

function permParity(p: readonly number[]): Sign {
  let inv = 0;
  for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (p[i]! > p[j]!) inv++;
  return inv % 2 === 0 ? 1 : -1;
}

const PERMS: [Axis, Axis, Axis][] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

/** All 48 signed permutations (24 proper rotations + 24 improper). */
export const ALL_MAPS: LatticeMap[] = (() => {
  const out: LatticeMap[] = [];
  for (const perm of PERMS)
    for (let m = 0; m < 8; m++) {
      const sign: [Sign, Sign, Sign] = [m & 1 ? -1 : 1, m & 2 ? -1 : 1, m & 4 ? -1 : 1];
      const det = (permParity(perm) * sign[0] * sign[1] * sign[2]) as Sign;
      out.push({ perm, sign, det });
    }
  return out;
})();

/** The 24 proper rotations of the cube. */
export const ROTATIONS: LatticeMap[] = ALL_MAPS.filter((m) => m.det === 1);

export function applyMap(m: LatticeMap, c: readonly number[]): Cell {
  return [m.sign[0] * c[m.perm[0]]!, m.sign[1] * c[m.perm[1]]!, m.sign[2] * c[m.perm[2]]!];
}

/** Cells translated so the minimum corner is at the origin, sorted, as a string. */
function normalizedKey(cells: readonly Cell[]): string {
  let mx = Infinity;
  let my = Infinity;
  let mz = Infinity;
  for (const c of cells) {
    mx = Math.min(mx, c[0]);
    my = Math.min(my, c[1]);
    mz = Math.min(mz, c[2]);
  }
  return cells
    .map((c) => cellKey([c[0] - mx, c[1] - my, c[2] - mz]))
    .sort()
    .join(';');
}

/** Shape key invariant under the 24 proper rotations (mirror images differ). */
export function rotationKey(cells: readonly Cell[]): string {
  let best = '';
  for (const r of ROTATIONS) {
    const k = normalizedKey(cells.map((c) => applyMap(r, c)));
    if (best === '' || k < best) best = k;
  }
  return best;
}

/** True when some proper rotation (plus translation) carries a onto b. */
export function congruent(a: readonly Cell[], b: readonly Cell[]): boolean {
  if (a.length !== b.length) return false;
  return rotationKey(a) === rotationKey(b);
}

/** Number of proper rotations mapping the shape onto itself (1 = no symmetry). */
export function symmetryOrder(cells: readonly Cell[]): number {
  const own = normalizedKey(cells);
  return ROTATIONS.filter((r) => normalizedKey(cells.map((c) => applyMap(r, c))) === own).length;
}

// ---- Operations that keep the cube count and the arm-length multiset --------

/** Mirror image: reflect in the plane x = 0. */
export function mirrorArms(arms: readonly Arm[]): Arm[] {
  return arms.map((a) => (a.axis === 0 ? { ...a, sign: (-a.sign) as Sign } : { ...a }));
}

/** Direction of ±axis turned a quarter turn (right-handed) about `about`. */
function quarterTurn(dir: { axis: Axis; sign: Sign }, about: Axis): { axis: Axis; sign: Sign } {
  if (dir.axis === about) return dir;
  // +90° about axis b maps e_{b+1} → e_{b+2} and e_{b+2} → −e_{b+1}.
  const b1 = ((about + 1) % 3) as Axis;
  const b2 = ((about + 2) % 3) as Axis;
  if (dir.axis === b1) return { axis: b2, sign: dir.sign };
  return { axis: b1, sign: (-dir.sign) as Sign };
}

/**
 * Bend at the middle arm `k` (1 … n−2): everything after arm k turns `quarters`
 * quarter turns about arm k's axis — the chain turns another way at that arm.
 */
export function bendArms(arms: readonly Arm[], k: number, quarters: 1 | 2 | 3): Arm[] {
  const about = arms[k]!.axis;
  return arms.map((a, i) => {
    if (i <= k) return { ...a };
    let d: { axis: Axis; sign: Sign } = { axis: a.axis, sign: a.sign };
    for (let q = 0; q < quarters; q++) d = quarterTurn(d, about);
    return { ...a, ...d };
  });
}

/** Swap the lengths of arms i and j. */
export function swapArmLengths(arms: readonly Arm[], i: number, j: number): Arm[] {
  const out = arms.map((a) => ({ ...a }));
  out[i]!.len = arms[j]!.len;
  out[j]!.len = arms[i]!.len;
  return out;
}

/**
 * Move the last arm to the other end of the chain, sticking out of the first
 * cube in direction `dir` (perpendicular to the first arm).
 */
export function moveEndArm(arms: readonly Arm[], dir: { axis: Axis; sign: Sign }): Arm[] {
  const last = arms[arms.length - 1]!;
  return [{ axis: dir.axis, sign: (-dir.sign) as Sign, len: last.len }, ...arms.slice(0, -1).map((a) => ({ ...a }))];
}

export type VariantOp = 'bend' | 'swap' | 'move';
export type Variant = { op: VariantOp; arms: Arm[] };

/** Every readable one-step structural variant (same cube count, same arm-length multiset). */
export function structuralVariants(arms: readonly Arm[], ops: readonly VariantOp[]): Variant[] {
  const out: Variant[] = [];
  const n = arms.length;
  if (ops.includes('bend'))
    for (let k = 1; k <= n - 2; k++)
      for (const q of [1, 2, 3] as const) out.push({ op: 'bend', arms: bendArms(arms, k, q) });
  if (ops.includes('swap'))
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++)
        if (arms[i]!.len !== arms[j]!.len) out.push({ op: 'swap', arms: swapArmLengths(arms, i, j) });
  if (ops.includes('move')) {
    const a0 = arms[0]!.axis;
    for (const axis of [0, 1, 2] as Axis[])
      if (axis !== a0) for (const sign of [1, -1] as Sign[]) out.push({ op: 'move', arms: moveEndArm(arms, { axis, sign }) });
  }
  return out.filter((v) => isReadable(v.arms));
}

// ---- Review diff -----------------------------------------------------------

/**
 * Best alignment of `cells` onto `ref` over all 48 lattice maps (rotations and
 * reflections; or only one `family`) plus translation. Returns the indices of `cells` that are not
 * covered by `ref` and whether the best alignment needs a reflection.
 * Ties prefer a proper rotation.
 */
export function bestAlignment(
  cells: readonly Cell[],
  ref: readonly Cell[],
  family: 'proper' | 'improper' | 'any' = 'any',
): { changed: number[]; mirrored: boolean } {
  const refSet = new Set(ref.map(cellKey));
  let best = { overlap: -1, changed: [] as number[], mirrored: false };
  const improper = ALL_MAPS.filter((m) => m.det === -1);
  const maps = family === 'proper' ? ROTATIONS : family === 'improper' ? improper : [...ROTATIONS, ...improper];
  for (const m of maps) {
    const t = cells.map((c) => applyMap(m, c));
    const tried = new Set<string>();
    for (const a of t)
      for (const b of ref) {
        const off: Cell = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const ok = cellKey(off);
        if (tried.has(ok)) continue;
        tried.add(ok);
        const changed: number[] = [];
        t.forEach((c, i) => {
          if (!refSet.has(cellKey([c[0] + off[0], c[1] + off[1], c[2] + off[2]]))) changed.push(i);
        });
        const overlap = t.length - changed.length;
        if (overlap > best.overlap) best = { overlap, changed, mirrored: m.det === -1 };
      }
  }
  return { changed: best.changed, mirrored: best.mirrored };
}
