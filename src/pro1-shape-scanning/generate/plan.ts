// Content of one page: the 10 targets, their traps (exactly the level's
// counts per class), and filler cells that are never traps of any target.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import { ITEMS_PER_PAGE, LEVELS } from '../difficulty';
import { DECOY_CLASSES, SHAPE_KINDS, type DecoyClass, type Level, type ShapeKind } from '../types';
import { MAX_N, MIN_N, comboKey, trapsOf, type Combo } from './numbers';

export type PlannedTarget = Combo & { decoys: Array<Combo & { cls: DecoyClass }> };
export type Plan = { targets: PlannedTarget[]; fillers: Combo[] };

/** Exactly `count` of the 10 targets carry each class; assignment is random. */
function assignClasses(level: Level, rng: Rng): Set<DecoyClass>[] {
  const spec = LEVELS[level];
  const out = Array.from({ length: ITEMS_PER_PAGE }, () => new Set<DecoyClass>());
  for (const cls of DECOY_CLASSES) {
    const idx = rng.shuffle(Array.from({ length: ITEMS_PER_PAGE }, (_, i) => i)).slice(0, spec.decoys[cls]);
    for (const i of idx) out[i]!.add(cls);
  }
  return out;
}

export function planPage(level: Level, kinds: ShapeKind[], cellCount: number, rng: Rng): Plan | null {
  const spec = LEVELS[level];
  const classes = assignClasses(level, rng);
  const used = new Set<string>(); // combos on the page
  const forbidden = new Set<string>(); // traps of a target that must stay off the page
  const targetNumbers = new Set<number>();
  const targets: PlannedTarget[] = [];
  const numbers = Array.from({ length: MAX_N - MIN_N + 1 }, (_, i) => i + MIN_N);

  for (let i = 0; i < ITEMS_PER_PAGE; i++) {
    const kind = kinds[i]!;
    const want = classes[i]!;
    let placed: PlannedTarget | null = null;
    for (const n of rng.shuffle(numbers)) {
      if (targetNumbers.has(n)) continue;
      const t: Combo = { kind, number: n };
      const key = comboKey(t);
      if (used.has(key) || forbidden.has(key)) continue;
      const traps = trapsOf(t);
      // Nothing already on the page may be a trap of this target.
      if (DECOY_CLASSES.some((c) => traps[c].some((x) => used.has(comboKey(x))))) continue;
      // Every wanted class needs a free trap.
      const free = (x: Combo) => !used.has(comboKey(x)) && !forbidden.has(comboKey(x));
      if ([...want].some((c) => !traps[c].some(free))) continue;
      const decoys: PlannedTarget['decoys'] = [];
      for (const cls of DECOY_CLASSES) {
        if (!want.has(cls)) continue;
        const opts = rng.shuffle(traps[cls].filter(free));
        const k = opts.length >= 2 && rng.bool(spec.twoP) ? 2 : 1;
        for (const x of opts.slice(0, k)) decoys.push({ ...x, cls });
      }
      placed = { ...t, decoys };
      break;
    }
    if (!placed) return null;
    targets.push(placed);
    targetNumbers.add(placed.number);
    used.add(comboKey(placed));
    for (const d of placed.decoys) used.add(comboKey(d));
    const chosen = new Set(placed.decoys.map(comboKey));
    for (const c of DECOY_CLASSES) for (const x of trapsOf(placed)[c]) if (!chosen.has(comboKey(x))) forbidden.add(comboKey(x));
  }

  // A decoy must not be a trap of another target (each trap belongs to one item).
  for (const t of targets)
    for (const u of targets) {
      if (t === u) continue;
      const tk = new Set(DECOY_CLASSES.flatMap((c) => trapsOf(t)[c].map(comboKey)));
      if (tk.has(comboKey(u)) || u.decoys.some((d) => tk.has(comboKey(d)))) return null;
    }

  const fillers: Combo[] = [];
  const need = cellCount - used.size;
  if (need < 0) return null;
  const all: Combo[] = [];
  for (const kind of SHAPE_KINDS) for (const number of numbers) all.push({ kind, number });
  for (const c of rng.shuffle(all)) {
    if (fillers.length >= need) break;
    const key = comboKey(c);
    if (used.has(key) || forbidden.has(key)) continue;
    used.add(key);
    fillers.push(c);
  }
  if (fillers.length < need) return null;
  return { targets, fillers };
}
