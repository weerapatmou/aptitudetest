/// <reference types="vite/client" />
import type { CatalogStage, Lang, Lesson, Staging } from '../types';
import catalogJson from './catalog.json';
import stagingJson from './staging.json';

/**
 * Lesson data, converted from the original Picture Grammar site by
 * scripts/english-import.mjs. Catalog and staging are small and load with the
 * section; the lessons of each language load on demand as their own chunk.
 */
export const CATALOG = catalogJson as CatalogStage[];
export const STAGING = stagingJson as Record<string, Staging>;

export const FILES = ['s1', 's2', 's3', 's4', 's5', 's6', 's7a', 's7b', 's8'] as const;

const th = import.meta.glob<{ default: Lesson[] }>('./th/*.json');
const en = import.meta.glob<{ default: Lesson[] }>('./en/*.json');

export type LessonMap = Record<string, Lesson>;

const cache: Partial<Record<Lang, Promise<LessonMap>>> = {};

/** All lessons of one language, keyed by id. */
export function loadLessons(lang: Lang): Promise<LessonMap> {
  if (!cache[lang]) {
    const glob = lang === 'en' ? en : th;
    cache[lang] = Promise.all(FILES.map((f) => glob[`./${lang}/${f}.json`]())).then((mods) => {
      const map: LessonMap = {};
      for (const m of mods) for (const l of m.default) map[l.id] = l;
      return map;
    });
  }
  return cache[lang]!;
}

export const checkId = (stage: number) => `s${stage}-check`;

/** Course order: each stage's lessons, then its Native Check. */
export const ORDER: string[] = CATALOG.flatMap((s) => [...s.lessons.map((l) => l.id), checkId(s.stage)]);

export const stageOf = (id: string) => parseInt(id.slice(1), 10);

export function metaOf(id: string): { stage: CatalogStage; title: string } | null {
  for (const s of CATALOG) {
    const l = s.lessons.find((x) => x.id === id);
    if (l) return { stage: s, title: l.title };
    if (id === checkId(s.stage)) return { stage: s, title: `Native Check: ${s.title}` };
  }
  return null;
}
