import {
  ALL_INTERNAL_KINDS,
  type Difficulty,
  type FillStyle,
  type InternalElement,
  type InternalElementKind,
  type OuterShape,
  type Pt,
} from '../types';
import { pointInPolygon, distanceToPolygonEdge, polygonBounds } from './geometry';
import type { Rng } from './rng';
import { HANDED_KINDS, KIND_FAMILY, footprintRadius, type KindFamily } from './primitives';
import { LEVEL_SPEC, EDGE_GAP } from './difficulty';
import { elementsApart, outerPoly } from './figureGeometry';

/** Element count for a level (kept for callers; the level spec is the source). */
export function elementCountFor(d: Difficulty, _rng?: Rng): number {
  return LEVEL_SPEC[d].elements;
}

export type PlaceOpts = {
  count: number;
  /** Element size range in viewBox units. */
  sizeRange: [number, number];
  /** Minimum number of handed (chiral) elements. */
  minHanded: number;
};

export function placeOptsFor(d: Difficulty): PlaceOpts {
  const s = LEVEL_SPEC[d];
  return { count: s.elements, sizeRange: s.elementSize, minHanded: s.minHanded };
}

/** Candidate centres on a 4-unit grid, with their clearance to the outline. */
type Spot = { p: Pt; clearance: number };

const spotCache = new WeakMap<OuterShape, Spot[]>();

function spotsFor(outer: OuterShape): Spot[] {
  let spots = spotCache.get(outer);
  if (spots) return spots;
  const poly = outerPoly(outer);
  const bb = polygonBounds(poly);
  spots = [];
  const step = 4;
  for (let y = bb.minY + step / 2; y < bb.maxY; y += step) {
    for (let x = bb.minX + step / 2; x < bb.maxX; x += step) {
      const p = { x, y };
      if (!pointInPolygon(p, poly)) continue;
      const clearance = distanceToPolygonEdge(p, poly);
      if (clearance >= 10 + EDGE_GAP) spots.push({ p, clearance });
    }
  }
  spotCache.set(outer, spots);
  return spots;
}

/** Largest clearance any centre can have inside the outline (≈ inscribed radius). */
export function inscribedRadius(outer: OuterShape): number {
  let best = 0;
  for (const s of spotsFor(outer)) best = Math.max(best, s.clearance);
  return best;
}

const FILLS: Array<{ filled: boolean; fillStyle: FillStyle }> = [
  { filled: false, fillStyle: 'solid' },
  { filled: true, fillStyle: 'solid' },
  { filled: true, fillStyle: 'hatched' },
  { filled: true, fillStyle: 'dotted' },
];

/**
 * Place `count` elements fully inside the outline, each with clearance to the
 * edge and to every other element. Returns `null` when the outline cannot
 * host them — the caller then rejects the outline and tries another (there is
 * deliberately no "pile them in the middle" fallback).
 */
export function placeInternals(outer: OuterShape, opts: PlaceOpts, rng: Rng): InternalElement[] | null {
  const spots = spotsFor(outer);
  if (spots.length === 0) return null;
  const kinds = chooseKinds(opts.count, opts.minHanded, rng);
  const fills = rng.shuffle([...FILLS]);

  for (let restart = 0; restart < 6; restart++) {
    const placed: InternalElement[] = [];
    let ok = true;
    for (let i = 0; i < kinds.length; i++) {
      const kind = kinds[i]!;
      const size = rng.range(opts.sizeRange[0], opts.sizeRange[1]);
      const need = footprintRadius(kind, size) + EDGE_GAP;
      const usable = spots.filter((s) => s.clearance >= need + 1.5);
      let done = false;
      for (let attempt = 0; attempt < 60 && usable.length; attempt++) {
        const s = rng.pick(usable);
        const center = { x: s.p.x + rng.range(-1.5, 1.5), y: s.p.y + rng.range(-1.5, 1.5) };
        const fill = fills[i % fills.length]!;
        const el: InternalElement = {
          kind,
          center,
          size,
          filled: fill.filled,
          fillStyle: fill.fillStyle,
          rotation: rng.range(0, 360),
        };
        if (placed.some((o) => !elementsApart(el, o))) continue;
        placed.push(el);
        done = true;
        break;
      }
      if (!done) { ok = false; break; }
    }
    if (ok) return placed;
  }
  return null;
}

/**
 * Distinct kinds, at least `minHanded` of them handed, and no two from the
 * same non-handed family — so every pair of elements is clearly different
 * (a swap is always visible; circle vs hexagon never sit side by side).
 */
function chooseKinds(count: number, minHanded: number, rng: Rng): InternalElementKind[] {
  const chosen: InternalElementKind[] = [];
  // The first handed element is one whose own turn is unmistakable (used by
  // the "turned on its own" distractor); arrows/parallelograms turn subtly.
  const strong = rng.shuffle(['rightTriangle', 'lShape'] as InternalElementKind[]);
  const handed = [strong[0]!, ...rng.shuffle(HANDED_KINDS.filter((k) => k !== strong[0]))];
  for (let i = 0; i < Math.min(minHanded, count); i++) chosen.push(handed[i]!);
  const usedFamilies = new Set<KindFamily>();
  const pool = rng.shuffle(ALL_INTERNAL_KINDS.filter((k) => !chosen.includes(k)));
  for (const k of pool) {
    if (chosen.length >= count) break;
    const fam = KIND_FAMILY[k];
    if (fam !== 'handed' && usedFamilies.has(fam)) continue;
    if (fam === 'handed' && chosen.filter((c) => KIND_FAMILY[c] === 'handed').length >= 2) continue;
    usedFamilies.add(fam);
    chosen.push(k);
  }
  return rng.shuffle(chosen);
}
