import type { Bi, Choice } from '../../../types';

// Unit headers for Tang Math (chapter order of The College Panda SAT Math).
export const MATH = {
  numbers: { th: 'เลขยกกำลัง ร้อยละ และสมการ (Numbers, percent & equations)', en: 'Numbers, percent & equations' },
  algebra: { th: 'อสมการ เส้นตรง และฟังก์ชัน (Inequalities, lines & functions)', en: 'Inequalities, lines & functions' },
  geometry: { th: 'เรขาคณิตและตรีโกณมิติ (Geometry & trigonometry)', en: 'Geometry & trigonometry' },
  data: { th: 'ข้อมูล ความน่าจะเป็น และสถิติ (Data, probability & statistics)', en: 'Data, probability & statistics' },
  tg: { th: 'รูปแบบโจทย์ข้อสอบ TG (TG exam patterns)', en: 'TG exam patterns' },
} satisfies Record<string, Bi>;

export const PANDA = (n: number) => `College Panda SAT Math · Ch. ${n}`;
export const NONE: Choice = { th: 'ไม่มีข้อใดถูก', en: 'None of the above' };
