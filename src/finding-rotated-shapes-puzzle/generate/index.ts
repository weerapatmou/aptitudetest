// Finding Rotated Shapes: item generator.
//
// An item is one reference outline and a row of candidates. Each candidate is
// built from an exact integer outline (the reference itself, its mirror image,
// or an area-preserving edit of it) and then drawn turned. Its status is
// decided by construction AND proved with exact lattice congruence
// (lattice.ts); every visibility gate is measured (fit.ts). Any failed gate
// rejects the attempt and retries on a derived seed, so a seed always replays
// the same item.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import {
  CARD_MIN_PX,
  LEVELS,
  MIN_EDGE_PX,
  MIN_VISIBLE_PX,
  SAME_SHAPE_MIN_SEPARATION,
  type FrsLevelSpec,
} from '../difficulty';
import type { Candidate, Difficulty, DistortionKind, Puzzle, Settings } from '../types';
import { area2, areaPreservingStep, classify, properlyCongruent, reflectX, slide, type IPoly } from './lattice';
import { areaCentroid, cornerGap, maxRadius, minEdge, type Pt } from './fit';
import { buildReference, canonicalKey, readable, type Reference } from './shape';

/** Diagnostics only: how often each gate rejected an attempt. */
export const rejectionCounts: Record<string, number> = {};
function reject(why: string): null {
  rejectionCounts[why] = (rejectionCounts[why] ?? 0) + 1;
  return null;
}

