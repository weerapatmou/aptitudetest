// Shape Scanning, typed layouts (strip and sheet): the taker reads a card
// (kind + number) and types the letter written in that shape.
//
// Content is planned before geometry. Targets are put in number groups: every
// target's number is written in `group` kinds in all (the others are its
// same-number traps), and up to 3 targets may share one number in different
// kinds (□43 and ○43 both asked; each is the other's trap). Flagged targets
// also get a reversed-digit or a look-alike-digit trap in their own kind.
// Every other relation between a target and a label is refused, so the traps
// on the picture are exactly the planned ones (verify.ts re-derives them).

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { geoSpec, typedSpec, type TypedSpec } from '../difficulty';
import type { Decoy, Item, Level, Picture, Session, Shape, ShapeKind, TypedLayout } from '../types';
import { checkPicture } from '../verify';
import { cellRegion } from './cells';
import { layout, type Slot } from './layout';
import { LETTERS } from './letters';
import { classify, comboKey, lookalikesOf, reversalOf, type Combo } from './numbers';
import { NUMBERS, fillerNumbers } from './plan';

export type TypedRole = 'target' | 'mate' | 'reversal' | 'lookalike';
export type TypedCombo = Combo & { role: TypedRole };
/** `combos` in placement order; `targets[i]` is the combo index of item i. */
export type TypedPlan = { combos: TypedCombo[]; targets: number[]; groups: number[][] };

function weighted(rng: Rng, w: readonly number[]): number {
  const total = w.reduce((a, b) => a + b, 0);
  let r = rng.next() * total;
  for (let i = 0; i < w.length; i++) {
    r -= w[i]!;
    if (r < 0) return i;
  }
  return w.length - 1;
}

/** Groups of target indices that share a number (distinct kinds within a group). */
export function groupTargets(spec: TypedSpec, kinds: ShapeKind[], rng: Rng): number[][] {
  const left = rng.shuffle(kinds.map((_, i) => i));
  const groups: number[][] = [];
  while (left.length) {
    const want = weighted(rng, spec.perGroup) + 1;
    const g = [left.shift()!];
    for (let k = 1; k < want; k++) {
      const j = left.findIndex((t) => !g.some((u) => kinds[u] === kinds[t]));
      if (j < 0) break;
      g.push(left.splice(j, 1)[0]!);
    }
    groups.push(g);
  }
  return groups;
}

/** The (kind, number) content of one picture, or null on a dead end (the caller retries). */
export function planTyped(spec: TypedSpec, kinds: ShapeKind[], rng: Rng): TypedPlan | null {
  const T = kinds.length;
  const groups = groupTargets(spec, kinds, rng);
  const idx = () => kinds.map((_, i) => i);
  const rev = new Set(rng.shuffle(idx()).slice(0, spec.reversal));
  const look = new Set(rng.shuffle(idx()).slice(0, spec.lookalike));

  const combos: TypedCombo[] = [];
  const keys = new Set<string>();
  const usedNumbers = new Set<number>();
  const targetCombos: Combo[] = [];
  const targetAt: number[] = Array(T).fill(-1);
  const groupMembers: number[][] = [];

  for (const g of groups) {
    const tk = g.map((t) => kinds[t]!);
    const size = Math.max(g.length, rng.int(spec.group[0], spec.group[1] + 1));
    if (size > spec.kinds.length) return null;
    const mateKinds = rng.shuffle(spec.kinds.filter((k) => !tk.includes(k))).slice(0, size - g.length);
    let added = false;
    for (const n of rng.shuffle(NUMBERS)) {
      if (usedNumbers.has(n)) continue;
      const newT: TypedCombo[] = tk.map((kind) => ({ kind, number: n, role: 'target' }));
      const mates: TypedCombo[] = mateKinds.map((kind) => ({ kind, number: n, role: 'mate' }));
      const traps: TypedCombo[] = [];
      let bad = false;
      for (const [i, t] of g.entries()) {
        if (rev.has(t)) {
          const r = reversalOf(n);
          if (r === null) {
            bad = true;
            break;
          }
          traps.push({ kind: tk[i]!, number: r, role: 'reversal' });
        }
        if (look.has(t)) {
          const opts = lookalikesOf(n);
          if (opts.length === 0) {
            bad = true;
            break;
          }
          traps.push({ kind: tk[i]!, number: rng.pick(opts), role: 'lookalike' });
        }
      }
      if (bad) continue;
      const all = [...newT, ...mates, ...traps];
      const ks = all.map(comboKey);
      if (new Set(ks).size !== ks.length || ks.some((k) => keys.has(k))) continue;
      // No existing target sees a new label as a trap, and no new target sees an existing label as one.
      if (targetCombos.some((e) => all.some((c) => classify(e, c) !== null))) continue;
      if (newT.some((t) => combos.some((c) => classify(t, c) !== null))) continue;
      // Within the new set only the planned relations exist (group mates, own traps): by construction,
      // but checked so a future change cannot slip an extra trap in.
      const planned = newT.every((t) =>
        all.every((c) => {
          if (c === t) return true;
          const cls = classify(t, c);
          if (c.number === n) return cls === 'otherKind';
          if (c.kind !== t.kind) return cls === null;
          return cls === c.role;
        }),
      );
      if (!planned) continue;
      const base = combos.length;
      combos.push(...all);
      for (const k of ks) keys.add(k);
      for (const c of all) usedNumbers.add(c.number);
      g.forEach((t, i) => {
        targetAt[t] = base + i;
        targetCombos.push(newT[i]!);
      });
      groupMembers.push([...newT, ...mates].map((_, i) => base + i));
      added = true;
      break;
    }
    if (!added) return null;
  }
  if (combos.length > spec.shapes - spec.minFillers) return null;
  return { combos, targets: targetAt, groups: groupMembers };
}

