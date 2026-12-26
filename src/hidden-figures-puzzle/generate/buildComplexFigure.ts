import type { Rng } from '../../rotation-puzzle/generate/rng';
import type { ComplexFigure, Pt, Segment, ShapeDef } from '../types';
import type { LevelSpec } from './difficulty';
import {
  add,
  bbox,
  clipLineToConvex,
  collinear,
  crossV,
  dist,
  insideConvex,
  mul,
  polyEdges,
  seg,
  segA,
  segB,
  segIntersection,
  sub,
  translate,
  unit,
} from './geometry';
import {
  EXACT,
  NEAR,
  QUALITY,
  SHOWN,
  arrangementIssue,
  arrangementPoints,
  edgeCoverage,
  findPlacements,
  hasSliver,
  outlineCoverage,
  outlineFits,
  pairIssue,
} from './verify';

// ── One shared unit system ───────────────────────────────────────────────────
// Figures live in a fixed 160×160 viewBox; legend cells in a fixed 72×72 one.
// The UI draws both at the same px per unit, so the hidden shape appears at
// exactly the legend's size.
export const FIGURE_SIZE = 160;
export const FIGURE_VIEWBOX = `${-FIGURE_SIZE / 2} ${-FIGURE_SIZE / 2} ${FIGURE_SIZE} ${FIGURE_SIZE}`;
export const LEGEND_SIZE = 72;
export const LEGEND_VIEWBOX = `${-LEGEND_SIZE / 2} ${-LEGEND_SIZE / 2} ${LEGEND_SIZE} ${LEGEND_SIZE}`;
/** Largest frame extent (rect side / diamond diagonal) in figure units. */
const FRAME_MAX = 148;

type Ctx = {
  frame: Pt[];
  segs: Segment[];
  points: Pt[];
};

// ── Drawing helpers ──────────────────────────────────────────────────────────

function chord(a: Pt, b: Pt, frame: Pt[]): Segment | null {
  const hit = clipLineToConvex(a, unit(sub(b, a)), frame);
  return hit ? seg(hit[0], hit[1]) : null;
}

/** Hits of the ray p + t·d (t > minT) on drawn segments, nearest first. */
function rayHits(p: Pt, d: Pt, segs: Segment[], minT = 0.75): number[] {
  const out: number[] = [];
  for (const s of segs) {
    const q = segA(s);
    const v = sub(segB(s), q);
    const den = crossV(d, v);
    if (Math.abs(den) < 1e-9) continue;
    const qp = sub(q, p);
    const t = crossV(qp, v) / den;
    const u = crossV(qp, d) / den;
    if (t > minT && u >= -1e-6 && u <= 1 + 1e-6) out.push(t);
  }
  return out.sort((x, y) => x - y);
}

/** Is `p` either an existing meeting point or clearly apart from all of them? */
function cleanPoint(p: Pt, points: Pt[]): boolean {
  for (const q of points) {
    const d = dist(p, q);
    if (d >= QUALITY.samePoint && d < QUALITY.minVertexGap) return false;
  }
  return true;
}

/** How far to carry a ray on: the first line it meets at a clean point. */
function stopAt(p: Pt, d: Pt, ctx: Ctx): number | null {
  const hits = rayHits(p, d, ctx.segs);
  for (const t of hits) if (cleanPoint(add(p, mul(d, t)), ctx.points)) return t;
  // A vertex already on a line (e.g. on the frame) may stop right there.
  return hits.length === 0 && rayHits(p, d, ctx.segs, -1e-6).length > 0 ? 0 : null;
}

/** Edge a→b carried on, at both ends, to a line already drawn. */
function extendToNext(a: Pt, b: Pt, ctx: Ctx): Segment | null {
  const d = unit(sub(b, a));
  const fwd = stopAt(b, d, ctx);
  const back = stopAt(a, mul(d, -1), ctx);
  if (fwd === null || back === null) return null;
  return seg(add(a, mul(d, -back)), add(b, mul(d, fwd)));
}

/** Would adding `s` keep the drawing clean (no slivers, double lines, glancing crossings)? */
function acceptable(ctx: Ctx, s: Segment, allowCollinear = false): boolean {
  return rejectReason(ctx, s, allowCollinear) === null;
}

function rejectReason(ctx: Ctx, s: Segment, allowCollinear = false): string | null {
  for (const t of ctx.segs) {
    if (!allowCollinear && collinear(s, t)) return 'collinear';
    const pi = pairIssue(s, t);
    if (pi) return pi;
  }
  const fresh: Pt[] = [segA(s), segB(s)];
  for (const t of ctx.segs) {
    const p = segIntersection(s, t, 1e-6);
    if (p) fresh.push(p);
  }
  for (let i = 0; i < fresh.length; i++) {
    const p = fresh[i]!;
    for (const q of ctx.points) {
      const d = dist(p, q);
      if (d >= QUALITY.samePoint && d < QUALITY.minVertexGap) return i < 2 ? 'gap-end' : 'gap-cross';
    }
    for (let j = i + 1; j < fresh.length; j++) {
      const d = dist(p, fresh[j]!);
      if (d >= QUALITY.samePoint && d < QUALITY.minVertexGap) return 'gap-self';
    }
  }
  return null;
}