/** Derived stream for retry `attempt` of `seed` (never Math.random). */
export function derivedRng(seed: number, attempt: number): Rng {
  return makeRng((seed ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0);
}

/** Circular distance between two angles, degrees. */
export function angleGap(a: number, b: number): number {
  const d = (((a - b) % 360) + 360) % 360;
  return Math.min(d, 360 - d);
}

type Distorted = { poly: IPoly; kind: DistortionKind; changed: number[]; gap: number };

/**
 * One distorted outline: the reference with one corner (or one edge) slid by
 * a whole number of lattice steps along its area-preserving direction.
 * Same area, same corner count; exactly not a rotation nor a mirror image;
 * visibly different from both, by an amount inside the level's band.
 */
function buildDistortion(
  rng: Rng,
  ref: Reference,
  spec: FrsLevelSpec,
  others: Distorted[],
  prefer: DistortionKind,
): Distorted | null {
  const p = ref.poly;
  const n = p.length;
  const centre = areaCentroid(p);
  const R = maxRadius(p, centre);
  const mirror = reflectX(p);
  const [lo, hi] = spec.distortionGap;
  // Every (kind, corner/edge, signed step count) whose slide length could
  // give a gap in the band; a slide of length L leaves a corner gap of
  // roughly 0.5–0.9 × L after the best overlay.
  // The preferred kind first, the other only as a fallback, so both kinds
  // appear even though corner slides pass the gates more often.
  const kinds = [prefer, ...spec.distortionKinds.filter((k) => k !== prefer)];
  const options: { kind: DistortionKind; i: number; k: number }[] = [];
  for (const kind of kinds) {
    const own: { kind: DistortionKind; i: number; k: number }[] = [];
    for (let i = 0; i < n; i++) {
      const step = areaPreservingStep(p, kind, i);
      const len = Math.hypot(step.x, step.y);
      const kMin = Math.max(1, Math.ceil((lo * ref.size) / len));
      const kMax = Math.floor((hi * ref.size) / (0.5 * len));
      for (let k = kMin; k <= kMax; k++) own.push({ kind, i, k }, { kind, i, k: -k });
    }
    options.push(...rng.shuffle(own));
  }
  if (options.length === 0) return reject('distortion step');
  const fits: Record<string, number> = {};
  for (const { kind, i, k } of options) {
    if ((fits[kind] ?? 0) >= 24) continue;
    const { poly, changed } = slide(p, kind, i, k);
    if (area2(poly) !== area2(p)) throw new Error('area-preserving slide changed the area');
    if (!readable(poly).ok) {
      reject('distortion unreadable');
      continue;
    }
    if (classify(poly, p) !== 'different') {
      reject('distortion congruent');
      continue;
    }
    if (others.some((o) => properlyCongruent(o.poly, poly))) {
      reject('distortion duplicate');
      continue;
    }
    // Size is never the cue: the edit stays inside the reference's reach.
    if (maxRadius(poly, centre) > R * 1.06) {
      reject('distortion reach');
      continue;
    }
    fits[kind] = (fits[kind] ?? 0) + 1;
    const gap = cornerGap(poly, p).dist / ref.size;
    if (gap < lo || gap > hi) {
      reject('distortion gap');
      continue;
    }
    // It must not pass for the mirror image either (the review names one reason).
    if (cornerGap(poly, mirror).dist / ref.size < lo) {
      reject('distortion near mirror');
      continue;
    }
    return { poly, kind, changed, gap };
  }
  return null;
}

type Mix = { matches: number; mirrors: number };

/** Matches and mirror images: the same range, drawn independently (rest: distortions). */
export function drawMix(rng: Rng, spec: FrsLevelSpec): Mix {
  for (;;) {
    const matches = rng.int(spec.matches[0], spec.matches[1] + 1);
    const mirrors = rng.int(spec.matches[0], spec.matches[1] + 1);
    if (matches + mirrors <= spec.candidates) return { matches, mirrors };
  }
}

/** Signed turn with |θ| in the band. */
function turnInBand(rng: Rng, [lo, hi]: readonly [number, number]): number {
  const m = rng.range(lo, hi);
  return rng.bool() ? m : -m;
}

/** `count` turns in the band, pairwise ≥ SAME_SHAPE_MIN_SEPARATION apart. */
function spreadTurns(rng: Rng, count: number, band: readonly [number, number]): number[] | null {
  for (let attempt = 0; attempt < 30; attempt++) {
    const out: number[] = [];
    for (let t = 0; t < 200 && out.length < count; t++) {
      const a = turnInBand(rng, band);
      if (out.every((b) => angleGap(a, b) >= SAME_SHAPE_MIN_SEPARATION)) out.push(a);
    }
    if (out.length === count) return out;
  }
  return null;
}

function tryBuild(rng: Rng, seed: number, id: string, difficulty: Difficulty, mix: Mix): Puzzle | null {
  const spec = LEVELS[difficulty];
  const ref = buildReference(rng, spec.recipes, spec.mirrorGap, reject);
  if (!ref) return null;
  const p = ref.poly;
  const centre = areaCentroid(p);
  const mirrorPivot = { x: -centre.x, y: centre.y };

  const { matches: a, mirrors: b } = mix;
  const d = spec.candidates - a - b;

  // Distorted outlines; some are shown twice.
  const shapes: Distorted[] = [];
  const uses: number[] = [];
  const slots: number[] = [];
  const firstKind = rng.int(0, spec.distortionKinds.length);
  for (let k = 0; k < d; k++) {
    const reusable = uses.findIndex((u) => u === 1);
    if (reusable >= 0 && rng.bool(spec.pairDistortion)) {
      uses[reusable]!++;
      slots.push(reusable);
      continue;
    }
    // Kinds alternate along the row (random start), so a row mixes them.
    const prefer = spec.distortionKinds[(firstKind + shapes.length) % spec.distortionKinds.length]!;
    const s = buildDistortion(rng, ref, spec, shapes, prefer);
    if (!s) return reject('no distortion');
    shapes.push(s);
    uses.push(1);
    slots.push(shapes.length - 1);
  }

  const matchTurns = spreadTurns(rng, a, spec.turn);
  const mirrorTurns = spreadTurns(rng, b, spec.turn);
  if (!matchTurns || !mirrorTurns) return reject('turns');
  const shapeTurns: number[][] = [];
  for (let s = 0; s < shapes.length; s++) {
    const t = spreadTurns(rng, uses[s]!, spec.turn);
    if (!t) return reject('turns');
    shapeTurns.push(t);
  }

  const mirror = reflectX(p);
  const candidates: Candidate[] = [
    ...matchTurns.map<Candidate>((turn) => ({ kind: 'match', isMatch: true, base: p, turn, pivot: centre, changed: [], shapeId: -1 })),
    ...mirrorTurns.map<Candidate>((turn) => ({ kind: 'mirror', isMatch: false, base: mirror, turn, pivot: mirrorPivot, changed: [], shapeId: -1 })),
    ...slots.map<Candidate>((s) => ({
      kind: shapes[s]!.kind,
      isMatch: false,
      base: shapes[s]!.poly,
      turn: shapeTurns[s]!.pop()!,
      pivot: centre,
      changed: shapes[s]!.changed,
      shapeId: s,
    })),
  ];

  // Proof of every candidate's status (exact, independent of construction).
  for (const c of candidates) {
    const cls = classify(c.base, p);
    const want = c.kind === 'match' ? 'rotation' : c.kind === 'mirror' ? 'mirror' : 'different';
    if (cls !== want) throw new Error(`finding-rotated: candidate ${c.kind} classified as ${cls}`);
  }

  // One scale for the row: the box holds every outline at any turn.
  let reach = maxRadius(p, centre);
  for (const c of candidates) reach = Math.max(reach, maxRadius(c.base, c.pivot));
  const half = reach * 1.1;
  const pxPerUnit = CARD_MIN_PX / (2 * half);

  // Readable at the smallest card.
  const outlines = [p, ...shapes.map((s) => s.poly)];
  if (outlines.some((o) => minEdge(o) * pxPerUnit < MIN_EDGE_PX)) return reject('edge px');
  // Every wrong candidate is visibly wrong at the smallest card.
  if (ref.mirrorGap * ref.size * pxPerUnit < MIN_VISIBLE_PX) return reject('mirror px');
  if (shapes.some((s) => s.gap * ref.size * pxPerUnit < MIN_VISIBLE_PX)) return reject('distortion px');

  return {
    id,
    seed,
    difficulty,
    reference: p,
    centre,
    candidates: rng.shuffle(candidates),
    half,
    shapeKey: canonicalKey(p),
    gaps: { mirror: ref.mirrorGap, distortions: shapes.map((s) => s.gap) },
  };
}

/**
 * Build one item from its own seed. Every gate is a hard reject; each retry
 * uses a derived seeded stream, so a seed always replays the same item.
 */
export function generatePuzzle(difficulty: Difficulty, seed: number, id = `frs-${seed}`): Puzzle {
  // The row's mix is drawn once, before any retry, so rejected attempts can
  // never skew how many matches / mirrors / distortions a row has.
  const mix = drawMix(makeRng(seed), LEVELS[difficulty]);
  for (let attempt = 0; attempt < 400; attempt++) {
    const p = tryBuild(derivedRng(seed, attempt), seed, id, difficulty, mix);
    if (p) return p;
  }
  throw new Error(`finding-rotated: could not build a valid ${difficulty} item (seed ${seed})`);
}

export function signatureOf(p: Puzzle): string {
  return p.shapeKey;
}

const DIFFICULTIES: Difficulty[] = ['easy', 'medium', 'hard', 'expert'];

/** Old saved settings may hold anything: fall back to Medium. */
export function levelOf(settings: Pick<Settings, 'difficulty'>): Difficulty {
  return DIFFICULTIES.includes(settings.difficulty as Difficulty) ? (settings.difficulty as Difficulty) : 'medium';
}

/** A session of `count` rows; each row has its own seed (drawn from the session seed). */
export function generateSession(settings: Settings, seed: number): Puzzle[] {
  const rng = makeRng(seed);
  const difficulty = levelOf(settings);
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => generatePuzzle(difficulty, rng.int(1, 0x7fffffff), `frs-${i++}`),
    signatureOf,
  );
}

/** Where a candidate's outline is drawn: turned about its pivot, pivot at the origin. */
export function drawnOutline(c: Pick<Candidate, 'base' | 'pivot' | 'turn'>): Pt[] {
  const r = (c.turn * Math.PI) / 180;
  const cs = Math.cos(r);
  const sn = Math.sin(r);
  return c.base.map((v) => {
    const x = v.x - c.pivot.x;
    const y = v.y - c.pivot.y;
    return { x: x * cs - y * sn, y: x * sn + y * cs };
  });
}
