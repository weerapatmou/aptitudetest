import type { Competency, CompetencyId } from '../types';

// What a SIAP psychologist most likely scores. SIAP publishes no rubric; these
// dimensions are inferred from SIAP's own descriptions (TG 2017, siap.no,
// Gordon), EASA AMC1 CAT.GEN.MPA.175, the ICAO/IATA observable behaviours and
// selection research. The guide page says so.

export const COMPETENCIES: Competency[] = [
  {
    id: 'motivation',
    name: 'แรงจูงใจและความเข้าใจอาชีพ',
    en: 'Motivation & realism',
    looksFor: 'เหตุผลที่อยากเป็นนักบินเป็นของตัวเองจริงไหม มีมานานแค่ไหน ทำอะไรไปแล้วบ้าง และเข้าใจชีวิตจริงของการฝึกและงานนักบินแค่ไหน',
    positive: [
      'เหตุผลเฉพาะตัว มีเหตุการณ์จริงเป็นจุดเริ่ม และพูดตรงกันทุกครั้ง',
      'มีการกระทำรองรับ เช่น หาข้อมูล คุยกับนักบิน เตรียมตัวสอบ',
      'รู้ทั้งข้อดีและข้อเสียของอาชีพ (ตารางไม่แน่นอน ห่างบ้าน ต้องสอบตลอดอาชีพ)',
    ],
    redFlags: [
      'เหตุผลหลักคือเงิน สวัสดิการ หรือภาพลักษณ์',
      'คำตอบกว้าง ๆ ท่องมา หรือ "ครอบครัวอยากให้เป็น"',
      'ไม่รู้เลยว่าการฝึกและงานจริงหนักแค่ไหน',
    ],
    anchor: 'IATA: motivation · siap.no: "genuine pilot motivation" · TG 2017: "analyzes his reasons for wanting to become a pilot"',
    sources: ['tg2017', 'siapNo', 'eaap'],
  },
  {
    id: 'insight',
    name: 'การรู้จักตัวเองและวิจารณ์ตัวเองได้',
    en: 'Self-insight & self-criticism',
    looksFor: 'มองจุดแข็งจุดอ่อนตัวเองตรงกับความจริงไหม (ตรงกับผลสอบและพฤติกรรมในกลุ่ม) และเรียนรู้จากความผิดพลาดได้จริงไหม',
    positive: [
      'บอกจุดอ่อนจริงได้ พร้อมตัวอย่างและสิ่งที่กำลังทำเพื่อแก้',
      'ยอมรับส่วนที่ตัวเองผิด โดยไม่โทษตัวเองจนเกินเหตุ',
      'ประเมินผลสอบของตัวเองได้ใกล้เคียงความจริง',
    ],
    redFlags: [
      'จุดอ่อนปลอม เช่น "ผมทำงานหนักเกินไป" "เพอร์เฟกต์เกินไป"',
      'โทษคนอื่นหรือโชค ไม่มีบทเรียน',
      'อธิบายพาร์ทที่ทำได้ไม่ดีไม่ได้ หรือบอกว่าทำได้ดีหมด',
    ],
    anchor: 'IATA: attitudes towards self (self-criticism) · DLR: Self-reflection',
    sources: ['eaap', 'dlr', 'gordon'],
  },
  {
    id: 'stress',
    name: 'ความมั่นคงทางอารมณ์และการรับมือความเครียด',
    en: 'Emotional stability & stress coping',
    looksFor: 'รู้ตัวไหมว่าอะไรทำให้เครียด รับมือด้วยวิธีที่ได้ผลไหม และสงบได้ในห้องสัมภาษณ์เมื่อถูกกดดัน',
    positive: [
      'ยอมรับว่าเครียดเป็นเรื่องปกติ แล้วเล่าวิธีจัดการที่เป็นรูปธรรม (วางแผน แบ่งงาน ขอความช่วยเหลือ พักผ่อน)',
      'สงบเมื่อถูกยั่ว ไม่เถียง และไม่ถอย',
      'เล่าช่วงชีวิตที่ยากได้ โดยเห็นว่าผ่านมาได้อย่างไร',
    ],
    redFlags: [
      'บอกว่าไม่เคยเครียด (ดูปกป้องตัวเอง)',
      'เล่าว่าเครียดแล้วหนีปัญหา หรือรับมือไม่ได้',
      'หงุดหงิด ตัดบท หรือเสียงสั่นเมื่อถูกท้าทาย',
    ],
    anchor: 'IATA: stress-coping · SIAP: stress tolerance · ICAO WLM "exercises self-control", PSD "demonstrates resilience"',
    sources: ['tg2017', 'iata', 'neo'],
  },
  {
    id: 'conflict',
    name: 'การจัดการความขัดแย้งและความเข้าใจผู้อื่น',
    en: 'Conflict handling & empathy',
    looksFor: 'พูดถึงคนที่เห็นต่างหรือขัดแย้งด้วยอย่างไร มองจากมุมของเขาได้ไหม และแก้ปัญหาแบบสร้างสรรค์ได้ไหม',
    positive: [
      'แยกคนออกจากปัญหา พูดถึงอีกฝ่ายอย่างให้เกียรติ',
      'ฟังเหตุผลก่อน หาจุดร่วม แล้วจบที่ทางออกจริง',
      'เห็นต่างแต่ยังร่วมงานกันได้',
    ],
    redFlags: [
      'ดูถูกหรือโทษอีกฝ่าย เป็นเหยื่อตลอด',
      'ขัดแย้งแบบเดิมซ้ำ ๆ ในหลายเรื่องที่เล่า',
      'เล่าเพื่อพิสูจน์ว่า "ผมถูก"',
    ],
    anchor: 'ICAO LTW "addresses and resolves conflicts constructively" · DLR: Conflict management, Empathy',
    sources: ['iata', 'dlr', 'gordon'],
  },
  {
    id: 'teamwork',
    name: 'ทีมเวิร์ก ผู้นำ และผู้ตาม',
    en: 'Teamwork, leadership & followership',
    looksFor: 'นำได้เมื่อจำเป็นและตามได้เมื่อคนอื่นนำดีอยู่แล้ว ชวนทุกคนมีส่วนร่วม และพาทีมไปถึงข้อสรุป',
    positive: [
      'เริ่มได้เมื่อไม่มีใครเริ่ม และช่วยดึงทีมกลับเมื่อหลุดประเด็น',
      'ชวนคนเงียบพูด ต่อยอดไอเดียคนอื่น สรุปให้กลุ่ม',
      'ยอมรับไอเดียที่ดีกว่าอย่างเต็มใจ',
    ],
    redFlags: [
      'พูดคนเดียว แย่งนำ ตัดบทคนอื่น',
      'เงียบทั้งกิจกรรม หรือพูดครั้งเดียวตอนท้าย',
      'นำได้อย่างเดียวหรือตามได้อย่างเดียว',
    ],
    anchor: 'SIAP Teamwork Exercise (TG 2017) · ICAO LTW 5.1–5.11 · DLR: Cooperation (มิติเดียวที่ทำนายผลการฝึกได้)',
    sources: ['tg2017', 'iata', 'dlr', 'gap'],
  },
  {
    id: 'safety',
    name: 'ทัศนคติต่อกฎและความปลอดภัย',
    en: 'Attitude to rules & safety',
    looksFor: 'ยึดความปลอดภัยและ SOP เป็นหลักไหม ทักท้วงคนที่ผิดได้อย่างเหมาะสม และไม่มี hazardous attitude',
    positive: [
      'ความปลอดภัยมาก่อนความเกรงใจหรือความสะดวก',
      'ทักท้วงไล่ระดับ: ถาม → เตือน → ท้วงตรง ๆ → เข้าแทรกเมื่อฉุกเฉิน (PACE)',
      'ใช้ระบบ: รายงาน ปรึกษา ใช้ทีมและทรัพยากร',
    ],
    redFlags: [
      'Anti-authority: "กฎไม่จำเป็นต้องตามทุกข้อ"',
      'Impulsivity: ทำทันทีโดยไม่คิด เช่น แย่งคุมเครื่อง',
      'Invulnerability / Macho / Resignation: "ไม่เป็นไรหรอก" "ผมทำได้" "ทำไปก็เท่านั้น ตามกัปตันไป"',
    ],
    anchor: 'FAA hazardous attitudes · IATA: safety motivation · ICAO PRO, COM "uses appropriate escalation"',
    sources: ['faa', 'iata', 'eaap'],
  },
  {
    id: 'stability',
    name: 'ความมั่นคงในชีวิตและการพึ่งพาตัวเอง',
    en: 'Life stability & independence',
    looksFor: 'ใช้ชีวิตอย่างไร อยู่กับใคร มีคนรอบตัวคอยพยุงไหม เคยอยู่เองได้ไหม และพร้อมรับการฝึกที่เข้มงวดไหม',
    positive: [
      'มีครอบครัวหรือเพื่อนที่คอยพยุง เล่าถึงด้วยความอบอุ่น',
      'เคยอยู่ด้วยตัวเองหรือปรับตัวในที่ใหม่ได้',
      'รู้ว่าการฝึกจะกระทบชีวิตส่วนตัว และวางแผนไว้แล้ว',
    ],
    redFlags: [
      'แยกตัว ไม่มีใครให้ปรึกษา',
      'มีปัญหาชีวิตใหญ่ที่ยังไม่คลี่คลาย แล้วไม่มีแผน',
      'พึ่งคนอื่นมากจนดูไม่พร้อมดูแลตัวเอง',
    ],
    anchor: 'siap.no: "readiness to manage own life" · Gordon: ดูว่าคนคนนั้นใช้ชีวิตอย่างไรและอยู่ในกลุ่มได้ยาวไหม',
    sources: ['siapNo', 'gordon'],
  },
  {
    id: 'consistency',
    name: 'ความสอดคล้องและความซื่อสัตย์',
    en: 'Consistency & honesty across sources',
    looksFor: 'คำตอบตรงกับฟอร์ม ใบสมัคร ผลสอบ และพฤติกรรมในกลุ่มไหม นักจิตอ่านทุกอย่างมาก่อนแล้ว',
    positive: [
      'ภาพเดียวกันทุกช่องทาง เรื่องที่เขียนในฟอร์มเล่าต่อได้ละเอียด',
      'กล้าบอกว่า "ไม่ทราบ" หรือ "ตอนนั้นผมพลาด"',
      'เป็นตัวเอง ไม่แสดงเป็น "นักบินในอุดมคติ"',
    ],
    redFlags: [
      'ขัดกับที่เขียนไว้ หรือขัดกับที่เขาเห็นในกลุ่ม',
      'คำตอบดีเกินจริง ท่องมาเป๊ะ',
      'โม้ผลงานแล้วไล่ถามต่อแล้วไปไม่เป็น',
    ],
    anchor: 'TG 2017: นักจิตรวบรวมประวัติและผลทุกขั้นไว้ก่อน · siap.no: profile "too good to be true" เป็น red flag',
    sources: ['tg2017', 'siapNo', 'tutorferry'],
  },
  {
    id: 'communication',
    name: 'การสื่อสาร (ไทยและอังกฤษ)',
    en: 'Communication',
    looksFor: 'ตอบตรงคำถาม กระชับ ชัด ฟังคำถามจนจบ และถามกลับเมื่อไม่เข้าใจ',
    positive: [
      'ตอบประโยคแรกตรงคำถาม แล้วค่อยขยาย',
      'ฟังจบก่อนตอบ ขอให้ทวนคำถามเมื่อไม่แน่ใจ',
      'อังกฤษไม่ต้องสวย แต่ต้องสื่อได้และไม่หยุดนิ่ง',
    ],
    redFlags: ['วกวน ยาวเกินไป ไม่ตอบสิ่งที่ถาม', 'พูดแทรกหรือเดาคำถาม', 'เงียบนานเมื่อนึกศัพท์ไม่ออก'],
    anchor: 'ICAO COM "listens actively", "conveys messages clearly, accurately and concisely"',
    sources: ['iata'],
  },
  {
    id: 'learning',
    name: 'การเรียนรู้และความตื่นตัว',
    en: 'Learning ability & alertness',
    looksFor: 'เรียนรู้เรื่องยากได้ไหม ไม่ยอมแพ้ง่าย สนใจหาความรู้ และสังเกตสิ่งรอบตัว',
    positive: [
      'มีเรื่องที่เคยไม่ถนัดแล้วฝึกจนทำได้',
      'สนใจหาความรู้ด้านการบินและข่าวสาร',
      'สังเกตรายละเอียดรอบตัวได้ (กัปตันมักถามสิ่งที่เห็นระหว่างทางเข้าห้อง)',
    ],
    redFlags: ['ยอมแพ้ง่าย รอให้คนสอน', 'ไม่รู้ข้อมูลพื้นฐานของสายการบินและงานที่สมัคร', 'ไม่สังเกตสิ่งรอบตัวเลย'],
    anchor: 'TG 2017: "learning ability … airmanship potentiality", SIAP: vigilance and alertness · ICAO KNO',
    sources: ['tg2017', 'iata'],
  },
];

export const COMPETENCY_BY_ID: Record<CompetencyId, Competency> = Object.fromEntries(
  COMPETENCIES.map((c) => [c.id, c]),
) as Record<CompetencyId, Competency>;
