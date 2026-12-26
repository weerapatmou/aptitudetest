import { describe, expect, it } from 'vitest';
import { seedCount, scaledTolerance } from '@/shared/testing/seeds';
import { makeRng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, containsToken, generateArithmetic, generateSession } from '../generate';
import type { Difficulty, FlightMemorySession, Lang } from '../types';

const LEVEL_IDS: Difficulty[] = ['easy', 'normal', 'hard'];
const LANGS: Lang[] = ['th', 'en'];
const N = seedCount(30);
const CHUNK = 10;

const cache = new Map<string, FlightMemorySession>();
function session(seed: number, d: Difficulty, lang: Lang): FlightMemorySession {
  const k = `${seed}|${d}|${lang}`;
  let s = cache.get(k);
  if (!s) {
    s = generateSession(seed, d, lang);
    cache.set(k, s);
  }
  return s;
}

const NUMERIC = new Set(['time', 'fl', 'fuel', 'persons', 'minutes', 'nm', 'age', 'qnh']);

function checkSession(s: FlightMemorySession) {
  const spec = LEVELS[s.difficulty];
  expect(s.questions).toHaveLength(spec.questions);
  const asked = new Set<string>();
  for (const q of s.questions) {
    expect(asked.has(q.factId)).toBe(false);
    asked.add(q.factId);
    const fact = s.story.facts.find((f) => f.id === q.factId)!;
    expect(fact).toBeDefined();
    // The answer is written in the story, in the sentence the review shows.
    expect(containsToken(s.story.sentences[fact.sentence]!, fact.text)).toBe(true);

    expect(q.options).toHaveLength(4);
    expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
    // Exactly one option carries the asked value, and it is the keyed one.
    const right = q.options.filter((o) => o.value === fact.value);
    expect(right).toHaveLength(1);
    expect(q.options[q.correctIndex]!.value).toBe(fact.value);
    expect(q.options[q.correctIndex]!.kind).toBe('correct');
    expect(q.options[q.correctIndex]!.core).toBe(fact.text);

    q.options.forEach((o, i) => {
      if (i === q.correctIndex) return;
      expect(o.kind).not.toBe('correct');
      const sameGroup = s.story.facts.filter((f) => f.group === fact.group && f.id !== fact.id);
      if (o.kind === 'intrusion') {
        // An intrusion really comes from elsewhere in the story.
        const src = s.story.facts.find((f) => f.id === o.sourceFact);
        expect(src, `intrusion ${o.label} has a source`).toBeDefined();
        expect(src!.id).not.toBe(fact.id);
        expect(src!.group).toBe(fact.group);
        expect(src!.text).toBe(o.core);
        expect(containsToken(s.story.sentences[src!.sentence]!, o.core)).toBe(true);
      } else {
        // A near / plausible value is not any same-group value of the story.
        expect(sameGroup.some((f) => f.value === o.value)).toBe(false);
      }
    });
  }
}

