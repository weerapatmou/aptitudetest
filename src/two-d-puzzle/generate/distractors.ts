import type { Difficulty, DistractorKind, Polygon, Pt } from '../types';
import { MIN_PIECE_AREA, recenter } from './notch';
import { maxRadius, scalePolygonAboutCentroid } from '../../matching-parts-puzzle/generate/layout';
import { isSimplePolygon, polyArea, shapeDistanceAtLeast } from '../../matching-parts-puzzle/generate/congruence';
import { centroid, reflectPolygon, rotatePoint } from '../../rotation-puzzle/generate/geometry';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { LEVELS, minDistinct, type LevelSpec } from '../difficulty';

export type RawDistractor = {
  /** Centred on its source piece's vertex centroid (the origin). */
  polygon: Polygon;
  kind: DistractorKind;
  explanation: string;
  /** Which correct piece it was derived from (−1 for an unrelated piece). */
  sourceIndex: number;
  /** The wrong piece laid over its source's true position in the gap (completed-shape coords). */
  overlay: Polygon;
};

const REDUNDANT_EXPL = 'A valid-looking piece that is not part of this gap at all.';

function pickKind(kinds: LevelSpec['kinds'], rng: Rng, used: Set<DistractorKind>): DistractorKind {
  // Prefer kinds not used yet in this question for variety.
  const pool = kinds.filter(([k]) => !used.has(k));
  const list = pool.length > 0 ? pool : kinds;
  const total = list.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [k, w] of list) {
    r -= w;
    if (r <= 0) return k;
  }
  return list[list.length - 1]![0];
}

/**
 * Build `n` wrong choices for the level, or null if the constraints can't be
 * met (the caller then retries the whole puzzle). Every wrong piece is
 *  - a simple polygon with area ≥ MIN_PIECE_AREA,
 *  - area-matched to its source piece (±5%) on normal / hard,
 *  - ≥ max(10, 0.18 · maxRadius) from every correct piece after the best
 *    rotation (so it cannot fit, and the difference is visible),
 *  - inside the card budget, and not a near-duplicate of another wrong piece.
 */
export function buildDistractors(
  correctPieces: Polygon[],
  n: number,
  rng: Rng,
  budget: number,
  difficulty: Difficulty = 'normal',
): RawDistractor[] | null {
  const spec = LEVELS[difficulty];
  const out: RawDistractor[] = [];
  const used = new Set<DistractorKind>();
  let guard = 0;
  while (out.length < n && guard++ < 120) {
    const kind = pickKind(spec.kinds, rng, used);
    const sourceIndex = rng.int(0, correctPieces.length);
    const truePiece = correctPieces[sourceIndex]!;
    const src = recenter(truePiece);
    const raw = buildOne(kind, src, rng, spec);
    if (!raw) continue;
    let poly = raw.polygon;
    if (spec.areaMatch !== null) {
      const target = polyArea(src) * (1 + (rng.next() * 2 - 1) * spec.areaMatch);
      poly = scalePolygonAboutCentroid(poly, Math.sqrt(target / polyArea(poly)));
    }
    poly = clampToBudget(poly, budget);
    if (!isSimplePolygon(poly)) continue;
    if (polyArea(poly) < MIN_PIECE_AREA) continue;
    if (spec.areaMatch !== null && Math.abs(polyArea(poly) / polyArea(src) - 1) > spec.areaMatch + 0.005) continue;
    // Must not fit and must look different from every correct piece.
    if (!correctPieces.every((cp) => shapeDistanceAtLeast(poly, cp, minDistinct(maxRadius(cp))))) continue;
    // …and must not duplicate another wrong piece.
    if (!out.every((d) => shapeDistanceAtLeast(poly, d.polygon, 8))) continue;
    const c = centroid(truePiece);
    out.push({
      polygon: poly,
      kind: raw.kind,
      explanation: raw.explanation,
      sourceIndex: raw.kind === 'redundant' ? -1 : sourceIndex,
      overlay: poly.map((p) => ({ x: p.x + c.x, y: p.y + c.y })),
    });
    used.add(raw.kind);
  }
  return out.length === n ? out : null;
}

type Built = { polygon: Polygon; kind: DistractorKind; explanation: string };

function buildOne(kind: DistractorKind, src: Polygon, rng: Rng, spec: LevelSpec): Built | null {
  switch (kind) {
    case 'scale-error': {
      const big = rng.bool();
      const s = big ? 1.3 + rng.next() * 0.15 : 0.58 + rng.next() * 0.1;
      return {
        polygon: scalePolygonAboutCentroid(src, s),
        kind,
        explanation: big
          ? 'Right shape, but clearly too big — it would overflow the gap.'
          : 'Right shape, but clearly too small — it would leave a gap.',
      };
    }
    case 'proportion': {
      const wide = rng.bool();
      const sx = wide ? 1.45 + rng.next() * 0.25 : 0.62;
      const sy = wide ? 0.72 : 1.5;
      return {
        polygon: stretch(src, sx, sy),
        kind,
        explanation: 'Stretched out of proportion — its sides no longer match the gap.',
      };
    }
    case 'mirror-only':
      return {
        polygon: reflectPolygon(src, 'y').reverse(),
        kind,
        explanation: 'A mirror image — it would only fit if flipped, but pieces may only be rotated.',
      };
    case 'overlap':
      return {
        polygon: bumpEdge(src, rng, +1),
        kind,
        explanation: 'A bump juts out of one edge — it would overlap the main shape.',
      };
    case 'gap-short':
      return {
        polygon: bumpEdge(src, rng, -1),
        kind,
        explanation: 'A notch is cut into one edge — it would leave a gap when placed.',
      };
    case 'angle-mismatch': {
      const deg = spec.angle[0] + rng.next() * (spec.angle[1] - spec.angle[0]);
      const poly = turnCorner(src, rng, deg);
      if (!poly) return null;
      return {
        polygon: poly,
        kind,
        explanation: `One corner is about ${Math.round(deg)}° off — it cannot seat against the gap's edges.`,
      };
    }
    case 'incompatible-cut': {
      const f = spec.edge[0] + rng.next() * (spec.edge[1] - spec.edge[0]);
      const longer = rng.bool();
      const poly = stretchOneEdge(src, rng, longer ? 1 + f : 1 - f);
      if (!poly) return null;
      return {
        polygon: poly,
        kind,
        explanation: `One edge is ${Math.round(f * 100)}% ${longer ? 'longer' : 'shorter'} — it won't line up with the gap.`,
      };
    }
    case 'redundant':
    default:
      return { polygon: freshPiece(src, rng), kind: 'redundant', explanation: REDUNDANT_EXPL };
  }
}

