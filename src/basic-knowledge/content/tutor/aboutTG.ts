import type { Subject } from '../../types';
import { RESEARCHED_AT } from '../researched';

// Tutor · About THAI. Topics follow the tutor pack (THAI aircraft-names sheet
// with its history milestones, the TG history notes, the recruitment-process
// notes and the operating-statistics workbook). Written fresh; anything that
// changes carries an "as of" badge.

export const tutorAboutTG: Subject = {
  id: 'about-tg',
  title: { th: 'รู้จักการบินไทย', en: 'About THAI' },
  blurb: {
    th: 'ประวัติการบินไทยตั้งแต่ 1960 จนถึงหลังออกจากแผนฟื้นฟู ตัวชี้วัดสายการบินที่ต้องอ่านเป็น และขั้นตอนการคัดเลือกนักบิน',
    en: 'THAI’s history from 1960 to after rehabilitation, the airline metrics you should be able to read, and how pilot selection works.',
  },
  color: '#6d28d9',
  lessons: [
    // ─── History ───────────────────────────────────────────────────────────
    {
      id: 'history',
      title: { th: 'ประวัติการบินไทย', en: 'THAI’s history' },
      summary: {
        th: 'จุดเปลี่ยนสำคัญของการบินไทยที่กรรมการชอบถาม: ก่อตั้งกับ SAS, เป็นของคนไทยทั้งหมด, รวมกิจการ, Star Alliance, สุวรรณภูมิ, ไทยสมายล์ และการฟื้นฟูกิจการ',
        en: 'The milestones interviewers like to ask about: the SAS joint venture, full Thai ownership, the merger, Star Alliance, Suvarnabhumi, Thai Smile and the rehabilitation.',
      },
      minutes: 10,
      weight: { th: 'ข้อสอบเขียน 1–2 ข้อ + สัมภาษณ์เกือบทุกครั้ง', en: '1–2 written questions, and almost every interview' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การบินไทยเริ่มจากการร่วมทุนระหว่าง **บริษัท เดินอากาศไทย (บดท.)** ถือหุ้น 70% กับ **SAS (Scandinavian Airlines System)** 30% จดทะเบียนวันที่ 29 มี.ค. 1960 ด้วยทุน 2 ล้านบาท และบินเที่ยวแรกวันที่ 1 พ.ค. 1960 SAS ช่วยวางระบบการบริการและฝึกบุคลากรในช่วงแรก\n\nรหัสสายการบิน: IATA **TG**, ICAO **THA**, Airline code (ตั๋ว) **217** นามเรียกขานทางวิทยุ “Thai”\n\nกดเล่นในรูปเพื่อดูไทม์ไลน์ หรือเลื่อนปีเพื่อหยุดดูทีละเหตุการณ์',
            en: 'THAI began as a joint venture between **Thai Airways Company (TAC)** with 70% and **SAS (Scandinavian Airlines System)** with 30%, registered on 29 March 1960 with 2 million baht of capital. Its first flight was on 1 May 1960. SAS helped set up service standards and train staff in the early years.\n\nCodes: IATA **TG**, ICAO **THA**, airline (ticket) code **217**, radio call sign “Thai”.\n\nPress play to run the timeline, or drag the year to stop at each event.',
          },
        },
        { kind: 'figure', id: 'tut2-tg-timeline', caption: { th: 'ไทม์ไลน์การบินไทย 1960 → 2025', en: 'THAI timeline, 1960 → 2025' } },
        {
          kind: 'table',
          caption: { th: 'วันที่ที่ควรจำ', en: 'Dates worth knowing' },
          head: [{ th: 'วันที่', en: 'Date' }, { th: 'เหตุการณ์', en: 'Event' }],
          rows: [
            ['29 Mar 1960', { th: 'จดทะเบียนบริษัท (บดท. 70% : SAS 30%)', en: 'Company registered (TAC 70% : SAS 30%)' }],
            ['1 May 1960', { th: 'เที่ยวบินแรก', en: 'First flight' }],
            ['1977', { th: 'ซื้อหุ้นคืนจาก SAS ทั้งหมด', en: 'All SAS shares bought back' }],
            ['1 Apr 1988', { th: 'รวมกิจการกับ บดท. (เส้นทางในประเทศ)', en: 'Merger with TAC (domestic routes)' }],
            ['1991', { th: 'เข้าตลาดหลักทรัพย์ฯ', en: 'Listed on the SET' }],
            ['1 Jul 1993', { th: 'Royal Orchid Plus', en: 'Royal Orchid Plus' }],
            ['14 May 1997', { th: 'ร่วมก่อตั้ง Star Alliance กับ Air Canada, Lufthansa, SAS, United', en: 'Co-founded Star Alliance with Air Canada, Lufthansa, SAS and United' }],
            ['28 Sep 2006', { th: 'ย้ายไปสุวรรณภูมิ', en: 'Moved to Suvarnabhumi' }],
            ['2020', { th: 'เข้าแผนฟื้นฟูกิจการ', en: 'Entered business rehabilitation' }],
            ['1 Jan 2024', { th: 'ไทยสมายล์หยุดบิน รวมเข้าการบินไทย', en: 'Thai Smile stopped flying, folded into THAI' }],
            ['16 Jun 2025', { th: 'ศาลสั่งยกเลิกการฟื้นฟูกิจการ', en: 'Court ended the rehabilitation' }],
            ['4 Aug 2025', { th: 'หุ้นกลับมาซื้อขายใน SET', en: 'Shares back on the SET' }],
            ['25 Dec 2026', { th: 'บอร์ดเห็นชอบ CEO หญิงคนแรก วรางคณา ลือโรจน์วงศ์', en: 'Board approves the first female CEO, Varangkana Luerojvong' }],
          ],
        },
        {
          kind: 'asof',
          asOf: RESEARCHED_AT,
          body: {
            th: '- **ออกจากแผนฟื้นฟู:** ศาลสั่งยกเลิก 16 มิ.ย. 2025 · หุ้นกลับมาซื้อขายใน SET 4 ส.ค. 2025\n- **CEO:** ชาย เอี่ยมศิริ (1 ก.พ. 2023 – ถูกให้พ้นตำแหน่ง 2 ต.ค. 2026 หลังวิกฤตสัมภาระช่วงน้ำท่วมสุวรรณภูมิ) → สัมฤทธิ์ สำเนียง รักษาการ → **วรางคณา ลือโรจน์วงศ์** CEO หญิงคนแรก (บอร์ดเห็นชอบ 25 ธ.ค. 2026 เริ่มต้นปี 2027)\n- **ฝูงบิน:** ราว 84 ลำ (มิ.ย. 2026) รับ A321neo ต่อเนื่อง และมีแผนลดแบบเครื่องบินเหลือ 4 แบบ\n\nตรวจรายละเอียดล่าสุดจากเว็บไซต์นักลงทุนสัมพันธ์ของการบินไทยก่อนสอบและสัมภาษณ์',
            en: '- **Out of rehabilitation:** the court ended it on 16 June 2025; shares resumed trading on the SET on 4 Aug 2025\n- **CEO:** Chai Eamsiri (1 Feb 2023 until removed on 2 Oct 2026, after the baggage crisis during the Suvarnabhumi floods) → Samrit Samniang acting → **Varangkana Luerojvong**, the first female CEO (board approval 25 Dec 2026, starting early 2027)\n- **Fleet:** about 84 aircraft (June 2026), A321neo deliveries continuing, and a plan to cut the fleet to four types\n\nCheck THAI’s investor-relations site for the latest before the test and interview.',
          },
        },
        {
          kind: 'example',
          q: { th: 'ปี 2027 การบินไทยก่อตั้งมาครบกี่ปี (นับจากการจดทะเบียน)', en: 'How many years old is THAI in 2027, counting from its registration?' },
          choices: ['65', '66', '67', '68'],
          answer: 2,
          steps: [
            { th: 'จดทะเบียน 29 มี.ค. 1960', en: 'Registered on 29 March 1960.' },
            { th: '`2027 − 1960 = 67` ปี (ครบรอบหลัง 29 มี.ค. 2027) ตอบ C', en: '`2027 − 1960 = 67` years (from 29 March 2027). Answer C.' },
          ],
          calc: { got: () => 2027 - 1960, want: 67 },
        },
        {
          kind: 'check',
          q: { th: 'สายการบินใดไม่ใช่สมาชิกผู้ก่อตั้ง Star Alliance', en: 'Which airline was not a founding member of Star Alliance?' },
          choices: ['Lufthansa', 'United Airlines', 'Singapore Airlines', 'Air Canada'],
          answer: 2,
          why: { th: 'ผู้ก่อตั้ง 5 สายในปี 1997: Air Canada, Lufthansa, SAS, Thai Airways, United Singapore Airlines เข้าร่วมภายหลัง (2000)', en: 'The five founders in 1997: Air Canada, Lufthansa, SAS, THAI and United. Singapore Airlines joined later (2000).' },
        },
        {
          kind: 'check',
          q: { th: 'ในปี 1960 พันธมิตรต่างชาติที่ร่วมก่อตั้งการบินไทยคือใคร', en: 'Which foreign partner co-founded THAI in 1960?' },
          choices: ['KLM', 'SAS', 'BOAC', 'Pan Am'],
          answer: 1,
          why: { th: 'SAS ถือหุ้น 30% และช่วยวางระบบในช่วงแรก ก่อนขายหุ้นคืนทั้งหมดในปี 1977', en: 'SAS held 30% and helped set things up early on, before selling all its shares back in 1977.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'สัมภาษณ์มักถาม “ทำไมอยากเป็นนักบินการบินไทย” เตรียมเชื่อมประวัติ (สายการบินแห่งชาติ, Star Alliance, การกลับมาหลังฟื้นฟู) เข้ากับเหตุผลของตัวเอง ดูโครงคำตอบในแท็บ Interview',
            en: 'The interview often asks “why THAI?”. Link the history (national carrier, Star Alliance, the comeback after rehabilitation) to your own reasons. See the answer frameworks in the Interview tab.',
          },
        },
        { kind: 'see', to: 'tutor/gk/royal-aircraft-names', label: { th: 'ต่อด้วย: นามพระราชทานเครื่องบิน', en: 'Next: royal aircraft names' } },
      ],
    },

    // ─── Organisation ──────────────────────────────────────────────────────
    {
      id: 'organisation',
      title: { th: 'องค์กร ตัวชี้วัด และการคัดเลือกนักบิน', en: 'The company, its metrics and pilot selection' },
      summary: {
        th: 'อ่านรายงานสถิติการบินให้เป็น (ASK, RPK, Cabin factor, Yield) และรู้ว่าการคัดเลือกนักบินมีกี่ขั้น แต่ละขั้นวัดอะไร',
        en: 'Read an airline’s operating statistics (ASK, RPK, cabin factor, yield) and know the stages of pilot selection and what each one measures.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การบินไทยเผยแพร่ **สถิติการดำเนินงาน (Operating statistics)** เป็นรายเดือน/ไตรมาส ตัวชี้วัดหลัก:\n\n- **ASK** (Available Seat-Kilometres) = ที่นั่งที่มี × ระยะทาง → กำลังการผลิต\n- **RPK** (Revenue Passenger-Kilometres) = ผู้โดยสารที่จ่ายเงิน × ระยะทาง → ปริมาณขาย\n- **Cabin factor** (Load factor) = RPK ÷ ASK × 100%\n- **Yield** = รายได้ค่าโดยสาร ÷ RPK (บาทต่อผู้โดยสาร-กิโลเมตร)',
            en: 'THAI publishes **operating statistics** monthly and quarterly. The key measures:\n\n- **ASK** (available seat-kilometres) = seats × distance → capacity\n- **RPK** (revenue passenger-kilometres) = paying passengers × distance → traffic sold\n- **Cabin factor** (load factor) = RPK ÷ ASK × 100%\n- **Yield** = passenger revenue ÷ RPK (baht per passenger-kilometre)',
          },
        },
        { kind: 'formula', expr: 'Cabin factor = {RPK} ÷ {ASK} × 100%', label: { th: 'อัตราส่วนการขนส่งผู้โดยสาร', en: 'Passenger load (cabin) factor' } },
        { kind: 'figure', id: 'tut2-load', params: { seats: 300, pax: 240, km: 2000 }, caption: { th: 'เลื่อนจำนวนที่นั่ง ผู้โดยสาร และระยะทาง: Cabin factor ไม่ขึ้นกับระยะทางในเที่ยวบินเดียว', en: 'Move seats, passengers and distance: for a single flight the cabin factor does not depend on distance.' } },
        {
          kind: 'example',
          q: {
            th: 'เที่ยวบินกรุงเทพฯ–โตเกียว ระยะ 4,600 km เครื่องมี 300 ที่นั่ง ผู้โดยสาร 255 คน Cabin factor และ RPK เป็นเท่าใด',
            en: 'A Bangkok–Tokyo flight of 4,600 km has 300 seats and 255 passengers. What are the cabin factor and the RPK?',
          },
          choices: [
            '85%, 1,173,000',
            '85%, 1,380,000',
            '88%, 1,173,000',
            '75%, 1,380,000',
          ],
          answer: 0,
          steps: [
            { th: 'RPK `= 255 × 4,600 = 1,173,000`', en: 'RPK `= 255 × 4,600 = 1,173,000`.' },
            { th: 'ASK `= 300 × 4,600 = 1,380,000`', en: 'ASK `= 300 × 4,600 = 1,380,000`.' },
            { th: 'Cabin factor `= 1,173,000 ÷ 1,380,000 = 85%` ตอบ A', en: 'Cabin factor `= 1,173,000 ÷ 1,380,000 = 85%`. Answer A.' },
          ],
          calc: { got: () => ((255 * 4600) / (300 * 4600)) * 100, want: 85 },
        },
        {
          kind: 'example',
          q: {
            th: 'เดือนหนึ่ง ASK = 6,000 ล้าน และ RPK = 4,800 ล้าน เดือนถัดไปเพิ่มเที่ยวบินทำให้ ASK เพิ่ม 10% แต่ RPK เพิ่มเพียง 5% Cabin factor ใหม่เป็นเท่าใด (ทศนิยม 1 ตำแหน่ง)',
            en: 'One month ASK = 6,000 million and RPK = 4,800 million. Next month extra flights lift ASK by 10% but RPK by only 5%. What is the new cabin factor (1 decimal place)?',
          },
          choices: ['80.0%', '76.4%', '75.0%', '84.0%'],
          answer: 1,
          steps: [
            { th: 'เดิม `4,800 ÷ 6,000 = 80%`', en: 'Before: `4,800 ÷ 6,000 = 80%`.' },
            { th: 'ใหม่ `80% × 1.05 ÷ 1.10 = 76.4%` ขายเพิ่มช้ากว่าที่นั่งที่เพิ่ม จึงลดลง ตอบ B', en: 'After: `80% × 1.05 ÷ 1.10 = 76.4%`. Sales grew slower than seats, so it fell. Answer B.' },
          ],
          calc: { got: () => (4800 * 1.05) / (6000 * 1.1) * 100, want: 76.36, tol: 0.05 },
        },
        {
          kind: 'heading',
          text: { th: 'ขั้นตอนการคัดเลือกนักบิน (ภาพรวม)', en: 'Pilot selection (overview)' },
        },
        {
          kind: 'list',
          ordered: true,
          items: [
            { th: '**สมัครและตรวจคุณสมบัติ:** วุฒิการศึกษา อายุ ผลภาษาอังกฤษ (หรือใบอนุญาตสำหรับนักบินที่มีประสบการณ์)', en: '**Application and screening:** education, age, English score (or licences for experienced pilots)' },
            { th: '**สอบข้อเขียน Basic Knowledge:** คณิต ฟิสิกส์ ความรู้ทั่วไป ภาษาอังกฤษ', en: '**Basic Knowledge written test:** maths, physics, general knowledge, English' },
            { th: '**แบบทดสอบความถนัด (Aptitude):** โดยนักจิตวิทยา วัดมิติสัมพันธ์ ความเร็ว ความแม่น การแบ่งความสนใจ', en: '**Aptitude tests:** run by psychologists; spatial ability, speed, accuracy, divided attention' },
            { th: '**สัมภาษณ์:** มีกัปตันร่วมเป็นกรรมการ ทั้งภาษาไทยและอังกฤษ', en: '**Interview:** with captains on the panel, in Thai and English' },
            { th: '**ตรวจร่างกาย:** ใบสำคัญแพทย์ชั้น 1 ของ CAAT', en: '**Medical:** CAAT Class 1 medical certificate' },
          ],
        },
        {
          kind: 'asof',
          asOf: '2026',
          body: {
            th: 'ลำดับขั้นตอน จำนวนรอบ และเกณฑ์ (เช่น คะแนน TOEIC/ICAO English) เปลี่ยนตามประกาศรับสมัครแต่ละรอบ ตรวจประกาศของการบินไทยรอบที่สมัครจริง',
            en: 'The order of stages, number of rounds and thresholds (such as TOEIC or ICAO English levels) change with each recruitment notice. Check the THAI notice for your intake.',
          },
        },
        {
          kind: 'check',
          q: { th: 'ถ้า RPK เพิ่มขึ้นแต่ Cabin factor ลดลง แปลว่าอะไร', en: 'If RPK rose but cabin factor fell, what happened?' },
          choices: [
            { th: 'ASK เพิ่มเร็วกว่า RPK', en: 'ASK grew faster than RPK' },
            { th: 'ASK ลดลง', en: 'ASK fell' },
            { th: 'Yield เพิ่มขึ้น', en: 'Yield rose' },
            { th: 'ผู้โดยสารลดลง', en: 'Passengers fell' },
          ],
          answer: 0,
          why: { th: 'Cabin factor = RPK ÷ ASK ถ้าตัวตั้งเพิ่มแต่อัตราส่วนลด แสดงว่าตัวหาร (ASK) เพิ่มเร็วกว่า', en: 'Cabin factor = RPK ÷ ASK. If the top grows but the ratio falls, the bottom (ASK) grew faster.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'รอบสัมภาษณ์ กรรมการอาจถามตัวเลขล่าสุด เช่น Cabin factor ไตรมาสล่าสุด จดไว้ 2–3 ตัวเลขพร้อมแหล่งที่มา ตอบแบบมั่นใจแต่บอกช่วงเวลาให้ชัด',
            en: 'At the interview you may be asked a recent number, such as last quarter’s cabin factor. Note two or three figures with their source, and answer confidently while stating the period clearly.',
          },
        },
        { kind: 'see', to: 'tutor/gk/current-affairs-2027', label: { th: 'ต่อด้วย: เศรษฐศาสตร์สายการบินจากข่าว', en: 'Next: airline economics in the news' } },
      ],
    },
  ],
};
