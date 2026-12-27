import type { Pro1Level } from '@/pro1';
import type { OutlineKind } from './geom/outlines';
import type { Poly, Pt } from './geom/vec';

export const TEST_ID = 'mock-jigsaw' as const;
export const PART_ID = 'jigsaw' as const;
/** Options per item. */
export const K = 5;
export const LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export type Cut = { pts: Poly; arc: boolean };

/** A cut-up outline: its regions and the cut lines that make them. */
export type Figure = { regions: Poly[]; cuts: Cut[] };

export type OptionKind = 'answer' | 'moved' | 'moved2' | 'layout' | 'missing' | 'extra';

export type JigsawOption = {
  kind: OptionKind;
  figure: Figure;
  /** Regions that match no piece under any turn or flip (highlighted in the review). */
  bad: number[];
  /** The region farthest from every piece, and that distance (units). */
  worst: number;
  worstDist: number;
};

/** One loose piece as shown in the left panel. */
export type ShownPiece = {
  /** The piece in its place in the figure, centred on its centroid. */
  shape: Poly;
  /** Its centroid in the figure. */
  home: Pt;
  /** Where it is shown in the panel (centroid), its turn (deg) and whether it is turned over. */
  at: Pt;
  deg: number;
  flip: boolean;
  /** Index of its region in the answer figure. */
  region: number;
};

export type JigsawItem = {
  id: string;
  level: Pro1Level;
  outline: OutlineKind;
  outlinePoly: Poly;
  pieces: ShownPiece[];
  panel: { w: number; h: number };
  options: JigsawOption[];
  answer: number;
};

/** One line per option for the review: n = pieces, bad = regions no piece fits. */
export const KIND_WHY: Record<OptionKind, (n: number, bad: number) => string> = {
  answer: (n) => `ถูก — ทั้ง ${n} ช่องตรงกับชิ้นส่วนครบทุกชิ้น (บางชิ้นต้องหมุนหรือพลิก)`,
  moved: (_n, bad) => `เส้นตัด 1 เส้นถูกเลื่อน — ช่องสีแดง ${bad} ช่องไม่ตรงกับชิ้นไหนเลย`,
  moved2: (_n, bad) => `เส้นตัด 2 เส้นถูกเลื่อน — ช่องสีแดง ${bad} ช่องไม่ตรงกับชิ้นไหนเลย`,
  layout: (n, bad) => `แบ่งแบบอื่นทั้งรูป — มี ${n} ช่องเท่ากัน แต่ ${bad} ช่อง (สีแดง) ไม่ตรงกับชิ้นไหนเลย`,
  missing: (n) => `ขาดเส้นตัด 1 เส้น — มีแค่ ${n - 1} ช่อง แต่ชิ้นส่วนมี ${n} ชิ้น`,
  extra: (n) => `เส้นตัดเกิน 1 เส้น — มี ${n + 1} ช่อง แต่ชิ้นส่วนมี ${n} ชิ้น`,
};

/** Level names for this module's badges (the kit's names say "Pro 1"). */
export const LEVEL_NAME: Record<Pro1Level, string> = {
  easy: 'ง่าย',
  normal: 'ระดับข้อสอบเก่า',
  hard: 'ยากกว่าข้อสอบเก่า',
};
