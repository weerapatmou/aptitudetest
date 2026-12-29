import { useCallback, useEffect, useState } from 'react';
import type { CompetencyId, InterviewQuestion } from './types';
import { FORM_FIELDS, TIMELINE_ROWS } from './data/pro2Form';
import { STAGE_LABEL, textOf } from './data/questions';

// Everything the user writes stays in this browser (localStorage). The pure
// parse/serialise functions below are what the tests cover.

export const KEYS = {
  answers: 'interview:answers',
  stars: 'interview:stars',
  form: 'interview:form',
  ratings: 'interview:ratings',
  launch: 'interview:launch',
  prep: 'interview:prep',
  techqa: 'interview:techqa',
  avmed: 'interview:avmed',
  guideRead: 'interview:guide-read',
  guideTarget: 'interview:guide-target',
} as const;

export type Answer = { text: string; updated: number };
export type Answers = Record<string, Answer>;

export type TimelineRow = { from: string; to: string; desc: string };
export type FormState = {
  name: string;
  birthday: string;
  rows: TimelineRow[];
  fields: Record<string, string>;
  submittedAt?: number;
};

export type RatedItem = { qid?: string; text: string; ratings: Partial<Record<CompetencyId, number>> };
export type RatedSession = { at: number; label: string; items: RatedItem[] };

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export function parseAnswers(raw: unknown): Answers {
  if (!isObj(raw)) return {};
  const out: Answers = {};
  for (const [id, v] of Object.entries(raw)) {
    if (isObj(v) && typeof v.text === 'string') out[id] = { text: v.text, updated: typeof v.updated === 'number' ? v.updated : 0 };
    else if (typeof v === 'string') out[id] = { text: v, updated: 0 };
  }
  return out;
}

export function parseStars(raw: unknown): string[] {
  return Array.isArray(raw) ? Array.from(new Set(raw.filter((x): x is string => typeof x === 'string'))) : [];
}

export function emptyForm(): FormState {
  return { name: '', birthday: '', rows: Array.from({ length: TIMELINE_ROWS }, () => ({ from: '', to: '', desc: '' })), fields: {} };
}

export function parseForm(raw: unknown): FormState {
  const base = emptyForm();
  if (!isObj(raw)) return base;
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const rows = Array.isArray(raw.rows) ? raw.rows : [];
  const fields: Record<string, string> = {};
  if (isObj(raw.fields)) for (const f of FORM_FIELDS) if (typeof raw.fields[f.id] === 'string') fields[f.id] = raw.fields[f.id] as string;
  return {
    name: str(raw.name),
    birthday: str(raw.birthday),
    rows: base.rows.map((_, i) => {
      const r = rows[i];
      return isObj(r) ? { from: str(r.from), to: str(r.to), desc: str(r.desc) } : { from: '', to: '', desc: '' };
    }),
    fields,
    submittedAt: typeof raw.submittedAt === 'number' ? raw.submittedAt : undefined,
  };
}

export function parseRatings(raw: unknown): RatedSession[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isObj)
    .map((s) => ({
      at: typeof s.at === 'number' ? s.at : 0,
      label: typeof s.label === 'string' ? s.label : '',
      items: Array.isArray(s.items)
        ? s.items.filter(isObj).map((it) => ({
            qid: typeof it.qid === 'string' ? it.qid : undefined,
            text: typeof it.text === 'string' ? it.text : '',
            ratings: isObj(it.ratings)
              ? (Object.fromEntries(Object.entries(it.ratings).filter(([, n]) => typeof n === 'number' && n >= 1 && n <= 5)) as RatedItem['ratings'])
              : {},
          }))
        : [],
    }));
}

/** Keep the newest sessions only. */
export const MAX_SESSIONS = 30;
export function addSession(list: RatedSession[], s: RatedSession): RatedSession[] {
  return [s, ...list].slice(0, MAX_SESSIONS);
}

// ── export / import ──────────────────────────────────────────────────────────

export type Bundle = { app: 'tg-interview'; version: 1; answers: Answers; stars: string[]; form: FormState };

export function exportBundle(answers: Answers, stars: string[], form: FormState): string {
  const b: Bundle = { app: 'tg-interview', version: 1, answers, stars, form };
  return JSON.stringify(b, null, 2);
}

/** Parse an exported file; null when it is not one. */
export function importBundle(json: string): Omit<Bundle, 'app' | 'version'> | null {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    return null;
  }
  if (!isObj(raw) || raw.app !== 'tg-interview') return null;
  return { answers: parseAnswers(raw.answers), stars: parseStars(raw.stars), form: parseForm(raw.form) };
}

