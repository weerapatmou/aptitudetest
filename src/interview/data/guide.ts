import type { Mode } from '@/demo/home/catalog';
import type { CompetencyId, Stage } from '../types';
import { QUESTIONS } from './questions';
import type { ResearchSourceId } from './sources';

// Content of the Interview Guide ("เขาวัดอะไร"), arranged as the journey a
// candidate goes through: the big picture, three principles, one chapter per
// round, a toolkit for any round, then reference. Every claim keeps its source
// chip; candidate accounts are labelled as such. SIAP publishes no rubric.

export const SHORT: Record<ResearchSourceId, string> = {
  tg2017: 'TG 2017',
  tg2026: 'TG 2026',
  siapSe: 'siap.se',
  siapNo: 'siap.no',
  easa: 'EASA',
  iata: 'IATA',
  faa: 'FAA',
  gordon: 'Gordon',
  lager2024: 'Lager 2024',
  lager2026: 'Lager 2026',
  eaap: 'EAAP',
  dlr: 'DLR',
  gap: 'GAP',
  wingestad: 'Wingestad',
  neo: 'NEO-PI-R',
  bloggang2011: 'บล็อก 2011',
  bloggang2007: 'บล็อก 2007',
  pantip: 'Pantip',
  friends: 'ผู้สอบผ่าน 2 คน',
  form: 'ฟอร์มจริง',
  sheet: 'ชีทผู้สอบ',
  tutorferry: 'Tutor Ferry',
  lemon8: 'Lemon8',
  pilotest: 'Pilotest',
};

type Point = { text: string; src: ResearchSourceId[] };

/** What the psychologist has in hand before the Pro 3 interview. */
export const INPUTS: { label: string; note: string }[] = [
  { label: 'ผล Pro 1', note: 'แบบทดสอบความถนัด' },
  { label: 'แบบทดสอบบุคลิกภาพ', note: 'คำตอบของคุณเอง' },
  { label: 'พฤติกรรมในกลุ่ม', note: 'นักจิตสังเกตใน Pro 2' },
  { label: 'ฟอร์มประวัติ', note: 'เขียนหลัง Pro 2' },
];

/** The three things to remember, each carrying the original summary points. */
export const PRINCIPLES: { id: string; title: string; line: string; points: Point[] }[] = [
  {
    id: 'honest',
    title: 'จริง และสอดคล้องกันทุกขั้น',
    line: 'นักจิตเห็นทุกอย่างก่อนคุยกับคุณ สิ่งที่เขาหาคือภาพเดียวกันจากทุกแหล่ง',
    points: [
      { text: 'ตอบตามจริง SIAP บอกเองว่าการ “faking good” หรือตอบตามภาพนักบินในอุดมคติ “ไม่ใช่การเริ่มต้นที่ดี” โปรไฟล์ที่ดีเกินจริงคือสัญญาณเตือน', src: ['siapNo'] },
      { text: 'นักจิตอ่านผลทุกขั้นก่อนหน้า (Pro 1, Pro 2, ฟอร์ม, บุคลิกภาพ) ก่อนคุยกับคุณ สัมภาษณ์คือการหา “ชิ้นส่วนที่ขาด” และดูว่าทุกอย่างสอดคล้องกันไหม', src: ['tg2017', 'siapNo'] },
      { text: 'เขามองทั้งตัวคน: คุณผ่านประสบการณ์ในอดีตมาอย่างไร เรียนรู้อะไร และรูปแบบเดิมจะซ้ำในการฝึกบินไหม', src: ['gordon'] },
    ],
  },
  {
    id: 'stories',
    title: 'เล่าเรื่องจริงที่เฉพาะเจาะจง',
    line: 'สถานการณ์ → คุณทำอะไร → ผล → เรียนรู้อะไร → ใช้กับงานนักบินอย่างไร',
    points: [
      { text: 'เรื่องที่เล่าต้องเป็นเรื่องจริงที่เฉพาะเจาะจง ตามลำดับข้างบน ไม่ใช่คำตอบกว้าง ๆ ที่ใครก็พูดได้', src: ['iata', 'easa'] },
      { text: 'จุดอ่อนและความล้มเหลวต้องจริง ยอมรับส่วนของตัวเอง ไม่โทษคนอื่น และมีสิ่งที่ทำต่อหลังจากนั้น', src: ['siapNo', 'gordon'] },
    ],
  },
  {
    id: 'team-safety',
    title: 'ทีมและความปลอดภัยมาก่อน นิ่งเมื่อถูกกดดัน',
    line: 'ร่วมมือมากกว่าแย่งนำ ทำตามกฎก่อน และคิดได้ชัดแม้ถูกจี้',
    points: [
      { text: 'ในกิจกรรมกลุ่ม การร่วมมือสำคัญกว่าการนำ งานวิจัย DLR พบว่ามิติ cooperation เป็นตัวเดียวที่ทำนายผลการฝึกได้', src: ['dlr', 'tg2017'] },
      { text: 'โจทย์ความปลอดภัย: ตอบตาม SOP/กฎก่อนเสมอ แล้วสื่อสารเป็นขั้น (PACE) ไม่เงียบ ไม่ทำเกินหน้าที่', src: ['faa', 'iata'] },
      { text: 'รอบกัปตันมีทั้งคำถามจิตใจ บุคลิก และโจทย์คิดเลข/ความจำแบบปากเปล่า บางคนเจอการกดดันโดยตั้งใจ ให้นิ่ง สุภาพ และขอ recheck ได้', src: ['bloggang2011', 'pantip', 'sheet'] },
    ],
  },
];

