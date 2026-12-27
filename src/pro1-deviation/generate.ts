// Deviation sheet generator (TG Pro 1 "Perception"): two typed lines,
// LINE A and LINE B, each FIRST LAST NN:NNNNNN; count the errors in LINE B
// and answer on a letter scale (A = 0 … E = 4 or more on the computer test,
// or A–F with F = 5 or more on paper).
//
// 1. The answer letters are fixed first: every letter of the scale gets
//    ⌊n/L⌋ or ⌈n/L⌉ rows, arranged so no letter repeats more than MAX_RUN
//    rows in a row. The top letter's rows get 4, 5 (or 6) errors by the
//    level's weights.
// 2. Each row gets a fresh person and exactly `answer` edits, kept apart by
//    the level's gap rule so no two errors can merge or cancel.
// 3. Every row is checked (verify.ts): the optimal-string-alignment distance
//    per field equals the edits applied there, so the count is the only
//    reading. A failed row is rebuilt; a failed sheet is rebuilt from a
//    derived seed.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { LEVELS, MAX_RUN, type LevelSpec } from './difficulty';
import { DIGITS, UPPER, anatomy, gapOk, letterQuotas, lookalikesOf, plainSub, positions, touchesDouble, type Anatomy } from './rules';
import { applyEdits } from './edits';
import { CULTURES, FIRST_NAMES, LAST_NAMES } from './names';
import { checkItem, checkSheet } from './verify';
import { SCALES, nameOf, type Edit, type EditType, type Item, type Person, type Scale, type Sheet } from './types';

function makeEdit(rng: Rng, a: Anatomy, type: EditType, p: number, spec: LevelSpec): Edit | null {
  const { s, field } = a;
  const nearDouble = touchesDouble(s, type, p);
  switch (type) {
    case 'sub': {
      const ch = s[p]!;
      if (rng.bool(spec.lookalikeP)) {
        const like = lookalikesOf(ch, field);
        if (like.length) return { field, type, pos: p, from: ch, to: rng.pick(like), lookalike: true, nearDouble };
      }
      const to = plainSub(rng, ch, field);
      return to ? { field, type, pos: p, from: ch, to, nearDouble } : null;
    }
    case 'del':
      return { field, type, pos: p, from: s[p]!, to: '', nearDouble, repeat: s[p - 1] === s[p] || s[p + 1] === s[p] };
    case 'ins': {
      // Typing slips: double the previous letter, or a random one.
      const prev = s[p - 1]!;
      const to = rng.bool(0.5) ? prev : rng.pick(field === 'number' ? DIGITS : UPPER);
      const repeat = to === prev || to === s[p];
      return { field, type, pos: p, from: '', to, nearDouble: nearDouble || repeat, repeat };
    }
    case 'swap':
      return { field, type, pos: p, from: s.slice(p, p + 2), to: s[p + 1]! + s[p]!, nearDouble };
  }
}

function weightedOrder(rng: Rng, w: Record<EditType, number>): EditType[] {
  const left = (Object.keys(w) as EditType[]).filter((t) => w[t] > 0);
  const out: EditType[] = [];
  while (left.length) {
    const total = left.reduce((s, t) => s + w[t], 0);
    let r = rng.next() * total;
    let k = 0;
    for (; k < left.length - 1; k++) {
      r -= w[left[k]!];
      if (r < 0) break;
    }
    out.push(left.splice(k, 1)[0]!);
  }
  return out;
}

/** Choose `count` separated edits in one field, or null. */
function editsForField(rng: Rng, a: Anatomy, count: number, spec: LevelSpec): Edit[] | null {
  const chosen: Edit[] = [];
  for (let j = 0; j < count; j++) {
    let placed = false;
    for (const type of weightedOrder(rng, spec.typeWeights)) {
      let ps = positions(a, type, spec).filter((p) => chosen.every((c) => gapOk(c, { type, pos: p }, spec)));
      if (!ps.length) continue;
      if (spec.doubleP > 0 && rng.bool(spec.doubleP)) {
        const near = ps.filter((p) => touchesDouble(a.s, type, p));
        if (near.length) ps = near;
      }
      const e = makeEdit(rng, a, type, rng.pick(ps), spec);
      if (!e) continue;
      chosen.push(e);
      placed = true;
      break;
    }
    if (!placed) return null;
  }
  return chosen;
}

// ── people ───────────────────────────────────────────────────────────────────

const inLen = (s: string, [lo, hi]: [number, number]) => s.length >= lo && s.length <= hi;

const digits = (rng: Rng, len: number, first19: boolean) => {
  const d: string[] = [];
  for (let i = 0; i < len; i++) d.push(String(i === 0 && first19 ? rng.int(1, 10) : rng.int(0, 10)));
  return d.join('');
};

/** NN:NNNNNN — two digits (not starting with 0), a colon, six digits; never three equal digits in a row. */
export function makeNumber(rng: Rng, spec: LevelSpec): string {
  for (;;) {
    const head = digits(rng, 2, true);
    let tail = digits(rng, 6, false);
    if (rng.bool(spec.numberDoubleP) && !/(\d)\1/.test(tail)) {
      const p = rng.int(1, 6);
      tail = tail.slice(0, p) + tail[p - 1] + tail.slice(p + 1);
    }
    if (/(\d)\1\1/.test(tail)) continue;
    return `${head}:${tail}`;
  }
}

