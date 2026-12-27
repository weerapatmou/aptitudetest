// Item generator for the cube-assembly test.
//
// 1. Cut the 3×3×3 cube into three connected parts (partition.ts); one of
//    them is the missing part (the answer), the other two are given.
// 2. Build four wrong options from the answer (or a given part) by recorded
//    changes, with the level's quota of options that share the answer's
//    colour counts (difficulty.ts).
// 3. Brute force (verify.ts): the answer completes the cube with parts 1 and
//    2 under some placement of all three; no wrong option does under any
//    rotation and translation. All five options are different pieces.
// 4. Shortcut screens: the answer is never the odd one out on a simple
//    feature, never the unique "most typical" option, and never a picture
//    that is the plain mirror picture of another option's.
// 5. Pick a pose (lattice rotation of the level's class + camera view) for
//    every drawing that passes the visibility gate; prefer poses whose
//    least-visible cube shows the most.
//
// Seeded throughout: attempt k uses makeRng(seed ^ (k · 0x9e3779b1)).

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import {
  DIRS,
  ROTS,
  ROTS_OF,
  add,
  bboxDims,
  canonicalKey,
  cellKey,
  countsKey,
  inCube,
  isConnected,
  mirrorPiece,
  mulIM,
  normalizePiece,
  pieceOk,
  rotIndex,
  toneCounts,
  type Cell,
  type IM3,
  type Piece,
  type PoseClass,
  type Tone,
} from './poly';
import { randomPartition } from './partition';
import { bestAlignment, distanceMatrix, fitter } from './verify';
import { blockVisibility, staticFaces, VIEWS } from './render';
import { GATE_PX, K, MIN_FACE_VISIBLE, SPECS, type LevelSpec, type SpecId } from './difficulty';

export type Drawing = { rot: number; view: number; minVis: number };

export type Fault =
  | { kind: 'mirror' }
  | { kind: 'moved'; from: Cell; to: Cell }
  | { kind: 'moved2'; from: Cell[]; to: Cell[] }
  | { kind: 'mirrorMoved' }
  | { kind: 'inverted' }
  | { kind: 'recolour'; at: Cell; from: Tone; to: Tone }
  | { kind: 'copy'; of: 1 | 2 };

export type AsmOption = {
  /** The piece in its own frame (before the drawing's rotation). */
  piece: Piece;
  correct: boolean;
  fault: Fault | null;
  drawing: Drawing;
  /** Blocks (indices into `piece`) that cannot land in the hole at the best alignment. */
  marks: number[];
};

export type AsmItem = {
  id: string;
  seed: number;
  spec: SpecId;
  /** Parts 1, 2 and the missing part, in the cube frame (colour = layer). */
  parts: [Piece, Piece, Piece];
  p1: Drawing;
  p2: Drawing;
  options: AsmOption[];
  correctIndex: number;
  /** 9 − a − b per tone (dark, mid, light): what the missing part must hold. */
  need: [number, number, number];
};

// ---- Distractor building ------------------------------------------------------

const S_MIRROR: IM3 = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const tone = (c: Cell) => c[1] as Tone;

type Move = { from: Cell; to: Cell; piece: Piece };

/** One cube moved to another free cube-frame cell on the same layer (connectivity and piece rules are checked by `accept`). */
export function moves(base: Piece, near: boolean): Move[] {
  const keys = new Set(base.map((b) => cellKey(b.p)));
  const out: Move[] = [];
  for (const b of base) {
    const rest = base.filter((x) => x !== b);
    if (!isConnected(rest.map((x) => x.p))) continue;
    const restKeys = new Set(rest.map((x) => cellKey(x.p)));
    const targets = new Map<string, Cell>();
    for (const r of rest)
      for (const d of DIRS) {
        const n = add(r.p, d);
        if (!inCube(n) || keys.has(cellKey(n)) || n[1] !== b.p[1]) continue;
        if (near && Math.abs(n[0] - b.p[0]) + Math.abs(n[2] - b.p[2]) !== 1) continue;
        if (!restKeys.has(cellKey(n))) targets.set(cellKey(n), n);
      }
    for (const t of targets.values()) {
      const piece: Piece = [...rest.map((x) => ({ p: [...x.p] as Cell, c: x.c })), { p: t, c: tone(t) }];
      out.push({ from: b.p, to: t, piece }); // piece rules are checked on use
    }
  }
  return out;
}

const inverted = (a: Piece): Piece => a.map((b) => ({ p: [...b.p] as Cell, c: (2 - b.c) as Tone }));

