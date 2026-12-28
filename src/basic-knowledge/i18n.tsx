import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { Bi, Choice, Lang } from './types';

const KEY = 'bk:lang';

type LangCtx = { lang: Lang; setLang: (l: Lang) => void };

const Ctx = createContext<LangCtx>({ lang: 'th', setLang: () => {} });

function readLang(): Lang {
  try {
    return window.localStorage.getItem(KEY) === 'en' ? 'en' : 'th';
  } catch {
    return 'th';
  }
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setState] = useState<Lang>(() => (typeof window === 'undefined' ? 'th' : readLang()));
  const setLang = useCallback((l: Lang) => {
    setState(l);
    try {
      window.localStorage.setItem(KEY, l);
    } catch {
      /* private mode */
    }
  }, []);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);

/** Pick one language from a bilingual text or choice. */
export function tr(v: Choice, lang: Lang): string {
  return typeof v === 'string' ? v : v[lang] || v.en || v.th;
}

/** Shorthand for UI strings. */
export const bi = (th: string, en: string): Bi => ({ th, en });

/** Fixed UI labels. */
export const UI = {
  lesson: bi('บทที่', 'Lesson'),
  prev: bi('ก่อนหน้า', 'Previous'),
  next: bi('ถัดไป', 'Next'),
  markDone: bi('เรียนบทนี้แล้ว', 'Mark as done'),
  done: bi('เรียนแล้ว', 'Done'),
  example: bi('ตัวอย่างแนวข้อสอบ', 'Exam-style example'),
  showSolution: bi('ดูวิธีทำ', 'Show solution'),
  hideSolution: bi('ซ่อนวิธีทำ', 'Hide solution'),
  check: bi('ลองตอบ', 'Quick check'),
  correct: bi('ถูกต้อง', 'Correct'),
  wrong: bi('ยังไม่ถูก', 'Not quite'),
  keyTerms: bi('คำศัพท์ที่ต้องรู้ (ข้อสอบใช้ภาษาอังกฤษ)', 'Key terms'),
  asOf: bi('ข้อมูล ณ', 'As of'),
  verify: bi('ข้อมูลเปลี่ยนได้ ตรวจสอบอีกครั้งก่อนสอบ', 'This can change. Check again before the exam'),
  practise: bi('ไปฝึก', 'Practise'),
  backToCourse: bi('กลับไปหน้ารวม', 'Back to course'),
  lessons: bi('บทเรียน', 'lessons'),
  minutes: bi('นาที', 'min'),
  flip: bi('แตะเพื่อพลิก', 'Tap to flip'),
  play: bi('เล่น', 'Play'),
  pause: bi('หยุด', 'Pause'),
  reset: bi('เริ่มใหม่', 'Reset'),
  pastExams: bi('ข้อสอบเก่า และชุดฝึก', 'Past exams and practice sets'),
  showEnglish: bi('ดูโจทย์ภาษาอังกฤษ', 'Show English'),
  showThai: bi('ดูคำแปลไทย', 'Show Thai'),
} as const;
