import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import type { Brick, Difficulty, Puzzle, Settings } from '../types';
import {
  allFullySupported,
  buildOccupancy,
  computeTouching,
  contactsOf,
  faceNormal,
  isConnected,
  layerCount,
  type FaceDir,
} from './geometry';
import { CAMERA_PRESETS, cameraBasis, dot, type Basis } from './projection';
import {
  CELL_SEEN,
  LETTER_ROOM,
  brickViews,
  findLookalike,
  floorOf,
  labelSpots,
  passesVisibility,
  sceneRect,
  type BrickView,
} from './fairness';
import { LEVEL_SPEC, MAX_ANSWER, type LevelSpec } from './difficulty';
import { buildPile } from './pile';

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

/** Enough for every level over deep seed sweeps; a miss throws (no silent fallback). */
const MAX_ATTEMPTS = 4000;

/** Is this contact face turned away from the camera (bottom or a back side)? */
export function isHiddenFace(face: FaceDir, basis: Basis): boolean {
  return dot(faceNormal(face), basis.v) < 0;
}

/** Does the brick touch some brick through a face the camera cannot see? */
export function hasHiddenContact(b: Brick, bricks: ReadonlyArray<Brick>, basis: Basis): boolean {
  const occ = buildOccupancy(bricks);
  return contactsOf(b, occ).some((c) => isHiddenFace(c.face, basis));
}

/** A tread: at least half of some top unit face of the layer is in view. */
export const TREAD_MIN = 0.5;

/**
 * The pile steps: all but at most one of the layers below the top show a
 * tread (part of the layer's top left uncovered and in view).
 */
export function hasSteps(bricks: ReadonlyArray<Brick>, views: Map<number, BrickView>): boolean {
  const layers = layerCount(bricks);
  let treads = 0;
  for (let z = 0; z < layers - 1; z++) {
    const tread = bricks.some((b) => {
      if (b.origin.z !== z) return false;
      const v = views.get(b.id)!;
      return [0, 1, 2].some((ci) => (v.faces.get(`${ci}:+z`) ?? 0) >= TREAD_MIN);
    });
    if (tread) treads++;
  }
  return treads >= layers - 2;
}

/** A target shows at least this many of its 3 cells, so which way it runs is seen, not inferred. */
export const TARGET_MIN_CELLS = 2;

export function targetCellsSeen(v: BrickView): number {
  return v.cells.filter((c) => c >= CELL_SEEN).length;
}

/**
 * Choose the targets: room for a letter, two of its three cells in view, an answer the pad can take, answers
 * spread out (at least `minDistinctAnswers` different values), and enough of
 * them touching a brick through a face you cannot see.
 */
function pickTargets(
  bricks: Brick[],
  spec: LevelSpec,
  basis: Basis,
  views: Map<number, BrickView>,
  rng: Rng,
): Brick[] | null {
  const eligible = bricks.filter(
    (b) =>
      b.labelRoom >= LETTER_ROOM &&
      b.touching.length >= 1 &&
      b.touching.length <= MAX_ANSWER &&
      targetCellsSeen(views.get(b.id)!) >= TARGET_MIN_CELLS,
  );
  if (eligible.length < spec.targets) return null;
  const hidden = new Set(eligible.filter((b) => hasHiddenContact(b, bricks, basis)).map((b) => b.id));
  let best: { pick: Brick[]; distinct: number } | null = null;
  for (let tries = 0; tries < 40; tries++) {
    const pick = rng.shuffle(eligible).slice(0, spec.targets);
    const distinct = new Set(pick.map((b) => b.touching.length)).size;
    if (distinct < spec.minDistinctAnswers) continue;
    if (pick.filter((b) => hidden.has(b.id)).length < spec.hiddenContactTargets) continue;
    if (!best || distinct > best.distinct) best = { pick, distinct };
    if (distinct === spec.targets) break;
  }
  return best?.pick ?? null;
}

/** Name bricks in reading order of their labels: targets A, B, C…; the rest 1, 2, 3… */
function assignLabels(bricks: Brick[]): void {
  const order = bricks.slice().sort((a, b) => a.labelAt.y - b.labelAt.y || a.labelAt.x - b.labelAt.x);
  let letter = 0;
  let num = 0;
  for (const b of order) b.label = b.target ? String.fromCharCode(65 + letter++) : String(++num);
}

