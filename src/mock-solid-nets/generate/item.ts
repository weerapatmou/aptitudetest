// Solid Nets item generator.
//
// 1. Decorate a solid: shaded faces and designs, each placed on its face as
//    real geometry (src/mock-solid-nets/geom/designs.ts).
// 2. Unfold it along a random spanning tree into a net that has no overlaps
//    and reads at a glance on a phone (fat enough faces, compact layout).
// 3. The answer: the decorated solid in a readable pose (every face seen is
//    fully seen and faces the camera, every other face fully hidden).
// 4. Each distractor: a TRUE drawing in another pose with exactly one
//    recorded fault (wrong face / turned / swapped / opposite faces), or the
//    mirror-image solid.
// 5. Proof by brute force over the rotation group: exactly one option is
//    consistent; every non-mirror distractor is also inconsistent with the
//    mirror solid, so it fails only in its recorded way.
// 6. Shortcut gates, applied to every option alike: no drawing shows more
//    faces of a design than the net has; no option is the odd one out on a
//    simple count; comparing options with each other gives the answer no edge.
// Every random choice comes from a seeded RNG; a failed attempt retries with
// a derived seed; running out of attempts throws.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { axisAngle, CUBE_ROTATIONS, mulMM, mulMV, type M3 } from '@/net-folding/geom/vec';
import { LEVELS, type LevelSpec } from '../difficulty';
import { isDirectional, kindsFor, placements, sameGeo } from '../geom/designs';
import { bestPlacement, checkNet, develop, randomTree } from '../geom/net';
import { project, readablePose, SCREEN_RIGHT } from '../geom/view';
import { minWidth2 } from '../geom/poly';
import { shapeOf } from '../geom/shapes';
import type { DesignKind, DFace, DSolid, Fault, FaultKind, Net, Option, Pro1Level, ShapeKind, SolidItem } from '../types';
import { blankSolid, mirrorD, oppositeOf, rotateD } from './solid';
import { compatCounts, consistent, countsFit, kindCounts } from './verify';
import { GATE, OPTION_PX, drawingReadable, geoDiffPx, netReadable, optionExtent } from './gates';

export const K = 5;

