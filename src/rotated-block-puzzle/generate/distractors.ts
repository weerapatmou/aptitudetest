import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { Cell, Polycube } from '../types';
import { DISTRACTOR_EXPLANATION } from '../types';
import {
  addBlock,
  canonicalKey,
  moveBlock,
  normalize,
  orientations,
  reflect,
  reflectAcross,
  removeBlock,
  ROTATIONS,
  transform,
  twoMoves,
} from './polycube';
import { hiddenCellCount } from './iso';
import type { DifficultySpec, Mutator } from './difficulty';

/** Does the solid have at least one orientation in which every cube is visible? */
function hasFullyVisibleView(solid: Polycube): boolean {
  return orientations(solid).some((o) => hiddenCellCount(o) === 0);
}

export type Distractor = { solid: Polycube; kind: Mutator };

function mutate(ref: Polycube, kind: Mutator, spec: DifficultySpec, rng: Rng): Polycube | null {
  switch (kind) {
    case 'mirror':
      return reflectAcross(ref, rng.pick(['x', 'y', 'z'] as const));
    case 'moved-block':
      return moveBlock(ref, rng, { local: spec.localMoves });
    case 'two-moves':
      return twoMoves(ref, rng);
    case 'added-block':
      return addBlock(ref, rng);
    case 'removed-block':
      return removeBlock(ref, rng);
  }
}

/**
 * Build one distractor per requested kind from `ref` (the reference pose), in
 * the reference's frame — the assembler then turns each one like the correct
 * card. Each is verified to be NOT a rotation of the original and rotation-
 * distinct from the mirror and every other distractor. Returns null when a
 * kind can't be built for this shape (the caller redraws the whole item; there
 * is no filler fallback).
 */
export function buildDistractors(
  ref: Polycube,
  kinds: Mutator[],
  spec: DifficultySpec,
  rng: Rng,
): Distractor[] | null {
  const out: Distractor[] = [];
  // Rotation-canonical keys already taken: the original and its mirror (so a
  // "moved" card can never secretly be the mirror).
  const seenCanon = new Set<string>([canonicalKey(ref), canonicalKey(reflect(ref))]);

  for (const kind of kinds) {
    let made: Polycube | null = null;
    for (let attempt = 0; attempt < 40 && !made; attempt++) {
      const m = mutate(ref, kind, spec, rng);
      if (!m) continue;
      const solid = normalize(m);
      if (spec.sameCount && solid.length !== ref.length) continue;
      const canon = canonicalKey(solid);
      if (kind === 'mirror') {
        // The mirror's key is reserved above; it only has to be drawable.
        if (out.some((d) => d.kind === 'mirror')) continue;
      } else if (seenCanon.has(canon)) continue;
      // A "two moves" card whose second move half-undid the first is really a
      // one-move card: the review highlights exactly the cubes that differ.
      if (kind === 'two-moves' && changedCells(solid, ref).length !== 2) continue;
      if (!hasFullyVisibleView(solid)) continue; // must be drawable with no hidden cube
      seenCanon.add(canon);
      made = solid;
    }
    if (!made) return null;
    out.push({ solid: made, kind });
  }
  return out;
}

export function explanationFor(kind: Mutator): string {
  return DISTRACTOR_EXPLANATION[kind];
}

/**
 * Cells of `shown` that don't line up with `original` under the best rotation +
 * translation (most cubes shared). For a one-block move this is the moved cube
 * in its new spot; for an added block, the extra cube. Used to highlight the
 * change in the review.
 */
export function changedCells(shown: Polycube, original: Polycube): Cell[] {
  const target = new Set(shown.map((c) => `${c.x},${c.y},${c.z}`));
  let bestCover: Set<string> | null = null;
  for (const m of ROTATIONS) {
    const o = normalize(transform(original, m));
    // Try every translation that maps some cell of `o` onto some cell of `shown`.
    const tried = new Set<string>();
    for (const a of o)
      for (const b of shown) {
        const dx = b.x - a.x,
          dy = b.y - a.y,
          dz = b.z - a.z;
        const tk = `${dx},${dy},${dz}`;
        if (tried.has(tk)) continue;
        tried.add(tk);
        const cover = new Set<string>();
        for (const c of o) {
          const k = `${c.x + dx},${c.y + dy},${c.z + dz}`;
          if (target.has(k)) cover.add(k);
        }
        if (!bestCover || cover.size > bestCover.size) bestCover = cover;
      }
  }
  const covered = bestCover ?? new Set<string>();
  return shown.filter((c) => !covered.has(`${c.x},${c.y},${c.z}`)).map((c) => ({ ...c }));
}
