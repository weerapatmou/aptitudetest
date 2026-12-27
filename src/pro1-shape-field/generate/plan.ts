// Content of one picture: the 10 targets with exactly the level's traps, then
// filler numbers that are never a trap of any target (but repeat across kinds
// like the decoys do, so a repeated number is no cue).

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { ITEMS_PER_PICTURE, LEVELS } from '../difficulty';
import type { DecoyClass, Level, ShapeKind } from '../types';
import { MAX_N, MIN_N, classify, comboKey, lookalikesOf, reversalOf, type Combo } from './numbers';

export type PlannedDecoy = Combo & { cls: DecoyClass };
export type PlannedTarget = Combo & { decoys: PlannedDecoy[] };

export const NUMBERS = Array.from({ length: MAX_N - MIN_N + 1 }, (_, i) => i + MIN_N);

/** Which of the 10 targets carry a reversal / look-alike trap: exactly the level's counts. */
function assignFlags(level: Level, rng: Rng): Array<{ reversal: boolean; lookalike: boolean }> {
  const spec = LEVELS[level];
  const idx = () => Array.from({ length: ITEMS_PER_PICTURE }, (_, i) => i);
  const rev = new Set(rng.shuffle(idx()).slice(0, spec.reversal));
  const look = new Set(rng.shuffle(idx()).slice(0, spec.lookalike));
  return Array.from({ length: ITEMS_PER_PICTURE }, (_, i) => ({ reversal: rev.has(i), lookalike: look.has(i) }));
}

/** The 10 targets of a picture and their decoys, or null when the draw dead-ends (the caller retries). */
export function planTargets(level: Level, kinds: ShapeKind[], rng: Rng): PlannedTarget[] | null {
  const spec = LEVELS[level];
  const flags = assignFlags(level, rng);
  const used = new Map<string, Combo>();
  const targets: PlannedTarget[] = [];
  const targetNumbers = new Set<number>();

  const isTrapOfAny = (c: Combo) => targets.some((u) => classify(u, c) !== null);

  for (let i = 0; i < ITEMS_PER_PICTURE; i++) {
    const kind = kinds[i]!;
    const want = flags[i]!;
    const nOther = rng.int(spec.otherKind[0], spec.otherKind[1] + 1);
    let placed: PlannedTarget | null = null;
    for (const n of rng.shuffle(NUMBERS)) {
      if (targetNumbers.has(n)) continue;
      const t: Combo = { kind, number: n };
      if (used.has(comboKey(t)) || isTrapOfAny(t)) continue;
      // Nothing already planned may be a trap of the new target.
      if ([...used.values()].some((c) => classify(t, c) !== null)) continue;
      const free = (c: Combo) => !used.has(comboKey(c)) && !isTrapOfAny(c);
      const decoys: PlannedDecoy[] = [];
      if (want.reversal) {
        const r = reversalOf(n);
        if (r === null || !free({ kind, number: r })) continue;
        decoys.push({ kind, number: r, cls: 'reversal' });
      }
      if (want.lookalike) {
        const opts = lookalikesOf(n).filter((m) => free({ kind, number: m }));
        if (opts.length === 0) continue;
        decoys.push({ kind, number: rng.pick(opts), cls: 'lookalike' });
      }
      const others = rng.shuffle(spec.kinds.filter((k) => k !== kind)).filter((k) => free({ kind: k, number: n }));
      if (others.length < nOther) continue;
      for (const k of others.slice(0, nOther)) decoys.push({ kind: k, number: n, cls: 'otherKind' });
      placed = { kind, number: n, decoys };
      break;
    }
    if (!placed) return null;
    targets.push(placed);
    targetNumbers.add(placed.number);
    used.set(comboKey(placed), placed);
    for (const d of placed.decoys) used.set(comboKey(d), d);
  }
  return targets;
}

/**
 * Numbers for the filler outlines (their kinds come from the layout). A share
 * of them reuse a number already used by a filler of another kind. Returns
 * the numbers and the index of the filler each repeat copies (−1 = fresh), or
 * null when no valid number is left.
 */
export function planFillers(level: Level, targets: PlannedTarget[], fillerKinds: ShapeKind[], rng: Rng): { numbers: number[]; copyOf: number[] } | null {
  return fillerNumbers(
    LEVELS[level].fillerRepeat,
    targets.flatMap((t) => [t, ...t.decoys]),
    targets,
    fillerKinds,
    rng,
  );
}

/**
 * Filler numbers: never a duplicate of a used (kind, number) and never a trap
 * of any target; a share `repeat` reuses a filler number in another kind.
 */
export function fillerNumbers(repeat: number, usedCombos: Combo[], targets: Combo[], fillerKinds: ShapeKind[], rng: Rng): { numbers: number[]; copyOf: number[] } | null {
  const used = new Set<string>(usedCombos.map(comboKey));
  const ok = (c: Combo) => !used.has(comboKey(c)) && targets.every((t) => classify(t, c) === null);
  const numbers: number[] = [];
  const copyOf: number[] = [];
  const freshPool = rng.shuffle(NUMBERS);
  let fp = 0;
  const fresh = new Set<number>();
  for (let i = 0; i < fillerKinds.length; i++) {
    const kind = fillerKinds[i]!;
    let n: number | null = null;
    let src = -1;
    if (numbers.length && rng.bool(repeat)) {
      const cands = rng.shuffle(numbers.map((_, j) => j)).filter((j) => fillerKinds[j] !== kind && ok({ kind, number: numbers[j]! }));
      if (cands.length) {
        src = cands[0]!;
        n = numbers[src]!;
      }
    }
    if (n === null) {
      for (let tries = 0; tries < NUMBERS.length * 2 && n === null; tries++) {
        const m = freshPool[fp++ % freshPool.length]!;
        if (fresh.has(m) && fp < freshPool.length) continue;
        if (ok({ kind, number: m })) n = m;
      }
      if (n === null) return null;
      fresh.add(n);
    }
    used.add(comboKey({ kind, number: n }));
    numbers.push(n);
    copyOf.push(src);
  }
  return { numbers, copyOf };
}
