import type { Pro1Level } from '@/pro1';

/** The two compared parts of a line: "FIRST LAST" and the number "NN:NNNNNN". */
export type Field = 'name' | 'number';

/**
 * One error unit. Each counts as exactly 1:
 * - `sub`  one character replaced by another (a look-alike letter, a changed digit, …)
 * - `del`  one letter missing from LINE B
 * - `ins`  one extra letter in LINE B
 * - `swap` two neighbouring (different) characters in swapped order — 1, not 2
 * Numbers only ever get `sub` and `swap`, so they keep the NN:NNNNNN shape.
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
 * One applied edit, in the coordinates of the original (LINE A) string.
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
  /** A visually confusable substitution (I → L, E → F, 3 → 8 …). */
  lookalike?: boolean;
  /** Placed in or right next to a doubled letter / digit. */
  nearDouble?: boolean;
  /** A doubled letter lost one copy (del), or a letter typed twice (ins). */
  repeat?: boolean;
};

export type Person = { first: string; last: string; number: string };

export type Item = {
  /** LINE A. */
  left: Person;
  /** LINE B as displayed. */
  right: { name: string; number: string };
  edits: Edit[];
  /** Exact error count = edits.length (0–5, 0–6 at Hard). The answer letter comes from the scale. */
  answer: number;
};

// ── answer scales ───────────────────────────────────────────────────────────

/** `cbt`: the computer test, A–E with E = 4 or more. `paper`: A–F with F = 5 or more. */
export type Scale = 'cbt' | 'paper';

export const SCALE_IDS: Scale[] = ['cbt', 'paper'];

export type ScaleSpec = {
  letters: string[];
  /** Small hint under each letter: the error count it stands for. */
  hints: string[];
  /** The last letter stands for this count or more. */
  top: number;
  /** Options per row, for the formula score. */
  k: number;
  label: string;
};

export const SCALES: Record<Scale, ScaleSpec> = {
  cbt: { letters: ['A', 'B', 'C', 'D', 'E'], hints: ['0', '1', '2', '3', '4+'], top: 4, k: 5, label: 'คอมพิวเตอร์ A–E (E = 4 จุดขึ้นไป)' },
  paper: {
    letters: ['A', 'B', 'C', 'D', 'E', 'F'],
    hints: ['0', '1', '2', '3', '4', '5+'],
    top: 5,
    k: 6,
    label: 'สเกลกระดาษ A–F (F = 5 จุดขึ้นไป)',
  },
};

/** The option index (0 = A) that is right for `count` errors on `scale`. */
export const choiceOf = (count: number, scale: Scale): number => Math.min(count, SCALES[scale].top);

export const letterOf = (choice: number, scale: Scale): string => SCALES[scale].letters[choice] ?? '?';

export type Sheet = {
  seed: number;
  level: Pro1Level;
  scale: Scale;
  items: Item[];
};

/** A taker's answer per row: the option index (0 = A), or null for blank / not reached. */
export type Answer = number | null;

export const nameOf = (p: Person): string => `${p.first} ${p.last}`;

/** The whole line as shown: FIRST LAST NN:NNNNNN. */
export const lineOf = (p: Person): string => `${nameOf(p)} ${p.number}`;

/** The row format of LINE A. */
export const ROW_FORMAT = /^[A-Z]+ [A-Z]+ [1-9][0-9]:[0-9]{6}$/;
