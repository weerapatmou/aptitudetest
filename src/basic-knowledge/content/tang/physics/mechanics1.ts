import type { Bi, Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g, rad } from './groups';

// Tang Physics · Mechanics I: Schaum's College Physics chapters 1–5, one
// lesson per chapter, in book order. Written fresh for this site: the book
// decides what to cover; explanations, numbers and situations are our own.
// The worked examples marked "SPTG 2025" come from the legacy lessons
// (the user's recall of the real 2025 paper) and keep the g that paper used.

const b = (th: string, en: string): Bi => ({ th, en });
const deg = (r: number) => (r * 180) / Math.PI;
const L = (id: string) => `tang/physics/${id}`;

// ─── Ch. 1 · Introduction to Vectors ────────────────────────────────────────

const vectors: Lesson = {
  id: 'vectors',
  title: b('เวกเตอร์เบื้องต้น', 'Introduction to vectors'),
  summary: b(
    'ปริมาณสเกลาร์กับเวกเตอร์ การหาผลลัพธ์ด้วยการต่อหัวต่อหาง สี่เหลี่ยมด้านขนาน และการแตกองค์ประกอบ การลบเวกเตอร์ เวกเตอร์หนึ่งหน่วย การกระจัด และโจทย์ลมพัดขวางของเครื่องบิน',
    'Scalars and vectors, finding a resultant head-to-tail, by parallelogram and by components, subtracting vectors, unit vectors, displacement, and crosswind problems for aircraft.',
  ),
  minutes: 25,
  weight: b('พื้นฐานของกลศาสตร์ทุกบท: แรง ความเร็ว และการแตกแรงใช้เวกเตอร์ทั้งหมด', 'The base of every mechanics chapter: forces, velocities and resolving all use vectors'),
  group: PHY.mechanics,
  ref: SCHAUM(1),
  covers: [
    'S1:scalar-quantity',
    'S1:vector-quantity',
    'S1:resultant',
    'S1:graphical-addition-of-vectors',
    'S1:parallelogram-method',
    'S1:subtraction-of-vectors',
    'S1:trigonometric-functions',
    'S1:component-of-a-vector',
    'S1:component-method-for-adding-vectors',
    'S1:unit-vectors',
    'S1:displacement',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Scalar quantity', th: 'ปริมาณสเกลาร์', note: b('มีแต่ขนาด เช่น มวล เวลา อุณหภูมิ', 'size only: mass, time, temperature') },
        { en: 'Vector quantity', th: 'ปริมาณเวกเตอร์', note: b('มีทั้งขนาดและทิศทาง เช่น แรง ความเร็ว', 'size and direction: force, velocity') },
        { en: 'Magnitude', th: 'ขนาด', note: b('ความยาวของลูกศร เขียน |A| หรือ A', 'the length of the arrow, written |A| or A') },
        { en: 'Resultant', th: 'ผลลัพธ์ (เวกเตอร์ลัพธ์)' },
        { en: 'Head-to-tail (polygon) method', th: 'วิธีต่อหัวต่อหาง (รูปหลายเหลี่ยม)' },
        { en: 'Parallelogram method', th: 'วิธีสี่เหลี่ยมด้านขนาน' },
        { en: 'Component', th: 'องค์ประกอบ (ส่วนประกอบตามแกน)' },
        { en: 'Resolve', th: 'แตกเวกเตอร์เป็นองค์ประกอบ' },
        { en: 'Unit vector (î, ĵ, k̂)', th: 'เวกเตอร์หนึ่งหน่วย' },
        { en: 'Displacement vs distance', th: 'การกระจัด กับ ระยะทาง' },
        { en: 'Equilibrant', th: 'แรงที่ทำให้สมดุล', note: b('ขนาดเท่าผลลัพธ์ ทิศตรงข้าม', 'same size as the resultant, opposite direction') },
        { en: 'Heading / track / crosswind', th: 'ทิศหัวเครื่อง / แนวที่เคลื่อนจริงเทียบพื้น / ลมขวาง' },
      ],
    },

    { kind: 'heading', text: b('สเกลาร์และเวกเตอร์ (Scalar and vector quantities)', 'Scalar and vector quantities') },
    {
      kind: 'text',
      body: b(
        '**ปริมาณสเกลาร์ (scalar)** บอกแค่ "เท่าไร" ไม่เกี่ยวกับทิศในอวกาศเลย เช่น ความยาว เวลา อุณหภูมิ มวล ความหนาแน่น ประจุ ปริมาตร ราคาบ้าน สเกลาร์บวกลบกันแบบตัวเลขธรรมดา: น้ำมัน 20 ลิตร เติมอีก 30 ลิตร ได้ 50 ลิตรเสมอ\n\n**ปริมาณเวกเตอร์ (vector)** จะบอกได้ครบก็ต่อเมื่อบอกทั้ง **ขนาด (magnitude)** และ **ทิศทาง (direction)** เช่น การกระจัด ความเร็ว ความเร่ง แรง โมเมนตัม "รถวิ่ง 40 km/h" ยังไม่ครบ ต้องพูดว่า "40 km/h ไปทางทิศใต้" จึงเป็นความเร็ว (velocity)\n\nเราวาดเวกเตอร์เป็น **ลูกศรตามมาตราส่วน**: ความยาวลูกศรแทนขนาด หัวลูกศรชี้ทิศ ในหนังสือเขียนด้วยตัวหนา **F** หรือมีลูกศรบนหัว F⃗\n\nทำไมต้องแยก? เพราะเวกเตอร์บวกกันแบบตัวเลขไม่ได้ แรง 3 N กับ 4 N รวมกันอาจได้ตั้งแต่ 1 N ถึง 7 N ขึ้นกับมุมระหว่างแรง',
        'A **scalar** says only "how much"; it has nothing to do with direction in space. Length, time, temperature, mass, density, charge, volume and the price of a house are scalars. Scalars add like ordinary numbers: 20 litres of fuel plus 30 litres is always 50 litres.\n\nA **vector** is fully specified only when you give both its **magnitude** (size) and its **direction**: displacement, velocity, acceleration, force, momentum. "A car doing 40 km/h" is not yet a velocity; "40 km/h towards the south" is.\n\nWe draw a vector as an **arrow to scale**: the length shows the magnitude, the head shows the direction. Books print it in bold **F** or with an arrow on top, F⃗.\n\nWhy does the difference matter? Because vectors do not add like numbers. A 3 N force and a 4 N force together can give anything from 1 N to 7 N, depending on the angle between them.',
      ),
    },
    {
      kind: 'table',
      caption: b(
        'คำนำหน้าหน่วย SI (SI prefixes) ที่หนังสือพิมพ์ไว้หน้าแรกของบทที่ 1 ใช้แปลงหน่วยในทุกบท เช่น 5 km = 5 × 10³ m, 20 µs = 20 × 10⁻⁶ s',
        'SI prefixes, printed on the first page of chapter 1 and used in every chapter: 5 km = 5 × 10³ m, 20 µs = 20 × 10⁻⁶ s.',
      ),
      head: ['Prefix', 'Symbol', '×', 'Prefix', 'Symbol', '×'],
      rows: [
        ['exa', 'E', '10¹⁸', 'deci', 'd', '10⁻¹'],
        ['peta', 'P', '10¹⁵', 'centi', 'c', '10⁻²'],
        ['tera', 'T', '10¹²', 'milli', 'm', '10⁻³'],
        ['giga', 'G', '10⁹', 'micro', 'µ', '10⁻⁶'],
        ['mega', 'M', '10⁶', 'nano', 'n', '10⁻⁹'],
        ['kilo', 'k', '10³', 'pico', 'p', '10⁻¹²'],
        ['hecto', 'h', '10²', 'femto', 'f', '10⁻¹⁵'],
        ['deca', 'da', '10¹', 'atto', 'a', '10⁻¹⁸'],
      ],
    },

    { kind: 'heading', text: b('ผลลัพธ์ (Resultant)', 'The resultant') },
    {
      kind: 'text',
      body: b(
        '**ผลลัพธ์ (resultant)** ของเวกเตอร์ชนิดเดียวกันหลายตัว คือ **เวกเตอร์ตัวเดียวที่ให้ผลเหมือนเวกเตอร์ทั้งหมดรวมกัน** เช่น เชือกสามเส้นดึงห่วงเดียวกัน ถ้าเปลี่ยนเป็นเชือกเส้นเดียวที่ดึงด้วยแรงลัพธ์ ห่วงจะเคลื่อนเหมือนเดิมทุกประการ\n\nบวกได้เฉพาะเวกเตอร์ชนิดเดียวกัน (แรงกับแรง ความเร็วกับความเร็ว) ขนาดของผลลัพธ์เขียน `R = |R|`',
        'The **resultant** of several vectors of one kind is **the single vector that has the same effect as all of them together**. If three ropes pull on one ring, a single rope pulling with the resultant force would move the ring in exactly the same way.\n\nOnly vectors of the same kind can be added (force with force, velocity with velocity). The size of the resultant is written `R = |R|`.',
      ),
    },

    { kind: 'heading', text: b('บวกเวกเตอร์ด้วยการวาด: วิธีต่อหัวต่อหาง (Graphical addition / polygon method)', 'Graphical addition of vectors (polygon method)') },
    {
      kind: 'text',
      body: b(
        'วาดเวกเตอร์ตัวแรกตามมาตราส่วน แล้ววาดตัวถัดไปโดย **ให้หางของตัวใหม่เริ่มที่หัวของตัวก่อน** ทำต่อไปจนครบ ผลลัพธ์คือ **ลูกศรจากหางของตัวแรกไปหัวของตัวสุดท้าย** แล้ววัดความยาวด้วยไม้บรรทัด วัดมุมด้วยไม้โปรแทรกเตอร์\n\nลำดับไม่สำคัญ: `A + B + C = C + A + B` รูปหลายเหลี่ยมจะเปลี่ยนรูป แต่จุดเริ่มกับจุดจบเหมือนเดิม\n\nถ้าต่อครบแล้ว **หัวตัวสุดท้ายกลับมาชนหางตัวแรกพอดี** (รูปปิด) ผลลัพธ์เป็นศูนย์ นี่คือหัวใจของบทสมดุล (บทที่ 4)',
        'Draw the first vector to scale, then draw the next one **with its tail at the head of the one before**, and so on. The resultant is **the arrow from the tail of the first to the head of the last**. Measure its length with a ruler and its angle with a protractor.\n\nThe order does not matter: `A + B + C = C + A + B`. The polygon changes shape, but the start and end points stay the same.\n\nIf the last head lands exactly back on the first tail (a closed polygon), the resultant is zero. That is the heart of the equilibrium chapter (chapter 4).',
      ),
    },
    {
      kind: 'figure',
      id: 'pm1-vector-add',
      caption: b(
        'กดเล่น: B เลื่อนไปต่อที่หัวของ A แล้ว R (สีส้ม) ลากจากจุดเริ่มถึงหัวสุดท้าย เส้นประคือ R_x กับ R_y ลองตั้ง A กับ B ให้ทิศตรงข้ามกัน แล้วสลับไปโหมดลบ A − B',
        'Press play: B slides to the head of A, then R (orange) runs from the start to the last head. The dashed lines are R_x and R_y. Try pointing A and B in opposite directions, then switch to A − B.',
      ),
    },

    { kind: 'heading', text: b('วิธีสี่เหลี่ยมด้านขนาน (Parallelogram method)', 'The parallelogram method') },
    {
      kind: 'text',
      body: b(
        'สำหรับเวกเตอร์ **สองตัว** ที่เริ่มจากจุดเดียวกัน ให้ใช้สองเวกเตอร์เป็นด้านของสี่เหลี่ยมด้านขนาน ผลลัพธ์คือ **เส้นทแยงมุมที่ออกจากจุดเริ่ม** (ได้ผลเดียวกับต่อหัวต่อหาง เพราะด้านตรงข้ามของสี่เหลี่ยมด้านขนานคือ B ที่ย้ายไปต่อหัว A นั่นเอง)\n\nถ้าไม่อยากวาด ใช้ **กฎของโคไซน์ (law of cosines)** คำนวณขนาด โดย θ คือ **มุมระหว่างเวกเตอร์ทั้งสองเมื่อหางชนกัน** และใช้ **กฎของไซน์ (law of sines)** หาทิศ\n\nกรณีพิเศษที่ควรจำ:\n\n- ทิศเดียวกัน (θ = 0°): `R = A + B` มากที่สุด\n- ทิศตรงข้าม (θ = 180°): `R = |A − B|` น้อยที่สุด\n- ตั้งฉาก (θ = 90°): `R = √(A² + B²)`\n- ทุกกรณี: `|A − B| ≤ R ≤ A + B`',
        'For **two** vectors that start at the same point, use them as two sides of a parallelogram. The resultant is **the diagonal that leaves the common starting point**. (It is the same as head-to-tail: the opposite side of the parallelogram is just B moved to the head of A.)\n\nIf you would rather not draw, the **law of cosines** gives the size, with θ the **angle between the two vectors placed tail to tail**, and the **law of sines** gives the direction.\n\nSpecial cases worth memorising:\n\n- Same direction (θ = 0°): `R = A + B`, the largest possible.\n- Opposite (θ = 180°): `R = |A − B|`, the smallest possible.\n- Perpendicular (θ = 90°): `R = √(A² + B²)`.\n- Always: `|A − B| ≤ R ≤ A + B`.',
      ),
    },
    {
      kind: 'formula',
      label: b('ขนาดของผลลัพธ์ของสองเวกเตอร์ (กฎของโคไซน์)', 'Size of the resultant of two vectors (law of cosines)'),
      expr: 'R = √(A² + B² + 2AB cosθ)',
      vars: [
        { sym: 'A, B', meaning: b('ขนาดของเวกเตอร์ทั้งสอง (หน่วยเดียวกัน)', 'sizes of the two vectors (same unit)') },
        { sym: 'θ', meaning: b('มุมระหว่างเวกเตอร์ทั้งสองเมื่อวางหางชนกัน', 'angle between them, tail to tail') },
        { sym: 'R', meaning: b('ขนาดของผลลัพธ์ (หน่วยเดียวกับ A, B)', 'size of the resultant (same unit as A, B)') },
      ],
    },
    {
      kind: 'formula',
      label: b('กฎของไซน์และกฎของโคไซน์ ในสามเหลี่ยมใด ๆ (ด้าน a, b, c อยู่ตรงข้ามมุม A, B, C)', 'Law of sines and law of cosines in any triangle (sides a, b, c opposite angles A, B, C)'),
      expr: 'a / sinA = b / sinB = c / sinC   ·   c² = a² + b² − 2ab cosC',
      vars: [
        { sym: 'a, b, c', meaning: b('ความยาวด้านของสามเหลี่ยม', 'the side lengths of the triangle') },
        { sym: 'A, B, C', meaning: b('มุมที่อยู่ตรงข้ามด้าน a, b, c ตามลำดับ', 'the angles facing sides a, b, c') },
      ],
    },
    {
      kind: 'text',
      body: b(
        '**ทำไมสูตรผลลัพธ์จึงเป็น +2AB cosθ ทั้งที่กฎของโคไซน์เป็นลบ?** เมื่อต่อ B ที่หัวของ A จะได้สามเหลี่ยมด้าน A, B, R มุมในสามเหลี่ยมที่อยู่ตรงข้าม R ไม่ใช่ θ แต่เป็น `180° − θ` และ `cos(180° − θ) = −cosθ` จึงได้ `R² = A² + B² − 2AB cos(180° − θ) = A² + B² + 2AB cosθ`\n\nส่วนทิศ ใช้กฎของไซน์ในสามเหลี่ยมเดียวกัน: ให้ α เป็นมุมระหว่าง R กับ A จะได้ `B / sinα = R / sin(180° − θ)` หรือ `sinα = B sinθ / R` (เพราะ sin(180° − θ) = sinθ)',
        '**Why is the resultant formula +2AB cosθ when the law of cosines has a minus sign?** Put B at the head of A and you get a triangle with sides A, B and R. The angle inside that triangle facing R is not θ but `180° − θ`, and `cos(180° − θ) = −cosθ`, so `R² = A² + B² − 2AB cos(180° − θ) = A² + B² + 2AB cosθ`.\n\nFor the direction, use the law of sines in the same triangle. With α the angle between R and A: `B / sinα = R / sin(180° − θ)`, that is `sinα = B sinθ / R` (because sin(180° − θ) = sinθ).',
      ),
    },
    {
      kind: 'formula',
      label: b('ทิศของผลลัพธ์ (กฎของไซน์ ในสามเหลี่ยม A, B, R)', 'Direction of the resultant (law of sines in the triangle A, B, R)'),
      expr: 'sinα = B sinθ / R',
      vars: [
        { sym: 'α', meaning: b('มุมระหว่าง R กับ A', 'angle between R and A') },
        { sym: 'θ', meaning: b('มุมระหว่าง A กับ B เมื่อวางหางชนกัน', 'angle between A and B, tail to tail') },
      ],
    },

    { kind: 'heading', text: b('การลบเวกเตอร์ (Subtraction of vectors)', 'Subtraction of vectors') },
    {
      kind: 'text',
      body: b(
        'เวกเตอร์ **−B** มีขนาดเท่า B แต่ทิศตรงข้าม การลบจึงคือ **การกลับทิศ B แล้วนำไปบวกกับ A** ไม่มีกฎใหม่เลย\n\nการลบใช้บ่อยเมื่อหา **การเปลี่ยนแปลง** เช่น การเปลี่ยนความเร็ว `Δv = v₂ − v₁` เครื่องบินเลี้ยวจาก 100 m/s ทิศตะวันออก เป็น 100 m/s ทิศเหนือ อัตราเร็วไม่เปลี่ยน แต่ `Δv = v₂ + (−v₁)` = 100 m/s ทิศเหนือ บวก 100 m/s ทิศตะวันตก ได้ขนาด `100√2 ≈ 141 m/s` ชี้ไปทางตะวันตกเฉียงเหนือ ความเร็วเปลี่ยนแม้อัตราเร็วเท่าเดิม\n\nการลบยังใช้ตอบคำถามแบบ **"ต้องเพิ่มเวกเตอร์ใดจึงได้ผลลัพธ์ตามต้องการ"**: ถ้า `A + D = R` แล้ว `D = R − A` เช่น เดินไปทางตะวันออก 6 m แล้วอยากให้การกระจัดรวมเป็น 8 m ทิศเหนือ ขาที่สองต้องเป็น `R − A` = 8 m เหนือ + 6 m ตะวันตก\n\nขนาดของผลต่างใช้สูตรโคไซน์เหมือนเดิมแต่เป็นเครื่องหมายลบ: `|A − B| = √(A² + B² − 2AB cosθ)`',
        'The vector **−B** has the same size as B but points the opposite way. So subtracting is just **reversing B and adding it to A**; no new rule is needed.\n\nSubtraction shows up whenever we want a **change**, such as a change of velocity `Δv = v₂ − v₁`. An aircraft turns from 100 m/s east to 100 m/s north. Its speed is unchanged, but `Δv = v₂ + (−v₁)` = 100 m/s north plus 100 m/s west, of size `100√2 ≈ 141 m/s` pointing north-west. The velocity changed although the speed did not.\n\nSubtraction also answers **"what vector must be added to get a given resultant?"**: if `A + D = R`, then `D = R − A`. Walk 6 m east and you want a total displacement of 8 m north: the second leg must be `R − A` = 8 m north + 6 m west.\n\nThe size of a difference uses the cosine rule with a minus sign: `|A − B| = √(A² + B² − 2AB cosθ)`.',
      ),
    },
    {
      kind: 'formula',
      label: b('การลบ = บวกกับเวกเตอร์ที่กลับทิศ', 'Subtracting = adding the reversed vector'),
      expr: 'A − B = A + (−B)',
      vars: [{ sym: '−B', meaning: b('ขนาดเท่า B ทิศตรงข้าม', 'same size as B, opposite direction') }],
    },

    { kind: 'heading', text: b('ฟังก์ชันตรีโกณมิติ (Trigonometric functions)', 'The trigonometric functions') },
    {
      kind: 'text',
      body: b(
        'ในสามเหลี่ยมมุมฉาก เทียบกับมุม θ: ด้านตรงข้ามมุมฉากคือ **hypotenuse** ด้านที่ติดมุม θ คือ **adjacent** ด้านตรงข้าม θ คือ **opposite** สามอัตราส่วนนี้คือเครื่องมือหลักของฟิสิกส์ทั้งเล่ม\n\nเรามักใช้ในรูปที่หาความยาวด้าน: `opposite = hypotenuse × sinθ`, `adjacent = hypotenuse × cosθ`, `opposite = adjacent × tanθ` และย้อนหามุมด้วย sin⁻¹, cos⁻¹, tan⁻¹\n\nข้อสอบไม่ให้ใช้เครื่องคิดเลข จึงต้องจำค่ามุมพิเศษในตารางด้านล่างให้ขึ้นใจ',
        'In a right triangle, relative to angle θ: the side opposite the right angle is the **hypotenuse**, the side touching θ is **adjacent**, and the side across from θ is **opposite**. These three ratios are the main tool of the whole book.\n\nWe usually use them to get a side: `opposite = hypotenuse × sinθ`, `adjacent = hypotenuse × cosθ`, `opposite = adjacent × tanθ`, and go back to the angle with sin⁻¹, cos⁻¹, tan⁻¹.\n\nThe exam allows no calculator, so learn the special angles in the table below by heart.',
      ),
    },
    {
      kind: 'formula',
      label: b('นิยามในสามเหลี่ยมมุมฉาก', 'Definitions in a right triangle'),
      expr: 'sinθ = opp/hyp   ·   cosθ = adj/hyp   ·   tanθ = opp/adj = sinθ/cosθ',
      vars: [
        { sym: 'opp', meaning: b('ด้านตรงข้ามมุม θ', 'side opposite θ') },
        { sym: 'adj', meaning: b('ด้านประชิดมุม θ', 'side adjacent to θ') },
        { sym: 'hyp', meaning: b('ด้านตรงข้ามมุมฉาก (ยาวที่สุด)', 'hypotenuse, the longest side') },
      ],
    },
    {
      kind: 'table',
      caption: b('มุมพิเศษ (37° กับ 53° มาจากสามเหลี่ยม 3-4-5 เป็นค่าประมาณที่ข้อสอบนิยม)', 'Special angles (37° and 53° come from the 3-4-5 triangle; the exam likes these approximations)'),
      head: ['`θ`', '`sinθ`', '`cosθ`', '`tanθ`'],
      rows: [
        ['0°', '0', '1', '0'],
        ['30°', '1/2', '√3/2 ≈ 0.866', '1/√3 ≈ 0.577'],
        ['37°', '≈ 0.6 (3/5)', '≈ 0.8 (4/5)', '≈ 0.75 (3/4)'],
        ['45°', '√2/2 ≈ 0.707', '√2/2 ≈ 0.707', '1'],
        ['53°', '≈ 0.8 (4/5)', '≈ 0.6 (3/5)', '≈ 1.33 (4/3)'],
        ['60°', '√3/2 ≈ 0.866', '1/2', '√3 ≈ 1.732'],
        ['90°', '1', '0', '—'],
      ],
    },

    { kind: 'heading', text: b('องค์ประกอบของเวกเตอร์ (Component of a vector)', 'The component of a vector') },
    {
      kind: 'text',
      body: b(
        '**องค์ประกอบ (component)** ของเวกเตอร์ในทิศใด คือ **ผลจริงของเวกเตอร์ในทิศนั้น** เช่น เครื่องลากจูงดึงเครื่องบินด้วยเชือกที่เอียงขึ้น ส่วนที่ลากไปข้างหน้าจริง ๆ คือองค์ประกอบแนวราบ ส่วนแนวดิ่งแค่ยกหัวเชือก\n\nใน 2 มิติ เวกเตอร์ใด ๆ แตกได้เป็นสองส่วนที่ **ตั้งฉากกัน** (ใน 3 มิติแตกได้สามส่วนที่ตั้งฉากกันทั้งหมด) เมื่อ θ วัดจากแกน +x ทวนเข็มนาฬิกา:\n\n- `R_x = R cosθ` (ด้านประชิดมุม)\n- `R_y = R sinθ` (ด้านตรงข้ามมุม)\n\n**เครื่องหมายบอกทิศ:** องค์ประกอบที่ชี้ไปทาง −x หรือ −y เป็นลบ ถ้าใช้ θ จากแกน +x ครบ 0–360° เครื่องหมายจะออกมาเองจาก cos กับ sin แต่ถ้าใช้มุมเล็กกับแกนที่ใกล้ที่สุด ต้องใส่เครื่องหมายเองตามจตุภาค\n\n**ระวัง:** ถ้าโจทย์ให้มุมกับ **แนวดิ่ง** ส่วนแนวดิ่งจะเป็น cos และแนวราบเป็น sin สลับกัน กฎจริงคือ **ด้านที่ติดมุมใช้ cos เสมอ**',
        'The **component** of a vector in some direction is **its effective value in that direction**. When a tug pulls an aircraft with a rope that slopes upwards, only the horizontal component actually tows it forwards; the vertical part just lifts the rope.\n\nIn 2-D any vector splits into two **perpendicular** parts (in 3-D into three mutually perpendicular parts). With θ measured counterclockwise from the +x axis:\n\n- `R_x = R cosθ` (the side next to the angle)\n- `R_y = R sinθ` (the side opposite the angle)\n\n**Signs give direction:** a component pointing along −x or −y is negative. If θ is measured from +x all the way round (0–360°), cos and sin produce the signs for you. If you use the small angle to the nearest axis, add the signs yourself from the quadrant.\n\n**Watch out:** if the question gives the angle from the **vertical**, the vertical part becomes the cos and the horizontal part the sin. The real rule is: **the side touching the angle always takes cos**.',
      ),
    },
    {
      kind: 'formula',
      label: b('แตกเวกเตอร์ (θ วัดจากแกน +x)', 'Resolving a vector (θ measured from +x)'),
      expr: 'R_x = R cosθ   ·   R_y = R sinθ',
      vars: [
        { sym: 'R', meaning: b('ขนาดของเวกเตอร์', 'size of the vector') },
        { sym: 'θ', meaning: b('มุมจากแกน +x ทวนเข็มนาฬิกา', 'angle counterclockwise from +x') },
        { sym: 'R_x, R_y', meaning: b('องค์ประกอบ (มีเครื่องหมาย หน่วยเดียวกับ R)', 'components, signed, same unit as R') },
      ],
    },
    {
      kind: 'table',
      caption: b('เครื่องหมายขององค์ประกอบในแต่ละจตุภาค', 'Signs of the components in each quadrant'),
      head: [b('จตุภาค (มุมจาก +x)', 'Quadrant (angle from +x)'), 'R_x', 'R_y'],
      rows: [
        [b('ที่ 1 (0°–90°)', 'I (0°–90°)'), '+', '+'],
        [b('ที่ 2 (90°–180°)', 'II (90°–180°)'), '−', '+'],
        [b('ที่ 3 (180°–270°)', 'III (180°–270°)'), '−', '−'],
        [b('ที่ 4 (270°–360°)', 'IV (270°–360°)'), '+', '−'],
      ],
    },

    { kind: 'heading', text: b('บวกเวกเตอร์ด้วยองค์ประกอบ (Component method)', 'The component method for adding vectors') },
    {
      kind: 'text',
      body: b(
        'วิธีที่แม่นและเร็วที่สุดเมื่อมีเวกเตอร์หลายตัวในหลายทิศ ทำตามลำดับนี้ทุกครั้ง\n\n- แตกเวกเตอร์ทุกตัวเป็น x และ y (ใส่เครื่องหมาย ลบเมื่อชี้ทาง −x หรือ −y)\n- รวมทุก x ได้ `R_x = ΣF_x` รวมทุก y ได้ `R_y = ΣF_y` (บวกกันแบบตัวเลขได้แล้ว เพราะอยู่บนแกนเดียวกัน)\n- ขนาด `R = √(R_x² + R_y²)` (สามมิติเพิ่ม R_z²)\n- มุม `tanφ = |R_y| / |R_x|` แล้ว **ดูเครื่องหมายของ R_x, R_y เพื่อวางมุมให้ถูกจตุภาค** เช่น R_x < 0, R_y > 0 อยู่จตุภาคที่ 2 มุมจาก +x คือ `180° − φ`\n\nเครื่องคิดเลขให้ tan⁻¹ ได้แค่ −90° ถึง 90° ถ้า R_x ติดลบต้องบวก 180° เอง นี่คือจุดที่คนผิดบ่อยที่สุด\n\nตารางช่วยได้มาก: เขียนแถวละหนึ่งเวกเตอร์ คอลัมน์ x กับ y แล้วรวมคอลัมน์',
        'This is the fastest and most accurate method when there are several vectors in different directions. Follow the same steps every time:\n\n- Resolve every vector into x and y (with signs: negative when pointing along −x or −y).\n- Add all the x parts: `R_x = ΣF_x`; add all the y parts: `R_y = ΣF_y`. (Now they add like numbers, because they lie on one axis.)\n- Size: `R = √(R_x² + R_y²)` (in 3-D add R_z²).\n- Angle: `tanφ = |R_y| / |R_x|`, then **use the signs of R_x and R_y to put the angle in the right quadrant**. R_x < 0 and R_y > 0 is quadrant II, so the angle from +x is `180° − φ`.\n\nA calculator gives tan⁻¹ only between −90° and 90°. If R_x is negative you must add 180° yourself; this is the most common mistake.\n\nA table helps: one row per vector, columns x and y, then add the columns.',
      ),
    },
    {
      kind: 'formula',
      label: b('ผลลัพธ์จากองค์ประกอบ', 'Resultant from components'),
      expr: 'R_x = ΣF_x   ·   R_y = ΣF_y   ·   R = √(R_x² + R_y² + R_z²)   ·   tanθ = R_y / R_x',
      vars: [
        { sym: 'ΣF_x', meaning: b('ผลรวมองค์ประกอบ x ทั้งหมด (มีเครื่องหมาย)', 'sum of all x components, with signs') },
        { sym: 'θ', meaning: b('มุมของผลลัพธ์จาก +x (ตรวจจตุภาคจากเครื่องหมาย)', 'angle of the resultant from +x (check the quadrant from the signs)') },
      ],
    },

    { kind: 'heading', text: b('เวกเตอร์หนึ่งหน่วย (Unit vectors)', 'Unit vectors') },
    {
      kind: 'text',
      body: b(
        '**เวกเตอร์หนึ่งหน่วย (unit vector)** มีขนาด 1 ใช้บอกทิศอย่างเดียว เขียนตัวหนามีหมวก: **î** ชี้แกน +x, **ĵ** ชี้ +y, **k̂** ชี้ +z\n\nเวกเตอร์ใด ๆ เขียนได้เป็น `R = R_x î + R_y ĵ + R_z k̂` เช่น `3î` คือ 3 หน่วยไปทาง +x และ `−5k̂` คือ 5 หน่วยไปทาง −z\n\nข้อดีคือการบวกลบกลายเป็นการบวกลบ **ตัวเลขหน้า î, ĵ, k̂ แยกกัน** เช่น `(7î − 2ĵ) + (−3î + 5ĵ) = 4î + 3ĵ` ขนาด `√(4² + 3²) = 5` ส่วน `B − A` คือกลับเครื่องหมายทุกตัวของ A แล้วบวกกับ B',
        'A **unit vector** has size 1 and only shows a direction. It is printed bold with a hat: **î** along +x, **ĵ** along +y, **k̂** along +z.\n\nAny vector can be written `R = R_x î + R_y ĵ + R_z k̂`. For example `3î` is 3 units towards +x, and `−5k̂` is 5 units towards −z.\n\nThe pay-off: adding and subtracting becomes adding and subtracting **the numbers in front of î, ĵ and k̂ separately**. `(7î − 2ĵ) + (−3î + 5ĵ) = 4î + 3ĵ`, of size `√(4² + 3²) = 5`. And `B − A` means flipping every sign in A and adding it to B.',
      ),
    },
    {
      kind: 'formula',
      label: b('เวกเตอร์ในรูปเวกเตอร์หนึ่งหน่วย', 'A vector in unit-vector form'),
      expr: 'R = R_x î + R_y ĵ + R_z k̂   ·   |R| = √(R_x² + R_y² + R_z²)',
      vars: [
        { sym: 'î, ĵ, k̂', meaning: b('เวกเตอร์ขนาด 1 ตามแกน x, y, z', 'size-1 vectors along x, y, z') },
        { sym: 'R_x, R_y, R_z', meaning: b('องค์ประกอบสเกลาร์ (มีเครื่องหมาย)', 'scalar components, signed') },
      ],
    },

    { kind: 'heading', text: b('การกระจัด และความเร็วสัมพัทธ์ (Displacement)', 'Displacement, and relative velocity') },
    {
      kind: 'text',
      body: b(
        '**การกระจัด (displacement)** คือเวกเตอร์จากตำแหน่งเริ่มต้นไปตำแหน่งสุดท้าย **ไม่ขึ้นกับเส้นทางที่ไปจริง** ส่วน **ระยะทาง (distance)** เป็นสเกลาร์ที่นับทุกเมตรที่เดินทาง วิ่งรอบสนาม 400 m ครบหนึ่งรอบ ระยะทาง 400 m แต่การกระจัดเป็นศูนย์ บินออกไป 300 km ทิศตะวันออกแล้วต่ออีก 400 km ทิศเหนือ ระยะทาง 700 km แต่การกระจัด 500 km\n\n**ความเร็วก็บวกแบบเวกเตอร์** ใช้มากในการบิน:\n\n- ความเร็วเทียบพื้น = ความเร็วเทียบอากาศ + ความเร็วลม `v_ground = v_air + v_wind`\n- เรือในแม่น้ำ: ความเร็วเทียบฝั่ง = ความเร็วเทียบน้ำ + ความเร็วกระแสน้ำ ทวนน้ำลบกัน ตามน้ำบวกกัน\n- เรือข้ามแม่น้ำ: หันหัวตั้งฉากฝั่ง ใช้เวลา `กว้าง ÷ v_{เรือ}` แต่ถูกพัดไปตามน้ำ ถ้าอยากขึ้นฝั่งตรงข้ามพอดี ต้องหันหัวทวนน้ำเป็นมุม `sinθ = v_{น้ำ} / v_{เรือ}` แล้วเวลาข้ามเป็น `กว้าง ÷ (v_{เรือ} cosθ)`\n- ลมขวางตั้งฉาก: อัตราเร็วเทียบพื้น `√(v_air² + v_wind²)` และมุมเบี่ยง (drift) `tanα = v_wind / v_air`\n- อยากให้แนวเคลื่อนที่จริง (track) ตรงทิศที่ต้องการ ต้องหันหัวเครื่องเข้าหาลมเป็นมุม `sinθ = v_wind / v_air` แล้วอัตราเร็วเทียบพื้นเหลือ `v_air cosθ`',
        '**Displacement** is the vector from the starting position to the final position, **whatever path was actually taken**. **Distance** is a scalar that counts every metre travelled. One full lap of a 400 m track is 400 m of distance but zero displacement. Flying 300 km east and then 400 km north is 700 km of distance but a 500 km displacement.\n\n**Velocities also add as vectors**, which matters a lot in flying:\n\n- velocity over the ground = velocity through the air + wind velocity: `v_ground = v_air + v_wind`\n- a boat on a river: velocity relative to the bank = velocity relative to the water + current. Upstream the speeds subtract; downstream they add.\n- crossing a river: point straight across and the crossing takes `width ÷ v_boat`, but the current carries the boat downstream. To land directly opposite, aim upstream by `sinθ = v_current / v_boat`; the crossing then takes `width ÷ (v_boat cosθ)`.\n- a crosswind at right angles: ground speed `√(v_air² + v_wind²)` and drift angle `tanα = v_wind / v_air`\n- to make the track point where you want, turn the nose into the wind by `sinθ = v_wind / v_air`; the ground speed is then `v_air cosθ`',
      ),
    },
    {
      kind: 'formula',
      label: b('ความเร็วสัมพัทธ์ (สามเหลี่ยมลม)', 'Relative velocity (the wind triangle)'),
      expr: 'v_ground = v_air + v_wind   (vector sum)',
      vars: [
        { sym: 'v_air', meaning: b('ความเร็วเทียบอากาศ ชี้ตามหัวเครื่อง (heading)', 'velocity through the air, along the heading') },
        { sym: 'v_wind', meaning: b('ความเร็วลม ชี้ไปทางที่ลมพัด "ไป"', 'wind velocity, pointing where the wind blows to') },
        { sym: 'v_ground', meaning: b('ความเร็วเทียบพื้น ชี้ตามแนวที่เคลื่อนจริง (track)', 'velocity over the ground, along the track') },
      ],
    },

    // Worked examples
    {
      kind: 'example',
      q: b(
        'เครื่องบินฝึกบินไปทางทิศตะวันออก 300 km แล้วเลี้ยวบินไปทางทิศเหนืออีก 400 km การกระจัดจากจุดเริ่มต้นมีขนาดเท่าใด',
        'A training aircraft flies 300 km due east, then turns and flies 400 km due north. What is the size of its displacement from the start?',
      ),
      choices: ['700 km', '100 km', '350 km', '500 km', NONE],
      answer: 3,
      steps: [
        b('การกระจัดคือลูกศรจากจุดเริ่มถึงจุดจบ ไม่ใช่ผลรวมระยะทาง 700 km', 'Displacement is the arrow from start to finish, not the 700 km of distance.'),
        b('สองขาตั้งฉากกัน ใช้พีทาโกรัส: `R = √(300² + 400²) = √(90,000 + 160,000) = √250,000 = 500 km`', 'The two legs are perpendicular, so use Pythagoras: `R = √(300² + 400²) = √(90,000 + 160,000) = √250,000 = 500 km`.'),
        b('ทิศ: `tanθ = 400/300` ได้ θ ≈ 53° เหนือของทิศตะวันออก ตอบ D', 'Direction: `tanθ = 400/300`, so θ ≈ 53° north of east. Answer D.'),
      ],
      calc: { got: () => Math.hypot(300, 400), want: 500 },
    },
    {
      kind: 'example',
      q: b(
        'รถลากสองคันดึงเครื่องบินด้วยแรง 3,000 N และ 4,000 N เชือกทั้งสองทำมุมกัน 60° แรงลัพธ์มีขนาดเท่าใด',
        'Two tugs pull an aircraft with forces of 3,000 N and 4,000 N. The ropes are 60° apart. What is the size of the resultant force?',
      ),
      choices: ['7.00 kN', '5.00 kN', '6.08 kN', '3.61 kN', NONE],
      answer: 2,
      steps: [
        b('มุมระหว่างสองแรง (หางชนกัน) θ = 60° ใช้กฎของโคไซน์ `R = √(A² + B² + 2AB cosθ)`', 'The angle between the forces (tail to tail) is θ = 60°. Use the law of cosines `R = √(A² + B² + 2AB cosθ)`.'),
        b('`R = √(3,000² + 4,000² + 2 × 3,000 × 4,000 × 0.5) = √(9×10⁶ + 16×10⁶ + 12×10⁶) = √(37×10⁶) ≈ 6,083 N ≈ 6.08 kN`', '`R = √(3,000² + 4,000² + 2 × 3,000 × 4,000 × 0.5) = √(9×10⁶ + 16×10⁶ + 12×10⁶) = √(37×10⁶) ≈ 6,083 N ≈ 6.08 kN`.'),
        b('ตรวจ: ต้องอยู่ระหว่าง 4,000 − 3,000 = 1 kN กับ 7 kN และมากกว่า 5 kN (กรณีตั้งฉาก) เพราะมุมแคบกว่า 90° ตอบ C (7 kN คือบวกตรง ๆ, 5 kN คือคิดว่าตั้งฉาก, 3.61 kN คือใช้เครื่องหมายลบ)', 'Check: it must lie between 1 kN and 7 kN, and above 5 kN (the perpendicular case) because the angle is less than 90°. Answer C. (7 kN just adds; 5 kN assumes 90°; 3.61 kN uses the minus sign.)'),
        b('ทิศ (กฎของไซน์): มุมระหว่างผลลัพธ์กับเชือก 3,000 N คือ `sinα = 4,000 × sin60° / 6,083 = 0.569` ได้ α ≈ 34.7° ผลลัพธ์จึงเอียงเข้าหาเชือกที่แรงกว่า (4,000 N ซึ่งอยู่ห่างออกไป 60° − 34.7° = 25.3°)', 'Direction (law of sines): the angle between the resultant and the 3,000 N rope is `sinα = 4,000 × sin60° / 6,083 = 0.569`, so α ≈ 34.7°. The resultant leans towards the stronger rope (the 4,000 N one is only 60° − 34.7° = 25.3° away).'),
      ],
      calc: { got: () => Math.sqrt(3000 ** 2 + 4000 ** 2 + 2 * 3000 * 4000 * Math.cos(rad(60))) / 1000, want: 6.08, tol: 0.005 },
    },
    {
      kind: 'example',
      q: b(
        'แรงสามแรงกระทำที่ห่วงลากจูง: 40 N ที่มุม 0°, 30 N ที่มุม 90° และ 20 N ที่มุม 210° (วัดจากแกน +x) แรงลัพธ์มีขนาดเท่าใด',
        'Three forces act on a towing ring: 40 N at 0°, 30 N at 90° and 20 N at 210° (angles from +x). What is the size of the resultant?',
      ),
      choices: ['30.2 N', '90 N', '50.0 N', '22.7 N', NONE],
      answer: 0,
      steps: [
        b('ทำตาราง: 40 N → x = 40, y = 0 · 30 N → x = 0, y = 30 · 20 N ที่ 210° → x = 20 cos210° = −17.3, y = 20 sin210° = −10.0 (จตุภาคที่ 3 ลบทั้งคู่)', 'Make a table: 40 N → x = 40, y = 0 · 30 N → x = 0, y = 30 · 20 N at 210° → x = 20 cos210° = −17.3, y = 20 sin210° = −10.0 (quadrant III, both negative).'),
        b('`R_x = 40 + 0 − 17.3 = 22.7 N` และ `R_y = 0 + 30 − 10.0 = 20.0 N`', '`R_x = 40 + 0 − 17.3 = 22.7 N` and `R_y = 0 + 30 − 10.0 = 20.0 N`.'),
        b('`R = √(22.7² + 20.0²) = √(514 + 400) = √914 ≈ 30.2 N` ทิศ `tanθ = 20.0/22.7` ได้ θ ≈ 41° จาก +x ตอบ A (90 N คือบวกขนาดตรง ๆ ซึ่งผิด, 50.0 N คือลืมแรง 20 N, 22.7 N คือแค่ R_x)', '`R = √(22.7² + 20.0²) = √(514 + 400) = √914 ≈ 30.2 N`, at `tanθ = 20.0/22.7`, θ ≈ 41° from +x. Answer A. (90 N just adds the sizes, which is wrong; 50.0 N forgets the 20 N force; 22.7 N is only R_x.)'),
      ],
      calc: {
        got: () => Math.hypot(40 + 20 * Math.cos(rad(210)), 30 + 20 * Math.sin(rad(210))),
        want: 30.2,
        tol: 0.05,
      },
    },
    {
      kind: 'example',
      q: b(
        'เครื่องบินหันหัวไปทิศเหนือ ความเร็วเทียบอากาศ 200 km/h มีลมพัดไปทางทิศตะวันออก 50 km/h ความเร็วเทียบพื้นมีขนาดเท่าใด',
        'An aircraft heads due north at an airspeed of 200 km/h. A wind blows towards the east at 50 km/h. What is its speed over the ground?',
      ),
      choices: ['250 km/h', '150 km/h', '194 km/h', '206 km/h', NONE],
      answer: 3,
      steps: [
        b('`v_ground = v_air + v_wind` สองเวกเตอร์ตั้งฉากกัน (เหนือ กับ ตะวันออก)', '`v_ground = v_air + v_wind`, and the two vectors are perpendicular (north and east).'),
        b('`|v_ground| = √(200² + 50²) = √(40,000 + 2,500) = √42,500 ≈ 206 km/h`', '`|v_ground| = √(200² + 50²) = √(40,000 + 2,500) = √42,500 ≈ 206 km/h`.'),
        b('มุมเบี่ยง (drift): `tanα = 50/200 = 0.25` ได้ α ≈ 14° ไปทางตะวันออกของทิศเหนือ ตอบ D (250 กับ 150 km/h คือบวกลบตรง ๆ ซึ่งถูกเฉพาะลมตามหรือลมสวน)', 'Drift: `tanα = 50/200 = 0.25`, so α ≈ 14° east of north. Answer D. (250 and 150 km/h simply add or subtract, which is right only for a tailwind or headwind.)'),
      ],
      calc: { got: () => Math.hypot(200, 50), want: 206, tol: 0.5 },
    },
    {
      kind: 'example',
      q: b(
        'จากข้อที่แล้ว (ความเร็วเทียบอากาศ 200 km/h ลมพัดไปทางตะวันออก 50 km/h) ต้องหันหัวเครื่องไปทางตะวันตกของทิศเหนือกี่องศา จึงจะเคลื่อนที่ตรงไปทิศเหนือเทียบพื้น',
        'Same aircraft (airspeed 200 km/h, wind towards the east at 50 km/h). How many degrees west of north must it head so that it actually tracks due north over the ground?',
      ),
      choices: ['14.0°', '14.5°', '75.5°', '4.0°', NONE],
      answer: 1,
      steps: [
        b('ต้องการให้ผลรวมชี้ทิศเหนือพอดี ดังนั้นองค์ประกอบทิศตะวันตกของ v_air ต้องหักล้างลมพอดี: `200 sinθ = 50`', 'The sum must point exactly north, so the westward part of v_air must cancel the wind: `200 sinθ = 50`.'),
        b('`sinθ = 50/200 = 0.25` ได้ `θ = sin⁻¹(0.25) ≈ 14.5°` (14.0° คือใช้ tan ซึ่งเป็นมุมเบี่ยงของข้อที่แล้ว ไม่ใช่มุมแก้ลม)', '`sinθ = 50/200 = 0.25`, so `θ = sin⁻¹(0.25) ≈ 14.5°`. (14.0° uses tan, which is the drift angle of the previous question, not the correction.)'),
        b('อัตราเร็วเทียบพื้นเหลือ `200 cos14.5° ≈ 194 km/h` ตอบ B', 'The ground speed is then `200 cos14.5° ≈ 194 km/h`. Answer B.'),
      ],
      calc: { got: () => deg(Math.asin(50 / 200)), want: 14.5, tol: 0.05 },
    },

    // Quick checks
    {
      kind: 'check',
      q: b('ข้อใดเป็นปริมาณสเกลาร์', 'Which of these is a scalar quantity?'),
      choices: [b('ความเร็ว', 'Velocity'), b('แรง', 'Force'), b('มวล', 'Mass'), b('การกระจัด', 'Displacement')],
      answer: 2,
      why: b('มวลบอกแค่ "มากน้อย" ไม่มีทิศ ส่วนความเร็ว แรง และการกระจัดต้องบอกทิศด้วยจึงเป็นเวกเตอร์', 'Mass is only "how much", with no direction. Velocity, force and displacement need a direction, so they are vectors.'),
    },
    {
      kind: 'check',
      q: b('ผลลัพธ์ของแรง 5 N กับ 12 N มีขนาดเท่าใดได้บ้าง', 'Which value is a possible size for the resultant of a 5 N force and a 12 N force?'),
      choices: ['4 N', '18 N', '20 N', '13 N'],
      answer: 3,
      why: b(
        'ผลลัพธ์ต้องอยู่ระหว่าง `12 − 5 = 7 N` ถึง `12 + 5 = 17 N` มีแค่ 13 N ที่อยู่ในช่วงนี้ (เกิดเมื่อสองแรงตั้งฉากกัน `√(5² + 12²) = 13`)',
        'The resultant must lie between `12 − 5 = 7 N` and `12 + 5 = 17 N`. Only 13 N is in range (it happens when the forces are perpendicular: `√(5² + 12²) = 13`).',
      ),
      calc: { got: () => Math.hypot(5, 12), want: 13 },
    },
    {
      kind: 'check',
      q: b('นักวิ่งวิ่งครบหนึ่งรอบสนามยาว 400 m กลับมาที่จุดเริ่ม ระยะทางและการกระจัดเป็นเท่าใด', 'A runner completes one lap of a 400 m track and ends at the start. What are the distance and the displacement?'),
      choices: [
        b('ระยะทาง 400 m การกระจัด 400 m', 'Distance 400 m, displacement 400 m'),
        b('ระยะทาง 400 m การกระจัด 0', 'Distance 400 m, displacement 0'),
        b('ระยะทาง 0 การกระจัด 400 m', 'Distance 0, displacement 400 m'),
        b('ระยะทาง 0 การกระจัด 0', 'Distance 0, displacement 0'),
      ],
      answer: 1,
      why: b('ระยะทางนับทุกเมตรที่วิ่ง ส่วนการกระจัดคือจากจุดเริ่มถึงจุดจบ ซึ่งเป็นจุดเดียวกัน จึงเป็นศูนย์', 'Distance counts every metre run; displacement goes from start to finish, which is the same point, so it is zero.'),
    },
    {
      kind: 'check',
      q: b('เครื่องบินเลี้ยวจาก 100 m/s ทิศตะวันออก เป็น 100 m/s ทิศเหนือ การเปลี่ยนความเร็ว Δv เป็นเท่าใด', 'An aircraft turns from 100 m/s east to 100 m/s north. What is its change of velocity Δv?'),
      choices: [b('0 เพราะอัตราเร็วเท่าเดิม', '0, because the speed is the same'), b('141 m/s ไปทางตะวันออกเฉียงเหนือ', '141 m/s towards the north-east'), b('141 m/s ไปทางตะวันตกเฉียงเหนือ', '141 m/s towards the north-west'), b('200 m/s ไปทางเหนือ', '200 m/s towards the north')],
      answer: 2,
      why: b(
        '`Δv = v₂ − v₁ = v₂ + (−v₁)` = 100 ทิศเหนือ + 100 ทิศตะวันตก ขนาด `√(100² + 100²) ≈ 141 m/s` ชี้ตะวันตกเฉียงเหนือ (ตะวันออกเฉียงเหนือคือ v₁ + v₂ ซึ่งเป็นการบวก ไม่ใช่การลบ)',
        '`Δv = v₂ − v₁ = v₂ + (−v₁)` = 100 north + 100 west, of size `√(100² + 100²) ≈ 141 m/s`, pointing north-west. (North-east is v₁ + v₂, a sum, not a difference.)',
      ),
      calc: { got: () => Math.hypot(100, 100), want: 141, tol: 0.5 },
    },
    {
      kind: 'check',
      q: b('เวกเตอร์มีองค์ประกอบ R_x = −6 และ R_y = 8 ทำมุมกับแกน +x (ทวนเข็มนาฬิกา) เท่าใด', 'A vector has components R_x = −6 and R_y = 8. What angle does it make with the +x axis (counterclockwise)?'),
      choices: ['126.9°', '53.1°', '233.1°', '306.9°'],
      answer: 0,
      why: b(
        '`tanφ = 8/6` ได้ φ ≈ 53.1° แต่ R_x ลบ R_y บวก อยู่จตุภาคที่ 2 มุมจาก +x คือ `180° − 53.1° = 126.9°` (53.1° คือลืมดูจตุภาค)',
        '`tanφ = 8/6` gives φ ≈ 53.1°, but R_x is negative and R_y positive: quadrant II. The angle from +x is `180° − 53.1° = 126.9°`. (53.1° forgets the quadrant.)',
      ),
      calc: { got: () => deg(Math.atan2(8, -6)), want: 126.9, tol: 0.05 },
    },
    {
      kind: 'check',
      q: b('ถ้า A = (7î − 2ĵ) m และ B = (−3î + 5ĵ) m ขนาดของ A + B เท่าใด', 'If A = (7î − 2ĵ) m and B = (−3î + 5ĵ) m, what is the size of A + B?'),
      choices: ['5 m', '7 m', '13 m', '17 m'],
      answer: 0,
      why: b('บวกแยกตัวเลขหน้า î กับ ĵ: `A + B = (7 − 3)î + (−2 + 5)ĵ = 4î + 3ĵ` ขนาด `√(4² + 3²) = 5 m`', 'Add the î and ĵ numbers separately: `A + B = (7 − 3)î + (−2 + 5)ĵ = 4î + 3ĵ`, of size `√(4² + 3²) = 5 m`.'),
      calc: { got: () => Math.hypot(7 - 3, -2 + 5), want: 5 },
    },
    {
      kind: 'check',
      q: b(
        'รถลากดึงเครื่องบินด้วยเชือกที่ตึง 5,000 N เชือกเอียงขึ้น 37° จากแนวราบ แรงส่วนที่ลากเครื่องบินไปข้างหน้าตามพื้นจริง ๆ มีขนาดเท่าใด (cos37° ≈ 0.8, sin37° ≈ 0.6)',
        'A tug pulls an aircraft with a rope under 5,000 N of tension, sloping up at 37° to the horizontal. How large is the part of the pull that actually tows the aircraft along the ground? (cos37° ≈ 0.8, sin37° ≈ 0.6)',
      ),
      choices: ['3,000 N', '4,000 N', '5,000 N', '6,667 N'],
      answer: 1,
      why: b(
        'ส่วนที่ลากไปข้างหน้าคือองค์ประกอบแนวราบ (ด้านที่ติดมุม ใช้ cos): `5,000 × cos37° ≈ 5,000 × 0.8 = 4,000 N` ส่วนแนวดิ่ง `5,000 × 0.6 = 3,000 N` แค่ช่วยยกหัวเครื่อง ไม่ได้ลากไปข้างหน้า (3,000 N คือสลับ sin กับ cos)',
        'The towing part is the horizontal component (the side touching the angle takes cos): `5,000 × cos37° ≈ 5,000 × 0.8 = 4,000 N`. The vertical part, `5,000 × 0.6 = 3,000 N`, only lifts; it does not tow. (3,000 N swaps sin and cos.)',
      ),
      calc: { got: () => 5000 * 0.8, want: 4000 },
    },
    {
      kind: 'check',
      q: b(
        'แรงสองแรงกระทำต่ออนุภาค: F₁ = (5î + ĵ + 8k̂) N และ F₂ = (−2î + 3ĵ + 4k̂) N แรงลัพธ์มีขนาดเท่าใด',
        'Two forces act on a particle: F₁ = (5î + ĵ + 8k̂) N and F₂ = (−2î + 3ĵ + 4k̂) N. What is the size of the resultant?',
      ),
      choices: ['19 N', '5 N', '14.9 N', '13 N'],
      answer: 3,
      why: b(
        'บวกแยกทีละแกน: `R = (5 − 2)î + (1 + 3)ĵ + (8 + 4)k̂ = 3î + 4ĵ + 12k̂` แล้วใช้พีทาโกรัสสามมิติ `R = √(3² + 4² + 12²) = √169 = 13 N` (19 N คือบวกตัวเลขทั้งสามตรง ๆ, 5 N คือลืม k̂, 14.9 N คือบวกขนาด |F₁| + |F₂| ซึ่งผิด)',
        'Add axis by axis: `R = (5 − 2)î + (1 + 3)ĵ + (8 + 4)k̂ = 3î + 4ĵ + 12k̂`, then 3-D Pythagoras: `R = √(3² + 4² + 12²) = √169 = 13 N`. (19 N just adds the three numbers; 5 N forgets k̂; 14.9 N adds the sizes |F₁| + |F₂|, which is wrong.)',
      ),
      calc: { got: () => Math.hypot(5 - 2, 1 + 3, 8 + 4), want: 13 },
    },

    {
      kind: 'tip',
      pose: 'think',
      body: b(
        '**กับดักที่เจอบ่อยในบทเวกเตอร์**\n\n- บวกขนาดของเวกเตอร์ที่ไม่ได้ชี้ทางเดียวกันตรง ๆ (3 N + 4 N ไม่จำเป็นต้องได้ 7 N)\n- ลืมเครื่องหมายลบขององค์ประกอบที่ชี้ไปทาง −x หรือ −y\n- tan⁻¹ ให้มุมผิดจตุภาค: ดูเครื่องหมาย R_x, R_y ทุกครั้ง\n- มุมวัดจากแนวดิ่ง แต่ยังใช้ cos กับแนวราบ: ด้านที่ติดมุมใช้ cos เสมอ\n- สับสนระยะทาง (สเกลาร์) กับการกระจัด (เวกเตอร์)\n- โจทย์ลม: ลมบอกว่า "พัดจาก" หรือ "พัดไป" ภาษาการบินบอกทิศที่ลม **มาจาก** (wind from 270° คือพัดไปทางตะวันออก)\n- มุมแก้ลมใช้ sin (`sinθ = v_wind/v_air`) แต่มุมเบี่ยงเมื่อไม่แก้ใช้ tan',
        '**Common traps in the vectors chapter**\n\n- Adding the sizes of vectors that do not point the same way (3 N + 4 N need not be 7 N).\n- Dropping the minus sign of a component along −x or −y.\n- tan⁻¹ landing in the wrong quadrant: check the signs of R_x and R_y every time.\n- The angle is given from the vertical, but cos is still used for the horizontal: the side touching the angle always takes cos.\n- Mixing up distance (scalar) and displacement (vector).\n- Wind questions: does the wind blow "from" or "to"? Aviation states where the wind comes **from** (wind from 270° blows towards the east).\n- The wind correction angle uses sin (`sinθ = v_wind/v_air`); the drift angle without correction uses tan.',
      ),
    },
    { kind: 'see', to: L('kinematics'), label: b('ต่อด้วย: การเคลื่อนที่ด้วยความเร่งคงที่และโพรเจกไทล์', 'Next: uniformly accelerated motion and projectiles') },
    { kind: 'see', to: L('equilibrium'), label: b('ใช้จริง: สมดุลของแรงที่ปมเชือก (บทที่ 4)', 'Put to work: equilibrium of forces at a knot (chapter 4)') },
  ],
  quiz: [
    {
      id: 'v1',
      q: b('ข้อใดเป็นปริมาณเวกเตอร์ทั้งคู่', 'Which pair are both vector quantities?'),
      choices: [b('มวล และ เวลา', 'Mass and time'), b('อัตราเร็ว และ ระยะทาง', 'Speed and distance'), b('ความเร็ว และ แรง', 'Velocity and force'), b('อุณหภูมิ และ พลังงาน', 'Temperature and energy')],
      answer: 2,
      explain: b('ความเร็วและแรงต้องบอกทิศ ส่วนอัตราเร็ว (speed) กับระยะทางเป็นขนาดของความเร็วและการกระจัด จึงเป็นสเกลาร์', 'Velocity and force need a direction. Speed and distance are just the sizes of velocity and displacement, so they are scalars.'),
      lesson: L('vectors'),
    },
    {
      id: 'v2',
      q: b('แรง 9 N ทิศตะวันออก และ 12 N ทิศเหนือ กระทำที่จุดเดียวกัน แรงลัพธ์มีขนาดเท่าใด', 'Forces of 9 N east and 12 N north act at one point. What is the size of the resultant?'),
      choices: ['21 N', '3 N', '10.5 N', '15 N', NONE],
      answer: 3,
      explain: b('ตั้งฉากกัน: `R = √(9² + 12²) = √(81 + 144) = √225 = 15 N` (สามเหลี่ยม 3-4-5 คูณ 3)', 'Perpendicular: `R = √(9² + 12²) = √(81 + 144) = √225 = 15 N` (a 3-4-5 triangle times 3).'),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(9, 12), want: 15 },
    },
    {
      id: 'v3',
      q: b('ผลลัพธ์ที่มากที่สุดที่เป็นไปได้ของแรง 10 N กับ 4 N คือเท่าใด', 'What is the largest possible resultant of a 10 N force and a 4 N force?'),
      choices: ['6 N', '10 N', '14 N', '40 N'],
      answer: 2,
      explain: b('มากที่สุดเมื่อชี้ทางเดียวกัน (θ = 0°): `R = 10 + 4 = 14 N` น้อยที่สุดเมื่อสวนกัน `10 − 4 = 6 N`', 'Largest when they point the same way (θ = 0°): `R = 10 + 4 = 14 N`. Smallest when opposite: `10 − 4 = 6 N`.'),
      lesson: L('vectors'),
      calc: { got: () => Math.sqrt(10 ** 2 + 4 ** 2 + 2 * 10 * 4 * Math.cos(0)), want: 14 },
    },
    {
      id: 'v4',
      q: b('การกระจัด 50 m ที่มุม 240° จากแกน +x มีองค์ประกอบ x เท่าใด', 'A 50 m displacement points at 240° from the +x axis. What is its x component?'),
      choices: ['25 m', '−25 m', '−43.3 m', '43.3 m', NONE],
      answer: 1,
      explain: b(
        '`R_x = 50 cos240° = 50 × (−0.5) = −25 m` (240° อยู่จตุภาคที่ 3 จึงลบ) ส่วน −43.3 m คือองค์ประกอบ y: `50 sin240° = −43.3 m`',
        '`R_x = 50 cos240° = 50 × (−0.5) = −25 m` (240° is in quadrant III, so negative). −43.3 m is the y component: `50 sin240° = −43.3 m`.',
      ),
      lesson: L('vectors'),
      calc: { got: () => 50 * Math.cos(rad(240)), want: -25 },
    },
    {
      id: 'v5',
      q: b('แรง 80 N มีองค์ประกอบ y เท่ากับ 40 N แรงนี้ทำมุมกับแกน x เท่าใด', 'An 80 N force has a y component of 40 N. What angle does it make with the x axis?'),
      choices: ['30°', '60°', '26.6°', '45°'],
      answer: 0,
      explain: b('`F_y = F sinθ` ได้ `sinθ = 40/80 = 0.5` ดังนั้น θ = 30° (และ `F_x = 80 cos30° ≈ 69.3 N`)', '`F_y = F sinθ`, so `sinθ = 40/80 = 0.5` and θ = 30° (and `F_x = 80 cos30° ≈ 69.3 N`).'),
      lesson: L('vectors'),
      calc: { got: () => deg(Math.asin(40 / 80)), want: 30 },
    },
    {
      id: 'v6',
      q: b('ถ้า A = 2î + 3ĵ และ B = 4î − 7ĵ ขนาดของ A + B เท่าใด', 'If A = 2î + 3ĵ and B = 4î − 7ĵ, what is the size of A + B?'),
      choices: ['11.7', '10.2', '6.0', '7.21', NONE],
      answer: 3,
      explain: b('`A + B = 6î − 4ĵ` ขนาด `√(6² + 4²) = √52 ≈ 7.21` (11.7 คือ |A| + |B| ซึ่งผิด, 10.2 คือขนาดของ A − B, 6.0 คือดูแค่ส่วน î)', '`A + B = 6î − 4ĵ`, size `√(6² + 4²) = √52 ≈ 7.21`. (11.7 is |A| + |B|, which is wrong; 10.2 is the size of A − B; 6.0 looks only at the î part.)'),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(2 + 4, 3 - 7), want: 7.21, tol: 0.005 },
    },
    {
      id: 'v7',
      q: b('A = 5 m ทิศตะวันออก และ B = 5 m ทิศเหนือ เวกเตอร์ A − B คือข้อใด', 'A = 5 m east and B = 5 m north. What is A − B?'),
      choices: [b('7.07 m ทิศตะวันออกเฉียงเหนือ', '7.07 m north-east'), b('7.07 m ทิศตะวันออกเฉียงใต้', '7.07 m south-east'), b('0', '0'), b('10 m ทิศตะวันออก', '10 m east')],
      answer: 1,
      explain: b('`A − B = A + (−B)` = 5 m ตะวันออก + 5 m ใต้ ขนาด `5√2 ≈ 7.07 m` ชี้ตะวันออกเฉียงใต้ (ตะวันออกเฉียงเหนือคือ A + B)', '`A − B = A + (−B)` = 5 m east + 5 m south, size `5√2 ≈ 7.07 m`, pointing south-east. (North-east is A + B.)'),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(5, -5), want: 7.07, tol: 0.005 },
    },
    {
      id: 'v8',
      q: b(
        'เครื่องบินหันหัวไปทิศตะวันออก ความเร็วเทียบอากาศ 240 km/h ลมพัดไปทางทิศใต้ 70 km/h ความเร็วเทียบพื้นมีขนาดเท่าใด',
        'An aircraft heads east at an airspeed of 240 km/h. The wind blows towards the south at 70 km/h. What is its ground speed?',
      ),
      choices: ['250 km/h', '310 km/h', '170 km/h', '240 km/h', NONE],
      answer: 0,
      explain: b('ลมตั้งฉากกับหัวเครื่อง: `√(240² + 70²) = √(57,600 + 4,900) = √62,500 = 250 km/h` เบนไปทางใต้ของทิศตะวันออกราว 16°', 'The wind is at right angles to the heading: `√(240² + 70²) = √(57,600 + 4,900) = √62,500 = 250 km/h`, drifting about 16° south of east.'),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(240, 70), want: 250 },
    },
    {
      id: 'v9',
      q: b(
        'เรือแล่นได้ 5.0 m/s เทียบกับน้ำ หันหัวตั้งฉากกับฝั่งข้ามแม่น้ำกว้าง 100 m ที่มีกระแสน้ำ 3.0 m/s ใช้เวลาข้ามเท่าใด',
        'A boat moves at 5.0 m/s relative to the water and points straight across a 100 m wide river flowing at 3.0 m/s. How long does it take to cross?',
      ),
      choices: ['20 s', '25 s', '12.5 s', '33.3 s'],
      answer: 0,
      explain: b(
        'การเคลื่อนที่ข้ามฝั่งกับตามน้ำแยกกัน กระแสน้ำ (ขนานฝั่ง) ไม่ช่วยหรือขวางการข้าม: `t = 100 / 5.0 = 20 s` (ระหว่างนั้นถูกพัดไปตามน้ำ `3.0 × 20 = 60 m`) ส่วน 25 s คือกรณีหันหัวทวนน้ำให้ไปตรงฝั่งพอดี ซึ่งองค์ประกอบข้ามเหลือ 4.0 m/s',
        'Crossing and drifting are independent; the current (parallel to the banks) neither helps nor hinders crossing: `t = 100 / 5.0 = 20 s` (meanwhile it drifts `3.0 × 20 = 60 m` downstream). 25 s is the case of aiming upstream to land straight across, where the crossing component drops to 4.0 m/s.',
      ),
      lesson: L('vectors'),
      calc: { got: () => 100 / 5.0, want: 20 },
    },
    {
      id: 'v10',
      q: b('แรง 30 N ทิศตะวันออก และ 40 N ทิศเหนือ กระทำที่ห่วง แรงที่ทำให้สมดุล (equilibrant) คือข้อใด', 'Forces of 30 N east and 40 N north act on a ring. What is the equilibrant?'),
      choices: [
        b('50 N ทำมุม 53° เหนือของทิศตะวันออก', '50 N at 53° north of east'),
        b('50 N ทำมุม 53° ใต้ของทิศตะวันตก', '50 N at 53° south of west'),
        b('70 N ทิศตะวันตกเฉียงใต้', '70 N towards the south-west'),
        b('10 N ทิศตะวันตกเฉียงใต้', '10 N towards the south-west'),
      ],
      answer: 1,
      explain: b(
        'ผลลัพธ์คือ `√(30² + 40²) = 50 N` ที่ `tan⁻¹(40/30) ≈ 53°` เหนือของทิศตะวันออก แรงที่ทำให้สมดุลมีขนาดเท่ากันแต่ทิศตรงข้าม: 50 N ที่ 53° ใต้ของทิศตะวันตก (ข้อ A คือผลลัพธ์เอง)',
        'The resultant is `√(30² + 40²) = 50 N` at `tan⁻¹(40/30) ≈ 53°` north of east. The equilibrant has the same size but the opposite direction: 50 N at 53° south of west. (A is the resultant itself.)',
      ),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(30, 40), want: 50 },
    },
    {
      id: 'v11',
      q: b(
        'คนเดินไปทางทิศตะวันออก 6.0 m ต้องเดินขาที่สองอย่างไร การกระจัดรวมจึงเป็น 8.0 m ไปทางทิศเหนือพอดี',
        'A person walks 6.0 m east. What second displacement makes the total displacement exactly 8.0 m north?',
      ),
      choices: [
        b('8.0 m ทิศเหนือ', '8.0 m north'),
        b('10 m ทำมุม 53° เหนือของทิศตะวันออก', '10 m at 53° north of east'),
        b('10 m ทำมุม 53° เหนือของทิศตะวันตก', '10 m at 53° north of west'),
        b('2.0 m ทิศเหนือ', '2.0 m north'),
      ],
      answer: 2,
      explain: b(
        'ขาที่สอง `D = R − A` = 8.0 m เหนือ + 6.0 m ตะวันตก (กลับทิศ A) ขนาด `√(8.0² + 6.0²) = 10 m` ทิศ `tan⁻¹(8.0/6.0) ≈ 53°` เหนือของทิศตะวันตก (คำตอบ "10 m ที่ 53° เหนือของทิศตะวันออก" คือเวกเตอร์ A + R ซึ่งบวกแทนที่จะลบ)',
        'The second leg is `D = R − A` = 8.0 m north + 6.0 m west (A reversed): size `√(8.0² + 6.0²) = 10 m`, at `tan⁻¹(8.0/6.0) ≈ 53°` north of west. (The choice "10 m at 53° north of east" is the vector A + R, which adds instead of subtracting.)',
      ),
      lesson: L('vectors'),
      calc: { got: () => Math.hypot(8 - 0, 0 - 6), want: 10 },
    },
    {
      id: 'v12',
      q: b(
        'เรือแล่นได้ 6.0 m/s ในน้ำนิ่ง แล่นทวนกระแสน้ำ 2.0 m/s ไปไกล 1.2 km แล้วแล่นตามน้ำกลับมาที่เดิม ใช้เวลาไปกลับทั้งหมดเท่าใด',
        'A boat does 6.0 m/s in still water. It goes 1.2 km upstream against a 2.0 m/s current, then comes back downstream to the start. How long does the round trip take?',
      ),
      choices: ['400 s', '300 s', '225 s', '450 s', NONE],
      answer: 3,
      explain: b(
        'ทวนน้ำ อัตราเร็วเทียบฝั่ง `6.0 − 2.0 = 4.0 m/s` ใช้เวลา `1,200/4.0 = 300 s` · ตามน้ำ `6.0 + 2.0 = 8.0 m/s` ใช้เวลา `1,200/8.0 = 150 s` · รวม 450 s (400 s คือคิดว่ากระแสน้ำหักล้างกันเองไปกลับ ซึ่งผิด เพราะช่วงทวนน้ำใช้เวลานานกว่า)',
        'Upstream the speed over the bank is `6.0 − 2.0 = 4.0 m/s`, taking `1,200/4.0 = 300 s`. Downstream it is `6.0 + 2.0 = 8.0 m/s`, taking `1,200/8.0 = 150 s`. Total 450 s. (400 s assumes the current cancels out over the round trip, which is wrong: the upstream leg lasts longer.)',
      ),
      lesson: L('vectors'),
      calc: { got: () => 1200 / (6 - 2) + 1200 / (6 + 2), want: 450 },
    },
  ],
};

// ─── Ch. 2 · Uniformly Accelerated Motion ───────────────────────────────────

const kinematics: Lesson = {
  id: 'kinematics',
  title: b('การเคลื่อนที่ด้วยความเร่งคงที่ การตกอิสระ และโพรเจกไทล์', 'Uniformly accelerated motion, free fall and projectiles'),
  summary: b(
    'อัตราเร็วกับความเร็ว ความเร่ง สมการ 5 ตัวของการเคลื่อนที่ด้วยความเร่งคงที่ การเลือกทิศบวก ความเร็วขณะหนึ่ง การอ่านกราฟ x–t และ v–t การตกอิสระ และการแตกความเร็วเพื่อแก้โจทย์โพรเจกไทล์',
    'Speed and velocity, acceleration, the five constant-acceleration equations, choosing a positive direction, instantaneous velocity, reading x–t and v–t graphs, free fall, and splitting velocity into components to solve projectile problems.',
  ),
  minutes: 30,
  weight: b('ข้อสอบ 2025: ราว 5 ข้อ', '2025 paper: about 5 questions'),
  group: PHY.mechanics,
  ref: SCHAUM(2),
  covers: [
    'S2:speed',
    'S2:velocity',
    'S2:acceleration',
    'S2:uniformly-accelerated-motion-along-a-straight-line',
    'S2:direction-is-important',
    'S2:instantaneous-velocity',
    'S2:graphical-interpretations',
    'S2:acceleration-due-to-gravity',
    'S2:velocity-components',
    'S2:projectile-problems',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Speed (average speed)', th: 'อัตราเร็ว (อัตราเร็วเฉลี่ย)', note: b('สเกลาร์ ระยะทาง ÷ เวลา', 'scalar, distance ÷ time') },
        { en: 'Velocity (average velocity)', th: 'ความเร็ว (ความเร็วเฉลี่ย)', note: b('เวกเตอร์ การกระจัด ÷ เวลา', 'vector, displacement ÷ time') },
        { en: 'Acceleration / deceleration', th: 'ความเร่ง / ความหน่วง' },
        { en: 'Uniformly accelerated motion', th: 'การเคลื่อนที่ด้วยความเร่งคงที่' },
        { en: 'Instantaneous velocity', th: 'ความเร็วขณะหนึ่ง' },
        { en: 'At rest / from rest', th: 'หยุดนิ่ง / เริ่มจากหยุดนิ่ง (u = 0)' },
        { en: 'Free fall', th: 'การตกอิสระ', note: b('มีแต่แรงโน้มถ่วง a = g ลง', 'only gravity acts, a = g downwards') },
        { en: 'Acceleration due to gravity (g)', th: 'ความเร่งโน้มถ่วง', note: b('9.81 m/s² บนโลก (บทเรียนนี้ใช้ 9.8)', '9.81 m/s² on Earth (this course uses 9.8)') },
        { en: 'Projectile', th: 'โพรเจกไทล์ (วัตถุที่ถูกยิงหรือโยนแล้วเคลื่อนที่ใต้แรงโน้มถ่วง)' },
        { en: 'Range / time of flight / maximum height', th: 'ระยะตก / เวลาลอย / ความสูงสูงสุด' },
        { en: 'Reaction time', th: 'เวลาตอบสนอง', note: b('ช่วงที่ยังวิ่งด้วยความเร็วเดิมก่อนเบรก', 'still moving at full speed before braking starts') },
      ],
    },

    { kind: 'heading', text: b('อัตราเร็ว (Speed)', 'Speed') },
    {
      kind: 'text',
      body: b(
        '**อัตราเร็ว (speed)** เป็นสเกลาร์ ไม่สนทิศ **อัตราเร็วเฉลี่ย** คือระยะทางทั้งหมดตามเส้นทางที่ไปจริง (ตัวเลขที่มาตรวัดระยะของรถนับได้) หารด้วยเวลาทั้งหมด\n\nกับดักใหญ่: **อัตราเร็วเฉลี่ยไม่ใช่ค่าเฉลี่ยของอัตราเร็ว** ถ้าการเดินทางมีหลายช่วง ต้องหาเวลาของแต่ละช่วง `t = s/v` แล้วรวม: `t_total = s₁/v₁ + s₂/v₂ + …` จากนั้น `v_av = s_total / t_total` (เฉลี่ยตัวเลขตรง ๆ ได้เฉพาะเมื่อแต่ละช่วงใช้เวลาเท่ากัน)\n\nหน่วย: m/s หรือ km/h แปลงด้วย `1 m/s = 3.6 km/h` (เพราะ 1 km = 1,000 m และ 1 h = 3,600 s) และถ้าโจทย์ให้เวลาเป็นชั่วโมง ต้องคูณ 3,600 ก่อนใช้กับ m/s',
        '**Speed** is a scalar and ignores direction. **Average speed** is the total distance along the actual path (what a car\'s odometer counts) divided by the total time.\n\nThe big trap: **average speed is not the average of the speeds**. For a trip in several legs, find each leg\'s time `t = s/v` and add them: `t_total = s₁/v₁ + s₂/v₂ + …`, then `v_av = s_total / t_total`. (Averaging the numbers works only when every leg takes the same time.)\n\nUnits: m/s or km/h, with `1 m/s = 3.6 km/h` (because 1 km = 1,000 m and 1 h = 3,600 s). If time is given in hours, multiply by 3,600 before using m/s.',
      ),
    },
    {
      kind: 'formula',
      label: b('อัตราเร็วเฉลี่ย', 'Average speed'),
      expr: 'v_av = l / t = (total distance) / (total time)',
      vars: [
        { sym: 'l', meaning: b('ระยะทางทั้งหมดตามเส้นทาง (m)', 'total path length (m)') },
        { sym: 't', meaning: b('เวลาทั้งหมด (s)', 'total time (s)') },
      ],
    },

    { kind: 'heading', text: b('ความเร็ว (Velocity)', 'Velocity') },
    {
      kind: 'text',
      body: b(
        '**ความเร็ว (velocity)** เป็นเวกเตอร์ **ความเร็วเฉลี่ย** คือ **การกระจัด** หารด้วยเวลา มีทิศเดียวกับการกระจัด หน่วยเดียวกับอัตราเร็ว\n\nสองคำนี้ให้ตัวเลขต่างกันได้มาก: นักวิ่งวิ่งรอบสนาม 200 m ครบหนึ่งรอบใน 25 s อัตราเร็วเฉลี่ย `200/25 = 8 m/s` แต่ความเร็วเฉลี่ยเป็น **ศูนย์** เพราะกลับมาที่เดิม ข้อสอบชอบถามคู่นี้',
        '**Velocity** is a vector. **Average velocity** is the **displacement** divided by the time; it points the same way as the displacement and has the same units as speed.\n\nThe two can be very different: a runner does one 200 m lap in 25 s. The average speed is `200/25 = 8 m/s`, but the average velocity is **zero**, because the runner ends where she started. The exam likes this pair.',
      ),
    },
    {
      kind: 'formula',
      label: b('ความเร็วเฉลี่ย', 'Average velocity'),
      expr: 'v_av = s / t   (s = displacement vector)',
      vars: [{ sym: 's', meaning: b('การกระจัด จากจุดเริ่มถึงจุดจบ (m)', 'displacement, start to finish (m)') }],
    },

    { kind: 'heading', text: b('ความเร่ง (Acceleration)', 'Acceleration') },
    {
      kind: 'text',
      body: b(
        '**ความเร่ง (acceleration)** คืออัตราการเปลี่ยนความเร็วต่อเวลา เป็นเวกเตอร์ชี้ทิศเดียวกับ **การเปลี่ยนความเร็ว** `v_f − v_i` หน่วย (m/s)/s = m/s² แปลว่า "ความเร็วเปลี่ยนกี่ m/s ในทุก 1 วินาที" เช่น a = 3 m/s² คือเร็วขึ้น 3 m/s ทุกวินาที\n\nความเร่งเกิดได้สามแบบ: เร็วขึ้น ช้าลง หรือ **เปลี่ยนทิศ** (เลี้ยวด้วยอัตราเร็วคงที่ก็มีความเร่ง)\n\n**ความหน่วง (deceleration)** คือความเร่งที่ชี้สวนทางกับความเร็ว ทำให้ช้าลง ระวัง: a ติดลบไม่ได้แปลว่าช้าลงเสมอ ถ้าวัตถุกำลังเคลื่อนไปทาง −x ด้วย a ติดลบ มันจะ **เร็วขึ้น** ในทิศ −x ดูเครื่องหมายของ v กับ a เทียบกัน: เหมือนกัน = เร็วขึ้น ต่างกัน = ช้าลง',
        '**Acceleration** is the rate of change of velocity with time. It is a vector pointing along the **change of velocity** `v_f − v_i`. Its unit, (m/s)/s = m/s², means "how many m/s the velocity changes every second": a = 3 m/s² gets 3 m/s faster each second.\n\nAcceleration happens in three ways: speeding up, slowing down, or **changing direction** (turning at constant speed is still accelerating).\n\n**Deceleration** is an acceleration pointing against the velocity, so the object slows. Careful: a negative a does not always mean slowing down. An object moving towards −x with negative a **speeds up** towards −x. Compare the signs of v and a: same sign = speeding up, opposite signs = slowing down.',
      ),
    },
    {
      kind: 'formula',
      label: b('ความเร่งเฉลี่ย', 'Average acceleration'),
      expr: 'a_av = (v_f − v_i) / t',
      vars: [
        { sym: 'v_i, v_f', meaning: b('ความเร็วต้นและปลาย (m/s)', 'initial and final velocity (m/s)') },
        { sym: 't', meaning: b('ช่วงเวลาที่เปลี่ยน (s)', 'time taken for the change (s)') },
        { sym: 'a_av', meaning: b('ความเร่งเฉลี่ย (m/s²)', 'average acceleration (m/s²)') },
      ],
    },

    { kind: 'heading', text: b('การเคลื่อนที่แนวตรงด้วยความเร่งคงที่ (Uniformly accelerated motion along a straight line)', 'Uniformly accelerated motion along a straight line') },
    {
      kind: 'text',
      body: b(
        'ถ้าความเร่งคงที่และอยู่บนเส้นเดียวกับการเคลื่อนที่ เราแทนทิศด้วยเครื่องหมาย + กับ − ได้ แล้วทุกอย่างอธิบายได้ด้วยสมการชุดเดียว หนังสือเขียน v_i, v_f ส่วนในไทยนิยม u (ความเร็วต้น) กับ v (ความเร็วปลาย) ความหมายเดียวกัน และ s อาจเขียนเป็น x หรือ y\n\n**เลือกสมการจากตัวแปรที่โจทย์ไม่ได้ให้และไม่ได้ถาม** (แต่ละสมการขาดไปหนึ่งตัว):\n\n- ไม่มี s → `v = u + at`\n- ไม่มี v → `s = ut + ½at²`\n- ไม่มี t → `v² = u² + 2as`\n- ไม่มี a → `s = (u + v)t / 2`\n\n`v_av = (u + v)/2` ใช้ได้ **เฉพาะเมื่อความเร่งคงที่** เท่านั้น\n\nโจทย์ที่เจอบ่อย:\n\n- **ระยะในวินาทีที่ n** คือ `s(n) − s(n − 1)` ไม่ใช่ s(n) ใช้ได้ทั้งตอนเร่งและตอนหน่วง (รถ 24 m/s หน่วง 4 m/s²: `s = 24t − 2t²` วินาทีที่ 3 ได้ `s(3) − s(2) = 54 − 40 = 14 m`)\n- **โจทย์สองช่วง:** ช่วงแรกให้ข้อมูลพอหา a ก่อน แล้วเอา a เดิมไปใช้ช่วงหลัง (ความเร่งคงที่ตลอด)\n- **ความเร็วลดลงในระยะหนึ่ง แล้วถามว่าจะไปต่ออีกเท่าไรจนหยุด:** ใช้ `v² = u² + 2as` สองครั้ง เพราะ v² ลดลงเป็นเส้นตรงตามระยะทาง\n- **ระยะเบรก:** `s = u²/(2|a|)` ความเร็วเป็น 2 เท่า ระยะเบรกเป็น 4 เท่า',
        'When the acceleration is constant and lies along the line of motion, plus and minus signs can stand for direction, and one set of equations describes everything. The book writes v_i and v_f; many texts use u (initial) and v (final) for the same thing, and s may appear as x or y.\n\n**Choose the equation by the variable that is neither given nor asked** (each equation leaves one out):\n\n- no s → `v = u + at`\n- no v → `s = ut + ½at²`\n- no t → `v² = u² + 2as`\n- no a → `s = (u + v)t / 2`\n\n`v_av = (u + v)/2` holds **only for constant acceleration**.\n\nCommon problem types:\n\n- **Distance during the n-th second** is `s(n) − s(n − 1)`, not s(n). It works for slowing down too (24 m/s braking at 4 m/s²: `s = 24t − 2t²`, so the third second covers `s(3) − s(2) = 54 − 40 = 14 m`).\n- **Two-stage problems:** the first stage gives enough data to find a; then reuse the same a for the second stage (the acceleration stays constant).\n- **Speed drops over some distance; how much further to stop?** Use `v² = u² + 2as` twice, because v² falls in a straight line with distance.\n- **Braking distance:** `s = u²/(2|a|)`. Double the speed and the braking distance is four times as long.',
      ),
    },
    {
      kind: 'formula',
      label: b('สมการ 5 ตัวของความเร่งคงที่', 'The five constant-acceleration equations'),
      expr: 's = v_av·t   ·   v_av = (u + v)/2   ·   a = (v − u)/t   ·   v² = u² + 2as   ·   s = ut + ½at²',
      vars: [
        { sym: 'u (= v_i)', meaning: b('ความเร็วต้น (m/s)', 'initial velocity (m/s)') },
        { sym: 'v (= v_f)', meaning: b('ความเร็วปลาย (m/s)', 'final velocity (m/s)') },
        { sym: 'a', meaning: b('ความเร่ง คงที่ (m/s²)', 'acceleration, constant (m/s²)') },
        { sym: 's', meaning: b('การกระจัด (m) มีเครื่องหมาย', 'displacement (m), signed') },
        { sym: 't', meaning: b('เวลา (s)', 'time (s)') },
      ],
    },

    { kind: 'heading', text: b('ทิศทางสำคัญ (Direction is important)', 'Direction is important') },
    {
      kind: 'text',
      body: b(
        'ก่อนแทนตัวเลข **เลือกทิศบวกก่อนเสมอ** จะเลือกทางไหนก็ได้ แต่ต้องใช้ทิศเดียวกันตลอดข้อ ทุกการกระจัด ความเร็ว หรือความเร่งที่ชี้สวนทาง ต้องใส่เป็นลบ\n\nตัวอย่าง: โยนหินขึ้นด้วย 20 m/s ถ้าเลือก **ขึ้นเป็นบวก** จะได้ `u = +20 m/s`, `a = −9.8 m/s²` (g ชี้ลงเสมอ) ถ้าหินตกลงต่ำกว่าจุดปล่อย 5 m ก็ใส่ `s = −5 m` และความเร็วตอนตกลงมาเป็นลบ\n\nเมื่อแก้ `v² = …` ได้รากที่สอง ต้องเลือกเครื่องหมาย ± ตามทิศจริงที่วัตถุกำลังเคลื่อน และถ้าสมการ `s = ut + ½at²` ให้ t สองค่า ค่าบวกทั้งสองอาจมีความหมาย (ผ่านความสูงเดียวกันตอนขึ้นและตอนลง) ส่วนค่าลบทิ้งได้',
        'Before substituting, **always choose the positive direction first**. Either way is fine, but keep it for the whole problem; every displacement, velocity or acceleration pointing the other way goes in as negative.\n\nExample: a stone is thrown up at 20 m/s. Choosing **up as positive** gives `u = +20 m/s` and `a = −9.8 m/s²` (g always points down). If it ends 5 m below the release point, `s = −5 m`, and its velocity on the way down is negative.\n\nWhen `v² = …` gives a square root, pick the ± sign from the way the object is actually moving. If `s = ut + ½at²` gives two values of t, both positive ones can be real (passing the same height going up and coming down); a negative one is discarded.',
      ),
    },

    { kind: 'heading', text: b('ความเร็วขณะหนึ่ง (Instantaneous velocity)', 'Instantaneous velocity') },
    {
      kind: 'text',
      body: b(
        '**ความเร็วขณะหนึ่ง** คือความเร็วเฉลี่ยในช่วงเวลาที่สั้นจนเข้าใกล้ศูนย์: `v = lim(Δt→0) Δs/Δt` คือตัวเลขที่มาตรวัดความเร็ว (speedometer) แสดง ณ ขณะนั้น บนกราฟตำแหน่ง–เวลา มันคือ **ความชันของเส้นสัมผัส** ที่จุดนั้น',
        '**Instantaneous velocity** is the average velocity over a time interval shrunk towards zero: `v = lim(Δt→0) Δs/Δt`. It is what a speedometer shows at that moment. On a position–time graph it is **the slope of the tangent** at that point.',
      ),
    },
    {
      kind: 'formula',
      label: b('ความเร็วขณะหนึ่ง', 'Instantaneous velocity'),
      expr: 'v = lim (Δt → 0) Δs / Δt',
      vars: [{ sym: 'Δs', meaning: b('การกระจัดในช่วงเวลาสั้น Δt', 'displacement in a short interval Δt') }],
    },

    { kind: 'heading', text: b('การอ่านกราฟ (Graphical interpretations)', 'Graphical interpretations') },
    {
      kind: 'text',
      body: b(
        'กราฟคือเครื่องมือที่ดีที่สุดของบทนี้ จำ 4 ข้อ\n\n- **ความชันของกราฟ x–t = ความเร็วขณะหนึ่ง** ชันขึ้น = ไปทาง +x, ชันลง = ไปทาง −x, แนวนอน = หยุดนิ่ง\n- **ความชันของกราฟ v–t = ความเร่ง**\n- **พื้นที่ใต้กราฟ v–t = การกระจัด** (พื้นที่ใต้แกนนับเป็นลบ) ถ้าต้องการระยะทางให้รวมพื้นที่ทุกส่วนเป็นบวก\n- ความเร็วคงที่ → กราฟ x–t เป็นเส้นตรง; ความเร่งคงที่ → กราฟ v–t เป็นเส้นตรง (และ x–t เป็นพาราโบลา)\n\nความชันของกราฟ **ระยะทาง–เวลา** คืออัตราเร็ว (ใช้ได้ทั้ง 1, 2, 3 มิติ)\n\nวิธีอ่านความชันเป็นตัวเลข: เลือกสองจุดบนเส้นตรง (หรือบนเส้นสัมผัสถ้ากราฟโค้ง) แล้วคิด `ความชัน = Δx/Δt` เช่น เส้นผ่าน (2 s, 4 m) และ (6 s, 16 m) ความเร็ว `(16 − 4)/(6 − 2) = 3 m/s` ถ้าเส้นลาดลง ความชันติดลบ = เคลื่อนไปทาง −x\n\nที่ยอดของกราฟ x–t (จุดสูงสุด) ความชันเป็นศูนย์ = วัตถุหยุดชั่วขณะ เช่น ลูกบอลที่จุดสูงสุด',
        'Graphs are the best tool in this chapter. Remember four facts:\n\n- **Slope of x–t = instantaneous velocity.** Rising = moving towards +x, falling = towards −x, flat = at rest.\n- **Slope of v–t = acceleration.**\n- **Area under v–t = displacement** (area below the axis counts as negative). For distance, add all the areas as positive.\n- Constant velocity → straight x–t line; constant acceleration → straight v–t line (and a parabola on x–t).\n\nThe slope of a **distance–time** graph is the speed (in one, two or three dimensions).\n\nTo read a slope as a number, pick two points on the straight line (or on the tangent, if the graph curves) and work out `slope = Δx/Δt`. A line through (2 s, 4 m) and (6 s, 16 m) means a velocity of `(16 − 4)/(6 − 2) = 3 m/s`. A falling line has a negative slope: motion towards −x.\n\nAt the top of an x–t curve the slope is zero: the object is momentarily at rest, like a ball at its highest point.',
      ),
    },
    {
      kind: 'figure',
      id: 'pm1-motion-graphs',
      caption: b(
        'ค่าเริ่มต้น u = 8 m/s, a = −2 m/s²: เส้นสัมผัสบนกราฟ x–t แบนลงที่ t = 4 s ซึ่งเป็นตอนที่กราฟ v–t ตัดศูนย์ หลังจากนั้นวัตถุถอยกลับ พื้นที่ใต้แกนทำให้การกระจัดลดลง',
        'Starts at u = 8 m/s, a = −2 m/s²: the x–t tangent goes flat at t = 4 s, exactly where v–t crosses zero. After that the object comes back, and area below the axis makes the displacement shrink.',
      ),
    },
    {
      kind: 'figure',
      id: 'phy-vt-graph',
      params: { u: 0, a: 2 },
      caption: b(
        'รถบนถนนกับกราฟ v–t: ลองตั้ง a ติดลบ เส้นกราฟลาดลงจนแตะศูนย์แปลว่ารถหยุด แล้วพื้นที่ใต้กราฟ (ระยะทาง) หยุดเพิ่ม',
        'A car and its v–t graph: try a negative a. The line slopes down to zero, the car stops, and the area (distance) stops growing.',
      ),
    },

    { kind: 'heading', text: b('ความเร่งเนื่องจากแรงโน้มถ่วง (Acceleration due to gravity)', 'Acceleration due to gravity') },
    {
      kind: 'text',
      body: b(
        'วัตถุที่เคลื่อนที่โดยมีแต่แรงโน้มถ่วงกระทำ (ไม่คิดแรงต้านอากาศ) มีความเร่ง **g ชี้ลงในแนวดิ่ง** บนโลก `g ≈ 9.81 m/s²` (ค่าเปลี่ยนเล็กน้อยตามสถานที่) บทเรียนนี้ใช้ **9.8 m/s²** และข้อสอบบางข้อบอกให้ใช้ 10 ให้ใช้ตามโจทย์เสมอ บนดวงจันทร์ g ≈ 1.6 m/s²\n\n**ทุกวัตถุตกด้วยความเร่งเท่ากัน ไม่ขึ้นกับมวล** ใช้สมการชุดเดิมโดยแทน a = ±g\n\n- ปล่อยจากความสูง h (u = 0): เวลาถึงพื้น `t = √(2h/g)` ความเร็วกระทบ `v = √(2gh)`\n- โยนขึ้นด้วย u: สูงสุด `H = u²/2g` เวลาขึ้น `u/g` เวลาลงเท่ากับเวลาขึ้น กลับถึงมือใน `2u/g` ด้วยอัตราเร็วเท่าตอนโยน\n- ที่จุดสูงสุด v = 0 **แต่ a ยังเป็น g ลง** (ไม่ใช่ศูนย์)\n- สูงเป็น 4 เท่า ต้องใช้ความเร็วต้น 2 เท่า เพราะ H แปรตาม u²\n- **ของที่หลุดจากพาหนะที่กำลังเคลื่อนที่ มีความเร็วต้นเท่ากับพาหนะ** เช่น ถุงทรายหลุดจากบอลลูนที่กำลังลอยขึ้น 5 m/s จะยังขึ้นต่ออีกช่วงหนึ่งก่อนตก',
        'An object moving under gravity alone (no air resistance) accelerates at **g, vertically downwards**. On Earth `g ≈ 9.81 m/s²` (it varies slightly from place to place). This course uses **9.8 m/s²**; some exam questions say to use 10, so always follow the question. On the Moon g ≈ 1.6 m/s².\n\n**Every object falls with the same acceleration, whatever its mass.** Use the same equations with a = ±g.\n\n- Dropped from height h (u = 0): time to the ground `t = √(2h/g)`, impact speed `v = √(2gh)`.\n- Thrown up at u: maximum height `H = u²/2g`, time up `u/g`, the way down takes as long, and it is back in the hand after `2u/g` at the speed it was thrown.\n- At the top v = 0, **but a is still g downwards** (not zero).\n- Four times the height needs twice the launch speed, because H grows with u².\n- **Something released from a moving vehicle starts with the vehicle\'s velocity.** A sandbag let go from a balloon rising at 5 m/s keeps rising for a moment before it falls.',
      ),
    },
    {
      kind: 'formula',
      label: b('การตกอิสระ (แทน a = g ในสมการชุดเดิม)', 'Free fall (a = g in the same equations)'),
      expr: 't = √(2h/g)   ·   v = √(2gh)   ·   H = u²/(2g)   ·   t_up = u/g',
      vars: [
        { sym: 'g', meaning: b('ความเร่งโน้มถ่วง 9.8 m/s² (หรือตามที่โจทย์กำหนด)', 'acceleration due to gravity, 9.8 m/s² (or as the question says)') },
        { sym: 'h, H', meaning: b('ความสูงที่ปล่อย / ความสูงสูงสุด (m)', 'drop height / maximum height (m)') },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-free-fall',
      params: { h: 20 },
      caption: b(
        'รูปนี้ใช้ g = 10 m/s² เพื่อให้ตัวเลขกลม วงกลมจาง ๆ คือตำแหน่งทุก 0.5 วินาที ระยะห่างเพิ่มขึ้นเรื่อย ๆ เพราะความเร็วเพิ่มขึ้น 5 m/s ทุกครึ่งวินาที',
        'This figure uses g = 10 m/s² for round numbers. The faint circles mark every 0.5 s; the gaps grow because the speed rises by 5 m/s every half second.',
      ),
    },

    { kind: 'heading', text: b('องค์ประกอบของความเร็ว (Velocity components)', 'Velocity components') },
    {
      kind: 'text',
      body: b(
        'ถ้าวัตถุเคลื่อนด้วยความเร็ว v ทำมุม θ ขึ้นจากแนวราบ (เช่น ลูกบอลที่ถูกโยน) แตกได้เหมือนเวกเตอร์ทั่วไป: `v_x = v cosθ`, `v_y = v sinθ` เครื่องหมายบอกทิศตามจตุภาค (จตุภาคที่ 2: v_x < 0, v_y > 0 เป็นต้น)\n\nหนังสือแยกคำให้ชัด: **velocity** คือเวกเตอร์ที่ต้องบอกทิศ เช่น 100 m/s ทิศตะวันตก ส่วน **v_x = −100 m/s** คือองค์ประกอบสเกลาร์ตามแกน x และ **speed = 100 m/s** เป็นบวกเสมอ',
        'If an object moves at velocity v at angle θ above the horizontal (a thrown ball, say), split it like any vector: `v_x = v cosθ`, `v_y = v sinθ`. The signs follow the quadrant (quadrant II: v_x < 0, v_y > 0, and so on).\n\nThe book keeps the words apart: the **velocity** is a vector with a stated direction, such as 100 m/s west; **v_x = −100 m/s** is its scalar component along x; and the **speed**, 100 m/s, is always positive.',
      ),
    },
    {
      kind: 'formula',
      label: b('แตกความเร็วเป็นสองแกน', 'Splitting a velocity'),
      expr: 'v_x = v cosθ   ·   v_y = v sinθ   ·   v = √(v_x² + v_y²)',
      vars: [{ sym: 'θ', meaning: b('มุมเหนือแนวราบ (จากแกน +x)', 'angle above the horizontal (from +x)') }],
    },

    { kind: 'heading', text: b('โจทย์โพรเจกไทล์ (Projectile problems)', 'Projectile problems') },
    {
      kind: 'text',
      body: b(
        'เมื่อไม่คิดแรงต้านอากาศ โพรเจกไทล์คือ **การเคลื่อนที่สองแบบที่เป็นอิสระต่อกัน** ซึ่งใช้ **เวลา t ร่วมกัน**\n\n- **แนวราบ:** ไม่มีแรง a = 0 ความเร็ว `v_x = u cosθ` คงที่ตลอด ระยะ `x = v_x·t`\n- **แนวดิ่ง:** เหมือนการโยนขึ้นตรง ๆ ด้วย `u sinθ` และ a = g ลง\n\nวิธีทำ: แตกความเร็วต้น → ใช้แนวดิ่งหาเวลา (เพราะความสูงมักบอกเวลา) → เอาเวลาไปคูณ v_x หาระยะ → ถ้าถามความเร็วตอนกระทบ รวม v_x กับ v_y ด้วยพีทาโกรัส\n\nสิ่งที่ควรรู้:\n\n- ยิงแนวราบจากที่สูง h: เวลาตกเท่ากับปล่อยตกเฉย ๆ `t = √(2h/g)` ลูกที่ยิงแนวราบกับลูกที่ปล่อยพร้อมกันถึงพื้นพร้อมกัน\n- ที่จุดสูงสุด v_y = 0 ความเร็วเหลือแค่ v_x (ไม่ใช่ศูนย์) ความเร่งยังเป็น g ลง\n- ยิงและตกที่ระดับเดียวกัน: เวลาลอย `T = 2u sinθ / g` สูงสุด `H = (u sinθ)²/2g` ระยะตก `R = u² sin2θ / g`\n- ระยะไกลสุดเมื่อ θ = 45° และมุมที่รวมกันได้ 90° (เช่น 30° กับ 60°) ให้ระยะเท่ากัน แต่ 60° ขึ้นสูงกว่าเป็น 3 เท่า\n- สูตร R ใช้ได้เฉพาะเมื่อจุดยิงกับจุดตกอยู่ระดับเดียวกัน ถ้าไม่ใช่ ให้กลับไปใช้สองแกนแยกกัน',
        'Ignoring air resistance, a projectile is **two independent motions** that share **the same time t**.\n\n- **Horizontal:** no force, a = 0, so `v_x = u cosθ` stays constant and `x = v_x·t`.\n- **Vertical:** exactly like a straight-up throw at `u sinθ`, with a = g downwards.\n\nMethod: split the launch velocity → use the vertical motion to find the time (heights usually fix the time) → multiply that time by v_x for the distance → for the impact velocity, combine v_x and v_y with Pythagoras.\n\nWorth knowing:\n\n- Fired horizontally from height h: it takes as long to land as a dropped object, `t = √(2h/g)`. A ball fired sideways and one dropped at the same moment land together.\n- At the top v_y = 0, so the velocity is just v_x (not zero); the acceleration is still g down.\n- Launch and landing at the same level: time of flight `T = 2u sinθ / g`, maximum height `H = (u sinθ)²/2g`, range `R = u² sin2θ / g`.\n- Maximum range at θ = 45°, and angles adding to 90° (such as 30° and 60°) give the same range, though 60° goes three times as high.\n- The R formula holds only when launch and landing are at the same level; otherwise go back to the two separate motions.',
      ),
    },
    {
      kind: 'formula',
      label: b('สมการโพรเจกไทล์ (ขึ้นเป็นบวก)', 'Projectile equations (up positive)'),
      expr: 'x = (u cosθ)t   ·   y = (u sinθ)t − ½gt²   ·   v_y = u sinθ − gt',
      vars: [
        { sym: 'u, θ', meaning: b('อัตราเร็วต้นและมุมยิงเหนือแนวราบ', 'launch speed and angle above the horizontal') },
        { sym: 'x, y', meaning: b('ตำแหน่งแนวราบและแนวดิ่งจากจุดยิง (m)', 'horizontal and vertical position from the launch point (m)') },
      ],
    },
    {
      kind: 'formula',
      label: b('ยิงและตกที่ระดับเดียวกัน', 'Launch and landing at the same level'),
      expr: 'T = 2u sinθ / g   ·   H = u² sin²θ / 2g   ·   R = u² sin2θ / g',
      vars: [
        { sym: 'T', meaning: b('เวลาลอย (s)', 'time of flight (s)') },
        { sym: 'H', meaning: b('ความสูงสูงสุด (m)', 'maximum height (m)') },
        { sym: 'R', meaning: b('ระยะตกแนวราบ (m) มากสุดที่ 45°', 'horizontal range (m), largest at 45°') },
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-projectile',
      caption: b(
        'ลูกศรเขียว v_x ยาวเท่าเดิมตลอดทาง ลูกศรแดง v_y หดจนเป็นศูนย์ที่จุดสูงสุดแล้วกลับทิศ ลองยิง 30° กับ 60° ด้วยความเร็วเท่ากัน ระยะตกเท่ากัน และลองเพิ่มความสูงจุดยิงแล้วตั้งมุม 0° (ยิงแนวราบจากหน้าผา)',
        'The green v_x arrow keeps its length the whole way; the red v_y arrow shrinks to zero at the top and then flips. Try 30° and 60° at the same speed: same range. Then raise the launch height and set 0° (fired horizontally off a cliff).',
      ),
    },

    // Worked examples
    {
      kind: 'example',
      from: 'SPTG 2025 · Q42',
      q: b(
        'คนขับรถด้วย 10 m/s อยู่ห่างกำแพง 35 m ใช้เวลาตัดสินใจ 1 วินาทีก่อนเหยียบเบรก ต้องหน่วงอย่างน้อยเท่าใดจึงจะหยุดทัน',
        'A driver moving at 10 m/s is 35 m from a wall and takes 1 s to react before braking. What minimum deceleration stops the car in time?',
      ),
      choices: ['0.5 m/s²', '1.5 m/s²', '2 m/s²', '3 m/s²', NONE],
      answer: 2,
      steps: [
        b('ช่วงตอบสนอง 1 s รถยังวิ่ง 10 m/s คงที่ ได้ระยะ `10 × 1 = 10 m` เหลือระยะเบรก `35 − 10 = 25 m`', 'During the 1 s reaction the car still moves at 10 m/s, covering `10 × 1 = 10 m`, which leaves `35 − 10 = 25 m` for braking.'),
        b('ให้ทิศที่รถวิ่งเป็นบวก ไม่มีเวลาในช่วงเบรก ใช้ `v² = u² + 2as`: `0 = 10² + 2a(25)` ได้ `a = −100/50 = −2 m/s²`', 'Take the direction of travel as positive. No braking time is given, so use `v² = u² + 2as`: `0 = 10² + 2a(25)`, so `a = −100/50 = −2 m/s²`.'),
        b('เครื่องหมายลบแปลว่าสวนทางการเคลื่อนที่ ความหน่วงขนาด 2 m/s² ตอบ C (ถ้าลืมระยะช่วงตอบสนองจะได้แค่ 100/70 ≈ 1.4 m/s² ซึ่งหยุดไม่ทัน)', 'The minus sign means it points against the motion: a deceleration of 2 m/s². Answer C. (Forgetting the reaction distance gives only 100/70 ≈ 1.4 m/s², which would not stop the car in time.)'),
      ],
      calc: { got: () => 10 ** 2 / (2 * (35 - 10 * 1)), want: 2 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q34',
      q: b(
        'วัตถุ A ถูกโยนขึ้นได้สูงสุด 50 m วัตถุ B ขึ้นได้สูงสุด 200 m อัตราส่วนความเร็วต้น A : B เป็นเท่าใด',
        'Object A is thrown up to a maximum height of 50 m and object B to 200 m. What is the ratio of their launch speeds, A : B?',
      ),
      choices: ['1/4', '1/2', '1/√2', '2', NONE],
      answer: 1,
      steps: [
        b('ที่จุดสูงสุด v = 0: `0 = u² − 2gH` จึงได้ `u = √(2gH)` ความเร็วต้นแปรตาม √H (g เท่ากันจึงตัดกัน)', 'At the top v = 0: `0 = u² − 2gH`, so `u = √(2gH)`. Launch speed goes as √H (g is the same, so it cancels).'),
        b('`u_A/u_B = √(50/200) = √(1/4) = 1/2` ตอบ B (1/4 คือลืมถอดราก)', '`u_A/u_B = √(50/200) = √(1/4) = 1/2`. Answer B. (1/4 forgets the square root.)'),
      ],
      calc: { got: () => Math.sqrt((2 * g * 50) / (2 * g * 200)), want: 0.5 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q33',
      q: b(
        'ปล่อยวัตถุมวล m จากความสูง h ตกลงบนทรายแล้วจมลงไปได้ L ใช้เวลาจมเท่าใด (ถือว่าทรายหน่วงวัตถุสม่ำเสมอ)',
        'An object of mass m is dropped from height h and sinks a distance L into sand. How long does it take to sink? (Assume the sand slows it uniformly.)',
      ),
      choices: ['L/√(2gh)', '√(2L/gh)', '2L√(gh)', 'L√(2/gh)', NONE],
      answer: 3,
      steps: [
        b('ความเร็วตอนกระทบทราย `v = √(2gh)` (ตกอิสระจากหยุดนิ่ง) แล้วลดเป็น 0 ด้วยความหน่วงคงที่', 'It reaches the sand at `v = √(2gh)` (free fall from rest), then slows to 0 at a constant rate.'),
        b('ความเร่งคงที่ ความเร็วเฉลี่ยในทราย = `(v + 0)/2` ดังนั้น `t = L ÷ (v/2) = 2L/√(2gh)`', 'With constant deceleration the average speed in the sand is `(v + 0)/2`, so `t = L ÷ (v/2) = 2L/√(2gh)`.'),
        b('จัดรูป: `2L/√(2gh) = L·√4/√(2gh) = L√(2/(gh))` ตอบ D (ข้อ A ผิดเพราะคิดว่าความเร็วในทรายคงที่ และมวล m ไม่ได้ใช้เลย เป็นข้อมูลหลอก)', 'Tidy up: `2L/√(2gh) = L·√4/√(2gh) = L√(2/(gh))`. Answer D. (A wrongly assumes the speed in the sand stays constant. The mass m is never needed; it is a distractor.)'),
      ],
      // Check the algebra with sample numbers: h = 5 m, L = 0.1 m.
      calc: { got: () => (2 * 0.1) / Math.sqrt(2 * g * 5), want: 0.1 * Math.sqrt(2 / (g * 5)), tol: 1e-9 },
    },
    {
      kind: 'example',
      q: b(
        'เครื่องบินลำเลียงบินระดับด้วยความเร็ว 80 m/s ที่ความสูง 490 m จะทิ้งกล่องเสบียงให้ตกถึงเป้าบนพื้น ต้องปล่อยกล่องก่อนถึงเป้าเป็นระยะแนวราบเท่าใด (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)',
        'A transport aircraft flies level at 80 m/s at a height of 490 m and drops a supply crate onto a ground target. How far before the target, horizontally, must it release the crate? (Ignore air resistance; g = 9.8 m/s².)',
      ),
      choices: ['800 m', '400 m', '490 m', '1,600 m', NONE],
      answer: 0,
      steps: [
        b('กล่องหลุดออกมามีความเร็วเท่าเครื่องบิน: v_x = 80 m/s แนวราบ และ v_y เริ่มต้น = 0', 'The crate leaves with the aircraft\'s velocity: v_x = 80 m/s horizontally and an initial v_y of 0.'),
        b('แนวดิ่งหาเวลา: `490 = ½ × 9.8 × t²` ได้ `t² = 100` ดังนั้น `t = 10 s`', 'Vertical motion gives the time: `490 = ½ × 9.8 × t²`, so `t² = 100` and `t = 10 s`.'),
        b('แนวราบ: `x = v_x·t = 80 × 10 = 800 m` ตอบ A (ระหว่างที่ตก กล่องอยู่ใต้เครื่องบินตลอด)', 'Horizontal: `x = v_x·t = 80 × 10 = 800 m`. Answer A. (All the way down, the crate stays directly below the aircraft.)'),
      ],
      calc: { got: () => 80 * Math.sqrt((2 * 490) / g), want: 800, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: b(
        'เตะลูกบอลจากพื้นราบด้วยอัตราเร็ว 20 m/s ทำมุม 30° กับแนวราบ ลูกบอลตกพื้นห่างจากจุดเตะเท่าใด (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)',
        'A ball is kicked from level ground at 20 m/s, 30° above the horizontal. How far away does it land? (Ignore air resistance; g = 9.8 m/s².)',
      ),
      choices: ['20.4 m', '40.8 m', '17.7 m', '35.3 m', NONE],
      answer: 3,
      steps: [
        b('แตกความเร็ว: `v_x = 20 cos30° = 17.3 m/s`, `v_y = 20 sin30° = 10.0 m/s`', 'Split the velocity: `v_x = 20 cos30° = 17.3 m/s`, `v_y = 20 sin30° = 10.0 m/s`.'),
        b('เวลาลอย (ขึ้นและลงระดับเดิม): `T = 2v_y/g = 2 × 10.0 / 9.8 = 2.04 s`', 'Time of flight (back to the same level): `T = 2v_y/g = 2 × 10.0 / 9.8 = 2.04 s`.'),
        b('ระยะ: `R = v_x·T = 17.3 × 2.04 ≈ 35.3 m` (หรือ `R = u² sin60°/g = 400 × 0.866/9.8 ≈ 35.3 m`) ตอบ D (20.4 m คือใช้ sin30° แทน sin2θ, 40.8 m คือใช้ sin90° ซึ่งเป็นระยะไกลสุดที่ 45°, 17.7 m คือคูณ v_x ด้วยเวลาขึ้นอย่างเดียว)', 'Range: `R = v_x·T = 17.3 × 2.04 ≈ 35.3 m` (or `R = u² sin60°/g = 400 × 0.866/9.8 ≈ 35.3 m`). Answer D. (20.4 m uses sin30° instead of sin2θ; 40.8 m uses sin90°, the 45° maximum; 17.7 m multiplies v_x by the time up only.)'),
      ],
      calc: { got: () => (20 ** 2 * Math.sin(rad(60))) / g, want: 35.3, tol: 0.05 },
    },
    {
      kind: 'example',
      q: b(
        'บอลลูนลอยขึ้นด้วยความเร็วคงที่ 5.0 m/s ขณะอยู่สูงจากพื้น 40 m ปล่อยถุงทรายทิ้ง ถุงทรายใช้เวลาเท่าใดจึงถึงพื้น (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)',
        'A balloon rising at a steady 5.0 m/s releases a sandbag when it is 40 m above the ground. How long does the sandbag take to reach the ground? (Ignore air resistance; g = 9.8 m/s².)',
      ),
      choices: ['2.86 s', '3.41 s', '2.39 s', '3.92 s', NONE],
      answer: 1,
      steps: [
        b('ถุงทรายหลุดออกมาพร้อมความเร็วของบอลลูน: ให้ขึ้นเป็นบวก จุดปล่อยเป็น y = 0 จะได้ `u = +5.0 m/s`, `a = −9.8 m/s²` และพื้นอยู่ที่ `y = −40 m` (ต่ำกว่าจุดปล่อย จึงติดลบ)', 'The sandbag leaves with the balloon\'s velocity. Take up as positive and the release point as y = 0: `u = +5.0 m/s`, `a = −9.8 m/s²`, and the ground is at `y = −40 m` (below the release point, so negative).'),
        b('`y = ut + ½at²`: `−40 = 5.0t − 4.9t²` จัดเป็น `4.9t² − 5.0t − 40 = 0` สูตรกำลังสองให้ `t = [5.0 ± √(25 + 784)] / 9.8 = (5.0 ± 28.4)/9.8` ได้ `t ≈ 3.41 s` หรือ −2.39 s ค่าลบทิ้งไป', '`y = ut + ½at²`: `−40 = 5.0t − 4.9t²`, i.e. `4.9t² − 5.0t − 40 = 0`. The quadratic formula gives `t = [5.0 ± √(25 + 784)] / 9.8 = (5.0 ± 28.4)/9.8`, so `t ≈ 3.41 s` or −2.39 s; discard the negative root.'),
        b('ทางเลือกที่ไม่ต้องใช้สูตรกำลังสอง: `v² = u² + 2ay = 25 + 2(−9.8)(−40) = 809` ได้ `v = −28.4 m/s` (เลือกรากลบเพราะตอนถึงพื้นกำลังเคลื่อนลง) แล้ว `t = (v − u)/a = (−28.4 − 5.0)/(−9.8) ≈ 3.41 s`', 'A route without the quadratic: `v² = u² + 2ay = 25 + 2(−9.8)(−40) = 809`, so `v = −28.4 m/s` (the negative root, because it is moving down when it lands), then `t = (v − u)/a = (−28.4 − 5.0)/(−9.8) ≈ 3.41 s`.'),
        b('ตอบ B ระหว่างนั้นถุงทรายยังขึ้นต่อไปอีก `5.0²/(2 × 9.8) ≈ 1.3 m` ก่อนตก (2.86 s คือคิดว่าปล่อยจากหยุดนิ่ง ซึ่งลืมความเร็วต้น 5.0 m/s ขึ้น ส่วน 2.39 s คือใส่ u เป็นลบ เหมือนถุงทรายถูกโยนลง)', 'Answer B. On the way it first climbs another `5.0²/(2 × 9.8) ≈ 1.3 m` before falling. (2.86 s treats it as dropped from rest, forgetting the 5.0 m/s upward start; 2.39 s gets the sign of u wrong, as if it were thrown down.)'),
      ],
      calc: { got: () => (5 + Math.sqrt(5 ** 2 + 2 * g * 40)) / g, want: 3.41, tol: 0.005 },
    },

    // Quick checks
    {
      kind: 'check',
      q: b('รถวิ่งด้วยอัตราเร็ว 12 m/s นาน 2.5 ชั่วโมง ได้ระยะทางเท่าใด', 'A car travels at 12 m/s for 2.5 hours. How far does it go?'),
      choices: ['30 km', '96 km', '144 km', '108 km'],
      answer: 3,
      why: b('แปลงเวลาเป็นวินาทีก่อน: `2.5 × 3600 = 9000 s` แล้ว `s = vt = 12 × 9000 = 108,000 m = 108 km` (30 km คือคูณ 12 × 2.5 โดยไม่แปลงหน่วย; ข้อสอบจริง 2025 ข้อ 35)', 'Convert the time first: `2.5 × 3600 = 9000 s`, then `s = vt = 12 × 9000 = 108,000 m = 108 km`. (30 km multiplies 12 × 2.5 without converting; real 2025 paper, Q35.)'),
      calc: { got: () => (12 * 2.5 * 3600) / 1000, want: 108 },
    },
    {
      kind: 'check',
      q: b('วัตถุตกจากความสูง 20 m ใช้เวลากี่วินาทีจึงถึงพื้น (g = 10 m/s²)', 'An object falls from a height of 20 m. How many seconds does it take to reach the ground? (g = 10 m/s²)'),
      choices: ['1 s', '4 s', '2 s', '√2 s'],
      answer: 2,
      why: b('ปล่อยจากหยุดนิ่ง: `h = ½gt²` จึงได้ `t = √(2h/g) = √(2 × 20/10) = √4 = 2 s` (ข้อสอบจริง 2025 ข้อ 44)', 'Released from rest: `h = ½gt²`, so `t = √(2h/g) = √(2 × 20/10) = √4 = 2 s`. (Real 2025 paper, Q44.)'),
      calc: { got: () => Math.sqrt((2 * 20) / 10), want: 2 },
    },
    {
      kind: 'check',
      q: b('รถวิ่ง 30 km แรกด้วย 60 km/h แล้ววิ่งอีก 30 km ด้วย 30 km/h อัตราเร็วเฉลี่ยทั้งเที่ยวเท่าใด', 'A car drives the first 30 km at 60 km/h and the next 30 km at 30 km/h. What is its average speed for the whole trip?'),
      choices: ['45 km/h', '40 km/h', '50 km/h', '35 km/h'],
      answer: 1,
      why: b('เวลาแต่ละช่วง: `30/60 = 0.5 h` และ `30/30 = 1 h` รวม 1.5 h ดังนั้น `v_av = 60 km / 1.5 h = 40 km/h` (45 km/h คือเฉลี่ยตัวเลขตรง ๆ ซึ่งผิด เพราะช่วงช้าใช้เวลานานกว่า)', 'Leg times: `30/60 = 0.5 h` and `30/30 = 1 h`, 1.5 h in total, so `v_av = 60 km / 1.5 h = 40 km/h`. (45 km/h averages the numbers, which is wrong: the slow leg lasts longer.)'),
      calc: { got: () => (30 + 30) / (30 / 60 + 30 / 30), want: 40 },
    },
    {
      kind: 'check',
      q: b('บนกราฟตำแหน่ง–เวลา (x–t) ช่วงที่เป็นเส้นแนวนอน หมายความว่าอะไร', 'On a position–time (x–t) graph, what does a horizontal section mean?'),
      choices: [b('วัตถุอยู่นิ่ง', 'The object is at rest'), b('วัตถุเคลื่อนที่ด้วยความเร็วคงที่', 'The object moves at constant velocity'), b('วัตถุมีความเร่งคงที่', 'The object has constant acceleration'), b('วัตถุกำลังตกอิสระ', 'The object is in free fall')],
      answer: 0,
      why: b('ความชันของ x–t คือความเร็ว เส้นแนวนอนมีความชันศูนย์ ตำแหน่งไม่เปลี่ยน วัตถุจึงอยู่นิ่ง (ความเร็วคงที่ที่ไม่ใช่ศูนย์คือเส้นตรงเอียง)', 'The slope of x–t is the velocity. A flat line has zero slope: the position does not change, so the object is at rest. (A non-zero constant velocity is a sloping straight line.)'),
    },
    {
      kind: 'check',
      q: b('ลูกบอลถูกเตะขึ้นเป็นมุม ที่จุดสูงสุดของเส้นทาง ข้อใดถูก (ไม่คิดแรงต้านอากาศ)', 'A ball is kicked at an angle. At the highest point of its path, which is true? (No air resistance.)'),
      choices: [
        b('ความเร็วเป็นศูนย์ และความเร่งเป็นศูนย์', 'Velocity is zero and acceleration is zero'),
        b('ความเร็วเป็นศูนย์ แต่ความเร่งเป็น g ลง', 'Velocity is zero, but acceleration is g downwards'),
        b('ความเร็วเท่ากับองค์ประกอบแนวราบ u cosθ และความเร่งเท่ากับ g ลง', 'Velocity equals the horizontal component u cosθ, and acceleration is g downwards'),
        b('ความเร็วเท่ากับ u และความเร่งเป็นศูนย์', 'Velocity equals u and acceleration is zero'),
      ],
      answer: 2,
      why: b('ที่ยอดมีแค่ v_y = 0 แต่ v_x = u cosθ ยังอยู่ (แนวราบไม่มีแรง) และแรงโน้มถ่วงยังกระทำ ความเร่งจึงเป็น g ลงตลอดการเคลื่อนที่', 'At the top only v_y = 0; v_x = u cosθ is still there (no horizontal force), and gravity still acts, so the acceleration is g downwards the whole time.'),
    },
    {
      kind: 'check',
      q: b('โยนลูกบอลขึ้นตรง ๆ ด้วย 15 m/s ขึ้นได้สูงสุดเท่าใด (g = 10 m/s²)', 'A ball is thrown straight up at 15 m/s. What is its maximum height? (g = 10 m/s²)'),
      choices: ['11.25 m', '22.5 m', '15 m', '7.5 m'],
      answer: 0,
      why: b('ที่ยอด v = 0: `H = u²/2g = 15²/(2 × 10) = 225/20 = 11.25 m` (22.5 m คือลืมคูณ 2 ที่ตัวส่วน)', 'At the top v = 0: `H = u²/2g = 15²/(2 × 10) = 225/20 = 11.25 m`. (22.5 m forgets the 2 in the denominator.)'),
      calc: { got: () => 15 ** 2 / (2 * 10), want: 11.25 },
    },
    {
      kind: 'check',
      q: b('กราฟ x–t เป็นเส้นตรงผ่านจุด (1 s, 3 m) และ (5 s, 23 m) วัตถุมีความเร็วเท่าใด', 'A straight x–t graph passes through (1 s, 3 m) and (5 s, 23 m). What is the velocity?'),
      choices: ['4.6 m/s', '5 m/s', '3 m/s', '20 m/s'],
      answer: 1,
      why: b('ความเร็ว = ความชัน = `Δx/Δt = (23 − 3)/(5 − 1) = 20/4 = 5 m/s` (4.6 m/s คือเอา 23 ÷ 5 ซึ่งเป็นตำแหน่งหารเวลา ไม่ใช่ความชัน เพราะเส้นไม่ได้เริ่มที่ x = 0)', 'Velocity = slope = `Δx/Δt = (23 − 3)/(5 − 1) = 20/4 = 5 m/s`. (4.6 m/s divides 23 by 5, a position over a time, not the slope: the line does not start at x = 0.)'),
      calc: { got: () => (23 - 3) / (5 - 1), want: 5 },
    },
    {
      kind: 'check',
      q: b('ขว้างลูกบอลในแนวราบด้วย 15 m/s เข้าหากำแพงที่อยู่ห่าง 12 m เมื่อถึงกำแพง ลูกบอลตกต่ำลงจากระดับที่ขว้างเท่าใด (g = 10 m/s²)', 'A ball is thrown horizontally at 15 m/s towards a wall 12 m away. By the time it reaches the wall, how far has it dropped below the throwing height? (g = 10 m/s²)'),
      choices: ['6.4 m', '0.8 m', '3.2 m', '4.0 m'],
      answer: 2,
      why: b('แนวราบความเร็วคงที่ หาเวลาก่อน: `t = 12/15 = 0.8 s` แล้วแนวดิ่งเริ่มจาก v_y = 0: `y = ½gt² = ½ × 10 × 0.8² = 3.2 m` (6.4 m คือลืม ½, 0.8 คือเวลาไม่ใช่ระยะ)', 'Horizontally the speed is constant, so find the time first: `t = 12/15 = 0.8 s`. Vertically it starts with v_y = 0: `y = ½gt² = ½ × 10 × 0.8² = 3.2 m`. (6.4 m forgets the ½; 0.8 is the time, not a distance.)'),
      calc: { got: () => 0.5 * 10 * (12 / 15) ** 2, want: 3.2 },
    },
    {
      kind: 'check',
      q: b('ขว้างวัตถุออกในแนวราบด้วย 40 m/s จากหน้าผาสูง 45 m วัตถุกระทบพื้นด้วยอัตราเร็วเท่าใด (g = 10 m/s²)', 'An object is thrown horizontally at 40 m/s from a 45 m cliff. At what speed does it hit the ground? (g = 10 m/s²)'),
      choices: ['40 m/s', '30 m/s', '70 m/s', '50 m/s'],
      answer: 3,
      why: b('เวลาตก `t = √(2h/g) = √(90/10) = 3 s` ความเร็วแนวดิ่ง `v_y = gt = 30 m/s` ส่วนแนวราบยังเป็น 40 m/s รวมแบบเวกเตอร์ `v = √(40² + 30²) = 50 m/s` ทำมุม `tan⁻¹(30/40) ≈ 37°` ใต้แนวราบ (70 m/s คือบวกตัวเลขตรง ๆ ซึ่งใช้กับเวกเตอร์ตั้งฉากไม่ได้)', 'Fall time `t = √(2h/g) = √(90/10) = 3 s`, vertical speed `v_y = gt = 30 m/s`, horizontal still 40 m/s. Add as vectors: `v = √(40² + 30²) = 50 m/s`, at `tan⁻¹(30/40) ≈ 37°` below the horizontal. (70 m/s adds the numbers, which does not work for perpendicular vectors.)'),
      calc: { got: () => Math.hypot(40, 10 * Math.sqrt((2 * 45) / 10)), want: 50 },
    },

    {
      kind: 'tip',
      pose: 'think',
      body: b(
        '**กับดักที่เจอบ่อยในบทนี้**\n\n- ลืมแปลงหน่วย: km/h ÷ 3.6 = m/s และชั่วโมง × 3,600 = วินาที\n- อัตราเร็วเฉลี่ยของหลายช่วงไม่ใช่ค่าเฉลี่ยของตัวเลข ต้องรวมเวลาก่อน\n- ไม่เลือกทิศบวกก่อน แล้วใส่ g ผิดเครื่องหมาย\n- คิดว่าที่จุดสูงสุดความเร่งเป็นศูนย์ (จริง ๆ เป็น g ลงเสมอ)\n- ลืมว่าของที่หลุดจากบอลลูนหรือเครื่องบิน มีความเร็วต้นเท่าพาหนะ\n- ใช้ `R = u² sin2θ/g` ทั้งที่จุดตกต่ำกว่าจุดยิง\n- ใช้ sinθ แทน sin2θ ในสูตรระยะตก\n- ระยะในวินาทีที่ n = s(n) − s(n − 1)\n- โจทย์มีเวลาตอบสนอง: ช่วงนั้นรถยังวิ่งความเร็วเดิม',
        '**Common traps in this chapter**\n\n- Forgetting units: km/h ÷ 3.6 = m/s, and hours × 3,600 = seconds.\n- The average speed of several legs is not the average of the numbers; add the times first.\n- Not choosing a positive direction, then giving g the wrong sign.\n- Thinking the acceleration is zero at the top (it is always g downwards).\n- Forgetting that something released from a balloon or aircraft starts with the vehicle\'s velocity.\n- Using `R = u² sin2θ/g` when the landing point is lower than the launch point.\n- Writing sinθ instead of sin2θ in the range formula.\n- Distance in the n-th second = s(n) − s(n − 1).\n- Reaction-time questions: during that time the car keeps its full speed.',
      ),
    },
    { kind: 'see', to: L('vectors'), label: b('ทบทวน: การแตกเวกเตอร์ (บทที่ 1)', 'Review: resolving vectors (chapter 1)') },
    { kind: 'see', to: L('incline'), label: b('ต่อด้วย: กฎของนิวตัน แรงเสียดทาน และพื้นเอียง', "Next: Newton's laws, friction and inclines") },
    { kind: 'see', to: L('energy'), label: b('อีกทางหนึ่ง: แก้โจทย์ตกอิสระด้วยพลังงาน', 'Another route: solving free fall with energy') },
  ],
  quiz: [
    {
      id: 'k1',
      q: b('ความชันของกราฟความเร็ว–เวลา (v–t) แทนปริมาณใด', 'What does the slope of a velocity–time (v–t) graph represent?'),
      choices: [b('การกระจัด', 'Displacement'), b('ความเร่ง', 'Acceleration'), b('อัตราเร็วเฉลี่ย', 'Average speed'), b('ระยะทาง', 'Distance')],
      answer: 1,
      explain: b('ความชัน = Δv/Δt = ความเร่ง ส่วนพื้นที่ใต้กราฟ v–t คือการกระจัด', 'Slope = Δv/Δt = acceleration. The area under a v–t graph is the displacement.'),
      lesson: L('kinematics'),
    },
    {
      id: 'k2',
      q: b('72 km/h เท่ากับกี่ m/s', 'What is 72 km/h in m/s?'),
      choices: ['20 m/s', '259 m/s', '7.2 m/s', '36 m/s', NONE],
      answer: 0,
      explain: b('`72 × 1000 m / 3600 s = 72 ÷ 3.6 = 20 m/s` (259 คือคูณ 3.6 แทนที่จะหาร)', '`72 × 1000 m / 3600 s = 72 ÷ 3.6 = 20 m/s`. (259 multiplies by 3.6 instead of dividing.)'),
      lesson: L('kinematics'),
      calc: { got: () => (72 * 1000) / 3600, want: 20 },
    },
    {
      id: 'k3',
      q: b('รถออกตัวจากหยุดนิ่งด้วยความเร่ง 3 m/s² นาน 4 s ได้ระยะทางเท่าใด', 'A car starts from rest and accelerates at 3 m/s² for 4 s. How far does it travel?'),
      choices: ['12 m', '48 m', '24 m', '6 m'],
      answer: 2,
      explain: b('`s = ut + ½at² = 0 + ½ × 3 × 4² = 24 m` (48 m คือลืม ½, 12 m คือความเร็วสุดท้าย)', '`s = ut + ½at² = 0 + ½ × 3 × 4² = 24 m`. (48 m forgets the ½; 12 m is the final speed.)'),
      lesson: L('kinematics'),
      calc: { got: () => 0.5 * 3 * 4 ** 2, want: 24 },
    },
    {
      id: 'k4',
      q: b('เครื่องบินเร่งจากหยุดนิ่งอย่างสม่ำเสมอบนทางวิ่ง ถึง 70 m/s เมื่อวิ่งไปได้ 1,225 m ความเร่งเท่าใด', 'An aircraft accelerates uniformly from rest along the runway and reaches 70 m/s after 1,225 m. What is its acceleration?'),
      choices: ['4 m/s²', '0.06 m/s²', '1 m/s²', '2 m/s²', NONE],
      answer: 3,
      explain: b('ไม่มีเวลา ใช้ `v² = u² + 2as`: `70² = 0 + 2a(1,225)` ได้ `a = 4,900/2,450 = 2 m/s²` (ใช้เวลา `t = v/a = 35 s`)', 'No time given, so `v² = u² + 2as`: `70² = 0 + 2a(1,225)`, so `a = 4,900/2,450 = 2 m/s²` (taking `t = v/a = 35 s`).'),
      lesson: L('kinematics'),
      calc: { got: () => 70 ** 2 / (2 * 1225), want: 2 },
    },
    {
      id: 'k5',
      q: b('เครื่องบินแตะพื้นด้วย 60 m/s แล้วหน่วงสม่ำเสมอ 3 m/s² จนหยุด ใช้ระยะทางวิ่งเท่าใด', 'An airliner touches down at 60 m/s and decelerates uniformly at 3 m/s² until it stops. What runway distance does it use?'),
      choices: ['600 m', '1,200 m', '20 m', '360 m', NONE],
      answer: 0,
      explain: b('ทิศวิ่งเป็นบวก a = −3: `0 = 60² + 2(−3)s` ได้ `s = 3,600/6 = 600 m` (1,200 m คือลืมคูณ 2 ที่ตัวส่วน)', 'Direction of travel positive, a = −3: `0 = 60² + 2(−3)s`, so `s = 3,600/6 = 600 m`. (1,200 m forgets the 2.)'),
      lesson: L('kinematics'),
      calc: { got: () => 60 ** 2 / (2 * 3), want: 600 },
    },
    {
      id: 'k6',
      q: b('วัตถุเริ่มจากหยุดนิ่งด้วยความเร่ง 4 m/s² ในวินาทีที่ 3 (จาก t = 2 s ถึง t = 3 s) เคลื่อนที่ได้กี่เมตร', 'An object starts from rest with an acceleration of 4 m/s². How far does it move during the third second (from t = 2 s to t = 3 s)?'),
      choices: ['18 m', '12 m', '8 m', '10 m'],
      answer: 3,
      explain: b('`s(3) = ½ × 4 × 3² = 18 m` และ `s(2) = ½ × 4 × 2² = 8 m` ดังนั้นในวินาทีที่ 3 ได้ `18 − 8 = 10 m` (18 m คือระยะรวม 3 วินาที)', '`s(3) = ½ × 4 × 3² = 18 m` and `s(2) = ½ × 4 × 2² = 8 m`, so the third second covers `18 − 8 = 10 m`. (18 m is the total for 3 seconds.)'),
      lesson: L('kinematics'),
      calc: { got: () => 0.5 * 4 * 3 ** 2 - 0.5 * 4 * 2 ** 2, want: 10 },
    },
    {
      id: 'k7',
      q: b('ปล่อยก้อนหินจากหยุดนิ่ง ในเวลา 3.0 s ตกได้ระยะเท่าใด (g = 9.8 m/s²)', 'A stone is dropped from rest. How far does it fall in 3.0 s? (g = 9.8 m/s²)'),
      choices: ['29.4 m', '88.2 m', '44.1 m', '14.7 m', NONE],
      answer: 2,
      explain: b('`h = ½gt² = ½ × 9.8 × 3.0² = 44.1 m` (29.4 m คือความเร็ว m/s ณ 3 s, 88.2 m คือลืม ½)', '`h = ½gt² = ½ × 9.8 × 3.0² = 44.1 m`. (29.4 is the speed in m/s at 3 s; 88.2 m forgets the ½.)'),
      lesson: L('kinematics'),
      calc: { got: () => 0.5 * g * 3 ** 2, want: 44.1, tol: 1e-6 },
    },
    {
      id: 'k8',
      q: b('โยนก้อนหินขึ้นตรง ๆ ด้วย 19.6 m/s นานเท่าใดจึงกลับมาถึงจุดโยน (g = 9.8 m/s²)', 'A stone is thrown straight up at 19.6 m/s. How long until it returns to the launch point? (g = 9.8 m/s²)'),
      choices: ['2.0 s', '4.0 s', '1.0 s', '19.6 s'],
      answer: 1,
      explain: b('ขึ้นเป็นบวก s = 0 เมื่อกลับมา: `0 = 19.6t − 4.9t²` ได้ `t = 19.6/4.9 = 4.0 s` (ขึ้น 2.0 s ลง 2.0 s; 2.0 s คือเวลาขึ้นอย่างเดียว)', 'Up positive, s = 0 on return: `0 = 19.6t − 4.9t²`, so `t = 19.6/4.9 = 4.0 s` (2.0 s up, 2.0 s down; 2.0 s is only the way up).'),
      lesson: L('kinematics'),
      calc: { got: () => (2 * 19.6) / g, want: 4 },
    },
    {
      id: 'k9',
      q: b('บอลลูนลอยขึ้นด้วยความเร็วคงที่ 5 m/s แล้วปล่อยถุงทรายทิ้ง ทันทีที่ปล่อย ความเร็วของถุงทรายเป็นอย่างไร', 'A balloon rises at a steady 5 m/s and lets go of a sandbag. Just after release, what is the sandbag\'s velocity?'),
      choices: [b('0', '0'), b('5 m/s ลง', '5 m/s downwards'), b('9.8 m/s ลง', '9.8 m/s downwards'), b('5 m/s ขึ้น', '5 m/s upwards')],
      answer: 3,
      explain: b('ถุงทรายเคลื่อนไปพร้อมบอลลูน ตอนหลุดจึงมีความเร็ว 5 m/s ขึ้น แล้วชะลอด้วย g จนหยุดและตกลง (ความเร่งของมันคือ g ลง ไม่ใช่ความเร็ว)', 'The sandbag was moving with the balloon, so it leaves at 5 m/s upwards, then slows under g, stops and falls. (Its acceleration is g down; that is not its velocity.)'),
      lesson: L('kinematics'),
    },
    {
      id: 'k10',
      q: b('ยิงโพรเจกไทล์จากพื้นราบที่มุม 30° ตกห่าง 50 m ถ้ายิงด้วยอัตราเร็วเท่าเดิมที่มุม 60° จะตกห่างเท่าใด (ไม่คิดแรงต้านอากาศ)', 'A projectile launched from level ground at 30° lands 50 m away. Launched at the same speed at 60°, how far away does it land? (No air resistance.)'),
      choices: ['25 m', '86.6 m', '50 m', '100 m', NONE],
      answer: 2,
      explain: b('`R = u² sin2θ/g`: sin(2 × 30°) = sin60° และ sin(2 × 60°) = sin120° = sin60° เท่ากัน ระยะจึงเท่ากัน 50 m (มุมที่รวมกันได้ 90° ให้ระยะเท่ากัน แต่ 60° ขึ้นสูงกว่าและลอยนานกว่า)', '`R = u² sin2θ/g`: sin(2 × 30°) = sin60° and sin(2 × 60°) = sin120° = sin60°, so the range is the same 50 m. (Angles adding to 90° share a range, but 60° goes higher and stays up longer.)'),
      lesson: L('kinematics'),
      calc: { got: () => (50 * Math.sin(rad(120))) / Math.sin(rad(60)), want: 50, tol: 1e-9 },
    },
    {
      id: 'k11',
      q: b('ยิงลูกบอลจากพื้นราบด้วยอัตราเร็ว 20 m/s ลูกบอลตกพื้นห่าง 20.4 m ต้องยิงที่มุมเท่าใดกับแนวราบ (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)', 'A ball launched from level ground at 20 m/s lands 20.4 m away. At what angle above the horizontal was it launched? (No air resistance; g = 9.8 m/s².)'),
      choices: ['15° or 75°', '30° or 60°', '7.5°', '45°', NONE],
      answer: 0,
      explain: b('กลับสูตรระยะ: `sin2θ = gR/u² = 9.8 × 20.4/400 ≈ 0.50` ได้ `2θ = 30°` หรือ `150°` ดังนั้น `θ = 15°` หรือ `75°` (สองมุมนี้รวมกันได้ 90° จึงให้ระยะเท่ากัน; 30° หรือ 60° คือลืมหารครึ่ง เพราะ 30° คือ 2θ ไม่ใช่ θ)', 'Invert the range formula: `sin2θ = gR/u² = 9.8 × 20.4/400 ≈ 0.50`, so `2θ = 30°` or `150°`, giving `θ = 15°` or `75°`. (The two add to 90°, so they share a range. 30° or 60° forgets to halve: 30° is 2θ, not θ.)'),
      lesson: L('kinematics'),
      calc: { got: () => deg(Math.asin((g * 20.4) / 20 ** 2)) / 2, want: 15, tol: 0.05 },
    },
    {
      id: 'k12',
      q: b('เครื่องบินเร่งอย่างสม่ำเสมอจากหยุดนิ่ง วิ่งได้ 50 m ใน 5.0 s แรก ถ้าเร่งเท่าเดิม ต้องใช้เวลานับจากออกตัวเท่าใดจึงถึง 60 m/s', 'An aircraft accelerates uniformly from rest and covers 50 m in the first 5.0 s. Keeping the same acceleration, how long after starting does it reach 60 m/s?'),
      choices: ['10 s', '15 s', '30 s', '6.0 s', NONE],
      answer: 1,
      explain: b('ขั้นที่ 1 หาความเร่งจากข้อมูลช่วงแรก: `s = ½at²` ได้ `a = 2s/t² = 2 × 50/5.0² = 4.0 m/s²` ขั้นที่ 2 ใช้ความเร่งนั้น: `t = (v − u)/a = 60/4.0 = 15 s` (30 s คือเอา 50/5 = 10 m/s เป็นความเร็วปลาย แล้วได้ a = 2 ซึ่งผิด เพราะ 10 m/s คือความเร็วเฉลี่ย ความเร็วปลายคือ 20 m/s)', 'Step 1, get the acceleration from the first stage: `s = ½at²`, so `a = 2s/t² = 2 × 50/5.0² = 4.0 m/s²`. Step 2, use it: `t = (v − u)/a = 60/4.0 = 15 s`. (30 s takes 50/5 = 10 m/s as the final speed and gets a = 2, which is wrong: 10 m/s is the average speed; the final speed is 20 m/s.)'),
      lesson: L('kinematics'),
      calc: { got: () => 60 / ((2 * 50) / 5 ** 2), want: 15 },
    },
    {
      id: 'k13',
      q: b('รถไฟหน่วงอย่างสม่ำเสมอจาก 20 m/s เหลือ 10 m/s ในระยะ 150 m ถ้าหน่วงเท่าเดิมต่อไป จะวิ่งได้อีกกี่เมตรจึงหยุด', 'A train slows uniformly from 20 m/s to 10 m/s over 150 m. If it keeps the same deceleration, how much farther does it go before stopping?'),
      choices: ['50 m', '150 m', '75 m', '100 m', NONE],
      answer: 0,
      explain: b('ใช้ `v² = u² + 2as` สองรอบ รอบแรกหาความเร่ง: `10² = 20² + 2a(150)` ได้ `a = −300/300 = −1.0 m/s²` รอบสอง: `0 = 10² + 2(−1.0)s` ได้ `s = 50 m` (150 m คือคิดว่าลดความเร็วเท่ากันใช้ระยะเท่ากัน ซึ่งผิด เพราะระยะขึ้นกับ v² ไม่ใช่ v)', 'Use `v² = u² + 2as` twice. First for the acceleration: `10² = 20² + 2a(150)`, so `a = −300/300 = −1.0 m/s²`. Then: `0 = 10² + 2(−1.0)s`, so `s = 50 m`. (150 m assumes an equal drop in speed takes an equal distance, which is wrong: distance depends on v², not v.)'),
      lesson: L('kinematics'),
      calc: { got: () => 10 ** 2 / (2 * ((20 ** 2 - 10 ** 2) / (2 * 150))), want: 50 },
    },
    {
      id: 'k14',
      q: b('บนดวงจันทร์ (g = 1.6 m/s²) นักบินอวกาศโยนก้อนหินขึ้นตรง ๆ ก้อนหินกลับมาถึงมือใน 10 s โยนด้วยอัตราเร็วเท่าใด', 'On the Moon (g = 1.6 m/s²) an astronaut throws a rock straight up and it returns to her hand after 10 s. At what speed was it thrown?'),
      choices: ['16 m/s', '49 m/s', '1.6 m/s', '8.0 m/s', NONE],
      answer: 3,
      explain: b('ขึ้นและลงใช้เวลาเท่ากัน ขึ้น 5.0 s จนความเร็วเป็นศูนย์: `0 = u − gt` ได้ `u = 1.6 × 5.0 = 8.0 m/s` (16 m/s คือใช้เวลาทั้งไปกลับ 10 s, 49 m/s คือใช้ g ของโลก)', 'Up and down take equal times, so it rises for 5.0 s until its speed is zero: `0 = u − gt`, so `u = 1.6 × 5.0 = 8.0 m/s`. (16 m/s uses the full 10 s round trip; 49 m/s uses Earth\'s g.)'),
      lesson: L('kinematics'),
      calc: { got: () => (1.6 * 10) / 2, want: 8 },
    },
  ],
};

// ─── Ch. 3 · Newton's Laws ──────────────────────────────────────────────────

const incline: Lesson = {
  id: 'incline',
  title: b('กฎของนิวตัน แรงเสียดทาน และพื้นเอียง', "Newton's laws, friction and inclines"),
  summary: b(
    'มวลและความเฉื่อย แรงและหน่วยนิวตัน กฎสามข้อของนิวตัน แรงโน้มถ่วงสากล น้ำหนักกับมวล แรงตึงเชือก แรงตั้งฉาก แรงเสียดทานสถิตและจลน์ พื้นเอียง วัตถุผูกเชือก และการวิเคราะห์มิติและหน่วย',
    "Mass and inertia, force and the newton, Newton's three laws, universal gravitation, weight versus mass, tension, the normal force, static and kinetic friction, inclines, connected bodies, and dimensional analysis with units.",
  ),
  minutes: 35,
  weight: b('ข้อสอบ 2025: 3–4 ข้อ', '2025 paper: 3–4 questions'),
  group: PHY.mechanics,
  ref: SCHAUM(3),
  covers: [
    'S3:mass',
    'S3:standard-kilogram',
    'S3:force',
    'S3:net-external-force',
    'S3:the-newton',
    'S3:newton-s-first-law',
    'S3:newton-s-second-law',
    'S3:newton-s-third-law',
    'S3:law-of-universal-gravitation',
    'S3:weight',
    'S3:relation-between-mass-and-weight',
    'S3:tensile-force',
    'S3:friction-force',
    'S3:normal-force',
    'S3:coefficient-of-kinetic-friction',
    'S3:coefficient-of-static-friction',
    'S3:dimensional-analysis',
    'S3:mathematical-operations-with-units',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Mass (m) / inertia', th: 'มวล / ความเฉื่อย' },
        { en: 'Force / net (resultant) force ΣF', th: 'แรง / แรงลัพธ์' },
        { en: 'Newton (N)', th: 'นิวตัน (หน่วยแรง)', note: b('1 N = 1 kg·m/s²', '1 N = 1 kg·m/s²') },
        { en: 'Action and reaction', th: 'แรงกิริยาและแรงปฏิกิริยา' },
        { en: 'Weight (F_W = mg)', th: 'น้ำหนัก', note: b('เป็นแรง หน่วย N ไม่ใช่ kg', 'a force, in N, not kg') },
        { en: 'Universal gravitation', th: 'แรงโน้มถ่วงสากล' },
        { en: 'Tension (F_T)', th: 'แรงตึงเชือก' },
        { en: 'Normal force (N, also written F_N)', th: 'แรงตั้งฉาก (แรงที่พื้นดัน)', note: b('ตั้งฉากกับผิว ไม่จำเป็นต้องเท่ากับ mg', 'perpendicular to the surface, not always mg') },
        { en: 'Static / kinetic friction', th: 'แรงเสียดทานสถิต / จลน์' },
        { en: 'Coefficient of friction (μ_s, μ_k)', th: 'สัมประสิทธิ์ความเสียดทาน' },
        { en: 'Inclined plane', th: 'พื้นเอียง' },
        { en: 'Free-body diagram', th: 'แผนภาพแรงอิสระ' },
        { en: 'Dimensions [M], [L], [T]', th: 'มิติ มวล ความยาว เวลา' },
      ],
    },

    { kind: 'heading', text: b('มวล (Mass) และกิโลกรัมมาตรฐาน (Standard kilogram)', 'Mass and the standard kilogram') },
    {
      kind: 'text',
      body: b(
        '**มวล (mass)** คือ **การวัดความเฉื่อย (inertia)** ของวัตถุ ความเฉื่อยคือแนวโน้มที่วัตถุนิ่งจะอยู่นิ่งต่อไป และวัตถุที่เคลื่อนที่จะเคลื่อนที่ด้วยความเร็วเดิมต่อไป มวลยิ่งมาก ยิ่งเปลี่ยนสภาพการเคลื่อนที่ยาก เช่น เข็นเครื่องบินที่จอดนิ่งยากกว่าเข็นรถเข็นกระเป๋า และหยุดยากกว่าด้วย มักคิดว่ามวลคือ "ปริมาณเนื้อสาร" ด้วย\n\nมวล **ไม่เปลี่ยนตามสถานที่** นักบินอวกาศ 70 kg บนโลก ก็ 70 kg บนดวงจันทร์\n\n**กิโลกรัมมาตรฐาน (standard kilogram)** คือวัตถุอ้างอิงที่นิยามให้มีมวล 1 kg พอดี มวลของสิ่งอื่นหาโดยเทียบกับมัน และ 1 g = 0.001 kg (ตั้งแต่ปี 2019 SI นิยามกิโลกรัมใหม่จากค่าคงที่ของพลังค์แทนแท่งโลหะ แต่ความหมายในการใช้งานเหมือนเดิม) **ในสูตรฟิสิกส์ใช้มวลเป็น kg เสมอ** ถ้าโจทย์ให้กรัมต้องแปลงก่อน',
        '**Mass** is **a measure of an object\'s inertia**. Inertia is the tendency of a body at rest to stay at rest, and of a moving body to keep moving with the same velocity. The more mass, the harder it is to change the motion: a parked aircraft is far harder to push, and to stop, than a baggage trolley. Mass is also thought of as the "amount of matter".\n\nMass **does not change from place to place**: a 70 kg astronaut is 70 kg on the Moon too.\n\nThe **standard kilogram** is the reference defined to have a mass of exactly 1 kg; other masses are found by comparison with it, and 1 g = 0.001 kg. (Since 2019 the SI defines the kilogram from Planck\'s constant instead of a metal cylinder, but nothing changes in practice.) **Formulas always take mass in kg**; convert grams first.',
      ),
    },

    { kind: 'heading', text: b('แรง (Force) แรงลัพธ์ภายนอก (Net external force) และหน่วยนิวตัน', 'Force, net external force and the newton') },
    {
      kind: 'text',
      body: b(
        '**แรง (force)** คือสิ่งที่ทำให้เกิดการเปลี่ยนแปลง ในกลศาสตร์คือ **สิ่งที่เปลี่ยนความเร็วของวัตถุ** แรงเป็นเวกเตอร์ **แรงภายนอก (external force)** คือแรงที่มาจากนอกระบบที่เราพิจารณา\n\n**แรงลัพธ์ภายนอก (net external force)** ทำให้วัตถุเร่งในทิศของแรงลัพธ์ ความเร่ง **แปรผันตรงกับแรง** และ **แปรผกผันกับมวล** (เป็นจริงแม่นยำมากเมื่ออัตราเร็วน้อยกว่าแสงมาก) แรงภายในระบบ เช่น กล่องสองใบดันกันเอง ไม่นับเป็นแรงลัพธ์ภายนอกของทั้งระบบ\n\n**นิวตัน (newton, N)** คือแรงลัพธ์ที่ทำให้มวล 1 kg มีความเร่ง 1 m/s² ดังนั้น `1 N = 1 kg·m/s²` (1 ปอนด์ ≈ 4.45 N)',
        '**Force** is the agent of change; in mechanics it is **what changes an object\'s velocity**. Force is a vector. An **external force** comes from outside the system being considered.\n\nThe **net external force** makes the object accelerate in the direction of that force. The acceleration is **proportional to the force** and **inversely proportional to the mass** (an excellent approximation whenever the speed is far below the speed of light). Forces inside the system, such as two boxes pushing on each other, are not part of the net external force on the whole system.\n\nThe **newton (N)** is the net force that gives a 1 kg mass an acceleration of 1 m/s², so `1 N = 1 kg·m/s²` (1 pound ≈ 4.45 N).',
      ),
    },

    { kind: 'heading', text: b("กฎข้อที่ 1 ของนิวตัน (Newton's First Law)", "Newton's First Law") },
    {
      kind: 'text',
      body: b(
        '**วัตถุที่หยุดนิ่งจะหยุดนิ่งต่อไป และวัตถุที่เคลื่อนที่จะเคลื่อนที่ด้วยความเร็วคงที่ต่อไป ตราบที่ไม่มีแรงภายนอกมากระทำ** แรงจึงเป็น "ผู้เปลี่ยนการเคลื่อนที่" ไม่ใช่ "ผู้รักษาการเคลื่อนที่"\n\nความเข้าใจผิดที่พบบ่อย: "ถ้าไม่มีแรง วัตถุจะหยุด" ผิด ในอวกาศยานที่ดับเครื่องจะลอยไปด้วยความเร็วเดิมตลอดไป บนโลกของที่ไถลแล้วหยุดเพราะมีแรงเสียดทาน\n\nผลที่ตามมา: `ΣF = 0` ⇔ ความเร่งเป็นศูนย์ ⇔ นิ่งหรือความเร็วคงที่ เครื่องบินบินระดับด้วยความเร็วคงที่จึงมีแรงลัพธ์เป็นศูนย์ (แรงยก = น้ำหนัก และแรงขับ = แรงต้าน)',
        '**An object at rest stays at rest, and an object in motion keeps moving with constant velocity, unless an external force acts on it.** Force is the changer of motion, not the keeper of motion.\n\nA common misconception: "with no force, things stop". Wrong. A spacecraft with its engines off coasts at the same velocity for ever; on Earth a sliding box stops because friction acts on it.\n\nConsequence: `ΣF = 0` ⇔ zero acceleration ⇔ at rest or constant velocity. An aircraft cruising level at constant velocity has zero net force (lift = weight and thrust = drag).',
      ),
    },

    { kind: 'heading', text: b("กฎข้อที่ 2 ของนิวตัน (Newton's Second Law)", "Newton's Second Law") },
    {
      kind: 'text',
      body: b(
        'ถ้าแรงลัพธ์ F ที่กระทำต่อมวล m ไม่เป็นศูนย์ วัตถุจะเร่ง **ในทิศของแรงลัพธ์** ด้วย `a = F/m` หรือ `F = ma` (F เป็น N, m เป็น kg, a เป็น m/s²)\n\nเขียนแยกแกนได้ `ΣF_x = ma_x`, `ΣF_y = ma_y` ซึ่งเป็นวิธีที่ใช้จริงทุกข้อ:\n\n- วาด **แผนภาพแรงอิสระ (free-body diagram)** ของวัตถุก้อนเดียว ใส่ทุกแรงที่ "กระทำต่อมัน"\n- เลือกแกน ให้แกนหนึ่งชี้ไปทางที่วัตถุเร่ง (บนพื้นเอียงให้ x ขนานพื้นเอียง)\n- ตั้ง ΣF = ma ในแกนที่เคลื่อนที่ และ ΣF = 0 ในแกนที่ไม่เคลื่อนที่\n\nถ้าโจทย์ให้ **น้ำหนัก** (N) ต้องหามวลก่อน: `m = F_W/g` เช่น วัตถุหนัก 600 N มีมวล `600/9.8 ≈ 61 kg`\n\nกฎข้อ 2 ฉบับเต็มเขียนด้วยโมเมนตัม จะเรียนในบทโมเมนตัม',
        'If the net force F on a mass m is not zero, the object accelerates **in the direction of the net force** with `a = F/m`, or `F = ma` (F in N, m in kg, a in m/s²).\n\nIn components, `ΣF_x = ma_x` and `ΣF_y = ma_y`, which is how every problem is actually solved:\n\n- Draw a **free-body diagram** of one object, with every force acting **on it**.\n- Choose axes with one axis along the acceleration (on an incline, x along the slope).\n- Write ΣF = ma along the motion and ΣF = 0 along the axis with no motion.\n\nIf the question gives a **weight** (in N), find the mass first: `m = F_W/g`. An object weighing 600 N has a mass of `600/9.8 ≈ 61 kg`.\n\nThe full form of the second law uses momentum; it comes in the momentum chapter.',
      ),
    },
    {
      kind: 'formula',
      label: b("กฎข้อ 2 ของนิวตัน", "Newton's second law"),
      expr: 'ΣF = ma   ·   ΣF_x = ma_x   ·   ΣF_y = ma_y',
      vars: [
        { sym: 'ΣF', meaning: b('แรงลัพธ์ภายนอก (N)', 'net external force (N)') },
        { sym: 'm', meaning: b('มวล (kg)', 'mass (kg)') },
        { sym: 'a', meaning: b('ความเร่ง ทิศเดียวกับ ΣF (m/s²)', 'acceleration, along ΣF (m/s²)') },
      ],
    },

    { kind: 'heading', text: b("กฎข้อที่ 3 ของนิวตัน (Newton's Third Law)", "Newton's Third Law") },
    {
      kind: 'text',
      body: b(
        'แรงเกิดจาก **การกระทำระหว่างกัน** จึงมาเป็นคู่เสมอ: **ทุกแรงที่วัตถุหนึ่งกระทำต่ออีกวัตถุหนึ่ง จะมีแรงขนาดเท่ากัน ทิศตรงข้าม กระทำกลับ** เรียกว่า **แรงกิริยาและแรงปฏิกิริยา (action and reaction)**\n\nจุดสำคัญที่ข้อสอบชอบหลอก: แรงคู่นี้ **กระทำต่อวัตถุคนละก้อน** จึง **ไม่หักล้างกัน**\n\n- เครื่องยนต์ไอพ่นดันแก๊สไปข้างหลัง แก๊สดันเครื่องยนต์ (และเครื่องบิน) ไปข้างหน้า\n- ปีกผลักอากาศลง อากาศผลักปีกขึ้น\n- โลกดึงคุณลงด้วยน้ำหนัก mg คุณก็ดึงโลกขึ้นด้วยแรง mg เท่ากัน\n- หนังสือวางบนโต๊ะ: น้ำหนัก (โลกดึงหนังสือ) กับแรงที่โต๊ะดันหนังสือ **ไม่ใช่** คู่กิริยา–ปฏิกิริยา (กระทำต่อหนังสือก้อนเดียวกันทั้งคู่) มันเท่ากันเพราะกฎข้อ 1 ต่างหาก',
        'Forces come from **interactions**, so they always come in pairs: **for each force one body exerts on another, there is an equal and opposite force exerted back**. This is the law of **action and reaction**.\n\nThe point the exam likes to test: the two forces **act on different bodies**, so they **do not cancel**.\n\n- A jet engine pushes exhaust gas backwards; the gas pushes the engine (and aircraft) forwards.\n- A wing pushes air down; the air pushes the wing up.\n- The Earth pulls you down with your weight mg; you pull the Earth up with the same mg.\n- A book on a table: its weight (Earth pulls the book) and the table\'s push on the book are **not** an action–reaction pair (both act on the book). They are equal because of the first law.',
      ),
    },

    { kind: 'heading', text: b('กฎความโน้มถ่วงสากล (Law of universal gravitation)', 'The law of universal gravitation') },
    {
      kind: 'text',
      body: b(
        'มวลสองก้อนดึงดูดกันด้วยแรงขนาดเท่ากัน (เป็นคู่กิริยา–ปฏิกิริยา) สำหรับมวลจุดหรือทรงกลมสม่ำเสมอ แรง **แปรผันตรงกับผลคูณของมวล และแปรผกผันกับระยะห่างยกกำลังสอง** โดย r วัดระหว่าง **จุดศูนย์กลาง**\n\nผลที่ใช้บ่อย:\n\n- ที่ผิวโลก `mg = GMm/R²` จึงได้ `g = GM/R²` ใช้หามวลโลกได้ `M = gR²/G ≈ 5.97 × 10²⁴ kg`\n- ห่างจากศูนย์กลางเป็น 2 เท่า แรงเหลือ 1/4 เท่า: ที่ความสูงเท่ารัศมีโลกเหนือผิว (r = 2R) น้ำหนักเหลือ 1/4\n- ดาวอื่น: `g_planet = g_Earth × (M_p/M_E) ÷ (R_p/R_E)²`',
        'Any two masses attract each other with forces of equal size (an action–reaction pair). For point masses or uniform spheres, the force is **proportional to the product of the masses and inversely proportional to the square of the distance**, with r measured **between centres**.\n\nUseful consequences:\n\n- At Earth\'s surface `mg = GMm/R²`, so `g = GM/R²`, which gives Earth\'s mass: `M = gR²/G ≈ 5.97 × 10²⁴ kg`.\n- Twice as far from the centre, a quarter of the force: one Earth radius above the surface (r = 2R) a body weighs 1/4 as much.\n- Other planets: `g_planet = g_Earth × (M_p/M_E) ÷ (R_p/R_E)²`.',
      ),
    },
    {
      kind: 'formula',
      label: b('แรงโน้มถ่วงสากล', 'Universal gravitation'),
      expr: 'F_G = G m₁m₂ / r²   ·   G = 6.67 × 10⁻¹¹ N·m²/kg²   ·   g = GM/R²',
      vars: [
        { sym: 'm₁, m₂', meaning: b('มวลทั้งสอง (kg)', 'the two masses (kg)') },
        { sym: 'r', meaning: b('ระยะระหว่างจุดศูนย์กลาง (m)', 'distance between centres (m)') },
        { sym: 'M, R', meaning: b('มวลและรัศมีของดาว', 'mass and radius of the planet') },
      ],
    },

    { kind: 'heading', text: b('น้ำหนัก (Weight) และความสัมพันธ์ระหว่างมวลกับน้ำหนัก', 'Weight, and the relation between mass and weight') },
    {
      kind: 'text',
      body: b(
        '**น้ำหนัก (weight, F_W)** คือ **แรงโน้มถ่วงที่ดาวดึงวัตถุลง** หน่วยเป็นนิวตัน (ไม่ใช่กิโลกรัม) วัตถุที่ตกอิสระมีแรงเดียวคือน้ำหนัก และมีความเร่ง g ดังนั้นจาก F = ma ได้ `F_W = mg` มวล 1.00 kg จึงหนัก 9.8 N บนผิวโลก\n\nมวลคงที่ แต่น้ำหนักขึ้นกับ g: นักบินอวกาศ 60 kg หนัก `60 × 9.8 = 588 N` บนโลก และ `60 × 1.6 = 96 N` บนดวงจันทร์ (มวลยัง 60 kg) เครื่องชั่งวัดค่าต่างไปเล็กน้อยตามสถานที่ เพราะโลกไม่กลมสม่ำเสมอและหมุนรอบตัวเอง\n\nในลิฟต์ เครื่องชั่งอ่านค่า **แรงตั้งฉาก N** ไม่ใช่ mg: เร่งขึ้น `N = m(g + a)` (รู้สึกหนักขึ้น) เร่งลง `N = m(g − a)` และตกอิสระ `N = 0` (รู้สึกไร้น้ำหนัก)',
        '**Weight (F_W)** is **the gravitational force pulling an object down**, measured in newtons (not kilograms). A freely falling object feels only its weight and accelerates at g, so F = ma gives `F_W = mg`. A 1.00 kg mass weighs 9.8 N at Earth\'s surface.\n\nMass is fixed but weight depends on g: a 60 kg astronaut weighs `60 × 9.8 = 588 N` on Earth and `60 × 1.6 = 96 N` on the Moon (still 60 kg). Scales read slightly differently from place to place because the Earth is not a perfect uniform sphere and it spins.\n\nIn a lift, a scale reads the **normal force N**, not mg: accelerating up `N = m(g + a)` (you feel heavier), accelerating down `N = m(g − a)`, and in free fall `N = 0` (weightless).',
      ),
    },
    {
      kind: 'formula',
      label: b('น้ำหนัก', 'Weight'),
      expr: 'F_W = mg   {(N = kg × m/s²)}',
      vars: [
        { sym: 'm', meaning: b('มวล (kg) เท่าเดิมทุกที่', 'mass (kg), the same everywhere') },
        { sym: 'g', meaning: b('ความเร่งโน้มถ่วงของสถานที่นั้น (โลก 9.8, ดวงจันทร์ 1.6 m/s²)', 'local gravitational acceleration (Earth 9.8, Moon 1.6 m/s²)') },
      ],
    },

    { kind: 'heading', text: b('แรงตึงเชือก (Tensile force)', 'The tensile force') },
    {
      kind: 'text',
      body: b(
        '**แรงดึง (tensile force)** ที่กระทำต่อเชือก โซ่ หรือเอ็น คือแรงที่พยายามยืดมัน ขนาดของมันเรียกว่า **แรงตึง (tension, F_T)** เชือกดึงวัตถุ **ตามแนวเชือก ออกจากวัตถุ** เสมอ (เชือกดันไม่ได้)\n\nเชือกเบา (ไม่คิดมวล) ผ่านรอกลื่น (ไม่มีแรงเสียดทาน) **ตึงเท่ากันทั้งเส้น**\n\nเชือกแขวนวัตถุมวล m ในแนวดิ่ง (ขึ้นเป็นบวก): `F_T − mg = ma`\n\n- นิ่งหรือความเร็วคงที่: `F_T = mg`\n- เร่งขึ้น: `F_T = m(g + a)` มากกว่าน้ำหนัก\n- เร่งลง: `F_T = m(g − a)` น้อยกว่าน้ำหนัก ถ้าตกอิสระ (a = g) `F_T = 0`\n\nใช้หา "เชือกรับได้ไม่เกินเท่าไร" เช่น คนโรยตัวลงด้วยเชือกที่รับได้น้อยกว่าน้ำหนักตัว ต้องลงด้วยความเร่งอย่างน้อย `a = (mg − F_T,max)/m`',
        'The **tensile force** on a rope, chain or tendon is the force trying to stretch it; its size is the **tension (F_T)**. A rope always pulls **along itself, away from the object** (a rope cannot push).\n\nA light (massless) rope over a smooth (frictionless) pulley has **the same tension all along**.\n\nA rope holding mass m vertically (up positive): `F_T − mg = ma`.\n\n- At rest or constant velocity: `F_T = mg`.\n- Accelerating up: `F_T = m(g + a)`, more than the weight.\n- Accelerating down: `F_T = m(g − a)`, less than the weight; in free fall (a = g), `F_T = 0`.\n\nThis answers "how strong must the rope be": someone sliding down a rope weaker than their weight must go down with at least `a = (mg − F_T,max)/m`.',
      ),
    },

    { kind: 'heading', text: b('แรงตั้งฉาก (Normal force)', 'The normal force') },
    {
      kind: 'text',
      body: b(
        '**แรงตั้งฉาก (normal force, N หรือเขียน F_N)** คือองค์ประกอบของแรงที่พื้นผิวดันวัตถุ **ในทิศตั้งฉากกับผิว** พื้นดันกลับเท่าที่จำเป็นเพื่อไม่ให้วัตถุจมลงไป ดังนั้น **N ไม่ได้เท่ากับ mg เสมอ** หาได้จาก ΣF = 0 ในแนวตั้งฉากผิว:\n\n- พื้นราบ ไม่มีแรงอื่นแนวดิ่ง: `N = mg`\n- ดึงขึ้นทำมุม α เหนือแนวราบ: `N = mg − F sinα` (แรงดึงช่วยยก พื้นดันน้อยลง)\n- ดันกดลงทำมุม α ใต้แนวราบ: `N = mg + F sinα`\n- พื้นเอียงมุม θ: `N = mg cosθ`\n- ในลิฟต์ที่เร่งขึ้น: `N = m(g + a)`\n\nN สำคัญเพราะ **แรงเสียดทานขึ้นกับ N ไม่ใช่ mg**',
        'The **normal force (N, also written F_N)** is the component of a surface\'s push on an object **perpendicular to the surface**. The surface pushes back exactly as hard as needed to stop the object sinking in, so **N is not always mg**. Find it from ΣF = 0 perpendicular to the surface:\n\n- level floor, no other vertical forces: `N = mg`\n- pulled at angle α above the horizontal: `N = mg − F sinα` (the pull helps lift, so the floor pushes less)\n- pushed down at angle α below the horizontal: `N = mg + F sinα`\n- incline at angle θ: `N = mg cosθ`\n- in a lift accelerating up: `N = m(g + a)`\n\nN matters because **friction depends on N, not on mg**.',
      ),
    },

    { kind: 'heading', text: b('แรงเสียดทาน (Friction force) และสัมประสิทธิ์ความเสียดทาน', 'The friction force and the coefficients of friction') },
    {
      kind: 'text',
      body: b(
        '**แรงเสียดทาน (friction force, f หรือเขียน F_f)** เป็นแรงที่ขนานกับผิวสัมผัส ต้านการไถล โดยชี้ **สวนทางกับการเคลื่อนที่ หรือการเคลื่อนที่ที่กำลังจะเกิด** วัตถุจะเริ่มไถลก็ต่อเมื่อแรงที่ใช้มากกว่าแรงเสียดทานสถิตสูงสุด\n\n**แรงเสียดทานสถิต (static friction)** เกิดตอนวัตถุยังไม่ไถล มัน **ปรับขนาดเองได้** ตั้งแต่ 0 ถึงค่าสูงสุด `μ_s N` เพื่อให้วัตถุนิ่ง ดันกล่องเบา ๆ 30 N แล้วกล่องไม่ขยับ แรงเสียดทานก็เป็น 30 N พอดี ไม่ใช่ μ_s N\n\n**สัมประสิทธิ์ความเสียดทานสถิต (μ_s)** นิยามตอนที่วัตถุ **กำลังจะไถลพอดี**: `μ_s = f_s,max/N`\n\n**สัมประสิทธิ์ความเสียดทานจลน์ (μ_k)** นิยามตอนที่ผิวหนึ่ง **ไถลบนอีกผิวด้วยอัตราเร็วคงที่**: `μ_k = f_k/N` ระหว่างไถล แรงเสียดทานจลน์ `= μ_k N` คงที่ (ประมาณว่าไม่ขึ้นกับอัตราเร็วและพื้นที่สัมผัส)\n\nโดยทั่วไป **μ_s > μ_k** เริ่มดันให้ขยับยากกว่าดันให้ไถลต่อ μ ไม่มีหน่วย\n\nเคล็ดลับ: วางนิ่งบนพื้นเอียงแล้วค่อย ๆ เพิ่มมุมจนเริ่มไถลที่มุม θ_c จะได้ `μ_s = tan θ_c` และถ้าไถลลงด้วยความเร็วคงที่ที่มุม θ ได้ `μ_k = tanθ`',
        'The **friction force (f, also written F_f)** acts parallel to the surface and resists sliding, pointing **against the motion, or against the motion that is about to happen**. An object starts to slide only when the applied force exceeds the maximum static friction.\n\n**Static friction** acts while nothing slides. It **adjusts itself** anywhere from 0 up to a maximum of `μ_s N` to keep the object still. Push a box gently with 30 N and it does not move: friction is exactly 30 N, not μ_s N.\n\nThe **coefficient of static friction (μ_s)** is defined when the object is **just on the verge of sliding**: `μ_s = f_s,max/N`.\n\nThe **coefficient of kinetic friction (μ_k)** is defined when one surface **slides across another at constant speed**: `μ_k = f_k/N`. While sliding, kinetic friction `= μ_k N` stays constant (roughly independent of speed and contact area).\n\nUsually **μ_s > μ_k**: it is harder to start something moving than to keep it sliding. μ has no unit.\n\nTrick: tilt an incline until a resting block just starts to slide at θ_c, and `μ_s = tan θ_c`; if a block slides down at constant speed at angle θ, `μ_k = tanθ`.',
      ),
    },
    {
      kind: 'formula',
      label: b('แรงเสียดทาน', 'Friction'),
      expr: 'f_s ≤ μ_s N   ·   f_s,max = μ_s N   ·   f_k = μ_k N   ·   μ_s = tan θ_c',
      vars: [
        { sym: 'N', meaning: b('แรงตั้งฉาก (N) หาจาก ΣF = 0 แนวตั้งฉากผิว', 'normal force (N), from ΣF = 0 perpendicular to the surface') },
        { sym: 'μ_s, μ_k', meaning: b('สัมประสิทธิ์ความเสียดทานสถิตและจลน์ (ไม่มีหน่วย)', 'static and kinetic coefficients (no unit)') },
        { sym: 'θ_c', meaning: b('มุมพื้นเอียงที่วัตถุเริ่มไถล', 'incline angle at which sliding begins') },
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-friction',
      caption: b(
        'ค่อย ๆ เพิ่มแรงดึง F: จุดสีน้ำเงินบนกราฟไต่ขึ้นตามเส้นสถิต (แรงเสียดทานเท่ากับแรงดึง) จนถึง μ_s N แล้วตกลงมาเป็น μ_k N กล่องเริ่มไถล ลองดึงเฉียงขึ้น (α บวก) N ลดลง แรงเสียดทานลดลงด้วย',
        'Raise the pull F slowly: the blue dot climbs the static line (friction equals the pull) up to μ_s N, then drops to μ_k N and the box slides. Try pulling upwards (positive α): N falls, and so does friction.',
      ),
    },

    { kind: 'heading', text: b('พื้นเอียง: รวมทุกอย่างเข้าด้วยกัน', 'Inclines: putting it all together') },
    {
      kind: 'text',
      body: b(
        'น้ำหนัก `mg` ชี้ลงตรง ๆ แต่วัตถุเคลื่อนได้แค่ตามพื้นเอียง เราจึงหมุนแกนให้ x ขนานพื้นเอียง แล้วแตก mg เป็นสองส่วน (มุมระหว่าง mg กับแนวตั้งฉากพื้นเอียงเท่ากับ θ):\n\n- ตามพื้นเอียง (ดึงลง): `mg sinθ`\n- ตั้งฉากพื้น (กดลงพื้น): `mg cosθ` พื้นดันกลับ `N = mg cosθ`\n\nกรณีที่ต้องรู้:\n\n- ลื่น ไถลลง: `a = g sinθ` (มวลตัดกันหมด)\n- มีแรงเสียดทาน ไถลลง: `a = g(sinθ − μ_k cosθ)`\n- ดึงขึ้นด้วยแรง P ขนานพื้นเอียง และกำลังเคลื่อนขึ้น: `P − mg sinθ − μ_k mg cosθ = ma`\n- ดันขึ้นด้วยความเร็วคงที่ (a = 0): `P = mg(sinθ + μ_k cosθ)` แรงเสียดทานชี้ลงตามพื้นเอียง\n- แรงขนานพื้นเอียงที่ **น้อยที่สุด** ที่กันไม่ให้วัตถุไถลลง: วัตถุจวนไถลลง แรงเสียดทานสถิตสูงสุดชี้ขึ้นช่วยรับ `P = mg(sinθ − μ_s cosθ)` (ถ้าค่านี้ติดลบ แปลว่าแรงเสียดทานอย่างเดียวก็ถือไว้ได้ ไม่ต้องดันเลย)\n- ดันด้วยแรงแนวราบ F: แตก F เป็น `F cosθ` ตามพื้นเอียง และ `F sinθ` กดเข้าพื้น (N เพิ่มเป็น `mg cosθ + F sinθ`)\n\nก่อนใส่ทิศแรงเสียดทาน ให้ถามว่า **ถ้าไม่มีแรงเสียดทาน วัตถุจะไปทางไหน** แล้วให้ f ชี้สวนทางนั้น',
        'Weight `mg` points straight down, but the block can only move along the slope. So turn the axes, x along the slope, and split mg in two (the angle between mg and the perpendicular to the slope equals θ):\n\n- along the slope (pulling down): `mg sinθ`\n- into the surface: `mg cosθ`, so the surface pushes back with `N = mg cosθ`\n\nCases to know:\n\n- frictionless, sliding down: `a = g sinθ` (mass cancels)\n- with friction, sliding down: `a = g(sinθ − μ_k cosθ)`\n- pulled up the slope by P parallel to it, while moving up: `P − mg sinθ − μ_k mg cosθ = ma`\n- pushed up at constant speed (a = 0): `P = mg(sinθ + μ_k cosθ)`, with friction pointing down the slope\n- the **smallest** force parallel to the slope that stops the block sliding down: the block is on the verge of sliding down, so maximum static friction points up and helps, `P = mg(sinθ − μ_s cosθ)` (if this comes out negative, friction alone holds the block and no push is needed)\n- pushed by a horizontal force F: split F into `F cosθ` along the slope and `F sinθ` into it (N grows to `mg cosθ + F sinθ`)\n\nBefore drawing friction, ask **which way the block would go without friction**, then point f the other way.',
      ),
    },
    {
      kind: 'formula',
      label: b('สูตรหลักบนพื้นเอียง (x ขนานพื้นเอียง)', 'The incline formulas (x along the slope)'),
      expr: 'N = mg cosθ   ·   ΣF_x = P − mg sinθ − f = ma   ·   a(frictionless) = g sinθ',
      vars: [
        { sym: 'P', meaning: b('แรงดึงขึ้นตามพื้นเอียง (N)', 'pull up the slope (N)') },
        { sym: 'mg sinθ', meaning: b('แรงโน้มถ่วงตามแนวพื้นเอียง', 'gravity along the slope') },
        { sym: 'f', meaning: b('แรงเสียดทาน ทิศสวนการเคลื่อนที่', 'friction, against the motion') },
      ],
    },
    {
      kind: 'figure',
      id: 'incline',
      params: { angle: 30, mass: 15, pull: 50, friction: 10 },
      caption: b(
        'รูปนี้ใช้ g = 10 m/s² ค่าเริ่มต้นตรงกับโจทย์ปี 2025: มวล 15 kg มุม 30° แรงดึง 50 N แรงเสียดทาน 10 N ลองเพิ่ม P จนวัตถุเปลี่ยนจากไถลลงเป็นไถลขึ้น สังเกตว่าแรงเสียดทานกลับทิศตาม',
        'This figure uses g = 10 m/s². It starts at the 2025 question: 15 kg, 30°, 50 N pull, 10 N friction. Raise P until the block switches from sliding down to sliding up, and watch friction flip direction.',
      ),
    },

    { kind: 'heading', text: b('วัตถุที่ผูกเชือกเดียวกัน (connected bodies)', 'Connected bodies') },
    {
      kind: 'text',
      body: b(
        'วัตถุหลายก้อนที่ผูกด้วยเชือกที่ไม่ยืด มี **ความเร่งขนาดเท่ากัน** และเชือกเบาผ่านรอกลื่นมี **แรงตึงเท่ากันทั้งเส้น** วิธีทำ: ให้ทิศที่ระบบเคลื่อนเป็นบวกสำหรับทุกก้อน แล้วเขียน ΣF = ma ทีละก้อน จากนั้นบวกสมการ แรงตึงจะตัดกัน\n\nทางลัด: มองทั้งระบบเป็นก้อนเดียว `a = (แรงที่ขับเคลื่อน − แรงต้าน) / (มวลรวม)` แล้วแยกก้อนเดียวออกมาหาแรงตึงหรือแรงที่ก้อนดันกัน\n\n- **เครื่องแอตวูด (Atwood machine):** m₁ กับ m₂ ห้อยสองข้างรอก `a = (m₂ − m₁)g/(m₁ + m₂)` และ `F_T = 2m₁m₂g/(m₁ + m₂)`\n- **ก้อนบนโต๊ะ (มีแรงเสียดทาน) + ก้อนห้อย:** `a = (m_B − μm_A)g/(m_A + m_B)` ถ้า m_B·g ไม่เกินแรงเสียดทานสถิตสูงสุด ระบบไม่ขยับ\n- **กล่องสองใบติดกันถูกดัน:** หา a จากทั้งระบบ แล้วแรงที่ใบหน้าดันใบหลังคือแรงที่ทำให้ใบหลัง **ใบเดียว** เร่งได้\n- **ก้อนซ้อนกัน:** ก้อนบน m₁ วางบนก้อนล่าง m₂ ก้อนบนกดก้อนล่างด้วย m₁g (กฎข้อ 3) พื้นจึงดันก้อนล่างด้วย `N = (m₁ + m₂)g` และแรงเสียดทานระหว่างก้อนล่างกับพื้นคือ `μ(m₁ + m₂)g` ไม่ใช่ μm₂g\n- **รอกเคลื่อนที่:** ก้อนที่แขวนรอกเคลื่อนที่ได้แรงขึ้น 2F_T และเคลื่อนที่ได้ครึ่งหนึ่งของปลายเชือก ถ้านิ่ง ดึงปลายเชือกด้วยแรงเพียงครึ่งหนึ่งของน้ำหนักก้อน (F_T = F_W/2)',
        'Bodies tied by a rope that does not stretch share **the same size of acceleration**, and a light rope over a smooth pulley has **the same tension everywhere**. Method: take the direction the system moves as positive for every body, write ΣF = ma for each, then add the equations so the tension cancels.\n\nShortcut: treat the whole system as one body, `a = (driving force − resisting force) / (total mass)`, then isolate one body to get a tension or contact force.\n\n- **Atwood machine:** m₁ and m₂ hang either side of a pulley: `a = (m₂ − m₁)g/(m₁ + m₂)` and `F_T = 2m₁m₂g/(m₁ + m₂)`.\n- **Block on a table (with friction) + hanging block:** `a = (m_B − μm_A)g/(m_A + m_B)`. If m_B·g does not exceed the maximum static friction, nothing moves.\n- **Two touching boxes pushed together:** get a from the whole system; the push of the front box on the back box is the force that accelerates the back box **alone**.\n- **Stacked blocks:** block m₁ sits on block m₂. The top block presses on the bottom one with m₁g (third law), so the floor pushes the bottom block with `N = (m₁ + m₂)g`, and the floor friction on the bottom block is `μ(m₁ + m₂)g`, not μm₂g.\n- **Movable pulley:** a load hung from a movable pulley gets 2F_T upwards and moves half as far as the free end of the rope. At rest, you pull the free end with only half the load\'s weight (F_T = F_W/2).',
      ),
    },
    {
      kind: 'formula',
      label: b('ระบบที่ผูกเชือกเดียวกัน', 'Connected systems'),
      expr: 'Atwood: a = (m₂ − m₁)g/(m₁ + m₂), F_T = 2m₁m₂g/(m₁ + m₂)   ·   table: a = (m_B − μm_A)g/(m_A + m_B)',
      vars: [
        { sym: 'm₁, m₂', meaning: b('มวลสองข้างรอก (m₂ หนักกว่า)', 'masses either side of the pulley (m₂ heavier)') },
        { sym: 'm_A, m_B', meaning: b('มวลบนโต๊ะ / มวลที่ห้อย', 'mass on the table / hanging mass') },
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-connected',
      caption: b(
        'ลองเพิ่ม μ จนแรงเสียดทานมากกว่าน้ำหนักก้อนห้อย ระบบจะหยุดนิ่ง แล้วสลับเป็นเครื่องแอตวูด: ตั้งมวลเท่ากัน ความเร่งเป็นศูนย์ และแรงตึงเท่ากับน้ำหนักแต่ละก้อนพอดี',
        'Raise μ until friction beats the weight of the hanging block and the system stays put. Then switch to the Atwood machine: equal masses give zero acceleration and a tension equal to each weight.',
      ),
    },

    { kind: 'heading', text: b('การวิเคราะห์มิติ (Dimensional analysis)', 'Dimensional analysis') },
    {
      kind: 'text',
      body: b(
        'ปริมาณทางกลทุกตัวเขียนได้ด้วย **มิติพื้นฐานสามตัว: ความยาว [L] มวล [M] และเวลา [T]**\n\n- ความเร็ว = ความยาว/เวลา → `{[LT⁻¹]}`\n- ความเร่ง → `{[LT⁻²]}`\n- ปริมาตร → `{[L³]}`\n- แรง = มวล × ความเร่ง → `{[MLT⁻²]}`\n\nกฎทอง: **ทุกพจน์ในสมการต้องมีมิติเดียวกัน** เช่น `s = ut + ½at²`: `{[L]} = {[LT⁻¹][T]} + {[LT⁻²][T²]} = {[L]} + {[L]}` ถูกต้อง ตัวเลข ½ ไม่มีมิติ ใช้ตรวจสูตรที่จำมาได้ว่าผิดหรือไม่ บวกปริมาตร [L³] กับพื้นที่ [L²] ไม่ได้ หรือลบแรงด้วยความเร็วไม่ได้ (แต่ระวัง: มิติถูกไม่ได้รับประกันว่าตัวเลขคงที่ถูก)',
        'Every mechanical quantity can be written with **three fundamental dimensions: length [L], mass [M] and time [T]**.\n\n- velocity = length/time → `{[LT⁻¹]}`\n- acceleration → `{[LT⁻²]}`\n- volume → `{[L³]}`\n- force = mass × acceleration → `{[MLT⁻²]}`\n\nThe golden rule: **every term in an equation must have the same dimensions**. For `s = ut + ½at²`: `{[L]} = {[LT⁻¹][T]} + {[LT⁻²][T²]} = {[L]} + {[L]}`, so it checks out; the ½ has no dimension. Use this to test a half-remembered formula. You cannot add a volume [L³] to an area [L²], or subtract a velocity from a force. (Careful: correct dimensions do not guarantee the numerical constants are right.)',
      ),
    },
    {
      kind: 'formula',
      label: b('มิติที่ใช้บ่อย', 'Common dimensions'),
      expr: 'v → {[LT⁻¹]}   ·   a → {[LT⁻²]}   ·   F → {[MLT⁻²]}   ·   V → {[L³]}',
      vars: [{ sym: '{[M], [L], [T]}', meaning: b('มวล ความยาว เวลา', 'mass, length, time') }],
    },

    { kind: 'heading', text: b('การคำนวณที่มีหน่วย (Mathematical operations with units)', 'Mathematical operations with units') },
    {
      kind: 'text',
      body: b(
        'ในการคำนวณทุกครั้ง **หน่วยต้องเดินตามตัวเลขไปด้วย** และถูกดำเนินการแบบเดียวกับตัวเลข\n\n- **บวกลบได้เฉพาะหน่วยเดียวกัน:** `6 m² + 2 m² = 8 m²` แต่ 5 m กับ 8 cm ต้องแปลงเป็นหน่วยเดียวกันก่อน (5.08 m)\n- **คูณหารได้ทุกหน่วย** และหน่วยคูณ ตัด ยกกำลังเหมือนพีชคณิต: `5 cm × 2 cm² = 10 cm³`, `2 m³ × 1500 kg/m³ = 3000 kg`, `2 s × 3 km/s² = 6 km/s`, `15 g ÷ (3 g/cm³) = 5 cm³`\n\nถ้าหน่วยของคำตอบไม่ใช่หน่วยของสิ่งที่โจทย์ถาม แปลว่าตั้งสมการผิด วิธีนี้ช่วยตัดช้อยส์ได้เร็วมาก',
        'In every calculation **the units travel with the numbers** and undergo the same operations.\n\n- **Add or subtract only like units:** `6 m² + 2 m² = 8 m²`, but 5 m and 8 cm must first be put in the same unit (5.08 m).\n- **Multiply or divide any units**, and units multiply, cancel and square like algebra: `5 cm × 2 cm² = 10 cm³`, `2 m³ × 1500 kg/m³ = 3000 kg`, `2 s × 3 km/s² = 6 km/s`, `15 g ÷ (3 g/cm³) = 5 cm³`.\n\nIf the units of your answer are not the units of what was asked, the set-up is wrong. This is a very quick way to eliminate choices.',
      ),
    },

    // Worked examples
    {
      kind: 'example',
      from: 'SPTG 2025 · Q29',
      q: b(
        'วัตถุมวล 15 kg วางบนพื้นเอียง 30° มีแรงเสียดทาน 10 N ต้านการเคลื่อนที่ และมีแรง 50 N ดึงขึ้นตามพื้นเอียง แรงลัพธ์มีขนาดเท่าใด (g = 10 m/s²)',
        'A 15 kg object is on a 30° slope. Friction of 10 N opposes the motion, and a 50 N force pulls up the slope. What is the size of the net force? (g = 10 m/s²)',
      ),
      choices: ['32 N', '12 N', '15 N', '25 N', NONE],
      answer: 2,
      steps: [
        b('แรงตามพื้นเอียงจากน้ำหนัก: `mg sinθ = 15 × 10 × 0.5 = 75 N` (ชี้ลง)', 'Gravity along the slope: `mg sinθ = 15 × 10 × 0.5 = 75 N` (down).'),
        b('เทียบกับแรงดึง 50 N ขึ้น: 75 > 50 ถ้าไม่มีแรงเสียดทาน วัตถุจะไถล **ลง** ดังนั้นแรงเสียดทาน 10 N ชี้ **ขึ้น**', 'Compare with the 50 N pull up: 75 > 50, so without friction the block slides **down**. Friction (10 N) therefore points **up**.'),
        b('แรงลัพธ์ (ลง): `75 − 50 − 10 = 15 N` ตอบ C (ถ้าใส่แรงเสียดทานผิดทางจะได้ 35 N)', 'Net force (down): `75 − 50 − 10 = 15 N`. Answer C. (Friction drawn the wrong way would give 35 N.)'),
      ],
      calc: { got: () => 15 * 10 * Math.sin(rad(30)) - 50 - 10, want: 15, tol: 1e-9 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q50',
      q: b(
        'ปล่อยวัตถุจากหยุดนิ่งบนพื้นเอียงลื่น (ไม่มีแรงเสียดทาน) ทำมุม π/6 rad นาน 3 วินาที อัตราเร็วสุดท้ายเท่าใด (g = 9.81 m/s²)',
        'An object is released from rest on a frictionless slope at π/6 rad and slides for 3 s. What is its final speed? (g = 9.81 m/s²)',
      ),
      choices: ['9.81 m/s', '12.00 m/s', '14.72 m/s', '16.35 m/s', NONE],
      answer: 2,
      steps: [
        b('π/6 rad = 30° ไม่มีแรงเสียดทาน: `ma = mg sinθ` ได้ `a = g sinθ = 9.81 × 0.5 = 4.905 m/s²` (มวลตัดกันหมด)', 'π/6 rad = 30°. With no friction `ma = mg sinθ`, so `a = g sinθ = 9.81 × 0.5 = 4.905 m/s²` (mass cancels).'),
        b('เริ่มจากหยุดนิ่ง: `v = u + at = 0 + 4.905 × 3 = 14.715 ≈ 14.72 m/s` ตอบ C', 'From rest: `v = u + at = 0 + 4.905 × 3 = 14.715 ≈ 14.72 m/s`. Answer C.'),
      ],
      calc: { got: () => 9.81 * Math.sin(Math.PI / 6) * 3, want: 14.72, tol: 0.01 },
    },
    {
      kind: 'example',
      q: b(
        'นักบินมวล 75 kg ยืนบนเครื่องชั่งในลิฟต์ที่กำลังเร่งขึ้นด้วย 1.2 m/s² เครื่องชั่งอ่านค่าเท่าใด (g = 9.8 m/s²)',
        'A 75 kg pilot stands on a scale in a lift accelerating upwards at 1.2 m/s². What does the scale read? (g = 9.8 m/s²)',
      ),
      choices: ['735 N', '825 N', '645 N', '90 N', NONE],
      answer: 1,
      steps: [
        b('แผนภาพแรงของนักบิน: N ขึ้น (เครื่องชั่งดัน) และ mg ลง ให้ขึ้นเป็นบวก', 'Free-body diagram of the pilot: N up (the scale\'s push) and mg down. Take up as positive.'),
        b('`N − mg = ma` ได้ `N = m(g + a) = 75 × (9.8 + 1.2) = 75 × 11.0 = 825 N`', '`N − mg = ma`, so `N = m(g + a) = 75 × (9.8 + 1.2) = 75 × 11.0 = 825 N`.'),
        b('เครื่องชั่งอ่านแรง N จึงได้ 825 N มากกว่าน้ำหนักจริง 735 N ตอบ B (645 N คือกรณีเร่งลง, 90 N คือแรงลัพธ์ ma ไม่ใช่ค่าที่เครื่องชั่งอ่าน)', 'The scale reads N, so 825 N, more than the true weight of 735 N. Answer B. (645 N is the accelerating-down case; 90 N is the net force ma, not the scale reading.)'),
      ],
      calc: { got: () => 75 * (g + 1.2), want: 825, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: b(
        'ลากลังสินค้ามวล 40 kg บนพื้นราบด้วยเชือกแรง 200 N ทำมุม 30° เหนือแนวราบ สัมประสิทธิ์ความเสียดทานจลน์ 0.25 ความเร่งของลังเท่าใด (g = 9.8 m/s²)',
        'A 40 kg cargo crate is dragged across a level floor by a rope pulling with 200 N at 30° above the horizontal. μ_k = 0.25. What is the crate\'s acceleration? (g = 9.8 m/s²)',
      ),
      choices: ['2.51 m/s²', '1.88 m/s²', '4.33 m/s²', '5.00 m/s²', NONE],
      answer: 0,
      steps: [
        b('แตกแรงดึง: แนวราบ `200 cos30° = 173.2 N` แนวดิ่ง `200 sin30° = 100 N` (ช่วยยก)', 'Split the pull: horizontal `200 cos30° = 173.2 N`, vertical `200 sin30° = 100 N` (helps lift).'),
        b('แนวดิ่งไม่เคลื่อนที่: `N + 100 − 40 × 9.8 = 0` ได้ `N = 392 − 100 = 292 N` แรงเสียดทาน `f = 0.25 × 292 = 73.0 N`', 'No vertical motion: `N + 100 − 40 × 9.8 = 0`, so `N = 392 − 100 = 292 N`, and friction `f = 0.25 × 292 = 73.0 N`.'),
        b('แนวราบ: `a = (173.2 − 73.0)/40 = 100.2/40 ≈ 2.51 m/s²` ตอบ A (1.88 m/s² คือใช้ N = mg ซึ่งผิดเมื่อดึงเฉียง)', 'Horizontally: `a = (173.2 − 73.0)/40 = 100.2/40 ≈ 2.51 m/s²`. Answer A. (1.88 m/s² uses N = mg, which is wrong for an angled pull.)'),
      ],
      calc: {
        got: () => (200 * Math.cos(rad(30)) - 0.25 * (40 * g - 200 * Math.sin(rad(30)))) / 40,
        want: 2.51,
        tol: 0.006,
      },
    },
    {
      kind: 'example',
      q: b(
        'รถเข็นสินค้ามวล 6.0 kg อยู่บนโต๊ะ (μ_k = 0.20) ผูกเชือกผ่านรอกลื่นที่ขอบโต๊ะไปยังก้อนน้ำหนักมวล 4.0 kg ที่ห้อยอยู่ ความเร่งของระบบเท่าใด (g = 9.8 m/s²)',
        'A 6.0 kg cart on a table (μ_k = 0.20) is tied by a rope over a smooth pulley at the table edge to a hanging 4.0 kg mass. What is the acceleration of the system? (g = 9.8 m/s²)',
      ),
      choices: ['3.92 m/s²', '6.86 m/s²', '9.80 m/s²', '2.74 m/s²', NONE],
      answer: 3,
      steps: [
        b('แรงขับเคลื่อน = น้ำหนักก้อนห้อย `4.0 × 9.8 = 39.2 N` แรงต้าน = แรงเสียดทานบนรถเข็น `0.20 × 6.0 × 9.8 = 11.76 N`', 'Driving force = weight of the hanging mass `4.0 × 9.8 = 39.2 N`; resisting force = friction on the cart `0.20 × 6.0 × 9.8 = 11.76 N`.'),
        b('ทั้งระบบเร่งด้วยกัน มวลรวม 10.0 kg: `a = (39.2 − 11.76)/10.0 = 2.744 ≈ 2.74 m/s²`', 'The whole system accelerates together, total mass 10.0 kg: `a = (39.2 − 11.76)/10.0 = 2.744 ≈ 2.74 m/s²`.'),
        b('แรงตึง (จากก้อนห้อย): `F_T = 4.0 × (9.8 − 2.744) ≈ 28.2 N` น้อยกว่าน้ำหนักก้อนห้อย ถูกต้อง ตอบ D (3.92 m/s² คือลืมแรงเสียดทาน, 6.86 m/s² คือหารด้วยมวลก้อนห้อยอย่างเดียว)', 'Tension (from the hanging mass): `F_T = 4.0 × (9.8 − 2.744) ≈ 28.2 N`, less than its weight, as it must be. Answer D. (3.92 m/s² forgets friction; 6.86 m/s² divides by the hanging mass only.)'),
      ],
      calc: { got: () => (4 * g - 0.2 * 6 * g) / (6 + 4), want: 2.74, tol: 0.005 },
    },
    {
      kind: 'example',
      q: b(
        'กล่อง A มวล 4.0 kg และกล่อง B มวล 2.0 kg วางชิดกันบนพื้นลื่น ออกแรงแนวราบ 60 N ดันกล่อง A ซึ่งดันกล่อง B ไปข้างหน้า กล่อง A ดันกล่อง B ด้วยแรงเท่าใด',
        'Box A (4.0 kg) and box B (2.0 kg) touch on a frictionless floor. A horizontal 60 N force pushes A, which pushes B ahead of it. How hard does A push on B?',
      ),
      choices: ['60 N', '40 N', '30 N', '20 N', NONE],
      answer: 3,
      steps: [
        b('มองทั้งสองกล่องเป็นก้อนเดียว (แรงที่ A กับ B ดันกันเป็นแรงภายใน ตัดกันไป): `a = 60/(4.0 + 2.0) = 10 m/s²`', 'Treat both boxes as one body (the push between A and B is internal and cancels): `a = 60/(4.0 + 2.0) = 10 m/s²`.'),
        b('แยกกล่อง B ออกมา แรงแนวราบที่กระทำต่อ B มีแรงเดียวคือแรงที่ A ดัน: `F_AB = m_B a = 2.0 × 10 = 20 N`', 'Isolate box B. The only horizontal force on it is A\'s push: `F_AB = m_B a = 2.0 × 10 = 20 N`.'),
        b('ตรวจด้วยกล่อง A: แรงบน A คือ 60 N ไปข้างหน้า และ B ดันกลับ 20 N (กฎข้อ 3) แรงลัพธ์ `40 N = 4.0 × 10` ตรงกัน ตอบ D (40 N คือแรงลัพธ์บนกล่อง A, 60 N คือคิดว่าแรงส่งผ่านไปเต็ม ๆ)', 'Check with box A: 60 N forwards, and B pushes back with 20 N (third law), net `40 N = 4.0 × 10`. It agrees. Answer D. (40 N is the net force on A; 60 N assumes the whole push passes through.)'),
      ],
      calc: { got: () => 2 * (60 / (4 + 2)), want: 20 },
    },
    {
      kind: 'example',
      q: b(
        'กล่องไถลลงพื้นเอียง 37° สัมประสิทธิ์ความเสียดทานจลน์ 0.25 ความเร่งของกล่องเท่าใด (g = 9.8 m/s²)',
        'A box slides down a 37° incline with μ_k = 0.25. What is its acceleration? (g = 9.8 m/s²)',
      ),
      choices: ['5.90 m/s²', '3.94 m/s²', '7.85 m/s²', '2.45 m/s²', NONE],
      answer: 1,
      steps: [
        b('กล่องไถลลง แรงเสียดทานจึงชี้ขึ้นตามพื้นเอียง ตั้งฉากพื้นไม่เคลื่อนที่: `N = mg cos37°` แรงเสียดทาน `f = μ_k mg cos37°`', 'The box slides down, so friction points up the slope. Nothing moves perpendicular to the slope: `N = mg cos37°`, and friction `f = μ_k mg cos37°`.'),
        b('ตามพื้นเอียง (ลงเป็นบวก): `mg sin37° − μ_k mg cos37° = ma` มวลตัดกัน ได้ `a = g(sinθ − μ_k cosθ)`', 'Along the slope (down positive): `mg sin37° − μ_k mg cos37° = ma`. The mass cancels: `a = g(sinθ − μ_k cosθ)`.'),
        b('`a = 9.8 × (0.602 − 0.25 × 0.799) = 9.8 × 0.402 ≈ 3.94 m/s²` ตอบ B (5.90 m/s² คือลืมแรงเสียดทาน, 7.85 m/s² คือใส่แรงเสียดทานผิดทางเป็นลง)', '`a = 9.8 × (0.602 − 0.25 × 0.799) = 9.8 × 0.402 ≈ 3.94 m/s²`. Answer B. (5.90 m/s² forgets friction; 7.85 m/s² points friction the wrong way, down the slope.)'),
      ],
      calc: { got: () => g * (Math.sin(rad(37)) - 0.25 * Math.cos(rad(37))), want: 3.94, tol: 0.005 },
    },

    // Quick checks
    {
      kind: 'check',
      q: b('กล่องมวล 4 kg วางนิ่งบนพื้นเอียง 30° แรงเสียดทานที่กระทำต่อกล่องมีขนาดเท่าใด (g = 10 m/s²)', 'A 4 kg box rests on a 30° slope without moving. How large is the friction force on it? (g = 10 m/s²)'),
      choices: ['0 N', '20 N', '34.6 N', '40 N'],
      answer: 1,
      why: b(
        'กล่องอยู่นิ่ง แรงลัพธ์ตามพื้นเอียงเป็นศูนย์ แรงเสียดทานสถิตจึงเท่ากับ `mg sinθ = 4 × 10 × 0.5 = 20 N` พอดี (34.6 N คือ mg cosθ = แรงตั้งฉาก)',
        'The box is at rest, so the net force along the slope is zero: static friction equals `mg sinθ = 4 × 10 × 0.5 = 20 N` exactly. (34.6 N is mg cosθ, the normal force.)',
      ),
      calc: { got: () => 4 * 10 * Math.sin(rad(30)), want: 20, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: b('ข้อใดคือกฎข้อที่ 1 ของนิวตัน', "Which statement is Newton's first law?"),
      choices: [
        b('วัตถุคงสภาพหยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่ จนกว่าจะมีแรงภายนอกมากระทำ', 'An object stays at rest or at constant velocity unless an external force acts on it'),
        b('แรงกิริยาเท่ากับแรงปฏิกิริยา', 'Action equals reaction'),
        b('ถ้าไม่มีแรงกระทำ วัตถุที่เคลื่อนที่จะค่อย ๆ หยุด', 'With no force acting, a moving object gradually stops'),
        b('ความเร่งเพิ่มเมื่อแรงเพิ่ม และลดเมื่อมวลเพิ่ม', 'Acceleration rises with force and falls with mass'),
      ],
      answer: 0,
      why: b('ข้อ 1 คือความเฉื่อย ข้อ B คือกฎข้อ 3 ข้อ D คือความหมายของกฎข้อ 2 ส่วนข้อ C เป็นความเข้าใจผิด (ข้อสอบจริง 2025 ข้อ 30 ถามแบบนี้)', 'The first law is inertia. B is the third law, D describes the second law, and C is the classic misconception. (Real 2025 paper, Q30, asked this.)'),
    },
    {
      kind: 'check',
      q: b('เครื่องยนต์ไอพ่นดันแก๊สไอเสียไปข้างหลัง แรงปฏิกิริยาตามกฎข้อ 3 คือข้อใด', 'A jet engine pushes exhaust gas backwards. By the third law, what is the reaction force?'),
      choices: [
        b('แรงต้านอากาศที่กระทำต่อเครื่องบิน', 'Air drag on the aircraft'),
        b('น้ำหนักของเครื่องบิน', 'The aircraft\'s weight'),
        b('แก๊สไอเสียดันเครื่องยนต์ไปข้างหน้า', 'The exhaust gas pushes the engine forwards'),
        b('แรงยกที่ปีก', 'Lift on the wings'),
      ],
      answer: 2,
      why: b('คู่กิริยา–ปฏิกิริยาคือแรงระหว่างวัตถุสองก้อนเดียวกัน กลับทิศกัน: เครื่องยนต์ดันแก๊ส ↔ แก๊สดันเครื่องยนต์ แรงนี้คือแรงขับ (thrust)', 'An action–reaction pair is the same interaction seen from both bodies: engine pushes gas ↔ gas pushes engine. That reaction is the thrust.'),
    },
    {
      kind: 'check',
      q: b('นักบินอวกาศมวล 60 kg บนดวงจันทร์ (g = 1.6 m/s²) มีมวลและน้ำหนักเท่าใด', 'A 60 kg astronaut is on the Moon (g = 1.6 m/s²). What are her mass and weight there?'),
      choices: [b('มวล 60 kg น้ำหนัก 96 N', 'Mass 60 kg, weight 96 N'), b('มวล 10 kg น้ำหนัก 96 N', 'Mass 10 kg, weight 96 N'), b('มวล 60 kg น้ำหนัก 588 N', 'Mass 60 kg, weight 588 N'), b('มวล 9.6 kg น้ำหนัก 60 N', 'Mass 9.6 kg, weight 60 N')],
      answer: 0,
      why: b('มวลไม่เปลี่ยนตามสถานที่ = 60 kg ส่วนน้ำหนัก `F_W = mg = 60 × 1.6 = 96 N` (588 N คือน้ำหนักบนโลก)', 'Mass does not change with place: 60 kg. Weight is `F_W = mg = 60 × 1.6 = 96 N`. (588 N is her weight on Earth.)'),
      calc: { got: () => 60 * 1.6, want: 96, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: b('ค่อย ๆ ยกพื้นเอียงขึ้น กล่องเริ่มไถลเมื่อมุมถึง 31° สัมประสิทธิ์ความเสียดทานสถิตเท่าใด', 'An incline is tilted up slowly and a box starts to slide at 31°. What is the coefficient of static friction?'),
      choices: ['0.52', '0.60', '0.86', '1.66'],
      answer: 1,
      why: b('ตอนกำลังจะไถล `mg sinθ = μ_s mg cosθ` ได้ `μ_s = tanθ = tan31° ≈ 0.60` (0.52 คือ sin31°, 0.86 คือ cos31°)', 'On the verge of sliding `mg sinθ = μ_s mg cosθ`, so `μ_s = tanθ = tan31° ≈ 0.60`. (0.52 is sin31°; 0.86 is cos31°.)'),
      calc: { got: () => Math.tan(rad(31)), want: 0.6, tol: 0.005 },
    },
    {
      kind: 'check',
      q: b('สมการใดผิดในทางมิติ (u, v ความเร็ว · a ความเร่ง · s การกระจัด · t เวลา)', 'Which equation is dimensionally wrong? (u, v velocity · a acceleration · s displacement · t time)'),
      choices: ['v = u + at', 's = ut + ½at²', 'v² = u² + 2as', 's = vt²'],
      answer: 3,
      why: b('`vt²` มีมิติ `{[LT⁻¹][T²]} = {[LT]}` ไม่ใช่ความยาว [L] จึงผิด ข้ออื่นทุกพจน์มีมิติตรงกัน', '`vt²` has dimensions `{[LT⁻¹][T²]} = {[LT]}`, not a length [L], so it is wrong. In the others every term matches.'),
    },
    {
      kind: 'check',
      q: b('รถมวล 1,200 kg ลดความเร็วสม่ำเสมอจาก 25 m/s เหลือ 15 m/s ใน 4.0 s แรงต้านที่ทำให้รถช้าลงมีขนาดเท่าใด', 'A 1,200 kg car slows uniformly from 25 m/s to 15 m/s in 4.0 s. How large is the retarding force?'),
      choices: ['12,000 N', '7,500 N', '4,500 N', '3,000 N'],
      answer: 3,
      why: b('หาความเร่งก่อน: `a = (15 − 25)/4.0 = −2.5 m/s²` แล้ว `F = ma = 1,200 × (−2.5) = −3,000 N` เครื่องหมายลบบอกว่าแรงชี้สวนทางการเคลื่อนที่ ขนาด 3,000 N (12,000 N คือลืมหารเวลา, 7,500 N คือใช้ 25 m/s แทนการเปลี่ยนความเร็ว, 4,500 N คือใช้ 15 m/s)', 'Find the acceleration first: `a = (15 − 25)/4.0 = −2.5 m/s²`, then `F = ma = 1,200 × (−2.5) = −3,000 N`. The minus sign says the force points against the motion; its size is 3,000 N. (12,000 N forgets to divide by the time; 7,500 N uses 25 m/s instead of the change in speed; 4,500 N uses 15 m/s.)'),
      calc: { got: () => (1200 * (25 - 15)) / 4, want: 3000 },
    },
    {
      kind: 'check',
      q: b('แรง 30 N ไปทางตะวันออก และ 40 N ไปทางเหนือ กระทำต่อมวล 10 kg พร้อมกัน ความเร่งมีขนาดเท่าใด', 'A 30 N force east and a 40 N force north act together on a 10 kg mass. How large is its acceleration?'),
      choices: ['7 m/s²', '1 m/s²', '5 m/s²', '50 m/s²'],
      answer: 2,
      why: b('รวมแรงแบบเวกเตอร์ก่อน: `ΣF = √(30² + 40²) = 50 N` แล้ว `a = 50/10 = 5 m/s²` ทิศเดียวกับแรงลัพธ์ คือ `tan⁻¹(40/30) ≈ 53°` เหนือทิศตะวันออก (7 m/s² คือบวกแรงตรง ๆ, 1 m/s² คือลบกัน)', 'Add the forces as vectors first: `ΣF = √(30² + 40²) = 50 N`, then `a = 50/10 = 5 m/s²`, in the direction of the net force, `tan⁻¹(40/30) ≈ 53°` north of east. (7 m/s² adds the numbers; 1 m/s² subtracts them.)'),
      calc: { got: () => Math.hypot(30, 40) / 10, want: 5 },
    },
    {
      kind: 'check',
      q: b('ลังสินค้าวางบนกระบะรถบรรทุก μ_s ระหว่างลังกับกระบะ = 0.40 รถเร่งได้มากที่สุดเท่าใดโดยลังไม่ไถล (g = 9.8 m/s²)', 'A crate sits on the flat bed of a truck, with μ_s = 0.40 between them. What is the largest acceleration the truck can have without the crate sliding? (g = 9.8 m/s²)'),
      choices: ['3.92 m/s²', '0.40 m/s²', '9.8 m/s²', '24.5 m/s²'],
      answer: 0,
      why: b('แรงเดียวที่พาลังเร่งไปกับรถคือแรงเสียดทานสถิต ซึ่งมีค่าสูงสุด `μ_s mg` ดังนั้น `μ_s mg = m a_max` ได้ `a_max = μ_s g = 0.40 × 9.8 = 3.92 m/s²` มวลตัดกัน (24.5 คือ g/μ_s ซึ่งกลับหัว)', 'The only force that can accelerate the crate with the truck is static friction, at most `μ_s mg`. So `μ_s mg = m a_max`, giving `a_max = μ_s g = 0.40 × 9.8 = 3.92 m/s²`; the mass cancels. (24.5 is g/μ_s, upside down.)'),
      calc: { got: () => 0.4 * g, want: 3.92, tol: 1e-9 },
    },

    {
      kind: 'tip',
      pose: 'think',
      body: b(
        '**กับดักที่เจอบ่อยในบทนี้**\n\n- โจทย์ให้น้ำหนัก (N) แล้วเอาไปใช้เป็นมวล: หาร g ก่อนเสมอ\n- ใช้ N = mg ทั้งที่มีแรงเฉียงหรืออยู่บนพื้นเอียง\n- แรงเสียดทานสถิตไม่ได้เท่ากับ μ_s N เสมอ มันเท่าที่จำเป็น สูงสุดได้แค่ μ_s N\n- ใส่ทิศแรงเสียดทานผิด: ถามก่อนว่าถ้าไม่มี f วัตถุจะไปทางไหน\n- คิดว่าแรงกิริยา–ปฏิกิริยาหักล้างกัน (กระทำต่อวัตถุคนละก้อน)\n- คิดว่าบนดวงจันทร์มวลลดลง (มวลเท่าเดิม น้ำหนักลด)\n- ใส่มวลเป็นกรัมในสูตร F = ma\n- ลืมว่าเครื่องชั่งในลิฟต์อ่าน N ไม่ใช่ mg\n- **จำมุมพิเศษ:** sin30° = 0.5, cos30° ≈ 0.87, sin37° ≈ 0.6, cos37° ≈ 0.8, sin45° ≈ 0.71',
        '**Common traps in this chapter**\n\n- Using a weight (N) as a mass: always divide by g first.\n- Using N = mg when there is an angled force or a slope.\n- Static friction is not always μ_s N; it is only as big as needed, up to μ_s N.\n- Friction drawn the wrong way: first ask where the object would go without it.\n- Thinking action and reaction cancel (they act on different bodies).\n- Thinking mass shrinks on the Moon (mass stays, weight drops).\n- Putting grams into F = ma.\n- Forgetting that a lift scale reads N, not mg.\n- **Know the special angles:** sin30° = 0.5, cos30° ≈ 0.87, sin37° ≈ 0.6, cos37° ≈ 0.8, sin45° ≈ 0.71.',
      ),
    },
    { kind: 'see', to: L('kinematics'), label: b('ทบทวน: สมการการเคลื่อนที่ (ใช้ต่อหลังได้ a)', 'Review: the motion equations (use them once you have a)') },
    { kind: 'see', to: L('equilibrium'), label: b('ต่อด้วย: สมดุลของแรงที่ตัดกันที่จุดเดียว', 'Next: equilibrium under concurrent forces') },
    { kind: 'see', to: L('flight-physics'), label: b('ใช้จริง: แรงสี่แรงบนเครื่องบิน', 'Put to work: the four forces on an aircraft') },
  ],
  quiz: [
    {
      id: 'i1',
      q: b('มิติของแรงคือข้อใด', 'What are the dimensions of force?'),
      choices: ['[MLT⁻²]', '[MLT⁻¹]', '[ML²T⁻²]', '[LT⁻²]'],
      answer: 0,
      explain: b('แรง = มวล × ความเร่ง = `{[M][LT⁻²]} = {[MLT⁻²]}` ซึ่งตรงกับ `1 N = 1 kg·m/s²` ([MLT⁻¹] คือโมเมนตัม, [ML²T⁻²] คือพลังงาน, [LT⁻²] คือความเร่ง)', 'Force = mass × acceleration = `{[M][LT⁻²]} = {[MLT⁻²]}`, matching `1 N = 1 kg·m/s²`. ([MLT⁻¹] is momentum, [ML²T⁻²] energy, [LT⁻²] acceleration.)'),
      lesson: L('incline'),
    },
    {
      id: 'i2',
      q: b('วัตถุหนัก 600 N บนผิวโลก มีมวลเท่าใด (g = 9.8 m/s²)', 'An object weighs 600 N at Earth\'s surface. What is its mass? (g = 9.8 m/s²)'),
      choices: ['600 kg', '61.2 kg', '5,880 kg', '60.0 kg', NONE],
      answer: 1,
      explain: b('`m = F_W/g = 600/9.8 ≈ 61.2 kg` น้ำหนักเป็นแรง (N) มวลเป็น kg ห้ามใช้ปนกัน', '`m = F_W/g = 600/9.8 ≈ 61.2 kg`. Weight is a force (N), mass is in kg; never mix them.'),
      lesson: L('incline'),
      calc: { got: () => 600 / g, want: 61.2, tol: 0.05 },
    },
    {
      id: 'i3',
      q: b('แรงลัพธ์ 45 N กระทำต่อมวล 15 kg ความเร่งเท่าใด', 'A net force of 45 N acts on a 15 kg mass. What is its acceleration?'),
      choices: ['675 m/s²', '0.33 m/s²', '30 m/s²', '3 m/s²'],
      answer: 3,
      explain: b('`a = ΣF/m = 45/15 = 3 m/s²` ในทิศของแรงลัพธ์ (675 คือคูณแทนหาร, 0.33 คือหารกลับหัว)', '`a = ΣF/m = 45/15 = 3 m/s²`, in the direction of the net force. (675 multiplies instead of dividing; 0.33 divides upside down.)'),
      lesson: L('incline'),
      calc: { got: () => 45 / 15, want: 3 },
    },
    {
      id: 'i4',
      q: b('ปีกเครื่องบินผลักอากาศลงด้านล่าง ตามกฎข้อ 3 ของนิวตัน แรงปฏิกิริยาคือข้อใด', 'An aircraft wing pushes air downwards. By Newton\'s third law, what is the reaction?'),
      choices: [b('น้ำหนักของเครื่องบิน', 'The aircraft\'s weight'), b('แรงขับของเครื่องยนต์', 'Engine thrust'), b('อากาศผลักปีกขึ้น', 'The air pushes the wing upwards'), b('ไม่มีแรงปฏิกิริยาเพราะอากาศเบา', 'There is none, because air is light')],
      answer: 2,
      explain: b('ปีกผลักอากาศลง ↔ อากาศผลักปีกขึ้น ขนาดเท่ากัน ทิศตรงข้าม กระทำต่อวัตถุคนละก้อน นี่คือส่วนหนึ่งของคำอธิบายแรงยก', 'Wing pushes air down ↔ air pushes wing up: equal size, opposite direction, on different bodies. It is part of how lift is explained.'),
      lesson: L('incline'),
    },
    {
      id: 'i5',
      q: b('วัตถุหนัก 800 N ที่ผิวโลก ถ้านำขึ้นไปสูงจากผิวโลกเท่ากับรัศมีโลก จะหนักเท่าใด', 'An object weighs 800 N at Earth\'s surface. What does it weigh at a height of one Earth radius above the surface?'),
      choices: ['200 N', '400 N', '800 N', '100 N', NONE],
      answer: 0,
      explain: b('ระยะจากจุดศูนย์กลางเพิ่มจาก R เป็น 2R แรงแปรผกผันกับ r² จึงเหลือ `800 × (1/2)² = 200 N` (400 N คือคิดว่าแปรผกผันกับ r) มวลยังเท่าเดิม', 'The distance from the centre goes from R to 2R. Force goes as 1/r², so it becomes `800 × (1/2)² = 200 N`. (400 N assumes 1/r.) The mass is unchanged.'),
      lesson: L('incline'),
      calc: { got: () => 800 / 2 ** 2, want: 200 },
    },
    {
      id: 'i6',
      q: b('ต้องใช้แรงแนวราบ 147 N ดันลังมวล 50 kg ให้เคลื่อนที่ด้วยความเร็วคงที่บนพื้นราบ สัมประสิทธิ์ความเสียดทานจลน์เท่าใด (g = 9.8 m/s²)', 'A horizontal force of 147 N pushes a 50 kg crate across a level floor at constant velocity. What is μ_k? (g = 9.8 m/s²)'),
      choices: ['0.30', '2.94', '0.34', '0.15'],
      answer: 0,
      explain: b('ความเร็วคงที่ → แรงลัพธ์ศูนย์ แรงเสียดทาน = 147 N และ `N = mg = 490 N` ดังนั้น `μ_k = 147/490 = 0.30` (2.94 คือ 147/50 ลืมคูณ g)', 'Constant velocity → zero net force, so friction = 147 N, and `N = mg = 490 N`: `μ_k = 147/490 = 0.30`. (2.94 is 147/50, forgetting g.)'),
      lesson: L('incline'),
      calc: { got: () => 147 / (50 * g), want: 0.3, tol: 1e-9 },
    },
    {
      id: 'i7',
      q: b('รถวิ่ง 25 m/s บนถนนราบ เบรกเต็มที่โดยล้อไม่ล็อก สัมประสิทธิ์ความเสียดทานระหว่างยางกับถนน 0.70 ระยะหยุดสั้นที่สุดเท่าใด (g = 9.8 m/s²)', 'A car at 25 m/s on a level road brakes as hard as possible without locking the wheels. The tyre–road friction coefficient is 0.70. What is the shortest stopping distance? (g = 9.8 m/s²)'),
      choices: ['45.6 m', '22.8 m', '91.1 m', '63.8 m', NONE],
      answer: 0,
      explain: b('แรงเสียดทานเป็นแรงเดียวแนวราบ: `μmg = ma` ได้ `a = μg = 0.70 × 9.8 = 6.86 m/s²` (มวลตัดกัน) แล้ว `s = v²/(2a) = 625/13.72 ≈ 45.6 m` (91.1 m คือลืมคูณ 2 ที่ตัวส่วน, 63.8 m คือ v²/g ซึ่งลืมทั้ง μ และ 2)', 'Friction is the only horizontal force: `μmg = ma`, so `a = μg = 0.70 × 9.8 = 6.86 m/s²` (mass cancels). Then `s = v²/(2a) = 625/13.72 ≈ 45.6 m`. (91.1 m forgets the 2; 63.8 m is v²/g, forgetting both μ and the 2.)'),
      lesson: L('incline'),
      calc: { got: () => 25 ** 2 / (2 * 0.7 * g), want: 45.6, tol: 0.05 },
    },
    {
      id: 'i8',
      q: b('กล่องไถลลงพื้นเอียงลื่น (ไม่มีแรงเสียดทาน) ทำมุม 30° ความเร่งเท่าใด (g = 9.8 m/s²)', 'A box slides down a frictionless 30° incline. What is its acceleration? (g = 9.8 m/s²)'),
      choices: ['9.8 m/s²', '8.5 m/s²', '4.9 m/s²', '5.7 m/s²'],
      answer: 2,
      explain: b('`a = g sinθ = 9.8 × 0.5 = 4.9 m/s²` ไม่ขึ้นกับมวล (8.5 m/s² คือ g cosθ)', '`a = g sinθ = 9.8 × 0.5 = 4.9 m/s²`, whatever the mass. (8.5 m/s² is g cosθ.)'),
      lesson: L('incline'),
      calc: { got: () => g * Math.sin(rad(30)), want: 4.9, tol: 1e-9 },
    },
    {
      id: 'i9',
      q: b('เครื่องแอตวูด: มวล 3.0 kg กับ 5.0 kg ห้อยสองข้างรอกลื่น ความเร่งของระบบเท่าใด (g = 9.8 m/s²)', 'An Atwood machine has 3.0 kg and 5.0 kg masses either side of a smooth pulley. What is the acceleration? (g = 9.8 m/s²)'),
      choices: ['3.92 m/s²', '6.53 m/s²', '9.8 m/s²', '2.45 m/s²'],
      answer: 3,
      explain: b('`a = (m₂ − m₁)g/(m₁ + m₂) = (5.0 − 3.0) × 9.8 / 8.0 = 2.45 m/s²` (3.92 คือหารด้วย 5 แทนมวลรวม)', '`a = (m₂ − m₁)g/(m₁ + m₂) = (5.0 − 3.0) × 9.8 / 8.0 = 2.45 m/s²`. (3.92 divides by 5 instead of the total mass.)'),
      lesson: L('incline'),
      calc: { got: () => ((5 - 3) * g) / (3 + 5), want: 2.45, tol: 1e-9 },
    },
    {
      id: 'i10',
      q: b('กล่องมวล 10 kg วางบนพื้น (μ_s = 0.50) ดันแนวราบด้วยแรง 30 N แล้วกล่องไม่ขยับ แรงเสียดทานที่กระทำต่อกล่องเท่าใด (g = 9.8 m/s²)', 'A 10 kg box on a floor (μ_s = 0.50) is pushed horizontally with 30 N and does not move. What is the friction force on it? (g = 9.8 m/s²)'),
      choices: ['49 N', '30 N', '0 N', '98 N'],
      answer: 1,
      explain: b('แรงเสียดทานสถิตสูงสุดคือ `0.50 × 98 = 49 N` แต่กล่องนิ่ง แรงเสียดทานจึงเท่าที่จำเป็นเพื่อหักล้างแรงดัน คือ 30 N (49 N เกิดเฉพาะตอนกำลังจะไถล)', 'Maximum static friction is `0.50 × 98 = 49 N`, but the box is at rest, so friction is only what is needed to cancel the push: 30 N. (49 N happens only on the verge of sliding.)'),
      lesson: L('incline'),
      calc: { got: () => Math.min(30, 0.5 * 10 * g), want: 30 },
    },
    {
      id: 'i11',
      q: b('เชือกเส้นหนึ่งรับแรงตึงได้ไม่เกิน 600 N ใช้ยกของมวล 50 kg ขึ้นในแนวดิ่ง ยกด้วยความเร่งขึ้นได้มากที่สุดเท่าใดโดยเชือกไม่ขาด (g = 9.8 m/s²)', 'A rope can take at most 600 N of tension. It lifts a 50 kg load vertically. What is the largest upward acceleration possible without the rope breaking? (g = 9.8 m/s²)'),
      choices: ['12 m/s²', '9.8 m/s²', '21.8 m/s²', '2.2 m/s²', NONE],
      answer: 3,
      explain: b('ขึ้นเป็นบวก: `F_T − mg = ma` ที่แรงตึงสูงสุด `600 − 50 × 9.8 = 50a` ได้ `a = (600 − 490)/50 = 2.2 m/s²` (12 m/s² คือ 600/50 ลืมว่าเชือกต้องรับน้ำหนักก่อน, 21.8 m/s² คือบวก g แทนลบ)', 'Up positive: `F_T − mg = ma`. At maximum tension `600 − 50 × 9.8 = 50a`, so `a = (600 − 490)/50 = 2.2 m/s²`. (12 m/s² is 600/50, forgetting the rope must first hold the weight; 21.8 m/s² adds g instead of subtracting.)'),
      lesson: L('incline'),
      calc: { got: () => (600 - 50 * g) / 50, want: 2.2, tol: 1e-9 },
    },
    {
      id: 'i12',
      q: b('ดาวเคราะห์ดวงหนึ่งมีมวล 2 เท่าของโลก และรัศมี 2 เท่าของโลก ความเร่งโน้มถ่วงที่ผิวดาวนี้เท่าใด (ที่ผิวโลก g = 9.8 m/s²)', 'A planet has twice Earth\'s mass and twice Earth\'s radius. What is the gravitational acceleration at its surface? (g = 9.8 m/s² at Earth\'s surface)'),
      choices: ['9.8 m/s²', '19.6 m/s²', '2.45 m/s²', '4.9 m/s²', NONE],
      answer: 3,
      explain: b('`g = GM/R²` จึงได้ `g_p = g_E × (M_p/M_E) ÷ (R_p/R_E)² = 9.8 × 2 ÷ 2² = 4.9 m/s²` (9.8 คือคิดว่ามวลกับรัศมีหักล้างกันพอดี ซึ่งผิดเพราะรัศมียกกำลังสอง, 2.45 คือลืมผลของมวล)', '`g = GM/R²`, so `g_p = g_E × (M_p/M_E) ÷ (R_p/R_E)² = 9.8 × 2 ÷ 2² = 4.9 m/s²`. (9.8 assumes mass and radius cancel, but the radius is squared; 2.45 forgets the mass.)'),
      lesson: L('incline'),
      calc: { got: () => (g * 2) / 2 ** 2, want: 4.9, tol: 1e-9 },
    },
    {
      id: 'i13',
      q: b('แรงขนาดหนึ่งทำให้มวล 2.0 kg มีความเร่ง 6.0 m/s² ถ้าแรงเดียวกันนี้กระทำต่อมวล 3.0 kg ความเร่งจะเป็นเท่าใด', 'A certain force gives a 2.0 kg mass an acceleration of 6.0 m/s². What acceleration does the same force give a 3.0 kg mass?'),
      choices: ['9.0 m/s²', '6.0 m/s²', '4.0 m/s²', '12 m/s²', NONE],
      answer: 2,
      explain: b('หาแรงก่อน: `F = 2.0 × 6.0 = 12 N` แล้ว `a = 12/3.0 = 4.0 m/s²` แรงเท่าเดิม ความเร่งแปรผกผันกับมวล (9.0 m/s² คือคิดว่าแปรผันตรง)', 'Find the force first: `F = 2.0 × 6.0 = 12 N`, then `a = 12/3.0 = 4.0 m/s²`. With the same force, acceleration is inversely proportional to mass. (9.0 m/s² treats it as directly proportional.)'),
      lesson: L('incline'),
      calc: { got: () => (2 * 6) / 3, want: 4 },
    },
    {
      id: 'i14',
      q: b('แขวนของหนัก 400 N ไว้กับรอกเคลื่อนที่ (รอกเบาและลื่น) ปลายเชือกข้างหนึ่งผูกกับเพดาน อีกข้างดึงขึ้นในแนวดิ่ง ต้องดึงด้วยแรงเท่าใดจึงถือของไว้นิ่ง', 'A 400 N load hangs from a light, frictionless movable pulley. One end of the rope is tied to the ceiling and the other is pulled straight up. What pull holds the load still?'),
      choices: ['400 N', '200 N', '800 N', '100 N'],
      answer: 1,
      explain: b('เชือกสองเส้นขึ้นไปจากรอกเคลื่อนที่ แต่ละเส้นตึง F_T เท่ากัน ก้อนนิ่ง: `2F_T = 400 N` ได้ `F_T = 200 N` (แลกกับต้องดึงเชือกยาวเป็น 2 เท่าของระยะที่ของขึ้น)', 'Two rope segments rise from the movable pulley, each with the same tension F_T. At rest: `2F_T = 400 N`, so `F_T = 200 N`. (The price: you pull twice as much rope as the distance the load rises.)'),
      lesson: L('incline'),
      calc: { got: () => 400 / 2, want: 200 },
    },
    {
      id: 'i15',
      q: b('กล่องมวล 10 kg อยู่บนพื้นเอียง 37° (μ_s = 0.30) ซึ่งชันพอที่กล่องจะไถลลงเอง ต้องดันด้วยแรงขนานพื้นเอียงน้อยที่สุดเท่าใดจึงกันไม่ให้ไถลลง (g = 9.8 m/s²)', 'A 10 kg box is on a 37° incline (μ_s = 0.30), steep enough that it would slide down by itself. What is the smallest push parallel to the slope that keeps it from sliding down? (g = 9.8 m/s²)'),
      choices: ['59.0 N', '82.5 N', '35.5 N', '23.5 N', NONE],
      answer: 2,
      explain: b('แรงตามพื้นเอียง `mg sin37° = 98 × 0.602 = 59.0 N` ลง แรงเสียดทานสถิตสูงสุด `μ_s mg cos37° = 0.30 × 98 × 0.799 = 23.5 N` และเมื่อกล่องจวนไถลลง มันชี้ขึ้นช่วยรับ ดังนั้น `P = 59.0 − 23.5 = 35.5 N` (59.0 N คือลืมแรงเสียดทาน, 82.5 N คือแรงที่ต้องใช้เพื่อเริ่มดันกล่องขึ้น ซึ่งแรงเสียดทานกลับทิศ)', 'Gravity along the slope `mg sin37° = 98 × 0.602 = 59.0 N` down. Maximum static friction `μ_s mg cos37° = 0.30 × 98 × 0.799 = 23.5 N`, and with the box about to slide down it points up and helps. So `P = 59.0 − 23.5 = 35.5 N`. (59.0 N ignores friction; 82.5 N is what it takes to start pushing the box up, when friction flips direction.)'),
      lesson: L('incline'),
      calc: { got: () => 10 * g * (Math.sin(rad(37)) - 0.3 * Math.cos(rad(37))), want: 35.5, tol: 0.05 },
    },
  ],
};

// ─── Ch. 4 · Equilibrium under Concurrent Forces ────────────────────────────

const equilibrium: Lesson = {
  id: 'equilibrium',
  title: b('สมดุลภายใต้แรงที่ตัดกันที่จุดเดียว', 'Equilibrium under concurrent forces'),
  summary: b(
    'แรงที่แนวแรงผ่านจุดเดียวกัน สมดุลคือไม่มีความเร่ง เงื่อนไขแรก ΣF = 0 ขั้นตอนแก้โจทย์ 5 ขั้น และการหาน้ำหนัก แรงตึงเชือก แรงเสียดทาน และแรงตั้งฉากในวัตถุที่อยู่นิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่',
    'Forces whose lines meet at one point, equilibrium as zero acceleration, the first condition ΣF = 0, a five-step method, and finding weight, rope tension, friction and normal force for objects at rest or at constant velocity.',
  ),
  minutes: 25,
  weight: b('ข้อสอบ 2025: 1 ข้อ (Q32) และมีในชุดฝึกทุกชุด', '2025 paper: 1 question (Q32), and in every practice set'),
  group: PHY.mechanics,
  ref: SCHAUM(4),
  covers: [
    'S4:concurrent-forces',
    'S4:an-object-is-in-equilibrium',
    'S4:first-condition-for-equilibrium',
    'S4:problem-solution-method',
    'S4:weight-of-an-object',
    'S4:tensile-force',
    'S4:friction-force',
    'S4:normal-force',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Concurrent forces', th: 'แรงที่ตัดกันที่จุดเดียว', note: b('แนวแรงทั้งหมดผ่านจุดเดียวกัน', 'all lines of action pass through one point') },
        { en: 'Line of action', th: 'แนวแรง' },
        { en: 'Equilibrium', th: 'สมดุล', note: b('ไม่มีความเร่ง: นิ่ง หรือความเร็วคงที่', 'no acceleration: at rest or constant velocity') },
        { en: 'First condition for equilibrium (ΣF = 0)', th: 'เงื่อนไขแรกของสมดุล' },
        { en: 'Free-body diagram', th: 'แผนภาพแรงอิสระ' },
        { en: 'Knot / junction', th: 'ปมเชือก / จุดต่อ' },
        { en: 'Tension (F_T)', th: 'แรงตึงเชือก' },
        { en: 'Horizontal / vertical component', th: 'องค์ประกอบแนวราบ / แนวดิ่ง' },
        { en: 'Equilibrant', th: 'แรงที่ทำให้สมดุล' },
        { en: 'Impending motion', th: 'กำลังจะเคลื่อนที่ (จวนไถล)' },
      ],
    },

    { kind: 'heading', text: b('แรงที่ตัดกันที่จุดเดียว (Concurrent forces)', 'Concurrent forces') },
    {
      kind: 'text',
      body: b(
        '**แรงที่ตัดกันที่จุดเดียว (concurrent forces)** คือแรงที่ **แนวแรง (line of action) ทั้งหมดผ่านจุดร่วมจุดเดียว** แรงที่กระทำต่อวัตถุขนาดเล็กมาก (มองเป็นจุด) หรือต่อปมเชือก จะเป็นแรงที่ตัดกันที่จุดเดียวเสมอ\n\nทำไมสำคัญ? เพราะแรงแบบนี้ทำให้วัตถุ **เลื่อนที่ได้อย่างเดียว หมุนไม่ได้** เงื่อนไข ΣF = 0 จึงพอสำหรับสมดุล ถ้าแรงไม่ตัดกันที่จุดเดียว (เช่น แรงที่ปลายสองข้างของคาน) วัตถุอาจหมุนได้ ต้องใช้เงื่อนไขที่สองเรื่องทอร์ก ซึ่งอยู่ในบทถัดไป',
        '**Concurrent forces** are forces whose **lines of action all pass through one common point**. Forces on a very small object (treated as a point) or on a knot in a rope are always concurrent.\n\nWhy does it matter? Such forces can only **shift** the object, never **turn** it, so ΣF = 0 is enough for equilibrium. If the forces are not concurrent (say, at the two ends of a beam), the object may rotate, and a second condition about torque is needed; that is the next chapter.',
      ),
    },

    { kind: 'heading', text: b('วัตถุอยู่ในสมดุล (An object is in equilibrium)', 'An object is in equilibrium') },
    {
      kind: 'text',
      body: b(
        'วัตถุอยู่ใน **สมดุล (equilibrium)** ภายใต้แรงที่ตัดกันที่จุดเดียว เมื่อ **ไม่มีความเร่ง** ซึ่งมีสองแบบ\n\n- **อยู่นิ่ง** เช่น โคมไฟแขวน เครื่องบินจอดที่ลานจอด\n- **เคลื่อนที่ด้วยความเร็วคงที่** (ทั้งขนาดและทิศ) เช่น เครื่องบินบินระดับที่ความเร็วคงที่ (แรงยก = น้ำหนัก, แรงขับ = แรงต้าน) หรือนักกระโดดร่มที่ตกถึงความเร็วปลาย (แรงต้านอากาศ = น้ำหนัก)\n\nข้อสอบชอบหลอกด้วยแบบที่สอง: "กำลังเคลื่อนที่" ไม่ได้แปลว่าไม่สมดุล ถ้าความเร็วคงที่ แรงลัพธ์เป็นศูนย์',
        'An object is in **equilibrium** under concurrent forces when it is **not accelerating**. That happens in two ways:\n\n- **at rest**: a hanging lamp, an aircraft parked on the apron\n- **moving at constant velocity** (constant speed and direction): an aircraft cruising level at steady speed (lift = weight, thrust = drag), or a skydiver at terminal velocity (air drag = weight)\n\nThe exam likes to trap you with the second kind: "moving" does not mean "not in equilibrium". At constant velocity the net force is zero.',
      ),
    },

    { kind: 'heading', text: b('เงื่อนไขแรกของสมดุล (First condition for equilibrium)', 'The first condition for equilibrium') },
    {
      kind: 'text',
      body: b(
        '**ผลรวมเวกเตอร์ของแรงภายนอกทั้งหมดต้องเป็นศูนย์:** `ΣF = 0` เขียนแยกแกนได้ `ΣF_x = 0`, `ΣF_y = 0` (และ `ΣF_z = 0` ใน 3 มิติ) สำหรับแรงที่ตัดกันที่จุดเดียว เงื่อนไขนี้ **เพียงพอ** สำหรับสมดุล\n\nมองแบบรูปภาพ: ถ้านำแรงทั้งหมดมาต่อหัวต่อหาง จะได้ **รูปหลายเหลี่ยมปิด** (แรงสามแรงได้สามเหลี่ยมปิด) ถ้ายังไม่ปิด ช่องว่างที่เหลือคือ **แรงที่ทำให้สมดุล (equilibrant)** ซึ่งมีขนาดเท่าผลลัพธ์ของแรงที่เหลือแต่ทิศตรงข้าม\n\nข้อสังเกตที่ใช้ตัดช้อยส์ได้: ถ้าแรงสามแรงสมดุล **แรงใดแรงหนึ่งจะเท่ากับผลลัพธ์ของอีกสองแรง แต่ทิศตรงข้าม** และสำหรับสามแรง มีสูตรลัดชื่อ **ทฤษฎีของลามี (Lami\'s theorem)**: แต่ละแรงหารด้วย sin ของมุมระหว่างอีกสองแรงที่เหลือได้ค่าเท่ากัน',
        '**The vector sum of all the external forces must be zero:** `ΣF = 0`, or in components `ΣF_x = 0`, `ΣF_y = 0` (and `ΣF_z = 0` in 3-D). For concurrent forces this condition is **sufficient** for equilibrium.\n\nIn pictures: put all the forces head to tail and you get a **closed polygon** (three forces make a closed triangle). If it does not close, the gap is the **equilibrant**: the same size as the resultant of the others, in the opposite direction.\n\nA quick way to drop choices: if three forces balance, **any one of them equals the resultant of the other two, reversed**. For three forces there is also a shortcut, **Lami\'s theorem**: each force divided by the sine of the angle between the other two gives the same number.',
      ),
    },
    {
      kind: 'formula',
      label: b('เงื่อนไขแรกของสมดุล', 'First condition for equilibrium'),
      expr: 'ΣF = 0   ⇔   ΣF_x = 0  and  ΣF_y = 0  (and ΣF_z = 0)',
      vars: [{ sym: 'ΣF_x', meaning: b('ผลรวมองค์ประกอบ x ของแรงภายนอกทุกแรง (มีเครื่องหมาย)', 'sum of the x components of every external force, signed') }],
    },
    {
      kind: 'formula',
      label: b('ทฤษฎีของลามี (สามแรงสมดุล)', "Lami's theorem (three forces in equilibrium)"),
      expr: 'F₁ / sinα₁ = F₂ / sinα₂ = F₃ / sinα₃',
      vars: [{ sym: 'αᵢ', meaning: b('มุมระหว่างแรงอีกสองแรงที่ไม่ใช่ Fᵢ (มุมตรงข้าม Fᵢ)', 'the angle between the other two forces (the angle facing Fᵢ)') }],
    },
    {
      kind: 'figure',
      id: 'phy-two-ropes',
      params: { weight: 50, left: 37, right: 53 },
      caption: b(
        'ค่าเริ่มต้นตรงกับโจทย์ปี 2025 (50 หน่วย, 37° กับ 53°) ทางขวาคือแรงทั้งสามต่อหัวต่อหางได้สามเหลี่ยมปิดพอดี = ΣF = 0 ลองทำมุมให้เท่ากันแล้วดูว่า T₁ = T₂ และลองลดมุมทั้งสองลงใกล้แนวราบ แรงตึงจะพุ่งสูงมาก',
        'Starts at the 2025 question (50 units, 37° and 53°). On the right the three forces join head to tail into a closed triangle = ΣF = 0. Make the angles equal and see T₁ = T₂; then lower both angles towards horizontal and watch the tensions shoot up.',
      ),
    },

    { kind: 'heading', text: b('ขั้นตอนแก้โจทย์ (Problem solution method)', 'Problem solution method') },
    {
      kind: 'list',
      ordered: true,
      title: b('ทำ 5 ขั้นนี้ทุกข้อ แล้วจะไม่หลง', 'Do these five steps every time and you will not get lost'),
      items: [
        b('**แยกวัตถุ (isolate)** ที่จะพิจารณาออกมาหนึ่งชิ้น ถ้าเป็นระบบเชือก มักเลือก **ปมเชือก** ที่มีแรงที่รู้ค่าอย่างน้อยหนึ่งแรง (เช่น น้ำหนักที่แขวน)', '**Isolate** one object to study. In rope systems this is usually **the knot** that has at least one known force on it (such as the hanging weight).'),
        b('วาด **แผนภาพแรงอิสระ (free-body diagram)** ใส่เฉพาะแรงที่กระทำ **ต่อ** วัตถุนั้น: น้ำหนัก แรงตึงเชือก (ตามแนวเชือก ออกจากวัตถุ) แรงตั้งฉาก แรงเสียดทาน แรงที่ใช้', 'Draw the **free-body diagram** with only the forces acting **on** that object: weight, rope tensions (along the rope, away from the object), normal force, friction, applied forces.'),
        b('หา **องค์ประกอบตั้งฉาก** ของทุกแรง (เลือกแกนให้แรงส่วนใหญ่อยู่บนแกน บนพื้นเอียงให้ x ขนานพื้นเอียง)', 'Find the **rectangular components** of every force (choose axes that line up with most forces; on an incline put x along the slope).'),
        b('เขียนเงื่อนไขแรก: `ΣF_x = 0` และ `ΣF_y = 0`', 'Write the first condition: `ΣF_x = 0` and `ΣF_y = 0`.'),
        b('**แก้สมการ** หาค่าที่ต้องการ แล้วตรวจความสมเหตุสมผล (เช่น เชือกที่ชันกว่าต้องตึงกว่า)', '**Solve** for the unknowns, then sanity-check (the steeper rope must be the tighter one).'),
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-knot',
      caption: b(
        'ปมเชือกที่มีเชือกเอียง เชือกแนวราบ และน้ำหนัก: แนวดิ่ง T₁ sinθ ต้องเท่ากับ W แนวราบ T₁ cosθ ต้องเท่ากับ T₂ ลดมุม θ ลงจะเห็นว่าทั้ง T₁ และ T₂ โตขึ้นมาก ส่วน readout บอกมุมจากแนวดิ่งไว้ด้วย กันสลับ sin กับ cos',
        'A knot with a slanted cord, a horizontal cord and a weight: vertically T₁ sinθ must equal W, horizontally T₁ cosθ must equal T₂. Lower θ and both T₁ and T₂ grow a lot. The readout also gives the angle from the vertical, to stop sin and cos getting swapped.',
      ),
    },

    { kind: 'heading', text: b('น้ำหนักของวัตถุ (Weight of an object)', 'The weight of an object') },
    {
      kind: 'text',
      body: b(
        '**น้ำหนัก (F_W)** คือแรงที่แรงโน้มถ่วงดึงวัตถุลงในแนวดิ่ง `F_W = mg` ในแผนภาพแรงวาดชี้ลงตรง ๆ จากวัตถุเสมอ ไม่ว่าวัตถุจะวางบนพื้นเอียงหรือแขวนอยู่อย่างไร\n\nถ้าโจทย์ให้มวล (kg) ต้องคูณ g ก่อน ถ้าให้น้ำหนัก (N) ใช้ได้เลย เชือกเส้นเดียวที่แขวนวัตถุนิ่งในแนวดิ่ง ตึงเท่ากับน้ำหนักวัตถุพอดี',
        '**Weight (F_W)** is the force with which gravity pulls an object straight down, `F_W = mg`. In a free-body diagram it always points straight down from the object, whether it sits on a slope or hangs from ropes.\n\nIf the question gives a mass (kg), multiply by g first; if it gives a weight (N), use it directly. A single vertical cord holding an object at rest carries a tension exactly equal to the weight.',
      ),
    },

    { kind: 'heading', text: b('แรงตึงเชือก (Tensile force)', 'The tensile force') },
    {
      kind: 'text',
      body: b(
        '**แรงดึง (tensile force)** ในเชือก สายเคเบิล โซ่ หรือชิ้นส่วนโครงสร้างใด ๆ คือแรงที่พยายามยืดมัน ขนาดคือ **แรงตึง (tension)** เชือกดึงวัตถุตามแนวเชือกเสมอ\n\nสิ่งที่ควรรู้สำหรับระบบเชือก:\n\n- เชือกเส้นเดียวกันผ่านรอกลื่น ตึงเท่ากันทั้งเส้น\n- โคมแขวนด้วยเชือกสองเส้นทำมุม θ₁, θ₂ กับแนวราบ: `T₁ = W cosθ₂ / sin(θ₁ + θ₂)` และ `T₂ = W cosθ₁ / sin(θ₁ + θ₂)` (ถ้า θ₁ + θ₂ = 90° ตัวส่วนเป็น 1)\n- สองเส้นทำมุม θ เท่ากัน: `T = W / (2 sinθ)`\n- **เชือกที่ชันกว่า (ใกล้แนวดิ่ง) รับแรงมากกว่าเสมอ**\n- **เชือกที่เกือบเป็นแนวราบ (หย่อนน้อย) ตึงมากกว่าน้ำหนักหลายเท่า** เพราะ sinθ เล็ก เช่น ป้าย 40 N แขวนกลางสายที่หย่อนเพียง 5° ทำให้สายตึงราว 229 N นี่คือเหตุที่สายไฟฟ้าต้องหย่อนไว้\n- ถามว่า "รับน้ำหนักได้สูงสุดเท่าใด" ให้หาว่าเชือกเส้นไหนถึงขีดจำกัดก่อน (เส้นที่ตึงที่สุด) แล้วคิดจากเส้นนั้น',
        'The **tensile force** in a rope, cable, chain or any structural member is the force trying to stretch it; its size is the **tension**. A rope always pulls along its own line.\n\nWorth knowing for rope systems:\n\n- One rope over a smooth pulley has the same tension all along.\n- A lamp on two ropes at θ₁ and θ₂ to the horizontal: `T₁ = W cosθ₂ / sin(θ₁ + θ₂)` and `T₂ = W cosθ₁ / sin(θ₁ + θ₂)` (if θ₁ + θ₂ = 90°, the denominator is 1).\n- Two ropes at the same angle θ: `T = W / (2 sinθ)`.\n- **The steeper rope (closer to vertical) always carries more.**\n- **A nearly horizontal rope (little sag) carries many times the weight**, because sinθ is small. A 40 N sign hung from the middle of a cable that sags only 5° puts about 229 N in the cable. That is why power lines are left slack.\n- For "what is the largest load it can hold", find which rope reaches its limit first (the tightest one) and work from that rope.',
      ),
    },
    {
      kind: 'formula',
      label: b('โคมแขวนด้วยเชือกสองเส้น (มุมวัดจากแนวราบ)', 'Lamp on two ropes (angles from the horizontal)'),
      expr: 'T₁cosθ₁ = T₂cosθ₂   ·   T₁sinθ₁ + T₂sinθ₂ = W   ⇒   T₁ = W cosθ₂ / sin(θ₁ + θ₂)',
      vars: [
        { sym: 'W', meaning: b('น้ำหนักที่แขวน (N)', 'the hanging weight (N)') },
        { sym: 'θ₁, θ₂', meaning: b('มุมของเชือกแต่ละเส้นกับแนวราบ', 'angle of each rope to the horizontal') },
      ],
    },

    { kind: 'heading', text: b('แรงเสียดทานในสมดุล (Friction force)', 'Friction in equilibrium') },
    {
      kind: 'text',
      body: b(
        '**แรงเสียดทาน (friction force)** ขนานกับผิวสัมผัส ต้านการไถลหรือการไถลที่กำลังจะเกิด ในโจทย์สมดุลมีสองสถานการณ์\n\n- **วัตถุนิ่ง:** แรงเสียดทานสถิตเท่ากับแรงที่พยายามทำให้ไถลพอดี (หาจาก ΣF = 0) และต้องไม่เกิน μ_s N ถ้า **กำลังจะไถลพอดี** ได้ `f = μ_s N`\n- **ไถลด้วยความเร็วคงที่:** ยังเป็นสมดุล แรงเสียดทานจลน์ `μ_k N` เท่ากับองค์ประกอบของแรงที่ขับเคลื่อนพอดี จึงหา μ_k ได้จาก `μ_k = f/N`\n\nกรณีที่เจอบ่อย:\n\n- ไถลลงพื้นเอียงด้วยความเร็วคงที่: `mg sinθ = μ_k mg cosθ` ⇒ `μ_k = tanθ`\n- เริ่มไถลที่มุม θ_c: `μ_s = tan θ_c`\n- ก้อนบนโต๊ะถูกก้อนห้อยดึงด้วยความเร็วคงที่: แรงเสียดทาน = น้ำหนักก้อนห้อย\n- ก้อนบนพื้นเอียงที่มีเชือกดึงขึ้น: ถ้าแรงดึงน้อยกว่า mg sinθ แรงเสียดทานชี้ขึ้น ถ้ามากกว่าชี้ลง ขนาดคือผลต่าง',
        'The **friction force** acts along the surface and resists sliding, or sliding that is about to happen. Equilibrium problems have two situations:\n\n- **At rest:** static friction exactly equals the force trying to slide the object (from ΣF = 0) and cannot exceed μ_s N. **On the verge of sliding**, `f = μ_s N`.\n- **Sliding at constant velocity:** still equilibrium. Kinetic friction `μ_k N` exactly balances the driving component, so `μ_k = f/N`.\n\nCommon cases:\n\n- sliding down an incline at constant speed: `mg sinθ = μ_k mg cosθ` ⇒ `μ_k = tanθ`\n- starting to slide at angle θ_c: `μ_s = tan θ_c`\n- a block on a table pulled at constant speed by a hanging weight: friction = the hanging weight\n- a block on an incline held by a rope up the slope: if the pull is less than mg sinθ friction points up the slope, if more it points down; its size is the difference',
      ),
    },

    { kind: 'heading', text: b('แรงตั้งฉาก (Normal force)', 'The normal force') },
    {
      kind: 'text',
      body: b(
        '**แรงตั้งฉาก (N หรือเขียน F_N)** คือองค์ประกอบของแรงที่พื้นรองรับดันวัตถุ ในทิศตั้งฉากกับผิว หาจาก ΣF = 0 ในแนวตั้งฉากผิวทุกครั้ง อย่าเดาว่าเท่ากับน้ำหนัก',
        'The **normal force (N, also written F_N)** is the component of the supporting surface\'s push perpendicular to the surface. Always get it from ΣF = 0 perpendicular to the surface; never assume it equals the weight.',
      ),
    },
    {
      kind: 'table',
      caption: b('แรงตั้งฉากในกรณีที่พบบ่อย (วัตถุไม่เคลื่อนที่ในแนวตั้งฉากผิว)', 'The normal force in common cases (no motion perpendicular to the surface)'),
      head: [b('สถานการณ์', 'Situation'), '`N`'],
      rows: [
        [b('พื้นราบ ไม่มีแรงอื่นแนวดิ่ง', 'Level floor, no other vertical force'), '`W`'],
        [b('ดึงด้วยแรง F ทำมุม α เหนือแนวราบ', 'Pulled by F at α above the horizontal'), '`W − F sinα`'],
        [b('ดันด้วยแรง F ทำมุม α ใต้แนวราบ', 'Pushed by F at α below the horizontal'), '`W + F sinα`'],
        [b('บนพื้นเอียงมุม θ', 'On an incline at θ'), '`W cosθ`'],
        [b('บนพื้นเอียง มีแรงแนวราบ F ดันเข้าหาพื้นเอียง', 'On an incline, with a horizontal force F pushing into it'), '`W cosθ + F sinθ`'],
      ],
    },

    // Worked examples
    {
      kind: 'example',
      from: 'SPTG 2025 · Q32',
      q: b(
        'โคมหนัก 50 หน่วยแขวนด้วยเชือก 2 เส้น เชือกซ้ายทำมุม 37° เชือกขวาทำมุม 53° กับแนวราบ แรงตึงเชือกแต่ละเส้นเป็นเท่าใด',
        'A 50-unit lamp hangs from two ropes. The left rope makes 37° and the right rope 53° with the horizontal. What are the rope tensions?',
      ),
      choices: ['T₁ = 30, T₂ = 40', 'T₁ = 40, T₂ = 30', b('เท่ากันที่ 30', 'Both 30'), b('เท่ากันที่ 40', 'Both 40'), NONE],
      answer: 0,
      steps: [
        b('ปมเชือกมีสามแรง: T₁ (ซ้ายขึ้น) T₂ (ขวาขึ้น) และ W = 50 (ลง) ตั้ง ΣF_x = 0: `T₁cos37° = T₂cos53°` และ ΣF_y = 0: `T₁sin37° + T₂sin53° = 50`', 'The knot has three forces: T₁ (up-left), T₂ (up-right) and W = 50 (down). ΣF_x = 0: `T₁cos37° = T₂cos53°`; ΣF_y = 0: `T₁sin37° + T₂sin53° = 50`.'),
        b('37° + 53° = 90° ใช้สูตรลัดได้ และ cos37° ≈ 0.8, cos53° ≈ 0.6 (สามเหลี่ยม 3-4-5): `T₁ = 50 × cos53° / sin90° = 50 × 0.6 = 30` และ `T₂ = 50 × 0.8 = 40`', '37° + 53° = 90°, so the shortcut applies, with cos37° ≈ 0.8 and cos53° ≈ 0.6 (the 3-4-5 triangle): `T₁ = 50 × cos53° / sin90° = 50 × 0.6 = 30` and `T₂ = 50 × 0.8 = 40`.'),
        b('ตรวจ: เชือกขวาชันกว่าจึงตึงกว่า 40 > 30 ถูกต้อง ตอบ A', 'Check: the right rope is steeper, so it should be tighter: 40 > 30. Answer A.'),
      ],
      calc: { got: () => (50 * Math.cos(rad(53))) / Math.sin(rad(90)), want: 30, tol: 0.15 },
    },
    {
      kind: 'example',
      q: b('วัตถุหนัก 40 N แขวนด้วยเชือก 2 เส้น แต่ละเส้นทำมุม 45° กับแนวราบ แรงตึงในเชือกแต่ละเส้นเท่าใด', 'A 40 N weight hangs from two ropes, each at 45° to the horizontal. Find the tension in each rope.'),
      choices: ['20 N', '40 N', '40√2 N', '20√2 N'],
      answer: 3,
      steps: [
        b('สมมาตร แรงตึงสองเส้นเท่ากัน แนวราบหักล้างกันเอง แนวดิ่ง: `2T sin45° = 40`', 'Symmetric, so the tensions are equal and their horizontal parts cancel. Vertically: `2T sin45° = 40`.'),
        b('`T = 40 / (2 × √2/2) = 40/√2 = 20√2 ≈ 28.3 N` ตอบ D (20 N คือแบ่งน้ำหนักครึ่งหนึ่ง ซึ่งถูกเฉพาะเมื่อเชือกตั้งตรง)', '`T = 40 / (2 × √2/2) = 40/√2 = 20√2 ≈ 28.3 N`. Answer D. (20 N just halves the weight, which is right only for vertical ropes.)'),
      ],
      calc: { got: () => 40 / (2 * Math.sin(rad(45))), want: 20 * Math.SQRT2, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: b(
        'ปมเชือกจุดหนึ่ง มีเชือกแนวราบดึงไปทางขวาด้วยแรง 60 N เชือกอีกเส้นดึงขึ้นไปทางซ้ายทำมุม 35° เหนือแนวราบ และเชือกเส้นที่สามห้อยวัตถุลงตรง ๆ ระบบนิ่ง วัตถุหนักเท่าใด',
        'At a knot, a horizontal cord pulls to the right with 60 N, a second cord pulls up and to the left at 35° above the horizontal, and a third cord hangs a weight straight down. The system is at rest. What is the weight?',
      ),
      choices: ['34.4 N', '42.0 N', '49.1 N', '85.7 N', NONE],
      answer: 1,
      steps: [
        b('แยกปมเชือกเป็นวัตถุ แรงที่กระทำ: 60 N ไปขวา, T ที่ 35° ขึ้นซ้าย, W ลง', 'Isolate the knot. Forces on it: 60 N to the right, T at 35° up-left, W down.'),
        b('ΣF_x = 0: `T cos35° = 60` ได้ `T = 60/0.819 ≈ 73.2 N`', 'ΣF_x = 0: `T cos35° = 60`, so `T = 60/0.819 ≈ 73.2 N`.'),
        b('ΣF_y = 0: `W = T sin35° = 73.2 × 0.574 ≈ 42.0 N` (หรือรวบเป็น `W = 60 tan35°`) ตอบ B (34.4 N คือ 60 sin35° ซึ่งลืมว่า T ไม่ใช่ 60 N, 49.1 N คือ 60 cos35°, 85.7 N คือ 60/tan35° ซึ่งสลับ sin กับ cos)', 'ΣF_y = 0: `W = T sin35° = 73.2 × 0.574 ≈ 42.0 N` (in one line, `W = 60 tan35°`). Answer B. (34.4 N is 60 sin35°, wrongly taking T as 60 N; 49.1 N is 60 cos35°; 85.7 N is 60/tan35°, with sin and cos swapped.)'),
      ],
      calc: { got: () => 60 * Math.tan(rad(35)), want: 42.0, tol: 0.05 },
    },
    {
      kind: 'example',
      q: b(
        'วัตถุหนัก 80 N ห้อยด้วยเชือกแนวดิ่งจากปม B ที่ปม B มีเชือกแนวราบดึงไปทางขวาไปผูกกับผนัง และเชือก AB ขึ้นไปทางซ้ายทำมุม 60° เหนือแนวราบ ไปยังปม A ที่ปม A มีเชือกแนวราบดึงไปทางซ้ายไปผูกกับผนังอีกด้าน และเชือกแนวดิ่งขึ้นไปผูกเพดาน ระบบนิ่ง เชือกแนวดิ่งจาก A ถึงเพดานตึงเท่าใด',
        'An 80 N weight hangs on a vertical cord from knot B. At B, a horizontal cord pulls to the right to a wall, and cord AB runs up and to the left at 60° above the horizontal to knot A. At A, a horizontal cord pulls to the left to the other wall, and a vertical cord goes up to the ceiling. Everything is at rest. What is the tension in the vertical cord from A to the ceiling?',
      ),
      choices: ['92.4 N', '80 N', '46.2 N', '160 N', NONE],
      answer: 1,
      steps: [
        b('เริ่มที่ปม B เพราะมีแรงที่รู้ค่า (80 N ลง) ΣF_y = 0: `T_AB sin60° = 80` ได้ `T_AB = 80/0.866 ≈ 92.4 N` ΣF_x = 0: เชือกแนวราบขวา `= T_AB cos60° ≈ 46.2 N`', 'Start at knot B, which has a known force (80 N down). ΣF_y = 0: `T_AB sin60° = 80`, so `T_AB = 80/0.866 ≈ 92.4 N`. ΣF_x = 0: the right-hand horizontal cord `= T_AB cos60° ≈ 46.2 N`.'),
        b('ย้ายไปปม A: เชือก AB ดึงปม A ลงไปทางขวาด้วย 92.4 N ที่ 60° ใต้แนวราบ (กฎข้อ 3: เชือกดึงทั้งสองปลายเข้าหากัน) ΣF_x = 0: เชือกแนวราบซ้าย `= 92.4 cos60° ≈ 46.2 N` ΣF_y = 0: เชือกเพดาน `= 92.4 sin60° = 80 N`', 'Move to knot A. Cord AB pulls A down and to the right with 92.4 N at 60° below the horizontal (the cord pulls both its ends towards each other). ΣF_x = 0: the left-hand horizontal cord `= 92.4 cos60° ≈ 46.2 N`. ΣF_y = 0: the ceiling cord `= 92.4 sin60° = 80 N`.'),
        b('ตรวจด้วยทั้งระบบ: แรงภายนอกแนวดิ่งมีแค่เชือกเพดานขึ้นกับน้ำหนัก 80 N ลง จึงต้องเท่ากัน ส่วนเชือกแนวราบสองเส้นดึงสวนกันด้วย 46.2 N เท่ากัน ตอบ B (92.4 N คือแรงตึงในเชือก AB)', 'Check with the whole system: the only vertical external forces are the ceiling cord up and the 80 N weight down, so they must be equal; the two horizontal cords pull opposite ways with the same 46.2 N. Answer B. (92.4 N is the tension in AB.)'),
      ],
      calc: { got: () => (80 / Math.sin(rad(60))) * Math.sin(rad(60)), want: 80, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: b(
        'ลากลังหนัก 300 N บนพื้นราบด้วยความเร็วคงที่ ด้วยเชือกแรง 100 N ทำมุม 30° เหนือแนวราบ สัมประสิทธิ์ความเสียดทานจลน์เท่าใด',
        'A 300 N crate is pulled across a level floor at constant velocity by a rope pulling with 100 N at 30° above the horizontal. What is μ_k?',
      ),
      choices: ['0.29', '0.33', '0.35', '0.40', NONE],
      answer: 2,
      steps: [
        b('ความเร็วคงที่ = สมดุล แนวราบ: `f = 100 cos30° = 86.6 N`', 'Constant velocity = equilibrium. Horizontally: `f = 100 cos30° = 86.6 N`.'),
        b('แนวดิ่ง: `N + 100 sin30° − 300 = 0` ได้ `N = 300 − 50 = 250 N` (เชือกช่วยยก พื้นจึงดันน้อยกว่าน้ำหนัก)', 'Vertically: `N + 100 sin30° − 300 = 0`, so `N = 300 − 50 = 250 N` (the rope helps lift, so the floor pushes less than the weight).'),
        b('`μ_k = f/N = 86.6/250 ≈ 0.35` ตอบ C (0.29 คือใช้ N = 300 N ซึ่งผิด)', '`μ_k = f/N = 86.6/250 ≈ 0.35`. Answer C. (0.29 uses N = 300 N, which is wrong.)'),
      ],
      calc: { got: () => (100 * Math.cos(rad(30))) / (300 - 100 * Math.sin(rad(30))), want: 0.35, tol: 0.005 },
    },
    {
      kind: 'example',
      q: b(
        'ป้ายหนัก 40 N แขวนที่กึ่งกลางสายเคเบิลที่ขึงระหว่างเสาสองต้น สายแต่ละข้างหย่อนลงทำมุม 5.0° ใต้แนวราบ แรงตึงในสายเท่าใด (sin5° ≈ 0.0872)',
        'A 40 N sign hangs from the middle of a cable stretched between two poles. Each half of the cable sags 5.0° below the horizontal. What is the tension in the cable? (sin5° ≈ 0.0872)',
      ),
      choices: ['20 N', '40 N', '20.1 N', '229 N', NONE],
      answer: 3,
      steps: [
        b('สมมาตร สองข้างตึงเท่ากัน T แนวดิ่ง: `2T sin5.0° = 40`', 'Symmetric, so both halves have the same T. Vertically: `2T sin5.0° = 40`.'),
        b('`T = 40 / (2 × 0.0872) ≈ 229 N` มากกว่าน้ำหนักป้ายเกือบ 6 เท่า เพราะสายเกือบเป็นแนวราบ องค์ประกอบแนวดิ่งของแต่ละข้างจึงเล็ก', '`T = 40 / (2 × 0.0872) ≈ 229 N`, almost six times the sign\'s weight, because the nearly horizontal cable has only a small vertical component.'),
        b('ตอบ D (20.1 N คือใช้ cos แทน sin ซึ่งเท่ากับคิดว่ามุม 5° วัดจากแนวดิ่ง, 20 N คือแบ่งน้ำหนักครึ่งหนึ่ง)', 'Answer D. (20.1 N uses cos instead of sin, as if the 5° were measured from the vertical; 20 N just halves the weight.)'),
      ],
      calc: { got: () => 40 / (2 * Math.sin(rad(5))), want: 229, tol: 0.6 },
    },

    // Quick checks
    {
      kind: 'check',
      q: b('โคมหนัก 60 N แขวนด้วยเชือก 2 เส้น ทำมุม 30° และ 60° กับแนวราบ แรงตึงในเชือกเส้นที่ทำมุม 30° เท่าใด', 'A 60 N lamp hangs from two ropes at 30° and 60° to the horizontal. What is the tension in the 30° rope?'),
      choices: ['30√3 N', '60 N', '20√3 N', '30 N'],
      answer: 3,
      why: b('30° + 60° = 90° ดังนั้น `T(30°) = W cos60° = 60 × 0.5 = 30 N` ส่วนเส้น 60° รับ `60 cos30° = 30√3 ≈ 52 N` (ชันกว่า รับมากกว่า)', '30° + 60° = 90°, so `T(30°) = W cos60° = 60 × 0.5 = 30 N`. The 60° rope takes `60 cos30° = 30√3 ≈ 52 N` (steeper, so more).'),
      calc: { got: () => (60 * Math.cos(rad(60))) / Math.sin(rad(90)), want: 30, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: b('เครื่องบินบินระดับด้วยความเร็วคงที่ แรงลัพธ์ที่กระทำต่อเครื่องเป็นอย่างไร', 'An aircraft cruises level at constant velocity. What is the net force on it?'),
      choices: [b('เป็นศูนย์', 'Zero'), b('ชี้ไปข้างหน้า เท่ากับแรงขับ', 'Forwards, equal to the thrust'), b('ชี้ขึ้น เท่ากับแรงยก', 'Upwards, equal to the lift'), b('ชี้ลง เท่ากับน้ำหนัก', 'Downwards, equal to the weight')],
      answer: 0,
      why: b('ความเร็วคงที่ = ไม่มีความเร่ง = สมดุล แรงลัพธ์เป็นศูนย์ แรงยก = น้ำหนัก และแรงขับ = แรงต้าน', 'Constant velocity means no acceleration, so equilibrium: zero net force. Lift = weight and thrust = drag.'),
    },
    {
      kind: 'check',
      q: b('ดันกล่องหนัก 150 N บนพื้นราบด้วยแรง 100 N ทำมุม 30° ใต้แนวราบ (ดันกดลง) แรงตั้งฉากจากพื้นเท่าใด', 'A 150 N box on a level floor is pushed with 100 N directed 30° below the horizontal. What is the normal force from the floor?'),
      choices: ['150 N', '100 N', '200 N', '237 N'],
      answer: 2,
      why: b('แรงดันมีองค์ประกอบกดลง `100 sin30° = 50 N` ΣF_y = 0: `N = 150 + 50 = 200 N` (100 N คือหักออกแทนการบวก ซึ่งเป็นกรณีดึงขึ้น)', 'The push has a downward part `100 sin30° = 50 N`. ΣF_y = 0: `N = 150 + 50 = 200 N`. (100 N subtracts instead of adding, which is the pulling-up case.)'),
      calc: { got: () => 150 + 100 * Math.sin(rad(30)), want: 200, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: b('กล่องไถลลงพื้นเอียง 20° ด้วยความเร็วคงที่ สัมประสิทธิ์ความเสียดทานจลน์เท่าใด', 'A box slides down a 20° incline at constant speed. What is μ_k?'),
      choices: ['0.34', '0.36', '0.94', '2.75'],
      answer: 1,
      why: b('ความเร็วคงที่ = สมดุล: `mg sin20° = μ_k mg cos20°` ได้ `μ_k = tan20° ≈ 0.36` (0.34 คือ sin20°, 0.94 คือ cos20°)', 'Constant speed = equilibrium: `mg sin20° = μ_k mg cos20°`, so `μ_k = tan20° ≈ 0.36`. (0.34 is sin20°; 0.94 is cos20°.)'),
      calc: { got: () => Math.tan(rad(20)), want: 0.36, tol: 0.005 },
    },
    {
      kind: 'check',
      q: b('ข้อใดอธิบาย "แรงที่ตัดกันที่จุดเดียว (concurrent forces)" ได้ถูกต้อง', 'Which describes concurrent forces correctly?'),
      choices: [
        b('แรงที่แนวแรงทั้งหมดผ่านจุดร่วมจุดเดียว', 'Forces whose lines of action all pass through one common point'),
        b('แรงที่มีขนาดเท่ากันทั้งหมด', 'Forces that all have the same size'),
        b('แรงที่กระทำพร้อมกันในเวลาเดียวกัน', 'Forces that act at the same moment'),
        b('แรงที่ขนานกันทั้งหมด', 'Forces that are all parallel'),
      ],
      answer: 0,
      why: b('concurrent หมายถึงแนวแรงตัดกันที่จุดเดียว แรงแบบนี้ทำให้หมุนไม่ได้ ΣF = 0 จึงพอสำหรับสมดุล แรงขนานกันบนคานไม่ใช่ concurrent และต้องคิดทอร์กด้วย', 'Concurrent means the lines of action meet at one point. Such forces cannot cause rotation, so ΣF = 0 is enough. Parallel forces along a beam are not concurrent and need torque as well.'),
    },
    {
      kind: 'check',
      q: b('แรงสามแรงขนาด 3 N, 4 N และ 5 N กระทำที่ห่วงเดียวกันแล้วห่วงสมดุล ถ้าตัดแรง 5 N ออก แรงลัพธ์ของสองแรงที่เหลือเป็นอย่างไร', 'Three forces of 3 N, 4 N and 5 N act on a ring and it is in equilibrium. If the 5 N force is removed, what is the resultant of the other two?'),
      choices: [b('0', '0'), b('7 N', '7 N'), b('5 N ทิศตรงข้ามกับแรง 5 N เดิม', '5 N, opposite to the old 5 N force'), b('5 N ทิศเดียวกับแรง 5 N เดิม', '5 N, in the same direction as the old 5 N force')],
      answer: 2,
      why: b('ตอนสมดุล แรง 5 N หักล้างผลลัพธ์ของอีกสองแรงพอดี ผลลัพธ์ของ 3 N กับ 4 N จึงมีขนาด 5 N (ตั้งฉากกัน `√(3² + 4²) = 5`) และชี้ทิศตรงข้ามกับแรง 5 N เดิม', 'In equilibrium the 5 N force exactly cancels the resultant of the other two. So the 3 N and 4 N forces combine to 5 N (they are perpendicular: `√(3² + 4²) = 5`), pointing opposite to the old 5 N force.'),
      calc: { got: () => Math.hypot(3, 4), want: 5 },
    },
    {
      kind: 'check',
      q: b('ก้อนไม้หนัก 100 N วางบนพื้นเอียง 30° ผูกเชือกขนานพื้นเอียงขึ้นไปผ่านรอกลื่นที่ยอด ห้อยวัตถุหนัก 70 N ไว้ ก้อนไม้ยังนิ่ง แรงเสียดทานที่กระทำต่อก้อนไม้คือข้อใด', 'A 100 N block sits on a 30° incline. A cord parallel to the slope runs up over a smooth pulley at the top to a hanging 70 N weight. The block stays at rest. What is the friction force on the block?'),
      choices: [b('20 N ชี้ขึ้นตามพื้นเอียง', '20 N up the slope'), b('50 N ชี้ลงตามพื้นเอียง', '50 N down the slope'), b('70 N ชี้ขึ้นตามพื้นเอียง', '70 N up the slope'), b('20 N ชี้ลงตามพื้นเอียง', '20 N down the slope')],
      answer: 3,
      why: b('วัตถุห้อยนิ่ง เชือกจึงตึง 70 N ดึงก้อนไม้ขึ้น ส่วนน้ำหนักดึงลงตามพื้นเอียง `100 sin30° = 50 N` ถ้าไม่มีแรงเสียดทาน ก้อนไม้จะถูกดึง **ขึ้น** (70 > 50) แรงเสียดทานสถิตจึงชี้ **ลง** ขนาด `70 − 50 = 20 N`', 'The hanging weight is at rest, so the cord pulls the block up the slope with 70 N. Gravity pulls it down the slope with `100 sin30° = 50 N`. Without friction the block would be dragged **up** (70 > 50), so static friction points **down** the slope, with size `70 − 50 = 20 N`.'),
      calc: { got: () => 70 - 100 * Math.sin(rad(30)), want: 20, tol: 1e-9 },
    },

    {
      kind: 'tip',
      pose: 'think',
      body: b(
        '**กับดักที่เจอบ่อยในบทสมดุล**\n\n- ลืมว่าความเร็วคงที่ก็คือสมดุล (แรงลัพธ์ศูนย์)\n- มุมวัดจากแนวดิ่ง แต่ยังใช้ sin กับแนวดิ่ง: ด้านที่ติดมุมใช้ cos เสมอ\n- คิดว่าแรงตั้งฉากเท่ากับน้ำหนักทุกครั้ง\n- แบ่งน้ำหนักครึ่งหนึ่งให้เชือกสองเส้นที่เอียง (ถูกเฉพาะเชือกตั้งตรง)\n- **เชือกที่ชันกว่ารับแรงมากกว่า** ใช้ตัดช้อยส์ได้ทันที\n- **เชือกยิ่งเกือบแนวราบ ยิ่งตึง** แรงตึงอาจมากกว่าน้ำหนักหลายเท่า\n- แรงเสียดทานสถิตบนพื้นเอียงอาจชี้ขึ้นหรือลงก็ได้ ขึ้นกับว่าแรงอื่นดันไปทางไหน\n- **มุมพิเศษ:** 37°/53° ใช้ 0.6/0.8 และถ้า θ₁ + θ₂ = 90° สูตรลัดตัวส่วนเป็น 1',
        '**Common traps in the equilibrium chapter**\n\n- Forgetting that constant velocity is equilibrium too (zero net force).\n- The angle is from the vertical but sin is still used for the vertical part: the side touching the angle takes cos.\n- Assuming the normal force always equals the weight.\n- Giving each of two slanted ropes half the weight (true only for vertical ropes).\n- **The steeper rope carries more**: an instant way to drop choices.\n- **The flatter the rope, the higher the tension**; it can be many times the weight.\n- Static friction on an incline can point up or down the slope, depending on the other forces.\n- **Special angles:** 37°/53° use 0.6/0.8, and if θ₁ + θ₂ = 90° the shortcut\'s denominator is 1.',
      ),
    },
    { kind: 'see', to: L('vectors'), label: b('ทบทวน: บวกเวกเตอร์และรูปหลายเหลี่ยมปิด', 'Review: adding vectors and closed polygons') },
    { kind: 'see', to: L('incline'), label: b('ทบทวน: แรงเสียดทานและพื้นเอียง', 'Review: friction and inclines') },
    { kind: 'see', to: L('torque'), label: b('ต่อด้วย: ทอร์กและสมดุลของวัตถุแข็งเกร็ง', 'Next: torque and rigid-body equilibrium') },
  ],
  quiz: [
    {
      id: 'e1',
      q: b('"วัตถุอยู่ในสมดุล" ภายใต้แรงที่ตัดกันที่จุดเดียว หมายความว่าอย่างไร', 'What does "an object is in equilibrium" under concurrent forces mean?'),
      choices: [b('วัตถุต้องหยุดนิ่งเท่านั้น', 'It must be at rest'), b('วัตถุไม่มีความเร่ง (นิ่ง หรือความเร็วคงที่)', 'It is not accelerating (at rest or at constant velocity)'), b('ไม่มีแรงใดกระทำต่อวัตถุเลย', 'No forces act on it at all'), b('วัตถุเคลื่อนที่ด้วยความเร่งคงที่', 'It moves with constant acceleration')],
      answer: 1,
      explain: b('สมดุล = ความเร่งเป็นศูนย์ = ΣF = 0 รวมทั้งกรณีเคลื่อนที่ด้วยความเร็วคงที่ แรงยังกระทำได้หลายแรง แต่หักล้างกันหมด', 'Equilibrium = zero acceleration = ΣF = 0, including motion at constant velocity. Many forces can act; they just cancel.'),
      lesson: L('equilibrium'),
    },
    {
      id: 'e2',
      q: b('เชือกเส้นเดียวแขวนวัตถุมวล 25 kg ให้นิ่งในแนวดิ่ง แรงตึงเชือกเท่าใด (g = 9.8 m/s²)', 'A single vertical cord holds a 25 kg mass at rest. What is the tension? (g = 9.8 m/s²)'),
      choices: ['25 N', '2.55 N', '122.5 N', '245 N', NONE],
      answer: 3,
      explain: b('ΣF_y = 0: `T = mg = 25 × 9.8 = 245 N` (25 N คือใช้มวลเป็นแรง)', 'ΣF_y = 0: `T = mg = 25 × 9.8 = 245 N`. (25 N uses the mass as a force.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 25 * g, want: 245, tol: 1e-9 },
    },
    {
      id: 'e3',
      q: b('วัตถุหนัก 200 N แขวนด้วยเชือกสองเส้นที่ทำมุม 30° กับแนวราบเท่ากัน แรงตึงในแต่ละเส้นเท่าใด', 'A 200 N weight hangs from two ropes, each at 30° to the horizontal. What is the tension in each?'),
      choices: ['100 N', '115 N', '200 N', '400 N'],
      answer: 2,
      explain: b('`2T sin30° = 200` ได้ `T = 200/(2 × 0.5) = 200 N` เท่ากับน้ำหนักทั้งก้อน (100 N คือแบ่งครึ่ง, 115 N คือใช้ cos30°)', '`2T sin30° = 200`, so `T = 200/(2 × 0.5) = 200 N`, as much as the whole weight. (100 N halves it; 115 N uses cos30°.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 200 / (2 * Math.sin(rad(30))), want: 200, tol: 1e-9 },
    },
    {
      id: 'e4',
      q: b('ปมเชือกมีเชือกแนวราบ เชือกเอียง 45° เหนือแนวราบ และวัตถุหนัก 50 N ห้อยอยู่ ระบบนิ่ง แรงตึงในเชือกแนวราบเท่าใด', 'A knot has a horizontal cord, a cord at 45° above the horizontal, and a 50 N weight hanging from it, all at rest. What is the tension in the horizontal cord?'),
      choices: ['50 N', '70.7 N', '35.4 N', '25 N', NONE],
      answer: 0,
      explain: b('ΣF_y = 0: `T sin45° = 50` และ ΣF_x = 0: `T_h = T cos45°` ดังนั้น `T_h = 50/tan45° = 50 N` (70.7 N คือแรงตึงในเชือกเอียง)', 'ΣF_y = 0: `T sin45° = 50`; ΣF_x = 0: `T_h = T cos45°`. So `T_h = 50/tan45° = 50 N`. (70.7 N is the tension in the slanted cord.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 50 / Math.tan(rad(45)), want: 50 },
    },
    {
      id: 'e5',
      q: b('แรง 100 N ทิศตะวันออก และ 100 N ทิศเหนือ กระทำที่ห่วง ต้องเพิ่มแรงที่สามอย่างไรห่วงจึงสมดุล', 'Forces of 100 N east and 100 N north act on a ring. What third force puts the ring in equilibrium?'),
      choices: [b('141 N ทิศตะวันออกเฉียงเหนือ', '141 N towards the north-east'), b('200 N ทิศตะวันตกเฉียงใต้', '200 N towards the south-west'), b('141 N ทิศตะวันตกเฉียงใต้', '141 N towards the south-west'), b('100 N ทิศใต้', '100 N towards the south')],
      answer: 2,
      explain: b('ผลลัพธ์ของสองแรงคือ `√(100² + 100²) ≈ 141 N` ชี้ตะวันออกเฉียงเหนือ แรงที่สามต้องเท่าผลลัพธ์แต่ทิศตรงข้าม: 141 N ตะวันตกเฉียงใต้', 'The two forces combine to `√(100² + 100²) ≈ 141 N` towards the north-east. The third force must match it in the opposite direction: 141 N towards the south-west.'),
      lesson: L('equilibrium'),
      calc: { got: () => Math.hypot(100, 100), want: 141, tol: 0.5 },
    },
    {
      id: 'e6',
      q: b('กล่องหนัก 80 N ถูกดึงด้วยแรง 40 N ทำมุม 30° เหนือแนวราบ กล่องไม่ลอยขึ้น แรงตั้งฉากจากพื้นเท่าใด', 'An 80 N box is pulled by a 40 N force at 30° above the horizontal and stays on the floor. What is the normal force?'),
      choices: ['80 N', '60 N', '100 N', '45.4 N'],
      answer: 1,
      explain: b('แรงดึงยกขึ้น `40 sin30° = 20 N` ΣF_y = 0: `N = 80 − 20 = 60 N` (100 N คือบวกแทนการลบ)', 'The pull lifts with `40 sin30° = 20 N`. ΣF_y = 0: `N = 80 − 20 = 60 N`. (100 N adds instead of subtracting.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 80 - 40 * Math.sin(rad(30)), want: 60, tol: 1e-9 },
    },
    {
      id: 'e7',
      q: b('กล่องหนัก 100 N วางนิ่งบนพื้นเอียง 30° แรงเสียดทานที่กระทำต่อกล่องคือข้อใด', 'A 100 N box rests on a 30° incline. What is the friction force on it?'),
      choices: [b('50 N ชี้ลงตามพื้นเอียง', '50 N down the slope'), b('86.6 N ชี้ขึ้นตามพื้นเอียง', '86.6 N up the slope'), b('0 N', '0 N'), b('50 N ชี้ขึ้นตามพื้นเอียง', '50 N up the slope')],
      answer: 3,
      explain: b('ถ้าไม่มีแรงเสียดทาน กล่องจะไถลลงด้วยแรง `100 sin30° = 50 N` แรงเสียดทานสถิตจึงชี้ขึ้นและเท่ากับ 50 N พอดี (86.6 N คือแรงตั้งฉาก 100 cos30°)', 'Without friction the box would slide down under `100 sin30° = 50 N`, so static friction points up the slope and equals exactly 50 N. (86.6 N is the normal force, 100 cos30°.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 100 * Math.sin(rad(30)), want: 50, tol: 1e-9 },
    },
    {
      id: 'e8',
      q: b('ค่อย ๆ เพิ่มมุมพื้นเอียง ก้อนไม้เริ่มไถลเมื่อมุมถึง 35° สัมประสิทธิ์ความเสียดทานสถิตเท่าใด', 'An incline is raised slowly and a wooden block starts to slide at 35°. What is μ_s?'),
      choices: ['0.57', '0.70', '0.82', '1.43', NONE],
      answer: 1,
      explain: b('ตอนจวนไถล `mg sin35° = μ_s mg cos35°` ได้ `μ_s = tan35° ≈ 0.70` (0.57 คือ sin35°, 0.82 คือ cos35°)', 'On the verge of sliding `mg sin35° = μ_s mg cos35°`, so `μ_s = tan35° ≈ 0.70`. (0.57 is sin35°; 0.82 is cos35°.)'),
      lesson: L('equilibrium'),
      calc: { got: () => Math.tan(rad(35)), want: 0.7, tol: 0.005 },
    },
    {
      id: 'e9',
      q: b('ก้อนไม้หนัก 50 N บนโต๊ะ ผูกเชือกผ่านรอกลื่นไปยังวัตถุหนัก 15 N ที่ห้อยอยู่ ก้อนไม้เลื่อนไปด้วยความเร็วคงที่ สัมประสิทธิ์ความเสียดทานจลน์เท่าใด', 'A 50 N block on a table is tied over a smooth pulley to a hanging 15 N weight. The block slides at constant velocity. What is μ_k?'),
      choices: ['0.30', '3.33', '0.23', '0.15'],
      answer: 0,
      explain: b('ความเร็วคงที่ = สมดุล: แรงตึง = 15 N (ก้อนห้อยสมดุล) = แรงเสียดทาน และ N = 50 N ดังนั้น `μ_k = 15/50 = 0.30`', 'Constant velocity = equilibrium: tension = 15 N (the hanging weight balances) = friction, and N = 50 N. So `μ_k = 15/50 = 0.30`.'),
      lesson: L('equilibrium'),
      calc: { got: () => 15 / 50, want: 0.3, tol: 1e-9 },
    },
    {
      id: 'e10',
      q: b('โคมหนัก 100 N แขวนด้วยเชือกสองเส้น ทำมุม 30° และ 60° กับแนวราบ แรงตึงในเชือกเส้นที่ทำมุม 60° เท่าใด', 'A 100 N lamp hangs from two ropes at 30° and 60° to the horizontal. What is the tension in the 60° rope?'),
      choices: ['50.0 N', '57.7 N', '100 N', '86.6 N', NONE],
      answer: 3,
      explain: b('30° + 60° = 90°: `T(60°) = W cos30° / sin90° = 100 × 0.866 = 86.6 N` เส้นที่ชันกว่ารับมากกว่า (เส้น 30° รับ 50.0 N)', '30° + 60° = 90°: `T(60°) = W cos30° / sin90° = 100 × 0.866 = 86.6 N`. The steeper rope carries more (the 30° rope takes 50.0 N).'),
      lesson: L('equilibrium'),
      calc: { got: () => (100 * Math.cos(rad(30))) / Math.sin(rad(90)), want: 86.6, tol: 0.05 },
    },
    {
      id: 'e11',
      q: b('โคมแขวนด้วยเชือกสองเส้น ทำมุม 30° และ 60° กับแนวราบ เชือกแต่ละเส้นรับแรงตึงได้ไม่เกิน 200 N แขวนโคมหนักได้มากที่สุดเท่าใดโดยเชือกไม่ขาด', 'A lamp hangs from two ropes at 30° and 60° to the horizontal. Each rope can take at most 200 N. What is the heaviest lamp they can hold?'),
      choices: ['231 N', '400 N', '200 N', '346 N', NONE],
      answer: 0,
      explain: b('30° + 60° = 90°: เส้น 60° รับ `W cos30° = 0.866W` เส้น 30° รับ `W cos60° = 0.5W` เส้นที่ชันกว่า (60°) ถึงขีดจำกัดก่อนเสมอ จึงคิดจากเส้นนั้น: `0.866W = 200` ได้ `W = 200/0.866 ≈ 231 N` (ตอนนั้นเส้น 30° ตึงแค่ 115 N) (400 N คือคิดจากเส้น 30° ซึ่งเส้น 60° จะขาดไปก่อนแล้ว)', '30° + 60° = 90°: the 60° rope carries `W cos30° = 0.866W` and the 30° rope `W cos60° = 0.5W`. The steeper (60°) rope always reaches its limit first, so work from it: `0.866W = 200`, giving `W = 200/0.866 ≈ 231 N` (the 30° rope then carries only 115 N). (400 N works from the 30° rope, but the 60° rope would already have snapped.)'),
      lesson: L('equilibrium'),
      calc: { got: () => 200 / Math.cos(rad(30)), want: 231, tol: 0.1 },
    },
  ],
};

// ─── Ch. 5 · Equilibrium of a Rigid Body under Coplanar Forces ─────────────

const torque: Lesson = {
  id: 'torque',
  title: b('ทอร์ก (โมเมนต์) และสมดุลของวัตถุแข็งเกร็ง', 'Torque and the equilibrium of a rigid body'),
  summary: b(
    'ทอร์ก τ = rF sinθ และแขนโมเมนต์ เงื่อนไขสมดุลสองข้อ (ΣF = 0 และ Στ = 0) จุดศูนย์ถ่วงรวมถึงน้ำหนักและสมดุลของเครื่องบิน และเทคนิคเลือกแกนหมุนให้แรงที่ไม่รู้ค่าหายไป ใช้แก้โจทย์คาน กระดานหก บานพับ และบันได',
    'Torque τ = rF sinθ and the lever arm, the two conditions for equilibrium (ΣF = 0 and Στ = 0), the centre of gravity including aircraft weight and balance, and choosing the axis so unknown forces drop out. Used for beams, seesaws, hinges and ladders.',
  ),
  minutes: 25,
  weight: b('ฐานของเรื่องคาน คาน-รอก และน้ำหนักและสมดุลของเครื่องบิน', 'The base for beams, levers and aircraft weight and balance'),
  group: PHY.mechanics,
  ref: SCHAUM(5),
  covers: ['S5:torque', 'S5:two-conditions-for-equilibrium', 'S5:center-of-gravity', 'S5:position-of-the-axis-is-arbitrary'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Torque (moment), τ', th: 'ทอร์ก (โมเมนต์)', note: b('ความสามารถของแรงในการทำให้หมุน', 'how effective a force is at causing rotation') },
        { en: 'Axis (pivot, fulcrum)', th: 'แกนหมุน (จุดหมุน, จุดค้ำ)' },
        { en: 'Lever arm (moment arm)', th: 'แขนโมเมนต์', note: b('ระยะตั้งฉากจากแกนถึงแนวแรง', 'perpendicular distance from the axis to the line of the force') },
        { en: 'Clockwise / counterclockwise', th: 'ตามเข็มนาฬิกา / ทวนเข็มนาฬิกา' },
        { en: 'Rigid body', th: 'วัตถุแข็งเกร็ง (ไม่เปลี่ยนรูป)' },
        { en: 'Coplanar forces', th: 'แรงที่อยู่ในระนาบเดียวกัน' },
        { en: 'Couple', th: 'แรงคู่ควบ', note: b('สองแรงเท่ากัน ทิศตรงข้าม ไม่อยู่ในแนวเดียวกัน', 'two equal, opposite forces not on one line') },
        { en: 'Centre of gravity (CG)', th: 'จุดศูนย์ถ่วง' },
        { en: 'Datum / arm (weight and balance)', th: 'เส้นอ้างอิง / ระยะแขน (การคำนวณน้ำหนักและสมดุล)' },
        { en: 'Hinge / reaction force', th: 'บานพับ / แรงปฏิกิริยาที่จุดรองรับ' },
      ],
    },

    { kind: 'heading', text: b('ทอร์กหรือโมเมนต์ (Torque)', 'Torque (moment)') },
    {
      kind: 'text',
      body: b(
        '**ทอร์ก (torque) หรือโมเมนต์ (moment)** รอบแกนหนึ่ง คือ **การวัดว่าแรงนั้นทำให้วัตถุหมุนรอบแกนได้ดีแค่ไหน** แรงเท่ากันอาจหมุนได้มากหรือไม่หมุนเลย ขึ้นกับว่ากระทำที่ไหนและในทิศใด\n\nนิยาม: `τ = rF sinθ` เมื่อ r คือระยะจากแกนถึงจุดที่แรงกระทำ และ θ คือมุมระหว่างแนว r กับแนวแรง F อ่านได้สองแบบที่ให้ผลเท่ากัน\n\n- `r × (F sinθ)`: r คูณ **องค์ประกอบของแรงที่ตั้งฉากกับ r** (ส่วนที่ขนานกับ r แค่ดึงหรือดันแกน ไม่ทำให้หมุน)\n- `F × (r sinθ)`: แรงคูณ **แขนโมเมนต์ (lever arm)** ซึ่งคือ **ระยะตั้งฉากจากแกนถึงแนวแรง** `τ = F × lever arm`\n\nหน่วย **N·m** (ไม่เรียกว่าจูล แม้หน่วยเหมือนกัน เพราะทอร์กไม่ใช่งาน)\n\n**เครื่องหมาย:** ทอร์กที่ทำให้หมุน **ทวนเข็มนาฬิกาเป็นบวก ตามเข็มนาฬิกาเป็นลบ**\n\nทอร์กเป็นศูนย์เมื่อ: แรงเป็นศูนย์, กระทำที่แกนพอดี (r = 0), หรือ **แนวแรงผ่านแกน** (θ = 0° หรือ 180°) ดันประตูตรงบานพับหรือดันในแนวของบานประตูเข้าหาบานพับ ประตูไม่หมุน\n\nเพราะอย่างนี้ลูกบิดประตูจึงอยู่ไกลบานพับ ประแจด้ามยาวคลายน็อตง่ายกว่า และการดึงตั้งฉากกับด้ามได้ทอร์กมากที่สุด (sin90° = 1)',
        '**Torque** (or **moment**) about an axis is **a measure of how effective a force is at turning an object about that axis**. The same force can turn a lot or not at all, depending on where and in which direction it acts.\n\nDefinition: `τ = rF sinθ`, where r is the distance from the axis to the point where the force acts, and θ is the angle between the line of r and the line of F. It can be read two equivalent ways:\n\n- `r × (F sinθ)`: r times **the part of the force perpendicular to r** (the part along r only pulls or pushes on the axis and turns nothing)\n- `F × (r sinθ)`: the force times the **lever arm**, which is **the perpendicular distance from the axis to the line of the force**: `τ = F × lever arm`\n\nUnit: **N·m** (not called joules, although the units match, because torque is not work).\n\n**Signs:** a torque that turns things **counterclockwise is positive, clockwise is negative**.\n\nTorque is zero when the force is zero, when it acts at the axis (r = 0), or when **its line of action passes through the axis** (θ = 0° or 180°). Push a door at the hinge, or along the door towards the hinge, and it will not turn.\n\nThat is why a door handle sits far from the hinges, a long spanner loosens a nut more easily, and pulling at right angles to the handle gives the most torque (sin90° = 1).',
      ),
    },
    {
      kind: 'formula',
      label: b('ทอร์ก', 'Torque'),
      expr: 'τ = rF sinθ = F × (lever arm)   ·   lever arm = r sinθ',
      vars: [
        { sym: 'r', meaning: b('ระยะจากแกนถึงจุดที่แรงกระทำ (m)', 'distance from the axis to the point where the force acts (m)') },
        { sym: 'F', meaning: b('ขนาดของแรง (N)', 'size of the force (N)') },
        { sym: 'θ', meaning: b('มุมระหว่างแนว r กับแนวแรง', 'angle between the line of r and the line of F') },
        { sym: 'τ', meaning: b('ทอร์ก (N·m) ทวนเข็ม +, ตามเข็ม −', 'torque (N·m), counterclockwise +, clockwise −') },
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-lever-arm',
      caption: b(
        'เส้นประสีม่วงคือแขนโมเมนต์ r sinθ ลองหมุนมุม θ: ที่ 90° แขนโมเมนต์ยาวที่สุด ทอร์กมากที่สุด ที่ 0° หรือ 180° แนวแรงผ่านแกน ทอร์กเป็นศูนย์ และเกิน 180° แรงชี้ลง ทอร์กกลายเป็นตามเข็ม (ลบ)',
        'The dashed purple line is the lever arm r sinθ. Turn θ: at 90° the lever arm and torque are largest; at 0° or 180° the line of the force passes the axis and the torque is zero; past 180° the force points down and the torque turns clockwise (negative).',
      ),
    },

    { kind: 'heading', text: b('เงื่อนไขสมดุลสองข้อ (Two conditions for equilibrium)', 'The two conditions for equilibrium') },
    {
      kind: 'text',
      body: b(
        'วัตถุแข็งเกร็ง (rigid body) ที่มีแรงหลายแรงในระนาบเดียวกัน (coplanar) แต่แนวแรงไม่ตัดกันที่จุดเดียว อาจไม่เลื่อนที่แต่ยัง **หมุน** ได้ จึงต้องมีสองเงื่อนไขพร้อมกัน\n\n- **เงื่อนไขที่ 1 (เงื่อนไขแรง):** ผลรวมเวกเตอร์ของแรงเป็นศูนย์ `ΣF_x = 0`, `ΣF_y = 0` → ไม่เลื่อนที่ (ไม่มีความเร่งเชิงเส้น)\n- **เงื่อนไขที่ 2 (เงื่อนไขทอร์ก):** รอบแกนใดก็ได้ที่ตั้งฉากกับระนาบของแรง ผลรวมทอร์กเป็นศูนย์ `Στ = 0` → ไม่เริ่มหมุน (ไม่มีความเร่งเชิงมุม)\n\nเงื่อนไขที่ 2 พูดอีกแบบคือ **หลักของโมเมนต์ (principle of moments): ผลรวมโมเมนต์ตามเข็ม = ผลรวมโมเมนต์ทวนเข็ม** ซึ่งเป็นวิธีคิดที่เร็วที่สุดในโจทย์กระดานหกและคาน\n\nทำไมเงื่อนไขแรกไม่พอ? ดู **แรงคู่ควบ (couple)**: หมุนพวงมาลัยด้วยสองมือ แรงสองแรงเท่ากันทิศตรงข้าม ΣF = 0 แต่พวงมาลัยหมุน เพราะ Στ ≠ 0',
        'A rigid body acted on by forces in one plane (coplanar) whose lines do not meet at one point may not shift but can still **rotate**. So two conditions must hold together:\n\n- **First (force) condition:** the vector sum of the forces is zero, `ΣF_x = 0`, `ΣF_y = 0` → no shifting (no linear acceleration).\n- **Second (torque) condition:** about any axis perpendicular to the plane of the forces, the torques add to zero, `Στ = 0` → no starting to turn (no angular acceleration).\n\nThe second condition is the **principle of moments: total clockwise moment = total counterclockwise moment**, the quickest way to think about seesaws and beams.\n\nWhy is the first condition not enough? Think of a **couple**: turning a steering wheel with two hands applies two equal, opposite forces. ΣF = 0, yet the wheel turns, because Στ ≠ 0.',
      ),
    },
    {
      kind: 'formula',
      label: b('สมดุลของวัตถุแข็งเกร็ง', 'Equilibrium of a rigid body'),
      expr: 'ΣF_x = 0   ·   ΣF_y = 0   ·   Στ = 0   (Σ τ_clockwise = Σ τ_counterclockwise)',
      vars: [{ sym: 'Στ', meaning: b('ผลรวมทอร์กรอบแกนที่เลือก (ทวนเข็ม +, ตามเข็ม −)', 'sum of torques about the chosen axis (counterclockwise +, clockwise −)') }],
    },

    { kind: 'heading', text: b('จุดศูนย์ถ่วง (Center of gravity)', 'The centre of gravity') },
    {
      kind: 'text',
      body: b(
        '**จุดศูนย์ถ่วง (centre of gravity, CG)** คือจุดที่เราถือได้ว่า **น้ำหนักทั้งหมดของวัตถุรวมอยู่ที่นั่น** แนวของแรงน้ำหนักผ่านจุดนี้ ถ้าออกแรงขึ้นเพียงแรงเดียวขนาดเท่าน้ำหนัก ผ่านจุดศูนย์ถ่วง วัตถุจะสมดุล (เหมือนเอานิ้วรองไม้บรรทัดที่กึ่งกลาง)\n\n- วัตถุ **สม่ำเสมอ (uniform)** และสมมาตร จุดศูนย์ถ่วงอยู่ที่กึ่งกลางทางเรขาคณิต: คานสม่ำเสมอยาว L มี CG ที่ L/2 **ในโจทย์ทุกข้อ ต้องใส่น้ำหนักคานที่จุดนี้ด้วย**\n- หลายชิ้นรวมกัน: CG คือค่าเฉลี่ยถ่วงน้ำหนักของตำแหน่ง `x_cg = Σ(Wᵢxᵢ) / ΣWᵢ`\n- วัตถุที่แขวนจากจุดหนึ่งแล้วนิ่ง จุดศูนย์ถ่วงจะอยู่ใต้จุดแขวนพอดี (ไม่งั้นน้ำหนักจะให้ทอร์กหมุนมันต่อ)\n\n**การบิน: น้ำหนักและสมดุล (weight and balance)** ก่อนบินต้องคำนวณ CG ของเครื่องให้อยู่ในช่วงที่อนุญาต โดยวัดระยะ (arm) ของทุกน้ำหนักจากเส้นอ้างอิง (datum) แล้ว `CG = โมเมนต์รวม / น้ำหนักรวม` ถ้า CG อยู่หน้าเกินไปเครื่องจะหัวหนัก ยกหัวยาก ถ้าอยู่หลังเกินไปเครื่องจะไม่เสถียรและควบคุมยาก',
        'The **centre of gravity (CG)** is the point where **the whole weight of an object can be taken to act**; the line of the weight passes through it. A single upward force equal to the weight, applied through the CG, keeps the object in equilibrium (like balancing a ruler on one finger at its middle).\n\n- For a **uniform**, symmetric object the CG is at the geometric centre: a uniform beam of length L has its CG at L/2. **In every problem, put the beam\'s weight there.**\n- For several pieces, the CG is the weight-averaged position: `x_cg = Σ(Wᵢxᵢ) / ΣWᵢ`.\n- An object hanging at rest from one point has its CG directly below that point (otherwise its weight would keep turning it).\n\n**Flying: weight and balance.** Before flight the aircraft\'s CG must be inside the allowed range. Measure every weight\'s arm from a reference datum, then `CG = total moment / total weight`. Too far forward and the aircraft is nose-heavy and hard to rotate; too far aft and it becomes unstable and hard to control.',
      ),
    },
    {
      kind: 'formula',
      label: b('จุดศูนย์ถ่วงของหลายชิ้น (หรือ CG ของเครื่องบิน)', 'Centre of gravity of several pieces (or an aircraft\'s CG)'),
      expr: 'x_cg = Σ(Wᵢ xᵢ) / ΣWᵢ = total moment / total weight',
      vars: [
        { sym: 'Wᵢ', meaning: b('น้ำหนักแต่ละชิ้น (N) ใช้มวลแทนได้ถ้า g เท่ากัน', 'weight of each piece (N); masses work too if g is the same') },
        { sym: 'xᵢ', meaning: b('ตำแหน่งของแต่ละชิ้นจากจุดอ้างอิง (m)', 'position of each piece from the reference (m)') },
      ],
    },
    {
      kind: 'figure',
      id: 'pm1-beam',
      caption: b(
        'กระดานหก: ทอร์กทวนเข็มของคนซ้าย W₁d₁ ต้องเท่ากับทอร์กตามเข็มของคนขวา W₂d₂ readout บอกตำแหน่งที่สมดุล ลองสลับเป็นคานบนสองจุดรองรับ แล้วเลื่อนของไปใกล้ปลายขวา: จุดรองรับขวารับแรงมากขึ้น ผลรวม R₁ + R₂ เท่ากับน้ำหนักรวมเสมอ',
        'Seesaw: the counterclockwise torque of the left child W₁d₁ must equal the clockwise torque of the right child W₂d₂; the readout gives the balance point. Switch to the beam on two supports and slide the load towards the right end: the right support takes more, and R₁ + R₂ always equals the total weight.',
      ),
    },

    { kind: 'heading', text: b('ตำแหน่งแกนเลือกได้อิสระ (Position of the axis is arbitrary)', 'The position of the axis is arbitrary') },
    {
      kind: 'text',
      body: b(
        'ถ้าวัตถุผ่านเงื่อนไขแรง (ΣF = 0) แล้ว และผลรวมทอร์กเป็นศูนย์รอบแกนหนึ่ง มันจะเป็นศูนย์ **รอบทุกแกน** ที่ขนานกัน เราจึง **เลือกแกนตรงไหนก็ได้** และควรเลือกให้ฉลาด\n\n**เลือกแกนให้ผ่านจุดที่มีแรงที่ไม่รู้ค่า** แนวแรงนั้นจะผ่านแกน (θ = 0) ทอร์กของมันเป็นศูนย์ และหายไปจากสมการทอร์ก เหลือตัวไม่รู้ค่าน้อยลง เช่น คานบนสองจุดรองรับ เลือกแกนที่จุดรองรับซ้ายจะหาแรงที่จุดรองรับขวาได้ทันที หรือคานติดบานพับที่ผนัง เลือกแกนที่บานพับ แรงบานพับ (ซึ่งมักไม่รู้ทั้งขนาดและทิศ) หายไปทั้งคู่\n\nขั้นตอนมาตรฐาน:',
        'If an object satisfies the force condition (ΣF = 0) and the torques add to zero about one axis, they add to zero **about every parallel axis**. So the axis **can be put anywhere**, and it pays to choose wisely.\n\n**Put the axis through a point where an unknown force acts.** Its line then passes through the axis (θ = 0), its torque is zero, and it drops out of the torque equation, leaving fewer unknowns. For a beam on two supports, take the axis at the left support and the right support force comes out at once. For a beam hinged to a wall, take the axis at the hinge, and both unknown hinge components (often unknown in size and direction) vanish.\n\nThe standard method:',
      ),
    },
    {
      kind: 'list',
      ordered: true,
      items: [
        b('วาดแผนภาพแรงของวัตถุ ใส่น้ำหนักของวัตถุเองที่จุดศูนย์ถ่วง และแรงที่จุดรองรับ บานพับ หรือเชือกทุกแรง', 'Draw the free-body diagram, with the object\'s own weight at its CG and every support, hinge and rope force.'),
        b('เลือกแกนที่แรงไม่รู้ค่ากระทำ (ถ้ามีหลายตัว เลือกจุดที่ตัดได้มากที่สุด)', 'Choose the axis where an unknown force acts (if there are several, the point that removes the most).'),
        b('เขียน Στ = 0 รอบแกนนั้น ใช้แขนโมเมนต์ที่ตั้งฉากกับแนวแรง และเครื่องหมายทวนเข็ม +, ตามเข็ม −', 'Write Στ = 0 about that axis, using perpendicular lever arms and the sign rule counterclockwise +, clockwise −.'),
        b('เขียน ΣF_x = 0 และ ΣF_y = 0 หาแรงที่เหลือ (เช่น องค์ประกอบของแรงบานพับ)', 'Write ΣF_x = 0 and ΣF_y = 0 for the remaining forces (such as the hinge components).'),
        b('ตรวจ: ผลรวมแรงขึ้นต้องเท่ากับน้ำหนักรวม และคำตอบต้องสมเหตุสมผล', 'Check: the upward forces must add up to the total weight, and the answers must make sense.'),
      ],
    },
    {
      kind: 'text',
      body: b(
        'โจทย์มาตรฐานที่ควรรู้จัก:\n\n- **คานบนสองจุดรองรับ:** จุดรองรับที่ใกล้ของหนักกว่ารับแรงมากกว่า และ R₁ + R₂ = น้ำหนักรวม\n- **คานติดบานพับ + เชือกเฉียง:** ทอร์กรอบบานพับ หาแรงตึง (ใช้เฉพาะองค์ประกอบของแรงตึงที่ตั้งฉากกับคาน T sinθ) แล้วใช้ ΣF หาแรงบานพับแนวราบและแนวดิ่ง\n- **บันไดพิงผนังลื่น:** ผนังลื่นดันได้แค่แนวราบ ทอร์กรอบเท้าบันไดหาแรงผนัง แล้วแรงเสียดทานที่พื้น = แรงผนัง และแรงตั้งฉากที่พื้น = น้ำหนักรวม\n- **คนสองคนแบกคานสม่ำเสมอ:** ถ้าไม่มีของอื่น แต่ละคนรับครึ่งหนึ่ง (แม้คานเอียง) ถ้ามีของวาง คนที่อยู่ใกล้ของรับมากกว่า\n- **คานงัด (lever):** แรงที่ใช้ × แขนของแรง = น้ำหนัก × แขนของน้ำหนัก',
        'Standard problems to recognise:\n\n- **Beam on two supports:** the support nearer the heavy load takes more, and R₁ + R₂ = total weight.\n- **Hinged beam + slanted cable:** torques about the hinge give the tension (only the part of the tension perpendicular to the beam, T sinθ, counts); then ΣF gives the horizontal and vertical hinge forces.\n- **Ladder against a smooth wall:** a smooth wall can push only horizontally. Torques about the foot give the wall force; then friction at the floor = wall force, and the floor\'s normal force = total weight.\n- **Two people carrying a uniform beam:** with no other load each takes half (even if the beam is tilted); with a load, the person nearer the load takes more.\n- **Lever:** effort × effort arm = load × load arm.',
      ),
    },

    // Worked examples
    {
      kind: 'example',
      q: b(
        'ช่างใช้ประแจยาว 25 cm ออกแรง 80 N ที่ปลายด้าม โดยแรงทำมุม 60° กับด้ามประแจ ทอร์กรอบน็อตเท่าใด',
        'A mechanic pulls with 80 N at the end of a 25 cm spanner, the force making 60° with the handle. What is the torque about the nut?',
      ),
      choices: ['20.0 N·m', '17.3 N·m', '10.0 N·m', '1,732 N·m', NONE],
      answer: 1,
      steps: [
        b('แปลงหน่วย: r = 25 cm = 0.25 m และ θ = 60° คือมุมระหว่าง r (ตามด้าม) กับแรง', 'Units first: r = 25 cm = 0.25 m, and θ = 60° is the angle between r (along the handle) and the force.'),
        b('`τ = rF sinθ = 0.25 × 80 × sin60° = 20 × 0.866 ≈ 17.3 N·m`', '`τ = rF sinθ = 0.25 × 80 × sin60° = 20 × 0.866 ≈ 17.3 N·m`.'),
        b('ตอบ B (20.0 N·m คือลืม sinθ ซึ่งถูกเฉพาะเมื่อดึงตั้งฉาก, 10.0 N·m คือใช้ cos60°, 1,732 คือใช้ cm)', 'Answer B. (20.0 N·m forgets sinθ, right only for a perpendicular pull; 10.0 N·m uses cos60°; 1,732 uses cm.)'),
      ],
      calc: { got: () => 0.25 * 80 * Math.sin(rad(60)), want: 17.3, tol: 0.05 },
    },
    {
      kind: 'example',
      q: b(
        'เด็กหนัก 300 N นั่งห่างจุดหมุนของกระดานหก 2.0 m ทางซ้าย เด็กอีกคนหนัก 400 N ต้องนั่งห่างจุดหมุนเท่าใดทางขวา กระดานหกจึงสมดุล (กระดานสม่ำเสมอ จุดหมุนอยู่กึ่งกลาง)',
        'A 300 N child sits 2.0 m to the left of a seesaw\'s pivot. Where must a 400 N child sit on the right for balance? (Uniform board, pivot at its centre.)',
      ),
      choices: ['2.67 m', '2.0 m', '1.5 m', '1.0 m', NONE],
      answer: 2,
      steps: [
        b('เลือกแกนที่จุดหมุน: แรงที่จุดหมุนหายไป และน้ำหนักกระดาน (กระทำที่จุดหมุน) ให้ทอร์กศูนย์', 'Take the axis at the pivot: the pivot force drops out, and the board\'s weight (acting at the pivot) gives zero torque.'),
        b('โมเมนต์ทวนเข็ม = โมเมนต์ตามเข็ม: `300 × 2.0 = 400 × d`', 'Counterclockwise moment = clockwise moment: `300 × 2.0 = 400 × d`.'),
        b('`d = 600/400 = 1.5 m` คนที่หนักกว่านั่งใกล้จุดหมุนกว่า ตอบ C (2.67 m คือกลับอัตราส่วน)', '`d = 600/400 = 1.5 m`: the heavier child sits closer. Answer C. (2.67 m flips the ratio.)'),
      ],
      calc: { got: () => (300 * 2.0) / 400, want: 1.5 },
    },
    {
      kind: 'example',
      q: b(
        'คานสม่ำเสมอยาว 6.0 m หนัก 400 N วางบนจุดรองรับที่ปลายทั้งสอง มีกล่องหนัก 1,000 N วางห่างปลายซ้าย 2.0 m จุดรองรับซ้ายรับแรงเท่าใด',
        'A uniform 6.0 m beam weighing 400 N rests on supports at both ends. A 1,000 N crate sits 2.0 m from the left end. What force does the left support provide?',
      ),
      choices: ['533 N', '700 N', '1,400 N', '867 N', NONE],
      answer: 3,
      steps: [
        b('น้ำหนักคาน 400 N กระทำที่กึ่งกลาง (3.0 m) เลือกแกนที่ **ปลายขวา** เพื่อให้ R₂ หายไปและได้ R₁ โดยตรง', 'The beam\'s 400 N acts at its centre (3.0 m). Take the axis at the **right end** so R₂ drops out and R₁ comes straight out.'),
        b('รอบปลายขวา: R₁ อยู่ห่าง 6.0 m (ทวนเข็ม) คานห่าง 3.0 m และกล่องห่าง 6.0 − 2.0 = 4.0 m (ตามเข็ม): `R₁ × 6.0 = 400 × 3.0 + 1,000 × 4.0 = 5,200` ได้ `R₁ ≈ 867 N`', 'About the right end: R₁ is 6.0 m away (counterclockwise); the beam is 3.0 m away and the crate 6.0 − 2.0 = 4.0 m away (clockwise): `R₁ × 6.0 = 400 × 3.0 + 1,000 × 4.0 = 5,200`, so `R₁ ≈ 867 N`.'),
        b('ตรวจด้วย ΣF_y = 0: `R₂ = 1,400 − 867 = 533 N` จุดรองรับซ้ายใกล้กล่องกว่าจึงรับมากกว่า ถูกต้อง ตอบ D (533 N คือแรงที่จุดรองรับขวา, 700 N คือแบ่งครึ่งเฉย ๆ)', 'Check with ΣF_y = 0: `R₂ = 1,400 − 867 = 533 N`. The left support is nearer the crate, so it should take more, and it does. Answer D. (533 N is the right support; 700 N just halves the total.)'),
      ],
      calc: { got: () => (400 * 3.0 + 1000 * (6.0 - 2.0)) / 6.0, want: 867, tol: 0.5 },
    },
    {
      kind: 'example',
      q: b(
        'คานสม่ำเสมอหนัก 200 N ติดบานพับกับผนังและยื่นออกในแนวราบ ปลายคานแขวนป้ายหนัก 500 N และมีสายเคเบิลจากปลายคานขึ้นไปยึดผนัง ทำมุม 30° กับคาน แรงตึงในสายเคเบิลเท่าใด',
        'A uniform 200 N beam is hinged to a wall and sticks out horizontally. A 500 N sign hangs from its far end, and a cable runs from the far end up to the wall at 30° to the beam. What is the cable tension?',
      ),
      choices: ['1,200 N', '600 N', '700 N', '1,400 N', NONE],
      answer: 0,
      steps: [
        b('เลือกแกนที่บานพับ แรงบานพับ (ไม่รู้ทั้งขนาดและทิศ) หายไปจากสมการทอร์ก ให้คานยาว L', 'Take the axis at the hinge so the hinge force (unknown in size and direction) drops out. Let the beam be L long.'),
        b('ทวนเข็ม: องค์ประกอบของ T ที่ตั้งฉากกับคาน `T sin30°` ที่ระยะ L · ตามเข็ม: คาน 200 N ที่ L/2 และป้าย 500 N ที่ L: `T sin30° × L = 200 × L/2 + 500 × L`', 'Counterclockwise: the part of T perpendicular to the beam, `T sin30°`, at distance L. Clockwise: the beam\'s 200 N at L/2 and the sign\'s 500 N at L: `T sin30° × L = 200 × L/2 + 500 × L`.'),
        b('L ตัดกัน: `0.5T = 100 + 500 = 600` ได้ `T = 1,200 N` ตอบ A (1,400 N คือวางน้ำหนักคานไว้ที่ปลาย, 600 N คือลืมหาร sin30°)', 'L cancels: `0.5T = 100 + 500 = 600`, so `T = 1,200 N`. Answer A. (1,400 N puts the beam\'s weight at the end; 600 N forgets to divide by sin30°.)'),
        b('ต่อด้วยแรงบานพับจาก ΣF = 0: แนวราบ `H = T cos30° = 1,200 × 0.866 ≈ 1,039 N` (ดันคานออกจากผนัง) แนวดิ่ง `V = 700 − T sin30° = 700 − 600 = 100 N` ขึ้น แรงบานพับลัพธ์ `√(1,039² + 100²) ≈ 1,044 N` ทำมุม `tan⁻¹(100/1,039) ≈ 5.5°` เหนือแนวราบ', 'Then the hinge force from ΣF = 0: horizontal `H = T cos30° = 1,200 × 0.866 ≈ 1,039 N` (pushing the beam away from the wall), vertical `V = 700 − T sin30° = 700 − 600 = 100 N` up. The resultant hinge force is `√(1,039² + 100²) ≈ 1,044 N`, at `tan⁻¹(100/1,039) ≈ 5.5°` above the horizontal.'),
      ],
      calc: { got: () => (200 * 0.5 + 500 * 1) / Math.sin(rad(30)), want: 1200, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: b(
        'เครื่องบินเล็กเปล่าหนัก 9,000 N มีจุดศูนย์ถ่วงห่างเส้นอ้างอิง (datum) 2.2 m นักบินกับผู้โดยสารรวม 1,600 N นั่งที่ 1.8 m และสัมภาระ 400 N อยู่ที่ 3.5 m จุดศูนย์ถ่วงใหม่อยู่ห่างเส้นอ้างอิงเท่าใด',
        'An empty light aircraft weighs 9,000 N with its CG 2.2 m aft of the datum. Pilot and passenger (1,600 N together) sit at 1.8 m and 400 N of baggage is at 3.5 m. Where is the new CG, measured from the datum?',
      ),
      choices: ['2.50 m', '2.20 m', '2.19 m', '2.00 m', NONE],
      answer: 2,
      steps: [
        b('โมเมนต์ = น้ำหนัก × ระยะแขน: เครื่องเปล่า `9,000 × 2.2 = 19,800 N·m` · คน `1,600 × 1.8 = 2,880 N·m` · สัมภาระ `400 × 3.5 = 1,400 N·m`', 'Moment = weight × arm: empty aircraft `9,000 × 2.2 = 19,800 N·m` · people `1,600 × 1.8 = 2,880 N·m` · baggage `400 × 3.5 = 1,400 N·m`.'),
        b('รวม: น้ำหนัก `11,000 N` โมเมนต์ `24,080 N·m`', 'Totals: weight `11,000 N`, moment `24,080 N·m`.'),
        b('`CG = 24,080 / 11,000 ≈ 2.19 m` ขยับมาข้างหน้าเล็กน้อยเพราะคนนั่งหน้า CG เดิม ตอบ C (2.50 m คือเฉลี่ยระยะแขนโดยไม่ถ่วงน้ำหนัก ซึ่งผิด, 2.20 m คือคิดว่า CG ไม่ขยับ)', '`CG = 24,080 / 11,000 ≈ 2.19 m`, slightly forward because the people sit ahead of the old CG. Answer C. (2.50 m averages the arms without weighting, which is wrong; 2.20 m assumes the CG does not move.)'),
      ],
      calc: { got: () => (9000 * 2.2 + 1600 * 1.8 + 400 * 3.5) / (9000 + 1600 + 400), want: 2.19, tol: 0.005 },
    },
    {
      kind: 'example',
      q: b(
        'คานสม่ำเสมอยาว 4.0 m หนัก 100 N ปลายซ้ายแขวนของหนัก 400 N ปลายขวาแขวนของหนัก 100 N ต้องวางจุดค้ำห่างปลายซ้ายเท่าใด คานจึงสมดุลในแนวราบ',
        'A uniform 4.0 m beam weighing 100 N has a 400 N load hanging from its left end and a 100 N load from its right end. How far from the left end must the fulcrum be for the beam to balance level?',
      ),
      choices: ['2.0 m', '0.80 m', '0.40 m', '1.0 m', NONE],
      answer: 3,
      steps: [
        b('ให้จุดค้ำอยู่ห่างปลายซ้าย x และเลือกแกนที่จุดค้ำ แรงที่จุดค้ำ (ไม่รู้ค่า) จะหายไป น้ำหนักคาน 100 N อยู่ที่กึ่งกลาง 2.0 m', 'Put the fulcrum x from the left end and take the axis there, so the unknown fulcrum force drops out. The beam\'s 100 N acts at its middle, 2.0 m.'),
        b('ทวนเข็ม: 400 N ที่แขน x · ตามเข็ม: คาน 100 N ที่แขน `(2.0 − x)` และ 100 N ที่แขน `(4.0 − x)`: `400x = 100(2.0 − x) + 100(4.0 − x)` ได้ `600x = 600` ดังนั้น `x = 1.0 m`', 'Counterclockwise: 400 N at arm x. Clockwise: the beam\'s 100 N at arm `(2.0 − x)` and 100 N at arm `(4.0 − x)`: `400x = 100(2.0 − x) + 100(4.0 − x)`, so `600x = 600` and `x = 1.0 m`.'),
        b('อีกมุมหนึ่ง: จุดค้ำต้องอยู่ใต้จุดศูนย์ถ่วงของทั้งหมด `x_cg = (400 × 0 + 100 × 2.0 + 100 × 4.0)/600 = 1.0 m` ได้ค่าเดียวกัน และ ΣF_y = 0 ให้แรงที่จุดค้ำ `= 400 + 100 + 100 = 600 N` ตอบ D (0.80 m คือลืมน้ำหนักคาน, 0.40 m คือลืมของ 100 N ที่ปลายขวา)', 'Another view: the fulcrum must sit under the CG of everything, `x_cg = (400 × 0 + 100 × 2.0 + 100 × 4.0)/600 = 1.0 m`, the same answer. ΣF_y = 0 gives the fulcrum force `= 400 + 100 + 100 = 600 N`. Answer D. (0.80 m forgets the beam\'s weight; 0.40 m forgets the 100 N load at the right end.)'),
      ],
      calc: { got: () => (100 * 2 + 100 * 4) / (400 + 100 + 100), want: 1 },
    },

    // Quick checks
    {
      kind: 'check',
      q: b('ออกแรงดันประตูโดยให้แนวแรงผ่านบานพับพอดี ประตูหมุนหรือไม่', 'You push on a door so that the line of your force passes right through the hinge. Does the door turn?'),
      choices: [b('ไม่หมุน เพราะแขนโมเมนต์เป็นศูนย์ ทอร์กจึงเป็นศูนย์', 'No: the lever arm is zero, so the torque is zero'), b('หมุน เพราะมีแรงกระทำ', 'Yes, because a force acts'), b('หมุนเร็วที่สุด', 'Yes, as fast as possible'), b('ขึ้นกับน้ำหนักประตู', 'It depends on the door\'s weight')],
      answer: 0,
      why: b('แนวแรงผ่านแกน ระยะตั้งฉากจากแกนถึงแนวแรงเป็นศูนย์ `τ = F × 0 = 0` แรงนี้แค่ดันบานพับ ไม่ทำให้หมุน', 'The line of the force passes through the axis, so the perpendicular distance is zero: `τ = F × 0 = 0`. The force just presses on the hinge.'),
    },
    {
      kind: 'check',
      q: b('ทำไมลูกบิดประตูจึงติดไว้ไกลจากบานพับ', 'Why is a door handle placed far from the hinges?'),
      choices: [b('ให้ประตูเบาลง', 'To make the door lighter'), b('ลดแรงเสียดทานที่บานพับ', 'To reduce friction at the hinges'), b('เพื่อความสวยงามเท่านั้น', 'Only for looks'), b('แขนโมเมนต์ยาว ใช้แรงน้อยลงเพื่อได้ทอร์กเท่าเดิม', 'A longer lever arm gives the same torque with less force')],
      answer: 3,
      why: b('`τ = F × lever arm` ถ้าแขนโมเมนต์ยาวขึ้น แรงที่ต้องใช้เพื่อให้ได้ทอร์กเท่าเดิมก็น้อยลง', '`τ = F × lever arm`: a longer lever arm means less force for the same torque.'),
    },
    {
      kind: 'check',
      q: b('คนสองคนแบกคานสม่ำเสมอหนัก 600 N ที่ปลายคนละข้าง (A และ B) มีกล่องหนัก 200 N วางห่างปลาย A หนึ่งในสี่ของความยาวคาน คน A ต้องรับแรงเท่าใด', 'Two people carry a uniform 600 N beam at its ends, A and B. A 200 N box sits one quarter of the length from end A. How much force must A provide?'),
      choices: ['400 N', '350 N', '450 N', '300 N'],
      answer: 2,
      why: b('ทอร์กรอบปลาย B: `F_A × L = 600 × L/2 + 200 × 3L/4` ได้ `F_A = 300 + 150 = 450 N` และ B รับ `800 − 450 = 350 N` คนที่อยู่ใกล้กล่องรับมากกว่า', 'Torques about end B: `F_A × L = 600 × L/2 + 200 × 3L/4`, so `F_A = 300 + 150 = 450 N`, and B takes `800 − 450 = 350 N`. The person nearer the box carries more.'),
      calc: { got: () => 600 * 0.5 + 200 * 0.75, want: 450 },
    },
    {
      kind: 'check',
      q: b('มือสองข้างหมุนพวงมาลัยด้วยแรงขนาดเท่ากัน ทิศตรงข้าม ที่ขอบคนละฝั่ง (แรงคู่ควบ) ข้อใดถูก', 'Two hands turn a steering wheel with equal and opposite forces on opposite sides of the rim (a couple). Which is true?'),
      choices: [b('ΣF = 0 และ Στ = 0 พวงมาลัยสมดุล', 'ΣF = 0 and Στ = 0: the wheel is in equilibrium'), b('ΣF = 0 แต่ Στ ≠ 0 พวงมาลัยจึงหมุน', 'ΣF = 0 but Στ ≠ 0, so the wheel turns'), b('ΣF ≠ 0 พวงมาลัยจึงเลื่อนที่', 'ΣF ≠ 0, so the wheel shifts'), b('ทั้ง ΣF และ Στ ไม่เป็นศูนย์', 'Neither ΣF nor Στ is zero')],
      answer: 1,
      why: b('แรงทั้งสองหักล้างกันเป็นเวกเตอร์ (ไม่เลื่อนที่) แต่ทอร์กทั้งสองหมุนไปทางเดียวกันจึงรวมกัน นี่คือเหตุผลที่วัตถุแข็งเกร็งต้องมีเงื่อนไขทอร์กด้วย', 'The forces cancel as vectors (no shifting), but both torques turn the same way and add. That is why a rigid body also needs the torque condition.'),
    },
    {
      kind: 'check',
      q: b('มวล 2.0 kg และ 3.0 kg ติดที่ปลายแท่งเบายาว 1.0 m จุดศูนย์ถ่วงอยู่ห่างมวล 2.0 kg เท่าใด', 'Masses of 2.0 kg and 3.0 kg are fixed at the ends of a light 1.0 m rod. How far from the 2.0 kg mass is the centre of gravity?'),
      choices: ['0.40 m', '0.50 m', '0.67 m', '0.60 m'],
      answer: 3,
      why: b('วัดจากมวล 2.0 kg: `x_cg = (2.0 × 0 + 3.0 × 1.0)/(2.0 + 3.0) = 0.60 m` อยู่ใกล้มวลที่หนักกว่า (0.40 m คือวัดจากอีกฝั่ง)', 'Measured from the 2.0 kg mass: `x_cg = (2.0 × 0 + 3.0 × 1.0)/(2.0 + 3.0) = 0.60 m`, closer to the heavier mass. (0.40 m is measured from the other end.)'),
      calc: { got: () => (2 * 0 + 3 * 1.0) / (2 + 3), want: 0.6, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: b('คนสองคนแบกเสาสม่ำเสมอยาว 3.0 m หนัก 100 N ที่ปลาย A และ B แขวนของหนัก 500 N ไว้กับเสา ต้องแขวนของห่างปลาย A เท่าใด คน A จึงรับ 400 N', 'Two people carry a uniform 3.0 m pole weighing 100 N at its ends, A and B, with a 500 N load hung from it. How far from end A must the load hang for A to carry 400 N?'),
      choices: ['0.90 m', '1.0 m', '2.1 m', '0.60 m'],
      answer: 0,
      why: b('ทอร์กรอบปลาย B (ตัดแรงของคน B ออก) ให้ของอยู่ห่าง B เป็น d: `400 × 3.0 = 100 × 1.5 + 500 × d` ได้ `d = (1,200 − 150)/500 = 2.1 m` จาก B คือ `3.0 − 2.1 = 0.90 m` จาก A (ตรวจ: B รับ `600 − 400 = 200 N` คน A อยู่ใกล้ของกว่าจึงรับมากกว่า) (2.1 m คือวัดจาก B, 0.60 m คือลืมน้ำหนักเสา)', 'Torques about end B (removing B\'s force), with the load d from B: `400 × 3.0 = 100 × 1.5 + 500 × d`, so `d = (1,200 − 150)/500 = 2.1 m` from B, which is `3.0 − 2.1 = 0.90 m` from A. (Check: B carries `600 − 400 = 200 N`; A is nearer the load and carries more.) (2.1 m is measured from B; 0.60 m forgets the pole\'s weight.)'),
      calc: { got: () => 3.0 - (400 * 3.0 - 100 * 1.5) / 500, want: 0.9, tol: 1e-9 },
    },

    {
      kind: 'tip',
      pose: 'think',
      body: b(
        '**กับดักที่เจอบ่อยในบทนี้**\n\n- ใช้ r แทนแขนโมเมนต์ทั้งที่แรงไม่ตั้งฉากกับคาน: ต้องคูณ sinθ\n- ลืมน้ำหนักของคานเอง (วางที่กึ่งกลางถ้าคานสม่ำเสมอ)\n- เครื่องหมายตามเข็ม/ทวนเข็มสลับกันกลางทาง: กำหนดก่อนแล้วใช้ตลอด\n- เลือกแกนไม่ฉลาด: เลือกที่แรงไม่รู้ค่า สมการจะง่ายลงมาก\n- ใช้แค่ ΣF = 0 กับวัตถุแข็งเกร็ง (แรงคู่ควบทำให้หมุนได้แม้ ΣF = 0)\n- ระยะเป็น cm ต้องแปลงเป็น m ก่อนคำนวณทอร์ก (N·m)\n- CG เครื่องบิน: หารด้วยน้ำหนักรวม อย่าเฉลี่ยระยะแขนเฉย ๆ\n- ตรวจคำตอบเสมอ: จุดรองรับที่ใกล้ของหนักต้องรับแรงมากกว่า',
        '**Common traps in this chapter**\n\n- Using r as the lever arm when the force is not perpendicular to the beam: multiply by sinθ.\n- Forgetting the beam\'s own weight (at its middle if it is uniform).\n- Switching the clockwise/counterclockwise signs halfway: fix them first and keep them.\n- Choosing the axis badly: put it where an unknown force acts and the algebra shrinks.\n- Using only ΣF = 0 for a rigid body (a couple turns it even when ΣF = 0).\n- Distances in cm must become m before torque in N·m.\n- Aircraft CG: divide by the total weight; never just average the arms.\n- Always sanity-check: the support nearer the heavy load must take more.',
      ),
    },
    { kind: 'see', to: L('equilibrium'), label: b('ทบทวน: สมดุลของแรงที่ตัดกันที่จุดเดียว (เงื่อนไขแรก)', 'Review: equilibrium under concurrent forces (the first condition)') },
    { kind: 'see', to: L('energy'), label: b('ต่อด้วย: งาน พลังงาน และกำลัง', 'Next: work, energy and power') },
    { kind: 'see', to: L('flight-physics'), label: b('ใช้จริง: ฟิสิกส์การบินและเครื่องกลอย่างง่าย', 'Put to work: flight physics and simple machines') },
  ],
  quiz: [
    {
      id: 't1',
      q: b('ทอร์ก (torque) ของแรงรอบแกน วัดปริมาณใด', 'What does the torque of a force about an axis measure?'),
      choices: [b('ความสามารถของแรงในการทำให้วัตถุหมุนรอบแกนนั้น', 'How effective the force is at turning the object about that axis'), b('งานที่แรงทำ', 'The work done by the force'), b('ความเร่งเชิงเส้นของวัตถุ', 'The linear acceleration of the object'), b('น้ำหนักของวัตถุ', 'The weight of the object')],
      answer: 0,
      explain: b('ทอร์กบอกว่าแรงทำให้หมุนได้ดีแค่ไหน `τ = rF sinθ` หน่วย N·m แม้หน่วยเหมือนจูลแต่ไม่ใช่งาน', 'Torque says how well a force turns things: `τ = rF sinθ`, in N·m. The unit looks like a joule, but torque is not work.'),
      lesson: L('torque'),
    },
    {
      id: 't2',
      q: b('ออกแรง 50 N ตั้งฉากกับด้ามที่ระยะ 0.40 m จากแกนหมุน ทอร์กเท่าใด', 'A 50 N force acts perpendicular to a handle 0.40 m from the axis. What is the torque?'),
      choices: ['125 N·m', '12.5 N·m', '200 N·m', '20 N·m'],
      answer: 3,
      explain: b('ตั้งฉาก sin90° = 1: `τ = rF = 0.40 × 50 = 20 N·m` (125 คือ 50/0.40)', 'Perpendicular, sin90° = 1: `τ = rF = 0.40 × 50 = 20 N·m`. (125 is 50/0.40.)'),
      lesson: L('torque'),
      calc: { got: () => 0.4 * 50 * Math.sin(rad(90)), want: 20, tol: 1e-9 },
    },
    {
      id: 't3',
      q: b('แรง 50 N เท่าเดิม ที่ระยะ 0.40 m แต่ทำมุม 30° กับด้าม ทอร์กเท่าใด', 'The same 50 N force at 0.40 m now makes 30° with the handle. What is the torque?'),
      choices: ['20 N·m', '17.3 N·m', '10 N·m', '0 N·m', NONE],
      answer: 2,
      explain: b('`τ = rF sinθ = 0.40 × 50 × sin30° = 20 × 0.5 = 10 N·m` (17.3 N·m คือใช้ cos30°) แรงเฉียงให้ทอร์กน้อยกว่าแรงตั้งฉาก', '`τ = rF sinθ = 0.40 × 50 × sin30° = 20 × 0.5 = 10 N·m`. (17.3 N·m uses cos30°.) A slanted force gives less torque than a perpendicular one.'),
      lesson: L('torque'),
      calc: { got: () => 0.4 * 50 * Math.sin(rad(30)), want: 10, tol: 1e-9 },
    },
    {
      id: 't4',
      q: b('คนหนัก 500 N นั่งห่างจุดหมุนของกระดานหก 1.2 m ทางซ้าย ต้องวางน้ำหนักเท่าใดที่ระยะ 2.0 m ทางขวา จึงสมดุล (กระดานสม่ำเสมอ จุดหมุนอยู่กึ่งกลาง)', 'A 500 N person sits 1.2 m left of a seesaw\'s pivot. What weight placed 2.0 m to the right balances it? (Uniform board, pivot at its centre.)'),
      choices: ['300 N', '833 N', '500 N', '600 N', NONE],
      answer: 0,
      explain: b('`500 × 1.2 = W × 2.0` ได้ `W = 600/2.0 = 300 N` (833 N คือกลับอัตราส่วน)', '`500 × 1.2 = W × 2.0`, so `W = 600/2.0 = 300 N`. (833 N flips the ratio.)'),
      lesson: L('torque'),
      calc: { got: () => (500 * 1.2) / 2.0, want: 300 },
    },
    {
      id: 't5',
      q: b('ตามแบบแผนของหนังสือ ทอร์กที่มีเครื่องหมายบวกคือทอร์กแบบใด', 'In the book\'s sign convention, which torques are positive?'),
      choices: [b('ทอร์กที่ทำให้หมุนตามเข็มนาฬิกา', 'Torques turning clockwise'), b('ทอร์กที่ทำให้หมุนทวนเข็มนาฬิกา', 'Torques turning counterclockwise'), b('ทอร์กที่มีขนาดมากกว่า', 'The larger torques'), b('ทอร์กจากน้ำหนักเท่านั้น', 'Only torques from weights')],
      answer: 1,
      explain: b('ทวนเข็มนาฬิกาเป็นบวก ตามเข็มนาฬิกาเป็นลบ (จะสลับก็ได้ถ้าใช้แบบเดียวกันตลอดข้อ คำตอบเหมือนกัน)', 'Counterclockwise is positive, clockwise negative. (You may flip it if you keep it for the whole problem; the answer is the same.)'),
      lesson: L('torque'),
    },
    {
      id: 't6',
      q: b('แผ่นไม้สม่ำเสมอยาว 4.0 m หนัก 200 N วางบนจุดรองรับที่ปลายทั้งสอง คนหนัก 600 N ยืนห่างปลายซ้าย 1.0 m จุดรองรับขวารับแรงเท่าใด', 'A uniform 4.0 m plank weighing 200 N rests on supports at both ends. A 600 N person stands 1.0 m from the left end. What force does the right support provide?'),
      choices: ['550 N', '400 N', '250 N', '150 N', NONE],
      answer: 2,
      explain: b('แกนที่ปลายซ้าย: `R₂ × 4.0 = 200 × 2.0 + 600 × 1.0 = 1,000` ได้ `R₂ = 250 N` และ `R₁ = 800 − 250 = 550 N` (550 N คือจุดรองรับซ้ายซึ่งใกล้คนกว่า)', 'Axis at the left end: `R₂ × 4.0 = 200 × 2.0 + 600 × 1.0 = 1,000`, so `R₂ = 250 N`, and `R₁ = 800 − 250 = 550 N`. (550 N is the left support, nearer the person.)'),
      lesson: L('torque'),
      calc: { got: () => (200 * 2.0 + 600 * 1.0) / 4.0, want: 250 },
    },
    {
      id: 't7',
      q: b('ในโจทย์คานติดบานพับ ทำไมจึงนิยมเลือกแกนหมุนที่บานพับ', 'In a hinged-beam problem, why is the axis usually taken at the hinge?'),
      choices: [
        b('เพราะทอร์กรอบบานพับมีค่ามากที่สุด', 'Because torques about the hinge are largest'),
        b('เพราะต้องเลือกแกนที่บานพับเท่านั้น สมการจึงจะถูก', 'Because only an axis at the hinge gives a correct equation'),
        b('เพราะน้ำหนักคานกระทำที่บานพับ', 'Because the beam\'s weight acts at the hinge'),
        b('เพราะแรงบานพับที่ไม่รู้ค่าผ่านแกน ทอร์กของมันเป็นศูนย์ จึงหายไปจากสมการ', 'Because the unknown hinge force passes through the axis, has zero torque and drops out of the equation'),
      ],
      answer: 3,
      explain: b('ตำแหน่งแกนเลือกได้อิสระ (ถ้า ΣF = 0 และ Στ = 0 รอบแกนหนึ่ง ก็เป็นศูนย์รอบทุกแกน) จึงเลือกที่แรงไม่รู้ค่ากระทำ เพื่อตัดตัวแปรออก', 'The axis is arbitrary (if ΣF = 0 and Στ = 0 about one axis, Στ = 0 about all), so pick it where an unknown force acts to remove that unknown.'),
      lesson: L('torque'),
    },
    {
      id: 't8',
      q: b('แท่งสม่ำเสมอยาว 1.0 m หนัก 20 N มีวัตถุหนัก 30 N ติดที่ปลายขวา จุดศูนย์ถ่วงของทั้งระบบอยู่ห่างปลายซ้ายเท่าใด', 'A uniform 1.0 m rod weighing 20 N has a 30 N weight fixed at its right end. How far from the left end is the centre of gravity of the whole thing?'),
      choices: ['0.60 m', '0.80 m', '0.75 m', '0.50 m', NONE],
      answer: 1,
      explain: b('น้ำหนักแท่งอยู่ที่ 0.50 m: `x_cg = (20 × 0.50 + 30 × 1.0)/(20 + 30) = 40/50 = 0.80 m` (0.60 m คือ 30/50 ซึ่งลืมโมเมนต์ของแท่งเอง 20 × 0.50 ในตัวเศษ ส่วน 0.75 m คือเฉลี่ยตำแหน่งตรง ๆ)', 'The rod\'s weight acts at 0.50 m: `x_cg = (20 × 0.50 + 30 × 1.0)/(20 + 30) = 40/50 = 0.80 m`. (0.60 m is 30/50, which leaves the rod\'s own moment 20 × 0.50 out of the top line; 0.75 m just averages the positions.)'),
      lesson: L('torque'),
      calc: { got: () => (20 * 0.5 + 30 * 1.0) / (20 + 30), want: 0.8, tol: 1e-9 },
    },
    {
      id: 't9',
      q: b('ชะแลงยาว 1.5 m มีจุดค้ำห่างปลายที่งัดหิน 0.30 m หินกดลงด้วยแรง 900 N ต้องออกแรงที่ปลายอีกข้างเท่าใด (ไม่คิดน้ำหนักชะแลง)', 'A 1.5 m crowbar rests on a fulcrum 0.30 m from the end under a rock that presses down with 900 N. What force is needed at the other end? (Ignore the bar\'s weight.)'),
      choices: ['180 N', '300 N', '225 N', '4,500 N', NONE],
      answer: 2,
      explain: b('แขนของแรงที่ใช้ `1.5 − 0.30 = 1.2 m` หลักของโมเมนต์: `F × 1.2 = 900 × 0.30` ได้ `F = 270/1.2 = 225 N` (180 N คือใช้แขน 1.5 m ทั้งที่ต้องวัดจากจุดค้ำ)', 'Effort arm `1.5 − 0.30 = 1.2 m`. Principle of moments: `F × 1.2 = 900 × 0.30`, so `F = 270/1.2 = 225 N`. (180 N uses 1.5 m as the arm instead of measuring from the fulcrum.)'),
      lesson: L('torque'),
      calc: { got: () => (900 * 0.3) / (1.5 - 0.3), want: 225, tol: 1e-9 },
    },
    {
      id: 't10',
      q: b('บันไดสม่ำเสมอหนัก 200 N พิงผนังลื่น (ไม่มีแรงเสียดทานที่ผนัง) ทำมุม 60° กับพื้น บันไดไม่ไถล แรงเสียดทานที่เท้าบันไดเท่าใด', 'A uniform 200 N ladder leans against a smooth wall (no friction at the wall) at 60° to the floor and does not slip. What is the friction force at its foot?'),
      choices: ['100 N', '115 N', '173 N', '57.7 N', NONE],
      answer: 3,
      explain: b(
        'ทอร์กรอบเท้าบันได (ตัดแรงที่พื้นทั้งสองแรง) ให้ยาว L: น้ำหนักที่กึ่งกลางมีแขน `(L/2)cos60°` แรงผนัง P (แนวราบ) มีแขน `L sin60°`: `200 × (L/2)(0.5) = P × L(0.866)` ได้ `P = 50/0.866 ≈ 57.7 N` และ ΣF_x = 0 ทำให้แรงเสียดทานที่พื้น = P = 57.7 N',
        'Take torques about the foot (removing both floor forces), ladder length L: the weight at the middle has arm `(L/2)cos60°`, the wall\'s horizontal push P has arm `L sin60°`: `200 × (L/2)(0.5) = P × L(0.866)`, so `P = 50/0.866 ≈ 57.7 N`. ΣF_x = 0 then makes the floor friction equal P = 57.7 N.',
      ),
      lesson: L('torque'),
      calc: { got: () => (200 * 0.5 * Math.cos(rad(60))) / Math.sin(rad(60)), want: 57.7, tol: 0.05 },
    },
    {
      id: 't11',
      q: b('แท่งเบายาว 0.50 m หมุนได้รอบปลายซ้าย ที่ปลายขวามีแรง 30 N กดลงตั้งฉากกับแท่ง และแรง 40 N ดึงขึ้นทำมุม 30° กับแท่ง ที่กึ่งกลางแท่งมีแรง 20 N ดึงไปตามแนวแท่ง ทอร์กลัพธ์รอบปลายซ้ายเท่าใด', 'A light 0.50 m bar can turn about its left end. At the right end, a 30 N force pushes down perpendicular to the bar and a 40 N force pulls upwards at 30° to the bar. At the middle, a 20 N force pulls along the bar. What is the net torque about the left end?'),
      choices: [b('25 N·m ตามเข็มนาฬิกา', '25 N·m clockwise'), b('5 N·m ตามเข็มนาฬิกา', '5 N·m clockwise'), b('5 N·m ทวนเข็มนาฬิกา', '5 N·m counterclockwise'), b('10 N·m ตามเข็มนาฬิกา', '10 N·m clockwise')],
      answer: 1,
      explain: b('คิดทีละแรง (ทวนเข็ม +): 30 N ตั้งฉาก `−0.50 × 30 = −15 N·m` · 40 N ที่ 30° `+0.50 × 40 × sin30° = +10 N·m` · 20 N ตามแนวแท่ง แนวแรงผ่านแกน ทอร์ก 0 รวม `−15 + 10 + 0 = −5 N·m` คือ 5 N·m ตามเข็มนาฬิกา (5 N·m ทวนเข็มคือลืม sin30° กับแรง 40 N, 25 N·m คือบวกขนาดโดยไม่ดูทิศ)', 'Take each force in turn (counterclockwise +): 30 N perpendicular `−0.50 × 30 = −15 N·m` · 40 N at 30° `+0.50 × 40 × sin30° = +10 N·m` · 20 N along the bar, whose line passes through the axis, 0. Total `−15 + 10 + 0 = −5 N·m`, i.e. 5 N·m clockwise. (5 N·m counterclockwise forgets the sin30° on the 40 N force; 25 N·m adds the sizes and ignores direction.)'),
      lesson: L('torque'),
      calc: { got: () => 0.5 * 30 - 0.5 * 40 * Math.sin(rad(30)), want: 5, tol: 1e-9 },
    },
    {
      id: 't12',
      q: b('ประตูหนัก 300 N กว้าง 0.80 m จุดศูนย์ถ่วงอยู่กึ่งกลาง แขวนด้วยบานพับสองตัวที่ขอบประตู ห่างกันในแนวดิ่ง 2.0 m ถ้าบานพับล่างรับน้ำหนักทั้งหมด บานพับบนออกแรงแนวราบต่อประตูเท่าใด', 'A 300 N door, 0.80 m wide with its CG at the centre, hangs on two hinges on one edge, 2.0 m apart vertically. If the bottom hinge carries all the weight, what horizontal force does the top hinge exert on the door?'),
      choices: ['60 N', '150 N', '120 N', '300 N', NONE],
      answer: 0,
      explain: b('ทอร์กรอบบานพับล่าง (ตัดแรงทั้งหมดที่บานพับล่าง): น้ำหนัก 300 N มีแขนแนวราบ 0.40 m (ครึ่งความกว้าง) แรงแนวราบ H ที่บานพับบนมีแขนแนวดิ่ง 2.0 m: `H × 2.0 = 300 × 0.40` ได้ `H = 60 N` บานพับบนดึงประตูเข้าหาวงกบ ส่วนบานพับล่างดันออก 60 N เท่ากัน (ΣF_x = 0) (120 N คือใช้ความกว้างเต็ม 0.80 m เป็นแขน)', 'Torques about the bottom hinge (removing every force there): the 300 N weight has a horizontal arm of 0.40 m (half the width), and the top hinge\'s horizontal force H has a vertical arm of 2.0 m: `H × 2.0 = 300 × 0.40`, so `H = 60 N`. The top hinge pulls the door in towards the frame; the bottom hinge pushes out with the same 60 N (ΣF_x = 0). (120 N uses the full 0.80 m width as the arm.)'),
      lesson: L('torque'),
      calc: { got: () => (300 * 0.4) / 2.0, want: 60 },
    },
    {
      id: 't13',
      q: b('แขนท่อนล่างถืออยู่ในแนวราบ กล้ามเนื้อไบเซปส์ดึงขึ้นในแนวดิ่งที่ระยะ 4.0 cm จากข้อศอก มือถือลูกบอลหนัก 50 N ที่ระยะ 35 cm และแขนท่อนล่างหนัก 20 N มีจุดศูนย์ถ่วงที่ 15 cm ไบเซปส์ต้องออกแรงเท่าใด', 'A forearm is held level. The biceps pulls straight up 4.0 cm from the elbow. The hand holds a 50 N ball 35 cm from the elbow, and the forearm weighs 20 N with its CG at 15 cm. What force must the biceps exert?'),
      choices: ['438 N', '513 N', '70 N', '2,050 N', NONE],
      answer: 1,
      explain: b('ทอร์กรอบข้อศอก (ตัดแรงที่ข้อศอกออก) ทวนเข็ม = ตามเข็ม: `F × 4.0 = 50 × 35 + 20 × 15 = 1,750 + 300 = 2,050` ได้ `F ≈ 513 N` หน่วย cm ตัดกันเองทั้งสองข้าง จึงไม่ต้องแปลง กล้ามเนื้อต้องออกแรงมากกว่าน้ำหนักที่ถือราว 10 เท่า เพราะแขนโมเมนต์ของมันสั้นมาก (438 N คือลืมน้ำหนักแขน, 2,050 คือลืมหารด้วย 4.0)', 'Torques about the elbow (removing the elbow force), counterclockwise = clockwise: `F × 4.0 = 50 × 35 + 20 × 15 = 1,750 + 300 = 2,050`, so `F ≈ 513 N`. The cm cancel on both sides, so no conversion is needed. The muscle pulls about ten times the load because its lever arm is so short. (438 N forgets the forearm\'s weight; 2,050 forgets to divide by 4.0.)'),
      lesson: L('torque'),
      calc: { got: () => (50 * 35 + 20 * 15) / 4.0, want: 513, tol: 0.5 },
    },
  ],
};

export const mechanics1: Lesson[] = [vectors, kinematics, incline, equilibrium, torque];