function makePerson(rng: Rng, spec: LevelSpec, usedLast: Set<string>): Person | null {
  const culture = rng.pick(CULTURES);
  const lasts = LAST_NAMES[culture].filter((x) => inLen(x, spec.lastLen) && !usedLast.has(x));
  const firsts = FIRST_NAMES[culture].filter((x) => inLen(x, spec.firstLen));
  if (!lasts.length || !firsts.length) return null;
  const last = rng.pick(lasts);
  const first = rng.pick(firsts.filter((f) => f !== last));
  return { first, last, number: makeNumber(rng, spec) };
}

// ── items ────────────────────────────────────────────────────────────────────

const ITEM_ATTEMPTS = 80;

export function buildItem(rng: Rng, level: Pro1Level, answer: number, usedLast: Set<string>): Item | null {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < ITEM_ATTEMPTS; attempt++) {
    const person = makePerson(rng, spec, usedLast);
    if (!person) return null;
    // Split the errors between name and number, within the per-field caps.
    let nName = 0;
    let nNum = 0;
    for (let j = 0; j < answer; j++) {
      const toNum = nNum < spec.maxPerField.number && (nName >= spec.maxPerField.name || rng.bool(spec.numberShare));
      if (toNum) nNum++;
      else nName++;
    }
    if (nName > spec.maxPerField.name) return null;
    const name = nameOf(person);
    const nameEdits = editsForField(rng, anatomy(name, 'name'), nName, spec);
    const numEdits = editsForField(rng, anatomy(person.number, 'number'), nNum, spec);
    if (!nameEdits || !numEdits) continue;
    const edits = [...nameEdits, ...numEdits];
    const item: Item = {
      left: person,
      right: { name: applyEdits(name, nameEdits), number: applyEdits(person.number, numEdits) },
      edits,
      answer: edits.length,
    };
    if (checkItem(item, level).length === 0) return item;
  }
  return null;
}

// ── answer sequence ──────────────────────────────────────────────────────────

function pickWeighted(rng: Rng, w: Record<number, number>): number {
  const keys = Object.keys(w).map(Number);
  const total = keys.reduce((s, k) => s + w[k]!, 0);
  let r = rng.next() * total;
  for (const k of keys) {
    r -= w[k]!;
    if (r < 0) return k;
  }
  return keys[keys.length - 1]!;
}

/** Answer letters (option indices) for `n` rows: near-uniform quotas, no letter more than MAX_RUN in a row. */
export function letterSequence(rng: Rng, scale: Scale, n: number): number[] | null {
  const quota = letterQuotas(rng, scale, n);
  for (let attempt = 0; attempt < 50; attempt++) {
    const left = quota.slice();
    const seq: number[] = [];
    let ok = true;
    while (seq.length < n) {
      const runOf = (v: number) => {
        let r = 0;
        for (let i = seq.length - 1; i >= 0 && seq[i] === v; i--) r++;
        return r;
      };
      const opts = left.map((c, v) => (c > 0 && runOf(v) < MAX_RUN ? v : -1)).filter((v) => v >= 0);
      if (!opts.length) {
        ok = false;
        break;
      }
      const total = opts.reduce((s, v) => s + left[v]!, 0);
      let r = rng.next() * total;
      let pick = opts[opts.length - 1]!;
      for (const v of opts) {
        r -= left[v]!;
        if (r < 0) {
          pick = v;
          break;
        }
      }
      seq.push(pick);
      left[pick]!--;
    }
    if (ok) return seq;
  }
  return null;
}

/** Error counts for `n` rows: letters below the top are exact counts; the top letter spreads over 4/5/6 by level. */
export function answerSequence(rng: Rng, level: Pro1Level, scale: Scale, n: number): number[] | null {
  const letters = letterSequence(rng, scale, n);
  if (!letters) return null;
  const top = SCALES[scale].top;
  return letters.map((c) => (c < top ? c : pickWeighted(rng, LEVELS[level].topWeights[scale])));
}

// ── sheet ────────────────────────────────────────────────────────────────────

const SHEET_ATTEMPTS = 40;

function tryBuild(seed: number, level: Pro1Level, scale: Scale, n: number, rng: Rng): Sheet | null {
  const seq = answerSequence(rng, level, scale, n);
  if (!seq) return null;
  const used = new Set<string>();
  const items: Item[] = [];
  for (const answer of seq) {
    const it = buildItem(rng, level, answer, used);
    if (!it) return null;
    used.add(it.left.last);
    items.push(it);
  }
  const sheet: Sheet = { seed, level, scale, items };
  return checkSheet(sheet, n).length === 0 ? sheet : null;
}

export function generateSheet(seed: number, level: Pro1Level, n: number, scale: Scale = 'cbt'): Sheet {
  for (let attempt = 0; attempt < SHEET_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const sheet = tryBuild(seed, level, scale, n, rng);
    if (sheet) return sheet;
  }
  throw new Error(`pro1-deviation: no valid sheet for seed ${seed} (${level}, ${scale}, ${n})`);
}
