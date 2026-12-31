import type { AlignOp, DrillKind, Grade, Lang, Mark, Order } from './types';

// Spoken-number words (and common recogniser homophones) → digit.
// Includes the ICAO radiotelephony forms (tree, fower, fife, niner) pilots use.
const EN_DIGIT_WORDS: Record<string, string> = {
  zero: '0', oh: '0', o: '0', null: '0', nil: '0',
  one: '1', won: '1', juan: '1', wan: '1',
  two: '2', to: '2', too: '2', tu: '2',
  three: '3', tree: '3', free: '3', tri: '3',
  four: '4', for: '4', fore: '4', fall: '4', fower: '4',
  five: '5', fife: '5', fiv: '5',
  six: '6', sex: '6', sic: '6', sics: '6', sick: '6', sicks: '6',
  seven: '7', sven: '7',
  eight: '8', ate: '8', ait: '8', eat: '8',
  nine: '9', nein: '9', nigh: '9', niner: '9', fine: '9', night: '9', nite: '9', knight: '9',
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
  let s = text.normalize('NFC').toLowerCase();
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

/** Unicode-aware canonical form of one word: NFC, lower case, no punctuation/symbols. */
export function normWord(w: string): string {
  return w
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’`]/gu, '')
    .replace(/[\p{P}\p{S}\s]+/gu, '');
}

/**
 * Turn typed or spoken text into a list of lowercase words. Works for any
 * script (Thai, accented Latin, …): splits on whitespace, punctuation and
 * symbols, never on letters or combining marks.
 */
export function normalizeWords(text: string): string[] {
  const words = text
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’`]/gu, '')
    .split(/[\s\p{P}\p{S}]+/u)
    .filter((w) => w && !FILLERS.has(w));
  // A spoken answer may start with "answer" / "ตอบ" (the cue word some tests use).
  return ANSWER_CUES.has(words[0] ?? '') ? words.slice(1) : words;
}

const ANSWER_CUES = new Set(['answer', 'ตอบ']);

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

/** Typing/recogniser slips tolerated for a word of this length (Latin letters only). */
export const fuzzTolerance = (w: string) => (w.length >= 7 ? 2 : w.length >= 4 ? 1 : 0);

const isLatin = (w: string) => /^[a-z]+$/.test(w);

/** Plural / possessive slip ("pencils" for "pencil"). */
const pluralSlip = (a: string, b: string) => a + 's' === b || b + 's' === a;

/** Would `got` count as a (fuzzy) hit for `w`, ignoring any other words? */
function closeTo(w: string, got: string): boolean {
  if (w === got) return true;
  if (!isLatin(w) || !isLatin(got)) return false;
  return pluralSlip(w, got) || levenshtein(w, got) <= fuzzTolerance(w);
}

/**
 * Fuzzy word match tolerant of small recogniser / typing slips.
 * Exact matches (after normalisation) always count. Fuzzy matches only apply to
 * Latin-letter words, and never when `got` is also close to another word in
 * `vocab` (e.g. "locket" is not accepted for "Rocket" if Locket is a list word).
 */
export function wordMatches(expected: string, got: string, vocab: readonly string[] = []): boolean {
  const e = normWord(expected);
  const g = normWord(got);
  if (!e || !g) return false;
  if (e === g) return true;
  if (!closeTo(e, g)) return false;
  for (const v of vocab) {
    const w = normWord(v);
    if (w && w !== e && closeTo(w, g)) return false;
  }
  return true;
}

/**
 * Edit-distance alignment of the response against the expected sequence.
 * One omission no longer shifts every later item into "wrong": items are
 * matched, substituted, missing or extra, with the fewest edits. Ties prefer
 * reading left to right (match → substitution → missing → extra).
 */
export function alignTokens(
  expected: readonly string[],
  got: readonly string[],
  eq: (e: string, g: string) => boolean,
): AlignOp[] {
  const n = expected.length;
  const m = got.length;
  // D[i][j] = edits to align expected[i..] with got[j..] (suffix DP → forward trace).
  const D: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const same: boolean[][] = Array.from({ length: n }, (_, i) => got.map((g) => eq(expected[i]!, g)));
  for (let i = n; i >= 0; i--) {
    for (let j = m; j >= 0; j--) {
      if (i === n) D[i]![j] = m - j;
      else if (j === m) D[i]![j] = n - i;
      else
        D[i]![j] = Math.min(
          D[i + 1]![j + 1]! + (same[i]![j] ? 0 : 1),
          D[i + 1]![j]! + 1,
          D[i]![j + 1]! + 1,
        );
    }
  }
  const ops: AlignOp[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    const d = D[i]![j]!;
    if (i < n && j < m && d === D[i + 1]![j + 1]! + (same[i]![j] ? 0 : 1)) {
      ops.push({ exp: expected[i]!, got: got[j]!, mark: same[i]![j] ? 'ok' : 'wrong' });
      i++;
      j++;
    } else if (i < n && d === D[i + 1]![j]! + 1) {
      ops.push({ exp: expected[i]!, got: null, mark: 'missing' });
      i++;
    } else {
      ops.push({ exp: null, got: got[j]!, mark: 'extra' });
      j++;
    }
  }
  return ops;
}

