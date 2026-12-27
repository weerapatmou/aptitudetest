import type { Pro1Level } from '@/pro1';

/**
 * Item kinds of the Pro 1 approximation sheet. Bare arithmetic, no word
 * problems: the review describes "10 approximation items on paper" between
 * reading and recall, so each item must be quick to read.
 */
export type ApproxKind = 'mul' | 'pct' | 'div' | 'dec' | 'sqdiff' | 'chain';

export const KIND_LABEL: Record<ApproxKind, string> = {
  mul: 'คูณ',
  pct: 'เปอร์เซ็นต์',
  div: 'หาร',
  dec: 'ทศนิยม × จำนวน',
  sqdiff: 'ผลต่างกำลังสอง',
  chain: 'คูณแล้วหาร',
};

/** One step of the rounding path shown in the review. */
export type PathStep = { text: string; note?: string };

export type ApproxOption = {
  value: number;
  /** Display text, e.g. "10,500". */
  label: string;
  isCorrect: boolean;
  /** Signed relative difference from the exact value (0.12 = 12% higher). */
  rel: number;
  /** Why it is wrong (Thai), or why it is right. */
  note: string;
};

export type ApproxItem = {
  id: string;
  kind: ApproxKind;
  level: Pro1Level;
  /** Expression as shown, e.g. "498 × 21". */
  expr: string;
  exact: number;
  /** Options in ascending order (position = rank). */
  options: ApproxOption[];
  correctIndex: number;
  /** The sensible rounding a solver should use. */
  path: PathStep[];
  /** Value the rounding path gives. */
  estimate: number;
};
