import type { Bi, Lesson } from '../../types';

/** Placeholder for a chapter that is still being written (no `ref`, so the template tests skip it). */
export const stub = (id: string, title: Bi, group: Bi): Lesson => ({
  id,
  title,
  group,
  summary: { th: 'บทนี้กำลังจัดทำ', en: 'This chapter is being written.' },
  blocks: [{ kind: 'text', body: { th: 'บทนี้กำลังจัดทำ เนื้อหาเต็มจะมาเร็ว ๆ นี้', en: 'This chapter is being written; the full lesson is coming soon.' } }],
});
