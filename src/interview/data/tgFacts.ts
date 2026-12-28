// Facts for "what do you know about Thai Airways / aviation". Only stable,
// checkable facts are stated; anything that changes (fleet counts, executives,
// finances, routes) is a reminder to look it up before the exam.

export const TG_FACTS: { label: string; value: string }[] = [
  { label: 'ก่อตั้ง', value: 'ปี 1960 (พ.ศ. 2503) เที่ยวบินแรก กรุงเทพฯ–ฮ่องกง (ตรวจวันที่ก่อตั้งที่แน่นอนจากเว็บการบินไทย)' },
  { label: 'รหัส', value: 'IATA: TG · ICAO: THA · Call sign: “THAI”' },
  { label: 'ศูนย์กลาง', value: 'ท่าอากาศยานสุวรรณภูมิ (ICAO VTBS / IATA BKK)' },
  { label: 'พันธมิตร', value: 'Star Alliance — สมาชิกผู้ก่อตั้ง 1997 ร่วมกับ Air Canada, Lufthansa, SAS และ United' },
  { label: 'แบบเครื่องที่ใช้', value: 'Airbus A320/A321 (ไทยสมายล์เดิม), A330, A350-900 · Boeing 777-300ER, 787-8/-9' },
  { label: 'ที่อยู่สำนักงานใหญ่', value: '89 ถนนวิภาวดีรังสิต จตุจักร กรุงเทพฯ' },
  { label: 'CEO (ข้อมูล ณ 28 ธ.ค. 2026)', value: 'วรางคณา ลือโรจน์วงศ์ (Varangkana Luerojvong) CEO หญิงคนแรก บอร์ดเห็นชอบ 25 ธ.ค. 2026 เริ่มต้นปี 2027 · คนก่อนคือ ชาย เอี่ยมศิริ (2023–ต.ค. 2026)' },
  { label: 'สถานะบริษัท (ข้อมูล ณ 28 ธ.ค. 2026)', value: 'ออกจากแผนฟื้นฟู 16 มิ.ย. 2025 · หุ้นกลับมาซื้อขายใน SET 4 ส.ค. 2025 · ฝูงบินราว 84 ลำ (มิ.ย. 2026) กำลังรับ A321neo' },
];

export const CHECK_BEFORE_EXAM = [
  'จำนวนเครื่องแต่ละแบบ และเครื่องใหม่ที่กำลังรับมอบ',
  'สถานะแผนฟื้นฟูกิจการและการกลับเข้าซื้อขายในตลาดหลักทรัพย์',
  'ผลประกอบการล่าสุด (รายได้/กำไร)',
  'ผู้บริหารระดับสูงและประธานกรรมการ',
  'วิสัยทัศน์ พันธกิจ และค่านิยมองค์กรปัจจุบัน',
  'เส้นทางบินที่เพิ่งเปิดหรือกลับมาบิน และข่าวการบินในสัปดาห์ที่สอบ',
];

export const HAZARDOUS_ATTITUDES: { name: string; thought: string; antidote: string }[] = [
  { name: 'Anti-authority', thought: '“Don’t tell me.” กฎไม่จำเป็นสำหรับฉัน', antidote: 'Follow the rules. They are usually right.' },
  { name: 'Impulsivity', thought: '“Do it quickly.” ทำเลยไม่ต้องคิด', antidote: 'Not so fast. Think first.' },
  { name: 'Invulnerability', thought: '“It won’t happen to me.” ไม่เกิดกับฉันหรอก', antidote: 'It could happen to me.' },
  { name: 'Macho', thought: '“I can do it.” ต้องพิสูจน์ว่าเก่ง', antidote: 'Taking chances is foolish.' },
  { name: 'Resignation', thought: '“What’s the use?” ทำไปก็เท่านั้น / ยอมตามเพื่อเป็นคนดี', antidote: 'I’m not helpless. I can make a difference.' },
];

export const AIRBUS_BOEING: { topic: string; airbus: string; boeing: string }[] = [
  { topic: 'ระบบควบคุม', airbus: 'Side-stick', boeing: 'Control yoke' },
  { topic: 'ปรัชญา fly-by-wire', airbus: 'มี flight envelope protection ป้องกันเกินขีดจำกัด', boeing: 'นักบิน override ได้มากกว่า' },
  { topic: 'ภายนอก', airbus: 'จมูกมน หน้าต่างห้องนักบินเหลี่ยม', boeing: 'จมูกเรียว เส้นหน้าต่างโค้งต่อเนื่อง' },
];
