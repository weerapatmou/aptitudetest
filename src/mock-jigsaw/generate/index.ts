// Jigsaw item generator.
//
// 1. Cut the outline into n pieces (the answer figure).
// 2. Build four wrong figures of the same outline:
//    - Easy ('layouts'): three different cut layouts, plus the answer with one
//      cut missing or one extra (the only place a count gives it away);
//    - Normal/Hard ('moves'): a 2×2 design on two leaf cuts c1, c2 (each as
//      cut or moved); the answer is a random one of the four cells, the other
//      three are wrong, plus one different layout. Every cut position then
//      appears in exactly two of the four related figures, so "pick the
//      figure the others agree with" finds nothing.
// 3. Prove it: the answer's regions match the pieces one-to-one under turns
//    and flips; every wrong figure fails, with at least one region at least
//    `minDiff` from every piece; no two figures are the same piece set.
// 4. Scatter the pieces (turned, some turned over) in the panel.
// Rejected candidates are rebuilt from `seed ^ attempt`, so a seed always
// replays the same item.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { LEVELS, MATCH_TOL, SET_SIZE, type LevelSpec } from '../difficulty';
import { outline, type OutlineKind } from '../geom/outlines';
import { certifyFar, fit, hausdorff, mirrorSymmetric, perfectMatch, prep, type Shape } from '../geom/match';
import { area, centroid, dist, polylineHausdorff, resample, resampleOpen, type Poly } from '../geom/vec';
import { K, type Cut, type Figure, type JigsawItem, type JigsawOption, type OptionKind, type ShownPiece } from '../types';
import { figureOf, leafCuts, moveCut, randomChord, rulesFor, slice, type Slicing } from './slice';
import { scatter } from './layout';

/** Outline size the move ranges are measured against (units). */
const SIZE = 100;
const MAX_ATTEMPTS = 80;