export const derive = (seed: number, k: number): Rng => makeRng((seed ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0);

// ── poses ───────────────────────────────────────────────────────────────────

export type Pose = { pose: M3; visible: number[]; key: string };

const deg = (d: number) => (d * Math.PI) / 180;
/** Narrowest a seen face may look on screen (solid units; ≈ 13 px on a phone). */
export const MIN_SEEN_WIDTH = 0.26;
const poseCache = new Map<ShapeKind, Pose[]>();

/**
 * Readable poses of a solid: the 24 axis-aligned turns, each also yawed
 * ±30° about the vertical (the octahedron: tipped back so a vertex points up
 * toward the viewer, then yawed). A pose is kept when every face turned to
 * the camera is either fully seen (and not edge-on) or fully hidden.
 */
export function posesOf(kind: ShapeKind): Pose[] {
  const hit = poseCache.get(kind);
  if (hit) return hit;
  const faces = shapeOf(kind).faces;
  const frames: M3[] =
    kind === 'octahedron'
      ? [22.5, 45, 67.5].map((y) => mulMM(axisAngle(SCREEN_RIGHT, deg(-32)), axisAngle([0, 0, 1], deg(y))))
      : [0, 30, -30].map((y) => axisAngle([0, 0, 1], deg(y)));
  const out: Pose[] = [];
  for (const f of frames)
    for (const r of CUBE_ROTATIONS) {
      const pose = mulMM(f, r);
      const posed = faces.map((vs) => vs.map((v) => mulMV(pose, v)));
      const visible = readablePose(posed);
      if (!visible || visible.length < 3) continue;
      // No sliver faces: every face seen is wide enough on screen.
      if (visible.some((i) => minWidth2(posed[i]!.map(project)) < MIN_SEEN_WIDTH)) continue;
      out.push({ pose, visible, key: visible.slice().sort((a, b) => a - b).join(',') });
    }
  poseCache.set(kind, out);
  return out;
}

// ── decorating ──────────────────────────────────────────────────────────────

const span = (rng: Rng, [a, b]: [number, number]) => rng.int(a, b + 1);

export function decorate(kind: ShapeKind, spec: LevelSpec, rng: Rng): DSolid | null {
  const s = blankSolid(kind);
  const n = s.faces.length;
  const allowed = s.faces.map((f) => kindsFor(f.verts));
  const nDir = span(rng, spec.directional);
  let nFull = span(rng, spec.full);
  let nLight = span(rng, spec.light);
  let nInner = span(rng, spec.inner);
  // Small solids: drop the extras first, never below one dark face.
  while (nDir + nFull + nLight + nInner > n) {
    if (nInner > 0) nInner--;
    else if (nLight > spec.light[0]) nLight--;
    else if (nFull > 1) nFull--;
    else return null;
  }
  const assigned = new Array<DesignKind>(n).fill('blank');
  const free = () => rng.shuffle([...Array(n).keys()].filter((i) => assigned[i] === 'blank'));
  const put = (k: DesignKind) => {
    const i = free().find((j) => allowed[j]!.includes(k));
    if (i === undefined) return false;
    assigned[i] = k;
    return true;
  };
  for (const k of rng.shuffle(spec.kinds.slice()).slice(0, nDir)) if (!put(k)) return null;
  for (let c = 0; c < nInner; c++) if (!put('inner')) return null;
  for (let c = 0; c < nFull; c++) if (!put('full')) return null;
  for (let c = 0; c < nLight; c++) if (!put('light')) return null;
  return {
    shape: kind,
    faces: s.faces.map((f, i) => {
      const k = assigned[i]!;
      const geo = k === 'blank' ? f.geo : rng.pick(placements(f.verts, k)).geo;
      return { ...f, kind: k, geo };
    }),
  };
}

// ── the net ─────────────────────────────────────────────────────────────────

/** Net box aspect (w:h) the layout is fitted to. */
export const NET_ASPECT = 1.75;

export function makeNet(truth: DSolid, rng: Rng, tries = 40): Net | null {
  const found: { net: Net; scale: number }[] = [];
  for (let t = 0; t < tries && found.length < 8; t++) {
    const tree = randomTree(truth.faces, rng);
    const raw = develop(truth, tree);
    if (!raw || !checkNet(raw).ok) continue;
    found.push(bestPlacement(raw, NET_ASPECT, 1));
  }
  if (!found.length) return null;
  const best = Math.max(...found.map((f) => f.scale));
  // Compact layouts only, but not always the same one.
  const pool = found.filter((f) => f.scale >= best * 0.88);
  const pick = rng.pick(pool).net;
  return netReadable(pick) ? pick : null;
}

// ── distractors ─────────────────────────────────────────────────────────────

type Draft = { ref: DSolid; mirrored: boolean; fault: Fault | null };

const withFace = (s: DSolid, f: DFace): DSolid => ({ ...s, faces: s.faces.map((g) => (g.id === f.id ? f : g)) });

function placeOn(target: DFace, from: DFace, rng: Rng): DFace | null {
  const ps = placements(target.verts, from.kind);
  if (!ps.length) return null;
  return { ...target, kind: from.kind, geo: rng.pick(ps).geo, src: from.src ?? from.id };
}

function turnFault(truth: DSolid, vis: number[], spec: LevelSpec, rng: Rng, k: number): Draft | null {
  const cands = rng.shuffle(vis.filter((v) => isDirectional(truth.faces[v]!.kind)));
  for (const v of cands) {
    const f = truth.faces[v]!;
    let alts = placements(f.verts, f.kind).filter((p) => !sameGeo(p.geo, f.geo));
    if (!alts.length) continue;
    if (spec.subtleTurns) {
      const d = (g: typeof alts[number]) => geoDiffPx(f.geo, g.geo, k);
      const m = Math.min(...alts.map(d));
      alts = alts.filter((a) => d(a) <= m + 1e-6);
    }
    const alt = rng.pick(alts);
    return { ref: withFace(truth, { ...f, geo: alt.geo }), mirrored: false, fault: { kind: 'turn', face: v } };
  }
  return null;
}

function hiddenOf(truth: DSolid, vis: number[]) {
  return truth.faces.map((f) => f.id).filter((i) => !vis.includes(i));
}

function wrongFault(truth: DSolid, vis: number[], rng: Rng): Draft | null {
  const pairs: [number, number][] = [];
  for (const y of vis)
    for (const z of hiddenOf(truth, vis)) {
      const fy = truth.faces[y]!;
      const fz = truth.faces[z]!;
      if (fz.kind === 'blank' || fz.kind === fy.kind) continue;
      pairs.push([y, z]);
    }
  for (const [y, z] of rng.shuffle(pairs)) {
    const nf = placeOn(truth.faces[y]!, truth.faces[z]!, rng);
    if (nf) return { ref: withFace(truth, nf), mirrored: false, fault: { kind: 'wrong', face: y, from: z } };
  }
  return null;
}

function oppositeFault(truth: DSolid, vis: number[], rng: Rng): Draft | null {
  const triples: [number, number, number][] = [];
  for (const y of vis) {
    const z = oppositeOf(truth, y);
    if (z === null) continue;
    const fz = truth.faces[z]!;
    if (fz.kind === 'blank') continue;
    for (const x of vis) if (x !== y && truth.faces[x]!.kind !== fz.kind) triples.push([x, y, z]);
  }
  for (const [x, y, z] of rng.shuffle(triples)) {
    const nf = placeOn(truth.faces[x]!, truth.faces[z]!, rng);
    if (nf) return { ref: withFace(truth, nf), mirrored: false, fault: { kind: 'opposite', face: x, from: z, opposite: y } };
  }
  return null;
}

function adjacent(s: DSolid, a: number, b: number): boolean {
  const fa = s.faces[a]!.verts;
  const fb = s.faces[b]!.verts;
  return fa.filter((v) => fb.some((w) => Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) < 1e-5)).length >= 2;
}

