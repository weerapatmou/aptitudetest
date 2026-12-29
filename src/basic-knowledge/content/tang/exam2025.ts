import type { Bi, Choice, ExamSet } from '../../types';

// SPTG 2025, recalled. Source: my own notes from the 2025 sitting (Basic
// Knowledge Tang/SPTG_Pilot_Exam_2025_*.pdf), translated to English. The recall
// had many blank choices; those were filled with plausible distractors here.
// Answers and explanations are worked out for this site, not official.

const NOTA: Choice = { th: 'ไม่มีข้อใดถูก', en: 'None of the above' };
const ALL: Choice = { th: 'ถูกทุกข้อ', en: 'All of the above' };

import { researchedNote } from '../researched';

const asOf = (th: string, en: string): Bi => ({
  th: `ข้อมูล ณ ปี 2026 ตรวจสอบอีกครั้งก่อนสอบ · ${th}`,
  en: `As of 2026, check again before the exam · ${en}`,
});
const recalled = (th: string, en: string): Bi => ({
  th: `โจทย์ที่จำมาไม่ครบ: ${th}`,
  en: `Recalled wording was incomplete: ${en}`,
});

const M = (id: string) => `tang/math/${id}`;
const P = (id: string) => `tang/physics/${id}`;
const G = (id: string) => `tang/gk/${id}`;

const g = 10;

