import type { Lesson } from '../../../types';
import { MATH, NONE, PANDA } from './groups';

// Tang · Mathematics · Algebra III: The College Panda SAT Math, chapters 15–18.
// The book decided what to cover; every explanation, example and number here
// is written fresh for this site, except the real 2025-exam items carried over
// from the old quadratics and absolute-value lessons. One lesson per chapter,
// one heading per book subsection, in the book's order.

const L = (id: string) => `tang/math/${id}`;

// ── Ch. 15 · Quadratics ────────────────────────────────────────────────────

const quadratics: Lesson = {
  id: 'quadratics',
  title: { th: 'สมการกำลังสอง (Quadratics)', en: 'Quadratics' },
  summary: {
    th: 'หารากด้วยการแยกตัวประกอบและสูตร ผลบวก-ผลคูณราก ทำเป็นกำลังสองสมบูรณ์ จุดยอดและรูปจุดยอด ดิสคริมิแนนต์บอกจำนวนคำตอบ จุดตัดพาราโบลากับเส้นตรง และโจทย์ค่าสูงสุด-ต่ำสุด',
    en: 'Finding roots by factoring and by formula, sum and product of roots, completing the square, the vertex and vertex form, what the discriminant tells you, parabola–line intersections, and maximum/minimum models.',
  },
  minutes: 40,
  weight: { th: 'ข้อสอบ 2025: ข้อ 1 (และข้อ 4, 11 ใช้ผลคูณพิเศษ)', en: '2025 paper: Q1 (Q4 and Q11 use special products)' },
  group: MATH.algebra,
  ref: PANDA(15),
  covers: ['P15:tactics-for-finding-the-roots', 'P15:completing-the-square', 'P15:the-vertex-and-vertex-form', 'P15:the-discriminant', 'P15:quadratic-models'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Quadratic (function / equation)', th: 'ฟังก์ชัน/สมการกำลังสอง', note: { th: '`ax² + bx + c` เมื่อ a ≠ 0 กำลังสูงสุดของ x คือ 2', en: '`ax² + bx + c` with a ≠ 0; the highest power of x is 2' } },
        { en: 'Parabola', th: 'พาราโบลา (กราฟรูปตัว U)' },
        { en: 'Root / zero / solution / x-intercept', th: 'ราก / ค่าศูนย์ / คำตอบ / จุดตัดแกน x', note: { th: 'ทั้งสี่คำหมายถึงสิ่งเดียวกัน: ค่า x ที่ทำให้ y = 0', en: 'All four mean the same thing: the x that makes y = 0' } },
        { en: 'Factor (verb)', th: 'แยกตัวประกอบ' },
        { en: 'Quadratic formula', th: 'สูตรคำตอบสมการกำลังสอง' },
        { en: 'Coefficient / constant term', th: 'สัมประสิทธิ์ (a, b) / พจน์ค่าคงที่ (c)' },
        { en: 'Vertex', th: 'จุดยอด (จุดต่ำสุดหรือสูงสุดของพาราโบลา)' },
        { en: 'Axis of symmetry', th: 'แกนสมมาตร (เส้นตั้ง x = h ผ่านจุดยอด)' },
        { en: 'Standard / factored / vertex form', th: 'รูปมาตรฐาน / รูปแยกตัวประกอบ / รูปจุดยอด' },
        { en: 'Completing the square', th: 'การทำเป็นกำลังสองสมบูรณ์' },
        { en: 'Discriminant', th: 'ดิสคริมิแนนต์ `D = b² − 4ac`' },
        { en: 'Real / imaginary (complex) roots', th: 'รากจริง / รากจินตภาพ (เชิงซ้อน)' },
        { en: 'Double (repeated) root', th: 'รากซ้ำ' },
        { en: 'Maximum / minimum value', th: 'ค่าสูงสุด / ค่าต่ำสุด' },
        { en: 'Tangent (to the x-axis)', th: 'สัมผัส (แกน x) แตะจุดเดียว' },
      ],
    },

    { kind: 'heading', text: { th: '1. วิธีหาราก (Tactics for finding the roots)', en: '1. Tactics for finding the roots' } },
    {
      kind: 'text',
      body: {
        th: '**ฟังก์ชันกำลังสอง (quadratic)** คือ `f(x) = ax² + bx + c` เมื่อ a ≠ 0 กราฟเป็น **พาราโบลา (parabola)** ส่วน **ราก (root)** คือค่า x ที่ทำให้ f(x) = 0 ข้อสอบอาจเรียกว่า zero, solution หรือ x-intercept ก็ได้ ความหมายเดียวกันหมด และในกราฟคือจุดที่พาราโบลาตัดแกน x\n\n**ก่อนหาราก ต้องย้ายทุกอย่างไปข้างเดียวให้อีกข้างเป็น 0 ก่อนเสมอ** เช่น `3x² + 4x = 7` ต้องเขียนเป็น `3x² + 4x − 7 = 0` และ `(x + 1)² = 2x + 5` ต้องกระจายแล้วรวมพจน์ให้ได้ `x² − 4 = 0` ก่อน\n\nมี 3 วิธีหลัก\n\n- **แยกตัวประกอบ (factoring)** แล้วใช้หลัก **ผลคูณเป็นศูนย์ (zero-product property):** ถ้า `(x − 6)(x + 2) = 0` แล้ว x − 6 = 0 หรือ x + 2 = 0 จึงได้ x = 6 หรือ −2 เมื่อ a = 1 ให้หาเลขสองตัวที่ **คูณกันได้ c และบวกกันได้ b** เมื่อ a ≠ 1 ใช้การลองผิดลองถูก (หรือวิธี ac: หาเลขสองตัวที่คูณได้ ac บวกได้ b แล้วแยกพจน์กลาง) เช่น `3x² − 5x − 2 = (3x + 1)(x − 2)` รูปที่ควรจำ: `x² − k² = (x − k)(x + k)` และอย่าลืมดึงตัวร่วมก่อน `2x² − 8x = 2x(x − 4)`\n- **สูตรคำตอบ (quadratic formula)** `x = (−b ± √(b² − 4ac)) / 2a` ใช้ได้ทุกกรณี เหมาะกับข้อที่แยกตัวประกอบไม่ลง แล้วทำรากให้อยู่ในรูปอย่างง่ายเสมอ เช่น `(4 ± √12)/2 = (4 ± 2√3)/2 = 2 ± √3`\n- **กราฟ (เครื่องคิดเลขกราฟ)** อ่านจุดตัดแกน x ในข้อที่อนุญาตเครื่องคิดเลข\n\n**ผลบวกและผลคูณของราก (sum and product of the roots)** ข้อสอบชอบถามโดยไม่ต้องหารากเลย ถ้ารากคือ r และ s แล้ว `a(x − r)(x − s) = a[x² − (r + s)x + rs]` เทียบกับ `ax² + bx + c` จะได้ `r + s = −b/a` และ `rs = c/a` (ระวังเครื่องหมายลบของผลบวก)\n\nโจทย์ที่เจอบ่อยอีกแบบ: **ระยะห่างระหว่างจุดตัดแกน x** = รากใหญ่ − รากเล็ก และ **เลือกรากตามเงื่อนไข** เช่น "a < 1" หรือ "a > b" ให้หาครบทั้งสองรากก่อนแล้วค่อยเลือก\n\n**ผลคูณพิเศษ (special products)** ที่ใช้ทั้งแยกตัวประกอบและคิดเลขลัด: `(a + b)² = a² + 2ab + b²`, `(a − b)² = a² − 2ab + b²`, `(a − b)(a + b) = a² − b²` เช่น ถ้ารู้ x − y และ x + y ก็ได้ x² − y² ทันทีโดยไม่ต้องหา x, y (ข้อสอบ 2025 ข้อ 11) และการกระจาย `(a + 1)(b + 1) = ab + a + b + 1` ใช้เทียบผลคูณเลขใหญ่ ๆ โดยไม่ต้องคูณจริง (ข้อสอบ 2025 ข้อ 4)',
        en: 'A **quadratic** is `f(x) = ax² + bx + c` with a ≠ 0; its graph is a **parabola**. A **root** is an x that makes f(x) = 0. The exam may say zero, solution or x-intercept instead: same thing. On the graph, roots are where the parabola crosses the x-axis.\n\n**Before looking for roots, always move everything to one side so the other side is 0.** `3x² + 4x = 7` must become `3x² + 4x − 7 = 0`, and `(x + 1)² = 2x + 5` must be expanded and collected into `x² − 4 = 0` first.\n\nThree main tactics:\n\n- **Factoring**, then the **zero-product property:** if `(x − 6)(x + 2) = 0`, then x − 6 = 0 or x + 2 = 0, so x = 6 or −2. With a = 1, look for two numbers that **multiply to c and add to b**. With a ≠ 1, use trial and error (or the ac method: two numbers that multiply to ac and add to b, then split the middle term): `3x² − 5x − 2 = (3x + 1)(x − 2)`. Know `x² − k² = (x − k)(x + k)`, and take out a common factor first: `2x² − 8x = 2x(x − 4)`.\n- **The quadratic formula** `x = (−b ± √(b² − 4ac)) / 2a` always works, and is the way out when factoring fails. Simplify the root afterwards: `(4 ± √12)/2 = (4 ± 2√3)/2 = 2 ± √3`.\n- **Graphing** (graphing calculator): read the x-intercepts, where a calculator is allowed.\n\n**Sum and product of the roots** are often asked without the roots themselves. If the roots are r and s, then `a(x − r)(x − s) = a[x² − (r + s)x + rs]`; matching with `ax² + bx + c` gives `r + s = −b/a` and `rs = c/a` (watch the minus sign on the sum).\n\nTwo more common asks: the **distance between the x-intercepts** = larger root − smaller root, and **choosing a root by a condition** such as "a < 1" or "a > b": find both roots first, then choose.\n\n**Special products**, for factoring and for quick arithmetic: `(a + b)² = a² + 2ab + b²`, `(a − b)² = a² − 2ab + b²`, `(a − b)(a + b) = a² − b²`. Knowing x − y and x + y gives x² − y² at once, without finding x and y (2025 paper, Q11). Expanding `(a + 1)(b + 1) = ab + a + b + 1` lets you compare products of big numbers without multiplying them out (2025 paper, Q4).',
      },
    },
    { kind: 'formula', label: { th: 'หลักผลคูณเป็นศูนย์', en: 'Zero-product property' }, expr: '(x − r)(x − s) = 0  ⇒  x = r  or  x = s' },
    {
      kind: 'formula',
      label: { th: 'สูตรคำตอบ (quadratic formula)', en: 'The quadratic formula' },
      expr: 'x = (−b ± √(b² − 4ac)) / 2a',
      vars: [
        { sym: 'a, b, c', meaning: { th: 'สัมประสิทธิ์ของ ax² + bx + c = 0 (ต้องจัดให้ข้างขวาเป็น 0 ก่อน)', en: 'coefficients of ax² + bx + c = 0 (make the right side 0 first)' } },
        { sym: 'b² − 4ac', meaning: { th: 'ดิสคริมิแนนต์ ส่วนที่อยู่ใต้รูท', en: 'the discriminant, the part under the root' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ผลบวกและผลคูณของราก', en: 'Sum and product of the roots' },
      expr: 'r + s = −b/a      r · s = c/a',
      vars: [{ sym: 'r, s', meaning: { th: 'รากทั้งสองของ ax² + bx + c = 0 (จริงหรือเชิงซ้อนก็ใช้ได้)', en: 'the two roots of ax² + bx + c = 0 (real or complex)' } }],
    },
    { kind: 'formula', label: { th: 'ผลต่างกำลังสอง', en: 'Difference of squares' }, expr: 'x² − k² = (x − k)(x + k)' },
    { kind: 'formula', label: { th: 'ผลคูณพิเศษ', en: 'Special products' }, expr: '(a + b)² = a² + 2ab + b²\n(a − b)² = a² − 2ab + b²\n(a + 1)(b + 1) = ab + a + b + 1' },

    { kind: 'heading', text: { th: '2. การทำเป็นกำลังสองสมบูรณ์ (Completing the square)', en: '2. Completing the square' } },
    {
      kind: 'text',
      body: {
        th: 'เป้าหมายคือเปลี่ยน `x² + bx + c` ให้เป็น `(x + □)² + △` เพราะรูปนี้บอกจุดยอดได้ทันที และใช้แก้สมการได้ทุกข้อ\n\n**ทำไมได้:** `(x + b/2)² = x² + bx + (b/2)²` ดังนั้น `x² + bx` ขาดอยู่แค่ `(b/2)²` เราจึง **เติม (b/2)² แล้วลบออกทันที** ค่าจึงไม่เปลี่ยน ดูรูปพื้นที่ด้านล่าง: สี่เหลี่ยม x² กับแถบ bx ผ่าครึ่งไปไว้สองข้าง จะเหลือมุมที่ขาดขนาด (b/2)² พอดี\n\n**ขั้นตอน (a = 1)**\n\n1. **หารสัมประสิทธิ์ตัวกลาง b ด้วย 2** แล้วใส่ในวงเล็บ `(x + b/2)²`\n2. **ยกกำลังสองตัวนั้น แล้วลบออกท้ายสมการ** `− (b/2)²`\n3. รวมค่าคงที่ที่เหลือ\n\nตัวอย่าง `x² + 6x + 2 = (x + 3)² − 9 + 2 = (x + 3)² − 7`\n\n**ถ้า a ≠ 1:** หารทั้งสมการด้วย a ก่อนให้สัมประสิทธิ์ของ x² เป็น 1 (เขียน y/a = …) ทำกำลังสองสมบูรณ์ แล้วคูณ a กลับ เช่น `y = 3x² − 12x + 5` → `y/3 = x² − 4x + 5/3 = (x − 2)² − 4 + 5/3` → `y = 3(x − 2)² − 12 + 5 = 3(x − 2)² − 7` (หรือดึง a ออกจากสองพจน์แรก `3(x² − 4x) + 5` ก็ได้ผลเดียวกัน แต่ต้องจำว่าตัวที่ลบออกต้องคูณ a ด้วย)\n\n**ถ้า a ติดลบ:** คูณทั้งสมการด้วย −1 ก่อน (เขียน −y = …) ทำเสร็จแล้วคูณ −1 กลับ\n\n**ใช้แก้สมการ:** `x² + 6x + 2 = 0` → `(x + 3)² = 7` → `x + 3 = ±√7` → `x = −3 ± √7` ถ้าทำแบบนี้กับ `ax² + bx + c = 0` ทั่วไป จะได้สูตรคำตอบออกมาพอดี สูตรจึงมาจากการทำกำลังสองสมบูรณ์นั่นเอง',
        en: 'The goal is to turn `x² + bx + c` into `(x + □)² + △`, because that form shows the vertex at a glance and solves any quadratic.\n\n**Why it works:** `(x + b/2)² = x² + bx + (b/2)²`, so `x² + bx` is only missing `(b/2)²`. We **add (b/2)² and immediately subtract it**, which changes nothing. The area picture below shows it: the square x² plus the strip bx, split in half and placed on two sides, leaves a missing corner of exactly (b/2)².\n\n**Steps (a = 1)**\n\n1. **Halve the middle coefficient b** and put it in the bracket: `(x + b/2)²`.\n2. **Square that number and subtract it at the end:** `− (b/2)²`.\n3. Combine the leftover constants.\n\nExample: `x² + 6x + 2 = (x + 3)² − 9 + 2 = (x + 3)² − 7`.\n\n**If a ≠ 1:** divide everything by a first so x² has coefficient 1 (write y/a = …), complete the square, then multiply a back. `y = 3x² − 12x + 5` → `y/3 = x² − 4x + 5/3 = (x − 2)² − 4 + 5/3` → `y = 3(x − 2)² − 12 + 5 = 3(x − 2)² − 7`. (Factoring a out of the first two terms, `3(x² − 4x) + 5`, gives the same result, as long as you remember the subtracted square gets multiplied by a.)\n\n**If a is negative:** multiply everything by −1 first (write −y = …), and multiply by −1 again at the end.\n\n**Solving with it:** `x² + 6x + 2 = 0` → `(x + 3)² = 7` → `x + 3 = ±√7` → `x = −3 ± √7`. Doing this to the general `ax² + bx + c = 0` produces the quadratic formula; that is where the formula comes from.',
      },
    },
    { kind: 'formula', label: { th: 'แกนของการทำกำลังสองสมบูรณ์', en: 'The core identity' }, expr: 'x² + bx = (x + b/2)² − (b/2)²' },
    {
      kind: 'formula',
      label: { th: 'รูปทั่วไปเมื่อ a ≠ 0', en: 'General form for any a ≠ 0' },
      expr: 'ax² + bx + c = a(x + b/(2a))² + (c − b²/(4a))',
      vars: [
        { sym: 'h = −b/(2a)', meaning: { th: 'พิกัด x ของจุดยอด', en: 'x-coordinate of the vertex' } },
        { sym: 'k = c − b²/(4a)', meaning: { th: 'พิกัด y ของจุดยอด (= (4ac − b²)/(4a))', en: 'y-coordinate of the vertex (= (4ac − b²)/(4a))' } },
      ],
    },
    {
      kind: 'figure',
      id: 'ma3-square',
      params: { b: 6, c: 2 },
      caption: {
        th: 'ตั้งไว้ที่ x² + 6x + 2: แถบ 6x ผ่าเป็นสองแถบ 3x ไปไว้ด้านขวาและด้านล่าง มุมที่ขาดคือ 3² = 9 เติม 9 แล้วต้องลบ 9 จึงได้ (x + 3)² − 7 ลองเปลี่ยน b เป็นเลขคี่ แล้วดูว่า b/2 เป็นทศนิยมได้',
        en: 'Set to x² + 6x + 2: the 6x strip splits into two 3x strips, one on the right and one below. The missing corner is 3² = 9; add 9 and subtract 9 to get (x + 3)² − 7. Try an odd b and see that b/2 can be a decimal.',
      },
    },

    { kind: 'heading', text: { th: '3. จุดยอดและรูปจุดยอด (The vertex and vertex form)', en: '3. The vertex and vertex form' } },
    {
      kind: 'text',
      body: {
        th: '**จุดยอด (vertex)** คือจุดกลางที่พาราโบลาเลี้ยวกลับ และเป็นจุดที่ให้ **ค่าสูงสุดหรือต่ำสุด** เสมอ\n\n- `a > 0` กราฟหงาย (รูป U) → จุดยอดคือ **ค่าต่ำสุด (minimum)**\n- `a < 0` กราฟคว่ำ (รูป U กลับหัว) → จุดยอดคือ **ค่าสูงสุด (maximum)**\n\n(หนังสือ The College Panda หน้า 131 พิมพ์ผิดว่าค่าที่จุดยอดของ 2x² + 5x − 3 ซึ่งกราฟหงายเป็น "ค่าสูงสุด" ที่ถูกคือ **ค่าต่ำสุด** เพราะ a = 2 > 0)\n\n**หาจุดยอดได้ 3 ทาง**\n\n1. **เฉลี่ยราก:** พาราโบลาสมมาตร จุดยอดจึงอยู่ตรงกลางระหว่างรากสองตัว `h = (r + s)/2` แล้วแทน h ใน f เพื่อหา k\n2. **สูตร** `h = −b/(2a)` (มาจาก (r + s)/2 = (−b/a)/2) ใช้ได้แม้รากเป็นจำนวนเชิงซ้อน แล้ว `k = f(h)`\n3. **ทำเป็นกำลังสองสมบูรณ์** ให้อยู่ในรูปจุดยอด\n\n**รูปของสมการกำลังสองสามแบบ** แต่ละแบบ "โชว์" ข้อมูลคนละอย่าง\n\n- **รูปมาตรฐาน (standard form)** `y = ax² + bx + c` → โชว์จุดตัดแกน y คือ (0, c)\n- **รูปแยกตัวประกอบ (factored form)** `y = a(x − r)(x − s)` → โชว์ราก r และ s\n- **รูปจุดยอด (vertex form)** `y = a(x − h)² + k` → โชว์จุดยอด (h, k) และค่าสูงสุด/ต่ำสุด k\n\nข้อสอบชอบถาม "รูปใดแสดงค่าสูงสุดเป็นค่าคงที่หรือสัมประสิทธิ์" คำตอบคือรูปจุดยอด และ "รูปใดแสดงจุดตัดแกน x" คือรูปแยกตัวประกอบ\n\n**กับดักอันดับหนึ่ง:** `y = (x − 2)² − 25` มีจุดยอดที่ **(2, −25)** ไม่ใช่ (−2, −25) ให้ถามตัวเองว่า "x เท่าไรทำให้ในวงเล็บเป็นศูนย์" ซึ่งก็คือ x = 2 ส่วน `(x + 4)²` ให้ h = −4\n\n**หาสมการจากกราฟ:** อ่านจุดยอด (h, k) แล้วใช้อีกหนึ่งจุดบนกราฟ (เช่น จุดตัดแกน x) แทนค่าเพื่อหา a\n\n**ใช้ความสมมาตร:** สองจุดที่มีค่า y เท่ากันอยู่ห่างแกนสมมาตรเท่ากัน เช่น ถ้ารากหนึ่งคือ 1 และจุดยอดอยู่ที่ x = 4 รากอีกตัวต้องเป็น 7',
        en: 'The **vertex** is the middle turning point of the parabola, and it always gives the **maximum or minimum value**.\n\n- `a > 0`: opens up (U shape) → the vertex is the **minimum**.\n- `a < 0`: opens down (upside-down U) → the vertex is the **maximum**.\n\n(The College Panda, p. 131, misprints the vertex value of the upward parabola 2x² + 5x − 3 as a "maximum"; it is the **minimum**, because a = 2 > 0.)\n\n**Three ways to find the vertex**\n\n1. **Average the roots:** the parabola is symmetric, so the vertex sits halfway between the roots, `h = (r + s)/2`; then plug h into f to get k.\n2. **The formula** `h = −b/(2a)` (it is just (r + s)/2 = (−b/a)/2). It works even when the roots are complex; then `k = f(h)`.\n3. **Complete the square** to reach vertex form.\n\n**Three forms of a quadratic**, each showing something different:\n\n- **Standard form** `y = ax² + bx + c` → shows the y-intercept (0, c).\n- **Factored form** `y = a(x − r)(x − s)` → shows the roots r and s.\n- **Vertex form** `y = a(x − h)² + k` → shows the vertex (h, k) and the max/min value k.\n\nThe exam likes "which form displays the maximum value as a constant or coefficient?" (vertex form) and "which form displays the x-intercepts?" (factored form).\n\n**The number-one trap:** `y = (x − 2)² − 25` has its vertex at **(2, −25)**, not (−2, −25). Ask "which x makes the bracket zero?" That is x = 2. Likewise `(x + 4)²` gives h = −4.\n\n**Equation from a graph:** read the vertex (h, k), then plug in one more point on the graph (an x-intercept, say) to find a.\n\n**Use symmetry:** two points with the same y are the same distance from the axis. If one root is 1 and the vertex is at x = 4, the other root must be 7.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'รูปจุดยอด', en: 'Vertex form' },
      expr: 'y = a(x − h)² + k',
      vars: [
        { sym: '(h, k)', meaning: { th: 'จุดยอด (ระวัง: x − h ในวงเล็บ ถ้าเห็น x + 3 แปลว่า h = −3)', en: 'the vertex (careful: x − h in the bracket; x + 3 means h = −3)' } },
        { sym: 'a', meaning: { th: 'a > 0 ค่าต่ำสุด = k, a < 0 ค่าสูงสุด = k', en: 'a > 0: minimum value k; a < 0: maximum value k' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'พิกัดจุดยอดจากรูปมาตรฐาน', en: 'Vertex from standard form' },
      expr: 'h = −b/(2a) = (r + s)/2      k = f(h)',
    },
    { kind: 'formula', label: { th: 'รูปแยกตัวประกอบ', en: 'Factored form' }, expr: 'y = a(x − r)(x − s)  →  roots r, s;  axis x = (r + s)/2' },
    {
      kind: 'figure',
      id: 'ma3-parabola',
      params: { a: 1, b: -4, c: -5, m: 4 },
      caption: {
        th: 'เริ่มที่ y = x² − 4x − 5 = (x − 5)(x + 1): ราก −1 กับ 5 จุดยอดอยู่กึ่งกลางที่ x = 2 ค่าต่ำสุด −9 ลอง a ติดลบเพื่อดูค่าสูงสุด เพิ่ม c จนรากหายไปและกลายเป็นเชิงซ้อน แล้วเลื่อนเส้น y = m เพื่อนับจุดตัด',
        en: 'Starts at y = x² − 4x − 5 = (x − 5)(x + 1): roots −1 and 5, vertex halfway at x = 2, minimum −9. Make a negative to see a maximum, raise c until the roots turn complex, and slide the line y = m to count intersections.',
      },
    },

    { kind: 'heading', text: { th: '4. ดิสคริมิแนนต์ (The discriminant)', en: '4. The discriminant' } },
    {
      kind: 'text',
      body: {
        th: '**ดิสคริมิแนนต์ (discriminant)** `D = b² − 4ac` คือส่วนที่อยู่ใต้รูทในสูตรคำตอบ สิ่งที่สำคัญคือ **เครื่องหมาย** ของมัน ไม่ใช่ขนาด\n\n- `D > 0` → ±√D ให้สองค่าต่างกัน → **รากจริง 2 ค่า** กราฟตัดแกน x สองจุด\n- `D = 0` → ±0 ให้ค่าเดียว → **รากจริง 1 ค่า (รากซ้ำ)** กราฟแตะแกน x จุดเดียว (สัมผัส) และจุดยอดอยู่บนแกน x\n- `D < 0` → รูทของจำนวนลบไม่ใช่จำนวนจริง → **ไม่มีรากจริง** กราฟลอยเหนือหรือใต้แกน x ทั้งหมด รากเป็น **จำนวนเชิงซ้อน** คู่หนึ่ง (ดูบทจำนวนเชิงซ้อน)\n\nแม้ไม่มีรากจริง ผลบวก −b/a และผลคูณ c/a ก็ยังใช้ได้ (เป็นของรากเชิงซ้อน) และแม้มีรากซ้ำ ก็ถือว่ามีราก "สองตัวที่เท่ากัน" เช่น `(x − 3)² = 0` ผลบวก 6 ผลคูณ 9\n\n**รู้ไว้ใช้ได้:** ถ้า D เป็นกำลังสองสมบูรณ์ (0, 1, 4, 9, 16, …) รากเป็นจำนวนตรรกยะ แปลว่าแยกตัวประกอบได้\n\nข้อสอบชอบถาม **"Which equation has no real solution?"** ไม่ต้องแก้สมการ คิดแค่ D ของแต่ละตัวเลือก',
        en: 'The **discriminant** `D = b² − 4ac` is the part under the root in the quadratic formula. What matters is its **sign**, not its size.\n\n- `D > 0` → ±√D gives two different values → **two real roots**; the graph crosses the x-axis twice.\n- `D = 0` → ±0 gives one value → **one real (repeated) root**; the graph touches the x-axis once (it is tangent), and the vertex sits on the axis.\n- `D < 0` → the square root of a negative is not real → **no real roots**; the whole graph floats above or below the x-axis. The roots are a pair of **complex numbers** (see the complex numbers chapter).\n\nEven with no real roots, the sum −b/a and the product c/a still hold (for the complex roots). And a repeated root counts as "two equal roots": `(x − 3)² = 0` has sum 6 and product 9.\n\n**Handy:** if D is a perfect square (0, 1, 4, 9, 16, …), the roots are rational, so the quadratic factors nicely.\n\nThe exam likes **"Which equation has no real solution?"** Do not solve anything; just compute D for each choice.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ดิสคริมิแนนต์', en: 'The discriminant' },
      expr: 'D = b² − 4ac      D > 0: 2 real roots   D = 0: 1 repeated root   D < 0: {no} real roots',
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
      kind: 'tip',
      body: {
        th: '**ทางลัด:** ถ้า a กับ c มีเครื่องหมายต่างกัน (เช่น +2 กับ −5) ค่า −4ac เป็นบวกแน่นอน D จึงเป็นบวก มีคำตอบจริงแน่ ๆ ข้ามได้เลย เหลือเช็กเฉพาะข้อที่ a กับ c เครื่องหมายเดียวกัน',
        en: '**Shortcut:** if a and c have opposite signs (say +2 and −5), −4ac is positive, so D > 0 and real roots exist. Skip those and only check the choices where a and c share a sign.',
      },
    },

    { kind: 'heading', text: { th: '5. จุดตัดกับเส้นตรงและแบบจำลองกำลังสอง (Quadratic models)', en: '5. Intersections and quadratic models' } },
    {
      kind: 'text',
      body: {
        th: '**จุดตัดของพาราโบลากับเส้นตรง** ก็คือระบบสมการ: ตั้งสองสมการให้เท่ากัน (แทนค่า y) ย้ายข้างให้เป็น `□x² + □x + □ = 0` แล้วแก้ ได้ x แล้วแทนกลับใน **สมการเส้นตรง** (ง่ายกว่า) เพื่อหา y\n\nถ้าถามแค่ **"ตัดกันกี่จุด"** ไม่ต้องแก้ ใช้ D ของสมการที่ได้\n\n- D > 0 → 2 จุด, D = 0 → 1 จุด (เส้นสัมผัส), D < 0 → ไม่ตัดกัน\n- ระบบที่มีค่าคงที่ k: "มีคำตอบเดียว" → ตั้ง D = 0, "ไม่มีคำตอบจริง" → D < 0, "มีสองคำตอบ" → D > 0 แล้วแก้หา k หรือทดสอบตัวเลือก\n- เส้นแนวนอน y = m ตัดพาราโบลาหงายสองจุดเมื่อ m มากกว่าค่าต่ำสุด k แตะจุดเดียวเมื่อ m = k\n- โจทย์ให้ **จุดตัด (p, k) มาแล้ว** แต่มีค่าคงที่ไม่รู้: จุดนั้นอยู่บนทั้งสองกราฟ จึงแทนจุดลงใน **ทั้งสองสมการ** ได้สองสมการ แล้วแก้ระบบ\n\n**แบบจำลองกำลังสอง (quadratic models)** เช่น กำไร ความสูงของวัตถุที่ถูกโยน พื้นที่\n\n- คำว่า **maximum / minimum / highest / greatest** → หา **จุดยอด**: h คือ "เมื่อไร/กี่ชิ้น" และ k คือ "ค่าสูงสุด/ต่ำสุดเท่าไร" อ่านคำถามให้ดีว่าถามตัวไหน\n- คำว่า **break even / hits the ground / does not lose money** → หา **ราก** (ตั้งค่าเท่ากับ 0) แล้วตัดรากที่ไม่สมเหตุสมผลทิ้ง (เวลาติดลบ จำนวนชิ้นติดลบ)\n- ความสูงของวัตถุ เช่น `h(t) = −4.9t² + v₀t + h₀` (เมตร, วินาที, g = 9.8 m/s²): h₀ คือความสูงเริ่มต้น (ค่าที่ t = 0)\n- ข้อถาม "รูปใดแสดงค่าสูงสุดและเวลาที่เกิดเป็นค่าคงที่" → เลือกรูปจุดยอด และกำจัดตัวเลือกด้วยการกระจายกลับให้ตรงกับสมการเดิม',
        en: '**A parabola meeting a line** is a system of equations: set the two equal (substitute y), rearrange into `□x² + □x + □ = 0`, and solve. Then plug x back into the **line** (easier) to get y.\n\nIf the question only asks **"how many intersection points"**, do not solve: use D of that equation.\n\n- D > 0 → 2 points, D = 0 → 1 point (the line is tangent), D < 0 → no intersection.\n- Systems with a constant k: "exactly one solution" → set D = 0; "no real solution" → D < 0; "two solutions" → D > 0. Then solve for k or test the choices.\n- A horizontal line y = m meets an upward parabola twice when m is above the minimum k, once when m = k.\n- **An intersection point (p, k) is given** but a constant is unknown: the point lies on both graphs, so plug it into **both equations**, get two equations, and solve the system.\n\n**Quadratic models**: profit, height of a thrown object, area.\n\n- **Maximum / minimum / highest / greatest** → find the **vertex**: h answers "when / how many", k answers "how big". Read which one is asked.\n- **Break even / hits the ground / does not lose money** → find the **roots** (set the expression to 0), and throw away roots that make no sense (negative time, negative items).\n- Object height, e.g. `h(t) = −4.9t² + v₀t + h₀` (metres, seconds, g = 9.8 m/s²): h₀ is the starting height (the value at t = 0).\n- "Which form displays the maximum and when it happens as constants?" → vertex form; eliminate choices by expanding them back to the original.',
      },
    },
    { kind: 'formula', label: { th: 'จุดตัดพาราโบลากับเส้นตรง', en: 'Parabola meets line' }, expr: 'ax² + bx + c = mx + q  ⇒  ax² + (b − m)x + (c − q) = 0' },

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
      kind: 'example',
      q: {
        th: 'ฟังก์ชัน `f(x) = −2x² + 12x − 7` รูปใดต่อไปนี้เท่ากับ f(x) และแสดงค่าสูงสุดของ f เป็นค่าคงที่',
        en: 'For `f(x) = −2x² + 12x − 7`, which of the following is equivalent to f(x) and displays the maximum value of f as a constant?',
      },
      choices: ['f(x) = −2(x + 3)² + 11', 'f(x) = −2(x − 3)² + 2', 'f(x) = −2(x − 3)² − 25', 'f(x) = −2x(x − 6) − 7', 'f(x) = −2(x − 3)² + 11'],
      answer: 4,
      steps: [
        { th: '"ค่าสูงสุด" → ต้องการรูปจุดยอด `a(x − h)² + k` ดึง −2 ออกจากสองพจน์แรก: `f(x) = −2(x² − 6x) − 7`', en: '"Maximum" → we want vertex form `a(x − h)² + k`. Factor −2 out of the first two terms: `f(x) = −2(x² − 6x) − 7`.' },
        { th: 'ทำกำลังสองสมบูรณ์ในวงเล็บ: ครึ่งของ −6 คือ −3 ยกกำลังสองได้ 9 → `x² − 6x = (x − 3)² − 9`', en: 'Complete the square inside: half of −6 is −3, squared is 9 → `x² − 6x = (x − 3)² − 9`.' },
        { th: '`f(x) = −2[(x − 3)² − 9] − 7 = −2(x − 3)² + 18 − 7 = −2(x − 3)² + 11` ค่าสูงสุดคือ 11 ที่ x = 3 ตอบ E', en: '`f(x) = −2[(x − 3)² − 9] − 7 = −2(x − 3)² + 18 − 7 = −2(x − 3)² + 11`. Maximum 11 at x = 3. Answer E.' },
        { th: 'ตัวลวง: A ผิดเครื่องหมายในวงเล็บ, B ลืมคูณ 9 ด้วย −2 (−7 + 9 = 2), C คูณแล้วเครื่องหมายผิด (−7 − 18 = −25), D เท่ากับ f จริงแต่ไม่แสดงค่าสูงสุด', en: 'Traps: A has the wrong sign in the bracket; B forgot to multiply the 9 by −2 (−7 + 9 = 2); C got the sign of −2 · (−9) wrong (−7 − 18 = −25); D is equivalent but does not display the maximum.' },
      ],
      calc: { got: () => -7 - (12 * 12) / (4 * -2), want: 11 },
    },
    {
      kind: 'example',
      q: {
        th: 'ในระนาบ xy เส้นตรง `y = 5x + k` ตัดพาราโบลา `y = x² + 3x + 7` เพียงจุดเดียว ค่าคงที่ k เท่ากับเท่าใด',
        en: 'In the xy-plane, the line `y = 5x + k` intersects the parabola `y = x² + 3x + 7` at exactly one point. What is the value of the constant k?',
      },
      choices: ['3', '6', '7', '8', NONE],
      answer: 1,
      steps: [
        { th: 'ตั้งให้เท่ากัน: `x² + 3x + 7 = 5x + k` → `x² − 2x + (7 − k) = 0`', en: 'Set them equal: `x² + 3x + 7 = 5x + k` → `x² − 2x + (7 − k) = 0`.' },
        { th: 'จุดตัดเดียว = คำตอบเดียว → `D = 0`: `(−2)² − 4(1)(7 − k) = 0` → `4 − 28 + 4k = 0` → `k = 6` ตอบ B', en: 'One intersection = one solution → `D = 0`: `(−2)² − 4(1)(7 − k) = 0` → `4 − 28 + 4k = 0` → `k = 6`. Answer B.' },
        { th: 'เช็ก: k = 6 ได้ `x² − 2x + 1 = (x − 1)² = 0` จุดสัมผัสคือ (1, 11) ตัวลวง 8 มาจากเขียน D = 4 + 4(7 − k) (เครื่องหมายของ −4ac ผิด)', en: 'Check: k = 6 gives `x² − 2x + 1 = (x − 1)² = 0`, touching at (1, 11). The trap 8 comes from writing D = 4 + 4(7 − k) (sign slip on −4ac).' },
      ],
      calc: { got: () => 7 - (-2) ** 2 / 4, want: 6 },
    },
    {
      kind: 'example',
      q: {
        th: 'โดรนถูกปล่อยขึ้นจากหลังคา ความสูงเหนือพื้น (เมตร) หลังผ่านไป t วินาทีจำลองด้วย `h(t) = −5t² + 30t + 8` ความสูงสูงสุดของโดรนตามแบบจำลองคือเท่าใด',
        en: 'A drone is launched from a rooftop. Its height above the ground, in metres, t seconds later is modelled by `h(t) = −5t² + 30t + 8`. According to the model, what is the drone’s maximum height?',
      },
      choices: ['45 m', '8 m', '143 m', '53 m'],
      answer: 3,
      steps: [
        { th: '"สูงสุด" → จุดยอด: `t = −b/(2a) = −30/(2 · −5) = 3` วินาที', en: '"Maximum" → vertex: `t = −b/(2a) = −30/(2 · −5) = 3` s.' },
        { th: '`h(3) = −5(9) + 30(3) + 8 = −45 + 90 + 8 = 53` เมตร ตอบ D', en: '`h(3) = −5(9) + 30(3) + 8 = −45 + 90 + 8 = 53` m. Answer D.' },
        { th: 'ตัวลวง: 45 ลืม +8 (ความสูงหลังคา), 8 ใช้ t = −b/a = 6 (ผลบวกราก ไม่ใช่ครึ่งหนึ่ง) แล้ว h(6) = 8, 143 ลืมเครื่องหมายลบของ −5t²', en: 'Traps: 45 forgets the +8 (the roof height); 8 uses t = −b/a = 6 (the sum of the roots, not half of it), and h(6) = 8; 143 drops the minus on −5t².' },
      ],
      calc: {
        got: () => {
          const t = -30 / (2 * -5);
          return -5 * t * t + 30 * t + 8;
        },
        want: 53,
      },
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
        th: 'จุดยอดอยู่ที่ `x = −b/(2a) = 6/2 = 3` แทนค่า `f(3) = 9 − 18 + 11 = 2` (หรือจัดรูป (x − 3)² + 2) ตัวลวง 3 คือพิกัด x ของจุดยอด ไม่ใช่ค่าต่ำสุด',
        en: 'The vertex is at `x = −b/(2a) = 3`, and `f(3) = 9 − 18 + 11 = 2`. Or complete the square: (x − 3)² + 2. The trap 3 is the x-coordinate of the vertex, not the minimum value.',
      },
      calc: { got: () => 3 * 3 - 6 * 3 + 11, want: 2 },
    },
    {
      kind: 'check',
      q: { th: 'ระยะห่างระหว่างรากทั้งสองของ `3x² − 5x − 2 = 0` คือเท่าใด', en: 'What is the positive difference between the two roots of `3x² − 5x − 2 = 0`?' },
      choices: ['5/3', '2', '3', '7/3'],
      answer: 3,
      why: {
        th: 'แยกตัวประกอบ `(3x + 1)(x − 2) = 0` → x = 2 หรือ −1/3 ระยะห่าง `2 − (−1/3) = 7/3` (5/3 คือผลบวกราก −b/a ไม่ใช่ระยะห่าง)',
        en: 'Factor: `(3x + 1)(x − 2) = 0` → x = 2 or −1/3. Difference: `2 − (−1/3) = 7/3`. (5/3 is the sum of the roots, −b/a, not the gap.)',
      },
      calc: { got: () => 2 - -1 / 3, want: 7 / 3, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'จุดยอดของ `y = 3(x + 4)² − 7` คือจุดใด', en: 'What is the vertex of `y = 3(x + 4)² − 7`?' },
      choices: ['(4, −7)', '(−7, −4)', '(−4, −7)', '(4, 7)'],
      answer: 2,
      why: {
        th: 'รูปจุดยอดคือ a(x − h)² + k: `x + 4 = x − (−4)` จึง h = −4 และ k = −7 (ถามตัวเองว่า x เท่าไรทำให้วงเล็บเป็นศูนย์: x = −4)',
        en: 'Vertex form is a(x − h)² + k: `x + 4 = x − (−4)`, so h = −4 and k = −7. (Which x makes the bracket zero? x = −4.)',
      },
    },
    {
      kind: 'check',
      q: { th: 'กราฟของ `y = 2x² − 3x + 4` ตัดแกน x กี่จุด', en: 'How many times does the graph of `y = 2x² − 3x + 4` cross the x-axis?' },
      choices: ['0', '1', '2', '3'],
      answer: 0,
      why: {
        th: '`D = (−3)² − 4(2)(4) = 9 − 32 = −23 < 0` ไม่มีรากจริง กราฟหงายลอยอยู่เหนือแกน x ทั้งหมด',
        en: '`D = (−3)² − 4(2)(4) = 9 − 32 = −23 < 0`: no real roots. The upward parabola floats entirely above the x-axis.',
      },
      calc: {
        got: () => {
          const D = 9 - 32;
          return D > 0 ? 2 : D === 0 ? 1 : 0;
        },
        want: 0,
      },
    },
    {
      kind: 'check',
      q: { th: 'ผลบวกของคำตอบทั้งหมดของ `(x + 2)² = 3x + 10` คือเท่าใด', en: 'What is the sum of the solutions of `(x + 2)² = 3x + 10`?' },
      choices: ['1', '−4', '−1', '−6'],
      answer: 2,
      why: {
        th: 'กระจายและย้ายข้างก่อน: `x² + 4x + 4 = 3x + 10` → `x² + x − 6 = 0` ผลบวก `−b/a = −1` (เช็ก: (x + 3)(x − 2) ราก −3 กับ 2) ตัวลวง 1 ลืมเครื่องหมายลบ, −6 คือผลคูณ, −4 อ่าน b = 4 จากข้างซ้ายก่อนจัดรูป',
        en: 'Expand and rearrange first: `x² + 4x + 4 = 3x + 10` → `x² + x − 6 = 0`. Sum `−b/a = −1`. (Check: (x + 3)(x − 2), roots −3 and 2.) Traps: 1 drops the minus, −6 is the product, −4 reads b = 4 off the left side before rearranging.',
      },
      calc: { got: () => -(4 - 3) / 1, want: -1 },
    },

    {
      kind: 'tip',
      body: {
        th: '**เลือกเครื่องมือให้ตรงคำถาม**\n- ถาม "ราก/คำตอบ/x-intercept" → แยกตัวประกอบ ถ้าไม่ลงใช้สูตร\n- ถาม "ผลบวก/ผลคูณราก" → −b/a และ c/a ไม่ต้องหาราก\n- ถาม "กี่คำตอบ/กี่จุดตัด/ไม่มีคำตอบจริง" → D\n- ถาม "max/min/สูงสุด/ต่ำสุด" → จุดยอด หรือรูปจุดยอด\n\n**กับดัก:** ย้ายข้างให้เป็น 0 ก่อนอ่าน a, b, c · (x + 3)² แปลว่า h = −3 · ทำกำลังสองสมบูรณ์เมื่อ a ≠ 1 ต้องหาร a ก่อน · โจทย์โมเดลอ่านให้ดีว่าถาม "เมื่อไร" (h) หรือ "เท่าไร" (k) · ตัดรากติดลบทิ้งเมื่อเป็นเวลา/จำนวนชิ้น',
        en: '**Match the tool to the question**\n- "roots / solutions / x-intercepts" → factor; if it will not factor, use the formula.\n- "sum / product of the roots" → −b/a and c/a, no roots needed.\n- "how many solutions / intersections / no real solution" → D.\n- "max / min / highest / lowest" → the vertex or vertex form.\n\n**Traps:** make one side 0 before reading a, b, c · (x + 3)² means h = −3 · with a ≠ 1, divide by a before completing the square · in models, check whether they ask "when" (h) or "how much" (k) · discard negative roots for time or item counts.',
      },
    },
    { kind: 'see', to: L('complex-numbers'), label: { th: 'เมื่อ D < 0: รากเชิงซ้อน', en: 'When D < 0: complex roots' } },
    { kind: 'see', to: L('synthetic-division'), label: { th: 'ต่อด้วย: การหารพหุนามและทฤษฎีบทเศษเหลือ', en: 'Next: polynomial division and the remainder theorem' } },
    { kind: 'see', to: L('systems'), label: { th: 'ทบทวนระบบสมการ (วิธีแทนค่า)', en: 'Review: systems of equations (substitution)' } },
    { kind: 'see', to: L('absolute-value'), label: { th: 'ค่าสัมบูรณ์ (มีโจทย์ 2025 ที่ใช้สมการกำลังสอง)', en: 'Absolute value (a 2025 item uses a quadratic)' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'คำตอบของ `x² − 2x − 24 = 0` คือข้อใด', en: 'What are the solutions of `x² − 2x − 24 = 0`?' },
      choices: ['x = −6 or x = 4', 'x = 8 or x = −3', 'x = 6 or x = −4', 'x = 12 or x = −2'],
      answer: 2,
      explain: {
        th: 'หาเลขสองตัวที่คูณได้ −24 และบวกได้ −2: −6 กับ 4 → `(x − 6)(x + 4) = 0` → x = 6 หรือ −4 (ข้อ A กลับเครื่องหมาย ข้อ B, D คูณได้ −24 แต่บวกไม่ได้ −2)',
        en: 'Two numbers with product −24 and sum −2: −6 and 4 → `(x − 6)(x + 4) = 0` → x = 6 or −4. (A flips the signs; B and D multiply to −24 but do not add to −2.)',
      },
      lesson: L('quadratics'),
    },
    {
      id: 'q2',
      q: { th: 'คำตอบของ `x² − 6x + 4 = 0` คือข้อใด', en: 'What are the solutions of `x² − 6x + 4 = 0`?' },
      choices: ['x = −3 ± √5', 'x = 3 ± 2√5', 'x = 6 ± √5', 'x = 3 ± √5'],
      answer: 3,
      explain: {
        th: 'แยกตัวประกอบไม่ลง ใช้สูตร: `x = (6 ± √(36 − 16))/2 = (6 ± √20)/2 = (6 ± 2√5)/2 = 3 ± √5` (3 ± 2√5 ลืมหาร 2√5 ด้วย 2, −3 ± √5 ลืมเครื่องหมายของ −b)',
        en: 'It does not factor, so use the formula: `x = (6 ± √(36 − 16))/2 = (6 ± √20)/2 = (6 ± 2√5)/2 = 3 ± √5`. (3 ± 2√5 forgets to halve the 2√5; −3 ± √5 misses the sign of −b.)',
      },
      lesson: L('quadratics'),
    },
    {
      id: 'q3',
      q: { th: 'ถ้า r และ s เป็นรากของ `4x² − 12x − 7 = 0` แล้ว `r + s − rs` เท่ากับเท่าใด', en: 'If r and s are the roots of `4x² − 12x − 7 = 0`, what is the value of `r + s − rs`?' },
      choices: ['4.75', '1.25', '−1.25', '19'],
      answer: 0,
      explain: {
        th: '`r + s = −b/a = 12/4 = 3` และ `rs = c/a = −7/4 = −1.75` → `3 − (−1.75) = 4.75` (1.25 ลืมว่าผลคูณติดลบ, 19 ลืมหารด้วย a)',
        en: '`r + s = −b/a = 12/4 = 3` and `rs = c/a = −7/4 = −1.75` → `3 − (−1.75) = 4.75`. (1.25 ignores that the product is negative; 19 forgets to divide by a.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => 12 / 4 - -7 / 4, want: 4.75 },
    },
    {
      id: 'q4',
      q: { th: 'สมการใดมีคำตอบที่เป็นจำนวนจริงเพียงค่าเดียว', en: 'Which equation has exactly one real solution?' },
      choices: ['x² + 6x + 8 = 0', '9x² + 6x + 1 = 0', 'x² + 2x + 3 = 0', '2x² − 4x − 1 = 0', NONE],
      answer: 1,
      explain: {
        th: 'หา D: A `36 − 32 = 4`, B `36 − 36 = 0`, C `4 − 12 = −8`, D `16 + 8 = 24` มีแค่ B ที่ D = 0 (= (3x + 1)² รากซ้ำ x = −1/3)',
        en: 'Compute D: A `36 − 32 = 4`, B `36 − 36 = 0`, C `4 − 12 = −8`, D `16 + 8 = 24`. Only B has D = 0 (it is (3x + 1)², double root x = −1/3).',
      },
      lesson: L('quadratics'),
    },
    {
      id: 'q5',
      q: { th: 'ค่าต่ำสุดของ `g(x) = 2x² + 8x + 3` คือเท่าใด', en: 'What is the minimum value of `g(x) = 2x² + 8x + 3`?' },
      choices: ['3', '−2', '−5', '−21'],
      answer: 2,
      explain: {
        th: '`x = −b/(2a) = −8/4 = −2` แล้ว `g(−2) = 2(4) − 16 + 3 = −5` (3 คือจุดตัดแกน y, −2 คือพิกัด x ของจุดยอด, −21 ยกกำลังสอง −2 ได้ −4 ผิด)',
        en: '`x = −b/(2a) = −8/4 = −2`, then `g(−2) = 2(4) − 16 + 3 = −5`. (3 is the y-intercept, −2 is the vertex x-coordinate, −21 squares −2 as −4.)',
      },
      lesson: L('quadratics'),
      calc: {
        got: () => {
          const h = -8 / (2 * 2);
          return 2 * h * h + 8 * h + 3;
        },
        want: -5,
      },
    },
    {
      id: 'q6',
      q: { th: 'ข้อใดคือ `y = x² + 10x + 18` ในรูปจุดยอด', en: 'Which of the following is `y = x² + 10x + 18` written in vertex form?' },
      choices: ['y = (x − 5)² − 7', 'y = (x + 5)² − 7', 'y = (x + 5)² + 43', 'y = (x + 10)² − 82'],
      answer: 1,
      explain: {
        th: 'ครึ่งของ 10 คือ 5 → `(x + 5)²` แล้วลบ `5² = 25`: `18 − 25 = −7` (ข้อ C บวก 25 แทนการลบ, ข้อ D ลืมหาร 2, ข้อ A ผิดเครื่องหมายในวงเล็บ)',
        en: 'Half of 10 is 5 → `(x + 5)²`, then subtract `5² = 25`: `18 − 25 = −7`. (C adds 25 instead of subtracting, D forgets to halve, A has the wrong sign in the bracket.)',
      },
      lesson: L('quadratics'),
    },
    {
      id: 'q7',
      q: { th: 'พาราโบลา `y = a(x − h)² + k` มีจุดยอด (2, −9) และผ่านจุด (5, 9) ค่า a เท่ากับเท่าใด', en: 'The parabola `y = a(x − h)² + k` has vertex (2, −9) and passes through (5, 9). What is the value of a?' },
      choices: ['1', '−2', '6', '2'],
      answer: 3,
      explain: {
        th: '`y = a(x − 2)² − 9` แทน (5, 9): `9 = a(3)² − 9` → `9a = 18` → `a = 2` (1 ลืม −9, 6 ลืมยกกำลังสอง 3)',
        en: '`y = a(x − 2)² − 9`; plug in (5, 9): `9 = a(3)² − 9` → `9a = 18` → `a = 2`. (1 forgets the −9; 6 forgets to square the 3.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => (9 - -9) / (5 - 2) ** 2, want: 2 },
    },
    {
      id: 'q8',
      q: { th: 'กราฟของ `y = a(x + 1)(x − k)` เป็นพาราโบลาที่มีจุดยอดอยู่ที่ x = 3 ค่า k เท่ากับเท่าใด', en: 'The graph of `y = a(x + 1)(x − k)` is a parabola whose vertex has x-coordinate 3. What is the value of k?' },
      choices: ['5', '7', '4', '2'],
      answer: 1,
      explain: {
        th: 'รากคือ −1 และ k จุดยอดอยู่กึ่งกลาง: `(−1 + k)/2 = 3` → `k = 7` (5 มาจากอ่านรากผิดเป็น +1)',
        en: 'The roots are −1 and k, and the vertex is halfway: `(−1 + k)/2 = 3` → `k = 7`. (5 comes from misreading the root as +1.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => 2 * 3 - -1, want: 7 },
    },
    {
      id: 'q9',
      q: { th: 'เส้นตรง `y = x + 1` ตัดพาราโบลา `y = x² − 3x + 4` กี่จุด', en: 'At how many points does the line `y = x + 1` intersect the parabola `y = x² − 3x + 4`?' },
      choices: ['2', '1', '0', '3'],
      answer: 0,
      explain: {
        th: 'ตั้งให้เท่ากัน `x² − 3x + 4 = x + 1` → `x² − 4x + 3 = 0` → `D = 16 − 12 = 4 > 0` จึงตัด 2 จุด (คือ x = 1 และ 3) เส้นตรงกับพาราโบลาตัดกันได้ไม่เกิน 2 จุด',
        en: 'Set equal: `x² − 3x + 4 = x + 1` → `x² − 4x + 3 = 0` → `D = 16 − 12 = 4 > 0`, so 2 points (at x = 1 and 3). A line and a parabola can never meet more than twice.',
      },
      lesson: L('quadratics'),
      calc: {
        got: () => {
          const D = 16 - 12;
          return D > 0 ? 2 : D === 0 ? 1 : 0;
        },
        want: 2,
      },
    },
    {
      id: 'q10',
      q: {
        th: 'ระบบสมการ `y = 2x − c` และ `y = x² + 4` โดย c เป็นค่าคงที่ ค่า c ใดทำให้ระบบไม่มีคำตอบที่เป็นจำนวนจริง',
        en: 'In the system `y = 2x − c` and `y = x² + 4`, c is a constant. For which value of c does the system have no real solutions?',
      },
      choices: ['−5', '−4', '−3', '0'],
      answer: 3,
      explain: {
        th: '`x² + 4 = 2x − c` → `x² − 2x + (4 + c) = 0` ไม่มีคำตอบเมื่อ `D = 4 − 4(4 + c) < 0` → `−12 − 4c < 0` → `c > −3` มีแค่ 0 (c = −3 ให้ D = 0 ตัดจุดเดียว, −4 และ −5 ให้ D > 0)',
        en: '`x² + 4 = 2x − c` → `x² − 2x + (4 + c) = 0`. No solutions when `D = 4 − 4(4 + c) < 0` → `−12 − 4c < 0` → `c > −3`. Only 0 works. (c = −3 gives D = 0, one point; −4 and −5 give D > 0.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => [-5, -4, -3, 0].find((c) => 4 - 4 * (4 + c) < 0)!, want: 0 },
    },
    {
      id: 'q11',
      q: {
        th: 'กำไรรายสัปดาห์ (ดอลลาร์) ของร้านจากการขายชุดอุปกรณ์ n ชุด จำลองด้วย `P(n) = −2n² + 120n − 1,000` ควรขายกี่ชุดจึงได้กำไรสูงสุด',
        en: 'A shop’s weekly profit, in dollars, from selling n kits is modelled by `P(n) = −2n² + 120n − 1,000`. How many kits should it sell to maximise profit?',
      },
      choices: ['60', '30', '800', '20'],
      answer: 1,
      explain: {
        th: 'จุดยอด `n = −b/(2a) = −120/(−4) = 30` ชุด (800 คือกำไรสูงสุด P(30) = −1,800 + 3,600 − 1,000 ไม่ใช่จำนวนชุด, 60 คือ −b/a ลืมหาร 2)',
        en: 'Vertex: `n = −b/(2a) = −120/(−4) = 30` kits. (800 is the maximum profit, P(30) = −1,800 + 3,600 − 1,000, not the number of kits; 60 is −b/a, forgetting the 2.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => -120 / (2 * -2), want: 30 },
    },
    {
      id: 'q12',
      q: {
        th: 'ลูกบอลถูกโยนขึ้นจากระเบียง ความสูง (เมตร) หลัง t วินาทีคือ `h(t) = −4.9t² + 19.6t + 24.5` ลูกบอลตกถึงพื้นเมื่อใด',
        en: 'A ball is thrown upward from a balcony. Its height in metres after t seconds is `h(t) = −4.9t² + 19.6t + 24.5`. When does it hit the ground?',
      },
      choices: ['1 s', '2 s', '4 s', '5 s'],
      answer: 3,
      explain: {
        th: 'ถึงพื้นเมื่อ h = 0: ดึง −4.9 ออก `−4.9(t² − 4t − 5) = 0` → `(t − 5)(t + 1) = 0` → t = 5 (ตัด −1 ทิ้งเพราะเวลาติดลบ) ตัวลวง 2 s คือเวลาที่สูงสุด, 4 s คือผลบวกราก, 1 s คือรากที่ติดลบแล้วตัดเครื่องหมายทิ้ง',
        en: 'Ground means h = 0: factor out −4.9: `−4.9(t² − 4t − 5) = 0` → `(t − 5)(t + 1) = 0` → t = 5 (reject −1, negative time). Traps: 2 s is the time of the maximum, 4 s is the sum of the roots, 1 s is the negative root with its sign dropped.',
      },
      lesson: L('quadratics'),
      calc: { got: () => (-19.6 - Math.sqrt(19.6 ** 2 + 4 * 4.9 * 24.5)) / (2 * -4.9), want: 5, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'ถ้าแก้ `x² + 8x = 5` ด้วยการทำกำลังสองสมบูรณ์ได้ `x = −4 ± √k` ค่า k เท่ากับเท่าใด', en: 'Solving `x² + 8x = 5` by completing the square gives `x = −4 ± √k`. What is k?' },
      choices: ['21', '11', '16', '5'],
      answer: 0,
      explain: {
        th: 'เติม `(8/2)² = 16` ทั้งสองข้าง: `x² + 8x + 16 = 21` → `(x + 4)² = 21` → `x = −4 ± √21` (11 คือเอา 16 − 5 เหมือนย้ายข้างผิด)',
        en: 'Add `(8/2)² = 16` to both sides: `x² + 8x + 16 = 21` → `(x + 4)² = 21` → `x = −4 ± √21`. (11 is 16 − 5, a side-switching slip.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => 5 + (8 / 2) ** 2, want: 21 },
    },
    {
      id: 'q14',
      q: { th: 'สมการ `x² + kx + 16 = 0` มีรากจริงสองค่าที่ต่างกัน ค่า k ใดเป็นไปได้', en: 'The equation `x² + kx + 16 = 0` has two distinct real roots. Which of the following could be the value of k?' },
      choices: ['−9', '−8', '0', '8'],
      answer: 0,
      explain: {
        th: 'ต้องการ `D = k² − 64 > 0` → `|k| > 8` มีแค่ −9 (k = ±8 ให้ D = 0 รากซ้ำ, k = 0 ให้ D < 0)',
        en: 'We need `D = k² − 64 > 0` → `|k| > 8`. Only −9 works. (k = ±8 gives D = 0, a repeated root; k = 0 gives D < 0.)',
      },
      lesson: L('quadratics'),
      calc: { got: () => [-9, -8, 0, 8].find((k) => k * k - 64 > 0)!, want: -9 },
    },
    {
      id: 'q15',
      q: { th: 'สำหรับ `f(x) = x² − x − 12` รูปใดที่เท่ากับ f(x) และแสดงจุดตัดแกน x เป็นค่าคงที่', en: 'For `f(x) = x² − x − 12`, which equivalent form displays the x-intercepts of the graph as constants?' },
      choices: ['f(x) = (x + 4)(x − 3)', 'f(x) = (x − ½)² − 49/4', 'f(x) = (x − 4)(x + 3)', 'f(x) = x(x − 1) − 12'],
      answer: 2,
      explain: {
        th: 'รูปแยกตัวประกอบแสดงราก: `(x − 4)(x + 3)` → จุดตัดแกน x คือ 4 และ −3 (ข้อ A คูณได้ x² + x − 12 ไม่เท่ากับ f, ข้อ B เท่ากับ f แต่แสดงจุดยอด, ข้อ D เท่ากันแต่ไม่แสดงราก)',
        en: 'Factored form shows the roots: `(x − 4)(x + 3)` → x-intercepts 4 and −3. (A expands to x² + x − 12, not f; B is equivalent but shows the vertex; D is equivalent but shows no roots.)',
      },
      lesson: L('quadratics'),
    },
    {
      id: 'q16',
      q: {
        th: 'ในระนาบ xy เส้นตรง `y = 3x + b` ตัดพาราโบลา `y = x² + bx − 1` ที่จุด (2, k) โดย b เป็นค่าคงที่ ค่า k เท่ากับเท่าใด',
        en: 'In the xy-plane, the line `y = 3x + b` intersects the parabola `y = x² + bx − 1` at the point (2, k). If b is a constant, what is the value of k?',
      },
      choices: ['3', '6', '9', '7'],
      answer: 2,
      explain: {
        th: 'จุด (2, k) อยู่บนทั้งสองกราฟ แทนในทั้งสองสมการ: `k = 3(2) + b = 6 + b` และ `k = 2² + 2b − 1 = 3 + 2b` ตั้งให้เท่ากัน `6 + b = 3 + 2b` → `b = 3` จึง `k = 6 + 3 = 9` (3 คือ b ไม่ใช่ k, 6 ลืม b, 7 เครื่องหมายของ −1 ผิดได้ b = 1)',
        en: 'The point (2, k) is on both graphs, so plug it into both: `k = 3(2) + b = 6 + b` and `k = 2² + 2b − 1 = 3 + 2b`. Set equal: `6 + b = 3 + 2b` → `b = 3`, so `k = 6 + 3 = 9`. (3 is b, not k; 6 forgets b; 7 flips the sign of the −1, giving b = 1.)',
      },
      lesson: L('quadratics'),
      calc: {
        got: () => {
          const b = 3 * 2 - (2 ** 2 - 1); // 6 + b = (4 − 1) + 2b
          return 3 * 2 + b;
        },
        want: 9,
      },
    },
  ],
};

// ── Ch. 16 · Synthetic division ────────────────────────────────────────────

const synthetic: Lesson = {
  id: 'synthetic-division',
  title: { th: 'การหารพหุนามและการหารสังเคราะห์ (Synthetic division)', en: 'Polynomial division & synthetic division' },
  summary: {
    th: 'หารพหุนามด้วยวิธีหารยาวและตารางการหารสังเคราะห์ เขียนผลเป็น ผลหาร + เศษ/ตัวหาร แปลงเป็นรูปที่เท่ากัน และใช้ทฤษฎีบทเศษเหลือกับทฤษฎีบทตัวประกอบหาเศษหรือค่าคงที่ที่ไม่รู้โดยไม่ต้องหาร',
    en: 'Dividing polynomials by long division and by the synthetic-division table, writing the result as quotient + remainder/divisor, matching equivalent forms, and using the remainder and factor theorems to get remainders or unknown constants without dividing.',
  },
  minutes: 25,
  group: MATH.algebra,
  ref: PANDA(16),
  covers: ['P16:performing-synthetic-division', 'P16:equivalent-expressions', 'P16:the-remainder-theorem'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Polynomial', th: 'พหุนาม (ผลบวกของพจน์ axⁿ เช่น 2x³ − x + 5)' },
        { en: 'Degree', th: 'ดีกรี (กำลังสูงสุดของ x)' },
        { en: 'Leading term / coefficient', th: 'พจน์นำ / สัมประสิทธิ์นำ (พจน์ที่กำลังสูงสุด)' },
        { en: 'Dividend', th: 'ตัวตั้ง (สิ่งที่ถูกหาร)' },
        { en: 'Divisor', th: 'ตัวหาร' },
        { en: 'Quotient', th: 'ผลหาร' },
        { en: 'Remainder', th: 'เศษ' },
        { en: 'Long division', th: 'การหารยาว' },
        { en: 'Synthetic division', th: 'การหารสังเคราะห์ (ตารางสัมประสิทธิ์)', note: { th: 'The College Panda ใช้คำนี้เรียกการหารยาวด้วย', en: 'The College Panda uses this name for long division too' } },
        { en: 'Factor', th: 'ตัวประกอบ (หารลงตัว เศษ 0)' },
        { en: 'Divisible by', th: 'หารด้วย … ลงตัว' },
        { en: 'Remainder theorem', th: 'ทฤษฎีบทเศษเหลือ' },
        { en: 'Factor theorem', th: 'ทฤษฎีบทตัวประกอบ' },
        { en: 'Equivalent', th: 'เท่ากันทุกค่า x (รูปต่างกันแต่เป็นพหุนามเดียวกัน)' },
      ],
    },

    { kind: 'heading', text: { th: '1. วิธีหารพหุนาม (Performing synthetic division)', en: '1. Performing the division' } },
    {
      kind: 'text',
      body: {
        th: 'การหารพหุนามใช้ตรรกะเดียวกับการหารยาวตัวเลขตอนประถม ทบทวน: `47 ÷ 5` ได้ 9 เศษ 2 เขียนได้สองแบบ `47/5 = 9 + 2/5` (จำนวนคละ) และ `47 = 5 × 9 + 2`\n\n**การหารยาวพหุนาม (long division)** ทำวนสี่จังหวะจนกว่าจะเหลือค่าคงที่ (หรือดีกรีของเศษน้อยกว่าตัวหาร)\n\n1. **หาร** พจน์นำของสิ่งที่เหลือด้วยพจน์นำของตัวหาร เขียนผลไว้ด้านบน (เป้าหมายคือ "จับคู่" พจน์กำลังสูงสุดให้หายไป)\n2. **คูณ** ผลนั้นกับตัวหารทั้งตัว เขียนไว้ด้านล่าง\n3. **ลบ** ทุกพจน์ (เปลี่ยนเครื่องหมายทุกตัวแล้วบวก นี่คือจุดที่พลาดบ่อยที่สุด)\n4. **ดึงพจน์ถัดไปลงมา** แล้ววนใหม่\n\n**พจน์ที่หายไปต้องใส่ 0 จองที่ไว้** เช่น `x³ − 7x + 6` ต้องเขียนเป็น `x³ + 0x² − 7x + 6` ไม่อย่างนั้นคอลัมน์จะเลื่อนผิด\n\nดูตารางด้านล่าง: `(2x³ − 3x² − 11x + 6) ÷ (x − 2)` ได้ผลหาร `2x² + x − 9` เศษ `−12` เขียนผลได้ว่า\n\n`(2x³ − 3x² − 11x + 6)/(x − 2) = 2x² + x − 9 − 12/(x − 2)`\n\nหรือในรูป **ตัวตั้ง = ตัวหาร × ผลหาร + เศษ**: `2x³ − 3x² − 11x + 6 = (x − 2)(2x² + x − 9) − 12`\n\n**การหารสังเคราะห์แท้ (synthetic division)** เป็นทางลัดเมื่อตัวหารเป็น `x − r` ใช้แค่สัมประสิทธิ์\n\n1. เขียน r ไว้ในกล่องซ้าย (หารด้วย x − 2 ใช้ r = 2, หารด้วย x + 3 ใช้ r = −3) และเขียนสัมประสิทธิ์เรียงจากกำลังสูงไปต่ำ (ใส่ 0 ให้พจน์ที่หาย)\n2. **ดึงตัวแรกลงมา**\n3. **คูณด้วย r** เขียนใต้สัมประสิทธิ์ถัดไป แล้ว **บวก** วนจนสุดแถว\n4. ตัวสุดท้ายคือ **เศษ** ตัวอื่นคือสัมประสิทธิ์ของ **ผลหาร** ซึ่งดีกรีลดลง 1\n\nตัวอย่างเดิม r = 2 กับ 2, −3, −11, 6: ดึง 2 ลง → 2·2 = 4, −3 + 4 = 1 → 1·2 = 2, −11 + 2 = −9 → −9·2 = −18, 6 − 18 = −12 ได้ 2, 1, −9 | −12 ตรงกับการหารยาว\n\nถ้าตัวหารเป็น `ax + b` (เช่น 2x − 1) ใช้ r = −b/a (= 1/2) แล้วหารผลหารที่ได้ด้วย a ส่วนเศษเท่าเดิม\n\n**หมายเหตุเรื่องชื่อ:** หนังสือ The College Panda เรียกการหารยาวแบบด้านบนว่า "synthetic division" ส่วนตำราทั่วไปใช้ชื่อนี้กับตารางสัมประสิทธิ์ ทั้งสองวิธีได้ผลหารและเศษเดียวกัน ใช้วิธีไหนก็ได้',
        en: 'Polynomial division follows the same logic as long division with numbers. Recall: `47 ÷ 5` is 9 remainder 2, which can be written as `47/5 = 9 + 2/5` (a mixed number) or as `47 = 5 × 9 + 2`.\n\n**Polynomial long division** repeats four moves until only a constant is left (or, in general, until the remainder has a lower degree than the divisor):\n\n1. **Divide** the leading term of what is left by the leading term of the divisor, and write the result on top (the aim is to "match" and cancel the highest power).\n2. **Multiply** that result by the whole divisor and write it underneath.\n3. **Subtract** every term (flip every sign and add: the most common place to slip).\n4. **Bring down** the next term and repeat.\n\n**Missing powers need a 0 placeholder:** write `x³ − 7x + 6` as `x³ + 0x² − 7x + 6`, or the columns drift.\n\nThe table below divides `(2x³ − 3x² − 11x + 6) ÷ (x − 2)`: quotient `2x² + x − 9`, remainder `−12`. So\n\n`(2x³ − 3x² − 11x + 6)/(x − 2) = 2x² + x − 9 − 12/(x − 2)`\n\nor, as **dividend = divisor × quotient + remainder**: `2x³ − 3x² − 11x + 6 = (x − 2)(2x² + x − 9) − 12`.\n\n**True synthetic division** is a shortcut when the divisor is `x − r`; it uses only the coefficients:\n\n1. Put r in a box on the left (dividing by x − 2 uses r = 2; by x + 3 uses r = −3) and list the coefficients from the highest power down (0 for any missing power).\n2. **Bring the first one down.**\n3. **Multiply by r**, write it under the next coefficient, and **add**. Repeat to the end.\n4. The last number is the **remainder**; the others are the coefficients of the **quotient**, one degree lower.\n\nSame example, r = 2 with 2, −3, −11, 6: bring down 2 → 2·2 = 4, −3 + 4 = 1 → 1·2 = 2, −11 + 2 = −9 → −9·2 = −18, 6 − 18 = −12. Result 2, 1, −9 | −12, matching the long division.\n\nFor a divisor `ax + b` (such as 2x − 1), use r = −b/a (= 1/2), then divide the quotient you get by a; the remainder stays the same.\n\n**A note on names:** The College Panda calls the long-division layout above "synthetic division"; most textbooks use that name for the coefficient table. Both give the same quotient and remainder, so use either.',
      },
    },
    {
      kind: 'table',
      caption: { th: 'การหารยาว (2x³ − 3x² − 11x + 6) ÷ (x − 2) ทีละรอบ', en: 'Long division (2x³ − 3x² − 11x + 6) ÷ (x − 2), round by round' },
      head: [{ th: 'รอบ', en: 'Round' }, { th: 'หารพจน์นำ', en: 'Divide leading terms' }, { th: 'คูณกลับ', en: 'Multiply back' }, { th: 'ลบแล้วดึงลง', en: 'Subtract, bring down' }],
      rows: [
        ['1', '2x³ ÷ x = 2x²', '2x²(x − 2) = 2x³ − 4x²', '(2x³ − 3x²) − (2x³ − 4x²) = x² → x² − 11x'],
        ['2', 'x² ÷ x = x', 'x(x − 2) = x² − 2x', '(x² − 11x) − (x² − 2x) = −9x → −9x + 6'],
        ['3', '−9x ÷ x = −9', '−9(x − 2) = −9x + 18', '(−9x + 6) − (−9x + 18) = −12 = remainder'],
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ความสัมพันธ์ของการหาร', en: 'The division identity' },
      expr: 'Dividend = Divisor × Quotient + Remainder      P(x) = (x − r)·Q(x) + R',
      vars: [
        { sym: 'Q(x)', meaning: { th: 'ผลหาร ดีกรีน้อยกว่า P หนึ่งเมื่อหารด้วย x − r', en: 'the quotient, one degree below P when dividing by x − r' } },
        { sym: 'R', meaning: { th: 'เศษ ดีกรีต้องน้อยกว่าตัวหาร (หารด้วยตัวหารเชิงเส้น เศษเป็นค่าคงที่)', en: 'the remainder; its degree is below the divisor’s (a constant for a linear divisor)' } },
      ],
    },
    { kind: 'formula', label: { th: 'เขียนแบบเศษส่วน', en: 'As a fraction' }, expr: 'P(x)/(x − r) = Q(x) + R/(x − r)' },
    {
      kind: 'figure',
      id: 'ma3-synthetic',
      params: { a3: 2, a2: -3, a1: -11, a0: 6, r: 2 },
      caption: {
        th: 'ตั้งไว้ที่ (2x³ − 3x² − 11x + 6) ÷ (x − 2): ดึงลง คูณ 2 บวก ได้ผลหาร 2x² + x − 9 เศษ −12 และ P(2) = −12 เท่ากับเศษพอดี ลองเปลี่ยน r เป็น 3 แล้วดูเศษกลายเป็น 0 แปลว่า x − 3 เป็นตัวประกอบ',
        en: 'Set to (2x³ − 3x² − 11x + 6) ÷ (x − 2): bring down, multiply by 2, add. Quotient 2x² + x − 9, remainder −12, and P(2) = −12 matches it. Change r to 3 and the remainder becomes 0, so x − 3 is a factor.',
      },
    },

    { kind: 'heading', text: { th: '2. นิพจน์ที่เท่ากัน (Equivalent expressions)', en: '2. Equivalent expressions' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์มักไม่สั่งให้ "หาร" ตรง ๆ แต่ให้รูปที่เท่ากันมาแล้วถามส่วนที่หายไป ทุกแบบคือ **ตัวตั้ง = ตัวหาร × ผลหาร + เศษ** ในชุดเสื้อต่างกัน\n\n- `P(x)/(x + 2)` เขียนในรูป `A + B/(x + 2)` → A คือผลหาร, B คือเศษ\n- `P(x)` เขียนในรูป `A(x − 3) + R` → A คือผลหาร, R คือเศษ (ตัวหารคือ x − 3)\n- `P(x) = (ax + b)(x − 2) + c` → ax + b คือผลหาร, c คือเศษ ถามหา a + b + c ก็หารแล้วบวก\n\n**ทางลัด 1: แทนตัวเลข (plug in numbers)** เลือก x ง่าย ๆ ที่ไม่ทำให้ตัวหารเป็นศูนย์ (เช่น x = 0 หรือ 2) คำนวณนิพจน์เดิม แล้วทดสอบทุกตัวเลือก ตัวที่ได้ค่าไม่ตรงตัดทิ้ง ถ้าเหลือมากกว่าหนึ่งข้อ ลอง x อีกค่า วิธีนี้มักเร็วกว่าการหาร\n\n**ทางลัด 2: เทียบสัมประสิทธิ์ (matching coefficients)** กระจายรูปที่ให้มาแล้วเทียบกับพหุนามเดิมทีละกำลัง\n\n**ทางลัด 3: ถามแค่เศษ** ใช้ทฤษฎีบทเศษเหลือในหัวข้อถัดไป ไม่ต้องหารเลย',
        en: 'Questions rarely say "divide". They hand you an equivalent form and ask for a missing piece. Every version is **dividend = divisor × quotient + remainder** in different clothes:\n\n- `P(x)/(x + 2)` written as `A + B/(x + 2)` → A is the quotient, B the remainder.\n- `P(x)` written as `A(x − 3) + R` → A is the quotient, R the remainder (the divisor is x − 3).\n- `P(x) = (ax + b)(x − 2) + c` → ax + b is the quotient, c the remainder; for a + b + c, divide and add.\n\n**Shortcut 1: plug in numbers.** Pick an easy x that does not make the divisor zero (x = 0 or 2, say), evaluate the original, and test every choice. Cross out mismatches; if more than one survives, try another x. Often faster than dividing.\n\n**Shortcut 2: match coefficients.** Expand the given form and compare it with the original power by power.\n\n**Shortcut 3: if only the remainder is asked,** use the remainder theorem in the next section; no division at all.',
      },
    },
    { kind: 'formula', label: { th: 'ตำแหน่งของแต่ละส่วน', en: 'Where each piece sits' }, expr: 'P(x)/(x − r) = Q(x) + R/(x − r)   ⇔   P(x) = Q(x)·(x − r) + R' },

    { kind: 'heading', text: { th: '3. ทฤษฎีบทเศษเหลือ (The remainder theorem)', en: '3. The remainder theorem' } },
    {
      kind: 'text',
      body: {
        th: '**ทฤษฎีบทเศษเหลือ (remainder theorem):** เมื่อหาร P(x) ด้วย `x − r` เศษเท่ากับ `P(r)` คือแทนค่า x ที่ทำให้ตัวหารเป็นศูนย์ลงในพหุนาม\n\n**ทำไมจริง:** จาก `P(x) = (x − r)Q(x) + R` แทน x = r ได้ `P(r) = 0 · Q(r) + R = R` ตรงไปตรงมา\n\n- หารด้วย `x − 4` → แทน x = 4\n- หารด้วย `x + 1` → แทน x = −1 (ระวังเครื่องหมาย)\n- หารด้วย `2x − 1` → แทน x = 1/2 และทั่วไป หารด้วย `ax + b` → แทน `x = −b/a`\n\n**ทฤษฎีบทตัวประกอบ (factor theorem)** คือกรณีเศษเป็นศูนย์: ประโยคต่อไปนี้ความหมายเดียวกันหมด\n\n- `P(r) = 0`\n- `x − r` เป็นตัวประกอบ (factor) ของ P(x)\n- P(x) หารด้วย `x − r` ลงตัว (divisible by)\n- r เป็นราก/จุดตัดแกน x ของ P\n\nเหมือนที่ 3 เป็นตัวประกอบของ 18 เพราะ 18 ÷ 3 เศษ 0\n\n**รูปแบบโจทย์**\n\n- ให้ตาราง x กับ p(x) แล้วถามตัวประกอบ → หาแถวที่ p(x) = 0 ถ้า p(5) = 0 ตัวประกอบคือ `x − 5` (ไม่ใช่ x + 5) ถ้า p(1/3) = 0 ตัวประกอบคือ `3x − 1`\n- ถามเศษเมื่อหารด้วย x + 3 → อ่านค่า p(−3) จากตารางได้เลย\n- พหุนามมีค่าคงที่ k ที่ไม่รู้ และ "หารด้วย x − 2 ลงตัว" → ตั้ง `P(2) = 0` แก้หา k ถ้าบอกเศษมา ก็ตั้ง P(2) = เศษ\n- มีตัวประกอบสองตัวและค่าคงที่สองตัว → ได้สมการสองสมการ แก้ระบบ\n- ตัวเลือกแบบ I, II, III → ทดสอบแต่ละตัวหารด้วยการแทนค่า\n- พหุนามใช้ตัวแปรอื่นหรือมีสองตัวแปร เช่น "y − 1 เป็นตัวประกอบของพหุนามในตัวแปร y ที่มี x ปนอยู่" → แทน y = 1 ให้ทั้งก้อนเป็น 0 แล้วรวมพจน์ที่มี x (ต้องเป็น 0 ทุกค่า x จึงตั้งสัมประสิทธิ์รวมของ x = 0)\n\n**ข้อจำกัด:** ทฤษฎีบทนี้ใช้กับตัวหารเชิงเส้น (ax + b) เท่านั้น (The College Panda เรียกตัวหารแบบนี้ว่า "monomial" แต่จริง ๆ คือทวินามเชิงเส้น) ถ้าหารด้วย x² + 2 ต้องหารยาวจริง (ข้อสอบแนว SAT ไม่ถาม)',
        en: '**The remainder theorem:** when P(x) is divided by `x − r`, the remainder is `P(r)`: plug the value that makes the divisor zero into the polynomial.\n\n**Why it holds:** from `P(x) = (x − r)Q(x) + R`, put x = r: `P(r) = 0 · Q(r) + R = R`. That is all.\n\n- Divide by `x − 4` → plug in x = 4.\n- Divide by `x + 1` → plug in x = −1 (watch the sign).\n- Divide by `2x − 1` → plug in x = 1/2; in general, for `ax + b` plug in `x = −b/a`.\n\n**The factor theorem** is the zero-remainder case. These all say the same thing:\n\n- `P(r) = 0`\n- `x − r` is a factor of P(x)\n- P(x) is divisible by `x − r`\n- r is a root / x-intercept of P\n\njust as 3 is a factor of 18 because 18 ÷ 3 leaves 0.\n\n**Question patterns**\n\n- A table of x and p(x), "which must be a factor?" → find the row with p(x) = 0. If p(5) = 0 the factor is `x − 5` (not x + 5); if p(1/3) = 0 it is `3x − 1`.\n- "Remainder when divided by x + 3?" → read p(−3) straight from the table.\n- An unknown constant k and "divisible by x − 2" → set `P(2) = 0` and solve for k; if a remainder is given, set P(2) equal to it.\n- Two factors and two unknowns → two equations, solve the system.\n- I / II / III choices → test each divisor by substitution.\n- A polynomial in another letter, or in two variables, such as "y − 1 is a factor of a polynomial in y that also contains x" → put y = 1 so the whole thing is 0, then collect the x terms (they must vanish for every x, so their total coefficient is 0).\n\n**Limit:** the theorem is for linear divisors (ax + b) only (The College Panda calls these divisors "monomials"; strictly they are linear binomials). Dividing by x² + 2 needs real long division (SAT-style papers do not ask it).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทฤษฎีบทเศษเหลือ', en: 'Remainder theorem' },
      expr: 'P(x) ÷ (x − r)  →  remainder = P(r)      P(x) ÷ (ax + b)  →  remainder = P(−b/a)',
    },
    { kind: 'formula', label: { th: 'ทฤษฎีบทตัวประกอบ', en: 'Factor theorem' }, expr: 'P(r) = 0  ⇔  (x − r) is {a} factor of P(x)  ⇔  P(x) is divisible by (x − r)' },

    {
      kind: 'example',
      q: { th: 'นิพจน์ `(8x + 5)/(x + 2)` เท่ากับข้อใด', en: 'The expression `(8x + 5)/(x + 2)` is equivalent to which of the following?' },
      choices: ['8 + 11/(x + 2)', '8 − 11/(x + 2)', '8 + 5/(x + 2)', '4 + 5/(x + 2)', NONE],
      answer: 1,
      steps: [
        { th: 'หาร: `8x ÷ x = 8` → `8(x + 2) = 8x + 16` → ลบ: `(8x + 5) − (8x + 16) = −11` ผลหาร 8 เศษ −11', en: 'Divide: `8x ÷ x = 8` → `8(x + 2) = 8x + 16` → subtract: `(8x + 5) − (8x + 16) = −11`. Quotient 8, remainder −11.' },
        { th: 'ผลคือ `8 − 11/(x + 2)` ตอบ B', en: 'So the result is `8 − 11/(x + 2)`. Answer B.' },
        { th: 'เช็กด้วยการแทน x = 0: นิพจน์เดิม `5/2 = 2.5` และ `8 − 11/2 = 2.5` ตรงกัน (ข้อ A ได้ 13.5, ข้อ C ได้ 10.5, ข้อ D ได้ 6.5 ตกหมด) ข้อ A ผิดเพราะลบแล้วเครื่องหมายผิด (5 − 16 = −11 ไม่ใช่ +11)', en: 'Check with x = 0: the original is `5/2 = 2.5` and `8 − 11/2 = 2.5`. (A gives 13.5, C gives 10.5, D gives 6.5: all out.) A gets the sign wrong in 5 − 16 = −11.' },
      ],
      calc: { got: () => (8 * 3 + 5) / (3 + 2), want: 8 - 11 / (3 + 2), tol: 1e-9 },
    },
    {
      kind: 'example',
      q: { th: 'เมื่อหาร `x³ − 7x + 6` ด้วย `x + 3` ผลหารคือข้อใด', en: 'When `x³ − 7x + 6` is divided by `x + 3`, what is the quotient?' },
      choices: ['x² − 3x + 2', 'x² + 3x + 2', 'x − 10', NONE],
      answer: 0,
      steps: [
        { th: 'ตัวหาร x + 3 = x − (−3) จึงใช้ r = −3 และต้องใส่ 0 แทนพจน์ x² ที่หายไป: สัมประสิทธิ์ `1, 0, −7, 6`', en: 'x + 3 = x − (−3), so r = −3, and the missing x² term needs a 0: coefficients `1, 0, −7, 6`.' },
        { th: 'ดึง 1 ลง → 1·(−3) = −3, 0 − 3 = −3 → (−3)(−3) = 9, −7 + 9 = 2 → 2·(−3) = −6, 6 − 6 = 0', en: 'Bring down 1 → 1·(−3) = −3, 0 − 3 = −3 → (−3)(−3) = 9, −7 + 9 = 2 → 2·(−3) = −6, 6 − 6 = 0.' },
        { th: 'ผลหาร `x² − 3x + 2` เศษ 0 ตอบ A (เศษ 0 แปลว่า x + 3 เป็นตัวประกอบ: `x³ − 7x + 6 = (x + 3)(x − 1)(x − 2)`)', en: 'Quotient `x² − 3x + 2`, remainder 0. Answer A. (Remainder 0 means x + 3 is a factor: `x³ − 7x + 6 = (x + 3)(x − 1)(x − 2)`.)' },
        { th: 'ตัวลวง: x² + 3x + 2 ใช้ r = +3 (ได้เศษ 12), x − 10 ลืมใส่ 0 จองที่ของ x² (ใช้ 1, −7, 6)', en: 'Traps: x² + 3x + 2 uses r = +3 (remainder 12); x − 10 forgets the 0 placeholder for x² (uses 1, −7, 6).' },
      ],
    },
    {
      kind: 'example',
      q: { th: 'นิพจน์ `3x² + 2x − 5` เขียนได้ในรูป `A(x − 2) + R` โดย A เป็นนิพจน์ของ x และ R เป็นค่าคงที่ R เท่ากับเท่าใด', en: 'The expression `3x² + 2x − 5` can be written as `A(x − 2) + R`, where A is an expression in x and R is a constant. What is R?' },
      choices: ['−5', '3', '0', '11'],
      answer: 3,
      steps: [
        { th: 'รูปนี้คือ ตัวหาร × ผลหาร + เศษ โดยตัวหารคือ x − 2 ดังนั้น R คือเศษ', en: 'This is divisor × quotient + remainder with divisor x − 2, so R is the remainder.' },
        { th: 'ทฤษฎีบทเศษเหลือ: `R = P(2) = 3(4) + 2(2) − 5 = 12 + 4 − 5 = 11` ตอบ D', en: 'Remainder theorem: `R = P(2) = 3(4) + 2(2) − 5 = 12 + 4 − 5 = 11`. Answer D.' },
        { th: 'เช็ก: `(x − 2)(3x + 8) + 11 = 3x² + 2x − 16 + 11 = 3x² + 2x − 5` ✓ (3 คือ P(−2) แทนเครื่องหมายผิด, −5 คืออ่านค่าคงที่เดิมเป็นเศษ, 0 คือคิดว่า x − 2 เป็นตัวประกอบ)', en: 'Check: `(x − 2)(3x + 8) + 11 = 3x² + 2x − 16 + 11 = 3x² + 2x − 5` ✓. (3 is P(−2), the wrong sign; −5 just reads the original constant; 0 assumes x − 2 is a factor.)' },
      ],
      calc: { got: () => 3 * 2 ** 2 + 2 * 2 - 5, want: 11 },
    },
    {
      kind: 'example',
      q: { th: '`f(x) = x³ + kx² − 5x + 6` โดย k เป็นค่าคงที่ ถ้า f(x) หารด้วย x + 2 ลงตัว k เท่ากับเท่าใด', en: 'In `f(x) = x³ + kx² − 5x + 6`, k is a constant. If f(x) is divisible by x + 2, what is the value of k?' },
      choices: ['−1', '2', '−2', '4', NONE],
      answer: 2,
      steps: [
        { th: 'หารลงตัว = เศษ 0 → ทฤษฎีบทเศษเหลือ: `f(−2) = 0` (x + 2 เป็นศูนย์เมื่อ x = −2)', en: 'Divisible means remainder 0 → remainder theorem: `f(−2) = 0` (x + 2 is zero at x = −2).' },
        { th: '`(−2)³ + k(−2)² − 5(−2) + 6 = −8 + 4k + 10 + 6 = 4k + 8 = 0` → `k = −2` ตอบ C', en: '`(−2)³ + k(−2)² − 5(−2) + 6 = −8 + 4k + 10 + 6 = 4k + 8 = 0` → `k = −2`. Answer C.' },
        { th: 'ตัวลวง −1 มาจากแทน x = +2 (ได้ 4k + 4 = 0) เช็ก: `x³ − 2x² − 5x + 6 = (x + 2)(x − 1)(x − 3)` ✓', en: 'The trap −1 comes from plugging in x = +2 (giving 4k + 4 = 0). Check: `x³ − 2x² − 5x + 6 = (x + 2)(x − 1)(x − 3)` ✓.' },
      ],
      calc: { got: () => -(-8 + 10 + 6) / 4, want: -2 },
    },
    {
      kind: 'table',
      caption: { th: 'ค่าบางค่าของพหุนาม p(x) (ใช้กับตัวอย่างถัดไป)', en: 'Some values of the polynomial p(x) (for the next example)' },
      head: ['x', '−2', '0', '½', '1', '3'],
      rows: [['p(x)', '5', '−3', '0', '2', '8']],
    },
    {
      kind: 'example',
      q: { th: 'ตารางด้านบนแสดงค่าบางค่าของพหุนาม p(x) ข้อใดต้องเป็นตัวประกอบของ p(x)', en: 'The table above gives some values of the polynomial p(x). Which of the following must be a factor of p(x)?' },
      choices: ['x + 2', 'x + 3', '2x + 1', 'x − 1', '2x − 1'],
      answer: 4,
      steps: [
        { th: 'หาแถวที่ p(x) = 0: `p(½) = 0` ทฤษฎีบทตัวประกอบบอกว่า `x − ½` เป็นตัวประกอบ', en: 'Find where p(x) = 0: `p(½) = 0`, so by the factor theorem `x − ½` is a factor.' },
        { th: 'คูณ 2 ไม่เปลี่ยนการเป็นตัวประกอบ: `2(x − ½) = 2x − 1` ตอบ E', en: 'Multiplying by 2 keeps it a factor: `2(x − ½) = 2x − 1`. Answer E.' },
        { th: 'ตัวลวง: 2x + 1 ผิดเครื่องหมาย (ศูนย์ที่ x = −½), x + 3 เอาค่า p(0) = −3 มาเป็นราก, x − 1 ไม่ได้ เพราะ p(1) = 2 ≠ 0', en: 'Traps: 2x + 1 has the wrong sign (its zero is x = −½); x + 3 treats the output p(0) = −3 as a root; x − 1 fails because p(1) = 2 ≠ 0.' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'เศษจากการหาร `x³ − 2x² + 5` ด้วย `x − 2` คือเท่าใด', en: 'What is the remainder when `x³ − 2x² + 5` is divided by `x − 2`?' },
      choices: ['−11', '5', '1', '0'],
      answer: 1,
      why: { th: '`P(2) = 8 − 8 + 5 = 5` (−11 คือ P(−2) แทนเครื่องหมายผิด)', en: '`P(2) = 8 − 8 + 5 = 5`. (−11 is P(−2), the wrong sign.)' },
      calc: { got: () => 2 ** 3 - 2 * 2 ** 2 + 5, want: 5 },
    },
    {
      kind: 'check',
      q: { th: 'ข้อใดเป็นตัวประกอบของ `x³ − 4x² + x + 6`', en: 'Which of the following is a factor of `x³ − 4x² + x + 6`?' },
      choices: ['x − 1', 'x + 2', 'x + 3', 'x − 3'],
      answer: 3,
      why: {
        th: 'แทนค่าที่ทำให้ตัวหารเป็นศูนย์: P(1) = 4, P(−2) = −20, P(−3) = −60, `P(3) = 27 − 36 + 3 + 6 = 0` จึงเป็น x − 3',
        en: 'Plug in each zero: P(1) = 4, P(−2) = −20, P(−3) = −60, `P(3) = 27 − 36 + 3 + 6 = 0`. So x − 3.',
      },
    },
    {
      kind: 'check',
      q: { th: 'เศษจากการหาร `4x² + 6x − 1` ด้วย `2x + 1` คือเท่าใด', en: 'What is the remainder when `4x² + 6x − 1` is divided by `2x + 1`?' },
      choices: ['−3', '1', '3', '9'],
      answer: 0,
      why: {
        th: '2x + 1 เป็นศูนย์เมื่อ x = −1/2: `4(1/4) + 6(−1/2) − 1 = 1 − 3 − 1 = −3` (3 คือแทน +1/2 ผิดเครื่องหมาย)',
        en: '2x + 1 is zero at x = −1/2: `4(1/4) + 6(−1/2) − 1 = 1 − 3 − 1 = −3`. (3 plugs in +1/2, the wrong sign.)',
      },
      calc: { got: () => 4 * (-0.5) ** 2 + 6 * -0.5 - 1, want: -3 },
    },
    {
      kind: 'check',
      q: { th: 'สำหรับพหุนาม p(x) ถ้า p(4) = 0 ข้อใดต้องเป็นจริง', en: 'For a polynomial p(x), p(4) = 0. Which of the following must be true?' },
      choices: [
        { th: 'x + 4 เป็นตัวประกอบของ p(x)', en: 'x + 4 is a factor of p(x).' },
        { th: 'p(x) หารด้วย 4 ลงตัว', en: 'p(x) is divisible by 4.' },
        { th: 'x − 4 เป็นตัวประกอบของ p(x)', en: 'x − 4 is a factor of p(x).' },
        { th: 'p(0) = 4', en: 'p(0) = 4' },
      ],
      answer: 2,
      why: {
        th: 'ทฤษฎีบทตัวประกอบ: p(r) = 0 ⇔ x − r เป็นตัวประกอบ ที่นี่ r = 4 จึงเป็น x − 4 (x + 4 คือกับดักเครื่องหมาย)',
        en: 'Factor theorem: p(r) = 0 ⇔ x − r is a factor. Here r = 4, so x − 4. (x + 4 is the sign trap.)',
      },
    },
    {
      kind: 'check',
      q: { th: 'เมื่อหารพหุนามดีกรี 3 ด้วย x − 5 ผลหารมีดีกรีเท่าใด', en: 'When a polynomial of degree 3 is divided by x − 5, what is the degree of the quotient?' },
      choices: ['1', '2', '3', '0'],
      answer: 1,
      why: {
        th: 'ตัวหารดีกรี 1 กินกำลังไป 1 ระดับ: `x³ ÷ x = x²` ผลหารจึงดีกรี 2 และเศษเป็นค่าคงที่ (ดีกรี 0)',
        en: 'A degree-1 divisor takes one power away: `x³ ÷ x = x²`, so the quotient has degree 2 and the remainder is a constant (degree 0).',
      },
      calc: { got: () => 3 - 1, want: 2 },
    },

    {
      kind: 'tip',
      body: {
        th: '**เลือกวิธีตามคำถาม**\n- ถามแค่ "เศษ" หรือ "หารลงตัว/เป็นตัวประกอบไหม" → แทนค่า P(r) ไม่ต้องหาร\n- ถาม "ผลหาร" หรือรูป A + B/(x − r) → หาร (ตารางสังเคราะห์เร็วสุด) หรือแทนตัวเลขทดสอบตัวเลือก\n\n**กับดัก:** หารด้วย x + 3 ต้องแทน −3 · ลบทุกพจน์ไม่ใช่แค่พจน์แรก · พจน์ที่หายต้องใส่ 0 · p(a) = 0 ให้ตัวประกอบ x − a · หารด้วย 2x − 1 ใช้ x = 1/2 · ตารางที่ให้ p(0) = −3 ไม่ได้แปลว่า −3 เป็นราก',
        en: '**Pick the method from the question**\n- Only "remainder" or "divisible / is it a factor?" → plug in P(r); no division.\n- "Quotient" or the form A + B/(x − r) → divide (the synthetic table is fastest) or plug numbers into the choices.\n\n**Traps:** dividing by x + 3 means plugging in −3 · subtract every term, not just the first · missing powers get a 0 · p(a) = 0 gives the factor x − a · for 2x − 1 use x = 1/2 · a table entry p(0) = −3 does not make −3 a root.',
      },
    },
    { kind: 'see', to: L('quadratics'), label: { th: 'ทบทวน: รากและการแยกตัวประกอบสมการกำลังสอง', en: 'Review: roots and factoring quadratics' } },
    { kind: 'see', to: L('equation-strategies'), label: { th: 'การเทียบสัมประสิทธิ์ (matching coefficients)', en: 'Matching coefficients' } },
    { kind: 'see', to: L('complex-numbers'), label: { th: 'ต่อด้วย: จำนวนเชิงซ้อน', en: 'Next: complex numbers' } },
  ],
  quiz: [
    {
      id: 's1',
      q: { th: 'นิพจน์ `(9x − 4)/(x − 1)` เท่ากับข้อใด', en: 'The expression `(9x − 4)/(x − 1)` is equivalent to which of the following?' },
      choices: ['9 − 5/(x − 1)', '9 + 5/(x − 1)', '9 − 4/(x − 1)', '5 + 9/(x − 1)'],
      answer: 1,
      explain: {
        th: '`9(x − 1) = 9x − 9` แล้ว `(9x − 4) − (9x − 9) = 5` ผลหาร 9 เศษ 5 → `9 + 5/(x − 1)` (เช็ก x = 0: 4 และ 9 − 5 = 4 ✓)',
        en: '`9(x − 1) = 9x − 9`, then `(9x − 4) − (9x − 9) = 5`: quotient 9, remainder 5 → `9 + 5/(x − 1)`. (Check x = 0: 4 and 9 − 5 = 4 ✓.)',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's2',
      q: { th: 'เศษจากการหาร `x³ + 2x − 7` ด้วย `x − 2` คือเท่าใด', en: 'What is the remainder when `x³ + 2x − 7` is divided by `x − 2`?' },
      choices: ['−19', '−7', '−3', '5'],
      answer: 3,
      explain: {
        th: '`P(2) = 8 + 4 − 7 = 5` (−19 คือ P(−2), −7 คืออ่านค่าคงที่เป็นเศษ)',
        en: '`P(2) = 8 + 4 − 7 = 5`. (−19 is P(−2); −7 just reads the constant term.)',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => 2 ** 3 + 2 * 2 - 7, want: 5 },
    },
    {
      id: 's3',
      q: { th: '`6x² + x − 5` เขียนได้ในรูป `A(2x − 1) + R` โดย R เป็นค่าคงที่ A คือข้อใด', en: '`6x² + x − 5` can be written as `A(2x − 1) + R`, where R is a constant. What is A in terms of x?' },
      choices: ['3x + 2', '3x − 2', '6x + 4', '3x + 1'],
      answer: 0,
      explain: {
        th: 'หาร: `6x² ÷ 2x = 3x` → `3x(2x − 1) = 6x² − 3x` เหลือ `4x − 5` → `4x ÷ 2x = 2` → `2(2x − 1) = 4x − 2` เศษ −3 จึง A = 3x + 2 (6x + 4 คือหารสังเคราะห์ด้วย r = 1/2 แล้วลืมหารด้วย 2)',
        en: 'Divide: `6x² ÷ 2x = 3x` → `3x(2x − 1) = 6x² − 3x`, leaving `4x − 5` → `4x ÷ 2x = 2` → `2(2x − 1) = 4x − 2`, remainder −3. So A = 3x + 2. (6x + 4 is synthetic division with r = 1/2 without dividing by 2.)',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's4',
      q: { th: '`x² + 5x − 3` เขียนได้ในรูป `(ax + b)(x + 2) + c` โดย a, b, c เป็นค่าคงที่ a + b + c เท่ากับเท่าใด', en: '`x² + 5x − 3` can be written as `(ax + b)(x + 2) + c`, where a, b and c are constants. What is a + b + c?' },
      choices: ['15', '4', '−5', '1'],
      answer: 2,
      explain: {
        th: 'หารด้วย x + 2: ผลหาร x + 3 (a = 1, b = 3) และเศษ `P(−2) = 4 − 10 − 3 = −9` ดังนั้น `1 + 3 − 9 = −5` (15 ใช้ P(2) = 11 เป็นเศษ คือแทนเครื่องหมายผิด, 4 ลืมบวก c) เช็ก: `(x + 3)(x + 2) − 9 = x² + 5x + 6 − 9` ✓',
        en: 'Divide by x + 2: quotient x + 3 (a = 1, b = 3) and remainder `P(−2) = 4 − 10 − 3 = −9`, so `1 + 3 − 9 = −5`. (15 uses P(2) = 11 as the remainder, the wrong sign; 4 forgets to add c.) Check: `(x + 3)(x + 2) − 9 = x² + 5x + 6 − 9` ✓.',
      },
      lesson: L('synthetic-division'),
      calc: {
        got: () => {
          const a = 1;
          const b = 5 - 2 * a; // x-coefficient: b + 2a = 5
          const c = -3 - 2 * b; // constant: 2b + c = −3
          return a + b + c;
        },
        want: -5,
      },
    },
    {
      id: 's5',
      q: { th: 'พหุนาม g มีค่า g(−1) = 6, g(0) = −2, g(1) = 3, g(2) = 0 เศษจากการหาร g(x) ด้วย x − 1 คือเท่าใด', en: 'A polynomial g has g(−1) = 6, g(0) = −2, g(1) = 3 and g(2) = 0. What is the remainder when g(x) is divided by x − 1?' },
      choices: ['−2', '3', '6', '0'],
      answer: 1,
      explain: {
        th: 'เศษ = g(1) = 3 (6 คือ g(−1) ใช้กับการหารด้วย x + 1, 0 คือ g(2) บอกว่า x − 2 เป็นตัวประกอบ)',
        en: 'Remainder = g(1) = 3. (6 is g(−1), for dividing by x + 1; 0 is g(2), which says x − 2 is a factor.)',
      },
      lesson: L('synthetic-division'),
      calc: {
        got: () => {
          const g: Record<number, number> = { [-1]: 6, 0: -2, 1: 3, 2: 0 };
          const r = 1; // x − 1 is zero at x = 1
          return g[r];
        },
        want: 3,
      },
    },
    {
      id: 's6',
      q: { th: 'ถ้า `2x³ − x² + kx − 6` หารด้วย `x − 2` ลงตัว ค่าคงที่ k เท่ากับเท่าใด', en: 'If `2x³ − x² + kx − 6` is divisible by `x − 2`, what is the value of the constant k?' },
      choices: ['3', '−13', '−3', '6'],
      answer: 2,
      explain: {
        th: '`P(2) = 16 − 4 + 2k − 6 = 2k + 6 = 0` → `k = −3` (−13 มาจากแทน x = −2 ผิด)',
        en: '`P(2) = 16 − 4 + 2k − 6 = 2k + 6 = 0` → `k = −3`. (−13 comes from plugging in x = −2.)',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => -(16 - 4 - 6) / 2, want: -3 },
    },
    {
      id: 's7',
      q: { th: 'ถ้า x − 1 และ x + 2 เป็นตัวประกอบของ `x³ + ax² + bx − 6` โดย a, b เป็นค่าคงที่ ค่า b เท่ากับเท่าใด', en: 'If x − 1 and x + 2 are both factors of `x³ + ax² + bx − 6`, where a and b are constants, what is the value of b?' },
      choices: ['4', '5', '−1', '1'],
      answer: 3,
      explain: {
        th: '`P(1) = 1 + a + b − 6 = 0` → `a + b = 5` และ `P(−2) = −8 + 4a − 2b − 6 = 0` → `2a − b = 7` บวกกัน `3a = 12` → a = 4, b = 1 (4 คือ a ไม่ใช่ b, 5 คือ a + b) เช็ก: `(x − 1)(x + 2)(x + 3) = x³ + 4x² + x − 6` ✓',
        en: '`P(1) = 1 + a + b − 6 = 0` → `a + b = 5`, and `P(−2) = −8 + 4a − 2b − 6 = 0` → `2a − b = 7`. Adding: `3a = 12` → a = 4, b = 1. (4 is a, not b; 5 is a + b.) Check: `(x − 1)(x + 2)(x + 3) = x³ + 4x² + x − 6` ✓.',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => 5 - (5 + 7) / 3, want: 1 },
    },
    {
      id: 's8',
      q: {
        th: 'ถ้า `p(x) = x³ − 2x² − 5x + 6` แล้ว p(x) หารด้วยข้อใดลงตัว  I. x − 1  II. x + 1  III. x − 3',
        en: 'If `p(x) = x³ − 2x² − 5x + 6`, then p(x) is divisible by which of the following?  I. x − 1  II. x + 1  III. x − 3',
      },
      choices: [
        { th: 'I เท่านั้น', en: 'I only' },
        { th: 'I และ II เท่านั้น', en: 'I and II only' },
        { th: 'I และ III เท่านั้น', en: 'I and III only' },
        { th: 'I, II และ III', en: 'I, II and III' },
      ],
      answer: 2,
      explain: {
        th: 'p(1) = 1 − 2 − 5 + 6 = 0 ✓, p(−1) = −1 − 2 + 5 + 6 = 8 ✗, p(3) = 27 − 18 − 15 + 6 = 0 ✓ จึงเป็น I และ III',
        en: 'p(1) = 1 − 2 − 5 + 6 = 0 ✓, p(−1) = −1 − 2 + 5 + 6 = 8 ✗, p(3) = 27 − 18 − 15 + 6 = 0 ✓. So I and III.',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's9',
      q: { th: 'ถ้า `P(x) = (x − 3)·Q(x) + 5` สำหรับพหุนาม Q แล้ว P(3) เท่ากับเท่าใด', en: 'If `P(x) = (x − 3)·Q(x) + 5` for some polynomial Q, what is P(3)?' },
      choices: ['5', '0', '3', '8'],
      answer: 0,
      explain: {
        th: 'แทน x = 3: `P(3) = 0 · Q(3) + 5 = 5` นี่คือเหตุผลของทฤษฎีบทเศษเหลือ (0 คือคิดว่า x − 3 เป็นตัวประกอบ ซึ่งไม่ใช่เพราะเศษเป็น 5)',
        en: 'Put x = 3: `P(3) = 0 · Q(3) + 5 = 5`. This is exactly why the remainder theorem works. (0 assumes x − 3 is a factor, but the remainder is 5.)',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => (3 - 3) * 7 + 5, want: 5 },
    },
    {
      id: 's10',
      q: { th: '`(x³ − 8)/(x − 2)` เท่ากับข้อใด (x ≠ 2)', en: 'Which of the following is equal to `(x³ − 8)/(x − 2)` for x ≠ 2?' },
      choices: ['x² + 4', 'x² − 2x + 4', 'x² + 4x + 4', 'x² + 2x + 4'],
      answer: 3,
      explain: {
        th: 'ใส่ 0 จองที่: สัมประสิทธิ์ `1, 0, 0, −8` กับ r = 2 → 1; 2 → 2; 4 → 4; 8 → 0 ได้ผลหาร `x² + 2x + 4` เศษ 0 (x² + 4 เกิดจากหารทีละพจน์ x³ ÷ x และ −8 ÷ (−2) ซึ่งทำไม่ได้, x² − 2x + 4 ใช้ r = −2 ผิดเครื่องหมาย ซึ่งเป็นผลหารของ x³ + 8)',
        en: 'Use placeholders: coefficients `1, 0, 0, −8` with r = 2 → 1; 2 → 2; 4 → 4; 8 → 0. Quotient `x² + 2x + 4`, remainder 0. (x² + 4 divides term by term, x³ ÷ x and −8 ÷ (−2), which is not allowed; x² − 2x + 4 uses r = −2, the wrong sign: that is the quotient for x³ + 8.)',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's11',
      q: { th: 'สำหรับพหุนาม p(x) ถ้า `p(2/3) = 0` ข้อใดต้องเป็นตัวประกอบของ p(x)', en: 'For a polynomial p(x), `p(2/3) = 0`. Which of the following must be a factor of p(x)?' },
      choices: ['3x − 2', '3x + 2', '2x − 3', 'x + 2/3'],
      answer: 0,
      explain: {
        th: '`x − 2/3` เป็นตัวประกอบ คูณ 3 ได้ `3x − 2` (เป็นศูนย์ที่ x = 2/3) ส่วน 2x − 3 เป็นศูนย์ที่ 3/2 และ 3x + 2, x + 2/3 เป็นศูนย์ที่ −2/3',
        en: '`x − 2/3` is a factor; times 3 gives `3x − 2` (zero at x = 2/3). 2x − 3 is zero at 3/2; 3x + 2 and x + 2/3 are zero at −2/3.',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's12',
      q: { th: 'เมื่อหาร `2x³ + 3x² − 4x + 5` ด้วย `x + 2` ผลหารคือข้อใด', en: 'When `2x³ + 3x² − 4x + 5` is divided by `x + 2`, what is the quotient?' },
      choices: ['2x² + 7x + 10', '2x² − x − 2', '2x² − x + 2', 'x² − x − 2'],
      answer: 1,
      explain: {
        th: 'r = −2: ดึง 2 → 2(−2) = −4, 3 − 4 = −1 → (−1)(−2) = 2, −4 + 2 = −2 → (−2)(−2) = 4, 5 + 4 = 9 ผลหาร `2x² − x − 2` เศษ 9 (2x² + 7x + 10 ใช้ r = +2 ผิด)',
        en: 'r = −2: bring down 2 → 2(−2) = −4, 3 − 4 = −1 → (−1)(−2) = 2, −4 + 2 = −2 → (−2)(−2) = 4, 5 + 4 = 9. Quotient `2x² − x − 2`, remainder 9. (2x² + 7x + 10 wrongly uses r = +2.)',
      },
      lesson: L('synthetic-division'),
    },
    {
      id: 's13',
      q: { th: '`p(x) = x⁴ − 3x³ + ax − 6` โดย a เป็นค่าคงที่ เมื่อหาร p(x) ด้วย x − 2 ได้เศษ 4 ค่า a เท่ากับเท่าใด', en: 'In `p(x) = x⁴ − 3x³ + ax − 6`, a is a constant. When p(x) is divided by x − 2 the remainder is 4. What is a?' },
      choices: ['9', '7', '2', '−5'],
      answer: 0,
      explain: {
        th: 'เศษ = p(2): `16 − 24 + 2a − 6 = 2a − 14 = 4` → `a = 9` (7 มาจากตั้งเศษเป็น 0 แทน 4)',
        en: 'Remainder = p(2): `16 − 24 + 2a − 6 = 2a − 14 = 4` → `a = 9`. (7 comes from setting the remainder to 0 instead of 4.)',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => (4 - (16 - 24 - 6)) / 2, want: 9 },
    },
    {
      id: 's14',
      q: {
        th: 'ในพหุนาม `2y³ + kxy² − 3xy + 5x + 2` k เป็นค่าคงที่ ถ้า y + 1 เป็นตัวประกอบของพหุนามนี้ (มองเป็นพหุนามในตัวแปร y) สำหรับทุกค่า x แล้ว k เท่ากับเท่าใด',
        en: 'In the polynomial `2y³ + kxy² − 3xy + 5x + 2`, k is a constant. If y + 1 is a factor of the polynomial (as a polynomial in y) for every value of x, what is k?',
      },
      choices: ['8', '−8', '−2', '2'],
      answer: 1,
      explain: {
        th: 'y + 1 เป็นศูนย์เมื่อ y = −1 แทนแล้วต้องได้ 0: `2(−1)³ + kx(−1)² − 3x(−1) + 5x + 2 = −2 + kx + 3x + 5x + 2 = (k + 8)x` ต้องเป็น 0 ทุกค่า x จึง `k = −8` (8 ลืมเครื่องหมาย, −2 แทน y = +1 แล้วได้ 4 + (k + 2)x ซึ่งเป็น 0 ทุกค่า x ไม่ได้)',
        en: 'y + 1 is zero at y = −1, and the result must be 0: `2(−1)³ + kx(−1)² − 3x(−1) + 5x + 2 = −2 + kx + 3x + 5x + 2 = (k + 8)x`. This is 0 for every x only if `k = −8`. (8 drops the sign; −2 plugs in y = +1, giving 4 + (k + 2)x, which cannot be 0 for every x.)',
      },
      lesson: L('synthetic-division'),
      calc: { got: () => -(-3 * -1 + 5) / (-1) ** 2, want: -8 },
    },
  ],
};

// ── Ch. 17 · Complex numbers ───────────────────────────────────────────────

/** Real part of iⁿ (n ≥ 0): 1, 0, −1, 0, … */
const iPowRe = (n: number) => [1, 0, -1, 0][n % 4];

const complex: Lesson = {
  id: 'complex-numbers',
  title: { th: 'จำนวนเชิงซ้อน (Complex numbers)', en: 'Complex numbers' },
  summary: {
    th: 'หน่วยจินตภาพ i = √−1 วงจรกำลังของ i ที่ซ้ำทุก 4 การบวก ลบ คูณจำนวนเชิงซ้อน การหารด้วยสังยุค การเทียบส่วนจริง-ส่วนจินตภาพ และรากเชิงซ้อนของสมการกำลังสองเมื่อ D < 0',
    en: 'The imaginary unit i = √−1, the four-step cycle of powers of i, adding, subtracting and multiplying complex numbers, dividing with the conjugate, matching real and imaginary parts, and complex roots of quadratics when D < 0.',
  },
  minutes: 22,
  group: MATH.algebra,
  ref: PANDA(17),
  covers: ['P17:complex-numbers'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Imaginary unit i', th: 'หน่วยจินตภาพ', note: { th: '`i = √−1` จึง `i² = −1`', en: '`i = √−1`, so `i² = −1`' } },
        { en: 'Imaginary number', th: 'จำนวนจินตภาพ (เช่น 3i)' },
        { en: 'Complex number a + bi', th: 'จำนวนเชิงซ้อน' },
        { en: 'Real part / imaginary part', th: 'ส่วนจริง a / ส่วนจินตภาพ b' },
        { en: 'Conjugate', th: 'สังยุค (a + bi ↔ a − bi กลับเครื่องหมายตรงกลาง)' },
        { en: 'Complex plane', th: 'ระนาบเชิงซ้อน (แกนนอนจริง แกนตั้งจินตภาพ)' },
        { en: 'Equivalent to', th: 'เท่ากับ (เขียนได้ในรูป)' },
        { en: 'Constants a and b', th: 'ค่าคงที่ a และ b (จำนวนจริง)' },
      ],
    },

    { kind: 'heading', text: { th: '1. หน่วยจินตภาพ i', en: '1. The imaginary unit i' } },
    {
      kind: 'text',
      body: {
        th: 'สมการ `x² = −1` ไม่มีคำตอบที่เป็นจำนวนจริง เพราะจำนวนจริงยกกำลังสองไม่มีวันติดลบ นักคณิตศาสตร์จึงนิยามจำนวนใหม่ **i (imaginary unit)** ให้ `i = √−1` หรือพูดให้ชัดคือ **`i² = −1`** ทุกอย่างในบทนี้มาจากข้อเท็จจริงข้อเดียวนี้\n\nรากที่สองของจำนวนลบใด ๆ เขียนด้วย i ได้: `√−9 = √9 · √−1 = 3i`, `√−7 = i√7`\n\n**กับดักสำคัญ:** กฎ `√a · √b = √(ab)` **ใช้ไม่ได้** เมื่อ a และ b ติดลบทั้งคู่ ต้องแปลงเป็น i ก่อนเสมอ `√−4 · √−9 = (2i)(3i) = 6i² = −6` ไม่ใช่ `√36 = 6`',
        en: 'The equation `x² = −1` has no real solution, because no real number squared is negative. So mathematicians defined a new number, the **imaginary unit i**, with `i = √−1`, or more precisely **`i² = −1`**. Everything in this chapter comes from that one fact.\n\nAny square root of a negative can be written with i: `√−9 = √9 · √−1 = 3i`, `√−7 = i√7`.\n\n**Key trap:** the rule `√a · √b = √(ab)` **fails** when a and b are both negative. Convert to i first: `√−4 · √−9 = (2i)(3i) = 6i² = −6`, not `√36 = 6`.',
      },
    },
    { kind: 'formula', label: { th: 'นิยาม', en: 'Definition' }, expr: 'i = √−1      i² = −1      √−k = i√k  (k > 0)' },

    { kind: 'heading', text: { th: '2. กำลังของ i ซ้ำทุก 4', en: '2. Powers of i repeat every 4' } },
    {
      kind: 'text',
      body: {
        th: 'คูณ i เพิ่มทีละตัว แล้วใช้ i² = −1\n\n- `i¹ = i`\n- `i² = −1`\n- `i³ = i² · i = −i`\n- `i⁴ = i² · i² = (−1)(−1) = 1`\n- `i⁵ = i⁴ · i = i` แล้ววนใหม่ i, −1, −i, 1, …\n\n**หากำลังสูง ๆ:** หารเลขชี้กำลังด้วย 4 แล้วดูแค่ **เศษ** เพราะ i⁴ = 1 ทิ้งได้ทุกชุดของ 4 เช่น `i⁶² = (i⁴)¹⁵ · i² = 1 · i² = −1` (62 = 4·15 + 2) และ `i⁸⁵ = i¹ = i` (85 = 4·21 + 1) เศษ 0 → 1, เศษ 1 → i, เศษ 2 → −1, เศษ 3 → −i\n\nข้อสังเกต: กำลังสี่ตัวติดกันรวมกันได้ 0 เสมอ `i + i² + i³ + i⁴ = i − 1 − i + 1 = 0` และ `1/i = −i` (คูณบนล่างด้วย i: `i/i² = i/(−1) = −i`)\n\nในระนาบเชิงซ้อน การคูณด้วย i คือการหมุน 90° ทวนเข็มนาฬิกา หมุน 4 ครั้งก็กลับที่เดิม นี่คือเหตุผลที่วนทุก 4',
        en: 'Multiply by one more i each time and use i² = −1:\n\n- `i¹ = i`\n- `i² = −1`\n- `i³ = i² · i = −i`\n- `i⁴ = i² · i² = (−1)(−1) = 1`\n- `i⁵ = i⁴ · i = i`, and the cycle i, −1, −i, 1, … starts again.\n\n**High powers:** divide the exponent by 4 and keep only the **remainder**, because i⁴ = 1 lets you drop every group of four. `i⁶² = (i⁴)¹⁵ · i² = 1 · i² = −1` (62 = 4·15 + 2) and `i⁸⁵ = i¹ = i` (85 = 4·21 + 1). Remainder 0 → 1, 1 → i, 2 → −1, 3 → −i.\n\nWorth noticing: four consecutive powers always add to 0, `i + i² + i³ + i⁴ = i − 1 − i + 1 = 0`, and `1/i = −i` (multiply top and bottom by i: `i/i² = i/(−1) = −i`).\n\nIn the complex plane, multiplying by i is a 90° anticlockwise turn; four turns bring you home, which is why the cycle has length 4.',
      },
    },
    { kind: 'formula', label: { th: 'วงจรกำลังของ i', en: 'The cycle of powers' }, expr: 'i⁴ᵏ = 1    i⁴ᵏ⁺¹ = i    i⁴ᵏ⁺² = −1    i⁴ᵏ⁺³ = −i' },
    {
      kind: 'figure',
      id: 'ma3-complex',
      params: { mode: 0, n: 7 },
      caption: {
        th: 'ตั้งไว้ที่ i⁷: เข็มหมุนทีละ 90° รวม 7 ครั้ง ไปหยุดที่ −i เพราะ 7 = 4 + 3 ลองเลื่อน n ไปที่ 4, 8, 12 แล้วดูว่ากลับมาที่ 1 ทุกครั้ง',
        en: 'Set to i⁷: the pointer turns 90° seven times and stops at −i, because 7 = 4 + 3. Slide n to 4, 8, 12 and watch it come back to 1 every time.',
      },
    },

    { kind: 'heading', text: { th: '3. บวก ลบ คูณ จำนวนเชิงซ้อน', en: '3. Adding, subtracting and multiplying' } },
    {
      kind: 'text',
      body: {
        th: '**จำนวนเชิงซ้อน (complex number)** อยู่ในรูป `a + bi` โดย a, b เป็นจำนวนจริง a คือ **ส่วนจริง (real part)** b คือ **ส่วนจินตภาพ (imaginary part)** คิดเลขกับมันเหมือนนิพจน์พีชคณิตที่มีตัวแปร i แล้วแทน i² ด้วย −1 ตอนท้าย\n\n- **บวก/ลบ:** รวมส่วนจริงกับส่วนจริง ส่วนจินตภาพกับส่วนจินตภาพ ระวังการลบต้องกระจายลบเข้าทั้งสองส่วน `(6 − 2i) − (−1 + 4i) = 6 − 2i + 1 − 4i = 7 − 6i`\n- **คูณ:** กระจายแบบ FOIL แล้วเปลี่ยน i² เป็น −1 `(2 + 3i)(1 − 4i) = 2 − 8i + 3i − 12i² = 2 − 5i + 12 = 14 − 5i`\n- **คูณด้วยค่าคงที่หรือ i:** กระจายตามปกติ `i(4 − i) = 4i − i² = 1 + 4i`\n- **ยกกำลังสอง:** `(a + bi)² = a² + 2abi + b²i² = (a² − b²) + 2abi` (ห้ามยกกำลังทีละตัว)\n- **คูณกับสังยุค:** `(a + bi)(a − bi) = a² − b²i² = a² + b²` ได้จำนวนจริงเสมอ\n\n**จำนวนเชิงซ้อนสองตัวเท่ากัน** ก็ต่อเมื่อส่วนจริงเท่ากัน **และ** ส่วนจินตภาพเท่ากัน ข้อสอบชอบให้ "เขียนในรูป a + bi แล้วหา a" ให้คำนวณจนอยู่ในรูป a + bi แล้วอ่านค่า หรือตั้งสมการเทียบสองส่วน',
        en: 'A **complex number** has the form `a + bi` with a, b real: a is the **real part**, b the **imaginary part**. Work with it like an algebraic expression in the variable i, and replace i² by −1 at the end.\n\n- **Add / subtract:** real with real, imaginary with imaginary. When subtracting, the minus goes into both parts: `(6 − 2i) − (−1 + 4i) = 6 − 2i + 1 − 4i = 7 − 6i`.\n- **Multiply:** FOIL, then turn i² into −1: `(2 + 3i)(1 − 4i) = 2 − 8i + 3i − 12i² = 2 − 5i + 12 = 14 − 5i`.\n- **Times a constant or i:** distribute as usual: `i(4 − i) = 4i − i² = 1 + 4i`.\n- **Squaring:** `(a + bi)² = a² + 2abi + b²i² = (a² − b²) + 2abi` (never square the parts separately).\n- **Times the conjugate:** `(a + bi)(a − bi) = a² − b²i² = a² + b²`, always a real number.\n\n**Two complex numbers are equal** exactly when the real parts match **and** the imaginary parts match. "Written as a + bi, what is a?" → simplify to a + bi and read it off, or set up one equation per part.',
      },
    },
    { kind: 'formula', label: { th: 'บวกและลบ', en: 'Add and subtract' }, expr: '(a + bi) ± (c + di) = (a ± c) + (b ± d)i' },
    { kind: 'formula', label: { th: 'คูณ', en: 'Multiply' }, expr: '(a + bi)(c + di) = (ac − bd) + (ad + bc)i' },
    { kind: 'formula', label: { th: 'คูณกับสังยุค', en: 'Times the conjugate' }, expr: '(a + bi)(a − bi) = a² + b²' },
    { kind: 'formula', label: { th: 'เทียบสองส่วน', en: 'Equality' }, expr: 'a + bi = c + di  ⇔  a = c  and  b = d' },

    { kind: 'heading', text: { th: '4. การหาร: คูณด้วยสังยุค', en: '4. Dividing: multiply by the conjugate' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าเศษส่วนมี i อยู่ที่ตัวส่วน ให้ **คูณทั้งเศษและส่วนด้วยสังยุค (conjugate) ของตัวส่วน** สังยุคของ `c + di` คือ `c − di` (กลับเครื่องหมายตรงกลาง) เพราะ `(c + di)(c − di) = c² + d²` เป็นจำนวนจริง i จึงหายจากตัวส่วน\n\nตัวอย่าง `(1 + 5i)/(1 + i)`: คูณบนล่างด้วย `1 − i`\n\n- ตัวเศษ `(1 + 5i)(1 − i) = 1 − i + 5i − 5i² = 6 + 4i`\n- ตัวส่วน `1² + 1² = 2`\n- ผล `(6 + 4i)/2 = 3 + 2i`\n\nถ้าตัวส่วนเป็น i เดี่ยว ๆ คูณบนล่างด้วย i ก็พอ ถ้าตัวส่วนสุดท้ายยังมี i แปลว่าทำผิด',
        en: 'If i appears in a denominator, **multiply top and bottom by the conjugate of the denominator**. The conjugate of `c + di` is `c − di` (flip the middle sign), because `(c + di)(c − di) = c² + d²` is real, so the i disappears from the bottom.\n\nExample `(1 + 5i)/(1 + i)`: multiply top and bottom by `1 − i`.\n\n- Top: `(1 + 5i)(1 − i) = 1 − i + 5i − 5i² = 6 + 4i`\n- Bottom: `1² + 1² = 2`\n- Result: `(6 + 4i)/2 = 3 + 2i`\n\nIf the denominator is just i, multiply top and bottom by i. If an i is still left in the denominator at the end, something went wrong.',
      },
    },
    { kind: 'formula', label: { th: 'หาร', en: 'Divide' }, expr: '(a + bi)/(c + di) = (a + bi)(c − di) / (c² + d²)' },
    {
      kind: 'figure',
      id: 'ma3-complex',
      params: { mode: 1, re: 3, im: 2 },
      caption: {
        th: 'z = 3 + 2i กับสังยุค 3 − 2i สะท้อนกันข้ามแกนจริง และ z·z̄ = 9 + 4 = 13 เป็นจำนวนจริง นี่คือเหตุผลที่สังยุคกำจัด i ออกจากตัวส่วนได้ จุดสีม่วงคือ i·z ที่หมุนไป 90°',
        en: 'z = 3 + 2i and its conjugate 3 − 2i mirror each other across the real axis, and z·z̄ = 9 + 4 = 13 is real. That is why the conjugate clears i from a denominator. The violet point is i·z, turned 90°.',
      },
    },

    { kind: 'heading', text: { th: '5. รากเชิงซ้อนของสมการกำลังสอง', en: '5. Complex roots of a quadratic' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อดิสคริมิแนนต์ `D = b² − 4ac < 0` สูตรคำตอบมีรากที่สองของจำนวนลบ ตอนนี้เราเขียนมันด้วย i ได้แล้ว รากจึงเป็นจำนวนเชิงซ้อนคู่สังยุค `x = −b/(2a) ± (√(−D)/(2a))i`\n\nตัวอย่าง `x² − 4x + 13 = 0`: `D = 16 − 52 = −36` → `x = (4 ± √−36)/2 = (4 ± 6i)/2 = 2 ± 3i` เช็กด้วยผลบวก `(2 + 3i) + (2 − 3i) = 4 = −b/a` และผลคูณ `4 + 9 = 13 = c/a` ตรงกัน',
        en: 'When the discriminant `D = b² − 4ac < 0`, the quadratic formula contains the square root of a negative. Now we can write it with i, so the roots are a conjugate pair of complex numbers: `x = −b/(2a) ± (√(−D)/(2a))i`.\n\nExample `x² − 4x + 13 = 0`: `D = 16 − 52 = −36` → `x = (4 ± √−36)/2 = (4 ± 6i)/2 = 2 ± 3i`. Check: sum `(2 + 3i) + (2 − 3i) = 4 = −b/a`, product `4 + 9 = 13 = c/a`.',
      },
    },
    { kind: 'formula', label: { th: 'รากเมื่อ D < 0', en: 'Roots when D < 0' }, expr: 'x = −b/(2a) ± (√(4ac − b²) / 2a)·i' },

    {
      kind: 'example',
      q: { th: 'ถ้า `i = √−1` แล้ว `i⁴⁷ + i²²` เท่ากับข้อใด', en: 'If `i = √−1`, what is `i⁴⁷ + i²²`?' },
      choices: ['1 + i', '−1 − i', '1 − i', '−1 + i', NONE],
      answer: 1,
      steps: [
        { th: '47 = 4·11 + 3 → `i⁴⁷ = i³ = −i`', en: '47 = 4·11 + 3 → `i⁴⁷ = i³ = −i`.' },
        { th: '22 = 4·5 + 2 → `i²² = i² = −1`', en: '22 = 4·5 + 2 → `i²² = i² = −1`.' },
        { th: 'รวม `−1 − i` ตอบ B (−1 + i มาจากคิดว่า i³ = i)', en: 'Total `−1 − i`. Answer B. (−1 + i comes from taking i³ as i.)' },
      ],
    },
    {
      kind: 'example',
      q: { th: 'ผลคูณ `(3 − 2i)(4 + 5i)` คือข้อใด (`i = √−1`)', en: 'What is the product `(3 − 2i)(4 + 5i)`? (`i = √−1`)' },
      choices: ['2 + 7i', '12 − 10i', '22 − 7i', '22 + 7i', NONE],
      answer: 3,
      steps: [
        { th: 'FOIL: `12 + 15i − 8i − 10i²`', en: 'FOIL: `12 + 15i − 8i − 10i²`.' },
        { th: '`i² = −1` → `−10i² = +10` ได้ `12 + 10 + 7i = 22 + 7i` ตอบ D', en: '`i² = −1` → `−10i² = +10`, so `12 + 10 + 7i = 22 + 7i`. Answer D.' },
        { th: 'ตัวลวง 2 + 7i มาจากใช้ i² = +1 (12 − 10), 12 − 10i คูณแค่หน้ากับหน้าและหลังกับหลัง แล้วยังเขียน i · i เป็น i', en: 'Traps: 2 + 7i uses i² = +1 (12 − 10); 12 − 10i multiplies only first×first and last×last, and also writes i · i as i.' },
      ],
      calc: { got: () => 3 * 4 - -2 * 5, want: 22 },
    },
    {
      kind: 'example',
      q: { th: '`(4 + 7i)/(2 + i)` เท่ากับข้อใด (`i = √−1`)', en: 'Which of the following equals `(4 + 7i)/(2 + i)`? (`i = √−1`)' },
      choices: ['5 + (10/3)i', '2 + 7i', '3 + 2i', '3 − 2i', NONE],
      answer: 2,
      steps: [
        { th: 'คูณบนล่างด้วยสังยุค `2 − i`', en: 'Multiply top and bottom by the conjugate `2 − i`.' },
        { th: 'ตัวเศษ `(4 + 7i)(2 − i) = 8 − 4i + 14i − 7i² = 8 + 10i + 7 = 15 + 10i` ตัวส่วน `2² + 1² = 5`', en: 'Top: `(4 + 7i)(2 − i) = 8 − 4i + 14i − 7i² = 8 + 10i + 7 = 15 + 10i`. Bottom: `2² + 1² = 5`.' },
        { th: '`(15 + 10i)/5 = 3 + 2i` ตอบ C (5 + (10/3)i ใช้ตัวส่วน 4 − 1 = 3 คือลืมว่า −i² = +1, 2 + 7i หารแค่ 4 ด้วย 2) เช็ก: `(3 + 2i)(2 + i) = 6 + 3i + 4i + 2i² = 4 + 7i` ✓', en: '`(15 + 10i)/5 = 3 + 2i`. Answer C. (5 + (10/3)i uses the denominator 4 − 1 = 3, forgetting −i² = +1; 2 + 7i only divides the 4 by 2.) Check: `(3 + 2i)(2 + i) = 6 + 3i + 4i + 2i² = 4 + 7i` ✓.' },
      ],
      calc: { got: () => (4 * 2 + 7 * 1) / (2 * 2 + 1 * 1), want: 3 },
    },
    {
      kind: 'example',
      q: { th: 'ถ้า `(a + 2i) + (5 − bi) = 8 − 3i` โดย a, b เป็นจำนวนจริง แล้ว a + b เท่ากับเท่าใด', en: 'If `(a + 2i) + (5 − bi) = 8 − 3i`, where a and b are real numbers, what is a + b?' },
      choices: ['8', '2', '6', '−2'],
      answer: 0,
      steps: [
        { th: 'ส่วนจริง: `a + 5 = 8` → `a = 3`', en: 'Real parts: `a + 5 = 8` → `a = 3`.' },
        { th: 'ส่วนจินตภาพ: `2 − b = −3` → `b = 5`', en: 'Imaginary parts: `2 − b = −3` → `b = 5`.' },
        { th: '`a + b = 8` ตอบ A (−2 มาจากแก้ 2 + b = −3 ได้ b = −5 ผิด)', en: '`a + b = 8`. Answer A. (−2 comes from solving 2 + b = −3, giving b = −5.)' },
      ],
      calc: { got: () => (8 - 5) + (2 - -3), want: 8 },
    },
    {
      kind: 'example',
      q: { th: 'คำตอบของ `x² + 6x + 13 = 0` คือข้อใด (`i = √−1`)', en: 'What are the solutions of `x² + 6x + 13 = 0`? (`i = √−1`)' },
      choices: ['3 ± 2i', '−3 ± 2i', '−3 ± 4i', '−6 ± 4i', NONE],
      answer: 1,
      steps: [
        { th: '`D = 36 − 52 = −16 < 0` รากเชิงซ้อน `√−16 = 4i`', en: '`D = 36 − 52 = −16 < 0`: complex roots, `√−16 = 4i`.' },
        { th: '`x = (−6 ± 4i)/2 = −3 ± 2i` ตอบ B', en: '`x = (−6 ± 4i)/2 = −3 ± 2i`. Answer B.' },
        { th: 'ตัวลวง: 3 ± 2i ลืมเครื่องหมายของ −b, −3 ± 4i ลืมหาร 4i ด้วย 2, −6 ± 4i ลืมหารด้วย 2a เช็กผลคูณ `9 + 4 = 13 = c/a` ✓', en: 'Traps: 3 ± 2i misses the sign of −b; −3 ± 4i forgets to halve the 4i; −6 ± 4i forgets to divide by 2a. Product check: `9 + 4 = 13 = c/a` ✓.' },
      ],
    },

    {
      kind: 'check',
      q: { th: '`√−25 + √−9` เท่ากับข้อใด', en: 'What is `√−25 + √−9`?' },
      choices: ['8', '−8', '8i', '√−34'],
      answer: 2,
      why: { th: '`√−25 = 5i`, `√−9 = 3i` รวม `8i` (√−34 คือบวกใต้รูท ซึ่งทำไม่ได้)', en: '`√−25 = 5i`, `√−9 = 3i`, total `8i`. (√−34 adds under the root, which is not allowed.)' },
      calc: { got: () => Math.sqrt(25) + Math.sqrt(9), want: 8 }, // coefficient of i
    },
    {
      kind: 'check',
      q: { th: '`i¹⁰⁰` เท่ากับเท่าใด', en: 'What is `i¹⁰⁰`?' },
      choices: ['−1', '1', 'i', '−i'],
      answer: 1,
      why: { th: '100 = 4·25 เศษ 0 → `i¹⁰⁰ = (i⁴)²⁵ = 1`', en: '100 = 4·25, remainder 0 → `i¹⁰⁰ = (i⁴)²⁵ = 1`.' },
      calc: { got: () => iPowRe(100), want: 1 },
    },
    {
      kind: 'check',
      q: { th: '`(2 + i)(2 − i)` เท่ากับเท่าใด', en: 'What is `(2 + i)(2 − i)`?' },
      choices: ['3', '4', '4 + 4i', '5'],
      answer: 3,
      why: { th: 'คูณกับสังยุค: `2² − i² = 4 − (−1) = 5` (3 มาจากใช้ i² = +1)', en: 'Times the conjugate: `2² − i² = 4 − (−1) = 5`. (3 comes from i² = +1.)' },
      calc: { got: () => 2 * 2 + 1 * 1, want: 5 },
    },
    {
      kind: 'check',
      q: { th: 'สังยุคของ `−4 + 7i` คือข้อใด', en: 'What is the conjugate of `−4 + 7i`?' },
      choices: ['−4 − 7i', '4 − 7i', '4 + 7i', '7 − 4i'],
      answer: 0,
      why: { th: 'สังยุคกลับเครื่องหมายเฉพาะส่วนจินตภาพ ส่วนจริงคงเดิม: `−4 − 7i`', en: 'The conjugate flips only the sign of the imaginary part; the real part stays: `−4 − 7i`.' },
    },
    {
      kind: 'check',
      q: { th: '`(1 + i)²` เท่ากับข้อใด', en: 'What is `(1 + i)²`?' },
      choices: ['2', '0', '2 + 2i', '2i'],
      answer: 3,
      why: {
        th: '`1 + 2i + i² = 1 + 2i − 1 = 2i` (0 คือยกกำลังทีละตัว 1² + i², 2 + 2i ใช้ i² = +1)',
        en: '`1 + 2i + i² = 1 + 2i − 1 = 2i`. (0 squares the parts separately, 1² + i²; 2 + 2i uses i² = +1.)',
      },
      calc: { got: () => 2 * 1 * 1, want: 2 }, // imaginary part 2ab of (a + bi)², real part a² − b² = 0
    },
    {
      kind: 'check',
      q: { th: '`√−4 · √−9` เท่ากับเท่าใด', en: 'What is `√−4 · √−9`?' },
      choices: ['6', '−6', '6i', '−6i'],
      answer: 1,
      why: { th: '`(2i)(3i) = 6i² = −6` ห้ามรวมเป็น √36 = 6 เพราะกฎ √a·√b = √(ab) ใช้ไม่ได้เมื่อติดลบทั้งคู่', en: '`(2i)(3i) = 6i² = −6`. Do not merge into √36 = 6: √a·√b = √(ab) fails when both are negative.' },
      calc: { got: () => 2 * 3 * iPowRe(2), want: -6 },
    },

    {
      kind: 'tip',
      body: {
        th: '**สูตรเดียวที่ต้องจำ: i² = −1** ที่เหลือคือพีชคณิตธรรมดา\n- กำลังสูง → หารด้วย 4 ดูเศษ\n- ลบ → กระจายลบเข้าทั้งสองส่วน\n- คูณ → FOIL แล้วเปลี่ยน i² เป็น −1 (ลืมข้อนี้คือตัวลวงอันดับหนึ่ง)\n- หาร → คูณสังยุคของตัวส่วน ตัวส่วนกลายเป็น c² + d²\n- รากของจำนวนลบ → แปลงเป็น i ก่อนคูณ\n\n**ทางลัดตรวจคำตอบ:** คูณคำตอบกลับกับตัวส่วน ต้องได้ตัวเศษเดิม',
        en: '**The only fact to memorise: i² = −1.** The rest is ordinary algebra.\n- High powers → divide by 4, keep the remainder.\n- Subtracting → the minus goes into both parts.\n- Multiplying → FOIL, then turn i² into −1 (forgetting this is trap number one).\n- Dividing → multiply by the conjugate of the bottom; the bottom becomes c² + d².\n- Roots of negatives → convert to i before multiplying.\n\n**Quick check:** multiply your answer back by the denominator; you must get the numerator.',
      },
    },
    { kind: 'see', to: L('quadratics'), label: { th: 'ดิสคริมิแนนต์และสูตรคำตอบ', en: 'The discriminant and the quadratic formula' } },
    { kind: 'see', to: L('exponents-radicals'), label: { th: 'ทบทวนกฎเลขยกกำลังและราก', en: 'Review: exponent and radical rules' } },
    { kind: 'see', to: L('absolute-value'), label: { th: 'ต่อด้วย: ค่าสัมบูรณ์', en: 'Next: absolute value' } },
  ],
  quiz: [
    {
      id: 'c1',
      q: { th: '`(7 − 2i) − (3 − 6i)` เท่ากับข้อใด (`i = √−1`)', en: 'Which of the following is equivalent to `(7 − 2i) − (3 − 6i)`? (`i = √−1`)' },
      choices: ['4 − 8i', '10 − 8i', '4 + 4i', '4 − 4i'],
      answer: 2,
      explain: { th: '`7 − 2i − 3 + 6i = 4 + 4i` (4 − 8i ไม่ได้กระจายลบเข้า −6i)', en: '`7 − 2i − 3 + 6i = 4 + 4i`. (4 − 8i does not distribute the minus into −6i.)' },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c2',
      q: { th: '`i(3 − i)` เท่ากับข้อใด', en: 'Which of the following is equal to `i(3 − i)`?' },
      choices: ['3i − 1', '1 + 3i', '3i', '−1 − 3i'],
      answer: 1,
      explain: { th: '`3i − i² = 3i + 1 = 1 + 3i` (3i − 1 ใช้ i² = +1)', en: '`3i − i² = 3i + 1 = 1 + 3i`. (3i − 1 uses i² = +1.)' },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c3',
      q: { th: '`i³⁵` เท่ากับข้อใด', en: 'What is `i³⁵`?' },
      choices: ['i', '−1', '1', '−i'],
      answer: 3,
      explain: { th: '35 = 4·8 + 3 → `i³⁵ = i³ = −i`', en: '35 = 4·8 + 3 → `i³⁵ = i³ = −i`.' },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c4',
      q: { th: '`i²⁰²⁶` เท่ากับเท่าใด', en: 'What is the value of `i²⁰²⁶`?' },
      choices: ['1', '−1', 'i', '−i'],
      answer: 1,
      explain: { th: '2026 = 4·506 + 2 → `i²⁰²⁶ = i² = −1`', en: '2026 = 4·506 + 2 → `i²⁰²⁶ = i² = −1`.' },
      lesson: L('complex-numbers'),
      calc: { got: () => iPowRe(2026), want: -1 },
    },
    {
      id: 'c5',
      q: { th: 'ถ้า `(2 − 5i)(1 + 3i)` เขียนในรูป `a + bi` โดย a, b เป็นค่าคงที่ a เท่ากับเท่าใด', en: 'If `(2 − 5i)(1 + 3i)` is written as `a + bi`, where a and b are constants, what is a?' },
      choices: ['−13', '2', '1', '17'],
      answer: 3,
      explain: {
        th: '`2 + 6i − 5i − 15i² = 2 + i + 15 = 17 + i` จึง a = 17 (−13 ใช้ i² = +1, 1 คือ b)',
        en: '`2 + 6i − 5i − 15i² = 2 + i + 15 = 17 + i`, so a = 17. (−13 uses i² = +1; 1 is b.)',
      },
      lesson: L('complex-numbers'),
      calc: { got: () => 2 * 1 - -5 * 3, want: 17 },
    },
    {
      id: 'c6',
      q: { th: '`(4 − 3i)²` เท่ากับข้อใด', en: 'Which complex number is equivalent to `(4 − 3i)²`?' },
      choices: ['7 − 24i', '7', '25 − 24i', '7 + 24i'],
      answer: 0,
      explain: {
        th: '`16 − 24i + 9i² = 16 − 24i − 9 = 7 − 24i` (7 ยกกำลังทีละตัวแล้วไม่มีพจน์กลาง, 25 − 24i ใช้ i² = +1)',
        en: '`16 − 24i + 9i² = 16 − 24i − 9 = 7 − 24i`. (7 squares the parts separately and loses the middle term; 25 − 24i uses i² = +1.)',
      },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c7',
      q: { th: '`(3 + i)/(1 − i)` เท่ากับข้อใด', en: 'Which of the following is equal to `(3 + i)/(1 − i)`?' },
      choices: ['1 + 2i', '2 + 4i', '1 + i', '3 + i'],
      answer: 0,
      explain: {
        th: 'คูณบนล่างด้วย `1 + i`: ตัวเศษ `3 + 3i + i + i² = 2 + 4i` ตัวส่วน `1 + 1 = 2` ได้ `1 + 2i` (2 + 4i ลืมหารด้วยตัวส่วน)',
        en: 'Multiply top and bottom by `1 + i`: top `3 + 3i + i + i² = 2 + 4i`, bottom `1 + 1 = 2`, giving `1 + 2i`. (2 + 4i forgets to divide by the denominator.)',
      },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c8',
      q: { th: '`(2 − i)/i` เท่ากับข้อใด', en: 'Which of the following is equal to `(2 − i)/i`?' },
      choices: ['1 + 2i', '2 − i', '−1 − 2i', '1 − 2i'],
      answer: 2,
      explain: {
        th: 'คูณบนล่างด้วย i: `(2i − i²)/i² = (2i + 1)/(−1) = −1 − 2i` (1 + 2i ลืมว่าตัวส่วน i² = −1)',
        en: 'Multiply top and bottom by i: `(2i − i²)/i² = (2i + 1)/(−1) = −1 − 2i`. (1 + 2i forgets that the bottom i² is −1.)',
      },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c9',
      q: { th: 'ถ้า `(x + yi)(1 + i) = 3 + 5i` โดย x, y เป็นจำนวนจริง x เท่ากับเท่าใด', en: 'If `(x + yi)(1 + i) = 3 + 5i`, where x and y are real numbers, what is x?' },
      choices: ['4', '1', '3', '5'],
      answer: 0,
      explain: {
        th: 'กระจาย `x + xi + yi + yi² = (x − y) + (x + y)i` เทียบส่วน: `x − y = 3`, `x + y = 5` → x = 4, y = 1 (1 คือ y, 5 คือ x + y)',
        en: 'Expand: `x + xi + yi + yi² = (x − y) + (x + y)i`. Match parts: `x − y = 3`, `x + y = 5` → x = 4, y = 1. (1 is y; 5 is x + y.)',
      },
      lesson: L('complex-numbers'),
      calc: { got: () => (3 + 5) / 2, want: 4 },
    },
    {
      id: 'c10',
      q: { th: 'คำตอบของ `x² − 2x + 5 = 0` คือข้อใด', en: 'What are the solutions of `x² − 2x + 5 = 0`?' },
      choices: ['−1 ± 2i', '1 ± 4i', '2 ± 4i', '1 ± 2i'],
      answer: 3,
      explain: {
        th: '`D = 4 − 20 = −16` → `x = (2 ± 4i)/2 = 1 ± 2i` (2 ± 4i ลืมหาร 2, −1 ± 2i เครื่องหมายของ −b ผิด)',
        en: '`D = 4 − 20 = −16` → `x = (2 ± 4i)/2 = 1 ± 2i`. (2 ± 4i forgets to divide by 2; −1 ± 2i gets the sign of −b wrong.)',
      },
      lesson: L('complex-numbers'),
    },
    {
      id: 'c11',
      q: { th: '`√−16 · √−4` เท่ากับเท่าใด', en: 'What is the value of `√−16 · √−4`?' },
      choices: ['8', '8i', '−8i', '−8'],
      answer: 3,
      explain: { th: '`(4i)(2i) = 8i² = −8` (8 คือรวมรากเป็น √64 ซึ่งผิดเมื่อติดลบทั้งคู่)', en: '`(4i)(2i) = 8i² = −8`. (8 merges into √64, which is wrong when both are negative.)' },
      lesson: L('complex-numbers'),
      calc: { got: () => 4 * 2 * iPowRe(2), want: -8 },
    },
    {
      id: 'c12',
      q: { th: '`(1 + i)⁴` เท่ากับเท่าใด', en: 'What is the value of `(1 + i)⁴`?' },
      choices: ['4', '4i', '−4', '−4i'],
      answer: 2,
      explain: { th: '`(1 + i)² = 1 + 2i + i² = 2i` แล้ว `(2i)² = 4i² = −4`', en: '`(1 + i)² = 1 + 2i + i² = 2i`, then `(2i)² = 4i² = −4`.' },
      lesson: L('complex-numbers'),
      calc: {
        got: () => {
          let re = 1;
          let im = 0;
          for (let k = 0; k < 4; k++) [re, im] = [re - im, re + im]; // multiply by (1 + i)
          return re;
        },
        want: -4,
      },
    },
    {
      id: 'c13',
      q: { th: '`3i(2 − i) − (4 + i)` เท่ากับข้อใด', en: 'Which of the following is equivalent to `3i(2 − i) − (4 + i)`?' },
      choices: ['−7 + 5i', '−1 + 5i', '−1 + 7i', '7 + 5i'],
      answer: 1,
      explain: {
        th: '`6i − 3i² − 4 − i = 6i + 3 − 4 − i = −1 + 5i` (−7 + 5i ใช้ i² = +1, −1 + 7i ไม่กระจายลบเข้า i)',
        en: '`6i − 3i² − 4 − i = 6i + 3 − 4 − i = −1 + 5i`. (−7 + 5i uses i² = +1; −1 + 7i does not distribute the minus into the i.)',
      },
      lesson: L('complex-numbers'),
    },
  ],
};

// ── Ch. 18 · Absolute value ────────────────────────────────────────────────

const absolute: Lesson = {
  id: 'absolute-value',
  title: { th: 'ค่าสัมบูรณ์ (Absolute value)', en: 'Absolute value' },
  summary: {
    th: 'มอง |x − a| เป็น "ระยะห่างจาก a" แล้วแก้สมการ อสมการ นับจำนวนเต็ม เขียนอสมการช่วงที่ยอมรับได้ (tolerance) อ่านกราฟรูปตัว V และ |f(x)| รวมถึงโจทย์ปี 2025 ที่ใช้การแทนค่าและค่าสัมบูรณ์ซ้อน',
    en: 'Read |x − a| as "the distance from a", then solve equations and inequalities, count integers, write tolerance inequalities, read V-shaped graphs and |f(x)|, and handle the 2025 items with substitution and nested bars.',
  },
  minutes: 28,
  weight: { th: 'ข้อสอบ 2025: ข้อ 3 และ 12', en: '2025 paper: Q3 and Q12' },
  group: MATH.algebra,
  ref: PANDA(18),
  covers: ['P18:absolute-value'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Absolute value', th: 'ค่าสัมบูรณ์ (ระยะห่างจาก 0 ไม่ติดลบเสมอ)' },
        { en: 'Distance', th: 'ระยะห่าง' },
        { en: 'Inequality', th: 'อสมการ' },
        { en: 'Satisfy', th: 'ทำให้ (สมการ/อสมการ) เป็นจริง' },
        { en: 'Integer', th: 'จำนวนเต็ม (…, −1, 0, 1, …)' },
        { en: 'Positive integer', th: 'จำนวนเต็มบวก (1, 2, 3, …) ไม่รวม 0' },
        { en: 'Non-negative', th: 'ไม่เป็นลบ (รวม 0)' },
        { en: 'Interval', th: 'ช่วง' },
        { en: 'Midpoint', th: 'จุดกึ่งกลาง' },
        { en: 'Tolerance', th: 'ค่าคลาดเคลื่อนที่ยอมรับได้ (± จากค่ากลาง)' },
        { en: 'Inclusive', th: 'รวมปลายช่วง (≤, ≥)' },
        { en: 'V-shaped graph', th: 'กราฟรูปตัว V' },
        { en: 'Reflect across the x-axis', th: 'สะท้อนข้ามแกน x' },
      ],
    },

    { kind: 'heading', text: { th: '1. ค่าสัมบูรณ์คือระยะห่าง', en: '1. Absolute value is distance' } },
    {
      kind: 'text',
      body: {
        th: '**ค่าสัมบูรณ์ (absolute value)** `|x|` คือระยะห่างของ x จาก 0 บนเส้นจำนวน ระยะทางไม่มีวันติดลบ จึงได้ว่า ถ้า x เป็นบวกก็คงเดิม ถ้าเป็นลบก็กลายเป็นบวก: `|5| = 5`, `|−5| = 5`, `|0| = 0`\n\nขยายต่อ: **`|x − a|` คือระยะห่างระหว่าง x กับ a** เช่น `|7 − 3| = |3 − 7| = 4` และ `|x + 2| = |x − (−2)|` คือระยะจาก −2\n\nคุณสมบัติที่ใช้บ่อย\n\n- `|x| ≥ 0` เสมอ ดังนั้น `|อะไรก็ได้| = −3` ไม่มีคำตอบ และ `|x − 3| − 7` มีค่าน้อยสุด −7\n- `|−x| = |x|` และ `|ab| = |a| · |b|`\n- `√(x²) = |x|` (ไม่ใช่ x เมื่อ x ติดลบ)\n- `|a + b|` ไม่จำเป็นต้องเท่ากับ `|a| + |b|`: `|3 + (−5)| = 2` แต่ `|3| + |−5| = 8`\n\n**การคำนวณ:** ค่าสัมบูรณ์เหมือนวงเล็บ คิดข้างในให้เสร็จก่อนแล้วค่อยถอด ถ้าซ้อนกัน คิดจากชั้นในออกมา เช่น `f(x) = x² − 3x − 5` แล้ว `|f(2)| = |4 − 6 − 5| = |−7| = 7`',
        en: 'The **absolute value** `|x|` is the distance of x from 0 on the number line. A distance is never negative, so a positive number stays the same and a negative one becomes positive: `|5| = 5`, `|−5| = 5`, `|0| = 0`.\n\nExtend it: **`|x − a|` is the distance between x and a**. `|7 − 3| = |3 − 7| = 4`, and `|x + 2| = |x − (−2)|` is the distance from −2.\n\nProperties used all the time:\n\n- `|x| ≥ 0` always, so `|anything| = −3` has no solution, and `|x − 3| − 7` has minimum value −7.\n- `|−x| = |x|` and `|ab| = |a| · |b|`.\n- `√(x²) = |x|` (not x, when x is negative).\n- `|a + b|` need not equal `|a| + |b|`: `|3 + (−5)| = 2` but `|3| + |−5| = 8`.\n\n**Evaluating:** bars act like brackets: finish the inside first, then remove them. With nested bars, work from the inside out. If `f(x) = x² − 3x − 5`, then `|f(2)| = |4 − 6 − 5| = |−7| = 7`.',
      },
    },
    { kind: 'formula', label: { th: 'นิยาม', en: 'Definition' }, expr: '|x| = x  (x ≥ 0)      |x| = −x  (x < 0)' },
    { kind: 'formula', label: { th: 'ระยะห่างบนเส้นจำนวน', en: 'Distance on the number line' }, expr: 'distance between x and a = |x − a|' },

    { kind: 'heading', text: { th: '2. สมการค่าสัมบูรณ์', en: '2. Absolute value equations' } },
    {
      kind: 'text',
      body: {
        th: '`|x − a| = r` แปลว่า "x ห่างจาก a เป็นระยะ r" ซึ่งมีได้สองจุด คือไปทางขวาหรือทางซ้าย\n\n**ขั้นตอน**\n\n1. **แยกค่าสัมบูรณ์ให้อยู่ข้างเดียวก่อน** เช่น `2|x − 1| + 3 = 11` → `|x − 1| = 4`\n2. ดูค่าข้างขวา k: ถ้า **k > 0** แตกเป็นสองสมการ `ข้างใน = k` หรือ `ข้างใน = −k` · ถ้า **k = 0** มีคำตอบเดียว · ถ้า **k < 0** ไม่มีคำตอบ\n3. แก้ทั้งสองสมการ\n\nตัวอย่าง `|x − 1| = 4` → `x − 1 = 4` หรือ `x − 1 = −4` → x = 5 หรือ −3\n\nทางลัด: คำตอบทั้งสองอยู่สมมาตรรอบจุดศูนย์กลาง ผลบวกจึงเท่ากับ 2 เท่าของจุดศูนย์กลาง (`5 + (−3) = 2 = 2 · 1`)\n\n**เมื่อรู้เครื่องหมายของข้างใน** ถอดค่าสัมบูรณ์ได้ตรง ๆ: ถ้า x < 5 แล้ว x − 5 < 0 ดังนั้น `|x − 5| = 5 − x` (ใส่ลบหน้าวงเล็บ) ถ้าคิดไม่ออก ให้ลองแทนตัวเลขที่ตรงเงื่อนไขแล้วทดสอบตัวเลือก\n\nถ้ามีตัวแปรสองตัว เช่น `|2x + 2| = 6` และ `|3y − 3| = 9` ให้หาค่าที่เป็นไปได้ของแต่ละตัว (อย่างละสองค่า) แล้วลองจับคู่ทุกแบบเพื่อหาค่ามาก/น้อยสุด',
        en: '`|x − a| = r` means "x is at distance r from a", which happens at two points: one to the right, one to the left.\n\n**Steps**\n\n1. **Isolate the absolute value first:** `2|x − 1| + 3 = 11` → `|x − 1| = 4`.\n2. Look at the right side k: if **k > 0**, split into `inside = k` or `inside = −k`; if **k = 0**, one solution; if **k < 0**, no solution.\n3. Solve both equations.\n\nExample: `|x − 1| = 4` → `x − 1 = 4` or `x − 1 = −4` → x = 5 or −3.\n\nShortcut: the two solutions sit symmetrically around the centre, so they add up to twice the centre (`5 + (−3) = 2 = 2 · 1`).\n\n**When you know the sign of the inside,** drop the bars directly: if x < 5, then x − 5 < 0, so `|x − 5| = 5 − x` (put a minus in front). If stuck, plug in a number that meets the condition and test the choices.\n\nWith two variables, such as `|2x + 2| = 6` and `|3y − 3| = 9`, find each variable’s possible values (two each) and try every pairing to get the largest or smallest result.',
      },
    },
    { kind: 'formula', label: { th: 'สมการ', en: 'Equations' }, expr: '|E| = k  (k > 0)  ⇔  E = k  or  E = −k      |E| = 0 ⇔ E = 0      |E| = negative: {no} solution' },

    { kind: 'heading', text: { th: '3. อสมการค่าสัมบูรณ์และการนับจำนวนเต็ม', en: '3. Absolute value inequalities and counting integers' } },
    {
      kind: 'text',
      body: {
        th: 'อ่านด้วยภาษาระยะทาง\n\n- `|x − a| < r` → x ห่าง a **ไม่ถึง** r → อยู่ **ระหว่าง**: `a − r < x < a + r` (คำว่า "และ" เขียนเป็นอสมการต่อเนื่องได้)\n- `|x − a| > r` → x ห่าง **มากกว่า** r → อยู่ **นอกช่วง**: `x < a − r` **หรือ** `x > a + r` (สองชิ้น เขียนต่อกันไม่ได้)\n\nทั่วไป `|E| < k` ⇔ `−k < E < k` แล้วแก้ทั้งสามข้างพร้อมกัน เช่น `|x + 3| < 4` → `−4 < x + 3 < 4` → `−7 < x < 1`\n\n**นับจำนวนเต็ม:** ช่วง `−7 < x < 1` ปลายเปิด จำนวนเต็มคือ −6 ถึง 0 รวม `0 − (−6) + 1 = 7` ตัว (สูตร: จำนวนเต็มจาก m ถึง n รวมปลาย = n − m + 1) อย่าลืมนับฝั่งลบและศูนย์ เช่น `|x| < 5` มีจำนวนเต็ม 9 ตัว (−4 ถึง 4)\n\n**กรณีพิเศษ:** `|E| < 0` ไม่มีคำตอบ · `|E| ≤ 0` มีคำตอบเดียว (E = 0) · `|E| ≥ 0` หรือ `|E| > −2` จริงทุกค่า x\n\nข้อ "ข้อใดเป็นค่าที่เป็นไปได้" ให้ทดสอบตัวเลือก รวมทั้งค่าติดลบด้วย',
        en: 'Read them as distances.\n\n- `|x − a| < r` → x is **less than** r from a → **between**: `a − r < x < a + r` ("and", so one chained inequality).\n- `|x − a| > r` → x is **more than** r away → **outside**: `x < a − r` **or** `x > a + r` (two pieces, cannot be chained).\n\nIn general `|E| < k` ⇔ `−k < E < k`, then solve all three parts at once: `|x + 3| < 4` → `−4 < x + 3 < 4` → `−7 < x < 1`.\n\n**Counting integers:** `−7 < x < 1` has open ends, so the integers are −6 to 0: `0 − (−6) + 1 = 7` of them (integers from m to n inclusive: n − m + 1). Do not forget the negatives and zero: `|x| < 5` has 9 integers (−4 to 4).\n\n**Special cases:** `|E| < 0` has no solution · `|E| ≤ 0` has exactly one (E = 0) · `|E| ≥ 0` or `|E| > −2` is true for every x.\n\nFor "which could be a value", test the choices, negatives included.',
      },
    },
    { kind: 'formula', label: { th: 'แปลงอสมการค่าสัมบูรณ์', en: 'Unpacking absolute-value inequalities' }, expr: '|x − a| < r  ⇔  a − r < x < a + r      |x − a| > r  ⇔  x < a − r  or  x > a + r', vars: [{ sym: 'a', meaning: { th: 'จุดศูนย์กลาง', en: 'the centre' } }, { sym: 'r', meaning: { th: 'ระยะที่ยอมให้ห่าง', en: 'the allowed distance' } }] },
    { kind: 'formula', label: { th: 'นับจำนวนเต็ม', en: 'Counting integers' }, expr: 'integers from m to n inclusive = n − m + 1' },
    {
      kind: 'figure',
      id: 'math-numberline',
      params: { a: 3, r: 4 },
      caption: {
        th: 'ตั้งไว้ที่ |x − 3| < 4 ซึ่งเป็นขั้นสุดท้ายของโจทย์ปี 2025 ข้อ 3 ดูว่าจุดสีเขียว (จำนวนเต็มบวก) มีกี่จุด',
        en: 'Set to |x − 3| < 4, the last step of 2025 Q3. Count the green dots (positive integers).',
      },
    },

    { kind: 'heading', text: { th: '4. โจทย์ช่วงที่ยอมรับได้ (tolerance)', en: '4. Tolerance word problems' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์แบบ "ค่าต้องอยู่ระหว่าง L ถึง U" แล้วถามว่าอสมการค่าสัมบูรณ์ข้อใดถูก ทำ 3 ขั้น\n\n1. หา **จุดกึ่งกลาง** `m = (L + U)/2`\n2. หา **ครึ่งความกว้าง** `r = (U − L)/2` (ระยะจากกึ่งกลางถึงขอบ)\n3. เขียน `|x − m| < r` (ถ้าโจทย์รวมปลาย ใช้ ≤)\n\nคิดว่า `|x − m|` คือ "ความคลาดเคลื่อน (error) จากค่ากลาง" ซึ่งต้องไม่เกิน r เช่น ใบพัดต้องยาว 1.18 ถึง 1.22 m → กึ่งกลาง 1.20 ครึ่งกว้าง 0.02 → `|ℓ − 1.20| ≤ 0.02`\n\nเช็กคำตอบโดยถอดอสมการกลับ: `−0.02 ≤ ℓ − 1.20 ≤ 0.02` → `1.18 ≤ ℓ ≤ 1.22` ✓ กับดัก: ใช้ปลายช่วงแทนกึ่งกลาง, ใช้ความกว้างทั้งหมดแทนครึ่งหนึ่ง, เครื่องหมาย > (นั่นคือ "นอกช่วง")',
        en: '"The value must be between L and U; which absolute-value inequality describes it?" Three steps:\n\n1. Find the **midpoint** `m = (L + U)/2`.\n2. Find the **half-width** `r = (U − L)/2` (distance from the middle to an edge).\n3. Write `|x − m| < r` (use ≤ if the ends are included).\n\nThink of `|x − m|` as "the error from the middle", which may not exceed r. A propeller blade must be 1.18 to 1.22 m long → midpoint 1.20, half-width 0.02 → `|ℓ − 1.20| ≤ 0.02`.\n\nCheck by unpacking: `−0.02 ≤ ℓ − 1.20 ≤ 0.02` → `1.18 ≤ ℓ ≤ 1.22` ✓. Traps: using an endpoint instead of the midpoint, using the full width instead of half, and > (which means "outside").',
      },
    },
    { kind: 'formula', label: { th: 'ช่วงที่ยอมรับได้', en: 'Tolerance' }, expr: 'L < x < U  ⇔  |x − (L + U)/2| < (U − L)/2' },

    { kind: 'heading', text: { th: '5. กราฟค่าสัมบูรณ์', en: '5. Absolute value graphs' } },
    {
      kind: 'text',
      body: {
        th: 'กราฟ `y = |x|` เป็น **รูปตัว V** จุดยอดที่จุดกำเนิด ความชัน +1 ทางขวาและ −1 ทางซ้าย\n\n**การเลื่อน:** `y = |x − h| + k` คือ V เดิมที่ย้ายจุดยอดไปที่ (h, k)\n\n- `|x − 2|` เลื่อน **ขวา** 2 (ไม่ใช่ซ้าย) · `|x + 2|` เลื่อน **ซ้าย** 2\n- `|x| − 2` เลื่อน **ลง** 2 · `|x| + 2` เลื่อน **ขึ้น** 2\n- `−|x|` เป็น V คว่ำ, `a|x|` ที่ a ใหญ่ทำให้ V แคบลง\n\nกับดักที่พบบ่อยมาก: V ที่จุดยอดอยู่ใต้จุดกำเนิดที่ (0, −3) คือ `y = |x| − 3` ไม่ใช่ `y = |x − 3|` (อันหลังจุดยอดอยู่ที่ (3, 0) บนแกน x)\n\n**กราฟ y = |f(x)|:** ส่วนที่ f(x) ≥ 0 (เหนือแกน x) คงเดิม ส่วนที่ f(x) < 0 (ใต้แกน x ในจตุภาค III และ IV) **สะท้อนขึ้นข้ามแกน x** ดังนั้นกราฟของ |f(x)| ไม่มีทางลงไปใต้แกน x ตารางค่าก็เห็นได้: ค่า f ที่ติดลบกลายเป็นบวก ค่าที่บวกคงเดิม\n\n**เลือกกราฟให้เร็ว:** หาจุดง่าย ๆ เช่น แทน x = 0 หาจุดตัดแกน y และหาจุดที่ y = 0 แล้วตัดตัวเลือกที่ไม่ผ่านจุดเหล่านั้น เช่น `y = |3x − 6|` ต้องผ่าน (0, 6) และแตะแกน x ที่ (2, 0) จุดเดียว\n\nใช้กราฟแก้สมการได้: `|x − h| + k = r` คือจุดที่ V ตัดเส้นนอน y = r มี 2 จุดถ้า r > k, 1 จุดถ้า r = k, ไม่มีถ้า r < k',
        en: 'The graph of `y = |x|` is a **V shape** with its vertex at the origin, slope +1 on the right and −1 on the left.\n\n**Shifts:** `y = |x − h| + k` is the same V with its vertex moved to (h, k).\n\n- `|x − 2|` shifts **right** 2 (not left) · `|x + 2|` shifts **left** 2.\n- `|x| − 2` shifts **down** 2 · `|x| + 2` shifts **up** 2.\n- `−|x|` is an upside-down V; `a|x|` with a large a makes the V narrower.\n\nA very common trap: a V with its vertex below the origin at (0, −3) is `y = |x| − 3`, not `y = |x − 3|` (that one has its vertex at (3, 0), on the x-axis).\n\n**The graph of y = |f(x)|:** where f(x) ≥ 0 (above the x-axis) nothing changes; where f(x) < 0 (below the axis, quadrants III and IV) the graph is **reflected up across the x-axis**. So |f(x)| never goes below the x-axis. A table shows the same: negative f-values turn positive, positive ones stay.\n\n**Picking a graph fast:** find easy points, such as x = 0 for the y-intercept and where y = 0, and cross out choices that miss them. `y = |3x − 6|` must pass through (0, 6) and touch the x-axis once, at (2, 0).\n\nGraphs also solve equations: `|x − h| + k = r` is where the V meets the horizontal line y = r: two points if r > k, one if r = k, none if r < k.',
      },
    },
    { kind: 'formula', label: { th: 'กราฟตัว V ที่เลื่อนแล้ว', en: 'Shifted V' }, expr: 'y = a|x − h| + k   →  vertex (h, k);  a > 0 opens {up}, a < 0 opens down' },
    {
      kind: 'figure',
      id: 'ma3-absgraph',
      params: { mode: 0, h: 2, k: -1, r: 3 },
      caption: {
        th: 'ตั้งไว้ที่ y = |x − 2| − 1: V เลื่อนจากจุดกำเนิดไปขวา 2 ลง 1 เส้น y = 3 ตัดสองจุดที่ x = 2 ± 4 ลองลด r ให้ต่ำกว่า −1 แล้วคำตอบหายไป',
        en: 'Set to y = |x − 2| − 1: the V slides from the origin right 2 and down 1. The line y = 3 meets it at x = 2 ± 4. Lower r below −1 and the solutions vanish.',
      },
    },
    {
      kind: 'figure',
      id: 'ma3-absgraph',
      params: { mode: 1, m: 2, q: -3 },
      caption: {
        th: 'f(x) = 2x − 3 (เส้นประ) และ y = |2x − 3| (เส้นทึบ): ส่วนที่อยู่ใต้แกน x พลิกขึ้น เกิดมุมหักที่ x = 1.5 และตัดแกน y ที่ 3',
        en: 'f(x) = 2x − 3 (dashed) and y = |2x − 3| (solid): the part below the x-axis flips up, making a corner at x = 1.5 and a y-intercept of 3.',
      },
    },

    { kind: 'heading', text: { th: '6. โจทย์ขั้นสูง: แทนค่าและค่าสัมบูรณ์ซ้อน', en: '6. Harder items: substitution and nested bars' } },
    {
      kind: 'text',
      body: {
        th: '**แทนค่า (substitution):** ถ้าเห็นทั้ง `(x − a)²` และ `|x − a|` ในโจทย์เดียวกัน ให้ตั้ง `u = |x − a|` (u ≥ 0) เพราะ `(x − a)² = |x − a|² = u²` โจทย์จะกลายเป็นอสมการกำลังสองของ u แก้แล้วอย่าลืมตัดส่วนที่ u ติดลบทิ้ง จากนั้นแปลงกลับเป็น x\n\n**ค่าสัมบูรณ์ซ้อน** เช่น `||x − 3| − 3|` คิดจากข้างในออกมา ทีละชั้น ฟังก์ชันค่าสัมบูรณ์ไม่ติดลบ แต่ **ผลต่าง** ของค่าฟังก์ชันติดลบได้',
        en: '**Substitution:** when `(x − a)²` and `|x − a|` appear together, set `u = |x − a|` (u ≥ 0), because `(x − a)² = |x − a|² = u²`. The problem becomes a quadratic inequality in u. Solve it, discard the part where u < 0, then translate back to x.\n\n**Nested bars** such as `||x − 3| − 3|`: work from the inside out, one layer at a time. An absolute-value function is never negative, but a **difference** of its values can be.',
      },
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
      kind: 'example',
      q: { th: 'ผลบวกของคำตอบทั้งหมดของ `|3x − 6| = 9` คือเท่าใด', en: 'What is the sum of all solutions of `|3x − 6| = 9`?' },
      choices: ['5', '4', '−1', '6', NONE],
      answer: 1,
      steps: [
        { th: 'แตกเป็นสองกรณี: `3x − 6 = 9` → `x = 5` หรือ `3x − 6 = −9` → `x = −1`', en: 'Two cases: `3x − 6 = 9` → `x = 5`, or `3x − 6 = −9` → `x = −1`.' },
        { th: 'ผลบวก `5 + (−1) = 4` ตอบ B (5 คือลืมกรณีติดลบ)', en: 'Sum `5 + (−1) = 4`. Answer B. (5 forgets the negative case.)' },
        { th: 'ทางลัด: `|3x − 6| = 3|x − 2|` จึงเท่ากับ `|x − 2| = 3` คำตอบสมมาตรรอบ 2 ผลบวก = 2 × 2 = 4', en: 'Shortcut: `|3x − 6| = 3|x − 2|`, so `|x − 2| = 3`. The solutions are symmetric about 2, so they add to 2 × 2 = 4.' },
      ],
      calc: { got: () => (9 + 6) / 3 + (-9 + 6) / 3, want: 4 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องวัดความสูงผ่านการสอบเทียบเมื่อค่าที่อ่านได้ r (ฟุต) ขณะอยู่ที่ระดับอ้างอิงอยู่ระหว่าง 4,980 ถึง 5,020 รวมปลาย อสมการใดแสดงค่า r ที่ผ่านทั้งหมด',
        en: 'An altimeter passes calibration if its reading r, in feet, at a reference level is between 4,980 and 5,020, inclusive. Which inequality describes all passing readings?',
      },
      choices: ['|r − 4,980| ≤ 40', '|r + 5,000| ≤ 20', '|r − 5,000| ≤ 20', '|r − 5,000| ≥ 20', '|r − 20| ≤ 5,000'],
      answer: 2,
      steps: [
        { th: 'กึ่งกลาง `(4,980 + 5,020)/2 = 5,000` ครึ่งความกว้าง `(5,020 − 4,980)/2 = 20` รวมปลายจึงใช้ ≤', en: 'Midpoint `(4,980 + 5,020)/2 = 5,000`, half-width `(5,020 − 4,980)/2 = 20`; ends included, so ≤.' },
        { th: '`|r − 5,000| ≤ 20` ตอบ C เช็ก: `−20 ≤ r − 5,000 ≤ 20` → `4,980 ≤ r ≤ 5,020` ✓', en: '`|r − 5,000| ≤ 20`. Answer C. Check: `−20 ≤ r − 5,000 ≤ 20` → `4,980 ≤ r ≤ 5,020` ✓.' },
        { th: 'ตัวลวง: A ใช้ปลายช่วงเป็นศูนย์กลาง (ได้ 4,940 ถึง 5,020), B เครื่องหมายผิด, D คือนอกช่วง', en: 'Traps: A centres on an endpoint (giving 4,940 to 5,020), B has the wrong sign, D describes the outside.' },
      ],
    },
    {
      kind: 'example',
      q: { th: 'กราฟรูปตัว V หงายมีจุดยอดที่ (3, −2) สมการใดเป็นไปได้', en: 'An upward-opening V-shaped graph has its vertex at (3, −2). Which could be its equation?' },
      choices: ['y = |x + 3| − 2', 'y = |x − 3| + 2', 'y = −|x − 3| − 2', 'y = |x − 2| − 3', 'y = |x − 3| − 2'],
      answer: 4,
      steps: [
        { th: 'รูป `y = |x − h| + k` จุดยอด (h, k) = (3, −2) → `y = |x − 3| − 2` ตอบ E', en: 'Form `y = |x − h| + k` with vertex (h, k) = (3, −2) → `y = |x − 3| − 2`. Answer E.' },
        { th: 'ตัวลวง: A เลื่อนซ้าย (h = −3), B เลื่อนขึ้น, C เป็น V คว่ำ, D สลับ h กับ k', en: 'Traps: A shifts left (h = −3), B shifts up, C opens down, D swaps h and k.' },
      ],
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
      kind: 'check',
      q: { th: 'ถ้า `|x − 4| > 6` ข้อใดเป็นค่าของ x ที่เป็นไปได้', en: 'If `|x − 4| > 6`, which of the following could be the value of x?' },
      choices: ['−1', '9', '−3', '10'],
      answer: 2,
      why: {
        th: 'นอกช่วง: `x < −2` หรือ `x > 10` มีแค่ −3 (10 ไม่ผ่านเพราะ |10 − 4| = 6 ไม่มากกว่า 6)',
        en: 'Outside: `x < −2` or `x > 10`. Only −3 works. (10 fails: |10 − 4| = 6 is not greater than 6.)',
      },
      calc: { got: () => [-1, 9, -3, 10].find((x) => Math.abs(x - 4) > 6)!, want: -3 },
    },
    {
      kind: 'check',
      q: { th: 'สมการใดไม่มีคำตอบ', en: 'Which equation has no solution?' },
      choices: ['|x| + 4 = 1', '|x + 2| = 0', '|x − 5| = 3', '|2x| = 7'],
      answer: 0,
      why: {
        th: 'แยกค่าสัมบูรณ์ก่อน: `|x| = −3` ค่าสัมบูรณ์ติดลบไม่ได้ จึงไม่มีคำตอบ (|x + 2| = 0 มีคำตอบเดียว x = −2)',
        en: 'Isolate first: `|x| = −3`, and an absolute value cannot be negative, so no solution. (|x + 2| = 0 has one solution, x = −2.)',
      },
    },
    {
      kind: 'check',
      q: { th: 'ถ้า `f(x) = x² − 3x − 5` แล้ว `|f(2)|` เท่ากับเท่าใด', en: 'If `f(x) = x² − 3x − 5`, what is `|f(2)|`?' },
      choices: ['−7', '3', '−3', '7'],
      answer: 3,
      why: { th: '`f(2) = 4 − 6 − 5 = −7` แล้ว `|−7| = 7` (ค่าสัมบูรณ์ไม่มีวันเป็น −7)', en: '`f(2) = 4 − 6 − 5 = −7`, then `|−7| = 7`. (An absolute value can never be −7.)' },
      calc: { got: () => Math.abs(2 ** 2 - 3 * 2 - 5), want: 7 },
    },
    {
      kind: 'check',
      q: { th: 'ถ้า `|a| < 2` ข้อใดต้องเป็นจริง', en: 'If `|a| < 2`, which of the following must be true?' },
      choices: ['a > 0', '1/a > 1/2', 'a² < 4', 'a < −2'],
      answer: 2,
      why: {
        th: '`|a| < 2` ⇔ `−2 < a < 2` จึง `a² < 4` เสมอ ส่วน a อาจติดลบ (a > 0 ไม่จำเป็น) และ 1/a > 1/2 ไม่จริงเมื่อ a ติดลบ (และ a = 0 หารไม่ได้)',
        en: '`|a| < 2` ⇔ `−2 < a < 2`, so `a² < 4` always. a may be negative (so a > 0 need not hold), and 1/a > 1/2 fails for negative a (and a = 0 is undefined).',
      },
    },

    {
      kind: 'tip',
      body: {
        th: 'ข้อสอบชอบวางกับดัก: **< กับ ≤** (รวมปลายหรือไม่) และ **positive integer** ที่ไม่นับ 0 อ่านคำถามท้ายโจทย์ให้ครบก่อนนับ\n\n**จำเป็นภาพ:** |x − a| = ระยะจาก a · "<" = ข้างใน ช่วงเดียว · ">" = ข้างนอก สองชิ้น · tolerance = |x − กึ่งกลาง| < ครึ่งความกว้าง · |x − 2| เลื่อนขวา, |x| − 2 เลื่อนลง · |f(x)| พลิกส่วนใต้แกนขึ้น · แยกค่าสัมบูรณ์ให้อยู่ข้างเดียวก่อนเสมอ ถ้าอีกข้างติดลบ = ไม่มีคำตอบ',
        en: 'Two classic traps: **< versus ≤** (are the ends included?) and **positive integer**, which excludes 0. Read the last line of the question before you count.\n\n**Picture it:** |x − a| = distance from a · "<" = inside, one interval · ">" = outside, two pieces · tolerance = |x − midpoint| < half-width · |x − 2| shifts right, |x| − 2 shifts down · |f(x)| flips the part below the axis up · always isolate the bars first; if the other side is negative, there is no solution.',
      },
    },
    { kind: 'see', to: L('inequalities'), label: { th: 'ทบทวนการแก้อสมการ', en: 'Review: solving inequalities' } },
    { kind: 'see', to: L('functions'), label: { th: 'ฟังก์ชันและการอ่านกราฟ', en: 'Functions and reading graphs' } },
    { kind: 'see', to: L('quadratics'), label: { th: 'อสมการกำลังสองที่ใช้ในโจทย์ 2025 ข้อ 3', en: 'The quadratic step in 2025 Q3' } },
  ],
  quiz: [
    {
      id: 'a1',
      q: { th: '`|−8| − |3 − 5|` เท่ากับเท่าใด', en: 'What is the value of `|−8| − |3 − 5|`?' },
      choices: ['10', '6', '−10', '2'],
      answer: 1,
      explain: { th: '`|−8| = 8`, `|3 − 5| = |−2| = 2` → `8 − 2 = 6` (10 คือใช้ |3 − 5| = −2 ซึ่งผิด)', en: '`|−8| = 8`, `|3 − 5| = |−2| = 2` → `8 − 2 = 6`. (10 wrongly uses |3 − 5| = −2.)' },
      lesson: L('absolute-value'),
      calc: { got: () => Math.abs(-8) - Math.abs(3 - 5), want: 6 },
    },
    {
      id: 'a2',
      q: { th: 'มีจำนวนเต็มกี่จำนวนที่ทำให้ `|x| ≤ 3`', en: 'How many integers x satisfy `|x| ≤ 3`?' },
      choices: ['3', '6', '7', '4'],
      answer: 2,
      explain: { th: '`−3 ≤ x ≤ 3`: −3, −2, −1, 0, 1, 2, 3 รวม 7 (6 ลืมนับ 0, 3 นับแค่ฝั่งบวก)', en: '`−3 ≤ x ≤ 3`: −3, −2, −1, 0, 1, 2, 3, which is 7. (6 forgets 0; 3 counts only the positives.)' },
      lesson: L('absolute-value'),
      calc: { got: () => 3 - -3 + 1, want: 7 },
    },
    {
      id: 'a3',
      q: { th: 'มีจำนวนเต็มกี่จำนวนที่ทำให้ `|x − 2| < 5`', en: 'How many integers satisfy `|x − 2| < 5`?' },
      choices: ['9', '11', '10', '5'],
      answer: 0,
      explain: { th: '`−5 < x − 2 < 5` → `−3 < x < 7` จำนวนเต็ม −2 ถึง 6 = `6 − (−2) + 1 = 9` (11 รวมปลาย −3 และ 7 ทั้งที่เป็น <)', en: '`−5 < x − 2 < 5` → `−3 < x < 7`; integers −2 to 6: `6 − (−2) + 1 = 9`. (11 includes the ends −3 and 7 although the sign is <.)' },
      lesson: L('absolute-value'),
      calc: { got: () => Array.from({ length: 21 }, (_, i) => i - 10).filter((x) => Math.abs(x - 2) < 5).length, want: 9 },
    },
    {
      id: 'a4',
      q: { th: 'ผลคูณของคำตอบทั้งสองของ `|2x + 1| = 7` คือเท่าใด', en: 'What is the product of the two solutions of `|2x + 1| = 7`?' },
      choices: ['−1', '12', '3', '−12'],
      answer: 3,
      explain: { th: '`2x + 1 = 7` → x = 3 หรือ `2x + 1 = −7` → x = −4 ผลคูณ `3 × (−4) = −12` (−1 คือผลบวก, 3 คือคำตอบเดียวที่ลืมกรณีลบ)', en: '`2x + 1 = 7` → x = 3, or `2x + 1 = −7` → x = −4. Product `3 × (−4) = −12`. (−1 is the sum; 3 is the one solution you get by forgetting the negative case.)' },
      lesson: L('absolute-value'),
      calc: { got: () => ((7 - 1) / 2) * ((-7 - 1) / 2), want: -12 },
    },
    {
      id: 'a5',
      q: { th: 'นิพจน์ใดมีค่าเท่ากับ −4 ได้สำหรับค่า x บางค่า', en: 'Which of the following expressions can equal −4 for some value of x?' },
      choices: ['|x − 4|', '|x| + 4', '|x + 1| − 5', '|x + 4| − 3'],
      answer: 2,
      explain: {
        th: 'ค่าสัมบูรณ์ ≥ 0 ดังนั้นค่าน้อยสุดคือ 0, 4, −5, −3 ตามลำดับ มีแค่ |x + 1| − 5 ที่ลงถึง −4 ได้ (เมื่อ |x + 1| = 1 คือ x = 0 หรือ −2)',
        en: 'Absolute values are ≥ 0, so the minimums are 0, 4, −5 and −3. Only |x + 1| − 5 can reach −4 (when |x + 1| = 1, i.e. x = 0 or −2).',
      },
      lesson: L('absolute-value'),
    },
    {
      id: 'a6',
      q: { th: 'กราฟของ `y = |x + 4|` ได้จากกราฟของ `y = |x|` อย่างไร', en: 'How is the graph of `y = |x + 4|` obtained from the graph of `y = |x|`?' },
      choices: [
        { th: 'เลื่อนไปทางซ้าย 4 หน่วย', en: 'Shift it 4 units left' },
        { th: 'เลื่อนไปทางขวา 4 หน่วย', en: 'Shift it 4 units right' },
        { th: 'เลื่อนขึ้น 4 หน่วย', en: 'Shift it 4 units up' },
        { th: 'เลื่อนลง 4 หน่วย', en: 'Shift it 4 units down' },
      ],
      answer: 0,
      explain: { th: '`|x + 4| = |x − (−4)|` จุดยอดย้ายไปที่ (−4, 0) คือเลื่อนซ้าย 4 (เลื่อนขึ้น 4 คือ |x| + 4)', en: '`|x + 4| = |x − (−4)|`: the vertex moves to (−4, 0), a shift 4 left. (Up 4 would be |x| + 4.)' },
      lesson: L('absolute-value'),
    },
    {
      id: 'a7',
      q: {
        th: 'น้ำมันที่เติมให้เครื่องบินเที่ยวหนึ่งต้องอยู่ระหว่าง 18,200 ถึง 18,800 กิโลกรัม ถ้า f คือปริมาณน้ำมันที่ยอมรับได้ (ไม่รวมปลาย) อสมการใดถูกต้อง',
        en: 'The fuel load for a flight must be between 18,200 and 18,800 kilograms. If f is an acceptable fuel load (ends excluded), which inequality is correct?',
      },
      choices: ['|f − 18,200| < 600', '|f − 18,500| > 300', '|f + 18,500| < 300', '|f − 18,500| < 300'],
      answer: 3,
      explain: {
        th: 'กึ่งกลาง `(18,200 + 18,800)/2 = 18,500` ครึ่งความกว้าง `600/2 = 300` → `|f − 18,500| < 300` (A ใช้ปลายเป็นศูนย์กลาง, B คือนอกช่วง)',
        en: 'Midpoint `(18,200 + 18,800)/2 = 18,500`, half-width `600/2 = 300` → `|f − 18,500| < 300`. (A centres on an endpoint; B is the outside.)',
      },
      lesson: L('absolute-value'),
    },
    {
      id: 'a8',
      q: { th: 'ถ้า `|x − 7| = b` โดย x < 7 แล้ว x − b เท่ากับข้อใด', en: 'If `|x − 7| = b`, where x < 7, which of the following is equal to x − b?' },
      choices: ['7', '2b − 7', '7 − 2b', '−7'],
      answer: 2,
      explain: {
        th: 'x < 7 จึง x − 7 < 0 และ `|x − 7| = 7 − x = b` → `x = 7 − b` → `x − b = 7 − 2b` (เช็ก x = 3: b = 4, x − b = −1 และ 7 − 8 = −1 ✓)',
        en: 'x < 7, so x − 7 < 0 and `|x − 7| = 7 − x = b` → `x = 7 − b` → `x − b = 7 − 2b`. (Check x = 3: b = 4, x − b = −1, and 7 − 8 = −1 ✓.)',
      },
      lesson: L('absolute-value'),
    },
    {
      id: 'a9',
      q: { th: 'อสมการ `|5 − x| < 0` มีคำตอบที่เป็นจำนวนจริงกี่ค่า', en: 'How many real numbers x satisfy `|5 − x| < 0`?' },
      choices: ['0', '1', '2', { th: 'นับไม่ถ้วน', en: 'Infinitely many' }],
      answer: 0,
      explain: { th: 'ค่าสัมบูรณ์ไม่มีวันติดลบ จึงน้อยกว่า 0 ไม่ได้ ไม่มีคำตอบ (1 คือคำตอบของ |5 − x| ≤ 0 ที่ x = 5)', en: 'An absolute value is never negative, so it cannot be less than 0: no solutions. (1 would be for |5 − x| ≤ 0, at x = 5.)' },
      lesson: L('absolute-value'),
      calc: { got: () => Array.from({ length: 201 }, (_, i) => (i - 100) / 10).filter((x) => Math.abs(5 - x) < 0).length, want: 0 },
    },
    {
      id: 'a10',
      q: { th: 'ถ้า `f(x) = 2x − 6` จุดใดอยู่บนกราฟของ `y = |f(x)|` ที่ x = 1', en: 'If `f(x) = 2x − 6`, which point on the graph of `y = |f(x)|` has x-coordinate 1?' },
      choices: ['(1, −4)', '(1, 4)', '(1, 8)', '(1, 0)'],
      answer: 1,
      explain: { th: '`f(1) = 2 − 6 = −4` แล้ว `|−4| = 4` จุดคือ (1, 4) จุด (1, −4) อยู่บนกราฟ f ที่ยังไม่ได้พลิก', en: '`f(1) = 2 − 6 = −4`, and `|−4| = 4`, so (1, 4). (1, −4) is on the unflipped graph of f.' },
      lesson: L('absolute-value'),
    },
    {
      id: 'a11',
      q: { th: 'มีจำนวนเต็มกี่จำนวนที่ทำให้ `|2x − 3| ≤ 5`', en: 'How many integers satisfy `|2x − 3| ≤ 5`?' },
      choices: ['5', '6', '4', '10'],
      answer: 1,
      explain: { th: '`−5 ≤ 2x − 3 ≤ 5` → `−2 ≤ 2x ≤ 8` → `−1 ≤ x ≤ 4` จำนวนเต็ม −1 ถึง 4 รวม 6 (4 คือทำเหมือนเป็น < ตัดปลายทิ้ง)', en: '`−5 ≤ 2x − 3 ≤ 5` → `−2 ≤ 2x ≤ 8` → `−1 ≤ x ≤ 4`: integers −1 to 4, which is 6. (4 treats it as < and drops the ends.)' },
      lesson: L('absolute-value'),
      calc: { got: () => Array.from({ length: 21 }, (_, i) => i - 10).filter((x) => Math.abs(2 * x - 3) <= 5).length, want: 6 },
    },
    {
      id: 'a12',
      q: { th: 'ถ้า `|x − 1| = 4` และ `|y + 2| = 3` ค่ามากที่สุดที่เป็นไปได้ของ xy คือเท่าใด', en: 'If `|x − 1| = 4` and `|y + 2| = 3`, what is the greatest possible value of xy?' },
      choices: ['15', '−25', '5', '3'],
      answer: 0,
      explain: {
        th: 'x = 5 หรือ −3, y = 1 หรือ −5 ลองทุกคู่: 5, −25, −3, 15 มากสุดคือ `(−3)(−5) = 15` (−25 คือค่าน้อยสุด, 5 ใช้แค่ค่าบวกของทั้งคู่)',
        en: 'x = 5 or −3, y = 1 or −5. All pairs: 5, −25, −3, 15. Greatest: `(−3)(−5) = 15`. (−25 is the smallest; 5 uses only the positive values.)',
      },
      lesson: L('absolute-value'),
      calc: { got: () => Math.max(...[5, -3].flatMap((x) => [1, -5].map((y) => x * y))), want: 15 },
    },
    {
      id: 'a13',
      q: { th: 'มีจำนวนเต็ม x กี่จำนวนที่ทำให้ `(x − 1)² − 3|x − 1| − 4 ≤ 0`', en: 'How many integers x satisfy `(x − 1)² − 3|x − 1| − 4 ≤ 0`?' },
      choices: ['5', '9', '8', '10'],
      answer: 1,
      explain: {
        th: 'ให้ `u = |x − 1| ≥ 0`: `u² − 3u − 4 ≤ 0` → `(u − 4)(u + 1) ≤ 0` → `0 ≤ u ≤ 4` → `|x − 1| ≤ 4` → `−3 ≤ x ≤ 5` รวม 9 จำนวนเต็ม (5 นับแค่จำนวนเต็มบวก)',
        en: 'Let `u = |x − 1| ≥ 0`: `u² − 3u − 4 ≤ 0` → `(u − 4)(u + 1) ≤ 0` → `0 ≤ u ≤ 4` → `|x − 1| ≤ 4` → `−3 ≤ x ≤ 5`: 9 integers. (5 counts only the positive ones.)',
      },
      lesson: L('absolute-value'),
      calc: { got: () => Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => (x - 1) ** 2 - 3 * Math.abs(x - 1) - 4 <= 0).length, want: 9 },
    },
    {
      id: 'a14',
      q: { th: 'ถ้า `g(x) = |2 − |x + 1||` แล้ว g(−6) เท่ากับเท่าใด', en: 'If `g(x) = |2 − |x + 1||`, what is g(−6)?' },
      choices: ['−3', '7', '1', '3'],
      answer: 3,
      explain: {
        th: 'ชั้นใน `|−6 + 1| = 5` แล้วชั้นนอก `|2 − 5| = |−3| = 3` (−3 ลืมถอดชั้นนอก, 7 เอา |x + 1| เป็น −5 ทำให้ได้ 2 + 5)',
        en: 'Inner: `|−6 + 1| = 5`; outer: `|2 − 5| = |−3| = 3`. (−3 forgets the outer bars; 7 takes |x + 1| as −5, giving 2 + 5.)',
      },
      lesson: L('absolute-value'),
      calc: { got: () => Math.abs(2 - Math.abs(-6 + 1)), want: 3 },
    },
  ],
};

export const algebra3: Lesson[] = [quadratics, synthetic, complex, absolute];