function swapFault(truth: DSolid, vis: number[], rng: Rng): Draft | null {
  const pairs: [number, number][] = [];
  for (let i = 0; i < vis.length; i++)
    for (let j = i + 1; j < vis.length; j++)
      if (truth.faces[vis[i]!]!.kind !== truth.faces[vis[j]!]!.kind) pairs.push([vis[i]!, vis[j]!]);
  // Neighbouring faces first: the swap is then judged across their shared edge.
  const ranked = rng.shuffle(pairs).sort((p, q) => +adjacent(truth, q[0], q[1]) - +adjacent(truth, p[0], p[1]));
  for (const [a, b] of ranked) {
    const na = placeOn(truth.faces[a]!, truth.faces[b]!, rng);
    const nb = placeOn(truth.faces[b]!, truth.faces[a]!, rng);
    if (na && nb) return { ref: withFace(withFace(truth, na), nb), mirrored: false, fault: { kind: 'swap', faces: [a, b] } };
  }
  return null;
}

/** An adjacent pair of designed faces among those seen (what the review compares for a mirror). */
function mirrorPair(s: DSolid, vis: number[]): [number, number] {
  let best: [number, number] = [vis[0]!, vis[1] ?? vis[0]!];
  let score = -1;
  for (let i = 0; i < vis.length; i++)
    for (let j = i + 1; j < vis.length; j++) {
      const a = vis[i]!;
      const b = vis[j]!;
      const sc = +adjacent(s, a, b) * 4 + +isDirectional(s.faces[a]!.kind) * 2 + +isDirectional(s.faces[b]!.kind) * 2;
      if (sc > score) {
        score = sc;
        best = [a, b];
      }
    }
  return best;
}

