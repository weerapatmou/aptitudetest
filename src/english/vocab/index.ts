/// <reference types="vite/client" />
import type { Catalog, VocabCard, VocabPack } from '../types';

/**
 * Picture Vocab, written fresh for this site. Source text lives in vocab/src/;
 * `node scripts/vocab-build.mjs` turns it into one JSON file per pack plus
 * catalog.json (sections, packs, and which pack each card is in). Packs load
 * one at a time, when opened.
 */
const files = import.meta.glob<{ default: VocabPack }>(['./*.json', '!./catalog.json']);
let catalog: Promise<Catalog> | null = null;
const packs = new Map<string, Promise<VocabPack | null>>();

export const loadCatalog = (): Promise<Catalog> => (catalog ??= import('./catalog.json').then((m) => m.default as Catalog));

/** One pack, with its background copied onto each card; null if there is no such pack. */
export function loadPack(id: string): Promise<VocabPack | null> {
  if (!packs.has(id)) {
    const file = files[`./${id}.json`];
    packs.set(id, file ? file().then((m) => ({ ...m.default, cards: m.default.cards.map((c) => ({ ...c, bg: m.default.bg })) })) : Promise.resolve(null));
  }
  return packs.get(id)!;
}

export async function loadPacks(ids: string[]): Promise<VocabPack[]> {
  return (await Promise.all(ids.map(loadPack))).filter((p): p is VocabPack => !!p);
}

/** Every pack, in catalog order (for tests and tools; the app loads packs as needed). */
export async function loadVocab(): Promise<VocabPack[]> {
  const c = await loadCatalog();
  return loadPacks(c.sections.flatMap((s) => s.packs.map((p) => p.id)));
}

export type { Catalog };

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
