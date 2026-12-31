// Cube Assembly in the reference format: a 3×3×3 cube, one colour all over, so
// only the shapes count.
//  - 2-Part: the cube cut into 2 pieces; the big piece (the incomplete cube) is
//    shown, find the missing piece.
//  - 3-Part: the cube cut into 3 pieces; 2 are shown, find the third.
// 10 items, 4 options, exactly one completes the cube (brute force over the 24
// rotations × translations of every piece). Wrong options have the same number
// of cubes as the answer, so counting never gives it away.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import {
  ALL_CELLS,
  DIRS,
  ROTS_OF,
  add,
  bboxDims,
  canonicalKey,
  cellKey,
  inCube,
  isAchiral,
  isBar,
  isConnected,
  isFlat,
  mirrorPiece,
  normalizePiece,
  type Cell,
  type Piece,
  type PoseClass,
} from '@/mock-cube-assembly/poly';
import { placements } from '@/mock-cube-assembly/verify';
import { poseVisibility } from '@/mock-cube-assembly/generate';
import { VIEWS } from '@/mock-cube-assembly/render';

export type AsmMode = '2part' | '3part';
export type AsmLevel = 'easy' | 'medium' | 'hard';

export const ITEM_COUNT = 10;
export const OPTION_COUNT = 4;

/** Every cube is drawn in the same mid grey (tone 1); shading alone shows the faces. */
const TONE = 1 as const;

type Distractor = 'moved' | 'near' | 'moved2' | 'mirror';

type LevelSpec = {
  /** Cubes in the piece to find. */
  answer: [number, number];
  /** Kinds of wrong option, tried in order (falls back to 'moved'). */
  wrong: Distractor[];
  /** How the pieces may be turned in the drawings. */
  poses: PoseClass[];
};

export const LEVELS: Record<AsmLevel, LevelSpec> = {
  easy: { answer: [5, 7], wrong: ['moved2', 'moved2', 'moved2'], poses: ['upright'] },
  medium: { answer: [7, 9], wrong: ['mirror', 'moved', 'moved2'], poses: ['upright', 'tilt1'] },
  hard: { answer: [9, 11], wrong: ['mirror', 'near', 'near'], poses: ['upright', 'tilt1', 'tilt2'] },
};

export type Pose = { rot: number; view: number };
export type Shown = { piece: Piece; pose: Pose };
export type AsmItem = {
  mode: AsmMode;
  level: AsmLevel;
  /** Pieces shown in the question (1 in 2-Part, 2 in 3-Part), cube-frame cells. */
  given: Shown[];
  /** The four options (normalised pieces) and how each is drawn. */
  options: Shown[];
  correct: number;
};

export const mono = (cells: readonly Cell[]): Piece => cells.map((p) => ({ p: [...p] as Cell, c: TONE }));
const cellsOf = (p: Piece) => p.map((b) => b.p);

/** The rules every option piece meets: connected, solid (not flat, not a bar), fits 3×3×3. */
export function optionOk(piece: Piece): boolean {
  const cells = cellsOf(piece);
  if (new Set(cells.map(cellKey)).size !== cells.length) return false;
  if (!isConnected(cells) || isFlat(cells) || isBar(cells)) return false;
  return bboxDims(piece).every((d) => d <= 3);
}

// ---- Partition ------------------------------------------------------------------

/** Grow k face-connected regions with the given sizes (sum 27), or null when one gets walled in. */
function grow(rng: Rng, sizes: readonly number[]): Cell[][] | null {
  const k = sizes.length;
  const owner = new Map<string, number>();
  const parts = rng
    .shuffle(ALL_CELLS.slice())
    .slice(0, k)
    .map((s, i) => {
      owner.set(cellKey(s), i);
      return [s] as Cell[];
    });
  for (let step = k; step < 27; step++) {
    const short = parts.map((_, i) => i).filter((i) => parts[i]!.length < sizes[i]!);
    const lag = (i: number) => sizes[i]! - parts[i]!.length;
    const maxLag = Math.max(...short.map(lag));
    const i = rng.pick(short.filter((j) => lag(j) === maxLag));
    const frontier = new Map<string, Cell>();
    for (const c of parts[i]!)
      for (const d of DIRS) {
        const n = add(c, d);
        if (inCube(n) && !owner.has(cellKey(n))) frontier.set(cellKey(n), n);
      }
    if (!frontier.size) return null;
    const cell = rng.pick([...frontier.values()]);
    owner.set(cellKey(cell), i);
    parts[i]!.push(cell);
  }
  return parts;
}

function sizesFor(rng: Rng, mode: AsmMode, spec: LevelSpec): number[] {
  const a = rng.int(spec.answer[0], spec.answer[1] + 1);
  if (mode === '2part') return [27 - a, a];
  const rest = 27 - a;
  const b = rng.int(Math.floor(rest / 2) - 1, Math.ceil(rest / 2) + 2);
  return [b, rest - b, a];
}

// ---- Fitting --------------------------------------------------------------------

