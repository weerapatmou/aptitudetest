import type { Block, Pt, Vec3 } from '../types';
import { boxCells, buildOccupancy, cellKey } from './geometry';
import { project } from './projection';
import {
  exposedFaces,
  faceTriangles,
  rasterize,
  type FaceDir,
  type TileOwner,
  type TriKey,
} from '../../cube-counting-puzzle/generate/isoTiles';

/**
 * Exact rendering model for the block figure: every exposed unit face is cut
 * into the two isometric-grid triangles it covers, and each screen triangle
 * belongs to the nearest face (no painter's sort, so long beams can never paint
 * over a nearer neighbour). Owner = block id.
 */
export type BlockTiles = Map<TriKey, TileOwner<number> & { corners: [Vec3, Vec3, Vec3] }>;

export function blockTiles(blocks: Block[]): BlockTiles {
  const occ = buildOccupancy(blocks);
  const items: Array<{ cell: Vec3; owner: number }> = [];
  for (const b of blocks) for (const c of boxCells(b)) items.push({ cell: c, owner: b.id });
  const raw = rasterize(exposedFaces(items, (c) => occ.has(cellKey(c))));
  const out: BlockTiles = new Map();
  for (const [key, t] of raw) {
    const tri = faceTriangles(t.cell, t.face).find((x) => x.key === key)!;
    out.set(key, { ...t, corners: tri.corners });
  }
  return out;
}

/** Screen points of a tile triangle. */
export function tilePoints(corners: [Vec3, Vec3, Vec3]): [Pt, Pt, Pt] {
  return corners.map((c) => project(c)) as [Pt, Pt, Pt];
}

function uvKey(p: Vec3): [number, number] {
  return [p.x - p.y, p.x + p.y - 2 * p.z];
}

/** Key of the grid triangle across edge (p,q) from the triangle (p,q,r). */
export function neighbourAcross(p: Vec3, q: Vec3, r: Vec3): TriKey {
  const [pu, pv] = uvKey(p);
  const [qu, qv] = uvKey(q);
  const [ru, rv] = uvKey(r);
  // The far vertex reflects through the edge midpoint: r' = p + q − r.
  return `${2 * pu + 2 * qu - ru},${2 * pv + 2 * qv - rv}`;
}

export type EdgeKind = 'outline' | 'grid';
export type TileEdge = { a: Pt; b: Pt; kind: EdgeKind };

/**
 * Edges to stroke: a bold outline wherever the triangle on the other side
 * belongs to another block (or to nothing), and a thin grid line between two
 * different unit faces of the same block. The diagonal inside a unit face is
 * not drawn. Each edge is emitted once.
 */
export function tileEdges(tiles: BlockTiles): TileEdge[] {
  const out: TileEdge[] = [];
  const seen = new Set<string>();
  for (const [key, t] of tiles) {
    const [p0, p1, p2] = t.corners;
    const edges: Array<[Vec3, Vec3, Vec3]> = [
      [p0, p1, p2],
      [p1, p2, p0],
      [p2, p0, p1],
    ];
    for (const [p, q, r] of edges) {
      const nk = neighbourAcross(p, q, r);
      const pair = key < nk ? `${key}|${nk}` : `${nk}|${key}`;
      if (seen.has(pair)) continue;
      seen.add(pair);
      const n = tiles.get(nk);
      let kind: EdgeKind | null;
      if (!n || n.owner !== t.owner) kind = 'outline';
      else if (n.face !== t.face || cellKey(n.cell) !== cellKey(t.cell)) kind = 'grid';
      else kind = null;
      if (kind) out.push({ a: project(p), b: project(q), kind });
    }
  }
  return out;
}

export type UnitFace = { cell: Vec3; face: FaceDir };
export type LabelAnchor = UnitFace & { at: Pt };

export type BlockView = {
  /** Visible screen triangles (half a unit face each). */
  triangles: number;
  /** Unit faces fully visible (both triangles). */
  fullFaces: UnitFace[];
  /** Cells that show at least one triangle. */
  seenCells: Set<string>;
};

export function blockViews(blocks: Block[], tiles: BlockTiles): Map<number, BlockView> {
  const views = new Map<number, BlockView>();
  for (const b of blocks) views.set(b.id, { triangles: 0, fullFaces: [], seenCells: new Set() });
  const perFace = new Map<string, { n: number; owner: number; cell: Vec3; face: FaceDir }>();
  for (const t of tiles.values()) {
    const v = views.get(t.owner)!;
    v.triangles++;
    v.seenCells.add(cellKey(t.cell));
    const fk = `${cellKey(t.cell)}:${t.face}`;
    const e = perFace.get(fk);
    if (e) e.n++;
    else perFace.set(fk, { n: 1, owner: t.owner, cell: t.cell, face: t.face });
  }
  for (const e of perFace.values()) {
    if (e.n === 2) views.get(e.owner)!.fullFaces.push({ cell: e.cell, face: e.face });
  }
  return views;
}

function centroid(pts: Pt[]): Pt {
  const n = pts.length;
  return {
    x: pts.reduce((s, p) => s + p.x, 0) / n,
    y: pts.reduce((s, p) => s + p.y, 0) / n,
  };
}

/**
 * Where a block's letter goes, on the exact drawing. Candidates are flat
 * visible patches of the block: a pair of edge-sharing triangles on the same
 * face (one unit of area — a whole unit face scores best) or, failing that, a
 * single triangle (half a unit, still ≥ the 0.35-face minimum; the letter
 * fits its incircle). Patches surrounded by more of the same block win, so
 * the letter sits inside the block's largest visible region, never on a
 * boundary or a neighbour; top faces break ties. Null if the block shows
 * nothing at all.
 */
export function labelAnchor(block: Block, _view: BlockView, tiles: BlockTiles): LabelAnchor | null {
  let best: LabelAnchor | null = null;
  let bestScore = -Infinity;
  const own = [...tiles].filter(([, t]) => t.owner === block.id);
  const sameBlockAround = (key: TriKey): { n: number; pairs: TriKey[] } => {
    const t = tiles.get(key)!;
    const [p, q, r] = t.corners;
    let n = 0;
    const pairs: TriKey[] = [];
    for (const [a, b2, c] of [
      [p, q, r],
      [q, r, p],
      [r, p, q],
    ] as Array<[Vec3, Vec3, Vec3]>) {
      const nk = neighbourAcross(a, b2, c);
      const nt = tiles.get(nk);
      if (nt && nt.owner === block.id) {
        n++;
        if (nt.face === t.face) pairs.push(nk);
      }
    }
    return { n, pairs };
  };
  for (const [key, t] of own) {
    const around = sameBlockAround(key);
    const pts = tilePoints(t.corners);
    // Single-triangle patch.
    const single = around.n + (t.face === 'top' ? 0.5 : 0);
    if (single > bestScore) {
      bestScore = single;
      best = { cell: t.cell, face: t.face, at: centroid(pts) };
    }
    // Two-triangle patches.
    for (const nk of around.pairs) {
      const nt = tiles.get(nk)!;
      const full = cellKey(nt.cell) === cellKey(t.cell);
      const score =
        10 + (full ? 2 : 0) + around.n + sameBlockAround(nk).n + (t.face === 'top' ? 0.5 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = {
          cell: t.cell,
          face: t.face,
          at: centroid([centroid(pts), centroid(tilePoints(nt.corners))]),
        };
      }
    }
  }
  return best;
}
