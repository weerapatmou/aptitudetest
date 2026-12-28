// Spoken drills from the captain interview (and the verbal questions asked
// during the Pro 3 joystick test): 2-digit multiplication, time arithmetic,
// spelling and digits backward, word lists, serial subtraction, headings and
// a memory grid. Seeded: same seed → same items.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { normalizeAnswer } from '@/shared/verbal/generate';
import type { AnswerInput, SpeechPart } from '@/shared/verbal/types';

export type DrillLang = 'th' | 'en';

export type DrillKind =
  | 'mul2'
  | 'timeBack'
  | 'timeChain'
  | 'spellBack'
  | 'nameBack'
  | 'digitsBack'
  | 'wordList'
  | 'serialSub'
  | 'heading'
  | 'memoryGrid';

export const DRILL_KINDS: readonly DrillKind[] = [
  'mul2',
  'timeBack',
  'timeChain',
  'spellBack',
  'digitsBack',
  'wordList',
  'serialSub',
  'heading',
  'memoryGrid',
  'nameBack',
];

export const DRILL_LABELS: Record<DrillKind, { th: string; ex: string }> = {
  mul2: { th: 'คูณ 2 หลัก × 2 หลัก', ex: '16 × 27' },
  timeBack: { th: 'ย้อนเวลา', ex: '9:17 ย้อน 1:36' },
  timeChain: { th: 'บวกลบเวลาต่อกัน', ex: '10:30 +35 +1:14 −12' },
  spellBack: { th: 'สะกดคำย้อนหลัง', ex: 'PASSENGER' },
  nameBack: { th: 'สะกดชื่อตัวเองย้อนหลัง', ex: 'ต้องใส่ชื่อก่อน' },
  digitsBack: { th: 'ทวนตัวเลขย้อนหลัง 7–9 ตัว', ex: '9 ตัว' },
  wordList: { th: 'ทวนคำ 5 คำตามลำดับ', ex: '5 คำ' },
  serialSub: { th: 'ลบเลขไปเรื่อย ๆ', ex: '150 ลบทีละ 7' },
  heading: { th: 'หันหน้าทิศไหน', ex: 'เหนือ → ขวา ×2 …' },
  memoryGrid: { th: 'จำตาราง 4×4 / 5×5', ex: 'แล้วคุยเรื่องอื่นคั่น' },
};

export type GridSpec = { size: number; cells: string[]; queries: number[] };

export type DrillItem = {
  kind: DrillKind;
  key: string;
  prompt: Record<DrillLang, string>;
  speech: Record<DrillLang, SpeechPart[]>;
  /** Display answer. */
  answer: string;
  /** Normalised accepted answers (for every kind except memoryGrid). */
  accept: string[];
  input: AnswerInput;
  /** The word to keep on screen even in listen-only mode (spelling kinds). */
  keepVisible?: string;
  grid?: GridSpec;
};

const acc = (input: AnswerInput, values: string[]) =>
  Array.from(new Set(values.map((v) => normalizeAnswer(v, input)).filter(Boolean)));

const th = (text: string): SpeechPart => ({ text, lang: 'th' });
const en = (text: string): SpeechPart => ({ text, lang: 'en' });

// ── numbers & time ───────────────────────────────────────────────────────────

function mul2(rng: Rng): DrillItem {
  let a = rng.int(12, 40);
  let b = rng.int(12, 40);
  if (a % 10 === 0) a += 3;
  if (b % 10 === 0) b += 7;
  const p = a * b;
  return {
    kind: 'mul2',
    key: `mul2:${Math.min(a, b)}x${Math.max(a, b)}`,
    prompt: { th: `${a} × ${b} เท่ากับเท่าไหร่`, en: `What is ${a} times ${b}?` },
    speech: { th: [th(`${a} คูณ ${b} ได้เท่าไหร่`)], en: [en(`What is ${a} times ${b}?`)] },
    answer: String(p),
    accept: acc('digits', [String(p)]),
    input: 'digits',
  };
}

const fmt = (mins: number) => {
  const m = ((mins % 1440) + 1440) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};
/** A time answer is accepted in 24-hour form and as the 12-hour clock reading. */
function timeAccept(mins: number): string[] {
  const m = ((mins % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  const h12 = h % 12 || 12;
  return acc('time', [`${h}${mm}`, `${h12}${mm}`]);
}
const thDur = (mins: number) => [Math.floor(mins / 60) && `${Math.floor(mins / 60)} ชั่วโมง`, mins % 60 && `${mins % 60} นาที`].filter(Boolean).join(' ');
const enDur = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h && `${h} hour${h > 1 ? 's' : ''}`, m && `${m} minute${m > 1 ? 's' : ''}`].filter(Boolean).join(' ');
};
const thClock = (mins: number) => {
  const [h, m] = fmt(mins).split(':').map(Number) as [number, number];
  return m ? `${h} นาฬิกา ${m} นาที` : `${h} นาฬิกาตรง`;
};

