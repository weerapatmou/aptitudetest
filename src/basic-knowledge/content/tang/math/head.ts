import type { Subject } from '../../../types';

/** Tang · Mathematics without its lessons (listed from meta.ts, loaded from parts.ts). */
export const mathHead: Omit<Subject, 'lessons'> = {
  id: 'math',
  title: { th: 'คณิตศาสตร์ (Mathematics)', en: 'Mathematics' },
  blurb: {
    th: 'ครบทุกบทตาม The College Panda SAT Math: เลขยกกำลัง ร้อยละ สมการ อสมการ เส้นตรง ฟังก์ชัน สมการกำลังสอง เรขาคณิต ตรีโกณ ความน่าจะเป็น และสถิติ พร้อมรูปแบบโจทย์ที่ข้อสอบ TG ชอบออก ข้อสอบจริงมีราว 25 ข้อ ภาษาอังกฤษทั้งหมด',
    en: 'Every chapter of The College Panda SAT Math: exponents, percent, equations, inequalities, lines, functions, quadratics, geometry, trigonometry, probability and statistics, plus the patterns the TG paper likes. The real paper has about 25 maths questions, all in English.',
  },
  color: '#0d9488',
};
