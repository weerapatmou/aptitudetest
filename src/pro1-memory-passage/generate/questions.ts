// Questions and distractors for a rendered passage.
//
// Distractors are, by design, the errors memory makes:
// - swap      the same kind of value from the nearest related event
//             (the time of event A offered for event B);
// - intrusion another value of that kind from the passage;
// - near/far  a look-alike value that is not in the passage.
// Option sets are built so the answer never stands out by its shape: in a
// "pairs" set every option has one close partner; in a "window" set the
// answer sits at a random rank.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import type { Fact, FactValue, MOption, MQuestion, OptionKind, Passage, SlotSpec } from '../types';
import { MEMORY_LEVELS } from '../difficulty';
import { altValue, formatValue, isNumeric, numRange, type Closeness } from './groups';

export const K = 4;

/** The same-group fact closest in the passage (same paragraph first). */
export function partnerOf(f: Fact, p: Passage): Fact | undefined {
  const same = p.facts.filter((o) => o.group === f.group && o.id !== f.id);
  return same.sort((a, b) => Math.abs(a.para - f.para) - Math.abs(b.para - f.para) || a.para - b.para)[0];
}

type Draft = { value: FactValue; kind: OptionKind; source?: string };

function windowValues(slot: SlotSpec, v: number, c: Closeness, rng: Rng): number[] | null {
  const r = numRange(slot);
  const base =
    slot.g === 'time'
      ? c === 'close'
        ? 5
        : c === 'near'
          ? rng.pick([10, 15])
          : 60
      : Math.max(c === 'close' ? r.step : 2 * r.step, Math.round((v * (c === 'close' ? 0.04 : c === 'near' ? 0.1 : 0.4)) / r.step) * r.step);
  const rank = rng.int(0, K);
  const out: number[] = [];
  for (let i = 0; i < K; i++) if (i !== rank) out.push(v + (i - rank) * base);
  return out.every((x) => x >= r.lo && x <= r.hi) ? out : null;
}

function draftOptions(
  f: Fact,
  p: Passage,
  slots: Map<string, SlotSpec>,
  level: Pro1Level,
  rng: Rng,
): { drafts: Draft[]; structure: string } | null {
  const spec = MEMORY_LEVELS[level];
  const slot = slots.get(f.id)!;
  const partner = partnerOf(f, p);
  const others = rng.shuffle(p.facts.filter((o) => o.group === f.group && o.id !== f.id && o !== partner));
  const alt = (fact: Fact, c: Closeness): Draft | null => {
    const v = altValue(slots.get(fact.id)!, fact.value, c, rng);
    return v === null ? null : { value: v, kind: c === 'far' ? 'far' : 'near' };
  };
  const P: Draft | null = partner ? { value: partner.value, kind: 'swap', source: partner.id } : null;
  const I: Draft | null = others[0] ? { value: others[0].value, kind: 'intrusion', source: others[0].id } : null;

  if (level === 'easy') {
    const a = alt(f, 'far');
    const b = alt(f, 'far');
    if (!a || !b) return null;
    return { drafts: P ? [P, a, b] : [a, b, alt(f, 'far')!].filter(Boolean), structure: P ? 'swap+far' : 'far' };
  }

  const c = spec.closeness;
  const choices: string[] = [];
  if (P) choices.push('pairs');
  if (P && I) choices.push('swap+intrusion');
  if (!P && isNumeric(f.group)) choices.push('window');
  if (!P && !isNumeric(f.group)) choices.push('near');
  const structure = rng.pick(choices);
  switch (structure) {
    case 'pairs': {
      const a = alt(f, c);
      const b = alt(partner!, c);
      return a && b ? { drafts: [a, P!, b], structure } : null;
    }
    case 'swap+intrusion': {
      // The look-alike twin goes to a random one of answer / swap / intrusion,
      // so "pick the option that has a twin" is no better than chance.
      const twinOf = rng.pick([f, partner!, others[0]!]);
      const a = alt(twinOf, c);
      return a ? { drafts: [P!, I!, a], structure } : null;
    }
    case 'window': {
      const vals = windowValues(slot, Number(f.value), c, rng);
      return vals ? { drafts: vals.map((v) => ({ value: v, kind: 'near' as const })), structure } : null;
    }
    default: {
      const a = alt(f, c);
      const b = alt(f, c);
      const d = alt(f, 'far');
      return a && b && d ? { drafts: [a, b, d], structure } : null;
    }
  }
}

