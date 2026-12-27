// Item generator for the Pro 1 3D Cube test.
//
// 1. Label a cube: six different asymmetric glyphs, each with a random heading.
// 2. Choose the answer's corner (which three faces it shows) uniformly from
//    the level's reachable corners, then an orientation of the level's class
//    that shows it.
// 3. The three distractors show the other three corners of the same inscribed
//    tetrahedron, each from a base orientation of the same class, with one
//    fault applied (a glyph turned, two faces swapped, the mirror cube, or —
//    Easy only — an opposite pair shown together).
// 4. Verify independently (`diagnose`): brute force over all 24 rotations
//    finds exactly one consistent option, and each distractor has exactly one
//    single-step explanation, the fault it was built with. Otherwise retry
//    with a derived seed. Never a silent fallback.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { GLYPHS } from './glyphs';
import {
  FACE_NORMALS,
  OPPOSITE,
  ROTS,
  SLOTS,
  cornerKey,
  diagnose,
  displayOf,
  faceOf,
  faultKey,
  mirrorDisplay,
  rotClass,
  shownCorner,
  swapSlots,
  tangents,
  turnSlot,
  type CubeLabels,
  type Display,
  type Fault,
  type Slot,
  type V3,
} from './geom';
import { LEVELS, type DistractorKind } from './difficulty';
import { mulMV, transpose } from '@/net-folding/geom/vec';

export type CubeOption = {
  display: Display;
  correct: boolean;
  /** The single fault this distractor was built with (null for the answer). */
  fault: Fault | null;
  /** Orientation of the reference the option is based on (the answer's is the answer). */
  baseRot: number;
};

export type CubeItem = {
  id: string;
  seed: number;
  level: Pro1Level;
  cube: CubeLabels;
  answerRot: number;
  options: CubeOption[];
  correctIndex: number;
};

const MAX_ATTEMPTS = 60;

