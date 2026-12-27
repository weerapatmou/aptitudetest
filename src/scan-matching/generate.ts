// One board: 20 true-pair shapes shown in both groups, plus 5 lures in each
// group. A lure is a near twin of one true-pair shape (one change), with no
// exact partner. Seeded; a candidate board that fails any check in verify.ts
// is thrown away and rebuilt with `seed ^ attempt`.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, type LevelSpec } from './difficulty';
import { FAMILIES, family, type Family } from './shapes/families';
import { basePolygon, cutFits, edgeLength, isConvex, notchFits, shapeOk, shapePolygon } from './shapes/geom';
import { coreDiffPx, diffPx, rasterize, type Raster } from './shapes/raster';
import { LETTERS, LURES_PER_GROUP, PAIRS, type Board, type Level, type Lure, type LureOp, type ShapeSpec, type Tile } from './types';
import { checkBoard } from './verify';

const ROTS4 = [0, 2, 4, 6];
const ROTS8 = [0, 1, 2, 3, 4, 5, 6, 7];

function pickNotch(rng: Rng, spec: ShapeSpec, L: LevelSpec): ShapeSpec['notch'] {
  const base = basePolygon(spec);
  const w = rng.range(L.notchW[0], L.notchW[1]);
  const d = rng.range(L.notchD[0], L.notchD[1]);
  const at = rng.range(0.38, 0.62);
  const edges = rng.shuffle(base.map((_, i) => i)).filter((e) => notchFits(base, e, w, at));
  for (const e of edges) {
    const n = base.length;
    if (spec.cut && (spec.cut.v === e || spec.cut.v === (e + 1) % n)) continue;
    return { edge: e, at, w, d };
  }
  return null;
}

function pickCut(rng: Rng, spec: ShapeSpec, leg: [number, number]): ShapeSpec['cut'] {
  const base = basePolygon(spec);
  const n = base.length;
  const c = rng.range(leg[0], leg[1]);
  for (const v of rng.shuffle(base.map((_, i) => i))) {
    if (!isConvex(base, v) || !cutFits(base, v, c)) continue;
    if (spec.notch && (spec.notch.edge === v || (spec.notch.edge + 1) % n === v)) continue;
    // Arc polygons have short edges: only real corners (both legs long) may be cut.
    if (edgeLength(base, (v - 1 + n) % n) < 0.5 || edgeLength(base, v) < 0.5) continue;
    return { v, c };
  }
  return null;
}

/** A random true-pair shape of this family, or null if the draw fails the geometry gates. */
export function randomShape(rng: Rng, fam: Family, L: LevelSpec): ShapeSpec | null {
  const spec: ShapeSpec = {
    fam: fam.id,
    p: fam.params.map((q) => rng.range(q.min, q.max)),
    rot: rng.pick(fam.rot45 && rng.bool(0.3) ? ROTS8 : ROTS4),
    mir: rng.bool(),
    notch: null,
    cut: null,
  };
  if (rng.bool(L.baseCut)) spec.cut = pickCut(rng, spec, [0.26, 0.36]);
  if (rng.bool(L.baseNotch)) spec.notch = pickNotch(rng, spec, L);
  return shapeOk(spec) ? spec : null;
}

