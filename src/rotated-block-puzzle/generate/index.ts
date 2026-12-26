// Rotated Blocks generator: Shepard–Metzler arm figures, 4 options.
//
// One item = a reference figure F in a random gated pose, and four options,
// each shown turned from the reference pose by its own angle from the level's
// band about a level axis:
//   - the answer: F itself;
//   - M: F's mirror image (drawn as F reflected in a plane that contains the
//     turn axis, then turned — so on a turn about the vertical the mirror keeps
//     every arm's height and only mental rotation tells it from the answer);
//   - two structural distractors with the same cube count and arm lengths.
//     Easy/Normal: X = a variant of F, Y = a variant of M, so the answer and
//     the mirror look equally "central" among the options. Hard: X and its
//     mirror image, i.e. two mirror pairs.
// Checked here (and in the tests): every option is non-congruent to every
// other under the 24 rotations, exactly one is congruent to F, every drawing
// passes the visibility gate, and every option's turn lies in the band.

import { defaultRng, makeRng, type Rng } from '../../rotation-puzzle/generate/rng';
import { generateDistinctSession } from '@/shared/coverage';
import { LEVELS, type AxisKind, type LevelSpec } from '../difficulty';
import type { Difficulty, Figure, Option, OptionKind, Puzzle, Settings, Turn } from '../types';
import {
  bestAlignment,
  cellsFromArms,
  isReadable,
  mirrorArms,
  rotationKey,
  spansThreeAxes,
  structuralVariants,
  symmetryOrder,
  type Arm,
  type Axis,
  type Cell,
  type Sign,
  type Variant,
  type VariantOp,
} from './figure';
import { gatePose, perpendicular, sampleTurn } from './pose';
import { buildScene, halfExtent } from './render';
import { DEG, matMul, matToQuat, quatMul, quatToMat, randomQuat, reflectionMat, matApply, type Mat3, type Quat, type Vec3 } from './vec';

const ALL_DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const MAX_ATTEMPTS = 300;
const POSE_TRIES = 120;
const REFLECT_X: Mat3 = [-1, 0, 0, 0, 1, 0, 0, 0, 1];

export const AXIS_NAME: Record<AxisKind, string> = {
  vertical: 'แกนตั้ง',
  horizontal: 'แกนนอน',
  oblique: 'แกนเฉียง',
};

const OP_REASON: Record<VariantOp, string> = {
  bend: 'แขนที่ไฮไลต์หักไปคนละทางกับต้นแบบ',
  swap: 'ความยาวแขนสลับกัน — แขนที่ไฮไลต์ยาวไม่เท่าของต้นแบบ',
  move: 'แขนปลายถูกย้ายไปติดอีกปลายหนึ่งของรูป',
};

export function explanationFor(kind: OptionKind, turn: Turn): string {
  switch (kind) {
    case 'correct':
      return `รูปเดียวกับต้นแบบ หมุน ${Math.round(turn.angleDeg)}° รอบ${AXIS_NAME[turn.axisKind]}`;
    case 'mirror':
      return 'ภาพสะท้อนในกระจก — หมุนอย่างไรก็ไม่ทับต้นแบบ ต้องพลิกผ่านระนาบเส้นประ';
    case 'bend':
    case 'swap':
    case 'move':
      return `รูปทรงต่างจากต้นแบบ: ${OP_REASON[kind]}`;
    default: {
      const op = kind.slice('mirror-'.length) as VariantOp;
      return `เป็นภาพกระจก และ${OP_REASON[op]}`;
    }
  }
}

/** Random arm lengths: ends ≥ 1, middle ≥ spec.minMiddle, each ≤ spec.maxArm, summing to cubes − 1. */
function sampleLengths(spec: LevelSpec, n: number, rng: Rng): number[] | null {
  const lens = Array.from({ length: n }, (_, i) => (i === 0 || i === n - 1 ? 1 : spec.minMiddle));
  let left = spec.cubes - 1 - lens.reduce((s, x) => s + x, 0);
  if (left < 0) return null;
  while (left > 0) {
    const open = lens.map((l, i) => (l < spec.maxArm ? i : -1)).filter((i) => i >= 0);
    if (open.length === 0) return null;
    lens[rng.pick(open)]!++;
    left--;
  }
  return lens;
}

function sampleArms(spec: LevelSpec, rng: Rng): Arm[] | null {
  const n = rng.pick(spec.arms);
  const lens = sampleLengths(spec, n, rng);
  if (!lens) return null;
  const arms: Arm[] = [];
  let axis = rng.int(0, 3) as Axis;
  for (let i = 0; i < n; i++) {
    if (i > 0) {
      const others = ([0, 1, 2] as Axis[]).filter((a) => a !== axis);
      axis = rng.pick(others);
    }
    arms.push({ axis, sign: (rng.bool() ? 1 : -1) as Sign, len: lens[i]! });
  }
  return arms;
}

