// Ability domains for the progress page: what pilot selection measures, and
// which practice tests train each one. Pure data.
//
// The grouping follows the SIAP battery (Lager et al. 2024, Frontiers in
// Psychology): perceptual speed, memory retention, spatial (2D→3D folding),
// logical/abstract matrices, multitasking and joystick (manual spatial).
// The TG recruitment guide adds instrument reading and numerical tests, and
// the captain's interview round adds spoken drills. Spatial is split into 2D
// and 3D because the practice tests differ a lot between the two.
//
// SIAP reports standardised scores against other candidates and publishes no
// pass mark, so nothing here is an official threshold.

import type { TestId } from '@/demo/home/catalog';

export type DomainId =
  | 'spatial-2d'
  | 'spatial-3d'
  | 'perceptual'
  | 'reasoning'
  | 'numerical'
  | 'memory'
  | 'instruments'
  | 'multitask'
  | 'captain';

export type DomainDef = {
  id: DomainId;
  thai: string;
  label: string;
  /** Which part of the battery this comes from. */
  basis: string;
  /** What it measures, in one sentence. */
  measures: string;
  /** Why a pilot needs it. */
  why: string;
  /** How to train it. */
  tips: string[];
};

export const DOMAINS: DomainDef[] = [
  {
    id: 'spatial-3d',
    thai: 'มิติสัมพันธ์ 3 มิติ',
    label: '3D Spatial',
    basis: 'SIAP Spatial ability · Pro 1 Box Folding / 3D Spatial',
    measures: 'พับ หมุน และประกอบวัตถุ 3 มิติในใจ',
    why: 'นักบินต้องสร้างภาพเครื่องบินและพื้นที่รอบตัวในหัวจากข้อมูลบนจอ เช่น รู้ว่ากำลังเลี้ยวไปทางไหนเมื่อเทียบกับรันเวย์',
    tips: [
      'เริ่มจากโหมดฝึกที่เฉลยทันที จับหลักให้ได้ก่อน เช่น หน้าที่อยู่ตรงข้ามกันบนรูปคลี่ไม่มีทางติดกัน',
      'พอแม่นแล้วค่อยสลับเป็นโหมดสอบจับเวลา Box Folding ในข้อสอบจริงมีเวลาราว 15 วินาทีต่อข้อ',
      'ตัดตัวเลือกที่ผิดชัดก่อน แล้วค่อยหมุนในใจเฉพาะตัวที่เหลือ',
    ],
  },
  {
    id: 'spatial-2d',
    thai: 'มิติสัมพันธ์ 2 มิติ',
    label: '2D Spatial',
    basis: 'แบบฝึกพื้นฐานด้านมิติสัมพันธ์',
    measures: 'หมุนภาพบนระนาบ จับคู่ชิ้นส่วน และหารูปที่ซ่อนอยู่',
    why: 'เป็นพื้นฐานของการหมุนภาพในใจ ช่วยให้ทำพาร์ท 3 มิติได้เร็วขึ้น และใช้อ่านแผนที่หรือแผนภาพเครื่องวัด',
    tips: [
      'มองหาจุดสังเกต 1 จุด (มุม รอยบาก) แล้วตามจุดนั้น แทนการหมุนทั้งรูป',
      'ระวังภาพกระจก ซึ่งเป็นตัวหลอกที่พบบ่อยที่สุด',
    ],
  },
  {
    id: 'perceptual',
    thai: 'ความเร็วการรับรู้',
    label: 'Perceptual Speed',
    basis: 'SIAP Perceptual speed · Pro 1 Shape Scanning / Deviation',
    measures: 'สแกนและเทียบรายละเอียดให้เร็วและแม่นภายใต้เวลาจำกัด',
    why: 'ใช้ตอนกวาดตาดูเครื่องวัด (instrument scan) และตรวจ checklist ให้เร็วโดยไม่พลาดตัวเลขที่ผิด',
    tips: [
      'เป็นด้านที่ขึ้นกับความเร็วมากที่สุด ข้อสอบจริงคนส่วนใหญ่ทำไม่ทัน เป้าหมายคือทำได้มากขึ้นโดยความแม่นไม่ตก',
      'ฝึกสั้น ๆ แต่บ่อย ทักษะด้านนี้จะช้าลงถ้าเว้นไปนาน',
      'ห้ามข้ามข้อ ฝึกตามลำดับเหมือนข้อสอบจริง',
    ],
  },
  {
    id: 'reasoning',
    thai: 'เหตุผลเชิงนามธรรม',
    label: 'Abstract Reasoning',
    basis: 'SIAP Logical ability (matrices) · Pro 1 Series Picture',
    measures: 'หากฎที่ซ่อนอยู่ในลำดับหรือตารางภาพ',
    why: 'สะท้อนความสามารถในการแก้ปัญหาใหม่ที่ไม่เคยเจอ ซึ่งเป็นตัวทำนายความสำเร็จในการฝึกบินที่ดีตัวหนึ่ง',
    tips: [
      'ไล่ทีละคุณสมบัติ: จำนวน ตำแหน่ง การหมุน สี ขนาด',
      'กฎส่วนใหญ่เป็นแบบเพิ่มทีละขั้นหรือสลับกัน ลองเดาคำตอบก่อนดูตัวเลือก',
    ],
  },
  {
    id: 'numerical',
    thai: 'ตัวเลขและการประมาณ',
    label: 'Numerical',
    basis: 'คู่มือ TG · Pro 1 Number Series / Approximation',
    measures: 'หากฎของอนุกรม และคิดเลขประมาณในใจได้เร็ว',
    why: 'นักบินคำนวณน้ำมัน เวลา ระยะทาง และอัตราร่อนในใจอยู่ตลอด',
    tips: [
      'ท่องสูตรคูณ กำลังสอง และเศษส่วนที่ใช้บ่อยให้คล่อง',
      'ประมาณค่า: ปัดเลขให้กลมก่อนแล้วค่อยเลือกตัวเลือกที่ใกล้สุด ไม่ต้องคิดละเอียด',
    ],
  },
  {
    id: 'memory',
    thai: 'ความจำ',
    label: 'Memory',
    basis: 'SIAP Memory retention · Pro 1 Memory Passage',
    measures: 'จำข้อมูลเที่ยวบินได้แม้ถูกขัดจังหวะ และจำได้ชั่วคราวระหว่างทำงานอื่น (working memory)',
    why: 'ต้องจำคำสั่งจากหอบังคับการบิน ความถี่วิทยุ และค่าต่าง ๆ ขณะทำงานอื่นไปด้วย',
    tips: [
      'ตอนอ่านให้จดในหัวเป็นหมวด: ใคร เที่ยวบิน เวลา ตัวเลข สภาพอากาศ',
      'ตัวเลขคือจุดที่ถูกถามบ่อยที่สุด ทวนตัวเลขซ้ำในใจ 1 รอบก่อนอ่านต่อ',
    ],
  },
  {
    id: 'instruments',
    thai: 'อ่านเครื่องวัด / ทิศทาง',
    label: 'Instruments',
    basis: 'คู่มือ TG · Instrument comprehension',
    measures: 'แปลขอบฟ้าเทียมและเข็มทิศเป็นท่าทางของเครื่องบิน',
    why: 'เป็นพื้นฐานของการบินด้วยเครื่องวัด (instrument flying) เมื่อมองไม่เห็นพื้นหรือขอบฟ้า',
    tips: [
      'อ่านทีละค่า: ก้มหรือเงย → เอียงซ้ายหรือขวา → หัวหันทิศไหน',
      'ขอบฟ้าเทียมเอียงสวนทางกับเครื่องบินเสมอ',
    ],
  },
  {
    id: 'multitask',
    thai: 'ทำหลายอย่าง & ประสานมือ',
    label: 'Multitask & Psychomotor',
    basis: 'SIAP Multitasking + Joystick (manual spatial)',
    measures: 'แบ่งความสนใจหลายงานพร้อมกัน และบังคับด้วยมือให้แม่นขณะถูกถาม',
    why: 'ในห้องนักบินต้องบังคับเครื่อง ฟังวิทยุ และเฝ้าระบบพร้อมกันตลอดเวลา',
    tips: [
      'วางลำดับความสำคัญ: งานที่ต้องทำต่อเนื่อง (บังคับ ติดตาม) ห้ามปล่อย งานที่ตอบได้ทีหลังให้รอจังหวะ',
      'ฝึกเป็นรอบเต็ม เพราะความล้าและจังหวะเป็นส่วนหนึ่งของสิ่งที่ถูกวัด',
    ],
  },
  {
    id: 'captain',
    thai: 'โจทย์ปากเปล่ารอบกัปตัน',
    label: 'Captain Round',
    basis: 'สัมภาษณ์ Captain · Pro 2 / Pro 3',
    measures: 'คิดเลข จำ และพูดตอบทันทีต่อหน้าผู้สัมภาษณ์',
    why: 'กัปตันใช้ดูว่าคิดและสื่อสารได้ชัดภายใต้แรงกดดันไหม ซึ่งเป็นสิ่งที่ต้องทำในห้องนักบินจริง',
    tips: [
      'พูดคำตอบออกเสียงทุกครั้งที่ฝึก ไม่ใช่แค่คิดในใจ',
      'ถ้าพลาดให้แก้ทันทีอย่างสงบ ผู้สัมภาษณ์ดูวิธีรับมือมากกว่าความถูกต้อง 100%',
    ],
  },
];