/** The lure made from `twin` by one change, or null if this change does not fit it. */
export function makeLure(
  rng: Rng,
  twin: ShapeSpec,
  op: LureOp,
  L: LevelSpec,
): { spec: ShapeSpec; param?: number; frac?: number } | null {
  let out: { spec: ShapeSpec; param?: number; frac?: number } | null = null;
  switch (op) {
    case 'mirror':
      out = { spec: { ...twin, mir: !twin.mir } };
      break;
    case 'turn':
      out = { spec: { ...twin, rot: (twin.rot + (rng.bool() ? 2 : 6)) % 8 } };
      break;
    case 'stretch': {
      const fam = family(twin.fam);
      const idx = rng.shuffle(fam.params.map((_, i) => i).filter((i) => fam.params[i]!.size));
      for (const i of idx) {
        const q = fam.params[i]!;
        const f = rng.range(L.stretch[0], L.stretch[1]);
        const v = twin.p[i]!;
        if (f * v < L.stretchMinAbs) continue;
        const lo = q.min * 0.8;
        const hi = q.max * 1.1;
        const dirs = rng.shuffle([1, -1]).filter((s) => v * (1 + s * f) >= lo && v * (1 + s * f) <= hi);
        for (const s of dirs) {
          const p = twin.p.slice();
          p[i] = v * (1 + s * f);
          const spec = { ...twin, p };
          const base = basePolygon(spec);
          if (spec.notch && !notchFits(base, spec.notch.edge, spec.notch.w, spec.notch.at)) continue;
          if (spec.cut && !cutFits(base, spec.cut.v, spec.cut.c)) continue;
          out = { spec, param: i, frac: s * f };
          break;
        }
        if (out) break;
      }
      break;
    }
    case 'cut':
      if (!twin.cut) {
        const cut = pickCut(rng, twin, L.cutLeg);
        if (cut) out = { spec: { ...twin, cut } };
      }
      break;
    case 'notch-add':
      if (!twin.notch) {
        const notch = pickNotch(rng, twin, L);
        if (notch) out = { spec: { ...twin, notch } };
      }
      break;
    case 'notch-remove':
      if (twin.notch) out = { spec: { ...twin, notch: null } };
      break;
  }
  return out && shapeOk(out.spec) ? out : null;
}

