// Seeded generators for the verbal bank. Same seed → same items, always.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { digitWord, makeDigitSequence } from '@/read-back-drill/digits';
import { CAPITALS, SPELL_WORDS_BY_LOAD, WEEKDAYS_EN, WEEKDAYS_TH, WEEKDAY_ALIASES } from './data';
import type { AnswerInput, SpeechPart, VerbalItem, VerbalKind, VerbalLoad, VerbalOptions } from './types';

export const ALL_VERBAL_KINDS: readonly VerbalKind[] = [
  'spellBack',
  'teenTimes',
  'twoByOne',
  'digitsBack',
  'dayArith',
  'capital',
  'timeArith',
];

export const VERBAL_KIND_LABELS: Record<VerbalKind, { th: string; en: string }> = {
  spellBack: { th: 'สะกดคำย้อนหลัง', en: 'Spell backward' },
  teenTimes: { th: 'คูณ 11–19 × 11–19', en: 'Teen × teen' },
  twoByOne: { th: 'คูณ 2 หลัก × 1 หลัก', en: '2-digit × 1-digit' },
  digitsBack: { th: 'ทวนตัวเลขย้อนหลัง', en: 'Digits backward' },
  dayArith: { th: 'นับวันในสัปดาห์', en: 'Day arithmetic' },
  capital: { th: 'เมืองหลวง', en: 'Capitals' },
  timeArith: { th: 'บวกลบเวลา', en: 'Time arithmetic' },
};

/** Loads each kind can be asked at (lowest → highest). */
export const KIND_LOADS: Record<VerbalKind, readonly VerbalLoad[]> = {
  spellBack: [1, 2, 3],
  teenTimes: [2, 3],
  twoByOne: [1, 2],
  digitsBack: [1, 2, 3],
  dayArith: [1, 2, 3],
  capital: [1, 2],
  timeArith: [2, 3],
};

/** The requested load clamped into what the kind supports. */
export function effectiveLoad(kind: VerbalKind, load: VerbalLoad): VerbalLoad {
  const loads = KIND_LOADS[kind];
  if (loads.includes(load)) return load;
  return load < loads[0]! ? loads[0]! : loads[loads.length - 1]!;
}

/** Digits backward: number of digits per load (SIAP example "9381" = 4). */
export const DIGITS_BY_LOAD: Record<VerbalLoad, number> = { 1: 4, 2: 5, 3: 6 };

/** Day arithmetic offsets per load. Multiples of 7 are left out (same weekday = giveaway). */
export const DAY_OFFSETS_BY_LOAD: Record<VerbalLoad, readonly number[]> = {
  1: [2, 3],
  2: [2, 3, 4, 5, 6],
  3: [8, 9, 10, 11, 12, 13],
};

// ── answer normalisation ──────────────────────────────────────────────────────

/** Canonical form of a typed answer, per input type. */
export function normalizeAnswer(raw: string, input: AnswerInput): string {
  const s = raw.trim();
  switch (input) {
    case 'digits':
      return s.replace(/\D/g, '');
    case 'letters':
      return s.toUpperCase().replace(/[^A-Z]/g, '');
    case 'time': {
      const d = s.replace(/\D/g, '');
      return d.length === 3 ? '0' + d : d;
    }
    case 'text':
      return s
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // strip Latin accents (Brasília → brasilia)
        .toLowerCase()
        .replace(/^(the|วัน)\s*/, '')
        .replace(/[\s.,'’\-ฯ]/g, '');
  }
}

/** True when the typed answer is one of the accepted answers. */
export function gradeTyped(item: VerbalItem, typed: string): boolean {
  const n = normalizeAnswer(typed, item.input);
  return n.length > 0 && item.accept.includes(n);
}

const acceptAll = (input: AnswerInput, values: string[]) =>
  Array.from(new Set(values.map((v) => normalizeAnswer(v, input)).filter((v) => v.length > 0)));

// ── spoken numbers / clock ────────────────────────────────────────────────────

const pad2 = (n: number) => String(n).padStart(2, '0');
const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];
function enNumber(n: number): string {
  if (n < 20) return EN_ONES[n]!;
  const t = EN_TENS[Math.floor(n / 10)]!;
  return n % 10 ? `${t}-${EN_ONES[n % 10]}` : t;
}

/** A 24-hour time read the radio way: "fourteen forty", "zero nine zero five", "14 นาฬิกา 40 นาที". */
export function clockSpoken(h: number, m: number, lang: 'th' | 'en'): string {
  if (lang === 'th') return m ? `${h} นาฬิกา ${m} นาที` : `${h} นาฬิกา`;
  const hh = h < 10 ? `zero ${EN_ONES[h]}` : enNumber(h);
  const mm = m === 0 ? 'hundred' : m < 10 ? `zero ${EN_ONES[m]}` : enNumber(m);
  return `${hh} ${mm}`;
}

function durationText(mins: number, lang: 'th' | 'en'): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const parts: string[] = [];
  if (lang === 'th') {
    if (h) parts.push(`${h} ชั่วโมง`);
    if (m) parts.push(`${m} นาที`);
  } else {
    if (h) parts.push(`${h} hour${h > 1 ? 's' : ''}`);
    if (m) parts.push(`${m} minute${m > 1 ? 's' : ''}`);
  }
  return parts.join(' ');
}