/**
 * Recognisers split or merge compound words ("air plane"), and Thai answers are
 * often typed without spaces. Repair tokens against the expected words:
 * - merge two adjacent tokens when neither is a hit but together they are;
 * - split one token that is exactly a run of expected words ("แมวหมา").
 */
function repairWordTokens(expected: readonly string[], got: readonly string[], vocab: readonly string[]): string[] {
  const hit = (t: string) => expected.some((e) => wordMatches(e, t, vocab));
  const exp = Array.from(new Set(expected.map(normWord).filter(Boolean))).sort((a, b) => b.length - a.length);

  // Split a token into ≥ 2 expected words covering it exactly (DP over positions).
  const split = (t: string): string[] | null => {
    const best: (string[] | null)[] = new Array(t.length + 1).fill(null);
    best[0] = [];
    for (let p = 0; p < t.length; p++) {
      if (!best[p]) continue;
      for (const w of exp) {
        if (t.startsWith(w, p) && !best[p + w.length]) best[p + w.length] = [...best[p]!, w];
      }
    }
    const r = best[t.length];
    return r && r.length >= 2 ? r : null;
  };

  const out: string[] = [];
  for (let j = 0; j < got.length; j++) {
    const one = got[j]!;
    const next = got[j + 1];
    if (!hit(one) && next !== undefined && !hit(next) && hit(one + next)) {
      out.push(one + next);
      j++;
      continue;
    }
    const parts = hit(one) ? null : split(normWord(one));
    if (parts) out.push(...parts);
    else out.push(one);
  }
  return out;
}

export function gradeTokens(
  expected: string[],
  gotRaw: string[],
  kind: DrillKind,
  vocab: readonly string[] = [],
): Grade {
  const voc = kind === 'words' ? Array.from(new Set([...vocab, ...expected])) : [];
  const got = kind === 'words' ? repairWordTokens(expected, gotRaw, voc) : gotRaw;
  const eq = kind === 'words' ? (e: string, g: string) => wordMatches(e, g, voc) : (e: string, g: string) => e === g;
  const aligned = alignTokens(expected, got, eq);
  const marks: Mark[] = aligned.filter((o) => o.exp !== null).map((o) => o.mark);
  const extras = aligned.filter((o) => o.mark === 'extra').length;
  for (let k = 0; k < extras; k++) marks.push('extra');
  const givenMarks: Mark[] = aligned.filter((o) => o.got !== null).map((o) => o.mark);
  return { correct: aligned.every((o) => o.mark === 'ok'), marks, givenMarks, aligned };
}

export function gradeText(expected: string[], text: string, kind: DrillKind, lang: Lang, vocab: readonly string[] = []) {
  const tokens = normalize(text, kind, lang);
  const grade = gradeTokens(expected, tokens, kind, vocab);
  // The repaired tokens, in order, so on-screen chips line up with givenMarks.
  const given = grade.aligned.filter((o) => o.got !== null).map((o) => o.got!);
  return { given, grade };
}

const ORDER_TH: Record<Order, string> = {
  forward: 'ทวนตามลำดับ',
  backward: 'ย้อนกลับ',
  desc: 'เรียงจากมากไปน้อย',
  asc: 'เรียงจากน้อยไปมาก',
};

/**
 * One-line teaching note for the reveal: what kind of error it was.
 * `items` is the presentation order, `given` the graded response tokens.
 */
export function explainGrade(
  grade: Grade,
  items: readonly string[],
  given: readonly string[],
  order: Order,
  kind: DrillKind,
): string {
  if (grade.correct) return 'ครบทุกตัว ถูกตำแหน่งทั้งหมด';
  const eq = (a: string, b: string) => (kind === 'words' ? normWord(a) === normWord(b) : a === b);
  const sameSeq = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x, i) => eq(x, b[i]!));
  if (order !== 'forward' && sameSeq(given, items)) {
    return `ตอบตามลำดับที่ได้ยิน แต่คำสั่งคือ “${ORDER_TH[order]}”`;
  }
  if (order === 'forward' && items.length > 1 && sameSeq(given, [...items].reverse())) {
    return 'ตอบย้อนกลับ แต่คำสั่งคือ “ทวนตามลำดับ”';
  }
  const miss = grade.aligned.filter((o) => o.mark === 'missing').length;
  const wrong = grade.aligned.filter((o) => o.mark === 'wrong').length;
  const extra = grade.aligned.filter((o) => o.mark === 'extra').length;
  if (given.length === 0) return 'ไม่มีคำตอบ';
  if (miss === 0 && wrong === 0 && extra === 0) return 'ครบทุกตัว ถูกตำแหน่งทั้งหมด';
  // Right items, wrong places → an ordering slip rather than a memory gap.
  const bag = (a: readonly string[]) => [...a].map((x) => (kind === 'words' ? normWord(x) : x)).sort().join('|');
  if (bag(given) === bag(items)) return `จำได้ครบทุกตัว แต่ลำดับผิด (${ORDER_TH[order]})`;
  const parts: string[] = [];
  if (miss) parts.push(`ขาด ${miss}`);
  if (wrong) parts.push(`ผิด ${wrong}`);
  if (extra) parts.push(`เกิน ${extra}`);
  return parts.join(' · ');
}