const FULL = (1 << 27) - 1;

/** Cell sets (bit masks) the shown pieces leave empty, over every way of placing them. */
export function holes(given: readonly Piece[]): Set<number> {
  let masks = [0];
  for (const g of given) {
    const pl = [...new Set(placements(g, false).map((p) => p.mask))];
    const next = new Set<number>();
    for (const m of masks) for (const p of pl) if (!(m & p)) next.add(m | p);
    masks = [...next];
  }
  return new Set(masks.map((m) => FULL & ~m));
}

export const fits = (hole: Set<number>, option: Piece) => placements(option, false).some((p) => hole.has(p.mask));

// ---- Wrong options --------------------------------------------------------------

/** Move one cube of the piece to another free cell next to it (near: next to where it was). */
function moveOne(rng: Rng, piece: Piece, near: boolean): Piece | null {
  const cells = cellsOf(normalizePiece(piece));
  for (const i of rng.shuffle(cells.map((_, j) => j))) {
    const rest = cells.filter((_, j) => j !== i);
    if (!isConnected(rest)) continue;
    const taken = new Set(cells.map(cellKey));
    const cands: Cell[] = [];
    for (const r of rest)
      for (const d of DIRS) {
        const n = add(r, d);
        if (taken.has(cellKey(n))) continue;
        if (near && Math.abs(n[0] - cells[i]![0]) + Math.abs(n[1] - cells[i]![1]) + Math.abs(n[2] - cells[i]![2]) !== 1) continue;
        cands.push(n);
      }
    for (const n of rng.shuffle(cands)) {
      const p = mono([...rest, n]);
      if (optionOk(p)) return normalizePiece(p);
    }
  }
  return null;
}

function makeWrong(rng: Rng, kind: Distractor, answer: Piece): Piece | null {
  if (kind === 'mirror') return isAchiral(answer) ? null : mirrorPiece(answer);
  if (kind === 'moved2') {
    const once = moveOne(rng, answer, false);
    return once && moveOne(rng, once, false);
  }
  return moveOne(rng, answer, kind === 'near');
}

// ---- Poses ----------------------------------------------------------------------

function pickPose(rng: Rng, piece: Piece, classes: readonly PoseClass[], tries = 4): Pose {
  const rots = rng.shuffle(classes.flatMap((c) => ROTS_OF(c)));
  let best: (Pose & { vis: number }) | null = null;
  for (const rot of rots.slice(0, tries)) {
    const view = rng.int(0, VIEWS.length);
    const vis = poseVisibility(piece, rot, view);
    if (!best || vis > best.vis) best = { rot, view, vis };
  }
  return { rot: best!.rot, view: best!.view };
}

// ---- Items ----------------------------------------------------------------------

function tryItem(rng: Rng, mode: AsmMode, level: AsmLevel, slot: number): AsmItem | null {
  const spec = LEVELS[level];
  const parts = grow(rng, sizesFor(rng, mode, spec));
  if (!parts || !parts.every(isConnected)) return null;
  const answer = mono(parts[parts.length - 1]!);
  if (!optionOk(answer)) return null;
  const given = parts.slice(0, -1).map(mono);
  if (mode === '3part' && !given.every(optionOk)) return null;

  const hole = holes(given);
  const keys = new Set([canonicalKey(answer)]);
  const wrong: Piece[] = [];
  const kinds = [...spec.wrong, 'moved', 'moved', 'moved', 'moved2', 'moved2'] as Distractor[];
  for (const kind of kinds) {
    if (wrong.length === OPTION_COUNT - 1) break;
    for (let t = 0; t < 6; t++) {
      const w = makeWrong(rng, kind, answer);
      if (!w || keys.has(canonicalKey(w)) || fits(hole, w)) continue;
      keys.add(canonicalKey(w));
      wrong.push(w);
      break;
    }
  }
  if (wrong.length < OPTION_COUNT - 1) return null;

  const pieces = [...wrong];
  pieces.splice(slot, 0, normalizePiece(answer));
  // The incomplete cube in 2-Part stays upright so it reads as a cube with a gap.
  const givenPoses: PoseClass[] = mode === '2part' ? ['upright'] : spec.poses;
  return {
    mode,
    level,
    given: given.map((piece) => ({ piece, pose: pickPose(rng, piece, givenPoses) })),
    options: pieces.map((piece) => ({ piece, pose: pickPose(rng, piece, spec.poses) })),
    correct: slot,
  };
}

/** Answer slots for n items: each letter about as often as the others. */
function answerSlots(rng: Rng, n: number): number[] {
  const base = Array.from({ length: n }, (_, i) => i % OPTION_COUNT);
  return rng.shuffle(base);
}

export function generateSheet(seed: number, mode: AsmMode, level: AsmLevel, count = ITEM_COUNT): AsmItem[] {
  const rng = makeRng(seed);
  return answerSlots(rng, count).map((slot) => {
    for (;;) {
      const it = tryItem(rng, mode, level, slot);
      if (it) return it;
    }
  });
}
