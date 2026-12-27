// Item and session generation. Seeded and replayable: item i of a session uses
// makeRng(itemSeed ^ attempt·φ) and retries with the next attempt until every
// gate passes. There is no fallback item; exhausting the attempts throws.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { LEVELS, MAX_ROW_EM, SET_SIZE } from '../difficulty';
import { K, RULE_KINDS, type Item, type RuleKind } from '../types';
import { isInt, key, toNum, widthEm, type Frac } from './frac';
import { BUILDERS, genericTraps } from './rules';
import { buildOptionSets } from './options';
import { FAMILIES, fittingFamilies, rivals } from './solver';

export { fmt, signed, isInt, eq, toNum, frac, type Frac } from './frac';

const MAX_ATTEMPTS = 300;

/** The "?" box and the ", " between terms, in em (see SeriesRow). */
export const BLANK_EM = 1.75;
export const SEP_EM = 0.62;

/** Width of the question row in em of its font: terms, the "?" box and separators. */
export function rowEm(terms: Frac[], b: number): number {
  return terms.reduce((s, t, i) => s + (i === b ? BLANK_EM : widthEm(t)), 0) + (terms.length - 1) * SEP_EM;
}

export type ItemPlan = { kind: RuleKind; inner: boolean };

/** One series with its option set for every answer rank that can be built (null where none). */
export type Candidate = { item: Omit<Item, 'options' | 'answer'>; byRank: (Item['options'] | null)[] };

/** Why a built series was rejected (exported for tests and diagnostics). */
export function seriesProblem(
  terms: Frac[],
  b: number,
  family: string,
  level: Pro1Level,
  kind: RuleKind,
): string | null {
  const spec = LEVELS[level];
  const L = terms.length;
  if (terms.some((t) => Math.abs(toNum(t)) > spec.maxAbs)) return 'range';
  if (!spec.negativeTerms && terms.some((t) => t.n < 0)) return 'negative';
  if (kind !== 'fraction' && !terms.every(isInt)) return 'fraction-in-integer-item';
  if (kind === 'fraction' && isInt(terms[b]!)) return 'fraction-item-integer-answer';
  if (kind === 'fraction' && terms.some((t) => t.d > 64)) return 'big-denominator';
  if (new Set(terms.map(key)).size !== L) return 'repeated-term';
  if (rowEm(terms, b) > MAX_ROW_EM) return 'too-wide';
  // The intended rule must be visible: it fits with two shown terms to spare...
  const fam = FAMILIES.find((f) => f.id === family)!;
  if (!fittingFamilies(terms, b, 2).includes(fam)) return 'rule-not-confirmed';
  // ...no simpler rule describes the same series...
  if (fittingFamilies(terms, b, 1).some((f) => f.params < fam.params)) return 'simpler-rule';
  // ...and no library rule reads the shown terms another way.
  if (rivals(terms, b).length > 0) return 'ambiguous';
  return null;
}

function tryCandidate(level: Pro1Level, plan: ItemPlan, rng: Rng, id: string): Candidate | null {
  const spec = LEVELS[level];
  const L0 = rng.int(spec.length[0], spec.length[1] + 1);
  const built = BUILDERS[plan.kind]({ rng, spec, level, L: L0 });
  if (!built) return null;
  const L = built.terms.length - 1;
  const terms = built.terms.slice(0, L);
  const b = plan.inner ? rng.int(2, L - 1) : L - 1;
  if (seriesProblem(terms, b, built.family, level, plan.kind)) return null;
  const traps = [...built.traps(b), ...genericTraps(terms, b)];
  const byRank = buildOptionSets(terms, b, traps, spec.maxAbs, rng.shuffle).map((opts, rank) =>
    opts && opts.length === K && opts.findIndex((o) => o.correct) === rank ? opts : null,
  );
  if (byRank.every((o) => !o)) return null;
  return { item: { id, kind: plan.kind, sub: built.sub, level, terms, blank: b, rule: built.rule, annot: built.annot }, byRank };
}

/** The first valid series for `plan` from `seed`, with every answer rank it can take; null after `attempts`. */
export function buildCandidate(level: Pro1Level, plan: ItemPlan, seed: number, attempts = MAX_ATTEMPTS, id = `ns-${seed}`): Candidate | null {
  for (let attempt = 0; attempt < attempts; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const c = tryCandidate(level, plan, rng, id);
    if (c) return c;
  }
  return null;
}

const withRank = (c: Candidate, rank: number): Item => ({ ...c.item, options: c.byRank[rank]!, answer: rank });

/** One item for `plan` (answer at the first buildable rank at or after `rank`). Throws when none can be built. */
export function generateItem(level: Pro1Level, plan: ItemPlan & { rank?: number }, seed: number, id = `ns-${seed}`): Item {
  const c = buildCandidate(level, plan, seed, MAX_ATTEMPTS, id);
  if (!c) throw new Error(`pro1-number-series: no valid ${plan.kind} item (level ${level}, seed ${seed})`);
  const r0 = plan.rank ?? 0;
  for (let k = 0; k < K; k++) if (c.byRank[(r0 + k) % K]) return withRank(c, (r0 + k) % K);
  throw new Error('unreachable');
}