// ---- geometry mutations ----

/**
 * Edge indices, longest first (the top two shuffled): a corner turned or an
 * edge stretched on a long edge gives a difference that is big enough to see.
 */
function longEdgesFirst(poly: Polygon, rng: Rng): number[] {
  const n = poly.length;
  const idx = Array.from({ length: n }, (_, i) => i);
  const len = (i: number) => {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    return Math.hypot(b.x - a.x, b.y - a.y);
  };
  idx.sort((p, q) => len(q) - len(p));
  if (n >= 2 && rng.bool()) [idx[0], idx[1]] = [idx[1]!, idx[0]!];
  return idx;
}

/** Uniformly scale a polygon down about its centroid if it exceeds the budget radius. */
function clampToBudget(poly: Polygon, budget: number): Polygon {
  const r = maxRadius(poly);
  if (r <= budget || r < 1e-6) return poly;
  return scalePolygonAboutCentroid(poly, (budget / r) * 0.99);
}

function stretch(poly: Polygon, sx: number, sy: number): Polygon {
  const c = centroid(poly);
  return poly.map((p) => ({ x: c.x + (p.x - c.x) * sx, y: c.y + (p.y - c.y) * sy }));
}

/** Insert a vertex at a random edge's midpoint, displaced perpendicular by ±(share of the piece). */
function bumpEdge(poly: Polygon, rng: Rng, sign: number): Polygon {
  const n = poly.length;
  const i = rng.int(0, n);
  const a = poly[i]!;
  const b = poly[(i + 1) % n]!;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  let nx = -dy / len;
  let ny = dx / len;
  const mid: Pt = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  // Orient the normal outward, so sign +1 = bump and −1 = notch whatever the winding.
  const c = centroid(poly);
  if (nx * (mid.x - c.x) + ny * (mid.y - c.y) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const off = sign * Math.max(16, (0.28 + rng.next() * 0.14) * maxRadius(poly));
  const v: Pt = { x: mid.x + nx * off, y: mid.y + ny * off };
  const out = poly.slice();
  out.splice(i + 1, 0, v);
  return out;
}

/** Rotate vertex i+1 about vertex i by ±deg — the corner at i opens or closes by `deg`. */
function turnCorner(poly: Polygon, rng: Rng, deg: number): Polygon | null {
  const n = poly.length;
  for (const i of longEdgesFirst(poly, rng)) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    if (Math.hypot(b.x - a.x, b.y - a.y) < 24) continue;
    const signed = rng.bool() ? deg : -deg;
    const r = rotatePoint({ x: b.x - a.x, y: b.y - a.y }, signed);
    const nb = { x: a.x + r.x, y: a.y + r.y };
    const out = poly.map((p, j) => (j === (i + 1) % n ? nb : p));
    if (isSimplePolygon(out)) return out;
  }
  return null;
}

/** Lengthen or shorten one edge by `f` by pushing its endpoint along the edge direction. */
function stretchOneEdge(poly: Polygon, rng: Rng, f: number): Polygon | null {
  const n = poly.length;
  for (const i of longEdgesFirst(poly, rng)) {
    const a = poly[i]!;
    const b = poly[(i + 1) % n]!;
    if (Math.hypot(b.x - a.x, b.y - a.y) < 24) continue;
    const nb: Pt = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
    const out = poly.map((p, j) => (j === (i + 1) % n ? nb : p));
    if (isSimplePolygon(out)) return out;
  }
  return null;
}

/** A fresh, unrelated triangle sized comparably to `ref`. */
function freshPiece(ref: Polygon, rng: Rng): Polygon {
  let r = 0;
  const c = centroid(ref);
  for (const p of ref) r = Math.max(r, Math.hypot(p.x - c.x, p.y - c.y));
  r = Math.max(24, r * (0.8 + rng.next() * 0.3));
  const base = rng.next() * Math.PI * 2;
  const tri: Polygon = [0, 1, 2].map((k) => {
    const ang = base + (k / 3) * Math.PI * 2 + (rng.next() - 0.5) * 0.7;
    const rad = r * (0.7 + rng.next() * 0.5);
    return { x: Math.cos(ang) * rad, y: Math.sin(ang) * rad };
  });
  return recenter(tri);
}
