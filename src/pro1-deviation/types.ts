import type { Pro1Level } from '@/pro1';

/** The two compared strings of a row: "Surname, Firstname" and the number. */
export type Field = 'name' | 'number';

/**
 * One error unit. Each counts as exactly 1:
 * - `sub`  one character replaced by another
 * - `del`  one character missing from the copy
 * - `ins`  one extra character in the copy
 * - `swap` two neighbouring (different) characters in swapped order
 */
export type EditType = 'sub' | 'del' | 'ins' | 'swap';

export const EDIT_TYPES: EditType[] = ['sub', 'del', 'ins', 'swap'];

export const EDIT_LABEL: Record<EditType, string> = {
  sub: 'แทนที่',
  del: 'หาย',
  ins: 'เกิน',
  swap: 'สลับ',
};

/**
 * One applied edit, in the coordinates of the original (left) string.
 * - sub: original[pos] → `to`
 * - del: original[pos] removed
 * - ins: `to` inserted before original[pos] (pos may equal length)
 * - swap: original[pos], original[pos+1] exchanged
 */
export type Edit = {
  field: Field;
  type: EditType;
  pos: number;
  /** Original text touched ('' for ins). */
  from: string;
  /** Replacement text ('' for del; the two swapped chars for swap). */
  to: string;
  /** A visually confusable substitution (e → c, 3 → 8, 0 → O …). */
  lookalike?: boolean;
  /** Placed in or right next to a doubled letter / digit. */
  nearDouble?: boolean;
  /** A doubled character lost one copy (del), or a character typed twice (ins). */
  repeat?: boolean;
};

export type Person = { surname: string; first: string; number: string };

export type Item = {
  left: Person;
  /** The copy as displayed. */
  right: { name: string; number: string };
  edits: Edit[];
  /** = edits.length, 0–4. */
  answer: number;
};

export type Sheet = {
  seed: number;
  level: Pro1Level;
  items: Item[];
};

/** A taker's answer per row: 0–4, or null for blank. */
export type Answer = number | null;

export const nameOf = (p: Person): string => `${p.surname}, ${p.first}`;
