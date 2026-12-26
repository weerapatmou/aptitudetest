// SIAP Multitask (MU) practice: five tasks at once. Times are in ms from the start.

import type { VerbalItem } from '@/shared/verbal';

export type Pace = 'relaxed' | 'standard' | 'busy';

export type Settings = {
  /** Run length in seconds. 330 is the SIAP-described length; shorter runs are practice. */
  durationSec: number;
  pace: Pace;
  /** Language of the spoken questions (task 5). */
  lang: 'th' | 'en';
  muted: boolean;
  /** Show task-5 questions as text too (always on when muted or TTS is missing). */
  showQuestionText: boolean;
  speechRate: number;
};

export type TaskId = 'plot' | 'arrow' | 'math' | 'gauge' | 'verbal';
export const TASK_IDS: TaskId[] = ['plot', 'arrow', 'math', 'gauge', 'verbal'];

/** Task 1: the lamp turns green at `t`; the coordinate must be plotted before `end`. */
export type LampEvent = { id: number; t: number; end: number; col: number; row: number };

/** Task 2: the arrow shows `value` from `t` until `end` (epochs are back to back). */
export type ArrowEpoch = { id: number; t: number; end: number; value: number };

/** Task 3: a self-paced arithmetic item. */
export type MathItem = { id: number; text: string; answer: number };

/**
 * Task 4: the needle starts drifting out of the band at `t`, is outside from
 * `exitT`, and must be reported (Up/Down) before `deadline`.
 */
export type GaugeExcursion = { id: number; t: number; exitT: number; deadline: number; dir: 'up' | 'down' };

/** Task 4: "report position" prompt, answerable until `deadline`. */
export type GaugeReport = { id: number; t: number; deadline: number };

/** Task 5: a spoken question, answerable until `deadline`. */
export type VerbalEvent = { id: number; t: number; deadline: number; item: VerbalItem };

/** Smooth in-band drift of the gauge needle: a sum of two sines. */
export type GaugeWander = { a1: number; p1: number; f1: number; a2: number; p2: number; f2: number };

/** Up/down drift of the task-2 arrow. */
export type ArrowMotion = { period: number; phase: number };

export type Schedule = {
  seed: number;
  durationMs: number;
  lamps: LampEvent[];
  arrows: ArrowEpoch[];
  math: MathItem[];
  excursions: GaugeExcursion[];
  reports: GaugeReport[];
  verbal: VerbalEvent[];
  wander: GaugeWander;
  arrowMotion: ArrowMotion;
};

// ── user actions (all logged with their time) ────────────────────────────────

export type Logs = {
  plotClicks: { t: number; col: number; row: number }[];
  arrowEntries: { t: number; value: number }[];
  mathAnswers: { t: number; id: number; value: number }[];
  gaugePresses: { t: number; dir: 'up' | 'down' }[];
  /** `pos` is the needle position (0–100) at the moment of the answer. */
  gaugeReports: { t: number; reportId: number; zone: number; pos: number }[];
  verbalAnswers: { t: number; id: number; correct: boolean; method: 'typed' | 'self' }[];
};

export const emptyLogs = (): Logs => ({
  plotClicks: [],
  arrowEntries: [],
  mathAnswers: [],
  gaugePresses: [],
  gaugeReports: [],
  verbalAnswers: [],
});