// ── chapters, one per round ──────────────────────────────────────────────────

export type Quote = { text: string; src: ResearchSourceId[] };

export type StageChapterData = {
  id: Stage;
  step: number;
  title: string;
  short: string;
  what: Point;
  /** What is assessed, in SIAP's or the candidates' words. */
  assess: Quote[];
  dos: string[];
  donts: string[];
  doSrc: ResearchSourceId[];
  primary: { label: string; mode: Mode };
  secondary: { label: string; mode: Mode }[];
};

export const REFLECTION_EXAMPLE = '“I lost the tracking when the audio questions came, then I prioritised the stick again.”';

export const CHAPTERS: StageChapterData[] = [
  {
    id: 'pro2',
    step: 1,
    title: 'Pro 2 · กิจกรรมกลุ่ม',
    short: 'กิจกรรมกลุ่ม',
    what: {
      text: 'กลุ่ม 4–6 คนแก้โจทย์ร่วมกันเป็นภาษาอังกฤษ นักจิตสังเกต แล้วถามสั้น ๆ หลังจบ (ใครช่วยมากที่สุด คุณมีบทบาทอะไร ทำใหม่จะทำอะไรต่าง) จากนั้นเขียนฟอร์มประวัติ',
      src: ['tg2017', 'bloggang2011', 'form', 'friends'],
    },
    assess: [
      { text: 'SIAP ประเมิน Cooperation/Teamwork, Initiative, Leadership, Drive/Motivation, Goal orientation, Attentiveness, Decision making และ Communication', src: ['tg2017', 'siapSe'] },
      { text: 'ผู้สอบผ่านปี 2011: “คำตอบสุดท้ายถูกหรือผิดไม่สำคัญเท่าวิธีที่กลุ่มไปถึง”', src: ['bloggang2011'] },
    ],
    dos: [], // GROUP_DOS, filled in by the page
    donts: [], // GROUP_DONTS
    doSrc: ['dlr', 'tg2017', 'bloggang2011', 'pantip', 'sheet'],
    primary: { label: 'เขียนฟอร์ม Pro 2', mode: 'interview-form' },
    secondary: [{ label: 'ดูคำถามในคลัง', mode: 'interview' }],
  },
  {
    id: 'pro3',
    step: 2,
    title: 'Pro 3 · สัมภาษณ์นักจิตวิทยา',
    short: 'นักจิต SIAP',
    what: {
      text: 'ทำ multitask / joystick แล้วถามความรู้สึก จากนั้นสัมภาษณ์กึ่งโครงสร้างเป็นภาษาอังกฤษกับนักจิต SIAP ซักทุกข้อในฟอร์ม ผู้สอบผ่าน 2 คนเล่าว่าบรรยากาศเป็นกันเองแต่ถามลึก',
      src: ['tg2017', 'friends', 'siapNo'],
    },
    assess: [
      { text: 'นักจิต “has collected all biographical information and results from all the previous steps” ก่อนเริ่ม', src: ['tg2017'] },
      { text: '“Be honest… Faking good or answering according to some image of an ideal pilot is not a promising start.” ผู้สมัครเป็นคนเติม “the missing pieces and the glue”', src: ['siapNo'] },
      { text: 'หัวข้อ: ประวัติชีวิตและการตัดสินใจสำคัญ แรงจูงใจ พฤติกรรมเมื่อเครียด การทำงานเป็นทีม ค่านิยม ภาวะผู้นำ ความสนใจนอกงาน แอลกอฮอล์ ยาเสพติด และประวัติอาชญากรรม', src: ['siapNo'] },
    ],
    dos: [
      'ตอบตามจริง แม้คำตอบจะไม่ใช่ภาพนักบินในอุดมคติ',
      'ประเมินตัวเองให้ตรงกับผลจริง: บอกตรง ๆ ว่าส่วนไหนทำได้ ส่วนไหนพลาด',
      'บอกกลยุทธ์ที่ใช้ เช่น ใช้ joystick เป็นงานหลัก ฟังคำถามเสียงเป็นงานรอง และสิ่งที่จะทำต่างถ้าได้ทำอีก',
      'ให้เรื่องที่เล่าตรงกับฟอร์ม แบบทดสอบบุคลิกภาพ และสิ่งที่ทำในกลุ่ม',
    ],
    donts: [
      'ตอบตามภาพนักบินในอุดมคติ (faking good)',
      '“ทำได้ดีมาก” ทั้งที่พลาดเยอะ หรือ “แย่มาก” จนดูขาดความมั่นใจ',
      'โทษอุปกรณ์ เสียง หรือคำอธิบาย',
      'เขียนฟอร์มอย่างหนึ่งแต่ทำอีกอย่าง เช่น เขียนว่า introvert แต่พูดมากที่สุดในกลุ่ม',
    ],
    doSrc: ['siapNo', 'friends', 'tg2017', 'gordon'],
    primary: { label: 'จำลองสัมภาษณ์', mode: 'interview-mock' },
    secondary: [{ label: 'ฝึกถูกซักจากฟอร์มของคุณ', mode: 'interview-form' }],
  },
  {
    id: 'captain',
    step: 3,
    title: 'รอบกัปตัน',
    short: 'กัปตัน',
    what: {
      text: 'กัปตันการบินไทย 2–3 คน ภาษาไทยปนอังกฤษ ถามประวัติ แรงจูงใจ และสถานการณ์ มีโจทย์คิดเลข/ความจำปากเปล่า บรรยายภาพเป็นภาษาอังกฤษ และบางครั้งกดดันโดยตั้งใจ',
      src: ['bloggang2011', 'pantip', 'sheet', 'tutorferry'],
    },
    assess: [{ text: 'ทั้งหมดในบทนี้มาจากผู้สอบเล่า ไม่มีเอกสารทางการ เขาดูว่าคุณยังคิดได้ชัดเมื่อถูกกดดัน', src: ['bloggang2011', 'pantip', 'sheet'] }],
    dos: [
      'หายใจ ตอบสุภาพ ยอมรับส่วนที่จริง และไม่เถียง',
      'บอกสิ่งที่กำลังทำเพื่อพัฒนา เมื่อถูกวิจารณ์',
      'ตอบผิดแล้วขอโจทย์ใหม่เพื่อ recheck ได้ในบางรอบ',
      'ฝึกคิดเลข ทวนตัวเลข และหันทิศในหัวให้คล่องก่อนวันจริง',
    ],
    donts: ['เถียง ป้องกันตัว หรือประชด', 'เสียความมั่นใจจนตอบข้อต่อไปไม่ได้', 'ยอมรับทุกอย่างจนดูไม่มีจุดยืน', 'เอาคำวิจารณ์ไปเป็นเรื่องส่วนตัว'],
    doSrc: ['bloggang2007', 'pantip', 'sheet'],
    primary: { label: 'Drill กัปตัน', mode: 'captain-drill' },
    secondary: [{ label: 'Dot walking', mode: 'dot-walking' }],
  },
];