/** Printable Markdown of the answered questions, grouped by stage. */
export function toMarkdown(questions: InterviewQuestion[], answers: Answers): string {
  const lines: string[] = ['# คำตอบสัมภาษณ์ของฉัน', ''];
  for (const stage of ['captain', 'pro2', 'pro3'] as const) {
    const qs = questions.filter((q) => q.stage === stage && answers[q.id]?.text.trim());
    if (!qs.length) continue;
    lines.push(`## ${STAGE_LABEL[stage]}`, '');
    for (const q of qs) {
      lines.push(`### ${textOf(q.q, stage === 'pro3' ? 'en' : 'th')}`, '', answers[q.id]!.text.trim(), '');
    }
  }
  return lines.join('\n');
}

// ── hooks ────────────────────────────────────────────────────────────────────

function read(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}
function write(key: string, v: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* quota / privacy mode */
  }
}

export function useStored<T>(key: string, parse: (raw: unknown) => T): [T, (next: T | ((prev: T) => T)) => void] {
  const [v, setV] = useState<T>(() => parse(typeof window === 'undefined' ? null : read(key)));
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === key) setV(parse(read(key)));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key, parse]);
  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      setV((prev) => {
        const val = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
        write(key, val);
        return val;
      }),
    [key],
  );
  return [v, set];
}

/** A list of checked ids (prep roadmap, checklists). */
export function parseIdList(raw: unknown): string[] {
  return Array.isArray(raw) ? Array.from(new Set(raw.filter((x): x is string => typeof x === 'string'))) : [];
}

/** Leitner box per flashcard id: 1 = review soon … LEITNER_MAX = known. */
export const LEITNER_MAX = 5;
export type Leitner = Record<string, number>;

export function parseLeitner(raw: unknown): Leitner {
  const out: Leitner = {};
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) if (typeof v === 'number' && Number.isFinite(v)) out[k] = Math.max(1, Math.min(LEITNER_MAX, Math.round(v)));
  return out;
}

/** "Know it" moves a card up one box; "again" sends it back to box 1. */
export function leitnerMark(l: Leitner, id: string, known: boolean): Leitner {
  const box = l[id] ?? 1;
  return { ...l, [id]: known ? Math.min(LEITNER_MAX, box + 1) : 1 };
}

export const useAnswers = () => useStored(KEYS.answers, parseAnswers);
export const useStars = () => useStored(KEYS.stars, parseStars);
export const useForm = () => useStored(KEYS.form, parseForm);
export const useRatings = () => useStored(KEYS.ratings, parseRatings);
export const usePrepChecks = () => useStored(KEYS.prep, parseIdList);
export const useTechBoxes = () => useStored(KEYS.techqa, parseLeitner);
export const useAvmedChecks = () => useStored(KEYS.avmed, parseIdList);
export const useGuideRead = () => useStored(KEYS.guideRead, parseIdList);

/** Open the guide at a chapter from another page (read once by the guide). */
export function setGuideTarget(id: string) {
  try {
    window.sessionStorage.setItem(KEYS.guideTarget, id);
  } catch {
    /* ignore */
  }
}

export function takeGuideTarget(): string | null {
  try {
    const id = window.sessionStorage.getItem(KEYS.guideTarget);
    window.sessionStorage.removeItem(KEYS.guideTarget);
    return id;
  } catch {
    return null;
  }
}

// ── launching a mock session from another page ───────────────────────────────

export type Launch =
  | { kind: 'questions'; ids: string[] }
  | { kind: 'form' };

export function setLaunch(l: Launch) {
  try {
    window.sessionStorage.setItem(KEYS.launch, JSON.stringify(l));
  } catch {
    /* ignore */
  }
}

/** Read and clear the pending launch request. */
export function takeLaunch(): Launch | null {
  try {
    const raw = window.sessionStorage.getItem(KEYS.launch);
    window.sessionStorage.removeItem(KEYS.launch);
    if (!raw) return null;
    const v = JSON.parse(raw) as unknown;
    if (isObj(v) && v.kind === 'form') return { kind: 'form' };
    if (isObj(v) && v.kind === 'questions' && Array.isArray(v.ids)) return { kind: 'questions', ids: v.ids.filter((x): x is string => typeof x === 'string') };
    return null;
  } catch {
    return null;
  }
}