function recolours(a: Piece): { piece: Piece; at: Cell; from: Tone; to: Tone }[] {
  const out: { piece: Piece; at: Cell; from: Tone; to: Tone }[] = [];
  a.forEach((b, i) => {
    for (const t of [0, 1, 2] as Tone[]) {
      if (t === b.c) continue;
      const piece = a.map((x, j) => ({ p: [...x.p] as Cell, c: j === i ? t : x.c }));
      if (pieceOk(piece)) out.push({ piece, at: b.p, from: b.c, to: t });
    }
  });
  return out;
}

type Cand = { piece: Piece; fault: Fault; key: string };

/**
 * Pick the four wrong options for the level, or null. `same` ones share the
 * answer's colour counts, `diff` ones do not. Every candidate is checked by
 * brute force not to complete the cube, and all five are different pieces.
 */
function pickDistractors(rng: Rng, spec: LevelSpec, parts: [Piece, Piece, Piece]): Cand[] | null {
  const [p1, p2, ans] = parts;
  const ansKey = canonicalKey(ans);
  const ansCounts = countsKey(ans);
  const fits = fitter(p1, p2);
  const used = new Set<string>([ansKey]);
  const out: Cand[] = [];
  const accept = (piece: Piece, fault: Fault, wantSame: boolean): boolean => {
    if (!pieceOk(piece)) return false;
    if ((countsKey(piece) === ansCounts) !== wantSame) return false;
    const key = canonicalKey(piece);
    if (used.has(key)) return false;
    if (fits(piece)) return false;
    used.add(key);
    out.push({ piece: normalizePiece(piece), fault, key });
    return true;
  };

  // Same-count options, following one of the level's structures.
  if (spec.sameCount > 0) {
    const set = rng.pick(spec.sameSets);
    const mv = rng.shuffle(moves(ans, spec.nearMoves));
    let base: Move | null = null;
    for (const kind of set) {
      let ok = false;
      if (kind === 'mirror') ok = accept(mirrorPiece(ans), { kind: 'mirror' }, true);
      else if (kind === 'moved') {
        for (const m of mv)
          if (accept(m.piece, { kind: 'moved', from: m.from, to: m.to }, true)) {
            base = m;
            ok = true;
            break;
          }
      } else if (kind === 'mirrorMoved') ok = !!base && accept(mirrorPiece(base.piece), { kind: 'mirrorMoved' }, true);
      else if (kind === 'moved2' && base) {
        for (const m2 of rng.shuffle(moves(base.piece, spec.nearMoves))) {
          // A genuine second move: not undoing the first.
          if (cellKey(m2.to) === cellKey(base.from)) continue;
          if (accept(m2.piece, { kind: 'moved2', from: [base.from, m2.from], to: [base.to, m2.to] }, true)) {
            ok = true;
            break;
          }
        }
      }
      if (!ok) return null;
    }
    if (out.length !== spec.sameCount) return null;
  }

  // Different-count options.
  let diffLeft = 4 - spec.sameCount;
  if (diffLeft > 0) {
    const pool: (() => boolean)[] = [];
    if (spec.diffKinds.includes('inverted')) pool.push(() => accept(inverted(ans), { kind: 'inverted' }, false));
    if (spec.diffKinds.includes('copy')) {
      pool.push(() => accept(p1, { kind: 'copy', of: 1 }, false));
      pool.push(() => accept(p2, { kind: 'copy', of: 2 }, false));
    }
    const rc = spec.diffKinds.includes('recolour') ? rng.shuffle(recolours(ans)) : [];
    // A capped number of recoloured options, so the kinds stay varied.
    const tryRecolour = () => {
      while (rc.length) {
        const r = rc.pop()!;
        if (accept(r.piece, { kind: 'recolour', at: r.at, from: r.from, to: r.to }, false)) return true;
      }
      return false;
    };
    if (rc.length) for (let k = 0; k < spec.maxRecolour; k++) pool.push(tryRecolour);
    for (const f of rng.shuffle(pool)) {
      if (diffLeft <= 0) break;
      if (f()) diffLeft--;
    }
    if (diffLeft > 0) return null;
  }
  return out.length === 4 ? out : null;
}

// ---- Shortcut screens -------------------------------------------------------------

const sortedDims = (p: Piece) => bboxDims(p).sort((a, b) => a - b).join('x');
const tonesPresent = (p: Piece) => new Set(p.map((b) => b.c)).size;

/** Features a test-wise candidate could compare without solving. */
export function simpleFeatures(spec: SpecId): ((p: Piece) => string | number)[] {
  const f: ((p: Piece) => string | number)[] = [(p) => p.length, sortedDims, tonesPresent];
  if (spec === 'pro1' || spec === 'hard') f.push(countsKey);
  return f;
}

