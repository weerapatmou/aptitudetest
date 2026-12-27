import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { LevelSpec } from '../difficulty';
import type { Difficulty, HiddenItem } from '../types';
import {
  DIRS,
  Drawing,
  bboxOf,
  insidePoly,
  isDiag,
  offsetOf,
  paramOf,
  pointAt,
  segFrom,
  translatePts,
  type Dir,
  type P,
  type Seg,
} from './lattice';
import type { ShapeDef } from './shapes';
import { REGION_SHAPES } from './regions';
import { bestPlacement, moveEdge, placedParity, stillUnique, verifyUnique } from './verify';

// Builds one complex figure that hides legend[answer] — same size, same
// orientation — and no other legend shape. Three steps, every line checked as
// it is added (a line that would let a wrong shape fit, or the answer fit
// twice, is refused):
//   1. embed the target;
//   2. camouflage: wrong shapes drawn with one edge missing, small regions
//      that share part of a target edge, lines across the target, and target
//      edges carried on past their corners;
//   3. background lines, then every loose end is run on to the next line.

type Ctx = {
  dr: Drawing;
  n: number;
  frame: P[];
  parity: 0 | 1;
  legend: readonly ShapeDef[];
  answer: number;
  /** Missing edges of planted near-misses: no line may ever cover them. */
  reserved: Seg[];
  dirCount: Record<Dir, number>;
};

function overlapsReserved(ctx: Ctx, s: Seg): boolean {
  return ctx.reserved.some((r) => r.dir === s.dir && r.k === s.k && s.lo < r.hi && s.hi > r.lo);
}

/** Add segments if the item stays valid; all or nothing. */
function tryAdd(ctx: Ctx, segs: Seg[]): boolean {
  const fresh = segs.filter((s) => s.hi > s.lo && !ctx.dr.covers(s.dir, s.k, s.lo, s.hi));
  if (fresh.length === 0) return false;
  if (fresh.some((s) => overlapsReserved(ctx, s))) return false;
  const next = ctx.dr.clone();
  for (const s of fresh) next.add(s);
  if (!stillUnique(ctx.legend, ctx.answer, next)) return false;
  ctx.dr = next;
  for (const s of fresh) ctx.dirCount[s.dir]++;
  return true;
}

// ── Frame ────────────────────────────────────────────────────────────────────

function makeFrame(n: number, spec: LevelSpec, rng: Rng): { frame: P[]; parity: 0 | 1 } {
  const parity = rng.int(0, 2) as 0 | 1;
  const cut = [0, 0, 0, 0];
  if (rng.bool(spec.chamferP)) {
    const c = parity === 0 ? 2 : 3;
    const corners = rng.shuffle([0, 1, 2, 3]).slice(0, rng.int(1, 3));
    for (const i of corners) cut[i] = c;
  }
  const [tl, tr, br, bl] = cut as [number, number, number, number];
  const frame: P[] = [];
  if (tl) frame.push([0, tl], [tl, 0]);
  else frame.push([0, 0]);
  if (tr) frame.push([n - tr, 0], [n, tr]);
  else frame.push([n, 0]);
  if (br) frame.push([n, n - br], [n - br, n]);
  else frame.push([n, n]);
  if (bl) frame.push([bl, n], [0, n - bl]);
  else frame.push([0, n]);
  return { frame, parity };
}

/** Is p inside or on the (convex, clockwise) frame? strict = not on it. */
function inFrame(p: P, frame: readonly P[], strict: boolean): boolean {
  for (let i = 0; i < frame.length; i++) {
    const a = frame[i]!;
    const b = frame[(i + 1) % frame.length]!;
    const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    if (strict ? c <= 0 : c < 0) return false;
  }
  return true;
}

/** Every translation that puts `shape` inside the frame with lattice-consistent diagonals. */
function placements(shape: ShapeDef, ctx: Ctx, strict: boolean): P[] {
  const out: P[] = [];
  for (let ty = 0; ty <= ctx.n - shape.h; ty++) {
    for (let tx = 0; tx <= ctx.n - shape.w; tx++) {
      const t: P = [tx, ty];
      const par = placedParity(shape, t);
      if (par !== null && par !== ctx.parity) continue;
      if (shape.pts.every((p) => inFrame([p[0] + tx, p[1] + ty], ctx.frame, strict))) out.push(t);
    }
  }
  return out;
}

const shapeSegs = (shape: ShapeDef, t: P, skip = -1): Seg[] =>
  shape.edges.filter((_, i) => i !== skip).map((e) => moveEdge(e, t));

// ── Lines ────────────────────────────────────────────────────────────────────

