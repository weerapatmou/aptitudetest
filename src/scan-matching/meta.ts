import type { Level } from './types';

export const TEST_ID = 'scan-matching' as const;
export const SETTINGS_KEY = 'scanMatching:settings';
export const TITLE = 'Scan Similarity Matching';
export const THAI = 'จับคู่รูปที่เหมือน';
/** Where the format comes from (not an official figure). */
export const SOURCE = 'รูปแบบจากแบบฝึกออนไลน์ที่ผู้ใช้ส่งมา — ไม่ใช่ข้อมูลทางการ';
export const PILL = 'ฝึกเพิ่ม';
export const LEVEL_NAME: Record<Level, string> = { easy: 'ง่าย', normal: 'ปกติ', hard: 'ยาก' };
