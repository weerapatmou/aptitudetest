// Item generator for the painted cube-assembly test.
//
// 1. Cut the 3×3×3 cube into three connected parts of 7–11 cubes (the
//    layer-coloured module's partition and piece rules) and paint every face
//    blue if it lies on the big cube's surface, else grey. Parts 1 and 2 are
//    given; part 3 is the answer.
// 2. Build four wrong options, each the answer with exactly one fault (or a
//    given part again at Easy), by the level's plan (difficulty.ts). Every
//    candidate is checked by brute force (verify.ts) not to complete the cube,
//    and all four options are different painted pieces up to rotation.
// 3. Shortcut screens: the answer is never the odd one out on cube count,
//    blue-face count or bounding box (never even unique at Normal/Hard), and
//    the "most typical option" strategy lands on the answer in exactly the
//    items the session marks as `centre` (a quarter of them).
// 4. Draw every piece at its own random non-lattice rotation that passes the
//    visibility gate (every cube shows ≥ 25% of a face; no edge-on face
//    family). Each wrong option is drawn so that its fault can be SEEN: with
//    only the faces each drawing shows clearly, parts 1 and 2 still leave no
//    gap the option fits. Otherwise another rotation is tried.
//
// Seeded throughout: attempt k uses makeRng(seed ^ (k · 0x9e3779b1)).

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { DEG, quatAxisAngle, quatMul, quatToMat, randomQuat, type Quat } from '@/rotated-block-puzzle/generate/vec';
import { isConnected } from '@/mock-cube-assembly/poly';
import { randomPartition } from '@/mock-cube-assembly/partition';
import {
  DIRS,
  INV_ROT,
  ROTS,
  add,
  bboxDimsP,
  bboxMinP,
  blueCount,
  canonicalKeyP,
  cellKey,
  cellsOf,
  exposedFaces,
  inCube,
  isAchiralP,
  mirrorP,
  normalizeP,
  paintCells,
  rotMask,
  rotateP,
  shapeKey,
  shapeOk,
  surfaceMask,
  type Cell,
  type PPiece,
} from './paint';
import { bestAlignment, distanceFromForms, distanceMatrix, fitter, gridOf, rotatedForms, type Form } from './verify';
import { UNIT, halfOf, staticFaces, visibility } from './render';
import { GATE_PX, K, MIN_AXIS_VIEW, MIN_FACE_VISIBLE, POSE_TRIES, SPECS, type FaultKind, type Level, type LevelSpec } from './difficulty';

export type Drawing = {
  /** Rotation of the piece about its centroid (unit quaternion). */
  q: Quat;
  /** Least visible cube's best face fraction. */
  minVis: number;
  /** Per cube: faces (own-frame direction bits) whose colour this drawing shows clearly. */
  known: number[];
};

export type Fault =
  | { kind: 'mirror' }
  | { kind: 'moved'; from: Cell; to: Cell; near: boolean }
  | { kind: 'paint' }
  | { kind: 'flip'; at: Cell; dir: number; toBlue: boolean }
  | { kind: 'copy'; of: 1 | 2 };

export type PaintOption = {
  /** The piece in its own frame (before the drawing's rotation). */
  piece: PPiece;
  correct: boolean;
  fault: Fault | null;
  drawing: Drawing;
  /** Cubes (indices into `piece`) that cannot land in the gap at the best alignment. */
  markCubes: number[];
  /** Faces [cube, dir] whose paint is wrong at the best alignment. */
  markFaces: [number, number][];
};

export type PaintItem = {
  id: string;
  seed: number;
  level: Level;
  /** Parts 1, 2 and the missing part, in the cube frame, painted. */
  parts: [PPiece, PPiece, PPiece];
  p1: Drawing;
  p2: Drawing;
  options: PaintOption[];
  correctIndex: number;
  /** Half-size of every drawing's box, drawing units: one scale for the item. */
  half: number;
  /** The answer is the single "most typical" option (by design in a quarter of items). */
  centre: boolean;
};