/**
 * The 4 options for a fact with the answer at `pos`, or null if no valid set
 * could be made. Each distractor is labelled by what it really is: a value
 * that happens to appear in the passage is a swap / intrusion, whatever drew it.
 */
export function buildOptions(
  f: Fact,
  p: Passage,
  slots: Map<string, SlotSpec>,
  level: Pro1Level,
  pos: number,
  rng: Rng,
): { options: MOption[]; structure: string } | null {
  for (let tries = 0; tries < 12; tries++) {
    const d = draftOptions(f, p, slots, level, rng);
    if (!d || d.drafts.length !== K - 1) continue;
    const partner = partnerOf(f, p);
    const opts: MOption[] = d.drafts.map((x) => {
      const text = formatValue(f.group, x.value);
      const inPassage = p.facts.find((o) => o.id !== f.id && o.group === f.group && o.text.toLowerCase() === text.toLowerCase());
      if (inPassage) return { text, kind: inPassage.id === partner?.id ? 'swap' : 'intrusion', sourceFact: inPassage.id };
      return { text, kind: x.kind === 'swap' || x.kind === 'intrusion' ? 'near' : x.kind };
    });
    const texts = [f.text, ...opts.map((o) => o.text)].map((t) => t.toLowerCase());
    if (new Set(texts).size !== K) continue;
    const shuffled = rng.shuffle(opts);
    shuffled.splice(pos, 0, { text: f.text, kind: 'correct' });
    return { options: shuffled, structure: d.structure };
  }
  return null;
}

export function buildQuestions(p: Passage, slots: Map<string, SlotSpec>, level: Pro1Level, positions: number[], rng: Rng): MQuestion[] | null {
  const n = MEMORY_LEVELS[level].questions;
  // At most 2 per paragraph, spread over the passage: every paragraph gives
  // one question before any gives a second.
  const pools: Fact[][] = p.paragraphs.map((_, i) => rng.shuffle(p.facts.filter((f) => f.para === i)));
  const order = rng.shuffle(pools.map((_, i) => i));
  const chosen: { fact: Fact; q: { options: MOption[]; structure: string } }[] = [];
  const perPara = new Map<number, number>();
  // Round 1: one per paragraph; round 2: a second from as many as needed.
  for (let round = 0; round < 2 && chosen.length < n; round++) {
    for (const pi of order) {
      if (chosen.length >= n) break;
      if ((perPara.get(pi) ?? 0) > round) continue;
      const pool = pools[pi]!;
      while (pool.length) {
        const fact = pool.shift()!;
        const built = buildOptions(fact, p, slots, level, positions[chosen.length]!, rng);
        if (built) {
          chosen.push({ fact, q: built });
          perPara.set(pi, (perPara.get(pi) ?? 0) + 1);
          break;
        }
      }
    }
  }
  if (chosen.length < n) return null;
  // Positions were assigned in pick order; the display order is decided next,
  // so the balanced position deck stays balanced whatever the order.
  let ordered = chosen;
  if (MEMORY_LEVELS[level].order === 'passage') {
    const idx = (f: Fact) => p.facts.indexOf(f);
    ordered = chosen.slice().sort((a, b) => idx(a.fact) - idx(b.fact));
  } else {
    ordered = rng.shuffle(chosen.slice());
  }
  return ordered.map(({ fact, q }, i) => ({
    id: `q${i}-${fact.id}`,
    factId: fact.id,
    stem: fact.question,
    options: q.options,
    correctIndex: q.options.findIndex((o) => o.kind === 'correct'),
    para: fact.para,
    structure: q.structure,
  }));
}
