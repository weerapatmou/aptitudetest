// Form board item generator: target + 5 piece sets (A–E), exactly one of
// which tiles the target — proven by exhaustive search (tiling.ts).

import type {
  AssemblyOption,
  AssemblyPuzzle,
  Difficulty,
  Fault,
  Pose,
  Settings,
  ShownPiece,
  XY,
} from '../types';
import { LEVELS, MAX_STAGE_SIDE, RENDER, TARGET_GATE, type LevelSpec } from '../difficulty';
import { defaultRng, makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import { cutTarget, makeTarget } from './board';
import {
  cellKey,
  cellPolygon,
  cellsCentroid,
  cornerAngles,
  isChiral,
  outline,
  perimeterUnits,
  rotKey,
  shapeKey,
  toScreen,
  type Cell,
} from './lattice';
import { bestFit, mirrorVariant, reshapes, setDistinct, transfers, type Variant } from './nearMiss';
import { canTile } from './tiling';
import { scatter } from './layout';

export const OPTION_COUNT = 5;
const MAX_ATTEMPTS = 200;
const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

/** Derived seed for retry `attempt` — a seed always replays the same item. */
export function attemptSeed(seed: number, attempt: number): number {
  return attempt === 0 ? seed >>> 0 : (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;
}

// ---- Option design -------------------------------------------------------------

/**
 * Which near-miss each wrong set uses. Three near-miss "columns"; a set is a
 * 3-bit vector (bit = use the near-miss), the answer is 000. Admissible
 * designs (4 distinct wrong vectors):
 *  - every piece version that appears at all appears in ≥ 2 of the 5 sets,
 *    so no set is singled out by holding a unique piece, and in particular
 *    the answer never holds all the "majority" pieces;
 *  - the answer's total version frequency (= how central it is among the
 *    five) is neither the unique maximum nor the unique minimum, so majority
 *    or minority voting across the options does not find it.
 */
export type Design = number[]; // 4 wrong vectors, values 1..7

export const versionScore = (vectors: readonly number[], v: number): number => {
  let s = 0;
  for (let col = 0; col < 3; col++) {
    const bit = (v >> col) & 1;
    s += vectors.filter((w) => ((w >> col) & 1) === bit).length;
  }
  return s;
};

const uniqueExtreme = (values: readonly number[], idx: number): boolean => {
  const v = values[idx]!;
  const others = values.filter((_, i) => i !== idx);
  return others.every((o) => o < v) || others.every((o) => o > v);
};

export const DESIGNS: Design[] = (() => {
  const out: Design[] = [];
  for (let a = 1; a <= 7; a++)
    for (let b = a + 1; b <= 7; b++)
      for (let c = b + 1; c <= 7; c++)
        for (let d = c + 1; d <= 7; d++) {
          const wrong = [a, b, c, d];
          const all = [0, ...wrong];
          let ok = true;
          for (let col = 0; col < 3 && ok; col++) {
            const ones = wrong.filter((w) => (w >> col) & 1).length;
            if (ones < 2 || ones > 3) ok = false;
          }
          if (!ok) continue;
          const scores = all.map((v) => versionScore(all, v));
          if (uniqueExtreme(scores, 0)) continue;
          out.push(wrong);
        }
  return out;
})();

// ---- Simple features (no odd-one-out) ------------------------------------------

/** Per-piece counts a solver could compare at a glance: corners, perimeter, notches (reflex corners), 60° corners, lopsided (chiral). */
const FEATURE_NAMES = ['verts', 'perim', 'reflex', 'acute', 'chiral'] as const;
const featCache = new WeakMap<readonly Cell[], number[]>();

export function pieceFeatures(p: readonly Cell[]): number[] {
  let f = featCache.get(p);
  if (!f) {
    const loop = outline(p)!;
    const ang = cornerAngles(loop);
    f = [
      loop.length,
      perimeterUnits(p),
      ang.filter((a) => a > 180).length,
      ang.filter((a) => a === 60).length,
      isChiral(p) ? 1 : 0,
    ];
    featCache.set(p, f);
  }
  return f;
}

/** Summed per-piece features of a set, plus its sorted piece-size profile. */
export function setFeatures(set: ReadonlyArray<readonly Cell[]>): Record<string, number | string> {
  const sum = FEATURE_NAMES.map(() => 0);
  for (const p of set) pieceFeatures(p).forEach((v, i) => (sum[i]! += v));
  const out: Record<string, number | string> = {};
  FEATURE_NAMES.forEach((n, i) => (out[n] = sum[i]!));
  out.sizes = set.map((p) => p.length).sort((a, b) => a - b).join(',');
  return out;
}

/**
 * The answer is never the odd one out on a simple feature (a unique value
 * while the four wrong sets agree), nor the unique largest/smallest on a
 * count. Returns the leaking feature, or null.
 */
export function featureLeak(sets: ReadonlyArray<ReadonlyArray<readonly Cell[]>>, answer: number): string | null {
  const f = sets.map(setFeatures);
  for (const key of Object.keys(f[0]!)) {
    const vals = f.map((x) => x[key]!);
    const v = vals[answer];
    const others = vals.filter((_, i) => i !== answer);
    if (others.every((o) => o === others[0]) && others[0] !== v) return key;
    if (typeof v === 'number' && uniqueExtreme(vals as number[], answer)) return key;
  }
  // Majority vote over the pieces themselves: count how many sets hold each
  // piece (up to turning); the answer must not be the unique most- or
  // least-"popular" set. (A re-cut changes two pieces, so this can differ
  // from the per-column design score.)
  const freq = new Map<string, number>();
  for (const s of sets) for (const k of new Set(s.map(rotKey))) freq.set(k, (freq.get(k) ?? 0) + 1);
  if ([...freq.values()].some((n) => n < 2)) return 'unique-piece';
  const vote = sets.map((s) => s.reduce((acc, p) => acc + freq.get(rotKey(p))!, 0));
  if (uniqueExtreme(vote, answer)) return 'vote';
  return null;
}

// ---- Reasons --------------------------------------------------------------------

const REASON: Record<Fault, string> = {
  angle: 'ชิ้นที่ไฮไลต์มีมุมหนึ่งต่างจากช่องของมัน — วางแล้วเหลือช่องว่างและล้นขอบ',
  edge: 'ชิ้นที่ไฮไลต์มุมเหมือนเดิม แต่ด้านหนึ่งยาว/สั้นไปหนึ่งหน่วย — จึงลงช่องไม่พอดี',
  mirror: 'ชิ้นที่ไฮไลต์เป็นภาพกลับด้าน (กระจก) — หมุนอย่างไรก็ไม่เข้า และห้ามพลิก',
  transfer: 'สองชิ้นที่ไฮไลต์ถูกตัดใหม่ — ชิ้นหนึ่งขาดสามเหลี่ยม อีกชิ้นเกินมาผิดที่',
};
const SHORT: Record<Fault, string> = {
  angle: 'มุมเปลี่ยน',
  edge: 'ด้านยาวไม่ตรง',
  mirror: 'ชิ้นกลับด้าน',
  transfer: 'สองชิ้นตัดใหม่',
};
export const CORRECT_REASON = 'ประกอบได้พอดี — ไม่มีช่องว่าง ไม่ทับกัน';

/**
 * One-line reason for an option, from the fault of each of its pieces
 * (null = the right piece). A re-cut touches two pieces but is one change.
 */
export function explain(pieceFaults: readonly (Fault | null)[]): string {
  const count = new Map<Fault, number>();
  for (const f of pieceFaults) if (f) count.set(f, (count.get(f) ?? 0) + 1);
  if (count.has('transfer')) count.set('transfer', Math.ceil(count.get('transfer')! / 2));
  const changes = [...count.values()].reduce((a, b) => a + b, 0);
  if (changes === 0) return CORRECT_REASON;
  if (changes === 1) return REASON[[...count.keys()][0]!];
  const order: Fault[] = ['angle', 'edge', 'mirror', 'transfer'];
  const parts = order
    .filter((f) => count.has(f))
    .map((f) => (count.get(f)! > 1 ? `${SHORT[f]} ×${count.get(f)}` : SHORT[f]));
  return `ผิด ${changes} จุด: ${parts.join(' + ')} — ชิ้นที่ไฮไลต์ลงช่องไม่พอดี`;
}

// ---- Build ---------------------------------------------------------------------

/**
 * Near-misses that on their own already make the set untileable (on a
 * lattice most one-triangle changes still tile some other way, so each is
 * checked by the exact search). Candidates are drawn round-robin over the
 * pieces so the survivors can be combined on disjoint pieces; within a piece
 * the level's preferred kind of reshape comes first.
 */
function variantPool(target: Cell[], pieces: Cell[][], spec: LevelSpec, rng: Rng): Variant[] {
  const k = pieces.length;
  const rank = (v: Variant) =>
    spec.reshape === 'edge-first' ? (v.fault === 'edge' ? 0 : 1) : spec.reshape === 'angle-first' ? (v.fault === 'angle' ? 0 : 1) : 0;
  const lists: Variant[][] = pieces.map((_, i) => {
    const own: Variant[] = [...reshapes(pieces, i, spec, rng, 6)];
    const m = mirrorVariant(pieces, i, spec);
    if (m) own.push(m);
    if (spec.allowTransfer) {
      const js = rng.shuffle(pieces.map((_, j) => j).filter((j) => j !== i)).slice(0, 2);
      for (const j of js) own.push(...transfers(pieces, i, j, spec, rng, 2));
    }
    const mixed = rng.shuffle(own);
    return mixed.sort((x, y) => rank(x) - rank(y));
  });
  const kept: Variant[] = [];
  let checks = 0;
  for (let round = 0; kept.length < 9 && checks < 40; round++) {
    let any = false;
    for (const i of rng.shuffle(pieces.map((_, j) => j))) {
      const v = lists[i]![round];
      if (!v) continue;
      any = true;
      checks++;
      const set = pieces.slice();
      v.slots.forEach((s, n) => (set[s] = v.alt[n]!));
      if (!canTile(target, set)) kept.push(v);
      if (kept.length >= 9 || checks >= 40) break;
    }
    if (!any) break;
  }
  void k;
  return kept;
}

/** How a near-miss changes the summed piece features of a set. */
function variantDelta(pieces: Cell[][], v: Variant): number[] {
  const d = pieceFeatures(pieces[0]!).map(() => 0);
  v.slots.forEach((s, k) => {
    const a = pieceFeatures(v.alt[k]!), o = pieceFeatures(pieces[s]!);
    a.forEach((x, i) => (d[i]! += x - o[i]!));
  });
  return d;
}

/**
 * Three near-misses on disjoint pieces. With `strict`: at least two fault
 * kinds, and on every counted feature the three changes don't all push the
 * same way (else the answer would be the set with the fewest corners, say).
 */
function pickTriple(pieces: Cell[][], pool: Variant[], rng: Rng, strict: boolean): Variant[] | null {
  for (let t = 0; t < 12; t++) {
    const chosen: Variant[] = [];
    const used = new Set<number>();
    for (const v of rng.shuffle(pool)) {
      if (v.slots.some((s) => used.has(s))) continue;
      chosen.push(v);
      v.slots.forEach((s) => used.add(s));
      if (chosen.length === 3) break;
    }
    if (chosen.length < 3) return null;
    if (!strict) return chosen;
    if (new Set(chosen.map((v) => v.fault)).size < 2) continue;
    const deltas = chosen.map((v) => variantDelta(pieces, v));
    const mixedSigns = deltas[0]!.every((_, i) => {
      const col = deltas.map((d) => d[i]!);
      return Math.min(...col) <= 0 && Math.max(...col) >= 0;
    });
    if (mixedSigns) return chosen;
  }
  return null;
}

/** The piece sets for a design vector: [pieces, slot of each, fault of each]. */
function setFor(pieces: Cell[][], variants: Variant[], vec: number) {
  const cells: Cell[][] = pieces.slice();
  const fault: Array<Fault | null> = pieces.map(() => null);
  variants.forEach((v, col) => {
    if (!((vec >> col) & 1)) return;
    v.slots.forEach((s, k) => {
      cells[s] = v.alt[k]!;
      fault[s] = v.fault;
    });
  });
  return { cells, fault };
}

const toLocal = (cells: readonly Cell[]): XY[] => {
  const c = cellsCentroid(cells);
  return outline(cells)!.map(toScreen).map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
};

function screenBox(pts: readonly XY[]) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  return { minX, maxX, minY, maxY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
}


function tryBuild(difficulty: Difficulty, seed: number, id: string, rng: Rng): AssemblyPuzzle | null {
  const spec = LEVELS[difficulty];
  const target = makeTarget(spec, rng);
  if (!target) return null;
  const pieces = cutTarget(target, spec, rng);
  if (!pieces) return null;
  if (!canTile(target, pieces)) return null; // the answer must tile (sanity)
  // Cheap early exit: the right set must scatter in the largest legal stage.
  {
    const unitPx = RENDER.PHONE_BOX_PX / (MAX_STAGE_SIDE * (1 + 2 * RENDER.PAD));
    const gap = RENDER.MIN_GAP_PX / unitPx;
    const l = pieces.map(toLocal);
    if (!scatter(l, l.map(() => rng.range(-180, 180)), MAX_STAGE_SIDE / 2, gap, gap / 2, rng)) return null;
  }
  const pool = variantPool(target, pieces, spec, rng);

  // Choose near-misses + a design whose wrong sets leak nothing and are all
  // proven untileable (exhaustive search, tiling.ts).
  const answerSlot = rng.int(0, OPTION_COUNT);
  let chosen: number[] | null = null;
  let variants: Variant[] = [];
  for (let trial = 0; trial < 30 && !chosen; trial++) {
    const strict = trial < 20;
    const triple = pickTriple(pieces, pool, rng, strict);
    if (!triple) {
      if (strict) {
        trial = 19;
        continue;
      }
      break;
    }
    // Pieces within each possible set are easy to tell apart (checked once per vector).
    const distinctOk = Array.from({ length: 8 }, (_, vec) => setDistinct(setFor(pieces, triple, vec).cells));
    if (!distinctOk[0]) continue;
    const tileCache = new Map<number, boolean>();
    const tiles = (vec: number) => {
      if (!tileCache.has(vec)) tileCache.set(vec, canTile(target, setFor(pieces, triple, vec).cells));
      return tileCache.get(vec)!;
    };
    for (const design of rng.shuffle(DESIGNS)) {
      const order = rng.shuffle(design.slice());
      order.splice(answerSlot, 0, 0);
      const sets = order.map((v) => setFor(pieces, triple, v).cells);
      const lk = featureLeak(sets, answerSlot);
      if (lk) continue;
      const keys = new Set(sets.map((s) => s.map(rotKey).sort().join('|')));
      if (keys.size !== OPTION_COUNT) continue;
      if (design.some((v) => !distinctOk[v])) continue;
      if (design.some(tiles)) continue;
      chosen = order;
      variants = triple;
      break;
    }
  }
  if (!chosen) return null;

  // One scale for the item: the stage must hold the target and every set.
  const targetOutline = outline(target)!.map(toScreen);
  const tBox = screenBox(targetOutline);
  const off = { x: tBox.cx, y: tBox.cy };
  const tSide = Math.max(tBox.maxX - tBox.minX, tBox.maxY - tBox.minY);
  const area = target.length * (Math.sqrt(3) / 4);
  const optionSets = chosen.map((v) => setFor(pieces, variants, v));
  const locals = optionSets.map((s) => s.cells.map(toLocal));
  const drawTurn = () =>
    spec.scatterTurn >= 180 ? rng.range(-180, 180) : rng.range(-spec.scatterTurn, spec.scatterTurn);
  let side = Math.min(MAX_STAGE_SIDE, Math.max(tSide * TARGET_GATE.stageMargin, Math.sqrt(area * 2.6)));
  let poses: Pose[][] | null = null;
  for (;;) {
    const unitPx = RENDER.PHONE_BOX_PX / (side * (1 + 2 * RENDER.PAD));
    const gap = RENDER.MIN_GAP_PX / unitPx;
    const trial: Pose[][] = [];
    for (const l of locals) {
      let got: Pose[] | null = null;
      for (let k = 0; k < 3 && !got; k++) got = scatter(l, l.map(drawTurn), side / 2, gap, gap / 2, rng);
      if (!got) break;
      trial.push(got);
    }
    if (trial.length === locals.length) {
      poses = trial;
      break;
    }
    if (side >= MAX_STAGE_SIDE) break;
    side = Math.min(MAX_STAGE_SIDE, side * 1.07);
  }
  if (!poses || tSide > side) return null;

  const options: AssemblyOption[] = optionSets.map((set, o) => {
    const isCorrect = o === answerSlot;
    const shown: ShownPiece[] = set.cells.map((cells, s) => {
      const fit = bestFit(cells, pieces[s]!);
      const c = cellsCentroid(fit.cells);
      return {
        cells,
        local: locals[o]![s]!,
        scatter: poses![o]![s]!,
        fit: { x: c.x - off.x, y: c.y - off.y, rot: -60 * fit.turn },
        slot: s,
        fault: set.fault[s]!,
      };
    });
    // Review marks at the best fit: uncovered target triangles and triangles that stick out or double up.
    const cover = new Map<number, number>();
    const fitCells = set.cells.flatMap((cells, s) => bestFit(cells, pieces[s]!).cells);
    for (const c of fitCells) cover.set(cellKey(c), (cover.get(cellKey(c)) ?? 0) + 1);
    const tset = new Set(target.map(cellKey));
    const shiftPoly = (p: XY[]) => p.map((q) => ({ x: q.x - off.x, y: q.y - off.y }));
    const gaps = target.filter((c) => !cover.has(cellKey(c))).map((c) => shiftPoly(cellPolygon(c)));
    const seen = new Set<number>();
    const overflow = fitCells
      .filter((c) => {
        const k = cellKey(c);
        if (seen.has(k)) return false;
        seen.add(k);
        return !tset.has(k) || cover.get(k)! > 1;
      })
      .map((c) => shiftPoly(cellPolygon(c)));
    const faults = [...new Set(set.fault.filter((f): f is Fault => f !== null))];
    return { pieces: shown, isCorrect, faults, gaps, overflow, explanation: explain(set.fault) };
  });

  return {
    id,
    seed,
    difficulty,
    target: { cells: target, outline: targetOutline.map((p) => ({ x: p.x - off.x, y: p.y - off.y })) },
    slots: pieces,
    options,
    correctIndex: answerSlot,
    stageHalf: side / 2,
    targetKey: shapeKey(target),
  };
}

/**
 * Build one item. Candidates that fail a gate are rebuilt from a derived
 * seed (never Math.random), so the same seed always gives the same item.
 */
export function generatePuzzle(difficulty: Difficulty, seed: number, id = `pa-${seed}`): AssemblyPuzzle {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const item = tryBuild(difficulty, seed >>> 0, id, makeRng(attemptSeed(seed, attempt)));
    if (item) return item;
  }
  throw new Error(`polygon-assembly: no valid ${difficulty} item for seed ${seed}`);
}

/** What a solver could remember about an item: the target silhouette. */
export function signatureOf(puzzle: AssemblyPuzzle): string {
  return `${puzzle.difficulty}:${puzzle.targetKey}`;
}

/**
 * Cheap stand-in for the first item's signature, used only to pick a fresh
 * seed: the target that item's first build attempt starts from.
 */
export function previewSignature(settings: Pick<Settings, 'difficulty'>, seed: number): string {
  const rng = makeRng(seed);
  const level = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
  const itemSeed = rng.int(1, 0x7fffffff);
  const target = makeTarget(LEVELS[level], makeRng(attemptSeed(itemSeed, 0)));
  return `${level}:${target ? shapeKey(target) : 'none'}`;
}

/** A reproducible session for the settings (same seed → same items). */
export function generateSession(settings: Pick<Settings, 'count' | 'difficulty'>, seed?: number): AssemblyPuzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const level = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
      const itemSeed = rng.int(1, 0x7fffffff);
      return generatePuzzle(level, itemSeed, `pa-${i++}`);
    },
    signatureOf,
  );
}