/** Wrong-option sets tried per cut before a new cut is made. */
const DISTRACTOR_SETS = 12;

/** Rejection with a reason (kept for reading the code; nothing is logged). */
const reject = (_why: string): null => null;

// ---- Distractors -------------------------------------------------------------------

type Cand = { piece: PPiece; fault: Fault };

const cheb = (a: Cell, b: Cell) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
const manh = (a: Cell, b: Cell) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
/** One step on each axis at most, two axes at most (face- or edge-adjacent). */
export const isNearMove = (from: Cell, to: Cell) => cheb(from, to) === 1 && manh(from, to) <= 2;

/** One cube of the answer moved to a free cell of the big cube next to the rest; paint recomputed there. */
export function movedCands(ans: PPiece): Cand[] {
  const cells = cellsOf(ans);
  const keys = new Set(cells.map(cellKey));
  const out: Cand[] = [];
  cells.forEach((from, i) => {
    const rest = cells.filter((_, j) => j !== i);
    if (!isConnected(rest)) return;
    const targets = new Map<string, Cell>();
    for (const r of rest)
      for (const d of DIRS) {
        const n = add(r, d);
        if (inCube(n) && !keys.has(cellKey(n))) targets.set(cellKey(n), n);
      }
    for (const to of targets.values()) {
      const nc = [...rest, to];
      if (!shapeOk(nc)) continue;
      out.push({ piece: paintCells(nc), fault: { kind: 'moved', from, to, near: isNearMove(from, to) } });
    }
  });
  return out;
}

/**
 * The answer's shape painted as it would be if it sat in the big cube another
 * way — another orientation or place that is not a symmetry of the big cube
 * (the cube's own 24 turns keep every surface face on the surface, so they
 * repaint nothing). Some blue face would then end up inside, or a grey face
 * outside. Only shapes that can sit in the cube in two genuinely different
 * ways have one (e.g. a 3×3×2 piece flipped within its slab), so the level
 * plans fall back to another kind when there is none.
 */
export function paintCands(ans: PPiece): Cand[] {
  const out: Cand[] = [];
  const seen = new Set<string>([canonicalKeyP(ans)]);
  const rawSeen = new Set<string>([ans.map((b) => b.m).join(',')]);
  for (let r = 0; r < ROTS.length; r++) {
    const rp = rotateP(ans, r);
    const lo = bboxMinP(rp);
    const d = bboxDimsP(rp);
    for (let tx = 0; tx + d[0] <= 3; tx++)
      for (let ty = 0; ty + d[1] <= 3; ty++)
        for (let tz = 0; tz + d[2] <= 3; tz++) {
          const piece = rp.map((b, i) => {
            const placed: Cell = [b.p[0] - lo[0] + tx, b.p[1] - lo[1] + ty, b.p[2] - lo[2] + tz];
            return { p: ans[i]!.p, m: rotMask(surfaceMask(placed), INV_ROT[r]!) };
          });
          // Placements related by a turn of the big cube give the same masks: skip them cheaply.
          const raw = piece.map((b) => b.m).join(',');
          if (rawSeen.has(raw)) continue;
          rawSeen.add(raw);
          const k = canonicalKeyP(piece);
          if (seen.has(k)) continue;
          seen.add(k);
          out.push({ piece, fault: { kind: 'paint' } });
        }
  }
  return out;
}

/** One outward face of the answer with its paint flipped. */
export function flipCands(ans: PPiece): Cand[] {
  return exposedFaces(ans).map(([i, d]) => ({
    piece: ans.map((b, j) => ({ p: b.p, m: j === i ? b.m ^ (1 << d) : b.m })),
    fault: { kind: 'flip', at: ans[i]!.p, dir: d, toBlue: !(ans[i]!.m & (1 << d)) } as Fault,
  }));
}

const sameCounts = (a: PPiece, b: PPiece) => a.length === b.length && blueCount(a) === blueCount(b);

/** Kinds that can share the answer's cube and blue-face counts (a flipped face changes the blue count; a copy is another part). */
const CAN_SHARE: ReadonlySet<FaultKind> = new Set(['mirror', 'moved', 'paint']);

