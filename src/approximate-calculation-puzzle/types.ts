// Approximate Calculation — estimation word problems.
// Numbers sit just off round values so the solver ROUNDS and computes mentally.
// Options: the correct rung of an evenly spaced ladder, two ladder neighbours,
// and two trap values, each built from one specific mistake (forgot ×60,
// forgot the round trip, a ×10 slip, …). Ladder spacing is a fixed share of the
// answer per level (see generate/difficulty.ts).

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type ArchetypeKind =
  // Easy — one operation
  | 'speed'
  | 'unit-price'
  | 'rows-times-per-row'
  | 'division-per-unit'
  | 'percentage-of'
  | 'currency-conversion'
  | 'time-to-finish'
  | 'lb-to-kg'
  | 'litres-to-kg'
  | 'fuel-burn-hours'
  // Medium — two operations, or a percentage complement
  | 'percentage-complement'
  | 'discount-price'
  | 'profit-markup'
  | 'ratio-split'
  | 'average-speed-roundtrip'
  | 'descent-distance'
  | 'rate-of-descent'
  | 'flight-time-minutes'
  // Hard — 2–3 operations with a unit conversion
  | 'round-trip-time'
  | 'fuel-burn-minutes'
  | 'endurance'
  | 'trip-fuel'
  | 'simple-interest'
  | 'compound-percentage'
  // Expert — 3 operations, roundings that partly offset
  | 'rate-chain'
  | 'tank-litres'
  | 'trip-fuel-reserve'
  | 'descent-time'
  | 'payload-mass'
  | 'fx-with-fee';

export type DistractorKind =
  | 'order-of-magnitude' // ×10 or ÷10 slip (dropped or added a zero)
  | 'wrong-operation' // ×/÷ swapped, wrong share, filled% instead of empty%, …
  | 'partial-step' // stopped one step early in a multi-step chain
  | 'forgot-conversion' // skipped a unit conversion (×60, L→kg, lb→kg, round trip)
  | 'factor-of-two' // doubled or halved by mistake
  | 'ladder-neighbor'; // an adjacent rung on the option ladder

export type ApproxOption = {
  value: number;
  isCorrect: boolean;
  distractorKind?: DistractorKind;
  rationale: string;
};

/** A value a specific mistake would produce, before rounding for display. */
export type ApproxTrap = {
  value: number;
  kind: DistractorKind;
  rationale: string;
};

export type ApproxProblem = {
  kind: ArchetypeKind;
  difficulty: Difficulty;
  /** Fully rendered prompt with the "messy" numbers embedded. */
  prompt: string;
  /** Unit of the answer, shown once in the stem ("km/h", "$", "kg", "min"). */
  unit: string;
  /** EXACT result of the messy inputs (not rounded). */
  exactValue: number;
  /** The clean value reached by rounding the inputs; it is the correct option. */
  estimateValue: number;
  /** "Quick mental logic": the roundings, the clean calculation and which way the truth lies. */
  mentalLogic: string;
  /** Formula skeleton shown in the review, e.g. "speed = distance ÷ time". */
  formula: string;
  /** Decimal places for displaying option values (0 for counts). */
  precision: number;
  /** Mistake-based wrong answers for this problem. */
  traps: ApproxTrap[];
};

export type ApproxQuestion = {
  id: string;
  difficulty: Difficulty;
  problem: ApproxProblem;
  options: ApproxOption[]; // sorted ascending, length 5
  correctValue: number;
  /** Ladder spacing between the correct option and its neighbours. */
  step: number;
};

export type PracticeMode = 'sequential' | 'sheet';

/** Practice (per-item feedback) vs exam (timer, no feedback until submit, formula score). */
export type ExamMode = 'practice' | 'exam';

export type ApproxSettings = {
  count: number;
  /** Optional: settings saved before exam mode existed load as practice. (`mode` is the layout.) */
  examMode?: ExamMode;
  mode?: PracticeMode; // settings predating this field default to 'sequential'
  difficulty?: Difficulty; // settings predating this field default to 'medium'
};

export type SessionResult = {
  question: ApproxQuestion;
  pickedIndex: number;
  correct: boolean;
};
