import type { Subject } from '../../types';

// Tutor · Aptitude drills. The tutor pack lists the drill types of the
// psychologist-run aptitude round (cube folding, clocks, symbol attention,
// turn aircraft, logical grids, number/pattern series, walking the dots,
// mirror images). Each lesson teaches a method with an animated figure, works
// one example and links to the site's practice module for that drill.

const clock = (h: number, m: number) => {
  const a = Math.abs(30 * (h % 12) - 5.5 * m);
  return Math.min(a, 360 - a);
};
const net = (turns: string[]) => {
  const s = turns.reduce((a, t) => a + (t.endsWith('R') ? 1 : -1) * parseInt(t, 10), 0);
  return ((s % 360) + 360) % 360;
};

export const tutorAptitude: Subject = {
  id: 'aptitude',
  title: { th: 'วิธีทำแบบทดสอบความถนัด', en: 'Aptitude drill methods' },
  blurb: {
    th: 'วิธีคิดของแบบทดสอบแต่ละแบบในรอบ Aptitude: พับกล่อง นาฬิกา สแกนสัญลักษณ์ เลี้ยวเครื่องบิน ตารางตรรกะ อนุกรม เดินตามจุด และภาพในกระจก แต่ละบทมีลิงก์ไปฝึกจริง',
    en: 'How to think through each aptitude drill: cube folding, clocks, symbol scanning, turning aircraft, logic grids, series, walking the dots and mirror images. Each lesson links to a real practice module.',
  },
  color: '#ea580c',
  lessons: [
    // ─── Cube folding ──────────────────────────────────────────────────────
    {
      id: 'cube-folding',
      title: { th: 'พับกล่อง (Cube folding)', en: 'Cube folding' },
      summary: {
        th: 'หาด้านตรงข้ามบนแผ่นคลี่ก่อน แล้วตัดตัวเลือกที่มีด้านตรงข้ามอยู่ติดกัน วิธีนี้ตัดตัวเลือกผิดได้เกือบหมดโดยไม่ต้องพับในหัว',
        en: 'Find the opposite faces on the net first, then strike out any option that shows two opposite faces side by side. That removes most wrong options without folding anything in your head.',
      },
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ลูกบาศก์มี 3 คู่ด้านตรงข้าม (Opposite faces) และ **ด้านตรงข้ามไม่มีวันมองเห็นพร้อมกัน** ในภาพกล่องที่เห็น 3 ด้าน กฎหาคู่บนแผ่นคลี่:\n\n- ในแถวตรง ช่องที่ **เว้นกัน 1 ช่อง** เป็นคู่ตรงข้าม (ช่อง 1 กับ 3, 2 กับ 4)\n- ช่องที่ติดกัน (มีขอบร่วม) **ไม่มีวัน** ตรงข้ามกัน\n- แผ่นคลี่ขั้นบันได 3-3: ปลายสุดของแต่ละแถวตรงข้ามกับช่องที่สามของแถวเดียวกัน ที่เหลือจับคู่ตรงกลาง',
            en: 'A cube has three pairs of opposite faces, and **opposite faces are never visible together** in a drawing that shows three faces. Rules for finding pairs on a net:\n\n- In a straight run, faces **one apart** are opposite (1 and 3, 2 and 4)\n- Faces that share an edge are **never** opposite\n- On a 3-3 stair net, each row’s end face is opposite the third face of the same row; the middle faces pair up',
          },
        },
        { kind: 'figure', id: 'tut2-cube-net', caption: { th: 'กดเล่น: คู่ตรงข้ามจะติดสีทีละคู่ ลองสลับแผ่นคลี่ทั้ง 3 แบบ', en: 'Press play: the opposite pairs light up one at a time. Try all three nets.' } },
        {
          kind: 'example',
          q: {
            th: 'แผ่นคลี่รูปกากบาท แถวตั้งเป็นช่อง A-B-C-D จากบนลงล่าง ช่อง E อยู่ซ้ายของ B และช่อง F อยู่ขวาของ B ภาพกล่องข้อใด **เป็นไปไม่ได้**',
            en: 'A cross-shaped net has a column A-B-C-D from top to bottom, with E left of B and F right of B. Which cube view is **impossible**?',
          },
          choices: [
            { th: 'เห็น A, E, B', en: 'Shows A, E, B' },
            { th: 'เห็น B, C, F', en: 'Shows B, C, F' },
            { th: 'เห็น A, C, E', en: 'Shows A, C, E' },
            { th: 'เห็น D, E, C', en: 'Shows D, E, C' },
          ],
          answer: 2,
          steps: [
            { th: 'แถวตรง A-B-C-D: A ↔ C และ B ↔ D', en: 'Straight run A-B-C-D: A ↔ C and B ↔ D.' },
            { th: 'E กับ F อยู่สองข้างของ B จึงตรงข้ามกัน: E ↔ F', en: 'E and F sit on either side of B, so E ↔ F.' },
            { th: 'ข้อ C มี A และ C พร้อมกัน ซึ่งเป็นคู่ตรงข้าม จึงเป็นไปไม่ได้', en: 'Option C shows A and C together, an opposite pair, so it is impossible.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'ในแผ่นคลี่ขั้นบันได 3-3 (แถวบน 1-2-3 แถวล่าง 4-5-6 โดย 4 อยู่ใต้ 3) ด้านใดตรงข้ามกับด้าน 2', en: 'On a 3-3 stair net (top row 1-2-3, bottom row 4-5-6, with 4 under 3), which face is opposite face 2?' },
          choices: ['4', '5', '6', '3'],
          answer: 1,
          why: { th: '1 ↔ 3 และ 4 ↔ 6 (เว้น 1 ช่องในแถวตรง) เหลือ 2 กับ 5 จึงตรงข้ามกัน', en: '1 ↔ 3 and 4 ↔ 6 (one apart in a straight run), which leaves 2 ↔ 5.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'ทำ 2 รอบ: รอบแรกตัดตัวเลือกที่มีคู่ตรงข้ามติดกัน (เร็วมาก) รอบสองค่อยเช็กทิศของลวดลายเฉพาะตัวเลือกที่เหลือ ถ้าเหลือ 2 ตัวเลือกแล้วติด ให้เดาแล้วไปต่อ อย่าเสียเวลาเกิน 40 วินาที',
            en: 'Work in two passes: first strike out options with an opposite pair touching (very fast), then check pattern direction only on what is left. If you are stuck between two, guess and move on; don’t spend more than 40 seconds.',
          },
        },
        { kind: 'practice', mode: 'pro1-box-folding', label: { th: 'ฝึกพับกล่อง (Pro 1)', en: 'Practise box folding (Pro 1)' } },
      ],
    },

    // ─── Clock ─────────────────────────────────────────────────────────────
    {
      id: 'clock',
      title: { th: 'นาฬิกา: มุมเข็มและเวลาในกระจก', en: 'Clocks: hand angles and mirror time' },
      summary: {
        th: 'สูตรเดียวใช้ได้ทุกข้อ: มุม = |30H − 5.5M| และเวลาในกระจก = 11:60 − เวลาจริง',
        en: 'One formula covers every question: angle = |30H − 5.5M|, and mirror time = 11:60 − actual time.',
      },
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'เข็มนาทีเดิน **6° ต่อนาที** (360° ÷ 60) เข็มชั่วโมงเดิน **0.5° ต่อนาที** (30° ต่อชั่วโมง) มุมระหว่างเข็มจึงเปลี่ยน 5.5° ต่อนาที ถ้าได้มุมเกิน 180° ให้เอา 360° ลบ\n\nเวลาในกระจก (กระจกตั้งด้านข้างนาฬิกา): เอา **11:60 ลบเวลาจริง** เช่น 3:40 ในกระจกอ่านได้ 8:20 ถ้าผลเกิน 12 ให้ลบ 12',
            en: 'The minute hand moves **6° per minute** (360° ÷ 60) and the hour hand **0.5° per minute** (30° per hour), so the angle between them changes by 5.5° a minute. If the result is over 180°, take it from 360°.\n\nMirror time (a mirror standing beside the clock): **subtract the real time from 11:60**. 3:40 reads 8:20 in the mirror. If the result is over 12, subtract 12.',
          },
        },
        { kind: 'formula', expr: 'θ = |30H − 5.5M|   ({if} θ > 180°, use 360° − θ)', label: { th: 'มุมระหว่างเข็ม', en: 'Angle between the hands' }, vars: [{ sym: 'H', meaning: { th: 'ชั่วโมง (0–11)', en: 'hour (0–11)' } }, { sym: 'M', meaning: { th: 'นาที', en: 'minutes' } }] },
        { kind: 'figure', id: 'tut2-clock', params: { h: 3, m: 40 }, caption: { th: 'เลื่อนชั่วโมง/นาที แล้วสลับโหมดกระจก เข็มจะไปอยู่ที่เวลาที่เห็นในกระจก', en: 'Move the hour and minute, then switch to mirror mode: the hands jump to the time you would read in the mirror.' } },
        {
          kind: 'example',
          q: { th: 'เวลา 3:40 เข็มยาวกับเข็มสั้นทำมุมกันกี่องศา (มุมเล็ก)', en: 'At 3:40, what is the smaller angle between the hands?' },
          choices: ['120°', '130°', '140°', '230°'],
          answer: 1,
          steps: [
            { th: '`30 × 3 = 90` และ `5.5 × 40 = 220`', en: '`30 × 3 = 90` and `5.5 × 40 = 220`.' },
            { th: '`|90 − 220| = 130°` ไม่เกิน 180° จึงตอบ 130°', en: '`|90 − 220| = 130°`, under 180°, so the answer is 130°.' },
          ],
          calc: { got: () => clock(3, 40), want: 130 },
        },
        {
          kind: 'example',
          q: { th: 'นาฬิกาในกระจกอ่านได้ 4:25 เวลาจริงคือเท่าไร', en: 'A clock seen in a mirror reads 4:25. What is the real time?' },
          choices: ['7:35', '8:35', '7:25', '6:35'],
          answer: 0,
          steps: [
            { th: 'กระจกกลับไปกลับมาได้ ใช้สูตรเดิม: `11:60 − 4:25`', en: 'A mirror works both ways, so use the same rule: `11:60 − 4:25`.' },
            { th: 'นาที `60 − 25 = 35` ชั่วโมง `11 − 4 = 7` → **7:35**', en: 'Minutes `60 − 25 = 35`, hours `11 − 4 = 7` → **7:35**.' },
          ],
          calc: { got: () => 11 * 60 + 60 - (4 * 60 + 25), want: 7 * 60 + 35 },
        },
        {
          kind: 'check',
          q: { th: 'เวลา 9:15 เข็มทั้งสองทำมุมกันกี่องศา', en: 'At 9:15, what angle do the hands make?' },
          choices: ['180°', '172.5°', '187.5°', '165°'],
          answer: 1,
          why: { th: '`|270 − 82.5| = 187.5°` เกิน 180° → `360 − 187.5 = 172.5°` (เข็มสั้นเลย 9 ไปแล้ว 7.5°)', en: '`|270 − 82.5| = 187.5°`, over 180° → `360 − 187.5 = 172.5°` (the hour hand has moved 7.5° past 9).' },
          calc: { got: () => clock(9, 15), want: 172.5 },
        },
        {
          kind: 'tip',
          body: {
            th: 'กับดักที่เจอบ่อย: คิดว่า 9:15 คือ 180° พอดี ลืมว่าเข็มสั้นเดินด้วย ทุก 1 นาทีเข็มสั้นขยับ 0.5°',
            en: 'The common trap: thinking 9:15 is exactly 180° and forgetting the hour hand moves too, 0.5° every minute.',
          },
        },
        { kind: 'practice', mode: 'instrument-reading', label: { th: 'ฝึกอ่านหน้าปัดเครื่องวัด', en: 'Practise reading dials and instruments' } },
      ],
    },

    // ─── Symbol attention ─────────────────────────────────────────────────
    {
      id: 'symbol-attention',
      title: { th: 'สแกนสัญลักษณ์ (Symbol attention)', en: 'Symbol attention' },
      summary: {
        th: 'นับหรือหาสัญลักษณ์เป้าหมายในตารางที่คล้ายกันมาก วัดความเร็วและความแม่น ใช้วิธีสแกนทีละแถวในจังหวะคงที่',
        en: 'Count or find a target symbol in a grid of near-identical symbols. It measures speed and accuracy; scan row by row at a steady pace.',
      },
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'สัญลักษณ์ในแบบทดสอบมักต่างกันแค่ **ขีดเดียว** (เช่น เส้นเต็มกับเส้นขาด) สมองจะอ่านผ่านถ้ามองทั้งตาราง วิธีที่ได้ผล:\n\n- จำ **จุดต่าง** ของเป้าหมาย 1 จุด เช่น “เส้นล่างขาด”\n- สแกน **ทีละแถว ซ้ายไปขวา** ใช้ปลายปากกาชี้\n- รักษาจังหวะคงที่ ช้าแต่ไม่หยุด ดีกว่าเร็วแล้วต้องย้อน\n- ข้อที่ไม่แน่ใจ ข้ามไปก่อน ไม่ย้อนกลับกลางแถว',
            en: 'Test symbols often differ by **a single stroke** (a solid line versus a broken one), and the eye skims over them if you look at the whole grid. What works:\n\n- Memorise **one distinguishing feature** of the target, such as “bottom line broken”\n- Scan **row by row, left to right**, with your pen tip\n- Keep a steady pace: slow and continuous beats fast with back-tracking\n- If unsure, move on; don’t go back mid-row',
          },
        },
        { kind: 'figure', id: 'tut2-symbols', caption: { th: 'เลือกเป้าหมาย ตั้งความเร็ว แล้วดูตัวชี้สแกนทีละช่อง ลองนับเองก่อนดูตัวเลข', en: 'Choose a target and speed, then watch the cursor scan cell by cell. Count yourself before looking at the readout.' } },
        {
          kind: 'example',
          q: {
            th: 'แบบทดสอบมี 96 ช่อง ให้เวลา 60 วินาที ถ้าต้องการสแกนครบทุกช่องพอดี ต้องสแกนอย่างน้อยกี่ช่องต่อวินาที',
            en: 'A grid has 96 cells and you get 60 seconds. How many cells per second must you scan to cover them all?',
          },
          choices: ['1.2', '1.6', '2.0', '0.6'],
          answer: 1,
          steps: [
            { th: '`96 ÷ 60 = 1.6` ช่องต่อวินาที', en: '`96 ÷ 60 = 1.6` cells per second.' },
            { th: 'แปลว่าแถวละ 16 ช่องใช้ 10 วินาที ใช้จังหวะนี้เป็นเป้าตอนฝึก', en: 'So a 16-cell row takes 10 seconds; use that as your practice pace.' },
          ],
          calc: { got: () => 96 / 60, want: 1.6 },
        },
        {
          kind: 'check',
          q: { th: 'วิธีใดเพิ่มความแม่นในการสแกนสัญลักษณ์ได้มากที่สุด', en: 'Which habit improves symbol-scanning accuracy most?' },
          choices: [
            { th: 'มองทั้งตารางพร้อมกันเพื่อหาเร็ว ๆ', en: 'Look at the whole grid at once to spot them fast' },
            { th: 'สแกนทีละแถวด้วยจังหวะคงที่ จำจุดต่างจุดเดียว', en: 'Scan row by row at a steady pace, keying on one feature' },
            { th: 'ย้อนตรวจทุกแถวสองรอบ', en: 'Re-check every row twice' },
            { th: 'สแกนจากล่างขึ้นบน', en: 'Scan bottom to top' },
          ],
          answer: 1,
          why: { th: 'ตาไม่กระโดด จึงไม่ข้ามช่อง และจุดต่างจุดเดียวทำให้ตัดสินใจเร็ว', en: 'Your eyes don’t jump, so no cells are skipped, and one feature makes each decision quick.' },
        },
        { kind: 'tip', body: { th: 'ฝึกวันละ 5 นาทีได้ผลกว่าฝึก 1 ชั่วโมงสัปดาห์ละครั้ง ความเร็วสแกนเป็นทักษะที่ขึ้นกับความสม่ำเสมอ', en: 'Five minutes a day beats an hour once a week: scanning speed comes from regular practice.' } },
        { kind: 'practice', mode: 'pro1-shape-field', label: { th: 'ฝึกหาสัญลักษณ์ (Pro 1 Shape field)', en: 'Practise symbol search (Pro 1 shape field)' } },
      ],
    },

    // ─── Turn aircraft ────────────────────────────────────────────────────
    {
      id: 'turn-aircraft',
      title: { th: 'เลี้ยวเครื่องบิน (Turn aircraft)', en: 'Turn aircraft' },
      summary: {
        th: 'โจทย์ให้คำสั่งเลี้ยวหลายครั้ง เช่น 90R 180L 270R แล้วถามว่าเครื่องหันไปทางไหน หรือต้องเลี้ยวอีกเท่าไร ให้รวมมุม (R บวก L ลบ) แล้ว mod 360',
        en: 'You get a string of turns such as 90R 180L 270R and must say where the aircraft ends up facing, or what turn takes it to a target. Add the angles (R plus, L minus) and take mod 360.',
      },
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'อย่าหมุนเครื่องบินในหัวทีละขั้น ซึ่งช้าและหลงง่าย ให้ **บวกเลข**:\n\n- เลี้ยวขวา (R) = บวก เลี้ยวซ้าย (L) = ลบ\n- รวมทั้งหมดแล้วหาร 360 เอาเศษ (ถ้าติดลบให้บวก 360)\n- ผล 0 = หันทิศเดิม, 90 = หันไปทางขวาของทิศเดิม, 180 = กลับหลัง, 270 = หันไปทางซ้าย\n- ถ้าถามว่า “เลี้ยวซ้ายเท่าไรถึงจะไปถึงทิศ X” ให้เอา (ทิศปัจจุบัน − ทิศ X) mod 360',
            en: 'Don’t rotate the aircraft in your head step by step; that is slow and easy to lose. **Do arithmetic** instead:\n\n- Right (R) = plus, left (L) = minus\n- Add them up and take the remainder after dividing by 360 (add 360 if negative)\n- 0 = original heading, 90 = to the right of it, 180 = reversed, 270 = to the left\n- For “what left turn reaches heading X”, take (current − X) mod 360',
          },
        },
        { kind: 'figure', id: 'tut2-turns', caption: { th: 'เลือกชุดคำสั่ง แล้วดูเครื่องบินหมุนทีละคำสั่ง ผลรวมอยู่ในช่องแสดงผล', en: 'Pick a command set and watch the aircraft turn through each command; the sum is in the readout.' } },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินหันหัวไปทิศเหนือ ได้รับคำสั่ง 270R, 90L, 180L, 90R, 90R ตามลำดับ สุดท้ายหันไปทางใด และต้องเลี้ยวซ้ายอีกกี่องศาจึงหันไปทิศตะวันออก',
            en: 'An aircraft faces north and gets 270R, 90L, 180L, 90R, 90R in order. Where does it end up facing, and what left turn then points it east?',
          },
          choices: [
            { th: 'ใต้ / 90L', en: 'South / 90L' },
            { th: 'ใต้ / 270L', en: 'South / 270L' },
            { th: 'เหนือ / 270L', en: 'North / 270L' },
            { th: 'ตะวันตก / 180L', en: 'West / 180L' },
          ],
          answer: 0,
          steps: [
            { th: '`+270 − 90 − 180 + 90 + 90 = 180` → หันไปทิศใต้', en: '`+270 − 90 − 180 + 90 + 90 = 180` → facing south.' },
            { th: 'จากใต้ (180°) ไปตะวันออก (090°) เลี้ยวซ้าย `180 − 90 = 90°` → 90L', en: 'From south (180°) to east (090°) turning left is `180 − 90 = 90°` → 90L.' },
          ],
          calc: { got: () => net(['270R', '90L', '180L', '90R', '90R']), want: 180 },
        },
        {
          kind: 'check',
          q: { th: 'เริ่มหันทิศเหนือ คำสั่ง 270L, 90R, 180L, 90L สุดท้ายหันไปทางใด', en: 'Starting north, after 270L, 90R, 180L, 90L, which way does the aircraft face?' },
          choices: [{ th: 'เหนือ', en: 'North' }, { th: 'ตะวันออก', en: 'East' }, { th: 'ใต้', en: 'South' }, { th: 'ตะวันตก', en: 'West' }],
          answer: 3,
          why: { th: '`−270 + 90 − 180 − 90 = −450` → `−450 + 720 = 270` = ตะวันตก', en: '`−270 + 90 − 180 − 90 = −450` → `−450 + 720 = 270` = west.' },
          calc: { got: () => net(['270L', '90R', '180L', '90L']), want: 270 },
        },
        { kind: 'tip', body: { th: 'จด R/L เป็นตัวเลข +/− ข้าง ๆ โจทย์ก่อนบวก ลดการบวกผิดเครื่องหมายได้มาก', en: 'Jot each turn as a signed number beside the question before adding; it cuts sign mistakes a lot.' } },
        { kind: 'practice', mode: 'flip-box', label: { th: 'ฝึกการหมุน/พลิกในใจ', en: 'Practise mental turning and flipping' } },
      ],
    },

    // ─── Logical reasoning ───────────────────────────────────────────────
    {
      id: 'logical-reasoning',
      title: { th: 'ตารางตรรกะ (Logical reasoning)', en: 'Logical reasoning grids' },
      summary: {
        th: 'ตาราง 3×3 ที่ขาดช่องสุดท้าย แยกหากฎทีละแกน: กฎแนวนอน 1 ข้อ กฎแนวตั้ง 1 ข้อ แล้วรวมที่ช่องว่าง',
        en: 'A 3×3 grid missing its last cell. Find the rules one axis at a time: one rule across, one rule down, then combine them in the blank.',
      },
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'กฎที่พบบ่อยในตารางสัญลักษณ์:\n\n- **จำนวน** เพิ่ม/ลดทีละเท่ากัน (จุด เส้น มุม)\n- **การหมุน** ทีละ 45° หรือ 90°\n- **รูปทรง/สี** คงที่ในแถว แต่สลับในคอลัมน์\n- **บวก/ลบภาพ**: ช่องที่ 3 = ช่อง 1 รวมช่อง 2 (หรือเอาส่วนที่ซ้ำออก)\n\nดูทีละคุณสมบัติ (จำนวน → ทิศ → รูปทรง → สี) อย่าดูทั้งภาพพร้อมกัน',
            en: 'Common rules in symbol grids:\n\n- **Count** goes up or down by a fixed step (dots, lines, corners)\n- **Rotation** by 45° or 90° each step\n- **Shape or shading** fixed along a row but changing down a column\n- **Overlay**: cell 3 = cell 1 plus cell 2 (or with the shared parts removed)\n\nCheck one property at a time (count → direction → shape → shading), never the whole picture at once.',
          },
        },
        { kind: 'figure', id: 'tut2-grid', caption: { th: 'สลับกฎ ก/ข แล้วดูช่องค่อย ๆ เปิด ช่อง ? เปิดท้ายสุด', en: 'Switch between rule sets and watch the cells appear; the ? opens last.' } },
        {
          kind: 'example',
          q: {
            th: 'ในตาราง 3×3 จำนวนจุดเพิ่มทีละ 1 จากซ้ายไปขวา (1, 2, 3) และลูกศรหมุนตามเข็ม 90° ทุกแถวลงมา แถวบนลูกศรชี้ขึ้น ช่องขวาล่างต้องเป็นแบบใด',
            en: 'In a 3×3 grid, dots go up by one from left to right (1, 2, 3) and the arrow turns 90° clockwise on each row down. The top row’s arrow points up. What goes in the bottom-right cell?',
          },
          choices: [
            { th: '3 จุด ลูกศรชี้ลง', en: '3 dots, arrow down' },
            { th: '3 จุด ลูกศรชี้ขวา', en: '3 dots, arrow right' },
            { th: '2 จุด ลูกศรชี้ลง', en: '2 dots, arrow down' },
            { th: '3 จุด ลูกศรชี้ซ้าย', en: '3 dots, arrow left' },
          ],
          answer: 0,
          steps: [
            { th: 'คอลัมน์ที่ 3 → 3 จุด', en: 'Column 3 → 3 dots.' },
            { th: 'แถวที่ 3 → หมุนจากขึ้น 2 ครั้ง ครั้งละ 90° = 180° → ชี้ลง', en: 'Row 3 → two 90° turns from up = 180° → pointing down.' },
          ],
          calc: { got: () => (2 * 90) % 360, want: 180 },
        },
        {
          kind: 'check',
          q: { th: 'ถ้ากฎคือ “ช่องที่ 3 = ช่อง 1 ซ้อนช่อง 2 โดยเส้นที่ซ้ำกันหายไป” ช่อง 1 มีเส้น | และ — ช่อง 2 มีเส้น — และ / ช่อง 3 มีเส้นอะไร', en: 'If the rule is “cell 3 = cell 1 over cell 2, shared lines vanish”, and cell 1 has | and — while cell 2 has — and /, what does cell 3 have?' },
          choices: ['| —  /', '| /', '—', '| —'],
          answer: 1,
          why: { th: 'เส้น — อยู่ทั้งสองช่องจึงหายไป เหลือ | กับ /', en: 'The — appears in both, so it vanishes, leaving | and /.' },
        },
        { kind: 'tip', body: { th: 'ถ้าหากฎไม่เจอใน 30 วินาที ลองดูแนวทแยง บางชุดใช้กฎทแยงมุม', en: 'If no rule shows up in 30 seconds, try the diagonals: some sets use a diagonal rule.' } },
        { kind: 'practice', mode: 'abstract-matrices', label: { th: 'ฝึกตารางเมทริกซ์', en: 'Practise abstract matrices' } },
      ],
    },

    // ─── Number series / pattern break ───────────────────────────────────
    {
      id: 'number-series',
      title: { th: 'อนุกรมและหาจุดขาดในแบบแผน', en: 'Number series and pattern breaks' },
      summary: {
        th: 'สองแบบที่ออก: อนุกรมตัวเลข (หาผลต่างหลายชั้น) และแถวสัญลักษณ์ที่ซ้ำเป็นชุดแต่มีตัวหายไป 1 ตัว',
        en: 'Two forms come up: number series (look at layers of differences) and a repeating line of symbols with one item missing.',
      },
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**อนุกรมตัวเลข** ลองตามลำดับนี้:\n\n- ผลต่างชั้นที่ 1 (บวก/ลบเท่ากัน)\n- ผลต่างชั้นที่ 2 (ผลต่างเพิ่มขึ้นเท่ากัน)\n- อัตราส่วน (คูณ/หารเท่ากัน)\n- อนุกรมสลับ (ตำแหน่งคี่กับคู่เป็นคนละชุด)\n\n**แถวที่ซ้ำ (Pattern recognition)** หาหน่วยที่ซ้ำ (เช่น A A B C) แล้วตีกรอบทีละชุด ชุดที่สั้นกว่าคนอื่นคือที่มีตัวขาด',
            en: '**Number series** — try in this order:\n\n- First differences (constant add/subtract)\n- Second differences (differences growing steadily)\n- Ratios (constant multiply/divide)\n- Alternating series (odd and even positions form separate series)\n\n**Repeating lines (pattern recognition)**: find the repeating unit (such as A A B C), then box the line one unit at a time. The unit that comes up short holds the missing item.',
          },
        },
        { kind: 'figure', id: 'tut2-pattern', caption: { th: 'กรอบจะเลื่อนทีละชุด ชุดที่เป็นสีส้มคือชุดที่ขาด', en: 'The box steps one unit at a time; the orange one is the unit with the gap.' } },
        {
          kind: 'example',
          q: { th: 'หาตัวถัดไป: 3, 5, 9, 15, 23, ?', en: 'Find the next term: 3, 5, 9, 15, 23, ?' },
          choices: ['31', '33', '35', '29'],
          answer: 1,
          steps: [
            { th: 'ผลต่าง: 2, 4, 6, 8 (เพิ่มทีละ 2)', en: 'Differences: 2, 4, 6, 8 (up by 2).' },
            { th: 'ผลต่างถัดไป 10 → `23 + 10 = 33`', en: 'Next difference 10 → `23 + 10 = 33`.' },
          ],
          calc: { got: () => 23 + 10, want: 33 },
        },
        {
          kind: 'example',
          q: { th: 'หาตัวถัดไป: 2, 10, 4, 20, 8, 40, ?', en: 'Find the next term: 2, 10, 4, 20, 8, 40, ?' },
          choices: ['16', '80', '48', '12'],
          answer: 0,
          steps: [
            { th: 'แยกตำแหน่งคี่: 2, 4, 8 (คูณ 2) และตำแหน่งคู่: 10, 20, 40 (คูณ 2)', en: 'Odd positions: 2, 4, 8 (×2); even positions: 10, 20, 40 (×2).' },
            { th: 'ตัวที่ 7 อยู่ตำแหน่งคี่ → `8 × 2 = 16`', en: 'Term 7 is an odd position → `8 × 2 = 16`.' },
          ],
          calc: { got: () => 8 * 2, want: 16 },
        },
        {
          kind: 'check',
          q: { th: 'แถว 3 3 4 5 3 3 4 5 3 3 5 3 3 4 5 ขาดตัวใด', en: 'The line 3 3 4 5 3 3 4 5 3 3 5 3 3 4 5 is missing which item?' },
          choices: ['3', '4', '5', { th: 'ไม่ขาด', en: 'Nothing is missing' }],
          answer: 1,
          why: { th: 'หน่วยคือ 3 3 4 5 ชุดที่ 3 อ่านได้ 3 3 5 ขาดเลข 4', en: 'The unit is 3 3 4 5; the third unit reads 3 3 5, so a 4 is missing.' },
        },
        { kind: 'tip', body: { th: 'ถ้าตัวเลขโตเร็วมาก ให้ลองอัตราส่วนก่อนผลต่าง ถ้าขึ้นลงสลับกัน ให้ลองแยกคี่-คู่ทันที', en: 'If the numbers grow fast, try ratios before differences. If they zig-zag, split odd and even positions straight away.' } },
        { kind: 'practice', mode: 'pro1-number-series', label: { th: 'ฝึกอนุกรมตัวเลข (Pro 1)', en: 'Practise number series (Pro 1)' } },
      ],
    },

    // ─── Walking the dots ─────────────────────────────────────────────────
    {
      id: 'walking-dots',
      title: { th: 'เดินตามจุด (Walking the dots)', en: 'Walking the dots' },
      summary: {
        th: 'แบบทดสอบประสานสองมือ: ปากกาสองด้ามเดินบนจุดสองแถวพร้อมกันตามจังหวะ แต่ละมืออาจใช้กฎต่างกัน วัดการแบ่งความสนใจ (Multi-tasking)',
        en: 'A two-hand coordination test: two pens step along two rows of dots in time with a beat, and each hand may follow a different rule. It measures divided attention (multi-tasking).',
      },
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ผู้ทดสอบเปิดจังหวะ (เช่น เสียงเมโทรนอม) ทุกจังหวะมือซ้ายแตะจุดถัดไป 1 จุด ส่วนมือขวาอาจแตะ 1 จุด, 2 จุด หรือสลับ 1-2-1-2 สิ่งที่ประเมินคือ **ไม่หลุดจังหวะ** และ **ไม่ข้ามจุด** ไม่ใช่ความเร็ว\n\nวิธีฝึก:\n\n- นับจังหวะออกเสียงเบา ๆ ให้มือตามเสียง\n- ฝึกมือที่กฎยากกว่าทีละข้างก่อน แล้วค่อยรวม\n- ถ้าหลุด ให้หยุดมือนั้น รอจังหวะถัดไปแล้วเริ่มใหม่ อย่ารีบไล่',
            en: 'The examiner sets a beat (such as a metronome). On each beat the left hand moves one dot, while the right hand may move one dot, two dots, or alternate 1-2-1-2. What counts is **staying on the beat** and **not skipping dots**, not speed.\n\nHow to practise:\n\n- Count the beat softly aloud and let your hands follow the sound\n- Practise the harder hand alone first, then combine\n- If you slip, stop that hand, wait for the next beat and restart; don’t rush to catch up',
          },
        },
        { kind: 'figure', id: 'tut2-dots', caption: { th: 'เลือกกฎของมือขวาและจังหวะ แล้วลองใช้นิ้วสองมือตามไปพร้อมกัน', en: 'Pick the right hand’s rule and the beat, then follow along with a finger on each hand.' } },
        {
          kind: 'example',
          q: {
            th: 'กฎ: มือซ้าย 1 จุดต่อจังหวะ มือขวาสลับ 1-2-1-2 เริ่มที่จุดแรกของทั้งสองแถว หลัง 8 จังหวะ มือขวาอยู่ที่จุดที่เท่าไร',
            en: 'Rule: left hand 1 dot per beat, right hand alternates 1-2-1-2. Both start on the first dot. After 8 beats, which dot is the right hand on?',
          },
          choices: ['9', '12', '13', '17'],
          answer: 2,
          steps: [
            { th: '8 จังหวะ = 4 คู่ของ (1 + 2) = `4 × 3 = 12` จุดที่เดินไป', en: '8 beats = 4 pairs of (1 + 2) = `4 × 3 = 12` dots moved.' },
            { th: 'เริ่มที่จุด 1 จึงไปอยู่จุด `1 + 12 = 13`', en: 'Starting on dot 1, it lands on dot `1 + 12 = 13`.' },
          ],
          calc: { got: () => 1 + 4 * (1 + 2), want: 13 },
        },
        {
          kind: 'check',
          q: { th: 'ถ้ามือหนึ่งหลุดจังหวะระหว่างทดสอบ ควรทำอย่างไร', en: 'If one hand slips off the beat during the test, what should you do?' },
          choices: [
            { th: 'เร่งมือนั้นให้ทันทันที', en: 'Speed that hand up to catch up immediately' },
            { th: 'หยุดทั้งสองมือแล้วเริ่มใหม่จากจุดแรก', en: 'Stop both hands and restart from dot one' },
            { th: 'หยุดมือนั้น รอจังหวะถัดไปแล้วเดินต่อ มืออีกข้างเดินตามเดิม', en: 'Pause that hand, rejoin on the next beat, and keep the other hand going' },
            { th: 'ปล่อยมือนั้นไว้ ทำมือเดียวจนจบ', en: 'Leave that hand and finish with one hand' },
          ],
          answer: 2,
          why: { th: 'การไล่ให้ทันมักทำให้ข้ามจุดและลากอีกมือหลุดไปด้วย การรอจังหวะถัดไปเสียแค่ 1 จังหวะ', en: 'Rushing usually skips dots and drags the other hand off too; waiting for the next beat costs only one beat.' },
        },
        { kind: 'tip', body: { th: 'ฝึกที่บ้านด้วยแอปเมโทรนอม 60 ครั้ง/นาที แตะโต๊ะสองมือตามกฎในรูป วันละ 3 นาที', en: 'Practise at home with a metronome app at 60 bpm, tapping the table with both hands using the rules in the figure, three minutes a day.' } },
        { kind: 'practice', mode: 'dot-walking', label: { th: 'ฝึกเดินตามจุด', en: 'Practise walking the dots' } },
      ],
    },

    // ─── Mirror image ─────────────────────────────────────────────────────
    {
      id: 'mirror-image',
      title: { th: 'ภาพในกระจกกับภาพหมุน', en: 'Mirror images and rotations' },
      summary: {
        th: 'โจทย์ให้หารูปที่ “เหมือนรูปต้นแบบแต่หมุน” โดยมีภาพสะท้อนปนมาเป็นตัวหลอก หัวใจคือ ภาพสะท้อนหมุนอย่างไรก็ไม่กลับเป็นต้นฉบับ',
        en: 'You must find the shape that is the original “just rotated”, with mirror images mixed in as decoys. The key fact: no rotation turns a mirror image back into the original.',
      },
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การหมุน (Rotation) รักษา “ความถนัดซ้าย-ขวา” ของรูปไว้ ส่วนการสะท้อน (Reflection) กลับมัน วิธีตรวจเร็ว:\n\n- เลือก **มุมสังเกต 1 จุด** ที่ไม่สมมาตร เช่น ขาสั้นของตัว F\n- เดินรอบรูปตามเข็มนาฬิกา จดลำดับลักษณะ เช่น “ขายาว → ขาสั้น → ขาบน”\n- ถ้าลำดับในตัวเลือก **กลับทิศ** เป็นทวนเข็ม แสดงว่าเป็นภาพสะท้อน',
            en: 'A rotation keeps a shape’s “handedness”; a reflection reverses it. Quick check:\n\n- Pick **one asymmetric feature**, such as the short arm of an F\n- Go round the shape clockwise and note the order of features, e.g. “long arm → short arm → top bar”\n- If an option gives that order **anticlockwise**, it is a mirror image',
          },
        },
        { kind: 'figure', id: 'tut2-mirror', caption: { th: 'สลับระหว่างกระจกกับการหมุน: ตัว F ที่สะท้อนจะไม่มีวันหมุนกลับเป็นตัวเดิม', en: 'Switch between mirrors and rotations: a reflected F can never be turned back into the original.' } },
        {
          kind: 'example',
          q: {
            th: 'ตัวอักษร F หมุน 180° จะเหมือนกับการสะท้อนแบบใดต่อเนื่องกัน',
            en: 'Rotating the letter F by 180° gives the same result as which pair of reflections?',
          },
          choices: [
            { th: 'กระจกตั้ง แล้วกระจกตั้งอีกครั้ง', en: 'A vertical mirror, then a vertical mirror again' },
            { th: 'กระจกตั้ง แล้วกระจกนอน', en: 'A vertical mirror, then a horizontal mirror' },
            { th: 'กระจกนอนครั้งเดียว', en: 'One horizontal mirror' },
            { th: 'กระจกตั้งครั้งเดียว', en: 'One vertical mirror' },
          ],
          answer: 1,
          steps: [
            { th: 'สะท้อนสองครั้งกลับความถนัดสองครั้ง จึงได้ภาพหมุน (ไม่ใช่ภาพสะท้อน)', en: 'Two reflections reverse handedness twice, so the result is a rotation (not a mirror image).' },
            { th: 'กระจกตั้งกลับซ้าย-ขวา กระจกนอนกลับบน-ล่าง รวมกัน = หมุน 180° ส่วนกระจกเดิมสองครั้งได้ตัวเดิม (หมุน 0°)', en: 'The vertical mirror swaps left-right and the horizontal swaps top-bottom: together, a 180° turn. The same mirror twice gives the original (a 0° turn).' },
          ],
          calc: { got: () => 2 * 90, want: 180 },
        },
        {
          kind: 'check',
          q: { th: 'มีรูปตัวเลือก 4 รูป สามรูปเป็นต้นฉบับที่หมุน อีกรูปเป็นภาพในกระจก จะหาภาพในกระจกได้อย่างไรเร็วที่สุด', en: 'Of four options, three are the original rotated and one is a mirror image. What is the fastest way to find the mirror image?' },
          choices: [
            { th: 'หมุนแต่ละรูปในใจจนตั้งตรง', en: 'Rotate each one upright in your head' },
            { th: 'ดูลำดับลักษณะรอบรูปว่าเป็นตามเข็มหรือทวนเข็ม', en: 'Check whether the features go round clockwise or anticlockwise' },
            { th: 'นับจำนวนมุมของรูป', en: 'Count the corners' },
            { th: 'เทียบขนาดรูป', en: 'Compare sizes' },
          ],
          answer: 1,
          why: { th: 'ภาพหมุนมีลำดับเดิม ภาพในกระจกลำดับกลับทิศ ตรวจได้โดยไม่ต้องหมุนในใจ จำนวนมุมและขนาดเท่ากันทุกรูป', en: 'Rotations keep the order; a mirror image reverses it, and you can see this without rotating anything. Corners and size are the same in every option.' },
        },
        { kind: 'tip', body: { th: 'ตัวอักษรอย่าง F, R, G, J เป็นตัวฝึกที่ดีเพราะไม่สมมาตรเลย หยิบตัวอักษรพลาสติกมาหมุนและส่องกระจกจริงสักครั้ง', en: 'Letters like F, R, G and J make good practice because they have no symmetry. Turn a plastic letter round and hold it to a real mirror once.' } },
        { kind: 'practice', mode: 'finding-rotated-shapes', label: { th: 'ฝึกหารูปที่หมุน', en: 'Practise finding rotated shapes' } },
      ],
    },
  ],
};
