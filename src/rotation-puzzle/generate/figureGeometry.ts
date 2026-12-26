import type { Figure, InternalElement, OuterShape, Pt, Polygon, Transform } from '../types';
import {
  bboxDiagonal,
  centroid,
  dist,
  distanceToPolygonEdge,
  outerEdgePoly,
  pointInPolygon,
  polygonBounds,
} from './geometry';
import {
  centreCloud,
  partNearAngles,
  partsDistanceAtLeast,
  partsFarAtAngles,
  sweepMargin,
  rotationInvariantPartsDistance,
  rotationInvariantPartsMirrorDistance,
} from './symmetry';
import { elementOutline, footprintRadius } from './primitives';
import { EDGE_GAP, PAIR_GAP } from './difficulty';

const OUTER_N = 160;
const ELEMENT_N = 32;

const outerCache = new WeakMap<OuterShape, Polygon>();

/** Densely sampled outline of the outer shape (cached per shape object). */
export function outerPoly(outer: OuterShape): Polygon {
  let p = outerCache.get(outer);
  if (!p) {
    p = outerEdgePoly(outer, OUTER_N);
    outerCache.set(outer, p);
  }
  return p;
}

export function outerDiag(outer: OuterShape): number {
  return bboxDiagonal(polygonBounds(outerPoly(outer)));
}

/** Free distance from `c` to the outline, or −1 when `c` is outside. */
export function clearanceAt(c: Pt, poly: Polygon): number {
  if (!pointInPolygon(c, poly)) return -1;
  return distanceToPolygonEdge(c, poly);
}

/** Does `el` sit fully inside the outline (with gap), at any self-rotation? */
export function elementInside(el: InternalElement, poly: Polygon): boolean {
  return clearanceAt(el.center, poly) >= footprintRadius(el.kind, el.size) + EDGE_GAP;
}

/** Are two elements far enough apart that they can never touch? */
export function elementsApart(a: InternalElement, b: InternalElement): boolean {
  return (
    dist(a.center, b.center) >=
    footprintRadius(a.kind, a.size) + footprintRadius(b.kind, b.size) + PAIR_GAP
  );
}

/** Every element inside the outline with clearance, and no two elements close. */
export function layoutValid(figure: Figure): boolean {
  const poly = outerPoly(figure.outer);
  const els = figure.internals;
  for (let i = 0; i < els.length; i++) {
    if (!elementInside(els[i]!, poly)) return false;
    for (let j = i + 1; j < els.length; j++) {
      if (!elementsApart(els[i]!, els[j]!)) return false;
    }
  }
  return true;
}

/**
 * The figure as drawn, split into corresponding parts — [outline, element 0,
 * element 1, …] — centred on the outline's centroid (a pivot every non-mirror
 * distractor shares with the original). `flipX` mirrors it (x → −x).
 */
export function figureParts(figure: Figure, flipX = false): Pt[][] {
  const outer = outerPoly(figure.outer);
  const pivot = centroid(outer);
  const parts: Pt[][] = [outer, ...figure.internals.map((el) => elementOutline(el, ELEMENT_N))];
  return parts.map((part) =>
    part.map((p) => {
      const x = p.x - pivot.x;
      return { x: flipX ? -x : x, y: p.y - pivot.y };
    }),
  );
}

/** Element outlines only, centred on their joint centroid. */
export function internalsParts(figure: Figure): Pt[][] {
  const parts = figure.internals.map((el) => elementOutline(el, ELEMENT_N));
  const c = centroid(parts.flat());
  return parts.map((part) => centreCloud(part, c));
}

/**
 * Rotation-invariant chirality of the whole figure (units): how far its
 * mirror image is from the closest rotation of itself, matching outline to
 * outline and each element to itself.
 */
export function figureChirality(figure: Figure): number {
  return rotationInvariantPartsMirrorDistance(figureParts(figure));
}

/** Same, for the internal elements alone (their layout and their own shapes). */
export function internalsChirality(figure: Figure): number {
  return rotationInvariantPartsMirrorDistance(internalsParts(figure));
}

/**
 * How different two displayed options look, whatever angle either is turned
 * to: min over α of the worst part-to-part Hausdorff distance. ~0 when one is
 * a pure rotation of the other. Both figures must have the same element count
 * and order (true for every distractor, which edits a clone in place).
 */
export function visualDistance(
  a: { figure: Figure; transform: Pick<Transform, 'flipX'> },
  b: { figure: Figure; transform: Pick<Transform, 'flipX'> },
): number {
  return rotationInvariantPartsDistance(
    figureParts(a.figure, a.transform.flipX),
    figureParts(b.figure, b.transform.flipX),
  ).distance;
}

/** Fast gate: is the figure's chirality at least `threshold` (units)? */
export function chiralityAtLeast(figure: Figure, threshold: number): boolean {
  return partsDistanceAtLeast(figureParts(figure), figureParts(figure, true), threshold);
}

/**
 * Chirality gate specialised to one outline: precomputes the few angles at
 * which the outline alone is a near-match for its mirror image; a figure
 * passes iff at each of those angles some element is clearly off. Exactly
 * equivalent to `chiralityAtLeast`, but each layout costs only element checks.
 */
export function chiralityGateFor(outer: OuterShape, threshold: number): (figure: Figure) => boolean {
  const poly = outerPoly(outer);
  const pivot = centroid(poly);
  const o = poly.map((p) => ({ x: p.x - pivot.x, y: p.y - pivot.y }));
  const m = o.map((p) => ({ x: -p.x, y: p.y }));
  let R = 0;
  for (const p of o) R = Math.max(R, Math.hypot(p.x, p.y));
  const need = threshold + sweepMargin(R);
  const angles = partNearAngles(o, m, need);
  return (figure: Figure) => {
    if (angles.length === 0) return true;
    const parts = figureParts(figure).slice(1);
    const mirrored = parts.map((p) => p.map((q) => ({ x: -q.x, y: q.y })));
    return partsFarAtAngles(parts, mirrored, need, angles);
  };
}

/** Fast gate: are the internal elements alone at least `threshold` chiral? */
export function internalsChiralityAtLeast(figure: Figure, threshold: number): boolean {
  const parts = internalsParts(figure);
  const mirrored = parts.map((p) => p.map((q) => ({ x: -q.x, y: q.y })));
  return partsDistanceAtLeast(parts, mirrored, threshold);
}

/** Fast gate: do two options differ by at least `threshold` at every relative angle? */
export function visuallyDistinct(
  a: { figure: Figure; transform: Pick<Transform, 'flipX'> },
  b: { figure: Figure; transform: Pick<Transform, 'flipX'> },
  threshold: number,
): boolean {
  return partsDistanceAtLeast(
    figureParts(a.figure, a.transform.flipX),
    figureParts(b.figure, b.transform.flipX),
    threshold,
  );
}

/** Half-size of a square viewBox centred on the origin that holds the figure at any angle. */
export function viewHalfFor(outer: OuterShape): number {
  let r = 0;
  for (const p of outerPoly(outer)) r = Math.max(r, Math.hypot(p.x, p.y));
  return Math.min(100, Math.max(72, Math.ceil(r + 8)));
}
