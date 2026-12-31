/// <reference types="vite/client" />
import { plain } from '../Rich';
import type { Chunk, PhraseGroup, Situation } from '../types';

/**
 * Real-life Phrases: situation packs written fresh for this site, one JSON
 * file per group. They load on demand as their own chunk, like the lessons.
 */
export const GROUP_ORDER = ['basics', 'travel', 'work', 'interview', 'abroad'] as const;

const files = import.meta.glob<{ default: PhraseGroup }>('./*.json');
let cache: Promise<PhraseGroup[]> | null = null;

export function loadPhrases(): Promise<PhraseGroup[]> {
  cache ??= Promise.all(GROUP_ORDER.map((g) => files[`./${g}.json`]().then((m) => m.default)));
  return cache;
}

export function allSituations(groups: PhraseGroup[]): Situation[] {
  return groups.flatMap((g) => g.situations);
}

/**
 * One drill item. `say`: a Thai cue, pick what a native speaker would say
 * (the Thai-literal `avoid` version is one of the wrong options). `reply`:
 * a line you hear, pick a natural answer.
 */
export type DrillQ = { kind: 'say' | 'reply'; prompt: string; options: string[]; answer: number; chunk: Chunk };

const shuffle = <T,>(a: T[], rnd: () => number): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Build the "What would you say?" drill for a situation: one item per chunk, shuffled. */
export function buildDrill(s: Situation, rnd: () => number = Math.random): DrillQ[] {
  const says = s.chunks.filter((c) => !c.hear);
  const out: DrillQ[] = s.chunks.map((c) => {
    const isReply = !!(c.hear && c.back);
    // options are plain text, so the underline on the chunk doesn't give the answer away
    const right = plain(isReply ? c.back! : c.en);
    const wrong: string[] = [];
    const seen = new Set([plain(right).toLowerCase()]);
    const add = (x: string | undefined) => {
      if (!x) return;
      const k = plain(x).toLowerCase();
      if (seen.has(k)) return;
      seen.add(k);
      wrong.push(plain(x));
    };
    if (!isReply) add(c.avoid);
    // other lines from the same situation: replies for replies, sayings for sayings
    const pool = shuffle(
      isReply ? s.chunks.filter((o) => o !== c).map((o) => (o.hear && o.back ? o.back : o.en)) : says.filter((o) => o !== c).map((o) => o.en),
      rnd,
    );
    for (const p of pool) {
      if (wrong.length >= 2) break;
      add(p);
    }
    const options = shuffle([right, ...wrong.slice(0, 2)], rnd);
    return { kind: isReply ? 'reply' : 'say', prompt: isReply ? c.en : c.th, options, answer: options.indexOf(right), chunk: c };
  });
  return shuffle(out, rnd);
}