export function attemptSeed(seed: number, attempt: number): number {
  return attempt === 0 ? seed >>> 0 : (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;
}

/** Why candidates were rejected (counts; read by tests to watch gate rates). */
export const rejectStats: Record<string, number> = {};
function reject(reason: string): null {
  rejectStats[reason] = (rejectStats[reason] ?? 0) + 1;
  return null;
}

const dense = (p: Poly) => resample(p, 1.25);

/** Distance between two cut lines in place (how far a cut visibly moved). */
export function cutShift(a: Poly, b: Poly): number {
  return polylineHausdorff(resampleOpen(a, 1.5), resampleOpen(b, 1.5));
}

/** The same cut line in place (ends first: most pairs differ there). */
function sameCut(a: Cut, b: Cut, tol = 1): boolean {
  if (a.arc !== b.arc) return false;
  const a0 = a.pts[0]!, a1 = a.pts[a.pts.length - 1]!, b0 = b.pts[0]!, b1 = b.pts[b.pts.length - 1]!;
  const ends = Math.min(Math.max(dist(a0, b0), dist(a1, b1)), Math.max(dist(a0, b1), dist(a1, b0)));
  return ends <= tol && cutShift(a.pts, b.pts) <= tol;
}

/**
 * How differently two figures are cut, in place: the largest distance from a
 * region of `a` to the nearest region of `b` (0 when b keeps all of a's regions).
 */
export function inPlaceShift(a: Poly[], b: Poly[]): number {
  const bd = b.map(dense);
  let worst = 0;
  for (const r of a) {
    const rd = dense(r);
    let best = Infinity;
    for (const q of bd) best = Math.min(best, hausdorff(rd, q, best));
    worst = Math.max(worst, best);
  }
  return worst;
}

export type Verdict = {
  /** The regions match the pieces one-to-one. */
  matched: boolean;
  /** Per region: least distance to any piece (capped once clearly far). */
  dists: number[];
  bad: number[];
  worst: number;
  worstDist: number;
};

/** Compare a figure's regions with the pieces under turns and flips. */
export function judge(regions: Poly[], pieces: Shape[], cap: number): Verdict {
  const shapes = regions.map(prep);
  const d = shapes.map((r) => pieces.map((p) => fit(r, p, cap).d));
  const dists = d.map((row) => Math.min(...row));
  const bad = dists.map((x, i) => (x > MATCH_TOL ? i : -1)).filter((i) => i >= 0);
  let worst = 0;
  dists.forEach((x, i) => {
    if (x > dists[worst]!) worst = i;
  });
  const m = perfectMatch(regions.length, pieces.length, (i, j) => d[i]![j]! <= MATCH_TOL);
  return { matched: m !== null, dists, bad, worst, worstDist: dists[worst]! };
}

/**
 * A region of the figure that is certified at least `minDiff` from every
 * piece under every turn and flip (branch and bound, see certifyFar), tried
 * from the farthest-looking one down; -1 if none can be certified.
 */
export function certifiedWorst(regions: Poly[], v: Verdict, pieces: Shape[], minDiff: number): number {
  const order = v.dists.map((d, i) => ({ d, i })).filter((x) => x.d >= minDiff).sort((x, y) => y.d - x.d);
  for (const { i } of order) {
    const r = prep(regions[i]!);
    if (pieces.every((p) => certifyFar(r, p, minDiff))) return i;
  }
  return -1;
}

/** Two figures are the same piece set (one-to-one under turns and flips). */
export function samePieceSet(a: Poly[], b: Poly[]): boolean {
  if (a.length !== b.length) return false;
  const sa = a.map(prep), sb = b.map(prep);
  return perfectMatch(a.length, b.length, (i, j) => fit(sa[i]!, sb[j]!, MATCH_TOL * 2).d <= MATCH_TOL) !== null;
}

/** For each figure, how many of its cuts reappear (in place) in each other figure, summed. */
export function agreementScores(cutSets: Cut[][]): number[] {
  return cutSets.map((cs, i) =>
    cutSets.reduce((acc, other, j) => {
      if (i === j) return acc;
      return acc + cs.filter((c) => other.some((o) => sameCut(c, o))).length;
    }, 0),
  );
}

/** The answer must not stand out as the unique most- or least-agreeing figure. */
export function agreementNeutral(scores: number[], answer: number): boolean {
  const a = scores[answer]!;
  const others = scores.filter((_, i) => i !== answer);
  return others.some((x) => x >= a) && others.some((x) => x <= a);
}

type Built = { kind: OptionKind; figure: Figure };

/**
 * Up to `count` different cut layouts of `base` (same piece and arc count),
 * each with a region at least `minDiff` from every piece and visibly cut
 * differently from the answer. A few spare layouts are tried for each kept.
 */
function freshLayouts(count: number, base: Poly, n: number, arcs: number, ans: Figure, pieces: Shape[], spec: LevelSpec, rng: Rng): Built[] | null {
  const out: Built[] = [];
  for (let k = 0; k < count * 5 && out.length < count; k++) {
    const s = slice(base, n, arcs, rng, spec.minAreaShare);
    if (!s) continue;
    const fig = figureOf(s);
    const v = judge(fig.regions, pieces, spec.minDiff + 2);
    if (v.matched || v.worstDist < spec.minDiff) continue;
    if (certifiedWorst(fig.regions, v, pieces, spec.minDiff) < 0) continue;
    if (inPlaceShift(ans.regions, fig.regions) < spec.minDiff) continue;
    if (out.some((o) => samePieceSet(o.figure.regions, fig.regions))) continue;
    out.push({ kind: 'layout', figure: fig });
  }
  return out.length === count ? out : null;
}

function replaceCut(s: Slicing, ci: number, moved: { pts: Poly; sag: number; pieces: [Poly, Poly] }): Slicing {
  const c = s.cuts[ci]!;
  const [ka, kb] = c.kids;
  return {
    regions: s.regions.map((r) => (r.id === ka ? { id: ka, poly: moved.pieces[0] } : r.id === kb ? { id: kb, poly: moved.pieces[1] } : r)),
    cuts: s.cuts.map((x, i) => (i === ci ? { ...x, pts: moved.pts, sag: moved.sag } : x)),
  };
}

/**
 * Move leaf cut `ci` until the figure is provably wrong: a region certified
 * at least minDiff from every piece. Only the cut's two pieces change, so the
 * far region is one of them and stays far in any figure that keeps this move.
 */
function provenMove(ans: Slicing, ci: number, spec: LevelSpec, rules: ReturnType<typeof rulesFor>, pieces: Shape[], rng: Rng) {
  for (let k = 0; k < 8; k++) {
    const m = moveCut(ans.cuts[ci]!, SIZE, spec.move[0], spec.move[1], rng, rules, spec.minDiff, cutShift);
    if (!m) continue;
    const fig = figureOf(replaceCut(ans, ci, m));
    const v = judge(fig.regions, pieces, spec.minDiff + 2);
    if (v.matched || v.worstDist < spec.minDiff) continue;
    if (certifiedWorst(fig.regions, v, pieces, spec.minDiff) < 0) continue;
    return m;
  }
  return null;
}

/**
 * Normal/Hard: a 2×2 design on two leaf cuts of one slicing — as cut, c1
 * moved, c2 moved, both moved. The answer is any one of the four cells
 * (drawn evenly), so it is not always the "untouched" slicing (a moved cut
 * tends to make regions less even, and an always-untouched answer would be
 * the most even figure). The figure differing from the answer in one cut is
 * 'moved', the opposite cell 'moved2'; the fifth is a fresh layout.
 */
function movesPlan(base: Slicing, spec: LevelSpec, total: number, n: number, rng: Rng): { ans: Slicing; wrong: Built[] } | null {
  const leaves = leafCuts(base);
  if (leaves.length < 2) return reject('leaves');
  const [c1, c2] = rng.shuffle(leaves.slice());
  const rules = rulesFor(total, n, spec.minAreaShare);
  const basePieces = figureOf(base).regions.map(prep);
  const m1 = provenMove(base, c1!, spec, rules, basePieces, rng);
  if (!m1) return reject('move1');
  const m2 = provenMove(base, c2!, spec, rules, basePieces, rng);
  if (!m2) return reject('move2');
  const s1 = replaceCut(base, c1!, m1);
  const cells: Slicing[][] = [
    [base, replaceCut(base, c2!, m2)],
    [s1, replaceCut(s1, c2!, m2)],
  ];
  const a = rng.int(0, 2), b = rng.int(0, 2);
  const ans = cells[a]![b]!;
  const ansFig = figureOf(ans);
  const pieces = ansFig.regions.map(prep);
  const arcs = ans.cuts.filter((c) => c.arc).length;
  const fresh = freshLayouts(1, base.cuts[0]!.parent, n, arcs, ansFig, pieces, spec, rng);
  if (!fresh) return reject('fresh');
  return {
    ans,
    wrong: [
      { kind: 'moved', figure: figureOf(cells[1 - a]![b]!) },
      { kind: 'moved', figure: figureOf(cells[a]![1 - b]!) },
      { kind: 'moved2', figure: figureOf(cells[1 - a]![1 - b]!) },
      ...fresh,
    ],
  };
}

/** Each figure has a region certified far from every region of the other (both ways). */
function farApart(a: Figure, b: Figure, minDiff: number): boolean {
  const sa = a.regions.map(prep), sb = b.regions.map(prep);
  const vb = judge(b.regions, sa, minDiff + 2);
  if (vb.matched || vb.worstDist < minDiff || certifiedWorst(b.regions, vb, sa, minDiff) < 0) return false;
  const va = judge(a.regions, sb, minDiff + 2);
  if (va.matched || va.worstDist < minDiff || certifiedWorst(a.regions, va, sb, minDiff) < 0) return false;
  return inPlaceShift(a.regions, b.regions) >= minDiff;
}

/**
 * Easy: the answer and three other cut layouts drawn the same way, each pair
 * (answer, layout) far apart in both directions — every layout has a region
 * no answer piece fits, and the answer has a region that fits no layout
 * region — so the answer is filtered exactly like the layouts and cannot
 * stand out by how its regions look. The fifth figure is one of the three
 * layouts with a cut missing or an extra cut (the Easy-only count difference).
 */
function layoutsPlan(base: Poly, spec: LevelSpec, total: number, n: number, arcs: number, rng: Rng): { ans: Slicing; wrong: Built[] } | null {
  const ans0 = slice(base, n, arcs, rng, spec.minAreaShare);
  if (!ans0) return reject('slice');
  const ansF = figureOf(ans0);
  const pool: Slicing[] = [ans0];
  for (let k = 0; k < 16 && pool.length < 4; k++) {
    const s = slice(base, n, arcs, rng, spec.minAreaShare);
    if (!s) continue;
    const f = figureOf(s);
    if (!farApart(ansF, f, spec.minDiff)) continue;
    if (pool.slice(1).some((p) => samePieceSet(figureOf(p).regions, f.regions))) continue;
    pool.push(s);
  }
  if (pool.length < 4) return reject('layout-slice');
  const ans = pool[0]!;
  const rest = pool.slice(1);
  const wrong: Built[] = rest.map((s) => ({ kind: 'layout', figure: figureOf(s) }));
  const src = rng.pick(rest);
  const leaves = leafCuts(src!);
  if (rng.bool() && leaves.length > 0) {
    // one cut missing: merge a leaf cut's two pieces back into its parent
    const ci = rng.pick(leaves);
    const c = src!.cuts[ci]!;
    const regions = src!.regions.filter((r) => r.id !== c.kids[0] && r.id !== c.kids[1]).map((r) => r.poly);
    regions.push(c.parent);
    wrong.push({ kind: 'missing', figure: { regions, cuts: src!.cuts.filter((_, i) => i !== ci).map((x) => ({ pts: x.pts, arc: x.arc })) } });
  } else {
    // one extra cut through a large piece
    const rules = rulesFor(total, n + 1, spec.minAreaShare);
    const order = src!.regions.slice().sort((x, y) => area(y.poly) - area(x.poly));
    let done = false;
    for (const r of order) {
      const c = randomChord(r.poly, false, rng, rules);
      if (!c) continue;
      const regions = src!.regions.filter((x) => x.id !== r.id).map((x) => x.poly).concat(c.pieces);
      wrong.push({ kind: 'extra', figure: { regions, cuts: [...figureOf(src!).cuts, { pts: c.pts, arc: false }] } });
      done = true;
      break;
    }
    if (!done) return reject('extra');
  }
  return { ans: ans!, wrong };
}

function tryBuild(level: Pro1Level, kind: OutlineKind, answerPos: number, rng: Rng, id: string): JigsawItem | null {
  const spec = LEVELS[level];
  const base = outline(kind);
  const total = area(base);
  const n = rng.int(spec.pieces[0], spec.pieces[1] + 1);
  const arcs = Math.min(n - 1, rng.int(spec.arcs[0], spec.arcs[1] + 1));
  let ans: Slicing | null;
  let wrong: Built[] | null;
  if (spec.plan === 'layouts') {
    const built = layoutsPlan(base, spec, total, n, arcs, rng);
    if (!built) return reject('wrong');
    ({ ans, wrong } = built);
  } else {
    const s0 = slice(base, n, arcs, rng, spec.minAreaShare);
    if (!s0) return reject('slice');
    const built = movesPlan(s0, spec, total, n, rng);
    if (!built) return reject('wrong');
    ({ ans, wrong } = built);
  }
  if (!wrong) return reject('wrong');

  // pieces = the answer's regions
  const ansFig = figureOf(ans);
  const pieceShapes = ansFig.regions.map(prep);
  // no "the others agree with it" shortcut (cheap, so first)
  if (!agreementNeutral(agreementScores([ansFig.cuts, ...wrong.map((w) => w.figure.cuts)]), 0)) return reject('agreement');

  // proofs
  // (the answer's own regions are the pieces; tests re-prove it from the posed pieces)
  const cap = spec.minDiff + 2;
  const verdicts: Verdict[] = [];
  for (let i = 0; i < wrong.length; i++) {
    const v = judge(wrong[i]!.figure.regions, pieceShapes, cap);
    verdicts.push(v);
    if (v.matched || v.worstDist < spec.minDiff || v.bad.length === 0) return reject('distractor-close');
    // the proof: one region certified far from every piece (so no one-to-one match exists)
    const w = certifiedWorst(wrong[i]!.figure.regions, v, pieceShapes, spec.minDiff);
    if (w < 0) return reject('uncertified');
    v.worst = w;
    if (inPlaceShift(ansFig.regions, wrong[i]!.figure.regions) < spec.minDiff) return reject('in-place');
    for (let j = 0; j < i; j++) if (samePieceSet(wrong[i]!.figure.regions, wrong[j]!.figure.regions)) return reject('duplicate');
  }

  // option order: the answer at `answerPos`, wrong figures shuffled around it
  const shuffled = rng.shuffle(wrong.map((w, i) => ({ w, v: verdicts[i]! })));
  const opts: JigsawOption[] = [];
  let wi = 0;
  for (let k = 0; k < K; k++) {
    if (k === answerPos) opts.push({ kind: 'answer', figure: ansFig, bad: [], worst: 0, worstDist: 0 });
    else {
      const { w, v } = shuffled[wi++]!;
      opts.push({ kind: w.kind, figure: w.figure, bad: v.bad, worst: v.worst, worstDist: v.worstDist });
    }
  }

  // flips: prefer pieces whose flip shows (not mirror-symmetric)
  const nFlip = Math.min(n, Math.floor(spec.flipShare * n + rng.next()));
  const asym = pieceShapes.map((s, i) => (mirrorSymmetric(s, MATCH_TOL) ? -1 : i)).filter((i) => i >= 0);
  const flipSet = new Set(rng.shuffle(asym).slice(0, nFlip));
  const order = rng.shuffle(ansFig.regions.map((_, i) => i));
  const centred = order.map((ri) => {
    const c = centroid(ansFig.regions[ri]!);
    return { ri, c, shape: ansFig.regions[ri]!.map((q) => ({ x: q.x - c.x, y: q.y - c.y })) };
  });
  const placed = scatter(
    centred.map((x) => x.shape),
    centred.map((x) => flipSet.has(x.ri)),
    spec.minTurn,
    rng,
  );
  if (!placed) return reject('scatter');
  const pieces: ShownPiece[] = centred.map((x, i) => ({
    shape: x.shape,
    home: x.c,
    at: placed.places[i]!.at,
    deg: placed.places[i]!.deg,
    flip: placed.places[i]!.flip,
    region: x.ri,
  }));

  return { id, level, outline: kind, outlinePoly: base, pieces, panel: { w: 200, h: placed.h }, options: opts, answer: answerPos };
}

/**
 * One item. `outline` pins the figure and `answerPos` the answer's letter
 * (a session spreads both evenly).
 */
export function generateItem(
  level: Pro1Level,
  seed: number,
  opts: { outline?: OutlineKind; answerPos?: number; id?: string } = {},
): JigsawItem {
  const spec = LEVELS[level];
  const first = makeRng(seed);
  const kind = opts.outline ?? first.pick(spec.outlines);
  const answerPos = opts.answerPos ?? first.int(0, K);
  const id = opts.id ?? `jg-${level}-${seed >>> 0}`;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng(attemptSeed(seed, attempt + 1));
    // a stubborn outline/seed pair: after half the attempts, let the outline vary
    const k = attempt < MAX_ATTEMPTS / 2 ? kind : rng.pick(spec.outlines);
    const item = tryBuild(level, k, answerPos, rng, id);
    if (item) return item;
  }
  throw new Error(`mock-jigsaw: no valid ${level} item for seed ${seed}`);
}

