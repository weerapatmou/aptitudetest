import type { Defect, Mode, Polygon, Pt, ScatteredPiece } from '../types';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { assembledPolygon } from './scatter';
import { MIN_SHAPE_DIFF } from '../difficulty';
import {
  area,
  areaCentroid,
  diameter,
  hausdorff,
  isSimplePolygon,
  minInteriorAngle,
  shapeDistance,
} from './shapeMetrics';

export type Alteration = Exclude<Defect, 'correct'>;

export type AlterContext = {
  rng: Rng;
  mode: Mode;
  /** Relative scale change for 'scale'. */
  scale: number;
  /** Relative edge-length change for 'edge-length'. */
  edge: number;
  /** Corner change in degrees for 'angle'. */
  angle: number;
  /** Smallest visible change, in target units (≥ 6 rendered px). */
  minUnits: number;
  /** Local-centred pieces from other slicings of the same target (for 'substitution'). */
  substitutes: Polygon[];
  /** How chiral a piece must be (fraction of its diameter) for 'mirror-trap'. */
  chiralTrap: number;
  /** Precomputed mirror distance of the original piece. */
  mirrorDist: number;
};

export function cloneScattered(pieces: ScatteredPiece[]): ScatteredPiece[] {
  return pieces.map(clonePiece);
}

export function clonePiece(p: ScatteredPiece): ScatteredPiece {
  return {
    ...p,
    polygon: p.polygon.map((pt) => ({ x: pt.x, y: pt.y })),
    scatterCenter: { ...p.scatterCenter },
    assembledCenter: { ...p.assembledCenter },
    highlightEdge: p.highlightEdge ? [{ ...p.highlightEdge[0] }, { ...p.highlightEdge[1] }] : undefined,
  };
}

/**
 * Store `poly` (given in the piece's current local frame) re-centred on its
 * area centroid. The assembled centre moves with it, so unchanged vertices stay
 * exactly where they were in the target and the reveal shows the misfit in place.
 */
function recentre(piece: ScatteredPiece, poly: Polygon, edge?: [Pt, Pt]): void {
  const c = areaCentroid(poly);
  piece.assembledCenter = {
    x: piece.assembledCenter.x + c.x,
    y: piece.assembledCenter.y + c.y,
  };
  piece.polygon = poly.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
  piece.highlightEdge = edge ? [{ x: edge[0].x - c.x, y: edge[0].y - c.y }, { x: edge[1].x - c.x, y: edge[1].y - c.y }] : undefined;
}

function plausible(poly: Polygon): boolean {
  return poly.length >= 3 && isSimplePolygon(poly) && minInteriorAngle(poly) >= 12 && area(poly) > 60;
}

/** The altered shape must not be congruent to the original (rotation, + mirror when allowed). */
function differsEnough(orig: Polygon, altered: Polygon, ctx: AlterContext): boolean {
  const need = MIN_SHAPE_DIFF * diameter(orig);
  return shapeDistance(orig, altered, { allowMirror: ctx.mode === 'mirror' }) >= need;
}

/** Edge indices longest first, keeping only edges long enough to show the change. */
function edgeCandidates(poly: Polygon, minLen: number, rng: Rng): number[] {
  const idx = poly.map((_, i) => i).filter((i) => {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    return Math.hypot(b.x - a.x, b.y - a.y) >= minLen;
  });
  return rng.shuffle(idx);
}

function alterScale(piece: ScatteredPiece, ctx: AlterContext): boolean {
  const d = diameter(piece.polygon);
  if (ctx.scale * d < ctx.minUnits) return false;
  const f = ctx.rng.bool() ? 1 + ctx.scale : 1 - ctx.scale;
  const poly = piece.polygon.map((p) => ({ x: p.x * f, y: p.y * f }));
  if (!differsEnough(piece.polygon, poly, ctx)) return false;
  recentre(piece, poly);
  return true;
}

/** Slide one end of an edge along the edge so that edge's length changes by ±edge. */
function alterEdge(piece: ScatteredPiece, ctx: AlterContext): boolean {
  const poly = piece.polygon;
  const n = poly.length;
  for (const i of edgeCandidates(poly, ctx.minUnits / ctx.edge, ctx.rng)) {
    const a = poly[i]!, b = poly[(i + 1) % n]!;
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
    for (const sign of ctx.rng.shuffle([1, -1])) {
      // Move whichever endpoint keeps the other edges sensible: try b, then a.
      for (const moveB of [true, false]) {
        const delta = sign * ctx.edge * len;
        const out = poly.slice();
        let edge: [Pt, Pt];
        if (moveB) {
          const nb = { x: b.x + ux * delta, y: b.y + uy * delta };
          out[(i + 1) % n] = nb;
          edge = [a, nb];
        } else {
          const na = { x: a.x - ux * delta, y: a.y - uy * delta };
          out[i] = na;
          edge = [na, b];
        }
        if (!plausible(out) || !differsEnough(poly, out, ctx)) continue;
        recentre(piece, out, edge);
        return true;
      }
    }
  }
  return false;
}