export const deriveSeed = (seed: number, attempt: number) => (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;

function labelCube(rng: Rng): CubeLabels {
  const glyphs = rng.shuffle(GLYPHS.map((_, i) => i)).slice(0, 6);
  return FACE_NORMALS.map((_, f) => ({ glyph: glyphs[f]!, up: rng.pick(tangents(f)) }));
}

/** Rotations of the level's classes, grouped by the corner they show. */
function cornersFor(level: Pro1Level): Map<string, number[]> {
  const spec = LEVELS[level];
  const map = new Map<string, number[]>();
  ROTS.forEach((_, r) => {
    if (!spec.classes.includes(rotClass(r))) return;
    const c = shownCorner(r);
    if (spec.needView2Face && !c.some((x) => x < 0)) return;
    const k = cornerKey(c);
    map.set(k, [...(map.get(k) ?? []), r]);
  });
  return map;
}

const parityOf = (key: string) => ([...key].filter((ch) => ch === '-').length % 2 === 0 ? 'even' : 'odd');

function applyFault(
  kind: DistractorKind,
  base: Display,
  cube: CubeLabels,
  baseRot: number,
  rng: Rng,
  level: Pro1Level,
  usedTurnSlots: Set<Slot>,
): { display: Display; fault: Fault } {
  const spec = LEVELS[level];
  switch (kind) {
    case 'turn': {
      const free = SLOTS.filter((s) => !usedTurnSlots.has(s));
      const slot = rng.pick(free.length ? free : SLOTS);
      usedTurnSlots.add(slot);
      const quarter = rng.pick(spec.turnQuarters);
      return { display: turnSlot(base, slot, quarter), fault: { kind: 'turn', slot, quarter } };
    }
    case 'swap': {
      const pairs: [Slot, Slot][] = [
        [0, 1],
        [0, 2],
        [1, 2],
      ];
      const slots = rng.pick(pairs);
      return { display: swapSlots(base, slots[0], slots[1]), fault: { kind: 'swap', slots } };
    }
    case 'mirror':
      return { display: mirrorDisplay(base, rng.pick(SLOTS)), fault: { kind: 'mirror' } };
    case 'opposite': {
      // Slot s shows the face opposite the one in slot t.
      const [s, t] = rng.shuffle([...SLOTS]) as Slot[];
      const m = ROTS[baseRot]!;
      const faceT = faceOf(mulMV(transpose(m), [0, 0, 0].map((_, i) => (i === t ? 1 : 0)) as V3));
      const opp = OPPOSITE[faceT]!;
      const d = base.map((c) => ({ ...c })) as Display;
      d[s!] = { glyph: cube[opp]!.glyph, up: rng.pick(tangents(faceOf([0, 0, 0].map((_, i) => (i === s ? 1 : 0)) as V3))) };
      const slots = [s!, t!].sort() as [Slot, Slot];
      return { display: d, fault: { kind: 'opposite', slots } };
    }
  }
}

function tryItem(seed: number, level: Pro1Level, answerPos: number): CubeItem | null {
  const rng = makeRng(seed);
  const spec = LEVELS[level];
  const cube = labelCube(rng);
  const corners = cornersFor(level);
  const keys = [...corners.keys()].sort();
  const answerCorner = rng.pick(keys);
  const answerRot = rng.pick(corners.get(answerCorner)!);
  // The other corners of the same tetrahedron that the class reaches.
  const others = rng.shuffle(keys.filter((k) => k !== answerCorner && parityOf(k) === parityOf(answerCorner)));

  const kinds = rng.shuffle([...spec.distractors]);
  // Easy's opposite-pair trap is built on the corner the class cannot reach (---).
  const all = cornersFor('hard');
  const usedTurn = new Set<Slot>();
  const distractors: CubeOption[] = [];
  for (const kind of kinds) {
    let cornerKeyFor: string | undefined;
    let pool: number[];
    if (kind === 'opposite') {
      cornerKeyFor = [...all.keys()].find((k) => k === '---');
      pool = all.get(cornerKeyFor!)!;
    } else {
      cornerKeyFor = others.shift();
      if (!cornerKeyFor) return null;
      pool = corners.get(cornerKeyFor)!;
    }
    const baseRot = rng.pick(pool);
    const { display, fault } = applyFault(kind, displayOf(cube, baseRot), cube, baseRot, rng, level, usedTurn);
    distractors.push({ display, correct: false, fault, baseRot });
  }

  const answer: CubeOption = { display: displayOf(cube, answerRot), correct: true, fault: null, baseRot: answerRot };
  const options = rng.shuffle(distractors);
  options.splice(answerPos, 0, answer);

  // Independent verification.
  for (const o of options) {
    const dg = diagnose(cube, o.display);
    if (o.correct) {
      if (dg.consistent.length !== 1 || dg.consistent[0] !== answerRot || dg.explanations.length) return null;
    } else {
      if (dg.consistent.length) return null;
      if (dg.explanations.length !== 1 || faultKey(dg.explanations[0]!) !== faultKey(o.fault!)) return null;
    }
  }
  return {
    id: `cube-${level}-${seed}`,
    seed,
    level,
    cube,
    answerRot,
    options,
    correctIndex: answerPos,
  };
}

/** One verified item. Throws if no attempt verifies (never happens in the sweeps). */
export function generateItem(seed: number, level: Pro1Level, answerPos: number): CubeItem {
  for (let a = 0; a < MAX_ATTEMPTS; a++) {
    const it = tryItem(deriveSeed(seed, a), level, answerPos);
    if (it) return { ...it, id: `cube-${level}-${seed}-${a}` };
  }
  throw new Error(`3D Cube: no valid item for seed ${seed} (${level})`);
}

/** A session: answer positions balanced (each slot ⌊n/4⌋ or ⌈n/4⌉ times), in a seeded order. */
export function generateSession(seed: number, count: number, level: Pro1Level): CubeItem[] {
  const rng = makeRng(deriveSeed(seed, 0x51ab));
  const positions = rng.shuffle(Array.from({ length: count }, (_, i) => i % 4));
  // Start the balanced cycle at a random slot so short sessions don't favour A.
  const shift = rng.int(0, 4);
  return positions.map((p, i) => generateItem(deriveSeed(seed, 1000 + i), level, (p + shift) % 4));
}

/** Content signature of an item (for de-duplication tests). */
export const signatureOf = (it: CubeItem) =>
  `${it.cube.map((l) => `${l.glyph}:${l.up.join('')}`).join('|')}#${it.answerRot}`;
