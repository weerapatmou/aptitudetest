// Rotation Test generator: 2D mental rotation, rotation vs mirror.
//
// One item = a reference figure R (a chiral, asymmetric polyomino with 1–3
// landmarks) and four options A–D, each drawn turned by its own angle:
//   - the answer: R itself;
//   - MR: R's mirror image (every level);
//   - variants V: R with one landmark or one corner cell moved (bold on
//     Easy/Normal, 1–2 cells on Hard/Expert), shown plain or mirrored.
// Easy:   R, MR, V1, V2        (1 mirror)
// Normal: R, MR, V, M(V)       (2 mirrors; a balanced 2×2: answer/mirror × same/changed)
// Hard:   R, MR, V, M(V)       (2 mirrors, near-identical V)
// Expert: R, MR, M(V1), M(V2)  (3 mirrors, near-identical V1, V2)
// Checked here (exactly, on the lattice) and again in the tests: exactly one
// option is R turned; no two options are the same figure turned; every
// distractor differs visibly from R under its best turn; all options share
// area, outline vertex count, perimeter, bounding box and landmarks; every
// option's apparent turn (the angle at which the reference's outline best
// fits it, with no second reading nearly as good) is in the level's band, no
// option is drawn square-on, and the answer's rank among the four turns is
// random.

import { defaultRng, makeRng, type Rng } from './rng';
import { generateDistinctSession } from '@/shared/coverage';
import { GATE, LEVELS, type LevelSpec } from '../difficulty';
import { LEVEL_IDS, type Level, type Option, type OptionKind, type Puzzle, type Settings } from '../model';
import { cellMoves, markMoves, sampleFigure, type Variant } from './figure';
import {
  bestFit,
  drawRadius,
  isRotationOf,
  mirrorShape,
  rotationDiff,
  rotationKey,
  wrapDeg,
  type Change,
  type MarkKind,
  type Shape,
} from './poly';

const MAX_ATTEMPTS = 400;

export const MARK_NAME: Record<MarkKind, string> = {
  dot: 'จุดทึบ',
  ring: 'วงกลมกลวง',
  square: 'สี่เหลี่ยมทึบ',
};

/** "72° ทวนเข็มนาฬิกา" (CCW positive). */
export function formatTurn(deg: number): string {
  const a = Math.round(Math.abs(deg));
  if (a === 0 || a === 180) return `${a}°`;
  return `${a}° ${deg > 0 ? 'ทวนเข็มนาฬิกา' : 'ตามเข็มนาฬิกา'}`;
}

const movedBy = (c: Change) => Math.max(Math.abs(c.from[0] - c.to[0]), Math.abs(c.from[1] - c.to[1]));

/** What a variant changed, as a clause: "<thing> <moved> (<where>)". */
function changeText(c: Change, also: boolean): string {
  const too = also ? 'ด้วย' : '';
  return c.type === 'mark'
    ? `${MARK_NAME[c.kind]}อยู่ผิดช่อง${too} (ห่างจากที่ถูก ${movedBy(c)} ช่อง)`
    : `มีช่องหนึ่งย้ายที่${too} (สีส้ม — กรอบประคือที่ที่ถูก)`;
}

export function explanationFor(kind: OptionKind, turn: number, change: Change | null): string {
  switch (kind) {
    case 'correct':
      return `รูปเดิม แค่หมุน ${formatTurn(turn)}`;
    case 'mirror':
      return 'ภาพกระจกของต้นแบบ — ต้องพลิกข้ามเส้นประจึงจะทับได้ หมุนอย่างเดียวไม่มีทางทับ';
    case 'variant':
      return `หมุนแล้วเกือบทับ แต่${changeText(change!, false)}`;
    case 'mirror-variant':
      return `ภาพกระจก และ${changeText(change!, true)}`;
  }
}

type Planned = { kind: OptionKind; base: Shape; mirrored: boolean; change: Change | null; baseTurn: number };

const effective = (p: Planned) => (p.mirrored ? mirrorShape(p.base) : p.base);

/** Base turn of a shape drawn un-turned (plain or mirrored), or null if its reading is ambiguous. Memoised per item. */
type ClearTurn = (base: Shape, mirrored: boolean) => number | null;

function clearTurnFor(R: Shape): ClearTurn {
  const memo = new Map<string, number | null>();
  return (base, mirrored) => {
    const k = `${mirrored ? 'M' : 'P'}|${base.cells.map((c) => c.join(',')).join(';')}`;
    if (!memo.has(k)) memo.set(k, baseTurn(R, { kind: 'variant', base, mirrored }));
    return memo.get(k)!;
  };
}