/** Turn one edge about its start vertex so that corner opens/closes by ±angle°. */
function alterAngle(piece: ScatteredPiece, ctx: AlterContext): boolean {
  const poly = piece.polygon;
  const n = poly.length;
  const theta = (ctx.angle * Math.PI) / 180;
  const minLen = ctx.minUnits / (2 * Math.sin(theta / 2));
  for (const i of edgeCandidates(poly, minLen, ctx.rng)) {
    const a = poly[i]!, b = poly[(i + 1) % n]!;
    for (const sign of ctx.rng.shuffle([1, -1])) {
      const ang = sign * theta;
      const c = Math.cos(ang), s = Math.sin(ang);
      const dx = b.x - a.x, dy = b.y - a.y;
      const nb = { x: a.x + dx * c - dy * s, y: a.y + dx * s + dy * c };
      const out = poly.slice();
      out[(i + 1) % n] = nb;
      if (!plausible(out) || !differsEnough(poly, out, ctx)) continue;
      recentre(piece, out, [a, nb]);
      return true;
    }
  }
  return false;
}

/** Swap in the closest-area piece from a different slicing of the same target. */
function alterSubstitute(piece: ScatteredPiece, ctx: AlterContext): boolean {
  const orig = piece.polygon;
  const A = area(orig);
  const d = diameter(orig);
  const need = Math.max(0.10 * d, ctx.minUnits);
  const ranked = ctx.substitutes
    .filter((z) => Math.abs(area(z) / A - 1) <= 0.10 && Math.abs(z.length - orig.length) <= 1)
    .sort((p, q) => Math.abs(area(p) - A) - Math.abs(area(q) - A));
  for (const z of ranked) {
    if (shapeDistance(orig, z, { allowMirror: ctx.mode === 'mirror' }) < need) continue;
    // Present it at a random turn so its orientation says nothing.
    recentre(piece, z.map((p) => ({ ...p })));
    return true;
  }
  return false;
}

function alterMirror(piece: ScatteredPiece, ctx: AlterContext): boolean {
  if (ctx.mode !== 'strict') return false;
  const d = diameter(piece.polygon);
  if (ctx.mirrorDist < Math.max(ctx.chiralTrap * d, ctx.minUnits)) return false;
  piece.scatterFlipped = true;
  return true;
}

/**
 * Apply one alteration to a copy of `original`. Returns null when this piece
 * can't carry that alteration visibly (too small, symmetric, degenerate…), so
 * the caller can try another piece.
 */
export function alterPiece(
  original: ScatteredPiece,
  defect: Alteration,
  ctx: AlterContext,
): ScatteredPiece | null {
  const piece = clonePiece(original);
  let ok = false;
  switch (defect) {
    case 'scale': ok = alterScale(piece, ctx); break;
    case 'edge-length': ok = alterEdge(piece, ctx); break;
    case 'angle': ok = alterAngle(piece, ctx); break;
    case 'substitution': ok = alterSubstitute(piece, ctx); break;
    case 'mirror-trap': ok = alterMirror(piece, ctx); break;
  }
  if (!ok) return null;
  // Final gate for in-place changes: the altered piece, laid where the original sits,
  // must differ by the full visible minimum (rounding in the edit can leave it a hair short).
  if (defect !== 'scale' && defect !== 'mirror-trap') {
    if (hausdorff(assembledPolygon(original), assembledPolygon(piece)) < ctx.minUnits) return null;
  }
  piece.defective = true;
  piece.alteration = defect;
  return piece;
}

export const SHAPE_ALTERATIONS: readonly Alteration[] = ['scale', 'edge-length', 'angle', 'substitution'];

/**
 * The two alterations used by an item. Strict 2D always tests the mirror trap;
 * Mirror OK mode uses two different shape faults.
 */
export function pickAlterations(mode: Mode, rng: Rng): [Alteration, Alteration] {
  const shuffled = rng.shuffle([...SHAPE_ALTERATIONS]);
  if (mode === 'strict') return ['mirror-trap', shuffled[0]!];
  return [shuffled[0]!, shuffled[1]!];
}
