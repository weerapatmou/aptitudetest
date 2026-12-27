import type { Pro1Level } from '@/pro1';
import type { Frac } from './generate/frac';

export type { Frac };

export const TEST_ID = 'pro1-number-series' as const;

/** Rule families the generator builds (the brief's rule library). */
export type RuleKind =
  | 'arith' // constant difference
  | 'geo' // constant ratio (integer, ×1.5 or ÷k)
  | 'second' // differences grow by a constant (second order only)
  | 'interleave' // two series woven together
  | 'altops' // alternating operations (+a, ×b)
  | 'power' // squares / cubes / primes with an offset
  | 'fib' // sum of the previous two
  | 'product' // n × (n + 1)
  | 'fraction'; // fraction sequences (num/den lanes, halving, fractional step)

export const RULE_KINDS: RuleKind[] = ['arith', 'geo', 'second', 'interleave', 'altops', 'power', 'fib', 'product', 'fraction'];

export const RULE_LABEL: Record<RuleKind, string> = {
  arith: 'บวก/ลบคงที่',
  geo: 'คูณ/หารคงที่',
  second: 'ผลต่างเพิ่มคงที่',
  interleave: 'สองชุดสลับกัน',
  altops: 'สลับการดำเนินการ',
  power: 'กำลังสอง/สาม/จำนวนเฉพาะ',
  fib: 'บวกสองตัวก่อนหน้า',
  product: 'n × (n+1)',
  fraction: 'เศษส่วน',
};

/**
 * What the worked-steps review draws around the terms. Every array is laid out
 * against the full series (answer included).
 */
export type Annot = {
  /** Label between term i and i+1 (length L−1), e.g. "+4", "×2". */
  steps?: string[];
  /** Colour group of each step: 0 accent, 1 warm (alternating operations). */
  stepTone?: (0 | 1)[];
  /** Second-level row: how step j changes into step j+1 (length L−2). */
  second?: string[];
  /** Note under term i, e.g. "3²+1" or "2+3" ('' = none). */
  notes?: string[];
  /** Interleaved lanes: step from term i to i+2, keyed by i (length L−2). */
  lanes?: string[];
  /** Numerator / denominator steps between terms (fraction lanes). */
  num?: string[];
  den?: string[];
};

/** A wrong option and the mistake it models (Thai, one line). */
export type TrapKind =
  | 'kept-step' // repeated the last step: missed the second level
  | 'over-step' // skipped a term / stepped twice
  | 'second-slip' // misread the second level (gaps grow when they don't, or grow twice)
  | 'wrong-op' // + where × belongs (or the reverse), arith vs geo confusion
  | 'wrong-lane' // continued the other of two interleaved series
  | 'missed-alt' // missed the alternation
  | 'offset' // forgot or flipped the offset
  | 'frac-part' // moved only the numerator or only the denominator, or flipped it
  | 'slip'; // right rule, miscalculated

export type Option = {
  value: Frac;
  correct: boolean;
  trap?: TrapKind;
  /** Why it is wrong (Thai). Empty for the correct option. */
  why: string;
};

export type Item = {
  id: string;
  kind: RuleKind;
  /** Sub-type within the family, e.g. 'sq', 'prime', 'halve'. */
  sub: string;
  level: Pro1Level;
  /** The full series, answer included. */
  terms: Frac[];
  /** Index of the missing term. */
  blank: number;
  /** Five options, sorted ascending; `options[answer]` is correct. */
  options: Option[];
  answer: number;
  /** One Thai line naming the rule. */
  rule: string;
  annot: Annot;
};

export const K = 5;
export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;