/** The three distractors for the level (see the file header), or null. */
function planDistractors(R: Shape, spec: LevelSpec, clear: ClearTurn, rng: Rng): Planned[] | null {
  const mrTurn = clear(R, true);
  if (mrTurn === null) return null;
  const keyR = rotationKey(R);
  const keyMR = rotationKey(mirrorShape(R));
  const used = new Set([keyR, keyMR]);
  const fresh = (v: Variant) => {
    const k = rotationKey(v.shape);
    const km = rotationKey(mirrorShape(v.shape));
    return !used.has(k) && !used.has(km) && k !== km;
  };
  const take = (v: Variant) => {
    used.add(rotationKey(v.shape));
    used.add(rotationKey(mirrorShape(v.shape)));
  };
  // Alternate the change type (landmark / corner) between variants, when both exist.
  const pools: Record<'cell' | 'mark', Variant[]> = {
    cell: rng.shuffle(cellMoves(R, spec)),
    mark: rng.shuffle(markMoves(R, spec)),
  };
  let nextType: 'cell' | 'mark' = rng.bool() ? 'cell' : 'mark';
  /** A fresh variant whose drawing reads clearly in every orientation it will be shown in. */
  const pickVariant = (shownAs: boolean[]): Variant | null => {
    const order: ('cell' | 'mark')[] = [nextType, nextType === 'cell' ? 'mark' : 'cell'];
    for (const t of order) {
      const v = pools[t].find((x) => fresh(x) && shownAs.every((m) => clear(x.shape, m) !== null));
      if (v) {
        nextType = t === 'cell' ? 'mark' : 'cell';
        take(v);
        return v;
      }
    }
    return null;
  };

  const slots = spec.slots;
  const paired = slots.includes('variant') && slots.includes('mirror-variant');
  const out: Planned[] = [];
  let shared: Variant | null = null;
  for (const slot of slots) {
    if (slot === 'mirror') {
      out.push({ kind: 'mirror', base: R, mirrored: true, change: null, baseTurn: mrTurn });
      continue;
    }
    const mirrored = slot === 'mirror-variant';
    const v = paired ? (shared ??= pickVariant([false, true])) : pickVariant([mirrored]);
    if (!v) return null;
    out.push({ kind: slot, base: v.shape, mirrored, change: v.change, baseTurn: clear(v.shape, mirrored)! });
  }
  return out;
}

/** Distance (degrees) from `a` to the nearest multiple of 90°. */
export const tiltOf = (a: number) => {
  const m = ((a % 90) + 90) % 90;
  return Math.min(m, 90 - m);
};

/**
 * Four signed apparent turns (index 0 = the answer), i.i.d. from the band
 * and then kept only if pairwise apart. Each option is drawn turned by
 * (turn − its base turn); every candidate turn must keep EVERY option's
 * drawing at least GATE.minTiltDeg off square-on, whichever option it ends
 * up on. So the four turns are exchangeable and the answer is the least (or
 * most) turned of the four only by chance.
 */
function sampleTurns(spec: LevelSpec, bases: readonly number[], rng: Rng): number[] | null {
  const [lo, hi] = spec.angle;
  const fits = (t: number) => bases.every((b) => tiltOf(t - b) >= GATE.minTiltDeg);
  for (let t = 0; t < 200; t++) {
    const out: number[] = [];
    for (let i = 0; i < 4; i++) {
      let turn = NaN;
      for (let k = 0; k < 80; k++) {
        const mag = rng.range(lo, hi);
        const cand = rng.bool() ? mag : -mag;
        if (fits(cand)) {
          turn = cand;
          break;
        }
      }
      if (Number.isNaN(turn)) return null;
      out.push(turn);
    }
    let ok = true;
    for (let i = 0; i < 4 && ok; i++)
      for (let j = i + 1; j < 4 && ok; j++) if (Math.abs(wrapDeg(out[i]! - out[j]!)) < spec.minSeparation) ok = false;
    if (ok) return out;
  }
  return null;
}

/**
 * How far an option drawn un-turned looks turned from R (the eye's best
 * match), or null when that reading is ambiguous: another fit ≥ 30° away is
 * nearly as good, so the option could look turned by either angle (typical
 * of a mirror image of a nearly symmetric outline). Drawing the option
 * turned by φ adds φ, so φ = target − baseTurn.
 */
