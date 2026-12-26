import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Closeness, LevelSpec } from '../difficulty';
import type { Fact, FactGroup, FactValue, Lang, Option, OptionKind, Question, Story } from '../types';
import {
  AIRCRAFT_KEYS,
  AIRPORTS,
  FIXES,
  GATE_LETTERS,
  NAMES,
  REG_LETTERS,
  SEAT_LETTERS,
  SYMPTOMS,
  WARNINGS,
  WEATHER,
} from './data';
import { formatCore, optionLabel } from './format';
import { FACT_RANGE } from './story';

/**
 * Option sets are built so the answer never stands out by its shape:
 *
 * - `window`    four evenly spaced values, the answer at a uniformly random
 *               rank (never "the middle one").
 * - `pairs`     answer + its near twin, an intrusion + its near twin: every
 *               option has exactly one close partner.
 * - `triple`    answer + two intrusions + one near twin of a random one of them.
 * - `factorial` two attributes × two values (hour × minute, direction × speed,
 *               two letters of a code): every option differs from two others in
 *               one attribute and from the last in both.
 * - `pool`      answer + intrusions + other entries of the same word list.
 */
type Built = { values: FactValue[]; gen: OptionKind[]; structure: Question['structure'] };

const SCALAR: FactGroup[] = ['time', 'fl', 'fuel', 'persons', 'minutes', 'nm', 'age', 'qnh'];
const EDIT: FactGroup[] = ['callsign', 'reg', 'gate', 'seat', 'fix'];

/** Facts that can stand in for `target` as an intrusion (same group, plausible value). */
export function intrusionCandidates(target: Fact, story: Story): Fact[] {
  const range = FACT_RANGE[target.id];
  return story.facts.filter((f) => {
    if (f.id === target.id || f.group !== target.group) return false;
    if (range && typeof f.value === 'number' && (f.value < range[0] || f.value > range[1])) return false;
    return true;
  });
}

function validScalar(target: Fact, v: number): boolean {
  if (!Number.isInteger(v)) return false;
  const r = FACT_RANGE[target.id];
  if (r && (v < r[0] || v > r[1])) return false;
  if (target.group === 'fl' && v % 10 !== 0) return false;
  if (target.group === 'fuel' && v % 100 !== 0) return false;
  if (target.group === 'nm' && v % 5 !== 0) return false;
  return v >= 0;
}

function scalarStep(target: Fact, c: Closeness, rng: Rng): number {
  const v = target.value as number;
  switch (target.group) {
    case 'time':
      if (c === 'far') return rng.int(4, 10) * 10;
      if (c === 'mid') return rng.int(2, 6) * 5;
      return rng.bool(0.3) ? 60 : rng.int(3, 10);
    case 'fl':
      if (c === 'far') return rng.pick([40, 50, 60]);
      if (c === 'mid') return rng.pick([20, 30]);
      return rng.pick([10, 20]);
    case 'fuel':
      if (c === 'far') return Math.max(500, Math.round((v * rng.range(0.25, 0.35)) / 100) * 100);
      if (c === 'mid') return Math.max(300, Math.round((v * rng.range(0.08, 0.14)) / 100) * 100);
      return rng.int(2, 7) * 100;
    case 'persons': {
      const big = (FACT_RANGE[target.id]?.[1] ?? 400) > 50;
      if (!big) return c === 'far' ? 3 : c === 'mid' ? 2 : 1;
      if (c === 'far') return Math.max(15, Math.round(v * 0.25));
      if (c === 'mid') return Math.max(4, Math.round(v * 0.08));
      return rng.int(1, 4);
    }
    case 'minutes':
      return c === 'far' ? 8 : c === 'mid' ? rng.int(4, 6) : rng.int(2, 4);
    case 'nm':
      return c === 'far' ? 15 : c === 'mid' ? 10 : 5;
    case 'age':
      return c === 'far' ? rng.int(15, 21) : c === 'mid' ? rng.int(6, 10) : rng.int(2, 4);
    case 'qnh':
      return c === 'far' ? rng.int(8, 11) : c === 'mid' ? rng.int(3, 5) : rng.int(1, 3);
    default:
      throw new Error(`not a scalar group: ${target.group}`);
  }
}

