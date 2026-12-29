import type { Bi, Choice } from '../../../types';

// Unit headers for Tang Physics (book order of Schaum's College Physics).
export const PHY = {
  mechanics: { th: 'กลศาสตร์ (Mechanics)', en: 'Mechanics' },
  matter: { th: 'สมบัติของสสารและของไหล (Matter & fluids)', en: 'Matter & fluids' },
  heat: { th: 'ความร้อนและอุณหพลศาสตร์ (Heat & thermodynamics)', en: 'Heat & thermodynamics' },
  waves: { th: 'คลื่นและเสียง (Waves & sound)', en: 'Waves & sound' },
  electricity: { th: 'ไฟฟ้า (Electricity)', en: 'Electricity' },
  magnetism: { th: 'แม่เหล็กและไฟฟ้ากระแสสลับ (Magnetism & AC)', en: 'Magnetism & AC' },
  optics: { th: 'แสงและทัศนศาสตร์ (Light & optics)', en: 'Light & optics' },
  modern: { th: 'ฟิสิกส์ยุคใหม่ (Modern physics)', en: 'Modern physics' },
  toolkit: { th: 'เครื่องมือคณิตสำหรับฟิสิกส์ (Math toolkit)', en: 'Math toolkit' },
  aviation: { th: 'ฟิสิกส์การบิน (Aviation applications)', en: 'Aviation applications' },
} satisfies Record<string, Bi>;

export const SCHAUM = (n: number) => `Schaum's College Physics · Ch. ${n}`;
export const NONE: Choice = { th: 'ไม่มีข้อใดถูก', en: 'None of the above' };
/** g used throughout Tang Physics unless a question says otherwise. */
export const g = 9.8;
export const rad = (d: number) => (d * Math.PI) / 180;