/** Offsets of lines of direction d that cross the frame's interior. */
function offsetsInFrame(d: Dir, ctx: Ctx): number[] {
  const vals = ctx.frame.map((p) => offsetOf(d, p));
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const out: number[] = [];
  for (let k = lo + 1; k < hi; k++) {
    if (isDiag(d) && ((k % 2) + 2) % 2 !== ctx.parity) continue;
    out.push(k);
  }
  return out;
}

/** A span along (d, k) from one drawn line to another, `hops` crossings long. */
function spanFrom(ctx: Ctx, d: Dir, k: number, start: number, dirSign: 1 | -1, hops: number): Seg | null {
  const stops = ctx.dr.stops(d, k);
  const beyond = dirSign > 0 ? stops.filter((s) => s > start) : stops.filter((s) => s < start).reverse();
  if (beyond.length === 0) return null;
  const end = beyond[Math.min(hops, beyond.length) - 1]!;
  return { dir: d, k, lo: Math.min(start, end), hi: Math.max(start, end) };
}

function pickDir(ctx: Ctx, rng: Rng): Dir {
  // Favour the directions drawn least, so the figure's slants stay balanced.
  const min = Math.min(...DIRS.map((d) => ctx.dirCount[d]));
  const w = DIRS.map((d) => 1 / (1 + ctx.dirCount[d] - min) ** 2);
  let r = rng.next() * w.reduce((s, x) => s + x, 0);
  for (let i = 0; i < DIRS.length; i++) {
    r -= w[i]!;
    if (r <= 0) return DIRS[i]!;
  }
  return DIRS[3]!;
}

function addBackgroundLine(ctx: Ctx, rng: Rng): boolean {
  // Draw several candidates and try the ones through the emptiest parts of
  // the frame first, so the lines spread out and a dense cluster never
  // points at the target.
  const occ = occupancy(ctx.dr, ctx.n);
  const cands: { s: Seg; score: number }[] = [];
  for (let tries = 0; tries < 30 && cands.length < 10; tries++) {
    const d = pickDir(ctx, rng);
    const k = rng.pick(offsetsInFrame(d, ctx));
    const stops = ctx.dr.stops(d, k);
    if (stops.length < 2) continue;
    const i = rng.int(0, stops.length - 1);
    const j = Math.min(stops.length - 1, i + rng.int(1, 4));
    const s: Seg = { dir: d, k, lo: stops[i]!, hi: stops[j]! };
    if (ctx.dr.covers(s.dir, s.k, s.lo, s.hi)) continue;
    cands.push({ s, score: emptiness(s, occ, ctx.n) + rng.next() * 0.25 });
  }
  cands.sort((a, b) => b.score - a.score);
  for (const c of cands) if (tryAdd(ctx, [c.s])) return true;
  return false;
}

// ── Density ──────────────────────────────────────────────────────────────────

/** Unit cells a segment runs through or along (index y·n + x). */
export function cellsOf(s: Seg, n: number): number[] {
  const out: number[] = [];
  const push = (x: number, y: number) => {
    if (x >= 0 && y >= 0 && x < n && y < n) out.push(y * n + x);
  };
  for (let p = s.lo; p < s.hi; p++) {
    if (s.dir === 'H') {
      push(p, s.k - 1);
      push(p, s.k);
    } else if (s.dir === 'V') {
      push(s.k - 1, p);
      push(s.k, p);
    } else if (s.dir === 'D') push(p, p - s.k);
    else push(p, s.k - p - 1);
  }
  return out;
}

/** How many drawn segments touch each unit cell. */
export function occupancy(dr: Drawing, n: number): Uint8Array {
  const occ = new Uint8Array(n * n);
  for (const s of dr.segments()) for (const c of cellsOf(s, n)) occ[c] = Math.min(255, occ[c]! + 1);
  return occ;
}

function emptiness(s: Seg, occ: Uint8Array, n: number): number {
  const cells = cellsOf(s, n);
  if (cells.length === 0) return 0;
  return cells.filter((c) => occ[c] === 0).length / cells.length;
}

/** Side of the largest square of unit cells that no line touches. */
export function largestEmptySquare(dr: Drawing, n: number): number {
  const occ = occupancy(dr, n);
  const dp = new Uint8Array(n * n);
  let best = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (occ[y * n + x]) continue;
      const v = x > 0 && y > 0 ? 1 + Math.min(dp[y * n + x - 1]!, dp[(y - 1) * n + x]!, dp[(y - 1) * n + x - 1]!) : 1;
      dp[y * n + x] = v;
      best = Math.max(best, v);
    }
  }
  return best;
}

