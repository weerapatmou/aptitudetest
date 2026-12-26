import type { BaseCategory, QCategory, QuestionConfig, Settings, SiapCategory } from '../types';
import { RECALL_WORDS, SPELL_WORDS } from './wordlists';
import { digitWord, makeDigitSequence } from '../../read-back-drill/digits';
import { makeRng } from '../../rotation-puzzle/generate/rng';
import { makeKindItem } from '../../shared/verbal/generate';
import type { VerbalKind } from '../../shared/verbal/types';

export type Lang = 'th' | 'en';
export type SpeechPart = { text: string; lang: Lang };

export type Question = {
  category: QCategory;
  label: string;
  answerSec: number;
  /** Spoken question — parts are queued, each with its own voice. */
  prompt: SpeechPart[];
  /** Spoken answer. */
  answer: SpeechPart[];
  /** Compact answer for the on-screen reveal (never the question). */
  answerText: string;
};

export const CATEGORY_LABELS: Record<BaseCategory, string> = {
  addsub: 'บวกลบเลข 2 หลัก',
  multiply: 'คูณเลข (2 หลัก × 1 หลัก)',
  time: 'บวกลบเวลา',
  wordrecall: 'ทวนชุดคำอังกฤษ',
  spellback: 'สะกดคำย้อนหลัง',
  numreadback: 'ทวนตัวเลข',
};

export const ALL_CATEGORIES: BaseCategory[] = ['addsub', 'multiply', 'time', 'wordrecall', 'spellback', 'numreadback'];

// ── small random helpers (live drill → plain Math.random) ──────────────────────
const randInt = (min: number, maxIncl: number) => min + Math.floor(Math.random() * (maxIncl - min + 1));
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)]!;
const coin = () => Math.random() < 0.5;
function sampleDistinct<T>(arr: readonly T[], k: number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i]!, a[j]!] = [a[j]!, a[i]!];
  }
  return a.slice(0, k);
}

// ── generators ─────────────────────────────────────────────────────────────────

function genAddSub(lang: Lang): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  let a = randInt(10, 99);
  let b = randInt(10, 99);
  const plus = coin();
  if (!plus && a < b) [a, b] = [b, a]; // keep subtraction non-negative
  const result = plus ? a + b : a - b;
  const text =
    lang === 'th'
      ? `${a} ${plus ? 'บวก' : 'ลบ'} ${b} เท่ากับเท่าไหร่`
      : `${a} ${plus ? 'plus' : 'minus'} ${b}`;
  return { prompt: [{ text, lang }], answer: [{ text: String(result), lang }], answerText: String(result) };
}

/** Operands for mental multiplication: 11–19 × 2–9 by default; 2-digit × 2-digit when `hard`. */
export function multiplyOperands(hard: boolean): [number, number] {
  if (!hard) return [randInt(11, 19), randInt(2, 9)];
  // Hard: 2-digit × 2-digit, skipping round tens (×10, ×20 … are trivial).
  const two = () => {
    let n = randInt(11, 99);
    while (n % 10 === 0) n = randInt(11, 99);
    return n;
  };
  return [two(), two()];
}

function genMultiply(lang: Lang, hard: boolean): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const [a, b] = multiplyOperands(hard);
  const result = a * b;
  const text = lang === 'th' ? `${a} คูณ ${b} เท่ากับเท่าไหร่` : `${a} times ${b}`;
  return { prompt: [{ text, lang }], answer: [{ text: String(result), lang }], answerText: String(result) };
}

const pad2 = (n: number) => n.toString().padStart(2, '0');