const keyOf = (arms: readonly Arm[]) => rotationKey(cellsFromArms(arms));
const isChiral = (arms: readonly Arm[]) => keyOf(arms) !== keyOf(mirrorArms(arms));

/** A readable, chiral, asymmetric figure spanning all three axes. */
function sampleFigure(spec: LevelSpec, rng: Rng): Arm[] | null {
  for (let t = 0; t < 40; t++) {
    const arms = sampleArms(spec, rng);
    if (!arms || !isReadable(arms) || !spansThreeAxes(arms)) continue;
    if (symmetryOrder(cellsFromArms(arms)) !== 1) continue;
    if (!isChiral(arms)) continue;
    return arms;
  }
  return null;
}

type Planned = { arms: Arm[]; kind: OptionKind; family: 'F' | 'M' };

/** Pick the two structural distractors for the level (see the file header). */
function planDistractors(F: Arm[], spec: LevelSpec, rng: Rng): Planned[] | null {
  const M = mirrorArms(F);
  const taken = new Set([keyOf(F), keyOf(M)]);
  const shapeOk = (v: Variant) => spec.allowPlanar || spansThreeAxes(v.arms);
  const fresh = (vs: Variant[]) => {
    const seen = new Set<string>();
    return rng.shuffle(vs).filter((v) => {
      if (!shapeOk(v)) return false;
      const k = keyOf(v.arms);
      if (taken.has(k) || seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  const fromF = fresh(structuralVariants(F, spec.ops));
  const mirrorPlan: Planned = { arms: M, kind: 'mirror', family: 'M' };

  if (spec.mirrors === 2) {
    for (const x of fromF) {
      if (!isChiral(x.arms) || !spansThreeAxes(x.arms)) continue;
      const y = mirrorArms(x.arms);
      return [
        mirrorPlan,
        { arms: x.arms, kind: x.op, family: 'F' },
        { arms: y, kind: `mirror-${x.op}` as OptionKind, family: 'M' },
      ];
    }
    return null;
  }

  const fromM = fresh(structuralVariants(M, spec.ops)).map((v) => ({ ...v, key: keyOf(v.arms) }));
  for (const x of fromF) {
    const kx = keyOf(x.arms);
    const kmx = keyOf(mirrorArms(x.arms));
    for (const y of fromM) {
      const ky = y.key;
      // Y must differ from X, and not simply be X's mirror (that is Hard's pattern).
      if (ky === kx || ky === kmx) continue;
      return [
        mirrorPlan,
        { arms: x.arms, kind: x.op, family: 'F' },
        { arms: y.arms, kind: `mirror-${y.op}` as OptionKind, family: 'M' },
      ];
    }
  }
  return null;
}

function poseFor(arms: Arm[], rng: Rng): Quat | null {
  const cells = cellsFromArms(arms);
  for (let t = 0; t < POSE_TRIES; t++) {
    const q = randomQuat(rng);
    if (gatePose(arms, cells, q).ok) return q;
  }
  return null;
}

/**
 * Display pose of an option turned from the reference pose `q0`.
 * F-family: turn · q0. M-family (cells are F's reflected in x = 0):
 * turn · S · q0 · Rx, where S reflects in a plane containing the turn axis.
 */
function optionPose(
  planned: Planned,
  q0: Quat,
  spec: LevelSpec,
  rng: Rng,
): { pose: Quat; turn: Turn; mirrorNormal: Option['mirrorNormal'] } | null {
  const cells = cellsFromArms(planned.arms);
  for (let t = 0; t < POSE_TRIES; t++) {
    const turn = sampleTurn(spec.axes, spec.angle, rng);
    let pose: Quat;
    let mirrorNormal: Option['mirrorNormal'] = null;
    if (planned.family === 'F') {
      pose = quatMul(turn.q, q0);
    } else {
      const T = quatToMat(turn.q);
      // Relative to the reference picture this option is a reflection in a
      // plane; keep that plane well away from the two giveaway cases.
      // The review draws the plane T·n on the card: keep it visibly tilted
      // (neither edge-on nor facing the viewer).
      const ok = (v: Vec3) => {
        const shown = Math.abs(matApply(T, v)[2]);
        return mirrorPlaneFair(reflectionNormal(matMul(T, reflectionMat(v)))) && shown >= 0.3 && shown <= 0.85;
      };
      let n = perpendicular(turn.axis, rng);
      for (let k = 0; k < 32 && !ok(n); k++) n = perpendicular(turn.axis, rng);
      if (!ok(n)) continue;
      const m = matMul(T, matMul(reflectionMat(n), matMul(quatToMat(q0), REFLECT_X)));
      pose = matToQuat(m);
      mirrorNormal = matApply(T, n);
    }
    if (!gatePose(planned.arms, cells, pose).ok) continue;
    return { pose, turn: { axis: turn.axis, angleDeg: turn.angleDeg, axisKind: turn.axisKind }, mirrorNormal };
  }
  return null;
}

/** Unit normal of a reflection matrix C = I − 2nnᵀ (its −1 eigenvector). */
export function reflectionNormal(c: Mat3): [number, number, number] {
  let best: [number, number, number] = [0, 0, 0];
  let bestLen = -1;
  for (let j = 0; j < 3; j++) {
    const col: [number, number, number] = [c[j]! - (j === 0 ? 1 : 0), c[3 + j]! - (j === 1 ? 1 : 0), c[6 + j]! - (j === 2 ? 1 : 0)];
    const len = Math.hypot(...col);
    if (len > bestLen) {
      bestLen = len;
      best = col;
    }
  }
  return [best[0] / bestLen, best[1] / bestLen, best[2] / bestLen];
}

/**
 * A mirror option is the reference picture reflected in a plane with normal
 * n′ (view space). Two planes would give it away without any rotating:
 * n′ near the view axis keeps the outline identical (only depth flips), and
 * n′ in the picture plane makes a plain left-right style flip of the drawing.
 * So n′ stays 30°–60° from the view axis.
 */
export function mirrorPlaneFair(n: readonly number[]): boolean {
  const z = Math.abs(n[2]!);
  return z >= Math.sin(30 * DEG) && z <= Math.cos(30 * DEG);
}

/** Derived per-attempt rng, so a seed always replays the same item. */
const attemptRng = (seed: number, attempt: number) => makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);

/** One fair item for `difficulty`, reproducible from `seed`. Throws rather than emit an unfair item. */
export function generatePuzzle(difficulty: Difficulty, seed: number, id = `rb-${seed}`): Puzzle {
  const spec = LEVELS[difficulty];
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = attemptRng(seed, attempt);
    const F = sampleFigure(spec, rng);
    if (!F) continue;
    const plan = planDistractors(F, spec, rng);
    if (!plan) continue;
    const q0 = poseFor(F, rng);
    if (!q0) continue;

    const cellsF = cellsFromArms(F);
    const options: Option[] = [];
    const all: Planned[] = [{ arms: F, kind: 'correct', family: 'F' }, ...plan];
    let ok = true;
    for (const p of all) {
      const placed = optionPose(p, q0, spec, rng);
      if (!placed) {
        ok = false;
        break;
      }
      const cells = cellsFromArms(p.arms);
      const changed =
        p.kind === 'correct' || p.kind === 'mirror'
          ? []
          : bestAlignment(cells, cellsF, p.family === 'F' ? 'proper' : 'improper').changed;
      options.push({
        arms: p.arms,
        cells,
        pose: placed.pose,
        kind: p.kind,
        family: p.family,
        isCorrect: p.kind === 'correct',
        turn: placed.turn,
        mirrorNormal: placed.mirrorNormal,
        changed,
        explanation: explanationFor(p.kind, placed.turn),
      });
    }
    if (!ok) continue;

    // Answer slot uniform over A–D; distractors in random order.
    const slot = rng.int(0, 4);
    const distractors = rng.shuffle(options.slice(1));
    distractors.splice(slot, 0, options[0]!);

    const reference: Figure = { arms: F, cells: cellsF, pose: q0 };
    const extent = Math.max(
      ...[reference, ...distractors].map((f) => halfExtent(buildScene(f.cells, f.pose))),
    );
    return {
      id,
      seed,
      difficulty,
      reference,
      options: distractors,
      correctIndex: slot,
      extent,
      shapeKey: rotationKey(cellsF),
      distractorKeys: plan.map((p) => rotationKey(cellsFromArms(p.arms))).sort(),
    };
  }
  throw new Error(`rotated-block: no fair ${difficulty} item for seed ${seed}`);
}

/**
 * What a solver could remember about an item: the figure (mirror images
 * differ) and its distractor shapes.
 */
export function signatureOf(puzzle: Puzzle): string {
  return `${puzzle.difficulty}:${puzzle.shapeKey}|${puzzle.distractorKeys.join('|')}`;
}

/** A reproducible session for the settings (same seed → same items). */
export function generateSession(settings: Settings, seed?: number): Puzzle[] {
  const rng = seed !== undefined ? makeRng(seed) : defaultRng;
  let i = 0;
  return generateDistinctSession(
    settings.count,
    () => {
      const level = settings.difficulty === 'mixed' ? rng.pick(ALL_DIFFICULTIES) : settings.difficulty;
      const itemSeed = rng.int(1, 0x7fffffff);
      return generatePuzzle(level, itemSeed, `rb-${i++}`);
    },
    signatureOf,
  );
}

export type { Cell };