/** The answer alone on one value while every distractor shares another. */
export function oddOneOut(options: Piece[], answer: number, feature: (p: Piece) => string | number): boolean {
  const v = options.map(feature);
  const others = v.filter((_, i) => i !== answer);
  return others.every((x) => x === others[0]) && v[answer] !== others[0];
}

/** Sum of piece distances from each option to the others. */
export function centrality(options: Piece[]): number[] {
  return distanceMatrix(options).map((row) => row.reduce((s, x) => s + x, 0));
}

/** The answer is the single most "typical" option (smallest total distance). */
export function answerIsCentre(options: Piece[], answer: number): boolean {
  const c = centrality(options);
  const min = Math.min(...c);
  return c[answer] === min && c.filter((x) => x === min).length === 1;
}

// ---- Poses ------------------------------------------------------------------------

export function poseVisibility(piece: Piece, rot: number, view: number): number {
  return Math.min(...blockVisibility(staticFaces(piece, rot, view), piece.length, GATE_PX));
}

/**
 * Candidate (rotation, view) pairs in the given (shuffled) order are gated
 * one by one until `want` pass; the best of those (largest least-visible
 * cube) is drawn. Variety from the shuffle, clarity from the "best of".
 */
function pickPose(piece: Piece, rots: readonly number[], rng: Rng, avoid: (d: Drawing) => boolean, want = 3): Drawing | null {
  const cands: { rot: number; view: number }[] = [];
  for (const rot of rots) for (let view = 0; view < VIEWS.length; view++) cands.push({ rot, view });
  let best: Drawing | null = null;
  let found = 0;
  for (const c of rng.shuffle(cands)) {
    if (avoid({ ...c, minVis: 1 })) continue;
    const minVis = poseVisibility(piece, c.rot, c.view);
    if (minVis < MIN_FACE_VISIBLE) continue;
    if (!best || minVis > best.minVis) best = { ...c, minVis };
    if (++found >= want) break;
  }
  return best;
}

const rotsFor = (cls: PoseClass | 'fixed', rng: Rng): number[] => {
  if (cls === 'fixed') return [0];
  const r = ROTS_OF(cls);
  return rng.shuffle(r);
};

/** Mirror-conjugate rotation: drawing X' = mirror(X) with it from the other view is the mirror picture of X. */
export const conjRot = (r: number) => rotIndex(mulIM(mulIM(S_MIRROR, ROTS[r]!), S_MIRROR));

// ---- Item ---------------------------------------------------------------------------

function tryItem(rng: Rng, specId: SpecId, slot: number, seed: number, attempt: number): AsmItem | null {
  const spec = SPECS[specId];
  const partition = randomPartition(rng);
  if (!partition) return null;
  const order = rng.shuffle([0, 1, 2]);
  const parts = order.map((i) => partition[i]!) as [Piece, Piece, Piece];
  const [p1, p2, ans] = parts;

  const wrong = pickDistractors(rng, spec, parts);
  if (!wrong) return null;

  // Options in slot order: the answer at `slot`, the rest shuffled.
  const ws = rng.shuffle(wrong);
  const pieces: { piece: Piece; fault: Fault | null }[] = [];
  for (let i = 0, w = 0; i < K; i++)
    pieces.push(i === slot ? { piece: normalizePiece(ans), fault: null } : { piece: ws[w]!.piece, fault: ws[w++]!.fault });

  const optPieces = pieces.map((p) => p.piece);
  for (const feat of simpleFeatures(specId)) if (oddOneOut(optPieces, slot, feat)) return null;
  if (specId !== 'easy' && answerIsCentre(optPieces, slot)) return null;

  const d1 = pickPose(p1, rotsFor(spec.p1Pose, rng), rng, () => false);
  if (!d1) return null;
  // Easy: part 2 is turned about the vertical (never left as it sits), with a caption.
  const p2Rots = rotsFor(spec.p2Pose, rng).filter((r) => !(specId === 'easy' && r === 0));
  const d2 = pickPose(p2, p2Rots, rng, () => false);
  if (!d2) return null;

  const drawings: Drawing[] = [];
  const keys = pieces.map((p) => canonicalKey(p.piece));
  const mirrorKeys = pieces.map((p) => canonicalKey(mirrorPiece(p.piece)));
  for (let i = 0; i < K; i++) {
    const f = pieces[i]!.fault;
    const d = pickPose(pieces[i]!.piece, rotsFor(spec.optionPose, rng), rng, (cand) => {
      // A copy of a given part never reuses that part's picture.
      if (f?.kind === 'copy' && samePicture(pieces[i]!.piece, cand, parts[f.of - 1]!, f.of === 1 ? d1 : d2)) return true;
      // Never the plain mirror picture of an earlier option's drawing.
      for (let j = 0; j < i; j++) {
        if (mirrorKeys[i] !== keys[j]) continue;
        const dj = drawings[j]!;
        if (sameOrientedMirror(pieces[i]!.piece, cand, pieces[j]!.piece, dj)) return true;
      }
      return false;
    });
    if (!d) return null;
    drawings.push(d);
  }

  const hole = ans.map((b) => b.p);
  const options: AsmOption[] = pieces.map((p, i) => {
    let marks: number[] = [];
    if (p.fault) {
      const al = bestAlignment(p.piece, hole);
      if (al.bad.length <= 3) marks = al.bad;
    }
    return { piece: p.piece, correct: i === slot, fault: p.fault, drawing: drawings[i]!, marks };
  });

  const a = toneCounts(p1);
  const b = toneCounts(p2);
  return {
    id: `${specId}-${seed >>> 0}-${attempt}`,
    seed,
    spec: specId,
    parts: [p1, p2, ans],
    p1: d1,
    p2: d2,
    options,
    correctIndex: slot,
    need: [9 - a[0] - b[0], 9 - a[1] - b[1], 9 - a[2] - b[2]],
  };
}

