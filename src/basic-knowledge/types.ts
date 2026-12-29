// Basic Knowledge (TG written round): lessons with animated figures, plus past
// exams. Content rule: every lesson and question here is written fresh for
// this site. Topics follow the user's notes (Tang) and the tutor folder
// (Tutor); nothing is copied from those PDFs.

import type { Mode } from '@/demo/home/catalog';
import type { MascotPose } from '@/shared/brand/Mascot';

export type Lang = 'th' | 'en';

/**
 * Text in both languages. Thai keeps technical terms in English brackets:
 * "แรงยก (Lift)". Inline markup in either string: **bold**, `formula`, and a
 * blank line starts a new paragraph.
 */
export type Bi = { th: string; en: string };

/** A choice is the same in both languages (numbers, names) or bilingual. */
export type Choice = string | Bi;

/** Re-computes an answer from its inputs so tests can check the stored one. */
export type Calc = { got: () => number; want: number; tol?: number };

export type Block =
  | { kind: 'heading'; text: Bi }
  | { kind: 'text'; body: Bi }
  | { kind: 'list'; items: Bi[]; title?: Bi; ordered?: boolean }
  /** Key terms; the English is what the exam paper uses. */
  | { kind: 'terms'; items: { en: string; th: string; note?: Bi }[] }
  /** A formula card. `expr` is plain text with Unicode: "v² = u² + 2as". */
  | { kind: 'formula'; expr: string; label?: Bi; vars?: { sym: string; meaning: Bi }[] }
  /** An animated / interactive figure from the registry (figures/index.ts). */
  | { kind: 'figure'; id: string; caption?: Bi; params?: Record<string, number> }
  /** Worked example: exam-style question, optional choices, step-by-step solution. */
  | { kind: 'example'; q: Bi; choices?: Choice[]; answer?: number; steps: Bi[]; from?: string; calc?: Calc }
  /** Quick check: one multiple-choice question with an explanation. */
  | { kind: 'check'; q: Bi; choices: Choice[]; answer: number; why: Bi; calc?: Calc }
  /** Captain Hoot's tip bubble. */
  | { kind: 'tip'; body: Bi; pose?: MascotPose }
  | { kind: 'table'; head: Choice[]; rows: Choice[][]; caption?: Bi }
  /** Facts that change (CEO, fleet, current affairs): shown with an "as of, check before the exam" badge. */
  | { kind: 'asof'; asOf: string; body: Bi }
  /** Flip cards (vocabulary, quick facts). */
  | { kind: 'flashcards'; cards: { front: Bi; back: Bi }[] }
  /** Link to a practice module elsewhere on the site. */
  | { kind: 'practice'; mode: Mode; label: Bi }
  /** Link to another lesson: "tang/physics/incline". */
  | { kind: 'see'; to: string; label: Bi };

export type Lesson = {
  /** Unique within its subject; used in the URL. */
  id: string;
  title: Bi;
  summary: Bi;
  /** Rough reading + playing time. */
  minutes?: number;
  /** How often it shows up, e.g. "2025: 6 ข้อ". */
  weight?: Bi;
  /** Unit header; consecutive lessons with the same group are listed together. */
  group?: Bi;
  /** The book chapter this lesson teaches: "Schaum's College Physics · Ch. 14". */
  ref?: string;
  /** Syllabus subsections this lesson covers (ids from content/tang/syllabus.ts). */
  covers?: string[];
  blocks: Block[];
  /** End-of-chapter quiz, run in the exam runner. */
  quiz?: ExamQuestion[];
};

export type Subject = {
  id: string;
  title: Bi;
  blurb: Bi;
  /** CSS colour for the subject dot and accents. */
  color: string;
  lessons: Lesson[];
};

/** A lesson as the course and subject pages list it: everything but its blocks and quiz. */
export type LessonInfo = Pick<Lesson, 'id' | 'title' | 'summary' | 'minutes' | 'weight' | 'group' | 'ref'> & {
  quizCount: number;
  /** The on-demand part (chapter group) that holds the full lesson, in subjects that load lazily. */
  part?: string;
};

/**
 * A subject as the pages see it. Small subjects hold their lessons in memory;
 * big ones (Tang physics and maths) list lesson infos up front and load a
 * chapter group's full lessons the first time one of them opens.
 */
export type SubjectEntry = Omit<Subject, 'lessons'> & {
  lessons: LessonInfo[];
  /** The full lesson: right away once its part has loaded, otherwise a promise. */
  lesson: (id: string) => Lesson | Promise<Lesson>;
  /** Every full lesson in list order (tests and tooling). */
  loadAll: () => Promise<Lesson[]>;
};

export type ExamQuestion = {
  id: string;
  q: Bi;
  choices: Choice[];
  answer: number;
  explain: Bi;
  /** Lesson that teaches it: "tang/physics/incline". */
  lesson?: string;
  /** Shown when the recalled question was unclear and was completed or fixed. */
  note?: Bi;
  figure?: { id: string; params?: Record<string, number> };
  calc?: Calc;
};

export type ExamSection = { id: string; title: Bi; questions: ExamQuestion[] };

export type ExamSet = {
  id: string;
  title: Bi;
  blurb: Bi;
  /** Time limit for the whole set in timed mode. */
  minutes: number;
  sections: ExamSection[];
};

export type CourseId = 'tang' | 'tutor';

export type Course = {
  id: CourseId;
  title: Bi;
  blurb: Bi;
  subjects: SubjectEntry[];
  exams: ExamSet[];
};

/** Props every figure receives. */
export type FigureProps = { lang: Lang; params?: Record<string, number> };
