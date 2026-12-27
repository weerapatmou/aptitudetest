// Box Folding item generator.
//
// 1. Paint a cube net (distinct patterns, ≤ 2 blanks) and fold it with the
//    hinge simulation into the exact cube model.
// 2. Draw the answer: the folded cube at a random pose (one of 24) that
//    shows enough directional faces.
// 3. Make each distractor from a TRUE drawing at a different cube corner,
//    then apply exactly one recorded fault (turn / swap / mirror / opposite).
// 4. Prove it: the answer matches the cube under some rotation; every
//    distractor matches under none of the 24. Reject look-alikes.
// 5. Keep the options exchangeable: every drawing passes the same
//    readability gate, no true-corner option is the odd one out on face-set
//    composition, and (Normal/Hard) every option is compatible with equally
//    many others — so comparing options with each other says nothing about
//    which one is right. (Gating only an odd ANSWER would bias the answer
//    toward being the typical option; the tests measure these heuristics.)
// Every random choice comes from a seeded RNG; a failed attempt retries
// with a derived seed, and running out of attempts throws.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { M3 } from '@/net-folding/geom/vec';
import { LEVELS, type LevelSpec } from '../difficulty';
import type { BoxItem, BoxOption, Decider, Fault, FaultKind, Pro1Level } from '../types';
import {
  DIRECTIONAL,
  MIRROR_X,
  PLAIN,
  POSITIONS,
  POS_NORMAL,
  ROTATIONS,
  apply,
  consistent,
  faceAt,
  faceKey,
  isDirectional,
  matchingRotations,
  neg,
  padd,
  pcross,
  pkey,
  quarterTurn,
  transformCube,
  transformFace,
  transposeM,
  turnFace,
  turnVisible,
  viewKey,
  viewOf,
  type Cube,
  type P3,
  type View,
} from './cube';
import {
  NET_SHAPES,
  anchorCount,
  foldToCube,
  landscapeSyms,
  makeFolding,
  netAdjacentPairs,
  shapeCells,
  type NetLayout,
} from './net';

export const K = 4;

export const derive = (seed: number, k: number): Rng => makeRng((seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0);

function pickWeighted<T>(rng: Rng, items: [T, number][]): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [v, w] of items) if ((r -= w) < 0) return v;
  return items[items.length - 1]![0];
}

// ── the net ─────────────────────────────────────────────────────────────────

export function paintLayout(spec: LevelSpec, rng: Rng, avoidName?: string): NetLayout {
  let pool = NET_SHAPES.filter((n) => spec.families.includes(n.family));
  if (avoidName && pool.length > 1) pool = pool.filter((n) => n.name !== avoidName);
  const def = pickWeighted(
    rng,
    pool.map((n) => [n, n.family === '1-4-1' ? spec.weight141 : 1] as [(typeof pool)[number], number]),
  );
  const sym = rng.pick(landscapeSyms(def.name));
  const grid = shapeCells(def.name, sym);
  const [blanks, dirs] = rng.pick(spec.mixes);
  const pats = [
    ...Array<'blank'>(blanks).fill('blank'),
    ...rng.shuffle(DIRECTIONAL.slice()).slice(0, dirs),
    ...rng.shuffle(PLAIN.slice()).slice(0, 6 - blanks - dirs),
  ];
  if (pats.length !== 6) throw new Error('pattern mix does not fill 6 faces');
  const order = rng.shuffle(pats);
  const cells = grid.map(([c, r], i) => {
    const pattern = order[i]!;
    return { c, r, pattern, anchor: rng.int(0, anchorCount(pattern)) };
  });
  return {
    name: def.name,
    family: def.family,
    cols: Math.max(...grid.map((g) => g[0])) + 1,
    rows: Math.max(...grid.map((g) => g[1])) + 1,
    cells,
  };
}

// ── drawing helpers ─────────────────────────────────────────────────────────

const visibleNormals = (q: M3): P3[] => POSITIONS.map((p) => apply(transposeM(q), POS_NORMAL[p]));

export const dirCount = (v: View) => v.filter((f) => isDirectional(f.pattern)).length;
export const blankCount = (v: View) => v.filter((f) => f.pattern === 'blank').length;

/** The view-space edge shared by positions i and j. */
export function viewEdgeOf(i: number, j: number): [P3, P3] {
  const a = POS_NORMAL[POSITIONS[i]!];
  const b = POS_NORMAL[POSITIONS[j]!];
  const c = pcross(a, b);
  const m = padd(a, b);
  return [padd(m, c), padd(m, neg(c))];
}

