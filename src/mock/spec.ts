// Formats taken from a past mock-test file (a commercial prep booklet) that a
// candidate shared. Counts and times are the booklet's; nothing here is an
// official TG or SIAP figure, and no item, picture or name is copied from it:
// every item is generated from scratch in the same format.

import type { TestId } from '@/demo/home/catalog';

export const MOCK_SOURCE = 'จากไฟล์ข้อสอบ Mock ที่เคยออก — ไม่ใช่ข้อมูลทางการ';

export type MockPartId = 'solid-nets' | 'cube-assembly' | 'jigsaw' | 'similarity';

export type MockPartSpec = {
  id: MockPartId;
  testId: TestId;
  title: string;
  thai: string;
  /** Items in the mock file's part. */
  items: number;
  /** The mock file's time limit, seconds. */
  seconds: number;
  /** Options per item. */
  options: number;
  siap: string;
  /** One-line description of the format (Thai). */
  format: string;
};

export const MOCK_PARTS: MockPartSpec[] = [
  {
    id: 'solid-nets',
    testId: 'mock-solid-nets',
    title: 'Solid Nets',
    thai: 'รูปคลี่ทรงตัน',
    items: 25,
    seconds: 8 * 60,
    options: 5,
    siap: 'Spatial ability (fold 2D → 3D)',
    format: 'รูปคลี่ของทรงหลายแบบที่มีหน้าแรเงาหรือมีลาย เลือกทรงที่พับได้จริง',
  },
  {
    id: 'cube-assembly',
    testId: 'mock-cube-assembly',
    title: '3D Spatial Imagination',
    thai: 'ลูกบาศก์ 3 ชิ้น',
    items: 14,
    seconds: 12 * 60,
    options: 5,
    siap: 'Spatial ability (3D rotation + assembly)',
    format: 'ลูกบาศก์ 3×3×3 แบ่ง 3 ชิ้น สีตามชั้น ให้ชิ้นที่ 1–2 หาชิ้นที่ 3',
  },
  {
    id: 'jigsaw',
    testId: 'mock-jigsaw',
    title: 'Jigsaw',
    thai: 'จิ๊กซอว์',
    items: 20,
    seconds: 6 * 60,
    options: 5,
    siap: 'Spatial ability (2D assembly)',
    format: 'ชิ้นส่วน 3–6 ชิ้น หมุนหรือพลิกได้ เลือกรูปที่ต่อได้พอดี',
  },
  {
    id: 'similarity',
    testId: 'mock-similarity',
    title: 'Similarity',
    thai: 'หารูปที่เหมือน',
    items: 60,
    seconds: 5 * 60,
    options: 5,
    siap: 'Perceptual speed',
    format: 'รูปต้นแบบกับ 5 รูปที่เกือบเหมือน หารูปที่เหมือนทุกจุด',
  },
];

export function mockPart(id: MockPartId): MockPartSpec {
  const p = MOCK_PARTS.find((x) => x.id === id);
  if (!p) throw new Error(`unknown mock part ${id}`);
  return p;
}