function push(ctx: Ctx, s: Segment): void {
  const fresh: Pt[] = [segA(s), segB(s)];
  for (const t of ctx.segs) {
    const p = segIntersection(s, t, 1e-6);
    if (p) fresh.push(p);
  }
  ctx.segs.push(s);
  for (const p of fresh) {
    if (!ctx.points.some((q) => dist(p, q) < QUALITY.samePoint)) ctx.points.push(p);
  }
}

// ── Frame and placement ──────────────────────────────────────────────────────

type Side = 'top' | 'bottom' | 'left' | 'right';

/** Bounding-box sides of the shape that carry a whole edge (can merge into a rect frame). */
function flushSides(pts: Pt[]): Side[] {
  const b = bbox(pts);
  const out: Side[] = [];
  const e = 1e-6;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    if (Math.abs(p[1] - q[1]) < e && Math.abs(p[1] - b.minY) < e) out.push('top');
    if (Math.abs(p[1] - q[1]) < e && Math.abs(p[1] - b.maxY) < e) out.push('bottom');
    if (Math.abs(p[0] - q[0]) < e && Math.abs(p[0] - b.minX) < e) out.push('left');
    if (Math.abs(p[0] - q[0]) < e && Math.abs(p[0] - b.maxX) < e) out.push('right');
  }
  return [...new Set(out)];
}

function placeInRect(
  shape: Pt[],
  spec: LevelSpec,
  rng: Rng,
  flush: Side | null,
): { frame: Pt[]; placed: Pt[] } | null {
  const b = bbox(shape);
  const W = b.maxX - b.minX;
  const H = b.maxY - b.minY;
  const m = () => rng.range(spec.margin[0], spec.margin[1]);
  let mL = flush === 'left' ? 0 : m();
  let mR = flush === 'right' ? 0 : m();
  let mT = flush === 'top' ? 0 : m();
  let mB = flush === 'bottom' ? 0 : m();
  if (W + mL + mR > FRAME_MAX) {
    const f = (FRAME_MAX - W) / (mL + mR);
    mL *= f;
    mR *= f;
  }
  if (H + mT + mB > FRAME_MAX) {
    const f = (FRAME_MAX - H) / (mT + mB);
    mT *= f;
    mB *= f;
  }
  const minM = spec.margin[0] * 0.8;
  if ((flush !== 'left' && mL < minM) || (flush !== 'right' && mR < minM)) return null;
  if ((flush !== 'top' && mT < minM) || (flush !== 'bottom' && mB < minM)) return null;
  const w = W + mL + mR;
  const h = H + mT + mB;
  const x0 = -w / 2;
  const y0 = -h / 2;
  const frame: Pt[] = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
  const placed = translate(shape, [x0 + mL - b.minX, y0 + mT - b.minY]);
  return { frame, placed };
}

function placeInDiamond(shape: Pt[], spec: LevelSpec, rng: Rng): { frame: Pt[]; placed: Pt[] } | null {
  const Rmax = FRAME_MAX / 2;
  for (let k = 0; k < 6; k++) {
    const off: Pt = k < 5 ? [rng.range(-14, 14), rng.range(-14, 14)] : [0, 0];
    const placed = translate(shape, off);
    const l1 = Math.max(...placed.map(([x, y]) => Math.abs(x) + Math.abs(y)));
    // Perpendicular clearance m to a diamond side costs m·√2 in |x|+|y|.
    const margin = rng.range(spec.margin[0], spec.margin[1]);
    let R = l1 + margin * Math.SQRT2;
    if (R > Rmax) {
      if ((Rmax - l1) / Math.SQRT2 < spec.margin[0] * 0.8) continue;
      R = Rmax;
    }
    const frame: Pt[] = [[0, -R], [R, 0], [0, R], [-R, 0]];
    return { frame, placed };
  }
  return null;
}

// ── Noise lines ──────────────────────────────────────────────────────────────

function randomInside(frame: Pt[], rng: Rng, margin: number): Pt | null {
  const b = bbox(frame);
  for (let k = 0; k < 20; k++) {
    const p: Pt = [rng.range(b.minX, b.maxX), rng.range(b.minY, b.maxY)];
    if (insideConvex(p, frame, margin)) return p;
  }
  return null;
}

