import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard' | 'expert';

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard', 'expert'];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
  expert: 'Expert',
};

/**
 * Attributes a panel can carry.
 * - `type`, `size`, `fill`, `rotation`: the (inner) shape(s).
 * - `number`: how many shapes (drawn in a fixed dice-like arrangement).
 * - `position`: which grid cells hold a shape (bitmask).
 * - `outer`: the large outline shape of an overlaid (out-in) panel.
 */
export type AttrKey = 'type' | 'size' | 'fill' | 'rotation' | 'number' | 'position' | 'outer';

/**
 * Rule kinds (Carpenter et al. 1990; RAVEN, Zhang et al. 2019).
 * `and`, `diff` and `subRev` are only in the checker's catalogue — the
 * generator never uses them, but an item is rejected if they would explain
 * the rows with a different answer.
 */
export type RuleKind =
  | 'constant'
  | 'progression'
  | 'distribute3'
  | 'add'
  | 'sub'
  | 'subRev'
  | 'union'
  | 'xor'
  | 'and'
  | 'diff';

export type Rule = { kind: RuleKind; /** progression step (index units, or ring steps for position) */ step?: number };

export type Layout =
  | { kind: 'center' }
  /** n×n cells. numPos: which of number/position is the varying one (the other is derived). */
  | { kind: 'grid'; n: 2 | 3; numPos: 'number' | 'position' }
  /** A large outline shape overlaid on a 2×2 inner grid. */
  | { kind: 'outIn'; numPos: 'number' | 'position' };

/** Attribute values of one panel. Absent keys are not drawn by that layout. */
export type Panel = Partial<Record<AttrKey, number>>;

export type AttrPlay = {
  key: AttrKey;
  rule: Rule;
  /**
   * true = a rule the item is built around (it changes along rows).
   * false = constant over the whole matrix (still a rule; may be bisected).
   */
  ruled: boolean;
};

export type MatrixItem = {
  seed: number;
  difficulty: Difficulty;
  layout: Layout;
  /** Every checked attribute (derived ones excluded). */
  attrs: AttrPlay[];
  /** 9 panels, row-major. Panel 8 is the answer (hidden on the sheet). */
  grid: Panel[];
  /** 6 options (A–F). */
  options: Panel[];
  answerIndex: number;
  /** Per option: the attributes where it differs from the answer (empty for the answer). */
  broken: AttrKey[][];
  /** Attributes the options were bisected on. */
  splitAttrs: AttrKey[];
};

export type Settings = {
  difficulty: Difficulty;
  questionCount: number;
  mode: PracticeMode;
};

export const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