function tryGenerate(difficulty: Difficulty, rng: Rng, id: string): Puzzle | null {
  const spec = LEVEL_SPEC[difficulty];
  const camera = rng.pick(CAMERA_PRESETS);
  const basis = cameraBasis(camera);
  const hl = Math.hypot(basis.v.x, basis.v.y);
  const back = { x: -basis.v.x / hl, y: -basis.v.y / hl };

  const bricks = buildPile(spec, rng, back);
  if (!bricks) return null;
  const layers = layerCount(bricks);
  if (layers < spec.layers[0] || layers > spec.layers[1]) return null;
  if (!allFullySupported(bricks) || !isConnected(bricks)) return null;

  const views = brickViews(bricks, basis);
  if (!passesVisibility(views)) return null;
  if (spec.steps && !hasSteps(bricks, views)) return null;

  computeTouching(bricks);
  const spots = labelSpots(bricks, basis);
  for (const b of bricks) {
    const s = spots.get(b.id);
    if (!s) return null;
    b.labelAt = s.at;
    b.labelRoom = s.room;
  }

  const targets = pickTargets(bricks, spec, basis, views, rng);
  if (!targets) return null;

  // The expensive gate last: no single-brick move redraws the same picture.
  if (findLookalike(bricks, basis)) return null;

  for (const t of targets) t.target = true;
  assignLabels(bricks);

  const floor = floorOf(bricks);
  const r = sceneRect(bricks, basis, floor, 0.3);
  const viewBox = `${r.minX.toFixed(3)} ${r.minY.toFixed(3)} ${(r.maxX - r.minX).toFixed(3)} ${(r.maxY - r.minY).toFixed(3)}`;
  return { id, bricks, difficulty, camera, layers, floor, viewBox };
}

/**
 * Generate one puzzle. Rejected layouts are retried with an RNG derived from
 * the caller's (so a seed always replays the same item); never a silent fallback.
 */
export function generatePuzzle(difficulty: Difficulty, rng: Rng, id: string): Puzzle {
  const base = rng.int(0, 0x7fffffff);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const p = tryGenerate(difficulty, makeRng((base ^ Math.imul(attempt, 0x9e3779b1)) >>> 0), id);
    if (p) return p;
  }
  throw new Error(`block-touching: no ${difficulty} pile found in ${MAX_ATTEMPTS} attempts`);
}

/** The bricks the solver is asked about, in label order. */
export function targetsOf(puzzle: Puzzle): Brick[] {
  return puzzle.bricks.filter((b) => b.target).sort((a, b) => a.label.localeCompare(b.label));
}

/** The answer for one brick: how many bricks it touches. */
export const answerOf = (b: Brick): number => b.touching.length;

/**
 * What a solver would recognise again: brick and layer counts, the multiset of
 * contact counts, and the targets' answers. Used to keep a session free of
 * repeats and to steer fresh sessions away from recent ones.
 */
export function signatureOf(puzzle: Puzzle): string {
  const degrees = puzzle.bricks
    .map(answerOf)
    .sort((a, b) => a - b)
    .join(',');
  const asked = targetsOf(puzzle).map(answerOf).join(',');
  return `${puzzle.difficulty}:${puzzle.bricks.length}:${puzzle.layers}:${degrees}:${asked}`;
}

/** Generate a full sheet. Deterministic for a given `seed`. */
export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = makeRng(seed);
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const difficulty = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
      return generatePuzzle(difficulty, rng, `bt-${i++}`);
    },
    signatureOf,
  );
}

/** Retries per slot for a signature not yet in the session (as generateDistinctSession). */
const DISTINCT_RETRIES = 8;

/**
 * The same session as `generateSession`, one puzzle at a time, so the UI can
 * build a long sheet without freezing (it yields between items).
 */
export function* sessionItems(settings: Settings, seed: number): Generator<Puzzle> {
  const rng = makeRng(seed);
  let i = 0;
  const makeOne = () => {
    const difficulty = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
    return generatePuzzle(difficulty, rng, `bt-${i++}`);
  };
  const seen = new Set<string>();
  for (let n = 0; n < settings.count; n++) {
    let p = makeOne();
    let sig = signatureOf(p);
    for (let r = 0; r < DISTINCT_RETRIES && seen.has(sig); r++) {
      p = makeOne();
      sig = signatureOf(p);
    }
    seen.add(sig);
    yield p;
  }
}

/** Exam-mode time limit (practice estimate): seconds per target, summed. */
export function examSeconds(puzzles: ReadonlyArray<Puzzle>): number {
  return puzzles.reduce((s, p) => s + targetsOf(p).length * LEVEL_SPEC[p.difficulty].examSecPerTarget, 0);
}