function timeBack(rng: Rng): DrillItem {
  const start = rng.int(6 * 60, 23 * 60);
  const dur = rng.int(1, 4) * 60 + rng.int(5, 60);
  const ans = start - dur;
  return {
    kind: 'timeBack',
    key: `timeBack:${start}-${dur}`,
    prompt: { th: `ตอนนี้ ${fmt(start)} ย้อนไป ${thDur(dur)} เป็นกี่โมง`, en: `It is ${fmt(start)} now. What time was it ${enDur(dur)} ago?` },
    speech: {
      th: [th(`ตอนนี้ ${thClock(start)} ย้อนไป ${thDur(dur)} เป็นกี่โมง`)],
      en: [en(`It is ${fmt(start)} now. What time was it ${enDur(dur)} ago?`)],
    },
    answer: fmt(ans),
    accept: timeAccept(ans),
    input: 'time',
  };
}

function timeChain(rng: Rng): DrillItem {
  let t = rng.int(7 * 12, 20 * 12) * 5; // 7:00–19:55 in 5-minute steps
  const start = t;
  const ops = [rng.int(15, 50), rng.int(1, 3) * 60 + rng.int(1, 59), -rng.int(5, 30)];
  const steps = rng.shuffle(ops);
  steps.forEach((o) => (t += o));
  const thOps = steps.map((o) => (o > 0 ? `บวก ${thDur(o)}` : `ลบ ${thDur(-o)}`)).join(' แล้ว');
  const enOps = steps.map((o) => (o > 0 ? `add ${enDur(o)}` : `subtract ${enDur(-o)}`)).join(', then ');
  return {
    kind: 'timeChain',
    key: `timeChain:${start}:${steps.join(',')}`,
    prompt: { th: `เริ่ม ${fmt(start)} ${thOps} เป็นกี่โมง`, en: `Start at ${fmt(start)}, ${enOps}. What time is it?` },
    speech: { th: [th(`เริ่มที่ ${thClock(start)} ${thOps} เป็นกี่โมง`)], en: [en(`Start at ${fmt(start)}. ${enOps}. What time is it?`)] },
    answer: fmt(t),
    accept: timeAccept(t),
    input: 'time',
  };
}

function serialSub(rng: Rng): DrillItem {
  const start = rng.int(100, 200);
  const step = rng.int(3, 10);
  const n = 4;
  const seq = Array.from({ length: n }, (_, i) => start - step * (i + 1));
  return {
    kind: 'serialSub',
    key: `serialSub:${start}-${step}`,
    prompt: { th: `เริ่มที่ ${start} ลบทีละ ${step} บอกผล ${n} ครั้ง`, en: `Start at ${start} and keep subtracting ${step}. Give the next ${n} numbers.` },
    speech: { th: [th(`เริ่มที่ ${start} ลบทีละ ${step} บอกผล ${n} ครั้ง`)], en: [en(`Start at ${start} and keep subtracting ${step}. Give me the next ${n} numbers.`)] },
    answer: seq.join(' '),
    accept: acc('digits', [seq.join('')]),
    input: 'digits',
  };
}

// ── words & digits ───────────────────────────────────────────────────────────

/** Words reported from captain interviews plus aviation words. */
export const SPELL_WORDS = [
  'PASSENGER', 'INTERNATIONAL', 'TOYOTA', 'AIRCRAFT', 'CAPTAIN', 'THAILAND', 'ENGINEER', 'DEPARTURE',
  'TURBULENCE', 'STOCKHOLM', 'BANGKOK', 'COCKPIT', 'LANDING', 'RUNWAY', 'ALTITUDE', 'HELICOPTER',
  'AIRPORT', 'WEATHER', 'CHECKLIST', 'GROUND', 'FUSELAGE', 'PROPELLER', 'HORIZON', 'COMPASS',
];

function spellWord(kind: 'spellBack' | 'nameBack', word: string): DrillItem {
  const w = word.toUpperCase().replace(/[^A-Z]/g, '');
  const rev = w.split('').reverse().join('');
  return {
    kind,
    key: `${kind}:${w}`,
    prompt: { th: `สะกดคำว่า ${w} ย้อนหลัง`, en: `Spell ${w} backward.` },
    speech: { th: [th('สะกดคำว่า'), en(w.toLowerCase()), th('ย้อนหลัง')], en: [en(`Spell ${w.toLowerCase()} backward.`)] },
    answer: rev.split('').join(' '),
    accept: acc('letters', [rev]),
    input: 'letters',
    keepVisible: w,
  };
}