/** Does the solid have faces that are opposite (parallel, facing apart)? The pyramid has none. */
export function hasOpposites(s: DSolid): boolean {
  return s.faces.some((f) => oppositeOf(s, f.id) !== null);
}

function makeDraft(kind: FaultKind, truth: DSolid, vis: number[], spec: LevelSpec, rng: Rng, k: number): Draft | null {
  switch (kind) {
    case 'turn':
      return turnFault(truth, vis, spec, rng, k);
    case 'wrong':
      return wrongFault(truth, vis, rng);
    case 'opposite':
      return oppositeFault(truth, vis, rng);
    case 'swap':
      return swapFault(truth, vis, rng);
    case 'mirror': {
      const m = mirrorD(truth);
      return { ref: m, mirrored: true, fault: { kind: 'mirror', faces: mirrorPair(m, vis) } };
    }
  }
}

// ── the gate every drawing passes ───────────────────────────────────────────

export function drawingOk(o: Pick<Option, 'solid' | 'visible'>, spec: LevelSpec, net: Map<DesignKind, number>): boolean {
  const ks = o.visible.map((v) => o.solid.faces[v]!.kind);
  const dir = ks.filter(isDirectional).length;
  const blank = ks.filter((k) => k === 'blank').length;
  const full = ks.filter((k) => k === 'full' || k === 'light').length;
  return (
    dir >= spec.minDirVisible &&
    blank <= Math.max(spec.maxBlankVisible, Math.floor(ks.length / 3)) &&
    blank >= spec.minBlankVisible &&
    full >= spec.minFullVisible &&
    countsFit(o, net)
  );
}

/** Simple features a test-taker could compare across options without folding. */
export function surfaceFeatures(o: Pick<Option, 'solid' | 'visible'>): string[] {
  const ks = o.visible.map((v) => o.solid.faces[v]!.kind);
  return [
    `dir:${ks.filter(isDirectional).length}`,
    `full:${ks.filter((k) => k === 'full').length}`,
    `light:${ks.filter((k) => k === 'light').length}`,
    `blank:${ks.filter((k) => k === 'blank').length}`,
    `set:${ks.slice().sort().join(',')}`,
    `distinct:${new Set(ks).size}`,
  ];
}

/** True when option `idx` alone differs and the other options all agree. */
export function isOddOneOut(values: string[], idx: number): boolean {
  const others = values.filter((_, i) => i !== idx);
  return others.every((x) => x === others[0]) && values[idx] !== others[0];
}

export function oddOneOut(options: Pick<Option, 'solid' | 'visible'>[]): { option: number; feature: string } | null {
  const feats = options.map(surfaceFeatures);
  for (let f = 0; f < feats[0]!.length; f++) {
    const vals = feats.map((x) => x[f]!);
    for (let i = 0; i < options.length; i++) if (isOddOneOut(vals, i)) return { option: i, feature: vals[i]! };
  }
  return null;
}

/**
 * Comparing options with each other (instead of with the net) must not
 * point at the answer. 'equal': every option could be the same solid as
 * equally many of the others. 'tied': no option alone is compatible with
 * the most others. (The level picks one; tests measure what is left.)
 */
export function compatGate(counts: number[], mode: LevelSpec['compat']): boolean {
  if (mode === 'equal') return new Set(counts).size === 1;
  const max = Math.max(...counts);
  return counts.filter((c) => c === max).length >= 2;
}

// ── the item ────────────────────────────────────────────────────────────────

const MAX_ATTEMPTS = 300;

/** Rejection tally for tuning (null = off). */
export const rejectStats: { on: boolean; counts: Record<string, number> } = { on: false, counts: {} };
const no = (why: string): null => {
  if (rejectStats.on) rejectStats.counts[why] = (rejectStats.counts[why] ?? 0) + 1;
  return null;
};