const same = (text: string, lang: 'th' | 'en'): SpeechPart[] => [{ text, lang }];

// ── generators ────────────────────────────────────────────────────────────────

function spellBack(rng: Rng, load: VerbalLoad): VerbalItem {
  const word = rng.pick(SPELL_WORDS_BY_LOAD[load]);
  const rev = word.toUpperCase().split('').reverse();
  return {
    kind: 'spellBack',
    load,
    prompt: { th: `สะกดคำ "${word.toUpperCase()}" ย้อนหลัง`, en: `Spell "${word.toUpperCase()}" backward` },
    speech: {
      th: [
        { text: 'สะกดคำ', lang: 'th' },
        { text: word, lang: 'en' },
        { text: 'ย้อนหลัง', lang: 'th' },
      ],
      en: [{ text: `Spell ${word} backward`, lang: 'en' }],
    },
    spokenAnswer: { th: same(rev.join(', '), 'en'), en: same(rev.join(', '), 'en') },
    answer: { th: rev.join(' '), en: rev.join(' ') },
    accept: acceptAll('letters', [rev.join('')]),
    input: 'letters',
    key: `spell:${word}`,
  };
}

function times(kind: 'teenTimes' | 'twoByOne', a: number, b: number, load: VerbalLoad): VerbalItem {
  const r = a * b;
  return {
    kind,
    load,
    prompt: { th: `${a} × ${b} เท่ากับเท่าไร`, en: `What is ${a} times ${b}?` },
    speech: { th: same(`${a} คูณ ${b} เท่ากับเท่าไร`, 'th'), en: same(`What is ${a} times ${b}?`, 'en') },
    spokenAnswer: { th: same(String(r), 'th'), en: same(String(r), 'en') },
    answer: { th: String(r), en: String(r) },
    accept: [String(r)],
    input: 'digits',
    key: `${kind}:${Math.min(a, b)}x${Math.max(a, b)}`,
  };
}

function teenTimes(rng: Rng, load: VerbalLoad): VerbalItem {
  return times('teenTimes', rng.int(11, 20), rng.int(11, 20), load);
}

function twoByOne(rng: Rng, load: VerbalLoad): VerbalItem {
  let a = rng.int(12, load === 1 ? 50 : 100);
  while (a % 10 === 0) a = rng.int(12, load === 1 ? 50 : 100);
  return times('twoByOne', a, rng.int(3, 10), load);
}

function digitsBack(rng: Rng, load: VerbalLoad): VerbalItem {
  const ds = makeDigitSequence(DIGITS_BY_LOAD[load], () => rng.next());
  const rev = [...ds].reverse();
  const say = (xs: string[], lang: 'th' | 'en') => xs.map((d) => digitWord(d, lang)).join(' ');
  return {
    kind: 'digitsBack',
    load,
    prompt: { th: `ทวนตัวเลขย้อนหลัง: ${ds.join(' ')}`, en: `Repeat backward: ${ds.join(' ')}` },
    speech: {
      th: [{ text: `ทวนตัวเลขย้อนหลัง ${say(ds, 'th')}`, lang: 'th' }],
      en: [{ text: `Repeat the following numbers backward: ${say(ds, 'en')}`, lang: 'en' }],
    },
    spokenAnswer: { th: same(say(rev, 'th'), 'th'), en: same(say(rev, 'en'), 'en') },
    answer: { th: rev.join(' '), en: rev.join(' ') },
    accept: [rev.join('')],
    input: 'digits',
    key: `digits:${ds.join('')}`,
  };
}

