export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

// Pattern families, grouped by the level whose spec they implement
// (see generate/difficulty.ts for the per-level spec table).
export type PatternKind =
  // Easy — one constant operation, or a fixed ±a / ±b alternation
  | 'add-const'
  | 'sub-const'
  | 'mul-const'
  | 'div-const'
  | 'alt-two-steps'
  // Medium — one extra layer
  | 'gap-grows'
  | 'gap-doubles'
  | 'squares-offset'
  | 'cubes-offset'
  | 'fib-like'
  | 'add-then-mul'
  | 'mul-add-const'
  | 'interleaved-arith'
  // Hard — two layers, blank at the end
  | 'interleaved-mixed'
  | 'mul-grows'
  | 'mul-grow-add'
  | 'gaps-special'
  | 'add-mul-chain'
  // Expert — three layers / three lanes / higher-order recurrences
  | 'interleaved-3'
  | 'third-diff'
  | 'fib-plus-k'
  | 'tribonacci'
  | 'mixed-lanes'
  | 'second-diff-doubles';

/** The mistake a wrong option models. Shown as a label in the review. */
export type DistractorKind =
  | 'kept-step' // repeated the previous step — missed that the step changes
  | 'step-ahead' // used the step that comes one term later
  | 'wrong-op' // right numbers, wrong operation or order (e.g. ×2+3 vs (x+3)×2)
  | 'missed-layer' // caught the first layer, missed the second
  | 'wrong-lane' // continued the other interleaved lane
  | 'plausible-ap' // treated it as a constant-difference series
  | 'plausible-gp' // treated it as a constant-ratio series
  | 'wrong-offset' // forgot / flipped the constant offset
  | 'arithmetic-slip'; // right rule, miscalculated

export type SeriesOption = {
  value: number;
  isCorrect: boolean;
  distractorKind?: DistractorKind;
  rationale: string;
};

/** A plausible wrong value for one slot of the series, with the mistake behind it. */
export type Trap = {
  value: number;
  kind: DistractorKind;
  label: string;
};

/** One interleaved lane: which positions belong to it and how it steps. */
export type SeriesLane = {
  label: string; // e.g. "Odd positions"
  indices: number[]; // 0-based positions in `terms`
  steps: string[]; // length indices.length - 1, e.g. ["+4", "+4", "+4"]
};

export type SeriesPattern = {
  kind: PatternKind;
  difficulty: Difficulty;
  formula: string; // compact rule, e.g. "aₙ₊₁ = 2·aₙ + 3"
  explanation: string; // natural-language rule
  terms: number[]; // materialized terms (0-indexed)
  /** Label of each step terms[i] → terms[i+1] (length terms.length − 1). '' when the
   *  step is not meaningful on its own (e.g. interleaved lanes). */
  steps: string[];
  /** Optional note under each step (same length as steps), e.g. "3²" or "prime". */
  stepNotes?: string[];
  /** Optional second-layer row: how the steps themselves change (length steps.length − 1). */
  layer2?: { label: string; steps: string[] };
  /** Interleaved patterns: the per-lane breakdown shown in the review. */
  lanes?: SeriesLane[];
  /** Plausible wrong values per slot (index i → traps for a blank at i). */
  traps: Trap[][];
  /** Where the blank may go: 'last' for rules that need the full run as context. */
  blank: 'last' | 'any';
};

export type SeriesQuestion = {
  id: string;
  difficulty: Difficulty;
  visibleTerms: (number | null)[]; // null marks the blank
  missingIndex: number; // 0-based position of the blank
  options: SeriesOption[]; // shuffled, length 4
  correctValue: number;
  pattern: SeriesPattern;
};

export type PracticeMode = 'sequential' | 'sheet';

/** Practice (per-item feedback) vs exam (timer, no feedback until submit, formula score). */
export type ExamMode = 'practice' | 'exam';

export type SeriesSettings = {
  count: number;
  /** Optional: settings saved before exam mode existed load as practice. (`mode` is the layout.) */
  examMode?: ExamMode;
  difficulty: Difficulty | 'mixed';
  mode?: PracticeMode; // optional: stored settings predating this field default to 'sequential'
};

export type SessionResult = {
  question: SeriesQuestion;
  pickedIndex: number;
  correct: boolean;
};

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  expert: 'Expert',
};

/** Numbers in the UI use thousands separators (12,345) and a true minus sign. */
export function fmtNum(n: number): string {
  const s = Math.abs(n).toLocaleString('en-US');
  return n < 0 ? `−${s}` : s;
}