/**
 * Plain shading (Easy) on a symmetric solid can only go wrong in a few ways,
 * and a colouring with no shaded opposite pair almost never yields four
 * distractors without a counting give-away. Skip it before the costly part.
 */
export function promising(truth: DSolid, spec: LevelSpec): boolean {
  if (spec.directional[1] > 0 || !hasOpposites(truth)) return true;
  return truth.faces.some((f) => {
    const o = oppositeOf(truth, f.id);
    return o !== null && f.kind !== 'blank' && truth.faces[o]!.kind === f.kind;
  });
}

/** Rounds of option picking per decorated solid before giving up on it. */
const OPTION_ROUNDS = 24;

const extentCache = new Map<ShapeKind, number>();

/**
 * One drawing scale per solid (units → px of the smallest option box): the
 * largest extent the solid has in any readable pose. Every option of every
 * item of that solid is drawn at it, so size never differs between options.
 */
export function shapeExtent(kind: ShapeKind): number {
  const hit = extentCache.get(kind);
  if (hit) return hit;
  const faces = blankSolid(kind);
  const e = Math.max(...posesOf(kind).map((p) => optionExtent([{ solid: rotateD(faces, p.pose) }])));
  extentCache.set(kind, e);
  return e;
}

export const optionScale = (kind: ShapeKind) => OPTION_PX / shapeExtent(kind);

const asOption = (ref: DSolid, p: Pose, fault: Fault | null): Option => ({
  solid: rotateD(ref, p.pose),
  pose: p.pose,
  visible: p.visible,
  fault,
});

/** Answer + 4 distractors for a decorated solid, or the reason it failed. */
function pickOptions(truth: DSolid, spec: LevelSpec, rng: Rng, correctIndex: number): Option[] | string {
  const shape = truth.shape;
  const counts = kindCounts(truth);
  const mirror = mirrorD(truth);
  const k = optionScale(shape);
  const poses = rng.shuffle(posesOf(shape).slice());
  if (poses.length < K) return 'poses';
  const fine = (o: Option) => drawingOk(o, spec, counts) && !drawingReadable(o, k);

  const answerPose = poses.find((p) => fine(asOption(truth, p, null)));
  if (!answerPose) return 'answer pose';
  const answer = asOption(truth, answerPose, null);
  const usedKeys = new Set([answerPose.key]);
  const usedPoses = new Set([answerPose]);

  const distractors: Option[] = [];
  const recipe = rng.pick(spec.recipes).map((f): FaultKind => (f === 'opposite' && !hasOpposites(truth) ? 'wrong' : f));
  for (const wanted of recipe) {
    let made: Option | null = null;
    // The recipe's fault first; if this solid cannot show it (a cube coloured
    // with plain shading has few ways to go wrong), the level's fallbacks.
    for (const kind of [wanted, ...spec.fallback.filter((f) => f !== wanted)]) {
      // Prefer a pose that shows a new set of faces; fall back on any unused pose.
      const order = [...poses.filter((p) => !usedKeys.has(p.key)), ...poses.filter((p) => usedKeys.has(p.key) && !usedPoses.has(p))];
      for (const p of order) {
        const base = kind === 'mirror' ? mirror : truth;
        // Same gate as the answer, before and after the fault.
        if (!fine(asOption(base, p, null))) continue;
        const d = makeDraft(kind, truth, p.visible, spec, rng, k);
        if (!d) continue;
        const o = asOption(d.ref, p, d.fault);
        if (!fine(o)) continue;
        if (consistent(o, truth)) continue;
        // Fails only in its recorded way: a non-mirror fault is not the mirror solid either.
        if (!d.mirrored && consistent(o, mirror)) continue;
        if (d.fault?.kind === 'turn') {
          const f = d.fault.face;
          if (geoDiffPx(rotateD(truth, p.pose).faces[f]!.geo, o.solid.faces[f]!.geo, k) < GATE.turnDiffPx) continue;
        }
        made = o;
        usedKeys.add(p.key);
        usedPoses.add(p);
        break;
      }
      if (made) break;
    }
    if (!made) return `distractor ${wanted}`;
    distractors.push(made);
  }

  const shuffled = rng.shuffle(distractors);
  const options: Option[] = [];
  for (let i = 0, j = 0; i < K; i++) options.push(i === correctIndex ? answer : shuffled[j++]!);

  // Shortcut gates (symmetric over all options).
  const odd = oddOneOut(options);
  if (odd) return `odd ${odd.feature.split(':')[0]}`;
  if (!compatGate(compatCounts(options, counts, shape), spec.compat)) return 'compat';
  return options;
}

