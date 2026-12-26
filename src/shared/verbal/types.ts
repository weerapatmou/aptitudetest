// Shared verbal question bank: SIAP-style questions asked aloud while the hands
// and eyes are busy (Multitask task 5, Target Tracking, Dot Walking examiner).

export type VerbalLang = 'th' | 'en';

/** One TTS chunk; each part is spoken with its own voice (Thai or English). */
export type SpeechPart = { text: string; lang: VerbalLang };

export type VerbalKind =
  | 'spellBack' // "Spell STOCKHOLM backward"
  | 'teenTimes' // 11–19 × 11–19, e.g. 13 × 11
  | 'twoByOne' // 2-digit × 1-digit, e.g. 23 × 7
  | 'digitsBack' // "Repeat 9 3 8 1 backward"
  | 'dayArith' // "What day was it 2 days ago?"
  | 'capital' // "What is the capital of Germany?"
  | 'timeArith'; // "It is 14:40. What time will it be in 35 minutes?"

/** Working-memory load: 1 light · 2 medium · 3 heavy. */
export type VerbalLoad = 1 | 2 | 3;

/** How a typed answer is normalised before it is compared. */
export type AnswerInput = 'digits' | 'letters' | 'text' | 'time';

export type VerbalItem = {
  kind: VerbalKind;
  load: VerbalLoad;
  /** On-screen question text. */
  prompt: Record<VerbalLang, string>;
  /** Spoken question. */
  speech: Record<VerbalLang, SpeechPart[]>;
  /** Spoken answer (for the reveal). */
  spokenAnswer: Record<VerbalLang, SpeechPart[]>;
  /** Compact answer shown at the reveal, never the question. */
  answer: Record<VerbalLang, string>;
  /** Normalised typed answers that count as correct (see normalizeAnswer). */
  accept: string[];
  input: AnswerInput;
  /** Stable content key, used to avoid asking the same thing twice in a session. */
  key: string;
};

export type VerbalOptions = {
  /** Kinds allowed; the generator picks among those that support the load. */
  kinds?: readonly VerbalKind[];
  load?: VerbalLoad;
  /** Weekday for day arithmetic, 0 = Sunday … 6 = Saturday (pass new Date().getDay()). */
  today?: number;
};
