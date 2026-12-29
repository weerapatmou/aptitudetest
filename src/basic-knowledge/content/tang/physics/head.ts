import type { Subject } from '../../../types';

/** Tang · Physics without its lessons (listed from meta.ts, loaded from parts.ts). */
export const physicsHead: Omit<Subject, 'lessons'> = {
  id: 'physics',
  title: { th: 'ฟิสิกส์ (Physics)', en: 'Physics' },
  blurb: {
    th: 'ครบทุกบทตาม Schaum’s Outline of College Physics: กลศาสตร์ ของไหล ความร้อน คลื่นและเสียง ไฟฟ้า แม่เหล็ก แสง และฟิสิกส์ยุคใหม่ ทุกบทมีภาพเคลื่อนไหว ตัวอย่างทีละขั้น และแบบทดสอบท้ายบท ข้อสอบจริงมีราว 25 ข้อ',
    en: 'Every chapter of Schaum’s Outline of College Physics: mechanics, fluids, heat, waves and sound, electricity, magnetism, light and modern physics. Each chapter has animations, step-by-step examples and a chapter quiz. The real paper has about 25 physics questions.',
  },
  color: '#1667d9',
};
