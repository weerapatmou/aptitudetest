import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard';
export type Lang = 'th' | 'en';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/**
 * Fact groups. A group fixes the unit and the formatter, and decides which
 * other facts can be an *intrusion* for a question (a value of the same
 * group that appears elsewhere in the story).
 */
export type FactGroup =
  | 'time'
  | 'fl'
  | 'fuel'
  | 'persons'
  | 'minutes'
  | 'nm'
  | 'age'
  | 'qnh'
  | 'wind'
  | 'icao'
  | 'city'
  | 'name'
  | 'callsign'
  | 'reg'
  | 'acType'
  | 'gate'
  | 'seat'
  | 'fix'
  | 'symptom'
  | 'wx'
  | 'warning';

export type FactId =
  | 'callsign'
  | 'acType'
  | 'reg'
  | 'origCity'
  | 'origIcao'
  | 'destCity'
  | 'destIcao'
  | 'altCity'
  | 'altIcao'
  | 'captain'
  | 'fo'
  | 'purser'
  | 'cabinCrew'
  | 'adults'
  | 'infants'
  | 'gate'
  | 'boarding'
  | 'etd'
  | 'eta'
  | 'cruiseFl'
  | 'stepFl'
  | 'fuel'
  | 'origWind'
  | 'origQnh'
  | 'destWind'
  | 'destQnh'
  | 'evtTime'
  | 'symptom'
  | 'wx'
  | 'warning'
  | 'age'
  | 'seat'
  | 'devNm'
  | 'evtFl'
  | 'fuelRem'
  | 'holdFix'
  | 'holdFl'
  | 'holdMin'
  | 'traffic'
  | 'landTime';

/** Canonical value: numbers for numeric groups (time = minutes after midnight, wind = dir*100+speed), keys/strings otherwise. */
export type FactValue = number | string;

export type Fact = {
  id: FactId;
  group: FactGroup;
  value: FactValue;
  /** The value exactly as written in the story (and in the options, before the unit). */
  text: string;
  /** Index of the sentence the value is first written in. */
  sentence: number;
};

export type OptionKind = 'correct' | 'intrusion' | 'near' | 'plausible';

export type Option = {
  /** The text shown on the button (value + unit). */
  label: string;
  /** The value part (equal to a fact's `text` for the correct option and intrusions). */
  core: string;
  value: FactValue;
  kind: OptionKind;
  /** For an intrusion: the story fact it was taken from. */
  sourceFact?: FactId;
};

export type Question = {
  factId: FactId;
  group: FactGroup;
  prompt: string;
  options: Option[];
  correctIndex: number;
  /** How the option set was built (for tests and the review). */
  structure: 'window' | 'pairs' | 'triple' | 'factorial' | 'pool';
};

export type Story = {
  sentences: string[];
  facts: Fact[];
  /** Event kind used by the story. */
  event: 'medical' | 'weather' | 'technical';
  /** Extra episode near the destination, if any. */
  episode: 'none' | 'holding' | 'diversion';
};

export type ArithItem = { text: string; answer: number };

export type FlightMemorySession = {
  seed: number;
  difficulty: Difficulty;
  lang: Lang;
  story: Story;
  questions: Question[];
  arithmetic: ArithItem[];
};

export type Settings = {
  difficulty: Difficulty;
  lang: Lang;
  mode: PracticeMode;
};
