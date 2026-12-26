import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, type LevelSpec } from '../difficulty';
import type { ArithItem, Difficulty, Fact, FactId, FlightMemorySession, Lang, Question, Story } from '../types';
import { buildOptions } from './distractors';
import { PROMPTS, buildStory } from './story';

export { LEVELS } from '../difficulty';
export { FACT_LABEL, PROMPTS } from './story';
export { containsToken, tokenIndex } from './format';

const derive = (seed: number, attempt: number) => makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);

/** City and code of one airport are one memory item: ask only one of them. */
const SAME_ITEM: FactId[][] = [
  ['origCity', 'origIcao'],
  ['destCity', 'destIcao'],
  ['altCity', 'altIcao'],
];

const EVENT_FACTS: FactId[] = ['symptom', 'wx', 'warning'];

function pickFacts(story: Story, spec: LevelSpec, rng: Rng): Fact[] {
  const pool = rng.shuffle(story.facts.slice());
  // The event itself and one schedule time are always asked.
  const must = pool.filter((f) => EVENT_FACTS.includes(f.id)).slice(0, 1);
  const sched = rng.shuffle(pool.filter((f) => f.id === 'etd' || f.id === 'eta')).slice(0, 1);
  const chosen: Fact[] = [...must, ...sched];
  const perGroup = new Map<string, number>();
  for (const f of chosen) perGroup.set(f.group, (perGroup.get(f.group) ?? 0) + 1);
  for (const f of pool) {
    if (chosen.length >= spec.questions + 4) break; // a few spares in case one cannot be built
    if (chosen.includes(f)) continue;
    if ((perGroup.get(f.group) ?? 0) >= spec.groupCap) continue;
    const pair = SAME_ITEM.find((p) => p.includes(f.id));
    if (pair && chosen.some((c) => pair.includes(c.id))) continue;
    chosen.push(f);
    perGroup.set(f.group, (perGroup.get(f.group) ?? 0) + 1);
  }
  return chosen;
}

function buildQuestions(story: Story, spec: LevelSpec, lang: Lang, rng: Rng): Question[] | null {
  const facts = pickFacts(story, spec, rng);
  const questions: Question[] = [];
  for (const f of facts) {
    if (questions.length >= spec.questions) break;
    let built = null;
    for (let t = 0; t < 6 && !built; t++) built = buildOptions(f, story, spec, lang, rng);
    if (!built) continue;
    const { options, structure } = built;
    // Uniform answer position: the correct option goes to a random slot.
    const correctIndex = rng.int(0, 4);
    const distractors = rng.shuffle(options.slice(1));
    const ordered = [...distractors.slice(0, correctIndex), options[0]!, ...distractors.slice(correctIndex)];
    questions.push({
      factId: f.id,
      group: f.group,
      prompt: PROMPTS[f.id][lang],
      options: ordered,
      correctIndex,
      structure,
    });
  }
  if (questions.length < spec.questions) return null;
  return rng.shuffle(questions);
}

/** Mental-arithmetic interference items (practice block, not scored). */
export function generateArithmetic(rng: Rng, count = 80): ArithItem[] {
  const out: ArithItem[] = [];
  for (let i = 0; i < count; i++) {
    const kind = rng.int(0, 4);
    if (kind === 0) {
      const a = rng.int(12, 90);
      const b = rng.int(12, 90);
      out.push({ text: `${a} + ${b}`, answer: a + b });
    } else if (kind === 1) {
      const a = rng.int(30, 99);
      const b = rng.int(11, a);
      out.push({ text: `${a} − ${b}`, answer: a - b });
    } else if (kind === 2) {
      const a = rng.int(3, 10);
      const b = rng.int(4, 13);
      out.push({ text: `${a} × ${b}`, answer: a * b });
    } else {
      const b = rng.int(3, 10);
      const q = rng.int(3, 13);
      out.push({ text: `${b * q} ÷ ${b}`, answer: q });
    }
  }
  return out;
}

export function generateSession(seed: number, difficulty: Difficulty, lang: Lang): FlightMemorySession {
  const spec = LEVELS[difficulty];
  for (let attempt = 0; attempt < 300; attempt++) {
    const rng = derive(seed, attempt);
    const story = buildStory(rng, spec, lang);
    if (!story) continue;
    const questions = buildQuestions(story, spec, lang, rng);
    if (!questions) continue;
    const arithmetic = generateArithmetic(derive(seed, 0x5eed + attempt));
    return { seed, difficulty, lang, story, questions, arithmetic };
  }
  throw new Error(`flight-memory: no valid session for seed ${seed} (${difficulty})`);
}

/** Cheap preview signature for the anti-repeat seed picker. */
export function sessionSignature(s: FlightMemorySession): string {
  return `${s.difficulty}|${s.story.sentences[0]}`;
}
