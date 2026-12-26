import type { Block, Pt, Vec3 } from '../types';
import { boxCells, buildOccupancy, cellKey } from './geometry';
import { U } from './projection';
import { blockTiles, blockViews, labelAnchor, type BlockTiles } from './tiles';

/** Fraction of cells allowed to be hidden behind the front layer — caps figure depth. */
const MAX_HIDDEN_RATIO = 0.5;
/**
 * In this isometric projection the view direction (1,1,1) collapses to a single
 * screen point, so a cell at `c` is fully hidden iff some occupied cell sits at
 * `c + t·(1,1,1)` for t ≥ 1 (directly in front of it). A cell with nothing in
 * front is "front-most" and is guaranteed to show at least its hexagon centre —
 * i.e. the owning block is genuinely visible in the drawing.
 */
export function frontMostCellsByBlock(blocks: Block[]): Map<number, Vec3[]> {
  const occ = buildOccupancy(blocks);
  let maxX = 0;
  let maxY = 0;
  let maxZ = 0;
  for (const b of blocks) {
    maxX = Math.max(maxX, b.origin.x + b.size.x);
    maxY = Math.max(maxY, b.origin.y + b.size.y);
    maxZ = Math.max(maxZ, b.origin.z + b.size.z);
  }
  const result = new Map<number, Vec3[]>();
  for (const b of blocks) result.set(b.id, []);

  for (const b of blocks) {
    for (const c of boxCells(b)) {
      let hidden = false;
      for (let t = 1; ; t++) {
        const ahead: Vec3 = { x: c.x + t, y: c.y + t, z: c.z + t };
        if (ahead.x >= maxX || ahead.y >= maxY || ahead.z >= maxZ) break;
        if (occ.has(cellKey(ahead))) {
          hidden = true;
          break;
        }
      }
      if (!hidden) result.get(b.id)!.push(c);
    }
  }
  return result;
}

export function frontMostCellCount(blocks: Block[]): Map<number, number> {
  const cells = frontMostCellsByBlock(blocks);
  return new Map([...cells].map(([id, cs]) => [id, cs.length]));
}

/** Is this block elongated (a beam) rather than a unit cube? */
function isBeam(block: Block): boolean {
  return block.size.x > 1 || block.size.y > 1 || block.size.z > 1;
}

/** The two end cells of a beam (or the single cell of a cube). */
function endCells(block: Block): Vec3[] {
  const { origin: o, size: s } = block;
  return [o, { x: o.x + s.x - 1, y: o.y + s.y - 1, z: o.z + s.z - 1 }];
}

/** Minimum screen gap between two label anchors, in grid units. */
export const MIN_LABEL_GAP = 0.8;

/**
 * A layout is readable — and answerable from the single static view — when,
 * measured on the exact tile-ownership drawing:
 *  1. every block shows at least one unit of area (two triangles), so no block
 *     is hidden so well that its contacts cannot be inferred, and has a label
 *     patch of at least half a unit face,
 *  2. a beam shows at least two of its cells including one end cell, so its
 *     direction and (all blocks being congruent) its extent can be read,
 *  3. at most half of all cells are completely out of sight (keeps the figure
 *     shallow, so most contacts can be reasoned about),
 *  4. label anchors of different blocks are at least MIN_LABEL_GAP apart,
 *  5. no block could slide along the view ray (±(1,1,1)) to another resting
 *     place and leave the picture unchanged — true isometric drawings hide
 *     depth, so e.g. a ground cube at the back whose sides are covered looks
 *     exactly like a cube one layer up and one step forward.
 */
export function isReadable(blocks: Block[], tiles: BlockTiles = blockTiles(blocks)): boolean {
  const views = blockViews(blocks, tiles);
  let cellTotal = 0;
  let seenTotal = 0;
  const anchors: Pt[] = [];
  for (const b of blocks) {
    const v = views.get(b.id)!;
    const anchor = labelAnchor(b, v, tiles);
    if (!anchor || v.triangles < 2) return false;
    if (isBeam(b)) {
      if (v.seenCells.size < 2) return false;
      if (!endCells(b).some((c) => v.seenCells.has(cellKey(c)))) return false;
    }
    cellTotal += b.size.x * b.size.y * b.size.z;
    seenTotal += v.seenCells.size;
    anchors.push(anchor.at);
  }
  if (cellTotal > 0 && (cellTotal - seenTotal) / cellTotal > MAX_HIDDEN_RATIO) return false;
  for (let i = 0; i < anchors.length; i++) {
    for (let j = i + 1; j < anchors.length; j++) {
      const d = Math.hypot(anchors[i]!.x - anchors[j]!.x, anchors[i]!.y - anchors[j]!.y);
      if (d < MIN_LABEL_GAP * U) return false;
    }
  }
  return !hasDepthAmbiguity(blocks, tiles);
}

/** What the picture shows: per screen triangle, which block and which face. */
export function pictureSignature(tiles: BlockTiles): string {
  const parts: string[] = [];
  for (const [k, t] of tiles) parts.push(`${k}:${t.owner}:${t.face}`);
  return parts.sort().join(';');
}

/**
 * Could some block sit k steps nearer or farther along the view ray, still
 * resting on the ground or on another block, and draw the same picture? Then
 * its true position (and so its contacts) can't be read off the figure.
 */
export function hasDepthAmbiguity(blocks: Block[], tiles: BlockTiles = blockTiles(blocks)): boolean {
  const base = pictureSignature(tiles);
  for (const b of blocks) {
    const others = blocks.filter((o) => o.id !== b.id);
    const otherOcc = buildOccupancy(others);
    for (const k of [-3, -2, -1, 1, 2, 3]) {
      const origin = { x: b.origin.x + k, y: b.origin.y + k, z: b.origin.z + k };
      if (origin.z < 0) continue;
      const moved: Block = { ...b, origin };
      const cells = boxCells(moved);
      if (cells.some((c) => otherOcc.has(cellKey(c)))) continue;
      const rests = cells.some(
        (c) => c.z === 0 || otherOcc.has(cellKey({ x: c.x, y: c.y, z: c.z - 1 })),
      );
      if (!rests) continue;
      if (pictureSignature(blockTiles([...others, moved])) === base) return true;
    }
  }
  return false;
}
