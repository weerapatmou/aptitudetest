import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, type LevelSpec } from './difficulty';
import { itemLayout } from './layout';

export const MIN_GLYPH_PX = 18;
import { CUBE_NETS, cellsOf, develop, foldNet, netFromCells, paintNet, randomTree, transformCells } from './geom/fold';
import {
  allowedUps,
  areOpposite,
  cloneSolid,
  faceById,
  mirrorSolid,
  referenceSolid,
  rotateSolid,
  rotateUp,
} from './geom/solids';
import { CUBE_ROTATIONS, type M3 } from './geom/vec';
import { consistent, goodPose, showsOpposites, visibleFaces, visibleGlyphs } from './geom/view';
import type {
  Difficulty,
  ErrorType,
  Net,
  NetItem,
  NetSession,
  OptionError,
  Solid,
  SolidKind,
  SolidView,
} from './types';

const derive = (seed: number, k: number) => makeRng((seed ^ Math.imul(k, 0x9e3779b1)) >>> 0);

function pickWeighted<T>(rng: Rng, items: [T, number][]): T {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [v, w] of items) {
    if ((r -= w) < 0) return v;
  }
  return items[items.length - 1]![0];
}

/** A reference solid with a distinct glyph on every face, each pointing a random allowed way. */
export function paintedSolid(kind: SolidKind, spec: LevelSpec, rng: Rng): Solid {
  const s = referenceSolid(kind);
  const glyphs = rng.shuffle(spec.glyphPool.slice());
  s.faces.forEach((f, i) => {
    f.glyph = glyphs[i]!;
    f.up = rng.pick(allowedUps(f));
  });
  return s;
}

/** A net for `solid`: one of the cube nets (cubes) or a random spanning-tree unfolding. */
export function makeNet(solid: Solid, spec: LevelSpec, rng: Rng, avoidShapes: string[] = []): Net | null {
  if (solid.kind === 'cube') {
    const pool = CUBE_NETS.filter(
      (n) => (spec.cubeNets === 'all' || n.family === '1-4-1') && !avoidShapes.includes(n.name),
    );
    const def = rng.pick(pool.length ? pool : CUBE_NETS);
    const cells = transformCells(cellsOf(def.rows), rng.int(0, 8));
    const blank = netFromCells(cells, rng.int(0, cells.length), def.name);
    return paintNet(blank, solid, rng);
  }
  for (let t = 0; t < 40; t++) {
    const tree = randomTree(solid, rng);
    const shape = `tree:${tree.join(',')}`;
    if (avoidShapes.includes(shape)) continue;
    const net = develop(solid, tree, shape);
    if (net) return net;
  }
  return null;
}

/** Poses (from the 24 axis-aligned rotations) that show the solid clearly. */
export function goodPoses(s: Solid): M3[] {
  const three = CUBE_ROTATIONS.filter((R) => goodPose(rotateSolid(s, R), 3));
  if (three.length >= 6) return three;
  return CUBE_ROTATIONS.filter((R) => goodPose(rotateSolid(s, R), 2));
}

const setKey = (v: SolidView) => visibleGlyphs(v).join(',');

/**
 * Corrupt `truth` with one error that shows in `pose`. Returns null when the
 * error cannot be made visible in this pose.
 */
function corrupt(
  truth: Solid,
  pose: M3,
  type: ErrorType,
  spec: LevelSpec,
  rng: Rng,
): { solid: Solid; error: OptionError } | null {
  const vis = visibleFaces(rotateSolid(truth, pose)).map((f) => f.id);
  if (type === 'mirror') return { solid: mirrorSolid(truth), error: { type, glyphs: [] } };
  const s = cloneSolid(truth);
  if (type === 'rotate') {
    const f = faceById(s, rng.pick(vis));
    const steps = f.verts.length === 3 ? rng.pick([1, 2]) : rng.pick(spec.rotateSteps);
    f.up = rotateUp(f, steps);
    return { solid: s, error: { type, glyphs: [f.glyph] } };
  }
  if (type === 'swap') {
    if (vis.length < 2) return null;
    const [a, b] = rng.shuffle(vis.slice()).slice(0, 2) as [number, number];
    const fa = faceById(s, a);
    const fb = faceById(s, b);
    [fa.glyph, fb.glyph] = [fb.glyph, fa.glyph];
    return { solid: s, error: { type, glyphs: [fa.glyph, fb.glyph] } };
  }
  // opposite: put the glyph of a hidden face onto a visible one, so the
  // drawing shows two faces that are opposite on the real solid.
  const pairs: [number, number][] = [];
  for (const a of vis) {
    for (const b of vis) {
      if (a === b) continue;
      const opp = truth.faces.find((f) => areOpposite(truth, f.id, b));
      if (opp && !vis.includes(opp.id)) pairs.push([a, opp.id]);
    }
  }
  if (!pairs.length) return null;
  const [a, h] = rng.pick(pairs);
  const fa = faceById(s, a);
  const fh = faceById(s, h);
  [fa.glyph, fh.glyph] = [fh.glyph, fa.glyph];
  const partner = truth.faces.find((f) => areOpposite(truth, f.id, h))!;
  return { solid: s, error: { type, glyphs: [fa.glyph, partner.glyph] } };
}

