// Board checks, on the raster (every tile filled at R×R):
// - each true pair is pixel-identical, and each number has exactly one
//   identical tile in group 2 (none for a lure);
// - any two shapes that are not (lure, twin) differ by ≥ otherMin px², with
//   ≥ otherCore px² of it at least ~1.1 px thick (a hair-line shift of a long
//   edge has area but cannot be seen);
// - a lure differs from its twin within [lureMin, lureMax] (≥ lureCore thick), and every other
//   shape in the other group is ≥ nnMargin × farther (its nearest neighbour
//   across the groups is its twin);
// - no two tiles in a group are identical; every outline passes the
//   geometry gates.

import { LEVELS } from './difficulty';
import { shapeOk, shapePolygon } from './shapes/geom';
import { coreDiffPx, diffCount, diffPx, rasterize, type Raster } from './shapes/raster';
import { GRID_N, LETTERS, LURES_PER_GROUP, PAIRS, type Board } from './types';

const rasterCache = new WeakMap<Board, Raster[]>();

/** One raster per unique shape of the board. */
export function boardRasters(b: Board): Raster[] {
  let r = rasterCache.get(b);
  if (!r) {
    r = b.shapes.map((s) => rasterize(shapePolygon(s)));
    rasterCache.set(b, r);
  }
  return r;
}

/** Differing area (phone px²) of each lure against its twin, in `b.lures` order. */
export function lureDiffs(b: Board): number[] {
  const r = boardRasters(b);
  return b.lures.map((l) => diffPx(r[l.shape]!, r[l.twin]!));
}

/** Differing area matrix over the unique shapes, phone px². */
export function diffMatrix(b: Board): number[][] {
  const r = boardRasters(b);
  const n = r.length;
  const m = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = diffPx(r[i]!, r[j]!);
      m[i]![j] = d;
      m[j]![i] = d;
    }
  return m;
}

/** Every problem with a board; empty = valid. */
export function checkBoard(b: Board): string[] {
  const L = LEVELS[b.level];
  const out: string[] = [];
  if (b.g1.length !== GRID_N || b.g2.length !== GRID_N) out.push('grid size');
  if (b.g1.some((t, k) => t.label !== String(k + 1))) out.push('group 1 captions');
  if (b.g2.some((t, k) => t.label !== LETTERS[k])) out.push('group 2 captions');
  if (b.pairs.length !== PAIRS) out.push('pair count');
  if (b.lures.length !== 2 * LURES_PER_GROUP) out.push('lure count');
  for (const g of [1, 2] as const) if (b.lures.filter((l) => l.group === g).length !== LURES_PER_GROUP) out.push(`group ${g} lures`);
  if (new Set(b.lures.map((l) => l.twin)).size !== b.lures.length) out.push('two lures share a twin');
  if (out.length) return out;

  for (const [i, s] of b.shapes.entries()) if (!shapeOk(s)) out.push(`shape ${i} fails the geometry gates`);

  const r = boardRasters(b);
  const D = diffMatrix(b);
  const twinOf = new Map(b.lures.map((l) => [l.shape, l.twin]));
  const isTwinPair = (i: number, j: number) => twinOf.get(i) === j || twinOf.get(j) === i;

  // Answers: each g1 tile's pixel-identical tiles in g2.
  for (const t of b.g1) {
    const same = b.g2.filter((u) => diffCount(r[t.shape]!, r[u.shape]!) === 0).map((u) => u.label);
    const want = b.pairs.find((p) => String(p.num) === t.label);
    const exp = want ? [want.letter] : [];
    if (same.join() !== exp.join()) out.push(`tile ${t.label}: identical to [${same.join()}] in group 2, expected [${exp.join()}]`);
  }

  // All shape pairs.
  const n = b.shapes.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const d = D[i]![j]!;
      const core = coreDiffPx(r[i]!, r[j]!);
      if (isTwinPair(i, j)) {
        if (d < L.lureMin || d > L.lureMax) out.push(`lure ${i}/${j}: ${d.toFixed(1)} px² outside [${L.lureMin}, ${L.lureMax}]`);
        if (core < L.lureCore) out.push(`lure ${i}/${j}: difference too thin (${core.toFixed(1)} px² thick)`);
      } else {
        if (d < L.otherMin) out.push(`shapes ${i}/${j}: only ${d.toFixed(1)} px² apart`);
        if (core < L.otherCore) out.push(`shapes ${i}/${j}: difference too thin (${core.toFixed(1)} px² thick)`);
      }
    }

  // Nearest neighbour across groups.
  for (const l of b.lures) {
    const other = (l.group === 1 ? b.g2 : b.g1).map((t) => t.shape);
    const dt = D[l.shape]![l.twin]!;
    if (!other.includes(l.twin)) out.push(`lure ${l.shape}: twin not in the other group`);
    for (const x of other) {
      if (x === l.twin) continue;
      if (D[l.shape]![x]! < L.nnMargin * dt) out.push(`lure ${l.shape}: ${x} is nearly as close as its twin`);
    }
  }
  return out;
}
