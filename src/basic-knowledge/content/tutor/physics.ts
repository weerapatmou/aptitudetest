import type { Subject } from '../../types';

// Tutor · Physics. Short refreshers on the tutor pack's "5 key topics"
// (mechanics, fluids and lift, gas laws, electricity, waves). Each one links
// to the deeper Tang lesson. All questions are new.

const none = { th: 'ไม่มีข้อถูก', en: 'None of the above' };

export const tutorPhysics: Subject = {
  id: 'physics',
  title: { th: 'ฟิสิกส์', en: 'Physics' },
  blurb: {
    th: '5 หัวข้อที่ชีตติวบอกว่าต้องเข้าใจ: กลศาสตร์ ของไหลและแรงยก กฎของแก๊ส ไฟฟ้า และคลื่นเสียง บทสั้นสำหรับทบทวน แต่ละบทลิงก์ไปบทเต็มใน Tang',
    en: 'The five topics the tutor sheet says you must understand: mechanics, fluids and lift, gas laws, electricity, waves. Short refreshers, each linked to the full Tang lesson.',
  },
  color: '#1667d9',
  lessons: [
    {
      id: 'mechanics',
      title: { th: 'กลศาสตร์และการเคลื่อนที่', en: 'Mechanics and motion' },
      summary: {
        th: 'สมการความเร่งคงที่ 3 ตัว ΣF = ma งาน พลังงาน และกำลัง ในหน้าเดียว พร้อมกราฟ v–t ที่พื้นที่ใต้กราฟคือระยะทาง',
        en: 'The three constant-acceleration equations, ΣF = ma, work, energy and power on one page, with a v–t graph whose area is the distance.',
      },
      minutes: 10,
      weight: { th: 'หัวข้อที่ออกเยอะที่สุดในฟิสิกส์', en: 'The most-tested physics topic' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'โจทย์การเคลื่อนที่เกือบทุกข้อในข้อสอบเป็น **ความเร่งคงที่** เลือกสมการจาก "ตัวที่โจทย์ไม่ให้และไม่ถาม" แล้วใช้สมการที่ไม่มีตัวนั้น\n\n- ไม่มี s → `v = u + at`\n- ไม่มี v → `s = ut + ½at²`\n- ไม่มี t → `v² = u² + 2as`',
            en: 'Nearly every motion question is **constant acceleration**. Find the quantity the question neither gives nor asks for, then pick the equation without it.\n\n- No s → `v = u + at`\n- No v → `s = ut + ½at²`\n- No t → `v² = u² + 2as`',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'initial / final velocity (u, v)', th: 'ความเร็วต้น / ความเร็วปลาย' },
            { en: 'acceleration / deceleration', th: 'ความเร่ง / ความหน่วง' },
            { en: 'displacement (s)', th: 'การกระจัด' },
            { en: 'uniformly accelerated', th: 'เร่งอย่างสม่ำเสมอ (ความเร่งคงที่)' },
            { en: 'kinetic / potential energy', th: 'พลังงานจลน์ / พลังงานศักย์' },
            { en: 'power', th: 'กำลัง (งานต่อเวลา, หน่วยวัตต์)' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-suvat',
          params: { u: 5, a: 2 },
          caption: { th: 'พื้นที่สีส้มใต้เส้นกราฟคือระยะทางที่รถวิ่งได้ ลองตั้ง a ติดลบ รถจะช้าลงจนหยุด', en: 'The orange area under the line is the distance travelled. Set a negative and the car slows to a stop.' },
        },
        {
          kind: 'formula',
          label: { th: 'งาน พลังงาน กำลัง', en: 'Work, energy, power' },
          expr: 'W = F·s   ·   Eₖ = ½mv²   ·   Eₚ = mgh   ·   P = W/t',
        },
        {
          kind: 'example',
          q: {
            th: 'รถยนต์เร่งความเร็วอย่างสม่ำเสมอจาก 10 m/s เป็น 30 m/s ในเวลา 5 วินาที รถวิ่งได้ระยะทางเท่าใด',
            en: 'A car accelerates uniformly from 10 m/s to 30 m/s in 5 s. How far does it travel?',
          },
          choices: ['50 m', '75 m', '100 m', '150 m', none],
          answer: 2,
          steps: [
            { th: 'ความเร่งคงที่ ใช้ความเร็วเฉลี่ย: `(10 + 30) ÷ 2 = 20 m/s`', en: 'Constant acceleration, so use the average speed: `(10 + 30) ÷ 2 = 20 m/s`.' },
            { th: 'ระยะทาง `20 × 5 = 100 m` ตอบ C (หรือ a = 4 m/s² แล้วใช้ s = ut + ½at²)', en: 'Distance `20 × 5 = 100 m`. Answer C. (Or a = 4 m/s², then s = ut + ½at².)' },
          ],
          calc: { got: () => ((10 + 30) / 2) * 5, want: 100 },
        },
        {
          kind: 'example',
          q: {
            th: 'รถมวล 1,200 kg วิ่งด้วยความเร็ว 20 m/s มีพลังงานจลน์เท่าใด',
            en: 'A 1,200 kg car is moving at 20 m/s. What is its kinetic energy?',
          },
          choices: ['24 kJ', '120 kJ', '240 kJ', '480 kJ', none],
          answer: 2,
          steps: [{ th: '`Eₖ = ½ × 1,200 × 20² = 600 × 400 = 240,000 J = 240 kJ` ตอบ C', en: '`Eₖ = ½ × 1,200 × 20² = 600 × 400 = 240,000 J = 240 kJ`. Answer C.' }],
          calc: { got: () => 0.5 * 1200 * 20 * 20, want: 240000 },
        },
        {
          kind: 'check',
          q: { th: 'เครื่องบินเริ่มจากหยุดนิ่ง เร่ง 1.5 m/s² เป็นเวลา 20 วินาที ความเร็วสุดท้ายเท่าใด', en: 'An aircraft starts from rest and accelerates at 1.5 m/s² for 20 s. What is its final speed?' },
          choices: ['15 m/s', '20 m/s', '30 m/s', '300 m/s'],
          answer: 2,
          why: { th: '`v = u + at = 0 + 1.5 × 20 = 30 m/s`', en: '`v = u + at = 0 + 1.5 × 20 = 30 m/s`.' },
          calc: { got: () => 1.5 * 20, want: 30 },
        },
        {
          kind: 'tip',
          body: {
            th: 'แปลงหน่วยก่อนแทนค่าทุกครั้ง: km/h ÷ 3.6 = m/s และ ชั่วโมง → วินาที ข้อสอบปี 2025 มีข้อ "12 m/s นาน 2.5 ชั่วโมง" ที่ต้องแปลงชั่วโมงเป็นวินาทีก่อน',
            en: 'Convert units before substituting: km/h ÷ 3.6 = m/s, hours → seconds. The 2025 paper had "12 m/s for 2.5 hours", which needs hours turned into seconds first.',
          },
        },
        { kind: 'see', to: 'tang/physics/kinematics', label: { th: 'บทเต็ม: การเคลื่อนที่แนวตรงและการตกอิสระ', en: 'Full lesson: straight-line motion and free fall' } },
      ],
    },
    {
      id: 'fluids-lift',
      title: { th: 'ของไหล ความดัน และแรงยก', en: 'Fluids, pressure and lift' },
      summary: {
        th: 'ความหนาแน่น ความดัน สมการความต่อเนื่อง A₁v₁ = A₂v₂ และหลักแบร์นูลลี: อากาศเร็วขึ้น ความดันลดลง ซึ่งเป็นหัวใจของแรงยก',
        en: 'Density, pressure, continuity A₁v₁ = A₂v₂ and Bernoulli\'s principle: faster air means lower pressure, the heart of lift.',
      },
      minutes: 10,
      weight: { th: 'ออกแน่นอนในรูปคำถามเรื่องปีก', en: 'Always appears as a wing question' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**ความหนาแน่น (density)** `ρ = m/V` และ **ความดัน (pressure)** `P = F/A`\n\nเมื่ออากาศไหลผ่านท่อที่แคบลง ปริมาณอากาศที่ไหลผ่านต่อวินาทีต้องเท่าเดิม จึงต้องไหล **เร็วขึ้น** (`A₁v₁ = A₂v₂`) และหลักแบร์นูลลี (Bernoulli\'s principle) บอกว่าตรงที่ไหลเร็ว **ความดันสถิตจะต่ำลง** ผิวบนของปีกโค้งทำให้อากาศด้านบนเร็วกว่า ความดันด้านบนจึงต่ำกว่าด้านล่าง เกิดแรงยก',
            en: '**Density** `ρ = m/V` and **pressure** `P = F/A`.\n\nWhen air flows into a narrower pipe, the same amount must pass each second, so it **speeds up** (`A₁v₁ = A₂v₂`). Bernoulli\'s principle says that where the flow is faster the **static pressure is lower**. A wing\'s curved upper surface speeds the air above it, so pressure on top is lower than underneath, and the difference is lift.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'density (ρ)', th: 'ความหนาแน่น' },
            { en: 'static / dynamic pressure', th: 'ความดันสถิต / ความดันพลวัต (½ρv²)' },
            { en: 'continuity equation', th: 'สมการความต่อเนื่อง' },
            { en: "Bernoulli's principle", th: 'หลักของแบร์นูลลี' },
            { en: 'venturi', th: 'ท่อคอคอด (เวนจูรี)' },
            { en: 'airfoil', th: 'แพนอากาศ / รูปตัดปีก' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-venturi',
          params: { ratio: 2, v1: 10 },
          caption: { th: 'คอคอดแคบลงครึ่งหนึ่ง อากาศเร็วขึ้น 2 เท่า และหลอดวัดความดันตรงคอคอดลดลง', en: 'Halve the area and the air doubles its speed, and the pressure column at the throat drops.' },
        },
        { kind: 'formula', expr: 'A₁v₁ = A₂v₂   ·   P + ½ρv² = constant', vars: [{ sym: '½ρv²', meaning: { th: 'ความดันพลวัต', en: 'dynamic pressure' } }] },
        {
          kind: 'example',
          q: {
            th: 'อากาศเข้าท่อด้วยความเร็ว 12 m/s พื้นที่หน้าตัดตรงคอคอดเป็น 1/3 ของปากท่อ ความเร็วที่คอคอดเท่าใด',
            en: 'Air enters a tube at 12 m/s. The throat area is one third of the inlet area. What is the speed at the throat?',
          },
          choices: ['4 m/s', '12 m/s', '24 m/s', '36 m/s', none],
          answer: 3,
          steps: [
            { th: '`A₁v₁ = A₂v₂` → `v₂ = v₁ × A₁/A₂ = 12 × 3`', en: '`A₁v₁ = A₂v₂` → `v₂ = v₁ × A₁/A₂ = 12 × 3`.' },
            { th: '`v₂ = 36 m/s` ตอบ D', en: '`v₂ = 36 m/s`. Answer D.' },
          ],
          calc: { got: () => 12 * 3, want: 36 },
        },
        {
          kind: 'example',
          q: {
            th: 'คนมวล 70 kg ยืนบนพื้นที่สัมผัสรวม 0.035 m² ความดันที่กดพื้นเท่าใด (g = 10 m/s²)',
            en: 'A 70 kg person stands on a total contact area of 0.035 m². What pressure do they exert on the floor? (g = 10 m/s²)',
          },
          choices: ['2,000 Pa', '20,000 Pa', '200,000 Pa', '2,450 Pa', none],
          answer: 1,
          steps: [
            { th: 'แรง = น้ำหนัก `70 × 10 = 700 N`', en: 'Force = weight `70 × 10 = 700 N`.' },
            { th: '`P = F/A = 700 ÷ 0.035 = 20,000 Pa` ตอบ B', en: '`P = F/A = 700 ÷ 0.035 = 20,000 Pa`. Answer B.' },
          ],
          calc: { got: () => 700 / 0.035, want: 20000, tol: 1e-6 },
        },
        {
          kind: 'check',
          q: { th: 'ตามหลักแบร์นูลลี ข้อใดอธิบายแรงยกของปีกได้ถูกต้อง', en: "According to Bernoulli's principle, which statement explains a wing's lift?" },
          choices: [
            { th: 'อากาศเหนือปีกเร็วกว่า ความดันด้านบนจึงต่ำกว่าด้านล่าง', en: 'Air above the wing moves faster, so the pressure on top is lower than below' },
            { th: 'อากาศใต้ปีกเร็วกว่า ความดันด้านล่างจึงต่ำกว่า', en: 'Air below moves faster, so the pressure below is lower' },
            { th: 'ความดันเท่ากันทั้งสองด้าน แรงยกมาจากแรงขับ', en: 'Pressure is equal on both sides; lift comes from thrust' },
            { th: 'อากาศเหนือปีกช้ากว่า ความดันด้านบนจึงสูงกว่า', en: 'Air above moves slower, so the pressure on top is higher' },
          ],
          answer: 0,
          why: { th: 'ไหลเร็ว → ความดันต่ำ ด้านบนเร็วกว่า ผลต่างความดันจึงดันปีกขึ้น (ข้อสอบ 2025 ข้อ 85 ถามแบบนี้)', en: 'Faster flow → lower pressure. The top is faster, so the pressure difference pushes the wing up. (SPTG 2025 Q85 asked this.)' },
        },
        { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'บทเต็ม: ฟิสิกส์การบิน แรงยก แรงต้าน G-force', en: 'Full lesson: flight physics, lift, drag, G-force' } },
      ],
    },
    {
      id: 'gas-laws',
      title: { th: 'กฎของแก๊ส', en: 'Gas laws' },
      summary: {
        th: 'P₁V₁/T₁ = P₂V₂/T₂ ใช้อุณหภูมิเป็นเคลวินเสมอ อธิบายยางล้อร้อน ถุงขนมพองบนเครื่อง และการทำงานของเครื่องยนต์',
        en: 'P₁V₁/T₁ = P₂V₂/T₂ with temperature always in kelvin: hot tyres, swelling snack bags in the cabin, and how engines work.',
      },
      minutes: 9,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'แก๊สในภาชนะมีสามค่าที่ผูกกันอยู่: ความดัน P ปริมาตร V และอุณหภูมิ T เมื่อแก๊สจำนวนเท่าเดิม `PV/T` คงที่เสมอ\n\n**กฎเหล็ก:** T ต้องเป็นเคลวิน `{K = °C + 273}` ถ้าใช้ °C จะผิดทันที เช่น 20°C → 40°C ไม่ได้ร้อนขึ้น "2 เท่า" (293 K → 313 K เพิ่มแค่ราว 7%)',
            en: 'A trapped gas has three linked quantities: pressure P, volume V and temperature T. For a fixed amount of gas, `PV/T` stays constant.\n\n**Iron rule:** T must be in kelvin, `{K = °C + 273}`. Using °C goes wrong straight away: 20°C → 40°C is not "twice as hot" (293 K → 313 K is only about 7% more).',
          },
        },
        {
          kind: 'figure',
          id: 'tut-gas',
          params: { p: 100, t: 27 },
          caption: { th: 'ลดความดันเหลือ 50 kPa ที่อุณหภูมิเดิม ปริมาตรเพิ่มเป็น 2 เท่า เหมือนบอลลูนที่ลอยสูงขึ้น', en: 'Drop the pressure to 50 kPa at the same temperature and the volume doubles, like a balloon rising.' },
        },
        {
          kind: 'formula',
          label: { th: 'กฎรวมแก๊ส', en: 'Combined gas law' },
          expr: 'P₁V₁ / T₁ = P₂V₂ / T₂',
          vars: [{ sym: 'T', meaning: { th: 'เคลวิน = °C + 273', en: 'kelvin = °C + 273' } }],
        },
        {
          kind: 'example',
          q: {
            th: 'ยางล้อมีอากาศที่ 27°C ความดัน 200 kPa หลังขับเคลื่อน (taxi) นาน อากาศร้อนขึ้นเป็น 57°C โดยปริมาตรคงที่ ความดันใหม่เท่าใด',
            en: 'A tyre holds air at 27°C and 200 kPa. After a long taxi, the air warms to 57°C at constant volume. What is the new pressure?',
          },
          choices: ['211 kPa', '220 kPa', '300 kPa', '422 kPa', none],
          answer: 1,
          steps: [
            { th: 'แปลงเป็นเคลวิน: 27°C = 300 K และ 57°C = 330 K', en: 'Convert to kelvin: 27°C = 300 K and 57°C = 330 K.' },
            { th: 'V คงที่: `P₂ = P₁ × T₂/T₁ = 200 × 330/300 = 220 kPa` ตอบ B (422 kPa ได้จากการใช้ °C ซึ่งผิด)', en: 'Constant V: `P₂ = P₁ × T₂/T₁ = 200 × 330/300 = 220 kPa`. Answer B. (422 kPa comes from using °C, which is wrong.)' },
          ],
          calc: { got: () => (200 * 330) / 300, want: 220 },
        },
        {
          kind: 'example',
          q: {
            th: 'บอลลูนมีปริมาตร 2.0 L ที่ความดัน 100 kPa เมื่อลอยขึ้นไปจนความดันเหลือ 50 kPa (อุณหภูมิคงที่) ปริมาตรเป็นเท่าใด',
            en: 'A balloon has a volume of 2.0 L at 100 kPa. It rises until the pressure is 50 kPa, at constant temperature. What is its volume?',
          },
          choices: ['1.0 L', '2.0 L', '4.0 L', '8.0 L', none],
          answer: 2,
          steps: [{ th: 'T คงที่ (กฎบอยล์ Boyle): `V₂ = P₁V₁/P₂ = 100 × 2 ÷ 50 = 4.0 L` ตอบ C', en: 'Constant T (Boyle\'s law): `V₂ = P₁V₁/P₂ = 100 × 2 ÷ 50 = 4.0 L`. Answer C.' }],
          calc: { got: () => (100 * 2) / 50, want: 4 },
        },
        {
          kind: 'check',
          q: { th: 'แก๊ส 3 L ที่ 27°C ถูกทำให้ร้อนถึง 127°C ที่ความดันคงที่ ปริมาตรใหม่เท่าใด', en: '3 L of gas at 27°C is heated to 127°C at constant pressure. What is the new volume?' },
          choices: ['3.0 L', '4.0 L', '6.0 L', '14.1 L'],
          answer: 1,
          why: { th: 'กฎชาร์ลส์: `V₂ = 3 × 400/300 = 4.0 L` (300 K → 400 K)', en: "Charles's law: `V₂ = 3 × 400/300 = 4.0 L` (300 K → 400 K)." },
          calc: { got: () => (3 * 400) / 300, want: 4 },
        },
        {
          kind: 'tip',
          body: {
            th: 'เชื่อมกับการบิน: ห้องโดยสารปรับความดันไว้ราว 6,000–8,000 ft ความดันต่ำกว่าพื้น แก๊สในถุงขนม ขวดน้ำ และในหูชั้นกลางจึงขยายตัว เป็นเหตุผลที่ต้องกลืนน้ำลายหรือหาวตอนเครื่องไต่ระดับและร่อนลง',
            en: 'Link to flying: the cabin is pressurised to about 6,000–8,000 ft, below sea-level pressure, so the gas in snack bags, bottles and your middle ear expands. That is why you swallow or yawn on climb and descent.',
          },
        },
        { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'บทเต็ม: ฟิสิกส์การบิน (รวมกฎแก๊ส)', en: 'Full lesson: flight physics (includes gas laws)' } },
      ],
    },
    {
      id: 'electricity',
      title: { th: 'ไฟฟ้ากระแสตรงเบื้องต้น', en: 'Basic DC electricity' },
      summary: {
        th: 'V = IR และ P = VI = I²R = V²/R ต่ออนุกรมความต้านทานบวกกัน ต่อขนานบวกส่วนกลับ ลองต่อวงจรเองแล้วดูกระแสไหล',
        en: 'V = IR and P = VI = I²R = V²/R; series resistances add, parallel ones add as reciprocals. Build a circuit and watch the current flow.',
      },
      minutes: 9,
      weight: { th: '2025: 2 ข้อ (กฎของโอห์ม และวงจรหลอดไฟ)', en: "2025: 2 questions (Ohm's law, a bulb circuit)" },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**อนุกรม (series):** กระแสเท่ากันทุกตัว แรงดันแบ่งกัน `R = R₁ + R₂ + …`\n\n**ขนาน (parallel):** แรงดันเท่ากันทุกกิ่ง กระแสแบ่งกัน `1/R = 1/R₁ + 1/R₂ + …` ความต้านทานรวมน้อยกว่าตัวที่น้อยที่สุดเสมอ\n\nหลอดไฟที่ระบุ "W, V" ให้หาความต้านทานด้วย `R = V²/P`',
            en: '**Series:** the same current through each, the voltage is shared: `R = R₁ + R₂ + …`\n\n**Parallel:** the same voltage across each branch, the current is shared: `1/R = 1/R₁ + 1/R₂ + …`. The total is always less than the smallest resistor.\n\nFor a bulb rated in "W, V", find its resistance with `R = V²/P`.',
          },
        },
        {
          kind: 'figure',
          id: 'tut-resistors',
          params: { r1: 4, r2: 6, r3: 12, v: 12 },
          caption: { th: 'สลับเป็นขนาน: 4, 6, 12 Ω รวมเหลือ 2 Ω และกระแสกิ่งที่ความต้านทานน้อยไหลมากที่สุด', en: 'Switch to parallel: 4, 6 and 12 Ω combine to 2 Ω, and the lowest-resistance branch carries the most current.' },
        },
        { kind: 'formula', expr: 'V = IR   ·   P = VI = I²R = V²/R' },
        {
          kind: 'example',
          q: {
            th: 'ตัวต้านทาน 4 Ω, 6 Ω และ 12 Ω ต่อขนานกันกับแบตเตอรี่ 12 V กระแสรวมเท่าใด',
            en: 'Resistors of 4 Ω, 6 Ω and 12 Ω are connected in parallel across a 12 V battery. What is the total current?',
          },
          choices: ['0.5 A', '2 A', '3 A', '6 A', none],
          answer: 3,
          steps: [
            { th: '`1/R = 1/4 + 1/6 + 1/12 = 3/12 + 2/12 + 1/12 = 6/12` → `R = 2 Ω`', en: '`1/R = 1/4 + 1/6 + 1/12 = 3/12 + 2/12 + 1/12 = 6/12` → `R = 2 Ω`.' },
            { th: '`I = V/R = 12 ÷ 2 = 6 A` ตอบ D', en: '`I = V/R = 12 ÷ 2 = 6 A`. Answer D.' },
          ],
          calc: { got: () => 12 / (1 / (1 / 4 + 1 / 6 + 1 / 12)), want: 6, tol: 1e-9 },
        },
        {
          kind: 'example',
          q: { th: 'หลอดไฟระบุ 60 W, 12 V มีความต้านทานเท่าใด', en: 'A lamp is rated 60 W, 12 V. What is its resistance?' },
          choices: ['0.2 Ω', '2.4 Ω', '5 Ω', '720 Ω', none],
          answer: 1,
          steps: [{ th: '`R = V²/P = 144 ÷ 60 = 2.4 Ω` ตอบ B', en: '`R = V²/P = 144 ÷ 60 = 2.4 Ω`. Answer B.' }],
          calc: { got: () => (12 * 12) / 60, want: 2.4, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: { th: 'ตัวต้านทาน 4 Ω, 6 Ω และ 12 Ω ต่ออนุกรมกับแหล่งจ่าย 11 V กระแสเท่าใด', en: 'Resistors of 4 Ω, 6 Ω and 12 Ω are in series with an 11 V supply. What is the current?' },
          choices: ['0.5 A', '1 A', '2 A', '5.5 A'],
          answer: 0,
          why: { th: 'อนุกรม `R = 4 + 6 + 12 = 22 Ω` → `I = 11 ÷ 22 = 0.5 A`', en: 'Series `R = 4 + 6 + 12 = 22 Ω` → `I = 11 ÷ 22 = 0.5 A`.' },
          calc: { got: () => 11 / (4 + 6 + 12), want: 0.5 },
        },
        { kind: 'see', to: 'tang/physics/circuits', label: { th: 'บทเต็ม: วงจรไฟฟ้ากระแสตรง', en: 'Full lesson: DC circuits' } },
      ],
    },
    {
      id: 'waves',
      title: { th: 'คลื่น เสียง และย่านความถี่วิทยุ', en: 'Waves, sound and radio bands' },
      summary: {
        th: 'v = fλ ความเร็วเสียงขึ้นกับอุณหภูมิ (331 m/s ที่ 0°C) และย่านความถี่วิทยุที่การบินใช้: HF, VHF, UHF',
        en: 'v = fλ, the speed of sound depends on temperature (331 m/s at 0°C), and the radio bands aviation uses: HF, VHF, UHF.',
      },
      minutes: 9,
      weight: { th: '2025: ความเร็วเสียงที่ 0°C และ v = fλ', en: '2025: speed of sound at 0°C and v = fλ' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'คลื่นทุกชนิดใช้สมการเดียว `v = fλ` (ความเร็ว = ความถี่ × ความยาวคลื่น)\n\n- เสียงในอากาศ: `v ≈ 331 + 0.6T` m/s (T เป็น °C) ที่ 0°C = 331 m/s ที่ 20°C ≈ 343 m/s\n- อากาศเย็นลง เสียงช้าลง ที่ระดับบิน (−56°C) เสียงเร็วแค่ราว 295 m/s ตัวเลข Mach จึงขึ้นกับอุณหภูมิ\n- คลื่นวิทยุ (แม่เหล็กไฟฟ้า) เร็วเท่าแสง `c = 3 × 10⁸ m/s`',
            en: 'Every wave obeys `v = fλ` (speed = frequency × wavelength).\n\n- Sound in air: `v ≈ 331 + 0.6T` m/s (T in °C): 331 m/s at 0°C, about 343 m/s at 20°C.\n- Colder air, slower sound: at cruise (−56°C) only about 295 m/s, which is why Mach number depends on temperature.\n- Radio waves (electromagnetic) travel at light speed, `c = 3 × 10⁸ m/s`.',
          },
        },
        {
          kind: 'figure',
          id: 'tut-sound-wave',
          params: { f: 170, t: 15 },
          caption: { th: 'ลดอุณหภูมิเป็น −50°C ความยาวคลื่นสั้นลงเพราะเสียงช้าลง ทั้งที่ความถี่เท่าเดิม', en: 'Cool the air to −50°C: the wavelength shrinks because sound slows, though the frequency is unchanged.' },
        },
        { kind: 'formula', expr: 'v = fλ   ·   v_sound ≈ 331 + 0.6T   ·   c = 3 × 10⁸ m/s' },
        {
          kind: 'table',
          caption: { th: 'ย่านความถี่วิทยุที่ควรรู้', en: 'Radio bands worth knowing' },
          head: [{ th: 'ย่าน', en: 'Band' }, { th: 'ช่วงความถี่', en: 'Range' }, { th: 'ใช้ในการบิน', en: 'Aviation use' }],
          rows: [
            ['HF', '3–30 MHz', { th: 'สื่อสารระยะไกลข้ามมหาสมุทร (สะท้อนชั้นไอโอโนสเฟียร์)', en: 'Long-range oceanic voice (bounces off the ionosphere)' }],
            ['VHF', '30–300 MHz', { th: 'วิทยุพูดคุย 118–137 MHz, VOR และ ILS localizer 108–118 MHz', en: 'Voice 118–137 MHz; VOR and ILS localizer 108–118 MHz' }],
            ['UHF', '300 MHz–3 GHz', { th: 'glide slope ราว 329–335 MHz, DME, วิทยุทหาร', en: 'Glide slope about 329–335 MHz, DME, military voice' }],
          ],
        },
        {
          kind: 'example',
          q: { th: 'ความเร็วเสียงในอากาศที่ 25°C ประมาณเท่าใด', en: 'What is the approximate speed of sound in air at 25°C?' },
          choices: ['331 m/s', '340 m/s', '346 m/s', '356 m/s', none],
          answer: 2,
          steps: [{ th: '`331 + 0.6 × 25 = 331 + 15 = 346 m/s` ตอบ C', en: '`331 + 0.6 × 25 = 331 + 15 = 346 m/s`. Answer C.' }],
          calc: { got: () => 331 + 0.6 * 25, want: 346 },
        },
        {
          kind: 'example',
          q: { th: 'สัญญาณวิทยุ VHF ความถี่ 125 MHz มีความยาวคลื่นเท่าใด (c = 3 × 10⁸ m/s)', en: 'A VHF radio signal has a frequency of 125 MHz. What is its wavelength? (c = 3 × 10⁸ m/s)' },
          choices: ['0.24 m', '2.4 m', '24 m', '240 m', none],
          answer: 1,
          steps: [{ th: '`λ = c/f = 3 × 10⁸ ÷ (1.25 × 10⁸) = 2.4 m` ตอบ B', en: '`λ = c/f = 3 × 10⁸ ÷ (1.25 × 10⁸) = 2.4 m`. Answer B.' }],
          calc: { got: () => 3e8 / 125e6, want: 2.4, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: { th: 'ช่วงความถี่ 30–300 MHz เรียกว่าย่านใด', en: 'What is the 30–300 MHz band called?' },
          choices: ['HF', 'VHF', 'UHF', 'LF'],
          answer: 1,
          why: { th: 'VHF (Very High Frequency) 30–300 MHz เป็นย่านวิทยุพูดคุยหลักของการบินพลเรือน (ข้อสอบข้อเขียนเก่าของ TG เคยถาม)', en: 'VHF (Very High Frequency) is 30–300 MHz, the main voice band in civil aviation. (Asked in an old TG written exam.)' },
        },
        {
          kind: 'check',
          q: { th: 'เสียงเร็ว 340 m/s ความถี่ 170 Hz ความยาวคลื่นเท่าใด', en: 'Sound travels at 340 m/s with a frequency of 170 Hz. What is its wavelength?' },
          choices: ['0.5 m', '2 m', '170 m', '57,800 m'],
          answer: 1,
          why: { th: '`λ = v/f = 340 ÷ 170 = 2 m`', en: '`λ = v/f = 340 ÷ 170 = 2 m`.' },
          calc: { got: () => 340 / 170, want: 2 },
        },
        { kind: 'see', to: 'tang/physics/waves', label: { th: 'บทเต็ม: คลื่นและเสียง', en: 'Full lesson: waves and sound' } },
      ],
    },
  ],
};