function durationPhrase(h: number, m: number, lang: Lang): string {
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

const EN_ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const EN_TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty'];

/** English words for 0–59. */
export function enNumber(n: number): string {
  if (n < 20) return EN_ONES[n]!;
  const t = EN_TENS[Math.floor(n / 10)]!;
  return n % 10 ? `${t}-${EN_ONES[n % 10]}` : t;
}

/**
 * A 24-hour clock time spoken the way a pilot/controller reads it:
 * en 13:05 → "thirteen zero five", 08:30 → "zero eight thirty", 14:00 → "fourteen hundred";
 * th 13:05 → "13 นาฬิกา 5 นาที", 14:00 → "14 นาฬิกา" (no "0 นาที").
 */
export function clockPhrase(h: number, m: number, lang: Lang): string {
  if (lang === 'th') return m ? `${h} นาฬิกา ${m} นาที` : `${h} นาฬิกา`;
  const hh = h < 10 ? `zero ${EN_ONES[h]}` : enNumber(h);
  const mm = m === 0 ? 'hundred' : m < 10 ? `zero ${EN_ONES[m]}` : enNumber(m);
  return `${hh} ${mm}`;
}

/** Build a time question from explicit numbers (exported for tests). */
export function timeQuestion(
  h: number,
  m: number,
  dH: number,
  dM: number,
  plus: boolean,
  lang: Lang,
): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const base = h * 60 + m;
  const delta = dH * 60 + dM;
  const total = ((plus ? base + delta : base - delta) % 1440 + 1440) % 1440;
  const rh = Math.floor(total / 60);
  const rm = total % 60;
  const opWord = lang === 'th' ? (plus ? 'บวก' : 'ลบ') : plus ? 'plus' : 'minus';
  const text =
    lang === 'th'
      ? `${clockPhrase(h, m, 'th')} ${opWord} ${durationPhrase(dH, dM, 'th')} เท่ากับเท่าไหร่`
      : `${clockPhrase(h, m, 'en')} ${opWord} ${durationPhrase(dH, dM, 'en')}`;
  return {
    prompt: [{ text, lang }],
    answer: [{ text: clockPhrase(rh, rm, lang), lang }],
    answerText: `${pad2(rh)}:${pad2(rm)}`,
  };
}

function genTime(lang: Lang): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const h = randInt(0, 23);
  const m = randInt(0, 11) * 5;
  const dH = randInt(0, 3);
  let dM = randInt(0, 11) * 5;
  if (dH === 0 && dM === 0) dM = 5; // ensure a non-zero delta
  return timeQuestion(h, m, dH, dM, coin(), lang);
}

function genWordRecall(instructionLang: Lang, source: string[]): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const pool = source.length ? source : RECALL_WORDS;
  const k = pool.length >= 5 ? (coin() ? 4 : 5) : Math.max(1, Math.min(4, pool.length));
  const words = sampleDistinct(pool, k);
  const backward = coin();
  const ordered = backward ? [...words].reverse() : words;
  const instruction =
    instructionLang === 'th'
      ? backward
        ? ' พูดย้อนกลับจากคำหลังมาคำแรก'
        : ' พูดทวนตามลำดับ'
      : backward
        ? ' now say them backward'
        : ' now repeat them in order';
  return {
    prompt: [
      { text: words.join(', '), lang: 'en' },
      { text: instruction, lang: instructionLang },
    ],
    answer: [{ text: ordered.join(', '), lang: 'en' }],
    answerText: ordered.join(' · '),
  };
}

function genNumReadback(
  lang: Lang,
  digits: number,
  direction: 'forward' | 'backward' | 'random',
): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  // Same rules as the Read Back drill: no digit twice in a row, no repeats in short spans.
  const nums = makeDigitSequence(Math.max(3, Math.min(8, digits)));
  const backward = direction === 'random' ? coin() : direction === 'backward';
  const say = (ds: string[]): SpeechPart => ({ text: ds.map((d) => digitWord(d, lang)).join(' '), lang });
  const answered = backward ? [...nums].reverse() : nums;
  const instruction =
    lang === 'th'
      ? backward
        ? ' พูดย้อนกลับ'
        : ' พูดทวนตามลำดับ'
      : backward
        ? ' now say them backward'
        : ' now repeat them in order';
  return {
    prompt: [say(nums), { text: instruction, lang }],
    answer: [say(answered)],
    answerText: answered.join(' '),
  };
}

function genSpellBack(instructionLang: Lang, source: string[]): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const word = pick(source.length ? source : SPELL_WORDS);
  const reversed = word.toUpperCase().split('').reverse();
  const instruction = instructionLang === 'th' ? ' สะกดย้อนหลัง' : ' spell it backward';
  return {
    prompt: [
      { text: word, lang: 'en' },
      { text: instruction, lang: instructionLang },
    ],
    answer: [{ text: reversed.join(', '), lang: 'en' }],
    answerText: reversed.join(' '),
  };
}