/** Question types reported for the captain round. */
export const CAPTAIN_ITEMS: Point[] = [
  { text: 'คำถามสังเกต: ตึกนี้มีกี่ชั้น ลิฟต์กี่ตัว ห้องรอเบอร์อะไร เนกไทกัปตันสีอะไร', src: ['bloggang2011', 'sheet'] },
  { text: 'โจทย์ปากเปล่า: คูณเลข 2 หลัก, ลบเวลา, บวกลบเวลาต่อกันเป็นทอด, สะกดคำ/ชื่อถอยหลัง, ทวนตัวเลขถอยหลัง, ทวนคำ', src: ['sheet', 'pantip', 'tutorferry'] },
  { text: 'ตารางความจำ 4×4 หรือ 5×5 ดูแล้วถูกถามเรื่องอื่นก่อนให้ตอบ', src: ['sheet'] },
  { text: 'หันหน้าทิศไหน: เริ่มหันทิศเหนือ หันขวา 2 ครั้ง ซ้าย 3 ครั้ง กลับหลังหัน…', src: ['sheet'] },
  { text: 'บรรยายภาพเป็นภาษาอังกฤษ', src: ['sheet', 'lemon8'] },
  { text: 'การกดดัน: “คุณทำเครื่องบินตกแล้ว”, “เด็กเส้นหรือเปล่า”, วิจารณ์ภาษาหรือการแต่งตัว', src: ['bloggang2007', 'pantip', 'sheet'] },
];