function forwardItem(kind: SolidKind, spec: LevelSpec, difficulty: Difficulty, rng: Rng): NetItem | null {
  const truth = paintedSolid(kind, spec, rng);
  const net = makeNet(truth, spec, rng);
  if (!net) return null;
  // Verify against the net as folded, not against the solid we started from.
  const folded = foldNet(net);
  const poses = goodPoses(truth);
  const correct: SolidView = { solid: truth, pose: rng.pick(poses) };
  if (!consistent(correct, folded)) return null;
  if (difficulty !== 'easy' && showsOpposites(correct, folded)) return null;
  const options: SolidView[] = [correct];
  const errors: (OptionError | null)[] = [null];
  const used = new Set([setKey(correct)]);
  for (const type of spec.distractors) {
    let ok = false;
    for (let t = 0; t < 60 && !ok; t++) {
      const pose = rng.pick(poses);
      const c = corrupt(truth, pose, type, spec, rng);
      if (!c) continue;
      const view: SolidView = { solid: c.solid, pose };
      if (used.has(setKey(view))) continue;
      if (consistent(view, folded)) continue;
      const opp = showsOpposites(view, folded);
      if (type === 'opposite' ? !opp : opp) continue;
      options.push(view);
      errors.push(c.error);
      used.add(setKey(view));
      ok = true;
    }
    if (!ok) return null;
  }
  return arrange({ direction: 'forward', kind, truth, net, options, errors, correctIndex: 0 }, rng);
}

function reverseItem(kind: SolidKind, spec: LevelSpec, rng: Rng): NetItem | null {
  const truth = paintedSolid(kind, spec, rng);
  const stem: SolidView = { solid: truth, pose: rng.pick(goodPoses(truth)) };
  const shapes: string[] = [];
  const first = makeNet(truth, spec, rng);
  if (!first) return null;
  shapes.push(first.shape);
  const options: Net[] = [first];
  const errors: (OptionError | null)[] = [null];
  if (!consistent(stem, foldNet(first))) return null;
  if (showsOpposites(stem, truth)) return null;
  for (const type of spec.distractors.filter((d) => d !== 'opposite')) {
    let ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      const c = corrupt(truth, stem.pose, type, spec, rng);
      if (!c) continue;
      const net = makeNet(c.solid, spec, rng, shapes);
      if (!net) continue;
      if (consistent(stem, foldNet(net))) continue;
      options.push(net);
      errors.push(c.error);
      shapes.push(net.shape);
      ok = true;
    }
    if (!ok) return null;
  }
  return arrange({ direction: 'reverse', kind, truth, stem, options, errors, correctIndex: 0 }, rng);
}

/** Move the correct option (index 0) to a uniformly random slot; shuffle the rest. */
function arrange<T extends NetItem>(item: T, rng: Rng): T {
  const k = rng.int(0, 4);
  const idx = [1, 2, 3];
  const order = rng.shuffle(idx);
  order.splice(k, 0, 0);
  return {
    ...item,
    options: order.map((i) => item.options[i]!) as T['options'],
    errors: order.map((i) => item.errors[i]!),
    correctIndex: k,
  };
}

export function generateItem(seed: number, index: number, difficulty: Difficulty): NetItem {
  const spec = LEVELS[difficulty];
  for (let attempt = 0; attempt < 200; attempt++) {
    const rng = derive(seed, index * 1000 + attempt + 1);
    const kind = pickWeighted(rng, spec.solids);
    const item = rng.bool(spec.reverseP) ? reverseItem(kind, spec, rng) : forwardItem(kind, spec, difficulty, rng);
    // Readability gate: every glyph at least 18 px at the item's shared scale.
    if (item && itemLayout(item).minGlyphPx >= MIN_GLYPH_PX) return item;
  }
  throw new Error(`net-folding: no valid item for seed ${seed} #${index} (${difficulty})`);
}

export function generateSession(seed: number, count: number, difficulty: Difficulty): NetSession {
  const items: NetItem[] = [];
  for (let i = 0; i < count; i++) items.push(generateItem(seed, i, difficulty));
  return { seed, difficulty, items };
}

/** Which options are consistent with the item (the verifier the tests use). */
export function consistentOptions(item: NetItem): boolean[] {
  if (item.direction === 'forward') {
    const folded = foldNet(item.net);
    return item.options.map((o) => consistent(o, folded));
  }
  return item.options.map((n) => consistent(item.stem, foldNet(n)));
}

export function itemSignature(item: NetItem): string {
  const net = item.direction === 'forward' ? item.net : item.options[item.correctIndex]!;
  return `${item.kind}|${item.direction}|${net.shape}|${item.truth.faces.map((f) => f.glyph).join('')}`;
}