function generate(
  category: BaseCategory,
  lang: Lang,
  recall: string[],
  spell: string[],
  numDigits: number,
  numDir: 'forward' | 'backward' | 'random',
  multiplyHard: boolean,
): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  switch (category) {
    case 'addsub':
      return genAddSub(lang);
    case 'multiply':
      return genMultiply(lang, multiplyHard);
    case 'time':
      return genTime(lang);
    case 'wordrecall':
      return genWordRecall(lang, recall);
    case 'spellback':
      return genSpellBack(lang, spell);
    case 'numreadback':
      return genNumReadback(lang, numDigits, numDir);
  }
}

// ── SIAP-style kinds from the shared verbal bank ───────────────────────────────
// SIAP's joystick test asks "What is 13 times 11?" and the multitask test asks
// "What day was it 2 days ago?" / "What is the capital of Germany?". These come
// from src/shared/verbal so every test asks them the same way.

export type { SiapCategory };
export type ExaminerCategory = QCategory;

export const SIAP_CATEGORIES: SiapCategory[] = ['teentimes', 'dayarith', 'capital'];

export const SIAP_CATEGORY_LABELS: Record<SiapCategory, string> = {
  teentimes: 'คูณ 11–19 × 11–19 (SIAP)',
  dayarith: 'นับวันในสัปดาห์ (SIAP)',
  capital: 'เมืองหลวง (SIAP)',
};

/** Defaults for the SIAP kinds (off, so existing sessions are unchanged). */
export const DEFAULT_SIAP_QUESTIONS: Record<SiapCategory, QuestionConfig> = {
  teentimes: { enabled: false, answerSec: 10 },
  dayarith: { enabled: false, answerSec: 8 },
  capital: { enabled: false, answerSec: 6 },
};

const SIAP_KIND: Record<SiapCategory, VerbalKind> = {
  teentimes: 'teenTimes',
  dayarith: 'dayArith',
  capital: 'capital',
};

/** A SIAP-style examiner question from the shared bank (exported for tests). */
export function siapQuestion(
  category: SiapCategory,
  lang: Lang,
  seed: number = (Math.random() * 0xffffffff) >>> 0,
  today: number = new Date().getDay(),
): Pick<Question, 'prompt' | 'answer' | 'answerText'> {
  const item = makeKindItem(makeRng(seed), SIAP_KIND[category], 2, today);
  return { prompt: item.speech[lang], answer: item.spokenAnswer[lang], answerText: item.answer[lang] };
}

const isSiap = (c: ExaminerCategory): c is SiapCategory => (SIAP_CATEGORIES as string[]).includes(c);

/** SIAP categories are optional in saved settings (older saves lack them). */
function siapConfig(settings: Settings, c: SiapCategory): QuestionConfig | undefined {
  return settings.questions[c];
}

/** Pick a random enabled category and build a full question, or null if none enabled. */
export function pickQuestion(settings: Settings): Question | null {
  const enabled: ExaminerCategory[] = [
    ...ALL_CATEGORIES.filter((c) => settings.questions[c]?.enabled),
    ...SIAP_CATEGORIES.filter((c) => siapConfig(settings, c)?.enabled),
  ];
  if (enabled.length === 0) return null;
  const picked = pick(enabled);
  if (isSiap(picked)) {
    const cfg = siapConfig(settings, picked);
    return {
      category: picked,
      label: SIAP_CATEGORY_LABELS[picked],
      answerSec: cfg?.answerSec ?? DEFAULT_SIAP_QUESTIONS[picked].answerSec,
      ...siapQuestion(picked, settings.mathLang),
    };
  }
  const category = picked;
  const body = generate(
    category,
    settings.mathLang,
    settings.recallWords ?? [],
    settings.spellWords ?? [],
    settings.numReadbackDigits ?? 4,
    settings.numReadbackDirection ?? 'random',
    settings.multiplyHard ?? false,
  );
  return {
    category,
    label: category === 'multiply' && settings.multiplyHard ? 'คูณเลข (2 หลัก × 2 หลัก)' : CATEGORY_LABELS[category],
    answerSec: settings.questions[category]!.answerSec,
    ...body,
  };
}