describe('flight-memory generator', () => {
  for (const d of LEVEL_IDS) {
    for (const lang of LANGS) {
      for (let c = 0; c < N; c += CHUNK) {
        it(`${d}/${lang}: one verified answer, story-backed answers and intrusions (seeds ${c}–${Math.min(N, c + CHUNK) - 1})`, () => {
          for (let seed = c; seed < Math.min(N, c + CHUNK); seed++) checkSession(session(seed * 7919 + 13, d, lang));
        });
      }
    }
  }

  it('is deterministic per seed', () => {
    const a = generateSession(4242, 'hard', 'th');
    const b = generateSession(4242, 'hard', 'th');
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('places the answer uniformly over A–D', () => {
    const counts = [0, 0, 0, 0];
    let total = 0;
    for (const d of LEVEL_IDS) {
      for (let seed = 0; seed < N; seed++) {
        for (const q of session(seed * 7919 + 13, d, 'th').questions) {
          counts[q.correctIndex]!++;
          total++;
        }
      }
    }
    const tol = scaledTolerance(0.05, 900, total);
    for (const c of counts) expect(Math.abs(c / total - 0.25)).toBeLessThan(tol);
  });

  it('never makes the answer the middle value of numeric options', () => {
    // Rank of the answer among the sorted option values, and how often the
    // answer is the medoid (smallest total distance to the others).
    const ranks = [0, 0, 0, 0];
    let medoid = 0;
    let total = 0;
    for (const d of LEVEL_IDS) {
      for (let seed = 0; seed < N; seed++) {
        for (const q of session(seed * 7919 + 13, d, 'en').questions) {
          if (!NUMERIC.has(q.group)) continue;
          const vals = q.options.map((o) => o.value as number);
          const a = vals[q.correctIndex]!;
          const sorted = vals.slice().sort((x, y) => x - y);
          ranks[sorted.indexOf(a)]!++;
          const cost = vals.map((v) => vals.reduce((t, w) => t + Math.abs(v - w), 0));
          const min = Math.min(...cost);
          if (cost[q.correctIndex] === min && cost.filter((c) => c === min).length === 1) medoid++;
          total++;
        }
      }
    }
    expect(total).toBeGreaterThan(100);
    for (const r of ranks) expect(r / total).toBeLessThan(0.36);
    expect(medoid / total).toBeLessThan(0.36);
  });

  it('levels differ along story length, facts, gap and option closeness', () => {
    const stats = LEVEL_IDS.map((d) => {
      let chars = 0;
      let facts = 0;
      let rel = 0;
      let relN = 0;
      let intr = 0;
      let opts = 0;
      const n = Math.min(N, 20);
      for (let seed = 0; seed < n; seed++) {
        const s = session(seed * 7919 + 13, d, 'en');
        chars += s.story.sentences.join(' ').length;
        facts += s.story.facts.length;
        for (const q of s.questions) {
          const a = q.options[q.correctIndex]!;
          for (const o of q.options) {
            if (o === a) continue;
            opts++;
            if (o.kind === 'intrusion') intr++;
            if (o.kind === 'near' && (q.group === 'fl' || q.group === 'qnh' || q.group === 'persons' || q.group === 'fuel')) {
              rel += Math.abs((o.value as number) - (a.value as number)) / Math.max(1, a.value as number);
              relN++;
            }
          }
        }
      }
      return { chars: chars / n, facts: facts / n, rel: rel / Math.max(1, relN), intr: intr / opts };
    });
    const [e, nn, h] = stats as [(typeof stats)[0], (typeof stats)[0], (typeof stats)[0]];
    expect(e.chars).toBeLessThan(nn.chars);
    expect(nn.chars).toBeLessThan(h.chars);
    expect(e.facts).toBeLessThan(nn.facts);
    expect(nn.facts).toBeLessThan(h.facts);
    expect(e.rel).toBeGreaterThan(nn.rel);
    expect(nn.rel).toBeGreaterThan(h.rel);
    expect(e.intr).toBeLessThan(h.intr);
    expect(LEVELS.easy.gapSec).toBe(60);
    expect(LEVELS.normal.gapSec).toBe(120);
    expect(LEVELS.hard.gapSec).toBe(120);
    expect(LEVELS.easy.questions).toBeLessThan(LEVELS.hard.questions);
  });

  it('arithmetic items are correct', () => {
    for (const item of generateArithmetic(makeRng(7), 200)) {
      const m = item.text.match(/^(\d+) ([+−×÷]) (\d+)$/)!;
      const [a, b] = [Number(m[1]), Number(m[3])];
      const v = m[2] === '+' ? a + b : m[2] === '−' ? a - b : m[2] === '×' ? a * b : a / b;
      expect(v).toBe(item.answer);
      expect(Number.isInteger(item.answer)).toBe(true);
    }
  });
});
