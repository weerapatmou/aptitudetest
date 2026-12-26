import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { Cell, Difficulty, Polycube } from '../types';
import { isChiral, normalize, orientations } from './polycube';
import { DIFFICULTY_SPEC } from './difficulty';
import { hiddenCellCount, renderSignature } from './iso';

/** Distinct fully-visible orientations (no hidden cube) of a solid. */
export function fullyVisibleOrientations(solid: Polycube): Polycube[] {
  const out: Polycube[] = [];
  const seenSig = new Set<string>();
  for (const o of orientations(solid)) {
    if (hiddenCellCount(o) !== 0) continue;
    const sig = renderSignature(o);
    if (seenSig.has(sig)) continue; // same picture — not a useful extra view
    seenSig.add(sig);
    out.push(o);
  }
  return out;
}

const OFFSETS: Cell[] = [
  { x: 1, y: 0, z: 0 },
  { x: -1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: -1, z: 0 },
  { x: 0, y: 0, z: 1 },
  { x: 0, y: 0, z: -1 },
];

function extent(cells: Cell[]): { x: number; y: number; z: number } {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (const c of cells) {
    minX = Math.min(minX, c.x);
    maxX = Math.max(maxX, c.x);
    minY = Math.min(minY, c.y);
    maxY = Math.max(maxY, c.y);
    minZ = Math.min(minZ, c.z);
    maxZ = Math.max(maxZ, c.z);
  }
  return { x: maxX - minX + 1, y: maxY - minY + 1, z: maxZ - minZ + 1 };
}

/** Grow a connected polycube of `count` cells within a `maxDim` cube. */
function grow(rng: Rng, count: number, maxDim: number): Polycube | null {
  const cells: Cell[] = [{ x: 0, y: 0, z: 0 }];
  const set = new Set<string>(['0,0,0']);
  let attempts = 0;
  while (cells.length < count && attempts < 400) {
    attempts++;
    const base = rng.pick(cells);
    const o = rng.pick(OFFSETS);
    const n = { x: base.x + o.x, y: base.y + o.y, z: base.z + o.z };
    const k = `${n.x},${n.y},${n.z}`;
    if (set.has(k)) continue;
    const trial = [...cells, n];
    const e = extent(trial);
    if (e.x > maxDim || e.y > maxDim || e.z > maxDim) continue;
    cells.push(n);
    set.add(k);
  }
  return cells.length === count ? normalize(cells) : null;
}

/**
 * A chiral base solid for the given difficulty, or null if this draw failed
 * (the caller retries with the same seeded rng, so a seed replays exactly).
 * Chirality guarantees the mirror distractor is genuinely different (not
 * secretly a rotation); a flat shape can always be flipped over, so chiral
 * solids are always truly 3D.
 */
export function generateBase(difficulty: Difficulty, rng: Rng): Polycube | null {
  const spec = DIFFICULTY_SPEC[difficulty];
  for (let i = 0; i < 300; i++) {
    const solid = grow(rng, spec.cells, rng.pick(spec.maxDim));
    if (!solid) continue;
    if (!isChiral(solid)) continue;
    // Need ≥2 distinct fully-visible views so the reference and the correct
    // (re-oriented) choice can each show every cube while looking different.
    if (fullyVisibleOrientations(solid).length < 2) continue;
    return solid;
  }
  return null;
}
