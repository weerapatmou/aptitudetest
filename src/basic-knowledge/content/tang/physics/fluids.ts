import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g } from './groups';

// Tang · Physics · Matter & fluids: Schaum's College Physics ch. 12–14, one
// lesson per chapter in book order. Explanations, examples and quiz questions
// are written fresh for this site; the book only sets what must be covered.
// g = 9.8 m/s² unless a question says otherwise; water = 1000 kg/m³.

const PI = Math.PI;

// ─── Ch. 12 · Density; elasticity ────────────────────────────────────────────

const elasticity: Lesson = {
  id: 'elasticity',
  title: { th: 'ความหนาแน่นและสภาพยืดหยุ่น', en: 'Density and elasticity' },
  summary: {
    th: 'ความหนาแน่น ρ = m/V ความถ่วงจำเพาะ ความเค้น σ = F/A ความเครียด ε = ΔL/L₀ ขีดจำกัดสภาพยืดหยุ่น มอดุลัสของยัง มอดุลัสเชิงปริมาตร (และสภาพอัดได้) และมอดุลัสเฉือน',
    en: 'Density ρ = m/V, specific gravity, stress σ = F/A, strain ε = ΔL/L₀, the elastic limit, Young’s modulus, the bulk modulus (and compressibility) and the shear modulus.',
  },
  minutes: 30,
  group: PHY.matter,
  ref: SCHAUM(12),
  covers: ['S12:mass-density', 'S12:specific-gravity', 'S12:elasticity', 'S12:stress', 'S12:strain', 'S12:elastic-limit', 'S12:young-s-modulus', 'S12:bulk-modulus', 'S12:shear-modulus'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Mass density (ρ)', th: 'ความหนาแน่น', note: { th: 'มวลต่อหนึ่งหน่วยปริมาตร หน่วย kg/m³', en: 'mass per unit volume, in kg/m³' } },
        { en: 'Specific gravity (sp gr)', th: 'ความถ่วงจำเพาะ', note: { th: 'บางเล่มเรียก relative density ไม่มีหน่วย', en: 'also called relative density; no unit' } },
        { en: 'Elasticity', th: 'สภาพยืดหยุ่น' },
        { en: 'Stress (σ)', th: 'ความเค้น', note: { th: 'แรงต่อพื้นที่ หน่วยพาสคัล (Pa)', en: 'force per area, in pascals (Pa)' } },
        { en: 'Strain (ε)', th: 'ความเครียด', note: { th: 'การเปลี่ยนรูปเทียบกับขนาดเดิม ไม่มีหน่วย', en: 'change ÷ original size, no unit' } },
        { en: 'Elastic limit', th: 'ขีดจำกัดสภาพยืดหยุ่น' },
        { en: 'Permanent (plastic) deformation', th: 'การเปลี่ยนรูปถาวร' },
        { en: "Young's modulus (Y)", th: 'มอดุลัสของยัง', note: { th: 'ความแข็งต่อการยืด/หด ตามความยาว', en: 'stiffness against stretching or squashing along a length' } },
        { en: 'Bulk modulus (B)', th: 'มอดุลัสเชิงปริมาตร', note: { th: 'ความแข็งต่อการถูกบีบทุกด้าน', en: 'stiffness against being squeezed from all sides' } },
        { en: 'Compressibility (K = 1/B)', th: 'สภาพอัดได้' },
        { en: 'Shear modulus (S)', th: 'มอดุลัสเฉือน', note: { th: 'ความแข็งต่อการเปลี่ยนรูปทรงแบบเฉือน', en: 'stiffness against a change of shape by shearing' } },
        { en: 'Shear angle (γ)', th: 'มุมเฉือน', note: { th: 'วัดเป็นเรเดียน', en: 'in radians' } },
        { en: 'Pascal (Pa) = N/m²', th: 'พาสคัล' },
      ],
    },

    { kind: 'heading', text: { th: '1. ความหนาแน่น (Mass density)', en: '1. Mass density' } },
    {
      kind: 'text',
      body: {
        th: '**ความหนาแน่น** บอกว่าเนื้อวัสดุ "อัดแน่น" แค่ไหน คือมวลที่อยู่ในปริมาตร 1 หน่วย เหล็กก้อนเล็กหนักกว่าไม้ก้อนใหญ่ได้ เพราะเหล็กมีความหนาแน่นสูงกว่ามาก ความหนาแน่นเป็นสมบัติของ **ชนิดวัสดุ** ไม่ขึ้นกับว่าชิ้นใหญ่หรือเล็ก ตัดเหล็กครึ่งหนึ่ง มวลและปริมาตรลดลงครึ่งหนึ่งพร้อมกัน ρ จึงเท่าเดิม\n\nหน่วย SI คือ kg/m³ แต่โจทย์มักให้ g/cm³ ให้จำการแปลงหน่วยเหล่านี้ให้ขึ้นใจ:\n\n- `1 g/cm³ = 1000 kg/m³` (น้ำ = 1.00 g/cm³ = 1000 kg/m³ = 1 kg/L)\n- `1 L = 1000 cm³ = 10⁻³ m³` และ `1 mL = 1 cm³ = 10⁻⁶ m³`\n- `1 cm² = 10⁻⁴ m²`, `1 mm² = 10⁻⁶ m²`, `1 mg = 10⁻⁶ kg`\n\n**รูปแบบโจทย์ที่เจอบ่อย:**\n\n- หามวลจากปริมาตร (`m = ρV`) หรือหาปริมาตรจากมวล (`V = m/ρ`) แล้วอาจต่อด้วยน้ำหนัก `W = mg`\n- แผ่นบางหรือฟิล์มเคลือบ: ปริมาตร = พื้นที่ × ความหนา (`V = A·t`) จึงหาความหนาหรือพื้นที่ที่เคลือบได้จากมวล\n- ของผสม: ความหนาแน่นรวม = **มวลรวม ÷ ปริมาตรรวม** ห้ามเอาความหนาแน่นมาเฉลี่ยตรง ๆ (ยกเว้นปริมาตรเท่ากัน) และถ้าเอาส่วนหนึ่งออก ให้ลบทั้งมวลและปริมาตรของส่วนนั้น\n- สารละลาย "ร้อยละโดยมวล (by weight)": หามวลของสารละลายทั้งหมดก่อน (`m = ρV`) แล้วคูณด้วยสัดส่วนโดยมวล เช่น สารละลาย 1.0 L, ρ = 1200 kg/m³ มีสารละลายอยู่ 30% โดยมวล → มวลรวม 1.20 kg สารนั้น `0.30 × 1.20 = 0.36 kg` ระวังอย่าสับสนกับ "ร้อยละโดยปริมาตร (by volume)" ที่ต้องคูณกับปริมาตรแทน\n- ของชิ้นเล็กมาก (อนุภาคฝุ่น นิวเคลียส ท่อแคปิลลารี): ใช้ปริมาตรทรงเรขาคณิต ทรงกลม `V = (4/3)πr³` ทรงกระบอก `V = πr²h` แล้ว `m = ρV` (ถ้ามีหลายอนุภาค คูณด้วยจำนวน)',
        en: '**Density** says how tightly packed a material is: the mass in one unit of volume. A small lump of iron can outweigh a big block of wood because iron is far denser. Density belongs to the **kind of material**, not the size of the piece: cut a bar of iron in half and the mass and the volume both halve, so ρ is unchanged.\n\nThe SI unit is kg/m³, but questions often give g/cm³. Know these conversions cold:\n\n- `1 g/cm³ = 1000 kg/m³` (water = 1.00 g/cm³ = 1000 kg/m³ = 1 kg/L)\n- `1 L = 1000 cm³ = 10⁻³ m³` and `1 mL = 1 cm³ = 10⁻⁶ m³`\n- `1 cm² = 10⁻⁴ m²`, `1 mm² = 10⁻⁶ m²`, `1 mg = 10⁻⁶ kg`\n\n**Common question types:**\n\n- Mass from volume (`m = ρV`) or volume from mass (`V = m/ρ`), sometimes followed by the weight `W = mg`.\n- Thin sheets and coatings: volume = area × thickness (`V = A·t`), so the mass gives the thickness or the area covered.\n- Mixtures: overall density = **total mass ÷ total volume**. Never simply average the densities (unless the volumes are equal). If a part is removed, subtract both its mass and its volume.\n- Solutions given as a percentage **by weight** (by mass): find the mass of the whole solution first (`m = ρV`), then multiply by the mass fraction. For example, 1.0 L of a solution with ρ = 1200 kg/m³ that is 30% solute by mass has a total mass of 1.20 kg, so the solute is `0.30 × 1.20 = 0.36 kg`. Do not confuse this with a percentage **by volume**, which multiplies the volume instead.\n- Tiny objects (dust particles, a nucleus, a capillary bore): use the geometric volume, sphere `V = (4/3)πr³`, cylinder `V = πr²h`, then `m = ρV` (times the number of particles if there are many).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความหนาแน่น', en: 'Mass density' },
      expr: 'ρ = m / V      m = ρV      V = m / ρ',
      vars: [
        { sym: 'ρ', meaning: { th: 'ความหนาแน่น (kg/m³)', en: 'density (kg/m³)' } },
        { sym: 'm', meaning: { th: 'มวล (kg)', en: 'mass (kg)' } },
        { sym: 'V', meaning: { th: 'ปริมาตร (m³)', en: 'volume (m³)' } },
      ],
    },
    {
      kind: 'table',
      head: [{ th: 'สาร', en: 'Substance' }, 'ρ (kg/m³)', 'sp gr'],
      rows: [
        [{ th: 'อากาศ (ระดับน้ำทะเล 0 °C)', en: 'Air (sea level, 0 °C)' }, '1.29', '—'],
        [{ th: 'น้ำมันเชื้อเพลิงเครื่องบิน (Jet A-1) โดยประมาณ', en: 'Jet fuel (Jet A-1), approx.' }, '800', '0.80'],
        [{ th: 'น้ำแข็ง', en: 'Ice' }, '917', '0.917'],
        [{ th: 'น้ำจืด', en: 'Fresh water' }, '1000', '1.00'],
        [{ th: 'น้ำทะเล', en: 'Seawater' }, '1025–1030', '1.03'],
        [{ th: 'อะลูมิเนียม', en: 'Aluminium' }, '2700', '2.70'],
        [{ th: 'เหล็ก', en: 'Iron / steel' }, '7800', '7.8'],
        [{ th: 'ปรอท', en: 'Mercury' }, '13,600', '13.6'],
        [{ th: 'ทองคำ', en: 'Gold' }, '19,300', '19.3'],
      ],
      caption: { th: 'ค่าที่ควรจำคร่าว ๆ (โจทย์จะให้ค่าที่ต้องใช้มาเสมอ)', en: 'Rough values worth knowing (a question will always give the ones it needs).' },
    },

    { kind: 'heading', text: { th: '2. ความถ่วงจำเพาะ (Specific gravity)', en: '2. Specific gravity' } },
    {
      kind: 'text',
      body: {
        th: '**ความถ่วงจำเพาะ** คืออัตราส่วนความหนาแน่นของสารต่อความหนาแน่นของสารมาตรฐาน ของแข็งและของเหลวเทียบกับ **น้ำที่ 4 °C** (1000 kg/m³) ส่วนแก๊สเทียบกับ **อากาศ** เพราะเป็นอัตราส่วนของปริมาณชนิดเดียวกัน จึง **ไม่มีหน่วย** และได้ค่าเดียวกันไม่ว่าใช้ระบบหน่วยใด\n\nทางลัด: sp gr มีค่าเท่ากับตัวเลขของความหนาแน่นในหน่วย g/cm³ พอดี เช่น ปรอท sp gr 13.6 แปลว่า ρ = 13.6 g/cm³ = 13,600 kg/m³\n\n**วิธีขวดวัด (Flask method):** ชั่งขวดเปล่า ชั่งตอนบรรจุน้ำเต็ม และตอนบรรจุของเหลวที่สงสัยเต็ม ปริมาตรเท่ากันทั้งสองครั้ง ดังนั้น\n\n`{sp gr} = มวลของเหลว ÷ มวลน้ำปริมาตรเท่ากัน` (อย่าลืมลบมวลขวดเปล่าออกก่อน)\n\nในงานการบิน ความถ่วงจำเพาะของน้ำมันใช้แปลงปริมาตรเป็นน้ำหนัก เช่น Jet A-1 sp gr ประมาณ 0.80 น้ำมัน 1 ลิตรมีมวลราว 0.8 kg การเติมน้ำมันผิดหน่วย (ลิตร/kg/ปอนด์) เคยทำให้เครื่องบินน้ำมันหมดกลางอากาศมาแล้ว',
        en: '**Specific gravity** is the ratio of a substance’s density to that of a standard. Solids and liquids are compared with **water at 4 °C** (1000 kg/m³); gases with **air**. Being a ratio of like quantities it has **no unit**, and it has the same value in every system of units.\n\nShortcut: sp gr equals the number for the density in g/cm³. Mercury has sp gr 13.6, so ρ = 13.6 g/cm³ = 13,600 kg/m³.\n\n**Flask method:** weigh a flask empty, full of water, and full of the unknown liquid. Both fillings have the same volume, so\n\n`{sp gr = mass of the liquid ÷ mass of an equal volume of water}` (subtract the empty flask first).\n\nIn aviation, the specific gravity of fuel turns volume into weight: Jet A-1 has sp gr about 0.80, so a litre has a mass of about 0.8 kg. Mixing up litres, kilograms and pounds at refuelling has run aircraft dry in flight.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความถ่วงจำเพาะ', en: 'Specific gravity' },
      expr: '{sp gr} = ρ / ρ_water      ρ = ({sp gr})(1000 kg/m³)',
      vars: [
        { sym: 'ρ_water', meaning: { th: '1000 kg/m³ (น้ำที่ 4 °C) สำหรับแก๊สใช้อากาศเป็นมาตรฐานแทน', en: '1000 kg/m³ (water at 4 °C); gases use air as the standard' } },
        { sym: '{sp gr}', meaning: { th: 'ไม่มีหน่วย', en: 'no unit' } },
      ],
    },

    { kind: 'heading', text: { th: '3. สภาพยืดหยุ่น (Elasticity)', en: '3. Elasticity' } },
    {
      kind: 'text',
      body: {
        th: '**สภาพยืดหยุ่น** คือสมบัติที่วัตถุกลับคืนสู่ขนาดและรูปร่างเดิมเมื่อเอาแรงที่ทำให้มันเสียรูปออก ยางรัดของ สปริง และแม้แต่เหล็กกล้าก็ยืดหยุ่น (เหล็กยืดได้น้อยมาก แต่ยืดได้จริง) ดินน้ำมันแทบไม่ยืดหยุ่นเลย บีบแล้วรูปร่างเปลี่ยนไปถาวร\n\nการเปลี่ยนรูปมีสามแบบ แต่ละแบบมีมอดุลัสของตัวเอง:\n\n- **ดึง/กดตามแนวยาว** (ลวด เสา สายเคเบิล): มอดุลัสของยัง Y\n- **บีบจากทุกด้านเท่ากัน** (วัตถุจมลึกในของเหลว): มอดุลัสเชิงปริมาตร B\n- **เฉือน** (ผิวบนถูกดันไปด้านข้างขณะผิวล่างยึดอยู่): มอดุลัสเฉือน S\n\nทุกมอดุลัสนิยามเหมือนกันว่า **มอดุลัส = ความเค้น ÷ ความเครียด** จึงต้องเข้าใจสองคำนี้ก่อน',
        en: '**Elasticity** is the property by which a body returns to its original size and shape when the deforming forces are removed. Rubber bands, springs and even steel are elastic (steel stretches very little, but it does stretch). Modelling clay is hardly elastic at all: squeeze it and the shape stays changed.\n\nThere are three kinds of deformation, each with its own modulus:\n\n- **Stretching or squashing along a length** (wires, columns, cables): Young’s modulus Y\n- **Squeezing equally from all sides** (an object deep in a liquid): bulk modulus B\n- **Shearing** (the top face pushed sideways while the bottom is held): shear modulus S\n\nEvery modulus is defined the same way, **modulus = stress ÷ strain**, so those two words come first.',
      },
    },
    {
      kind: 'figure',
      id: 'pfl-deform',
      caption: {
        th: 'สลับดูการเปลี่ยนรูปทั้งสามแบบ แล้วเลื่อนแรงดูว่าความเครียดเพิ่มตามแรงเป็นเส้นตรง (ภายในขีดจำกัดสภาพยืดหยุ่น) ภาพขยายการเปลี่ยนรูปให้เห็นชัด ของจริงเล็กกว่ามาก',
        en: 'Switch between the three kinds of deformation, then slide the force: the strain grows in proportion (within the elastic limit). The drawing exaggerates the deformation; real ones are far smaller.',
      },
    },

    { kind: 'heading', text: { th: '4. ความเค้น (Stress)', en: '4. Stress' } },
    {
      kind: 'text',
      body: {
        th: '**ความเค้น** คือแรงที่กระทำหารด้วยพื้นที่ที่แรงนั้นกระจายอยู่ บอกว่าเนื้อวัสดุแต่ละตารางเมตร "รับภาระ" หนักแค่ไหน หน่วยคือ N/m² เรียกว่า **พาสคัล (Pa)** ค่าที่ใช้จริงมักเป็น MPa (10⁶ Pa) หรือ GPa (10⁹ Pa)\n\nแรงเท่ากัน ถ้าพื้นที่เล็กลง ความเค้นจะสูงขึ้น ไม้เท้าที่รับน้ำหนักคนจึงมีความเค้นสูงสุดตรง **ส่วนที่แคบที่สุด** และชิ้นส่วนมักขาดตรงจุดนั้น\n\nสำหรับลวดหรือแท่งกลม พื้นที่หน้าตัด `A = πr² = πd²/4` ข้อผิดพลาดอันดับหนึ่งคือเอา **เส้นผ่านศูนย์กลาง** ไปใส่แทนรัศมี (ได้พื้นที่โตเกินไป 4 เท่า) และลืมคูณ g เมื่อโจทย์บอกเป็น "มวลที่แขวน" (แรง = mg)',
        en: '**Stress** is the force divided by the area it is spread over: how hard each square metre of the material is being loaded. Its unit is N/m², called the **pascal (Pa)**; practical values are usually in MPa (10⁶ Pa) or GPa (10⁹ Pa).\n\nFor the same force, a smaller area means a larger stress. A walking cane carrying a person’s weight is most stressed at its **narrowest section**, and parts tend to fail there.\n\nFor a round wire or rod, the cross-section is `A = πr² = πd²/4`. The number-one mistake is putting the **diameter** in place of the radius (an area 4 times too big). The second is forgetting g when the question gives a "hanging mass" (the force is mg).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความเค้น', en: 'Stress' },
      expr: 'σ = F / A      A = πr² = πd²/4',
      vars: [
        { sym: 'F', meaning: { th: 'แรงที่กระทำ (N) ถ้าแขวนมวล m ใช้ F = mg', en: 'force (N); for a hanging mass m use F = mg' } },
        { sym: 'A', meaning: { th: 'พื้นที่ที่แรงกระทำ (m²) สำหรับแรงดึงคือพื้นที่หน้าตัด', en: 'area the force acts on (m²); for tension, the cross-section' } },
        { sym: 'σ', meaning: { th: 'ความเค้น (Pa = N/m²)', en: 'stress (Pa = N/m²)' } },
      ],
    },

    { kind: 'heading', text: { th: '5. ความเครียด (Strain)', en: '5. Strain' } },
    {
      kind: 'text',
      body: {
        th: '**ความเครียด** คือการเปลี่ยนรูปแบบ "เศษส่วน" ที่เกิดจากความเค้น คือขนาดที่เปลี่ยนไปหารด้วยขนาดเดิมในทิศเดียวกัน สำหรับการดึงตามแนวแกน ความเครียดคือ ส่วนที่ยืดออก ΔL หารด้วยความยาวเดิม L₀\n\nเพราะเป็นอัตราส่วนของความยาวต่อความยาว ความเครียดจึง **ไม่มีหน่วย** (ใช้หน่วยอะไรก็ได้ขอให้เหมือนกันทั้งเศษและส่วน เช่น cm/cm) บางทีเขียนเป็นเปอร์เซ็นต์ เช่น ε = 0.002 = 0.2% ลวดยาว 10 m ที่มีความเครียด 0.001 จะยืด 1 cm ส่วนลวดยาว 1 m ความเครียดเท่ากันยืดแค่ 1 mm ความเครียดจึงเปรียบเทียบได้ยุติธรรมกว่าระยะยืดเปล่า ๆ\n\nความเครียดแบบปริมาตรและแบบเฉือนนิยามคล้ายกัน (ดูหัวข้อ 8 และ 9)',
        en: '**Strain** is the fractional deformation produced by a stress: the change in a dimension divided by the original dimension in which the change occurred. For an axial stretch it is the extension ΔL over the original length L₀.\n\nBeing a length over a length, strain has **no unit** (any unit works, as long as top and bottom match, e.g. cm/cm). It is sometimes written as a percentage: ε = 0.002 = 0.2%. A 10 m wire at a strain of 0.001 stretches 1 cm; a 1 m wire at the same strain stretches only 1 mm. Strain compares materials fairly where a raw extension would not.\n\nVolume strain and shear strain are defined in the same spirit (sections 8 and 9).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความเครียดตามแนวแกน', en: 'Axial (normal) strain' },
      expr: 'ε = ΔL / L₀',
      vars: [
        { sym: 'ΔL', meaning: { th: 'ความยาวที่เปลี่ยนไป (m)', en: 'change in length (m)' } },
        { sym: 'L₀', meaning: { th: 'ความยาวเดิม (m)', en: 'original length (m)' } },
        { sym: 'ε', meaning: { th: 'ไม่มีหน่วย', en: 'no unit' } },
      ],
    },

    { kind: 'heading', text: { th: '6. ขีดจำกัดสภาพยืดหยุ่น (Elastic limit)', en: '6. The elastic limit' } },
    {
      kind: 'text',
      body: {
        th: '**ขีดจำกัดสภาพยืดหยุ่น** คือความเค้นค่าน้อยที่สุดที่ทำให้วัตถุเสียรูป **ถาวร** ถ้าความเค้นไม่ถึงค่านี้ ปล่อยแรงแล้ววัตถุกลับสู่รูปเดิม ถ้าเกินค่านี้ วัตถุจะไม่กลับไปเป็นแบบเดิมพอดีอีก (เหลือการยืดค้างไว้)\n\nเมื่อเขียนกราฟความเค้น–ความเครียด (Stress–strain graph) ของลวดโลหะ:\n\n- ช่วงแรกเป็น **เส้นตรงผ่านจุดกำเนิด** ความเค้นแปรผันตรงกับความเครียด (นี่คือกฎของฮุกในรูปของวัสดุ) ความชันของช่วงนี้คือมอดุลัสของยัง\n- ถึง **ขีดจำกัดสภาพยืดหยุ่น** เลยจุดนี้ไปวัสดุเริ่มเปลี่ยนรูปถาวร (Plastic deformation) ถ้าปล่อยแรง กราฟจะลดลงเป็นเส้นขนานกับช่วงแรก และไม่กลับมาที่จุดกำเนิด\n- ดึงต่อไปจนถึง **จุดขาด (Breaking point)**\n\nวิศวกรออกแบบชิ้นส่วนเครื่องบินให้ความเค้นใช้งานต่ำกว่าขีดจำกัดสภาพยืดหยุ่นมาก (มีตัวคูณความปลอดภัย) เพื่อให้ปีกงอขึ้นตอนบินแล้วกลับคืนรูปเดิมทุกเที่ยวบิน',
        en: '**The elastic limit** is the smallest stress that produces a **permanent** distortion. Below it, the body springs back when the load is removed; above it, the body will not return exactly to its original state (a permanent stretch is left).\n\nOn a stress–strain graph for a metal wire:\n\n- The first part is a **straight line through the origin**: stress is proportional to strain (Hooke’s law for a material). Its slope is Young’s modulus.\n- Then comes the **elastic limit**. Beyond it the material deforms permanently (plastic deformation). Unload it and the graph comes down parallel to the first line and misses the origin.\n- Pull further and it reaches the **breaking point**.\n\nAircraft parts are designed so that working stresses stay well below the elastic limit (with a safety factor), so a wing can flex up in flight and return to its exact shape every flight.',
      },
    },
    {
      kind: 'figure',
      id: 'pfl-stress-strain',
      params: { load: 60, diameter: 2.0, length: 2.0, mat: 0 },
      caption: {
        th: 'แขวนมวลกับลวด แล้วดูจุดบนกราฟความเค้น–ความเครียด ภายในขีดจำกัด ปล่อยแล้วลวดกลับมาที่ศูนย์ เกินขีดจำกัด (เส้นประสีแดง) ลวดจะยืดค้าง ลองเปลี่ยนวัสดุ: ลวดขนาดเท่ากันที่ Y ต่ำกว่าจะยืดมากกว่า',
        en: 'Hang a mass on the wire and watch its point on the stress–strain graph. Inside the limit it springs back to zero; past the limit (red dashed line) it keeps a permanent stretch. Change the material: the same wire with a lower Y stretches more.',
      },
    },

    { kind: 'heading', text: { th: "7. มอดุลัสของยัง (Young's modulus)", en: "7. Young's modulus" } },
    {
      kind: 'text',
      body: {
        th: '**มอดุลัสของยัง** (หรือมอดุลัสสภาพยืดหยุ่น) คืออัตราส่วนความเค้นต่อความเครียดในการดึงหรือกดตามแนวยาว มีหน่วยเดียวกับความเค้น (Pa) เพราะความเครียดไม่มีหน่วย ค่ามากแปลว่าต้องใช้ความเค้นสูงมากกว่าจะยืดได้เท่าเดิม คือวัสดุ **แข็งเกร็ง (rigid)** เช่น เหล็กกล้าประมาณ 200 GPa อะลูมิเนียมประมาณ 70 GPa ยางเพียงราว 0.01–0.1 GPa\n\nจุดสำคัญ: ค่าคงตัวสปริง k ในกฎของฮุก (บทที่ 11) ขึ้นกับขนาดของลวด แต่ **Y ขึ้นกับชนิดวัสดุอย่างเดียว** ไม่ขึ้นกับความยาวหรือความหนา ลวดเหล็กเส้นเล็กหรือเส้นใหญ่ก็มี Y เท่ากัน Y จึงเป็นตัววัดพื้นฐานของสมบัติเชิงกลของวัสดุ\n\nจัดสูตรใหม่ได้ `ΔL = F L₀ / (A Y)` ระยะยืดจึง:\n\n- แปรตามแรง F และความยาวเดิม L₀\n- แปรผกผันกับพื้นที่หน้าตัด (ลวดหนาขึ้น 2 เท่าในเส้นผ่านศูนย์กลาง พื้นที่ 4 เท่า ยืดเหลือ 1/4)\n- แปรผกผันกับ Y\n\n**ลวดเป็นสปริงตัวหนึ่ง:** เทียบ `F = (AY/L₀)·ΔL` กับ `F = kx` ได้ `k = AY/L₀` วัตถุที่แขวนกับลวดแล้วดึงลงเล็กน้อยจึงสั่นแบบซิมเปิลฮาร์มอนิก มีคาบ `T = 2π√(m/k)`\n\n**F ในสูตรคือแรงดึงจริงในลวด** ซึ่งบางครั้งต้องหาจากกฎของนิวตันก่อน:\n\n- ของหนักแขวนด้วยลวดหลายเส้นที่เหมือนกัน (เช่น แท่นแขวนสี่มุม) แต่ละเส้นรับ `F/n`\n- ลูกตุ้มที่แกว่งผ่านจุดต่ำสุดด้วยอัตราเร็ว v ลวดต้องรับทั้งน้ำหนักและแรงสู่ศูนย์กลาง `F = mg + mv²/r` จึงยืดมากกว่าตอนแขวนนิ่ง (r คือระยะจากจุดแขวนถึงจุดศูนย์กลางมวล)',
        en: '**Young’s modulus** (the modulus of elasticity) is stress ÷ strain for stretching or squashing along a length. It has the unit of stress (Pa), since strain has none. A large value means a large stress is needed for a given strain: the material is **rigid**. Steel is about 200 GPa, aluminium about 70 GPa, rubber only about 0.01–0.1 GPa.\n\nKey point: the spring constant k of Hooke’s law (chapter 11) depends on the wire’s dimensions, but **Y depends only on the material**, not on the length or thickness. A thin steel wire and a thick one have the same Y, which is why Y is a basic measure of a material’s mechanical behaviour.\n\nRearranged, `ΔL = F L₀ / (A Y)`, so the extension:\n\n- grows with the force F and the original length L₀,\n- falls with the cross-section (double the diameter → 4 times the area → a quarter of the stretch),\n- falls with Y.\n\n**A wire is a spring:** comparing `F = (AY/L₀)·ΔL` with `F = kx` gives `k = AY/L₀`. A mass hung on a wire and pulled down a little oscillates in SHM with period `T = 2π√(m/k)`.\n\n**F in the formula is the actual tension in the wire**, which sometimes has to come from Newton’s laws first:\n\n- A load hung from n identical wires (a platform hung at its four corners, say): each wire carries `F/n`.\n- A pendulum bob swinging through its lowest point at speed v: the wire must supply its weight and the centripetal force, `F = mg + mv²/r`, so it stretches more than when hanging still (r is the distance from the pivot to the centre of mass).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'มอดุลัสของยัง', en: "Young's modulus" },
      expr: 'Y = (F/A) / (ΔL/L₀) = F L₀ / (A ΔL)      ΔL = F L₀ / (A Y)',
      vars: [
        { sym: 'Y', meaning: { th: 'มอดุลัสของยัง (Pa) ขึ้นกับวัสดุเท่านั้น', en: "Young's modulus (Pa), depends on the material only" } },
        { sym: 'F/A', meaning: { th: 'ความเค้นดึงหรือกด (Pa)', en: 'tensile or compressive stress (Pa)' } },
        { sym: 'ΔL/L₀', meaning: { th: 'ความเครียด (ไม่มีหน่วย)', en: 'strain (no unit)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ลวดในฐานะสปริง', en: 'A wire as a spring' },
      expr: 'k = A Y / L₀      T = 2π √(m / k)',
      vars: [
        { sym: 'k', meaning: { th: 'ค่าคงตัวสปริงของลวด (N/m)', en: 'spring constant of the wire (N/m)' } },
        { sym: 'T', meaning: { th: 'คาบของการสั่นขึ้นลงของมวล m (s)', en: 'period of the vertical oscillation of mass m (s)' } },
      ],
    },

    { kind: 'heading', text: { th: '8. มอดุลัสเชิงปริมาตร (Bulk modulus)', en: '8. The bulk modulus' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าแรงอัดกระจายสม่ำเสมอบนผิวทุกด้านของวัตถุและตั้งฉากกับผิวทุกจุด (เช่น วัตถุที่จมอยู่ในของเหลว) แรงต่อพื้นที่นั้นคือ **ความดัน (Pressure)** `P = F/A` หน่วย Pa เมื่อความดันรอบวัตถุ (ปริมาตรเดิม V₀) เพิ่มขึ้น ΔP ปริมาตรจะลดลง ΔV (ΔV เป็นลบ) นิยาม\n\n- ความเค้นเชิงปริมาตร = ΔP\n- ความเครียดเชิงปริมาตร = `−ΔV/V₀`\n\n**มอดุลัสเชิงปริมาตร** B = ความเค้น ÷ ความเครียด มี **เครื่องหมายลบ** เพื่อหักล้างกับ ΔV ที่ติดลบ ทำให้ B เป็นบวกเสมอ หน่วยเดียวกับความดัน\n\nส่วนกลับของ B เรียกว่า **สภาพอัดได้ (Compressibility)** `K = 1/B` หน่วย Pa⁻¹ (= m²/N) B สูงแปลว่าอัดยาก\n\nของเหลวมี B สูงมาก (น้ำประมาณ 2.1–2.2 GPa) อัดแทบไม่ลง นี่คือเหตุผลที่ระบบไฮดรอลิกของเครื่องบินใช้ของเหลว: กดปลายหนึ่ง อีกปลายขยับทันทีโดยไม่ "ยวบ" ถ้ามีฟองอากาศ (แก๊สอัดง่ายกว่ามาก) ปนในน้ำมันเบรกหรือไฮดรอลิก แป้นจะนิ่มและระบบทำงานไม่เต็มที่',
        en: 'If a compressive force is spread uniformly over every face of an object and is perpendicular to the surface everywhere (an object submerged in a liquid, for example), the force per area is the **pressure** `P = F/A`, in Pa. When the pressure on an object of volume V₀ rises by ΔP, its volume changes by ΔV (ΔV is negative). Define\n\n- volume stress = ΔP\n- volume strain = `−ΔV/V₀`\n\nThe **bulk modulus** B = stress ÷ strain carries a **minus sign** to cancel the negative ΔV, so B is always positive. It has the unit of pressure.\n\nThe reciprocal of B is the **compressibility** `K = 1/B`, in Pa⁻¹ (= m²/N). A high B means hard to compress.\n\nLiquids have very large B (water about 2.1–2.2 GPa); they barely compress. That is why aircraft hydraulic systems use a liquid: push one end and the other end moves at once, without sponginess. Air bubbles in brake or hydraulic fluid (gas compresses far more easily) make the pedal spongy and the system weak.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'มอดุลัสเชิงปริมาตรและสภาพอัดได้', en: 'Bulk modulus and compressibility' },
      expr: 'B = −ΔP / (ΔV/V₀) = −V₀ ΔP / ΔV      ΔV = −V₀ ΔP / B      K = 1/B',
      vars: [
        { sym: 'ΔP', meaning: { th: 'ความดันที่เพิ่มขึ้น (Pa)', en: 'increase in pressure (Pa)' } },
        { sym: 'ΔV', meaning: { th: 'ปริมาตรที่เปลี่ยน (ติดลบเมื่อถูกอัด)', en: 'change in volume (negative when compressed)' } },
        { sym: 'V₀', meaning: { th: 'ปริมาตรเดิม (ΔV ออกมาหน่วยเดียวกับ V₀)', en: 'original volume (ΔV comes out in the same unit as V₀)' } },
        { sym: 'K', meaning: { th: 'สภาพอัดได้ (Pa⁻¹)', en: 'compressibility (Pa⁻¹)' } },
      ],
    },

    { kind: 'heading', text: { th: '9. มอดุลัสเฉือน (Shear modulus)', en: '9. The shear modulus' } },
    {
      kind: 'text',
      body: {
        th: 'นึกถึงก้อนเยลลี่บนจาน ใช้ฝ่ามือดันผิวบนไปด้านข้าง ผิวล่างติดจานอยู่ ก้อนเยลลี่เอียงเป็นรูปสี่เหลี่ยมด้านขนาน **ปริมาตรไม่เปลี่ยน แต่รูปทรงเปลี่ยน** นี่คือการเฉือน แรงคู่ที่เท่ากันและสวนทางกันขนานกับผิว (Tangential forces) เรียกว่าแรงเฉือน (Shearing forces)\n\n- **ความเค้นเฉือน** = แรงเฉือน ÷ พื้นที่ผิวที่ถูกเฉือน ระวัง: A คือพื้นที่ของผิวที่ **ขนาน** กับแรง (ผิวบน) ไม่ใช่ผิวด้านข้าง\n- **ความเครียดเฉือน** = ระยะที่ผิวบนเลื่อนไป ΔL ÷ ระยะห่างระหว่างผิวทั้งสอง L₀ (ความสูงของก้อน)\n- เพราะ ΔL เล็กมาก `ΔL/L₀ ≈ γ` คือ **มุมเฉือน** ในหน่วยเรเดียน\n\n**มอดุลัสเฉือน** S = ความเค้นเฉือน ÷ ความเครียดเฉือน ของไหลไม่มีมอดุลัสเฉือน เพราะของไหลที่อยู่นิ่งต้านแรงเฉือนไม่ได้ (มันไหลไปเลย) แท่นยางรองเครื่องยนต์ (Engine mount) ทำงานด้วยการเฉือน: แรงด้านข้าง F ทำให้เลื่อน `x = F L₀/(S A)` จึงทำตัวเหมือนสปริงที่ `k = SA/L₀` ถ้าเครื่องตั้งบนแท่นยาง n ก้อนที่เหมือนกัน แต่ละก้อนรับ F/n (เท่ากับสปริงต่อขนานกัน `k_{รวม} = n·SA/L₀`) และเครื่องมวล m จะสั่นไปมาด้านข้างด้วยความถี่ `f = (1/(2π))√(k_{รวม}/m)`',
        en: 'Picture a block of jelly on a plate. Push the top sideways with your palm while the bottom sticks to the plate: the block leans into a parallelogram. **The volume does not change, only the shape.** That is shear. The equal and opposite forces parallel to the faces (tangential forces) are the shearing forces.\n\n- **Shear stress** = tangential force ÷ area of the sheared face. Careful: A is the face **parallel** to the force (the top face), not a side face.\n- **Shear strain** = distance the top moves, ΔL, ÷ the distance between the two faces, L₀ (the block’s height).\n- Since ΔL is tiny, `ΔL/L₀ ≈ γ`, the **shear angle** in radians.\n\nThe **shear modulus** S = shear stress ÷ shear strain. Fluids have no shear modulus: a fluid at rest cannot resist a shearing force (it simply flows). Rubber engine mounts work in shear: a sideways force F moves them `x = F L₀/(S A)`, so each acts like a spring with `k = SA/L₀`. An engine sitting on n identical mounts shares F among them, F/n each (springs in parallel, `k_total = n·SA/L₀`), and an engine of mass m vibrates sideways at `f = (1/(2π))√(k_total/m)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'มอดุลัสเฉือน', en: 'Shear modulus' },
      expr: 'S = (F/A) / (ΔL/L₀) = F L₀ / (A ΔL)      S ≈ F / (A γ)',
      vars: [
        { sym: 'F/A', meaning: { th: 'ความเค้นเฉือน: A คือพื้นที่ผิวที่ขนานกับแรง (m²)', en: 'shear stress: A is the face parallel to F (m²)' } },
        { sym: 'ΔL', meaning: { th: 'ระยะที่ผิวบนเลื่อนเทียบกับผิวล่าง (m)', en: 'sideways shift of the top face relative to the bottom (m)' } },
        { sym: 'L₀', meaning: { th: 'ระยะห่างระหว่างสองผิว (ความหนา) (m)', en: 'distance between the two faces (the thickness) (m)' } },
        { sym: 'γ', meaning: { th: 'มุมเฉือน (rad) ≈ ΔL/L₀', en: 'shear angle (rad) ≈ ΔL/L₀' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างโจทย์', en: 'Worked examples' } },
    {
      kind: 'example',
      q: {
        th: 'ขวดวัดเปล่ามีมวล 120.0 g เมื่อบรรจุน้ำเต็มมีมวล 370.0 g และเมื่อบรรจุน้ำมันเชื้อเพลิงเต็มมีมวล 320.0 g น้ำมันมีความหนาแน่นเท่าใด (น้ำ 1000 kg/m³)',
        en: 'An empty flask has a mass of 120.0 g. Full of water it is 370.0 g, and full of fuel it is 320.0 g. What is the density of the fuel? (water = 1000 kg/m³)',
      },
      choices: ['1250 kg/m³', '865 kg/m³', '800 kg/m³', '0.800 kg/m³', NONE],
      answer: 2,
      steps: [
        { th: 'ลบมวลขวดก่อน: น้ำ `370.0 − 120.0 = 250.0 g` น้ำมัน `320.0 − 120.0 = 200.0 g` ปริมาตรเท่ากันทั้งคู่ (เต็มขวด) ปริมาตรขวด = `250.0 g ÷ 1.00 g/cm³ = 250.0 cm³`', en: 'Subtract the flask first: water `370.0 − 120.0 = 250.0 g`, fuel `320.0 − 120.0 = 200.0 g`. Both fill the same volume: `250.0 g ÷ 1.00 g/cm³ = 250.0 cm³`.' },
        { th: '`{sp gr} = 200.0/250.0 = 0.800` ดังนั้น `ρ = 0.800 × 1000 = 800 kg/m³` ตอบ C', en: '`{sp gr} = 200.0/250.0 = 0.800`, so `ρ = 0.800 × 1000 = 800 kg/m³`. Answer C.' },
        { th: '865 kg/m³ มาจากลืมลบมวลขวด (320/370) 1250 kg/m³ คือกลับเศษส่วน และ 0.800 kg/m³ คือได้ sp gr ถูกแต่ลืมคูณ 1000', en: '865 kg/m³ forgets to subtract the flask (320/370); 1250 kg/m³ inverts the ratio; 0.800 kg/m³ has the right sp gr but forgets the × 1000.' },
      ],
      calc: { got: () => ((320 - 120) / (370 - 120)) * 1000, want: 800 },
    },
    {
      kind: 'example',
      q: {
        th: 'สายควบคุมเหล็กกล้าของเครื่องบิน ยาว 12.0 m เส้นผ่านศูนย์กลาง 3.20 mm ถูกขึงด้วยแรงตึง 1800 N ถ้า Y = 200 GPa สายยืดออกเท่าใด',
        en: 'A steel aircraft control cable is 12.0 m long and 3.20 mm in diameter. It is tensioned to 1800 N. With Y = 200 GPa, how much does it stretch?',
      },
      choices: ['3.36 mm', '13.4 mm', '42.2 mm', NONE],
      answer: 1,
      steps: [
        { th: 'รัศมี `r = 1.60 mm = 1.60 × 10⁻³ m` พื้นที่ `A = πr² = π(1.60 × 10⁻³)² = 8.04 × 10⁻⁶ m²`', en: 'Radius `r = 1.60 mm = 1.60 × 10⁻³ m`; area `A = πr² = π(1.60 × 10⁻³)² = 8.04 × 10⁻⁶ m²`.' },
        { th: '`ΔL = F L₀/(A Y) = (1800 × 12.0)/(8.04 × 10⁻⁶ × 2.00 × 10¹¹) = 21,600/(1.608 × 10⁶) = 0.0134 m = 13.4 mm` ตอบ B', en: '`ΔL = F L₀/(A Y) = (1800 × 12.0)/(8.04 × 10⁻⁶ × 2.00 × 10¹¹) = 21,600/(1.608 × 10⁶) = 0.0134 m = 13.4 mm`. Answer B.' },
        { th: '3.36 mm คือเอาเส้นผ่านศูนย์กลางเป็นรัศมี (พื้นที่โต 4 เท่า ยืดเหลือ 1/4) 42.2 mm คือลืม π ในพื้นที่ (ใช้ A = r²)', en: '3.36 mm uses the diameter as the radius (4 times the area, a quarter of the stretch); 42.2 mm forgets the π in the area (uses A = r²).' },
      ],
      calc: { got: () => ((1800 * 12) / (PI * 1.6e-3 ** 2 * 200e9)) * 1000, want: 13.4, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'น้ำมันไฮดรอลิก 2.0 L ในระบบของเครื่องบินถูกเพิ่มความดันขึ้น 20 MPa ถ้ามอดุลัสเชิงปริมาตรของน้ำมันคือ 1.6 GPa ปริมาตรลดลงเท่าใด',
        en: 'In an aircraft system, 2.0 L of hydraulic fluid has its pressure raised by 20 MPa. The fluid’s bulk modulus is 1.6 GPa. By how much does its volume decrease?',
      },
      choices: ['2.5 mL', '0.025 mL', '250 mL', '25 mL', NONE],
      answer: 3,
      steps: [
        { th: '`ΔV = −V₀ ΔP/B` ใช้ V₀ เป็น mL ได้เลย: `V₀ = 2.0 L = 2000 mL`', en: '`ΔV = −V₀ ΔP/B`. Keep V₀ in mL: `V₀ = 2.0 L = 2000 mL`.' },
        { th: '`ΔV = −2000 × (20 × 10⁶)/(1.6 × 10⁹) = −2000 × 0.0125 = −25 mL` ปริมาตรลดลง 25 mL (1.25%) ตอบ D', en: '`ΔV = −2000 × (20 × 10⁶)/(1.6 × 10⁹) = −2000 × 0.0125 = −25 mL`, a 25 mL (1.25%) decrease. Answer D.' },
        { th: 'คำตอบอื่นคือคำนำหน้าหน่วยพลาด: 250 mL ใช้ B เป็น 0.16 GPa, 2.5 mL ใช้ B เป็น 16 GPa และ 0.025 mL คือได้ 0.025 ซึ่งเป็นลิตรแต่เขียนเป็น mL', en: 'The others are prefix slips: 250 mL takes B as 0.16 GPa, 2.5 mL takes it as 16 GPa, and 0.025 mL is the answer in litres labelled as mL.' },
      ],
      calc: { got: () => (2000 * 20e6) / 1.6e9, want: 25 },
    },
    {
      kind: 'example',
      q: {
        th: 'แผ่นยางกันสั่นขนาดผิวบน 5.0 cm × 5.0 cm หนา 2.0 cm ผิวล่างยึดติดพื้น ออกแรง 50 N ขนานกับผิวบน ถ้ามอดุลัสเฉือนของยางคือ 0.80 MPa ผิวบนเลื่อนไปด้านข้างเท่าใด',
        en: 'A rubber vibration pad has a 5.0 cm × 5.0 cm top face and is 2.0 cm thick, with its bottom fixed. A 50 N force acts parallel to the top face. The rubber’s shear modulus is 0.80 MPa. How far does the top face shift sideways?',
      },
      choices: ['0.50 mm', '1.25 mm', '0.025 mm', '5.0 mm', NONE],
      answer: 0,
      steps: [
        { th: 'พื้นที่ที่ถูกเฉือนคือผิวบน `A = 0.050 × 0.050 = 2.5 × 10⁻³ m²` ความเค้นเฉือน `= 50/(2.5 × 10⁻³) = 2.0 × 10⁴ Pa`', en: 'The sheared face is the top: `A = 0.050 × 0.050 = 2.5 × 10⁻³ m²`. Shear stress `= 50/(2.5 × 10⁻³) = 2.0 × 10⁴ Pa`.' },
        { th: 'ความเครียด `γ = ความเค้น/S = (2.0 × 10⁴)/(0.80 × 10⁶) = 0.025 rad` ระยะเลื่อน `ΔL = γ L₀ = 0.025 × 2.0 cm = 0.050 cm = 0.50 mm` ตอบ A', en: 'Strain `γ = stress/S = (2.0 × 10⁴)/(0.80 × 10⁶) = 0.025 rad`. Shift `ΔL = γ L₀ = 0.025 × 2.0 cm = 0.050 cm = 0.50 mm`. Answer A.' },
        { th: '1.25 mm ใช้ด้าน 5.0 cm แทนความหนา 2.0 cm, 0.025 mm คือเอาค่าความเครียดมาตอบเป็น mm และ 5.0 mm คือแปลง 0.050 cm เป็น mm ผิด', en: '1.25 mm uses the 5.0 cm side instead of the 2.0 cm thickness; 0.025 mm reports the strain as if it were millimetres; 5.0 mm mis-converts 0.050 cm to mm.' },
      ],
      calc: { got: () => (50 / (0.05 * 0.05) / 0.8e6) * 20, want: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ลวด B ทำจากวัสดุเดียวกับลวด A แต่ยาวเป็น 2 เท่าและมีเส้นผ่านศูนย์กลางเป็น 2 เท่า แขวนน้ำหนักเท่ากัน ลวด B ยืดเป็นกี่เท่าของลวด A',
        en: 'Wire B is the same material as wire A but twice as long and twice the diameter. Both carry the same load. How does B’s extension compare with A’s?',
      },
      choices: [
        { th: '2 เท่า', en: 'Twice' },
        { th: 'เท่ากัน', en: 'The same' },
        { th: '4 เท่า', en: 'Four times' },
        { th: '1/4 เท่า', en: 'One quarter' },
        { th: 'ครึ่งหนึ่ง', en: 'Half' },
      ],
      answer: 4,
      steps: [
        { th: '`ΔL = F L₀/(A Y)` วัสดุเดียวกัน Y เท่ากัน แรงเท่ากัน ดังนั้น `ΔL ∝ L₀/A ∝ L₀/d²`', en: '`ΔL = F L₀/(A Y)`. Same material (same Y) and same force, so `ΔL ∝ L₀/A ∝ L₀/d²`.' },
        { th: 'ลวด B: `2/2² = 2/4 = 1/2` ยืดเป็นครึ่งหนึ่งของ A ตอบ E (ถ้าลืมยกกำลังสองของเส้นผ่านศูนย์กลางจะได้ "เท่ากัน" ผิด)', en: 'Wire B: `2/2² = 2/4 = 1/2`, half of A’s stretch. Answer E. (Forgetting to square the diameter gives "the same", which is wrong.)' },
      ],
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ของเหลวมีความถ่วงจำเพาะ 1.15 ความหนาแน่นเท่าใด', en: 'A liquid has a specific gravity of 1.15. What is its density?' },
      choices: ['1.15 kg/m³', '115 kg/m³', '1150 kg/m³', '11,500 kg/m³'],
      answer: 2,
      why: { th: '`ρ = ({sp gr})(1000 kg/m³) = 1.15 × 1000 = 1150 kg/m³` (หรือ 1.15 g/cm³) ตัวเลือก 1.15 kg/m³ คือลืมคูณ 1000', en: '`ρ = ({sp gr})(1000 kg/m³) = 1.15 × 1000 = 1150 kg/m³` (or 1.15 g/cm³). The 1.15 kg/m³ choice forgets the × 1000.' },
      calc: { got: () => 1.15 * 1000, want: 1150 },
    },
    {
      kind: 'check',
      q: { th: 'ความเครียด (Strain) มีหน่วยใด', en: 'What is the unit of strain?' },
      choices: ['Pa', 'N', 'm', { th: 'ไม่มีหน่วย', en: 'It has no unit' }],
      answer: 3,
      why: { th: 'ความเครียดคือความยาวที่เปลี่ยน ÷ ความยาวเดิม หน่วยตัดกันหมด ส่วน Pa เป็นหน่วยของความเค้นและมอดุลัส', en: 'Strain is a change in length ÷ the original length, so the units cancel. Pa is the unit of stress and of the moduli.' },
    },
    {
      kind: 'check',
      q: { th: 'ก้อนโลหะจมลงไปในทะเลลึก ถูกน้ำบีบจากทุกด้าน ปริมาตรลดลงเล็กน้อย มอดุลัสใดเกี่ยวข้อง', en: 'A metal block sinks into the deep sea and is squeezed from all sides, shrinking slightly. Which modulus applies?' },
      choices: [{ th: 'มอดุลัสของยัง', en: "Young's modulus" }, { th: 'มอดุลัสเชิงปริมาตร', en: 'Bulk modulus' }, { th: 'มอดุลัสเฉือน', en: 'Shear modulus' }, { th: 'ความถ่วงจำเพาะ', en: 'Specific gravity' }],
      answer: 1,
      why: { th: 'ความดันเท่ากันทุกด้าน ปริมาตรเปลี่ยน รูปทรงไม่เปลี่ยน คือมอดุลัสเชิงปริมาตร `B = −ΔP/(ΔV/V₀)` (Y ใช้กับการยืดตามแนวยาว S ใช้กับการเปลี่ยนรูปทรงโดยปริมาตรคงที่)', en: 'Equal pressure on every side changes the volume, not the shape: the bulk modulus `B = −ΔP/(ΔV/V₀)`. (Y is for stretching along a length; S is for a shape change at constant volume.)' },
    },
    {
      kind: 'check',
      q: { th: 'แท่งเหล็กกล้า (Y ≈ 200 GPa) และแท่งอะลูมิเนียม (Y ≈ 70 GPa) ขนาดเท่ากัน รับแรงดึงเท่ากัน ข้อใดถูก', en: 'A steel rod (Y ≈ 200 GPa) and an aluminium rod (Y ≈ 70 GPa) of the same size carry the same tension. Which is true?' },
      choices: [
        { th: 'อะลูมิเนียมยืดมากกว่า ราว 3 เท่า', en: 'The aluminium stretches more, about 3 times as much' },
        { th: 'เหล็กยืดมากกว่า ราว 3 เท่า', en: 'The steel stretches more, about 3 times as much' },
        { th: 'ยืดเท่ากัน เพราะขนาดและแรงเท่ากัน', en: 'They stretch equally, since size and force are the same' },
        { th: 'ความเค้นในอะลูมิเนียมสูงกว่า', en: 'The stress in the aluminium is higher' },
      ],
      answer: 0,
      why: { th: 'ความเค้น F/A เท่ากัน (D ผิด) แต่ `ΔL ∝ 1/Y` ดังนั้นอะลูมิเนียมยืดมากกว่า `200/70 ≈ 2.9` เท่า', en: 'The stress F/A is the same (so not D), but `ΔL ∝ 1/Y`, so the aluminium stretches `200/70 ≈ 2.9` times as much.' },
    },
    {
      kind: 'check',
      q: { th: 'ดึงลวดทองแดงจนความเค้นเกินขีดจำกัดสภาพยืดหยุ่น แล้วปล่อยแรง จะเกิดอะไรขึ้น', en: 'A copper wire is loaded past its elastic limit and then unloaded. What happens?' },
      choices: [
        { th: 'กลับสู่ความยาวเดิมพอดี', en: 'It returns exactly to its original length' },
        { th: 'หดสั้นกว่าความยาวเดิม', en: 'It ends up shorter than before' },
        { th: 'ขาดทันทีที่เกินขีดจำกัด', en: 'It breaks the moment the limit is passed' },
        { th: 'ยาวกว่าเดิม มีการยืดค้างถาวร', en: 'It stays longer, with a permanent stretch' },
      ],
      answer: 3,
      why: { th: 'เกินขีดจำกัดสภาพยืดหยุ่นคือเกิดการเปลี่ยนรูปถาวร ปล่อยแล้วไม่กลับมาที่เดิม ส่วนการขาดเกิดที่จุดขาด ซึ่งสูงกว่าขีดจำกัดสภาพยืดหยุ่น', en: 'Past the elastic limit the deformation is permanent, so it does not come back. Breaking happens later, at the breaking point, well beyond the elastic limit.' },
    },
    {
      kind: 'check',
      q: { th: 'แท่งโลหะพื้นที่หน้าตัด 4.0 mm² รับแรงดึง 2.0 kN ความเค้นเท่าใด', en: 'A metal rod with a 4.0 mm² cross-section carries a 2.0 kN tension. What is the stress?' },
      choices: ['0.50 MPa', '500 MPa', '5.0 MPa', '50 MPa'],
      answer: 1,
      why: { th: '`A = 4.0 mm² = 4.0 × 10⁻⁶ m²` ดังนั้น `σ = 2000/(4.0 × 10⁻⁶) = 5.0 × 10⁸ Pa = 500 MPa` (0.50 MPa คือแปลง mm² ด้วย 10⁻³ และ 5.0 MPa คือแปลงด้วย 10⁻⁴ เหมือน cm² ที่ถูกคือ 1 mm² = 10⁻⁶ m²)', en: '`A = 4.0 mm² = 4.0 × 10⁻⁶ m²`, so `σ = 2000/(4.0 × 10⁻⁶) = 5.0 × 10⁸ Pa = 500 MPa`. (0.50 MPa converts mm² with 10⁻³ and 5.0 MPa with 10⁻⁴, as if it were cm²; correct is 1 mm² = 10⁻⁶ m².)' },
      calc: { got: () => 2000 / 4e-6 / 1e6, want: 500 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- **แปลงหน่วยก่อนแทนค่า:** cm² → m² คูณ 10⁻⁴, mm² → m² คูณ 10⁻⁶, cm³ หรือ mL → m³ คูณ 10⁻⁶, mg → kg คูณ 10⁻⁶, GPa = 10⁹ Pa\n- **เส้นผ่านศูนย์กลางไม่ใช่รัศมี:** `A = πd²/4`\n- "แขวนมวล 8 kg" แรงคือ `8 × 9.8 N` ไม่ใช่ 8 N\n- ความหนาแน่นของผสม = มวลรวม ÷ ปริมาตรรวม ไม่ใช่ค่าเฉลี่ยของความหนาแน่น\n- งานเฉือน: A คือผิวที่ขนานกับแรง L₀ คือความหนาระหว่างสองผิว\n- ลวดสี่เส้นช่วยกันรับของ: แต่ละเส้นรับ F/4\n- โจทย์อัตราส่วน (ยาว 2 เท่า หนา 2 เท่า) ไม่ต้องแทนตัวเลข ใช้ `ΔL ∝ F L₀/(d² Y)` เร็วกว่ามาก',
        en: 'Where people slip in this chapter:\n\n- **Convert before substituting:** cm² → m² × 10⁻⁴, mm² → m² × 10⁻⁶, cm³ or mL → m³ × 10⁻⁶, mg → kg × 10⁻⁶, GPa = 10⁹ Pa.\n- **Diameter is not radius:** `A = πd²/4`.\n- "A hanging 8 kg mass" means a force of `8 × 9.8 N`, not 8 N.\n- Mixture density = total mass ÷ total volume, not the average of the densities.\n- Shear: A is the face parallel to the force; L₀ is the thickness between the faces.\n- Four wires sharing a load: each carries F/4.\n- Ratio questions (twice as long, twice as thick) need no numbers: `ΔL ∝ F L₀/(d² Y)` is far quicker.',
      },
    },
    { kind: 'see', to: 'tang/physics/springs', label: { th: 'ทบทวน: กฎของฮุกและการสั่นของสปริง', en: "Review: Hooke's law and springs" } },
    { kind: 'see', to: 'tang/physics/fluids-static', label: { th: 'ต่อด้วย: ของไหลสถิต ความดันและแรงลอยตัว', en: 'Next up: fluids at rest, pressure and buoyancy' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'มอดุลัสของยังมีหน่วย SI ใด', en: "What is the SI unit of Young's modulus?" },
      choices: ['N/m', 'Pa', 'N·m', { th: 'ไม่มีหน่วย', en: 'No unit' }, NONE],
      answer: 1,
      explain: { th: '`Y = ความเค้น/ความเครียด` ความเครียดไม่มีหน่วย Y จึงมีหน่วยเดียวกับความเค้น คือ Pa (N/m²) ส่วน N/m เป็นหน่วยของค่าคงตัวสปริง k', en: '`Y = stress/strain` and strain has no unit, so Y has the unit of stress: Pa (N/m²). N/m is the unit of a spring constant k.' },
      lesson: 'tang/physics/elasticity',
    },
    {
      id: 'q2',
      q: { th: 'ก้อนวัสดุมวล 1.8 kg มีปริมาตร 600 cm³ ความหนาแน่นเท่าใด', en: 'A 1.8 kg block has a volume of 600 cm³. What is its density?' },
      choices: ['3.0 kg/m³', '300 kg/m³', '0.33 kg/m³', '30,000 kg/m³', NONE],
      answer: 4,
      explain: { th: '`V = 600 × 10⁻⁶ m³` ดังนั้น `ρ = 1.8/(6.0 × 10⁻⁴) = 3000 kg/m³` ไม่มีในตัวเลือก ตอบ E (3.0 kg/m³ คือ 3.0 g/cm³ แต่ใส่หน่วยผิด 300 และ 30,000 คือแปลง cm³ ผิดสิบเท่า 0.33 คือกลับเศษส่วน)', en: '`V = 600 × 10⁻⁶ m³`, so `ρ = 1.8/(6.0 × 10⁻⁴) = 3000 kg/m³`, which is not listed: answer E. (3.0 kg/m³ is the 3.0 g/cm³ figure with the wrong unit; 300 and 30,000 are tenfold slips in the cm³ conversion; 0.33 inverts the ratio.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => 1.8 / 600e-6, want: 3000 },
    },
    {
      id: 'q3',
      q: { th: 'เติมน้ำมันเชื้อเพลิงที่มีความถ่วงจำเพาะ 0.80 จำนวน 250 L มวลของน้ำมันเท่าใด', en: 'A tank takes 250 L of fuel with a specific gravity of 0.80. What is the mass of the fuel?' },
      choices: ['200 kg', '312.5 kg', '0.20 kg', '250 kg', NONE],
      answer: 0,
      explain: { th: '`ρ = 0.80 × 1000 = 800 kg/m³`, `V = 250 L = 0.250 m³` ดังนั้น `m = ρV = 800 × 0.250 = 200 kg` (312.5 kg คือหารด้วย 0.80 แทนการคูณ 250 kg คือคิดเหมือนเป็นน้ำ)', en: '`ρ = 0.80 × 1000 = 800 kg/m³`, `V = 250 L = 0.250 m³`, so `m = ρV = 800 × 0.250 = 200 kg`. (312.5 kg divides by 0.80 instead of multiplying; 250 kg treats it as water.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => 0.8 * 1000 * 0.25, want: 200 },
    },
    {
      id: 'q4',
      q: { th: 'รีดอะลูมิเนียม (2700 kg/m³) มวล 2.70 kg เป็นแผ่นฟอยล์พื้นที่ 50.0 m² ฟอยล์หนาเท่าใด', en: 'Aluminium (2700 kg/m³) of mass 2.70 kg is rolled into foil with an area of 50.0 m². How thick is the foil?' },
      choices: ['2.0 μm', '20 μm', '200 μm', '2.0 mm', NONE],
      answer: 1,
      explain: { th: '`V = m/ρ = 2.70/2700 = 1.00 × 10⁻³ m³` แผ่นบางมี `V = A·t` ดังนั้น `t = V/A = 1.00 × 10⁻³/50.0 = 2.0 × 10⁻⁵ m = 20 μm`', en: '`V = m/ρ = 2.70/2700 = 1.00 × 10⁻³ m³`. For a sheet `V = A·t`, so `t = V/A = 1.00 × 10⁻³/50.0 = 2.0 × 10⁻⁵ m = 20 μm`.' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => (2.7 / 2700 / 50) * 1e6, want: 20 },
    },
    {
      id: 'q5',
      q: { th: 'ผสมของเหลว A (800 kg/m³) 3.0 L กับน้ำ (1000 kg/m³) 1.0 L สมมติว่าปริมาตรรวมกันได้ตรง ๆ ของผสมมีความหนาแน่นเท่าใด', en: '3.0 L of liquid A (800 kg/m³) is mixed with 1.0 L of water (1000 kg/m³). Assuming the volumes simply add, what is the density of the mixture?' },
      choices: ['900 kg/m³', '950 kg/m³', '800 kg/m³', '850 kg/m³', NONE],
      answer: 3,
      explain: { th: 'มวลรวม `= 800 × 0.0030 + 1000 × 0.0010 = 2.4 + 1.0 = 3.4 kg` ปริมาตรรวม `= 0.0040 m³` ดังนั้น `ρ = 3.4/0.0040 = 850 kg/m³` (900 คือเฉลี่ยความหนาแน่นตรง ๆ ซึ่งผิดเพราะปริมาตรไม่เท่ากัน 950 คือสลับน้ำหนักถ่วง)', en: 'Total mass `= 800 × 0.0030 + 1000 × 0.0010 = 2.4 + 1.0 = 3.4 kg`; total volume `= 0.0040 m³`; so `ρ = 3.4/0.0040 = 850 kg/m³`. (900 simply averages the densities, wrong because the volumes differ; 950 swaps the weightings.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => (800 * 0.003 + 1000 * 0.001) / 0.004, want: 850 },
    },
    {
      id: 'q6',
      q: { th: 'สายเคเบิลเส้นผ่านศูนย์กลาง 4.0 mm แขวนสินค้ามวล 600 kg ความเค้นในสายเท่าใด (g = 9.8 m/s²)', en: 'A 4.0 mm diameter cable holds a 600 kg load. What is the stress in the cable? (g = 9.8 m/s²)' },
      choices: ['117 MPa', '47.7 MPa', '468 MPa', '1870 MPa', NONE],
      answer: 2,
      explain: { th: '`F = 600 × 9.8 = 5880 N`, `A = π(2.0 × 10⁻³)² = 1.257 × 10⁻⁵ m²` ดังนั้น `σ = 5880/(1.257 × 10⁻⁵) = 4.68 × 10⁸ Pa = 468 MPa` (117 MPa ใช้เส้นผ่านศูนย์กลางเป็นรัศมี 47.7 MPa ลืมคูณ g 1870 MPa ใช้รัศมี 1.0 mm คือหารครึ่งสองครั้ง)', en: '`F = 600 × 9.8 = 5880 N`, `A = π(2.0 × 10⁻³)² = 1.257 × 10⁻⁵ m²`, so `σ = 5880/(1.257 × 10⁻⁵) = 4.68 × 10⁸ Pa = 468 MPa`. (117 MPa uses the diameter as the radius; 47.7 MPa forgets g; 1870 MPa uses r = 1.0 mm, halving the diameter twice.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => (600 * g) / (PI * 2e-3 ** 2) / 1e6, want: 468, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'ลวดยาว 2.0 m พื้นที่หน้าตัด 0.50 mm² แขวนน้ำหนัก 100 N แล้วยืด 2.0 mm มอดุลัสของยังของลวดเท่าใด', en: 'A wire 2.0 m long with a 0.50 mm² cross-section stretches 2.0 mm under a 100 N load. What is its Young’s modulus?' },
      choices: ['20 GPa', '2.0 GPa', '2000 GPa', '200 GPa', NONE],
      answer: 3,
      explain: { th: '`Y = F L₀/(A ΔL) = (100 × 2.0)/(0.50 × 10⁻⁶ × 2.0 × 10⁻³) = 200/(1.0 × 10⁻⁹) = 2.0 × 10¹¹ Pa = 200 GPa` (ตัวเลือกอื่นคือแปลง mm² หรือ mm ผิดหลัก)', en: '`Y = F L₀/(A ΔL) = (100 × 2.0)/(0.50 × 10⁻⁶ × 2.0 × 10⁻³) = 200/(1.0 × 10⁻⁹) = 2.0 × 10¹¹ Pa = 200 GPa`. (The others are slips converting mm² or mm.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => (100 * 2) / (0.5e-6 * 2e-3) / 1e9, want: 200 },
    },
    {
      id: 'q8',
      q: { th: 'มอดุลัสของยังของลวดเส้นหนึ่งขึ้นกับสิ่งใด', en: "The Young's modulus of a wire depends on:" },
      choices: [
        { th: 'ความยาวของลวด', en: 'the length of the wire' },
        { th: 'พื้นที่หน้าตัดของลวด', en: 'its cross-sectional area' },
        { th: 'ชนิดของวัสดุเท่านั้น', en: 'the material only' },
        { th: 'น้ำหนักที่แขวน', en: 'the load hung on it' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'Y เป็นสมบัติของวัสดุ ความยาว ความหนา และแรงมีผลต่อระยะยืด ΔL แต่ไม่เปลี่ยน Y (ต่างจากค่าคงตัวสปริง `k = AY/L₀` ที่ขึ้นกับขนาด)', en: 'Y is a property of the material. Length, thickness and load change the extension ΔL, not Y (unlike the spring constant `k = AY/L₀`, which depends on the dimensions).' },
      lesson: 'tang/physics/elasticity',
    },
    {
      id: 'q9',
      q: { th: 'น้ำมีมอดุลัสเชิงปริมาตร 2.2 GPa ที่ความลึกในทะเลที่ความดันเพิ่มขึ้น 11 MPa ปริมาตรของน้ำลดลงกี่เปอร์เซ็นต์', en: 'Water has a bulk modulus of 2.2 GPa. Deep in the ocean the pressure is 11 MPa higher. By what percentage does a volume of water shrink?' },
      choices: ['0.50%', '5.0%', '0.050%', '2.0%', NONE],
      answer: 0,
      explain: { th: '`−ΔV/V₀ = ΔP/B = (11 × 10⁶)/(2.2 × 10⁹) = 0.0050 = 0.50%` น้ำอัดตัวได้น้อยมาก แม้ลึกเป็นกิโลเมตร', en: '`−ΔV/V₀ = ΔP/B = (11 × 10⁶)/(2.2 × 10⁹) = 0.0050 = 0.50%`. Water barely compresses, even a kilometre down.' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => (11e6 / 2.2e9) * 100, want: 0.5 },
    },
    {
      id: 'q10',
      q: { th: 'ของเหลวมีมอดุลัสเชิงปริมาตร 2.5 GPa สภาพอัดได้ (Compressibility) เท่าใด', en: 'A liquid has a bulk modulus of 2.5 GPa. What is its compressibility?' },
      choices: ['2.5 × 10⁹ Pa⁻¹', '4.0 × 10⁻⁹ Pa⁻¹', '2.5 × 10⁻⁹ Pa⁻¹', '4.0 × 10⁻¹⁰ Pa⁻¹', NONE],
      answer: 3,
      explain: { th: '`K = 1/B = 1/(2.5 × 10⁹ Pa) = 4.0 × 10⁻¹⁰ Pa⁻¹` (4.0 × 10⁻⁹ คือเลขชี้กำลังพลาด และ 2.5 × 10⁹ คือลืมกลับเศษส่วน)', en: '`K = 1/B = 1/(2.5 × 10⁹ Pa) = 4.0 × 10⁻¹⁰ Pa⁻¹`. (4.0 × 10⁻⁹ slips the exponent; 2.5 × 10⁹ forgets to take the reciprocal.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => 1 / 2.5e9, want: 4.0e-10, tol: 1e-13 },
    },
    {
      id: 'q11',
      q: { th: 'ก้อนยางลูกบาศก์ขอบยาว 10.0 cm ผิวล่างยึดไว้ ออกแรง 400 N ขนานกับผิวบน ผิวบนเลื่อนไป 2.0 mm มอดุลัสเฉือนของยางเท่าใด', en: 'A rubber cube of edge 10.0 cm has its bottom fixed. A 400 N force parallel to the top face shifts the top 2.0 mm. What is the rubber’s shear modulus?' },
      choices: ['40 kPa', '2.0 MPa', '0.20 MPa', NONE],
      answer: 1,
      explain: { th: 'ความเค้น `= 400/(0.100 × 0.100) = 4.0 × 10⁴ Pa` ความเครียด `= 2.0 mm ÷ 100 mm = 0.020` ดังนั้น `S = 4.0 × 10⁴/0.020 = 2.0 × 10⁶ Pa = 2.0 MPa` (40 kPa คือความเค้นเฉย ๆ ลืมหารความเครียด 0.20 MPa คือคิดความสูง 10.0 cm เป็น 10 mm ตอนหาความเครียด ได้ 0.20 แทน 0.020)', en: 'Stress `= 400/(0.100 × 0.100) = 4.0 × 10⁴ Pa`; strain `= 2.0 mm ÷ 100 mm = 0.020`; so `S = 4.0 × 10⁴/0.020 = 2.0 × 10⁶ Pa = 2.0 MPa`. (40 kPa is just the stress; 0.20 MPa takes the 10.0 cm height as 10 mm in the strain, getting 0.20 instead of 0.020.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => 400 / (0.1 * 0.1) / (2 / 100) / 1e6, want: 2.0 },
    },
    {
      id: 'q12',
      q: { th: 'ลวดเหล็กกล้ายาว 2.0 m พื้นที่หน้าตัด 1.0 mm² (Y = 200 GPa) แขวนมวล 10 kg แล้วดึงลงเล็กน้อยปล่อย มวลสั่นขึ้นลงด้วยคาบเท่าใด', en: 'A steel wire 2.0 m long with a 1.0 mm² cross-section (Y = 200 GPa) holds a 10 kg mass, which is pulled down slightly and released. What is the period of its vertical oscillation?' },
      choices: ['0.010 s', '15.9 s', '0.063 s', '628 s', NONE],
      answer: 2,
      explain: { th: '`k = AY/L₀ = (1.0 × 10⁻⁶ × 2.0 × 10¹¹)/2.0 = 1.0 × 10⁵ N/m` แล้ว `T = 2π√(m/k) = 2π√(10/10⁵) = 2π × 0.010 = 0.063 s` (0.010 s ลืม 2π, 15.9 คือความถี่ในหน่วย Hz ไม่ใช่คาบ 628 s คือกลับ m/k)', en: '`k = AY/L₀ = (1.0 × 10⁻⁶ × 2.0 × 10¹¹)/2.0 = 1.0 × 10⁵ N/m`, then `T = 2π√(m/k) = 2π√(10/10⁵) = 2π × 0.010 = 0.063 s`. (0.010 s forgets 2π; 15.9 is the frequency in Hz, not the period; 628 s inverts m/k.)' },
      lesson: 'tang/physics/elasticity',
      calc: { got: () => 2 * PI * Math.sqrt(10 / ((1e-6 * 200e9) / 2)), want: 0.063, tol: 0.0005 },
    },
    {
      id: 'q13',
      q: { th: 'ลวดสองเส้นวัสดุเดียวกัน ยาวเท่ากัน ลวด Q มีเส้นผ่านศูนย์กลางครึ่งหนึ่งของลวด P แขวนน้ำหนักเท่ากัน ลวด Q ยืดเป็นกี่เท่าของ P', en: 'Two wires of the same material and length carry the same load. Wire Q has half the diameter of wire P. How does Q’s extension compare with P’s?' },
      choices: [{ th: '4 เท่า', en: '4 times' }, { th: '2 เท่า', en: '2 times' }, { th: 'ครึ่งหนึ่ง', en: 'Half' }, { th: '1/4 เท่า', en: 'One quarter' }, { th: 'เท่ากัน', en: 'The same' }],
      answer: 0,
      explain: { th: '`ΔL ∝ 1/A ∝ 1/d²` เส้นผ่านศูนย์กลางครึ่งหนึ่ง พื้นที่เหลือ 1/4 ระยะยืดจึงเป็น 4 เท่า (2 เท่าคือลืมยกกำลังสอง)', en: '`ΔL ∝ 1/A ∝ 1/d²`. Half the diameter means a quarter of the area, so 4 times the stretch. (2 times forgets to square.)' },
      lesson: 'tang/physics/elasticity',
    },
  ],
};

// ─── Ch. 13 · Fluids at rest ─────────────────────────────────────────────────

const fluidsStatic: Lesson = {
  id: 'fluids-static',
  title: { th: 'ของไหลสถิต: ความดัน ปาสกาล และอาร์คิมิดีส', en: "Fluids at rest: pressure, Pascal and Archimedes" },
  summary: {
    th: 'ความดันเฉลี่ย P = F/A ความดันบรรยากาศมาตรฐานและหน่วยต่าง ๆ (atm, mmHg, hPa, lb/in²) ความดันเกจกับความดันสัมบูรณ์ ความดันของของเหลว P = ρgh บารอมิเตอร์และมาโนมิเตอร์ หลักของปาสกาลกับเครื่องอัดไฮดรอลิก และหลักของอาร์คิมิดีสกับแรงลอยตัว การลอย และบอลลูน',
    en: "Average pressure P = F/A, standard atmospheric pressure and its units (atm, mmHg, hPa, lb/in²), gauge vs absolute pressure, hydrostatic pressure P = ρgh, barometers and manometers, Pascal's principle and the hydraulic press, and Archimedes' principle: buoyancy, floating and balloons.",
  },
  minutes: 35,
  group: PHY.matter,
  ref: SCHAUM(13),
  covers: ['S13:average-pressure', 'S13:standard-atmospheric-pressure', 'S13:hydrostatic-pressure', 'S13:pascal-s-principle', 'S13:archimedes-principle'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Pressure (P)', th: 'ความดัน', note: { th: 'แรงตั้งฉากต่อพื้นที่ เป็นสเกลาร์', en: 'normal force per area, a scalar' } },
        { en: 'Pascal (Pa) = N/m²', th: 'พาสคัล', note: { th: '1 hPa = 100 Pa = 1 mb', en: '1 hPa = 100 Pa = 1 mb' } },
        { en: 'Atmospheric pressure', th: 'ความดันบรรยากาศ' },
        { en: 'Standard atmosphere (atm)', th: 'บรรยากาศมาตรฐาน', note: { th: '1 atm = 1.013 × 10⁵ Pa = 760 mmHg', en: '1 atm = 1.013 × 10⁵ Pa = 760 mmHg' } },
        { en: 'Torr / mmHg', th: 'ทอร์ / มิลลิเมตรปรอท' },
        { en: 'Gauge pressure', th: 'ความดันเกจ', note: { th: 'ความดันที่เกินความดันบรรยากาศ', en: 'pressure above atmospheric' } },
        { en: 'Absolute pressure', th: 'ความดันสัมบูรณ์', note: { th: '= ความดันบรรยากาศ + ความดันเกจ', en: '= atmospheric + gauge' } },
        { en: 'Hydrostatic pressure', th: 'ความดันของของเหลว (ความดันไฮโดรสแตติก)' },
        { en: 'Barometer', th: 'บารอมิเตอร์ (เครื่องวัดความดันบรรยากาศ)' },
        { en: 'Manometer', th: 'มาโนมิเตอร์ (หลอดรูปตัวยูวัดความดัน)' },
        { en: "Pascal's principle", th: 'หลักของปาสกาล' },
        { en: 'Hydraulic press', th: 'เครื่องอัดไฮดรอลิก' },
        { en: "Archimedes' principle", th: 'หลักของอาร์คิมิดีส' },
        { en: 'Buoyant force (F_B)', th: 'แรงลอยตัว', note: { th: '= น้ำหนักของของไหลที่ถูกแทนที่', en: '= weight of the fluid displaced' } },
        { en: 'Apparent weight', th: 'น้ำหนักปรากฏ', note: { th: 'น้ำหนักที่ชั่งได้ขณะจมในของไหล', en: 'what a scale reads while the object is in a fluid' } },
      ],
    },

    { kind: 'heading', text: { th: '1. ความดันเฉลี่ย (Average pressure)', en: '1. Average pressure' } },
    {
      kind: 'text',
      body: {
        th: '**ความดัน** คือแรงที่กระทำ **ตั้งฉาก** กับผิวหารด้วยพื้นที่ที่แรงนั้นกระจายอยู่ หน่วยคือพาสคัล `1 Pa = 1 N/m²` (หน่วยเล็กมาก ใช้ kPa, MPa และ hPa กันบ่อย) ถ้าแรงเอียง ให้ใช้เฉพาะส่วนประกอบที่ตั้งฉากกับผิว\n\nแรงเท่ากัน พื้นที่ยิ่งเล็ก ความดันยิ่งสูง: มีดคมตัดง่าย ส้นเข็มกดพื้นไม้เป็นรอย แต่รถถังที่หนักมากมีสายพานกว้างจึงไม่จมดิน ความดันที่วัตถุตั้งอยู่กดพื้น = น้ำหนัก ÷ พื้นที่สัมผัส\n\nในของไหล ความดันที่จุดหนึ่ง **กระทำทุกทิศทางเท่ากัน** และแรงจากความดันตั้งฉากกับผิวใด ๆ ที่สัมผัสเสมอ ความดันจึงเป็น **สเกลาร์** ไม่มีทิศ (แรงที่เกิดจากความดันจึงมีทิศ คือตั้งฉากกับผิว) อากาศในห้องจึงดันกระจกหน้าต่างด้วยแรงหลายหมื่นนิวตัน แต่กระจกไม่แตก เพราะอากาศอีกด้านดันกลับด้วยแรงเกือบเท่ากัน สิ่งที่ทำให้เกิดแรงลัพธ์คือ **ผลต่างความดัน** เช่น หน้าต่างห้องโดยสารเครื่องบินที่ข้างในความดันสูงกว่าข้างนอกมากขณะบินสูง',
        en: '**Pressure** is the force acting **perpendicular** to a surface divided by the area it is spread over. Its unit is the pascal, `1 Pa = 1 N/m²` (tiny, so kPa, MPa and hPa are common). If a force is slanted, use only its component normal to the surface.\n\nFor the same force, a smaller area gives a larger pressure: a sharp knife cuts easily and a stiletto heel dents a wooden floor, while a heavy tank on wide tracks does not sink. The pressure an object exerts on the floor is its weight ÷ the contact area.\n\nIn a fluid, the pressure at a point **acts equally in all directions**, and the force it produces is always perpendicular to any surface it touches. Pressure is therefore a **scalar** (the force it makes has a direction: normal to the surface). The air in a room pushes on a window with tens of thousands of newtons, yet the glass survives because the air outside pushes back almost equally. Net forces come from **pressure differences**, such as on a cabin window at altitude, where the inside pressure is far higher than the outside.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความดันเฉลี่ย', en: 'Average pressure' },
      expr: 'P = F⊥ / A      F = P·A      F_net = (P_in − P_out)·A',
      vars: [
        { sym: 'F⊥', meaning: { th: 'แรงที่ตั้งฉากกับผิว (N)', en: 'force normal to the surface (N)' } },
        { sym: 'A', meaning: { th: 'พื้นที่ที่แรงกระจาย (m²)', en: 'area the force is spread over (m²)' } },
        { sym: 'P', meaning: { th: 'ความดัน (Pa = N/m²)', en: 'pressure (Pa = N/m²)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. ความดันบรรยากาศมาตรฐาน (Standard atmospheric pressure)', en: '2. Standard atmospheric pressure' } },
    {
      kind: 'text',
      body: {
        th: 'อากาศทั้งชั้นบรรยากาศที่กองอยู่เหนือเรามีน้ำหนัก จึงกดทุกสิ่งด้วยความดันบรรยากาศ ที่ระดับน้ำทะเลค่ามาตรฐานคือ\n\n- `1 atm = 1.013 × 10⁵ Pa = 101.3 kPa = 1013.25 hPa ({mb})`\n- `= 760 mmHg = 76 cmHg = 29.92 inHg = 14.7 lb/in² (psi)`\n- `1 torr = 1 mmHg = 133.32 Pa` และ `1 lb/in² = 6.895 kPa`\n\n**บารอมิเตอร์ปรอท (Mercury barometer):** คว่ำหลอดแก้วยาวที่บรรจุปรอทเต็มลงในอ่างปรอท ปรอทในหลอดลดลงจนเหลือความสูงราว 76 cm เหนือหลอดเป็นสุญญากาศ ความดันบรรยากาศที่กดผิวปรอทในอ่าง **สมดุลกับน้ำหนักของลำปรอท** `P_atm = ρgh` ความดันจึงบอกเป็น "ความสูงของลำปรอท" ได้ (ถ้าใช้น้ำแทนปรอท ลำน้ำต้องสูงถึงราว 10.3 m)\n\n**ความดันเกจ (Gauge) กับความดันสัมบูรณ์ (Absolute):** เกจวัดลมยางหรือเกจวัดแรงดันน้ำส่วนใหญ่อ่าน **ส่วนที่เกินความดันบรรยากาศ** ยางแบนที่อ่านได้ 0 จริง ๆ ยังมีอากาศความดัน 1 atm อยู่ข้างใน\n\n`P_{สัมบูรณ์} = P_{บรรยากาศ} + P_{เกจ}`\n\n**ในการบิน:** ความดันอากาศลดลงเมื่อสูงขึ้น เครื่องวัดความสูง (Altimeter) จริง ๆ คือบารอมิเตอร์ที่แปลงความดันเป็นความสูง นักบินตั้งค่า QNH (ความดันที่ปรับเป็นระดับน้ำทะเลของสนามบิน) หรือ 1013.25 hPa (Standard setting) เมื่อบินเหนือระดับเปลี่ยนความสูง (Transition altitude) ใกล้ระดับน้ำทะเลความดันลดราว 1 hPa ทุก 8–9 m (ประมาณ 27–30 ft) และที่ความสูง 10 km เหลือเพียงราว 26 kPa (ประมาณ 1/4 ของระดับน้ำทะเล ค่าบรรยากาศมาตรฐาน ISA) ห้องโดยสารจึงต้องอัดความดันไว้ไม่ต่ำกว่าประมาณ 75 kPa (ความสูงในห้องโดยสาร หรือ Cabin altitude ไม่เกินราว 8000 ft) ตัวเลขการบินเหล่านี้เป็นค่าโดยประมาณ',
        en: 'The whole atmosphere piled above us has weight, so it presses on everything with atmospheric pressure. The standard value at sea level is\n\n- `1 atm = 1.013 × 10⁵ Pa = 101.3 kPa = 1013.25 hPa ({mb})`\n- `= 760 mmHg = 76 cmHg = 29.92 inHg = 14.7 lb/in² (psi)`\n- `1 torr = 1 mmHg = 133.32 Pa` and `1 lb/in² = 6.895 kPa`\n\n**Mercury barometer:** fill a long glass tube with mercury and upend it in a dish of mercury. The column drops until about 76 cm remains, with a vacuum above it. The atmosphere pressing on the dish **balances the weight of the column**: `P_atm = ρgh`. That is why pressure can be quoted as a "height of mercury". (A water barometer would need a column about 10.3 m tall.)\n\n**Gauge vs absolute pressure:** most tyre and water-pressure gauges read only the **excess over atmospheric**. A flat tyre that reads 0 still holds air at 1 atm.\n\n`P_absolute = P_atmospheric + P_gauge`\n\n**In aviation:** air pressure falls with height. An altimeter is really a barometer that converts pressure into height. Pilots set QNH (the airfield pressure reduced to sea level) or the standard 1013.25 hPa above the transition altitude. Near sea level pressure drops about 1 hPa for every 8–9 m (about 27–30 ft); at 10 km only about 26 kPa remains (roughly a quarter of sea level, in the ISA standard atmosphere), so the cabin is pressurised to no less than about 75 kPa (a cabin altitude of at most about 8000 ft). These aviation figures are approximate.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'หน่วยความดันที่ต้องจำ', en: 'Pressure units to know' },
      expr: '1 atm = 1.013 × 10⁵ Pa = 760 mmHg = 1013.25 hPa = 14.7 lb/in²      1 mmHg = 133.3 Pa      P_abs = P_atm + P_gauge',
      vars: [
        { sym: 'P_gauge', meaning: { th: 'ค่าที่เกจอ่านได้ (ส่วนที่เกินบรรยากาศ) ติดลบได้ถ้าต่ำกว่าบรรยากาศ', en: 'what a gauge reads (the excess over atmospheric); negative below atmospheric' } },
        { sym: 'P_abs', meaning: { th: 'ความดันจริงทั้งหมด (เทียบกับสุญญากาศ)', en: 'the true total pressure (measured from vacuum)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-barometer',
      params: { alt: 0 },
      caption: {
        th: 'เลื่อนความสูงขึ้นไป ลำปรอทในบารอมิเตอร์สั้นลงเพราะอากาศที่กดอยู่ข้างบนน้อยลง นี่คือหลักการของเครื่องวัดความสูงในห้องนักบิน (ใช้บรรยากาศมาตรฐาน ISA)',
        en: 'Climb and the barometer’s mercury column shortens, because less air is pressing down from above. This is how the cockpit altimeter works (ISA standard atmosphere).',
      },
    },

    { kind: 'heading', text: { th: '3. ความดันของของเหลว (Hydrostatic pressure)', en: '3. Hydrostatic pressure' } },
    {
      kind: 'text',
      body: {
        th: 'ทำไมดำน้ำลึกแล้วหูอื้อ? เพราะของเหลวเหนือตัวเรามีน้ำหนัก ลองนึกถึงลำของเหลวสูง h พื้นที่ฐาน A: มวล `ρAh` น้ำหนัก `ρAhg` กดลงบนพื้นที่ A จึงได้ความดัน `ρgh` ที่ก้นลำ\n\nข้อสรุปสำคัญที่ใช้ตอบโจทย์แนวคิด:\n\n- ความดันขึ้นกับ **ความลึก h และความหนาแน่น ρ เท่านั้น** ไม่ขึ้นกับรูปร่าง ขนาด หรือปริมาณของเหลวในภาชนะ เขื่อนที่กั้นทะเลสาบกว้างใหญ่กับเขื่อนที่กั้นอ่างเล็ก ๆ ถ้าน้ำลึกเท่ากัน ความดันที่ฐานเท่ากัน (Hydrostatic paradox)\n- **ทุกจุดที่ระดับเดียวกันในของเหลวชนิดเดียวกันที่ต่อถึงกันและอยู่นิ่ง มีความดันเท่ากัน** นี่คือกุญแจของโจทย์หลอดรูปตัวยูทุกข้อ\n- น้ำลึกทุก ๆ ราว 10 m ความดันเพิ่มประมาณ 1 atm\n- ของเหลวซ้อนกันหลายชั้น: ความดันที่ก้นคือผลรวม `ρ₁gh₁ + ρ₂gh₂ + …`\n- ความดันสัมบูรณ์ที่ความลึก h ใต้ผิวที่เปิดสู่อากาศ: `P = P_atm + ρgh` (เกจอ่านเฉพาะ ρgh)\n- กลับกัน ปั๊มหรือแท็งก์น้ำที่ให้ความดันเกจ P ดันน้ำขึ้นท่อได้สูงสุด `h = P/(ρg)`\n- แรงที่ของเหลวกดก้นภาชนะ = ความดันที่ก้น × พื้นที่ก้น ซึ่งอาจมากกว่าน้ำหนักของเหลวทั้งหมดได้ ถ้ามีท่อแคบสูงต่อขึ้นไป ในทำนองเดียวกัน ฝาบนของถังปิดที่มีท่อแคบสูงต่อขึ้นไปถูกของเหลวดัน **ขึ้น** ด้วยแรง `ρg(ความสูงของผิวของเหลวในท่อเหนือฝา) × พื้นที่ฝา`\n\n**มาโนมิเตอร์ปลายเปิด (Open manometer):** หลอดตัวยูมีของเหลว ปลายหนึ่งต่อกับถังแก๊ส อีกปลายเปิดสู่อากาศ ถ้าของเหลวฝั่งเปิดอยู่ **สูงกว่า** h แก๊สมีความดัน `P_atm + ρgh` ถ้าฝั่งถัง **สูงกว่า** แก๊สมีความดัน `P_atm − ρgh` (ต่ำกว่าบรรยากาศ) หลอดตัวยูที่มีของเหลวสองชนิดไม่ผสมกัน วัดความสูงจากรอยต่อของเหลว ได้ `ρ₁h₁ = ρ₂h₂`\n\n**ในอากาศ:** สูตร ρgh ใช้กับอากาศได้เฉพาะช่วงความสูงไม่มาก เพราะอากาศอัดตัวได้ ความหนาแน่นจึงลดลงเมื่อสูงขึ้น ใกล้พื้น `ΔP ≈ 1.2 × 9.8 × 100 ≈ 1.2 kPa` ต่อ 100 m ส่วนของเหลวอัดตัวได้น้อยมาก (B สูง) ความหนาแน่นที่ความลึกจึงแทบเท่าที่ผิว `ρ/ρ₀ = 1/(1 − ρ₀gh/B)` ซึ่งต่างจาก 1 เพียงเล็กน้อย',
        en: 'Why do your ears hurt when you dive deep? Because the liquid above you has weight. Picture a column of liquid of height h and base area A: its mass is `ρAh` and its weight `ρAhg` presses on area A, giving a pressure `ρgh` at the bottom.\n\nThe conclusions that answer concept questions:\n\n- Pressure depends **only on the depth h and the density ρ**, not on the shape, size or amount of liquid in the container. A dam holding back a vast lake and one holding back a small pond feel the same pressure at the base if the water is equally deep (the hydrostatic paradox).\n- **All points at the same level in one connected, still body of the same liquid have the same pressure.** This is the key to every U-tube problem.\n- Every 10 m or so of water adds about 1 atm.\n- Layers of liquids: the pressure at the bottom is the sum `ρ₁gh₁ + ρ₂gh₂ + …`.\n- Absolute pressure at depth h below a surface open to the air: `P = P_atm + ρgh` (a gauge reads only ρgh).\n- Turned round, a pump or tank giving gauge pressure P can push water up a pipe to at most `h = P/(ρg)`.\n- The force on a container’s bottom = pressure at the bottom × its area, which can exceed the weight of all the liquid if a tall narrow pipe rises from it. Likewise, the top wall of a closed tank with a tall narrow pipe rising from it is pushed **upward** by `ρg(height of the liquid in the pipe above the top) × area of the top`.\n\n**Open manometer:** a U-tube of liquid with one end connected to a gas tank and the other open to the air. If the open side stands **higher** by h, the gas is at `P_atm + ρgh`; if the tank side is **higher**, the gas is at `P_atm − ρgh` (below atmospheric). In a U-tube holding two liquids that do not mix, measure heights from the interface: `ρ₁h₁ = ρ₂h₂`.\n\n**In air:** ρgh works for air only over modest height changes, because air is compressible and its density falls with height. Near the ground `ΔP ≈ 1.2 × 9.8 × 100 ≈ 1.2 kPa` per 100 m. Liquids barely compress (large B), so the density at depth is almost the surface value: `ρ/ρ₀ = 1/(1 − ρ₀gh/B)`, only slightly more than 1.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความดันของของเหลวที่ความลึก h', en: 'Pressure at depth h' },
      expr: 'P_gauge = ρgh      P_abs = P_atm + ρgh      h = P/(ρg)      ρ₁h₁ = ρ₂h₂',
      vars: [
        { sym: 'ρ', meaning: { th: 'ความหนาแน่นของของเหลว (kg/m³)', en: 'density of the liquid (kg/m³)' } },
        { sym: 'h', meaning: { th: 'ความลึกใต้ผิวของเหลว วัดในแนวดิ่ง (m)', en: 'depth below the surface, measured vertically (m)' } },
        { sym: 'g', meaning: { th: '9.8 m/s²', en: '9.8 m/s²' } },
        { sym: 'ρ₁h₁ = ρ₂h₂', meaning: { th: 'หลอดตัวยูสองของเหลว วัดความสูงจากระดับรอยต่อ', en: 'U-tube with two liquids, heights measured from the interface level' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-depth',
      params: { depth: 10, fluid: 0 },
      caption: {
        th: 'ลากเกจลงไปลึกขึ้น ความดันเพิ่มเป็นเส้นตรงตาม ρgh ลองเปลี่ยนเป็นปรอท: ลึกเพียง 0.76 m ก็ได้ความดันเกจ 1 atm ส่วนน้ำต้องลึกราว 10 m',
        en: 'Drag the gauge deeper: the pressure climbs in a straight line, ρgh. Switch to mercury: only 0.76 m gives 1 atm of gauge pressure, while water needs about 10 m.',
      },
    },

    { kind: 'heading', text: { th: "4. หลักของปาสกาล (Pascal's principle)", en: "4. Pascal's principle" } },
    {
      kind: 'text',
      body: {
        th: '**หลักของปาสกาล:** เมื่อความดันที่ส่วนใดส่วนหนึ่งของของไหลในภาชนะปิด (ของเหลวหรือแก๊ส) เปลี่ยนไป ความดันที่ทุกส่วนของของไหลก็เปลี่ยนไป **เท่ากัน** บีบหลอดยาสีฟันตรงไหน ยาสีฟันก็ทะลักออกที่ปาก\n\n**เครื่องอัดไฮดรอลิก (Hydraulic press):** กระบอกสูบเล็กพื้นที่ A₁ กับกระบอกสูบใหญ่พื้นที่ A₂ ต่อถึงกันด้วยของเหลว ออกแรง F₁ ที่ลูกสูบเล็ก ความดัน `F₁/A₁` ส่งไปทั้งระบบ ลูกสูบใหญ่จึงได้แรง `F₂ = F₁ × (A₂/A₁)` แรงถูก **ขยาย** ตามอัตราส่วนพื้นที่ ถ้าโจทย์ให้เส้นผ่านศูนย์กลาง อัตราส่วนพื้นที่คือ `(d₂/d₁)²`\n\nแต่ไม่มีอะไรได้มาฟรี: ของเหลวอัดตัวไม่ได้ ปริมาตรที่ลูกสูบเล็กดันเข้าไปเท่ากับที่ลูกสูบใหญ่รับ `A₁d₁ = A₂d₂` ลูกสูบใหญ่จึงเคลื่อนที่ได้ **น้อยลง** ด้วยอัตราส่วนเดียวกัน งาน `F₁d₁ = F₂d₂` เท่ากัน (เครื่องกลอย่างง่ายที่มีการได้เปรียบเชิงกล A₂/A₁)\n\nถ้าลูกสูบสองข้างอยู่ **คนละระดับ** ให้ใช้หลัก "ระดับเดียวกัน ความดันเท่ากัน" แล้วบวกความดันของลำของเหลว ρgh ฝั่งที่อยู่สูงกว่าด้วย และความดันที่ลูกสูบหรือน้ำหนักกดเพิ่ม (F/A) จะบวกเข้าไปกับความดันทุกจุดในของเหลว\n\n**ในการบิน:** ระบบเบรกของล้อ การกางและเก็บฐานล้อ แฟลป และพื้นบังคับต่าง ๆ ของเครื่องบินขนาดใหญ่ ใช้ระบบไฮดรอลิกที่ความดันราว 3000 psi (ประมาณ 21 MPa เครื่องรุ่นใหม่บางแบบใช้ราว 5000 psi) ปั๊มสร้างความดัน แล้วท่อเล็ก ๆ ส่งความดันนั้นไปยังกระบอกไฮดรอลิก (Actuator) ที่ให้แรงมหาศาล',
        en: "**Pascal's principle:** when the pressure on any part of a confined fluid (liquid or gas) is changed, the pressure on every other part of the fluid changes by **the same amount**. Squeeze a toothpaste tube anywhere and paste comes out of the nozzle.\n\n**Hydraulic press:** a small cylinder of area A₁ and a large one of area A₂ are joined by liquid. A force F₁ on the small piston creates a pressure `F₁/A₁` throughout, so the large piston gets `F₂ = F₁ × (A₂/A₁)`: the force is **multiplied** by the area ratio. Given diameters, the area ratio is `(d₂/d₁)²`.\n\nNothing comes free: the liquid does not compress, so the volume pushed in by the small piston equals the volume received by the large one, `A₁d₁ = A₂d₂`. The large piston moves **less**, by the same ratio, and the work `F₁d₁ = F₂d₂` is equal (a simple machine with mechanical advantage A₂/A₁).\n\nIf the two pistons sit at **different levels**, use \"same level, same pressure\" and add the ρgh of the liquid column on the higher side. Any extra pressure from a piston or weight (F/A) adds to the pressure at every point of the liquid.\n\n**In aviation:** the wheel brakes, landing-gear retraction, flaps and flight controls of large aircraft run on hydraulics at about 3000 psi (about 21 MPa; some newer types use about 5000 psi). A pump makes the pressure, and thin pipes carry it to actuators that deliver enormous forces.",
      },
    },
    {
      kind: 'formula',
      label: { th: 'เครื่องอัดไฮดรอลิก', en: 'Hydraulic press' },
      expr: 'F₁/A₁ = F₂/A₂      F₂ = F₁ (A₂/A₁) = F₁ (d₂/d₁)²      A₁d₁ = A₂d₂',
      vars: [
        { sym: 'A₁, A₂', meaning: { th: 'พื้นที่ลูกสูบเล็กและใหญ่ (หน่วยใดก็ได้ ขอให้เหมือนกัน)', en: 'small and large piston areas (any unit, as long as both match)' } },
        { sym: 'd₁, d₂', meaning: { th: 'ระยะที่ลูกสูบแต่ละตัวเคลื่อนที่ (หรือเส้นผ่านศูนย์กลางในสูตรอัตราส่วนแรง)', en: 'distance each piston moves (or the diameters, in the force-ratio form)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-hydraulic',
      params: { f1: 120, d1: 1.0, d2: 4.0 },
      caption: {
        th: 'กดลูกสูบเล็ก ความดันเท่ากันทั้งระบบ ลูกสูบใหญ่ได้แรงมากขึ้นตาม (d₂/d₁)² แต่ขยับขึ้นน้อยกว่าในอัตราส่วนเดียวกัน งานสองฝั่งเท่ากันเสมอ',
        en: 'Push the small piston: the pressure is the same everywhere, so the large piston gets (d₂/d₁)² times the force but rises less by the same ratio. The work on both sides is always equal.',
      },
    },

    { kind: 'heading', text: { th: "5. หลักของอาร์คิมิดีส (Archimedes' principle)", en: "5. Archimedes' principle" } },
    {
      kind: 'text',
      body: {
        th: '**หลักของอาร์คิมิดีส:** วัตถุที่จมในของไหลทั้งก้อนหรือบางส่วน จะถูกของไหลดันขึ้นด้วยแรงเท่ากับ **น้ำหนักของของไหลที่ถูกแทนที่** แรงลอยตัวกระทำในแนวดิ่งขึ้นผ่านจุดศูนย์ถ่วงของของไหลที่ถูกแทนที่ (เรียกว่าจุดศูนย์กลางแรงลอยตัว)\n\n**ทำไมถึงมีแรงลอยตัว?** เพราะความดันเพิ่มตามความลึก ผิวล่างของวัตถุอยู่ลึกกว่าผิวบน จึงถูกดันขึ้นแรงกว่าที่ผิวบนถูกกดลง ผลต่าง `ρ_f g h A` คือน้ำหนักของของไหลปริมาตร hA พอดี\n\nวัตถุปริมาตร V จมมิดในของไหลความหนาแน่น ρ_f: แรงลอยตัว `ρ_f V g` น้ำหนัก `ρ_o V g` แรงลัพธ์ขึ้น `Vg(ρ_f − ρ_o)` ดังนั้น\n\n- `ρ_o > ρ_f` จม (ความเร่งเริ่มต้นลงคือ `g(ρ_o − ρ_f)/ρ_o` ถ้าไม่คิดแรงต้าน)\n- `ρ_o < ρ_f` ลอยขึ้น แล้วลอยปริ่มอยู่ที่ผิว\n- `ρ_o = ρ_f` ลอยนิ่งกลางของไหล (Neutral buoyancy)\n\n**วัตถุลอย:** แรงลอยตัว = น้ำหนักวัตถุ จึงได้ `V_{จม}/V = ρ_o/ρ_f` เช่น น้ำแข็ง (917) ในน้ำจืดจม 91.7% โผล่ 8.3% ใส่ของเพิ่มบนวัตถุลอยมวล m วัตถุจมเพิ่มปริมาตร `m/ρ_f` (และถ้าดันวัตถุลอยลงเล็กน้อยแล้วปล่อย แรงลอยตัวส่วนเพิ่ม `ρ_f g A y` เป็นแรงคืนตัวแบบฮุก วัตถุจึงกระเพื่อมขึ้นลงแบบ SHM ด้วย `k = ρ_f g A` และความถี่ `f = (1/(2π))√(ρ_f g A/m)`)\n\n**โจทย์แบบสมดุลแรงที่เจอบ่อย:**\n\n- **กดวัตถุที่ลอยให้จมมิด:** แรงกดที่ต้องใช้ `F_{กด} = F_B − mg = Vg(ρ_f − ρ_o)` ถ้ารู้ `F_{กด}` และ V ก็ย้อนหา ρ_o ได้\n- **วัตถุหลายชิ้นผูกติดกัน** (ห่วงชูชีพกับคน ทุ่นกับตุ้มถ่วง): ตั้ง "แรงลอยตัวรวมของทุกชิ้น = น้ำหนักรวมของทุกชิ้น" คิดแรงลอยตัวจากปริมาตรส่วนที่จมของแต่ละชิ้น\n- **ของที่วางบนวัตถุลอย** (กล่องกับของถ่วง): น้ำหนักที่เพิ่ม = น้ำหนักของน้ำที่ถูกแทนที่เพิ่ม หยิบของมวล m ออก วัตถุลอยสูงขึ้นปริมาตร `m/ρ_f`\n\n**ชั่งในอากาศและในน้ำ:** น้ำหนักปรากฏ (แรงตึงเชือกที่แขวน) `T = mg − F_B` มวลที่ "หายไป" เมื่อชั่งในน้ำเท่ากับมวลน้ำที่ถูกแทนที่พอดี จึงได้\n\n- ปริมาตรวัตถุ `V = (m_{อากาศ} − m_{ในน้ำ})/ρ_w`\n- ความหนาแน่น `ρ_o = ρ_w × m_{อากาศ}/(m_{อากาศ} − m_{ในน้ำ})`\n- ความถ่วงจำเพาะของของเหลวอื่น = มวลที่หายในของเหลวนั้น ÷ มวลที่หายในน้ำ\n- ตรวจทองกลวง: เทียบปริมาตรที่วัดได้จากการแทนที่น้ำกับปริมาตรที่ทองแท้มวลเท่ากันควรมี ส่วนเกินคือโพรง\n\n**บีกเกอร์บนตาชั่ง:** หย่อนวัตถุที่แขวนด้วยเชือกลงในน้ำ (ไม่แตะก้น) ตาชั่งอ่านเพิ่มขึ้นเท่ากับแรงลอยตัว F_B พอดี เพราะน้ำดันวัตถุขึ้นเท่าไร วัตถุก็ดันน้ำลงเท่านั้น (กฎข้อ 3)\n\n**ในอากาศก็มีแรงลอยตัว:** บอลลูนและเรือเหาะลอยได้เพราะแทนที่อากาศ แรงลอยตัว `ρ_air V g` ต้องยกทั้งเปลือกบอลลูน สัมภาระ และแก๊สข้างใน: `V(ρ_air − ρ_gas) = m_{บอลลูน} + m_{สัมภาระ}` (แก๊สฮีเลียมก็มีน้ำหนัก อย่าลืมหักออก) น้ำแข็งที่ลอยในแก้วน้ำที่เต็มปริ่ม เมื่อละลายหมดน้ำ **ไม่ล้น** เพราะน้ำแข็งแทนที่น้ำเท่ากับมวลของตัวเองพอดี',
        en: "**Archimedes' principle:** a body wholly or partly immersed in a fluid is buoyed up by a force equal to the **weight of the fluid it displaces**. The buoyant force acts vertically upward through the centre of gravity of the displaced fluid (the centre of buoyancy).\n\n**Why is there a buoyant force?** Pressure grows with depth. The bottom of an object is deeper than its top, so it is pushed up harder than the top is pushed down. The difference, `ρ_f g h A`, is exactly the weight of a volume hA of fluid.\n\nAn object of volume V fully submerged in a fluid of density ρ_f: buoyant force `ρ_f V g`, weight `ρ_o V g`, net upward force `Vg(ρ_f − ρ_o)`. So\n\n- `ρ_o > ρ_f`: it sinks (initial downward acceleration `g(ρ_o − ρ_f)/ρ_o`, ignoring drag)\n- `ρ_o < ρ_f`: it rises and ends up floating at the surface\n- `ρ_o = ρ_f`: it hovers (neutral buoyancy)\n\n**Floating:** buoyant force = the object’s weight, so `V_submerged/V = ρ_o/ρ_f`. Ice (917) in fresh water is 91.7% under and 8.3% above. Load a floating object with mass m and it sinks a further volume `m/ρ_f`. (Push a floating object down a little and let go: the extra buoyancy `ρ_f g A y` is a Hooke’s-law restoring force, so it bobs in SHM with `k = ρ_f g A` and frequency `f = (1/(2π))√(ρ_f g A/m)`.)\n\n**Force-balance problems that come up often:**\n\n- **Holding a floating object fully under:** the push needed is `F_push = F_B − mg = Vg(ρ_f − ρ_o)`. Knowing F_push and V gives ρ_o.\n- **Several bodies tied together** (a life jacket on a swimmer, a float with a sinker): set \"total buoyant force of all parts = total weight of all parts\", taking each part’s buoyancy from its own submerged volume.\n- **A load on a floating object** (a box with ballast): the added weight = the weight of the extra water displaced. Remove a mass m and the object rises by a volume `m/ρ_f`.\n\n**Weighing in air and in water:** apparent weight (the string tension) `T = mg − F_B`. The mass that \"disappears\" when weighed in water equals the mass of water displaced, so\n\n- volume of the object `V = (m_air − m_water)/ρ_w`\n- density `ρ_o = ρ_w × m_air/(m_air − m_water)`\n- specific gravity of another liquid = mass lost in that liquid ÷ mass lost in water\n- hollow-gold check: compare the volume measured by displacement with the volume solid gold of that mass should have; the extra is the cavity.\n\n**Beaker on a scale:** lower an object hanging on a string into the water (not touching the bottom) and the scale reading rises by exactly F_B: the water pushes the object up, so the object pushes the water down equally (Newton's third law).\n\n**Air buoys things too:** balloons and airships float by displacing air. The buoyant force `ρ_air V g` must lift the envelope, the payload and the gas inside: `V(ρ_air − ρ_gas) = m_balloon + m_payload` (helium has weight too; subtract it). Ice floating in a brim-full glass of water melts **without any overflow**, because the ice already displaced exactly its own mass of water.",
      },
    },
    {
      kind: 'formula',
      label: { th: 'แรงลอยตัวและผลที่ใช้บ่อย', en: 'Buoyant force and its everyday results' },
      expr: 'F_B = ρ_f V_sub g      F_net,up = Vg(ρ_f − ρ_o)      V_sub/V = ρ_o/ρ_f      T = mg − F_B',
      vars: [
        { sym: 'ρ_f', meaning: { th: 'ความหนาแน่นของของไหล (ไม่ใช่ของวัตถุ)', en: 'density of the fluid (not of the object)' } },
        { sym: 'V_sub', meaning: { th: 'ปริมาตรส่วนที่จม (= ปริมาตรของไหลที่ถูกแทนที่)', en: 'submerged volume (= volume of fluid displaced)' } },
        { sym: 'ρ_o', meaning: { th: 'ความหนาแน่นเฉลี่ยของวัตถุ', en: 'average density of the object' } },
        { sym: 'T', meaning: { th: 'น้ำหนักปรากฏ / แรงตึงเชือกขณะจมมิด', en: 'apparent weight / string tension while fully submerged' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'บอลลูนและการชั่งในน้ำ', en: 'Balloons and weighing in water' },
      expr: 'V(ρ_air − ρ_gas) = m_balloon + m_load      V = (m_air − m_water)/ρ_w      {sp gr} = m_air/(m_air − m_water)',
      vars: [
        { sym: 'm_air, m_water', meaning: { th: 'มวลที่ชั่งได้ในอากาศ และขณะจมมิดในน้ำ', en: 'mass read in air, and while fully submerged in water' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-buoyancy',
      params: { rhoObj: 650, rhoFluid: 1000 },
      caption: {
        th: 'ปรับความหนาแน่นของก้อนวัตถุและของไหล ถ้าวัตถุเบากว่าของไหล มันลอยโดยส่วนที่จม = `ρ_{วัตถุ}/ρ_{ของไหล}` ถ้าหนักกว่า มันจม และตาชั่งสปริงอ่านน้ำหนักปรากฏ mg − F_B',
        en: 'Set the block and fluid densities. Lighter than the fluid, it floats with a submerged fraction ρ_object/ρ_fluid; heavier, it sinks, and the spring scale reads the apparent weight mg − F_B.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างโจทย์', en: 'Worked examples' } },
    {
      kind: 'example',
      q: {
        th: 'นักประดาน้ำกู้ภัยดำลงไปตรวจซากเครื่องบินที่ความลึก 25 m ในน้ำทะเล (1030 kg/m³) ความดันบรรยากาศ 101 kPa ความดันสัมบูรณ์ที่ตัวนักประดาน้ำเท่าใด (g = 9.8 m/s²)',
        en: 'A rescue diver inspects aircraft wreckage 25 m deep in seawater (1030 kg/m³). Atmospheric pressure is 101 kPa. What is the absolute pressure on the diver? (g = 9.8 m/s²)',
      },
      choices: ['252 kPa', '346 kPa', '101 kPa', '353 kPa'],
      answer: 3,
      steps: [
        { th: 'ความดันจากน้ำ: `ρgh = 1030 × 9.8 × 25 = 252,350 Pa ≈ 252 kPa` (นี่คือความดันเกจ)', en: 'Water pressure: `ρgh = 1030 × 9.8 × 25 = 252,350 Pa ≈ 252 kPa` (this is the gauge pressure).' },
        { th: 'สัมบูรณ์ = บรรยากาศ + น้ำ: `101 + 252.35 = 353 kPa` (ประมาณ 3.5 atm) ตอบ D', en: 'Absolute = atmosphere + water: `101 + 252.35 = 353 kPa` (about 3.5 atm). Answer D.' },
        { th: '252 kPa ลืมบวกบรรยากาศ 346 kPa ใช้ความหนาแน่นน้ำจืด 1000 แทนน้ำทะเล', en: '252 kPa forgets the atmosphere; 346 kPa uses fresh water (1000) instead of seawater.' },
      ],
      calc: { got: () => (101e3 + 1030 * g * 25) / 1000, want: 353, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'มาโนมิเตอร์ปรอทปลายเปิดต่อกับถังแก๊ส ระดับปรอทฝั่งที่เปิดสู่อากาศสูงกว่าฝั่งถัง 12.0 cm ความดันบรรยากาศ 1.013 × 10⁵ Pa ความดันสัมบูรณ์ในถังเท่าใด (ปรอท 13,600 kg/m³, g = 9.8 m/s²)',
        en: 'An open-ended mercury manometer is connected to a gas tank. The mercury on the open side stands 12.0 cm higher than on the tank side. Atmospheric pressure is 1.013 × 10⁵ Pa. What is the absolute pressure in the tank? (mercury 13,600 kg/m³, g = 9.8 m/s²)',
      },
      choices: ['85.3 kPa', '117 kPa', '16.0 kPa', NONE],
      answer: 1,
      steps: [
        { th: 'ฝั่งเปิดสูงกว่า แปลว่าแก๊สดันปรอทไปทางฝั่งเปิด ความดันแก๊ส **มากกว่า** บรรยากาศ', en: 'The open side is higher, so the gas has pushed the mercury toward it: the gas pressure is **above** atmospheric.' },
        { th: 'ที่ระดับผิวปรอทฝั่งถัง ความดันเท่ากันทั้งสองฝั่ง: `P_{ถัง} = P_atm + ρgh = 101,300 + 13,600 × 9.8 × 0.120 = 101,300 + 15,994 = 117,294 Pa ≈ 117 kPa` ตอบ B', en: 'At the level of the tank-side surface, both sides have the same pressure: `P_tank = P_atm + ρgh = 101,300 + 13,600 × 9.8 × 0.120 = 101,300 + 15,994 = 117,294 Pa ≈ 117 kPa`. Answer B.' },
        { th: '85.3 kPa คือลบแทนบวก (ใช้ได้เมื่อฝั่งถังสูงกว่า) 16.0 kPa คือความดันเกจ ไม่ใช่สัมบูรณ์', en: '85.3 kPa subtracts instead of adding (right only if the tank side were higher); 16.0 kPa is the gauge pressure, not the absolute.' },
      ],
      calc: { got: () => (1.013e5 + 13600 * g * 0.12) / 1000, want: 117, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ในระบบเบรกไฮดรอลิก กระบอกสูบหลักที่แป้นเบรกมีเส้นผ่านศูนย์กลาง 1.0 cm และกระบอกสูบที่ล้อมีเส้นผ่านศูนย์กลาง 4.0 cm ถ้านักบินกดลูกสูบหลักด้วยแรง 120 N ลูกสูบที่ล้อได้แรงเท่าใด',
        en: 'In a hydraulic brake, the master cylinder at the pedal is 1.0 cm in diameter and the wheel cylinder is 4.0 cm in diameter. The pilot pushes the master piston with 120 N. What force does the wheel piston deliver?',
      },
      choices: ['480 N', '7.5 N', '1.92 kN', '30.7 kN', NONE],
      answer: 2,
      steps: [
        { th: 'หลักของปาสกาล: `F₂/A₂ = F₁/A₁` และ `A ∝ d²` ดังนั้น `A₂/A₁ = (4.0/1.0)² = 16`', en: "Pascal: `F₂/A₂ = F₁/A₁`, and `A ∝ d²`, so `A₂/A₁ = (4.0/1.0)² = 16`." },
        { th: '`F₂ = 120 × 16 = 1920 N = 1.92 kN` ตอบ C', en: '`F₂ = 120 × 16 = 1920 N = 1.92 kN`. Answer C.' },
        { th: '480 N ใช้อัตราส่วนเส้นผ่านศูนย์กลางโดยไม่ยกกำลังสอง 7.5 N กลับอัตราส่วน (หารแทนคูณ) 30.7 kN ยกกำลังสองซ้ำอีกรอบ (× 256)', en: '480 N uses the diameter ratio without squaring; 7.5 N inverts the ratio; 30.7 kN squares it twice (× 256).' },
      ],
      calc: { got: () => (120 * (4 / 1) ** 2) / 1000, want: 1.92 },
    },
    {
      kind: 'example',
      q: {
        th: 'ชิ้นส่วนโลหะชั่งในอากาศได้ 540 g เมื่อแขวนจมมิดในน้ำชั่งได้ 340 g ความหนาแน่นของโลหะเท่าใด (น้ำ 1000 kg/m³)',
        en: 'A metal fitting reads 540 g in air and 340 g when hung fully submerged in water. What is the metal’s density? (water = 1000 kg/m³)',
      },
      choices: ['2700 kg/m³', '1590 kg/m³', '1700 kg/m³', '370 kg/m³', NONE],
      answer: 0,
      steps: [
        { th: 'มวลที่ "หายไป" `540 − 340 = 200 g` คือมวลของน้ำที่ถูกแทนที่ ปริมาตรน้ำนั้น (= ปริมาตรโลหะ) `= 200 cm³`', en: 'The "lost" mass `540 − 340 = 200 g` is the mass of water displaced, whose volume (= the metal’s volume) is `200 cm³`.' },
        { th: '`ρ = 540 g ÷ 200 cm³ = 2.70 g/cm³ = 2700 kg/m³` (น่าจะเป็นอะลูมิเนียม) ตอบ A', en: '`ρ = 540 g ÷ 200 cm³ = 2.70 g/cm³ = 2700 kg/m³` (probably aluminium). Answer A.' },
        { th: '1590 คือ 540/340 (หารด้วยมวลในน้ำ) 1700 คือ 340/200 (ใช้มวลในน้ำแทนมวลจริง) 370 คือกลับเศษส่วน 200/540', en: '1590 is 540/340 (dividing by the in-water reading); 1700 is 340/200 (using the in-water mass as the real mass); 370 inverts the ratio, 200/540.' },
      ],
      calc: { got: () => (540 / (540 - 340)) * 1000, want: 2700 },
    },
    {
      kind: 'example',
      q: {
        th: 'เรือเหาะบรรจุฮีเลียม 5000 m³ (ฮีเลียม 0.18 kg/m³ อากาศ 1.20 kg/m³) เปลือกและโครงสร้างมีมวล 3000 kg เรือเหาะบรรทุกสัมภาระได้มากที่สุดเท่าใด',
        en: 'An airship holds 5000 m³ of helium (helium 0.18 kg/m³, air 1.20 kg/m³). Its envelope and structure have a mass of 3000 kg. What is the largest payload it can lift?',
      },
      choices: ['6000 kg', '5100 kg', '3000 kg', '900 kg', '2100 kg'],
      answer: 4,
      steps: [
        { th: 'แรงลอยตัวยกได้มวลเท่ากับมวลอากาศที่ถูกแทนที่: `1.20 × 5000 = 6000 kg` แต่ต้องยกฮีเลียมเอง `0.18 × 5000 = 900 kg` และโครงสร้าง 3000 kg', en: 'The buoyancy can support the mass of air displaced, `1.20 × 5000 = 6000 kg`, but it must also carry the helium, `0.18 × 5000 = 900 kg`, and the 3000 kg structure.' },
        { th: 'สัมภาระ `= 5000 × (1.20 − 0.18) − 3000 = 5100 − 3000 = 2100 kg` ตอบ E', en: 'Payload `= 5000 × (1.20 − 0.18) − 3000 = 5100 − 3000 = 2100 kg`. Answer E.' },
        { th: '6000 kg ลืมหักทั้งฮีเลียมและโครงสร้าง 5100 kg ลืมหักโครงสร้าง 3000 kg ลืมหักฮีเลียม และ 900 kg คือมวลฮีเลียม', en: '6000 kg subtracts neither the helium nor the structure; 5100 kg forgets the structure; 3000 kg forgets the helium; 900 kg is the helium’s mass.' },
      ],
      calc: { got: () => 5000 * (1.2 - 0.18) - 3000, want: 2100 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ความดันบรรยากาศมาตรฐานมีค่าประมาณเท่าใด', en: 'Standard atmospheric pressure is about:' },
      choices: ['760 mmHg', '76 mmHg', '1013 Pa', '14.7 Pa'],
      answer: 0,
      why: { th: '`1 atm = 760 mmHg = 1.013 × 10⁵ Pa = 1013 hPa = 14.7 lb/in²` ระวัง: 1013 คือหน่วย hPa ไม่ใช่ Pa และ 14.7 คือ lb/in² ไม่ใช่ Pa', en: '`1 atm = 760 mmHg = 1.013 × 10⁵ Pa = 1013 hPa = 14.7 lb/in²`. Careful: 1013 is in hPa, not Pa, and 14.7 is in lb/in², not Pa.' },
      calc: { got: () => (1.013e5 / (13600 * g)) * 1000, want: 760, tol: 0.5 },
    },
    {
      kind: 'check',
      q: { th: 'ภาชนะสามใบรูปร่างต่างกัน (ทรงกรวยบานออก ทรงกระบอก และทรงคอแคบ) ใส่น้ำลึกเท่ากัน ความดันที่ก้นภาชนะเป็นอย่างไร', en: 'Three containers of different shapes (flaring out, straight, and narrow-necked) hold water to the same depth. How do the pressures at the bottom compare?' },
      choices: [
        { th: 'ใบที่บานออกมีความดันมากที่สุด เพราะมีน้ำมากที่สุด', en: 'The flaring one is highest, since it holds the most water' },
        { th: 'ใบคอแคบมีความดันมากที่สุด', en: 'The narrow-necked one is highest' },
        { th: 'เท่ากันทั้งสามใบ', en: 'All three are equal' },
        { th: 'ขึ้นกับพื้นที่ก้นภาชนะ', en: 'It depends on the base area' },
      ],
      answer: 2,
      why: { th: '`P = ρgh` ขึ้นกับความลึกและความหนาแน่นเท่านั้น ไม่ขึ้นกับรูปทรงหรือปริมาณน้ำ (Hydrostatic paradox) แต่ "แรง" ที่ก้นคือ P × พื้นที่ก้น จึงต่างกันได้', en: '`P = ρgh` depends only on depth and density, not on the shape or amount of water (the hydrostatic paradox). The *force* on the bottom, P × base area, can differ.' },
    },
    {
      kind: 'check',
      q: { th: 'ภูเขาน้ำแข็ง (917 kg/m³) ลอยในน้ำทะเล (1025 kg/m³) โผล่พ้นน้ำกี่เปอร์เซ็นต์ของปริมาตร', en: 'An iceberg (917 kg/m³) floats in seawater (1025 kg/m³). What percentage of its volume is above the water?' },
      choices: ['91.7%', '8.3%', '89.5%', '10.5%'],
      answer: 3,
      why: { th: 'ส่วนที่จม `= 917/1025 = 0.895` ส่วนที่โผล่ `= 1 − 0.895 = 0.105 = 10.5%` (8.3% คือคิดกับน้ำจืด 89.5% คือส่วนที่จม)', en: 'Fraction submerged `= 917/1025 = 0.895`, so above `= 1 − 0.895 = 0.105 = 10.5%`. (8.3% is for fresh water; 89.5% is the part under water.)' },
      calc: { got: () => (1 - 917 / 1025) * 100, want: 10.5, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'เครื่องอัดไฮดรอลิกที่ลูกสูบใหญ่มีพื้นที่ 50 เท่าของลูกสูบเล็ก ข้อใดถูก', en: 'A hydraulic press has a large piston 50 times the area of the small one. Which is true?' },
      choices: [
        { th: 'แรงเพิ่ม 50 เท่า และระยะเคลื่อนที่เพิ่ม 50 เท่า', en: 'Force × 50 and distance moved × 50' },
        { th: 'แรงเพิ่ม 50 เท่า แต่ระยะเคลื่อนที่ลดเหลือ 1/50 งานเท่าเดิม', en: 'Force × 50 but distance ÷ 50, so the work is the same' },
        { th: 'แรงเท่าเดิม แต่ระยะลดเหลือ 1/50', en: 'Same force, distance ÷ 50' },
        { th: 'ความดันใต้ลูกสูบใหญ่สูงกว่า 50 เท่า', en: 'The pressure under the large piston is 50 times higher' },
      ],
      answer: 1,
      why: { th: 'ความดันเท่ากันทั้งระบบ (D ผิด) `F₂ = 50F₁` และปริมาตรที่ย้ายเท่ากัน `A₁d₁ = A₂d₂` ระยะจึงเหลือ 1/50 งาน `F·d` เท่ากัน เครื่องกลไม่สร้างพลังงาน', en: 'The pressure is the same throughout (not D). `F₂ = 50F₁`, and the volume moved is the same, `A₁d₁ = A₂d₂`, so the distance is 1/50. The work `F·d` is equal: machines do not create energy.' },
    },
    {
      kind: 'check',
      q: { th: 'ก้อนน้ำแข็งลอยในแก้วน้ำที่เติมน้ำเต็มปริ่มขอบ เมื่อน้ำแข็งละลายหมด จะเกิดอะไรขึ้น', en: 'An ice cube floats in a glass filled with water right to the brim. When the ice has all melted, what happens?' },
      choices: [
        { th: 'น้ำล้นออกเท่าปริมาตรน้ำแข็งทั้งก้อน', en: 'Water overflows by the whole volume of the cube' },
        { th: 'น้ำล้นออกเล็กน้อย', en: 'A little water overflows' },
        { th: 'ระดับน้ำลดลง', en: 'The water level drops' },
        { th: 'ระดับน้ำเท่าเดิม ไม่ล้น', en: 'The level stays the same; nothing overflows' },
      ],
      answer: 3,
      why: { th: 'น้ำแข็งที่ลอยแทนที่น้ำมีมวลเท่ากับมวลของตัวเอง เมื่อละลายเป็นน้ำมวลเท่าเดิม จึงเติมช่องที่เคยแทนที่ไว้พอดี', en: 'Floating ice displaces its own mass of water. Melted, it becomes that same mass of water, which exactly fills the space it was displacing.' },
    },
    {
      kind: 'check',
      q: { th: 'ความดัน 1 atm (1.013 × 10⁵ Pa) เท่ากับความดันของลำน้ำสูงเท่าใด (g = 9.8 m/s²)', en: 'A pressure of 1 atm (1.013 × 10⁵ Pa) equals a water column how tall? (g = 9.8 m/s²)' },
      choices: ['0.76 m', '10.3 m', '76 m', '1.03 m'],
      answer: 1,
      why: { th: '`h = P/(ρg) = 101,300/(1000 × 9.8) = 10.3 m` (0.76 m คือลำปรอท ซึ่งหนาแน่นกว่าน้ำ 13.6 เท่า) นี่คือเหตุผลที่ปั๊มดูดดึงน้ำขึ้นได้ไม่เกินราว 10 m', en: '`h = P/(ρg) = 101,300/(1000 × 9.8) = 10.3 m`. (0.76 m is the mercury column; mercury is 13.6 times denser.) This is why a suction pump cannot lift water more than about 10 m.' },
      calc: { got: () => 1.013e5 / (1000 * g), want: 10.3, tol: 0.05 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- **เกจ vs สัมบูรณ์:** โจทย์ถาม "ความดันทั้งหมด" หรือ "ความดันสัมบูรณ์" ต้องบวก P_atm ถ้าถาม "เกจอ่านได้" ไม่ต้องบวก\n- **h คือความลึกแนวดิ่ง** จากผิวของเหลว ไม่ใช่ความยาวท่อเอียง\n- **หลอดตัวยู:** หาระดับที่ของเหลวชนิดเดียวกันต่อถึงกัน แล้วตั้ง "ความดันซ้าย = ความดันขวา"\n- **ไฮดรอลิก:** ให้เส้นผ่านศูนย์กลางต้องยกกำลังสอง แรงเพิ่ม ระยะลด\n- **แรงลอยตัวใช้ ρ ของของไหล** และปริมาตรเฉพาะส่วนที่จม\n- **ชั่งในน้ำ:** มวลที่หายไป (กรัม) = ปริมาตรวัตถุ (cm³) ทันที เพราะน้ำ 1 g/cm³\n- **บอลลูน:** หักมวลแก๊สข้างในด้วยเสมอ\n- แปลง cm → m และ g/cm³ → kg/m³ ก่อนใช้ ρgh',
        en: 'Where people slip in this chapter:\n\n- **Gauge vs absolute:** "total" or "absolute" pressure means add P_atm; "what the gauge reads" does not.\n- **h is the vertical depth** below the surface, not the length of a slanted pipe.\n- **U-tubes:** find a level where one liquid connects both sides, then set "left pressure = right pressure".\n- **Hydraulics:** square diameters; force up, distance down.\n- **Buoyancy uses ρ of the fluid** and only the submerged volume.\n- **Weighing in water:** the grams lost = the object’s volume in cm³ at once, since water is 1 g/cm³.\n- **Balloons:** always subtract the mass of the gas inside.\n- Convert cm → m and g/cm³ → kg/m³ before using ρgh.',
      },
    },
    { kind: 'see', to: 'tang/physics/elasticity', label: { th: 'ทบทวน: ความหนาแน่นและมอดุลัสเชิงปริมาตร', en: 'Review: density and the bulk modulus' } },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'การบิน: ความหนาแน่นอากาศ ความสูง และแรงยก', en: 'Aviation: air density, altitude and lift' } },
    { kind: 'see', to: 'tang/physics/fluids-flow', label: { th: 'ต่อด้วย: ของไหลที่เคลื่อนที่ (แบร์นูลลี)', en: 'Next up: fluids in motion (Bernoulli)' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ล้อหน้าของเครื่องบินเล็กรับแรง 4900 N พื้นที่ที่ยางสัมผัสพื้นคือ 70 cm² ความดันเฉลี่ยที่ยางกดพื้นเท่าใด', en: "A light aircraft's nose wheel carries 4900 N on a tyre contact patch of 70 cm². What average pressure does it exert on the ground?" },
      choices: ['700 kPa', '70 kPa', '7.0 MPa', '7.0 kPa', NONE],
      answer: 0,
      explain: { th: '`A = 70 × 10⁻⁴ m² = 7.0 × 10⁻³ m²` ดังนั้น `P = 4900/(7.0 × 10⁻³) = 7.0 × 10⁵ Pa = 700 kPa` (ตัวเลือกอื่นคือแปลง cm² เป็น m² ผิด: 7.0 kPa ใช้ 10⁻², 70 kPa ใช้ 10⁻³ และ 7.0 MPa ใช้ 10⁻⁵ ที่ถูกคือ 1 cm² = 10⁻⁴ m²)', en: '`A = 70 × 10⁻⁴ m² = 7.0 × 10⁻³ m²`, so `P = 4900/(7.0 × 10⁻³) = 7.0 × 10⁵ Pa = 700 kPa`. (The others mis-convert cm² to m²: 7.0 kPa uses 10⁻², 70 kPa uses 10⁻³ and 7.0 MPa uses 10⁻⁵; correct is 1 cm² = 10⁻⁴ m².)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => 4900 / 70e-4 / 1000, want: 700 },
    },
    {
      id: 'q2',
      q: { th: 'ข้อใด **ไม่** เท่ากับ 1 atm', en: 'Which of these is **not** equal to 1 atm?' },
      choices: ['101.3 kPa', '760 mmHg', '1013 Pa', '14.7 lb/in²', '1013.25 hPa'],
      answer: 2,
      explain: { th: '1 atm = 101,300 Pa = 1013 **hPa** ส่วน 1013 Pa เป็นเพียงราว 1% ของ 1 atm ตัวเลือกอื่นเท่ากับ 1 atm ทั้งหมด', en: '1 atm = 101,300 Pa = 1013 **hPa**. 1013 Pa is only about 1% of an atmosphere. All the other choices equal 1 atm.' },
      lesson: 'tang/physics/fluids-static',
      // 1 atm expressed in hPa is 1013, so '1013 Pa' is 100 times too small.
      calc: { got: () => 1.013e5 / 100, want: 1013, tol: 0.5 },
    },
    {
      id: 'q3',
      q: { th: 'ความดันเกจที่ความลึก 5.0 m ในน้ำจืดเท่าใด (g = 9.8 m/s²)', en: 'What is the gauge pressure 5.0 m deep in fresh water? (g = 9.8 m/s²)' },
      choices: ['4.9 kPa', '49 kPa', '150 kPa', '490 kPa', NONE],
      answer: 1,
      explain: { th: '`P = ρgh = 1000 × 9.8 × 5.0 = 49,000 Pa = 49 kPa` (150 kPa คือความดันสัมบูรณ์ที่บวกบรรยากาศ 101 kPa แล้ว แต่โจทย์ถามเกจ)', en: '`P = ρgh = 1000 × 9.8 × 5.0 = 49,000 Pa = 49 kPa`. (150 kPa adds the 101 kPa atmosphere, giving the absolute pressure, but the question asks for gauge.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (1000 * g * 5) / 1000, want: 49 },
    },
    {
      id: 'q4',
      q: { th: 'ใกล้ระดับน้ำทะเล อากาศมีความหนาแน่นราว 1.2 kg/m³ เมื่อเครื่องบินไต่ขึ้น 100 m ความดันอากาศลดลงประมาณเท่าใด (g = 9.8 m/s²)', en: 'Near sea level air has a density of about 1.2 kg/m³. When an aircraft climbs 100 m, roughly how much does the air pressure fall? (g = 9.8 m/s²)' },
      choices: ['12 kPa', '0.12 kPa', '1.2 kPa', '98 kPa', NONE],
      answer: 2,
      explain: { th: 'ช่วงสั้น ๆ ความหนาแน่นแทบคงที่ ใช้ `ΔP = ρgh = 1.2 × 9.8 × 100 ≈ 1180 Pa ≈ 1.2 kPa` (ราว 12 hPa คือประมาณ 1 hPa ต่อ 8 m) 98 kPa คือใช้ความหนาแน่นน้ำ', en: 'Over a short climb the density is nearly constant: `ΔP = ρgh = 1.2 × 9.8 × 100 ≈ 1180 Pa ≈ 1.2 kPa` (about 12 hPa, roughly 1 hPa per 8 m). 98 kPa uses the density of water.' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (1.2 * g * 100) / 1000, want: 1.2, tol: 0.05 },
    },
    {
      id: 'q5',
      q: { th: 'ขณะบินที่ความสูง 10 km ความดันในห้องโดยสาร 75 kPa ความดันภายนอก 26 kPa หน้าต่างขนาด 0.25 m × 0.35 m รับแรงลัพธ์ดันออกเท่าใด', en: 'Cruising at 10 km, the cabin is at 75 kPa and the outside air at 26 kPa. What net outward force acts on a 0.25 m × 0.35 m window?' },
      choices: ['6.56 kN', '2.28 kN', '42.9 kN', '4.29 kN', NONE],
      answer: 3,
      explain: { th: '`A = 0.25 × 0.35 = 0.0875 m²` ผลต่างความดัน `75 − 26 = 49 kPa` ดังนั้น `F = 49,000 × 0.0875 = 4288 N ≈ 4.29 kN` (6.56 kN ใช้ความดันในห้องอย่างเดียว 2.28 kN ใช้ความดันข้างนอกอย่างเดียว 42.9 kN คือหลักผิด)', en: '`A = 0.25 × 0.35 = 0.0875 m²`; pressure difference `75 − 26 = 49 kPa`; so `F = 49,000 × 0.0875 = 4288 N ≈ 4.29 kN`. (6.56 kN uses only the cabin pressure; 2.28 kN only the outside pressure; 42.9 kN is a power-of-ten slip.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => ((75e3 - 26e3) * 0.25 * 0.35) / 1000, want: 4.29, tol: 0.005 },
    },
    {
      id: 'q6',
      q: { th: 'แม่แรงไฮดรอลิกมีลูกสูบเล็ก 5.0 cm² และลูกสูบใหญ่ 250 cm² ต้องออกแรงที่ลูกสูบเล็กเท่าใดจึงยกรถมวล 1200 kg บนลูกสูบใหญ่ได้ (g = 9.8 m/s²)', en: 'A hydraulic jack has a 5.0 cm² small piston and a 250 cm² large piston. What force on the small piston lifts a 1200 kg car on the large one? (g = 9.8 m/s²)' },
      choices: ['24 N', '11.8 kN', '588 kN', '235 N', NONE],
      answer: 3,
      explain: { th: 'น้ำหนักรถ `1200 × 9.8 = 11,760 N` แล้ว `F₁ = F₂ × A₁/A₂ = 11,760 × 5.0/250 = 235 N` (24 N ลืมคูณ g, 11.8 kN คือน้ำหนักรถเฉย ๆ, 588 kN คือกลับอัตราส่วน)', en: 'Car weight `1200 × 9.8 = 11,760 N`, then `F₁ = F₂ × A₁/A₂ = 11,760 × 5.0/250 = 235 N`. (24 N forgets g; 11.8 kN is just the car’s weight; 588 kN inverts the ratio.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (1200 * g * 5) / 250, want: 235, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'ตามหลักของปาสกาล ความดันที่เพิ่มให้แก่ของไหลในภาชนะปิด', en: "By Pascal's principle, a pressure added to a confined fluid:" },
      choices: [
        { th: 'มีค่ามากที่สุดตรงจุดที่ออกแรง', en: 'is greatest where it is applied' },
        { th: 'ลดลงตามระยะห่างจากลูกสูบ', en: 'fades with distance from the piston' },
        { th: 'ส่งไปในทิศลงเท่านั้น', en: 'is passed on only downward' },
        { th: 'กระทำเฉพาะที่ผนังภาชนะ', en: 'acts only on the container walls' },
        { th: 'ส่งไปทุกส่วนของของไหลและผนังโดยไม่ลดลง', en: 'is transmitted undiminished to every part of the fluid and the walls' },
      ],
      answer: 4,
      explain: { th: 'ความดันที่เพิ่มขึ้นถูกส่งไปทุกจุด **เท่ากัน** นี่คือเหตุผลที่ไฮดรอลิกขยายแรงได้ตามอัตราส่วนพื้นที่ (ความดันเนื่องจากความลึก ρgh ยังคงบวกเพิ่มตามปกติ)', en: 'The added pressure reaches every point **equally**, which is why hydraulics multiply force by the area ratio. (The depth pressure ρgh still adds on as usual.)' },
      lesson: 'tang/physics/fluids-static',
    },
    {
      id: 'q8',
      q: { th: 'หลอดตัวยูบรรจุน้ำและน้ำมันที่ไม่ผสมกัน วัดจากระดับรอยต่อ ลำน้ำมันสูง 25.0 cm สมดุลกับลำน้ำสูง 20.0 cm ความหนาแน่นของน้ำมันเท่าใด', en: 'A U-tube holds water and an oil that does not mix. Measured from the interface level, a 25.0 cm oil column balances a 20.0 cm water column. What is the oil’s density?' },
      choices: ['1250 kg/m³', '800 kg/m³', '200 kg/m³', '1000 kg/m³', NONE],
      answer: 1,
      explain: { th: '`ρ_oil h_oil = ρ_w h_w` ดังนั้น `ρ_oil = 1000 × 20.0/25.0 = 800 kg/m³` (1250 คือกลับอัตราส่วน ของเหลวที่ลำสูงกว่าต้องเบากว่า)', en: '`ρ_oil h_oil = ρ_w h_w`, so `ρ_oil = 1000 × 20.0/25.0 = 800 kg/m³`. (1250 inverts the ratio; the taller column must be the lighter liquid.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (1000 * 20) / 25, want: 800 },
    },
    {
      id: 'q9',
      q: { th: 'วัตถุมวล 50 kg ปริมาตร 0.020 m³ แขวนด้วยเชือกให้จมมิดในน้ำ แรงตึงเชือกเท่าใด (g = 9.8 m/s²)', en: 'A 50 kg object of volume 0.020 m³ hangs fully submerged in water on a rope. What is the rope tension? (g = 9.8 m/s²)' },
      choices: ['490 N', '196 N', '294 N', '686 N', NONE],
      answer: 2,
      explain: { th: 'น้ำหนัก `50 × 9.8 = 490 N` แรงลอยตัว `1000 × 0.020 × 9.8 = 196 N` ดังนั้น `T = 490 − 196 = 294 N` (686 N คือบวกแรงลอยตัวแทนการลบ)', en: 'Weight `50 × 9.8 = 490 N`; buoyant force `1000 × 0.020 × 9.8 = 196 N`; so `T = 490 − 196 = 294 N`. (686 N adds the buoyant force instead of subtracting it.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => 50 * g - 1000 * 0.02 * g, want: 294, tol: 1e-6 },
    },
    {
      id: 'q10',
      q: { th: 'ก้อนวัตถุชั่งในอากาศได้ 300 g จมในน้ำชั่งได้ 260 g และจมในน้ำมันชั่งได้ 268 g ความถ่วงจำเพาะของน้ำมันเท่าใด', en: 'A sinker reads 300 g in air, 260 g submerged in water and 268 g submerged in an oil. What is the oil’s specific gravity?' },
      choices: ['1.25', '0.89', '0.87', '0.80', NONE],
      answer: 3,
      explain: { th: 'มวลที่หายในน้ำมัน `300 − 268 = 32 g` มวลที่หายในน้ำ `300 − 260 = 40 g` (ปริมาตรเท่ากัน) ดังนั้น `{sp gr} = 32/40 = 0.80` (1.25 คือกลับเศษส่วน 0.89 และ 0.87 คือเอามวลที่ชั่งได้หารกันตรง ๆ)', en: 'Mass lost in oil `300 − 268 = 32 g`; in water `300 − 260 = 40 g` (same volume). So `{sp gr} = 32/40 = 0.80`. (1.25 inverts it; 0.89 and 0.87 divide the raw readings.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (300 - 268) / (300 - 260), want: 0.8 },
    },
    {
      id: 'q11',
      q: { th: 'ก้อนไม้ลอยในน้ำโดยจม 60% ของปริมาตร ถ้านำไปลอยในน้ำมันความหนาแน่น 800 kg/m³ จะจมกี่เปอร์เซ็นต์', en: 'A wooden block floats in water with 60% of its volume submerged. In an oil of density 800 kg/m³, what percentage will be submerged?' },
      choices: ['75%', '48%', '60%', '80%', NONE],
      answer: 0,
      explain: { th: 'จากน้ำ: `ρ_{ไม้} = 0.60 × 1000 = 600 kg/m³` ในน้ำมัน: ส่วนที่จม `= 600/800 = 0.75 = 75%` (ของเหลวเบากว่า ต้องจมมากขึ้น 48% คือคูณแทนการหาร)', en: 'From the water: `ρ_wood = 0.60 × 1000 = 600 kg/m³`. In oil: submerged fraction `= 600/800 = 0.75 = 75%`. (A lighter liquid means it sits deeper; 48% multiplies instead of dividing.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => ((0.6 * 1000) / 800) * 100, want: 75 },
    },
    {
      id: 'q12',
      q: { th: 'บีกเกอร์น้ำบนตาชั่งอ่านได้ 12.0 N แขวนก้อนโลหะมวล 0.50 kg ปริมาตร 60 cm³ ด้วยเชือกให้จมมิดในน้ำโดยไม่แตะก้น ตาชั่งอ่านได้เท่าใด (g = 9.8 m/s²)', en: 'A beaker of water on a scale reads 12.0 N. A 0.50 kg metal piece of volume 60 cm³ is hung on a thread fully submerged in the water, not touching the bottom. What does the scale read? (g = 9.8 m/s²)' },
      choices: ['12.0 N', '12.6 N', '16.9 N', '16.3 N', NONE],
      answer: 1,
      explain: { th: 'น้ำดันโลหะขึ้นด้วย `F_B = 1000 × 60 × 10⁻⁶ × 9.8 = 0.588 N` โลหะจึงดันน้ำลงเท่ากัน ตาชั่งอ่าน `12.0 + 0.588 ≈ 12.6 N` (16.9 N = 12.0 + 4.9 คือบวกน้ำหนักโลหะทั้งหมด ซึ่งจะถูกก็ต่อเมื่อโลหะวางอยู่ที่ก้นบีกเกอร์ 16.3 N = 12.0 + 4.31 คือบวกแรงตึงเชือก ซึ่งเป็นส่วนที่เชือกรับไว้ ไม่ได้กดตาชั่ง 12.0 N คือคิดว่าตาชั่งไม่เปลี่ยน)', en: 'The water pushes up on the metal with `F_B = 1000 × 60 × 10⁻⁶ × 9.8 = 0.588 N`, so the metal pushes down on the water equally: the scale reads `12.0 + 0.588 ≈ 12.6 N`. (16.9 N = 12.0 + 4.9 adds the full weight, which is right only if the metal rested on the bottom; 16.3 N = 12.0 + 4.31 adds the thread tension, the part the thread carries, not the scale; 12.0 N assumes the reading does not change.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => 12 + 1000 * 60e-6 * g, want: 12.6, tol: 0.05 },
    },
    {
      id: 'q13',
      q: { th: 'จุกก๊อก (240 kg/m³) ถูกกดไว้ใต้น้ำแล้วปล่อย ความเร่งเริ่มต้นเท่าใด (ไม่คิดแรงต้านของน้ำ g = 9.8 m/s²)', en: 'A cork (240 kg/m³) is held under water and released. What is its initial acceleration? (ignore water drag; g = 9.8 m/s²)' },
      choices: ['31.0 m/s² up', '9.8 m/s² up', '7.45 m/s² up', '2.35 m/s² down', NONE],
      answer: 0,
      explain: { th: 'แรงลัพธ์ขึ้น `Vg(ρ_f − ρ_o)` มวล `ρ_o V` ดังนั้น `a = g(ρ_f − ρ_o)/ρ_o = 9.8 × (1000 − 240)/240 = 31.0 m/s²` ขึ้น (7.45 คือหารด้วย ρ ของน้ำแทนของจุก 2.35 คือ 9.8 × 240/1000 ซึ่งไม่มีความหมาย และจุกเบากว่าน้ำจึงต้องขึ้น)', en: 'Net upward force `Vg(ρ_f − ρ_o)`, mass `ρ_o V`, so `a = g(ρ_f − ρ_o)/ρ_o = 9.8 × (1000 − 240)/240 = 31.0 m/s²` upward. (7.45 divides by the water’s density instead of the cork’s; 2.35 is 9.8 × 240/1000, meaningless, and a cork lighter than water must go up.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => (g * (1000 - 240)) / 240, want: 31.0, tol: 0.05 },
    },
    {
      id: 'q14',
      q: { th: 'บอลลูนตรวจอากาศพร้อมเครื่องมือมีมวลรวม 12 kg (ไม่รวมฮีเลียม) ต้องบรรจุฮีเลียม (0.17 kg/m³) อย่างน้อยกี่ลูกบาศก์เมตร จึงลอยได้ในอากาศ (1.20 kg/m³)', en: 'A weather balloon and its instruments have a total mass of 12 kg (excluding the helium). What volume of helium (0.17 kg/m³) is needed, at least, for it to float in air (1.20 kg/m³)?' },
      choices: ['10.0 m³', '70.6 m³', '8.76 m³', '1.03 m³', '11.7 m³'],
      answer: 4,
      explain: { th: '`V(ρ_air − ρ_He) = 12` ดังนั้น `V = 12/(1.20 − 0.17) = 12/1.03 = 11.7 m³` (10.0 m³ ลืมน้ำหนักฮีเลียม 8.76 m³ บวกความหนาแน่นแทนการลบ 70.6 m³ หารด้วยความหนาแน่นฮีเลียม)', en: '`V(ρ_air − ρ_He) = 12`, so `V = 12/(1.20 − 0.17) = 12/1.03 = 11.7 m³`. (10.0 m³ ignores the helium’s weight; 8.76 m³ adds the densities instead of subtracting; 70.6 m³ divides by the helium density.)' },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => 12 / (1.2 - 0.17), want: 11.7, tol: 0.05 },
    },
    {
      id: 'q15',
      q: {
        th: 'ลิฟต์ไฮดรอลิกในโรงซ่อมใช้น้ำมัน (850 kg/m³) ลูกสูบใหญ่พื้นที่ 600 cm² รับเครื่องยนต์มวล 900 kg ส่วนลูกสูบเล็กพื้นที่ 6.0 cm² อยู่สูงกว่าผิวลูกสูบใหญ่ 1.5 m ลูกสูบทั้งสองเปิดสู่บรรยากาศ (ความดันบรรยากาศหักล้างกัน) และไม่คิดมวลลูกสูบ ต้องออกแรงกดลูกสูบเล็กเท่าใดจึงสมดุล (g = 9.8 m/s²)',
        en: 'A workshop hydraulic lift uses oil (850 kg/m³). The 600 cm² large piston carries a 900 kg engine; the 6.0 cm² small piston sits 1.5 m above the face of the large piston. Both pistons are open to the atmosphere (it cancels) and their masses are negligible. What force on the small piston holds the system in balance? (g = 9.8 m/s²)',
      },
      choices: ['88.2 N', '95.7 N', '9.0 N', '8.82 kN', '80.7 N'],
      answer: 4,
      explain: {
        th: 'ความดันเกจใต้ลูกสูบใหญ่ `= 900 × 9.8/0.0600 = 147,000 Pa` ที่ระดับลูกสูบเล็กซึ่ง **สูงกว่า** 1.5 m ความดันต่ำกว่าเท่ากับ ρgh: `147,000 − 850 × 9.8 × 1.5 = 147,000 − 12,495 = 134,505 Pa` ดังนั้น `F = 134,505 × 6.0 × 10⁻⁴ ≈ 80.7 N` (88.2 N ไม่คิดความต่างระดับ 95.7 N บวก ρgh แทนการลบ 9.0 N ใช้มวล 900 โดยไม่คูณ g และไม่คิดความต่างระดับ 8.82 kN คือน้ำหนักเครื่องยนต์)',
        en: 'Gauge pressure under the large piston `= 900 × 9.8/0.0600 = 147,000 Pa`. The small piston is 1.5 m **higher**, so the pressure there is lower by ρgh: `147,000 − 850 × 9.8 × 1.5 = 147,000 − 12,495 = 134,505 Pa`. So `F = 134,505 × 6.0 × 10⁻⁴ ≈ 80.7 N`. (88.2 N ignores the height difference; 95.7 N adds ρgh instead of subtracting; 9.0 N uses the 900 kg mass without g and ignores the height; 8.82 kN is the engine’s weight.)',
      },
      lesson: 'tang/physics/fluids-static',
      calc: { got: () => ((900 * g) / 0.06 - 850 * g * 1.5) * 6e-4, want: 80.7, tol: 0.05 },
    },
  ],
};

// ─── Ch. 14 · Fluids in motion ───────────────────────────────────────────────

const fluidsFlow: Lesson = {
  id: 'fluids-flow',
  title: { th: 'ของไหลที่เคลื่อนที่: ความต่อเนื่อง แบร์นูลลี และความหนืด', en: 'Fluids in motion: continuity, Bernoulli and viscosity' },
  summary: {
    th: 'อัตราการไหล J = Av สมการความต่อเนื่อง A₁v₁ = A₂v₂ อัตราเฉือนและความหนืด กฎของปัวซอย (J ∝ R⁴) งานของลูกสูบและงานของความดัน (W = PΔV) สมการแบร์นูลลี ทฤษฎีบทของทอร์ริเชลลี v = √(2gh) และเลขเรย์โนลด์กับการไหลปั่นป่วน พร้อมการใช้งานในการบิน เช่น ท่อพิโต-สแตติกและแรงยก',
    en: "Flow rate J = Av, the continuity equation A₁v₁ = A₂v₂, shear rate and viscosity, Poiseuille's law (J ∝ R⁴), work done by a piston and by a pressure (W = PΔV), Bernoulli's equation, Torricelli's theorem v = √(2gh), and the Reynolds number and turbulence, with aviation uses such as the pitot-static system and lift.",
  },
  minutes: 35,
  group: PHY.matter,
  ref: SCHAUM(14),
  covers: ['S14:fluid-flow-or-discharge', 'S14:equation-of-continuity', 'S14:shear-rate', 'S14:viscosity', 'S14:poiseuille-s-law', 'S14:work-done-by-a-piston', 'S14:work-done-by-a-pressure', 'S14:bernoulli-s-equation', 'S14:torricelli-s-theorem', 'S14:reynolds-number'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Flow (discharge) rate (J)', th: 'อัตราการไหล', note: { th: 'ปริมาตรที่ไหลผ่านต่อวินาที (m³/s)', en: 'volume passing per second (m³/s)' } },
        { en: 'Equation of continuity', th: 'สมการความต่อเนื่อง' },
        { en: 'Incompressible fluid', th: 'ของไหลที่อัดตัวไม่ได้ (ความหนาแน่นคงที่)' },
        { en: 'Streamline / steady flow', th: 'เส้นกระแส / การไหลคงตัว' },
        { en: 'Shear rate', th: 'อัตราเฉือน', note: { th: 'หน่วย s⁻¹', en: 'unit s⁻¹' } },
        { en: 'Viscosity (η)', th: 'ความหนืด', note: { th: 'หน่วย Pa·s (poiseuille)', en: 'unit Pa·s (poiseuille)' } },
        { en: 'Poise (P), centipoise (cP)', th: 'พอยส์ เซนติพอยส์', note: { th: '1 P = 0.1 Pa·s, 1 cP = 10⁻³ Pa·s', en: '1 P = 0.1 Pa·s, 1 cP = 10⁻³ Pa·s' } },
        { en: "Poiseuille's law", th: 'กฎของปัวซอย' },
        { en: "Bernoulli's equation", th: 'สมการของแบร์นูลลี' },
        { en: 'Dynamic pressure (½ρv²)', th: 'ความดันพลวัต' },
        { en: 'Static pressure', th: 'ความดันสถิต' },
        { en: 'Pitot tube', th: 'ท่อพิโต', note: { th: 'วัดความดันรวมเพื่อหาความเร็วอากาศ', en: 'senses total pressure to give airspeed' } },
        { en: 'Venturi', th: 'เวนจูรี (ท่อคอคอด)' },
        { en: "Torricelli's theorem", th: 'ทฤษฎีบทของทอร์ริเชลลี' },
        { en: 'Reynolds number (N_R)', th: 'เลขเรย์โนลด์', note: { th: 'ไม่มีหน่วย', en: 'dimensionless' } },
        { en: 'Laminar / turbulent flow', th: 'การไหลแบบราบเรียบ / แบบปั่นป่วน' },
      ],
    },

    { kind: 'heading', text: { th: '1. อัตราการไหล (Fluid flow or discharge)', en: '1. Fluid flow or discharge' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อของไหลไหลเต็มท่อด้วยอัตราเร็วเฉลี่ย v ในหนึ่งวินาที ของไหลเคลื่อนไปได้ระยะ v ปริมาตรที่ผ่านหน้าตัด A ในหนึ่งวินาทีจึงเป็น "ทรงกระบอก" ยาว v พื้นที่ฐาน A นี่คือ **อัตราการไหล** หรือ **discharge** `J = Av` (บางเล่มเรียก rate of flow หรือ discharge rate)\n\nหน่วย SI คือ m³/s แปลงหน่วยที่ใช้บ่อย:\n\n- `1 L/s = 10⁻³ m³/s`, `1 mL/s = 10⁻⁶ m³/s`\n- m³/s → m³/h คูณ 3600, m³/s → m³/min คูณ 60\n- ท่อกลม `A = πr² = πd²/4` (i.d. = inner diameter คือเส้นผ่านศูนย์กลางภายใน)\n\nโจทย์แบบกลับด้าน: ให้ปริมาตรที่ไหลออกในเวลาหนึ่ง หา J = ปริมาตร ÷ เวลา แล้วหาอัตราเร็ว `v = J/A`\n\nในบทนี้ส่วนใหญ่ถือว่าของไหลเป็น **ของไหลอุดมคติ:** ไหลคงตัว (Steady: ความเร็วที่แต่ละจุดไม่เปลี่ยนตามเวลา) อัตราการไหลเป็นแบบเส้นกระแส (Streamline) อัดตัวไม่ได้ และ (สำหรับแบร์นูลลี) ไม่มีความหนืด',
        en: 'When a fluid fills a pipe and flows at average speed v, in one second it moves forward a distance v. The volume crossing area A each second is a "cylinder" of length v and base A. This is the **flow** or **discharge**, `J = Av` (also called the rate of flow or discharge rate).\n\nThe SI unit is m³/s. Useful conversions:\n\n- `1 L/s = 10⁻³ m³/s`, `1 mL/s = 10⁻⁶ m³/s`\n- m³/s → m³/h × 3600; m³/s → m³/min × 60\n- round pipe `A = πr² = πd²/4` (i.d. = inner diameter)\n\nThe reverse question: given a volume delivered in some time, J = volume ÷ time, then the speed `v = J/A`.\n\nMost of this chapter treats an **ideal fluid**: steady flow (the velocity at each point does not change with time), streamline flow, incompressible and (for Bernoulli) non-viscous.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราการไหล', en: 'Flow rate (discharge)' },
      expr: 'J = A v = (volume)/(time)      A = πd²/4',
      vars: [
        { sym: 'J', meaning: { th: 'อัตราการไหล (m³/s)', en: 'flow rate (m³/s)' } },
        { sym: 'A', meaning: { th: 'พื้นที่หน้าตัดท่อ (m²)', en: 'cross-sectional area of the pipe (m²)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วเฉลี่ยของของไหล (m/s)', en: 'average fluid speed (m/s)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. สมการความต่อเนื่อง (Equation of continuity)', en: '2. The equation of continuity' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าของไหลอัดตัวไม่ได้ไหลเต็มท่อ ของไหลที่เข้าปลายหนึ่งต่อวินาทีต้องเท่ากับที่ออกอีกปลาย (ไม่มีที่ให้มันสะสมหรือหายไป) อัตราการไหลจึง **เท่ากันทุกหน้าตัด**\n\n`J = A₁v₁ = A₂v₂ = ค่าคงที่`\n\nท่อแคบลง ของไหลต้อง **เร็วขึ้น** เหมือนเอานิ้วบีบปลายสายยางแล้วน้ำพุ่งแรงขึ้น ท่อกลม `A ∝ d²` ดังนั้น `v₂ = v₁(d₁/d₂)²` เส้นผ่านศูนย์กลางเหลือครึ่งหนึ่ง ความเร็วเพิ่มเป็น 4 เท่า (ไม่ใช่ 2 เท่า)\n\nใช้ได้กับท่อหลายท่อต่อกันเป็นอนุกรม เช่น ท่อประปาหลักขนาดใหญ่ป้อนก๊อกเล็ก ๆ: น้ำในท่อหลักไหลช้ามากเมื่อเทียบกับที่ก๊อก ถ้าท่อแยกเป็นหลายสาขา อัตราการไหลรวมของทุกสาขาเท่ากับของท่อหลัก',
        en: 'When an incompressible fluid fills a pipe, what enters one end each second must leave the other (it has nowhere to pile up or vanish). So the flow rate is **the same through every cross-section**:\n\n`J = A₁v₁ = A₂v₂ = constant`\n\nWhere the pipe narrows, the fluid must go **faster**, like thumbing the end of a garden hose to make the water squirt. For a round pipe `A ∝ d²`, so `v₂ = v₁(d₁/d₂)²`: half the diameter means four times the speed (not twice).\n\nIt works for pipes joined in series, such as a large water main feeding a small tap: the water in the main moves very slowly compared with the tap. If a pipe splits into branches, the branch flows add up to the main flow.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการความต่อเนื่อง (ของไหลอัดตัวไม่ได้)', en: 'Continuity (incompressible fluid)' },
      expr: 'A₁v₁ = A₂v₂      v₂ = v₁ (d₁/d₂)²',
      vars: [
        { sym: 'A₁, A₂', meaning: { th: 'พื้นที่หน้าตัดสองตำแหน่งในท่อเดียวกัน', en: 'cross-sections at two places in the same pipe' } },
        { sym: 'd₁, d₂', meaning: { th: 'เส้นผ่านศูนย์กลางภายในของท่อกลม', en: 'inner diameters of a round pipe' } },
      ],
    },

    { kind: 'heading', text: { th: '3. อัตราเฉือน (Shear rate)', en: '3. Shear rate' } },
    {
      kind: 'text',
      body: {
        th: 'ของไหลจริงไหลเป็นชั้น ๆ ชั้นที่ติดผนังท่อเกือบไม่ขยับ ชั้นตรงกลางไหลเร็วที่สุด ชั้นที่อยู่ติดกันจึง "ไถล" ผ่านกัน นี่คือการเฉือนที่เกิดขึ้นตลอดเวลาในของไหล (ของแข็งถูกเฉือนแล้วหยุดที่มุมเฉือนค่าหนึ่ง แต่ของไหลถูกเฉือนต่อเนื่องไม่หยุด)\n\n**อัตราเฉือน** คืออัตราที่ความเครียดเฉือนในของไหลเปลี่ยนแปลงต่อเวลา เพราะความเครียดไม่มีหน่วย อัตราเฉือนจึงมีหน่วย **s⁻¹** ในกรณีที่ง่ายที่สุด เช่น ของไหลชั้นบางหนา y ระหว่างแผ่นนิ่งกับแผ่นที่ลากด้วยความเร็ว v อัตราเฉือนคือ `v/y` (ความเร็วที่ต่างกัน ÷ ระยะห่างระหว่างชั้น)',
        en: 'Real fluids flow in layers. The layer touching the pipe wall barely moves and the middle flows fastest, so neighbouring layers slide past each other. That is shear happening continuously in the fluid. (A solid sheared stops at some shear angle; a fluid keeps on shearing.)\n\nThe **shear rate** is the rate at which the shear strain in the fluid is changing. Strain has no unit, so the shear rate is in **s⁻¹**. In the simplest case, a thin layer of fluid of thickness y between a fixed plate and a plate dragged at speed v, the shear rate is `v/y` (the difference in speed ÷ the distance between the layers).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเฉือน (ชั้นของไหลบาง)', en: 'Shear rate (thin layer)' },
      expr: 'shear rate = Δ(shear strain)/Δt = v / y',
      vars: [
        { sym: 'v', meaning: { th: 'ความเร็วที่ต่างกันระหว่างสองผิว (m/s)', en: 'speed difference between the two surfaces (m/s)' } },
        { sym: 'y', meaning: { th: 'ความหนาของชั้นของไหล (m)', en: 'thickness of the fluid layer (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '4. ความหนืด (Viscosity)', en: '4. Viscosity' } },
    {
      kind: 'text',
      body: {
        th: '**ความหนืด η** บอกว่าต้องใช้ความเค้นเฉือนมากแค่ไหนจึงทำให้ของไหลมีอัตราเฉือน 1 หน่วย คือ "ความฝืด" ภายในของไหล น้ำผึ้งหรือยางมะตอยหนืดมาก (η สูง) น้ำหนืดน้อย อากาศหนืดน้อยยิ่งกว่า\n\n`η = ความเค้นเฉือน ÷ อัตราเฉือน` ดังนั้นแผ่นพื้นที่ A ที่ลากด้วยความเร็ว v บนชั้นของไหลหนา y ต้องใช้แรง `F = ηAv/y`\n\nหน่วย: `{Pa·s = N·s/m² = kg/(m·s)}` เรียกว่า **poiseuille (Pl)** หน่วยอื่นที่เจอบ่อย:\n\n- `1 poise ({P}) = 0.1 Pa·s`\n- `1 centipoise ({cP}) = 10⁻³ Pa·s` (น้ำที่ 20 °C ประมาณ 1.0 cP อากาศประมาณ 1.8 × 10⁻⁵ Pa·s)\n\nความหนืดของของเหลวลดลงมากเมื่ออุ่นขึ้น น้ำมันเครื่องตอนสตาร์ทเครื่องยนต์เย็นจึงข้นและไหลช้า',
        en: '**Viscosity η** measures how large a shear stress is needed to produce a unit shear rate: the internal friction of a fluid. Honey and tar are very viscous (large η); water is thin; air is thinner still.\n\n`η = shear stress ÷ shear rate`, so a plate of area A dragged at speed v over a fluid layer of thickness y needs a force `F = ηAv/y`.\n\nUnits: `{Pa·s = N·s/m² = kg/(m·s)}`, called the **poiseuille (Pl)**. Others you will meet:\n\n- `1 poise ({P}) = 0.1 Pa·s`\n- `1 centipoise ({cP}) = 10⁻³ Pa·s` (water at 20 °C is about 1.0 cP; air is about 1.8 × 10⁻⁵ Pa·s)\n\nA liquid’s viscosity falls sharply as it warms, which is why engine oil is thick and sluggish at a cold start.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความหนืด', en: 'Viscosity' },
      expr: 'η = (F/A) / (v/y)      F = η A v / y      1 Pa·s = 1 {Pl} = 10 {P} = 1000 {cP}',
      vars: [
        { sym: 'η', meaning: { th: 'ความหนืด (Pa·s)', en: 'viscosity (Pa·s)' } },
        { sym: 'F/A', meaning: { th: 'ความเค้นเฉือน (Pa)', en: 'shear stress (Pa)' } },
        { sym: 'v/y', meaning: { th: 'อัตราเฉือน (s⁻¹)', en: 'shear rate (s⁻¹)' } },
      ],
    },

    { kind: 'heading', text: { th: "5. กฎของปัวซอย (Poiseuille's law)", en: "5. Poiseuille's law" } },
    {
      kind: 'text',
      body: {
        th: 'ของไหลหนืดไหลผ่านท่อกลมยาว L รัศมี R ได้ต้องมีผลต่างความดันระหว่างปลายทั้งสอง `P_i − P_o` (ทางเข้าลบทางออก) ไว้ดันชนะความหนืด สำหรับการไหลแบบราบเรียบ (Laminar) อัตราการไหลคือ\n\n`J = πR⁴(P_i − P_o)/(8ηL)`\n\nอ่านสูตรให้ออก:\n\n- `J ∝ R⁴` สำคัญที่สุด! รัศมีลดลงครึ่งหนึ่ง อัตราการไหลเหลือ `(1/2)⁴ = 1/16` หลอดเลือดที่ตีบเพียงเล็กน้อยจึงลดการไหลของเลือดได้มาก และท่อไฮดรอลิกที่มีสิ่งอุดตันเพียงบางส่วนก็ทำให้ระบบตอบสนองช้าลงมาก\n- `J ∝ ΔP` ดันแรงเป็นสองเท่า ไหลเป็นสองเท่า\n- `J ∝ 1/η` ของไหลหนืดกว่า 250 เท่า ไหลช้ากว่า 250 เท่า (ที่ผลต่างความดันเท่ากัน)\n- `J ∝ 1/L` ท่อยาวขึ้นไหลน้อยลง\n\nท่อสองท่อต่อกันเป็นอนุกรม อัตราการไหลเท่ากัน ผลต่างความดันคร่อมแต่ละท่อจึง `∝ L/R⁴` ถ้าผลต่างความดันมาจากลำของเหลว (เช่น ขวดน้ำเกลือแขวนสูง h) ใช้ `ΔP = ρgh` หรือแปลง mmHg เป็น Pa ก่อน และถ้าปลายทางมีความดันสูงกว่าบรรยากาศ (เช่น ความดันในหลอดเลือดดำ) ต้องหักออก `ΔP = ρgh − P_{ปลายทาง}`',
        en: 'For a viscous fluid to flow through a round pipe of length L and radius R, there must be a pressure difference `P_i − P_o` (input minus output) to push against the viscosity. For laminar (smooth) flow the flow rate is\n\n`J = πR⁴(P_i − P_o)/(8ηL)`\n\nRead it properly:\n\n- `J ∝ R⁴` matters most! Halve the radius and the flow drops to `(1/2)⁴ = 1/16`. A slightly narrowed artery cuts blood flow a lot, and a partly blocked hydraulic line makes a system respond far more slowly.\n- `J ∝ ΔP`: twice the push, twice the flow.\n- `J ∝ 1/η`: a fluid 250 times more viscous flows 250 times less (for the same pressure difference).\n- `J ∝ 1/L`: a longer pipe passes less.\n\nFor two pipes in series the flow is the same, so the pressure drop across each is `∝ L/R⁴`. If the pressure difference comes from a liquid column (a drip bag hung h above the arm), use `ΔP = ρgh`, or convert mmHg to Pa first; and if the outlet sits above atmospheric pressure (the pressure in a vein, say), subtract it: `ΔP = ρgh − P_outlet`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของปัวซอย (การไหลแบบราบเรียบในท่อกลม)', en: "Poiseuille's law (laminar flow in a round pipe)" },
      expr: 'J = π R⁴ (P_i − P_o) / (8 η L)',
      vars: [
        { sym: 'R', meaning: { th: 'รัศมีภายในของท่อ (m) ยกกำลังสี่!', en: 'inner radius of the pipe (m), to the fourth power!' } },
        { sym: 'P_i − P_o', meaning: { th: 'ผลต่างความดันทางเข้าลบทางออก (Pa)', en: 'pressure difference, input minus output (Pa)' } },
        { sym: 'η', meaning: { th: 'ความหนืด (Pa·s)', en: 'viscosity (Pa·s)' } },
        { sym: 'L', meaning: { th: 'ความยาวท่อ (m)', en: 'length of the pipe (m)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-poiseuille',
      params: { r: 1.0, dp: 1.0, eta: 1.0 },
      caption: {
        th: 'ลูกศรแสดงความเร็วของแต่ละชั้น: ติดผนังเป็นศูนย์ ตรงกลางเร็วที่สุด (โปรไฟล์พาราโบลา) ลองลดรัศมีเหลือ 0.5 เท่า อัตราการไหลเหลือ 1/16',
        en: 'The arrows show each layer’s speed: zero at the wall, fastest in the middle (a parabolic profile). Cut the radius to 0.5 and the flow drops to 1/16.',
      },
    },

    { kind: 'heading', text: { th: '6. งานที่ทำโดยลูกสูบ (Work done by a piston)', en: '6. Work done by a piston' } },
    {
      kind: 'text',
      body: {
        th: 'ลูกสูบที่ดันของไหลปริมาตร V เข้าไปในกระบอกสูบที่มีความดันต้าน P คงที่ ต้องออกแรง `F = PA` และเคลื่อนที่ไประยะ `x = V/A` งานจึงเป็น `W = Fx = PA × V/A = PV` สังเกตว่า **พื้นที่ลูกสูบตัดกันหายไป** งานขึ้นกับความดันและปริมาตรที่ดันเข้าไปเท่านั้น\n\nตัวอย่าง: ปั๊มที่ดันน้ำ 2 m³ เข้าท่อประปาที่มีความดันเกจ 300 kPa ทำงาน `300 × 10³ × 2 = 6 × 10⁵ J` (ไม่ว่าลูกสูบจะใหญ่หรือเล็ก)',
        en: 'A piston forcing a volume V of fluid into a cylinder against a steady opposing pressure P must push with `F = PA` through a distance `x = V/A`. The work is `W = Fx = PA × V/A = PV`. Notice that **the piston area cancels**: the work depends only on the pressure and the volume pushed in.\n\nExample: a pump forcing 2 m³ of water into a main at a gauge pressure of 300 kPa does `300 × 10³ × 2 = 6 × 10⁵ J`, whatever the size of its piston.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'งานของลูกสูบ', en: 'Work done by a piston' },
      expr: 'W = P V',
      vars: [
        { sym: 'P', meaning: { th: 'ความดันที่ต้องดันชนะ (Pa)', en: 'opposing pressure (Pa)' } },
        { sym: 'V', meaning: { th: 'ปริมาตรของไหลที่ดันเข้าไป (m³)', en: 'volume of fluid forced in (m³)' } },
      ],
    },

    { kind: 'heading', text: { th: '7. งานที่ทำโดยความดัน (Work done by a pressure)', en: '7. Work done by a pressure' } },
    {
      kind: 'text',
      body: {
        th: 'กลับมุมมอง: ความดัน P ที่กระทำบนผิวพื้นที่ A ขณะผิวนั้นเคลื่อนที่ไประยะ Δx ในทิศตั้งฉากกับผิว (กวาดปริมาตร `ΔV = AΔx`) ทำงาน `W = PAΔx = PΔV` สูตรนี้ใช้กับกระบอกไฮดรอลิก (ของเหลวความดัน P ดันลูกสูบไป) และใช้ต่อในเรื่องอุณหพลศาสตร์ (แก๊สขยายตัว)\n\n**กำลัง** = งาน ÷ เวลา ถ้าปั๊มส่งของไหลด้วยอัตรา J (m³/s) เข้าไปที่ความดัน P กำลังคือ `P_power = P × J` ระวังตัว P สองตัว: ความดัน (Pa) กับกำลัง (W) และ `1 hp = 746 W`\n\nปั๊มที่ทั้งยกน้ำขึ้นสูง h และอัดเข้าท่อที่ความดันเกจ P ทำงานรวม `W = mgh + PΔV` ถ้าน้ำพุ่งออกปลายท่อด้วยอัตราเร็ว v ต้องบวกพลังงานจลน์ `½mv²` ด้วย (กำลัง = งานรวม ÷ เวลา) (หัวใจคนก็คิดแบบเดียวกัน: งานแต่ละจังหวะ ≈ ความดันเลือด × ปริมาตรเลือดที่บีบออก)',
        en: 'Seen the other way round: a pressure P acting on a surface of area A while the surface moves a distance Δx perpendicular to itself (sweeping a volume `ΔV = AΔx`) does work `W = PAΔx = PΔV`. This covers hydraulic cylinders (liquid at pressure P pushing a piston) and returns in thermodynamics (an expanding gas).\n\n**Power** = work ÷ time. A pump delivering fluid at a rate J (m³/s) into pressure P supplies power `P_power = P × J`. Mind the two P’s: pressure (Pa) and power (W); and `1 hp = 746 W`.\n\nA pump that both lifts water a height h and forces it into a main at gauge pressure P does total work `W = mgh + PΔV`. If the water also leaves the pipe at speed v, add its kinetic energy `½mv²` (power = total work ÷ time). (The heart works the same way: work per beat ≈ blood pressure × volume of blood pumped.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'งานและกำลังของความดัน', en: 'Work and power of a pressure' },
      expr: 'W = P A Δx = P ΔV      Power = P · J      W_pump = mgh + PΔV',
      vars: [
        { sym: 'ΔV', meaning: { th: 'ปริมาตรที่ผิวกวาดไป (m³)', en: 'volume swept by the surface (m³)' } },
        { sym: 'J', meaning: { th: 'อัตราการไหล (m³/s)', en: 'flow rate (m³/s)' } },
      ],
    },

    { kind: 'heading', text: { th: "8. สมการของแบร์นูลลี (Bernoulli's equation)", en: "8. Bernoulli's equation" } },
    {
      kind: 'text',
      body: {
        th: 'สมการของแบร์นูลลีคือ **กฎอนุรักษ์พลังงานสำหรับของไหล** เขียนต่อหนึ่งหน่วยปริมาตร เมื่อเปรียบเทียบสองจุดบนแนวการไหลเดียวกัน (จุด 1 สูง h₁ อัตราเร็ว v₁ ความดัน P₁ และจุด 2 เช่นกัน)\n\n`P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂`\n\n- `P` คือ "พลังงานจากความดัน" ต่อปริมาตร (งานที่ความดันทำ = PΔV)\n- `½ρv²` คือพลังงานจลน์ต่อปริมาตร (เรียกว่า **ความดันพลวัต**)\n- `ρgh` คือพลังงานศักย์ต่อปริมาตร\n\n**เงื่อนไข:** การไหลคงตัว ต่อเนื่อง ของไหลอัดตัวไม่ได้ และความหนืดน้อยจนไม่ต้องคิด (อากาศใช้ได้ดีเมื่อความเร็วต่ำกว่าราว 0.3 มัค) ท่อไม่จำเป็นต้องอยู่ในแนวราบ\n\n**ผลสำคัญ:** ที่ระดับเดียวกัน **ที่ใดไหลเร็ว ความดันต่ำ** ท่อที่คอดลงทำให้ของไหลเร็วขึ้น (ความต่อเนื่อง) ความดันตรงคอคอดจึงลดลง (แบร์นูลลี) โจทย์ท่อคอดจึงใช้สองสมการคู่กันเสมอ: หา v₂ จากความต่อเนื่องก่อน แล้วหา P₂ จากแบร์นูลลี\n\n**เวนจูรีมิเตอร์ (Venturi meter):** วัดผลต่างความดัน ΔP = P₁ − P₂ ระหว่างส่วนกว้างกับคอคอด แล้วคำนวณอัตราการไหลย้อนกลับ: แทน `v₁ = J/A₁` และ `v₂ = J/A₂` ลงในแบร์นูลลี (ท่อแนวราบ) ได้ `ΔP = ½ρJ²(1/A₂² − 1/A₁²)` จัดรูปเป็น `J = A₁A₂√(2ΔP/(ρ(A₁² − A₂²)))` ถ้าวัด ΔP ด้วยมาโนมิเตอร์ปรอทแบบผลต่างที่ต่อกับท่อน้ำ ค่าที่ถูกต้องคือ `ΔP = (ρ_Hg − ρ_{ของไหล})gh` เพราะของไหลในท่อเติมอยู่เหนือปรอทอีกข้างหนึ่ง (ถ้าใช้ ρ_Hg gh เฉย ๆ จะสูงไปราว 8% สำหรับน้ำ เพราะ 13.6/12.6 ≈ 1.08) คาร์บูเรเตอร์ของเครื่องยนต์ลูกสูบก็ใช้คอคอดดูดน้ำมัน ความดันและอุณหภูมิที่ลดลงตรงนั้นเป็นสาเหตุของน้ำแข็งเกาะคาร์บูเรเตอร์ (Carburettor icing)\n\n**ในการบิน:**\n\n- **ท่อพิโต-สแตติก (Pitot-static):** ท่อพิโตหันรับลม อากาศที่ปากท่อถูกทำให้หยุด จึงวัด **ความดันรวม** `P_s + ½ρv²` ส่วนช่องสแตติกที่ข้างลำตัววัด **ความดันสถิต** P_s เครื่องวัดความเร็วอากาศ (ASI) อ่านผลต่าง `½ρv²` แล้วแปลงเป็นความเร็ว `v = √(2(P_t − P_s)/ρ)` ความเร็วเป็นสองเท่า ความดันพลวัตเป็นสี่เท่า\n- **แรงยก:** อากาศเหนือปีกไหลเร็วกว่าใต้ปีก ความดันเหนือปีกจึงต่ำกว่า ผลต่างความดัน × พื้นที่ปีก คือแรงยก (ดูบทฟิสิกส์การบิน)',
        en: "Bernoulli's equation is **energy conservation for a flowing fluid**, written per unit volume. Comparing two points along the same stream (point 1 at height h₁ with speed v₁ and pressure P₁, and likewise point 2):\n\n`P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂`\n\n- `P` is the \"pressure energy\" per volume (the work a pressure does is PΔV)\n- `½ρv²` is kinetic energy per volume (called the **dynamic pressure**)\n- `ρgh` is potential energy per volume\n\n**Conditions:** steady, continuous flow of an incompressible fluid with negligible viscosity. (Air is fine below about Mach 0.3.) The pipe need not be horizontal.\n\n**Key result:** at the same height, **where the flow is fast, the pressure is low**. A narrowing speeds the fluid up (continuity), so the pressure in the throat drops (Bernoulli). Constriction problems therefore always use the pair: get v₂ from continuity first, then P₂ from Bernoulli.\n\n**Venturi meter:** measure the pressure difference ΔP = P₁ − P₂ between the wide part and the throat, then work back to the flow rate. Put `v₁ = J/A₁` and `v₂ = J/A₂` into Bernoulli (horizontal pipe): `ΔP = ½ρJ²(1/A₂² − 1/A₁²)`, which rearranges to `J = A₁A₂√(2ΔP/(ρ(A₁² − A₂²)))`. If ΔP is read on a differential mercury manometer connected to a water line, the correct value is `ΔP = (ρ_Hg − ρ_fluid)gh`, because the pipe’s fluid fills the tube above the mercury on the other side (using ρ_Hg gh alone is about 8% too high for water, since 13.6/12.6 ≈ 1.08). A piston engine’s carburettor uses a venturi to draw in fuel; the pressure and temperature drop there is what causes carburettor icing.\n\n**In aviation:**\n\n- **Pitot-static system:** the pitot tube faces the airflow; air entering it is brought to rest, so it senses the **total pressure** `P_s + ½ρv²`. The static port on the fuselage side senses the **static pressure** P_s. The airspeed indicator reads the difference `½ρv²` and converts it to speed, `v = √(2(P_t − P_s)/ρ)`. Twice the speed, four times the dynamic pressure.\n- **Lift:** air over the wing moves faster than air below, so the pressure on top is lower. The pressure difference × wing area is the lift (see the flight-physics lesson).",
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการของแบร์นูลลี', en: "Bernoulli's equation" },
      expr: 'P₁ + ½ρv₁² + ρgh₁ = P₂ + ½ρv₂² + ρgh₂',
      vars: [
        { sym: 'P', meaning: { th: 'ความดัน ณ จุดนั้น (Pa)', en: 'pressure at that point (Pa)' } },
        { sym: '½ρv²', meaning: { th: 'ความดันพลวัต = พลังงานจลน์ต่อปริมาตร (Pa = J/m³)', en: 'dynamic pressure = KE per volume (Pa = J/m³)' } },
        { sym: 'ρgh', meaning: { th: 'พลังงานศักย์ต่อปริมาตร (h วัดจากระดับอ้างอิงเดียวกัน)', en: 'PE per volume (h from one common reference level)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ท่อพิโต: ความเร็วจากความดันพลวัต', en: 'Pitot tube: speed from dynamic pressure' },
      expr: 'P_total − P_static = ½ρv²      v = √(2(P_total − P_static)/ρ)',
      vars: [
        { sym: 'ρ', meaning: { th: 'ความหนาแน่นอากาศ (ระดับน้ำทะเล ISA 1.225 kg/m³)', en: 'air density (ISA sea level 1.225 kg/m³)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'เวนจูรีมิเตอร์ (ท่อแนวราบ)', en: 'Venturi meter (horizontal)' },
      expr: 'J = A₁A₂ √(2ΔP / (ρ(A₁² − A₂²)))      ΔP_manometer = (ρ_m − ρ)gh',
      vars: [
        { sym: 'ΔP', meaning: { th: 'P₁ − P₂ ส่วนกว้างลบคอคอด (Pa)', en: 'P₁ − P₂, wide part minus throat (Pa)' } },
        { sym: 'A₁, A₂', meaning: { th: 'พื้นที่หน้าตัดส่วนกว้างและคอคอด (m²)', en: 'wide and throat cross-sections (m²)' } },
        { sym: 'ρ_m', meaning: { th: 'ความหนาแน่นของของเหลวในมาโนมิเตอร์ เช่น ปรอท', en: 'density of the manometer liquid, e.g. mercury' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-venturi',
      params: { v1: 2.0, d1: 8, d2: 4 },
      caption: {
        th: 'ลำของเหลวในหลอดเล็ก ๆ บอกความดันสถิตในท่อ ตรงคอคอดของไหลเร็วขึ้นตาม (d₁/d₂)² และความดันลดลงตามแบร์นูลลี ลองบีบคอคอดให้แคบลงจนความดันเกจตรงนั้นเป็นศูนย์และติดลบ (ต่ำกว่าบรรยากาศ)',
        en: 'The little standpipes show the static pressure in the pipe. In the throat the fluid speeds up by (d₁/d₂)² and the pressure drops, as Bernoulli says. Squeeze the throat until the gauge pressure there reaches zero and goes negative (below atmospheric).',
      },
    },
    {
      kind: 'figure',
      id: 'phy-airfoil',
      params: { aoa: 5, speed: 150 },
      caption: {
        th: 'แบร์นูลลีบนปีก: อากาศเหนือปีกเร็วกว่า ความดันต่ำกว่า เกิดแรงยก ความเร็วเป็นสองเท่า แรงยกเป็นสี่เท่า (เหมือนความดันพลวัต ½ρv²)',
        en: 'Bernoulli on a wing: faster air on top, lower pressure, lift. Twice the speed gives four times the lift (just like the dynamic pressure ½ρv²).',
      },
    },

    { kind: 'heading', text: { th: "9. ทฤษฎีบทของทอร์ริเชลลี (Torricelli's theorem)", en: "9. Torricelli's theorem" } },
    {
      kind: 'text',
      body: {
        th: 'ถังเปิดด้านบน มีรูอยู่ลึก h ใต้ผิวของเหลว ใช้แบร์นูลลีระหว่างผิวบน (จุด 1) กับรู (จุด 2): ทั้งสองจุดเปิดสู่อากาศ `P₁ = P₂ = P_atm` ถังกว้างมากผิวบนแทบไม่ขยับ `v₁ ≈ 0` จึงเหลือ `ρgh = ½ρv₂²`\n\n`v = √(2gh)`\n\nเท่ากับความเร็วของวัตถุที่ตกอิสระลงมาสูง h พอดี (พลังงานศักย์กลายเป็นพลังงานจลน์) และไม่ขึ้นกับความหนาแน่นของของเหลว อัตราการไหลออกคือ `J = A_{รู} × √(2gh)` รูลึกขึ้น 4 เท่า ความเร็วเพิ่มเพียง 2 เท่า\n\n**กรณีที่ขยายออกมา:**\n\n- **เพิ่มความดันที่ผิวบน ΔP** (ถังปิดอัดแก๊ส): `½ρv² = ΔP + ρgh` ได้ `v = √(2ΔP/ρ + 2gh)`\n- **ถังแรงดันรั่วที่ระดับเดียวกัน:** ใช้เฉพาะผลต่างความดัน `v = √(2ΔP/ρ)`\n- **หัวฉีดน้ำพุ่งขึ้นสูง h:** น้ำต้องออกด้วย `v = √(2gh)` ความดันเกจในสายยางต้องเป็น `ΔP = ½ρv² = ρgh` เหมือนเอาทอร์ริเชลลีกลับหัว\n- **ก๊อกน้ำ:** ความดันเกจในท่อ P ทำให้น้ำออกด้วย `v ≈ √(2P/ρ)` (เมื่อความเร็วในท่อน้อยกว่ามาก)',
        en: "An open-topped tank has a hole a depth h below the liquid surface. Apply Bernoulli between the surface (point 1) and the hole (point 2): both are open to the air, `P₁ = P₂ = P_atm`, and in a wide tank the surface barely moves, `v₁ ≈ 0`. What is left is `ρgh = ½ρv₂²`:\n\n`v = √(2gh)`\n\nThat is exactly the speed of something dropped from height h (PE turns into KE), and it does not depend on the liquid’s density. The outflow is `J = A_hole × √(2gh)`. Four times the depth only doubles the speed.\n\n**Extended cases:**\n\n- **Extra pressure ΔP on the surface** (a closed, pressurised tank): `½ρv² = ΔP + ρgh`, so `v = √(2ΔP/ρ + 2gh)`.\n- **A pressurised tank leaking at the same level:** only the pressure difference counts, `v = √(2ΔP/ρ)`.\n- **A nozzle shooting water up a height h:** the water must leave at `v = √(2gh)`, so the hose's gauge pressure must be `ΔP = ½ρv² = ρgh`: Torricelli turned upside down.\n- **A tap:** a gauge pressure P in the pipe makes water leave at `v ≈ √(2P/ρ)` (when the speed inside the pipe is much smaller).",
      },
    },
    {
      kind: 'formula',
      label: { th: 'ทฤษฎีบทของทอร์ริเชลลีและส่วนขยาย', en: "Torricelli's theorem and extensions" },
      expr: 'v = √(2gh)      J = A √(2gh)      v = √(2ΔP/ρ + 2gh)',
      vars: [
        { sym: 'h', meaning: { th: 'ความลึกของรูใต้ผิวของเหลว (m)', en: 'depth of the hole below the surface (m)' } },
        { sym: 'ΔP', meaning: { th: 'ความดันที่เพิ่มบนผิว (เกินบรรยากาศ) (Pa)', en: 'extra pressure on the surface (above atmospheric) (Pa)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pfl-torricelli',
      params: { h: 1.8, extra: 0 },
      caption: {
        th: 'ลากรูให้ลึกขึ้น น้ำพุ่งออกเร็วขึ้นตาม √(2gh) ลองเพิ่มความดันเหนือผิวน้ำ (ถังปิด) ความเร็วเพิ่มเหมือนรูลึกขึ้นอีก ΔP/(ρg)',
        en: 'Drag the hole deeper and the jet leaves faster, as √(2gh). Add pressure above the water (a sealed tank): the speed rises as if the hole were ΔP/(ρg) deeper.',
      },
    },

    { kind: 'heading', text: { th: '10. เลขเรย์โนลด์ (Reynolds number)', en: '10. The Reynolds number' } },
    {
      kind: 'text',
      body: {
        th: 'การไหลมีสองแบบ: **ราบเรียบ (Laminar)** ชั้นของไหลเรียงกันเป็นระเบียบ เช่น ควันธูปช่วงแรกที่ลอยขึ้นเป็นเส้นตรง กับ **ปั่นป่วน (Turbulent)** มีกระแสวน เช่น ควันช่วงบนที่ม้วนกระจาย การไหลจะเป็นแบบใดบอกได้ด้วย **เลขเรย์โนลด์** ซึ่งไม่มีหน่วย\n\n`N_R = ρvD/η`\n\nโดย D คือเส้นผ่านศูนย์กลางของท่อ (หรือขนาดของสิ่งกีดขวางที่ของไหลไหลผ่าน) ตามหนังสือ:\n\n- ในท่อ: `N_R` เกินราว **2000** มักเป็นการไหลแบบปั่นป่วน\n- ไหลผ่านสิ่งกีดขวาง: เกินราว **10** ก็เริ่มปั่นป่วน\n\nเร็วขึ้น ท่อใหญ่ขึ้น หรือหนาแน่นขึ้น → N_R สูง → ปั่นป่วน ความหนืดสูง → N_R ต่ำ → ราบเรียบ (กฎของปัวซอยใช้ได้เฉพาะการไหลแบบราบเรียบ) อัตราเร็วสูงสุดที่ยังไหลราบเรียบได้คือ `v = N_R η/(ρD)` เมื่อแทน N_R = 2000\n\n**ความคล้ายเชิงพลศาสตร์ (Similarity):** ระบบที่มีรูปทรงเหมือนกัน ถ้ามีเลขเรย์โนลด์ใกล้กัน จะไหลคล้ายกัน นี่คือหลักของอุโมงค์ลม: ทดสอบเครื่องบินจำลองที่ย่อขนาดลง ต้องให้ N_R เท่าของจริง ถ้าใช้อากาศชนิดเดียวกัน (ρ, η เท่ากัน) ต้องได้ `v_model D_model = v_real D_real` แบบจำลองเล็กลง 10 เท่าต้องใช้ลมเร็วขึ้น 10 เท่า อุโมงค์ลมจริงจึงมักอัดอากาศให้หนาแน่นขึ้นหรือทำให้เย็นจัดเพื่อลดความเร็วที่ต้องใช้',
        en: 'Flow comes in two kinds: **laminar**, with layers sliding neatly past each other, like incense smoke rising in a straight thread at first; and **turbulent**, full of eddies, like the same smoke curling apart higher up. Which one you get is predicted by the dimensionless **Reynolds number**\n\n`N_R = ρvD/η`\n\nwhere D is the pipe diameter (or the size of an obstacle the fluid flows past). Per the book:\n\n- in pipes, `N_R` above about **2000** usually means turbulence;\n- flowing past an obstacle, above about **10** it turns turbulent.\n\nFaster, wider or denser → larger N_R → turbulent; more viscous → smaller N_R → laminar. (Poiseuille’s law holds only for laminar flow.) The top speed that stays laminar is `v = N_R η/(ρD)` with N_R = 2000.\n\n**Similarity:** systems of the same geometry flow alike if their Reynolds numbers are close. That is the basis of wind tunnels: a scale model must match the real aircraft’s N_R. In the same air (same ρ and η) that means `v_model D_model = v_real D_real`, so a model 10 times smaller needs 10 times the airspeed. Real tunnels often pressurise or chill the air to raise its density and cut the speed needed.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เลขเรย์โนลด์', en: 'Reynolds number' },
      expr: 'N_R = ρ v D / η      {(pipe: turbulent above ≈ 2000; obstacle: above ≈ 10)}',
      vars: [
        { sym: 'ρ', meaning: { th: 'ความหนาแน่นของไหล (kg/m³)', en: 'fluid density (kg/m³)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วการไหล (m/s)', en: 'flow speed (m/s)' } },
        { sym: 'D', meaning: { th: 'เส้นผ่านศูนย์กลางท่อ หรือขนาดสิ่งกีดขวาง (m)', en: 'pipe diameter or obstacle size (m)' } },
        { sym: 'η', meaning: { th: 'ความหนืด (Pa·s)', en: 'viscosity (Pa·s)' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างโจทย์', en: 'Worked examples' } },
    {
      kind: 'example',
      q: {
        th: 'ท่อน้ำมันเชื้อเพลิงเส้นผ่านศูนย์กลางภายใน 12 mm มีน้ำมันไหลด้วยอัตราเร็ว 1.5 m/s แล้วเข้าสู่ท่อเล็กเส้นผ่านศูนย์กลาง 4.0 mm (ไหลเต็มท่อทั้งคู่) อัตราเร็วในท่อเล็กเท่าใด',
        en: 'Fuel flows at 1.5 m/s in a 12 mm i.d. line, then into a 4.0 mm i.d. line (both running full). What is its speed in the small line?',
      },
      choices: ['4.5 m/s', '13.5 m/s', '0.17 m/s', '40.5 m/s', NONE],
      answer: 1,
      steps: [
        { th: 'ความต่อเนื่อง `A₁v₁ = A₂v₂` และ `A ∝ d²` ดังนั้น `v₂ = v₁(d₁/d₂)² = 1.5 × (12/4.0)² = 1.5 × 9 = 13.5 m/s` ตอบ B', en: 'Continuity `A₁v₁ = A₂v₂` with `A ∝ d²`: `v₂ = v₁(d₁/d₂)² = 1.5 × (12/4.0)² = 1.5 × 9 = 13.5 m/s`. Answer B.' },
        { th: '4.5 m/s ลืมยกกำลังสอง 0.17 m/s กลับอัตราส่วน (ท่อแคบต้องเร็วขึ้น ไม่ใช่ช้าลง) 40.5 m/s ยกกำลังสาม', en: '4.5 m/s forgets to square; 0.17 m/s inverts the ratio (a narrower pipe must be faster, not slower); 40.5 m/s cubes it.' },
      ],
      calc: { got: () => 1.5 * (12 / 4) ** 2, want: 13.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'น้ำไหลในท่อแนวราบ ที่จุด 1 เส้นผ่านศูนย์กลาง 8.0 cm ความดัน 250 kPa อัตราเร็ว 2.0 m/s จากนั้นท่อคอดเหลือ 4.0 cm ที่จุด 2 ความดันที่จุด 2 เท่าใด (น้ำ 1000 kg/m³ ไม่คิดความหนืด)',
        en: 'Water flows in a horizontal pipe. At point 1 the diameter is 8.0 cm, the pressure 250 kPa and the speed 2.0 m/s. The pipe narrows to 4.0 cm at point 2. What is the pressure at point 2? (water 1000 kg/m³, viscosity negligible)',
      },
      choices: ['280 kPa', '244 kPa', '190 kPa', '220 kPa', NONE],
      answer: 3,
      steps: [
        { th: 'ความต่อเนื่องก่อน: `v₂ = 2.0 × (8.0/4.0)² = 8.0 m/s`', en: 'Continuity first: `v₂ = 2.0 × (8.0/4.0)² = 8.0 m/s`.' },
        { th: 'แบร์นูลลี (h เท่ากัน): `P₂ = P₁ + ½ρ(v₁² − v₂²) = 250,000 + ½ × 1000 × (4.0 − 64) = 250,000 − 30,000 = 220,000 Pa = 220 kPa` ตอบ D', en: 'Bernoulli (same h): `P₂ = P₁ + ½ρ(v₁² − v₂²) = 250,000 + ½ × 1000 × (4.0 − 64) = 250,000 − 30,000 = 220,000 Pa = 220 kPa`. Answer D.' },
        { th: '280 kPa บวกแทนลบ (ที่คอคอดความดันต้องลดลง) 244 kPa ลืมยกกำลังสองตอนหา v₂ (ได้ 4 m/s) 190 kPa ลืม ½', en: '280 kPa adds instead of subtracting (the throat pressure must fall); 244 kPa forgets to square when finding v₂ (gets 4 m/s); 190 kPa drops the ½.' },
      ],
      calc: { got: () => (250e3 + 0.5 * 1000 * (2 ** 2 - (2 * (8 / 4) ** 2) ** 2)) / 1000, want: 220 },
    },
    {
      kind: 'example',
      q: {
        th: 'เวนจูรีมิเตอร์ในท่อน้ำแนวราบ ส่วนกว้างเส้นผ่านศูนย์กลาง 10.0 cm คอคอด 5.0 cm เกจวัดได้ P₁ − P₂ = 15.0 kPa อัตราการไหลเท่าใด (น้ำ 1000 kg/m³ ไม่คิดความหนืด)',
        en: 'A venturi meter sits in a horizontal water line: 10.0 cm diameter at the wide part, 5.0 cm at the throat. Gauges read P₁ − P₂ = 15.0 kPa. What is the flow rate? (water 1000 kg/m³, viscosity negligible)',
      },
      choices: ['24.8 L/s', '11.1 L/s', '2.78 L/s', '10.8 L/s', NONE],
      answer: 1,
      steps: [
        { th: 'ความต่อเนื่อง: `A₁/A₂ = (10.0/5.0)² = 4` ดังนั้น `v₂ = 4v₁`', en: 'Continuity: `A₁/A₂ = (10.0/5.0)² = 4`, so `v₂ = 4v₁`.' },
        { th: 'แบร์นูลลี (h เท่ากัน): `P₁ − P₂ = ½ρ(v₂² − v₁²) = ½ × 1000 × (16 − 1)v₁² = 7500 v₁²` ดังนั้น `v₁² = 15,000/7500 = 2.0` และ `v₁ = 1.41 m/s`', en: 'Bernoulli (same h): `P₁ − P₂ = ½ρ(v₂² − v₁²) = ½ × 1000 × (16 − 1)v₁² = 7500 v₁²`, so `v₁² = 15,000/7500 = 2.0` and `v₁ = 1.41 m/s`.' },
        { th: '`J = A₁v₁ = π(0.050)² × 1.414 = 7.85 × 10⁻³ × 1.414 = 0.0111 m³/s = 11.1 L/s` ตอบ B', en: '`J = A₁v₁ = π(0.050)² × 1.414 = 7.85 × 10⁻³ × 1.414 = 0.0111 m³/s = 11.1 L/s`. Answer B.' },
        { th: '24.8 L/s ใช้อัตราส่วนเส้นผ่านศูนย์กลางโดยไม่ยกกำลังสอง (v₂ = 2v₁) 2.78 L/s คูณ v₁ กับพื้นที่คอคอดแทนพื้นที่ส่วนกว้าง 10.8 L/s ไม่คิด v₁ ในแบร์นูลลี (ถือว่า ΔP = ½ρv₂²)', en: '24.8 L/s uses the diameter ratio without squaring (v₂ = 2v₁); 2.78 L/s multiplies v₁ by the throat area instead of the wide area; 10.8 L/s leaves v₁ out of Bernoulli (takes ΔP = ½ρv₂²).' },
      ],
      calc: {
        got: () => {
          const A1 = PI * 0.05 ** 2;
          const A2 = PI * 0.025 ** 2;
          return A1 * A2 * Math.sqrt((2 * 15e3) / (1000 * (A1 ** 2 - A2 ** 2))) * 1000;
        },
        want: 11.1,
        tol: 0.05,
      },
    },
    {
      kind: 'example',
      q: {
        th: 'ระบบพิโต-สแตติกของเครื่องบินวัดได้ ความดันรวม − ความดันสถิต = 3.0 kPa ที่ระดับน้ำทะเล (ρ = 1.225 kg/m³) ความเร็วอากาศเท่าใด',
        en: 'An aircraft’s pitot-static system measures total minus static pressure = 3.0 kPa at sea level (ρ = 1.225 kg/m³). What is the airspeed?',
      },
      choices: ['49.5 m/s', '2.45 m/s', '70.0 m/s', '4900 m/s', NONE],
      answer: 2,
      steps: [
        { th: 'ผลต่างคือความดันพลวัต `½ρv² = 3000 Pa` ดังนั้น `v = √(2 × 3000/1.225) = √4898 = 70.0 m/s` (ประมาณ 136 kt) ตอบ C', en: 'The difference is the dynamic pressure, `½ρv² = 3000 Pa`, so `v = √(2 × 3000/1.225) = √4898 = 70.0 m/s` (about 136 kt). Answer C.' },
        { th: '49.5 m/s ลืมเลข 2 (ลืม ½) 2.45 m/s ใช้ความหนาแน่นของน้ำ 4900 m/s ลืมถอดราก', en: '49.5 m/s loses the 2 (forgets the ½); 2.45 m/s uses the density of water; 4900 m/s forgets the square root.' },
      ],
      calc: { got: () => Math.sqrt((2 * 3000) / 1.225), want: 70.0, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ถังน้ำเปิดด้านบนบนหลังคาโรงซ่อมเครื่องบินมีรูพื้นที่ 2.0 cm² อยู่ลึก 1.8 m ใต้ผิวน้ำ ถังกว้างมาก ใน 1 นาทีน้ำไหลออกประมาณกี่ลิตร (g = 9.8 m/s²)',
        en: 'An open tank on a hangar roof has a 2.0 cm² hole 1.8 m below the water surface. The tank is very wide. About how many litres flow out in one minute? (g = 9.8 m/s²)',
      },
      choices: ['71.3 L', '1.19 L', '50.4 L', '713 L', NONE],
      answer: 0,
      steps: [
        { th: 'ทอร์ริเชลลี: `v = √(2gh) = √(2 × 9.8 × 1.8) = √35.28 = 5.94 m/s`', en: 'Torricelli: `v = √(2gh) = √(2 × 9.8 × 1.8) = √35.28 = 5.94 m/s`.' },
        { th: '`J = Av = 2.0 × 10⁻⁴ × 5.94 = 1.19 × 10⁻³ m³/s = 1.19 L/s` ใน 60 s: `1.19 × 60 = 71.3 L` ตอบ A', en: '`J = Av = 2.0 × 10⁻⁴ × 5.94 = 1.19 × 10⁻³ m³/s = 1.19 L/s`; in 60 s: `1.19 × 60 = 71.3 L`. Answer A.' },
        { th: '1.19 L คือต่อวินาที ไม่ใช่ต่อนาที 50.4 L ลืมเลข 2 ใน √(2gh) 713 L แปลง cm² ผิด (ใช้ 10⁻³)', en: '1.19 L is per second, not per minute; 50.4 L drops the 2 in √(2gh); 713 L mis-converts cm² (using 10⁻³).' },
      ],
      calc: { got: () => 2e-4 * Math.sqrt(2 * g * 1.8) * 60 * 1000, want: 71.3, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ท่อไฮดรอลิกมีคราบสะสมจนรัศมีภายในลดลง 20% ถ้าผลต่างความดันคร่อมท่อเท่าเดิมและการไหลเป็นแบบราบเรียบ อัตราการไหลเหลือประมาณกี่เปอร์เซ็นต์ของเดิม',
        en: 'Deposits cut the inner radius of a hydraulic line by 20%. With the same pressure difference and laminar flow, the flow rate falls to about what percentage of its original value?',
      },
      choices: ['80%', '64%', '51%', '20%', '41%'],
      answer: 4,
      steps: [
        { th: 'กฎของปัวซอย `J ∝ R⁴` รัศมีเหลือ 0.80 เท่า: `0.80⁴ = 0.41` เหลือราว 41% ตอบ E', en: "Poiseuille: `J ∝ R⁴`. The radius becomes 0.80 of before: `0.80⁴ = 0.41`, about 41%. Answer E." },
        { th: '80% คิดว่าแปรตรงกับ R, 64% คิดตาม R² (พื้นที่) 51% คือ R³ และ 20% สับสนกับเปอร์เซ็นต์ที่ลดลง ประเด็นคือรัศมีลดนิดเดียว การไหลลดเกินครึ่ง', en: '80% assumes J ∝ R; 64% follows R² (the area); 51% is R³; 20% confuses it with the cut itself. The point: a small loss of radius more than halves the flow.' },
      ],
      calc: { got: () => 0.8 ** 4 * 100, want: 41, tol: 0.05 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'ความหนืดมีหน่วย SI ใด', en: 'What is the SI unit of viscosity?' },
      choices: ['Pa/s', 'N/m', 'Pa·s', 's⁻¹'],
      answer: 2,
      why: { th: '`η = ความเค้นเฉือน ÷ อัตราเฉือน = Pa ÷ {s⁻¹} = Pa·s` (= N·s/m² = kg/(m·s)) ส่วน s⁻¹ คือหน่วยของอัตราเฉือน', en: '`η = shear stress ÷ shear rate = Pa ÷ {s⁻¹} = Pa·s` (= N·s/m² = kg/(m·s)). s⁻¹ is the unit of shear rate.' },
    },
    {
      kind: 'check',
      q: { th: 'ของไหลไหลในท่อแนวราบที่คอดลง ในส่วนที่แคบ อัตราเร็วและความดันเป็นอย่างไร', en: 'A fluid flows through a horizontal pipe that narrows. In the narrow part, what happens to the speed and the pressure?' },
      choices: [
        { th: 'เร็วขึ้น ความดันสูงขึ้น', en: 'Faster, higher pressure' },
        { th: 'เร็วขึ้น ความดันต่ำลง', en: 'Faster, lower pressure' },
        { th: 'ช้าลง ความดันต่ำลง', en: 'Slower, lower pressure' },
        { th: 'อัตราเร็วเท่าเดิม ความดันต่ำลง', en: 'Same speed, lower pressure' },
      ],
      answer: 1,
      why: { th: 'ความต่อเนื่อง: A เล็กลง v ต้องมากขึ้น แบร์นูลลี (h เท่ากัน): ½ρv² เพิ่ม P ต้องลด', en: 'Continuity: smaller A means larger v. Bernoulli at the same height: ½ρv² goes up, so P must go down.' },
    },
    {
      kind: 'check',
      q: { th: 'น้ำ (ρ = 1000 kg/m³, η = 1.0 × 10⁻³ Pa·s) ไหลด้วยอัตราเร็ว 0.50 m/s ในท่อเส้นผ่านศูนย์กลาง 2.0 cm เลขเรย์โนลด์และลักษณะการไหลคือข้อใด', en: 'Water (ρ = 1000 kg/m³, η = 1.0 × 10⁻³ Pa·s) flows at 0.50 m/s in a 2.0 cm diameter pipe. What are the Reynolds number and the kind of flow?' },
      choices: [
        { th: '10,000 ปั่นป่วน', en: '10,000; turbulent' },
        { th: '10,000 ราบเรียบ', en: '10,000; laminar' },
        { th: '100 ราบเรียบ', en: '100; laminar' },
        { th: '1000 ราบเรียบ', en: '1000; laminar' },
      ],
      answer: 0,
      why: { th: '`N_R = ρvD/η = 1000 × 0.50 × 0.020/(1.0 × 10⁻³) = 10,000` เกิน 2000 มาก จึงปั่นป่วน (100 และ 1000 มาจากการแปลงหน่วยผิด)', en: '`N_R = ρvD/η = 1000 × 0.50 × 0.020/(1.0 × 10⁻³) = 10,000`, far above 2000, so turbulent. (100 and 1000 come from unit slips.)' },
      calc: { got: () => (1000 * 0.5 * 0.02) / 1e-3, want: 10000 },
    },
    {
      kind: 'check',
      q: { th: 'ปั๊มส่งน้ำ 0.050 m³/s เข้าท่อหลักแนวราบที่ความดันเกจ 300 kPa กำลังที่ปั๊มต้องให้เท่าใด', en: 'A pump delivers 0.050 m³/s of water into a level main at a gauge pressure of 300 kPa. What power must it supply?' },
      choices: ['15 W', '1.5 kW', '150 kW', '15 kW'],
      answer: 3,
      why: { th: '`กำลัง = P × J = 300 × 10³ × 0.050 = 15,000 W = 15 kW` (15 W คือใช้ความดันเป็น 300 โดยลืมแปลง kPa เป็น Pa ส่วน 1.5 kW และ 150 kW คือเลื่อนหลักผิด)', en: '`Power = P × J = 300 × 10³ × 0.050 = 15,000 W = 15 kW`. (15 W leaves the pressure as 300, forgetting kPa → Pa; 1.5 kW and 150 kW are power-of-ten slips.)' },
      calc: { got: () => (300e3 * 0.05) / 1000, want: 15 },
    },
    {
      kind: 'check',
      q: { th: 'ถังเปิดมีรูที่ความลึก h น้ำพุ่งออกด้วยอัตราเร็ว v ถ้ารูอยู่ลึก 4h อัตราเร็วเป็นเท่าใด', en: 'An open tank has a hole at depth h, and water leaves at speed v. If the hole were at depth 4h, what would the speed be?' },
      choices: ['4v', '2v', '16v', 'v'],
      answer: 1,
      why: { th: '`v = √(2gh)` ดังนั้น `v ∝ √h` ลึก 4 เท่า เร็วขึ้น `√4 = 2` เท่า', en: '`v = √(2gh)`, so `v ∝ √h`: 4 times the depth gives `√4 = 2` times the speed.' },
      // ratio of speeds v(4h)/v(h) = √(2g·4h)/√(2g·h)
      calc: { got: () => Math.sqrt(2 * g * 4) / Math.sqrt(2 * g * 1), want: 2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'อัตราเฉือน (Shear rate) มีหน่วยใด', en: 'What is the unit of shear rate?' },
      choices: ['s⁻¹', 'Pa', 'm/s', 'Pa·s'],
      answer: 0,
      why: { th: 'อัตราเฉือนคือความเครียดเฉือน (ไม่มีหน่วย) ต่อเวลา จึงเป็น s⁻¹ (เช่น v/y = (m/s)/m) Pa·s เป็นหน่วยของความหนืด', en: 'Shear rate is shear strain (no unit) per unit time, so s⁻¹ (e.g. v/y = (m/s)/m). Pa·s is the unit of viscosity.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- **ความต่อเนื่องใช้ d²:** เส้นผ่านศูนย์กลางครึ่งหนึ่ง เร็วขึ้น 4 เท่า\n- **โจทย์ท่อคอด:** ความต่อเนื่องหา v₂ ก่อน แล้วแบร์นูลลีหา P₂ ความดันต้องลดลงตรงที่เร็วขึ้น ถ้าได้เพิ่มแสดงว่าเครื่องหมายผิด\n- **อย่าลืม ½** ใน ½ρv² และ **อย่าลืม ρgh** เมื่อท่อเปลี่ยนความสูง\n- **ปัวซอยใช้ R⁴** และรัศมี ไม่ใช่เส้นผ่านศูนย์กลาง\n- **หน่วย:** L → m³ คูณ 10⁻³, cP → Pa·s คูณ 10⁻³, mmHg → Pa คูณ 133.3, นาที → วินาที\n- **ทอร์ริเชลลี √(2gh)** ไม่ขึ้นกับความหนาแน่น แต่ถ้ามีความดันเพิ่ม ΔP ต้องหารด้วย ρ\n- **พิโต:** ความเร็วสองเท่า ความดันพลวัตสี่เท่า\n- **กำลังของปั๊ม = P × J** และ 1 hp = 746 W',
        en: 'Where people slip in this chapter:\n\n- **Continuity uses d²:** half the diameter, four times the speed.\n- **Constriction problems:** continuity for v₂ first, then Bernoulli for P₂. The pressure must drop where the flow speeds up; if yours rises, a sign is wrong.\n- **Keep the ½** in ½ρv², and **keep ρgh** when the pipe changes height.\n- **Poiseuille uses R⁴** and the radius, not the diameter.\n- **Units:** L → m³ × 10⁻³, cP → Pa·s × 10⁻³, mmHg → Pa × 133.3, minutes → seconds.\n- **Torricelli √(2gh)** does not depend on density, but an extra pressure ΔP must be divided by ρ.\n- **Pitot:** twice the speed, four times the dynamic pressure.\n- **Pump power = P × J**, and 1 hp = 746 W.',
      },
    },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'การบิน: แบร์นูลลี แรงยก และสตอลล์', en: 'Aviation: Bernoulli, lift and the stall' } },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: อนุรักษ์พลังงาน (ที่มาของแบร์นูลลีและ √(2gh))', en: 'Review: conservation of energy (where Bernoulli and √(2gh) come from)' } },
    { kind: 'see', to: 'tang/physics/fluids-static', label: { th: 'ทบทวน: ความดันและ ρgh', en: 'Review: pressure and ρgh' } },
    { kind: 'see', to: 'tang/physics/thermal-expansion', label: { th: 'ต่อด้วย: การขยายตัวเนื่องจากความร้อน', en: 'Next up: thermal expansion' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'น้ำไหลในท่อเส้นผ่านศูนย์กลาง 10 cm ด้วยอัตราเร็ว 2.0 m/s อัตราการไหลเท่าใด', en: 'Water flows at 2.0 m/s in a 10 cm diameter pipe. What is the flow rate?' },
      choices: ['15.7 L/s', '62.8 L/s', '0.0157 L/s', '31.4 L/s', NONE],
      answer: 0,
      explain: { th: '`J = Av = π(0.050)² × 2.0 = 0.0157 m³/s = 15.7 L/s` (62.8 L/s ใช้เส้นผ่านศูนย์กลางเป็นรัศมี 0.0157 L/s ลืมแปลง m³ เป็นลิตร 31.4 L/s ใช้ A = πd²/2)', en: '`J = Av = π(0.050)² × 2.0 = 0.0157 m³/s = 15.7 L/s`. (62.8 L/s uses the diameter as the radius; 0.0157 L/s forgets to convert m³ to litres; 31.4 L/s uses A = πd²/2.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => PI * 0.05 ** 2 * 2 * 1000, want: 15.7, tol: 0.05 },
    },
    {
      id: 'q2',
      q: { th: 'น้ำไหลในท่อเส้นผ่านศูนย์กลาง 6.0 cm ด้วยอัตราเร็ว 1.2 m/s แล้วเข้าท่อ 2.0 cm อัตราเร็วในท่อเล็กเท่าใด', en: 'Water at 1.2 m/s in a 6.0 cm pipe passes into a 2.0 cm pipe. What is its speed there?' },
      choices: ['3.6 m/s', '0.13 m/s', '10.8 m/s', '32.4 m/s', NONE],
      answer: 2,
      explain: { th: '`v₂ = v₁(d₁/d₂)² = 1.2 × (6.0/2.0)² = 1.2 × 9 = 10.8 m/s` (3.6 ลืมยกกำลังสอง 0.13 กลับอัตราส่วน 32.4 ยกกำลังสาม)', en: '`v₂ = v₁(d₁/d₂)² = 1.2 × (6.0/2.0)² = 1.2 × 9 = 10.8 m/s`. (3.6 forgets to square; 0.13 inverts; 32.4 cubes.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => 1.2 * (6 / 2) ** 2, want: 10.8 },
    },
    {
      id: 'q3',
      q: { th: 'ข้อใด **ไม่ใช่** เงื่อนไขของสมการแบร์นูลลี', en: "Which is **not** a condition for Bernoulli's equation?" },
      choices: [
        { th: 'ของไหลอัดตัวไม่ได้', en: 'The fluid is incompressible' },
        { th: 'ความหนืดน้อยจนไม่ต้องคิด', en: 'Viscosity is negligible' },
        { th: 'การไหลคงตัว', en: 'The flow is steady' },
        { th: 'ท่อต้องอยู่ในแนวราบ', en: 'The pipe must be horizontal' },
        { th: 'เปรียบเทียบจุดบนแนวการไหลเดียวกัน', en: 'The points lie along the same stream' },
      ],
      answer: 3,
      explain: { th: 'แบร์นูลลีมีพจน์ ρgh อยู่แล้วเพื่อรองรับความสูงที่เปลี่ยน ท่อจึงเอียงหรือตั้งก็ได้ ส่วนข้ออื่นเป็นเงื่อนไขจริง', en: 'Bernoulli already contains the ρgh term for changes of height, so the pipe can slope or stand vertical. The others are genuine conditions.' },
      lesson: 'tang/physics/fluids-flow',
    },
    {
      id: 'q4',
      q: { th: 'ถังเปิดขนาดใหญ่มีรูอยู่ลึก 3.2 m ใต้ผิวน้ำ น้ำพุ่งออกด้วยอัตราเร็วเท่าใด (g = 9.8 m/s²)', en: 'A large open tank has a hole 3.2 m below the water surface. At what speed does the water leave? (g = 9.8 m/s²)' },
      choices: ['5.60 m/s', '7.92 m/s', '62.7 m/s', '31.4 m/s', NONE],
      answer: 1,
      explain: { th: '`v = √(2gh) = √(2 × 9.8 × 3.2) = √62.72 = 7.92 m/s` (5.60 ลืมเลข 2, 62.7 ลืมถอดราก, 31.4 ลืมทั้ง 2 และการถอดราก)', en: '`v = √(2gh) = √(2 × 9.8 × 3.2) = √62.72 = 7.92 m/s`. (5.60 drops the 2; 62.7 forgets the root; 31.4 drops both.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => Math.sqrt(2 * g * 3.2), want: 7.92, tol: 0.005 },
    },
    {
      id: 'q5',
      q: { th: 'ถังน้ำแรงดันมีความดันเกจภายใน 320 kPa เกิดรูรั่วที่ผนังในระดับเดียวกับจุดที่วัด น้ำพุ่งออกด้วยอัตราเร็วเท่าใด (น้ำ 1000 kg/m³)', en: 'A pressurised water tank has an internal gauge pressure of 320 kPa. It springs a leak in the wall at that level. How fast does the water escape? (water 1000 kg/m³)' },
      choices: ['17.9 m/s', '640 m/s', '0.80 m/s', '25.3 m/s', NONE],
      answer: 3,
      explain: { th: 'แบร์นูลลีที่ระดับเดียวกัน น้ำในถังแทบนิ่ง: `ΔP = ½ρv²` ดังนั้น `v = √(2 × 320,000/1000) = √640 = 25.3 m/s` (17.9 ลืมเลข 2, 640 ลืมถอดราก, 0.80 ใช้ kPa โดยไม่คูณ 1000)', en: 'Bernoulli at one level with the water inside nearly still: `ΔP = ½ρv²`, so `v = √(2 × 320,000/1000) = √640 = 25.3 m/s`. (17.9 drops the 2; 640 forgets the root; 0.80 leaves the pressure in kPa.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => Math.sqrt((2 * 320e3) / 1000), want: 25.3, tol: 0.05 },
    },
    {
      id: 'q6',
      q: { th: 'สายดับเพลิงขนาดใหญ่ต้องมีความดันเกจเท่าใด หัวฉีดจึงพ่นน้ำขึ้นไปได้สูง 20 m ในแนวดิ่ง (g = 9.8 m/s² ไม่คิดแรงต้านอากาศ)', en: 'What gauge pressure must a large fire hose have for its nozzle to shoot water 20 m straight up? (g = 9.8 m/s², no air resistance)' },
      choices: ['98 kPa', '196 kPa', '392 kPa', '20 kPa', NONE],
      answer: 1,
      explain: { th: 'น้ำต้องออกด้วย `v = √(2gh)` และ `ΔP = ½ρv² = ½ρ(2gh) = ρgh = 1000 × 9.8 × 20 = 196 kPa` (98 kPa ใช้ ½ρgh, 392 kPa ใช้ 2ρgh)', en: 'The water must leave at `v = √(2gh)`, and `ΔP = ½ρv² = ½ρ(2gh) = ρgh = 1000 × 9.8 × 20 = 196 kPa`. (98 kPa uses ½ρgh; 392 kPa uses 2ρgh.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => (1000 * g * 20) / 1000, want: 196 },
    },
    {
      id: 'q7',
      q: { th: 'ของเหลวไหลแบบราบเรียบในท่อ ถ้าใช้ของเหลวที่หนืดเป็น 2 เท่า (ท่อและผลต่างความดันเท่าเดิม) อัตราการไหลเป็นอย่างไร', en: 'A liquid flows smoothly (laminar) through a pipe. If a liquid twice as viscous is used (same pipe and pressure difference), the flow rate:' },
      choices: [
        { th: 'เพิ่มเป็น 2 เท่า', en: 'doubles' },
        { th: 'เท่าเดิม', en: 'stays the same' },
        { th: 'ลดเหลือ 1/4', en: 'falls to a quarter' },
        { th: 'ลดเหลือ 1/16', en: 'falls to 1/16' },
        { th: 'ลดเหลือครึ่งหนึ่ง', en: 'halves' },
      ],
      answer: 4,
      explain: { th: 'ปัวซอย `J = πR⁴ΔP/(8ηL)` ดังนั้น `J ∝ 1/η` หนืดเป็น 2 เท่า ไหลเหลือครึ่งหนึ่ง (1/16 คือผลของรัศมีลดครึ่งหนึ่ง ไม่ใช่ความหนืด)', en: 'Poiseuille `J = πR⁴ΔP/(8ηL)`, so `J ∝ 1/η`: twice the viscosity halves the flow. (1/16 is what halving the radius does, not the viscosity.)' },
      lesson: 'tang/physics/fluids-flow',
    },
    {
      id: 'q8',
      q: { th: 'น้ำ (η = 1.0 × 10⁻³ Pa·s) ไหลผ่านหลอดรัศมีภายใน 0.50 mm ยาว 10 cm ด้วยผลต่างความดัน 4.0 kPa อัตราการไหลเท่าใด', en: 'Water (η = 1.0 × 10⁻³ Pa·s) flows through a tube of inner radius 0.50 mm and length 10 cm under a pressure difference of 4.0 kPa. What is the flow rate?' },
      choices: ['7.85 mL/s', '15.7 mL/s', '0.982 mL/s', '0.0982 mL/s', NONE],
      answer: 2,
      explain: { th: '`J = πR⁴ΔP/(8ηL) = π(5.0 × 10⁻⁴)⁴ × 4000/(8 × 1.0 × 10⁻³ × 0.10) = 9.82 × 10⁻⁷ m³/s = 0.982 mL/s` (7.85 ลืมเลข 8 ในตัวส่วน 15.7 ใช้ 1.0 mm เป็นรัศมีซึ่งทำให้ได้มากเป็น 16 เท่า)', en: '`J = πR⁴ΔP/(8ηL) = π(5.0 × 10⁻⁴)⁴ × 4000/(8 × 1.0 × 10⁻³ × 0.10) = 9.82 × 10⁻⁷ m³/s = 0.982 mL/s`. (7.85 forgets the 8 in the denominator; 15.7 takes the radius as 1.0 mm, 16 times too much.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => ((PI * 5e-4 ** 4 * 4000) / (8 * 1e-3 * 0.1)) * 1e6, want: 0.982, tol: 0.0005 },
    },
    {
      id: 'q9',
      q: { th: 'น้ำมันมีความหนืด 250 cP เท่ากับกี่ Pa·s', en: 'An oil has a viscosity of 250 cP. What is that in Pa·s?' },
      choices: ['2.5 Pa·s', '25 Pa·s', '250 Pa·s', '0.025 Pa·s', '0.25 Pa·s'],
      answer: 4,
      explain: { th: '`1 {cP} = 10⁻³ Pa·s` ดังนั้น `250 {cP} = 0.25 Pa·s` (= 2.5 poise เพราะ 1 P = 0.1 Pa·s ตัวเลือก 2.5 Pa·s เกิดจากสับสน poise กับ Pa·s)', en: '`1 {cP} = 10⁻³ Pa·s`, so `250 {cP} = 0.25 Pa·s` (= 2.5 poise, since 1 P = 0.1 Pa·s; the 2.5 Pa·s choice confuses poise with Pa·s).' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => 250 * 1e-3, want: 0.25 },
    },
    {
      id: 'q10',
      q: { th: 'กระบอกไฮดรอลิกมีลูกสูบพื้นที่ 12 cm² ของเหลวความดัน 20 MPa ดันลูกสูบไปได้ 15 cm ความดันทำงานเท่าใด', en: 'A hydraulic actuator has a 12 cm² piston. Fluid at 20 MPa pushes it through a 15 cm stroke. How much work does the pressure do?' },
      choices: ['3.6 kJ', '24 kJ', '360 J', '36 kJ', NONE],
      answer: 0,
      explain: { th: '`W = PAΔx = 20 × 10⁶ × 12 × 10⁻⁴ × 0.15 = 3600 J = 3.6 kJ` (24 kJ คือแรง 24,000 N ที่ลืมคูณระยะ ไม่ใช่งาน 360 J และ 36 kJ คือหลักผิด)', en: '`W = PAΔx = 20 × 10⁶ × 12 × 10⁻⁴ × 0.15 = 3600 J = 3.6 kJ`. (24 kJ is the 24,000 N force with the stroke left out, not work; 360 J and 36 kJ are power-of-ten slips.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => (20e6 * 12e-4 * 0.15) / 1000, want: 3.6 },
    },
    {
      id: 'q11',
      q: { th: 'ปั๊มส่งน้ำ 0.60 m³ ต่อนาทีเข้าท่อหลักที่ความดันเกจ 250 kPa (ไม่มีการเปลี่ยนความสูง) ปั๊มให้กำลังเท่าใด', en: 'A pump forces 0.60 m³ of water per minute into a main at a gauge pressure of 250 kPa (no change of height). What power does it deliver?' },
      choices: ['150 kW', '25 kW', '3.35 kW', '2.5 kW', NONE],
      answer: 3,
      explain: { th: '`J = 0.60/60 = 0.010 m³/s` แล้ว `กำลัง = PJ = 250 × 10³ × 0.010 = 2500 W = 2.5 kW` (150 kW ลืมแปลงนาทีเป็นวินาที 3.35 คือค่าเป็นแรงม้า 2500/746 = 3.35 hp แต่ใส่หน่วย kW)', en: '`J = 0.60/60 = 0.010 m³/s`, then `power = PJ = 250 × 10³ × 0.010 = 2500 W = 2.5 kW`. (150 kW forgets to turn minutes into seconds; 3.35 is the horsepower, 2500/746 = 3.35 hp, labelled kW.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => (250e3 * (0.6 / 60)) / 1000, want: 2.5 },
    },
    {
      id: 'q12',
      q: { th: 'ปั๊มยกน้ำ 2.0 m³ ขึ้นสูง 15 m แล้วอัดเข้าท่อหลักที่ความดันเกจ 100 kPa ปั๊มทำงานทั้งหมดเท่าใด (g = 9.8 m/s²)', en: 'A pump raises 2.0 m³ of water 15 m and forces it into a main at a gauge pressure of 100 kPa. How much work does it do in total? (g = 9.8 m/s²)' },
      choices: ['294 kJ', '200 kJ', '494 kJ', '94 kJ', NONE],
      answer: 2,
      explain: { th: '`W = mgh + PΔV = (2000 × 9.8 × 15) + (100 × 10³ × 2.0) = 294,000 + 200,000 = 494 kJ` (294 kJ คิดแค่ยกขึ้น 200 kJ คิดแค่อัดเข้าท่อ 94 kJ ลบกันแทนการบวก)', en: '`W = mgh + PΔV = (2000 × 9.8 × 15) + (100 × 10³ × 2.0) = 294,000 + 200,000 = 494 kJ`. (294 kJ counts only the lift; 200 kJ only the pushing in; 94 kJ subtracts instead of adding.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => (2000 * g * 15 + 100e3 * 2) / 1000, want: 494 },
    },
    {
      id: 'q13',
      q: { th: 'น้ำไหลขึ้นในท่อเอียง จุด 1: เส้นผ่านศูนย์กลาง 10 cm ความดัน 200 kPa อัตราเร็ว 2.0 m/s จุด 2 อยู่สูงกว่าจุด 1 อยู่ 5.0 m และเส้นผ่านศูนย์กลาง 5.0 cm ความดันที่จุด 2 เท่าใด (น้ำ 1000 kg/m³, g = 9.8 m/s² ไม่คิดความหนืด)', en: 'Water flows up a sloping pipe. Point 1: diameter 10 cm, pressure 200 kPa, speed 2.0 m/s. Point 2 is 5.0 m higher with a diameter of 5.0 cm. What is the pressure at point 2? (water 1000 kg/m³, g = 9.8 m/s², viscosity negligible)' },
      choices: ['121 kPa', '170 kPa', '151 kPa', '219 kPa', NONE],
      answer: 0,
      explain: { th: '`v₂ = 2.0 × (10/5.0)² = 8.0 m/s` แล้ว `P₂ = P₁ + ½ρ(v₁² − v₂²) − ρg(h₂ − h₁) = 200,000 + ½ × 1000 × (4 − 64) − 1000 × 9.8 × 5.0 = 200,000 − 30,000 − 49,000 = 121 kPa` (170 kPa ลืมความสูง 151 kPa ลืมพลังงานจลน์ 219 kPa บวกพจน์ความสูงแทนการลบ)', en: '`v₂ = 2.0 × (10/5.0)² = 8.0 m/s`, then `P₂ = P₁ + ½ρ(v₁² − v₂²) − ρg(h₂ − h₁) = 200,000 + ½ × 1000 × (4 − 64) − 1000 × 9.8 × 5.0 = 200,000 − 30,000 − 49,000 = 121 kPa`. (170 kPa forgets the height; 151 kPa forgets the KE term; 219 kPa adds the height term instead of subtracting.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => (200e3 + 0.5 * 1000 * (2 ** 2 - (2 * (10 / 5) ** 2) ** 2) - 1000 * g * 5) / 1000, want: 121 },
    },
    {
      id: 'q14',
      q: { th: 'ทดสอบโดรนจำลองขนาด 1/4 ของจริงในอุโมงค์ลม (อากาศชนิดเดียวกัน) ให้การไหลคล้ายกับโดรนจริงที่บินด้วย 20 m/s ลมในอุโมงค์ต้องเร็วเท่าใด', en: 'A 1/4-scale model drone is tested in a wind tunnel (same air) to reproduce the flow round the real drone flying at 20 m/s. What wind speed is needed?' },
      choices: ['5 m/s', '80 m/s', '20 m/s', '320 m/s', NONE],
      answer: 1,
      explain: { th: 'ให้ N_R เท่ากัน ρ และ η เท่ากัน: `v_m D_m = v_r D_r` ดังนั้น `v_m = 20 × 4 = 80 m/s` (5 m/s คือคูณด้วย 1/4 กลับด้าน 320 m/s คือคูณ 4² ซึ่งไม่ถูกเพราะ N_R แปรตาม D กำลังหนึ่ง)', en: 'Match N_R with the same ρ and η: `v_m D_m = v_r D_r`, so `v_m = 20 × 4 = 80 m/s`. (5 m/s scales the wrong way; 320 m/s uses 4², but N_R goes as D to the first power.)' },
      lesson: 'tang/physics/fluids-flow',
      calc: { got: () => 20 * 4, want: 80 },
    },
    {
      id: 'q15',
      q: { th: 'ถ้าความเร็วอากาศของเครื่องบินเพิ่มเป็น 2 เท่า (ความหนาแน่นอากาศเท่าเดิม) ความดันพลวัตที่ท่อพิโตวัดได้เปลี่ยนไปอย่างไร', en: "If an aircraft's airspeed doubles (same air density), how does the dynamic pressure sensed by the pitot tube change?" },
      choices: [{ th: '2 เท่า', en: '2 times' }, { th: '√2 เท่า', en: '√2 times' }, { th: 'เท่าเดิม', en: 'Unchanged' }, { th: '8 เท่า', en: '8 times' }, { th: '4 เท่า', en: '4 times' }],
      answer: 4,
      explain: { th: 'ความดันพลวัต `q = ½ρv²` แปรตาม v² ความเร็ว 2 เท่า q เป็น `2² = 4` เท่า (แรงยกก็เพิ่ม 4 เท่าด้วยเหตุผลเดียวกัน)', en: 'Dynamic pressure `q = ½ρv²` goes as v², so twice the speed gives `2² = 4` times q. (Lift grows 4 times for the same reason.)' },
      lesson: 'tang/physics/fluids-flow',
    },
  ],
};

export const fluids: Lesson[] = [elasticity, fluidsStatic, fluidsFlow];