// ── toolkit ──────────────────────────────────────────────────────────────────

export const PATTERNS: { type: string; short: string; pass: string[]; fail: string[] }[] = [
  {
    type: 'ทำไมอยากเป็นนักบิน / ทำไมการบินไทย',
    short: 'ทำไมนักบิน',
    pass: ['เหตุการณ์จริงที่เป็นจุดเริ่ม + สิ่งที่ทำไปแล้วเพื่อเตรียมตัว', 'รู้ข้อเสียของอาชีพและบอกได้ว่ารับมืออย่างไร', 'เหตุผลเลือก TG ที่เฉพาะ เช่น เส้นทาง ฝูงบิน การฝึก ไม่ใช่แค่ “สายการบินแห่งชาติ”'],
    fail: ['เงิน สวัสดิการ ความเท่', '“ชอบมาตั้งแต่เด็ก” โดยไม่มีอะไรต่อ', 'ท่องมาและยาวเกิน'],
  },
  {
    type: 'จุดอ่อน / ความล้มเหลว',
    short: 'จุดอ่อน',
    pass: ['จุดอ่อนจริงที่มีผลจริง แต่ไม่ใช่สิ่งที่ขัดกับงานนักบินโดยไม่มีวิธีแก้', 'ยอมรับส่วนของตัวเองตรง ๆ', 'บอกสิ่งที่เปลี่ยนไปแล้ว พร้อมตัวอย่างหลังจากนั้น'],
    fail: ['“เป็นคน perfectionist” แบบจุดแข็งปลอมตัว', 'โทษอาจารย์ หัวหน้า เพื่อน หรือโชค', '“ไม่เคยล้มเหลว”'],
  },
  {
    type: 'ความขัดแย้ง / คนที่ไม่ชอบ / คนที่ค้านคุณ',
    short: 'ความขัดแย้ง',
    pass: ['แยกพฤติกรรมออกจากตัวคน และพูดถึงเขาอย่างให้เกียรติ', 'เข้าใจมุมของอีกฝ่าย', 'ลงมือแก้: คุยตรง ฟัง หาข้อตกลง และผลที่เกิด'],
    fail: ['ด่าหรือดูถูกคนอื่น', 'หนีปัญหาหรือรอให้คนอื่นแก้', '“ไม่เคยขัดแย้งกับใคร”'],
  },
  {
    type: 'ความเครียด / ความกดดัน',
    short: 'ความเครียด',
    pass: ['ยอมรับว่าเครียดได้ พร้อมสัญญาณที่รู้ตัว', 'วิธีรับมือที่ใช้ได้จริงทั้งระยะสั้นและยาว', 'ตัวอย่างที่ยังทำงานได้ดีภายใต้ความกดดัน'],
    fail: ['“ไม่เคยเครียด”', 'วิธีรับมือที่เสี่ยง เช่น ดื่ม', 'อารมณ์ขึ้นเมื่อถูกถามจี้'],
  },
  {
    type: 'โจทย์สถานการณ์ (กัปตันเมา, ครอบครัวป่วยก่อนบิน, คำสั่งผิดกฎ)',
    short: 'โจทย์สถานการณ์',
    pass: ['ความปลอดภัยและกฎมาก่อน', 'สื่อสารเป็นขั้น: ถาม → เตือน → ท้วง → หยุด (PACE)', 'รายงานตามช่องทาง และประกาศตัวว่าไม่พร้อมบินเมื่อไม่ fit'],
    fail: ['เงียบเพราะเกรงใจ', 'ทำเกินหน้าที่หรือฮีโร่', 'ยอมละเมิดกฎเพื่อตรงเวลา'],
  },
  {
    type: 'คำถามกดดัน / ดูถูก (“ภาษาอังกฤษคุณแย่”, “เด็กเส้นหรือเปล่า”)',
    short: 'ถูกกดดัน',
    pass: ['นิ่ง สุภาพ ยอมรับส่วนที่จริง', 'บอกสิ่งที่กำลังทำเพื่อพัฒนา', 'ไม่เอาเรื่องส่วนตัว'],
    fail: ['เถียง ป้องกันตัว ประชด', 'เสียความมั่นใจจนตอบข้อต่อไปไม่ได้', 'ยอมรับทุกอย่างจนดูไม่มีจุดยืน'],
  },
];