function tryAdd(ctx: Ctx, make: () => Segment | null, tries = 16): boolean {
  for (let k = 0; k < tries; k++) {
    const s = make();
    if (s && acceptable(ctx, s)) {
      push(ctx, s);
      return true;
    }
  }
  return false;
}

type Mode = 'chord' | 'extend' | 'plain';
type HiddenDrawing = { frame: Pt[]; placed: Pt[]; ctx: Ctx };

/**
 * Frame + the hidden shape's edges. Chords are drawn first so "extend" edges
 * can stop on them; each edge falls back to another mode (chord ↔ extend; on
 * easy chord → corner-to-corner) when its first mode would leave a sliver.
 */
function drawHidden(
  shape: Pt[],
  frameKind: 'rect' | 'diamond',
  flush: Side | null,
  modes: Mode[],
  spec: LevelSpec,
  rng: Rng,
): HiddenDrawing | null {
  const placement =
    frameKind === 'rect' ? placeInRect(shape, spec, rng, flush) : placeInDiamond(shape, spec, rng);
  if (!placement) return null;
  const { frame, placed } = placement;
  const ctx: Ctx = { frame, segs: [], points: [] };
  for (const s of polyEdges(frame)) push(ctx, s);
  const fallbacks: Record<Mode, Mode[]> = {
    chord: spec.hiddenMode.plain > 0 ? ['chord', 'plain'] : ['chord', 'extend'],
    extend: ['extend', 'chord'],
    plain: ['plain'],
  };
  for (const mode of ['chord', 'extend', 'plain'] as const) {
    for (let i = 0; i < placed.length; i++) {
      if (modes[i] !== mode) continue;
      const a = placed[i]!;
      const b = placed[(i + 1) % placed.length]!;
      if (edgeCoverage(a, b, ctx.segs, EXACT) >= EXACT.minCov) continue; // already on a line
      const s = fallbacks[mode]
        .map((m) => (m === 'chord' ? chord(a, b, frame) : m === 'extend' ? extendToNext(a, b, ctx) : seg(a, b)))
        .find((x) => x && acceptable(ctx, x, true));
      if (!s) return null;
      push(ctx, s);
    }
  }
  return { frame, placed, ctx };
}

// ── Main builder ─────────────────────────────────────────────────────────────

/**
 * Build one complex figure hiding `legend[answerIndex]` at its legend size and
 * orientation. Returns null when this attempt can't satisfy the rules (the
 * caller retries with a derived seed): the drawing must be clean, the answer
 * must be fully drawn, and no other legend shape may (nearly) fit anywhere.
 */
