import { makeRng, defaultRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import { pickOuterShape } from '@/rotation-puzzle/generate/outerShapes';
import { outerRotationalSymmetries, partsDistanceAtLeast } from '@/rotation-puzzle/generate/symmetry';
import {
  angleDistance,
  bboxDiagonal,
  normalizeAngle,
  polygonBounds,
  samplePolygon,
} from '@/rotation-puzzle/generate/geometry';
import { buildDistractor, isSimplePolygon } from './distractors';
import { polyRenderSignature } from './equivalence';
import { displayedCloud, sharedViewBox } from './viewBox';
import { areaCentroid, areaMismatch } from './overlap';
import {
  DISTORTION_KINDS,
  FRS_LEVEL_SPEC,
  MIN_VISIBLE_UNITS,
  MIRROR_MIN_AREA_MISMATCH,
  MIRROR_MIN_HAUSDORFF,
  type FrsLevelSpec,
} from './difficulty';
import type { Choice, Difficulty, DistractorKind, OuterShape, Pt, Puzzle, Settings, Transform } from '../types';

const IDENTITY: Transform = { rotate: 0, flipX: false };
/** Every reference is scaled so its farthest point sits at this radius. */
const REFERENCE_RADIUS = 80;

/** Any outline kind that carries explicit vertices (everything except the ellipse). */
type PolygonShape = Extract<OuterShape, { vertices: Pt[] }>;

function isPolygonShape(s: OuterShape): s is PolygonShape {
  return s.kind !== 'asymmetricEllipse';
}

/** A random simple polygon outline at the standard size, or null. */
function pickReference(rng: Rng): PolygonShape | null {
  const s = pickOuterShape(rng);
  if (!isPolygonShape(s) || !isSimplePolygon(s.vertices)) return null;
  let r = 0;
  for (const p of s.vertices) r = Math.max(r, Math.hypot(p.x, p.y));
  if (r <= 0) return null;
  const k = REFERENCE_RADIUS / r;
  return { ...s, vertices: s.vertices.map((p) => ({ x: p.x * k, y: p.y * k })) };
}

/** Outline samples centred on the area centroid, optionally mirrored (x → −x). */
function centredOutline(shape: PolygonShape, flipX = false): Pt[] {
  const c = areaCentroid(shape.vertices);
  return samplePolygon(shape, 120).map((p) => ({ x: flipX ? -(p.x - c.x) : p.x - c.x, y: p.y - c.y }));
}

/** Rotation-invariant: do two outlines differ by at least `units` at every relative angle? */
function differBy(a: Pt[], b: Pt[], units: number): boolean {
  return partsDistanceAtLeast([a], [b], units);
}

function diagOf(shape: PolygonShape): number {
  return bboxDiagonal(polygonBounds(shape.vertices));
}

/**
 * The mirror image must be clearly different from every rotation: enough of
 * its area on the "wrong side" and some part of the outline visibly off.
 */
export function mirrorIsVisible(reference: PolygonShape): boolean {
  const a = centredOutline(reference);
  const m = centredOutline(reference, true);
  const units = Math.max(MIN_VISIBLE_UNITS, MIRROR_MIN_HAUSDORFF * diagOf(reference));
  if (!differBy(a, m, units)) return false;
  const mirroredVerts = reference.vertices.map((p) => ({ x: -p.x, y: p.y }));
  return areaMismatch(reference.vertices, mirroredVerts) >= MIRROR_MIN_AREA_MISMATCH;
}

/** Signed angle with |θ| uniform in the band, normalised to (−180, 180]. */
function signedInBand([lo, hi]: [number, number], rng: Rng): number {
  const mag = rng.range(lo, hi);
  return normalizeAngle(rng.bool() ? mag : -mag);
}

/** [correct, d1..d4]: correct in its band, all five ≥ minSeparation apart. */
function sampleAngles(spec: FrsLevelSpec, syms: number[], rng: Rng): number[] | null {
  const nearSym = (t: number) => syms.some((s) => angleDistance(t, s) < 8 || angleDistance(t, -s) < 8);
  for (let attempt = 0; attempt < 40; attempt++) {
    let theta = signedInBand(spec.theta, rng);
    for (let i = 0; i < 50 && nearSym(theta); i++) theta = signedInBand(spec.theta, rng);
    if (nearSym(theta)) continue;
    const out = [theta];
    for (let tries = 0; tries < 300 && out.length < 5; tries++) {
      const t = signedInBand(spec.distractorTheta, rng);
      if (out.every((o) => angleDistance(o, t) >= spec.minSeparation)) out.push(t);
    }
    if (out.length === 5) return out;
  }
  return null;
}

type WrongKind = Exclude<DistractorKind, 'correct'>;


/** Diagnostics only: how often each gate rejected an attempt. */
export const rejectionCounts: Record<string, number> = {};
function reject(why: string): null {
  rejectionCounts[why] = (rejectionCounts[why] ?? 0) + 1;
  return null;
}

function tryBuild(rng: Rng, id: string, difficulty: Difficulty): Puzzle | null {
  const spec = FRS_LEVEL_SPEC[difficulty];
  const reference = pickReference(rng);
  if (!reference) return reject('reference');
  if (!mirrorIsVisible(reference)) return reject('mirror visibility');

  const angles = sampleAngles(spec, outerRotationalSymmetries(reference), rng);
  if (!angles) return reject('angles');
  const [theta, ...dAngles] = angles as [number, number, number, number, number];

  const correct: Choice = {
    shape: reference,
    transform: { rotate: theta, flipX: false },
    isCorrect: true,
    kind: 'correct',
    explanation: 'the same outline, just turned.',
  };

  const diag = diagOf(reference);
  const refOutline = centredOutline(reference);
  const refMirror = centredOutline(reference, true);
  const distortionUnits = Math.max(MIN_VISIBLE_UNITS, spec.distortionVisible * diag);

  // 'distortion' slots draw different distortion kinds; if one cannot be made
  // visible on this outline (e.g. no corner sticks out enough to remove), the
  // slot falls through to the next kind instead of discarding the item.
  const distortionPool: WrongKind[] = rng.shuffle([...DISTORTION_KINDS]);
  const distractors: Choice[] = [];
  const outlines: Pt[][] = [];

  /** Build one wrong option of `kind` for slot `k` and run its visibility gates. */
  const attempt = (kind: WrongKind, k: number): { choice: Choice; outline: Pt[] } | null => {
    const c = buildDistractor(kind, { reference, rng, theta: dAngles[k]!, vertexShift: spec.vertexShift });
    if (!c) return reject(`build ${kind}`);
    const outline = centredOutline(c.shape as PolygonShape, c.transform.flipX);
    if (kind !== 'mirror') {
      // Clearly not a rotation of the reference …
      if (!differBy(refOutline, outline, distortionUnits)) return reject(`visible ${kind}`);
      // … and not a look-alike of the plain mirror (a flipped edit must show
      // its edit as clearly as an unflipped one).
      const vsMirror = kind === 'mirror-moved' ? distortionUnits : MIN_VISIBLE_UNITS;
      if (!differBy(refMirror, outline, vsMirror)) return reject(`vs-mirror ${kind}`);
    }
    // Wrong options must not look alike — except plain mirrors, which are
    // deliberately the same shape at different angles.
    const clash = distractors.some(
      (d, i) => !(d.kind === 'mirror' && kind === 'mirror') && !differBy(outlines[i]!, outline, MIN_VISIBLE_UNITS),
    );
    if (clash) return reject(`clash ${kind}`);
    return { choice: c, outline };
  };

  for (let k = 0; k < 4; k++) {
    const slot = spec.distractors[k]!;
    const kinds: WrongKind[] =
      slot === 'distortion' ? distortionPool.filter((kd) => !distractors.some((d) => d.kind === kd)) : [slot];
    let got: { choice: Choice; outline: Pt[] } | null = null;
    for (const kind of kinds) {
      // Deterministic builders get one try; randomised ones a few.
      const tries = kind === 'mirror' || kind === 'vertex-removed' ? 1 : 8;
      for (let t = 0; t < tries && !got; t++) got = attempt(kind, k);
      if (got) break;
    }
    if (!got) return null;
    distractors.push(got.choice);
    outlines.push(got.outline);
  }

  const all = [correct, ...distractors];
  // Distinctness on screen: all five images differ from each other AND from the
  // reference (so the correct option reads as genuinely re-oriented).
  const refSig = polyRenderSignature(reference, IDENTITY);
  const sigs = all.map((c) => polyRenderSignature(c.shape, c.transform));
  if (new Set(sigs).size !== 5 || sigs.some((s) => s === refSig)) return reject('signature');

  const shuffled = rng.shuffle(all);
  const clouds = [
    displayedCloud(reference, IDENTITY),
    ...shuffled.map((c) => displayedCloud(c.shape, c.transform)),
  ];
  return {
    id,
    reference,
    choices: shuffled,
    correctIndex: shuffled.indexOf(correct),
    rotation: theta,
    viewBox: sharedViewBox(clouds),
    difficulty,
  };
}

/**
 * Build one item. Every gate is a hard reject-and-retry on the same seeded
 * stream; after a full round fails, a derived seed is used. No Math.random,
 * so a seed always replays the same item.
 */
export function generatePuzzle(rng: Rng, id: string, difficulty: Difficulty = 'medium'): Puzzle {
  let stream = rng;
  for (let round = 0; round < 6; round++) {
    for (let attempt = 0; attempt < 80; attempt++) {
      const p = tryBuild(stream, id, difficulty);
      if (p) return p;
    }
    stream = makeRng((rng.int(1, 0x7fffffff) ^ Math.imul(round + 1, 0x9e3779b1)) >>> 0);
  }
  throw new Error(`finding-rotated: could not build a valid ${difficulty} item (${id})`);
}

/**
 * The structural essence a solver memorizes: the outline KIND plus its vertex
 * count (the continuous per-instance jitter and rotation angle are excluded —
 * they're what the eye is meant to see through). Used to keep a session free of
 * repeated outline types and to steer fresh sessions away from recent ones.
 */
export function signatureOf(puzzle: Puzzle): string {
  const ref = puzzle.reference;
  const vcount = isPolygonShape(ref) ? ref.vertices.length : 0;
  return `${ref.kind}:${vcount}`;
}

export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  const difficulty = settings.difficulty ?? 'medium';
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => generatePuzzle(rng, `frs-${i++}`, difficulty),
    signatureOf,
  );
}