/** Build one candidate; null if a draw dead-ends (the caller retries). */
export function candidate(rng: Rng, seed: number, level: Level): Board | null {
  const L = LEVELS[level];
  const nDouble = Math.floor(L.siblings / 2);

  // True-pair shapes, each checked against those already placed, so the
  // final board check (verify.ts) passes on the first candidate nearly always.
  const shapes: ShapeSpec[] = [];
  const rasters: Raster[] = [];
  // Far enough in area, and enough of it thick (the core test is skipped when
  // the area alone is so large that a thin-only difference is impossible).
  const apart = (r: Raster, q: Raster, need: number) => {
    const d = diffPx(r, q);
    return d >= need && (d >= 3 * need + 150 || coreDiffPx(r, q) >= L.otherCore);
  };
  const farFromAll = (r: Raster) => rasters.every((q) => apart(r, q, L.otherMin));
  const place = (fam: Family): boolean => {
    for (let k = 0; k < 16; k++) {
      const s = randomShape(rng, fam, L);
      if (!s) continue;
      const r = rasterize(shapePolygon(s));
      if (!farFromAll(r)) continue;
      shapes.push(s);
      rasters.push(r);
      return true;
    }
    return false;
  };
  const famQueue = rng.shuffle(FAMILIES.slice());
  const pairFams: Family[] = [];
  while (shapes.length < PAIRS - nDouble) {
    const fam = famQueue.shift();
    if (!fam) return null;
    if (place(fam)) pairFams.push(fam);
  }
  // Siblings: a second, clearly different member of an already used family.
  for (const fam of rng.shuffle(pairFams.slice())) {
    if (shapes.length === PAIRS) break;
    place(fam);
  }
  if (shapes.length < PAIRS) return null;

  // 10 lures on 10 twins of 10 different families. Each lure must sit within
  // [lureMin, lureMax] of its twin, and every other shape must be both
  // ≥ otherMin and ≥ nnMargin × that distance away.
  const lures: Lure[] = [];
  const usedFam = new Set<string>();
  const ops = L.lureOps;
  // Distance a shape must keep from shape i: otherMin, and from an earlier
  // lure also that lure's margin over its own twin distance.
  const needFrom = (i: number, base: number) => {
    const l = lures.find((x) => x.shape === i);
    return l ? Math.max(base, L.nnMargin * l.diffPx) : base;
  };
  for (const t of rng.shuffle(shapes.slice(0, PAIRS).map((_, i) => i))) {
    if (lures.length === 2 * LURES_PER_GROUP) break;
    if (usedFam.has(shapes[t]!.fam)) continue;
    let ok = false;
    // A twin may be redrawn (same family) when no lure of it fits; it is
    // re-checked against every shape placed so far.
    for (let redraw = 0; redraw < 4 && !ok; redraw++) {
      if (redraw > 0) {
        const s = randomShape(rng, family(shapes[t]!.fam), L);
        if (!s) continue;
        const r = rasterize(shapePolygon(s));
        if (!rasters.every((q, i) => i === t || apart(r, q, needFrom(i, L.otherMin)))) continue;
        shapes[t] = s;
        rasters[t] = r;
      }
      const twin = shapes[t]!;
      // Spread the ops: prefer the least used one that fits this twin.
      const order = rng.shuffle(ops.slice()).sort((a, b) => lures.filter((l) => l.op === a).length - lures.filter((l) => l.op === b).length);
      for (const op of order) {
        // Mirror and notch removal have one outcome; a turn has two.
        const tries = op === 'mirror' || op === 'notch-remove' ? 1 : op === 'turn' ? 2 : 3;
        for (let k = 0; k < tries && !ok; k++) {
          const made = makeLure(rng, twin, op, L);
          if (!made) break;
          const r = rasterize(shapePolygon(made.spec));
          const dt = diffPx(r, rasters[t]!);
          if (dt < L.lureMin || dt > L.lureMax || coreDiffPx(r, rasters[t]!) < L.lureCore) continue;
          const need = Math.max(L.otherMin, L.nnMargin * dt);
          if (!rasters.every((q, i) => i === t || apart(r, q, needFrom(i, need)))) continue;
          shapes.push(made.spec);
          rasters.push(r);
          lures.push({ shape: shapes.length - 1, twin: t, group: 1, op, param: made.param, frac: made.frac, diffPx: dt });
          usedFam.add(twin.fam);
          ok = true;
        }
        if (ok) break;
      }
    }
  }
  if (lures.length < 2 * LURES_PER_GROUP) return null;
  const side = rng.shuffle(lures.map((_, i) => i));
  side.forEach((li, k) => (lures[li]!.group = k < LURES_PER_GROUP ? 1 : 2));

  const pairIdx = Array.from({ length: PAIRS }, (_, i) => i);
  const order1 = rng.shuffle([...pairIdx, ...lures.filter((l) => l.group === 1).map((l) => l.shape)]);
  const order2 = rng.shuffle([...pairIdx, ...lures.filter((l) => l.group === 2).map((l) => l.shape)]);
  const g1: Tile[] = order1.map((shape, k) => ({ label: String(k + 1), shape }));
  const g2: Tile[] = order2.map((shape, k) => ({ label: LETTERS[k]!, shape }));
  const pairs = pairIdx
    .map((s) => ({ num: order1.indexOf(s) + 1, letter: LETTERS[order2.indexOf(s)]!, shape: s }))
    .sort((a, b) => a.num - b.num);

  return { seed, level, shapes, g1, g2, lures, pairs };
}

export const MAX_ATTEMPTS = 400;

/** The board for (seed, level). Deterministic; throws if no candidate passes (never seen). */
export function generateBoard(seed: number, level: Level): Board {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const b = candidate(rng, seed, level);
    if (b && checkBoard(b).length === 0) return b;
  }
  throw new Error(`scan-matching: no valid board for seed ${seed} (${level})`);
}

const cache = new Map<string, Board>();
/** The memoised board, if it was built already. */
export function cachedBoard(seed: number, level: Level): Board | undefined {
  return cache.get(`${seed}:${level}`);
}
/** Memoised `generateBoard` (a run, its review and its PDF share one board). */
export function boardFor(seed: number, level: Level): Board {
  const k = `${seed}:${level}`;
  let b = cache.get(k);
  if (!b) {
    b = generateBoard(seed, level);
    if (cache.size > 24) cache.clear();
    cache.set(k, b);
  }
  return b;
}

/** Seeds of a practice session's boards (Hard serves 2 in a row). */
export function sessionSeeds(seed: number, level: Level): number[] {
  return Array.from({ length: LEVELS[level].practiceBoards }, (_, k) => (k === 0 ? seed : (seed ^ Math.imul(k, 0x5bd1e995)) >>> 0));
}