// ── Camouflage ───────────────────────────────────────────────────────────────

type Planted = { shape: number; t: P; missing: number };

/**
 * Draw a wrong legend shape with exactly one (whole) edge missing. The first
 * one interlocks with the target; the rest go where the figure is emptiest.
 */
function plantNearMiss(ctx: Ctx, si: number, target: { pts: P[] }, nearTarget: boolean, rng: Rng): Planted | null {
  const shape = ctx.legend[si]!;
  const tb = bboxOf(target.pts);
  const overlaps = (t: P) => t[0] < tb.maxX && t[0] + shape.w > tb.minX && t[1] < tb.maxY && t[1] + shape.h > tb.minY;
  const occ = occupancy(ctx.dr, ctx.n);
  const score = (t: P) => {
    const segs = shapeSegs(shape, t);
    // Interlock: shares at least one line with the drawing.
    const shares = segs.some((s) => ctx.dr.uncovered(s.dir, s.k, s.lo, s.hi) < s.hi - s.lo) ? 0.5 : 0;
    const cells = segs.flatMap((s) => cellsOf(s, ctx.n));
    const empty = cells.filter((c) => occ[c] === 0).length / Math.max(1, cells.length);
    return (nearTarget ? (overlaps(t) ? 1 : 0) : empty) + shares + rng.next() * 0.4;
  };
  const ordered = placements(shape, ctx, false)
    .map((t) => ({ t, sc: score(t) }))
    .sort((a, b) => b.sc - a.sc)
    .map((x) => x.t);
  for (const t of ordered.slice(0, 40)) {
    const segs = shapeSegs(shape, t);
    // The missing edge: wholly undrawn now, at least 2 units long when possible.
    const open = segs
      .map((s, i) => ({ s, i }))
      .filter(({ s }) => ctx.dr.uncovered(s.dir, s.k, s.lo, s.hi) === s.hi - s.lo);
    if (open.length === 0) continue;
    const long = open.filter(({ s }) => s.hi - s.lo >= 2);
    const { s: gap, i: miss } = rng.pick(long.length > 0 ? long : open);
    const rest = segs.filter((_, i) => i !== miss);
    ctx.reserved.push(gap);
    if (tryAdd(ctx, rest)) return { shape: si, t, missing: miss };
    ctx.reserved.pop();
  }
  return null;
}

/** A small closed region sharing part of a target edge. */
function addRegion(ctx: Ctx, target: { shape: ShapeDef; t: P }, rng: Rng): boolean {
  const tSegs = shapeSegs(target.shape, target.t);
  for (let tries = 0; tries < 30; tries++) {
    const reg = rng.pick(REGION_SHAPES);
    const te = rng.pick(tSegs);
    const re = reg.edges.filter((e) => e.dir === te.dir);
    if (re.length === 0) continue;
    const e = rng.pick(re);
    // Slide the region along the target edge's line so the two overlap partly.
    const slide = rng.int(te.lo - (e.hi - e.lo) + 1, te.hi);
    const base = moveEdge(e, [0, 0]);
    const t = translationFor(e.dir, te.k - base.k, slide - base.lo);
    if (!t) continue;
    const par = placedParity(reg, t);
    if (par !== null && par !== ctx.parity) continue;
    if (!reg.pts.every((p) => inFrame([p[0] + t[0], p[1] + t[1]], ctx.frame, false))) continue;
    const segs = shapeSegs(reg, t);
    const moved = segs[reg.edges.indexOf(e)]!;
    const overlap = Math.min(moved.hi, te.hi) - Math.max(moved.lo, te.lo);
    if (overlap < 1 || (moved.lo >= te.lo && moved.hi <= te.hi && te.hi - te.lo === moved.hi - moved.lo)) continue;
    if (tryAdd(ctx, segs)) return true;
  }
  return false;
}

/** The translation that shifts a line of direction d by dk and its params by dp. */
function translationFor(d: Dir, dk: number, dp: number): P | null {
  switch (d) {
    case 'H':
      return [dp, dk];
    case 'V':
      return [dk, dp];
    case 'D':
      return [dp, dp - dk];
    case 'A':
      return [dp, dk - dp];
  }
}

