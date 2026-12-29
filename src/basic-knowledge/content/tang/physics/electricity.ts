import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g } from './groups';

// Tang · Physics · Electricity: Schaum's College Physics ch. 24–29, one lesson
// per chapter in book order. Explanations, examples and quiz questions are
// written fresh for this site; the book only sets what must be covered.
// Constants used throughout (stated in every question that needs them):
// k = 8.99 × 10⁹ N·m²/C², e = 1.60 × 10⁻¹⁹ C, ε₀ = 8.85 × 10⁻¹² F/m,
// mₑ = 9.11 × 10⁻³¹ kg, mₚ = 1.67 × 10⁻²⁷ kg, g = 9.8 m/s².
// The two 2025-paper items (Q27, Q37) come from the old "circuits" lesson and
// keep their printed numbers.

const k = 8.99e9;
const e = 1.6e-19;
const eps0 = 8.85e-12;
const me = 9.11e-31;
const mp = 1.67e-27;
const deg = (r: number) => (r * 180) / Math.PI;

// ─── Ch. 24 · Coulomb's law and electric fields ──────────────────────────────

const electricField: Lesson = {
  id: 'electric-field',
  title: { th: 'กฎของคูลอมบ์และสนามไฟฟ้า', en: "Coulomb's law and electric fields" },
  summary: {
    th: 'แรงระหว่างประจุ F = kq₁q₂/r² ผลของไดอิเล็กทริก ประจุเป็นจำนวนเท่าของ e การอนุรักษ์ประจุ ประจุทดสอบ สนามไฟฟ้า E = F/q เส้นแรงไฟฟ้า สนามของจุดประจุ E = kq/r² และการรวมแบบเวกเตอร์ (superposition)',
    en: "The force between charges F = kq₁q₂/r², the effect of a dielectric, charge in whole multiples of e, conservation of charge, the test charge, the electric field E = F/q, field lines, the field of a point charge E = kq/r², and vector superposition.",
  },
  minutes: 35,
  group: PHY.electricity,
  ref: SCHAUM(24),
  covers: [
    'S24:coulomb-s-law',
    'S24:charge-quantized',
    'S24:conservation-of-charge',
    'S24:test-charge-concept',
    'S24:electric-field',
    'S24:strength-of-the-electric-field',
    'S24:electric-field-due-to-a-point-charge',
    'S24:superposition-principle',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Electric charge (q)', th: 'ประจุไฟฟ้า', note: { th: 'หน่วยคูลอมบ์ (C) มีสองชนิด บวกและลบ', en: 'in coulombs (C); two kinds, positive and negative' } },
        { en: 'Point charge', th: 'จุดประจุ', note: { th: 'ประจุที่ขนาดเล็กมากเมื่อเทียบกับระยะห่าง', en: 'a charge whose size is tiny compared with the distances involved' } },
        { en: "Coulomb's law / electric (Coulomb) force", th: 'กฎของคูลอมบ์ / แรงไฟฟ้า' },
        { en: 'Coulomb constant (k)', th: 'ค่าคงที่ของคูลอมบ์', note: { th: '8.99 × 10⁹ N·m²/C²', en: '8.99 × 10⁹ N·m²/C²' } },
        { en: 'Permittivity of free space (ε₀)', th: 'สภาพยอมของสุญญากาศ', note: { th: '8.85 × 10⁻¹² C²/(N·m²)', en: '8.85 × 10⁻¹² C²/(N·m²)' } },
        { en: 'Dielectric constant (K)', th: 'ค่าคงที่ไดอิเล็กทริก', note: { th: 'สุญญากาศ 1, อากาศ ≈ 1, น้ำ ≈ 80', en: 'vacuum 1, air ≈ 1, water ≈ 80' } },
        { en: 'Quantum of charge / elementary charge (e)', th: 'ประจุมูลฐาน', note: { th: '1.60 × 10⁻¹⁹ C', en: '1.60 × 10⁻¹⁹ C' } },
        { en: 'Conservation of charge', th: 'กฎอนุรักษ์ประจุ' },
        { en: 'Test charge', th: 'ประจุทดสอบ' },
        { en: 'Electric field (E)', th: 'สนามไฟฟ้า', note: { th: 'หน่วย N/C = V/m เป็นเวกเตอร์', en: 'in N/C = V/m; a vector' } },
        { en: 'Electric field lines', th: 'เส้นแรงไฟฟ้า' },
        { en: 'Superposition principle', th: 'หลักการซ้อนทับ', note: { th: 'รวมแรง/สนามจากหลายประจุแบบเวกเตอร์', en: 'add forces/fields from several charges as vectors' } },
        { en: 'Attract / repel', th: 'ดูด / ผลัก' },
      ],
    },

    { kind: 'heading', text: { th: "1. กฎของคูลอมบ์ (Coulomb's law)", en: "1. Coulomb's law" } },
    {
      kind: 'text',
      body: {
        th: 'ประจุ **ชนิดเดียวกันผลักกัน ต่างชนิดดูดกัน** ขนาดของแรงระหว่างจุดประจุสองตัวในสุญญากาศ:\n\n- แปรตาม **ผลคูณของขนาดประจุ** ประจุตัวหนึ่งเพิ่มเป็น 2 เท่า แรงเพิ่มเป็น 2 เท่า\n- แปรผกผันกับ **กำลังสองของระยะห่าง** ระยะเพิ่มเป็น 2 เท่า แรงเหลือ 1/4 ระยะเพิ่ม 3 เท่า แรงเหลือ 1/9\n\nแรงที่ประจุทั้งสองกระทำต่อกัน **ขนาดเท่ากันและทิศตรงข้าม** เสมอ (กฎข้อ 3 ของนิวตัน) แม้ประจุตัวหนึ่งจะใหญ่กว่ามากก็ตาม ทิศของแรงอยู่ในแนวเส้นตรงที่เชื่อมประจุทั้งสอง\n\nเวลาคำนวณให้ใส่ **ขนาด** ของประจุ (ไม่ใส่เครื่องหมาย) ลงในสูตรเพื่อหาขนาดแรง แล้วตัดสินทิศ (ดูดหรือผลัก) จากชนิดของประจุ ใช้หน่วย SI เสมอ: ระยะเป็นเมตร ประจุเป็นคูลอมบ์ (μC = 10⁻⁶ C, nC = 10⁻⁹ C, pC = 10⁻¹² C)',
        en: 'Charges of the **same sign repel; opposite signs attract**. The size of the force between two point charges in vacuum:\n\n- is proportional to the **product of the charges**: double one charge and the force doubles;\n- falls off with the **square of the distance**: double the distance and the force drops to 1/4; triple it and it drops to 1/9.\n\nThe forces the two charges exert on each other are **equal in size and opposite in direction** (Newton’s third law), even if one charge is much bigger. Each force lies along the line joining the charges.\n\nPut the **magnitudes** of the charges (no signs) into the formula to get the size of the force, then decide its direction (attract or repel) from the signs. Always use SI: metres and coulombs (μC = 10⁻⁶ C, nC = 10⁻⁹ C, pC = 10⁻¹² C).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของคูลอมบ์ (ในสุญญากาศหรืออากาศ)', en: "Coulomb's law (vacuum or air)" },
      expr: 'F = k |q₁| |q₂| / r²      k = 1/(4πε₀) = 8.99 × 10⁹ N·m²/C²',
      vars: [
        { sym: 'F', meaning: { th: 'ขนาดของแรงไฟฟ้า (N)', en: 'size of the electric force (N)' } },
        { sym: 'q₁, q₂', meaning: { th: 'ประจุ (C)', en: 'the charges (C)' } },
        { sym: 'r', meaning: { th: 'ระยะห่างระหว่างประจุ (m) สำหรับทรงกลมใช้ระยะระหว่างจุดศูนย์กลาง', en: 'distance between the charges (m); for spheres, centre to centre' } },
        { sym: 'ε₀', meaning: { th: 'สภาพยอมของสุญญากาศ 8.85 × 10⁻¹² C²/(N·m²)', en: 'permittivity of free space, 8.85 × 10⁻¹² C²/(N·m²)' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**เมื่อประจุอยู่ในตัวกลาง (ไม่ใช่สุญญากาศ):** โมเลกุลของตัวกลางถูกเหนี่ยวนำให้เกิดประจุที่หันขั้วตรงข้ามมาล้อมประจุแต่ละตัว ทำให้แรงลดลง K เท่า โดย K คือ **ค่าคงที่ไดอิเล็กทริก (dielectric constant)** ของตัวกลาง เราเขียน `ε = Kε₀` เรียกว่า **สภาพยอม (permittivity)** ของวัสดุ สุญญากาศ K = 1 อากาศ K = 1.0006 (ถือเป็น 1 ได้) น้ำ K ≈ 80 ดังนั้นประจุคู่เดิมในน้ำออกแรงต่อกันเพียง 1/80 ของในอากาศ ถ้าต้องการแรงเท่าเดิมในน้ำ ประจุแต่ละตัวต้องโตขึ้น √80 เท่า\n\n**ทรงกลมที่มีประจุสม่ำเสมอ** ออกแรงเหมือนประจุทั้งหมดรวมอยู่ที่จุดศูนย์กลาง ใช้ r = ระยะระหว่างจุดศูนย์กลาง (ต้องมากกว่าผลรวมรัศมี)\n\n**แรงไฟฟ้าเทียบกับแรงโน้มถ่วง:** ทั้งสองแรงแปรตาม 1/r² อัตราส่วนจึงไม่ขึ้นกับระยะ: `F_E/F_G = kq₁q₂/(Gm₁m₂)` สำหรับอิเล็กตรอนสองตัว แรงไฟฟ้ามากกว่าแรงโน้มถ่วงราว 4 × 10⁴² เท่า (G = 6.67 × 10⁻¹¹ N·m²/kg²) ในโจทย์อนุภาคมีประจุจึงตัดแรงโน้มถ่วงระหว่างอนุภาคทิ้งได้\n\n**แรงไฟฟ้าเป็นแรงสู่ศูนย์กลาง (centripetal force):** ในแบบจำลองอะตอมของบอร์ (Bohr model) อิเล็กตรอนโคจรเป็นวงกลมรอบโปรตอนได้เพราะแรงดูดคูลอมบ์ทำหน้าที่เป็นแรงสู่ศูนย์กลาง: `ke²/r² = mv²/r` จึงได้อัตราเร็ว `v = √(ke²/(m r))`',
        en: '**In a material (not vacuum):** the molecules of the medium are polarised, so charges of the opposite sign gather around each charge and the force drops by a factor K, the **dielectric constant** of the medium. We write `ε = Kε₀`, the **permittivity** of the material. Vacuum K = 1, air K = 1.0006 (take it as 1), water K ≈ 80, so the same pair of charges pull on each other with only 1/80 of the force in air. To get the same force in water, each charge must be √80 times bigger.\n\n**Uniformly charged spheres** act as if all their charge sat at the centre; use r = centre-to-centre distance (which must exceed the sum of the radii).\n\n**Electric versus gravitational force:** both go as 1/r², so their ratio does not depend on distance: `F_E/F_G = kq₁q₂/(Gm₁m₂)`. For two electrons the electric force is about 4 × 10⁴² times the gravitational one (G = 6.67 × 10⁻¹¹ N·m²/kg²), so gravity between charged particles can be ignored.\n\n**The electric force as a centripetal force:** in the Bohr model an electron circles a proton because the Coulomb attraction supplies the centripetal force: `ke²/r² = mv²/r`, which gives the orbital speed `v = √(ke²/(m r))`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แรงในตัวกลางที่มีค่าคงที่ไดอิเล็กทริก K', en: 'Force in a medium of dielectric constant K' },
      expr: 'F = (1/(4πε)) |q₁q₂| / r² = (k/K) |q₁q₂| / r²      ε = Kε₀',
      vars: [
        { sym: 'K', meaning: { th: 'ค่าคงที่ไดอิเล็กทริก (ไม่มีหน่วย) แรงลดลง K เท่า', en: 'dielectric constant (no unit); the force is K times smaller' } },
        { sym: 'ε', meaning: { th: 'สภาพยอมของวัสดุ', en: 'permittivity of the material' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-coulomb',
      params: { q1: 4, q2: -6, r: 30 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อแรก (+4.0 μC กับ −6.0 μC ห่าง 30 cm) หัวลูกศรบนเส้นแรงไฟฟ้าบอกทิศสนามไฟฟ้า ลองเปลี่ยนเครื่องหมายประจุให้เหมือนกันแล้วดูแรงเปลี่ยนจากดูดเป็นผลัก และลองเพิ่มระยะเป็น 2 เท่า แรงเหลือ 1/4',
        en: 'It starts at the first example (+4.0 μC and −6.0 μC, 30 cm apart). The arrowheads on the field lines show the field direction. Give the charges the same sign and watch attraction turn into repulsion; double the distance and the force drops to 1/4.',
      },
    },

    { kind: 'heading', text: { th: '2. ประจุมีค่าเป็นจำนวนเท่า (Charge is quantized)', en: '2. Charge is quantized' } },
    {
      kind: 'text',
      body: {
        th: 'ประจุที่เล็กที่สุดที่แยกออกมาวัดได้คือ **ประจุมูลฐาน e = 1.60 × 10⁻¹⁹ C** อิเล็กตรอนมีประจุ −e โปรตอนมีประจุ +e ประจุอิสระทุกก้อนเป็น **จำนวนเต็มเท่าของ e** เสมอ (`q = ne`) วัตถุจะมีประจุ 2.5e ไม่ได้\n\nควาร์ก (quark) มีประจุ ±e/3 หรือ ±2e/3 แต่ไม่เคยพบอยู่เดี่ยว ๆ อยู่รวมกันในอนุภาคที่มีประจุรวมเป็นจำนวนเต็มเท่าของ e เสมอ\n\nเพราะ e เล็กมาก ประจุ 1 C จึงเท่ากับอิเล็กตรอนถึง `1/(1.60 × 10⁻¹⁹) = 6.25 × 10¹⁸` ตัว วัตถุที่มีประจุลบคือวัตถุที่มีอิเล็กตรอน **เกิน** วัตถุที่มีประจุบวกคือวัตถุที่ **ขาด** อิเล็กตรอน (โปรตอนไม่ได้ย้ายไปไหน)',
        en: 'The smallest charge that can be isolated and measured is the **elementary charge e = 1.60 × 10⁻¹⁹ C**. An electron carries −e and a proton +e. Every free charge is a **whole-number multiple of e** (`q = ne`): nothing carries 2.5e.\n\nQuarks carry ±e/3 or ±2e/3, but they are never found alone; they only exist bound in particles whose total charge is a whole multiple of e.\n\nBecause e is so small, 1 C is `1/(1.60 × 10⁻¹⁹) = 6.25 × 10¹⁸` electrons’ worth of charge. A negatively charged object has a **surplus** of electrons; a positively charged one has a **shortage** of electrons (the protons do not move).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ประจุเป็นจำนวนเท่าของ e', en: 'Charge comes in multiples of e' },
      expr: 'q = n e      n = q / e      e = 1.60 × 10⁻¹⁹ C',
      vars: [
        { sym: 'n', meaning: { th: 'จำนวนอิเล็กตรอนที่เกินหรือขาด (จำนวนเต็ม)', en: 'number of electrons gained or lost (a whole number)' } },
        { sym: 'mₑ', meaning: { th: 'มวลอิเล็กตรอน 9.11 × 10⁻³¹ kg (ใช้หามวลรวมของอิเล็กตรอน n ตัว = n·mₑ)', en: 'electron mass 9.11 × 10⁻³¹ kg (the mass of n electrons is n·mₑ)' } },
      ],
    },

    { kind: 'heading', text: { th: '3. การอนุรักษ์ประจุ (Conservation of charge)', en: '3. Conservation of charge' } },
    {
      kind: 'text',
      body: {
        th: '**ผลรวมเชิงพีชคณิตของประจุทั้งหมดคงที่เสมอ** ประจุไม่เกิดขึ้นเองและไม่หายไปเฉย ๆ เมื่อเกิดอนุภาคประจุ +e ขึ้นที่ใด จะเกิดอนุภาค −e ขึ้นใกล้ ๆ พร้อมกันเสมอ (เช่น การเกิดคู่อิเล็กตรอน–โพซิตรอน) และเมื่อ +e หายไป −e ก็หายไปด้วย\n\nในชีวิตจริง การ "ทำให้มีประจุ" คือการ **ย้ายอิเล็กตรอน** จากวัตถุหนึ่งไปอีกวัตถุหนึ่ง เช่น ถูแท่งพลาสติกกับผ้า ประจุที่วัตถุหนึ่งได้ = ประจุที่อีกวัตถุเสีย\n\n**ทรงกลมโลหะเหมือนกันสองลูกแตะกัน** ประจุรวมแบ่งกันเท่า ๆ กัน: `q′ = (q₁ + q₂)/2` (คิดเครื่องหมายด้วย) เช่น +12 nC แตะกับ −4 nC ได้ลูกละ +4 nC ถ้าก่อนแตะดูดกัน หลังแตะอาจกลายเป็นผลักกันได้\n\n**ในการบิน:** ผิวเครื่องบินสะสมประจุจากการเสียดสีกับอากาศ ฝน หิมะ และฝุ่น (precipitation static) ซึ่งรบกวนวิทยุ ปลายปีกและหางจึงติด **static wick (static discharger)** ปล่อยประจุออกสู่อากาศทีละน้อย และตอนเติมน้ำมันต้องต่อสาย **bonding/grounding** ให้ศักย์เท่ากันก่อน เพื่อไม่ให้เกิดประกายไฟ',
        en: '**The algebraic sum of all charges never changes.** Charge is not created or destroyed on its own: whenever a particle of charge +e appears, a particle of −e appears beside it (e.g. electron–positron pair creation), and when +e disappears, −e disappears too.\n\nIn everyday life, "charging" an object means **moving electrons** from one object to another, e.g. rubbing a plastic rod with cloth. The charge one object gains equals the charge the other loses.\n\n**Two identical metal spheres touched together** share their total charge equally: `q′ = (q₁ + q₂)/2` (keep the signs). +12 nC touching −4 nC leaves +4 nC on each. A pair that attracted before touching may repel afterwards.\n\n**In aviation:** an aircraft skin picks up charge from friction with air, rain, snow and dust (precipitation static), which disturbs the radios. **Static wicks (static dischargers)** on the wing tips and tail bleed the charge into the air, and before refuelling a **bonding/grounding** lead brings the aircraft and the truck to the same potential so no spark can jump.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทรงกลมตัวนำเหมือนกันแตะกันแล้วแยก', en: 'Identical conducting spheres touched and separated' },
      expr: 'q₁′ = q₂′ = (q₁ + q₂) / 2',
      vars: [{ sym: 'q₁ + q₂', meaning: { th: 'ประจุรวมก่อนแตะ (คิดเครื่องหมาย) คงที่ตามกฎอนุรักษ์ประจุ', en: 'total charge before touching (with signs); conserved' } }],
    },

    { kind: 'heading', text: { th: '4. แนวคิดประจุทดสอบ (Test-charge concept)', en: '4. The test-charge concept' } },
    {
      kind: 'text',
      body: {
        th: '**ประจุทดสอบ** คือประจุบวกที่เล็กมากทั้งขนาดประจุและขนาดตัว ใช้ "สำรวจ" ว่าที่จุดหนึ่งมีแรงไฟฟ้าเท่าใด โดยถือว่ามันเล็กจนไม่ไปรบกวนการจัดเรียงของประจุอื่นที่สร้างสนาม (ไม่ทำให้ประจุบนตัวนำรอบ ๆ ขยับ) ผลที่วัดได้จึงเป็นสมบัติของ "ที่ตรงนั้น" ไม่ใช่ของประจุทดสอบ',
        en: 'A **test charge** is a positive charge so small, in both charge and size, that it does not disturb the charges that create the field (it does not make the charges on nearby conductors move). We use it to "probe" the electric force at a point. What it measures is then a property of that place, not of the test charge.',
      },
    },

    { kind: 'heading', text: { th: '5. สนามไฟฟ้า (Electric field)', en: '5. The electric field' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าวางประจุทดสอบที่จุดใดแล้วมันถูกแรงไฟฟ้า แปลว่าที่จุดนั้นมี **สนามไฟฟ้า** ทิศของสนามไฟฟ้าคือ **ทิศของแรงที่กระทำต่อประจุทดสอบบวก**\n\nเราวาดสนามด้วย **เส้นแรงไฟฟ้า (field lines)** ซึ่งมีกติกา:\n\n- เส้นแรง **พุ่งออกจากประจุบวก และพุ่งเข้าหาประจุลบ** (ประจุบวกผลักประจุทดสอบบวกออกไป ประจุลบดูดเข้ามา)\n- เส้นสัมผัสของเส้นแรงที่จุดใดคือทิศของสนามที่จุดนั้น\n- บริเวณที่เส้นแรง **หนาแน่น สนามแรง** บริเวณที่เส้นห่าง สนามอ่อน\n- เส้นแรงไม่ตัดกัน (เพราะที่จุดหนึ่งสนามมีทิศเดียว)\n- ระหว่างแผ่นโลหะขนานที่มีประจุตรงข้ามกัน เส้นแรงขนานและห่างเท่ากัน คือ **สนามสม่ำเสมอ (uniform field)** ชี้จากแผ่นบวกไปแผ่นลบ',
        en: 'If a test charge placed at a point feels an electric force, an **electric field** exists there. The direction of the field is **the direction of the force on a positive test charge**.\n\nWe draw fields with **field lines**, which follow these rules:\n\n- Lines **leave positive charges and enter negative charges** (a positive charge pushes a positive test charge away; a negative one pulls it in).\n- The tangent to a line at a point gives the field direction there.\n- Where the lines are **crowded, the field is strong**; where they are spread out, it is weak.\n- Field lines never cross (the field has only one direction at a point).\n- Between two oppositely charged parallel plates, the lines are parallel and evenly spaced: a **uniform field**, pointing from the positive plate to the negative plate.',
      },
    },

    { kind: 'heading', text: { th: '6. ความเข้มสนามไฟฟ้า (Strength of the electric field)', en: '6. The strength of the electric field' } },
    {
      kind: 'text',
      body: {
        th: '**ความเข้มสนามไฟฟ้า E** ที่จุดหนึ่ง = แรงที่กระทำต่อประจุทดสอบบวก **ต่อหนึ่งหน่วยประจุ** จึงเป็นเวกเตอร์ หน่วย N/C ซึ่งเท่ากับ V/m (บทถัดไป)\n\nเมื่อรู้ E แล้ว ประจุ q ใด ๆ ที่วางลงตรงนั้นจะถูกแรง `F = qE`\n\n- q เป็นบวก: แรงไปทาง **เดียวกับ** E\n- q เป็นลบ (เช่น อิเล็กตรอน): แรงไป **ทางตรงข้าม** กับ E\n\nE ไม่ขึ้นกับประจุที่นำมาวาง วางประจุใหญ่ขึ้น 2 เท่า แรงเพิ่ม 2 เท่า แต่ E = F/q เท่าเดิม\n\n**อนุภาคในสนามสม่ำเสมอ:** แรงคงที่ `F = qE` ทำให้ความเร่งคงที่ `a = qE/m` ใช้สมการการเคลื่อนที่แนวตรงได้เลย ถ้ายิงอนุภาคเข้าไปตั้งฉากกับสนาม มันจะโค้งเป็นพาราโบลาเหมือนวัตถุถูกขว้างในแนวราบ (ความเร็วแนวขนานแผ่นคงที่) แรงโน้มถ่วงของอิเล็กตรอนหรือโปรตอนเล็กมากจนตัดทิ้งได้ เช่น อิเล็กตรอนในสนามเพียง 500 N/C มีความเร่งราว 10¹⁴ m/s² มากกว่า g หลายล้านล้านเท่า แต่ถ้าเป็นหยดน้ำมันหรือลูกบอลเล็ก ๆ ต้องคิด mg ด้วย เช่น ลูกบอลแขวนด้วยด้ายในสนามแนวดิ่ง แรงตึงด้าย `T = mg ± qE` และในสนามแนวราบ ด้ายเอียงทำมุม θ กับแนวดิ่ง โดย `tanθ = qE/mg`',
        en: 'The **electric field strength E** at a point is the force on a positive test charge **per unit charge**, so it is a vector, measured in N/C, which is the same as V/m (next chapter).\n\nOnce E is known, any charge q placed there feels `F = qE`:\n\n- q positive: the force is **along** E;\n- q negative (e.g. an electron): the force is **opposite** to E.\n\nE does not depend on the charge placed there: double the charge and the force doubles, but E = F/q stays the same.\n\n**Particles in a uniform field:** the constant force `F = qE` gives a constant acceleration `a = qE/m`, so the ordinary straight-line motion equations apply. Fire a particle in at right angles to the field and it curves along a parabola, just like a ball thrown horizontally (its velocity along the plates stays constant). Gravity on an electron or proton is negligible: even in a field of only 500 N/C an electron accelerates at about 10¹⁴ m/s², trillions of times g. For an oil drop or a small ball, though, include mg: a ball hanging on a thread in a vertical field has tension `T = mg ± qE`, and in a horizontal field the thread tilts at θ from the vertical with `tanθ = qE/mg`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'นิยามสนามไฟฟ้าและแรงต่อประจุในสนาม', en: 'Field definition and the force on a charge in a field' },
      expr: 'E = F / q      F = q E      a = q E / m',
      vars: [
        { sym: 'E', meaning: { th: 'ความเข้มสนามไฟฟ้า (N/C = V/m)', en: 'electric field strength (N/C = V/m)' } },
        { sym: 'q', meaning: { th: 'ประจุที่วางในสนาม (C) ถ้าลบ แรงสวนทาง E', en: 'charge placed in the field (C); if negative, F is opposite to E' } },
        { sym: 'a', meaning: { th: 'ความเร่งของอนุภาคมวล m (kg) ในสนามสม่ำเสมอ (m/s²)', en: 'acceleration of a particle of mass m (kg) in a uniform field (m/s²)' } },
      ],
    },

    { kind: 'heading', text: { th: '7. สนามไฟฟ้าของจุดประจุ (Electric field due to a point charge)', en: '7. Electric field due to a point charge' } },
    {
      kind: 'text',
      body: {
        th: 'วางประจุทดสอบ q′ ห่างจากจุดประจุ q เป็นระยะ r กฎของคูลอมบ์ให้แรง `F = kqq′/r²` หารด้วย q′ ได้สนามของ q เอง: `E = kq/r²` ซึ่งไม่มี q′ เหลืออยู่ ยืนยันว่าสนามเป็นสมบัติของประจุต้นกำเนิดและตำแหน่ง\n\n- q เป็นบวก: E ชี้ **ออกจาก** q ในแนวรัศมี\n- q เป็นลบ: E ชี้ **เข้าหา** q\n- สนามลดลงตามกำลังสองของระยะ ไกลขึ้น 2 เท่า E เหลือ 1/4\n- ใช้ได้กับจุดที่อยู่ **นอก** ทรงกลมที่มีประจุสม่ำเสมอด้วย (คิดเหมือนประจุอยู่ที่จุดศูนย์กลาง)',
        en: 'Put a test charge q′ a distance r from a point charge q. Coulomb’s law gives `F = kqq′/r²`; dividing by q′ gives the field of q itself, `E = kq/r²`. No q′ is left, which confirms the field belongs to the source charge and the position.\n\n- q positive: E points radially **away from** q.\n- q negative: E points **toward** q.\n- The field falls with the square of the distance: twice as far, 1/4 the field.\n- It also holds at points **outside** a uniformly charged sphere (treat the charge as sitting at the centre).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สนามไฟฟ้าของจุดประจุ', en: 'Field of a point charge' },
      expr: 'E = k |q| / r² = (1/(4πε₀)) |q| / r²',
      vars: [
        { sym: 'r', meaning: { th: 'ระยะจากประจุถึงจุดที่สนใจ (m)', en: 'distance from the charge to the point (m)' } },
        { sym: 'ทิศ / direction', meaning: { th: 'ออกจากประจุบวก เข้าหาประจุลบ', en: 'away from a positive charge, toward a negative one' } },
      ],
    },

    { kind: 'heading', text: { th: '8. หลักการซ้อนทับ (Superposition principle)', en: '8. The superposition principle' } },
    {
      kind: 'text',
      body: {
        th: 'แรงที่ประจุตัวหนึ่งได้รับจากประจุหลายตัว = **ผลรวมแบบเวกเตอร์** ของแรงจากแต่ละตัว (คิดทีละคู่เหมือนตัวอื่นไม่มีอยู่) สนามไฟฟ้าที่จุดหนึ่งจากหลายประจุก็รวมแบบเวกเตอร์เช่นกัน\n\nขั้นตอนที่ใช้ได้ทุกข้อ:\n\n- หาขนาดแรง/สนามจากแต่ละประจุด้วย |q| (ไม่ใส่เครื่องหมาย)\n- วาดลูกศรทิศของแต่ละตัวจากรูป (ดูด/ผลัก หรือ ออก/เข้า)\n- ถ้าอยู่ในแนวเดียวกัน บวกหรือลบกันตามทิศ ถ้าทำมุมกัน แตกเป็นองค์ประกอบ x, y แล้วรวม: `R = √(R_x² + R_y²)` และ `tanθ = R_y/R_x`\n\n**จุดที่สนามหรือแรงสุทธิเป็นศูนย์** (บนเส้นที่ผ่านประจุสองตัว):\n\n- ประจุ **ชนิดเดียวกัน**: จุดนั้นอยู่ **ระหว่าง** ประจุ ค่อนไปทาง **ประจุที่เล็กกว่า**\n- ประจุ **ต่างชนิด**: จุดนั้นอยู่ **นอก** ช่วงระหว่างประจุ ด้านของ **ประจุที่ขนาดเล็กกว่า** (ระหว่างประจุต่างชนิด สนามสองตัวชี้ทางเดียวกันจึงบวกกัน ไม่มีทางเป็นศูนย์)\n- ตั้งสมการ `k|q₁|/x² = k|q₂|/(d ± x)²` แล้วถอดรากทั้งสองข้างจะง่ายกว่าแก้สมการกำลังสอง ถ้าแก้ได้สองคำตอบ ต้องเช็กว่าคำตอบไหนสนามหักล้างกันจริง\n\n**ความสมมาตร:** ประจุเท่ากันที่มุมทั้งสี่ของสี่เหลี่ยมจัตุรัส สนามที่จุดศูนย์กลางเป็นศูนย์ แต่ประจุ + + − − เรียงกัน สนามที่ศูนย์กลางไม่เป็นศูนย์',
        en: 'The force on a charge from several others is the **vector sum** of the forces from each one (take each pair as if the others were not there). The field at a point due to several charges also adds as vectors.\n\nA method that works every time:\n\n- Find the size of each force/field using |q| (no signs).\n- Draw each arrow’s direction from the diagram (attract/repel, or away/toward).\n- If they lie on one line, add or subtract by direction; if they are at angles, split into x and y components and add: `R = √(R_x² + R_y²)`, `tanθ = R_y/R_x`.\n\n**Where the net field or force is zero** (on the line through two charges):\n\n- **Same-sign** charges: the point is **between** them, closer to the **smaller** charge.\n- **Opposite-sign** charges: the point is **outside** the gap, on the side of the **smaller-magnitude** charge. (Between opposite charges the two fields point the same way and add, so they can never cancel there.)\n- Set `k|q₁|/x² = k|q₂|/(d ± x)²`; taking square roots of both sides is easier than solving a quadratic. If you get two roots, check which one really cancels.\n\n**Symmetry:** equal charges on all four corners of a square give zero field at the centre, but a + + − − arrangement does not.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'รวมเวกเตอร์ด้วยองค์ประกอบ', en: 'Adding vectors by components' },
      expr: 'R_x = ΣF_x   R_y = ΣF_y      R = √(R_x² + R_y²)      tanθ = R_y / R_x',
      vars: [{ sym: 'F', meaning: { th: 'แรงหรือสนามจากแต่ละประจุ (คิดทีละตัว)', en: 'force or field from each charge (one at a time)' } }],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'จุดประจุ +4.0 μC และ −6.0 μC วางห่างกัน 30 cm ในอากาศ แรงระหว่างประจุทั้งสองมีขนาดและลักษณะอย่างไร (k = 8.99 × 10⁹ N·m²/C²)',
        en: 'Point charges of +4.0 μC and −6.0 μC are 30 cm apart in air. What are the size and nature of the force between them? (k = 8.99 × 10⁹ N·m²/C²)',
      },
      choices: [
        { th: '0.719 N ดูดกัน', en: '0.719 N, attraction' },
        { th: '2.40 N ผลักกัน', en: '2.40 N, repulsion' },
        { th: '2.40 N ดูดกัน', en: '2.40 N, attraction' },
        { th: '7.19 N ดูดกัน', en: '7.19 N, attraction' },
        NONE,
      ],
      answer: 2,
      steps: [
        { th: 'แปลงหน่วย: `q₁ = 4.0 × 10⁻⁶ C`, `q₂ = 6.0 × 10⁻⁶ C` (ใช้ขนาด), `r = 0.30 m`', en: 'Convert: `q₁ = 4.0 × 10⁻⁶ C`, `q₂ = 6.0 × 10⁻⁶ C` (magnitudes), `r = 0.30 m`.' },
        { th: '`F = k|q₁q₂|/r² = 8.99 × 10⁹ × (4.0 × 10⁻⁶)(6.0 × 10⁻⁶) / 0.30²`', en: '`F = k|q₁q₂|/r² = 8.99 × 10⁹ × (4.0 × 10⁻⁶)(6.0 × 10⁻⁶) / 0.30²`' },
        { th: '`= 0.216 / 0.090 = 2.40 N`', en: '`= 0.216 / 0.090 = 2.40 N`' },
        { th: 'ประจุต่างชนิดจึง **ดูดกัน** ตอบ C (0.719 N คือลืมยกกำลังสองระยะ)', en: 'Opposite signs, so they **attract**. Answer C. (0.719 N forgets to square r.)' },
      ],
      calc: { got: () => (k * 4e-6 * 6e-6) / 0.3 ** 2, want: 2.4, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องบินบินผ่านหิมะแห้ง ผิวลำตัวได้ประจุสุทธิ −8.0 μC ผิวเครื่องบินมีอิเล็กตรอนเกินอยู่กี่ตัว (e = 1.60 × 10⁻¹⁹ C)',
        en: 'Flying through dry snow, an aircraft skin picks up a net charge of −8.0 μC. How many extra electrons does it carry? (e = 1.60 × 10⁻¹⁹ C)',
      },
      choices: ['1.3 × 10⁻²⁴', '5.0 × 10¹⁰', '5.0 × 10¹⁶', '5.0 × 10¹³', NONE],
      answer: 3,
      steps: [
        { th: 'ประจุลบแปลว่ามีอิเล็กตรอนเกิน จำนวน `n = |q|/e`', en: 'A negative charge means surplus electrons: `n = |q|/e`.' },
        { th: '`n = 8.0 × 10⁻⁶ / 1.60 × 10⁻¹⁹ = 5.0 × 10¹³` ตัว ตอบ D', en: '`n = 8.0 × 10⁻⁶ / 1.60 × 10⁻¹⁹ = 5.0 × 10¹³` electrons. Answer D.' },
        { th: '1.3 × 10⁻²⁴ คือเอาไปคูณแทนหาร 5.0 × 10¹⁰ คือแปลง μ เป็น 10⁻⁹ ผิด และ 5.0 × 10¹⁶ คือแปลง μ เป็น 10⁻³ ผิด', en: '1.3 × 10⁻²⁴ multiplies instead of dividing; 5.0 × 10¹⁰ takes μ as 10⁻⁹; 5.0 × 10¹⁶ takes μ as 10⁻³.' },
      ],
      calc: { got: () => 8e-6 / e / 1e13, want: 5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ทรงกลมโลหะเล็กเหมือนกันสองลูกมีประจุ +7.0 nC และ −3.0 nC วางห่างกัน 5.0 cm นำมาแตะกันแล้วแยกกลับไปที่ระยะเดิม แรงระหว่างทรงกลมตอนนี้เป็นเท่าใด (k = 8.99 × 10⁹ N·m²/C²)',
        en: 'Two identical small metal spheres carry +7.0 nC and −3.0 nC, 5.0 cm apart. They are touched together and returned to the same separation. What is the force between them now? (k = 8.99 × 10⁹ N·m²/C²)',
      },
      choices: [
        { th: '7.55 × 10⁻⁵ N ดูดกัน', en: '7.55 × 10⁻⁵ N, attraction' },
        { th: '1.44 × 10⁻⁵ N ผลักกัน', en: '1.44 × 10⁻⁵ N, repulsion' },
        { th: '1.44 × 10⁻⁵ N ดูดกัน', en: '1.44 × 10⁻⁵ N, attraction' },
        { th: '8.99 × 10⁻⁵ N ผลักกัน', en: '8.99 × 10⁻⁵ N, repulsion' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: 'ประจุรวม `+7.0 + (−3.0) = +4.0 nC` แตะกันแล้วแบ่งเท่ากัน ลูกละ `+2.0 nC`', en: 'Total charge `+7.0 + (−3.0) = +4.0 nC`, shared equally: `+2.0 nC` each.' },
        { th: '`F = 8.99 × 10⁹ × (2.0 × 10⁻⁹)² / 0.050² = 3.6 × 10⁻⁸ / 0.0025 = 1.44 × 10⁻⁵ N`', en: '`F = 8.99 × 10⁹ × (2.0 × 10⁻⁹)² / 0.050² = 3.6 × 10⁻⁸ / 0.0025 = 1.44 × 10⁻⁵ N`' },
        { th: 'ประจุบวกทั้งคู่จึง **ผลักกัน** ตอบ B (7.55 × 10⁻⁵ N ดูดกัน คือแรงก่อนแตะ 8.99 × 10⁻⁵ N คือเอาขนาด 7 กับ 3 มาบวกกันโดยไม่คิดเครื่องหมาย ได้ลูกละ 5 nC)', en: 'Both positive, so they **repel**. Answer B. (7.55 × 10⁻⁵ N attraction is the force before touching; 8.99 × 10⁻⁵ N adds 7 and 3 ignoring the sign, giving 5 nC each.)' },
      ],
      calc: { got: () => (k * 2e-9 * 2e-9) / 0.05 ** 2 / 1e-5, want: 1.44, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ประจุ +2.0 nC และ −7.0 nC อยู่ห่างกัน 20 cm สนามไฟฟ้าที่จุดกึ่งกลางระหว่างประจุทั้งสองมีขนาดและทิศใด (k = 8.99 × 10⁹ N·m²/C²)',
        en: 'Charges of +2.0 nC and −7.0 nC are 20 cm apart. What are the size and direction of the electric field at the midpoint between them? (k = 8.99 × 10⁹ N·m²/C²)',
      },
      choices: [
        { th: '8.09 × 10³ N/C ชี้ไปทางประจุ −7.0 nC', en: '8.09 × 10³ N/C, toward the −7.0 nC charge' },
        { th: '4.50 × 10³ N/C ชี้ไปทางประจุ −7.0 nC', en: '4.50 × 10³ N/C, toward the −7.0 nC charge' },
        { th: '8.09 × 10³ N/C ชี้ไปทางประจุ +2.0 nC', en: '8.09 × 10³ N/C, toward the +2.0 nC charge' },
        { th: '2.02 × 10³ N/C ชี้ไปทางประจุ −7.0 nC', en: '2.02 × 10³ N/C, toward the −7.0 nC charge' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: 'จุดกึ่งกลางห่างจากแต่ละประจุ `r = 0.10 m`', en: 'The midpoint is `r = 0.10 m` from each charge.' },
        { th: 'สนามจาก +2.0 nC ชี้ **ออก** จากมัน คือไปทางประจุลบ สนามจาก −7.0 nC ชี้ **เข้าหา** มัน คือไปทางประจุลบเหมือนกัน สองตัวจึง **บวกกัน**', en: 'The field of +2.0 nC points **away** from it, toward the negative charge; the field of −7.0 nC points **toward** it, the same way. So they **add**.' },
        { th: '`E = k(2.0 + 7.0) × 10⁻⁹ / 0.10² = 8.99 × 10⁹ × 9.0 × 10⁻⁹ / 0.010 = 8.09 × 10³ N/C` ชี้ไปทางประจุ −7.0 nC ตอบ A', en: '`E = k(2.0 + 7.0) × 10⁻⁹ / 0.10² = 8.99 × 10⁹ × 9.0 × 10⁻⁹ / 0.010 = 8.09 × 10³ N/C` toward the −7.0 nC charge. Answer A.' },
        { th: '4.50 × 10³ คือเอาสนามมาลบกันผิด 2.02 × 10³ คือใช้ระยะ 20 cm แทน 10 cm', en: '4.50 × 10³ wrongly subtracts the fields; 2.02 × 10³ uses 20 cm instead of 10 cm.' },
      ],
      calc: { got: () => (k * 9e-9) / 0.1 ** 2 / 1e3, want: 8.09, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ประจุ +4.0 μC อยู่ที่ x = 0 และประจุ +9.0 μC อยู่ที่ x = 1.0 m สนามไฟฟ้าสุทธิเป็นศูนย์ที่ตำแหน่งใดบนแกน x',
        en: 'A +4.0 μC charge is at x = 0 and a +9.0 μC charge is at x = 1.0 m. Where on the x-axis is the net electric field zero?',
      },
      choices: ['x = 0.60 m', 'x = 0.40 m', 'x = 0.31 m', 'x = −0.80 m', NONE],
      answer: 1,
      steps: [
        { th: 'ประจุชนิดเดียวกัน จุดที่สนามหักล้างอยู่ **ระหว่าง** ประจุ ค่อนไปทางประจุที่เล็กกว่า (+4.0 μC)', en: 'Same-sign charges: the cancelling point is **between** them, nearer the smaller one (+4.0 μC).' },
        { th: 'ให้จุดนั้นอยู่ที่ x: `k(4.0)/x² = k(9.0)/(1.0 − x)²` ถอดรากทั้งสองข้าง: `2/x = 3/(1.0 − x)`', en: 'Let the point be at x: `k(4.0)/x² = k(9.0)/(1.0 − x)²`. Square-root both sides: `2/x = 3/(1.0 − x)`.' },
        { th: '`2(1.0 − x) = 3x` → `x = 0.40 m` ตอบ B', en: '`2(1.0 − x) = 3x` → `x = 0.40 m`. Answer B.' },
        { th: '0.31 m คือใช้อัตราส่วน 4 : 9 ตรง ๆ โดยลืมว่าสนามแปรตาม 1/r² และ 0.60 m คือสลับไปใกล้ประจุใหญ่', en: '0.31 m uses the ratio 4 : 9 directly, forgetting the 1/r²; 0.60 m puts it near the bigger charge.' },
      ],
      calc: { got: () => (Math.sqrt(4) / (Math.sqrt(4) + Math.sqrt(9))) * 1.0, want: 0.4 },
    },
    {
      kind: 'example',
      q: {
        th: 'ประจุสามตัวอยู่ที่มุมของสามเหลี่ยมด้านเท่ายาวด้านละ 30 cm: +3.0 μC ที่ยอดบน, +2.0 μC ที่มุมล่างซ้าย และ −2.0 μC ที่มุมล่างขวา แรงลัพธ์ที่กระทำต่อประจุ +3.0 μC มีขนาดและทิศใด (k = 8.99 × 10⁹ N·m²/C²)',
        en: 'Three charges sit at the corners of an equilateral triangle of side 30 cm: +3.0 μC at the top, +2.0 μC at the bottom left and −2.0 μC at the bottom right. What are the size and direction of the net force on the +3.0 μC charge? (k = 8.99 × 10⁹ N·m²/C²)',
      },
      choices: [
        { th: '1.20 N ขนานกับฐาน ชี้ไปทางด้านประจุ −2.0 μC', en: '1.20 N, parallel to the base, toward the −2.0 μC side' },
        { th: 'ศูนย์ (แรงหักล้างกันพอดี)', en: 'Zero (the forces cancel)' },
        { th: '1.04 N ชี้ตรงขึ้น ออกจากฐาน', en: '1.04 N, straight up, away from the base' },
        { th: '0.599 N ขนานกับฐาน ชี้ไปทางด้านประจุ −2.0 μC', en: '0.599 N, parallel to the base, toward the −2.0 μC side' },
        NONE,
      ],
      answer: 3,
      steps: [
        { th: 'ขนาดแรงจากแต่ละตัว (ระยะ 0.30 m เท่ากัน): `F = 8.99 × 10⁹ × (3.0 × 10⁻⁶)(2.0 × 10⁻⁶)/0.30² = 0.599 N`', en: 'Size of each force (both 0.30 m away): `F = 8.99 × 10⁹ × (3.0 × 10⁻⁶)(2.0 × 10⁻⁶)/0.30² = 0.599 N`.' },
        { th: 'ทิศ: +2.0 μC **ผลัก** ประจุบนออกไปตามแนวด้านซ้าย คือชี้ขึ้นขวาทำมุม 60° กับแนวราบ ส่วน −2.0 μC **ดูด** ประจุบนเข้าหาตัว คือชี้ลงขวาทำมุม 60° ใต้แนวราบ', en: 'Directions: the +2.0 μC **repels** the top charge along the left side, up and to the right at 60° above the horizontal; the −2.0 μC **attracts** it, down and to the right at 60° below the horizontal.' },
        { th: 'แตกองค์ประกอบ: `F_x = 0.599 cos60° + 0.599 cos60° = 0.599 N` และ `F_y = 0.599 sin60° − 0.599 sin60° = 0`', en: 'Components: `F_x = 0.599 cos60° + 0.599 cos60° = 0.599 N` and `F_y = 0.599 sin60° − 0.599 sin60° = 0`.' },
        { th: 'แรงลัพธ์ 0.599 N ขนานกับฐาน ชี้จากด้านประจุบวกไปด้านประจุลบ ตอบ D (1.20 N คือบวกขนาดแรงตรง ๆ แบบสเกลาร์ 1.04 N ชี้ขึ้นคือคิดว่า −2.0 μC ผลักเหมือนกัน ลืมเครื่องหมาย ส่วน "ศูนย์" คือเข้าใจผิดว่าสมมาตรแล้วหักล้างกัน)', en: 'Net force 0.599 N parallel to the base, from the positive side toward the negative side. Answer D. (1.20 N adds the sizes as scalars; 1.04 N straight up treats the −2.0 μC as repelling too, ignoring its sign; "zero" wrongly assumes the symmetry cancels everything.)' },
      ],
      calc: {
        got: () => {
          const F = (k * 3e-6 * 2e-6) / 0.3 ** 2;
          const a = Math.PI / 3;
          return Math.hypot(F * Math.cos(a) + F * Math.cos(-a), F * Math.sin(a) + F * Math.sin(-a));
        },
        want: 0.599,
        tol: 0.0005,
      },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ประจุสองตัวออกแรงต่อกัน F ถ้าเพิ่มประจุตัวหนึ่งเป็น 2 เท่า และเพิ่มระยะห่างเป็น 2 เท่า แรงใหม่เป็นเท่าใด', en: 'Two charges exert a force F on each other. If one charge is doubled and the distance is doubled, what is the new force?' },
      choices: ['F', 'F/2', '2F', 'F/4'],
      answer: 1,
      why: { th: 'ประจุ ×2 ทำให้แรง ×2 ระยะ ×2 ทำให้แรง ×1/4 รวม `2 × 1/4 = 1/2` ได้ F/2', en: 'Doubling a charge gives ×2; doubling r gives ×1/4. Together `2 × 1/4 = 1/2`, so F/2.' },
    },
    {
      kind: 'check',
      q: {
        th: 'โปรตอนอยู่ในสนามไฟฟ้าสม่ำเสมอ 750 N/C ความเร่งของโปรตอนเท่าใด (e = 1.60 × 10⁻¹⁹ C, mₚ = 1.67 × 10⁻²⁷ kg ไม่คิดแรงโน้มถ่วง)',
        en: 'A proton is in a uniform 750 N/C electric field. What is its acceleration? (e = 1.60 × 10⁻¹⁹ C, mₚ = 1.67 × 10⁻²⁷ kg; ignore gravity)',
      },
      choices: ['1.2 × 10⁻¹⁶ m/s²', '7.19 × 10¹⁰ m/s²', '1.32 × 10¹⁴ m/s²', '3.0 × 10⁸ m/s²'],
      answer: 1,
      why: {
        th: '`a = qE/m = (1.60 × 10⁻¹⁹)(750) / 1.67 × 10⁻²⁷ = 7.19 × 10¹⁰ m/s²` (1.2 × 10⁻¹⁶ คือค่าแรง qE ที่ยังไม่หารมวล 1.32 × 10¹⁴ คือใช้มวลอิเล็กตรอน)',
        en: '`a = qE/m = (1.60 × 10⁻¹⁹)(750) / 1.67 × 10⁻²⁷ = 7.19 × 10¹⁰ m/s²`. (1.2 × 10⁻¹⁶ is the force qE before dividing by m; 1.32 × 10¹⁴ uses the electron mass.)',
      },
      calc: { got: () => (e * 750) / mp / 1e10, want: 7.19, tol: 0.005 },
    },
    {
      kind: 'check',
      q: { th: 'ข้อใด **ไม่ถูกต้อง** เกี่ยวกับเส้นแรงไฟฟ้า', en: 'Which statement about electric field lines is **false**?' },
      choices: [
        { th: 'เส้นแรงพุ่งออกจากประจุบวกและเข้าหาประจุลบ', en: 'They leave positive charges and enter negative charges.' },
        { th: 'บริเวณที่เส้นแรงหนาแน่น สนามไฟฟ้าแรง', en: 'Where they are crowded, the field is strong.' },
        { th: 'เส้นแรงสองเส้นตัดกันได้ในบริเวณที่สนามจากสองประจุมาพบกัน', en: 'Two lines can cross where the fields of two charges meet.' },
        { th: 'ระหว่างแผ่นขนานที่มีประจุตรงข้าม เส้นแรงขนานและห่างเท่ากัน', en: 'Between oppositely charged parallel plates they are parallel and evenly spaced.' },
      ],
      answer: 2,
      why: { th: 'ที่จุดหนึ่ง สนามรวมมีทิศเดียว เส้นแรงจึงตัดกันไม่ได้ สนามจากสองประจุรวมกันแบบเวกเตอร์เป็นเส้นเดียว', en: 'At any point the total field has one direction, so lines cannot cross; the fields of two charges combine as vectors into one line.' },
    },
    {
      kind: 'check',
      q: {
        th: 'ประจุสองตัวในอากาศออกแรงต่อกัน 10 N ถ้านำไปไว้ในน้ำมันที่มีค่าคงที่ไดอิเล็กทริก 2.5 ที่ระยะเดิม แรงจะเป็นเท่าใด',
        en: 'Two charges in air exert 10 N on each other. At the same distance in an oil of dielectric constant 2.5, what is the force?',
      },
      choices: ['25 N', '10 N', '1.6 N', '4.0 N'],
      answer: 3,
      why: { th: 'ในตัวกลาง `F = F_{อากาศ} / K = 10/2.5 = 4.0 N` (25 N คือคูณ K แทนหาร 1.6 N คือหารด้วย K²)', en: 'In a medium `F = F_air / K = 10/2.5 = 4.0 N`. (25 N multiplies by K; 1.6 N divides by K².)' },
      calc: { got: () => 10 / 2.5, want: 4 },
    },
    {
      kind: 'check',
      q: { th: 'ที่จุดหนึ่ง วางประจุทดสอบ q แล้ววัดสนามได้ E ถ้าเปลี่ยนเป็นประจุทดสอบ 3q ที่จุดเดิม ข้อใดถูก', en: 'A test charge q at a point measures a field E. If a 3q test charge is used at the same point instead, which is true?' },
      choices: [
        { th: 'สนามเป็น 3E แรงเป็น 3 เท่า', en: 'The field becomes 3E and the force triples.' },
        { th: 'สนามเป็น E/3 แรงเท่าเดิม', en: 'The field becomes E/3 and the force is unchanged.' },
        { th: 'สนามยังเป็น E แต่แรงเป็น 3 เท่า', en: 'The field is still E, but the force triples.' },
        { th: 'สนามและแรงเท่าเดิมทั้งคู่', en: 'The field and the force are both unchanged.' },
      ],
      answer: 2,
      why: { th: 'สนามเป็นสมบัติของประจุต้นกำเนิดและตำแหน่ง ไม่ขึ้นกับประจุทดสอบ ส่วนแรง `F = qE` จึงโตตามประจุที่วาง', en: 'The field belongs to the source charges and the position, not the test charge; the force `F = qE` grows with the charge placed there.' },
    },
    {
      kind: 'check',
      q: { th: 'อิเล็กตรอนและโปรตอนอยู่ในสนามไฟฟ้าสม่ำเสมอเดียวกัน ข้อใดถูก', en: 'An electron and a proton sit in the same uniform electric field. Which is true?' },
      choices: [
        { th: 'แรงขนาดเท่ากันแต่ทิศตรงข้าม อิเล็กตรอนมีความเร่งมากกว่ามาก', en: 'Equal-sized forces in opposite directions; the electron accelerates far more.' },
        { th: 'แรงและความเร่งเท่ากันทุกประการ', en: 'The forces and accelerations are identical.' },
        { th: 'โปรตอนถูกแรงมากกว่าเพราะมวลมากกว่า', en: 'The proton feels a bigger force because it is heavier.' },
        { th: 'แรงทิศเดียวกัน แต่โปรตอนเร่งมากกว่า', en: 'Forces in the same direction, but the proton accelerates more.' },
      ],
      answer: 0,
      why: { th: '`F = qE` ประจุขนาดเท่ากัน (e) แต่เครื่องหมายตรงข้าม แรงจึงเท่ากันแต่สวนทาง ความเร่ง `a = F/m` อิเล็กตรอนเบากว่าราว 1836 เท่า จึงเร่งมากกว่าราว 1836 เท่า', en: '`F = qE`: equal charge sizes (e) but opposite signs, so equal and opposite forces. `a = F/m`, and the electron is about 1836 times lighter, so it accelerates about 1836 times more.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- ลืมยกกำลังสองระยะ หรือใช้ cm กับ μC โดยไม่แปลงเป็น m และ C\n- ใส่เครื่องหมายประจุลงในสูตรขนาด แล้วงงกับแรงติดลบ ให้ใช้ขนาดก่อน แล้วตัดสินทิศจากรูป\n- เอาแรงหรือสนามจากหลายประจุมาบวกกันแบบตัวเลข ต้องบวกแบบเวกเตอร์\n- ลืมหารด้วย K เมื่อประจุอยู่ในน้ำหรือน้ำมัน\n- ทิศของ E คือทิศแรงต่อประจุ **บวก** อิเล็กตรอนถูกแรงสวนทาง E\n- จุดสนามเป็นศูนย์: ประจุเหมือนกันอยู่ระหว่าง ประจุต่างกันอยู่นอก ใกล้ตัวเล็กเสมอ',
        en: 'Where people slip in this chapter:\n\n- Forgetting to square r, or leaving cm and μC unconverted.\n- Putting signs into the magnitude formula and getting confused by a negative force. Use magnitudes, then take directions from the diagram.\n- Adding forces or fields from several charges as plain numbers instead of vectors.\n- Forgetting to divide by K in water or oil.\n- E points along the force on a **positive** charge; an electron is pushed against E.\n- Zero-field point: between same-sign charges, outside opposite-sign ones, always nearer the smaller charge.',
      },
    },
    { kind: 'see', to: 'tang/physics/vectors', label: { th: 'ทบทวน: การรวมเวกเตอร์ด้วยองค์ประกอบ', en: 'Review: adding vectors by components' } },
    { kind: 'see', to: 'tang/physics/capacitance', label: { th: 'ต่อด้วย: ศักย์ไฟฟ้าและความจุ', en: 'Next up: potential and capacitance' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'หน่วย SI ของประจุไฟฟ้าคือข้อใด', en: 'What is the SI unit of electric charge?' },
      choices: ['ampere (A)', 'volt (V)', 'coulomb (C)', 'newton per coulomb (N/C)', NONE],
      answer: 2,
      explain: { th: 'ประจุวัดเป็นคูลอมบ์ (C) แอมแปร์คือหน่วยกระแส (C/s) โวลต์คือหน่วยศักย์ไฟฟ้า N/C คือหน่วยสนามไฟฟ้า', en: 'Charge is measured in coulombs (C). The ampere is the unit of current (C/s), the volt of potential, and N/C of electric field.' },
      lesson: 'tang/physics/electric-field',
    },
    {
      id: 'q2',
      q: { th: 'ประจุสองตัวผลักกันด้วยแรง F ถ้าระยะห่างเพิ่มเป็น 3 เท่า แรงจะเป็นเท่าใด', en: 'Two charges repel with force F. If their separation is tripled, what is the force?' },
      choices: ['F/3', '3F', '9F', 'F/9', NONE],
      answer: 3,
      explain: { th: 'แรงแปรผกผันกับ r² ระยะ ×3 แรง ×1/9 ได้ F/9 (F/3 คือลืมยกกำลังสอง)', en: 'Force goes as 1/r²: ×3 in distance gives ×1/9, so F/9. (F/3 forgets the square.)' },
      lesson: 'tang/physics/electric-field',
    },
    {
      id: 'q3',
      q: { th: 'ทรงกลมโลหะมีประจุ −3.2 × 10⁻¹⁸ C มีอิเล็กตรอนเกินอยู่กี่ตัว (e = 1.60 × 10⁻¹⁹ C)', en: 'A metal sphere carries −3.2 × 10⁻¹⁸ C. How many excess electrons does it have? (e = 1.60 × 10⁻¹⁹ C)' },
      choices: ['2', '20', '200', '5.1 × 10⁻³⁷', NONE],
      answer: 1,
      explain: { th: '`n = |q|/e = 3.2 × 10⁻¹⁸ / 1.60 × 10⁻¹⁹ = 20` ตัว (5.1 × 10⁻³⁷ คือคูณแทนหาร)', en: '`n = |q|/e = 3.2 × 10⁻¹⁸ / 1.60 × 10⁻¹⁹ = 20`. (5.1 × 10⁻³⁷ multiplies instead of dividing.)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => 3.2e-18 / e, want: 20, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'ทิศของสนามไฟฟ้าที่จุดหนึ่งนิยามว่าเป็นทิศใด', en: 'The direction of the electric field at a point is defined as the direction of:' },
      choices: [
        { th: 'แรงที่กระทำต่อประจุทดสอบบวกที่วางตรงนั้น', en: 'the force on a positive test charge placed there' },
        { th: 'แรงที่กระทำต่ออิเล็กตรอนที่วางตรงนั้น', en: 'the force on an electron placed there' },
        { th: 'การเคลื่อนที่ของอิเล็กตรอนในลวด', en: 'the motion of electrons in a wire' },
        { th: 'เส้นตรงที่ชี้ไปหาประจุที่ใกล้ที่สุดเสมอ', en: 'a line always pointing to the nearest charge' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'นิยามใช้ประจุทดสอบ **บวก** แรงต่ออิเล็กตรอนสวนทางกับสนาม', en: 'The definition uses a **positive** test charge; the force on an electron is opposite to the field.' },
      lesson: 'tang/physics/electric-field',
    },
    {
      id: 'q5',
      q: { th: 'ประจุ +2.0 μC และ +5.0 μC ห่างกัน 10 cm ในอากาศ แรงระหว่างกันมีขนาดเท่าใด (k = 8.99 × 10⁹ N·m²/C²)', en: 'Charges of +2.0 μC and +5.0 μC are 10 cm apart in air. How big is the force between them? (k = 8.99 × 10⁹ N·m²/C²)' },
      choices: ['0.899 N', '8.99 N', '89.9 N', '899 N', NONE],
      answer: 1,
      explain: { th: '`F = 8.99 × 10⁹ × (2.0 × 10⁻⁶)(5.0 × 10⁻⁶) / 0.10² = 0.0899 / 0.010 = 8.99 N` ผลักกัน (0.899 N คือลืมยกกำลังสองระยะ 899 N คือใช้ r = 0.01 m)', en: '`F = 8.99 × 10⁹ × (2.0 × 10⁻⁶)(5.0 × 10⁻⁶) / 0.10² = 0.0899 / 0.010 = 8.99 N`, repulsive. (0.899 N forgets to square r; 899 N uses r = 0.01 m.)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => (k * 2e-6 * 5e-6) / 0.1 ** 2, want: 8.99, tol: 0.005 },
    },
    {
      id: 'q6',
      q: { th: 'สนามไฟฟ้าที่ระยะ 0.50 m จากจุดประจุ −2.0 μC มีขนาดและทิศใด (k = 8.99 × 10⁹ N·m²/C²)', en: 'What are the size and direction of the electric field 0.50 m from a −2.0 μC point charge? (k = 8.99 × 10⁹ N·m²/C²)' },
      choices: [
        { th: '7.19 × 10⁴ N/C ชี้เข้าหาประจุ', en: '7.19 × 10⁴ N/C, toward the charge' },
        { th: '3.60 × 10⁴ N/C ชี้เข้าหาประจุ', en: '3.60 × 10⁴ N/C, toward the charge' },
        { th: '7.19 × 10⁴ N/C ชี้ออกจากประจุ', en: '7.19 × 10⁴ N/C, away from the charge' },
        { th: '1.80 × 10⁴ N/C ชี้เข้าหาประจุ', en: '1.80 × 10⁴ N/C, toward the charge' },
        NONE,
      ],
      answer: 0,
      explain: { th: '`E = k|q|/r² = 8.99 × 10⁹ × 2.0 × 10⁻⁶ / 0.25 = 7.19 × 10⁴ N/C` ประจุลบ สนามชี้ **เข้าหา** ประจุ (3.60 × 10⁴ คือหารด้วย r ไม่ใช่ r²)', en: '`E = k|q|/r² = 8.99 × 10⁹ × 2.0 × 10⁻⁶ / 0.25 = 7.19 × 10⁴ N/C`. Negative charge, so the field points **toward** it. (3.60 × 10⁴ divides by r, not r².)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => (k * 2e-6) / 0.5 ** 2 / 1e4, want: 7.19, tol: 0.005 },
    },
    {
      id: 'q7',
      q: { th: 'อิเล็กตรอนอยู่ในสนามไฟฟ้า 3.0 × 10⁴ N/C ที่ชี้ไปทางทิศตะวันออก แรงที่อิเล็กตรอนได้รับเป็นเท่าใด (e = 1.60 × 10⁻¹⁹ C)', en: 'An electron is in a 3.0 × 10⁴ N/C electric field pointing east. What force acts on it? (e = 1.60 × 10⁻¹⁹ C)' },
      choices: [
        { th: '4.8 × 10⁻¹⁵ N ไปทางตะวันออก', en: '4.8 × 10⁻¹⁵ N, east' },
        { th: '5.3 × 10⁻²⁴ N ไปทางตะวันตก', en: '5.3 × 10⁻²⁴ N, west' },
        { th: '1.9 × 10²³ N ไปทางตะวันตก', en: '1.9 × 10²³ N, west' },
        { th: '4.8 × 10⁻¹⁵ N ไปทางตะวันตก', en: '4.8 × 10⁻¹⁵ N, west' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`F = |q|E = 1.60 × 10⁻¹⁹ × 3.0 × 10⁴ = 4.8 × 10⁻¹⁵ N` อิเล็กตรอนเป็นประจุลบ แรงจึงสวนทางสนาม ไปทางตะวันตก', en: '`F = |q|E = 1.60 × 10⁻¹⁹ × 3.0 × 10⁴ = 4.8 × 10⁻¹⁵ N`. The electron is negative, so the force is opposite to the field: west.' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => (e * 3e4) / 1e-15, want: 4.8, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'ประจุคู่หนึ่งในอากาศออกแรงต่อกัน 0.40 N ถ้าอยู่ในน้ำ (K = 80) ที่ระยะเดิม แรงเป็นเท่าใด', en: 'A pair of charges exert 0.40 N on each other in air. In water (K = 80) at the same distance, what is the force?' },
      choices: ['32 N', '0.40 N', '5.0 × 10⁻³ N', '0.045 N', NONE],
      answer: 2,
      explain: { th: '`F = 0.40/80 = 5.0 × 10⁻³ N` (32 N คือคูณ K แทนหาร 0.045 N คือหารด้วย √80)', en: '`F = 0.40/80 = 5.0 × 10⁻³ N`. (32 N multiplies by K; 0.045 N divides by √80.)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => 0.4 / 80, want: 0.005, tol: 1e-12 },
    },
    {
      id: 'q9',
      q: { th: 'ทรงกลมโลหะเหมือนกันสองลูกมีประจุ +12 nC และ −4 nC แตะกันแล้วแยกออก แต่ละลูกมีประจุเท่าใด', en: 'Identical metal spheres carrying +12 nC and −4 nC are touched and separated. What charge does each have?' },
      choices: ['+8 nC', '+16 nC', '−4 nC', '+4 nC', NONE],
      answer: 3,
      explain: { th: 'ประจุรวม `+12 − 4 = +8 nC` แบ่งเท่ากัน ลูกละ `+4 nC` (+8 nC คือลืมแบ่งครึ่ง +16 nC คือบวกขนาดโดยไม่คิดเครื่องหมาย)', en: 'Total `+12 − 4 = +8 nC`, shared equally: `+4 nC` each. (+8 nC forgets to halve; +16 nC adds magnitudes ignoring the sign.)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => (12 - 4) / 2, want: 4 },
    },
    {
      id: 'q10',
      q: { th: 'ที่จุด P สนามจากประจุตัวแรกมีขนาด 3.0 × 10³ N/C ชี้ไปทางตะวันออก และสนามจากประจุตัวที่สองมีขนาด 4.0 × 10³ N/C ชี้ไปทางเหนือ สนามรวมที่ P มีขนาดเท่าใด', en: 'At point P the field of one charge is 3.0 × 10³ N/C east and the field of another is 4.0 × 10³ N/C north. How big is the total field at P?' },
      choices: ['5.0 × 10³ N/C', '7.0 × 10³ N/C', '1.0 × 10³ N/C', '2.6 × 10³ N/C', NONE],
      answer: 0,
      explain: { th: 'สนามตั้งฉากกัน รวมแบบเวกเตอร์: `E = √(3.0² + 4.0²) × 10³ = 5.0 × 10³ N/C` (7.0 คือบวกแบบตัวเลข 1.0 คือลบกัน)', en: 'Perpendicular fields add as vectors: `E = √(3.0² + 4.0²) × 10³ = 5.0 × 10³ N/C`. (7.0 adds them as numbers; 1.0 subtracts.)' },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => Math.hypot(3, 4), want: 5 },
    },
    {
      id: 'q11',
      q: { th: 'ประจุ +1.0 μC อยู่ที่ x = 0 และประจุ −4.0 μC อยู่ที่ x = 0.30 m สนามไฟฟ้าสุทธิบนแกน x เป็นศูนย์ที่ตำแหน่งใด (นอกจากที่อนันต์)', en: 'A +1.0 μC charge is at x = 0 and a −4.0 μC charge at x = 0.30 m. Where on the x-axis (other than at infinity) is the net field zero?' },
      choices: ['x = 0.10 m', 'x = 0.15 m', 'x = 0.60 m', 'x = −0.30 m', NONE],
      answer: 3,
      explain: {
        th: 'ประจุต่างชนิด จุดสนามศูนย์อยู่ **นอก** ช่วง ด้านประจุที่เล็กกว่า (+1.0 μC) คือ x < 0 ให้ห่างจาก +1.0 μC เป็น d: `1/d² = 4/(d + 0.30)²` → `d + 0.30 = 2d` → `d = 0.30 m` จึงอยู่ที่ `x = −0.30 m` (x = 0.10 m คือจุดที่ขนาดสนามเท่ากัน แต่ระหว่างประจุต่างชนิดสนามชี้ทางเดียวกันจึงบวกกัน ไม่ใช่ศูนย์)',
        en: 'Opposite signs: the zero point is **outside** the gap, beside the smaller charge (+1.0 μC), so x < 0. Let it be d from +1.0 μC: `1/d² = 4/(d + 0.30)²` → `d + 0.30 = 2d` → `d = 0.30 m`, i.e. `x = −0.30 m`. (At x = 0.10 m the sizes are equal, but between opposite charges both fields point the same way and add.)',
      },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => -0.3 / (Math.sqrt(4 / 1) - 1), want: -0.3, tol: 1e-12 },
    },
    {
      id: 'q12',
      q: {
        th: 'อิเล็กตรอนถูกปล่อยจากหยุดนิ่งในสนามสม่ำเสมอ 1.2 × 10³ N/C ภายในเวลา 10 ns จะเคลื่อนที่ได้ไกลเท่าใด (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg ไม่คิดแรงโน้มถ่วง)',
        en: 'An electron is released from rest in a uniform 1.2 × 10³ N/C field. How far does it travel in 10 ns? (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg; ignore gravity)',
      },
      choices: ['1.05 cm', '2.11 cm', '0.105 cm', '5.7 × 10⁻⁴ cm', NONE],
      answer: 0,
      explain: {
        th: '`a = eE/mₑ = (1.60 × 10⁻¹⁹)(1.2 × 10³)/(9.11 × 10⁻³¹) = 2.11 × 10¹⁴ m/s²` แล้ว `s = ½at² = ½(2.11 × 10¹⁴)(1.0 × 10⁻⁸)² = 1.05 × 10⁻² m = 1.05 cm` (2.11 cm คือลืม ½, 5.7 × 10⁻⁴ cm คือใช้มวลโปรตอน)',
        en: '`a = eE/mₑ = (1.60 × 10⁻¹⁹)(1.2 × 10³)/(9.11 × 10⁻³¹) = 2.11 × 10¹⁴ m/s²`, then `s = ½at² = ½(2.11 × 10¹⁴)(1.0 × 10⁻⁸)² = 1.05 × 10⁻² m = 1.05 cm`. (2.11 cm forgets the ½; 5.7 × 10⁻⁴ cm uses the proton mass.)',
      },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => 0.5 * ((e * 1.2e3) / me) * 1e-8 ** 2 * 100, want: 1.05, tol: 0.005 },
    },
    {
      id: 'q13',
      q: {
        th: 'ลูกบอลมวล 2.0 g มีประจุ +0.50 μC แขวนด้วยด้ายในสนามไฟฟ้าแนวราบ 2.0 × 10⁴ N/C เมื่อสมดุล ด้ายทำมุมกับแนวดิ่งเท่าใด (g = 9.8 m/s²)',
        en: 'A 2.0 g ball carrying +0.50 μC hangs on a thread in a horizontal 2.0 × 10⁴ N/C field. At equilibrium, what angle does the thread make with the vertical? (g = 9.8 m/s²)',
      },
      choices: ['63.0°', '30.7°', '27.0°', '4.4°', NONE],
      answer: 2,
      explain: {
        th: 'แรงไฟฟ้าแนวราบ `qE = 0.50 × 10⁻⁶ × 2.0 × 10⁴ = 0.010 N` น้ำหนัก `mg = 0.0020 × 9.8 = 0.0196 N` แรงตึงด้ายต้องสมดุลทั้งสอง: `tanθ = qE/mg = 0.510` → `θ ≈ 27.0°` (63.0° คือกลับเศษส่วน 30.7° คือใช้ sin แทน tan)',
        en: 'Horizontal electric force `qE = 0.50 × 10⁻⁶ × 2.0 × 10⁴ = 0.010 N`; weight `mg = 0.0020 × 9.8 = 0.0196 N`. The tension balances both: `tanθ = qE/mg = 0.510`, `θ ≈ 27.0°`. (63.0° inverts the ratio; 30.7° uses sin instead of tan.)',
      },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => deg(Math.atan((0.5e-6 * 2e4) / (0.002 * g))), want: 27.0, tol: 0.05 },
    },
    {
      id: 'q14',
      q: {
        th: 'อิเล็กตรอนโคจรเป็นวงกลมรัศมี 2.12 × 10⁻¹⁰ m รอบโปรตอน โดยแรงดูดคูลอมบ์เป็นแรงสู่ศูนย์กลาง อัตราเร็วของอิเล็กตรอนเท่าใด (k = 8.99 × 10⁹ N·m²/C², e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg)',
        en: 'An electron moves in a circle of radius 2.12 × 10⁻¹⁰ m around a proton, the Coulomb attraction supplying the centripetal force. What is the electron’s speed? (k = 8.99 × 10⁹ N·m²/C², e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg)',
      },
      choices: ['2.55 × 10⁴ m/s', '1.09 × 10⁶ m/s', '1.19 × 10¹² m/s', NONE],
      answer: 1,
      explain: {
        th: '`ke²/r² = mv²/r` → `v = √(ke²/(m r)) = √(8.99 × 10⁹ × (1.60 × 10⁻¹⁹)² / (9.11 × 10⁻³¹ × 2.12 × 10⁻¹⁰)) = √(1.19 × 10¹²) = 1.09 × 10⁶ m/s` (2.55 × 10⁴ คือใช้มวลโปรตอน 1.19 × 10¹² คือลืมถอดราก)',
        en: '`ke²/r² = mv²/r`, so `v = √(ke²/(m r)) = √(8.99 × 10⁹ × (1.60 × 10⁻¹⁹)² / (9.11 × 10⁻³¹ × 2.12 × 10⁻¹⁰)) = √(1.19 × 10¹²) = 1.09 × 10⁶ m/s`. (2.55 × 10⁴ uses the proton mass; 1.19 × 10¹² forgets the root.)',
      },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => Math.sqrt((k * e * e) / (me * 2.12e-10)) / 1e6, want: 1.09, tol: 0.005 },
    },
    {
      id: 'q15',
      q: {
        th: 'อิเล็กตรอนวิ่งในแนวราบด้วยอัตราเร็ว 2.0 × 10⁷ m/s เข้าไประหว่างแผ่นขนานยาว 4.0 cm ซึ่งมีสนามสม่ำเสมอ 2.0 × 10⁴ N/C ชี้ขึ้น เมื่อออกจากแผ่น อิเล็กตรอนเบนไปจากแนวเดิมเท่าใดและไปทางใด (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg ไม่คิดแรงโน้มถ่วง)',
        en: 'An electron moving horizontally at 2.0 × 10⁷ m/s enters the space between parallel plates 4.0 cm long, where a uniform 2.0 × 10⁴ N/C field points up. By how much, and which way, has it been deflected when it leaves the plates? (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg; ignore gravity)',
      },
      choices: [
        { th: '7.03 mm ขึ้น (ตามทิศ E)', en: '7.03 mm, up (along E)' },
        { th: '7.03 mm ลง (สวนทิศ E)', en: '7.03 mm, down (against E)' },
        { th: '14.1 mm ลง', en: '14.1 mm, down' },
        { th: '3.8 × 10⁻³ mm ลง', en: '3.8 × 10⁻³ mm, down' },
        NONE,
      ],
      answer: 1,
      explain: {
        th: 'แนวราบความเร็วคงที่: เวลาในแผ่น `t = 0.040 / 2.0 × 10⁷ = 2.0 × 10⁻⁹ s` แนวดิ่ง: `a = eE/mₑ = (1.60 × 10⁻¹⁹)(2.0 × 10⁴)/(9.11 × 10⁻³¹) = 3.51 × 10¹⁵ m/s²` เบน `y = ½at² = ½(3.51 × 10¹⁵)(2.0 × 10⁻⁹)² = 7.03 × 10⁻³ m = 7.03 mm` อิเล็กตรอนเป็นประจุลบ แรงสวนทาง E จึงเบน **ลง** เป็นพาราโบลาเหมือนวัตถุถูกขว้างในแนวราบ (7.03 mm ขึ้น คือลืมเครื่องหมายประจุ 14.1 mm คือลืม ½ และ 3.8 × 10⁻³ mm คือใช้มวลโปรตอน)',
        en: 'Horizontally the speed is constant: time between the plates `t = 0.040 / 2.0 × 10⁷ = 2.0 × 10⁻⁹ s`. Vertically: `a = eE/mₑ = (1.60 × 10⁻¹⁹)(2.0 × 10⁴)/(9.11 × 10⁻³¹) = 3.51 × 10¹⁵ m/s²`, so `y = ½at² = ½(3.51 × 10¹⁵)(2.0 × 10⁻⁹)² = 7.03 × 10⁻³ m = 7.03 mm`. The electron is negative, so the force is against E and it bends **down**, along a parabola like a ball thrown horizontally. (7.03 mm up ignores the charge’s sign; 14.1 mm forgets the ½; 3.8 × 10⁻³ mm uses the proton mass.)',
      },
      lesson: 'tang/physics/electric-field',
      calc: { got: () => 0.5 * ((e * 2e4) / me) * (0.04 / 2e7) ** 2 * 1000, want: 7.03, tol: 0.005 },
    },
  ],
};

// ─── Ch. 25 · Potential and capacitance ──────────────────────────────────────

const capacitance: Lesson = {
  id: 'capacitance',
  title: { th: 'ศักย์ไฟฟ้าและความจุไฟฟ้า', en: 'Potential and capacitance' },
  summary: {
    th: 'ความต่างศักย์ W = qΔV ศักย์สัมบูรณ์ของจุดประจุ V = kq/r (สเกลาร์) พลังงานศักย์ไฟฟ้า V = Ed ระหว่างแผ่นขนาน หน่วยอิเล็กตรอนโวลต์ ตัวเก็บประจุ C = Q/V แผ่นขนาน C = Kε₀A/d การต่ออนุกรม/ขนาน และพลังงาน ½CV²',
    en: 'Potential difference W = qΔV, the absolute potential of a point charge V = kq/r (a scalar), electrical potential energy, V = Ed between parallel plates, the electron volt, capacitors C = Q/V, the parallel-plate capacitor C = Kε₀A/d, series and parallel combinations, and stored energy ½CV².',
  },
  minutes: 40,
  group: PHY.electricity,
  ref: SCHAUM(25),
  covers: [
    'S25:potential-difference',
    'S25:absolute-potential',
    'S25:electrical-potential-energy',
    'S25:v-related-to-e',
    'S25:electron-volt-energy-unit',
    'S25:capacitor',
    'S25:parallel-plate-capacitor',
    'S25:capacitors-in-parallel-and-series',
    'S25:energy-stored-in-a-capacitor',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Potential difference (V, ΔV)', th: 'ความต่างศักย์', note: { th: 'งานต่อหนึ่งหน่วยประจุ หน่วยโวลต์ 1 V = 1 J/C', en: 'work per unit charge; volt, 1 V = 1 J/C' } },
        { en: 'Absolute potential', th: 'ศักย์ไฟฟ้าสัมบูรณ์', note: { th: 'เทียบกับที่อนันต์ (V∞ = 0)', en: 'measured from infinity (V∞ = 0)' } },
        { en: 'Electrical potential energy (PE)', th: 'พลังงานศักย์ไฟฟ้า' },
        { en: 'Equipotential', th: 'ศักย์เท่ากัน' },
        { en: 'Electron volt (eV)', th: 'อิเล็กตรอนโวลต์', note: { th: '1 eV = 1.60 × 10⁻¹⁹ J (หน่วยพลังงาน)', en: '1 eV = 1.60 × 10⁻¹⁹ J (a unit of energy)' } },
        { en: 'Capacitor', th: 'ตัวเก็บประจุ' },
        { en: 'Capacitance (C)', th: 'ความจุไฟฟ้า', note: { th: 'หน่วยฟารัด (F) = C/V; μF, nF, pF', en: 'farad (F) = C/V; μF, nF, pF' } },
        { en: 'Parallel-plate capacitor', th: 'ตัวเก็บประจุแผ่นขนาน' },
        { en: 'Dielectric', th: 'ไดอิเล็กทริก (ฉนวนคั่นแผ่น)' },
        { en: 'Equivalent capacitance (C_eq)', th: 'ความจุรวม/ความจุสมมูล' },
        { en: 'Series / parallel', th: 'อนุกรม / ขนาน' },
      ],
    },

    { kind: 'heading', text: { th: '1. ความต่างศักย์ (Potential difference)', en: '1. Potential difference' } },
    {
      kind: 'text',
      body: {
        th: '**ความต่างศักย์** ระหว่างจุด A กับ B (`V_B − V_A`) คือ **งานที่ต้องทำต้านแรงไฟฟ้า** เพื่อพาประจุทดสอบบวก **หนึ่งหน่วย** จาก A ไป B หน่วยคือจูลต่อคูลอมบ์ เรียกว่า **โวลต์ (V)** เพราะงานเป็นสเกลาร์ ความต่างศักย์ก็เป็นสเกลาร์ และเป็นบวกหรือลบก็ได้\n\nงานที่ต้องทำเพื่อพาประจุ q จาก A ไป B คือ `W = q(V_B − V_A)` โดย **ต้องใส่เครื่องหมายของ q ด้วย**:\n\n- q บวก และไปยังศักย์ที่สูงขึ้น: งานเป็นบวก (ต้องออกแรงดัน เหมือนยกของขึ้นที่สูง)\n- q กับ (V_B − V_A) เครื่องหมายตรงข้ามกัน: งานเป็นลบ (ประจุ "ไหลไปเอง" เราแค่ต้องคอยรั้ง)\n\nเปรียบเทียบง่าย ๆ: ศักย์ไฟฟ้าเหมือน "ความสูง" ประจุบวกไหลลงจากศักย์สูงไปศักย์ต่ำเองเหมือนน้ำไหลลงเขา ส่วนอิเล็กตรอน (ประจุลบ) ไหลจากศักย์ต่ำไปศักย์สูงเอง',
        en: 'The **potential difference** between A and B (`V_B − V_A`) is the **work done against the electric forces** in carrying a **unit** positive test charge from A to B. Its unit is the joule per coulomb, called the **volt (V)**. Work is a scalar, so potential difference is a scalar too, and it can be positive or negative.\n\nThe work needed to carry a charge q from A to B is `W = q(V_B − V_A)`, **with the sign of q included**:\n\n- positive q moved to a higher potential: positive work (you must push, like lifting a load uphill);\n- q and (V_B − V_A) of opposite signs: negative work (the charge "goes by itself"; you only hold it back).\n\nA simple picture: potential is like "height". Positive charges run downhill from high to low potential on their own, like water; electrons (negative) run from low to high potential on their own.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'งานในการพาประจุผ่านความต่างศักย์', en: 'Work to carry a charge through a potential difference' },
      expr: 'W = q (V_B − V_A) = qV      1 V = 1 J/C',
      vars: [
        { sym: 'q', meaning: { th: 'ประจุ (C) ใส่เครื่องหมายด้วย', en: 'charge (C), with its sign' } },
        { sym: 'V_B − V_A', meaning: { th: 'ศักย์ปลายทางลบศักย์ต้นทาง (V) ขึ้น = บวก ลง = ลบ', en: 'final minus initial potential (V); a rise is positive, a drop negative' } },
        { sym: 'W', meaning: { th: 'งานที่ต้องทำกับประจุ (J)', en: 'work done on the charge (J)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. ศักย์ไฟฟ้าสัมบูรณ์ (Absolute potential)', en: '2. Absolute potential' } },
    {
      kind: 'text',
      body: {
        th: '**ศักย์สัมบูรณ์** ที่จุดหนึ่ง คืองานต่อหนึ่งหน่วยประจุบวกในการพาประจุทดสอบจาก **ที่อนันต์** มายังจุดนั้น จึงกำหนดให้ศักย์ที่อนันต์เป็นศูนย์\n\nศักย์ที่ระยะ r จากจุดประจุ q คือ `V = kq/r` สังเกตว่า:\n\n- **ใส่เครื่องหมายของ q** ประจุบวกให้ศักย์บวก ประจุลบให้ศักย์ลบ\n- แปรผกผันกับ r (ไม่ใช่ r² แบบสนาม) ไกลขึ้น 2 เท่า ศักย์เหลือครึ่ง\n- ศักย์เป็น **สเกลาร์** ศักย์จากหลายประจุจึง **บวกกันแบบตัวเลขธรรมดา** (คิดเครื่องหมาย) ไม่ต้องแตกองค์ประกอบ: `V = kΣ(qᵢ/rᵢ)` ง่ายกว่าการหาสนามมาก\n- นอกทรงกลมที่มีประจุสม่ำเสมอ (และที่ผิวทรงกลม) `V = kq/r` เหมือนจุดประจุที่ศูนย์กลาง\n\n**ศักย์เป็นศูนย์ไม่ได้แปลว่าสนามเป็นศูนย์:** ประจุ +q และ −q ห่างกัน d ศักย์เป็นศูนย์ทุกจุดบนระนาบที่แบ่งครึ่งและตั้งฉากกับเส้นเชื่อมประจุ (เพราะ r₁ = r₂) แต่สนามตรงนั้นไม่เป็นศูนย์ ในทางกลับกัน ที่จุดกึ่งกลางระหว่างประจุบวกเท่ากันสองตัว สนามเป็นศูนย์แต่ศักย์ไม่เป็นศูนย์\n\n**จุดที่ศักย์เป็นศูนย์บนแกน** ของประจุต่างชนิดที่ขนาดไม่เท่ากัน มี **สองจุด**: จุดหนึ่งอยู่ระหว่างประจุ อีกจุดอยู่นอกช่วง ทั้งสองจุดค่อนไปทาง **ประจุที่ขนาดเล็กกว่า** ตั้งสมการ `|q₁|/r₁ = |q₂|/r₂` (ไม่มีกำลังสอง) แยกคิดทีละบริเวณ ส่วนประจุชนิดเดียวกัน ศักย์ไม่เป็นศูนย์ที่ใดเลยนอกจากที่อนันต์\n\nเรื่องระยะในรูปเรขาคณิต: จุดศูนย์กลางของสี่เหลี่ยมจัตุรัสด้าน s ห่างจากแต่ละมุม `s/√2` (ครึ่งหนึ่งของเส้นทแยงมุม)',
        en: 'The **absolute potential** at a point is the work per unit positive charge to bring a test charge from **infinity** to that point, so the potential at infinity is zero.\n\nAt a distance r from a point charge q, `V = kq/r`. Note:\n\n- **Keep the sign of q**: a positive charge gives a positive potential, a negative charge a negative one.\n- It goes as 1/r (not 1/r² like the field): twice as far, half the potential.\n- Potential is a **scalar**, so potentials from several charges **add as plain signed numbers**, no components: `V = kΣ(qᵢ/rᵢ)`. Far easier than finding a field.\n- Outside a uniformly charged sphere (and on its surface), `V = kq/r` as for a point charge at the centre.\n\n**Zero potential does not mean zero field:** for +q and −q a distance d apart, the potential is zero everywhere on the plane that perpendicularly bisects the line joining them (r₁ = r₂ there), yet the field there is not zero. Conversely, midway between two equal positive charges the field is zero but the potential is not.\n\n**Points of zero potential on the axis** of two unequal opposite charges: there are **two**, one between the charges and one outside, both nearer the **smaller-magnitude** charge. Set `|q₁|/r₁ = |q₂|/r₂` (no squares) and treat each region separately. For two like charges the potential is never zero except at infinity.\n\nA geometry note: the centre of a square of side s is `s/√2` from each corner (half the diagonal).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ศักย์สัมบูรณ์ของจุดประจุและของหลายประจุ', en: 'Absolute potential of one and of several point charges' },
      expr: 'V = k q / r      V = k Σ (qᵢ / rᵢ)',
      vars: [
        { sym: 'q, qᵢ', meaning: { th: 'ประจุ (C) **ใส่เครื่องหมาย**', en: 'charges (C), **with signs**' } },
        { sym: 'r, rᵢ', meaning: { th: 'ระยะจากประจุถึงจุดที่สนใจ (m)', en: 'distance from each charge to the point (m)' } },
        { sym: 'k', meaning: { th: '8.99 × 10⁹ N·m²/C²', en: '8.99 × 10⁹ N·m²/C²' } },
      ],
    },

    { kind: 'heading', text: { th: '3. พลังงานศักย์ไฟฟ้า (Electrical potential energy)', en: '3. Electrical potential energy' } },
    {
      kind: 'text',
      body: {
        th: 'การพาประจุ q จากที่อนันต์มายังจุดที่มีศักย์ V ต้องทำงาน qV งานนี้เก็บไว้เป็น **พลังงานศักย์ไฟฟ้า** ของประจุ: `PE = qV` เมื่อประจุเคลื่อนผ่านความต่างศักย์ ΔV พลังงานศักย์เปลี่ยนไป `ΔPE = qΔV`\n\n- ประจุบวกขึ้นสู่ศักย์สูง (ΔV > 0): PE เพิ่ม\n- ประจุบวกลงสู่ศักย์ต่ำ (ΔV < 0): PE ลด\n- อิเล็กตรอน (q < 0) ไปยังศักย์ที่สูงขึ้น: PE **ลด**\n\n**อนุภาคที่ปล่อยให้เคลื่อนที่อิสระ:** พลังงานรวมคงที่ PE ที่ลดลงกลายเป็น KE ที่เพิ่มขึ้น: `½mv_f² − ½mv_i² = |q||ΔV|` ประจุบวก "ตก" ผ่านศักย์ที่ลดลง อิเล็กตรอน "ตก" ผ่านศักย์ที่เพิ่มขึ้น ถ้าอนุภาคถูกยิงสวนทางที่มันอยากไป มันจะช้าลง และหยุดเมื่อ KE เริ่มต้นหมด\n\n**พลังงานของระบบประจุ:** สำหรับประจุสองตัว `PE = kq₁q₂/r` (ใส่เครื่องหมาย ประจุต่างชนิดได้ค่าลบ) สำหรับหลายตัว ให้ "นำเข้ามาทีละตัว" จากที่อนันต์: ตัวแรกไม่ต้องทำงาน ตัวถัดไปทำงาน q × (ศักย์จากตัวที่อยู่ก่อน) รวมแล้วเท่ากับผลรวมของ `kqᵢqⱼ/rᵢⱼ` ทุกคู่ ลำดับการนำเข้าไม่มีผล ถ้าปล่อยระบบประจุชนิดเดียวกันให้ผลักกันออกไป PE ทั้งหมดกลายเป็น KE (อนุภาคเหมือนกันสองตัวได้ KE คนละครึ่ง)',
        en: 'Bringing a charge q from infinity to a point of potential V takes work qV, which is stored as the charge’s **electrical potential energy**: `PE = qV`. Moving through a potential difference ΔV changes it by `ΔPE = qΔV`:\n\n- positive charge going up to higher potential (ΔV > 0): PE rises;\n- positive charge going down (ΔV < 0): PE falls;\n- an electron (q < 0) going to higher potential: PE **falls**.\n\n**A particle left free to move:** total energy is constant, so PE lost becomes KE gained: `½mv_f² − ½mv_i² = |q||ΔV|`. Positive charges "fall" through potential drops; electrons "fall" through potential rises. Fire a particle against the way it wants to go and it slows down, stopping when its starting KE is used up.\n\n**Energy of a group of charges:** for two charges `PE = kq₁q₂/r` (with signs; opposite charges give a negative value). For more, "bring them in one at a time" from infinity: the first costs nothing, each later one costs q × (the potential of those already there). The total is the sum of `kqᵢqⱼ/rᵢⱼ` over every pair, and the order does not matter. Release a group of like charges and all that PE turns into KE as they fly apart (two identical particles share it equally).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานศักย์ไฟฟ้าและการแปลงเป็นพลังงานจลน์', en: 'Electrical PE and its conversion to KE' },
      expr: 'PE = qV      ΔPE = qΔV      ½mv_f² − ½mv_i² = |q ΔV|      PE(pair) = k q₁ q₂ / r',
      vars: [
        { sym: 'ΔV', meaning: { th: 'ความต่างศักย์ที่อนุภาคเคลื่อนผ่าน (V)', en: 'potential difference the particle moves through (V)' } },
        { sym: 'm', meaning: { th: 'มวลอนุภาค (kg): อิเล็กตรอน 9.11 × 10⁻³¹, โปรตอน 1.67 × 10⁻²⁷', en: 'particle mass (kg): electron 9.11 × 10⁻³¹, proton 1.67 × 10⁻²⁷' } },
        { sym: 'PE(pair)', meaning: { th: 'พลังงานของประจุสองตัวห่างกัน r (ศูนย์เมื่ออยู่ห่างกันมาก)', en: 'energy of two charges r apart (zero when far apart)' } },
      ],
    },

    { kind: 'heading', text: { th: '4. ความสัมพันธ์ระหว่าง V กับ E (V related to E)', en: '4. V related to E' } },
    {
      kind: 'text',
      body: {
        th: 'ในบริเวณที่สนามสม่ำเสมอ E (ชี้ในแนว x) แรงต่อหนึ่งหน่วยประจุคือ E งานต่อหนึ่งหน่วยประจุเมื่อเคลื่อนไปตามสนามระยะ x จึงเป็น `V = Ex` (จาก W = Fx)\n\nสนามระหว่างแผ่นโลหะขนานขนาดใหญ่ที่มีประจุตรงข้ามเป็นสนามสม่ำเสมอ ถ้าแผ่นห่าง d และต่อความต่างศักย์ V: `V = Ed` หรือ `E = V/d` นี่คือเหตุผลที่หน่วยของสนาม **V/m เท่ากับ N/C**\n\n- E ชี้จาก **ศักย์สูงไปศักย์ต่ำ** (จากแผ่นบวกไปแผ่นลบ)\n- เคลื่อนที่ตั้งฉากกับสนาม ศักย์ไม่เปลี่ยน (เส้นศักย์เท่ากันตั้งฉากกับเส้นแรง)\n\n**การทดลองหยดน้ำมัน (แบบมิลลิแกน):** หยดน้ำมันมวล m ลอยนิ่งระหว่างแผ่นขนานแนวราบเมื่อแรงไฟฟ้าขึ้นเท่ากับน้ำหนัก: `qE = mg` → `q = mgd/V` ผลที่ได้เป็นจำนวนเต็มเท่าของ e เสมอ ซึ่งเป็นหลักฐานว่าประจุเป็นจำนวนเท่า',
        en: 'Where the field is uniform (E along x), the force per unit charge is E, so the work per unit charge in moving a distance x along the field is `V = Ex` (from W = Fx).\n\nThe field between two large, oppositely charged parallel plates is uniform. For plates a distance d apart with potential difference V: `V = Ed`, or `E = V/d`. This is why the field unit **V/m equals N/C**.\n\n- E points from **high to low potential** (from the positive plate to the negative one).\n- Moving at right angles to the field does not change the potential (equipotentials are perpendicular to field lines).\n\n**The oil-drop (Millikan) idea:** an oil drop of mass m floats between horizontal plates when the upward electric force equals its weight: `qE = mg`, so `q = mgd/V`. The result always comes out a whole multiple of e, evidence that charge is quantized.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สนามสม่ำเสมอระหว่างแผ่นขนาน', en: 'Uniform field between parallel plates' },
      expr: 'V = E d      E = V / d      ({lifting a drop}: qE = mg)',
      vars: [
        { sym: 'd', meaning: { th: 'ระยะห่างระหว่างแผ่น (m)', en: 'plate separation (m)' } },
        { sym: 'E', meaning: { th: 'สนาม (V/m = N/C) ชี้จากแผ่นบวกไปแผ่นลบ', en: 'field (V/m = N/C), from the + plate to the − plate' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-accel',
      params: { V: 2000, d: 10, particle: 0 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่าง: อิเล็กตรอนเร่งผ่าน 2.0 kV ลองเปลี่ยนเป็นโปรตอนหรืออนุภาคแอลฟา พลังงานที่ได้ (eV) เท่ากับประจุ × V เสมอ แต่ความเร็วสุดท้ายต่างกันมากเพราะมวลต่างกัน และลองเปลี่ยนระยะ d: E และแรงเปลี่ยน แต่พลังงานที่ได้ไม่เปลี่ยน',
        en: 'It starts at the example: an electron accelerated through 2.0 kV. Switch to a proton or an alpha particle: the energy gained (eV) is always charge × V, but the final speeds differ hugely because the masses do. Change d: E and the force change, but the energy gained does not.',
      },
    },

    { kind: 'heading', text: { th: '5. หน่วยอิเล็กตรอนโวลต์ (Electron volt)', en: '5. The electron volt' } },
    {
      kind: 'text',
      body: {
        th: '**1 อิเล็กตรอนโวลต์ (eV)** คืองาน (พลังงาน) ที่ใช้พาประจุ +e ผ่านศักย์ที่เพิ่มขึ้น 1 V พอดี: `1 eV = (1.60 × 10⁻¹⁹ C)(1 V) = 1.60 × 10⁻¹⁹ J` เป็นหน่วยของ **พลังงาน** (ไม่ใช่ศักย์) เหมาะกับอนุภาคเล็ก ๆ\n\nทางลัด: อนุภาคที่มีประจุ Ne เร่งจากหยุดนิ่งผ่านความต่างศักย์ V จะได้พลังงานจลน์ **N × V eV** ทันที เช่น อิเล็กตรอนผ่าน 500 V ได้ 500 eV อนุภาคแอลฟา (ประจุ 2e) ผ่าน 500 V ได้ 1000 eV = 1 keV ถ้าจะหาความเร็ว ต้องแปลงเป็นจูลก่อน (× 1.60 × 10⁻¹⁹) แล้วใช้ `½mv² = KE`\n\nอนุภาคต่างชนิดที่มีพลังงานจลน์เท่ากัน ตัวที่เบากว่าเร็วกว่า: `v ∝ 1/√m`',
        en: '**One electron volt (eV)** is the work (energy) to carry a charge +e through a potential rise of exactly 1 V: `1 eV = (1.60 × 10⁻¹⁹ C)(1 V) = 1.60 × 10⁻¹⁹ J`. It is a unit of **energy** (not potential), handy for tiny particles.\n\nShortcut: a particle of charge Ne accelerated from rest through V volts gains **N × V eV** of kinetic energy at once. An electron through 500 V gets 500 eV; an alpha particle (charge 2e) through 500 V gets 1000 eV = 1 keV. To find a speed, convert to joules first (× 1.60 × 10⁻¹⁹) and use `½mv² = KE`.\n\nFor different particles with the same KE, the lighter one is faster: `v ∝ 1/√m`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อิเล็กตรอนโวลต์', en: 'The electron volt' },
      expr: '1 eV = 1.60 × 10⁻¹⁹ J      energy {(eV)} = energy {(J)} / e      KE = N·V {eV}',
      vars: [{ sym: 'N', meaning: { th: 'ประจุของอนุภาคเป็นจำนวนเท่าของ e (อิเล็กตรอน/โปรตอน 1, แอลฟา 2)', en: 'charge of the particle in units of e (electron/proton 1, alpha 2)' } }],
    },

    { kind: 'heading', text: { th: '6. ตัวเก็บประจุ (Capacitor)', en: '6. The capacitor' } },
    {
      kind: 'text',
      body: {
        th: '**ตัวเก็บประจุ** คืออุปกรณ์ที่เก็บประจุ ส่วนใหญ่เป็นตัวนำสองชิ้นคั่นด้วยฉนวนหรือ **ไดอิเล็กทริก** เมื่อต่อกับแบตเตอรี่ ประจุ +Q ไปอยู่ที่แผ่นหนึ่ง และ −Q อยู่อีกแผ่น (ประจุรวมของตัวเก็บประจุเป็นศูนย์)\n\n**ความจุไฟฟ้า** `C = Q/V` = ขนาดประจุบนตัวนำ **แผ่นใดแผ่นหนึ่ง** หารด้วยความต่างศักย์ระหว่างตัวนำ หน่วยคือ **ฟารัด (F)** = C/V หนึ่งฟารัดใหญ่มาก ในวงจรจริงจึงเจอ μF (10⁻⁶), nF (10⁻⁹), pF (10⁻¹²)\n\nC เป็นสมบัติของรูปทรงและฉนวน ไม่ได้ขึ้นกับว่าต่อแบตเตอรี่กี่โวลต์ ต่อแรงดันสูงขึ้น 2 เท่า ประจุก็เพิ่ม 2 เท่า C เท่าเดิม แม้แต่ทรงกลมโลหะลูกเดียวก็มีความจุ (เทียบกับสิ่งแวดล้อม) `C = Q/V`\n\n**ในการบิน:** ไฟกะพริบ strobe กันชน (anti-collision) ใช้วงจรที่ประจุตัวเก็บประจุจนแรงดันสูงแล้วปล่อยพลังงานผ่านหลอดซีนอนในพริบตา และอุปกรณ์ avionics หลายตัวมีตัวเก็บประจุสำรอง (hold-up capacitor) ให้ทำงานต่อได้ช่วงไฟดับสั้น ๆ ขณะสลับแหล่งจ่ายไฟ',
        en: 'A **capacitor** is a device that stores charge, usually two conductors separated by an insulator, the **dielectric**. Connected to a battery, one plate gets +Q and the other −Q (the capacitor’s total charge is zero).\n\n**Capacitance** `C = Q/V` = the size of the charge on **either** conductor divided by the potential difference between them. Its unit is the **farad (F)** = C/V. One farad is huge, so real circuits use μF (10⁻⁶), nF (10⁻⁹) and pF (10⁻¹²).\n\nC depends on the shape and the insulator, not on the battery voltage: double the voltage and the charge doubles, C stays put. Even a single metal sphere has a capacitance (relative to its surroundings), `C = Q/V`.\n\n**In aviation:** anti-collision strobe lights charge a capacitor to a high voltage and dump its energy through a xenon tube in a flash, and many avionics units carry hold-up capacitors that keep them running through the brief power gap while the electrical system switches sources.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'นิยามความจุไฟฟ้า', en: 'Definition of capacitance' },
      expr: 'C = Q / V      Q = C V',
      vars: [
        { sym: 'Q', meaning: { th: 'ขนาดประจุบนแผ่นใดแผ่นหนึ่ง (C)', en: 'size of the charge on either plate (C)' } },
        { sym: 'V', meaning: { th: 'ความต่างศักย์ระหว่างแผ่น (V)', en: 'potential difference between the plates (V)' } },
        { sym: 'C', meaning: { th: 'ความจุ (F)', en: 'capacitance (F)' } },
      ],
    },

    { kind: 'heading', text: { th: '7. ตัวเก็บประจุแผ่นขนาน (Parallel-plate capacitor)', en: '7. The parallel-plate capacitor' } },
    {
      kind: 'text',
      body: {
        th: 'แผ่นตัวนำสองแผ่น พื้นที่ด้านที่หันเข้าหากันแผ่นละ A ห่างกันระยะเล็ก ๆ d มีความจุ `C = Kε₀A/d`\n\n- พื้นที่ **มากขึ้น** → เก็บประจุได้มากขึ้น → C มากขึ้น\n- ระยะห่าง **น้อยลง** → C มากขึ้น (A ×2 และ d ×½ ทำให้ C ×4)\n- ใส่ **ไดอิเล็กทริก** ค่าคงที่ K เต็มช่อง → C มากขึ้น K เท่า (จริงสำหรับตัวเก็บประจุทุกรูปทรง)\n\n**ใส่ไดอิเล็กทริกแล้วเกิดอะไรขึ้น ขึ้นกับว่ายังต่อแบตเตอรี่อยู่หรือไม่:**\n\n- **ยังต่อแบตเตอรี่:** V คงที่ ประจุ `Q = CV` เพิ่ม K เท่า (ประจุเพิ่มไหลมาจากแบตเตอรี่) พลังงาน ½CV² เพิ่ม K เท่า\n- **ถอดแบตเตอรี่แล้ว (แยกโดดเดี่ยว):** Q คงที่ V = Q/C ลดลง K เท่า พลังงาน Q²/(2C) ลดลง K เท่า\n\nระวังหน่วย: `1 cm² = 10⁻⁴ m²`, `1 mm = 10⁻³ m` และ `ε₀ = 8.85 × 10⁻¹² F/m`',
        en: 'Two conducting plates, each facing the other with area A, a small distance d apart, have capacitance `C = Kε₀A/d`:\n\n- **larger** area → more room for charge → larger C;\n- **smaller** gap → larger C (A ×2 and d ×½ give C ×4);\n- filling the gap with a **dielectric** of constant K → C becomes K times larger (true for a capacitor of any shape).\n\n**What inserting a dielectric does depends on whether the battery is still connected:**\n\n- **Battery connected:** V is fixed, so `Q = CV` grows K times (the extra charge flows from the battery), and the energy ½CV² grows K times.\n- **Battery removed (isolated):** Q is fixed, so V = Q/C drops K times, and the energy Q²/(2C) drops K times.\n\nWatch the units: `1 cm² = 10⁻⁴ m²`, `1 mm = 10⁻³ m`, and `ε₀ = 8.85 × 10⁻¹² F/m`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความจุของตัวเก็บประจุแผ่นขนาน', en: 'Capacitance of a parallel-plate capacitor' },
      expr: 'C = K ε₀ A / d      ε₀ = 8.85 × 10⁻¹² F/m',
      vars: [
        { sym: 'A', meaning: { th: 'พื้นที่แผ่นด้านที่หันเข้าหากัน (m²)', en: 'facing area of each plate (m²)' } },
        { sym: 'd', meaning: { th: 'ระยะห่างระหว่างแผ่น (m)', en: 'gap between the plates (m)' } },
        { sym: 'K', meaning: { th: 'ค่าคงที่ไดอิเล็กทริก = ε/ε₀ (อากาศ/สุญญากาศ = 1)', en: 'dielectric constant = ε/ε₀ (air/vacuum = 1)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-capacitor',
      params: { A: 150, d: 1.5, K: 1, V: 200 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อ 4 ลองลด d ลงครึ่งหนึ่ง C เป็น 2 เท่า และลองเพิ่ม K ทั้งแบบ "ต่อแบตเตอรี่" (V คงที่ Q เพิ่ม) และแบบ "ถอดแบตเตอรี่" (Q คงที่ V ลด) แล้วดูพลังงานที่เก็บไว้',
        en: 'It starts at example 4. Halve d and C doubles. Raise K with the battery "connected" (V fixed, Q grows) and "removed" (Q fixed, V drops), and watch the stored energy.',
      },
    },

    { kind: 'heading', text: { th: '8. ตัวเก็บประจุต่อขนานและอนุกรม (Capacitors in parallel and series)', en: '8. Capacitors in parallel and series' } },
    {
      kind: 'text',
      body: {
        th: '**ต่อขนาน (parallel):** ทุกตัวได้ **แรงดันเท่ากัน** (ต่อคร่อมจุดสองจุดเดียวกัน) ประจุรวมคือผลรวม `Q = Q₁ + Q₂ + …` จึงได้ `C_eq = C₁ + C₂ + …` (เหมือนเพิ่มพื้นที่แผ่น) ความจุรวมมากกว่าตัวที่มากที่สุด\n\n**ต่ออนุกรม (series):** ทุกตัวมี **ประจุเท่ากัน** (ประจุที่ย้ายเข้าแผ่นแรกดันประจุเท่ากันออกจากแผ่นถัดไป) แรงดันรวม `V = V₁ + V₂ + …` จึงได้ `1/C_eq = 1/C₁ + 1/C₂ + …` (เหมือนเพิ่มระยะห่างแผ่น) ความจุรวม **น้อยกว่าตัวที่น้อยที่สุด** สองตัว: `C_eq = C₁C₂/(C₁ + C₂)`\n\nในการต่ออนุกรม แรงดันแบ่ง **ผกผัน** กับ C: ตัวที่ C เล็กได้แรงดันมาก (V = Q/C, Q เท่ากัน)\n\n**จำให้ขึ้นใจ:** กฎของตัวเก็บประจุ **กลับกัน** กับตัวต้านทาน ตัวเก็บประจุขนานบวกกันตรง ๆ แต่ตัวต้านทานอนุกรมจึงบวกกันตรง ๆ\n\n**ตัวเก็บประจุที่ชาร์จแล้วนำมาต่อกัน:** ประจุรวมคงที่ (ไม่มีทางไป) และสุดท้ายแรงดันเท่ากัน:\n\n- ต่อขั้วเหมือนกันเข้าหากัน (+ กับ +): `V = (Q₁ + Q₂)/(C₁ + C₂)`\n- ต่อขั้วต่างกัน (+ กับ −): ประจุหักล้างกันบางส่วน `V = |Q₁ − Q₂|/(C₁ + C₂)`',
        en: '**Parallel:** every capacitor has the **same voltage** (they sit across the same two points). The total charge is the sum `Q = Q₁ + Q₂ + …`, so `C_eq = C₁ + C₂ + …` (like adding plate area). The total exceeds the largest one.\n\n**Series:** every capacitor carries the **same charge** (charge pushed onto one plate drives an equal charge off the next). The voltages add, `V = V₁ + V₂ + …`, so `1/C_eq = 1/C₁ + 1/C₂ + …` (like widening the gap). The total is **less than the smallest** one. For two: `C_eq = C₁C₂/(C₁ + C₂)`.\n\nIn series the voltage splits **inversely** with C: the small capacitor gets the big voltage (V = Q/C with equal Q).\n\n**Remember:** the capacitor rules are the **reverse** of the resistor rules. Capacitors in parallel add directly; resistors in series add directly.\n\n**Charged capacitors connected together:** the total charge cannot escape, and they end at a common voltage:\n\n- like plates joined (+ to +): `V = (Q₁ + Q₂)/(C₁ + C₂)`;\n- opposite plates joined (+ to −): the charges partly cancel, `V = |Q₁ − Q₂|/(C₁ + C₂)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความจุรวม', en: 'Equivalent capacitance' },
      expr: 'Parallel: C_eq = C₁ + C₂ + C₃ …\nSeries: 1/C_eq = 1/C₁ + 1/C₂ + 1/C₃ …',
      vars: [
        { sym: 'ขนาน / parallel', meaning: { th: 'V เท่ากันทุกตัว Q รวม = ผลรวม', en: 'same V on each; total Q is the sum' } },
        { sym: 'อนุกรม / series', meaning: { th: 'Q เท่ากันทุกตัว V รวม = ผลรวม', en: 'same Q on each; total V is the sum' } },
      ],
    },

    { kind: 'heading', text: { th: '9. พลังงานที่เก็บในตัวเก็บประจุ (Energy stored in a capacitor)', en: '9. Energy stored in a capacitor' } },
    {
      kind: 'text',
      body: {
        th: 'ตอนเริ่มชาร์จ ตัวเก็บประจุยังไม่มีแรงดัน การย้ายประจุแรก ๆ จึงแทบไม่ต้องทำงาน แรงดันค่อย ๆ เพิ่มจาก 0 ถึง V ตามประจุ แรงดันเฉลี่ยตลอดการชาร์จจึงเป็น V/2 งานทั้งหมด = Q × V/2 นี่คือที่มาของ **½** ในสูตร\n\nพลังงานเก็บอยู่ในสนามไฟฟ้าระหว่างแผ่น เลือกสูตรตามข้อมูลที่มี:\n\n- รู้ Q กับ V: `½QV`\n- รู้ C กับ V (ต่อแบตเตอรี่): `½CV²` แรงดัน ×2 พลังงาน ×4\n- รู้ Q กับ C (ตัวเก็บประจุโดดเดี่ยว): `½Q²/C`\n\nตัวเก็บประจุหลายตัว: พลังงานรวม = ผลรวมของแต่ละตัว = `½C_eq V²` ของทั้งชุด',
        en: 'At the start of charging the capacitor has no voltage, so the first bits of charge cost almost no work. The voltage climbs from 0 to V along with the charge, so the average voltage during charging is V/2 and the total work is Q × V/2. That is where the **½** comes from.\n\nThe energy is stored in the electric field between the plates. Pick the form that matches your data:\n\n- Q and V known: `½QV`;\n- C and V known (battery connected): `½CV²`; double the voltage, four times the energy;\n- Q and C known (isolated capacitor): `½Q²/C`.\n\nSeveral capacitors: the total energy is the sum of each one’s, equal to `½C_eq V²` for the whole set.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานในตัวเก็บประจุ', en: 'Energy in a capacitor' },
      expr: 'PE = ½ Q V = ½ C V² = Q² / (2C)',
      vars: [{ sym: 'PE', meaning: { th: 'พลังงานที่เก็บไว้ (J)', en: 'stored energy (J)' } }],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'ต้องทำงานเท่าใดเพื่อพาประจุ +2.0 μC จากจุดที่มีศักย์ 40 V ไปยังจุดที่มีศักย์ 250 V',
        en: 'How much work is needed to carry a +2.0 μC charge from a point at 40 V to a point at 250 V?',
      },
      choices: ['4.2 × 10⁻⁴ J', '−4.2 × 10⁻⁴ J', '5.8 × 10⁻⁴ J', '4.2 × 10² J', NONE],
      answer: 0,
      steps: [
        { th: '`W = q(V_B − V_A) = (2.0 × 10⁻⁶)(250 − 40)`', en: '`W = q(V_B − V_A) = (2.0 × 10⁻⁶)(250 − 40)`' },
        { th: '`= (2.0 × 10⁻⁶)(210) = 4.2 × 10⁻⁴ J` เป็นบวก เพราะดันประจุบวกขึ้นสู่ศักย์สูง ตอบ A', en: '`= (2.0 × 10⁻⁶)(210) = 4.2 × 10⁻⁴ J`, positive because a positive charge is pushed up to higher potential. Answer A.' },
        { th: '−4.2 × 10⁻⁴ J คือกลับลำดับเป็น V_A − V_B, 5.8 × 10⁻⁴ J คือเอาศักย์มาบวกกัน 4.2 × 10² J คือลืมแปลง μC', en: '−4.2 × 10⁻⁴ J reverses the order (V_A − V_B); 5.8 × 10⁻⁴ J adds the potentials; 4.2 × 10² J forgets to convert μC.' },
      ],
      calc: { got: () => 2e-6 * (250 - 40) / 1e-4, want: 4.2, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'จุด P อยู่ห่างจากประจุ +3.0 nC เป็นระยะ 0.30 m และห่างจากประจุ −2.0 nC เป็นระยะ 0.10 m ศักย์ไฟฟ้าสัมบูรณ์ที่ P เท่าใด (k = 8.99 × 10⁹ N·m²/C²)',
        en: 'Point P is 0.30 m from a +3.0 nC charge and 0.10 m from a −2.0 nC charge. What is the absolute potential at P? (k = 8.99 × 10⁹ N·m²/C²)',
      },
      choices: ['270 V', '89.9 V', '−1.50 × 10³ V', '−89.9 V', NONE],
      answer: 3,
      steps: [
        { th: 'ศักย์เป็นสเกลาร์ บวกกันตรง ๆ โดยใส่เครื่องหมาย: `V = k(q₁/r₁ + q₂/r₂)`', en: 'Potential is a scalar: add with signs, `V = k(q₁/r₁ + q₂/r₂)`.' },
        { th: '`= 8.99 × 10⁹ (3.0 × 10⁻⁹/0.30 − 2.0 × 10⁻⁹/0.10) = 8.99 × 10⁹ (1.0 − 2.0) × 10⁻⁸`', en: '`= 8.99 × 10⁹ (3.0 × 10⁻⁹/0.30 − 2.0 × 10⁻⁹/0.10) = 8.99 × 10⁹ (1.0 − 2.0) × 10⁻⁸`' },
        { th: '`= −89.9 V` ตอบ D (270 V คือไม่ใส่เครื่องหมายลบ −1.50 × 10³ V คือหารด้วย r² เหมือนสนาม)', en: '`= −89.9 V`. Answer D. (270 V drops the minus sign; −1.50 × 10³ V divides by r² as if it were a field.)' },
      ],
      calc: { got: () => k * (3e-9 / 0.3 - 2e-9 / 0.1), want: -89.9, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'อิเล็กตรอนเริ่มจากหยุดนิ่งและถูกเร่งผ่านความต่างศักย์ 2.0 kV ความเร็วสุดท้ายเท่าใด (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg)',
        en: 'An electron starts from rest and is accelerated through a potential difference of 2.0 kV. What is its final speed? (e = 1.60 × 10⁻¹⁹ C, mₑ = 9.11 × 10⁻³¹ kg)',
      },
      choices: ['1.87 × 10⁷ m/s', '2.65 × 10⁷ m/s', '6.19 × 10⁵ m/s', '7.03 × 10¹⁴ m/s', NONE],
      answer: 1,
      steps: [
        { th: 'พลังงานที่ได้ `KE = eV = 2.0 keV = (1.60 × 10⁻¹⁹)(2000) = 3.2 × 10⁻¹⁶ J`', en: 'Energy gained `KE = eV = 2.0 keV = (1.60 × 10⁻¹⁹)(2000) = 3.2 × 10⁻¹⁶ J`.' },
        { th: '`½mv² = KE` → `v = √(2KE/m) = √(2 × 3.2 × 10⁻¹⁶ / 9.11 × 10⁻³¹) = √(7.03 × 10¹⁴) = 2.65 × 10⁷ m/s` ตอบ B', en: '`½mv² = KE` → `v = √(2KE/m) = √(2 × 3.2 × 10⁻¹⁶ / 9.11 × 10⁻³¹) = √(7.03 × 10¹⁴) = 2.65 × 10⁷ m/s`. Answer B.' },
        { th: '1.87 × 10⁷ ลืมเลข 2 ใน 2KE, 6.19 × 10⁵ ใช้มวลโปรตอน, 7.03 × 10¹⁴ ลืมถอดราก', en: '1.87 × 10⁷ drops the 2 in 2KE; 6.19 × 10⁵ uses the proton mass; 7.03 × 10¹⁴ forgets the root.' },
      ],
      calc: { got: () => Math.sqrt((2 * e * 2000) / me) / 1e7, want: 2.65, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ตัวเก็บประจุแผ่นขนาน แผ่นละ 150 cm² ห่างกัน 1.5 mm มีอากาศคั่น ความจุเท่าใด (ε₀ = 8.85 × 10⁻¹² F/m)',
        en: 'A parallel-plate capacitor has plates of 150 cm² each, 1.5 mm apart, with air between. What is its capacitance? (ε₀ = 8.85 × 10⁻¹² F/m)',
      },
      choices: ['8.85 pF', '177 pF', '88.5 pF', '8.85 × 10⁵ pF', NONE],
      answer: 2,
      steps: [
        { th: 'แปลงหน่วย: `A = 150 × 10⁻⁴ = 1.5 × 10⁻² m²`, `d = 1.5 × 10⁻³ m`, อากาศ `K = 1`', en: 'Convert: `A = 150 × 10⁻⁴ = 1.5 × 10⁻² m²`, `d = 1.5 × 10⁻³ m`, air `K = 1`.' },
        { th: '`C = Kε₀A/d = (8.85 × 10⁻¹²)(1.5 × 10⁻²)/(1.5 × 10⁻³) = 8.85 × 10⁻¹¹ F = 88.5 pF` ตอบ C', en: '`C = Kε₀A/d = (8.85 × 10⁻¹²)(1.5 × 10⁻²)/(1.5 × 10⁻³) = 8.85 × 10⁻¹¹ F = 88.5 pF`. Answer C.' },
        { th: 'ถ้าต่อกับ 200 V: `Q = CV = 17.7 nC` และ `PE = ½CV² = 1.77 μJ` (8.85 × 10⁵ pF คือไม่แปลง cm², 8.85 pF คือใช้ d = 1.5 cm)', en: 'On 200 V: `Q = CV = 17.7 nC` and `PE = ½CV² = 1.77 μJ`. (8.85 × 10⁵ pF leaves cm² unconverted; 8.85 pF uses d = 1.5 cm.)' },
      ],
      calc: { got: () => (eps0 * 150e-4) / 1.5e-3 / 1e-12, want: 88.5, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ตัวเก็บประจุ 6.0 μF และ 3.0 μF ต่ออนุกรมกันแล้วต่อกับแบตเตอรี่ 24 V แรงดันคร่อมตัวเก็บประจุ 3.0 μF เท่าใด',
        en: 'A 6.0 μF and a 3.0 μF capacitor are connected in series across a 24 V battery. What is the voltage across the 3.0 μF capacitor?',
      },
      choices: ['8.0 V', '12 V', '24 V', '16 V', NONE],
      answer: 3,
      steps: [
        { th: 'อนุกรม: `C_eq = (6.0 × 3.0)/(6.0 + 3.0) = 2.0 μF`', en: 'Series: `C_eq = (6.0 × 3.0)/(6.0 + 3.0) = 2.0 μF`.' },
        { th: 'ประจุบนทุกตัวเท่ากัน: `Q = C_eq V = 2.0 μF × 24 V = 48 μC`', en: 'Every capacitor carries the same charge: `Q = C_eq V = 2.0 μF × 24 V = 48 μC`.' },
        { th: '`V₃ = Q/C = 48/3.0 = 16 V` (ส่วน 6.0 μF ได้ 8.0 V รวม 24 V พอดี) ตัว C เล็กได้แรงดันมาก ตอบ D', en: '`V₃ = Q/C = 48/3.0 = 16 V` (the 6.0 μF gets 8.0 V; together 24 V). The smaller C takes the bigger voltage. Answer D.' },
      ],
      calc: { got: () => ((6 * 3) / (6 + 3)) * 24 / 3, want: 16 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'แผ่นโลหะขนานห่างกัน 4.0 mm ต่อความต่างศักย์ 600 V สนามไฟฟ้าระหว่างแผ่นเท่าใด', en: 'Parallel plates 4.0 mm apart are held at 600 V. What is the field between them?' },
      choices: ['2.4 V/m', '1.5 × 10⁵ V/m', '150 V/m', '2.4 × 10³ V/m'],
      answer: 1,
      why: { th: '`E = V/d = 600 / 0.0040 = 1.5 × 10⁵ V/m` (150 V/m คือใช้ d เป็นมิลลิเมตรโดยไม่แปลง 2.4 คือคูณแทนหาร)', en: '`E = V/d = 600 / 0.0040 = 1.5 × 10⁵ V/m`. (150 V/m leaves d in millimetres; 2.4 multiplies instead of dividing.)' },
      calc: { got: () => 600 / 0.004 / 1e5, want: 1.5, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: {
        th: 'หยดน้ำมันมวล 4.8 × 10⁻¹⁵ kg ลอยนิ่งระหว่างแผ่นขนานแนวราบที่ห่างกัน 1.0 cm เมื่อต่อ 980 V หยดน้ำมันมีประจุเท่ากับอิเล็กตรอนกี่ตัว (g = 9.8 m/s², e = 1.60 × 10⁻¹⁹ C)',
        en: 'A 4.8 × 10⁻¹⁵ kg oil drop floats between horizontal plates 1.0 cm apart held at 980 V. Its charge equals how many electron charges? (g = 9.8 m/s², e = 1.60 × 10⁻¹⁹ C)',
      },
      choices: ['2', '30', '3', '300'],
      answer: 2,
      why: { th: 'สมดุล `qE = mg` และ `E = V/d` → `q = mgd/V = (4.8 × 10⁻¹⁵)(9.8)(0.010)/980 = 4.8 × 10⁻¹⁹ C` = `4.8 × 10⁻¹⁹ / 1.60 × 10⁻¹⁹ = 3` ตัว (300 คือใช้ d = 1.0 m)', en: 'Balance `qE = mg` with `E = V/d`: `q = mgd/V = (4.8 × 10⁻¹⁵)(9.8)(0.010)/980 = 4.8 × 10⁻¹⁹ C` = `4.8 × 10⁻¹⁹ / 1.60 × 10⁻¹⁹ = 3` charges. (300 uses d = 1.0 m.)' },
      calc: { got: () => (4.8e-15 * g * 0.01) / 980 / e, want: 3, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ตัวเก็บประจุต่อกับแบตเตอรี่ค้างไว้ แล้วสอดไดอิเล็กทริก K = 4 เข้าไปเต็มช่อง ข้อใดถูก', en: 'A capacitor stays connected to a battery while a K = 4 dielectric is slid in to fill the gap. Which is true?' },
      choices: [
        { th: 'V ลดเหลือ 1/4 ประจุเท่าเดิม', en: 'V drops to 1/4; the charge is unchanged.' },
        { th: 'ประจุเพิ่ม 4 เท่า V เท่าเดิม', en: 'The charge grows 4 times; V is unchanged.' },
        { th: 'C ลดเหลือ 1/4', en: 'C drops to 1/4.' },
        { th: 'ทุกอย่างเท่าเดิม', en: 'Nothing changes.' },
      ],
      answer: 1,
      why: { th: 'แบตเตอรี่ตรึง V ไว้ C เพิ่ม K = 4 เท่า จึง `Q = CV` เพิ่ม 4 เท่า (ตัวเลือกแรกเป็นกรณีถอดแบตเตอรี่ออกก่อน)', en: 'The battery fixes V; C grows by K = 4, so `Q = CV` grows 4 times. (The first choice is the battery-removed case.)' },
    },
    {
      kind: 'check',
      q: { th: 'ไฟ strobe ของเครื่องบินใช้ตัวเก็บประจุ 100 μF ชาร์จถึง 400 V พลังงานที่ปล่อยออกในหนึ่งแฟลชเท่าใด', en: 'An aircraft strobe uses a 100 μF capacitor charged to 400 V. How much energy does one flash release?' },
      choices: ['16 J', '0.02 J', '4.0 J', '8.0 J'],
      answer: 3,
      why: { th: '`PE = ½CV² = ½ × 100 × 10⁻⁶ × 400² = 8.0 J` (16 J คือลืม ½, 0.02 J คือ ½CV ไม่ยกกำลังสอง)', en: '`PE = ½CV² = ½ × 100 × 10⁻⁶ × 400² = 8.0 J`. (16 J forgets the ½; 0.02 J is ½CV without the square.)' },
      calc: { got: () => 0.5 * 100e-6 * 400 ** 2, want: 8 },
    },
    {
      kind: 'check',
      q: { th: 'ปล่อยอิเล็กตรอนจากหยุดนิ่งระหว่างแผ่นขนานที่มีประจุ อิเล็กตรอนจะเคลื่อนที่ไปทางใด', en: 'An electron is released from rest between charged parallel plates. Which way does it go?' },
      choices: [
        { th: 'ไปทางแผ่นบวก (ศักย์สูง) PE ลด KE เพิ่ม', en: 'Toward the positive plate (high potential); PE falls, KE rises.' },
        { th: 'ไปทางแผ่นลบ (ศักย์ต่ำ) ตามทิศสนาม', en: 'Toward the negative plate (low potential), along the field.' },
        { th: 'อยู่นิ่ง เพราะสนามสม่ำเสมอ', en: 'It stays put, because the field is uniform.' },
        { th: 'เคลื่อนที่ขนานแผ่น', en: 'It moves parallel to the plates.' },
      ],
      answer: 0,
      why: { th: 'อิเล็กตรอนถูกแรงสวนทางสนาม คือไปหาแผ่นบวก ซึ่งเป็นศักย์สูง ประจุลบ "ตก" ผ่านศักย์ที่เพิ่มขึ้น PE จึงลดและกลายเป็น KE', en: 'The force on an electron is opposite to the field, toward the positive plate, which is at high potential. A negative charge "falls" through a potential rise, so its PE drops and becomes KE.' },
    },
    {
      kind: 'check',
      q: { th: 'ตัวเก็บประจุ 3.0 μF และ 5.0 μF ต่อขนานกันคร่อมแหล่งจ่าย 12 V ประจุรวมที่เก็บได้เท่าใด', en: 'A 3.0 μF and a 5.0 μF capacitor in parallel sit across 12 V. What total charge do they store?' },
      choices: ['22.5 μC', '1.5 μC', '96 μC', '60 μC'],
      answer: 2,
      why: { th: 'ขนาน: `C_eq = 3.0 + 5.0 = 8.0 μF` และ `Q = C_eq V = 8.0 × 12 = 96 μC` (22.5 μC คือคิดเป็นอนุกรม 60 μC คือนับแค่ตัว 5.0 μF)', en: 'Parallel: `C_eq = 3.0 + 5.0 = 8.0 μF`, `Q = C_eq V = 8.0 × 12 = 96 μC`. (22.5 μC treats them as series; 60 μC counts only the 5.0 μF.)' },
      calc: { got: () => (3 + 5) * 12, want: 96 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- **ศักย์เป็นสเกลาร์** บวกกันตรง ๆ แต่ใส่เครื่องหมายประจุด้วย **สนามเป็นเวกเตอร์** ต้องรวมแบบเวกเตอร์\n- ศักย์ `kq/r` (1/r) กับสนาม `kq/r²` (1/r²) อย่าสลับกัน\n- `W = qΔV`: ระวังเครื่องหมายของอิเล็กตรอน\n- eV เป็นหน่วยพลังงาน แอลฟาผ่าน V โวลต์ได้ 2V eV\n- ลืม ½ ในพลังงานตัวเก็บประจุ\n- กฎอนุกรม/ขนานของตัวเก็บประจุกลับกันกับตัวต้านทาน\n- ไดอิเล็กทริก: ต่อแบตเตอรี่อยู่ → V คงที่ ถอดแล้ว → Q คงที่\n- แปลงหน่วย cm² → m² (× 10⁻⁴), pF = 10⁻¹² F',
        en: 'Where people slip in this chapter:\n\n- **Potential is a scalar**: add directly, but with the charges’ signs. **Field is a vector**: add as vectors.\n- Potential `kq/r` (1/r) versus field `kq/r²` (1/r²): don’t swap them.\n- `W = qΔV`: watch the electron’s sign.\n- The eV is a unit of energy; an alpha through V volts gains 2V eV.\n- Forgetting the ½ in capacitor energy.\n- Capacitor series/parallel rules are the reverse of resistor rules.\n- Dielectric: battery connected → V fixed; disconnected → Q fixed.\n- Convert cm² → m² (× 10⁻⁴); pF = 10⁻¹² F.',
      },
    },
    { kind: 'see', to: 'tang/physics/electric-field', label: { th: 'ทบทวน: กฎของคูลอมบ์และสนามไฟฟ้า', en: "Review: Coulomb's law and fields" } },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: งานและพลังงาน (KE = ½mv²)', en: 'Review: work and energy (KE = ½mv²)' } },
    { kind: 'see', to: 'tang/physics/ohms-law', label: { th: 'ต่อด้วย: กระแส ความต้านทาน และกฎของโอห์ม', en: "Next up: current, resistance and Ohm's law" } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'เติมหน่วยให้ถูก: `1 V = 1 …`', en: 'Fill in the unit: `1 V = 1 …`' },
      choices: ['J/C', 'C/J', 'N/C', 'J·C', NONE],
      answer: 0,
      explain: { th: 'ความต่างศักย์ = งานต่อหนึ่งหน่วยประจุ `1 V = 1 J/C` (N/C เป็นหน่วยของสนาม)', en: 'Potential difference is work per unit charge: `1 V = 1 J/C`. (N/C is a unit of field.)' },
      lesson: 'tang/physics/capacitance',
    },
    {
      id: 'q2',
      q: { th: 'ต้องทำงานเท่าใดเพื่อพาประจุ +3.0 μC จากจุด A ที่มีศักย์ −20 V ไปยังจุด B ที่มีศักย์ +100 V', en: 'How much work is needed to carry a +3.0 μC charge from point A at −20 V to point B at +100 V?' },
      choices: ['2.4 × 10⁻⁴ J', '−3.6 × 10⁻⁴ J', '3.6 × 10⁻⁴ J', '3.0 × 10⁻⁴ J', NONE],
      answer: 2,
      explain: { th: '`W = q(V_B − V_A) = 3.0 × 10⁻⁶ × (100 − (−20)) = 3.0 × 10⁻⁶ × 120 = 3.6 × 10⁻⁴ J` (2.4 × 10⁻⁴ คือคิด 100 − 20 ลืมเครื่องหมายลบ)', en: '`W = q(V_B − V_A) = 3.0 × 10⁻⁶ × (100 − (−20)) = 3.0 × 10⁻⁶ × 120 = 3.6 × 10⁻⁴ J`. (2.4 × 10⁻⁴ uses 100 − 20, losing the minus sign.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => (3e-6 * (100 - -20)) / 1e-4, want: 3.6, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'ศักย์ไฟฟ้าที่ระยะ 0.20 m จากจุดประจุ +5.0 nC เท่าใด (k = 8.99 × 10⁹ N·m²/C²)', en: 'What is the potential 0.20 m from a +5.0 nC point charge? (k = 8.99 × 10⁹ N·m²/C²)' },
      choices: ['1.12 × 10³ V', '225 V', '45.0 V', '−225 V', NONE],
      answer: 1,
      explain: { th: '`V = kq/r = 8.99 × 10⁹ × 5.0 × 10⁻⁹ / 0.20 = 225 V` (1.12 × 10³ V คือหารด้วย r² ซึ่งเป็นสูตรสนาม)', en: '`V = kq/r = 8.99 × 10⁹ × 5.0 × 10⁻⁹ / 0.20 = 225 V`. (1.12 × 10³ V divides by r², the field formula.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => (k * 5e-9) / 0.2, want: 225, tol: 0.5 },
    },
    {
      id: 'q4',
      q: { th: 'มีประจุ +q, +q, −q, −q วางที่มุมของสี่เหลี่ยมจัตุรัส (สองบวกอยู่ติดกัน) ที่จุดศูนย์กลางของสี่เหลี่ยม ข้อใดถูก', en: 'Charges +q, +q, −q, −q sit at the corners of a square (the two positives side by side). At the centre of the square, which is true?' },
      choices: [
        { th: 'ศักย์เป็นศูนย์ และสนามเป็นศูนย์', en: 'The potential is zero and the field is zero.' },
        { th: 'ศักย์ไม่เป็นศูนย์ แต่สนามเป็นศูนย์', en: 'The potential is not zero, but the field is zero.' },
        { th: 'ศักย์ไม่เป็นศูนย์ และสนามไม่เป็นศูนย์', en: 'Neither the potential nor the field is zero.' },
        { th: 'ศักย์เป็นศูนย์ แต่สนามไม่เป็นศูนย์ (ชี้ไปทางด้านประจุลบ)', en: 'The potential is zero, but the field is not (it points toward the negative side).' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'ศักย์เป็นสเกลาร์: ทุกมุมห่างจากศูนย์กลางเท่ากัน `k(q + q − q − q)/r = 0` แต่สนามเป็นเวกเตอร์ สนามจากประจุบวกชี้ออกจากมัน และจากประจุลบชี้เข้าหามัน ทุกตัวจึงมีส่วนชี้ไปทางด้านประจุลบ รวมกันไม่เป็นศูนย์', en: 'Potential is a scalar: every corner is the same distance away, so `k(q + q − q − q)/r = 0`. The field is a vector: the positives push away and the negatives pull in, so every contribution has a part pointing to the negative side, and they do not cancel.' },
      lesson: 'tang/physics/capacitance',
    },
    {
      id: 'q5',
      q: { th: 'แผ่นขนานห่างกัน 2.5 mm ต่อความต่างศักย์ 50 V สนามไฟฟ้าระหว่างแผ่นเท่าใด', en: 'Parallel plates 2.5 mm apart are at a potential difference of 50 V. What is the field between them?' },
      choices: ['2.0 × 10⁴ V/m', '125 V/m', '20 V/m', '0.125 V/m', NONE],
      answer: 0,
      explain: { th: '`E = V/d = 50 / 2.5 × 10⁻³ = 2.0 × 10⁴ V/m` (20 V/m คือใช้ d เป็น mm โดยไม่แปลง)', en: '`E = V/d = 50 / 2.5 × 10⁻³ = 2.0 × 10⁴ V/m`. (20 V/m leaves d in mm.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 50 / 2.5e-3 / 1e4, want: 2, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'โปรตอนเริ่มจากหยุดนิ่งถูกเร่งผ่านความต่างศักย์ 1500 V ความเร็วสุดท้ายเท่าใด (e = 1.60 × 10⁻¹⁹ C, mₚ = 1.67 × 10⁻²⁷ kg)', en: 'A proton starts from rest and is accelerated through 1500 V. What is its final speed? (e = 1.60 × 10⁻¹⁹ C, mₚ = 1.67 × 10⁻²⁷ kg)' },
      choices: ['3.79 × 10⁵ m/s', '2.30 × 10⁷ m/s', '2.87 × 10¹¹ m/s', '5.36 × 10⁵ m/s', NONE],
      answer: 3,
      explain: { th: '`KE = eV = 1.60 × 10⁻¹⁹ × 1500 = 2.4 × 10⁻¹⁶ J` แล้ว `v = √(2KE/m) = √(2 × 2.4 × 10⁻¹⁶ / 1.67 × 10⁻²⁷) = 5.36 × 10⁵ m/s` (3.79 × 10⁵ ลืมเลข 2, 2.30 × 10⁷ ใช้มวลอิเล็กตรอน, 2.87 × 10¹¹ ลืมถอดราก)', en: '`KE = eV = 1.60 × 10⁻¹⁹ × 1500 = 2.4 × 10⁻¹⁶ J`, then `v = √(2KE/m) = √(2 × 2.4 × 10⁻¹⁶ / 1.67 × 10⁻²⁷) = 5.36 × 10⁵ m/s`. (3.79 × 10⁵ drops the 2; 2.30 × 10⁷ uses the electron mass; 2.87 × 10¹¹ forgets the root.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => Math.sqrt((2 * e * 1500) / mp) / 1e5, want: 5.36, tol: 0.005 },
    },
    {
      id: 'q7',
      q: { th: 'อนุภาคแอลฟา (ประจุ +2e) เริ่มจากหยุดนิ่งตกผ่านความต่างศักย์ 250 V ได้พลังงานจลน์เท่าใด', en: 'An alpha particle (charge +2e) falls from rest through a potential difference of 250 V. How much kinetic energy does it gain?' },
      choices: ['250 eV', '500 eV', '125 eV', '1000 eV', NONE],
      answer: 1,
      explain: { th: 'ประจุ 2e ผ่าน 250 V ได้ `KE = 2 × 250 = 500 eV` (250 eV คือลืมว่าแอลฟามีประจุ 2e)', en: 'Charge 2e through 250 V gains `KE = 2 × 250 = 500 eV`. (250 eV forgets that an alpha carries 2e.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 2 * 250, want: 500 },
    },
    {
      id: 'q8',
      q: { th: 'ตัวเก็บประจุเก็บประจุ 12 μC เมื่อแรงดันคร่อม 6.0 V ความจุเท่าใด', en: 'A capacitor holds 12 μC at 6.0 V. What is its capacitance?' },
      choices: ['2.0 μF', '72 μF', '0.50 μF', '18 μF', NONE],
      answer: 0,
      explain: { th: '`C = Q/V = 12/6.0 = 2.0 μF` (72 คือคูณ 0.50 คือกลับเศษส่วน)', en: '`C = Q/V = 12/6.0 = 2.0 μF`. (72 multiplies; 0.50 inverts the ratio.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 12 / 6, want: 2 },
    },
    {
      id: 'q9',
      q: { th: 'ตัวเก็บประจุแผ่นขนาน ถ้าเพิ่มพื้นที่แผ่นเป็น 2 เท่า และลดระยะห่างแผ่นลงครึ่งหนึ่ง ความจุจะเป็นกี่เท่าของเดิม', en: 'A parallel-plate capacitor has its plate area doubled and its gap halved. Its capacitance becomes how many times the original?' },
      choices: ['1 เท่า / 1×', '2 เท่า / 2×', '1/4 เท่า / ¼×', '4 เท่า / 4×', NONE],
      answer: 3,
      explain: { th: '`C = Kε₀A/d` A ×2 ทำให้ C ×2 และ d ×½ ทำให้ C ×2 รวม ×4', en: '`C = Kε₀A/d`: A ×2 gives ×2 and d ×½ gives another ×2, so ×4.' },
      lesson: 'tang/physics/capacitance',
    },
    {
      id: 'q10',
      q: { th: 'ตัวเก็บประจุชาร์จถึง 90 V แล้วถอดออกจากแบตเตอรี่ จากนั้นสอดไดอิเล็กทริก K = 3 เข้าไปเต็มช่อง แรงดันคร่อมตัวเก็บประจุเป็นเท่าใด', en: 'A capacitor is charged to 90 V and disconnected from the battery. A K = 3 dielectric is then slid in to fill the gap. What is the voltage across it now?' },
      choices: ['270 V', '90 V', '30 V', '10 V', NONE],
      answer: 2,
      explain: { th: 'ถอดแบตเตอรี่แล้ว Q คงที่ C เพิ่ม 3 เท่า `V = Q/C` จึงลดเหลือ `90/3 = 30 V` (90 V คือกรณียังต่อแบตเตอรี่)', en: 'With the battery removed Q is fixed; C grows 3 times, so `V = Q/C` drops to `90/3 = 30 V`. (90 V is the battery-connected case.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 90 / 3, want: 30 },
    },
    {
      id: 'q11',
      q: { th: 'ตัวเก็บประจุ 2.0 μF, 3.0 μF และ 6.0 μF ต่ออนุกรมกัน ความจุรวมเท่าใด', en: 'Capacitors of 2.0 μF, 3.0 μF and 6.0 μF are connected in series. What is the equivalent capacitance?' },
      choices: ['11 μF', '1.0 μF', '3.7 μF', '0.33 μF', NONE],
      answer: 1,
      explain: { th: '`1/C = 1/2 + 1/3 + 1/6 = 3/6 + 2/6 + 1/6 = 1` → `C = 1.0 μF` น้อยกว่าตัวที่น้อยที่สุด (11 μF คือคิดเป็นขนาน)', en: '`1/C = 1/2 + 1/3 + 1/6 = 3/6 + 2/6 + 1/6 = 1`, so `C = 1.0 μF`, less than the smallest. (11 μF treats them as parallel.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 1 / (1 / 2 + 1 / 3 + 1 / 6), want: 1, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: { th: 'ตัวเก็บประจุ 5.0 μF ชาร์จถึง 300 V เก็บพลังงานไว้เท่าใด', en: 'A 5.0 μF capacitor is charged to 300 V. How much energy does it store?' },
      choices: ['0.45 J', '7.5 × 10⁻⁴ J', '1.5 × 10⁻³ J', '0.225 J', NONE],
      answer: 3,
      explain: { th: '`PE = ½CV² = ½ × 5.0 × 10⁻⁶ × 300² = 0.225 J` (0.45 J คือลืม ½, 7.5 × 10⁻⁴ J คือ ½CV, 1.5 × 10⁻³ J คือ Q = CV ไม่ใช่พลังงาน)', en: '`PE = ½CV² = ½ × 5.0 × 10⁻⁶ × 300² = 0.225 J`. (0.45 J forgets the ½; 7.5 × 10⁻⁴ J is ½CV; 1.5 × 10⁻³ is Q = CV, a charge.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => 0.5 * 5e-6 * 300 ** 2, want: 0.225, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'ประจุ +2.0 μC และ −3.0 μC อยู่ห่างกัน 0.30 m พลังงานศักย์ไฟฟ้าของระบบ (เทียบกับตอนอยู่ห่างกันมาก) เท่าใด (k = 8.99 × 10⁹ N·m²/C²)', en: 'Charges of +2.0 μC and −3.0 μC are 0.30 m apart. What is the electrical potential energy of the pair (zero when far apart)? (k = 8.99 × 10⁹ N·m²/C²)' },
      choices: ['+0.180 J', '−0.180 J', '−0.599 J', '+0.599 J', NONE],
      answer: 1,
      explain: { th: '`PE = kq₁q₂/r = 8.99 × 10⁹ × (2.0 × 10⁻⁶)(−3.0 × 10⁻⁶)/0.30 = −0.180 J` ค่าลบแปลว่าต้องใส่งาน 0.180 J จึงจะดึงประจุที่ดูดกันออกจากกันจนห่างมาก (−0.599 J คือหารด้วย r²)', en: '`PE = kq₁q₂/r = 8.99 × 10⁹ × (2.0 × 10⁻⁶)(−3.0 × 10⁻⁶)/0.30 = −0.180 J`. Negative: it takes 0.180 J of work to pull the attracting pair far apart. (−0.599 J divides by r².)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => (k * 2e-6 * -3e-6) / 0.3, want: -0.18, tol: 0.0005 },
    },
    {
      id: 'q14',
      q: { th: 'ตัวเก็บประจุ 4.0 μF ชาร์จถึง 100 V และตัว 2.0 μF ชาร์จถึง 40 V ถอดจากแหล่งจ่ายแล้วนำมาต่อขนานกัน (ขั้วบวกต่อขั้วบวก) แรงดันสุดท้ายเท่าใด', en: 'A 4.0 μF capacitor charged to 100 V and a 2.0 μF capacitor charged to 40 V are disconnected and then joined in parallel, positive to positive. What is the final voltage?' },
      choices: ['80 V', '70 V', '53 V', '140 V', NONE],
      answer: 0,
      explain: { th: 'ประจุก่อนต่อ: `400 μC` และ `80 μC` รวม `480 μC` (ไม่มีทางหนี) ความจุรวม `6.0 μF` จึงได้ `V = 480/6.0 = 80 V` (70 V คือเฉลี่ยแรงดันตรง ๆ 53 V คือกรณีต่อขั้วตรงข้าม)', en: 'Charges before: `400 μC` and `80 μC`, total `480 μC` (it cannot escape). Total capacitance `6.0 μF`, so `V = 480/6.0 = 80 V`. (70 V just averages the voltages; 53 V is the opposite-plates case.)' },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => (4 * 100 + 2 * 40) / (4 + 2), want: 80 },
    },
    {
      id: 'q15',
      q: { th: 'ต้องทำงานเท่าใดเพื่อพาอิเล็กตรอนจากขั้วบวกไปยังขั้วลบของแบตเตอรี่ 24 V (e = 1.60 × 10⁻¹⁹ C)', en: 'How much work must be done to carry an electron from the positive terminal to the negative terminal of a 24 V battery? (e = 1.60 × 10⁻¹⁹ C)' },
      choices: ['−3.84 × 10⁻¹⁸ J', '+1.50 × 10²⁰ J', '+3.84 × 10⁻¹⁸ J', '0 J', NONE],
      answer: 2,
      explain: {
        th: 'จากขั้วบวกไปขั้วลบคือศักย์ **ลดลง** `V_B − V_A = −24 V` และประจุอิเล็กตรอน `q = −1.60 × 10⁻¹⁹ C`: `W = q(V_B − V_A) = (−1.60 × 10⁻¹⁹)(−24) = +3.84 × 10⁻¹⁸ J` เป็นบวก เพราะอิเล็กตรอนอยากไปหาขั้วบวก เราต้องออกแรงลากมันไปขั้วลบ (−3.84 × 10⁻¹⁸ J คือลืมเครื่องหมายลบตัวใดตัวหนึ่ง +1.50 × 10²⁰ J คือหาร 24 ด้วย e)',
        en: 'Going from the + to the − terminal is a potential **drop**, `V_B − V_A = −24 V`, and the electron has `q = −1.60 × 10⁻¹⁹ C`: `W = q(V_B − V_A) = (−1.60 × 10⁻¹⁹)(−24) = +3.84 × 10⁻¹⁸ J`. Positive, because the electron wants to go to the + terminal and must be dragged to the − one. (−3.84 × 10⁻¹⁸ J drops one of the minus signs; +1.50 × 10²⁰ J divides 24 by e.)',
      },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => (-e * (0 - 24)) / 1e-18, want: 3.84, tol: 1e-9 },
    },
    {
      id: 'q16',
      q: { th: 'ประจุ +3.0 μC อยู่ที่ x = 0 และประจุ −1.0 μC อยู่ที่ x = 0.80 m บนแกน x ศักย์ไฟฟ้าเป็นศูนย์ที่ตำแหน่งใดบ้าง (ไม่นับที่อนันต์)', en: 'A +3.0 μC charge is at x = 0 and a −1.0 μC charge at x = 0.80 m. At which points on the x-axis (other than infinity) is the potential zero?' },
      choices: [
        { th: 'x = 0.60 m เท่านั้น', en: 'x = 0.60 m only' },
        { th: 'x = 0.60 m และ x = 1.20 m', en: 'x = 0.60 m and x = 1.20 m' },
        { th: 'x = 0.20 m และ x = −0.40 m', en: 'x = 0.20 m and x = −0.40 m' },
        { th: 'x = 1.20 m เท่านั้น', en: 'x = 1.20 m only' },
        NONE,
      ],
      answer: 1,
      explain: {
        th: 'ศักย์เป็นศูนย์เมื่อ `3.0/r₁ = 1.0/r₂` (r₁, r₂ คือระยะจากแต่ละประจุ) **ระหว่างประจุ:** `3.0/x = 1.0/(0.80 − x)` → `x = 0.60 m` **ทางขวาของ −1.0 μC:** `3.0/x = 1.0/(x − 0.80)` → `x = 1.20 m` ทางซ้ายของ +3.0 μC ไม่มีคำตอบ เพราะใกล้ประจุใหญ่กว่าเสมอ ทั้งสองจุดอยู่ใกล้ประจุที่ขนาดเล็กกว่า (ตอบแค่จุดเดียวคือหาไม่ครบ ส่วน 0.20 m กับ −0.40 m คือสลับไปคิดใกล้ประจุใหญ่)',
        en: 'V = 0 where `3.0/r₁ = 1.0/r₂` (r₁, r₂ the distances to each charge). **Between the charges:** `3.0/x = 1.0/(0.80 − x)` gives `x = 0.60 m`. **Right of the −1.0 μC:** `3.0/x = 1.0/(x − 0.80)` gives `x = 1.20 m`. Left of the +3.0 μC there is no solution, since that side is always nearer the bigger charge. Both points lie nearer the smaller charge. (One point only is an incomplete search; 0.20 m and −0.40 m swap the charges and look near the bigger one.)',
      },
      lesson: 'tang/physics/capacitance',
    },
    {
      id: 'q17',
      q: { th: 'ตัวเก็บประจุ 3.0 μF และ 6.0 μF ต่ออนุกรมกัน แล้วชุดนี้ต่อขนานกับตัวเก็บประจุ 4.0 μF ทั้งหมดต่อกับแหล่งจ่าย 12 V แหล่งจ่ายให้ประจุรวมเท่าใด', en: 'A 3.0 μF and a 6.0 μF capacitor are in series, and that pair is in parallel with a 4.0 μF capacitor. The whole group is across 12 V. What total charge does the source supply?' },
      choices: ['156 μC', '16 μC', '72 μC', '33 μC', NONE],
      answer: 2,
      explain: {
        th: 'คู่อนุกรม: `3.0 × 6.0/(3.0 + 6.0) = 2.0 μF` ขนานกับ 4.0 μF: `C_eq = 2.0 + 4.0 = 6.0 μF` จึง `Q = C_eq V = 6.0 × 12 = 72 μC` (ตรวจ: คู่อนุกรมเก็บ 24 μC ตัว 4.0 μF เก็บ 48 μC รวม 72 μC) (156 μC คือคิดทั้งหมดเป็นขนาน 16 μC คือคิดทั้งหมดเป็นอนุกรม 33 μC คือสลับเอาคู่แรกเป็นขนานแล้วอนุกรมกับ 4.0 μF)',
        en: 'Series pair: `3.0 × 6.0/(3.0 + 6.0) = 2.0 μF`; in parallel with 4.0 μF: `C_eq = 2.0 + 4.0 = 6.0 μF`, so `Q = C_eq V = 6.0 × 12 = 72 μC`. (Check: the pair holds 24 μC and the 4.0 μF holds 48 μC, 72 μC in all.) (156 μC treats all three as parallel; 16 μC treats all three as series; 33 μC swaps the rules, pair in parallel then in series with 4.0 μF.)',
      },
      lesson: 'tang/physics/capacitance',
      calc: { got: () => ((3 * 6) / (3 + 6) + 4) * 12, want: 72, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 26 · Current, resistance and Ohm's law ──────────────────────────────

const ohmsLaw: Lesson = {
  id: 'ohms-law',
  title: { th: 'กระแส ความต้านทาน และกฎของโอห์ม', en: "Current, resistance and Ohm's law" },
  summary: {
    th: 'กระแส I = q/t ทิศกระแสสมมติ แบตเตอรี่และแรงเคลื่อนไฟฟ้า ความต้านทาน R = V/I กฎของโอห์ม การวัดด้วยแอมมิเตอร์–โวลต์มิเตอร์ ความต่างศักย์ที่ขั้ว V = ℰ − Ir สภาพต้านทาน R = ρL/A ความต้านทานกับอุณหภูมิ และการไล่ศักย์ในวงจร',
    en: "Current I = q/t and its conventional direction, the battery and emf, resistance R = V/I, Ohm's law, the ammeter–voltmeter method, terminal voltage V = ℰ − Ir, resistivity R = ρL/A, resistance and temperature, and tracking potential changes around a circuit.",
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: 1 ข้อ (Q37)', en: '2025 paper: 1 question (Q37)' },
  group: PHY.electricity,
  ref: SCHAUM(26),
  covers: [
    'S26:current',
    'S26:battery',
    'S26:resistance',
    'S26:ohm-s-law',
    'S26:measurement-of-resistance-by-ammeter-and-voltmeter',
    'S26:terminal-potential-difference',
    'S26:resistivity',
    'S26:resistance-varies-with-temperature',
    'S26:potential-changes',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Electric current (I)', th: 'กระแสไฟฟ้า', note: { th: 'หน่วยแอมแปร์ 1 A = 1 C/s', en: 'ampere, 1 A = 1 C/s' } },
        { en: 'Conventional current', th: 'กระแสสมมติ (ทิศการไหลของประจุบวก)' },
        { en: 'Electron flow', th: 'การไหลของอิเล็กตรอน (สวนทางกระแสสมมติ)' },
        { en: 'Battery / cell', th: 'แบตเตอรี่ / เซลล์ไฟฟ้า' },
        { en: 'Electromotive force (emf, ℰ)', th: 'แรงเคลื่อนไฟฟ้า', note: { th: 'แรงดันที่ขั้วเมื่อไม่มีกระแส หน่วยโวลต์', en: 'terminal voltage with no current; in volts' } },
        { en: 'Internal resistance (r)', th: 'ความต้านทานภายใน' },
        { en: 'Terminal potential difference', th: 'ความต่างศักย์ที่ขั้ว' },
        { en: 'Resistance (R)', th: 'ความต้านทาน', note: { th: 'หน่วยโอห์ม 1 Ω = 1 V/A', en: 'ohm, 1 Ω = 1 V/A' } },
        { en: "Ohm's law", th: 'กฎของโอห์ม' },
        { en: 'Ammeter / voltmeter', th: 'แอมมิเตอร์ (ต่ออนุกรม) / โวลต์มิเตอร์ (ต่อขนาน)' },
        { en: 'Resistivity (ρ)', th: 'สภาพต้านทาน (ความต้านทานจำเพาะ)', note: { th: 'หน่วย Ω·m เป็นสมบัติของวัสดุ', en: 'in Ω·m; a property of the material' } },
        { en: 'Temperature coefficient of resistance (α)', th: 'สัมประสิทธิ์อุณหภูมิของความต้านทาน' },
        { en: 'Short circuit', th: 'ไฟฟ้าลัดวงจร' },
      ],
    },

    { kind: 'heading', text: { th: '1. กระแสไฟฟ้า (Current)', en: '1. Current' } },
    {
      kind: 'text',
      body: {
        th: '**กระแสไฟฟ้า** เกิดขึ้นเมื่อมีประจุสุทธิเคลื่อนที่ผ่านบริเวณหนึ่ง ถ้าประจุ q ผ่านพื้นที่หน้าตัดของลวดในเวลา t กระแสคือ `I = q/t` หน่วย **แอมแปร์ (A)** = คูลอมบ์ต่อวินาที\n\n**ทิศของกระแส:** ตามธรรมเนียม ทิศกระแสคือ **ทิศที่ประจุบวกไหล** (กระแสสมมติ) ในลวดโลหะ ตัวที่เคลื่อนจริงคืออิเล็กตรอน ซึ่งไหล **สวนทาง** กับกระแส อิเล็กตรอนไหลไปทางขวา = กระแสไปทางซ้าย\n\nจำนวนอิเล็กตรอนที่ผ่านจุดหนึ่ง: `n = q/e = It/e` เช่น กระแส 1 A คืออิเล็กตรอนผ่านจุดหนึ่ง 6.25 × 10¹⁸ ตัวทุกวินาที\n\nอิเล็กตรอนที่วนรอบนิวเคลียส (หรือประจุใด ๆ ที่วนเป็นวงกลม) ก็เป็นกระแส: วนรอบละ f รอบต่อวินาที กระแส `I = qf` โดย `f = v/(2πr)`',
        en: 'An **electric current** exists when net charge moves through a region. If charge q passes a cross-section of a wire in time t, the current is `I = q/t`, in **amperes (A)**, coulombs per second.\n\n**Direction:** by convention the current points the way **positive charge flows** (conventional current). In a metal wire the charges that actually move are electrons, flowing **opposite** to the current: electrons drifting right are a current to the left.\n\nNumber of electrons passing a point: `n = q/e = It/e`. A current of 1 A is 6.25 × 10¹⁸ electrons passing each second.\n\nAn electron circling a nucleus (any charge going round a loop) is also a current: at f turns per second, `I = qf`, with `f = v/(2πr)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กระแสไฟฟ้า', en: 'Electric current' },
      expr: 'I = q / t      q = I t      n = I t / e',
      vars: [
        { sym: 'I', meaning: { th: 'กระแส (A = C/s)', en: 'current (A = C/s)' } },
        { sym: 'q', meaning: { th: 'ประจุที่ผ่านหน้าตัด (C)', en: 'charge through the cross-section (C)' } },
        { sym: 'n', meaning: { th: 'จำนวนอิเล็กตรอน (e = 1.60 × 10⁻¹⁹ C)', en: 'number of electrons (e = 1.60 × 10⁻¹⁹ C)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. แบตเตอรี่ (Battery)', en: '2. The battery' } },
    {
      kind: 'text',
      body: {
        th: '**แบตเตอรี่** เป็นแหล่งพลังงานไฟฟ้า มันใช้พลังงานเคมี "ยก" ประจุบวกขึ้นจากขั้วลบไปขั้วบวกภายในตัวมัน ถ้าไม่มีการสูญเสียพลังงานภายในเลย ความต่างศักย์ระหว่างขั้วเรียกว่า **แรงเคลื่อนไฟฟ้า (emf, ℰ)** หน่วยโวลต์เหมือนความต่างศักย์ (ชื่อ "แรง" เป็นชื่อเรียกตามประวัติศาสตร์ จริง ๆ แล้วคือพลังงานต่อหน่วยประจุ ไม่ใช่แรง)\n\nถ้าโจทย์ไม่บอกอะไร ให้ถือว่าแรงดันที่ขั้วเท่ากับ emf (แบตเตอรี่อุดมคติ ไม่มีความต้านทานภายใน) ขั้วบวกของแบตเตอรี่ (เส้นยาวในสัญลักษณ์) มีศักย์สูงกว่าขั้วลบเสมอ\n\n**ในการบิน:** เครื่องบินพาณิชย์ส่วนใหญ่มีระบบไฟกระแสตรง (DC bus) ราว 28 V จ่ายโดย transformer-rectifier หรือ generator และมีแบตเตอรี่ 24 V เป็นแหล่งสำรองและใช้สตาร์ต APU',
        en: 'A **battery** is a source of electrical energy: it uses chemical energy to "lift" positive charge from its negative terminal up to its positive terminal inside it. With no internal energy losses, the potential difference between its terminals is its **electromotive force (emf, ℰ)**, measured in volts like any potential difference. (The "force" in the name is historical; emf is energy per unit charge, not a force.)\n\nUnless told otherwise, take the terminal voltage as equal to the emf (an ideal battery, no internal resistance). The positive terminal (the long line of the symbol) is always at the higher potential.\n\n**In aviation:** most airliners have a DC bus of about 28 V, fed by transformer-rectifiers or generators, with a 24 V battery as the backup source and for starting the APU.',
      },
    },

    { kind: 'heading', text: { th: '3. ความต้านทาน (Resistance)', en: '3. Resistance' } },
    {
      kind: 'text',
      body: {
        th: '**ความต้านทาน R** ของลวดหรือวัตถุ บอกว่าต้องใช้ความต่างศักย์เท่าใดจึงจะดันกระแส 1 แอมแปร์ผ่านมันได้: `R = V/I` หน่วย **โอห์ม (Ω)** โดย 1 Ω = 1 V/A ยิ่ง R มาก ยิ่งต้องใช้แรงดันมากเพื่อให้ได้กระแสเท่าเดิม\n\nเปรียบเทียบกับน้ำในท่อ: แรงดัน V เหมือนความต่างของความดันที่ดันน้ำ กระแส I เหมือนอัตราการไหล และ R เหมือนความแคบ/ความยาวของท่อที่ขัดขวางการไหล',
        en: 'The **resistance R** of a wire or object tells you what potential difference it takes to push 1 ampere through it: `R = V/I`, in **ohms (Ω)**, with 1 Ω = 1 V/A. The bigger R, the more voltage you need for the same current.\n\nThink of water in a pipe: voltage V is the pressure difference driving the flow, current I is the flow rate, and R is how narrow and long the pipe is.',
      },
    },

    { kind: 'heading', text: { th: "4. กฎของโอห์ม (Ohm's law)", en: "4. Ohm's law" } },
    {
      kind: 'text',
      body: {
        th: 'กฎของโอห์มดั้งเดิมมีสองส่วน: ส่วนแรกคือสมการ `V = IR` (ซึ่งก็คือนิยามของ R) ที่เรามักเรียกว่ากฎของโอห์ม ส่วนที่สอง โอห์มบอกว่า R เป็นค่าคงที่ ไม่ขึ้นกับ V และ I ส่วนนี้จริงเพียงโดยประมาณ\n\n- ตัวนำที่ R คงที่ (กราฟ I–V เป็นเส้นตรงผ่านจุดกำเนิด) เรียกว่า **ตัวนำแบบโอห์มมิก** เช่น ตัวต้านทานโลหะที่อุณหภูมิคงที่\n- **หลอดไส้** ไม่เป็นไปตามส่วนที่สอง: ไส้หลอดร้อนขึ้นเมื่อกระแสมาก R จึงเพิ่ม ความต้านทานตอนเย็นน้อยกว่าตอนติดสว่างมาก ตอนเพิ่งเปิดสวิตช์กระแสจึงพุ่งสูงชั่วขณะ\n\nสมการ `V = IR` ใช้ได้กับตัวต้านทานทุกตัวในวงจร โดย V คือความต่างศักย์คร่อม **ตัวนั้น** I คือกระแสผ่าน **ตัวนั้น** และ R คือความต้านทานของมันในสภาวะนั้น',
        en: "Ohm's law originally had two parts. The first is the equation `V = IR` (really the definition of R), which is what we usually call Ohm's law. In the second, Ohm claimed R is constant, independent of V and I. That part is only approximately true.\n\n- A conductor whose R stays constant (a straight I–V graph through the origin) is **ohmic**, e.g. a metal resistor kept at constant temperature.\n- A **filament bulb** breaks the second part: the filament heats up at higher current, so R rises. Its cold resistance is far lower than its hot resistance, so a surge of current flows just after switch-on.\n\n`V = IR` applies to any resistor in a circuit, with V the voltage across **that** resistor, I the current through **that** resistor, and R its resistance under those conditions.",
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของโอห์ม', en: "Ohm's law" },
      expr: 'V = I R      I = V / R      R = V / I',
      vars: [
        { sym: 'V', meaning: { th: 'ความต่างศักย์คร่อมตัวต้านทาน (V)', en: 'voltage across the resistor (V)' } },
        { sym: 'I', meaning: { th: 'กระแสผ่านตัวต้านทาน (A)', en: 'current through it (A)' } },
        { sym: 'R', meaning: { th: 'ความต้านทาน (Ω)', en: 'resistance (Ω)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-ohm',
      params: { V: 24, R: 4 },
      caption: {
        th: 'ค่าเริ่มต้นคือข้อสอบ 2025 Q37 (24 V, R = 4 Ω ได้ 6 A) จุดที่วิ่งคือประจุ: เพิ่ม V ประจุวิ่งเร็วขึ้น เพิ่ม R ประจุวิ่งช้าลง ลองสลับดูทิศอิเล็กตรอนเทียบกับกระแสสมมติ',
        en: 'It starts at 2025 Q37 (24 V across R = 4 Ω gives 6 A). The moving dots are charge: raise V and they speed up, raise R and they slow down. Switch views to compare electron flow with conventional current.',
      },
    },

    { kind: 'heading', text: { th: '5. การวัดความต้านทานด้วยแอมมิเตอร์และโวลต์มิเตอร์ (Measurement of resistance by ammeter and voltmeter)', en: '5. Measuring resistance with an ammeter and a voltmeter' } },
    {
      kind: 'text',
      body: {
        th: 'ต่อวงจรอนุกรม: แบตเตอรี่ แอมมิเตอร์ และตัวต้านทานที่จะวัด\n\n- **แอมมิเตอร์ (ammeter)** วัดกระแส ต่อ **อนุกรม** กับตัวต้านทาน เพื่อให้กระแสเดียวกันไหลผ่าน แอมมิเตอร์ที่ดีมี **ความต้านทานต่ำมาก** (อุดมคติ = 0) จะได้ไม่เปลี่ยนกระแสในวงจร ถ้าเผลอต่อขนาน จะลัดวงจรและอาจไหม้\n- **โวลต์มิเตอร์ (voltmeter)** วัดความต่างศักย์ ต่อ **ขนาน (คร่อม)** ตัวต้านทาน โวลต์มิเตอร์ที่ดีมี **ความต้านทานสูงมาก** (อุดมคติ = ∞) จะได้แทบไม่ดึงกระแส\n\nแล้วคำนวณ `R = V/I` จากค่าที่อ่านได้ ถ้าต้องการค่าที่แม่นยำมาก ต้องคิดความต้านทานของมิเตอร์ทั้งสองเป็นส่วนหนึ่งของวงจรด้วย',
        en: 'Build a series circuit: battery, ammeter and the resistor to be measured.\n\n- The **ammeter** measures current and goes in **series** with the resistor so the same current flows through it. A good ammeter has **very low resistance** (ideal = 0) so it does not change the current. Connected in parallel by mistake, it shorts the circuit and may burn out.\n- The **voltmeter** measures potential difference and goes in **parallel (across)** the resistor. A good voltmeter has **very high resistance** (ideal = ∞) so it draws almost no current.\n\nThen `R = V/I` from the readings. For an exact value, include the meters’ own resistances as part of the circuit.',
      },
    },

    { kind: 'heading', text: { th: '6. ความต่างศักย์ที่ขั้ว (Terminal potential difference)', en: '6. Terminal potential difference' } },
    {
      kind: 'text',
      body: {
        th: 'แบตเตอรี่จริงมี **ความต้านทานภายใน r** เหมือน emf อุดมคติ ℰ ต่ออนุกรมกับตัวต้านทาน r เมื่อมีกระแส I ไหล แรงดันส่วนหนึ่ง (Ir) หายไปในตัวแบตเตอรี่เอง\n\n- **ขณะจ่ายกระแส (คายประจุ):** `V = ℰ − Ir` ยิ่งดึงกระแสมาก แรงดันที่ขั้วยิ่งตก\n- **ขณะถูกชาร์จ (รับกระแสเข้าขั้วบวก):** `V = ℰ + Ir` เครื่องชาร์จต้องให้แรงดันมากกว่า emf\n- **ไม่มีกระแส (วงจรเปิด):** `V = ℰ` โวลต์มิเตอร์อุดมคติที่ต่อคร่อมขั้วโดยไม่มีโหลดจึงอ่านค่า emf ได้\n\nเมื่อแบตเตอรี่ต่อกับโหลด R: `I = ℰ/(R + r)` และแรงดันที่ขั้ว `V = IR` ถ้าขั้วถูกเชื่อมด้วยลวดที่แทบไม่มีความต้านทาน (**ลัดวงจร**) กระแสสูงสุด `I = ℰ/r` และแรงดันที่ขั้วเป็นศูนย์\n\nการหา r: วัด emf ตอนไม่มีโหลด แล้ววัดแรงดันที่ขั้ว V ตอนจ่ายกระแส I: `r = (ℰ − V)/I`\n\n**ในการบิน:** ตอนสตาร์ตเครื่องยนต์ด้วยแบตเตอรี่ กระแสสูงหลายร้อยแอมแปร์ทำให้แรงดันที่ขั้วตกลงชัดเจน (Ir มาก) นี่คือเหตุผลที่บางระบบตัดโหลดที่ไวต่อแรงดันออกระหว่างสตาร์ต แบตเตอรี่เก่าหรือเย็นจัดมี r สูงขึ้น แรงดันจึงตกมากกว่า',
        en: 'A real battery has an **internal resistance r**, like an ideal emf ℰ in series with a resistor r. When a current I flows, part of the voltage (Ir) is lost inside the battery itself.\n\n- **Delivering current (discharging):** `V = ℰ − Ir`. The more current you draw, the lower the terminal voltage.\n- **Being charged (current forced into the + terminal):** `V = ℰ + Ir`. The charger must supply more than the emf.\n- **No current (open circuit):** `V = ℰ`, so an ideal voltmeter across an unloaded battery reads its emf.\n\nWith a load R: `I = ℰ/(R + r)` and the terminal voltage is `V = IR`. If the terminals are joined by a wire of almost no resistance (a **short circuit**), the current is the maximum `I = ℰ/r` and the terminal voltage is zero.\n\nFinding r: measure the emf with no load, then the terminal voltage V while delivering I: `r = (ℰ − V)/I`.\n\n**In aviation:** during a battery engine start, hundreds of amperes flow and the terminal voltage sags noticeably (large Ir), which is why some systems shed voltage-sensitive loads during the start. An old or very cold battery has a higher r and sags more.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แรงดันที่ขั้วแบตเตอรี่', en: 'Battery terminal voltage' },
      expr: 'Discharging: V = ℰ − I r\nCharging: V = ℰ + I r\nWith load R: I = ℰ / (R + r)      short circuit: I = ℰ / r',
      vars: [
        { sym: 'ℰ', meaning: { th: 'แรงเคลื่อนไฟฟ้า (V)', en: 'emf (V)' } },
        { sym: 'r', meaning: { th: 'ความต้านทานภายใน (Ω)', en: 'internal resistance (Ω)' } },
        { sym: 'V', meaning: { th: 'แรงดันที่ขั้ว (V)', en: 'terminal voltage (V)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-terminal',
      params: { emf: 24, r: 0.5, R: 5.5 },
      caption: {
        th: 'ลดความต้านทานโหลด R (ดึงกระแสมากขึ้น) แล้วดูจุดทำงานไต่ลงตามเส้น V = ℰ − Ir จุดตัดแกน I คือกระแสลัดวงจร ℰ/r ลองเพิ่ม r ดูว่าแรงดันตกมากขึ้นแค่ไหน',
        en: 'Lower the load R (draw more current) and watch the operating point slide down the line V = ℰ − Ir. Where the line meets the I axis is the short-circuit current ℰ/r. Raise r and see how much more the voltage sags.',
      },
    },

    { kind: 'heading', text: { th: '7. สภาพต้านทาน (Resistivity)', en: '7. Resistivity' } },
    {
      kind: 'text',
      body: {
        th: 'ความต้านทานของลวดยาว L พื้นที่หน้าตัด A คือ `R = ρL/A`\n\n- ลวด **ยาวขึ้น** R มากขึ้น (อิเล็กตรอนต้องฝ่าทางไกลขึ้น)\n- ลวด **อ้วนขึ้น** R น้อยลง (มีทางให้ไหลมากขึ้น)\n- **ρ (สภาพต้านทาน)** เป็นสมบัติของวัสดุ หน่วย Ω·m เช่น ทองแดง ≈ 1.7 × 10⁻⁸ Ω·m อะลูมิเนียม ≈ 2.8 × 10⁻⁸ Ω·m ฉนวนมี ρ สูงมหาศาล\n\nลวดกลม: `A = πr² = πd²/4` ระวังอย่าใส่เส้นผ่านศูนย์กลางแทนรัศมี และแปลง mm² เป็น m² (`1 mm² = 10⁻⁶ m²`)\n\n**ดึงลวดให้ยาวขึ้น (ปริมาตรคงที่):** ยาวขึ้น n เท่า พื้นที่หน้าตัดเหลือ 1/n เท่า R จึงเพิ่ม **n² เท่า** เช่น ดึงให้ยาว 3 เท่า R เพิ่ม 9 เท่า\n\nถ้ารู้ R ที่ต้องการและปริมาตรโลหะ (Vol = LA): จาก `R = ρL/A` และ `A = Vol/L` ได้ `L² = R·Vol/ρ`\n\nตารางสายไฟแบบอเมริกันบางฉบับใช้หน่วย **circular mil (cmil)**: พื้นที่เป็น cmil = (เส้นผ่านศูนย์กลางเป็น mil)² โดย 1 mil = 0.001 in และ ρ มีหน่วย Ω·cmil/ft สูตร `R = ρL/A` ใช้ได้เหมือนเดิมถ้าหน่วยเข้าชุดกัน\n\n**ในการบิน:** สายไฟหลักบางเส้นใช้อะลูมิเนียมแทนทองแดง แม้ ρ สูงกว่าราว 1.6 เท่า (ต้องใช้สายใหญ่ขึ้นเพื่อให้ R เท่ากัน) แต่อะลูมิเนียมเบากว่ามาก น้ำหนักรวมจึงน้อยกว่า',
        en: 'The resistance of a wire of length L and cross-sectional area A is `R = ρL/A`:\n\n- a **longer** wire has more R (the electrons must push through further);\n- a **thicker** wire has less R (more room to flow);\n- **ρ (resistivity)** is a property of the material, in Ω·m: copper ≈ 1.7 × 10⁻⁸ Ω·m, aluminium ≈ 2.8 × 10⁻⁸ Ω·m; insulators have enormous ρ.\n\nFor a round wire `A = πr² = πd²/4`; don’t put the diameter in place of the radius, and convert mm² to m² (`1 mm² = 10⁻⁶ m²`).\n\n**Stretching a wire (constant volume):** n times longer makes the area 1/n as big, so R grows **n² times**: stretched to 3 times its length, R grows 9 times.\n\nGiven a target R and a volume of metal (Vol = LA): from `R = ρL/A` and `A = Vol/L`, `L² = R·Vol/ρ`.\n\nSome American wire tables use the **circular mil (cmil)**: area in cmil = (diameter in mils)², with 1 mil = 0.001 in, and ρ in Ω·cmil/ft. `R = ρL/A` works the same as long as the units match.\n\n**In aviation:** some heavy feeder cables use aluminium instead of copper. Its ρ is about 1.6 times higher (so the cable must be thicker for the same R), but aluminium is so much lighter that the cable weighs less overall.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความต้านทานของลวด', en: 'Resistance of a wire' },
      expr: 'R = ρ L / A      A = π d² / 4',
      vars: [
        { sym: 'ρ', meaning: { th: 'สภาพต้านทานของวัสดุ (Ω·m)', en: 'resistivity of the material (Ω·m)' } },
        { sym: 'L', meaning: { th: 'ความยาวลวด (m)', en: 'length (m)' } },
        { sym: 'A', meaning: { th: 'พื้นที่หน้าตัด (m²) ลวดกลมเส้นผ่านศูนย์กลาง d', en: 'cross-sectional area (m²); round wire of diameter d' } },
      ],
    },

    { kind: 'heading', text: { th: '8. ความต้านทานเปลี่ยนตามอุณหภูมิ (Resistance varies with temperature)', en: '8. Resistance varies with temperature' } },
    {
      kind: 'text',
      body: {
        th: 'ลวดที่มีความต้านทาน R₀ ที่อุณหภูมิ T₀ เมื่ออุณหภูมิเป็น T จะมีความต้านทาน `R = R₀ + αR₀(T − T₀) = R₀[1 + α(T − T₀)]` โดย α คือ **สัมประสิทธิ์อุณหภูมิของความต้านทาน** หน่วย K⁻¹ หรือ °C⁻¹ (ขนาดเท่ากัน เพราะใช้แค่ผลต่างอุณหภูมิ)\n\n- **โลหะ** α เป็นบวก: ร้อนขึ้น อะตอมสั่นแรง ขวางอิเล็กตรอนมากขึ้น R เพิ่ม (ทองแดง ≈ 3.9–4.3 × 10⁻³ °C⁻¹)\n- **คาร์บอน** (และสารกึ่งตัวนำ) α เป็นลบ: ร้อนขึ้น R ลด\n- สูตรนี้ใช้ได้ในช่วงอุณหภูมิแคบ ๆ เพราะ α เองก็เปลี่ยนตามอุณหภูมิ\n- สภาพต้านทานก็เปลี่ยนแบบเดียวกัน: `ρ = ρ₀[1 + α(T − T₀)]`\n\nหา α จากค่าที่วัดสองครั้ง: `α = (R − R₀)/(R₀ΔT)` และถ้าต้องการตัวต้านทานที่ R คงที่ไม่ขึ้นกับอุณหภูมิ ให้ต่ออนุกรมวัสดุที่ α บวกกับวัสดุที่ α ลบ โดยให้ `α₁R₁ + α₂R₂ = 0` (ส่วนที่เพิ่มหักล้างส่วนที่ลด)\n\nเครื่องวัดอุณหภูมิแบบความต้านทาน (RTD) ในเครื่องยนต์และท่ออากาศของเครื่องบินอาศัยหลักนี้',
        en: 'A wire with resistance R₀ at temperature T₀ has, at temperature T, `R = R₀ + αR₀(T − T₀) = R₀[1 + α(T − T₀)]`, where α is the **temperature coefficient of resistance**, in K⁻¹ or °C⁻¹ (the same size, since only a temperature difference is used).\n\n- **Metals** have positive α: hotter atoms vibrate harder and get in the electrons’ way, so R rises (copper ≈ 3.9–4.3 × 10⁻³ °C⁻¹).\n- **Carbon** (and semiconductors) have negative α: hotter, R falls.\n- The formula holds over a small temperature range only, because α itself varies with temperature.\n- Resistivity follows the same law: `ρ = ρ₀[1 + α(T − T₀)]`.\n\nFind α from two readings: `α = (R − R₀)/(R₀ΔT)`. For a resistor whose R does not change with temperature, put a positive-α material in series with a negative-α one so that `α₁R₁ + α₂R₂ = 0` (one’s rise cancels the other’s fall).\n\nResistance thermometers (RTDs) in aircraft engines and air ducts work on this principle.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความต้านทานกับอุณหภูมิ', en: 'Resistance and temperature' },
      expr: 'R = R₀ [1 + α (T − T₀)]      ρ = ρ₀ [1 + α (T − T₀)]',
      vars: [
        { sym: 'R₀', meaning: { th: 'ความต้านทานที่อุณหภูมิอ้างอิง T₀ (Ω)', en: 'resistance at the reference temperature T₀ (Ω)' } },
        { sym: 'α', meaning: { th: 'สัมประสิทธิ์อุณหภูมิ (°C⁻¹) โลหะบวก คาร์บอนลบ', en: 'temperature coefficient (°C⁻¹); metals positive, carbon negative' } },
      ],
    },

    { kind: 'heading', text: { th: '9. การเปลี่ยนแปลงศักย์ในวงจร (Potential changes)', en: '9. Potential changes around a circuit' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อกระแส I ไหลผ่านตัวต้านทาน R ความต่างศักย์คร่อมมันคือ IR และ **ปลายที่กระแสไหลเข้าเป็นปลายศักย์สูง** กระแสไหล "ลงเขา" จากศักย์สูงไปศักย์ต่ำเสมอเมื่อผ่านตัวต้านทาน ส่วน **ขั้วบวกของแบตเตอรี่เป็นขั้วศักย์สูงเสมอ** (เมื่อ r น้อยมาก) ไม่ว่ากระแสจะไหลผ่านแบตเตอรี่ทิศใด\n\nกติกาการ "เดิน" ไล่ศักย์จากจุดหนึ่งไปอีกจุด:\n\n- เดินผ่านตัวต้านทาน **ตามทิศกระแส**: ศักย์ลดลง `−IR`\n- เดินผ่านตัวต้านทาน **สวนทิศกระแส**: ศักย์เพิ่มขึ้น `+IR`\n- เดินผ่านแบตเตอรี่จาก **ขั้วลบไปขั้วบวก**: ศักย์เพิ่ม `+ℰ`\n- เดินผ่านแบตเตอรี่จาก **ขั้วบวกไปขั้วลบ**: ศักย์ลด `−ℰ`\n\nรวมการเปลี่ยนแปลงทุกช่วงได้ `V_B − V_A` (Schaum เขียนค่านี้ว่า V_AB แต่บางตำราใช้ V_AB = V_A − V_B จึงต้องดูนิยามของโจทย์ทุกครั้ง) ถ้าผลเป็นลบ แปลว่า A อยู่ศักย์สูงกว่า โวลต์มิเตอร์ที่ต่อจาก A ไป B อ่านค่านี้ เดินคนละเส้นทางระหว่างสองจุดเดียวกันต้องได้คำตอบเท่ากัน (ใช้ตรวจคำตอบได้) กติกานี้คือพื้นฐานของกฎวงของเคอร์ชอฟฟ์ในบทที่ 29',
        en: 'When a current I flows through a resistor R, the voltage across it is IR, and **the end where the current enters is the high-potential end**: through a resistor, current always flows "downhill" from high to low potential. **The positive terminal of a battery is always the high-potential terminal** (for small r), whichever way the current flows through the battery.\n\nRules for "walking" from one point to another and tracking the potential:\n\n- through a resistor **with** the current: the potential falls, `−IR`;\n- through a resistor **against** the current: it rises, `+IR`;\n- through a battery from **− to +**: it rises, `+ℰ`;\n- through a battery from **+ to −**: it falls, `−ℰ`.\n\nAdd all the changes to get `V_B − V_A` (Schaum writes this as V_AB, but some books use V_AB = V_A − V_B, so always check the question’s definition). A negative result means A is at the higher potential; a voltmeter connected from A to B reads this value. Two different paths between the same points must give the same answer (a built-in check). These rules are the basis of Kirchhoff’s loop rule in chapter 29.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กติกาการไล่ศักย์', en: 'Potential-walk rules' },
      expr: 'Resistor, with I: −IR      against I: +IR\nBattery, − → +: +ℰ      + → −: −ℰ',
      vars: [{ sym: 'V_B − V_A', meaning: { th: 'ผลรวมของการเปลี่ยนแปลงทุกช่วงเมื่อเดินจาก A ไป B', en: 'sum of all the changes walking from A to B' } }],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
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
      q: { th: 'กระแส 2.5 A ไหลในสายไฟนาน 1.0 นาที มีอิเล็กตรอนผ่านหน้าตัดสายไฟกี่ตัว (e = 1.60 × 10⁻¹⁹ C)', en: 'A current of 2.5 A flows in a cable for 1.0 minute. How many electrons pass a cross-section? (e = 1.60 × 10⁻¹⁹ C)' },
      choices: ['150', '9.4 × 10²⁰', '1.6 × 10¹⁹', '2.4 × 10⁻¹⁷', NONE],
      answer: 1,
      steps: [
        { th: 'ประจุ `q = It = 2.5 × 60 = 150 C` (เวลาต้องเป็นวินาที)', en: 'Charge `q = It = 2.5 × 60 = 150 C` (time in seconds).' },
        { th: '`n = q/e = 150 / 1.60 × 10⁻¹⁹ = 9.4 × 10²⁰` ตัว ตอบ B (1.6 × 10¹⁹ คือลืมคูณ 60 วินาที 150 คือหยุดแค่ประจุ)', en: '`n = q/e = 150 / 1.60 × 10⁻¹⁹ = 9.4 × 10²⁰`. Answer B. (1.6 × 10¹⁹ forgets the 60 s; 150 stops at the charge.)' },
      ],
      calc: { got: () => (2.5 * 60) / e / 1e20, want: 9.4, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'แบตเตอรี่เครื่องบินมี emf 25.2 V ขณะสตาร์ตเครื่องยนต์จ่ายกระแส 300 A และแรงดันที่ขั้วตกเหลือ 18.0 V ความต้านทานภายในของแบตเตอรี่เท่าใด',
        en: 'An aircraft battery has an emf of 25.2 V. During an engine start it delivers 300 A and its terminal voltage falls to 18.0 V. What is its internal resistance?',
      },
      choices: ['0.084 Ω', '0.060 Ω', '0.024 Ω', '41.7 Ω', NONE],
      answer: 2,
      steps: [
        { th: 'คายประจุ: `V = ℰ − Ir` → `r = (ℰ − V)/I`', en: 'Discharging: `V = ℰ − Ir`, so `r = (ℰ − V)/I`.' },
        { th: '`r = (25.2 − 18.0)/300 = 7.2/300 = 0.024 Ω` (24 mΩ) ตอบ C', en: '`r = (25.2 − 18.0)/300 = 7.2/300 = 0.024 Ω` (24 mΩ). Answer C.' },
        { th: '0.084 Ω คือใช้ ℰ/I, 0.060 Ω คือใช้ V/I (นั่นคือความต้านทานของโหลด) 41.7 Ω คือกลับเศษส่วน', en: '0.084 Ω uses ℰ/I; 0.060 Ω uses V/I (that is the load’s resistance); 41.7 Ω inverts the ratio.' },
      ],
      calc: { got: () => (25.2 - 18) / 300, want: 0.024, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: { th: 'ลวดทองแดงยาว 12 m เส้นผ่านศูนย์กลาง 1.0 mm มีความต้านทานเท่าใด (ρ ทองแดง = 1.7 × 10⁻⁸ Ω·m)', en: 'A copper wire is 12 m long and 1.0 mm in diameter. What is its resistance? (ρ for copper = 1.7 × 10⁻⁸ Ω·m)' },
      choices: ['0.065 Ω', '0.20 Ω', '2.6 × 10⁻⁷ Ω', '0.26 Ω', NONE],
      answer: 3,
      steps: [
        { th: 'รัศมี `r = 0.50 mm = 5.0 × 10⁻⁴ m` พื้นที่ `A = πr² = π(5.0 × 10⁻⁴)² = 7.85 × 10⁻⁷ m²`', en: 'Radius `r = 0.50 mm = 5.0 × 10⁻⁴ m`; area `A = πr² = π(5.0 × 10⁻⁴)² = 7.85 × 10⁻⁷ m²`.' },
        { th: '`R = ρL/A = (1.7 × 10⁻⁸)(12)/(7.85 × 10⁻⁷) = 0.26 Ω` ตอบ D', en: '`R = ρL/A = (1.7 × 10⁻⁸)(12)/(7.85 × 10⁻⁷) = 0.26 Ω`. Answer D.' },
        { th: '0.065 Ω คือใช้เส้นผ่านศูนย์กลางเป็นรัศมี 0.20 Ω คือใช้ A = d² ลืม π/4', en: '0.065 Ω uses the diameter as the radius; 0.20 Ω uses A = d², forgetting π/4.' },
      ],
      calc: { got: () => (1.7e-8 * 12) / (Math.PI * 0.5e-3 ** 2), want: 0.26, tol: 0.005 },
    },
    {
      kind: 'example',
      q: { th: 'ขดลวดทองแดงมีความต้านทาน 20.0 Ω ที่ 20 °C ที่ 70 °C มีความต้านทานเท่าใด (α = 3.9 × 10⁻³ °C⁻¹)', en: 'A copper coil has a resistance of 20.0 Ω at 20 °C. What is its resistance at 70 °C? (α = 3.9 × 10⁻³ °C⁻¹)' },
      choices: ['23.9 Ω', '20.2 Ω', '25.5 Ω', '16.1 Ω', NONE],
      answer: 0,
      steps: [
        { th: '`ΔT = 70 − 20 = 50 °C`', en: '`ΔT = 70 − 20 = 50 °C`.' },
        { th: '`R = R₀(1 + αΔT) = 20.0 × (1 + 3.9 × 10⁻³ × 50) = 20.0 × 1.195 = 23.9 Ω` ตอบ A', en: '`R = R₀(1 + αΔT) = 20.0 × (1 + 3.9 × 10⁻³ × 50) = 20.0 × 1.195 = 23.9 Ω`. Answer A.' },
        { th: '20.2 Ω คือบวก αΔT โดยลืมคูณ R₀, 25.5 Ω คือใช้ ΔT = 70 °C, 16.1 Ω คือลบแทนบวก (ทองแดงเป็นโลหะ R ต้องเพิ่ม)', en: '20.2 Ω adds αΔT without multiplying by R₀; 25.5 Ω uses ΔT = 70 °C; 16.1 Ω subtracts (copper is a metal, so R must rise).' },
      ],
      calc: { got: () => 20 * (1 + 3.9e-3 * 50), want: 23.9, tol: 1e-9 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ลวดเส้นหนึ่งมีความต้านทาน R ถูกดึงให้ยาวเป็น 2 เท่าโดยปริมาตรคงที่ ความต้านทานใหม่เป็นเท่าใด', en: 'A wire of resistance R is stretched to twice its length at constant volume. What is its new resistance?' },
      choices: ['R/2', '2R', '4R', 'R'],
      answer: 2,
      why: { th: 'L ×2 และ A ×½ (ปริมาตรคงที่) `R = ρL/A` จึง ×2 × 2 = ×4 (2R คือลืมว่าลวดผอมลงด้วย)', en: 'L ×2 and A ×½ (constant volume), so `R = ρL/A` changes ×2 × 2 = ×4. (2R forgets that the wire also gets thinner.)' },
      calc: { got: () => 2 / 0.5, want: 4 },
    },
    {
      kind: 'check',
      q: { th: 'การวัดความต้านทานด้วยมิเตอร์ ข้อใดถูก', en: 'Measuring a resistance with meters, which is correct?' },
      choices: [
        { th: 'แอมมิเตอร์ต่อขนาน โวลต์มิเตอร์ต่ออนุกรม', en: 'Ammeter in parallel, voltmeter in series.' },
        { th: 'แอมมิเตอร์ (ความต้านทานต่ำ) ต่ออนุกรม โวลต์มิเตอร์ (ความต้านทานสูง) ต่อขนาน', en: 'Ammeter (low resistance) in series, voltmeter (high resistance) in parallel.' },
        { th: 'ทั้งสองต่ออนุกรม', en: 'Both in series.' },
        { th: 'แอมมิเตอร์ความต้านทานสูง โวลต์มิเตอร์ความต้านทานต่ำ', en: 'High-resistance ammeter, low-resistance voltmeter.' },
      ],
      answer: 1,
      why: { th: 'แอมมิเตอร์ต้องให้กระแสเดียวกันผ่าน (อนุกรม) โดยไม่เพิ่ม R โวลต์มิเตอร์ต้องคร่อม (ขนาน) โดยไม่ดึงกระแส', en: 'The ammeter must carry the same current (series) without adding R; the voltmeter goes across (parallel) without drawing current.' },
    },
    {
      kind: 'check',
      q: { th: 'แบตเตอรี่ emf 12.6 V ความต้านทานภายใน 0.050 Ω กำลังถูกชาร์จด้วยกระแส 20 A แรงดันที่ขั้วเท่าใด', en: 'A 12.6 V battery with 0.050 Ω internal resistance is being charged at 20 A. What is its terminal voltage?' },
      choices: ['11.6 V', '12.6 V', '1.0 V', '13.6 V'],
      answer: 3,
      why: { th: 'ขณะชาร์จ `V = ℰ + Ir = 12.6 + 20 × 0.050 = 13.6 V` (11.6 V คือสูตรขณะคายประจุ)', en: 'Charging: `V = ℰ + Ir = 12.6 + 20 × 0.050 = 13.6 V`. (11.6 V is the discharging formula.)' },
      calc: { got: () => 12.6 + 20 * 0.05, want: 13.6, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ในลวดโลหะ อิเล็กตรอนเคลื่อนที่ไปทางซ้าย กระแสไฟฟ้า (กระแสสมมติ) มีทิศใด', en: 'In a metal wire the electrons drift to the left. Which way is the (conventional) current?' },
      choices: [
        { th: 'ไปทางขวา', en: 'To the right' },
        { th: 'ไปทางซ้าย', en: 'To the left' },
        { th: 'ไม่มีกระแส เพราะประจุบวกไม่เคลื่อนที่', en: 'No current, because the positive charges do not move' },
        { th: 'ตั้งฉากกับลวด', en: 'Perpendicular to the wire' },
      ],
      answer: 0,
      why: { th: 'กระแสสมมติคือทิศการไหลของประจุบวก อิเล็กตรอน (ลบ) ไหลไปซ้ายจึงเท่ากับกระแสไปทางขวา', en: 'Conventional current is the direction positive charge would flow; electrons (negative) moving left are a current to the right.' },
    },
    {
      kind: 'check',
      q: {
        th: 'กระแส 2.0 A ไหลจาก A ไป B ผ่านตัวต้านทาน 5.0 Ω แล้วผ่านแบตเตอรี่ 12 V จากขั้วลบไปขั้วบวก (ไม่คิดความต้านทานภายใน) V_B − V_A เท่าใด',
        en: 'A 2.0 A current flows from A to B through a 5.0 Ω resistor and then through a 12 V battery from its − to its + terminal (no internal resistance). What is V_B − V_A?',
      },
      choices: ['−22 V', '+22 V', '+2.0 V', '−2.0 V'],
      answer: 2,
      why: { th: 'เดินจาก A ตามทิศกระแสผ่านตัวต้านทาน: `−IR = −10 V` แล้วผ่านแบตเตอรี่จาก − ไป +: `+12 V` รวม `V_B − V_A = +2.0 V` (B สูงกว่า)', en: 'Walk from A with the current through the resistor: `−IR = −10 V`; then through the battery − to +: `+12 V`. Total `V_B − V_A = +2.0 V` (B is higher).' },
      calc: { got: () => -2 * 5 + 12, want: 2 },
    },
    {
      kind: 'check',
      q: { th: 'หลอดไส้หลอดหนึ่ง ข้อใดถูก', en: 'For a filament bulb, which is true?' },
      choices: [
        { th: 'ความต้านทานตอนเย็นเท่ากับตอนสว่าง', en: 'Its cold resistance equals its hot resistance.' },
        { th: 'ความต้านทานตอนสว่างมากกว่าตอนเย็น กราฟ I–V จึงโค้ง ไม่เป็นเส้นตรง', en: 'Its hot resistance is higher than its cold resistance, so its I–V graph curves.' },
        { th: 'ความต้านทานลดลงเมื่อไส้หลอดร้อนขึ้น', en: 'Its resistance falls as the filament heats up.' },
        { th: 'V = IR ใช้กับหลอดไส้ไม่ได้เลย', en: 'V = IR cannot be used for a bulb at all.' },
      ],
      answer: 1,
      why: { th: 'ไส้หลอดเป็นโลหะ (α บวก) ร้อนขึ้น R เพิ่ม จึงไม่เป็นไปตามส่วน "R คงที่" ของกฎของโอห์ม แต่ V = IR ยังใช้ได้ทุกขณะ โดยใช้ R ณ ขณะนั้น', en: 'The filament is a metal (positive α): hotter means more R, so it breaks the "R constant" part of Ohm’s law. V = IR still holds at each moment, using the R at that moment.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- เวลาใน `q = It` ต้องเป็นวินาที\n- ทิศกระแสสมมติสวนทางกับการไหลของอิเล็กตรอน\n- ลืมความต้านทานภายใน: แรงดันที่ขั้ว `ℰ − Ir` ไม่ใช่ ℰ (ยกเว้นตอนไม่มีกระแส) และตอนชาร์จใช้ `ℰ + Ir`\n- พื้นที่หน้าตัดใช้ **รัศมี** `πr²` หรือ `πd²/4` และแปลง mm² → m² (× 10⁻⁶)\n- ดึงลวดยาว n เท่า R เพิ่ม n² เท่า ไม่ใช่ n เท่า\n- `R₀(1 + αΔT)` ใช้ **ผลต่าง** อุณหภูมิ\n- แอมมิเตอร์อนุกรม โวลต์มิเตอร์ขนาน',
        en: 'Where people slip in this chapter:\n\n- Time in `q = It` must be in seconds.\n- Conventional current runs opposite to the electron flow.\n- Forgetting internal resistance: terminal voltage is `ℰ − Ir`, not ℰ (except with no current), and `ℰ + Ir` while charging.\n- Area uses the **radius**, `πr²` or `πd²/4`; convert mm² → m² (× 10⁻⁶).\n- Stretch a wire n times longer and R grows n² times, not n.\n- `R₀(1 + αΔT)` uses the temperature **difference**.\n- Ammeter in series, voltmeter in parallel.',
      },
    },
    { kind: 'see', to: 'tang/physics/capacitance', label: { th: 'ทบทวน: ความต่างศักย์', en: 'Review: potential difference' } },
    { kind: 'see', to: 'tang/physics/electric-power', label: { th: 'ต่อด้วย: กำลังไฟฟ้า', en: 'Next up: electrical power' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'เติมหน่วยให้ถูก: `1 Ω = 1 …`', en: 'Fill in the unit: `1 Ω = 1 …`' },
      choices: ['A/V', 'V/A', 'V·A', 'C/s', NONE],
      answer: 1,
      explain: { th: '`R = V/I` จึงได้ `1 Ω = 1 V/A` (V·A คือวัตต์ C/s คือแอมแปร์)', en: '`R = V/I`, so `1 Ω = 1 V/A`. (V·A is the watt; C/s is the ampere.)' },
      lesson: 'tang/physics/ohms-law',
    },
    {
      id: 'q2',
      q: { th: 'กระแสคงที่ 0.40 A ไหลผ่านลวดนาน 2.0 นาที มีประจุผ่านลวดเท่าใด', en: 'A steady 0.40 A flows through a wire for 2.0 minutes. How much charge passes?' },
      choices: ['0.80 C', '300 C', '48 C', '0.0033 C', NONE],
      answer: 2,
      explain: { th: '`q = It = 0.40 × 120 = 48 C` (0.80 C คือใช้เวลาเป็นนาที 300 C คือหาร t/I)', en: '`q = It = 0.40 × 120 = 48 C`. (0.80 C leaves time in minutes; 300 C divides t by I.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 0.4 * 120, want: 48, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'ไฟห้องโดยสารต่อกับบัส 28 V มีความต้านทาน 14 Ω กระแสที่ไหลผ่านเท่าใด', en: 'A cabin light on the 28 V bus has a resistance of 14 Ω. What current does it draw?' },
      choices: ['0.50 A', '392 A', '14 A', '2.0 A', NONE],
      answer: 3,
      explain: { th: '`I = V/R = 28/14 = 2.0 A` (392 คือคูณ 0.50 คือกลับเศษส่วน)', en: '`I = V/R = 28/14 = 2.0 A`. (392 multiplies; 0.50 inverts.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 28 / 14, want: 2 },
    },
    {
      id: 'q4',
      q: { th: 'อุปกรณ์ต่อกับ 28 V แล้วดึงกระแส 0.50 A ความต้านทานขณะทำงานเท่าใด', en: 'A device on 28 V draws 0.50 A. What is its operating resistance?' },
      choices: ['56 Ω', '14 Ω', '0.018 Ω', '28.5 Ω', NONE],
      answer: 0,
      explain: { th: '`R = V/I = 28/0.50 = 56 Ω` (14 Ω คือคูณ 28 × 0.50)', en: '`R = V/I = 28/0.50 = 56 Ω`. (14 Ω multiplies 28 × 0.50.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 28 / 0.5, want: 56 },
    },
    {
      id: 'q5',
      q: { th: 'แบตเตอรี่ emf 12 V ความต้านทานภายใน 0.040 Ω ถ้าลัดวงจร กระแสสูงสุดตามทฤษฎีเท่าใด', en: 'A 12 V battery has an internal resistance of 0.040 Ω. What is the theoretical maximum (short-circuit) current?' },
      choices: ['0.48 A', '3.3 × 10⁻³ A', '300 A', '12 A', NONE],
      answer: 2,
      explain: { th: 'ลัดวงจร R ภายนอก ≈ 0: `I = ℰ/r = 12/0.040 = 300 A` (0.48 คือคูณ)', en: 'Short circuit, external R ≈ 0: `I = ℰ/r = 12/0.040 = 300 A`. (0.48 multiplies.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 12 / 0.04, want: 300, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'แบตเตอรี่ emf 9.0 V ความต้านทานภายใน 0.50 Ω ต่อกับตัวต้านทาน 4.0 Ω แรงดันที่ขั้วแบตเตอรี่เท่าใด', en: 'A 9.0 V battery with 0.50 Ω internal resistance is connected to a 4.0 Ω resistor. What is the terminal voltage?' },
      choices: ['9.0 V', '1.0 V', '2.0 V', '8.0 V', NONE],
      answer: 3,
      explain: { th: '`I = ℰ/(R + r) = 9.0/4.5 = 2.0 A` แล้ว `V = ℰ − Ir = 9.0 − 2.0 × 0.50 = 8.0 V` (= IR = 2.0 × 4.0 ตรวจได้) (9.0 V คือ emf, 1.0 V คือแรงดันที่หายไปข้างใน)', en: '`I = ℰ/(R + r) = 9.0/4.5 = 2.0 A`, then `V = ℰ − Ir = 9.0 − 2.0 × 0.50 = 8.0 V` (check: IR = 2.0 × 4.0). (9.0 V is the emf; 1.0 V is the internal drop.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 9 - (9 / 4.5) * 0.5, want: 8, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'อิเล็กตรอนในสายไฟไหลไปทางทิศตะวันออก กระแสไฟฟ้ามีทิศใด', en: 'Electrons in a wire flow east. Which way is the current?' },
      choices: [
        { th: 'ตะวันออก', en: 'East' },
        { th: 'ตะวันตก', en: 'West' },
        { th: 'เหนือ', en: 'North' },
        { th: 'ไม่มีกระแส', en: 'There is no current' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'กระแสสมมติมีทิศตรงข้ามกับการไหลของอิเล็กตรอน จึงไปทางตะวันตก', en: 'Conventional current is opposite to the electron flow: west.' },
      lesson: 'tang/physics/ohms-law',
    },
    {
      id: 'q8',
      q: { th: 'ลวดวัสดุเดียวกัน เส้นที่สองยาวเป็น 2 เท่า และเส้นผ่านศูนย์กลางเป็น 2 เท่าของเส้นแรก (ความต้านทาน R) เส้นที่สองมีความต้านทานเท่าใด', en: 'Two wires of the same material: the second is twice as long and twice the diameter of the first (resistance R). What is the second’s resistance?' },
      choices: ['R/2', 'R', '2R', 'R/4', NONE],
      answer: 0,
      explain: { th: 'L ×2 ทำให้ ×2 เส้นผ่านศูนย์กลาง ×2 ทำให้ A ×4 จึง ×1/4 รวม `2/4 = 1/2` ได้ R/2 (R คือลืมว่า A แปรตาม d²)', en: 'L ×2 gives ×2; diameter ×2 makes A ×4, giving ×1/4. Together `2/4 = 1/2`: R/2. (R forgets that A goes as d².)' },
      lesson: 'tang/physics/ohms-law',
    },
    {
      id: 'q9',
      q: { th: 'สายอะลูมิเนียมยาว 50 m พื้นที่หน้าตัด 2.0 mm² มีความต้านทานเท่าใด (ρ = 2.8 × 10⁻⁸ Ω·m)', en: 'An aluminium cable is 50 m long with a cross-section of 2.0 mm². What is its resistance? (ρ = 2.8 × 10⁻⁸ Ω·m)' },
      choices: ['7.0 × 10⁻⁷ Ω', '0.70 Ω', '0.028 Ω', '1.4 Ω', NONE],
      answer: 1,
      explain: { th: '`A = 2.0 × 10⁻⁶ m²` แล้ว `R = ρL/A = (2.8 × 10⁻⁸)(50)/(2.0 × 10⁻⁶) = 0.70 Ω` (7.0 × 10⁻⁷ คือไม่แปลง mm², 1.4 Ω คือใช้ A = 1.0 mm²)', en: '`A = 2.0 × 10⁻⁶ m²`, so `R = ρL/A = (2.8 × 10⁻⁸)(50)/(2.0 × 10⁻⁶) = 0.70 Ω`. (7.0 × 10⁻⁷ leaves mm² unconverted; 1.4 Ω uses A = 1.0 mm².)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => (2.8e-8 * 50) / 2e-6, want: 0.7, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'ขดลวดมีความต้านทาน 50.0 Ω ที่ 20 °C และ 56.0 Ω ที่ 80 °C สัมประสิทธิ์อุณหภูมิของความต้านทานเท่าใด', en: 'A coil measures 50.0 Ω at 20 °C and 56.0 Ω at 80 °C. What is its temperature coefficient of resistance?' },
      choices: ['1.2 × 10⁻¹ °C⁻¹', '2.0 × 10⁻³ °C⁻¹', '1.8 × 10⁻³ °C⁻¹', '1.5 × 10⁻³ °C⁻¹', NONE],
      answer: 1,
      explain: { th: '`α = (R − R₀)/(R₀ΔT) = (56.0 − 50.0)/(50.0 × 60) = 6.0/3000 = 2.0 × 10⁻³ °C⁻¹` (1.8 × 10⁻³ คือหารด้วย 56.0 แทน R₀, 1.5 × 10⁻³ คือใช้ ΔT = 80)', en: '`α = (R − R₀)/(R₀ΔT) = (56.0 − 50.0)/(50.0 × 60) = 6.0/3000 = 2.0 × 10⁻³ °C⁻¹`. (1.8 × 10⁻³ divides by 56.0 instead of R₀; 1.5 × 10⁻³ uses ΔT = 80.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => (56 - 50) / (50 * 60) / 1e-3, want: 2, tol: 1e-9 },
    },
    {
      id: 'q11',
      q: { th: 'ตัวต้านทานคาร์บอนถูกทำให้ร้อนขึ้น ความต้านทานจะเป็นอย่างไร', en: 'A carbon resistor is heated. What happens to its resistance?' },
      choices: [
        { th: 'เพิ่มขึ้น เหมือนโลหะ', en: 'It rises, like a metal’s.' },
        { th: 'ไม่เปลี่ยน', en: 'It does not change.' },
        { th: 'ลดลง เพราะคาร์บอนมี α เป็นลบ', en: 'It falls, because carbon has a negative α.' },
        { th: 'เป็นศูนย์', en: 'It becomes zero.' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'คาร์บอนมีสัมประสิทธิ์อุณหภูมิเป็นลบ ร้อนขึ้น R ลด (ตรงข้ามกับโลหะ)', en: 'Carbon has a negative temperature coefficient: hotter, lower R (the opposite of metals).' },
      lesson: 'tang/physics/ohms-law',
    },
    {
      id: 'q12',
      q: { th: 'ไฟฉายฉุกเฉินใช้เซลล์ที่มีแรงดันวงจรเปิด 1.50 V เมื่อจ่ายกระแส 0.60 A แรงดันที่ขั้วเหลือ 1.32 V ความต้านทานภายในเท่าใด', en: 'An emergency torch cell has an open-circuit voltage of 1.50 V. Delivering 0.60 A, its terminal voltage is 1.32 V. What is its internal resistance?' },
      choices: ['2.2 Ω', '0.18 Ω', '2.5 Ω', '0.30 Ω', NONE],
      answer: 3,
      explain: { th: 'แรงดันวงจรเปิด = emf: `r = (ℰ − V)/I = (1.50 − 1.32)/0.60 = 0.18/0.60 = 0.30 Ω` (0.18 Ω คือลืมหารด้วย I, 2.2 Ω คือ V/I ซึ่งเป็นความต้านทานโหลด 2.5 Ω คือ ℰ/I)', en: 'Open-circuit voltage = emf: `r = (ℰ − V)/I = (1.50 − 1.32)/0.60 = 0.18/0.60 = 0.30 Ω`. (0.18 Ω forgets to divide by I; 2.2 Ω is V/I, the load resistance; 2.5 Ω is ℰ/I.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => (1.5 - 1.32) / 0.6, want: 0.3, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'วัดตัวต้านทานด้วยมิเตอร์อุดมคติ แอมมิเตอร์อ่านได้ 0.25 A โวลต์มิเตอร์ที่คร่อมตัวต้านทานอ่านได้ 6.0 V ความต้านทานเท่าใด', en: 'Measuring a resistor with ideal meters, the ammeter reads 0.25 A and the voltmeter across the resistor reads 6.0 V. What is the resistance?' },
      choices: ['24 Ω', '0.042 Ω', '1.5 Ω', '6.25 Ω', NONE],
      answer: 0,
      explain: { th: '`R = V/I = 6.0/0.25 = 24 Ω` (1.5 คือคูณ 0.042 คือกลับเศษส่วน)', en: '`R = V/I = 6.0/0.25 = 24 Ω`. (1.5 multiplies; 0.042 inverts.)' },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 6 / 0.25, want: 24 },
    },
    {
      id: 'q14',
      q: {
        th: 'กระแส 2.0 A ไหลจาก A ไป B ผ่านตัวต้านทาน 4.0 Ω แล้วผ่านแบตเตอรี่ 10 V ที่หันขั้วบวกเข้าหา A (กระแสเข้าขั้วบวก ออกขั้วลบ ไม่คิดความต้านทานภายใน) V_B − V_A เท่าใด และจุดใดมีศักย์สูงกว่า',
        en: 'A 2.0 A current flows from A to B through a 4.0 Ω resistor and then through a 10 V battery whose + terminal faces A (the current enters at + and leaves at −; no internal resistance). What is V_B − V_A, and which point is higher?',
      },
      choices: [
        { th: '+2.0 V, B สูงกว่า', en: '+2.0 V, B higher' },
        { th: '+18 V, B สูงกว่า', en: '+18 V, B higher' },
        { th: '−18 V, A สูงกว่า', en: '−18 V, A higher' },
        { th: '−2.0 V, A สูงกว่า', en: '−2.0 V, A higher' },
        NONE,
      ],
      answer: 2,
      explain: {
        th: 'เดินจาก A ตามทิศกระแสผ่านตัวต้านทาน: `−IR = −2.0 × 4.0 = −8.0 V` แล้วผ่านแบตเตอรี่จาก + ไป −: `−10 V` รวม `V_B − V_A = −18 V` A สูงกว่า (+2.0 V คือคิดแบตเตอรี่เป็นศักย์เพิ่ม +18 V คือกลับเครื่องหมายทั้งหมด −2.0 V คือคิดตัวต้านทานเป็นศักย์เพิ่ม)',
        en: 'Walk from A with the current through the resistor: `−IR = −2.0 × 4.0 = −8.0 V`; then through the battery from + to −: `−10 V`. Total `V_B − V_A = −18 V`, A higher. (+2.0 V counts the battery as a rise; +18 V flips every sign; −2.0 V counts the resistor as a rise.)',
      },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => -2 * 4 - 10, want: -18, tol: 1e-9 },
    },
    {
      id: 'q15',
      q: {
        th: 'เครื่องกำเนิดไฟฟ้ากระแสตรงมี emf 28.5 V เมื่อจ่ายกระแส 50 A แรงดันที่ขั้วเป็น 27.5 V ถ้าจ่ายกระแส 120 A แรงดันที่ขั้วจะเป็นเท่าใด',
        en: 'A DC generator has an emf of 28.5 V. Delivering 50 A, its terminal voltage is 27.5 V. What will its terminal voltage be when it delivers 120 A?',
      },
      choices: ['26.1 V', '27.5 V', '30.9 V', '25.1 V', NONE],
      answer: 0,
      explain: {
        th: 'หา r ก่อน: `r = (28.5 − 27.5)/50 = 0.020 Ω` แล้ว `V = ℰ − Ir = 28.5 − 120 × 0.020 = 28.5 − 2.4 = 26.1 V` (27.5 V คือคิดว่าแรงดันไม่เปลี่ยน 30.9 V คือใช้ ℰ + Ir ซึ่งเป็นกรณีถูกชาร์จ 25.1 V คือเอา 2.4 V ไปลบจาก 27.5 V แทนที่จะลบจาก emf)',
        en: 'First r: `r = (28.5 − 27.5)/50 = 0.020 Ω`. Then `V = ℰ − Ir = 28.5 − 120 × 0.020 = 28.5 − 2.4 = 26.1 V`. (27.5 V assumes nothing changes; 30.9 V uses ℰ + Ir, the charging case; 25.1 V subtracts 2.4 V from 27.5 V instead of from the emf.)',
      },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => 28.5 - 120 * ((28.5 - 27.5) / 50), want: 26.1, tol: 1e-9 },
    },
    {
      id: 'q16',
      q: {
        th: 'อิเล็กตรอนเคลื่อนที่เป็นวงกลมรัศมี 1.0 × 10⁻¹⁰ m ด้วยอัตราเร็ว 1.6 × 10⁶ m/s การเคลื่อนที่นี้เทียบเท่ากระแสเท่าใด (e = 1.60 × 10⁻¹⁹ C)',
        en: 'An electron moves in a circle of radius 1.0 × 10⁻¹⁰ m at 1.6 × 10⁶ m/s. What current does its motion represent? (e = 1.60 × 10⁻¹⁹ C)',
      },
      choices: ['2.6 mA', '2.5 × 10¹⁵ A', '1.6 × 10⁻¹⁹ A', '0.41 mA', NONE],
      answer: 3,
      explain: {
        th: 'จำนวนรอบต่อวินาที `f = v/(2πr) = 1.6 × 10⁶ / (2π × 1.0 × 10⁻¹⁰) = 2.55 × 10¹⁵ {รอบ/s}` แต่ละรอบประจุ e ผ่านจุดหนึ่งครั้งหนึ่ง: `I = ef = 1.60 × 10⁻¹⁹ × 2.55 × 10¹⁵ = 4.1 × 10⁻⁴ A = 0.41 mA` (2.6 mA คือลืม 2π, 2.5 × 10¹⁵ A คือหยุดที่ f, 1.6 × 10⁻¹⁹ A คือใช้แค่ e)',
        en: 'Turns per second `f = v/(2πr) = 1.6 × 10⁶ / (2π × 1.0 × 10⁻¹⁰) = 2.55 × 10¹⁵ rev/s`. Each turn carries charge e past a point once: `I = ef = 1.60 × 10⁻¹⁹ × 2.55 × 10¹⁵ = 4.1 × 10⁻⁴ A = 0.41 mA`. (2.6 mA forgets the 2π; 2.5 × 10¹⁵ A stops at f; 1.6 × 10⁻¹⁹ A is just e.)',
      },
      lesson: 'tang/physics/ohms-law',
      calc: { got: () => ((e * 1.6e6) / (2 * Math.PI * 1e-10)) * 1000, want: 0.41, tol: 0.005 },
    },
  ],
};

// ─── Ch. 27 · Electrical power ───────────────────────────────────────────────

const electricPower: Lesson = {
  id: 'electric-power',
  title: { th: 'กำลังไฟฟ้า', en: 'Electrical power' },
  summary: {
    th: 'งานไฟฟ้า W = qV กำลัง P = VI การสูญเสียกำลังในตัวต้านทาน P = I²R = V²/R พลังงานความร้อน I²Rt การอ่านค่าบนอุปกรณ์ (W, V) ประสิทธิภาพ การสูญเสียในสายส่ง ความจุแบตเตอรี่ (A·h) และการแปลงหน่วย kW·h, hp, cal',
    en: 'Electrical work W = qV, power P = VI, power loss in a resistor P = I²R = V²/R, heat I²Rt, reading appliance ratings (W, V), efficiency, line losses, battery capacity (A·h), and converting kW·h, hp and cal.',
  },
  minutes: 30,
  group: PHY.electricity,
  ref: SCHAUM(27),
  covers: ['S27:electrical-work', 'S27:electrical-power', 'S27:power-loss-in-a-resistor', 'S27:thermal-energy-generated-in-a-resistor', 'S27:convenient-conversions'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Electrical work / energy (W)', th: 'งานไฟฟ้า / พลังงานไฟฟ้า', note: { th: 'หน่วยจูล (J)', en: 'in joules (J)' } },
        { en: 'Electrical power (P)', th: 'กำลังไฟฟ้า', note: { th: 'หน่วยวัตต์ 1 W = 1 J/s', en: 'watt, 1 W = 1 J/s' } },
        { en: 'Power loss (I²R loss)', th: 'กำลังที่สูญเสียในตัวต้านทาน' },
        { en: 'Joule heating / thermal energy', th: 'ความร้อนจูล / พลังงานความร้อน' },
        { en: 'Rated power / rated voltage', th: 'กำลังที่ระบุ / แรงดันที่ระบุ (ค่าบนอุปกรณ์)' },
        { en: 'Kilowatt-hour (kW·h)', th: 'กิโลวัตต์-ชั่วโมง (หน่วยไฟ)', note: { th: 'หน่วยพลังงาน = 3.6 MJ', en: 'a unit of energy = 3.6 MJ' } },
        { en: 'Horsepower (hp)', th: 'แรงม้า', note: { th: '1 hp = 746 W', en: '1 hp = 746 W' } },
        { en: 'Calorie (cal)', th: 'แคลอรี', note: { th: '1 cal = 4.184 J', en: '1 cal = 4.184 J' } },
        { en: 'Efficiency (η)', th: 'ประสิทธิภาพ' },
        { en: 'Ampere-hour (A·h)', th: 'แอมแปร์-ชั่วโมง (ความจุแบตเตอรี่)' },
        { en: 'Transmission line', th: 'สายส่งไฟฟ้า' },
      ],
    },

    { kind: 'heading', text: { th: '1. งานไฟฟ้า (Electrical work)', en: '1. Electrical work' } },
    {
      kind: 'text',
      body: {
        th: 'งานที่ต้องใช้ในการพาประจุ q (คูลอมบ์) ผ่านความต่างศักย์ V (โวลต์) คือ `W = qV` (จูล) ซึ่งก็คือนิยามของโวลต์จากบทที่ 25 นั่นเอง\n\nเมื่อใส่เครื่องหมายให้ถูก (ศักย์เพิ่มเป็นบวก ลดเป็นลบ) งานจะมีเครื่องหมายที่ถูกเอง: พาประจุบวกขึ้นสู่ศักย์ที่สูงขึ้นต้องทำงานเป็นบวก ในแบตเตอรี่ พลังงานเคมีทำงานนี้ ส่วนในตัวต้านทาน ประจุ "ตก" ลงศักย์และพลังงานนั้นกลายเป็นความร้อน\n\nเมื่อกระแส I ไหลเป็นเวลา t ประจุที่ผ่านคือ `q = It` จึงได้ `W = VIt`',
        en: 'The work to carry a charge q (coulombs) through a potential difference V (volts) is `W = qV` (joules), which is just the definition of the volt from chapter 25.\n\nWith proper signs (rises positive, drops negative) the work comes out with the right sign: carrying a positive charge up to a higher potential takes positive work. In a battery, chemical energy does this work; in a resistor, the charge "falls" through the potential and the energy becomes heat.\n\nA current I for a time t moves charge `q = It`, so `W = VIt`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'งานไฟฟ้า', en: 'Electrical work' },
      expr: 'W = q V = V I t',
      vars: [
        { sym: 'q', meaning: { th: 'ประจุที่ถูกพาไป (C)', en: 'charge carried (C)' } },
        { sym: 'V', meaning: { th: 'ความต่างศักย์ (V)', en: 'potential difference (V)' } },
        { sym: 't', meaning: { th: 'เวลา (s)', en: 'time (s)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. กำลังไฟฟ้า (Electrical power)', en: '2. Electrical power' } },
    {
      kind: 'text',
      body: {
        th: '**กำลัง** คืออัตราการทำงาน (งานต่อเวลา) แหล่งพลังงานที่พาประจุ q ผ่านศักย์ที่เพิ่มขึ้น V ในเวลา t ให้กำลัง `P = W/t = Vq/t` และเพราะ `q/t = I` จึงได้สูตรสำคัญที่สุดของบท: `P = VI` หน่วยวัตต์ (W) = จูลต่อวินาที = โวลต์ × แอมแปร์\n\nสูตรนี้ใช้ได้กับอุปกรณ์ทุกชนิด ทั้งตัวต้านทาน มอเตอร์ แบตเตอรี่ที่กำลังชาร์จ: กำลังที่อุปกรณ์รับ = แรงดันคร่อมมัน × กระแสที่ผ่านมัน\n\n**ค่าบนอุปกรณ์ (rating):** หลอดไฟที่เขียนว่า "60 W, 120 V" แปลว่า **ถ้า** ต่อที่ 120 V จะใช้กำลัง 60 W จากค่านี้หาได้ทันที: กระแสขณะทำงาน `I = P/V` และความต้านทาน `R = V²/P` ถ้าต่อที่แรงดันอื่น ให้ถือว่า R คงที่ (ถ้าโจทย์บอกให้ละเลยการเปลี่ยน R) แล้วคำนวณใหม่ด้วย `P = V²/R` กำลังจึงแปรตาม **V²** ไม่ใช่ V: แรงดันเหลือครึ่ง กำลังเหลือ 1/4\n\n**ไส้หลอดเย็นกับไส้หลอดร้อน (cold vs hot resistance):** R ที่หาจากค่าระบุคือความต้านทานขณะไส้หลอด **ร้อน** (กำลังทำงาน) ไส้หลอดทังสเตนตอนเย็นมีความต้านทานน้อยกว่านั้นมาก (บ่อยครั้งราว 1/10) ขณะกดสวิตช์เปิด กระแสชั่วขณะ `I = V/R_{เย็น}` จึงสูงกว่ากระแสขณะทำงาน `P/V` หลายเท่า หลอดไฟจึงมักขาดตอนเปิดสวิตช์',
        en: '**Power** is the rate of doing work (work per time). A source that carries charge q through a potential rise V in time t delivers `P = W/t = Vq/t`, and since `q/t = I`, we get the key formula of the chapter: `P = VI`, in watts (W) = joules per second = volts × amperes.\n\nIt works for any device, whether resistor, motor or a battery being charged: the power a device takes = the voltage across it × the current through it.\n\n**Ratings:** a bulb marked "60 W, 120 V" uses 60 W **if** connected to 120 V. From that you get at once its operating current `I = P/V` and its resistance `R = V²/P`. On a different voltage, treat R as fixed (if told to ignore its change) and recompute with `P = V²/R`. The power goes as **V²**, not V: half the voltage, a quarter of the power.\n\n**Cold vs hot resistance:** the R found from the rating is the resistance of the **hot** (working) filament. A cold tungsten filament has a much lower resistance (often about 1/10 of it), so at the moment of switch-on the current `I = V/R_cold` is several times the running current `P/V`. That is why bulbs usually fail at switch-on.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังไฟฟ้า', en: 'Electrical power' },
      expr: 'P = W / t = V I      rated device: I = P/V,  R = V²/P',
      vars: [
        { sym: 'P', meaning: { th: 'กำลัง (W = J/s = V·A)', en: 'power (W = J/s = V·A)' } },
        { sym: 'I', meaning: { th: 'กระแส (A)', en: 'current (A)' } },
        { sym: 'V', meaning: { th: 'แรงดันคร่อมอุปกรณ์ (V)', en: 'voltage across the device (V)' } },
      ],
    },

    { kind: 'heading', text: { th: '3. กำลังที่สูญเสียในตัวต้านทาน (Power loss in a resistor)', en: '3. Power loss in a resistor' } },
    {
      kind: 'text',
      body: {
        th: 'สำหรับตัวต้านทาน แทน `V = IR` ลงใน `P = VI` ได้ `P = I²R` หรือแทน `I = V/R` ได้ `P = V²/R` ทั้งสามแบบให้คำตอบเดียวกัน เลือกตามข้อมูลที่มี\n\nเลือกสูตรให้ถูกเมื่อเปรียบเทียบตัวต้านทาน:\n\n- **ต่ออนุกรม** (กระแสเท่ากัน): ใช้ `P = I²R` ตัวที่ **R มาก** ร้อน/สว่างกว่า\n- **ต่อขนาน** (แรงดันเท่ากัน): ใช้ `P = V²/R` ตัวที่ **R น้อย** ร้อน/สว่างกว่า\n\nตัวอย่างคลาสสิก: หลอด 100 W และ 25 W (ระบุแรงดันเท่ากัน) หลอด 25 W มี R มากกว่า 4 เท่า ถ้าต่อขนานกับแหล่งจ่ายตามค่าระบุ หลอด 100 W สว่างกว่า แต่ถ้าต่ออนุกรม หลอด **25 W กลับสว่างกว่า**\n\n**การสูญเสียในสายส่ง:** สายมีความต้านทาน R_{สาย} กำลังสูญเสียคือ `I²R_{สาย}` โดย I คือกระแสในสาย ส่งกำลัง P เท่าเดิมด้วยแรงดันสูงขึ้น กระแส `I = P/V` ลดลง การสูญเสียจึงลดลงตาม 1/V² นี่คือเหตุผลที่ส่งไฟด้วยไฟแรงสูง (อีกมุมหนึ่ง: ถ้าใช้สายเดิมที่กระแสเท่าเดิม แต่เพิ่มแรงดันเป็น 2 เท่า จะส่งกำลังได้ 2 เท่า โดยการสูญเสีย I²R ในสายเท่าเดิม เพราะการสูญเสียขึ้นกับกระแสเท่านั้น) ประสิทธิภาพของการส่ง `η = P_{ที่ถึงปลายทาง} / (P_{ที่ถึงปลายทาง} + I²R_{สาย})`\n\n**ในการบิน:** ระบบ AC ของเครื่องบินใช้ 115 V และระบบ DC ใช้ 28 V แทน 14 V เพราะที่กำลังเท่ากัน แรงดันเป็น 2 เท่า กระแสเหลือครึ่ง การสูญเสีย I²R เหลือ 1/4 และใช้สายไฟเล็กลง น้ำหนักลดลง',
        en: 'For a resistor, put `V = IR` into `P = VI` to get `P = I²R`, or `I = V/R` to get `P = V²/R`. All three give the same answer; pick the one that fits your data.\n\nPick the right form when comparing resistors:\n\n- **Series** (same current): use `P = I²R`; the **larger R** runs hotter/brighter.\n- **Parallel** (same voltage): use `P = V²/R`; the **smaller R** runs hotter/brighter.\n\nThe classic case: a 100 W and a 25 W bulb (same rated voltage). The 25 W bulb has 4 times the resistance. In parallel on the rated supply the 100 W bulb is brighter, but in series the **25 W bulb is brighter**.\n\n**Line losses:** a cable of resistance R_line wastes `I²R_line`, where I is the line current. Send the same power P at a higher voltage and the current `I = P/V` drops, so the loss falls as 1/V². That is why power is transmitted at high voltage. (Seen the other way: keep the same cable and the same current but double the voltage, and you send twice the power with the same I²R loss, because the loss depends only on the current.) Transmission efficiency `η = P_delivered / (P_delivered + I²R_line)`.\n\n**In aviation:** aircraft use 115 V for AC and 28 V rather than 14 V for DC because, for the same power, double the voltage means half the current, a quarter of the I²R loss, and thinner, lighter wiring.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังในตัวต้านทาน', en: 'Power in a resistor' },
      expr: 'P = V I = I² R = V² / R',
      vars: [
        { sym: 'I²R', meaning: { th: 'ใช้เมื่อรู้กระแส (เช่น อนุกรม สายส่ง)', en: 'use when the current is known (series, cables)' } },
        { sym: 'V²/R', meaning: { th: 'ใช้เมื่อรู้แรงดันคร่อม (เช่น ขนาน อุปกรณ์ในบ้าน)', en: 'use when the voltage across is known (parallel, appliances)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pel-power',
      params: { Pr: 100, Vr: 230, V: 200 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อ 2: หลอด 100 W, 230 V ต่อที่ 200 V ความสว่างแปรตามกำลังจริง ลองเลื่อนแรงดันเหลือครึ่งของพิกัด (115 V) กำลังเหลือ 25 W คือ 1/4 ไม่ใช่ครึ่ง',
        en: 'It starts at example 2: a 100 W, 230 V bulb on 200 V. The glow follows the actual power. Slide the supply to half the rating (115 V): the power drops to 25 W, 1/4 and not 1/2.',
      },
    },

    { kind: 'heading', text: { th: '4. พลังงานความร้อนในตัวต้านทาน (Thermal energy generated in a resistor)', en: '4. Thermal energy generated in a resistor' } },
    {
      kind: 'text',
      body: {
        th: 'พลังงานไฟฟ้าที่ตัวต้านทานรับไป **กลายเป็นความร้อนทั้งหมด** (ความร้อนจูล) ความร้อนที่เกิดต่อวินาทีจึงเท่ากับกำลังที่สูญเสีย `P = VI = I²R` และในเวลา t ได้ความร้อน `Q = I²Rt = VIt`\n\nโจทย์ที่พบบ่อยคือ **เครื่องทำน้ำร้อน:** ความร้อนที่ต้องใช้ `Q = mcΔT` (น้ำ `c = 4186 J/(kg·K)` ≈ 1000 cal/(kg·°C), 1 L ≈ 1 kg) ตั้งให้เท่ากับพลังงานไฟฟ้า `Pt` แล้วแก้หาเวลาหรือกำลัง ถ้ามีความร้อนสูญเสียไป x% ความร้อนที่ใช้ได้จริงคือ (100 − x)% ของพลังงานไฟฟ้า\n\nฟิวส์และเบรกเกอร์ป้องกันสายไฟจากการร้อนเกินด้วยหลักเดียวกัน: กระแสเกิน ความร้อน I²R ในสายเพิ่มตามกำลังสองของกระแส จุดสัมผัสที่หลวมมีความต้านทานสูงขึ้น จึงร้อนจัดได้แม้กระแสปกติ',
        en: 'The electrical energy a resistor takes **all becomes heat** (Joule heating). The heat produced per second equals the power loss `P = VI = I²R`, and in a time t the heat is `Q = I²Rt = VIt`.\n\nA common question is a **water heater**: the heat needed is `Q = mcΔT` (water `c = 4186 J/(kg·K)` ≈ 1000 cal/(kg·°C); 1 L ≈ 1 kg). Set it equal to the electrical energy `Pt` and solve for the time or the power. If x% of the heat is lost, only (100 − x)% of the electrical energy is useful.\n\nFuses and circuit breakers protect wiring from overheating on the same principle: too much current, and the I²R heat in the wire grows with the square of the current. A loose contact has a higher resistance and can get dangerously hot even at normal current.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความร้อนจากตัวต้านทาน', en: 'Heat from a resistor' },
      expr: 'Q = I² R t = V I t      heating water: P t = m c ΔT',
      vars: [
        { sym: 'Q', meaning: { th: 'ความร้อน (J)', en: 'heat (J)' } },
        { sym: 'c', meaning: { th: 'ความจุความร้อนจำเพาะ น้ำ = 4186 J/(kg·K)', en: 'specific heat; water = 4186 J/(kg·K)' } },
        { sym: 'ΔT', meaning: { th: 'อุณหภูมิที่เพิ่มขึ้น (K หรือ °C)', en: 'temperature rise (K or °C)' } },
      ],
    },

    { kind: 'heading', text: { th: '5. การแปลงหน่วยที่ใช้บ่อย (Convenient conversions)', en: '5. Convenient conversions' } },
    {
      kind: 'text',
      body: {
        th: '- `1 W = 1 J/s = 0.239 cal/s = 0.738 ft·lb/s`\n- `1 kW = 1.341 hp = 56.9 {Btu/min}`  และ  `1 hp = 746 W = 33,000 ft·lb/min = 42.4 {Btu/min}`\n- `1 cal = 4.184 J`\n- `1 kW·h = 1000 W × 3600 s = 3.6 × 10⁶ J = 3.6 MJ`\n\n(ft·lb/s และ Btu/min เป็นหน่วยอเมริกัน แค่จำให้รู้จักก็พอ ที่ใช้บ่อยคือ W, kW, hp, cal และ kW·h)\n\n**kW·h เป็นหน่วยพลังงาน** (กำลัง × เวลา) ใช้คิดค่าไฟ: `ค่าไฟ = P(kW) × t{(h)} × ราคาต่อหน่วย` แปลงกำลังเป็น kW และเวลาเป็นชั่วโมงก่อนคูณ\n\n**ความจุแบตเตอรี่ (A·h):** แบตเตอรี่ 24 V ขนาด 40 A·h จ่ายได้เทียบเท่ากระแส 40 A นาน 1 ชั่วโมง (หรือ 10 A นาน 4 ชั่วโมง) พลังงาน ≈ `V × {(A·h)} × 3600 J` ถือว่าแรงดันคงที่จนแบตหมด เวลาที่ใช้ได้กับโหลด P คือ พลังงาน ÷ P หรือง่ายกว่า: `t{(h)} = {A·h} ÷ กระแสโหลด` (นี่คือหลักของการคำนวณเวลาสำรองไฟฉุกเฉินบนเครื่องบินเมื่อ generator ดับหมด)\n\n**ประสิทธิภาพ:** `η = P_out/P_in` เช่น มอเตอร์ยกของ `P_out = mgv` (ยกด้วยความเร็วคงที่ v) และ `P_in = VI` ส่วนที่หายไปกลายเป็นความร้อน',
        en: '- `1 W = 1 J/s = 0.239 cal/s = 0.738 ft·lb/s`\n- `1 kW = 1.341 hp = 56.9 {Btu/min}`, and `1 hp = 746 W = 33,000 ft·lb/min = 42.4 {Btu/min}`\n- `1 cal = 4.184 J`\n- `1 kW·h = 1000 W × 3600 s = 3.6 × 10⁶ J = 3.6 MJ`\n\n(ft·lb/s and Btu/min are US units: just recognise them. The ones you will use are W, kW, hp, cal and kW·h.)\n\n**The kW·h is a unit of energy** (power × time) and is what the electricity bill counts: `cost = P(kW) × t{(h)} × price per unit`. Convert power to kW and time to hours before multiplying.\n\n**Battery capacity (A·h):** a 24 V, 40 A·h battery can supply the equivalent of 40 A for 1 hour (or 10 A for 4 hours). Its energy ≈ `V × {(A·h)} × 3600 J`, taking the voltage as constant until it goes flat. Run time on a load P = energy ÷ P, or more simply `t{(h)} = {A·h} ÷ load current`. (This is how the battery endurance for emergency loads is worked out on an aircraft after all generators fail.)\n\n**Efficiency:** `η = P_out/P_in`; e.g. a hoist motor has `P_out = mgv` (lifting at constant speed v) and `P_in = VI`; the rest becomes heat.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การแปลงหน่วยและประสิทธิภาพ', en: 'Conversions and efficiency' },
      expr: '1 kW·h = 3.6 × 10⁶ J      1 hp = 746 W      1 cal = 4.184 J\nη = P_out / P_in      battery energy = V × {(A·h)} × 3600 J',
      vars: [
        { sym: 'E (kW·h)', meaning: { th: '= P (kW) × t (h)', en: '= P (kW) × t (h)' } },
        { sym: '{A·h}', meaning: { th: 'แอมแปร์-ชั่วโมง: กระแส × เวลาที่จ่ายได้', en: 'ampere-hours: current × time it can supply' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: { th: 'ประจุ 1.2 × 10⁴ C ถูกพาผ่านความต่างศักย์ 28 V ในเวลา 1.0 ชั่วโมง กำลังเฉลี่ยเท่าใด', en: 'A charge of 1.2 × 10⁴ C is moved through 28 V in 1.0 hour. What is the average power?' },
      choices: ['5.60 kW', '93.3 W', '3.36 × 10⁵ W', '429 W', NONE],
      answer: 1,
      steps: [
        { th: 'งาน `W = qV = 1.2 × 10⁴ × 28 = 3.36 × 10⁵ J`', en: 'Work `W = qV = 1.2 × 10⁴ × 28 = 3.36 × 10⁵ J`.' },
        { th: 'กำลัง `P = W/t = 3.36 × 10⁵ / 3600 = 93.3 W` ตอบ B', en: 'Power `P = W/t = 3.36 × 10⁵ / 3600 = 93.3 W`. Answer B.' },
        { th: '5.60 kW คือใช้เวลา 60 (นาที) แทน 3600 s, 3.36 × 10⁵ W คือหยุดที่งานโดยไม่หารเวลา', en: '5.60 kW divides by 60 (minutes) instead of 3600 s; 3.36 × 10⁵ W stops at the work without dividing by time.' },
      ],
      calc: { got: () => (1.2e4 * 28) / 3600, want: 93.3, tol: 0.05 },
    },
    {
      kind: 'example',
      q: { th: 'หลอดไฟระบุ 100 W, 230 V นำไปต่อกับแรงดัน 200 V หลอดใช้กำลังเท่าใด (ถือว่าความต้านทานของหลอดคงที่)', en: 'A bulb rated 100 W, 230 V is connected to 200 V. What power does it use? (Take its resistance as constant.)' },
      choices: ['87.0 W', '100 W', '132 W', '75.6 W', NONE],
      answer: 3,
      steps: [
        { th: 'หาความต้านทานจากค่าระบุ: `R = V²/P = 230²/100 = 529 Ω`', en: 'Resistance from the rating: `R = V²/P = 230²/100 = 529 Ω`.' },
        { th: 'ที่ 200 V: `P = V²/R = 200²/529 = 75.6 W` ตอบ D', en: 'At 200 V: `P = V²/R = 200²/529 = 75.6 W`. Answer D.' },
        { th: '87.0 W คือคิดว่ากำลังแปรตาม V ตรง ๆ (`100 × 200/230` ลืมว่าแปรตาม V²) 100 W คือใช้ค่าระบุทั้งที่แรงดันไม่ตรง 132 W คือกลับอัตราส่วนแรงดัน', en: '87.0 W assumes power goes as V (`100 × 200/230`; it goes as V²); 100 W uses the rating although the voltage is different; 132 W turns the voltage ratio upside down.' },
      ],
      calc: { got: () => 200 ** 2 / (230 ** 2 / 100), want: 75.6, tol: 0.05 },
    },
    {
      kind: 'example',
      q: { th: 'เครื่องทำความร้อน 2.0 kW เปิดนาน 3.0 ชั่วโมง ค่าไฟหน่วยละ 4.5 บาทต่อ kW·h ค่าไฟเท่าใด', en: 'A 2.0 kW heater runs for 3.0 hours. Electricity costs 4.5 baht per kW·h. What is the cost?' },
      choices: [
        { th: '27 บาท', en: '27 baht' },
        { th: '6.0 บาท', en: '6.0 baht' },
        { th: '1,620 บาท', en: '1,620 baht' },
        { th: '2.7 บาท', en: '2.7 baht' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: 'พลังงาน `E = P × t = 2.0 kW × 3.0 h = 6.0 kW·h`', en: 'Energy `E = P × t = 2.0 kW × 3.0 h = 6.0 kW·h`.' },
        { th: 'ค่าไฟ `= 6.0 × 4.5 = 27 บาท` ตอบ A (6.0 คือจำนวนหน่วย ยังไม่คูณราคา 1,620 คือใช้เวลาเป็นนาที)', en: 'Cost `= 6.0 × 4.5 = 27 baht`. Answer A. (6.0 is the number of units before pricing; 1,620 uses minutes.)' },
      ],
      calc: { got: () => 2 * 3 * 4.5, want: 27, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'สายไฟที่มีความต้านทานรวม 0.010 Ω ส่งกำลังให้โหลด โดยโหลดได้รับ 2.8 kW ที่แรงดัน 28 V ประสิทธิภาพของการส่งผ่านสายเท่าใด',
        en: 'Cables of total resistance 0.010 Ω feed a load, which receives 2.8 kW at 28 V. What is the transmission efficiency of the cables?',
      },
      choices: ['99.6%', '3.4%', '96.6%', '100%', NONE],
      answer: 2,
      steps: [
        { th: 'กระแสในสาย `I = P/V = 2800/28 = 100 A`', en: 'Line current `I = P/V = 2800/28 = 100 A`.' },
        { th: 'กำลังสูญเสียในสาย `I²R = 100² × 0.010 = 100 W`', en: 'Cable loss `I²R = 100² × 0.010 = 100 W`.' },
        { th: '`η = 2800/(2800 + 100) = 0.966 = 96.6%` ตอบ C (3.4% คือส่วนที่สูญเสีย ไม่ใช่ประสิทธิภาพ)', en: '`η = 2800/(2800 + 100) = 0.966 = 96.6%`. Answer C. (3.4% is the fraction lost, not the efficiency.)' },
      ],
      calc: { got: () => (2800 / (2800 + (2800 / 28) ** 2 * 0.01)) * 100, want: 96.6, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'หลังเครื่องยนต์และ generator ดับ แบตเตอรี่ 24 V ความจุ 40 A·h ต้องจ่ายโหลดฉุกเฉิน 720 W แบตเตอรี่จ่ายได้นานเท่าใดโดยประมาณ (ถือว่าแรงดันคงที่)',
        en: 'With the generators lost, a 24 V, 40 A·h battery must feed a 720 W emergency load. Roughly how long can it last? (Take the voltage as constant.)',
      },
      choices: ['1.3 min', '80 min', '30 min', '48 min', NONE],
      answer: 1,
      steps: [
        { th: 'กระแสโหลด `I = P/V = 720/24 = 30 A`', en: 'Load current `I = P/V = 720/24 = 30 A`.' },
        { th: '`t = 40 A·h / 30 A = 1.33 h = 80 min` ตอบ B', en: '`t = 40 A·h / 30 A = 1.33 h = 80 min`. Answer B.' },
        { th: 'ตรวจด้วยพลังงาน: `24 × 40 × 3600 = 3.46 MJ` หาร 720 W ได้ 4800 s = 80 min เช่นกัน (1.3 min คือลืมแปลงชั่วโมงเป็นนาที)', en: 'Check with energy: `24 × 40 × 3600 = 3.46 MJ` ÷ 720 W = 4800 s = 80 min. (1.3 min forgets to turn hours into minutes.)' },
      ],
      calc: { got: () => (40 / (720 / 24)) * 60, want: 80, tol: 1e-9 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'หลอด 100 W และหลอด 25 W (ระบุ 230 V ทั้งคู่) ต่ออนุกรมกันกับไฟ 230 V หลอดใดสว่างกว่า', en: 'A 100 W and a 25 W bulb (both rated 230 V) are wired in series to 230 V. Which glows brighter?' },
      choices: [
        { th: 'หลอด 100 W', en: 'The 100 W bulb' },
        { th: 'หลอด 25 W', en: 'The 25 W bulb' },
        { th: 'สว่างเท่ากัน', en: 'Both equally' },
        { th: 'ไม่สว่างทั้งคู่', en: 'Neither lights' },
      ],
      answer: 1,
      why: { th: 'หลอด 25 W มี `R = V²/P` มากกว่า 4 เท่า อนุกรมกระแสเท่ากัน `P = I²R` หลอดที่ R มากจึงใช้กำลังมากกว่าและสว่างกว่า', en: 'The 25 W bulb has 4 times the resistance (`R = V²/P`). In series the current is shared, so with `P = I²R` the larger R takes more power and glows brighter.' },
    },
    {
      kind: 'check',
      q: { th: 'แรงดันคร่อมตัวต้านทานค่าคงที่เพิ่มเป็น 2 เท่า กำลังที่สูญเสียจะเป็นกี่เท่า', en: 'The voltage across a fixed resistor is doubled. The power it dissipates becomes how many times larger?' },
      choices: ['2', '1/2', '1', '4'],
      answer: 3,
      why: { th: '`P = V²/R` แรงดัน ×2 กำลัง ×4 (กระแสก็เพิ่ม 2 เท่าด้วย P = VI จึง ×4)', en: '`P = V²/R`: voltage ×2 gives power ×4 (the current doubles too, so P = VI goes ×4).' },
      calc: { got: () => 2 ** 2, want: 4 },
    },
    {
      kind: 'check',
      q: { th: 'กาต้มน้ำ 1.5 kW ต้มน้ำ 1.2 kg จาก 25 °C เป็น 100 °C ใช้เวลาประมาณเท่าใด (c น้ำ = 4186 J/(kg·K) ไม่คิดความร้อนสูญเสีย)', en: 'A 1.5 kW kettle heats 1.2 kg of water from 25 °C to 100 °C. About how long does it take? (c of water = 4186 J/(kg·K); no losses)' },
      choices: ['4.2 s', '15 min', '4.2 min', '1.7 min'],
      answer: 2,
      why: { th: '`Q = mcΔT = 1.2 × 4186 × 75 = 3.77 × 10⁵ J` แล้ว `t = Q/P = 3.77 × 10⁵ / 1500 = 251 s ≈ 4.2 min` (4.2 s คือหน่วยผิด)', en: '`Q = mcΔT = 1.2 × 4186 × 75 = 3.77 × 10⁵ J`, then `t = Q/P = 3.77 × 10⁵ / 1500 = 251 s ≈ 4.2 min`. (4.2 s has the wrong unit.)' },
      calc: { got: () => (1.2 * 4186 * 75) / 1500 / 60, want: 4.2, tol: 0.02 },
    },
    {
      kind: 'check',
      q: { th: 'พลังงาน 2.5 kW·h เท่ากับกี่เมกะจูล', en: 'How many megajoules is 2.5 kW·h?' },
      choices: ['9.0 MJ', '0.69 MJ', '2.5 MJ', '150 MJ'],
      answer: 0,
      why: { th: '`1 kW·h = 3.6 MJ` จึงได้ `2.5 × 3.6 = 9.0 MJ` (0.69 คือหารแทนคูณ)', en: '`1 kW·h = 3.6 MJ`, so `2.5 × 3.6 = 9.0 MJ`. (0.69 divides instead of multiplying.)' },
      calc: { got: () => 2.5 * 3.6, want: 9, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ขดลวดให้ความร้อน 500 cal/s เมื่อต่อกับ 120 V ความต้านทานของขดลวดเท่าใด (1 cal = 4.184 J)', en: 'A heating coil gives out 500 cal/s on 120 V. What is its resistance? (1 cal = 4.184 J)' },
      choices: ['28.8 Ω', '0.24 Ω', '17.4 Ω', '6.9 Ω'],
      answer: 3,
      why: { th: 'แปลงเป็นวัตต์ก่อน: `P = 500 × 4.184 = 2092 W` แล้ว `R = V²/P = 120²/2092 = 6.9 Ω` (28.8 Ω คือไม่แปลง cal เป็น J)', en: 'Convert to watts first: `P = 500 × 4.184 = 2092 W`, then `R = V²/P = 120²/2092 = 6.9 Ω`. (28.8 Ω skips the cal → J conversion.)' },
      calc: { got: () => 120 ** 2 / (500 * 4.184), want: 6.9, tol: 0.02 },
    },
    {
      kind: 'check',
      q: { th: 'ทำไมจึงส่งกำลังไฟฟ้าระยะไกลด้วยแรงดันสูง', en: 'Why is electrical power sent over long distances at high voltage?' },
      choices: [
        { th: 'เพื่อให้กระแสในสายมากขึ้น', en: 'To make the line current larger' },
        { th: 'ที่กำลังเท่ากัน กระแสน้อยลง การสูญเสีย I²R ในสายจึงลดลงมาก', en: 'For the same power the current is smaller, so the I²R loss in the line drops sharply' },
        { th: 'เพราะความต้านทานของสายลดลงเมื่อแรงดันสูง', en: 'Because the line’s resistance falls at high voltage' },
        { th: 'เพราะไฟแรงสูงเดินทางเร็วกว่า', en: 'Because high voltage travels faster' },
      ],
      answer: 1,
      why: { th: '`I = P/V` แรงดันสูงขึ้น n เท่า กระแสลดลง n เท่า การสูญเสีย `I²R_{สาย}` ลดลง n² เท่า ความต้านทานของสายไม่ได้เปลี่ยน', en: '`I = P/V`: n times the voltage gives 1/n the current and 1/n² the loss `I²R_line`. The line resistance itself is unchanged.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- kW·h เป็นหน่วยพลังงาน: แปลง W → kW และนาที → ชั่วโมงก่อนคูณ\n- ค่าบนหลอด "P, V" ใช้หา R (`V²/P`) แล้วค่อยคิดที่แรงดันจริง กำลังแปรตาม V²\n- อนุกรมใช้ `I²R` (R มากร้อนกว่า) ขนานใช้ `V²/R` (R น้อยร้อนกว่า)\n- การสูญเสียในสายใช้ความต้านทานของ **สาย** และกระแสในสาย\n- cal ↔ J (× 4.184) และ hp ↔ W (× 746)\n- ประสิทธิภาพ = ออก/เข้า ไม่ใช่ส่วนที่สูญเสีย',
        en: 'Where people slip in this chapter:\n\n- kW·h is energy: convert W → kW and minutes → hours before multiplying.\n- A "P, V" rating gives R (`V²/P`); then work at the actual voltage. Power goes as V².\n- Series: use `I²R` (larger R hotter). Parallel: use `V²/R` (smaller R hotter).\n- Line loss uses the **cable’s** resistance and the line current.\n- cal ↔ J (× 4.184) and hp ↔ W (× 746).\n- Efficiency = out/in, not the fraction lost.',
      },
    },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: งาน กำลัง และกิโลวัตต์-ชั่วโมง', en: 'Review: work, power and the kilowatt-hour' } },
    { kind: 'see', to: 'tang/physics/heat', label: { th: 'ทบทวน: ความร้อน mcΔT', en: 'Review: heat, mcΔT' } },
    { kind: 'see', to: 'tang/physics/circuits', label: { th: 'ต่อด้วย: ความต้านทานรวมและวงจรอย่างง่าย', en: 'Next up: equivalent resistance and simple circuits' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'กิโลวัตต์-ชั่วโมง (kW·h) เป็นหน่วยของปริมาณใด', en: 'The kilowatt-hour (kW·h) is a unit of:' },
      choices: [
        { th: 'กำลัง', en: 'power' },
        { th: 'พลังงาน', en: 'energy' },
        { th: 'กระแส', en: 'current' },
        { th: 'ประจุ', en: 'charge' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'kW × h = กำลัง × เวลา = พลังงาน (1 kW·h = 3.6 MJ)', en: 'kW × h = power × time = energy (1 kW·h = 3.6 MJ).' },
      lesson: 'tang/physics/electric-power',
    },
    {
      id: 'q2',
      q: { th: 'อุปกรณ์ต่อกับ 28 V ดึงกระแส 15 A ใช้กำลังเท่าใด', en: 'A device on 28 V draws 15 A. What power does it use?' },
      choices: ['1.87 W', '43 W', '420 W', '6.3 kW', NONE],
      answer: 2,
      explain: { th: '`P = VI = 28 × 15 = 420 W` (1.87 คือหาร 43 คือบวก)', en: '`P = VI = 28 × 15 = 420 W`. (1.87 divides; 43 adds.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 28 * 15, want: 420 },
    },
    {
      id: 'q3',
      q: { th: 'เครื่องทำความร้อนระบุ 2500 W, 230 V ดึงกระแสเท่าใดเมื่อต่อที่ 230 V', en: 'A heater rated 2500 W, 230 V is used on 230 V. What current does it draw?' },
      choices: ['0.092 A', '10.9 A', '21.2 A', '575 A', NONE],
      answer: 1,
      explain: { th: '`I = P/V = 2500/230 = 10.9 A` (21.2 คือ V²/P ซึ่งเป็นความต้านทาน หน่วย Ω)', en: '`I = P/V = 2500/230 = 10.9 A`. (21.2 is V²/P, the resistance in Ω.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 2500 / 230, want: 10.9, tol: 0.05 },
    },
    {
      id: 'q4',
      q: { th: 'หลอดไฟลงจอดระบุ 70 W, 28 V มีความต้านทานขณะทำงานเท่าใด', en: 'A landing light is rated 70 W, 28 V. What is its operating resistance?' },
      choices: ['11.2 Ω', '0.40 Ω', '1960 Ω', '2.5 Ω', NONE],
      answer: 0,
      explain: { th: '`R = V²/P = 28²/70 = 784/70 = 11.2 Ω` (0.40 คือ V/P, 2.5 คือ P/V ซึ่งเป็นกระแสในหน่วย A, 1960 คือ P × V)', en: '`R = V²/P = 28²/70 = 784/70 = 11.2 Ω`. (0.40 is V/P; 2.5 is P/V, the current in A; 1960 is P × V.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 28 ** 2 / 70, want: 11.2, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'กระแส 3.0 A ไหลผ่านตัวต้านทาน 8.0 Ω นาน 5.0 นาที เกิดความร้อนเท่าใด', en: 'A 3.0 A current flows through an 8.0 Ω resistor for 5.0 minutes. How much heat is produced?' },
      choices: ['360 J', '7.2 kJ', '21.6 kJ', '120 J', NONE],
      answer: 2,
      explain: { th: '`Q = I²Rt = 3.0² × 8.0 × 300 = 21,600 J = 21.6 kJ` (360 J คือใช้เวลาเป็นนาที 7.2 kJ คือลืมยกกำลังสองกระแส)', en: '`Q = I²Rt = 3.0² × 8.0 × 300 = 21,600 J = 21.6 kJ`. (360 J leaves time in minutes; 7.2 kJ forgets to square the current.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => (3 ** 2 * 8 * 300) / 1000, want: 21.6, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'มอเตอร์ 3.0 แรงม้า มีกำลังเท่าใดในหน่วยกิโลวัตต์ (1 hp = 746 W)', en: 'A 3.0 hp motor. What is its power in kilowatts? (1 hp = 746 W)' },
      choices: ['0.25 kW', '2.24 kW', '4.02 kW', '2,238 kW', NONE],
      answer: 1,
      explain: { th: '`3.0 × 746 = 2238 W = 2.24 kW` (4.02 kW คือคูณ 1.341 ซึ่งเป็นการแปลง kW → hp กลับทาง)', en: '`3.0 × 746 = 2238 W = 2.24 kW`. (4.02 kW multiplies by 1.341, the kW → hp factor used backwards.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => (3 * 746) / 1000, want: 2.24, tol: 0.005 },
    },
    {
      id: 'q7',
      q: { th: 'มอเตอร์กว้านต่อกับ 28 V ดึงกระแส 40 A ยกสินค้า 100 kg ขึ้นด้วยความเร็วคงที่ 0.80 m/s ประสิทธิภาพของมอเตอร์เท่าใด (g = 9.8 m/s²)', en: 'A winch motor on 28 V draws 40 A while lifting 100 kg at a steady 0.80 m/s. What is its efficiency? (g = 9.8 m/s²)' },
      choices: ['143%', '7.1%', '30%', '70%', NONE],
      answer: 3,
      explain: { th: '`P_out = mgv = 100 × 9.8 × 0.80 = 784 W` และ `P_in = VI = 28 × 40 = 1120 W` จึง `η = 784/1120 = 0.70 = 70%` (143% คือกลับเศษส่วน 30% คือส่วนที่สูญเสีย)', en: '`P_out = mgv = 100 × 9.8 × 0.80 = 784 W`, `P_in = VI = 28 × 40 = 1120 W`, so `η = 784/1120 = 0.70 = 70%`. (143% inverts the ratio; 30% is the fraction lost.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => ((100 * g * 0.8) / (28 * 40)) * 100, want: 70, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'แบตเตอรี่ emf 24 V ความต้านทานภายใน 0.10 Ω กำลังถูกชาร์จด้วยกระแส 10 A พลังงานถูกเก็บเป็นพลังงานเคมีในอัตราเท่าใด', en: 'A 24 V battery with 0.10 Ω internal resistance is being charged at 10 A. At what rate is energy stored chemically?' },
      choices: ['250 W', '10 W', '260 W', '240 W', NONE],
      answer: 3,
      explain: { th: 'อัตราเก็บพลังงาน = `ℰI = 24 × 10 = 240 W` เครื่องชาร์จจ่าย `VI = (ℰ + Ir)I = 25 × 10 = 250 W` ส่วนต่าง `I²r = 10 W` กลายเป็นความร้อนในแบตเตอรี่', en: 'Storage rate = `ℰI = 24 × 10 = 240 W`. The charger supplies `VI = (ℰ + Ir)I = 25 × 10 = 250 W`; the difference `I²r = 10 W` heats the battery.' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 24 * 10, want: 240 },
    },
    {
      id: 'q9',
      q: { th: 'ระบบไฟจ่ายกำลังเท่าเดิมผ่านสายเส้นเดิม ถ้าเปลี่ยนแรงดันจาก 14 V เป็น 28 V การสูญเสียความร้อนในสายจะเป็นเท่าใดของเดิม', en: 'A system delivers the same power through the same cable. If its voltage is raised from 14 V to 28 V, the heat loss in the cable becomes what fraction of before?' },
      choices: ['2 เท่า / 2×', '1/2', '1/4', '4 เท่า / 4×', NONE],
      answer: 2,
      explain: { th: 'กำลังเท่าเดิม แรงดัน ×2 กระแส `I = P/V` ×½ การสูญเสีย `I²R` ×¼', en: 'Same power, voltage ×2, so current `I = P/V` ×½ and the loss `I²R` ×¼.' },
      lesson: 'tang/physics/electric-power',
    },
    {
      id: 'q10',
      q: { th: 'แบตเตอรี่ 24 V ความจุ 25 A·h เก็บพลังงานได้ประมาณเท่าใด', en: 'Roughly how much energy does a 24 V, 25 A·h battery hold?' },
      choices: ['600 J', '2.16 MJ', '36 kJ', '0.96 MJ', NONE],
      answer: 1,
      explain: { th: '`E = V × {(A·h)} × 3600 = 24 × 25 × 3600 = 2.16 × 10⁶ J = 2.16 MJ` (600 J คือลืมคูณ 3600 วินาที 36 kJ คือคูณ 60 แทน 3600)', en: '`E = V × {(A·h)} × 3600 = 24 × 25 × 3600 = 2.16 × 10⁶ J = 2.16 MJ`. (600 J forgets the 3600 s; 36 kJ multiplies by 60 instead of 3600.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => (24 * 25 * 3600) / 1e6, want: 2.16, tol: 1e-9 },
    },
    {
      id: 'q11',
      q: { th: 'ตัวต้านทาน 4 Ω และ 12 Ω ต่อขนานกันกับแบตเตอรี่ ตัวใดเกิดความร้อนมากกว่า และกี่เท่า', en: 'A 4 Ω and a 12 Ω resistor are connected in parallel to a battery. Which produces more heat, and by what factor?' },
      choices: [
        { th: '12 Ω มากกว่า 3 เท่า', en: '12 Ω, 3 times more' },
        { th: 'เท่ากัน', en: 'They are equal' },
        { th: '4 Ω มากกว่า 9 เท่า', en: '4 Ω, 9 times more' },
        { th: '4 Ω มากกว่า 3 เท่า', en: '4 Ω, 3 times more' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'ขนานแรงดันเท่ากัน `P = V²/R` แปรผกผันกับ R ตัว 4 Ω จึงร้อนกว่า `12/4 = 3` เท่า (12 Ω มากกว่าเป็นคำตอบของการต่ออนุกรม)', en: 'Parallel means equal voltage, and `P = V²/R` goes as 1/R, so the 4 Ω makes `12/4 = 3` times more heat. (12 Ω hotter would be the series answer.)' },
      lesson: 'tang/physics/electric-power',
    },
    {
      id: 'q12',
      q: { th: 'เครื่องปรับอากาศ 1500 W เปิดวันละ 40 นาที เป็นเวลา 30 วัน ค่าไฟหน่วยละ 4.0 บาท ค่าไฟรวมเท่าใด', en: 'A 1500 W air conditioner runs 40 minutes a day for 30 days. Electricity costs 4.0 baht per kW·h. What is the total cost?' },
      choices: [
        { th: '120 บาท', en: '120 baht' },
        { th: '180 บาท', en: '180 baht' },
        { th: '7,200 บาท', en: '7,200 baht' },
        { th: '30 บาท', en: '30 baht' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'พลังงาน `1.5 kW × (40/60) {h} × 30 = 30 kW·h` ค่าไฟ `30 × 4.0 = 120 บาท` (180 คือคิดวันละ 1 ชั่วโมง 7,200 คือใช้เวลาเป็นนาที 30 คือจำนวนหน่วยยังไม่คูณราคา)', en: 'Energy `1.5 kW × (40/60) {h} × 30 = 30 kW·h`; cost `30 × 4.0 = 120 baht`. (180 assumes 1 hour a day; 7,200 uses minutes; 30 is the units before pricing.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 1.5 * (40 / 60) * 30 * 4, want: 120, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'กำลัง 1.0 kW เท่ากับความร้อนกี่แคลอรีต่อวินาที (1 cal = 4.184 J)', en: 'A power of 1.0 kW equals how many calories per second? (1 cal = 4.184 J)' },
      choices: ['4184 cal/s', '0.239 cal/s', '1000 cal/s', '239 cal/s', NONE],
      answer: 3,
      explain: { th: '`1000 J/s ÷ 4.184 J/cal = 239 cal/s` (4184 คือคูณแทนหาร 0.239 cal/s คือค่าของ 1 W ลืมคูณ 1000)', en: '`1000 J/s ÷ 4.184 J/cal = 239 cal/s`. (4184 multiplies instead of dividing; 0.239 cal/s is the value for 1 W, missing the factor 1000.)' },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 1000 / 4.184, want: 239, tol: 0.5 },
    },
    {
      id: 'q14',
      q: {
        th: 'หลอดไฟ 60 W, 24 V มีความต้านทานของไส้หลอดขณะเย็น 0.80 Ω ทันทีที่เปิดสวิตช์ที่ 24 V กระแสชั่วขณะเป็นเท่าใด',
        en: 'A 60 W, 24 V lamp has a cold filament resistance of 0.80 Ω. What current flows at the instant it is switched on at 24 V?',
      },
      choices: ['30 A', '2.5 A', '9.6 A', '19 A', NONE],
      answer: 0,
      explain: {
        th: 'ขณะเปิดสวิตช์ไส้หลอดยังเย็น ใช้ R เย็น: `I = V/R = 24/0.80 = 30 A` เมื่อร้อนแล้ว R เพิ่มเป็น `24²/60 = 9.6 Ω` กระแสลดลงเหลือ `P/V = 2.5 A` (2.5 A คือกระแสขณะทำงาน 9.6 คือค่า R ร้อนในหน่วย Ω 19 A คือคูณ V × R)',
        en: 'At switch-on the filament is still cold, so use the cold R: `I = V/R = 24/0.80 = 30 A`. Once hot, R rises to `24²/60 = 9.6 Ω` and the current settles at `P/V = 2.5 A`. (2.5 A is the running current; 9.6 is the hot R in Ω; 19 A multiplies V × R.)',
      },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => 24 / 0.8, want: 30, tol: 1e-9 },
    },
    {
      id: 'q15',
      q: {
        th: 'กาต้มน้ำต้มน้ำ 0.80 kg จาก 20 °C เป็น 100 °C ในเวลา 4.0 นาที แต่พลังงานไฟฟ้า 20% สูญเสียไปกับสิ่งแวดล้อม กาต้มน้ำมีกำลังเท่าใด (c น้ำ = 4186 J/(kg·K))',
        en: 'A kettle heats 0.80 kg of water from 20 °C to 100 °C in 4.0 min, but 20% of its electrical energy is lost to the surroundings. What is its power? (c of water = 4186 J/(kg·K))',
      },
      choices: ['1.12 kW', '0.893 kW', '1.40 kW', '1.34 kW', NONE],
      answer: 2,
      explain: {
        th: 'ความร้อนที่น้ำได้ `Q = mcΔT = 0.80 × 4186 × 80 = 2.68 × 10⁵ J` ซึ่งเป็น 80% ของพลังงานไฟฟ้า: `0.80 × P × 240 s = 2.68 × 10⁵` → `P = 1395 W ≈ 1.40 kW` (1.12 kW คือไม่คิดการสูญเสีย 0.893 kW คือคูณด้วย 0.80 แทนหาร 1.34 kW คือคูณ 1.20 แทนหาร 0.80)',
        en: 'Heat taken by the water `Q = mcΔT = 0.80 × 4186 × 80 = 2.68 × 10⁵ J`, which is 80% of the electrical energy: `0.80 × P × 240 s = 2.68 × 10⁵`, so `P = 1395 W ≈ 1.40 kW`. (1.12 kW ignores the loss; 0.893 kW multiplies by 0.80 instead of dividing; 1.34 kW multiplies by 1.20 instead of dividing by 0.80.)',
      },
      lesson: 'tang/physics/electric-power',
      calc: { got: () => (0.8 * 4186 * 80) / (0.8 * 4 * 60) / 1000, want: 1.4, tol: 0.006 },
    },
  ],
};

// ─── Ch. 28 · Equivalent resistance; simple circuits ─────────────────────────

const circuits: Lesson = {
  id: 'circuits',
  title: { th: 'ความต้านทานรวมและวงจรอย่างง่าย', en: 'Equivalent resistance and simple circuits' },
  summary: {
    th: 'ตัวต้านทานอนุกรมและขนาน การลดรูปวงจรทีละขั้น วงจรที่มีความต้านทานภายใน การแบ่งแรงดันและแบ่งกระแส หลอดไฟตามค่าระบุ (ข้อสอบ 2025) ชันต์แอมมิเตอร์ ตัวต้านทานพ่วงโวลต์มิเตอร์ ตัวเก็บประจุในวงจร DC และสะพานวีตสโตน',
    en: 'Resistors in series and parallel, reducing a network step by step, circuits with internal resistance, voltage and current dividers, bulbs from their ratings (2025 paper), ammeter shunts, voltmeter multipliers, capacitors in DC circuits, and the Wheatstone bridge.',
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: 1 ข้อ (Q27)', en: '2025 paper: 1 question (Q27)' },
  group: PHY.electricity,
  ref: SCHAUM(28),
  covers: ['S28:resistors-in-series', 'S28:resistors-in-parallel'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Series', th: 'อนุกรม', note: { th: 'กระแสมีทางเดียว ผ่านทุกตัวเท่ากัน', en: 'one path; the same current through each' } },
        { en: 'Parallel', th: 'ขนาน', note: { th: 'ต่อคร่อมสองจุดเดียวกัน แรงดันเท่ากัน', en: 'across the same two points; the same voltage' } },
        { en: 'Node (junction)', th: 'จุดต่อ / จุดแยก', note: { th: 'จุดที่สายตั้งแต่ 3 เส้นมาบรรจบ', en: 'a point where 3 or more wires meet' } },
        { en: 'Equivalent resistance (R_eq)', th: 'ความต้านทานรวม / ความต้านทานสมมูล' },
        { en: 'Voltage divider', th: 'วงจรแบ่งแรงดัน' },
        { en: 'Current divider', th: 'วงจรแบ่งกระแส' },
        { en: 'Galvanometer', th: 'แกลวานอมิเตอร์ (มิเตอร์วัดกระแสน้อย ๆ)' },
        { en: 'Shunt resistor', th: 'ตัวต้านทานชันต์ (ต่อขนานกับมิเตอร์)' },
        { en: 'Multiplier (series) resistor', th: 'ตัวต้านทานพ่วงอนุกรม (ทำโวลต์มิเตอร์)' },
        { en: 'Wheatstone bridge', th: 'สะพานวีตสโตน' },
        { en: 'Rated power / voltage', th: 'ค่าที่ระบุบนอุปกรณ์' },
      ],
    },

    { kind: 'heading', text: { th: '1. ตัวต้านทานต่ออนุกรม (Resistors in series)', en: '1. Resistors in series' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อกระแสมี **ทางเดินเพียงทางเดียว** ผ่านตัวต้านทานสองตัวขึ้นไป ตัวต้านทานเหล่านั้นต่อ **อนุกรม** กล่าวคือ ขั้วหนึ่งของตัวต้านทานต่อเข้ากับขั้วหนึ่งของอีกตัวเพียงตัวเดียว และไม่มี **จุดแยก (node)** ระหว่างกัน (node คือจุดที่สายตั้งแต่ 3 เส้นมาบรรจบ)\n\nสมบัติของอนุกรม:\n\n- **กระแสเท่ากันทุกตัว** (ประจุไม่มีทางอื่นให้ไป)\n- **แรงดันรวม = ผลรวมแรงดันของแต่ละตัว** `V = IR₁ + IR₂ + IR₃` หารด้วย I ได้ `R_eq = R₁ + R₂ + R₃`\n- ความต้านทานรวม **มากกว่าตัวที่มากที่สุดเสมอ**\n- แรงดันแบ่งตามสัดส่วน R (**วงจรแบ่งแรงดัน**): `V₁ = V × R₁/(R₁ + R₂)` ตัวที่ R มากได้แรงดันมาก\n- หลอดไฟอนุกรม: หลอดหนึ่งขาด วงจรเปิด ทุกหลอดดับ\n\n(ตัวต้านทานอนุกรมรวมกันแบบเดียวกับตัวเก็บประจุ **ขนาน** ในบทที่ 25) สมมติให้สายไฟเชื่อมไม่มีความต้านทาน',
        en: 'When current has **only one path** through two or more resistors, they are in **series**: one terminal of each resistor connects to one terminal of just one other, with no **node** between them (a node is a point where 3 or more wires meet).\n\nSeries properties:\n\n- **The same current through each** (the charge has nowhere else to go).\n- **The voltages add**: `V = IR₁ + IR₂ + IR₃`; dividing by I gives `R_eq = R₁ + R₂ + R₃`.\n- The total is **always larger than the largest** resistor.\n- The voltage splits in proportion to R (a **voltage divider**): `V₁ = V × R₁/(R₁ + R₂)`; the bigger R gets the bigger voltage.\n- Bulbs in series: one fails, the circuit opens, and they all go out.\n\n(Resistors in series combine like capacitors in **parallel**, chapter 25.) Connecting wires are taken to have no resistance.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ตัวต้านทานอนุกรม', en: 'Resistors in series' },
      expr: 'R_eq = R₁ + R₂ + R₃ + …      I same      V = V₁ + V₂ + …\nV₁ = V · R₁ / (R₁ + R₂)',
      vars: [
        { sym: 'R_eq', meaning: { th: 'ความต้านทานรวม (Ω) มากกว่าตัวที่มากที่สุด', en: 'equivalent resistance (Ω), larger than the largest' } },
        { sym: 'V₁', meaning: { th: 'แรงดันคร่อม R₁ ในวงจรแบ่งแรงดัน', en: 'voltage across R₁ in a divider' } },
      ],
    },

    { kind: 'heading', text: { th: '2. ตัวต้านทานต่อขนาน (Resistors in parallel)', en: '2. Resistors in parallel' } },
    {
      kind: 'text',
      body: {
        th: 'ตัวต้านทานต่อ **ขนาน** ระหว่างสอง node เมื่อปลายข้างหนึ่งของทุกตัวต่อที่ node แรก และปลายอีกข้างต่อที่ node ที่สอง\n\nสมบัติของขนาน:\n\n- **แรงดันคร่อมทุกตัวเท่ากัน** (= แรงดันระหว่างสอง node)\n- กระแสแต่ละกิ่ง `Iₙ = V/Rₙ` และ **กระแสรวม = ผลรวมกระแสทุกกิ่ง** `I = V/R₁ + V/R₂ + V/R₃` หารด้วย V ได้ `1/R_eq = 1/R₁ + 1/R₂ + 1/R₃`\n- ความต้านทานรวม **น้อยกว่าตัวที่น้อยที่สุดเสมอ** และ **ยิ่งต่อขนานเพิ่ม R_eq ยิ่งลด** กระแสรวมจากแหล่งจ่ายยิ่งมาก\n- สองตัว: `R_eq = R₁R₂/(R₁ + R₂)` (ผลคูณหารผลบวก) ตัวต้านทานเท่ากัน n ตัว: `R/n`\n- กระแสแบ่งผกผันกับ R (**วงจรแบ่งกระแส**): `I₁ = I × R₂/(R₁ + R₂)` กิ่งที่ R น้อยได้กระแสมาก (สังเกตว่าตัวบนเป็น R ของ **อีกกิ่ง**)\n- หาตัวต้านทานที่ต้องต่อขนานกับ R₁ ให้ได้ R_eq: `1/R₂ = 1/R_eq − 1/R₁`\n\n**ไฟในบ้านและในเครื่องบินต่อแบบขนาน** อุปกรณ์ทุกตัวได้แรงดันเต็ม เปิดปิดแยกกันได้ และตัวหนึ่งเสียไม่ทำให้ตัวอื่นดับ ความต้านทานรวมของอุปกรณ์ในบ้านหาได้เร็วจาก `R_eq = V²/(ผลรวมกำลัง)`\n\n(ตัวต้านทานขนานรวมกันแบบเดียวกับตัวเก็บประจุ **อนุกรม**)',
        en: 'Resistors are in **parallel** between two nodes when one end of each connects to the first node and the other end of each to the second node.\n\nParallel properties:\n\n- **The same voltage across each** (the voltage between the two nodes).\n- Each branch carries `Iₙ = V/Rₙ`, and **the total current is the sum of the branch currents**: `I = V/R₁ + V/R₂ + V/R₃`; dividing by V gives `1/R_eq = 1/R₁ + 1/R₂ + 1/R₃`.\n- The total is **always smaller than the smallest** resistor, and **every extra parallel resistor lowers R_eq**, so the source supplies more total current.\n- Two resistors: `R_eq = R₁R₂/(R₁ + R₂)` (product over sum); n equal resistors: `R/n`.\n- The current splits inversely with R (a **current divider**): `I₁ = I × R₂/(R₁ + R₂)`; the smaller R takes the bigger current. (Note the numerator is the **other** branch’s R.)\n- To find the resistor to put in parallel with R₁ to get R_eq: `1/R₂ = 1/R_eq − 1/R₁`.\n\n**House and aircraft wiring is parallel**: every device gets the full voltage, switches on its own, and one failure does not black out the rest. The combined resistance of household loads is quickly `R_eq = V²/(total power)`.\n\n(Resistors in parallel combine like capacitors in **series**.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ตัวต้านทานขนาน', en: 'Resistors in parallel' },
      expr: '1/R_eq = 1/R₁ + 1/R₂ + 1/R₃ + …      two: R_eq = R₁R₂/(R₁ + R₂)      n equal: R/n\nI₁ = I · R₂ / (R₁ + R₂)',
      vars: [
        { sym: 'R_eq', meaning: { th: 'ความต้านทานรวม (Ω) น้อยกว่าตัวที่น้อยที่สุด', en: 'equivalent resistance (Ω), smaller than the smallest' } },
        { sym: 'I₁', meaning: { th: 'กระแสในกิ่ง R₁ ของวงจรแบ่งกระแสสองกิ่ง', en: 'current in branch R₁ of a two-branch divider' } },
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

    { kind: 'heading', text: { th: '3. การลดรูปวงจรและแหล่งจ่ายที่มีความต้านทานภายใน', en: '3. Reducing a network, with internal resistance' } },
    {
      kind: 'text',
      body: {
        th: 'วงจรผสมแก้ได้ด้วยการ **ลดรูปทีละขั้น**:\n\n- หากลุ่มที่เป็นอนุกรมหรือขนาน "ล้วน ๆ" ที่อยู่ลึกที่สุด รวมเป็นตัวเดียว แล้ววาดวงจรใหม่\n- ทำซ้ำจนเหลือตัวต้านทานตัวเดียว (อย่าลืม **ความต้านทานภายใน r** ของแบตเตอรี่ ซึ่งอนุกรมอยู่กับวงจรภายนอก)\n- กระแสจากแบตเตอรี่ `I = ℰ/(R_eq + r)`\n- แล้ว **ย้อนกลับ** ทีละขั้น: กระแสนี้ผ่านกลุ่มอนุกรม หาแรงดันคร่อมกลุ่มขนานด้วย `V = IR_{กลุ่ม}` แล้วหากระแสแต่ละกิ่งด้วย `V/R`\n\nตรวจคำตอบ: กระแสที่แยกเข้ากิ่งต้องรวมกันได้กระแสก่อนแยก และแรงดันที่ขั้วแบตเตอรี่ `ℰ − Ir` ต้องเท่ากับผลรวมแรงดันตกคร่อมภายนอก\n\n**มิเตอร์อุดมคติในวงจร:** โวลต์มิเตอร์อุดมคติ (R = ∞) เอาออกจากวงจรได้เลยโดยไม่เปลี่ยนอะไร แอมมิเตอร์อุดมคติ (R = 0) แทนด้วยลวดเปล่า แบตเตอรี่หลายก้อนอนุกรมกันในวงเดียว emf บวกกันถ้าหันทางเดียวกัน หักลบกันถ้าหันสวนกัน\n\n**ตัวเก็บประจุในวงจร DC ที่สภาวะคงตัว:** เมื่อชาร์จเต็มแล้ว **ไม่มีกระแสไหลผ่านกิ่งที่มีตัวเก็บประจุ** ให้ตัดกิ่งนั้นออก แก้วงจรที่เหลือ แล้วหาแรงดันคร่อมตัวเก็บประจุ (ไล่ศักย์ตามทางที่สะดวก) จึงได้ `Q = CV` ตัวต้านทานที่อยู่อนุกรมกับตัวเก็บประจุไม่มีกระแสจึงไม่มีแรงดันตก',
        en: 'Solve a mixed circuit by **reducing it step by step**:\n\n- Find the innermost group that is purely series or purely parallel, combine it into one resistor, and redraw.\n- Repeat until one resistor is left (don’t forget the battery’s **internal resistance r**, in series with the outside circuit).\n- The battery current is `I = ℰ/(R_eq + r)`.\n- Then work **back out**: this current flows through the series parts; find the voltage across each parallel group with `V = IR_group`, and each branch current with `V/R`.\n\nChecks: branch currents must add up to the current before the split, and the terminal voltage `ℰ − Ir` must equal the sum of the external drops.\n\n**Ideal meters in a circuit:** an ideal voltmeter (R = ∞) can be removed without changing anything; an ideal ammeter (R = 0) is just a wire. Several batteries in series in one loop: their emfs add if they face the same way and subtract if they oppose.\n\n**A capacitor in a DC circuit at steady state:** once charged, **no current flows in the capacitor’s branch**. Remove that branch, solve the rest, then find the voltage across the capacitor (walk the potential along a convenient path) and `Q = CV`. A resistor in series with the capacitor carries no current, so it has no voltage drop.',
      },
    },
    {
      kind: 'figure',
      id: 'pel-network',
      params: { emf: 12, r: 0.5, R1: 3.5, R2: 6, R3: 12 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อ 3: R₁ อนุกรมกับ (R₂ ∥ R₃) และแบตเตอรี่มี r ดูกระแสแยกที่จุดต่อ: กิ่งที่ R น้อยได้กระแสมาก ลองลด R₂ ให้เหลือ 1 Ω แล้วเพิ่ม R₃ เป็น 30 Ω: R∥ เกือบเท่ากับ R₂ และกระแสเกือบทั้งหมดไหลผ่าน R₂ (ถ้า R₃ เป็นวงจรเปิด R_eq = R₁ + R₂ + r พอดี)',
        en: 'It starts at example 3: R₁ in series with (R₂ ∥ R₃), battery with r. Watch the current split at the node: the smaller R takes more. Set R₂ to 1 Ω and R₃ to 30 Ω: R∥ is almost R₂ and nearly all the current goes through R₂. (With R₃ an open circuit, R_eq would be exactly R₁ + R₂ + r.)',
      },
    },

    { kind: 'heading', text: { th: '4. มิเตอร์ ชันต์ และสะพานวีตสโตน', en: '4. Meters, shunts and the Wheatstone bridge' } },
    {
      kind: 'text',
      body: {
        th: '**แกลวานอมิเตอร์** เป็นมิเตอร์ที่ไวมาก เข็มเบนเต็มสเกลที่กระแสน้อย ๆ I_g (เช่น 1 mA) และมีความต้านทาน R_g\n\n- **ทำเป็นแอมมิเตอร์วัดกระแสมาก I:** ต่อ **ชันต์ (shunt) R_s ขนาน** กับมิเตอร์ ให้กระแสส่วนเกิน (I − I_g) ไหลผ่านชันต์ แรงดันคร่อมเท่ากัน: `I_g R_g = (I − I_g) R_s` ชันต์จึงมีค่าน้อยมาก สัดส่วนกระแสที่ผ่านมิเตอร์ `= R_s/(R_s + R_g)`\n- **ทำเป็นโวลต์มิเตอร์วัดแรงดันสูง V:** ต่อ **ตัวต้านทาน R_x อนุกรม** กับมิเตอร์ ให้กระแสเต็มสเกลไหลเมื่อแรงดันเป็น V: `V = I_g(R_g + R_x)` R_x จึงมีค่ามาก (โวลต์มิเตอร์ที่ดีมี R สูง)\n\n**สะพานวีตสโตน (Wheatstone bridge)** ใช้วัดความต้านทานไม่ทราบค่า X: กิ่งบนมี X ต่ออนุกรมกับ N กิ่งล่างมี L ต่ออนุกรมกับ M สองกิ่งขนานกันกับแบตเตอรี่ และมีแกลวานอมิเตอร์เชื่อมจุดกลางของสองกิ่ง ปรับจนแกลวานอมิเตอร์อ่าน **ศูนย์ (สะพานสมดุล)** แปลว่าจุดกลางทั้งสองมีศักย์เท่ากัน จึงได้ `X/N = L/M` หรือ `X = N·L/M` (ผลคูณของแขนตรงข้ามเท่ากัน: X·M = N·L) แบบลวดเลื่อน (slide-wire) ใช้ความยาวลวดแทน L และ M เพราะลวดสม่ำเสมอมี R แปรตามความยาว\n\n**ถ้าสะพานไม่สมดุล** (โจทย์ถามความต่างศักย์ระหว่างจุดกลางสองกิ่ง): หากระแสแต่ละกิ่งด้วยวงจรแบ่งกระแส แล้วหาศักย์ที่ตกจากจุดแยกด้านบนถึงจุดกลางแต่ละกิ่ง (`IR` ของตัวต้านทานตัวบน) จุดที่ศักย์ตกน้อยกว่าคือจุดที่มีศักย์สูงกว่า ความต่างศักย์คือผลต่างของศักย์ที่ตกสองค่านั้น',
        en: 'A **galvanometer** is a very sensitive meter: full-scale deflection at a tiny current I_g (say 1 mA), with resistance R_g.\n\n- **Into an ammeter for a large current I:** put a **shunt R_s in parallel** so the excess (I − I_g) bypasses the meter. Equal voltages: `I_g R_g = (I − I_g) R_s`, so the shunt is very small. Fraction of the current through the meter `= R_s/(R_s + R_g)`.\n- **Into a voltmeter for a large voltage V:** put a **resistor R_x in series** so full-scale current flows at V: `V = I_g(R_g + R_x)`, so R_x is large (a good voltmeter has high R).\n\nThe **Wheatstone bridge** measures an unknown X: the upper branch has X in series with N, the lower branch L in series with M; both branches are in parallel across a battery, and a galvanometer joins their midpoints. Adjust until the galvanometer reads **zero (balanced)**: the two midpoints are at the same potential, so `X/N = L/M`, i.e. `X = N·L/M` (products of opposite arms are equal: X·M = N·L). The slide-wire version uses lengths of a uniform wire in place of L and M, since its resistance is proportional to length.\n\n**If the bridge is not balanced** (a question asks for the potential difference between the two midpoints): find each branch current with the current divider, then the drop from the top junction to each midpoint (`IR` of the upper resistor). The midpoint with the smaller drop is at the higher potential, and the potential difference is the difference of the two drops.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ชันต์ ตัวต้านทานพ่วง และสะพานสมดุล', en: 'Shunt, multiplier and balanced bridge' },
      expr: 'Ammeter shunt: I_g R_g = (I − I_g) R_s\nVoltmeter multiplier: V = I_g (R_g + R_x)\nBalanced bridge: X / N = L / M',
      vars: [
        { sym: 'I_g, R_g', meaning: { th: 'กระแสเต็มสเกลและความต้านทานของแกลวานอมิเตอร์', en: 'full-scale current and resistance of the galvanometer' } },
        { sym: 'R_s', meaning: { th: 'ชันต์ ต่อขนาน (ค่าน้อย)', en: 'shunt, in parallel (small)' } },
        { sym: 'R_x', meaning: { th: 'ตัวต้านทานพ่วง ต่ออนุกรม (ค่ามาก)', en: 'multiplier, in series (large)' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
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
      choices: ['9 Ω', '4.5 Ω', '2 Ω', '1.5 Ω', NONE],
      answer: 2,
      steps: [
        { th: '`1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6` ได้ `R = 2 Ω`', en: '`1/R = 1/6 + 1/3 = 1/6 + 2/6 = 3/6`, so `R = 2 Ω`.' },
        { th: 'สูตรลัดสองตัว: `R = R₁R₂/(R₁+R₂) = 18/9 = 2 Ω` ตอบ C (น้อยกว่า 3 Ω ตามที่ควรเป็น 9 Ω คือคิดเป็นอนุกรม)', en: 'Two-resistor shortcut: `R = R₁R₂/(R₁+R₂) = 18/9 = 2 Ω`. Answer C (less than 3 Ω, as it must be; 9 Ω is the series answer).' },
      ],
      calc: { got: () => (6 * 3) / (6 + 3), want: 2 },
    },
    {
      kind: 'example',
      q: {
        th: 'แบตเตอรี่ emf 12 V ความต้านทานภายใน 0.50 Ω ต่อกับ R₁ = 3.5 Ω อนุกรมกับกลุ่มขนานของ 6.0 Ω และ 12 Ω กระแสผ่านตัวต้านทาน 12 Ω เท่าใด',
        en: 'A 12 V battery with 0.50 Ω internal resistance drives R₁ = 3.5 Ω in series with a parallel pair of 6.0 Ω and 12 Ω. What current flows through the 12 Ω resistor?',
      },
      choices: ['1.5 A', '1.0 A', '0.75 A', '0.50 A', NONE],
      answer: 3,
      steps: [
        { th: 'กลุ่มขนาน: `6.0 × 12/(6.0 + 12) = 4.0 Ω` รวมทั้งวงจร `0.50 + 3.5 + 4.0 = 8.0 Ω`', en: 'Parallel pair: `6.0 × 12/(6.0 + 12) = 4.0 Ω`; whole circuit `0.50 + 3.5 + 4.0 = 8.0 Ω`.' },
        { th: 'กระแสจากแบตเตอรี่ `I = 12/8.0 = 1.5 A` แรงดันคร่อมกลุ่มขนาน `1.5 × 4.0 = 6.0 V`', en: 'Battery current `I = 12/8.0 = 1.5 A`; voltage across the parallel pair `1.5 × 4.0 = 6.0 V`.' },
        { th: '`I₁₂ = 6.0/12 = 0.50 A` (และกิ่ง 6.0 Ω ได้ 1.0 A รวม 1.5 A ตรวจได้) ตอบ D', en: '`I₁₂ = 6.0/12 = 0.50 A` (the 6.0 Ω branch takes 1.0 A; together 1.5 A, as they must). Answer D.' },
      ],
      calc: { got: () => ((12 / (0.5 + 3.5 + (6 * 12) / 18)) * ((6 * 12) / 18)) / 12, want: 0.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: { th: 'แกลวานอมิเตอร์ความต้านทาน 50 Ω เบนเต็มสเกลที่ 1.0 mA ต้องต่อชันต์ขนาดเท่าใดจึงจะเป็นแอมมิเตอร์ 0–1.0 A', en: 'A 50 Ω galvanometer deflects full scale at 1.0 mA. What shunt turns it into a 0–1.0 A ammeter?' },
      choices: ['9.95 kΩ', '0.050 Ω', '50 Ω', '1000 Ω', NONE],
      answer: 1,
      steps: [
        { th: 'ที่เต็มสเกล มิเตอร์รับ `1.0 × 10⁻³ A` ชันต์รับที่เหลือ `1.0 − 0.001 = 0.999 A`', en: 'At full scale the meter carries `1.0 × 10⁻³ A`; the shunt takes the rest, `1.0 − 0.001 = 0.999 A`.' },
        { th: 'แรงดันคร่อมเท่ากัน: `(1.0 × 10⁻³)(50) = 0.999 R_s` → `R_s = 0.050 Ω` ต่อ **ขนาน** ตอบ B', en: 'Equal voltages: `(1.0 × 10⁻³)(50) = 0.999 R_s`, so `R_s = 0.050 Ω`, in **parallel**. Answer B.' },
        { th: '9.95 kΩ คือตัวต้านทานพ่วงอนุกรมสำหรับทำโวลต์มิเตอร์ 10 V (`10/0.001 − 50`) ไม่ใช่ชันต์', en: '9.95 kΩ is the series multiplier for a 10 V voltmeter (`10/0.001 − 50`), not a shunt.' },
      ],
      calc: { got: () => (1e-3 * 50) / (1 - 1e-3), want: 0.05, tol: 0.0005 },
    },
    {
      kind: 'example',
      q: {
        th: 'สะพานวีตสโตน: กิ่งบนมีตัวต้านทานไม่ทราบค่า X อนุกรมกับ N = 15 Ω กิ่งล่างมี L = 40 Ω อนุกรมกับ M = 25 Ω (X อยู่ฝั่งเดียวกับ L) เมื่อแกลวานอมิเตอร์อ่านศูนย์ X มีค่าเท่าใด',
        en: 'Wheatstone bridge: the upper branch has an unknown X in series with N = 15 Ω; the lower branch has L = 40 Ω in series with M = 25 Ω (X on the same side as L). When the galvanometer reads zero, what is X?',
      },
      choices: ['9.4 Ω', '66.7 Ω', '24 Ω', '80 Ω', NONE],
      answer: 2,
      steps: [
        { th: 'สมดุล: จุดกลางสองกิ่งศักย์เท่ากัน อัตราส่วนแบ่งแรงดันเท่ากัน `X/N = L/M`', en: 'Balanced: the midpoints share a potential, so the divider ratios match, `X/N = L/M`.' },
        { th: '`X = N·L/M = 15 × 40/25 = 24 Ω` ตอบ C (9.4 Ω คือกลับอัตราส่วน L/M เป็น M/L)', en: '`X = N·L/M = 15 × 40/25 = 24 Ω`. Answer C. (9.4 Ω flips L/M into M/L.)' },
      ],
      calc: { got: () => (15 * 40) / 25, want: 24 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ต้องใช้ตัวต้านทาน 60 Ω กี่ตัวต่อขนานกัน จึงดึงกระแสรวม 4.0 A จากแหล่งจ่าย 24 V', en: 'How many 60 Ω resistors in parallel are needed to draw a total of 4.0 A from 24 V?' },
      choices: ['4', '6', '10', '15'],
      answer: 2,
      why: { th: 'ต้องการ `R_eq = V/I = 24/4.0 = 6.0 Ω` ตัวเท่ากัน n ตัวขนาน `60/n = 6.0` → `n = 10` (6 คือเอา R_eq มาตอบเป็นจำนวนตัว)', en: 'Need `R_eq = V/I = 24/4.0 = 6.0 Ω`; n equal resistors give `60/n = 6.0`, so `n = 10`. (6 gives R_eq as the count.)' },
      calc: { got: () => 60 / (24 / 4), want: 10, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'เปิดอุปกรณ์ไฟฟ้าเพิ่มอีกหนึ่งตัวบนบัสที่ต่อแบบขนาน ข้อใดถูก', en: 'One more appliance is switched on to a parallel bus. Which is true?' },
      choices: [
        { th: 'R_eq เพิ่ม กระแสรวมลด', en: 'R_eq rises and the total current falls.' },
        { th: 'R_eq ลด กระแสรวมจากแหล่งจ่ายเพิ่ม', en: 'R_eq falls and the total current from the source rises.' },
        { th: 'อุปกรณ์ตัวอื่นหรี่ลงเพราะแรงดันแบ่งกัน', en: 'The others dim because they share the voltage.' },
        { th: 'ไม่มีอะไรเปลี่ยน', en: 'Nothing changes.' },
      ],
      answer: 1,
      why: { th: 'เพิ่มกิ่งขนาน R_eq ลดลงเสมอ กระแสรวม = ผลรวมกระแสทุกกิ่ง จึงเพิ่ม (แหล่งจ่ายอุดมคติ อุปกรณ์ตัวอื่นยังได้แรงดันเต็ม)', en: 'An extra parallel branch always lowers R_eq; the total current is the sum of the branch currents, so it rises. (With an ideal source the others still get full voltage.)' },
    },
    {
      kind: 'check',
      q: { th: 'ตัวต้านทาน 2.0 kΩ และ 6.0 kΩ ต่ออนุกรมคร่อม 24 V แรงดันคร่อมตัว 6.0 kΩ เท่าใด', en: 'A 2.0 kΩ and a 6.0 kΩ resistor in series sit across 24 V. What is the voltage across the 6.0 kΩ?' },
      choices: ['6.0 V', '12 V', '24 V', '18 V'],
      answer: 3,
      why: { th: 'แบ่งแรงดัน: `V = 24 × 6.0/(2.0 + 6.0) = 18 V` ตัว R มากได้แรงดันมาก (6.0 V คือคร่อมตัว 2.0 kΩ)', en: 'Divider: `V = 24 × 6.0/(2.0 + 6.0) = 18 V`; the bigger R takes more. (6.0 V is across the 2.0 kΩ.)' },
      calc: { got: () => (24 * 6) / (2 + 6), want: 18 },
    },
    {
      kind: 'check',
      q: { th: 'ต้องต่อตัวต้านทานเท่าใดขนานกับ 30 Ω เพื่อให้ได้ความต้านทานรวม 12 Ω', en: 'What resistor must be put in parallel with 30 Ω to give 12 Ω?' },
      choices: ['20 Ω', '18 Ω', '42 Ω', '8.6 Ω'],
      answer: 0,
      why: { th: '`1/R₂ = 1/12 − 1/30 = 5/60 − 2/60 = 3/60` → `R₂ = 20 Ω` (18 Ω คือลบกันตรง ๆ 30 − 12 ซึ่งใช้กับอนุกรม)', en: '`1/R₂ = 1/12 − 1/30 = 5/60 − 2/60 = 3/60`, so `R₂ = 20 Ω`. (18 Ω subtracts 30 − 12 directly, the series rule.)' },
      calc: { got: () => 1 / (1 / 12 - 1 / 30), want: 20, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ในวงจร DC ที่ทำงานนานจนคงตัว กิ่งที่มีตัวเก็บประจุต่ออนุกรมกับตัวต้านทานมีกระแสเท่าใด', en: 'In a DC circuit that has settled to a steady state, what current flows in a branch containing a capacitor in series with a resistor?' },
      choices: [
        { th: 'ศูนย์ ตัวต้านทานในกิ่งนั้นจึงไม่มีแรงดันตก', en: 'Zero, so the resistor in that branch has no voltage drop' },
        { th: 'เท่ากับกระแสจากแบตเตอรี่', en: 'The same as the battery current' },
        { th: 'ครึ่งหนึ่งของกระแสจากแบตเตอรี่', en: 'Half the battery current' },
        { th: 'ขึ้นกับค่า C', en: 'It depends on C' },
      ],
      answer: 0,
      why: { th: 'ตัวเก็บประจุที่ชาร์จเต็มแล้วไม่ให้กระแสตรงผ่าน (มีฉนวนคั่น) กิ่งนั้นจึงเหมือนวงจรเปิด หาแรงดันคร่อมตัวเก็บประจุแล้วใช้ `Q = CV`', en: 'A charged capacitor passes no steady current (its plates are insulated), so that branch acts like an open circuit. Find the voltage across it, then `Q = CV`.' },
    },
    {
      kind: 'check',
      q: { th: 'กระแส 9.0 A เข้าสู่ตัวต้านทาน 3.0 Ω และ 6.0 Ω ที่ต่อขนานกัน ตัว 3.0 Ω มีกระแสเท่าใด', en: 'A 9.0 A current enters a 3.0 Ω and a 6.0 Ω resistor in parallel. How much flows through the 3.0 Ω?' },
      choices: ['3.0 A', '4.5 A', '6.0 A', '9.0 A'],
      answer: 2,
      why: { th: 'แบ่งกระแส: `I₃ = 9.0 × 6.0/(3.0 + 6.0) = 6.0 A` กิ่ง R น้อยได้กระแสมาก (3.0 A คือสลับสูตรใช้ R ของตัวเอง)', en: 'Divider: `I₃ = 9.0 × 6.0/(3.0 + 6.0) = 6.0 A`; the smaller R takes more. (3.0 A uses its own R in the numerator.)' },
      calc: { got: () => (9 * 6) / (3 + 6), want: 6 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- เอาตัวต้านทานขนานมาบวกกันตรง ๆ (ต้องบวก 1/R) และลืมกลับเศษส่วนตอนท้าย\n- เช็กสามัญสำนึก: อนุกรมรวม > ตัวใหญ่สุด ขนานรวม < ตัวเล็กสุด\n- ลืมความต้านทานภายในของแบตเตอรี่\n- มองผิดว่าตัวต้านทานสองตัว "ขนาน" ทั้งที่ไม่ได้ต่อคร่อมสอง node เดียวกัน ให้ไล่หา node ก่อน\n- หลอดไฟจากค่าระบุ: หา `R = V²/P` ก่อน แล้วค่อยคิดในวงจร\n- ชันต์ใช้กระแส (I − I_g) ไม่ใช่ I\n- เครื่องบินและบ้านต่อขนาน: ทุกตัวได้แรงดันเต็ม',
        en: 'Where people slip in this chapter:\n\n- Adding parallel resistors directly (add the 1/R’s) or forgetting to flip at the end.\n- Sanity check: series total > largest; parallel total < smallest.\n- Forgetting the battery’s internal resistance.\n- Calling two resistors "parallel" when they are not across the same two nodes. Find the nodes first.\n- Bulbs from ratings: get `R = V²/P` first, then work the circuit.\n- A shunt carries (I − I_g), not I.\n- Aircraft and house wiring is parallel: every load gets full voltage.',
      },
    },
    { kind: 'see', to: 'tang/physics/electric-power', label: { th: 'ทบทวน: กำลังไฟฟ้าและค่าบนหลอดไฟ', en: 'Review: power and bulb ratings' } },
    { kind: 'see', to: 'tang/physics/kirchhoff', label: { th: 'ต่อด้วย: กฎของเคอร์ชอฟฟ์ (วงจรที่ลดรูปไม่ได้)', en: "Next up: Kirchhoff's laws (circuits that will not reduce)" } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ตัวต้านทานต่ออนุกรมกัน ปริมาณใดเท่ากันทุกตัว', en: 'For resistors in series, which quantity is the same for each?' },
      choices: [
        { th: 'แรงดัน', en: 'Voltage' },
        { th: 'กำลัง', en: 'Power' },
        { th: 'กระแส', en: 'Current' },
        { th: 'ความต้านทาน', en: 'Resistance' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'อนุกรมมีทางเดินกระแสทางเดียว กระแสจึงเท่ากันทุกตัว (แรงดันเท่ากันคือสมบัติของขนาน)', en: 'Series has one path, so the current is the same in each. (Equal voltage is the parallel property.)' },
      lesson: 'tang/physics/circuits',
    },
    {
      id: 'q2',
      q: { th: 'ตัวต้านทาน 4 Ω, 6 Ω และ 12 Ω ต่อขนานกัน ความต้านทานรวมเท่าใด', en: 'Resistors of 4 Ω, 6 Ω and 12 Ω are in parallel. What is the equivalent resistance?' },
      choices: ['22 Ω', '0.5 Ω', '7.3 Ω', '2 Ω', NONE],
      answer: 3,
      explain: { th: '`1/R = 1/4 + 1/6 + 1/12 = 3/12 + 2/12 + 1/12 = 6/12` → `R = 2 Ω` (0.5 คือลืมกลับเศษส่วน 22 คืออนุกรม)', en: '`1/R = 1/4 + 1/6 + 1/12 = 3/12 + 2/12 + 1/12 = 6/12`, so `R = 2 Ω`. (0.5 forgets to flip; 22 is series.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 1 / (1 / 4 + 1 / 6 + 1 / 12), want: 2, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'ตัวต้านทาน 4 Ω, 6 Ω และ 12 Ω ต่ออนุกรมกับแหล่งจ่าย 11 V กระแสในวงจรเท่าใด', en: 'Resistors of 4 Ω, 6 Ω and 12 Ω in series are connected to 11 V. What current flows?' },
      choices: ['0.50 A', '5.5 A', '2.0 A', '2.75 A', NONE],
      answer: 0,
      explain: { th: '`R = 4 + 6 + 12 = 22 Ω` แล้ว `I = 11/22 = 0.50 A` (5.5 A คือใช้ R ขนาน 2 Ω)', en: '`R = 4 + 6 + 12 = 22 Ω`, so `I = 11/22 = 0.50 A`. (5.5 A uses the parallel 2 Ω.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 11 / (4 + 6 + 12), want: 0.5, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'หลอดไฟ 60 W, 100 W และ 40 W (ระบุ 230 V ทุกหลอด) ต่อขนานกับไฟ 230 V กระแสรวมจากแหล่งจ่ายเท่าใด', en: 'Bulbs of 60 W, 100 W and 40 W (all rated 230 V) are connected in parallel to 230 V. What total current does the supply give?' },
      choices: ['1.15 A', '46,000 A', '0.290 A', '0.870 A', NONE],
      answer: 3,
      explain: { th: 'ทุกหลอดได้แรงดันตามค่าระบุ กำลังรวม `60 + 100 + 40 = 200 W` จึง `I = P/V = 200/230 = 0.870 A` (0.290 A คือหารด้วย 3 แบบเฉลี่ย)', en: 'Each bulb gets its rated voltage; total power `60 + 100 + 40 = 200 W`, so `I = P/V = 200/230 = 0.870 A`. (0.290 A averages over 3.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 200 / 230, want: 0.87, tol: 0.0005 },
    },
    {
      id: 'q5',
      q: { th: 'แบตเตอรี่ emf 12 V ความต้านทานภายใน 1.0 Ω ต่อกับตัวต้านทาน 3.0 Ω และ 6.0 Ω ที่ต่อขนานกัน แรงดันที่ขั้วแบตเตอรี่เท่าใด', en: 'A 12 V battery with 1.0 Ω internal resistance feeds 3.0 Ω and 6.0 Ω resistors in parallel. What is its terminal voltage?' },
      choices: ['12 V', '8.0 V', '4.0 V', '10.8 V', NONE],
      answer: 1,
      explain: { th: 'ขนาน `3.0 × 6.0/9.0 = 2.0 Ω` รวม r ได้ 3.0 Ω: `I = 12/3.0 = 4.0 A` แรงดันที่ขั้ว `12 − 4.0 × 1.0 = 8.0 V` (= 4.0 × 2.0 ตรวจได้) (4.0 V คือแรงดันตกภายใน 10.8 V คือใช้ 9 Ω แบบอนุกรม)', en: 'Parallel `3.0 × 6.0/9.0 = 2.0 Ω`; with r, 3.0 Ω: `I = 12/3.0 = 4.0 A`; terminal `12 − 4.0 × 1.0 = 8.0 V` (check: 4.0 × 2.0). (4.0 V is the internal drop; 10.8 V uses 9 Ω in series.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 12 - (12 / (1 + (3 * 6) / 9)) * 1, want: 8, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'ตัวต้านทาน 10 Ω อนุกรมกับกลุ่มขนานของ 20 Ω และ 30 Ω ต่อคร่อม 44 V กระแสผ่านตัว 20 Ω เท่าใด', en: 'A 10 Ω resistor in series with a parallel pair of 20 Ω and 30 Ω is connected across 44 V. What current flows through the 20 Ω?' },
      choices: ['2.0 A', '0.80 A', '1.2 A', '0.73 A', NONE],
      answer: 2,
      explain: { th: 'ขนาน `20 × 30/50 = 12 Ω` รวม `22 Ω`: `I = 44/22 = 2.0 A` แรงดันคร่อมกลุ่มขนาน `2.0 × 12 = 24 V` จึง `I₂₀ = 24/20 = 1.2 A` (0.80 A คือกระแสในตัว 30 Ω, 0.73 A คือ 44/60 คิดทุกตัวอนุกรม)', en: 'Parallel `20 × 30/50 = 12 Ω`; total `22 Ω`: `I = 44/22 = 2.0 A`. Voltage across the pair `2.0 × 12 = 24 V`, so `I₂₀ = 24/20 = 1.2 A`. (0.80 A is the 30 Ω current; 0.73 A is 44/60, all in series.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => ((44 / (10 + 12)) * 12) / 20, want: 1.2, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'แกลวานอมิเตอร์ 100 Ω เบนเต็มสเกลที่ 2.0 mA ต้องต่อตัวต้านทานอนุกรมเท่าใดจึงเป็นโวลต์มิเตอร์ 0–20 V', en: 'A 100 Ω galvanometer deflects full scale at 2.0 mA. What series resistor makes it a 0–20 V voltmeter?' },
      choices: ['9,900 Ω', '10,000 Ω', '0.010 Ω', '9,800 Ω', NONE],
      answer: 0,
      explain: { th: '`V = I_g(R_g + R_x)` → `R_x = 20/0.0020 − 100 = 10,000 − 100 = 9,900 Ω` (10,000 Ω คือลืมหักความต้านทานของมิเตอร์เอง)', en: '`V = I_g(R_g + R_x)` → `R_x = 20/0.0020 − 100 = 10,000 − 100 = 9,900 Ω`. (10,000 Ω forgets to subtract the meter’s own resistance.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 20 / 0.002 - 100, want: 9900, tol: 1e-6 },
    },
    {
      id: 'q8',
      q: { th: 'มิเตอร์ความต้านทาน 48 Ω ต่อชันต์ 2.0 Ω ขนานไว้ กระแสส่วนใดของกระแสทั้งหมดที่ไหลผ่านมิเตอร์', en: 'A 48 Ω meter is shunted by 2.0 Ω. What fraction of the total current passes through the meter?' },
      choices: ['1/24', '1/25', '24/25', '1/48', NONE],
      answer: 1,
      explain: { th: 'แบ่งกระแส: ส่วนที่ผ่านมิเตอร์ `= R_s/(R_s + R_g) = 2.0/50 = 1/25` (1/24 คือ 2/48 ใช้ตัวหารผิด 24/25 คือส่วนที่ผ่านชันต์)', en: 'Current divider: meter share `= R_s/(R_s + R_g) = 2.0/50 = 1/25`. (1/24 is 2/48, the wrong denominator; 24/25 is the shunt’s share.)' },
      lesson: 'tang/physics/circuits',
    },
    {
      id: 'q9',
      q: { th: 'สะพานวีตสโตนสมดุล: X อนุกรมกับ N = 8.0 Ω ในกิ่งหนึ่ง และ L = 9.0 Ω อนุกรมกับ M = 6.0 Ω ในอีกกิ่ง (X อยู่ฝั่งเดียวกับ L) X มีค่าเท่าใด', en: 'A Wheatstone bridge is balanced with X in series with N = 8.0 Ω in one branch and L = 9.0 Ω in series with M = 6.0 Ω in the other (X on the same side as L). What is X?' },
      choices: ['5.3 Ω', '12 Ω', '6.75 Ω', '4.0 Ω', NONE],
      answer: 1,
      explain: { th: 'สมดุล `X/N = L/M` → `X = 8.0 × 9.0/6.0 = 12 Ω` (5.3 Ω คือกลับเป็น M/L, 6.75 Ω คือ L·M/N จับคู่แขนผิด)', en: 'Balance `X/N = L/M` → `X = 8.0 × 9.0/6.0 = 12 Ω`. (5.3 Ω uses M/L; 6.75 Ω is L·M/N, the arms paired wrongly.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => (8 * 9) / 6, want: 12, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'หลอด 6 V, 3 W และหลอด 6 V, 6 W ต่ออนุกรมกันกับแหล่งจ่าย 12 V แรงดันคร่อมหลอด 3 W เท่าใด (ถือว่าความต้านทานหลอดคงที่)', en: 'A 6 V, 3 W bulb and a 6 V, 6 W bulb are wired in series to 12 V. What voltage does the 3 W bulb get? (Take the bulb resistances as constant.)' },
      choices: ['8.0 V', '4.0 V', '12 V', '6.0 V', NONE],
      answer: 0,
      explain: { th: '`R_{3 W} = 6²/3 = 12 Ω`, `R_{6 W} = 6²/6 = 6 Ω` อนุกรม 18 Ω: `I = 12/18 = 0.667 A` หลอด 3 W ได้ `0.667 × 12 = 8.0 V` เกินค่าระบุ อาจขาด (6.0 V คือคิดว่าแบ่งเท่ากัน)', en: '`R_{3 W} = 6²/3 = 12 Ω`, `R_{6 W} = 6²/6 = 6 Ω`; in series 18 Ω: `I = 12/18 = 0.667 A`. The 3 W bulb gets `0.667 × 12 = 8.0 V`, over its rating, so it may burn out. (6.0 V assumes an equal split.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => (12 / (12 + 6)) * 12, want: 8, tol: 1e-9 },
    },
    {
      id: 'q11',
      q: { th: 'ข้อใดถูกเกี่ยวกับมิเตอร์อุดมคติ', en: 'Which is true of ideal meters?' },
      choices: [
        { th: 'แอมมิเตอร์อุดมคติมีความต้านทานอนันต์', en: 'An ideal ammeter has infinite resistance.' },
        { th: 'โวลต์มิเตอร์อุดมคติมีความต้านทานศูนย์', en: 'An ideal voltmeter has zero resistance.' },
        { th: 'แอมมิเตอร์อุดมคติแทนด้วยลวดเปล่า และโวลต์มิเตอร์อุดมคติเอาออกจากวงจรได้โดยไม่เปลี่ยนอะไร', en: 'An ideal ammeter acts as a plain wire, and an ideal voltmeter can be removed without changing anything.' },
        { th: 'ทั้งสองแบบต้องต่ออนุกรม', en: 'Both must be connected in series.' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'แอมมิเตอร์อุดมคติ R = 0 ไม่มีแรงดันตก โวลต์มิเตอร์อุดมคติ R = ∞ ไม่ดึงกระแส', en: 'An ideal ammeter has R = 0 (no drop); an ideal voltmeter has R = ∞ (draws no current).' },
      lesson: 'tang/physics/circuits',
    },
    {
      id: 'q12',
      q: { th: 'ตัวต้านทาน 6 Ω สามตัว: สองตัวต่อขนานกัน แล้วต่ออนุกรมกับตัวที่สาม ความต้านทานรวมเท่าใด', en: 'Three 6 Ω resistors: two in parallel, that pair in series with the third. What is the equivalent resistance?' },
      choices: ['18 Ω', '2 Ω', '4 Ω', '9 Ω', NONE],
      answer: 3,
      explain: { th: 'คู่ขนาน `6/2 = 3 Ω` อนุกรมกับ 6 Ω ได้ `9 Ω` (18 คืออนุกรมทั้งหมด 2 คือขนานทั้งหมด 4 คือ (6 + 6) ∥ 6)', en: 'The parallel pair is `6/2 = 3 Ω`; plus 6 Ω in series gives `9 Ω`. (18 is all series; 2 is all parallel; 4 is (6 + 6) ∥ 6.)' },
      lesson: 'tang/physics/circuits',
      calc: { got: () => 6 / 2 + 6, want: 9 },
    },
    {
      id: 'q13',
      q: {
        th: 'กระแส 6.0 A เข้าที่จุด A แล้วแยกเป็นสองกิ่งไปรวมกันที่จุด B กิ่งซ้าย: A → 4.0 Ω → จุด P → 8.0 Ω → B กิ่งขวา: A → 2.0 Ω → จุด Q → 6.0 Ω → B ความต่างศักย์ระหว่าง P กับ Q เป็นเท่าใด และจุดใดมีศักย์สูงกว่า',
        en: 'A 6.0 A current enters at point A and splits into two branches that rejoin at B. Left branch: A → 4.0 Ω → point P → 8.0 Ω → B. Right branch: A → 2.0 Ω → point Q → 6.0 Ω → B. What is the potential difference between P and Q, and which is higher?',
      },
      choices: [
        { th: '2.4 V โดย P สูงกว่า', en: '2.4 V, P higher' },
        { th: 'ศักย์เท่ากัน', en: 'They are at the same potential' },
        { th: '16.8 V โดย Q สูงกว่า', en: '16.8 V, Q higher' },
        { th: '2.4 V โดย Q สูงกว่า', en: '2.4 V, Q higher' },
        NONE,
      ],
      answer: 3,
      explain: {
        th: 'กิ่งซ้ายรวม 12 Ω กิ่งขวารวม 8.0 Ω แบ่งกระแส: `I_{ซ้าย} = 6.0 × 8.0/20 = 2.4 A`, `I_{ขวา} = 6.0 × 12/20 = 3.6 A` ศักย์ตกจาก A ถึง P `= 2.4 × 4.0 = 9.6 V` และจาก A ถึง Q `= 3.6 × 2.0 = 7.2 V` ตกน้อยกว่า Q จึงสูงกว่า P อยู่ `9.6 − 7.2 = 2.4 V` (16.8 V คือเอาศักย์ตกสองค่ามาบวกกัน)',
        en: 'Left branch 12 Ω, right branch 8.0 Ω. Current divider: `I_left = 6.0 × 8.0/20 = 2.4 A`, `I_right = 6.0 × 12/20 = 3.6 A`. Drop from A to P `= 2.4 × 4.0 = 9.6 V`; from A to Q `= 3.6 × 2.0 = 7.2 V`. Q has dropped less, so it is higher than P by `9.6 − 7.2 = 2.4 V`. (16.8 V adds the two drops.)',
      },
      lesson: 'tang/physics/circuits',
      calc: { got: () => ((6 * 8) / 20) * 4 - ((6 * 12) / 20) * 2, want: 2.4, tol: 1e-9 },
    },
    {
      id: 'q14',
      q: {
        th: 'สะพานวีตสโตนแบบลวดเลื่อน: X อนุกรมกับ N = 12 Ω ในกิ่งหนึ่ง อีกกิ่งเป็นลวดสม่ำเสมอ AB ยาว 100 cm แกลวานอมิเตอร์ต่อจากจุดระหว่าง X กับ N ไปยังหัวเลื่อน D โดย X ต่อกับปลาย A สะพานสมดุลเมื่อ AD = 30 cm X มีค่าเท่าใด',
        en: 'Slide-wire bridge: X in series with N = 12 Ω forms one branch; the other is a uniform wire AB, 100 cm long. The galvanometer joins the X–N junction to the slider D, and X is connected to end A. The bridge balances at AD = 30 cm. What is X?',
      },
      choices: ['5.1 Ω', '28 Ω', '3.6 Ω', '8.4 Ω', NONE],
      answer: 0,
      explain: {
        th: 'ลวดสม่ำเสมอ R แปรตามความยาว สมดุล: `X/N = AD/DB = 30/70` → `X = 12 × 30/70 = 5.1 Ω` (28 Ω คือกลับอัตราส่วน 3.6 Ω คือ 12 × 0.30 ซึ่งใช้ AD/AB แทน AD/DB)',
        en: 'A uniform wire’s R is proportional to length. Balance: `X/N = AD/DB = 30/70`, so `X = 12 × 30/70 = 5.1 Ω`. (28 Ω flips the ratio; 3.6 Ω is 12 × 0.30, using AD/AB instead of AD/DB.)',
      },
      lesson: 'tang/physics/circuits',
      calc: { got: () => (12 * 30) / 70, want: 5.1, tol: 0.05 },
    },
  ],
};

// ─── Ch. 29 · Kirchhoff's laws ───────────────────────────────────────────────

const kirchhoff: Lesson = {
  id: 'kirchhoff',
  title: { th: 'กฎของเคอร์ชอฟฟ์', en: "Kirchhoff's laws" },
  summary: {
    th: 'กฎจุดต่อ (กระแสเข้า = กระแสออก) กฎวง (ผลรวมการเปลี่ยนศักย์รอบวง = 0) กติกาเครื่องหมาย การตั้งสมการที่เป็นอิสระต่อกัน และการแก้วงจรหลายวงที่ลดรูปด้วยอนุกรม/ขนานไม่ได้ รวมถึงแบตเตอรี่ที่ถูกชาร์จ สวิตช์ และตัวเก็บประจุในวงจร',
    en: 'The node rule (current in = current out), the loop rule (potential changes around a loop sum to zero), sign rules, choosing independent equations, and solving multi-loop circuits that series/parallel cannot reduce, including batteries being charged, switches and capacitors.',
  },
  minutes: 30,
  group: PHY.electricity,
  ref: SCHAUM(29),
  covers: ['S29:kirchhoff-s-node-rule', 'S29:kirchhoff-s-loop-rule', 'S29:set-of-equations-obtained'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: "Kirchhoff's node (junction) rule", th: 'กฎจุดต่อของเคอร์ชอฟฟ์', note: { th: 'มาจากการอนุรักษ์ประจุ', en: 'from conservation of charge' } },
        { en: "Kirchhoff's loop (circuit) rule", th: 'กฎวงของเคอร์ชอฟฟ์', note: { th: 'มาจากการอนุรักษ์พลังงาน', en: 'from conservation of energy' } },
        { en: 'Node / junction', th: 'จุดต่อ (จุดที่สายตั้งแต่ 3 เส้นมาบรรจบ)' },
        { en: 'Loop', th: 'วงปิด' },
        { en: 'Branch', th: 'กิ่ง (เส้นทางระหว่างสอง node ที่มีกระแสเดียว)' },
        { en: 'Potential rise / drop', th: 'ศักย์เพิ่ม / ศักย์ลด' },
        { en: 'Independent equations', th: 'สมการที่เป็นอิสระต่อกัน' },
        { en: 'Simultaneous equations', th: 'ระบบสมการ (แก้พร้อมกัน)' },
      ],
    },
    {
      kind: 'text',
      body: {
        th: 'บางวงจรลดรูปด้วยอนุกรมและขนานไม่ได้ เช่น วงจรที่มีแบตเตอรี่อยู่หลายกิ่ง เพราะไม่มีตัวต้านทานคู่ไหนที่อนุกรมหรือขนานกันล้วน ๆ วงจรแบบนี้ต้องใช้ **กฎสองข้อของเคอร์ชอฟฟ์** ซึ่งที่จริงคือกฎอนุรักษ์ประจุและกฎอนุรักษ์พลังงานในรูปของวงจร',
        en: "Some circuits cannot be reduced with series and parallel rules, e.g. circuits with batteries in several branches, where no pair of resistors is purely in series or in parallel. These need **Kirchhoff's two rules**, which are really conservation of charge and conservation of energy written for circuits.",
      },
    },

    { kind: 'heading', text: { th: "1. กฎจุดต่อของเคอร์ชอฟฟ์ (Kirchhoff's node rule)", en: "1. Kirchhoff's node rule" } },
    {
      kind: 'text',
      body: {
        th: 'ที่ **จุดต่อ (node)** ใด ๆ (จุดที่สายนำกระแสตั้งแต่ 3 เส้นมาบรรจบ) **ผลรวมกระแสที่ไหลเข้า = ผลรวมกระแสที่ไหลออก**\n\nเหตุผล: ประจุไม่ถูกสร้างหรือทำลาย และไม่สะสมที่จุดต่อ ประจุที่ไหลเข้าต่อวินาทีจึงต้องไหลออกเท่ากัน เหมือนน้ำที่ทางแยกท่อ\n\nถ้าวาดกระแสทุกเส้นให้ชี้ **เข้า** จุดต่อ จะเขียนได้ว่า `I₁ + I₂ + I₃ = 0` แปลว่าอย่างน้อยหนึ่งตัวต้องติดลบ (ซึ่งจริง ๆ ไหลออก)\n\nวงจรที่มี n จุดต่อ ใช้สมการจุดต่อได้ **n − 1** สมการที่เป็นอิสระ (สมการของจุดสุดท้ายซ้ำกับที่เหลือ)',
        en: 'At any **node** (a junction where three or more current-carrying wires meet), **the sum of the currents flowing in equals the sum flowing out**.\n\nWhy: charge is neither created nor destroyed and does not pile up at a junction, so whatever flows in each second must flow out, like water at a pipe junction.\n\nIf you draw every current pointing **into** the node, you can write `I₁ + I₂ + I₃ = 0`, which means at least one of them comes out negative (it really flows out).\n\nA circuit with n nodes gives **n − 1** independent node equations (the last node’s equation repeats the others).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎจุดต่อ', en: 'Node rule' },
      expr: 'Σ I_in = Σ I_out      (all drawn inward: ΣI = 0)',
      vars: [{ sym: 'I', meaning: { th: 'กระแสในแต่ละกิ่งที่มาบรรจบที่จุดต่อ (A)', en: 'current in each branch meeting at the node (A)' } }],
    },

    { kind: 'heading', text: { th: "2. กฎวงของเคอร์ชอฟฟ์ (Kirchhoff's loop rule)", en: "2. Kirchhoff's loop rule" } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อเดินไล่ไปรอบ **วงปิด** ใด ๆ ในวงจรจนกลับมาจุดเดิม **ผลรวมเชิงพีชคณิตของการเปลี่ยนแปลงศักย์ = 0** ศักย์เพิ่มคิดเป็นบวก ศักย์ลดคิดเป็นลบ\n\nเหตุผล: ศักย์ที่จุดหนึ่งมีค่าเดียว เหมือนเดินขึ้นลงเขาแล้วกลับมาจุดเริ่ม ความสูงที่ขึ้นรวมเท่ากับที่ลงรวม (ประจุที่วนครบรอบไม่ได้หรือเสียพลังงานสุทธิ)\n\nกติกาเครื่องหมาย (เหมือนบทที่ 26):\n\n- ผ่านตัวต้านทาน **ตามทิศกระแส**: `−IR` (กระแสไหลจากศักย์สูงไปต่ำผ่านตัวต้านทานเสมอ)\n- ผ่านตัวต้านทาน **สวนทิศกระแส**: `+IR`\n- ผ่าน emf จาก **ขั้วลบไปขั้วบวก**: `+ℰ`\n- ผ่าน emf จาก **ขั้วบวกไปขั้วลบ**: `−ℰ`\n\nขั้วบวกของ emf บริสุทธิ์เป็นขั้วศักย์สูงเสมอ **ไม่ว่ากระแสจะไหลผ่านแบตเตอรี่ทิศใด** ความต้านทานภายในของแบตเตอรี่ ให้วาดเป็นตัวต้านทานแยกอนุกรมกับ emf แล้วใช้กติกาตัวต้านทาน',
        en: 'Walk around any **closed loop** of a circuit back to where you started: **the algebraic sum of the potential changes is zero**, with rises positive and drops negative.\n\nWhy: the potential at a point has a single value. Like walking over hills back to your start, the total climbed equals the total descended. (A charge going once round gains or loses no net energy.)\n\nSign rules (as in chapter 26):\n\n- through a resistor **with** the current: `−IR` (current always runs from high to low potential through a resistor);\n- through a resistor **against** the current: `+IR`;\n- through an emf from **− to +**: `+ℰ`;\n- through an emf from **+ to −**: `−ℰ`.\n\nThe positive terminal of a pure emf is always the high-potential terminal, **whichever way the current flows through it**. Draw a battery’s internal resistance as a separate resistor in series with its emf and use the resistor rule.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎวงและกติกาเครื่องหมาย', en: 'Loop rule and sign rules' },
      expr: 'Σ ΔV = 0 around any closed loop\nR with I: −IR   against I: +IR   ℰ (− → +): +ℰ   ℰ (+ → −): −ℰ',
      vars: [{ sym: 'ΔV', meaning: { th: 'การเปลี่ยนศักย์แต่ละช่วงเมื่อเดินรอบวง (V)', en: 'each potential change met going round the loop (V)' } }],
    },
    {
      kind: 'figure',
      id: 'pel-kirchhoff',
      params: { E1: 12, E2: 6, R1: 2, R2: 2, R3: 4 },
      caption: {
        th: 'ค่าเริ่มต้นคือตัวอย่างข้อ 2 ลูกศรแต่ละกิ่งแสดงทิศกระแสจริง ดูว่ากระแสในกิ่งแบตเตอรี่ 6 V ไหลเข้าขั้วบวก (ถูกชาร์จ) ลองเพิ่ม ℰ₂: ที่ ℰ₂ = 8 V กระแสกิ่งนั้นเป็นศูนย์พอดี และถ้ามากกว่า 8 V กระแสจะกลับทิศ (แบตเตอรี่ก้อนนี้เริ่มจ่ายกระแส) ตัวเลขด้านขวายืนยันว่ากระแสที่จุดต่อรวมกันได้ศูนย์และศักย์รอบแต่ละวงรวมกันได้ศูนย์',
        en: 'It starts at example 2. Each arrow shows the real current direction. Notice the 6 V battery’s branch carries current into its + terminal (it is being charged). Raise ℰ₂: at ℰ₂ = 8 V that branch current is exactly zero, and above 8 V it reverses (this battery starts delivering). The readout confirms the node currents and each loop’s potential changes sum to zero.',
      },
    },

    { kind: 'heading', text: { th: '3. ชุดสมการที่ได้ (Set of equations obtained)', en: '3. The set of equations obtained' } },
    {
      kind: 'text',
      body: {
        th: 'สมการวงจะ **เป็นอิสระต่อกัน** ก็ต่อเมื่อ **สมการวงใหม่แต่ละสมการมีการเปลี่ยนแปลงศักย์อย่างน้อยหนึ่งช่วงที่ยังไม่อยู่ในสมการก่อน ๆ** ถ้าเขียนวงที่เป็นการรวมของวงที่เขียนไปแล้ว (เช่น วงนอกสุดในวงจรสองช่อง) จะได้สมการซ้ำซ้อน ไม่ช่วยอะไร\n\nต้องมีสมการเท่ากับจำนวนกระแสที่ไม่ทราบค่า: ใช้สมการจุดต่อ (n − 1) สมการ แล้วเติมด้วยสมการวงจนครบ วงจรสองช่องแบบพื้นฐาน (3 กิ่ง 2 จุดต่อ) จึงใช้ 1 สมการจุดต่อ + 2 สมการวง\n\n**ขั้นตอนแก้โจทย์:**\n\n- ตั้งชื่อและ **เดาทิศ** กระแสในทุกกิ่ง (เดาผิดไม่เป็นไร คำตอบจะออกมาติดลบ ซึ่งแปลว่ากระแสไหลทางตรงข้าม)\n- เขียนสมการจุดต่อ\n- เขียนสมการวงตามกติกาเครื่องหมาย (ทิศกระแสในสมการต้องตรงกับที่เดาไว้)\n- แก้ระบบสมการ **โดยเก็บเครื่องหมายลบไว้ตลอด** ห้ามเปลี่ยนกระแสที่ติดลบเป็นบวกระหว่างทาง\n\n**กรณีพิเศษที่ช่วยให้ง่าย:**\n\n- **สวิตช์เปิด** หรือ **กิ่งที่มีตัวเก็บประจุ (สภาวะคงตัว)**: กระแสกิ่งนั้นเป็นศูนย์ทันที เหลือตัวแปรน้อยลง ตัวต้านทานในกิ่งนั้นไม่มีแรงดันตก หาแรงดันคร่อมตัวเก็บประจุด้วยกฎวงแล้วใช้ Q = CV\n- **โวลต์มิเตอร์อุดมคติ** เอาออกได้ อ่านค่าโดยไล่ศักย์ระหว่างสองจุด ("การเปลี่ยนศักย์จาก b ไป e" หมายถึง `V_e − V_b` ถ้าได้ค่าลบ แปลว่า e มีศักย์ต่ำกว่า b)\n- กิ่งที่เหมือนกันทุกประการ (สมมาตร) มีกระแสเท่ากัน\n- ถ้าแก้หา emf ที่ไม่ทราบค่าแล้วได้ค่าลบ แปลว่าขั้วแบตเตอรี่จริงกลับด้านกับที่วาด\n- แบตเตอรี่ที่กระแสไหลเข้าขั้วบวก คือแบตเตอรี่ที่ **กำลังถูกชาร์จ**',
        en: 'Loop equations are **independent** provided **each new loop equation contains at least one potential change not already in an earlier one**. A loop that just combines loops already written (such as the outer loop of a two-window circuit) gives a redundant equation that adds nothing.\n\nYou need as many equations as unknown currents: take the (n − 1) node equations, then add loop equations until you have enough. The basic two-window circuit (3 branches, 2 nodes) therefore uses 1 node equation + 2 loop equations.\n\n**Method:**\n\n- Label the current in every branch and **guess its direction** (a wrong guess is fine: the answer comes out negative, meaning it flows the other way).\n- Write the node equation(s).\n- Write the loop equations with the sign rules (consistent with your guessed directions).\n- Solve the simultaneous equations, **carrying the minus signs throughout**; never flip a negative current to positive halfway.\n\n**Special cases that make life easier:**\n\n- An **open switch** or a **capacitor branch (steady state)**: that branch current is zero at once, leaving fewer unknowns; a resistor in that branch has no drop. Find the capacitor’s voltage with a loop, then Q = CV.\n- An **ideal voltmeter** can be removed; read it by walking the potential between its two points. ("The potential change from b to e" means `V_e − V_b`; a negative value means e is lower than b.)\n- Identical (symmetric) branches carry equal currents.\n- If an unknown emf comes out negative, the battery’s real polarity is opposite to the one drawn.\n- A battery with current flowing into its + terminal is **being charged**.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: { th: 'ที่จุดต่อหนึ่ง กระแส 5.0 A และ 3.0 A ไหลเข้า กระแส 2.0 A และ I ไหลออก I มีค่าเท่าใด', en: 'At a node, currents of 5.0 A and 3.0 A flow in, while 2.0 A and I flow out. What is I?' },
      choices: ['6.0 A', '4.0 A', '0 A', '10 A', NONE],
      answer: 0,
      steps: [
        { th: 'กระแสเข้า = กระแสออก: `5.0 + 3.0 = 2.0 + I`', en: 'In = out: `5.0 + 3.0 = 2.0 + I`.' },
        { th: '`I = 6.0 A` ตอบ A (10 A คือบวกทุกตัวโดยไม่แยกเข้า/ออก)', en: '`I = 6.0 A`. Answer A. (10 A adds everything without separating in and out.)' },
      ],
      calc: { got: () => 5 + 3 - 2, want: 6 },
    },
    {
      kind: 'example',
      q: {
        th: 'วงจรสองช่อง: กิ่งซ้ายมีแบตเตอรี่ ℰ₁ = 12 V อนุกรมกับ R₁ = 2.0 Ω กิ่งกลางมี R₃ = 4.0 Ω กิ่งขวามีแบตเตอรี่ ℰ₂ = 6.0 V อนุกรมกับ R₂ = 2.0 Ω แบตเตอรี่ทั้งสองหันขั้วบวกขึ้นไปทางจุดต่อด้านบน (ไม่คิดความต้านทานภายใน) กระแสผ่าน R₃ เท่าใด',
        en: 'Two-window circuit: the left branch has ℰ₁ = 12 V in series with R₁ = 2.0 Ω, the middle branch has R₃ = 4.0 Ω, and the right branch has ℰ₂ = 6.0 V in series with R₂ = 2.0 Ω. Both batteries have their + terminals toward the top node (no internal resistance). What current flows through R₃?',
      },
      choices: ['2.4 A', '1.8 A', '4.5 A', '0.60 A', NONE],
      answer: 1,
      steps: [
        { th: 'เดาทิศ: I₁ ขึ้นในกิ่งซ้าย I₂ ขึ้นในกิ่งขวา I₃ ลงในกิ่งกลาง จุดต่อด้านบน: `I₁ + I₂ = I₃`', en: 'Guess: I₁ up the left branch, I₂ up the right branch, I₃ down the middle. Top node: `I₁ + I₂ = I₃`.' },
        { th: 'วงซ้าย (ขึ้นผ่าน ℰ₁ แล้วลงผ่าน R₃): `+12 − 2.0I₁ − 4.0I₃ = 0` → `I₁ = 6.0 − 2.0I₃`', en: 'Left loop (up through ℰ₁, down through R₃): `+12 − 2.0I₁ − 4.0I₃ = 0`, so `I₁ = 6.0 − 2.0I₃`.' },
        { th: 'วงขวา: `+6.0 − 2.0I₂ − 4.0I₃ = 0` → `I₂ = 3.0 − 2.0I₃`', en: 'Right loop: `+6.0 − 2.0I₂ − 4.0I₃ = 0`, so `I₂ = 3.0 − 2.0I₃`.' },
        { th: 'แทนในสมการจุดต่อ: `9.0 − 4.0I₃ = I₃` → `I₃ = 1.8 A` ตอบ B แล้ว `I₁ = 2.4 A` และ `I₂ = −0.60 A`', en: 'Into the node equation: `9.0 − 4.0I₃ = I₃`, so `I₃ = 1.8 A`. Answer B. Then `I₁ = 2.4 A` and `I₂ = −0.60 A`.' },
        { th: '4.5 A คือคิดว่าแบตเตอรี่สองก้อนรวมกันเป็น 18 V ผ่าน 4.0 Ω ซึ่งผิด เพราะทั้งสองไม่ได้อนุกรมกัน', en: '4.5 A treats the batteries as 18 V together across 4.0 Ω, which is wrong: they are not in series.' },
      ],
      calc: { got: () => (12 / 2 + 6 / 2) / (1 / 2 + 1 / 2 + 1 / 4) / 4, want: 1.8, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: { th: 'จากตัวอย่างที่แล้ว ได้ I₂ = −0.60 A ข้อใดอธิบายถูก', en: 'In the previous example, I₂ = −0.60 A. Which explanation is right?' },
      choices: [
        { th: 'คำนวณผิด กระแสติดลบไม่ได้', en: 'A mistake: a current cannot be negative.' },
        { th: 'แบตเตอรี่ 6.0 V จ่ายกระแส 0.60 A ขึ้นไปยังจุดต่อด้านบน', en: 'The 6.0 V battery pushes 0.60 A up to the top node.' },
        { th: 'กระแส 0.60 A ไหลลงผ่านกิ่งขวา เข้าขั้วบวกของแบตเตอรี่ 6.0 V แบตเตอรี่นี้จึงกำลังถูกชาร์จ', en: '0.60 A flows down the right branch into the + terminal of the 6.0 V battery, so that battery is being charged.' },
        { th: 'ต้องเปลี่ยนขั้วแบตเตอรี่ 6.0 V ในรูปแล้วแก้ใหม่ จึงจะได้คำตอบที่ถูก', en: 'The 6.0 V battery must be redrawn reversed and the problem solved again.' },
        NONE,
      ],
      answer: 2,
      steps: [
        { th: 'เครื่องหมายลบแปลว่ากระแสจริงไหล **ตรงข้าม** กับที่เดาไว้ (เดาไว้ว่าขึ้น จริงคือลง) ขนาด 0.60 A ถูกต้องแล้ว ไม่ต้องแก้ใหม่', en: 'The minus sign means the real current flows **opposite** to the guess (guessed up, really down). The size 0.60 A is correct; no need to redo anything.' },
        { th: 'กระแสไหลลงผ่านกิ่งขวาเข้าขั้วบวกของแบตเตอรี่ 6.0 V: แบตเตอรี่ 12 V กำลังชาร์จแบตเตอรี่ 6.0 V ตอบ C ตรวจ: ศักย์จุดบนเทียบจุดล่าง `= 4.0 × 1.8 = 7.2 V` สูงกว่า 6.0 V จึงดันกระแสเข้าแบตเตอรี่ 6.0 V จริง', en: 'Current flows down the right branch into the 6.0 V battery’s + terminal: the 12 V battery is charging it. Answer C. Check: the top node is `4.0 × 1.8 = 7.2 V` above the bottom, more than 6.0 V, so it does push current into the 6.0 V battery.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'generator 28.0 V (ความต้านทานภายใน 0.10 Ω) ชาร์จแบตเตอรี่ 24.0 V (ความต้านทานภายใน 0.30 Ω) ผ่านสายไฟ 0.40 Ω ในวงเดียว (ขั้วบวกต่อขั้วบวก) กระแสชาร์จเท่าใด',
        en: 'A 28.0 V generator (internal resistance 0.10 Ω) charges a 24.0 V battery (internal resistance 0.30 Ω) through 0.40 Ω of cable in a single loop (+ to +). What is the charging current?',
      },
      choices: ['65 A', '35 A', '10 A', '5.0 A', NONE],
      answer: 3,
      steps: [
        { th: 'เดินรอบวงตามทิศกระแส (ออกจากขั้วบวกของ generator): `+28.0 − 0.10I − 0.40I − 24.0 − 0.30I = 0` (ผ่านแบตเตอรี่จาก + ไป − จึงเป็น −24.0)', en: 'Walk round with the current (out of the generator’s + terminal): `+28.0 − 0.10I − 0.40I − 24.0 − 0.30I = 0` (through the battery from + to −, so −24.0).' },
        { th: '`4.0 = 0.80I` → `I = 5.0 A` ตอบ D แรงดันที่ขั้วแบตเตอรี่ `24.0 + 5.0 × 0.30 = 25.5 V` (ถูกชาร์จ จึง ℰ + Ir)', en: '`4.0 = 0.80I`, so `I = 5.0 A`. Answer D. Battery terminal voltage `24.0 + 5.0 × 0.30 = 25.5 V` (being charged, so ℰ + Ir).' },
        { th: '65 A คือบวก emf ทั้งสองแทนที่จะหักลบ 10 A คือลืมความต้านทานของสาย', en: '65 A adds the emfs instead of subtracting; 10 A forgets the cable resistance.' },
      ],
      calc: { got: () => (28 - 24) / (0.1 + 0.4 + 0.3), want: 5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'แบตเตอรี่ 18 V (ไม่มีความต้านทานภายใน) ต่ออนุกรมกับตัวต้านทาน 4.0 Ω และ 2.0 Ω มีกิ่งหนึ่งที่เป็นตัวเก็บประจุ 5.0 μF อนุกรมกับตัวต้านทาน 10 Ω ต่อคร่อมตัวต้านทาน 2.0 Ω เมื่อวงจรเข้าสู่สภาวะคงตัว ตัวเก็บประจุมีประจุเท่าใด',
        en: 'An 18 V battery (no internal resistance) drives 4.0 Ω and 2.0 Ω resistors in series. A branch made of a 5.0 μF capacitor in series with a 10 Ω resistor is connected across the 2.0 Ω resistor. At steady state, what is the charge on the capacitor?',
      },
      choices: ['90 μC', '30 μC', '15 μC', '0 μC', NONE],
      answer: 1,
      steps: [
        { th: 'สภาวะคงตัว: กิ่งตัวเก็บประจุไม่มีกระแส ตัด 10 Ω กับ C ออก เหลือ 4.0 + 2.0 = 6.0 Ω: `I = 18/6.0 = 3.0 A`', en: 'Steady state: no current in the capacitor branch. Remove it: 4.0 + 2.0 = 6.0 Ω, `I = 18/6.0 = 3.0 A`.' },
        { th: 'แรงดันคร่อม 2.0 Ω: `3.0 × 2.0 = 6.0 V` ตัว 10 Ω ไม่มีกระแสจึงไม่มีแรงดันตก ตัวเก็บประจุได้ 6.0 V เต็ม', en: 'Voltage across 2.0 Ω: `3.0 × 2.0 = 6.0 V`. The 10 Ω carries no current, so it drops nothing; the capacitor gets the full 6.0 V.' },
        { th: '`Q = CV = 5.0 × 6.0 = 30 μC` ตอบ B (90 μC คือใช้แรงดันเต็ม 18 V, 0 คือเข้าใจผิดว่าไม่มีกระแสแล้วไม่มีประจุ)', en: '`Q = CV = 5.0 × 6.0 = 30 μC`. Answer B. (90 μC uses the full 18 V; 0 confuses "no current" with "no charge".)' },
      ],
      calc: { got: () => 5 * ((18 / 6) * 2), want: 30, tol: 1e-9 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ขณะเดินรอบวงแล้วผ่านตัวต้านทาน R **สวนทิศ** กระแส I การเปลี่ยนแปลงศักย์ที่ต้องเขียนในสมการวงคือข้อใด', en: 'Going round a loop, you cross a resistor R **against** the current I. What potential change goes into the loop equation?' },
      choices: ['−IR', '+IR', '0', '+ℰ'],
      answer: 1,
      why: { th: 'กระแสไหลจากศักย์สูงไปต่ำผ่านตัวต้านทาน เดินสวนกระแสจึงขึ้นจากปลายต่ำไปปลายสูง ศักย์เพิ่ม `+IR`', en: 'Current runs from high to low potential through a resistor, so walking against it climbs from the low end to the high end: a rise, `+IR`.' },
    },
    {
      kind: 'check',
      q: { th: 'แก้สมการเคอร์ชอฟฟ์แล้วได้กระแสในกิ่งหนึ่งเป็น −2.5 A หมายความว่าอย่างไร', en: 'Solving Kirchhoff’s equations gives one branch current as −2.5 A. What does it mean?' },
      choices: [
        { th: 'ตั้งสมการผิด ต้องเริ่มใหม่', en: 'The equations are wrong; start again.' },
        { th: 'กระแส 2.5 A ไหลในทิศตรงข้ามกับที่เดาไว้', en: '2.5 A flows opposite to the direction guessed.' },
        { th: 'กิ่งนั้นไม่มีกระแส', en: 'That branch carries no current.' },
        { th: 'ต้องเปลี่ยนเป็น +2.5 A แล้วแทนในสมการอื่นต่อ', en: 'Change it to +2.5 A and substitute it into the other equations.' },
      ],
      answer: 1,
      why: { th: 'เครื่องหมายลบบอกทิศ ขนาดถูกต้อง และต้องแทนค่า −2.5 A (พร้อมเครื่องหมาย) ในสมการอื่นต่อ', en: 'The minus sign gives the direction; the size is right, and −2.5 A (with its sign) must be used in the other equations.' },
    },
    {
      kind: 'check',
      q: { th: 'วงจรมี 3 กิ่ง (กระแสไม่ทราบค่า 3 ตัว) และ 2 จุดต่อ ต้องใช้สมการจุดต่อและสมการวงอย่างละกี่สมการ', en: 'A circuit has 3 branches (3 unknown currents) and 2 nodes. How many node and loop equations are needed?' },
      choices: [
        { th: 'จุดต่อ 2 + วง 1', en: '2 node + 1 loop' },
        { th: 'จุดต่อ 1 + วง 3', en: '1 node + 3 loop' },
        { th: 'จุดต่อ 1 + วง 2', en: '1 node + 2 loop' },
        { th: 'จุดต่อ 0 + วง 3', en: '0 node + 3 loop' },
      ],
      answer: 2,
      why: { th: 'n = 2 จุดต่อให้สมการอิสระ n − 1 = 1 สมการ อีก 2 สมการมาจากวงที่ไม่ซ้ำกัน (วงที่สามคือวงรอบนอก ซ้ำซ้อน)', en: 'Two nodes give n − 1 = 1 independent node equation; the other 2 come from distinct loops (a third, the outer loop, would be redundant).' },
    },
    {
      kind: 'check',
      q: { th: 'สามกิ่งมาบรรจบที่จุดต่อหนึ่ง วาดกระแสทุกเส้นชี้เข้า ได้ I₁ = 2.0 A และ I₂ = −3.0 A แล้ว I₃ เท่าใด', en: 'Three branches meet at a node, all currents drawn pointing in. I₁ = 2.0 A and I₂ = −3.0 A. What is I₃?' },
      choices: ['1.0 A', '−5.0 A', '5.0 A', '−1.0 A'],
      answer: 0,
      why: { th: 'วาดชี้เข้าทุกเส้น: `I₁ + I₂ + I₃ = 0` → `I₃ = −2.0 + 3.0 = 1.0 A` (ไหลเข้าจริง) ตรวจ: เข้า 2.0 + 1.0 = ออก 3.0', en: 'All drawn inward: `I₁ + I₂ + I₃ = 0`, so `I₃ = −2.0 + 3.0 = 1.0 A` (really inward). Check: in 2.0 + 1.0 = out 3.0.' },
      calc: { got: () => -(2 + -3), want: 1 },
    },
    {
      kind: 'check',
      q: { th: 'กฎจุดต่อและกฎวงของเคอร์ชอฟฟ์มาจากกฎอนุรักษ์ใดตามลำดับ', en: 'Kirchhoff’s node rule and loop rule come from which conservation laws, respectively?' },
      choices: [
        { th: 'อนุรักษ์พลังงาน และอนุรักษ์ประจุ', en: 'Energy, then charge' },
        { th: 'อนุรักษ์โมเมนตัม และอนุรักษ์พลังงาน', en: 'Momentum, then energy' },
        { th: 'อนุรักษ์มวล และอนุรักษ์โมเมนตัม', en: 'Mass, then momentum' },
        { th: 'อนุรักษ์ประจุ และอนุรักษ์พลังงาน', en: 'Charge, then energy' },
      ],
      answer: 3,
      why: { th: 'จุดต่อ: ประจุไม่สะสมหรือหายไป (ประจุ) วง: ประจุที่วนครบรอบไม่ได้หรือเสียพลังงานสุทธิ ศักย์มีค่าเดียว (พลังงาน)', en: 'Node: charge does not pile up or vanish (charge). Loop: a charge going once round gains no net energy; potential is single-valued (energy).' },
    },
    {
      kind: 'tip',
      body: {
        th: 'ทางลัดและจุดพลาดบ่อย:\n\n- เดาทิศกระแสได้เลย ถ้าผิดคำตอบจะติดลบ อย่าเสียเวลาเดาให้ถูก แต่ต้องใช้ทิศเดิมตลอดทุกสมการ\n- เขียนเครื่องหมายทีละช่วงตอนเดินรอบวง: ตัวต้านทานตามกระแส `−IR` สวน `+IR` แบตเตอรี่ − ไป + `+ℰ`\n- เก็บเครื่องหมายลบของกระแสไว้ตลอดการแก้สมการ\n- อย่าเขียนวงที่ซ้ำซ้อน (วงรอบนอกของวงจรสองช่อง)\n- กิ่งที่มีสวิตช์เปิดหรือตัวเก็บประจุ (สภาวะคงตัว) กระแสเป็นศูนย์ ลดตัวแปรได้ทันที\n- วงจรสามกิ่งที่มีสองจุดต่อ: วิธีเร็วคือหาศักย์ V ของจุดบนเทียบจุดล่าง: ผลรวม `(ℰᵢ − V)/Rᵢ` ของทุกกิ่ง = 0 แล้วหากระแสแต่ละกิ่ง (นี่คือกฎจุดต่อเขียนในรูปศักย์)',
        en: 'Shortcuts and common slips:\n\n- Guess the current directions straight away; a wrong guess just comes out negative. But keep the same directions in every equation.\n- Write each sign as you walk the loop: resistor with current `−IR`, against `+IR`, battery − to + `+ℰ`.\n- Carry negative currents’ signs all the way through the algebra.\n- Don’t write a redundant loop (the outer loop of a two-window circuit).\n- A branch with an open switch or a capacitor (steady state) has zero current: one fewer unknown at once.\n- Three branches between two nodes: the fast way is to find the top node’s potential V relative to the bottom: the sum of `(ℰᵢ − V)/Rᵢ` over all branches = 0, then each branch current. (That is the node rule written with potentials.)',
      },
    },
    { kind: 'see', to: 'tang/physics/ohms-law', label: { th: 'ทบทวน: การไล่ศักย์ในวงจรและความต้านทานภายใน', en: 'Review: potential walks and internal resistance' } },
    { kind: 'see', to: 'tang/physics/circuits', label: { th: 'ทบทวน: อนุกรมและขนาน', en: 'Review: series and parallel' } },
    { kind: 'see', to: 'tang/physics/magnetic-force', label: { th: 'ต่อด้วย: แรงแม่เหล็ก', en: 'Next up: magnetic forces' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'กฎจุดต่อของเคอร์ชอฟฟ์เป็นผลมาจากกฎข้อใด', en: "Kirchhoff's node rule is a consequence of:" },
      choices: [
        { th: 'กฎอนุรักษ์พลังงาน', en: 'conservation of energy' },
        { th: 'กฎอนุรักษ์ประจุ', en: 'conservation of charge' },
        { th: 'กฎของโอห์ม', en: "Ohm's law" },
        { th: 'กฎของคูลอมบ์', en: "Coulomb's law" },
        NONE,
      ],
      answer: 1,
      explain: { th: 'ประจุไม่สะสมที่จุดต่อ ประจุที่ไหลเข้าต่อวินาทีต้องไหลออกเท่ากัน', en: 'Charge does not pile up at a node: what flows in each second must flow out.' },
      lesson: 'tang/physics/kirchhoff',
    },
    {
      id: 'q2',
      q: { th: 'ผลรวมเชิงพีชคณิตของการเปลี่ยนแปลงศักย์รอบวงปิดใด ๆ มีค่าเท่าใด', en: 'The algebraic sum of the potential changes around any closed loop is:' },
      choices: [
        { th: 'เท่ากับ emf รวม', en: 'equal to the total emf' },
        { th: 'เท่ากับ IR รวม', en: 'equal to the total IR' },
        { th: 'ศูนย์', en: 'zero' },
        { th: 'ขึ้นกับทิศที่เดิน', en: 'dependent on the direction walked' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'กลับมาจุดเดิม ศักย์เท่าเดิม ผลรวมการเปลี่ยนแปลงจึงเป็นศูนย์ (เดินทางไหนก็ได้ศูนย์) ซึ่งเทียบเท่ากับ Σℰ = ΣIR', en: 'Back at the start, the potential is the same, so the changes sum to zero (either direction), equivalent to Σℰ = ΣIR.' },
      lesson: 'tang/physics/kirchhoff',
    },
    {
      id: 'q3',
      q: { th: 'ที่จุดต่อหนึ่ง กระแส 7.0 A ไหลเข้า และกระแส 3.0 A กับ 1.0 A ไหลออก มีสายอีกเส้นหนึ่ง กระแสในสายนั้นเป็นเท่าใดและทิศใด', en: 'At a node, 7.0 A flows in while 3.0 A and 1.0 A flow out. One more wire meets there. What current does it carry, and which way?' },
      choices: [
        { th: '11 A ไหลออก', en: '11 A out' },
        { th: '3.0 A ไหลเข้า', en: '3.0 A in' },
        { th: '3.0 A ไหลออก', en: '3.0 A out' },
        { th: '4.0 A ไหลออก', en: '4.0 A out' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'เข้า 7.0 = ออก `3.0 + 1.0 + I` → `I = 3.0 A` ไหลออก', en: 'In 7.0 = out `3.0 + 1.0 + I`, so `I = 3.0 A`, flowing out.' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => 7 - 3 - 1, want: 3 },
    },
    {
      id: 'q4',
      q: { th: 'วงเดี่ยวมีแบตเตอรี่ 12 V ตัวต้านทาน 4.0 Ω และตัวต้านทาน R ไม่ทราบค่า มีกระแส 1.5 A R มีค่าเท่าใด (ไม่คิดความต้านทานภายใน)', en: 'A single loop has a 12 V battery, a 4.0 Ω resistor and an unknown resistor R, with 1.5 A flowing. What is R? (No internal resistance.)' },
      choices: ['8.0 Ω', '12 Ω', '2.7 Ω', '4.0 Ω', NONE],
      answer: 3,
      explain: { th: 'กฎวง: `12 − 1.5 × 4.0 − 1.5R = 0` → `1.5R = 6.0` → `R = 4.0 Ω` (8.0 Ω คือ 12/1.5 ซึ่งเป็นความต้านทานรวม)', en: 'Loop: `12 − 1.5 × 4.0 − 1.5R = 0`, so `1.5R = 6.0` and `R = 4.0 Ω`. (8.0 Ω is 12/1.5, the total resistance.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => (12 - 1.5 * 4) / 1.5, want: 4, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: {
        th: 'วงจรสองช่อง: กิ่งซ้าย ℰ₁ = 10 V อนุกรมกับ 1.0 Ω กิ่งกลาง 2.0 Ω กิ่งขวา ℰ₂ = 5.0 V อนุกรมกับ 1.0 Ω ขั้วบวกของแบตเตอรี่ทั้งสองหันไปทางจุดต่อด้านบน กระแสผ่านตัวต้านทาน 2.0 Ω เท่าใด',
        en: 'Two-window circuit: left branch ℰ₁ = 10 V with 1.0 Ω, middle branch 2.0 Ω, right branch ℰ₂ = 5.0 V with 1.0 Ω; both batteries’ + terminals face the top node. What current flows through the 2.0 Ω resistor?',
      },
      choices: ['7.5 A', '4.0 A', '3.0 A', '1.0 A', NONE],
      answer: 2,
      explain: {
        th: 'ให้ศักย์จุดบนเทียบจุดล่างเป็น V: กฎจุดต่อ `(10 − V)/1.0 + (5.0 − V)/1.0 = V/2.0` → `15 = 2.5V` → `V = 6.0 V` กระแสกิ่งกลาง `6.0/2.0 = 3.0 A` (กิ่งซ้าย 4.0 A ขึ้น กิ่งขวา 1.0 A ลง) (7.5 A คือคิดว่าแบตเตอรี่รวมกันเป็น 15 V ผ่าน 2.0 Ω)',
        en: 'Let the top node be V above the bottom. Node rule: `(10 − V)/1.0 + (5.0 − V)/1.0 = V/2.0`, so `15 = 2.5V`, `V = 6.0 V`. Middle current `6.0/2.0 = 3.0 A` (left 4.0 A up, right 1.0 A down). (7.5 A treats the batteries as 15 V across 2.0 Ω.)',
      },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => (10 / 1 + 5 / 1) / (1 / 1 + 1 / 1 + 1 / 2) / 2, want: 3, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'ในวงจรข้อที่แล้ว แบตเตอรี่ 5.0 V อยู่ในสภาพใด', en: 'In the previous circuit, what is the 5.0 V battery doing?' },
      choices: [
        { th: 'จ่ายกระแส 1.0 A ออกจากขั้วบวก', en: 'Delivering 1.0 A out of its + terminal' },
        { th: 'ไม่มีกระแสผ่าน', en: 'Carrying no current' },
        { th: 'จ่ายกระแส 4.0 A', en: 'Delivering 4.0 A' },
        { th: 'ถูกชาร์จด้วยกระแส 1.0 A ที่ไหลเข้าขั้วบวก', en: 'Being charged by 1.0 A flowing into its + terminal' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'จุดบนมีศักย์ 6.0 V สูงกว่า emf 5.0 V กระแส `(5.0 − 6.0)/1.0 = −1.0 A` คือ 1.0 A ไหลลงเข้าขั้วบวก แบตเตอรี่จึงถูกชาร์จ', en: 'The top node is at 6.0 V, above the 5.0 V emf: current `(5.0 − 6.0)/1.0 = −1.0 A`, i.e. 1.0 A flows down into the + terminal, charging it.' },
      lesson: 'tang/physics/kirchhoff',
    },
    {
      id: 'q7',
      q: { th: 'วงเดี่ยวมีแบตเตอรี่ 9.0 V และ 3.0 V ต่อหันขั้วสวนกัน (ขั้วบวกต่อขั้วบวก) และตัวต้านทานรวม 4.0 Ω กระแสในวงเท่าใด', en: 'A single loop has a 9.0 V and a 3.0 V battery connected to oppose each other (+ to +) and 4.0 Ω of total resistance. What current flows?' },
      choices: ['3.0 A', '1.5 A', '0.75 A', '2.25 A', NONE],
      answer: 1,
      explain: { th: 'emf สวนกันหักลบ: `I = (9.0 − 3.0)/4.0 = 1.5 A` (3.0 A คือบวก emf เหมือนหันทางเดียวกัน)', en: 'Opposing emfs subtract: `I = (9.0 − 3.0)/4.0 = 1.5 A`. (3.0 A adds them as if aiding.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => (9 - 3) / 4, want: 1.5, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'วงจรมีสวิตช์อยู่ในกิ่งกลาง เมื่อสวิตช์เปิด วงรอบนอกเหลือแบตเตอรี่ 15 V และ 6.0 V หันสวนกัน กับตัวต้านทาน 5.0 Ω และ 4.0 Ω กระแสในวงรอบนอกเท่าใด', en: 'A circuit has a switch in its middle branch. With the switch open, the outer loop holds a 15 V and a 6.0 V battery opposing each other, and 5.0 Ω and 4.0 Ω resistors. What current flows in the outer loop?' },
      choices: ['2.3 A', '1.0 A', '1.8 A', '0 A', NONE],
      answer: 1,
      explain: { th: 'สวิตช์เปิด กิ่งกลางไม่มีกระแส เหลือวงเดียว: `I = (15 − 6.0)/(5.0 + 4.0) = 1.0 A` (2.3 A คือบวก emf)', en: 'Switch open: no current in the middle branch, leaving one loop: `I = (15 − 6.0)/(5.0 + 4.0) = 1.0 A`. (2.3 A adds the emfs.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => (15 - 6) / (5 + 4), want: 1, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'ในวงเดี่ยว กระแส 2.0 A ไหลตามเข็มนาฬิกาผ่านตัวต้านทาน 3.0 Ω และ 5.0 Ω แบตเตอรี่ 24 V ดันไปทางเดียวกับกระแส และแบตเตอรี่ ℰ ไม่ทราบค่าต่อหันสวน ℰ เท่าใด', en: 'In a single loop, 2.0 A flows clockwise through 3.0 Ω and 5.0 Ω. A 24 V battery pushes the same way as the current; an unknown battery ℰ opposes it. What is ℰ?' },
      choices: ['8.0 V', '40 V', '12 V', '16 V', NONE],
      answer: 0,
      explain: { th: 'กฎวงตามทิศกระแส: `+24 − ℰ − 2.0 × 3.0 − 2.0 × 5.0 = 0` → `ℰ = 24 − 16 = 8.0 V` (16 V คือ IR รวม 40 V คือบวกแทนลบ)', en: 'Loop with the current: `+24 − ℰ − 2.0 × 3.0 − 2.0 × 5.0 = 0`, so `ℰ = 24 − 16 = 8.0 V`. (16 V is the total IR; 40 V adds instead of subtracting.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => 24 - 2 * 3 - 2 * 5, want: 8, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'แบตเตอรี่ 12 V (ไม่มีความต้านทานภายใน) ต่อกับตัวต้านทาน 2.0 Ω และ 4.0 Ω อนุกรมกัน มีตัวเก็บประจุ 3.0 μF ต่อคร่อมตัว 4.0 Ω ที่สภาวะคงตัว ตัวเก็บประจุมีประจุเท่าใด', en: 'A 12 V battery (no internal resistance) drives 2.0 Ω and 4.0 Ω in series, with a 3.0 μF capacitor across the 4.0 Ω. At steady state, what is the capacitor’s charge?' },
      choices: ['36 μC', '12 μC', '24 μC', '6.0 μC', NONE],
      answer: 2,
      explain: { th: 'ไม่มีกระแสเข้าตัวเก็บประจุ: `I = 12/6.0 = 2.0 A` แรงดันคร่อม 4.0 Ω `= 8.0 V` จึง `Q = 3.0 × 8.0 = 24 μC` (36 μC คือใช้ 12 V เต็ม 12 μC คือใช้แรงดันคร่อม 2.0 Ω)', en: 'No current into the capacitor: `I = 12/6.0 = 2.0 A`; the 4.0 Ω has `8.0 V`, so `Q = 3.0 × 8.0 = 24 μC`. (36 μC uses the full 12 V; 12 μC uses the 2.0 Ω’s voltage.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => 3 * ((12 / 6) * 4), want: 24, tol: 1e-9 },
    },
    {
      id: 'q11',
      q: { th: 'แก้สมการวงเพื่อหา emf ของแบตเตอรี่ที่ไม่ทราบค่า ได้ ℰ = −4.0 V แปลว่าอย่างไร', en: 'Solving a loop for an unknown battery gives ℰ = −4.0 V. What does it mean?' },
      choices: [
        { th: 'แบตเตอรี่เสีย', en: 'The battery is dead.' },
        { th: 'emf มีขนาด 4.0 V แต่ขั้วจริงกลับด้านกับที่วาดไว้', en: 'The emf is 4.0 V, but its real polarity is opposite to the one drawn.' },
        { th: 'วงจรนี้แก้ไม่ได้', en: 'The circuit has no solution.' },
        { th: 'แบตเตอรี่ให้พลังงานลบ', en: 'The battery supplies negative energy.' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'เหมือนกระแสติดลบ เครื่องหมายลบบอกว่าทิศ (ขั้ว) ที่สมมติไว้กลับด้าน ขนาด 4.0 V ถูกต้อง', en: 'Like a negative current, the minus sign says the assumed direction (polarity) is reversed; the size 4.0 V is right.' },
      lesson: 'tang/physics/kirchhoff',
    },
    {
      id: 'q12',
      q: { th: 'แบตเตอรี่เหมือนกันสองก้อน ก้อนละ 12 V ความต้านทานภายใน 0.40 Ω ต่อขนานกันจ่ายโหลด 5.8 Ω กระแสผ่านโหลดเท่าใด', en: 'Two identical batteries, each 12 V with 0.40 Ω internal resistance, are connected in parallel to a 5.8 Ω load. What current flows in the load?' },
      choices: ['2.0 A', '1.9 A', '4.0 A', '1.0 A', NONE],
      answer: 0,
      explain: { th: 'สมมาตร แต่ละก้อนจ่ายครึ่งหนึ่ง เทียบเท่าแบตเตอรี่ 12 V ที่มี r = 0.40/2 = 0.20 Ω: `I = 12/(5.8 + 0.20) = 2.0 A` (ก้อนละ 1.0 A) (1.9 A คือใช้ r = 0.40 Ω ทั้งก้อน 4.0 A คือบวก emf เป็น 24 V)', en: 'By symmetry each battery supplies half; together they act as 12 V with r = 0.40/2 = 0.20 Ω: `I = 12/(5.8 + 0.20) = 2.0 A` (1.0 A each). (1.9 A uses r = 0.40 Ω; 4.0 A adds the emfs to 24 V.)' },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => 12 / (5.8 + 0.4 / 2), want: 2, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: {
        th: 'แบตเตอรี่ 12 V (ความต้านทานภายใน 1.0 Ω) และแบตเตอรี่ 9.0 V (ความต้านทานภายใน 1.0 Ω) ต่อขนานกันโดยขั้วบวกต่อขั้วบวก แล้วจ่ายโหลด 1.0 Ω แรงดันคร่อมโหลด (ซึ่งเป็นแรงดันที่ขั้วของแบตเตอรี่ทั้งสอง) เท่าใด',
        en: 'A 12 V battery (internal resistance 1.0 Ω) and a 9.0 V battery (internal resistance 1.0 Ω) are connected in parallel, + to +, and feed a 1.0 Ω load. What is the voltage across the load (the terminal voltage of both batteries)?',
      },
      choices: ['10.5 V', '21 V', '9.0 V', '7.0 V', NONE],
      answer: 3,
      explain: {
        th: 'ให้แรงดันคร่อมโหลดเป็น V กฎจุดต่อ: `(12 − V)/1.0 + (9.0 − V)/1.0 = V/1.0` → `21 = 3V` → `V = 7.0 V` แบตเตอรี่ 12 V จ่าย 5.0 A แบตเตอรี่ 9.0 V จ่าย 2.0 A โหลดรับ 7.0 A (10.5 V คือค่าเฉลี่ยของ emf ซึ่งเป็นแรงดันเมื่อไม่มีโหลด 21 V คือบวก emf เหมือนต่ออนุกรม)',
        en: 'Call the load voltage V. Node rule: `(12 − V)/1.0 + (9.0 − V)/1.0 = V/1.0`, so `21 = 3V` and `V = 7.0 V`. The 12 V battery gives 5.0 A, the 9.0 V battery 2.0 A, and the load takes 7.0 A. (10.5 V is the average emf, the voltage with no load; 21 V adds the emfs as if in series.)',
      },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => (12 / 1 + 9 / 1) / (1 / 1 + 1 / 1 + 1 / 1), want: 7, tol: 1e-9 },
    },
    {
      id: 'q14',
      q: {
        th: 'เดินจากจุด A ไปจุด B ผ่านตัวต้านทาน 4.0 Ω ที่มีกระแส 1.5 A ไหลในทิศ A → B ก่อน แล้วผ่านแบตเตอรี่ 9.0 V จากขั้วบวกไปขั้วลบ `V_B − V_A` เท่าใด',
        en: 'Going from point A to point B, you first cross a 4.0 Ω resistor carrying 1.5 A in the direction A → B, then a 9.0 V battery from its + terminal to its − terminal. What is `V_B − V_A`?',
      },
      choices: ['−15 V', '+3.0 V', '−3.0 V', '+15 V', NONE],
      answer: 0,
      explain: {
        th: 'ผ่านตัวต้านทานตามทิศกระแส: `−IR = −1.5 × 4.0 = −6.0 V` ผ่านแบตเตอรี่จาก + ไป −: `−9.0 V` รวม `V_B − V_A = −6.0 − 9.0 = −15 V` (B ต่ำกว่า A 15 V) (+3.0 V คือให้แบตเตอรี่เป็น +9.0 −3.0 V คือให้ตัวต้านทานเป็น +6.0 +15 V คือผิดทั้งสองเครื่องหมาย)',
        en: 'Resistor crossed with the current: `−IR = −1.5 × 4.0 = −6.0 V`. Battery crossed from + to −: `−9.0 V`. Total `V_B − V_A = −6.0 − 9.0 = −15 V` (B is 15 V below A). (+3.0 V takes the battery as +9.0; −3.0 V takes the resistor as +6.0; +15 V gets both signs wrong.)',
      },
      lesson: 'tang/physics/kirchhoff',
      calc: { got: () => -1.5 * 4 - 9, want: -15, tol: 1e-9 },
    },
  ],
};

export const electricity: Lesson[] = [electricField, capacitance, ohmsLaw, electricPower, circuits, kirchhoff];