/**
 * The level's plan for the K − 1 wrong options: required kinds, then other
 * kinds at random (distinct first). Kinds that cannot share the answer's
 * counts go first, so the count quota can still be met by the later picks.
 */
function planKinds(rng: Rng, spec: LevelSpec, chiral: boolean): FaultKind[] | null {
  if (spec.required.includes('mirror') && !chiral) return null;
  const plan: FaultKind[] = [...spec.required];
  const others = rng.shuffle(spec.kinds.filter((k) => !plan.includes(k) && (k !== 'mirror' || chiral)));
  while (plan.length < K - 1 && others.length) plan.push(others.pop()!);
  while (plan.length < K - 1) plan.push(rng.pick(['moved', 'paint'] as FaultKind[]));
  return [...plan.filter((k) => !CAN_SHARE.has(k)), ...plan.filter((k) => CAN_SHARE.has(k))];
}

type Valid = Cand & { key: string; same: boolean };

/**
 * The candidates of each kind for this cut, built on first use. `valid`
 * checks one (memoised): it meets the piece rules, differs from the answer,
 * and does NOT complete the cube — brute force over all placements of parts
 * 1, 2 and the candidate.
 */
export class Pools {
  private raw: Partial<Record<FaultKind, Cand[]>> = {};
  private memo = new Map<Cand, Valid | null>();
  private fits: (o: PPiece) => boolean;
  private ansKey: string;
  readonly chiral: boolean;
  constructor(readonly parts: [PPiece, PPiece, PPiece]) {
    this.fits = fitter(parts[0], parts[1]);
    this.ansKey = canonicalKeyP(parts[2]);
    this.chiral = !isAchiralP(parts[2]);
  }
  list(k: FaultKind): Cand[] {
    if (!this.raw[k]) {
      const [p1, p2, ans] = this.parts;
      if (k === 'mirror') this.raw[k] = this.chiral ? [{ piece: mirrorP(ans), fault: { kind: 'mirror' } }] : [];
      else if (k === 'moved') this.raw[k] = movedCands(ans);
      else if (k === 'paint') this.raw[k] = paintCands(ans);
      else if (k === 'flip') this.raw[k] = flipCands(ans);
      else
        this.raw[k] = [
          { piece: p1, fault: { kind: 'copy', of: 1 } },
          { piece: p2, fault: { kind: 'copy', of: 2 } },
        ];
    }
    return this.raw[k]!;
  }
  valid(c: Cand): Valid | null {
    if (this.memo.has(c)) return this.memo.get(c)!;
    let v: Valid | null = null;
    if (shapeOk(cellsOf(c.piece))) {
      const key = canonicalKeyP(c.piece);
      if (key !== this.ansKey && !this.fits(c.piece))
        v = { piece: normalizeP(c.piece), fault: c.fault, key, same: sameCounts(c.piece, this.parts[2]) };
    }
    this.memo.set(c, v);
    return v;
  }
}

/**
 * Pick the K − 1 wrong options for the level from the pools, or null. Each
 * slot takes its planned kind, or another of the level's kinds when that one
 * has no usable candidate left (e.g. no repaint exists for this shape).
 */