/** A line across the target's interior, from one drawn line to another. */
function addCrossing(ctx: Ctx, targetPts: P[], rng: Rng): boolean {
  for (let tries = 0; tries < 30; tries++) {
    const d = rng.pick(DIRS);
    const vals = targetPts.map((p) => offsetOf(d, p));
    const ks: number[] = [];
    for (let k = Math.min(...vals) + 1; k < Math.max(...vals); k++) {
      if (isDiag(d) && ((k % 2) + 2) % 2 !== ctx.parity) continue;
      ks.push(k);
    }
    if (ks.length === 0) continue;
    const k = rng.pick(ks);
    const stops = ctx.dr.stops(d, k);
    const inside: number[] = [];
    for (let m = 0; m + 1 < stops.length; m++) {
      const mid = (stops[m]! + stops[m + 1]!) / 2;
      const p = pointAt(d, k, mid);
      if (insidePoly(p, targetPts)) inside.push(m);
    }
    if (inside.length === 0) continue;
    const m = rng.pick(inside);
    const i = Math.max(0, m - rng.int(0, 2));
    const j = Math.min(stops.length - 1, m + 1 + rng.int(0, 2));
    if (tryAdd(ctx, [{ dir: d, k, lo: stops[i]!, hi: stops[j]! }])) return true;
  }
  return false;
}

/** Carry an edge's line on past one or both of its corners. */
function continueEdge(ctx: Ctx, s: Seg, rng: Rng, both: boolean): boolean {
  const iv = ctx.dr.intervals(s.dir, s.k);
  let L = s.lo;
  let H = s.hi;
  for (let i = 0; i < iv.length; i += 2) {
    if (iv[i]! <= s.lo && iv[i + 1]! >= s.hi) {
      L = iv[i]!;
      H = iv[i + 1]!;
    }
  }
  const ends: (1 | -1)[] = both ? [1, -1] : [rng.bool() ? 1 : -1];
  let done = false;
  for (const sign of ends) {
    if ((sign > 0 && H > s.hi) || (sign < 0 && L < s.lo)) {
      done = true; // already runs on at this end
      continue;
    }
    for (const hops of rng.bool(0.4) ? [2, 1] : [1, 2]) {
      const span = spanFrom(ctx, s.dir, s.k, sign > 0 ? s.hi : s.lo, sign, hops);
      if (span && tryAdd(ctx, [span])) {
        done = true;
        break;
      }
    }
  }
  return done;
}

/** Run every loose end on to the next drawn line. */
function tieLooseEnds(ctx: Ctx): boolean {
  for (let guard = 0; guard < 80; guard++) {
    const loose = ctx.dr.looseEnds();
    if (loose.length === 0) return true;
    const { seg, end, p } = loose[0]!;
    const start = paramOf(seg.dir, p);
    let ok = false;
    for (const hops of [1, 2, 3]) {
      const span = spanFrom(ctx, seg.dir, seg.k, start, end === 'hi' ? 1 : -1, hops);
      if (span && tryAdd(ctx, [span])) {
        ok = true;
        break;
      }
    }
    if (!ok) return false;
  }
  return false;
}

// ── Main ─────────────────────────────────────────────────────────────────────

/** A target edge "runs on" if its drawn line extends past one of its corners. */
function continuedCount(dr: Drawing, segs: Seg[]): number {
  return segs.filter((s) => {
    const iv = dr.intervals(s.dir, s.k);
    for (let i = 0; i < iv.length; i += 2) {
      if (iv[i]! <= s.lo && iv[i + 1]! >= s.hi) return iv[i]! < s.lo || iv[i + 1]! > s.hi;
    }
    return false;
  }).length;
}

