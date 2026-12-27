// Exact tiling search: can these pieces, turned (and, only if allowed,
// flipped), cover the target with no gap and no overlap?
//
// Why searching lattice placements is complete — i.e. why "no lattice
// tiling" proves "no tiling at any angle or offset":
//  1. Every edge of the target and of every piece runs in a direction that is
//     a multiple of 60°. Group the pieces of any tiling by their turn angle
//     mod 60°. Where two pieces (or a piece and the target's rim) share a
//     stretch of boundary their edges are collinear, so their groups agree.
//     A group other than "0 mod 60°" would therefore be a region whose rim
//     touches nothing outside it — impossible. So every piece is turned by a
//     multiple of 60°.
//  2. Fill in order: the lowest, then leftmost, uncovered point of the region
//     still empty is one of its corners, and the piece covering it has a
//     corner exactly there. By induction from the target (all corners on
//     lattice points), every piece is placed with a lattice corner on a
//     lattice point and a 60°-multiple turn — a lattice placement.
// Hence an exact cover of the target's unit triangles is the whole question.

import { cellKey, cellOrder, isUp, mirror, normalize, rotKey, rotate, type Cell } from './lattice';

export type Placement = {
  /** Index of the piece in the input list. */
  piece: number;
  /** Turn in 60° steps (counter-clockwise, lattice coords), applied before any shift. */
  turn: number;
  mirrored: boolean;
  /** The cells it covers in the target frame. */
  cells: Cell[];
};

type Orientation = { turn: number; mirrored: boolean; cells: Cell[] };

function orientations(cells: readonly Cell[], allowMirror: boolean): Orientation[] {
  const seen = new Set<string>();
  const out: Orientation[] = [];
  for (const m of allowMirror ? [false, true] : [false]) {
    const src = m ? mirror(cells) : cells;
    for (let k = 0; k < 6; k++) {
      const n = normalize(rotate(src, k));
      const s = n.map((c) => `${c[0]},${c[1]}`).join(';');
      if (seen.has(s)) continue;
      seen.add(s);
      out.push({ turn: k, mirrored: m, cells: n });
    }
  }
  return out;
}

/**
 * One tiling of `target` by all of `pieces` (each used exactly once), or null
 * if none exists. Pieces are turned freely; mirrored only when `allowMirror`.
 */
export function findTiling(
  target: readonly Cell[],
  pieces: ReadonlyArray<readonly Cell[]>,
  allowMirror = false,
): Placement[] | null {
  const total = pieces.reduce((s, p) => s + p.length, 0);
  if (total !== target.length) return null;
  const targetSet = new Set(target.map(cellKey));
  if (targetSet.size !== target.length) return null;
  const order = target.slice().sort(cellOrder);

  // Identical pieces are interchangeable: try each shape once per step.
  const groups = new Map<string, number[]>();
  pieces.forEach((p, i) => {
    const k = allowMirror ? [rotKey(p), rotKey(mirror(p))].sort()[0]! : rotKey(p);
    const g = groups.get(k);
    if (g) g.push(i);
    else groups.set(k, [i]);
  });
  const shapes = [...groups.values()].map((idx) => ({
    idx,
    left: idx.length,
    orients: orientations(pieces[idx[0]!]!, allowMirror),
  }));

  const covered = new Set<number>();
  const placed: Placement[] = [];
  let cursor = 0;

  const solve = (): boolean => {
    while (cursor < order.length && covered.has(cellKey(order[cursor]!))) cursor++;
    if (cursor === order.length) return true;
    const anchor = order[cursor]!;
    const saved = cursor;
    for (const s of shapes) {
      if (s.left === 0) continue;
      for (const o of s.orients) {
        // The covering piece's first cell (in fill order) must sit on the
        // anchor: every cell before the anchor is already covered.
        const first = o.cells[0]!;
        if (isUp(first) !== isUp(anchor)) continue;
        const du = anchor[0] - first[0], dv = anchor[1] - first[1];
        const cells = o.cells.map((c) => [c[0] + du, c[1] + dv] as Cell);
        let fits = true;
        for (const c of cells) {
          const k = cellKey(c);
          if (!targetSet.has(k) || covered.has(k)) {
            fits = false;
            break;
          }
        }
        if (!fits) continue;
        for (const c of cells) covered.add(cellKey(c));
        s.left--;
        placed.push({ piece: s.idx[s.idx.length - 1 - s.left]!, turn: o.turn, mirrored: o.mirrored, cells });
        if (solve()) return true;
        placed.pop();
        s.left++;
        for (const c of cells) covered.delete(cellKey(c));
        cursor = saved;
      }
    }
    return false;
  };

  return solve() ? placed : null;
}

export const canTile = (target: readonly Cell[], pieces: ReadonlyArray<readonly Cell[]>, allowMirror = false) =>
  findTiling(target, pieces, allowMirror) !== null;

/** Count tilings up to `cap` (used by tests to show the search is exhaustive). */
export function countTilings(
  target: readonly Cell[],
  pieces: ReadonlyArray<readonly Cell[]>,
  cap = 1000,
): number {
  const targetSet = new Set(target.map(cellKey));
  const order = target.slice().sort(cellOrder);
  const orients = pieces.map((p) => orientations(p, false));
  const used = pieces.map(() => false);
  const covered = new Set<number>();
  let count = 0;
  const go = (cursor: number): void => {
    if (count >= cap) return;
    while (cursor < order.length && covered.has(cellKey(order[cursor]!))) cursor++;
    if (cursor === order.length) {
      count++;
      return;
    }
    const anchor = order[cursor]!;
    for (let i = 0; i < pieces.length; i++) {
      if (used[i]) continue;
      for (const o of orients[i]!) {
        const first = o.cells[0]!;
        if (isUp(first) !== isUp(anchor)) continue;
        const du = anchor[0] - first[0], dv = anchor[1] - first[1];
        const keys = o.cells.map((c) => cellKey([c[0] + du, c[1] + dv]));
        if (keys.some((k) => !targetSet.has(k) || covered.has(k))) continue;
        keys.forEach((k) => covered.add(k));
        used[i] = true;
        go(cursor);
        used[i] = false;
        keys.forEach((k) => covered.delete(k));
      }
    }
  };
  go(0);
  return count;
}
