import type { Pro1Level } from '@/pro1';

/**
 * Fact groups. A group fixes how a value is drawn and written, and which other
 * facts can be an *intrusion* for a question (a value of the same group that
 * appears elsewhere in the passage).
 */
export type Group =
  | 'time'
  | 'name'
  | 'place'
  | 'day'
  | 'colour'
  | 'flight'
  | 'gate'
  | 'seat'
  | 'countS'
  | 'countL'
  | 'moneyS'
  | 'moneyL'
  | 'moneyM'
  | 'percent'
  | 'minutes'
  | 'seconds'
  | 'km'
  | 'kg'
  | 'temp'
  | 'year'
  | 'age'
  | 'room';

export type PlaceScope = 'dom' | 'intl' | 'any';

/** A slot in a prose template. Numeric ranges are inclusive; times are minutes after midnight. */
export type SlotSpec = {
  id: string;
  g: Group;
  /** The question asked about this fact (English, no slot values). */
  q: string;
  min?: number;
  max?: number;
  step?: number;
  scope?: PlaceScope;
  /** This value must be greater than that slot's value. */
  gt?: string;
};

/** Paragraph tier: 0 = every level, 1 = Normal and Hard, 2 = Hard only. */
export type ParaSpec = { tier: 0 | 1 | 2; text: string };

export type Template = {
  id: string;
  title: string;
  /** Thai label for the text type. */
  kind: string;
  slots: SlotSpec[];
  paras: ParaSpec[];
};

export type FactValue = number | string;

export type Fact = {
  id: string;
  group: Group;
  value: FactValue;
  text: string;
  /** Paragraph index in the rendered passage. */
  para: number;
  /** Sentence index within the paragraph. */
  sentence: number;
  question: string;
};

export type Segment = { t: 'text'; text: string } | { t: 'fact'; id: string };

export type Passage = {
  templateId: string;
  title: string;
  kind: string;
  paragraphs: Segment[][];
  facts: Fact[];
  words: number;
};

/**
 * correct; swap = the same kind of value from the nearest related event;
 * intrusion = another value of that kind from the passage; near / far =
 * plausible values that are not in the passage.
 */
export type OptionKind = 'correct' | 'swap' | 'intrusion' | 'near' | 'far';

export type MOption = { text: string; kind: OptionKind; sourceFact?: string };

export type MQuestion = {
  id: string;
  factId: string;
  stem: string;
  options: MOption[];
  correctIndex: number;
  para: number;
  structure: string;
};

export type MemorySet = {
  level: Pro1Level;
  seed: number;
  passage: Passage;
  questions: MQuestion[];
};
