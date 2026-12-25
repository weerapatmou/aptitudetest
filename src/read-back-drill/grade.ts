import type { DrillKind, Grade, Lang, Mark } from './types';

// Spoken-number words (and common recogniser homophones) → digit.
const EN_DIGIT_WORDS: Record<string, string> = {
  zero: '0', oh: '0', o: '0', null: '0',
  one: '1', won: '1', juan: '1',
  two: '2', to: '2', too: '2', tu: '2',
  three: '3', tree: '3', free: '3',
  four: '4', for: '4', fore: '4', fall: '4',
  five: '5', fife: '5',
  six: '6', sex: '6', sic: '6', sics: '6',
  seven: '7',
  eight: '8', ate: '8', ait: '8',
  nine: '9', nein: '9', nigh: '9',
};

const TH_DIGIT_WORDS: [string, string][] = [
  ['ศูนย์', '0'], ['สูญ', '0'],
  ['หนึ่ง', '1'], ['เอ็ด', '1'],
  ['สอง', '2'], ['โท', '2'],
  ['สาม', '3'],
  ['สี่', '4'],
  ['ห้า', '5'],
  ['หก', '6'],
  ['เจ็ด', '7'],
  ['แปด', '8'],
  ['เก้า', '9'], ['เก้', '9'],
];

const THAI_NUMERALS = '๐๑๒๓๔๕๖๗๘๙';

/**
 * Turn typed or spoken text into a list of single digits.
 * Handles "4729", "4 7 2 9", "four seven to nine", Thai words and Thai numerals.
 */
export function normalizeNumbers(text: string, _lang: Lang = 'en'): string[] {
  let s = text.toLowerCase();
  s = s.replace(/[๐-๙]/g, (c) => String(THAI_NUMERALS.indexOf(c)));
  // Thai has no spaces between words — expand each digit word into " d ".
  for (const [w, d] of TH_DIGIT_WORDS) s = s.split(w).join(` ${d} `);
  const out: string[] = [];
  for (const tok of s.split(/[^a-z0-9]+/).filter(Boolean)) {
    if (/^\d+$/.test(tok)) out.push(...tok.split(''));
    else if (EN_DIGIT_WORDS[tok]) out.push(EN_DIGIT_WORDS[tok]!);
  }
  return out;
}

// Fillers people say between items ("apple, and, uh, mango") — never answer words.
const FILLERS = new Set(['um', 'uh', 'er', 'erm', 'ah', 'hmm', 'and', 'then', 'the', 'a', 'an']);

/** Turn typed or spoken text into a list of lowercase words. */
export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((w) => w && !FILLERS.has(w));
}

export function normalize(text: string, kind: DrillKind, lang: Lang): string[] {
  return kind === 'numbers' ? normalizeNumbers(text, lang) : normalizeWords(text);
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + cost);
    }
    prev = cur;
  }
  return prev[b.length]!;
}

/** Fuzzy word match tolerant of small recogniser / typing slips. */
export function wordMatches(expected: string, got: string): boolean {
  const e = expected.toLowerCase();
  const g = got.toLowerCase();
  if (e === g) return true;
  // Plural / possessive slips: "pencils" for "pencil".
  if (g === e + 's' || e === g + 's') return true;
  const tol = e.length >= 7 ? 2 : e.length >= 4 ? 1 : 0;
  return levenshtein(e, g) <= tol;
}

/**
 * For words, recognisers often split or merge compound words ("air plane").
 * Merge adjacent tokens when the merge matches the expected word better.
 */
function alignWordTokens(expected: string[], got: string[]): string[] {
  const out: string[] = [];
  let j = 0;
  for (let i = 0; i < expected.length && j < got.length; i++) {
    const exp = expected[i]!;
    const one = got[j]!;
    const two = j + 1 < got.length ? one + got[j + 1]! : null;
    if (!wordMatches(exp, one) && two && wordMatches(exp, two)) {
      out.push(two);
      j += 2;
    } else {
      out.push(one);
      j += 1;
    }
  }
  while (j < got.length) out.push(got[j++]!);
  return out;
}

export function gradeTokens(expected: string[], gotRaw: string[], kind: DrillKind): Grade {
  const got = kind === 'words' ? alignWordTokens(expected, gotRaw) : gotRaw;
  const marks: Mark[] = expected.map((e, i) => {
    const g = got[i];
    if (g === undefined) return 'missing';
    const ok = kind === 'words' ? wordMatches(e, g) : e === g;
    return ok ? 'ok' : 'wrong';
  });
  for (let i = expected.length; i < got.length; i++) marks.push('extra');
  return { correct: marks.every((m) => m === 'ok'), marks };
}

export function gradeText(expected: string[], text: string, kind: DrillKind, lang: Lang) {
  const tokens = normalize(text, kind, lang);
  // Return the aligned tokens so on-screen chips line up with the per-position marks.
  const given = kind === 'words' ? alignWordTokens(expected, tokens) : tokens;
  return { given, grade: gradeTokens(expected, given, kind) };
}
