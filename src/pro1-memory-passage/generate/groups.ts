// Value groups for the memory passage: how each kind of fact is drawn,
// written, and how near / far look-alike values are made for distractors.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { FactValue, Group, SlotSpec } from '../types';

export type Closeness = 'far' | 'near' | 'close';

// ---- pools -------------------------------------------------------------------

export const FIRST_NAMES = [
  'Anan', 'Somchai', 'Krit', 'Nattapong', 'Pim', 'Malee', 'Siriporn', 'Wanida', 'Kanya', 'Prasert',
  'Ratana', 'Suda', 'Thanakorn', 'Napat', 'Chalerm', 'Sarah', 'David', 'Maria', 'Kenji', 'Laura',
  'Peter', 'Hannah', 'Rajesh', 'Emma', 'Lucas', 'Mei', 'Omar', 'Julia', 'Daniel', 'Yuki',
] as const;

export const LAST_NAMES = [
  'Wongsa', 'Boonmee', 'Srisuk', 'Chaiyaporn', 'Thongdee', 'Kittisak', 'Rattanakul', 'Suksawat', 'Phromma',
  'Saengthong', 'Collins', 'Tanaka', 'Fischer', 'Moreno', 'Patel', 'Becker', 'Nguyen', 'Hughes', 'Silva',
  'Kowalski', 'Lindqvist', 'Okafor', 'Jensen', 'Martin', 'Yamamoto', 'Sato', 'Brennan', 'Ferrari',
] as const;

export type City = { name: string; region: string; dom: boolean };

export const CITIES: City[] = [
  { name: 'Chiang Mai', region: 'th-north', dom: true },
  { name: 'Chiang Rai', region: 'th-north', dom: true },
  { name: 'Phitsanulok', region: 'th-north', dom: true },
  { name: 'Udon Thani', region: 'th-northeast', dom: true },
  { name: 'Khon Kaen', region: 'th-northeast', dom: true },
  { name: 'Ubon Ratchathani', region: 'th-northeast', dom: true },
  { name: 'Phuket', region: 'th-south', dom: true },
  { name: 'Krabi', region: 'th-south', dom: true },
  { name: 'Hat Yai', region: 'th-south', dom: true },
  { name: 'Surat Thani', region: 'th-south', dom: true },
  { name: 'Trang', region: 'th-south', dom: true },
  { name: 'Tokyo', region: 'east-asia', dom: false },
  { name: 'Osaka', region: 'east-asia', dom: false },
  { name: 'Seoul', region: 'east-asia', dom: false },
  { name: 'Taipei', region: 'east-asia', dom: false },
  { name: 'Hong Kong', region: 'east-asia', dom: false },
  { name: 'Singapore', region: 'se-asia', dom: false },
  { name: 'Jakarta', region: 'se-asia', dom: false },
  { name: 'Manila', region: 'se-asia', dom: false },
  { name: 'Hanoi', region: 'se-asia', dom: false },
  { name: 'Delhi', region: 'south-asia', dom: false },
  { name: 'Kolkata', region: 'south-asia', dom: false },
  { name: 'Kathmandu', region: 'south-asia', dom: false },
  { name: 'London', region: 'europe', dom: false },
  { name: 'Paris', region: 'europe', dom: false },
  { name: 'Frankfurt', region: 'europe', dom: false },
  { name: 'Zurich', region: 'europe', dom: false },
  { name: 'Copenhagen', region: 'europe', dom: false },
  { name: 'Sydney', region: 'oceania', dom: false },
  { name: 'Melbourne', region: 'oceania', dom: false },
  { name: 'Perth', region: 'oceania', dom: false },
];

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export const COLOURS: { name: string; family: string }[] = [
  { name: 'red', family: 'warm' },
  { name: 'orange', family: 'warm' },
  { name: 'yellow', family: 'warm' },
  { name: 'pink', family: 'warm' },
  { name: 'blue', family: 'cool' },
  { name: 'green', family: 'cool' },
  { name: 'purple', family: 'cool' },
  { name: 'white', family: 'neutral' },
  { name: 'grey', family: 'neutral' },
  { name: 'black', family: 'neutral' },
  { name: 'silver', family: 'neutral' },
];

