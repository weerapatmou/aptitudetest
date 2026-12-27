import type { ReactNode } from 'react';

export type Mode =
  | 'home'
  | 'about-siap'
  | 'rotation'
  | 'matching'
  | 'polygon-assembly'
  | 'number-series'
  | 'two-d-puzzle'
  | 'approximate-calculation'
  | 'block-touching'
  | 'cube-counting'
  | 'rotated-block'
  | 'flip-box'
  | 'finding-rotated-shapes'
  | 'jigsaw-puzzle'
  | 'hidden-figures'
  | 'dot-walking'
  | 'read-back'
  | 'perceptual-speed'
  | 'flight-memory'
  | 'net-folding'
  | 'abstract-matrices'
  | 'instrument-reading'
  | 'siap-multitask'
  | 'target-tracking';

/** Content pages that are not tests. */
export type PageId = 'home' | 'about-siap';
export type TestId = Exclude<Mode, PageId>;

export type TestDef = {
  id: TestId;
  title: string;
  thai: string;
  tagline: string;
  description: string;
  icon: ReactNode;
  /** Where the format comes from: SIAP's published battery or the TG recruitment guide. */
  source?: 'SIAP' | 'TG';
};

export type CategoryDef = {
  id: string;
  label: string;
  thai: string;
  description: string;
  /** Category colour, used only as a small status dot, and its soft tint. */
  color: string;
  tint: string;
  icon: ReactNode;
  tests: TestDef[];
};