/** Map a view-space point back to the true cube's frame. */
const toCube = (q: M3, mirrored: boolean, p: P3): P3 => {
  const v = apply(transposeM(q), p);
  return mirrored ? apply(MIRROR_X, v) : v;
};

/** Index pairs among the 3 visible positions, most directional first (ties random). */
function rankedPairs(v: View, rng: Rng): [number, number][] {
  const pairs: [number, number][] = rng.shuffle([
    [0, 1],
    [0, 2],
    [1, 2],
  ]);
  const score = ([i, j]: [number, number]) => +isDirectional(v[i]!.pattern) + +isDirectional(v[j]!.pattern);
  return pairs.sort((a, b) => score(b) - score(a));
}

function deciderFor(q: M3, mirrored: boolean, i: number, j: number): { decider: Decider; viewEdge: [P3, P3] } {
  const e = viewEdgeOf(i, j);
  const ns = [i, j].map((k) => toCube(q, mirrored, POS_NORMAL[POSITIONS[k]!]));
  return { decider: { faces: ns, edge: [toCube(q, mirrored, e[0]), toCube(q, mirrored, e[1])] }, viewEdge: e };
}

/** Number of face pairs in the pose that are already joined on the flat net. */
export function netAdjacentInPose(layout: NetLayout, cube: Cube, q: M3): number {
  const adj = new Set(netAdjacentPairs(layout.cells).map(([a, b]) => `${a}-${b}`));
  const idx = visibleNormals(q).map((n) => cube.findIndex((f) => pkey(f.n) === pkey(n)));
  let k = 0;
  for (let a = 0; a < 3; a++)
    for (let b = a + 1; b < 3; b++) {
      const [x, y] = [idx[a]!, idx[b]!].sort((s, t) => s - t);
      if (adj.has(`${x}-${y}`)) k++;
    }
  return k;
}

// ── distractors ─────────────────────────────────────────────────────────────

type Draft = Omit<BoxOption, 'fault'> & { fault: Fault | null; corner: string };

function basePoses(cube: Cube, spec: LevelSpec, used: Set<string>, rng: Rng): M3[] {
  return rng.shuffle(ROTATIONS.slice()).filter((q) => {
    const corner = pkey(apply(transposeM(q), [1, 1, 1]));
    if (used.has(corner)) return false;
    const v = viewOf(cube, q);
    return blankCount(v) <= 1 && dirCount(v) >= spec.minDirVisible;
  });
}

function makeTurn(cube: Cube, spec: LevelSpec, q: M3, rng: Rng): Draft | null {
  const v = viewOf(cube, q);
  const choices: [number, 1 | 2 | 3][] = [];
  v.forEach((f, pos) => {
    if (!isDirectional(f.pattern)) return;
    for (const k of spec.turnQuarters) if (turnVisible(f, k)) choices.push([pos, k]);
  });
  if (!choices.length) return null;
  const [pos, quarters] = rng.pick(choices);
  const view = v.slice() as View;
  view[pos] = turnFace(v[pos]!, quarters);
  // Deciding edge: the turned face against a neighbour, directional if possible.
  const others = rng.shuffle([0, 1, 2].filter((k) => k !== pos));
  const nb = others.find((k) => isDirectional(v[k]!.pattern)) ?? others[0]!;
  const d = deciderFor(q, false, pos, nb);
  return {
    view,
    pose: q,
    mirrored: false,
    fault: { kind: 'turn', pos, quarters },
    ...d,
    corner: pkey(apply(transposeM(q), [1, 1, 1])),
  };
}

function makeSwap(cube: Cube, q: M3, rng: Rng): Draft | null {
  const v = viewOf(cube, q);
  const pairs = rankedPairs(v, rng).filter(([i, j]) => v[i]!.pattern !== v[j]!.pattern);
  if (!pairs.length) return null;
  const [i, j] = pairs[0]!;
  const ni = POS_NORMAL[POSITIONS[i]!];
  const nj = POS_NORMAL[POSITIONS[j]!];
  // Fold each face over the shared edge onto the other's place.
  const R = quarterTurn(pcross(ni, nj));
  const view = v.slice() as View;
  view[j] = transformFace(v[i]!, R);
  view[i] = transformFace(v[j]!, transposeM(R));
  const d = deciderFor(q, false, i, j);
  return {
    view,
    pose: q,
    mirrored: false,
    fault: { kind: 'swap', pos: [i, j] },
    ...d,
    corner: pkey(apply(transposeM(q), [1, 1, 1])),
  };
}