export const PACE: { step: string; thai: string; line: string }[] = [
  { step: 'Probe', thai: 'ถามให้เข้าใจ', line: '“Captain, could you confirm our altitude clearance?”' },
  { step: 'Alert', thai: 'บอกสิ่งที่เห็น', line: '“I think we are 500 feet above our cleared altitude.”' },
  { step: 'Challenge', thai: 'ท้วงตรง ๆ', line: '“Captain, we must descend now.”' },
  { step: 'Emergency', thai: 'ลงมือ/ยกระดับ', line: 'ทำตาม SOP เมื่อความปลอดภัยอยู่ในอันตราย' },
];

// ── reference ────────────────────────────────────────────────────────────────

const STAGE_ORDER: Stage[] = ['pro2', 'pro3', 'captain'];

/** Rounds whose questions in the bank measure each dimension (derived, not claimed). */
export const STAGES_BY_COMPETENCY: Record<CompetencyId, Stage[]> = (() => {
  const out = {} as Record<CompetencyId, Set<Stage>>;
  for (const q of QUESTIONS) for (const m of q.measures) (out[m] ??= new Set()).add(q.stage);
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, STAGE_ORDER.filter((s) => v.has(s))])) as Record<CompetencyId, Stage[]>;
})();

/** The dimensions measured most often by each round's questions in the bank. */
export function topCompetencies(stage: Stage, n = 4): CompetencyId[] {
  const count = new Map<CompetencyId, number>();
  for (const q of QUESTIONS) if (q.stage === stage) for (const m of q.measures) count.set(m, (count.get(m) ?? 0) + 1);
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([id]) => id);
}

export const STAGE_SHORT: Record<Stage, string> = { pro2: 'Pro 2', pro3: 'Pro 3', captain: 'กัปตัน' };
