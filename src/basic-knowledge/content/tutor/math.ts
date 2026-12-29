import type { Subject } from '../../types';

// Tutor · Math. Follows the tutor pack's topics (age & time, man-days,
// pilot rules of thumb, the "5 formula groups" sheet). All questions are new.

const none = { th: 'ไม่มีข้อถูก', en: 'None of the above' };

export const tutorMath: Subject = {
  id: 'math',
  title: { th: 'คณิตศาสตร์', en: 'Mathematics' },
  blurb: {
    th: 'โจทย์อายุและเวลา งานกับคน-วัน (แปรผกผัน) กฎลัดที่นักบินใช้คิดในหัว และสรุปสูตร 5 กลุ่มที่ออกบ่อย (แก้ตารางตรีโกณที่ผิดในชีตสรุปแล้ว)',
    en: 'Age and time problems, man-days (inverse proportion), the rules of thumb pilots use for mental maths, and the five formula groups that keep coming up (with the cheat-sheet trig table corrected).',
  },
  color: '#0d9488',
  lessons: [
    // ─── Age & time ──────────────────────────────────────────────────────────
    {
      id: 'age-time',
      title: { th: 'โจทย์อายุและเวลา (Age & Time)', en: 'Age and time word problems' },
      summary: {
        th: 'ตั้งตัวแปรอายุปัจจุบัน แล้วบวก/ลบจำนวนปีเท่ากันให้ทุกคน ผลต่างอายุคงที่เสมอ ส่วนอัตราส่วนเปลี่ยนตามเวลา',
        en: 'Name the present ages, add or subtract the same years for everyone, remember the age gap never changes while the ratio does.',
      },
      minutes: 10,
      weight: { th: 'ปี 2025 ออก 1 ข้อ (พ่อกับลูก)', en: '2025 paper: 1 question (father and daughter)' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'โจทย์อายุในข้อสอบ SPTG มักใช้ตัวละครสายการบิน เช่น กัปตัน นักบินผู้ช่วย (First Officer) ครูการบิน หรืออายุการใช้งานของเครื่องบิน แต่โครงเหมือนกันทุกข้อ\n\n- ตั้งตัวแปรเป็น **อายุปัจจุบัน** (present age) ของคนที่โจทย์ถามหรือคนที่อายุน้อยกว่า\n- "x years ago" ลบ x ออกจาก **ทุกคน** และ "in x years" บวก x ให้ **ทุกคน**\n- ผลต่างอายุ (age gap) ไม่เปลี่ยนตามเวลา แต่อัตราส่วน (ratio) เปลี่ยน\n- ได้คำตอบแล้วแทนค่ากลับเข้าไปในโจทย์เสมอ ใช้เวลาไม่ถึง 10 วินาที',
            en: 'SPTG age questions use airline characters (captain, First Officer, instructor, or the years an aircraft has been in service), but the structure never changes.\n\n- Let the variable be someone\'s **present age**, usually the younger person or the one asked about.\n- "x years ago" subtracts x from **everyone**; "in x years" adds x to **everyone**.\n- The age gap never changes with time, but the ratio does.\n- Once you have an answer, plug it back into the story. It takes ten seconds.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'present age', th: 'อายุปัจจุบัน' },
            { en: 'x years ago / in x years', th: 'x ปีก่อน / อีก x ปี' },
            { en: 'twice / three times as old as', th: 'อายุเป็น 2 เท่า / 3 เท่าของ' },
            { en: 'the sum of their ages', th: 'ผลรวมอายุ' },
            { en: 'the ratio of their ages is 4 : 3', th: 'อัตราส่วนอายุ 4 ต่อ 3' },
            { en: 'in service', th: 'ประจำการ / ใช้งานมาแล้ว (ใช้กับเครื่องบิน)' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-age-timeline',
          params: { older: 30, younger: 10 },
          caption: {
            th: 'กัปตันอายุ 30 นักบินผู้ช่วย 10 วันนี้ 3 เท่า อีก 10 ปี 40 กับ 20 เหลือ 2 เท่า สังเกตว่าช่องว่างระหว่างแถบยาวเท่าเดิมตลอด',
            en: 'Captain 30, First Officer 10: three times today, but 40 and 20 in ten years, only twice. The gap between the bars never changes.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'แปลงประโยคเป็นสมการ', en: 'Turning words into an equation' },
          expr: '(A + n) = k · (B + n)',
          vars: [
            { sym: 'A, B', meaning: { th: 'อายุปัจจุบันของสองคน', en: 'the two present ages' } },
            { sym: 'n', meaning: { th: 'จำนวนปี (บวก = อนาคต, ลบ = อดีต)', en: 'years (plus = future, minus = past)' } },
            { sym: 'k', meaning: { th: '"กี่เท่า" ณ เวลานั้น', en: '"how many times" at that moment' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'ปัจจุบันกัปตันมีอายุเป็น 4 เท่าของนักเรียนการบิน อีก 12 ปีกัปตันจะมีอายุเป็น 2 เท่าของนักเรียนการบิน ปัจจุบันกัปตันอายุเท่าใด',
            en: 'A captain is now four times as old as a cadet. In 12 years, the captain will be twice as old as the cadet. How old is the captain now?',
          },
          choices: ['18', '24', '30', '36', none],
          answer: 1,
          steps: [
            { th: 'ให้นักเรียนการบินอายุ F กัปตันอายุ 4F', en: 'Let the cadet be F, so the captain is 4F.' },
            { th: 'อีก 12 ปี: `4F + 12 = 2(F + 12)`', en: 'In 12 years: `4F + 12 = 2(F + 12)`.' },
            { th: '`4F + 12 = 2F + 24` → `2F = 12` → `F = 6` กัปตันอายุ `4 × 6 = 24` ตอบ B (ตรวจ: อีก 12 ปีเป็น 36 กับ 18 = 2 เท่าจริง)', en: '`4F + 12 = 2F + 24` → `2F = 12` → `F = 6`, so the captain is `4 × 6 = 24`. Answer B. (Check: in 12 years, 36 and 18. Twice. ✓)' },
          ],
          calc: { got: () => 4 * ((24 - 12) / (4 - 2)), want: 24 },
        },
        {
          kind: 'example',
          q: {
            th: 'ผลรวมอายุของครูการบินกับนักบินฝึกหัดคือ 64 ปี เมื่อ 8 ปีก่อนครูการบินอายุเป็น 3 เท่าของนักบินฝึกหัด ปัจจุบันนักบินฝึกหัดอายุเท่าใด',
            en: 'The sum of the present ages of an instructor and a trainee pilot is 64. Eight years ago, the instructor was three times as old as the trainee. What is the trainee\'s present age?',
          },
          choices: ['16', '18', '20', '22', '24'],
          answer: 2,
          steps: [
            { th: 'ให้นักบินฝึกหัดอายุ T ครูการบิน `64 − T`', en: 'Let the trainee be T; the instructor is `64 − T`.' },
            { th: '8 ปีก่อน (ลบ 8 ทั้งคู่): `64 − T − 8 = 3(T − 8)`', en: 'Eight years ago (subtract 8 from both): `64 − T − 8 = 3(T − 8)`.' },
            { th: '`56 − T = 3T − 24` → `4T = 80` → `T = 20` ตอบ C (ตรวจ: ครู 44 เมื่อ 8 ปีก่อน 36 กับ 12 = 3 เท่า)', en: '`56 − T = 3T − 24` → `4T = 80` → `T = 20`. Answer C. (Check: instructor 44; eight years ago 36 and 12. Three times. ✓)' },
          ],
          calc: { got: () => (56 + 24) / 4, want: 20 },
        },
        {
          kind: 'example',
          q: {
            th: 'อายุปัจจุบันของช่างซ่อมบำรุงสองคนเป็นอัตราส่วน 5 : 3 อีก 9 ปีอัตราส่วนจะเป็น 4 : 3 ปัจจุบันคนที่อายุมากกว่าอายุเท่าใด',
            en: 'The present ages of two maintenance engineers are in the ratio 5 : 3. In 9 years, the ratio will be 4 : 3. What is the older engineer\'s present age?',
          },
          choices: ['10', '12', '15', '20', '25'],
          answer: 2,
          steps: [
            { th: 'อัตราส่วน 5 : 3 ให้อายุเป็น 5x กับ 3x', en: 'A 5 : 3 ratio means ages 5x and 3x.' },
            { th: 'อีก 9 ปี: `(5x + 9) / (3x + 9) = 4/3` คูณไขว้ `15x + 27 = 12x + 36`', en: 'In 9 years: `(5x + 9) / (3x + 9) = 4/3`. Cross-multiply: `15x + 27 = 12x + 36`.' },
            { th: '`3x = 9` → `x = 3` คนที่อายุมากกว่า `5 × 3 = 15` ตอบ C', en: '`3x = 9` → `x = 3`, so the older engineer is `5 × 3 = 15`. Answer C.' },
          ],
          calc: { got: () => 5 * ((36 - 27) / (15 - 12)), want: 15 },
        },
        {
          kind: 'check',
          q: {
            th: 'เครื่องบิน P ประจำการมานานเป็น 3 เท่าของเครื่องบิน Q อีก 6 ปี P จะประจำการนานเป็น 2 เท่าของ Q ปัจจุบัน P ประจำการมาแล้วกี่ปี',
            en: 'Aircraft P has been in service three times as long as aircraft Q. In 6 years, P will have been in service twice as long as Q. How many years has P been in service?',
          },
          choices: ['12', '15', '18', '24'],
          answer: 2,
          why: {
            th: '`3q + 6 = 2(q + 6)` → `q = 6` ดังนั้น P = `3 × 6 = 18` ปี (อีก 6 ปี: 24 กับ 12 = 2 เท่า)',
            en: '`3q + 6 = 2(q + 6)` → `q = 6`, so P = `3 × 6 = 18` years. (In 6 years: 24 and 12, twice.)',
          },
          calc: { got: () => 3 * (12 - 6), want: 18 },
        },
        {
          kind: 'check',
          q: {
            th: 'พ่ออายุมากกว่าลูก 28 ปี อีก 4 ปีพ่อจะอายุเป็น 3 เท่าของลูก ปัจจุบันลูกอายุเท่าใด',
            en: 'A father is 28 years older than his son. In 4 years, the father will be three times as old as the son. How old is the son now?',
          },
          choices: ['8', '10', '12', '14'],
          answer: 1,
          why: {
            th: '`S + 28 + 4 = 3(S + 4)` → `S + 32 = 3S + 12` → `S = 10` (ผลต่าง 28 คงที่ อีก 4 ปีเป็น 42 กับ 14)',
            en: '`S + 28 + 4 = 3(S + 4)` → `S + 32 = 3S + 12` → `S = 10`. (The 28-year gap stays: 42 and 14 in four years.)',
          },
          calc: { got: () => (32 - 12) / 2, want: 10 },
        },
        {
          kind: 'tip',
          body: {
            th: 'ทางลัดเวลารีบ: **ลองแทนตัวเลือก** ตัวเลือกมีแค่ 5 ข้อ เริ่มจากข้อกลาง (C) ถ้าผลมากไปให้ลองข้อที่น้อยกว่า วิธีนี้มักเร็วกว่าแก้สมการเมื่อโจทย์มีหลายประโยค\n\nระวังกับดัก: "In 10 years, A will be twice as old as B **was** 5 years ago" เวลาสองช่วงไม่เท่ากัน ต้องแยกบวกลบทีละคน',
            en: 'Shortcut under time pressure: **test the choices**. There are only five, so start from the middle one (C); if it gives too much, try a smaller one. This often beats solving when the story has several sentences.\n\nWatch the trap: "In 10 years, A will be twice as old as B **was** 5 years ago" uses two different time shifts. Apply each to its own person.',
          },
        },
        { kind: 'see', to: 'tang/math/age-word', label: { th: 'โจทย์ปัญหาแบบอื่นใน Tang: อายุ กำไร ขาดทุน', en: 'More word problems in Tang: ages, profit and loss' } },
      ],
    },

    // ─── Man-days ────────────────────────────────────────────────────────────
    {
      id: 'man-days',
      title: { th: 'งานกับเวลา: คน-วัน (Man-Days)', en: 'Work and time: man-days' },
      summary: {
        th: 'งานชิ้นหนึ่งมีขนาดคงที่ = จำนวนคน × จำนวนวัน คนมากขึ้น วันก็น้อยลง (แปรผกผัน) โจทย์ที่เปลี่ยนคนกลางทางให้คิดงานที่เหลือ',
        en: 'A job has a fixed size: workers × days. More workers, fewer days (inverse proportion). When the crew changes midway, work with what is left.',
      },
      minutes: 10,
      weight: { th: 'ออกทุกปีในรูปงานคนเดียว/ช่วยกันทำ', en: 'Appears every year as solo / together work' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'คิดว่างานคือ "ก้อนงาน" ที่มีหน่วยเป็น **คน-วัน (man-days)** ช่าง 12 คนทำ 15 วัน = งาน 180 คน-วัน ไม่ว่าจะแบ่งคนแบบไหน งานก็ยังเท่า 180 เสมอ\n\n- คนลดลง → วันเพิ่มขึ้น ในสัดส่วนกลับกัน: `W₁D₁ = W₂D₂`\n- ถ้ามีชั่วโมงต่อวันด้วย ใช้ `W₁D₁H₁ = W₂D₂H₂`\n- เสบียง/อาหารที่ "พอสำหรับ x คน y วัน" ก็คิดแบบเดียวกัน\n- ถ้าเปลี่ยนคนระหว่างทาง: หางานทั้งหมด → ลบงานที่ทำไปแล้ว → แบ่งงานที่เหลือให้ทีมใหม่',
            en: 'Think of the job as a block of work measured in **man-days**. Twelve mechanics for fifteen days is 180 man-days, however you split the crew.\n\n- Fewer workers → more days, in inverse proportion: `W₁D₁ = W₂D₂`.\n- With hours per day too, use `W₁D₁H₁ = W₂D₂H₂`.\n- Food or supplies that "last x people y days" work the same way.\n- When the crew changes midway: total work → minus work already done → share the rest among the new crew.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'man-days / man-hours', th: 'คน-วัน / คน-ชั่วโมง (หน่วยของปริมาณงาน)' },
            { en: 'inverse proportion', th: 'การแปรผกผัน', note: { th: 'ตัวหนึ่งเพิ่ม อีกตัวลด ผลคูณคงที่', en: 'one goes up, the other goes down, the product stays fixed' } },
            { en: 'call in sick / be reassigned', th: 'ลาป่วย / ถูกย้ายไปงานอื่น' },
            { en: 'additional workers', th: 'คนงานที่ต้องเพิ่ม' },
            { en: 'overhaul', th: 'การยกเครื่อง/ซ่อมใหญ่' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-man-days',
          params: { workers: 12, days: 15, change: -3 },
          caption: {
            th: 'ช่าง 12 คน 15 วัน = 180 คน-วัน ถ้าลาป่วย 3 คน งาน 180 เท่าเดิมแต่เหลือ 9 คน จึงใช้ 20 วัน พื้นที่สีส้มเท่ากับสีน้ำเงินพอดี',
            en: '12 mechanics × 15 days = 180 man-days. With 3 off sick the job is still 180, now shared by 9, so it takes 20 days. The orange area equals the blue one.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สูตรเดียวใช้ได้ทั้งบท', en: 'One formula for the whole chapter' },
          expr: 'W₁ × D₁ × H₁ = W₂ × D₂ × H₂',
          vars: [
            { sym: 'W', meaning: { th: 'จำนวนคน', en: 'workers' } },
            { sym: 'D', meaning: { th: 'จำนวนวัน', en: 'days' } },
            { sym: 'H', meaning: { th: 'ชั่วโมงต่อวัน (ถ้าโจทย์ไม่ให้ ตัดทิ้ง)', en: 'hours per day (drop it if not given)' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'ช่าง 16 คนทำ C-check เสร็จใน 21 วัน ถ้าย้ายช่าง 4 คนไปงานอื่นก่อนเริ่มงาน ช่างที่เหลือต้องใช้กี่วัน',
            en: 'Sixteen technicians can complete a C-check in 21 days. If 4 technicians are reassigned before the work starts, how many days will the remaining technicians need?',
          },
          choices: ['24', '26', '28', '30', '32'],
          answer: 2,
          steps: [
            { th: 'งานทั้งหมด `16 × 21 = 336` คน-วัน', en: 'Total work: `16 × 21 = 336` man-days.' },
            { th: 'เหลือช่าง `16 − 4 = 12` คน ใช้ `336 ÷ 12 = 28` วัน ตอบ C', en: 'Remaining crew: `16 − 4 = 12`, so `336 ÷ 12 = 28` days. Answer C.' },
          ],
          calc: { got: () => (16 * 21) / 12, want: 28 },
        },
        {
          kind: 'example',
          q: {
            th: 'คนงาน 30 คนปูผิวทางขับ (taxiway) มีแผนเสร็จใน 24 วัน ทำไปได้ 8 วัน ท่าอากาศยานขอให้เสร็จเร็วกว่ากำหนดเดิม 4 วัน ต้องเพิ่มคนงานอีกกี่คน',
            en: 'A crew of 30 workers is resurfacing a taxiway and is scheduled to finish in 24 days. After 8 days, the airport asks for the job to finish 4 days earlier than planned. How many additional workers are needed?',
          },
          choices: ['5', '8', '10', '12', '15'],
          answer: 2,
          steps: [
            { th: 'งานทั้งหมด `30 × 24 = 720` คน-วัน ทำไปแล้ว `30 × 8 = 240` เหลือ `480` คน-วัน', en: 'Total `30 × 24 = 720` man-days; done `30 × 8 = 240`; left `480`.' },
            { th: 'เวลาที่เหลือตามแผนเดิม 16 วัน แต่ต้องเร็วขึ้น 4 วัน เหลือ `12` วัน', en: 'Originally 16 days were left; finishing 4 days early leaves `12` days.' },
            { th: 'ต้องใช้คน `480 ÷ 12 = 40` คน ต้องเพิ่ม `40 − 30 = 10` คน ตอบ C', en: 'Crew needed `480 ÷ 12 = 40`, so add `40 − 30 = 10`. Answer C.' },
          ],
          calc: { got: () => (30 * 24 - 30 * 8) / (24 - 8 - 4) - 30, want: 10 },
        },
        {
          kind: 'example',
          q: {
            th: 'พนักงานทำความสะอาด 9 คน ทำวันละ 8 ชั่วโมง ทำความสะอาดฝูงบินเสร็จใน 10 วัน ถ้ามี 12 คน ทำวันละ 6 ชั่วโมง จะใช้กี่วัน',
            en: 'Nine cleaners working 8 hours a day clean a fleet in 10 days. How many days will 12 cleaners take if they work 6 hours a day?',
          },
          choices: ['8', '9', '10', '12', none],
          answer: 2,
          steps: [
            { th: 'งานทั้งหมด `9 × 8 × 10 = 720` คน-ชั่วโมง', en: 'Total `9 × 8 × 10 = 720` man-hours.' },
            { th: 'ทีมใหม่ทำได้วันละ `12 × 6 = 72` คน-ชั่วโมง ใช้ `720 ÷ 72 = 10` วัน ตอบ C (คนเพิ่มแต่ชั่วโมงลด จึงออกมาเท่าเดิม)', en: 'The new crew does `12 × 6 = 72` man-hours a day: `720 ÷ 72 = 10` days. Answer C. (More people, fewer hours: it evens out.)' },
          ],
          calc: { got: () => (9 * 8 * 10) / (12 * 6), want: 10 },
        },
        {
          kind: 'check',
          q: {
            th: 'คนงาน 24 คนทาสีโรงซ่อมเครื่องบินเสร็จใน 10 วัน ทำไปได้ 4 วันมีคนออก 6 คน ต้องใช้อีกกี่วันจึงเสร็จ',
            en: '24 workers can paint a hangar in 10 days. After 4 days, 6 workers leave. How many more days are needed to finish?',
          },
          choices: ['6', '8', '9', '10'],
          answer: 1,
          why: {
            th: 'งาน `240` คน-วัน ทำไป `24 × 4 = 96` เหลือ `144` คนเหลือ 18 คน ใช้ `144 ÷ 18 = 8` วัน',
            en: 'Work `240` man-days; done `24 × 4 = 96`; left `144`. With 18 workers: `144 ÷ 18 = 8` days.',
          },
          calc: { got: () => (24 * 10 - 24 * 4) / 18, want: 8 },
        },
        {
          kind: 'check',
          q: {
            th: 'ห้องพักลูกเรือมีอาหารพอสำหรับลูกเรือ 60 คนเป็นเวลา 20 วัน ถ้ามีลูกเรือมาเพิ่ม 20 คน อาหารจะพอกี่วัน',
            en: 'A crew rest facility has meals for 60 crew members for 20 days. If 20 more crew members arrive, how long will the meals last?',
          },
          choices: ['12', '15', '16', '18'],
          answer: 1,
          why: {
            th: 'อาหาร `60 × 20 = 1,200` คน-วัน แบ่งให้ 80 คน ได้ `1,200 ÷ 80 = 15` วัน',
            en: 'Food for `60 × 20 = 1,200` person-days, shared by 80: `1,200 ÷ 80 = 15` days.',
          },
          calc: { got: () => (60 * 20) / 80, want: 15 },
        },
        {
          kind: 'tip',
          body: {
            th: 'อย่ารีบตั้งสัดส่วนตรง ๆ แบบ "12 คน 15 วัน งั้น 9 คนก็ ×9/12" เพราะนั่นคือแปรผันตรง (ผิด) ให้แปลงเป็น **คน-วัน ก่อนเสมอ** แล้วเช็กด้วยสามัญสำนึก: คนน้อยลง วันต้องมากขึ้น',
            en: 'Don\'t set up a straight ratio like "12 people, 15 days, so 9 people is ×9/12". That is direct proportion, and wrong. **Convert to man-days first**, then sanity-check: fewer people must mean more days.',
          },
          pose: 'oops',
        },
        { kind: 'see', to: 'tang/math/work-rate', label: { th: 'โจทย์ช่วยกันทำงาน (1/T รวมกัน) ใน Tang', en: 'Working together (adding 1/T) in Tang' } },
      ],
    },

    // ─── Rules of thumb ──────────────────────────────────────────────────────
    {
      id: 'rules-of-thumb',
      title: { th: 'กฎลัดของนักบิน (Rules of Thumb)', en: 'Pilot rules of thumb' },
      summary: {
        th: 'แปลงหน่วยการบิน กฎ 1 ใน 60 จุดเริ่มร่อนลง อัตราลดระดับ ลมขวางแบบหน้าปัดนาฬิกา และรัศมีเลี้ยวมาตรฐาน คิดในหัวได้ไม่ต้องใช้เครื่องคิดเลข',
        en: 'Aviation unit conversions, the 1-in-60 rule, top of descent, rate of descent, the crosswind clock and standard-rate turns: all doable in your head.',
      },
      minutes: 14,
      weight: { th: '2025: แปลง knot→km, 1 in 60 และ NM→km', en: '2025: knots→km, 1-in-60 and NM→km' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ในห้องนักบินไม่มีใครกดเครื่องคิดเลขระหว่างบิน นักบินจึงใช้ **กฎลัด (rules of thumb)** ที่ได้คำตอบใกล้เคียงพอในไม่กี่วินาที ข้อสอบ Basic Knowledge ปี 2025 มีโจทย์แบบนี้หลายข้อ: แปลง knot เป็น km, NM เป็น km และกฎ 1 ใน 60 (1-in-60 rule)',
            en: 'Nobody reaches for a calculator mid-flight, so pilots use **rules of thumb** that get close enough in seconds. The 2025 Basic Knowledge paper had several: knots to km, NM to km, and the 1-in-60 rule.',
          },
        },
        {
          kind: 'table',
          caption: { th: 'ตัวคูณที่ต้องจำ', en: 'Factors to memorise' },
          head: [{ th: 'หน่วย', en: 'Unit' }, { th: 'เท่ากับ', en: 'Equals' }, { th: 'คิดในหัว', en: 'Mental shortcut' }],
          rows: [
            ['1 NM (nautical mile)', '1.852 km', { th: '× 2 แล้วลบ 7.5%', en: '× 2, then minus 7.5%' }],
            ['1 kt (knot)', '1 NM/h = 1.852 km/h', { th: 'เหมือน NM', en: 'same as NM' }],
            ['1 ft', '0.3048 m', { th: 'm ≈ ft × 3 ÷ 10', en: 'm ≈ ft × 3 ÷ 10' }],
            ['1 m', '3.28 ft', { th: 'ft ≈ m × 3 + 10%', en: 'ft ≈ m × 3 + 10%' }],
            ['1 kg', '2.2 lb', { th: 'lb ≈ kg × 2 + 10%', en: 'lb ≈ kg × 2 + 10%' }],
            ['1 US gal', '3.785 L', { th: '≈ 4 ลิตร', en: '≈ 4 litres' }],
            ['°F', '°C × 9/5 + 32', { th: '°C × 2 + 30 (คร่าว ๆ)', en: '°C × 2 + 30 (rough)' }],
          ],
        },
        {
          kind: 'heading',
          text: { th: 'กฎ 1 ใน 60', en: 'The 1-in-60 rule' },
        },
        {
          kind: 'text',
          body: {
            th: 'บินคลาดเส้นทาง **1° = ห่างออกไป 1 NM ทุก ๆ 60 NM** (เพราะ tan 1° ≈ 1/60) ใช้ได้ดีถึงราว 20°\n\n- ระยะหลุดเส้นทาง = มุมคลาด × ระยะทาง ÷ 60\n- มุมคลาด (track error) = ระยะหลุด × 60 ÷ ระยะทางที่บินมา\n- บน DME arc ที่ระยะ D NM ระยะระหว่าง radial 1° ≈ D ÷ 60 NM',
            en: 'Off course by **1° means 1 NM off track for every 60 NM flown** (since tan 1° ≈ 1/60). Good up to about 20°.\n\n- Distance off track = angle × distance ÷ 60\n- Track error = distance off × 60 ÷ distance flown\n- On a DME arc at D NM, 1° of radial ≈ D ÷ 60 NM apart',
          },
        },
        {
          kind: 'heading',
          text: { th: 'ร่อนลง 3°', en: 'The 3° descent' },
        },
        {
          kind: 'figure',
          id: 'tut-descent',
          params: { alt: 30000, gs: 420 },
          caption: {
            th: 'ลองตั้งระดับบิน 35,000 ft ร่อนลงถึง 5,000 ft (ลด 30,000 ft) ได้ TOD ≈ 90 NM และที่ GS 420 kt อัตราลดระดับ ≈ 2,100 ft/min',
            en: 'Losing 30,000 ft gives a top of descent ≈ 90 NM out; at 420 kt groundspeed the rate of descent ≈ 2,100 ft/min.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สองสูตรของแนวร่อน 3°', en: 'Two 3° glide-path rules' },
          expr: '{TOD (NM)} ≈ {Δft} ÷ 1000 × 3   ·   {ROD (ft/min)} ≈ GS × 5',
          vars: [
            { sym: '{Δft}', meaning: { th: 'ความสูงที่ต้องลด', en: 'height to lose' } },
            { sym: 'GS', meaning: { th: 'ความเร็วเทียบพื้น (kt)', en: 'groundspeed in knots' } },
            { sym: '300', meaning: { th: 'แนว 3° ลดราว 300 ft ต่อ 1 NM', en: 'a 3° path loses about 300 ft per NM' } },
          ],
        },
        {
          kind: 'heading',
          text: { th: 'ลมขวางแบบหน้าปัดนาฬิกา', en: 'The crosswind clock' },
        },
        {
          kind: 'figure',
          id: 'tut-crosswind',
          params: { wind: 20, angle: 30 },
          caption: {
            th: 'ค่าจริงคือ V sinθ ส่วนกฎหน้าปัดนาฬิกา (15° = ¼, 30° = ½, 45° = ¾, 60° ขึ้นไป = เต็ม) ให้ค่าใกล้เคียงโดยไม่ต้องจำ sin',
            en: 'The exact value is V sinθ; the clock rule (15° = ¼, 30° = ½, 45° = ¾, 60°+ = all of it) gets close without remembering sines.',
          },
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินที่ FL350 ต้องผ่านจุดหนึ่งที่ความสูง 5,000 ft ใช้กฎ 3 NM ต่อ 1,000 ft ควรเริ่มร่อนลงก่อนถึงจุดนั้นกี่ NM',
            en: 'An aircraft at FL350 must cross a fix at 5,000 ft. Using 3 NM per 1,000 ft, how far before the fix should the descent begin?',
          },
          choices: ['60 NM', '75 NM', '90 NM', '105 NM', '120 NM'],
          answer: 2,
          steps: [
            { th: 'FL350 = 35,000 ft ต้องลด `35,000 − 5,000 = 30,000 ft`', en: 'FL350 = 35,000 ft; height to lose `35,000 − 5,000 = 30,000 ft`.' },
            { th: '`30,000 ÷ 1,000 × 3 = 90 NM` ตอบ C', en: '`30,000 ÷ 1,000 × 3 = 90 NM`. Answer C.' },
          ],
          calc: { got: () => ((35000 - 5000) / 1000) * 3, want: 90 },
        },
        {
          kind: 'example',
          q: {
            th: 'หลังบินมา 45 NM นักบินพบว่าเครื่องอยู่ทางซ้ายของเส้นทาง 3 NM มุมคลาด (track error) ประมาณกี่องศา',
            en: 'After flying 45 NM, a pilot finds the aircraft 3 NM left of the intended track. What is the approximate track error?',
          },
          choices: ['2°', '3°', '4°', '6°', none],
          answer: 2,
          steps: [
            { th: 'กฎ 1 ใน 60: มุมคลาด = ระยะหลุด × 60 ÷ ระยะทาง', en: '1-in-60: track error = distance off × 60 ÷ distance flown.' },
            { th: '`3 × 60 ÷ 45 = 4°` ตอบ C', en: '`3 × 60 ÷ 45 = 4°`. Answer C.' },
          ],
          calc: { got: () => (3 * 60) / 45, want: 4 },
        },
        {
          kind: 'example',
          q: {
            th: 'ทางวิ่ง 09 (มุ่ง 090°) ลมจาก 120° ความเร็ว 20 kt องค์ประกอบลมขวาง (crosswind) เท่าใด',
            en: 'Runway 09 (heading 090°) with wind from 120° at 20 kt. What is the crosswind component?',
          },
          choices: ['5 kt', '10 kt', '17.3 kt', '20 kt', none],
          answer: 1,
          steps: [
            { th: 'มุมระหว่างลมกับทางวิ่ง `120° − 090° = 30°`', en: 'Angle between wind and runway: `120° − 090° = 30°`.' },
            { th: 'ลมขวาง `= 20 × sin 30° = 20 × 0.5 = 10 kt` ตอบ B (17.3 kt คือลมปะทะหน้า = 20 cos 30°)', en: 'Crosswind `= 20 × sin 30° = 20 × 0.5 = 10 kt`. Answer B. (17.3 kt is the headwind, 20 cos 30°.)' },
          ],
          calc: { got: () => 20 * Math.sin(Math.PI / 6), want: 10 },
        },
        {
          kind: 'check',
          q: { th: 'ความเร็ว 150 kt เท่ากับประมาณกี่ km/h', en: 'About how many km/h is 150 kt?' },
          choices: ['240 km/h', '278 km/h', '300 km/h', '324 km/h'],
          answer: 1,
          why: { th: '`150 × 1.852 = 277.8 ≈ 278 km/h` (คิดในหัว: ×2 = 300 แล้วลบ 7.5% ≈ 22)', en: '`150 × 1.852 = 277.8 ≈ 278 km/h`. (In your head: ×2 = 300, minus 7.5% ≈ 22.)' },
          calc: { got: () => 150 * 1.852, want: 278, tol: 0.5 },
        },
        {
          kind: 'check',
          q: { th: 'เลี้ยวอัตรามาตรฐาน (rate one, 3°/s) ที่ TAS 300 kt รัศมีเลี้ยวประมาณเท่าใด', en: 'Roughly what is the radius of a rate-one (3°/s) turn at 300 kt TAS?' },
          choices: ['0.5 NM', '1 NM', '1.5 NM', '3 NM'],
          answer: 2,
          why: {
            th: 'rate one หมุนครบ 360° ใน 2 นาที รัศมี ≈ `TAS ÷ 200 = 300 ÷ 200 = 1.5 NM` (ยิ่งเร็ว รัศมียิ่งกว้าง และมุมเอียงที่ต้องใช้ ≈ TAS/10 + 7)',
            en: 'Rate one takes 2 minutes for 360°; radius ≈ `TAS ÷ 200 = 300 ÷ 200 = 1.5 NM`. (Faster means a wider circle; the bank needed ≈ TAS/10 + 7.)',
          },
          calc: { got: () => 300 / 200, want: 1.5 },
        },
        {
          kind: 'tip',
          body: {
            th: 'จำคู่ไว้: **"1 ใน 60"** สำหรับมุม และ **"3 ต่อพัน, คูณห้า"** สำหรับการร่อนลง ข้อสอบชอบให้ตัวเลือกที่ได้จากการลืมแปลง FL เป็นฟุต (FL350 = 35,000 ft ไม่ใช่ 350 ft)',
            en: 'Remember the pair: **"1 in 60"** for angles, **"3 per thousand, times five"** for descents. Distractors often come from forgetting that FL350 means 35,000 ft, not 350 ft.',
          },
        },
        { kind: 'see', to: 'tang/gk/navigation', label: { th: 'การเดินอากาศและกฎ 1 ใน 60 ใน Tang', en: 'Navigation and the 1-in-60 rule in Tang' } },
      ],
    },

    // ─── Formula sheet ───────────────────────────────────────────────────────
    {
      id: 'formula-sheet',
      title: { th: 'สรุปสูตร 5 กลุ่มที่ออกบ่อย', en: 'The five formula groups' },
      summary: {
        th: 'เวลา-ความเร็ว-ระยะทาง (ความเร็วสัมพัทธ์) ตรีโกณมิติ การทำงาน เลขยกกำลัง-ลอการิทึม และสถิติ-ความน่าจะเป็น รวมไว้ในหน้าเดียวสำหรับทบทวนก่อนสอบ',
        en: 'Time-speed-distance (relative speed), trigonometry, work rate, exponents and logs, statistics and probability: one page to revise before the exam.',
      },
      minutes: 15,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'หน้านี้เป็น **ชีตทบทวน** ใช้ก่อนเข้าห้องสอบ แต่ละกลุ่มมีบทเต็มอยู่ใน Tang ถ้ากลุ่มไหนยังไม่แม่น ให้กดลิงก์ไปเรียนบทนั้น',
            en: 'This page is a **revision sheet** for the night before. Each group has a full lesson in Tang; follow the link for any group that still feels shaky.',
          },
        },
        { kind: 'heading', text: { th: '1. เวลา ความเร็ว ระยะทาง', en: '1. Time, speed, distance' } },
        {
          kind: 'formula',
          expr: 'D = S × T   ·   S_rel = S₁ + S₂ (toward)   ·   S_rel = |S₁ − S₂| {(same way)}',
          vars: [
            { sym: 'D', meaning: { th: 'ระยะทาง', en: 'distance' } },
            { sym: 'S', meaning: { th: 'ความเร็ว', en: 'speed' } },
            { sym: 'T', meaning: { th: 'เวลา', en: 'time' } },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-relative-speed',
          params: { v1: 400, v2: 300, gap: 700 },
          caption: { th: 'บินสวนกัน: ความเร็วรวมกัน 700 kt ห่าง 700 NM จึงพบกันใน 1 ชั่วโมง ลองสลับเป็นบินตามกัน', en: 'Head-on: closing at 700 kt, 700 NM apart, they meet in 1 hour. Switch to chasing and compare.' },
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินใบพัดออกเดินทางด้วยความเร็ว 240 kt หลังจากนั้น 30 นาที เครื่องบินเจ็ตออกจากสนามเดียวกันตามเส้นทางเดียวกันด้วยความเร็ว 400 kt เจ็ตจะไล่ทันหลังจากออกเดินทางกี่นาที',
            en: 'A turboprop departs at 240 kt. Thirty minutes later, a jet departs from the same airport on the same route at 400 kt. How many minutes after its departure will the jet catch up?',
          },
          choices: ['30', '40', '45', '60', '75'],
          answer: 2,
          steps: [
            { th: 'ใบพัดนำไปก่อน `240 × 0.5 = 120 NM`', en: 'Head start: `240 × 0.5 = 120 NM`.' },
            { th: 'บินตามกัน ความเร็วสัมพัทธ์ `400 − 240 = 160 kt`', en: 'Same direction, so relative speed `400 − 240 = 160 kt`.' },
            { th: 'เวลา `120 ÷ 160 = 0.75 h = 45 นาที` ตอบ C', en: 'Time `120 ÷ 160 = 0.75 h = 45 minutes`. Answer C.' },
          ],
          calc: { got: () => ((240 * 0.5) / (400 - 240)) * 60, want: 45 },
        },
        { kind: 'heading', text: { th: '2. ตรีโกณมิติ (ค่าที่ถูกต้อง)', en: '2. Trigonometry (the correct values)' } },
        { kind: 'figure', id: 'tut-trig', params: { angle: 30 } },
        {
          kind: 'table',
          caption: { th: 'ค่ามุมมาตรฐาน', en: 'Standard angles' },
          head: ['', '30°', '45°', '60°'],
          rows: [
            ['sin', '1/2', '√2/2 ≈ 0.707', '√3/2 ≈ 0.866'],
            ['cos', '√3/2 ≈ 0.866', '√2/2 ≈ 0.707', '1/2'],
            ['tan', '1/√3 ≈ 0.577', '1', '√3 ≈ 1.732'],
          ],
        },
        {
          kind: 'tip',
          pose: 'oops',
          body: {
            th: '**ชีตสรุปก็ผิดได้** อินโฟกราฟิกสรุปสูตรคณิตในชุดเอกสารติวเขียนตาราง sin30° = 0, cos30° = 0.2, tan30° = 0 ซึ่งผิดทั้งหมด ค่าที่ถูกอยู่ในตารางข้างบน วิธีตรวจเอง: sin มุมเล็ก → ใหญ่ ต้องเพิ่มจาก 0 ไป 1 และ `sin²θ + cos²θ = 1` เสมอ',
            en: '**Cheat-sheets can be wrong.** The maths infographic in the tutor pack lists sin30° = 0, cos30° = 0.2, tan30° = 0, all incorrect. The right values are in the table above. Self-check: sin rises from 0 to 1 as the angle grows, and `sin²θ + cos²θ = 1` always.',
          },
        },
        { kind: 'heading', text: { th: '3. การทำงาน (ช่วยกันทำ)', en: '3. Work rate (working together)' } },
        {
          kind: 'formula',
          expr: 'T = ab ÷ (a + b)   ·   1/T = 1/T₁ + 1/T₂ + 1/T₃ …',
          vars: [{ sym: 'a, b', meaning: { th: 'เวลาที่แต่ละคนทำคนเดียว', en: 'time each takes alone' } }],
        },
        {
          kind: 'check',
          q: { th: 'ปั๊มเติมน้ำมัน A เติมถังเต็มใน 4 ชั่วโมง ปั๊ม B ใน 12 ชั่วโมง เปิดพร้อมกันจะเต็มในกี่ชั่วโมง', en: 'Fuel pump A fills a tank in 4 hours; pump B takes 12 hours. Running together, how long do they take?' },
          choices: ['2', '3', '6', '8'],
          answer: 1,
          why: { th: '`4 × 12 ÷ (4 + 12) = 48 ÷ 16 = 3` ชั่วโมง (คำตอบต้องน้อยกว่าคนที่เร็วที่สุดเสมอ)', en: '`4 × 12 ÷ (4 + 12) = 48 ÷ 16 = 3` hours. (Together is always faster than the fastest alone.)' },
          calc: { got: () => (4 * 12) / (4 + 12), want: 3 },
        },
        { kind: 'heading', text: { th: '4. เลขยกกำลังและลอการิทึม', en: '4. Exponents and logarithms' } },
        {
          kind: 'table',
          head: [{ th: 'เลขยกกำลัง', en: 'Exponents' }, { th: 'ลอการิทึม', en: 'Logarithms' }],
          rows: [
            ['aᵐ × aⁿ = aᵐ⁺ⁿ', 'log(xy) = log x + log y'],
            ['aᵐ ÷ aⁿ = aᵐ⁻ⁿ', 'log(x/y) = log x − log y'],
            ['(aᵐ)ⁿ = aᵐⁿ', 'log(xᵏ) = k · log x'],
            ['a⁰ = 1 · a⁻ⁿ = 1/aⁿ', 'logₐ(aˣ) = x · logₐ1 = 0'],
          ],
        },
        {
          kind: 'check',
          q: { th: 'ถ้า 3ˣ⁺¹ = 81 แล้ว x เท่ากับเท่าใด', en: 'If 3ˣ⁺¹ = 81, what is x?' },
          choices: ['2', '3', '4', '27'],
          answer: 1,
          why: { th: 'ทำฐานให้เท่ากัน: `81 = 3⁴` ดังนั้น `x + 1 = 4` → `x = 3`', en: 'Make the bases equal: `81 = 3⁴`, so `x + 1 = 4` → `x = 3`.' },
          calc: { got: () => Math.log(81) / Math.log(3) - 1, want: 3, tol: 1e-9 },
        },
        { kind: 'heading', text: { th: '5. สถิติและความน่าจะเป็น', en: '5. Statistics and probability' } },
        {
          kind: 'list',
          items: [
            { th: '**ค่าเฉลี่ย (Mean)** = ผลรวม ÷ จำนวนข้อมูล', en: '**Mean** = sum ÷ count' },
            { th: '**มัธยฐาน (Median)** = ค่าตรงกลางหลังเรียงจากน้อยไปมาก (จำนวนคู่: เฉลี่ย 2 ตัวกลาง)', en: '**Median** = the middle value after sorting (even count: average the middle two)' },
            { th: '**ฐานนิยม (Mode)** = ค่าที่ซ้ำมากที่สุด', en: '**Mode** = the most frequent value' },
            { th: '**ความน่าจะเป็น** `P(E) = n(E) ÷ n(S)` และเหตุการณ์อิสระคูณกัน', en: '**Probability** `P(E) = n(E) ÷ n(S)`; independent events multiply' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'ข้อมูล 4, 7, 7, 9, 13 ค่าเฉลี่ยมากกว่ามัธยฐานเท่าใด', en: 'For the data 4, 7, 7, 9, 13, by how much does the mean exceed the median?' },
          choices: ['0', '1', '2', '3'],
          answer: 1,
          why: { th: 'ค่าเฉลี่ย `40 ÷ 5 = 8` มัธยฐาน (ตัวกลาง) = 7 ต่างกัน 1', en: 'Mean `40 ÷ 5 = 8`; median (middle value) = 7. Difference 1.' },
          calc: { got: () => (4 + 7 + 7 + 9 + 13) / 5 - 7, want: 1 },
        },
        { kind: 'see', to: 'tang/math/statistics', label: { th: 'บทเต็ม: สถิติ (ต่อด้วยบทความน่าจะเป็น)', en: 'Full lesson: statistics (then probability)' } },
      ],
    },
  ],
};