/** Which domain each test trains. `null` = not an ability test (the full simulation). */
export const TEST_DOMAIN: Record<TestId, DomainId | null> = {
  'pro1-sim': null,
  // 3D spatial
  'pro1-box-folding': 'spatial-3d',
  'mock-cube-assembly': 'spatial-3d',
  'mock-solid-nets': 'spatial-3d',
  'block-touching': 'spatial-3d',
  'cube-counting': 'spatial-3d',
  'rotated-block': 'spatial-3d',
  'flip-box': 'spatial-3d',
  'cube-paint-assembly': 'spatial-3d',
  'net-folding': 'spatial-3d',
  'pro1-cube-3d': 'spatial-3d',
  'aircraft-rotation': 'spatial-2d',
  // 2D spatial
  rotation: 'spatial-2d',
  matching: 'spatial-2d',
  'polygon-assembly': 'spatial-2d',
  'two-d-puzzle': 'spatial-2d',
  'finding-rotated-shapes': 'spatial-2d',
  'hidden-figures': 'spatial-2d',
  'mock-jigsaw': 'spatial-2d',
  'jigsaw-puzzle': 'spatial-2d',
  // Perceptual speed
  'pro1-shape-field': 'perceptual',
  'pro1-deviation': 'perceptual',
  'mock-similarity': 'perceptual',
  'scan-matching': 'perceptual',
  'perceptual-speed': 'perceptual',
  'pro1-shape-scanning': 'perceptual',
  'med1-symbol-finding': 'perceptual',
  'med1-d2': 'perceptual',
  'deviation-scanning': 'perceptual',
  // Abstract reasoning
  'pro1-series-picture': 'reasoning',
  'abstract-matrices': 'reasoning',
  // Numerical
  'pro1-number-series': 'numerical',
  'pro1-approximation': 'numerical',
  'number-series': 'numerical',
  'approximate-calculation': 'numerical',
  'med1-symbol-addition': 'numerical',
  'math-problem': 'numerical',
  // Memory
  'pro1-memory-passage': 'memory',
  'flight-memory': 'memory',
  'read-back': 'memory',
  udlr: 'memory',
  'grid-memory': 'memory',
  'passage-recall': 'memory',
  'series-picture-mix': 'reasoning',
  'cube-assembly-2part': 'spatial-3d',
  'folding-box-net': 'spatial-3d',
  // Instruments
  'instrument-reading': 'instruments',
  // Multitask & psychomotor
  'siap-multitask': 'multitask',
  'dot-walking': 'multitask',
  'target-tracking': 'multitask',
  'joystick-pro3': 'multitask',
  'multitask-pro3': 'multitask',
  // Captain
  'captain-drill': 'captain',
};

