// Interview prep (Captain interview · Pro 2 group exercise · Pro 3 SIAP interview).
//
// Content rule: questions and follow-up chains come from candidates' accounts
// and a prep sheet; the answer frameworks and examples are written here and
// are generic. No candidate's personal answers are stored in this module.

export type Lang = 'th' | 'en';

/** Text in one or both languages. At least one is set. */
export type Bilingual = { th?: string; en?: string };

export type Stage = 'captain' | 'pro2' | 'pro3';

export type ThemeId =
  | 'intro'
  | 'motivation'
  | 'self'
  | 'family'
  | 'education'
  | 'work'
  | 'failure'
  | 'teamwork'
  | 'safety'
  | 'knowledge'
  | 'reflection'
  | 'trap'
  | 'light'
  | 'closing';

/** The 10 dimensions a SIAP psychologist most likely scores (see competencies.ts). */
export type CompetencyId =
  | 'motivation'
  | 'insight'
  | 'stress'
  | 'conflict'
  | 'teamwork'
  | 'safety'
  | 'stability'
  | 'consistency'
  | 'communication'
  | 'learning';

export type FrameworkId =
  | 'intro'
  | 'work'
  | 'motivation'
  | 'star'
  | 'decision'
  | 'weakness'
  | 'strength'
  | 'self'
  | 'personal'
  | 'light'
  | 'safety'
  | 'ethics'
  | 'opinion'
  | 'knowledge'
  | 'selfrate'
  | 'reflection'
  | 'planb'
  | 'future'
  | 'trap'
  | 'closing'
  | 'group'
  | 'observe';

/** Where a question was reported. Candidate sources only; research sources live in sources.ts. */
export type QuestionSource = 'sheet' | 'friends' | 'form' | 'blog' | 'pantip' | 'tutor' | 'siap' | 'common';

export type InterviewQuestion = {
  /** Stable id: stored answers are keyed by it, so never renumber. */
  id: string;
  stage: Stage;
  theme: ThemeId;
  q: Bilingual;
  followUps: Bilingual[];
  measures: CompetencyId[];
  framework: FrameworkId;
  sources: QuestionSource[];
  /** One extra, question-specific hint (Thai). */
  tip?: string;
};

export type Framework = {
  id: FrameworkId;
  name: string;
  /** Steps of a good answer, in order (Thai). */
  steps: string[];
  pitfalls: string[];
  /** A generic example answer. Fictional, never a real candidate's answer. */
  example?: string;
};

export type Competency = {
  id: CompetencyId;
  name: string;
  en: string;
  /** What the psychologist is looking for. */
  looksFor: string;
  positive: string[];
  redFlags: string[];
  /** Matching ICAO observable-behaviour areas / regulatory anchor. */
  anchor: string;
  sources: string[];
};
