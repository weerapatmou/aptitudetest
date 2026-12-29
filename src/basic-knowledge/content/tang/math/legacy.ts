import type { Bi, Subject } from '../../../types';

// LEGACY (being replaced chapter by chapter, see index.ts). Tang · Mathematics. About 25 questions in the real paper, all in English,
// SAT/GMAT style at lower-to-upper secondary level: the trick is reading the
// question fast, not hard maths. Lessons follow the 2025 recalled paper.

const NONE: Bi = { th: 'ไม่มีข้อถูก', en: 'None of the above' };
const PI = 3.14;

export const legacyMath: Subject = {
  id: 'math',
  title: { th: 'คณิตศาสตร์ (Mathematics)', en: 'Mathematics' },
  blurb: {
    th: 'ประมาณ 25 ข้อ ภาษาอังกฤษทั้งหมด สไตล์ SAT + GMAT ระดับ ม.ต้น–ม.ปลาย: สมการกำลังสอง ค่าสัมบูรณ์ ฟังก์ชัน งาน-เวลา โจทย์อายุ ร้อยละและดอกเบี้ย เรขาคณิต สถิติ ความเร็วและหน่วย ตรีโกณ',
    en: 'About 25 questions, all in English, SAT/GMAT style at secondary level: quadratics, absolute value, functions, work rate, age problems, percent and interest, geometry, statistics, speed and units, trigonometry.',
  },
  color: '#0d9488',
  lessons: [
    // ── 1 ──────────────────────────────────────────────────────────────────
    {
      id: 'quadratics',
      title: { th: 'สมการกำลังสองและดิสคริมิแนนต์', en: 'Quadratics and the discriminant' },
      summary: {
        th: 'ดูค่า b² − 4ac ก็รู้ทันทีว่าสมการมีคำตอบจริงกี่ตัว ไม่ต้องแก้สมการทั้งข้อ',
        en: 'One number, b² − 4ac, tells you how many real solutions a quadratic has, without solving it.',
      },
      minutes: 10,
      weight: { th: 'ข้อสอบ 2025: ข้อ 1 (ออกทุกชุดฝึก)', en: '2025 paper: Q1 (in every practice set)' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'สมการกำลังสอง (quadratic equation) อยู่ในรูป `ax² + bx + c = 0` เมื่อ a ≠ 0 คำตอบ (root / solution) คือค่า x ที่ทำให้สมการเป็นจริง ซึ่งก็คือจุดที่กราฟพาราโบลา `y = ax² + bx + c` ตัดแกน x นั่นเอง\n\nข้อสอบชอบถามว่า **"Which equation has no real solution?"** ไม่ต้องแก้ทุกข้อ ให้คิดแค่ **ดิสคริมิแนนต์ (discriminant)** `D = b² − 4ac`\n\n- `D > 0` → 2 คำตอบจริง (กราฟตัดแกน x สองจุด)\n- `D = 0` → 1 คำตอบ (รากซ้ำ กราฟแตะแกน x จุดเดียว)\n- `D < 0` → ไม่มีคำตอบจริง (กราฟลอยเหนือหรือใต้แกน x)',
            en: 'A quadratic equation has the form `ax² + bx + c = 0` with a ≠ 0. Its roots (solutions) are the x-values that make it true, which are exactly where the parabola `y = ax² + bx + c` crosses the x-axis.\n\nThe exam likes **"Which equation has no real solution?"** You do not need to solve anything. Just compute the **discriminant** `D = b² − 4ac`:\n\n- `D > 0` → two real roots (the curve crosses the x-axis twice)\n- `D = 0` → one repeated root (it just touches)\n- `D < 0` → no real roots (the curve floats above or below the axis)',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Quadratic equation', th: 'สมการกำลังสอง' },
            { en: 'Root / solution', th: 'คำตอบของสมการ (ราก)' },
            { en: 'Real solution', th: 'คำตอบที่เป็นจำนวนจริง' },
            { en: 'Discriminant', th: 'ดิสคริมิแนนต์ b² − 4ac' },
            { en: 'Coefficient', th: 'สัมประสิทธิ์ (ตัวเลขหน้าตัวแปร a, b)' },
            { en: 'Constant term', th: 'พจน์ค่าคงที่ (c)' },
            { en: 'Factorise', th: 'แยกตัวประกอบ' },
            { en: 'Vertex', th: 'จุดยอดของพาราโบลา', note: { th: 'อยู่ที่ x = −b/(2a) เป็นจุดต่ำสุดหรือสูงสุด', en: 'At x = −b/(2a), the minimum or maximum point' } },
          ],
        },
        {
          kind: 'figure',
          id: 'math-parabola',
          params: { a: 1, b: -2, c: -3 },
          caption: {
            th: 'เริ่มที่ x² − 2x − 3 = 0 (D = 16, ตัดที่ −1 และ 3) ลองเพิ่ม c ทีละ 1 จนกราฟลอยพ้นแกน x แล้วดู D กลายเป็นลบ',
            en: 'Starts at x² − 2x − 3 = 0 (D = 16, crossing at −1 and 3). Raise c one step at a time until the curve lifts off the axis and D turns negative.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สูตรคำตอบ (quadratic formula)', en: 'The quadratic formula' },
          expr: 'x = (−b ± √(b² − 4ac)) / 2a',
          vars: [
            { sym: 'D', meaning: { th: 'b² − 4ac ส่วนที่อยู่ใต้รูท', en: 'b² − 4ac, the part under the root' } },
            { sym: 'x₁+x₂', meaning: { th: '= −b/a (ผลบวกราก)', en: '= −b/a (sum of roots)' } },
            { sym: 'x₁·x₂', meaning: { th: '= c/a (ผลคูณราก)', en: '= c/a (product of roots)' } },
          ],
        },
        {
          kind: 'tip',
          body: {
            th: '**ทางลัด:** ถ้า a กับ c มีเครื่องหมายต่างกัน (เช่น +2 กับ −5) ค่า −4ac เป็นบวกแน่นอน D จึงเป็นบวก มีคำตอบจริงแน่ ๆ ข้ามได้เลย เหลือเช็กเฉพาะข้อที่ a กับ c เครื่องหมายเดียวกัน',
            en: '**Shortcut:** if a and c have opposite signs (say +2 and −5), −4ac is positive, so D > 0 and real roots exist. Skip those and only check the choices where a and c share a sign.',
          },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q1',
          q: {
            th: 'สมการใดไม่มีคำตอบที่เป็นจำนวนจริง',
            en: 'Which equation has no real solution?',
          },
          choices: ['2x² + 2x + 1 = 0', '5x² + 8x + 3 = 0', '3x² + 8x + 2 = 0', '5x² + 11x + 5 = 0', NONE],
          answer: 0,
          steps: [
            { th: 'ทุกข้อ a, c เป็นบวก จึงต้องคิด D ทุกข้อ', en: 'Every choice has a and c positive, so check D for each.' },
            { th: 'A: `2² − 4(2)(1) = 4 − 8 = −4` · B: `64 − 60 = 4` · C: `64 − 24 = 40` · D: `121 − 100 = 21`', en: 'A: `2² − 4(2)(1) = 4 − 8 = −4` · B: `64 − 60 = 4` · C: `64 − 24 = 40` · D: `121 − 100 = 21`' },
            { th: 'มีแค่ A ที่ D < 0 ตอบ A', en: 'Only A has D < 0. Answer A.' },
          ],
          calc: { got: () => 2 * 2 - 4 * 2 * 1, want: -4 },
        },
        {
          kind: 'example',
          q: {
            th: 'ถ้า p และ q เป็นรากของสมการ 2x² − 8x + 6 = 0 แล้ว p + q + pq เท่ากับเท่าใด',
            en: 'If p and q are the roots of 2x² − 8x + 6 = 0, what is p + q + pq?',
          },
          choices: ['4', '5', '7', '10', NONE],
          answer: 2,
          steps: [
            { th: 'ผลบวกราก `p + q = −b/a = 8/2 = 4`', en: 'Sum of roots: `p + q = −b/a = 8/2 = 4`.' },
            { th: 'ผลคูณราก `pq = c/a = 6/2 = 3`', en: 'Product of roots: `pq = c/a = 6/2 = 3`.' },
            { th: '`4 + 3 = 7` ตอบ C (เช็ก: 2x² − 8x + 6 = 2(x − 1)(x − 3) รากคือ 1 กับ 3)', en: '`4 + 3 = 7`. Answer C. (Check: 2x² − 8x + 6 = 2(x − 1)(x − 3), roots 1 and 3.)' },
          ],
          calc: { got: () => 8 / 2 + 6 / 2, want: 7 },
        },
        {
          kind: 'check',
          q: {
            th: 'สมการ x² + kx + 9 = 0 มีคำตอบเพียงค่าเดียว (รากซ้ำ) เมื่อ k > 0 ค่า k เท่ากับเท่าใด',
            en: 'The equation x² + kx + 9 = 0 has exactly one solution. If k > 0, what is k?',
          },
          choices: ['3', '6', '9', '18'],
          answer: 1,
          why: {
            th: 'รากซ้ำเมื่อ D = 0: `k² − 4(1)(9) = 0` → `k² = 36` → k = 6 (ได้ (x + 3)² = 0)',
            en: 'One solution means D = 0: `k² − 36 = 0`, so k = 6, giving (x + 3)² = 0.',
          },
          calc: { got: () => Math.sqrt(4 * 9), want: 6 },
        },
        {
          kind: 'check',
          q: {
            th: 'ค่าต่ำสุดของ f(x) = x² − 6x + 11 คือเท่าใด',
            en: 'What is the minimum value of f(x) = x² − 6x + 11?',
          },
          choices: ['2', '3', '6', '11'],
          answer: 0,
          why: {
            th: 'จุดยอดอยู่ที่ `x = −b/(2a) = 6/2 = 3` แทนค่า `f(3) = 9 − 18 + 11 = 2` (หรือจัดรูป (x − 3)² + 2)',
            en: 'The vertex is at `x = −b/(2a) = 3`, and `f(3) = 9 − 18 + 11 = 2`. Or complete the square: (x − 3)² + 2.',
          },
          calc: { got: () => 3 * 3 - 6 * 3 + 11, want: 2 },
        },
        {
          kind: 'see',
          to: 'tang/math/absolute-value',
          label: { th: 'ต่อด้วย: ค่าสัมบูรณ์และอสมการ', en: 'Next: absolute value and inequalities' },
        },
      ],
    },

    // ── 2 ──────────────────────────────────────────────────────────────────
    {
      id: 'absolute-value',
      title: { th: 'ค่าสัมบูรณ์และอสมการ', en: 'Absolute value and inequalities' },
      summary: {
        th: 'มอง |x − a| เป็น "ระยะห่างจาก a" แล้วโจทย์นับจำนวนเต็มจะง่ายขึ้นมาก',
        en: 'Read |x − a| as "the distance from a", and counting-integer questions become easy.',
      },
      minutes: 10,
      weight: { th: 'ข้อสอบ 2025: ข้อ 3 และ 12', en: '2025 paper: Q3 and Q12' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**ค่าสัมบูรณ์ (absolute value)** `|x|` คือระยะห่างของ x จาก 0 จึงไม่ติดลบเสมอ: |5| = 5, |−5| = 5\n\nขยายต่อ: `|x − a|` คือระยะห่างระหว่าง x กับ a บนเส้นจำนวน จึงอ่านอสมการได้ตรง ๆ\n\n- `|x − a| < r` → x อยู่ห่าง a ไม่ถึง r → `a − r < x < a + r`\n- `|x − a| > r` → x อยู่ไกลกว่า r → `x < a − r` หรือ `x > a + r`\n\nถ้าเจอค่าสัมบูรณ์ซ้อนกัน เช่น `||x − 3| − 3|` ให้คิดจากข้างในออกมาข้างนอก ทีละชั้น',
            en: 'The **absolute value** `|x|` is the distance of x from 0, so it is never negative: |5| = 5, |−5| = 5.\n\nExtend it: `|x − a|` is the distance between x and a on the number line. Inequalities then read directly:\n\n- `|x − a| < r` → x is less than r from a → `a − r < x < a + r`\n- `|x − a| > r` → x is more than r away → `x < a − r` or `x > a + r`\n\nWith nested bars such as `||x − 3| − 3|`, work from the inside out, one layer at a time.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Absolute value', th: 'ค่าสัมบูรณ์' },
            { en: 'Inequality', th: 'อสมการ' },
            { en: 'Satisfy', th: 'ทำให้ (สมการ/อสมการ) เป็นจริง' },
            { en: 'Integer', th: 'จำนวนเต็ม (…, −1, 0, 1, …)' },
            { en: 'Positive integer', th: 'จำนวนเต็มบวก (1, 2, 3, …) ไม่รวม 0' },
            { en: 'Non-negative', th: 'ไม่เป็นลบ (รวม 0)' },
            { en: 'Interval', th: 'ช่วง' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-numberline',
          params: { a: 3, r: 4 },
          caption: {
            th: 'ตั้งไว้ที่ |x − 3| < 4 ซึ่งเป็นขั้นสุดท้ายของโจทย์ปี 2025 ข้อ 3 ดูว่าจุดสีเขียว (จำนวนเต็มบวก) มีกี่จุด',
            en: 'Set to |x − 3| < 4, the last step of 2025 Q3. Count the green dots (positive integers).',
          },
        },
        {
          kind: 'formula',
          label: { th: 'แปลงอสมการค่าสัมบูรณ์', en: 'Unpacking absolute-value inequalities' },
          expr: '|x − a| < r  ⇔  a − r < x < a + r',
          vars: [
            { sym: 'a', meaning: { th: 'จุดศูนย์กลาง', en: 'the centre' } },
            { sym: 'r', meaning: { th: 'ระยะที่ยอมให้ห่าง', en: 'the allowed distance' } },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q3',
          q: {
            th: 'มีจำนวนเต็มบวก x กี่จำนวนที่ทำให้ (x − 3)² − |x − 3| < 12',
            en: 'How many positive integers x satisfy (x − 3)² − |x − 3| < 12?',
          },
          choices: ['3', '4', '5', '6', NONE],
          answer: 3,
          steps: [
            { th: 'ให้ `u = |x − 3|` (u ≥ 0) และ (x − 3)² = u² อสมการกลายเป็น `u² − u − 12 < 0`', en: 'Let `u = |x − 3|` (u ≥ 0). Since (x − 3)² = u², the inequality becomes `u² − u − 12 < 0`.' },
            { th: 'แยกตัวประกอบ `(u − 4)(u + 3) < 0` → `−3 < u < 4` แต่ u ≥ 0 จึงเหลือ `0 ≤ u < 4`', en: 'Factorise: `(u − 4)(u + 3) < 0` → `−3 < u < 4`. With u ≥ 0 this is `0 ≤ u < 4`.' },
            { th: '`|x − 3| < 4` → `−1 < x < 7` จำนวนเต็มบวกคือ 1, 2, 3, 4, 5, 6 รวม 6 ตัว ตอบ D', en: '`|x − 3| < 4` → `−1 < x < 7`. Positive integers: 1, 2, 3, 4, 5, 6, which is 6. Answer D.' },
          ],
          calc: { got: () => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => (x - 3) ** 2 - Math.abs(x - 3) < 12).length, want: 6 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q12',
          q: {
            th: 'ถ้า f(x) = ||x − 3| − 3| แล้ว [f(5) − f(−5)] / 2 เท่ากับเท่าใด',
            en: 'If f(x) = ||x − 3| − 3|, then [f(5) − f(−5)] / 2 = ?',
          },
          choices: ['−2', '−4', '0', '2', NONE],
          answer: 0,
          steps: [
            { th: '`f(5) = ||2| − 3| = |2 − 3| = |−1| = 1`', en: '`f(5) = ||2| − 3| = |2 − 3| = |−1| = 1`' },
            { th: '`f(−5) = ||−8| − 3| = |8 − 3| = 5`', en: '`f(−5) = ||−8| − 3| = |8 − 3| = 5`' },
            { th: '`(1 − 5) / 2 = −2` ตอบ A (ระวัง: f(x) ไม่ติดลบ แต่ผลต่างของ f ติดลบได้)', en: '`(1 − 5) / 2 = −2`. Answer A. (f itself is never negative, but a difference of f-values can be.)' },
          ],
          calc: {
            got: () => {
              const f = (x: number) => Math.abs(Math.abs(x - 3) - 3);
              return (f(5) - f(-5)) / 2;
            },
            want: -2,
          },
        },
        {
          kind: 'check',
          q: {
            th: 'มีจำนวนเต็มกี่จำนวนที่สอดคล้องกับ |2x − 1| ≤ 5',
            en: 'How many integers satisfy |2x − 1| ≤ 5?',
          },
          choices: ['5', '6', '7', '11'],
          answer: 1,
          why: {
            th: '`−5 ≤ 2x − 1 ≤ 5` → `−4 ≤ 2x ≤ 6` → `−2 ≤ x ≤ 3` ได้ −2, −1, 0, 1, 2, 3 รวม 6 จำนวน (เป็น ≤ จึงรวมปลายทั้งสอง)',
            en: '`−5 ≤ 2x − 1 ≤ 5` → `−4 ≤ 2x ≤ 6` → `−2 ≤ x ≤ 3`: −2, −1, 0, 1, 2, 3, which is 6. (≤ includes both ends.)',
          },
          calc: { got: () => [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].filter((x) => Math.abs(2 * x - 1) <= 5).length, want: 6 },
        },
        {
          kind: 'tip',
          body: {
            th: 'ข้อสอบชอบวางกับดัก 2 จุด: **< กับ ≤** (รวมปลายหรือไม่) และ **positive integer** ที่ไม่นับ 0 อ่านคำถามท้ายโจทย์ให้ครบก่อนนับ',
            en: 'Two classic traps: **< versus ≤** (are the ends included?) and **positive integer**, which excludes 0. Read the last line of the question before you count.',
          },
        },
      ],
    },

    // ── 3 ──────────────────────────────────────────────────────────────────
    {
      id: 'functions',
      title: { th: 'ฟังก์ชันและฟังก์ชันประกอบ', en: 'Functions and composite functions' },
      summary: {
        th: 'f(x) คือเครื่องที่รับค่าเข้าแล้วให้ค่าออก ฟังก์ชันประกอบ g(f(x)) ทำเครื่องในก่อนเสมอ',
        en: 'f(x) is a machine: a value goes in, a value comes out. In g(f(x)) the inner machine always runs first.',
      },
      minutes: 9,
      weight: { th: 'ข้อสอบ 2025: ข้อ 12 และ 13', en: '2025 paper: Q12 and Q13' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ฟังก์ชัน (function) คือกฎที่จับคู่ค่าเข้า (input) หนึ่งค่ากับค่าออก (output) หนึ่งค่า เขียนว่า `f(x)` การหา f(2) คือแทน x ด้วย 2 ทุกตัว\n\n**ฟังก์ชันประกอบ (composite function)** `g(f(x))` หรือ `(g∘f)(x)` อ่านจากข้างในออกมา: เอา x ใส่ f ก่อน ได้ผลเท่าไรค่อยส่งต่อให้ g\n\nโดยทั่วไป `g(f(x)) ≠ f(g(x))` ลำดับสำคัญมาก และโจทย์ชอบให้หาผลต่างของทั้งสองแบบ',
            en: 'A function is a rule that pairs each input with one output, written `f(x)`. To find f(2), replace every x with 2.\n\nA **composite function** `g(f(x))`, also written `(g∘f)(x)`, reads from the inside out: put x into f first, then feed the result into g.\n\nIn general `g(f(x)) ≠ f(g(x))`. Order matters, and the exam likes to ask for the difference between the two.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Function', th: 'ฟังก์ชัน' },
            { en: 'Input / output', th: 'ค่าที่ใส่เข้า / ค่าที่ได้ออกมา' },
            { en: 'Composite function', th: 'ฟังก์ชันประกอบ' },
            { en: 'Inverse function f⁻¹', th: 'ฟังก์ชันผกผัน (ย้อนกลับ)' },
            { en: 'Domain', th: 'โดเมน: ค่า x ที่ใส่ได้', note: { th: 'เช่น √x ต้องมี x ≥ 0 และ 1/x ต้องมี x ≠ 0', en: 'e.g. √x needs x ≥ 0; 1/x needs x ≠ 0' } },
            { en: 'Range', th: 'เรนจ์: ค่าที่ออกมาได้' },
            { en: 'Piecewise function', th: 'ฟังก์ชันที่นิยามเป็นช่วง ๆ' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-machine',
          params: { x: 2 },
          caption: {
            th: 'ชุดแรกคือโจทย์ปี 2025 ข้อ 13 สลับลำดับ g(f(x)) กับ f(g(x)) แล้วดูว่าค่าที่ออกมาไม่เท่ากัน',
            en: 'The first set is 2025 Q13. Switch between g(f(x)) and f(g(x)) and watch the outputs differ.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'ฟังก์ชันประกอบ', en: 'Composition' },
          expr: '(g∘f)(x) = g(f(x))',
          vars: [
            { sym: 'f', meaning: { th: 'ทำก่อน (ข้างใน)', en: 'runs first (inside)' } },
            { sym: 'g', meaning: { th: 'ทำทีหลัง (ข้างนอก)', en: 'runs second (outside)' } },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q13',
          q: {
            th: 'ถ้า f(x) = √(2x) และ g(x) = 2x² แล้ว g(f(2)) − f(g(2)) เท่ากับเท่าใด',
            en: 'If f(x) = √(2x) and g(x) = 2x², then g(f(2)) − f(g(2)) = ?',
          },
          choices: ['4', '2', '6', '8', NONE],
          answer: 0,
          steps: [
            { th: '`f(2) = √4 = 2` แล้ว `g(f(2)) = g(2) = 2(2²) = 8`', en: '`f(2) = √4 = 2`, so `g(f(2)) = g(2) = 2(2²) = 8`.' },
            { th: '`g(2) = 8` แล้ว `f(g(2)) = f(8) = √16 = 4`', en: '`g(2) = 8`, so `f(g(2)) = f(8) = √16 = 4`.' },
            { th: '`8 − 4 = 4` ตอบ A', en: '`8 − 4 = 4`. Answer A.' },
          ],
          calc: {
            got: () => {
              const f = (x: number) => Math.sqrt(2 * x);
              const g = (x: number) => 2 * x * x;
              return g(f(2)) - f(g(2));
            },
            want: 4,
          },
        },
        {
          kind: 'example',
          q: {
            th: 'ถ้า f(x) = 3x − 5 แล้ว f⁻¹(7) เท่ากับเท่าใด',
            en: 'If f(x) = 3x − 5, what is f⁻¹(7)?',
          },
          choices: ['16', '4', '2/3', '12', NONE],
          answer: 1,
          steps: [
            { th: 'f⁻¹(7) คือ "x ที่ทำให้ f(x) = 7" ไม่ต้องหาสูตรผกผันทั้งตัว', en: 'f⁻¹(7) means "the x for which f(x) = 7". No need to find the whole inverse formula.' },
            { th: '`3x − 5 = 7` → `3x = 12` → `x = 4` ตอบ B', en: '`3x − 5 = 7` → `3x = 12` → `x = 4`. Answer B.' },
          ],
          calc: { got: () => (7 + 5) / 3, want: 4 },
        },
        {
          kind: 'check',
          q: {
            th: 'ถ้า f(x) = x² − 1 และ g(x) = 2x + 3 แล้ว f(g(1)) เท่ากับเท่าใด',
            en: 'If f(x) = x² − 1 and g(x) = 2x + 3, what is f(g(1))?',
          },
          choices: ['3', '8', '15', '24'],
          answer: 3,
          why: {
            th: 'ทำ g ก่อน: `g(1) = 5` แล้ว `f(5) = 25 − 1 = 24` (ถ้าทำกลับลำดับ g(f(1)) = g(0) = 3 ซึ่งเป็นตัวลวง)',
            en: 'Inner first: `g(1) = 5`, then `f(5) = 25 − 1 = 24`. (The reverse, g(f(1)) = g(0) = 3, is the trap.)',
          },
          calc: { got: () => (2 * 1 + 3) ** 2 - 1, want: 24 },
        },
        {
          kind: 'tip',
          body: {
            th: 'เขียนค่าตรงกลางไว้เสมอ เช่น "f(2) = 2" ก่อนส่งต่อ ข้อสอบจับเวลาเร็ว การคิดในหัวสองชั้นพร้อมกันคือที่มาของคำตอบผิด',
            en: 'Always write the middle value down ("f(2) = 2") before passing it on. Holding two layers in your head under time pressure is where wrong answers come from.',
          },
        },
      ],
    },

    // ── 4 ──────────────────────────────────────────────────────────────────
    {
      id: 'work-rate',
      title: { th: 'งานและเวลา (Work rate)', en: 'Work rate' },
      summary: {
        th: 'แปลงเวลาเป็นอัตรา (งานต่อวัน) แล้วบวกอัตรา ใช้ได้ทั้งคนทำงาน เครื่องจักร และท่อน้ำ',
        en: 'Turn times into rates (jobs per day), then add the rates. Works for people, machines and pipes.',
      },
      minutes: 11,
      weight: { th: 'ข้อสอบ 2025: ข้อ 2 และ 6', en: '2025 paper: Q2 and Q6' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ถ้า A ทำงานเสร็จใน a วัน แปลว่าใน 1 วัน A ทำได้ `1/a` ของงาน นี่คือ **อัตราการทำงาน (work rate)**\n\nเวลาบวกกันไม่ได้ แต่อัตราบวกกันได้: ทำพร้อมกัน → `1/T = 1/a + 1/b`\n\n- คนหนึ่งออกไป (หรือหาเวลาของคนที่ขาดไป): ลบอัตราออก `1/z = 1/T − 1/T(x+y)`\n- ท่อเติมกับท่อระบาย: ท่อระบายมีอัตราเป็น **ลบ**\n- จำนวนคนกับจำนวนวัน **แปรผกผัน (inverse proportion)**: `คน × วัน = งานทั้งหมด ({man-days})` คงที่',
            en: 'If A finishes a job in a days, A does `1/a` of the job per day. That is A\'s **work rate**.\n\nTimes do not add, rates do. Working together: `1/T = 1/a + 1/b`.\n\n- Someone leaves, or you need the missing worker\'s time: subtract rates, `1/z = 1/T − 1/T(x+y)`.\n- Fill pipe versus drain: the drain\'s rate is **negative**.\n- Workers and days are in **inverse proportion**: `workers × days = total {man-days}`, which stays constant.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Work rate', th: 'อัตราการทำงาน (งานต่อหน่วยเวลา)' },
            { en: 'Working together', th: 'ทำงานร่วมกัน' },
            { en: 'Alone', th: 'ทำคนเดียว' },
            { en: 'Inverse proportion', th: 'การแปรผกผัน' },
            { en: 'Man-days / man-hours', th: 'ปริมาณงานคิดเป็นคน-วัน / คน-ชั่วโมง' },
            { en: 'Inlet pipe / outlet (drain)', th: 'ท่อน้ำเข้า / ท่อระบายออก' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-tanks',
          params: { a: 7.5, b: 5 },
          caption: {
            th: 'ค่าเริ่มต้นคือโจทย์ปี 2025 ข้อ 2 (7.5 วัน กับ 5 วัน) ถังที่ช่วยกันเต็มก่อนเสมอ และเร็วกว่าคนที่เร็วที่สุด',
            en: 'Starts at 2025 Q2 (7.5 and 5 days). The shared tank always fills first, faster than even the quicker worker.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สูตรลัด 2 คน', en: 'Two-worker shortcut' },
          expr: 'T = ab / (a + b)',
          vars: [
            { sym: 'a, b', meaning: { th: 'เวลาที่แต่ละคนทำเสร็จคนเดียว', en: 'each worker\'s time alone' } },
            { sym: 'T', meaning: { th: 'เวลาเมื่อทำพร้อมกัน', en: 'time working together' } },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q2',
          q: {
            th: 'A ทำงานชิ้นหนึ่งเสร็จใน 7.5 วัน B ทำงานเดียวกันเสร็จใน 5 วัน ถ้าช่วยกันทำจะเสร็จในกี่วัน',
            en: 'A can finish a job in 7.5 days. B can finish the same job in 5 days. If they work together, how long will it take?',
          },
          choices: ['3', '3.5', '4', '4.5', NONE],
          answer: 0,
          steps: [
            { th: 'สูตรลัด `T = ab/(a + b) = (7.5 × 5)/(7.5 + 5) = 37.5/12.5`', en: 'Shortcut: `T = ab/(a + b) = (7.5 × 5)/(7.5 + 5) = 37.5/12.5`.' },
            { th: '`= 3` วัน ตอบ A (เช็กสมเหตุสมผล: ต้องน้อยกว่า 5 วันของคนที่เร็วกว่า)', en: '`= 3` days. Answer A. (Sense check: it must be under the faster worker\'s 5 days.)' },
          ],
          calc: { got: () => (7.5 * 5) / (7.5 + 5), want: 3 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q6',
          q: {
            th: 'เครื่องจักร x, y, z ทำงานร่วมกันเสร็จใน 3 ชั่วโมง ส่วน x กับ y ทำร่วมกันเสร็จใน 4 ชั่วโมง ถ้า z ทำคนเดียวจะใช้กี่ชั่วโมง',
            en: 'Machines x, y and z working together finish a job in 3 hours. Machines x and y together finish it in 4 hours. How many hours does z take alone?',
          },
          choices: ['12', '6', '8', '10', NONE],
          answer: 0,
          steps: [
            { th: 'อัตรารวม 3 เครื่อง = 1/3 งานต่อชั่วโมง อัตรา x + y = 1/4', en: 'All three: 1/3 job per hour. x + y: 1/4 job per hour.' },
            { th: 'อัตราของ z = `1/3 − 1/4 = 4/12 − 3/12 = 1/12`', en: 'z\'s rate: `1/3 − 1/4 = 4/12 − 3/12 = 1/12`.' },
            { th: 'z ทำคนเดียว 12 ชั่วโมง ตอบ A', en: 'So z alone takes 12 hours. Answer A.' },
          ],
          calc: { got: () => 1 / (1 / 3 - 1 / 4), want: 12, tol: 1e-9 },
        },
        {
          kind: 'example',
          q: {
            th: 'ช่างเทคนิค 8 คนซ่อมเครื่องยนต์เสร็จใน 18 วัน ถ้าก่อนเริ่มงานมีช่าง 2 คนถูกย้ายไปงานอื่น ช่างที่เหลือจะใช้เวลากี่วัน (ทุกคนทำงานเร็วเท่ากัน)',
            en: '8 technicians can overhaul an engine in 18 days. If 2 of them are reassigned before work starts, how many days will the rest need? (All work at the same rate.)',
          },
          choices: ['13.5', '20', '24', '26', NONE],
          answer: 2,
          steps: [
            { th: 'งานทั้งหมด = `8 × 18 = 144` คน-วัน (man-days)', en: 'Total work: `8 × 18 = 144` man-days.' },
            { th: 'เหลือ 6 คน: `144 ÷ 6 = 24` วัน ตอบ C (คนน้อยลง วันต้องมากขึ้น: แปรผกผัน)', en: '6 workers left: `144 ÷ 6 = 24` days. Answer C. (Fewer workers, more days: inverse proportion.)' },
          ],
          calc: { got: () => (8 * 18) / 6, want: 24 },
        },
        {
          kind: 'check',
          q: {
            th: 'ท่อเติมน้ำเต็มถังใน 6 ชั่วโมง ท่อระบายทำให้ถังเต็มหมดใน 9 ชั่วโมง ถ้าเปิดพร้อมกันตอนถังว่าง จะเต็มในกี่ชั่วโมง',
            en: 'A pipe fills a tank in 6 hours; a drain empties the full tank in 9 hours. With both open from empty, how long until the tank is full?',
          },
          choices: ['3', '7.5', '15', '18'],
          answer: 3,
          why: {
            th: 'ท่อระบายเป็นอัตราลบ: `1/6 − 1/9 = 3/18 − 2/18 = 1/18` จึงใช้ 18 ชั่วโมง',
            en: 'The drain counts as negative: `1/6 − 1/9 = 3/18 − 2/18 = 1/18`, so 18 hours.',
          },
          calc: { got: () => 1 / (1 / 6 - 1 / 9), want: 18, tol: 1e-9 },
        },
        {
          kind: 'tip',
          body: {
            th: '**ห้ามเฉลี่ยเวลา!** (7.5 + 5)/2 = 6.25 วันไม่ใช่คำตอบ คำตอบของ "ช่วยกันทำ" ต้องน้อยกว่าเวลาของคนที่เร็วที่สุดเสมอ ใช้ข้อนี้ตัดช้อยส์ได้ทันที',
            en: '**Never average the times.** (7.5 + 5)/2 = 6.25 days is wrong. A "together" answer is always less than the fastest worker\'s time, which lets you cross out choices instantly.',
          },
        },
        {
          kind: 'see',
          to: 'tutor/math/man-days',
          label: { th: 'ฝึกเพิ่ม: โจทย์ Man-days จากชุด Tutor', en: 'More practice: man-days in the Tutor course' },
        },
      ],
    },

    // ── 5 ──────────────────────────────────────────────────────────────────
    {
      id: 'age-word',
      title: { th: 'โจทย์อายุและโจทย์ปัญหา', en: 'Age and word problems' },
      summary: {
        th: 'แปลงประโยคภาษาอังกฤษเป็นสมการ: ตั้งตัวแปร, ระบบสมการ 2 ตัวแปร, ผลต่างกำลังสอง และโจทย์กำไร',
        en: 'Turn English sentences into equations: define the unknown, solve two-variable systems, use the difference of squares, write profit expressions.',
      },
      minutes: 12,
      weight: { th: 'ข้อสอบ 2025: ข้อ 9, 10, 11, 24', en: '2025 paper: Q9, Q10, Q11, Q24' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'โจทย์ปัญหาในข้อสอบนี้ยากที่ **การอ่านภาษาอังกฤษ** มากกว่าคณิต ขั้นตอนที่ใช้ได้ทุกข้อ\n\n- ตั้งตัวแปร: "Let L = Lisa\'s age now"\n- แปลทีละวลี: "35 years older than" → `+ 35`, "twice" → `× 2`, "in 10 years" → `+ 10 ทุกคน`\n- ได้ 2 สมการ 2 ตัวแปร → แทนค่า (substitution) หรือกำจัดตัวแปร (elimination)\n- แทนค่ากลับเพื่อเช็กคำตอบ\n\nความจริงที่ช่วยมาก: **ผลต่างอายุไม่เคยเปลี่ยน** พ่อแก่กว่าลูก 35 ปี วันนี้ อีก 10 ปี หรือ 10 ปีก่อนก็ยัง 35 ปี',
            en: 'Word problems in this paper are hard because of the **English**, not the maths. A routine that works every time:\n\n- Define the unknown: "Let L = Lisa\'s age now".\n- Translate phrase by phrase: "35 years older than" → `+ 35`, "twice" → `× 2`, "in 10 years" → `+ 10 for everyone`.\n- Two equations, two unknowns → substitution or elimination.\n- Substitute back to check.\n\nOne fact helps a lot: **an age gap never changes**. A father 35 years older is still 35 years older in 10 years, or 10 years ago.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'years older than', th: 'แก่กว่า … ปี' },
            { en: 'twice / three times as old as', th: 'อายุเป็น 2 / 3 เท่าของ' },
            { en: 'in 10 years / 10 years ago', th: 'อีก 10 ปี / เมื่อ 10 ปีก่อน' },
            { en: 'perimeter / area', th: 'ความยาวรอบรูป / พื้นที่' },
            { en: 'cost price / selling price', th: 'ราคาทุน / ราคาขาย' },
            { en: 'profit = revenue − cost', th: 'กำไร = รายรับ − ต้นทุน' },
            { en: 'Which expression represents …?', th: 'นิพจน์ใดแทน … ได้ถูกต้อง' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-ages',
          params: { kid: 25, gap: 35, n: 10 },
          caption: {
            th: 'ค่าเริ่มต้นคือคำตอบของโจทย์ปี 2025 ข้อ 10: ลิซ่า 25 พ่อ 60 อีก 10 ปีเป็น 35 กับ 70 พอดี 2 เท่า ลองเลื่อน n แล้วดูว่าอัตราส่วนเปลี่ยน แต่ผลต่างไม่เปลี่ยน',
            en: 'Starts at the answer to 2025 Q10: Lisa 25, father 60, and in 10 years 35 and 70, exactly twice. Move n: the ratio changes, the gap does not.',
          },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q10',
          q: {
            th: 'พ่ออายุมากกว่าลิซ่า 35 ปี อีก 10 ปีพ่อจะมีอายุเป็น 2 เท่าของลิซ่า ปัจจุบันพ่ออายุเท่าใด',
            en: 'A father is 35 years older than Lisa. In 10 years, the father will be twice Lisa\'s age. How old is the father now?',
          },
          choices: ['50', '55', '60', '65', NONE],
          answer: 2,
          steps: [
            { th: 'ให้ L = อายุลิซ่าตอนนี้ พ่อ = L + 35', en: 'Let L = Lisa\'s age now; father = L + 35.' },
            { th: 'อีก 10 ปี: `(L + 35) + 10 = 2(L + 10)` → `L + 45 = 2L + 20` → `L = 25`', en: 'In 10 years: `(L + 35) + 10 = 2(L + 10)` → `L + 45 = 2L + 20` → `L = 25`.' },
            { th: 'พ่อ = 25 + 35 = 60 ตอบ C (เช็ก: 70 = 2 × 35 ✓)', en: 'Father = 25 + 35 = 60. Answer C. (Check: 70 = 2 × 35 ✓)' },
          ],
          calc: { got: () => 45 - 20 + 35, want: 60 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q11',
          q: {
            th: 'ถ้า x − y = 5 และ x + y = 10 แล้ว (x² − y²)² เท่ากับเท่าใด',
            en: 'If x − y = 5 and x + y = 10, then (x² − y²)² = ?',
          },
          choices: ['2500', '100', '500', '1250', NONE],
          answer: 0,
          steps: [
            { th: 'ไม่ต้องแก้หา x, y ใช้ผลต่างกำลังสอง `x² − y² = (x − y)(x + y) = 5 × 10 = 50`', en: 'No need to find x and y. Difference of squares: `x² − y² = (x − y)(x + y) = 5 × 10 = 50`.' },
            { th: '`50² = 2500` ตอบ A', en: '`50² = 2500`. Answer A.' },
          ],
          calc: { got: () => (5 * 10) ** 2, want: 2500 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q9',
          q: {
            th: 'ที่ดินสี่เหลี่ยมผืนผ้ามีความยาวรอบรูป 120 เมตร ด้านหนึ่งยาวกว่าอีกด้าน 4 เมตร พื้นที่เท่าใด',
            en: 'A rectangular plot has a perimeter of 120 m. One side is 4 m longer than the other. Find the area.',
          },
          choices: ['896', '840', '900', '960', NONE],
          answer: 0,
          steps: [
            { th: 'ครึ่งหนึ่งของเส้นรอบรูป = กว้าง + ยาว = 60', en: 'Half the perimeter: width + length = 60.' },
            { th: 'ด้าน x กับ x + 4: `2x + 4 = 60` → `x = 28` อีกด้าน 32', en: 'Sides x and x + 4: `2x + 4 = 60` → `x = 28`, other side 32.' },
            { th: 'พื้นที่ `28 × 32 = 896` ตารางเมตร ตอบ A (เคล็ด: 28 × 32 = 30² − 2² = 896)', en: 'Area `28 × 32 = 896` m². Answer A. (Trick: 28 × 32 = 30² − 2² = 896.)' },
          ],
          calc: { got: () => 28 * 32, want: 896 },
        },
        {
          kind: 'check',
          q: {
            th: 'ซื้อสินค้า x ชิ้น ราคาชิ้นละ 380 บาท ขายได้ทั้งหมดยกเว้น y ชิ้น ในราคาชิ้นละ 500 บาท ได้กำไร z บาท สมการใดถูกต้อง',
            en: 'x items are bought at 380 baht each. All but y of them are sold at 500 baht each, for a profit of z baht. Which equation is correct?',
          },
          choices: ['z = 500(x − y) − 380x', 'z = 500y − 380x', 'z = 500x − 380(x − y)', 'z = 500(y − x) − 380x'],
          answer: 0,
          why: {
            th: 'รายรับมาจากชิ้นที่ขายได้ `(x − y)` ชิ้น × 500 ส่วนต้นทุนจ่ายไปครบทั้ง x ชิ้น × 380 กำไร = รายรับ − ต้นทุน (แนวเดียวกับปี 2025 ข้อ 24 ซึ่งโจทย์ที่จำมาไม่ชัด)',
            en: 'Revenue comes only from the `(x − y)` items sold, at 500 each; the cost is paid on all x items at 380. Profit = revenue − cost. (Same idea as 2025 Q24, whose recalled wording is unclear.)',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'เห็น `x² − y²` ให้นึกถึง `(x − y)(x + y)` ทันที และเห็นคูณเลขใกล้กันอย่าง 28 × 32 ก็ใช้ `(30 − 2)(30 + 2)` คิดในใจได้เร็วกว่ากดเครื่อง (ห้องสอบไม่ให้ใช้เครื่องคิดเลข)',
            en: 'See `x² − y²`, think `(x − y)(x + y)`. See a product like 28 × 32, think `(30 − 2)(30 + 2)`: faster than long multiplication, and no calculators are allowed.',
          },
        },
        {
          kind: 'see',
          to: 'tutor/math/age-time',
          label: { th: 'ฝึกเพิ่ม: โจทย์อายุแบบนักบินจากชุด Tutor', en: 'More practice: pilot-themed age problems in the Tutor course' },
        },
      ],
    },

    // ── 6 ──────────────────────────────────────────────────────────────────
    {
      id: 'percent-interest',
      title: { th: 'ร้อยละ ภาษี และดอกเบี้ย', en: 'Percent, tax and interest' },
      summary: {
        th: 'คิดร้อยละเป็นตัวคูณ แล้วลดแลกแจกแถม ภาษี VAT ดอกเบี้ยเชิงเดียว ทบต้น และการลดลงแบบเลขยกกำลังจะเป็นเรื่องเดียวกันหมด',
        en: 'Treat percentages as multipliers, and discounts, VAT, simple and compound interest and exponential decay all become the same idea.',
      },
      minutes: 12,
      weight: { th: 'ข้อสอบ 2025: ข้อ 14, 15, 16, 19', en: '2025 paper: Q14, Q15, Q16, Q19' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'เปลี่ยนร้อยละเป็น **ตัวคูณ (multiplier)**: ลด 10% → `× 0.90`, เพิ่ม 7% → `× 1.07` การเปลี่ยนหลายครั้งต่อกันก็คูณต่อกันไปเลย\n\n- **ดอกเบี้ยเชิงเดียว (simple interest):** ดอกเบี้ยคิดจากเงินต้นเท่าเดิมทุกปี → `A = P(1 + rt)` กราฟเป็นเส้นตรง\n- **ดอกเบี้ยทบต้น (compound interest):** ดอกเบี้ยปีนี้ไปงอกดอกต่อปีหน้า → `A = P(1 + r)ᵗ` กราฟโค้งขึ้น (exponential)\n- **ลดลงคงที่เป็นร้อยละ (exponential decay):** `A = P(1 − r)ᵗ` เช่น ประชากรลด 2% ต่อปี → `× 0.98` ทุกปี',
            en: 'Turn percentages into **multipliers**: 10% off → `× 0.90`, plus 7% → `× 1.07`. Several changes in a row simply multiply.\n\n- **Simple interest:** interest on the same principal every year → `A = P(1 + rt)`, a straight line.\n- **Compound interest:** this year\'s interest earns interest next year → `A = P(1 + r)ᵗ`, a curve bending up (exponential).\n- **Exponential decay:** a steady percentage loss → `A = P(1 − r)ᵗ`. A population falling 2% a year is `× 0.98` each year.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Discount', th: 'ส่วนลด' },
            { en: 'Sales tax / VAT', th: 'ภาษีขาย / ภาษีมูลค่าเพิ่ม (ไทย 7%)' },
            { en: 'Principal (P)', th: 'เงินต้น' },
            { en: 'Annual interest rate (r)', th: 'อัตราดอกเบี้ยต่อปี' },
            { en: 'Simple interest', th: 'ดอกเบี้ยเชิงเดียว (ไม่ทบต้น)' },
            { en: 'Compound interest', th: 'ดอกเบี้ยทบต้น' },
            { en: 'Exponential growth / decay', th: 'การเพิ่ม / ลดแบบเลขยกกำลัง' },
            { en: 'Deposit / withdraw', th: 'ฝากเงิน / ถอนเงิน' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-growth',
          params: { p: 10000, r: 5, years: 20 },
          caption: {
            th: 'ช่วงแรกเส้นทั้งสองแทบทับกัน แต่ยิ่งนานทบต้นยิ่งทิ้งห่าง สลับเป็น "ลดลง" เพื่อดูแบบประชากรลดปีละ r%',
            en: 'The lines start almost together, then compound pulls away. Switch to "Decay" to see a population falling r% a year.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'ดอกเบี้ยเชิงเดียว', en: 'Simple interest' },
          expr: 'A = P(1 + rt)',
          vars: [
            { sym: 'A', meaning: { th: 'เงินรวมตอนท้าย', en: 'final amount' } },
            { sym: 'r', meaning: { th: 'อัตราต่อปี เป็นทศนิยม (2.5% = 0.025)', en: 'rate per year as a decimal (2.5% = 0.025)' } },
            { sym: 't', meaning: { th: 'จำนวนปี', en: 'years' } },
          ],
        },
        {
          kind: 'formula',
          label: { th: 'ทบต้น / ลดลงเป็นร้อยละ', en: 'Compound growth / percentage decay' },
          expr: 'A = P(1 + r)ᵗ    A = P(1 − r)ᵗ',
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q14',
          q: {
            th: 'เสื้อราคา 1,500 บาท ลดราคา 10% แล้วคิดภาษีขาย 7% ต้องจ่ายเท่าใด',
            en: 'A shirt costs 1,500. It is discounted 10%, then 7% sales tax is added. How much must be paid?',
          },
          choices: ['1350', '1444.5', '1250.5', '1605', NONE],
          answer: 1,
          steps: [
            { th: 'ลด 10%: `1500 × 0.9 = 1350`', en: '10% off: `1500 × 0.9 = 1350`.' },
            { th: 'บวกภาษี 7%: `1350 × 1.07 = 1350 + 94.5 = 1444.5` ตอบ B', en: 'Add 7% tax: `1350 × 1.07 = 1350 + 94.5 = 1444.5`. Answer B.' },
          ],
          calc: { got: () => 1500 * 0.9 * 1.07, want: 1444.5, tol: 1e-6 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q16',
          q: {
            th: 'ฝากเงิน 10,000 บาท ดอกเบี้ยเชิงเดียว 2.5% ต่อปี ไม่ฝากเพิ่มไม่ถอน ผ่านไป 5 ปีมีเงินในบัญชีเท่าใด',
            en: 'An initial deposit of 10,000 earns 2.5% simple interest per year. With no further deposits or withdrawals, how much is in the account after 5 years?',
          },
          choices: ['11,250', '11,000', '11,900', '10,250', NONE],
          answer: 0,
          steps: [
            { th: 'ดอกเบี้ยต่อปี `10,000 × 0.025 = 250` บาท', en: 'Interest per year: `10,000 × 0.025 = 250`.' },
            { th: '5 ปี = 1,250 บาท รวม `10,000 + 1,250 = 11,250` ตอบ A', en: 'Five years: 1,250. Total `10,000 + 1,250 = 11,250`. Answer A.' },
          ],
          calc: { got: () => 10000 * (1 + 0.025 * 5), want: 11250, tol: 1e-6 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q15',
          q: {
            th: 'ประชากร 66,000,000 คน ลดลง 2% ทุกปี ผ่านไป t ปีจะมีประชากรเท่าใด',
            en: 'A population of 66,000,000 decreases by 2% each year. What is the population after t years?',
          },
          choices: ['66,000,000(0.98)ᵗ', '66,000,000(0.02)ᵗ', '66,000,000(0.02t)', '66,000,000(0.98t)', NONE],
          answer: 0,
          steps: [
            { th: 'ลด 2% ต่อปี = เหลือ 98% = คูณ 0.98 ทุกปี', en: 'Losing 2% a year leaves 98%: multiply by 0.98 each year.' },
            { th: 't ปีคูณ 0.98 ซ้ำ t ครั้ง → `66,000,000(0.98)ᵗ` ตอบ A (ตัวลวงคือ 0.02 ซึ่งเป็นส่วนที่หายไป ไม่ใช่ส่วนที่เหลือ)', en: 'Over t years, multiply by 0.98 t times → `66,000,000(0.98)ᵗ`. Answer A. (0.02 is the trap: that is the part lost, not the part left.)' },
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'สินค้าขึ้นราคา 20% แล้วลดราคา 20% ราคาสุดท้ายเทียบกับราคาเดิมเป็นอย่างไร',
            en: 'A price rises 20%, then falls 20%. How does the final price compare with the original?',
          },
          choices: [
            { th: 'เท่าเดิม', en: 'The same' },
            { th: 'ลดลง 4%', en: '4% lower' },
            { th: 'เพิ่มขึ้น 4%', en: '4% higher' },
            { th: 'ลดลง 2%', en: '2% lower' },
          ],
          answer: 1,
          why: {
            th: 'ตัวคูณ `1.2 × 0.8 = 0.96` เหลือ 96% ของเดิม = ลดลง 4% (ลด 20% ของราคาที่สูงขึ้นแล้ว จึงลดมากกว่าที่เพิ่ม)',
            en: 'Multipliers: `1.2 × 0.8 = 0.96`, so 96% of the original, 4% lower. (The 20% cut is taken from the higher price.)',
          },
          calc: { got: () => 1.2 * 0.8, want: 0.96, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: {
            th: 'ฝากเงิน P บาท ได้ดอกเบี้ยทบต้นปีละ r ผ่านไป t ปีจะมีเงินเท่าใด (แนวปี 2025 ข้อ 19)',
            en: 'A deposit of P earns compound interest at rate r per year. What is the amount after t years? (Style of 2025 Q19)',
          },
          choices: ['P(1 + rt)', 'P(1 + r)ᵗ', 'P(1 − r)ᵗ', 'P + rᵗ'],
          answer: 1,
          why: {
            th: 'ทบต้นคือคูณ (1 + r) ซ้ำทุกปี ส่วน P(1 + rt) คือเชิงเดียว และ P(1 − r)ᵗ คือลดลง',
            en: 'Compound means multiplying by (1 + r) every year. P(1 + rt) is simple interest; P(1 − r)ᵗ is decay.',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'ลดก่อนแล้วบวกภาษี หรือบวกภาษีก่อนแล้วลด ได้คำตอบเท่ากัน เพราะ `0.9 × 1.07 = 1.07 × 0.9` เลือกลำดับที่คิดในใจง่ายกว่าได้เลย',
            en: 'Discount then tax, or tax then discount, gives the same answer because `0.9 × 1.07 = 1.07 × 0.9`. Use whichever order is easier in your head.',
          },
        },
      ],
    },

    // ── 7 ──────────────────────────────────────────────────────────────────
    {
      id: 'geometry',
      title: { th: 'เรขาคณิต: วงกลม พื้นที่ ปริมาตร', en: 'Geometry: circles, areas, volumes' },
      summary: {
        th: 'มุมในวงกลม สี่เหลี่ยมแนบในวงกลม วงแหวน ปริมาตรทรงกลมกับลูกบาศก์ และการเปรียบเทียบผลคูณเลขใหญ่',
        en: 'Circle angles, a square inside a circle, the annulus, sphere and cube volumes, and comparing big products.',
      },
      minutes: 14,
      weight: { th: 'ข้อสอบ 2025: ข้อ 4, 5, 8, 17, 18, 23', en: '2025 paper: Q4, Q5, Q8, Q17, Q18, Q23' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ทฤษฎีที่ออกบ่อยที่สุดคือ **มุมในส่วนโค้ง (inscribed angle) = ครึ่งหนึ่งของมุมที่จุดศูนย์กลาง (central angle)** ที่รองรับส่วนโค้งเดียวกัน ผลตามมาคือ\n\n- มุมในครึ่งวงกลม (รองรับเส้นผ่านศูนย์กลาง) = 90°\n- มุมในส่วนโค้งเดียวกันเท่ากันหมด ไม่ว่าจุดยอดอยู่ตรงไหนบนวง\n- สี่เหลี่ยมจัตุรัสแนบในวงกลม: เส้นทแยงมุม = เส้นผ่านศูนย์กลาง → ด้าน = r√2',
            en: 'The most tested theorem: **an inscribed angle is half the central angle** standing on the same arc. It follows that:\n\n- an angle in a semicircle (standing on a diameter) is 90°\n- inscribed angles on the same arc are all equal, wherever the vertex sits on the circle\n- a square inscribed in a circle has its diagonal equal to the diameter, so its side is r√2',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Inscribed angle', th: 'มุมในส่วนโค้ง (จุดยอดอยู่บนวงกลม)' },
            { en: 'Central angle', th: 'มุมที่จุดศูนย์กลาง' },
            { en: 'Arc / chord', th: 'ส่วนโค้ง / คอร์ด' },
            { en: 'Radius / diameter', th: 'รัศมี / เส้นผ่านศูนย์กลาง' },
            { en: 'Circumference', th: 'เส้นรอบวง' },
            { en: 'Inscribed in a circle', th: 'แนบในวงกลม (มุมทุกมุมแตะวงกลม)' },
            { en: 'Annulus', th: 'วงแหวน (พื้นที่ระหว่างวงกลม 2 วงที่มีจุดศูนย์กลางร่วม)' },
            { en: 'Sphere / cube / cylinder / cone', th: 'ทรงกลม / ลูกบาศก์ / ทรงกระบอก / กรวย' },
            { en: 'Surface area / volume', th: 'พื้นที่ผิว / ปริมาตร' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-circle',
          params: { central: 88 },
          caption: {
            th: 'ตั้งไว้ที่มุมจุดศูนย์กลาง 88° ตามปี 2025 ข้อ 5 จุด P วิ่งไปรอบวงแต่มุม APB ค้างที่ 44° ตลอด',
            en: 'Set to a central angle of 88°, as in 2025 Q5. P runs round the circle, yet ∠APB stays at 44°.',
          },
        },
        {
          kind: 'table',
          caption: { th: 'สูตรที่ต้องจำ', en: 'Formulas to know' },
          head: [{ th: 'รูป', en: 'Shape' }, { th: 'พื้นที่ / ปริมาตร', en: 'Area / volume' }, { th: 'อื่น ๆ', en: 'Other' }],
          rows: [
            [{ th: 'วงกลม', en: 'Circle' }, '`πr²`', { th: 'เส้นรอบวง `2πr`', en: 'circumference `2πr`' }],
            [{ th: 'วงแหวน', en: 'Annulus' }, '`π(R² − r²)`', { th: 'R = รัศมีนอก, r = รัศมีใน', en: 'R outer, r inner' }],
            [{ th: 'ลูกบาศก์ ด้าน a', en: 'Cube, side a' }, '`a³`', { th: 'พื้นที่ผิว `6a²`', en: 'surface area `6a²`' }],
            [{ th: 'ทรงกลม', en: 'Sphere' }, '`(4/3)πr³`', { th: 'พื้นที่ผิว `4πr²`', en: 'surface area `4πr²`' }],
            [{ th: 'ทรงกระบอก', en: 'Cylinder' }, '`πr²h`', { th: 'กรวย = 1/3 ของทรงกระบอก', en: 'cone = 1/3 of the cylinder' }],
            [{ th: 'สามเหลี่ยม', en: 'Triangle' }, '`½ × base × height`', { th: 'มุมภายในรวม 180°', en: 'angles add to 180°' }],
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q5',
          q: {
            th: 'ในรูปวงกลม มุมที่จุดศูนย์กลางเท่ากับ 88° มุม x ซึ่งเป็นมุมในส่วนโค้งที่รองรับส่วนโค้งเดียวกันมีขนาดเท่าใด',
            en: 'In a circle, the central angle is 88°. Find the inscribed angle x standing on the same arc.',
          },
          choices: ['22', '33', '44', '88', NONE],
          answer: 2,
          steps: [
            { th: 'มุมในส่วนโค้ง = ครึ่งหนึ่งของมุมที่จุดศูนย์กลาง: `88° ÷ 2 = 44°` ตอบ C', en: 'Inscribed = half the central angle: `88° ÷ 2 = 44°`. Answer C.' },
            { th: 'หมายเหตุ: โจทย์ที่จำมาไม่มีรูป ถ้า 88° เป็นมุมในส่วนโค้งแทน มุมที่จุดศูนย์กลางจะเป็น 176° ซึ่งไม่มีในช้อยส์ จึงอ่านได้แบบเดียวคือ 88° อยู่ที่จุดศูนย์กลาง', en: 'Note: the recalled question lost its diagram. If 88° were the inscribed angle, the central angle would be 176°, which is not a choice, so 88° must be the central angle.' },
          ],
          calc: { got: () => 88 / 2, want: 44 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q8',
          q: {
            th: 'สี่เหลี่ยมจัตุรัส ABCD แนบในวงกลมรัศมี 5√2 ความยาวรอบรูปของสี่เหลี่ยมเท่าใด',
            en: 'Square ABCD is inscribed in a circle of radius 5√2. Find its perimeter.',
          },
          choices: ['40', '10', '20', '30', NONE],
          answer: 0,
          steps: [
            { th: 'เส้นทแยงมุม = เส้นผ่านศูนย์กลาง = `2 × 5√2 = 10√2`', en: 'Diagonal = diameter = `2 × 5√2 = 10√2`.' },
            { th: 'ด้าน = เส้นทแยง ÷ √2 = 10 รอบรูป `4 × 10 = 40` ตอบ A', en: 'Side = diagonal ÷ √2 = 10. Perimeter `4 × 10 = 40`. Answer A.' },
          ],
          calc: { got: () => 4 * ((2 * 5 * Math.SQRT2) / Math.SQRT2), want: 40, tol: 1e-9 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q23',
          q: {
            th: 'วงแหวนที่แรเงามีพื้นที่ 12π รัศมีวงในเท่ากับ 2 รัศมีวงนอก r เท่าใด',
            en: 'A shaded annulus has area 12π. The inner radius is 2. Find the outer radius r.',
          },
          choices: ['4', '2', '6', '8', NONE],
          answer: 0,
          steps: [
            { th: '`π(r² − 2²) = 12π` → `r² − 4 = 12` → `r² = 16`', en: '`π(r² − 2²) = 12π` → `r² − 4 = 12` → `r² = 16`.' },
            { th: '`r = 4` หน่วย ตอบ A', en: '`r = 4` units. Answer A.' },
          ],
          calc: { got: () => Math.sqrt(12 + 4), want: 4 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q17',
          q: {
            th: 'ทรงกลมรัศมี ∛3 เมตร มีปริมาตรมากกว่าลูกบาศก์ด้านยาว 1 เมตรอยู่เท่าใด (ใช้ π = 3.14)',
            en: 'A sphere of radius ∛3 m has a volume greater than a cube of side 1 m by how much? (Use π = 3.14.)',
          },
          choices: ['11.56', '9.56', '10.56', '12.56', NONE],
          answer: 0,
          steps: [
            { th: 'r = ∛3 แปลว่า `r³ = 3` ปริมาตรทรงกลม `(4/3)π(3) = 4π = 4 × 3.14 = 12.56`', en: 'r = ∛3 means `r³ = 3`. Sphere volume: `(4/3)π(3) = 4π = 4 × 3.14 = 12.56`.' },
            { th: 'ลูกบาศก์ `1³ = 1` ผลต่าง `12.56 − 1 = 11.56` ลูกบาศก์เมตร ตอบ A', en: 'Cube: `1³ = 1`. Difference: `12.56 − 1 = 11.56` m³. Answer A.' },
          ],
          calc: { got: () => (4 / 3) * PI * 3 - 1, want: 11.56, tol: 1e-9 },
        },
        {
          kind: 'tip',
          body: {
            th: '**ข้อ 17 ที่จดมาเขียนว่า "radius 3" แต่มีเครื่องหมาย ∛ หลุดอยู่** ถ้ารัศมี 3 จริง ผลต่างจะเป็น 113.04 − 1 = 112.04 ซึ่งไม่ตรงกับช้อยส์ใดเลย การอ่านว่ารัศมี ∛3 ให้ 11.56 ตรงกับช้อยส์ A พอดี (ชุดฝึก Practice Set 2 ก็ใช้รัศมี ∛3) จึงน่าจะเป็นโจทย์จริง แต่ถ้าเจอในห้องสอบให้อ่านตัวเลขให้ชัดก่อน\n\nสังเกต: รัศมีเป็นรากที่สาม = โจทย์ตั้งใจให้ r³ ออกมาเป็นเลขกลม ๆ',
            en: '**The noted Q17 says "radius 3" with a stray ∛.** With radius 3 the difference would be 113.04 − 1 = 112.04, which matches no choice. Reading the radius as ∛3 gives 11.56, exactly choice A (Practice Set 2 uses ∛3 as well), so that is most likely the real question. In the exam, read the numbers carefully.\n\nPattern: a cube-root radius means the setter wants r³ to come out round.',
            },
          pose: 'think',
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q18',
          q: {
            th: 'ลูกบาศก์มีปริมาตร 343 ลูกบาศก์เมตร พื้นที่ผิวเท่าใด',
            en: 'A cube has a volume of 343 m³. What is its surface area?',
          },
          choices: ['294 m²', '196 m²', '216 m²', '392 m²', NONE],
          answer: 0,
          steps: [
            { th: '`a³ = 343` → `a = 7` (จำกำลังสามไว้: 4³=64, 5³=125, 6³=216, 7³=343, 8³=512, 9³=729)', en: '`a³ = 343` → `a = 7`. (Know your cubes: 4³=64, 5³=125, 6³=216, 7³=343, 8³=512, 9³=729.)' },
            { th: 'พื้นที่ผิว `6a² = 6 × 49 = 294` ตารางเมตร ตอบ A', en: 'Surface area `6a² = 6 × 49 = 294` m². Answer A.' },
          ],
          calc: { got: () => 6 * Math.cbrt(343) ** 2, want: 294, tol: 1e-9 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q4',
          q: {
            th: 'ให้ X = 10100 × 100101, Y = 10101 × 100100 และ Z = 10101 × 100101 ข้อใดเรียงลำดับถูกต้อง',
            en: 'Let X = 10100 × 100101, Y = 10101 × 100100 and Z = 10101 × 100101. Which ordering is correct?',
          },
          choices: ['Y < X < Z', 'X < Y < Z', 'Z < Y < X', 'X < Z < Y', NONE],
          answer: 1,
          steps: [
            { th: 'Z ใช้ตัวที่ใหญ่กว่าทั้งสองตัว จึงใหญ่สุด', en: 'Z multiplies the larger of each pair, so Z is the largest.' },
            { th: 'แยก X: `10100 × (100100 + 1) = 10100 × 100100 + 10100`', en: 'Split X: `10100 × (100100 + 1) = 10100 × 100100 + 10100`.' },
            { th: 'แยก Y: `(10100 + 1) × 100100 = 10100 × 100100 + 100100`', en: 'Split Y: `(10100 + 1) × 100100 = 10100 × 100100 + 100100`.' },
            { th: 'ส่วนที่เหมือนกันตัดทิ้ง เทียบ 10100 กับ 100100 → Y > X จึงได้ X < Y < Z ตอบ B', en: 'The common part cancels; compare 10100 with 100100 → Y > X. So X < Y < Z. Answer B.' },
          ],
          calc: { got: () => (10101 * 100100 - 10100 * 100101 > 0 && 10101 * 100101 - 10101 * 100100 > 0 ? 1 : 0), want: 1 },
        },
        {
          kind: 'check',
          q: {
            th: 'วงกลมรัศมี 7 ซม. มีพื้นที่เท่าใด (ใช้ π = 22/7)',
            en: 'What is the area of a circle of radius 7 cm? (Use π = 22/7.)',
          },
          choices: ['44 cm²', '49 cm²', '154 cm²', '308 cm²'],
          answer: 2,
          why: {
            th: '`πr² = (22/7) × 49 = 22 × 7 = 154` ตร.ซม. (44 คือเส้นรอบวง 2πr)',
            en: '`πr² = (22/7) × 49 = 22 × 7 = 154` cm². (44 is the circumference, 2πr.)',
          },
          calc: { got: () => (22 / 7) * 49, want: 154, tol: 1e-9 },
        },
      ],
    },

    // ── 8 ──────────────────────────────────────────────────────────────────
    {
      id: 'statistics',
      title: { th: 'สถิติและความน่าจะเป็น', en: 'Statistics and probability' },
      summary: {
        th: 'ค่าเฉลี่ย มัธยฐาน ฐานนิยม จากตารางแจกแจงความถี่ หาค่าที่หายไปจากค่าเฉลี่ย ความน่าจะเป็น และลำดับการคำนวณ',
        en: 'Mean, median and mode from a frequency table, the missing value from a mean, probability, and the order of operations.',
      },
      minutes: 11,
      weight: { th: 'ข้อสอบ 2025: ข้อ 7, 20, 21, 22', en: '2025 paper: Q7, Q20, Q21, Q22' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '- **ค่าเฉลี่ย (mean):** ผลรวมทั้งหมด ÷ จำนวนข้อมูล จากตารางความถี่ใช้ `Σ(f·x) ÷ Σf`\n- **มัธยฐาน (median):** เรียงจากน้อยไปมากแล้วเอาตัวกลาง ถ้าจำนวนข้อมูลเป็นคู่ เอา 2 ตัวกลางมาเฉลี่ย\n- **ฐานนิยม (mode):** ค่าที่ซ้ำมากที่สุด\n- **หาค่าที่หายไป:** ผลรวมที่ต้องมี = ค่าเฉลี่ย × จำนวน แล้วลบผลรวมที่รู้แล้ว\n- **ความน่าจะเป็น:** `P(E) = n(E) / n(S)` และเหตุการณ์ต่อเนื่องใช้หลักการคูณ',
            en: '- **Mean:** total ÷ count. From a frequency table: `Σ(f·x) ÷ Σf`.\n- **Median:** sort, take the middle value. With an even count, average the two middle values.\n- **Mode:** the most frequent value.\n- **Missing value:** required total = mean × count; subtract the known values.\n- **Probability:** `P(E) = n(E) / n(S)`. For steps in a row, multiply the counts.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Mean / average', th: 'ค่าเฉลี่ยเลขคณิต' },
            { en: 'Median', th: 'มัธยฐาน' },
            { en: 'Mode', th: 'ฐานนิยม' },
            { en: 'Range', th: 'พิสัย (มากสุด − น้อยสุด)' },
            { en: 'Frequency', th: 'ความถี่' },
            { en: 'Probability', th: 'ความน่าจะเป็น' },
            { en: 'Outcome / sample space', th: 'ผลลัพธ์ / แซมเปิลสเปซ' },
            { en: 'Order of operations (PEMDAS / BODMAS)', th: 'ลำดับการคำนวณ: วงเล็บ ยกกำลัง คูณหาร บวกลบ' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-stats',
          caption: {
            th: 'ข้อมูลเริ่มต้นคือตารางในปี 2025 ข้อ 20 ค่าเฉลี่ยคือจุดที่ไม้กระดกสมดุล ลองเพิ่มความถี่ของ 95 แล้วดูค่าเฉลี่ยขยับมากกว่ามัธยฐาน',
            en: 'The data is the table from 2025 Q20. The mean is where the seesaw balances. Raise the frequency of 95 and watch the mean move more than the median.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'ค่าเฉลี่ยจากตารางความถี่', en: 'Mean from a frequency table' },
          expr: 'x̄ = Σ(f · x) / Σf',
          vars: [
            { sym: 'f', meaning: { th: 'ความถี่ของแต่ละค่า', en: 'frequency of each value' } },
            { sym: 'Σf', meaning: { th: 'จำนวนข้อมูลทั้งหมด', en: 'total number of data points' } },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q20',
          q: {
            th: 'ข้อมูล 10 ค่า: ค่า 75, 78, 86, 90, 95 มีความถี่ 2, 3, 1, 2, 2 ให้ x เป็นค่าเฉลี่ย และ y เป็นมัธยฐาน จงหา |x − y|',
            en: 'A table has 10 values. Value: 75, 78, 86, 90, 95; frequency: 2, 3, 1, 2, 2. Let x be the mean and y the median. Find |x − y|.',
          },
          choices: ['2', '1', '3', '4', NONE],
          answer: 0,
          steps: [
            { th: 'ผลรวม `75·2 + 78·3 + 86·1 + 90·2 + 95·2 = 150 + 234 + 86 + 180 + 190 = 840` ค่าเฉลี่ย `840/10 = 84`', en: 'Total: `75·2 + 78·3 + 86·1 + 90·2 + 95·2 = 150 + 234 + 86 + 180 + 190 = 840`. Mean `840/10 = 84`.' },
            { th: 'เรียง: 75, 75, 78, 78, 78, **86**… ตัวที่ 5 = 78 ตัวที่ 6 = 86 มัธยฐาน `(78 + 86)/2 = 82`', en: 'Sorted: 75, 75, 78, 78, 78, 86, … The 5th is 78 and the 6th is 86, so the median is `(78 + 86)/2 = 82`.' },
            { th: '`|84 − 82| = 2` ตอบ A', en: '`|84 − 82| = 2`. Answer A.' },
          ],
          calc: { got: () => Math.abs(840 / 10 - (78 + 86) / 2), want: 2 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q21',
          q: {
            th: 'จำนวน 7 จำนวนคือ 21, 24, 29, 22, 28, 25 และ x ถ้าค่าเฉลี่ยเท่ากับ 25 จงหา x',
            en: 'Seven numbers are 21, 24, 29, 22, 28, 25 and x. If the mean is 25, find x.',
          },
          choices: ['26', '25', '24', '27', NONE],
          answer: 0,
          steps: [
            { th: 'ผลรวมที่ต้องมี `7 × 25 = 175`', en: 'Required total: `7 × 25 = 175`.' },
            { th: 'ผลรวมที่รู้ `21 + 24 + 29 + 22 + 28 + 25 = 149` ดังนั้น `x = 175 − 149 = 26` ตอบ A', en: 'Known total: `21 + 24 + 29 + 22 + 28 + 25 = 149`, so `x = 175 − 149 = 26`. Answer A.' },
          ],
          calc: { got: () => 7 * 25 - (21 + 24 + 29 + 22 + 28 + 25), want: 26 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q7',
          q: {
            th: '2025 + 2025 × 0 + 2025 ÷ 2025 = ?',
            en: '2025 + 2025 × 0 + 2025 ÷ 2025 = ?',
          },
          choices: ['2025', '1', '2026', '0', NONE],
          answer: 2,
          steps: [
            { th: 'คูณหารก่อนบวกลบ: `2025 × 0 = 0` และ `2025 ÷ 2025 = 1`', en: 'Multiply and divide before adding: `2025 × 0 = 0` and `2025 ÷ 2025 = 1`.' },
            { th: '`2025 + 0 + 1 = 2026` ตอบ C (ตัวลวง: คิดซ้ายไปขวาจะได้ 1)', en: '`2025 + 0 + 1 = 2026`. Answer C. (Trap: going left to right gives 1.)' },
          ],
          calc: { got: () => 2025 + 2025 * 0 + 2025 / 2025, want: 2026 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q22',
          q: {
            th: 'กุญแจรหัสมี 3 วง แต่ละวงหมุนได้เลข 1–100 ถ้ารู้ว่ารหัสที่ถูกเป็นเลขเดียวกันทั้ง 3 วง (เช่น 12-12-12) โอกาสที่จะเปิดได้ในการลองครั้งเดียวคือเท่าใด',
            en: 'A lock has 3 wheels, each showing 1–100. If you know the code uses the same number on all three wheels (e.g. 12-12-12), what is the probability of opening it in one try?',
          },
          choices: ['0.01', '0.001', '0.0001', '0.00001', NONE],
          answer: 0,
          steps: [
            { th: 'รหัสที่เป็นไปได้ภายใต้เงื่อนไขนี้มีแค่ 1-1-1 ถึง 100-100-100 คือ 100 แบบ', en: 'Under that condition the possible codes are only 1-1-1 to 100-100-100: 100 options.' },
            { th: 'ลองครั้งเดียว `P = 1/100 = 0.01` ตอบ A', en: 'One try: `P = 1/100 = 0.01`. Answer A.' },
            { th: 'ระวัง: ถ้าโจทย์ถามว่า "หมุนสุ่มแล้วได้เลขเหมือนกันทั้ง 3 วง" จะเป็น `100/100³ = 0.0001` โจทย์ที่จำมาไม่ชัดว่าแบบไหน ชุดฝึกใช้แบบแรก', en: 'Careful: if it asked "a random setting shows the same number on all three", it would be `100/100³ = 0.0001`. The recalled wording is unclear; the practice sets use the first reading.' },
          ],
          calc: { got: () => 1 / 100, want: 0.01, tol: 1e-12 },
        },
        {
          kind: 'check',
          q: {
            th: 'มัธยฐานของข้อมูล 3, 9, 4, 7, 10, 2 คือเท่าใด',
            en: 'What is the median of 3, 9, 4, 7, 10, 2?',
          },
          choices: ['4', '5.5', '5.83', '7'],
          answer: 1,
          why: {
            th: 'เรียงก่อน: 2, 3, **4, 7**, 9, 10 มี 6 ตัว (คู่) มัธยฐาน `(4 + 7)/2 = 5.5` (5.83 คือค่าเฉลี่ย)',
            en: 'Sort first: 2, 3, **4, 7**, 9, 10. Six values (even), so the median is `(4 + 7)/2 = 5.5`. (5.83 is the mean.)',
          },
          calc: { got: () => (4 + 7) / 2, want: 5.5 },
        },
        {
          kind: 'check',
          q: {
            th: 'ทอยลูกเต๋า 2 ลูก ความน่าจะเป็นที่ผลรวมเท่ากับ 7 คือเท่าใด',
            en: 'Two dice are rolled. What is the probability that the total is 7?',
          },
          choices: ['1/12', '1/9', '1/6', '7/36'],
          answer: 2,
          why: {
            th: 'ผลทั้งหมด `6 × 6 = 36` แบบ ผลรวม 7 มี (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 แบบ → `6/36 = 1/6`',
            en: '`6 × 6 = 36` outcomes. A total of 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), which is 6 → `6/36 = 1/6`.',
          },
          calc: { got: () => 6 / 36, want: 1 / 6, tol: 1e-12 },
        },
        {
          kind: 'tip',
          body: {
            th: 'หามัธยฐานจากตารางความถี่ไม่ต้องเขียนข้อมูลทั้งหมด: บวกความถี่สะสมไปเรื่อย ๆ จนถึงตำแหน่งกลาง (ข้อมูล 10 ตัวดูตัวที่ 5 และ 6)',
            en: 'For a median from a frequency table, you do not need to list every value: add up the frequencies until you reach the middle position (for 10 values, the 5th and 6th).',
          },
        },
      ],
    },

    // ── 9 ──────────────────────────────────────────────────────────────────
    {
      id: 'speed-units',
      title: { th: 'ความเร็ว ระยะทาง เวลา และการแปลงหน่วย', en: 'Speed, distance, time and units' },
      summary: {
        th: 'D = S × T ความเร็วสัมพัทธ์ ความเร็วเฉลี่ย และหน่วยการบิน: knot, nautical mile, m/s ↔ km/h, cm³ ↔ m³',
        en: 'D = S × T, relative speed, average speed, and aviation units: knots, nautical miles, m/s ↔ km/h, cm³ ↔ m³.',
      },
      minutes: 12,
      weight: { th: 'ข้อสอบ 2025: ข้อ 25, 35, 80, 84', en: '2025 paper: Q25, Q35, Q80, Q84' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'หัวใจคือ `ระยะทาง = ความเร็ว × เวลา` แต่ข้อสอบนักบินซ่อนความยากไว้ที่ **หน่วย** ต้องแปลงให้ตรงกันก่อนคูณเสมอ\n\n- **ความเร็วสัมพัทธ์ (relative speed):** บินเข้าหากัน → บวกความเร็ว, บินไล่ตามกัน → ลบความเร็ว\n- **ความเร็วเฉลี่ย:** = ระยะทางรวม ÷ เวลารวม ไม่ใช่เอาความเร็วมาเฉลี่ย\n- **knot** = 1 nautical mile ต่อชั่วโมง และ 1 NM = 1.852 km',
            en: 'The core is `distance = speed × time`, but pilot exams hide the difficulty in the **units**. Always make the units match before you multiply.\n\n- **Relative speed:** closing head-on → add the speeds; chasing → subtract.\n- **Average speed** = total distance ÷ total time, never the average of the speeds.\n- **1 knot** = 1 nautical mile per hour, and 1 NM = 1.852 km.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Speed / velocity', th: 'อัตราเร็ว / ความเร็ว (มีทิศ)' },
            { en: 'Nautical mile (NM)', th: 'ไมล์ทะเล = 1.852 km' },
            { en: 'Knot (kt)', th: 'นอต = NM ต่อชั่วโมง' },
            { en: 'Relative speed', th: 'ความเร็วสัมพัทธ์' },
            { en: 'Average speed', th: 'อัตราเร็วเฉลี่ย' },
            { en: 'Density', th: 'ความหนาแน่น = มวล ÷ ปริมาตร' },
            { en: 'Conversion factor', th: 'ตัวคูณแปลงหน่วย' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-planes',
          params: { v1: 450, v2: 350, d: 800 },
          caption: {
            th: 'บินเข้าหากัน 450 + 350 = 800 km/h ระยะ 800 km จึงพบกันใน 1 ชั่วโมง สลับเป็นไล่ตามแล้วดูว่าใช้เวลานานขึ้นมาก',
            en: 'Head-on, 450 + 350 = 800 km/h closes 800 km in 1 hour. Switch to a chase and see how much longer it takes.',
          },
        },
        {
          kind: 'table',
          caption: { th: 'ตัวแปลงหน่วยที่ใช้บ่อย', en: 'Common conversions' },
          head: [{ th: 'จาก', en: 'From' }, { th: 'เป็น', en: 'To' }, { th: 'วิธี', en: 'How' }],
          rows: [
            ['m/s', 'km/h', '`× 3.6`'],
            ['km/h', 'm/s', '`÷ 3.6`'],
            ['NM', 'km', '`× 1.852`'],
            ['knot', 'km/h', '`× 1.852`'],
            ['ft', 'm', '`× 0.3048` (≈ ÷ 3.28)'],
            ['m³', 'cm³', '`× 1,000,000`'],
            ['m³', 'L', '`× 1,000`'],
            ['h', 's', '`× 3,600`'],
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q35',
          q: {
            th: 'รถยนต์วิ่งด้วยความเร็ว 12 m/s ใน 2.5 ชั่วโมงจะวิ่งได้ระยะทางเท่าใด',
            en: 'A car travels at 12 m/s. How far does it go in 2.5 hours?',
          },
          choices: ['108 km', '120 km', '96 km', '144 km', NONE],
          answer: 0,
          steps: [
            { th: 'แปลงความเร็ว: `12 × 3.6 = 43.2 km/h`', en: 'Convert the speed: `12 × 3.6 = 43.2 km/h`.' },
            { th: '`43.2 × 2.5 = 108 km` ตอบ A', en: '`43.2 × 2.5 = 108 km`. Answer A.' },
          ],
          calc: { got: () => 12 * 3.6 * 2.5, want: 108, tol: 1e-9 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q25',
          q: {
            th: 'ของเหลวชนิดหนึ่งมีมวล 3,500 kg ต่อ 1 m³ ของเหลวนี้ 3,000 cm³ มีมวลเท่าใด',
            en: 'A liquid has a mass of 3,500 kg per 1 m³. What is the mass of 3,000 cm³ of this liquid?',
          },
          choices: ['10.5 kg', '1.05 kg', '3.50 kg', '35.0 kg', NONE],
          answer: 0,
          steps: [
            { th: '`1 m³ = 1,000,000 cm³` ดังนั้น `3,000 cm³ = 0.003 m³`', en: '`1 m³ = 1,000,000 cm³`, so `3,000 cm³ = 0.003 m³`.' },
            { th: 'มวล `= 3,500 × 0.003 = 10.5 kg` ตอบ A', en: 'Mass `= 3,500 × 0.003 = 10.5 kg`. Answer A.' },
          ],
          calc: { got: () => 3500 * (3000 / 1e6), want: 10.5, tol: 1e-9 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q80',
          q: {
            th: 'นักบินบินด้วยความเร็ว 120 knots นาน 2.5 ชั่วโมง เครื่องบินเดินทางได้ประมาณกี่กิโลเมตร',
            en: 'A pilot flies at 120 knots for 2.5 hours. About how many kilometres does the aircraft travel?',
          },
          choices: ['240 km', '300 km', '630 km', '560 km', NONE],
          answer: 3,
          steps: [
            { th: 'ระยะทาง `120 × 2.5 = 300 NM` (ตัวลวง B คือ 300 ที่ลืมแปลงหน่วย)', en: 'Distance: `120 × 2.5 = 300 NM`. (Choice B, 300, is the "forgot to convert" trap.)' },
            { th: '`300 × 1.852 = 555.6 km` ใกล้ที่สุดคือ 560 km ตอบ D', en: '`300 × 1.852 = 555.6 km`, closest to 560 km. Answer D.' },
          ],
          calc: { got: () => 120 * 2.5 * 1.852, want: 555.6, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: {
            th: '50 nautical miles เท่ากับประมาณกี่กิโลเมตร (แนวปี 2025 ข้อ 84)',
            en: 'About how many kilometres is 50 nautical miles? (Style of 2025 Q84)',
          },
          choices: ['80.5 km', '85 km', '92.6 km', '100 km'],
          answer: 2,
          why: {
            th: '`50 × 1.852 = 92.6 km` (80.5 km คือถ้าใช้ไมล์บก statute mile 1.609 km ผิด) ข้อสอบจริงที่จดมามีแค่ 85 กับ 95 ซึ่งต้องเลือกตัวที่ใกล้ที่สุดคือ 95',
            en: '`50 × 1.852 = 92.6 km`. (80.5 km uses the statute mile, 1.609 km, which is wrong here.) The recalled paper only listed 85 and 95, so the nearest, 95, was the intended pick.',
          },
          calc: { got: () => 50 * 1.852, want: 92.6, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: {
            th: 'ไปทำงานด้วยความเร็ว 60 km/h และกลับทางเดิมด้วยความเร็ว 40 km/h ความเร็วเฉลี่ยทั้งไปและกลับคือเท่าใด',
            en: 'You drive to work at 60 km/h and back the same way at 40 km/h. What is your average speed for the round trip?',
          },
          choices: ['45 km/h', '48 km/h', '50 km/h', '52 km/h'],
          answer: 1,
          why: {
            th: 'สมมติทางเดียว 120 km: ไป 2 ชม. กลับ 3 ชม. ระยะรวม 240 km ÷ 5 ชม. = 48 km/h (ไม่ใช่ 50 ที่เป็นค่าเฉลี่ยของความเร็ว)',
            en: 'Say the trip is 120 km each way: 2 h out, 3 h back. 240 km ÷ 5 h = 48 km/h, not 50 (the average of the speeds).',
          },
          calc: { got: () => (2 * 60 * 40) / (60 + 40), want: 48, tol: 1e-9 },
        },
        {
          kind: 'tip',
          body: {
            th: 'ช้อยส์ที่ "ลืมแปลงหน่วย" มักอยู่ในตัวเลือกเสมอ (เช่น 300 ในข้อ 80) ถ้าตอบออกมาเร็วเกินไปให้สงสัยไว้ก่อนว่าลืมแปลงหน่วยหรือเปล่า',
            en: 'The "forgot to convert" number is almost always among the choices (300 in Q80). If an answer came too easily, check your units first.',
          },
        },
      ],
    },

    // ── 10 ─────────────────────────────────────────────────────────────────
    {
      id: 'trig',
      title: { th: 'ตรีโกณมิติสำหรับนักบิน', en: 'Trigonometry for pilots' },
      summary: {
        th: 'sin cos tan ของมุมพิเศษ สามเหลี่ยม 3-4-5 แตกลมเป็นลมปะทะหน้ากับลมขวาง และความสูงบนแนวร่อน 3°',
        en: 'sin, cos and tan of the special angles, the 3-4-5 triangle, splitting wind into headwind and crosswind, and height on a 3° glide path.',
      },
      minutes: 13,
      weight: { th: 'ใช้ในฟิสิกส์ (พื้นเอียง แรงตึงเชือก) และ GK (ลมขวาง กฎ 1:60)', en: 'Used across physics (inclines, rope tension) and GK (crosswind, 1-in-60)' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ในสามเหลี่ยมมุมฉาก ให้ θ เป็นมุมที่สนใจ\n\n- `sin θ = ข้าม / ฉาก` (opposite / hypotenuse)\n- `cos θ = ชิด / ฉาก` (adjacent / hypotenuse)\n- `tan θ = ข้าม / ชิด` (opposite / adjacent)\n\nจำว่า **SOH-CAH-TOA** และ **พีทาโกรัส** `a² + b² = c²` ส่วนในงานบิน ลมที่พัดเฉียงทางวิ่งถูกแตกเป็นลมปะทะหน้า `V cos θ` กับลมขวาง `V sin θ` เมื่อ θ คือมุมระหว่างทิศลมกับทางวิ่ง',
            en: 'In a right-angled triangle with angle θ:\n\n- `sin θ = opposite / hypotenuse`\n- `cos θ = adjacent / hypotenuse`\n- `tan θ = opposite / adjacent`\n\nRemember **SOH-CAH-TOA** and **Pythagoras**, `a² + b² = c²`. In flying, wind at an angle θ to the runway splits into a headwind `V cos θ` and a crosswind `V sin θ`.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Hypotenuse', th: 'ด้านตรงข้ามมุมฉาก (ด้านยาวสุด)' },
            { en: 'Opposite / adjacent side', th: 'ด้านตรงข้ามมุม / ด้านประชิดมุม' },
            { en: 'Pythagorean theorem', th: 'ทฤษฎีบทพีทาโกรัส' },
            { en: 'Angle of elevation / depression', th: 'มุมเงย / มุมก้ม' },
            { en: 'Headwind / tailwind', th: 'ลมปะทะหน้า / ลมส่งท้าย' },
            { en: 'Crosswind', th: 'ลมขวาง (ตั้งฉากกับทางวิ่ง)' },
            { en: 'Glide path / glide slope', th: 'แนวร่อนลง (ปกติ 3°)' },
          ],
        },
        {
          kind: 'figure',
          id: 'math-unitcircle',
          params: { angle: 30 },
          caption: {
            th: 'กดปุ่มมุมพิเศษเพื่อดูค่าที่แน่นอน ที่ 30° แท่งแดง (sin) ยาวครึ่งหนึ่งของรัศมีพอดี',
            en: 'Tap the special angles to see the exact values. At 30° the red bar (sin) is exactly half the radius.',
          },
        },
        {
          kind: 'table',
          caption: { th: 'ค่ามุมพิเศษที่ต้องจำ', en: 'Special angles to memorise' },
          head: ['θ', 'sin θ', 'cos θ', 'tan θ'],
          rows: [
            ['30°', '1/2 = 0.5', '√3/2 ≈ 0.866', '1/√3 ≈ 0.577'],
            ['37°', '≈ 0.6 (3/5)', '≈ 0.8 (4/5)', '≈ 0.75 (3/4)'],
            ['45°', '√2/2 ≈ 0.707', '√2/2 ≈ 0.707', '1'],
            ['53°', '≈ 0.8 (4/5)', '≈ 0.6 (3/5)', '≈ 1.33 (4/3)'],
            ['60°', '√3/2 ≈ 0.866', '1/2 = 0.5', '√3 ≈ 1.732'],
          ],
        },
        {
          kind: 'tip',
          body: {
            th: '**ระวังชีตสรุปสูตรบางฉบับที่พิมพ์ตารางมุมพิเศษผิด** (เช่น ใส่ sin 30° = 0) ค่าที่ถูกคือในตารางข้างบน วิธีจำ: sin ของ 30°, 45°, 60° คือ √1/2, √2/2, √3/2 ส่วน cos เรียงกลับกัน',
            en: '**Some summary sheets print the special-angle table wrong** (e.g. sin 30° = 0). Use the table above. Memory trick: sin of 30°, 45°, 60° is √1/2, √2/2, √3/2, and cos runs the other way.',
          },
          pose: 'oops',
        },
        {
          kind: 'figure',
          id: 'math-wind',
          params: { runway: 90, dir: 120, speed: 20 },
          caption: {
            th: 'ทางวิ่ง 09 ลมจาก 120° ที่ 20 kt: มุมต่าง 30° ลมขวาง = 20 sin30° = 10 kt ลมปะทะหน้า ≈ 17.3 kt',
            en: 'Runway 09, wind 120° at 20 kt: 30° off, crosswind = 20 sin30° = 10 kt, headwind ≈ 17.3 kt.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'แตกลม', en: 'Wind components' },
          expr: 'headwind = V cos θ    crosswind = V sin θ',
          vars: [
            { sym: 'V', meaning: { th: 'ความเร็วลม', en: 'wind speed' } },
            { sym: 'θ', meaning: { th: 'มุมระหว่างทิศลมกับทิศทางวิ่ง', en: 'angle between wind direction and runway' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินจะลงทางวิ่ง 09 (ทิศ 090°) ลมพัดมาจาก 120° ความเร็ว 20 knots ลมขวางมีขนาดเท่าใด',
            en: 'An aircraft lands on runway 09 (heading 090°). The wind is from 120° at 20 knots. What is the crosswind component?',
          },
          choices: ['5 kt', '10 kt', '17.3 kt', '20 kt', NONE],
          answer: 1,
          steps: [
            { th: 'มุมระหว่างลมกับทางวิ่ง `120° − 90° = 30°`', en: 'Angle between wind and runway: `120° − 90° = 30°`.' },
            { th: 'ลมขวาง `20 × sin30° = 20 × 0.5 = 10 kt` ตอบ B (17.3 kt คือลมปะทะหน้า 20 cos30°)', en: 'Crosswind `20 × sin30° = 20 × 0.5 = 10 kt`. Answer B. (17.3 kt is the headwind, 20 cos30°.)' },
          ],
          calc: { got: () => 20 * Math.sin(Math.PI / 6), want: 10, tol: 1e-9 },
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินร่อนลงตามแนวร่อน 3° เมื่ออยู่ห่างจุดแตะพื้น 5 NM ควรอยู่สูงประมาณเท่าใด (1 NM ≈ 6,076 ft, tan 3° ≈ 0.0524)',
            en: 'An aircraft is on a 3° glide path, 5 NM from touchdown. About how high should it be? (1 NM ≈ 6,076 ft, tan 3° ≈ 0.0524)',
          },
          choices: ['800 ft', '1,600 ft', '2,400 ft', '3,000 ft', NONE],
          answer: 1,
          steps: [
            { th: 'ระยะแนวนอน `5 × 6,076 ≈ 30,380 ft`', en: 'Horizontal distance: `5 × 6,076 ≈ 30,380 ft`.' },
            { th: 'ความสูง = ระยะ × tan3° `≈ 30,380 × 0.0524 ≈ 1,592 ft` ≈ 1,600 ft ตอบ B', en: 'Height = distance × tan3° `≈ 30,380 × 0.0524 ≈ 1,592 ft` ≈ 1,600 ft. Answer B.' },
            { th: 'กฎลัดของนักบิน: แนวร่อน 3° ≈ 300 ft ต่อ 1 NM → 5 NM ≈ 1,500 ft ใกล้เคียงกัน', en: 'Pilot rule of thumb: a 3° path ≈ 300 ft per NM → 5 NM ≈ 1,500 ft, close enough.' },
          ],
          calc: { got: () => 5 * 6076 * Math.tan((3 * Math.PI) / 180), want: 1592, tol: 2 },
        },
        {
          kind: 'check',
          q: {
            th: 'บันไดยาว 5 เมตรพิงกำแพง เท้าบันไดห่างกำแพง 3 เมตร ปลายบันไดอยู่สูงจากพื้นเท่าใด',
            en: 'A 5 m ladder leans against a wall with its foot 3 m from the wall. How high up the wall does it reach?',
          },
          choices: ['2 m', '3 m', '4 m', '√34 m'],
          answer: 2,
          why: {
            th: 'สามเหลี่ยม 3-4-5: `√(5² − 3²) = √16 = 4` เมตร',
            en: 'A 3-4-5 triangle: `√(5² − 3²) = √16 = 4` m.',
          },
          calc: { got: () => Math.sqrt(25 - 9), want: 4 },
        },
        {
          kind: 'check',
          q: {
            th: 'ยืนห่างฐานหอบังคับการบิน 40 เมตร มองยอดหอด้วยมุมเงย 37° หอสูงประมาณเท่าใด (ไม่คิดความสูงของคน)',
            en: 'You stand 40 m from the base of a control tower and see its top at a 37° angle of elevation. About how tall is the tower? (Ignore your own height.)',
          },
          choices: ['24 m', '30 m', '32 m', '53 m'],
          answer: 1,
          why: {
            th: '`tan37° ≈ 3/4` ความสูง `= 40 × 0.75 = 30` เมตร (24 กับ 32 คือใช้ sin หรือ cos ผิดตัว)',
            en: '`tan37° ≈ 3/4`, so height `= 40 × 0.75 = 30` m. (24 and 32 come from using sin or cos by mistake.)',
          },
          calc: { got: () => 40 * 0.75, want: 30 },
        },
        {
          kind: 'see',
          to: 'tang/physics/equilibrium',
          label: { th: 'ใช้ต่อ: แรงตึงเชือก 37°/53° ในฟิสิกส์', en: 'Put it to use: 37°/53° rope tensions in physics' },
        },
      ],
    },
  ],
};
