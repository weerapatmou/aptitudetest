import { CATALOG, ORDER } from './content';

/**
 * Sub paths inside `#/english/…`:
 *   ''                 learning map
 *   lesson/<id>        one lesson (or a stage's Native Check)
 *   watch/<n|all>      every scene of a stage, back to back
 *   shadow/<n>         listen, repeat and record
 *   daily              10 review items
 *   phrases[/<id>]     real-life phrases: all situations, or one
 *   vocab[/<pack>]     picture vocab: all packs, or one pack's cards
 *   vocab/review       picture vocab cards due today
 * Anything unknown falls back to the map. Situation and pack ids are checked
 * by their pages (that content loads on demand), so here only their shape.
 */
export type EnView =
  | { view: 'map' }
  | { view: 'lesson'; id: string }
  | { view: 'watch'; stage: number | 'all' }
  | { view: 'shadow'; stage: number }
  | { view: 'daily' }
  | { view: 'phrases'; id?: string }
  | { view: 'vocab'; pack?: string };

const SLUG = /^[a-z0-9-]{1,40}$/;

const STAGES = CATALOG.map((s) => s.stage);

export function resolveEn(sub: string): EnView {
  const [head, arg] = sub.replace(/^\/+|\/+$/g, '').split('/');
  if (head === 'lesson' && arg && ORDER.includes(arg)) return { view: 'lesson', id: arg };
  if (head === 'watch') {
    if (arg === 'all') return { view: 'watch', stage: 'all' };
    const n = Number(arg);
    return { view: 'watch', stage: STAGES.includes(n) ? n : 1 };
  }
  if (head === 'shadow') {
    const n = Number(arg);
    return { view: 'shadow', stage: STAGES.includes(n) ? n : 1 };
  }
  if (head === 'daily') return { view: 'daily' };
  if (head === 'phrases') return arg && SLUG.test(arg) ? { view: 'phrases', id: arg } : { view: 'phrases' };
  if (head === 'vocab') return arg && SLUG.test(arg) ? { view: 'vocab', pack: arg } : { view: 'vocab' };
  return { view: 'map' };
}

export const enPath = {
  map: () => '',
  lesson: (id: string) => `lesson/${id}`,
  watch: (stage: number | 'all') => `watch/${stage}`,
  shadow: (stage: number) => `shadow/${stage}`,
  daily: () => 'daily',
  phrases: (id?: string) => (id ? `phrases/${id}` : 'phrases'),
  vocab: (pack?: string) => (pack ? `vocab/${pack}` : 'vocab'),
};
