import type { Cut, Difficulty, MatchDistractorKind, Option, Piece, PieceFault, PieceRole, Polygon, Pt, ReferenceShape } from '../types';
import { cutPolygonAt, type BendSpec, type CutParams } from './cuts';
import { layoutPieces } from './layout';
import { nearTwinShape } from './shapes';
import {
  areaCentroid,
  bboxDiag,
  bounds,
  isSimplePolygon,
  mirrorInPlace,
  polyArea,
  scaleAbout,
  shapeDistanceAtLeast,
} from './congruence';
import { pointInPolygon } from '../../rotation-puzzle/generate/geometry';
import type { Rng } from '../../rotation-puzzle/generate/rng';
import { LEVELS, MIN_NOTCH_UNITS, PIECE_GAP, type LevelSpec } from '../difficulty';

/**
 * Matching-parts item design — balanced 2×2.
 *
 * The reference is cut into A and B. We build one faulty stand-in for each,
 * A2 and B2, and the four options are
 *
 *     (A, B)  correct     (A, B2)     (A2, B)     (A2, B2)
 *
 * so every piece appears in exactly two options. Counting how often a piece
 * shows up, or picking the "odd one out", can never reveal the answer: the
 * solver has to check each pair against the reference.
 *
 * Three ways to build A2 / B2 ("designs"):
 *  - pair-scale:  both pieces scaled by the same factor about the reference
 *                 centre. (A2, B2) fit each other but form a too-big / too-small
 *                 shape; the mixed options have joining edges of different length.
 *  - pair-twin:   both pieces cut (same cut) from a near-twin shape with other
 *                 proportions (easy / medium only).
 *  - independent: A2 and B2 each get their own fault — a different cut, a
 *                 notch / bump on the joining edge, or (hard / expert, chiral
 *                 pieces only) a mirror image. Never two notches or two mirrors,
 *                 and the pair is checked so (A2, B2) can never tile the reference.
 */

/** Two pieces closer than this (rotation-invariant boundary distance, units) count as "the same" to the eye. */
export const SAME_TOL = 9;

export type Design = 'pair-scale' | 'pair-twin' | 'independent';

export type FaultKind = 'alt-cut' | 'notch' | 'mirror';

export type Variant = {
  poly: Polygon;
  fault: PieceFault;
  /** Polygons Q such that (this, Q) would tile the reference. */
  complements: Polygon[];
  /** False for notched pieces: a V dent / bump can never tile a convex reference. */
  canTile: boolean;
  /** Guaranteed visible difference from the original piece, in units. */
  units: number;
};

export type BuildCtx = {
  reference: ReferenceShape;
  params: CutParams;
  cut: Cut;
  pieces: [Polygon, Polygon];
  difficulty: Difficulty;
  spec: LevelSpec;
  rng: Rng;
  /** Independent design: one of A2 / B2 must be a mirror image. */
  wantMirror?: boolean;
};

export function refSize(poly: Polygon): number {
  const b = bounds(poly);
  return Math.max(b.maxX - b.minX, b.maxY - b.minY);
}

export function notchDepth(reference: Polygon, spec: LevelSpec): number {
  return Math.max(MIN_NOTCH_UNITS, spec.notchFrac * refSize(reference));
}

