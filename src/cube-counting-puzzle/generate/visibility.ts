import type { Arrangement, Cell } from '../types';
import { cellKey } from './iso';
import { exposedFaces, isoUV, rasterize, type TileOwner, type TriKey } from './isoTiles';

/**
 * Screen-tile visibility for a cube stack: who owns each triangle of the
 * isometric grid in the drawing. Floor tiles of the footprint rectangle are
 * included (owner `f:x,y`) so an empty column whose floor is hidden is caught
 * too. Cube owners are `c:x,y,z`.
 */
export type StackTiles = Map<TriKey, TileOwner<string>>;

function heightAt(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= a.cols || y >= a.rows) return 0;
  return a.height[x]![y]!;
}

export function stackTiles(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>): StackTiles {
  const occupied = (c: { x: number; y: number; z: number }) =>
    c.z >= 0 && c.z < heightAt(a, c.x, c.y);
  const items: Array<{ cell: Cell; owner: string }> = [];
  for (let x = 0; x < a.cols; x++) {
    for (let y = 0; y < a.rows; y++) {
      // The floor tile is the top face of the virtual cell below the ground.
      items.push({ cell: { x, y, z: -1 }, owner: `f:${x},${y}` });
      const h = a.height[x]![y]!;
      for (let z = 0; z < h; z++) items.push({ cell: { x, y, z }, owner: `c:${cellKey(x, y, z)}` });
    }
  }
  return rasterize(exposedFaces(items, occupied));
}

/** Keys (`x,y,z`) of every cube that shows at least one screen triangle. */
export function visibleCellKeys(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>): Set<string> {
  const out = new Set<string>();
  for (const t of stackTiles(a).values()) {
    if (t.owner.startsWith('c:')) out.add(t.owner.slice(2));
  }
  return out;
}

/**
 * How many screen triangles (0–2) of each column's top surface are visible:
 * the top face of its highest cube, or the floor tile when the column is empty.
 * `tops[x][y]`.
 */
export function columnTopTriangles(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>): number[][] {
  const tops = Array.from({ length: a.cols }, () => new Array<number>(a.rows).fill(0));
  for (const t of stackTiles(a).values()) {
    if (t.face !== 'top') continue;
    const { x, y, z } = t.cell;
    if (z === heightAt(a, x, y) - 1) tops[x]![y]! += 1;
  }
  return tops;
}

/**
 * Every column's height can be read off the picture: each column top (or the
 * bare floor of an empty column) shows at least one triangle. When this holds,
 * every hidden cube is a support cube under a visible top, which is exactly
 * what the rules promise the solver.
 */
export function allColumnTopsVisible(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>): boolean {
  const tops = columnTopTriangles(a);
  for (let x = 0; x < a.cols; x++) for (let y = 0; y < a.rows; y++) if (tops[x]![y]! < 1) return false;
  return true;
}

/**
 * What the solver actually sees: per screen triangle, the face shading and the
 * projected outline it belongs to (two faces that project onto the same
 * rhombus are indistinguishable). Two stacks with the same signature draw the
 * same picture.
 */
export function drawingSignature(a: Pick<Arrangement, 'cols' | 'rows' | 'height'>): string {
  const parts: string[] = [];
  for (const [key, t] of stackTiles(a)) {
    if (t.owner.startsWith('f:')) {
      parts.push(`${key}=floor`);
    } else {
      const { u, v } = isoUV(t.cell);
      parts.push(`${key}=${t.face}@${u},${v}`);
    }
  }
  return parts.sort().join(';');
}
