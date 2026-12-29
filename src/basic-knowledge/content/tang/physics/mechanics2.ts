import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g, rad } from './groups';

// Tang · Physics · Mechanics II: Schaum's College Physics ch. 6–11, one lesson
// per chapter in book order. Explanations, examples and quiz questions are
// written fresh for this site; the book only sets what must be covered.
// g = 9.8 m/s² unless a question says otherwise (the 2025 paper used g = 10,
// so the examples taken from it keep g = 10 and say so).

// ─── Ch. 6 · Work, energy and power ──────────────────────────────────────────

const energy: Lesson = {
  id: 'energy',
  title: { th: 'งาน พลังงาน และกำลัง', en: 'Work, energy and power' },
  summary: {
    th: 'งาน W = Fs cosθ หน่วยจูล พลังงานจลน์ ½mv² พลังงานศักย์โน้มถ่วง mgh ทฤษฎีบทงาน–พลังงาน กฎอนุรักษ์พลังงาน กำลัง P = W/t = Fv แรงม้า และกิโลวัตต์-ชั่วโมง',
    en: 'Work W = Fs cosθ in joules, kinetic energy ½mv², gravitational potential energy mgh, the work–energy theorem, conservation of energy, power P = W/t = Fv, horsepower and the kilowatt-hour.',
  },
  minutes: 30,
  weight: { th: 'ข้อสอบ 2025: 2–3 ข้อ (Q41, Q43)', en: '2025 paper: 2–3 questions (Q41, Q43)' },
  group: PHY.mechanics,
  ref: SCHAUM(6),
  covers: ['S6:work', 'S6:unit-of-work', 'S6:energy', 'S6:kinetic-energy', 'S6:gravitational-potential-energy', 'S6:work-energy-theorem', 'S6:conservation-of-energy', 'S6:power', 'S6:kilowatt-hour'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Work (W)', th: 'งาน', note: { th: 'ปริมาณสเกลาร์ หน่วยจูล (J)', en: 'a scalar, in joules (J)' } },
        { en: 'Displacement', th: 'การกระจัด' },
        { en: 'Joule (J) = newton-metre (N·m)', th: 'จูล = นิวตัน-เมตร' },
        { en: 'Energy', th: 'พลังงาน', note: { th: 'ความสามารถในการทำงาน หน่วยเดียวกับงาน', en: 'the ability to do work, same unit as work' } },
        { en: 'Kinetic energy (KE)', th: 'พลังงานจลน์' },
        { en: 'Gravitational potential energy (PE)', th: 'พลังงานศักย์โน้มถ่วง' },
        { en: 'Reference (zero) level', th: 'ระดับอ้างอิง (ระดับศูนย์)' },
        { en: 'Work–energy theorem', th: 'ทฤษฎีบทงาน–พลังงาน' },
        { en: 'Conservation of energy', th: 'กฎอนุรักษ์พลังงาน' },
        { en: 'Conservative / non-conservative force', th: 'แรงอนุรักษ์ / แรงไม่อนุรักษ์', note: { th: 'แรงเสียดทาน แรงต้านอากาศ แรงเบรก = ไม่อนุรักษ์', en: 'friction, air drag and brakes are non-conservative' } },
        { en: 'Power (P)', th: 'กำลัง', note: { th: 'อัตราการทำงาน หน่วยวัตต์ (W = J/s)', en: 'rate of doing work, in watts (W = J/s)' } },
        { en: 'Horsepower (hp)', th: 'แรงม้า', note: { th: '1 hp = 746 W', en: '1 hp = 746 W' } },
        { en: 'Kilowatt-hour (kW·h)', th: 'กิโลวัตต์-ชั่วโมง (หน่วย)', note: { th: 'หน่วยของพลังงาน ไม่ใช่กำลัง', en: 'a unit of energy, not of power' } },
      ],
    },

    { kind: 'heading', text: { th: '1. งาน (Work)', en: '1. Work' } },
    {
      kind: 'text',
      body: {
        th: 'ในฟิสิกส์ **งาน** เกิดขึ้นเมื่อแรงกระทำต่อวัตถุ **และ** จุดที่แรงกระทำเคลื่อนที่ไปด้วย งานคือผลคูณของ **ส่วนประกอบของแรงในทิศการกระจัด** กับขนาดการกระจัด ส่วนของแรงที่ตั้งฉากกับการเคลื่อนที่ไม่ทำงานเลย\n\nเครื่องหมายของงานบอกว่าแรงนั้นให้หรือดึงพลังงาน:\n\n- `θ = 0°` แรงไปทางเดียวกับการเคลื่อนที่: `W = Fs` (บวก)\n- `θ = 90°` แรงตั้งฉาก เช่น แรงปฏิกิริยาตั้งฉาก (Normal force) ตอนเลื่อนกล่องบนพื้นราบ หรือแรงตึงเชือกของลูกตุ้ม: `W = 0`\n- `θ = 180°` แรงสวนทาง เช่น แรงเสียดทาน: `W = −Fs` (ลบ แรงนี้ดึงพลังงานออก)\n\nงานของแรงเสียดทานคิดจาก **ระยะทางตามเส้นทางจริง** ไม่ใช่การกระจัด ลากกล่องไปแล้วลากกลับมาที่เดิม การกระจัดเป็นศูนย์ แต่ต้องเสียงานสู้แรงเสียดทานทั้งไปและกลับ และถ้าถือกระเป๋านิ่ง ๆ อยู่กับที่ แม้จะเมื่อย แต่งานทางฟิสิกส์เป็นศูนย์ เพราะไม่มีการกระจัด',
        en: 'In physics, **work** is done when a force acts on an object **and** its point of application moves. Work is the **component of the force along the displacement** times the size of the displacement. The part of the force perpendicular to the motion does no work at all.\n\nThe sign of the work says whether the force gives or takes energy:\n\n- `θ = 0°`, the force points along the motion: `W = Fs` (positive)\n- `θ = 90°`, the force is perpendicular, such as the normal force on a box sliding on a level floor or the string tension on a pendulum bob: `W = 0`\n- `θ = 180°`, the force opposes the motion, such as friction: `W = −Fs` (negative, the force takes energy away)\n\nFriction work uses the **length of the actual path**, not the displacement. Drag a box out and back to where it started: the displacement is zero, but you did work against friction both ways. Holding a suitcase still is tiring, yet the physics work is zero because nothing moves.',
      },
    },
    {
      kind: 'text',
      body: {
        th: '**หลายแรงกระทำพร้อมกัน:** คิดงานของแต่ละแรงแยกกัน แต่ละแรงใช้มุมของตัวเองเทียบกับการกระจัด เช่น กล่องถูกดันขึ้นพื้นเอียง 30° ด้วยแรงแนวราบ F แรงนี้ทำงาน `F cos30° × s` (เพราะแรงแนวราบทำมุม 30° กับแนวพื้นเอียง) แรงปฏิกิริยาตั้งฉากกับพื้นเอียงทำงานศูนย์ และแรงที่ขนานพื้นเอียงทำงาน `F × s` เต็ม ๆ งานสุทธิคือผลรวมเชิงพีชคณิต (มีเครื่องหมาย) ของงานทุกแรง\n\n**ยกขึ้นกับวางลง:** ยกมวล m ขึ้นสูง h ด้วยความเร็วคงที่ แรงที่มือออก (= mg ชี้ขึ้น) ทำงาน `+mgh` ส่วนแรงโน้มถ่วงทำงาน `−mgh` ถ้า **ค่อย ๆ วางลง** ระยะ h กลับกันหมด: แรงที่มือพยุง (ชี้ขึ้น แต่เคลื่อนลง θ = 180°) ทำงาน `−mgh` และแรงโน้มถ่วงทำงาน `+mgh`',
        en: '**Several forces at once:** find the work of each force separately, each with its own angle to the displacement. A box pushed up a 30° incline by a horizontal force F: that force does `F cos30° × s` (a horizontal force makes 30° with the slope), the normal force does zero, and a force parallel to the slope does the full `F × s`. The net work is the signed sum of them all.\n\n**Lifting and lowering:** lift a mass m up h at constant speed and your hand’s force (mg, upward) does `+mgh` while gravity does `−mgh`. **Lower it gently** through h and everything flips: the supporting force (upward, while the motion is down, θ = 180°) does `−mgh` and gravity does `+mgh`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'งานของแรงคงที่', en: 'Work done by a constant force' },
      expr: 'W = F · s · cosθ',
      vars: [
        { sym: 'F', meaning: { th: 'ขนาดของแรง (N)', en: 'size of the force (N)' } },
        { sym: 's', meaning: { th: 'ขนาดของการกระจัด (m)', en: 'size of the displacement (m)' } },
        { sym: 'θ', meaning: { th: 'มุมระหว่างเวกเตอร์แรงกับเวกเตอร์การกระจัด', en: 'angle between the force and the displacement vectors' } },
        { sym: 'W', meaning: { th: 'งาน (J) เป็นสเกลาร์ อาจเป็นบวก ศูนย์ หรือลบ', en: 'work (J), a scalar that can be positive, zero or negative' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pm2-work',
      params: { force: 600, angle: 25, s: 40 },
      caption: {
        th: 'ค่าเริ่มต้นคือรถลากกระเป๋าในตัวอย่างข้อแรก ลองเลื่อนมุมไป 90° งานเป็นศูนย์ และเกิน 90° งานติดลบ เส้นประสีส้มคือ F cosθ ส่วนที่ทำงานจริง',
        en: 'It starts at the baggage-tug example below. Slide the angle to 90°: the work is zero; past 90° it turns negative. The dashed orange arrow is F cosθ, the part that really does work.',
      },
    },

    { kind: 'heading', text: { th: '2. หน่วยของงาน (Unit of work)', en: '2. The unit of work' } },
    {
      kind: 'text',
      body: {
        th: 'หน่วย SI ของงานคือ **นิวตัน-เมตร** เรียกว่า **จูล (joule, J)** งาน 1 J คือแรง 1 N ดันวัตถุไปได้ 1 m ในทิศของแรง เมื่อแตกหน่วยจะได้ `1 J = 1 N·m = 1 kg·m²/s²`\n\nหน่วยอื่นที่อาจเจอ: เอิร์ก (erg) `{1 erg = 10⁻⁷ J}` และฟุต-ปอนด์ (ft·lb) `1 ft·lb = 1.355 J`\n\nระวัง: N·m ของงานกับ N·m ของทอร์ก (Torque) หน้าตาเหมือนกัน แต่ทอร์กไม่เรียกว่าจูล',
        en: 'The SI unit of work is the **newton-metre**, called the **joule (J)**. One joule is the work done when a 1 N force moves an object 1 m along the force. Broken down, `1 J = 1 N·m = 1 kg·m²/s²`.\n\nOther units you may meet: the erg, `{1 erg = 10⁻⁷ J}`, and the foot-pound, `1 ft·lb = 1.355 J`.\n\nCareful: the N·m of work looks like the N·m of torque, but torque is never called a joule.',
      },
    },
    { kind: 'formula', label: { th: 'นิยามของจูล', en: 'Definition of the joule' }, expr: '1 J = 1 N · 1 m = 1 kg·m²/s²' },

    { kind: 'heading', text: { th: '3. พลังงาน (Energy)', en: '3. Energy' } },
    {
      kind: 'text',
      body: {
        th: '**พลังงาน** คือความสามารถในการทำงาน เมื่อแรงทำงานกับวัตถุ วัตถุ **ได้รับ** พลังงานเท่ากับงานนั้นพอดี และเมื่อวัตถุทำงานกับสิ่งอื่น วัตถุ **เสีย** พลังงานเท่ากับงานที่ทำ งานจึงเป็น "การส่งต่อพลังงาน" ด้วยแรง\n\nพลังงานเป็นสเกลาร์ หน่วยจูลเหมือนงาน ในบทนี้มีพลังงานกลสองแบบหลัก: พลังงานจลน์ (จากการเคลื่อนที่) และพลังงานศักย์โน้มถ่วง (จากตำแหน่งในสนามโน้มถ่วง) ส่วนพลังงานในสปริงอยู่ในบทที่ 11',
        en: '**Energy** is the ability to do work. When a force does work on an object, the object **gains** exactly that much energy; when the object does work on something else, it **loses** that much. Work is the transfer of energy by a force.\n\nEnergy is a scalar measured in joules, like work. This chapter uses two kinds of mechanical energy: kinetic energy (from motion) and gravitational potential energy (from position in a gravity field). Spring energy comes in chapter 11.',
      },
    },

    { kind: 'heading', text: { th: '4. พลังงานจลน์ (Kinetic energy)', en: '4. Kinetic energy' } },
    {
      kind: 'text',
      body: {
        th: 'วัตถุที่เคลื่อนที่มีพลังงานจลน์ เพราะถ้าจะทำให้มันหยุด ต้องมีแรงทำงานกับมัน (ตัวอย่าง: เบรกต้องทำงานเพื่อหยุดรถ) KE แปรตาม **ความเร็วยกกำลังสอง** ความเร็วเป็น 2 เท่า KE เป็น 4 เท่า ความเร็วเป็น 3 เท่า KE เป็น 9 เท่า นี่คือเหตุผลที่ระยะเบรกเพิ่มเร็วมากเมื่อขับเร็วขึ้น KE ไม่มีทิศทางและไม่ติดลบ',
        en: 'A moving object has kinetic energy because stopping it takes work (the brakes must do work to stop a car). KE grows with the **square of the speed**: twice the speed, four times the KE; three times the speed, nine times. That is why stopping distance climbs so fast at higher speeds. KE has no direction and is never negative.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานจลน์ของการเลื่อนที่', en: 'Translational kinetic energy' },
      expr: 'KE = ½ m v²',
      vars: [
        { sym: 'm', meaning: { th: 'มวล (kg)', en: 'mass (kg)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็ว (m/s)', en: 'speed (m/s)' } },
        { sym: 'KE', meaning: { th: 'จูล (J) เมื่อใช้ kg และ m/s', en: 'in joules (J) when m is in kg and v in m/s' } },
      ],
    },

    { kind: 'heading', text: { th: '5. พลังงานศักย์โน้มถ่วง (Gravitational potential energy)', en: '5. Gravitational potential energy' } },
    {
      kind: 'text',
      body: {
        th: 'วัตถุมวล m ที่อยู่สูง h เหนือระดับอ้างอิง ถ้าตกลงมาแรงโน้มถ่วง mg จะทำงานได้ mgh วัตถุนั้นจึง "เก็บ" พลังงานไว้ mgh\n\n**ระดับอ้างอิง (ระดับศูนย์) เลือกที่ไหนก็ได้** เช่น พื้น หรือพื้นโต๊ะ เพราะสิ่งที่มีความหมายคือ **การเปลี่ยนแปลง** `ΔPE = mg(h_f − h_i)` ซึ่งไม่ขึ้นกับว่าเลือกศูนย์ไว้ที่ใด และไม่ขึ้นกับเส้นทาง: เดินบันไดหรือขึ้นลิฟต์ไปชั้นเดียวกัน PE เพิ่มเท่ากัน ใช้แค่ **ความสูงในแนวดิ่ง** ไม่ใช่ระยะทางตามพื้นเอียง\n\nงานที่ต้องทำ "สู้แรงโน้มถ่วง" เมื่อยกของขึ้นด้วยความเร็วคงที่คือ mgh เท่ากับ PE ที่เพิ่มขึ้น',
        en: 'A mass m held a height h above a reference level could fall and let gravity mg do work mgh, so it stores energy mgh.\n\n**The reference (zero) level can be anywhere**, the floor or a tabletop, because only the **change** `ΔPE = mg(h_f − h_i)` means anything, and it does not depend on where zero is. Nor does it depend on the path: taking the stairs or the lift to the same floor gives the same gain. Use the **vertical height** only, never the distance along a slope.\n\nThe work done "against gravity" to lift something at constant speed is mgh, equal to the PE gained.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานศักย์โน้มถ่วงและการเปลี่ยนแปลง', en: 'Gravitational PE and its change' },
      expr: 'PE = m g h      ΔPE = m g (h_f − h_i)',
      vars: [
        { sym: 'g', meaning: { th: 'ความเร่งโน้มถ่วง 9.8 m/s²', en: 'acceleration due to gravity, 9.8 m/s²' } },
        { sym: 'h', meaning: { th: 'ความสูงเหนือระดับอ้างอิง (m) วัดในแนวดิ่ง', en: 'height above the reference level (m), measured vertically' } },
        { sym: 'mg', meaning: { th: 'น้ำหนักของวัตถุ (N)', en: 'weight of the object (N)' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**ตัวอย่างเชิงแนวคิด:**\n\n- ยกบันไดหรือแผ่นหินที่นอนอยู่ให้ตั้งขึ้น งานที่ต้องใช้ = น้ำหนัก × ระยะที่ **จุดศูนย์ถ่วง (Center of gravity)** ยกขึ้น ไม่ใช่ความยาวทั้งหมด เช่น แผ่นหินสม่ำเสมอยาว L หนา d นอนราบแล้วตั้งขึ้นบนด้านแคบ จุดศูนย์ถ่วงขึ้นจาก d/2 ไปเป็น L/2 จึงยกขึ้น `(L − d)/2` ถ้ามีของติดที่ปลายด้วยก็บวกงานยกของชิ้นนั้น (น้ำหนักของ × ระยะที่มันยกขึ้น) เพิ่ม\n- งานสูบของเหลวขึ้นถัง: หามวลจาก ปริมาตร × ความหนาแน่น ก่อน (น้ำ 1 m³ = 1000 kg, 1 ลิตร = 1 kg) แล้วค่อยคิด mgh\n- **ทางลาดเป็นเปอร์เซ็นต์ (Percent grade):** "ทางชัน 2%" แปลว่าระยะแนวราบ 100 m ขึ้นสูง 2 m ดังนั้นความสูงที่ขึ้น = (เปอร์เซ็นต์/100) × ระยะแนวราบ (มุมเล็ก ๆ แบบนี้ ระยะตามทางกับระยะแนวราบแทบเท่ากัน)',
        en: '**Concept examples:**\n\n- Standing a ladder or a slab up from the ground takes weight × the rise of its **center of gravity**, not its full length. A uniform slab of length L and thickness d lying flat, stood up on its narrow end: its CG goes from d/2 to L/2, a rise of `(L − d)/2`. Add the work for any load fixed at the far end (its weight × how far it rises).\n- Pumping liquid into a tank: first get the mass from volume × density (1 m³ of water = 1000 kg, 1 litre = 1 kg), then use mgh.\n- **Percent grade:** a "2% grade" rises 2 m for every 100 m horizontally, so height gained = (percent/100) × horizontal distance. (At such small angles the distance along the road and the horizontal distance are almost equal.)',
      },
    },

    { kind: 'heading', text: { th: '6. ทฤษฎีบทงาน–พลังงาน (Work–energy theorem)', en: '6. The work–energy theorem' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าวัตถุไม่เปลี่ยนความสูง (PE ไม่เปลี่ยน) งานสุทธิที่ทำกับวัตถุจะกลายเป็นการเปลี่ยนพลังงานจลน์ทั้งหมด: `W_net = ΔKE` แรงลัพธ์ดันไปข้างหน้า (งานบวก) วัตถุเร็วขึ้น แรงเบรกหรือแรงเสียดทาน (งานลบ) วัตถุช้าลง\n\nในโจทย์จริงมักมีทั้งความสูงที่เปลี่ยนและแรงเสียดทาน ให้ใช้สมการบัญชีพลังงานตัวเดียวที่ใช้ได้ทุกข้อ:\n\n`ΔKE + ΔPE = W ของแรงอื่น` (แรงดึง แรงผลัก แรงเสียดทาน แรงเบรก ยกเว้นแรงโน้มถ่วงซึ่งอยู่ใน ΔPE แล้ว)\n\nวิธีนี้ทำให้หาแรงเฉลี่ยจากระยะได้ทันทีโดยไม่ต้องหาเวลา เช่น แรงเบรก แรงที่เข็มขัดนิรภัยดึงผู้โดยสาร หรือแรงต้านที่ทำให้ลูกกระสุนช้าลง',
        en: 'If the height does not change (no PE change), the net work on an object all becomes a change of kinetic energy: `W_net = ΔKE`. A net push forward (positive work) speeds it up; brakes or friction (negative work) slow it down.\n\nReal questions often mix a height change with friction. One bookkeeping equation handles all of them:\n\n`ΔKE + ΔPE = work done by the other forces` (pulls, pushes, friction, brakes; gravity is already inside ΔPE).\n\nThis gives an average force from a distance without ever finding the time: a braking force, the seat-belt force on a passenger, or the force slowing a bullet in a block.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทฤษฎีบทงาน–พลังงาน', en: 'Work–energy theorem' },
      expr: 'W_net = ½ m v_f² − ½ m v_i²',
      vars: [
        { sym: 'W_net', meaning: { th: 'ผลรวมงานของทุกแรง (J)', en: 'total work of all forces (J)' } },
        { sym: 'v_i, v_f', meaning: { th: 'อัตราเร็วต้นและปลาย (m/s)', en: 'initial and final speeds (m/s)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'บัญชีพลังงานเมื่อมีแรงเสียดทานหรือแรงอื่น', en: 'Energy bookkeeping with friction or other forces' },
      expr: '½m(v_f² − v_i²) + mg(h_f − h_i) = W_other',
      vars: [
        { sym: 'W_other', meaning: { th: 'งานของแรงที่ไม่ใช่แรงโน้มถ่วง เช่น แรงเสียดทาน `−f·s` แรงดึง `+F·s`', en: 'work of forces other than gravity, e.g. friction `−f·s`, a pull `+F·s`' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-braking',
      params: { mass: 1300, v: 20, force: 8000 },
      caption: {
        th: 'งานของแรงเบรก `F × d` เท่ากับ KE ที่หายไปพอดี ความเร็วเป็น 2 เท่า ระยะเบรกเป็น 4 เท่า (ภาพนี้ใช้ g = 10 m/s²)',
        en: 'The brake force does work `F × d` equal to the KE removed. Twice the speed means four times the stopping distance. (This figure uses g = 10 m/s².)',
      },
    },

    { kind: 'heading', text: { th: '7. กฎอนุรักษ์พลังงาน (Conservation of energy)', en: '7. Conservation of energy' } },
    {
      kind: 'text',
      body: {
        th: 'พลังงานไม่ถูกสร้างขึ้นใหม่และไม่สูญหาย มีแต่เปลี่ยนรูป (เรื่องมวลเปลี่ยนเป็นพลังงานตามสัมพัทธภาพอยู่ในบทที่ 41 ไม่ต้องคิดในกลศาสตร์)\n\nถ้ามีแค่แรงโน้มถ่วงทำงาน (ไม่มีแรงเสียดทาน) **พลังงานกล KE + PE คงที่** PE ที่ลดลงกลายเป็น KE ที่เพิ่มขึ้นพอดี ใช้ได้กับวัตถุตกอิสระ ลูกปัดไถลบนลวด รถไฟเหาะ และลูกตุ้ม (แรงตึงเชือกตั้งฉากกับการเคลื่อนที่จึงไม่ทำงาน) ผลที่สำคัญ: ไหลลงจากความสูง h โดยไม่มีแรงเสียดทาน ความเร็วที่ได้ `v = √(2gh)` **ไม่ขึ้นกับมวล รูปทรงทาง หรือมุมพื้นเอียง**\n\nเมื่อมีแรงเสียดทานหรือเบรก (แรงไม่อนุรักษ์) พลังงานกลส่วนหนึ่งกลายเป็นความร้อน พลังงานรวมยังอนุรักษ์ แต่พลังงานกลลดลง',
        en: 'Energy is never created or destroyed, only changed from one form to another. (Mass–energy conversion from relativity is chapter 41 and can be ignored in mechanics.)\n\nWhen only gravity does work (no friction), **mechanical energy KE + PE stays constant**: PE lost becomes KE gained exactly. This covers free fall, a bead sliding on a wire, a roller coaster and a pendulum (the string tension is perpendicular to the motion and does no work). A key result: sliding down a height h without friction gives `v = √(2gh)`, **independent of the mass, the shape of the track or the slope angle**.\n\nWith friction or brakes (non-conservative forces), some mechanical energy becomes heat. Total energy is still conserved, but mechanical energy drops.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อนุรักษ์พลังงานกล (ไม่มีแรงเสียดทาน)', en: 'Conservation of mechanical energy (no friction)' },
      expr: '½mv_i² + mgh_i = ½mv_f² + mgh_f',
      vars: [{ sym: 'm', meaning: { th: 'ตัดทิ้งได้ทั้งสองข้าง คำตอบเรื่องความเร็วจึงไม่ขึ้นกับมวล', en: 'cancels on both sides, so speed answers do not depend on mass' } }],
    },
    {
      kind: 'formula',
      label: { th: 'ผลที่ใช้บ่อย', en: 'Results used all the time' },
      expr: 'v = √(2gh)      h = (v_i² − v_f²) / 2g',
      vars: [
        { sym: 'v = √(2gh)', meaning: { th: 'ความเร็วหลังตกหรือไหลลงความสูง h จากหยุดนิ่ง', en: 'speed after falling or sliding down h from rest' } },
        { sym: 'h', meaning: { th: 'ความสูงที่ขึ้นไปได้เมื่อความเร็วลดจาก v_i เหลือ v_f เช่น ลูกตุ้มขึ้นไปได้ `h = v²/2g`', en: 'height gained while slowing from v_i to v_f; a pendulum rises `h = v²/2g`' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-coaster',
      params: { h: 30, mass: 500, loss: 0 },
      caption: {
        th: 'ไม่มีแรงเสียดทาน แถบ PE + KE รวมกันยาวเท่าเดิมตลอด ลองเพิ่ม "พลังงานที่เสีย" แล้วดูแถบความร้อนโตขึ้น จนรถขึ้นเนินที่สองไม่ไหว (ภาพนี้ใช้ g = 10 m/s²)',
        en: 'Without friction, PE + KE together stay the same length. Raise "energy lost" and watch the heat bar grow until the cart cannot climb the second hill. (This figure uses g = 10 m/s².)',
      },
    },

    { kind: 'heading', text: { th: '8. กำลัง (Power)', en: '8. Power' } },
    {
      kind: 'text',
      body: {
        th: '**กำลัง** คืออัตราการทำงาน หรืออัตราการถ่ายโอนพลังงาน ยกของชิ้นเดียวกันขึ้นที่สูงเท่ากัน งานเท่ากัน แต่ถ้าทำเสร็จเร็วกว่าแปลว่ากำลังมากกว่า\n\nเมื่อแรงคงที่ดันวัตถุด้วยความเร็วคงที่ `P = F·v` (v ในทิศของแรง) สูตรนี้ใช้บ่อยมาก: เครื่องยนต์ที่ความเร็วคงที่ แรงขับเท่ากับแรงต้าน กำลัง = แรงต้าน × ความเร็ว และมอเตอร์ยกของขึ้นด้วยความเร็วคงที่ `P = mg·v`\n\nหน่วยคือ **วัตต์** `1 W = 1 J/s` และ **แรงม้า** `1 hp = 746 W` ถ้ามีทั้งเร่งความเร็วและขึ้นที่สูง งานรวม = ΔKE + ΔPE แล้วหารด้วยเวลา (ถ้าเร่งสม่ำเสมอจากหยุดนิ่ง ระยะทางที่ใช้หาความสูงคือ `s = v_av × t = ½(v_i + v_f)t`)\n\nรูปแบบโจทย์กำลังที่พบบ่อย:\n\n- รถเร่งจากหยุดนิ่ง: `P = ½mv²/t`\n- มอเตอร์ยกของขึ้นด้วยความเร็วคงที่ v: `P = mgv` จึงยกได้มวลมากสุด `m = P/(gv)`\n- สายพาน/ลิฟต์ขนของต่อเนื่อง m กิโลกรัมต่อวินาที ขึ้นสูง h และปล่อยออกด้วยความเร็ว v: `P = (m/t)(½v² + gh)`\n- ลากของบนพื้นราบด้วยความเร็วคงที่ แรงลากเท่ากับแรงเสียดทาน: `P = μmg·v`\n- รถขึ้นทางชันด้วยความเร็วคงที่ (ไม่คิดแรงเสียดทาน): `P = mg·v·sinθ` (ความเร็วในแนวดิ่งคือ v sinθ)',
        en: '**Power** is the rate of doing work, or the rate of transferring energy. Lifting the same load to the same height takes the same work, but finishing sooner means more power.\n\nWhen a constant force moves something at constant velocity, `P = F·v` (v along the force). This one is used constantly: an engine at steady speed pushes with a force equal to the drag, so power = drag × speed; a motor lifting at constant speed gives `P = mg·v`.\n\nUnits: the **watt**, `1 W = 1 J/s`, and the **horsepower**, `1 hp = 746 W`. If something both speeds up and climbs, total work = ΔKE + ΔPE, then divide by the time. (For steady acceleration from rest, the distance that sets the height is `s = v_av × t = ½(v_i + v_f)t`.)\n\nCommon power questions:\n\n- A car speeding up from rest: `P = ½mv²/t`.\n- A motor lifting at constant speed v: `P = mgv`, so the largest mass it can lift is `m = P/(gv)`.\n- A conveyor or elevator carrying m kilograms per second up a height h and releasing it at speed v: `P = (m/t)(½v² + gh)`.\n- Dragging a load across level ground at constant speed, where the pull equals friction: `P = μmg·v`.\n- A car climbing a slope at constant speed (no friction): `P = mg·v·sinθ` (its vertical speed is v sinθ).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังเฉลี่ย', en: 'Average power' },
      expr: 'P = W / t = F · v',
      vars: [
        { sym: 'P', meaning: { th: 'กำลัง (W = J/s)', en: 'power (W = J/s)' } },
        { sym: 't', meaning: { th: 'เวลาที่ใช้ทำงานนั้น (s)', en: 'time taken for that work (s)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วในทิศของแรง (m/s)', en: 'speed along the force (m/s)' } },
      ],
    },
    { kind: 'formula', label: { th: 'แปลงหน่วยกำลัง', en: 'Power conversion' }, expr: '1 hp = 746 W      1 kW = 1000 W' },
    {
      kind: 'figure',
      id: 'pm2-power',
      params: { mass: 250, h: 12, time: 20 },
      caption: {
        th: 'ค่าเริ่มต้นคือกว้านในตัวอย่าง: 250 kg ขึ้น 12 m ใน 20 s ลองลดเวลาลงครึ่งหนึ่ง งานเท่าเดิมแต่กำลังเป็น 2 เท่า และดูว่า P = W/t กับ P = mg·v ได้ค่าเดียวกัน',
        en: 'It starts at the winch example: 250 kg up 12 m in 20 s. Halve the time: the work is unchanged but the power doubles. Note that P = W/t and P = mg·v agree.',
      },
    },

    { kind: 'heading', text: { th: '9. กิโลวัตต์-ชั่วโมง (Kilowatt-hour)', en: '9. The kilowatt-hour' } },
    {
      kind: 'text',
      body: {
        th: 'กิโลวัตต์-ชั่วโมงเป็น **หน่วยของพลังงาน** (กำลัง × เวลา) ไม่ใช่หน่วยของกำลัง ถ้าทำงานด้วยอัตรา 1 kW (1000 J/s) นาน 1 ชั่วโมง (3600 s) จะได้งาน `1000 × 3600 = 3.6 × 10⁶ J` บิลค่าไฟคิดเป็น "หน่วย" ซึ่งก็คือ kW·h\n\nวิธีคิด: แปลงกำลังเป็น kW และเวลาเป็นชั่วโมง แล้วคูณกัน ถ้าต้องการจูลให้คูณ 3.6 MJ ต่อ kW·h',
        en: 'The kilowatt-hour is a **unit of energy** (power × time), not of power. Working at 1 kW (1000 J/s) for 1 hour (3600 s) does `1000 × 3600 = 3.6 × 10⁶ J`. An electricity bill counts these "units".\n\nMethod: put power in kW and time in hours and multiply. For joules, multiply by 3.6 MJ per kW·h.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กิโลวัตต์-ชั่วโมง', en: 'Kilowatt-hour' },
      expr: '1 kW·h = 1000 W × 3600 s = 3.6 × 10⁶ J = 3.6 MJ',
      vars: [{ sym: 'E (kW·h)', meaning: { th: '= P (kW) × t (h)', en: '= P (kW) × t (h)' } }],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'รถลากกระเป๋าดึงรถพ่วงด้วยแรงในก้านลาก 600 N ทำมุม 25° เหนือแนวราบ ลากไปได้ 40 m ตามพื้นราบ แรงนี้ทำงานเท่าใด',
        en: 'A baggage tug pulls a cart with a 600 N force in the tow bar at 25° above the horizontal, moving it 40 m along level ground. How much work does this force do?',
      },
      choices: ['24.0 kJ', '21.8 kJ', '10.1 kJ', '−21.8 kJ', NONE],
      answer: 1,
      steps: [
        { th: 'มุมระหว่างแรงกับการกระจัดคือ 25° ส่วนของแรงตามพื้น: `F cosθ = 600 × cos25° = 600 × 0.906 = 543.8 N`', en: 'The angle between force and displacement is 25°. Component along the ground: `F cosθ = 600 × cos25° = 600 × 0.906 = 543.8 N`.' },
        { th: '`W = F s cosθ = 543.8 × 40 = 21,750 J ≈ 21.8 kJ` ตอบ B', en: '`W = F s cosθ = 543.8 × 40 = 21,750 J ≈ 21.8 kJ`. Answer B.' },
        { th: '24.0 kJ คือลืม cosθ, 10.1 kJ คือใช้ sinθ ผิด งานเป็นบวกเพราะแรงมีส่วนไปทางเดียวกับการเคลื่อนที่ (ส่วนแนวดิ่ง F sinθ ตั้งฉากกับการเคลื่อนที่ จึงไม่ทำงาน แค่ทำให้รถพ่วงกดพื้นน้อยลง)', en: '24.0 kJ forgets the cosθ; 10.1 kJ uses sinθ by mistake. The work is positive because the force has a part along the motion. (The vertical part F sinθ is perpendicular to the motion and does no work; it only eases the cart’s push on the ground.)' },
      ],
      calc: { got: () => (600 * 40 * Math.cos(rad(25))) / 1000, want: 21.8, tol: 0.05 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q43',
      q: {
        th: 'รถเข็นของเล่น (บรรทุกรถคันเล็ก 15 คัน) ไหลลงพื้นเอียง 30° จากความสูง 8 cm โดยไม่มีแรงเสียดทาน อัตราเร็วที่ปลายพื้นเอียงเท่าใด (g = 10 m/s²)',
        en: 'A toy trolley carrying 15 small cars slides down a frictionless 30° slope from a height of 8 cm. What is its speed at the bottom? (g = 10 m/s²)',
      },
      choices: ['4√10 m/s', '√0.8 m/s', '√1.6 m/s', '1.6 m/s', NONE],
      answer: 2,
      steps: [
        { th: 'จำนวนรถ มวล และมุม 30° เป็นข้อมูลหลอก ไม่มีแรงเสียดทาน ใช้อนุรักษ์พลังงาน `mgh = ½mv²` มวลตัดกัน เหลือแค่ความสูง: `h = 8 cm = 0.08 m`', en: 'The number of cars, the mass and the 30° are distractors. With no friction, `mgh = ½mv²`; the mass cancels and only the height matters: `h = 8 cm = 0.08 m`.' },
        { th: '`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s` ตอบ C', en: '`v = √(2gh) = √(2 × 10 × 0.08) = √1.6 ≈ 1.26 m/s`. Answer C.' },
        { th: '4√10 มาจากการลืมแปลง cm เป็น m (`√(2 × 10 × 8) = √160 = 4√10`) √0.8 คือลืมเลข 2 ใน `√(2gh)` และ 1.6 m/s คือลืมถอดราก (1.6 คือ v² ไม่ใช่ v)', en: '4√10 comes from leaving the height in cm (`√(2 × 10 × 8) = √160 = 4√10`); √0.8 drops the 2 in `√(2gh)`; 1.6 m/s forgets the square root (1.6 is v², not v).' },
      ],
      calc: { got: () => Math.sqrt(2 * 10 * 0.08), want: Math.sqrt(1.6), tol: 1e-9 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q41',
      q: {
        th: 'รถมวล 1300 kg วิ่งด้วยความเร็ว v แล้วเบรกจนหยุดสนิท ข้อใดถูกต้อง',
        en: 'A 1300 kg car moving at speed v brakes to a complete stop. Which statement is correct?',
      },
      choices: [
        { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานกล', en: 'Kinetic energy becomes mechanical energy.' },
        { th: 'พลังงานจลน์เปลี่ยนเป็นพลังงานศักย์', en: 'Kinetic energy becomes potential energy.' },
        { th: 'พลังงานกลอนุรักษ์ทั้งหมดในระบบโดดเดี่ยว', en: 'Mechanical energy is fully conserved in an isolated system.' },
        { th: 'พลังงานจลน์เปลี่ยนเป็นความร้อน เป็นกระบวนการไม่อนุรักษ์', en: 'Kinetic energy becomes thermal energy in a non-conservative process.' },
        NONE,
      ],
      answer: 3,
      steps: [
        { th: 'รถอยู่บนถนนราบ ความสูงไม่เปลี่ยน จึงไม่ได้เป็นพลังงานศักย์ (ตัด B) และ KE ก็เป็นพลังงานกลอยู่แล้ว (ตัด A)', en: 'The road is level, so the height does not change and nothing becomes PE (not B). KE is already mechanical energy (not A).' },
        { th: 'แรงเสียดทานที่ผ้าเบรกเป็นแรงไม่อนุรักษ์ ทำงานเป็นลบ KE กลายเป็นความร้อนที่จานเบรกและยาง พลังงานกลจึงไม่อนุรักษ์ (ตัด C) ตอบ D', en: 'Brake friction is non-conservative and does negative work: the KE becomes heat in the discs and tyres, so mechanical energy is not conserved (not C). Answer D.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'รถมวล 1,500 kg ไหลลงเนินที่ชัน 10° ด้วยอัตราเร็ว 15 m/s คนขับเหยียบเบรกและรถหยุดหลังจากวิ่งไปตามถนนอีก 60 m แรงเบรกเฉลี่ย (ขนานถนน) เท่าใด (g = 9.8 m/s²)',
        en: 'A 1,500 kg car is rolling down a 10° hill at 15 m/s. The driver brakes and the car stops after another 60 m along the road. What is the average braking force (parallel to the road)? (g = 9.8 m/s²)',
      },
      choices: ['5.37 kN', '2.81 kN', '2.55 kN', '8.18 kN', NONE],
      answer: 0,
      steps: [
        { th: 'ใช้ `ΔKE + ΔPE = W_brake` โดยแรงเบรกสวนทางการเคลื่อนที่: `W_brake = −F × 60`', en: 'Use `ΔKE + ΔPE = W_brake`, with the brake force opposite to the motion: `W_brake = −F × 60`.' },
        { th: '`ΔKE = 0 − ½ × 1500 × 15² = −168,750 J`', en: '`ΔKE = 0 − ½ × 1500 × 15² = −168,750 J`.' },
        { th: 'รถลดระดับลง `60 × sin10° = 60 × 0.1736 = 10.42 m` ดังนั้น `ΔPE = −1500 × 9.8 × 10.42 = −153,160 J`', en: 'The car drops `60 × sin10° = 60 × 0.1736 = 10.42 m`, so `ΔPE = −1500 × 9.8 × 10.42 = −153,160 J`.' },
        { th: '`−168,750 − 153,160 = −F × 60` ได้ `F = 321,910 / 60 ≈ 5,365 N ≈ 5.37 kN` ตอบ A', en: '`−168,750 − 153,160 = −F × 60`, so `F = 321,910 / 60 ≈ 5,365 N ≈ 5.37 kN`. Answer A.' },
        { th: '2.81 kN คิดแต่ KE ลืมว่าเนินยังส่งพลังงานให้รถ 2.55 kN คิดแต่ PE เบรกบนทางลงต้องรับทั้งสองก้อน', en: '2.81 kN uses only the KE and forgets the hill keeps feeding energy in; 2.55 kN uses only the PE. Braking downhill must absorb both.' },
      ],
      calc: { got: () => (0.5 * 1500 * 15 ** 2 + 1500 * g * 60 * Math.sin(rad(10))) / 60 / 1000, want: 5.37, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'กว้านขนสินค้ายกกล่องมวล 250 kg ขึ้นสูง 12 m ด้วยความเร็วคงที่ในเวลา 20 s กำลังที่ให้กับกล่องเท่าใด (g = 9.8 m/s²)',
        en: 'A cargo winch lifts a 250 kg crate 12 m at constant speed in 20 s. What power does it deliver to the crate? (g = 9.8 m/s²)',
      },
      choices: ['29.4 kW', '0.15 kW', '1.97 kW', '1.47 kW', NONE],
      answer: 3,
      steps: [
        { th: 'ความเร็วคงที่ KE ไม่เปลี่ยน งานทั้งหมดไปเป็น PE: `W = mgh = 250 × 9.8 × 12 = 29,400 J`', en: 'Constant speed means no KE change, so all the work becomes PE: `W = mgh = 250 × 9.8 × 12 = 29,400 J`.' },
        { th: '`P = W/t = 29,400 / 20 = 1,470 W = 1.47 kW` ตอบ D', en: '`P = W/t = 29,400 / 20 = 1,470 W = 1.47 kW`. Answer D.' },
        { th: 'เช็กอีกทาง: `v = 12/20 = 0.6 m/s`, `P = mg·v = 2450 × 0.6 = 1,470 W` เป็นแรงม้า `1470/746 ≈ 1.97 hp` (ข้อ C เขียน 1.97 kW คือหน่วยผิด และ 29.4 kW คือลืมหารด้วยเวลา)', en: 'Check another way: `v = 12/20 = 0.6 m/s`, `P = mg·v = 2450 × 0.6 = 1,470 W`. In horsepower, `1470/746 ≈ 1.97 hp` (choice C writes 1.97 kW, the wrong unit; 29.4 kW forgets to divide by the time).' },
      ],
      calc: { got: () => (250 * g * 12) / 20 / 1000, want: 1.47, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ดันกล่องให้ไถลขึ้นพื้นเอียง 20° ด้วยอัตราเร็วต้น 6.0 m/s สัมประสิทธิ์แรงเสียดทานจลน์ระหว่างกล่องกับพื้นเอียง 0.25 กล่องไถลขึ้นไปได้ไกลเท่าใดตามพื้นเอียงก่อนหยุด (g = 9.8 m/s²)',
        en: 'A box is sent sliding up a 20° incline at 6.0 m/s. The coefficient of kinetic friction between box and incline is 0.25. How far along the incline does it slide before stopping? (g = 9.8 m/s²)',
      },
      choices: ['5.37 m', '3.18 m', '1.84 m', '6.37 m', NONE],
      answer: 1,
      steps: [
        { th: 'ให้ D คือระยะตามพื้นเอียง กล่องสูงขึ้น `D sin20°` แรงเสียดทาน `f = μN = μmg cos20°` สวนการเคลื่อนที่ ทำงาน `−fD`', en: 'Let D be the distance along the incline. The box rises `D sin20°`. Friction `f = μN = μmg cos20°` opposes the motion and does `−fD`.' },
        { th: 'บัญชีพลังงาน: `ΔKE + ΔPE = W_friction` → `(0 − ½mv²) + mgD sin20° = −μmg cos20° D` มวลตัดกันหมด (เพราะแรงเสียดทานก็แปรตาม m)', en: 'Energy bookkeeping: `ΔKE + ΔPE = W_friction` → `(0 − ½mv²) + mgD sin20° = −μmg cos20° D`. The mass cancels (friction is proportional to m too).' },
        { th: '`D = v²/[2g(sin20° + μ cos20°)] = 36/[19.6 × (0.342 + 0.25 × 0.940)] = 36/(19.6 × 0.577) ≈ 3.18 m` ตอบ B', en: '`D = v²/[2g(sin20° + μ cos20°)] = 36/[19.6 × (0.342 + 0.25 × 0.940)] = 36/(19.6 × 0.577) ≈ 3.18 m`. Answer B.' },
        { th: '5.37 m คือไม่คิดแรงเสียดทาน 1.84 m คือ `v²/2g` ซึ่งเป็นความสูงแนวดิ่ง (ถ้าโยนขึ้นตรง ๆ) ไม่ใช่ระยะตามพื้นเอียง และ 6.37 m คือลืมเลข 2 ในตัวส่วน', en: '5.37 m ignores friction; 1.84 m is `v²/2g`, a vertical height (as if thrown straight up), not a distance along the slope; 6.37 m drops the 2 in the denominator.' },
      ],
      calc: { got: () => 6 ** 2 / (2 * g * (Math.sin(rad(20)) + 0.25 * Math.cos(rad(20)))), want: 3.18, tol: 0.005 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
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
        th: 'รถมวล 1000 kg วิ่ง 20 m/s บนถนนราบ เบรกด้วยแรงคงที่ 5000 N ระยะเบรกเท่าใด',
        en: 'A 1000 kg car at 20 m/s on a level road brakes with a constant 5000 N force. What is the stopping distance?',
      },
      choices: ['80 m', '20 m', '40 m', '4 m'],
      answer: 2,
      why: {
        th: '`KE = ½ × 1000 × 20² = 200,000 J` แรงเบรกต้องทำงานเท่ากัน: `d = KE/F = 200,000/5000 = 40 m`',
        en: '`KE = ½ × 1000 × 20² = 200,000 J`. The brakes must do the same work: `d = KE/F = 200,000/5000 = 40 m`.',
      },
      calc: { got: () => (0.5 * 1000 * 20 ** 2) / 5000, want: 40 },
    },
    {
      kind: 'check',
      q: {
        th: 'ดาวเทียมโคจรเป็นวงกลมรอบโลกด้วยอัตราเร็วคงที่ แรงโน้มถ่วงของโลกทำงานกับดาวเทียมต่อหนึ่งรอบเท่าใด',
        en: 'A satellite moves in a circular orbit at constant speed. How much work does Earth’s gravity do on it per orbit?',
      },
      choices: [{ th: 'mgh', en: 'mgh' }, { th: '½mv²', en: '½mv²' }, { th: 'แรง × เส้นรอบวง', en: 'force × circumference' }, { th: 'ศูนย์', en: 'Zero' }],
      answer: 3,
      why: {
        th: 'แรงโน้มถ่วงชี้เข้าหาศูนย์กลาง ตั้งฉากกับความเร็วตลอดเวลา `cos90° = 0` จึงไม่ทำงาน อัตราเร็วและ KE จึงคงที่',
        en: 'Gravity points to the centre, always perpendicular to the velocity, and `cos90° = 0`, so it does no work. That is why the speed and KE stay constant.',
      },
    },
    {
      kind: 'check',
      q: {
        th: 'โยนลูกบอลขึ้นตรง ๆ ด้วยอัตราเร็ว 15 m/s เมื่อขึ้นไปสูงเท่าใดอัตราเร็วจะเหลือ 5 m/s (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)',
        en: 'A ball is thrown straight up at 15 m/s. At what height has its speed fallen to 5 m/s? (Ignore air drag, g = 9.8 m/s².)',
      },
      choices: ['11.5 m', '10.2 m', '1.3 m', '20.4 m'],
      answer: 1,
      why: {
        th: 'KE ที่หายไปกลายเป็น PE: `h = (v_i² − v_f²)/2g = (225 − 25)/(2 × 9.8) = 200/19.6 ≈ 10.2 m` (11.5 m คือความสูงสูงสุดที่ v = 0)',
        en: 'The KE lost becomes PE: `h = (v_i² − v_f²)/2g = (225 − 25)/(2 × 9.8) = 200/19.6 ≈ 10.2 m`. (11.5 m is the top, where v = 0.)',
      },
      calc: { got: () => (15 ** 2 - 5 ** 2) / (2 * g), want: 10.2, tol: 0.05 },
    },
    {
      kind: 'check',
      q: {
        th: 'เครื่องทำความร้อน 2 kW เปิดนาน 3 ชั่วโมง ใช้พลังงานเท่าใด',
        en: 'A 2 kW heater runs for 3 hours. How much energy does it use?',
      },
      choices: ['21.6 MJ', '6 MJ', '0.67 MJ', '2.16 MJ'],
      answer: 0,
      why: {
        th: '`E = P × t = 2 kW × 3 h = 6 kW·h` และ `6 × 3.6 MJ = 21.6 MJ` (6 MJ คือลืมแปลง kW·h เป็น MJ)',
        en: '`E = P × t = 2 kW × 3 h = 6 kW·h`, and `6 × 3.6 MJ = 21.6 MJ`. (6 MJ forgets to convert kW·h to MJ.)',
      },
      calc: { got: () => 2 * 3 * 3.6, want: 21.6, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'ยกกล่องมวล 20 kg ขึ้นตรง ๆ สูง 1.5 m เทียบกับดันขึ้นทางลาดลื่น (ไม่มีแรงเสียดทาน) ยาว 4 m ไปที่ความสูงเดียวกัน ด้วยความเร็วคงที่ทั้งคู่ งานที่ทำต่างกันอย่างไร',
        en: 'A 20 kg box is lifted straight up 1.5 m, or pushed up a frictionless 4 m ramp to the same height, both at constant speed. How do the amounts of work compare?',
      },
      choices: [{ th: 'ทางลาดใช้งานมากกว่า', en: 'The ramp takes more work' }, { th: 'ทางลาดใช้งานน้อยกว่า', en: 'The ramp takes less work' }, { th: 'เท่ากัน', en: 'They are equal' }, { th: 'ขึ้นกับมุมทางลาด', en: 'It depends on the ramp angle' }],
      answer: 2,
      why: {
        th: 'ไม่มีแรงเสียดทาน งานทั้งสองแบบเท่ากับ PE ที่เพิ่ม `mgh = 20 × 9.8 × 1.5 = 294 J` ทางลาดใช้แรงน้อยกว่าแต่ระยะไกลกว่า (นี่คือหลักของเครื่องกล บทถัดไป)',
        en: 'With no friction both equal the PE gained, `mgh = 20 × 9.8 × 1.5 = 294 J`. The ramp needs less force over a longer distance: the idea behind machines, next chapter.',
      },
    },
    {
      kind: 'check',
      q: {
        th: 'ลูกตุ้มเชือกยาว 2.0 m ผ่านจุดต่ำสุดด้วยอัตราเร็ว 3.5 m/s ลูกตุ้มจะแกว่งขึ้นไปจนเชือกทำมุมกับแนวดิ่งสูงสุดเท่าใด (g = 9.8 m/s²)',
        en: 'A pendulum on a 2.0 m string passes its lowest point at 3.5 m/s. What largest angle with the vertical does the string reach? (g = 9.8 m/s²)',
      },
      choices: ['71.8°', '18.2°', '43.4°', '46.6°'],
      answer: 3,
      why: {
        th: 'KE ที่จุดต่ำสุดกลายเป็น PE: `h = v²/2g = 12.25/19.6 = 0.625 m` ลูกตุ้มสูงขึ้น `h = L − L cosθ` → `cosθ = (L − h)/L = 1.375/2.0 = 0.6875` → `θ ≈ 46.6°` (71.8° คือใช้ `cosθ = h/L` ผิด)',
        en: 'The KE at the bottom becomes PE: `h = v²/2g = 12.25/19.6 = 0.625 m`. The bob rises `h = L − L cosθ`, so `cosθ = (L − h)/L = 1.375/2.0 = 0.6875` and `θ ≈ 46.6°`. (71.8° wrongly uses `cosθ = h/L`.)',
      },
      calc: { got: () => (Math.acos((2 - 3.5 ** 2 / (2 * g)) / 2) * 180) / Math.PI, want: 46.6, tol: 0.05 },
    },
    {
      kind: 'check',
      q: {
        th: 'เครื่องแอตวูด (Atwood) มวล 3.0 kg และ 2.0 kg แขวนข้ามรอกเบาไม่มีแรงเสียดทาน ปล่อยจากหยุดนิ่ง เมื่อมวล 3.0 kg ตกลง 0.50 m อัตราเร็วของมวลทั้งสองเท่าใด ใช้วิธีพลังงาน (g = 9.8 m/s²)',
        en: 'An Atwood machine has 3.0 kg and 2.0 kg masses over a light frictionless pulley and starts from rest. Using energy, how fast are the masses moving after the 3.0 kg mass has fallen 0.50 m? (g = 9.8 m/s²)',
      },
      choices: ['1.4 m/s', '3.1 m/s', '1.8 m/s', '1.96 m/s'],
      answer: 0,
      why: {
        th: 'มวล 3.0 kg ลง 0.50 m ขณะที่มวล 2.0 kg ขึ้น 0.50 m: PE ลดสุทธิ `(3.0 − 2.0) × 9.8 × 0.50 = 4.9 J` ทั้งสองเคลื่อนที่ด้วยอัตราเร็วเท่ากัน KE รวม `½(3.0 + 2.0)v² = 4.9` → `v² = 1.96` → `v = 1.4 m/s` (3.1 m/s คือคิดเหมือนตกอิสระ 1.8 m/s คือคิด KE ของมวล 3.0 kg ตัวเดียว 1.96 คือลืมถอดราก)',
        en: 'The 3.0 kg mass drops 0.50 m while the 2.0 kg mass rises 0.50 m: net PE lost `(3.0 − 2.0) × 9.8 × 0.50 = 4.9 J`. Both move at the same speed, so total KE `½(3.0 + 2.0)v² = 4.9`, `v² = 1.96`, `v = 1.4 m/s`. (3.1 m/s treats it as free fall; 1.8 m/s counts only the 3.0 kg mass’s KE; 1.96 forgets the root.)',
      },
      calc: { got: () => Math.sqrt((2 * (3 - 2) * g * 0.5) / (3 + 2)), want: 1.4, tol: 1e-6 },
    },
    {
      kind: 'check',
      q: {
        th: 'สายพานลำเลียงยกกระเป๋าเดินทางจากพื้นขึ้นสูง 4.0 m ด้วยอัตรา 3.0 kg/s กระเป๋าเริ่มจากหยุดนิ่งและออกจากสายพานด้วยอัตราเร็ว 2.0 m/s กำลังที่ต้องใช้อย่างน้อยเท่าใด (g = 9.8 m/s²)',
        en: 'A conveyor lifts baggage 4.0 m at a rate of 3.0 kg/s. The bags start from rest and leave the belt at 2.0 m/s. What is the minimum power needed? (g = 9.8 m/s²)',
      },
      choices: ['118 W', '124 W', '6.0 W', '130 W'],
      answer: 1,
      why: {
        th: 'ทุกวินาทีต้องให้พลังงานกับกระเป๋า 3.0 kg ทั้ง PE และ KE: `P = (m/t)(gh + ½v²) = 3.0 × (9.8 × 4.0 + ½ × 2.0²) = 3.0 × (39.2 + 2.0) ≈ 124 W` (118 W ลืม KE, 6.0 W คิดแค่ KE, 130 W ลืม ½ ใน KE)',
        en: 'Every second the belt must give 3.0 kg of bags both PE and KE: `P = (m/t)(gh + ½v²) = 3.0 × (9.8 × 4.0 + ½ × 2.0²) = 3.0 × (39.2 + 2.0) ≈ 124 W`. (118 W forgets the KE; 6.0 W counts only the KE; 130 W drops the ½ in KE.)',
      },
      calc: { got: () => 3 * (g * 4 + 0.5 * 2 ** 2), want: 124, tol: 0.5 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- ลืม cosθ หรือใช้ sinθ แทน มุมต้องเป็นมุมระหว่างแรงกับการกระจัด\n- แปลงหน่วยก่อนเสมอ: cm → m, g → kg, km/h → m/s (หาร 3.6), แรงม้า → วัตต์ (× 746)\n- งานของแรงเสียดทานติดลบ และคิดจากระยะทางตามเส้นทาง\n- PE ใช้ความสูงแนวดิ่ง ไม่ใช่ความยาวตามพื้นเอียง\n- ข้อมูลหลอก (มวล มุม จำนวนรถ) ถ้าคำตอบไม่ขึ้นกับมันก็ไม่ต้องใช้\n- kW·h เป็นหน่วยพลังงาน ไม่ใช่กำลัง',
        en: 'Where people slip in this chapter:\n\n- Forgetting cosθ, or using sinθ. The angle is between the force and the displacement.\n- Convert first: cm → m, g → kg, km/h → m/s (÷ 3.6), hp → W (× 746).\n- Friction work is negative and uses the path length.\n- PE uses the vertical height, not the length along a slope.\n- Distractors (mass, angle, number of cars): if the answer does not depend on them, ignore them.\n- kW·h is a unit of energy, not power.',
      },
    },
    { kind: 'see', to: 'tang/physics/incline', label: { th: 'ทบทวน: แรงเสียดทานและพื้นเอียง', en: 'Review: friction and inclines' } },
    { kind: 'see', to: 'tang/physics/machines', label: { th: 'ต่อด้วย: เครื่องกลอย่างง่าย', en: 'Next up: simple machines' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'หน่วยจูล (J) เท่ากับข้อใด', en: 'Which is equivalent to one joule?' },
      choices: ['N/m', 'N·s', 'N·m', 'kg·m/s', NONE],
      answer: 2,
      explain: { th: '`W = F × s` จึงได้ `1 J = 1 N·m = 1 kg·m²/s²` ส่วน N·s และ kg·m/s เป็นหน่วยของโมเมนตัม/การดล', en: '`W = F × s`, so `1 J = 1 N·m = 1 kg·m²/s²`. N·s and kg·m/s are units of momentum and impulse.' },
      lesson: 'tang/physics/energy',
    },
    {
      id: 'q2',
      q: { th: 'รถมวล 1,200 kg วิ่งด้วยอัตราเร็ว 25 m/s มีพลังงานจลน์เท่าใด', en: 'A 1,200 kg car travels at 25 m/s. What is its kinetic energy?' },
      choices: ['750 kJ', '375 kJ', '15 kJ', '30 kJ', NONE],
      answer: 1,
      explain: { th: '`KE = ½mv² = ½ × 1200 × 25² = 375,000 J = 375 kJ` (750 kJ ลืม ½, 30 kJ คือ mv ซึ่งเป็นโมเมนตัม)', en: '`KE = ½mv² = ½ × 1200 × 25² = 375,000 J = 375 kJ`. (750 kJ forgets the ½; 30 kJ is mv, the momentum.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => (0.5 * 1200 * 25 ** 2) / 1000, want: 375 },
    },
    {
      id: 'q3',
      q: { th: 'ดึงกล่องด้วยแรง 50 N ทำมุม 60° กับพื้น กล่องเลื่อนไปตามพื้นราบ 10 m แรงนี้ทำงานเท่าใด', en: 'A box is pulled by a 50 N force at 60° to the floor and slides 10 m along the level floor. How much work does the force do?' },
      choices: ['500 J', '433 J', '0 J', '250 J', NONE],
      answer: 3,
      explain: { th: '`W = Fs cosθ = 50 × 10 × cos60° = 500 × 0.5 = 250 J` (433 J ใช้ sin60° ผิด)', en: '`W = Fs cosθ = 50 × 10 × cos60° = 500 × 0.5 = 250 J`. (433 J wrongly uses sin60°.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => 50 * 10 * Math.cos(rad(60)), want: 250, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: {
        th: 'ผลักลังมวล 40 kg ไปตามพื้นราบ 5.0 m สัมประสิทธิ์แรงเสียดทานจลน์ 0.30 แรงเสียดทานทำงานกับลังเท่าใด (g = 9.8 m/s²)',
        en: 'A 40 kg crate is pushed 5.0 m across a level floor. The coefficient of kinetic friction is 0.30. How much work does friction do on the crate? (g = 9.8 m/s²)',
      },
      choices: ['588 J', '−588 J', '−60 J', '−1,960 J', NONE],
      answer: 1,
      explain: {
        th: 'แรงเสียดทาน `f = μmg = 0.30 × 40 × 9.8 = 117.6 N` สวนทางการเคลื่อนที่ (θ = 180°): `W = −117.6 × 5.0 = −588 J` งานติดลบเพราะแรงเสียดทานดึงพลังงานออก',
        en: 'Friction `f = μmg = 0.30 × 40 × 9.8 = 117.6 N`, opposite to the motion (θ = 180°): `W = −117.6 × 5.0 = −588 J`. Negative, because friction takes energy away.',
      },
      lesson: 'tang/physics/energy',
      calc: { got: () => -0.3 * 40 * g * 5, want: -588, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'นักบินมวล 75 kg ปีนบันไดขึ้นห้องนักบินสูง 4.0 m พลังงานศักย์ของเขาเพิ่มขึ้นเท่าใด (g = 9.8 m/s²)', en: 'A 75 kg pilot climbs a 4.0 m ladder to the cockpit. By how much does his potential energy increase? (g = 9.8 m/s²)' },
      choices: ['2.94 kJ', '300 J', '29.4 kJ', '294 J', NONE],
      answer: 0,
      explain: { th: '`ΔPE = mgh = 75 × 9.8 × 4.0 = 2,940 J = 2.94 kJ` (300 J คือลืมคูณ g)', en: '`ΔPE = mgh = 75 × 9.8 × 4.0 = 2,940 J = 2.94 kJ`. (300 J forgets g.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => (75 * g * 4) / 1000, want: 2.94, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'ปล่อยวัตถุจากหยุดนิ่งที่ความสูง 20 m อัตราเร็วก่อนถึงพื้นเท่าใด (ไม่คิดแรงต้านอากาศ g = 9.8 m/s²)', en: 'An object is dropped from rest from 20 m. What is its speed just before it hits the ground? (Ignore air drag, g = 9.8 m/s².)' },
      choices: ['14.0 m/s', '28.0 m/s', '392 m/s', '19.8 m/s', NONE],
      answer: 3,
      explain: { th: '`mgh = ½mv²` → `v = √(2gh) = √(2 × 9.8 × 20) = √392 ≈ 19.8 m/s` (14.0 m/s ลืมเลข 2, 392 ลืมถอดราก)', en: '`mgh = ½mv²` → `v = √(2gh) = √(2 × 9.8 × 20) = √392 ≈ 19.8 m/s`. (14.0 m/s drops the 2; 392 forgets the square root.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => Math.sqrt(2 * g * 20), want: 19.8, tol: 0.005 },
    },
    {
      id: 'q7',
      q: {
        th: 'กล่องมวล 2.0 kg ไถลลงทางลาดจากหยุดนิ่ง ลดระดับลง 3.0 m ในแนวดิ่ง และถึงปลายทางลาดด้วยอัตราเร็ว 6.0 m/s พลังงานที่เสียไปกับแรงเสียดทานเท่าใด (g = 9.8 m/s²)',
        en: 'A 2.0 kg block slides from rest down a ramp, dropping 3.0 m vertically, and reaches the bottom at 6.0 m/s. How much energy was lost to friction? (g = 9.8 m/s²)',
      },
      choices: ['58.8 J', '36.0 J', '22.8 J', '94.8 J', NONE],
      answer: 2,
      explain: {
        th: 'PE ที่เสีย `mgh = 2.0 × 9.8 × 3.0 = 58.8 J` แต่ได้ KE แค่ `½ × 2.0 × 6.0² = 36.0 J` ส่วนที่หายไป `58.8 − 36.0 = 22.8 J` กลายเป็นความร้อนจากแรงเสียดทาน',
        en: 'PE lost `mgh = 2.0 × 9.8 × 3.0 = 58.8 J`, but KE gained only `½ × 2.0 × 6.0² = 36.0 J`. The missing `58.8 − 36.0 = 22.8 J` became heat through friction.',
      },
      lesson: 'tang/physics/energy',
      calc: { got: () => 2 * g * 3 - 0.5 * 2 * 6 ** 2, want: 22.8, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: {
        th: 'เครื่องบินบินระดับด้วยความเร็วคงที่ 200 m/s เครื่องยนต์ให้กำลังขับเคลื่อนที่ใช้ได้ 4.0 MW แรงขับรวม (ซึ่งเท่ากับแรงต้าน) เท่าใด',
        en: 'An aircraft cruises level at a steady 200 m/s, and its engines deliver 4.0 MW of useful propulsive power. What is the total thrust (equal to the drag)?',
      },
      choices: ['20 kN', '800 MN', '2 kN', '200 kN', NONE],
      answer: 0,
      explain: { th: 'ความเร็วคงที่ใช้ `P = F·v` → `F = P/v = 4.0 × 10⁶ / 200 = 20,000 N = 20 kN` (800 MN คือคูณ P × v ผิด)', en: 'At steady speed `P = F·v`, so `F = P/v = 4.0 × 10⁶ / 200 = 20,000 N = 20 kN`. (800 MN multiplies P × v by mistake.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => 4.0e6 / 200 / 1000, want: 20 },
    },
    {
      id: 'q9',
      q: { th: 'มอเตอร์ขนาด 5.0 แรงม้า ทำงานเต็มกำลังนาน 2.0 นาที ทำงานได้เท่าใด', en: 'A 5.0 hp motor runs at full output for 2.0 minutes. How much work does it do?' },
      choices: ['3.73 kJ', '7.46 kJ', '448 kJ', '600 kJ', NONE],
      answer: 2,
      explain: { th: '`P = 5.0 × 746 = 3,730 W` และ `t = 2.0 × 60 = 120 s` ดังนั้น `W = Pt = 3,730 × 120 = 447,600 J ≈ 448 kJ` (3.73 kJ ลืมคูณเวลา 7.46 kJ ใช้เวลาเป็นนาที)', en: '`P = 5.0 × 746 = 3,730 W` and `t = 2.0 × 60 = 120 s`, so `W = Pt = 3,730 × 120 = 447,600 J ≈ 448 kJ`. (3.73 kJ forgets the time; 7.46 kJ uses minutes.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => (5 * 746 * 2 * 60) / 1000, want: 448, tol: 0.5 },
    },
    {
      id: 'q10',
      q: { th: 'เครื่องจ่ายไฟภาคพื้น (GPU) จ่ายกำลัง 90 kW ให้เครื่องบินนาน 40 นาที พลังงานที่จ่ายเป็นกี่กิโลวัตต์-ชั่วโมง', en: 'A ground power unit supplies 90 kW to an aircraft for 40 minutes. How much energy is that in kilowatt-hours?' },
      choices: ['3,600 kW·h', '2.25 kW·h', '216 kW·h', '60 kW·h', NONE],
      answer: 3,
      explain: { th: 'แปลงเวลาเป็นชั่วโมง `40 min = 2/3 h` แล้ว `E = 90 × 2/3 = 60 kW·h` (3,600 คือใช้นาทีตรง ๆ, 2.25 คือหาร 90/40)', en: 'Time in hours: `40 min = 2/3 h`, so `E = 90 × 2/3 = 60 kW·h`. (3,600 uses minutes directly; 2.25 divides 90 by 40.)' },
      lesson: 'tang/physics/energy',
      calc: { got: () => 90 * (40 / 60), want: 60, tol: 1e-9 },
    },
    {
      id: 'q11',
      q: {
        th: 'รถยนต์มวล 1,000 kg เร่งจากหยุดนิ่งถึง 20 m/s ในเวลา 10 s บนถนนราบ กำลังเฉลี่ยที่ใช้เร่งเท่ากับกี่แรงม้า (ไม่คิดแรงเสียดทาน 1 hp = 746 W)',
        en: 'A 1,000 kg car accelerates from rest to 20 m/s in 10 s on a level road. What average power, in horsepower, goes into the acceleration? (Ignore friction; 1 hp = 746 W.)',
      },
      choices: ['26.8 hp', '20.0 hp', '53.6 hp', '2.68 hp', NONE],
      answer: 0,
      explain: {
        th: 'งาน = KE ที่เพิ่ม `½ × 1000 × 20² = 200,000 J` กำลังเฉลี่ย `P = W/t = 200,000/10 = 20,000 W` แปลงเป็นแรงม้า `20,000/746 ≈ 26.8 hp` (20.0 hp คือตอบเป็น kW ลืมแปลง, 53.6 hp ลืม ½)',
        en: 'Work = KE gained `½ × 1000 × 20² = 200,000 J`. Average power `P = W/t = 200,000/10 = 20,000 W`, and `20,000/746 ≈ 26.8 hp`. (20.0 hp is the kW figure, not converted; 53.6 hp drops the ½.)',
      },
      lesson: 'tang/physics/energy',
      calc: { got: () => (0.5 * 1000 * 20 ** 2) / 10 / 746, want: 26.8, tol: 0.05 },
    },
    {
      id: 'q12',
      q: {
        th: 'หย่อนกล่องมวล 10 kg ลงช้า ๆ ด้วยความเร็วคงที่เป็นระยะ 2.0 m ด้วยเชือก แรงตึงเชือก (แรงที่ประคองกล่อง) ทำงานกับกล่องเท่าใด (g = 9.8 m/s²)',
        en: 'A 10 kg box is lowered 2.0 m on a rope at constant speed. How much work does the rope (the supporting force) do on the box? (g = 9.8 m/s²)',
      },
      choices: ['196 J', '−196 J', '0 J', '−20 J', NONE],
      answer: 1,
      explain: {
        th: 'ความเร็วคงที่ แรงตึง = น้ำหนัก `mg = 98 N` ชี้ขึ้น แต่กล่องเคลื่อนลง (θ = 180°): `W = −98 × 2.0 = −196 J` ส่วนแรงโน้มถ่วงทำงาน +196 J งานสุทธิเป็นศูนย์ KE จึงไม่เปลี่ยน (0 J คืองานสุทธิ ไม่ใช่งานของเชือก)',
        en: 'At constant speed the tension equals the weight, `mg = 98 N`, upward, while the box moves down (θ = 180°): `W = −98 × 2.0 = −196 J`. Gravity does +196 J, so the net work is zero and KE is unchanged. (0 J is the net work, not the rope’s work.)',
      },
      lesson: 'tang/physics/energy',
      calc: { got: () => -10 * g * 2, want: -196, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 7 · Simple machines ─────────────────────────────────────────────────

const machines: Lesson = {
  id: 'machines',
  title: { th: 'เครื่องกลอย่างง่าย: คาน รอก พื้นเอียง ล้อกับเพลา เฟือง', en: 'Simple machines: levers, pulleys, ramps, wheels and gears' },
  summary: {
    th: 'เครื่องกลแลกแรงกับระยะ หลักของงาน การได้เปรียบเชิงกลจริง (AMA) และในอุดมคติ (IMA) ประสิทธิภาพ = AMA/IMA และสูตรของคาน พื้นเอียง ล้อกับเพลา รอก แม่แรงเกลียว รอกทด และเฟือง',
    en: 'Machines trade force for distance: the principle of work, actual and ideal mechanical advantage, efficiency = AMA/IMA, and the formulas for levers, ramps, wheel and axle, pulleys, jackscrews, chain hoists and gears.',
  },
  minutes: 25,
  weight: { th: 'ข้อสอบ 2025: รอกและเฟือง (Q76, Q86, Q87)', en: '2025 paper: pulleys and gears (Q76, Q86, Q87)' },
  group: PHY.mechanics,
  ref: SCHAUM(7),
  covers: ['S7:a-machine', 'S7:principle-of-work', 'S7:mechanical-advantage', 'S7:efficiency'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Machine', th: 'เครื่องกล' },
        { en: 'Load (output force)', th: 'โหลด / แรงที่เครื่องกลกระทำต่อของ' },
        { en: 'Effort (input force)', th: 'แรงพยายาม / แรงที่เราใส่' },
        { en: 'Fulcrum', th: 'จุดหมุนของคาน' },
        { en: 'Lever arm', th: 'แขนของแรง (ระยะจากจุดหมุน)' },
        { en: 'Actual mechanical advantage (AMA)', th: 'การได้เปรียบเชิงกลจริง', note: { th: 'อัตราส่วนแรง', en: 'the force ratio' } },
        { en: 'Ideal mechanical advantage (IMA)', th: 'การได้เปรียบเชิงกลในอุดมคติ', note: { th: 'อัตราส่วนระยะ', en: 'the distance ratio' } },
        { en: 'Efficiency (η)', th: 'ประสิทธิภาพ' },
        { en: 'Inclined plane', th: 'พื้นเอียง' },
        { en: 'Wheel and axle', th: 'ล้อกับเพลา' },
        { en: 'Fixed / movable pulley', th: 'รอกเดี่ยวตายตัว / รอกเคลื่อนที่' },
        { en: 'Block and tackle', th: 'ชุดรอกพวง' },
        { en: 'Jackscrew, pitch', th: 'แม่แรงเกลียว, ระยะเกลียว (ระยะที่ยกขึ้นต่อหนึ่งรอบ)' },
        { en: 'Gear ratio, idler gear', th: 'อัตราทดเฟือง, เฟืองตัวกลาง' },
      ],
    },

    { kind: 'heading', text: { th: '1. เครื่องกลคืออะไร (A machine)', en: '1. What a machine is' } },
    {
      kind: 'text',
      body: {
        th: '**เครื่องกล** คืออุปกรณ์ที่เปลี่ยน **ขนาด ทิศทาง หรือวิธี/ตำแหน่ง** ที่ใส่แรง เพื่อให้ทำงานได้สะดวกขึ้น เครื่องกลอย่างง่ายได้แก่ คาน (Lever) พื้นเอียง (Inclined plane) รอก (Pulley) ล้อกับเพลาหรือข้อเหวี่ยง (Wheel and axle, crank) และแม่แรงเกลียว (Jackscrew) เฟือง (Gear) และแม่แรงไฮดรอลิกก็ใช้หลักเดียวกัน\n\nสิ่งที่เครื่องกลทำไม่ได้คือ **ให้งานออกมามากกว่างานที่ใส่เข้าไป** เครื่องกลแค่ "แลก" แรงกับระยะ: ใช้แรงน้อยลงแต่ต้องออกแรงไกลขึ้น หรือกลับกัน เช่น รอกเดี่ยวตายตัวไม่ได้ลดแรงเลย แต่เปลี่ยนทิศให้เราดึงลงแทนการยกขึ้น',
        en: 'A **machine** is any device that changes the **size, direction or way** a force is applied, to make a job easier. The simple machines are the lever, the inclined plane, the pulley, the wheel and axle (or crank) and the jackscrew. Gears and the hydraulic jack work on the same idea.\n\nWhat no machine can do is **give out more work than goes in**. A machine only trades force for distance: less force over a longer distance, or the reverse. A single fixed pulley does not reduce the force at all; it changes the direction so you can pull down instead of lifting up.',
      },
    },

    { kind: 'heading', text: { th: '2. หลักของงาน (Principle of work)', en: '2. The principle of work' } },
    {
      kind: 'text',
      body: {
        th: 'สำหรับเครื่องกลที่ทำงานต่อเนื่อง พลังงานต้องลงบัญชีครบ: **งานที่ใส่ = งานที่มีประโยชน์ + งานที่เสียไปกับแรงเสียดทาน** (ถ้าทำงานแค่ช่วงสั้น ๆ งานที่ใส่บางส่วนอาจไปสะสมในเครื่อง เช่น สปริงข้างในถูกยืด หรือรอกเคลื่อนที่ถูกยกสูงขึ้น)\n\nถ้าไม่มีแรงเสียดทาน (เครื่องกลในอุดมคติ) งานเข้า = งานออก จึงได้ `F_in × d_in = F_out × d_out` นี่คือหัวใจของบท: ถ้าเชือกต้องดึงยาว 6 เท่าของระยะที่ของขึ้น แรงที่ใช้ก็น้อยลง 6 เท่า',
        en: 'For a machine running continuously, the energy books must balance: **work input = useful work output + work against friction**. (In a short operation some input may be stored inside, in a stretched spring or a raised movable pulley.)\n\nWith no friction (an ideal machine), work in = work out, so `F_in × d_in = F_out × d_out`. That is the heart of the chapter: if the rope moves 6 times as far as the load rises, the effort is 6 times smaller.',
      },
    },
    { kind: 'formula', label: { th: 'หลักของงาน', en: 'Principle of work' }, expr: 'W_in = W_out + W_friction' },
    {
      kind: 'formula',
      label: { th: 'เครื่องกลในอุดมคติ (ไม่มีแรงเสียดทาน)', en: 'Ideal machine (no friction)' },
      expr: 'F_in · d_in = F_out · d_out',
      vars: [
        { sym: 'F_in, d_in', meaning: { th: 'แรงที่เราใส่ และระยะที่จุดออกแรงเคลื่อน', en: 'effort and the distance it moves' } },
        { sym: 'F_out, d_out', meaning: { th: 'แรงที่กระทำต่อโหลด และระยะที่โหลดเคลื่อน', en: 'force on the load and the distance the load moves' } },
      ],
    },

    { kind: 'heading', text: { th: '3. การได้เปรียบเชิงกล (Mechanical advantage)', en: '3. Mechanical advantage' } },
    {
      kind: 'text',
      body: {
        th: 'มีสองแบบที่ต้องแยกให้ออก:\n\n- **AMA (Actual)** = **อัตราส่วนแรง** = แรงที่เครื่องกลกระทำต่อโหลด ÷ แรงที่เราใส่ วัดจากของจริง จึงรวมผลของแรงเสียดทานแล้ว\n- **IMA (Ideal)** = **อัตราส่วนระยะ** = ระยะที่แรงพยายามเคลื่อน ÷ ระยะที่โหลดเคลื่อน คิดจากรูปทรงของเครื่องกลล้วน ๆ\n\nเพราะมีแรงเสียดทานเสมอ **AMA < IMA** ทุกครั้งในเครื่องจริง โดยทั่วไปทั้งสองค่ามากกว่า 1 (ใช้แรงน้อยกว่าน้ำหนักของ) ถ้าโจทย์ถาม "แรงน้อยที่สุดที่เป็นไปได้" ให้คิดแบบไม่มีแรงเสียดทาน คือ `F = W/IMA`',
        en: 'Two kinds, and they must be kept apart:\n\n- **AMA (actual)** = **force ratio** = force the machine exerts on the load ÷ effort. It is measured, so friction is already in it.\n- **IMA (ideal)** = **distance ratio** = distance the effort moves ÷ distance the load moves. It comes from the geometry alone.\n\nBecause friction is always there, **AMA < IMA** in every real machine. Usually both are above 1 (the effort is less than the load). If a question asks for the "smallest possible force", assume no friction: `F = W/IMA`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การได้เปรียบเชิงกล', en: 'Mechanical advantage' },
      expr: 'AMA = F_load / F_effort      IMA = d_effort / d_load',
      vars: [
        { sym: 'AMA', meaning: { th: 'อัตราส่วนแรง (ไม่มีหน่วย)', en: 'force ratio (no unit)' } },
        { sym: 'IMA', meaning: { th: 'อัตราส่วนระยะ (ไม่มีหน่วย)', en: 'distance ratio (no unit)' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**IMA ของเครื่องกลแต่ละแบบ** (หาได้จากรูปทรง):\n\n- **คาน:** `IMA = แขนความพยายาม ÷ แขนโหลด` (วัดจากจุดหมุน ตั้งฉากกับแนวแรง) ได้จากสมดุลทอร์ก `W × b = F × a` คานมีสามแบบ: แบบที่ 1 จุดหมุนอยู่กลาง (ชะแลง กรรไกร) แบบที่ 2 โหลดอยู่กลาง (รถเข็นล้อเดียว ที่เปิดขวด) แบบที่ 3 แรงพยายามอยู่กลาง (แหนบ แขนคน: IMA น้อยกว่า 1 แต่ได้ระยะและความเร็ว) ถ้าแรงไม่ตั้งฉากกับคาน ให้ใช้ **แขนตั้งฉาก** `r sinθ` (θ = มุมระหว่างแรงกับคาน) ไม่ใช่ความยาวคานทั้งท่อน\n- **พื้นเอียง:** `IMA = ความยาวพื้นเอียง ÷ ความสูง = L/h`\n- **ล้อกับเพลา:** หมุนหนึ่งรอบ เชือกที่ล้อเลื่อน 2πR เชือกที่เพลาเลื่อน 2πr จึง `IMA = R/r` (ใช้รัศมีคู่กันหรือเส้นผ่านศูนย์กลางคู่กันก็ได้ อัตราส่วนเท่ากัน)\n- **รอก:** `IMA = จำนวนเส้นเชือกที่รับรอกเคลื่อนที่ (และโหลด)` เพราะเชือกเส้นเดียวตึงเท่ากันตลอด ระบบรอกซ้อนกันเป็นชั้น ๆ แต่ละรอกเคลื่อนที่แบ่งแรงครึ่งหนึ่ง สองชั้นจึงเหลือ ¼ ระวัง: ถ้าปลายเชือกที่เราดึงออกจากรอกเคลื่อนที่ **ขึ้นไปข้างบน** เส้นนั้นก็ดึงรอกเคลื่อนที่ขึ้นด้วย จึงนับรวม (เส้นที่ดึงลงผ่านรอกตายตัวไม่นับ)\n- **แม่แรงเกลียว:** ด้ามหมุนครบรอบ มือเคลื่อน 2πa (a = ความยาวด้าม) โหลดขึ้นหนึ่งระยะเกลียว p: `IMA = 2πa/p` ถ้าหมุนด้วยล้อ/พวงมาลัยเส้นผ่านศูนย์กลาง D (เช่น เครื่องอัดแบบเกลียว Screw press) ใช้ `IMA = πD/p`\n- **รอกทด (Differential pulley / chain hoist):** รอกบนสองลูกรัศมี R และ r ติดกัน `IMA = 2R/(R − r)` R กับ r ยิ่งใกล้กัน IMA ยิ่งสูง\n- **แม่แรงไฮดรอลิก:** `IMA = ระยะที่ลูกสูบเล็กเคลื่อน ÷ ระยะที่ลูกสูบใหญ่ยกขึ้น`\n- **เฟือง:** เฟืองที่ขบกันหมุนสวนทาง ความเร็วรอบแปรผกผันกับจำนวนฟัน `rpm₁ × T₁ = rpm₂ × T₂` ขับเฟืองเล็กไปเฟืองใหญ่: ช้าลงแต่ได้ทอร์กมากขึ้น เฟืองตัวกลาง (Idler) เปลี่ยนแค่ทิศ ไม่เปลี่ยนอัตราทด เฟืองเรียงแถวจำนวนคู่ ตัวสุดท้ายหมุนสวนตัวแรก จำนวนคี่หมุนทางเดียวกัน',
        en: '**IMA of each machine** (from its geometry):\n\n- **Lever:** `IMA = effort arm ÷ load arm` (measured from the fulcrum, perpendicular to the force), from the torque balance `W × b = F × a`. Three classes: class 1, fulcrum in the middle (crowbar, scissors); class 2, load in the middle (wheelbarrow, bottle opener); class 3, effort in the middle (tweezers, your forearm: IMA below 1, but you gain distance and speed). If a force is not perpendicular to the lever, use its **perpendicular arm** `r sinθ` (θ = angle between force and lever), not the full length.\n- **Inclined plane:** `IMA = length of the slope ÷ height = L/h`.\n- **Wheel and axle:** in one turn the rope on the wheel moves 2πR and the rope on the axle 2πr, so `IMA = R/r` (radii or diameters, as long as both are the same kind).\n- **Pulleys:** `IMA = number of rope segments supporting the movable pulley (and load)`, because one rope has the same tension all along. In stacked systems each movable pulley halves the force, so two stages give ¼. Watch out: if the free end you pull leaves the movable pulley **going upward**, that segment also pulls the movable pulley up, so it counts. (An end pulled down over a fixed pulley does not.)\n- **Jackscrew:** one full turn moves your hand 2πa (a = handle length) and lifts the load one pitch p: `IMA = 2πa/p`. Turned by a wheel of diameter D (a screw press, for example), `IMA = πD/p`.\n- **Differential pulley (chain hoist):** two joined upper pulleys of radii R and r: `IMA = 2R/(R − r)`. The closer R and r, the bigger the IMA.\n- **Hydraulic jack:** `IMA = distance the small piston moves ÷ distance the big piston rises`.\n- **Gears:** meshing gears turn opposite ways, and speed is inversely proportional to tooth count, `rpm₁ × T₁ = rpm₂ × T₂`. Driving a small gear into a big one: slower but more torque. An idler gear changes only the direction, not the ratio. In a row of gears, an even number makes the last turn opposite to the first; an odd number, the same way.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'IMA ของเครื่องกลแต่ละแบบ', en: 'IMA of each machine' },
      expr: 'lever a/b · ramp L/h · wheel R/r · pulleys n · jackscrew 2πa/p · chain hoist 2R/(R − r)',
      vars: [
        { sym: 'a, b', meaning: { th: 'แขนความพยายาม และแขนโหลด จากจุดหมุน (m)', en: 'effort arm and load arm from the fulcrum (m)' } },
        { sym: 'L, h', meaning: { th: 'ความยาวพื้นเอียง และความสูง (m)', en: 'slope length and height (m)' } },
        { sym: 'R, r', meaning: { th: 'รัศมีล้อ และรัศมีเพลา (หรือรอกใหญ่/เล็ก)', en: 'wheel and axle radii (or large and small pulley)' } },
        { sym: 'n', meaning: { th: 'จำนวนเส้นเชือกที่รับรอกเคลื่อนที่', en: 'rope segments supporting the movable pulley' } },
        { sym: 'p', meaning: { th: 'ระยะเกลียว (m ต่อรอบ)', en: 'pitch (m per turn)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'เฟือง', en: 'Gears' },
      expr: 'rpm₁ × T₁ = rpm₂ × T₂',
      vars: [{ sym: 'T', meaning: { th: 'จำนวนฟันเฟือง', en: 'number of teeth' } }],
    },
    {
      kind: 'figure',
      id: 'pm2-machine',
      params: { kind: 0, load: 600, eff: 80, a: 2, b: 0.5 },
      caption: {
        th: 'สลับดู คาน / พื้นเอียง / ล้อกับเพลา: IMA มาจากรูปทรง แรงจริง = W ÷ (η × IMA) ดูบรรทัดสุดท้าย งานเข้ามากกว่างานออกเสมอเมื่อ η < 100%',
        en: 'Switch between lever, ramp and wheel and axle. IMA comes from the shape; the real effort is W ÷ (η × IMA). The last rows show work in always exceeds work out when η < 100%.',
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
      kind: 'figure',
      id: 'phy-gears',
      params: { count: 4, first: 12, last: 24, rpm: 10 },
      caption: {
        th: 'ลองเปลี่ยนจำนวนเฟือง 2 → 3 → 4: ทิศของเฟืองสุดท้ายสลับทุกครั้ง แต่ความเร็วรอบขึ้นกับฟันของเฟืองแรกและสุดท้ายเท่านั้น',
        en: 'Change the count 2 → 3 → 4: the last gear flips direction each time, but its speed depends only on the first and last tooth counts.',
      },
    },

    { kind: 'heading', text: { th: '4. ประสิทธิภาพ (Efficiency)', en: '4. Efficiency' } },
    {
      kind: 'text',
      body: {
        th: '**ประสิทธิภาพ** บอกว่างานที่ใส่เข้าไปออกมาเป็นงานที่มีประโยชน์ได้กี่ส่วน คิดได้สามแบบซึ่งให้ค่าเดียวกัน: งานออก ÷ งานเข้า, กำลังออก ÷ กำลังเข้า, หรือ AMA ÷ IMA (ลองพิสูจน์: `AMA/IMA = (W/F)/(d_in/d_out) = W·d_out / F·d_in = งานออก/งานเข้า`)\n\nประสิทธิภาพน้อยกว่า 1 (100%) เสมอ ถ้าคำนวณได้เกิน 100% แปลว่าสลับเศษส่วนแล้ว เวลาใช้ในสูตรให้แปลงเปอร์เซ็นต์เป็นทศนิยมก่อน (80% = 0.80)\n\nโจทย์ที่พบบ่อย: มอเตอร์ที่ระบุ "กำลังออก" กับประสิทธิภาพ ถามกำลังที่ต้องจ่าย `P_in = P_out/η` หรือ รู้ IMA และ η หาแรงจริง `F = W/(η × IMA)` หรือกลับกัน รู้แรงพยายาม หาโหลดที่ยกได้ `W = η × IMA × F`',
        en: '**Efficiency** says what fraction of the work put in comes out as useful work. Three forms give the same number: work out ÷ work in, power out ÷ power in, or AMA ÷ IMA. (Proof: `AMA/IMA = (W/F)/(d_in/d_out) = W·d_out / F·d_in = work out/work in`.)\n\nEfficiency is always below 1 (100%). If you get more than 100%, a fraction is upside down. Turn percentages into decimals before using them (80% = 0.80).\n\nCommon questions: a motor rated by its output with a given efficiency, asking the power drawn, `P_in = P_out/η`; or a known IMA and η, asking the real effort, `F = W/(η × IMA)`; or the reverse, a known effort, asking the load it lifts, `W = η × IMA × F`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ประสิทธิภาพ', en: 'Efficiency' },
      expr: 'η = W_out / W_in = P_out / P_in = AMA / IMA',
      vars: [{ sym: 'η', meaning: { th: 'เป็นทศนิยมหรือเปอร์เซ็นต์ น้อยกว่า 1 เสมอ', en: 'a decimal or a percentage, always below 1' } }],
    },
    { kind: 'formula', label: { th: 'แรงจริงที่ต้องใช้', en: 'Real effort needed' }, expr: 'F = W / AMA = W / (η × IMA)' },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q86 (style)',
      q: {
        th: 'ระบบรอกมีเชือก 4 เส้นรับรอกเคลื่อนที่ที่แขวนของหนัก 500 kg ต้องออกแรงเท่ากับยกมวลกี่ kg (ไม่คิดแรงเสียดทานและมวลรอก)',
        en: 'In a pulley system, 4 rope segments support the moving block carrying a 500 kg load. The effort equals lifting how many kg? (Ignore friction and pulley mass.)',
      },
      choices: ['100 kg', '125 kg', '150 kg', '200 kg', NONE],
      answer: 1,
      steps: [
        { th: 'IMA = จำนวนเส้นที่รับรอกเคลื่อนที่ = 4 ไม่มีแรงเสียดทานจึง AMA = IMA', en: 'IMA = number of supporting segments = 4. No friction, so AMA = IMA.' },
        { th: 'แรงที่ใช้ = น้ำหนัก ÷ 4 = `500 ÷ 4 = 125 kg` (คิดเป็นแรง `125 × 9.8 = 1,225 N`) ตอบ B', en: 'Effort = load ÷ 4 = `500 ÷ 4 = 125 kg` (as a force, `125 × 9.8 = 1,225 N`). Answer B.' },
      ],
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
        NONE,
      ],
      answer: 2,
      steps: [
        { th: 'เชือกเส้นเดียวกันตึงเท่ากันตลอดเส้น = T ข้างซ้ายได้แรงขึ้น 2T ข้างขวาได้ T', en: 'One rope has the same tension T everywhere. The left mass is held up by 2T, the right by T.' },
        { th: 'ถ้า T พอดีพยุงข้างขวา (T = mg) ข้างซ้ายจะได้ 2mg มากกว่าน้ำหนักตัวเอง จึงถูกดึงขึ้น ข้างขวาจึงเคลื่อนลง ตอบ C', en: 'If T just holds the right mass (T = mg), the left gets 2mg, more than its weight, so it rises and the right side moves down. Answer C.' },
      ],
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
        NONE,
      ],
      answer: 2,
      steps: [
        { th: 'ทิศ: 1 ตามเข็ม → 2 ทวน → 3 ตาม → 4 ทวน (จำนวนคู่ ตัวสุดท้ายสวนตัวแรก)', en: 'Direction: 1 clockwise → 2 counter → 3 clockwise → 4 counter (an even count reverses).' },
        { th: 'ความเร็ว: เฟืองกลางเป็นเฟืองตัวกลาง ไม่เปลี่ยนอัตราทด `10 × 12/24 = 5 rpm` เฟืองใหญ่กว่าหมุนช้ากว่า ตอบ C', en: 'Speed: the middle gears are idlers and do not change the ratio, `10 × 12/24 = 5 rpm`; the bigger gear turns slower. Answer C.' },
      ],
      calc: { got: () => (10 * 12) / 24, want: 5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ดันตู้สินค้ามวล 180 kg ขึ้นทางลาดยาว 6.0 m ไปบนกระบะรถสูง 1.2 m ต้องใช้แรงดันจริงขนานทางลาด 450 N ประสิทธิภาพของทางลาดเท่าใด (g = 9.8 m/s²)',
        en: 'A 180 kg cargo container is pushed up a 6.0 m ramp onto a truck bed 1.2 m high, and the actual push (parallel to the ramp) is 450 N. What is the efficiency of the ramp? (g = 9.8 m/s²)',
      },
      choices: ['25%', '128%', '64%', '78%', NONE],
      answer: 3,
      steps: [
        { th: 'IMA จากรูปทรง: `IMA = L/h = 6.0/1.2 = 5.0`', en: 'IMA from the geometry: `IMA = L/h = 6.0/1.2 = 5.0`.' },
        { th: 'น้ำหนัก `W = 180 × 9.8 = 1,764 N` และ `AMA = W/F = 1,764/450 = 3.92`', en: 'Weight `W = 180 × 9.8 = 1,764 N`, and `AMA = W/F = 1,764/450 = 3.92`.' },
        { th: '`η = AMA/IMA = 3.92/5.0 = 0.784 ≈ 78%` ตอบ D', en: '`η = AMA/IMA = 3.92/5.0 = 0.784 ≈ 78%`. Answer D.' },
        { th: 'เช็กด้วยงาน: งานออก `1,764 × 1.2 = 2,117 J` งานเข้า `450 × 6.0 = 2,700 J` อัตราส่วน 0.784 เท่ากัน (128% คือสลับเศษส่วน)', en: 'Check with work: out `1,764 × 1.2 = 2,117 J`, in `450 × 6.0 = 2,700 J`, ratio 0.784 again. (128% is the fraction upside down.)' },
      ],
      calc: { got: () => ((180 * g) / 450 / (6 / 1.2)) * 100, want: 78, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'รอกไฟฟ้าในโรงซ่อมยกเครื่องยนต์มวล 400 kg ขึ้นสูง 2.5 m ในเวลา 10 s มอเตอร์กินไฟ 1.5 kW ประสิทธิภาพของระบบเท่าใด (g = 9.8 m/s²)',
        en: 'A workshop hoist lifts a 400 kg engine 2.5 m in 10 s, and its motor draws 1.5 kW. What is the efficiency of the system? (g = 9.8 m/s²)',
      },
      choices: ['65%', '15%', '153%', '98%', NONE],
      answer: 0,
      steps: [
        { th: 'งานออก `= mgh = 400 × 9.8 × 2.5 = 9,800 J` กำลังออก `= 9,800/10 = 980 W`', en: 'Work out `= mgh = 400 × 9.8 × 2.5 = 9,800 J`; power out `= 9,800/10 = 980 W`.' },
        { th: '`η = P_out/P_in = 980/1,500 = 0.653 ≈ 65%` ตอบ A', en: '`η = P_out/P_in = 980/1,500 = 0.653 ≈ 65%`. Answer A.' },
      ],
      calc: { got: () => ((400 * g * 2.5) / 10 / 1500) * 100, want: 65, tol: 0.5 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'สำหรับเครื่องกลจริงทุกเครื่อง ข้อใดถูกเสมอ', en: 'Which is always true for a real machine?' },
      choices: [{ th: 'AMA = IMA', en: 'AMA = IMA' }, { th: 'AMA > IMA', en: 'AMA > IMA' }, { th: 'AMA < IMA', en: 'AMA < IMA' }, { th: 'IMA < 1', en: 'IMA < 1' }],
      answer: 2,
      why: { th: 'แรงเสียดทานทำให้ต้องใช้แรงมากกว่าในอุดมคติ AMA จึงน้อยกว่า IMA และ η = AMA/IMA < 1', en: 'Friction makes the effort larger than ideal, so AMA is less than IMA and η = AMA/IMA < 1.' },
    },
    {
      kind: 'check',
      q: {
        th: 'ชะแลงยาว 1.5 m จุดหมุนห่างจากปลายที่งัดของ 0.10 m ออกแรงที่ปลายอีกข้าง ต้องใช้แรงอย่างน้อยเท่าใดจึงจะงัดของหนัก 700 N ได้',
        en: 'A 1.5 m crowbar has its fulcrum 0.10 m from the load end, and the effort is applied at the other end. What minimum effort lifts a 700 N load?',
      },
      choices: ['46.7 N', '50 N', '9,800 N', '105 N'],
      answer: 1,
      why: { th: 'แขนความพยายาม `1.5 − 0.10 = 1.4 m` แขนโหลด 0.10 m: `IMA = 1.4/0.10 = 14` แรงน้อยสุด `700/14 = 50 N` (46.7 N ใช้ความยาวทั้งหมด 1.5 m เป็นแขน)', en: 'Effort arm `1.5 − 0.10 = 1.4 m`, load arm 0.10 m: `IMA = 1.4/0.10 = 14`, so the minimum effort is `700/14 = 50 N`. (46.7 N uses the whole 1.5 m as the arm.)' },
      calc: { got: () => (700 * 0.1) / (1.5 - 0.1), want: 50, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'ล้อกับเพลา ล้อรัศมี 30 cm เพลารัศมี 5 cm ออกแรง 60 N ที่ขอบล้อ ยกของ 300 N ได้ ประสิทธิภาพเท่าใด',
        en: 'A wheel and axle has a 30 cm wheel radius and a 5 cm axle radius. A 60 N effort on the rim lifts a 300 N load. What is the efficiency?',
      },
      choices: ['120%', '50%', '17%', '83%'],
      answer: 3,
      why: { th: '`IMA = R/r = 30/5 = 6` และ `AMA = 300/60 = 5` ดังนั้น `η = 5/6 = 0.833 ≈ 83%`', en: '`IMA = R/r = 30/5 = 6` and `AMA = 300/60 = 5`, so `η = 5/6 = 0.833 ≈ 83%`.' },
      calc: { got: () => (300 / 60 / (30 / 5)) * 100, want: 83, tol: 0.5 },
    },
    {
      kind: 'check',
      q: {
        th: 'แม่แรงเกลียวยกหางเครื่องบินมีด้ามยาว 0.35 m ระยะเกลียว 4.0 mm ประสิทธิภาพ 25% ต้องออกแรงตั้งฉากที่ปลายด้ามเท่าใดเพื่อยกมวล 1,000 kg (g = 9.8 m/s²)',
        en: 'A tail-stand jackscrew has a 0.35 m handle, a 4.0 mm pitch and 25% efficiency. What force, perpendicular at the end of the handle, lifts 1,000 kg? (g = 9.8 m/s²)',
      },
      choices: ['18 N', '39 N', '71 N', '9,800 N'],
      answer: 2,
      why: {
        th: '`IMA = 2πa/p = 2π × 0.35 / 0.004 ≈ 550` และ `AMA = 0.25 × 550 ≈ 137` แรง `= 9,800/137 ≈ 71 N` (18 N คือลืมประสิทธิภาพ)',
        en: '`IMA = 2πa/p = 2π × 0.35 / 0.004 ≈ 550` and `AMA = 0.25 × 550 ≈ 137`, so the force is `9,800/137 ≈ 71 N`. (18 N ignores the efficiency.)',
      },
      calc: { got: () => (1000 * g) / (0.25 * ((2 * Math.PI * 0.35) / 0.004)), want: 71, tol: 0.5 },
    },
    {
      kind: 'check',
      q: { th: 'เฟือง 3 ตัวขบกันเป็นแถว เฟืองแรกหมุนตามเข็มนาฬิกา เฟืองตัวที่ 3 หมุนทางใด', en: 'Three gears mesh in a row and the first turns clockwise. Which way does the third turn?' },
      choices: [{ th: 'ตามเข็มนาฬิกา', en: 'Clockwise' }, { th: 'ทวนเข็มนาฬิกา', en: 'Counterclockwise' }, { th: 'ไม่หมุน', en: 'It does not turn' }, { th: 'ขึ้นกับจำนวนฟัน', en: 'It depends on the teeth' }],
      answer: 0,
      why: { th: 'ทุกคู่ที่ขบกันสลับทิศ: ตาม → ทวน → ตาม จำนวนคี่หมุนทางเดียวกับตัวแรก จำนวนฟันมีผลแค่ความเร็ว', en: 'Each meshing pair reverses: clockwise → counter → clockwise. An odd count turns the same way as the first; tooth counts affect only speed.' },
    },
    {
      kind: 'check',
      q: { th: 'มีคนอ้างว่าสร้างเครื่องกลประสิทธิภาพ 110% ได้ ข้อใดอธิบายถูก', en: 'Someone claims a machine with 110% efficiency. Which statement is right?' },
      choices: [
        { th: 'เป็นไปได้ถ้า IMA สูงมาก', en: 'Possible if the IMA is very large' },
        { th: 'เป็นไปไม่ได้ เพราะงานออกมากกว่างานเข้าขัดกับกฎอนุรักษ์พลังงาน', en: 'Impossible: more work out than in breaks conservation of energy' },
        { th: 'เป็นไปได้ถ้าหล่อลื่นดีมาก', en: 'Possible with very good lubrication' },
        { th: 'เป็นไปได้ถ้าใช้รอกหลายลูก', en: 'Possible with many pulleys' },
      ],
      answer: 1,
      why: { th: 'หลักของงาน: `W_in = W_out + W_friction` งานออกจึงไม่มีทางเกินงานเข้า IMA สูงแค่ลดแรง แต่ต้องออกแรงไกลขึ้น', en: 'Principle of work: `W_in = W_out + W_friction`, so work out can never exceed work in. A high IMA only lowers the force, over a longer distance.' },
    },
    {
      kind: 'check',
      q: {
        th: 'ชุดรอกพวงมี IMA = 30 และประสิทธิภาพ 70% ถ้าออกแรงดึงได้ 80 N จะยกของหนักได้สูงสุดเท่าใด',
        en: 'A block and tackle has IMA = 30 and 70% efficiency. With an 80 N pull, what is the heaviest load it can lift?',
      },
      choices: ['2,400 N', '114 N', '3,429 N', '1,680 N'],
      answer: 3,
      why: {
        th: '`AMA = η × IMA = 0.70 × 30 = 21` โหลด `W = AMA × F = 21 × 80 = 1,680 N` (2,400 N ลืมประสิทธิภาพ 3,429 N หารด้วย η แทนการคูณ)',
        en: '`AMA = η × IMA = 0.70 × 30 = 21`, so the load is `W = AMA × F = 21 × 80 = 1,680 N`. (2,400 N ignores the efficiency; 3,429 N divides by η instead of multiplying.)',
      },
      calc: { got: () => 0.7 * 30 * 80, want: 1680, tol: 1e-9 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- สลับ AMA (แรง) กับ IMA (ระยะ) ให้จำว่า "I = ideal = ระยะ (เรขาคณิต)"\n- ประสิทธิภาพเกิน 100% แปลว่าเศษส่วนกลับหัว\n- รอก: นับเฉพาะเส้นที่ดึงรอกเคลื่อนที่ขึ้น เส้นที่ผู้ดึงจับลงล่างผ่านรอกตายตัวไม่นับ แต่ถ้าปลายที่ดึงออกจากรอกเคลื่อนที่ขึ้นไปตรง ๆ ให้นับ\n- คานที่แรงเอียง: ใช้แขนตั้งฉาก r sinθ\n- ล้อกับเพลาและแม่แรงเกลียว: หน่วยต้องเหมือนกัน (cm กับ cm, mm แปลงเป็น m)\n- โจทย์ให้มวล (kg) ต้องคูณ g เป็นแรงก่อนหา AMA แต่ถ้าตัวเลือกเป็น kg ก็ตอบเป็น kg ได้\n- มอเตอร์ "x แรงม้า" มักหมายถึงกำลังออก กำลังที่ต้องจ่าย = กำลังออก/η',
        en: 'Where people slip in this chapter:\n\n- Mixing up AMA (forces) and IMA (distances). Remember "I = ideal = distances (geometry)".\n- An efficiency above 100% means a fraction is upside down.\n- Pulleys: count only the segments pulling the movable pulley up. The end you pull down over a fixed pulley does not count, but an end pulled straight up from the movable pulley does.\n- A slanted force on a lever: use the perpendicular arm r sinθ.\n- Wheel and axle, jackscrew: keep the units the same (cm with cm, mm into m).\n- A load given in kg must be multiplied by g to get a force for AMA, unless the choices are in kg too.\n- A motor rated "x hp" usually means output power; the power drawn is output/η.',
      },
    },
    { kind: 'see', to: 'tang/physics/equilibrium', label: { th: 'ทบทวน: สมดุลของแรง (ใช้กับคานและรอก)', en: 'Review: equilibrium of forces (used for levers and pulleys)' } },
    { kind: 'see', to: 'tang/physics/momentum', label: { th: 'ต่อด้วย: การดลและโมเมนตัม', en: 'Next up: impulse and momentum' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'เครื่องกลอย่างง่าย "ทำไม่ได้" ในข้อใด', en: 'Which of these can a simple machine NOT do?' },
      choices: [
        { th: 'เปลี่ยนทิศของแรง', en: 'Change the direction of a force' },
        { th: 'ทำให้แรงที่ใช้น้อยกว่าน้ำหนักของ', en: 'Make the effort smaller than the load' },
        { th: 'ให้งานออกมากกว่างานที่ใส่เข้าไป', en: 'Give out more work than is put in' },
        { th: 'เปลี่ยนตำแหน่งที่ออกแรง', en: 'Change where the force is applied' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'เครื่องกลแลกแรงกับระยะได้ แต่งานออกไม่มีทางเกินงานเข้า (หลักของงาน / อนุรักษ์พลังงาน)', en: 'A machine can trade force for distance, but work out can never exceed work in (principle of work, conservation of energy).' },
      lesson: 'tang/physics/machines',
    },
    {
      id: 'q2',
      q: { th: 'ระบบรอกชุดหนึ่ง ดึงเชือกลง 3.0 m ของถูกยกขึ้น 0.50 m IMA ของระบบเท่าใด', en: 'In a hoist, pulling the rope down 3.0 m raises the load 0.50 m. What is the IMA?' },
      choices: ['6', '1.5', '0.17', '3.5', NONE],
      answer: 0,
      explain: { th: '`IMA = d_effort/d_load = 3.0/0.50 = 6` (0.17 คือกลับเศษส่วน)', en: '`IMA = d_effort/d_load = 3.0/0.50 = 6`. (0.17 is the fraction upside down.)' },
      lesson: 'tang/physics/machines',
      calc: { got: () => 3.0 / 0.5, want: 6 },
    },
    {
      id: 'q3',
      q: { th: 'เครื่องกลมี IMA = 6 และประสิทธิภาพ 80% ต้องใช้แรงพยายามเท่าใดจึงยกของ 1,200 N ได้', en: 'A machine has IMA = 6 and 80% efficiency. What effort lifts a 1,200 N load?' },
      choices: ['200 N', '250 N', '160 N', '5,760 N', NONE],
      answer: 1,
      explain: { th: '`AMA = η × IMA = 0.80 × 6 = 4.8` แรง `F = 1,200/4.8 = 250 N` (200 N คือแรงในอุดมคติ ไม่คิดแรงเสียดทาน)', en: '`AMA = η × IMA = 0.80 × 6 = 4.8`, so `F = 1,200/4.8 = 250 N`. (200 N is the ideal effort with no friction.)' },
      lesson: 'tang/physics/machines',
      calc: { got: () => 1200 / (0.8 * 6), want: 250, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: {
        th: 'ดันรถเข็นมวล 90 kg ขึ้นทางลาดลื่นยาว 5.0 m สูง 0.80 m ด้วยแรงขนานทางลาด ต้องใช้แรงอย่างน้อยเท่าใด (ไม่มีแรงเสียดทาน g = 9.8 m/s²)',
        en: 'A 90 kg trolley is pushed up a frictionless ramp 5.0 m long and 0.80 m high by a force parallel to the ramp. What minimum force is needed? (No friction, g = 9.8 m/s².)',
      },
      choices: ['882 N', '5,513 N', '141 N', '176 N', NONE],
      answer: 2,
      explain: { th: 'ไม่มีแรงเสียดทาน งานเข้า = งานออก: `F × 5.0 = 90 × 9.8 × 0.80` → `F = 705.6/5.0 ≈ 141 N` หรือ `F = W/IMA = 882/6.25`', en: 'No friction, so work in = work out: `F × 5.0 = 90 × 9.8 × 0.80` → `F = 705.6/5.0 ≈ 141 N`, or `F = W/IMA = 882/6.25`.' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (90 * g * 0.8) / 5, want: 141, tol: 0.5 },
    },
    {
      id: 'q5',
      q: { th: 'รถเข็นล้อเดียว (Wheelbarrow) เป็นคานแบบใด', en: 'What kind of lever is a wheelbarrow?' },
      choices: [
        { th: 'แบบที่ 1: จุดหมุนอยู่ระหว่างแรงพยายามกับโหลด', en: 'Class 1: fulcrum between effort and load' },
        { th: 'แบบที่ 2: โหลดอยู่ระหว่างจุดหมุนกับแรงพยายาม', en: 'Class 2: load between fulcrum and effort' },
        { th: 'แบบที่ 3: แรงพยายามอยู่ระหว่างจุดหมุนกับโหลด', en: 'Class 3: effort between fulcrum and load' },
        { th: 'ไม่ใช่คาน', en: 'It is not a lever' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'ล้อเป็นจุดหมุน ของอยู่ในกระบะตรงกลาง มือยกที่ปลายด้าม แขนความพยายามยาวกว่าแขนโหลดเสมอ IMA จึงมากกว่า 1', en: 'The wheel is the fulcrum, the load sits in the middle, your hands lift at the end. The effort arm is always longer than the load arm, so IMA > 1.' },
      lesson: 'tang/physics/machines',
    },
    {
      id: 'q6',
      q: { th: 'เครื่องกลเครื่องหนึ่งต้องใส่งาน 2,000 J เพื่อให้ได้งานที่มีประโยชน์ 1,500 J ประสิทธิภาพเท่าใด', en: 'A machine needs 2,000 J of input to do 1,500 J of useful work. What is its efficiency?' },
      choices: ['133%', '25%', '50%', '75%', NONE],
      answer: 3,
      explain: { th: '`η = W_out/W_in = 1,500/2,000 = 0.75 = 75%` อีก 500 J เสียไปกับแรงเสียดทาน', en: '`η = W_out/W_in = 1,500/2,000 = 0.75 = 75%`. The other 500 J went to friction.' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (1500 / 2000) * 100, want: 75, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'มอเตอร์มีกำลังออก 10 แรงม้า ประสิทธิภาพ 85% เมื่อทำงานเต็มกำลังจะกินไฟกี่กิโลวัตต์', en: 'A motor rated at 10 hp output has 85% efficiency. How many kilowatts does it draw at full output?' },
      choices: ['6.34 kW', '7.46 kW', '8.78 kW', '11.8 kW', NONE],
      answer: 2,
      explain: { th: '`P_out = 10 × 746 = 7,460 W` และ `P_in = P_out/η = 7,460/0.85 ≈ 8,780 W = 8.78 kW` (6.34 คือคูณ η แทนการหาร 11.8 ลืมแปลงแรงม้า)', en: '`P_out = 10 × 746 = 7,460 W` and `P_in = P_out/η = 7,460/0.85 ≈ 8,780 W = 8.78 kW`. (6.34 multiplies by η instead of dividing; 11.8 skips the hp conversion.)' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (10 * 746) / 0.85 / 1000, want: 8.78, tol: 0.005 },
    },
    {
      id: 'q8',
      q: {
        th: 'ล้อกับเพลา ล้อเส้นผ่านศูนย์กลาง 40 cm เพลาเส้นผ่านศูนย์กลาง 8 cm ออกแรง 50 N ยกของได้ 200 N ประสิทธิภาพเท่าใด',
        en: 'A wheel and axle has a 40 cm wheel diameter and an 8 cm axle diameter. A 50 N effort lifts a 200 N load. What is the efficiency?',
      },
      choices: ['125%', '80%', '25%', '20%', NONE],
      answer: 1,
      explain: { th: '`IMA = 40/8 = 5` (เส้นผ่านศูนย์กลางคู่กันใช้ได้) `AMA = 200/50 = 4` ดังนั้น `η = 4/5 = 80%`', en: '`IMA = 40/8 = 5` (diameters with diameters is fine), `AMA = 200/50 = 4`, so `η = 4/5 = 80%`.' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (200 / 50 / (40 / 8)) * 100, want: 80, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'เฟืองขับ 40 ฟัน หมุน 600 rpm ขบกับเฟืองตาม 15 ฟัน เฟืองตามหมุนกี่ rpm', en: 'A 40-tooth driving gear at 600 rpm meshes with a 15-tooth gear. How fast does the 15-tooth gear turn?' },
      choices: ['225 rpm', '600 rpm', '2,400 rpm', '1,600 rpm', NONE],
      answer: 3,
      explain: { th: '`rpm₂ = rpm₁ × T₁/T₂ = 600 × 40/15 = 1,600 rpm` เฟืองเล็กหมุนเร็วกว่า (225 คือกลับอัตราส่วน)', en: '`rpm₂ = rpm₁ × T₁/T₂ = 600 × 40/15 = 1,600 rpm`; the smaller gear turns faster. (225 inverts the ratio.)' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (600 * 40) / 15, want: 1600, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'รอกทด (Chain hoist) มีรอกบนสองลูกติดกัน รัศมี 12 cm และ 11 cm IMA ของรอกทดเท่าใด', en: 'A differential chain hoist has two joined upper pulleys of radii 12 cm and 11 cm. What is its IMA?' },
      choices: ['12', '1.1', '2', '24', NONE],
      answer: 3,
      explain: { th: '`IMA = 2R/(R − r) = 2 × 12/(12 − 11) = 24` รัศมียิ่งใกล้กัน IMA ยิ่งมาก', en: '`IMA = 2R/(R − r) = 2 × 12/(12 − 11) = 24`. The closer the radii, the bigger the IMA.' },
      lesson: 'tang/physics/machines',
      calc: { got: () => (2 * 12) / (12 - 11), want: 24 },
    },
    {
      id: 'q11',
      q: {
        th: 'คานยาว จุดหมุนห่างจากโหลด 0.20 m (โหลดกดตั้งฉากกับคาน) ออกแรงที่อีกปลายซึ่งห่างจุดหมุน 0.80 m แต่แรงทำมุม 30° กับตัวคาน IMA ของคานเท่าใด',
        en: 'A lever has the load 0.20 m from the fulcrum (pressing perpendicular to the bar). The effort acts at the other end, 0.80 m from the fulcrum, but at 30° to the bar. What is the IMA?',
      },
      choices: ['2.0', '4.0', '3.46', '0.5', NONE],
      answer: 0,
      explain: {
        th: 'แขนของแรงพยายามต้องวัดตั้งฉากกับแนวแรง: `0.80 × sin30° = 0.40 m` ดังนั้น `IMA = 0.40/0.20 = 2.0` (4.0 คือลืมมุม 3.46 ใช้ cos30° ผิด 0.5 กลับเศษส่วน)',
        en: 'The effort arm is measured perpendicular to the force: `0.80 × sin30° = 0.40 m`, so `IMA = 0.40/0.20 = 2.0`. (4.0 ignores the angle; 3.46 wrongly uses cos30°; 0.5 is upside down.)',
      },
      lesson: 'tang/physics/machines',
      calc: { got: () => (0.8 * Math.sin(rad(30))) / 0.2, want: 2.0, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: {
        th: 'ระบบรอกเคลื่อนที่สองชั้นซ้อนกัน: ของหนัก 800 N แขวนกับรอกเคลื่อนที่ลูกล่างซึ่งรับด้วยเชือก 2 เส้น เชือกเส้นหนึ่งไปแขวนรอกเคลื่อนที่ลูกบนซึ่งรับด้วยเชือก 2 เส้นเช่นกัน ต้องใช้แรงดึงปลายเชือกเท่าใด (ไม่คิดแรงเสียดทานและมวลรอก)',
        en: 'Two movable pulleys are stacked: an 800 N load hangs from the lower movable pulley, held by 2 segments; one of those ropes hangs from an upper movable pulley, also held by 2 segments. What pull on the free end is needed? (Ignore friction and pulley mass.)',
      },
      choices: ['200 N', '400 N', '267 N', '100 N', NONE],
      answer: 0,
      explain: {
        th: 'รอกเคลื่อนที่แต่ละชั้นแบ่งแรงครึ่งหนึ่ง: `800 → 400 → 200 N` ระบบนี้ IMA = 2 × 2 = 4 (400 N คิดแค่ชั้นเดียว 267 N นับเป็น 3 เส้น)',
        en: 'Each movable stage halves the force: `800 → 400 → 200 N`. The IMA is 2 × 2 = 4. (400 N counts only one stage; 267 N counts 3 segments.)',
      },
      lesson: 'tang/physics/machines',
      calc: { got: () => 800 / 2 / 2, want: 200, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 8 · Impulse and momentum ────────────────────────────────────────────

const momentum: Lesson = {
  id: 'momentum',
  title: { th: 'การดลและโมเมนตัม', en: 'Impulse and momentum' },
  summary: {
    th: 'โมเมนตัม p = mv การดล FΔt = Δp กฎอนุรักษ์โมเมนตัม การชนและการระเบิด การชนแบบยืดหยุ่นสมบูรณ์ สัมประสิทธิ์การกระดอนกลับ e และจุดศูนย์กลางมวล',
    en: 'Momentum p = mv, impulse FΔt = Δp, conservation of momentum, collisions and explosions, perfectly elastic collisions, the coefficient of restitution e and the center of mass.',
  },
  minutes: 30,
  weight: { th: 'ข้อสอบ 2025: 4 ข้อ (Q28, Q31, Q36, Q39)', en: '2025 paper: 4 questions (Q28, Q31, Q36, Q39)' },
  group: PHY.mechanics,
  ref: SCHAUM(8),
  covers: [
    'S8:linear-momentum',
    'S8:impulse',
    'S8:impulse-causes-change-in-momentum',
    'S8:conservation-of-linear-momentum',
    'S8:collisions-and-explosions',
    'S8:perfectly-elastic-collision',
    'S8:coefficient-of-restitution',
    'S8:center-of-mass',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Linear momentum (p)', th: 'โมเมนตัมเชิงเส้น', note: { th: 'เวกเตอร์ หน่วย kg·m/s', en: 'a vector, in kg·m/s' } },
        { en: 'Impulse', th: 'การดล', note: { th: 'เวกเตอร์ หน่วย N·s', en: 'a vector, in N·s' } },
        { en: 'Net external force', th: 'แรงภายนอกลัพธ์' },
        { en: 'Internal force', th: 'แรงภายในระบบ' },
        { en: 'Conservation of momentum', th: 'กฎอนุรักษ์โมเมนตัม' },
        { en: 'Collision / explosion', th: 'การชน / การระเบิด (แยกตัว)' },
        { en: 'Recoil', th: 'แรงถีบกลับ / การถอยหลัง (เช่น ปืนถีบตอนยิง)' },
        { en: 'Perfectly elastic collision', th: 'การชนแบบยืดหยุ่นสมบูรณ์', note: { th: 'KE ไม่หาย', en: 'no KE lost' } },
        { en: 'Inelastic / perfectly inelastic collision', th: 'การชนแบบไม่ยืดหยุ่น / ไม่ยืดหยุ่นสมบูรณ์ (ติดกันไป)' },
        { en: 'Coefficient of restitution (e)', th: 'สัมประสิทธิ์การกระดอนกลับ (สัมประสิทธิ์การคืนตัว)' },
        { en: 'Rebound', th: 'การกระดอน' },
        { en: 'Center of mass (CM)', th: 'จุดศูนย์กลางมวล' },
      ],
    },

    { kind: 'heading', text: { th: '1. โมเมนตัมเชิงเส้น (Linear momentum)', en: '1. Linear momentum' } },
    {
      kind: 'text',
      body: {
        th: '**โมเมนตัม** คือผลคูณมวลกับความเร็ว บอกว่าวัตถุ "หยุดยาก" แค่ไหน รถบรรทุกช้า ๆ กับลูกกระสุนเร็ว ๆ อาจมีโมเมนตัมพอกัน โมเมนตัมเป็น **เวกเตอร์** ทิศเดียวกับความเร็ว ในโจทย์หนึ่งมิติให้เลือกทิศบวกไว้ก่อน วัตถุที่วิ่งสวนทางจะมีโมเมนตัมเป็นลบ\n\nต่างจาก KE: KE เป็นสเกลาร์และไม่ติดลบ ส่วนโมเมนตัมมีทิศ วัตถุสองก้อนวิ่งชนกันด้วยโมเมนตัมเท่ากันแต่สวนทาง โมเมนตัมรวมเป็นศูนย์ ทั้งที่ KE รวมไม่เป็นศูนย์',
        en: '**Momentum** is mass times velocity: how hard a body is to stop. A slow truck and a fast bullet can have similar momentum. Momentum is a **vector** pointing along the velocity. In one-dimensional questions, pick a positive direction first; anything moving the other way has negative momentum.\n\nUnlike KE, which is a scalar and never negative, momentum has a direction. Two bodies heading at each other with equal and opposite momentum have zero total momentum, while their total KE is not zero.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'โมเมนตัมเชิงเส้น', en: 'Linear momentum' },
      expr: 'p = m v',
      vars: [
        { sym: 'm', meaning: { th: 'มวล (kg)', en: 'mass (kg)' } },
        { sym: 'v', meaning: { th: 'ความเร็ว (m/s) มีเครื่องหมายตามทิศ', en: 'velocity (m/s), signed by direction' } },
        { sym: 'p', meaning: { th: 'kg·m/s ทิศเดียวกับ v', en: 'kg·m/s, along v' } },
      ],
    },

    { kind: 'heading', text: { th: '2. การดล (Impulse)', en: '2. Impulse' } },
    {
      kind: 'text',
      body: {
        th: '**การดล** คือผลคูณแรงกับช่วงเวลาที่แรงนั้นกระทำ เป็นเวกเตอร์ทิศเดียวกับแรง หน่วย N·s (ซึ่งเท่ากับ kg·m/s) ถ้าแรงไม่คงที่ ให้ใช้แรงเฉลี่ย ในกราฟแรง–เวลา การดลคือพื้นที่ใต้กราฟ',
        en: '**Impulse** is force times the time the force acts. It is a vector along the force, in N·s (the same as kg·m/s). If the force varies, use the average force; on a force–time graph the impulse is the area under the curve.',
      },
    },
    { kind: 'formula', label: { th: 'การดล', en: 'Impulse' }, expr: 'Impulse = F Δt', vars: [{ sym: 'Δt', meaning: { th: 'ช่วงเวลาที่แรงกระทำ (s)', en: 'time the force acts (s)' } }] },

    { kind: 'heading', text: { th: '3. การดลทำให้โมเมนตัมเปลี่ยน (Impulse causes change in momentum)', en: '3. Impulse causes a change in momentum' } },
    {
      kind: 'text',
      body: {
        th: 'นิวตันเขียนกฎข้อที่สองไว้ในรูป `F = Δp/Δt` คูณ Δt ทั้งสองข้างได้ `FΔt = Δp` การดลเท่ากับการเปลี่ยนโมเมนตัม ทั้งขนาดและทิศ\n\nผลที่ใช้ในชีวิตจริง: ถ้าต้องหยุดวัตถุ (Δp เท่าเดิม) การ **ยืดเวลา** Δt ทำให้แรงเฉลี่ยน้อยลง ถุงลมนิรภัย โช้คอัพล้อเครื่องบิน (Oleo strut) และการงอเข่าตอนกระโดดลงพื้นใช้หลักนี้ ตรงข้ามกับค้อนที่หยุดเร็วมากจึงได้แรงมาก\n\n**ระวังเรื่องทิศ:** ลูกบอลที่กระดอนกลับหรือถูกตีย้อนกลับ ความเร็วเปลี่ยนเครื่องหมาย `Δv = v_f − v_i` ขนาดจึง **บวกกัน** เช่น เข้ามา 10 m/s ออกไป 8 m/s ทิศตรงข้าม `Δv = 18 m/s` ไม่ใช่ 2 m/s',
        en: 'Newton wrote his second law as `F = Δp/Δt`. Multiply by Δt and `FΔt = Δp`: the impulse equals the change in momentum, in size and direction.\n\nReal-world use: to stop something (fixed Δp), **stretching the time** Δt lowers the average force. Airbags, aircraft landing-gear shock struts (oleo struts) and bending your knees on landing all do this. A hammer stops very quickly, so the force is huge.\n\n**Mind the direction:** when a ball bounces or is hit back, the velocity changes sign, `Δv = v_f − v_i`, so the sizes **add**. In at 10 m/s and out at 8 m/s the other way gives `Δv = 18 m/s`, not 2 m/s.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทฤษฎีบทการดล–โมเมนตัม', en: 'Impulse–momentum theorem' },
      expr: 'F Δt = Δp = m (v_f − v_i)',
      vars: [
        { sym: 'F', meaning: { th: 'แรงเฉลี่ย (N) ถ้าได้ค่าลบแปลว่าแรงสวนทิศที่ตั้งเป็นบวก', en: 'average force (N); a negative value means it opposes the positive direction' } },
        { sym: 'v_i, v_f', meaning: { th: 'ความเร็วก่อนและหลัง ใส่เครื่องหมายตามทิศ', en: 'velocities before and after, with signs' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-bounce',
      params: { mass: 0.5, h1: 5, h2: 4.05 },
      caption: {
        th: 'ความเร็วก่อนกระทบชี้ลง หลังกระดอนชี้ขึ้น เมื่อลบเวกเตอร์ ขนาดจึง "บวกกัน" แถว e ในตารางคือสัมประสิทธิ์การกระดอน (ภาพนี้ใช้ g = 10 m/s²)',
        en: 'Before impact the velocity points down, after the bounce it points up. Subtracting the vectors makes the sizes add. The e row is the coefficient of restitution. (This figure uses g = 10 m/s².)',
      },
    },

    { kind: 'heading', text: { th: '4. กฎอนุรักษ์โมเมนตัม (Conservation of linear momentum)', en: '4. Conservation of linear momentum' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้า **แรงภายนอกลัพธ์** ที่กระทำต่อระบบเป็นศูนย์ ผลรวมเวกเตอร์ของโมเมนตัมทุกชิ้นในระบบคงที่ เหตุผล: แรงภายใน (ชิ้นในระบบดันกันเอง) มาเป็นคู่ตามกฎข้อที่สามของนิวตัน เท่ากันและสวนทาง การดลของคู่นี้หักล้างกันพอดี\n\nกุญแจคือ **เลือกระบบให้ถูก** เช่น นักสเก็ตสองคนผลักกัน ถ้าระบบคือทั้งสองคน แรงผลักเป็นแรงภายใน โมเมนตัมรวมคงที่ (เริ่มที่ศูนย์ก็ยังเป็นศูนย์) แต่ถ้ามองคนเดียว แรงผลักเป็นแรงภายนอกที่เปลี่ยนโมเมนตัมของเขา',
        en: 'If the **net external force** on a system is zero, the vector sum of the momenta of all its parts stays constant. Why: internal forces (parts of the system pushing on each other) come in Newton’s-third-law pairs, equal and opposite, so their impulses cancel exactly.\n\nThe key is **choosing the system**. Two skaters push apart: with both in the system, the push is internal and the total momentum stays the same (zero if they started at rest). Look at one skater alone and the push is an external force that changes his momentum.',
      },
    },
    { kind: 'formula', label: { th: 'อนุรักษ์โมเมนตัม (แรงภายนอกลัพธ์ = 0)', en: 'Conservation of momentum (zero net external force)' }, expr: 'Σp before = Σp after' },

    { kind: 'heading', text: { th: '5. การชนและการระเบิด (Collisions and explosions)', en: '5. Collisions and explosions' } },
    {
      kind: 'text',
      body: {
        th: 'ระหว่างการชนหรือการระเบิด แรงที่ชิ้นต่าง ๆ กระทำต่อกันมีขนาดใหญ่มากแต่เกิดในเวลาสั้นมาก แรงภายนอก (เช่น แรงเสียดทาน แรงโน้มถ่วง) แทบไม่มีผลในช่วงนั้น โมเมนตัมรวม **ทันทีก่อน = ทันทีหลัง** เสมอ ไม่ว่าการชนจะเสียพลังงานไปเท่าใด\n\n- **ชนแล้วติดกัน:** ความเร็วร่วม `v = (m₁u₁ + m₂u₂)/(m₁ + m₂)`\n- **การระเบิด/แยกตัวจากหยุดนิ่ง:** `0 = m₁v₁ + m₂v₂` ชิ้นที่เบากว่าพุ่งเร็วกว่า สวนทางกัน (ปืนสะท้อนถอยหลัง นิวเคลียสปล่อยอนุภาค นักบินอวกาศขว้างเครื่องมือ)\n- **สองมิติ:** อนุรักษ์ **แยกแกน** x และ y ทีละแกน แล้วรวมเป็นขนาดด้วยพีทาโกรัส ทิศด้วย tan⁻¹\n- **ลูกตุ้มขีปนะ (Ballistic pendulum):** กระสุนฝังในก้อนไม้ที่แขวนไว้ ใช้ **โมเมนตัม** ช่วงชน แล้วใช้ **พลังงาน** ช่วงแกว่งขึ้น ห้ามใช้พลังงานข้ามช่วงชน เพราะ KE หายไปเป็นความร้อนและการเสียรูป\n- **แรงขับไอพ่น/จรวด:** แรง = (มวลที่พ่นออกต่อวินาที) × (ความเร็วไอพ่น) จาก `F = Δp/Δt` จรวดตั้งตรงจะ **ยกตัวขึ้นได้** เมื่อแรงขับอย่างน้อยเท่ากับน้ำหนัก `(Δm/Δt)v ≥ Mg`\n- **สายน้ำฉีดใส่กำแพง:** แรงที่น้ำกระทำ `F = (Δm/Δt) × Δv` ถ้าน้ำหยุดที่กำแพง Δv = v ถ้าน้ำกระเด็นกลับด้วยอัตราเร็วเท่าเดิม Δv = 2v\n- **ของตกใส่รถที่กำลังวิ่ง** (ทรายเทลงรถบรรทุก): ในแนวราบไม่มีแรงภายนอก โมเมนตัมแนวราบคงที่ `Mu = (M + m)v` รถจึงช้าลง\n- **ปืนยิงเฉียงขึ้น:** พื้นดันปืนในแนวดิ่ง (แรงภายนอก) จึงอนุรักษ์ได้เฉพาะ **แนวราบ** ใช้องค์ประกอบแนวราบของความเร็วกระสุน `v cosθ`\n- **ระเบิดกลางอากาศ:** โมเมนตัมรวมก่อนและหลังเท่ากัน ถ้าเริ่มจากนิ่ง CM ไม่ขยับ ชิ้นส่วนต้องพุ่งออกให้ผลรวมเวกเตอร์ของ mv เป็นศูนย์\n- **ตรวจว่าการชนยืดหยุ่นหรือไม่:** หาความเร็วหลังชนด้วยโมเมนตัม แล้วเทียบ KE รวมก่อนกับหลัง ถ้าเท่ากันคือยืดหยุ่นสมบูรณ์\n- **กระสุนทะลุ/หยุดในเป้า:** ถ้าความหน่วงคงที่ เวลาที่ใช้ `Δt = s/v_av` โดย `v_av = (v_i + v_f)/2` แล้วแรงเฉลี่ย `F = mΔv/Δt`',
        en: 'During a collision or explosion the parts push on each other with huge forces for a very short time, so outside forces (friction, gravity) hardly matter then. Total momentum **just before = just after**, always, however much energy the collision wastes.\n\n- **They stick together:** common velocity `v = (m₁u₁ + m₂u₂)/(m₁ + m₂)`.\n- **Explosion or push-off from rest:** `0 = m₁v₁ + m₂v₂`. The lighter piece flies faster, the opposite way (gun recoil, a nucleus emitting a particle, an astronaut throwing a tool).\n- **Two dimensions:** conserve the x and y components **separately**, then combine with Pythagoras for the size and tan⁻¹ for the direction.\n- **Ballistic pendulum:** a bullet embeds in a hanging block. Use **momentum** for the collision, then **energy** for the swing up. Never use energy across the collision: KE is lost to heat and deformation.\n- **Jet or rocket thrust:** force = (mass ejected per second) × (exhaust speed), from `F = Δp/Δt`. A rocket standing upright **lifts off** once the thrust at least equals its weight, `(Δm/Δt)v ≥ Mg`.\n- **A water jet hitting a wall:** the force is `F = (Δm/Δt) × Δv`. If the water stops at the wall, Δv = v; if it splashes straight back at the same speed, Δv = 2v.\n- **Mass dropped into a moving car** (sand poured into a moving wagon): no horizontal outside force, so horizontal momentum stays the same, `Mu = (M + m)v`, and the car slows down.\n- **A gun fired at an angle:** the ground pushes the gun vertically (an outside force), so only the **horizontal** momentum is conserved. Use the bullet’s horizontal component `v cosθ`.\n- **An explosion in mid-air:** total momentum is the same before and after. Starting from rest, the CM does not move and the pieces fly off so the vector sum of their mv is zero.\n- **Is the collision elastic?** Find the velocities after from momentum, then compare total KE before and after. Equal means perfectly elastic.\n- **A bullet stopping in (or passing through) a block:** with a steady slowing, the time is `Δt = s/v_av` with `v_av = (v_i + v_f)/2`; then the average force is `F = mΔv/Δt`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การชนสองวัตถุในหนึ่งมิติ', en: 'Two bodies colliding in one dimension' },
      expr: 'm₁u₁ + m₂u₂ = m₁v₁ + m₂v₂',
      vars: [
        { sym: 'u₁, u₂', meaning: { th: 'ความเร็วก่อนชน (มีเครื่องหมาย)', en: 'velocities before (signed)' } },
        { sym: 'v₁, v₂', meaning: { th: 'ความเร็วหลังชน (มีเครื่องหมาย)', en: 'velocities after (signed)' } },
      ],
    },
    { kind: 'formula', label: { th: 'ชนแล้วติดกัน', en: 'When they stick together' }, expr: 'v = (m₁u₁ + m₂u₂) / (m₁ + m₂)' },
    { kind: 'formula', label: { th: 'แรงขับจากการพ่นมวล', en: 'Thrust from ejecting mass' }, expr: 'F = (Δm/Δt) · v_exhaust', vars: [{ sym: 'Δm/Δt', meaning: { th: 'มวลที่พ่นออกต่อวินาที (kg/s)', en: 'mass ejected per second (kg/s)' } }] },
    {
      kind: 'figure',
      id: 'phy-collision',
      params: { m1: 2, m2: 2, v1: 4, v2: 0 },
      caption: {
        th: 'มวลเท่ากัน ชนแล้วติดกัน ความเร็วเหลือครึ่งเดียว (โจทย์ปี 2025 ข้อ 31) สลับเป็นแบบยืดหยุ่น: คันแรกหยุด คันที่สองวิ่งต่อด้วยความเร็วเดิม',
        en: 'Equal masses that stick share the speed: half the original (2025 Q31). Switch to elastic: the first cart stops and the second leaves at the original speed.',
      },
    },

    { kind: 'heading', text: { th: '6. การชนแบบยืดหยุ่นสมบูรณ์ (Perfectly elastic collision)', en: '6. Perfectly elastic collisions' } },
    {
      kind: 'text',
      body: {
        th: 'การชนแบบ **ยืดหยุ่นสมบูรณ์** คือการชนที่ผลรวม KE ของการเลื่อนที่ไม่เปลี่ยน ใช้สองสมการพร้อมกัน: อนุรักษ์โมเมนตัม และอนุรักษ์ KE ในชีวิตจริงใกล้เคียงได้ เช่น ลูกบิลเลียด ลูกเหล็กแขวน หรือการชนของโมเลกุลก๊าซ\n\nผลที่ควรจำ (ชนตรงในหนึ่งมิติ):\n\n- **มวลเท่ากัน:** แลกความเร็วกัน ลูกที่วิ่งมาหยุด ลูกที่นิ่งวิ่งออกด้วยความเร็วเดิม\n- **เป้านิ่ง (u₂ = 0):** `v₁ = (m₁ − m₂)u₁/(m₁ + m₂)` และ `v₂ = 2m₁u₁/(m₁ + m₂)` ลูกเบาชนลูกหนักจะกระดอนกลับ ลูกหนักชนลูกเบา ลูกเบาพุ่งออกเร็วเกือบ 2 เท่า\n\nทุกการชนอื่นเสีย KE ไปบ้าง (ไม่ยืดหยุ่น) และเสียมากที่สุดเมื่อติดกันไป',
        en: 'A **perfectly elastic** collision leaves the total translational KE unchanged. Solve two equations together: conservation of momentum and conservation of KE. Billiard balls, steel balls on strings and gas molecules come close.\n\nResults worth remembering (head-on, one dimension):\n\n- **Equal masses:** they swap velocities. The moving ball stops; the resting one leaves at the original speed.\n- **Target at rest (u₂ = 0):** `v₁ = (m₁ − m₂)u₁/(m₁ + m₂)` and `v₂ = 2m₁u₁/(m₁ + m₂)`. A light ball hitting a heavy one bounces back; a heavy ball hitting a light one sends it off at nearly twice the speed.\n\nEvery other collision loses some KE (inelastic), and the most is lost when the bodies stick.',
      },
    },
    { kind: 'formula', label: { th: 'ยืดหยุ่นสมบูรณ์: KE อนุรักษ์ด้วย', en: 'Perfectly elastic: KE is conserved too' }, expr: '½m₁u₁² + ½m₂u₂² = ½m₁v₁² + ½m₂v₂²' },
    {
      kind: 'formula',
      label: { th: 'เป้านิ่ง ชนแบบยืดหยุ่นสมบูรณ์', en: 'Elastic collision with a target at rest' },
      expr: 'v₁ = (m₁ − m₂)u₁ / (m₁ + m₂)      v₂ = 2m₁u₁ / (m₁ + m₂)',
    },

    { kind: 'heading', text: { th: '7. สัมประสิทธิ์การกระดอนกลับ (Coefficient of restitution)', en: '7. The coefficient of restitution' } },
    {
      kind: 'text',
      body: {
        th: 'สำหรับการชนตรงตามแนวเส้นตรงเดียว นิยาม **e** = อัตราเร็วสัมพัทธ์ที่แยกจากกัน ÷ อัตราเร็วสัมพัทธ์ที่เข้าหากัน เป็นตัวเลขไม่มีหน่วย บอกว่าการชน "เด้ง" แค่ไหน\n\n- `e = 1` ยืดหยุ่นสมบูรณ์ (KE ไม่หาย)\n- `0 < e < 1` ไม่ยืดหยุ่น (KE หายบางส่วน)\n- `e = 0` ติดกันไป (ไม่ยืดหยุ่นสมบูรณ์)\n\nวิธีแก้โจทย์: ใช้สมการโมเมนตัม + สมการ e สองสมการสองตัวแปร ง่ายกว่าใช้สมการ KE มาก\n\n**ลูกบอลตกกระทบพื้น:** พื้นไม่ขยับ `e = v_{ขึ้น}/v_{ลง} = √(h_{กระดอน}/h_{ปล่อย})` และแต่ละครั้งที่กระดอน ความสูงคูณด้วย e²',
        en: 'For a head-on collision along one line, define **e** = relative speed of separation ÷ relative speed of approach. It has no unit and says how "bouncy" the collision is.\n\n- `e = 1`: perfectly elastic (no KE lost)\n- `0 < e < 1`: inelastic (some KE lost)\n- `e = 0`: they stick (perfectly inelastic)\n\nMethod: use the momentum equation plus the e equation, two equations in two unknowns, far easier than the KE equation.\n\n**A ball hitting the floor:** the floor does not move, so `e = v_up/v_down = √(h_rebound/h_drop)`, and each bounce multiplies the height by e².',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สัมประสิทธิ์การกระดอนกลับ', en: 'Coefficient of restitution' },
      expr: 'e = (v₂ − v₁) / (u₁ − u₂)',
      vars: [
        { sym: 'u₁ − u₂', meaning: { th: 'อัตราเร็วสัมพัทธ์ที่เข้าหากัน (ก่อนชน)', en: 'relative speed of approach (before)' } },
        { sym: 'v₂ − v₁', meaning: { th: 'อัตราเร็วสัมพัทธ์ที่แยกจากกัน (หลังชน)', en: 'relative speed of separation (after)' } },
      ],
    },
    { kind: 'formula', label: { th: 'ลูกบอลกระดอนจากพื้น', en: 'Ball bouncing off a floor' }, expr: 'e = √(h_rebound / h_drop)      h_next = e² × h' },
    {
      kind: 'figure',
      id: 'pm2-restitution',
      params: { m1: 2, m2: 4, u1: 6, u2: 0, e: 0.5 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อ e = 0.5 ด้านล่าง เลื่อน e จาก 0 ถึง 1: โมเมนตัมก่อน = หลังทุกค่า แต่ KE ที่หายไปลดลงจนเป็นศูนย์ที่ e = 1',
        en: 'It starts at the e = 0.5 example below. Slide e from 0 to 1: momentum before = after every time, but the KE lost shrinks to zero at e = 1.',
      },
    },

    { kind: 'heading', text: { th: '8. จุดศูนย์กลางมวล (Center of mass)', en: '8. The center of mass' } },
    {
      kind: 'text',
      body: {
        th: '**จุดศูนย์กลางมวล** คือจุดเดียวที่เคลื่อนที่เหมือนอนุภาคมวล m ทั้งหมดรวมอยู่ตรงนั้น และรับแรงภายนอกทั้งหมด: `a_cm = F_net/m` ระบบซับซ้อนแค่ไหน (ประแจหมุนขณะลอย พลุระเบิดกลางอากาศ) จุด CM ยังเดินตามเส้นทางง่าย ๆ เหมือนลูกบอลลูกเดียว\n\nหาตำแหน่งได้จากค่าเฉลี่ยถ่วงน้ำหนักด้วยมวล ทำแยกแกน x และ y ในสนามโน้มถ่วงสม่ำเสมอ CM อยู่ที่เดียวกับ **จุดศูนย์ถ่วง** (Center of gravity) ซึ่งเป็นจุดที่วัตถุสมดุลพอดี\n\nผลสำคัญ: ถ้าไม่มีแรงภายนอก CM ที่อยู่นิ่งจะ **อยู่นิ่งตลอด** แม้ชิ้นส่วนจะขยับ เช่น รถสองคันดึงสายกว้านเข้าหากัน จะไปพบกันที่ CM และระยะที่แต่ละคันเคลื่อนแปรผกผันกับมวล',
        en: 'The **center of mass** is the single point that moves as if all the mass m were there and all the external forces acted on it: `a_cm = F_net/m`. However complex the system (a spanner spinning in flight, a firework bursting in mid-air), the CM follows a simple path like a single ball.\n\nIts position is the mass-weighted average, done separately for x and y. In a uniform gravity field the CM coincides with the **center of gravity**, the balance point.\n\nKey result: with no external force, a CM at rest **stays at rest** even while the parts move. Two railway cars winched together meet at the CM, and the distance each moves is inversely proportional to its mass.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ตำแหน่งจุดศูนย์กลางมวล', en: 'Position of the center of mass' },
      expr: 'x_cm = Σ mᵢxᵢ / Σ mᵢ      y_cm = Σ mᵢyᵢ / Σ mᵢ',
      vars: [
        { sym: 'mᵢ', meaning: { th: 'มวลแต่ละก้อน (kg)', en: 'each mass (kg)' } },
        { sym: 'xᵢ, yᵢ', meaning: { th: 'พิกัดของแต่ละก้อน (m) ใส่เครื่องหมายตามแกน', en: 'coordinates of each mass (m), signed' } },
      ],
    },
    { kind: 'formula', label: { th: 'การเคลื่อนที่ของ CM', en: 'Motion of the CM' }, expr: 'a_cm = F_net / m_total' },
    {
      kind: 'figure',
      id: 'pm2-com',
      params: { m1: 2, m2: 3, m3: 5, x2: 1, x3: 2 },
      caption: {
        th: 'ค่าเริ่มต้นตรงกับข้อเช็กด้านล่าง (x_cm = 1.3 m) จุดหมุนเลื่อนไปจนคานหยุดเอียง ตรงนั้นคือจุดศูนย์กลางมวล ลองเพิ่มมวลก้อนขวา CM จะเลื่อนเข้าหาก้อนหนัก',
        en: 'The defaults match the check below (x_cm = 1.3 m). The pivot slides until the beam stops tipping: that is the center of mass. Make the right mass heavier and the CM moves toward it.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q31',
      q: {
        th: 'รถมวล 3000 kg วิ่งด้วย 50 m/s ชนรถมวลเท่ากันที่จอดนิ่งอยู่ แล้วติดกันไป ความเร็วหลังชนเท่าใด',
        en: 'A 3000 kg car moving at 50 m/s collides with an equal-mass car at rest, and they stick together. What is the final speed?',
      },
      choices: ['12.5 m/s', '50 m/s', '25 m/s', '100 m/s', NONE],
      answer: 2,
      steps: [
        { th: 'โมเมนตัมก่อนชน: `3000 × 50 + 3000 × 0 = 150,000 kg·m/s`', en: 'Momentum before: `3000 × 50 + 3000 × 0 = 150,000 kg·m/s`.' },
        { th: 'หลังชนมวลรวม 6000 kg: `v = 150,000 / 6000 = 25 m/s` ตอบ C', en: 'Afterwards the mass is 6000 kg: `v = 150,000 / 6000 = 25 m/s`. Answer C.' },
        { th: 'KE ก่อน 3.75 MJ หลังเหลือ 1.875 MJ ครึ่งหนึ่งหายไปเป็นความร้อนและการบุบ แต่โมเมนตัมไม่หาย', en: 'KE goes from 3.75 MJ to 1.875 MJ: half becomes heat and crumpled metal, but no momentum is lost.' },
      ],
      calc: { got: () => (3000 * 50 + 3000 * 0) / 6000, want: 25 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q36',
      q: {
        th: 'ปล่อยลูกบอลมวล 0.5 kg จากความสูง 5 m กระดอนขึ้นไปได้สูง 4.05 m โมเมนตัมเปลี่ยนไปเท่าใด (ให้ทิศขึ้นเป็นบวก g = 10 m/s²)',
        en: 'A 0.5 kg ball is dropped from 5 m and rebounds to 4.05 m. Find the change in momentum. (Take upward as positive; g = 10 m/s².)',
      },
      choices: ['−9.5 kg·m/s', '19 kg·m/s', '−0.5 kg·m/s', '9.5 kg·m/s', NONE],
      answer: 3,
      steps: [
        { th: 'ความเร็วก่อนกระทบ: `√(2gh₁) = √(2 × 10 × 5) = 10 m/s` (ลง) หลังกระดอน: `√(2 × 10 × 4.05) = √81 = 9 m/s` (ขึ้น)', en: 'Just before impact: `√(2gh₁) = √(2 × 10 × 5) = 10 m/s` (down). Just after: `√(2 × 10 × 4.05) = √81 = 9 m/s` (up).' },
        { th: 'ให้ทิศขึ้นเป็นบวก: `Δp = m(v − u) = 0.5 × (9 − (−10)) = 0.5 × 19 = 9.5 kg·m/s` (ชี้ขึ้น) ตอบ D', en: 'Taking up as positive: `Δp = m(v − u) = 0.5 × (9 − (−10)) = 0.5 × 19 = 9.5 kg·m/s` (upward). Answer D.' },
        { th: 'ตัวลวง: −9.5 คือเครื่องหมายผิด (เมื่อขึ้นเป็นบวก ค่าลบแปลว่าพื้นดันลูกลง ซึ่งเป็นไปไม่ได้) −0.5 คือการลบขนาดตรง ๆ `0.5 × (9 − 10)` และ 19 คือ Δv ที่ลืมคูณมวล ถ้าโจทย์ให้ทิศลงเป็นบวกจึงจะได้ −9.5 ต้องอ่านทิศที่โจทย์กำหนดเสมอ ลูกนี้มี e = 9/10 = 0.9', en: 'Distractors: −9.5 has the wrong sign (with up positive, a negative value would mean the floor pushed the ball down, which is impossible); −0.5 subtracts the sizes, `0.5 × (9 − 10)`; 19 is Δv without the mass. Only if down were positive would −9.5 be right, so always read which direction the question calls positive. This ball has e = 9/10 = 0.9.' },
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
      kind: 'example',
      q: {
        th: 'รถทดลองมวล 2.0 kg วิ่ง 6.0 m/s ชนรถมวล 4.0 kg ที่จอดนิ่ง สัมประสิทธิ์การกระดอนกลับ e = 0.5 รถ 4.0 kg วิ่งออกด้วยความเร็วเท่าใด',
        en: 'A 2.0 kg cart at 6.0 m/s hits a 4.0 kg cart at rest. The coefficient of restitution is 0.5. How fast does the 4.0 kg cart move off?',
      },
      choices: ['2.0 m/s', '3.0 m/s', '4.0 m/s', '6.0 m/s', NONE],
      answer: 1,
      steps: [
        { th: 'โมเมนตัม: `2.0 × 6.0 + 0 = 2.0v₁ + 4.0v₂` → `12 = 2v₁ + 4v₂`', en: 'Momentum: `2.0 × 6.0 + 0 = 2.0v₁ + 4.0v₂` → `12 = 2v₁ + 4v₂`.' },
        { th: 'สัมประสิทธิ์การกระดอน: `v₂ − v₁ = e(u₁ − u₂) = 0.5 × (6.0 − 0) = 3.0` → `v₂ = v₁ + 3`', en: 'Restitution: `v₂ − v₁ = e(u₁ − u₂) = 0.5 × (6.0 − 0) = 3.0` → `v₂ = v₁ + 3`.' },
        { th: 'แทนค่า: `12 = 2v₁ + 4(v₁ + 3)` → `6v₁ = 0` → `v₁ = 0` และ `v₂ = 3.0 m/s` ตอบ B', en: 'Substitute: `12 = 2v₁ + 4(v₁ + 3)` → `6v₁ = 0` → `v₁ = 0` and `v₂ = 3.0 m/s`. Answer B.' },
        { th: 'KE ก่อน 36 J หลัง 18 J หายไปครึ่งหนึ่ง (2.0 m/s คือคำตอบแบบติดกัน e = 0, 4.0 m/s คือแบบยืดหยุ่น e = 1)', en: 'KE goes from 36 J to 18 J, half lost. (2.0 m/s is the sticking answer, e = 0; 4.0 m/s the elastic one, e = 1.)' },
      ],
      calc: { got: () => (2 * 6 + 2 * 0.5 * (6 - 0)) / (2 + 4), want: 3, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ยิงกระสุนมวล 10 g เข้าไปฝังในก้อนไม้มวล 2.0 kg ที่แขวนด้วยเชือก ก้อนไม้แกว่งขึ้นสูงจากตำแหน่งเดิม 5.0 cm กระสุนมีอัตราเร็วเท่าใดก่อนชน (g = 9.8 m/s²)',
        en: 'A 10 g bullet embeds in a 2.0 kg wooden block hanging on cords. The block swings up 5.0 cm above its starting level. How fast was the bullet before impact? (g = 9.8 m/s²)',
      },
      choices: ['199 m/s', '14 m/s', '0.99 m/s', '398 m/s', NONE],
      answer: 0,
      steps: [
        { th: 'ช่วงแกว่งขึ้น (หลังชน) ใช้พลังงาน: `V = √(2gh) = √(2 × 9.8 × 0.050) = √0.98 = 0.990 m/s`', en: 'For the swing (after the collision) use energy: `V = √(2gh) = √(2 × 9.8 × 0.050) = √0.98 = 0.990 m/s`.' },
        { th: 'ช่วงชนใช้โมเมนตัม: `0.010 × v = (0.010 + 2.0) × 0.990` → `v = 201 × 0.990 ≈ 199 m/s` ตอบ A', en: 'For the collision use momentum: `0.010 × v = (0.010 + 2.0) × 0.990` → `v = 201 × 0.990 ≈ 199 m/s`. Answer A.' },
        { th: '14 m/s มาจากการใช้ `½mv² = (m + M)gh` ข้ามช่วงชน ผิดเพราะ KE เกือบทั้งหมดของกระสุนกลายเป็นความร้อนตอนฝัง', en: '14 m/s comes from using `½mv² = (m + M)gh` across the collision, which is wrong: almost all the bullet’s KE turns to heat as it embeds.' },
      ],
      calc: { got: () => ((0.01 + 2) / 0.01) * Math.sqrt(2 * g * 0.05), want: 199, tol: 0.5 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'วัตถุมวล 0.5 kg เปลี่ยนจากหยุดนิ่งเป็น 4 m/s โมเมนตัมเปลี่ยนไปเท่าใด (SPTG 2025 · Q39)', en: 'A 0.5 kg object goes from rest to 4 m/s. What is the change in momentum? (SPTG 2025 · Q39)' },
      choices: ['4 kg·m/s', '8 kg·m/s', '1 kg·m/s', '2 kg·m/s'],
      answer: 3,
      why: { th: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s` (เลข 4 คือ KE `½ × 0.5 × 4² = 4 J` ไม่ใช่โมเมนตัม 8 คือหารด้วยมวลแทนการคูณ)', en: '`Δp = m(v − u) = 0.5 × (4 − 0) = 2 kg·m/s`. (The 4 is the KE, `½ × 0.5 × 4² = 4 J`, not the momentum; 8 divides by the mass instead of multiplying.)' },
      calc: { got: () => 0.5 * (4 - 0), want: 2 },
    },
    {
      kind: 'check',
      q: { th: 'แรง 50 N กระทำต่อวัตถุนาน 0.2 s โมเมนตัมของวัตถุเปลี่ยนไปเท่าใด', en: 'A 50 N force acts on an object for 0.2 s. By how much does its momentum change?' },
      choices: ['250 kg·m/s', '0.004 kg·m/s', '10 kg·m/s', '50 kg·m/s'],
      answer: 2,
      why: { th: 'การดล `FΔt = 50 × 0.2 = 10 N·s = 10 kg·m/s`', en: 'Impulse `FΔt = 50 × 0.2 = 10 N·s = 10 kg·m/s`.' },
      calc: { got: () => 50 * 0.2, want: 10, tol: 1e-9 },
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
      calc: { got: () => (2 * 3 + 1 * 0) / (2 + 1), want: 2 },
    },
    {
      kind: 'check',
      q: {
        th: 'นักบินอวกาศมวล 80 kg ลอยนิ่งในอวกาศ ขว้างเครื่องมือมวล 2.0 kg ออกไปด้วยอัตราเร็ว 8.0 m/s นักบินอวกาศถอยหลังด้วยอัตราเร็วเท่าใด',
        en: 'An 80 kg astronaut floating at rest throws a 2.0 kg tool away at 8.0 m/s. How fast does the astronaut recoil?',
      },
      choices: ['8.0 m/s', '0.20 m/s', '5.0 m/s', '0.40 m/s'],
      answer: 1,
      why: { th: 'เริ่มจากโมเมนตัมรวมศูนย์: `0 = 2.0 × 8.0 + 80 × v` → `v = −16/80 = −0.20 m/s` (ลบ = ทิศตรงข้ามเครื่องมือ)', en: 'Total momentum starts at zero: `0 = 2.0 × 8.0 + 80 × v` → `v = −16/80 = −0.20 m/s` (negative = opposite to the tool).' },
      calc: { got: () => (2 * 8) / 80, want: 0.2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'มวล 2 kg อยู่ที่ x = 0, มวล 3 kg อยู่ที่ x = 1.0 m และมวล 5 kg อยู่ที่ x = 2.0 m จุดศูนย์กลางมวลอยู่ที่ใด',
        en: 'A 2 kg mass is at x = 0, a 3 kg mass at x = 1.0 m and a 5 kg mass at x = 2.0 m. Where is the center of mass?',
      },
      choices: ['x = 1.0 m', 'x = 1.5 m', 'x = 0.65 m', 'x = 1.3 m'],
      answer: 3,
      why: { th: '`x_cm = (2 × 0 + 3 × 1.0 + 5 × 2.0)/(2 + 3 + 5) = 13/10 = 1.3 m` (1.0 m คือค่าเฉลี่ยตำแหน่งแบบไม่ถ่วงมวล)', en: '`x_cm = (2 × 0 + 3 × 1.0 + 5 × 2.0)/(2 + 3 + 5) = 13/10 = 1.3 m`. (1.0 m is the plain average of the positions, ignoring mass.)' },
      calc: { got: () => (2 * 0 + 3 * 1 + 5 * 2) / (2 + 3 + 5), want: 1.3, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ปล่อยลูกบอลจากความสูง 1.6 m กระดอนขึ้นได้ 0.90 m สัมประสิทธิ์การกระดอนกลับระหว่างลูกบอลกับพื้นเท่าใด', en: 'A ball dropped from 1.6 m rebounds to 0.90 m. What is the coefficient of restitution between ball and floor?' },
      choices: ['0.75', '0.56', '0.94', '1.33'],
      answer: 0,
      why: { th: '`e = √(h_{กระดอน}/h_{ปล่อย}) = √(0.90/1.6) = √0.5625 = 0.75` (0.56 คือลืมถอดราก)', en: '`e = √(h_rebound/h_drop) = √(0.90/1.6) = √0.5625 = 0.75`. (0.56 forgets the square root.)' },
      calc: { got: () => Math.sqrt(0.9 / 1.6), want: 0.75, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'รถบรรทุกแร่บนรางมวล 12,000 kg แล่นไปเองบนรางราบด้วย 4.0 m/s มีทราย 3,000 kg เทลงในรถจากรางเทด้านบนแนวดิ่ง (ไม่มีความเร็วแนวราบ) หลังทรายลงหมด รถแล่นด้วยอัตราเร็วเท่าใด',
        en: 'A 12,000 kg ore wagon coasts along a level track at 4.0 m/s. 3,000 kg of sand is dropped straight down into it from a chute above (with no horizontal velocity). How fast does the wagon move afterwards?',
      },
      choices: ['4.0 m/s', '3.2 m/s', '5.0 m/s', '1.0 m/s'],
      answer: 1,
      why: {
        th: 'แนวราบไม่มีแรงภายนอก โมเมนตัมแนวราบคงที่: `12,000 × 4.0 = (12,000 + 3,000) × v` → `v = 48,000/15,000 = 3.2 m/s` ทรายต้องถูกเร่งให้ไปกับรถ รถจึงช้าลง (5.0 m/s คือกลับเศษส่วน)',
        en: 'No horizontal outside force, so horizontal momentum is constant: `12,000 × 4.0 = (12,000 + 3,000) × v` → `v = 48,000/15,000 = 3.2 m/s`. The sand has to be sped up to move with the wagon, so the wagon slows. (5.0 m/s is the ratio upside down.)',
      },
      calc: { got: () => (12000 * 4) / (12000 + 3000), want: 3.2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'สายยางฉีดน้ำ 2.0 kg ต่อวินาที ด้วยอัตราเร็ว 15 m/s ตั้งฉากใส่กำแพง น้ำหยุดและไหลลงตามผนัง (ไม่กระเด็นกลับ) น้ำออกแรงกับกำแพงเท่าใด',
        en: 'A hose sends 2.0 kg of water per second at 15 m/s straight at a wall. The water stops and runs down the wall (no splash back). What force does the water exert on the wall?',
      },
      choices: ['30 N', '60 N', '7.5 N', '19.6 N'],
      answer: 0,
      why: {
        th: 'ทุกวินาทีน้ำ 2.0 kg เสียโมเมนตัม `2.0 × 15 = 30 kg·m/s` จึง `F = (Δm/Δt)Δv = 2.0 × 15 = 30 N` (60 N คือกรณีน้ำกระเด็นกลับด้วย 15 m/s ทำให้ Δv = 30 m/s, 19.6 N คือน้ำหนักของน้ำ 2 kg ไม่เกี่ยว)',
        en: 'Every second 2.0 kg of water loses `2.0 × 15 = 30 kg·m/s` of momentum, so `F = (Δm/Δt)Δv = 2.0 × 15 = 30 N`. (60 N would be water splashing straight back at 15 m/s, Δv = 30 m/s; 19.6 N is the weight of 2 kg, not relevant.)',
      },
      calc: { got: () => 2 * 15, want: 30, tol: 1e-9 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- ลืมเครื่องหมาย: กำหนดทิศบวกก่อนทุกข้อ ความเร็วที่สวนทางใส่ลบ ลูกที่กระดอนกลับ Δv คือผลบวกของขนาด\n- ใช้อนุรักษ์ KE ในการชนที่ไม่ยืดหยุ่น (ผิด) โมเมนตัมอนุรักษ์ทุกการชน แต่ KE อนุรักษ์เฉพาะ e = 1\n- ลูกตุ้มขีปนะ: โมเมนตัมช่วงชน พลังงานช่วงแกว่ง แยกเป็นสองขั้นเสมอ\n- แปลงหน่วย g → kg และ cm/s → m/s ก่อนคำนวณ\n- สองมิติ: อนุรักษ์แยกแกน x และ y อย่ารวมขนาดความเร็วตรง ๆ\n- การดลกับโมเมนตัมมีหน่วยเดียวกัน (N·s = kg·m/s) แต่ไม่ใช่หน่วยของพลังงาน',
        en: 'Where people slip in this chapter:\n\n- Lost signs: choose a positive direction every time. Opposite velocities are negative; for a rebound, Δv adds the sizes.\n- Using KE conservation in an inelastic collision (wrong). Momentum is conserved in every collision; KE only when e = 1.\n- Ballistic pendulum: momentum for the collision, energy for the swing. Always two stages.\n- Convert g → kg and cm/s → m/s first.\n- Two dimensions: conserve x and y separately; never add speeds directly.\n- Impulse and momentum share a unit (N·s = kg·m/s), which is not an energy unit.',
      },
    },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: พลังงานจลน์และพลังงานศักย์', en: 'Review: kinetic and potential energy' } },
    { kind: 'see', to: 'tang/physics/circular-motion', label: { th: 'ต่อด้วย: การเคลื่อนที่เชิงมุมและวงกลม', en: 'Next up: angular and circular motion' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'การดล (Impulse) มีหน่วยเดียวกับปริมาณใด', en: 'Impulse has the same unit as which quantity?' },
      choices: [{ th: 'พลังงาน', en: 'Energy' }, { th: 'โมเมนตัม', en: 'Momentum' }, { th: 'กำลัง', en: 'Power' }, { th: 'แรง', en: 'Force' }, NONE],
      answer: 1,
      explain: { th: '`FΔt = Δp` หน่วย N·s = kg·m/s ซึ่งเป็นหน่วยของโมเมนตัม', en: '`FΔt = Δp`, and N·s = kg·m/s, the unit of momentum.' },
      lesson: 'tang/physics/momentum',
    },
    {
      id: 'q2',
      q: { th: 'ลูกบอลมวล 0.15 kg เคลื่อนที่ด้วยความเร็ว 40 m/s มีโมเมนตัมเท่าใด', en: 'A 0.15 kg ball moves at 40 m/s. What is its momentum?' },
      choices: ['120 kg·m/s', '3.0 kg·m/s', '6.0 kg·m/s', '267 kg·m/s', NONE],
      answer: 2,
      explain: { th: '`p = mv = 0.15 × 40 = 6.0 kg·m/s` (120 คือ KE ในหน่วย J ซึ่งไม่ใช่โมเมนตัม)', en: '`p = mv = 0.15 × 40 = 6.0 kg·m/s`. (120 is the KE in joules, not the momentum.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => 0.15 * 40, want: 6, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'เตะลูกฟุตบอลมวล 0.45 kg จากหยุดนิ่งให้มีความเร็ว 24 m/s เท้าสัมผัสลูกนาน 0.012 s แรงเฉลี่ยที่เท้ากระทำเท่าใด', en: 'A 0.45 kg football is kicked from rest to 24 m/s, with 0.012 s of contact. What average force does the foot exert?' },
      choices: ['10.8 N', '130 N', '900 N', '9.0 kN', NONE],
      answer: 2,
      explain: { th: '`F = Δp/Δt = 0.45 × 24 / 0.012 = 10.8 / 0.012 = 900 N` (10.8 N คือลืมหารด้วยเวลา)', en: '`F = Δp/Δt = 0.45 × 24 / 0.012 = 10.8 / 0.012 = 900 N`. (10.8 N forgets to divide by the time.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (0.45 * 24) / 0.012, want: 900, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'ลูกบอลมวล 0.20 kg พุ่งชนกำแพงด้วย 10 m/s แล้วกระดอนกลับทางเดิมด้วย 8.0 m/s สัมผัสกำแพงนาน 0.050 s แรงเฉลี่ยมีขนาดเท่าใด', en: 'A 0.20 kg ball hits a wall at 10 m/s and bounces straight back at 8.0 m/s, in contact for 0.050 s. What is the size of the average force?' },
      choices: ['8.0 N', '72 N', '40 N', '0.36 N', NONE],
      answer: 1,
      explain: { th: 'ความเร็วเปลี่ยนทิศ: `Δv = 8.0 − (−10) = 18 m/s` แล้ว `F = mΔv/Δt = 0.20 × 18/0.050 = 72 N` (8.0 N คือลบขนาดตรง ๆ ได้ Δv = 2)', en: 'The velocity reverses: `Δv = 8.0 − (−10) = 18 m/s`, so `F = mΔv/Δt = 0.20 × 18/0.050 = 72 N`. (8.0 N subtracts the sizes, Δv = 2.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (0.2 * (8 - -10)) / 0.05, want: 72, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'มวล 6.0 kg วิ่ง +4.0 m/s ชนมวล 2.0 kg ที่วิ่ง −5.0 m/s (สวนทาง) แล้วติดกันไป ความเร็วหลังชนเท่าใด', en: 'A 6.0 kg mass at +4.0 m/s collides with a 2.0 kg mass at −5.0 m/s (head on) and they stick. What is their velocity afterwards?' },
      choices: ['+4.25 m/s', '−1.75 m/s', '+0.50 m/s', '+1.75 m/s', NONE],
      answer: 3,
      explain: { th: '`v = (6.0 × 4.0 + 2.0 × (−5.0))/(6.0 + 2.0) = (24 − 10)/8 = +1.75 m/s` ไปทางเดิมของก้อนหนัก (4.25 คือลืมเครื่องหมายลบ)', en: '`v = (6.0 × 4.0 + 2.0 × (−5.0))/(6.0 + 2.0) = (24 − 10)/8 = +1.75 m/s`, the heavy mass’s original direction. (4.25 drops the minus sign.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (6 * 4 + 2 * -5) / 8, want: 1.75, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'ลูกบิลเลียด A วิ่ง 3 m/s ชนตรงกับลูก B ที่มีมวลเท่ากันและอยู่นิ่ง แบบยืดหยุ่นสมบูรณ์ ผลเป็นอย่างไร', en: 'Billiard ball A at 3 m/s hits identical ball B at rest, head on and perfectly elastically. What happens?' },
      choices: [
        { th: 'A หยุด B วิ่งไป 3 m/s', en: 'A stops; B moves off at 3 m/s' },
        { th: 'ทั้งคู่วิ่งไปด้วย 1.5 m/s', en: 'Both move off at 1.5 m/s' },
        { th: 'A กระดอนกลับ 3 m/s B นิ่ง', en: 'A bounces back at 3 m/s; B stays put' },
        { th: 'A และ B วิ่งไปด้วย 3 m/s ทั้งคู่', en: 'A and B both move off at 3 m/s' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'มวลเท่ากันชนแบบยืดหยุ่นสมบูรณ์จะแลกความเร็วกัน: โมเมนตัม 3m และ KE ½m·9 ยังเท่าเดิม (1.5 m/s คือแบบติดกัน เสีย KE ครึ่งหนึ่ง ข้อ D ทำให้โมเมนตัมเพิ่มเป็น 2 เท่า)', en: 'Equal masses in an elastic collision swap velocities: momentum 3m and KE ½m·9 are both unchanged. (1.5 m/s is the sticking case, losing half the KE; D would double the momentum.)' },
      lesson: 'tang/physics/momentum',
    },
    {
      id: 'q7',
      q: { th: 'มวล 1.0 kg วิ่ง 5.0 m/s ชนมวล 1.0 kg ที่อยู่นิ่ง หลังชนก้อนแรกวิ่งต่อ 1.0 m/s ก้อนที่สองวิ่ง 4.0 m/s ในทิศเดิม สัมประสิทธิ์การกระดอนกลับเท่าใด', en: 'A 1.0 kg mass at 5.0 m/s hits a 1.0 kg mass at rest. Afterwards the first moves on at 1.0 m/s and the second at 4.0 m/s, the same way. What is the coefficient of restitution?' },
      choices: ['0.2', '0.8', '1.0', '0.6', NONE],
      answer: 3,
      explain: { th: '`e = (v₂ − v₁)/(u₁ − u₂) = (4.0 − 1.0)/(5.0 − 0) = 3/5 = 0.6` (โมเมนตัมเช็กได้: 5 = 1 + 4 และ KE ลดจาก 12.5 J เหลือ 8.5 J)', en: '`e = (v₂ − v₁)/(u₁ − u₂) = (4.0 − 1.0)/(5.0 − 0) = 3/5 = 0.6`. (Momentum checks: 5 = 1 + 4; KE falls from 12.5 J to 8.5 J.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (4 - 1) / (5 - 0), want: 0.6, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: {
        th: 'รถมวล 1,000 kg วิ่งไปทางตะวันออก 20 m/s ชนกับรถบรรทุกมวล 1,500 kg ที่วิ่งไปทางเหนือ 10 m/s แล้วติดกันไป อัตราเร็วหลังชนเท่าใด',
        en: 'A 1,000 kg car heading east at 20 m/s collides with a 1,500 kg truck heading north at 10 m/s, and they lock together. What is their speed just after?',
      },
      choices: ['10 m/s', '7.0 m/s', '14 m/s', '12.5 m/s', NONE],
      answer: 0,
      explain: {
        th: 'แยกแกน: `p_x = 1000 × 20 = 20,000` และ `p_y = 1500 × 10 = 15,000 kg·m/s` รวม `p = √(20,000² + 15,000²) = 25,000` ดังนั้น `v = 25,000/2,500 = 10 m/s` ทิศ `tan⁻¹(15/20) ≈ 37°` เหนือของตะวันออก (14 m/s คือบวกโมเมนตัมเป็นสเกลาร์)',
        en: 'By components: `p_x = 1000 × 20 = 20,000` and `p_y = 1500 × 10 = 15,000 kg·m/s`, so `p = √(20,000² + 15,000²) = 25,000` and `v = 25,000/2,500 = 10 m/s`, at `tan⁻¹(15/20) ≈ 37°` north of east. (14 m/s adds the momenta as scalars.)',
      },
      lesson: 'tang/physics/momentum',
      calc: { got: () => Math.hypot(1000 * 20, 1500 * 10) / 2500, want: 10, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'นักสเก็ตมวล 60 kg และ 90 kg ยืนห่างกัน 10 m บนน้ำแข็งลื่น ดึงเชือกเข้าหากันจนพบกัน นักสเก็ต 60 kg เคลื่อนที่ไปได้เท่าใด', en: 'Skaters of 60 kg and 90 kg stand 10 m apart on smooth ice and pull a rope until they meet. How far does the 60 kg skater move?' },
      choices: ['4.0 m', '5.0 m', '6.0 m', '10 m', NONE],
      answer: 2,
      explain: { th: 'แรงดึงเป็นแรงภายใน CM จึงอยู่นิ่ง ทั้งคู่ไปพบกันที่ CM วัดจากคน 60 kg: `x_cm = (60 × 0 + 90 × 10)/150 = 6.0 m` คนเบาเคลื่อนไกลกว่า (4.0 m คือระยะของคน 90 kg)', en: 'The rope force is internal, so the CM stays put and they meet there. From the 60 kg skater: `x_cm = (60 × 0 + 90 × 10)/150 = 6.0 m`. The lighter skater moves further. (4.0 m is how far the 90 kg skater moves.)' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (60 * 0 + 90 * 10) / 150, want: 6, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'เครื่องยนต์ไอพ่นพ่นแก๊สไอเสียออก 50 kg ต่อวินาที ด้วยความเร็ว 2,000 m/s เทียบกับเครื่อง (ถือว่าแก๊สเริ่มจากหยุดนิ่ง) แรงขับเท่าใด', en: 'A jet engine ejects 50 kg of exhaust per second at 2,000 m/s relative to the engine (treat the gas as starting from rest). What is the thrust?' },
      choices: ['40 kN', '25 N', '1,000 kN', '100 kN', NONE],
      answer: 3,
      explain: { th: '`F = (Δm/Δt) × v = 50 × 2,000 = 100,000 N = 100 kN` เครื่องดันแก๊สออกไปข้างหลัง แก๊สดันเครื่องไปข้างหน้าด้วยแรงเท่ากัน (กฎข้อที่สาม)', en: '`F = (Δm/Δt) × v = 50 × 2,000 = 100,000 N = 100 kN`. The engine pushes the gas back; the gas pushes the engine forward just as hard (third law).' },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (50 * 2000) / 1000, want: 100 },
    },
    {
      id: 'q11',
      q: {
        th: 'จรวดมวล 50,000 kg ตั้งตรงบนฐานยิง ไอเสียพ่นออกด้วยความเร็ว 2,500 m/s เทียบกับจรวด ต้องเผาเชื้อเพลิงอย่างน้อยกี่ kg ต่อวินาทีจรวดจึงจะเริ่มยกตัวขึ้น (g = 9.8 m/s²)',
        en: 'A 50,000 kg rocket stands upright on the pad, and its exhaust leaves at 2,500 m/s relative to the rocket. At least how many kg of fuel per second must it burn to just lift off? (g = 9.8 m/s²)',
      },
      choices: ['196 kg/s', '20 kg/s', '1,225 kg/s', '490 kg/s', NONE],
      answer: 0,
      explain: {
        th: 'ยกตัวได้เมื่อแรงขับ ≥ น้ำหนัก: `(Δm/Δt) × 2,500 = 50,000 × 9.8 = 490,000 N` → `Δm/Δt = 490,000/2,500 = 196 kg/s` (20 kg/s ลืมคูณ g, 490 คือน้ำหนักเป็น kN ไม่ใช่อัตรามวล)',
        en: 'It lifts off when thrust ≥ weight: `(Δm/Δt) × 2,500 = 50,000 × 9.8 = 490,000 N` → `Δm/Δt = 490,000/2,500 = 196 kg/s`. (20 kg/s forgets g; 490 is the weight in kN, not a mass rate.)',
      },
      lesson: 'tang/physics/momentum',
      calc: { got: () => (50000 * g) / 2500, want: 196, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: {
        th: 'ปล่อยลูกบอลจากความสูง 2.0 m สัมประสิทธิ์การกระดอนกลับกับพื้น 0.80 หลังกระดอนครั้งที่สอง ลูกบอลขึ้นไปสูงเท่าใด',
        en: 'A ball is dropped from 2.0 m. Its coefficient of restitution with the floor is 0.80. How high does it rise after the second bounce?',
      },
      choices: ['1.28 m', '0.82 m', '1.6 m', '1.02 m', NONE],
      answer: 1,
      explain: {
        th: 'แต่ละครั้งที่กระดอน ความสูงคูณ e² = 0.64: ครั้งแรก `2.0 × 0.64 = 1.28 m` ครั้งที่สอง `1.28 × 0.64 ≈ 0.82 m` (1.28 m คือแค่ครั้งแรก 1.6 m คูณ e แทน e² และ 1.02 m คือคูณ e² แล้วคูณ e)',
        en: 'Each bounce multiplies the height by e² = 0.64: first `2.0 × 0.64 = 1.28 m`, second `1.28 × 0.64 ≈ 0.82 m`. (1.28 m is only the first bounce; 1.6 m multiplies by e instead of e²; 1.02 m mixes e² then e.)',
      },
      lesson: 'tang/physics/momentum',
      calc: { got: () => 2.0 * 0.8 ** 4, want: 0.82, tol: 0.005 },
    },
  ],
};

// ─── Ch. 9 · Angular motion in a plane ───────────────────────────────────────

const circularMotion: Lesson = {
  id: 'circular-motion',
  title: { th: 'การเคลื่อนที่เชิงมุมและการเคลื่อนที่แบบวงกลม', en: 'Angular motion and circular motion' },
  summary: {
    th: 'เรเดียน การกระจัดเชิงมุม อัตราเร็วเชิงมุม ω = 2πf ความเร่งเชิงมุม สมการการเคลื่อนที่เชิงมุม ความสัมพันธ์ v = ωr, a_T = rα ความเร่งและแรงเข้าสู่ศูนย์กลาง ทางโค้ง ทางเอียง วงโคจร และวงกลมแนวดิ่ง',
    en: 'Radians, angular displacement, angular speed ω = 2πf, angular acceleration, the angular motion equations, v = ωr and a_T = rα, centripetal acceleration and force, flat and banked curves, orbits and vertical circles.',
  },
  minutes: 30,
  group: PHY.mechanics,
  ref: SCHAUM(9),
  covers: [
    'S9:angular-displacement',
    'S9:angular-speed',
    'S9:angular-acceleration',
    'S9:equations-for-uniformly-accelerated-motion',
    'S9:relations-between-angular-and-tangential-quantities',
    'S9:centripetal-acceleration',
    'S9:centripetal-force',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Angular displacement (θ)', th: 'การกระจัดเชิงมุม' },
        { en: 'Radian (rad)', th: 'เรเดียน', note: { th: 'มุมที่ความยาวส่วนโค้ง = รัศมี', en: 'the angle whose arc equals the radius' } },
        { en: 'Revolution (rev)', th: 'รอบ', note: { th: '1 rev = 360° = 2π rad', en: '1 rev = 360° = 2π rad' } },
        { en: 'Angular speed / angular velocity (ω)', th: 'อัตราเร็วเชิงมุม / ความเร็วเชิงมุม' },
        { en: 'Frequency (f), rpm', th: 'ความถี่, รอบต่อนาที' },
        { en: 'Angular acceleration (α)', th: 'ความเร่งเชิงมุม' },
        { en: 'Tangential speed / acceleration', th: 'อัตราเร็ว / ความเร่งในแนวสัมผัส' },
        { en: 'Centripetal acceleration (a_c)', th: 'ความเร่งเข้าสู่ศูนย์กลาง' },
        { en: 'Centripetal force (F_c)', th: 'แรงเข้าสู่ศูนย์กลาง' },
        { en: 'Banked curve, bank angle', th: 'ทางโค้งยกขอบ, มุมเอียง' },
        { en: 'Orbit', th: 'วงโคจร' },
      ],
    },

    { kind: 'heading', text: { th: '1. การกระจัดเชิงมุม (Angular displacement)', en: '1. Angular displacement' } },
    {
      kind: 'text',
      body: {
        th: 'มุมที่วัตถุหมุนไปบอกได้สามหน่วย: องศา รอบ และ **เรเดียน** ซึ่งเป็นหน่วยที่ฟิสิกส์ใช้\n\n**หนึ่งเรเดียน** คือมุมที่จุดศูนย์กลางวงกลม ซึ่งรองรับส่วนโค้งที่ยาวเท่ารัศมี ดังนั้นมุมเป็นเรเดียน = ความยาวส่วนโค้ง ÷ รัศมี `θ = l/r` วงกลมเต็มวงมีเส้นรอบวง 2πr จึงเป็น 2π rad\n\nเรเดียนเป็นตัวเลขไม่มีมิติ (เมตรหารเมตร) เขียน "rad" ไว้เพื่อเตือนว่ากำลังใช้เรเดียน สูตรทุกตัวในบทนี้ที่เชื่อมมุมกับระยะ **ใช้ได้เฉพาะมุมเป็นเรเดียน**',
        en: 'An angle turned can be given in degrees, revolutions or **radians**, the unit physics uses.\n\n**One radian** is the angle at the centre of a circle that cuts off an arc as long as the radius. So an angle in radians = arc length ÷ radius, `θ = l/r`. A full circle has circumference 2πr, so it is 2π rad.\n\nThe radian is a pure number (metres over metres); "rad" is written as a reminder. Every formula in this chapter that links an angle to a distance **works only with the angle in radians**.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เรเดียนและการแปลงหน่วย', en: 'Radians and conversions' },
      expr: 'θ = l / r      1 rev = 360° = 2π rad      1 rad ≈ 57.3°',
      vars: [
        { sym: 'l', meaning: { th: 'ความยาวส่วนโค้ง (m)', en: 'arc length (m)' } },
        { sym: 'r', meaning: { th: 'รัศมี (m)', en: 'radius (m)' } },
        { sym: 'θ', meaning: { th: 'มุม (rad)', en: 'angle (rad)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. อัตราเร็วเชิงมุม (Angular speed)', en: '2. Angular speed' } },
    {
      kind: 'text',
      body: {
        th: '**อัตราเร็วเชิงมุม** ω คืออัตราการเปลี่ยนมุมของวัตถุที่หมุนรอบแกนคงที่ ค่าเฉลี่ย `ω = Δθ/t` หน่วย rad/s ทุกจุดบนวัตถุแข็งเกร็งที่หมุนอยู่มี ω เท่ากัน (ใบพัดทั้งใบหมุนกี่รอบต่อนาทีเท่ากันทั้งโคนและปลาย)\n\nหมุนครบหนึ่งรอบคือ 2π rad ถ้าหมุน f รอบต่อวินาที (ความถี่ หน่วย Hz) จะได้ `ω = 2πf` ω จึงเรียกอีกชื่อว่า **ความถี่เชิงมุม** (Angular frequency)\n\n**แปลง rpm เป็น rad/s:** คูณ 2π แล้วหาร 60 เช่น 1,500 rpm = 25 rev/s = 50π ≈ 157 rad/s\n\nω มีทิศได้ด้วย (เวกเตอร์ความเร็วเชิงมุม): งอนิ้วมือขวาตามทิศการหมุน นิ้วโป้งชี้ไปตามแกนคือทิศของ ω',
        en: '**Angular speed** ω is how fast the angle changes for a body turning about a fixed axis. On average `ω = Δθ/t`, in rad/s. Every point of a rotating rigid body has the same ω (a propeller turns the same rpm at the root and the tip).\n\nOne turn is 2π rad, so f turns per second (frequency, in Hz) gives `ω = 2πf`. That is why ω is also called the **angular frequency**.\n\n**rpm to rad/s:** multiply by 2π and divide by 60. For example 1,500 rpm = 25 rev/s = 50π ≈ 157 rad/s.\n\nω can carry a direction (the angular velocity vector): curl the fingers of your right hand with the rotation, and your thumb points along the axis in the direction of ω.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วเชิงมุม', en: 'Angular speed' },
      expr: 'ω_av = (θ_f − θ_i) / t      ω = 2πf      ω (rad/s) = rpm × 2π / 60',
      vars: [
        { sym: 'ω', meaning: { th: 'rad/s', en: 'rad/s' } },
        { sym: 'f', meaning: { th: 'รอบต่อวินาที (Hz)', en: 'revolutions per second (Hz)' } },
      ],
    },

    { kind: 'heading', text: { th: '3. ความเร่งเชิงมุม (Angular acceleration)', en: '3. Angular acceleration' } },
    {
      kind: 'text',
      body: {
        th: '**ความเร่งเชิงมุม** α คืออัตราการเปลี่ยน ω ถ้า ω เปลี่ยนสม่ำเสมอจาก ω_i เป็น ω_f ในเวลา t ได้ `α = (ω_f − ω_i)/t` หน่วยที่ใช้คำนวณคือ rad/s² (บางโจทย์ให้ rev/s² หรือ rev/min² ต้องแปลงก่อน) ถ้ากำลังหมุนช้าลง α ติดลบ เช่น พัดลมที่ปิดสวิตช์แล้วค่อย ๆ หยุด',
        en: '**Angular acceleration** α is the rate of change of ω. If ω changes steadily from ω_i to ω_f in time t, `α = (ω_f − ω_i)/t`. Calculate in rad/s² (questions may give rev/s² or rev/min², so convert first). Slowing down gives a negative α, like a fan coasting to a stop after it is switched off.',
      },
    },
    { kind: 'formula', label: { th: 'ความเร่งเชิงมุม', en: 'Angular acceleration' }, expr: 'α = (ω_f − ω_i) / t', vars: [{ sym: 'α', meaning: { th: 'rad/s²', en: 'rad/s²' } }] },

    { kind: 'heading', text: { th: '4. สมการการเคลื่อนที่เชิงมุมด้วยความเร่งคงที่ (Equations for uniformly accelerated motion)', en: '4. Equations for uniformly accelerated angular motion' } },
    {
      kind: 'text',
      body: {
        th: 'สมการของการหมุนด้วย α คงที่ **หน้าตาเหมือนสมการการเคลื่อนที่แนวตรงทุกตัว** แค่เปลี่ยน s → θ, v → ω, a → α ถ้าจำสมการบทที่ 2 ได้ ก็ใช้บทนี้ได้ทันที สมการ `θ = ω_av t` เป็นนิยามของค่าเฉลี่ย ใช้ได้เสมอ ส่วนอีกสี่ตัวใช้ได้เมื่อ α คงที่\n\nโจทย์ที่พบบ่อย: ล้อหรือพัดลมเร่ง/ลดรอบ ถามจำนวนรอบ (หา θ เป็นเรเดียนแล้วหาร 2π) ถามเวลา หรือถาม α',
        en: 'The equations for rotation with constant α **look exactly like the straight-line ones**, with s → θ, v → ω, a → α. If you know the chapter 2 equations, you already know these. `θ = ω_av t` is just the definition of the average and always holds; the other four need constant α.\n\nTypical questions: a wheel or fan speeds up or slows down, and you are asked the number of turns (find θ in radians, then divide by 2π), the time, or α.',
      },
    },
    {
      kind: 'table',
      head: [{ th: 'แนวตรง', en: 'Linear' }, { th: 'เชิงมุม', en: 'Angular' }],
      rows: [
        ['`v_av = ½(v_i + v_f)`', '`ω_av = ½(ω_i + ω_f)`'],
        ['`s = v_av t`', '`θ = ω_av t`'],
        ['`v_f = v_i + at`', '`ω_f = ω_i + αt`'],
        ['`v_f² = v_i² + 2as`', '`ω_f² = ω_i² + 2αθ`'],
        ['`s = v_i t + ½at²`', '`θ = ω_i t + ½αt²`'],
      ],
      caption: { th: 'สมการคู่กัน: แทน s, v, a ด้วย θ, ω, α (มุมเป็นเรเดียน)', en: 'Matching equations: replace s, v, a with θ, ω, α (angles in radians)' },
    },
    { kind: 'formula', label: { th: 'สมการเชิงมุม (α คงที่)', en: 'Angular equations (constant α)' }, expr: 'ω_f = ω_i + αt      ω_f² = ω_i² + 2αθ      θ = ω_i t + ½αt²' },

    { kind: 'heading', text: { th: '5. ความสัมพันธ์ระหว่างปริมาณเชิงมุมกับปริมาณในแนวสัมผัส (Relations between angular and tangential quantities)', en: '5. Relations between angular and tangential quantities' } },
    {
      kind: 'text',
      body: {
        th: 'จุดที่อยู่ห่างแกน r เมื่อวัตถุหมุนไปมุม θ จุดนั้นเดินตามขอบวงกลมได้ระยะ `l = rθ` หารด้วยเวลาได้ **อัตราเร็วในแนวสัมผัส** `v = rω` และอัตราการเปลี่ยนของมันคือ **ความเร่งในแนวสัมผัส** `a_T = rα` (ทุกตัวต้องใช้เรเดียน)\n\nจึงเข้าใจได้ว่าทำไมปลายใบพัดวิ่งเร็วกว่าโคนมาก: ω เท่ากันแต่ r ต่างกัน\n\n`l` ยังเท่ากับความยาวสายพานหรือเชือกที่พันเข้า/คลายออกจากล้อ และระยะที่ล้อกลิ้งไปได้โดยไม่ไถล ดังนั้นความเร็วของรถ = ωr ของล้อ และความเร็วสายพาน = ωr ของพูลเลย์',
        en: 'A point a distance r from the axis, when the body turns through θ, travels `l = rθ` along its circle. Dividing by time gives the **tangential speed** `v = rω`, and its rate of change is the **tangential acceleration** `a_T = rα` (radians throughout).\n\nThat is why a propeller tip moves much faster than the root: same ω, different r.\n\n`l` is also the length of belt or rope wound on or off a wheel, and the distance a wheel rolls without slipping. So a car’s speed = ωr of its wheels, and a belt’s speed = ωr of its pulley.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เชิงมุม ↔ แนวสัมผัส (มุมเป็นเรเดียน)', en: 'Angular ↔ tangential (radians)' },
      expr: 'l = rθ      v = rω      a_T = rα',
      vars: [
        { sym: 'l', meaning: { th: 'ระยะตามขอบ / ความยาวสายพาน / ระยะที่กลิ้ง (m)', en: 'distance along the rim / belt length / distance rolled (m)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วในแนวสัมผัส (m/s)', en: 'tangential speed (m/s)' } },
        { sym: 'a_T', meaning: { th: 'ความเร่งในแนวสัมผัส (m/s²)', en: 'tangential acceleration (m/s²)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pm2-disc',
      params: { rpm: 30, r: 0.8, mass: 1 },
      caption: {
        th: 'ลองเลื่อน r เข้าหาแกน: ω ไม่เปลี่ยน แต่ v และ a_c ลดลงตาม r เพิ่ม rpm เป็น 2 เท่า v เป็น 2 เท่า แต่ a_c และแรงเป็น 4 เท่า',
        en: 'Slide r toward the axis: ω stays the same, but v and a_c shrink with r. Double the rpm: v doubles, but a_c and the force quadruple.',
      },
    },

    { kind: 'heading', text: { th: '6. ความเร่งเข้าสู่ศูนย์กลาง (Centripetal acceleration)', en: '6. Centripetal acceleration' } },
    {
      kind: 'text',
      body: {
        th: 'วัตถุที่วิ่งเป็นวงกลมด้วย **อัตราเร็วคงที่** ก็ยังมีความเร่ง เพราะ **ทิศของความเร็วเปลี่ยนตลอดเวลา** ความเร่งนี้ชี้ **เข้าหาจุดศูนย์กลาง** เรียกว่าความเร่งเข้าสู่ศูนย์กลาง ขนาด `a_c = v²/r = ω²r`\n\nอย่าสับสนกับความเร่งในแนวสัมผัส a_T: a_T เปลี่ยน **ขนาด** ของความเร็ว ส่วน a_c เปลี่ยน **ทิศ** ถ้าวงกลมเร่งรอบไปด้วย จะมีทั้งสองอย่างตั้งฉากกัน\n\na_c แปรตาม v² ความเร็วเป็น 2 เท่า a_c เป็น 4 เท่า และที่ความเร็วเท่ากัน วงเล็กกว่ามี a_c มากกว่า (เลี้ยวแคบรู้สึกถูกเหวี่ยงแรงกว่า)',
        en: 'A body going round a circle at **constant speed** is still accelerating, because the **direction of its velocity keeps changing**. This acceleration points **toward the centre**: the centripetal acceleration, `a_c = v²/r = ω²r`.\n\nDo not confuse it with the tangential acceleration a_T: a_T changes the **size** of the velocity, a_c changes its **direction**. A body speeding up on a circle has both, at right angles.\n\na_c goes as v²: twice the speed, four times a_c. At the same speed, a tighter circle gives a larger a_c (a sharp turn throws you harder).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความเร่งเข้าสู่ศูนย์กลาง', en: 'Centripetal acceleration' },
      expr: 'a_c = v² / r = ω² r',
      vars: [
        { sym: 'v', meaning: { th: 'อัตราเร็วตามวงกลม (m/s)', en: 'speed around the circle (m/s)' } },
        { sym: 'ω', meaning: { th: 'rad/s เท่านั้น', en: 'in rad/s only' } },
        { sym: 'a_c', meaning: { th: 'm/s² ชี้เข้าหาจุดศูนย์กลาง', en: 'm/s², pointing to the centre' } },
      ],
    },

    { kind: 'heading', text: { th: '7. แรงเข้าสู่ศูนย์กลาง (Centripetal force)', en: '7. Centripetal force' } },
    {
      kind: 'text',
      body: {
        th: 'จากกฎข้อที่สองของนิวตัน การจะมีความเร่ง a_c ต้องมีแรงลัพธ์ชี้เข้าศูนย์กลาง `F_c = mv²/r = mω²r` **แรงเข้าสู่ศูนย์กลางไม่ใช่แรงชนิดใหม่** มันคือชื่อเรียกของแรงลัพธ์ในแนวรัศมี ซึ่งต้องมีแรงจริงสักตัวมาทำหน้าที่:\n\n- **แรงตึงเชือก:** แกว่งของเป็นวงกลมแนวราบ `F_T = mv²/r`\n- **แรงเสียดทาน:** รถเลี้ยวบนถนนราบ ความเร็วสูงสุดก่อนไถล `mv²/r = μ_s mg` → `v_max = √(μ_s g r)` (ไม่ขึ้นกับมวล)\n- **ทางโค้งยกขอบ (ไม่มีแรงเสียดทาน):** แรงปฏิกิริยาตั้งฉากเอียงเข้า `N cosθ = mg` และ `N sinθ = mv²/r` → `tanθ = v²/(gr)` เครื่องบินเลี้ยวระดับก็เหมือนกัน แต่แรงยก (Lift) ทำหน้าที่แทน N: `r = v²/(g tanφ)`\n- **แรงโน้มถ่วง:** ดาวเทียมโคจร `GMm/R² = mv²/R` → `v = √(GM/R)` (R วัดจาก **จุดศูนย์กลางดาว** ไม่ใช่จากผิว) วงในโคจรเร็วกว่า\n- **ลูกตุ้มกรวย (Conical pendulum):** `F_T cosθ = mg`, `F_T sinθ = mv²/r` หารกันได้ `tanθ = v²/(rg)` → `v = √(rg tanθ)` โดยรัศมีวง `r = L sinθ` (L = ความยาวเชือก θ = มุมกับแนวดิ่ง)\n- **ของวางบนจานหมุน (Turntable):** แรงเสียดทานสถิตเป็นแรงเข้าศูนย์กลาง ของเริ่มไถลเมื่อ `mω²r = μ_s mg` → `ω_max = √(μ_s g/r)`\n- **ถังหมุนในสวนสนุก (Rotor):** คนติดผนังถังหมุน แรงปฏิกิริยาจากผนัง `N = mω²r` เป็นแรงเข้าศูนย์กลาง แรงเสียดทาน `μ_s N` ต้องพยุงน้ำหนัก `μ_s mω²r ≥ mg` → `ω_min = √(g/(μ_s r))`\n- **คาบของวงโคจร:** รอบละหนึ่งเส้นรอบวง `T = 2πR/v`\n- **ลูกปัดที่ด้านข้างของวงกลมแนวดิ่ง** (ตำแหน่งเดียวกับจุดศูนย์กลาง): น้ำหนักชี้ลงตั้งฉากกับรัศมี จึงไม่ช่วยเป็นแรงเข้าศูนย์กลาง แรงปฏิกิริยาจากราง/ลวดตัวเดียวต้องเท่ากับ `mv²/r`\n- **น้ำหนักปรากฏที่เส้นศูนย์สูตร:** โลกหมุน คนบนเส้นศูนย์สูตรเคลื่อนเป็นวงกลม `mg − N = mω²R` ตาชั่งจึงอ่านค่าน้อยกว่า mg เล็กน้อย (`ω²R ≈ 0.034 m/s²`)\n- **วงกลมแนวดิ่ง:** ที่จุดบนสุด `F_T + mg = mv²/r` ความเร็วต่ำสุดที่เชือกยังตึงคือเมื่อ F_T = 0: `v_min = √(gr)` ที่จุดล่างสุด `F_T − mg = mv²/r` ดังนั้น `F_T = m(g + v²/r)` นักบินที่ดึงเครื่องขึ้นจากการดิ่งรู้สึกหนักขึ้นด้วยเหตุนี้\n\nสิ่งที่เรา "รู้สึก" ว่าถูกเหวี่ยงออก (แรงหนีศูนย์กลาง) คือความเฉื่อยที่อยากวิ่งเป็นเส้นตรง ไม่ใช่แรงจริงที่ต้องวาดในรูปแรง',
        en: 'By Newton’s second law, an acceleration a_c needs a net force toward the centre, `F_c = mv²/r = mω²r`. **Centripetal force is not a new kind of force.** It is the name for the net radial force, and some real force must supply it:\n\n- **String tension:** whirling something in a horizontal circle, `F_T = mv²/r`.\n- **Friction:** a car turning on a flat road. The top speed before skidding, `mv²/r = μ_s mg` → `v_max = √(μ_s g r)` (independent of mass).\n- **Banked curve (no friction):** the normal force tilts inward, `N cosθ = mg` and `N sinθ = mv²/r` → `tanθ = v²/(gr)`. An aircraft in a level turn is the same, with lift in place of N: `r = v²/(g tanφ)`.\n- **Gravity:** a satellite in orbit, `GMm/R² = mv²/R` → `v = √(GM/R)` (R from the **planet’s centre**, not the surface). Lower orbits are faster.\n- **Conical pendulum:** `F_T cosθ = mg`, `F_T sinθ = mv²/r`. Dividing, `tanθ = v²/(rg)` → `v = √(rg tanθ)`, with circle radius `r = L sinθ` (L = string length, θ = angle from the vertical).\n- **An object on a turntable:** static friction supplies the centripetal force, so it starts to slide when `mω²r = μ_s mg` → `ω_max = √(μ_s g/r)`.\n- **The rotor ride:** people pinned to the spinning wall. The wall’s normal force `N = mω²r` is the centripetal force, and friction `μ_s N` must hold up the weight: `μ_s mω²r ≥ mg` → `ω_min = √(g/(μ_s r))`.\n- **Orbital period:** one circumference per orbit, `T = 2πR/v`.\n- **A bead at the side of a vertical circle** (level with the centre): the weight points down, perpendicular to the radius, so it adds nothing toward the centre. The normal force from the track or wire alone must equal `mv²/r`.\n- **Apparent weight at the equator:** Earth spins, so a person on the equator moves in a circle, `mg − N = mω²R`. A scale reads slightly less than mg (`ω²R ≈ 0.034 m/s²`).\n- **Vertical circle:** at the top `F_T + mg = mv²/r`; the slowest speed that keeps the cord tight has F_T = 0: `v_min = √(gr)`. At the bottom `F_T − mg = mv²/r`, so `F_T = m(g + v²/r)`. That is why a pilot pulling out of a dive feels heavier.\n\nThe "outward fling" you feel (centrifugal) is your inertia trying to go straight, not a real force to draw on a force diagram.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แรงเข้าสู่ศูนย์กลาง', en: 'Centripetal force' },
      expr: 'F_c = m v² / r = m ω² r',
      vars: [{ sym: 'F_c', meaning: { th: 'แรงลัพธ์ในแนวรัศมี (N) ชี้เข้าศูนย์กลาง', en: 'net radial force (N), toward the centre' } }],
    },
    {
      kind: 'formula',
      label: { th: 'กรณีที่พบบ่อย', en: 'Common cases' },
      expr: 'v_max = √(μ_s g r)   ·   tanθ = v²/(gr)   ·   v_orbit = √(GM/R)   ·   v_top,min = √(gr)',
      vars: [
        { sym: 'μ_s', meaning: { th: 'สัมประสิทธิ์แรงเสียดทานสถิต', en: 'coefficient of static friction' } },
        { sym: 'θ', meaning: { th: 'มุมเอียงของถนน (หรือมุมเอียงปีก φ ของเครื่องบิน)', en: 'bank angle of the road (or an aircraft’s bank angle φ)' } },
        { sym: 'G, M, R', meaning: { th: 'ค่าคงที่โน้มถ่วง มวลดาว ระยะจากจุดศูนย์กลางดาว', en: 'gravitational constant, planet mass, distance from its centre' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pm2-loop',
      params: { r: 2.5, vt: 6, mass: 1 },
      caption: {
        th: 'ลดความเร็วที่จุดบนสุดให้ต่ำกว่า √(gr) แล้วดูเชือกหย่อน แรงตึงที่จุดล่างสุดมากที่สุดเสมอ เพราะต้องรับทั้งน้ำหนักและแรงเข้าศูนย์กลาง',
        en: 'Drop the top speed below √(gr) and watch the cord go slack. The tension is always greatest at the bottom, where it carries the weight and the centripetal force.',
      },
    },
    {
      kind: 'figure',
      id: 'phy-turn-g',
      params: { bank: 60 },
      caption: {
        th: 'เครื่องบินเลี้ยวระดับ: ส่วนประกอบแนวราบของแรงยกคือแรงเข้าสู่ศูนย์กลาง ส่วนแนวดิ่งพยุงน้ำหนัก ยิ่งเอียงมาก แรงยกรวมต้องมาก',
        en: 'An aircraft in a level turn: the horizontal part of the lift is the centripetal force, the vertical part holds up the weight. The steeper the bank, the more total lift is needed.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'ใบพัดเครื่องบินหมุน 2,400 rpm ปลายใบพัดอยู่ห่างดุมใบพัด 1.0 m อัตราเร็วของปลายใบพัดเท่าใด',
        en: 'An aircraft propeller turns at 2,400 rpm, and the blade tip is 1.0 m from the hub. What is the speed of the tip?',
      },
      choices: ['251 m/s', '40 m/s', '2,400 m/s', '126 m/s', NONE],
      answer: 0,
      steps: [
        { th: 'แปลงเป็น rad/s: `ω = 2,400 × 2π/60 = 40 rev/s × 2π = 251.3 rad/s`', en: 'To rad/s: `ω = 2,400 × 2π/60 = 40 rev/s × 2π = 251.3 rad/s`.' },
        { th: '`v = ωr = 251.3 × 1.0 ≈ 251 m/s` ตอบ A (ราว 74% ของความเร็วเสียง ใบพัดจึงยาวกว่านี้ไม่ค่อยได้)', en: '`v = ωr = 251.3 × 1.0 ≈ 251 m/s`. Answer A. (About 74% of the speed of sound, one reason propellers cannot be much longer.)' },
        { th: '40 m/s คือลืมคูณ 2π (ใช้ rev/s ตรง ๆ) และ 126 m/s คือเอารัศมีไปหาร 2 โดยไม่จำเป็น (ระยะจากดุมถึงปลาย 1.0 m คือ r อยู่แล้ว)', en: '40 m/s forgets the 2π (uses rev/s directly); 126 m/s halves the radius for no reason (r is already 1.0 m).' },
      ],
      calc: { got: () => ((2400 * 2 * Math.PI) / 60) * 1.0, want: 251, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'พัดลมของเครื่องยนต์ลดรอบอย่างสม่ำเสมอจาก 3,000 rpm จนหยุดในเวลา 60 s ระหว่างนั้นหมุนไปกี่รอบ',
        en: 'An engine fan slows steadily from 3,000 rpm to rest in 60 s. How many revolutions does it make meanwhile?',
      },
      choices: ['3,000 rev', '9,425 rev', '1,500 rev', '25 rev', NONE],
      answer: 2,
      steps: [
        { th: '`ω_i = 3,000 × 2π/60 = 314.2 rad/s` และ `ω_f = 0`', en: '`ω_i = 3,000 × 2π/60 = 314.2 rad/s` and `ω_f = 0`.' },
        { th: '`θ = ω_av t = ½(314.2 + 0) × 60 = 9,425 rad`', en: '`θ = ω_av t = ½(314.2 + 0) × 60 = 9,425 rad`.' },
        { th: 'แปลงเป็นรอบ: `9,425/(2π) = 1,500 rev` ตอบ C (9,425 คือยังเป็นเรเดียน) ส่วน `α = −314.2/60 = −5.24 rad/s²`', en: 'In turns: `9,425/(2π) = 1,500 rev`. Answer C. (9,425 is still radians.) Also `α = −314.2/60 = −5.24 rad/s²`.' },
      ],
      calc: { got: () => (0.5 * ((3000 * 2 * Math.PI) / 60) * 60) / (2 * Math.PI), want: 1500, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องบินขับเลี้ยวบนทางขับราบ รัศมีโค้ง 50 m สัมประสิทธิ์แรงเสียดทานสถิตระหว่างยางกับพื้น 0.50 ความเร็วสูงสุดที่เลี้ยวได้โดยไม่ไถลเท่าใด (g = 9.8 m/s²)',
        en: 'An aircraft taxis round a flat taxiway curve of radius 50 m. The coefficient of static friction between tyres and surface is 0.50. What is the highest speed it can take without skidding? (g = 9.8 m/s²)',
      },
      choices: ['22.1 m/s', '11.1 m/s', '245 m/s', '15.7 m/s', NONE],
      answer: 3,
      steps: [
        { th: 'แรงเสียดทานเป็นแรงเข้าศูนย์กลาง ที่ขีดจำกัด: `mv²/r = μ_s mg` มวลตัดกัน', en: 'Friction supplies the centripetal force. At the limit, `mv²/r = μ_s mg`, and the mass cancels.' },
        { th: '`v = √(μ_s g r) = √(0.50 × 9.8 × 50) = √245 ≈ 15.7 m/s` ตอบ D (ประมาณ 56 km/h)', en: '`v = √(μ_s g r) = √(0.50 × 9.8 × 50) = √245 ≈ 15.7 m/s`. Answer D (about 56 km/h).' },
        { th: '22.1 m/s คือลืม μ และ 245 คือลืมถอดราก', en: '22.1 m/s leaves out μ; 245 forgets the square root.' },
      ],
      calc: { got: () => Math.sqrt(0.5 * g * 50), want: 15.7, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องบินผาดแผลงบินตีลังกาเป็นวงกลมแนวดิ่งรัศมี 200 m ที่จุดต่ำสุดความเร็ว 80 m/s นักบินมวล 70 kg ถูกเบาะดันด้วยแรงเท่าใด (g = 9.8 m/s²)',
        en: 'An aerobatic aircraft flies a vertical loop of radius 200 m, doing 80 m/s at the bottom. What force does the seat exert on the 70 kg pilot there? (g = 9.8 m/s²)',
      },
      choices: ['2.24 kN', '686 N', '2.93 kN', '1.55 kN', NONE],
      answer: 2,
      steps: [
        { th: 'ที่จุดต่ำสุด ศูนย์กลางอยู่ด้านบน แรงลัพธ์ต้องชี้ขึ้น: `N − mg = mv²/r`', en: 'At the bottom the centre is above, so the net force points up: `N − mg = mv²/r`.' },
        { th: '`v²/r = 80²/200 = 32 m/s²` ดังนั้น `N = m(g + v²/r) = 70 × (9.8 + 32) = 70 × 41.8 = 2,926 N ≈ 2.93 kN` ตอบ C', en: '`v²/r = 80²/200 = 32 m/s²`, so `N = m(g + v²/r) = 70 × (9.8 + 32) = 70 × 41.8 = 2,926 N ≈ 2.93 kN`. Answer C.' },
        { th: 'เท่ากับนักบินรู้สึกหนัก `41.8/9.8 ≈ 4.3 g` (2.24 kN คือลืมบวกน้ำหนัก 1.55 kN คือลบน้ำหนักซึ่งเป็นสูตรของจุดบนสุด)', en: 'The pilot feels `41.8/9.8 ≈ 4.3 g`. (2.24 kN forgets the weight; 1.55 kN subtracts it, which is the top-of-loop formula.)' },
      ],
      calc: { got: () => (70 * (g + 80 ** 2 / 200)) / 1000, want: 2.93, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ทางโค้งรัศมี 80 m ต้องยกขอบเป็นมุมเท่าใด รถที่วิ่ง 20 m/s จึงเลี้ยวได้โดยไม่ต้องอาศัยแรงเสียดทาน (g = 9.8 m/s²)',
        en: 'At what angle must a curve of radius 80 m be banked so a car at 20 m/s can take it without relying on friction? (g = 9.8 m/s²)',
      },
      choices: ['63°', '27°', '30°', '45°', NONE],
      answer: 1,
      steps: [
        { th: 'ส่วนแนวดิ่งของแรงปฏิกิริยา `N cosθ = mg` ส่วนแนวราบ `N sinθ = mv²/r` หารกันได้ `tanθ = v²/(gr)`', en: 'Vertical part of the normal force `N cosθ = mg`, horizontal part `N sinθ = mv²/r`. Dividing, `tanθ = v²/(gr)`.' },
        { th: '`tanθ = 20²/(9.8 × 80) = 400/784 = 0.510` → `θ = tan⁻¹(0.510) ≈ 27°` ตอบ B (63° คือกลับเศษส่วน)', en: '`tanθ = 20²/(9.8 × 80) = 400/784 = 0.510` → `θ = tan⁻¹(0.510) ≈ 27°`. Answer B. (63° inverts the fraction.)' },
      ],
      calc: { got: () => (Math.atan(20 ** 2 / (g * 80)) * 180) / Math.PI, want: 27, tol: 0.1 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'มุม 90° เท่ากับกี่เรเดียน', en: 'How many radians is 90°?' },
      choices: ['0.25 rad', '3.14 rad', '1.57 rad', '5,157 rad'],
      answer: 2,
      why: { th: '`90° × 2π/360° = π/2 ≈ 1.57 rad` (0.25 คือ 90° เป็นรอบ = ¼ rev)', en: '`90° × 2π/360° = π/2 ≈ 1.57 rad`. (0.25 is 90° in revolutions, ¼ rev.)' },
      calc: { got: () => (90 * 2 * Math.PI) / 360, want: 1.57, tol: 0.005 },
    },
    {
      kind: 'check',
      q: { th: 'ล้อรัศมี 0.30 m หมุนไป 4.0 rad จุดบนขอบล้อเคลื่อนที่ตามขอบได้ระยะเท่าใด', en: 'A wheel of radius 0.30 m turns through 4.0 rad. How far does a point on its rim travel along the rim?' },
      choices: ['13.3 m', '1.2 m', '7.5 m', '0.075 m'],
      answer: 1,
      why: { th: '`l = rθ = 0.30 × 4.0 = 1.2 m` (ใช้ได้เพราะมุมเป็นเรเดียน)', en: '`l = rθ = 0.30 × 4.0 = 1.2 m` (valid because the angle is in radians).' },
      calc: { got: () => 0.3 * 4, want: 1.2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'รถวิ่งรอบวงเวียนด้วยอัตราเร็วคงที่ ความเร่งของรถชี้ไปทางใด', en: 'A car goes round a roundabout at constant speed. Which way does its acceleration point?' },
      choices: [{ th: 'เข้าหาจุดศูนย์กลางวงเวียน', en: 'Toward the centre of the roundabout' }, { th: 'ไปข้างหน้าตามทิศการเคลื่อนที่', en: 'Forward, along the motion' }, { th: 'ออกจากจุดศูนย์กลาง', en: 'Away from the centre' }, { th: 'ไม่มีความเร่งเพราะอัตราเร็วคงที่', en: 'There is none, since the speed is constant' }],
      answer: 0,
      why: { th: 'อัตราเร็วคงที่แต่ทิศของความเร็วเปลี่ยนตลอด จึงมีความเร่งเข้าสู่ศูนย์กลาง `a_c = v²/r`', en: 'The speed is constant but the direction keeps changing, so there is a centripetal acceleration `a_c = v²/r` toward the centre.' },
    },
    {
      kind: 'check',
      q: { th: 'ล้อรถรัศมี 0.30 m กลิ้งโดยไม่ไถล รถวิ่ง 24 m/s ล้อหมุนด้วยอัตราเร็วเชิงมุมเท่าใด', en: 'A car wheel of radius 0.30 m rolls without slipping while the car does 24 m/s. What is the wheel’s angular speed?' },
      choices: ['7.2 rad/s', '12.7 rad/s', '0.0125 rad/s', '80 rad/s'],
      answer: 3,
      why: { th: '`ω = v/r = 24/0.30 = 80 rad/s` (12.7 คือแปลงเป็นรอบต่อวินาทีแล้ว 80/(2π))', en: '`ω = v/r = 24/0.30 = 80 rad/s`. (12.7 is that in rev/s, 80/(2π).)' },
      calc: { got: () => 24 / 0.3, want: 80, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'วัตถุวิ่งบนวงกลมเดิมด้วยอัตราเร็วเพิ่มเป็น 2 เท่า แรงเข้าสู่ศูนย์กลางที่ต้องใช้เป็นกี่เท่า', en: 'An object on the same circle doubles its speed. How many times larger must the centripetal force be?' },
      choices: [{ th: '2 เท่า', en: '2 times' }, { th: '4 เท่า', en: '4 times' }, { th: '½ เท่า', en: 'Half' }, { th: 'เท่าเดิม', en: 'The same' }],
      answer: 1,
      why: { th: '`F_c = mv²/r` แปรตาม v² จึงเป็น 2² = 4 เท่า', en: '`F_c = mv²/r` goes as v², so 2² = 4 times.' },
    },
    {
      kind: 'check',
      q: { th: 'ดาวเทียมสองดวงโคจรเป็นวงกลมรอบโลก ดวงหนึ่งอยู่วงในกว่า ดวงในโคจรเร็วหรือช้ากว่า', en: 'Two satellites orbit Earth in circles, one lower than the other. Is the lower one faster or slower?' },
      choices: [{ th: 'เร็วกว่า', en: 'Faster' }, { th: 'ช้ากว่า', en: 'Slower' }, { th: 'เท่ากัน', en: 'The same' }, { th: 'ขึ้นกับมวลดาวเทียม', en: 'It depends on the satellite’s mass' }],
      answer: 0,
      why: { th: 'จาก `GMm/R² = mv²/R` ได้ `v = √(GM/R)` R น้อยกว่า v มากกว่า และไม่ขึ้นกับมวลดาวเทียม', en: 'From `GMm/R² = mv²/R`, `v = √(GM/R)`: smaller R, larger v, and the satellite’s mass does not matter.' },
    },
    {
      kind: 'check',
      q: {
        th: 'มอเตอร์ลดรอบอย่างสม่ำเสมอจาก 1,200 rpm เหลือ 600 rpm ระหว่างนั้นหมุนไป 100 รอบ ความเร่งเชิงมุมเท่าใด',
        en: 'A motor slows steadily from 1,200 rpm to 600 rpm while turning through 100 revolutions. What is its angular acceleration?',
      },
      choices: ['−1.50 rad/s²', '−6.0 rad/s²', '−59.2 rad/s²', '−9.42 rad/s²'],
      answer: 3,
      why: {
        th: 'แปลงหน่วยก่อน: `ω_i = 1,200 × 2π/60 = 40π ≈ 125.7 rad/s`, `ω_f = 20π ≈ 62.8 rad/s`, `θ = 100 × 2π = 200π ≈ 628 rad` แล้วใช้ `ω_f² = ω_i² + 2αθ` → `α = (62.8² − 125.7²)/(2 × 628) ≈ −9.42 rad/s²` (ใช้เวลา `t = θ/ω_av = 628/94.2 ≈ 6.67 s`) ส่วน −1.50 คือคำตอบในหน่วย rev/s² ที่ยังไม่แปลง',
        en: 'Convert first: `ω_i = 1,200 × 2π/60 = 40π ≈ 125.7 rad/s`, `ω_f = 20π ≈ 62.8 rad/s`, `θ = 100 × 2π = 200π ≈ 628 rad`. Then `ω_f² = ω_i² + 2αθ` → `α = (62.8² − 125.7²)/(2 × 628) ≈ −9.42 rad/s²` (taking `t = θ/ω_av = 628/94.2 ≈ 6.67 s`). −1.50 is the answer left in rev/s².',
      },
      calc: { got: () => ((20 * Math.PI) ** 2 - (40 * Math.PI) ** 2) / (2 * 200 * Math.PI), want: -9.42, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'ถังหมุน (Rotor) ในสวนสนุกรัศมี 2.5 m สัมประสิทธิ์แรงเสียดทานสถิตระหว่างเสื้อผ้ากับผนัง 0.40 ต้องหมุนอย่างน้อยกี่ rad/s พื้นจึงหล่นลงได้โดยคนยังติดผนัง (g = 9.8 m/s²)',
        en: 'A rotor ride has radius 2.5 m, and the coefficient of static friction between clothing and wall is 0.40. What minimum angular speed lets the floor drop away with riders still pinned to the wall? (g = 9.8 m/s²)',
      },
      choices: ['1.25 rad/s', '3.13 rad/s', '9.8 rad/s', '0.50 rad/s'],
      answer: 1,
      why: {
        th: 'ผนังดันคน `N = mω²r` (แรงเข้าศูนย์กลาง) แรงเสียดทานสูงสุด `μ_s N` ต้องพยุงน้ำหนัก: `μ_s mω²r = mg` → `ω = √(g/(μ_s r)) = √(9.8/(0.40 × 2.5)) = √9.8 ≈ 3.13 rad/s` (1.25 rad/s คือใช้สูตรของจานหมุน √(μg/r) ผิด 9.8 คือลืมถอดราก)',
        en: 'The wall pushes with `N = mω²r` (the centripetal force), and the most friction, `μ_s N`, must hold up the weight: `μ_s mω²r = mg` → `ω = √(g/(μ_s r)) = √(9.8/(0.40 × 2.5)) = √9.8 ≈ 3.13 rad/s`. (1.25 rad/s wrongly uses the turntable formula √(μg/r); 9.8 forgets the root.)',
      },
      calc: { got: () => Math.sqrt(g / (0.4 * 2.5)), want: 3.13, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'ลูกตุ้มกรวยเชือกยาว 0.50 m หมุนเป็นวงกลมแนวราบโดยเชือกทำมุม 37° กับแนวดิ่ง ลูกตุ้มมีอัตราเร็วเท่าใด (g = 9.8 m/s²)',
        en: 'A conical pendulum on a 0.50 m string moves in a horizontal circle with the string at 37° to the vertical. What is the bob’s speed? (g = 9.8 m/s²)',
      },
      choices: ['1.92 m/s', '1.33 m/s', '1.49 m/s', '1.72 m/s'],
      answer: 2,
      why: {
        th: 'รัศมีวง `r = L sin37° = 0.50 × 0.602 = 0.301 m` จาก `tanθ = v²/(rg)`: `v = √(rg tanθ) = √(0.301 × 9.8 × 0.754) ≈ 1.49 m/s` (1.92 m/s คือใช้ L เป็นรัศมี 1.72 m/s คือลืม tanθ)',
        en: 'Circle radius `r = L sin37° = 0.50 × 0.602 = 0.301 m`. From `tanθ = v²/(rg)`: `v = √(rg tanθ) = √(0.301 × 9.8 × 0.754) ≈ 1.49 m/s`. (1.92 m/s uses L as the radius; 1.72 m/s leaves out tanθ.)',
      },
      calc: { got: () => Math.sqrt(0.5 * Math.sin(rad(37)) * g * Math.tan(rad(37))), want: 1.49, tol: 0.005 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- ลืมแปลง rpm หรือ rev เป็นเรเดียน: rpm × 2π/60 = rad/s และจำนวนรอบ = θ(rad)/(2π)\n- ใช้องศาใน `v = ωr`, `l = rθ` หรือ `a = ω²r` ผิดเสมอ ต้องเป็นเรเดียน\n- วาด "แรงเข้าสู่ศูนย์กลาง" เพิ่มเป็นแรงอีกตัวในรูปแรง ผิด มันคือแรงลัพธ์ของแรงจริง (แรงตึง แรงเสียดทาน แรงโน้มถ่วง แรงยก)\n- วงกลมแนวดิ่ง: จุดบนสุด `F_T + mg = mv²/r` จุดล่างสุด `F_T − mg = mv²/r` อย่าสลับเครื่องหมาย\n- วงโคจร: R วัดจากจุดศูนย์กลางดาว = รัศมีดาว + ความสูง\n- ใช้ rad/s² ใน τ, α ทุกครั้ง ถ้าโจทย์ให้ rev/s² ให้คูณ 2π',
        en: 'Where people slip in this chapter:\n\n- Not converting rpm or rev to radians: rpm × 2π/60 = rad/s, and turns = θ(rad)/(2π).\n- Degrees in `v = ωr`, `l = rθ` or `a = ω²r` are always wrong; use radians.\n- Drawing "centripetal force" as an extra force on the diagram. It is the net of the real forces (tension, friction, gravity, lift).\n- Vertical circle: top `F_T + mg = mv²/r`, bottom `F_T − mg = mv²/r`. Do not swap the signs.\n- Orbits: R is from the planet’s centre = planet radius + altitude.\n- Always use rad/s² for α. If a question gives rev/s², multiply by 2π.',
      },
    },
    { kind: 'see', to: 'tang/physics/kinematics', label: { th: 'ทบทวน: สมการการเคลื่อนที่แนวตรง (คู่ของสมการเชิงมุม)', en: 'Review: straight-line motion equations (the twins of the angular ones)' } },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'เกี่ยวข้อง: เลี้ยวระดับและ load factor ในฟิสิกส์การบิน', en: 'Related: level turns and load factor in flight physics' } },
    { kind: 'see', to: 'tang/physics/rotation', label: { th: 'ต่อด้วย: การหมุนของวัตถุแข็งเกร็ง', en: 'Next up: rigid-body rotation' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: '1 เรเดียนประมาณกี่องศา', en: 'One radian is approximately how many degrees?' },
      choices: ['57.3°', '3.14°', '180°', '6.28°', NONE],
      answer: 0,
      explain: { th: '`1 rad = 360°/(2π) = 180°/π ≈ 57.3°` (180° คือ π rad)', en: '`1 rad = 360°/(2π) = 180°/π ≈ 57.3°`. (180° is π rad.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => 180 / Math.PI, want: 57.3, tol: 0.01 },
    },
    {
      id: 'q2',
      q: { th: 'เพลาหมุน 1,200 rpm มีอัตราเร็วเชิงมุมกี่ rad/s', en: 'A shaft turns at 1,200 rpm. What is its angular speed in rad/s?' },
      choices: ['20 rad/s', '7,540 rad/s', '126 rad/s', '1,200 rad/s', NONE],
      answer: 2,
      explain: { th: '`ω = 1,200 × 2π/60 = 20 rev/s × 2π = 40π ≈ 126 rad/s` (20 คือ rev/s, 7,540 คือลืมหาร 60)', en: '`ω = 1,200 × 2π/60 = 20 rev/s × 2π = 40π ≈ 126 rad/s`. (20 is rev/s; 7,540 forgets to divide by 60.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => (1200 * 2 * Math.PI) / 60, want: 126, tol: 0.5 },
    },
    {
      id: 'q3',
      q: { th: 'ล้อเร่งจากหยุดนิ่งอย่างสม่ำเสมอจนหมุน 600 rpm ในเวลา 5.0 s ความเร่งเชิงมุมเท่าใด', en: 'A wheel speeds up steadily from rest to 600 rpm in 5.0 s. What is its angular acceleration?' },
      choices: ['120 rad/s²', '2.0 rad/s²', '62.8 rad/s²', '12.6 rad/s²', NONE],
      answer: 3,
      explain: { th: '`ω_f = 600 × 2π/60 = 62.8 rad/s` แล้ว `α = (62.8 − 0)/5.0 ≈ 12.6 rad/s²` (2.0 คือใช้ rev/s, 120 คือใช้ rpm ตรง ๆ)', en: '`ω_f = 600 × 2π/60 = 62.8 rad/s`, then `α = (62.8 − 0)/5.0 ≈ 12.6 rad/s²`. (2.0 uses rev/s; 120 uses rpm directly.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => (600 * 2 * Math.PI) / 60 / 5, want: 12.6, tol: 0.05 },
    },
    {
      id: 'q4',
      q: { th: 'ล้อเริ่มจากหยุดนิ่ง หมุนด้วยความเร่งเชิงมุม 4.0 rad/s² นาน 10 s หมุนไปกี่รอบ', en: 'A wheel starts from rest with an angular acceleration of 4.0 rad/s² for 10 s. How many revolutions does it make?' },
      choices: ['200 rev', '31.8 rev', '63.7 rev', '15.9 rev', NONE],
      answer: 1,
      explain: { th: '`θ = ω_i t + ½αt² = 0 + ½ × 4.0 × 10² = 200 rad` แปลงเป็นรอบ `200/(2π) ≈ 31.8 rev` (200 คือยังเป็นเรเดียน)', en: '`θ = ω_i t + ½αt² = 0 + ½ × 4.0 × 10² = 200 rad`, which is `200/(2π) ≈ 31.8 rev`. (200 is still radians.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => (0.5 * 4 * 10 ** 2) / (2 * Math.PI), want: 31.8, tol: 0.05 },
    },
    {
      id: 'q5',
      q: { th: 'มู่เล่รัศมี 0.50 m มีความเร่งเชิงมุม 6.0 rad/s² จุดบนขอบมีความเร่งในแนวสัมผัสเท่าใด', en: 'A flywheel of radius 0.50 m has an angular acceleration of 6.0 rad/s². What is the tangential acceleration of a point on its rim?' },
      choices: ['3.0 m/s²', '12 m/s²', '0.083 m/s²', '18 m/s²', NONE],
      answer: 0,
      explain: { th: '`a_T = rα = 0.50 × 6.0 = 3.0 m/s²` (12 คือหาร α/r ผิด)', en: '`a_T = rα = 0.50 × 6.0 = 3.0 m/s²`. (12 divides α by r instead.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => 0.5 * 6, want: 3, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'วัตถุวิ่งบนวงกลมรัศมี 1.5 m ด้วยอัตรา 2.0 รอบต่อวินาที ความเร่งเข้าสู่ศูนย์กลางเท่าใด', en: 'An object moves on a 1.5 m radius circle at 2.0 revolutions per second. What is its centripetal acceleration?' },
      choices: ['6.0 m/s²', '18.8 m/s²', '237 m/s²', '3.0 m/s²', NONE],
      answer: 2,
      explain: { th: '`ω = 2π × 2.0 = 4π ≈ 12.57 rad/s` แล้ว `a_c = ω²r = 12.57² × 1.5 ≈ 237 m/s²` (6.0 คือใช้ 2² × 1.5 ไม่แปลงเป็น rad/s, 18.8 คือ v = ωr ซึ่งเป็นอัตราเร็ว)', en: '`ω = 2π × 2.0 = 4π ≈ 12.57 rad/s`, then `a_c = ω²r = 12.57² × 1.5 ≈ 237 m/s²`. (6.0 uses 2² × 1.5 without converting to rad/s; 18.8 is v = ωr, a speed.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => (2 * Math.PI * 2) ** 2 * 1.5, want: 237, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'แกว่งมวล 0.50 kg ด้วยเชือกยาว 0.80 m เป็นวงกลมแนวราบด้วยอัตราเร็ว 4.0 m/s (ไม่คิดแรงโน้มถ่วง) แรงตึงเชือกเท่าใด', en: 'A 0.50 kg mass is whirled on a 0.80 m cord in a horizontal circle at 4.0 m/s (ignore gravity). What is the tension in the cord?' },
      choices: ['2.5 N', '6.4 N', '4.9 N', '10 N', NONE],
      answer: 3,
      explain: { th: 'แรงตึงคือแรงเข้าสู่ศูนย์กลาง `F_T = mv²/r = 0.50 × 4.0²/0.80 = 8.0/0.80 = 10 N` (2.5 N ลืมยกกำลังสอง 6.4 N คูณ r แทนการหาร 4.9 N คือน้ำหนักซึ่งโจทย์ให้ไม่คิด)', en: 'The tension is the centripetal force: `F_T = mv²/r = 0.50 × 4.0²/0.80 = 8.0/0.80 = 10 N`. (2.5 N forgets the square; 6.4 N multiplies by r; 4.9 N is the weight, which the question says to ignore.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => (0.5 * 4 ** 2) / 0.8, want: 10, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'แกว่งถังน้ำเป็นวงกลมแนวดิ่งรัศมี 1.6 m อัตราเร็วต่ำสุดที่จุดบนสุดซึ่งน้ำยังไม่หกเป็นเท่าใด (g = 9.8 m/s²)', en: 'A bucket of water is swung in a vertical circle of radius 1.6 m. What is the minimum speed at the top for the water to stay in? (g = 9.8 m/s²)' },
      choices: ['3.96 m/s', '5.60 m/s', '15.7 m/s', '1.98 m/s', NONE],
      answer: 0,
      explain: { th: 'ที่ขีดจำกัด น้ำหนักอย่างเดียวพอเป็นแรงเข้าศูนย์กลาง: `mg = mv²/r` → `v = √(gr) = √(9.8 × 1.6) = √15.68 ≈ 3.96 m/s` (5.60 คือ √(2gr), 15.7 คือลืมถอดราก)', en: 'At the limit, weight alone is the centripetal force: `mg = mv²/r` → `v = √(gr) = √(9.8 × 1.6) = √15.68 ≈ 3.96 m/s`. (5.60 is √(2gr); 15.7 forgets the root.)' },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => Math.sqrt(g * 1.6), want: 3.96, tol: 0.005 },
    },
    {
      id: 'q9',
      q: { th: 'เครื่องบินเลี้ยวระดับที่ความเร็ว 100 m/s เอียงปีก 30° รัศมีวงเลี้ยวเท่าใด (g = 9.8 m/s²)', en: 'An aircraft makes a level turn at 100 m/s with a 30° bank. What is the turn radius? (g = 9.8 m/s²)' },
      choices: ['1.02 km', '0.59 km', '2.04 km', '1.77 km', NONE],
      answer: 3,
      explain: {
        th: 'แรงยกเอียงเหมือนทางโค้งยกขอบ: `tanφ = v²/(gr)` → `r = v²/(g tanφ) = 100²/(9.8 × tan30°) = 10,000/(9.8 × 0.577) ≈ 1,767 m ≈ 1.77 km` (1.02 km คือลืม tanφ)',
        en: 'The tilted lift works like a banked curve: `tanφ = v²/(gr)` → `r = v²/(g tanφ) = 100²/(9.8 × tan30°) = 10,000/(9.8 × 0.577) ≈ 1,767 m ≈ 1.77 km`. (1.02 km leaves out tanφ.)',
      },
      lesson: 'tang/physics/circular-motion',
      calc: { got: () => 100 ** 2 / (g * Math.tan(rad(30))) / 1000, want: 1.77, tol: 0.005 },
    },
    {
      id: 'q10',
      q: { th: 'ข้อใดอธิบาย "แรงเข้าสู่ศูนย์กลาง" ได้ถูกต้อง', en: 'Which statement describes centripetal force correctly?' },
      choices: [
        { th: 'แรงพิเศษอีกชนิดที่ดันวัตถุออกจากศูนย์กลาง', en: 'An extra kind of force pushing the object away from the centre' },
        { th: 'แรงลัพธ์ที่ชี้เข้าหาศูนย์กลาง ซึ่งแรงจริงอย่างแรงตึง แรงเสียดทาน หรือแรงโน้มถ่วงเป็นผู้ให้', en: 'The net force toward the centre, supplied by real forces such as tension, friction or gravity' },
        { th: 'แรงที่ชี้ไปตามทิศของความเร็ว', en: 'A force that points along the velocity' },
        { th: 'แรงที่มีเฉพาะในเครื่องจักรที่หมุน', en: 'A force found only in rotating machinery' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'แรงเข้าสู่ศูนย์กลาง `mv²/r` คือชื่อของแรงลัพธ์ในแนวรัศมี ไม่ใช่แรงชนิดใหม่ ต้องมีแรงจริงทำหน้าที่ ถ้าแรงนั้นหายไป วัตถุจะวิ่งเป็นเส้นตรงตามแนวสัมผัส', en: 'Centripetal force `mv²/r` is the name of the net radial force, not a new force. A real force must supply it; remove it and the object flies off along the tangent.' },
      lesson: 'tang/physics/circular-motion',
    },
  ],
};

// ─── Ch. 10 · Rigid-body rotation ────────────────────────────────────────────

const rotation: Lesson = {
  id: 'rotation',
  title: { th: 'การหมุนของวัตถุแข็งเกร็ง', en: 'Rigid-body rotation' },
  summary: {
    th: 'ทอร์ก โมเมนต์ความเฉื่อย τ = Iα พลังงานจลน์ของการหมุน การกลิ้ง (หมุน + เลื่อนที่) งานและกำลังของการหมุน โมเมนตัมเชิงมุมและการดลเชิงมุม ทฤษฎีแกนขนาน และตารางปริมาณคู่เหมือนระหว่างแนวตรงกับการหมุน',
    en: 'Torque, moment of inertia, τ = Iα, rotational kinetic energy, rolling (rotation + translation), rotational work and power, angular momentum and angular impulse, the parallel-axis theorem, and the table of matching linear and angular quantities.',
  },
  minutes: 35,
  group: PHY.mechanics,
  ref: SCHAUM(10),
  covers: [
    'S10:torque',
    'S10:moment-of-inertia',
    'S10:torque-and-angular-acceleration',
    'S10:kinetic-energy-of-rotation',
    'S10:combined-rotation-and-translation',
    'S10:work',
    'S10:power',
    'S10:angular-momentum',
    'S10:angular-impulse',
    'S10:parallel-axis-theorem',
    'S10:analogous-linear-and-angular-quantities',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Torque (τ)', th: 'ทอร์ก (โมเมนต์ของแรง)' },
        { en: 'Lever arm', th: 'แขนของโมเมนต์', note: { th: 'ระยะตั้งฉากจากแกนถึงแนวแรง', en: 'perpendicular distance from the axis to the line of the force' } },
        { en: 'Moment of inertia (I)', th: 'โมเมนต์ความเฉื่อย' },
        { en: 'Radius of gyration (k)', th: 'รัศมีไจเรชัน' },
        { en: 'Rotational kinetic energy', th: 'พลังงานจลน์ของการหมุน' },
        { en: 'Rolling without slipping', th: 'การกลิ้งโดยไม่ไถล' },
        { en: 'Angular momentum (L)', th: 'โมเมนตัมเชิงมุม' },
        { en: 'Angular impulse', th: 'การดลเชิงมุม' },
        { en: 'Parallel-axis theorem', th: 'ทฤษฎีแกนขนาน' },
        { en: 'Flywheel', th: 'ล้อตุนกำลัง (มู่เล่)' },
      ],
    },

    { kind: 'heading', text: { th: '1. ทอร์ก (Torque)', en: '1. Torque' } },
    {
      kind: 'text',
      body: {
        th: '**ทอร์ก** คือ "ความสามารถของแรงในการทำให้หมุน" เท่ากับแรงคูณ **แขนของโมเมนต์** (ระยะตั้งฉากจากแกนหมุนถึงแนวแรง) หน่วย N·m ประตูผลักที่ขอบเปิดง่ายกว่าผลักใกล้บานพับ เพราะแขนยาวกว่า\n\nถ้าแรงไม่ตั้งฉากกับแขน (ระยะ r จากแกนถึงจุดที่แรงกระทำ) ใช้เฉพาะส่วนประกอบที่ตั้งฉาก `τ = rF sinθ` แรงที่ชี้ผ่านแกนตรง ๆ ไม่ทำให้หมุนเลย ตามธรรมเนียม ทอร์กที่หมุนทวนเข็มนาฬิกาเป็นบวก (เรื่องทอร์กในสมดุลอยู่ในบทสมดุลของวัตถุแข็งเกร็ง)',
        en: '**Torque** is a force’s ability to turn something: force times the **lever arm** (the perpendicular distance from the axis to the line of the force), in N·m. A door opens more easily pushed at its edge than near the hinge, because the lever arm is longer.\n\nIf the force is not perpendicular to the arm (distance r from the axis to where it acts), only the perpendicular part counts: `τ = rF sinθ`. A force aimed straight through the axis cannot turn anything. By convention, counter-clockwise torque is positive. (Torques in balance are covered in the rigid-body equilibrium lesson.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทอร์ก', en: 'Torque' },
      expr: 'τ = F × (lever arm) = rF sinθ',
      vars: [
        { sym: 'r', meaning: { th: 'ระยะจากแกนถึงจุดที่แรงกระทำ (m)', en: 'distance from axis to where the force acts (m)' } },
        { sym: 'θ', meaning: { th: 'มุมระหว่าง r กับแรง', en: 'angle between r and the force' } },
        { sym: 'τ', meaning: { th: 'N·m', en: 'N·m' } },
      ],
    },

    { kind: 'heading', text: { th: '2. โมเมนต์ความเฉื่อย (Moment of inertia)', en: '2. Moment of inertia' } },
    {
      kind: 'text',
      body: {
        th: 'มวลบอกว่าวัตถุ "เร่งยาก" แค่ไหนในแนวตรง **โมเมนต์ความเฉื่อย** I บอกว่าวัตถุ "เร่งการหมุนยาก" แค่ไหน I ไม่ได้ขึ้นกับมวลอย่างเดียว แต่ขึ้นกับว่ามวล **กระจายอยู่ห่างแกนเท่าใด** ด้วย: `I = Σ mᵢrᵢ²` มวลที่อยู่ไกลแกนนับมาก (ตามระยะกำลังสอง)\n\nI จึงขึ้นกับ **ตำแหน่งแกน** วัตถุชิ้นเดียวกันหมุนรอบแกนต่างกันมี I ต่างกัน ห่วงกับจานที่มวลและรัศมีเท่ากัน ห่วงมี I มากกว่าเพราะมวลอยู่ที่ขอบทั้งหมด\n\n**รัศมีไจเรชัน** k คือระยะที่ถ้านำมวลทั้งหมดไปรวมไว้ จะได้ I เท่าเดิม: `I = Mk²` โจทย์ใบพัดหรือล้อมักให้ k มาแทนรูปร่าง เช่น จานตัน `Mk² = ½MR²` → `k = R/√2 ≈ 0.707R`\n\nถ้าวัตถุเป็น **มวลจุดไม่กี่ก้อน** (มวลติดปลายแท่งเบา) ให้คิด `Σmr²` ตรง ๆ จากระยะถึงแกนจริง ไม่ต้องใช้ตาราง',
        en: 'Mass says how hard a body is to accelerate in a line. The **moment of inertia** I says how hard it is to spin up. I depends not just on the mass but on **how far from the axis** the mass sits: `I = Σ mᵢrᵢ²`. Mass far from the axis counts heavily (as the square of the distance).\n\nSo I depends on **where the axis is**: the same object has different I about different axes. A hoop and a disk with the same mass and radius: the hoop has the larger I because all its mass is at the rim.\n\nThe **radius of gyration** k is the distance at which all the mass could sit and give the same I: `I = Mk²`. Propeller or wheel questions often give k instead of a shape. For a solid disk, `Mk² = ½MR²` → `k = R/√2 ≈ 0.707R`.\n\nIf the body is just **a few point masses** (masses on the ends of a light rod), work out `Σmr²` directly from their real distances to the axis; no table needed.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'โมเมนต์ความเฉื่อย', en: 'Moment of inertia' },
      expr: 'I = Σ mᵢ rᵢ² = M k²',
      vars: [
        { sym: 'rᵢ', meaning: { th: 'ระยะตั้งฉากจากแกนถึงมวลแต่ละชิ้น (m)', en: 'perpendicular distance of each mass from the axis (m)' } },
        { sym: 'k', meaning: { th: 'รัศมีไจเรชัน (m)', en: 'radius of gyration (m)' } },
        { sym: 'I', meaning: { th: 'kg·m²', en: 'kg·m²' } },
      ],
    },
    {
      kind: 'table',
      head: [{ th: 'วัตถุ (มวล M)', en: 'Body (mass M)' }, { th: 'แกน', en: 'Axis' }, { th: '`I`', en: '`I`' }],
      rows: [
        [{ th: 'ห่วงบาง / ท่อผนังบาง รัศมี R', en: 'Thin hoop / thin-walled tube, radius R' }, { th: 'ผ่านจุดศูนย์กลาง ตั้งฉากกับวง', en: 'through the centre, perpendicular to it' }, '`MR²`'],
        [{ th: 'จาน / ทรงกระบอกตัน รัศมี R', en: 'Solid disk / solid cylinder, radius R' }, { th: 'ผ่านจุดศูนย์กลาง ตามแกนทรงกระบอก', en: 'through the centre, along the cylinder axis' }, '`½MR²`'],
        [{ th: 'ทรงกลมตัน รัศมี R', en: 'Solid sphere, radius R' }, { th: 'ผ่านจุดศูนย์กลาง', en: 'through the centre' }, '`⅖MR²`'],
        [{ th: 'ทรงกลมกลวงผนังบาง รัศมี R (เสริม)', en: 'Thin hollow sphere, radius R (extra)' }, { th: 'ผ่านจุดศูนย์กลาง', en: 'through the centre' }, '`⅔MR²`'],
        [{ th: 'แท่งบาง ยาว L', en: 'Thin rod, length L' }, { th: 'ผ่านกึ่งกลาง ตั้งฉากกับแท่ง', en: 'through the middle, perpendicular' }, '`¹⁄₁₂ML²`'],
        [{ th: 'แท่งบาง ยาว L', en: 'Thin rod, length L' }, { th: 'ผ่านปลายข้างหนึ่ง ตั้งฉากกับแท่ง', en: 'through one end, perpendicular' }, '`⅓ML²`'],
        [{ th: 'แผ่นบางสี่เหลี่ยม a × b', en: 'Thin rectangular plate a × b' }, { th: 'ผ่านจุดศูนย์กลาง ตั้งฉากกับแผ่น', en: 'through the centre, perpendicular to it' }, '`¹⁄₁₂M(a² + b²)`'],
      ],
      caption: { th: 'โมเมนต์ความเฉื่อยของรูปทรงที่ใช้บ่อย: มวลยิ่งอยู่ไกลแกน ตัวเลขหน้า MR² ยิ่งใหญ่', en: 'Moments of inertia of common shapes: the further out the mass, the bigger the number in front of MR²' },
    },

    { kind: 'heading', text: { th: '3. ทอร์กกับความเร่งเชิงมุม (Torque and angular acceleration)', en: '3. Torque and angular acceleration' } },
    {
      kind: 'text',
      body: {
        th: 'กฎข้อที่สองของนิวตันสำหรับการหมุน: ทอร์กลัพธ์รอบแกน = โมเมนต์ความเฉื่อย × ความเร่งเชิงมุม `τ = Iα` (คู่กับ F = ma) **α ต้องเป็น rad/s²** เท่านั้น\n\nโจทย์คลาสสิก: มวลแขวนกับเชือกที่พันรอบรอก/ดรัมที่มี I ต้องเขียนสมการสองชุด มวลที่ตก `mg − T = ma` และดรัม `Tr = Iα` แล้วเชื่อมด้วย `a = rα` (เชือกไม่ไถล) แรงตึง T จึงน้อยกว่า mg และมวลตกช้ากว่าตกอิสระ\n\n**รอกสองชั้น (Double pulley):** รอกสองวงรัศมี r₁ และ r₂ ติดกันหมุนด้วย α เดียวกัน มวลที่แขวนแต่ละวงจึงมีความเร่งต่างกัน `a₁ = r₁α` และ `a₂ = r₂α` ทอร์กลัพธ์ `T₁r₁ − T₂r₂ = Iα`',
        en: 'Newton’s second law for rotation: net torque about the axis = moment of inertia × angular acceleration, `τ = Iα` (the twin of F = ma). **α must be in rad/s².**\n\nThe classic problem: a mass hangs from a cord wound on a pulley or drum with inertia I. Write two equations, `mg − T = ma` for the falling mass and `Tr = Iα` for the drum, and link them with `a = rα` (the cord does not slip). So T is less than mg and the mass falls more slowly than in free fall.\n\n**Double pulley:** two wheels of radii r₁ and r₂ fixed together turn with the same α, so masses hanging from them have different accelerations, `a₁ = r₁α` and `a₂ = r₂α`, and the net torque is `T₁r₁ − T₂r₂ = Iα`.',
      },
    },
    { kind: 'formula', label: { th: 'กฎข้อที่สองของการหมุน', en: 'Second law for rotation' }, expr: 'τ_net = I α', vars: [{ sym: 'α', meaning: { th: 'rad/s² เท่านั้น', en: 'rad/s² only' } }] },

    { kind: 'heading', text: { th: '4. พลังงานจลน์ของการหมุน (Kinetic energy of rotation)', en: '4. Kinetic energy of rotation' } },
    {
      kind: 'text',
      body: {
        th: 'วัตถุที่หมุนอยู่มีพลังงานจลน์ แม้จุดศูนย์กลางมวลจะไม่ขยับ: `KE_r = ½Iω²` (คู่กับ ½mv²) มู่เล่ (Flywheel) ใช้หลักนี้เก็บพลังงานแล้วปล่อยออกมาให้เครื่องยนต์หมุนเรียบ ω ต้องเป็น rad/s',
        en: 'A spinning body has kinetic energy even when its center of mass stays still: `KE_r = ½Iω²` (the twin of ½mv²). A flywheel stores energy this way and feeds it back to keep an engine turning smoothly. ω must be in rad/s.',
      },
    },
    { kind: 'formula', label: { th: 'พลังงานจลน์ของการหมุน', en: 'Rotational kinetic energy' }, expr: 'KE_r = ½ I ω²' },

    { kind: 'heading', text: { th: '5. การหมุนร่วมกับการเลื่อนที่ (Combined rotation and translation)', en: '5. Combined rotation and translation' } },
    {
      kind: 'text',
      body: {
        th: 'ล้อหรือลูกบอลที่ **กลิ้ง** มีพลังงานจลน์สองส่วน: ส่วนเลื่อนที่ของจุดศูนย์กลางมวล ½mv² และส่วนหมุนรอบจุดศูนย์กลางมวล ½Iω² ถ้ากลิ้งโดยไม่ไถล `v = ωr`\n\n**การแข่งกลิ้งลงพื้นเอียง:** ทุกชิ้นเริ่มด้วย mgh เท่ากัน (ต่อหน่วยมวล) วัตถุที่มี I/(mr²) น้อย แบ่งพลังงานไปหมุนน้อย จึงเหลือไปเลื่อนที่มาก ถึงก่อน ลำดับคือ กล่องไถลไม่มีแรงเสียดทาน > ทรงกลมตัน > จาน/ทรงกระบอกตัน > ห่วง ผลนี้ **ไม่ขึ้นกับมวลและรัศมี** ขึ้นกับรูปทรงเท่านั้น\n\nแรงเสียดทานสถิตที่ทำให้กลิ้งไม่ทำงาน (จุดสัมผัสไม่ไถล) พลังงานกลจึงอนุรักษ์\n\n**กลิ้งขึ้นพื้นเอียง:** คิดกลับด้าน KE ทั้งสองส่วนกลายเป็น mgh: `½mv² + ½Iω² = mgh` → `h = (v²/2g)(1 + I/(mr²))` วัตถุกลิ้งขึ้นได้สูงกว่ากล่องที่ไถลด้วยความเร็วเท่ากัน เพราะพลังงานหมุนก็เปลี่ยนเป็น PE ด้วย',
        en: 'A **rolling** wheel or ball has two kinds of KE: the translation of its center of mass, ½mv², and the spin about the center of mass, ½Iω². Rolling without slipping means `v = ωr`.\n\n**The race down a slope:** every body starts with the same mgh per kilogram. A body with a small I/(mr²) puts less energy into spinning, keeps more for moving, and arrives first. The order is: frictionless sliding block > solid sphere > solid disk/cylinder > hoop. This **does not depend on mass or radius**, only on shape.\n\nThe static friction that makes it roll does no work (the contact point does not slide), so mechanical energy is conserved.\n\n**Rolling up a slope:** run it backwards. Both kinds of KE turn into mgh: `½mv² + ½Iω² = mgh` → `h = (v²/2g)(1 + I/(mr²))`. A rolling body climbs higher than a sliding block at the same speed, because its spin energy also turns into PE.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานจลน์ของวัตถุที่กลิ้ง', en: 'KE of a rolling body' },
      expr: 'KE = ½mv² + ½Iω²      v = ωr (rolling without slipping)',
    },
    {
      kind: 'formula',
      label: { th: 'ความเร็วที่ปลายพื้นเอียงสูง h (เริ่มจากหยุดนิ่ง)', en: 'Speed at the bottom of a slope of height h (from rest)' },
      expr: 'v = √(2gh / (1 + I/(mr²)))   →   sphere √(10gh/7) · disk √(4gh/3) · hoop √(gh)',
    },
    {
      kind: 'figure',
      id: 'pm2-rolling',
      params: { h: 2, angle: 20 },
      caption: {
        th: 'ค่าเริ่มต้นตรงกับตัวอย่างทรงกลมกลิ้งลงจากความสูง 2.0 m เปลี่ยนความสูงหรือมุม ลำดับการเข้าเส้นชัยไม่เปลี่ยนเลย เพราะขึ้นกับรูปทรงเท่านั้น',
        en: 'The defaults match the sphere rolling down 2.0 m in the examples. Change the height or angle: the finishing order never changes, because it depends only on shape.',
      },
    },

    { kind: 'heading', text: { th: '6. งานของการหมุน (Work)', en: '6. Work in rotation' } },
    {
      kind: 'text',
      body: {
        th: 'ทอร์กคงที่ τ ที่หมุนวัตถุไปมุม θ ทำงาน `W = τθ` (คู่กับ W = Fs) θ เป็นเรเดียน ทฤษฎีบทงาน–พลังงานยังใช้ได้: งานของทอร์กลัพธ์ = การเปลี่ยน KE ของการหมุน `τθ = ½Iω_f² − ½Iω_i²`',
        en: 'A constant torque τ turning a body through θ does work `W = τθ` (the twin of W = Fs), with θ in radians. The work–energy theorem still holds: work by the net torque = change in rotational KE, `τθ = ½Iω_f² − ½Iω_i²`.',
      },
    },
    { kind: 'formula', label: { th: 'งานของทอร์ก', en: 'Work done by a torque' }, expr: 'W = τ θ', vars: [{ sym: 'θ', meaning: { th: 'rad (จำนวนรอบ × 2π)', en: 'rad (turns × 2π)' } }] },

    { kind: 'heading', text: { th: '7. กำลังของการหมุน (Power)', en: '7. Power in rotation' } },
    {
      kind: 'text',
      body: {
        th: 'กำลัง = งานต่อเวลา = `τθ/t` จึงได้ `P = τω` (คู่กับ P = Fv) สเปกเครื่องยนต์ลูกสูบและมอเตอร์บอกทอร์กกับรอบ ใช้สูตรนี้หากำลังได้ทันที **อย่าลืมแปลง rpm เป็น rad/s**\n\n- **สายพานขับพูลเลย์:** ทอร์กสุทธิมาจากแรงตึงสองข้างที่ไม่เท่ากัน `τ = (T_{ตึง} − T_{หย่อน})r` จึง `P = (T_{ตึง} − T_{หย่อน})rω`\n- **มอเตอร์กำลัง P ปั่นล้อจากหยุดนิ่ง** (ไม่มีการสูญเสีย): งานทั้งหมดกลายเป็น KE ของการหมุน `Pt = ½Iω²`',
        en: 'Power is work per unit time, `τθ/t`, so `P = τω` (the twin of P = Fv). Piston-engine and motor specs give torque and rpm, and this formula turns them straight into power. **Remember to convert rpm to rad/s.**\n\n- **A belt driving a pulley:** the net torque comes from the unequal tensions on the two sides, `τ = (T_tight − T_slack)r`, so `P = (T_tight − T_slack)rω`.\n- **A motor of power P spinning a wheel up from rest** (no losses): all the work becomes rotational KE, `Pt = ½Iω²`.',
      },
    },
    { kind: 'formula', label: { th: 'กำลังของการหมุน', en: 'Rotational power' }, expr: 'P = τ ω', vars: [{ sym: 'ω', meaning: { th: 'rad/s = rpm × 2π/60', en: 'rad/s = rpm × 2π/60' } }] },

    { kind: 'heading', text: { th: '8. โมเมนตัมเชิงมุม (Angular momentum)', en: '8. Angular momentum' } },
    {
      kind: 'text',
      body: {
        th: '**โมเมนตัมเชิงมุม** `L = Iω` (คู่กับ p = mv) เป็นเวกเตอร์ตามแกนหมุน (กฎมือขวา)\n\n**กฎอนุรักษ์โมเมนตัมเชิงมุม:** ถ้าทอร์กภายนอกลัพธ์รอบแกนเป็นศูนย์ L คงที่ `I_iω_i = I_fω_f` ถ้า I ลดลง ω ต้องเพิ่ม นักสเก็ตหุบแขนหมุนเร็วขึ้น นักกระโดดน้ำม้วนตัวตีลังกาได้เร็ว ดาวที่ยุบตัวหมุนเร็วขึ้นมาก (ทรงกลม `I ∝ R²` จึง `ω ∝ 1/R²` รัศมีเหลือ 1/100 หมุนเร็วขึ้น 10,000 เท่า)\n\nกรณีที่พบบ่อยอีกสองแบบ:\n\n- **ดาวเทียม/ดาวเคราะห์วงโคจรรี:** แรงโน้มถ่วงชี้ผ่านจุดศูนย์กลาง ไม่มีทอร์ก `mv r` คงที่ (ที่จุดใกล้สุดและไกลสุดความเร็วตั้งฉากกับรัศมี) → `v_{ใกล้}/v_{ไกล} = r_{ไกล}/r_{ใกล้}`\n- **คนเดินบนม้าหมุนที่หมุนได้อิสระ:** เริ่มจากนิ่ง L รวม = 0 คนเดินไปทางหนึ่ง ม้าหมุนจะหมุนสวนทาง `I_{คน} ω_{คน} + I_{ม้าหมุน} ω_{ม้าหมุน} = 0` (คิดคนเป็นมวลจุด `I = mr²`)\n\nสังเกต: KE ของการหมุน **ไม่** อนุรักษ์ในกรณีนี้ `KE = L²/(2I)` เมื่อ I ลด KE เพิ่ม พลังงานส่วนเพิ่มมาจากงานของกล้ามเนื้อที่ดึงแขนเข้ามา\n\nไจโรสโคปที่หมุนเร็วรักษาทิศของแกนไว้ได้ด้วยหลักนี้ เครื่องวัดท่าทางการบินแบบไจโร (Attitude indicator) ใช้ประโยชน์จากมัน',
        en: '**Angular momentum** is `L = Iω` (the twin of p = mv), a vector along the axis (right-hand rule).\n\n**Conservation of angular momentum:** if the net external torque about the axis is zero, L stays constant, `I_iω_i = I_fω_f`. If I falls, ω must rise: a skater pulling in her arms spins faster, a diver tucks to somersault quickly, a collapsing star spins up enormously (for a sphere `I ∝ R²`, so `ω ∝ 1/R²`: shrink to 1/100 of the radius and it spins 10,000 times faster).\n\nTwo more common cases:\n\n- **A satellite or planet in an elliptical orbit:** gravity points through the centre, so there is no torque and `mvr` stays constant (at the nearest and farthest points the velocity is perpendicular to the radius) → `v_near/v_far = r_far/r_near`.\n- **A person walking on a free merry-go-round:** starting at rest, total L = 0. Walk one way and the platform turns the other: `I_person ω_person + I_platform ω_platform = 0` (treat the person as a point mass, `I = mr²`).\n\nNote that rotational KE is **not** conserved here. `KE = L²/(2I)`, so as I drops KE rises; the extra energy comes from the work the muscles do pulling the arms in.\n\nA fast-spinning gyroscope holds its axis direction for the same reason, which gyro flight instruments such as the attitude indicator rely on.',
      },
    },
    { kind: 'formula', label: { th: 'โมเมนตัมเชิงมุมและการอนุรักษ์', en: 'Angular momentum and its conservation' }, expr: 'L = I ω      I_i ω_i = I_f ω_f (zero external torque)', vars: [{ sym: 'L', meaning: { th: 'kg·m²/s', en: 'kg·m²/s' } }] },
    {
      kind: 'figure',
      id: 'pm2-spin',
      params: { r: 0.9, w0: 0.5, mass: 3 },
      caption: {
        th: 'ดึงมวลเข้าหาแกน: L คงที่ ω เพิ่ม และ KE เพิ่ม (สีแดง) เพราะมีงานจากการดึงเข้า',
        en: 'Pull the masses in: L stays the same, ω rises, and KE rises too (red) because pulling them in does work.',
      },
    },

    { kind: 'heading', text: { th: '9. การดลเชิงมุม (Angular impulse)', en: '9. Angular impulse' } },
    {
      kind: 'text',
      body: {
        th: 'คู่กับ FΔt = Δp: ทอร์กคงที่กระทำนาน Δt ทำให้โมเมนตัมเชิงมุมเปลี่ยน `τΔt = ΔL = I(ω_f − ω_i)` เรียก τΔt ว่า **การดลเชิงมุม** หน่วย N·m·s ใช้กับโจทย์ "ทอร์กเท่านี้ กระทำนานเท่านี้ ล้อหมุนเร็วขึ้นเท่าใด" ได้โดยไม่ต้องหา α ก่อน',
        en: 'The twin of FΔt = Δp: a constant torque acting for Δt changes the angular momentum, `τΔt = ΔL = I(ω_f − ω_i)`. τΔt is the **angular impulse**, in N·m·s. It answers "this torque for this long: how fast is the wheel spinning now?" without finding α first.',
      },
    },
    { kind: 'formula', label: { th: 'การดลเชิงมุม', en: 'Angular impulse' }, expr: 'τ Δt = ΔL = I (ω_f − ω_i)' },

    { kind: 'heading', text: { th: '10. ทฤษฎีแกนขนาน (Parallel-axis theorem)', en: '10. The parallel-axis theorem' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้ารู้ I รอบแกนที่ผ่านจุดศูนย์กลางมวล (I_cm) หา I รอบแกนอื่นที่ **ขนาน** กันและห่างออกไป h ได้ทันที: `I = I_cm + Mh²` I รอบแกนที่ผ่าน CM จึงน้อยที่สุดในบรรดาแกนที่ขนานกัน\n\nตัวอย่างตรวจสอบ: แท่งรอบกึ่งกลาง `¹⁄₁₂ML²` ย้ายแกนไปที่ปลาย h = L/2: `¹⁄₁₂ML² + M(L/2)² = ⅓ML²` ตรงกับตาราง\n\nระวัง: สูตรนี้ต้อง **เริ่มจากแกนที่ผ่าน CM** เสมอ จะย้ายจากแกนที่ปลายไปอีกแกนหนึ่งโดยตรงไม่ได้ (ต้องย้อนกลับมาที่ CM ก่อน) และถ้าเป็นมวลจุดไม่กี่ก้อน คิด Σmr² รอบแกนใหม่ตรง ๆ ง่ายกว่า',
        en: 'If you know I about an axis through the center of mass (I_cm), the I about any **parallel** axis a distance h away is `I = I_cm + Mh²`. So the axis through the CM gives the smallest I of all parallel axes.\n\nCheck: a rod about its middle has `¹⁄₁₂ML²`. Move the axis to the end, h = L/2: `¹⁄₁₂ML² + M(L/2)² = ⅓ML²`, which matches the table.\n\nCareful: the formula must **start from the axis through the CM**. You cannot jump straight from an end axis to another axis (go back to the CM first). For a few point masses, computing Σmr² about the new axis directly is easier.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทฤษฎีแกนขนาน', en: 'Parallel-axis theorem' },
      expr: 'I = I_cm + M h²',
      vars: [{ sym: 'h', meaning: { th: 'ระยะระหว่างแกนใหม่กับแกนที่ผ่าน CM (m) ต้องขนานกัน', en: 'distance between the new axis and the parallel axis through the CM (m)' } }],
    },

    { kind: 'heading', text: { th: '11. ปริมาณคู่เหมือนระหว่างแนวตรงกับการหมุน (Analogous linear and angular quantities)', en: '11. Matching linear and angular quantities' } },
    {
      kind: 'text',
      body: {
        th: 'ทุกสูตรของการเคลื่อนที่แนวตรงมีคู่ของการหมุน แปลงด้วย s → θ, v → ω, a → α, m → I, F → τ, p → L จำตารางนี้ได้ จำบทนี้ได้เกือบทั้งหมด',
        en: 'Every straight-line formula has a rotational twin: s → θ, v → ω, a → α, m → I, F → τ, p → L. Learn this table and you have most of the chapter.',
      },
    },
    {
      kind: 'table',
      head: [{ th: 'แนวตรง', en: 'Linear' }, { th: 'การหมุน', en: 'Rotation' }],
      rows: [
        ['`s` (m)', '`θ` (rad)'],
        ['`v` (m/s)', '`ω` (rad/s)'],
        ['`a` (m/s²)', '`α` (rad/s²)'],
        [{ th: 'มวล `m` (kg)', en: 'mass `m` (kg)' }, { th: 'โมเมนต์ความเฉื่อย `I` (kg·m²)', en: 'moment of inertia `I` (kg·m²)' }],
        [{ th: 'แรง `F` (N)', en: 'force `F` (N)' }, { th: 'ทอร์ก `τ` (N·m)', en: 'torque `τ` (N·m)' }],
        ['`F = ma`', '`τ = Iα`'],
        ['`KE = ½mv²`', '`KE = ½Iω²`'],
        ['`W = Fs`', '`W = τθ`'],
        ['`P = Fv`', '`P = τω`'],
        ['`p = mv`', '`L = Iω`'],
        ['`FΔt = Δp`', '`τΔt = ΔL`'],
      ],
      caption: { th: 'คู่เหมือนระหว่างแนวตรงกับการหมุน', en: 'Linear and rotational twins' },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'ใบพัดมวล 40 kg มีรัศมีไจเรชัน 0.60 m ต้องใช้ทอร์กลัพธ์เท่าใดจึงจะเร่งรอบได้ 2.0 rev/s²',
        en: 'A 40 kg propeller has a radius of gyration of 0.60 m. What net torque gives it an angular acceleration of 2.0 rev/s²?',
      },
      choices: ['181 N·m', '28.8 N·m', '48 N·m', '362 N·m', NONE],
      answer: 0,
      steps: [
        { th: '`I = Mk² = 40 × 0.60² = 14.4 kg·m²`', en: '`I = Mk² = 40 × 0.60² = 14.4 kg·m²`.' },
        { th: 'แปลง α: `2.0 rev/s² × 2π = 12.57 rad/s²`', en: 'Convert α: `2.0 rev/s² × 2π = 12.57 rad/s²`.' },
        { th: '`τ = Iα = 14.4 × 12.57 ≈ 181 N·m` ตอบ A (28.8 คือลืมแปลงเป็นเรเดียน 362 คือคูณ 2 เกินมา)', en: '`τ = Iα = 14.4 × 12.57 ≈ 181 N·m`. Answer A. (28.8 forgets to convert to radians; 362 doubles it by mistake.)' },
      ],
      calc: { got: () => 40 * 0.6 ** 2 * 2 * 2 * Math.PI, want: 181, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'มวล 2.0 kg แขวนกับเชือกที่พันรอบดรัมรัศมี 0.20 m ซึ่งมีโมเมนต์ความเฉื่อย 0.12 kg·m² ปล่อยจากหยุดนิ่ง เมื่อมวลตกลงมา 1.5 m มีความเร็วเท่าใด (ไม่คิดแรงเสียดทาน, g = 9.8 m/s²)',
        en: 'A 2.0 kg mass hangs from a cord wound on a drum of radius 0.20 m with moment of inertia 0.12 kg·m². Released from rest, how fast is the mass moving after falling 1.5 m? (No friction; g = 9.8 m/s²)',
      },
      choices: ['5.42 m/s', '3.43 m/s', '2.43 m/s', '4.85 m/s', NONE],
      answer: 1,
      steps: [
        { th: 'พลังงานศักย์ที่หายไปกลายเป็น KE ของมวลและของดรัม: `mgh = ½mv² + ½Iω²` และ `ω = v/r`', en: 'The lost PE becomes KE of the mass and of the drum: `mgh = ½mv² + ½Iω²`, with `ω = v/r`.' },
        { th: '`2.0 × 9.8 × 1.5 = ½(2.0 + 0.12/0.20²)v²` → `29.4 = ½(2.0 + 3.0)v² = 2.5v²`', en: '`2.0 × 9.8 × 1.5 = ½(2.0 + 0.12/0.20²)v²` → `29.4 = ½(2.0 + 3.0)v² = 2.5v²`.' },
        { th: '`v = √(29.4/2.5) = √11.76 ≈ 3.43 m/s` ตอบ B (5.42 คือตกอิสระ ลืมพลังงานของดรัม)', en: '`v = √(29.4/2.5) = √11.76 ≈ 3.43 m/s`. Answer B. (5.42 is free fall, forgetting the drum’s energy.)' },
      ],
      calc: { got: () => Math.sqrt((2 * g * 1.5) / (0.5 * (2 + 0.12 / 0.2 ** 2))), want: 3.43, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ทรงกลมตันกลิ้งโดยไม่ไถลจากหยุดนิ่งลงพื้นเอียงสูง 2.0 m มีความเร็วที่ปลายพื้นเอียงเท่าใด (g = 9.8 m/s²)',
        en: 'A solid sphere rolls without slipping from rest down a slope 2.0 m high. How fast is it moving at the bottom? (g = 9.8 m/s²)',
      },
      choices: ['6.26 m/s', '5.11 m/s', '4.43 m/s', '5.29 m/s', NONE],
      answer: 3,
      steps: [
        { th: 'ทรงกลมตัน `I = ⅖mr²` และ `ω = v/r` ดังนั้น `½Iω² = ½ × ⅖mv² = ⅕mv²`', en: 'Solid sphere: `I = ⅖mr²` and `ω = v/r`, so `½Iω² = ½ × ⅖mv² = ⅕mv²`.' },
        { th: '`mgh = ½mv² + ⅕mv² = ⁷⁄₁₀mv²` → `v = √(10gh/7) = √(10 × 9.8 × 2.0/7) = √28 ≈ 5.29 m/s` ตอบ D', en: '`mgh = ½mv² + ⅕mv² = ⁷⁄₁₀mv²` → `v = √(10gh/7) = √(10 × 9.8 × 2.0/7) = √28 ≈ 5.29 m/s`. Answer D.' },
        { th: '6.26 m/s คือกล่องไถลไม่มีแรงเสียดทาน √(2gh) 5.11 m/s คือจาน 4.43 m/s คือห่วง', en: '6.26 m/s is a frictionless sliding block, √(2gh); 5.11 m/s is a disk; 4.43 m/s is a hoop.' },
      ],
      calc: { got: () => Math.sqrt((10 * g * 2) / 7), want: 5.29, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'คนนั่งบนเก้าอี้หมุนกางแขนถือดัมเบล โมเมนต์ความเฉื่อยรวม 4.0 kg·m² หมุน 1.0 rev/s เมื่อหุบแขน I ลดเหลือ 1.6 kg·m² จะหมุนเร็วเท่าใด (ไม่คิดแรงเสียดทาน)',
        en: 'A person on a swivel stool holds dumbbells at arm’s length: total I = 4.0 kg·m², spinning at 1.0 rev/s. Pulling the arms in drops I to 1.6 kg·m². How fast do they spin now? (No friction.)',
      },
      choices: ['0.40 rev/s', '1.6 rev/s', '2.5 rev/s', '6.25 rev/s', NONE],
      answer: 2,
      steps: [
        { th: 'ไม่มีทอร์กภายนอกรอบแกน L คงที่: `I_iω_i = I_fω_f`', en: 'No external torque about the axis, so L is constant: `I_iω_i = I_fω_f`.' },
        { th: '`ω_f = 4.0 × 1.0/1.6 = 2.5 rev/s` ตอบ C (ใช้ rev/s ได้ เพราะสองข้างหน่วยเดียวกัน)', en: '`ω_f = 4.0 × 1.0/1.6 = 2.5 rev/s`. Answer C. (rev/s is fine here because both sides use the same unit.)' },
        { th: 'KE เพิ่มเป็น 2.5 เท่า (`KE = L²/(2I)`) จากงานของกล้ามเนื้อ 0.40 rev/s คือคูณกลับด้าน', en: 'KE rises 2.5 times (`KE = L²/(2I)`), supplied by the muscles. 0.40 rev/s inverts the ratio.' },
      ],
      calc: { got: () => (4.0 * 1.0) / 1.6, want: 2.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'มอเตอร์สตาร์ตเครื่องยนต์ให้ทอร์ก 150 N·m ที่ 300 rpm ให้กำลังเท่าใด',
        en: 'An engine starter motor delivers 150 N·m at 300 rpm. What power does it deliver?',
      },
      choices: ['45 kW', '750 W', '0.50 kW', '4.71 kW', NONE],
      answer: 3,
      steps: [
        { th: '`ω = 300 × 2π/60 = 10π ≈ 31.4 rad/s`', en: '`ω = 300 × 2π/60 = 10π ≈ 31.4 rad/s`.' },
        { th: '`P = τω = 150 × 31.4 ≈ 4,712 W ≈ 4.71 kW` ตอบ D (45 kW คือคูณ rpm ตรง ๆ, 750 W คือคูณ rev/s)', en: '`P = τω = 150 × 31.4 ≈ 4,712 W ≈ 4.71 kW`. Answer D. (45 kW multiplies by rpm directly; 750 W by rev/s.)' },
      ],
      calc: { got: () => (150 * ((300 * 2 * Math.PI) / 60)) / 1000, want: 4.71, tol: 0.005 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'จานตันมวล 2.0 kg รัศมี 0.50 m หมุนรอบแกนผ่านจุดศูนย์กลาง มีโมเมนต์ความเฉื่อยเท่าใด', en: 'A 2.0 kg solid disk of radius 0.50 m spins about its central axis. What is its moment of inertia?' },
      choices: ['0.50 kg·m²', '0.25 kg·m²', '0.10 kg·m²', '1.0 kg·m²'],
      answer: 1,
      why: { th: '`I = ½MR² = ½ × 2.0 × 0.50² = 0.25 kg·m²` (0.50 คือใช้สูตรห่วง MR²)', en: '`I = ½MR² = ½ × 2.0 × 0.50² = 0.25 kg·m²`. (0.50 uses the hoop formula MR².)' },
      calc: { got: () => 0.5 * 2 * 0.5 ** 2, want: 0.25, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'แท่งบางมวล 3.0 kg ยาว 1.2 m หมุนรอบแกนที่ปลายข้างหนึ่ง (ตั้งฉากกับแท่ง) มี I เท่าใด', en: 'A thin 3.0 kg rod, 1.2 m long, turns about a perpendicular axis through one end. What is its I?' },
      choices: ['0.36 kg·m²', '4.32 kg·m²', '1.44 kg·m²', '0.72 kg·m²'],
      answer: 2,
      why: { th: '`I = ⅓ML² = ⅓ × 3.0 × 1.2² = 1.44 kg·m²` (0.36 คือรอบกึ่งกลาง ¹⁄₁₂ML²)', en: '`I = ⅓ML² = ⅓ × 3.0 × 1.2² = 1.44 kg·m²`. (0.36 is about the middle, ¹⁄₁₂ML².)' },
      calc: { got: () => (3 * 1.2 ** 2) / 3, want: 1.44, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ปล่อยทรงกลมตัน จานตัน และห่วง (มวลและรัศมีต่างกันได้) ให้กลิ้งลงพื้นเอียงเดียวกันพร้อมกัน อะไรถึงก่อน', en: 'A solid sphere, a solid disk and a hoop (any masses and radii) are released together to roll down the same slope. Which arrives first?' },
      choices: [{ th: 'ทรงกลมตัน', en: 'The solid sphere' }, { th: 'จานตัน', en: 'The solid disk' }, { th: 'ห่วง', en: 'The hoop' }, { th: 'ขึ้นกับว่าชิ้นไหนหนักสุด', en: 'Whichever is heaviest' }],
      answer: 0,
      why: { th: 'ทรงกลมมี I/(mr²) = ⅖ น้อยที่สุด แบ่งพลังงานไปหมุนน้อยสุด จึงเร็วสุด ผลไม่ขึ้นกับมวลหรือรัศมี', en: 'The sphere has the smallest I/(mr²) = ⅖, so the least energy goes into spinning and it is fastest. Mass and radius do not matter.' },
    },
    {
      kind: 'check',
      q: { th: 'ทอร์กคงที่ 20 N·m หมุนล้อไป 5.0 รอบ ทำงานเท่าใด', en: 'A constant 20 N·m torque turns a wheel through 5.0 revolutions. How much work does it do?' },
      choices: ['100 J', '628 J', '31.4 J', '4.0 J'],
      answer: 1,
      why: { th: '`θ = 5.0 × 2π = 31.4 rad` แล้ว `W = τθ = 20 × 31.4 ≈ 628 J` (100 J คือลืมแปลงรอบเป็นเรเดียน)', en: '`θ = 5.0 × 2π = 31.4 rad`, so `W = τθ = 20 × 31.4 ≈ 628 J`. (100 J forgets to turn revolutions into radians.)' },
      calc: { got: () => 20 * 5 * 2 * Math.PI, want: 628, tol: 0.5 },
    },
    {
      kind: 'check',
      q: { th: 'ล้อที่มี I = 4.0 kg·m² เริ่มจากหยุดนิ่ง ได้รับทอร์กลัพธ์ 12 N·m นาน 3.0 s ล้อหมุนด้วยอัตราเร็วเชิงมุมเท่าใด', en: 'A wheel with I = 4.0 kg·m² starts at rest and gets a 12 N·m net torque for 3.0 s. What is its angular speed then?' },
      choices: ['9.0 rad/s', '1.0 rad/s', '144 rad/s', '16 rad/s'],
      answer: 0,
      why: { th: 'การดลเชิงมุม `τΔt = IΔω` → `Δω = 12 × 3.0/4.0 = 9.0 rad/s`', en: 'Angular impulse `τΔt = IΔω` → `Δω = 12 × 3.0/4.0 = 9.0 rad/s`.' },
      calc: { got: () => (12 * 3) / 4, want: 9, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'มู่เล่มี I = 2.0 kg·m² หมุน 600 rpm เก็บพลังงานจลน์ไว้เท่าใด', en: 'A flywheel with I = 2.0 kg·m² spins at 600 rpm. How much kinetic energy does it store?' },
      choices: ['360 kJ', '100 J', '3.95 kJ', '7.90 kJ'],
      answer: 2,
      why: { th: '`ω = 600 × 2π/60 = 62.8 rad/s` แล้ว `KE = ½Iω² = ½ × 2.0 × 62.8² ≈ 3,948 J ≈ 3.95 kJ` (360 kJ คือใช้ rpm ตรง ๆ, 7.90 kJ คือลืม ½)', en: '`ω = 600 × 2π/60 = 62.8 rad/s`, so `KE = ½Iω² = ½ × 2.0 × 62.8² ≈ 3,948 J ≈ 3.95 kJ`. (360 kJ uses rpm directly; 7.90 kJ forgets the ½.)' },
      calc: { got: () => (0.5 * 2 * ((600 * 2 * Math.PI) / 60) ** 2) / 1000, want: 3.95, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'สายพานขับพูลเลย์รัศมี 0.15 m ซึ่งหมุน 1,000 rpm แรงตึงด้านตึง 900 N ด้านหย่อน 300 N สายพานส่งกำลังเท่าใด',
        en: 'A belt drives a 0.15 m radius pulley turning at 1,000 rpm. The tension is 900 N on the tight side and 300 N on the slack side. What power does the belt deliver?',
      },
      choices: ['14.1 kW', '18.8 kW', '1.50 kW', '9.42 kW'],
      answer: 3,
      why: {
        th: 'ทอร์กสุทธิ `τ = (900 − 300) × 0.15 = 90 N·m` และ `ω = 1,000 × 2π/60 = 104.7 rad/s` ดังนั้น `P = τω = 90 × 104.7 ≈ 9,425 W ≈ 9.42 kW` (14.1 kW ใช้แค่ด้านตึง 18.8 kW บวกแรงตึงสองข้าง 1.50 kW ลืม 2π)',
        en: 'Net torque `τ = (900 − 300) × 0.15 = 90 N·m` and `ω = 1,000 × 2π/60 = 104.7 rad/s`, so `P = τω = 90 × 104.7 ≈ 9,425 W ≈ 9.42 kW`. (14.1 kW uses only the tight side; 18.8 kW adds the tensions; 1.50 kW forgets the 2π.)',
      },
      calc: { got: () => ((900 - 300) * 0.15 * ((1000 * 2 * Math.PI) / 60)) / 1000, want: 9.42, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'มอเตอร์ 0.50 แรงม้า ปั่นมู่เล่ที่มี I = 3.0 kg·m² จากหยุดนิ่งนาน 12 s (ไม่มีการสูญเสีย 1 hp = 746 W) มู่เล่หมุนด้วยอัตราเร็วเชิงมุมเท่าใด',
        en: 'A 0.50 hp motor spins up a flywheel with I = 3.0 kg·m² from rest for 12 s (no losses; 1 hp = 746 W). What angular speed does the flywheel reach?',
      },
      choices: ['38.6 rad/s', '2,984 rad/s', '2.0 rad/s', '54.6 rad/s'],
      answer: 3,
      why: {
        th: 'งานของมอเตอร์ `Pt = 0.50 × 746 × 12 = 4,476 J` กลายเป็น `½Iω²`: `ω = √(2 × 4,476/3.0) = √2,984 ≈ 54.6 rad/s` (38.6 ลืม ½ และ 2,984 ลืมถอดราก)',
        en: 'The motor’s work `Pt = 0.50 × 746 × 12 = 4,476 J` becomes `½Iω²`: `ω = √(2 × 4,476/3.0) = √2,984 ≈ 54.6 rad/s`. (38.6 forgets the ½; 2,984 forgets the root.)',
      },
      calc: { got: () => Math.sqrt((2 * 0.5 * 746 * 12) / 3), want: 54.6, tol: 0.05 },
    },
    {
      kind: 'check',
      q: {
        th: 'ทรงกระบอกตันกลิ้งโดยไม่ไถลบนพื้นราบด้วยอัตราเร็ว 6.0 m/s แล้วกลิ้งขึ้นพื้นเอียง จะขึ้นไปได้สูง (แนวดิ่ง) เท่าใดก่อนหยุด (g = 9.8 m/s²)',
        en: 'A solid cylinder rolls without slipping on level ground at 6.0 m/s, then rolls up a slope. How high (vertically) does it climb before stopping? (g = 9.8 m/s²)',
      },
      choices: ['1.84 m', '2.76 m', '2.57 m', '3.67 m'],
      answer: 1,
      why: {
        th: 'ทรงกระบอกตัน `I/(mr²) = ½` KE รวม `½mv² + ½(½mr²)(v/r)² = ¾mv²` = mgh → `h = 3v²/(4g) = 3 × 36/39.2 ≈ 2.76 m` (1.84 m ลืมพลังงานหมุน 2.57 m คือทรงกลมตัน 3.67 m คือห่วง)',
        en: 'For a solid cylinder `I/(mr²) = ½`. Total KE `½mv² + ½(½mr²)(v/r)² = ¾mv²` = mgh → `h = 3v²/(4g) = 3 × 36/39.2 ≈ 2.76 m`. (1.84 m forgets the spin energy; 2.57 m is a solid sphere; 3.67 m is a hoop.)',
      },
      calc: { got: () => (6 ** 2 / (2 * g)) * 1.5, want: 2.76, tol: 0.005 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- ใช้ rev/s หรือ rpm ใน τ = Iα, ½Iω², τθ หรือ τω ต้องแปลงเป็นเรเดียนเสมอ (ยกเว้นสมการ Iω = Iω ที่หน่วยตัดกันได้)\n- ใช้สูตร I ผิดรูปทรงหรือผิดแกน: ดูตารางและเช็กว่าแกนผ่านกึ่งกลางหรือปลาย\n- ลืมพลังงานหมุนในโจทย์กลิ้งหรือโจทย์ดรัม: KE รวม = ½mv² + ½Iω²\n- ทฤษฎีแกนขนาน: I_cm ต้องเป็นของแกนที่ผ่าน CM และ **ขนาน** กับแกนใหม่เท่านั้น\n- โมเมนตัมเชิงมุมอนุรักษ์ แต่ KE ของการหมุนไม่จำเป็นต้องอนุรักษ์\n- แขนของโมเมนต์คือระยะ **ตั้งฉาก** ถึงแนวแรง ไม่ใช่ระยะถึงจุดที่แรงกระทำเสมอไป',
        en: 'Where people slip in this chapter:\n\n- Using rev/s or rpm in τ = Iα, ½Iω², τθ or τω. Always convert to radians (except in Iω = Iω, where the units cancel).\n- The wrong I formula for the shape or axis: use the table and check whether the axis goes through the middle or an end.\n- Forgetting rotational energy in rolling or drum problems: total KE = ½mv² + ½Iω².\n- Parallel axis: I_cm must be about the axis through the CM that is **parallel** to the new one.\n- Angular momentum is conserved, but rotational KE need not be.\n- The lever arm is the **perpendicular** distance to the line of the force, not always the distance to where it acts.',
      },
    },
    { kind: 'see', to: 'tang/physics/circular-motion', label: { th: 'ทบทวน: ปริมาณเชิงมุม ω, α และการแปลง rpm', en: 'Review: angular quantities ω, α and rpm conversion' } },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: งาน พลังงาน และกำลังแนวตรง', en: 'Review: linear work, energy and power' } },
    { kind: 'see', to: 'tang/physics/springs', label: { th: 'ต่อด้วย: การเคลื่อนที่แบบฮาร์มอนิกอย่างง่ายและสปริง', en: 'Next up: simple harmonic motion and springs' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'โมเมนต์ความเฉื่อยของวัตถุขึ้นกับอะไร', en: 'What does a body’s moment of inertia depend on?' },
      choices: [
        { th: 'มวลอย่างเดียว', en: 'Its mass only' },
        { th: 'ความเร็วเชิงมุมที่หมุนอยู่', en: 'How fast it is spinning' },
        { th: 'มวลและการกระจายของมวลรอบแกนที่เลือก', en: 'Its mass and how that mass is spread about the chosen axis' },
        { th: 'ทอร์กที่กระทำ', en: 'The torque applied' },
        NONE,
      ],
      answer: 2,
      explain: { th: '`I = Σmr²` ขึ้นกับมวลและระยะของมวลจากแกน แกนเปลี่ยน I ก็เปลี่ยน แต่ไม่ขึ้นกับ ω หรือ τ', en: '`I = Σmr²` depends on the mass and its distances from the axis; change the axis and I changes. It does not depend on ω or τ.' },
      lesson: 'tang/physics/rotation',
    },
    {
      id: 'q2',
      q: { th: 'มวลจุด 2.0 kg สองก้อนติดที่ปลายแท่งเบา ห่างแกนหมุนตรงกลางข้างละ 0.50 m โมเมนต์ความเฉื่อยเท่าใด', en: 'Two 2.0 kg point masses sit on a light rod, each 0.50 m from a central axis. What is the moment of inertia?' },
      choices: ['0.50 kg·m²', '2.0 kg·m²', '4.0 kg·m²', '1.0 kg·m²', NONE],
      answer: 3,
      explain: { th: '`I = Σmr² = 2.0 × 0.50² + 2.0 × 0.50² = 0.50 + 0.50 = 1.0 kg·m²`', en: '`I = Σmr² = 2.0 × 0.50² + 2.0 × 0.50² = 0.50 + 0.50 = 1.0 kg·m²`.' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => 2 * 0.5 ** 2 + 2 * 0.5 ** 2, want: 1, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'ทอร์กลัพธ์ 5.0 N·m กระทำต่อล้อที่มี I = 0.50 kg·m² ความเร่งเชิงมุมเท่าใด', en: 'A net torque of 5.0 N·m acts on a wheel with I = 0.50 kg·m². What is its angular acceleration?' },
      choices: ['10 rad/s²', '2.5 rad/s²', '0.10 rad/s²', '1.6 rad/s²', NONE],
      answer: 0,
      explain: { th: '`α = τ/I = 5.0/0.50 = 10 rad/s²` (1.6 คือแปลงเป็น rev/s² แล้ว 10/(2π))', en: '`α = τ/I = 5.0/0.50 = 10 rad/s²`. (1.6 is that in rev/s², 10/(2π).)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => 5 / 0.5, want: 10, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'ล้อมวล 5.0 kg มีโมเมนต์ความเฉื่อย 0.45 kg·m² รัศมีไจเรชันเท่าใด', en: 'A 5.0 kg wheel has a moment of inertia of 0.45 kg·m². What is its radius of gyration?' },
      choices: ['0.090 m', '0.30 m', '0.67 m', '2.25 m', NONE],
      answer: 1,
      explain: { th: '`I = Mk²` → `k = √(I/M) = √(0.45/5.0) = √0.090 = 0.30 m` (0.090 คือลืมถอดราก)', en: '`I = Mk²` → `k = √(I/M) = √(0.45/5.0) = √0.090 = 0.30 m`. (0.090 forgets the square root.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => Math.sqrt(0.45 / 5), want: 0.3, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'ทรงกระบอกตันมวล 10 kg กลิ้งโดยไม่ไถลด้วยความเร็ว 4.0 m/s มีพลังงานจลน์รวมเท่าใด', en: 'A 10 kg solid cylinder rolls without slipping at 4.0 m/s. What is its total kinetic energy?' },
      choices: ['80 J', '40 J', '160 J', '120 J', NONE],
      answer: 3,
      explain: { th: 'เลื่อนที่ `½mv² = ½ × 10 × 4.0² = 80 J` หมุน `½Iω² = ½(½mr²)(v/r)² = ¼mv² = 40 J` รวม 120 J (80 J คือลืมส่วนหมุน 160 J คือใช้ I ของห่วง)', en: 'Translation `½mv² = ½ × 10 × 4.0² = 80 J`; rotation `½Iω² = ½(½mr²)(v/r)² = ¼mv² = 40 J`; total 120 J. (80 J forgets the spin; 160 J uses a hoop’s I.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => 0.5 * 10 * 4 ** 2 + 0.25 * 10 * 4 ** 2, want: 120, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'เครื่องยนต์ลูกสูบให้ทอร์ก 500 N·m ที่ 2,400 rpm ให้กำลังเท่าใด', en: 'A piston engine produces 500 N·m at 2,400 rpm. What power does it deliver?' },
      choices: ['1.2 MW', '126 kW', '20 kW', '63 kW', NONE],
      answer: 1,
      explain: { th: '`ω = 2,400 × 2π/60 = 251 rad/s` แล้ว `P = τω = 500 × 251 ≈ 125,700 W ≈ 126 kW` (1.2 MW คือคูณ rpm ตรง ๆ, 20 kW คือคูณ rev/s)', en: '`ω = 2,400 × 2π/60 = 251 rad/s`, then `P = τω = 500 × 251 ≈ 125,700 W ≈ 126 kW`. (1.2 MW multiplies by rpm; 20 kW by rev/s.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => (500 * ((2400 * 2 * Math.PI) / 60)) / 1000, want: 126, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'แท่นหมุนมี I = 2.5 kg·m² หมุน 0.50 rev/s ปล่อยก้อนดินน้ำมัน 2.0 kg ลงไปติดที่ระยะ 1.0 m จากแกน แท่นจะหมุนเท่าใด', en: 'A turntable with I = 2.5 kg·m² spins at 0.50 rev/s. A 2.0 kg lump of clay drops onto it and sticks 1.0 m from the axis. How fast does it spin now?' },
      choices: ['0.28 rev/s', '0.50 rev/s', '0.90 rev/s', '0.63 rev/s', NONE],
      answer: 0,
      explain: { th: 'L คงที่: `I_f = 2.5 + 2.0 × 1.0² = 4.5 kg·m²` แล้ว `ω_f = 2.5 × 0.50/4.5 ≈ 0.28 rev/s` (0.90 คือกลับเศษส่วน)', en: 'L is conserved: `I_f = 2.5 + 2.0 × 1.0² = 4.5 kg·m²`, so `ω_f = 2.5 × 0.50/4.5 ≈ 0.28 rev/s`. (0.90 inverts the ratio.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => (2.5 * 0.5) / (2.5 + 2 * 1 ** 2), want: 0.28, tol: 0.005 },
    },
    {
      id: 'q8',
      q: { th: 'จานตันมวล 0.50 kg รัศมี 0.20 m หมุนรอบแกนที่ขอบจาน (ขนานกับแกนกลาง) มี I เท่าใด', en: 'A 0.50 kg solid disk of radius 0.20 m turns about an axis at its rim, parallel to its central axis. What is its I?' },
      choices: ['0.010 kg·m²', '0.020 kg·m²', '0.030 kg·m²', '0.040 kg·m²', NONE],
      answer: 2,
      explain: { th: 'ทฤษฎีแกนขนาน: `I = ½MR² + MR² = 0.010 + 0.020 = 0.030 kg·m²` (0.010 คือ I_cm อย่างเดียว)', en: 'Parallel-axis theorem: `I = ½MR² + MR² = 0.010 + 0.020 = 0.030 kg·m²`. (0.010 is I_cm alone.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => 0.5 * 0.5 * 0.2 ** 2 + 0.5 * 0.2 ** 2, want: 0.03, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'แท่งบางยาว 1.5 m มีจุดหมุนที่ปลายข้างหนึ่ง ปล่อยจากแนวราบให้ตกลงมา เมื่อถึงแนวดิ่งมีอัตราเร็วเชิงมุมเท่าใด (g = 9.8 m/s²)', en: 'A thin rod 1.5 m long, pivoted at one end, is released from horizontal. What is its angular speed when it swings through vertical? (g = 9.8 m/s²)' },
      choices: ['2.56 rad/s', '3.61 rad/s', '4.43 rad/s', '6.26 rad/s', NONE],
      answer: 2,
      explain: { th: 'CM ตกลง L/2: `mg(L/2) = ½(⅓mL²)ω²` → `ω = √(3g/L) = √(3 × 9.8/1.5) = √19.6 ≈ 4.43 rad/s` (2.56 คือ √(g/L) ไม่คิดการกระจายมวล)', en: 'The CM falls L/2: `mg(L/2) = ½(⅓mL²)ω²` → `ω = √(3g/L) = √(3 × 9.8/1.5) = √19.6 ≈ 4.43 rad/s`. (2.56 is √(g/L), ignoring how the mass is spread.)' },
      lesson: 'tang/physics/rotation',
      calc: { got: () => Math.sqrt((3 * g) / 1.5), want: 4.43, tol: 0.005 },
    },
    {
      id: 'q10',
      q: { th: 'ในการหมุน ปริมาณใดทำหน้าที่เหมือน "มวล" ในการเคลื่อนที่แนวตรง', en: 'In rotation, which quantity plays the role that mass plays in straight-line motion?' },
      choices: [
        { th: 'ทอร์ก', en: 'Torque' },
        { th: 'โมเมนต์ความเฉื่อย', en: 'Moment of inertia' },
        { th: 'โมเมนตัมเชิงมุม', en: 'Angular momentum' },
        { th: 'ความเร่งเชิงมุม', en: 'Angular acceleration' },
        NONE,
      ],
      answer: 1,
      explain: { th: '`τ = Iα` คู่กับ `F = ma` I จึงคู่กับ m (τ คู่กับ F, L คู่กับ p, α คู่กับ a)', en: '`τ = Iα` mirrors `F = ma`, so I pairs with m. (τ pairs with F, L with p, α with a.)' },
      lesson: 'tang/physics/rotation',
    },
    {
      id: 'q11',
      q: { th: 'จานตันรัศมี 0.20 m หมุนรอบแกนผ่านจุดศูนย์กลาง รัศมีไจเรชันเท่าใด', en: 'A solid disk of radius 0.20 m spins about its central axis. What is its radius of gyration?' },
      choices: ['0.141 m', '0.10 m', '0.20 m', '0.283 m', NONE],
      answer: 0,
      explain: {
        th: '`Mk² = I = ½MR²` → `k = R/√2 = 0.20/1.414 ≈ 0.141 m` (0.10 m คือ R/2, 0.20 m คือของห่วง, 0.283 m คือคูณ √2 แทนการหาร)',
        en: '`Mk² = I = ½MR²` → `k = R/√2 = 0.20/1.414 ≈ 0.141 m`. (0.10 m is R/2; 0.20 m is a hoop’s; 0.283 m multiplies by √2 instead of dividing.)',
      },
      lesson: 'tang/physics/rotation',
      calc: { got: () => 0.2 / Math.SQRT2, want: 0.141, tol: 0.0005 },
    },
    {
      id: 'q12',
      q: {
        th: 'ดาวเทียมโคจรเป็นวงรีรอบโลก ที่จุดใกล้โลกที่สุดอยู่ห่างจุดศูนย์กลางโลก 7,000 km และมีอัตราเร็ว 8.0 km/s ที่จุดไกลที่สุดซึ่งห่าง 14,000 km มีอัตราเร็วเท่าใด',
        en: 'A satellite follows an elliptical orbit around Earth. At its nearest point it is 7,000 km from Earth’s centre, moving at 8.0 km/s. How fast is it moving at its farthest point, 14,000 km from the centre?',
      },
      choices: ['16 km/s', '8.0 km/s', '2.0 km/s', '4.0 km/s', NONE],
      answer: 3,
      explain: {
        th: 'แรงโน้มถ่วงชี้ผ่านจุดศูนย์กลางโลก ไม่มีทอร์ก โมเมนตัมเชิงมุม `mvr` คงที่: `8.0 × 7,000 = v × 14,000` → `v = 4.0 km/s` (16 คือกลับอัตราส่วน 2.0 คือใช้กำลังสองของระยะ)',
        en: 'Gravity points through Earth’s centre, so there is no torque and the angular momentum `mvr` is constant: `8.0 × 7,000 = v × 14,000` → `v = 4.0 km/s`. (16 inverts the ratio; 2.0 uses the square of the distances.)',
      },
      lesson: 'tang/physics/rotation',
      calc: { got: () => (8.0 * 7000) / 14000, want: 4.0, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 11 · Simple harmonic motion and springs ─────────────────────────────

const springs: Lesson = {
  id: 'springs',
  title: { th: 'การเคลื่อนที่แบบฮาร์มอนิกอย่างง่ายและสปริง', en: 'Simple harmonic motion and springs' },
  summary: {
    th: 'คาบและความถี่ กราฟการสั่น การกระจัดและแรงคืนตัว กฎของฮุก F = −kx พลังงานศักย์ยืดหยุ่น ½kx² การแลกเปลี่ยนพลังงาน อัตราเร็วและความเร่งใน SHM วงกลมอ้างอิง คาบ T = 2π√(m/k) และลูกตุ้มอย่างง่าย T = 2π√(L/g)',
    en: 'Period and frequency, graphs of vibration, displacement and restoring force, Hooke’s law F = −kx, elastic potential energy ½kx², energy interchange, speed and acceleration in SHM, the reference circle, the period T = 2π√(m/k) and the simple pendulum T = 2π√(L/g).',
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: 2 ข้อ (Q40, Q45)', en: '2025 paper: 2 questions (Q40, Q45)' },
  group: PHY.mechanics,
  ref: SCHAUM(11),
  covers: [
    'S11:period',
    'S11:frequency',
    'S11:graph-of-a-vibratory-motion',
    'S11:displacement',
    'S11:restoring-force',
    'S11:simple-harmonic-motion',
    'S11:hookean-system',
    'S11:elastic-potential-energy',
    'S11:energy-interchange',
    'S11:speed-in-shm',
    'S11:acceleration-in-shm',
    'S11:reference-circle',
    'S11:period-in-shm',
    'S11:acceleration-in-terms-of-t',
    'S11:simple-pendulum',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Period (T)', th: 'คาบ', note: { th: 'เวลาที่ใช้ครบหนึ่งรอบ (s)', en: 'time for one full cycle (s)' } },
        { en: 'Frequency (f)', th: 'ความถี่', note: { th: 'จำนวนรอบต่อวินาที (Hz)', en: 'cycles per second (Hz)' } },
        { en: 'Equilibrium position', th: 'ตำแหน่งสมดุล' },
        { en: 'Displacement (x)', th: 'การกระจัด (วัดจากตำแหน่งสมดุล)' },
        { en: 'Amplitude (A)', th: 'แอมพลิจูด', note: { th: 'การกระจัดสูงสุด', en: 'the largest displacement' } },
        { en: 'Restoring force', th: 'แรงคืนตัว' },
        { en: 'Simple harmonic motion (SHM)', th: 'การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย' },
        { en: 'Spring constant (k)', th: 'ค่าคงที่สปริง', note: { th: 'N/m', en: 'N/m' } },
        { en: 'Hookean system', th: 'ระบบที่เป็นไปตามกฎของฮุก' },
        { en: 'Elastic limit', th: 'ขีดจำกัดสภาพยืดหยุ่น' },
        { en: 'Elastic potential energy', th: 'พลังงานศักย์ยืดหยุ่น' },
        { en: 'Reference circle', th: 'วงกลมอ้างอิง' },
        { en: 'Simple pendulum', th: 'ลูกตุ้มอย่างง่าย' },
      ],
    },

    { kind: 'heading', text: { th: '1. คาบ (Period)', en: '1. Period' } },
    {
      kind: 'text',
      body: {
        th: 'การสั่นหรือการเคลื่อนที่ที่ **ซ้ำรอยเดิม** เป็นช่วง ๆ เรียกว่าการเคลื่อนที่แบบมีคาบ **คาบ** T คือเวลาที่ใช้ครบหนึ่งรอบ เช่น จากปลายขวา ไปปลายซ้าย แล้วกลับมาปลายขวา หน่วยวินาที\n\nถ้าโจทย์บอกว่า "สั่น 30 รอบในเวลา 12 s" คาบคือ `12/30 = 0.40 s`',
        en: 'Motion that **repeats itself** at regular intervals is periodic. The **period** T is the time for one complete cycle, for example from the right end to the left end and back to the right end, in seconds.\n\nIf a question says "30 oscillations in 12 s", the period is `12/30 = 0.40 s`.',
      },
    },
    { kind: 'formula', label: { th: 'คาบ', en: 'Period' }, expr: 'T = (total time) / (number of cycles)', vars: [{ sym: 'T', meaning: { th: 'วินาที (s)', en: 'seconds (s)' } }] },

    { kind: 'heading', text: { th: '2. ความถี่ (Frequency)', en: '2. Frequency' } },
    {
      kind: 'text',
      body: {
        th: '**ความถี่** f คือจำนวนรอบที่สั่นได้ในหนึ่งวินาที หน่วยเฮิรตซ์ (Hz) = รอบต่อวินาที (s⁻¹) ความถี่กับคาบเป็นส่วนกลับของกันและกัน',
        en: '**Frequency** f is the number of cycles per second, in hertz (Hz) = cycles per second (s⁻¹). Frequency and period are reciprocals.',
      },
    },
    { kind: 'formula', label: { th: 'ความถี่', en: 'Frequency' }, expr: 'f = 1 / T', vars: [{ sym: 'f', meaning: { th: 'Hz (s⁻¹)', en: 'Hz (s⁻¹)' } }] },

    { kind: 'heading', text: { th: '3. กราฟของการสั่น (Graph of a vibratory motion)', en: '3. Graph of a vibratory motion' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าเขียนกราฟการกระจัด x กับเวลา t ของวัตถุที่สั่นแบบ SHM จะได้ **กราฟรูปไซน์ (Sinusoid)** อ่านจากกราฟได้สองอย่าง:\n\n- **แอมพลิจูด A:** ความสูงจากเส้นกึ่งกลางถึงยอด (ไม่ใช่จากยอดถึงท้อง ซึ่งเท่ากับ 2A)\n- **คาบ T:** ระยะเวลาระหว่างยอดหนึ่งถึงยอดถัดไป\n\nที่ยอดกราฟ (ปลายทาง) วัตถุหยุดชั่วขณะ ความชันกราฟเป็นศูนย์ ที่จุดตัดเส้นกึ่งกลาง (ตำแหน่งสมดุล) กราฟชันที่สุด วัตถุวิ่งเร็วที่สุด',
        en: 'Plot the displacement x against time t for SHM and you get a **sinusoid**. Read two things off it:\n\n- **Amplitude A:** the height from the centre line to a crest (not crest to trough, which is 2A).\n- **Period T:** the time from one crest to the next.\n\nAt a crest (an end point) the body stops for an instant and the slope is zero. Where the graph crosses the centre line (equilibrium) it is steepest, and the body moves fastest.',
      },
    },

    { kind: 'heading', text: { th: '4. การกระจัด (Displacement)', en: '4. Displacement' } },
    {
      kind: 'text',
      body: {
        th: 'ในบทนี้ **การกระจัด** x คือระยะที่วัตถุอยู่ห่างจาก **ตำแหน่งสมดุล** (ตำแหน่งที่วัตถุอยู่นิ่งได้เมื่อไม่ถูกรบกวน) พร้อมเครื่องหมายบอกทิศ ค่าสูงสุดของ x คือแอมพลิจูด A วัตถุจึงสั่นอยู่ระหว่าง x = −A ถึง x = +A ระยะห่างระหว่างปลายทั้งสองคือ 2A',
        en: 'In this chapter the **displacement** x is how far the body is from its **equilibrium position** (where it would sit at rest if undisturbed), with a sign for direction. The largest x is the amplitude A, so the body moves between x = −A and x = +A; the two ends are 2A apart.',
      },
    },

    { kind: 'heading', text: { th: '5. แรงคืนตัว (Restoring force)', en: '5. Restoring force' } },
    {
      kind: 'text',
      body: {
        th: '**แรงคืนตัว** คือแรงที่ดึงวัตถุกลับเข้าหาตำแหน่งสมดุลเสมอ เมื่อวัตถุอยู่ทางขวา แรงชี้ซ้าย เมื่ออยู่ทางซ้าย แรงชี้ขวา ทิศจึงตรงข้ามกับการกระจัดเสมอ วัตถุวิ่งเลยจุดสมดุลไปเพราะความเฉื่อย แล้วถูกแรงคืนตัวดึงกลับ จึงเกิดการสั่น',
        en: 'A **restoring force** always pulls the body back toward equilibrium: to the left when it is on the right, to the right when it is on the left, so it always opposes the displacement. Inertia carries the body past equilibrium, the restoring force pulls it back, and so it oscillates.',
      },
    },

    { kind: 'heading', text: { th: '6. การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (Simple harmonic motion)', en: '6. Simple harmonic motion' } },
    {
      kind: 'text',
      body: {
        th: '**SHM** คือการสั่นที่ไม่มีแรงเสียดทาน ภายใต้แรงคืนตัวที่ **แปรผันตรงกับการกระจัด** (`F ∝ −x`) ผลที่ตามมาคือ:\n\n- กราฟ x–t เป็นรูปไซน์พอดี\n- คาบ **ไม่ขึ้นกับแอมพลิจูด** สั่นกว้างหรือแคบ ใช้เวลาต่อรอบเท่ากัน (นาฬิกาลูกตุ้มจึงเดินตรง)\n\nในชีวิตจริงแรงเสียดทานทำให้แอมพลิจูดลดลงทีละน้อย (การสั่นแบบหน่วง) แต่ตลอดบทนี้ถือว่าไม่มีแรงเสียดทาน',
        en: '**SHM** is frictionless vibration under a restoring force **proportional to the displacement** (`F ∝ −x`). As a result:\n\n- the x–t graph is exactly sinusoidal;\n- the period **does not depend on the amplitude**: wide or narrow swings take the same time (which is why pendulum clocks keep time).\n\nReal friction makes the amplitude die away slowly (damped oscillation), but this chapter assumes none.',
      },
    },

    { kind: 'heading', text: { th: '7. ระบบที่เป็นไปตามกฎของฮุก (Hookean system)', en: '7. Hookean systems' } },
    {
      kind: 'text',
      body: {
        th: '**กฎของฮุก (Hooke’s law):** สปริงและวัตถุยืดหยุ่นหลายชนิด เมื่อยืดหรือหดไม่เกิน **ขีดจำกัดสภาพยืดหยุ่น** แรงคืนตัวแปรตามระยะยืดหรือหด `F = −kx` เครื่องหมายลบบอกว่าแรงสวนการกระจัด ระบบที่เป็นแบบนี้เรียกว่าระบบฮุก และจะสั่นแบบ SHM เสมอ\n\n- **k (Spring constant)** คือความแข็งของสปริง หน่วย N/m ยิ่งมากยิ่งแข็ง หาได้จาก `k = F/x` (แรงที่ใช้ ÷ ระยะยืด)\n- **สปริงแนวดิ่ง:** แขวนมวล m แล้วสปริงยืด x₀ จนสมดุล `kx₀ = mg` ใช้หา k ได้ และมวลจะสั่นรอบตำแหน่งสมดุลใหม่นี้ด้วยคาบเดิม\n- **ต่อสปริงขนาน** (รับน้ำหนักร่วมกัน เช่น แท่นยึดเครื่องยนต์หลายตัว): `k_{รวม} = k₁ + k₂ + …` **ต่ออนุกรม** (ปลายต่อปลาย): `1/k_{รวม} = 1/k₁ + 1/k₂ + …`\n- **มวลอยู่ระหว่างสปริงสองตัว** (ซ้ายหนึ่ง ขวาหนึ่ง ยึดผนังทั้งสองข้าง): ขยับมวลไป x สปริงหนึ่งยืด อีกตัวหด แรงทั้งสองดึงกลับทิศเดียวกัน จึงเหมือนต่อขนาน `k_{รวม} = k₁ + k₂`\n- **ปล่อยมวลจากความยาวปกติของสปริงแนวดิ่ง** (ไม่ได้ค่อย ๆ หย่อน): มวลจะตกลงไปไกลที่สุด `2mg/k` (จาก `mgd = ½kd²`) แล้วสั่นรอบตำแหน่งสมดุล `mg/k` ด้วยแอมพลิจูด `mg/k`\n- **มวลวิ่งเข้าชนสปริง** ด้วยอัตราเร็ว v: KE ทั้งหมดกลายเป็น ½kx² จึงหดได้มากที่สุด (แอมพลิจูด) `A = v√(m/k)`',
        en: '**Hooke’s law:** for springs and many elastic objects stretched or compressed within the **elastic limit**, the restoring force is proportional to the stretch or compression, `F = −kx`. The minus sign means the force opposes the displacement. Such a system is called Hookean, and it always vibrates in SHM.\n\n- **k (spring constant)** is the stiffness in N/m; bigger means stiffer. Find it from `k = F/x` (applied force ÷ stretch).\n- **Vertical spring:** hang a mass m and the spring stretches x₀ to equilibrium, `kx₀ = mg`. That gives k, and the mass then oscillates about this new equilibrium with the same period.\n- **Springs in parallel** (sharing a load, like several engine mounts): `k_total = k₁ + k₂ + …`. **In series** (end to end): `1/k_total = 1/k₁ + 1/k₂ + …`.\n- **A mass between two springs** (one on each side, each fixed to a wall): move the mass x and one spring stretches while the other compresses; both pull it back the same way, so it acts like parallel springs, `k_total = k₁ + k₂`.\n- **A mass released from the natural length of a vertical spring** (dropped, not lowered gently): it falls a greatest distance `2mg/k` (from `mgd = ½kd²`), then oscillates about the equilibrium point `mg/k` with amplitude `mg/k`.\n- **A moving mass running into a spring** at speed v: all its KE becomes ½kx², so the largest compression (the amplitude) is `A = v√(m/k)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของฮุก', en: 'Hooke’s law' },
      expr: 'F = −k x      k = F / x',
      vars: [
        { sym: 'k', meaning: { th: 'ค่าคงที่สปริง (N/m)', en: 'spring constant (N/m)' } },
        { sym: 'x', meaning: { th: 'ระยะยืด/หดจากความยาวปกติ (m)', en: 'stretch or compression from natural length (m)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-spring',
      params: { k: 200, force: 60 },
      caption: {
        th: 'ค่าเริ่มต้นคือโจทย์ปี 2025: แรง 60 N ทำให้ยืด 0.3 m ได้ k = 200 N/m พื้นที่สามเหลี่ยมใต้กราฟ F–x คือพลังงานที่สปริงเก็บไว้',
        en: 'It starts at the 2025 question: 60 N gives 0.3 m, so k = 200 N/m. The triangle under the F–x graph is the energy the spring stores.',
      },
    },

    { kind: 'heading', text: { th: '8. พลังงานศักย์ยืดหยุ่น (Elastic potential energy)', en: '8. Elastic potential energy' } },
    {
      kind: 'text',
      body: {
        th: 'งานที่ใช้ยืดสปริงจาก 0 ถึง x เก็บไว้เป็น **พลังงานศักย์ยืดหยุ่น** แรงเพิ่มจาก 0 ถึง kx แรงเฉลี่ยจึงเป็น ½kx งาน = แรงเฉลี่ย × ระยะ = `½kx²` ซึ่งก็คือพื้นที่สามเหลี่ยมใต้กราฟ F–x\n\nพลังงานแปรตาม x² กดลึก 2 เท่า เก็บพลังงาน 4 เท่า และ x ต้องวัดจาก **ความยาวปกติ** ของสปริง ไม่ใช่ความยาวทั้งเส้น',
        en: 'The work done stretching a spring from 0 to x is stored as **elastic potential energy**. The force grows from 0 to kx, so the average force is ½kx and the work = average force × distance = `½kx²`, the triangle under the F–x graph.\n\nThe energy goes as x²: twice the compression stores four times the energy. And x is measured from the spring’s **natural length**, not its whole length.',
      },
    },
    { kind: 'formula', label: { th: 'พลังงานศักย์ยืดหยุ่น', en: 'Elastic potential energy' }, expr: 'PE_e = ½ k x² = ½ F x', vars: [{ sym: 'PE_e', meaning: { th: 'จูล (J)', en: 'joules (J)' } }] },

    { kind: 'heading', text: { th: '9. การแลกเปลี่ยนพลังงาน (Energy interchange)', en: '9. Energy interchange' } },
    {
      kind: 'text',
      body: {
        th: 'ระหว่างสั่น พลังงานสลับไปมาระหว่าง PE ของสปริงกับ KE ของมวล แต่ผลรวมคงที่ (ไม่มีแรงเสียดทาน):\n\n- ที่ปลายทาง x = ±A: วัตถุหยุด KE = 0 พลังงานทั้งหมดเป็น PE = ½kA²\n- ที่ตำแหน่งสมดุล x = 0: PE = 0 พลังงานทั้งหมดเป็น KE วัตถุวิ่งเร็วที่สุด\n\nสมการนี้ใช้ได้ทุกตำแหน่ง และเป็นจุดเริ่มต้นของการหาอัตราเร็ว รวมถึงโจทย์ "สปริงดีดวัตถุ" ที่ ½kx² กลายเป็น ½mv² ทั้งหมด',
        en: 'During the vibration, energy swaps back and forth between the spring’s PE and the mass’s KE, but the total stays fixed (no friction):\n\n- At the ends, x = ±A: the body stops, KE = 0 and all the energy is PE = ½kA².\n- At equilibrium, x = 0: PE = 0, all the energy is KE and the body is fastest.\n\nThis equation holds at every position. It is the starting point for finding speeds, and for "spring launcher" problems where ½kx² all becomes ½mv².',
      },
    },
    { kind: 'formula', label: { th: 'พลังงานรวมของระบบสปริง–มวล', en: 'Total energy of a spring–mass system' }, expr: '½kA² = ½kx² + ½mv²' },

    { kind: 'heading', text: { th: '10. อัตราเร็วใน SHM (Speed in SHM)', en: '10. Speed in SHM' } },
    {
      kind: 'text',
      body: {
        th: 'จัดรูปสมการพลังงานจะได้อัตราเร็วที่ตำแหน่ง x ใด ๆ อัตราเร็วสูงสุดอยู่ที่ x = 0 และเป็นศูนย์ที่ปลายทาง x = ±A',
        en: 'Rearranging the energy equation gives the speed at any position x. The top speed is at x = 0, and the speed is zero at the ends x = ±A.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วใน SHM', en: 'Speed in SHM' },
      expr: '|v| = √(k/m) · √(A² − x²)      v_max = A √(k/m) = 2πfA',
      vars: [
        { sym: 'A', meaning: { th: 'แอมพลิจูด (m)', en: 'amplitude (m)' } },
        { sym: 'x', meaning: { th: 'การกระจัดขณะนั้น (m)', en: 'displacement at that moment (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '11. ความเร่งใน SHM (Acceleration in SHM)', en: '11. Acceleration in SHM' } },
    {
      kind: 'text',
      body: {
        th: 'จาก F = ma และ F = −kx ได้ `a = −(k/m)x` ความเร่งแปรตามการกระจัดและชี้เข้าหาตำแหน่งสมดุลเสมอ **ความเร่งมากที่สุดที่ปลายทาง** (x = ±A ตรงที่วัตถุหยุดชั่วขณะ) และ **เป็นศูนย์ที่ตำแหน่งสมดุล** (ตรงที่วิ่งเร็วสุด) ซึ่งตรงข้ามกับความเร็ว อย่าสับสน\n\n**ของวางบนสิ่งที่สั่นขึ้นลง** (แหวนรองวางบนลูกสูบ ก้อนเล็กบนก้อนใหญ่): ที่ปลายบนสุด ความเร่งชี้ลงขนาด `a_max = (2πf)²A` ถ้าเกิน g แรงโน้มถ่วงดึงของลงเร็วไม่ทัน ของจึงลอยออก เงื่อนไขเริ่มลอยคือ `(2πf)²A = g` → `f = (1/(2π))√(g/A)` ถ้าเป็นการสั่นแนวราบ ก้อนบนจะเริ่มไถลเมื่อ `a_max = μ_s g`',
        en: 'From F = ma and F = −kx, `a = −(k/m)x`. The acceleration is proportional to the displacement and always points toward equilibrium. It is **largest at the ends** (x = ±A, where the body momentarily stops) and **zero at equilibrium** (where it is fastest), the opposite of the speed. Do not mix them up.\n\n**Something resting on a body that vibrates up and down** (a washer on a piston, a small block on a big one): at the top, the acceleration points down with size `a_max = (2πf)²A`. If that exceeds g, gravity cannot pull the object down fast enough and it lifts off. It starts to leave when `(2πf)²A = g` → `f = (1/(2π))√(g/A)`. For horizontal vibration, a block on top starts to slip when `a_max = μ_s g`.',
      },
    },
    { kind: 'formula', label: { th: 'ความเร่งใน SHM', en: 'Acceleration in SHM' }, expr: 'a = −(k/m) x      a_max = (k/m) A' },

    { kind: 'heading', text: { th: '12. วงกลมอ้างอิง (Reference circle)', en: '12. The reference circle' } },
    {
      kind: 'text',
      body: {
        th: 'ลองนึกถึงจุด P วิ่งรอบวงกลมรัศมี A ด้วยอัตราเร็วเชิงมุมคงที่ ω = 2πf แล้วส่องเงาของ P ลงบนเส้นผ่านศูนย์กลาง เงานั้นเคลื่อนที่แบบ SHM พอดี นี่คือ **วงกลมอ้างอิง** ใช้พิสูจน์สูตรของ SHM ได้ง่าย:\n\n- **รัศมีวงกลม = แอมพลิจูด A**\n- การกระจัด `x = A cos θ = A cos(2πft)` (เริ่มนับเวลาที่ปลายทาง x = A)\n- เงาวิ่งเร็วสุด = อัตราเร็วของ P = ωA = 2πfA\n- ความเร่งของเงาคือส่วนประกอบของความเร่งเข้าสู่ศูนย์กลาง ω²A จึงได้ `a = −ω²x`\n\nเทียบกับ a = −(k/m)x จะได้ `ω² = k/m` ซึ่งนำไปสู่สูตรคาบในหัวข้อถัดไป',
        en: 'Picture a point P going round a circle of radius A at a steady angular speed ω = 2πf, and shine a light to cast its shadow on a diameter. The shadow moves in exact SHM. This **reference circle** makes the SHM formulas easy to prove:\n\n- **circle radius = amplitude A**;\n- displacement `x = A cos θ = A cos(2πft)` (timing from the end x = A);\n- the shadow’s top speed = P’s speed = ωA = 2πfA;\n- the shadow’s acceleration is a component of the centripetal acceleration ω²A, giving `a = −ω²x`.\n\nComparing with a = −(k/m)x gives `ω² = k/m`, which leads to the period formula next.',
      },
    },
    {
      kind: 'text',
      body: {
        th: '**เขียน SHM เป็นสมการ (Analytic form):**\n\n- เริ่มนับเวลาที่ปลายทาง (x = A ตอน t = 0): `x = A cos(2πft)` และความเร็ว `v = −v₀ sin(2πft)` โดย `v₀ = 2πfA`\n- เริ่มนับเวลาที่ตำแหน่งสมดุลขณะกำลังเคลื่อนขึ้น: `y = A sin(2πft)`\n- มุม `2πft` เป็น **เรเดียน** ต้องตั้งเครื่องคิดเลขเป็นโหมด rad (ถ้าใช้องศา ให้คิด 360°·ft แทน)\n- อ่านค่าจากสมการ: ใน `y = 5.0 sin(8πt)` เทียบ `2πf = 8π` → f = 4 Hz, T = 0.25 s, A = 5.0\n- จาก `ω² = k/m` ได้ `k = 4π²f²m` ใช้หา k จากความถี่ที่วัดได้',
        en: '**SHM as an equation (analytic form):**\n\n- Timing from an end (x = A at t = 0): `x = A cos(2πft)`, with velocity `v = −v₀ sin(2πft)`, where `v₀ = 2πfA`.\n- Timing from equilibrium while moving up: `y = A sin(2πft)`.\n- The angle `2πft` is in **radians**, so set the calculator to rad mode (or use 360°·ft in degrees).\n- Reading an equation: in `y = 5.0 sin(8πt)`, `2πf = 8π` → f = 4 Hz, T = 0.25 s, A = 5.0.\n- From `ω² = k/m`, `k = 4π²f²m`: a way to find k from a measured frequency.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'จากวงกลมอ้างอิง', en: 'From the reference circle' },
      expr: 'x = A cos(2πft)      ω = 2πf = √(k/m)',
      vars: [{ sym: 'ω', meaning: { th: 'ความถี่เชิงมุม (rad/s)', en: 'angular frequency (rad/s)' } }],
    },
    {
      kind: 'figure',
      id: 'pm2-shm',
      params: { mass: 0.5, k: 50, A: 0.1 },
      caption: {
        th: 'จุดบนวงกลมอ้างอิง เงาของมัน มวลบนสปริง และกราฟ x–t เคลื่อนที่ไปพร้อมกัน ลองเปลี่ยน A: คาบไม่เปลี่ยน ลองเพิ่ม m เป็น 4 เท่า: คาบเป็น 2 เท่า',
        en: 'The point on the reference circle, its shadow, the mass on the spring and the x–t graph all move together. Change A: the period stays the same. Make m four times larger: the period doubles.',
      },
    },

    { kind: 'heading', text: { th: '13. คาบใน SHM (Period in SHM)', en: '13. Period in SHM' } },
    {
      kind: 'text',
      body: {
        th: 'จาก `ω = 2π/T = √(k/m)` ได้ **`T = 2π√(m/k)`** มวลมากคาบยาว (สั่นช้า) สปริงแข็งคาบสั้น (สั่นเร็ว) และไม่มี A อยู่ในสูตรเลย\n\nสำหรับสปริงแนวดิ่ง แทน `m/k = x₀/g` (x₀ คือระยะยืดตอนแขวนนิ่ง) จะได้ `T = 2π√(x₀/g)` ถ้ารู้ว่าแขวนแล้วยืดเท่าไร ก็รู้คาบได้ทันทีโดยไม่ต้องรู้ m หรือ k\n\nใช้สัดส่วนได้: สปริงเดิม `T ∝ √m` มวลเพิ่ม 4 เท่า คาบเพิ่ม 2 เท่า มวลเดิม `T ∝ 1/√k`\n\n**ของเหลวในหลอดรูปตัว U:** ของเหลวยาวรวม L (วัดตามหลอด) ถูกทำให้กระเพื่อม ระดับข้างหนึ่งขึ้น x อีกข้างลง x ผลต่างความสูง 2x ให้แรงคืนตัวแปรตาม x จึงเป็น SHM ด้วยคาบ `T = 2π√(L/2g)`',
        en: 'From `ω = 2π/T = √(k/m)`, **`T = 2π√(m/k)`**. More mass gives a longer period (slower vibration), a stiffer spring a shorter one, and A does not appear at all.\n\nFor a vertical spring, put `m/k = x₀/g` (x₀ is the static stretch when the mass hangs still) to get `T = 2π√(x₀/g)`. Know how far it stretches and you know the period without knowing m or k.\n\nRatios work too: for the same spring `T ∝ √m`, so four times the mass gives twice the period; for the same mass `T ∝ 1/√k`.\n\n**Liquid in a U-tube:** a liquid column of total length L (measured along the tube) is set sloshing. One side rises x while the other falls x; the 2x height difference gives a restoring force proportional to x, so it is SHM with period `T = 2π√(L/2g)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'คาบและความถี่ของสปริง–มวล', en: 'Period and frequency of a spring–mass system' },
      expr: 'T = 2π √(m/k)      f = (1/(2π)) √(k/m)',
      vars: [
        { sym: 'm', meaning: { th: 'มวลที่สั่น (kg)', en: 'vibrating mass (kg)' } },
        { sym: 'k', meaning: { th: 'N/m', en: 'N/m' } },
      ],
    },

    { kind: 'heading', text: { th: '14. ความเร่งในรูปของคาบ (Acceleration in terms of T)', en: '14. Acceleration in terms of T' } },
    {
      kind: 'text',
      body: {
        th: 'แทน k/m = 4π²/T² ลงใน a = −(k/m)x จะได้ความเร่งในรูปของคาบ ใช้เมื่อโจทย์ให้คาบ (หรือความถี่) มาแทนค่า k และ m',
        en: 'Put k/m = 4π²/T² into a = −(k/m)x to get the acceleration in terms of the period. Use it when a question gives the period (or frequency) instead of k and m.',
      },
    },
    { kind: 'formula', label: { th: 'ความเร่งในรูปของคาบ', en: 'Acceleration in terms of the period' }, expr: 'a = −(4π² / T²) x = −(2πf)² x' },

    { kind: 'heading', text: { th: '15. ลูกตุ้มอย่างง่าย (Simple pendulum)', en: '15. The simple pendulum' } },
    {
      kind: 'text',
      body: {
        th: 'ลูกตุ้มอย่างง่ายคือมวลเล็ก ๆ แขวนด้วยเชือกเบายาว L แกว่งไปมา ถ้ามุมแกว่ง **เล็ก** (ไม่เกินราว 10°–15°) แรงคืนตัวเกือบแปรตามการกระจัด จึงเป็น SHM โดยประมาณ คาบคือ `T = 2π√(L/g)`\n\nสิ่งที่ต้องจำ:\n\n- คาบ **ไม่ขึ้นกับมวล** ลูกตุ้ม และไม่ขึ้นกับแอมพลิจูด (เมื่อมุมเล็ก)\n- ขึ้นกับ L และ g เท่านั้น: เชือกยาว 4 เท่า คาบ 2 เท่า ไปที่ที่ g น้อย (ดวงจันทร์ g ≈ 1.6 m/s²) คาบยาวขึ้น\n- ลูกตุ้มคาบ 2.0 s (เดิน 1 s ต่อการแกว่งหนึ่งข้าง) ยาวเกือบ 1 m พอดี\n- **ใช้วัด g:** จัดรูปได้ `g = 4π²L/T²` จับเวลาหลายรอบแล้วหารหาคาบเพื่อลดความคลาดเคลื่อน',
        en: 'A simple pendulum is a small mass on a light string of length L, swinging to and fro. For **small** swings (up to about 10°–15°) the restoring force is nearly proportional to the displacement, so the motion is close to SHM, with period `T = 2π√(L/g)`.\n\nRemember:\n\n- the period **does not depend on the bob’s mass**, nor on the amplitude (for small angles);\n- it depends only on L and g: four times the length, twice the period; where g is smaller (the Moon, g ≈ 1.6 m/s²) the period is longer;\n- a pendulum with a 2.0 s period (1 s per one-way swing) is almost exactly 1 m long;\n- **measuring g:** rearranged, `g = 4π²L/T²`. Time many swings and divide to get T accurately.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'คาบของลูกตุ้มอย่างง่าย (มุมเล็ก)', en: 'Period of a simple pendulum (small angles)' },
      expr: 'T = 2π √(L / g)',
      vars: [
        { sym: 'L', meaning: { th: 'ความยาวจากจุดแขวนถึงจุดศูนย์กลางลูกตุ้ม (m)', en: 'length from pivot to the centre of the bob (m)' } },
        { sym: 'g', meaning: { th: 'ความเร่งโน้มถ่วง ณ ที่นั้น (m/s²)', en: 'local gravitational acceleration (m/s²)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pm2-pendulum',
      params: { L: 1, amp: 15, mass: 1 },
      caption: {
        th: 'เปลี่ยนมวล: คาบไม่เปลี่ยน เพิ่ม L เป็น 4 เท่า: คาบเป็น 2 เท่า สลับไปดวงจันทร์: g น้อยลง คาบยาวขึ้นราว 2.5 เท่า',
        en: 'Change the mass: the period stays the same. Make L four times longer: the period doubles. Switch to the Moon: g is smaller and the period grows about 2.5 times.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q40',
      q: { th: 'ออกแรง 60 N กดสปริง ทำให้สปริงหดสั้นลง 0.3 m ค่าคงที่สปริง k เท่าใด', en: 'A spring is compressed by a 60 N force and shortens by 0.3 m. Find the spring constant k.' },
      choices: ['200 N/m', '180 N/m', '240 N/m', '18 N/m', NONE],
      answer: 0,
      steps: [
        { th: 'กฎของฮุก: `k = F/x = 60/0.3 = 200 N/m` ตอบ A', en: 'Hooke’s law: `k = F/x = 60/0.3 = 200 N/m`. Answer A.' },
        { th: '18 N/m คือคูณ F × x แทนการหาร', en: '18 N/m multiplies F × x instead of dividing.' },
      ],
      calc: { got: () => 60 / 0.3, want: 200, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'สปริงมีค่า k = 500 N/m ถูกกดให้หด 0.3 m พลังงานศักย์ยืดหยุ่นที่สะสมเท่าใด',
        en: 'A spring with k = 500 N/m is compressed by 0.3 m. How much elastic potential energy does it store?',
      },
      choices: ['75 J', '22.5 J', '150 J', '45 J', NONE],
      answer: 1,
      steps: [
        { th: '`PE = ½kx² = ½ × 500 × 0.3² = ½ × 500 × 0.09 = 22.5 J` ตอบ B', en: '`PE = ½kx² = ½ × 500 × 0.3² = ½ × 500 × 0.09 = 22.5 J`. Answer B.' },
        { th: '75 J คือ ½kx (ลืมยกกำลังสอง) และ 45 J คือ kx² (ลืม ½) เป็นกับดักที่พบบ่อย', en: '75 J is ½kx (forgot the square) and 45 J is kx² (forgot the ½): the usual traps.' },
      ],
      calc: { got: () => 0.5 * 500 * 0.3 ** 2, want: 22.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'มวล 0.50 kg ติดสปริง k = 200 N/m บนพื้นลื่น ดึงออก 0.10 m แล้วปล่อย อัตราเร็วสูงสุดเท่าใด',
        en: 'A 0.50 kg mass on a spring with k = 200 N/m rests on a frictionless floor. It is pulled out 0.10 m and released. What is its top speed?',
      },
      choices: ['20 m/s', '4.0 m/s', '1.4 m/s', '2.0 m/s', NONE],
      answer: 3,
      steps: [
        { th: 'อัตราเร็วสูงสุดที่ตำแหน่งสมดุล: `½kA² = ½mv_max²` → `v_max = A√(k/m)`', en: 'The top speed is at equilibrium: `½kA² = ½mv_max²` → `v_max = A√(k/m)`.' },
        { th: '`v_max = 0.10 × √(200/0.50) = 0.10 × √400 = 0.10 × 20 = 2.0 m/s` ตอบ D', en: '`v_max = 0.10 × √(200/0.50) = 0.10 × √400 = 0.10 × 20 = 2.0 m/s`. Answer D.' },
        { th: '20 m/s คือลืมคูณ A (นั่นคือ ω = 20 rad/s)', en: '20 m/s forgets to multiply by A (that is ω = 20 rad/s).' },
      ],
      calc: { got: () => 0.1 * Math.sqrt(200 / 0.5), want: 2, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ลูกตุ้มอย่างง่ายต้องยาวเท่าใดจึงมีคาบ 1.5 s (g = 9.8 m/s²)',
        en: 'How long must a simple pendulum be to have a period of 1.5 s? (g = 9.8 m/s²)',
      },
      choices: ['0.37 m', '3.51 m', '0.56 m', '22.1 m', NONE],
      answer: 2,
      steps: [
        { th: 'จาก `T = 2π√(L/g)` ยกกำลังสองแล้วจัดรูป: `L = gT²/(4π²)`', en: 'From `T = 2π√(L/g)`, square and rearrange: `L = gT²/(4π²)`.' },
        { th: '`L = 9.8 × 1.5²/(4π²) = 22.05/39.48 ≈ 0.56 m` ตอบ C', en: '`L = 9.8 × 1.5²/(4π²) = 22.05/39.48 ≈ 0.56 m`. Answer C.' },
        { th: '0.37 m คือลืมยกกำลังสอง T, 3.51 m คือหารด้วย 2π แทน 4π² และ 22.1 m คือลืมหาร 4π²', en: '0.37 m forgets to square T; 3.51 m divides by 2π instead of 4π²; 22.1 m forgets the 4π² altogether.' },
      ],
      calc: { got: () => (g * 1.5 ** 2) / (4 * Math.PI ** 2), want: 0.56, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'มวล 0.25 kg ติดสปริง k = 100 N/m สั่นด้วยแอมพลิจูด 0.10 m ขณะอยู่ห่างตำแหน่งสมดุล 0.06 m มีอัตราเร็วเท่าใด',
        en: 'A 0.25 kg mass on a spring with k = 100 N/m vibrates with an amplitude of 0.10 m. How fast is it moving when it is 0.06 m from equilibrium?',
      },
      choices: ['2.0 m/s', '1.6 m/s', '0.80 m/s', '1.2 m/s', NONE],
      answer: 1,
      steps: [
        { th: '`√(k/m) = √(100/0.25) = √400 = 20 rad/s`', en: '`√(k/m) = √(100/0.25) = √400 = 20 rad/s`.' },
        { th: '`v = 20 × √(0.10² − 0.06²) = 20 × √(0.0100 − 0.0036) = 20 × √0.0064 = 20 × 0.080 = 1.6 m/s` ตอบ B', en: '`v = 20 × √(0.10² − 0.06²) = 20 × √(0.0100 − 0.0036) = 20 × √0.0064 = 20 × 0.080 = 1.6 m/s`. Answer B.' },
        { th: 'ตำแหน่งเดียวกันนี้ความเร่ง `a = (k/m)x = 400 × 0.06 = 24 m/s²` ชี้เข้าหาสมดุล', en: 'At the same point the acceleration is `a = (k/m)x = 400 × 0.06 = 24 m/s²`, toward equilibrium.' },
        { th: '2.0 m/s คือ v_max (ที่ x = 0), 0.80 m/s คือใช้ (A − x) แทน √(A² − x²) และ 1.2 m/s คือคูณ x แทน', en: '2.0 m/s is v_max (at x = 0); 0.80 m/s uses (A − x) instead of √(A² − x²); 1.2 m/s multiplies by x instead.' },
      ],
      calc: { got: () => Math.sqrt(100 / 0.25) * Math.sqrt(0.1 ** 2 - 0.06 ** 2), want: 1.6, tol: 1e-9 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'แรง 50 N ทำให้สปริงยืด 0.2 m ต้องใช้แรงเท่าใดจึงจะยืด 0.5 m', en: 'A 50 N force stretches a spring by 0.2 m. What force stretches it by 0.5 m?' },
      choices: ['100 N', '250 N', '20 N', '125 N'],
      answer: 3,
      why: { th: '`k = 50/0.2 = 250 N/m` แล้ว `F = 250 × 0.5 = 125 N` (250 N คือค่า k ไม่ใช่แรง 20 N คือกลับสัดส่วน)', en: '`k = 50/0.2 = 250 N/m`, then `F = 250 × 0.5 = 125 N`. (250 is k, not the force; 20 N inverts the ratio.)' },
      calc: { got: () => (50 / 0.2) * 0.5, want: 125, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ถ้ากดสปริงลึกเป็น 2 เท่า พลังงานที่สะสมเป็นกี่เท่า', en: 'If a spring is compressed twice as far, how much more energy does it store?' },
      choices: [{ th: '2 เท่า', en: '2 times' }, { th: '4 เท่า', en: '4 times' }, { th: 'เท่าเดิม', en: 'The same' }, { th: '½ เท่า', en: 'Half' }],
      answer: 1,
      why: { th: '`PE = ½kx²` แปรตาม x² จึงเป็น 2² = 4 เท่า', en: '`PE = ½kx²` goes as x², so 2² = 4 times.' },
    },
    {
      kind: 'check',
      q: { th: 'วัตถุสั่นครบ 30 รอบในเวลา 12 s ความถี่เท่าใด', en: 'An object completes 30 oscillations in 12 s. What is the frequency?' },
      choices: ['0.40 Hz', '2.5 Hz', '360 Hz', '12 Hz'],
      answer: 1,
      why: { th: '`f = 30/12 = 2.5 Hz` (0.40 s คือคาบ T = 1/f)', en: '`f = 30/12 = 2.5 Hz`. (0.40 s is the period, T = 1/f.)' },
      calc: { got: () => 30 / 12, want: 2.5, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ในการสั่นแบบ SHM ความเร่งมีขนาดมากที่สุดที่ตำแหน่งใด', en: 'In SHM, where is the size of the acceleration greatest?' },
      choices: [{ th: 'ที่ปลายทางทั้งสองข้าง (x = ±A)', en: 'At the two ends (x = ±A)' }, { th: 'ที่ตำแหน่งสมดุล', en: 'At equilibrium' }, { th: 'เท่ากันทุกตำแหน่ง', en: 'The same everywhere' }, { th: 'ที่กึ่งกลางระหว่างสมดุลกับปลาย', en: 'Halfway between equilibrium and an end' }],
      answer: 0,
      why: { th: '`a = −(k/m)x` ขนาดมากสุดเมื่อ |x| มากสุด คือที่ปลาย (ที่ตำแหน่งสมดุล a = 0 แต่ความเร็วสูงสุด)', en: '`a = −(k/m)x` is largest where |x| is largest: at the ends. (At equilibrium a = 0 but the speed is greatest.)' },
    },
    {
      kind: 'check',
      q: { th: 'ในวงกลมอ้างอิงของ SHM รัศมีของวงกลมเท่ากับปริมาณใด', en: 'In the reference circle for SHM, what is the radius of the circle equal to?' },
      choices: [{ th: 'คาบ', en: 'The period' }, { th: 'ระยะระหว่างปลายทั้งสอง (2A)', en: 'The distance between the ends (2A)' }, { th: 'แอมพลิจูด A', en: 'The amplitude A' }, { th: 'อัตราเร็วสูงสุด', en: 'The top speed' }],
      answer: 2,
      why: { th: 'เงาของจุดบนวงกลมสั่นระหว่าง −r ถึง +r รัศมีจึงเท่ากับแอมพลิจูด A', en: 'The shadow of the point moves between −r and +r, so the radius equals the amplitude A.' },
    },
    {
      kind: 'check',
      q: { th: 'แขวนมวลกับสปริงแนวดิ่ง สปริงยืดออก 9.8 cm จนนิ่ง ถ้าดึงลงแล้วปล่อยให้สั่น คาบเท่าใด (g = 9.8 m/s²)', en: 'A mass hung on a vertical spring stretches it 9.8 cm at rest. Pulled down and released, what is the period? (g = 9.8 m/s²)' },
      choices: ['0.63 s', '0.10 s', '6.3 s', '1.0 s'],
      answer: 0,
      why: { th: '`kx₀ = mg` → `m/k = x₀/g` ดังนั้น `T = 2π√(x₀/g) = 2π√(0.098/9.8) = 2π × 0.10 ≈ 0.63 s` (ต้องแปลง cm เป็น m ก่อน)', en: '`kx₀ = mg` → `m/k = x₀/g`, so `T = 2π√(x₀/g) = 2π√(0.098/9.8) = 2π × 0.10 ≈ 0.63 s`. (Convert cm to m first.)' },
      calc: { got: () => 2 * Math.PI * Math.sqrt(0.098 / g), want: 0.63, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'การกระจัดของวัตถุเป็น `y = 5.0 sin(8πt)` cm (t เป็นวินาที) ที่เวลา t = 0.10 s วัตถุอยู่ที่ใด',
        en: 'A body’s displacement is `y = 5.0 sin(8πt)` cm (t in seconds). Where is it at t = 0.10 s?',
      },
      choices: ['0.22 cm', '2.94 cm', '5.0 cm', '−4.05 cm'],
      answer: 1,
      why: {
        th: 'มุม `8π × 0.10 = 0.8π rad` (= 144°) ดังนั้น `y = 5.0 × sin(0.8π) = 5.0 × 0.588 ≈ 2.94 cm` (จากสมการ f = 4 Hz) ส่วน 0.22 cm คือเครื่องคิดเลขค้างโหมดองศา และ −4.05 cm คือใช้ cos แทน sin',
        en: 'The angle is `8π × 0.10 = 0.8π rad` (= 144°), so `y = 5.0 × sin(0.8π) = 5.0 × 0.588 ≈ 2.94 cm` (the equation gives f = 4 Hz). 0.22 cm comes from a calculator left in degree mode; −4.05 cm uses cos instead of sin.',
      },
      calc: { got: () => 5 * Math.sin(8 * Math.PI * 0.1), want: 2.94, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'แหวนรองวางอยู่บนลูกสูบที่สั่นขึ้นลงแบบ SHM ด้วยแอมพลิจูด 5.0 cm ที่ความถี่ต่ำสุดเท่าใดแหวนจะเริ่มลอยหลุดจากลูกสูบ (g = 9.8 m/s²)',
        en: 'A washer rests on a piston that moves up and down in SHM with an amplitude of 5.0 cm. At what lowest frequency does the washer start to leave the piston? (g = 9.8 m/s²)',
      },
      choices: ['14.0 Hz', '0.45 Hz', '2.23 Hz', '1.58 Hz'],
      answer: 2,
      why: {
        th: 'ที่ปลายบน ความเร่งของลูกสูบชี้ลง `(2πf)²A` แหวนเริ่มลอยเมื่อค่านี้เท่ากับ g: `f = (1/(2π))√(g/A) = (1/(2π))√(9.8/0.050) = 14.0/(2π) ≈ 2.23 Hz` (14.0 คือ ω ในหน่วย rad/s, 0.45 คือคาบ, 1.58 Hz คือใช้ 2A)',
        en: 'At the top the piston’s acceleration points down with size `(2πf)²A`; the washer starts to leave when that equals g: `f = (1/(2π))√(g/A) = (1/(2π))√(9.8/0.050) = 14.0/(2π) ≈ 2.23 Hz`. (14.0 is ω in rad/s; 0.45 is the period; 1.58 Hz uses 2A.)',
      },
      calc: { got: () => Math.sqrt(g / 0.05) / (2 * Math.PI), want: 2.23, tol: 0.005 },
    },
    {
      kind: 'check',
      q: {
        th: 'ติดมวล 0.40 kg กับปลายสปริงแนวดิ่ง k = 49 N/m ขณะสปริงยาวปกติ แล้วปล่อยมือทันที มวลจะตกลงไปได้ไกลที่สุดเท่าใด (g = 9.8 m/s²)',
        en: 'A 0.40 kg mass is attached to a vertical spring (k = 49 N/m) at its natural length and suddenly let go. What is the greatest distance it falls? (g = 9.8 m/s²)',
      },
      choices: ['0.08 m', '0.32 m', '0.04 m', '0.16 m'],
      answer: 3,
      why: {
        th: 'ที่จุดต่ำสุดมวลหยุด PE โน้มถ่วงที่เสียไปทั้งหมดอยู่ในสปริง: `mgd = ½kd²` → `d = 2mg/k = 2 × 0.40 × 9.8/49 = 0.16 m` (0.08 m คือตำแหน่งสมดุล mg/k ซึ่งเป็นกึ่งกลางการสั่น แอมพลิจูดจึงเป็น 0.08 m)',
        en: 'At the lowest point the mass stops, and all the gravitational PE lost is in the spring: `mgd = ½kd²` → `d = 2mg/k = 2 × 0.40 × 9.8/49 = 0.16 m`. (0.08 m is the equilibrium point mg/k, the centre of the oscillation, so the amplitude is 0.08 m.)',
      },
      calc: { got: () => (2 * 0.4 * g) / 49, want: 0.16, tol: 1e-9 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- แปลง cm เป็น m ก่อนเสมอ (15 cm = 0.15 m) และวัด x จากความยาวปกติหรือตำแหน่งสมดุล ไม่ใช่ความยาวทั้งเส้น\n- แอมพลิจูดคือครึ่งหนึ่งของระยะปลายถึงปลาย ไม่ใช่ทั้งหมด\n- สับสนคาบกับความถี่: T เป็นวินาที f เป็น Hz และ `f = 1/T`\n- ความเร็วสูงสุดที่จุดสมดุล แต่ความเร่งสูงสุดที่ปลายทาง\n- คาบสปริงขึ้นกับ m และ k คาบลูกตุ้มขึ้นกับ L และ g ทั้งคู่ไม่ขึ้นกับแอมพลิจูด และคาบลูกตุ้มไม่ขึ้นกับมวล\n- ใน `T = 2π√(m/k)` ใส่ m เป็น kg ไม่ใช่น้ำหนัก (N)\n- สปริงขนานค่า k บวกกัน สปริงอนุกรม 1/k บวกกัน',
        en: 'Where people slip in this chapter:\n\n- Always convert cm to m first (15 cm = 0.15 m), and measure x from the natural length or equilibrium, not the whole length.\n- The amplitude is half the end-to-end distance, not all of it.\n- Mixing up period and frequency: T is in seconds, f in Hz, and `f = 1/T`.\n- Speed is greatest at equilibrium; acceleration is greatest at the ends.\n- A spring’s period depends on m and k, a pendulum’s on L and g. Neither depends on the amplitude, and a pendulum’s does not depend on its mass.\n- In `T = 2π√(m/k)` use the mass in kg, not the weight in N.\n- Springs in parallel: the k values add. In series: the 1/k values add.',
      },
    },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: อนุรักษ์พลังงานกล', en: 'Review: conservation of mechanical energy' } },
    { kind: 'see', to: 'tang/physics/circular-motion', label: { th: 'ทบทวน: ω และความเร่งเข้าสู่ศูนย์กลาง (ที่มาของวงกลมอ้างอิง)', en: 'Review: ω and centripetal acceleration (behind the reference circle)' } },
    { kind: 'see', to: 'tang/physics/waves', label: { th: 'ต่อด้วย: คลื่นและเสียง', en: 'Next up: waves and sound' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'วัตถุสั่นด้วยคาบ 0.50 s ความถี่เท่าใด', en: 'An object vibrates with a period of 0.50 s. What is its frequency?' },
      choices: ['0.50 Hz', '2.0 Hz', '3.14 Hz', '12.6 Hz', NONE],
      answer: 1,
      explain: { th: '`f = 1/T = 1/0.50 = 2.0 Hz` (12.6 คือความถี่เชิงมุม ω = 2πf ในหน่วย rad/s)', en: '`f = 1/T = 1/0.50 = 2.0 Hz`. (12.6 is the angular frequency ω = 2πf, in rad/s.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => 1 / 0.5, want: 2, tol: 1e-9 },
    },
    {
      id: 'q2',
      q: { th: 'มวลบนสปริงสั่นไปมาระหว่างตำแหน่ง x = −6 cm ถึง x = +6 cm แอมพลิจูดเท่าใด', en: 'A mass on a spring moves back and forth between x = −6 cm and x = +6 cm. What is the amplitude?' },
      choices: ['12 cm', '3 cm', '6 cm', '0 cm', NONE],
      answer: 2,
      explain: { th: 'แอมพลิจูดคือครึ่งหนึ่งของระยะปลายถึงปลาย: `A = (6 − (−6))/2 = 6 cm` (12 cm คือ 2A)', en: 'The amplitude is half the end-to-end distance: `A = (6 − (−6))/2 = 6 cm`. (12 cm is 2A.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => (6 - -6) / 2, want: 6, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'แขวนมวล 0.50 kg กับสปริงแนวดิ่ง สปริงยืดออก 10 cm ค่าคงที่สปริงเท่าใด (g = 9.8 m/s²)', en: 'A 0.50 kg mass hung on a vertical spring stretches it 10 cm. What is the spring constant? (g = 9.8 m/s²)' },
      choices: ['0.49 N/m', '5.0 N/m', '4.9 N/m', '49 N/m', NONE],
      answer: 3,
      explain: { th: 'ที่สมดุล `kx = mg` → `k = 0.50 × 9.8/0.10 = 4.9/0.10 = 49 N/m` (0.49 คือใช้ 10 แทน 0.10 m, 4.9 คือลืมหารด้วยระยะ)', en: 'At equilibrium `kx = mg` → `k = 0.50 × 9.8/0.10 = 4.9/0.10 = 49 N/m`. (0.49 uses 10 instead of 0.10 m; 4.9 forgets to divide by the stretch.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => (0.5 * g) / 0.1, want: 49, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'มวล 2.0 kg ติดสปริง k = 800 N/m คาบการสั่นเท่าใด', en: 'A 2.0 kg mass is on a spring with k = 800 N/m. What is the period of vibration?' },
      choices: ['0.050 s', '3.18 s', '0.31 s', '126 s', NONE],
      answer: 2,
      explain: { th: '`T = 2π√(m/k) = 2π√(2.0/800) = 2π × 0.050 ≈ 0.31 s` (0.050 คือลืมคูณ 2π, 3.18 คือความถี่ f = 1/T ในหน่วย Hz, 126 s คือกลับ m/k เป็น `2π√(800/2.0)`)', en: '`T = 2π√(m/k) = 2π√(2.0/800) = 2π × 0.050 ≈ 0.31 s`. (0.050 forgets the 2π; 3.18 is the frequency f = 1/T in Hz; 126 s inverts m/k, `2π√(800/2.0)`.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => 2 * Math.PI * Math.sqrt(2 / 800), want: 0.31, tol: 0.005 },
    },
    {
      id: 'q5',
      q: { th: 'ระบบสปริง k = 100 N/m กับมวล สั่นด้วยแอมพลิจูด 0.10 m พลังงานรวมของระบบเท่าใด', en: 'A spring–mass system with k = 100 N/m vibrates with an amplitude of 0.10 m. What is its total energy?' },
      choices: ['0.50 J', '1.0 J', '5.0 J', '10 J', NONE],
      answer: 0,
      explain: { th: 'พลังงานรวม = PE ที่ปลายทาง `½kA² = ½ × 100 × 0.10² = 0.50 J` (5.0 J คือ ½kA ลืมยกกำลังสอง)', en: 'Total energy = PE at an end, `½kA² = ½ × 100 × 0.10² = 0.50 J`. (5.0 J is ½kA, forgetting the square.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => 0.5 * 100 * 0.1 ** 2, want: 0.5, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'เครื่องดีดใช้สปริง k = 1,000 N/m กดลงไป 0.10 m แล้วดีดลูกมวล 0.40 kg บนพื้นลื่น ลูกพุ่งออกด้วยอัตราเร็วเท่าใด', en: 'A launcher spring with k = 1,000 N/m is compressed 0.10 m and fires a 0.40 kg ball along a frictionless track. How fast does the ball leave?' },
      choices: ['25 m/s', '2.5 m/s', '50 m/s', '5.0 m/s', NONE],
      answer: 3,
      explain: { th: '`½kx² = ½mv²` → `v = x√(k/m) = 0.10 × √(1,000/0.40) = 0.10 × 50 = 5.0 m/s` (25 คือ v² ที่ลืมถอดราก)', en: '`½kx² = ½mv²` → `v = x√(k/m) = 0.10 × √(1,000/0.40) = 0.10 × 50 = 5.0 m/s`. (25 is v², forgetting the root.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => 0.1 * Math.sqrt(1000 / 0.4), want: 5, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'วัตถุสั่นแบบ SHM ด้วยคาบ 0.50 s ขณะอยู่ห่างตำแหน่งสมดุล 4.0 cm มีความเร่งขนาดเท่าใด', en: 'An object in SHM has a period of 0.50 s. What is the size of its acceleration when it is 4.0 cm from equilibrium?' },
      choices: ['0.32 m/s²', '6.32 m/s²', '0.50 m/s²', '632 m/s²', NONE],
      answer: 1,
      explain: { th: '`|a| = (4π²/T²)x = (4π²/0.50²) × 0.040 = 157.9 × 0.040 ≈ 6.32 m/s²` (632 คือใช้ x = 4.0 ไม่แปลงเป็นเมตร)', en: '`|a| = (4π²/T²)x = (4π²/0.50²) × 0.040 = 157.9 × 0.040 ≈ 6.32 m/s²`. (632 uses x = 4.0 without converting to metres.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => ((4 * Math.PI ** 2) / 0.5 ** 2) * 0.04, want: 6.32, tol: 0.005 },
    },
    {
      id: 'q8',
      q: { th: 'ลูกตุ้มอย่างง่ายยาว 1.0 m นำไปแกว่งบนดวงจันทร์ (g = 1.6 m/s²) คาบเท่าใด', en: 'A 1.0 m simple pendulum swings on the Moon (g = 1.6 m/s²). What is its period?' },
      choices: ['2.0 s', '0.79 s', '4.97 s', '3.93 s', NONE],
      answer: 2,
      explain: { th: '`T = 2π√(L/g) = 2π√(1.0/1.6) = 2π × 0.791 ≈ 4.97 s` (2.0 s คือคาบบนโลก 0.79 คือลืมคูณ 2π)', en: '`T = 2π√(L/g) = 2π√(1.0/1.6) = 2π × 0.791 ≈ 4.97 s`. (2.0 s is the period on Earth; 0.79 forgets the 2π.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => 2 * Math.PI * Math.sqrt(1 / 1.6), want: 4.97, tol: 0.005 },
    },
    {
      id: 'q9',
      q: { th: 'เครื่องยนต์มวล 200 kg วางบนแท่นยึดยาง 4 ตัว แต่ละตัวมีค่า k = 20,000 N/m (ต่อแบบขนาน) ความถี่ธรรมชาติในแนวดิ่งเท่าใด', en: 'A 200 kg engine sits on 4 rubber mounts, each with k = 20,000 N/m (acting in parallel). What is its natural vertical frequency?' },
      choices: ['1.59 Hz', '20 Hz', '0.31 Hz', '3.18 Hz', NONE],
      answer: 3,
      explain: { th: 'ขนาน: `k_{รวม} = 4 × 20,000 = 80,000 N/m` แล้ว `f = (1/(2π))√(k/m) = (1/(2π))√(80,000/200) = 20/(2π) ≈ 3.18 Hz` (1.59 คือใช้ k ตัวเดียว, 20 คือ ω ในหน่วย rad/s)', en: 'In parallel: `k_total = 4 × 20,000 = 80,000 N/m`, so `f = (1/(2π))√(k/m) = (1/(2π))√(80,000/200) = 20/(2π) ≈ 3.18 Hz`. (1.59 uses one mount; 20 is ω in rad/s.)' },
      lesson: 'tang/physics/springs',
      calc: { got: () => Math.sqrt((4 * 20000) / 200) / (2 * Math.PI), want: 3.18, tol: 0.005 },
    },
    {
      id: 'q10',
      q: { th: 'คาบของลูกตุ้มอย่างง่าย (มุมแกว่งเล็ก) ขึ้นกับอะไร', en: 'What does the period of a simple pendulum (small swings) depend on?' },
      choices: [
        { th: 'มวลของลูกตุ้มและความยาวเชือก', en: 'The bob’s mass and the string length' },
        { th: 'แอมพลิจูดของการแกว่ง', en: 'The amplitude of the swing' },
        { th: 'มวลของลูกตุ้มอย่างเดียว', en: 'The bob’s mass only' },
        { th: 'ความยาวเชือกและความเร่งโน้มถ่วงเท่านั้น', en: 'Only the string length and the gravitational acceleration' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`T = 2π√(L/g)` ไม่มีมวลและแอมพลิจูดในสูตร (เมื่อมุมเล็ก) ขึ้นกับ L และ g เท่านั้น', en: '`T = 2π√(L/g)` contains neither the mass nor the amplitude (for small angles): only L and g.' },
      lesson: 'tang/physics/springs',
    },
    {
      id: 'q11',
      q: {
        th: 'มวล 0.50 kg บนสปริงตัวหนึ่งสั่นด้วยคาบ 1.2 s ถ้าเปลี่ยนเป็นมวล 2.0 kg บนสปริงตัวเดิม คาบเป็นเท่าใด',
        en: 'A 0.50 kg mass on a spring vibrates with a period of 1.2 s. With a 2.0 kg mass on the same spring, what is the period?',
      },
      choices: ['2.4 s', '4.8 s', '0.60 s', '1.7 s', NONE],
      answer: 0,
      explain: {
        th: '`T = 2π√(m/k)` สปริงเดิม `T ∝ √m` มวลเพิ่ม 4 เท่า คาบเพิ่ม `√4 = 2` เท่า: `1.2 × 2 = 2.4 s` (4.8 s คิดว่า T แปรตาม m, 0.60 s กลับสัดส่วน, 1.7 s คูณ √2)',
        en: '`T = 2π√(m/k)`, so for the same spring `T ∝ √m`. Four times the mass gives `√4 = 2` times the period: `1.2 × 2 = 2.4 s`. (4.8 s assumes T ∝ m; 0.60 s inverts it; 1.7 s multiplies by √2.)',
      },
      lesson: 'tang/physics/springs',
      calc: { got: () => 1.2 * Math.sqrt(2.0 / 0.5), want: 2.4, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: {
        th: 'นักเรียนใช้ลูกตุ้มยาว 0.80 m จับเวลาได้ 50 รอบในเวลา 90.0 s ค่า g ที่วัดได้เท่าใด',
        en: 'A student times a 0.80 m pendulum and finds 50 oscillations take 90.0 s. What value of g does this give?',
      },
      choices: ['9.75 m/s²', '2.44 m/s²', '39.0 m/s²', '17.5 m/s²', NONE],
      answer: 0,
      explain: {
        th: 'คาบ `T = 90.0/50 = 1.80 s` แล้ว `g = 4π²L/T² = 4π² × 0.80/1.80² = 31.58/3.24 ≈ 9.75 m/s²` (17.5 คือลืมยกกำลังสอง T, 39.0 คือใช้ T = 0.90 s ซึ่งเป็นการแกว่งข้างเดียว, 2.44 คือใช้ T = 3.6 s)',
        en: 'Period `T = 90.0/50 = 1.80 s`, so `g = 4π²L/T² = 4π² × 0.80/1.80² = 31.58/3.24 ≈ 9.75 m/s²`. (17.5 forgets to square T; 39.0 uses T = 0.90 s, a one-way swing; 2.44 uses T = 3.6 s.)',
      },
      lesson: 'tang/physics/springs',
      calc: { got: () => (4 * Math.PI ** 2 * 0.8) / (90 / 50) ** 2, want: 9.75, tol: 0.005 },
    },
  ],
};

export const mechanics2: Lesson[] = [energy, machines, momentum, circularMotion, rotation, springs];