function pickDistractors(rng: Rng, spec: LevelSpec, pools: Pools): Valid[] | null {
  const plan = planKinds(rng, spec, pools.chiral);
  if (!plan) return reject('plan');
  const used = new Set<string>();
  const out: Valid[] = [];
  let same = 0;
  let nearDone = !spec.nearMoveRequired;
  const take = (kind: FaultKind, mustSame: boolean): boolean => {
    if (mustSame && !CAN_SHARE.has(kind)) return false;
    for (const raw of rng.shuffle(pools.list(kind))) {
      if (mustSame && kind !== 'mirror' && !sameCounts(raw.piece, pools.parts[2])) continue;
      const c = pools.valid(raw);
      if (!c || (mustSame && !c.same)) continue;
      if (c.fault.kind === 'moved') {
        if (spec.nearMovesOnly && !c.fault.near) continue;
        if (!nearDone && !c.fault.near) continue;
      }
      if (used.has(c.key)) continue;
      used.add(c.key);
      out.push(c);
      if (c.same) same++;
      if (c.fault.kind === 'moved' && c.fault.near) nearDone = true;
      return true;
    }
    return false;
  };
  for (let j = 0; j < plan.length; j++) {
    const mustSame = spec.minSameCounts - same >= plan.length - j;
    const kinds = [plan[j]!, ...rng.shuffle(spec.kinds.filter((k) => k !== plan[j]))];
    if (!kinds.some((k) => take(k, mustSame))) return reject('kind:' + plan[j]);
  }
  if (!nearDone) return reject('noNear');
  if (same < spec.minSameCounts) return reject('sameCounts');
  return out;
}

// ---- Shortcut screens ----------------------------------------------------------------

const sortedDims = (p: PPiece) =>
  bboxDimsP(p)
    .slice()
    .sort((a, b) => a - b)
    .join('x');

/** Features a test-wise candidate could compare without solving. */
export const FEATURES: { name: string; f: (p: PPiece) => string | number }[] = [
  { name: 'cubes', f: (p) => p.length },
  { name: 'blue', f: blueCount },
  { name: 'bbox', f: sortedDims },
];

/** The answer alone on one value while every wrong option shares another. */
export function oddOneOut(options: PPiece[], answer: number, feature: (p: PPiece) => string | number): boolean {
  const v = options.map(feature);
  const others = v.filter((_, i) => i !== answer);
  return others.every((x) => x === others[0]) && v[answer] !== others[0];
}

/** No wrong option shares the answer's value. */
export function uniqueValue(options: PPiece[], answer: number, feature: (p: PPiece) => string | number): boolean {
  const v = options.map(feature);
  return v.every((x, i) => i === answer || x !== v[answer]);
}

/** Sum of piece distances from each option to the others. */
export function centrality(options: PPiece[]): number[] {
  return distanceMatrix(options).map((row) => row.reduce((s, x) => s + x, 0));
}

/** Indices of the "most typical" options (smallest total distance). */
export function medoids(options: PPiece[], dist?: (i: number, j: number) => number): number[] {
  const c = dist ? options.map((_, i) => options.reduce((s, __, j) => (i === j ? s : s + dist(i, j)), 0)) : centrality(options);
  const min = Math.min(...c);
  return c.map((x, i) => (x === min ? i : -1)).filter((i) => i >= 0);
}

/**
 * Shortcut screens for one option set: the answer is never the odd one out on
 * a simple feature (never even unique at Normal/Hard), and the single most
 * typical option is the answer exactly when `centre` says so.
 */
export function screens(
  options: PPiece[],
  answer: number,
  spec: LevelSpec,
  centre: boolean,
  dist?: (i: number, j: number) => number,
): boolean {
  for (const { f } of FEATURES) {
    if (oddOneOut(options, answer, f)) return !!reject('odd');
    if (spec.noUniqueFeature && uniqueValue(options, answer, f)) return !!reject('unique');
  }
  const med = medoids(options, dist);
  if (med.length !== 1) return !!reject('medTie');
  if ((med[0] === answer) !== centre) return !!reject(centre ? 'medNotAns' : 'medIsAns');
  return true;
}

// ---- Drawings --------------------------------------------------------------------------

export function randomPose(rng: Rng, spec: LevelSpec): Quat {
  if (spec.pose === 'any') return randomQuat(rng);
  // Near upright: any spin about the vertical, a tilt ≤ maxTiltDeg about a
  // random horizontal axis, seen from 20–34° above.
  const yaw = quatAxisAngle([0, 1, 0], rng.range(0, 2 * Math.PI));
  const a = rng.range(0, 2 * Math.PI);
  const tilt = quatAxisAngle([Math.cos(a), 0, Math.sin(a)], rng.range(0, spec.maxTiltDeg) * DEG);
  const el = quatAxisAngle([1, 0, 0], rng.range(20, 34) * DEG);
  return quatMul(el, quatMul(tilt, yaw));
}

