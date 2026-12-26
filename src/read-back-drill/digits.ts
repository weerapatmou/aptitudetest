// Shared digit-sequence generator + spoken digit words. Used by the Read Back
// drill and by Dot Walking's "number read-back" examiner question, so both
// drills build sequences by the same rules. No imports: safe to share.

export type DigitLang = 'th' | 'en';
type Rand = () => number;

export const TH_DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];

/**
 * Random digits 0–9 for a spoken/seen span task:
 * - never the same digit twice in a row (a heard "4 4" is easily merged into one item);
 * - each digit at most twice (at most once for n ≤ 10, so short spans have no repeats at all).
 */
export function makeDigitSequence(n: number, rand: Rand = Math.random): string[] {
  const len = Math.max(1, Math.min(20, Math.floor(n)));
  const maxUse = len <= 10 ? 1 : 2;
  const count = new Array<number>(10).fill(0);
  const out: string[] = [];
  while (out.length < len) {
    const last = out[out.length - 1];
    // Pick from the digits still allowed (no rejection loop → always terminates).
    const allowed = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => count[d]! < maxUse && String(d) !== last);
    const d = allowed[Math.min(allowed.length - 1, Math.floor(rand() * allowed.length))]!;
    count[d]!++;
    out.push(String(d));
  }
  return out;
}

/** How one digit is spoken in the given language. */
export function digitWord(d: string, lang: DigitLang): string {
  return lang === 'th' ? TH_DIGITS[Number(d)] ?? d : d;
}
