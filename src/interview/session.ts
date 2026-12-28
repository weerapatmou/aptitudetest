import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Bilingual, CompetencyId, InterviewQuestion, Lang, Stage } from './types';
import { FORM_FIELDS, GENERIC_PROBES } from './data/pro2Form';
import { QUESTION_BY_ID } from './data/questions';
import type { FormState } from './store';

// Builds the ordered list of things the mock interviewer says.

export type MockItem = {
  key: string;
  qid?: string;
  text: Bilingual;
  lang: Lang;
  followUp: boolean;
  measures: CompetencyId[];
  /** What the candidate wrote on the form, shown on screen (not spoken). */
  quote?: string;
};

export type MockStage = Stage | 'mixed';
export type MockConfig = {
  stage: MockStage;
  count: number;
  /** 0..1 chance of a follow-up after each question that has one. */
  followChance: number;
  pool: 'all' | 'starred';
  /** Captain round: share of questions asked in English when both languages exist. */
  englishShare?: number;
};

/** Psychologists (Pro 2/3) speak English; the captains mostly Thai with some English. */
export function pickLang(q: Bilingual, stage: Stage, rng: Rng, englishShare = 0.3): Lang {
  if (stage !== 'captain') return q.en ? 'en' : 'th';
  if (q.th && q.en) return rng.next() < englishShare ? 'en' : 'th';
  return q.th ? 'th' : 'en';
}

const sameOr = (b: Bilingual, lang: Lang): Lang => (b[lang] ? lang : lang === 'th' ? 'en' : 'th');

function withFollowUp(q: InterviewQuestion, lang: Lang, rng: Rng, chance: number, i: number): MockItem[] {
  const main: MockItem = { key: `${q.id}#${i}`, qid: q.id, text: q.q, lang, followUp: false, measures: q.measures };
  if (!q.followUps.length || rng.next() >= chance) return [main];
  const f = rng.pick(q.followUps);
  return [main, { key: `${q.id}#${i}f`, qid: q.id, text: f, lang: sameOr(f, lang), followUp: true, measures: q.measures }];
}

/** A shuffled session of `count` questions (follow-ups come on top). */
export function buildMockSession(questions: InterviewQuestion[], cfg: MockConfig, rng: Rng, stars: string[] = []): MockItem[] {
  let pool = questions.filter((q) => cfg.stage === 'mixed' || q.stage === cfg.stage);
  if (cfg.pool === 'starred') pool = pool.filter((q) => stars.includes(q.id));
  const n = Math.max(1, cfg.count);
  let picked: InterviewQuestion[];
  if (cfg.pool === 'starred') {
    picked = rng.shuffle(pool).slice(0, n);
  } else {
    // An opener first and a closer last, as in a real interview.
    const intro = pool.filter((q) => q.theme === 'intro');
    const closing = pool.filter((q) => q.theme === 'closing');
    const middle = rng.shuffle(pool.filter((q) => q.theme !== 'intro' && q.theme !== 'closing'));
    const first = n >= 3 && intro.length ? [rng.pick(intro)] : [];
    const last = n >= 3 && closing.length ? [rng.pick(closing)] : [];
    picked = [...first, ...middle.slice(0, n - first.length - last.length), ...last];
  }
  return picked.flatMap((q, i) => withFollowUp(q, pickLang(q.q, q.stage, rng, cfg.englishShare), rng, cfg.followChance, i));
}

/** Practise specific questions in the given order. */
export function buildQuestionSession(ids: string[], rng: Rng, followChance: number): MockItem[] {
  return ids
    .map((id) => QUESTION_BY_ID[id])
    .filter((q): q is InterviewQuestion => !!q)
    .flatMap((q, i) => withFollowUp(q, pickLang(q.q, q.stage, rng), rng, followChance, i));
}

/**
 * A Pro 3 interview driven by the candidate's own form: the opener, one probe
 * per timeline row and per filled field (plus a possible follow-up), then the
 * closers.
 */
export function buildFormSession(form: FormState, rng: Rng, followChance = 0.5): MockItem[] {
  const items: MockItem[] = [];
  const opener = QUESTION_BY_ID['p-intro'];
  if (opener) items.push({ key: 'open', qid: opener.id, text: opener.q, lang: 'en', followUp: false, measures: opener.measures });

  form.rows.forEach((r, i) => {
    if (!r.desc.trim()) return;
    const span = [r.from.trim(), r.to.trim()].filter(Boolean).join(' to ');
    const en = span ? `You wrote what you did from ${span}. Tell me more about that period.` : 'Tell me more about this part of your timeline.';
    items.push({ key: `row${i}`, text: { en }, lang: 'en', followUp: false, measures: ['consistency', 'insight'], quote: r.desc.trim() });
    if (rng.next() < followChance) {
      items.push({ key: `row${i}f`, text: { en: rng.pick(['Why did you make that choice?', 'What did you learn from it?', 'What was the hardest part?']) }, lang: 'en', followUp: true, measures: ['consistency', 'insight'] });
    }
  });

  for (const f of FORM_FIELDS) {
    const v = form.fields[f.id]?.trim();
    if (!v) continue;
    items.push({ key: f.id, text: { en: f.probe }, lang: 'en', followUp: false, measures: ['consistency', 'insight'], quote: v });
    if (rng.next() < followChance) {
      const pool = [...f.followUps, ...GENERIC_PROBES.slice(1)];
      items.push({ key: `${f.id}f`, text: { en: rng.pick(pool) }, lang: 'en', followUp: true, measures: ['consistency', 'insight'] });
    }
  }

  for (const id of ['p-anything-else', 'p-questions']) {
    const q = QUESTION_BY_ID[id];
    if (q) items.push({ key: id, qid: q.id, text: q.q, lang: 'en', followUp: false, measures: q.measures });
  }
  return items;
}

/** Filler words worth noticing in a transcript (Thai and English). */
export const FILLERS = ['um', 'uh', 'erm', 'like', 'you know', 'actually', 'basically', 'แบบ', 'อ่า', 'เอ่อ', 'คือ', 'ประมาณว่า'];

export function countFillers(text: string): number {
  const t = ` ${text.toLowerCase()} `;
  let n = 0;
  for (const f of FILLERS) {
    const re = /[\u0E00-\u0E7F]/.test(f) ? new RegExp(f, 'g') : new RegExp(`\\b${f}\\b`, 'g');
    n += (t.match(re) ?? []).length;
  }
  return n;
}