const GATE_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEAT_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'];

// ---- numeric groups ----------------------------------------------------------

type NumDef = { min: number; max: number; step: number; lo: number; hi: number };

/** Default range and absolute limits per numeric group. */
const NUM: Partial<Record<Group, NumDef>> = {
  time: { min: 360, max: 1320, step: 5, lo: 0, hi: 1435 },
  countS: { min: 3, max: 30, step: 1, lo: 2, hi: 99 },
  countL: { min: 110, max: 480, step: 1, lo: 100, hi: 99_999 },
  moneyS: { min: 50, max: 900, step: 10, lo: 10, hi: 9_990 },
  moneyL: { min: 120_000, max: 480_000, step: 1_000, lo: 10_000, hi: 9_990_000 },
  moneyM: { min: 600, max: 4_800, step: 50, lo: 100, hi: 9_950 },
  percent: { min: 5, max: 95, step: 1, lo: 2, hi: 99 },
  minutes: { min: 10, max: 95, step: 5, lo: 5, hi: 175 },
  seconds: { min: 60, max: 180, step: 5, lo: 20, hi: 295 },
  km: { min: 10, max: 450, step: 1, lo: 2, hi: 990 },
  kg: { min: 7, max: 30, step: 1, lo: 2, hi: 60 },
  temp: { min: 22, max: 36, step: 1, lo: 10, hi: 42 },
  year: { min: 2027, max: 2035, step: 1, lo: 2026, hi: 2040 },
  age: { min: 35, max: 55, step: 5, lo: 25, hi: 65 },
  room: { min: 201, max: 899, step: 1, lo: 101, hi: 999 },
  flight: { min: 102, max: 989, step: 1, lo: 100, hi: 999 },
};

export function isNumeric(g: Group): boolean {
  return NUM[g] !== undefined;
}

export function numRange(slot: Pick<SlotSpec, 'g' | 'min' | 'max' | 'step'>): NumDef {
  const d = NUM[slot.g]!;
  return { ...d, min: slot.min ?? d.min, max: slot.max ?? d.max, step: slot.step ?? d.step };
}

const comma = (n: number) => n.toLocaleString('en-US');

