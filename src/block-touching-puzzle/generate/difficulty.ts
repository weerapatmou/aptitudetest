import type { Difficulty, Vec3 } from '../types';

/**
 * Per-level spec. Difficulty climbs along the skill — holding a 3D stack in
 * mind and accounting for contacts you cannot see — not along clutter:
 *
 *   Easy   4–6 unit cubes, 2 layers (top/bottom contacts from the start), 3 targets
 *   Normal 5–7 beams of length 2–3, 2–3 layers, 3 targets
 *   Hard   7–9 beams of length 2–4, 3–4 layers, 4 targets
 *
 * Every figure fits a 6×6×4 box so labels stay legible.
 */
export type TierSpec = {
  blocks: [number, number];
  length: [number, number];
  layers: [number, number];
  targets: number;
  /** Max bounding box of the whole cluster, in cells. */
  box: Vec3;
  /** How many targets must touch a block on a face you cannot see (back or bottom). */
  hiddenContactTargets: number;
  /** The busiest target must touch at least this many faces. */
  minTopAnswer: number;
};

export const TIER_SPEC: Record<Difficulty, TierSpec> = {
  easy: {
    blocks: [4, 6],
    length: [1, 1],
    layers: [2, 2],
    targets: 3,
    box: { x: 6, y: 6, z: 4 },
    hiddenContactTargets: 1,
    minTopAnswer: 2,
  },
  normal: {
    blocks: [5, 7],
    length: [2, 3],
    layers: [2, 3],
    targets: 3,
    box: { x: 6, y: 6, z: 4 },
    hiddenContactTargets: 1,
    minTopAnswer: 3,
  },
  hard: {
    blocks: [7, 9],
    length: [2, 4],
    layers: [3, 4],
    targets: 4,
    box: { x: 6, y: 6, z: 4 },
    hiddenContactTargets: 2,
    minTopAnswer: 3,
  },
};