function digitsBack(rng: Rng): DrillItem {
  const len = rng.int(7, 10);
  const ds: number[] = [];
  while (ds.length < len) {
    const d = rng.int(0, 10);
    if (d !== ds[ds.length - 1]) ds.push(d);
  }
  const said = ds.join(', ');
  const rev = [...ds].reverse().join('');
  return {
    kind: 'digitsBack',
    key: `digitsBack:${ds.join('')}`,
    prompt: { th: `ทวนตัวเลขย้อนหลัง: ${ds.join(' ')}`, en: `Repeat backward: ${ds.join(' ')}` },
    speech: { th: [th(`ทวนตัวเลขย้อนหลัง ${said}`)], en: [en(`Repeat these numbers backward. ${said}`)] },
    answer: rev.split('').join(' '),
    accept: acc('digits', [rev]),
    input: 'digits',
  };
}

const WORDS_TH = ['แมว', 'ปากกา', 'ทะเล', 'รถไฟ', 'ดอกไม้', 'นาฬิกา', 'ภูเขา', 'กาแฟ', 'หนังสือ', 'ร่ม', 'ช้าง', 'เมฆ', 'สะพาน', 'กระจก', 'ประตู', 'ส้ม', 'เก้าอี้', 'ดวงดาว', 'ถนน', 'แก้วน้ำ'];
const WORDS_EN = ['camera', 'river', 'pencil', 'garden', 'tiger', 'window', 'coffee', 'mountain', 'bridge', 'orange', 'candle', 'rocket', 'silver', 'island', 'ticket', 'market', 'jacket', 'cloud', 'lemon', 'violin'];

function wordList(rng: Rng): DrillItem {
  const idx = rng.shuffle(Array.from({ length: WORDS_TH.length }, (_, i) => i)).slice(0, 5);
  const t = idx.map((i) => WORDS_TH[i]!);
  const e = idx.map((i) => WORDS_EN[i]!);
  return {
    kind: 'wordList',
    key: `wordList:${idx.join('-')}`,
    prompt: { th: `ทวนคำตามลำดับ: ${t.join(' ')}`, en: `Repeat in order: ${e.join(' ')}` },
    speech: { th: [th(`ทวนคำต่อไปนี้ตามลำดับ ${t.join(', ')}`)], en: [en(`Repeat these words in order. ${e.join(', ')}`)] },
    answer: `${t.join(' ')} · ${e.join(' ')}`,
    accept: acc('text', [t.join(''), e.join('')]),
    input: 'text',
  };
}

// ── heading ──────────────────────────────────────────────────────────────────

const DIRS = [
  { th: 'ทิศเหนือ', en: 'north', alt: ['n', 'เหนือ'] },
  { th: 'ทิศตะวันออก', en: 'east', alt: ['e', 'ตะวันออก'] },
  { th: 'ทิศใต้', en: 'south', alt: ['s', 'ใต้'] },
  { th: 'ทิศตะวันตก', en: 'west', alt: ['w', 'ตะวันตก'] },
] as const;

type Turn = 'R' | 'L' | 'U';
const TURN_TH: Record<Turn, string> = { R: 'เลี้ยวขวา', L: 'เลี้ยวซ้าย', U: 'กลับหลังหัน' };
const TURN_EN: Record<Turn, string> = { R: 'turn right', L: 'turn left', U: 'turn around' };

/** Direction index after the turns (0 N, 1 E, 2 S, 3 W). */
export function applyTurns(start: number, turns: Turn[]): number {
  return turns.reduce((d, t) => (d + (t === 'R' ? 1 : t === 'L' ? 3 : 2)) % 4, start);
}

function heading(rng: Rng): DrillItem {
  const start = rng.int(0, 4);
  // Groups like "turn right twice" as the captains phrase it.
  const groups: { t: Turn; n: number }[] = [];
  const count = rng.int(2, 4);
  for (let i = 0; i < count; i++) {
    const t: Turn = rng.pick(['R', 'L', 'R', 'L', 'U'] as const);
    const prev = groups[groups.length - 1];
    const n = t === 'U' ? 1 : rng.int(1, 4);
    if (prev && prev.t === t) prev.n += n;
    else groups.push({ t, n });
  }
  const turns = groups.flatMap((g) => Array<Turn>(g.n).fill(g.t));
  const end = DIRS[applyTurns(start, turns)]!;
  const thSteps = groups.map((g) => (g.t === 'U' ? TURN_TH.U : `${TURN_TH[g.t]} ${g.n} ครั้ง`)).join(' ');
  const enSteps = groups.map((g) => (g.t === 'U' ? TURN_EN.U : `${TURN_EN[g.t]} ${g.n === 1 ? 'once' : g.n === 2 ? 'twice' : `${g.n} times`}`)).join(', ');
  const s = DIRS[start]!;
  return {
    kind: 'heading',
    key: `heading:${start}:${groups.map((g) => g.t + g.n).join('')}`,
    prompt: { th: `หันหน้าไป${s.th} ${thSteps} ตอนนี้หันหน้าไปทิศไหน`, en: `You face ${s.en}. ${enSteps}. Which way are you facing?` },
    speech: { th: [th(`หันหน้าไป${s.th} ${thSteps} ตอนนี้หันหน้าไปทิศไหน`)], en: [en(`You are facing ${s.en}. ${enSteps}. Which way are you facing now?`)] },
    answer: `${end.th} (${end.en})`,
    accept: acc('text', [end.th, end.en, ...end.alt]),
    input: 'text',
  };
}

