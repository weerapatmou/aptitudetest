import { CATALOG, ORDER } from './content';

/**
 * Sub paths inside `#/english/…`:
 *   ''                 learning map
 *   lesson/<id>        one lesson (or a stage's Native Check)
 *   watch/<n|all>      every scene of a stage, back to back
 *   shadow/<n>         listen, repeat and record
 *   daily              10 review items
 * Anything unknown falls back to the map.
 */
export type EnView =
  | { view: 'map' }
  | { view: 'lesson'; id: string }
  | { view: 'watch'; stage: number | 'all' }
  | { view: 'shadow'; stage: number }
  | { view: 'daily' };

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
  return { view: 'map' };
}

export const enPath = {
  map: () => '',
  lesson: (id: string) => `lesson/${id}`,
  watch: (stage: number | 'all') => `watch/${stage}`,
  shadow: (stage: number) => `shadow/${stage}`,
  daily: () => 'daily',
};