export function buildFigure(
  legend: readonly ShapeDef[],
  answer: number,
  difficulty: Difficulty,
  spec: LevelSpec,
  seed: number,
  rng: Rng,
): HiddenItem | null {
  const n = spec.size;
  const { frame, parity } = makeFrame(n, spec, rng);
  const ctx: Ctx = {
    dr: new Drawing(),
    n,
    frame,
    parity,
    legend,
    answer,
    reserved: [],
    dirCount: { H: 0, V: 0, D: 0, A: 0 },
  };
  for (let i = 0; i < frame.length; i++) {
    const s = segFrom(frame[i]!, frame[(i + 1) % frame.length]!);
    ctx.dr.add(s);
    ctx.dirCount[s.dir]++;
  }

  // 1. Embed the target.
  const shape = legend[answer]!;
  const all = placements(shape, ctx, false);
  const onFrame = (t: P) => shape.pts.some((p) => !inFrame([p[0] + t[0], p[1] + t[1]], frame, true));
  const touching = all.filter(onFrame);
  const free = all.filter((t) => !onFrame(t));
  const flushEdge = (t: P) => shapeSegs(shape, t).some((s) => ctx.dr.covers(s.dir, s.k, s.lo, s.hi));
  const flush = touching.filter(flushEdge);
  const pool = flush.length > 0 && rng.bool(spec.onFrameP) ? flush : free;
  if (pool.length === 0) return null;
  const t = rng.pick(pool);
  const targetPts = translatePts(shape.pts, t);
  const targetSegs = shapeSegs(shape, t);
  for (const s of targetSegs) {
    ctx.dr.add(s);
    ctx.dirCount[s.dir]++;
  }
  if (!stillUnique(legend, answer, ctx.dr)) return null;

  // 2. Camouflage.
  const wrong = rng.shuffle(legend.map((_, i) => i).filter((i) => i !== answer));
  const planted: Planted[] = [];
  for (const si of wrong.slice(0, spec.nearMisses)) {
    const p = plantNearMiss(ctx, si, { pts: targetPts }, planted.length === 0, rng);
    if (!p) return null;
    planted.push(p);
  }
  const nRegions = rng.int(spec.regions[0], spec.regions[1] + 1);
  let regions = 0;
  for (let r = 0; r < nRegions; r++) if (addRegion(ctx, { shape, t }, rng)) regions++;
  if (regions < spec.regions[0]) return null;

  const nCross = rng.int(spec.crossings[0], spec.crossings[1] + 1);
  let crossings = 0;
  for (let c = 0; c < nCross; c++) if (addCrossing(ctx, targetPts, rng)) crossings++;
  if (crossings < spec.crossings[0]) return null;

  // Edge continuation: the target's edges, and the planted shapes' edges at
  // the same rate, so "lines that stop at a corner" never marks one of them.
  const nCont = Math.round(spec.continueFrac * targetSegs.length);
  for (const s of rng.shuffle(targetSegs).slice(0, nCont)) continueEdge(ctx, s, rng, spec.continueFrac >= 1 || rng.bool(0.5));
  for (const p of planted) {
    const segs = shapeSegs(legend[p.shape]!, p.t, p.missing);
    for (const s of rng.shuffle(segs).slice(0, Math.round(spec.continueFrac * segs.length))) continueEdge(ctx, s, rng, rng.bool(0.5));
  }

  // 3. Background, then no loose ends.
  // Background fills up to a total line count drawn independently of the
  // target, so the number of lines says nothing about its side count.
  const total = rng.int(spec.lines[0], spec.lines[1] + 1);
  for (let tries = 0; ctx.dr.lineCount < total && tries < 40; tries++) addBackgroundLine(ctx, rng);
  // Every direction appears at least twice: a slant missing from the picture
  // would rule legend shapes out without looking for them.
  for (const d of DIRS) {
    for (let tries = 0; ctx.dirCount[d] < 2 && tries < 12; tries++) {
      const k = rng.pick(offsetsInFrame(d, ctx));
      const stops = ctx.dr.stops(d, k);
      if (stops.length < 2) continue;
      const i = rng.int(0, stops.length - 1);
      tryAdd(ctx, [{ dir: d, k, lo: stops[i]!, hi: stops[Math.min(stops.length - 1, i + rng.int(1, 3))]! }]);
    }
  }
  if (!tieLooseEnds(ctx)) return null;

  // 4. Verify the finished item from scratch.
  const dr = ctx.dr;
  const segments = dr.segments();
  const perDir = (d: Dir) => segments.filter((s) => s.dir === d).length;
  if (DIRS.some((d) => perDir(d) < 2)) return null;
  if (dr.lineCount < spec.lines[0] || dr.lineCount > spec.lines[1]) return null;
  const anchors = dr.vertices();
  const verdict = verifyUnique(legend, answer, dr, anchors);
  if (!verdict.ok) return null;
  const at = verdict.fits[answer]![0]!;
  if (at[0] !== t[0] || at[1] !== t[1]) return null;
  const box = { minX: 0, minY: 0, maxX: n, maxY: n };
  const near = legend.map((s, i) =>
    i === answer
      ? { t, covered: s.edges.map(() => true), coveredCount: s.edges.length, missing: s.edges.map(() => 0) }
      : bestPlacement(s, dr, box, anchors) ?? {
          t: [0, 0] as P,
          covered: s.edges.map(() => false),
          coveredCount: 0,
          missing: s.edges.map(() => 0),
        },
  );
  const nearMisses = near.filter((p, i) => i !== answer && p.coveredCount === legend[i]!.edges.length - 1).length;
  if (nearMisses < spec.nearMisses) return null;
  const continued = continuedCount(dr, targetSegs);
  if (continued < nCont) return null;

  return {
    seed,
    difficulty,
    size: n,
    frame,
    segments,
    answerIndex: answer,
    answerAt: t,
    near,
    stats: { continued, crossings, regions, nearMisses, lines: dr.lineCount, emptiest: largestEmptySquare(dr, n) },
  };
}