export function hm(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Parse "HH:MM" to minutes after midnight. */
export function toMin(s: string): number {
  const [h, m] = s.split(':').map(Number);
  return h! * 60 + m!;
}

export function formatValue(g: Group, v: FactValue): string {
  if (typeof v === 'string') return v;
  switch (g) {
    case 'time':
      return hm(v);
    case 'moneyS':
    case 'moneyL':
      return `${comma(v)} baht`;
    case 'moneyM':
      return `${comma(v)} million baht`;
    case 'percent':
      return `${v}%`;
    case 'minutes':
      return `${v} minutes`;
    case 'seconds':
      return `${v} seconds`;
    case 'km':
      return `${v} km`;
    case 'kg':
      return `${v} kg`;
    case 'temp':
      return `${v}°C`;
    case 'flight':
      return `TG ${v}`;
    case 'year':
    case 'age':
    case 'room':
      return String(v);
    default:
      return comma(v);
  }
}

// ---- drawing a passage value ---------------------------------------------------

function drawNum(r: NumDef, rng: Rng): number {
  const n = Math.floor((r.max - r.min) / r.step);
  return r.min + rng.int(0, n + 1) * r.step;
}

export function drawValue(slot: SlotSpec, rng: Rng): FactValue {
  switch (slot.g) {
    case 'name':
      return `${rng.pick(FIRST_NAMES)} ${rng.pick(LAST_NAMES)}`;
    case 'place': {
      const scope = slot.scope ?? 'any';
      const pool = CITIES.filter((c) => scope === 'any' || (scope === 'dom') === c.dom);
      return rng.pick(pool).name;
    }
    case 'day':
      return rng.pick(DAYS);
    case 'colour':
      return rng.pick(COLOURS).name;
    case 'gate':
      return `${rng.pick(GATE_LETTERS)}${rng.int(1, 31)}`;
    case 'seat':
      return `${rng.int(3, 46)}${rng.pick(SEAT_LETTERS)}`;
    default:
      return drawNum(numRange(slot), rng);
  }
}

/**
 * True when two passage values of one group would be confusable as facts:
 * equal, numbers closer than one step (times: 10 min), or names sharing a
 * first or last name.
 */
export function clash(g: Group, a: FactValue, b: FactValue): boolean {
  if (g === 'name') {
    const [fa, la] = String(a).split(' ');
    const [fb, lb] = String(b).split(' ');
    return fa === fb || la === lb;
  }
  if (typeof a === 'number' && typeof b === 'number') {
    if (g === 'time') return Math.abs(a - b) < 10;
    return a === b;
  }
  return String(a).toLowerCase() === String(b).toLowerCase();
}

// ---- look-alike values for distractors -------------------------------------------

/**
 * A numeric look-alike: a distance window per closeness, then a random
 * candidate inside the plausible range (so two "far" values rarely coincide).
 *
 * | closeness | time        | other numbers                      |
 * | close     | 5–10 min    | 1 step … max(1 step, 6%)           |
 * | near      | 10–25 min   | max(2 steps, 6%) … max(+2 steps, 18%) |
 * | far       | 60–180 min  | max(4 steps, 30%) … max(+6 steps, 80%) |
 */
function numericAlt(slot: SlotSpec, v: number, c: Closeness, rng: Rng): number | null {
  if (slot.g === 'flight') return null;
  const r = numRange(slot);
  const st = r.step;
  const snap = (x: number) => Math.round(x / st) * st;
  let dMin: number;
  let dMax: number;
  let lo: number;
  let hi: number;
  if (slot.g === 'time') {
    [dMin, dMax] = c === 'far' ? [60, 180] : c === 'near' ? [10, 25] : [5, 10];
    lo = Math.max(0, r.min - 240);
    hi = Math.min(1435, r.max + 240);
  } else {
    if (c === 'far') {
      dMin = Math.max(4 * st, snap(v * 0.3));
      dMax = Math.max(dMin + 6 * st, snap(v * 0.8));
    } else if (c === 'near') {
      dMin = Math.max(2 * st, snap(v * 0.06));
      dMax = Math.max(dMin + 2 * st, snap(v * 0.18));
    } else {
      dMin = st;
      dMax = Math.max(st, snap(v * 0.06));
    }
    const pad = Math.max(r.max - r.min, 4 * st);
    lo = Math.max(r.lo, r.min - pad);
    hi = Math.min(r.hi, r.max + pad);
  }
  const cands: number[] = [];
  for (let d = Math.ceil(dMin / st) * st; d <= dMax; d += st) {
    if (v - d >= lo) cands.push(v - d);
    if (v + d <= hi) cands.push(v + d);
  }
  return cands.length ? rng.pick(cands) : null;
}

function flightAlt(v: number, c: Closeness, rng: Rng): number | null {
  const digits = String(v).split('').map(Number);
  if (c === 'close') {
    const last = digits[2]!;
    const nl = last + (rng.bool() ? 1 : -1) * rng.int(1, 3);
    if (nl < 0 || nl > 9) return null;
    return digits[0]! * 100 + digits[1]! * 10 + nl;
  }
  if (c === 'near') {
    if (rng.bool() && digits[1] !== digits[2]) return digits[0]! * 100 + digits[2]! * 10 + digits[1]!;
    const mid = (digits[1]! + rng.int(1, 9)) % 10;
    return digits[0]! * 100 + mid * 10 + digits[2]!;
  }
  const first = ((digits[0]! - 1 + rng.int(2, 8)) % 9) + 1;
  return first * 100 + rng.int(0, 100);
}

function nameAlt(v: string, c: Closeness, rng: Rng): string {
  const [f, l] = v.split(' ') as [string, string];
  const otherF = () => rng.pick(FIRST_NAMES.filter((x) => x !== f));
  const otherL = () => rng.pick(LAST_NAMES.filter((x) => x !== l));
  if (c === 'close') return `${f} ${otherL()}`;
  if (c === 'near') return rng.bool() ? `${f} ${otherL()}` : `${otherF()} ${l}`;
  return `${otherF()} ${otherL()}`;
}

function placeAlt(v: string, c: Closeness, rng: Rng): string | null {
  const me = CITIES.find((x) => x.name === v);
  if (!me) return null;
  const pool = CITIES.filter((x) => x.name !== v && (c === 'far' ? x.region !== me.region : x.region === me.region));
  return pool.length ? rng.pick(pool).name : null;
}

function dayAlt(v: string, c: Closeness, rng: Rng): string {
  const i = DAYS.indexOf(v as (typeof DAYS)[number]);
  const d = c === 'far' ? rng.int(2, 4) : 1;
  return DAYS[(i + (rng.bool() ? d : 7 - d)) % 7]!;
}

function colourAlt(v: string, c: Closeness, rng: Rng): string | null {
  const me = COLOURS.find((x) => x.name === v);
  if (!me) return null;
  const pool = COLOURS.filter((x) => x.name !== v && (c === 'far' ? x.family !== me.family : x.family === me.family));
  return pool.length ? rng.pick(pool).name : null;
}

function gateAlt(v: string, c: Closeness, rng: Rng): string | null {
  const L = v[0]!;
  const n = Number(v.slice(1));
  const li = GATE_LETTERS.indexOf(L);
  if (c === 'close') {
    const m = n + (rng.bool() ? 1 : -1);
    return m >= 1 ? `${L}${m}` : `${L}${n + 1}`;
  }
  if (c === 'near') {
    if (rng.bool()) {
      const m = n + (rng.bool() ? 1 : -1) * rng.int(2, 5);
      return m >= 1 ? `${L}${m}` : null;
    }
    const nl = GATE_LETTERS[li + (li > 0 && rng.bool() ? -1 : 1)] ?? GATE_LETTERS[li - 1]!;
    return `${nl}${n}`;
  }
  const farL = GATE_LETTERS.filter((_, i) => Math.abs(i - li) >= 2);
  let m = rng.int(1, 31);
  if (Math.abs(m - n) < 4) m = ((n + 10) % 30) + 1;
  return `${rng.pick(farL)}${m}`;
}

function seatAlt(v: string, c: Closeness, rng: Rng): string | null {
  const row = Number(v.slice(0, -1));
  const L = v.slice(-1);
  const li = SEAT_LETTERS.indexOf(L);
  if (c === 'close') {
    const nl = SEAT_LETTERS[li + (li > 0 && rng.bool() ? -1 : 1)] ?? SEAT_LETTERS[li - 1]!;
    return `${row}${nl}`;
  }
  if (c === 'near') {
    const r2 = row + (rng.bool() ? 1 : -1) * rng.int(1, 4);
    return r2 >= 1 ? `${r2}${L}` : `${row + 2}${L}`;
  }
  const farLetters = SEAT_LETTERS.filter((_, i) => Math.abs(i - li) >= 3);
  let r2 = rng.int(3, 46);
  if (Math.abs(r2 - row) < 6) r2 = ((row + 15) % 43) + 3;
  return `${r2}${rng.pick(farLetters)}`;
}

/** A plausible value like `v` (not checked against the passage here). */
export function altValue(slot: SlotSpec, v: FactValue, c: Closeness, rng: Rng): FactValue | null {
  switch (slot.g) {
    case 'name':
      return nameAlt(String(v), c, rng);
    case 'place':
      return placeAlt(String(v), c, rng);
    case 'day':
      return dayAlt(String(v), c, rng);
    case 'colour':
      return colourAlt(String(v), c, rng);
    case 'gate':
      return gateAlt(String(v), c, rng);
    case 'seat':
      return seatAlt(String(v), c, rng);
    case 'flight':
      return flightAlt(Number(v), c, rng);
    default:
      return numericAlt(slot, Number(v), c, rng);
  }
}
