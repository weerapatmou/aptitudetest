import type { ReactNode } from 'react';

export type Mode =
  | 'home'
  | 'about-siap'
  | 'progress'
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
  | 'target-tracking'
  | 'pro1-sim'
  | 'pro1-series-picture'
  | 'pro1-box-folding'
  | 'pro1-shape-scanning'
  | 'pro1-memory-passage'
  | 'pro1-approximation'
  | 'pro1-deviation'
  | 'pro1-cube-3d'
  | 'pro1-number-series'
  | 'pro1-shape-field'
  | 'mock-solid-nets'
  | 'mock-cube-assembly'
  | 'mock-jigsaw'
  | 'mock-similarity'
  | 'cube-paint-assembly'
  | 'scan-matching'
  | 'med1-symbol-addition'
  | 'med1-symbol-finding'
  | 'med1-d2'
  | 'udlr'
  | 'math-problem'
  | 'aircraft-rotation'
  | 'grid-memory'
  | 'deviation-scanning'
  | 'joystick-pro3'
  | 'multitask-pro3'
  | 'passage-recall'
  | 'series-picture-mix'
  | 'cube-assembly-2part'
  | 'folding-box-net'
  | 'interview'
  | 'interview-guide'
  | 'interview-mock'
  | 'interview-form'
  | 'captain-drill'
  | 'interview-prep'
  | 'interview-tech'
  | 'interview-avmed'
  | 'bk'
  | 'english';

/** Content pages that are not tests. */
export type PageId =
  | 'home'
  | 'about-siap'
  | 'progress'
  | 'interview'
  | 'interview-guide'
  | 'interview-mock'
  | 'interview-form'
  | 'interview-prep'
  | 'interview-tech'
  | 'interview-avmed'
  | 'bk'
  | 'english';

export const PAGE_IDS: readonly PageId[] = [
  'home',
  'about-siap',
  'progress',
  'interview',
  'interview-guide',
  'interview-mock',
  'interview-form',
  'interview-prep',
  'interview-tech',
  'interview-avmed',
  'bk',
  'english',
];
export type TestId = Exclude<Mode, PageId>;

export type TestDef = {
  id: TestId;
  title: string;
  thai: string;
  tagline: string;
  description: string;
  icon: ReactNode;
  /** Where the format comes from: SIAP's published battery or the TG recruitment guide. */
  source?: 'SIAP' | 'TG' | 'PRO1' | 'MOCK' | 'EXTRA' | 'MED1';
  /** Pro 1 / mock tests: the real item count and time, e.g. "20 ข้อ · 12 นาที". */
  pro1Line?: string;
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
  /** Starts collapsed on the home page (the archive of "· ชุดเดิม" tests). */
  collapsible?: boolean;
};

