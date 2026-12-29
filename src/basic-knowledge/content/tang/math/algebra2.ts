import type { Lesson } from '../../../types';
import { MATH, NONE, PANDA } from './groups';

// Tang · Mathematics · Algebra II: The College Panda SAT Math, chapters 10–14.
// The book decided what to cover; every explanation, example and number here
// is written fresh for this site (the SPTG 2025 items are the real exam's;
// the functions chapter keeps the legacy lesson's 2025 example, inverse
// example, composite check and function-machine figure).
// One lesson per chapter, one heading per book subsection, in the book's order.

const L = (id: string) => `tang/math/${id}`;

// ── Ch. 10 · Inequalities ──────────────────────────────────────────────────

const inequalities: Lesson = {
  id: 'inequalities',
  title: { th: 'อสมการ (Inequalities)', en: 'Inequalities' },
  summary: {
    th: 'แก้อสมการเหมือนสมการ แต่กลับเครื่องหมายเมื่อคูณหรือหารด้วยจำนวนลบ อสมการสองชั้น แปลโจทย์ปัญหาเป็นอสมการ และอ่านกราฟอสมการกับระบบอสมการ',
    en: 'Solve inequalities like equations, flipping the sign only when you multiply or divide by a negative; compound inequalities; turning word problems into inequalities; graphing inequalities and systems.',
  },
  minutes: 30,
  group: MATH.algebra,
  ref: PANDA(10),
  covers: ['P10:how-to-solve-inequalities', 'P10:inequality-word-problems', 'P10:graphs-of-inequalities'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Inequality', th: 'อสมการ', note: { th: '`<` น้อยกว่า, `>` มากกว่า, `≤` น้อยกว่าหรือเท่ากับ, `≥` มากกว่าหรือเท่ากับ', en: '`<` less than, `>` greater than, `≤` less than or equal to, `≥` greater than or equal to' } },
        { en: 'Reverse (flip) the sign', th: 'กลับทิศเครื่องหมายอสมการ' },
        { en: 'Compound inequality', th: 'อสมการสองชั้น (เช่น −3 ≤ x < 5)' },
        { en: 'At least / no less than', th: 'อย่างน้อย / ไม่น้อยกว่า → `≥`' },
        { en: 'At most / no more than', th: 'อย่างมาก / ไม่เกิน → `≤`' },
        { en: 'More than / exceeds / over', th: 'มากกว่า / เกิน → `>`' },
        { en: 'Fewer than / less than / under', th: 'น้อยกว่า / ต่ำกว่า → `<`' },
        { en: 'Within d (inclusive) of m', th: 'ห่างจาก m ไม่เกิน d (รวมขอบ) → `m − d ≤ n ≤ m + d`' },
        { en: 'Boundary line (dashed / solid)', th: 'เส้นขอบ (เส้นประ / เส้นทึบ)' },
        { en: 'Shaded region / half-plane', th: 'บริเวณที่แรเงา / ครึ่งระนาบ' },
        { en: 'System of inequalities', th: 'ระบบอสมการ (ต้องจริงทุกอสมการพร้อมกัน)' },
        { en: 'Quadrant I, II, III, IV', th: 'จตุภาคที่ 1–4 (นับทวนเข็มจากขวาบน)' },
        { en: 'Least / greatest possible integer', th: 'จำนวนเต็มที่น้อยที่สุด / มากที่สุดที่เป็นไปได้' },
        { en: 'Must be true', th: 'ต้องจริงเสมอ (จริงทุกกรณี)' },
      ],
    },

    { kind: 'heading', text: { th: '1. วิธีแก้อสมการ (How to solve inequalities)', en: '1. How to solve inequalities' } },
    {
      kind: 'text',
      body: {
        th: 'แก้อสมการได้ **เหมือนแก้สมการทุกอย่าง** คือบวก ลบ คูณ หาร ทั้งสองข้างด้วยจำนวนเดียวกัน มีกฎเพิ่มข้อเดียว:\n\n**คูณหรือหารทั้งสองข้างด้วยจำนวนลบ → ต้องกลับเครื่องหมาย** (`<` เป็น `>`, `≤` เป็น `≥`)\n\nทำไม? ดู `2 < 5` ซึ่งจริง คูณด้วย −1 ได้ −2 กับ −5 บนเส้นจำนวน −2 อยู่ทางขวาของ −5 คือ `−2 > −5` การคูณด้วยจำนวนลบ "สะท้อน" เส้นจำนวนกลับด้าน ลำดับจึงสลับ\n\nข้อผิดพลาดที่เจอบ่อยที่สุดคือกลับเครื่องหมายทั้งที่ไม่ต้องกลับ:\n\n- **บวกหรือลบ** จำนวนใดก็ได้ (แม้จำนวนลบ) → ไม่กลับ\n- **หารจำนวนลบด้วยจำนวนบวก** → ไม่กลับ เช่น `6x ≤ −18` → `x ≤ −3` (หารด้วย +6)\n- กลับเฉพาะเมื่อ **ตัวที่เอาไปคูณ/หาร** เป็นลบ เช่น `−4x > 12` → `x < −3`\n\nเทคนิคเลี่ยงการกลับ: ย้ายพจน์ x ไปข้างที่สัมประสิทธิ์เป็นบวก เช่น `3 − 2x > 5x − 11` → บวก 2x และบวก 11 ทั้งสองข้าง ได้ `14 > 7x` → `2 > x` ซึ่งก็คือ `x < 2`\n\n**อสมการสองชั้น (compound inequality)** เช่น `−5 < 3 − 2x ≤ 9` ทำกับ **ทั้งสามส่วนพร้อมกัน**: ลบ 3 ได้ `−8 < −2x ≤ 6` หารด้วย −2 ต้องกลับ **ทั้งสองเครื่องหมาย** ได้ `4 > x ≥ −3` แล้วเขียนใหม่จากน้อยไปมาก `−3 ≤ x < 4` (สังเกตว่า ≤ ติดไปกับ −3 และ < ติดไปกับ 4) หรือจะแยกเป็นสองอสมการแล้วแก้ทีละอันก็ได้\n\n**จำนวนเต็ม:** ถ้า `n > 4` จำนวนเต็มที่น้อยที่สุดคือ 5 (ไม่ใช่ 4 เพราะเป็นเครื่องหมายแท้) ถ้า `n ≥ 4` คือ 4\n\n**"ข้อใดต้องจริง" (must be true)** เมื่อรู้ `a < b`:\n\n- `a + c < b + c` และ `2a < 2b` จริงเสมอ\n- `−a > −b` จริงเสมอ (คูณ −1 แล้วกลับ)\n- `a² < b²` **ไม่จริงเสมอ** เช่น a = −4, b = 1 ได้ 16 > 1 การยกกำลังสองกับจำนวนลบไม่ปลอดภัย\n- ลองแทนตัวเลข (โดยเฉพาะจำนวนลบ) เพื่อหาตัวอย่างค้าน',
        en: 'Solve an inequality **exactly like an equation**: add, subtract, multiply or divide both sides by the same number. There is one extra rule:\n\n**Multiply or divide both sides by a negative number → reverse the sign** (`<` becomes `>`, `≤` becomes `≥`).\n\nWhy? Take the true statement `2 < 5` and multiply by −1: you get −2 and −5. On the number line −2 is to the right of −5, so `−2 > −5`. Multiplying by a negative mirrors the number line, so the order swaps.\n\nThe most common mistake is flipping when you should not:\n\n- **Adding or subtracting** any number (even a negative one) → no flip.\n- **Dividing a negative number by a positive number** → no flip: `6x ≤ −18` → `x ≤ −3` (we divided by +6).\n- Flip only when **the number you multiply or divide by** is negative: `−4x > 12` → `x < −3`.\n\nA trick to avoid flipping at all: move the x-terms to the side where the coefficient stays positive. `3 − 2x > 5x − 11` → add 2x and 11 to both sides: `14 > 7x` → `2 > x`, which is `x < 2`.\n\n**Compound inequalities** such as `−5 < 3 − 2x ≤ 9`: do the same thing to **all three parts**. Subtract 3: `−8 < −2x ≤ 6`. Divide by −2 and flip **both** signs: `4 > x ≥ −3`, then rewrite from small to large: `−3 ≤ x < 4` (the ≤ stays with −3 and the < with 4). Splitting it into two inequalities and solving each also works.\n\n**Integers:** if `n > 4`, the least integer is 5 (not 4, the sign is strict); if `n ≥ 4`, it is 4.\n\n**"Must be true"** when you know `a < b`:\n\n- `a + c < b + c` and `2a < 2b` always hold.\n- `−a > −b` always holds (multiply by −1 and flip).\n- `a² < b²` is **not** always true: a = −4, b = 1 gives 16 > 1. Squaring is unsafe with negatives.\n- Test numbers (especially negatives) to hunt for a counterexample.',
      },
    },
    { kind: 'formula', label: { th: 'บวกหรือลบ: เครื่องหมายเดิม', en: 'Add or subtract: sign stays' }, expr: 'a < b  ⇒  a + c < b + c   and   a − c < b − c' },
    { kind: 'formula', label: { th: 'คูณหรือหารด้วยจำนวนบวก: เครื่องหมายเดิม', en: 'Multiply or divide by a positive: sign stays' }, expr: 'a < b,  k > 0  ⇒  ka < kb   and   a/k < b/k' },
    {
      kind: 'formula',
      label: { th: 'คูณหรือหารด้วยจำนวนลบ: กลับเครื่องหมาย', en: 'Multiply or divide by a negative: flip' },
      expr: 'a < b,  k < 0  ⇒  ka > kb   and   a/k > b/k',
      vars: [{ sym: 'k', meaning: { th: 'จำนวนที่เอาไปคูณหรือหารทั้งสองข้าง', en: 'the number both sides are multiplied or divided by' } }],
    },
    {
      kind: 'formula',
      label: { th: 'อสมการสองชั้น: ทำกับทั้งสามส่วน', en: 'Compound inequality: work on all three parts' },
      expr: 'p < ax + b < q  ⇒  (p − b)/a < x < (q − b)/a   (a > 0; if a < 0 flip both signs)',
    },
    {
      kind: 'figure',
      id: 'ma2-flip',
      params: { a: -3, b: 5, c: -7 },
      caption: {
        th: 'เลื่อน a ให้เป็นลบแล้วดูเครื่องหมายกลับในขั้นหาร เลื่อนให้เป็นบวกแล้วเครื่องหมายเดิม ลองเปลี่ยน < กับ ≤ เพื่อดูวงกลมโปร่งและวงกลมทึบบนเส้นจำนวน',
        en: 'Make a negative and watch the sign flip at the division step; make it positive and the sign stays. Switch between < and ≤ to see the open and filled circles on the number line.',
      },
    },

    { kind: 'heading', text: { th: '2. โจทย์ปัญหาอสมการ (Inequality word problems)', en: '2. Inequality word problems' } },
    {
      kind: 'text',
      body: {
        th: 'ขั้นตอนเหมือนโจทย์สมการ: ตั้งตัวแปร → เขียน "ปริมาณรวม" → ใส่เครื่องหมายตามคำในโจทย์\n\n**คำที่บอกเครื่องหมาย:** at least / no less than / minimum → `≥` · at most / no more than / maximum / never more than → `≤` · more than / over / exceeds → `>` · fewer than / less than / under → `<`\n\n**ปริมาณรวม = (ต่อชิ้น) × (จำนวนชิ้น) บวกกัน** เช่น ขนมแท่งมีน้ำตาลชิ้นละ 6 g โยเกิร์ตถ้วยละ 9 g กิน b ชิ้นกับ y ถ้วย น้ำตาลไม่เกิน 45 g → `6b + 9y ≤ 45` (ไม่ใช่ 6/b + 9/y)\n\nรูปแบบที่ข้อสอบชอบ:\n\n- **เวลา = ระยะทาง / อัตราเร็ว:** ขับรถ 30 km ด้วยอัตรา x km/h แล้วปั่นจักรยาน 5 km ด้วย y km/h รวมไม่เกิน 1 ชั่วโมง → `30/x + 5/y ≤ 1`\n- **แบ่งเวลาทั้งหมด:** ทำงานที่ A x ชั่วโมง จาก 8 ชั่วโมง ที่ B จึงเหลือ `8 − x` ชั่วโมง\n- **หน่วยต้องตรงกัน:** งานละ 15 นาที = 1/4 ชั่วโมง ถ้าข้อจำกัดเป็นชั่วโมงต้องแปลงก่อน\n- **"ห่างไม่เกิน d" (within d):** ค่าจริง n ห่างจากค่าประมาณ m ไม่เกิน 25 → `m − 25 ≤ n ≤ m + 25`\n- **สี่เหลี่ยมผืนผ้า:** พื้นที่ `xy` ความยาวรอบรูป `2x + 2y` ถ้า "รอบรูปอย่างน้อย 90" → `2x + 2y ≥ 90` หารด้วย 2 ได้ `x + y ≥ 45` (กับดักคือ x + y ≥ 90)\n- **ผลิตได้ ≥ ขายได้ (supply ≥ demand):** ตั้งสูตรของสิ่งที่ผลิตให้มากกว่าหรือเท่ากับสูตรของสิ่งที่ขายแล้วแก้หาตัวแปร เช่น `30p + 200 ≥ 1,100 − 15p` → `45p ≥ 900` → `p ≥ 20`\n- **คำตอบเป็นจำนวนเต็ม:** ปัดไปทางที่ยังทำให้เงื่อนไขจริง ถ้า `p ≤ 3.5` คน → ได้มากสุด 3 คน ถ้าต้องการรถ `≥ 7.2` คัน → ต้อง 8 คัน\n- **สองเงื่อนไข → ระบบอสมการ** ค่าต่ำสุดหรือสูงสุดมักอยู่ที่ **จุดตัดของเส้นขอบ** หาโดยแก้เป็นสมการ',
        en: 'Same steps as an equation word problem: pick variables → write the "total" → choose the sign from the wording.\n\n**Sign words:** at least / no less than / minimum → `≥` · at most / no more than / maximum / never more than → `≤` · more than / over / exceeds → `>` · fewer than / less than / under → `<`.\n\n**A total is (amount per item) × (number of items), added up.** Snack bars have 6 g of sugar each and yoghurts 9 g; b bars and y yoghurts with at most 45 g of sugar → `6b + 9y ≤ 45` (not 6/b + 9/y).\n\nPatterns the exam likes:\n\n- **Time = distance / speed:** 30 km by car at x km/h and 5 km by bike at y km/h, no more than 1 hour in total → `30/x + 5/y ≤ 1`.\n- **Splitting a total time:** x hours at A out of 8 hours, so B gets `8 − x` hours.\n- **Units must match:** a 15-minute job is 1/4 hour; if the limit is in hours, convert first.\n- **"Within d":** the actual number n is within 25 of the estimate m → `m − 25 ≤ n ≤ m + 25`.\n- **Rectangles:** area `xy`, perimeter `2x + 2y`. "Perimeter at least 90" → `2x + 2y ≥ 90`, halve it: `x + y ≥ 45` (the trap is x + y ≥ 90).\n- **Produced ≥ sold (supply ≥ demand):** put the production formula ≥ the sales formula and solve for the variable: `30p + 200 ≥ 1,100 − 15p` → `45p ≥ 900` → `p ≥ 20`.\n- **Whole-number answers:** round in the direction that keeps the condition true. `p ≤ 3.5` people → at most 3; needing `≥ 7.2` buses → 8 buses.\n- **Two conditions → a system.** The minimum or maximum usually sits at **the corner where the boundary lines cross**; find it by solving them as equations.',
      },
    },
    { kind: 'formula', label: { th: '"ห่างจาก m ไม่เกิน d" (รวมขอบ)', en: '"Within d of m" (inclusive)' }, expr: 'm − d ≤ n ≤ m + d' },
    {
      kind: 'formula',
      label: { th: 'เวลา จากระยะทางกับอัตราเร็ว', en: 'Time from distance and speed' },
      expr: 'time = distance / speed',
      vars: [
        { sym: 'distance', meaning: { th: 'ระยะทาง (km)', en: 'distance (km)' } },
        { sym: 'speed', meaning: { th: 'อัตราเร็ว (km/h) ได้เวลาเป็นชั่วโมง', en: 'speed (km/h), giving time in hours' } },
      ],
    },

    { kind: 'heading', text: { th: '3. กราฟของอสมการ (Graphs of inequalities)', en: '3. Graphs of inequalities' } },
    {
      kind: 'text',
      body: {
        th: 'อสมการสองตัวแปรอย่าง `y > −x − 1` คือ **ทุกจุดที่อยู่เหนือเส้น** `y = −x − 1`\n\n- `y >` หรือ `y ≥` → แรเงา **เหนือ** เส้น · `y <` หรือ `y ≤` → แรเงา **ใต้** เส้น\n- `>` หรือ `<` (ไม่มีเท่ากับ) → เส้นขอบเป็น **เส้นประ** จุดบนเส้นไม่ใช่คำตอบ · `≥` หรือ `≤` → **เส้นทึบ** จุดบนเส้นเป็นคำตอบ\n- จำว่า "เหนือ" คือส่วนไหน: ดูแกน y ส่วนของแกน y ที่อยู่เหนือจุดตัดคือฝั่ง "เหนือเส้น" เสมอ หรือ **ทดสอบจุด** เช่น (0, 0) แทนลงไป ถ้าเป็นจริง ฝั่งที่มี (0, 0) คือบริเวณคำตอบ\n- ต้องจัดให้อยู่ในรูป `y = …` ก่อน และถ้าหารด้วยจำนวนลบต้องกลับเครื่องหมาย: `4x − 2y < 6` → `−2y < −4x + 6` → `y > 2x − 3` (เหนือเส้นประ)\n- เส้นนอนและเส้นตั้ง: `y ≤ 3` คือใต้เส้นนอน y = 3 · `y ≥ −3` เหนือเส้น y = −3 รวมกันเป็นแถบระหว่างสองเส้น · `x ≥ 2` คือทางขวาของเส้นตั้ง x = 2\n\n**ระบบอสมการ (system of inequalities)** คือ **บริเวณที่แรเงาซ้อนกัน** ทุกจุดในนั้นทำให้ทุกอสมการเป็นจริง\n\n- **มุม (จุดตัดของเส้นขอบ)** หาได้โดยให้สองสมการเท่ากัน เช่น ระบบ `y ≤ −2x + 4` กับ `y ≥ x/2 − 1`: `−2x + 4 = x/2 − 1` → `5 = 2.5x` → `x = 2`, `y = 0` มุม (2, 0) คือคำตอบที่มี x มากที่สุด มุมแบบนี้มักเป็นคำตอบที่ทำให้ x หรือ y มากที่สุด/น้อยที่สุด\n- **"จตุภาคใดมีคำตอบ"**: วาดทั้งสองเส้น แรเงา แล้วดูว่าส่วนที่ซ้อนกันแตะจตุภาคใดบ้าง\n- **"จุดใดเป็นคำตอบ"**: แทนจุดลงในทุกอสมการ ระวังจุดที่อยู่บนเส้นประ (ไม่นับ) กับเส้นทึบ (นับ)\n- **ค่าคงที่ไม่ทราบ**: ถ้ารู้ว่า (1, 12) เป็นคำตอบของ `y > 4x + a` และ `y < 2x + b` แทนค่าได้ `12 > 4 + a` → `a < 8` และ `12 < 2 + b` → `b > 10` ดังนั้น `b − a > 10 − 8 = 2` (b มากกว่า 10 และ a น้อยกว่า 8)',
        en: 'A two-variable inequality such as `y > −x − 1` is **every point above the line** `y = −x − 1`.\n\n- `y >` or `y ≥` → shade **above** the line · `y <` or `y ≤` → shade **below**.\n- `>` or `<` (no "equal") → the boundary is **dashed**: points on it are not solutions · `≥` or `≤` → **solid**: points on it count.\n- Which side is "above"? Look at the y-axis: the part of the y-axis above the crossing point is always on the "above" side. Or **test a point** such as (0, 0): if it makes the inequality true, its side is the solution region.\n- Get it into `y = …` form first, flipping if you divide by a negative: `4x − 2y < 6` → `−2y < −4x + 6` → `y > 2x − 3` (above a dashed line).\n- Horizontal and vertical boundaries: `y ≤ 3` is below the horizontal line y = 3, `y ≥ −3` above y = −3; together they make the band between them. `x ≥ 2` is to the right of the vertical line x = 2.\n\nA **system of inequalities** is **where the shadings overlap**: every point there makes every inequality true.\n\n- **The corner (where boundary lines cross)** comes from setting the two equations equal: For `y ≤ −2x + 4` and `y ≥ x/2 − 1`: `−2x + 4 = x/2 − 1` → `5 = 2.5x` → `x = 2`, `y = 0`; the corner (2, 0) is the solution with the largest x. Such corners are often the solutions with the largest or smallest x or y.\n- **"Which quadrants contain solutions?"** Draw both lines, shade, and see which quadrants the overlap touches.\n- **"Which point is a solution?"** Plug the point into every inequality. Watch for points on a dashed line (excluded) versus a solid one (included).\n- **Unknown constants:** if (1, 12) solves `y > 4x + a` and `y < 2x + b`, substituting gives `12 > 4 + a` → `a < 8` and `12 < 2 + b` → `b > 10`, so `b − a > 10 − 8 = 2` (b is above 10 and a below 8).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แรเงาและชนิดเส้นขอบ', en: 'Shading and boundary type' },
      expr: 'y > mx + b : above, dashed\ny ≥ mx + b : above, solid\ny < mx + b : below, dashed\ny ≤ mx + b : below, solid',
    },
    {
      kind: 'formula',
      label: { th: 'มุมของระบบ: จุดตัดของเส้นขอบ', en: 'Corner of a system: where the boundaries cross' },
      expr: 'm₁x + b₁ = m₂x + b₂  ⇒  x = (b₂ − b₁)/(m₁ − m₂)',
    },
    {
      kind: 'figure',
      id: 'ma2-halfplane',
      params: { m1: -2, b1: 4, m2: 0.5, b2: -1 },
      caption: {
        th: 'เปลี่ยน ≤ เป็น < แล้วดูเส้นกลายเป็นเส้นประ เลือก "ระบบ 2 อสมการ" เพื่อดูส่วนซ้อน (สีเขียว) และมุมที่เส้นตัดกัน จุดทดสอบที่วิ่งวนจะเป็นสีเขียวเมื่ออยู่ในบริเวณคำตอบ',
        en: 'Change ≤ to < and the line turns dashed. Pick "system of 2" to see the overlap (green) and the corner where the lines cross. The circling test point turns green whenever it is a solution.',
      },
    },

    {
      kind: 'example',
      q: { th: 'จำนวนเต็มที่มากที่สุดที่สอดคล้องกับ `5 − 3x ≥ 2x + 25` คือข้อใด', en: 'What is the greatest integer x that satisfies `5 − 3x ≥ 2x + 25`?' },
      choices: ['4', '−4', '−5', '−3', NONE],
      answer: 1,
      steps: [
        { th: 'ย้าย x ไปซ้าย ค่าคงที่ไปขวา: `−3x − 2x ≥ 25 − 5` → `−5x ≥ 20`', en: 'x-terms left, numbers right: `−3x − 2x ≥ 25 − 5` → `−5x ≥ 20`.' },
        { th: 'หารด้วย −5 (จำนวนลบ) ต้องกลับเครื่องหมาย: `x ≤ −4`', en: 'Divide by −5 (negative), so flip: `x ≤ −4`.' },
        { th: 'จำนวนเต็มที่มากที่สุดที่ ≤ −4 คือ −4 เอง (รวมขอบเพราะมี "=") ตอบ B', en: 'The greatest integer that is ≤ −4 is −4 itself (included, because of the "="). Answer B.' },
        { th: 'ตัวลวง: 4 มาจากหารด้วย +5 แทน −5 · −5 มาจากคิดว่าขอบไม่รวม · ถ้าลืมกลับจะได้ x ≥ −4 ซึ่งไม่มีค่ามากที่สุดเลย นั่นคือสัญญาณว่าลืมกลับ', en: 'Traps: 4 comes from dividing by +5 instead of −5 · −5 treats the boundary as excluded · forgetting the flip gives x ≥ −4, which has no greatest value at all, a sign the flip was missed.' },
      ],
      calc: { got: () => Math.floor((25 - 5) / (-3 - 2)), want: -4 },
    },
    {
      kind: 'example',
      q: { th: 'ถ้า `−11 < 1 − 4x ≤ 9` ข้อใดคือค่า x ทั้งหมดที่เป็นไปได้', en: 'If `−11 < 1 − 4x ≤ 9`, which of the following gives all possible values of x?' },
      choices: ['−2 ≤ x < 3', '−3 < x ≤ 2', '−2 < x ≤ 3', '2 ≤ x < 3', '−3 ≤ x < 2'],
      answer: 0,
      steps: [
        { th: 'ลบ 1 ทั้งสามส่วน: `−12 < −4x ≤ 8`', en: 'Subtract 1 from all three parts: `−12 < −4x ≤ 8`.' },
        { th: 'หารด้วย −4 ต้องกลับทั้งสองเครื่องหมาย: `3 > x ≥ −2`', en: 'Divide by −4 and flip both signs: `3 > x ≥ −2`.' },
        { th: 'เขียนจากน้อยไปมาก โดยเครื่องหมายติดไปกับตัวเลขของมัน: `−2 ≤ x < 3` ตอบ A', en: 'Rewrite small to large, each sign travelling with its number: `−2 ≤ x < 3`. Answer A.' },
        { th: 'ตัวลวง C (−2 < x ≤ 3) ได้ตัวเลขถูกแต่ย้ายเครื่องหมายผิดข้าง · B (−3 < x ≤ 2) คือหารด้วย +4 แล้วไม่กลับ', en: 'Trap C (−2 < x ≤ 3) has the right numbers but the signs on the wrong ends · B (−3 < x ≤ 2) divides by +4 without flipping.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'น้ำหนักบรรทุกในห้องโดยสารของเครื่องบินเล็กลำหนึ่งต้องไม่เกิน 380 kg นักบินหนัก 80 kg และผู้โดยสารแต่ละคนคิดรวมสัมภาระคนละ 85 kg จะรับผู้โดยสารได้มากที่สุดกี่คน',
        en: 'The cabin load of a light aircraft must be no more than 380 kg. The pilot weighs 80 kg, and each passenger counts as 85 kg including baggage. What is the greatest number of passengers that can be carried?',
      },
      choices: ['4', '2', '3', '5', NONE],
      answer: 2,
      steps: [
        { th: 'ให้ p = จำนวนผู้โดยสาร "ไม่เกิน" คือ `≤`: `80 + 85p ≤ 380`', en: 'Let p be the number of passengers. "No more than" is `≤`: `80 + 85p ≤ 380`.' },
        { th: '`85p ≤ 300` → `p ≤ 3.53`', en: '`85p ≤ 300` → `p ≤ 3.53`.' },
        { th: 'คนต้องเป็นจำนวนเต็ม และต้องไม่เกิน 3.53 → ปัดลงเป็น **3** ตอบ C', en: 'People come in whole numbers and must not exceed 3.53 → round down to **3**. Answer C.' },
        { th: 'ตัวลวง 4 มาจากปัด 3.53 ขึ้น (หรือลืมน้ำหนักนักบิน: 380/85 ≈ 4.47 → 4) ซึ่งจะทำให้เกินน้ำหนัก', en: 'The trap 4 rounds 3.53 up (or forgets the pilot: 380/85 ≈ 4.47 → 4), which would overload the aircraft.' },
      ],
      calc: { got: () => Math.floor((380 - 80) / 85), want: 3 },
    },
    {
      kind: 'example',
      q: {
        th: 'กฎของสายการบินหนึ่ง: จำนวนลูกเรือในห้องโดยสาร c ต้องอย่างน้อย 4 เท่าของจำนวนนักบิน p และนักบินรวมกับลูกเรือต้องอย่างน้อย 60 คน จำนวนลูกเรือที่น้อยที่สุดที่เป็นไปได้คือเท่าใด',
        en: 'An airline rule: the number of cabin crew c must be at least 4 times the number of pilots p, and pilots and cabin crew together must number at least 60. What is the minimum possible number of cabin crew?',
      },
      choices: ['12', '60', '15', '48', '240'],
      answer: 3,
      steps: [
        { th: 'แปลเป็นระบบอสมการ: `c ≥ 4p` และ `c + p ≥ 60`', en: 'Translate into a system: `c ≥ 4p` and `c + p ≥ 60`.' },
        { th: 'ค่าน้อยที่สุดอยู่ที่มุม (จุดตัดของเส้นขอบ) แก้เป็นสมการ: `c = 4p` และ `c + p = 60`', en: 'The minimum sits at the corner where the boundaries cross. Solve them as equations: `c = 4p` and `c + p = 60`.' },
        { th: 'แทน: `4p + p = 60` → `p = 12` → `c = 48` ตอบ D', en: 'Substitute: `4p + p = 60` → `p = 12` → `c = 48`. Answer D.' },
        { th: 'ตรวจ: c = 48 กับ p = 12 ทำให้ทั้งสองเงื่อนไขจริง ถ้า c = 47 จะต้องมี p ≥ 13 แต่ 4 × 13 = 52 > 47 ขัดกับเงื่อนไขแรก (ตัวลวง 12 คือจำนวนนักบิน)', en: 'Check: c = 48, p = 12 meets both rules. With c = 47 you would need p ≥ 13, but then 4 × 13 = 52 > 47 breaks the first rule. (12 is the number of pilots, the trap.)' },
      ],
      calc: { got: () => (4 * 60) / (4 + 1), want: 48 },
    },
    {
      kind: 'example',
      q: {
        th: 'ข้อใดเป็นคำตอบของระบบอสมการ `y ≤ −x + 6` และ `y > 2x − 3`',
        en: 'Which point is a solution of the system `y ≤ −x + 6` and `y > 2x − 3`?',
      },
      choices: ['(3, 3)', '(1, −1)', '(4, 3)', '(5, −2)', '(−2, 8)'],
      answer: 4,
      steps: [
        { th: 'แทนทุกจุดลงในทั้งสองอสมการ', en: 'Plug every point into both inequalities.' },
        { th: '(3, 3): `3 ≤ 3` จริง แต่ `3 > 3` เท็จ (อยู่บนเส้นประ ไม่นับ) · (1, −1): `−1 > −1` เท็จ (บนเส้นประเช่นกัน)', en: '(3, 3): `3 ≤ 3` true, but `3 > 3` false (on the dashed line, excluded) · (1, −1): `−1 > −1` false (also on the dashed line).' },
        { th: '(4, 3): `3 ≤ 2` เท็จ · (5, −2): `−2 > 7` เท็จ', en: '(4, 3): `3 ≤ 2` false · (5, −2): `−2 > 7` false.' },
        { th: '(−2, 8): `8 ≤ 8` จริง (บนเส้นทึบ นับ) และ `8 > −7` จริง ตอบ E', en: '(−2, 8): `8 ≤ 8` true (on the solid line, counts) and `8 > −7` true. Answer E.' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'นักเรียนแก้ `−2x > 8` ได้ `x > −4` คำตอบที่ถูกคือข้อใด', en: 'A student solves `−2x > 8` and writes `x > −4`. What is the correct answer?' },
      choices: ['x < −4', 'x > 4', 'x < 4', 'x > −4'],
      answer: 0,
      why: { th: 'หารด้วย −2 ต้องกลับเครื่องหมาย: `x < −4` ตรวจด้วย x = −5: `−2(−5) = 10 > 8` ✓ ส่วน x = 0 ที่ทำให้ x > −4 จริง ให้ `0 > 8` เท็จ', en: 'Dividing by −2 flips the sign: `x < −4`. Check x = −5: `−2(−5) = 10 > 8` ✓. x = 0, which fits x > −4, gives `0 > 8`, false.' },
    },
    {
      kind: 'check',
      q: { th: 'ข้อใดแทน "ความสูง a อย่างน้อย 3,000 ฟุต แต่ต่ำกว่า 10,000 ฟุต"', en: 'Which inequality says "the altitude a is at least 3,000 ft but below 10,000 ft"?' },
      choices: ['3,000 < a < 10,000', '3,000 ≤ a < 10,000', '3,000 ≤ a ≤ 10,000', '3,000 < a ≤ 10,000'],
      answer: 1,
      why: { th: '"อย่างน้อย" รวม 3,000 → `≤` · "ต่ำกว่า" ไม่รวม 10,000 → `<`', en: '"At least" includes 3,000 → `≤` · "below" excludes 10,000 → `<`.' },
    },
    {
      kind: 'check',
      q: { th: 'กราฟของ `y ≥ 2x − 1` มีเส้นขอบแบบใดและแรเงาด้านใด', en: 'For the graph of `y ≥ 2x − 1`, what kind of boundary line is drawn and which side is shaded?' },
      choices: [
        { th: 'เส้นประ แรเงาเหนือเส้น', en: 'Dashed, shaded above' },
        { th: 'เส้นทึบ แรเงาใต้เส้น', en: 'Solid, shaded below' },
        { th: 'เส้นทึบ แรเงาเหนือเส้น', en: 'Solid, shaded above' },
        { th: 'เส้นประ แรเงาใต้เส้น', en: 'Dashed, shaded below' },
      ],
      answer: 2,
      why: { th: 'มี "=" (≥) → เส้นทึบ เพราะจุดบนเส้นเป็นคำตอบ · y มากกว่า → เหนือเส้น', en: 'The "=" in ≥ makes the line solid (points on it count) · y greater than → above.' },
    },
    {
      kind: 'check',
      q: { th: 'ถ้า n เป็นจำนวนเต็มและ `4(n + 1) < 7n − 11` ค่า n ที่น้อยที่สุดคือเท่าใด', en: 'If n is an integer and `4(n + 1) < 7n − 11`, what is the least possible value of n?' },
      choices: ['5', '7', '4', '6'],
      answer: 3,
      why: { th: '`4n + 4 < 7n − 11` → `15 < 3n` → `n > 5` เครื่องหมายแท้ จึงใช้ 5 ไม่ได้ จำนวนเต็มถัดไปคือ **6**', en: '`4n + 4 < 7n − 11` → `15 < 3n` → `n > 5`. The sign is strict, so 5 is out; the next integer is **6**.' },
      calc: { got: () => Math.floor((4 + 11) / (7 - 4)) + 1, want: 6 },
    },
    {
      kind: 'check',
      q: { th: 'ถ้า a < b ข้อใดต้องจริงเสมอ', en: 'If a < b, which of the following must be true?' },
      choices: ['a² < b²', 'a/b < 1', '1/a > 1/b', '|a| < |b|', '−3a > −3b'],
      answer: 4,
      why: {
        th: 'คูณด้วย −3 ต้องกลับ: `−3a > −3b` จริงเสมอ ข้ออื่นมีตัวอย่างค้าน: a = −4, b = 1 ได้ a² = 16 > 1 และ |a| = 4 > |b| = 1 · a = −4, b = −2 ได้ a/b = 2 · a = −1, b = 1 ได้ 1/a = −1 ไม่มากกว่า 1',
        en: 'Multiplying by −3 flips: `−3a > −3b` always holds. The others have counterexamples: a = −4, b = 1 gives a² = 16 > 1 and |a| = 4 > |b| = 1 · a = −4, b = −2 gives a/b = 2 · a = −1, b = 1 gives 1/a = −1, not greater than 1.',
      },
    },
    {
      kind: 'check',
      q: {
        th: 'เดินทางด้วยรถบัส 12 km ด้วยอัตราเร็วเฉลี่ย x km/h แล้วเดินอีก 2 km ด้วยอัตราเร็ว y km/h ใช้เวลารวมไม่เกินครึ่งชั่วโมง อสมการใดถูก',
        en: 'A trip is 12 km by bus at an average x km/h, then 2 km on foot at y km/h, taking no more than half an hour in total. Which inequality is correct?',
      },
      choices: ['12x + 2y ≤ 0.5', 'x/12 + y/2 ≤ 0.5', '12/x + 2/y ≤ 0.5', '12/x + 2/y ≥ 0.5'],
      answer: 2,
      why: { th: 'เวลา = ระยะทาง / อัตราเร็ว: รถบัส `12/x` ชม. เดิน `2/y` ชม. "ไม่เกิน" → `≤ 0.5`', en: 'Time = distance / speed: bus `12/x` h, walking `2/y` h. "No more than" → `≤ 0.5`.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**กับดักที่เจอบ่อย**\n- กลับเครื่องหมายเฉพาะตอน **คูณ/หารด้วยจำนวนลบ** เท่านั้น การลบ หรือการหารจำนวนลบด้วยจำนวนบวก ไม่ต้องกลับ\n- อสมการสองชั้นที่หารด้วยจำนวนลบ ต้องกลับ **ทั้งสอง** เครื่องหมาย แล้วเขียนใหม่จากน้อยไปมาก\n- "จำนวนเต็มที่น้อยที่สุด" กับเครื่องหมายแท้ (> หรือ <) ห้ามเอาตัวขอบ\n- รอบรูปสี่เหลี่ยมคือ `2x + 2y` ไม่ใช่ `x + y`\n- เส้นประ = ไม่รวมเส้น, เส้นทึบ = รวมเส้น\n\n**ทางลัด:** ข้อปรนัยที่ถามว่า "ค่าใดเป็นคำตอบ" แทนตัวเลือกลงไปเลยเร็วกว่า ข้อ "must be true" ให้ลองแทนจำนวนลบเพื่อหาตัวอย่างค้าน ข้อหาค่าสูงสุด/ต่ำสุดของระบบ ให้หามุมที่เส้นขอบตัดกัน',
        en: '**Common traps**\n- Flip only when you **multiply or divide by a negative**. Subtracting, or dividing a negative number by a positive one, never flips.\n- In a compound inequality divided by a negative, flip **both** signs, then rewrite small to large.\n- "Least integer" with a strict sign (> or <) never takes the boundary value.\n- A rectangle\'s perimeter is `2x + 2y`, not `x + y`.\n- Dashed = line excluded, solid = line included.\n\n**Fastest route:** for "which value is a solution", plug in the choices. For "must be true", try negative numbers to find a counterexample. For the maximum or minimum in a system, find the corner where the boundary lines cross.',
      },
    },
    { kind: 'see', to: L('systems'), label: { th: 'ระบบสมการ: หาจุดตัดของสองเส้น', en: 'Systems of equations: where two lines meet' } },
    { kind: 'see', to: L('lines'), label: { th: 'เส้นตรง: ความชันและจุดตัดแกน y', en: 'Lines: slope and y-intercept' } },
    { kind: 'see', to: L('absolute-value'), label: { th: 'อสมการค่าสัมบูรณ์ (|x − m| ≤ d)', en: 'Absolute-value inequalities (|x − m| ≤ d)' } },
    { kind: 'see', to: L('word-problems'), label: { th: 'แปลโจทย์ปัญหาเป็นสมการ', en: 'Translating word problems' } },
  ],
  quiz: [
    {
      id: 'in1',
      q: { th: 'ข้อใดเป็นคำตอบของอสมการ `7 − 2x < 3x − 8`', en: 'Which of the following is a solution to the inequality `7 − 2x < 3x − 8`?' },
      choices: ['−3', '0', '3', '4'],
      answer: 3,
      explain: { th: '`7 + 8 < 3x + 2x` → `15 < 5x` → `x > 3` จากตัวเลือกมีแค่ 4 (3 ไม่ได้เพราะเครื่องหมายแท้)', en: '`7 + 8 < 3x + 2x` → `15 < 5x` → `x > 3`. Only 4 qualifies (3 is out, the sign is strict).' },
      lesson: L('inequalities'),
      calc: { got: () => [-3, 0, 3, 4].find((x) => 7 - 2 * x < 3 * x - 8) ?? NaN, want: 4 },
    },
    {
      id: 'in2',
      q: { th: 'คำตอบของ `3(x − 4) ≥ 5x + 2` คือข้อใด', en: 'What is the solution of `3(x − 4) ≥ 5x + 2`?' },
      choices: ['x ≥ −7', 'x ≤ −7', 'x ≤ 7', 'x ≥ 7'],
      answer: 1,
      explain: { th: '`3x − 12 ≥ 5x + 2` → `−2x ≥ 14` → หารด้วย −2 กลับเครื่องหมาย `x ≤ −7` (x ≥ −7 คือลืมกลับ)', en: '`3x − 12 ≥ 5x + 2` → `−2x ≥ 14` → divide by −2 and flip: `x ≤ −7`. (x ≥ −7 forgets the flip.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in3',
      q: { th: 'ถ้า `5 ≤ 2x + 9 < 21` ข้อใดต้องจริง', en: 'If `5 ≤ 2x + 9 < 21`, which of the following must be true?' },
      choices: ['−2 < x ≤ 6', '2 ≤ x < 6', '7 ≤ x < 15', '−4 ≤ x < 12', NONE],
      answer: 4,
      explain: {
        th: 'ลบ 9 ทั้งสามส่วน: `−4 ≤ 2x < 12` หารด้วย 2 (บวก ไม่กลับ): `−2 ≤ x < 6` ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (−2 < x ≤ 6 ตัวเลขถูกแต่เครื่องหมายสลับข้าง · 2 ≤ x < 6 ทำเครื่องหมายลบของ −4 หาย · 7 ≤ x < 15 คือบวก 9 แทนลบ · −4 ≤ x < 12 ลืมหารด้วย 2)',
        en: 'Subtract 9 from all three parts: `−4 ≤ 2x < 12`. Divide by 2 (positive, no flip): `−2 ≤ x < 6`, which is not listed, so the answer is "None of the above". (−2 < x ≤ 6 has the signs on the wrong ends · 2 ≤ x < 6 loses the minus of −4 · 7 ≤ x < 15 adds 9 instead of subtracting · −4 ≤ x < 12 forgets to divide by 2.)',
      },
      lesson: L('inequalities'),
    },
    {
      id: 'in4',
      q: { th: 'ถ้า `−4 < 6 − 5x ≤ 21` ข้อใดคือค่า x ทั้งหมด', en: 'If `−4 < 6 − 5x ≤ 21`, which gives all values of x?' },
      choices: ['−2 < x ≤ 3', '−3 < x ≤ 2', '−3 ≤ x < 2', '2 < x ≤ 3'],
      answer: 2,
      explain: { th: 'ลบ 6: `−10 < −5x ≤ 15` หารด้วย −5 กลับทั้งคู่: `2 > x ≥ −3` → `−3 ≤ x < 2` (B เครื่องหมายสลับข้าง, A คือไม่กลับเครื่องหมาย)', en: 'Subtract 6: `−10 < −5x ≤ 15`. Divide by −5 and flip both: `2 > x ≥ −3` → `−3 ≤ x < 2`. (B has the signs on the wrong ends; A never flipped.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in5',
      q: {
        th: 'นักบินประมาณว่ามีเชื้อเพลิง e kg ค่าจริง f ห่างจากค่าประมาณไม่เกิน 150 kg (รวมขอบ) อสมการใดแสดงความสัมพันธ์นี้',
        en: 'A pilot estimates the fuel on board at e kg. The actual amount f is within 150 kg (inclusive) of the estimate. Which inequality shows this?',
      },
      choices: ['e ≤ f ≤ e + 150', 'e − 150 < f < e + 150', 'f ≤ e + 150', 'e − 150 ≤ f ≤ e + 150'],
      answer: 3,
      explain: { th: '"ห่างไม่เกิน 150" มีได้ทั้งน้อยกว่าและมากกว่าค่าประมาณ: `e − 150 ≤ f ≤ e + 150` "รวมขอบ" จึงใช้ ≤ (B ไม่รวมขอบ, A และ C ขาดไปด้านหนึ่ง)', en: '"Within 150" can be below or above the estimate: `e − 150 ≤ f ≤ e + 150`. "Inclusive" means ≤. (B excludes the ends; A and C miss one side.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in6',
      q: {
        th: 'ศิษย์การบินเช่าเครื่องบินชั่วโมงละ 4,500 บาท บวกค่าลงจอดเที่ยวละ 2,000 บาท มีงบ 20,000 บาทสำหรับหนึ่งเที่ยวบิน บินได้มากที่สุดกี่ชั่วโมงเต็ม',
        en: 'A student pilot rents an aircraft at 4,500 baht per hour plus a 2,000-baht landing fee per flight. With a budget of 20,000 baht for one flight, what is the greatest whole number of hours she can fly?',
      },
      choices: ['4', '5', '3', '6'],
      answer: 0,
      explain: { th: '`2,000 + 4,500h ≤ 20,000` → `4,500h ≤ 18,000` → `h ≤ 4` ได้ 4 ชั่วโมง (5 ชั่วโมงจะเกินงบ)', en: '`2,000 + 4,500h ≤ 20,000` → `4,500h ≤ 18,000` → `h ≤ 4`: 4 hours. (5 would break the budget.)' },
      lesson: L('inequalities'),
      calc: { got: () => Math.floor((20000 - 2000) / 4500), want: 4 },
    },
    {
      id: 'in7',
      q: {
        th: 'กราฟมีเส้นขอบเป็นเส้นทึบ ความชัน 3 ตัดแกน y ที่ −2 และแรเงาด้านเหนือเส้น เป็นกราฟของอสมการใด',
        en: 'A graph has a solid boundary line with slope 3 and y-intercept −2, and the region above it is shaded. Which inequality is it?',
      },
      choices: ['y > 3x − 2', 'y ≥ 3x − 2', 'y ≤ 3x − 2', 'y ≥ −2x + 3'],
      answer: 1,
      explain: { th: 'เส้นทึบ → มี "=" · แรเงาเหนือ → y มากกว่า ได้ `y ≥ 3x − 2` (A เป็นเส้นประ, D สลับความชันกับจุดตัดแกน)', en: 'Solid → includes "=" · shaded above → y greater: `y ≥ 3x − 2`. (A is dashed; D swaps the slope and intercept.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in8',
      q: { th: 'อสมการ `4x − 2y < 6` คือบริเวณใด', en: 'Which region does `4x − 2y < 6` describe?' },
      choices: [
        { th: 'ใต้เส้นประ y = 2x − 3', en: 'Below the dashed line y = 2x − 3' },
        { th: 'เหนือเส้นทึบ y = 2x − 3', en: 'Above the solid line y = 2x − 3' },
        { th: 'เหนือเส้นประ y = 2x − 3', en: 'Above the dashed line y = 2x − 3' },
        { th: 'ใต้เส้นประ y = −2x + 3', en: 'Below the dashed line y = −2x + 3' },
      ],
      answer: 2,
      explain: { th: '`−2y < −4x + 6` หารด้วย −2 ต้องกลับ: `y > 2x − 3` → เหนือเส้น และ `>` ไม่มีเท่ากับ → เส้นประ (A คือลืมกลับ)', en: '`−2y < −4x + 6`; dividing by −2 flips: `y > 2x − 3` → above, and `>` has no "equal" → dashed. (A forgets the flip.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in9',
      q: { th: 'ระบบ `y ≥ 2x + 1` และ `y ≤ −x − 2` มีคำตอบอยู่ในจตุภาคใดบ้าง', en: 'Which quadrants contain solutions to the system `y ≥ 2x + 1` and `y ≤ −x − 2`?' },
      choices: ['I and II', 'III only', 'II, III and IV', 'I, II and III', 'II and III'],
      answer: 4,
      explain: {
        th: 'เส้นตัดกันที่ `2x + 1 = −x − 2` → `x = −1, y = −1` ต้องเหนือเส้นแรกและใต้เส้นที่สอง ซึ่งเป็นไปได้เมื่อ `2x + 1 ≤ −x − 2` คือ `x ≤ −1` เท่านั้น x จึงติดลบเสมอ (จตุภาค II หรือ III) และที่ x = −5 y มีได้ตั้งแต่ −9 ถึง 3 ทั้งบวกและลบ → **II และ III**',
        en: 'The lines meet where `2x + 1 = −x − 2` → `x = −1, y = −1`. Being above the first and below the second needs `2x + 1 ≤ −x − 2`, i.e. `x ≤ −1`, so x is always negative (quadrant II or III). At x = −5, y can run from −9 to 3, both signs → **II and III**.',
      },
      lesson: L('inequalities'),
    },
    {
      id: 'in10',
      q: { th: 'a และ b เป็นค่าคงที่ ถ้า (2, 9) เป็นคำตอบของ `y > 4x + a` และ `y < x + b` ข้อใดอาจเป็นค่าของ b − a', en: 'a and b are constants. If (2, 9) is a solution of `y > 4x + a` and `y < x + b`, which could be the value of b − a?' },
      choices: ['8', '3', '5', '6'],
      answer: 0,
      explain: { th: 'แทน (2, 9): `9 > 8 + a` → `a < 1` และ `9 < 2 + b` → `b > 7` ดังนั้น `b − a > 7 − 1 = 6` (มากกว่า 6 แท้ จึงตัด 6 ออก) เหลือ 8', en: 'Plug in (2, 9): `9 > 8 + a` → `a < 1`, and `9 < 2 + b` → `b > 7`. So `b − a > 7 − 1 = 6` (strictly, so 6 is out). Only 8 works.' },
      lesson: L('inequalities'),
      calc: { got: () => [8, 3, 5, 6].find((d) => d > (9 - 2) - (9 - 4 * 2)) ?? NaN, want: 8 },
    },
    {
      id: 'in11',
      q: { th: 'ถ้า `k ≤ x ≤ 2k + 6` ข้อใดต้องจริง\nI. `x − k ≥ 0`\nII. `k ≥ −6`\nIII. `x ≥ 0`', en: 'If `k ≤ x ≤ 2k + 6`, which must be true?\nI. `x − k ≥ 0`\nII. `k ≥ −6`\nIII. `x ≥ 0`' },
      choices: ['I only', 'I and II only', 'II and III only', 'I, II and III'],
      answer: 1,
      explain: { th: 'I: ลบ k จาก `k ≤ x` ได้ `x − k ≥ 0` ✓ · II: `k ≤ 2k + 6` → `k ≥ −6` ✓ · III: ไม่จำเป็น เช่น k = −5, x = −5 ทำให้ `−5 ≤ −5 ≤ −4` จริงแต่ x ติดลบ', en: 'I: subtract k from `k ≤ x`: `x − k ≥ 0` ✓ · II: `k ≤ 2k + 6` → `k ≥ −6` ✓ · III: not necessarily: k = −5, x = −5 makes `−5 ≤ −5 ≤ −4` true with x negative.' },
      lesson: L('inequalities'),
    },
    {
      id: 'in12',
      q: {
        th: 'ลานจอดรูปสี่เหลี่ยมผืนผ้ายาว x m กว้าง y m ต้องมีพื้นที่อย่างน้อย 1,200 m² และความยาวรอบรูปไม่เกิน 160 m ระบบใดถูก',
        en: 'A rectangular apron is x m long and y m wide. It needs an area of at least 1,200 m² and a perimeter of at most 160 m. Which system is correct?',
      },
      choices: ['xy ≥ 1,200 and x + y ≤ 160', '2xy ≥ 1,200 and x + y ≤ 80', 'xy ≥ 1,200 and x + y ≤ 80', 'xy ≤ 1,200 and x + y ≥ 80'],
      answer: 2,
      explain: { th: 'พื้นที่ `xy ≥ 1,200` · รอบรูป `2x + 2y ≤ 160` หารด้วย 2 ได้ `x + y ≤ 80` (A ลืมว่ารอบรูปคือ 2x + 2y)', en: 'Area `xy ≥ 1,200` · perimeter `2x + 2y ≤ 160`, halved: `x + y ≤ 80`. (A forgets that the perimeter is 2x + 2y.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in13',
      q: {
        th: 'ช่างซ่อมบำรุงทำงานไม่เกิน 40 ชั่วโมงต่อสัปดาห์ งานตรวจหนึ่งรายการใช้ 45 นาที เปลี่ยนยางหนึ่งครั้งใช้ 90 นาที ถ้าทำงานตรวจ a รายการและเปลี่ยนยาง t ครั้ง อสมการใดถูก',
        en: 'A maintenance technician works no more than 40 hours a week. An inspection task takes 45 minutes and a tyre change takes 90 minutes. If he does a inspections and t tyre changes, which inequality is correct?',
      },
      choices: ['45a + 90t ≤ 40', '0.75a + 1.5t ≤ 40', 'a/45 + t/90 ≤ 40', '0.75a + 1.5t ≥ 40'],
      answer: 1,
      explain: { th: 'แปลงนาทีเป็นชั่วโมงก่อน: 45 นาที = 0.75 ชม. 90 นาที = 1.5 ชม. → `0.75a + 1.5t ≤ 40` (A ผสมนาทีกับชั่วโมง, C หารแทนคูณ)', en: 'Convert minutes to hours first: 45 min = 0.75 h, 90 min = 1.5 h → `0.75a + 1.5t ≤ 40`. (A mixes minutes with hours; C divides instead of multiplying.)' },
      lesson: L('inequalities'),
    },
    {
      id: 'in14',
      q: { th: 'ถ้า `−7 < 3 − 2x < 5` ข้อใดคือค่าที่เป็นไปได้ทั้งหมดของ `x + 1`', en: 'If `−7 < 3 − 2x < 5`, which gives all possible values of `x + 1`?' },
      choices: ['−1 < x + 1 < 5', '−2 < x + 1 < 4', '−4 < x + 1 < 2', '0 < x + 1 < 6', NONE],
      answer: 3,
      explain: {
        th: 'ลบ 3: `−10 < −2x < 2` หารด้วย −2 กลับทั้งคู่: `5 > x > −1` คือ `−1 < x < 5` แล้วบวก 1 ทุกส่วน: `0 < x + 1 < 6` (−1 < x + 1 < 5 คือช่วงของ x ลืมบวก 1 · −2 < x + 1 < 4 ลบ 1 แทนบวก · −4 < x + 1 < 2 มาจากหารด้วย +2 แล้วไม่กลับ)',
        en: 'Subtract 3: `−10 < −2x < 2`. Divide by −2 and flip both: `5 > x > −1`, i.e. `−1 < x < 5`. Add 1 to every part: `0 < x + 1 < 6`. (−1 < x + 1 < 5 is the range of x, forgetting the +1 · −2 < x + 1 < 4 subtracts 1 instead · −4 < x + 1 < 2 divides by +2 without flipping.)',
      },
      lesson: L('inequalities'),
    },
    {
      id: 'in15',
      q: {
        th: 'ผู้ผลิตส่งแซนด์วิชให้ร้านในสนามบินสัปดาห์ละ `S = 40p + 150` ชิ้นเมื่อราคาชิ้นละ p บาท ส่วนผู้โดยสารต้องการซื้อ `D = 900 − 10p` ชิ้น ราคา p ใดบ้างที่ทำให้แซนด์วิชที่ส่งมามากกว่าหรือเท่ากับที่ต้องการ',
        en: 'A supplier delivers `S = 40p + 150` sandwiches a week to an airport shop when the price is p baht each, and passengers want to buy `D = 900 − 10p`. For which prices p is the number delivered greater than or equal to the number wanted?',
      },
      choices: ['p ≥ 15', 'p ≤ 15', 'p ≥ 25', 'p ≥ 21'],
      answer: 0,
      explain: {
        th: '`40p + 150 ≥ 900 − 10p` → `50p ≥ 750` → `p ≥ 15` (p ≤ 15 กลับเครื่องหมายโดยไม่มีเหตุ · p ≥ 25 ย้าย −10p แล้วเครื่องหมายผิดได้ 30p ≥ 750 · p ≥ 21 บวก 150 แทนลบได้ 50p ≥ 1,050)',
        en: '`40p + 150 ≥ 900 − 10p` → `50p ≥ 750` → `p ≥ 15`. (p ≤ 15 flips for no reason · p ≥ 25 moves −10p with the wrong sign, 30p ≥ 750 · p ≥ 21 adds 150 instead of subtracting, 50p ≥ 1,050.)',
      },
      lesson: L('inequalities'),
    },
  ],
};

// ── Ch. 11 · Word problems ─────────────────────────────────────────────────

const wordProblems: Lesson = {
  id: 'word-problems',
  title: { th: 'โจทย์ปัญหา: แปลภาษาเป็นสมการ (Word problems)', en: 'Word problems: translating words into equations' },
  summary: {
    th: 'วิธี 4 ขั้นแปลโจทย์เป็นสมการ พจนานุกรมคำ→สัญลักษณ์ การเลือกตัวแปรให้ง่าย และรูปแบบที่ออกบ่อย: จำนวนเต็มเรียงกัน เศษส่วนของทั้งหมด อัตราที่เปลี่ยนกลางทาง เงินเกิน/ขาด การหยิบออกจนร้อยละเปลี่ยน และการโอนของให้กัน',
    en: 'A four-step method for turning words into equations, a words-to-symbols dictionary, choosing a convenient variable, and the common patterns: consecutive integers, fractions of a total, rates that change part-way, surplus and shortage, removing items to change a percent, and transfers.',
  },
  minutes: 26,
  weight: { th: 'ข้อสอบ 2025: ข้อ 9 (และงาน/อายุ ข้อ 2, 6, 10 อยู่ในบทเฉพาะ)', en: '2025 paper: Q9 (work-rate and age items Q2, Q6, Q10 have their own lessons)' },
  group: MATH.algebra,
  ref: PANDA(11),
  covers: ['P11:word-problems'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Let x be …', th: 'ให้ x แทน … (ประโยคแรกของทุกข้อ)' },
        { en: 'Sum / difference', th: 'ผลบวก / ผลต่าง' },
        { en: 'Product / quotient', th: 'ผลคูณ / ผลหาร' },
        { en: 'Twice / three times as many', th: 'สองเท่า / สามเท่า' },
        { en: 'k less than / k more than', th: 'น้อยกว่า … อยู่ k / มากกว่า … อยู่ k', note: { th: '"5 less than x" คือ `x − 5` ลำดับกลับกับคำพูด', en: '"5 less than x" is `x − 5`: the order is reversed' } },
        { en: 'Decreased by / increased by', th: 'ลดลง / เพิ่มขึ้น' },
        { en: 'Consecutive integers', th: 'จำนวนเต็มเรียงกัน (x, x + 1, x + 2)' },
        { en: 'Consecutive even / odd integers', th: 'จำนวนคู่ / คี่เรียงกัน (x, x + 2, x + 4)' },
        { en: 'Reciprocal', th: 'ส่วนกลับ (`1/x`)' },
        { en: 'The rest / the remaining', th: 'ส่วนที่เหลือ' },
        { en: 'Too much / too little', th: 'เกิน / ขาด (เงินเหลือหรือไม่พอ)' },
        { en: 'Work backwards', th: 'คิดย้อนกลับจากผลลัพธ์สุดท้าย' },
      ],
    },

    { kind: 'heading', text: { th: '1. วิธี 4 ขั้น: ตั้งตัวแปร → แปล → แก้ → ตอบสิ่งที่ถาม (Word problems)', en: '1. The four steps: variable → translate → solve → answer what was asked' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์ปัญหายากเพราะต้อง **แปลภาษา** ก่อนจะได้คิดเลข ทำตาม 4 ขั้นนี้ทุกครั้ง\n\n1. **ตั้งตัวแปร** เขียนให้ชัดว่า "ให้ x = …" เลือกสิ่งที่ไม่รู้ **หนึ่งอย่าง** และพยายามใช้ตัวแปรเดียว\n2. **แปลทีละวลี** เป็นนิพจน์ แล้วหาว่าอะไร "เท่ากับ" อะไร\n3. **แก้สมการ**\n4. **ตอบสิ่งที่โจทย์ถาม** เช่นโจทย์ถาม "จำนวนที่มากกว่า" แต่ x คือจำนวนที่น้อยกว่า ต้องคำนวณต่ออีกขั้น จุดนี้คือที่มาของคำตอบผิดอันดับหนึ่ง\n\n**เลือกตัวแปรให้ง่าย**\n\n- ถ้าทำได้ ให้ x เป็น **สิ่งที่โจทย์ถาม** จะได้คำตอบทันทีเมื่อแก้เสร็จ\n- "จำนวนหนึ่งเป็น 3 เท่าของอีกจำนวน" ให้ตัวเล็กเป็น x ตัวใหญ่จึงเป็น 3x ถ้าให้ตัวใหญ่เป็น x ตัวเล็กจะเป็น x/3 ซึ่งมีเศษส่วน\n- จำนวนเต็มเรียงกันสามตัว ให้ x เป็นตัวเล็กสุด: `x, x + 1, x + 2` หรือให้ x เป็นตัวใหญ่สุด: `x − 2, x − 1, x` ได้คำตอบเหมือนกัน เลือกแบบที่ตรงกับสิ่งที่ถาม\n- จำนวนคู่หรือคี่เรียงกันห่างกันทีละ 2: `x, x + 2, x + 4`\n\nตรวจคำตอบเสมอโดยแทนกลับลงในเรื่องเดิม (ไม่ใช่ในสมการที่ตั้ง เพราะสมการอาจตั้งผิดตั้งแต่แรก)',
        en: 'Word problems are hard because you must **translate** before you can calculate. Use the same four steps every time.\n\n1. **Define a variable.** Write "let x = …". Pick **one** unknown and try to stay with a single variable.\n2. **Translate phrase by phrase** into expressions, then find what "equals" what.\n3. **Solve.**\n4. **Answer the question that was asked.** If it asks for "the larger number" and x is the smaller, there is one more step. Skipping it is the number-one source of wrong answers.\n\n**Choosing the variable**\n\n- When you can, let x be **the thing asked for**: solving then finishes the job.\n- "One number is 3 times another": let the smaller be x, so the larger is 3x. Letting the larger be x makes the smaller x/3, a fraction.\n- Three consecutive integers: smallest first, `x, x + 1, x + 2`, or largest first, `x − 2, x − 1, x`. Both give the same answer; pick the one that matches the question.\n- Consecutive even or odd integers step by 2: `x, x + 2, x + 4`.\n\nAlways check by putting the answer back into the story (not into your equation, which might be the thing that is wrong).',
      },
    },
    {
      kind: 'table',
      caption: { th: 'พจนานุกรมแปลโจทย์ (คำในข้อสอบ → คณิตศาสตร์)', en: 'Translation dictionary (exam wording → maths)' },
      head: [{ th: 'คำในโจทย์', en: 'Words' }, { th: 'คณิตศาสตร์', en: 'Maths' }],
      rows: [
        [{ th: 'is, was, will be, equals (เท่ากับ)', en: 'is, was, will be, equals' }, '='],
        [{ th: 'of (ของ เช่น 30% of x)', en: 'of (as in 30% of x)' }, '× (0.3x)'],
        [{ th: 'per (ต่อ)', en: 'per' }, '÷'],
        [{ th: 'the sum of x and y', en: 'the sum of x and y' }, 'x + y'],
        [{ th: 'the difference of x and y', en: 'the difference of x and y' }, 'x − y'],
        [{ th: 'x decreased by y / y less than x', en: 'x decreased by y / y less than x' }, 'x − y'],
        [{ th: '5 less than 3 times x (ลำดับกลับ)', en: '5 less than 3 times x (order reversed)' }, '3x − 5'],
        [{ th: 'twice as many A as B', en: 'twice as many A as B' }, 'A = 2B'],
        [{ th: 'the square of the sum of x and y', en: 'the square of the sum of x and y' }, '(x + y)²'],
        [{ th: 'the sum of the squares of x and y', en: 'the sum of the squares of x and y' }, 'x² + y²'],
        [{ th: 'the reciprocal of x', en: 'the reciprocal of x' }, '1/x'],
        [{ th: 'one fire extinguisher for every 6 seats (ถังดับเพลิง 1 ถังต่อทุก 6 ที่นั่ง)', en: 'one fire extinguisher for every 6 seats' }, 'x/6'],
        [{ th: 'distance between the marks at a and P (ระยะระหว่างขีดที่ a กับ P)', en: 'distance between the marks at a and P' }, 'P − a'],
      ],
    },
    {
      kind: 'formula',
      label: { th: 'จำนวนเต็มเรียงกัน', en: 'Consecutive integers' },
      expr: 'x, x + 1, x + 2, …      even or {odd}: x, x + 2, x + 4, …',
      vars: [{ sym: 'x', meaning: { th: 'จำนวนที่น้อยที่สุด', en: 'the smallest number' } }],
    },
    {
      kind: 'figure',
      id: 'ma2-bars',
      params: { k: 4, S: 60 },
      caption: {
        th: 'แบบจำลองแท่ง (bar model) ช่วยตั้งสมการ: "จำนวนหนึ่งเป็น 4 เท่าของอีกจำนวน รวมกัน 60" คือ 5 ช่องเท่า ๆ กัน ช่องละ 12 ตัวใหญ่จึงเป็น 48 ลองเปลี่ยนเป็นแบบ "มากกว่าอยู่ d" ดูว่าต้องตัดส่วนเกิน d ออกก่อนแบ่งครึ่ง',
        en: 'A bar model sets up the equation: "one number is 4 times another, total 60" is 5 equal boxes of 12, so the larger is 48. Switch to "d more than" and see that you remove the extra d before halving.',
      },
    },

    { kind: 'heading', text: { th: '2. รูปแบบที่ออกบ่อย', en: '2. The patterns that keep coming back' } },
    {
      kind: 'text',
      body: {
        th: '**เศษส่วนของทั้งหมด:** ให้ x = จำนวนทั้งหมด ส่วนต่าง ๆ คือ `x/5`, `x/2` … และ "ที่เหลือ" คือ `x − (ส่วนที่รู้)` หรือคิดเป็นเศษส่วนที่เหลือ `1 − 1/5 − 1/2 = 3/10` คูณทั้งสมการด้วย ค.ร.น. ของตัวส่วนเพื่อกำจัดเศษส่วน\n\n**อัตราที่เปลี่ยนกลางทาง:** ระยะทาง = อัตรา × เวลา ถ้าปั่นจักรยาน 300 m/นาที ใน 8 นาทีแรก แล้วช้าลงเหลือ 150 m/นาที ระยะทางหลัง t นาที (t > 8) คือ `300(8) + 150(t − 8)` แล้วตั้งให้เท่ากับของอีกคน\n\n**เงินเกิน/ขาด (surplus/shortage):** มีสองสถานการณ์กับราคาเดียวกัน ถ้าจ่ายคนละ a แล้ว **เกิน** s → `ราคา = an − s` ถ้าจ่ายคนละ b แล้ว **ขาด** t → `ราคา = bn + t` ตั้งสองสมการให้เท่ากันหา n ก่อน\n\n**หยิบออกจนร้อยละเปลี่ยน:** ทั้ง "ส่วนที่สนใจ" และ "ทั้งหมด" ลดลงพร้อมกัน: `(ส่วน − x)/(ทั้งหมด − x) = ร้อยละใหม่` ห้ามคิดแค่ "ลด 10% ของทั้งหมด"\n\n**การโอนของให้กัน:** คนให้เสียเท่าไร คนรับได้เท่านั้น (ผลรวมคงที่) วิธีที่เร็วมากคือ **คิดย้อนกลับ** จากสภาพสุดท้าย: ถ้าตอนจบ A มี x และ B มี 3x รวม 80 → x = 20 แล้วย้อนทีละขั้น "ให้ไปอีก 4" ย้อนเป็น "บวก 4 กลับ" (A มี 24) และ "ให้ไป 1/4 เหลือ 24" แปลว่า 24 คือ 3/4 ของตอนแรก A จึงเริ่มที่ 32\n\n**การแลกที่ไม่เท่ากัน:** แลก "3 ชิ้นต่อ 1 ชิ้น" ทุกครั้ง ฝ่ายหนึ่งได้สุทธิ +2 อีกฝ่าย −2 ช่องว่างระหว่างสองฝ่ายจึงแคบลงครั้งละ 4\n\n**คำตอบต้องเป็นจำนวนเต็ม:** สมการอย่าง `3x + 8y = 50` มีหลายคำตอบ ลองแทนค่าจนเจอคู่ที่เป็นจำนวนเต็ม (y = 1, x = 14 หรือ y = 4, x = 6)\n\n**ตำแหน่งบนเส้นตรง (ไม้บรรทัด ทางวิ่ง):** ระยะระหว่างสองตำแหน่งคือ **ผลต่าง** ของตัวเลข ขีดที่ P อยู่ระหว่างขีด a กับ b → ห่างจาก a เท่ากับ `P − a` และห่างจาก b เท่ากับ `b − P` แล้วเขียนความสัมพันธ์ที่โจทย์ให้ระหว่างระยะทั้งสอง\n\n**ค่าใช้จ่ายรายปี:** ถ้าค่าคงที่และค่าแปรผันเป็น **ต่อเดือน** ต้องคูณ 12 ทั้งก้อน `12(5,000 + 1,800x)` ไม่ใช่คูณแค่ส่วนเดียว',
        en: '**Fractions of a total:** let x be the total; the parts are `x/5`, `x/2`, …, and "the rest" is `x − (known parts)`, or as a fraction `1 − 1/5 − 1/2 = 3/10`. Multiply the whole equation by the lowest common denominator to clear fractions.\n\n**A rate that changes part-way:** distance = rate × time. Cycling at 300 m/min for the first 8 minutes, then 150 m/min, the distance after t minutes (t > 8) is `300(8) + 150(t − 8)`; set it equal to the other rider\'s.\n\n**Surplus and shortage:** two scenarios, same price. Paying a each leaves s **too much** → `price = an − s`. Paying b each leaves t **too little** → `price = bn + t`. Set them equal to find n first.\n\n**Removing items to change a percent:** the part and the total **both** shrink: `(part − x)/(total − x) = new percent`. Never just "remove 10% of the total".\n\n**Transfers:** whatever the giver loses, the receiver gains (the total stays the same). The fast way is to **work backwards** from the end: if at the end A has x and B has 3x with 80 in all, x = 20; then undo each step. "Gave 4 more" undoes as "add 4 back" (A had 24), and "gave away 1/4, leaving 24" means 24 is 3/4 of the start, so A began with 32.\n\n**Uneven trades:** "3 items for every 1 item" means one side nets +2 per trade and the other −2, so the gap between them shrinks by 4 each trade.\n\n**Whole-number answers:** an equation like `3x + 8y = 50` has several solutions; try values until both are whole numbers (y = 1, x = 14 or y = 4, x = 6).\n\n**Positions on a line (a ruler, a runway):** the distance between two positions is the **difference** of their numbers. A mark at P between marks a and b is `P − a` from a and `b − P` from b; then write the relation the question gives between those distances.\n\n**Yearly cost:** if the fixed cost and the per-person cost are **monthly**, multiply the whole bracket by 12: `12(5,000 + 1,800x)`, not just one part.',
      },
    },
    { kind: 'formula', label: { th: 'ระยะทาง อัตรา เวลา', en: 'Distance, rate, time' }, expr: 'distance = rate × time' },
    { kind: 'formula', label: { th: 'ส่วนของทั้งหมด', en: 'Part of a total' }, expr: 'part = fraction × total      the rest = total − (all known parts)' },
    {
      kind: 'formula',
      label: { th: 'เงินเกิน / ขาด', en: 'Surplus / shortage' },
      expr: 'cost = a·n − ({too} much)      cost = b·n + ({too} little)',
      vars: [
        { sym: 'n', meaning: { th: 'จำนวนคน', en: 'number of people' } },
        { sym: 'a, b', meaning: { th: 'เงินที่แต่ละคนจ่ายในแต่ละสถานการณ์', en: 'what each person pays in each scenario' } },
      ],
    },
    { kind: 'formula', label: { th: 'หยิบออก x ชิ้นจากส่วนที่สนใจ', en: 'Removing x items from the part' }, expr: '(part − x) / (total − x) = new fraction' },

    {
      kind: 'example',
      from: 'SPTG 2025 · Q9',
      q: { th: 'ที่ดินสี่เหลี่ยมผืนผ้ามีความยาวรอบรูป 120 m ด้านหนึ่งยาวกว่าอีกด้าน 4 m จงหาพื้นที่', en: 'A rectangular plot has a perimeter of 120 m. One side is 4 m longer than the other. Find its area.' },
      choices: ['896 m²', '840 m²', '900 m²', '960 m²', NONE],
      answer: 0,
      steps: [
        { th: 'ให้ด้านสั้น = w ด้านยาว = w + 4 รอบรูปคือ `2w + 2(w + 4) = 120`', en: 'Let the short side be w, so the long side is w + 4. Perimeter: `2w + 2(w + 4) = 120`.' },
        { th: '`4w + 8 = 120` → `w = 28` ด้านยาว 32', en: '`4w + 8 = 120` → `w = 28`, long side 32.' },
        { th: 'โจทย์ถามพื้นที่ ไม่ใช่ด้าน: `28 × 32 = 896 m²` ตอบ A', en: 'The question asks for the area, not a side: `28 × 32 = 896 m²`. Answer A.' },
        { th: 'ตัวลวง 900 คือคิดเป็นจัตุรัส 30 × 30 (ลืมว่าด้านต่างกัน 4)', en: 'The trap 900 is a 30 × 30 square (forgetting the sides differ by 4).' },
      ],
      calc: { got: () => { const w = (120 / 2 - 4) / 2; return w * (w + 4); }, want: 896 },
    },
    {
      kind: 'example',
      q: { th: 'ผลบวกของจำนวนคี่เรียงกันสี่จำนวนคือ 136 จำนวนที่มากที่สุดคือเท่าใด', en: 'The sum of four consecutive odd integers is 136. What is the largest of them?' },
      choices: ['31', '34', '35', '37', NONE],
      answer: 3,
      steps: [
        { th: 'จำนวนคี่เรียงกันห่างกันทีละ 2: ให้ตัวเล็กสุด = x ได้ `x, x + 2, x + 4, x + 6`', en: 'Consecutive odd numbers step by 2. Let the smallest be x: `x, x + 2, x + 4, x + 6`.' },
        { th: '`4x + 12 = 136` → `4x = 124` → `x = 31`', en: '`4x + 12 = 136` → `4x = 124` → `x = 31`.' },
        { th: 'โจทย์ถามตัวที่มากที่สุด: `31 + 6 = 37` ตอบ D (ตรวจ 31 + 33 + 35 + 37 = 136 ✓)', en: 'It asks for the largest: `31 + 6 = 37`. Answer D. (Check: 31 + 33 + 35 + 37 = 136 ✓)' },
        { th: 'ตัวลวง: 31 คือตัวเล็กสุด (ตอบผิดคำถาม) · 34 คือค่าเฉลี่ย 136/4 ซึ่งไม่ใช่จำนวนคี่ด้วยซ้ำ', en: 'Traps: 31 is the smallest (wrong question) · 34 is the average 136/4, not even odd.' },
      ],
      calc: { got: () => (136 - (2 + 4 + 6)) / 4 + 6, want: 37 },
    },
    {
      kind: 'example',
      q: {
        th: 'กลุ่มนักเรียนการบินหารค่าเช่าเครื่องฝึกบินจำลองเท่า ๆ กัน ถ้าจ่ายคนละ 1,500 บาท เงินจะเกิน 600 บาท ถ้าจ่ายคนละ 1,350 บาท เงินจะขาด 300 บาท ค่าเช่าเท่าใด',
        en: 'A group of cadets splits the cost of renting a flight simulator equally. If each pays 1,500 baht they will have 600 baht too much; if each pays 1,350 baht they will be 300 baht short. How much does the rental cost?',
      },
      choices: ['9,000', '8,400', '8,100', '6', NONE],
      answer: 1,
      steps: [
        { th: 'ให้ n = จำนวนคน c = ค่าเช่า จ่าย 1,500 เกิน 600: `c = 1,500n − 600` · จ่าย 1,350 ขาด 300: `c = 1,350n + 300`', en: 'Let n be the number of cadets and c the cost. Paying 1,500 is 600 too much: `c = 1,500n − 600` · paying 1,350 is 300 short: `c = 1,350n + 300`.' },
        { th: 'ตั้งให้เท่ากัน: `1,500n − 600 = 1,350n + 300` → `150n = 900` → `n = 6`', en: 'Set them equal: `1,500n − 600 = 1,350n + 300` → `150n = 900` → `n = 6`.' },
        { th: '`c = 1,500(6) − 600 = 8,400` บาท ตอบ B (ตรวจ: 1,350 × 6 + 300 = 8,400 ✓)', en: '`c = 1,500(6) − 600 = 8,400` baht. Answer B. (Check: 1,350 × 6 + 300 = 8,400 ✓)' },
        { th: 'ตัวลวง: 9,000 = 1,500 × 6 ลืมหักส่วนเกิน · 8,100 = 1,350 × 6 ลืมบวกส่วนที่ขาด · 6 คือจำนวนคน', en: 'Traps: 9,000 = 1,500 × 6 forgets to remove the surplus · 8,100 = 1,350 × 6 forgets the shortage · 6 is the number of cadets.' },
      ],
      calc: { got: () => { const n = (600 + 300) / (1500 - 1350); return 1500 * n - 600; }, want: 8400 },
    },
    {
      kind: 'example',
      q: {
        th: 'เที่ยวบินหนึ่งมีผู้โดยสาร 240 คน เป็นคนไทย 75% ที่จุดแวะพักมีคนไทยลงจากเครื่องจำนวนหนึ่ง (ไม่มีใครขึ้น) ทำให้คนไทยเหลือ 60% ของผู้โดยสารที่เหลือ มีคนไทยลงกี่คน',
        en: 'A flight carries 240 passengers, 75% of them Thai. At a stop some Thai passengers get off (nobody boards), and then 60% of the remaining passengers are Thai. How many Thai passengers got off?',
      },
      choices: ['36', '72', '90', '144', NONE],
      answer: 2,
      steps: [
        { th: 'คนไทยตอนแรก `0.75 × 240 = 180` คน ให้ลงไป x คน ทั้งคนไทยและผู้โดยสารทั้งหมดลดลง x', en: 'Thai passengers at first: `0.75 × 240 = 180`. If x get off, both the Thai count and the total drop by x.' },
        { th: '`(180 − x)/(240 − x) = 0.6` → `180 − x = 144 − 0.6x` → `36 = 0.4x` → `x = 90`', en: '`(180 − x)/(240 − x) = 0.6` → `180 − x = 144 − 0.6x` → `36 = 0.4x` → `x = 90`.' },
        { th: 'ตรวจ: เหลือคนไทย 90 จาก 150 คน = 60% ✓ ตอบ C', en: 'Check: 90 Thai out of 150 left = 60% ✓. Answer C.' },
        { th: 'ตัวลวง: 36 คือ "ลด 15% ของ 240" (ลืมว่าทั้งหมดลดด้วย) · 72 คือคิด 60% ของคนไทยแทนของทั้งหมด (180 − x = 108) · 144 คือ 60% ของ 240', en: 'Traps: 36 is "remove 15% of 240" (forgetting the total shrinks too) · 72 takes 60% of the Thai group instead of the total (180 − x = 108) · 144 is 60% of 240.' },
      ],
      calc: { got: () => (0.75 * 240 - 0.6 * 240) / (1 - 0.6), want: 90 },
    },
    {
      kind: 'example',
      q: {
        th: 'นกกับพลอยมีแสตมป์รวม 90 ดวง นกให้พลอยหนึ่งในสามของแสตมป์ที่นกมี แล้วให้เพิ่มอีก 6 ดวง ตอนนี้พลอยมีเป็น 4 เท่าของนก ตอนแรกพลอยมีกี่ดวง',
        en: 'Nok and Ploy have 90 stamps altogether. Nok gives Ploy one third of her stamps and then 6 more. Now Ploy has 4 times as many as Nok. How many stamps did Ploy have at first?',
      },
      choices: ['36', '72', '18', '54', NONE],
      answer: 3,
      steps: [
        { th: 'คิดย้อนจากตอนจบ: นก x พลอย 4x รวมยังเป็น 90 (แค่ย้ายกัน) → `5x = 90` → นกเหลือ 18', en: 'Work backwards from the end: Nok x, Ploy 4x, and the total is still 90 (stamps only moved) → `5x = 90` → Nok ends with 18.' },
        { th: 'ย้อน "ให้เพิ่ม 6": ก่อนหน้านั้นนกมี `18 + 6 = 24`', en: 'Undo "gave 6 more": before that Nok had `18 + 6 = 24`.' },
        { th: 'ย้อน "ให้ไป 1/3": 24 คือ 2/3 ของตอนแรก → ตอนแรกนกมี `24 ÷ (2/3) = 36` พลอยจึงมี `90 − 36 = 54` ตอบ D', en: 'Undo "gave away 1/3": 24 is 2/3 of the start → Nok began with `24 ÷ (2/3) = 36`, so Ploy began with `90 − 36 = 54`. Answer D.' },
        { th: 'ตรวจ: นกให้ 12 เหลือ 24 พลอย 66 · ให้อีก 6 → นก 18 พลอย 72 = 4 × 18 ✓ (ตัวลวง 36 คือของนก, 72 คือของพลอยตอนจบ)', en: 'Check: Nok gives 12 → 24, Ploy 66 · gives 6 more → Nok 18, Ploy 72 = 4 × 18 ✓. (36 is Nok\'s start, 72 is Ploy\'s end: traps.)' },
      ],
      calc: { got: () => { const nokEnd = 90 / (1 + 4); const nokStart = (nokEnd + 6) / (2 / 3); return 90 - nokStart; }, want: 54, tol: 1e-9 },
    },

    {
      kind: 'check',
      q: { th: '"5 น้อยกว่าสองเท่าของจำนวนหนึ่ง เท่ากับ 17" เขียนเป็นสมการได้อย่างไร', en: '"5 less than twice a number is 17." Which equation is this?' },
      choices: ['5 − 2x = 17', '2x − 5 = 17', '2(x − 5) = 17', '2x + 5 = 17'],
      answer: 1,
      why: { th: '"5 less than (สิ่งหนึ่ง)" คือ (สิ่งนั้น) − 5 ลำดับกลับกับคำพูด สิ่งนั้นคือ "สองเท่าของจำนวน" = 2x จึงได้ `2x − 5 = 17`', en: '"5 less than (something)" is (something) − 5: the order reverses. The something is "twice a number" = 2x, so `2x − 5 = 17`.' },
    },
    {
      kind: 'check',
      q: { th: 'จำนวนหนึ่งเป็น 4 เท่าของอีกจำนวน และผลบวกเป็น 85 จำนวนที่มากกว่าคือเท่าใด', en: 'One number is 4 times another and their sum is 85. What is the larger number?' },
      choices: ['17', '21.25', '68', '340'],
      answer: 2,
      why: { th: 'ให้ตัวเล็ก = x ตัวใหญ่ = 4x: `5x = 85` → `x = 17` แต่ถามตัวใหญ่ → `4 × 17 = 68` (17 คือตอบผิดคำถาม)', en: 'Smaller x, larger 4x: `5x = 85` → `x = 17`. It asks for the larger → `4 × 17 = 68`. (17 answers the wrong question.)' },
      calc: { got: () => (4 * 85) / (1 + 4), want: 68 },
    },
    {
      kind: 'check',
      q: { th: 'ลูกเรือ 1/4 เป็นนักบิน 1/5 เป็นช่าง ที่เหลือ 33 คนเป็นพนักงานต้อนรับ ลูกเรือทั้งหมดกี่คน', en: 'One quarter of a crew are pilots, one fifth are engineers, and the remaining 33 are cabin attendants. How many are in the crew?' },
      choices: ['60', '44', '15', '132'],
      answer: 0,
      why: { th: 'ส่วนที่เหลือ `1 − 1/4 − 1/5 = 11/20` ของทั้งหมด = 33 → ทั้งหมด `33 × 20/11 = 60` (ตรวจ: 15 + 12 + 33 = 60 ✓) · 44 คือ 33 ÷ (3/4) หักแค่ส่วนของนักบิน · 15 คือจำนวนนักบิน (ตอบผิดคำถาม) · 132 คือ 33 × 4 คิดว่า 33 คนเป็นหนึ่งในสี่', en: 'The rest is `1 − 1/4 − 1/5 = 11/20` of the crew = 33 → total `33 × 20/11 = 60`. (Check: 15 + 12 + 33 = 60 ✓) · 44 is 33 ÷ (3/4), taking away only the pilots\' share · 15 is the number of pilots (the wrong question) · 132 is 33 × 4, treating the 33 as one quarter.' },
      calc: { got: () => 33 / (1 - 1 / 4 - 1 / 5), want: 60, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'โดรน A บิน 12 m/s ใน 50 วินาทีแรกแล้วลดเหลือ 8 m/s โดรน B บิน 10 m/s ตลอด ออกพร้อมกัน ที่เวลา t (t > 50 s) ใดทั้งสองบินได้ระยะทางเท่ากัน',
        en: 'Drone A flies at 12 m/s for the first 50 s, then at 8 m/s. Drone B flies at 10 m/s throughout. They start together. At what time t (t > 50 s) have they covered the same distance?',
      },
      choices: ['50 s', '75 s', '150 s', '100 s'],
      answer: 3,
      why: { th: 'A: `12(50) + 8(t − 50)` · B: `10t` ตั้งเท่ากัน: `600 + 8t − 400 = 10t` → `200 = 2t` → `t = 100 s`', en: 'A: `12(50) + 8(t − 50)` · B: `10t`. Equal: `600 + 8t − 400 = 10t` → `200 = 2t` → `t = 100 s`.' },
      calc: { got: () => (12 * 50 - 8 * 50) / (10 - 8), want: 100 },
    },
    {
      kind: 'check',
      q: { th: 'ปากกาขายกล่องละ 6 ด้ามและ 15 ด้าม ซื้อกล่องเล็ก x กล่อง กล่องใหญ่ y กล่อง (x ≥ 1, y ≥ 1) รวม 90 ด้าม ข้อใดเป็นค่า x ที่เป็นไปได้', en: 'Pens come in boxes of 6 and boxes of 15. Someone buys x small and y large boxes (x ≥ 1, y ≥ 1), 90 pens in all. Which is a possible value of x?' },
      choices: ['4', '6', '8', '12', NONE],
      answer: 4,
      why: {
        th: '`6x + 15y = 90` ลองแทน: x = 4 → `15y = 66` ไม่ลงตัว · x = 6 → 54 ไม่ลงตัว · x = 8 → 42 ไม่ลงตัว · x = 12 → 18 ไม่ลงตัว จึงตอบ "ไม่มีข้อใดถูก" (ค่าที่ใช้ได้จริงคือ x = 5, y = 4 หรือ x = 10, y = 2)',
        en: '`6x + 15y = 90`. Try each: x = 4 → `15y = 66`, not whole · x = 6 → 54, no · x = 8 → 42, no · x = 12 → 18, no. So "None of the above". (The values that do work are x = 5, y = 4 and x = 10, y = 2.)',
      },
      calc: { got: () => [4, 6, 8, 12].filter((x) => (90 - 6 * x) % 15 === 0 && 90 - 6 * x > 0).length, want: 0 },
    },

    {
      kind: 'tip',
      body: {
        th: '**กับดักที่เจอบ่อย**\n- ตอบค่า x ทั้งที่โจทย์ถามอย่างอื่น (ตัวใหญ่ พื้นที่ จำนวนของอีกคน) ขีดเส้นใต้คำถามก่อนเริ่ม\n- "k less than …" ต้องกลับลำดับ: `3x − k` ไม่ใช่ `k − 3x`\n- โจทย์หยิบของออกแล้วถามร้อยละใหม่ ทั้งเศษและส่วนต้องลด\n- การโอน: คนให้เสีย คนรับได้ ผลรวมคงที่\n- ค่าใช้จ่ายรายเดือนกับรายปี ต้องคูณ 12 ทั้งก้อน\n\n**ทางลัด:** ข้อปรนัยที่ตัวเลือกเป็นตัวเลข ลอง **แทนตัวเลือกย้อนกลับ** (backsolving) เริ่มจากตัวกลาง โจทย์โอนของหลายขั้นให้ **คิดย้อนจากตอนจบ** มีเศษส่วนหลายตัวให้คูณด้วย ค.ร.น. ทันที',
        en: '**Common traps**\n- Reporting x when the question wants something else (the larger number, the area, the other person\'s count). Underline the question before you start.\n- "k less than …" reverses the order: `3x − k`, not `k − 3x`.\n- When items are removed and a new percent is asked, both the part and the total shrink.\n- Transfers: the giver loses, the receiver gains, the total stays fixed.\n- Monthly versus yearly costs: multiply the whole bracket by 12.\n\n**Fastest route:** with numeric choices, **backsolve**: plug the choices in, starting from the middle one. For multi-step transfers, **work backwards from the end**. With several fractions, multiply by the common denominator straight away.',
      },
    },
    { kind: 'see', to: L('work-rate'), label: { th: 'งานและเวลา: บวกอัตรา ไม่บวกเวลา', en: 'Work rate: add rates, not times' } },
    { kind: 'see', to: L('age-word'), label: { th: 'โจทย์อายุ: บวกปีให้ทุกคน', en: 'Age problems: add the years to everyone' } },
    { kind: 'see', to: L('systems'), label: { th: 'ระบบสมการสองตัวแปร', en: 'Systems of two equations' } },
    { kind: 'see', to: L('percent-interest'), label: { th: 'ร้อยละ', en: 'Percent' } },
    { kind: 'see', to: L('inequalities'), label: { th: 'โจทย์ปัญหาอสมการ (at least, at most)', en: 'Inequality word problems (at least, at most)' } },
  ],
  quiz: [
    {
      id: 'wp1',
      q: { th: 'ข้อใดแทน "กำลังสองของผลต่างของ a กับ b แล้วเพิ่มขึ้นอีกเท่ากับผลคูณของทั้งสอง"', en: 'Which expression is "the square of the difference of a and b, increased by their product"?' },
      choices: ['a² − b² + ab', '(a − b)² + ab', '(a − b)² · ab', 'a − b² + ab'],
      answer: 1,
      explain: { th: '"กำลังสองของผลต่าง" = `(a − b)²` (ไม่ใช่ a² − b² ซึ่งคือผลต่างของกำลังสอง) · "increased by" = บวก · "ผลคูณ" = ab', en: '"The square of the difference" = `(a − b)²` (not a² − b², the difference of squares) · "increased by" = add · "their product" = ab.' },
      lesson: L('word-problems'),
    },
    {
      id: 'wp2',
      q: { th: 'ถ้าลบ 7 ออกจาก 4 เท่าของจำนวนหนึ่ง ได้ 29 ครึ่งหนึ่งของจำนวนนั้นบวก 3 เท่ากับเท่าใด', en: 'If 7 is subtracted from 4 times a number, the result is 29. What is half the number plus 3?' },
      choices: ['7.5', '9', '12', '4.5'],
      answer: 0,
      explain: { th: '`4x − 7 = 29` → `x = 9` แล้ว `9/2 + 3 = 7.5` (9 คือตอบ x เลย, 4.5 ลืมบวก 3)', en: '`4x − 7 = 29` → `x = 9`, then `9/2 + 3 = 7.5`. (9 is x itself; 4.5 forgets the +3.)' },
      lesson: L('word-problems'),
      calc: { got: () => (29 + 7) / 4 / 2 + 3, want: 7.5 },
    },
    {
      id: 'wp3',
      q: { th: 'หูฟังราคาน้อยกว่า 3 เท่าของราคาหมวกอยู่ k บาท ถ้าหมวกราคา 450 บาท และหูฟังราคา 1,150 บาท k เท่ากับเท่าใด', en: 'A headset costs k baht less than three times the price of a cap. If the cap costs 450 baht and the headset 1,150 baht, what is k?' },
      choices: ['2,500', '−200', '200', '700'],
      answer: 2,
      explain: { th: '`หูฟัง = 3(หมวก) − k` → `1,150 = 1,350 − k` → `k = 200` (2,500 คือบวกแทนลบ, −200 คือลบกลับข้าง, 700 คือ 1,150 − 450)', en: '`headset = 3({cap}) − k` → `1,150 = 1,350 − k` → `k = 200`. (2,500 adds instead; −200 subtracts the wrong way round; 700 is 1,150 − 450.)' },
      lesson: L('word-problems'),
      calc: { got: () => 3 * 450 - 1150, want: 200 },
    },
    {
      id: 'wp4',
      q: { th: 'ผลบวกของจำนวนคู่เรียงกันสามจำนวนคือ 162 จำนวนที่มากที่สุดคือเท่าใด', en: 'The sum of three consecutive even integers is 162. What is the largest?' },
      choices: ['52', '54', '58', '56'],
      answer: 3,
      explain: { th: '`x + (x + 2) + (x + 4) = 162` → `3x + 6 = 162` → `x = 52` ตัวใหญ่สุด `52 + 4 = 56` (54 คือตัวกลาง, 52 ตัวเล็กสุด)', en: '`x + (x + 2) + (x + 4) = 162` → `3x + 6 = 162` → `x = 52`; the largest is `52 + 4 = 56`. (54 is the middle, 52 the smallest.)' },
      lesson: L('word-problems'),
      calc: { got: () => (162 - 6) / 3 + 4, want: 56 },
    },
    {
      id: 'wp5',
      q: { th: 'ถ้า 40% ของ 270 เท่ากับ 72% ของ n แล้ว n เท่ากับเท่าใด', en: 'If 40% of 270 is equal to 72% of n, what is n?' },
      choices: ['150', '194.4', '108', '160'],
      answer: 0,
      explain: { th: '`0.40 × 270 = 108 = 0.72n` → `n = 108/0.72 = 150` (194.4 คือ 72% ของ 270 ซึ่งจับคู่ร้อยละกับตัวเลขผิด, 108 คือหยุดกลางทาง)', en: '`0.40 × 270 = 108 = 0.72n` → `n = 108/0.72 = 150`. (194.4 is 72% of 270, pairing the percents with the wrong numbers; 108 stops half-way.)' },
      lesson: L('word-problems'),
      calc: { got: () => (0.4 * 270) / 0.72, want: 150 },
    },
    {
      id: 'wp6',
      q: { th: 'ทีมหนึ่งชนะ 6 นัดจาก 20 นัดแรก จากนั้นชนะทุกนัดใน N นัดถัดมา จบฤดูกาลด้วยการชนะพอดี 60% ของทุกนัด N เท่ากับเท่าใด', en: 'A team won 6 of its first 20 games, then won all of its next N games, finishing with exactly 60% of all games won. What is N?' },
      choices: ['6', '10', '14', '12', '15'],
      answer: 4,
      explain: { th: 'ทั้งนัดที่ชนะและนัดทั้งหมดเพิ่ม N: `(6 + N)/(20 + N) = 0.6` → `6 + N = 12 + 0.6N` → `0.4N = 6` → `N = 15` (ตรวจ 21/35 = 60% ✓)', en: 'Wins and games both grow by N: `(6 + N)/(20 + N) = 0.6` → `6 + N = 12 + 0.6N` → `0.4N = 6` → `N = 15`. (Check: 21/35 = 60% ✓)' },
      lesson: L('word-problems'),
      calc: { got: () => (0.6 * 20 - 6) / (1 - 0.6), want: 15 },
    },
    {
      id: 'wp7',
      q: { th: 'โรงซ่อมสองแห่งเริ่มต้นมีชุดเครื่องมือเท่ากัน หลังจากโรง A ส่งให้โรง B 12 ชุด โรง B มีเป็น 3 เท่าของโรง A ตอนแรกแต่ละโรงมีกี่ชุด', en: 'Two hangars start with the same number of tool kits. After hangar A sends 12 kits to hangar B, B has 3 times as many as A. How many kits did each start with?' },
      choices: ['12', '24', '36', '18'],
      answer: 1,
      explain: { th: '`x + 12 = 3(x − 12)` → `x + 12 = 3x − 36` → `2x = 48` → `x = 24` (ตรวจ: A เหลือ 12 B มี 36 = 3 × 12 ✓ ตัวลวง 36 คือของ B ตอนจบ)', en: '`x + 12 = 3(x − 12)` → `x + 12 = 3x − 36` → `2x = 48` → `x = 24`. (Check: A 12, B 36 = 3 × 12 ✓; 36 is B at the end, a trap.)' },
      lesson: L('word-problems'),
      calc: { got: () => (12 + 3 * 12) / (3 - 1), want: 24 },
    },
    {
      id: 'wp8',
      q: { th: 'ผู้โดยสาร 1/5 นั่งชั้นธุรกิจ 1/8 นั่งพรีเมียมอีโคโนมี ที่เหลือ 216 คนนั่งชั้นประหยัด มีผู้โดยสารทั้งหมดกี่คน', en: 'One fifth of the passengers fly business class, one eighth premium economy, and the remaining 216 economy. How many passengers are there?' },
      choices: ['288', '400', '320', '270'],
      answer: 2,
      explain: { th: 'ส่วนที่เหลือ `1 − 1/5 − 1/8 = 27/40` → `27/40 × x = 216` → `x = 320` (ตรวจ 64 + 40 + 216 = 320 ✓)', en: 'The rest is `1 − 1/5 − 1/8 = 27/40` → `27/40 × x = 216` → `x = 320`. (Check: 64 + 40 + 216 = 320 ✓)' },
      lesson: L('word-problems'),
      calc: { got: () => 216 / (1 - 1 / 5 - 1 / 8), want: 320, tol: 1e-9 },
    },
    {
      id: 'wp9',
      q: { th: 'แอนมีสติกเกอร์ 30 แผ่น เบนมี 70 แผ่น ทุกครั้งที่แลก เบนให้แอน 3 แผ่น และแอนให้เบน 1 แผ่น แลกกี่ครั้งทั้งสองจะมีเท่ากัน', en: 'Ann has 30 stickers and Ben has 70. In each trade Ben gives Ann 3 stickers and Ann gives Ben 1. After how many trades will they have the same number?' },
      choices: ['20', '5', '10', '40'],
      answer: 2,
      explain: { th: 'แต่ละครั้งแอนได้สุทธิ +2 เบน −2: `30 + 2t = 70 − 2t` → `4t = 40` → `t = 10` (20 คิดว่าเปลี่ยนฝ่ายเดียว 30 + 2t = 70 · 5 นับของที่ย้ายรวม 3 + 1 = 4 เป็นผลสุทธิ: 30 + 4t = 70 − 4t · 40 คือแค่ผลต่างเริ่มต้น)', en: 'Each trade Ann nets +2 and Ben −2: `30 + 2t = 70 − 2t` → `4t = 40` → `t = 10`. (20 lets only one side change, 30 + 2t = 70 · 5 takes the 3 + 1 = 4 stickers moved as the net change, 30 + 4t = 70 − 4t · 40 is just the starting gap.)' },
      lesson: L('word-problems'),
      calc: { got: () => (70 - 30) / ((3 - 1) * 2), want: 10 },
    },
    {
      id: 'wp10',
      q: {
        th: 'ร้านกาแฟขายแก้วเล็ก กลาง ใหญ่ ราคา 40, 60, 80 บาท ขายแก้วเล็กได้ 2 เท่าของแก้วกลาง และแก้วกลางได้ 3 เท่าของแก้วใหญ่ รายได้รวม 10,000 บาท ขายแก้วกลางได้กี่แก้ว',
        en: 'A café sells small, medium and large coffees at 40, 60 and 80 baht. It sold twice as many small as medium and 3 times as many medium as large, for 10,000 baht in total. How many medium coffees were sold?',
      },
      choices: ['20', '120', '100', '40', NONE],
      answer: 4,
      explain: { th: 'ให้แก้วใหญ่ = L (ตัวที่เล็กที่สุดจะไม่มีเศษส่วน) แก้วกลาง 3L แก้วเล็ก 6L: `80L + 60(3L) + 40(6L) = 500L = 10,000` → `L = 20` แก้วกลาง `3 × 20 = 60` ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (20 คือแก้วใหญ่, 120 คือแก้วเล็ก, 40 คือ 2 × 20)', en: 'Let large = L (the smallest count, so no fractions); medium 3L, small 6L: `80L + 60(3L) + 40(6L) = 500L = 10,000` → `L = 20`; medium `3 × 20 = 60`, which is not listed, so "None of the above". (20 is large, 120 is small, 40 is 2 × 20.)' },
      lesson: L('word-problems'),
      calc: { got: () => 3 * (10000 / (80 + 60 * 3 + 40 * 6)), want: 60 },
    },
    {
      id: 'wp11',
      q: {
        th: 'ศูนย์ฝึกมีค่าใช้จ่ายคงที่เดือนละ 120,000 บาท และจ่ายครูฝึกคนละ 35,000 บาทต่อเดือน ถ้าจ้างครูฝึก n คนสำหรับหลักสูตร 6 เดือน ค่าใช้จ่ายรวม c คือข้อใด',
        en: 'A training centre has fixed costs of 120,000 baht a month and pays each instructor 35,000 baht a month. If it hires n instructors for a 6-month course, which gives the total cost c?',
      },
      choices: ['c = 120,000 + 35,000n', 'c = 6(120,000) + 35,000n', 'c = 120,000 + 6(35,000)n', 'c = 6(120,000 + 35,000n)'],
      answer: 3,
      explain: { th: 'ค่าใช้จ่ายต่อเดือน `120,000 + 35,000n` แล้วคูณ 6 เดือนทั้งก้อน (B และ C คูณ 6 แค่ส่วนเดียว, A คือแค่เดือนเดียว)', en: 'Monthly cost `120,000 + 35,000n`, times 6 months for the whole bracket. (B and C multiply only one part by 6; A is one month.)' },
      lesson: L('word-problems'),
    },
    {
      id: 'wp12',
      q: { th: 'จำนวนบวกจำนวนหนึ่งยกกำลังสองแล้วเท่ากับ 6.4% ของส่วนกลับของมัน จำนวนนั้นคือเท่าใด', en: 'The square of a positive number equals 6.4% of its reciprocal. What is the number?' },
      choices: ['0.4', '0.25', '0.8', '0.04'],
      answer: 0,
      explain: { th: '`x² = 0.064 × (1/x)` คูณ x ทั้งสองข้าง: `x³ = 0.064` → `x = ∛0.064 = 0.4` (ตรวจ: 0.16 = 0.064 ÷ 0.4 ✓)', en: '`x² = 0.064 × (1/x)`; multiply by x: `x³ = 0.064` → `x = ∛0.064 = 0.4`. (Check: 0.16 = 0.064 ÷ 0.4 ✓)' },
      lesson: L('word-problems'),
      calc: { got: () => Math.cbrt(0.064), want: 0.4, tol: 1e-9 },
    },
    {
      id: 'wp13',
      q: {
        th: 'แท็กซี่ A คิด 40 บาท บวกกิโลเมตรละ 8 บาท แท็กซี่ B คิด 70 บาทสำหรับ 2 km แรก แล้วกิโลเมตรละ 6 บาทหลังจากนั้น ระยะทาง d (d > 2 km) เท่าใดที่ค่าโดยสารเท่ากัน',
        en: 'Taxi A charges 40 baht plus 8 baht per km. Taxi B charges 70 baht for the first 2 km, then 6 baht for each km after that. For what distance d (d > 2 km) do they cost the same?',
      },
      choices: ['15 km', '9 km', '7 km', '12 km'],
      answer: 1,
      explain: { th: 'B คิดกิโลเมตรละ 6 เฉพาะส่วนที่เกิน 2 km: `40 + 8d = 70 + 6(d − 2)` → `40 + 8d = 58 + 6d` → `d = 9 km` (15 km คือลืมว่า 2 km แรกรวมใน 70 แล้ว, 7 km คือวัดแค่ส่วนหลัง 2 km)', en: 'B charges 6 per km only beyond 2 km: `40 + 8d = 70 + 6(d − 2)` → `40 + 8d = 58 + 6d` → `d = 9 km`. (15 km forgets the first 2 km are inside the 70; 7 km measures only the part after 2 km.)' },
      lesson: L('word-problems'),
      calc: { got: () => (70 - 6 * 2 - 40) / (8 - 6), want: 9 },
    },
    {
      id: 'wp14',
      q: {
        th: 'บนแนวทางขับ (taxiway) ตรง มีเครื่องหมายทาสีไว้ที่ระยะ 20 m, P m และ 180 m จากจุดเริ่ม ระยะจาก P ถึงเครื่องหมาย 180 m เป็น 4 เท่าของระยะจากเครื่องหมาย 20 m ถึง P จงหา P',
        en: 'Marks are painted along a straight taxiway at 20 m, P m and 180 m from its start. The distance from P to the 180 m mark is 4 times the distance from the 20 m mark to P. What is P?',
      },
      choices: ['32', '40', '148', '52'],
      answer: 3,
      explain: {
        th: 'ระยะคือผลต่าง: `180 − P = 4(P − 20)` → `180 − P = 4P − 80` → `260 = 5P` → `P = 52` (ตรวจ: 128 = 4 × 32 ✓) · 32 คือระยะ P − 20 ลืมบวกจุดเริ่ม 20 · 40 คือ 160/4 แบ่งผิดเป็น 4 ส่วน · 148 คือ 180 − 32 วัดจากปลายผิดด้าน',
        en: 'Distances are differences: `180 − P = 4(P − 20)` → `180 − P = 4P − 80` → `260 = 5P` → `P = 52`. (Check: 128 = 4 × 32 ✓.) 32 is the gap P − 20, forgetting to add the 20 · 40 is 160/4, splitting into 4 parts instead of 5 · 148 is 180 − 32, measured from the wrong end.',
      },
      lesson: L('word-problems'),
      calc: { got: () => (180 + 4 * 20) / (1 + 4), want: 52 },
    },
  ],
};

// ── Ch. 12 · Lines ─────────────────────────────────────────────────────────

const lines: Lesson = {
  id: 'lines',
  title: { th: 'เส้นตรง (Lines)', en: 'Lines' },
  summary: {
    th: 'ความชันและจุดตัดแกน รูปความชัน-จุดตัด y = mx + b และรูปจุด-ความชัน การหาจุดตัดของสองเส้น เส้นขนานและเส้นตั้งฉาก และสมการเส้นนอนกับเส้นตั้ง',
    en: 'Slope and intercepts, slope-intercept form y = mx + b and point-slope form, where two lines meet, parallel and perpendicular lines, and the equations of horizontal and vertical lines.',
  },
  minutes: 30,
  group: MATH.algebra,
  ref: PANDA(12),
  covers: [
    'P12:slope-and-y-intercept',
    'P12:slope-intercept-form-and-point-slope-form',
    'P12:finding-the-intersection-of-two-lines',
    'P12:parallel-and-perpendicular-lines',
    'P12:horizontal-and-vertical-lines',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Linear function', th: 'ฟังก์ชันเชิงเส้น (กราฟเป็นเส้นตรง)' },
        { en: 'Slope (m)', th: 'ความชัน', note: { th: 'rise / run = ระยะขึ้น / ระยะไปทางขวา', en: 'rise / run' } },
        { en: 'Rise / run', th: 'ระยะเปลี่ยนแนวตั้ง / แนวนอน' },
        { en: 'y-intercept (b)', th: 'จุดตัดแกน y (ค่า y เมื่อ x = 0)' },
        { en: 'x-intercept', th: 'จุดตัดแกน x (ค่า x เมื่อ y = 0)' },
        { en: 'Slope-intercept form', th: 'รูปความชัน-จุดตัดแกน y: `y = mx + b`' },
        { en: 'Point-slope form', th: 'รูปจุด-ความชัน: `y − y₁ = m(x − x₁)`' },
        { en: 'Standard form', th: 'รูปทั่วไป: `Ax + By = C`' },
        { en: 'Intersection point', th: 'จุดตัดของสองเส้น' },
        { en: 'Parallel', th: 'ขนาน (ความชันเท่ากัน)' },
        { en: 'Perpendicular', th: 'ตั้งฉาก (ความชันคูณกันได้ −1)' },
        { en: 'Negative reciprocal', th: 'ส่วนกลับที่เปลี่ยนเครื่องหมาย (2 ↔ −1/2)' },
        { en: 'Horizontal / vertical line', th: 'เส้นนอน (y = k) / เส้นตั้ง (x = h)' },
        { en: 'Undefined slope', th: 'ความชันไม่นิยาม (เส้นตั้ง)' },
        { en: 'Origin', th: 'จุดกำเนิด (0, 0)' },
      ],
    },

    { kind: 'heading', text: { th: '1. ความชันและจุดตัดแกน (Slope and y-intercept)', en: '1. Slope and y-intercept' } },
    {
      kind: 'text',
      body: {
        th: '**ความชัน (slope)** บอกว่าเส้นชันแค่ไหน คือ "x เพิ่ม 1 แล้ว y เปลี่ยนเท่าไร" จากสองจุดบนเส้น\n\n`m = rise/{run} = (y₂ − y₁)/(x₂ − x₁)`\n\n- m = 3: ไปขวา 1 ขึ้น 3 (หรือไปซ้าย 1 ลง 3)\n- m = −3/4: ไปขวา 4 ลง 3 (หรือไปซ้าย 4 ขึ้น 3)\n- **m > 0** เส้นขึ้นไปทางขวา · **m < 0** ลงไปทางขวา · **m = 0** เส้นนอน · เส้นตั้ง **ความชันไม่นิยาม** (run = 0 หารไม่ได้)\n- |m| ยิ่งมากยิ่งชัน\n- ต้องลบ **ตามลำดับเดียวกัน** ทั้งบนและล่าง (y₂ คู่กับ x₂) ถ้าสลับแค่ข้างเดียว เครื่องหมายจะผิด\n\n**ใช้ความชันหาจุดอื่นบนเส้น:** ความชัน 2/5 ผ่าน (−1, 3) → เดินขวา 5 ขึ้น 2 ได้ (4, 5) หรือซ้าย 5 ลง 2 ได้ (−6, 1) ใช้ตรวจตัวเลือกได้เร็วมาก\n\n**เส้นผ่านจุดกำเนิดและ (a, b):** ความชัน = b/a ถ้า a > b > 0 ความชันอยู่ระหว่าง 0 กับ 1\n\n**ค่าที่ไม่รู้ในพิกัด:** ตั้งสูตรความชันเท่ากับค่าที่ให้ แล้วแก้ เช่น ผ่าน (k, 3) และ (5, k + 1) ความชัน 2 → `((k + 1) − 3)/(5 − k) = 2` → `k − 2 = 10 − 2k` → `k = 4`\n\n**จุดตัดแกน (intercepts):** จุดตัดแกน x → แทน **y = 0** · จุดตัดแกน y → แทน **x = 0** เช่น `3x + 4y = 24`: x = 0 ได้ y = 6 และ y = 0 ได้ x = 8',
        en: '**Slope** measures steepness: "when x goes up by 1, how much does y change?" From two points on the line:\n\n`m = rise/{run} = (y₂ − y₁)/(x₂ − x₁)`\n\n- m = 3: right 1, up 3 (or left 1, down 3).\n- m = −3/4: right 4, down 3 (or left 4, up 3).\n- **m > 0** rises to the right · **m < 0** falls to the right · **m = 0** horizontal · a vertical line has an **undefined slope** (run = 0, no division).\n- The bigger |m|, the steeper.\n- Subtract **in the same order** top and bottom (y₂ goes with x₂). Swapping only one of them flips the sign.\n\n**Walking along the slope:** slope 2/5 through (−1, 3) → right 5, up 2 gives (4, 5); left 5, down 2 gives (−6, 1). A very fast way to test answer choices.\n\n**A line through the origin and (a, b)** has slope b/a; if a > b > 0 the slope is between 0 and 1.\n\n**An unknown coordinate:** set the slope formula equal to the given slope and solve. Through (k, 3) and (5, k + 1) with slope 2: `((k + 1) − 3)/(5 − k) = 2` → `k − 2 = 10 − 2k` → `k = 4`.\n\n**Intercepts:** x-intercept → put **y = 0** · y-intercept → put **x = 0**. For `3x + 4y = 24`: x = 0 gives y = 6, and y = 0 gives x = 8.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความชันจากสองจุด', en: 'Slope from two points' },
      expr: 'm = rise / {run} = (y₂ − y₁) / (x₂ − x₁)',
      vars: [
        { sym: '(x₁, y₁), (x₂, y₂)', meaning: { th: 'สองจุดใดก็ได้บนเส้น', en: 'any two points on the line' } },
        { sym: 'm', meaning: { th: 'y เปลี่ยนเท่าไรเมื่อ x เพิ่ม 1', en: 'change in y for each +1 in x' } },
      ],
    },
    { kind: 'formula', label: { th: 'จุดตัดแกน', en: 'Intercepts' }, expr: 'x-intercept: {put} y = 0      y-intercept: {put} x = 0' },
    {
      kind: 'figure',
      id: 'ma2-slope',
      params: { x1: -2, y1: -1, x2: 4, y2: 3 },
      caption: {
        th: 'ลากจุด P₁ กับ P₂ ด้วยแถบเลื่อน เส้นประสีส้มคือ run สีเขียวคือ rise ความชันคืออัตราส่วนของสองเส้นนี้ ลองให้ x₁ = x₂ เพื่อดูเส้นตั้งที่ความชันไม่นิยาม และให้ y₁ = y₂ เพื่อดูเส้นนอนที่ความชันเป็น 0',
        en: 'Move P₁ and P₂ with the sliders. The orange dashes are the run, the green dashes the rise; the slope is their ratio. Set x₁ = x₂ to get a vertical line (undefined slope) and y₁ = y₂ for a horizontal one (slope 0).',
      },
    },

    { kind: 'heading', text: { th: '2. รูปความชัน-จุดตัด และรูปจุด-ความชัน (Slope-intercept form and point-slope form)', en: '2. Slope-intercept form and point-slope form' } },
    {
      kind: 'text',
      body: {
        th: '**รูปความชัน-จุดตัดแกน y (slope-intercept form):** `y = mx + b` อ่านความชัน m และจุดตัดแกน y = b ได้ทันที เช่น `y = 4x − 1` มีความชัน 4 ตัดแกน y ที่ −1\n\n**รูปจุด-ความชัน (point-slope form):** ถ้ารู้ความชัน m และจุดหนึ่ง (x₁, y₁) เขียน `y − y₁ = m(x − x₁)` ได้เลย เช่น ความชัน −2 ผ่าน (3, 1): `y − 1 = −2(x − 3)` กระจายแล้วได้ `y = −2x + 7`\n\nขั้นตอนมาตรฐานเมื่อให้ **สองจุด**: หาความชัน → ใช้รูปจุด-ความชันกับจุดใดจุดหนึ่ง (ได้ผลเท่ากัน) → จัดเป็น y = mx + b เพื่ออ่าน b เช่น (−1, 2) กับ (3, 14): m = 12/4 = 3 → `y − 14 = 3(x − 3)` → `y = 3x + 5` จุดตัดแกน y คือ 5\n\n**อ่านสมการจากกราฟ:** b คือจุดที่เส้นตัดแกน y ส่วน m นับจากช่องตารางที่ชัดเจน (ลง 2 ต่อไปขวา 3 → m = −2/3)\n\n**รูปทั่วไป (standard form)** `Ax + By = C` จัดเป็น `y = −(A/B)x + C/B` ดังนั้นความชัน = −A/B เช่น `4x + 2y = 7` → `y = −2x + 3.5` ความชัน −2\n\n**อ่านเครื่องหมายจากกราฟ:** เส้นที่ขึ้นไปทางขวาและตัดแกน y ใต้จุดกำเนิด → m > 0, b < 0 ดังนั้น mb < 0',
        en: '**Slope-intercept form:** `y = mx + b` shows the slope m and the y-intercept b at a glance. `y = 4x − 1` has slope 4 and crosses the y-axis at −1.\n\n**Point-slope form:** with a slope m and one point (x₁, y₁), write `y − y₁ = m(x − x₁)` straight away. Slope −2 through (3, 1): `y − 1 = −2(x − 3)`, which expands to `y = −2x + 7`.\n\nThe standard routine when you are given **two points**: find the slope → point-slope form with either point (same result) → rearrange to y = mx + b to read b. For (−1, 2) and (3, 14): m = 12/4 = 3 → `y − 14 = 3(x − 3)` → `y = 3x + 5`, so the y-intercept is 5.\n\n**Reading an equation off a graph:** b is where the line crosses the y-axis; count m from a clean grid step (down 2 for every 3 right → m = −2/3).\n\n**Standard form** `Ax + By = C` rearranges to `y = −(A/B)x + C/B`, so the slope is −A/B. `4x + 2y = 7` → `y = −2x + 3.5`, slope −2.\n\n**Signs from a graph:** a line rising to the right that crosses the y-axis below the origin has m > 0 and b < 0, so mb < 0.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'รูปความชัน-จุดตัดแกน y', en: 'Slope-intercept form' },
      expr: 'y = mx + b',
      vars: [
        { sym: 'm', meaning: { th: 'ความชัน', en: 'slope' } },
        { sym: 'b', meaning: { th: 'จุดตัดแกน y (ค่า y เมื่อ x = 0)', en: 'y-intercept (y when x = 0)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'รูปจุด-ความชัน', en: 'Point-slope form' },
      expr: 'y − y₁ = m(x − x₁)',
      vars: [{ sym: '(x₁, y₁)', meaning: { th: 'จุดที่รู้บนเส้น', en: 'a known point on the line' } }],
    },
    { kind: 'formula', label: { th: 'รูปทั่วไป', en: 'Standard form' }, expr: 'Ax + By = C  ⇒  m = −A/B,  y-intercept = C/B,  x-intercept = C/A' },

    { kind: 'heading', text: { th: '3. การหาจุดตัดของสองเส้น (Finding the intersection of two lines)', en: '3. Finding the intersection of two lines' } },
    {
      kind: 'text',
      body: {
        th: 'จุดตัดคือจุดที่อยู่บน **ทั้งสองเส้น** พร้อมกัน จัดทั้งสองสมการเป็น `y = mx + b` แล้ว **ตั้งให้เท่ากัน** (คือการแทนค่าในระบบสมการ)\n\n`3x − 2 = −x + 6` → `4x = 8` → `x = 2` แล้วแทนกลับในสมการใดก็ได้ `y = 3(2) − 2 = 4` จุดตัดคือ (2, 4)\n\nโจทย์กลับด้าน: ถ้ารู้ว่าเส้น `y = ax + b` กับ `y = 3bx` ตัดกันที่ (1, 6) แปลว่าจุดนี้อยู่บนทั้งสองเส้น แทนลงเส้นที่สองก่อน `6 = 3b` → `b = 2` แล้วแทนลงเส้นแรก `6 = a + 2` → `a = 4`\n\nถ้าความชันเท่ากัน เส้นขนาน (ไม่ตัดกันเลย) หรือทับกัน (ตัดกันทุกจุด) ดูบทระบบสมการ',
        en: 'The intersection is the point on **both lines** at once. Put both equations in `y = mx + b` form and **set them equal** (substitution in a system).\n\n`3x − 2 = −x + 6` → `4x = 8` → `x = 2`; back into either equation: `y = 3(2) − 2 = 4`. They meet at (2, 4).\n\nThe reverse question: if `y = ax + b` and `y = 3bx` meet at (1, 6), that point lies on both lines. Use the second first: `6 = 3b` → `b = 2`; then the first: `6 = a + 2` → `a = 4`.\n\nEqual slopes mean the lines are parallel (never meet) or the same line (meet everywhere); see the systems lesson.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ตั้งสองสมการให้เท่ากัน', en: 'Set the two equations equal' },
      expr: 'm₁x + b₁ = m₂x + b₂  ⇒  x = (b₂ − b₁)/(m₁ − m₂),  then y = m₁x + b₁',
    },
    {
      kind: 'figure',
      id: 'ma1-systems',
      params: { m1: 3, b1: -2, m2: -1, b2: 6 },
      caption: {
        th: 'จุดตัดของสองเส้นคือคำตอบที่ทำให้ทั้งสองสมการจริงพร้อมกัน ปรับความชันให้เท่ากันเพื่อดูว่าเส้นขนานไม่มีจุดตัด',
        en: 'Where two lines meet is the point that makes both equations true. Make the slopes equal and the parallel lines never meet.',
      },
    },

    { kind: 'heading', text: { th: '4. เส้นขนานและเส้นตั้งฉาก (Parallel and perpendicular lines)', en: '4. Parallel and perpendicular lines' } },
    {
      kind: 'text',
      body: {
        th: '- **ขนาน (parallel):** ความชัน **เท่ากัน** (จุดตัดแกน y ต่างกัน ไม่อย่างนั้นเป็นเส้นเดียวกัน)\n- **ตั้งฉาก (perpendicular):** ความชัน **คูณกันได้ −1** หรือพูดอีกแบบคือเป็น **ส่วนกลับที่เปลี่ยนเครื่องหมาย (negative reciprocal)** เช่น 2 กับ −1/2, −3/4 กับ 4/3\n\nทำไมต้องคูณกันได้ −1? หมุนเวกเตอร์ "ขวา 1 ขึ้น m" ไป 90° จะได้ "ขวา m ลง 1" ซึ่งมีความชัน −1/m\n\n**สูตรสำเร็จ:** หาความชันของเส้นที่ต้องการก่อน (เท่าเดิม หรือกลับเศษส่วนแล้วเปลี่ยนเครื่องหมาย) แล้วแทนจุดที่ให้ในรูปจุด-ความชัน เช่น เส้น m ความชัน 3/4 เส้น n ตั้งฉากกับ m และผ่าน (6, 1) → ความชัน −4/3 → `y − 1 = −(4/3)(x − 6)` → `y = −(4/3)x + 9`\n\nโจทย์ตัวแปรล้วน: ถ้าความชัน s อยู่ระหว่าง −1 กับ 0 ความชันของเส้นตั้งฉากคือ `−1/s` ซึ่ง **มากกว่า 1** (ลองแทน s = −1/3 ได้ 3) ลองแทนตัวเลขง่าย ๆ แบบนี้ทุกครั้งที่เจอตัวแปรล้วน',
        en: '- **Parallel:** **equal slopes** (different y-intercepts, otherwise it is the same line).\n- **Perpendicular:** slopes **multiply to −1**; in other words each is the **negative reciprocal** of the other: 2 and −1/2, −3/4 and 4/3.\n\nWhy −1? Turn the step "right 1, up m" through 90° and you get "right m, down 1", a slope of −1/m.\n\n**The routine:** find the slope you need first (the same, or flipped and sign-changed), then put the given point into point-slope form. Line m has slope 3/4; line n is perpendicular to m through (6, 1) → slope −4/3 → `y − 1 = −(4/3)(x − 6)` → `y = −(4/3)x + 9`.\n\nAll-letters version: if a slope s is between −1 and 0, the perpendicular slope `−1/s` is **greater than 1** (try s = −1/3: you get 3). Plug in an easy number like this whenever the question is all letters.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ขนาน และ ตั้งฉาก', en: 'Parallel and perpendicular' },
      expr: 'parallel: m₁ = m₂\nperpendicular: m₁ · m₂ = −1  ⇔  m₂ = −1/m₁',
    },
    {
      kind: 'figure',
      id: 'ma2-perp',
      params: { m: 2, b: -1, x0: -3, y0: 3 },
      caption: {
        th: 'เส้นสีน้ำเงินคือเส้นที่ให้ สีเขียวขนานผ่านจุด P สีส้มตั้งฉากผ่าน P (มีเครื่องหมายมุมฉาก) ดูค่า m · m⊥ = −1 เสมอ แล้วลองให้ m = 0 จะเห็นว่าเส้นตั้งฉากกับเส้นนอนคือเส้นตั้ง',
        en: 'Blue is the given line, green the parallel through P, orange the perpendicular through P (with its right-angle mark). m · m⊥ stays −1. Set m = 0 and the perpendicular to a horizontal line becomes vertical.',
      },
    },

    { kind: 'heading', text: { th: '5. เส้นนอนและเส้นตั้ง (Horizontal and vertical lines)', en: '5. Horizontal and vertical lines' } },
    {
      kind: 'text',
      body: {
        th: '- **เส้นตั้ง (vertical)** ทุกจุดมี x เท่ากัน สมการคือ `x = h` ความชัน **ไม่นิยาม** เช่น เส้นตั้งที่ตัดแกน x ที่ −2 คือ `x = −2`\n- **เส้นนอน (horizontal)** ทุกจุดมี y เท่ากัน สมการคือ `y = k` ความชัน **0** เช่น เส้นนอนผ่าน (0, −4) คือ `y = −4`\n\n**จุดที่สับสนบ่อยมาก:** "ขนานกับแกน y" คือ **เส้นตั้ง** (แกน y เองเป็นเส้นตั้ง) → `x = …` · "ขนานกับแกน x" คือ **เส้นนอน** → `y = …` เส้นที่ขนานกับแกน y และอยู่ทางขวาของแกน y 5 หน่วย คือ `x = 5` **ไม่ใช่** `y = 5` (y = 5 เป็นเส้นนอน ขนานกับแกน x)\n\nเส้นตั้งกับเส้นนอนตั้งฉากกันเสมอ (เป็นกรณีพิเศษที่สูตร m₁m₂ = −1 ใช้ไม่ได้ เพราะเส้นตั้งไม่มีความชัน)\n\n**ฟังก์ชันเชิงเส้นที่ "แบน":** ถ้าฟังก์ชันเชิงเส้น f มี `f(−1) ≤ f(2)` (ไม่ลด) และ `f(5) ≥ f(8)` (ไม่เพิ่ม) พร้อมกัน ความชันต้องเป็น 0 f เป็นเส้นนอน ค่าทุกจุดเท่ากัน ถ้า f(0) = 7 แล้ว f(12) = 7 ด้วย',
        en: '- A **vertical line** has the same x everywhere: `x = h`, slope **undefined**. The vertical line crossing the x-axis at −2 is `x = −2`.\n- A **horizontal line** has the same y everywhere: `y = k`, slope **0**. The horizontal line through (0, −4) is `y = −4`.\n\n**A very common mix-up:** "parallel to the y-axis" means **vertical** (the y-axis itself is vertical) → `x = …` · "parallel to the x-axis" means **horizontal** → `y = …`. The line parallel to the y-axis and 5 units to its right is `x = 5`, **not** `y = 5` (y = 5 is horizontal, parallel to the x-axis).\n\nVertical and horizontal lines are always perpendicular (a special case where m₁m₂ = −1 does not apply, since a vertical line has no slope).\n\n**A "flat" linear function:** if a linear f has `f(−1) ≤ f(2)` (not decreasing) and `f(5) ≥ f(8)` (not increasing) at the same time, its slope must be 0: f is horizontal and every value is the same. If f(0) = 7, then f(12) = 7 too.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เส้นนอนและเส้นตั้ง', en: 'Horizontal and vertical lines' },
      expr: 'horizontal: y = k   (m = 0)\nvertical: x = h   (m undefined)',
      vars: [
        { sym: 'k', meaning: { th: 'ค่า y ที่ทุกจุดมีเท่ากัน', en: 'the y-value shared by every point' } },
        { sym: 'h', meaning: { th: 'ค่า x ที่ทุกจุดมีเท่ากัน', en: 'the x-value shared by every point' } },
      ],
    },

    {
      kind: 'example',
      q: { th: 'เส้นตรงผ่าน (k, 2) และ (4, k + 5) มีความชัน −3 k เท่ากับเท่าใด', en: 'A line passes through (k, 2) and (4, k + 5) and has slope −3. What is k?' },
      choices: ['2.25', '7.5', '−7.5', '3', NONE],
      answer: 1,
      steps: [
        { th: '`m = ((k + 5) − 2)/(4 − k) = (k + 3)/(4 − k) = −3`', en: '`m = ((k + 5) − 2)/(4 − k) = (k + 3)/(4 − k) = −3`.' },
        { th: 'คูณไขว้: `k + 3 = −3(4 − k) = −12 + 3k` → `15 = 2k` → `k = 7.5` ตอบ B', en: 'Cross-multiply: `k + 3 = −3(4 − k) = −12 + 3k` → `15 = 2k` → `k = 7.5`. Answer B.' },
        { th: 'ตรวจ: (7.5, 2) กับ (4, 12.5) → `10.5/(−3.5) = −3` ✓', en: 'Check: (7.5, 2) and (4, 12.5) → `10.5/(−3.5) = −3` ✓.' },
        { th: 'ตัวลวง 2.25 มาจากลบผิดลำดับข้างล่าง (k − 4 แทน 4 − k): `k + 3 = −3(k − 4)` → `k = 2.25`', en: 'The trap 2.25 subtracts the x\'s in the wrong order (k − 4 instead of 4 − k): `k + 3 = −3(k − 4)` → `k = 2.25`.' },
      ],
      calc: { got: () => (3 + 3 * 4) / (3 - 1), want: 7.5 },
    },
    {
      kind: 'example',
      q: { th: 'เส้นตรง l ผ่าน (−4, 1) และ (2, 10) จุดตัดแกน y ของเส้น l คือเท่าใด', en: 'Line l passes through (−4, 1) and (2, 10). What is its y-intercept?' },
      choices: ['1.5', '−14/3', '7', '−5', NONE],
      answer: 2,
      steps: [
        { th: 'ความชัน `m = (10 − 1)/(2 − (−4)) = 9/6 = 1.5`', en: 'Slope `m = (10 − 1)/(2 − (−4)) = 9/6 = 1.5`.' },
        { th: 'รูปจุด-ความชันกับ (2, 10): `y − 10 = 1.5(x − 2)` → `y = 1.5x + 7`', en: 'Point-slope with (2, 10): `y − 10 = 1.5(x − 2)` → `y = 1.5x + 7`.' },
        { th: 'จุดตัดแกน y = 7 ตอบ C (ตรวจด้วยอีกจุด: 1.5(−4) + 7 = 1 ✓)', en: 'The y-intercept is 7. Answer C. (Check with the other point: 1.5(−4) + 7 = 1 ✓)' },
        { th: 'ตัวลวง: 1.5 คือความชัน · −14/3 คือจุดตัดแกน x (0 = 1.5x + 7) · −5 คือ `1 − 1.5 × 4` ซึ่งลืมว่า x₁ = −4 ติดลบ', en: 'Traps: 1.5 is the slope · −14/3 is the x-intercept (0 = 1.5x + 7) · −5 is `1 − 1.5 × 4`, losing the minus in x₁ = −4.' },
      ],
      calc: { got: () => 10 - ((10 - 1) / (2 - -4)) * 2, want: 7 },
    },
    {
      kind: 'example',
      q: { th: 'เส้น `3x + ky = 24` (k เป็นค่าคงที่) มีจุดตัดแกน x เป็น 4 เท่าของจุดตัดแกน y k เท่ากับเท่าใด', en: 'The line `3x + ky = 24`, where k is a constant, has an x-intercept 4 times its y-intercept. What is k?' },
      choices: ['0.75', '2', '6', '12', NONE],
      answer: 3,
      steps: [
        { th: 'จุดตัดแกน x: แทน y = 0 → `3x = 24` → x = 8', en: 'x-intercept: put y = 0 → `3x = 24` → x = 8.' },
        { th: 'จุดตัดแกน x เป็น 4 เท่าของจุดตัดแกน y → จุดตัดแกน y = 8/4 = 2', en: 'The x-intercept is 4 times the y-intercept → y-intercept = 8/4 = 2.' },
        { th: 'แทน (0, 2): `k · 2 = 24` → `k = 12` ตอบ D', en: 'Plug in (0, 2): `k · 2 = 24` → `k = 12`. Answer D.' },
        { th: 'ตัวลวง: 2 คือจุดตัดแกน y ไม่ใช่ k · 0.75 มาจากกลับความสัมพันธ์ (ให้จุดตัดแกน y = 4 × 8 = 32) · 6 ต้องใช้ "สองเท่า" แทน "สี่เท่า"', en: 'Traps: 2 is the y-intercept, not k · 0.75 reverses the relation (y-intercept = 4 × 8 = 32) · 6 would need "twice" instead of "4 times".' },
      ],
      calc: { got: () => 24 / (24 / 3 / 4), want: 12 },
    },
    {
      kind: 'example',
      q: { th: 'เส้น n ตั้งฉากกับเส้น `2x − 5y = 10` และผ่านจุด (4, −3) สมการของเส้น n คือข้อใด', en: 'Line n is perpendicular to the line `2x − 5y = 10` and passes through (4, −3). Which is an equation of line n?' },
      choices: ['y = (5/2)x − 13', 'y = −(2/5)x − 7/5', 'y = −(5/2)x + 13', 'y = −(5/2)x + 7', NONE],
      answer: 3,
      steps: [
        { th: 'จัดเส้นที่ให้เป็น y = mx + b: `−5y = −2x + 10` → `y = (2/5)x − 2` ความชัน 2/5', en: 'Put the given line in y = mx + b form: `−5y = −2x + 10` → `y = (2/5)x − 2`, slope 2/5.' },
        { th: 'ตั้งฉาก → กลับเศษส่วนและเปลี่ยนเครื่องหมาย: ความชัน −5/2', en: 'Perpendicular → flip and change sign: slope −5/2.' },
        { th: 'รูปจุด-ความชัน: `y − (−3) = −(5/2)(x − 4)` → `y + 3 = −(5/2)x + 10` → `y = −(5/2)x + 7` ตอบ D', en: 'Point-slope: `y − (−3) = −(5/2)(x − 4)` → `y + 3 = −(5/2)x + 10` → `y = −(5/2)x + 7`. Answer D.' },
        { th: 'ตัวลวง: A ใช้ 5/2 (กลับแต่ลืมเปลี่ยนเครื่องหมาย) · B ใช้ −2/5 (เปลี่ยนเครื่องหมายแต่ลืมกลับ) · C ใช้ y − 3 แทน y + 3', en: 'Traps: A uses 5/2 (flipped, sign not changed) · B uses −2/5 (sign changed, not flipped) · C writes y − 3 instead of y + 3.' },
      ],
    },
    {
      kind: 'example',
      q: { th: 'เส้น `y = ax − 3` และ `y = bx + 9` ตัดกันที่จุด (3, 6) a + b เท่ากับเท่าใด', en: 'The lines `y = ax − 3` and `y = bx + 9` intersect at (3, 6). What is a + b?' },
      choices: ['2', '4', '−1', '3', NONE],
      answer: 0,
      steps: [
        { th: 'จุดตัดอยู่บนทั้งสองเส้น แทน (3, 6) ในเส้นแรก: `6 = 3a − 3` → `a = 3`', en: 'The intersection is on both lines. Into the first: `6 = 3a − 3` → `a = 3`.' },
        { th: 'แทนในเส้นที่สอง: `6 = 3b + 9` → `b = −1`', en: 'Into the second: `6 = 3b + 9` → `b = −1`.' },
        { th: '`a + b = 3 + (−1) = 2` ตอบ A', en: '`a + b = 3 + (−1) = 2`. Answer A.' },
      ],
      calc: { got: () => (6 + 3) / 3 + (6 - 9) / 3, want: 2 },
    },

    {
      kind: 'check',
      q: { th: 'เส้นผ่านจุดกำเนิดและจุด (p, q) โดย q > p > 0 ข้อใดอาจเป็นความชันของเส้นนี้', en: 'A line passes through the origin and (p, q), where q > p > 0. Which could be its slope?' },
      choices: ['−2', '1/2', '1', '5/3'],
      answer: 3,
      why: { th: 'ความชัน = q/p เป็นบวก และเพราะ q > p จึงมากกว่า 1 มีแค่ 5/3', en: 'The slope is q/p: positive, and greater than 1 because q > p. Only 5/3.' },
    },
    {
      kind: 'check',
      q: { th: 'เส้นมีความชัน −2/5 และผ่าน (3, 1) จุดใดอยู่บนเส้นนี้ด้วย', en: 'A line has slope −2/5 and passes through (3, 1). Which point is also on it?' },
      choices: ['(8, 3)', '(−2, 3)', '(5, −4)', '(1, 6)'],
      answer: 1,
      why: { th: 'ความชัน −2/5: ไปซ้าย 5 ขึ้น 2 → (−2, 3) ✓ (ไปขวา 5 ลง 2 ได้ (8, −1)) จุด (8, 3) คือขึ้นแทนลง', en: 'Slope −2/5: left 5, up 2 → (−2, 3) ✓ (right 5, down 2 gives (8, −1)). (8, 3) goes up instead of down.' },
    },
    {
      kind: 'check',
      q: { th: 'สมการของเส้นที่ผ่าน (0, 4) และ (6, 0) คือข้อใด', en: 'Which is the equation of the line through (0, 4) and (6, 0)?' },
      choices: ['y = −(3/2)x + 4', 'y = (2/3)x + 4', 'y = −(2/3)x + 4', 'y = −(2/3)x + 6'],
      answer: 2,
      why: { th: 'ความชัน `(0 − 4)/(6 − 0) = −2/3` จุดตัดแกน y คือ 4 (จุด (0, 4)) → `y = −(2/3)x + 4` (D ใช้จุดตัดแกน x เป็น b)', en: 'Slope `(0 − 4)/(6 − 0) = −2/3`; y-intercept 4 (the point (0, 4)) → `y = −(2/3)x + 4`. (D uses the x-intercept as b.)' },
    },
    {
      kind: 'check',
      q: { th: 'สมการของเส้นที่ขนานกับแกน x และผ่านจุด (−2, 5) คือข้อใด', en: 'What is the equation of the line parallel to the x-axis through (−2, 5)?' },
      choices: ['x = −2', 'x = 5', 'y = −2', 'y = x + 7', 'y = 5'],
      answer: 4,
      why: { th: 'ขนานกับแกน x = เส้นนอน ทุกจุดมี y เท่ากับ 5 → `y = 5` (y = x + 7 ผ่านจุดนี้จริงแต่เอียง ความชัน 1 จึงไม่ขนานกับแกน x · x = −2 คือเส้นตั้งผ่านจุดนี้)', en: 'Parallel to the x-axis = horizontal: every point has y = 5 → `y = 5`. (y = x + 7 does pass through the point but has slope 1, so it is not parallel to the x-axis · x = −2 is the vertical line through it.)' },
    },
    {
      kind: 'check',
      q: { th: 'สมการของเส้นที่ขนานกับแกน y และอยู่ทางซ้ายของแกน y 4 หน่วย คือข้อใด', en: 'What is the equation of the line parallel to the y-axis and 4 units to the left of it?' },
      choices: ['x = −4', 'y = −4', 'x = 4', 'y = 4'],
      answer: 0,
      why: { th: 'ขนานกับแกน y = **เส้นตั้ง** สมการเป็น x = … และทางซ้าย 4 หน่วยคือ x = −4 (คำตอบ y = −4 คือเส้นนอน ผิดทิศ)', en: 'Parallel to the y-axis = **vertical**, so x = …; 4 units left is x = −4. (y = −4 is horizontal, the wrong direction.)' },
    },
    {
      kind: 'check',
      q: { th: 'เส้น `y = 3x + 1` และ `y = −(1/3)x + 7` มีความสัมพันธ์กันอย่างไร', en: 'How are the lines `y = 3x + 1` and `y = −(1/3)x + 7` related?' },
      choices: [
        { th: 'ขนานกัน', en: 'Parallel' },
        { th: 'เป็นเส้นเดียวกัน', en: 'The same line' },
        { th: 'ตั้งฉากกัน', en: 'Perpendicular' },
        { th: 'ไม่ขนานและไม่ตั้งฉาก', en: 'Neither parallel nor perpendicular' },
      ],
      answer: 2,
      why: { th: '`3 × (−1/3) = −1` → ตั้งฉาก', en: '`3 × (−1/3) = −1` → perpendicular.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**กับดักที่เจอบ่อย**\n- ลบพิกัดไม่ตรงลำดับ (y₂ − y₁ แต่ x₁ − x₂) เครื่องหมายความชันจะผิด\n- เส้นตั้งฉาก: ต้อง **ทั้งกลับเศษส่วน และ เปลี่ยนเครื่องหมาย** ทำอย่างเดียวผิด\n- "ขนานกับแกน y" คือเส้นตั้ง `x = …` ไม่ใช่ `y = …`\n- รูปทั่วไป Ax + By = C ความชันคือ −A/B (มีเครื่องหมายลบ)\n- แทนจุดในรูปจุด-ความชัน ระวัง `y − (−3)` = `y + 3`\n\n**ทางลัด:** ข้อ "จุดใดอยู่บนเส้น" ใช้ความชันเดินจากจุดที่รู้ หรือแทนตัวเลือกลงสมการ ข้อ "เส้นใดขนาน/ตั้งฉาก" ดูแค่ความชันของตัวเลือกก่อน ตัดได้เกือบหมด',
        en: '**Common traps**\n- Subtracting coordinates in mismatched order (y₂ − y₁ over x₁ − x₂) flips the sign of the slope.\n- Perpendicular: **flip the fraction and change the sign**; doing only one is wrong.\n- "Parallel to the y-axis" is vertical, `x = …`, not `y = …`.\n- In Ax + By = C the slope is −A/B (with the minus).\n- Putting a point into point-slope form: `y − (−3)` is `y + 3`.\n\n**Fastest route:** for "which point is on the line", walk the slope from a known point or plug the choices in. For "which line is parallel/perpendicular", look only at the slopes of the choices first; that usually eliminates almost all of them.',
      },
    },
    { kind: 'see', to: L('systems'), label: { th: 'ระบบสมการ: ไม่มีคำตอบ / คำตอบมากมาย', en: 'Systems: no solution / infinitely many' } },
    { kind: 'see', to: L('linear-models'), label: { th: 'ตีความความชันและจุดตัดแกนในโจทย์จริง', en: 'Interpreting slope and intercept in context' } },
    { kind: 'see', to: L('inequalities'), label: { th: 'กราฟของอสมการ', en: 'Graphs of inequalities' } },
    { kind: 'see', to: L('functions'), label: { th: 'ฟังก์ชันและกราฟ', en: 'Functions and graphs' } },
  ],
  quiz: [
    {
      id: 'ln1',
      q: { th: 'ความชันของเส้นที่ผ่าน (−2, 7) และ (4, −5) คือเท่าใด', en: 'What is the slope of the line through (−2, 7) and (4, −5)?' },
      choices: ['−2', '2', '−1/2', '1/2'],
      answer: 0,
      explain: { th: '`(−5 − 7)/(4 − (−2)) = −12/6 = −2` (−1/2 คือเอา run หาร rise กลับหัว)', en: '`(−5 − 7)/(4 − (−2)) = −12/6 = −2`. (−1/2 puts run over rise.)' },
      lesson: L('lines'),
      calc: { got: () => (-5 - 7) / (4 - -2), want: -2 },
    },
    {
      id: 'ln2',
      q: { th: 'จุดตัดแกน x และแกน y ของ `4x − 5y = 20` คือข้อใด', en: 'What are the x- and y-intercepts of `4x − 5y = 20`?' },
      choices: ['x-int −4, y-int 5', 'x-int 4, y-int −5', 'x-int 5, y-int −4', 'x-int 5, y-int 4'],
      answer: 2,
      explain: { th: 'y = 0: `4x = 20` → x = 5 · x = 0: `−5y = 20` → y = −4 (D ลืมเครื่องหมายลบ)', en: 'y = 0: `4x = 20` → x = 5 · x = 0: `−5y = 20` → y = −4. (D drops the minus.)' },
      lesson: L('lines'),
    },
    {
      id: 'ln3',
      q: { th: 'ความชันของเส้น `6x + 2y = 9` คือเท่าใด', en: 'What is the slope of the line `6x + 2y = 9`?' },
      choices: ['3', '−3', '−1/3', '4.5'],
      answer: 1,
      explain: { th: '`2y = −6x + 9` → `y = −3x + 4.5` ความชัน −3 (= −A/B = −6/2) · 4.5 คือจุดตัดแกน y · 3 ลืมเครื่องหมาย', en: '`2y = −6x + 9` → `y = −3x + 4.5`, slope −3 (= −A/B = −6/2). 4.5 is the y-intercept; 3 drops the sign.' },
      lesson: L('lines'),
      calc: { got: () => -6 / 2, want: -3 },
    },
    {
      id: 'ln4',
      q: { th: 'เส้นตรงมีความชัน −4 และผ่าน (2, −1) จุดตัดแกน y คือเท่าใด', en: 'A line has slope −4 and passes through (2, −1). What is its y-intercept?' },
      choices: ['−9', '9', '−7', '7'],
      answer: 3,
      explain: { th: '`y + 1 = −4(x − 2)` → `y = −4x + 8 − 1 = −4x + 7` b = 7 (−9 มาจาก −1 − 8 ผิดเครื่องหมาย)', en: '`y + 1 = −4(x − 2)` → `y = −4x + 8 − 1 = −4x + 7`, so b = 7. (−9 comes from −1 − 8, a sign slip.)' },
      lesson: L('lines'),
      calc: { got: () => -1 - -4 * 2, want: 7 },
    },
    {
      id: 'ln5',
      q: { th: 'จุด (−6, 2) และ (3, 8) อยู่บนเส้น l จุดใดอยู่บนเส้น l ด้วย', en: 'Points (−6, 2) and (3, 8) lie on line l. Which point is also on l?' },
      choices: ['(6, 12)', '(9, 10)', '(−3, 5)', '(3, 6)', NONE],
      answer: 4,
      explain: { th: 'ความชัน `6/9 = 2/3` → `y − 8 = (2/3)(x − 3)` → `y = (2/3)x + 6` ทดสอบ: (6, 12): 4 + 6 = 10 ✗ · (9, 10): 6 + 6 = 12 ✗ · (−3, 5): −2 + 6 = 4 ✗ · (3, 6): 2 + 6 = 8 ✗ ไม่มีจุดใดอยู่บนเส้น จึงตอบ "ไม่มีข้อใดถูก" (จุดบนเส้นเช่น (0, 6) หรือ (6, 10))', en: 'Slope `6/9 = 2/3` → `y − 8 = (2/3)(x − 3)` → `y = (2/3)x + 6`. Test: (6, 12): 4 + 6 = 10 ✗ · (9, 10): 6 + 6 = 12 ✗ · (−3, 5): −2 + 6 = 4 ✗ · (3, 6): 2 + 6 = 8 ✗. None is on the line, so "None of the above". (Points that are on it: (0, 6), (6, 10).)' },
      lesson: L('lines'),
    },
    {
      id: 'ln6',
      q: { th: 'เส้น `y = 4x − 7` และ `y = −2x + 11` ตัดกันที่ (h, k) k เท่ากับเท่าใด', en: 'The lines `y = 4x − 7` and `y = −2x + 11` intersect at (h, k). What is k?' },
      choices: ['3', '5', '2', '−1'],
      answer: 1,
      explain: { th: '`4x − 7 = −2x + 11` → `6x = 18` → x = 3 แล้ว `k = 4(3) − 7 = 5` (3 คือ h ไม่ใช่ k)', en: '`4x − 7 = −2x + 11` → `6x = 18` → x = 3, then `k = 4(3) − 7 = 5`. (3 is h, not k.)' },
      lesson: L('lines'),
      calc: { got: () => 4 * ((11 + 7) / (4 + 2)) - 7, want: 5 },
    },
    {
      id: 'ln7',
      q: { th: 'เส้นที่ขนานกับ `y = −(3/4)x + 2` และผ่าน (8, 1) คือข้อใด', en: 'Which line is parallel to `y = −(3/4)x + 2` and passes through (8, 1)?' },
      choices: ['y = (4/3)x − 29/3', 'y = −(3/4)x + 2', 'y = −(3/4)x + 7', 'y = −(3/4)x − 5'],
      answer: 2,
      explain: { th: 'ขนาน → ความชัน −3/4 เท่าเดิม: `y − 1 = −(3/4)(x − 8)` → `y = −(3/4)x + 6 + 1 = −(3/4)x + 7` (B เป็นเส้นเดิมซึ่งไม่ผ่าน (8, 1), D แทน x + 8 ผิดเครื่องหมาย, A คือความชันของเส้นตั้งฉาก)', en: 'Parallel → same slope −3/4: `y − 1 = −(3/4)(x − 8)` → `y = −(3/4)x + 6 + 1 = −(3/4)x + 7`. (B is the original line, which misses (8, 1); D uses x + 8; A has the perpendicular slope.)' },
      lesson: L('lines'),
    },
    {
      id: 'ln8',
      q: { th: 'เส้น l ตั้งฉากกับ `y = 5x + 3` และมีจุดตัดแกน y เดียวกัน สมการของ l คือข้อใด', en: 'Line l is perpendicular to `y = 5x + 3` and has the same y-intercept. Which is an equation of l?' },
      choices: ['y = −5x + 3', 'y = (1/5)x + 3', 'y = −(1/5)x − 3', 'y = −(1/5)x + 3'],
      answer: 3,
      explain: { th: 'ตั้งฉาก → ความชัน −1/5 · จุดตัดแกน y เดียวกัน → b = 3 ได้ `y = −(1/5)x + 3` (A แค่เปลี่ยนเครื่องหมาย, B แค่กลับเศษส่วน)', en: 'Perpendicular → slope −1/5 · same y-intercept → b = 3: `y = −(1/5)x + 3`. (A only changes the sign; B only flips.)' },
      lesson: L('lines'),
    },
    {
      id: 'ln9',
      q: { th: 'เส้น `y = mx + b` ลาดลงไปทางขวาและตัดแกน y เหนือจุดกำเนิด ข้อใดต้องจริง', en: 'The line `y = mx + b` falls from left to right and crosses the y-axis above the origin. Which must be true?' },
      choices: ['mb > 0', 'mb < 0', 'm + b = 0', 'b < 0'],
      answer: 1,
      explain: { th: 'ลาดลง → m < 0 · ตัดเหนือจุดกำเนิด → b > 0 จำนวนลบคูณจำนวนบวกได้ลบ → `mb < 0` (m + b อาจเป็นค่าใดก็ได้)', en: 'Falling → m < 0 · crossing above the origin → b > 0. Negative times positive is negative → `mb < 0`. (m + b could be anything.)' },
      lesson: L('lines'),
    },
    {
      id: 'ln10',
      q: { th: 'เส้นใดมีความชันไม่นิยาม', en: 'Which line has an undefined slope?' },
      choices: ['y = −4', 'y = x', 'y = 0', 'x + y = 7', 'x = 7'],
      answer: 4,
      explain: { th: '`x = 7` เป็นเส้นตั้ง run = 0 จึงหารไม่ได้ ส่วน y = −4 และ y = 0 เป็นเส้นนอน ความชัน 0 · y = x ความชัน 1 · x + y = 7 คือ y = −x + 7 ความชัน −1', en: '`x = 7` is vertical: run = 0, no division. y = −4 and y = 0 are horizontal with slope 0 · y = x has slope 1 · x + y = 7 is y = −x + 7, slope −1.' },
      lesson: L('lines'),
    },
    {
      id: 'ln11',
      q: { th: 'เส้น `y = ax + b` และ `y = 2bx` (a, b เป็นค่าคงที่) ตัดกันที่ (2, 12) a เท่ากับเท่าใด', en: 'The lines `y = ax + b` and `y = 2bx`, where a and b are constants, intersect at (2, 12). What is a?' },
      choices: ['3', '6', '4.5', '1.5'],
      answer: 2,
      explain: { th: 'แทนในเส้นที่สอง: `12 = 2b(2)` → `b = 3` แทนในเส้นแรก: `12 = 2a + 3` → `a = 4.5` (3 คือ b)', en: 'Second line: `12 = 2b(2)` → `b = 3`. First line: `12 = 2a + 3` → `a = 4.5`. (3 is b.)' },
      lesson: L('lines'),
      calc: { got: () => { const b = 12 / (2 * 2); return (12 - b) / 2; }, want: 4.5 },
    },
    {
      id: 'ln12',
      q: { th: 'เส้น `y = (p/q)x + 1` ตั้งฉากกับเส้น `y = (r/s)x − 2` ถ้า p/q > 1 ข้อใดต้องจริง', en: 'The line `y = (p/q)x + 1` is perpendicular to `y = (r/s)x − 2`. If p/q > 1, which must be true?' },
      choices: ['−1 < r/s < 0', 'r/s < −1', '0 < r/s < 1', 'r/s > 1'],
      answer: 0,
      explain: { th: '`r/s = −q/p` และเพราะ p/q > 1 จึงได้ 0 < q/p < 1 ใส่ลบเป็น −1 < r/s < 0 (ลองแทน p/q = 2 ได้ r/s = −1/2)', en: '`r/s = −q/p`; since p/q > 1, 0 < q/p < 1, so −1 < r/s < 0. (Try p/q = 2: r/s = −1/2.)' },
      lesson: L('lines'),
    },
    {
      id: 'ln13',
      q: { th: 'เส้นที่มีความชัน 3/4 ผ่าน (−2, 1) และ (x, 7) x เท่ากับเท่าใด', en: 'A line with slope 3/4 passes through (−2, 1) and (x, 7). What is x?' },
      choices: ['8', '10', '2.5', '6'],
      answer: 3,
      explain: { th: '`(7 − 1)/(x + 2) = 3/4` → `24 = 3(x + 2)` → `x + 2 = 8` → `x = 6` (8 คือ run ไม่ใช่ x)', en: '`(7 − 1)/(x + 2) = 3/4` → `24 = 3(x + 2)` → `x + 2 = 8` → `x = 6`. (8 is the run, not x.)' },
      lesson: L('lines'),
      calc: { got: () => -2 + ((7 - 1) * 4) / 3, want: 6 },
    },
    {
      id: 'ln14',
      q: { th: 'f เป็นฟังก์ชันเชิงเส้น โดย `f(1) ≤ f(4)`, `f(6) ≥ f(9)` และ `f(3) = −2` แล้ว f(10) เท่ากับเท่าใด', en: 'f is a linear function with `f(1) ≤ f(4)`, `f(6) ≥ f(9)` and `f(3) = −2`. What is f(10)?' },
      choices: ['10', '0', '5', { th: 'หาค่าไม่ได้', en: 'Cannot be determined' }, '−2'],
      answer: 4,
      explain: { th: 'ให้ความชัน m: f(1) ≤ f(4) แปลว่า 3m ≥ 0 และ f(6) ≥ f(9) แปลว่า 3m ≤ 0 จึงต้องได้ m = 0 เป็นเส้นนอน ทุกค่าเท่ากับ f(3) = −2 ดังนั้น f(10) = −2 (หาค่าได้แน่นอน · 10 คือสับสนค่าที่ใส่กับค่าที่ได้)', en: 'Let the slope be m: f(1) ≤ f(4) means 3m ≥ 0 and f(6) ≥ f(9) means 3m ≤ 0, so m = 0 and f is flat: every value equals f(3) = −2, so f(10) = −2. (It can be determined · 10 confuses the input with the output.)' },
      lesson: L('lines'),
      calc: { got: () => { const lo = 0 / 3; const hi = 0 / 3; const m = (lo + hi) / 2; return -2 + m * (10 - 3); }, want: -2 },
    },
    {
      id: 'ln15',
      q: { th: 'สมการของเส้นที่ผ่าน (1, −3) และขนานกับแกน y คือข้อใด', en: 'What is the equation of the line through (1, −3) that is parallel to the y-axis?' },
      choices: ['x = 1', 'y = −3', 'y = x − 4', 'x = −3'],
      answer: 0,
      explain: { th: 'ขนานกับแกน y = เส้นตั้ง ทุกจุดมี x = 1 → `x = 1` (y = −3 คือเส้นนอนผ่านจุดนี้ ผิดทิศ)', en: 'Parallel to the y-axis = vertical: every point has x = 1 → `x = 1`. (y = −3 is the horizontal line through the point, the wrong direction.)' },
      lesson: L('lines'),
    },
  ],
};

// ── Ch. 13 · Interpreting linear models ────────────────────────────────────

const linearModels: Lesson = {
  id: 'linear-models',
  title: { th: 'การตีความแบบจำลองเชิงเส้น (Interpreting linear models)', en: 'Interpreting linear models' },
  summary: {
    th: 'อ่านความหมายของตัวเลขในสมการ y = b + mx ในโจทย์จริง: จุดตัดแกน y คือค่าเริ่มต้น ความชันคืออัตราต่อ 1 หน่วย การเปลี่ยนหลายหน่วย คำถามย้อนกลับ แบบจำลองที่ซ่อนรูป และการอ่านจุดตัดแกนจากกราฟ',
    en: 'Reading the numbers in y = b + mx in real contexts: the y-intercept is the starting value, the slope the rate per unit; changes over several units, reverse questions, models in disguise, and reading intercepts off a graph.',
  },
  minutes: 22,
  group: MATH.algebra,
  ref: PANDA(13),
  covers: ['P13:interpreting-linear-models'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Linear model', th: 'แบบจำลองเชิงเส้น (สมการเส้นตรงที่อธิบายสถานการณ์จริง)' },
        { en: 'Initial / starting value', th: 'ค่าเริ่มต้น (ค่า y เมื่อ x = 0) = จุดตัดแกน y' },
        { en: 'Rate of change', th: 'อัตราการเปลี่ยนแปลง = ความชัน' },
        { en: 'Per', th: 'ต่อ (ต่อ 1 หน่วยของ x)' },
        { en: 'Increase / decrease', th: 'เพิ่มขึ้น / ลดลง (ดูจากเครื่องหมายของความชัน)' },
        { en: 'Fixed cost', th: 'ต้นทุนคงที่ (ไม่ขึ้นกับจำนวน)' },
        { en: 'Break even', th: 'จุดคุ้มทุน (กำไร = 0)' },
        { en: 'Best interpretation', th: 'การตีความที่ดีที่สุด (ต้องตรงทั้งตัวเลขและตัวแปร)' },
        { en: 'In the context of', th: 'ในบริบทของโจทย์' },
        { en: 'Commission rate', th: 'อัตราค่านายหน้า (สัดส่วนของยอดขาย)' },
      ],
    },

    { kind: 'heading', text: { th: '1. จุดตัดแกน y คือค่าเริ่มต้น ความชันคืออัตรา (Interpreting linear models)', en: '1. The intercept is the starting value; the slope is the rate' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์มักให้สมการในรูป `y = b + mx` (หรือ `y = mx + b`) แล้วถามว่าตัวเลขแต่ละตัว "หมายถึงอะไร"\n\n- **b (จุดตัดแกน y) = ค่าเริ่มต้น** คือค่า y เมื่อ **x = 0** ต้องแปล "x = 0" เป็นภาษาของโจทย์ เช่น x = จำนวนปีหลังปี 2020 → x = 0 คือปี 2020 เอง มูลค่ารถยนต์ `V = 620,000 − 45,000T` บาท → 620,000 คือมูลค่าในปี 2020\n- **m (ความชัน) = อัตรา** คือ y เปลี่ยนเท่าไรเมื่อ x **เพิ่ม 1** เครื่องหมายบอกทิศ: −45,000 แปลว่า **ลดลง** 45,000 บาทต่อปี\n\n**ตัวเลือกหลอก** มักมีตัวเลขถูกแต่ **ตัวแปรหรือหน่วยผิด** เช่น "จำนวนรถที่ขายได้ต่อปี" หรือ "มูลค่าที่ลดลงต่อกิโลเมตรที่ขับ" ทั้งที่สมการพูดถึงมูลค่ารถหนึ่งคันต่อปี ตรวจทุกครั้งว่า x กับ y คืออะไร\n\nอีกกับดักคือ **สลับ x กับ y**: `c = 8 − 2m` (c = ถ้วยครีม, m = ถ้วยนม) แปลว่า "นมเพิ่ม 1 ถ้วย ครีมลด 2 ถ้วย" ไม่ใช่ "นมเพิ่ม 2 ครีมลด 1" ความชันคือ y ต่อ x เสมอ',
        en: 'The question usually gives `y = b + mx` (or `y = mx + b`) and asks what each number "means".\n\n- **b (the y-intercept) is the starting value**: y when **x = 0**. Translate "x = 0" into the story: if x is years since 2020, x = 0 is 2020 itself. For a car worth `V = 620,000 − 45,000T` baht, 620,000 is the value in 2020.\n- **m (the slope) is the rate**: how much y changes when x **goes up by 1**. The sign gives the direction: −45,000 means a **decrease** of 45,000 baht per year.\n\n**Decoy choices** often have the right number but the **wrong variable or unit**, such as "cars sold per year" or "value lost per kilometre driven" when the model is about the value of one car per year. Always check what x and y are.\n\nAnother trap is **swapping x and y**: `c = 8 − 2m` (c cups of cream, m cups of milk) means "one more cup of milk, two fewer of cream", not "two more milk, one fewer cream". The slope is always y per x.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แบบจำลองเชิงเส้น', en: 'Linear model' },
      expr: 'y = b + m·x',
      vars: [
        { sym: 'b', meaning: { th: 'ค่าเริ่มต้น: y เมื่อ x = 0', en: 'starting value: y when x = 0' } },
        { sym: 'm', meaning: { th: 'อัตรา: y เปลี่ยนเท่าไรต่อ x เพิ่ม 1 (หน่วย y ต่อหน่วย x)', en: 'rate: change in y per +1 in x (units of y per unit of x)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'ma2-model',
      params: { b: 18000, m: -2400 },
      caption: {
        th: 'จุดสีม่วงคือค่าเริ่มต้น b (ที่ x = 0) สามเหลี่ยมเล็กแสดงว่า x เพิ่ม 1 แล้ว y เปลี่ยน m ลองสลับเป็น "ค่าแท็กซี่" ที่ความชันเป็นบวก และดูจุดตัดแกน t ของเชื้อเพลิงซึ่งคือเวลาที่น้ำมันหมด',
        en: 'The violet dot is the starting value b (at x = 0); the small triangle shows y changing by m when x goes up by 1. Switch to the taxi fare for a positive slope, and see the fuel model\'s t-intercept: when the fuel runs out.',
      },
    },

    { kind: 'heading', text: { th: '2. เปลี่ยนหลายหน่วย และคำถามย้อนกลับ', en: '2. Changes over several units, and reverse questions' } },
    {
      kind: 'text',
      body: {
        th: '- **x เปลี่ยนหลายหน่วย:** `Δy = m × Δx` เช่น อุณหภูมิเครื่องยนต์ที่กำลังเย็นลง `T = 90 − 4m` (m = นาที) ทุก 5 นาที อุณหภูมิลด `5 × 4 = 20` องศา\n- **ระวังหน่วย:** ถ้า h เป็นชั่วโมงแต่ถามทุก 20 นาที ใช้ Δx = 1/3 เช่น `T = 18 + 6h` → ทุก 20 นาทีเพิ่ม `6 × 1/3 = 2` องศา\n- **คำถามย้อนกลับ "ต้องเพิ่ม x เท่าไร y จึงเพิ่ม 1":** คำตอบคือ **ส่วนกลับของความชัน** `1/m` เช่น ความชัน 2/5 → ต้องเพิ่ม x อีก 5/2 = 2.5 หน่วย\n- **"y เพิ่ม 60 สมนัยกับ x เพิ่มเท่าไร":** `Δx = Δy/m` เช่น ค่าจอดรถ `P = 20 + 15h` บาท ค่าจอดเพิ่ม 60 บาท → จอดนานขึ้น `60/15 = 4` ชั่วโมง\n- ค่าคงที่ b **ไม่มีผล** ต่อการเปลี่ยนแปลง เพราะบวกอยู่เท่าเดิมทุกครั้ง',
        en: '- **x changes by several units:** `Δy = m × Δx`. For a cooling engine at `T = 90 − 4m` (m in minutes), every 5 minutes the temperature drops `5 × 4 = 20` degrees.\n- **Watch the units:** if h is in hours and the question says every 20 minutes, use Δx = 1/3. `T = 18 + 6h` → every 20 minutes it rises `6 × 1/3 = 2` degrees.\n- **Reverse question, "how much must x rise for y to rise by 1?":** the answer is **the reciprocal of the slope**, `1/m`. Slope 2/5 → x must rise by 5/2 = 2.5.\n- **"An increase of 60 in y corresponds to what increase in x?":** `Δx = Δy/m`. For parking at `P = 20 + 15h` baht, a 60-baht rise in the fee means `60/15 = 4` more hours.\n- The constant b plays **no part** in changes: it is added the same every time.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การเปลี่ยนแปลง ไปและกลับ', en: 'Changes, forward and backward' },
      expr: 'Δy = m · Δx      Δx = Δy / m      (x needed for Δy = 1: 1/m)',
    },

    { kind: 'heading', text: { th: '3. แบบจำลองที่ซ่อนรูป', en: '3. Models in disguise' } },
    {
      kind: 'text',
      body: {
        th: '**เศษส่วน:** `h = (2x + 9)/3` แยกเป็น `h = (2/3)x + 3` ความชันคือ 2/3\n\n**สมการที่ยังไม่ได้แก้หา y:** `3y − x = 12` (y = ถุงอาหาร, x = จำนวนไก่) จัดเป็น `y = (1/3)x + 4` → ไก่เพิ่ม 1 ตัวต้องเพิ่มอาหาร 1/3 ถุง หรือมองกลับ `x = 3y − 12` → อาหารเพิ่ม 1 ถุงเลี้ยงไก่ได้อีก 3 ตัว ทั้งสองประโยคจริง\n\n**ผลคูณของตัวแปร:** รายได้ `9,000 + 25,000rk` เมื่อ r = อัตราค่านายหน้า k = จำนวนรถจักรยานยนต์ที่ขาย ค่านายหน้า = อัตรา × (ราคารถ × จำนวนรถ) ดังนั้น 25,000 ต้องเป็น **ราคาเฉลี่ยของรถหนึ่งคัน** และ 9,000 คือเงินเดือนพื้นฐาน\n\n**ระวังความหมายของ x:** ราคาประมูลออนไลน์ `b = 5,000 − 40t` เมื่อ t = **วินาทีที่เหลือ** → t = 0 คือตอนประมูลจบ 5,000 จึงเป็น **ราคาสุดท้าย** ไม่ใช่ราคาเริ่มต้น และราคาเพิ่มขึ้นเมื่อเวลาผ่านไป (t ลดลง)\n\n**ค่าธรรมเนียมในการแลกเงิน:** `y = 0.85x − 2` (y = ปอนด์ที่ได้, x = ยูโร) 0.85 คืออัตราแลกเปลี่ยน (ปอนด์ต่อยูโร) และ −2 คือ **ค่าธรรมเนียม 2 ปอนด์** ที่หักออก (หน่วยของค่าคงที่ตามหน่วยของ y)',
        en: '**Fractions:** split `h = (2x + 9)/3` into `h = (2/3)x + 3`; the slope is 2/3.\n\n**Not solved for y:** `3y − x = 12` (y bags of feed, x chickens) becomes `y = (1/3)x + 4` → one more chicken needs a third of a bag more. Read the other way, `x = 3y − 12` → one more bag feeds 3 more chickens. Both statements are true.\n\n**Products of variables:** pay `9,000 + 25,000rk` with r the commission rate and k the number of motorbikes sold. Commission = rate × (bike price × bikes), so 25,000 must be **the average price of a motorbike**, and 9,000 the base salary.\n\n**Read what x means:** an online auction bid `b = 5,000 − 40t` with t = **seconds left** → t = 0 is when the auction ends, so 5,000 is the **final price**, not the starting one, and the price rises as time passes (t falls).\n\n**Fees in an exchange:** `y = 0.85x − 2` (y pounds received, x euros). 0.85 is the exchange rate (pounds per euro) and −2 is **a 2-pound fee** taken off (a constant carries the units of y).',
      },
    },
    { kind: 'formula', label: { th: 'แยกเศษส่วนเพื่ออ่านความชัน', en: 'Split the fraction to read the slope' }, expr: 'y = (px + q)/r  =  (p/r)x + q/r' },

    { kind: 'heading', text: { th: '4. อ่านแบบจำลองจากกราฟ', en: '4. Reading a model from its graph' } },
    {
      kind: 'text',
      body: {
        th: 'กราฟกำไรรายวันของร้านแซนด์วิชในสนามบิน (y = กำไร, x = จำนวนแซนด์วิชที่ขาย):\n\n- **ความชัน** = กำไรที่ได้เพิ่มจากแซนด์วิช 1 ชิ้น\n- **จุดตัดแกน y (ติดลบ)** = กำไรเมื่อขายได้ 0 ชิ้น คือขาดทุนเท่ากับ **ต้นทุนคงที่ต่อวัน** (ค่าเช่า ค่าแรง) ซึ่งไม่ขึ้นกับจำนวนที่ขาย\n- **จุดตัดแกน x** เช่น (25, 0) = ขาย 25 ชิ้นแล้วกำไรเป็นศูนย์ คือ **จุดคุ้มทุน (break even)** ต้องขายอย่างน้อยเท่านี้จึงพอจ่ายต้นทุนของวัน\n\nหาจุดตัดแกน x จากสมการ: ตั้ง y = 0 → `x = −b/m` เช่น ระยะทางที่เหลือ `D = 1,500 − 600t` → D = 0 ที่ t = 2.5 ชั่วโมง คือบินถึงปลายทาง',
        en: 'An airport sandwich kiosk\'s daily profit graph (y = profit, x = sandwiches sold):\n\n- **Slope** = extra profit from each sandwich.\n- **y-intercept (negative)** = profit when 0 sandwiches are sold: a loss equal to the **daily fixed costs** (rent, wages), which do not depend on sales.\n- **x-intercept**, say (25, 0) = after 25 sandwiches the profit is zero: the **break-even** point, the sales needed to cover the day\'s costs.\n\nFind the x-intercept from the equation by putting y = 0: `x = −b/m`. For distance remaining `D = 1,500 − 600t`, D = 0 at t = 2.5 hours: the aircraft has arrived.',
      },
    },
    { kind: 'formula', label: { th: 'จุดตัดแกน x ของแบบจำลอง', en: 'x-intercept of a model' }, expr: '0 = b + m·x  ⇒  x = −b / m' },

    {
      kind: 'example',
      q: {
        th: 'เชื้อเพลิงที่เหลือ F (kg) ของเครื่องบินไอพ่น t ชั่วโมงหลังขึ้นบิน ประมาณได้ด้วย `F = 18,000 − 2,400t` เลข 2,400 หมายถึงอะไร',
        en: 'The fuel F, in kg, left in a jet t hours after take-off is estimated by `F = 18,000 − 2,400t`. What does the number 2,400 represent?',
      },
      choices: [
        { th: 'เชื้อเพลิงตอนขึ้นบิน', en: 'The fuel at take-off' },
        { th: 'เชื้อเพลิงที่ใช้ไปในแต่ละชั่วโมง', en: 'The fuel burned each hour' },
        { th: 'จำนวนชั่วโมงที่บินได้', en: 'The number of hours the jet can fly' },
        { th: 'เชื้อเพลิงที่เหลือเมื่อลงจอด', en: 'The fuel left at landing' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: '2,400 คูณอยู่กับ t จึงเป็น **ความชัน** = F เปลี่ยนเท่าไรต่อ t เพิ่ม 1 ชั่วโมง', en: '2,400 multiplies t, so it is **the slope**: the change in F for each extra hour.' },
        { th: 'เครื่องหมายลบ → F ลดลง 2,400 kg ทุกชั่วโมง คือเชื้อเพลิงที่เผาผลาญต่อชั่วโมง ตอบ B', en: 'The minus sign → F drops by 2,400 kg every hour: the fuel burned per hour. Answer B.' },
        { th: 'A คือ 18,000 (ค่าเมื่อ t = 0) · C คือจุดตัดแกน t = 18,000/2,400 = 7.5 ชั่วโมง ไม่ใช่ 2,400', en: 'A is 18,000 (the value at t = 0) · C would be the t-intercept, 18,000/2,400 = 7.5 hours, not 2,400.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'ความสูง h (cm) ของต้นกล้า d วันหลังปลูก ประมาณได้ด้วย `h = (3d + 10)/4` ต้องรอเพิ่มอีกกี่วัน ต้นกล้าจึงสูงขึ้นอีก 6 cm',
        en: 'The height h, in cm, of a seedling d days after planting is modelled by `h = (3d + 10)/4`. How many more days does it take to grow another 6 cm?',
      },
      choices: ['8', '4.5', '24', '2', NONE],
      answer: 0,
      steps: [
        { th: 'แยกเศษส่วน: `h = (3/4)d + 10/4` ความชัน 3/4 = 0.75 cm ต่อวัน', en: 'Split the fraction: `h = (3/4)d + 10/4`. The slope is 3/4 = 0.75 cm per day.' },
        { th: 'คำถามย้อนกลับ: `Δd = Δh/m = 6 ÷ (3/4) = 8` วัน ตอบ A', en: 'Reverse question: `Δd = Δh/m = 6 ÷ (3/4) = 8` days. Answer A.' },
        { th: 'ตัวลวง: 4.5 = 6 × 0.75 (คูณแทนหาร) · 24 = 6 × 4 (ลืมเลข 3) · 2 = 6/3 (ลืมหารด้วย 4)', en: 'Traps: 4.5 = 6 × 0.75 (multiplied instead of divided) · 24 = 6 × 4 (lost the 3) · 2 = 6/3 (lost the /4).' },
      ],
      calc: { got: () => 6 / (3 / 4), want: 8 },
    },
    {
      kind: 'example',
      q: {
        th: 'อุณหภูมิ T (°C) ในโรงซ่อมหลังเปิดเครื่องทำความร้อน m นาที ประมาณได้ด้วย `T = 12 + 0.4m` ทุก 2 ชั่วโมง อุณหภูมิเพิ่มขึ้นกี่องศา',
        en: 'The temperature T, in °C, in a hangar m minutes after the heater is switched on is modelled by `T = 12 + 0.4m`. By how many degrees does T rise every 2 hours?',
      },
      choices: ['0.8', '24', '4.8', '48', NONE],
      answer: 3,
      steps: [
        { th: 'ความชัน 0.4 °C ต่อ **นาที** แต่โจทย์ถามทุก 2 **ชั่วโมง** ต้องแปลงเป็นนาทีก่อน: 2 ชม. = 120 นาที', en: 'The slope is 0.4 °C per **minute**, but the question asks every 2 **hours**: convert first, 2 h = 120 min.' },
        { th: '`ΔT = 0.4 × 120 = 48` °C ตอบ D', en: '`ΔT = 0.4 × 120 = 48` °C. Answer D.' },
        { th: 'ตัวลวง 0.8 = 0.4 × 2 คือลืมแปลงชั่วโมงเป็นนาที · 24 คือคิดเป็น 60 นาที', en: 'Trap 0.8 = 0.4 × 2 forgets to convert hours to minutes · 24 uses 60 minutes.' },
      ],
      calc: { got: () => 0.4 * (2 * 60), want: 48, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'รายได้ต่อสัปดาห์ของพนักงานขายตั๋วคือ `E = 4,000 + 0.05tp` บาท เมื่อ t คือจำนวนตั๋วที่ขายได้ และ p คือราคาเฉลี่ยต่อใบ เลข 0.05 หมายถึงอะไร',
        en: 'A ticket agent earns `E = 4,000 + 0.05tp` baht a week, where t is the number of tickets sold and p is the average ticket price. What does 0.05 represent?',
      },
      choices: [
        { th: 'ราคาเฉลี่ยของตั๋ว', en: 'The average ticket price' },
        { th: 'จำนวนตั๋วที่ขายได้ต่อสัปดาห์', en: 'The number of tickets sold per week' },
        { th: 'สัดส่วนของยอดขายที่ได้เป็นค่านายหน้า (5%)', en: 'The share of ticket sales paid as commission (5%)' },
        { th: 'เงินเดือนพื้นฐานต่อสัปดาห์', en: 'The base weekly pay' },
        NONE,
      ],
      answer: 2,
      steps: [
        { th: '`tp` = จำนวนตั๋ว × ราคาเฉลี่ย = **ยอดขายรวม**', en: '`tp` = tickets × average price = **total sales**.' },
        { th: '`0.05 × ยอดขาย` คือเงินที่ได้เพิ่มจากยอดขาย 0.05 จึงเป็นอัตราค่านายหน้า 5% ตอบ C', en: '`0.05 × sales` is the money earned from sales, so 0.05 is a 5% commission rate. Answer C.' },
        { th: '4,000 คือเงินพื้นฐานที่ได้แม้ขายไม่ได้เลย (t = 0) ซึ่งคือตัวเลือก D แต่ไม่ใช่ 0.05', en: '4,000 is the pay with no sales at all (t = 0), choice D, but that is not 0.05.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'ในการขายแบบนับถอยหลัง ราคาสินค้า p บาท ประมาณได้ด้วย `p = 1,500 − 20s` เมื่อ s คือ **จำนวนวินาทีที่เหลือ** ก่อนหมดเวลา เลข 1,500 หมายถึงอะไร',
        en: 'In a countdown sale, the price p in baht is modelled by `p = 1,500 − 20s`, where s is the number of **seconds remaining** before the sale ends. What does 1,500 represent?',
      },
      choices: [
        { th: 'ราคาตอนเริ่มขาย', en: 'The price when the sale starts' },
        { th: 'ราคาที่ลดลงต่อวินาที', en: 'The drop in price per second' },
        { th: 'จำนวนวินาทีทั้งหมดของการขาย', en: 'The total number of seconds in the sale' },
        { th: 'ราคาเมื่อนับถอยหลังถึงศูนย์', en: 'The price when the countdown reaches zero' },
        NONE,
      ],
      answer: 3,
      steps: [
        { th: '1,500 คือค่า p เมื่อ s = 0 และ s = 0 หมายถึง "เหลือ 0 วินาที" คือตอนหมดเวลา', en: '1,500 is p when s = 0, and s = 0 means "0 seconds left": the moment the sale ends.' },
        { th: 'ดังนั้น 1,500 คือราคาเมื่อนับถอยหลังถึงศูนย์ (ราคาสุดท้าย) ตอบ D', en: 'So 1,500 is the price when the countdown reaches zero (the final price). Answer D.' },
        { th: 'ตัวลวง A: ตอนเริ่มขาย s มีค่ามาก ราคาจึงต่ำกว่า 1,500 · ราคา **เพิ่ม** 20 บาททุกวินาทีที่ผ่านไป (เพราะ s ลดลง)', en: 'Trap A: at the start s is large, so the price is below 1,500. The price **rises** 20 baht for every second that passes (s goes down).' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'จำนวนสมาชิกยิม `m = 300 + 45w` เมื่อ w คือจำนวนสัปดาห์หลังเปิด เลข 300 หมายถึงอะไร', en: 'A gym\'s membership is `m = 300 + 45w`, where w is the number of weeks since opening. What does 300 represent?' },
      choices: [
        { th: 'สมาชิกที่เพิ่มขึ้นต่อสัปดาห์', en: 'Members gained per week' },
        { th: 'จำนวนสมาชิกตอนเปิด (w = 0)', en: 'Members at opening (w = 0)' },
        { th: 'จำนวนสัปดาห์จนมีสมาชิก 300 คน', en: 'Weeks until there are 300 members' },
        { th: 'สมาชิกทั้งหมดหลัง 1 สัปดาห์', en: 'Total members after one week' },
      ],
      answer: 1,
      why: { th: '300 คือค่าเมื่อ w = 0 = ค่าเริ่มต้น (45 คือสมาชิกที่เพิ่มต่อสัปดาห์ หลัง 1 สัปดาห์มี 345 คน)', en: '300 is the value at w = 0, the starting value. (45 is the weekly gain; after one week there are 345.)' },
    },
    {
      kind: 'check',
      q: { th: 'ตู้แลกเงินให้เงินบาท y สำหรับเงินริงกิต x ตามสูตร `y = 7.5x − 50` เลข 50 หมายถึงอะไร', en: 'A currency booth gives y Thai baht for x Malaysian ringgit using `y = 7.5x − 50`. What does 50 represent?' },
      choices: [
        { th: 'ค่าธรรมเนียม 50 บาทต่อการแลกหนึ่งครั้ง', en: 'A 50-baht fee per exchange' },
        { th: '1 ริงกิตมีค่า 50 บาท', en: 'One ringgit is worth 50 baht' },
        { th: 'ค่าธรรมเนียม 50 ริงกิต', en: 'A 50-ringgit fee' },
        { th: 'อัตราแลกเปลี่ยน', en: 'The exchange rate' },
      ],
      answer: 0,
      why: { th: 'ค่าคงที่ −50 มีหน่วยเดียวกับ y (บาท) และถูกหักออกไม่ว่าแลกเท่าไร → ค่าธรรมเนียม 50 บาท ส่วนอัตราแลกเปลี่ยนคือ 7.5 บาทต่อริงกิต', en: 'The constant −50 has the units of y (baht) and is taken off whatever the amount → a 50-baht fee. The exchange rate is 7.5 baht per ringgit.' },
    },
    {
      kind: 'check',
      q: { th: '`2y − 3x = 18` ใช้หาปริมาณน้ำ y ลิตรที่ต้องใช้รดต้นไม้ x ต้น ต้นไม้เพิ่ม 1 ต้นต้องใช้น้ำเพิ่มกี่ลิตร', en: '`2y − 3x = 18` gives the water y, in litres, needed for x plants. How many more litres does one more plant need?' },
      choices: ['3', '2/3', '1.5', '9'],
      answer: 2,
      why: { th: 'จัดเป็น y: `y = (3/2)x + 9` ความชัน 1.5 ลิตรต่อต้น (3 คือสัมประสิทธิ์ก่อนหาร 2, 2/3 กลับหัว, 9 คือค่าเริ่มต้น)', en: 'Solve for y: `y = (3/2)x + 9`; the slope is 1.5 litres per plant. (3 is the coefficient before dividing by 2, 2/3 is upside down, 9 is the start.)' },
      calc: { got: () => 3 / 2, want: 1.5 },
    },
    {
      kind: 'check',
      q: { th: 'ค่าเช่ารถ `C = 60 + 15d` ดอลลาร์ สำหรับ d วัน ค่าเช่าเพิ่มขึ้น 90 ดอลลาร์ สมนัยกับเช่าเพิ่มกี่วัน', en: 'A car rental costs `C = 60 + 15d` dollars for d days. An increase of 90 dollars in cost corresponds to how many more days?' },
      choices: ['1,350', '10', '5', '6'],
      answer: 3,
      why: { th: '`Δd = ΔC/m = 90/15 = 6` วัน ค่าคงที่ 60 ไม่เกี่ยว (10 คือ (90 + 60)/15, 5 คือ (90 − 15)/15, 1,350 คือคูณแทนหาร)', en: '`Δd = ΔC/m = 90/15 = 6` days; the 60 plays no part. (10 is (90 + 60)/15, 5 is (90 − 15)/15, 1,350 multiplies instead.)' },
      calc: { got: () => 90 / 15, want: 6 },
    },
    {
      kind: 'check',
      q: { th: 'กราฟกำไรรายวันของร้านขนมปัง (y) เทียบกับจำนวนก้อนที่ขาย (x) ตัดแกน x ที่ (40, 0) หมายความว่าอะไร', en: 'A bakery\'s daily profit graph (y against loaves sold, x) crosses the x-axis at (40, 0). What does this mean?' },
      choices: [
        { th: 'ขนมปังแต่ละก้อนมีต้นทุน 40', en: 'Each loaf costs 40 to make' },
        { th: 'ได้กำไรก้อนละ 40', en: 'It makes 40 profit per loaf' },
        { th: 'ร้านแจก 40 ก้อนแรกฟรี', en: 'It gives the first 40 loaves away' },
        { th: 'ร้านมีรายได้ 40 แม้ไม่ได้ขายเลย', en: 'It earns 40 even with no sales' },
        { th: 'ต้องขาย 40 ก้อนจึงคุ้มทุนในวันนั้น', en: 'It must sell 40 loaves to break even that day' },
      ],
      answer: 4,
      why: { th: '(40, 0) คือขาย 40 ก้อนแล้วกำไร = 0 → จุดคุ้มทุน', en: '(40, 0): selling 40 loaves gives zero profit → break-even.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**กับดักที่เจอบ่อย**\n- ตัวเลือกที่ตัวเลขถูกแต่ตัวแปรผิด ("ต่อกิโลเมตร", "จำนวนที่ขาย") ตรวจว่า x, y คืออะไรทุกครั้ง\n- สลับทิศ x กับ y: ความชันคือ "y ต่อ x" เสมอ\n- หน่วยเวลาไม่ตรง (นาที vs ชั่วโมง) แปลงก่อนคูณ\n- "เวลาที่เหลือ" ทำให้ x = 0 คือ **ตอนจบ** ไม่ใช่ตอนเริ่ม\n- คำถาม "ต้องเพิ่ม x เท่าไร" ใช้ **หาร** ด้วยความชัน ไม่ใช่คูณ\n\n**ทางลัด:** ถามความหมายตัวเลขใด ให้ถามตัวเองว่า "ตัวเลขนี้คูณกับอะไร" ถ้าคูณ x → อัตรา ถ้าอยู่ลำพัง → ค่าเมื่อ x = 0 แล้วแปลเป็นภาษาของโจทย์',
        en: '**Common traps**\n- A choice with the right number but the wrong variable ("per kilometre", "number sold"). Check what x and y are every time.\n- Swapping x and y: the slope is always "y per x".\n- Mismatched time units (minutes vs hours): convert before multiplying.\n- "Time remaining" makes x = 0 **the end**, not the start.\n- "How much more x?" questions **divide** by the slope, they do not multiply.\n\n**Fastest route:** for any number, ask "what is it multiplied by?" Multiplied by x → a rate. Standing alone → the value when x = 0. Then translate into the story.',
      },
    },
    { kind: 'see', to: L('lines'), label: { th: 'เส้นตรง: ความชันและจุดตัดแกน', en: 'Lines: slope and intercepts' } },
    { kind: 'see', to: L('speed-units'), label: { th: 'อัตราและการแปลงหน่วย', en: 'Rates and unit conversion' } },
    { kind: 'see', to: L('reading-data'), label: { th: 'อ่านกราฟและเส้นแนวโน้ม', en: 'Reading graphs and lines of best fit' } },
    { kind: 'see', to: L('growth'), label: { th: 'เชิงเส้นกับเลขชี้กำลัง: บวกเท่า ๆ กัน vs คูณเท่า ๆ กัน', en: 'Linear vs exponential: equal additions vs equal multiplications' } },
  ],
  quiz: [
    {
      id: 'lm1',
      q: { th: 'ระดับน้ำในถัง `W = 500 − 4d` cm เมื่อ d คือจำนวนวันหลังเติมเต็ม ระดับน้ำเปลี่ยนอย่างไรในแต่ละวัน', en: 'The water level in a tank is `W = 500 − 4d` cm, where d is days since it was filled. How does the level change each day?' },
      choices: [
        { th: 'เพิ่มขึ้น 4 cm', en: 'Rises 4 cm' },
        { th: 'ลดลง 4 cm', en: 'Falls 4 cm' },
        { th: 'ลดลง 500 cm', en: 'Falls 500 cm' },
        { th: 'เพิ่มขึ้น 496 cm', en: 'Rises 496 cm' },
      ],
      answer: 1,
      explain: { th: 'ความชัน −4 → ลดลง 4 cm ต่อวัน', en: 'The slope is −4 → falls 4 cm a day.' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm2',
      q: { th: 'เงินออม `S = 120 + 15w` ดอลลาร์ หลัง w สัปดาห์ เลข 15 หมายถึงอะไร', en: 'Savings after w weeks are `S = 120 + 15w` dollars. What does 15 represent?' },
      choices: [
        { th: 'เงินออมตอนเริ่มต้น', en: 'The savings at the start' },
        { th: 'เงินออมทั้งหมดหลัง 15 สัปดาห์', en: 'The total after 15 weeks' },
        { th: 'จำนวนสัปดาห์จนมีเงิน 120', en: 'The weeks needed to reach 120' },
        { th: 'เงินออมหลัง 1 สัปดาห์', en: 'The savings after one week' },
        { th: 'เงินที่ฝากเพิ่มทุกสัปดาห์', en: 'The amount added every week' },
      ],
      answer: 4,
      explain: { th: '15 คูณกับ w → อัตรา = เงินที่เพิ่มต่อสัปดาห์ (120 คือเงินตอนเริ่ม · หลัง 1 สัปดาห์มี 135 ไม่ใช่ 15)', en: '15 multiplies w → a rate: the amount added per week. (120 is the start · after one week there are 135, not 15.)' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm3',
      q: { th: 'จำนวนผู้ติดตามช่องวิดีโอ `s = 800 + 250v` เมื่อ v คือจำนวนวิดีโอที่ลง ข้อใดถูก', en: 'A video channel\'s subscribers are `s = 800 + 250v`, where v is the number of videos posted. Which statement is true?' },
      choices: [
        { th: 'ช่องมีผู้ติดตาม 800 คนก่อนลงวิดีโอใด ๆ', en: 'The channel had 800 subscribers before posting any video' },
        { th: 'ได้ผู้ติดตามเพิ่ม 800 คนทุก 250 วิดีโอ', en: 'It gains 800 subscribers for every 250 videos' },
        { th: 'ได้ผู้ติดตามเพิ่ม 800 คนต่อวิดีโอ', en: 'It gains 800 subscribers per video' },
        { th: 'ตอนแรกช่องลงวิดีโอไว้ 250 คลิป', en: 'The channel started with 250 videos' },
      ],
      answer: 0,
      explain: { th: 'v = 0 (ยังไม่มีวิดีโอ) → s = 800 · ความชัน 250 คือผู้ติดตามที่เพิ่มต่อวิดีโอ 1 คลิป', en: 'v = 0 (no videos) → s = 800 · the slope 250 is the gain per video.' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm4',
      q: { th: 'สูตรผสมชา `s = 12 − 3h` (s = ช้อนน้ำตาล, h = ช้อนน้ำผึ้ง) เลข 3 หมายถึงอะไร', en: 'A tea recipe uses `s = 12 − 3h` (s teaspoons of sugar, h teaspoons of honey). What does the 3 mean?' },
      choices: [
        { th: 'น้ำผึ้งเพิ่ม 3 ช้อน น้ำตาลลด 1 ช้อน', en: 'Three more teaspoons of honey, one fewer of sugar' },
        { th: 'น้ำผึ้งเพิ่ม 1 ช้อน น้ำตาลเพิ่ม 3 ช้อน', en: 'One more teaspoon of honey, three more of sugar' },
        { th: 'น้ำผึ้งเพิ่ม 3 ช้อน น้ำตาลเพิ่ม 1 ช้อน', en: 'Three more teaspoons of honey, one more of sugar' },
        { th: 'น้ำผึ้งเพิ่ม 1 ช้อน น้ำตาลลด 3 ช้อน', en: 'One more teaspoon of honey, three fewer of sugar' },
      ],
      answer: 3,
      explain: { th: 'ความชัน −3 คือ s เปลี่ยน −3 เมื่อ h เพิ่ม 1 (A สลับบทบาท x กับ y)', en: 'The slope −3 is the change in s when h rises by 1. (A swaps the roles of x and y.)' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm5',
      q: { th: 'เวลาโหลดหน้าเว็บ `t = (4n + 15)/5` วินาที เมื่อมีรูป n รูป รูปแต่ละรูปทำให้เวลาโหลดเพิ่มกี่วินาที', en: 'A web page takes `t = (4n + 15)/5` seconds to load with n images. By how many seconds does each image increase the load time?' },
      choices: ['0.8', '4', '3', '1.25'],
      answer: 0,
      explain: { th: '`t = (4/5)n + 3` ความชัน 4/5 = 0.8 วินาที (4 ลืมหาร 5, 3 คือค่าคงที่, 1.25 กลับหัว)', en: '`t = (4/5)n + 3`, slope 4/5 = 0.8 s. (4 forgets the /5, 3 is the constant, 1.25 is upside down.)' },
      lesson: L('linear-models'),
      calc: { got: () => 4 / 5, want: 0.8 },
    },
    {
      id: 'lm6',
      q: { th: 'อุณหภูมิผิวรันเวย์ `T = 31 − 0.6h` °C เมื่อ h คือชั่วโมงหลัง 18:00 ใน 90 นาที อุณหภูมิลดลงกี่องศา', en: 'The runway surface temperature is `T = 31 − 0.6h` °C, where h is hours after 6 p.m. By how many degrees does it fall in 90 minutes?' },
      choices: ['54 °C', '0.6 °C', '0.9 °C', '1.5 °C'],
      answer: 2,
      explain: { th: '90 นาที = 1.5 ชม. → `0.6 × 1.5 = 0.9` °C (54 คือใช้ 90 เป็นชั่วโมง)', en: '90 minutes = 1.5 h → `0.6 × 1.5 = 0.9` °C. (54 treats 90 as hours.)' },
      lesson: L('linear-models'),
      calc: { got: () => 0.6 * (90 / 60), want: 0.9, tol: 1e-9 },
    },
    {
      id: 'lm7',
      q: { th: 'ค่าส่งพัสดุ `C = 45 + 18w` บาท สำหรับน้ำหนัก w kg ค่าส่งเพิ่ม 108 บาท สมนัยกับน้ำหนักเพิ่มกี่ kg', en: 'A courier charges `C = 45 + 18w` baht for w kg. An increase of 108 baht in the charge corresponds to how many more kg?' },
      choices: ['8.5', '1,944', '3.5', '2.4', NONE],
      answer: 4,
      explain: { th: '`Δw = 108/18 = 6` kg ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (8.5 คือ (108 + 45)/18 และ 3.5 คือ (108 − 45)/18 ซึ่งเอาค่าคงที่มาปนผิด · 1,944 คูณแทนหาร · 2.4 คือ 108/45 หารด้วยค่าคงที่แทนอัตรา)', en: '`Δw = 108/18 = 6` kg, which is not listed, so "None of the above". (8.5 is (108 + 45)/18 and 3.5 is (108 − 45)/18: the constant does not belong · 1,944 multiplies instead · 2.4 is 108/45, dividing by the fixed charge instead of the rate.)' },
      lesson: L('linear-models'),
      calc: { got: () => 108 / 18, want: 6 },
    },
    {
      id: 'lm8',
      q: { th: 'ระยะทางที่เหลือ `D = 840 − 280t` km หลังบิน t ชั่วโมง จุดตัดแกน t ที่ t = 3 หมายถึงอะไร', en: 'The distance remaining is `D = 840 − 280t` km after t hours of flight. What does the t-intercept, t = 3, mean?' },
      choices: [
        { th: 'เที่ยวบินใช้เวลา 3 ชั่วโมงจึงถึงปลายทาง', en: 'The flight takes 3 hours to reach its destination' },
        { th: 'เครื่องบินเร็ว 3 km/h', en: 'The aircraft flies at 3 km/h' },
        { th: 'เหลือระยะทาง 3 km', en: '3 km remain' },
        { th: 'ระยะทางหลังบิน 280 ชั่วโมง', en: 'The distance after 280 hours' },
      ],
      answer: 0,
      explain: { th: 'จุดตัดแกน t คือ D = 0 → ไม่มีระยะทางเหลือ = ถึงแล้ว ที่ `t = 840/280 = 3` ชั่วโมง', en: 'The t-intercept is D = 0 → no distance left = arrived, at `t = 840/280 = 3` hours.' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm9',
      q: { th: 'เชื้อเพลิงบนเครื่อง `F = 900 + 40m` kg เมื่อ m คือ **จำนวนนาทีที่ยังต้องบิน** เลข 900 หมายถึงอะไร', en: 'The fuel on board is `F = 900 + 40m` kg, where m is the number of **minutes of flight still to go**. What does 900 represent?' },
      choices: [
        { th: 'เชื้อเพลิงตอนออกเดินทาง', en: 'The fuel at departure' },
        { th: 'เชื้อเพลิงที่ใช้ต่อนาที', en: 'The fuel burned per minute' },
        { th: 'เชื้อเพลิงที่เหลือเมื่อเครื่องบินถึงปลายทาง', en: 'The fuel left when the aircraft arrives' },
        { th: 'จำนวนนาทีที่บิน', en: 'The number of minutes flown' },
      ],
      answer: 2,
      explain: { th: '900 คือค่าเมื่อ m = 0 คือ "เหลือเวลาบิน 0 นาที" = ถึงปลายทาง (40 คือเชื้อเพลิงต่อนาที, ตอนออกเดินทาง m มีค่ามาก)', en: '900 is the value at m = 0, "0 minutes still to go" = arrival. (40 is the burn per minute; at departure m is large.)' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm10',
      q: { th: 'กราฟกำไรรายวัน (y บาท) ของรถเข็นขายอาหารเทียบกับจำนวนจานที่ขาย (x) ผ่าน (0, −1,500) และ (50, 0) จุดตัดแกน y หมายถึงอะไร', en: 'A food cart\'s daily profit (y baht) against plates sold (x) passes through (0, −1,500) and (50, 0). What does the y-intercept represent?' },
      choices: [
        { th: 'ราคาขายต่อจาน', en: 'The price of a plate' },
        { th: 'ต้นทุนคงที่ต่อวันของรถเข็น', en: 'The cart\'s fixed daily costs' },
        { th: 'กำไรต่อจาน', en: 'The profit per plate' },
        { th: 'จำนวนจานที่ต้องขายเพื่อคุ้มทุน', en: 'The plates needed to break even' },
      ],
      answer: 1,
      explain: { th: 'ขาย 0 จาน กำไร −1,500 → ขาดทุนเท่าต้นทุนคงที่ต่อวัน (จุดคุ้มทุนคือจุดตัดแกน x ที่ 50 จาน)', en: '0 plates, profit −1,500 → a loss equal to the fixed daily costs. (Break-even is the x-intercept, 50 plates.)' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm11',
      q: { th: 'จากกราฟในข้อก่อน (ผ่าน (0, −1,500) และ (50, 0)) รถเข็นได้กำไรเพิ่มกี่บาทต่อจาน', en: 'For the same graph (through (0, −1,500) and (50, 0)), how much profit does each plate add?' },
      choices: ['50', '1,500', '0.033', '30'],
      answer: 3,
      explain: { th: 'ความชัน `(0 − (−1,500))/(50 − 0) = 30` บาทต่อจาน (0.033 คือกลับหัว)', en: 'Slope `(0 − (−1,500))/(50 − 0) = 30` baht per plate. (0.033 is upside down.)' },
      lesson: L('linear-models'),
      calc: { got: () => (0 - -1500) / (50 - 0), want: 30 },
    },
    {
      id: 'lm12',
      q: { th: '`2y − x = 10` ใช้หาปริมาณน้ำ y แกลลอนสำหรับปลา x ตัว ข้อใดต้องจริง\nI. ปลาเพิ่ม 1 ตัว ต้องเพิ่มน้ำ 0.5 แกลลอน\nII. น้ำเพิ่ม 1 แกลลอน รองรับปลาได้อีก 2 ตัว\nIII. ปลาเพิ่ม 1 ตัว ต้องเพิ่มน้ำ 2 แกลลอน', en: '`2y − x = 10` gives the water y, in gallons, for x fish. Which must be true?\nI. One more fish needs 0.5 gallon more.\nII. One more gallon supports 2 more fish.\nIII. One more fish needs 2 gallons more.' },
      choices: ['I only', 'II only', 'I and II only', 'I and III only'],
      answer: 2,
      explain: { th: '`y = 0.5x + 5` → I จริง · `x = 2y − 10` → II จริง · III สลับทิศ จึงผิด', en: '`y = 0.5x + 5` → I true · `x = 2y − 10` → II true · III has the direction reversed, false.' },
      lesson: L('linear-models'),
    },
    {
      id: 'lm13',
      q: { th: 'ขณะร่อนลง ความสูง `A = 35,000 − 1,800t` ฟุต หลัง t นาที ต้องใช้เวลากี่นาทีจึงลดความสูงลง 9,000 ฟุต', en: 'During descent the altitude is `A = 35,000 − 1,800t` ft after t minutes. How many minutes does it take to lose 9,000 ft?' },
      choices: ['16,200', '14.4', '0.2', '5'],
      answer: 3,
      explain: { th: '`Δt = 9,000/1,800 = 5` นาที (14.4 คือเวลาจนถึงความสูง 9,000 ฟุต ซึ่งเป็นคนละคำถาม, 0.2 กลับหัว)', en: '`Δt = 9,000/1,800 = 5` minutes. (14.4 is the time to reach an altitude of 9,000 ft, a different question; 0.2 is upside down.)' },
      lesson: L('linear-models'),
      calc: { got: () => 9000 / 1800, want: 5 },
    },
    {
      id: 'lm14',
      q: {
        th: 'อาหารบนเครื่องบินที่เก็บไว้ที่อุณหภูมิ c °C ยังปลอดภัยต่อการเสิร์ฟได้นาน `T = 60 − 3c` ชั่วโมง ตามแบบจำลองนี้ เลข 3 หมายถึงอะไร',
        en: 'In-flight meals stored at c °C stay safe to serve for `T = 60 − 3c` hours. According to the model, what does the 3 mean?',
      },
      choices: [
        { th: 'อุณหภูมิสูงขึ้น 3 °C อาหารหมดความปลอดภัยเร็วขึ้น 1 ชั่วโมง', en: 'Each 3 °C rise makes the meals unsafe 1 hour sooner' },
        { th: 'อุณหภูมิสูงขึ้น 1 °C อาหารหมดความปลอดภัยเร็วขึ้น 3 ชั่วโมง', en: 'Each 1 °C rise makes the meals unsafe 3 hours sooner' },
        { th: 'อุณหภูมิสูงขึ้น 1 °C อาหารปลอดภัยนานขึ้น 3 ชั่วโมง', en: 'Each 1 °C rise keeps the meals safe 3 hours longer' },
        { th: 'ที่ 0 °C อาหารปลอดภัยได้ 3 ชั่วโมง', en: 'At 0 °C the meals stay safe for 3 hours' },
      ],
      answer: 1,
      explain: {
        th: 'ความชัน −3 คือ T เปลี่ยน −3 ชั่วโมงเมื่อ c เพิ่ม 1 °C → อุ่นขึ้น 1 °C เวลาที่ปลอดภัยสั้นลง 3 ชั่วโมง คือเสียเร็วขึ้น 3 ชั่วโมง (ข้อแรกสลับบทบาท x กับ y · ข้อที่สามลืมเครื่องหมายลบ · ที่ 0 °C ได้ 60 ชั่วโมง ไม่ใช่ 3)',
        en: 'The slope −3 is the change in T, in hours, when c rises by 1 °C → each degree warmer cuts the safe time by 3 hours, i.e. the meals go bad 3 hours sooner. (The first choice swaps the roles of x and y · the third ignores the minus sign · at 0 °C the model gives 60 hours, not 3.)',
      },
      lesson: L('linear-models'),
    },
  ],
};

// ── Ch. 14 · Functions ─────────────────────────────────────────────────────

const functions: Lesson = {
  id: 'functions',
  title: { th: 'ฟังก์ชันและฟังก์ชันประกอบ (Functions)', en: 'Functions and composite functions' },
  summary: {
    th: 'f(x) คือเครื่องที่รับค่าเข้าแล้วให้ค่าออก อ่านค่าจากตารางและกราฟ ฟังก์ชันไม่นิยามเมื่อใด ฟังก์ชันประกอบ g(f(x)) ทำเครื่องในก่อนเสมอ คำตอบของ f(x) = k คือจุดตัดกับเส้นนอน และการเลือกกราฟให้ตรงกับสมการ',
    en: 'f(x) is a machine: a value goes in, a value comes out. Reading tables and graphs, when a function is undefined, composite functions g(f(x)) (inner machine first), solutions of f(x) = k as crossings with a horizontal line, and matching graphs to equations.',
  },
  minutes: 32,
  weight: { th: 'ข้อสอบ 2025: ข้อ 13 (ฟังก์ชันประกอบ) และข้อ 12 ก็เป็นการแทนค่าฟังก์ชัน', en: '2025 paper: Q13 (composite functions); Q12 is also function evaluation' },
  group: MATH.algebra,
  ref: PANDA(14),
  covers: [
    'P14:what-is-a-function',
    'P14:when-is-a-function-undefined',
    'P14:composite-functions',
    'P14:finding-the-solutions-to-a-function',
    'P14:identifying-function-graphs',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Function', th: 'ฟังก์ชัน (ค่าเข้าหนึ่งค่า → ค่าออกค่าเดียว)' },
        { en: 'Input / output', th: 'ค่าที่ใส่เข้า / ค่าที่ได้ออกมา' },
        { en: 'f(x) = y', th: 'ค่าออกของ f คือพิกัด y บนกราฟ' },
        { en: 'Undefined', th: 'ไม่นิยาม (เช่น ตัวส่วนเป็นศูนย์)' },
        { en: 'Domain', th: 'โดเมน: ค่า x ที่ใส่ได้', note: { th: 'เช่น √x ต้องมี x ≥ 0 และ 1/x ต้องมี x ≠ 0', en: 'e.g. √x needs x ≥ 0; 1/x needs x ≠ 0' } },
        { en: 'Range', th: 'เรนจ์: ค่าที่ออกมาได้' },
        { en: 'Composite function', th: 'ฟังก์ชันประกอบ `g(f(x))` หรือ `(g∘f)(x)`' },
        { en: 'Inverse function f⁻¹', th: 'ฟังก์ชันผกผัน (ย้อนกลับ)' },
        { en: 'Zeros / roots / x-intercepts', th: 'ราก / จุดตัดแกน x: ค่า x ที่ทำให้ f(x) = 0' },
        { en: 'Solution of f(x) = g(x)', th: 'คำตอบ = ค่า x ที่กราฟสองเส้นตัดกัน' },
        { en: 'Constant function', th: 'ฟังก์ชันคงตัว (y = k เป็นเส้นนอน)' },
        { en: 'Vertical-line test', th: 'การทดสอบด้วยเส้นตั้ง' },
        { en: 'Piecewise function', th: 'ฟังก์ชันที่นิยามเป็นช่วง ๆ' },
        { en: 'Maximum / minimum', th: 'ค่าสูงสุด / ต่ำสุด (จุดสูงสุด/ต่ำสุดบนกราฟ)' },
      ],
    },

    { kind: 'heading', text: { th: '1. ฟังก์ชันคืออะไร (What is a function)', en: '1. What is a function' } },
    {
      kind: 'text',
      body: {
        th: '**ฟังก์ชัน (function)** คือกฎที่จับคู่ค่าเข้า (input) หนึ่งค่ากับค่าออก (output) **หนึ่งค่า** เหมือนเครื่องจักรที่รับของเข้าไป แปลงตามกฎ แล้วส่งของออกมา เขียนว่า `f(x)` โดย x เป็นแค่ **ที่ว่างสำหรับใส่ค่า**\n\n`f(x) = x² − 4` แปลว่า "เอาค่าที่ใส่มายกกำลังสองแล้วลบ 4" ใส่อะไรก็ได้ แม้แต่นิพจน์:\n\n- `f(3) = 3² − 4 = 5`\n- `f(3x) = (3x)² − 4 = 9x² − 4` (**ใส่วงเล็บเสมอ** `(3x)² ≠ 3x²`)\n- `f(a − 1) = (a − 1)² − 4`\n\nแทนค่าหลายตัวแล้วบวกกัน เช่น `f(x) = 3^x + x`: `f(0) + f(1) + f(2) = (1 + 0) + (3 + 1) + (9 + 2) = 16` (จำว่า a⁰ = 1)\n\n**f(x) คือ y:** กราฟของ f คือจุด (x, f(x)) ทั้งหมด ดังนั้น\n\n- จุด (a, b) อยู่บนกราฟ ⇔ `f(a) = b` ใช้หาค่าคงที่ได้: `y = ax² + 1` ผ่าน (3, 19) → `19 = 9a + 1` → `a = 2`\n- จุดที่มีตัวแปร (m, m + 6) บน `y = x² + 2x` → `m + 6 = m² + 2m` → `m² + m − 6 = 0` → m = 2 หรือ −3 แล้วเลือกตามเงื่อนไขที่ให้ (เช่น m > 0 → m = 2)\n- `f(x) > 0` แปลว่ากราฟอยู่ **เหนือแกน x** · `f(x) > 5` แปลว่ากราฟอยู่เหนือเส้นนอน y = 5 · ค่าสูงสุดของ f คือจุดที่ **สูงที่สุด** บนกราฟ (อ่านโจทย์ดี ๆ ว่าถามค่า x หรือค่า y ของจุดนั้น)\n- `f(a) = f(3)` จากกราฟ: อ่านความสูงของกราฟที่ x = 3 แล้วลากเส้นนอนที่ความสูงนั้น จุดอื่นที่เส้นตัดกราฟคือค่า a ที่เป็นไปได้\n\n**ตาราง:** ถ้าถามว่าสูตรใดตรงกับตาราง ต้องทดสอบ **ทุกแถว** ถ้าสูตรมีค่าคงที่ไม่รู้ ให้แทน x = 0 ก่อน (มักได้ค่าคงที่ทันที) แล้วใช้อีกแถวหาตัวที่เหลือ\n\n**ฟังก์ชันคู่:** ถ้าสูตรมีแต่ x ยกกำลังคู่ (เช่น x² − 7 หรือ 2x⁴) จะได้ `f(−2) = f(2)` เพราะยกกำลังคู่แล้วเครื่องหมายหาย ส่วน x³ หรือ 5/x ให้ค่าเครื่องหมายตรงข้าม และ x + 1 ให้ค่าต่างกัน',
        en: 'A **function** is a rule that pairs each input with **exactly one** output, like a machine that takes something in, transforms it, and sends it out. We write `f(x)`, where x is only **a placeholder for the input**.\n\n`f(x) = x² − 4` means "square the input, then subtract 4". Any input works, even an expression:\n\n- `f(3) = 3² − 4 = 5`\n- `f(3x) = (3x)² − 4 = 9x² − 4` (**always use brackets**: `(3x)² ≠ 3x²`)\n- `f(a − 1) = (a − 1)² − 4`\n\nSumming several values, e.g. `f(x) = 3^x + x`: `f(0) + f(1) + f(2) = (1 + 0) + (3 + 1) + (9 + 2) = 16` (remember a⁰ = 1).\n\n**f(x) is y.** The graph of f is all the points (x, f(x)), so:\n\n- (a, b) is on the graph ⇔ `f(a) = b`. This finds constants: `y = ax² + 1` through (3, 19) → `19 = 9a + 1` → `a = 2`.\n- A point with variables, (m, m + 6) on `y = x² + 2x` → `m + 6 = m² + 2m` → `m² + m − 6 = 0` → m = 2 or −3, then pick using the given condition (m > 0 → m = 2).\n- `f(x) > 0` means the graph is **above the x-axis** · `f(x) > 5` means it is above the horizontal line y = 5 · the maximum of f is the **highest point** on the graph (read carefully: does it ask for that point\'s x or its y?).\n- `f(a) = f(3)` on a graph: read the height of the graph at x = 3, draw the horizontal line at that height, and the other places it meets the graph are the possible values of a.\n\n**Tables:** when asked which formula fits a table, test **every row**. If the formula has unknown constants, plug in x = 0 first (often giving a constant at once), then use another row.\n\n**Even functions:** if the formula has only even powers of x (like x² − 7 or 2x⁴), `f(−2) = f(2)`, because an even power removes the sign. x³ or 5/x give opposite values, and x + 1 gives different ones.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แทนค่าทั้งก้อนในวงเล็บ', en: 'Substitute the whole input, in brackets' },
      expr: 'f(x) = x² − 4  ⇒  f(□) = (□)² − 4',
      vars: [{ sym: '□', meaning: { th: 'อะไรก็ได้ที่ใส่เข้าไป (ตัวเลข ตัวแปร นิพจน์)', en: 'whatever goes in (a number, a letter, an expression)' } }],
    },
    { kind: 'formula', label: { th: 'จุดบนกราฟ', en: 'A point on the graph' }, expr: '(a, b) on the graph of f  ⇔  f(a) = b' },

    { kind: 'heading', text: { th: '2. ฟังก์ชันไม่นิยามเมื่อใด (When is a function undefined)', en: '2. When is a function undefined' } },
    {
      kind: 'text',
      body: {
        th: 'หารด้วยศูนย์ไม่ได้ ฟังก์ชันจึง **ไม่นิยามเมื่อตัวส่วนเป็นศูนย์** ตั้งตัวส่วน = 0 แล้วแก้\n\n`f(x) = 9/(x² − 8x + 16)` → `x² − 8x + 16 = (x − 4)² = 0` → ไม่นิยามที่ **x = 4**\n\nผลที่ตามมา: จุดที่มี x ทำให้ตัวส่วนเป็นศูนย์ **ไม่มีทางอยู่บนกราฟ** เช่น `y = (x + 3)/(x − 2)` จุดใดที่มี x = 2 ไม่อยู่บนกราฟ ส่วนจุดอื่นให้แทนตรวจทีละจุดอย่างระวังเครื่องหมาย เช่น (−1, −2/3): `2/(−3) = −2/3` อยู่บนกราฟ (ลบหารลบได้บวก ลบหารบวกได้ลบ)\n\nอีกกรณี (ในจำนวนจริง): **รากที่สองของจำนวนลบไม่นิยาม** `√(x + 5)` ใช้ได้เมื่อ `x ≥ −5` เท่านั้น ค่า x ที่ใส่ได้ทั้งหมดเรียกว่า **โดเมน (domain)**',
        en: 'You cannot divide by zero, so a function is **undefined where its denominator is zero**. Set the denominator to 0 and solve.\n\n`f(x) = 9/(x² − 8x + 16)` → `x² − 8x + 16 = (x − 4)² = 0` → undefined at **x = 4**.\n\nConsequence: a point whose x makes the denominator zero **can never be on the graph**. For `y = (x + 3)/(x − 2)`, no point with x = 2 is on the graph; check other points one by one, minding the signs, e.g. (−1, −2/3): `2/(−3) = −2/3`, so it is on the graph (negative over negative is positive, negative over positive is negative).\n\nAnother case (with real numbers): **the square root of a negative number is undefined**. `√(x + 5)` works only for `x ≥ −5`. The set of allowed inputs is the **domain**.',
      },
    },
    { kind: 'formula', label: { th: 'ไม่นิยามเมื่อ', en: 'Undefined when' }, expr: 'denominator = 0      √(expression) with expression < 0' },

    { kind: 'heading', text: { th: '3. ฟังก์ชันประกอบ (Composite functions)', en: '3. Composite functions' } },
    {
      kind: 'text',
      body: {
        th: '**ฟังก์ชันประกอบ (composite function)** `g(f(x))` หรือ `(g∘f)(x)` อ่านจากข้างในออกมา: เอา x ใส่ f ก่อน ได้ผลเท่าไรค่อยส่งต่อให้ g\n\nโดยทั่วไป `g(f(x)) ≠ f(g(x))` ลำดับสำคัญมาก และโจทย์ชอบให้หาผลต่างของทั้งสองแบบ\n\n**ซ้อนหลายชั้น:** ทำทีละชั้นจากในสุด เช่น f(x) = x − 3, g(x) = 2x และ `f(g(f(k))) = 9` → `f(k) = k − 3` → `g(k − 3) = 2k − 6` → `f(2k − 6) = 2k − 9 = 9` → k = 9 หรือย้อนจากนอกเข้าใน: f(?) = 9 → ? = 12 · g(?) = 12 → ? = 6 · f(k) = 6 → k = 9\n\n**ค่าที่ใส่เป็นนิพจน์:** ถ้าให้ `f(x + 3) = 4x` แล้วถาม f(10) ต้องหา x ที่ทำให้ `x + 3 = 10` คือ x = 7 แล้ว `f(10) = 4(7) = 28` (ห้ามแทน 10 ลงใน 4x ตรง ๆ)\n\n**ฟังก์ชันจากฟังก์ชัน:** `g(x) = f(x/2) − 5` → `g(8) = f(4) − 5` · `g(x) = f(3x + 1)` → `g(2) = f(7)`\n\n**ตาราง:** `f(g(2))` หา g(2) จากตารางก่อน แล้วเอาผลไปหาในแถวของ f · ถ้า `g(c) = 4` ให้หาในตาราง g ว่าค่าออก 4 มาจาก c ใด\n\n**ฟังก์ชันผกผัน:** `f⁻¹(k)` คือ "x ที่ทำให้ f(x) = k" ไม่ต้องหาสูตรผกผันทั้งตัว',
        en: 'A **composite function** `g(f(x))`, also written `(g∘f)(x)`, reads from the inside out: put x into f first, then feed the result into g.\n\nIn general `g(f(x)) ≠ f(g(x))`. Order matters, and the exam likes to ask for the difference between the two.\n\n**Several layers:** one layer at a time from the inside. With f(x) = x − 3, g(x) = 2x and `f(g(f(k))) = 9`: `f(k) = k − 3` → `g(k − 3) = 2k − 6` → `f(2k − 6) = 2k − 9 = 9` → k = 9. Or undo from the outside in: f(?) = 9 → ? = 12 · g(?) = 12 → ? = 6 · f(k) = 6 → k = 9.\n\n**An expression as the input:** given `f(x + 3) = 4x`, to find f(10) you need the x with `x + 3 = 10`, i.e. x = 7, so `f(10) = 4(7) = 28` (do not put 10 straight into 4x).\n\n**Functions built from functions:** `g(x) = f(x/2) − 5` → `g(8) = f(4) − 5` · `g(x) = f(3x + 1)` → `g(2) = f(7)`.\n\n**Tables:** for `f(g(2))`, read g(2) first, then look that value up in the f row · if `g(c) = 4`, search the g row for the output 4 to find c.\n\n**Inverse functions:** `f⁻¹(k)` means "the x for which f(x) = k". No need to find the whole inverse formula.',
      },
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
    { kind: 'formula', label: { th: 'ฟังก์ชันผกผันที่ค่าเดียว', en: 'The inverse at one value' }, expr: 'f⁻¹(k) = the x with f(x) = k' },

    { kind: 'heading', text: { th: '4. การหาคำตอบของฟังก์ชัน (Finding the solutions to a function)', en: '4. Finding the solutions to a function' } },
    {
      kind: 'text',
      body: {
        th: '**ราก (zeros, roots) = จุดตัดแกน x (x-intercepts) = คำตอบของ f(x) = 0** ทั้งหมดคือสิ่งเดียวกัน บนกราฟคือจุดที่กราฟ **ตัดแกน x** นับจำนวนครั้งที่ตัดได้ = จำนวนรากที่ต่างกัน\n\n**คำตอบของ f(x) = k** คือจุดที่กราฟตัดกับ **เส้นนอน y = k** (ค่าคงที่ก็คือฟังก์ชันที่ให้ค่าเดิมเสมอ กราฟจึงเป็นเส้นนอน) จำนวนจุดตัด = จำนวนคำตอบ และคำตอบคือพิกัด x ของจุดเหล่านั้น การหาราก (k = 0) ก็คือกรณีที่เส้นนอนคือแกน x\n\n**คำตอบของ f(x) = g(x)** คือค่า x ที่กราฟทั้งสอง **ตัดกัน** (ตรงนั้นค่า y ของทั้งสองเท่ากัน)\n\n**เลือก k ให้มีคำตอบเดียว:** วางเส้นนอนให้อยู่ **เหนือยอดสูงสุดเฉพาะที่** หรือ **ใต้จุดต่ำสุดเฉพาะที่** ของกราฟกำลังสาม เช่น `f(x) = x³ − 3x` มียอดที่ y = 2 และก้นที่ y = −2 → k > 2 หรือ k < −2 มีคำตอบเดียว −2 < k < 2 มีสามคำตอบ\n\n**รากกับตัวประกอบ:** รากที่ x = r ⇔ มีตัวประกอบ `(x − r)` ถ้ากราฟตัดแกน x ที่ 1 และ −3 สูตรต้องมี (x − 1) และ (x + 3) แล้วใช้ **จุดตัดแกน y** (แทน x = 0) แยกตัวเลือกที่เหลือ เช่น `(x − 1)(x + 3)²` ที่ x = 0 ได้ (−1) × 9 = −9 ส่วน `(x − 1)²(x + 3)` ได้ 1 × 3 = 3\n\n**เลื่อนกราฟขึ้นลง:** `g(x) = f(x) + c` คือยกกราฟขึ้น c หน่วย (ลงถ้า c < 0) ถ้า f(x) = 3x + 3 และ g(x) = f(x) − 6 แล้ว g(x) = 3x − 3 จุดตัดแกน x ย้ายจาก −1 ไป 1 หาจุดตัดแกน x ของ g ได้โดยตั้ง g(x) = 0',
        en: '**Zeros = roots = x-intercepts = solutions of f(x) = 0**: all the same thing. On the graph they are where it **crosses the x-axis**; the number of crossings is the number of distinct zeros.\n\n**Solutions of f(x) = k** are where the graph meets **the horizontal line y = k** (a constant is a function that always gives the same output, so its graph is horizontal). The number of crossings is the number of solutions, and the solutions are their x-coordinates. Finding zeros (k = 0) is just the case where that line is the x-axis.\n\n**Solutions of f(x) = g(x)** are the x-values where the two graphs **meet** (there both y-values are equal).\n\n**Choosing k for exactly one solution:** place the horizontal line **above the local peak** or **below the local dip** of a cubic. `f(x) = x³ − 3x` peaks at y = 2 and dips to y = −2, so k > 2 or k < −2 gives one solution and −2 < k < 2 gives three.\n\n**Zeros and factors:** a zero at x = r ⇔ a factor `(x − r)`. If the graph crosses the x-axis at 1 and −3, the formula needs (x − 1) and (x + 3); then use the **y-intercept** (put x = 0) to separate the remaining choices: `(x − 1)(x + 3)²` gives (−1) × 9 = −9 at x = 0, while `(x − 1)²(x + 3)` gives 1 × 3 = 3.\n\n**Shifting up or down:** `g(x) = f(x) + c` lifts the graph c units (down if c < 0). If f(x) = 3x + 3 and g(x) = f(x) − 6, then g(x) = 3x − 3, and the x-intercept moves from −1 to 1. Find g\'s x-intercept by setting g(x) = 0.',
      },
    },
    { kind: 'formula', label: { th: 'ราก จุดตัดแกน x และตัวประกอบ', en: 'Zeros, x-intercepts and factors' }, expr: 'zero {at} x = r  ⇔  f(r) = 0  ⇔  (x − r) is {a} factor' },
    { kind: 'formula', label: { th: 'จำนวนคำตอบจากกราฟ', en: 'Counting solutions on a graph' }, expr: 'f(x) = k : crossings with the line y = k\nf(x) = g(x) : crossings of the two graphs' },
    {
      kind: 'figure',
      id: 'ma2-roots',
      params: { k: 1 },
      caption: {
        th: 'เลื่อน k แล้วนับจุดสีเขียว: เส้นนอน y = k ตัดกราฟกี่จุด สมการ f(x) = k ก็มีกี่คำตอบ ลอง k = 2 จะเห็นเส้นแตะยอดพอดี (สองคำตอบ) และ k = 3 เหลือคำตอบเดียว',
        en: 'Move k and count the green dots: as many crossings of y = k as solutions of f(x) = k. Try k = 2, where the line just touches the peak (two solutions), and k = 3, where only one is left.',
      },
    },

    { kind: 'heading', text: { th: '5. การระบุกราฟของฟังก์ชัน (Identifying function graphs)', en: '5. Identifying function graphs' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์ "กราฟใดเป็นกราฟของ y = …" ไม่ต้องวาดทั้งเส้น หา **จุดที่แน่ใจว่าอยู่บนกราฟ** แล้วตัดตัวเลือกที่ไม่ผ่านจุดนั้น ตัวเลขที่ง่ายที่สุดคือ **x = 0** (ได้จุดตัดแกน y ทันที) และ x = 1\n\nเช่น `y = x³ − x² + 2x − 4` ที่ x = 0 ได้ y = −4 กราฟที่ถูกต้องต้องผ่าน (0, −4) ถ้ายังเหลือหลายรูป ลอง x = 1 ได้ y = −2\n\nเครื่องมือเสริม: จุดตัดแกน x (ราก) · เครื่องหมายของพจน์กำลังสูงสุด (x³ บวก → ปลายขวาขึ้น ปลายซ้ายลง)\n\n**การทดสอบด้วยเส้นตั้ง (vertical-line test):** กราฟจะเป็นฟังก์ชันของ x ได้ก็ต่อเมื่อ **เส้นตั้งทุกเส้นตัดกราฟไม่เกิน 1 จุด** เพราะ x หนึ่งค่าต้องให้ y ค่าเดียว วงกลมและพาราโบลานอน (x = y²) จึงไม่ใช่ฟังก์ชันของ x',
        en: '"Which graph shows y = …?" Do not draw it. Find **a point that must be on the graph** and eliminate every choice that misses it. The easiest inputs are **x = 0** (the y-intercept at once) and x = 1.\n\nFor `y = x³ − x² + 2x − 4`, x = 0 gives y = −4, so the right graph passes through (0, −4). If several graphs remain, try x = 1: y = −2.\n\nExtra tools: the x-intercepts (zeros) · the sign of the highest power (positive x³ → rises on the right, falls on the left).\n\n**The vertical-line test:** a graph is a function of x only if **every vertical line meets it at most once**, because each x must give a single y. Circles and sideways parabolas (x = y²) are not functions of x.',
      },
    },
    {
      kind: 'figure',
      id: 'ma2-vlt',
      params: { s: 1 },
      caption: {
        th: 'กด Play ให้เส้นตั้งกวาดผ่านกราฟ ถ้ามีตำแหน่งใดที่ตัดสองจุด (สีแดง) กราฟนั้นไม่ใช่ฟังก์ชัน ลองเทียบวงกลมกับพาราโบลา',
        en: 'Press Play and let the vertical line sweep across. If it ever hits two points (red), the graph is not a function. Compare the circle with the parabola.',
      },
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
      kind: 'example',
      q: { th: 'ถ้า `f(x + 2) = 5x − 1` และ `g(x) = 2x − 3` แล้ว f(g(4)) เท่ากับเท่าใด', en: 'If `f(x + 2) = 5x − 1` and `g(x) = 2x − 3`, what is f(g(4))?' },
      choices: ['24', '19', '14', '5', NONE],
      answer: 2,
      steps: [
        { th: 'ข้างในก่อน: `g(4) = 2(4) − 3 = 5` จึงต้องหา f(5)', en: 'Inside first: `g(4) = 2(4) − 3 = 5`, so we need f(5).' },
        { th: 'สูตรให้ f(x + 2) ต้องหา x ที่ทำให้ `x + 2 = 5` คือ x = 3', en: 'The rule is given for f(x + 2), so find the x with `x + 2 = 5`: x = 3.' },
        { th: '`f(5) = 5(3) − 1 = 14` ตอบ C', en: '`f(5) = 5(3) − 1 = 14`. Answer C.' },
        { th: 'ตัวลวง: 24 = 5(5) − 1 แทน 5 ลงไปตรง ๆ · 19 = 5(4) − 1 ข้ามฟังก์ชัน g · 5 คือหยุดแค่ g(4)', en: 'Traps: 24 = 5(5) − 1 puts 5 straight in · 19 = 5(4) − 1 skips g · 5 stops at g(4).' },
      ],
      calc: {
        got: () => {
          const g = (x: number) => 2 * x - 3;
          const fShifted = (x: number) => 5 * x - 1; // f(x + 2) = 5x − 1
          return fShifted(g(4) - 2);
        },
        want: 14,
      },
    },
    {
      kind: 'example',
      q: { th: 'ให้ `f(x) = x³ − 3x` ค่า k ใดทำให้สมการ f(x) = k มีคำตอบจำนวนจริงเพียงคำตอบเดียว', en: 'Let `f(x) = x³ − 3x`. For which value of k does f(x) = k have exactly one real solution?' },
      choices: ['0', '1', '3', '−1', NONE],
      answer: 2,
      steps: [
        { th: 'คำตอบของ f(x) = k คือจุดที่เส้นนอน y = k ตัดกราฟ', en: 'Solutions of f(x) = k are where the horizontal line y = k crosses the graph.' },
        { th: 'กราฟมียอดเฉพาะที่ที่ x = −1: `f(−1) = −1 + 3 = 2` และก้นที่ x = 1: `f(1) = 1 − 3 = −2`', en: 'The graph peaks at x = −1: `f(−1) = −1 + 3 = 2`, and dips at x = 1: `f(1) = 1 − 3 = −2`.' },
        { th: 'เส้นนอนระหว่าง −2 กับ 2 ตัดสามจุด (k = 0, 1, −1 จึงมีสามคำตอบ) เส้นที่สูงกว่า 2 ตัดจุดเดียว → k = 3 ตอบ C', en: 'A horizontal line between −2 and 2 crosses three times (so k = 0, 1, −1 give three solutions); above 2 it crosses once → k = 3. Answer C.' },
      ],
      calc: {
        got: () => {
          const f = (x: number) => x ** 3 - 3 * x;
          return [0, 1, 3, -1].find((k) => k > f(-1) || k < f(1)) ?? NaN;
        },
        want: 3,
      },
    },
    {
      kind: 'example',
      q: { th: 'กราฟของ f ตัดแกน x ที่ −2 และ 4 และตัดแกน y ที่ −32 ข้อใดอาจเป็นสูตรของ f', en: 'The graph of f has x-intercepts at −2 and 4 and a y-intercept at −32. Which could define f?' },
      choices: ['f(x) = (x + 2)(x − 4)²', 'f(x) = (x − 2)(x + 4)²', 'f(x) = (x + 2)²(x − 4)', 'f(x) = 2(x + 2)²(x − 4)', NONE],
      answer: 3,
      steps: [
        { th: 'รากที่ −2 และ 4 → ต้องมีตัวประกอบ (x + 2) และ (x − 4) ตัด B ทิ้ง (มีราก 2 และ −4)', en: 'Zeros at −2 and 4 → factors (x + 2) and (x − 4). B is out (its zeros are 2 and −4).' },
        { th: 'ใช้จุดตัดแกน y แทน x = 0: A → `2 × 16 = 32` · C → `4 × (−4) = −16` · D → `2 × 4 × (−4) = −32` ✓', en: 'Use the y-intercept, x = 0: A → `2 × 16 = 32` · C → `4 × (−4) = −16` · D → `2 × 4 × (−4) = −32` ✓.' },
        { th: 'ตอบ D (B ก็ให้ −32 ที่ x = 0 แต่รากผิด จึงต้องตรวจทั้งสองเงื่อนไข)', en: 'Answer D. (B also gives −32 at x = 0 but has the wrong zeros, so check both conditions.)' },
      ],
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
      kind: 'check',
      q: { th: 'ถ้า `f(x) = 2x² − 3` แล้ว f(3a) คือข้อใด', en: 'If `f(x) = 2x² − 3`, what is f(3a)?' },
      choices: ['6a² − 3', '36a² − 3', '9a² − 3', '6a² − 9', '18a² − 3'],
      answer: 4,
      why: { th: 'ใส่ 3a ในวงเล็บแทน x: `2(3a)² − 3 = 2 · 9a² − 3 = 18a² − 3` (6a² − 3 คือลืมยกกำลัง 3 · 36a² − 3 คือยกกำลังสองทั้ง 2 · 3a · 9a² − 3 ลืมคูณ 2 · 6a² − 9 คือ 3f(a) ซึ่งไม่ใช่ f(3a))', en: 'Put 3a in brackets for x: `2(3a)² − 3 = 2 · 9a² − 3 = 18a² − 3`. (6a² − 3 forgets to square the 3 · 36a² − 3 squares 2 · 3a · 9a² − 3 loses the 2 · 6a² − 9 is 3f(a), not f(3a).)' },
    },
    {
      kind: 'check',
      q: { th: 'ฟังก์ชัน `h(x) = 7/(x² + 6x + 9)` ไม่นิยามที่ x เท่าใด', en: 'For what value of x is `h(x) = 7/(x² + 6x + 9)` undefined?' },
      choices: ['3', '0', '−3', '9'],
      answer: 2,
      why: { th: 'ตัวส่วน `x² + 6x + 9 = (x + 3)² = 0` → x = −3 (3 คือลืมเครื่องหมาย)', en: 'Denominator `x² + 6x + 9 = (x + 3)² = 0` → x = −3. (3 drops the sign.)' },
      calc: { got: () => -6 / 2, want: -3 },
    },
    {
      kind: 'check',
      q: { th: 'จุด (2, k) อยู่บนกราฟของ `y = 3x² − 5x + 1` k เท่ากับเท่าใด', en: 'The point (2, k) is on the graph of `y = 3x² − 5x + 1`. What is k?' },
      choices: ['23', '3', '−1', '7'],
      answer: 1,
      why: { th: 'จุดบนกราฟ → แทน x = 2: `3(4) − 10 + 1 = 3`', en: 'A point on the graph → put x = 2: `3(4) − 10 + 1 = 3`.' },
      calc: { got: () => 3 * 2 ** 2 - 5 * 2 + 1, want: 3 },
    },
    {
      kind: 'check',
      q: { th: 'ข้อใด **ไม่ใช่** กราฟของฟังก์ชันของ x', en: 'Which of these is **not** the graph of a function of x?' },
      choices: [
        { th: 'เส้นตรง y = 2x', en: 'The line y = 2x' },
        { th: 'พาราโบลา y = x²', en: 'The parabola y = x²' },
        { th: 'เส้นนอน y = 4', en: 'The horizontal line y = 4' },
        { th: 'วงกลม x² + y² = 9', en: 'The circle x² + y² = 9' },
      ],
      answer: 3,
      why: { th: 'เส้นตั้ง x = 0 ตัดวงกลมที่ (0, 3) และ (0, −3) สองจุด → x เดียวให้ y สองค่า ไม่ผ่านการทดสอบด้วยเส้นตั้ง', en: 'The vertical line x = 0 meets the circle at (0, 3) and (0, −3): one x, two y\'s. It fails the vertical-line test.' },
    },
    {
      kind: 'check',
      q: { th: 'จุดใด **ไม่** อยู่บนกราฟของ `y = (x + 2)/(x − 3)`', en: 'Which point is **not** on the graph of `y = (x + 2)/(x − 3)`?' },
      choices: ['(−2, 0)', '(3, 5)', '(4, 6)', '(2, −4)'],
      answer: 1,
      why: { th: 'x = 3 ทำให้ตัวส่วนเป็นศูนย์ ฟังก์ชันไม่นิยาม จุดที่มี x = 3 จึงอยู่บนกราฟไม่ได้ ส่วนจุดอื่นตรวจแล้วจริง: 0/(−5) = 0, 6/1 = 6, 4/(−1) = −4', en: 'x = 3 makes the denominator zero, so no point with x = 3 can be on the graph. The others check out: 0/(−5) = 0, 6/1 = 6, 4/(−1) = −4.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**กับดักที่เจอบ่อย**\n- แทนค่าโดยไม่ใส่วงเล็บ: `f(2x)` ของ x² คือ `(2x)² = 4x²` ไม่ใช่ 2x²\n- ฟังก์ชันประกอบทำกลับลำดับ: `f(g(x))` ทำ **g ก่อน**\n- `f(x + 3) = 4x` แล้วแทน 10 ลงใน 4x ตรง ๆ ต้องหา x ที่ทำให้ x + 3 = 10 ก่อน\n- คำถามจากกราฟ: ถามค่า x ของจุดสูงสุด อย่าตอบค่า y\n- จุดที่ทำให้ตัวส่วนเป็นศูนย์ไม่มีทางอยู่บนกราฟ\n\n**ทางลัด:** เขียนค่าตรงกลางไว้เสมอ เช่น "f(2) = 2" ก่อนส่งต่อ ข้อสอบจับเวลาเร็ว การคิดในหัวสองชั้นพร้อมกันคือที่มาของคำตอบผิด ข้อเลือกกราฟให้แทน x = 0 ก่อน ข้อนับคำตอบให้นึกถึงเส้นนอน y = k',
        en: '**Common traps**\n- Substituting without brackets: for x², `f(2x)` is `(2x)² = 4x²`, not 2x².\n- Running a composite in the wrong order: `f(g(x))` does **g first**.\n- Given `f(x + 3) = 4x`, putting 10 straight into 4x. First find the x that makes x + 3 = 10.\n- Graph questions: if it asks for the x of the highest point, do not give its y.\n- A point that makes the denominator zero can never be on the graph.\n\n**Fastest route:** always write the middle value down ("f(2) = 2") before passing it on. Holding two layers in your head under time pressure is where wrong answers come from. For "which graph", plug in x = 0 first; for "how many solutions", picture the horizontal line y = k.',
      },
    },
    { kind: 'see', to: L('lines'), label: { th: 'ฟังก์ชันเชิงเส้น: เส้นตรง', en: 'Linear functions: lines' } },
    { kind: 'see', to: L('quadratics'), label: { th: 'ฟังก์ชันกำลังสอง: ราก จุดยอด', en: 'Quadratic functions: roots and vertex' } },
    { kind: 'see', to: L('absolute-value'), label: { th: 'ฟังก์ชันค่าสัมบูรณ์ (ข้อสอบ 2025 ข้อ 12)', en: 'Absolute-value functions (2025 paper, Q12)' } },
    { kind: 'see', to: L('synthetic-division'), label: { th: 'ทฤษฎีบทเศษเหลือและตัวประกอบของพหุนาม', en: 'Remainder theorem and polynomial factors' } },
  ],
  quiz: [
    {
      id: 'fn1',
      q: { th: 'ตารางแสดงจุดบนกราฟของ f: (0, 5), (1, 7), (2, 11) ข้อใดอาจเป็น f(x)', en: 'A table shows points on the graph of f: (0, 5), (1, 7), (2, 11). Which could be f(x)?' },
      choices: ['f(x) = 2x + 5', 'f(x) = x² + 5', 'f(x) = 2ˣ + 4', 'f(x) = x² + x + 5'],
      answer: 3,
      explain: { th: 'ต้องตรงทุกแถว: x² + x + 5 → 5, 7, 11 ✓ · 2x + 5 → x = 2 ได้ 9 ✗ · x² + 5 → x = 1 ได้ 6 ✗ · 2ˣ + 4 → x = 1 ได้ 6 ✗', en: 'It must fit every row: x² + x + 5 → 5, 7, 11 ✓ · 2x + 5 gives 9 at x = 2 ✗ · x² + 5 gives 6 at x = 1 ✗ · 2ˣ + 4 gives 6 at x = 1 ✗.' },
      lesson: L('functions'),
    },
    {
      id: 'fn2',
      q: { th: 'ถ้า `f(x) = (x − 1)^x` แล้ว f(2) + f(3) + f(4) เท่ากับเท่าใด', en: 'If `f(x) = (x − 1)^x`, what is f(2) + f(3) + f(4)?' },
      choices: ['14', '90', '36', '98'],
      answer: 1,
      explain: { th: '`f(2) = 1² = 1`, `f(3) = 2³ = 8`, `f(4) = 3⁴ = 81` รวม 90 (14 = 1 + 4 + 9 คือยกกำลังสองหมด)', en: '`f(2) = 1² = 1`, `f(3) = 2³ = 8`, `f(4) = 3⁴ = 81`; total 90. (14 = 1 + 4 + 9 squares everything.)' },
      lesson: L('functions'),
      calc: { got: () => [2, 3, 4].reduce((s, x) => s + (x - 1) ** x, 0), want: 90 },
    },
    {
      id: 'fn3',
      q: { th: 'ให้ `f(x) = 4x − 1` และ `g(x) = f(3x) + 2` g(5) เท่ากับเท่าใด', en: 'Let `f(x) = 4x − 1` and `g(x) = f(3x) + 2`. What is g(5)?' },
      choices: ['59', '21', '61', '19'],
      answer: 2,
      explain: { th: '`g(5) = f(15) + 2 = (60 − 1) + 2 = 61` (59 ลืมบวก 2, 21 คือ f(5) + 2, 19 คือ f(5))', en: '`g(5) = f(15) + 2 = (60 − 1) + 2 = 61`. (59 forgets the +2, 21 is f(5) + 2, 19 is f(5).)' },
      lesson: L('functions'),
      calc: { got: () => { const f = (x: number) => 4 * x - 1; return f(3 * 5) + 2; }, want: 61 },
    },
    {
      id: 'fn4',
      q: { th: 'ถ้า `f(x) = (20 − x²)/x` สำหรับ x ≠ 0 แล้ว f(−4) เท่ากับเท่าใด', en: 'If `f(x) = (20 − x²)/x` for x ≠ 0, what is f(−4)?' },
      choices: ['−1', '1', '−9', '9'],
      answer: 0,
      explain: { th: '`(20 − (−4)²)/(−4) = (20 − 16)/(−4) = −1` (−9 คือคิด (−4)² เป็น −16)', en: '`(20 − (−4)²)/(−4) = (20 − 16)/(−4) = −1`. (−9 treats (−4)² as −16.)' },
      lesson: L('functions'),
      calc: { got: () => (20 - (-4) ** 2) / -4, want: -1 },
    },
    {
      id: 'fn5',
      q: { th: 'ตาราง: x = 1, 2, 3, 4 มี f(x) = 3, 4, 1, 2 และ g(x) = 3, 1, 4, 2 ตามลำดับ f(g(3)) เท่ากับเท่าใด', en: 'A table gives, for x = 1, 2, 3, 4: f(x) = 3, 4, 1, 2 and g(x) = 3, 1, 4, 2. What is f(g(3))?' },
      choices: ['1', '4', '3', '2'],
      answer: 3,
      explain: { th: 'ข้างในก่อน: g(3) = 4 แล้ว f(4) = 2 (1 คือ f(3), 4 คือหยุดแค่ g(3), 3 คือทำกลับลำดับ g(f(3)) = g(1) = 3)', en: 'Inside first: g(3) = 4, then f(4) = 2. (1 is f(3), 4 stops at g(3), 3 is the reverse order g(f(3)) = g(1) = 3.)' },
      lesson: L('functions'),
      calc: {
        got: () => {
          const f: Record<number, number> = { 1: 3, 2: 4, 3: 1, 4: 2 };
          const g: Record<number, number> = { 1: 3, 2: 1, 3: 4, 4: 2 };
          return f[g[3]!]!;
        },
        want: 2,
      },
    },
    {
      id: 'fn6',
      q: { th: 'ให้ `f(x) = 2x + 1` และ `g(x) = x²` ถ้า g(f(k)) = 49 และ k > 0 แล้ว k เท่ากับเท่าใด', en: 'Let `f(x) = 2x + 1` and `g(x) = x²`. If g(f(k)) = 49 and k > 0, what is k?' },
      choices: ['24', '3', '−4', '6'],
      answer: 1,
      explain: { th: '`(2k + 1)² = 49` → `2k + 1 = ±7` → k = 3 หรือ −4 เลือก k > 0 ได้ 3 (24 คือ 2k + 1 = 49 ลืมถอดราก)', en: '`(2k + 1)² = 49` → `2k + 1 = ±7` → k = 3 or −4; k > 0 gives 3. (24 solves 2k + 1 = 49, forgetting the root.)' },
      lesson: L('functions'),
      calc: { got: () => (Math.sqrt(49) - 1) / 2, want: 3 },
    },
    {
      id: 'fn7',
      q: { th: 'ให้ `f(x) = √(x + 7)` สำหรับ x ≥ −7 ข้อใดเท่ากับ f(29) − f(9)', en: 'Let `f(x) = √(x + 7)` for x ≥ −7. Which is equal to f(29) − f(9)?' },
      choices: ['f(20)', 'f(2)', 'f(−3)', 'f(13)'],
      answer: 2,
      explain: { th: '`f(29) − f(9) = √36 − √16 = 6 − 4 = 2` และ `f(−3) = √4 = 2` ✓ (f(20) คือ √27 ซึ่งมาจากลบค่าที่ใส่ก่อน, f(2) = 3)', en: '`f(29) − f(9) = √36 − √16 = 6 − 4 = 2`, and `f(−3) = √4 = 2` ✓. (f(20) = √27 subtracts the inputs instead; f(2) = 3.)' },
      lesson: L('functions'),
    },
    {
      id: 'fn8',
      q: { th: 'ถ้า `f(x) = −2x + 9` และ `(1/3)f(a) = 7` แล้ว a เท่ากับเท่าใด', en: 'If `f(x) = −2x + 9` and `(1/3)f(a) = 7`, what is a?' },
      choices: ['6', '1', '−6', '15'],
      answer: 2,
      explain: { th: '`f(a) = 21` → `−2a + 9 = 21` → `a = −6` (1 มาจากลืมคูณ 3: −2a + 9 = 7, ส่วน 6 คือผิดเครื่องหมาย)', en: '`f(a) = 21` → `−2a + 9 = 21` → `a = −6`. (1 forgets to multiply by 3: −2a + 9 = 7; 6 is a sign slip.)' },
      lesson: L('functions'),
      calc: { got: () => (3 * 7 - 9) / -2, want: -6 },
    },
    {
      id: 'fn9',
      q: { th: 'ฟังก์ชัน `f(x) = x³ − x² − 6x` มีรากที่ต่างกันกี่ราก', en: 'How many distinct zeros does `f(x) = x³ − x² − 6x` have?' },
      choices: ['1', '2', '6', '0', '3'],
      answer: 4,
      explain: { th: '`x(x² − x − 6) = x(x − 3)(x + 2)` → รากคือ 0, 3, −2 รวม 3 ราก (2 คือลืมราก x = 0 ที่ดึงออกมา)', en: '`x(x² − x − 6) = x(x − 3)(x + 2)` → zeros 0, 3, −2: three. (2 forgets the zero x = 0 you factored out.)' },
      lesson: L('functions'),
      calc: { got: () => 1 + ((-1) ** 2 - 4 * 1 * -6 > 0 ? 2 : 0), want: 3 },
    },
    {
      id: 'fn10',
      q: { th: 'ให้ `f(x) = x² − 4x` และ `g(x) = 2x − 9` สมการ f(x) = g(x) มีกี่คำตอบ', en: 'Let `f(x) = x² − 4x` and `g(x) = 2x − 9`. How many solutions does f(x) = g(x) have?' },
      choices: ['1', '0', '2', '3'],
      answer: 0,
      explain: { th: '`x² − 4x = 2x − 9` → `x² − 6x + 9 = (x − 3)² = 0` → x = 3 คำตอบเดียว (เส้นตรงสัมผัสพาราโบลาพอดี)', en: '`x² − 4x = 2x − 9` → `x² − 6x + 9 = (x − 3)² = 0` → x = 3 only: the line just touches the parabola.' },
      lesson: L('functions'),
      calc: { got: () => { const d = 6 ** 2 - 4 * 9; return d > 0 ? 2 : d === 0 ? 1 : 0; }, want: 1 },
    },
    {
      id: 'fn11',
      q: { th: 'กราฟของ `y = ax² − 5` ผ่านจุด (2, 7) a เท่ากับเท่าใด', en: 'The graph of `y = ax² − 5` passes through (2, 7). What is a?' },
      choices: ['3', '0.5', '−3', '1'],
      answer: 0,
      explain: { th: '`7 = 4a − 5` → `4a = 12` → `a = 3` (0.5 มาจาก 4a = 7 − 5)', en: '`7 = 4a − 5` → `4a = 12` → `a = 3`. (0.5 comes from 4a = 7 − 5.)' },
      lesson: L('functions'),
      calc: { got: () => (7 + 5) / 2 ** 2, want: 3 },
    },
    {
      id: 'fn12',
      q: { th: 'กราฟของ `y = x² − 2x + 4` ผ่านจุด (m, m + 4) และ m > 0 m เท่ากับเท่าใด', en: 'The graph of `y = x² − 2x + 4` contains the point (m, m + 4), where m > 0. What is m?' },
      choices: ['3', '4', '0', '−3'],
      answer: 0,
      explain: { th: '`m + 4 = m² − 2m + 4` → `m² − 3m = 0` → m = 0 หรือ 3 เงื่อนไข m > 0 จึงได้ 3', en: '`m + 4 = m² − 2m + 4` → `m² − 3m = 0` → m = 0 or 3; m > 0 gives 3.' },
      lesson: L('functions'),
      calc: { got: () => (2 + 1) / 1, want: 3 },
    },
    {
      id: 'fn13',
      q: { th: 'จุดใดอยู่บนกราฟของ `y = x³ − 4x² + x + 6`', en: 'Which point lies on the graph of `y = x³ − 4x² + x + 6`?' },
      choices: ['(0, −6)', '(1, 3)', '(−1, 2)', '(3, 1)', NONE],
      answer: 4,
      explain: { th: 'แทนค่า x ของแต่ละจุด: x = 0 ได้ 6 ไม่ใช่ −6 · x = 1 ได้ `1 − 4 + 1 + 6 = 4` ไม่ใช่ 3 · x = −1 ได้ `−1 − 4 − 1 + 6 = 0` ไม่ใช่ 2 · x = 3 ได้ `27 − 36 + 3 + 6 = 0` ไม่ใช่ 1 ไม่มีจุดใดอยู่บนกราฟ จึงตอบ "ไม่มีข้อใดถูก" (จุดบนกราฟจริงเช่น (0, 6), (1, 4), (−1, 0), (2, 0), (3, 0))', en: 'Put in each x: x = 0 gives 6, not −6 · x = 1 gives `1 − 4 + 1 + 6 = 4`, not 3 · x = −1 gives `−1 − 4 − 1 + 6 = 0`, not 2 · x = 3 gives `27 − 36 + 3 + 6 = 0`, not 1. None is on the graph, so "None of the above". (Points that are on it: (0, 6), (1, 4), (−1, 0), (2, 0), (3, 0).)' },
      lesson: L('functions'),
    },
    {
      id: 'fn14',
      q: { th: 'กราฟของ f ตัดแกน x ที่ −1 และ 3 และตัดแกน y ที่ 6 ข้อใดอาจเป็น f(x)', en: 'The graph of f has x-intercepts at −1 and 3 and a y-intercept at 6. Which could be f(x)?' },
      choices: ['f(x) = (x + 1)(x − 3)', 'f(x) = −2(x + 1)(x − 3)', 'f(x) = 2(x + 1)(x − 3)', 'f(x) = −2(x − 1)(x + 3)'],
      answer: 1,
      explain: { th: 'รากถูกต้องต้องมี (x + 1)(x − 3) ตัด D · แทน x = 0: A ได้ −3, B ได้ −2(1)(−3) = 6 ✓, C ได้ −6', en: 'The right zeros need (x + 1)(x − 3), so D is out · at x = 0: A gives −3, B gives −2(1)(−3) = 6 ✓, C gives −6.' },
      lesson: L('functions'),
    },
    {
      id: 'fn15',
      q: { th: 'ให้ `f(x) = x³` และ `g(x) = 4x + k` ค่า k ใดทำให้ f(x) = g(x) มีสามคำตอบ', en: 'Let `f(x) = x³` and `g(x) = 4x + k`. For which value of k does f(x) = g(x) have three solutions?' },
      choices: ['4', '−5', '10', '0'],
      answer: 3,
      explain: { th: '`x³ − 4x = k` · k = 0: `x(x − 2)(x + 2) = 0` → x = 0, 2, −2 สามคำตอบ ✓ กราฟ x³ − 4x มียอดสูงสุดเฉพาะที่ประมาณ 3.08 และต่ำสุดประมาณ −3.08 จึงมีสามคำตอบเมื่อ −3.08 < k < 3.08 เท่านั้น ค่า 4, −5, 10 อยู่นอกช่วงได้คำตอบเดียว', en: '`x³ − 4x = k` · k = 0: `x(x − 2)(x + 2) = 0` → x = 0, 2, −2, three ✓. x³ − 4x peaks near 3.08 and dips near −3.08, so three solutions need −3.08 < k < 3.08; 4, −5 and 10 lie outside and give one.' },
      lesson: L('functions'),
      calc: { got: () => [4, -5, 10, 0].find((k) => Math.abs(k) < 16 / (3 * Math.sqrt(3))) ?? NaN, want: 0 },
    },
    {
      id: 'fn16',
      q: { th: 'ค่า x ใดทำให้ `k(x) = √(2x − 6)` ไม่นิยาม (ในจำนวนจริง)', en: 'For which value of x is `k(x) = √(2x − 6)` undefined (in the real numbers)?' },
      choices: ['3', '5', '2', '7.5'],
      answer: 2,
      explain: { th: 'ต้องมี `2x − 6 ≥ 0` → `x ≥ 3` · x = 2 ได้ √(−2) ไม่นิยาม (x = 3 ได้ √0 = 0 ใช้ได้)', en: 'Need `2x − 6 ≥ 0` → `x ≥ 3` · x = 2 gives √(−2), undefined. (x = 3 gives √0 = 0, which is fine.)' },
      lesson: L('functions'),
      calc: { got: () => [3, 5, 2, 7.5].find((x) => 2 * x - 6 < 0) ?? NaN, want: 2 },
    },
    {
      id: 'fn17',
      q: { th: 'ถ้า `f(x) = x³` ค่า c ใดต่อไปนี้ทำให้ `f(c) < c`', en: 'If `f(x) = x³`, for which of the following values of c is `f(c) < c`?' },
      choices: ['1', '2', '−1/2', '3/2', '−2'],
      answer: 4,
      explain: {
        th: 'ทดสอบทีละค่า: 1 → 1 < 1 เท็จ · 2 → 8 < 2 เท็จ · −1/2 → −1/8 < −1/2 เท็จ (−0.125 อยู่ทางขวาของ −0.5) · 3/2 → 27/8 < 3/2 เท็จ · −2 → −8 < −2 จริง ✓ (c³ < c เมื่อ c < −1 หรือ 0 < c < 1 จำนวนลบที่ยกกำลังสามจะยิ่งติดลบมากขึ้นถ้า |c| > 1)',
        en: 'Test each value: 1 → 1 < 1 false · 2 → 8 < 2 false · −1/2 → −1/8 < −1/2 false (−0.125 is to the right of −0.5) · 3/2 → 27/8 < 3/2 false · −2 → −8 < −2 true ✓. (c³ < c when c < −1 or 0 < c < 1: cubing a negative with |c| > 1 makes it more negative.)',
      },
      lesson: L('functions'),
      calc: { got: () => [1, 2, -0.5, 1.5, -2].find((c) => c ** 3 < c) ?? NaN, want: -2 },
    },
  ],
};

export const algebra2: Lesson[] = [inequalities, wordProblems, lines, linearModels, functions];
