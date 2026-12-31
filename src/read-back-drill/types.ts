// Types for the "Read Back" (ทวนคำ/ตัวเลข) drill: hear or see a sequence, then
// repeat it forward, backward, or (numbers only) sorted high→low / low→high.

export type DrillKind = 'words' | 'numbers';
export type KindSetting = DrillKind | 'mixed';

export type Order = 'forward' | 'backward' | 'desc' | 'asc';
export type WordOrder = Extract<Order, 'forward' | 'backward'>;

export type Present = 'audio' | 'visual' | 'both';
export type AnswerMode = 'type' | 'speak';
export type Lang = 'th' | 'en';

export type Range = { min: number; max: number };

export type Settings = {
  kind: KindSetting;
  /** Word count range, clamped to 3–6. */
  wordRange: Range;
  /** Digit count range, clamped to 3–12. */
  numberRange: Range;
  /** Staircase difficulty (per kind × order) instead of random length within the range. */
  adaptive: boolean;
  /** Fixed ladder: two sequences at each length from the range minimum, then one longer (overrides adaptive). */
  ladder?: boolean;
  /** Settings schema version (2 = adaptive on by default). */
  settingsVersion?: number;
  wordOrders: Record<WordOrder, boolean>;
  numberOrders: Record<Order, boolean>;
  present: Present;
  /** Instruction spoken/shown before or after the sequence. */
  instructionTiming: 'before' | 'after';
  /** Language for digits (TTS + recognition) and instructions. */
  numberLang: Lang;
  speechRate: number;
  /** Pause between items (ms). */
  itemGapMs: number;
  /** How long each item stays on screen in visual-only mode (ms). */
  itemShowMs: number;
  /** Seconds to answer; 0 = no limit. */
  answerSec: number;
  /** Rounds per session; 0 = endless. */
  rounds: number;
  answerMode: AnswerMode;
  muted: boolean;
  /** Editable word pool. Empty → built-in list. */
  words: string[];
};

export type Round = {
  kind: DrillKind;
  order: Order;
  /** Items in presentation order (digits as "0".."9"). */
  items: string[];
  /** Items in the order the player must say them. */
  expected: string[];
};

export type Mark = 'ok' | 'wrong' | 'missing' | 'extra';

/** One column of the edit-distance alignment (response vs expected). */
export type AlignOp = {
  /** Expected item, or null for an extra (inserted) response token. */
  exp: string | null;
  /** Response token, or null when the expected item is missing. */
  got: string | null;
  mark: Mark;
};

export type Grade = {
  correct: boolean;
  /** One mark per expected position (ok / wrong / missing), followed by 'extra' per surplus token. */
  marks: Mark[];
  /** One mark per response token (ok / wrong / extra). */
  givenMarks: Mark[];
  /** Full alignment, in reading order. */
  aligned: AlignOp[];
};

export type RoundResult = {
  round: Round;
  given: string[];
  /** Raw typed text or speech transcript. */
  raw: string;
  auto: Grade | null;
  /** Final verdict (auto grade, possibly overridden by the player). */
  correct: boolean;
};

/** Running totals keyed by `${kind}|${order}|${length}`. */
export type StatsMap = Record<string, { correct: number; total: number }>;