export function baseTurn(R: Shape, p: { kind: OptionKind; base: Shape; mirrored: boolean }): number | null {
  if (p.kind === 'correct') return 0;
  const fit = bestFit(R, p.base, 0, p.mirrored);
  return fitIsClear(fit) ? fit.turn : null;
}

/** The best fit beats every clearly different reading by a visible margin. */
export function fitIsClear(fit: { cost: number; runnerUp: number }): boolean {
  return fit.runnerUp >= fit.cost + Math.max(GATE.fitClarityAbs, GATE.fitClarityRel * fit.cost);
}

/** Derived per-attempt rng, so a seed always replays the same item. */
const attemptRng = (seed: number, attempt: number) => makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);

/** Checks every option set must pass (also asserted in the tests). */
export function optionSetFair(R: Shape, effs: readonly Shape[]): boolean {
  if (effs.filter((s) => isRotationOf(R, s)).length !== 1) return false;
  const keys = new Set(effs.map(rotationKey));
  if (keys.size !== effs.length) return false;
  return effs.every((s, i) => {
    if (i === 0) return true;
    const d = rotationDiff(R, s);
    return d >= 1;
  });
}

/** One fair item for `level`, reproducible from `seed`. Throws rather than emit an unfair item. */
export function generatePuzzle(level: Level, seed: number, id = `rot-${seed}`): Puzzle {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = attemptRng(seed, attempt);
    const R = sampleFigure(spec, rng);
    if (!R) continue;
    const plan = planDistractors(R, spec, clearTurnFor(R), rng);
    if (!plan) continue;
    const all: Planned[] = [{ kind: 'correct', base: R, mirrored: false, change: null, baseTurn: 0 }, ...plan];
    const effs = all.map(effective);
    if (!optionSetFair(R, effs)) continue;
    // Mirror-family options must look clearly unlike R under every turn.
    if (all.some((p, i) => p.mirrored && rotationDiff(R, effs[i]!) < spec.mirrorMargin)) continue;

    const bases = all.map((p) => p.baseTurn);
    const turns = sampleTurns(spec, bases, rng);
    if (!turns) continue;
    const options: Option[] = all.map((p, i) => {
      const turn = turns[i]!;
      const rotation = wrapDeg(turn - bases[i]!);
      return {
        kind: p.kind,
        base: p.base,
        display: { rotation, mirrored: p.mirrored },
        isCorrect: p.kind === 'correct',
        turn,
        axis: p.mirrored ? mirrorAxis(turn, rotation) : null,
        change: p.change,
        explanation: explanationFor(p.kind, turn, p.change),
      };
    });

    // Answer slot uniform over A–D, from its own stream (independent of every
    // draw that decided whether this attempt succeeded); distractors in random order.
    const order = attemptRng(Math.imul(seed, 0x85ebca6b) ^ 0x5bd1e995, attempt);
    const slot = order.int(0, 4);
    const ordered = order.shuffle(options.slice(1));
    ordered.splice(slot, 0, options[0]!);

    const extent = Math.max(...all.map((p) => drawRadius(p.base.cells))) + GATE.pad;
    return { id, seed, level, reference: R, options: ordered, correctIndex: slot, extent, shapeKey: rotationKey(R) };
  }
  throw new Error(`rotation: no fair ${level} item for seed ${seed}`);
}

/**
 * Axis (degrees, drawn frame) of the flip that turns a mirror-family option
 * drawn as Rot(rotation)·S into its base shape turned by `turn`:
 * F = Rot(turn)·S·Rot(−rotation) = Rot(turn + rotation)·S, a reflection in
 * the line at 90° + (turn + rotation)/2.
 */
export function mirrorAxis(turn: number, rotation: number): number {
  const a = 90 + (turn + rotation) / 2;
  return ((a % 180) + 180) % 180;
}

/** What a solver could remember about an item: the figure (mirror images differ). */
export function signatureOf(p: Puzzle): string {
  return `${p.level}:${p.shapeKey}`;
}

/** A reproducible session for the settings (same seed → same items). */
export function generateSession(settings: Pick<Settings, 'count' | 'difficulty'>, seed?: number): Puzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const level = settings.difficulty === 'mixed' ? rng.pick(LEVEL_IDS) : settings.difficulty;
      const itemSeed = rng.int(1, 0x7fffffff);
      return generatePuzzle(level, itemSeed, `rot-${i++}`);
    },
    signatureOf,
  );
}
