// Shape Scanning, picture format: session generator.
//
// A session is 5 pictures × 10 items. A picture is a field of outline shapes
// of 5–7 kinds, tilted and overlapping by level, each with an upright label
// "54M" (2-digit number + letter) inside it. An item names a kind and a
// number; its answer is that shape's letter. The 10 asked (kind, number) pairs
// are unique on the picture and the traps around each are planned exactly
// (plan.ts). Each picture is checked (verify.ts) and rebuilt from a derived
// seed on failure.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { CHOICES, ITEMS_PER_PICTURE, LEVELS, MAX_TRAP_CHOICES, PICTURES } from '../difficulty';
import { DECOY_CLASSES, type Choice, type Decoy, type Item, type Level, type Picture, type Session, type Shape, type ShapeKind } from '../types';
import { checkPicture } from '../verify';
import { layout, type Slot } from './layout';
import { LETTERS } from './letters';
import { planFillers, planTargets } from './plan';

export { LETTERS };

/** Share of repeated filler numbers that also repeat the letter ("43M" in two kinds). */
export const SAME_LETTER_REPEAT = 0.25;

function pickLetter(rng: Rng, avoid: Set<string>): string {
  return rng.pick(LETTERS.filter((l) => !avoid.has(l)));
}

/** The 3×3 cell regions of a picture (shape centres of targets are drawn inside their cell). */
export function gridCells(width: number, height: number) {
  return Array.from({ length: 9 }, (_, i) => {
    const c = i % 3;
    const r = Math.floor(i / 3);
    return { x0: (c * width) / 3, y0: (r * height) / 3, x1: ((c + 1) * width) / 3, y1: ((r + 1) * height) / 3 };
  });
}

export const gridCellOf = (width: number, height: number, x: number, y: number) =>
  Math.min(2, Math.max(0, Math.floor((y / height) * 3))) * 3 + Math.min(2, Math.max(0, Math.floor((x / width) * 3)));

function buildChoices(shapes: Shape[], target: number, decoys: Decoy[], answerPos: number, rng: Rng): Choice[] {
  const t = shapes[target]!;
  // One trap of each class first (same-kind traps before other kinds), then the rest; at most MAX_TRAP_CHOICES.
  const order = [...DECOY_CLASSES].reverse();
  const first = order.flatMap((cls) => rng.shuffle(decoys.filter((d) => d.cls === cls)).slice(0, 1));
  const rest = rng.shuffle(decoys.filter((d) => !first.includes(d)));
  const traps: Choice[] = [...first, ...rest]
    .slice(0, MAX_TRAP_CHOICES)
    .map((d) => ({ letter: shapes[d.shapeIndex]!.letter, role: d.cls, shapeIndex: d.shapeIndex }));
  const avoid = new Set([t.letter, ...decoys.map((d) => shapes[d.shapeIndex]!.letter)]);
  const others = [...traps];
  // Filler letters are letters written in other shapes of the asked kind, so
  // "is this letter in a shape of that kind?" (or "on the picture at all?")
  // never singles out the answer; any letter only when the kind runs short.
  const sameKind = rng.shuffle([...new Set(shapes.filter((s) => s.kind === t.kind).map((s) => s.letter))]);
  while (others.length < CHOICES - 1) {
    const l = sameKind.find((x) => !avoid.has(x)) ?? pickLetter(rng, avoid);
    avoid.add(l);
    others.push({ letter: l, role: 'random', shapeIndex: null });
  }
  const shuffled = rng.shuffle(others);
  const out: Choice[] = [];
  for (let p = 0, k = 0; p < CHOICES; p++) out.push(p === answerPos ? { letter: t.letter, role: 'target', shapeIndex: target } : shuffled[k++]!);
  return out;
}

