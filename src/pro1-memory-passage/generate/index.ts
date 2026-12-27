import { makeRng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import type { MemorySet, Passage, SlotSpec, Template } from '../types';
import { MEMORY_LEVELS, WORD_TOLERANCE } from '../difficulty';
import { TEMPLATES } from './templates';
import { buildPassage, passageText } from './passage';
import { K, buildQuestions } from './questions';

export { TEMPLATES } from './templates';
export { passageText, factSentence, sentencesOf, renderParagraph, article } from './passage';
export { partnerOf, K } from './questions';

const MAX_ATTEMPTS = 200;

/** A balanced deck: each value 0..k-1 appears ⌊n/k⌋ or ⌈n/k⌉ times, shuffled. */
function balancedDeck(n: number, k: number, rng: ReturnType<typeof makeRng>): number[] {
  const offset = rng.int(0, k);
  return rng.shuffle(Array.from({ length: n }, (_, i) => (i + offset) % k));
}

export function templateFor(seed: number, templateId?: string): Template {
  if (templateId) {
    const t = TEMPLATES.find((x) => x.id === templateId);
    if (t) return t;
  }
  return TEMPLATES[makeRng((seed ^ 0x5bd1e995) >>> 0).int(0, TEMPLATES.length)]!;
}

/** Passage + questions for a level. Same seed, same set. */
export function generateMemorySet(level: Pro1Level, seed: number, templateId?: string): MemorySet {
  const tpl = templateFor(seed, templateId);
  const slots = new Map<string, SlotSpec>(tpl.slots.map((s) => [s.id, s]));
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt + 1, 0x9e3779b1)) >>> 0);
    const passage = buildPassage(tpl, level, rng);
    if (!passage) continue;
    const positions = balancedDeck(MEMORY_LEVELS[level].questions, K, rng);
    const questions = buildQuestions(passage, slots, level, positions, rng);
    if (!questions) continue;
    const set: MemorySet = { level, seed, passage, questions };
    if (verifyMemorySet(set) === null) return set;
  }
  throw new Error(`pro1-memory-passage: no valid ${level} set for seed ${seed} (${tpl.id})`);
}

/** Grammar slips the templates must never produce. */
export function grammarIssues(text: string): string[] {
  const issues: string[] = [];
  // "a" before a vowel sound / "an" before a consonant sound (with the usual exceptions).
  for (const m of text.matchAll(/\b([Aa]n?) ([A-Za-z0-9]+)/g)) {
    const art = m[1]!.toLowerCase();
    const w = m[2]!;
    const lw = w.toLowerCase();
    const vowelSound = /^[aeiou]/.test(lw) && !/^(uni|use|usu|eu|one|once)/.test(lw) || /^8/.test(w) || /^(hour|honest)/.test(lw);
    if (art === 'a' && vowelSound) issues.push(`"${m[0]}"`);
    if (art === 'an' && !vowelSound) issues.push(`"${m[0]}"`);
  }
  if (/ {2}/.test(text)) issues.push('double space');
  if (/ [,.]/.test(text)) issues.push('space before punctuation');
  if (/[.!?] [a-z]/.test(text)) issues.push('lower-case sentence start');
  if (/\b(1|one) (minutes|seconds|passengers|cadets|staff|days|weeks|hours|years|months|nights)\b/.test(text)) issues.push('singular count');
  if (/\{|\}|undefined|NaN/.test(text)) issues.push('unfilled slot');
  return issues;
}

/** Why a set is invalid, or null when every rule holds. */
export function verifyMemorySet(set: MemorySet): string | null {
  const spec = MEMORY_LEVELS[set.level];
  const p: Passage = set.passage;
  if (set.questions.length !== spec.questions) return 'question count';
  if (Math.abs(p.words - spec.targetWords) > spec.targetWords * WORD_TOLERANCE) return `words ${p.words}`;
  const text = passageText(p);
  const g = grammarIssues(text);
  if (g.length) return `grammar: ${g.join(', ')}`;
  const perPara = new Map<number, number>();
  const factIds = new Set<string>();
  const factTexts = p.facts.map((f) => f.text.toLowerCase());
  for (const q of set.questions) {
    const f = p.facts.find((x) => x.id === q.factId);
    if (!f) return 'question without fact';
    if (factIds.has(f.id)) return 'fact asked twice';
    factIds.add(f.id);
    perPara.set(f.para, (perPara.get(f.para) ?? 0) + 1);
    if ((perPara.get(f.para) ?? 0) > 2) return 'more than 2 questions from one paragraph';
    if (q.options.length !== K) return 'option count';
    const texts = q.options.map((o) => o.text.toLowerCase());
    if (new Set(texts).size !== K) return 'duplicate options';
    // Exactly one option is this fact's value; it is the keyed one.
    if (texts.filter((t) => t === f.text.toLowerCase()).length !== 1) return 'answer text count';
    if (q.options[q.correctIndex]?.text !== f.text) return 'keyed option is not the fact';
    if (q.options.filter((o) => o.kind === 'correct').length !== 1) return 'correct kind count';
    // Stems carry no values: nothing in a stem gives away any answer.
    if (/\d/.test(q.stem)) return `digit in stem: ${q.stem}`;
    const ls = q.stem.toLowerCase();
    for (const t of factTexts) if (t.length >= 3 && new RegExp(`\\b${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(ls)) return `stem leaks "${t}"`;
    // A swap / intrusion label must point at a real passage fact with that text.
    for (const o of q.options) {
      if (o.kind === 'swap' || o.kind === 'intrusion') {
        const src = p.facts.find((x) => x.id === o.sourceFact);
        if (!src || src.text.toLowerCase() !== o.text.toLowerCase()) return 'bad intrusion source';
      }
      if ((o.kind === 'near' || o.kind === 'far') && p.facts.some((x) => x.group === f.group && x.text.toLowerCase() === o.text.toLowerCase()))
        return 'near/far value is in the passage';
    }
  }
  // Spread: every paragraph is asked about before any gets a second question.
  if (perPara.size !== Math.min(p.paragraphs.length, spec.questions)) return 'a paragraph has no question';
  return null;
}