// ── memory grid ──────────────────────────────────────────────────────────────

const GRID_CHARS = 'ABCDEFGHJKLMNPRSTUVWXYZ23456789'.split('');
export const colLabel = (c: number) => String.fromCharCode(65 + c);

function memoryGrid(rng: Rng): DrillItem {
  const size = rng.bool(0.6) ? 4 : 5;
  const cells = Array.from({ length: size * size }, () => rng.pick(GRID_CHARS));
  const queries = rng.shuffle(Array.from({ length: size * size }, (_, i) => i)).slice(0, 4);
  const where = (i: number) => `${colLabel(i % size)}${Math.floor(i / size) + 1}`;
  return {
    kind: 'memoryGrid',
    key: `grid:${cells.join('')}`,
    prompt: { th: `จำตาราง ${size}×${size} ให้ได้มากที่สุด`, en: `Memorise the ${size}×${size} grid.` },
    speech: { th: [th(`จำตารางนี้ให้ได้มากที่สุด`)], en: [en('Memorise this grid.')] },
    answer: queries.map((q) => `${where(q)} = ${cells[q]}`).join(' · '),
    accept: [],
    input: 'letters',
    grid: { size, cells, queries },
  };
}

export function gridCellLabel(g: GridSpec, i: number): string {
  return `${colLabel(i % g.size)}${Math.floor(i / g.size) + 1}`;
}

/** True when a typed cell answer matches (case-insensitive, letters and digits). */
export function gradeCell(g: GridSpec, i: number, typed: string): boolean {
  return typed.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') === g.cells[i];
}

// ── grading & sessions ───────────────────────────────────────────────────────

export function gradeDrill(item: DrillItem, typed: string): boolean {
  const n = normalizeAnswer(typed, item.input);
  return n.length > 0 && item.accept.includes(n);
}

export type DrillOptions = { kinds: readonly DrillKind[]; name?: string };

export function makeDrillItem(rng: Rng, kind: DrillKind, opts: { name?: string } = {}): DrillItem {
  switch (kind) {
    case 'mul2':
      return mul2(rng);
    case 'timeBack':
      return timeBack(rng);
    case 'timeChain':
      return timeChain(rng);
    case 'spellBack':
      return spellWord('spellBack', rng.pick(SPELL_WORDS));
    case 'nameBack':
      return opts.name && /[a-z]/i.test(opts.name) ? spellWord('nameBack', opts.name) : spellWord('spellBack', rng.pick(SPELL_WORDS));
    case 'digitsBack':
      return digitsBack(rng);
    case 'wordList':
      return wordList(rng);
    case 'serialSub':
      return serialSub(rng);
    case 'heading':
      return heading(rng);
    case 'memoryGrid':
      return memoryGrid(rng);
  }
}

/** `n` items, kinds taken round-robin from a shuffle bag, no repeated content. */
export function makeDrillSession(seed: number, n: number, opts: DrillOptions): DrillItem[] {
  const rng = makeRng(seed);
  const kinds = opts.kinds.length ? opts.kinds : DRILL_KINDS.filter((k) => k !== 'nameBack');
  const out: DrillItem[] = [];
  const seen = new Set<string>();
  let bag: DrillKind[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 20) {
    if (!bag.length) bag = rng.shuffle([...kinds]);
    const kind = bag.shift()!;
    const item = makeDrillItem(rng, kind, opts);
    if (seen.has(item.key) && kind !== 'nameBack') continue;
    seen.add(item.key);
    out.push(item);
  }
  return out;
}

/** A fresh item of the same kind ("ขอโจทย์ใหม่เพื่อ recheck"). */
export function replacementFor(item: DrillItem, seed: number, opts: { name?: string } = {}): DrillItem {
  const rng = makeRng(seed);
  for (let i = 0; i < 10; i++) {
    const next = makeDrillItem(rng, item.kind, opts);
    if (next.key !== item.key) return next;
  }
  return makeDrillItem(rng, item.kind, opts);
}