function nearScalar(target: Fact, x: number, step: number, rng: Rng, avoid: Set<number>): number | null {
  const signs = rng.bool() ? [1, -1] : [-1, 1];
  for (const s of signs) {
    const v = x + s * step;
    if (validScalar(target, v) && !avoid.has(v)) return v;
  }
  return null;
}

function buildScalar(target: Fact, intr: Fact[], spec: LevelSpec, rng: Rng): Built | null {
  const a = target.value as number;
  const step = scalarStep(target, spec.closeness, rng);

  if (intr.length === 0) {
    // Close times: hour slip × swapped minute digits (14:25 / 14:52 / 15:25 / 15:52).
    if (target.group === 'time' && spec.closeness === 'close' && rng.bool(0.5)) {
      const h = Math.floor(a / 60);
      const m = a % 60;
      const swapped = (m % 10) * 10 + Math.floor(m / 10);
      const h2 = h + (rng.bool() ? 1 : -1);
      if (swapped !== m && swapped < 60 && h2 >= 0 && h2 <= 23) {
        return {
          values: [a, h * 60 + swapped, h2 * 60 + m, h2 * 60 + swapped],
          gen: ['correct', 'near', 'near', 'near'],
          structure: 'factorial',
        };
      }
    }
    const ranks = rng.shuffle([0, 1, 2, 3]);
    for (const r of ranks) {
      const vals = [0, 1, 2, 3].map((k) => a + (k - r) * step);
      if (vals.every((v) => validScalar(target, v))) {
        const others = vals.filter((v) => v !== a);
        return { values: [a, ...others], gen: ['correct', 'near', 'near', 'near'], structure: 'window' };
      }
    }
    return null;
  }

  if (intr.length === 1) {
    const i = intr[0]!.value as number;
    // Conjunction lure for times: hour of one, minutes of the other.
    if (target.group === 'time' && rng.bool(spec.factorialIntrusionP)) {
      const [ha, ma, hi, mi] = [Math.floor(a / 60), a % 60, Math.floor(i / 60), i % 60];
      if (ha !== hi && ma !== mi) {
        return {
          values: [a, i, ha * 60 + mi, hi * 60 + ma],
          gen: ['correct', 'intrusion', 'near', 'near'],
          structure: 'factorial',
        };
      }
    }
    const avoid = new Set([a, i]);
    const na = nearScalar(target, a, step, rng, avoid);
    if (na === null) return null;
    avoid.add(na);
    const ni = nearScalar(target, i, step, rng, avoid);
    if (ni === null) return null;
    return { values: [a, na, i, ni], gen: ['correct', 'near', 'intrusion', 'near'], structure: 'pairs' };
  }

  const [i1, i2] = [intr[0]!.value as number, intr[1]!.value as number];
  const base = rng.pick([a, i1, i2]);
  const n = nearScalar(target, base, step, rng, new Set([a, i1, i2]));
  if (n === null) return null;
  return { values: [a, i1, i2, n], gen: ['correct', 'intrusion', 'intrusion', 'near'], structure: 'triple' };
}

// ── Wind: direction × speed ──────────────────────────────────────────────────

const windOf = (v: number) => ({ dir: Math.floor(v / 100), spd: v % 100 });
const packWind = (dir: number, spd: number) => dir * 100 + spd;
const normDir = (d: number) => ((((d - 10) % 360) + 360) % 360) + 10;