/** Tests kept as "· ชุดเดิม": a newer format replaced them. */
const ARCHIVE = new Set<TestId>([
  'pro1-shape-scanning',
  'pro1-cube-3d',
  'jigsaw-puzzle',
  'net-folding',
  'number-series',
  'approximate-calculation',
  'perceptual-speed',
  'flight-memory',
]);

/** Tests in the real exam's format (Pro 1 parts and past mock-file formats). */
const EXAM_FORMAT = new Set<TestId>([
  'pro1-series-picture',
  'pro1-box-folding',
  'pro1-shape-field',
  'pro1-memory-passage',
  'pro1-approximation',
  'pro1-deviation',
  'mock-cube-assembly',
  'pro1-number-series',
  'mock-solid-nets',
  'mock-jigsaw',
  'mock-similarity',
]);

export const isArchived = (id: TestId) => ARCHIVE.has(id);
export const isExamFormat = (id: TestId) => EXAM_FORMAT.has(id);

/**
 * Weight of a test inside its domain. Tests closest to the real exam count
 * most: in pilot-selection research, work-sample-like tests predict training
 * outcomes best.
 */
export function testWeight(id: TestId): number {
  if (ARCHIVE.has(id)) return 0.5;
  if (EXAM_FORMAT.has(id)) return 2;
  return 1;
}

export function domainOf(id: TestId): DomainId | null {
  return TEST_DOMAIN[id];
}

export function domainDef(id: DomainId): DomainDef {
  const d = DOMAINS.find((x) => x.id === id);
  if (!d) throw new Error(`unknown domain ${id}`);
  return d;
}

export function testsIn(domain: DomainId): TestId[] {
  return (Object.keys(TEST_DOMAIN) as TestId[]).filter((t) => TEST_DOMAIN[t] === domain);
}
