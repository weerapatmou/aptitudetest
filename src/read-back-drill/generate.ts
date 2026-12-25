import { RECALL_WORDS } from '@/dot-walking-test/questions/wordlists';
import type { SpeechPart } from '@/dot-walking-test/questions/generate';
import type { DrillKind, Lang, Order, Range, Round, Settings, WordOrder } from './types';

export const WORD_LIMITS: Range = { min: 3, max: 6 };
export const NUMBER_LIMITS: Range = { min: 4, max: 10 };

export const WORD_ORDERS: WordOrder[] = ['forward', 'backward'];
export const NUMBER_ORDERS: Order[] = ['forward', 'backward', 'desc', 'asc'];

export const ORDER_LABELS: Record<Order, string> = {
  forward: 'ตาม',
  backward: 'ย้อน',
  desc: 'มาก→น้อย',
  asc: 'น้อย→มาก',
};

export const DEFAULT_SETTINGS: Settings = {
  kind: 'mixed',
  wordRange: { ...WORD_LIMITS },
  numberRange: { ...NUMBER_LIMITS },
  adaptive: false,
  wordOrders: { forward: true, backward: true },
  numberOrders: { forward: true, backward: true, desc: true, asc: true },
  present: 'audio',
  instructionTiming: 'after',
  numberLang: 'en',
  speechRate: 0.9,
  itemGapMs: 600,
  itemShowMs: 1000,
  answerSec: 0,
  rounds: 10,
  answerMode: 'type',
  muted: false,
  words: [],
};

type Rand = () => number;

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const randInt = (rand: Rand, lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));

/** Clamp a user range into the allowed limits and make sure min ≤ max. */
export function normalizeRange(r: Range | undefined, limits: Range): Range {
  const min = clamp(Math.round(r?.min ?? limits.min), limits.min, limits.max);
  const max = clamp(Math.round(r?.max ?? limits.max), limits.min, limits.max);
  return min <= max ? { min, max } : { min: max, max: min };
}

export function enabledOrders(settings: Settings, kind: DrillKind): Order[] {
  const list: Order[] =
    kind === 'words'
      ? WORD_ORDERS.filter((o) => settings.wordOrders?.[o])
      : NUMBER_ORDERS.filter((o) => settings.numberOrders?.[o]);
  return list.length ? list : ['forward'];
}

/** Per-kind adaptive level (current length); undefined → pick randomly in range. */
export type Levels = Partial<Record<DrillKind, number>>;

function shuffle<T>(arr: readonly T[], rand: Rand): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i]!, a[j]!] = [a[j]!, a[i]!];
  }
  return a;
}

/** Random digits 0–9, each appearing at most twice. */
function makeDigits(n: number, rand: Rand): string[] {
  const count = new Array<number>(10).fill(0);
  const out: string[] = [];
  while (out.length < n) {
    const d = randInt(rand, 0, 9);
    if (count[d]! >= 2) continue;
    // Avoid the same digit twice in a row — it's ambiguous when heard.
    if (out.length && out[out.length - 1] === String(d)) continue;
    count[d]!++;
    out.push(String(d));
  }
  return out;
}

export function orderItems(items: string[], order: Order, kind: DrillKind): string[] {
  switch (order) {
    case 'forward':
      return items.slice();
    case 'backward':
      return items.slice().reverse();
    case 'asc':
    case 'desc': {
      const sorted =
        kind === 'numbers'
          ? items.slice().sort((a, b) => Number(a) - Number(b))
          : items.slice().sort((a, b) => a.localeCompare(b));
      return order === 'asc' ? sorted : sorted.reverse();
    }
  }
}

export function makeRound(settings: Settings, levels: Levels = {}, rand: Rand = Math.random): Round {
  const kind: DrillKind = settings.kind === 'mixed' ? (rand() < 0.5 ? 'words' : 'numbers') : settings.kind;
  const limits = kind === 'words' ? WORD_LIMITS : NUMBER_LIMITS;
  const range = normalizeRange(kind === 'words' ? settings.wordRange : settings.numberRange, limits);
  const level = levels[kind];
  const length =
    settings.adaptive && level !== undefined ? clamp(level, range.min, range.max) : randInt(rand, range.min, range.max);

  const orders = enabledOrders(settings, kind);
  const order = orders[Math.floor(rand() * orders.length)]!;

  let items: string[];
  if (kind === 'numbers') {
    items = makeDigits(length, rand);
  } else {
    const pool = Array.from(new Set((settings.words?.length ? settings.words : RECALL_WORDS).map((w) => w.trim()).filter(Boolean)));
    const src = pool.length >= length ? pool : Array.from(new Set([...pool, ...RECALL_WORDS]));
    items = shuffle(src, rand).slice(0, length);
  }

  return { kind, order, items, expected: orderItems(items, order, kind) };
}

// ── Spoken text ───────────────────────────────────────────────────────────────

const TH_DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];

/** How one item is spoken. */
export function itemSpeech(item: string, kind: DrillKind, lang: Lang): SpeechPart {
  if (kind === 'numbers' && lang === 'th') return { text: TH_DIGITS[Number(item)] ?? item, lang: 'th' };
  return { text: item, lang: 'en' };
}

/** Instruction phrase (spoken + shown). Thai for th, English otherwise. */
export function instructionText(order: Order, kind: DrillKind, lang: Lang): string {
  if (lang === 'th') {
    switch (order) {
      case 'forward':
        return 'พูดทวนตามลำดับ';
      case 'backward':
        return kind === 'words' ? 'พูดย้อนจากคำสุดท้ายไปคำแรก' : 'พูดย้อนกลับจากตัวสุดท้าย';
      case 'desc':
        return 'เรียงจากมากไปน้อย';
      case 'asc':
        return 'เรียงจากน้อยไปมาก';
    }
  }
  switch (order) {
    case 'forward':
      return 'repeat in order';
    case 'backward':
      return 'say them backward';
    case 'desc':
      return 'from highest to lowest';
    case 'asc':
      return 'from lowest to highest';
  }
}