function buildWind(target: Fact, intr: Fact[], spec: LevelSpec, rng: Rng): Built | null {
  const a = windOf(target.value as number);
  if (intr.length > 0) {
    const i = windOf(intr[0]!.value as number);
    if (i.dir !== a.dir && i.spd !== a.spd) {
      return {
        values: [target.value, intr[0]!.value, packWind(a.dir, i.spd), packWind(i.dir, a.spd)],
        gen: ['correct', 'intrusion', 'near', 'near'],
        structure: 'factorial',
      };
    }
  }
  const c = spec.closeness;
  const ds = c === 'far' ? rng.int(6, 13) * 10 : c === 'mid' ? rng.int(3, 6) * 10 : rng.int(1, 3) * 10;
  const ss = c === 'far' ? rng.int(7, 11) : c === 'mid' ? rng.int(4, 7) : rng.int(2, 4);
  const d2 = normDir(a.dir + (rng.bool() ? ds : -ds));
  let s2 = a.spd + (rng.bool() ? ss : -ss);
  if (s2 < 1) s2 = a.spd + ss;
  if (s2 > 99) return null;
  return {
    values: [target.value, packWind(d2, a.spd), packWind(a.dir, s2), packWind(d2, s2)],
    gen: ['correct', 'near', 'near', 'near'],
    structure: 'factorial',
  };
}

// ── Codes: edit one "slot" (a digit or letter) at a time ───────────────────

const SIMILAR: Record<string, string> = {
  B: 'D', D: 'B', E: 'F', F: 'E', K: 'X', X: 'K', M: 'N', N: 'M', P: 'R', R: 'P', U: 'V', V: 'U',
  C: 'G', G: 'C', H: 'N', T: 'Y', Y: 'T', L: 'J', J: 'L', S: 'Z', Z: 'S', A: 'H', W: 'V',
};

function changeLetter(ch: string, pool: string, close: boolean, rng: Rng): string {
  if (close && SIMILAR[ch] && pool.includes(SIMILAR[ch]!)) return SIMILAR[ch]!;
  const choices = [...pool].filter((c) => c !== ch);
  return rng.pick(choices);
}

function changeDigit(ch: string, close: boolean, rng: Rng, noZero: boolean): string {
  const d = Number(ch);
  if (close) {
    const opts = [d - 1, d + 1].filter((x) => x >= (noZero ? 1 : 0) && x <= 9);
    return String(rng.pick(opts));
  }
  const opts = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== d && (!noZero || x !== 0));
  return String(rng.pick(opts));
}

type Slot = { mutate: (v: string, close: boolean, rng: Rng) => string };

function slotsFor(group: FactGroup, v: string): Slot[] {
  const at = (i: number, f: (ch: string, close: boolean, rng: Rng) => string): Slot => ({
    mutate: (s, close, rng) => s.slice(0, i) + f(s[i]!, close, rng) + s.slice(i + 1),
  });
  switch (group) {
    case 'callsign': {
      // Prefix of 3 letters then digits; edit the digits.
      const slots: Slot[] = [];
      for (let i = 3; i < v.length; i++) slots.push(at(i, (ch, close, rng) => changeDigit(ch, close, rng, i === 3)));
      return slots;
    }
    case 'reg':
      return [4, 5].map((i) => at(i, (ch, close, rng) => changeLetter(ch, REG_LETTERS, close, rng)));
    case 'gate': {
      const letters = GATE_LETTERS.join('');
      return [
        at(0, (ch, close, rng) => {
          const k = letters.indexOf(ch);
          if (close) return letters[k > 0 ? k - 1 : k + 1]!;
          return changeLetter(ch, letters, false, rng);
        }),
        at(1, (ch, close, rng) => changeDigit(ch, close, rng, true)),
      ];
    }
    case 'seat': {
      const letters = SEAT_LETTERS.join('');
      const rowLen = v.length - 1;
      return [
        {
          mutate: (s, close, rng) => {
            const row = Number(s.slice(0, rowLen));
            const swapped = rowLen === 2 ? Number(s[1]! + s[0]!) : NaN;
            let r2: number;
            if (close && Number.isFinite(swapped) && swapped !== row && swapped >= 3 && swapped <= 48) r2 = swapped;
            else {
              const d = close ? 1 : rng.int(3, 9);
              r2 = row + (rng.bool() ? d : -d);
              if (r2 < 3 || r2 > 48) r2 = row + (r2 < 3 ? d : -d);
            }
            return `${r2}${s.slice(rowLen)}`;
          },
        },
        {
          mutate: (s, close, rng) => {
            const ch = s[s.length - 1]!;
            const k = letters.indexOf(ch);
            const next = close ? letters[k > 0 ? k - 1 : k + 1]! : changeLetter(ch, letters, false, rng);
            return s.slice(0, -1) + next;
          },
        },
      ];
    }
    case 'fix':
      return [1, 2, 3, 4].map((i) => at(i, (ch, close, rng) => changeLetter(ch, 'ABDEGIKLMNOPRSTUV', close, rng)));
    default:
      throw new Error(`not an edit group: ${group}`);
  }
}