function makeMirror(cube: Cube, spec: LevelSpec, used: Set<string>, rng: Rng): Draft | null {
  const mcube = transformCube(cube, MIRROR_X);
  for (const q of rng.shuffle(ROTATIONS.slice())) {
    const corner = pkey(apply(MIRROR_X, apply(transposeM(q), [1, 1, 1])));
    if (used.has(corner)) continue;
    const view = viewOf(mcube, q);
    if (blankCount(view) > 1 || dirCount(view) < spec.minDirVisible) continue;
    const [i, j] = rankedPairs(view, rng)[0]!;
    return { view, pose: q, mirrored: true, fault: { kind: 'mirror' }, ...deciderFor(q, true, i, j), corner };
  }
  return null;
}

function makeOpposite(cube: Cube, q: M3, rng: Rng): Draft | null {
  const v = viewOf(cube, q);
  const posed = transformCube(cube, q);
  const choices: [number, number][] = [];
  for (let x = 0; x < 3; x++)
    for (let y = 0; y < 3; y++) {
      if (x === y) continue;
      const h = faceAt(posed, neg(POS_NORMAL[POSITIONS[y]!]));
      if (h.pattern !== 'blank') choices.push([x, y]);
    }
  if (!choices.length) return null;
  const [x, y] = rng.pick(choices);
  const nx = POS_NORMAL[POSITIONS[x]!];
  const ny = POS_NORMAL[POSITIONS[y]!];
  const h = faceAt(posed, neg(ny));
  const view = v.slice() as View;
  view[x] = transformFace(h, quarterTurn(pcross(neg(ny), nx)));
  const e = viewEdgeOf(x, y);
  return {
    view,
    pose: q,
    mirrored: false,
    fault: { kind: 'opposite', pos: x, oppositeOf: y },
    decider: { faces: [toCube(q, false, neg(ny)), toCube(q, false, ny)], edge: null },
    viewEdge: e,
    corner: pkey(apply(transposeM(q), [1, 1, 1])),
  };
}

function makeDistractor(kind: FaultKind, cube: Cube, spec: LevelSpec, used: Set<string>, rng: Rng): Draft | null {
  if (kind === 'mirror') return makeMirror(cube, spec, used, rng);
  for (const q of basePoses(cube, spec, used, rng)) {
    const d =
      kind === 'turn' ? makeTurn(cube, spec, q, rng) : kind === 'swap' ? makeSwap(cube, q, rng) : makeOpposite(cube, q, rng);
    if (d) return d;
  }
  return null;
}

// ── shortcut guards ─────────────────────────────────────────────────────────

/** Simple features a test-taker could compare across options without folding. */
export function surfaceFeatures(v: View): string[] {
  const pats = v.map((f) => f.pattern);
  return [
    `set:${pats.slice().sort().join(',')}`,
    `dir:${dirCount(v)}`,
    `blank:${blankCount(v)}`,
  ];
}

/**
 * Could drawings a and b show the same cube (any cube whose patterns are all
 * different, blanks aside)? Used to keep the answer from standing out when
 * options are compared with each other instead of with the net.
 */
export function compatibleViews(a: View, b: View): boolean {
  return ROTATIONS.some((q) => {
    const bb = b.map((f) => transformFace(f, q));
    for (const f of a)
      for (const g of bb) {
        if (pkey(f.n) === pkey(g.n)) {
          if (faceKey(f) !== faceKey(g)) return false;
        } else if (f.pattern === g.pattern && f.pattern !== 'blank') return false;
      }
    return true;
  });
}

/** For each option, how many other options could be the same cube. */
export function compatCounts(views: View[]): number[] {
  return views.map((x, i) => views.filter((y, j) => j !== i && compatibleViews(x, y)).length);
}

/**
 * Every option could be the same cube as the same number of other options,
 * so comparing options with each other (instead of with the net) carries no
 * information about which one is right.
 */
export const compatBalanced = (views: View[]) => new Set(compatCounts(views)).size === 1;

/** True when option `idx` alone differs and the other options all agree. */
export function isOddOneOut(values: string[], idx: number): boolean {
  const others = values.filter((_, i) => i !== idx);
  return others.every((x) => x === others[0]) && values[idx] !== others[0];
}

/** For each option, how many of its patterns also appear in each other option (summed). */
export function sharedPatternScores(views: View[]): number[] {
  return views.map((x, i) =>
    views.reduce((acc, y, j) => acc + (j === i ? 0 : x.filter((f) => y.some((g) => g.pattern === f.pattern)).length), 0),
  );
}

