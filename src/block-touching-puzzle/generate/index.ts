import { makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import type { Block, Difficulty, Puzzle, Settings, Vec3 } from '../types';
import { buildOccupancy, computeAllTouching, contactsOf, growCluster, isHiddenFace } from './geometry';
import { computeViewBox } from './projection';
import { isReadable } from './fairness';
import { blockTiles, blockViews, labelAnchor } from './tiles';
import { TIER_SPEC, type TierSpec } from './difficulty';

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

/** Enough for every tier (the invariant tests sweep many seeds); never hit in practice. */
const MAX_ATTEMPTS = 3000;

function extent(blocks: Block[]): Vec3 {
  const e = { x: 0, y: 0, z: 0 };
  for (const b of blocks) {
    e.x = Math.max(e.x, b.origin.x + b.size.x);
    e.y = Math.max(e.y, b.origin.y + b.size.y);
    e.z = Math.max(e.z, b.origin.z + b.size.z);
  }
  return e;
}

/**
 * Pick the target blocks: their answers must not all be equal, at least one
 * must touch a block on a face you cannot see (back or bottom), and on a
 * two-layer easy figure at least one must have a top/bottom contact.
 */
function pickTargets(blocks: Block[], spec: TierSpec, rng: Rng): Block[] | null {
  if (blocks.length < spec.targets) return null;
  const occ = buildOccupancy(blocks);
  const contacts = new Map(blocks.map((b) => [b.id, contactsOf(b, occ)]));
  for (let tries = 0; tries < 24; tries++) {
    const pick = rng.shuffle(blocks.slice()).slice(0, spec.targets);
    const answers = new Set(pick.map((b) => b.touchingFaces));
    if (answers.size < 2) continue;
    const hidden = pick.filter((b) => contacts.get(b.id)!.some((c) => isHiddenFace(c.face)));
    if (hidden.length < spec.hiddenContactTargets) continue;
    const vertical = pick.some((b) => contacts.get(b.id)!.some((c) => c.face.axis === 'z'));
    if (spec.layers[0] >= 2 && !vertical) continue;
    if (Math.max(...pick.map((b) => b.touchingFaces)) < spec.minTopAnswer) continue;
    return pick;
  }
  return null;
}

/** Name blocks in screen reading order: targets A, B, C…; the rest 1, 2, 3… */
function assignLabels(blocks: Block[]): void {
  const order = blocks
    .slice()
    .sort((a, b) => a.labelAt.y - b.labelAt.y || a.labelAt.x - b.labelAt.x);
  let letter = 0;
  let num = 0;
  for (const b of order) {
    b.label = b.target ? String.fromCharCode(65 + letter++) : String(++num);
  }
}

function tryGenerate(difficulty: Difficulty, rng: Rng, id: string): Puzzle | null {
  const spec = TIER_SPEC[difficulty];
  const k = rng.int(spec.blocks[0], spec.blocks[1] + 1);
  const L = rng.int(spec.length[0], spec.length[1] + 1);
  const maxZ = rng.int(spec.layers[0], spec.layers[1] + 1);
  const blocks = growCluster(rng, { x: L, y: 1, z: 1 }, k, maxZ, spec.box);
  if (!blocks || blocks.length !== k) return null;

  const ext = extent(blocks);
  if (ext.x > spec.box.x || ext.y > spec.box.y || ext.z > spec.box.z) return null;
  if (ext.z < spec.layers[0]) return null;

  computeAllTouching(blocks);
  const tiles = blockTiles(blocks);
  if (!isReadable(blocks, tiles)) return null;

  const views = blockViews(blocks, tiles);
  for (const b of blocks) b.labelAt = labelAnchor(b, views.get(b.id)!, tiles)!.at;

  const targets = pickTargets(blocks, spec, rng);
  if (!targets) return null;
  for (const t of targets) t.target = true;
  assignLabels(blocks);

  return { id, blocks, difficulty, viewBox: computeViewBox(blocks) };
}

/**
 * Generate one puzzle. Failed layouts are retried with an RNG derived from the
 * caller's (so a seed always replays the same item); never a silent fallback.
 */
export function generatePuzzle(difficulty: Difficulty, rng: Rng, id: string): Puzzle {
  const base = rng.int(0, 0x7fffffff);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const p = tryGenerate(difficulty, makeRng((base ^ Math.imul(attempt, 0x9e3779b1)) >>> 0), id);
    if (p) return p;
  }
  throw new Error(`block-touching: no ${difficulty} layout found in ${MAX_ATTEMPTS} attempts`);
}

/** The blocks the solver is asked about, in label order. */
export function targetsOf(puzzle: Puzzle): Block[] {
  return puzzle.blocks.filter((b) => b.target).sort((a, b) => a.label.localeCompare(b.label));
}

/**
 * The structural essence a solver memorizes: the cluster's block count plus the
 * sorted multiset of block sizes and of touching-face counts, and the targets'
 * answers. The exact grid placement and labels are excluded (they don't change
 * the perceived shape). Used to keep a session free of repeated clusters and to
 * steer fresh sessions away from recent ones.
 */
export function signatureOf(puzzle: Puzzle): string {
  const count = puzzle.blocks.length;
  const sizes = puzzle.blocks
    .map((b) => `${b.size.x}x${b.size.y}x${b.size.z}`)
    .sort()
    .join(',');
  const faces = puzzle.blocks
    .map((b) => b.touchingFaces)
    .sort((a, b) => a - b)
    .join(',');
  const asked = targetsOf(puzzle)
    .map((b) => b.touchingFaces)
    .sort((a, b) => a - b)
    .join(',');
  return `${count}:${sizes}:${faces}:${asked}`;
}

/** Generate a full sheet of puzzles. Deterministic for a given `seed`. */
export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = makeRng(seed);
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const difficulty =
        settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
      return generatePuzzle(difficulty, rng, `bt-${i++}`);
    },
    signatureOf,
  );
}