/** Each target goes to a grid cell, as evenly as the cells allow (≤ maxPerCell). */
export function targetCells(spec: TypedSpec, n: number, rng: Rng): number[] {
  const cells = spec.cols * spec.rows;
  const out: number[] = [];
  let pool: number[] = [];
  for (let i = 0; i < n; i++) {
    if (pool.length === 0) pool = rng.shuffle(Array.from({ length: cells }, (_, c) => c));
    out.push(pool.pop()!);
  }
  return rng.shuffle(out);
}

/** Every label on the picture that is a trap of the item (kind, number). */
export function trapsOf(shapes: Shape[], kind: ShapeKind, number: number, self: number): Decoy[] {
  const out: Decoy[] = [];
  shapes.forEach((s, i) => {
    if (i === self) return;
    const cls = classify({ kind, number }, s);
    if (cls) out.push({ shapeIndex: i, cls });
  });
  return out;
}

/**
 * Letters: random, then every target and its traps get pairwise distinct
 * letters (so a trap's letter is always wrong), and fillers cover missing
 * letters until the picture shows at least `minLetters` distinct ones.
 */
export function assignLetters(n: number, conflicts: number[][], fillers: number[], minLetters: number, rng: Rng): string[] {
  const letters = Array.from({ length: n }, () => rng.pick(LETTERS));
  const nb: Set<number>[] = Array.from({ length: n }, () => new Set());
  for (const set of conflicts)
    for (const a of set)
      for (const b of set) if (a !== b) nb[a]!.add(b);
  for (let round = 0; round < 20; round++) {
    let changed = false;
    for (let i = 0; i < n; i++) {
      if (![...nb[i]!].some((j) => letters[j] === letters[i])) continue;
      const taken = new Set([...nb[i]!].map((j) => letters[j]!));
      const free = LETTERS.filter((l) => !taken.has(l));
      letters[i] = rng.pick(free);
      changed = true;
    }
    if (!changed) break;
  }
  const fill = new Set(fillers);
  for (let guard = 0; guard < LETTERS.length; guard++) {
    const count = new Map<string, number>();
    for (const l of letters) count.set(l, (count.get(l) ?? 0) + 1);
    if (count.size >= minLetters) break;
    const missing = LETTERS.filter((l) => !count.has(l));
    const donor = rng.shuffle([...fill]).find((i) => count.get(letters[i]!)! > 1 && nb[i]!.size === 0);
    if (donor === undefined) break;
    letters[donor] = rng.pick(missing);
  }
  return letters;
}