export const sptg2025: ExamSet = {
  id: 'sptg2025',
  title: { th: 'SPTG 2025 (ข้อสอบที่จำมา)', en: 'SPTG 2025 (recalled)' },
  blurb: {
    th: 'ข้อสอบรอบ Basic Knowledge ปี 2025 จากบันทึกที่จำมาหลังสอบเอง แปลเป็นภาษาอังกฤษตามแบบข้อสอบจริง: Math 25 · Physics 21 · General & Company Knowledge 37 รวม 83 ข้อ (ราว 1.5 นาทีต่อข้อ)\n\nตัดออก: Physics ข้อ 45–48 (โจทย์จำมาไม่ครบ), GK ข้อ 88–90 (โจทย์อ่านแผนที่ ต้องมีแผนที่จริง) และ Aptitude ข้อ 91–100 (โจทย์ภาพ ฝึกได้ในส่วน Aptitude Test) ช้อยส์ที่จำไม่ได้เติมตัวลวงให้ครบ ข้อที่โจทย์กำกวมมีหมายเหตุบอกว่าตีความอย่างไร\n\nเฉลยและวิธีทำเขียนขึ้นสำหรับเว็บนี้ ไม่ใช่เฉลยทางการ',
    en: 'The 2025 Basic Knowledge paper, from my own notes after the sitting, translated into exam-style English: Math 25 · Physics 21 · General & Company Knowledge 37, 83 questions (about 1.5 minutes each).\n\nLeft out: Physics 45–48 (recall incomplete), GK 88–90 (map reading, needs the real map) and Aptitude 91–100 (visual items; practise them in the Aptitude Test part). Blank choices were filled with plausible distractors, and unclear items carry a note on how they were read.\n\nAnswers and explanations were worked out for this site. They are not official.',
  },
  minutes: 125,
  sections: [
    // ─────────────────────────────── Mathematics ───────────────────────────────
    {
      id: 'math',
      title: { th: 'คณิตศาสตร์ (Mathematics)', en: 'Mathematics' },
      questions: [
        {
          id: 'm1',
          q: { en: 'Which equation has no real solution?', th: 'สมการใดไม่มีคำตอบเป็นจำนวนจริง' },
          choices: ['2x² + 2x + 1 = 0', '5x² + 8x + 3 = 0', '3x² + 8x + 2 = 0', '5x² + 11x + 5 = 0', NOTA],
          answer: 0,
          explain: {
            th: 'ไม่มีคำตอบจริงเมื่อ **ดิสคริมิแนนต์ (discriminant)** `b² − 4ac < 0`\n\n- A: `4 − 8 = −4` < 0 ✔\n- B: `64 − 60 = 4`\n- C: `64 − 24 = 40`\n- D: `121 − 100 = 21`\n\nมีแค่ A ที่ติดลบ ตอบ A',
            en: 'No real roots when the **discriminant** `b² − 4ac < 0`.\n\n- A: `4 − 8 = −4` < 0 ✔\n- B: `64 − 60 = 4`\n- C: `64 − 24 = 40`\n- D: `121 − 100 = 21`\n\nOnly A is negative. Answer A.',
          },
          lesson: M('quadratics'),
          calc: { got: () => 2 * 2 - 4 * 2 * 1, want: -4 },
        },
        {
          id: 'm2',
          q: {
            en: 'A can finish a job in 7.5 days. B can finish the same job in 5 days. If they work together, how many days will the job take?',
            th: 'A ทำงานชิ้นหนึ่งเสร็จใน 7.5 วัน B ทำงานเดียวกันเสร็จใน 5 วัน ถ้าทำพร้อมกันจะเสร็จในกี่วัน',
          },
          choices: ['3', '3.5', '4', '4.5', NOTA],
          answer: 0,
          explain: {
            th: 'สูตรลัด 2 คน: `T = ab / (a + b) = (7.5 × 5) / (7.5 + 5) = 37.5 / 12.5 = 3` วัน\n\nหรือคิดอัตรา: `1/7.5 + 1/5 = 2/15 + 3/15 = 5/15 = 1/3` งานต่อวัน → 3 วัน',
            en: 'Two-worker shortcut: `T = ab / (a + b) = (7.5 × 5) / (7.5 + 5) = 37.5 / 12.5 = 3` days.\n\nOr add rates: `1/7.5 + 1/5 = 2/15 + 3/15 = 1/3` job per day → 3 days.',
          },
          lesson: M('work-rate'),
          calc: { got: () => (7.5 * 5) / (7.5 + 5), want: 3 },
        },
        {
          id: 'm3',
          q: {
            en: 'How many positive integers x satisfy (x − 3)² − |x − 3| < 12?',
            th: 'มีจำนวนเต็มบวก x กี่จำนวนที่ทำให้ (x − 3)² − |x − 3| < 12',
          },
          choices: ['3', '4', '5', '6', NOTA],
          answer: 3,
          explain: {
            th: 'ให้ `u = |x − 3| ≥ 0` เพราะ `(x − 3)² = u²`\n\n`u² − u − 12 < 0 → (u − 4)(u + 3) < 0 → −3 < u < 4` และ u ≥ 0 จึงได้ `|x − 3| < 4`\n\n`−1 < x < 7` จำนวนเต็มบวกคือ 1, 2, 3, 4, 5, 6 รวม **6** จำนวน',
            en: 'Let `u = |x − 3| ≥ 0`, since `(x − 3)² = u²`.\n\n`u² − u − 12 < 0 → (u − 4)(u + 3) < 0 → −3 < u < 4`, and u ≥ 0, so `|x − 3| < 4`.\n\n`−1 < x < 7`: the positive integers are 1–6, so **6** values.',
          },
          lesson: M('absolute-value'),
          calc: {
            got: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => (x - 3) ** 2 - Math.abs(x - 3) < 12).length,
            want: 6,
          },
        },
        {
          id: 'm4',
          q: {
            en: 'Let X = 10100 × 100101, Y = 10101 × 100100 and Z = 10101 × 100101. Which ordering is correct?',
            th: 'ให้ X = 10100 × 100101, Y = 10101 × 100100 และ Z = 10101 × 100101 ข้อใดเรียงลำดับถูกต้อง',
          },
          choices: ['Y < X < Z', 'X < Y < Z', 'Z < Y < X', 'X < Z < Y', NOTA],
          answer: 1,
          explain: {
            th: 'อย่าคูณตรง ๆ ให้ `a = 10100`, `b = 100100`\n\n- `X = a(b + 1) = ab + a`\n- `Y = (a + 1)b = ab + b`\n- `Z = (a + 1)(b + 1) = ab + a + b + 1`\n\nเพราะ a < b จึงได้ `X < Y < Z` ตอบ B',
            en: 'Don’t multiply out. Let `a = 10100`, `b = 100100`.\n\n- `X = a(b + 1) = ab + a`\n- `Y = (a + 1)b = ab + b`\n- `Z = (a + 1)(b + 1) = ab + a + b + 1`\n\nSince a < b, `X < Y < Z`. Answer B.',
          },
          lesson: M('quadratics'),
          calc: { got: () => Number(10100 * 100101 < 10101 * 100100 && 10101 * 100100 < 10101 * 100101), want: 1 },
        },
        {
          id: 'm5',
          q: {
            en: 'In a circle, a central angle of 88° and an inscribed angle x stand on the same arc. Find x.',
            th: 'ในวงกลม มุมที่จุดศูนย์กลาง 88° กับมุมในส่วนโค้ง x รองรับส่วนโค้งเดียวกัน จงหา x',
          },
          choices: ['22°', '33°', '44°', '88°', NOTA],
          answer: 2,
          explain: {
            th: '**มุมในส่วนโค้ง = ครึ่งหนึ่งของมุมที่จุดศูนย์กลาง** ที่รองรับส่วนโค้งเดียวกัน: `x = 88° / 2 = 44°`',
            en: '**An inscribed angle is half the central angle** on the same arc: `x = 88° / 2 = 44°`.',
          },
          note: recalled(
            'ข้อสอบจริงมีรูปวงกลม ที่นี่สมมติว่า 88° คือมุมที่จุดศูนย์กลาง ซึ่งเข้ากับช้อยส์ 22/33/44/88 ที่สุด',
            'the real item had a circle diagram. Here 88° is taken as the central angle, which fits the 22/33/44/88 choices best.',
          ),
          lesson: M('circles'),
          calc: { got: () => 88 / 2, want: 44 },
        },
        {
          id: 'm6',
          q: {
            en: 'Machines x, y and z working together finish a job in 3 hours. Machines x and y together finish the same job in 4 hours. How many hours would machine z take alone?',
            th: 'เครื่อง x, y และ z ทำงานพร้อมกันเสร็จใน 3 ชั่วโมง เครื่อง x และ y ทำด้วยกันเสร็จใน 4 ชั่วโมง ถ้าเครื่อง z ทำคนเดียวจะใช้กี่ชั่วโมง',
          },
          choices: ['12', '6', '8', '10', NOTA],
          answer: 0,
          explain: {
            th: 'คิดเป็นอัตรางานต่อชั่วโมง: `z = (x + y + z) − (x + y) = 1/3 − 1/4 = 1/12` งานต่อชั่วโมง → z ทำคนเดียว **12 ชั่วโมง**',
            en: 'Work in rates per hour: `z = (x + y + z) − (x + y) = 1/3 − 1/4 = 1/12` job per hour → z alone takes **12 hours**.',
          },
          lesson: M('work-rate'),
          calc: { got: () => 1 / (1 / 3 - 1 / 4), want: 12, tol: 1e-9 },
        },
        {
          id: 'm7',
          q: { en: '2025 + 2025 × 0 + 2025 ÷ 2025 = ?', th: '2025 + 2025 × 0 + 2025 ÷ 2025 = ?' },
          choices: ['2025', '1', '2026', '0', NOTA],
          answer: 2,
          explain: {
            th: 'คูณหารก่อนบวกลบ: `2025 × 0 = 0` และ `2025 ÷ 2025 = 1` จึงได้ `2025 + 0 + 1 = 2026`',
            en: 'Multiply and divide before adding: `2025 × 0 = 0` and `2025 ÷ 2025 = 1`, so `2025 + 0 + 1 = 2026`.',
          },
          calc: { got: () => 2025 + 2025 * 0 + 2025 / 2025, want: 2026 },
        },
        {
          id: 'm8',
          q: {
            en: 'Square ABCD is inscribed in a circle of radius 5√2. Find the perimeter of the square.',
            th: 'สี่เหลี่ยมจัตุรัส ABCD แนบในวงกลมรัศมี 5√2 จงหาความยาวรอบรูปของสี่เหลี่ยม',
          },
          choices: ['40', '10', '20', '30', NOTA],
          answer: 0,
          explain: {
            th: 'เส้นทแยงมุมของสี่เหลี่ยมคือเส้นผ่านศูนย์กลาง: `d = 2r = 10√2`\n\nด้าน `s = d / √2 = 10` ความยาวรอบรูป `4s = 40`',
            en: 'The square’s diagonal is the circle’s diameter: `d = 2r = 10√2`.\n\nSide `s = d / √2 = 10`, so the perimeter is `4s = 40`.',
          },
          lesson: M('circles'),
          calc: { got: () => 4 * ((2 * 5 * Math.SQRT2) / Math.SQRT2), want: 40, tol: 1e-9 },
        },
        {
          id: 'm9',
          q: {
            en: 'A rectangular plot has a perimeter of 120 m. One side is 4 m longer than the other. Find its area.',
            th: 'ที่ดินสี่เหลี่ยมผืนผ้ามีความยาวรอบรูป 120 m ด้านหนึ่งยาวกว่าอีกด้าน 4 m จงหาพื้นที่',
          },
          choices: ['896 m²', '840 m²', '900 m²', '960 m²', NOTA],
          answer: 0,
          explain: {
            th: 'กว้าง + ยาว = 120/2 = 60 และยาวกว่า 4: `w + (w + 4) = 60 → w = 28` ยาว 32\n\nพื้นที่ `28 × 32 = 896 m²` (ตัวลวง 900 คือถ้าเป็นจัตุรัส 30 × 30)',
            en: 'Width + length = 120/2 = 60, and one is 4 longer: `w + (w + 4) = 60 → w = 28`, length 32.\n\nArea `28 × 32 = 896 m²`. (900 is the trap: a 30 × 30 square.)',
          },
          lesson: M('word-problems'),
          calc: { got: () => 28 * 32, want: 896 },
        },
        {
          id: 'm10',
          q: {
            en: 'A father is 35 years older than Lisa. In 10 years, the father will be twice Lisa’s age. How old is the father now?',
            th: 'พ่ออายุมากกว่าลิซ่า 35 ปี อีก 10 ปีพ่อจะอายุเป็น 2 เท่าของลิซ่า ปัจจุบันพ่ออายุเท่าไร',
          },
          choices: ['50', '55', '60', '65', NOTA],
          answer: 2,
          explain: {
            th: 'ให้ลิซ่าอายุ L พ่อ = L + 35\n\nอีก 10 ปี: `L + 45 = 2(L + 10) → L + 45 = 2L + 20 → L = 25` พ่ออายุ **60** ปี\n\nตรวจ: อีก 10 ปี พ่อ 70 ลิซ่า 35 ✔',
            en: 'Let Lisa be L, so the father is L + 35.\n\nIn 10 years: `L + 45 = 2(L + 10) → L + 45 = 2L + 20 → L = 25`. The father is **60**.\n\nCheck: in 10 years, 70 and 35 ✔',
          },
          lesson: M('age-word'),
          calc: { got: () => 25 + 35, want: 60 },
        },
        {
          id: 'm11',
          q: { en: 'If x − y = 5 and x + y = 10, then (x² − y²)² = ?', th: 'ถ้า x − y = 5 และ x + y = 10 แล้ว (x² − y²)² = ?' },
          choices: ['2500', '100', '500', '1250', NOTA],
          answer: 0,
          explain: {
            th: 'ผลต่างกำลังสอง: `x² − y² = (x − y)(x + y) = 5 × 10 = 50` ยกกำลังสองได้ `2500` ไม่ต้องหา x, y',
            en: 'Difference of squares: `x² − y² = (x − y)(x + y) = 5 × 10 = 50`, squared gives `2500`. No need to find x and y.',
          },
          lesson: M('quadratics'),
          calc: { got: () => (5 * 10) ** 2, want: 2500 },
        },
        {
          id: 'm12',
          q: { en: 'If f(x) = ||x − 3| − 3|, then [f(5) − f(−5)] / 2 = ?', th: 'ถ้า f(x) = ||x − 3| − 3| แล้ว [f(5) − f(−5)] / 2 = ?' },
          choices: ['−2', '−4', '0', '2', NOTA],
          answer: 0,
          explain: {
            th: 'ถอดค่าสัมบูรณ์จากในออกนอก:\n\n- `f(5) = ||2| − 3| = |2 − 3| = 1`\n- `f(−5) = ||−8| − 3| = |8 − 3| = 5`\n\n`(1 − 5) / 2 = −2`',
            en: 'Work from the inside out:\n\n- `f(5) = ||2| − 3| = |2 − 3| = 1`\n- `f(−5) = ||−8| − 3| = |8 − 3| = 5`\n\n`(1 − 5) / 2 = −2`',
          },
          lesson: M('absolute-value'),
          calc: {
            got: () => {
              const f = (x: number) => Math.abs(Math.abs(x - 3) - 3);
              return (f(5) - f(-5)) / 2;
            },
            want: -2,
          },
        },
        {
          id: 'm13',
          q: { en: 'If f(x) = √(2x) and g(x) = 2x², then g(f(2)) − f(g(2)) = ?', th: 'ถ้า f(x) = √(2x) และ g(x) = 2x² แล้ว g(f(2)) − f(g(2)) = ?' },
          choices: ['4', '2', '6', '8', NOTA],
          answer: 0,
          explain: {
            th: '- `f(2) = √4 = 2` → `g(f(2)) = g(2) = 2 × 4 = 8`\n- `g(2) = 8` → `f(g(2)) = f(8) = √16 = 4`\n\n`8 − 4 = 4`',
            en: '- `f(2) = √4 = 2` → `g(f(2)) = g(2) = 2 × 4 = 8`\n- `g(2) = 8` → `f(g(2)) = f(8) = √16 = 4`\n\n`8 − 4 = 4`',
          },
          lesson: M('functions'),
          calc: {
            got: () => {
              const f = (x: number) => Math.sqrt(2 * x);
              const gg = (x: number) => 2 * x * x;
              return gg(f(2)) - f(gg(2));
            },
            want: 4,
            tol: 1e-9,
          },
        },
        {
          id: 'm14',
          q: {
            en: 'A shirt costs 1,500 baht. It is discounted by 10%, and then 7% VAT is added. How much must be paid?',
            th: 'เสื้อราคา 1,500 บาท ลดราคา 10% แล้วบวกภาษีมูลค่าเพิ่ม (VAT) 7% ต้องจ่ายเท่าไร',
          },
          choices: ['1,350', '1,444.5', '1,250.5', '1,455', NOTA],
          answer: 1,
          explain: {
            th: 'ทำทีละขั้นตามลำดับ: `1500 × 0.90 = 1350` แล้ว `1350 × 1.07 = 1444.5` บาท\n\nอย่ารวม −10% + 7% = −3% แล้วคิดทีเดียว (จะได้ 1455 ผิด)',
            en: 'Apply in order: `1500 × 0.90 = 1350`, then `1350 × 1.07 = 1444.5` baht.\n\nDon’t merge −10% + 7% = −3% (that gives the wrong 1455).',
          },
          lesson: M('percent-interest'),
          calc: { got: () => 1500 * 0.9 * 1.07, want: 1444.5, tol: 1e-6 },
        },
        {
          id: 'm15',
          q: {
            en: 'A population of 66,000,000 decreases by 2% each year. Which expression gives the population after t years?',
            th: 'ประชากร 66,000,000 คน ลดลงปีละ 2% นิพจน์ใดคือจำนวนประชากรหลังผ่านไป t ปี',
          },
          choices: ['66,000,000(0.98)^t', '66,000,000(0.02)^t', '66,000,000(1 − 0.02t)', '66,000,000(0.98t)', NOTA],
          answer: 0,
          explain: {
            th: 'ลดลง 2% ต่อปี = เหลือ 98% ของปีก่อน ทบไปทุกปี: `P = 66,000,000 × (0.98)^t` (การเติบโต/ลดลงแบบเอ็กซ์โพเนนเชียล)',
            en: 'Losing 2% a year leaves 98% of the previous year, compounded each year: `P = 66,000,000 × (0.98)^t` (exponential decay).',
          },
          lesson: M('percent-interest'),
        },
        {
          id: 'm16',
          q: {
            en: 'An initial deposit of 10,000 earns 2.5% simple interest per year. With no further deposits or withdrawals, how much is in the account after 5 years?',
            th: 'ฝากเงินต้น 10,000 ได้ดอกเบี้ยแบบธรรมดา (simple interest) 2.5% ต่อปี ไม่ฝากถอนเพิ่ม หลัง 5 ปีจะมีเงินในบัญชีเท่าไร',
          },
          choices: ['11,250', '11,000', '11,900', '10,250', NOTA],
          answer: 0,
          explain: {
            th: 'ดอกเบี้ยธรรมดา: `A = P(1 + rt) = 10,000 × (1 + 0.025 × 5) = 10,000 × 1.125 = 11,250`',
            en: 'Simple interest: `A = P(1 + rt) = 10,000 × (1 + 0.025 × 5) = 10,000 × 1.125 = 11,250`.',
          },
          lesson: M('percent-interest'),
          calc: { got: () => 10000 * (1 + 0.025 * 5), want: 11250 },
        },
        {
          id: 'm17',
          q: {
            en: 'A sphere of radius ∛3 m has a greater volume than a cube of side 1 m. By how much? (Use π = 3.14.)',
            th: 'ทรงกลมรัศมี ∛3 m มีปริมาตรมากกว่าลูกบาศก์ยาวด้านละ 1 m อยู่เท่าใด (ใช้ π = 3.14)',
          },
          choices: ['11.56 m³', '9.56 m³', '10.56 m³', '12.56 m³', NOTA],
          answer: 0,
          explain: {
            th: '`r³ = (∛3)³ = 3` ปริมาตรทรงกลม `= (4/3)πr³ = (4/3) × 3.14 × 3 = 12.56 m³`\n\nลบลูกบาศก์ `1³ = 1`: `12.56 − 1 = 11.56 m³` (12.56 คือตัวลวง ลืมลบลูกบาศก์)',
            en: '`r³ = (∛3)³ = 3`, so the sphere is `(4/3)πr³ = (4/3) × 3.14 × 3 = 12.56 m³`.\n\nSubtract the cube `1³ = 1`: `12.56 − 1 = 11.56 m³`. (12.56 is the trap: forgetting the cube.)',
          },
          note: recalled(
            'จดไว้ว่า "radius 3" ตามด้วยเครื่องหมาย ∛ ลอย ๆ รัศมี ∛3 เป็นค่าเดียวที่ได้ช้อยส์ 11.56 (ถ้ารัศมี 3 จริงจะได้ 112.04)',
            'the note read "radius 3" with a stray ∛. A radius of ∛3 is the only reading that gives the 11.56 choice (radius 3 would give 112.04).',
          ),
          lesson: M('volume'),
          calc: { got: () => (4 / 3) * 3.14 * 3 - 1, want: 11.56, tol: 1e-9 },
        },
        {
          id: 'm18',
          q: { en: 'A cube has a volume of 343 m³. What is its surface area?', th: 'ลูกบาศก์มีปริมาตร 343 m³ พื้นที่ผิวเท่าใด' },
          choices: ['294 m²', '196 m²', '216 m²', '392 m²', NOTA],
          answer: 0,
          explain: {
            th: 'ด้าน `s = ∛343 = 7 m` พื้นที่ผิว `6s² = 6 × 49 = 294 m²`',
            en: 'Side `s = ∛343 = 7 m`; surface area `6s² = 6 × 49 = 294 m²`.',
          },
          lesson: M('volume'),
          calc: { got: () => 6 * Math.cbrt(343) ** 2, want: 294, tol: 1e-9 },
        },
        {
          id: 'm19',
          q: {
            en: 'An initial deposit P earns an annual interest rate r, compounded once a year. Which expression gives the amount in the account after t years?',
            th: 'ฝากเงินต้น P ได้ดอกเบี้ยทบต้น (compound interest) ปีละ r ทบปีละครั้ง นิพจน์ใดคือเงินในบัญชีหลัง t ปี',
          },
          choices: ['P(1 + r)^t', 'P(1 + rt)', 'P(1 − r)^t', 'Prt', NOTA],
          answer: 0,
          explain: {
            th: 'ทบต้น = ดอกเบี้ยปีนี้ไปงอกดอกต่อปีหน้า คูณ `(1 + r)` ทุกปี: `A = P(1 + r)^t`\n\n`P(1 + rt)` คือดอกเบี้ยธรรมดา, `Prt` คือดอกเบี้ยอย่างเดียว, `(1 − r)^t` คือการลดลง',
            en: 'Compounding multiplies by `(1 + r)` every year: `A = P(1 + r)^t`.\n\n`P(1 + rt)` is simple interest, `Prt` is the interest alone, and `(1 − r)^t` is decay.',
          },
          note: recalled(
            'จำได้แค่ว่าเป็นดอกเบี้ยทบต้นและถามสูตรเงินรวมหลัง t ปี จึงเขียนโจทย์ใหม่แบบทั่วไป',
            'only the idea (compound interest, amount after t years) was remembered, so the item is rewritten in general form.',
          ),
          lesson: M('percent-interest'),
        },
        {
          id: 'm20',
          q: {
            en: 'A data set of 10 values has this frequency table — Value: 75, 78, 86, 90, 95; Frequency: 2, 3, 1, 2, 2. Let x be the mean and y the median. Find |x − y|.',
            th: 'ข้อมูล 10 ค่ามีตารางความถี่ — ค่า: 75, 78, 86, 90, 95 ความถี่: 2, 3, 1, 2, 2 ให้ x เป็นค่าเฉลี่ย และ y เป็นมัธยฐาน จงหา |x − y|',
          },
          choices: ['2', '1', '3', '4', NOTA],
          answer: 0,
          explain: {
            th: 'ผลรวม `= 75×2 + 78×3 + 86 + 90×2 + 95×2 = 150 + 234 + 86 + 180 + 190 = 840` ค่าเฉลี่ย `x = 84`\n\nเรียง: 75, 75, 78, 78, 78, **86**, 90, 90, 95, 95 → ข้อมูลคู่ มัธยฐานคือเฉลี่ยตัวที่ 5 และ 6: `y = (78 + 86)/2 = 82`\n\n`|84 − 82| = 2`',
            en: 'Sum `= 75×2 + 78×3 + 86 + 90×2 + 95×2 = 840`, mean `x = 84`.\n\nSorted: 75, 75, 78, 78, 78, 86, 90, 90, 95, 95. With 10 values the median averages the 5th and 6th: `y = (78 + 86)/2 = 82`.\n\n`|84 − 82| = 2`',
          },
          lesson: M('statistics'),
          calc: { got: () => Math.abs((75 * 2 + 78 * 3 + 86 + 90 * 2 + 95 * 2) / 10 - (78 + 86) / 2), want: 2 },
        },
        {
          id: 'm21',
          q: {
            en: 'Seven numbers are 21, 24, 29, 22, 28, 25 and x. If their mean is 25, find x.',
            th: 'จำนวน 7 จำนวนคือ 21, 24, 29, 22, 28, 25 และ x ถ้าค่าเฉลี่ยเท่ากับ 25 จงหา x',
          },
          choices: ['26', '25', '24', '27', NOTA],
          answer: 0,
          explain: {
            th: 'ผลรวมทั้งหมด `= 7 × 25 = 175` ผลรวม 6 ตัวที่รู้ `= 149` ดังนั้น `x = 175 − 149 = 26`',
            en: 'Total `= 7 × 25 = 175`. The six known numbers sum to `149`, so `x = 175 − 149 = 26`.',
          },
          lesson: M('statistics'),
          calc: { got: () => 7 * 25 - (21 + 24 + 29 + 22 + 28 + 25), want: 26 },
        },
        {
          id: 'm22',
          q: {
            en: 'A lock has 3 number wheels, each showing 1–100. You know the correct code uses the same number on all three wheels (for example 12-12-12). With one random guess of that kind, what is the probability of unlocking it?',
            th: 'กุญแจมีวงล้อตัวเลข 3 วง แต่ละวงหมุนได้ 1–100 รู้ว่ารหัสที่ถูกเป็นเลขเดียวกันทั้ง 3 วง (เช่น 12-12-12) ถ้าสุ่มเดา 1 ครั้งแบบนั้น ความน่าจะเป็นที่จะเปิดได้เท่าใด',
          },
          choices: ['0.01', '0.001', '0.0001', '0.00001', NOTA],
          answer: 0,
          explain: {
            th: 'รหัสแบบ n-n-n มีได้ 100 แบบ (1-1-1 ถึง 100-100-100) และถูกเพียงแบบเดียว: `P = 1/100 = 0.01`\n\nถ้าไม่รู้เลยว่าเป็นเลขซ้ำ ต้องสุ่มจาก `100³ = 1,000,000` แบบ ได้ `0.000001`',
            en: 'There are 100 codes of the form n-n-n (1-1-1 to 100-100-100) and one is right: `P = 1/100 = 0.01`.\n\nWithout knowing the digits repeat, you would pick from `100³ = 1,000,000` settings: `0.000001`.',
          },
          note: {
            th: 'โจทย์กำกวม: ที่นี่ตีความว่ารู้ว่ารหัสเป็นเลขซ้ำทั้ง 3 วง (ตามที่โจทย์บอก) จึงสุ่มจาก 100 แบบ',
            en: 'Ambiguous wording: read here as knowing the code repeats one number on all three wheels (as stated), so the guess is among 100 codes.',
          },
          lesson: M('probability'),
          calc: { got: () => 1 / 100, want: 0.01 },
        },
        {
          id: 'm23',
          q: {
            en: 'The shaded ring (annulus) between two concentric circles has area 12π. The inner radius is 2. Find the outer radius r.',
            th: 'พื้นที่แรเงารูปวงแหวน (annulus) ระหว่างวงกลมร่วมศูนย์ 2 วงเท่ากับ 12π รัศมีวงใน 2 หน่วย จงหารัศมีวงนอก r',
          },
          choices: ['4', '2', '6', '8', NOTA],
          answer: 0,
          explain: {
            th: 'พื้นที่วงแหวน `= π(r² − 2²) = 12π → r² − 4 = 12 → r² = 16 → r = 4`',
            en: 'Ring area `= π(r² − 2²) = 12π → r² − 4 = 12 → r² = 16 → r = 4`.',
          },
          lesson: M('circles'),
          calc: { got: () => Math.sqrt(12 + 4), want: 4 },
        },
        {
          id: 'm24',
          q: {
            en: 'A shop buys x items at 380 baht each. It sells all but y of them at 500 baht each. If the profit is z, which equation is correct?',
            th: 'ร้านค้าซื้อสินค้า x ชิ้น ชิ้นละ 380 บาท ขายได้ทั้งหมดยกเว้น y ชิ้น ในราคาชิ้นละ 500 บาท ถ้ากำไรคือ z สมการใดถูกต้อง',
          },
          choices: ['z = 500(x − y) − 380x', 'z = 500y − 380x', 'z = 500x − 380(x − y)', 'z = 500(y − x) − 380x', NOTA],
          answer: 0,
          explain: {
            th: 'กำไร = รายรับ − ต้นทุน\n\n- รายรับ: ขายได้ `x − y` ชิ้น × 500\n- ต้นทุน: ซื้อมาทั้งหมด x ชิ้น × 380 (ชิ้นที่ขายไม่ได้ก็จ่ายเงินไปแล้ว)\n\n`z = 500(x − y) − 380x`',
            en: 'Profit = revenue − cost.\n\n- Revenue: `x − y` items sold × 500\n- Cost: all x items bought × 380 (unsold items were still paid for)\n\n`z = 500(x − y) − 380x`',
          },
          note: recalled(
            'ประโยคโจทย์จดมาไม่ชัด และช้อยส์ C ซ้ำกับข้ออื่น จึงเรียบเรียงใหม่และเปลี่ยนช้อยส์ C',
            'the wording was unclear and choice C duplicated another, so the stem was rewritten and C replaced.',
          ),
          lesson: M('age-word'),
        },
        {
          id: 'm25',
          q: {
            en: 'A liquid has a density of 3,500 kg/m³. What is the mass of 3,000 cm³ of it?',
            th: 'ของเหลวชนิดหนึ่งมีความหนาแน่น 3,500 kg/m³ ของเหลวนี้ 3,000 cm³ มีมวลเท่าใด',
          },
          choices: ['10.5 kg', '1.05 kg', '3.50 kg', '35.0 kg', NOTA],
          answer: 0,
          explain: {
            th: 'แปลงหน่วยก่อน: `1 m³ = 10⁶ cm³` ดังนั้น `3,000 cm³ = 0.003 m³`\n\n`m = ρV = 3,500 × 0.003 = 10.5 kg`',
            en: 'Convert first: `1 m³ = 10⁶ cm³`, so `3,000 cm³ = 0.003 m³`.\n\n`m = ρV = 3,500 × 0.003 = 10.5 kg`',
          },
          lesson: M('speed-units'),
          calc: { got: () => 3500 * (3000 / 1e6), want: 10.5, tol: 1e-9 },
        },
      ],
    },

    // ─────────────────────────────── Physics ───────────────────────────────────
    {
      id: 'physics',
      title: { th: 'ฟิสิกส์ (Physics)', en: 'Physics' },
      questions: [
        {
          id: 'p26',
          q: { en: 'What is the speed of sound in air at 0 °C?', th: 'อัตราเร็วเสียงในอากาศที่ 0 °C เท่าใด' },
          choices: ['331 m/s', '340 m/s', '320 m/s', '300 m/s', NOTA],
          answer: 0,
          explain: {
            th: '`v ≈ 331 + 0.6T` m/s (T เป็น °C) ที่ 0 °C ได้ **331 m/s** ส่วน 340 m/s คือที่ประมาณ 15 °C',
            en: '`v ≈ 331 + 0.6T` m/s (T in °C). At 0 °C that is **331 m/s**; 340 m/s is roughly 15 °C.',
          },
          lesson: P('sound'),
          calc: { got: () => 331 + 0.6 * 0, want: 331 },
        },
        {
          id: 'p27',
          q: {
            en: 'A 12 V battery feeds two parallel branches. Branch 1 is one bulb rated 15 W, 12 V. Branch 2 is two bulbs rated 5 W, 6 V each, in series. What is the total current drawn from the battery?',
            th: 'แบตเตอรี่ 12 V ต่อวงจร 2 สาขาแบบขนาน สาขาที่ 1 มีหลอด 15 W, 12 V หนึ่งหลอด สาขาที่ 2 มีหลอด 5 W, 6 V สองหลอดต่ออนุกรมกัน กระแสรวมจากแบตเตอรี่เท่าใด',
          },
          choices: ['2.08 A', '4 A', '0.08 A', '2 A', NOTA],
          answer: 0,
          explain: {
            th: 'ทุกหลอดได้แรงดันตามพิกัด จึงทำงานเต็มกำลัง ใช้ `I = P/V`\n\n- สาขา 1: `I₁ = 15/12 = 1.25 A`\n- สาขา 2 (อนุกรม กระแสเท่ากันทั้งสาย): `I₂ = 5/6 ≈ 0.83 A`\n\nกระแสรวม `I₁ + I₂ ≈ 2.08 A`',
            en: 'Each bulb gets its rated voltage, so it runs at its rated power. Use `I = P/V`.\n\n- Branch 1: `I₁ = 15/12 = 1.25 A`\n- Branch 2 (series, same current): `I₂ = 5/6 ≈ 0.83 A`\n\nTotal `I₁ + I₂ ≈ 2.08 A`.',
          },
          note: recalled(
            'ข้อสอบจริงมีรูปวงจรและถาม I₁ กับ I₂ ช้อยส์ที่จำได้เป็นค่ากระแสรวม จึงถามกระแสรวม (I₁ = 1.25 A, I₂ ≈ 0.83 A)',
            'the real item had a diagram and asked for I₁ and I₂. The remembered choices fit the total current, so that is asked here (I₁ = 1.25 A, I₂ ≈ 0.83 A).',
          ),
          lesson: P('circuits'),
          calc: { got: () => 15 / 12 + 5 / 6, want: 2.08, tol: 0.005 },
        },
        {
          id: 'p28',
          q: {
            en: 'A hockey puck slides across the ice and bounces off the board, changing its motion. This example is best used to explain which concept?',
            th: 'ลูกฮอกกี้ไถลบนน้ำแข็งแล้วชนขอบสนาม ทำให้การเคลื่อนที่เปลี่ยนไป ตัวอย่างนี้ใช้อธิบายแนวคิดใดได้ดีที่สุด',
          },
          choices: [
            { th: 'แรงเสียดทาน (Friction)', en: 'Friction' },
            { th: 'โมเมนตัม (Momentum) และการดล', en: 'Momentum (and impulse)' },
            { th: 'โมเมนต์ความเฉื่อย (Moment of inertia)', en: 'Moment of inertia' },
            { th: 'แรงกิริยา = แรงปฏิกิริยา', en: 'Action = reaction' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: 'การชนเปลี่ยนความเร็ว (ทั้งทิศและขนาด) ของลูกฮอกกี้ คือการเปลี่ยน **โมเมนตัม** `Δp = mΔv` ซึ่งเท่ากับการดล `FΔt` ที่ขอบสนามให้\n\nบนน้ำแข็งแรงเสียดทานน้อยมาก จึงไม่ใช่ประเด็นหลัก แรงคู่กิริยา-ปฏิกิริยาก็มีอยู่ แต่ "การเปลี่ยนการเคลื่อนที่" อธิบายด้วยโมเมนตัม',
            en: 'The collision changes the puck’s velocity (direction and size). That is a change in **momentum** `Δp = mΔv`, equal to the impulse `FΔt` from the board.\n\nIce has very little friction, so friction is not the point. The action–reaction pair exists too, but the "change of motion" is described by momentum.',
          },
          note: {
            th: 'โจทย์ที่จำมากำกวม (D ก็พอเถียงได้) ที่นี่เลือกคำตอบที่ตรงกับ "การเคลื่อนที่เปลี่ยน" มากที่สุด',
            en: 'The recalled wording is vague (D can be argued). The answer here is the one that best fits "its motion changes".',
          },
          lesson: P('momentum'),
        },
        {
          id: 'p29',
          q: {
            en: 'A 15 kg object is on a 30° slope. A 50 N force pulls it up the slope, and friction of 10 N opposes the motion. What is the net force? (g = 10 m/s²)',
            th: 'วัตถุมวล 15 kg อยู่บนพื้นเอียง 30° มีแรง 50 N ดึงขึ้นตามพื้นเอียง และแรงเสียดทาน 10 N ต้านการเคลื่อนที่ แรงลัพธ์เท่าใด (g = 10 m/s²)',
          },
          choices: ['32 N', '12 N', '15 N', '25 N', NOTA],
          answer: 2,
          explain: {
            th: '`mg sinθ = 15 × 10 × 0.5 = 75 N` ลงตามพื้นเอียง มากกว่าแรงดึง 50 N วัตถุจึงไถลลง แรงเสียดทานจึงชี้ขึ้น\n\n`ΣF = 75 − 50 − 10 = 15 N` (ลงตามพื้นเอียง)',
            en: '`mg sinθ = 15 × 10 × 0.5 = 75 N` down the slope, more than the 50 N pull, so the block slides down and friction points up.\n\n`ΣF = 75 − 50 − 10 = 15 N` (down the slope).',
          },
          lesson: P('incline'),
          calc: { got: () => 15 * g * Math.sin(Math.PI / 6) - 50 - 10, want: 15, tol: 1e-9 },
        },
        {
          id: 'p30',
          q: { en: 'Newton’s first law states that:', th: 'กฎข้อที่ 1 ของนิวตันกล่าวว่า' },
          choices: [
            { th: 'วัตถุคงสภาพการเคลื่อนที่ จนกว่าจะมีแรงภายนอกมากระทำ', en: 'An object continues in its state of motion unless acted on by an external force.' },
            { th: 'แรงกิริยาเท่ากับแรงปฏิกิริยา', en: 'Action equals reaction.' },
            { th: 'แรงเท่ากับมวลคูณความเร่งในทุกสถานการณ์', en: 'Force equals mass times acceleration in all situations.' },
            { th: 'ความเร่งเพิ่มเมื่อแรงเพิ่ม และลดเมื่อมวลเพิ่ม', en: 'Acceleration increases with force and decreases with mass.' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'ข้อ 1 คือ **ความเฉื่อย (inertia)** ส่วน B คือข้อ 3, D คือความหมายของข้อ 2 (`a = F/m`)',
            en: 'The first law is **inertia**. B is the third law; D describes the second law (`a = F/m`).',
          },
          lesson: P('incline'),
        },
        {
          id: 'p31',
          q: {
            en: 'A 3,000 kg car moving at 50 km/h hits an identical car at rest, and they stick together. What is their speed just after the collision?',
            th: 'รถมวล 3,000 kg วิ่งด้วยอัตราเร็ว 50 km/h ชนรถมวลเท่ากันที่จอดนิ่ง แล้วติดกันไป อัตราเร็วหลังชนเท่าใด',
          },
          choices: ['25 km/h', '12.5 km/h', '50 km/h', '100 km/h', NOTA],
          answer: 0,
          explain: {
            th: 'ชนแบบติดกัน (ไม่ยืดหยุ่นสมบูรณ์) ใช้อนุรักษ์โมเมนตัม: `m × 50 + m × 0 = 2m × v → v = 25 km/h`\n\nไม่ต้องแปลงหน่วย เพราะหน่วยเดียวกันทั้งสองข้าง',
            en: 'A sticking (perfectly inelastic) collision conserves momentum: `m × 50 + m × 0 = 2m × v → v = 25 km/h`.\n\nNo unit conversion needed: the same unit is on both sides.',
          },
          note: recalled('จำได้แค่ "50" ไม่มีหน่วย ที่นี่ใส่ km/h ซึ่งไม่มีผลต่อคำตอบ', 'only "50" was noted, with no unit. km/h is used here; it does not change the answer.'),
          lesson: P('momentum'),
          calc: { got: () => (3000 * 50) / 6000, want: 25 },
        },
        {
          id: 'p32',
          q: {
            en: 'A lamp of weight 50 N hangs from two ropes. The left rope makes 37° with the horizontal ceiling and the right rope makes 53°. Find the tensions T₁ (left) and T₂ (right). (sin 37° = 0.6, cos 37° = 0.8)',
            th: 'โคมไฟหนัก 50 N แขวนด้วยเชือก 2 เส้น เชือกซ้ายทำมุม 37° กับเพดาน (แนวระดับ) เชือกขวาทำมุม 53° จงหาแรงตึง T₁ (ซ้าย) และ T₂ (ขวา) (sin 37° = 0.6, cos 37° = 0.8)',
          },
          choices: ['T₁ = 30 N, T₂ = 40 N', 'T₁ = 40 N, T₂ = 30 N', 'T₁ = T₂ = 30 N', 'T₁ = T₂ = 40 N', NOTA],
          answer: 0,
          explain: {
            th: 'สมดุลแนวระดับ: `T₁ cos37° = T₂ cos53° → 0.8T₁ = 0.6T₂`\n\nสมดุลแนวดิ่ง: `T₁ sin37° + T₂ sin53° = 50 → 0.6T₁ + 0.8T₂ = 50`\n\nแทน `T₂ = 4T₁/3`: `0.6T₁ + 1.0667T₁ = 50 → T₁ = 30 N, T₂ = 40 N`\n\nจำง่าย: 37° + 53° = 90° เชือกตั้งฉากกัน เป็นสามเหลี่ยม 3-4-5 และเชือกที่ชันกว่ารับแรงมากกว่า',
            en: 'Horizontal balance: `T₁ cos37° = T₂ cos53° → 0.8T₁ = 0.6T₂`.\n\nVertical balance: `T₁ sin37° + T₂ sin53° = 50 → 0.6T₁ + 0.8T₂ = 50`.\n\nSubstitute `T₂ = 4T₁/3`: `T₁ = 30 N, T₂ = 40 N`.\n\nShortcut: 37° + 53° = 90°, so the ropes are perpendicular, a 3-4-5 triangle, and the steeper rope carries more.',
          },
          note: {
            th: 'จำได้ว่ามุม 37° กับ 53° แต่ไม่แน่ใจว่าวัดจากเพดานหรือแนวดิ่ง ถ้าวัดจากแนวดิ่ง คำตอบจะสลับเป็น B',
            en: 'The angles 37° and 53° were remembered, but not whether they were from the ceiling or the vertical. Measured from the vertical, the answer flips to B.',
          },
          lesson: P('equilibrium'),
          calc: {
            got: () => {
              const s37 = 0.6;
              const c37 = 0.8;
              const t1 = 50 / (s37 + (c37 / s37) * c37);
              return t1;
            },
            want: 30,
            tol: 1e-9,
          },
        },
        {
          id: 'p33',
          q: {
            en: 'An object is dropped from height h and lands in sand, sinking a distance L before stopping. Assuming constant deceleration in the sand, how long does it take to sink the distance L?',
            th: 'ปล่อยวัตถุจากความสูง h ตกลงบนทรายแล้วจมลงไปเป็นระยะ L จึงหยุด ถ้าความหน่วงในทรายคงที่ ใช้เวลาจมเป็นระยะ L นานเท่าใด',
          },
          choices: ['L/√(2gh)', '√(2L/gh)', 'L√(2/gh)', '2L√(gh)', NOTA],
          answer: 2,
          explain: {
            th: 'ความเร็วตอนกระทบทราย: `v = √(2gh)`\n\nหน่วงคงที่จาก v ถึง 0 ความเร็วเฉลี่ย `= v/2` จึงได้ `t = L / (v/2) = 2L/√(2gh) = L√(2/(gh))`',
            en: 'Speed on hitting the sand: `v = √(2gh)`.\n\nWith constant deceleration from v to 0 the average speed is `v/2`, so `t = L / (v/2) = 2L/√(2gh) = L√(2/(gh))`.',
          },
          lesson: P('kinematics'),
          calc: { got: () => (2 * 0.1) / Math.sqrt(2 * 10 * 5), want: 0.1 * Math.sqrt(2 / (10 * 5)), tol: 1e-12 },
        },
        {
          id: 'p34',
          q: {
            en: 'Object A is thrown straight up and reaches a maximum height of 50 m. Object B reaches 200 m. What is the ratio of their initial speeds, u_A : u_B?',
            th: 'โยนวัตถุ A ขึ้นตรง ๆ ได้ความสูงสูงสุด 50 m วัตถุ B ได้ 200 m อัตราส่วนอัตราเร็วต้น u_A : u_B เท่าใด',
          },
          choices: ['1/4', '1/2', '1/√2', '2', NOTA],
          answer: 1,
          explain: {
            th: 'ที่จุดสูงสุด v = 0: `u² = 2gH → u ∝ √H`\n\n`u_A/u_B = √(50/200) = √(1/4) = 1/2` (ความสูง 4 เท่า ความเร็วต้นแค่ 2 เท่า)',
            en: 'At the top v = 0: `u² = 2gH → u ∝ √H`.\n\n`u_A/u_B = √(50/200) = √(1/4) = 1/2`. (Four times the height needs only twice the speed.)',
          },
          lesson: P('kinematics'),
          calc: { got: () => Math.sqrt(50 / 200), want: 0.5 },
        },
        {
          id: 'p35',
          q: { en: 'A car travels at 12 m/s. How far does it go in 2.5 hours?', th: 'รถวิ่งด้วยอัตราเร็ว 12 m/s ใน 2.5 ชั่วโมงจะได้ระยะทางเท่าใด' },
          choices: ['108 km', '120 km', '96 km', '144 km', NOTA],
          answer: 0,
          explain: {
            th: '`12 m/s × 3.6 = 43.2 km/h` แล้ว `43.2 × 2.5 = 108 km`\n\nหรือ `12 × 9,000 s = 108,000 m`',
            en: '`12 m/s × 3.6 = 43.2 km/h`, then `43.2 × 2.5 = 108 km`.\n\nOr `12 × 9,000 s = 108,000 m`.',
          },
          lesson: P('kinematics'),
          calc: { got: () => (12 * 2.5 * 3600) / 1000, want: 108 },
        },
        {
          id: 'p36',
          q: {
            en: 'A 0.5 kg ball is dropped from 5 m and rebounds to 4.05 m. Find its change in momentum during the bounce. (g = 10 m/s², take upward as positive)',
            th: 'ปล่อยลูกบอลมวล 0.5 kg จากความสูง 5 m กระดอนขึ้นได้สูง 4.05 m จงหาการเปลี่ยนโมเมนตัมขณะกระดอน (g = 10 m/s² ให้ทิศขึ้นเป็นบวก)',
          },
          choices: ['+9.5 kg·m/s (upward)', '−9.5 kg·m/s (downward)', '+0.5 kg·m/s', '+10.5 kg·m/s', NOTA],
          answer: 0,
          explain: {
            th: 'ความเร็วก่อนกระทบ: `√(2 × 10 × 5) = 10 m/s` ลง → `−10`\n\nความเร็วหลังกระดอน: `√(2 × 10 × 4.05) = √81 = 9 m/s` ขึ้น → `+9`\n\n`Δp = m(v₂ − v₁) = 0.5 × (9 − (−10)) = +9.5 kg·m/s` (ทิศขึ้น) ตัวลวง 0.5 มาจากการลืมว่าทิศกลับ',
            en: 'Before impact: `√(2 × 10 × 5) = 10 m/s` down → `−10`.\n\nAfter the bounce: `√(2 × 10 × 4.05) = √81 = 9 m/s` up → `+9`.\n\n`Δp = m(v₂ − v₁) = 0.5 × (9 − (−10)) = +9.5 kg·m/s` (upward). The 0.5 trap comes from ignoring the reversal.',
          },
          note: {
            th: 'ช้อยส์เดิมมีทั้ง 9.5 และ −9.5 ซึ่งขึ้นกับว่าให้ทิศไหนเป็นบวก จึงระบุให้ทิศขึ้นเป็นบวก',
            en: 'The original choices had both 9.5 and −9.5, which depends on the sign convention, so upward is defined as positive here.',
          },
          lesson: P('momentum'),
          calc: { got: () => 0.5 * (Math.sqrt(2 * 10 * 4.05) + Math.sqrt(2 * 10 * 5)), want: 9.5, tol: 1e-9 },
        },
        {
          id: 'p37',
          q: { en: 'A resistor has 24 V across it and 6 A through it. What is its resistance?', th: 'ตัวต้านทานมีความต่างศักย์คร่อม 24 V และกระแสไหลผ่าน 6 A มีความต้านทานเท่าใด' },
          choices: ['4 Ω', '3 Ω', '6 Ω', '12 Ω', NOTA],
          answer: 0,
          explain: { th: 'กฎของโอห์ม: `R = V/I = 24/6 = 4 Ω`', en: 'Ohm’s law: `R = V/I = 24/6 = 4 Ω`.' },
          lesson: P('circuits'),
          calc: { got: () => 24 / 6, want: 4 },
        },
        {
          id: 'p38',
          q: { en: 'A wave travels at 10 m/s with a wavelength of 2 m. What is its frequency?', th: 'คลื่นเคลื่อนที่ด้วยอัตราเร็ว 10 m/s ความยาวคลื่น 2 m มีความถี่เท่าใด' },
          choices: ['20 Hz', '5 Hz', '10 Hz', '0.2 Hz', NOTA],
          answer: 1,
          explain: { th: '`v = fλ → f = v/λ = 10/2 = 5 Hz`', en: '`v = fλ → f = v/λ = 10/2 = 5 Hz`.' },
          lesson: P('waves'),
          calc: { got: () => 10 / 2, want: 5 },
        },
        {
          id: 'p39',
          q: {
            en: 'A 0.5 kg object speeds up from rest to 4 m/s. What is its change in momentum?',
            th: 'วัตถุมวล 0.5 kg เร่งจากหยุดนิ่งจนมีอัตราเร็ว 4 m/s โมเมนตัมเปลี่ยนไปเท่าใด',
          },
          choices: ['2 kg·m/s', '1 kg·m/s', '4 kg·m/s', '8 kg·m/s', NOTA],
          answer: 0,
          explain: { th: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s`', en: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s`.' },
          lesson: P('momentum'),
          calc: { got: () => 0.5 * 4, want: 2 },
        },
        {
          id: 'p40',
          q: {
            en: 'A spring is compressed by a 60 N force and shortens by 0.3 m. What is its spring constant k?',
            th: 'สปริงถูกกดด้วยแรง 60 N หดสั้นลง 0.3 m ค่านิจสปริง k เท่าใด',
          },
          choices: ['200 N/m', '180 N/m', '240 N/m', '300 N/m', NOTA],
          answer: 0,
          explain: { th: 'กฎของฮุก: `F = kx → k = 60/0.3 = 200 N/m`', en: 'Hooke’s law: `F = kx → k = 60/0.3 = 200 N/m`.' },
          lesson: P('springs'),
          calc: { got: () => 60 / 0.3, want: 200, tol: 1e-9 },
        },
        {
          id: 'p41',
          q: {
            en: 'A 1,300 kg car moving at speed v brakes to a complete stop. Which statement is correct?',
            th: 'รถมวล 1,300 kg วิ่งด้วยอัตราเร็ว v แล้วเบรกจนหยุดนิ่ง ข้อใดถูกต้อง',
          },
          choices: [
            { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานความร้อน เป็นกระบวนการไม่อนุรักษ์ (non-conservative)', en: 'Kinetic energy is transformed into thermal energy in a non-conservative process.' },
            { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานกล', en: 'Kinetic energy is transformed into mechanical energy.' },
            { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานศักย์', en: 'Kinetic energy is transformed into potential energy.' },
            { th: 'พลังงานกลอนุรักษ์ทั้งหมดในระบบโดดเดี่ยว', en: 'Mechanical energy is fully conserved in an isolated system.' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'แรงเสียดทานที่ผ้าเบรกเป็น **แรงไม่อนุรักษ์** เปลี่ยนพลังงานจลน์ `½mv²` เป็นความร้อนที่จานเบรกและยาง พลังงานรวมยังอนุรักษ์ แต่พลังงานกลหายไป ถนนราบจึงไม่มีพลังงานศักย์เพิ่ม',
            en: 'Brake friction is a **non-conservative force**: it turns kinetic energy `½mv²` into heat in the brakes and tyres. Total energy is conserved, but mechanical energy is lost. On a level road no potential energy is gained.',
          },
          lesson: P('energy'),
        },
        {
          id: 'p42',
          q: {
            en: 'A driver moving at 10 m/s sees a wall 35 m ahead. It takes 1 s to react before braking. What minimum constant deceleration stops the car in time?',
            th: 'คนขับรถด้วยอัตราเร็ว 10 m/s เห็นกำแพงห่างไป 35 m ใช้เวลาตัดสินใจ 1 วินาทีก่อนเหยียบเบรก ต้องหน่วงอย่างน้อยเท่าใดจึงหยุดทัน',
          },
          choices: ['0.5 m/s²', '1.5 m/s²', '2 m/s²', '3 m/s²', NOTA],
          answer: 2,
          explain: {
            th: 'ช่วงตัดสินใจรถยังวิ่ง 10 m/s: `10 × 1 = 10 m` เหลือระยะเบรก `35 − 10 = 25 m`\n\n`v² = u² − 2as → 0 = 100 − 2a(25) → a = 2 m/s²` (ถ้าลืมเวลาตัดสินใจจะได้ 1.43 ผิด)',
            en: 'During the reaction time the car still moves at 10 m/s: `10 × 1 = 10 m`, leaving `35 − 10 = 25 m` to brake.\n\n`v² = u² − 2as → 0 = 100 − 2a(25) → a = 2 m/s²`. (Forgetting the reaction gives a wrong 1.43.)',
          },
          lesson: P('kinematics'),
          calc: { got: () => 10 ** 2 / (2 * (35 - 10)), want: 2 },
        },
        {
          id: 'p43',
          q: {
            en: 'A toy trolley slides from rest down a frictionless 30° ramp, starting 8 cm above the bottom. What is its speed at the bottom? (g = 10 m/s²)',
            th: 'รถเข็นของเล่นไถลจากหยุดนิ่งลงทางลาดลื่น 30° เริ่มจากความสูง 8 cm เหนือพื้น อัตราเร็วที่ด้านล่างเท่าใด (g = 10 m/s²)',
          },
          choices: ['4√10 m/s', '4/√10 m/s', '√1.6 m/s', '1.6 m/s', NOTA],
          answer: 2,
          explain: {
            th: 'อนุรักษ์พลังงาน `mgh = ½mv²` มวลตัดกัน ไม่ต้องรู้ว่ามีรถเล็กกี่คันอยู่ในรถเข็น และมุม 30° ก็ไม่มีผล\n\n`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s` (ระวังแปลง cm เป็น m)',
            en: 'Energy conservation `mgh = ½mv²`: mass cancels, so the number of toy cars inside doesn’t matter, and neither does the 30° angle.\n\n`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s`. (Convert cm to m.)',
          },
          note: recalled(
            'โจทย์จริงบอกว่าในรถเข็นมีรถเล็ก 15 คันและมีข้อมูลมวลที่จำไม่ได้ ซึ่งไม่มีผลต่อคำตอบเมื่อไม่มีแรงเสียดทาน',
            'the real item mentioned 15 small cars in the trolley and mass details that were not remembered. Without friction they don’t affect the answer.',
          ),
          lesson: P('energy'),
          calc: { got: () => Math.sqrt(2 * 10 * 0.08), want: Math.sqrt(1.6), tol: 1e-12 },
        },
        {
          id: 'p44',
          q: {
            en: 'An object falls from rest from a height of 20 m. How long does it take to hit the ground? (g = 10 m/s²)',
            th: 'วัตถุตกจากหยุดนิ่งที่ความสูง 20 m ใช้เวลาเท่าใดจึงถึงพื้น (g = 10 m/s²)',
          },
          choices: ['2 s', '1 s', '3 s', '4 s', NOTA],
          answer: 0,
          explain: { th: '`h = ½gt² → 20 = 5t² → t = 2 s`', en: '`h = ½gt² → 20 = 5t² → t = 2 s`.' },
          lesson: P('kinematics'),
          calc: { got: () => Math.sqrt((2 * 20) / 10), want: 2 },
        },
        {
          id: 'p49',
          q: {
            en: 'A 20 kg block is on a 30° slope. A 40 N force pulls it up the slope, and a 2 N resistive force opposes the motion. Find the acceleration and the normal force. (g = 10 m/s²)',
            th: 'วัตถุมวล 20 kg อยู่บนพื้นเอียง 30° มีแรง 40 N ดึงขึ้นตามพื้นเอียง และแรงต้าน 2 N ต้านการเคลื่อนที่ จงหาความเร่งและแรงปฏิกิริยาตั้งฉาก (g = 10 m/s²)',
          },
          choices: [
            '2.9 m/s² down the slope, 100√3 N',
            '1.9 m/s² up the slope, 100√3 N',
            '2.9 m/s² down the slope, 100 N',
            '5 m/s² down the slope, 200 N',
            NOTA,
          ],
          answer: 0,
          explain: {
            th: '`mg sinθ = 200 × 0.5 = 100 N` ลง มากกว่าแรงดึง 40 N วัตถุจึงไถลลง แรงต้าน 2 N ชี้ขึ้น\n\n`ΣF = 100 − 40 − 2 = 58 N → a = 58/20 = 2.9 m/s²` (ลง)\n\n`N = mg cosθ = 200 × (√3/2) = 100√3 ≈ 173 N`',
            en: '`mg sinθ = 200 × 0.5 = 100 N` down, more than the 40 N pull, so the block slides down and the 2 N resistance points up.\n\n`ΣF = 100 − 40 − 2 = 58 N → a = 58/20 = 2.9 m/s²` (down).\n\n`N = mg cosθ = 200 × (√3/2) = 100√3 ≈ 173 N`.',
          },
          note: {
            th: 'บันทึกเดิมระบุว่าโจทย์/ช้อยส์ในห้องสอบผิดพลาด (เช่น 28 m/s², 5 N) ที่นี่คำนวณจากข้อมูลที่ให้และเขียนช้อยส์ใหม่',
            en: 'My notes say the paper’s item looked flawed (choices like 28 m/s², 5 N). Here it is solved from the given data with new choices.',
          },
          lesson: P('incline'),
          calc: { got: () => (200 * 0.5 - 40 - 2) / 20, want: 2.9, tol: 1e-9 },
        },
        {
          id: 'p50',
          q: {
            en: 'An object is released from rest on a frictionless slope inclined at π/6 rad. What is its speed after 3 s? (g = 9.81 m/s²)',
            th: 'ปล่อยวัตถุจากหยุดนิ่งบนพื้นเอียงลื่นทำมุม π/6 rad อัตราเร็วหลัง 3 วินาทีเท่าใด (g = 9.81 m/s²)',
          },
          choices: ['9.81 m/s', '12.00 m/s', '14.72 m/s', '16.35 m/s', NOTA],
          answer: 2,
          explain: {
            th: 'π/6 = 30° → `a = g sinθ = 4.905 m/s²` แล้ว `v = at = 4.905 × 3 = 14.715 ≈ 14.72 m/s`',
            en: 'π/6 = 30° → `a = g sinθ = 4.905 m/s²`, then `v = at = 4.905 × 3 = 14.715 ≈ 14.72 m/s`.',
          },
          lesson: P('incline'),
          calc: { got: () => 9.81 * Math.sin(Math.PI / 6) * 3, want: 14.72, tol: 0.01 },
        },
      ],
    },

    // ─────────────────────── General & Company Knowledge ──────────────────────
    {
      id: 'gk',
      title: { th: 'ความรู้ทั่วไปและความรู้องค์กร (General & Company Knowledge)', en: 'General & Company Knowledge' },
      questions: [
        {
          id: 'g51',
          q: { en: 'During a coordinated turn, what is the role of the rudder?', th: 'ขณะเลี้ยวแบบสัมพันธ์ (coordinated turn) หางเสือ (rudder) มีหน้าที่อะไร' },
          choices: [
            { th: 'กันไม่ให้หัวเครื่องตก', en: 'It keeps the nose from dropping.' },
            { th: 'แก้อาการหันหัวผิดทาง (adverse yaw)', en: 'To counter adverse yaw' },
            { th: 'เพิ่มแรงยกระหว่างเลี้ยว', en: 'It increases lift during the turn.' },
            { th: 'ทำให้ปีกกลับมาระดับเองอัตโนมัติ', en: 'It keeps the wings level automatically.' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: 'เมื่อเอียงปีกด้วย aileron ปีกที่ยกขึ้นมีแรงยกและแรงต้านเหนี่ยวนำมากกว่า หัวเครื่องจึงหันไปฝั่งตรงข้ามการเลี้ยว (**adverse yaw**) นักบินเหยียบ rudder ด้านเดียวกับการเลี้ยวเพื่อแก้ ให้ลูกบอลใน slip indicator อยู่กลาง ส่วนการกันหัวตกเป็นหน้าที่ของ elevator',
            en: 'Banking with the ailerons gives the rising wing more lift and more induced drag, so the nose yaws away from the turn (**adverse yaw**). The pilot adds rudder in the direction of the turn to cancel it and keep the slip ball centred. Holding the nose up is the elevator’s job.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'g52',
          q: { en: 'Suvarnabhumi Airport is located mainly in which district?', th: 'ท่าอากาศยานสุวรรณภูมิตั้งอยู่ในอำเภอ/เขตใดเป็นหลัก' },
          choices: ['Bang Phli', 'Lat Krabang', 'Bang Bo', 'King Kaew', NOTA],
          answer: 0,
          explain: {
            th: 'สุวรรณภูมิอยู่ที่ตำบลราชาเทวะ **อำเภอบางพลี จังหวัดสมุทรปราการ** (พื้นที่บางส่วนติดเขตลาดกระบัง กรุงเทพฯ จึงเป็นตัวลวง) King Kaew คือชื่อถนน ไม่ใช่อำเภอ',
            en: 'Suvarnabhumi sits in Racha Thewa subdistrict, **Bang Phli district, Samut Prakan**. Part of the site borders Lat Krabang, Bangkok, which makes that the trap; King Kaew is a road, not a district.',
          },
          lesson: G('geography'),
        },
        {
          id: 'g53',
          q: { en: 'Who is the current Chief Executive Officer (CEO) of Thai Airways International?', th: 'ใครคือประธานเจ้าหน้าที่บริหาร (CEO) ของการบินไทยคนปัจจุบัน' },
          choices: ['Chai Eamsiri', 'Piyasvasti Amranand', 'Sumeth Damrongchaitham', 'Ampon Kittiampon', NOTA],
          answer: 0,
          explain: {
            th: '**ชาย เอี่ยมศิริ** เป็น CEO ตั้งแต่ 1 ก.พ. 2566 ส่วนปิยสวัสดิ์ อัมระนันทน์ เคยเป็นประธานคณะผู้บริหารแผนฟื้นฟู และสุเมธ ดำรงชัยธรรม เป็นอดีตกรรมการผู้อำนวยการใหญ่',
            en: '**Chai Eamsiri** has been CEO since 1 February 2023. Piyasvasti Amranand chaired the rehabilitation plan administrators, and Sumeth Damrongchaitham is a former president.',
          },
          note: researchedNote(
            'คำตอบนี้ถูกสำหรับข้อสอบปี 2025 แต่ CEO เปลี่ยนแล้ว: ชาย เอี่ยมศิริ ถูกให้พ้นตำแหน่ง 2 ต.ค. 2026 และ **วรางคณา ลือโรจน์วงศ์ (Varangkana Luerojvong)** CEO หญิงคนแรก เริ่มงานต้นปี 2027 ถ้าเจอข้อนี้ในปี 2027 ให้ตอบชื่อเธอ',
            'This answer was right for the 2025 paper, but the CEO has since changed: Chai Eamsiri was removed on 2 Oct 2026, and **Varangkana Luerojvong**, the first female CEO, starts in early 2027. If this comes up in 2027, answer with her name.',
          ),
          lesson: G('thai-airways'),
        },
        {
          id: 'g54',
          q: { en: 'In which country is the World Economic Forum’s annual meeting held?', th: 'การประชุมประจำปีของ World Economic Forum (WEF) จัดที่ประเทศใด' },
          choices: ['Switzerland', 'Germany', 'Singapore', 'United Kingdom', NOTA],
          answer: 0,
          explain: {
            th: 'WEF Annual Meeting จัดที่เมือง **ดาวอส (Davos) สวิตเซอร์แลนด์** ทุกเดือนมกราคม (WEF มีสำนักงานใหญ่ที่เจนีวา)',
            en: 'The WEF Annual Meeting is held in **Davos, Switzerland**, every January (the WEF is headquartered in Geneva).',
          },
          note: asOf('ตรวจสถานที่จัดปีที่สอบ', 'check the venue for your exam year'),
          lesson: G('current-affairs'),
        },
        {
          id: 'g55',
          q: { en: 'On what date is International Women’s Day?', th: 'วันสตรีสากล (International Women’s Day) ตรงกับวันที่เท่าใด' },
          choices: ['8 March', '20 February', '25 November', '1 April', NOTA],
          answer: 0,
          explain: {
            th: '**8 มีนาคม** ส่วน 25 พฤศจิกายนคือวันยุติความรุนแรงต่อสตรีสากล',
            en: '**8 March**. 25 November is the International Day for the Elimination of Violence against Women.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 'g56',
          q: { en: 'What is the tropopause?', th: 'โทรโพพอส (tropopause) คืออะไร' },
          choices: [
            { th: 'รอยต่อระหว่างชั้นโทรโพสเฟียร์กับสตราโตสเฟียร์', en: 'The boundary between the troposphere and the stratosphere' },
            { th: 'รอยต่อระหว่างชั้นสตราโตสเฟียร์กับมีโซสเฟียร์', en: 'The boundary between the stratosphere and the mesosphere' },
            { th: 'ชั้นที่มีโอโซนหนาแน่นที่สุด', en: 'The layer with the highest ozone concentration' },
            { th: 'ขอบบนสุดของชั้นเทอร์โมสเฟียร์', en: 'The top of the thermosphere' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'tropopause คือ **รอยต่อระหว่าง troposphere กับ stratosphere** สูงราว 8 km ที่ขั้วโลกถึง 16–18 km ที่เส้นศูนย์สูตร อุณหภูมิหยุดลดลงตรงนี้ และกระแสลมกรด (jet stream) มักอยู่ใกล้ ๆ รอยต่อชั้นถัดไปคือ stratopause',
            en: 'The tropopause is **the boundary between the troposphere and the stratosphere**, about 8 km up at the poles and 16–18 km at the equator. Temperature stops falling there, and jet streams sit nearby. The next boundary up is the stratopause.',
          },
          lesson: G('weather'),
        },
        {
          id: 'g57',
          q: { en: 'A flight from Los Angeles to Japan crosses which ocean?', th: 'เที่ยวบินจากลอสแอนเจลิสไปญี่ปุ่นบินข้ามมหาสมุทรใด' },
          choices: ['Pacific', 'Arctic', 'Atlantic', 'Indian', NOTA],
          answer: 0,
          explain: {
            th: 'ลอสแอนเจลิสอยู่ชายฝั่งตะวันตกของสหรัฐฯ ญี่ปุ่นอยู่ฝั่งตะวันตกของ **มหาสมุทรแปซิฟิก** ซึ่งเป็นมหาสมุทรที่ใหญ่ที่สุด',
            en: 'Los Angeles is on the US west coast and Japan on the far side of the **Pacific**, the largest ocean.',
          },
          lesson: G('geography'),
        },
        {
          id: 'g58',
          q: { en: 'What is Japan’s regional satellite navigation (GNSS) system called?', th: 'ระบบดาวเทียมนำทาง (GNSS) ของญี่ปุ่นชื่ออะไร' },
          choices: ['QZSS', 'JNSS', 'IRNSS', 'BeiDou', NOTA],
          answer: 0,
          explain: {
            th: '**QZSS (Quasi-Zenith Satellite System)** หรือ "มิจิบิกิ" เสริม GPS ในภูมิภาคเอเชีย-โอเชียเนีย ส่วน IRNSS/NavIC เป็นของอินเดีย BeiDou ของจีน GPS ของสหรัฐฯ GLONASS ของรัสเซีย และ Galileo ของยุโรป',
            en: '**QZSS (Quasi-Zenith Satellite System)**, "Michibiki", augments GPS over Asia-Oceania. IRNSS/NavIC is India’s, BeiDou China’s, GPS the USA’s, GLONASS Russia’s and Galileo Europe’s.',
          },
          lesson: G('navigation'),
        },
        {
          id: 'g59',
          q: { en: 'Where was World Expo 2025 held?', th: 'งาน World Expo 2025 จัดที่ใด' },
          choices: ['Riyadh', 'Dubai', 'Osaka', 'Tokyo', NOTA],
          answer: 2,
          explain: {
            th: 'Expo 2025 จัดที่ **โอซาก้า (Osaka) ญี่ปุ่น** เม.ย.–ต.ค. 2025 ส่วน Dubai จัด Expo 2020 และ Riyadh ได้สิทธิ์จัด Expo 2030',
            en: 'Expo 2025 was in **Osaka, Japan** (April–October 2025). Dubai hosted Expo 2020; Riyadh will host Expo 2030.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 'g60',
          q: { en: 'Of these, which is currently Thai Airways’ longest route?', th: 'จากตัวเลือกต่อไปนี้ เส้นทางใดของการบินไทยไกลที่สุดในปัจจุบัน' },
          choices: ['Bangkok–London', 'Bangkok–Copenhagen', 'Bangkok–Los Angeles', 'Bangkok–Oakland', NOTA],
          answer: 0,
          explain: {
            th: 'กรุงเทพฯ–ลอนดอน (ฮีทโธรว์) ราว 9,500 km ไกลกว่าโคเปนเฮเกน (~8,600 km) ส่วนลอสแอนเจลิสและโอ๊คแลนด์เคยบินในอดีตแต่ไม่ได้ทำการบินแล้ว',
            en: 'Bangkok–London (Heathrow) is about 9,500 km, longer than Copenhagen (~8,600 km). Los Angeles and Oakland were flown in the past but are no longer served.',
          },
          note: asOf('เครือข่ายเส้นทางบินเปลี่ยนได้', 'the route network can change'),
          lesson: G('thai-airways'),
        },
        {
          id: 'g61',
          q: { en: 'What was the first airfield in Thailand?', th: 'สนามบินแห่งแรกของประเทศไทยคือสนามบินใด' },
          choices: ['Don Mueang', 'Kamphaeng Saen', 'Sa Pathum airfield', 'Suvarnabhumi', NOTA],
          answer: 2,
          explain: {
            th: 'ปี 2454 มีการบินแสดงครั้งแรกที่สนามม้าสระปทุม (ราชกรีฑาสโมสร) แล้วจัดตั้ง **สนามบินสระปทุม** เปิดใช้ 29 ธ.ค. 2456 นับเป็นสนามบินแห่งแรก ต่อมาพื้นที่คับแคบและน้ำท่วม จึงย้ายไป **ดอนเมือง** ในปี 2457 (ตัวลวงที่พบบ่อย)',
            en: 'The first flight display (1911) was at the Sa Pathum racecourse (Royal Bangkok Sports Club), and the **Sa Pathum airfield** opened there on 29 December 1913, Thailand’s first. It was cramped and flooded, so flying moved to **Don Mueang** in 1914 (the common trap).',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'g62',
          q: { en: 'Why is Jet A-1 preferred over Jet A for cold-weather and long-haul operations?', th: 'ทำไม Jet A-1 จึงเหมาะกว่า Jet A สำหรับการบินในอากาศหนาวและเที่ยวบินระยะไกล' },
          choices: [
            { th: 'จุดเยือกแข็งต่ำกว่า (−47 °C เทียบกับ −40 °C ของ Jet A)', en: 'Its freezing point is lower: −47 °C versus −40 °C for Jet A' },
            { th: 'จุดวาบไฟ (flash point) สูงกว่ามาก', en: 'Its flash point is much higher' },
            { th: 'มีค่าออกเทนสูงกว่า', en: 'It has a higher octane rating' },
            { th: 'ผสมตะกั่วเพื่อกันน้ำแข็ง', en: 'It contains lead to prevent icing' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'Jet A-1 มี **จุดเยือกแข็งสูงสุด −47 °C** ส่วน Jet A (ใช้ในสหรัฐฯ) −40 °C เชื้อเพลิงในถังปีกเย็นจัดที่ระดับ cruise นาน ๆ จึงต้องไม่เป็นวุ้น จุดวาบไฟของทั้งสองใกล้เคียงกัน (~38 °C) ค่าออกเทนและตะกั่วเป็นเรื่องของน้ำมันเครื่องยนต์ลูกสูบ (Avgas)',
            en: 'Jet A-1 has a **maximum freezing point of −47 °C**; Jet A (used in the US) is −40 °C. Fuel in the wing tanks cold-soaks at cruise for hours, so it must not gel. Both have about the same flash point (~38 °C); octane and lead belong to piston-engine Avgas.',
          },
          note: recalled('ช้อยส์เดิมจำได้แค่ "−47 degrees" กับ "Flash point" จึงเติมตัวเลือกให้ครบ', 'only "−47 degrees" and "Flash point" were remembered, so the other choices were added.'),
          lesson: G('aviation-basics'),
        },
        {
          id: 'g63',
          q: { en: 'What is induced drag?', th: 'แรงต้านเหนี่ยวนำ (induced drag) คืออะไร' },
          choices: [
            { th: 'ผลจากการลู่ลมของผิว', en: 'Streamlining of the surface' },
            { th: 'แรงต้านจากรูปทรงและความเรียบของผิวเครื่องบิน', en: 'Drag caused by the shape and smoothness of the aircraft' },
            { th: 'กระแสอากาศปั่นป่วนด้านหลังเครื่องบิน', en: 'Disturbed airflow behind the aircraft' },
            { th: 'แรงต้านที่เกิดเป็นผลพลอยได้จากการสร้างแรงยก', en: 'Drag created as a by-product of producing lift' },
            NOTA,
          ],
          answer: 3,
          explain: {
            th: 'induced drag เกิดจาก **การสร้างแรงยก**: ความดันใต้ปีกสูงกว่าบนปีก อากาศจึงม้วนรอบปลายปีกเป็น wingtip vortex เอียงแรงยกไปข้างหลัง ยิ่งบินช้า/มุมปะทะสูงยิ่งมาก ส่วน B คือ parasite drag (form + skin friction)',
            en: 'Induced drag comes from **producing lift**: high pressure under the wing spills round the tip into wingtip vortices, tilting the lift vector back. It grows at low speed and high angle of attack. B describes parasite drag (form and skin friction).',
          },
          lesson: P('flight-physics'),
        },
        {
          id: 'g64',
          q: { en: 'What do winglets do?', th: 'วิงเล็ต (winglet) ช่วยอะไร' },
          choices: [
            { th: 'ลดแรงต้าน', en: 'Reduce drag' },
            { th: 'ประหยัดเชื้อเพลิงในเที่ยวบินระยะไกล', en: 'Improve fuel efficiency on long-haul flights' },
            { th: 'ลดกระแสวนที่ปลายปีก (wingtip vortices)', en: 'Reduce wingtip vortices' },
            ALL,
            NOTA,
          ],
          answer: 3,
          explain: {
            th: 'winglet ลดความแรงของ **wingtip vortex** → ลด induced drag → ประหยัดเชื้อเพลิง (ราว 3–5% ในเที่ยวบินไกล) ทั้ง 3 ข้อเป็นผลต่อเนื่องกัน จึงถูกทุกข้อ',
            en: 'Winglets weaken **wingtip vortices** → less induced drag → better fuel efficiency (around 3–5% on long flights). The three are one chain of effects, so all are correct.',
          },
          note: {
            th: 'ช้อยส์ที่จำได้ถูกทั้ง 3 ข้อ จึงเพิ่มช้อยส์ "ถูกทุกข้อ"',
            en: 'All three remembered choices are true, so "All of the above" was added.',
          },
          lesson: P('flight-physics'),
        },
        {
          id: 'g65',
          q: { en: 'Which weather condition poses the most immediate danger during takeoff and landing?', th: 'สภาพอากาศใดอันตรายเฉพาะหน้าที่สุดระหว่างวิ่งขึ้นและร่อนลง' },
          choices: [
            { th: 'ลมเฉือน (Wind shear)', en: 'Wind shear' },
            { th: 'ความปั่นป่วนในอากาศแจ่มใส (Clear-air turbulence)', en: 'Clear-air turbulence' },
            { th: 'หมอก (Fog)', en: 'Fog' },
            { th: 'ฝนตกหนัก (Heavy rain)', en: 'Heavy rain' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: '**wind shear** (เช่น microburst ใต้เมฆ Cb) เปลี่ยนลมปะทะเป็นลมส่งท้ายทันที ความเร็วอากาศตกฮวบขณะเครื่องอยู่ต่ำและช้า แทบไม่มีระยะให้แก้ ส่วน CAT เกิดที่ระดับสูง หมอกทำให้ทัศนวิสัยต่ำแต่ไม่ได้ทำให้เครื่องเสียการควบคุมทันที',
            en: '**Wind shear** (e.g. a microburst under a Cb) can swap a headwind for a tailwind in seconds, so airspeed collapses while the aircraft is low and slow, with little room to recover. CAT happens at altitude; fog cuts visibility but doesn’t upset the aircraft.',
          },
          lesson: G('weather'),
        },
        {
          id: 'g66',
          q: { en: 'Which aircraft type in Thai Airways’ current fleet is the largest?', th: 'เครื่องบินแบบใดในฝูงบินปัจจุบันของการบินไทยมีขนาดใหญ่ที่สุด' },
          choices: ['A350-900', 'B777-300ER', 'A330-900', 'B787-10', NOTA],
          answer: 1,
          explain: {
            th: '**Boeing 777-300ER** ยาวราว 74 m และจุผู้โดยสารมากที่สุดในฝูง (A350-900 ยาวราว 67 m) หลังปลด A380 และ B747 แล้ว 777-300ER จึงเป็นลำใหญ่ที่สุด',
            en: 'The **Boeing 777-300ER**, about 74 m long, seats the most in the fleet (the A350-900 is about 67 m). With the A380 and B747 retired, it is the largest type.',
          },
          note: asOf('ฝูงบินเปลี่ยนตามการรับมอบเครื่องใหม่', 'the fleet changes as new aircraft arrive'),
          lesson: G('thai-airways'),
        },
        {
          id: 'g67',
          q: { en: 'When did Thai Airways International begin operations?', th: 'การบินไทยเริ่มดำเนินการ (ก่อตั้ง) เมื่อใด' },
          choices: ['1 May 1960', '1 May 1961', '1 May 1962', '1 May 1963', NOTA],
          answer: 0,
          explain: {
            th: 'การบินไทยเริ่มทำการบินและถือเป็นวันก่อตั้ง **1 พฤษภาคม 2503 (1960)** เป็นการร่วมทุนระหว่างบริษัทเดินอากาศไทย (บดท.) กับ SAS (บริษัทจดทะเบียนตั้งแต่ ส.ค. 1959)',
            en: 'THAI began flying on **1 May 1960**, its founding date, as a joint venture between Thai Airways Company and SAS (the company was registered in August 1959).',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 'g68',
          q: { en: 'Which of these airlines is NOT currently a member of Star Alliance?', th: 'สายการบินใดต่อไปนี้ไม่ได้เป็นสมาชิก Star Alliance ในปัจจุบัน' },
          choices: ['Brussels Airlines', 'Swiss International Air Lines', 'SAS', 'Turkish Airlines', NOTA],
          answer: 2,
          explain: {
            th: '**SAS** เคยเป็น 1 ใน 5 สมาชิกผู้ก่อตั้ง Star Alliance (ปี 1997 ร่วมกับการบินไทย) แต่ออกเมื่อ 31 ส.ค. 2024 และย้ายไป SkyTeam ส่วน Brussels, SWISS และ Turkish ยังเป็นสมาชิก',
            en: '**SAS** was one of the five founders of Star Alliance (1997, with THAI) but left on 31 August 2024 and moved to SkyTeam. Brussels, SWISS and Turkish are still members.',
          },
          note: asOf('สมาชิกพันธมิตรเปลี่ยนได้', 'alliance membership can change'),
          lesson: G('thai-airways'),
        },
        {
          id: 'g69',
          q: {
            en: 'A flight departs Thailand at 08:00 local time (UTC+7) and lands in London (UTC+0) 12 hours later. What is the local arrival time in London?',
            th: 'เที่ยวบินออกจากไทยเวลา 08:00 น. ตามเวลาท้องถิ่น (UTC+7) ถึงลอนดอน (UTC+0) หลังจากนั้น 12 ชั่วโมง ถึงลอนดอนเวลาท้องถิ่นเท่าใด',
          },
          choices: ['13:00', '20:00', '02:00', '22:00', NOTA],
          answer: 0,
          explain: {
            th: 'แปลงเป็น UTC ก่อน: `08:00 − 7 = 01:00 {UTC}` บวกเวลาบิน 12 ชม. → `13:00 {UTC}` = **13:00 ที่ลอนดอน**\n\nทางลัด: ไทยเร็วกว่าลอนดอน 7 ชม. → `08:00 + 12 − 7 = 13:00` (ถ้าฤดูร้อน ลอนดอนเป็น UTC+1 จะเป็น 14:00)',
            en: 'Go via UTC: `08:00 − 7 = 01:00 {UTC}`, plus 12 h → `13:00 {UTC}` = **13:00 in London**.\n\nShortcut: Thailand is 7 h ahead, so `08:00 + 12 − 7 = 13:00`. (In British Summer Time, UTC+1, it would be 14:00.)',
          },
          lesson: G('time-zones'),
          calc: { got: () => (8 - 7 + 12 + 24) % 24, want: 13 },
        },
        {
          id: 'g70',
          q: { en: 'What does the body mainly sense to control the rate and depth of breathing?', th: 'ร่างกายใช้อะไรเป็นหลักในการควบคุมอัตราและความลึกของการหายใจ' },
          choices: [
            { th: 'ไนโตรเจน', en: 'Nitrogen' },
            { th: 'ความดันบรรยากาศ', en: 'Pressure' },
            { th: 'ระดับคาร์บอนไดออกไซด์ที่สูงขึ้น', en: 'A high concentration of carbon dioxide' },
            { th: 'คาร์บอนมอนอกไซด์', en: 'Carbon monoxide' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: 'ตัวรับสารเคมีที่ก้านสมองไวต่อ **CO₂ (และความเป็นกรดในเลือด)** มากที่สุด CO₂ สูงจึงกระตุ้นให้หายใจแรงขึ้น นี่คือเหตุที่ภาวะขาดออกซิเจน (hypoxia) อันตราย: O₂ ต่ำไม่กระตุ้นให้รู้สึกหายใจไม่ทัน',
            en: 'Chemoreceptors in the brainstem respond mainly to **CO₂ (and blood acidity)**, so rising CO₂ drives breathing. That is why hypoxia is dangerous: low O₂ alone gives little feeling of breathlessness.',
          },
          lesson: G('aeromedical'),
        },
        {
          id: 'g71',
          q: { en: 'Which statement about the Tropic of Cancer is correct?', th: 'ข้อใดถูกต้องเกี่ยวกับเส้นทรอปิกออฟแคนเซอร์ (Tropic of Cancer)' },
          choices: [
            { th: 'อยู่ที่ละติจูด 23.5° ใต้', en: 'It lies at 23.5° south latitude.' },
            { th: 'ผ่านเส้นศูนย์สูตร', en: 'It passes through the Equator.' },
            { th: 'เป็นแนวเหนือสุดที่ดวงอาทิตย์ตั้งฉากเหนือศีรษะได้', en: 'It is the northernmost latitude where the Sun can be directly overhead.' },
            { th: 'คือเส้นเมริเดียนแรก', en: 'It is the Prime Meridian.' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: 'Tropic of Cancer อยู่ **23.5° เหนือ** ดวงอาทิตย์ตั้งฉากตรงนี้ราว 21 มิ.ย. (ครีษมายัน) ส่วน 23.5° ใต้คือ Tropic of Capricorn เส้นนี้ผ่านภาคเหนือของเมียนมา ลาว และจีนตอนใต้ (ไทยอยู่ใต้เส้นนี้ทั้งประเทศ)',
            en: 'The Tropic of Cancer lies at **23.5° N**; the Sun is overhead there around 21 June. 23.5° S is the Tropic of Capricorn. The line crosses northern Myanmar, Laos and southern China; all of Thailand lies south of it.',
          },
          lesson: G('geography'),
        },
        {
          id: 'g72',
          q: { en: 'Which coordinates are closest to Thailand?', th: 'พิกัดใดใกล้ประเทศไทยที่สุด' },
          choices: ['10° N, 80° E', '15° N, 100° E', '5° S, 100° E', '20° S, 120° E', NOTA],
          answer: 1,
          explain: {
            th: 'ไทยอยู่ราว **ละติจูด 5°37′–20°27′ เหนือ ลองจิจูด 97°22′–105°37′ ตะวันออก** กรุงเทพฯ ราว 13.7° N, 100.5° E จึงใกล้ 15° N, 100° E ที่สุด ส่วน 10° N, 80° E อยู่ใกล้ศรีลังกา/อินเดียใต้ และละติจูดใต้คืออินโดนีเซีย/ออสเตรเลีย',
            en: 'Thailand spans about **5°37′–20°27′ N and 97°22′–105°37′ E**; Bangkok is near 13.7° N, 100.5° E, so 15° N, 100° E is closest. 10° N, 80° E is near Sri Lanka/south India, and the southern latitudes are Indonesia/Australia.',
          },
          note: recalled('ช้อยส์ A จำลองจิจูดไม่ได้ จึงใส่ค่าใหม่', 'the longitude in choice A was not remembered, so a new value was used.'),
          lesson: G('geography'),
        },
        {
          id: 'g73',
          q: { en: 'What triggered the 1997 Asian financial crisis (the “Tom Yum Kung” crisis)?', th: 'อะไรเป็นชนวนวิกฤตการเงินเอเชียปี 2540 (วิกฤตต้มยำกุ้ง)' },
          choices: [
            { th: 'แรงกดดันต่อค่าเงินบาทที่ผูกไว้กับดอลลาร์ (ระบบอัตราแลกเปลี่ยนคงที่)', en: 'Speculative pressure on the baht’s fixed (pegged) exchange rate' },
            { th: 'การทุจริตคอร์รัปชันเพียงอย่างเดียว', en: 'Corruption alone' },
            { th: 'การใช้ระบบลอยตัวตั้งแต่แรก', en: 'A floating exchange rate from the start' },
            { th: 'การให้กู้ของ IMF', en: 'IMF lending' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'ไทยผูกค่าบาทไว้ราว 25 บาท/ดอลลาร์ ขณะที่กู้เงินต่างประเทศระยะสั้นมากและขาดดุลบัญชีเดินสะพัด นักเก็งกำไรโจมตีค่าเงิน ทุนสำรองหมด จนต้อง **ลอยตัวค่าบาท 2 ก.ค. 2540** ค่าเงินดิ่ง วิกฤตลามทั่วเอเชีย IMF เข้ามาให้กู้ทีหลัง (ผลไม่ใช่สาเหตุ)',
            en: 'Thailand pegged the baht near 25 per dollar while borrowing heavily short-term abroad and running a current-account deficit. Speculators attacked, reserves ran out, and the baht was **floated on 2 July 1997**. It collapsed and the crisis spread across Asia. IMF lending came afterwards: a result, not the cause.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 'g74',
          q: { en: 'Which mountain range lies along the Thailand–Myanmar border?', th: 'เทือกเขาใดกั้นพรมแดนไทยกับเมียนมา' },
          choices: ['Sankamphaeng', 'Dong Phaya Yen', 'Tenasserim (Tanaosri)', 'Phu Phan', NOTA],
          answer: 2,
          explain: {
            th: '**เทือกเขาตะนาวศรี (Tenasserim)** กั้นพรมแดนไทย-เมียนมาทางตะวันตก (ทางเหนือมีเทือกเขาถนนธงชัย/Dawna) ส่วนสันกำแพงและดงพญาเย็นอยู่ขอบที่ราบสูงโคราช ภูพานอยู่ในภาคอีสาน',
            en: 'The **Tenasserim (Tanaosri) Range** forms the western Thailand–Myanmar border (the Dawna/Thanon Thong Chai ranges continue north). Sankamphaeng and Dong Phaya Yen rim the Khorat Plateau; Phu Phan is inside the northeast.',
          },
          lesson: G('geography'),
        },
        {
          id: 'g75',
          q: {
            en: 'Which of the following is NOT part of Thai Airways’ mission statement?',
            th: 'ข้อใดไม่ใช่ส่วนหนึ่งของพันธกิจ (mission) ของการบินไทย',
          },
          choices: [
            { th: 'สินค้าและบริการที่ปรับตามความต้องการลูกค้า (Product customization)', en: 'Product customization' },
            { th: 'เพิ่มขีดความสามารถด้าน e-Commerce (Optimize online commerce)', en: 'Optimize online commerce' },
            { th: 'ความสามารถในการแข่งขันด้านต้นทุน (Cost competitiveness)', en: 'Cost competitiveness' },
            { th: 'องค์กรที่มีประสิทธิภาพสูง (Highly efficient organization)', en: 'Highly efficient organization' },
            NOTA,
          ],
          answer: 4,
          explain: {
            th: 'พันธกิจของการบินไทย (ช่วงแผนฟื้นฟู) มี 4 ด้านตรงกับช้อยส์ทั้งหมด: เป็นสายการบินที่ลูกค้าเลือกเป็นอันดับแรกด้วยสินค้าที่ปรับตามลูกค้า, เพิ่มความสามารถ e-Commerce, แข่งขันด้านต้นทุน และเป็นองค์กรที่มีประสิทธิภาพสูงทั้งการปฏิบัติการและความปลอดภัย จึงตอบ **ไม่มีข้อใดถูก**',
            en: 'THAI’s mission (rehabilitation era) has four pillars matching every choice: first-choice carrier through tailored products, stronger e-commerce, cost competitiveness, and a highly efficient organisation in operations and safety. So the answer is **None of the above**.',
          },
          note: asOf('ตรวจพันธกิจล่าสุดจากรายงานประจำปี/เว็บการบินไทย', 'check the latest mission in THAI’s annual report or website'),
          lesson: G('thai-airways'),
        },
        {
          id: 'g76',
          q: {
            en: 'Four gears are meshed in a line. Gear 1 has 10 teeth and turns clockwise at 10 rpm. Gear 4 has 20 teeth. How does gear 4 turn?',
            th: 'เฟือง 4 ตัวขบกันเป็นแถว เฟืองตัวที่ 1 มี 10 ฟัน หมุนตามเข็มนาฬิกาที่ 10 rpm เฟืองตัวที่ 4 มี 20 ฟัน เฟืองตัวที่ 4 หมุนอย่างไร',
          },
          choices: [
            { th: 'ช้ากว่า 10 rpm ตามเข็มนาฬิกา', en: 'Slower than 10 rpm, clockwise' },
            { th: 'เร็วกว่า 10 rpm ตามเข็มนาฬิกา', en: 'Faster than 10 rpm, clockwise' },
            { th: 'ช้ากว่า 10 rpm ทวนเข็มนาฬิกา', en: 'Slower than 10 rpm, counterclockwise' },
            { th: 'เร็วกว่า 10 rpm ทวนเข็มนาฬิกา', en: 'Faster than 10 rpm, counterclockwise' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: '**ทิศ:** เฟืองที่ขบกันหมุนสลับทิศ 1 ตาม → 2 ทวน → 3 ตาม → 4 **ทวน**\n\n**ความเร็ว:** เฟืองตัวกลางไม่มีผลต่ออัตราทด ใช้แค่ตัวแรกกับตัวสุดท้าย `10 × 10 = 20 × n₄ → n₄ = 5 rpm` (ช้ากว่า)',
            en: '**Direction:** meshed gears alternate. 1 CW → 2 CCW → 3 CW → 4 **CCW**.\n\n**Speed:** idler gears don’t change the ratio; only the first and last count. `10 × 10 = 20 × n₄ → n₄ = 5 rpm` (slower).',
          },
          note: recalled(
            'จำได้ว่ามี 4 เฟือง เฟืองเล็กหมุนตามเข็มที่ 10 rpm แต่จำขนาดเฟืองอื่นไม่ได้ จึงกำหนดจำนวนฟันให้แก้ได้',
            '4 gears with the small one turning clockwise at 10 rpm were remembered, but not the other sizes, so tooth counts were set to make it solvable.',
          ),
          lesson: P('flight-physics'),
          calc: { got: () => (10 * 10) / 20, want: 5 },
        },
        {
          id: 'g77',
          q: { en: 'When a person experiences positive G along the vertical axis (+Gz), what happens?', th: 'เมื่อร่างกายรับแรง G บวกในแนวดิ่ง (+Gz) จะเกิดอะไรขึ้น' },
          choices: [
            { th: 'ความดันเลือดในสมองเพิ่มขึ้น', en: 'Blood pressure in the brain increases' },
            { th: 'ความดันเลือดในสมองลดลง', en: 'Blood pressure in the brain decreases' },
            { th: 'รู้สึกไร้น้ำหนัก', en: 'You feel weightless' },
            { th: 'หัวใจเต้นช้าลงทันที', en: 'The heart rate drops immediately' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: '+Gz (เช่นดึงเครื่องเลี้ยวแรง) ดันเลือดจากศีรษะลงสู่ขา **ความดันเลือดที่สมองลดลง** เกิดอาการ grey-out → black-out → G-LOC (หมดสติ) แก้ด้วย anti-G straining manoeuvre ส่วนการไร้น้ำหนักคือ 0 G',
            en: '+Gz (e.g. a hard pull-up) drives blood from the head towards the legs, so **blood pressure at the brain falls**: grey-out → black-out → G-LOC. The anti-G straining manoeuvre counters it. Weightlessness is 0 G.',
          },
          lesson: G('aeromedical'),
        },
        {
          id: 'g78',
          q: { en: 'Which is the most common early symptom of hypoxia?', th: 'อาการเริ่มต้นที่พบบ่อยที่สุดของภาวะขาดออกซิเจน (hypoxia) คืออะไร' },
          choices: [
            { th: 'รู้สึกครึ้มใจ (euphoria) และการตัดสินใจแย่ลง', en: 'Euphoria and impaired judgement' },
            { th: 'เจ็บหน้าอก', en: 'Chest pain' },
            { th: 'หมดสติทันที', en: 'Immediate unconsciousness' },
            { th: 'ปวดหูอย่างรุนแรง', en: 'Sharp ear pain' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'hypoxia ทำให้สมองทำงานแย่ลงอย่างเงียบ ๆ: **รู้สึกดี มั่นใจเกินจริง** ตัดสินใจและคำนวณพลาด ตามด้วยปวดหัว ตามัว ปลายมือเขียว เพราะผู้ป่วยไม่รู้ตัว จึงต้องรู้อาการของตัวเอง ปวดหูเป็นอาการจากความดันเปลี่ยน (barotrauma) ไม่ใช่ hypoxia',
            en: 'Hypoxia quietly degrades the brain: **euphoria and over-confidence**, poor judgement and arithmetic, then headache, blurred vision and blue fingertips. Victims rarely notice, which is why pilots learn their own symptoms. Ear pain comes from pressure change (barotrauma), not hypoxia.',
          },
          note: recalled('ช้อยส์ D จำไม่ได้ จึงใส่ตัวเลือกใหม่', 'choice D was not remembered, so a new one was written.'),
          lesson: G('aeromedical'),
        },
        {
          id: 'g79',
          q: { en: 'What is a tropical storm in the Indian Ocean called?', th: 'พายุหมุนเขตร้อนในมหาสมุทรอินเดียเรียกว่าอะไร' },
          choices: ['Hurricane', 'Cyclone', 'Typhoon', 'Tornado', NOTA],
          answer: 1,
          explain: {
            th: 'ชื่อตามแหล่งเกิด: แอตแลนติก/แปซิฟิกตะวันออก = **Hurricane**, แปซิฟิกตะวันตกเฉียงเหนือ = **Typhoon**, มหาสมุทรอินเดีย/ออสเตรเลีย = **Cyclone** ส่วน Tornado เป็นพายุงวงช้างบนบก ไม่ใช่พายุหมุนเขตร้อน',
            en: 'Named by region: Atlantic/eastern Pacific = **hurricane**, northwest Pacific = **typhoon**, Indian Ocean/Australia = **cyclone**. A tornado is a small land vortex, not a tropical cyclone.',
          },
          lesson: G('weather'),
        },
        {
          id: 'g80',
          q: { en: 'A pilot flies at 120 knots for 2.5 hours. About how many kilometres does the aircraft travel?', th: 'นักบินบินด้วยความเร็ว 120 นอต นาน 2.5 ชั่วโมง เครื่องบินเดินทางได้ประมาณกี่กิโลเมตร' },
          choices: ['240 km', '300 km', '630 km', '560 km', NOTA],
          answer: 3,
          explain: {
            th: '1 knot = 1 NM ต่อชั่วโมง: `120 × 2.5 = 300 NM` และ `1 NM = 1.852 km`: `300 × 1.852 = 555.6 ≈ 560 km`\n\nตัวลวง 300 คือลืมแปลง NM เป็น km',
            en: '1 knot = 1 NM per hour: `120 × 2.5 = 300 NM`. With `1 NM = 1.852 km`: `300 × 1.852 = 555.6 ≈ 560 km`.\n\n300 is the trap: forgetting to convert NM to km.',
          },
          lesson: G('navigation'),
          calc: { got: () => 120 * 2.5 * 1.852, want: 555.6, tol: 1e-9 },
        },
        {
          id: 'g81',
          q: {
            en: 'A pilot flies 90 NM from point A towards point B but is 3° off the intended course. Using the 1-in-60 rule, how far off track is the aircraft at the 90 NM point?',
            th: 'นักบินบินจากจุด A ไปจุด B ระยะ 90 NM แต่ออกนอกเส้นทาง 3° ใช้กฎ 1 in 60 เมื่อบินครบ 90 NM เครื่องบินห่างจากเส้นทางเท่าใด',
          },
          choices: ['1 NM', '3 NM', '4.5 NM', '6 NM', NOTA],
          answer: 2,
          explain: {
            th: '**กฎ 1 in 60:** ผิดทิศ 1° บินไป 60 NM จะห่างเส้นทาง 1 NM\n\n`off track = (มุม × ระยะทาง) / 60 = (3 × 90) / 60 = 4.5 NM`',
            en: '**1-in-60 rule:** 1° off course drifts 1 NM off track every 60 NM.\n\n`off track = (angle × distance) / 60 = (3 × 90) / 60 = 4.5 NM`.',
          },
          lesson: G('navigation'),
          calc: { got: () => (3 * 90) / 60, want: 4.5 },
        },
        {
          id: 'g82',
          q: {
            en: 'What is the main structural material of the newest long-haul airliners such as the Boeing 787 and Airbus A350?',
            th: 'วัสดุโครงสร้างหลักของเครื่องบินโดยสารพิสัยไกลรุ่นใหม่ล่าสุด เช่น Boeing 787 และ Airbus A350 คืออะไร',
          },
          choices: [
            { th: 'อะลูมิเนียมอัลลอย', en: 'Aluminium alloy' },
            { th: 'เหล็กกล้าไร้สนิม', en: 'Stainless steel' },
            { th: 'พลาสติกเสริมใยคาร์บอน (CFRP)', en: 'Carbon-fibre-reinforced plastic (CFRP)' },
            { th: 'ไทเทเนียมอัลลอย', en: 'Titanium alloy' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: '787 และ A350 ใช้ **วัสดุคอมโพสิต (CFRP)** ราว 50% ของน้ำหนักโครงสร้าง ทั้งลำตัวและปีก เบากว่า ไม่เป็นสนิม และทนความล้าได้ดี เครื่องรุ่นเก่า (737, A320, 777) ยังใช้อะลูมิเนียมอัลลอยเป็นหลัก',
            en: 'The 787 and A350 are about 50% **composite (CFRP)** by structural weight, fuselage and wings included: lighter, corrosion-free and fatigue-resistant. Older types (737, A320, 777) are still mostly aluminium alloy.',
          },
          note: {
            th: 'โจทย์เดิมถามกว้าง ๆ ว่า "เครื่องบินสมัยใหม่" ซึ่งตอบได้ทั้งอะลูมิเนียมและ CFRP จึงระบุรุ่นเครื่องให้ชัด',
            en: 'The original asked about "modern aircraft", which could mean aluminium or CFRP, so specific types were named.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'g83',
          q: { en: 'Which statement about dew point temperature is correct?', th: 'ข้อใดถูกต้องเกี่ยวกับอุณหภูมิจุดน้ำค้าง (dew point)' },
          choices: [
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศไม่ได้', en: 'The dew point cannot equal the air temperature.' },
            { th: 'จุดน้ำค้างสูงกว่าอุณหภูมิอากาศเสมอ', en: 'The dew point is always higher than the air temperature.' },
            { th: 'จุดน้ำค้างต่ำกว่าอุณหภูมิอากาศเสมอ', en: 'The dew point is always lower than the air temperature.' },
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศได้', en: 'The dew point can equal the air temperature.' },
            NOTA,
          ],
          answer: 3,
          explain: {
            th: 'จุดน้ำค้าง ≤ อุณหภูมิอากาศเสมอ และ **เท่ากันได้เมื่ออากาศอิ่มตัว** (ความชื้นสัมพัทธ์ 100%) ตอนนั้นจะเกิดเมฆ หมอก หรือน้ำค้าง ช่องห่าง (spread) ยิ่งแคบ ยิ่งเสี่ยงหมอก ข้อ C ผิดเพราะคำว่า "เสมอ"',
            en: 'The dew point is never above the air temperature, and **equals it when the air is saturated** (100% relative humidity): cloud, fog or dew forms. A narrow spread warns of fog. C fails because of "always".',
          },
          lesson: G('weather'),
        },
        {
          id: 'g84',
          q: { en: 'How many kilometres is 50 nautical miles?', th: '50 ไมล์ทะเล (nautical miles) เท่ากับกี่กิโลเมตร' },
          choices: ['85 km', '92.6 km', '95 km', '80.5 km', NOTA],
          answer: 1,
          explain: {
            th: '`1 NM = 1.852 km` → `50 × 1.852 = 92.6 km`\n\nตัวลวง 80.5 km คือ 50 ไมล์บก (statute mile = 1.609 km)',
            en: '`1 NM = 1.852 km` → `50 × 1.852 = 92.6 km`.\n\n80.5 km is the trap: 50 statute miles (1.609 km each).',
          },
          note: recalled('จำช้อยส์ได้แค่ 85 กับ 95 จึงเติมค่าที่ถูกและตัวลวง', 'only 85 and 95 were remembered, so the exact value and a distractor were added.'),
          lesson: G('navigation'),
          calc: { got: () => 50 * 1.852, want: 92.6, tol: 1e-9 },
        },
        {
          id: 'g85',
          q: { en: 'According to Bernoulli’s principle, how does a wing produce lift?', th: 'ตามหลักของแบร์นูลลี ปีกเครื่องบินสร้างแรงยกได้อย่างไร' },
          choices: [
            { th: 'อากาศเหนือปีกเร็วกว่าใต้ปีก ความดันเหนือปีกจึงต่ำกว่า เกิดแรงยก', en: 'Air above the wing moves faster than below, so pressure above is lower and lift results.' },
            { th: 'อากาศเหนือปีกช้ากว่าใต้ปีก ความดันเหนือปีกจึงต่ำกว่า', en: 'Air above the wing moves slower than below, so pressure above is lower.' },
            { th: 'อากาศใต้ปีกเร็วกว่า ความดันใต้ปีกจึงสูงกว่า', en: 'Air below the wing moves faster, so pressure below is higher.' },
            { th: 'ความดันเหนือและใต้ปีกเท่ากัน แรงยกมาจากเครื่องยนต์', en: 'Pressure is equal above and below; lift comes from the engines.' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: '**ความเร็วเพิ่ม → ความดันลด** อากาศที่ไหลผ่านด้านบนปีกเร็วกว่า ความดันด้านบนจึงต่ำกว่าด้านล่าง ผลต่างความดันคูณพื้นที่ปีกคือแรงยก',
            en: '**Faster flow → lower pressure.** Air over the top of the wing moves faster, so pressure there is lower than underneath. The pressure difference times wing area is lift.',
          },
          note: recalled('จำได้แค่ช้อยส์ที่ถูก จึงเขียนตัวลวงเพิ่ม', 'only the correct choice was remembered, so distractors were written.'),
          lesson: P('flight-physics'),
        },
        {
          id: 'g86',
          q: {
            en: 'A block-and-tackle pulley system has 4 rope segments supporting the moving pulley. Ignoring friction and the pulleys’ weight, what force is needed to lift a 500 kg mass? (in kg-weight)',
            th: 'ระบบรอกพวง (block and tackle) มีเชือก 4 เส้นรับรอกเคลื่อนที่ ไม่คิดแรงเสียดทานและน้ำหนักรอก ต้องออกแรงเท่าใดจึงยกมวล 500 kg ได้ (หน่วยกิโลกรัมแรง)',
          },
          choices: ['100 kg', '125 kg', '150 kg', '200 kg', NOTA],
          answer: 1,
          explain: {
            th: 'การได้เปรียบเชิงกล (mechanical advantage) = จำนวนเส้นเชือกที่รับรอกเคลื่อนที่ = 4\n\n`F = 500 / 4 = 125 kg` (≈ 1,250 N) แลกกับต้องดึงเชือกยาวเป็น 4 เท่าของระยะที่ยก',
            en: 'Mechanical advantage = number of rope segments holding the moving pulley = 4.\n\n`F = 500 / 4 = 125 kg` (≈ 1,250 N), paid for by pulling 4 times as much rope as the lift height.',
          },
          note: recalled(
            'ข้อสอบจริงมีรูประบบรอก ที่นี่สมมติว่ามีเชือก 4 เส้นรับน้ำหนัก ซึ่งตรงกับช้อยส์ 125 kg',
            'the real item had a pulley diagram. Here 4 supporting segments are assumed, which matches the 125 kg choice.',
          ),
          lesson: P('flight-physics'),
          calc: { got: () => 500 / 4, want: 125 },
        },
        {
          id: 'g87',
          q: {
            en: 'One rope runs over fixed pulleys and holds two equal masses. The left mass hangs from a movable pulley supported by 2 rope segments; the right mass hangs from a single rope segment. Released from rest, which way does the system move?',
            th: 'เชือกเส้นเดียวพาดรอกและแขวนมวลเท่ากัน 2 ก้อน ก้อนซ้ายแขวนกับรอกเคลื่อนที่ที่มีเชือกรับ 2 เส้น ก้อนขวาแขวนกับเชือกเส้นเดียว เมื่อปล่อยจากหยุดนิ่ง ระบบเคลื่อนที่อย่างไร',
          },
          choices: [
            { th: 'ไม่เคลื่อนที่', en: 'It does not move' },
            { th: 'ด้านซ้ายเคลื่อนลง', en: 'The left side moves down' },
            { th: 'ด้านขวาเคลื่อนลง', en: 'The right side moves down' },
            { th: 'ต้องเพิ่มน้ำหนักด้านหนึ่งจึงจะสมดุล', en: 'Weight must be added to one side to balance it' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: 'เชือกเส้นเดียวมีแรงตึง T เท่ากันตลอดเส้น ด้านซ้ายได้แรงขึ้น `2T` ด้านขวาได้ `T`\n\nถ้าด้านขวาจะนิ่ง ต้อง `T = mg` แต่ด้านซ้ายจะได้ `2mg > mg` ถูกยกขึ้น ดังนั้น **ด้านขวาลง ด้านซ้ายขึ้น** (ด้านซ้ายขยับครึ่งหนึ่งของด้านขวา) ข้อ D ก็จริงในแง่ว่าต้องให้ซ้ายหนัก 2 เท่าจึงสมดุล แต่โจทย์ถามว่าเคลื่อนที่อย่างไร',
            en: 'One rope means one tension T. The left mass gets `2T` upward, the right only `T`.\n\nFor the right mass to hang still, `T = mg`, but then the left gets `2mg > mg` and rises. So **the right side goes down and the left goes up** (the left moves half as far). D is true in that the left would need twice the mass to balance, but the question asks which way it moves.',
          },
          lesson: P('flight-physics'),
        },
      ],
    },
  ],
};
