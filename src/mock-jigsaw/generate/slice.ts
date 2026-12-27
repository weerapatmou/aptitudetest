// Recursive slicing: n − 1 chords, each splitting one current region in two.
// The cut tree is kept so a "leaf" cut (both sides still final pieces) can be
// moved later, changing exactly those two pieces.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { chordOk, chordPts, paramOf, pieceOk, pointAt, split, type ChordRules, type PieceRules } from '../geom/cut';
import { area, dist, perimeter, type Poly } from '../geom/vec';
import { ARC_BULGE, CHORD, MIN_THICK } from '../difficulty';
import type { Cut, Figure } from '../types';

/** Least share of a region's area on the smaller side of a cut. */
const BALANCE = 0.28;

export type CutRec = {
  /** The region this chord split. */
  parent: Poly;
  pts: Poly;
  arc: boolean;
  /** Signed sagitta (0 for a straight cut). */
  sag: number;
  /** Ids of the two regions it made. */
  kids: [number, number];
};

export type Slicing = {
  /** Final regions with their ids. */
  regions: { id: number; poly: Poly }[];
  cuts: CutRec[];
};

export function rulesFor(totalArea: number, n: number, minAreaShare: number): { chord: ChordRules; piece: PieceRules } {
  return { chord: { ...CHORD }, piece: { minArea: (minAreaShare * totalArea) / n, minThick: MIN_THICK } };
}

/** Try one random chord of the given type across `p`. */
export function randomChord(
  p: Poly,
  arc: boolean,
  rng: Rng,
  rules: { chord: ChordRules; piece: PieceRules },
  tries = 60,
): { pts: Poly; sag: number; pieces: [Poly, Poly] } | null {
  const per = perimeter(p);
  for (let k = 0; k < tries; k++) {
    const s1 = rng.range(0, per);
    const s2 = s1 + per * rng.range(0.22, 0.78);
    const a = pointAt(p, s1), b = pointAt(p, s2);
    const L = dist(a.pt, b.pt);
    const sag = arc ? (rng.bool() ? 1 : -1) * rng.range(ARC_BULGE[0], ARC_BULGE[1]) * L : 0;
    const pts = chordPts(a.pt, b.pt, sag);
    if (!chordOk(p, a, b, pts, rules.chord)) continue;
    const pieces = split(p, a, b, pts);
    if (!pieceOk(pieces[0], rules.piece) || !pieceOk(pieces[1], rules.piece)) continue;
    // no slivers off a big region: the smaller side keeps a fair share
    if (Math.min(area(pieces[0]), area(pieces[1])) < BALANCE * area(p)) continue;
    return { pts, sag, pieces };
  }
  return null;
}

/**
 * Cut `outline` into `n` pieces with exactly `arcs` arc cuts. Large regions
 * are cut first, so pieces stay comparable in size.
 */
export function slice(outline: Poly, n: number, arcs: number, rng: Rng, minAreaShare: number): Slicing | null {
  const rules = rulesFor(area(outline), n, minAreaShare);
  const types = rng.shuffle([...Array(arcs).fill(true), ...Array(n - 1 - arcs).fill(false)] as boolean[]);
  let regions: { id: number; poly: Poly }[] = [{ id: 0, poly: outline }];
  let nextId = 1;
  const cuts: CutRec[] = [];
  for (const arc of types) {
    // largest first, but not the two pieces the last cut just made: cutting in
    // other branches first keeps several "leaf" cuts (both sides final pieces)
    const last = cuts.length ? cuts[cuts.length - 1]!.kids : [-1, -1];
    const fresh = (r: { id: number }) => (r.id === last[0] || r.id === last[1] ? 1 : 0);
    const order = regions.slice().sort((x, y) => fresh(x) - fresh(y) || area(y.poly) - area(x.poly));
    let done = false;
    for (const r of order.slice(0, 3)) {
      // a region that will be cut must leave room for two pieces
      if (area(r.poly) < 2 * rules.piece.minArea) continue;
      const c = randomChord(r.poly, arc, rng, rules);
      if (!c) continue;
      const ida = nextId++, idb = nextId++;
      regions = regions.filter((x) => x.id !== r.id).concat([
        { id: ida, poly: c.pieces[0] },
        { id: idb, poly: c.pieces[1] },
      ]);
      cuts.push({ parent: r.poly, pts: c.pts, arc, sag: c.sag, kids: [ida, idb] });
      done = true;
      break;
    }
    if (!done) return null;
  }
  return { regions, cuts };
}

/** Cuts whose two sides are both final pieces. */
export function leafCuts(s: Slicing): number[] {
  const ids = new Set(s.regions.map((r) => r.id));
  return s.cuts.map((c, i) => (ids.has(c.kids[0]) && ids.has(c.kids[1]) ? i : -1)).filter((i) => i >= 0);
}

export function figureOf(s: Slicing): Figure {
  return { regions: s.regions.map((r) => r.poly), cuts: s.cuts.map((c): Cut => ({ pts: c.pts, arc: c.arc })) };
}

/**
 * Re-cut a leaf cut's parent with the chord moved: both ends slid along the
 * boundary (a near-parallel shift), one end pivoted, or (arcs) the bulge
 * flipped. Returns the new chord and its two pieces, or null.
 */
export function moveCut(
  cut: CutRec,
  size: number,
  lo: number,
  hi: number,
  rng: Rng,
  rules: { chord: ChordRules; piece: PieceRules },
  minShift: number,
  shiftOf: (a: Poly, b: Poly) => number,
): { pts: Poly; sag: number; pieces: [Poly, Poly] } | null {
  const p = cut.parent;
  const per = perimeter(p);
  const s1 = paramOf(p, cut.pts[0]!);
  const s2 = paramOf(p, cut.pts[cut.pts.length - 1]!);
  for (let k = 0; k < 120; k++) {
    const d = rng.range(lo, hi) * size * (rng.bool() ? 1 : -1);
    const mode = cut.arc && rng.bool(0.3) ? 'bulge' : rng.bool(0.6) ? 'slide' : 'pivot';
    let n1 = s1, n2 = s2, sag = cut.sag;
    if (mode === 'slide') {
      n1 = s1 + d;
      n2 = s2 - d;
    } else if (mode === 'pivot') {
      if (rng.bool()) n1 = s1 + d * 1.4;
      else n2 = s2 + d * 1.4;
    } else {
      sag = -cut.sag * rng.range(0.8, 1.15);
    }
    const a = pointAt(p, ((n1 % per) + per) % per);
    const b = pointAt(p, ((n2 % per) + per) % per);
    const L = dist(a.pt, b.pt);
    if (cut.arc && mode !== 'bulge') sag = Math.sign(cut.sag) * Math.min(Math.abs(cut.sag), ARC_BULGE[1] * L);
    const pts = chordPts(a.pt, b.pt, sag);
    if (!chordOk(p, a, b, pts, rules.chord)) continue;
    const shift = shiftOf(cut.pts, pts);
    if (shift < minShift || shift > hi * size * 1.6 + 4) continue;
    const pieces = split(p, a, b, pts);
    if (!pieceOk(pieces[0], rules.piece) || !pieceOk(pieces[1], rules.piece)) continue;
    return { pts, sag, pieces };
  }
  return null;
}