export function tryItem(level: Pro1Level, shape: ShapeKind, rng: Rng, correctIndex: number, id: string): SolidItem | null {
  const spec = LEVELS[level];
  const truth = decorate(shape, spec, rng);
  if (!truth) return no('decorate');
  if (!promising(truth, spec)) return no('plain colouring');
  let options: Option[] | null = null;
  for (let r = 0; r < OPTION_ROUNDS && !options; r++) {
    const got = pickOptions(truth, spec, rng, correctIndex);
    if (typeof got === 'string') no(got);
    else options = got;
  }
  if (!options) return no('options');

  const net = makeNet(truth, rng);
  if (!net) return no('net');

  // Proof: exactly one option is the folded net.
  const fits = options.map((o) => consistent(o, truth));
  if (fits.filter(Boolean).length !== 1 || !fits[correctIndex]) return no('proof');

  return { id, level, shape, truth, net, options, correctIndex };
}

export function generateItem(level: Pro1Level, shape: ShapeKind, seed: number, correctIndex: number, id = `sn-${level}-${shape}-${seed}`): SolidItem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryItem(level, shape, rng, correctIndex, id);
    if (item) return item;
  }
  throw new Error(`solid nets: no valid ${level} ${shape} item for seed ${seed}`);
}

/** Answer slots for a session: whole shuffled blocks of 0..4, so each slot is used ~20%. */
export function answerSlots(count: number, rng: Rng): number[] {
  const out: number[] = [];
  while (out.length < count) out.push(...rng.shuffle([0, 1, 2, 3, 4]));
  return out.slice(0, count);
}

/** Solids for a session: shuffled rounds of the level's solids, never the same twice in a row. */
export function shapeOrder(level: Pro1Level, count: number, rng: Rng): ShapeKind[] {
  const pool = LEVELS[level].shapes;
  const out: ShapeKind[] = [];
  while (out.length < count) {
    let round = rng.shuffle(pool.slice());
    if (out.length && round[0] === out[out.length - 1] && round.length > 1) round = [...round.slice(1), round[0]!];
    out.push(...round);
  }
  return out.slice(0, count);
}

/** Everything needed to build item i of a session on its own (items do not depend on each other). */
export type SessionPlan = { level: Pro1Level; seed: number; slots: number[]; shapes: ShapeKind[] };

export function sessionPlan(level: Pro1Level, seed: number, count: number): SessionPlan {
  return {
    level,
    seed,
    slots: answerSlots(count, derive(seed, 7777)),
    shapes: shapeOrder(level, count, derive(seed, 4242)),
  };
}

export function planItem(plan: SessionPlan, i: number): SolidItem {
  const s = (plan.seed + Math.imul(i + 1, 0x2c1b3c6d)) >>> 0;
  return generateItem(plan.level, plan.shapes[i]!, s, plan.slots[i]!, `sn-${plan.level}-${plan.seed}-${i}`);
}

export function generateSession(level: Pro1Level, seed: number, count: number): SolidItem[] {
  const plan = sessionPlan(level, seed, count);
  return plan.slots.map((_, i) => planItem(plan, i));
}