export function buildComplexFigure(
  legend: ShapeDef[],
  answerIndex: number,
  spec: LevelSpec,
  rng: Rng,
): ComplexFigure | null {
  const answer = legend[answerIndex]!;

  // 1. Frame + placement.
  const flushOptions = flushSides(answer.points);
  const flush =
    spec.frameCollinearP > 0 && flushOptions.length > 0 && rng.bool(spec.frameCollinearP)
      ? rng.pick(flushOptions)
      : null;
  const frameKind: 'rect' | 'diamond' = flush ? 'rect' : rng.pick(spec.frames);
  const modes = answer.points.map((): Mode => {
    const r = rng.next();
    const { chord: pc, extend: pe } = spec.hiddenMode;
    return r < pc ? 'chord' : r < pc + pe ? 'extend' : 'plain';
  });
  // Easy draws some edges corner to corner, but never all of them: a shape
  // floating free of every other line would simply pop out.
  if (!modes.includes('chord')) modes[rng.int(0, modes.length)] = 'chord';

  // 2. Hidden edges. Where its lines meet the frame depends on the frame's
  //    size, so try a few frames before giving up on this attempt.
  let drawn: HiddenDrawing | null = null;
  for (let k = 0; k < 20 && !drawn; k++) {
    drawn = drawHidden(answer.points, frameKind, flush, modes, spec, rng);
  }
  if (!drawn) return null;
  const { frame, placed, ctx } = drawn;
  const edges = placed.map((p, i) => [p, placed[(i + 1) % placed.length]!] as [Pt, Pt]);

  // 3. Noise. Hard: a decoy — another legend shape, same size/angle, with only
  //    60–80 % of its edges drawn (it must fail by a whole edge). Decoy edges
  //    count as noise lines.
  let total = rng.int(spec.noise[0], spec.noise[1] + 1);
  let used = 0;
  let decoy: ComplexFigure['decoy'] = null;
  const others = legend.map((_, i) => i).filter((i) => i !== answerIndex);
  if (spec.decoyEdges) {
    const [f0, f1] = spec.decoyEdges;
    const need = (i: number) => Math.ceil(legend[i]!.points.length * f0);
    const room = total - spec.parallelNoise - 1;
    const fitting = others.filter((i) => need(i) <= room);
    const di = rng.pick(fitting.length > 0 ? fitting : others);
    if (need(di) > room) total = Math.min(spec.noise[1], need(di) + spec.parallelNoise + 1);
    const shape = legend[di]!.points;
    const n = shape.length;
    const kMax = Math.min(n - 1, Math.floor(n * f1), total - spec.parallelNoise - 1);
    const k = rng.int(need(di), Math.max(need(di), kMax) + 1);
    for (let t = 0; t < 20 && !decoy; t++) {
      // Sample a translation that keeps the decoy's bbox inside the frame's.
      const fb = bbox(frame);
      const sb = bbox(shape);
      const lo: Pt = [fb.minX + 4 - sb.minX, fb.minY + 4 - sb.minY];
      const hi: Pt = [fb.maxX - 4 - sb.maxX, fb.maxY - 4 - sb.maxY];
      if (hi[0] < lo[0] || hi[1] < lo[1]) break;
      const pts = translate(shape, [rng.range(lo[0], hi[0]), rng.range(lo[1], hi[1])]);
      if (!pts.every((p) => insideConvex(p, frame, 4))) continue;
      const trial: Ctx = { frame, segs: [...ctx.segs], points: [...ctx.points] };
      // Draw edges in random order, skipping any that would leave a sliver,
      // until k are present; the rest stay missing.
      let present = 0;
      let drawn = 0;
      for (const i of rng.shuffle(pts.map((_, j) => j))) {
        if (present === k) break;
        const a = pts[i]!;
        const b = pts[(i + 1) % n]!;
        if (edgeCoverage(a, b, trial.segs, SHOWN) >= SHOWN.minCov) {
          present++;
          continue;
        }
        const first = rng.bool(0.5) ? 'chord' : 'extend';
        for (const m of [first, first === 'chord' ? 'extend' : 'chord']) {
          const s = m === 'chord' ? chord(a, b, frame) : extendToNext(a, b, trial);
          if (s && acceptable(trial, s)) {
            push(trial, s);
            present++;
            drawn++;
            break;
          }
        }
      }
      if (present < need(di)) continue;
      ctx.segs = trial.segs;
      ctx.points = trial.points;
      used += drawn;
      decoy = { shapeIndex: di, points: pts, drawnEdges: 0 };
    }
    if (!decoy) return null;
  }

  //    Lines parallel to a hidden edge (a near-copy that is NOT the edge).
  for (let p = 0; p < spec.parallelNoise && used < total; p++) {
    const ok = tryAdd(ctx, () => {
      const [a, b] = rng.pick(edges);
      const d = unit(sub(b, a));
      const n: Pt = [-d[1], d[0]];
      const o = mul(n, rng.range(9, 18) * (rng.bool() ? 1 : -1));
      return chord(add(a, o), add(b, o), frame);
    });
    if (!ok) return null;
    used++;
  }

  //    Free lines; some borrow the direction of another legend shape's edge so
  //    the set of angles in the figure doesn't single out the answer.
  const borrowed: Pt[] = others.flatMap((i) => {
    const pts = legend[i]!.points;
    return pts.map((p, j) => unit(sub(pts[(j + 1) % pts.length]!, p)));
  });
  while (used < total) {
    const ok = tryAdd(ctx, () => {
      const p = randomInside(frame, rng, 10);
      if (!p) return null;
      const d: Pt =
        borrowed.length > 0 && rng.bool(spec.borrowAngleP)
          ? rng.pick(borrowed)
          : (() => {
              const a = rng.range(0, Math.PI);
              return [Math.cos(a), Math.sin(a)] as Pt;
            })();
      const q = add(p, d);
      // Normal/Hard: some lines stop on the next line, like a hidden edge would.
      if (spec.hiddenMode.extend > 0 && rng.bool(0.3)) {
        const l = rng.range(6, 16);
        return extendToNext(add(p, mul(d, -l)), add(p, mul(d, l)), ctx);
      }
      return chord(p, q, frame);
    });
    if (!ok) return null;
    used++;
  }

  // 4. Verify the item.
  const segments = ctx.segs;
  if (arrangementIssue(segments) || hasSliver(segments)) return null;
  if (!outlineFits(placed, segments, EXACT)) return null;
  const anchors = arrangementPoints(segments);
  for (const i of others) {
    if (findPlacements(legend[i]!.points, segments, NEAR, anchors).length > 0) return null;
  }
  if (decoy) {
    const present = outlineCoverage(decoy.points, segments, SHOWN).filter((c) => c >= SHOWN.minCov).length;
    const n = decoy.points.length;
    if (present < Math.ceil(n * 0.6) || present >= n) return null;
    decoy = { ...decoy, drawnEdges: present };
  }

  return {
    segments,
    answerPoints: placed,
    frameKind,
    decoy,
    noiseLines: used,
  };
}