/**
 * True when drawing piece X with `dx` is the plain mirror picture of drawing
 * its mirror image Y with `dy` (same shape reflected, reflected rotation,
 * opposite view): two such pictures would give a mirror pair away at a glance.
 */
export function sameOrientedMirror(x: Piece, dx: Pick<Drawing, 'rot' | 'view'>, y: Piece, dy: Pick<Drawing, 'rot' | 'view'>): boolean {
  if (dx.view === dy.view) return false;
  const rx = normalizePiece(x.map((b) => ({ p: applyRot(dx.rot, b.p), c: b.c })));
  const ry = normalizePiece(y.map((b) => ({ p: applyRot(dy.rot, b.p), c: b.c })));
  return canonicalPoseKey(rx) === canonicalPoseKey(normalizePiece(ry.map((b) => ({ p: [-b.p[0], b.p[1], b.p[2]] as Cell, c: b.c }))));
}
/** Two drawings show the same picture (same piece in the same pose, same view). */
export function samePicture(x: Piece, dx: Pick<Drawing, 'rot' | 'view'>, y: Piece, dy: Pick<Drawing, 'rot' | 'view'>): boolean {
  if (dx.view !== dy.view) return false;
  const rx = normalizePiece(x.map((b) => ({ p: applyRot(dx.rot, b.p), c: b.c })));
  const ry = normalizePiece(y.map((b) => ({ p: applyRot(dy.rot, b.p), c: b.c })));
  return canonicalPoseKey(rx) === canonicalPoseKey(ry);
}

const applyRot = (r: number, p: Cell): Cell => {
  const m = ROTS[r]!;
  return [
    m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2] || 0,
    m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2] || 0,
    m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2] || 0,
  ];
};
const canonicalPoseKey = (p: Piece) =>
  p
    .map((b) => `${b.p.join(',')}:${b.c}`)
    .sort()
    .join(' ');

export function generateItem(seed: number, specId: SpecId, slot: number): AsmItem {
  for (let attempt = 0; attempt < 600; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const it = tryItem(rng, specId, slot, seed, attempt);
    if (it) return it;
  }
  throw new Error(`cube-assembly: no valid item for seed ${seed} (${specId})`);
}

/** Balanced answer slots (each of A–E as evenly as the count allows), shuffled. */
export function answerSlots(rng: Rng, n: number): number[] {
  // The n mod K leftover items fall on a random set of letters, not always A–D.
  const extra = rng.shuffle([0, 1, 2, 3, 4].slice(0, K));
  const base = Array.from({ length: n }, (_, i) => (i < n - (n % K) ? i % K : extra[i % K]!));
  return rng.shuffle(base);
}

export function generateSession(seed: number, n: number, specId: SpecId): AsmItem[] {
  const rng = makeRng((seed ^ 0x5bd1e995) >>> 0);
  const slots = answerSlots(rng, n);
  const seen = new Set<string>();
  const out: AsmItem[] = [];
  for (let i = 0; out.length < n; i++) {
    if (i > n * 20) throw new Error('cube-assembly: could not build distinct items');
    const it = generateItem((seed + Math.imul(i + 1, 0x2545f491)) >>> 0, specId, slots[out.length]!);
    const key = it.parts.map((p) => canonicalKey(p)).sort().join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(it);
  }
  return out;
}