/** Weekday index `n` days before (past) or after `today`. */
export function shiftWeekday(today: number, n: number, past: boolean): number {
  return (((today + (past ? -n : n)) % 7) + 7) % 7;
}

function dayArith(rng: Rng, load: VerbalLoad, today: number): VerbalItem {
  const n = rng.pick(DAY_OFFSETS_BY_LOAD[load]);
  const past = rng.bool();
  const d = shiftWeekday(today, n, past);
  const th = past ? `${n} วันที่แล้วเป็นวันอะไร` : `อีก ${n} วันจะเป็นวันอะไร`;
  const en = past ? `What day was it ${n} days ago?` : `What day will it be in ${n} days?`;
  return {
    kind: 'dayArith',
    load,
    prompt: { th, en },
    speech: { th: same(th, 'th'), en: same(en, 'en') },
    spokenAnswer: { th: same(`วัน${WEEKDAYS_TH[d]}`, 'th'), en: same(WEEKDAYS_EN[d]!, 'en') },
    answer: { th: `วัน${WEEKDAYS_TH[d]}`, en: WEEKDAYS_EN[d]! },
    accept: acceptAll('text', [WEEKDAYS_EN[d]!, WEEKDAYS_TH[d]!, ...WEEKDAY_ALIASES[d]!]),
    input: 'text',
    key: `day:${today}:${past ? '-' : '+'}${n}`,
  };
}

function capital(rng: Rng, load: VerbalLoad): VerbalItem {
  const c = rng.pick(CAPITALS);
  const th = `เมืองหลวงของ${c.countryTh}คือเมืองอะไร`;
  const en = `What is the capital of ${c.countryEn}?`;
  return {
    kind: 'capital',
    load,
    prompt: { th, en },
    speech: { th: same(th, 'th'), en: same(en, 'en') },
    spokenAnswer: { th: same(c.capitalTh, 'th'), en: same(c.capitalEn, 'en') },
    answer: { th: `${c.capitalTh} (${c.capitalEn})`, en: c.capitalEn },
    accept: acceptAll('text', [c.capitalEn, c.capitalTh, ...(c.aliases ?? [])]),
    input: 'text',
    key: `capital:${c.countryEn}`,
  };
}

/** Build a time question from explicit numbers (exported for tests). */
export function timeItem(h: number, m: number, deltaMin: number, past: boolean, load: VerbalLoad): VerbalItem {
  const total = (((h * 60 + m + (past ? -deltaMin : deltaMin)) % 1440) + 1440) % 1440;
  const rh = Math.floor(total / 60);
  const rm = total % 60;
  const hhmm = `${pad2(h)}:${pad2(m)}`;
  const ans = `${pad2(rh)}:${pad2(rm)}`;
  const th = past
    ? `ตอนนี้ ${hhmm} เมื่อ ${durationText(deltaMin, 'th')}ที่แล้วเป็นเวลาเท่าไร`
    : `ตอนนี้ ${hhmm} อีก ${durationText(deltaMin, 'th')}จะเป็นเวลาเท่าไร`;
  const en = past
    ? `It is ${hhmm}. What time was it ${durationText(deltaMin, 'en')} ago?`
    : `It is ${hhmm}. What time will it be in ${durationText(deltaMin, 'en')}?`;
  const thSpoken = past
    ? `ตอนนี้ ${clockSpoken(h, m, 'th')} เมื่อ ${durationText(deltaMin, 'th')} ที่แล้ว เป็นเวลาเท่าไร`
    : `ตอนนี้ ${clockSpoken(h, m, 'th')} อีก ${durationText(deltaMin, 'th')} จะเป็นเวลาเท่าไร`;
  const enSpoken = past
    ? `It is ${clockSpoken(h, m, 'en')}. What time was it ${durationText(deltaMin, 'en')} ago?`
    : `It is ${clockSpoken(h, m, 'en')}. What time will it be in ${durationText(deltaMin, 'en')}?`;
  return {
    kind: 'timeArith',
    load,
    prompt: { th, en },
    speech: { th: same(thSpoken, 'th'), en: same(enSpoken, 'en') },
    spokenAnswer: { th: same(clockSpoken(rh, rm, 'th'), 'th'), en: same(clockSpoken(rh, rm, 'en'), 'en') },
    answer: { th: ans, en: ans },
    accept: [ans.replace(':', '')],
    input: 'time',
    key: `time:${hhmm}${past ? '-' : '+'}${deltaMin}`,
  };
}