// Icons draw in currentColor so the card's colour controls them.
const Svg = ({ children, size = 30 }: { children: ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden="true">
    <g stroke="currentColor" strokeWidth={1.5} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </g>
  </svg>
);


/** The Pro 1 3D part (the review's "3D Cube"); its format comes from the past mock file. */
const CUBE_ASSEMBLY_TEST: TestDef = {
  id: 'mock-cube-assembly',
  source: 'PRO1',
  pro1Line: '14 ข้อ · 15 นาที',
  title: 'Pro 1 · 3D Spatial',
  thai: 'ลูกบาศก์ 3 ชิ้น',
  tagline: 'Cube Assembly',
  description: 'ลูกบาศก์ 3×3×3 ถูกแบ่งเป็น 3 ชิ้น สีตามชั้น ดูชิ้นที่ 1 และ 2 ที่ถูกหมุน แล้วหาชิ้นที่ 3 ที่ประกอบได้พอดีและสีตรงชั้น · สอบได้ทั้ง 15 นาที (รีวิว Pro 1) หรือ 12 นาที (ไฟล์ข้อสอบเก่า)',
  icon: (
    <Svg>
      <path d="M 0 -10 L 9 -5 L 9 5 L 0 10 L -9 5 L -9 -5 Z" />
      <path d="M -9 -1.7 L 0 3.3 L 9 -1.7 M -9 1.7 L 0 6.7 L 9 1.7" opacity={0.6} />
      <path d="M 0 0 V 10" />
    </Svg>
  ),
};

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'pro1',
    label: 'Real Exam Format',
    thai: 'TG Pro 1 · รูปแบบสอบจริง',
    description: 'จำนวนข้อ เวลา และรูปแบบตามรีวิวผู้สอบ Pro 1 จริง (1 คน ไม่ใช่ข้อมูลทางการ) พร้อมจำลองสอบทั้งชุด',
    color: '#0F766E',
    tint: '#E6F6F4',
    icon: (
      <Svg size={22}>
        <rect x={-9} y={-9} width={18} height={18} rx={3} opacity={0.4} />
        <path d="M -4 -4 h 8 M -4 0 h 8 M -4 4 h 5" />
      </Svg>
    ),
    tests: [
      {
        id: 'pro1-sim',
        source: 'PRO1',
        pro1Line: '7 พาร์ท · ประมาณ 67 นาที',
        title: 'Pro 1 · จำลองสอบทั้งชุด',
        thai: 'จำลองสอบ 7 พาร์ท',
        tagline: 'Full Simulation',
        description: 'ทำ 7 พาร์ทต่อกันตามลำดับและเวลาจริง แต่ละพาร์ทจับเวลาของตัวเอง แล้วสรุปผลรายพาร์ท',
        icon: (
          <Svg>
            <circle cx={0} cy={0} r={9} />
            <path d="M 0 -5 V 0 L 4 3" />
          </Svg>
        ),
      },
      {
        id: 'pro1-series-picture',
        source: 'PRO1',
        pro1Line: '20 ข้อ · 12 นาที',
        title: 'Pro 1 · Series Picture',
        thai: 'อนุกรมภาพ',
        tagline: 'Figure Series',
        description: 'ดูภาพ 5 ภาพที่เปลี่ยนตามกฎ แล้วเลือกภาพที่ 6 และ 7 จากตัวเลือก ต้องถูกทั้งคู่',
        icon: (
          <Svg>
            <rect x={-11} y={-4} width={6} height={8} rx={1} />
            <rect x={-3} y={-4} width={6} height={8} rx={1} />
            <rect x={5} y={-4} width={6} height={8} rx={1} strokeDasharray="2 1.5" />
          </Svg>
        ),
      },
      {
        id: 'pro1-box-folding',
        source: 'PRO1',
        pro1Line: '24 ข้อ · 6 นาที',
        title: 'Pro 1 · Box Folding',
        thai: 'พับกล่อง',
        tagline: 'Net → Cube, fast',
        description: 'รูปคลี่ลายเส้น (จุด เส้นโค้ง สามเหลี่ยม ลายแถบ) พับในใจแล้วเลือกกล่องที่ถูกจาก 4 รูป เร็วแบบข้อสอบจริง',
        icon: (
          <Svg>
            <path d="M -4 -10 h 8 v 6 h 6 v 8 h -6 v 6 h -8 v -6 h -6 v -8 h 6 z" />
          </Svg>
        ),
      },
      {
        id: 'pro1-shape-field',
        source: 'PRO1',
        pro1Line: '50 ข้อ · 6 นาที',
        title: 'Pro 1 · Shape Scanning',
        thai: 'สแกนรูปทรง',
        tagline: 'Visual Search',
        description: 'ภาพรูปทรงซ้อนกัน แต่ละรูปมีเลขกับตัวอักษร หารูปและเลขที่โจทย์ให้แล้วพิมพ์ตัวอักษรตอบ 3 โหมด: แถบละ 10 ข้อ · แผ่นเต็ม 50 ข้อ · เลือก 1 ใน 5 ห้ามข้ามข้อ',
        icon: (
          <Svg>
            <path d="M -9 -1 L -5 -9 L -1 -1 Z" />
            <rect x={-3} y={-6} width={8} height={8} transform="rotate(15 1 -2)" />
            <circle cx={-4} cy={5} r={4} />
            <path d="M 4 2 L 9 4.5 L 7.5 9.5 H 2.5 L 1 4.5 Z" />
          </Svg>
        ),
      },
      {
        id: 'pro1-memory-passage',
        source: 'PRO1',
        pro1Line: 'อ่าน 3:30 · ตอบ 20 ข้อ',
        title: 'Pro 1 · Memory Passage',
        thai: 'ความจำบทความ',
        tagline: 'Short-Term Memory',
        description: 'อ่านบทความภาษาอังกฤษ 3:30 นาที ฟังผู้คุมสอบพูดคั่น ทำประมาณค่า 10 ข้อ แล้วตอบ 20 ข้อจากความจำ',
        icon: (
          <Svg>
            <rect x={-8} y={-10} width={16} height={20} rx={2} />
            <path d="M -5 -5 h 10 M -5 -1 h 10 M -5 3 h 10 M -5 7 h 6" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'pro1-approximation',
        source: 'PRO1',
        pro1Line: '10 ข้อ · 5 นาที (เวลาประมาณ)',
        title: 'Pro 1 · Approximation',
        thai: 'ประมาณค่า',
        tagline: 'Quick Estimation',
        description: 'ประมาณผลคูณ หาร และเปอร์เซ็นต์ในใจ เลือกคำตอบที่ใกล้ที่สุด (ชุดคั่นของพาร์ทความจำ)',
        icon: (
          <Svg>
            <path d="M -8 -3 q 2 -3 4 0 t 4 0 M -8 3 q 2 -3 4 0 t 4 0" />
            <text x={3} y={4} fontSize={9} fill="currentColor" stroke="none" fontWeight={700}>?</text>
          </Svg>
        ),
      },
      {
        id: 'pro1-deviation',
        source: 'PRO1',
        pro1Line: '47 ข้อ · 6 นาที',
        title: 'Pro 1 · Deviation',
        thai: 'ตรวจชื่อและตัวเลข',
        tagline: 'Name & Number Check',
        description: 'เทียบ LINE A กับ LINE B (ชื่อ + เลข) นับจุดผิด ตอบ A–E (E = 4 ขึ้นไป) หรือสเกลกระดาษ A–F ตัวอักษรหาย เกิน ผิด หรือสลับ นับจุดละ 1 ห้ามข้าม ห้ามย้อน',
        icon: (
          <Svg>
            <path d="M -10 -5 h 8 M -10 0 h 6 M -10 5 h 8" />
            <path d="M 2 -5 h 8 M 2 0 h 4 M 2 5 h 8" opacity={0.6} />
          </Svg>
        ),
      },
      CUBE_ASSEMBLY_TEST,
      {
        id: 'pro1-number-series',
        source: 'PRO1',
        pro1Line: '20 ข้อ · 6 นาที',
        title: 'Pro 1 · Number Series',
        thai: 'อนุกรมตัวเลข',
        tagline: 'Number Series',
        description: 'หากฎของอนุกรมแล้วเลือกตัวถัดไป ไม่มีแบบผลต่าง 3 ชั้น มีเศษส่วนบางข้อ เร็วแบบข้อสอบจริง 18 วินาที/ข้อ',
        icon: (
          <Svg>
            <text x={-11} y={3} fontSize={7} fill="currentColor" stroke="none" fontWeight={700}>2 4 8</text>
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'med1',
    label: 'Medical Class 1',
    thai: 'Medical Class 1 · แบบทดสอบจิตวิทยา',
    description: 'สมาธิ การกวาดตา ความจำขณะทำงาน และการฟังทวน แบบที่ใช้ตอนตรวจ Medical Class 1 · ทุกข้อสร้างใหม่ เวลาเป็นค่าประมาณสำหรับฝึก',
    color: '#0369A1',
    tint: '#E6F3FB',
    icon: (
      <Svg size={22}>
        <rect x={-9} y={-9} width={18} height={18} rx={4} opacity={0.4} />
        <path d="M 0 -5 V 5 M -5 0 H 5" />
      </Svg>
    ),
    tests: [
      {
        id: 'med1-symbol-addition',
        source: 'MED1',
        title: 'Symbol Addition',
        thai: 'บวกสัญลักษณ์',
        tagline: 'Working Memory · Arithmetic',
        description: 'สัญลักษณ์ 10 แบบแทนเลข 0–9 · 5 คอลัมน์ คอลัมน์ละ 30 วินาที บวกสะสมลงไปเรื่อย ๆ ยิ่งไปได้ลึกยิ่งได้คะแนนมาก ตารางสุ่มใหม่ทุกรอบ',
        icon: (
          <Svg>
            <path d="M -9 -9 L -3 -9 L -6 -4 Z" />
            <circle cx={5} cy={-6} r={3} />
            <path d="M -9 4 h 6 M -6 1 v 6" opacity={0.6} />
            <text x={2} y={8} fontSize={8} fill="currentColor" stroke="none" fontWeight={700}>=</text>
          </Svg>
        ),
      },
      {
        id: 'med1-symbol-finding',
        source: 'MED1',
        title: 'Symbol Finding',
        thai: 'หาสัญลักษณ์',
        tagline: 'Visual Scanning',
        description: 'แผ่นสัญลักษณ์ 1,100 ตัว สี่เหลี่ยม วงกลม สามเหลี่ยม สีดำและขาว ขีดทุกตัวที่ตรงเป้า 2 แบบภายใน 2 นาที กาผิดและข้ามหักคะแนน',
        icon: (
          <Svg>
            <circle cx={-5} cy={-4} r={4} />
            <circle cx={-5} cy={-4} r={1} fill="currentColor" />
            <rect x={2} y={-8} width={8} height={8} opacity={0.5} />
            <path d="M -2 5 l 4 4 M 2 9 a 4 4 0 1 1 1 -1" />
          </Svg>
        ),
      },
      {
        id: 'med1-d2',
        source: 'MED1',
        title: 'D2 Attention',
        thai: 'ขีด d สองขีด',
        tagline: 'Concentration',
        description: 'ตัว d 800 ตัว มีขีดเล็กบนล่าง ขีดเฉพาะตัวที่มีขีดรวม 2 ขีดภายใน 2 นาที กาผิดและข้ามหักคะแนน · ยังมีแบบ d/p แถวละ 20 วินาทีให้เลือก',
        icon: (
          <Svg>
            <text x={-10} y={5} fontSize={11} fill="currentColor" stroke="none" fontWeight={600}>d</text>
            <text x={2} y={5} fontSize={11} fill="currentColor" stroke="none" fontWeight={600} opacity={0.5}>p</text>
            <path d="M -8 -9 v 3 M -5 -9 v 3" />
            <path d="M -9 8 L -1 -4" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'read-back',
        title: 'Read Back',
        thai: 'ทวนคำ/ตัวเลข',
        tagline: 'Working Memory · Listening',
        description: 'ฟังหรือดูคำ 3–6 คำ หรือตัวเลข 3–12 ตัว แล้วทวนตาม ย้อนกลับ หรือเรียงลำดับ ไล่ความยาวทีละ 2 ชุดได้ ตอบด้วยพิมพ์หรือพูด',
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
    ],
  },
  {
    id: 'pro-extra',
    label: 'Pro Practice',
    thai: 'ชุดฝึกเพิ่ม · คิดเลข จำ กวาดตา มิติสัมพันธ์',
    description: 'แบบฝึกที่พบในการสอบ Pro: คิดเลขในใจ หมุนเครื่องบิน จำตารางและบทความ หาตัวต่าง อนุกรมภาพ ประกอบลูกบาศก์ และกล่องไปหารูปคลี่ · ทุกข้อสร้างใหม่ กติกาและเวลาเท่าสนามจริงเท่าที่ทราบ',
    color: '#0F766E',
    tint: '#E7F5F3',
    icon: (
      <Svg size={22}>
        <rect x={-9} y={-9} width={18} height={18} rx={4} opacity={0.4} />
        <path d="M -4 0 L 0 -5 L 4 0 M 0 -5 V 6" />
      </Svg>
    ),
    tests: [
      {
        id: 'math-problem',
        source: 'EXTRA',
        title: 'Math Problem',
        thai: 'คิดเลขในใจ',
        tagline: 'Mental Arithmetic',
        description: 'คูณ 2 หลัก × 2 หลัก เลือกเพิ่ม บวก/ลบ หรือโหมด EZ (a ± b) × c พิมพ์ด้วยแป้นตัวเลข จับเวลาต่อข้อ อ่านโจทย์ออกเสียงได้',
        icon: (
          <Svg>
            <text x={-11} y={4} fontSize={9} fill="currentColor" stroke="none" fontWeight={700}>47×</text>
            <path d="M -9 8 h 18" opacity={0.5} />
          </Svg>
        ),
      },
      {
        id: 'aircraft-rotation',
        source: 'EXTRA',
        title: 'Aircraft Rotation',
        thai: 'หมุนเครื่องบิน',
        tagline: 'Spatial · Heading',
        description: '30 ข้อ เครื่องบินหมุนตามป้าย 5 ป้าย ทีละ 45° ขวาหรือซ้าย บอกว่าต้องหมุนเท่าไรไปทางไหนให้ถึงทิศเป้า ถูก +1 ผิด −2',
        icon: (
          <Svg>
            <path d="M 0 -10 L 2 -3 L 9 1 L 9 3 L 2 1 L 1 7 L 4 9 L 4 10 L -4 10 L -4 9 L -1 7 L -2 1 L -9 3 L -9 1 L -2 -3 Z" />
            <path d="M 8 -9 a 8 8 0 0 1 3 6" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'grid-memory',
        source: 'EXTRA',
        title: 'Grid Memory',
        thai: 'จำตารางรหัส',
        tagline: 'Memory · Interference',
        description: 'จำรหัส 28 ช่องในตาราง 4×7 ใน 3 นาที คั่นด้วยโจทย์เลข 5 ข้อ แล้วเติมตารางคืนใน 4 นาที เลือกรหัสตัวเลข ตัวอักษร หรือผสม',
        icon: (
          <Svg>
            <rect x={-10} y={-7} width={20} height={14} rx={1.5} />
            <path d="M -10 0 H 10 M -5 -7 V 7 M 0 -7 V 7 M 5 -7 V 7" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'deviation-scanning',
        source: 'EXTRA',
        title: 'Deviation Scanning',
        thai: 'หาตัวต่าง',
        tagline: 'Perceptual Speed',
        description: '30 ข้อ สตริงสัญลักษณ์ยาว 31 ตัว ซ้ายกับขวา นับว่าต่างกันกี่ตำแหน่ง 0, 1, 2, 3 หรือ 4 ขึ้นไป ถูก +1 ผิด −2',
        icon: (
          <Svg>
            <path d="M -10 -4 H 10 M -10 4 H 10" opacity={0.5} />
            <circle cx={3} cy={4} r={2.6} />
          </Svg>
        ),
      },
      {
        id: 'passage-recall',
        source: 'EXTRA',
        title: 'Passage Recall',
        thai: 'ความจำบทความ (เติมคำ)',
        tagline: 'Memory · Recall',
        description: 'อ่านบทความเที่ยวบินภาษาอังกฤษ 3 นาที ทำเลขคั่น 3 ข้อ แล้วเขียนคำตอบจากความจำ 21 ข้อ (แบบ 1) หรือ 11 ข้อแบบหลายช่วงบินที่ต้องบวกลบเอง (แบบ 2)',
        icon: (
          <Svg>
            <rect x={-8} y={-10} width={16} height={20} rx={2} />
            <path d="M -4 -5 h 8 M -4 -1 h 8 M -4 3 h 5" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'series-picture-mix',
        source: 'EXTRA',
        title: 'Series Picture · Mixed',
        thai: 'อนุกรมภาพ (ผสมเมทริกซ์)',
        tagline: 'Abstract Reasoning',
        description: '20 ข้อ ผสมอนุกรม 5 ภาพ (ช่อง ? อยู่ตำแหน่งไหนก็ได้) กับเมทริกซ์ 3×3 ดูตำแหน่ง การหมุน รูปทรง สี จำนวน และเส้นซ้อน เลือกจาก 4 ตัวเลือก ถูก +1 ผิด −2 · ส่งแล้วมีคำอธิบายกฎ',
        icon: (
          <Svg>
            <rect x={-11} y={-4} width={6} height={8} rx={1} />
            <rect x={-3} y={-4} width={6} height={8} rx={1} opacity={0.6} />
            <rect x={5} y={-4} width={6} height={8} rx={1} strokeDasharray="2 2" />
          </Svg>
        ),
      },
      {
        id: 'cube-assembly-2part',
        source: 'EXTRA',
        title: 'Cube Assembly · 2/3 Part',
        thai: 'ประกอบลูกบาศก์ (สีเดียว)',
        tagline: '3D Spatial',
        description: '10 ข้อ ลูกบาศก์ 3×3×3 สีเดียว ดูจากรูปทรงอย่างเดียว แบบ 2 ชิ้นหาชิ้นที่หายไป หรือแบบ 3 ชิ้นหาชิ้นที่สาม ถูก +1 ผิด −2',
        icon: (
          <Svg>
            <path d="M 0 -10 L 9 -5 L 9 5 L 0 10 L -9 5 L -9 -5 Z" />
            <path d="M -9 -5 L 0 0 L 9 -5 M 0 0 V 10" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'folding-box-net',
        source: 'EXTRA',
        title: 'Folding Box · Cube → Net',
        thai: 'กล่องไปหารูปคลี่',
        tagline: '3D Spatial',
        description: 'ดูลูกบาศก์ที่เห็น 3 หน้า แล้วเลือกรูปคลี่ 1 ใน 4 ที่พับได้ลูกบาศก์นี้ ลายต้องถูกหน้าและถูกทิศ 20 ข้อ ถูก +1 ผิด −2 เลือกระดับ Easy / Medium / Hard',
        icon: (
          <Svg>
            <path d="M -3 -11 h 6 v 6 h 6 v 6 h -6 v 6 h -6 v -6 h -6 v -6 h 6 Z" />
            <path d="M -3 -5 h 6 M -3 1 h 6" opacity={0.6} />
          </Svg>
        ),
      },
    ],
  },
  {
    id: '2d-spatial',
    label: '2D Spatial',
    thai: 'มิติสัมพันธ์ 2 มิติ',
    description: 'หมุนภาพ ประกอบชิ้นส่วน จิ๊กซอว์ และหาภาพซ่อน',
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
      {
        id: 'mock-jigsaw',
        source: 'MOCK',
        pro1Line: '20 ข้อ · 6 นาที',
        title: 'Jigsaw',
        thai: 'จิ๊กซอว์ หมุนและพลิกได้',
        tagline: 'Pieces → Figure',
        description: 'ชิ้นส่วน 3–6 ชิ้น มีทั้งเส้นตรงและเส้นโค้ง หมุนหรือพลิกได้ เลือกรูปที่ต่อจากชิ้นทั้งหมดได้พอดีจาก 5 รูป',
        icon: (
          <Svg>
            <circle cx={0} cy={0} r={9} />
            <path d="M -9 0 Q 0 -4 6 -7 M 0 -2 L 3 9" />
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
        id: 'mock-solid-nets',
        source: 'MOCK',
        pro1Line: '25 ข้อ · 8 นาที',
        title: 'Solid Nets',
        thai: 'รูปคลี่ทรงตัน',
        tagline: 'Net → Solid',
        description: 'รูปคลี่ของทรงหลายแบบ พีระมิด ปริซึม บ้าน ทรงตัว L ทรงแปดหน้า หน้าแรเงาหรือมีลาย เลือกทรงที่พับได้จริงจาก 5 รูป',
        icon: (
          <Svg>
            <path d="M -4 -4 h 8 v 8 h -8 Z M -4 -4 L 0 -11 L 4 -4 M 4 -4 L 11 0 L 4 4 M 4 4 L 0 11 L -4 4 M -4 4 L -11 0 L -4 -4" />
          </Svg>
        ),
      },
      {
        id: 'cube-paint-assembly',
        source: 'EXTRA',
        pro1Line: '14 ข้อ · 15 นาที',
        title: 'Cube Assembly · Painted',
        thai: 'ประกอบลูกบาศก์ทาสีผิว',
        tagline: 'Painted Cube',
        description: 'ลูกบาศก์ 3×3×3 ทาสีน้ำเงินที่ผิวนอกแล้วตัดเป็น 3 ชิ้น ภาพหมุนได้ทุกมุม ดูชิ้นที่ 1 และ 2 แล้วหาชิ้นที่ 3 ที่หน้าน้ำเงินหันออกนอกครบ จาก 4 ตัวเลือก',
        icon: (
          <Svg>
            <path d="M 0 -10 L 9 -5 L 9 5 L 0 10 L -9 5 L -9 -5 Z M 0 0 L 9 -5 M 0 0 L -9 -5 M 0 0 V 10" />
            <path d="M 0 -10 L 9 -5 L 0 0 L -9 -5 Z" fill="currentColor" opacity={0.35} />
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'perception-logic',
    label: 'Perception & Logic',
    thai: 'การรับรู้และตรรกะ',
    description: 'ความเร็วในการเทียบภาพ การอ่านเครื่องวัด และเมทริกซ์ภาพ',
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
        id: 'mock-similarity',
        source: 'MOCK',
        pro1Line: '60 ข้อ · 5 นาที',
        title: 'Similarity',
        thai: 'หารูปที่เหมือน',
        tagline: 'Perceptual Speed',
        description: 'รูปสัญลักษณ์ต้นแบบกับ 5 รูปที่เกือบเหมือน หารูปที่เหมือนต้นแบบทุกจุด 60 ข้อใน 5 นาที',
        icon: (
          <Svg>
            <rect x={-10} y={-5} width={8} height={10} rx={1} fill="currentColor" />
            <rect x={2} y={-5} width={8} height={10} rx={1} />
            <circle cx={6} cy={0} r={2} />
          </Svg>
        ),
      },
      {
        id: 'scan-matching',
        source: 'EXTRA',
        pro1Line: '20 คู่ · 3 นาที',
        title: 'Scan Similarity Matching',
        thai: 'จับคู่รูปที่เหมือน',
        tagline: 'Pair Scanning',
        description: 'รูปทรงเส้นขอบ 2 กลุ่ม กลุ่มละ 25 รูป (เลข 1–25 กับอักษร A–Y) หาคู่ที่เหมือนกันทุกจุดแล้วพิมพ์ เช่น 7S ระวังรูปที่กลับด้านหรือหมุน',
        icon: (
          <Svg>
            <rect x={-11} y={-7} width={9} height={14} rx={1.5} />
            <rect x={2} y={-7} width={9} height={14} rx={1.5} />
            <path d="M -8.5 -2 L -4.5 -2 L -6.5 2 Z M 4.5 -2 L 8.5 -2 L 6.5 2 Z" />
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
    id: 'multitask',
    label: 'Multitask & Memory',
    thai: 'ทำหลายอย่างและความจำ',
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
        description: 'ฟังหรือดูคำ 3–6 คำ หรือตัวเลข 3–12 ตัว แล้วทวนตาม ย้อนกลับ หรือเรียงลำดับ ไล่ความยาวทีละ 2 ชุดได้ ตอบด้วยพิมพ์หรือพูด',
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
        id: 'udlr',
        source: 'EXTRA',
        title: 'UDLR',
        thai: 'ขึ้น-ลง-ซ้าย-ขวา',
        tagline: 'Spatial · Listening',
        description: '5 ชุด ชุดละ 10 ลำดับ ฟัง UP DOWN LEFT RIGHT แล้วแตะครึ่งช่องบนตาราง 4×4 ให้ทันระหว่างที่เสียงเล่นต่อ จบชุดใส่ผลรวมเลขที่ได้ยิน ปรับความเร็วได้ทุกชุด',
        icon: (
          <Svg>
            <rect x={-10} y={-10} width={20} height={20} rx={2} opacity={0.35} />
            <path d="M 0 -7 V 7 M -7 0 H 7" opacity={0.35} />
            <path d="M -5 5 V -4 L -7 -2 M -5 -4 L -3 -2" />
            <path d="M 0 4 H 7 L 5 2 M 7 4 L 5 6" />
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
        id: 'multitask-pro3',
        source: 'EXTRA',
        title: 'Multitasking · Pro 3',
        thai: 'Multitask แบบ Pro 3',
        tagline: 'Multitasking · Pro 3',
        description: 'ราว 6 นาที: คุมจุดในกรอบ จำเลขบนสเกล จำพิกัดบนตาราง 12×12 และฟังคำถามบนรันเวย์ จบแล้วกรอกแผ่นคำตอบ คิดเลข 10 ข้อ ตามลำดับที่เห็น',
        icon: (
          <Svg>
            <path d="M 0 -10 L 6 -4 L 0 2 L -6 -4 Z" />
            <rect x={-10} y={4} width={9} height={6} rx={1} opacity={0.6} />
            <path d="M 3 10 L 6 4 L 9 10" opacity={0.6} />
          </Svg>
        ),
      },
      {
        id: 'joystick-pro3',
        source: 'EXTRA',
        title: 'Joystick · Pro 3',
        thai: 'จอยสติ๊ก Pro 3',
        tagline: 'Manual Control · Pro 3',
        description: 'คุมวงกลมด้วยจอยสติ๊กหรือลูกศร ไปคร่อมเป้าแล้วกดยิง หลบลูกที่วิ่งชนกำแพง 5 นาที ยิงโดน +1 ถูกชน −2 ปรับความเร็วและจำนวนสิ่งกีดขวางได้',
        icon: (
          <Svg>
            <circle cx={-2} cy={-2} r={6} />
            <circle cx={-2} cy={-2} r={1.5} fill="currentColor" stroke="none" />
            <circle cx={7} cy={7} r={3} opacity={0.6} />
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
  {
    id: 'interview',
    label: 'Interview',
    thai: 'เตรียมสัมภาษณ์ · Captain / Pro 2 / Pro 3',
    description: 'โจทย์พูดตอบแบบที่กัปตันถามระหว่างสัมภาษณ์ — คลังคำถาม จำลองสัมภาษณ์ และฟอร์ม Pro 2 อยู่ในหน้าเตรียมสัมภาษณ์',
    color: '#7C3AED',
    tint: '#F3EEFE',
    icon: (
      <Svg size={22}>
        <path d="M -9 -6 a 3 3 0 0 1 3 -3 h 12 a 3 3 0 0 1 3 3 v 7 a 3 3 0 0 1 -3 3 h -7 l -5 4 v -4 a 3 3 0 0 1 -3 -3 Z" />
        <path d="M -4 -3 h 8 M -4 1 h 5" opacity={0.6} />
      </Svg>
    ),
    tests: [
      {
        id: 'captain-drill',
        title: 'Captain Drill',
        thai: 'โจทย์พูดรอบกัปตัน',
        tagline: 'Mental Math · Memory · Verbal',
        description: 'ฟังโจทย์แล้วตอบปากเปล่า: คูณ 2 หลัก ย้อนเวลา สะกดย้อนหลัง ทวนเลข 9 ตัวย้อน จำคำ จำตาราง หันหน้าทิศไหน และบรรยายภาพเป็นภาษาอังกฤษ',
        icon: (
          <Svg>
            <rect x={-4} y={-11} width={8} height={13} rx={4} />
            <path d="M -8 -1 a 8 8 0 0 0 16 0 M 0 7 v 4 M -4 11 h 8" />
          </Svg>
        ),
      },
    ],
  },
  {
    id: 'archive',
    label: 'Previous Versions',
    thai: 'ชุดเดิม · เก็บไว้ฝึกต่อได้',
    description: 'แบบทดสอบรุ่นก่อนที่มีรูปแบบใหม่มาแทนแล้ว คะแนนเดิมยังอยู่ครบ',
    color: '#64748B',
    tint: '#F1F5F9',
    collapsible: true,
    icon: (
      <Svg size={22}>
        <rect x={-9} y={-9} width={18} height={18} rx={4} opacity={0.35} />
        <path d="M -5 -3 h 4 M -3 -5 v 4 M 2 -3 h 4 M -5 4 h 4 M 2 2.5 h 4 M 2 5.5 h 4" />
      </Svg>
    ),
    tests: [
      {
        id: 'pro1-shape-scanning',
        source: 'PRO1',
        pro1Line: '40 ข้อ · 6 นาที',
        title: 'Pro 1 · Shape Scanning · ชุดเดิม',
        thai: 'สแกนรูปทรง',
        tagline: 'Grid Scanning',
        description: 'แบบตาราง 40 ข้อ · แบบภาพ 50 ข้อใช้ในจำลองสอบแล้ว — หน้ากระดาษเต็มไปด้วยสามเหลี่ยม สี่เหลี่ยม วงกลม ห้าเหลี่ยม หารูปและเลขที่กำหนดแล้วตอบตัวอักษรข้าง ๆ ห้ามข้ามข้อ',
        icon: (
          <Svg>
            <path d="M -9 -2 L -5 -9 L -1 -2 Z" />
            <rect x={2} y={-9} width={7} height={7} />
            <circle cx={-5} cy={5} r={3.5} />
            <path d="M 5.5 1.5 L 9 4 L 7.7 8 H 3.3 L 2 4 Z" />
          </Svg>
        ),
      },
      {
        id: 'pro1-cube-3d',
        source: 'PRO1',
        pro1Line: '14 ข้อ · 15 นาที',
        title: 'Pro 1 · 3D Cube · ชุดเดิม',
        thai: 'ลูกบาศก์ 3 มิติ',
        tagline: '3D Rotation',
        description: 'แบบเทียบลูกเต๋า · พาร์ท 3D ในจำลองสอบเปลี่ยนเป็นลูกบาศก์ 3 ชิ้นแล้ว — ดูลูกบาศก์ที่มีสัญลักษณ์ครบ 6 หน้าจาก 2 มุม แล้วหาว่าตัวเลือกไหนคือลูกเดิมที่ถูกหมุนหลายแกน',
        icon: (
          <Svg>
            <path d="M 0 -10 L 9 -5 L 9 5 L 0 10 L -9 5 L -9 -5 Z M 0 -10 V 0 M 0 0 L 9 -5 M 0 0 L -9 -5" />
          </Svg>
        ),
      },
      {
        id: 'jigsaw-puzzle',
        title: 'Jigsaw Puzzle · ชุดเดิม',
        thai: 'จิ๊กซอว์',
        tagline: 'Spatial Reconstruction',
        description: 'แบบตัดเส้นตรง ห้ามพลิก · แบบไฟล์ข้อสอบเก่าอยู่ในหมวดมิติสัมพันธ์ 2 มิติ — รูปถูกตัดเป็น 2–5 ชิ้น เลือกตัวเลือกที่ประกอบทุกชิ้นได้พอดี ไม่มีช่องว่างหรือซ้อนกัน',
        icon: (
          <Svg>
            <polygon points="-9,-9 9,-9 9,9 -9,9" opacity={0.3} />
            <polygon points="-7,-7 1,-7 -4,2" />
            <polygon points="2,-5 7,1 1,7 -3,3" opacity={0.7} />
          </Svg>
        ),
      },
      {
        id: 'net-folding',
        source: 'SIAP',
        title: 'Net Folding · ชุดเดิม',
        thai: 'พับแบบคลี่',
        tagline: 'Spatial Visualization · SIAP',
        description: 'ฝึกพื้นฐาน · แบบ Pro 1 อยู่ในหมวด TG Pro 1 — พับแบบคลี่ 2 มิติในใจให้เป็นกล่อง 3 มิติ แล้วเลือกจาก 4 ตัวเลือกว่ารูปไหนพับได้จริง',
        icon: (
          <Svg>
            <path d="M -3 -10 h 6 v 6 h 6 v 6 h -6 v 6 h -6 v -6 h -6 v -6 h 6 Z" />
            <path d="M -3 -4 h 6 M -3 2 h 6 M -3 -4 v 6 M 3 -4 v 6" opacity={0.5} />
          </Svg>
        ),
      },
      {
        id: 'number-series',
        title: 'Number Series · ชุดเดิม',
        thai: 'อนุกรมตัวเลข',
        tagline: 'Numerical Reasoning',
        description: 'ฝึกพื้นฐาน · แบบ Pro 1 อยู่ในหมวด TG Pro 1 — หากฎของลำดับแล้วเลือกตัวเลขที่หายไป ความยากไล่จากบวกลบง่าย ๆ ถึงลำดับซ้อนกัน',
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
        title: 'Approximate Calculation · ชุดเดิม',
        thai: 'ประมาณค่า',
        tagline: 'Numerical Estimation',
        description: 'ฝึกพื้นฐาน · แบบ Pro 1 อยู่ในหมวด TG Pro 1 — โจทย์ปัญหาที่ตัวเลขไม่กลม ปัดเศษ คิดในใจ แล้วเลือกคำตอบที่ใกล้ที่สุดจาก 5 ตัวเลือก',
        icon: (
          <Svg>
            <path d="M -8 -4 q 4 -5 8 0 t 8 0" />
            <path d="M -8 4 q 4 -5 8 0 t 8 0" opacity={0.55} />
          </Svg>
        ),
      },
      {
        id: 'perceptual-speed',
        source: 'SIAP',
        title: 'Perceptual Speed · ชุดเดิม',
        thai: 'ความเร็วการรับรู้',
        tagline: 'Perceptual Speed · SIAP',
        description: 'ฝึกพื้นฐาน · แบบ Pro 1 อยู่ในหมวด TG Pro 1 — หาตัวเลขบนหน้ากระดาษที่แน่นไปด้วยรูปและตัวเลข แล้วเขียนตัวอักษรที่อยู่ข้างตัวเลขนั้นให้เร็วและแม่น',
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
        title: 'Flight Story Memory · ชุดเดิม',
        thai: 'ความจำเรื่องเที่ยวบิน',
        tagline: 'Memory Retention · SIAP',
        description: 'ฝึกพื้นฐาน · แบบ Pro 1 อยู่ในหมวด TG Pro 1 — อ่านเรื่องราวเที่ยวบิน ทำงานคั่น 2 นาที แล้วตอบคำถามปรนัยเรื่องตัวเลขและรายละเอียดที่อ่าน',
        icon: (
          <Svg>
            <rect x={-8} y={-10} width={16} height={20} rx={2} />
            <path d="M -5 -5 h 10 M -5 -1 h 10 M -5 3 h 6" opacity={0.6} />
          </Svg>
        ),
      },
    ],
  },
];

// A test may be listed in two categories (the cube assembly is both a Pro 1
// part and a mock-file format); it counts once, under its first category.
/** The interview category: shown on its own on the home page, apart from the aptitude tests. */
export const INTERVIEW_CATEGORY_ID = 'interview';

export const ALL_TESTS: (TestDef & { category: CategoryDef })[] = CATEGORIES.flatMap((c) =>
  c.tests.map((t) => ({ ...t, category: c })),
).filter((t, i, all) => all.findIndex((u) => u.id === t.id) === i);

export const TEST_IDS: TestId[] = ALL_TESTS.map((t) => t.id);

export function isMode(v: unknown): v is Mode {
  return typeof v === 'string' && ((PAGE_IDS as readonly string[]).includes(v) || (TEST_IDS as string[]).includes(v));
}

export function isTestId(v: unknown): v is TestId {
  return typeof v === 'string' && (TEST_IDS as string[]).includes(v);
}
