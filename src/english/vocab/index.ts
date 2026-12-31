/// <reference types="vite/client" />
import type { VocabCard, VocabPack } from '../types';

/**
 * Picture Vocab packs, written fresh for this site, one JSON file per pack.
 * Pictures live in public/vocab/<id>.png once chosen (scripts/vocab-images.mjs);
 * until then a card shows its emoji.
 */
export const PACK_ORDER = ['home', 'accidents', 'food', 'airport', 'around', 'office', 'tech', 'feelings', 'health', 'social', 'weather', 'aviation'] as const;

const files = import.meta.glob<{ default: VocabPack }>('./*.json');
let cache: Promise<VocabPack[]> | null = null;

export function loadVocab(): Promise<VocabPack[]> {
  cache ??= Promise.all(PACK_ORDER.map((p) => files[`./${p}.json`]().then((m) => m.default)));
  return cache;
}

/** The picture's URL (served from public/, so it follows the site's base path). */
export const imgUrl = (c: VocabCard) => (c.img ? `${import.meta.env.BASE_URL}${c.img.replace(/^\//, '')}` : null);

/** A sentence with the word blanked out, for "fill the gap". */
export const blanked = (en: string) => en.replace(/\[[^\]]+\]/, '_____');
/** The marked part of a sentence (the exact form used there, e.g. "overslept"). */
export const markedForm = (en: string) => /\[([^\]]+)\]/.exec(en)?.[1] ?? '';

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** `n` other cards to use as wrong options, from the same pack first. */
export function distractors(card: VocabCard, pack: VocabCard[], all: VocabCard[], n: number, rnd: () => number = Math.random): VocabCard[] {
  const used = new Set([card.id, markedForm(card.en).toLowerCase()]);
  const out: VocabCard[] = [];
  for (const c of [...shuffle(pack, rnd), ...shuffle(all, rnd)]) {
    if (out.length >= n) break;
    const k = markedForm(c.en).toLowerCase();
    if (used.has(c.id) || used.has(k)) continue;
    used.add(c.id);
    used.add(k);
    out.push(c);
  }
  return out;
}