function tryBuildTyped(lay: TypedLayout, level: Level, index: number, kinds: ShapeKind[], rng: Rng): Picture | null {
  const spec = typedSpec(lay, level);
  let plan: TypedPlan | null = null;
  for (let k = 0; k < 30 && !plan; k++) plan = planTyped(spec, kinds, rng);
  if (!plan) return null;
  const cells = targetCells(spec, kinds.length, rng);
  const isTarget = new Map(plan.targets.map((c, i) => [c, i]));
  const slots: Slot[] = plan.combos.map((c, k) => {
    const t = isTarget.get(k);
    return t === undefined ? { kind: c.kind } : { kind: c.kind, region: cellRegion(spec, cells[t]!) };
  });
  const placed = layout(geoSpec(lay, level), slots, rng);
  if (!placed) return null;
  const fill = fillerNumbers(spec.fillerRepeat, plan.combos, plan.targets.map((c) => plan.combos[c]!), placed.fillerKinds, rng);
  if (!fill) return null;
  const numbers = [...plan.combos.map((c) => c.number), ...fill.numbers];
  const nFixed = plan.combos.length;

  // Conflict sets: each target with every label that is its trap.
  const kindsAt = placed.placed.map((p) => p.kind);
  const conflicts = plan.targets.map((ti) => {
    const t = { kind: kindsAt[ti]!, number: numbers[ti]! };
    return [ti, ...numbers.flatMap((m, j) => (j !== ti && classify(t, { kind: kindsAt[j]!, number: m }) ? [j] : []))];
  });
  const fillers = fill.numbers.map((_, i) => nFixed + i);
  const letters = assignLetters(placed.placed.length, conflicts, fillers, spec.minLetters, rng);

  // Draw order is shuffled: nothing about a shape's role leaks through the DOM order.
  const order = rng.shuffle(placed.placed.map((_, i) => i));
  const at = new Map(order.map((placedIdx, shapeIdx) => [placedIdx, shapeIdx]));
  const shapes: Shape[] = order.map((k) => {
    const p = placed.placed[k]!;
    return { kind: p.kind, number: numbers[k]!, letter: letters[k]!, cx: p.cx, cy: p.cy, s: p.s, rot: p.rot, poly: p.poly, label: p.label };
  });
  const items: Item[] = plan.targets.map((ci, i) => {
    const shapeIndex = at.get(ci)!;
    const s = shapes[shapeIndex]!;
    return {
      index: index * spec.items + i,
      picture: index,
      kind: s.kind,
      number: s.number,
      letter: s.letter,
      shapeIndex,
      decoys: trapsOf(shapes, s.kind, s.number, shapeIndex),
      choices: [],
      answer: -1,
    };
  });
  return { index, level, layout: lay, width: spec.width, height: spec.height, shapes, items };
}

const MAX_ATTEMPTS = 80;

export function generateTypedPicture(seed: number, lay: TypedLayout, level: Level, index: number, kinds: ShapeKind[]): Picture {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const pic = tryBuildTyped(lay, level, index, kinds, rng);
    if (pic && checkPicture(pic).length === 0) return pic;
  }
  throw new Error(`pro1-shape-field: no valid ${lay} picture for seed ${seed} (${level}, picture ${index})`);
}

/** Target kinds per picture: each picture has each kind as evenly as it can, and the totals are balanced. */
export function balancedKinds(kinds: ShapeKind[], pictures: number, perPicture: number, rng: Rng): ShapeKind[][] {
  const total = new Map<ShapeKind, number>(kinds.map((k) => [k, 0]));
  return Array.from({ length: pictures }, () => {
    const pic: ShapeKind[] = [];
    while (pic.length < perPicture) {
      const room = perPicture - pic.length;
      // Least-used kinds first (ties random).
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

export const typedPictureSeed = (seed: number, p: number) => (seed ^ Math.imul(p + 1, 0x85ebca6b) ^ 0x5bd1e995) >>> 0;

export function generateTypedSession(seed: number, level: Level, lay: TypedLayout): Session {
  const spec = typedSpec(lay, level);
  const rng = makeRng((seed ^ 0x27d4eb2f) >>> 0);
  const kinds = balancedKinds(spec.kinds, spec.pictures, spec.items, rng);
  const pictures = Array.from({ length: spec.pictures }, (_, p) => generateTypedPicture(typedPictureSeed(seed, p), lay, level, p, kinds[p]!));
  return { seed, level, layout: lay, pictures, items: pictures.flatMap((p) => p.items) };
}