function randomOf(group: FactGroup, target: string, rng: Rng): string {
  switch (group) {
    case 'callsign': {
      const prefix = target.slice(0, 3);
      const len = target.length - 3;
      let s = prefix + String(rng.int(1, 10));
      for (let i = 1; i < len; i++) s += String(rng.int(0, 10));
      return s;
    }
    case 'reg':
      return `HS-T${rng.pick([...REG_LETTERS])}${rng.pick([...REG_LETTERS])}`;
    case 'gate':
      return `${rng.pick(GATE_LETTERS)}${rng.int(1, 10)}`;
    case 'seat':
      return `${rng.int(3, 49)}${rng.pick(SEAT_LETTERS)}`;
    case 'fix':
      return rng.pick(FIXES);
    default:
      throw new Error(`not an edit group: ${group}`);
  }
}

function buildEdit(target: Fact, intr: Fact[], spec: LevelSpec, rng: Rng): Built | null {
  const a = target.value as string;
  const close = spec.closeness === 'close';
  if (intr.length > 0) {
    const i = intr[0]!.value as string;
    const sa = rng.pick(slotsFor(target.group, a));
    const si = rng.pick(slotsFor(target.group, i));
    return {
      values: [a, sa.mutate(a, close, rng), i, si.mutate(i, close, rng)],
      gen: ['correct', 'near', 'intrusion', 'near'],
      structure: 'pairs',
    };
  }
  if (spec.closeness === 'far') {
    const vals = new Set<string>([a]);
    for (let k = 0; k < 40 && vals.size < 4; k++) vals.add(randomOf(target.group, a, rng));
    if (vals.size < 4) return null;
    return { values: [...vals], gen: ['correct', 'plausible', 'plausible', 'plausible'], structure: 'pool' };
  }
  const slots = rng.shuffle(slotsFor(target.group, a));
  if (slots.length < 2) return null;
  const [e1, e2] = [slots[0]!, slots[1]!];
  const v1 = e1.mutate(a, close, rng);
  const v2 = e2.mutate(a, close, rng);
  // Apply the same two edits together: take the e1 slot from v1 and the rest from v2.
  const both = mergeEdits(a, v1, v2);
  return { values: [a, v1, v2, both], gen: ['correct', 'near', 'near', 'near'], structure: 'factorial' };
}

/** Combine two single-slot edits of `a` into one string carrying both. */
function mergeEdits(a: string, v1: string, v2: string): string {
  // v1 and v2 may differ in length from a only for seat rows (same length here: rows keep 1–2 digits
  // unless swapped) — merge from the end for the letter and from the start for the rest.
  if (v1.length !== a.length || v2.length !== a.length) {
    // Seat: row from whichever changed the row, letter from whichever changed the letter.
    const rowOf = (s: string) => s.slice(0, -1);
    const letterOf = (s: string) => s.slice(-1);
    const row = rowOf(v1) !== rowOf(a) ? rowOf(v1) : rowOf(v2);
    const letter = letterOf(v1) !== letterOf(a) ? letterOf(v1) : letterOf(v2);
    return row + letter;
  }
  let out = '';
  for (let i = 0; i < a.length; i++) out += v1[i] !== a[i] ? v1[i] : v2[i];
  return out;
}

// ── Word lists ───────────────────────────────────────────────────────────────