/** Every piece axis points at least MIN_AXIS_VIEW towards or away from the viewer: three face families seen, none edge-on. */
export function axesOk(q: Quat): boolean {
  const m = quatToMat(q);
  return Math.abs(m[6]) >= MIN_AXIS_VIEW && Math.abs(m[7]) >= MIN_AXIS_VIEW && Math.abs(m[8]) >= MIN_AXIS_VIEW;
}

export function measureDrawing(piece: PPiece, q: Quat): { minVis: number; known: number[] } {
  const v = visibility(staticFaces(piece, quatToMat(q)), piece.length, GATE_PX);
  return { minVis: Math.min(...v.cubeBest), known: v.known };
}

const roundQ = (q: Quat): Quat => q.map((x) => Math.round(x * 1e6) / 1e6) as Quat;

/**
 * Random rotations are tried until `want` pass the gates (and `accept`, if
 * given); the clearest of those (largest least-visible cube) is drawn.
 */
function pickDrawing(piece: PPiece, rng: Rng, spec: LevelSpec, accept?: (known: number[]) => boolean, want = 3): Drawing | null {
  let best: Drawing | null = null;
  let found = 0;
  for (let i = 0; i < POSE_TRIES && found < want; i++) {
    const q = roundQ(randomPose(rng, spec));
    if (!axesOk(q)) continue;
    const { minVis, known } = measureDrawing(piece, q);
    if (minVis < MIN_FACE_VISIBLE) continue;
    if (accept && !accept(known)) continue;
    found++;
    if (!best || minVis > best.minVis) best = { q, minVis, known };
  }
  return best;
}

// ---- Item ---------------------------------------------------------------------------------

function tryItem(rng: Rng, level: Level, slot: number, centre: boolean, seed: number, attempt: number): PaintItem | null {
  const spec = SPECS[level];
  const partition = randomPartition(rng);
  if (!partition) return reject('partition');
  const order = rng.shuffle([0, 1, 2]);
  const parts = order.map((i) => paintCells(partition[i]!.map((b) => b.p))) as [PPiece, PPiece, PPiece];
  const [p1, p2, ans] = parts;

  // Several wrong-option sets per cut (the pools are built once): the first
  // that passes the shortcut screens is drawn.
  const pools = new Pools(parts);
  let pieces: { piece: PPiece; fault: Fault | null }[] | null = null;
  const ansKey = canonicalKeyP(ans);
  const distMemo = new Map<string, number>();
  const gridMemo = new Map<string, Int8Array>();
  const formMemo = new Map<string, Form[]>();
  const grid = (k: string, p: PPiece) => gridMemo.get(k) ?? (gridMemo.set(k, gridOf(p)), gridMemo.get(k)!);
  const forms = (k: string, p: PPiece) => formMemo.get(k) ?? (formMemo.set(k, rotatedForms(p)), formMemo.get(k)!);
  for (let tries = 0; tries < DISTRACTOR_SETS && !pieces; tries++) {
    const wrong = pickDistractors(rng, spec, pools);
    if (!wrong) continue;
    const ws = rng.shuffle(wrong);
    const cand: { piece: PPiece; fault: Fault | null }[] = [];
    for (let i = 0, w = 0; i < K; i++) cand.push(i === slot ? { piece: normalizeP(ans), fault: null } : ws[w++]!);
    const keys = cand.map((p) => (p.fault ? (p as Valid).key : ansKey));
    const dist = (i: number, j: number) => {
      const k = keys[i]! < keys[j]! ? `${keys[i]}|${keys[j]}` : `${keys[j]}|${keys[i]}`;
      let d = distMemo.get(k);
      if (d === undefined) {
        d = distanceFromForms(grid(keys[i]!, cand[i]!.piece), cand[i]!.piece.length, forms(keys[j]!, cand[j]!.piece));
        distMemo.set(k, d);
      }
      return d;
    };
    if (screens(cand.map((p) => p.piece), slot, spec, centre, dist)) pieces = cand;
  }
  if (!pieces) return reject('sets');
  const optPieces = pieces.map((p) => p.piece);

  // Drawings: parts first, then each option, its fault visible.
  const d1 = pickDrawing(p1, rng, spec);
  if (!d1) return reject('d1');
  const d2 = pickDrawing(p2, rng, spec);
  if (!d2) return reject('d2');
  const fitsSeen = fitter(p1, p2, d1.known, d2.known);
  const drawings: Drawing[] = [];
  for (let i = 0; i < K; i++) {
    const piece = optPieces[i]!;
    const d = i === slot ? pickDrawing(piece, rng, spec) : pickDrawing(piece, rng, spec, (known) => !fitsSeen(piece, known));
    if (!d) return reject(i === slot ? 'drawAns' : 'drawOpt:' + pieces[i]!.fault!.kind);
    drawings.push(d);
  }

  const all: [PPiece, Quat][] = [
    [p1, d1.q],
    [p2, d2.q],
    ...optPieces.map((p, i) => [p, drawings[i]!.q] as [PPiece, Quat]),
  ];
  const half = Math.max(...all.map(([p, q]) => halfOf(staticFaces(p, quatToMat(q))))) + 0.12 * UNIT;

  const gap = cellsOf(ans);
  const options: PaintOption[] = pieces.map((p, i) => {
    let markCubes: number[] = [];
    let markFaces: [number, number][] = [];
    if (i !== slot) {
      const al = bestAlignment(p.piece, gap);
      // Point at the fault when it is small: up to 3 misplaced cubes (+ faces), or only wrong paint.
      if (al.badCubes.length === 0 || (al.badCubes.length <= 3 && al.badFaces.length <= 12)) {
        markCubes = al.badCubes;
        markFaces = al.badFaces;
      }
    }
    return {
      piece: p.piece,
      correct: i === slot,
      fault: p.fault,
      drawing: drawings[i]!,
      markCubes,
      markFaces,
    };
  });

  return {
    id: `${level}-${seed >>> 0}-${attempt}`,
    seed,
    level,
    parts,
    p1: d1,
    p2: d2,
    options,
    correctIndex: slot,
    half,
    centre,
  };
}

