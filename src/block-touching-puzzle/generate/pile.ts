// Woodpile builder: identical 3×1×1 bricks, parallel within a layer, the
// direction alternating layer by layer, every brick fully supported (all
// three cells on the floor or on a brick: no overhang, nothing floating).

import type { Rng } from '../../rotation-puzzle/generate/rng';
import { BRICK_LEN, type Axis, type Brick } from '../types';
import {
  buildOccupancy,
  footprint,
  layerAxis,
  overlaps,
  placementBox,
  placementCells,
  supportedCells,
  type Placement,
} from './geometry';
import type { LevelSpec } from './difficulty';

export function newBrick(id: number, p: Placement & { axis: Axis }): Brick {
  return {
    id,
    origin: { ...p.origin },
    axis: p.axis,
    label: '',
    target: false,
    labelAt: { x: 0, y: 0 },
    labelRoom: 0,
    touching: [],
  };
}

const SIDES = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
] as const;

/** Number of distinct bricks a placement would touch face-to-face. */
function touchCount(p: Placement, occ: Map<string, number>, sidesOnly = false): number {
  const ids = new Set<number>();
  const dirs = sidesOnly ? SIDES : [...SIDES, [0, 0, 1] as const, [0, 0, -1] as const];
  for (const c of placementCells(p)) {
    for (const [dx, dy, dz] of dirs) {
      const o = occ.get(`${c.x + dx},${c.y + dy},${c.z + dz}`);
      if (o !== undefined) ids.add(o);
    }
  }
  return ids.size;
}

function weightedPick<T>(items: T[], weights: number[], rng: Rng): T | null {
  const total = weights.reduce((s, w) => s + w, 0);
  if (!(total > 0)) return null;
  let r = rng.next() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i]!;
    if (r <= 0) return items[i]!;
  }
  return items[items.length - 1]!;
}

/** Weight bonus for a support brick lined up with its side neighbour. */
const ALIGN_BONUS = 5;

/** How strongly support bricks are pushed towards the camera. */
const STEP_OUT = 1.2;

/**
 * Is the placement inside the level's footprint limit together with `bricks`?
 * Width runs across the picture (x), depth away from the camera (y): a pile
 * that is too deep buries its back bricks.
 */
function fits(p: Placement, bricks: Brick[], spec: LevelSpec): boolean {
  const { lo, hi } = placementBox(p);
  if (bricks.length === 0) return true;
  const f = footprint(bricks);
  return (
    Math.max(f.x1, hi.x) - Math.min(f.x0, lo.x) <= spec.maxWidth &&
    Math.max(f.y1, hi.y) - Math.min(f.y0, lo.y) <= spec.maxDepth
  );
}

/**
 * Build one pile, top-down: the top layer first, then for each layer the
 * bricks that carry the one above (each needed cell covered by a brick at a
 * random offset, so the ends stagger), then extra bricks anywhere they are
 * fully supported and touch the pile. `back` is the horizontal direction away
 * from the camera; extra upper bricks lean that way so lower layers keep
 * visible treads (steps).
 */
export function buildPile(spec: LevelSpec, rng: Rng, back: { x: number; y: number }): Brick[] | null {
  const n = rng.int(spec.bricks[0], spec.bricks[1] + 1);
  const layers = rng.int(spec.layers[0], spec.layers[1] + 1);
  const baseAxis: Axis = rng.bool() ? 'x' : 'y';
  const bricks: Brick[] = [];
  const add = (p: Placement & { axis: Axis }) => bricks.push(newBrick(bricks.length, p));

  // Top layer: one brick at the origin.
  const top = layers - 1;
  add({ origin: { x: 0, y: 0, z: top }, axis: layerAxis(top, baseAxis) });

  // Carry each layer down to the floor.
  for (let z = top; z >= 1; z--) {
    const axis = layerAxis(z - 1, baseAxis);
    const d = axis === 'x' ? { x: 1, y: 0 } : { x: 0, y: 1 };
    const occ = buildOccupancy(bricks);
    const needed = rng.shuffle(
      bricks.filter((b) => b.origin.z === z).flatMap((b) => placementCells(b).map((c) => ({ ...c, z: z - 1 }))),
    );
    for (const c of needed) {
      if (occ.has(`${c.x},${c.y},${c.z}`)) continue;
      const opts: Placement[] = [];
      const w: number[] = [];
      for (let k = 0; k < BRICK_LEN; k++) {
        const p: Placement = { origin: { x: c.x - d.x * k, y: c.y - d.y * k, z: c.z }, axis };
        if (overlaps(p, occ) || !fits(p, bricks, spec)) continue;
        const covers = placementCells(p).filter((q) =>
          needed.some((m) => m.x === q.x && m.y === q.y && m.z === q.z),
        ).length;
        // Lining up with a side neighbour keeps the pile compact (fewer
        // bricks needed underneath); staggering shows more brick ends.
        const aligned = bricks.some(
          (b) =>
            b.origin.z === p.origin.z &&
            b.axis === axis &&
            (axis === 'x'
              ? b.origin.x === p.origin.x && Math.abs(b.origin.y - p.origin.y) === 1
              : b.origin.y === p.origin.y && Math.abs(b.origin.x - p.origin.x) === 1),
        );
        // Lower layers step out towards the camera, so each shows a tread
        // and the bricks underneath keep an end in view.
        const { lo, hi } = placementBox(p);
        const toCam = -(((lo.x + hi.x) / 2) * back.x + ((lo.y + hi.y) / 2) * back.y);
        opts.push(p);
        w.push(covers ** 4 * (aligned ? ALIGN_BONUS : 1) * Math.exp(STEP_OUT * toCam));
      }
      const pick = weightedPick(opts, w, rng);
      if (!pick) return null;
      add({ origin: pick.origin, axis });
      for (const q of placementCells(pick)) occ.set(`${q.x},${q.y},${q.z}`, bricks.length - 1);
    }
  }
  if (bricks.length > n) return null;

  // Extra bricks, lower layers favoured.
  while (bricks.length < n) {
    const occ = buildOccupancy(bricks);
    const f = footprint(bricks);
    const cands: Placement[] = [];
    const weights: number[] = [];
    for (let z = 0; z < layers; z++) {
      const axis = layerAxis(z, baseAxis);
      for (let x = f.x0 - BRICK_LEN; x <= f.x1; x++) {
        for (let y = f.y0 - BRICK_LEN; y <= f.y1; y++) {
          const p: Placement = { origin: { x, y, z }, axis };
          if (overlaps(p, occ)) continue;
          if (z > 0 && supportedCells(p, occ) < BRICK_LEN) continue;
          if (touchCount(p, occ) === 0) continue; // one connected pile
          if (!fits(p, bricks, spec)) continue;
          const sameLayer = touchCount(p, occ, true);
          const { lo, hi } = placementBox(p);
          const cx = (lo.x + hi.x) / 2;
          const cy = (lo.y + hi.y) / 2;
          const lean = z > 0 ? Math.exp(0.5 * (cx * back.x + cy * back.y)) : 1;
          cands.push(p);
          weights.push((0.5 + sameLayer) * lean * (layers - z));
        }
      }
    }
    const pick = weightedPick(cands, weights, rng);
    if (!pick) return null;
    add({ origin: pick.origin, axis: pick.axis as Axis });
  }

  // Normalise so the footprint starts at (0, 0).
  const f = footprint(bricks);
  for (const b of bricks) {
    b.origin.x -= f.x0;
    b.origin.y -= f.y0;
  }
  return bricks;
}