// Icons draw in currentColor so the card's colour controls them.
const Svg = ({ children, size = 30 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true">
    <g stroke="currentColor" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);


export const CATEGORIES: CategoryDef[] = [
  {
    id: '2d-spatial',
    label: '2D Spatial',
    thai: 'มิติสัมพันธ์ 2 มิติ',
    description: 'หมุนภาพ ประกอบชิ้นส่วน และหาภาพซ่อน',
    color: '#1667D9',
    tint: '#EAF2FE',
    icon: (
      <Svg size={22}>
        <circle cx={0} cy={0} r={9} opacity={0.4} />
        <path d="M -6 -2 L 6 -2 L 3 -5 M 6 -2 L 3 1" />
      </Svg>
    ),
    tests: [
      {
        id: 'rotation',
        title: 'Rotation Test',
        thai: 'หมุนภาพ',
        tagline: '2D Mental Rotation',
        description: 'เลือกรูปที่เป็นต้นแบบแค่หมุนบนระนาบ แยกให้ออกจากภาพกระจกและรูปที่จุดสังเกตย้ายที่',
        icon: (
          <Svg>
            <circle cx={0} cy={0} r={10} />
            <path d="M -7 -2 L 7 -2 L 4 -5 M 7 -2 L 4 1" />
            <path d="M 7 4 L -7 4 L -4 7 M -7 4 L -4 1" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'matching',
        title: 'Matching Parts',
        thai: 'จับคู่ชิ้นส่วน',
        tagline: 'Two-Piece Fit',
        description: 'เลือก 2 ชิ้นจากกองชิ้นส่วนที่ประกบกันได้รูปต้นแบบพอดี ระวังชิ้นที่เกือบใช่และชิ้นกลับด้าน',
        icon: (
          <Svg>
            <polygon points="-9,-2 -1,-2 -5,7" />
            <polygon points="1,-2 9,-2 5,7" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'polygon-assembly',
        title: 'Polygon Assembly',
        thai: 'ประกอบรูปหลายเหลี่ยม',
        tagline: 'Form Board',
        description: 'เลือกชุดชิ้นส่วน (A–E) ที่หมุนต่อกันได้รูปเป้าหมายพอดี ไม่เหลือช่อง ไม่ทับ ห้ามพลิก',
        icon: (
          <Svg>
            <polygon points="-9,-9 9,-9 9,9 -9,9" opacity={0.35} />
            <polygon points="-7,-7 1,-7 -3,3" />
            <polygon points="3,-5 7,2 -1,5" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'two-d-puzzle',
        title: '2D Puzzle',
        thai: 'เติมชิ้นที่หายไป',
        tagline: 'Fill the Gap',
        description: 'แผ่นรูปทรงมีช่องเว้าหายไป เลือกชิ้นที่หมุนแล้วเติมช่องได้พอดี ห้ามพลิก',
        icon: (
          <Svg>
            <path d="M -9 -9 H 2 V -2 H 9 V 9 H -9 Z" />
            <path d="M 4 -9 L 10 -9 L 10 -3 Z" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'jigsaw-puzzle',
        title: 'Jigsaw Puzzle',
        thai: 'จิ๊กซอว์',
        tagline: 'Spatial Reconstruction',
        description: 'รูปถูกตัดเป็น 2–5 ชิ้น เลือกตัวเลือกที่ประกอบทุกชิ้นได้พอดี ไม่มีช่องว่างหรือซ้อนกัน',
        icon: (
          <Svg>
            <polygon points="-9,-9 9,-9 9,9 -9,9" opacity={0.3} />
            <polygon points="-7,-7 1,-7 -4,2" />
            <polygon points="2,-5 7,1 1,7 -3,3" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'finding-rotated-shapes',
        title: 'Finding Rotated Shapes',
        thai: 'หารูปที่หมุน',
        tagline: 'Speed + Rotation',
        description: 'กาทุกรูปที่เป็นต้นแบบแค่หมุน ไม่ใช่ภาพกลับด้านหรือรูปที่ถูกแก้ แข่งทั้งเร็วและแม่น',
        icon: (
          <Svg>
            <polygon points="-9,-6 -2,-9 1,-2 -4,3 -8,1" />
            <path d="M 3 7 q 6 -2 6 -8 M 9 -1 l 0 -4 l -4 1" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'hidden-figures',
        title: 'Hidden Figures',
        thai: 'ภาพซ่อน',
        tagline: 'Embedded Figures',
        description: 'รูปง่าย A–E ซ่อนอยู่ในลายเส้น ขนาดและมุมเดิม หาว่าเป็นรูปไหน ระวังรูปที่ขาดแค่ด้านเดียว',
        icon: (
          <Svg>
            <polygon points="-7,-7 7,-7 7,7 -7,7" opacity={0.3} />
            <polygon points="-5,-9 9,-1 3,9" />
            <line x1="-9" y1="3" x2="8" y2="-5" opacity={0.5} />
            <line x1="-3" y1="-9" x2="5" y2="9" opacity={0.5} />
          </Svg>
        ),
      },
    ],
  },
  {
    id: '3d-spatial',
    label: '3D Spatial',
    thai: 'มิติสัมพันธ์ 3 มิติ',
    description: 'นับบล็อก หน้าที่สัมผัส และพลิกกล่อง',
    color: '#0D9488',
    tint: '#E6F7F5',
    icon: (
      <Svg size={22}>
        <path d="M 0 -9 L 9 -4 L 0 1 L -9 -4 Z" />
        <path d="M -9 -4 L -9 4 L 0 9 L 0 1" />
        <path d="M 9 -4 L 9 4 L 0 9" opacity={0.5} />
      </Svg>
    ),
    tests: [
      {
        id: 'block-touching',
        title: 'Block Touching',
        thai: 'บล็อกสัมผัส',
        tagline: '3D Spatial Reasoning',
        description: 'กองบล็อกขนาดเท่ากัน นับว่าบล็อกที่กำหนดสัมผัสบล็อกอื่นกี่ก้อน (แนบกันเต็มหน้า ไม่นับขอบหรือมุม)',
        icon: (
          <Svg>
            <path d="M 0 -9 L 9 -4 L 0 1 L -9 -4 Z" />
            <path d="M -9 -4 L -9 5 L 0 10 L 0 1 Z" />
            <path d="M 9 -4 L 9 5 L 0 10 L 0 1 Z" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'cube-counting',
        title: 'Block Counting',
        thai: 'นับบล็อก',
        tagline: '3D Spatial Reasoning',
        description: 'นับลูกบาศก์ทั้งหมด รวมถึงก้อนที่ซ่อนอยู่ด้านล่างซึ่งรองรับก้อนที่มองเห็น',
        icon: (
          <Svg>
            <path d="M 0 -9 L 9 -4 L 0 1 L -9 -4 Z" />
            <path d="M -9 -4 L -9 5 L 0 10 L 0 1 Z" />
            <path d="M 9 -4 L 9 5 L 0 10 L 0 1 Z" opacity={0.4} />
            <text x={0} y={-2} fontSize={7} fill="currentColor" stroke="none" textAnchor="middle" fontWeight={700}>
              ?
            </text>
          </Svg>
        ),
      },
      {
        id: 'rotated-block',
        title: 'Rotated Blocks',
        thai: 'บล็อกหมุน',
        tagline: '3D Spatial Visualization',
        description: 'หารูปทรงลูกบาศก์ต่อกันที่เป็นรูปเดิมแค่หมุนในอวกาศ ตัวหลอกคือภาพกระจกหรือแขนที่หักไปอีกทาง',
        icon: (
          <Svg>
            <path d="M 0 -9 L 9 -4 L 9 5 L 0 10 L -9 5 L -9 -4 Z" />
            <path d="M 0 -9 L 0 1 M 0 1 L 9 -4 M 0 1 L -9 -4" opacity={0.55} />
            <path d="M -7 8 q 4 3 8 0" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'flip-box',
        title: 'Flip Box',
        thai: 'พลิกกล่อง',
        tagline: '3D Spatial Reasoning',
        description: 'ลูกบาศก์มีเครื่องหมายถูกพลิกตามคำสั่งทีละขั้น ติดตามในหัวแล้วเลือกตำแหน่งสุดท้าย',
        icon: (
          <Svg>
            <path d="M 0 -9 L 9 -4 L 9 5 L 0 10 L -9 5 L -9 -4 Z" />
            <path d="M 0 -9 L 0 1 M 0 1 L 9 -4 M 0 1 L -9 -4" opacity={0.5} />
            <path d="M -4 -4 L 4 -4 M 0 -8 L 0 0" />
          </Svg>
        ),
      },
      {
        id: 'net-folding',
        source: 'SIAP',
        title: 'Net Folding',
        thai: 'พับแบบคลี่',
        tagline: 'Spatial Visualization · SIAP',
        description: 'พับแบบคลี่ 2 มิติในใจให้เป็นกล่อง 3 มิติ แล้วเลือกจาก 4 ตัวเลือกว่ารูปไหนพับได้จริง',
        icon: (
          <Svg>
            <path d="M -3 -10 h 6 v 6 h 6 v 6 h -6 v 6 h -6 v -6 h -6 v -6 h 6 Z" />
            <path d="M -3 -4 h 6 M -3 2 h 6 M -3 -4 v 6 M 3 -4 v 6" opacity={0.5} />
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'numerical',
    label: 'Numerical & Logical',
    thai: 'ตัวเลขและตรรกะ',
    description: 'อนุกรมตัวเลข การประมาณค่าในใจ และเมทริกซ์ภาพ',
    color: '#EA580C',
    tint: '#FFF1E8',
    icon: (
      <Svg size={22}>
        <rect x={-9} y={-9} width={18} height={18} rx={4} opacity={0.35} />
        <path d="M -5 -3 h 4 M -3 -5 v 4 M 2 -3 h 4 M -5 4 h 4 M 2 2.5 h 4 M 2 5.5 h 4" />
      </Svg>
    ),
    tests: [
      {
        id: 'number-series',
        title: 'Number Series',
        thai: 'อนุกรมตัวเลข',
        tagline: 'Numerical Reasoning',
        description: 'หากฎของลำดับแล้วเลือกตัวเลขที่หายไป ความยากไล่จากบวกลบง่าย ๆ ถึงลำดับซ้อนกัน',
        icon: (
          <Svg>
            <text x={-11} y={4} fontSize={9.5} fill="currentColor" stroke="none" fontWeight={800} opacity={0.8}>
              2 4
            </text>
            <rect x={4} y={-6} width={8} height={12} rx={2} />
            <text x={8} y={3.5} fontSize={8} fill="currentColor" stroke="none" fontWeight={800} textAnchor="middle">
              ?
            </text>
          </Svg>
        ),
      },
      {
        id: 'approximate-calculation',
        title: 'Approximate Calculation',
        thai: 'ประมาณค่า',
        tagline: 'Numerical Estimation',
        description: 'โจทย์ปัญหาที่ตัวเลขไม่กลม ปัดเศษ คิดในใจ แล้วเลือกคำตอบที่ใกล้ที่สุดจาก 5 ตัวเลือก',
        icon: (
          <Svg>
            <path d="M -8 -4 q 4 -5 8 0 t 8 0" />
            <path d="M -8 4 q 4 -5 8 0 t 8 0" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'abstract-matrices',
        source: 'SIAP',
        title: 'Abstract Matrices',
        thai: 'เมทริกซ์ภาพ',
        tagline: 'Abstract Reasoning · SIAP',
        description: 'ตาราง 3×3 ของภาพนามธรรมที่ขาดไปหนึ่งช่อง หากฎของแถวแล้วเลือกภาพที่เติมได้ถูก',
        icon: (
          <Svg>
            <rect x={-10} y={-10} width={20} height={20} rx={2} opacity={0.35} />
            <circle cx={-5} cy={-5} r={2.5} />
            <rect x={2.5} y={-7.5} width={5} height={5} />
            <path d="M -7.5 7.5 L -5 2.5 L -2.5 7.5 Z" />
            <text x={5} y={8} fontSize={7} fill="currentColor" stroke="none" textAnchor="middle" fontWeight={800}>?</text>
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'perception-memory',
    label: 'Perception & Memory',
    thai: 'การรับรู้และความจำ',
    description: 'ความเร็วการรับรู้ การอ่านเครื่องวัด และความจำเรื่องราว',
    color: '#7C3AED',
    tint: '#F3EEFF',
    icon: (
      <Svg size={22}>
        <circle cx={0} cy={0} r={9} opacity={0.4} />
        <circle cx={0} cy={0} r={3.5} />
      </Svg>
    ),
    tests: [
      {
        id: 'perceptual-speed',
        source: 'SIAP',
        title: 'Perceptual Speed',
        thai: 'ความเร็วการรับรู้',
        tagline: 'Perceptual Speed · SIAP',
        description: 'หาตัวเลขบนหน้ากระดาษที่แน่นไปด้วยรูปและตัวเลข แล้วเขียนตัวอักษรที่อยู่ข้างตัวเลขนั้นให้เร็วและแม่น',
        icon: (
          <Svg>
            <text x={-10} y={-2} fontSize={7} fill="currentColor" stroke="none" fontWeight={700}>17</text>
            <text x={2} y={-2} fontSize={7} fill="currentColor" stroke="none" fontWeight={700} opacity={0.5}>71</text>
            <text x={-4} y={8} fontSize={7} fill="currentColor" stroke="none" fontWeight={800}>K</text>
            <circle cx={-6} cy={-4.5} r={5} opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'flight-memory',
        source: 'SIAP',
        title: 'Flight Story Memory',
        thai: 'ความจำเรื่องเที่ยวบิน',
        tagline: 'Memory Retention · SIAP',
        description: 'อ่านเรื่องราวเที่ยวบิน ทำงานคั่น 2 นาที แล้วตอบคำถามปรนัยเรื่องตัวเลขและรายละเอียดที่อ่าน',
        icon: (
          <Svg>
            <rect x={-8} y={-10} width={16} height={20} rx={2} />
            <path d="M -5 -5 h 10 M -5 -1 h 10 M -5 3 h 6" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'instrument-reading',
        source: 'TG',
        title: 'Instrument Reading',
        thai: 'อ่านเครื่องวัด',
        tagline: 'Instrument Comprehension',
        description: 'อ่านขอบฟ้าเทียมและเข็มทิศ แล้วเลือกภาพเครื่องบินที่ท่าทางและทิศตรงกับเครื่องวัด',
        icon: (
          <Svg>
            <circle cx={0} cy={0} r={10} />
            <path d="M -10 2 L 10 -2" />
            <path d="M -5 0 h 3 l 2 2 l 2 -2 h 3" opacity={0.7} />
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'multitask',
    label: 'Multitask & Memory',
    thai: 'ทำหลายอย่าง & ความจำ',
    description: 'ประสานสองมือ ปฏิกิริยา และการทวนจำ',
    color: '#F59E0B',
    tint: '#FEF6E4',
    icon: (
      <Svg size={22}>
        <line x1="-7" y1="5" x2="7" y2="-5" opacity={0.5} />
        <circle cx={-7} cy={5} r={3} fill="currentColor" stroke="none" />
        <circle cx={7} cy={-5} r={3} fill="currentColor" stroke="none" opacity={0.5} />
      </Svg>
    ),
    tests: [
      {
        id: 'dot-walking',
        title: 'Dot Walking',
        thai: 'เดินจุด',
        tagline: 'Multitask · Reaction',
        description: 'จุดสองแถวสำหรับสองมือ ได้ยินเสียงเคาะให้แตะจุดถัดไปให้ทัน สลับขวา-ซ้าย พร้อมคำถามจากผู้คุมสอบ',
        icon: (
          <Svg>
            <path d="M -8 8 L -3 0 L -8 -8" opacity={0.5} />
            <path d="M 8 8 L 3 0 L 8 -8" opacity={0.5} />
            <circle cx={-8} cy={8} r={2.4} fill="currentColor" stroke="none" />
            <circle cx={-3} cy={0} r={2.4} fill="currentColor" stroke="none" />
            <circle cx={-8} cy={-8} r={2.4} fill="currentColor" stroke="none" opacity={0.6} />
            <circle cx={8} cy={8} r={2.4} fill="currentColor" stroke="none" />
            <circle cx={3} cy={0} r={2.4} fill="currentColor" stroke="none" />
            <circle cx={8} cy={-8} r={2.4} fill="currentColor" stroke="none" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'read-back',
        title: 'Read Back',
        thai: 'ทวนคำ/ตัวเลข',
        tagline: 'Working Memory · Listening',
        description: 'ฟังหรือดูคำ 3–6 คำ หรือตัวเลข 4–10 ตัว แล้วทวนตาม ย้อนกลับ หรือเรียงมาก→น้อย ตอบด้วยพิมพ์หรือพูด',
        icon: (
          <Svg>
            <path d="M -9 -4 L 9 -4 L 6 -7" />
            <path d="M 9 4 L -9 4 L -6 7" opacity={0.55} />
            <circle cx={-5} cy={-4} r={1.6} fill="currentColor" stroke="none" />
            <circle cx={0} cy={-4} r={1.6} fill="currentColor" stroke="none" />
            <circle cx={0} cy={4} r={1.6} fill="currentColor" stroke="none" opacity={0.55} />
            <circle cx={5} cy={4} r={1.6} fill="currentColor" stroke="none" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'siap-multitask',
        source: 'SIAP',
        title: 'SIAP Multitask',
        thai: 'ทำ 5 งานพร้อมกัน',
        tagline: 'Multitasking · SIAP',
        description: '5 งานพร้อมกัน 330 วินาที: พล็อตพิกัด อ่านเลขบนลูกศร คิดเลข คุมเกจ และตอบคำถามที่ได้ยิน',
        icon: (
          <Svg>
            <rect x={-10} y={-10} width={9} height={9} rx={1.5} />
            <rect x={1} y={-10} width={9} height={9} rx={1.5} opacity={0.6} />
            <rect x={-10} y={1} width={9} height={9} rx={1.5} opacity={0.6} />
            <circle cx={5.5} cy={5.5} r={4.5} />
          </Svg>
        ),
      },
      {
        id: 'target-tracking',
        source: 'SIAP',
        title: 'Target Tracking',
        thai: 'บังคับเป้า',
        tagline: 'Manual Spatial · SIAP',
        description: 'บังคับด้วยเมาส์ คีย์บอร์ด หรือจอยสติ๊กไปแตะเป้าที่เคลื่อนที่ หลบสิ่งกีดขวาง พร้อมตอบคำถามความจำ',
        icon: (
          <Svg>
            <circle cx={0} cy={0} r={9} />
            <circle cx={0} cy={0} r={4} opacity={0.6} />
            <path d="M 0 -12 v 5 M 0 7 v 5 M -12 0 h 5 M 7 0 h 5" />
          </Svg>
        ),
      },
    ],
  },
];

export const ALL_TESTS: (TestDef & { category: CategoryDef })[] = CATEGORIES.flatMap((c) =>
  c.tests.map((t) => ({ ...t, category: c })),
);

export const TEST_IDS: TestId[] = ALL_TESTS.map((t) => t.id);

export function isMode(v: unknown): v is Mode {
  return v === 'home' || v === 'about-siap' || (typeof v === 'string' && (TEST_IDS as string[]).includes(v));
}

export function isTestId(v: unknown): v is TestId {
  return typeof v === 'string' && (TEST_IDS as string[]).includes(v);
}