/** The plan of a set: family quotas in a shuffled order, and the inner-blank quota. */
export function planSession(level: Pro1Level, seed: number, count = SET_SIZE): ItemPlan[] {
  const spec = LEVELS[level];
  const rng = makeRng((seed ^ 0x5bd1e995) >>> 0);
  const kinds: RuleKind[] = [];
  for (const k of RULE_KINDS) for (let i = 0; i < spec.mix[k]; i++) kinds.push(k);
  let order = rng.shuffle(kinds).slice(0, count);
  // Spread the fraction items: not two in a row.
  for (let guard = 0; guard < 50; guard++) {
    const bad = order.findIndex((k, i) => i > 0 && k === 'fraction' && order[i - 1] === 'fraction');
    if (bad < 0) break;
    order = rng.shuffle(order);
  }
  // Inner blanks go to integer items: a fraction squeezed between two close
  // neighbours (5/6, ?, 7/8), or an arithmetic term between two neighbours,
  // leaves no room for four in-range wrong options that are not mere slips.
  const pool = rng.shuffle(order.map((_, i) => i).filter((i) => order[i] !== 'fraction' && order[i] !== 'arith'));
  const innerIdx = new Set(pool.slice(0, Math.round((spec.inner * count) / SET_SIZE)));
  return order.map((kind, i) => ({ kind, inner: innerIdx.has(i) }));
}

/**
 * Assign answer ranks so each of A–E is used equally often (capacity
 * count/K each, the remainder spread): bipartite matching of items to rank
 * slots by augmenting paths. Returns the rank per item, or the index of an
 * item left unmatched.
 */
function matchRanks(cands: Candidate[], prefs: number[][]): { ranks: number[] } | { stuck: number } {
  const n = cands.length;
  const cap = Array.from({ length: K }, (_, r) => Math.floor(n / K) + (r < n % K ? 1 : 0));
  const slotOwner: number[][] = cap.map((c) => Array<number>(c).fill(-1));
  const rankOf: number[] = Array<number>(n).fill(-1);
  const tryAssign = (i: number, seen: Set<string>): boolean => {
    for (const r of prefs[i]!) {
      if (!cands[i]!.byRank[r]) continue;
      for (let s = 0; s < cap[r]!; s++) {
        const id = `${r}:${s}`;
        if (seen.has(id)) continue;
        seen.add(id);
        const owner = slotOwner[r]![s]!;
        if (owner < 0 || tryAssign(owner, seen)) {
          slotOwner[r]![s] = i;
          rankOf[i] = r;
          return true;
        }
      }
    }
    return false;
  };
  for (let i = 0; i < n; i++) if (!tryAssign(i, new Set())) return { stuck: i };
  return { ranks: rankOf };
}

/**
 * A full set: `count` distinct items at `level`, replayable from `seed`.
 * Each series is built with its option set for every answer rank it can
 * take; ranks (= answer positions, options are sorted) are then matched so
 * A–E each hold the answer equally often. An item that cannot be placed is
 * rebuilt from its next derived seed. No fallback: failure throws.
 */
export function generateSession(level: Pro1Level, seed: number, count = SET_SIZE): Item[] {
  const plan = planSession(level, seed, count);
  const rng = makeRng((seed ^ 0x2545f491) >>> 0);
  const salts = plan.map(() => 0);
  const seedFor = (i: number) => (Math.imul(seed >>> 0, 31) + Math.imul(i + 1, 0x632be5ab) + Math.imul(salts[i]!, 0x27d4eb2f)) >>> 0;
  const sigOf = (c: Candidate) => c.item.terms.map(key).join(',');
  const build = (i: number, taken: Set<string>): Candidate => {
    for (; salts[i]! < 60; salts[i]!++) {
      const c = buildCandidate(level, plan[i]!, seedFor(i), MAX_ATTEMPTS, `ns-${seed}-${i}`);
      if (c && !taken.has(sigOf(c))) return c;
    }
    throw new Error(`pro1-number-series: no valid ${plan[i]!.kind} item ${i} (level ${level}, seed ${seed})`);
  };
  const cands: Candidate[] = [];
  for (let i = 0; i < plan.length; i++) cands.push(build(i, new Set(cands.map(sigOf))));
  const prefs = plan.map(() => rng.shuffle(Array.from({ length: K }, (_, r) => r)));
  for (let round = 0; round < 200; round++) {
    const m = matchRanks(cands, prefs);
    if ('ranks' in m) return cands.map((c, i) => withRank(c, m.ranks[i]!));
    // Rebuild the stuck item, or every other round the least flexible one.
    const flex = (i: number) => cands[i]!.byRank.filter(Boolean).length;
    const target = round % 2 === 0 ? m.stuck : cands.map((_, i) => i).sort((x, y) => flex(x) - flex(y) || x - y)[0]!;
    salts[target]!++;
    cands[target] = build(target, new Set(cands.filter((_, j) => j !== target).map(sigOf)));
  }
  throw new Error(`pro1-number-series: could not balance answer positions (level ${level}, seed ${seed})`);
}
