// TG Pro 1 structure as reported by one candidate who sat (and passed) the
// computer-based Pro 1 stage. Counts and times are what that candidate
// reported; nothing here is an official TG or SIAP figure. Parts the review
// gives no time for are marked `estimate: true`.

import type { TestId } from '@/demo/home/catalog';

export const PRO1_SOURCE = 'จากรีวิวผู้สอบจริง 1 คน — ไม่ใช่ข้อมูลทางการ';

export type Pro1PartId =
  | 'series-picture'
  | 'box-folding'
  | 'shape-scanning'
  | 'memory-passage'
  | 'deviation'
  | 'cube-3d'
  | 'number-series';

export type Pro1PartSpec = {
  id: Pro1PartId;
  /** The standalone test that practises this part. */
  testId: TestId;
  /** 1-based position in the real sitting. */
  order: number;
  title: string;
  thai: string;
  /** Scored items in the real part. */
  items: number;
  /** Time limit for the answering phase, seconds. */
  seconds: number;
  /** True when the review gives no time and this is our practice estimate. */
  estimate?: boolean;
  /** Answer in order, no going back (the review says so for Shape Scanning). */
  noSkip?: boolean;
  /** The SIAP battery area this part belongs to (Lager et al. 2024). */
  siap: string;
  /** What the candidate said about it (Thai, paraphrased). */
  review: string;
};

export const PRO1_PARTS: Pro1PartSpec[] = [
  {
    id: 'series-picture',
    testId: 'pro1-series-picture',
    order: 1,
    title: 'Series Picture',
    thai: 'อนุกรมภาพ',
    items: 20,
    seconds: 12 * 60,
    siap: 'Logical / abstract reasoning',
    review: 'เห็น 5 ภาพ เลือกอีก 2 ภาพถัดไป ง่ายกว่าที่ฝึกมา ทำครบ เวลาเหลือ',
  },
  {
    id: 'box-folding',
    testId: 'pro1-box-folding',
    order: 2,
    title: 'Box Folding',
    thai: 'พับกล่อง',
    items: 24,
    seconds: 6 * 60,
    siap: 'Spatial ability (fold 2D → 3D)',
    review: 'ให้รูปคลี่ ตอบรูป 3 มิติ เหมือนที่ฝึกมาก แต่ต้องเร็ว (15 วินาที/ข้อ)',
  },
  {
    id: 'shape-scanning',
    testId: 'pro1-shape-field',
    order: 3,
    title: 'Shape Scanning',
    thai: 'สแกนรูปทรง',
    // The review gives 40 items; the user set 50 (5 pictures × 10) in the same 6 min.
    items: 50,
    seconds: 6 * 60,
    noSkip: true,
    siap: 'Perceptual speed',
    review: 'สามเหลี่ยม สี่เหลี่ยม วงกลม ห้าเหลี่ยม ห้ามข้ามข้อ ทำไม่ทันเป็นส่วนใหญ่ — หนึ่งในสองพาร์ทที่ยากสุด',
  },
  {
    id: 'memory-passage',
    testId: 'pro1-memory-passage',
    order: 4,
    title: 'Memory Passage',
    thai: 'ความจำบทความ',
    items: 20,
    seconds: 6 * 60,
    estimate: true,
    siap: 'Memory retention',
    review: 'อ่าน 3:30 นาที มีพูดคั่นนาน + ประมาณค่า 10 ข้อบนกระดาษ แล้วตอบ 20 ข้อ เหมือน passage เดิมแต่เปลี่ยนตัวเลข',
  },
  {
    id: 'deviation',
    testId: 'pro1-deviation',
    order: 5,
    title: 'Deviation',
    thai: 'ตรวจชื่อและตัวเลข',
    items: 47,
    seconds: 6 * 60,
    siap: 'Perceptual speed',
    review: 'เทียบชื่อคนกับเลข ซ้ายกับขวา ตัวอักษรหายไปนับผิด 1 จำนวนข้อเยอะมาก ทำไม่ทัน',
  },
  {
    id: 'cube-3d',
    // The mock file's "3D Spatial Imagination" (3×3×3 cube in 3 parts) has the
    // same 14 items and fits the review ("rotates a lot, unlike practice").
    testId: 'mock-cube-assembly',
    order: 6,
    title: '3D Spatial',
    thai: 'ลูกบาศก์ 3 ชิ้น',
    items: 14,
    seconds: 15 * 60,
    siap: 'Spatial ability (3D rotation + assembly)',
    review: 'ยากมาก รูปหมุนเยอะ ไม่ค่อยเหมือนที่ฝึก — หนึ่งในสองพาร์ทที่ยากสุด',
  },
  {
    id: 'number-series',
    testId: 'pro1-number-series',
    order: 7,
    title: 'Number Series',
    thai: 'อนุกรมตัวเลข',
    items: 20,
    seconds: 6 * 60,
    siap: 'Numerical understanding',
    review: 'ง่ายกว่าที่ฝึก ไม่มีแบบ 3 ชั้น มีเศษส่วน 2 ข้อ',
  },
];

/** Memory Passage phases. Reading time is from the review; the rest are estimates. */
export const PRO1_MEMORY = {
  readSec: 210,
  /** Spoken "proctor talk" before the approximation sheet (estimate). */
  talkSec: 60,
  /** Approximation items on the interlude sheet (from the review). */
  approxItems: 10,
  /** Time for the approximation sheet (estimate; the review says time was ample). */
  approxSec: 5 * 60,
} as const;

/** Standalone Approximation test (the review's interlude sheet). */
export const PRO1_APPROX = { items: 10, seconds: 5 * 60, estimate: true } as const;

export function pro1Part(id: Pro1PartId): Pro1PartSpec {
  const p = PRO1_PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown Pro 1 part ${id}`);
  return p;
}

/** "20 ข้อ · 12 นาที" */
export function pro1Line(p: { items: number; seconds: number; estimate?: boolean }): string {
  const min = p.seconds / 60;
  const t = Number.isInteger(min) ? `${min} นาที` : `${Math.floor(min)}:${String(p.seconds % 60).padStart(2, '0')} นาที`;
  return `${p.items} ข้อ · ${t}${p.estimate ? ' (เวลาประมาณ)' : ''}`;
}