export type Plan = { outline: OutlineKind; answerPos: number; seed: number };

/**
 * A session's plan from one rng: outlines dealt round-robin from shuffled
 * decks (every outline of the level before any repeats), and answer letters
 * dealt from shuffled decks of A–E (20 items = each letter exactly 4 times).
 */
export function planSession(level: Pro1Level, seed: number, count = SET_SIZE): Plan[] {
  const rng = makeRng(seed);
  const spec = LEVELS[level];
  const outlines: OutlineKind[] = [];
  while (outlines.length < count) outlines.push(...rng.shuffle(spec.outlines.slice()));
  const letters: number[] = [];
  while (letters.length < count) letters.push(...rng.shuffle([0, 1, 2, 3, 4]));
  return Array.from({ length: count }, (_, i) => ({
    outline: outlines[i]!,
    answerPos: letters[i]!,
    seed: (rng.next() * 0x100000000) >>> 0,
  }));
}

export function generateSession(level: Pro1Level, seed: number, count = SET_SIZE): JigsawItem[] {
  const plan = planSession(level, seed, count);
  return plan.map((_, i) => sessionItem(level, seed, plan, i));
}

/** Item i of a planned session (same item whether built alone or with the rest). */
export function sessionItem(level: Pro1Level, seed: number, plan: Plan[], i: number): JigsawItem {
  const p = plan[i]!;
  return generateItem(level, p.seed, { outline: p.outline, answerPos: p.answerPos, id: `jg-${level}-${seed >>> 0}-${i}` });
}