export function answerIsOddOneOut(views: View[], correct: number): string | null {
  const feats = views.map(surfaceFeatures);
  for (let f = 0; f < feats[0]!.length; f++) {
    const vals = feats.map((x) => x[f]!.replace(/^[^:]*:/, ''));
    if (isOddOneOut(vals, correct)) return feats[correct]![f]!;
  }
  return null;
}

// ── the item ────────────────────────────────────────────────────────────────

const MAX_ATTEMPTS = 400;

export function tryItem(
  level: Pro1Level,
  rng: Rng,
  correctIndex: number,
  id: string,
  avoidName?: string,
): BoxItem | null {
  const spec = LEVELS[level];
  const layout = paintLayout(spec, rng, avoidName);
  const cube = foldToCube(layout, makeFolding(layout.cells));

  // The answer: a true drawing that shows enough to decide.
  const answerPoses = rng.shuffle(ROTATIONS.slice()).filter((q) => {
    const v = viewOf(cube, q);
    const adj = netAdjacentInPose(layout, cube, q);
    return (
      blankCount(v) <= 1 &&
      dirCount(v) >= spec.minDirVisible &&
      adj >= spec.netAdjacent[0] &&
      adj <= spec.netAdjacent[1]
    );
  });
  if (!answerPoses.length) return null;
  const qa = answerPoses[0]!;
  const va = viewOf(cube, qa);
  const [ai, aj] = rankedPairs(va, rng)[0]!;
  const answer: Draft = {
    view: va,
    pose: qa,
    mirrored: false,
    fault: null,
    ...deciderFor(qa, false, ai, aj),
    corner: pkey(apply(transposeM(qa), [1, 1, 1])),
  };

  const used = new Set([answer.corner]);
  const keys = new Set([viewKey(va)]);
  const distractors: Draft[] = [];
  for (const kind of rng.pick(spec.recipes)) {
    const d = makeDistractor(kind, cube, spec, used, rng);
    if (!d) return null;
    // Same readability gate as the answer, so no option stands out by it.
    if (blankCount(d.view) > 1 || dirCount(d.view) < spec.minDirVisible) return null;
    if (consistent(d.view, cube)) return null;
    const k = viewKey(d.view);
    if (keys.has(k)) return null;
    keys.add(k);
    used.add(d.corner);
    distractors.push(d);
  }

  const shuffled = rng.shuffle(distractors);
  const drafts: Draft[] = [];
  for (let i = 0, j = 0; i < K; i++) drafts.push(i === correctIndex ? answer : shuffled[j++]!);
  const views = drafts.map((d) => d.view);
  // Symmetric over the options drawn at true corners (answer, turn, swap,
  // mirror): rejecting only an odd ANSWER would make the answer the typical
  // option. The opposite-faces distractor (Easy) may stand out; it is meant to.
  if (drafts.some((d, i) => d.fault?.kind !== 'opposite' && answerIsOddOneOut(views, i))) return null;
  if (spec.balance.includes('compat') && !compatBalanced(views)) return null;

  // Proof: exactly one option can be the folded net.
  const fits = drafts.map((d) => matchingRotations(d.view, cube).length > 0);
  if (fits.filter(Boolean).length !== 1 || !fits[correctIndex]) return null;

  const options: BoxOption[] = drafts.map(({ corner: _c, ...o }) => o);
  return { id, level, layout, cube, options, correctIndex };
}

export function generateItem(
  level: Pro1Level,
  seed: number,
  correctIndex: number,
  id = `box-${level}-${seed}`,
  avoidName?: string,
): BoxItem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryItem(level, rng, correctIndex, id, avoidName);
    if (item) return item;
  }
  throw new Error(`box folding: no valid ${level} item for seed ${seed}`);
}

/** Answer slots for a session: whole shuffled blocks of 0..3, so each slot is used ~25%. */
export function answerSlots(count: number, rng: Rng): number[] {
  const out: number[] = [];
  while (out.length < count) out.push(...rng.shuffle([0, 1, 2, 3]));
  return out.slice(0, count);
}

export function generateSession(level: Pro1Level, seed: number, count: number): BoxItem[] {
  const slots = answerSlots(count, derive(seed, 7777));
  const items: BoxItem[] = [];
  for (let i = 0; i < count; i++) {
    const s = (seed + Math.imul(i + 1, 0x2c1b3c6d)) >>> 0;
    items.push(generateItem(level, s, slots[i]!, `box-${level}-${seed}-${i}`, items[i - 1]?.layout.name));
  }
  return items;
}

/** For the review: the true pose that turns the folded net into the answer drawing. */
export const answerPose = (item: BoxItem): M3 => item.options[item.correctIndex]!.pose;

