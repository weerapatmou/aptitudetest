import type { Subject } from '../../types';

// Tutor · Aviation knowledge (the "Add On" folder: PHAK chapters on flight
// controls, weight and balance, weather and airspace; stability lectures;
// intro to flight). Written fresh; topics only, nothing copied.

const none = { th: 'ไม่มีข้อถูก', en: 'None of the above' };

export const tutorAviation: Subject = {
  id: 'aviation',
  title: { th: 'ความรู้การบิน (Add-on)', en: 'Aviation knowledge' },
  blurb: {
    th: 'ทำไมเครื่องบินบินได้ พื้นบังคับ น้ำหนักและสมดุล อุตุนิยมวิทยา ห้วงอากาศ และเสถียรภาพ เนื้อหาที่ GK และรอบสัมภาษณ์เทคนิคชอบถาม',
    en: 'Why aircraft fly, flight controls, weight and balance, weather, airspace and stability: what the GK section and the technical interview like to ask.',
  },
  color: '#0b1b3f',
  lessons: [
    // ─── How planes fly ──────────────────────────────────────────────────────
    {
      id: 'how-planes-fly',
      title: { th: 'ทำไมเครื่องบินบินได้: 4 แรง และมุมปะทะ', en: 'Why aircraft fly: four forces and angle of attack' },
      summary: {
        th: 'แรงยก น้ำหนัก แรงขับ แรงต้าน มุมปะทะ (AoA) สมการแรงยก และการร่วง (stall) ที่เกิดจากมุมปะทะเกินค่าวิกฤต ไม่ใช่จากความเร็วต่ำโดยตรง',
        en: 'Lift, weight, thrust and drag; angle of attack; the lift equation; and why a stall comes from exceeding the critical angle, not from low speed as such.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'มีแรง 4 แรงกระทำต่อเครื่องบินเสมอ: **แรงยก (Lift)** ขึ้น **น้ำหนัก (Weight)** ลง **แรงขับ (Thrust)** ไปข้างหน้า และ **แรงต้าน (Drag)** ไปข้างหลัง\n\nเมื่อบินระดับด้วยความเร็วคงที่ (steady, level, unaccelerated flight): `L = W` และ `T = D` ไม่ได้แปลว่าไม่มีแรง แต่แปลว่าแรงสมดุล (กฎข้อ 1 ของนิวตัน)\n\n**มุมปะทะ (Angle of attack, AoA)** คือมุมระหว่างเส้นคอร์ดของปีก (chord line) กับลมสัมพัทธ์ (relative wind) ไม่ใช่มุมก้มเงยของหัวเครื่อง (pitch attitude)',
            en: 'Four forces always act on an aircraft: **lift** up, **weight** down, **thrust** forward and **drag** back.\n\nIn steady, level, unaccelerated flight, `L = W` and `T = D`. That does not mean no forces; it means balanced forces (Newton\'s first law).\n\n**Angle of attack (AoA)** is the angle between the wing\'s chord line and the relative wind. It is not the pitch attitude of the nose.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'chord line', th: 'เส้นคอร์ด (จากขอบหน้าถึงขอบหลังปีก)' },
            { en: 'relative wind', th: 'ลมสัมพัทธ์ (ลมที่ปะทะปีก ทิศตรงข้ามการเคลื่อนที่)' },
            { en: 'angle of attack (AoA)', th: 'มุมปะทะ' },
            { en: 'critical angle of attack', th: 'มุมปะทะวิกฤต (ราว 15–18°)' },
            { en: 'stall', th: 'การร่วงหล่น/สูญเสียแรงยก' },
            { en: 'induced drag / parasite drag', th: 'แรงต้านเหนี่ยวนำ (จากการสร้างแรงยก) / แรงต้านรูปทรงและผิว' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-four-forces',
          params: { alpha: 5, speed: 140, thrust: 60 },
          caption: {
            th: 'ลดความเร็วแล้วเพิ่มมุมปะทะเพื่อรักษาแรงยก จนเกิน ~15° อากาศแยกตัวจากผิวปีกและแรงยกหาย นั่นคือ stall',
            en: 'Slow down and raise the angle of attack to keep the lift, until past ~15° the airflow separates and lift collapses. That is the stall.',
          },
        },
        {
          kind: 'formula',
          label: { th: 'สมการแรงยก', en: 'The lift equation' },
          expr: 'L = ½ ρ v² S C_L',
          vars: [
            { sym: 'ρ', meaning: { th: 'ความหนาแน่นอากาศ (บินสูง ร้อน ชื้น → น้อยลง)', en: 'air density (high, hot, humid → lower)' } },
            { sym: 'v', meaning: { th: 'ความเร็ว (ยกกำลังสอง!)', en: 'airspeed (squared!)' } },
            { sym: 'S', meaning: { th: 'พื้นที่ปีก (flaps เพิ่มได้)', en: 'wing area (flaps can add some)' } },
            { sym: 'C_L', meaning: { th: 'สัมประสิทธิ์แรงยก ขึ้นกับมุมปะทะและรูปปีก', en: 'lift coefficient, set by AoA and wing shape' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'ถ้าความเร็วเพิ่มเป็น 2 เท่า โดยมุมปะทะและความหนาแน่นอากาศคงที่ แรงยกจะเป็นกี่เท่าของเดิม',
            en: 'If airspeed doubles while the angle of attack and air density stay the same, by what factor does lift change?',
          },
          choices: ['×2', '×4', '×8', { th: 'เท่าเดิม', en: 'No change' }, none],
          answer: 1,
          steps: [
            { th: 'แรงยกแปรผันตาม `v²`', en: 'Lift is proportional to `v²`.' },
            { th: '`2² = 4` แรงยกเพิ่มเป็น 4 เท่า ตอบ B', en: '`2² = 4`, so lift becomes four times larger. Answer B.' },
          ],
          calc: { got: () => 2 ** 2, want: 4 },
        },
        {
          kind: 'example',
          q: {
            th: 'ที่ 120 kt แรงยกเท่ากับน้ำหนักพอดี ถ้านักบินลดความเร็วเหลือ 60 kt โดยไม่เปลี่ยนมุมปะทะ แรงยกจะเหลือเท่าใดของน้ำหนัก',
            en: 'At 120 kt, lift exactly equals weight. If the pilot slows to 60 kt without changing the angle of attack, what fraction of the weight does the lift become?',
          },
          choices: ['1/4', '1/2', { th: 'เท่าเดิม', en: 'The same' }, '2', none],
          answer: 0,
          steps: [
            { th: 'ความเร็วลดเหลือครึ่ง: `(60/120)² = 1/4`', en: 'Speed halves: `(60/120)² = 1/4`.' },
            { th: 'แรงยกเหลือ 1/4 ของน้ำหนัก เครื่องจะลดระดับ ถ้าจะบินระดับต้องเพิ่มมุมปะทะ ตอบ A', en: 'Lift is a quarter of the weight, so the aircraft sinks; to hold altitude the pilot must raise the angle of attack. Answer A.' },
          ],
          calc: { got: () => (60 / 120) ** 2, want: 0.25 },
        },
        {
          kind: 'check',
          q: { th: 'การร่วง (stall) ของปีกเกิดขึ้นเมื่อใด', en: 'When does a wing stall?' },
          choices: [
            { th: 'เมื่อมุมปะทะเกินมุมวิกฤต', en: 'When the critical angle of attack is exceeded' },
            { th: 'เมื่อความเร็วต่ำกว่า 100 kt เสมอ', en: 'Whenever airspeed is below 100 kt' },
            { th: 'เมื่อหัวเครื่องเงยเกิน 30°', en: 'When the nose is more than 30° up' },
            { th: 'เมื่อเครื่องยนต์ดับ', en: 'When the engine stops' },
          ],
          answer: 0,
          why: {
            th: 'ปีกร่วงได้ที่ทุกความเร็วและทุกท่าทาง ถ้ามุมปะทะเกินค่าวิกฤต ความเร็ว stall ที่เขียนในคู่มือคือความเร็วที่ทำให้ถึงมุมนั้นเมื่อบินระดับ 1 G',
            en: 'A wing can stall at any speed and attitude if the critical AoA is exceeded. The published stall speed is just the speed at which level 1 G flight reaches that angle.',
          },
        },
        {
          kind: 'check',
          q: { th: 'ระหว่างเลี้ยวระดับ (level turn) ความเร็วเพิ่มขึ้น นักบินต้องทำอย่างไรเพื่อรักษาความสูง', en: 'In a level turn, airspeed increases. What must the pilot do to hold altitude?' },
          choices: [
            { th: 'กดหัวลงเล็กน้อย ลดมุมปะทะ', en: 'Lower the nose slightly to reduce the angle of attack' },
            { th: 'เงยหัวขึ้น เพิ่มมุมปะทะ', en: 'Raise the nose to increase the angle of attack' },
            { th: 'ลดมุมเอียงเป็นศูนย์', en: 'Roll the wings level' },
            { th: 'ไม่ต้องทำอะไร', en: 'Nothing' },
          ],
          answer: 0,
          why: { th: 'ความเร็วเพิ่ม แรงยกเพิ่มตาม v² ถ้ามุมปะทะเท่าเดิมเครื่องจะไต่ จึงต้องลดมุมปะทะเพื่อให้แรงยกเท่าเดิม', en: 'More speed means more lift (∝ v²). Keep the AoA and the aircraft climbs, so reduce the AoA to keep the lift the same.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'ประโยคที่กรรมการชอบได้ยินตอนสัมภาษณ์: "Stall is caused by exceeding the critical angle of attack, and it can happen at any airspeed or attitude." ตอบสั้น ตรง และถูกต้อง',
            en: 'The line interviewers like to hear: "A stall is caused by exceeding the critical angle of attack, and it can happen at any airspeed or attitude." Short, direct, correct.',
          },
        },
        { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'ต่อใน Tang: ฟิสิกส์การบิน แรงต้าน winglet G-force', en: 'In Tang: flight physics, drag, winglets, G-force' } },
      ],
    },

    // ─── Flight controls ─────────────────────────────────────────────────────
    {
      id: 'flight-controls',
      title: { th: 'พื้นบังคับการบิน 3 แกน', en: 'Flight controls and the three axes' },
      summary: {
        th: 'Aileron ม้วน Elevator ก้มเงย Rudder หันหัว และพื้นบังคับรอง: flaps, slats, spoilers, trim รวมถึง adverse yaw ที่ต้องใช้ rudder ช่วย',
        en: 'Ailerons roll, the elevator pitches, the rudder yaws; plus the secondary controls (flaps, slats, spoilers, trim) and the adverse yaw the rudder must cancel.',
      },
      minutes: 10,
      weight: { th: '2025: บทบาทของ rudder ในการเลี้ยว', en: '2025: the rudder\'s role in a turn' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'เครื่องบินหมุนรอบ **3 แกน** ที่ตัดกันที่จุดศูนย์ถ่วง (CG) และแต่ละแกนมีพื้นบังคับหลักหนึ่งชิ้น\n\n**Adverse yaw:** เมื่อโยกคันบังคับเพื่อม้วนซ้าย aileron ขวากดลงสร้างแรงยกมากขึ้นแต่ก็สร้างแรงต้านมากขึ้นด้วย หัวเครื่องจึงหันไปทาง **ขวา** (ตรงข้ามกับทิศเลี้ยว) นักบินต้องเหยียบ rudder ซ้ายช่วยให้เลี้ยวแบบประสาน (coordinated turn)',
            en: 'The aircraft rotates about **three axes** that cross at the centre of gravity, and each axis has one primary control.\n\n**Adverse yaw:** roll left and the right aileron goes down. It makes more lift but also more drag, so the nose yaws **right**, away from the turn. The pilot adds left rudder to keep the turn coordinated.',
          },
        },
        {
          kind: 'table',
          head: [{ th: 'พื้นบังคับ', en: 'Control' }, { th: 'แกน', en: 'Axis' }, { th: 'การเคลื่อนที่', en: 'Motion' }, { th: 'ในห้องนักบิน', en: 'Cockpit input' }],
          rows: [
            ['Ailerons', { th: 'ตามยาว (longitudinal)', en: 'Longitudinal' }, { th: 'ม้วน (Roll)', en: 'Roll' }, { th: 'หมุน/โยกคันบังคับซ้ายขวา', en: 'Wheel or stick left/right' }],
            ['Elevator', { th: 'ตามขวาง (lateral)', en: 'Lateral' }, { th: 'ก้มเงย (Pitch)', en: 'Pitch' }, { th: 'ดึง/ดันคันบังคับ', en: 'Column back/forward' }],
            ['Rudder', { th: 'แกนตั้ง (vertical / normal)', en: 'Vertical (normal)' }, { th: 'หันหัว (Yaw)', en: 'Yaw' }, { th: 'แป้นเท้า', en: 'Rudder pedals' }],
          ],
        },
        {
          kind: 'figure',
          id: 'tut-controls',
          caption: { th: 'เลือกพื้นบังคับแล้วดูว่าเครื่องหมุนรอบแกนไหน สีส้มคือพื้นบังคับที่ขยับ', en: 'Pick a control and see which axis the aircraft rotates about. Orange marks the moving surface.' },
        },
        {
          kind: 'list',
          title: { th: 'พื้นบังคับรอง (secondary controls)', en: 'Secondary controls' },
          items: [
            { th: '**Flaps:** เพิ่มแรงยกและแรงต้าน ให้บินช้าลงได้ตอนขึ้นลง และร่อนชันขึ้นโดยความเร็วไม่เพิ่ม', en: '**Flaps:** add lift and drag, so the aircraft can fly slower for take-off and landing and descend steeper without speeding up.' },
            { th: '**Slats / leading-edge devices:** ช่วยให้ปีกรับมุมปะทะได้มากขึ้นก่อน stall', en: '**Slats / leading-edge devices:** let the wing reach a higher AoA before it stalls.' },
            { th: '**Spoilers:** ทำลายแรงยก ช่วยลดความเร็ว (speed brake) ช่วยม้วน และกดล้อลงสนามหลังแตะพื้น', en: '**Spoilers:** dump lift to slow down (speed brakes), help roll, and press the wheels onto the runway after touchdown.' },
            { th: '**Trim:** ลดแรงที่นักบินต้องออกค้างไว้ ให้เครื่องรักษาท่าทางเองได้', en: '**Trim:** removes the force the pilot would otherwise hold, so the aircraft keeps its attitude on its own.' },
          ],
        },
        {
          kind: 'example',
          q: { th: 'นักบินหมุนคันบังคับไปทางซ้าย aileron ทั้งสองข้างเป็นอย่างไร', en: 'The pilot turns the control wheel to the left. What do the ailerons do?' },
          choices: [
            { th: 'ซ้ายยกขึ้น ขวากดลง เครื่องม้วนซ้าย', en: 'Left goes up, right goes down: the aircraft rolls left' },
            { th: 'ซ้ายกดลง ขวายกขึ้น เครื่องม้วนซ้าย', en: 'Left goes down, right goes up: the aircraft rolls left' },
            { th: 'ทั้งสองข้างยกขึ้น', en: 'Both go up' },
            { th: 'ทั้งสองข้างกดลง', en: 'Both go down' },
          ],
          answer: 0,
          steps: [
            { th: 'อยากให้ปีกซ้ายลง ต้องลดแรงยกปีกซ้าย: aileron ซ้าย **ยกขึ้น**', en: 'To drop the left wing, reduce its lift: the left aileron goes **up**.' },
            { th: 'ปีกขวาต้องได้แรงยกเพิ่ม: aileron ขวา **กดลง** ตอบ A', en: 'The right wing needs more lift: the right aileron goes **down**. Answer A.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'ระหว่างเลี้ยวแบบประสาน (coordinated turn) rudder มีหน้าที่อะไร', en: 'During a coordinated turn, what is the role of the rudder?' },
          choices: [
            { th: 'แก้ adverse yaw', en: 'To counter adverse yaw' },
            { th: 'กันหัวเครื่องตก', en: 'To stop the nose dropping' },
            { th: 'เพิ่มแรงยก', en: 'To increase lift' },
            { th: 'ทำให้ปีกระดับเอง', en: 'To level the wings automatically' },
          ],
          answer: 0,
          why: { th: 'rudder ไม่ได้ทำให้เลี้ยว แต่แก้การหันหัวผิดทางจากแรงต้านของ aileron ข้างที่กดลง (SPTG 2025 ข้อ 51)', en: 'The rudder does not turn the aircraft; it cancels the wrong-way yaw from the down-going aileron\'s drag. (SPTG 2025 Q51.)' },
        },
        {
          kind: 'check',
          q: { th: 'จุดประสงค์หลักของการกาง flaps ตอนลงจอดคือข้อใด', en: 'What is the main purpose of extending flaps for landing?' },
          choices: [
            { th: 'บินช้าลงได้โดยยังมีแรงยกพอ และร่อนชันขึ้น', en: 'Fly slower with enough lift, and descend more steeply' },
            { th: 'เพิ่มความเร็วสูงสุด', en: 'Increase the top speed' },
            { th: 'ควบคุมการหันหัว', en: 'Control yaw' },
            { th: 'ลดน้ำหนักเครื่อง', en: 'Reduce the aircraft\'s weight' },
          ],
          answer: 0,
          why: { th: 'flaps เพิ่ม C_L และแรงต้าน ความเร็ว stall จึงลดลง เข้าสนามช้าลงและชันขึ้นได้', en: 'Flaps raise C_L and drag, so the stall speed drops and the approach can be slower and steeper.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'จำแกนด้วยรูปไม้เสียบลูกชิ้น: เสียบจากหัวถึงหาง = ตามยาว (roll) เสียบจากปลายปีกถึงปลายปีก = ตามขวาง (pitch) เสียบจากบนลงล่าง = แกนตั้ง (yaw)',
            en: 'Picture a skewer: nose to tail is longitudinal (roll), wingtip to wingtip is lateral (pitch), top to bottom is vertical (yaw).',
          },
        },
        { kind: 'see', to: 'tang/gk/aviation-basics', label: { th: 'ความรู้การบินพื้นฐานใน Tang', en: 'Aviation basics in Tang' } },
      ],
    },

    // ─── Weight and balance ──────────────────────────────────────────────────
    {
      id: 'weight-balance',
      title: { th: 'น้ำหนักและสมดุล (Weight & Balance)', en: 'Weight and balance' },
      summary: {
        th: 'จุดอ้างอิง (datum) แขน (arm) โมเมนต์ และจุดศูนย์ถ่วง (CG) คำนวณ CG ได้ใน 3 บรรทัด และรู้ว่า CG หน้าเกินหรือหลังเกินทำให้บินต่างกันอย่างไร',
        en: 'Datum, arm, moment and centre of gravity: work out the CG in three lines, and know how a forward or aft CG changes the way the aircraft flies.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'น้ำหนักทุกชิ้นในเครื่องมี **แขน (arm)** คือระยะจากจุดอ้างอิง (datum) และ **โมเมนต์ (moment)** = น้ำหนัก × แขน จุดศูนย์ถ่วงคือจุดที่ถ้าเอานิ้วรองไว้แล้วเครื่องสมดุล\n\n- **น้ำหนักเกิน:** ใช้ทางวิ่งยาวขึ้น ไต่ช้าลง ความเร็ว stall สูงขึ้น โครงสร้างรับแรงมากเกิน\n- **CG หน้าเกิน (forward):** เสถียรมาก หัวหนัก เงยหัวตอน flare ยาก ความเร็ว stall สูงขึ้น\n- **CG หลังเกิน (aft):** เสถียรน้อย คันบังคับเบา แก้ stall/spin ยาก อันตรายกว่า',
            en: 'Every item on board has an **arm**, its distance from the datum, and a **moment** = weight × arm. The CG is the point where the aircraft would balance on a fingertip.\n\n- **Overweight:** longer take-off run, slower climb, higher stall speed, overstressed structure.\n- **Forward CG:** very stable, nose-heavy, hard to raise the nose in the flare, higher stall speed.\n- **Aft CG:** less stable, light controls, harder stall/spin recovery. The more dangerous side.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'datum', th: 'จุดอ้างอิง (ตำแหน่ง 0 ที่ผู้ผลิตกำหนด)' },
            { en: 'arm', th: 'แขน (ระยะจาก datum)' },
            { en: 'moment', th: 'โมเมนต์ = น้ำหนัก × แขน' },
            { en: 'centre of gravity (CG)', th: 'จุดศูนย์ถ่วง' },
            { en: 'CG envelope / limits', th: 'ขอบเขต CG ที่อนุญาต (หน้า–หลัง)' },
            { en: 'basic empty weight / useful load / payload', th: 'น้ำหนักเปล่า / น้ำหนักบรรทุกใช้งาน / น้ำหนักผู้โดยสารและสินค้า' },
            { en: 'maximum take-off weight (MTOW)', th: 'น้ำหนักวิ่งขึ้นสูงสุด' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-cg',
          params: { front: 170, rear: 150, bag: 40, fuel: 120 },
          caption: { th: 'ใส่สัมภาระท้ายเครื่องเพิ่ม CG จะเลื่อนไปข้างหลังจนเกินขอบเขต ลองย้ายน้ำหนักไปที่นั่งหน้าเพื่อแก้', en: 'Load more baggage at the back and the CG moves aft past the limit. Move weight forward to fix it.' },
        },
        {
          kind: 'formula',
          label: { th: 'หา CG', en: 'Finding the CG' },
          expr: 'CG = Σ(weight × arm) ÷ Σweight   ·   ΔCG = w × d ÷ W',
          vars: [
            { sym: 'w', meaning: { th: 'น้ำหนักที่ย้าย', en: 'weight moved' } },
            { sym: 'd', meaning: { th: 'ระยะที่ย้าย', en: 'distance moved' } },
            { sym: 'W', meaning: { th: 'น้ำหนักรวมของเครื่อง', en: 'total aircraft weight' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'น้ำหนักเปล่า 1,600 lb ที่แขน 40 in นักบิน 200 lb ที่แขน 36 in สัมภาระ 100 lb ที่แขน 90 in CG อยู่ที่ใด',
            en: 'Empty weight 1,600 lb at arm 40 in; pilot 200 lb at 36 in; baggage 100 lb at 90 in. Where is the CG?',
          },
          choices: ['40.0 in', '42.2 in', '44.5 in', '46.0 in', none],
          answer: 1,
          steps: [
            { th: 'โมเมนต์: `1,600 × 40 = 64,000` · `200 × 36 = 7,200` · `100 × 90 = 9,000` รวม `80,200`', en: 'Moments: `1,600 × 40 = 64,000` · `200 × 36 = 7,200` · `100 × 90 = 9,000`; total `80,200`.' },
            { th: 'น้ำหนักรวม `1,900 lb`', en: 'Total weight `1,900 lb`.' },
            { th: '`CG = 80,200 ÷ 1,900 ≈ 42.2 in` ตอบ B', en: '`CG = 80,200 ÷ 1,900 ≈ 42.2 in`. Answer B.' },
          ],
          calc: { got: () => (1600 * 40 + 200 * 36 + 100 * 90) / 1900, want: 42.2, tol: 0.05 },
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินหนัก 2,000 lb ย้ายสัมภาระ 50 lb จากแขน 60 in ไปที่แขน 100 in CG เลื่อนไปเท่าใด',
            en: 'In an aircraft weighing 2,000 lb, 50 lb of baggage is moved from arm 60 in to arm 100 in. How far does the CG move?',
          },
          choices: ['0.5 in aft', '1 in aft', '2 in aft', '1 in forward', none],
          answer: 1,
          steps: [
            { th: '`ΔCG = w × d ÷ W = 50 × 40 ÷ 2,000`', en: '`ΔCG = w × d ÷ W = 50 × 40 ÷ 2,000`.' },
            { th: '`= 1 in` ไปข้างหลังตามทิศที่ย้าย ตอบ B', en: '`= 1 in`, aft, the way the weight moved. Answer B.' },
          ],
          calc: { got: () => (50 * (100 - 60)) / 2000, want: 1 },
        },
        {
          kind: 'check',
          q: { th: 'ถ้า CG อยู่หน้าเกินขอบเขต ผลข้อใดถูกต้อง', en: 'With the CG ahead of the forward limit, which is true?' },
          choices: [
            { th: 'เงยหัวตอน flare ยาก และความเร็ว stall สูงขึ้น', en: 'The nose is hard to raise in the flare, and the stall speed is higher' },
            { th: 'เครื่องเสถียรน้อยลง คันบังคับเบา', en: 'The aircraft is less stable with light controls' },
            { th: 'แก้ spin ไม่ได้เลย', en: 'Spin recovery becomes impossible' },
            { th: 'ไม่มีผลใด ๆ', en: 'It has no effect' },
          ],
          answer: 0,
          why: { th: 'CG หน้าทำให้หัวหนัก หางต้องกดลงมากขึ้น ปีกต้องสร้างแรงยกเพิ่ม ความเร็ว stall จึงสูงขึ้น ส่วน B และ C เป็นอาการของ CG หลังเกิน', en: 'A forward CG makes the nose heavy; the tail must push down harder, so the wing carries more load and stalls at a higher speed. B and C describe an aft CG.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'เวลาโจทย์ให้ตาราง ให้ทำ 3 คอลัมน์: น้ำหนัก | แขน | โมเมนต์ แล้วบวกคอลัมน์น้ำหนักกับโมเมนต์ CG คือผลหาร ข้อสอบมักใส่ตัวเลือกที่ได้จากการเฉลี่ยแขนตรง ๆ ซึ่งผิด',
            en: 'For a loading table, write three columns: weight | arm | moment, add up weights and moments, divide. Distractors often come from simply averaging the arms, which is wrong.',
          },
        },
      ],
    },

    // ─── Weather theory ──────────────────────────────────────────────────────
    {
      id: 'weather-theory',
      title: { th: 'อุตุนิยมวิทยาการบิน', en: 'Aviation weather theory' },
      summary: {
        th: 'บรรยากาศมาตรฐาน (ISA) ความกดอากาศสูง-ต่ำ แนวปะทะ เสถียรภาพ ฐานเมฆ พายุฝนฟ้าคะนอง น้ำแข็งเกาะ virga และ jet stream',
        en: 'The standard atmosphere (ISA), highs and lows, fronts, stability, cloud base, thunderstorms, icing, virga and the jet stream.',
      },
      minutes: 15,
      weight: { th: 'GK 2025: wind shear, dew point, tropopause, ชื่อพายุ', en: 'GK 2025: wind shear, dew point, tropopause, storm names' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**ISA (International Standard Atmosphere):** ที่ระดับน้ำทะเล 15°C ความดัน 1013.25 hPa และอุณหภูมิลด 2°C ทุก 1,000 ft จนถึง tropopause (~36,000 ft, −56.5°C)\n\n**ความกดอากาศสูง (High):** อากาศจมตัว ฟ้าโปร่ง ซีกโลกเหนือลมหมุนตามเข็มนาฬิกา\n**ความกดอากาศต่ำ (Low):** อากาศยกตัว เมฆและฝน ซีกโลกเหนือหมุนทวนเข็ม\n\n**แนวปะทะอากาศเย็น (cold front):** ชัน เกิดเมฆ cumulonimbus ลมกระโชก ฝนหนักแต่ผ่านเร็ว\n**แนวปะทะอากาศอุ่น (warm front):** ลาดเอียง เมฆแผ่น (stratus) ฝนตกเป็นบริเวณกว้างและนาน',
            en: '**ISA (International Standard Atmosphere):** at sea level 15°C and 1013.25 hPa, cooling 2°C per 1,000 ft up to the tropopause (~36,000 ft, −56.5°C).\n\n**High pressure:** sinking air, clear skies; winds turn clockwise in the northern hemisphere.\n**Low pressure:** rising air, cloud and rain; anticlockwise in the northern hemisphere.\n\n**Cold front:** steep, cumulonimbus, gusts, heavy but short-lived rain.\n**Warm front:** gentle slope, layered stratus, widespread and long-lasting rain.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'lapse rate', th: 'อัตราอุณหภูมิลดตามความสูง' },
            { en: 'dew point', th: 'จุดน้ำค้าง (อุณหภูมิที่อากาศอิ่มตัว)' },
            { en: 'stable / unstable air', th: 'อากาศเสถียร / ไม่เสถียร' },
            { en: 'wind shear / microburst', th: 'ลมเฉือน / ลมกดลงรุนแรงเฉพาะที่' },
            { en: 'icing', th: 'น้ำแข็งเกาะ' },
            { en: 'virga', th: 'ฝนที่ระเหยก่อนถึงพื้น' },
            { en: 'jet stream', th: 'กระแสลมกรดระดับสูง (ใกล้ tropopause)' },
            { en: 'tropopause', th: 'รอยต่อระหว่าง troposphere กับ stratosphere' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-lapse',
          params: { t: 30, td: 20, env: 2 },
          caption: { th: 'ก้อนอากาศยกตัวเย็นลง 3°C/1,000 ft จนถึงจุดน้ำค้างแล้วเกิดเมฆ ตั้งอัตราลดของอากาศรอบข้างเกิน 3 อากาศจะไม่เสถียร ก้อนอากาศอุ่นกว่ารอบข้างและลอยขึ้นต่อ', en: 'A rising parcel cools 3°C per 1,000 ft until it reaches the dew point and forms cloud. Set the environment\'s lapse rate above 3 and the air is unstable: the parcel stays warmer than its surroundings and keeps rising.' },
        },
        {
          kind: 'formula',
          expr: 'Cloud base ≈ (T − T_d) ÷ 2.5 × 1000 ft   ·   T_ISA = 15 − 2 × ({ft} ÷ 1000)',
          vars: [
            { sym: 'T − T_d', meaning: { th: 'ผลต่างอุณหภูมิกับจุดน้ำค้าง (dew point spread)', en: 'dew point spread' } },
          ],
        },
        {
          kind: 'list',
          title: { th: 'พายุฝนฟ้าคะนอง (Thunderstorm)', en: 'Thunderstorms' },
          items: [
            { th: 'ต้องมี 3 อย่าง: **อากาศไม่เสถียร** แรงยกตัว (lifting) และความชื้นสูง', en: 'Needs three things: **unstable air**, a lifting force and high moisture.' },
            { th: '**Cumulus stage:** มีแต่กระแสลมขึ้น (updraft)', en: '**Cumulus stage:** updrafts only.' },
            { th: '**Mature stage:** ลมขึ้นและลมลงพร้อมกัน ฝนตก ลูกเห็บ อันตรายที่สุด', en: '**Mature stage:** updrafts and downdrafts together, rain and hail. The most dangerous.' },
            { th: '**Dissipating stage:** เหลือแต่ลมลง พายุอ่อนตัว', en: '**Dissipating stage:** downdrafts dominate and the storm dies.' },
            { th: 'อันตรายตอนขึ้นลง: **wind shear** และ microburst เปลี่ยนความเร็วลมกะทันหันใกล้พื้น', en: 'Biggest take-off/landing threat: **wind shear** and microbursts, sudden wind changes near the ground.' },
          ],
        },
        {
          kind: 'list',
          title: { th: 'น้ำแข็งเกาะ, virga, jet stream', en: 'Icing, virga, jet stream' },
          items: [
            { th: '**Icing:** ต้องมีความชื้นที่มองเห็นได้ (เมฆ ฝน) และผิวเครื่องอยู่ที่ 0°C หรือต่ำกว่า ฝนเยือกแข็ง (freezing rain) อันตรายที่สุด เกิดน้ำแข็งใส (clear ice)', en: '**Icing:** visible moisture (cloud, rain) plus a surface at or below 0°C. Freezing rain is the worst, building clear ice.' },
            { th: '**Virga:** ฝนที่ตกจากฐานเมฆแต่ระเหยก่อนถึงพื้น เป็นสัญญาณของลมลงแรงได้', en: '**Virga:** rain falling from the cloud base but evaporating before reaching the ground; can signal strong downdrafts.' },
            { th: '**Jet stream:** ลมแรงใกล้ tropopause ในซีกโลกเหนือเลื่อนลงใต้และแรงขึ้นในฤดูหนาว เลื่อนขึ้นเหนือในฤดูร้อน', en: '**Jet stream:** strong winds near the tropopause; in the northern hemisphere it moves south and strengthens in winter, north in summer.' },
          ],
        },
        {
          kind: 'example',
          q: { th: 'อุณหภูมิผิวพื้น 28°C จุดน้ำค้าง 18°C ฐานเมฆคิวมูลัสประมาณเท่าใด', en: 'The surface temperature is 28°C and the dew point is 18°C. Estimate the base of cumulus cloud.' },
          choices: ['2,500 ft', '4,000 ft', '5,000 ft', '10,000 ft', none],
          answer: 1,
          steps: [
            { th: 'dew point spread `28 − 18 = 10 °C`', en: 'Dew point spread `28 − 18 = 10 °C`.' },
            { th: '`10 ÷ 2.5 × 1,000 = 4,000 ft` ตอบ B', en: '`10 ÷ 2.5 × 1,000 = 4,000 ft`. Answer B.' },
          ],
          calc: { got: () => ((28 - 18) / 2.5) * 1000, want: 4000 },
        },
        {
          kind: 'example',
          q: { th: 'ที่ FL200 อุณหภูมิจริง −28°C ข้อใดถูกต้อง', en: 'At FL200 the actual temperature is −28°C. Which is true?' },
          choices: ['ISA +3°C', 'ISA −3°C', 'ISA −13°C', { th: 'เท่ากับ ISA', en: 'Equal to ISA' }, none],
          answer: 1,
          steps: [
            { th: 'ISA ที่ 20,000 ft: `15 − 2 × 20 = −25 °C`', en: 'ISA at 20,000 ft: `15 − 2 × 20 = −25 °C`.' },
            { th: 'จริง −28°C เย็นกว่า ISA 3°C = ISA −3 ตอบ B', en: 'Actual −28°C is 3°C colder: ISA −3. Answer B.' },
          ],
          calc: { got: () => -28 - (15 - 2 * 20), want: -3 },
        },
        {
          kind: 'check',
          q: { th: 'ข้อใดเกี่ยวกับจุดน้ำค้าง (dew point) ถูกต้อง', en: 'Which statement about dew point is correct?' },
          choices: [
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศได้', en: 'Dew point can equal the air temperature' },
            { th: 'จุดน้ำค้างสูงกว่าอุณหภูมิอากาศเสมอ', en: 'Dew point is always higher than the air temperature' },
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิไม่ได้', en: 'Dew point can never equal the air temperature' },
            { th: 'จุดน้ำค้างคงที่ 15°C', en: 'Dew point is fixed at 15°C' },
          ],
          answer: 0,
          why: { th: 'เมื่ออากาศอิ่มตัว (ความชื้นสัมพัทธ์ 100%) จุดน้ำค้างเท่ากับอุณหภูมิ จึงเกิดหมอกหรือเมฆ (SPTG 2025 ข้อ 83)', en: 'When the air is saturated (100% relative humidity) the dew point equals the temperature, and fog or cloud forms. (SPTG 2025 Q83.)' },
        },
        {
          kind: 'check',
          q: { th: 'บินจากบริเวณความกดอากาศสูงไปต่ำโดยไม่ตั้งค่า altimeter ใหม่ altimeter จะแสดงค่าอย่างไร', en: 'Flying from high to low pressure without resetting the altimeter, how will it read?' },
          choices: [
            { th: 'สูงกว่าความสูงจริง (เครื่องอยู่ต่ำกว่าที่คิด)', en: 'Higher than the true altitude (you are lower than you think)' },
            { th: 'ต่ำกว่าความสูงจริง', en: 'Lower than the true altitude' },
            { th: 'ถูกต้องเสมอ', en: 'Always correct' },
            { th: 'ค้างที่ศูนย์', en: 'Stuck at zero' },
          ],
          answer: 0,
          why: { th: 'จำว่า "High to low, look out below" ความดันภายนอกลดลง altimeter คิดว่าสูงขึ้น ทั้งที่เครื่องอยู่ต่ำกว่าที่แสดง', en: 'Remember "High to low, look out below": outside pressure falls, the altimeter thinks you climbed, but you are actually lower than it shows.' },
        },
        { kind: 'see', to: 'tang/gk/weather', label: { th: 'บรรยากาศและสภาพอากาศใน Tang', en: 'Atmosphere and weather in Tang' } },
      ],
    },

    // ─── Airspace ────────────────────────────────────────────────────────────
    {
      id: 'airspace',
      title: { th: 'ห้วงอากาศ (Airspace)', en: 'Airspace' },
      summary: {
        th: 'ห้วงอากาศควบคุมและไม่ควบคุม ประเภท A–G ตาม ICAO พื้นที่ห้าม จำกัด และอันตราย และการเปลี่ยนค่า altimeter ที่ transition level',
        en: 'Controlled and uncontrolled airspace, ICAO classes A–G, prohibited, restricted and danger areas, and the altimeter change at the transition level.',
      },
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ห้วงอากาศแบ่งเป็น **ควบคุม (controlled)** ที่มีบริการควบคุมจราจรทางอากาศ (ATC) และ **ไม่ควบคุม (uncontrolled)** ตามมาตรฐาน ICAO มี 7 ประเภท A ถึง G ยิ่งใกล้ A ยิ่งควบคุมเข้ม\n\nนอกจากนั้นมี **พื้นที่ใช้เฉพาะ (special use airspace):** พื้นที่ห้ามบิน (Prohibited, P) พื้นที่จำกัด (Restricted, R) และพื้นที่อันตราย (Danger, D) ในประเทศไทยใช้รหัสนำหน้า VTP, VTR, VTD\n\n**Altimeter:** ต่ำกว่า transition altitude ใช้ **QNH** (อ่านความสูงเหนือระดับน้ำทะเล) สูงกว่า transition level ตั้ง **1013.25 hPa (standard)** แล้วบอกความสูงเป็น Flight Level ค่า transition ต่างกันแต่ละประเทศ',
            en: 'Airspace is either **controlled**, with an air traffic control service, or **uncontrolled**. ICAO defines seven classes, A to G; the closer to A, the tighter the control.\n\nThere is also **special use airspace:** prohibited (P), restricted (R) and danger (D) areas. Thailand prefixes them VTP, VTR and VTD.\n\n**Altimeter:** below the transition altitude, set **QNH** (altitude above mean sea level); above the transition level, set **1013.25 hPa (standard)** and fly flight levels. Transition values differ by country.',
          },
        },
        {
          kind: 'figure',
          id: 'tut-airspace',
          caption: { th: 'ภาพตัดขวางแบบย่อ กดเลือกแต่ละประเภทเพื่อดูกฎ (การจัดวางจริงต่างกันในแต่ละประเทศ)', en: 'A simplified cross-section. Pick a class to see its rules. (Real layouts vary by country.)' },
        },
        {
          kind: 'table',
          caption: { th: 'สรุปตาม ICAO', en: 'ICAO summary' },
          head: [{ th: 'ประเภท', en: 'Class' }, 'IFR', 'VFR', { th: 'ต้องขอ clearance', en: 'Clearance' }, { th: 'ATC แยกเครื่อง', en: 'ATC separates' }],
          rows: [
            ['A', '✓', '✗', { th: 'ทุกลำ', en: 'All' }, { th: 'ทุกลำ', en: 'Everyone' }],
            ['B', '✓', '✓', { th: 'ทุกลำ', en: 'All' }, { th: 'ทุกลำ', en: 'Everyone' }],
            ['C', '✓', '✓', { th: 'ทุกลำ', en: 'All' }, { th: 'IFR จาก IFR และ VFR', en: 'IFR from IFR and VFR' }],
            ['D', '✓', '✓', { th: 'ทุกลำ', en: 'All' }, { th: 'IFR จาก IFR', en: 'IFR from IFR' }],
            ['E', '✓', '✓', { th: 'IFR เท่านั้น', en: 'IFR only' }, { th: 'IFR จาก IFR', en: 'IFR from IFR' }],
            ['G', '✓', '✓', { th: 'ไม่ต้อง', en: 'None' }, { th: 'ไม่แยก (มีแค่ FIS)', en: 'None (FIS only)' }],
          ],
        },
        {
          kind: 'example',
          q: { th: 'ห้วงอากาศประเภทใดไม่อนุญาตให้บินแบบ VFR', en: 'In which class of airspace are VFR flights not permitted?' },
          choices: ['Class A', 'Class C', 'Class E', 'Class G', none],
          answer: 0,
          steps: [{ th: 'Class A รับเฉพาะ IFR และทุกลำได้รับการแยกจาก ATC ตอบ A', en: 'Class A accepts IFR only, and ATC separates everyone. Answer A.' }],
        },
        {
          kind: 'check',
          q: { th: 'ขณะร่อนลง นักบินเปลี่ยนค่า altimeter จาก 1013 hPa เป็น QNH ที่ใด', en: 'When descending, where does the pilot change the altimeter from 1013 hPa to QNH?' },
          choices: [
            { th: 'ที่ transition level', en: 'At the transition level' },
            { th: 'ที่ระดับ 1,000 ft เหนือสนาม', en: 'At 1,000 ft above the airfield' },
            { th: 'หลังแตะพื้น', en: 'After touchdown' },
            { th: 'ที่ tropopause', en: 'At the tropopause' },
          ],
          answer: 0,
          why: { th: 'ไต่ขึ้นเปลี่ยนเป็น standard ที่ transition altitude ร่อนลงเปลี่ยนกลับเป็น QNH ที่ transition level (ข้อสอบข้อเขียน TG เคยถาม)', en: 'Climbing, switch to standard at the transition altitude; descending, switch back to QNH at the transition level. (Asked in a TG written exam.)' },
        },
        {
          kind: 'check',
          q: { th: 'ห้วงอากาศที่ห้ามอากาศยานบินผ่านโดยเด็ดขาดเรียกว่าอะไร', en: 'What is airspace in which flight is forbidden called?' },
          choices: ['Prohibited area', 'Restricted area', 'Danger area', 'Class G'],
          answer: 0,
          why: { th: 'Prohibited = ห้ามเด็ดขาด, Restricted = จำกัดตามเงื่อนไข, Danger = อาจมีกิจกรรมอันตราย ให้ระวัง', en: 'Prohibited = forbidden; Restricted = allowed only under conditions; Danger = hazardous activity may be going on.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'จำง่าย ๆ: **A = All IFR**, G = **Go** (ไม่ควบคุม) ส่วน B, C, D ไล่ระดับความเข้มลงมา และ E คือ "ควบคุมเฉพาะ IFR"',
            en: 'Easy hook: **A = All IFR**, G = **Go** (uncontrolled); B, C, D step down in strictness, and E is "controlled for IFR only".',
          },
        },
      ],
    },

    // ─── Stability ───────────────────────────────────────────────────────────
    {
      id: 'stability',
      title: { th: 'เสถียรภาพและการแกว่งของเครื่องบิน', en: 'Stability and aircraft modes' },
      summary: {
        th: 'เสถียรภาพสถิตกับพลวัต สามแกนของเสถียรภาพ และโหมดการแกว่ง: phugoid, short period, Dutch roll, spiral',
        en: 'Static versus dynamic stability, stability about the three axes, and the motion modes: phugoid, short period, Dutch roll, spiral.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**เสถียรภาพสถิต (static stability):** แนวโน้ม "ทันที" หลังถูกรบกวน ถ้าพยายามกลับท่าเดิม = บวก (positive) ค้างท่าใหม่ = เป็นกลาง (neutral) ยิ่งห่างออกไป = ลบ (negative)\n\n**เสถียรภาพพลวัต (dynamic stability):** สิ่งที่เกิด "ตามเวลา" เช่น แกว่งแล้วค่อย ๆ หยุด (damped) = เสถียร แกว่งเท่าเดิมตลอด = เป็นกลาง แกว่งแรงขึ้น = ไม่เสถียร\n\n- **ตามยาว (pitch):** CG อยู่หน้าจุดศูนย์กลางแรงยก และมีแพนหางระดับ\n- **ด้านข้าง (roll):** มุมยกปีก (dihedral) ปีกลู่หลัง (sweepback) ปีกสูง\n- **ทิศทาง (yaw):** แพนหางดิ่ง (vertical fin) ทำหน้าที่เหมือนหางลูกดอก',
            en: '**Static stability:** the *initial* tendency after a disturbance. Heads back = positive; stays in the new attitude = neutral; moves further away = negative.\n\n**Dynamic stability:** what happens *over time*. Oscillations that die out = stable; that stay the same = neutral; that grow = unstable.\n\n- **Longitudinal (pitch):** CG ahead of the centre of lift, plus the horizontal tail.\n- **Lateral (roll):** dihedral, sweepback, high wing.\n- **Directional (yaw):** the vertical fin, working like a dart\'s flights.',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'positive / neutral / negative stability', th: 'เสถียรภาพบวก / เป็นกลาง / ลบ' },
            { en: 'damping', th: 'การหน่วง (ทำให้การแกว่งค่อย ๆ หยุด)' },
            { en: 'dihedral', th: 'มุมยกปีก (ปลายปีกสูงกว่าโคน)' },
            { en: 'phugoid', th: 'การแกว่งคาบยาว แลกความสูงกับความเร็ว' },
            { en: 'Dutch roll', th: 'การหันหัวและม้วนสลับกัน' },
            { en: 'yaw damper', th: 'ระบบหน่วงการหันหัวอัตโนมัติ' },
          ],
        },
        {
          kind: 'figure',
          id: 'tut-stability',
          caption: { th: 'เลือกโหมดแล้วลดการหน่วงเป็นศูนย์ การแกว่งจะไม่หยุด (dynamic neutral) ลองโหมด Spiral ที่ไม่แกว่งแต่ค่อย ๆ เอียงมากขึ้น', en: 'Pick a mode and set damping to zero: the oscillation never stops (dynamically neutral). Try Spiral: no oscillation, just a slowly growing bank.' },
        },
        {
          kind: 'table',
          head: [{ th: 'โหมด', en: 'Mode' }, { th: 'แกน', en: 'Axis' }, { th: 'ลักษณะ', en: 'What it looks like' }],
          rows: [
            ['Phugoid', { th: 'ตามยาว', en: 'Longitudinal' }, { th: 'ขึ้นลงช้า ๆ แลกความสูงกับความเร็ว คาบหลายสิบวินาที หน่วงน้อย', en: 'Slow climb/dive swapping height for speed; tens of seconds; lightly damped' }],
            ['Short period', { th: 'ตามยาว', en: 'Longitudinal' }, { th: 'ก้มเงยเร็ว ไม่กี่วินาที หน่วงมาก', en: 'Quick pitch bobbing; a few seconds; heavily damped' }],
            ['Dutch roll', { th: 'ด้านข้าง + ทิศทาง', en: 'Lateral + directional' }, { th: 'หันหัวและม้วนสลับ ปลายปีกวาดเป็นเลข 8', en: 'Yaw and roll alternate; wingtips trace a figure eight' }],
            ['Spiral', { th: 'ด้านข้าง', en: 'Lateral' }, { th: 'มุมเอียงเพิ่มช้า ๆ ไม่แกว่ง', en: 'Bank slowly grows, no oscillation' }],
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'เครื่องบินถูกลมกระโชกทำให้หัวเงย แล้วหัวกลับลงมาทันทีจนแกว่งขึ้นลงเล็กน้อยและหยุดนิ่งในที่สุด เครื่องบินลำนี้มีเสถียรภาพแบบใด',
            en: 'A gust pitches an aircraft nose-up. The nose immediately starts back down, overshoots slightly a few times, and finally settles. What stability does it show?',
          },
          choices: [
            { th: 'สถิตบวก และพลวัตบวก', en: 'Positive static and positive dynamic' },
            { th: 'สถิตบวก แต่พลวัตลบ', en: 'Positive static but negative dynamic' },
            { th: 'สถิตเป็นกลาง', en: 'Neutral static' },
            { th: 'สถิตลบ', en: 'Negative static' },
          ],
          answer: 0,
          steps: [
            { th: 'หัวพยายามกลับทันที = สถิตบวก', en: 'It heads back straight away: positive static stability.' },
            { th: 'แกว่งแล้วค่อย ๆ หยุด = พลวัตบวก ตอบ A', en: 'The oscillation dies out: positive dynamic stability. Answer A.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'โหมดใดเป็นการหันหัวและม้วนสลับกัน ซึ่งเครื่องบินโดยสารใช้ yaw damper แก้', en: 'Which mode is an alternating yaw-and-roll motion that airliners suppress with a yaw damper?' },
          choices: ['Dutch roll', 'Phugoid', 'Short period', 'Spiral'],
          answer: 0,
          why: { th: 'Dutch roll มักเกิดกับปีกลู่หลัง yaw damper สั่ง rudder ขยับเล็ก ๆ เพื่อหน่วงการแกว่ง', en: 'Dutch roll is common with swept wings; the yaw damper makes small rudder inputs to damp it.' },
        },
        {
          kind: 'check',
          q: { th: 'ลักษณะใดช่วยเพิ่มเสถียรภาพด้านข้าง (lateral stability) ได้มากที่สุด', en: 'Which feature contributes most to lateral (roll) stability?' },
          choices: [
            { th: 'มุมยกปีก (dihedral)', en: 'Wing dihedral' },
            { th: 'แพนหางระดับใหญ่ขึ้น', en: 'A larger horizontal tail' },
            { th: 'CG อยู่หลังมาก', en: 'An aft CG' },
            { th: 'เครื่องยนต์แรงขึ้น', en: 'More engine power' },
          ],
          answer: 0,
          why: { th: 'เมื่อเครื่องเอียงและไถลข้าง ปีกข้างที่ต่ำจะได้มุมปะทะมากกว่าเพราะ dihedral จึงยกกลับขึ้นมา', en: 'When the aircraft banks and sideslips, dihedral gives the lower wing a larger angle of attack, so it lifts back up.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'เสถียรมากไม่ได้ดีเสมอ เครื่องที่เสถียรมากจะบังคับเลี้ยวยาก เครื่องบินขับไล่จึงออกแบบให้เสถียรน้อย (relaxed stability) แล้วใช้คอมพิวเตอร์ fly-by-wire ช่วยคุม',
            en: 'More stability is not always better: a very stable aircraft is sluggish to manoeuvre. Fighters are built with relaxed stability and rely on fly-by-wire computers to stay controllable.',
          },
        },
      ],
    },
  ],
};