function cutLength(cut: Cut): number {
  let t = 0;
  for (let i = 0; i < cut.cutPath.length - 1; i++) {
    const a = cut.cutPath[i]!;
    const b = cut.cutPath[i + 1]!;
    t += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return t;
}

/** Visible-difference threshold for a whole piece (units). */
export function visibleThreshold(piece: Polygon): number {
  return Math.max(SAME_TOL, 0.1 * bboxDiag(piece));
}

/** Random bends for a cut of `n` interior bend points along a chord of length `chord`. */
export function sampleBends(n: number, chord: number, rng: Rng): BendSpec[] {
  if (n === 0) return [];
  const mag = () => Math.max(12, chord * (0.12 + rng.next() * 0.12));
  if (n === 1) {
    return [{ u: 0.38 + rng.next() * 0.24, off: (rng.bool() ? 1 : -1) * mag() }];
  }
  const s1 = rng.bool() ? 1 : -1;
  const s2 = rng.bool() ? s1 : -s1; // same side (hook) or zig-zag
  return [
    { u: 0.28 + rng.next() * 0.1, off: s1 * mag() },
    { u: 0.62 + rng.next() * 0.1, off: s2 * mag() },
  ];
}

function chordFor(poly: Polygon, t1: number, t2: number): number {
  // Approximate chord length by the distance between the two boundary points.
  const p1 = pointAt(poly, t1);
  const p2 = pointAt(poly, t2);
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

function pointAt(poly: Polygon, t: number): Pt {
  let total = 0;
  const lens: number[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!;
    const b = poly[(i + 1) % poly.length]!;
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    lens.push(l);
    total += l;
  }
  let target = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < poly.length; i++) {
    if (target <= lens[i]! || i === poly.length - 1) {
      const a = poly[i]!;
      const b = poly[(i + 1) % poly.length]!;
      const k = lens[i]! > 0 ? target / lens[i]! : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    target -= lens[i]!;
  }
  return poly[0]!;
}

/** Sample a cut with `nBends` bends that leaves two sturdy, simple pieces. */
export function sampleMainCut(
  reference: Polygon,
  nBends: number,
  rng: Rng,
): { params: CutParams; pieces: [Polygon, Polygon]; cut: Cut } | null {
  const total = polyArea(reference);
  for (let i = 0; i < 24; i++) {
    const t1 = rng.next();
    const t2 = (t1 + 0.3 + rng.next() * 0.4) % 1;
    const bends = sampleBends(nBends, chordFor(reference, t1, t2), rng);
    const params: CutParams = { t1, t2, bends };
    const res = cutPolygonAt(reference, params);
    if (!res) continue;
    if (!piecesSturdy(res.pieces, total)) continue;
    return { params, pieces: res.pieces, cut: res.cut };
  }
  return null;
}

function piecesSturdy(pieces: [Polygon, Polygon], total: number): boolean {
  for (const p of pieces) {
    if (!isSimplePolygon(p)) return false;
    if (polyArea(p) < 0.2 * total) return false;
    const b = bounds(p);
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    // Reject slivers: area vs bbox, and very thin bboxes.
    if (polyArea(p) < 0.3 * w * h) return false;
    if (Math.min(w, h) < 0.25 * Math.max(w, h)) return false;
  }
  return true;
}

// ── faulty variants ────────────────────────────────────────────────────────

function circularShift(t: number, d: number): number {
  return (((t + d) % 1) + 1) % 1;
}

/** Piece from a different cut of the reference (one end point moved ≥ spec.cutShift of the perimeter). */
export function buildAltCut(ctx: BuildCtx, slot: 0 | 1): Variant | null {
  const { reference, params, spec, rng, pieces } = ctx;
  const X = pieces[slot];
  const Y = pieces[1 - slot]!;
  const total = polyArea(reference.polygon);
  const baseLen = cutLength(ctx.cut);
  for (let i = 0; i < 10; i++) {
    const big = (rng.bool() ? 1 : -1) * (spec.cutShift + rng.next() * spec.cutShiftSpan);
    const small = (rng.bool() ? 1 : -1) * rng.next() * spec.cutShift * 0.5;
    const moveFirst = rng.bool();
    const t1 = circularShift(params.t1, moveFirst ? big : small);
    const t2 = circularShift(params.t2, moveFirst ? small : big);
    const alt: CutParams = {
      t1,
      t2,
      bends: sampleBends(params.bends.length, chordFor(reference.polygon, t1, t2), rng),
    };
    const res = cutPolygonAt(reference.polygon, alt);
    if (!res || !piecesSturdy(res.pieces, total)) continue;
    // The alt piece that stands in for X is the one sitting nearest X.
    const cx = areaCentroid(X);
    const c0 = areaCentroid(res.pieces[0]);
    const c1 = areaCentroid(res.pieces[1]);
    const d0 = Math.hypot(c0.x - cx.x, c0.y - cx.y);
    const d1 = Math.hypot(c1.x - cx.x, c1.y - cx.y);
    const X2 = d0 <= d1 ? res.pieces[0] : res.pieces[1];
    const comp = d0 <= d1 ? res.pieces[1] : res.pieces[0];
    // Visibly different from X, and Y must not happen to be its partner.
    if (!shapeDistanceAtLeast(X2, X, visibleThreshold(X))) continue;
    if (!shapeDistanceAtLeast(comp, Y, SAME_TOL)) continue;
    const len2 = cutLength(res.cut);
    return {
      poly: X2,
      fault: { kind: 'incompatible-cut', edgeDiffPct: Math.round(((len2 - baseLen) / baseLen) * 100) },
      complements: [comp],
      canTile: true,
      units: visibleThreshold(X),
    };
  }
  return null;
}

/** Indices i where edge piece[i]→piece[i+1] lies on the cut path. */
function cutEdgeIndices(piece: Polygon, cut: Cut): number[] {
  const path = cut.cutPath;
  const same = (p: Pt, q: Pt) => Math.abs(p.x - q.x) < 1e-3 && Math.abs(p.y - q.y) < 1e-3;
  const out: number[] = [];
  for (let i = 0; i < piece.length; i++) {
    const a = piece[i]!;
    const b = piece[(i + 1) % piece.length]!;
    for (let k = 0; k < path.length - 1; k++) {
      const p = path[k]!;
      const q = path[k + 1]!;
      if ((same(a, p) && same(b, q)) || (same(a, q) && same(b, p))) {
        out.push(i);
        break;
      }
    }
  }
  return out;
}

/** A V-shaped dent (gap) or bump (overlap) on one of the piece's joining edges. */
export function buildNotch(ctx: BuildCtx, slot: 0 | 1, bump: boolean): Variant | null {
  const X = ctx.pieces[slot];
  const depth = notchDepth(ctx.reference.polygon, ctx.spec);
  const base = Math.max(16, 2.2 * depth);
  const edges = cutEdgeIndices(X, ctx.cut)
    .map((i) => {
      const a = X[i]!;
      const b = X[(i + 1) % X.length]!;
      return { i, len: Math.hypot(b.x - a.x, b.y - a.y) };
    })
    .filter((e) => e.len >= base / 0.6)
    .sort((p, q) => q.len - p.len);
  for (const { i, len } of edges.slice(0, 2)) {
    const a = X[i]!;
    const b = X[(i + 1) % X.length]!;
    const ux = (b.x - a.x) / len;
    const uy = (b.y - a.y) / len;
    let nx = -uy;
    let ny = ux;
    const tc = 0.35 + ctx.rng.next() * 0.3;
    const mid: Pt = { x: a.x + (b.x - a.x) * tc, y: a.y + (b.y - a.y) * tc };
    const probe: Pt = { x: mid.x + nx * 2, y: mid.y + ny * 2 };
    const inward = pointInPolygon(probe, X);
    // Point the normal inward for a dent, outward for a bump.
    if (inward === bump) {
      nx = -nx;
      ny = -ny;
    }
    const half = base / 2 / len;
    if (tc - half < 0.08 || tc + half > 0.92) continue;
    const p1: Pt = { x: a.x + (b.x - a.x) * (tc - half), y: a.y + (b.y - a.y) * (tc - half) };
    const p2: Pt = { x: a.x + (b.x - a.x) * (tc + half), y: a.y + (b.y - a.y) * (tc + half) };
    const apex: Pt = { x: mid.x + nx * depth, y: mid.y + ny * depth };
    const poly = [...X.slice(0, i + 1), p1, apex, p2, ...X.slice(i + 1)];
    if (!isSimplePolygon(poly)) continue;
    return { poly, fault: { kind: 'overlaps-gaps', bump, depth }, complements: [], canTile: false, units: depth };
  }
  return null;
}

/** Mirror image of a clearly chiral piece (≥ 0.12 · diag from every rotation of itself). */
export function buildMirror(ctx: BuildCtx, slot: 0 | 1): Variant | null {
  const X = ctx.pieces[slot];
  const Y = ctx.pieces[1 - slot]!;
  const m = mirrorInPlace(X);
  const need = 0.12 * bboxDiag(X);
  if (!shapeDistanceAtLeast(X, m, need)) return null;
  return {
    poly: m,
    fault: { kind: 'mirror', distance: need },
    // (mirror X, mirror Y) is the mirrored cut — it tiles a mirror-symmetric reference.
    complements: [mirrorInPlace(Y)],
    canTile: true,
    units: need,
  };
}

// ── option assembly ────────────────────────────────────────────────────────

const SIDE = ['left', 'right'] as const;

function faultClause(f: PieceFault, side: string): string {
  switch (f.kind) {
    case 'incompatible-cut': {
      const d = f.edgeDiffPct;
      if (Math.abs(d) >= 4) {
        return `the ${side} piece comes from a different cut — its joining edge is ${Math.abs(d)}% ${d > 0 ? 'longer' : 'shorter'}`;
      }
      return `the ${side} piece comes from a different cut — its joining edge has another shape`;
    }
    case 'overlaps-gaps':
      return f.bump
        ? `the ${side} piece has a bump on its joining edge — it overlaps`
        : `the ${side} piece has a dent in its joining edge — it leaves a gap`;
    case 'scale-error': {
      const pct = Math.round(Math.abs(f.scale - 1) * 100);
      return `the ${side} piece is ${pct}% ${f.scale > 1 ? 'larger' : 'smaller'} — its joining edge is too ${f.scale > 1 ? 'long' : 'short'}`;
    }
    case 'mirror':
      return `the ${side} piece is a mirror image — it would need flipping, and pieces may only turn`;
    case 'proportion-mismatch':
      return `the ${side} piece belongs to a shape with other proportions — its edges don't match`;
  }
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Src = { poly: Polygon; role: PieceRole; fault?: PieceFault };

function makeOption(
  first: Src,
  second: Src,
  design: Design,
  rng: Rng,
  spec: LevelSpec,
): Option {
  // Random left/right order so position never tells A from B.
  const [l, r] = rng.bool() ? [first, second] : [second, first];
  const [pl, pr] = layoutPieces(l.poly, r.poly, rng, { rotation: spec.rotation, gap: PIECE_GAP });
  const pieces: [Piece, Piece] = [
    { ...pl, role: l.role },
    { ...pr, role: r.role },
  ];
  const faulty = [l, r].flatMap((s, i) => (s.fault ? [i] : []));
  if (faulty.length === 0) {
    return {
      pieces,
      kind: 'correct',
      explanation: 'The joining edges match exactly and together the pieces rebuild the reference.',
      faultyPieces: [],
    };
  }
  if (faulty.length === 2 && design !== 'independent') {
    const f = l.fault!;
    if (f.kind === 'scale-error') {
      const pct = Math.round(Math.abs(f.scale - 1) * 100);
      return {
        pieces,
        kind: 'scale-error',
        explanation: `The pieces fit each other, but the whole shape is ${pct}% ${f.scale > 1 ? 'larger' : 'smaller'} than the reference.`,
        faultyPieces: [0, 1],
      };
    }
    return {
      pieces,
      kind: 'proportion-mismatch',
      explanation: 'The pieces fit each other, but the whole shape has different proportions from the reference.',
      faultyPieces: [0, 1],
    };
  }
  if (faulty.length === 2) {
    return {
      pieces,
      kind: 'double',
      explanation: `Two faults: ${faultClause(l.fault!, 'left')}; ${faultClause(r.fault!, 'right')}.`,
      faultyPieces: [0, 1],
    };
  }
  const i = faulty[0]!;
  const f = (i === 0 ? l : r).fault!;
  return {
    pieces,
    kind: f.kind as MatchDistractorKind,
    explanation: capitalize(faultClause(f, SIDE[i]!)) + '.',
    faultyPieces: [i],
  };
}

export type BuiltOptions = {
  correct: Option;
  wrong: [Option, Option, Option];
  design: Design;
  /** The faults of A2 and B2. */
  faults: [PieceFault, PieceFault];
  /** Smallest guaranteed visible difference among the faults, in units. */
  minFaultUnits: number;
};

export function pickDesign(spec: LevelSpec, difficulty: Difficulty, rng: Rng): Design {
  const w: Record<Difficulty, [number, number, number]> = {
    easy: [0.35, 0.3, 0.35],
    medium: [0.3, 0.2, 0.5],
    hard: [0.25, 0, 0.75],
    expert: [0.2, 0, 0.8],
  };
  const [ws, wt] = w[difficulty];
  const r = rng.next();
  if (r < ws) return 'pair-scale';
  if (r < ws + wt && spec.twin) return 'pair-twin';
  return 'independent';
}

/** Fault kinds for the independent design, per level. */
function faultPool(spec: LevelSpec): FaultKind[] {
  return spec.mirror ? ['alt-cut', 'notch', 'mirror'] : ['alt-cut', 'notch'];
}

function buildIndependent(ctx: BuildCtx): [Variant, Variant] | null {
  const pool = faultPool(ctx.spec);
  const combos: Array<[FaultKind, FaultKind]> = [];
  for (const a of pool) for (const b of pool) {
    if (a === b && a !== 'alt-cut') continue; // never two notches or two mirrors
    combos.push([a, b]);
  }
  let order = ctx.rng.shuffle(combos);
  if (ctx.wantMirror) order = order.filter((c) => c.includes('mirror'));
  const bumpFirst = ctx.rng.bool();
  for (const [ka, kb] of order.slice(0, 4)) {
    const build = (k: FaultKind, slot: 0 | 1): Variant | null =>
      k === 'alt-cut' ? buildAltCut(ctx, slot) : k === 'notch' ? buildNotch(ctx, slot, slot === 0 ? bumpFirst : !bumpFirst) : buildMirror(ctx, slot);
    const va = build(ka, 0);
    if (!va) continue;
    const vb = build(kb, 1);
    if (!vb) continue;
    return [va, vb];
  }
  return null;
}

function buildPairScale(ctx: BuildCtx): [Variant, Variant] {
  const s = 1 + (ctx.rng.bool() ? 1 : -1) * ctx.spec.scaleErr;
  const o = { x: 0, y: 0 };
  const units = ctx.spec.scaleErr * refSize(ctx.reference.polygon);
  return [
    { poly: scaleAbout(ctx.pieces[0], s, o), fault: { kind: 'scale-error', scale: s }, complements: [], canTile: true, units },
    { poly: scaleAbout(ctx.pieces[1], s, o), fault: { kind: 'scale-error', scale: s }, complements: [], canTile: true, units },
  ];
}

function buildPairTwin(ctx: BuildCtx): [Variant, Variant] | null {
  for (let i = 0; i < 4; i++) {
    const twin = nearTwinShape(ctx.reference.kind, ctx.rng);
    const res = cutPolygonAt(twin.polygon, ctx.params);
    if (!res) continue;
    const [t0, t1] = res.pieces;
    if (!isSimplePolygon(t0) || !isSimplePolygon(t1)) continue;
    if (!shapeDistanceAtLeast(t0, ctx.pieces[0], visibleThreshold(ctx.pieces[0]))) continue;
    if (!shapeDistanceAtLeast(t1, ctx.pieces[1], visibleThreshold(ctx.pieces[1]))) continue;
    return [
      { poly: t0, fault: { kind: 'proportion-mismatch', distance: 0 }, complements: [], canTile: true, units: visibleThreshold(ctx.pieces[0]) },
      { poly: t1, fault: { kind: 'proportion-mismatch', distance: 0 }, complements: [], canTile: true, units: visibleThreshold(ctx.pieces[1]) },
    ];
  }
  return null;
}

/**
 * True when (P, Q) could tile the reference: they match (A, B) or one of the
 * known complements. Every wrong option is run through this.
 */
export function couldTile(
  P: Polygon,
  Q: Polygon,
  known: Array<[Polygon, Polygon]>,
  tol = SAME_TOL,
): boolean {
  for (const [x, y] of known) {
    if (!shapeDistanceAtLeast(P, x, tol) && !shapeDistanceAtLeast(Q, y, tol)) return true;
    if (!shapeDistanceAtLeast(P, y, tol) && !shapeDistanceAtLeast(Q, x, tol)) return true;
  }
  return false;
}

/** Build the four options (correct + three wrong) for one cut reference. */
export function buildOptions(ctx: BuildCtx, design: Design): BuiltOptions | null {
  const pair =
    design === 'pair-scale'
      ? buildPairScale(ctx)
      : design === 'pair-twin'
        ? buildPairTwin(ctx)
        : buildIndependent(ctx);
  if (!pair) return null;
  const [va, vb] = pair;
  const [A, B] = ctx.pieces;

  // One-correct-answer check: no wrong option may tile the reference.
  const known: Array<[Polygon, Polygon]> = [[A, B]];
  for (const c of va.complements) known.push([va.poly, c]);
  for (const c of vb.complements) known.push([c, vb.poly]);
  const wrongPairs: Array<[Polygon, Polygon, boolean]> = [
    [A, vb.poly, vb.canTile],
    [va.poly, B, va.canTile],
    [va.poly, vb.poly, va.canTile && vb.canTile],
  ];
  const refArea = polyArea(ctx.reference.polygon);
  for (const [p, q, canTile] of wrongPairs) {
    if (!canTile) continue;
    // Pairs whose area is ≥ 3% off can't tile; only check the rest.
    if (Math.abs(polyArea(p) + polyArea(q) - refArea) >= 0.03 * refArea) continue;
    if (couldTile(p, q, known)) return null;
  }

  const sA: Src = { poly: A, role: 'A' };
  const sB: Src = { poly: B, role: 'B' };
  const sA2: Src = { poly: va.poly, role: 'A2', fault: va.fault };
  const sB2: Src = { poly: vb.poly, role: 'B2', fault: vb.fault };
  const { rng, spec } = ctx;
  return {
    correct: makeOption(sA, sB, design, rng, spec),
    wrong: [makeOption(sA, sB2, design, rng, spec), makeOption(sA2, sB, design, rng, spec), makeOption(sA2, sB2, design, rng, spec)],
    design,
    faults: [va.fault, vb.fault],
    minFaultUnits: Math.min(va.units, vb.units),
  };
}

export { LEVELS };