function timeArith(rng: Rng, load: VerbalLoad): VerbalItem {
  const h = rng.int(6, 23);
  const past = rng.bool();
  if (load <= 2) {
    // 15–55 min, always crossing the hour (that is the part that takes thought).
    // Future: m + delta ≥ 60 needs m ≥ 5; past: m − delta < 0 needs m ≤ 50.
    const m = past ? rng.int(0, 11) * 5 : rng.int(1, 12) * 5;
    const lo = Math.max(3, past ? m / 5 + 1 : (60 - m) / 5);
    const delta = rng.int(lo, 12) * 5;
    return timeItem(h, m, delta, past, load);
  }
  // Load 3: 1 h 05 – 2 h 55.
  const m = rng.int(0, 12) * 5;
  return timeItem(h, m, 60 * rng.int(1, 3) + rng.int(1, 12) * 5, past, load);
}

/** One item of the given kind at the given (clamped) load. */
export function makeKindItem(rng: Rng, kind: VerbalKind, load: VerbalLoad, today: number): VerbalItem {
  const l = effectiveLoad(kind, load);
  switch (kind) {
    case 'spellBack':
      return spellBack(rng, l);
    case 'teenTimes':
      return teenTimes(rng, l);
    case 'twoByOne':
      return twoByOne(rng, l);
    case 'digitsBack':
      return digitsBack(rng, l);
    case 'dayArith':
      return dayArith(rng, l, today);
    case 'capital':
      return capital(rng, l);
    case 'timeArith':
      return timeArith(rng, l);
  }
}

/** One item from the allowed kinds. */
export function makeVerbalItem(rng: Rng, opts: VerbalOptions = {}): VerbalItem {
  const kinds = opts.kinds && opts.kinds.length ? opts.kinds : ALL_VERBAL_KINDS;
  return makeKindItem(rng, rng.pick(kinds), opts.load ?? 1, opts.today ?? 0);
}

/**
 * A deterministic session of `n` items. Kinds come from a shuffle bag (each kind
 * equally often, never the same kind twice in a row when there are ≥ 2 kinds) and
 * no question repeats. `optsAt(i)` lets a caller ramp the load across the session.
 */
export function makeVerbalSequence(
  seed: number,
  n: number,
  optsAt: VerbalOptions | ((i: number) => VerbalOptions) = {},
): VerbalItem[] {
  const rng = makeRng(seed);
  const at = typeof optsAt === 'function' ? optsAt : () => optsAt;
  const out: VerbalItem[] = [];
  const seen = new Set<string>();
  let bag: VerbalKind[] = [];
  let prevKind: VerbalKind | null = null;
  for (let i = 0; i < n; i++) {
    const o = at(i);
    const kinds = o.kinds && o.kinds.length ? o.kinds : ALL_VERBAL_KINDS;
    let item: VerbalItem | null = null;
    let dupes = 0;
    for (let attempt = 0; attempt < 80 && !item; attempt++) {
      if (bag.length === 0) bag = rng.shuffle([...kinds]);
      let idx = 0;
      if (kinds.length > 1 && bag[0] === prevKind) idx = bag.length > 1 ? 1 : -1;
      if (idx < 0) {
        bag = rng.shuffle([...kinds]);
        continue;
      }
      const kind = bag[idx]!;
      const cand = makeKindItem(makeRng(seed ^ Math.imul(i * 128 + attempt + 1, 0x9e3779b1)), kind, o.load ?? 1, o.today ?? 0);
      if (seen.has(cand.key)) {
        // This kind has (nearly) run out of fresh items at this load: skip it this round.
        if (++dupes >= 8) {
          bag.splice(idx, 1);
          dupes = 0;
        }
        continue;
      }
      bag.splice(idx, 1);
      item = cand;
    }
    if (!item) throw new Error(`verbal bank: no fresh item at ${i} (seed ${seed})`);
    seen.add(item.key);
    prevKind = item.kind;
    out.push(item);
  }
  return out;
}