export function generateItem(seed: number, level: Level, slot: number, centre = false): PaintItem {
  for (let attempt = 0; attempt < 1500; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const it = tryItem(rng, level, slot, centre, seed, attempt);
    if (it) return it;
  }
  throw new Error(`cube-paint-assembly: no valid item for seed ${seed} (${level})`);
}

/** Balanced answer slots (each of A–D as evenly as the count allows), shuffled. */
export function answerSlots(rng: Rng, n: number): number[] {
  const extra = rng.shuffle([0, 1, 2, 3]);
  const base = Array.from({ length: n }, (_, i) => (i < n - (n % K) ? i % K : extra[i % K]!));
  return rng.shuffle(base);
}

/** A quarter of the items (rounded at random) have the answer as the single most typical option. */
export function centreFlags(rng: Rng, n: number): boolean[] {
  const c = Math.floor(n / K) + (rng.next() < (n % K) / K ? 1 : 0);
  return rng.shuffle(Array.from({ length: n }, (_, i) => i < c));
}

export const partitionKey = (it: PaintItem) =>
  it.parts
    .map((p) => shapeKey(p))
    .sort()
    .join('|');

export function generateSession(seed: number, n: number, level: Level): PaintItem[] {
  const rng = makeRng((seed ^ 0x5bd1e995) >>> 0);
  const slots = answerSlots(rng, n);
  const centres = centreFlags(rng, n);
  const seen = new Set<string>();
  const out: PaintItem[] = [];
  for (let i = 0; out.length < n; i++) {
    if (i > n * 20) throw new Error('cube-paint-assembly: could not build distinct items');
    const it = generateItem((seed + Math.imul(i + 1, 0x2545f491)) >>> 0, level, slots[out.length]!, centres[out.length]!);
    const key = partitionKey(it);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}