function tryBuild(level: Level, index: number, kinds: ShapeKind[], answerPos: number[], rng: Rng): Picture | null {
  const spec = LEVELS[level];
  const targets = planTargets(level, kinds, rng);
  if (!targets) return null;
  const cells = gridCells(spec.width, spec.height);
  const cellOrder = rng.shuffle(cells.map((_, i) => i));
  const targetCell = targets.map((_, i) => (i < 9 ? cellOrder[i]! : rng.int(0, 9)));
  const slots: Slot[] = [
    ...targets.map((t, i) => ({ kind: t.kind, region: cells[targetCell[i]!]! })),
    ...targets.flatMap((t) => t.decoys.map((d) => ({ kind: d.kind }))),
  ];
  const lay = layout(level, slots, rng);
  if (!lay) return null;
  const fill = planFillers(level, targets, lay.fillerKinds, rng);
  if (!fill) return null;

  // Content per placed outline, in placement order.
  const content: Array<{ number: number; copyOf: number }> = [
    ...targets.map((t) => ({ number: t.number, copyOf: -1 })),
    ...targets.flatMap((t) => t.decoys.map((d) => ({ number: d.number, copyOf: -1 }))),
    ...fill.numbers.map((n, i) => ({ number: n, copyOf: fill.copyOf[i]! })),
  ];
  // Draw order is shuffled, so nothing about a shape's role leaks through the DOM order.
  const order = rng.shuffle(lay.placed.map((_, i) => i));
  const at = new Map(order.map((placedIdx, shapeIdx) => [placedIdx, shapeIdx]));
  const letters: string[] = lay.placed.map(() => rng.pick(LETTERS));
  const nFixed = slots.length;
  fill.copyOf.forEach((src, i) => {
    if (src >= 0 && rng.bool(SAME_LETTER_REPEAT)) letters[nFixed + i] = letters[nFixed + src]!;
  });
  // Trap letters differ from their target's and from each other. A
  // same-number decoy of another kind takes a letter that is also written in
  // some other shape of the asked kind, so scanning the asked kind's letters
  // (and ignoring the number) never singles out the answer among the choices.
  let d0 = targets.length;
  const targetDecoys = targets.map((t) => {
    const ids = t.decoys.map((_, k) => d0 + k);
    d0 += t.decoys.length;
    return ids;
  });
  targets.forEach((t, i) => {
    const own = new Set([i, ...targetDecoys[i]!]);
    const kindLetters = [...new Set(lay.placed.flatMap((p, k) => (p.kind === t.kind && !own.has(k) ? [letters[k]!] : [])))];
    const seen = new Set([letters[i]!]);
    targetDecoys[i]!.forEach((p, k) => {
      if (t.decoys[k]!.cls === 'otherKind') {
        const pool = kindLetters.filter((l) => !seen.has(l));
        if (pool.length) letters[p] = rng.pick(pool);
      }
      if (seen.has(letters[p]!)) letters[p] = pickLetter(rng, seen);
      seen.add(letters[p]!);
    });
  });

  const shapes: Shape[] = order.map((placedIdx) => {
    const p = lay.placed[placedIdx]!;
    return { kind: p.kind, number: content[placedIdx]!.number, letter: letters[placedIdx]!, cx: p.cx, cy: p.cy, s: p.s, rot: p.rot, poly: p.poly, label: p.label };
  });

  const items: Item[] = targets.map((t, i) => {
    const shapeIndex = at.get(i)!;
    const decoys: Decoy[] = t.decoys.map((d, k) => ({ shapeIndex: at.get(targetDecoys[i]![k]!)!, cls: d.cls }));
    return {
      index: index * ITEMS_PER_PICTURE + i,
      picture: index,
      kind: t.kind,
      number: t.number,
      shapeIndex,
      decoys,
      choices: buildChoices(shapes, shapeIndex, decoys, answerPos[i]!, rng),
      answer: answerPos[i]!,
    };
  });
  return { index, level, width: spec.width, height: spec.height, shapes, items };
}

const MAX_ATTEMPTS = 60;

export function generatePicture(seed: number, level: Level, index: number, kinds: ShapeKind[], answerPos: number[]): Picture {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const pic = tryBuild(level, index, kinds, answerPos, rng);
    if (pic && checkPicture(pic).length === 0) return pic;
  }
  throw new Error(`pro1-shape-field: no valid picture for seed ${seed} (${level}, picture ${index})`);
}

export const pictureSeed = (seed: number, p: number) => (seed ^ Math.imul(p + 1, 0x85ebca6b)) >>> 0;

/** Target kinds for the session: every picture has each kind at least once when it can, and the totals are balanced. */
export function sessionKinds(level: Level, rng: Rng): ShapeKind[][] {
  const kinds = LEVELS[level].kinds;
  const total = new Map<ShapeKind, number>(kinds.map((k) => [k, 0]));
  return Array.from({ length: PICTURES }, () => {
    const pic: ShapeKind[] = [];
    while (pic.length < ITEMS_PER_PICTURE) {
      const room = ITEMS_PER_PICTURE - pic.length;
      // Least-used kinds first (ties random), never the same kind 3 times on one picture when avoidable.
      const ranked = rng
        .shuffle([...kinds])
        .sort((a, b) => pic.filter((k) => k === a).length - pic.filter((k) => k === b).length || total.get(a)! - total.get(b)!);
      for (const k of ranked.slice(0, Math.min(room, kinds.length))) {
        pic.push(k);
        total.set(k, total.get(k)! + 1);
      }
    }
    return rng.shuffle(pic);
  });
}

/** Answer slots for the session: each of the 5 positions exactly 10 times, shuffled. */
export function sessionAnswers(rng: Rng): number[] {
  return rng.shuffle(Array.from({ length: PICTURES * ITEMS_PER_PICTURE }, (_, i) => i % CHOICES));
}

export function generateSession(seed: number, level: Level): Session {
  const rng = makeRng(seed >>> 0);
  const kinds = sessionKinds(level, rng);
  const answers = sessionAnswers(rng);
  const pictures = Array.from({ length: PICTURES }, (_, p) =>
    generatePicture(pictureSeed(seed, p), level, p, kinds[p]!, answers.slice(p * ITEMS_PER_PICTURE, (p + 1) * ITEMS_PER_PICTURE)),
  );
  return { seed, level, pictures, items: pictures.flatMap((p) => p.items) };
}
