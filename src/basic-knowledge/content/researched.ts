import type { Bi } from '../types';

// The date the change-prone facts (CEO, leaders, current affairs, fleet) were
// last researched on the web. Bump this whenever those facts are re-checked;
// every "as of" badge and exam note that uses it updates with it.
export const RESEARCHED_AT = '28 Dec 2026';

export const RESEARCHED_AT_BI: Bi = {
  th: '28 ธ.ค. 2026 (2569)',
  en: '28 Dec 2026',
};

/** Exam-question note: "researched on <date>, check again before the exam · <detail>". */
export const researchedNote = (th: string, en: string): Bi => ({
  th: `ข้อมูล ณ ${RESEARCHED_AT_BI.th} ตรวจสอบอีกครั้งก่อนสอบ · ${th}`,
  en: `As of ${RESEARCHED_AT_BI.en}, check again before the exam · ${en}`,
});
