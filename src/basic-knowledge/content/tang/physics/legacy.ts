import type { Lesson, Subject } from '../../../types';

// LEGACY (being replaced chapter by chapter, see index.ts). Tang · Physics. About 25 questions in the real paper: high-school mechanics
// first (SAT Physics level, no calculus), then waves, DC circuits and flight
// physics. Each lesson: concept → animated figure → formula → worked
// examples in the exam's style → quick check.

const g = 10;

const NONE = { th: 'ไม่มีข้อถูก', en: 'None of the above' };
const rad = (d: number) => (d * Math.PI) / 180;

// ─── Kinematics ──────────────────────────────────────────────────────────────

const kinematics: Lesson = {
  id: 'kinematics',
  title: { th: 'การเคลื่อนที่แนวตรงและการตกอิสระ', en: 'Straight-line motion and free fall' },
  summary: {
    th: 'ความเร็ว ความเร่ง สมการ 3 ตัวของการเคลื่อนที่ด้วยความเร่งคงที่ ระยะเบรกเมื่อมีเวลาตอบสนอง และการตกอิสระ',
    en: 'Velocity, acceleration, the three constant-acceleration equations, stopping with a reaction time, and free fall.',
  },
  minutes: 15,
  weight: { th: 'ข้อสอบ 2025: ราว 5 ข้อ', en: '2025 paper: about 5 questions' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: 'ข้อสอบชอบโจทย์การเคลื่อนที่แนวตรงที่ความเร่งคงที่ ต้องแยกให้ออก 3 คำ\n\n- **ความเร็ว (Velocity, v):** อัตราการเปลี่ยนตำแหน่ง มีทิศทาง หน่วย m/s\n- **ความเร่ง (Acceleration, a):** อัตราการเปลี่ยนความเร็ว หน่วย m/s² ถ้าติดลบคือกำลังช้าลง เรียกว่า **ความหน่วง (Deceleration)**\n- **การกระจัด (Displacement, s):** ระยะจากจุดเริ่มถึงจุดสุดท้าย มีทิศทาง ต่างจากระยะทาง (Distance) ที่นับทุกเมตรที่วิ่ง\n\nกราฟความเร็ว–เวลาเป็นเครื่องมือที่ดีที่สุด: **ความชันคือความเร่ง** และ **พื้นที่ใต้กราฟคือระยะทาง**',
        en: 'The paper loves straight-line motion at constant acceleration. Keep three words apart:\n\n- **Velocity (v):** rate of change of position, with direction, in m/s.\n- **Acceleration (a):** rate of change of velocity, in m/s². Negative means slowing down, also called **deceleration**.\n- **Displacement (s):** straight from start to finish, with direction. Distance counts every metre travelled.\n\nThe velocity–time graph is the best tool: **slope = acceleration** and **area under the graph = distance**.',
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Displacement', th: 'การกระจัด' },
        { en: 'Velocity / speed', th: 'ความเร็ว / อัตราเร็ว', note: { th: 'velocity มีทิศ speed ไม่มีทิศ', en: 'velocity has a direction, speed does not' } },
        { en: 'Acceleration / deceleration', th: 'ความเร่ง / ความหน่วง' },
        { en: 'At rest / from rest', th: 'หยุดนิ่ง / เริ่มจากหยุดนิ่ง (u = 0)' },
        { en: 'Free fall', th: 'การตกอิสระ', note: { th: 'มีแต่แรงโน้มถ่วง a = g ลง', en: 'only gravity acts, a = g downwards' } },
        { en: 'Reaction time', th: 'เวลาตอบสนอง', note: { th: 'ช่วงที่ยังวิ่งด้วยความเร็วเดิมก่อนเหยียบเบรก', en: 'still moving at full speed before braking starts' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-vt-graph',
      params: { u: 0, a: 2 },
      caption: {
        th: 'ลองตั้ง a ติดลบ: เส้นกราฟจะลาดลงจนแตะศูนย์ แปลว่ารถหยุด แล้วพื้นที่ใต้กราฟจะหยุดเพิ่ม',
        en: 'Try a negative a: the line slopes down to zero, the car stops, and the area stops growing.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการการเคลื่อนที่ด้วยความเร่งคงที่', en: 'Constant-acceleration equations' },
      expr: 'v = u + at   ·   s = ut + ½at²   ·   v² = u² + 2as',
      vars: [
        { sym: 'u', meaning: { th: 'ความเร็วต้น', en: 'initial velocity' } },
        { sym: 'v', meaning: { th: 'ความเร็วปลาย', en: 'final velocity' } },
        { sym: 'a', meaning: { th: 'ความเร่ง', en: 'acceleration' } },
        { sym: 's', meaning: { th: 'การกระจัด', en: 'displacement' } },
        { sym: 't', meaning: { th: 'เวลา', en: 'time' } },
      ],
    },
    {
      kind: 'tip',
      body: {
        th: '**เลือกสมการจากตัวที่โจทย์ไม่ถามและไม่ให้:** ไม่มี s ใช้ `v = u + at`, ไม่มี v ใช้ `s = ut + ½at²`, ไม่มี t ใช้ `v² = u² + 2as`\n\nระวังหน่วย: km/h ÷ 3.6 = m/s และชั่วโมงต้องแปลงเป็นวินาที (×3600)',
        en: '**Pick the equation by the variable that is neither given nor asked:** no s → `v = u + at`, no v → `s = ut + ½at²`, no t → `v² = u² + 2as`.\n\nWatch the units: km/h ÷ 3.6 = m/s, and hours must become seconds (×3600).',
      },
      pose: 'think',
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q35',
      q: { th: 'รถวิ่งด้วยอัตราเร็ว 12 m/s นาน 2.5 ชั่วโมง ได้ระยะทางเท่าใด', en: 'A car travels at 12 m/s. How far does it go in 2.5 hours?' },
      choices: ['108 km', '120 km', '96 km', '144 km', NONE],
      answer: 0,
      steps: [
        { th: 'แปลงเวลาเป็นวินาที: `2.5 × 3600 = 9000 s`', en: 'Convert time to seconds: `2.5 × 3600 = 9000 s`.' },
        { th: '`s = vt = 12 × 9000 = 108,000 m = 108 km` ตอบ A', en: '`s = vt = 12 × 9000 = 108,000 m = 108 km`. Answer A.' },
      ],
      calc: { got: () => (12 * 2.5 * 3600) / 1000, want: 108 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q42',
      q: {
        th: 'คนขับรถด้วย 10 m/s อยู่ห่างกำแพง 35 m ใช้เวลาตัดสินใจ 1 วินาทีก่อนเหยียบเบรก ต้องหน่วงอย่างน้อยเท่าใดจึงจะหยุดทัน',
        en: 'A driver moving at 10 m/s is 35 m from a wall and takes 1 s to react before braking. What minimum deceleration stops the car in time?',
      },
      choices: ['0.5 m/s²', '1.5 m/s²', '2 m/s²', '3 m/s²', NONE],
      answer: 2,
      steps: [
        { th: 'ช่วงตอบสนอง 1 s รถยังวิ่ง 10 m/s ได้ `10 × 1 = 10 m` เหลือระยะเบรก `35 − 10 = 25 m`', en: 'During the 1 s reaction the car still covers `10 × 1 = 10 m`, leaving `35 − 10 = 25 m` to brake.' },
        { th: 'ไม่มีเวลาในโจทย์ ใช้ `v² = u² + 2as`: `0 = 10² − 2a(25)` ได้ `a = 100/50 = 2 m/s²` ตอบ C', en: 'No time given, so use `v² = u² + 2as`: `0 = 10² − 2a(25)`, so `a = 100/50 = 2 m/s²`. Answer C.' },
      ],
      calc: { got: () => 10 ** 2 / (2 * (35 - 10 * 1)), want: 2 },
    },
    { kind: 'heading', text: { th: 'การตกอิสระ (Free fall)', en: 'Free fall' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อไม่คิดแรงต้านอากาศ ทุกวัตถุตกด้วยความเร่ง `g ≈ 9.8 m/s²` (ข้อสอบมักให้ใช้ 10) **ไม่ขึ้นกับมวล** ใช้สมการชุดเดิมโดยแทน a = g\n\n- ปล่อยจากสูง h: เวลาถึงพื้น `t = √(2h/g)` และความเร็วกระทบพื้น `v = √(2gh)`\n- โยนขึ้นด้วย u: สูงสุด `H = u²/2g` ใช้เวลาขึ้น `u/g` และเวลาลงเท่ากับเวลาขึ้น\n- ความสูงสูงสุดเป็น 4 เท่า ความเร็วต้นต้องเป็น 2 เท่า เพราะ H แปรตาม u²',
        en: 'Ignoring air resistance, every object falls with acceleration `g ≈ 9.8 m/s²` (the paper often says use 10), **whatever its mass**. Use the same equations with a = g.\n\n- Dropped from height h: time to the ground `t = √(2h/g)`, impact speed `v = √(2gh)`.\n- Thrown up at u: maximum height `H = u²/2g`, time up `u/g`, and the way down takes as long as the way up.\n- Four times the height needs twice the launch speed, because H grows with u².',
      },
    },
    {
      kind: 'figure',
      id: 'phy-free-fall',
      params: { h: 20 },
      caption: {
        th: 'วงกลมจาง ๆ คือตำแหน่งทุก 0.5 วินาที ระยะห่างเพิ่มขึ้นเรื่อย ๆ เพราะความเร็วเพิ่มขึ้น 5 m/s ทุกครึ่งวินาที',
        en: 'The faint circles mark every 0.5 s. The gaps grow because the speed rises by 5 m/s every half second.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q44',
      q: { th: 'วัตถุตกจากความสูง 20 m ใช้เวลากี่วินาทีจึงถึงพื้น (g = 10 m/s²)', en: 'An object falls from a height of 20 m. How many seconds does it take to hit the ground? (g = 10 m/s²)' },
      choices: ['2 s', '1 s', '3 s', '4 s', NONE],
      answer: 0,
      steps: [
        { th: 'ปล่อยจากหยุดนิ่ง u = 0: `h = ½gt²` จึงได้ `t = √(2h/g)`', en: 'Released from rest (u = 0): `h = ½gt²`, so `t = √(2h/g)`.' },
        { th: '`t = √(2 × 20 / 10) = √4 = 2 s` ตอบ A', en: '`t = √(2 × 20 / 10) = √4 = 2 s`. Answer A.' },
      ],
      calc: { got: () => Math.sqrt((2 * 20) / 10), want: 2 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q34',
      q: {
        th: 'วัตถุ A ขึ้นได้สูงสุด 50 m วัตถุ B ขึ้นได้สูงสุด 200 m อัตราส่วนความเร็วต้น A : B เป็นเท่าใด',
        en: 'Object A reaches a maximum height of 50 m and object B reaches 200 m. What is the ratio of their initial speeds, A : B?',
      },
      choices: ['1/4', '1/2', '1/√2', '2', NONE],
      answer: 1,
      steps: [
        { th: 'ที่จุดสูงสุด v = 0: `0 = u² − 2gH` จึงได้ `u = √(2gH)` ความเร็วต้นแปรตาม √H', en: 'At the top v = 0: `0 = u² − 2gH`, so `u = √(2gH)`. Launch speed goes as √H.' },
        { th: '`u_A/u_B = √(50/200) = √(1/4) = 1/2` ตอบ B', en: '`u_A/u_B = √(50/200) = √(1/4) = 1/2`. Answer B.' },
      ],
      calc: { got: () => Math.sqrt(50 / 200), want: 0.5 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q33',
      q: {
        th: 'ปล่อยวัตถุมวล m จากความสูง h ตกลงบนทรายแล้วจมลงไปได้ L ใช้เวลาจมเท่าใด (ถือว่าทรายหน่วงวัตถุสม่ำเสมอ)',
        en: 'An object of mass m is dropped from height h and sinks a distance L into sand. How long does it take to sink? (Assume the sand slows it uniformly.)',
      },
      choices: ['L/√(2gh)', '√(2L/gh)', 'L√(2/gh)', '2L√(gh)', NONE],
      answer: 2,
      steps: [
        { th: 'ความเร็วตอนกระทบทราย `v = √(2gh)` แล้วลดเป็น 0 ด้วยความหน่วงคงที่', en: 'It hits the sand at `v = √(2gh)` and slows to 0 at a constant rate.' },
        { th: 'ความเร่งคงที่ ความเร็วเฉลี่ย = `(v + 0)/2` ดังนั้น `t = L ÷ (v/2) = 2L/√(2gh)`', en: 'With constant deceleration the average speed is `(v + 0)/2`, so `t = L ÷ (v/2) = 2L/√(2gh)`.' },
        { th: 'จัดรูป: `2L/√(2gh) = L·√4/√(2gh) = L√(2/(gh))` ตอบ C (ข้อ A ผิดเพราะคิดว่าความเร็วคงที่)', en: 'Tidy up: `2L/√(2gh) = L·√4/√(2gh) = L√(2/(gh))`. Answer C. (A assumes the speed stays constant.)' },
      ],
      calc: { got: () => (2 * 0.1) / Math.sqrt(2 * 10 * 5), want: 0.1 * Math.sqrt(2 / (10 * 5)), tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'รถออกตัวจากหยุดนิ่งด้วยความเร่ง 3 m/s² นาน 4 s ได้ระยะทางเท่าใด', en: 'A car starts from rest and accelerates at 3 m/s² for 4 s. How far does it travel?' },
      choices: ['12 m', '24 m', '48 m', '6 m'],
      answer: 1,
      why: { th: '`s = ut + ½at² = 0 + ½ × 3 × 4² = 24 m` (48 m คือลืมคูณ ½)', en: '`s = ut + ½at² = 0 + ½ × 3 × 4² = 24 m`. (48 m forgets the ½.)' },
      calc: { got: () => 0.5 * 3 * 16, want: 24 },
    },
    {
      kind: 'check',
      q: { th: 'โยนลูกบอลขึ้นตรง ๆ ด้วย 15 m/s ขึ้นได้สูงสุดเท่าใด (g = 10 m/s²)', en: 'A ball is thrown straight up at 15 m/s. What is its maximum height? (g = 10 m/s²)' },
      choices: ['11.25 m', '22.5 m', '15 m', '7.5 m'],
      answer: 0,
      why: { th: '`H = u²/2g = 225/20 = 11.25 m`', en: '`H = u²/2g = 225/20 = 11.25 m`.' },
      calc: { got: () => 15 ** 2 / 20, want: 11.25 },
    },
    { kind: 'see', to: 'tang/physics/incline', label: { th: 'ต่อด้วย: กฎของนิวตันและพื้นเอียง', en: "Next up: Newton's laws and inclined planes" } },
  ],
};

// ─── Equilibrium ─────────────────────────────────────────────────────────────

const equilibrium: Lesson = {
  id: 'equilibrium',
  title: { th: 'สมดุลของแรงและแรงตึงเชือก', en: 'Equilibrium and rope tension' },
  summary: {
    th: 'วัตถุนิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่ แรงลัพธ์เป็นศูนย์ทั้งแกน x และ y ใช้หาแรงตึงเชือกที่แขวนโคม',
    en: 'At rest or at constant velocity the net force is zero along x and along y. Use it to find the tensions in ropes holding a lamp.',
  },
  minutes: 10,
  weight: { th: 'ข้อสอบ 2025: 1 ข้อ (Q32) และมีในชุดฝึกทุกชุด', en: '2025 paper: 1 question (Q32), and in every practice set' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: '**สมดุล (Equilibrium)** คือแรงลัพธ์เป็นศูนย์: วัตถุอยู่นิ่ง หรือเคลื่อนที่ด้วยความเร็วคงที่ (กฎข้อ 1 ของนิวตัน)\n\nวิธีทำทุกโจทย์แบบนี้มี 3 ขั้น\n\n- วาด **แผนภาพแรงอิสระ (Free-body diagram)** ใส่ทุกแรงที่กระทำต่อวัตถุ\n- แตกแรงที่เอียงเป็นแกน x และ y\n- ตั้ง `ΣF_x = 0` และ `ΣF_y = 0` แล้วแก้สมการ',
        en: '**Equilibrium** means zero net force: the object stays at rest or moves at constant velocity (Newton\'s first law).\n\nEvery question of this type takes three steps:\n\n- Draw a **free-body diagram** with every force on the object.\n- Resolve slanted forces into x and y parts.\n- Set `ΣF_x = 0` and `ΣF_y = 0` and solve.',
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Equilibrium', th: 'สมดุล' },
        { en: 'Tension (T)', th: 'แรงตึงเชือก' },
        { en: 'Free-body diagram', th: 'แผนภาพแรงอิสระ' },
        { en: 'Horizontal / vertical component', th: 'องค์ประกอบแนวราบ / แนวดิ่ง' },
        { en: 'Resultant', th: 'แรงลัพธ์' },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-two-ropes',
      params: { weight: 50, left: 37, right: 53 },
      caption: {
        th: 'ค่าเริ่มต้นตรงกับโจทย์ปี 2025 (50 หน่วย, 37° กับ 53°) ทางขวาคือแรงทั้งสามต่อหัวต่อหาง ได้สามเหลี่ยมปิดพอดี แปลว่าแรงลัพธ์เป็นศูนย์ ลองทำมุมให้เท่ากันแล้วดูว่า T₁ = T₂',
        en: 'Starts at the 2025 question (50 units, 37° and 53°). On the right the three forces join head to tail into a closed triangle, which means zero net force. Make the angles equal and see T₁ = T₂.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ตั้งสมการสองแกน (มุมวัดจากแนวราบ)', en: 'Two equations (angles from the horizontal)' },
      expr: 'T₁cosθ₁ = T₂cosθ₂   ·   T₁sinθ₁ + T₂sinθ₂ = W',
    },
    {
      kind: 'formula',
      label: { th: 'สูตรลัด (แก้สองสมการแล้ว)', en: 'Shortcut (the two equations solved)' },
      expr: 'T₁ = W cosθ₂ / sin(θ₁ + θ₂)   ·   T₂ = W cosθ₁ / sin(θ₁ + θ₂)',
      vars: [{ sym: 'W', meaning: { th: 'น้ำหนักที่แขวน', en: 'the hanging weight' } }],
    },
    {
      kind: 'tip',
      body: {
        th: '**เชือกที่ชันกว่า (ใกล้แนวดิ่งกว่า) รับแรงมากกว่าเสมอ** ใช้ตัดช้อยส์ได้เร็ว\n\nถ้า θ₁ + θ₂ = 90° (เช่น 37° กับ 53° หรือ 30° กับ 60°) ตัวส่วนเป็น 1 พอดี: T₁ = W cosθ₂ และถ้าเชือกสองเส้นทำมุม θ เท่ากัน `T = W / (2 sinθ)`',
        en: '**The steeper rope (closer to vertical) always carries more**, a quick way to drop choices.\n\nIf θ₁ + θ₂ = 90° (37° and 53°, or 30° and 60°), the denominator is exactly 1: T₁ = W cosθ₂. With two equal angles θ, `T = W / (2 sinθ)`.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q32',
      q: {
        th: 'โคมหนัก 50 หน่วยแขวนด้วยเชือก 2 เส้น เชือกซ้ายทำมุม 37° เชือกขวาทำมุม 53° กับแนวราบ แรงตึงเชือกแต่ละเส้นเป็นเท่าใด',
        en: 'A 50-unit lamp hangs from two ropes. The left rope makes 37° and the right rope 53° with the horizontal. What are the rope tensions?',
      },
      choices: ['T₁ = 30, T₂ = 40', 'T₁ = 40, T₂ = 30', { th: 'เท่ากันที่ 30', en: 'Both 30' }, { th: 'เท่ากันที่ 40', en: 'Both 40' }, NONE],
      answer: 0,
      steps: [
        { th: '37° + 53° = 90° จึงใช้ cos37° ≈ 0.8, cos53° ≈ 0.6 (สามเหลี่ยม 3-4-5)', en: '37° + 53° = 90°, and cos37° ≈ 0.8, cos53° ≈ 0.6 (the 3-4-5 triangle).' },
        { th: '`T₁ = W cos53° / sin90° = 50 × 0.6 = 30` และ `T₂ = 50 × 0.8 = 40`', en: '`T₁ = W cos53° / sin90° = 50 × 0.6 = 30` and `T₂ = 50 × 0.8 = 40`.' },
        { th: 'ตรวจ: เชือกขวาชันกว่าจึงตึงกว่า ตรงกับ 40 > 30 ตอบ A', en: 'Check: the right rope is steeper so it should be tighter, and 40 > 30. Answer A.' },
      ],
      calc: { got: () => (50 * Math.cos(rad(53))) / Math.sin(rad(90)), want: 30, tol: 0.15 },
    },
    {
      kind: 'example',
      q: {
        th: 'วัตถุหนัก 40 N แขวนด้วยเชือก 2 เส้น แต่ละเส้นทำมุม 45° กับแนวราบ แรงตึงในเชือกแต่ละเส้นเท่าใด',
        en: 'A 40 N weight hangs from two ropes, each at 45° to the horizontal. Find the tension in each rope.',
      },
      choices: ['20√2 N', '20 N', '40 N', '40√2 N'],
      answer: 0,
      steps: [
        { th: 'สมมาตร แรงตึงเท่ากัน: แนวดิ่ง `2T sin45° = 40`', en: 'Symmetric, so equal tensions: vertically `2T sin45° = 40`.' },
        { th: '`T = 40 / (2 × √2/2) = 40/√2 = 20√2 ≈ 28.3 N` ตอบ A', en: '`T = 40 / (2 × √2/2) = 40/√2 = 20√2 ≈ 28.3 N`. Answer A.' },
      ],
      calc: { got: () => 40 / (2 * Math.sin(rad(45))), want: 20 * Math.SQRT2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'โคมหนัก 60 N แขวนด้วยเชือก 2 เส้น ทำมุม 30° และ 60° กับแนวราบ แรงตึงในเชือกเส้นที่ทำมุม 30° เท่าใด',
        en: 'A 60 N lamp hangs from two ropes at 30° and 60° to the horizontal. What is the tension in the 30° rope?',
      },
      choices: ['30 N', '30√3 N', '60 N', '20√3 N'],
      answer: 0,
      why: {
        th: '30° + 60° = 90° ดังนั้น `T(30°) = W cos60° = 60 × 0.5 = 30 N` ส่วนเส้น 60° รับ `60 cos30° = 30√3 N` (ชันกว่า รับมากกว่า)',
        en: '30° + 60° = 90°, so `T(30°) = W cos60° = 60 × 0.5 = 30 N`. The 60° rope takes `60 cos30° = 30√3 N` (steeper, so more).',
      },
      calc: { got: () => 60 * Math.cos(rad(60)), want: 30, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'เครื่องบินบินระดับด้วยความเร็วคงที่ แรงลัพธ์ที่กระทำต่อเครื่องเป็นอย่างไร', en: 'An aircraft cruises level at constant velocity. What is the net force on it?' },
      choices: [
        { th: 'เป็นศูนย์', en: 'Zero' },
        { th: 'ชี้ไปข้างหน้า เท่ากับแรงขับ', en: 'Forwards, equal to thrust' },
        { th: 'ชี้ขึ้น เท่ากับแรงยก', en: 'Upwards, equal to lift' },
        { th: 'ชี้ลง เท่ากับน้ำหนัก', en: 'Downwards, equal to weight' },
      ],
      answer: 0,
      why: {
        th: 'ความเร็วคงที่ = ไม่มีความเร่ง = แรงลัพธ์เป็นศูนย์ แรงยก = น้ำหนัก และแรงขับ = แรงต้าน',
        en: 'Constant velocity means no acceleration, so zero net force: lift = weight and thrust = drag.',
      },
    },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ต่อด้วย: งาน พลังงาน และกำลัง', en: 'Next up: work, energy and power' } },
  ],
};

// ─── Energy ──────────────────────────────────────────────────────────────────

const energy: Lesson = {
  id: 'energy',
  title: { th: 'งาน พลังงาน และกำลัง', en: 'Work, energy and power' },
  summary: {
    th: 'งาน = แรง × ระยะ พลังงานจลน์ ½mv² พลังงานศักย์ mgh กฎอนุรักษ์พลังงาน แรงเสียดทานเปลี่ยนพลังงานเป็นความร้อน และกำลัง',
    en: 'Work = force × distance, KE = ½mv², PE = mgh, conservation of energy, friction turning energy into heat, and power.',
  },
  minutes: 14,
  weight: { th: 'ข้อสอบ 2025: 2–3 ข้อ (Q41, Q43)', en: '2025 paper: 2–3 questions (Q41, Q43)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: '- **งาน (Work):** `W = F·s·cosθ` แรงคูณระยะทางในทิศของแรง หน่วยจูล (J = N·m)\n- **พลังงานจลน์ (Kinetic energy):** `KE = ½mv²` ความเร็วเป็น 2 เท่า KE เป็น 4 เท่า\n- **พลังงานศักย์โน้มถ่วง (Potential energy):** `PE = mgh`\n- **กำลัง (Power):** `P = W/t = Fv` หน่วยวัตต์ (W)\n\n**กฎอนุรักษ์พลังงาน:** ถ้ามีแค่แรงโน้มถ่วงหรือแรงสปริงทำงาน (แรงอนุรักษ์) ผลรวม KE + PE คงที่ แต่ถ้ามีแรงเสียดทานหรือเบรก (แรงไม่อนุรักษ์ Non-conservative) พลังงานกลส่วนหนึ่งจะกลายเป็นความร้อน',
        en: '- **Work:** `W = F·s·cosθ`, force times distance along the force, in joules (J = N·m).\n- **Kinetic energy:** `KE = ½mv²`. Double the speed, four times the KE.\n- **Gravitational potential energy:** `PE = mgh`.\n- **Power:** `P = W/t = Fv`, in watts (W).\n\n**Conservation of energy:** when only gravity or a spring does work (conservative forces), KE + PE stays constant. Friction or brakes (non-conservative forces) turn some mechanical energy into heat.',
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Work (J)', th: 'งาน' },
        { en: 'Kinetic energy (KE)', th: 'พลังงานจลน์' },
        { en: 'Potential energy (PE)', th: 'พลังงานศักย์' },
        { en: 'Conservation of energy', th: 'กฎอนุรักษ์พลังงาน' },
        { en: 'Conservative / non-conservative force', th: 'แรงอนุรักษ์ / แรงไม่อนุรักษ์', note: { th: 'แรงเสียดทาน แรงต้านอากาศ = ไม่อนุรักษ์', en: 'friction and air drag are non-conservative' } },
        { en: 'Power (W)', th: 'กำลัง', note: { th: '1 แรงม้า ≈ 746 W', en: '1 horsepower ≈ 746 W' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-coaster',
      params: { h: 30, mass: 500, loss: 0 },
      caption: {
        th: 'ไม่มีแรงเสียดทาน แถบ PE + KE รวมกันยาวเท่าเดิมตลอด ลองเพิ่ม "พลังงานที่เสีย" แล้วดูแถบความร้อนโตขึ้น จนรถขึ้นเนินที่สองไม่ไหว',
        en: 'Without friction, PE + KE together stay the same length. Raise "energy lost" and watch the heat bar grow until the cart cannot climb the second hill.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ไหลลงจากที่สูง h โดยไม่มีแรงเสียดทาน', en: 'Sliding down from height h without friction' },
      expr: 'mgh = ½mv²   →   v = √(2gh)',
      vars: [{ sym: 'v', meaning: { th: 'ไม่ขึ้นกับมวลและมุมของพื้นเอียง ขึ้นกับความสูงอย่างเดียว', en: 'depends on height only, not on mass or slope angle' } }],
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q43',
      q: {
        th: 'รถเข็นของเล่น (บรรทุกรถคันเล็ก 15 คัน) ไหลลงพื้นเอียง 30° จากความสูง 8 cm โดยไม่มีแรงเสียดทาน อัตราเร็วที่ปลายพื้นเอียงเท่าใด (g = 10 m/s²)',
        en: 'A toy trolley carrying 15 small cars slides down a frictionless 30° slope from a height of 8 cm. What is its speed at the bottom? (g = 10 m/s²)',
      },
      choices: ['4√10 m/s', '4/√10 m/s', '√1.6 m/s', '1.6 m/s', NONE],
      answer: 2,
      steps: [
        { th: 'จำนวนรถ มวล และมุม 30° เป็นข้อมูลหลอก ใช้แค่ความสูง: `h = 8 cm = 0.08 m`', en: 'The number of cars, the mass and the 30° are distractors. Only the height matters: `h = 8 cm = 0.08 m`.' },
        { th: '`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s` ตอบ C', en: '`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s`. Answer C.' },
      ],
      calc: { got: () => Math.sqrt(2 * 10 * 0.08), want: Math.sqrt(1.6), tol: 1e-9 },
    },
    {
      kind: 'figure',
      id: 'phy-braking',
      params: { mass: 1300, v: 20, force: 8000 },
      caption: {
        th: 'งานของแรงเบรก `F × d` เท่ากับ KE ที่หายไปพอดี ความเร็วเป็น 2 เท่า ระยะเบรกเป็น 4 เท่า',
        en: 'The brake force does work `F × d` equal to the KE removed. Twice the speed means four times the stopping distance.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q41',
      q: {
        th: 'รถมวล 1300 kg วิ่งด้วยความเร็ว v แล้วเบรกจนหยุดสนิท ข้อใดถูกต้อง',
        en: 'A 1300 kg car moving at speed v brakes to a complete stop. Which statement is correct?',
      },
      choices: [
        { th: 'พลังงานจลน์เปลี่ยนเป็นความร้อน เป็นกระบวนการไม่อนุรักษ์', en: 'Kinetic energy becomes thermal energy in a non-conservative process.' },
        { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานกล', en: 'Kinetic energy becomes mechanical energy.' },
        { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานศักย์', en: 'Kinetic energy becomes potential energy.' },
        { th: 'พลังงานกลอนุรักษ์ทั้งหมดในระบบโดดเดี่ยว', en: 'Mechanical energy is fully conserved in an isolated system.' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: 'รถอยู่บนถนนราบ ความสูงไม่เปลี่ยน จึงไม่ได้เป็นพลังงานศักย์ (ตัด C)', en: 'The road is level, so the height does not change and nothing becomes PE (not C).' },
        { th: 'แรงเสียดทานที่ผ้าเบรกเป็นแรงไม่อนุรักษ์ KE กลายเป็นความร้อนที่จานเบรกและยาง พลังงานกลไม่อนุรักษ์ (ตัด D) ตอบ A', en: 'Brake friction is non-conservative: the KE becomes heat in the discs and tyres, so mechanical energy is not conserved (not D). Answer A.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'เครนยกของมวล 200 kg ขึ้นสูง 15 m ในเวลา 10 s ด้วยความเร็วคงที่ กำลังของเครนเท่าใด (g = 10 m/s²)',
        en: 'A crane lifts a 200 kg load 15 m at constant speed in 10 s. What is its power output? (g = 10 m/s²)',
      },
      choices: ['3 kW', '30 kW', '300 W', '1.5 kW'],
      answer: 0,
      steps: [
        { th: 'งาน = พลังงานศักย์ที่เพิ่ม: `W = mgh = 200 × 10 × 15 = 30,000 J`', en: 'Work = gain in PE: `W = mgh = 200 × 10 × 15 = 30,000 J`.' },
        { th: '`P = W/t = 30,000 / 10 = 3,000 W = 3 kW` ตอบ A', en: '`P = W/t = 30,000 / 10 = 3,000 W = 3 kW`. Answer A.' },
      ],
      calc: { got: () => (200 * 10 * 15) / 10 / 1000, want: 3 },
    },
    {
      kind: 'check',
      q: { th: 'ถ้าความเร็วของรถเพิ่มเป็น 2 เท่า พลังงานจลน์เปลี่ยนไปอย่างไร', en: "If a car's speed doubles, what happens to its kinetic energy?" },
      choices: [{ th: 'เพิ่ม 2 เท่า', en: 'It doubles' }, { th: 'เพิ่ม 4 เท่า', en: 'It becomes 4 times larger' }, { th: 'เท่าเดิม', en: 'It stays the same' }, { th: 'เพิ่ม √2 เท่า', en: 'It grows by √2' }],
      answer: 1,
      why: { th: '`KE = ½mv²` แปรตาม v² ดังนั้น 2² = 4 เท่า', en: '`KE = ½mv²` goes as v², so 2² = 4 times.' },
    },
    {
      kind: 'check',
      q: {
        th: 'รถมวล 1000 kg วิ่ง 20 m/s เบรกด้วยแรงคงที่ 5000 N ระยะเบรกเท่าใด',
        en: 'A 1000 kg car at 20 m/s brakes with a constant 5000 N force. What is the stopping distance?',
      },
      choices: ['40 m', '80 m', '20 m', '4 m'],
      answer: 0,
      why: {
        th: '`KE = ½ × 1000 × 20² = 200,000 J` แรงเบรกทำงานเท่ากัน: `d = KE/F = 200,000/5000 = 40 m`',
        en: '`KE = ½ × 1000 × 20² = 200,000 J`. The brakes do the same work: `d = KE/F = 200,000/5000 = 40 m`.',
      },
      calc: { got: () => (0.5 * 1000 * 400) / 5000, want: 40 },
    },
    {
      kind: 'tip',
      body: {
        th: 'โจทย์พลังงานมักใส่ข้อมูลหลอก (มวล มุม จำนวนรถ) ถ้าคำตอบไม่ขึ้นกับมันก็ไม่ต้องใช้ และแปลง cm เป็น m ก่อนเสมอ',
        en: 'Energy questions often add distractors (mass, angle, number of cars). If the answer does not depend on them, ignore them, and always turn cm into m first.',
      },
    },
    { kind: 'see', to: 'tang/physics/momentum', label: { th: 'ต่อด้วย: โมเมนตัมและการชน', en: 'Next up: momentum and collisions' } },
  ],
};

// ─── Momentum ────────────────────────────────────────────────────────────────

const momentum: Lesson = {
  id: 'momentum',
  title: { th: 'โมเมนตัมและการชน', en: 'Momentum and collisions' },
  summary: {
    th: 'โมเมนตัม p = mv การดล = การเปลี่ยนโมเมนตัม กฎอนุรักษ์โมเมนตัมในการชนแบบติดกันและแบบยืดหยุ่น และลูกบอลกระดอน',
    en: 'Momentum p = mv, impulse = change in momentum, conservation of momentum in sticky and elastic collisions, and a bouncing ball.',
  },
  minutes: 12,
  weight: { th: 'ข้อสอบ 2025: 4 ข้อ (Q28, Q31, Q36, Q39)', en: '2025 paper: 4 questions (Q28, Q31, Q36, Q39)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: '**โมเมนตัม (Momentum):** `p = mv` เป็นปริมาณเวกเตอร์ มีทิศเดียวกับความเร็ว หน่วย kg·m/s\n\n**การดล (Impulse):** `FΔt = Δp` แรงที่กระทำนานเท่าใดก็เปลี่ยนโมเมนตัมได้เท่านั้น ถุงลมนิรภัยและโช้คของล้อเครื่องบินช่วยยืดเวลา Δt ทำให้แรงกระแทกน้อยลง\n\n**กฎอนุรักษ์โมเมนตัม:** ถ้าไม่มีแรงภายนอก โมเมนตัมรวมก่อนชน = หลังชนเสมอ\n\n- ชนแล้ว **ติดกัน (Perfectly inelastic):** โมเมนตัมอนุรักษ์ แต่เสียพลังงานจลน์\n- ชนแบบ **ยืดหยุ่น (Elastic):** อนุรักษ์ทั้งโมเมนตัมและพลังงานจลน์',
        en: '**Momentum:** `p = mv`, a vector in the direction of the velocity, in kg·m/s.\n\n**Impulse:** `FΔt = Δp`. A force acting for a time changes momentum by exactly that much. Airbags and landing-gear shock struts stretch Δt so the impact force is smaller.\n\n**Conservation of momentum:** with no external force, total momentum before a collision equals total momentum after.\n\n- **Perfectly inelastic** (they stick): momentum is conserved, kinetic energy is lost.\n- **Elastic:** both momentum and kinetic energy are conserved.',
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Momentum (p)', th: 'โมเมนตัม' },
        { en: 'Impulse', th: 'การดล' },
        { en: 'Conservation of momentum', th: 'กฎอนุรักษ์โมเมนตัม' },
        { en: 'Elastic collision', th: 'การชนแบบยืดหยุ่น' },
        { en: 'Perfectly inelastic collision', th: 'การชนแบบไม่ยืดหยุ่นสมบูรณ์ (ติดกัน)' },
        { en: 'Rebound', th: 'การกระดอน' },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-collision',
      params: { m1: 2, m2: 2, v1: 4, v2: 0 },
      caption: {
        th: 'มวลเท่ากัน ชนแล้วติดกัน ความเร็วเหลือครึ่งเดียว (โจทย์ปี 2025 ข้อ 31) สลับเป็นแบบยืดหยุ่น: คันแรกหยุด คันที่สองวิ่งต่อด้วยความเร็วเดิม',
        en: 'Equal masses that stick share the speed: half the original (2025 Q31). Switch to elastic: the first cart stops and the second leaves at the original speed.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อนุรักษ์โมเมนตัม', en: 'Conservation of momentum' },
      expr: 'm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂',
    },
    {
      kind: 'formula',
      label: { th: 'ชนแล้วติดกัน', en: 'When they stick together' },
      expr: 'v = (m₁u₁ + m₂u₂) / (m₁ + m₂)',
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q31',
      q: {
        th: 'รถมวล 3000 kg วิ่งด้วย 50 m/s ชนรถมวลเท่ากันที่จอดนิ่งอยู่ แล้วติดกันไป ความเร็วหลังชนเท่าใด',
        en: 'A 3000 kg car moving at 50 m/s collides with an equal-mass car at rest, and they stick together. What is the final speed?',
      },
      choices: ['25 m/s', '12.5 m/s', '50 m/s', '100 m/s', NONE],
      answer: 0,
      steps: [
        { th: 'โมเมนตัมก่อนชน: `3000 × 50 + 3000 × 0 = 150,000 kg·m/s`', en: 'Momentum before: `3000 × 50 + 3000 × 0 = 150,000 kg·m/s`.' },
        { th: 'หลังชนมวลรวม 6000 kg: `v = 150,000 / 6000 = 25 m/s` ตอบ A', en: 'Afterwards the mass is 6000 kg: `v = 150,000 / 6000 = 25 m/s`. Answer A.' },
      ],
      calc: { got: () => (3000 * 50) / 6000, want: 25 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q39',
      q: { th: 'วัตถุมวล 0.5 kg เปลี่ยนจากหยุดนิ่งเป็น 4 m/s โมเมนตัมเปลี่ยนไปเท่าใด', en: 'A 0.5 kg object goes from rest to 4 m/s. What is the change in momentum?' },
      choices: ['2 kg·m/s', '1 kg·m/s', '4 kg·m/s', '8 kg·m/s', NONE],
      answer: 0,
      steps: [{ th: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s` ตอบ A', en: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s`. Answer A.' }],
      calc: { got: () => 0.5 * (4 - 0), want: 2 },
    },
    { kind: 'heading', text: { th: 'ลูกบอลกระดอน: ระวังเรื่องทิศ', en: 'A bouncing ball: mind the direction' } },
    {
      kind: 'figure',
      id: 'phy-bounce',
      params: { mass: 0.5, h1: 5, h2: 4.05 },
      caption: {
        th: 'ความเร็วก่อนกระทบชี้ลง หลังกระดอนชี้ขึ้น เมื่อลบเวกเตอร์ ขนาดจึง "บวกกัน" ไม่ใช่ลบกัน',
        en: 'Before impact the velocity points down, after the bounce it points up. Subtracting the vectors makes the sizes add, not subtract.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q36',
      q: {
        th: 'ปล่อยลูกบอลมวล 0.5 kg จากความสูง 5 m กระดอนขึ้นไปได้สูง 4.05 m โมเมนตัมเปลี่ยนไปเท่าใด (g = 10 m/s²)',
        en: 'A 0.5 kg ball is dropped from 5 m and rebounds to 4.05 m. Find the change in momentum. (g = 10 m/s²)',
      },
      choices: ['9.5', '−9.5', '10.5', '−0.5', NONE],
      answer: 0,
      steps: [
        { th: 'ความเร็วก่อนกระทบ: `√(2gh₁) = √(2 × 10 × 5) = 10 m/s` (ลง) หลังกระดอน: `√(2 × 10 × 4.05) = √81 = 9 m/s` (ขึ้น)', en: 'Just before impact: `√(2gh₁) = √(2 × 10 × 5) = 10 m/s` (down). Just after: `√(2 × 10 × 4.05) = √81 = 9 m/s` (up).' },
        { th: 'ให้ทิศขึ้นเป็นบวก: `Δp = m(v − u) = 0.5 × (9 − (−10)) = 0.5 × 19 = 9.5 kg·m/s` ตอบ A', en: 'Taking up as positive: `Δp = m(v − u) = 0.5 × (9 − (−10)) = 0.5 × 19 = 9.5 kg·m/s`. Answer A.' },
        { th: 'ถ้าตั้งทิศลงเป็นบวก จะได้ −9.5 ซึ่งคือคำตอบเดียวกัน ขนาด 9.5 kg·m/s ชี้ขึ้น ข้อ −0.5 คือการลบขนาดตรง ๆ ซึ่งผิด', en: 'With down as positive you get −9.5: the same answer, 9.5 kg·m/s upwards. −0.5 comes from subtracting the sizes, which is wrong.' },
      ],
      calc: { got: () => 0.5 * (Math.sqrt(2 * 10 * 4.05) + Math.sqrt(2 * 10 * 5)), want: 9.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q28',
      q: {
        th: 'ลูกฮอกกี้ไถลบนน้ำแข็งแล้วชนขอบสนาม ทำให้ทิศการเคลื่อนที่เปลี่ยน เหตุการณ์นี้เหมาะใช้อธิบายแนวคิดใดที่สุด',
        en: 'A hockey puck slides on ice, hits the board and changes direction. Which concept does this best illustrate?',
      },
      choices: [
        { th: 'แรงเสียดทาน', en: 'Friction' },
        { th: 'โมเมนตัม (และการดล)', en: 'Momentum (and impulse)' },
        { th: 'โมเมนต์ความเฉื่อย', en: 'Moment of inertia' },
        { th: 'แรงกิริยา = แรงปฏิกิริยา', en: 'Action = reaction' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: 'ขอบสนามออกแรงกับลูกฮอกกี้ในช่วงเวลาสั้น ๆ ทำให้ความเร็ว (และทิศ) เปลี่ยน นั่นคือการดลเปลี่ยนโมเมนตัม `FΔt = Δp`', en: 'The board pushes on the puck for a short time and changes its velocity and direction: an impulse changing momentum, `FΔt = Δp`.' },
        { th: 'แรงเสียดทานบนน้ำแข็งน้อยมากและไม่ใช่สาเหตุที่ทิศเปลี่ยน ตอบ B', en: 'Friction on ice is tiny and is not what turns the puck. Answer B.' },
      ],
    },
    {
      kind: 'check',
      q: {
        th: 'ลูกบอลมวล 2 kg วิ่ง 3 m/s ชนลูกบอลมวล 1 kg ที่อยู่นิ่ง แล้วติดกันไป ความเร็วหลังชนเท่าใด',
        en: 'A 2 kg ball at 3 m/s hits a 1 kg ball at rest and they stick. What is their speed afterwards?',
      },
      choices: ['1 m/s', '1.5 m/s', '2 m/s', '3 m/s'],
      answer: 2,
      why: { th: '`v = (2 × 3 + 1 × 0) / (2 + 1) = 6/3 = 2 m/s`', en: '`v = (2 × 3 + 1 × 0) / (2 + 1) = 6/3 = 2 m/s`.' },
      calc: { got: () => (2 * 3) / 3, want: 2 },
    },
    {
      kind: 'check',
      q: { th: 'แรง 50 N กระทำต่อวัตถุนาน 0.2 s โมเมนตัมของวัตถุเปลี่ยนไปเท่าใด', en: 'A 50 N force acts on an object for 0.2 s. By how much does its momentum change?' },
      choices: ['10 kg·m/s', '250 kg·m/s', '0.004 kg·m/s', '50 kg·m/s'],
      answer: 0,
      why: { th: 'การดล `FΔt = 50 × 0.2 = 10 N·s = 10 kg·m/s`', en: 'Impulse `FΔt = 50 × 0.2 = 10 N·s = 10 kg·m/s`.' },
      calc: { got: () => 50 * 0.2, want: 10 },
    },
    { kind: 'see', to: 'tang/physics/springs', label: { th: 'ต่อด้วย: สปริงและกฎของฮุก', en: "Next up: springs and Hooke's law" } },
  ],
};

// ─── Springs ─────────────────────────────────────────────────────────────────

const springs: Lesson = {
  id: 'springs',
  title: { th: 'สปริงและกฎของฮุก', en: "Springs and Hooke's law" },
  summary: {
    th: 'แรงสปริงแปรตามระยะยืดหรือหด F = kx พลังงานศักย์ยืดหยุ่น ½kx² คือพื้นที่ใต้กราฟแรง–ระยะ',
    en: 'Spring force grows with extension, F = kx. Elastic potential energy ½kx² is the area under the force–extension graph.',
  },
  minutes: 8,
  weight: { th: 'ข้อสอบ 2025: 2 ข้อ (Q40, Q45)', en: '2025 paper: 2 questions (Q40, Q45)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: '**กฎของฮุก (Hooke’s law):** `F = kx` แรงที่ใช้ยืดหรือกดสปริงแปรตามระยะที่ยืดหรือหด (ภายในขีดจำกัดสภาพยืดหยุ่น)\n\n- **k (Spring constant)** คือความแข็งของสปริง หน่วย N/m ยิ่งมากยิ่งแข็ง\n- สปริงออก **แรงคืนตัว (Restoring force)** ทิศตรงข้ามการยืดเสมอ\n- พลังงานที่สะสม `E = ½kx²` คือพื้นที่สามเหลี่ยมใต้กราฟ F–x หด 2 เท่า พลังงาน 4 เท่า',
        en: "**Hooke's law:** `F = kx`. The force to stretch or compress a spring is proportional to the extension or compression (within the elastic limit).\n\n- **k (spring constant)** is the stiffness in N/m. Bigger means stiffer.\n- The spring pushes back with a **restoring force**, always opposite to the stretch.\n- Stored energy `E = ½kx²` is the triangle under the F–x graph. Twice the compression, four times the energy.",
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Spring constant (k)', th: 'ค่าคงที่สปริง' },
        { en: 'Extension / compression', th: 'ระยะยืด / ระยะหด' },
        { en: 'Restoring force', th: 'แรงคืนตัว' },
        { en: 'Elastic potential energy', th: 'พลังงานศักย์ยืดหยุ่น' },
        { en: 'Elastic limit', th: 'ขีดจำกัดสภาพยืดหยุ่น' },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-spring',
      params: { k: 200, force: 60 },
      caption: {
        th: 'ค่าเริ่มต้นคือโจทย์ปี 2025: แรง 60 N ทำให้ยืด 0.3 m ได้ k = 200 N/m พื้นที่สีเขียวคือพลังงานที่สปริงเก็บไว้',
        en: 'Starts at the 2025 question: 60 N gives 0.3 m, so k = 200 N/m. The green area is the energy the spring stores.',
      },
    },
    { kind: 'formula', label: { th: 'สปริง', en: 'Springs' }, expr: 'F = kx   ·   E = ½kx² = ½Fx' },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q40',
      q: { th: 'ออกแรง 60 N กดสปริง ทำให้สปริงหดสั้นลง 0.3 m ค่าคงที่สปริง k เท่าใด', en: 'A spring is compressed by a 60 N force and shortens by 0.3 m. Find the spring constant k.' },
      choices: ['200 N/m', '180 N/m', '240 N/m', '300 N/m', NONE],
      answer: 0,
      steps: [{ th: '`k = F/x = 60 / 0.3 = 200 N/m` ตอบ A', en: '`k = F/x = 60 / 0.3 = 200 N/m`. Answer A.' }],
      calc: { got: () => 60 / 0.3, want: 200, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'สปริงมีค่า k = 500 N/m ถูกกดให้หด 0.3 m พลังงานศักย์ยืดหยุ่นที่สะสมเท่าใด',
        en: 'A spring with k = 500 N/m is compressed by 0.3 m. How much elastic potential energy does it store?',
      },
      choices: ['22.5 J', '75 J', '150 J', '45 J'],
      answer: 0,
      steps: [
        { th: '`E = ½kx² = ½ × 500 × 0.3² = ½ × 500 × 0.09 = 22.5 J` ตอบ A', en: '`E = ½kx² = ½ × 500 × 0.3² = ½ × 500 × 0.09 = 22.5 J`. Answer A.' },
        { th: '75 J คือ ½kx (ลืมยกกำลังสอง) และ 45 J คือ kx² (ลืม ½) เป็นกับดักที่พบบ่อย', en: '75 J is ½kx (forgot the square) and 45 J is kx² (forgot the ½): the usual traps.' },
      ],
      calc: { got: () => 0.5 * 500 * 0.3 ** 2, want: 22.5, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'แรง 50 N ทำให้สปริงยืด 0.2 m ต้องใช้แรงเท่าใดจึงจะยืด 0.5 m',
        en: 'A 50 N force stretches a spring by 0.2 m. What force stretches it by 0.5 m?',
      },
      choices: ['125 N', '100 N', '250 N', '20 N'],
      answer: 0,
      why: { th: '`k = 50/0.2 = 250 N/m` แล้ว `F = 250 × 0.5 = 125 N`', en: '`k = 50/0.2 = 250 N/m`, then `F = 250 × 0.5 = 125 N`.' },
      calc: { got: () => (50 / 0.2) * 0.5, want: 125, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ถ้ากดสปริงลึกเป็น 2 เท่า พลังงานที่สะสมเป็นกี่เท่า', en: 'If a spring is compressed twice as far, how much more energy does it store?' },
      choices: [{ th: '2 เท่า', en: '2 times' }, { th: '4 เท่า', en: '4 times' }, { th: 'เท่าเดิม', en: 'The same' }, { th: '½ เท่า', en: 'Half' }],
      answer: 1,
      why: { th: '`E = ½kx²` แปรตาม x² จึงเป็น 4 เท่า', en: '`E = ½kx²` goes as x², so 4 times.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'ระยะใน cm ต้องแปลงเป็น m ก่อน (15 cm = 0.15 m) และพลังงานสปริงคิดจากระยะยืดจากความยาวปกติ ไม่ใช่ความยาวทั้งหมดของสปริง',
        en: 'Convert cm to m first (15 cm = 0.15 m), and measure the stretch from the natural length, not the whole length of the spring.',
      },
    },
    { kind: 'see', to: 'tang/physics/waves', label: { th: 'ต่อด้วย: คลื่นและเสียง', en: 'Next up: waves and sound' } },
  ],
};

// ─── Waves ───────────────────────────────────────────────────────────────────

const waves: Lesson = {
  id: 'waves',
  title: { th: 'คลื่นและเสียง', en: 'Waves and sound' },
  summary: {
    th: 'ความถี่ ความยาวคลื่น คาบ v = fλ คลื่นตามขวางกับตามยาว ความเร็วเสียงกับอุณหภูมิ และคลื่นวิทยุการบิน',
    en: 'Frequency, wavelength, period, v = fλ, transverse vs longitudinal waves, the speed of sound and temperature, and aviation radio.',
  },
  minutes: 10,
  weight: { th: 'ข้อสอบ 2025: 2 ข้อ (Q26, Q38)', en: '2025 paper: 2 questions (Q26, Q38)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: 'คลื่นส่งพลังงานไปโดยที่ตัวกลางไม่ได้เดินทางไปด้วย\n\n- **คลื่นตามขวาง (Transverse):** ตัวกลางสั่นตั้งฉากกับทิศคลื่น เช่น คลื่นในเชือก คลื่นแม่เหล็กไฟฟ้า\n- **คลื่นตามยาว (Longitudinal):** ตัวกลางสั่นในแนวเดียวกับทิศคลื่น เช่น **เสียง** ซึ่งต้องมีตัวกลาง เดินทางในสุญญากาศไม่ได้\n- **คลื่นแม่เหล็กไฟฟ้า** (แสง วิทยุ เรดาร์) เดินทางในสุญญากาศได้ด้วยความเร็ว `3 × 10⁸ m/s`\n\nเสียงเร็วขึ้นในตัวกลางที่แน่นกว่า: อากาศ (~340 m/s) < น้ำ (~1500 m/s) < เหล็ก (~5000 m/s) และในอากาศ **ยิ่งร้อนยิ่งเร็ว**',
        en: 'A wave carries energy while the medium itself stays put.\n\n- **Transverse:** the medium moves at right angles to the wave, like a rope or an electromagnetic wave.\n- **Longitudinal:** the medium moves along the wave, like **sound**, which needs a medium and cannot cross a vacuum.\n- **Electromagnetic waves** (light, radio, radar) cross a vacuum at `3 × 10⁸ m/s`.\n\nSound is faster in denser media: air (~340 m/s) < water (~1500 m/s) < steel (~5000 m/s), and in air **the warmer, the faster**.',
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Frequency (f, Hz)', th: 'ความถี่', note: { th: 'จำนวนรอบต่อวินาที', en: 'cycles per second' } },
        { en: 'Wavelength (λ)', th: 'ความยาวคลื่น' },
        { en: 'Period (T)', th: 'คาบ', note: { th: 'T = 1/f', en: 'T = 1/f' } },
        { en: 'Amplitude', th: 'แอมพลิจูด' },
        { en: 'Transverse / longitudinal wave', th: 'คลื่นตามขวาง / คลื่นตามยาว' },
        { en: 'Echo', th: 'เสียงสะท้อน' },
        { en: 'Doppler effect', th: 'ปรากฏการณ์ดอปเพลอร์', note: { th: 'แหล่งกำเนิดเข้าใกล้ เสียงสูงขึ้น', en: 'a source coming closer sounds higher' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-wave',
      params: { f: 2, lambda: 2 },
      caption: {
        th: 'จุดส้มคือยอดคลื่นที่วิ่งด้วยความเร็ว v ส่วนจุดแดงอยู่ที่เดิมแค่ขึ้นลง แปลว่าคลื่นพาพลังงานไป แต่ตัวกลางไม่ได้ไปด้วย',
        en: 'The orange dot is a crest moving at v. The red dot stays in place and only bobs: the wave travels, the medium does not.',
      },
    },
    { kind: 'formula', label: { th: 'สมการคลื่น', en: 'The wave equation' }, expr: 'v = fλ   ·   T = 1/f' },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q38',
      q: { th: 'คลื่นมีความเร็ว 10 m/s และความยาวคลื่น 2 m ความถี่เท่าใด', en: 'A wave has speed 10 m/s and wavelength 2 m. Find its frequency.' },
      choices: ['50 Hz', '5 Hz', '10 Hz', '20 Hz', NONE],
      answer: 1,
      steps: [{ th: '`f = v/λ = 10 / 2 = 5 Hz` ตอบ B', en: '`f = v/λ = 10 / 2 = 5 Hz`. Answer B.' }],
      calc: { got: () => 10 / 2, want: 5 },
    },
    {
      kind: 'figure',
      id: 'phy-sound-temp',
      params: { temp: 15 },
      caption: {
        th: 'ทุก 1°C ที่เพิ่มขึ้น เสียงเร็วขึ้นราว 0.6 m/s ที่ 0°C คือ 331 m/s และที่ 15°C (อุณหภูมิ ISA ที่ระดับน้ำทะเล) ราว 340 m/s',
        en: 'Each extra 1°C adds about 0.6 m/s: 331 m/s at 0°C and about 340 m/s at 15°C, the ISA sea-level temperature.',
      },
    },
    { kind: 'formula', label: { th: 'ความเร็วเสียงในอากาศ (ประมาณ)', en: 'Speed of sound in air (approx.)' }, expr: 'v ≈ 331 + 0.6T   (T in °C)' },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q26',
      q: { th: 'ความเร็วเสียงในอากาศที่ 0°C เท่าใด', en: 'What is the speed of sound in air at 0°C?' },
      choices: ['331 m/s', '340 m/s', '320 m/s', '300 m/s', NONE],
      answer: 0,
      steps: [{ th: 'ที่ 0°C แทน T = 0: `v = 331 m/s` ตอบ A (340 m/s คือที่ราว 15°C)', en: 'At 0°C, T = 0: `v = 331 m/s`. Answer A. (340 m/s is around 15°C.)' }],
      calc: { got: () => 331 + 0.6 * 0, want: 331 },
    },
    {
      kind: 'example',
      q: {
        th: 'วิทยุสื่อสารการบินใช้ความถี่ 118 MHz (ย่าน VHF) ความยาวคลื่นประมาณเท่าใด (c = 3 × 10⁸ m/s)',
        en: 'An airband radio transmits at 118 MHz (VHF). What is its wavelength, roughly? (c = 3 × 10⁸ m/s)',
      },
      choices: ['2.54 m', '0.39 m', '25.4 m', '254 m'],
      answer: 0,
      steps: [
        { th: '`λ = c/f = 3 × 10⁸ / 118 × 10⁶`', en: '`λ = c/f = 3 × 10⁸ / 118 × 10⁶`.' },
        { th: '`= 300/118 ≈ 2.54 m` ตอบ A ย่าน VHF คือ 30–300 MHz ความยาวคลื่น 1–10 m', en: '`= 300/118 ≈ 2.54 m`. Answer A. VHF is 30–300 MHz, wavelengths of 1–10 m.' },
      ],
      calc: { got: () => 3e8 / 118e6, want: 2.54, tol: 0.01 },
    },
    {
      kind: 'check',
      q: { th: 'ความเร็วเสียงในอากาศที่ 25°C ประมาณเท่าใด', en: 'Roughly what is the speed of sound in air at 25°C?' },
      choices: ['346 m/s', '340 m/s', '356 m/s', '331 m/s'],
      answer: 0,
      why: { th: '`v = 331 + 0.6 × 25 = 331 + 15 = 346 m/s`', en: '`v = 331 + 0.6 × 25 = 331 + 15 = 346 m/s`.' },
      calc: { got: () => 331 + 0.6 * 25, want: 346, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'คลื่นชนิดใดเดินทางผ่านสุญญากาศไม่ได้', en: 'Which wave cannot travel through a vacuum?' },
      choices: [{ th: 'เสียง', en: 'Sound' }, { th: 'แสง', en: 'Light' }, { th: 'คลื่นวิทยุ', en: 'Radio waves' }, { th: 'รังสีเอกซ์', en: 'X-rays' }],
      answer: 0,
      why: { th: 'เสียงเป็นคลื่นกล (ตามยาว) ต้องมีตัวกลาง ที่เหลือเป็นคลื่นแม่เหล็กไฟฟ้า', en: 'Sound is a mechanical (longitudinal) wave and needs a medium. The others are electromagnetic.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'โจทย์เสียงสะท้อน: เสียงเดินทางไปและกลับ ระยะถึงกำแพง = `vt/2` เช่นได้ยินเสียงสะท้อนหลัง 2 s ที่ 340 m/s กำแพงอยู่ห่าง 340 m',
        en: 'Echo questions: the sound goes there and back, so the distance to the wall is `vt/2`. An echo after 2 s at 340 m/s means the wall is 340 m away.',
      },
    },
    { kind: 'see', to: 'tang/physics/circuits', label: { th: 'ต่อด้วย: ไฟฟ้ากระแสตรง', en: 'Next up: DC circuits' } },
  ],
};

// ─── Circuits ────────────────────────────────────────────────────────────────

const circuits: Lesson = {
  id: 'circuits',
  title: { th: 'ไฟฟ้ากระแสตรง: V = IR และกำลังไฟฟ้า', en: 'DC circuits: V = IR and power' },
  summary: {
    th: 'กฎของโอห์ม ตัวต้านทานอนุกรมและขนาน กำลังไฟฟ้า P = VI และการอ่านค่าบนหลอดไฟ "15 W, 12 V"',
    en: "Ohm's law, resistors in series and parallel, power P = VI, and reading a bulb rating like \"15 W, 12 V\".",
  },
  minutes: 12,
  weight: { th: 'ข้อสอบ 2025: 2 ข้อ (Q27, Q37)', en: '2025 paper: 2 questions (Q27, Q37)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: '**กฎของโอห์ม (Ohm’s law):** `V = IR` แรงดัน (V, โวลต์) = กระแส (I, แอมแปร์) × ความต้านทาน (R, โอห์ม Ω)\n\n- **อนุกรม (Series):** กระแสเท่ากันทุกตัว ความต้านทานบวกกัน แรงดันแบ่งกันตามสัดส่วน R\n- **ขนาน (Parallel):** แรงดันเท่ากันทุกกิ่ง กระแสแยกกันแล้วรวมกัน `1/R = 1/R₁ + 1/R₂` ความต้านทานรวมน้อยกว่าตัวที่น้อยที่สุดเสมอ\n\n**กำลังไฟฟ้า (Power):** `P = VI = I²R = V²/R` หน่วยวัตต์ หลอดไฟที่เขียนว่า "15 W, 12 V" แปลว่า ถ้าต่อที่ 12 V จะกินไฟ 15 W จึงหา `R = V²/P` และ `I = P/V` ได้',
        en: "**Ohm's law:** `V = IR`: voltage (V, volts) = current (I, amps) × resistance (R, ohms Ω).\n\n- **Series:** the same current through each part; resistances add; the voltage splits in proportion to R.\n- **Parallel:** the same voltage across each branch; currents split and add up; `1/R = 1/R₁ + 1/R₂`. The total is always less than the smallest resistor.\n\n**Power:** `P = VI = I²R = V²/R`, in watts. A bulb marked \"15 W, 12 V\" uses 15 W when connected to 12 V, so `R = V²/P` and `I = P/V`.",
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Voltage / potential difference (V)', th: 'ความต่างศักย์ / แรงดันไฟฟ้า' },
        { en: 'Current (I, A)', th: 'กระแสไฟฟ้า' },
        { en: 'Resistance (R, Ω)', th: 'ความต้านทาน' },
        { en: 'Series / parallel', th: 'อนุกรม / ขนาน' },
        { en: 'Power (P, W)', th: 'กำลังไฟฟ้า' },
        { en: 'Rated (power / voltage)', th: 'ค่าที่ระบุบนอุปกรณ์' },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-circuit',
      params: { V: 12, R1: 6, R2: 3 },
      caption: {
        th: 'สลับอนุกรม/ขนานด้วยหลอดชุดเดิม: ต่อขนานหลอดสว่างกว่ามาก เพราะแต่ละหลอดได้แรงดันเต็ม 12 V',
        en: 'Switch between series and parallel with the same bulbs: in parallel they glow far brighter, because each gets the full 12 V.',
      },
    },
    { kind: 'formula', label: { th: 'กฎของโอห์มและกำลัง', en: "Ohm's law and power" }, expr: 'V = IR   ·   P = VI = I²R = V²/R' },
    { kind: 'formula', label: { th: 'ความต้านทานรวม', en: 'Combined resistance' }, expr: 'Series: R = R₁ + R₂ + …   ·   Parallel: 1/R = 1/R₁ + 1/R₂ + …' },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q37',
      q: { th: 'ในวงจร V = 24 V และ I = 6 A ความต้านทาน R เท่าใด', en: 'In a circuit, V = 24 V and I = 6 A. Find R.' },
      choices: ['4 Ω', '3 Ω', '6 Ω', '12 Ω', NONE],
      answer: 0,
      steps: [{ th: '`R = V/I = 24 / 6 = 4 Ω` ตอบ A', en: '`R = V/I = 24 / 6 = 4 Ω`. Answer A.' }],
      calc: { got: () => 24 / 6, want: 4 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q27',
      q: {
        th: 'แบตเตอรี่ 12 V ต่อกับวงจร 2 กิ่งขนานกัน กิ่งแรกมีหลอด 15 W, 12 V หนึ่งหลอด กิ่งที่สองมีหลอด 5 W, 6 V สองหลอดต่ออนุกรมกัน กระแสรวมจากแบตเตอรี่เท่าใด',
        en: 'A 12 V battery feeds two parallel branches. One has a 15 W, 12 V bulb; the other has two 5 W, 6 V bulbs in series. What total current does the battery supply?',
      },
      choices: ['2.08 A', '4 A', '0.08 A', '2 A', NONE],
      answer: 0,
      steps: [
        { th: 'กิ่งที่ 1 ได้ 12 V ตรงตามค่าระบุ: `I₁ = P/V = 15/12 = 1.25 A`', en: 'Branch 1 gets its rated 12 V: `I₁ = P/V = 15/12 = 1.25 A`.' },
        { th: 'กิ่งที่ 2: แต่ละหลอด `R = V²/P = 6²/5 = 7.2 Ω` อนุกรมกันได้ 14.4 Ω แต่ละหลอดได้ 6 V พอดี: `I₂ = 12/14.4 ≈ 0.83 A`', en: 'Branch 2: each bulb is `R = V²/P = 6²/5 = 7.2 Ω`; in series that is 14.4 Ω and each bulb gets exactly 6 V: `I₂ = 12/14.4 ≈ 0.83 A`.' },
        { th: 'กระแสรวม `I = I₁ + I₂ = 1.25 + 0.83 ≈ 2.08 A` ตอบ A', en: 'Total `I = I₁ + I₂ = 1.25 + 0.83 ≈ 2.08 A`. Answer A.' },
      ],
      calc: { got: () => 15 / 12 + 12 / ((2 * 6 * 6) / 5), want: 2.08, tol: 0.005 },
    },
    {
      kind: 'example',
      q: { th: 'ตัวต้านทาน 6 Ω และ 3 Ω ต่อขนานกัน ความต้านทานรวมเท่าใด', en: 'Resistors of 6 Ω and 3 Ω are connected in parallel. What is the total resistance?' },
      choices: ['2 Ω', '9 Ω', '4.5 Ω', '1.5 Ω'],
      answer: 0,
      steps: [
        { th: '`1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6` ได้ `R = 2 Ω`', en: '`1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6`, so `R = 2 Ω`.' },
        { th: 'สูตรลัดสองตัว: `R = R₁R₂/(R₁+R₂) = 18/9 = 2 Ω` ตอบ A (น้อยกว่า 3 Ω ตามที่ควรเป็น)', en: 'Two-resistor shortcut: `R = R₁R₂/(R₁+R₂) = 18/9 = 2 Ω`. Answer A (less than 3 Ω, as it must be).' },
      ],
      calc: { got: () => (6 * 3) / (6 + 3), want: 2 },
    },
    {
      kind: 'check',
      q: { th: 'หลอดไฟ 60 W ต่อกับไฟ 240 V มีกระแสไหลผ่านเท่าใด', en: 'A 60 W bulb runs on 240 V. What current flows through it?' },
      choices: ['0.25 A', '4 A', '14,400 A', '2.5 A'],
      answer: 0,
      why: { th: '`I = P/V = 60/240 = 0.25 A` (ความต้านทานของหลอด `V²/P = 960 Ω`)', en: '`I = P/V = 60/240 = 0.25 A`. (Its resistance is `V²/P = 960 Ω`.)' },
      calc: { got: () => 60 / 240, want: 0.25 },
    },
    {
      kind: 'check',
      q: { th: 'ตัวต้านทาน 4 Ω สองตัวต่ออนุกรมกับแบตเตอรี่ 12 V กระแสในวงจรเท่าใด', en: 'Two 4 Ω resistors in series are connected to a 12 V battery. What current flows?' },
      choices: ['1.5 A', '3 A', '6 A', '0.67 A'],
      answer: 0,
      why: { th: 'อนุกรม `R = 4 + 4 = 8 Ω` แล้ว `I = 12/8 = 1.5 A` (6 A คือคำตอบถ้าต่อขนาน)', en: 'Series `R = 4 + 4 = 8 Ω`, so `I = 12/8 = 1.5 A`. (6 A would be the parallel answer.)' },
      calc: { got: () => 12 / 8, want: 1.5 },
    },
    {
      kind: 'tip',
      body: {
        th: 'ตัวต้านทานเท่ากัน n ตัวต่อขนาน `R รวม = R/n` และไฟในบ้านกับเครื่องบินต่อแบบขนาน อุปกรณ์แต่ละตัวจึงได้แรงดันเต็มและเปิดปิดแยกกันได้',
        en: 'n equal resistors in parallel give `R/n`. Household and aircraft electrics are wired in parallel so every device gets full voltage and switches on its own.',
      },
    },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'ต่อด้วย: ฟิสิกส์การบิน', en: 'Next up: the physics of flight' } },
  ],
};

// ─── Flight physics ──────────────────────────────────────────────────────────

const flightPhysics: Lesson = {
  id: 'flight-physics',
  title: { th: 'ฟิสิกส์การบิน: แรงยก แรงต้าน G และเครื่องกลอย่างง่าย', en: 'Flight physics: lift, drag, G, and simple machines' },
  summary: {
    th: 'แบร์นูลลีกับแรงยก แรงต้านเหนี่ยวนำและวิงเล็ต แรง G ในการเลี้ยว หางเสือกับ adverse yaw กฎของแก๊ส รอก และเฟือง',
    en: 'Bernoulli and lift, induced drag and winglets, G in a turn, the rudder and adverse yaw, gas laws, pulleys and gears.',
  },
  minutes: 20,
  weight: { th: 'ข้อสอบ 2025: ราว 7 ข้อ (อยู่ในส่วน GK ด้วย)', en: '2025 paper: about 7 questions (some in the GK part)' },
  blocks: [
    {
      kind: 'text',
      body: {
        th: 'เครื่องบินมี **4 แรง**: แรงยก (Lift) ขึ้น น้ำหนัก (Weight) ลง แรงขับ (Thrust) ไปข้างหน้า และแรงต้าน (Drag) ไปข้างหลัง บินระดับด้วยความเร็วคงที่เมื่อ `L = W` และ `T = D`\n\n**หลักของแบร์นูลลี (Bernoulli’s principle):** ของไหลที่ไหลเร็วขึ้นมีความดันลดลง อากาศเหนือปีกไหลเร็วกว่าใต้ปีก ความดันด้านบนจึงต่ำกว่า เกิดแรงยก ปีกยังผลักอากาศลง (Downwash) ซึ่งตามกฎข้อ 3 ของนิวตันอากาศก็ดันปีกขึ้นด้วย\n\nแรงยกแปรตาม **กำลังสองของความเร็ว** และเพิ่มตาม **มุมปะทะ (Angle of attack)** จนถึงมุมวิกฤต (ราว 15–18°) จากนั้นอากาศแยกตัวจากปีก เกิด **สตอลล์ (Stall)**',
        en: "An aircraft has **four forces**: lift up, weight down, thrust forward and drag back. Level flight at constant speed means `L = W` and `T = D`.\n\n**Bernoulli's principle:** faster-moving fluid has lower pressure. Air over the wing moves faster than air below, so the pressure on top is lower and lift results. The wing also pushes air down (downwash), and by Newton's third law the air pushes the wing up.\n\nLift grows with **the square of airspeed** and with **angle of attack** up to the critical angle (about 15–18°). Beyond that the airflow separates and the wing **stalls**.",
      },
    },
    {
      kind: 'terms',
      items: [
        { en: 'Lift / Weight / Thrust / Drag', th: 'แรงยก / น้ำหนัก / แรงขับ / แรงต้าน' },
        { en: 'Airfoil', th: 'แพนอากาศ (รูปหน้าตัดปีก)' },
        { en: 'Angle of attack (AoA)', th: 'มุมปะทะ', note: { th: 'มุมระหว่างแนวคอร์ดกับทิศลมที่ปะทะ ไม่ใช่มุมเงยของเครื่อง', en: 'between the chord line and the oncoming air, not the pitch angle' } },
        { en: 'Stall', th: 'สตอลล์ (ปีกสูญเสียแรงยก)' },
        { en: 'Air density (ρ)', th: 'ความหนาแน่นอากาศ' },
        { en: 'Induced / parasite drag', th: 'แรงต้านเหนี่ยวนำ / แรงต้านรูปทรงและผิว' },
        { en: 'Load factor (n, G)', th: 'ตัวประกอบน้ำหนัก (แรง G)' },
        { en: 'Adverse yaw', th: 'การหันหัวสวนทางเลี้ยว', note: { th: 'เกิดจากปีกข้างที่ยกขึ้นมีแรงต้านมากกว่า', en: 'caused by extra drag on the rising wing' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-airfoil',
      params: { aoa: 5, speed: 150 },
      caption: {
        th: 'จุดเหนือปีกวิ่งเร็วกว่าใต้ปีก ลองเปลี่ยนความเร็วจาก 100 เป็น 200 kt (2 เท่า): แรงยกเพิ่ม 4 เท่า และลองดันมุมปะทะเกิน 15° ดูว่าเกิดอะไร',
        en: 'The dots above the wing run faster than those below. Double the speed (try 100 → 200): lift goes up 4 times. Then push the angle of attack past 15° and see what happens.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการแรงยก', en: 'The lift equation' },
      expr: 'L = ½ ρ V² S C_L',
      vars: [
        { sym: 'ρ', meaning: { th: 'ความหนาแน่นอากาศ (ลดลงเมื่อสูงขึ้นหรืออากาศร้อน)', en: 'air density (lower when high or hot)' } },
        { sym: 'V', meaning: { th: 'ความเร็วอากาศ (TAS)', en: 'true airspeed' } },
        { sym: 'S', meaning: { th: 'พื้นที่ปีก', en: 'wing area' } },
        { sym: 'C_L', meaning: { th: 'สัมประสิทธิ์แรงยก ขึ้นกับมุมปะทะ', en: 'lift coefficient, set by angle of attack' } },
      ],
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q85',
      q: { th: 'ตามหลักของแบร์นูลลี ปีกเครื่องบินเกิดแรงยกได้อย่างไร', en: "According to Bernoulli's principle, how does a wing produce lift?" },
      choices: [
        { th: 'อากาศเหนือปีกเร็วกว่าใต้ปีก ความดันเหนือปีกจึงต่ำกว่า เกิดแรงยก', en: 'Air above the wing moves faster than below, so the pressure above is lower and lift is produced.' },
        { th: 'อากาศใต้ปีกเร็วกว่า ความดันใต้ปีกจึงต่ำกว่า', en: 'Air below the wing moves faster, so the pressure below is lower.' },
        { th: 'อากาศเหนือและใต้ปีกเร็วเท่ากัน แรงยกมาจากน้ำหนักปีก', en: 'Air above and below move at the same speed; lift comes from the wing weight.' },
        { th: 'ความดันเหนือปีกสูงกว่าใต้ปีก', en: 'The pressure above the wing is higher than below.' },
      ],
      answer: 0,
      steps: [{ th: 'เร็วขึ้น → ความดันลดลง ด้านบนความดันต่ำ ด้านล่างความดันสูงกว่า ผลต่างความดันดันปีกขึ้น ตอบ A', en: 'Faster flow means lower pressure. Low pressure on top and higher pressure below push the wing up. Answer A.' }],
    },
    { kind: 'heading', text: { th: 'แรงต้าน (Drag) และวิงเล็ต', en: 'Drag and winglets' } },
    {
      kind: 'text',
      body: {
        th: '- **แรงต้านรูปทรงและผิว (Parasite drag):** มาจากรูปร่าง ผิว และรอยต่อของเครื่อง **เพิ่มตามความเร็ว**\n- **แรงต้านเหนี่ยวนำ (Induced drag):** เป็นผลพลอยได้จากการสร้างแรงยก อากาศความดันสูงใต้ปีกม้วนขึ้นรอบปลายปีกเป็น **วอร์เท็กซ์ (Wingtip vortex)** ทำให้เกิดกระแสลมลงและเอียงแรงยกไปข้างหลัง **มากที่สุดตอนบินช้า มุมปะทะสูง** เช่น ขึ้นและลงจอด\n\n**วิงเล็ต (Winglet)** ลดขนาดวอร์เท็กซ์ปลายปีก จึงลดแรงต้านเหนี่ยวนำ และประหยัดน้ำมันในเที่ยวบินระยะไกล',
        en: '- **Parasite drag:** from the shape, skin and joints of the aircraft. **It rises with speed.**\n- **Induced drag:** the price of making lift. High-pressure air under the wing curls around the tip into a **wingtip vortex**, which makes downwash and tilts the lift backwards. **It is greatest when slow at a high angle of attack**, such as take-off and landing.\n\n**Winglets** shrink the tip vortex, so they cut induced drag and save fuel on long flights.',
      },
    },
    {
      kind: 'figure',
      id: 'phy-wingtip',
      caption: {
        th: 'กดสลับมีวิงเล็ต: วอร์เท็กซ์เล็กลงและกระแสลมลงอ่อนลง',
        en: 'Toggle the winglets: the vortex shrinks and the downwash weakens.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q63',
      q: { th: 'แรงต้านเหนี่ยวนำ (Induced drag) คืออะไร', en: 'What is induced drag?' },
      choices: [
        { th: 'การทำผิวเครื่องให้ลู่ลม', en: 'Streamlining of the surface' },
        { th: 'แรงต้านจากรูปร่างและความเรียบของผิวเครื่องบิน', en: "Drag caused by the shape and smoothness of the aircraft's design" },
        { th: 'กระแสอากาศปั่นป่วนด้านหลังเครื่อง', en: 'Disturbed airflow behind the aircraft' },
        { th: 'แรงต้านที่เกิดจากการสร้างแรงยก', en: 'A kind of drag caused by producing lift' },
        NONE,
      ],
      answer: 3,
      steps: [{ th: 'B คือ parasite drag ส่วน induced drag เกิดคู่กับแรงยก (วอร์เท็กซ์และกระแสลมลง) ตอบ D', en: 'B describes parasite drag. Induced drag comes with lift (vortices and downwash). Answer D.' }],
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q64',
      q: { th: 'วิงเล็ตที่ปลายปีกมีหน้าที่หลักคืออะไร', en: 'What is the main purpose of winglets?' },
      choices: [
        { th: 'เพิ่มแรงยกเฉพาะตอนขึ้นบิน', en: 'To add lift only during take-off' },
        { th: 'ลดวอร์เท็กซ์ปลายปีก จึงลดแรงต้านเหนี่ยวนำ', en: 'To weaken wingtip vortices and so reduce induced drag' },
        { th: 'เพิ่มแรงต้านเพื่อช่วยชะลอความเร็ว', en: 'To add drag and help slow down' },
        { th: 'ทำหน้าที่แทนหางเสือ', en: 'To replace the rudder' },
      ],
      answer: 1,
      steps: [
        { th: 'วิงเล็ตลดวอร์เท็กซ์ → induced drag ลดลง → ประหยัดน้ำมันในเที่ยวบินไกล ตอบ B', en: 'Winglets weaken the vortices → less induced drag → better fuel efficiency on long flights. Answer B.' },
        { th: 'ในข้อสอบจริงช้อยส์ "ลดแรงต้าน" "ประหยัดน้ำมัน" "ลดวอร์เท็กซ์" ถูกทุกข้อในเชิงผลลัพธ์ ให้เลือกข้อที่เป็นกลไกโดยตรง คือลดวอร์เท็กซ์ปลายปีก', en: 'In the recalled paper "decrease drag", "fuel efficiency" and "reduce wingtip vortices" were all offered and all true as effects. Choose the direct mechanism: reducing wingtip vortices.' },
      ],
    },
    { kind: 'heading', text: { th: 'เลี้ยวและแรง G', en: 'Turns and G' } },
    {
      kind: 'text',
      body: {
        th: 'ตอนเลี้ยว เครื่องเอียงปีก (Bank) แรงยกเอียงตาม ส่วนแนวดิ่งต้องยังเท่ากับน้ำหนัก เครื่องจึงต้องสร้างแรงยกมากขึ้น `L = W / cosφ` อัตราส่วนนี้คือ **ตัวประกอบน้ำหนัก (Load factor)** หรือแรง G: เอียง 60° ได้ 2G และความเร็วสตอลล์เพิ่มขึ้น √n เท่า\n\nเวลาเอียงปีกด้วย aileron ปีกข้างที่ยกขึ้นมีแรงต้านมากกว่า หัวเครื่องจึงหันสวนทางเลี้ยว เรียกว่า **Adverse yaw** นักบินใช้ **หางเสือ (Rudder)** แก้ เพื่อให้เป็นการเลี้ยวที่สัมพันธ์กัน (Coordinated turn)',
        en: 'In a turn the aircraft banks and the lift tilts with it. The vertical part must still equal the weight, so the wing must make more lift: `L = W / cosφ`. That ratio is the **load factor**, or G: 60° of bank gives 2G, and the stall speed rises by √n.\n\nWhen the ailerons roll the aircraft, the rising wing makes more drag and the nose yaws away from the turn: **adverse yaw**. The pilot uses the **rudder** to correct it and fly a **coordinated turn**.',
      },
    },
    {
      kind: 'figure',
      id: 'phy-turn-g',
      params: { bank: 60 },
      caption: {
        th: 'เส้นประคือส่วนประกอบของแรงยก: แนวดิ่งเท่ากับน้ำหนักเสมอ ส่วนแนวราบคือแรงที่ทำให้เลี้ยว',
        en: 'The dashed lines are the parts of the lift: the vertical part always equals the weight, the horizontal part turns the aircraft.',
      },
    },
    {
      kind: 'example',
      q: { th: 'เครื่องบินเลี้ยวระดับที่มุมเอียง 60° ตัวประกอบน้ำหนัก (Load factor) เท่าใด', en: 'An aircraft makes a level turn at 60° of bank. What is the load factor?' },
      choices: ['1 G', '1.41 G', '2 G', '3 G'],
      answer: 2,
      steps: [{ th: '`n = 1/cos60° = 1/0.5 = 2 G` ตอบ C', en: '`n = 1/cos60° = 1/0.5 = 2 G`. Answer C.' }],
      calc: { got: () => 1 / Math.cos(rad(60)), want: 2, tol: 1e-9 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q51',
      q: { th: 'ในการเลี้ยวที่สัมพันธ์กัน (Coordinated turn) หางเสือ (Rudder) มีหน้าที่อะไร', en: 'During a coordinated turn, what is the role of the rudder?' },
      choices: [
        { th: 'กันหัวเครื่องไม่ให้ตก', en: 'It keeps the nose from dropping' },
        { th: 'แก้อาการ adverse yaw', en: 'To counter adverse yaw' },
        { th: 'เพิ่มแรงยกขณะเลี้ยว', en: 'It increases lift during the turn' },
        { th: 'รักษาปีกให้ระดับโดยอัตโนมัติ', en: 'It keeps the wings level automatically' },
        NONE,
      ],
      answer: 1,
      steps: [{ th: 'ยกหัวคือหน้าที่ของ elevator ส่วนรักษาปีกระดับคือ aileron หางเสือควบคุมการหันซ้ายขวา (Yaw) จึงใช้แก้ adverse yaw ตอบ B', en: 'Holding the nose up is the elevator; levelling the wings is the ailerons. The rudder controls yaw, so it counters adverse yaw. Answer B.' }],
    },
    { kind: 'heading', text: { th: 'กฎของแก๊สกับความสูง', en: 'Gas laws and altitude' } },
    {
      kind: 'text',
      body: {
        th: '- **บอยล์ (Boyle):** อุณหภูมิคงที่ `PV` คงที่ ความดันเพิ่ม ปริมาตรลด\n- **ชาร์ลส์ (Charles):** ความดันคงที่ `V/T` คงที่ ร้อนขึ้น ปริมาตรเพิ่ม\n- รวมกัน: `P₁V₁/T₁ = P₂V₂/T₂` **อุณหภูมิต้องเป็นเคลวิน** (K = °C + 273)\n\nยิ่งสูง ความดันและความหนาแน่นอากาศยิ่งต่ำ ปีกสร้างแรงยกและเครื่องยนต์สร้างแรงขับได้น้อยลง วันที่ร้อนหรือสนามบินที่สูงจึงต้องใช้ทางวิ่งยาวขึ้น บรรยากาศมาตรฐาน (ISA) ที่ระดับน้ำทะเล: 15°C, 1013.25 hPa อุณหภูมิลดราว 2°C ต่อ 1000 ft',
        en: '- **Boyle:** at constant temperature, `PV` is constant; more pressure, less volume.\n- **Charles:** at constant pressure, `V/T` is constant; warmer means bigger.\n- Combined: `P₁V₁/T₁ = P₂V₂/T₂`, with **temperature in kelvin** (K = °C + 273).\n\nHigher up, pressure and density fall, so the wing makes less lift and the engine less thrust. Hot days and high airports need longer runways. The ISA at sea level is 15°C and 1013.25 hPa, cooling about 2°C per 1000 ft.',
      },
    },
    { kind: 'formula', label: { th: 'กฎรวมของแก๊ส', en: 'Combined gas law' }, expr: 'P₁V₁ / T₁ = P₂V₂ / T₂   {(K = °C + 273)}' },
    {
      kind: 'example',
      q: {
        th: 'ลูกโป่งมีปริมาตร 2 L ที่ 27°C ถ้าความดันคงที่ แล้วทำให้ร้อนเป็น 127°C ปริมาตรใหม่เท่าใด',
        en: 'A balloon holds 2 L at 27°C. At constant pressure it is heated to 127°C. What is its new volume?',
      },
      choices: ['2.67 L', '9.4 L', '1.5 L', '4 L'],
      answer: 0,
      steps: [
        { th: 'แปลงเป็นเคลวิน: 27°C = 300 K, 127°C = 400 K', en: 'Kelvin first: 27°C = 300 K, 127°C = 400 K.' },
        { th: '`V₂ = V₁ × T₂/T₁ = 2 × 400/300 ≈ 2.67 L` ตอบ A (9.4 L คือการใช้ °C ซึ่งผิด)', en: '`V₂ = V₁ × T₂/T₁ = 2 × 400/300 ≈ 2.67 L`. Answer A. (9.4 L comes from using °C, which is wrong.)' },
      ],
      calc: { got: () => (2 * 400) / 300, want: 2.67, tol: 0.005 },
    },
    { kind: 'heading', text: { th: 'รอกและเฟือง', en: 'Pulleys and gears' } },
    {
      kind: 'text',
      body: {
        th: 'เครื่องกลอย่างง่ายแลกแรงกับระยะ: ใช้แรงน้อยลงแต่ต้องดึงไกลขึ้น งานเท่าเดิม\n\n- **รอก:** การได้เปรียบเชิงกล = **จำนวนเส้นเชือกที่รับรอกเคลื่อนที่** แรงที่ใช้ = น้ำหนัก ÷ จำนวนเส้น\n- **เฟือง:** เฟืองที่ขบกันหมุน **สวนทาง** ความเร็วรอบแปรผกผันกับจำนวนฟัน `rpm₁ × T₁ = rpm₂ × T₂` เฟืองตรงกลาง (Idler) เปลี่ยนแค่ทิศ ไม่เปลี่ยนอัตราทด\n- เฟืองเรียงแถว: จำนวนเฟือง **คู่** ตัวสุดท้ายหมุนสวนตัวแรก จำนวน **คี่** หมุนทางเดียวกัน',
        en: 'Simple machines trade force for distance: less force, more rope pulled, the same work.\n\n- **Pulleys:** mechanical advantage = **the number of rope segments holding the moving block**. Effort = load ÷ segments.\n- **Gears:** meshing gears turn **opposite ways**. Speed is inversely proportional to teeth: `rpm₁ × T₁ = rpm₂ × T₂`. Middle (idler) gears change only the direction, not the ratio.\n- Gears in a row: with an **even** number the last turns opposite to the first; with an **odd** number, the same way.',
      },
    },
    {
      kind: 'figure',
      id: 'phy-pulley',
      params: { segments: 4, mass: 500 },
      caption: {
        th: 'นับเฉพาะเส้นที่ยึดรอกล่างที่เคลื่อนที่ได้ 4 เส้นแบ่งกันรับ 500 kg ใช้แรงเท่ากับยกของหนัก 125 kg แต่ต้องดึงเชือกยาว 4 เท่า',
        en: 'Count only the segments holding the moving lower block. Four of them share 500 kg, so the effort equals lifting 125 kg, but you pull 4 times as much rope.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q86 (style)',
      q: {
        th: 'ระบบรอกมีเชือก 4 เส้นรับรอกเคลื่อนที่ที่แขวนของหนัก 500 kg ต้องออกแรงเท่ากับยกมวลกี่ kg (ไม่คิดแรงเสียดทานและมวลรอก)',
        en: 'In a pulley system, 4 rope segments support the moving block carrying a 500 kg load. The effort equals lifting how many kg? (Ignore friction and pulley mass.)',
      },
      choices: ['100 kg', '125 kg', '150 kg', '200 kg'],
      answer: 1,
      steps: [{ th: 'แรงที่ใช้ = น้ำหนัก ÷ จำนวนเส้น = `500 ÷ 4 = 125 kg` ตอบ B', en: 'Effort = load ÷ segments = `500 ÷ 4 = 125 kg`. Answer B.' }],
      calc: { got: () => 500 / 4, want: 125 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q87',
      q: {
        th: 'มวลสองก้อนเท่ากันแขวนด้วยเชือกเส้นเดียวกันผ่านรอก ก้อนซ้ายแขวนกับรอกเคลื่อนที่ (รับด้วยเชือก 2 เส้น) ก้อนขวาแขวนด้วยเชือกเส้นเดียว ข้างใดเคลื่อนลง',
        en: 'Two equal masses hang from the same rope through pulleys. The left one hangs from a movable pulley (held by 2 segments); the right one hangs from a single segment. Which side moves down?',
      },
      choices: [
        { th: 'ไม่เคลื่อนที่', en: 'Neither moves' },
        { th: 'ข้างซ้ายเคลื่อนลง', en: 'The left side moves down' },
        { th: 'ข้างขวาเคลื่อนลง', en: 'The right side moves down' },
        { th: 'ต้องเพิ่มน้ำหนักข้างหนึ่งก่อน', en: 'Weight must be added to one side first' },
      ],
      answer: 2,
      steps: [
        { th: 'เชือกเส้นเดียวกันตึงเท่ากันตลอดเส้น = T ข้างซ้ายได้แรงขึ้น 2T ข้างขวาได้ T', en: 'One rope has the same tension T everywhere. The left mass is held up by 2T, the right by T.' },
        { th: 'ถ้า T พอดีพยุงข้างขวา (T = mg) ข้างซ้ายจะได้ 2mg มากกว่าน้ำหนักตัวเอง จึงถูกดึงขึ้น ข้างขวาจึงเคลื่อนลง ตอบ C', en: 'If T just holds the right mass (T = mg), the left gets 2mg, more than its weight, so it rises and the right side moves down. Answer C.' },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-gears',
      params: { count: 4, first: 12, last: 24, rpm: 10 },
      caption: {
        th: 'ลองเปลี่ยนจำนวนเฟือง 2 → 3 → 4: ทิศของเฟืองสุดท้ายสลับทุกครั้ง แต่ความเร็วรอบขึ้นกับฟันของเฟืองแรกและสุดท้ายเท่านั้น',
        en: 'Change the count 2 → 3 → 4: the last gear flips direction each time, but its speed depends only on the first and last tooth counts.',
      },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q76 (style)',
      q: {
        th: 'เฟือง 4 ตัวเรียงขบกันเป็นแถว เฟืองแรกมี 12 ฟัน หมุนตามเข็มนาฬิกาด้วย 10 rpm เฟืองที่ 4 มี 24 ฟัน เฟืองที่ 4 หมุนอย่างไร',
        en: 'Four gears mesh in a row. Gear 1 has 12 teeth and turns clockwise at 10 rpm. Gear 4 has 24 teeth. How does gear 4 turn?',
      },
      choices: [
        { th: 'ช้ากว่า 10 rpm ตามเข็ม', en: 'Slower than 10 rpm, clockwise' },
        { th: 'เร็วกว่า 10 rpm ตามเข็ม', en: 'Faster than 10 rpm, clockwise' },
        { th: 'ช้ากว่า 10 rpm ทวนเข็ม (5 rpm)', en: 'Slower than 10 rpm, counterclockwise (5 rpm)' },
        { th: 'เร็วกว่า 10 rpm ทวนเข็ม', en: 'Faster than 10 rpm, counterclockwise' },
      ],
      answer: 2,
      steps: [
        { th: 'ทิศ: 1 ตามเข็ม → 2 ทวน → 3 ตาม → 4 ทวน (จำนวนคู่ ตัวสุดท้ายสวนตัวแรก)', en: 'Direction: 1 clockwise → 2 counter → 3 clockwise → 4 counter (an even count reverses).' },
        { th: 'ความเร็ว: `10 × 12/24 = 5 rpm` เฟืองใหญ่กว่าหมุนช้ากว่า ตอบ C', en: 'Speed: `10 × 12/24 = 5 rpm`; the bigger gear turns slower. Answer C.' },
      ],
      calc: { got: () => (10 * 12) / 24, want: 5 },
      // The recalled question's wording was unclear; this version fixes the tooth counts so it has one answer.
    },
    {
      kind: 'check',
      q: { th: 'ถ้าความเร็วอากาศเพิ่มเป็น 2 เท่า (มุมปะทะและความหนาแน่นเท่าเดิม) แรงยกเป็นกี่เท่า', en: 'If airspeed doubles (same angle of attack and density), how much does lift change?' },
      choices: [{ th: '2 เท่า', en: '2 times' }, { th: '4 เท่า', en: '4 times' }, { th: '√2 เท่า', en: '√2 times' }, { th: '8 เท่า', en: '8 times' }],
      answer: 1,
      why: { th: '`L = ½ρV²SC_L` แปรตาม V² จึงเป็น 2² = 4 เท่า', en: '`L = ½ρV²SC_L` goes as V², so 2² = 4 times.' },
    },
    {
      kind: 'check',
      q: {
        th: 'สนามบินบนที่สูงในวันที่อากาศร้อน ข้อใดถูกต้อง',
        en: 'At a high-elevation airport on a hot day, which is true?',
      },
      choices: [
        { th: 'อากาศหนาแน่นน้อยลง ต้องใช้ระยะวิ่งขึ้นยาวขึ้น', en: 'The air is less dense, so the take-off run is longer' },
        { th: 'อากาศหนาแน่นมากขึ้น วิ่งขึ้นสั้นลง', en: 'The air is denser, so the take-off run is shorter' },
        { th: 'ความหนาแน่นไม่เปลี่ยน', en: 'Density does not change' },
        { th: 'เครื่องยนต์ได้แรงขับมากขึ้น', en: 'The engines make more thrust' },
      ],
      answer: 0,
      why: {
        th: 'ร้อนและสูง → ความหนาแน่นต่ำ (Density altitude สูง) → แรงยกและแรงขับลดลง ต้องวิ่งเร็วและไกลขึ้นก่อนลอยได้',
        en: 'Hot and high → low density (high density altitude) → less lift and thrust, so the aircraft needs a longer, faster run.',
      },
    },
    {
      kind: 'tip',
      body: {
        th: 'โจทย์ฟิสิกส์การบินมักอยู่ในส่วน General Knowledge ของข้อสอบ ไม่ใช่ส่วน Physics ศัพท์ภาษาอังกฤษจึงสำคัญมาก: lift, drag, angle of attack, stall, adverse yaw, winglet, load factor',
        en: 'Flight-physics questions often sit in the General Knowledge part of the paper, not the Physics part, so the English terms matter: lift, drag, angle of attack, stall, adverse yaw, winglet, load factor.',
      },
      pose: 'hello',
    },
  ],
};

export const legacyPhysics: Subject = {
  id: 'physics',
  title: { th: 'ฟิสิกส์ (Physics)', en: 'Physics' },
  blurb: {
    th: 'ประมาณ 25 ข้อ เน้นกลศาสตร์ ม.ปลาย: การเคลื่อนที่ นิวตัน พื้นเอียง พลังงาน โมเมนตัม สปริง คลื่น ไฟฟ้า และฟิสิกส์การบิน',
    en: 'About 25 questions, mostly high-school mechanics: motion, Newton, inclines, energy, momentum, springs, waves, circuits and flight physics.',
  },
  color: '#1667d9',
  lessons: [
    kinematics,
    {
      id: 'incline',
      title: { th: 'กฎของนิวตันและพื้นเอียง', en: "Newton's laws and inclined planes" },
      summary: {
        th: 'แตกแรงโน้มถ่วงเป็น mg sinθ กับ mg cosθ แล้วรวมแรงตามแนวพื้นเอียง ให้ได้แรงลัพธ์และความเร่ง',
        en: 'Split gravity into mg sinθ and mg cosθ, add the forces along the slope, and get the net force and acceleration.',
      },
      minutes: 12,
      weight: { th: 'ข้อสอบ 2025: 3–4 ข้อ', en: '2025 paper: 3–4 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'กฎของนิวตันมี 3 ข้อ และข้อสอบชอบถามตรง ๆ ว่าข้อไหนพูดว่าอะไร\n\n- **ข้อ 1 ความเฉื่อย (Inertia):** วัตถุจะคงสภาพหยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่ จนกว่าจะมีแรงภายนอกมากระทำ\n- **ข้อ 2:** `ΣF = ma` แรงลัพธ์ทำให้เกิดความเร่ง ไปทางเดียวกับแรงลัพธ์\n- **ข้อ 3 แรงกิริยา = แรงปฏิกิริยา (Action = Reaction):** ขนาดเท่ากัน ทิศตรงข้าม และกระทำต่อวัตถุคนละก้อน',
            en: "Newton's three laws, and the exam likes to ask which one says what.\n\n- **First law (inertia):** an object stays at rest or keeps moving at constant velocity unless an external force acts on it.\n- **Second law:** `ΣF = ma`. The net force causes an acceleration in its own direction.\n- **Third law (action = reaction):** equal size, opposite direction, acting on two different objects.",
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Inclined plane / slope', th: 'พื้นเอียง' },
            { en: 'Net force (ΣF)', th: 'แรงลัพธ์' },
            { en: 'Normal force (N)', th: 'แรงปฏิกิริยาตั้งฉาก', note: { th: 'แรงที่พื้นดันวัตถุ ตั้งฉากกับผิวพื้น', en: 'The push of the surface, perpendicular to it' } },
            { en: 'Friction (f)', th: 'แรงเสียดทาน', note: { th: 'ต้านทิศที่วัตถุเคลื่อนหรือพยายามจะเคลื่อนเสมอ', en: 'Always opposes the motion, or the motion that would happen' } },
            { en: 'Coefficient of friction (μ)', th: 'สัมประสิทธิ์ความเสียดทาน', note: { th: 'f = μN', en: 'f = μN' } },
            { en: 'Resolve a force into components', th: 'แตกแรงเป็นองค์ประกอบ' },
          ],
        },
        {
          kind: 'heading',
          text: { th: 'แตกแรงบนพื้นเอียง', en: 'Resolving forces on a slope' },
        },
        {
          kind: 'text',
          body: {
            th: 'น้ำหนัก `mg` ชี้ลงตรง ๆ แต่วัตถุเคลื่อนได้แค่ตามแนวพื้นเอียง เราจึงหมุนแกนให้ขนานกับพื้นเอียง แล้วแตก `mg` ออกเป็น 2 ส่วน\n\n- ตามแนวพื้นเอียง (ดึงลง): `mg sinθ`\n- ตั้งฉากกับพื้น (กดลงพื้น): `mg cosθ` ซึ่งพื้นดันกลับด้วย `N = mg cosθ`\n\nลองเลื่อนมุมในรูปข้างล่าง: มุมยิ่งชัน `mg sinθ` ยิ่งยาว และ `N` ยิ่งสั้น',
            en: 'Weight `mg` points straight down, but the block can only move along the slope. So turn the axes to lie along the slope and split `mg` into two parts:\n\n- along the slope (pulling down): `mg sinθ`\n- into the surface: `mg cosθ`, which the surface pushes back with `N = mg cosθ`\n\nDrag the angle in the figure below: the steeper the slope, the longer `mg sinθ` and the shorter `N`.',
          },
        },
        {
          kind: 'figure',
          id: 'incline',
          params: { angle: 30, mass: 15, pull: 50, friction: 10 },
          caption: {
            th: 'ค่าเริ่มต้นตรงกับโจทย์ปี 2025: มวล 15 kg มุม 30° แรงดึง 50 N แรงเสียดทาน 10 N ลองเพิ่ม P จนวัตถุเปลี่ยนจากไถลลงเป็นไถลขึ้น',
            en: 'Starts at the 2025 question: 15 kg, 30°, 50 N pull, 10 N friction. Raise P until the block switches from sliding down to sliding up.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สูตรหลักบนพื้นเอียง', en: 'The incline formulas' },
          expr: 'ΣF = P − mg sinθ − f = ma',
          vars: [
            { sym: 'P', meaning: { th: 'แรงดึงขึ้นตามพื้นเอียง', en: 'pull up the slope' } },
            { sym: 'mg sinθ', meaning: { th: 'แรงโน้มถ่วงตามแนวพื้นเอียง', en: 'gravity along the slope' } },
            { sym: 'f', meaning: { th: 'แรงเสียดทาน (ทิศตรงข้ามการเคลื่อนที่)', en: 'friction, against the motion' } },
            { sym: 'N', meaning: { th: '= mg cosθ (ถ้าไม่มีแรงอื่นตั้งฉาก)', en: '= mg cosθ (with no other perpendicular force)' } },
          ],
        },
        {
          kind: 'tip',
          body: {
            th: '**จำค่ามุมพิเศษไว้เลย:** sin30° = 1/2, cos30° = √3/2 ≈ 0.87, sin45° = cos45° = √2/2 ≈ 0.71, sin60° = √3/2, cos60° = 1/2 และสามเหลี่ยม 3-4-5: sin37° ≈ 0.6, cos37° ≈ 0.8 (ใช้บ่อยในโจทย์เชือก 37°/53°)\n\nก่อนเลือกทิศแรงเสียดทาน ให้ดูก่อนว่า **ถ้าไม่มีแรงเสียดทาน** วัตถุจะไปทางไหน แล้วให้ f ชี้สวนทางนั้น',
            en: '**Memorise the special angles:** sin30° = 1/2, cos30° = √3/2 ≈ 0.87, sin45° = cos45° ≈ 0.71, sin60° = √3/2, cos60° = 1/2, and the 3-4-5 triangle: sin37° ≈ 0.6, cos37° ≈ 0.8 (common in 37°/53° rope questions).\n\nBefore picking the friction direction, ask which way the block would go **without** friction, then point f the other way.',
          },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q29',
          q: {
            th: 'วัตถุมวล 15 kg วางบนพื้นเอียง 30° มีแรงเสียดทาน 10 N ต้านการเคลื่อนที่ และมีแรง 50 N ดึงขึ้นตามพื้นเอียง แรงลัพธ์มีขนาดเท่าใด (g = 10 m/s²)',
            en: 'A 15 kg object is on a 30° slope. Friction of 10 N opposes the motion, and a 50 N force pulls up the slope. What is the net force? (g = 10 m/s²)',
          },
          choices: ['32 N', '12 N', '15 N', '25 N', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 2,
          steps: [
            { th: 'แรงตามพื้นเอียงจากน้ำหนัก: `mg sinθ = 15 × 10 × 0.5 = 75 N` (ชี้ลง)', en: 'Gravity along the slope: `mg sinθ = 15 × 10 × 0.5 = 75 N` (down).' },
            { th: 'เทียบกับแรงดึง 50 N ขึ้น: 75 > 50 ถ้าไม่มีแรงเสียดทาน วัตถุจะไถล **ลง** ดังนั้น f = 10 N ชี้ **ขึ้น**', en: 'Compare with the 50 N pull up: 75 > 50, so without friction the block slides **down**. Friction (10 N) therefore points **up**.' },
            { th: 'แรงลัพธ์ (ลง): `75 − 50 − 10 = 15 N` ตอบ C', en: 'Net force (down): `75 − 50 − 10 = 15 N`. Answer C.' },
          ],
          calc: { got: () => 15 * g * Math.sin(Math.PI / 6) - 50 - 10, want: 15 },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q50',
          q: {
            th: 'ปล่อยวัตถุจากหยุดนิ่งบนพื้นเอียงลื่น (ไม่มีแรงเสียดทาน) ทำมุม π/6 rad นาน 3 วินาที อัตราเร็วสุดท้ายเท่าใด (g = 9.81 m/s²)',
            en: 'An object is released from rest on a frictionless slope at π/6 rad for 3 s. What is its final speed? (g = 9.81 m/s²)',
          },
          choices: ['9.81 m/s', '12.00 m/s', '14.72 m/s', '16.35 m/s', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 2,
          steps: [
            { th: 'π/6 rad = 30° ไม่มีแรงเสียดทาน ความเร่งตามพื้นเอียงคือ `a = g sinθ = 9.81 × 0.5 = 4.905 m/s²` (มวลตัดกันหมด)', en: 'π/6 rad = 30°. With no friction, `a = g sinθ = 9.81 × 0.5 = 4.905 m/s²` (mass cancels).' },
            { th: 'เริ่มจากหยุดนิ่ง: `v = u + at = 0 + 4.905 × 3 = 14.715 ≈ 14.72 m/s` ตอบ C', en: 'From rest: `v = u + at = 0 + 4.905 × 3 = 14.715 ≈ 14.72 m/s`. Answer C.' },
          ],
          calc: { got: () => 9.81 * Math.sin(Math.PI / 6) * 3, want: 14.72, tol: 0.01 },
        },
        {
          kind: 'check',
          q: {
            th: 'กล่องมวล 4 kg วางนิ่งบนพื้นเอียง 30° แรงเสียดทานที่กระทำต่อกล่องมีขนาดเท่าใด (g = 10 m/s²)',
            en: 'A 4 kg box rests on a 30° slope without moving. How large is the friction force on it? (g = 10 m/s²)',
          },
          choices: ['0 N', '20 N', '34.6 N', '40 N'],
          answer: 1,
          why: {
            th: 'กล่องอยู่นิ่ง แรงลัพธ์ตามพื้นเอียงเป็นศูนย์ แรงเสียดทานจึงต้องเท่ากับ `mg sinθ = 4 × 10 × 0.5 = 20 N` พอดี (34.6 N คือ mg cosθ = แรง N)',
            en: 'The box is at rest, so the net force along the slope is zero: friction must equal `mg sinθ = 4 × 10 × 0.5 = 20 N`. (34.6 N is mg cosθ, the normal force.)',
          },
          calc: { got: () => 4 * g * 0.5, want: 20 },
        },
        {
          kind: 'check',
          q: {
            th: 'ข้อใดคือกฎข้อที่ 1 ของนิวตัน',
            en: "Which statement is Newton's first law?",
          },
          choices: [
            { th: 'วัตถุคงสภาพการเคลื่อนที่ จนกว่าจะมีแรงภายนอกมากระทำ', en: 'An object keeps its state of motion unless an external force acts on it' },
            { th: 'แรงกิริยาเท่ากับแรงปฏิกิริยา', en: 'Action equals reaction' },
            { th: 'แรงเท่ากับมวลคูณความเร่งในทุกกรณี', en: 'Force equals mass times acceleration in all cases' },
            { th: 'ความเร่งเพิ่มเมื่อแรงเพิ่ม และลดเมื่อมวลเพิ่ม', en: 'Acceleration rises with force and falls with mass' },
          ],
          answer: 0,
          why: {
            th: 'ข้อ 1 คือความเฉื่อย ส่วน B คือข้อ 3 และ D คือความหมายของข้อ 2 (โจทย์ SPTG 2025 ข้อ 30 ถามแบบนี้)',
            en: 'The first law is inertia. B is the third law; D describes the second law. (SPTG 2025 Q30 asked exactly this.)',
          },
        },
        {
          kind: 'see',
          to: 'tang/physics/kinematics',
          label: { th: 'ต่อด้วย: การเคลื่อนที่แนวตรงและการตกอิสระ', en: 'Next up: straight-line motion and free fall' },
        },
      ],
    },
    equilibrium,
    energy,
    momentum,
    springs,
    waves,
    circuits,
    flightPhysics,
  ],
};