function universe(group: FactGroup, a: string, close: boolean): string[] {
  switch (group) {
    case 'icao':
    case 'city': {
      const self = AIRPORTS.find((x) => x.icao === a)!;
      let list = AIRPORTS.filter((x) => x.region === self.region).map((x) => x.icao);
      if (close && group === 'icao') {
        const pre3 = list.filter((c) => c.slice(0, 3) === a.slice(0, 3));
        const pre2 = list.filter((c) => c.slice(0, 2) === a.slice(0, 2));
        list = [...pre3, ...pre2.filter((c) => !pre3.includes(c)), ...list.filter((c) => !pre2.includes(c))];
      }
      return list;
    }
    case 'name':
      return NAMES.map((n) => n.key);
    case 'acType': {
      const keys = AIRCRAFT_KEYS.slice();
      if (!close) return keys;
      const maker = a.split(' ')[0];
      return [...keys.filter((k) => k.startsWith(maker!)), ...keys.filter((k) => !k.startsWith(maker!))];
    }
    case 'symptom':
      return SYMPTOMS.map((p) => p.key);
    case 'wx':
      return WEATHER.map((p) => p.key);
    case 'warning':
      return WARNINGS.map((p) => p.key);
    default:
      throw new Error(`not a word group: ${group}`);
  }
}

function buildPool(target: Fact, intr: Fact[], spec: LevelSpec, rng: Rng, story: Story): Built | null {
  const a = target.value as string;
  const inStory = new Set(story.facts.filter((f) => f.group === target.group).map((f) => f.value));
  const close = spec.closeness === 'close';
  let pool = universe(target.group, a, close).filter((v) => v !== a && !inStory.has(v));
  // Close lists are ordered nearest first: take from the head (shuffled within it), else shuffle all.
  pool = close ? [...rng.shuffle(pool.slice(0, 4)), ...rng.shuffle(pool.slice(4))] : rng.shuffle(pool);
  const values: FactValue[] = [a, ...intr.map((f) => f.value)];
  const gen: OptionKind[] = ['correct', ...intr.map(() => 'intrusion' as const)];
  for (const v of pool) {
    if (values.length >= 4) break;
    values.push(v);
    gen.push('plausible');
  }
  if (values.length < 4) return null;
  return { values, gen, structure: 'pool' };
}

// ── Entry point ──────────────────────────────────────────────────────────────

/** Build the 4 options for a question about `target`. Null = try again with another draw. */
export function buildOptions(
  target: Fact,
  story: Story,
  spec: LevelSpec,
  lang: Lang,
  rng: Rng,
): { options: Option[]; structure: Question['structure'] } | null {
  const cands = rng.shuffle(intrusionCandidates(target, story));
  let n = 0;
  if (cands.length >= 1 && rng.bool(spec.intrusionP)) n = 1;
  if (n === 1 && cands.length >= 2 && rng.bool(spec.twoIntrusionP)) n = 2;
  const intr = cands.slice(0, n);

  let built: Built | null;
  if (SCALAR.includes(target.group)) built = buildScalar(target, intr, spec, rng);
  else if (target.group === 'wind') built = buildWind(target, intr, spec, rng);
  else if (EDIT.includes(target.group)) built = buildEdit(target, intr, spec, rng);
  else built = buildPool(target, intr, spec, rng, story);
  if (!built) return null;

  const options: Option[] = [];
  for (let k = 0; k < built.values.length; k++) {
    const value = built.values[k]!;
    if (k > 0 && value === target.value) return null;
    const core = formatCore(target.group, value, lang);
    const label = optionLabel(target.group, value, lang);
    let kind: OptionKind = built.gen[k]!;
    let sourceFact: Option['sourceFact'];
    if (k > 0) {
      // Classify by what the story really says: a value of the same group
      // written elsewhere in the story is an intrusion, whatever made it.
      const src = story.facts.find((f) => f.id !== target.id && f.group === target.group && f.value === value);
      if (src) {
        kind = 'intrusion';
        sourceFact = src.id;
      } else if (kind === 'intrusion') {
        throw new Error('intrusion without a source fact');
      }
    }
    options.push({ label, core, value, kind, ...(sourceFact ? { sourceFact } : {}) });
  }
  if (new Set(options.map((o) => o.label)).size !== options.length) return null;
  if (options.length !== 4) return null;
  return { options, structure: built.structure };
}

