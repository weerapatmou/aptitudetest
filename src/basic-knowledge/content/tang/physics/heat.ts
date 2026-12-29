import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g } from './groups';

// Tang · Physics · Heat & thermodynamics: Schaum's College Physics ch. 15–21,
// one lesson per chapter in book order. Explanations, examples and quiz
// questions are written fresh for this site; the book only sets what must be
// covered. Gas-law work is always in kelvin; constants are stated where used
// (R = 8.314 J/(mol·K) = 8314 J/(kmol·K), k_B = 1.381×10⁻²³ J/K,
// N_A = 6.022×10²³ mol⁻¹, σ = 5.67×10⁻⁸ W/(m²·K⁴), 1 cal = 4.184 J).

// ─── Ch. 15 · Thermal expansion ──────────────────────────────────────────────

const thermalExpansion: Lesson = {
  id: 'thermal-expansion',
  title: { th: 'อุณหภูมิและการขยายตัวเนื่องจากความร้อน', en: 'Temperature and thermal expansion' },
  summary: {
    th: 'สเกลเซลเซียส เคลวิน ฟาเรนไฮต์ การขยายตัวเชิงเส้น ΔL = αL₀ΔT การขยายตัวเชิงพื้นที่ (γ ≈ 2α) และเชิงปริมาตร (β ≈ 3α) รูบนแผ่นโลหะ ของเหลวล้นภาชนะ ความหนาแน่นที่เปลี่ยนตามอุณหภูมิ และความเค้นจากความร้อน',
    en: 'Celsius, kelvin and Fahrenheit, linear expansion ΔL = αL₀ΔT, area expansion (γ ≈ 2α) and volume expansion (β ≈ 3α), holes in plates, liquids overflowing their containers, density changing with temperature, and thermal stress.',
  },
  minutes: 30,
  group: PHY.heat,
  ref: SCHAUM(15),
  covers: ['S15:temperature', 'S15:linear-expansion-of-solids', 'S15:area-expansion', 'S15:volume-expansion'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Temperature', th: 'อุณหภูมิ', note: { th: 'บอกความร้อนเย็น และเป็นตัวกำหนดทิศการไหลของความร้อน', en: 'how hot or cold; it decides which way heat flows' } },
        { en: 'Celsius scale (°C)', th: 'สเกลเซลเซียส', note: { th: 'น้ำแข็งหลอมเหลว 0 °C น้ำเดือด 100 °C (ที่ความดันมาตรฐาน)', en: 'ice melts at 0 °C, water boils at 100 °C (standard pressure)' } },
        { en: 'Kelvin (absolute) scale (K)', th: 'สเกลเคลวิน (สัมบูรณ์)', note: { th: 'K = °C + 273.15 ไม่มีค่าติดลบ และไม่ใส่เครื่องหมายองศา', en: 'K = °C + 273.15; never negative, written without a degree sign' } },
        { en: 'Absolute zero', th: 'ศูนย์สัมบูรณ์', note: { th: '0 K = −273.15 °C', en: '0 K = −273.15 °C' } },
        { en: 'Fahrenheit scale (°F)', th: 'สเกลฟาเรนไฮต์' },
        { en: 'Thermal expansion', th: 'การขยายตัวเนื่องจากความร้อน' },
        { en: 'Coefficient of linear expansion (α)', th: 'สัมประสิทธิ์การขยายตัวเชิงเส้น', note: { th: 'หน่วย /°C หรือ /K (ค่าเท่ากัน)', en: 'unit /°C or /K (the same number)' } },
        { en: 'Coefficient of area expansion (γ)', th: 'สัมประสิทธิ์การขยายตัวเชิงพื้นที่' },
        { en: 'Coefficient of volume expansion (β)', th: 'สัมประสิทธิ์การขยายตัวเชิงปริมาตร' },
        { en: 'Isotropic solid', th: 'ของแข็งไอโซทรอปิก', note: { th: 'ขยายตัวเท่ากันทุกทิศทาง', en: 'expands the same way in every direction' } },
        { en: 'Thermal stress', th: 'ความเค้นเนื่องจากความร้อน' },
        { en: 'Bimetallic strip', th: 'แผ่นโลหะคู่ (ไบเมทัล)' },
      ],
    },

    { kind: 'heading', text: { th: '1. อุณหภูมิและสเกลอุณหภูมิ (Temperature)', en: '1. Temperature and its scales' } },
    {
      kind: 'text',
      body: {
        th: 'ในระดับโมเลกุล อุณหภูมิบอกว่าอนุภาคในสารสั่นหรือวิ่งแรงเพียงใด (บทที่ 17 จะเห็นว่าอุณหภูมิสัมบูรณ์แปรตามพลังงานจลน์เฉลี่ยของโมเลกุล) ในชีวิตจริงเราวัดอุณหภูมิด้วยสเกลสามแบบ:\n\n- **เซลเซียส (Celsius):** จุดเยือกแข็งของน้ำ 0 °C จุดเดือด 100 °C ที่ความดันมาตรฐาน\n- **เคลวิน (Kelvin) หรือสเกลสัมบูรณ์ (absolute):** ใช้ช่องห่างเท่าเซลเซียส แต่เลื่อนศูนย์ไปที่ **ศูนย์สัมบูรณ์ (absolute zero)** `0 K = −273.15 °C` น้ำแข็งหลอมที่ 273.15 K และน้ำเดือดที่ 373.15 K ในข้อสอบส่วนใหญ่ปัดเป็น 273\n- **ฟาเรนไฮต์ (Fahrenheit):** ใช้ในสหรัฐฯ น้ำแข็งหลอมที่ 32 °F น้ำเดือดที่ 212 °F (ห่างกัน 180 ช่อง เทียบกับ 100 ช่องของเซลเซียส)\n\n**สิ่งที่ต้องแยกให้ออก:** "อุณหภูมิ" กับ "ผลต่างอุณหภูมิ" แปลงไม่เหมือนกัน ผลต่าง 1 °C เท่ากับผลต่าง 1 K พอดี (ช่องเท่ากัน) แต่ผลต่าง 1 °C เท่ากับ 1.8 °F และไม่มีการบวก 32 เพราะค่าคงที่ตัดกันไปตอนลบ\n\nตัวอย่างในการบิน: บรรยากาศมาตรฐาน ISA ที่ระดับน้ำทะเลคือ 15 °C = 288 K = 59 °F',
        en: 'At the molecular level, temperature tells how hard the particles of a substance jiggle or fly about (chapter 17 shows that absolute temperature is proportional to the average molecular kinetic energy). In practice we use three scales:\n\n- **Celsius:** water freezes at 0 °C and boils at 100 °C at standard pressure.\n- **Kelvin, or the absolute scale:** the same size of degree as Celsius, but with zero moved to **absolute zero**, `0 K = −273.15 °C`. Ice melts at 273.15 K and water boils at 373.15 K; most exam questions round to 273.\n- **Fahrenheit:** used in the US; ice melts at 32 °F and water boils at 212 °F (180 divisions, against 100 on the Celsius scale).\n\n**Keep these apart:** a *temperature* and a *temperature difference* convert differently. A difference of 1 °C is exactly a difference of 1 K (same size of degree), and a difference of 1 °C is 1.8 °F with no "+32", because the constant cancels when you subtract.\n\nAn aviation example: the ISA standard atmosphere at sea level is 15 °C = 288 K = 59 °F.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การแปลงสเกลอุณหภูมิ', en: 'Converting temperature scales' },
      expr: 'T({K}) = T({°C}) + 273.15\nT({°F}) = (9/5)·T({°C}) + 32\nΔT({K}) = ΔT({°C})      ΔT({°F}) = 1.8·ΔT({°C})',
      vars: [
        { sym: 'T({K})', meaning: { th: 'อุณหภูมิสัมบูรณ์ (เคลวิน) ใช้ในกฎของแก๊สและสูตรที่มี T ตัวเดียว', en: 'absolute temperature (kelvin); needed in gas laws and any formula with T on its own' } },
        { sym: 'ΔT', meaning: { th: 'ผลต่างอุณหภูมิ: เป็น °C หรือ K ก็ได้ ตัวเลขเท่ากัน', en: 'a temperature difference: °C or K give the same number' } },
        { sym: '−40', meaning: { th: 'จุดเดียวที่ °C กับ °F อ่านค่าเท่ากัน (−40 °C = −40 °F)', en: 'the one reading where °C and °F agree (−40 °C = −40 °F)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. การขยายตัวเชิงเส้นของของแข็ง (Linear expansion of solids)', en: '2. Linear expansion of solids' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อของแข็งร้อนขึ้น อะตอมสั่นแรงขึ้นและเว้นระยะห่างกันมากขึ้นเล็กน้อย วัตถุทั้งชิ้นจึงยาวขึ้น การทดลองพบว่า **ความยาวที่เพิ่ม ΔL แปรผันตรงกับความยาวเดิม L₀ และกับอุณหภูมิที่เพิ่ม ΔT** ค่าคงที่การแปรผันคือ **สัมประสิทธิ์การขยายตัวเชิงเส้น α** ซึ่งขึ้นกับชนิดวัสดุ\n\nความหมายของ α: **ความยาวที่เพิ่มต่อความยาวเดิม 1 หน่วย ต่ออุณหภูมิ 1 องศา** เช่น α ของทองเหลือง 1.9×10⁻⁵ /°C แปลว่าทองเหลืองยาว 1 m ร้อนขึ้น 1 °C ยาวขึ้น 0.000019 m ค่า α เปลี่ยนกับอุณหภูมิเล็กน้อย แต่ในโจทย์ถือว่าคงที่\n\nข้อควรจำ:\n\n- ΔT ติดลบ (เย็นลง) → ΔL ติดลบ (หดสั้น) ใช้สูตรเดียวกัน\n- `ΔL/L₀ = αΔT` คือ "การเปลี่ยนแปลงแบบเศษส่วน" ใช้หาเปอร์เซ็นต์ได้ทันที โดยไม่ต้องรู้ความยาว\n- สูตรใช้หน่วยความยาวอะไรก็ได้ ΔL ออกมาเป็นหน่วยเดียวกับ L₀',
        en: 'When a solid warms up, its atoms vibrate harder and sit slightly farther apart, so the whole object gets longer. Experiment shows that **the increase in length ΔL is proportional to the original length L₀ and to the temperature rise ΔT**. The constant of proportionality is the **coefficient of linear expansion α**, which depends on the material.\n\nWhat α means: **the change in length per unit original length per degree**. Brass with α = 1.9×10⁻⁵ /°C: a 1 m brass bar warmed by 1 °C grows by 0.000019 m. α varies a little with temperature, but problems treat it as constant.\n\nRemember:\n\n- A negative ΔT (cooling) gives a negative ΔL (shrinking): same formula.\n- `ΔL/L₀ = αΔT` is the *fractional* change; it gives a percentage straight away without knowing the length.\n- Any length unit works; ΔL comes out in the unit of L₀.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การขยายตัวเชิงเส้น', en: 'Linear expansion' },
      expr: 'ΔL = α · L₀ · ΔT\nL = L₀ (1 + αΔT)',
      vars: [
        { sym: 'ΔL', meaning: { th: 'ความยาวที่เปลี่ยน (หน่วยเดียวกับ L₀)', en: 'change in length (same unit as L₀)' } },
        { sym: 'L₀', meaning: { th: 'ความยาวเริ่มต้น', en: 'original length' } },
        { sym: 'α', meaning: { th: 'สัมประสิทธิ์การขยายตัวเชิงเส้น (/°C = /K) เช่น เหล็กกล้า ~1.1–1.2×10⁻⁵ อะลูมิเนียม ~2.3×10⁻⁵ ทองแดง 1.7×10⁻⁵ แก้ว ~9×10⁻⁶', en: 'coefficient of linear expansion (/°C = /K), e.g. steel ~1.1–1.2×10⁻⁵, aluminium ~2.3×10⁻⁵, copper 1.7×10⁻⁵, glass ~9×10⁻⁶' } },
        { sym: 'ΔT', meaning: { th: 'อุณหภูมิสุดท้าย − อุณหภูมิเริ่มต้น (°C หรือ K)', en: 'final − initial temperature (°C or K)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-expansion',
      params: { mat: 1, L0: 2, dT: 150 },
      caption: {
        th: 'เลือกวัสดุและเลื่อน ΔT ดูแท่งยืด (วาดขยายให้เห็น) อะลูมิเนียมยืดเกือบสองเท่าของเหล็กกล้าที่ ΔT เดียวกัน ลองสลับเป็น "แผ่นมีรู" รูโตขึ้นด้วยอัตราเดียวกับเนื้อโลหะ',
        en: 'Pick a material and slide ΔT to watch the rod grow (drawn exaggerated). Aluminium grows almost twice as much as steel for the same ΔT. Switch to "plate with hole": the hole grows at the same rate as the metal.',
      },
    },
    {
      kind: 'text',
      body: {
        th: '**การประยุกต์และโจทย์แบบต่าง ๆ ของการขยายตัวเชิงเส้น:**\n\n- **ช่องว่างขยายตัว (expansion joints):** สะพาน รางรถไฟ และท่อยาวต้องเว้นช่องให้ขยายตัวในวันร้อน\n- **แผ่นโลหะคู่ (bimetallic strip):** โลหะสองชนิดที่ α ต่างกันยึดติดกัน เมื่อร้อนขึ้นแผ่นจะโค้ง โดย **โลหะที่ α มากกว่าอยู่ด้านนอกของส่วนโค้ง** (เพราะยืดมากกว่า) ใช้ในเทอร์โมสตัทและสวิตช์ตัดไฟ\n- **เทปวัดเหล็กที่สอบเทียบไว้ที่อุณหภูมิหนึ่ง:** ถ้าใช้วัดในวันที่ร้อนกว่า ขีดบนเทปห่างกันมากขึ้น เทปจะ **อ่านค่าน้อยกว่าความจริง** ถ้าวันเย็นกว่า เทปหด อ่านค่า **มากกว่าความจริง** ความคลาดเคลื่อนแบบเศษส่วน = αΔT\n- **แท่งสองแท่งที่ผลต่างความยาวคงที่ทุกอุณหภูมิ:** ต้องยืดเท่ากัน `α₁L₁ΔT = α₂L₂ΔT` จึงได้ `α₁L₁ = α₂L₂` (แท่งที่ α น้อยต้องยาวกว่า)\n- **ลูกบอลกับรูคนละวัสดุ:** หาอุณหภูมิที่เส้นผ่านศูนย์กลางเท่ากัน `d₁(1 + α₁ΔT) = d₂(1 + α₂ΔT)`\n- **ความเค้นเนื่องจากความร้อน (thermal stress):** ถ้ายึดปลายแท่งไว้แน่นไม่ให้ยืดหด แรงที่ปลายต้อง "บีบกลับ" เท่ากับที่แท่งอยากยืด จากมอดุลัสของยัง (บทที่ 12) `F/A = Y·(ΔL/L₀) = YαΔT` ร้อนขึ้นเกิดแรงอัด (compression) เย็นลงเกิดแรงดึง (tension) และ **ไม่ขึ้นกับความยาวแท่ง**\n- **เทปเหล็กวัดแท่งวัสดุอื่นที่อุณหภูมิอื่น:** ทั้งแท่งและขีดบนเทปขยายพร้อมกัน ค่าที่อ่านได้ = `L₀(1 + α_{แท่ง}ΔT)/(1 + α_{เทป}ΔT) ≈ L₀[1 + (α_{แท่ง} − α_{เทป})ΔT]` (ใช้ค่าประมาณ `1/(1 + x) ≈ 1 − x` เมื่อ x เล็กมาก) ถ้าวัสดุเดียวกัน ค่าที่อ่านไม่เปลี่ยน\n- **ทรงกลมที่หมุนอิสระแล้วร้อนขึ้น:** รัศมีโตขึ้น `(1 + αΔT)` เท่า โมเมนต์ความเฉื่อย `I ∝ r²` จึงโต `(1 + αΔT)²` เท่า โมเมนตัมเชิงมุม Iω คงตัว ทรงกลมจึงหมุนช้าลง `ω₀/ω = (1 + αΔT)² ≈ 1 + 2αΔT`',
        en: '**Applications and problem types for linear expansion:**\n\n- **Expansion joints:** bridges, rails and long pipes need gaps to grow into on hot days.\n- **Bimetallic strip:** two metals with different α bonded together bend when heated, with **the higher-α metal on the outside of the curve** (it grows more). Used in thermostats and cut-out switches.\n- **A steel tape calibrated at one temperature:** used on a hotter day, its marks are farther apart, so it **reads less than the true length**; on a colder day it has shrunk and **reads more**. The fractional error is αΔT.\n- **Two rods whose length difference never changes:** they must grow by the same amount, `α₁L₁ΔT = α₂L₂ΔT`, so `α₁L₁ = α₂L₂` (the lower-α rod must be the longer one).\n- **A ball and a hole of different materials:** find the temperature where the diameters match, `d₁(1 + α₁ΔT) = d₂(1 + α₂ΔT)`.\n- **Thermal stress:** clamp the ends of a rod so it cannot change length, and the ends must push or pull it back by exactly the amount it wants to change. From Young’s modulus (chapter 12), `F/A = Y·(ΔL/L₀) = YαΔT`. Heating gives compression, cooling gives tension, and the result **does not depend on the rod’s length**.\n- **A steel tape measuring a rod of another material at another temperature:** the rod and the marks on the tape both expand, so the reading = `L₀(1 + α_rodΔT)/(1 + α_tapeΔT) ≈ L₀[1 + (α_rod − α_tape)ΔT]` (using `1/(1 + x) ≈ 1 − x` for small x). If both are the same material, the reading does not change.\n- **A freely spinning sphere that is heated:** its radius grows by the factor `(1 + αΔT)`, so its moment of inertia `I ∝ r²` grows by `(1 + αΔT)²`. Angular momentum Iω is conserved, so it spins more slowly: `ω₀/ω = (1 + αΔT)² ≈ 1 + 2αΔT`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความเค้นเนื่องจากความร้อน (ปลายยึดแน่น)', en: 'Thermal stress (ends held fixed)' },
      expr: 'F = Y · A · α · ΔT',
      vars: [
        { sym: 'Y', meaning: { th: 'มอดุลัสของยัง (N/m²) เช่น เหล็กกล้า 2.0×10¹¹', en: "Young's modulus (N/m²), e.g. steel 2.0×10¹¹" } },
        { sym: 'A', meaning: { th: 'พื้นที่หน้าตัด (m²) ระวัง 1 cm² = 10⁻⁴ m², 1 mm² = 10⁻⁶ m²', en: 'cross-sectional area (m²); careful, 1 cm² = 10⁻⁴ m² and 1 mm² = 10⁻⁶ m²' } },
        { sym: 'F', meaning: { th: 'แรงที่ปลาย (N): อัดเมื่อร้อน ดึงเมื่อเย็น', en: 'force at the ends (N): compression when heated, tension when cooled' } },
      ],
    },

    { kind: 'heading', text: { th: '3. การขยายตัวเชิงพื้นที่ (Area expansion)', en: '3. Area expansion' } },
    {
      kind: 'text',
      body: {
        th: 'แผ่นวัสดุที่ร้อนขึ้นขยายทั้งกว้างและยาว พื้นที่ A₀ เพิ่มเป็น A₀ + ΔA โดย `ΔA = γA₀ΔT` สำหรับของแข็งไอโซทรอปิก (ขยายเท่ากันทุกทิศ) **γ ≈ 2α**\n\n**ทำไมเป็น 2α:** แผ่นสี่เหลี่ยมด้าน a × b กลายเป็น `a(1 + αΔT) × b(1 + αΔT) = ab(1 + 2αΔT + α²ΔT²)` เทอม α²ΔT² เล็กมากจนตัดทิ้งได้ (αΔT ราว 10⁻³ ยกกำลังสองเหลือ 10⁻⁶) จึงเหลือ `ΔA ≈ 2αA₀ΔT`\n\n**รูบนแผ่นโลหะ:** เมื่อแผ่นร้อนขึ้น **รูจะโตขึ้น** ไม่ใช่เล็กลง รูขยายเหมือนกับว่ามีเนื้อวัสดุเดียวกันอุดอยู่เต็มรู (นึกภาพวาดวงกลมบนแผ่นที่ไม่มีรู วงกลมนั้นต้องขยายเหมือนส่วนอื่นของแผ่น ตัดวงกลมออกก็ได้รูที่ขยายแบบเดียวกัน) เส้นผ่านศูนย์กลางของรูจึงใช้ `Δd = αd₀ΔT` นี่คือวิธีใส่ปลอกหรือแหวนเหล็กเข้ากับเพลา: ให้ความร้อนกับแหวนจนรูโตพอ สวมเข้าไป แล้วปล่อยให้เย็นจะรัดแน่น (shrink fit)',
        en: 'A heated sheet grows in both length and width. The area A₀ becomes A₀ + ΔA with `ΔA = γA₀ΔT`; for an isotropic solid (same expansion every way) **γ ≈ 2α**.\n\n**Why 2α:** a rectangle a × b becomes `a(1 + αΔT) × b(1 + αΔT) = ab(1 + 2αΔT + α²ΔT²)`. The α²ΔT² term is tiny (αΔT is about 10⁻³, so its square is about 10⁻⁶) and is dropped, leaving `ΔA ≈ 2αA₀ΔT`.\n\n**A hole in a plate:** heating the plate makes **the hole bigger**, not smaller. The hole expands exactly as if it were filled with the same material. (Draw a circle on a plate without a hole: that circle must grow like the rest of the plate. Cut it out and you have a hole that grows the same way.) So a hole’s diameter obeys `Δd = αd₀ΔT`. This is how a steel ring is fitted onto a shaft: heat the ring until its hole is big enough, slide it on, and let it cool into a tight "shrink fit".',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การขยายตัวเชิงพื้นที่', en: 'Area expansion' },
      expr: 'ΔA = γ · A₀ · ΔT      γ ≈ 2α',
      vars: [
        { sym: 'A₀', meaning: { th: 'พื้นที่เริ่มต้น (รวมถึงพื้นที่ของรู)', en: 'original area (holes included)' } },
        { sym: 'γ', meaning: { th: 'สัมประสิทธิ์การขยายตัวเชิงพื้นที่ (/°C)', en: 'coefficient of area expansion (/°C)' } },
      ],
    },

    { kind: 'heading', text: { th: '4. การขยายตัวเชิงปริมาตร (Volume expansion)', en: '4. Volume expansion' } },
    {
      kind: 'text',
      body: {
        th: 'ปริมาตร V₀ เปลี่ยนไป `ΔV = βV₀ΔT` สำหรับของแข็งไอโซทรอปิก **β ≈ 3α** (เหตุผลเดียวกับพื้นที่ คือ (1 + αΔT)³ ≈ 1 + 3αΔT) ส่วน **ของเหลวไม่มีรูปร่างของตัวเอง จึงมีแค่ β** และของเหลวส่วนใหญ่ขยายตัวมากกว่าของแข็งหลายสิบเท่า\n\nβ เป็นลบได้: **น้ำระหว่าง 0 °C ถึง 4 °C หดตัวเมื่อร้อนขึ้น** น้ำจึงมีความหนาแน่นมากที่สุดที่ประมาณ 4 °C (บ่อน้ำจึงแข็งตัวจากผิวบนลงล่าง ปลาอยู่รอดใต้น้ำแข็งได้)\n\n**ของเหลวในภาชนะ:** ภาชนะก็ขยายด้วย ช่องว่างข้างในขยายเหมือนเป็นแก้ว (หรือโลหะ) ตันทั้งก้อน ปริมาณของเหลวที่ล้นออก = ส่วนที่ของเหลวขยาย − ส่วนที่ภาชนะขยาย `ΔV_{ล้น} = (β_{ของเหลว} − β_{ภาชนะ})V₀ΔT` โดย `β_{ภาชนะ} = 3α_{ภาชนะ}`\n\n**ความหนาแน่นเปลี่ยนตามอุณหภูมิ:** มวลคงที่ แต่ปริมาตรโตขึ้น ความหนาแน่นจึงลดลง `ρ = ρ₀/(1 + βΔT)` หรือโดยประมาณ `Δρ ≈ −ρ₀βΔT` ถ้าโจทย์ให้ α ของของแข็ง ต้องใช้ β = 3α\n\n**การบิน:** น้ำมันเชื้อเพลิงขยายตัวราว 0.1% ต่อ °C ปริมาตรจึงไม่บอกปริมาณพลังงานที่แน่นอน เครื่องบินจึงคำนวณน้ำมันเป็น **มวล (kg)** และถังต้องมีช่องว่างเผื่อการขยายตัว',
        en: 'A volume V₀ changes by `ΔV = βV₀ΔT`. For an isotropic solid **β ≈ 3α** (same reason as before: (1 + αΔT)³ ≈ 1 + 3αΔT). **A liquid has no shape of its own, so it has only β**, and most liquids expand tens of times more than solids.\n\nβ can be negative: **water between 0 °C and 4 °C contracts as it warms**, so water is densest at about 4 °C. (That is why ponds freeze from the top down and fish survive under the ice.)\n\n**A liquid in a container:** the container expands too; its inside grows as if it were solid glass (or metal). The overflow = the liquid’s expansion − the container’s expansion: `ΔV_over = (β_liquid − β_container)V₀ΔT`, with `β_container = 3α_container`.\n\n**Density changes with temperature:** the mass stays the same while the volume grows, so the density falls: `ρ = ρ₀/(1 + βΔT)`, or approximately `Δρ ≈ −ρ₀βΔT`. If a problem gives α for a solid, use β = 3α.\n\n**Aviation:** jet fuel expands by roughly 0.1% per °C, so a volume does not pin down the energy on board. Aircraft fuel is planned by **mass (kg)**, and tanks keep space for expansion.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การขยายตัวเชิงปริมาตร ของเหลวล้น และความหนาแน่น', en: 'Volume expansion, overflow and density' },
      expr: 'ΔV = β · V₀ · ΔT      β ≈ 3α (solids)\nΔV_over = (β_liquid − 3α_container) · V₀ · ΔT\nρ = ρ₀ / (1 + βΔT) ≈ ρ₀ (1 − βΔT)',
      vars: [
        { sym: 'β', meaning: { th: 'สัมประสิทธิ์การขยายตัวเชิงปริมาตร (/°C) เช่น ปรอท 1.82×10⁻⁴ น้ำมันเชื้อเพลิง ~9.5×10⁻⁴', en: 'coefficient of volume expansion (/°C), e.g. mercury 1.82×10⁻⁴, fuel ~9.5×10⁻⁴' } },
        { sym: 'V₀', meaning: { th: 'ปริมาตรเริ่มต้น', en: 'original volume' } },
        { sym: 'ρ₀', meaning: { th: 'ความหนาแน่นที่อุณหภูมิเริ่มต้น', en: 'density at the starting temperature' } },
      ],
    },

    {
      kind: 'example',
      q: {
        th: 'อุณหภูมิอากาศลดจาก 15 °C ที่สนามบินเป็น −35 °C ที่ระดับเพดานบิน อุณหภูมิลดลงกี่เคลวินและกี่องศาฟาเรนไฮต์',
        en: 'The air temperature falls from 15 °C at the airport to −35 °C at cruise level. By how many kelvin and how many degrees Fahrenheit has it fallen?',
      },
      choices: [
        { th: '50 K และ 50 °F', en: '50 K and 50 °F' },
        { th: '50 K และ 90 °F', en: '50 K and 90 °F' },
        { th: '323 K และ 90 °F', en: '323 K and 90 °F' },
        { th: '50 K และ 122 °F', en: '50 K and 122 °F' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: 'ผลต่าง: `ΔT = 15 − (−35) = 50 °C` ช่องของเคลวินเท่าเซลเซียส จึงลดลง **50 K** (ไม่ต้องบวก 273 เพราะเป็นผลต่าง)', en: 'The difference: `ΔT = 15 − (−35) = 50 °C`. A kelvin is the same size as a Celsius degree, so the drop is **50 K** (no 273 for a difference).' },
        { th: 'ผลต่างในฟาเรนไฮต์: `ΔT({°F}) = 1.8 × 50 = 90 °F` ไม่บวก 32 ตอบ B', en: 'In Fahrenheit: `ΔT({°F}) = 1.8 × 50 = 90 °F`, with no +32. Answer B.' },
        { th: 'ตรวจ: 15 °C = 59 °F และ −35 °C = −31 °F ผลต่าง 59 − (−31) = 90 °F ตรงกัน ข้อ D (122) คือ 1.8 × 50 + 32 ซึ่งบวก 32 ผิดที่ ข้อ C บวก 273 กับผลต่าง', en: 'Check: 15 °C = 59 °F and −35 °C = −31 °F; 59 − (−31) = 90 °F. Choice D (122) is 1.8 × 50 + 32, adding the 32 where it does not belong; C adds 273 to a difference.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'คานปีกอะลูมิเนียมยาว 16.0 m ที่ 20 °C บนลานจอด ขณะบินระดับสูงโครงสร้างเย็นลงเหลือ −40 °C คานปีกหดสั้นลงเท่าใด (α ของอะลูมิเนียม = 2.3×10⁻⁵ /°C)',
        en: 'An aluminium wing spar is 16.0 m long at 20 °C on the ramp. At cruise the structure cools to −40 °C. How much shorter is the spar? (α for aluminium = 2.3×10⁻⁵ /°C)',
      },
      choices: ['7.4 mm', '14.7 mm', '2.2 mm', '22.1 mm', NONE],
      answer: 3,
      steps: [
        { th: '`ΔT = −40 − 20 = −60 °C` (ระวัง: ไม่ใช่ 40 หรือ 20)', en: '`ΔT = −40 − 20 = −60 °C` (careful: not 40 or 20).' },
        { th: '`ΔL = αL₀ΔT = 2.3×10⁻⁵ × 16.0 × (−60) = −0.02208 m ≈ −22.1 mm` เครื่องหมายลบคือหดสั้น ตอบ D', en: '`ΔL = αL₀ΔT = 2.3×10⁻⁵ × 16.0 × (−60) = −0.02208 m ≈ −22.1 mm`; the minus sign means shorter. Answer D.' },
        { th: '14.7 mm ใช้ ΔT = 40, 7.4 mm ใช้ ΔT = 20 และ 2.2 mm เลื่อนจุดทศนิยมตอนแปลง m เป็น mm', en: '14.7 mm uses ΔT = 40, 7.4 mm uses ΔT = 20, and 2.2 mm slips a decimal place converting m to mm.' },
      ],
      calc: { got: () => 2.3e-5 * 16.0 * (20 - -40) * 1000, want: 22.1, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'แหวนเหล็กกล้ามีรูเส้นผ่านศูนย์กลาง 4.990 cm ที่ 20 °C ต้องการสวมลงบนเพลาขนาด 5.000 cm ต้องให้ความร้อนแหวนถึงอย่างน้อยกี่องศาเซลเซียส (α ของเหล็กกล้า = 1.2×10⁻⁵ /°C เพลาอยู่ที่ 20 °C)',
        en: 'A steel ring has a 4.990 cm hole at 20 °C and must slide onto a 5.000 cm shaft. To what temperature must the ring at least be heated? (α for steel = 1.2×10⁻⁵ /°C; the shaft stays at 20 °C)',
      },
      choices: ['187 °C', '167 °C', '104 °C', '354 °C', NONE],
      answer: 0,
      steps: [
        { th: 'รูขยายเหมือนเนื้อเหล็กที่อุดเต็มรู ต้องโตขึ้น `Δd = 5.000 − 4.990 = 0.010 cm`', en: 'The hole grows like the steel that would fill it. It must grow by `Δd = 5.000 − 4.990 = 0.010 cm`.' },
        { th: '`ΔT = Δd/(αd₀) = 0.010 / (1.2×10⁻⁵ × 4.990) ≈ 167 °C`', en: '`ΔT = Δd/(αd₀) = 0.010 / (1.2×10⁻⁵ × 4.990) ≈ 167 °C`.' },
        { th: 'อุณหภูมิสุดท้าย = `20 + 167 = 187 °C` ตอบ A (167 °C คือลืมบวกอุณหภูมิเริ่มต้น ซึ่งเป็นกับดักที่พบบ่อยที่สุด)', en: 'Final temperature = `20 + 167 = 187 °C`. Answer A. (167 °C forgets to add the starting temperature, the most common trap.)' },
      ],
      calc: { got: () => 20 + 0.01 / (1.2e-5 * 4.99), want: 187, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ถังอะลูมิเนียมจุ 200 L เติมน้ำมันเต็มถึงขอบที่ 10 °C ต่อมาอุณหภูมิขึ้นเป็น 35 °C น้ำมันล้นออกมาเท่าใด (β ของน้ำมัน = 9.5×10⁻⁴ /°C, α ของอะลูมิเนียม = 2.3×10⁻⁵ /°C)',
        en: 'A 200 L aluminium tank is filled to the brim with fuel at 10 °C. The temperature then rises to 35 °C. How much fuel overflows? (β for the fuel = 9.5×10⁻⁴ /°C; α for aluminium = 2.3×10⁻⁵ /°C)',
      },
      choices: ['4.75 L', '0.35 L', '4.41 L', '4.64 L', NONE],
      answer: 2,
      steps: [
        { th: 'ถังขยายด้วย: `β_{ถัง} = 3α = 3 × 2.3×10⁻⁵ = 6.9×10⁻⁵ {/°C}`, `ΔT = 25 °C`', en: 'The tank expands too: `β_tank = 3α = 3 × 2.3×10⁻⁵ = 6.9×10⁻⁵ {/°C}`, `ΔT = 25 °C`.' },
        { th: '`ΔV_{ล้น} = (β_{น้ำมัน} − β_{ถัง})V₀ΔT = (9.5×10⁻⁴ − 0.69×10⁻⁴) × 200 × 25 = 8.81×10⁻⁴ × 5000 ≈ 4.41 L` ตอบ C', en: '`ΔV_over = (β_fuel − β_tank)V₀ΔT = (9.5×10⁻⁴ − 0.69×10⁻⁴) × 200 × 25 = 8.81×10⁻⁴ × 5000 ≈ 4.41 L`. Answer C.' },
        { th: '4.75 L ลืมว่าถังขยาย, 4.64 L ใช้ α ของถังแทน 3α และ 0.35 L คือการขยายของถังอย่างเดียว', en: '4.75 L forgets the tank expands, 4.64 L uses α instead of 3α for the tank, and 0.35 L is the tank’s expansion alone.' },
      ],
      calc: { got: () => (9.5e-4 - 3 * 2.3e-5) * 200 * 25, want: 4.41, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'แท่งเหล็กกล้าพื้นที่หน้าตัด 4.0 cm² ยึดปลายทั้งสองไว้แน่นโดยไม่มีแรงที่ 15 °C ถ้าร้อนขึ้นเป็น 45 °C เกิดแรงในแท่งเท่าใด (Y = 2.0×10¹¹ N/m², α = 1.2×10⁻⁵ /°C)',
        en: 'A steel bar of cross-section 4.0 cm² is clamped at both ends with no force at 15 °C. It is heated to 45 °C. What force builds up in the bar? (Y = 2.0×10¹¹ N/m², α = 1.2×10⁻⁵ /°C)',
      },
      choices: [
        { th: '2.88 kN (แรงอัด)', en: '2.88 kN (compression)' },
        { th: '28.8 kN (แรงอัด)', en: '28.8 kN (compression)' },
        { th: '28.8 kN (แรงดึง)', en: '28.8 kN (tension)' },
        { th: '288 kN (แรงอัด)', en: '288 kN (compression)' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: 'ถ้าปล่อยอิสระ แท่งจะยืด `ΔL/L₀ = αΔT = 1.2×10⁻⁵ × 30 = 3.6×10⁻⁴` ปลายที่ยึดต้องอัดกลับเท่านั้น', en: 'Free, the bar would grow by `ΔL/L₀ = αΔT = 1.2×10⁻⁵ × 30 = 3.6×10⁻⁴`; the clamps must squeeze it back by that much.' },
        { th: '`A = 4.0 cm² = 4.0×10⁻⁴ m²` → `F = YAαΔT = 2.0×10¹¹ × 4.0×10⁻⁴ × 3.6×10⁻⁴ = 28,800 N = 28.8 kN`', en: '`A = 4.0 cm² = 4.0×10⁻⁴ m²` → `F = YAαΔT = 2.0×10¹¹ × 4.0×10⁻⁴ × 3.6×10⁻⁴ = 28,800 N = 28.8 kN`.' },
        { th: 'ร้อนขึ้นแท่งอยากยืดแต่ถูกกันไว้ จึงเป็น **แรงอัด** ตอบ B (2.88 kN และ 288 kN แปลง cm² ผิด)', en: 'Heated, the bar wants to grow but is held back, so it is in **compression**. Answer B. (2.88 kN and 288 kN convert cm² wrongly.)' },
      ],
      calc: { got: () => (2.0e11 * 4.0e-4 * 1.2e-5 * (45 - 15)) / 1000, want: 28.8, tol: 0.05 },
    },

    {
      kind: 'check',
      q: { th: 'แผ่นทองแดงมีรูวงกลมอยู่ตรงกลาง เมื่อให้ความร้อนทั้งแผ่น รูจะเป็นอย่างไร', en: 'A copper plate has a circular hole in the middle. When the whole plate is heated, what happens to the hole?' },
      choices: [
        { th: 'เล็กลง เพราะเนื้อโลหะขยายเข้าไปในรู', en: 'It shrinks, because the metal expands into it' },
        { th: 'ขนาดเท่าเดิม', en: 'It stays the same size' },
        { th: 'โตขึ้น เหมือนมีเนื้อทองแดงอุดเต็มรู', en: 'It grows, as if it were filled with copper' },
        { th: 'โตขึ้นด้วยสัมประสิทธิ์ 3α', en: 'It grows with coefficient 3α' },
      ],
      answer: 2,
      why: { th: 'ทุกขนาดของแผ่นขยายด้วยอัตราส่วนเดียวกัน รวมถึงเส้นผ่านศูนย์กลางของรู `Δd = αd₀ΔT` (เชิงเส้น α พื้นที่ของรู 2α ไม่ใช่ 3α)', en: 'Every dimension of the plate scales by the same factor, including the hole’s diameter: `Δd = αd₀ΔT` (α for the diameter, 2α for the hole’s area; not 3α).' },
    },
    {
      kind: 'check',
      q: { th: 'แผ่นโลหะคู่ทองเหลือง (α = 1.9×10⁻⁵) กับเหล็กกล้า (α = 1.2×10⁻⁵) ตรงที่อุณหภูมิห้อง เมื่อร้อนขึ้นจะโค้งอย่างไร', en: 'A brass (α = 1.9×10⁻⁵) and steel (α = 1.2×10⁻⁵) bimetallic strip is straight at room temperature. How does it bend when heated?' },
      choices: [
        { th: 'โค้ง โดยทองเหลืองอยู่ด้านนอกของส่วนโค้ง', en: 'It curves with the brass on the outside of the bend' },
        { th: 'โค้ง โดยเหล็กกล้าอยู่ด้านนอกของส่วนโค้ง', en: 'It curves with the steel on the outside of the bend' },
        { th: 'ยังตรงแต่ยาวขึ้น', en: 'It stays straight but gets longer' },
        { th: 'บิดเป็นเกลียว', en: 'It twists into a spiral' },
      ],
      answer: 0,
      why: { th: 'ทองเหลืองมี α มากกว่า จึงยืดมากกว่า ด้านที่ยาวกว่าต้องอยู่ด้านนอกของส่วนโค้ง (ถ้าเย็นลง ทองเหลืองหดมากกว่า จะโค้งกลับด้าน)', en: 'Brass has the larger α, so it grows more, and the longer side must be on the outside of the curve. (Cooled, the brass shrinks more and it bends the other way.)' },
    },
    {
      kind: 'check',
      q: { th: 'ลูกบาศก์ทองแดงร้อนขึ้นจนแต่ละด้านยาวขึ้น 0.10% ปริมาตรเพิ่มขึ้นประมาณกี่เปอร์เซ็นต์', en: 'A copper cube is heated until each edge is 0.10% longer. By about what percentage has its volume increased?' },
      choices: ['0.10%', '0.20%', '0.01%', '0.30%'],
      answer: 3,
      why: { th: '`ΔV/V₀ = βΔT ≈ 3αΔT = 3 × (ΔL/L₀) = 3 × 0.10% = 0.30%` (0.20% คือการเพิ่มของพื้นที่ผิวแต่ละหน้า)', en: '`ΔV/V₀ = βΔT ≈ 3αΔT = 3 × (ΔL/L₀) = 3 × 0.10% = 0.30%`. (0.20% is the increase in each face’s area.)' },
      calc: { got: () => 3 * 0.1, want: 0.3, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ก้อนอะลูมิเนียมมีความหนาแน่น 2700 kg/m³ ที่ 20 °C เมื่อร้อนขึ้นเป็น 220 °C ความหนาแน่นเป็นเท่าใด (α = 2.3×10⁻⁵ /°C)', en: 'An aluminium block has density 2700 kg/m³ at 20 °C. What is its density at 220 °C? (α = 2.3×10⁻⁵ /°C)' },
      choices: ['2688 kg/m³', '2663 kg/m³', '2737 kg/m³', '2700 kg/m³', NONE],
      answer: 1,
      why: {
        th: 'ของแข็งใช้ `β = 3α = 6.9×10⁻⁵` → `βΔT = 6.9×10⁻⁵ × 200 = 0.0138` → `ρ = 2700/1.0138 ≈ 2663 kg/m³` (2688 ใช้ α แทน β, 2737 ทำให้ความหนาแน่นเพิ่มขึ้นซึ่งผิดทิศ)',
        en: 'For a solid `β = 3α = 6.9×10⁻⁵` → `βΔT = 6.9×10⁻⁵ × 200 = 0.0138` → `ρ = 2700/1.0138 ≈ 2663 kg/m³`. (2688 uses α instead of β; 2737 makes the density rise, the wrong way.)',
      },
      calc: { got: () => 2700 / (1 + 3 * 2.3e-5 * 200), want: 2663, tol: 0.5 },
    },
    {
      kind: 'check',
      q: { th: 'น้ำ 1 kg ถูกทำให้ร้อนจาก 0 °C เป็น 4 °C ปริมาตรของน้ำเปลี่ยนอย่างไร', en: '1 kg of water is warmed from 0 °C to 4 °C. What happens to its volume?' },
      choices: [
        { th: 'เพิ่มขึ้น เหมือนของเหลวทั่วไป', en: 'It increases, like any liquid' },
        { th: 'ไม่เปลี่ยน', en: 'It does not change' },
        { th: 'เพิ่มขึ้นแล้วลดลง', en: 'It rises and then falls' },
        { th: 'ลดลง เพราะน้ำในช่วงนี้มี β ติดลบ', en: 'It decreases, because water has a negative β in this range' },
      ],
      answer: 3,
      why: { th: 'น้ำผิดปกติ: ช่วง 0–4 °C หดตัวเมื่อร้อนขึ้น จึงหนาแน่นที่สุดที่ประมาณ 4 °C หลังจากนั้นจึงขยายตัวตามปกติ', en: 'Water is unusual: from 0 to 4 °C it contracts on warming, so it is densest at about 4 °C; above that it expands normally.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกสรุป:\n\n- โจทย์ถาม "อุณหภูมิสุดท้าย" อย่าลืม **บวกอุณหภูมิเริ่มต้น** กลับเข้าไป\n- ΔT เป็น °C หรือ K ก็ได้ แต่ **ผลต่าง** ในฟาเรนไฮต์ = 1.8 × ΔT(°C) ไม่บวก 32\n- เชิงเส้น α พื้นที่ 2α ปริมาตร 3α และรูขยายเหมือนเนื้อวัสดุ\n- ของเหลวในภาชนะ: ล้น = (β ของเหลว − 3α ภาชนะ)V₀ΔT\n- ความเค้นจากความร้อน `F = YAαΔT` ไม่ขึ้นกับความยาว แปลงพื้นที่เป็น m² ก่อนเสมอ',
        en: 'Captain Hoot’s summary:\n\n- If the question asks for a "final temperature", **add the starting temperature** back.\n- ΔT can be in °C or K, but a Fahrenheit **difference** is 1.8 × ΔT(°C), with no +32.\n- Linear α, area 2α, volume 3α, and a hole expands like the material around it.\n- A liquid in a container: overflow = (β_liquid − 3α_container)V₀ΔT.\n- Thermal stress `F = YAαΔT` does not depend on length; convert the area to m² first.',
      },
    },
    { kind: 'see', to: 'tang/physics/elasticity', label: { th: 'ทบทวน: ความเค้น ความเครียด และมอดุลัสของยัง', en: "Review: stress, strain and Young's modulus" } },
    { kind: 'see', to: 'tang/physics/gas-laws', label: { th: 'ต่อด้วย: แก๊สอุดมคติและเคลวิน', en: 'Next up: ideal gases and kelvin' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'อุณหภูมิ 25 °C เท่ากับกี่เคลวิน (ใช้ K = °C + 273)', en: 'What is 25 °C in kelvin? (Use K = °C + 273.)' },
      choices: ['298 K', '248 K', '77 K', '25 K', NONE],
      answer: 0,
      explain: { th: '`25 + 273 = 298 K` (248 K คือลบ 25 จาก 273 แทนการบวก, 77 คือ °F)', en: '`25 + 273 = 298 K`. (248 K subtracts instead of adding; 77 is the Fahrenheit value.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 25 + 273, want: 298 },
    },
    {
      id: 'q2',
      q: { th: 'อุณหภูมิ 30 °C เท่ากับกี่องศาฟาเรนไฮต์', en: 'What is 30 °C in degrees Fahrenheit?' },
      choices: ['54 °F', '86 °F', '−1.1 °F', '303 °F', NONE],
      answer: 1,
      explain: { th: '`T({°F}) = (9/5) × 30 + 32 = 54 + 32 = 86 °F` (54 °F ลืมบวก 32, −1.1 คือใช้สูตรกลับด้าน)', en: '`T({°F}) = (9/5) × 30 + 32 = 54 + 32 = 86 °F`. (54 °F forgets the +32; −1.1 uses the formula backwards.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => (9 / 5) * 30 + 32, want: 86 },
    },
    {
      id: 'q3',
      q: { th: 'น้ำอุ่นขึ้นจาก 20 °C เป็น 40 °C อุณหภูมิเพิ่มขึ้นกี่เคลวิน', en: 'Water warms from 20 °C to 40 °C. By how many kelvin has its temperature risen?' },
      choices: ['293 K', '313 K', '20 K', '36 K', NONE],
      answer: 2,
      explain: { th: '`(40 + 273) − (20 + 273) = 20 K` ผลต่างในเคลวินเท่ากับผลต่างในเซลเซียส (36 คือผลต่างในฟาเรนไฮต์)', en: '`(40 + 273) − (20 + 273) = 20 K`: a difference in kelvin equals the difference in Celsius. (36 is the Fahrenheit difference.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 40 + 273 - (20 + 273), want: 20 },
    },
    {
      id: 'q4',
      q: { th: 'สะพานเหล็กกล้ายาว 120 m อุณหภูมิเปลี่ยนจาก −10 °C ในฤดูหนาวเป็น 40 °C ในฤดูร้อน ความยาวเปลี่ยนไปเท่าใด (α = 1.2×10⁻⁵ /°C)', en: 'A 120 m steel bridge goes from −10 °C in winter to 40 °C in summer. How much does its length change? (α = 1.2×10⁻⁵ /°C)' },
      choices: ['58 mm', '7.2 mm', '0.72 m', '72 mm', NONE],
      answer: 3,
      explain: { th: '`ΔT = 40 − (−10) = 50 °C` → `ΔL = 1.2×10⁻⁵ × 120 × 50 = 0.072 m = 72 mm` (58 mm ใช้ ΔT = 40)', en: '`ΔT = 40 − (−10) = 50 °C` → `ΔL = 1.2×10⁻⁵ × 120 × 50 = 0.072 m = 72 mm`. (58 mm uses ΔT = 40.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 1.2e-5 * 120 * (40 - -10) * 1000, want: 72, tol: 1e-6 },
    },
    {
      id: 'q5',
      q: { th: 'แท่งยาว 2.5 m ยืดออก 1.5 mm เมื่ออุณหภูมิเพิ่ม 50 °C สัมประสิทธิ์การขยายตัวเชิงเส้นเท่าใด', en: 'A 2.5 m rod grows 1.5 mm when its temperature rises by 50 °C. What is its coefficient of linear expansion?' },
      choices: ['1.2×10⁻² /°C', '3.0×10⁻⁵ /°C', '1.2×10⁻⁵ /°C', '6.0×10⁻⁴ /°C', NONE],
      answer: 2,
      explain: { th: '`α = ΔL/(L₀ΔT) = 0.0015/(2.5 × 50) = 1.2×10⁻⁵ {/°C}` (ต้องแปลง mm เป็น m ก่อน ถ้าลืมได้ 1.2×10⁻² และ 6.0×10⁻⁴ ลืมหารด้วย ΔT)', en: '`α = ΔL/(L₀ΔT) = 0.0015/(2.5 × 50) = 1.2×10⁻⁵ {/°C}`. (Convert mm to m first; forgetting gives 1.2×10⁻². 6.0×10⁻⁴ forgets to divide by ΔT.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 1.5e-3 / (2.5 * 50), want: 1.2e-5, tol: 1e-12 },
    },
    {
      id: 'q6',
      q: { th: 'แผ่นอะลูมิเนียมพื้นที่ 0.50 m² ร้อนขึ้น 80 °C พื้นที่เพิ่มขึ้นเท่าใด (α = 2.3×10⁻⁵ /°C)', en: 'A 0.50 m² aluminium sheet is heated by 80 °C. By how much does its area increase? (α = 2.3×10⁻⁵ /°C)' },
      choices: ['9.2 cm²', '27.6 cm²', '1.84 cm²', '18.4 cm²', NONE],
      answer: 3,
      explain: { th: '`ΔA = 2αA₀ΔT = 2 × 2.3×10⁻⁵ × 0.50 × 80 = 1.84×10⁻³ m² = 18.4 cm²` (1 m² = 10⁴ cm²; 9.2 ใช้ α, 27.6 ใช้ 3α)', en: '`ΔA = 2αA₀ΔT = 2 × 2.3×10⁻⁵ × 0.50 × 80 = 1.84×10⁻³ m² = 18.4 cm²` (1 m² = 10⁴ cm²). 9.2 uses α; 27.6 uses 3α.' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 2 * 2.3e-5 * 0.5 * 80 * 1e4, want: 18.4, tol: 1e-6 },
    },
    {
      id: 'q7',
      q: { th: 'ทรงกลมทองแดงปริมาตร 100 cm³ ร้อนขึ้น 100 °C ปริมาตรเพิ่มขึ้นเท่าใด (α = 1.7×10⁻⁵ /°C)', en: 'A 100 cm³ copper sphere is heated by 100 °C. By how much does its volume increase? (α = 1.7×10⁻⁵ /°C)' },
      choices: ['0.17 cm³', '0.51 cm³', '0.34 cm³', '5.1 cm³', NONE],
      answer: 1,
      explain: { th: '`ΔV = 3αV₀ΔT = 3 × 1.7×10⁻⁵ × 100 × 100 = 0.51 cm³` (0.17 ใช้ α แทน 3α, 0.34 ใช้ 2α)', en: '`ΔV = 3αV₀ΔT = 3 × 1.7×10⁻⁵ × 100 × 100 = 0.51 cm³`. (0.17 uses α instead of 3α; 0.34 uses 2α.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 3 * 1.7e-5 * 100 * 100, want: 0.51, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'แท่งทองเหลือง (α = 1.9×10⁻⁵) ยาว 0.60 m วางคู่กับแท่งเหล็กกล้า (α = 1.2×10⁻⁵) ต้องการให้ผลต่างความยาวของสองแท่งคงที่ทุกอุณหภูมิ แท่งเหล็กกล้าต้องยาวเท่าใด', en: 'A 0.60 m brass rod (α = 1.9×10⁻⁵) sits beside a steel rod (α = 1.2×10⁻⁵). For the difference in their lengths to stay the same at every temperature, how long must the steel rod be?' },
      choices: ['0.38 m', '0.60 m', '0.95 m', '1.55 m', NONE],
      answer: 2,
      explain: { th: 'ต้องยืดเท่ากัน: `α_s L_s = α_b L_b` → `L_s = 1.9×10⁻⁵ × 0.60 / 1.2×10⁻⁵ = 0.95 m` แท่งที่ α น้อยต้องยาวกว่า (0.38 m คือสลับอัตราส่วน)', en: 'They must grow equally: `α_s L_s = α_b L_b` → `L_s = 1.9×10⁻⁵ × 0.60 / 1.2×10⁻⁵ = 0.95 m`. The lower-α rod must be longer. (0.38 m flips the ratio.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => (1.9e-5 * 0.6) / 1.2e-5, want: 0.95, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'เทปวัดเหล็กกล้าสอบเทียบที่ 20 °C นำไปวัดระยะในวันที่ 45 °C อ่านได้ 50.000 m ระยะจริงเท่าใด (α = 1.2×10⁻⁵ /°C)', en: 'A steel tape calibrated at 20 °C reads 50.000 m on a 45 °C day. What is the true distance? (α = 1.2×10⁻⁵ /°C)' },
      choices: ['49.985 m', '50.000 m', '50.150 m', '50.015 m', NONE],
      answer: 3,
      explain: { th: 'วันร้อน เทปยืด ขีดห่างกันมากขึ้น เทปจึงอ่านน้อยกว่าความจริง ระยะจริง = `50.000 × (1 + 1.2×10⁻⁵ × 25) = 50.000 × 1.0003 = 50.015 m` (49.985 m ใช้เครื่องหมายผิดทิศ)', en: 'On a hot day the tape has stretched and its marks are farther apart, so it reads short. True distance = `50.000 × (1 + 1.2×10⁻⁵ × 25) = 50.000 × 1.0003 = 50.015 m`. (49.985 m corrects the wrong way.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 50 * (1 + 1.2e-5 * (45 - 20)), want: 50.015, tol: 1e-6 },
    },
    {
      id: 'q10',
      q: { th: 'แกลลอนเหล็กกล้าจุ 20 L เติมน้ำมันเต็มที่ 15 °C แล้ววางกลางแดดจน 40 °C น้ำมันล้นออกเท่าใด (β น้ำมัน = 9.5×10⁻⁴ /°C, α เหล็กกล้า = 1.2×10⁻⁵ /°C)', en: 'A 20 L steel can is filled with fuel at 15 °C and left in the sun until it reaches 40 °C. How much fuel overflows? (β of fuel = 9.5×10⁻⁴ /°C; α of steel = 1.2×10⁻⁵ /°C)' },
      choices: ['0.457 L', '0.475 L', '0.469 L', '0.018 L', NONE],
      answer: 0,
      explain: { th: '`β_{แกลลอน} = 3 × 1.2×10⁻⁵ = 3.6×10⁻⁵` → `ΔV = (9.5×10⁻⁴ − 0.36×10⁻⁴) × 20 × 25 = 0.457 L` (0.475 ไม่คิดการขยายของแกลลอน, 0.469 ใช้ α แทน 3α, 0.018 คือการขยายของแกลลอนเอง)', en: '`β_can = 3 × 1.2×10⁻⁵ = 3.6×10⁻⁵` → `ΔV = (9.5×10⁻⁴ − 0.36×10⁻⁴) × 20 × 25 = 0.457 L`. (0.475 ignores the can; 0.469 uses α instead of 3α; 0.018 is the can’s own expansion.)' },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => (9.5e-4 - 3 * 1.2e-5) * 20 * 25, want: 0.457, tol: 1e-6 },
    },
    {
      id: 'q11',
      q: { th: 'แท่งอะลูมิเนียมพื้นที่หน้าตัด 2.0 cm² ยึดปลายแน่นโดยไม่มีแรง แล้วเย็นลง 40 °C เกิดแรงในแท่งเท่าใด (Y = 7.0×10¹⁰ N/m², α = 2.3×10⁻⁵ /°C)', en: 'An aluminium rod of cross-section 2.0 cm² is clamped with no force and then cooled by 40 °C. What force develops in it? (Y = 7.0×10¹⁰ N/m², α = 2.3×10⁻⁵ /°C)' },
      choices: [
        { th: '12.9 kN (แรงอัด)', en: '12.9 kN (compression)' },
        { th: '1.29 kN (แรงดึง)', en: '1.29 kN (tension)' },
        { th: '6.4 kN (แรงดึง)', en: '6.4 kN (tension)' },
        { th: '12.9 kN (แรงดึง)', en: '12.9 kN (tension)' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`F = YAαΔT = 7.0×10¹⁰ × 2.0×10⁻⁴ × 2.3×10⁻⁵ × 40 = 12,880 N ≈ 12.9 kN` เย็นลง แท่งอยากหดแต่ถูกดึงไว้ จึงเป็นแรงดึง (1.29 kN แปลง cm² ผิด)', en: '`F = YAαΔT = 7.0×10¹⁰ × 2.0×10⁻⁴ × 2.3×10⁻⁵ × 40 = 12,880 N ≈ 12.9 kN`. Cooled, the rod wants to shrink but is held, so it is in tension. (1.29 kN converts cm² wrongly.)' },
      lesson: 'tang/physics/thermal-expansion',
    },
    {
      id: 'q12',
      q: { th: 'ข้อใดถูกต้องเกี่ยวกับสัมประสิทธิ์การขยายตัวของของแข็งไอโซทรอปิก', en: 'Which statement about the expansion coefficients of an isotropic solid is correct?' },
      choices: [
        { th: 'γ ≈ α และ β ≈ α', en: 'γ ≈ α and β ≈ α' },
        { th: 'γ ≈ 2α และ β ≈ 3α', en: 'γ ≈ 2α and β ≈ 3α' },
        { th: 'γ ≈ α² และ β ≈ α³', en: 'γ ≈ α² and β ≈ α³' },
        { th: 'γ ≈ 3α และ β ≈ 2α', en: 'γ ≈ 3α and β ≈ 2α' },
        NONE,
      ],
      answer: 1,
      explain: { th: '`(1 + αΔT)² ≈ 1 + 2αΔT` สำหรับพื้นที่ และ `(1 + αΔT)³ ≈ 1 + 3αΔT` สำหรับปริมาตร (ตัดเทอม α² ที่เล็กมาก)', en: '`(1 + αΔT)² ≈ 1 + 2αΔT` for area and `(1 + αΔT)³ ≈ 1 + 3αΔT` for volume (the tiny α² terms are dropped).' },
      lesson: 'tang/physics/thermal-expansion',
    },
    {
      id: 'q13',
      q: {
        th: 'ที่ 20 °C ลูกบอลเหล็กกล้า (α = 1.2×10⁻⁵ /°C) เส้นผ่านศูนย์กลาง 2.500 cm ใหญ่เกินกว่ารูบนแผ่นอะลูมิเนียม (α = 2.3×10⁻⁵ /°C) ซึ่งมีเส้นผ่านศูนย์กลาง 2.497 cm ต้องให้ความร้อนทั้งลูกบอลและแผ่นถึงอุณหภูมิเดียวกันเท่าใด ลูกบอลจึงลอดรูได้พอดี',
        en: 'At 20 °C a steel ball (α = 1.2×10⁻⁵ /°C) of diameter 2.500 cm is too big for a 2.497 cm hole in an aluminium plate (α = 2.3×10⁻⁵ /°C). To what temperature, the same for both, must they be heated for the ball to just pass through?',
      },
      choices: ['129 °C', '109 °C', '72 °C', '52 °C', NONE],
      answer: 0,
      explain: {
        th: 'ทั้งสองขยาย: `2.500(1 + 1.2×10⁻⁵ΔT) = 2.497(1 + 2.3×10⁻⁵ΔT)` → `0.003 = (5.743×10⁻⁵ − 3.000×10⁻⁵)ΔT` → `ΔT ≈ 109 °C` → `T = 20 + 109 = 129 °C` (109 °C ลืมบวกอุณหภูมิเริ่มต้น, 72 °C คิดว่าลูกบอลไม่ขยาย ให้แผ่นขยายอย่างเดียว ΔT = 52 °C แล้วบวก 20, 52 °C คือ ΔT นั้นโดยไม่บวก 20)',
        en: 'Both expand: `2.500(1 + 1.2×10⁻⁵ΔT) = 2.497(1 + 2.3×10⁻⁵ΔT)` → `0.003 = (5.743×10⁻⁵ − 3.000×10⁻⁵)ΔT` → `ΔT ≈ 109 °C` → `T = 20 + 109 = 129 °C`. (109 °C forgets to add the starting temperature; 72 °C lets only the plate expand, ΔT = 52 °C, then adds 20; 52 °C is that ΔT without the 20.)',
      },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => 20 + (2.5 - 2.497) / (2.497 * 2.3e-5 - 2.5 * 1.2e-5), want: 129, tol: 0.5 },
    },
    {
      id: 'q14',
      q: {
        th: 'เทปวัดเหล็กกล้า (α = 1.2×10⁻⁵ /°C) สอบเทียบที่ 20 °C วัดแท่งอะลูมิเนียม (α = 2.3×10⁻⁵ /°C) ได้ 2.0000 m ที่ 20 °C ถ้าทั้งเทปและแท่งร้อนขึ้นเป็น 50 °C เทปจะอ่านความยาวแท่งได้เท่าใด',
        en: 'A steel tape (α = 1.2×10⁻⁵ /°C) calibrated at 20 °C reads an aluminium rod (α = 2.3×10⁻⁵ /°C) as 2.0000 m at 20 °C. If the tape and the rod are both warmed to 50 °C, what does the tape read for the rod?',
      },
      choices: ['2.0014 m', '2.0007 m', '2.0000 m', '1.9993 m', NONE],
      answer: 1,
      explain: {
        th: 'แท่งยาว `2.0000(1 + 2.3×10⁻⁵ × 30)` แต่ขีดบนเทปก็ห่างขึ้น `(1 + 1.2×10⁻⁵ × 30)` เท่า ค่าที่อ่าน `≈ 2.0000[1 + (2.3 − 1.2)×10⁻⁵ × 30] = 2.0000 × 1.00033 ≈ 2.0007 m` (2.0014 m ลืมว่าเทปขยายด้วย, 2.0000 m คิดว่าขยายเท่ากัน, 1.9993 m ใช้ผลต่าง α กลับเครื่องหมาย)',
        en: 'The rod becomes `2.0000(1 + 2.3×10⁻⁵ × 30)` long, but the tape’s marks also spread by `(1 + 1.2×10⁻⁵ × 30)`. Reading `≈ 2.0000[1 + (2.3 − 1.2)×10⁻⁵ × 30] = 2.0000 × 1.00033 ≈ 2.0007 m`. (2.0014 m forgets the tape expands too; 2.0000 m assumes equal expansion; 1.9993 m takes the α difference with the wrong sign.)',
      },
      lesson: 'tang/physics/thermal-expansion',
      calc: { got: () => (2.0 * (1 + 2.3e-5 * 30)) / (1 + 1.2e-5 * 30), want: 2.0007, tol: 0.00005 },
    },
  ],
};

// ─── Ch. 16 · Ideal gases ────────────────────────────────────────────────────

const gasLaws: Lesson = {
  id: 'gas-laws',
  title: { th: 'แก๊สอุดมคติและกฎของแก๊ส', en: 'Ideal gases and the gas laws' },
  summary: {
    th: 'แก๊สอุดมคติ โมลและกิโลโมล กฎแก๊สอุดมคติ PV = nRT กฎของบอยล์ ชาร์ลส์ เกย์-ลูสแซก ศูนย์สัมบูรณ์ STP และ 22.4 L/mol กฎความดันย่อยของดาลตัน ความดันเกจกับความดันสัมบูรณ์ และโจทย์กฎรวมของแก๊สที่ต้องใช้เคลวิน',
    en: 'The ideal gas, moles and kilomoles, the ideal gas law PV = nRT, the laws of Boyle, Charles and Gay-Lussac, absolute zero, STP and 22.4 L/mol, Dalton’s law of partial pressures, gauge versus absolute pressure, and combined-gas-law problems in kelvin.',
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: มีโจทย์กฎของแก๊สที่ต้องแปลง °C เป็นเคลวิน', en: '2025 paper: gas-law items that need °C converted to kelvin' },
  group: PHY.heat,
  ref: SCHAUM(16),
  covers: ['S16:ideal-gas', 'S16:one-mole-of-a-substance', 'S16:ideal-gas-law', 'S16:special-cases', 'S16:absolute-zero', 'S16:standard-conditions', 'S16:dalton-s-law-of-partial-pressures', 'S16:gas-law-problems'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Ideal (perfect) gas', th: 'แก๊สอุดมคติ', note: { th: 'แก๊สที่ทำตาม PV = nRT พอดี', en: 'a gas that obeys PV = nRT exactly' } },
        { en: 'Mole (mol) / kilomole (kmol)', th: 'โมล / กิโลโมล' },
        { en: 'Molecular (molar) mass M', th: 'มวลโมเลกุล (มวลต่อโมล)', note: { th: 'เช่น O₂ = 32 g/mol = 32 kg/kmol', en: 'e.g. O₂ = 32 g/mol = 32 kg/kmol' } },
        { en: 'Universal gas constant R', th: 'ค่าคงที่ของแก๊ส', note: { th: '8.314 J/(mol·K) = 8314 J/(kmol·K)', en: '8.314 J/(mol·K) = 8314 J/(kmol·K)' } },
        { en: 'Absolute pressure', th: 'ความดันสัมบูรณ์' },
        { en: 'Gauge pressure', th: 'ความดันเกจ', note: { th: 'ความดันสัมบูรณ์ − ความดันบรรยากาศ', en: 'absolute pressure − atmospheric pressure' } },
        { en: "Boyle's law", th: 'กฎของบอยล์' },
        { en: "Charles' law", th: 'กฎของชาร์ลส์' },
        { en: "Gay-Lussac's law", th: 'กฎของเกย์-ลูสแซก' },
        { en: 'Absolute zero', th: 'ศูนย์สัมบูรณ์' },
        { en: 'Standard temperature and pressure (STP)', th: 'อุณหภูมิและความดันมาตรฐาน', note: { th: '0 °C (273.15 K) และ 1 atm', en: '0 °C (273.15 K) and 1 atm' } },
        { en: "Partial pressure / Dalton's law", th: 'ความดันย่อย / กฎของดาลตัน' },
      ],
    },

    { kind: 'heading', text: { th: '1. แก๊สอุดมคติ (Ideal gas)', en: '1. The ideal gas' } },
    {
      kind: 'text',
      body: {
        th: '**แก๊สอุดมคติ (ideal หรือ perfect gas)** คือแก๊สที่ทำตามกฎแก๊สอุดมคติ `PV = nRT` พอดี ในโลกจริงไม่มีแก๊สใดเป็นอุดมคติสมบูรณ์ แต่ **อากาศ ไนโตรเจน ออกซิเจน ฮีเลียม ไฮโดรเจน และนีออน** ทำตัวใกล้เคียงมากที่ความดันต่ำถึงปานกลางและอุณหภูมิไม่ต่ำเกินไป\n\nเหตุผล: กฎนี้ถือว่าโมเลกุลอยู่ห่างกันมากจนแทบไม่ดึงดูดหรือผลักกัน และขนาดของโมเลกุลเล็กมากเมื่อเทียบกับปริมาตรภาชนะ แก๊สจริงจึงเหมือนอุดมคติที่สุดเมื่อ **อยู่ไกลจากสภาวะที่จะกลายเป็นของเหลวหรือของแข็ง** คือ อุณหภูมิสูงและความดันต่ำ ถ้าความดันสูงมากหรือเย็นจนใกล้ควบแน่น โมเลกุลจะชิดกันและแรงระหว่างโมเลกุลเริ่มมีผล กฎนี้จะเพี้ยน',
        en: 'An **ideal (perfect) gas** obeys the ideal gas law `PV = nRT` exactly. No real gas is perfectly ideal, but **air, nitrogen, oxygen, helium, hydrogen and neon** come very close at low to moderate pressures and temperatures that are not too low.\n\nWhy: the law assumes the molecules are so far apart that they hardly attract or repel each other, and that the molecules themselves take up a negligible part of the container. So a real gas is most ideal when it is **far from the conditions where it would liquefy or solidify**: high temperature, low pressure. At very high pressure, or cold enough to be near condensing, the molecules crowd together, intermolecular forces start to matter, and the law fails.',
      },
    },

    { kind: 'heading', text: { th: '2. หนึ่งโมลของสาร (One mole of a substance)', en: '2. One mole of a substance' } },
    {
      kind: 'text',
      body: {
        th: '**1 โมล** คือปริมาณสารที่มีจำนวนอนุภาคเท่ากับจำนวนอะตอมในคาร์บอน-12 หนัก 12 g พอดี (คือ 6.022×10²³ อนุภาค ดูบทที่ 17) ผลที่ใช้งานได้ทันที: **มวลของ 1 โมล (เป็นกรัม) เท่ากับตัวเลขมวลโมเลกุล** เช่น H₂ มวลโมเลกุล 2 → 1 mol หนัก 2 g, O₂ → 32 g, N₂ → 28 g\n\nหนังสือ Schaum ใช้ **กิโลโมล (kmol)** = 1000 mol ซึ่งหนัก "ตัวเลขมวลโมเลกุล" กิโลกรัม (O₂ 1 kmol = 32 kg) จึงใช้ R = 8314 J/(kmol·K) ส่วนหนังสือทั่วไปใช้ mol กับ R = 8.314 J/(mol·K) **ได้คำตอบเดียวกันถ้าหน่วยสอดคล้องกัน** ข้อผิดพลาดที่พบบ่อยคือใช้ R = 8.314 คู่กับ M เป็น kg/kmol หรือใช้ M = 32 (g/mol) คู่กับมวลเป็น kg\n\nจำนวนโมล `n = m/M` (มวลทั้งหมด ÷ มวลต่อโมล) คำว่า "molecular weight" ยังใช้กันอยู่ แต่ที่ถูกต้องคือ "molecular mass"',
        en: '**One mole** is the amount of substance with as many particles as there are atoms in exactly 12 g of carbon-12 (that is 6.022×10²³ particles; see chapter 17). The useful consequence: **the mass of one mole in grams equals the molecular mass number**. H₂ has molecular mass 2, so 1 mol is 2 g; O₂ is 32 g; N₂ is 28 g.\n\nSchaum’s works in **kilomoles (kmol)** = 1000 mol, which weigh the molecular mass in kilograms (1 kmol of O₂ = 32 kg), so it uses R = 8314 J/(kmol·K). Most books use mol with R = 8.314 J/(mol·K). **Both give the same answer if the units match.** The usual mistake is pairing R = 8.314 with M in kg/kmol, or M = 32 (g/mol) with a mass in kg.\n\nNumber of moles `n = m/M` (total mass ÷ mass per mole). "Molecular weight" is still heard, but "molecular mass" is the correct term.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'จำนวนโมล', en: 'Number of moles' },
      expr: 'n = m / M',
      vars: [
        { sym: 'm', meaning: { th: 'มวลของแก๊ส (g ถ้า M เป็น g/mol, kg ถ้า M เป็น kg/kmol)', en: 'mass of gas (g if M is in g/mol, kg if M is in kg/kmol)' } },
        { sym: 'M', meaning: { th: 'มวลโมเลกุล เช่น H₂ 2, He 4, N₂ 28, O₂ 32, อากาศ ≈ 29, CO₂ 44', en: 'molecular mass, e.g. H₂ 2, He 4, N₂ 28, O₂ 32, air ≈ 29, CO₂ 44' } },
      ],
    },

    { kind: 'heading', text: { th: '3. กฎแก๊สอุดมคติ (Ideal Gas Law)', en: '3. The ideal gas law' } },
    {
      kind: 'text',
      body: {
        th: 'ความดัน **สัมบูรณ์** P ของแก๊ส n โมลในปริมาตร V ที่อุณหภูมิ **สัมบูรณ์** T สัมพันธ์กันตาม `PV = nRT` เงื่อนไขสำคัญสองข้อที่ข้อสอบชอบหลอก:\n\n- **T ต้องเป็นเคลวิน** เสมอ (K = °C + 273) ใช้ °C จะได้คำตอบผิด หรือหารด้วยศูนย์ที่ 0 °C\n- **P ต้องเป็นความดันสัมบูรณ์** ไม่ใช่ความดันเกจ (gauge pressure) เกจวัดลมยางหรือถังแก๊สอ่าน "ส่วนที่เกินบรรยากาศ" `P_{สัมบูรณ์} = P_{เกจ} + P_{บรรยากาศ}` ยางแบนที่เกจอ่าน 0 ยังมีอากาศข้างในที่ความดัน 1 atm\n\nจัดรูปได้อีกสองแบบที่ใช้บ่อย: แทน n = m/M ได้ `PV = (m/M)RT` และหารด้วย V ได้ **ความหนาแน่น** `ρ = m/V = PM/(RT)` ซึ่งบอกว่าอากาศร้อนหรือความดันต่ำ (ที่สูง) มีความหนาแน่นต่ำ นี่คือที่มาของ **density altitude**: วันร้อนบนสนามบินสูง อากาศบาง ปีกสร้างแรงยกและเครื่องยนต์สร้างแรงขับได้น้อยลง ต้องใช้ทางวิ่งยาวขึ้น',
        en: 'The **absolute** pressure P of n moles in a volume V at **absolute** temperature T obeys `PV = nRT`. Two conditions the exam loves to test:\n\n- **T must be in kelvin**, always (K = °C + 273). Using °C gives a wrong answer, or a division by zero at 0 °C.\n- **P must be absolute pressure**, not gauge pressure. A tyre or cylinder gauge reads the excess over the atmosphere: `P_abs = P_gauge + P_atm`. A flat tyre reading 0 still holds air at 1 atm.\n\nTwo rearrangements you will use often: with n = m/M, `PV = (m/M)RT`; dividing by V gives the **density** `ρ = m/V = PM/(RT)`. Hot air, or low pressure (altitude), means low density. That is the idea behind **density altitude**: on a hot day at a high airport the air is thin, the wing makes less lift and the engines less thrust, and the take-off run gets longer.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎแก๊สอุดมคติและความหนาแน่นของแก๊ส', en: 'Ideal gas law and gas density' },
      expr: 'PV = nRT = (m/M)RT\nρ = PM / (RT)\nP_abs = P_gauge + P_atm',
      vars: [
        { sym: 'P', meaning: { th: 'ความดันสัมบูรณ์ (Pa = N/m²)', en: 'absolute pressure (Pa = N/m²)' } },
        { sym: 'V', meaning: { th: 'ปริมาตร (m³) ระวัง 1 L = 10⁻³ m³', en: 'volume (m³); careful, 1 L = 10⁻³ m³' } },
        { sym: 'n', meaning: { th: 'จำนวนโมล (mol)', en: 'number of moles (mol)' } },
        { sym: 'R', meaning: { th: '8.314 J/(mol·K) หรือ 8314 J/(kmol·K)', en: '8.314 J/(mol·K), or 8314 J/(kmol·K)' } },
        { sym: 'T', meaning: { th: 'อุณหภูมิสัมบูรณ์ (K)', en: 'absolute temperature (K)' } },
        { sym: 'ρ', meaning: { th: 'ความหนาแน่น (kg/m³) ใช้ M เป็น kg/mol', en: 'density (kg/m³), with M in kg/mol' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**หน่วยความดันที่ต้องแปลงเป็น:** `1 atm = 1.013×10⁵ Pa = 101.3 kPa = 1013.25 hPa = 760 mmHg = 76 cmHg = 29.92 inHg` (นักบินตั้งเครื่องวัดความสูงด้วย hPa หรือ inHg) ในอัตราส่วน `P₂/P₁` ใช้หน่วยอะไรก็ได้เพราะตัดกัน แต่ถ้าคำนวณ n หรือ m จาก PV = nRT ต้องใช้ Pa และ m³',
        en: '**Pressure units to convert between:** `1 atm = 1.013×10⁵ Pa = 101.3 kPa = 1013.25 hPa = 760 mmHg = 76 cmHg = 29.92 inHg` (pilots set altimeters in hPa or inHg). In a ratio `P₂/P₁` any unit works because it cancels, but to get n or m from PV = nRT you need Pa and m³.',
      },
    },

    { kind: 'heading', text: { th: '4. กรณีพิเศษ (Special cases): บอยล์ ชาร์ลส์ เกย์-ลูสแซก', en: '4. Special cases: Boyle, Charles, Gay-Lussac' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าตรึงปริมาณแก๊ส (n) และตัวแปรอีกหนึ่งตัวไว้ จะเหลือความสัมพันธ์ของสองตัวแปร:\n\n- **กฎของบอยล์ (Boyle):** n และ T คงที่ → `PV = ค่าคงที่` ความดันเพิ่มเป็น 2 เท่า ปริมาตรเหลือครึ่ง (กราฟ P–V เป็นไฮเพอร์โบลา) ตัวอย่าง: ฟองอากาศใต้น้ำโตขึ้นเมื่อลอยขึ้น ถุงขนมพองตอนเครื่องบินไต่ระดับ หูอื้อเพราะอากาศในหูชั้นกลาง\n- **กฎของชาร์ลส์ (Charles):** n และ P คงที่ → `V/T = ค่าคงที่` ปริมาตรแปรผันตรงกับ **อุณหภูมิเคลวิน** ตัวอย่าง: บอลลูนลมร้อน อากาศร้อนในบอลลูนขยายตัว ความหนาแน่นลด\n- **กฎของเกย์-ลูสแซก (Gay-Lussac):** n และ V คงที่ → `P/T = ค่าคงที่` ตัวอย่าง: **ยางล้อเครื่องบิน** หลังเบรกแรงหรือขึ้นบินในวันร้อน แก๊สในยางร้อน ความดันสูงขึ้น ยางจึงมีปลั๊กหลอมละลาย (fusible plug) ปล่อยลมก่อนระเบิด และยางเครื่องบินเติม **ไนโตรเจน** ซึ่งแห้งและไม่ช่วยการเผาไหม้\n\n**กับดักใหญ่:** "อุณหภูมิเพิ่มเป็น 2 เท่า" ต้องเป็นเคลวิน จาก 20 °C เป็น 40 °C อุณหภูมิไม่ได้เป็น 2 เท่า (293 K → 313 K เพิ่มแค่ 6.8%)',
        en: 'Hold the amount of gas (n) and one more variable fixed, and a relation between the other two is left:\n\n- **Boyle’s law:** n and T constant → `PV = constant`. Double the pressure and the volume halves (the P–V graph is a hyperbola). Examples: a bubble grows as it rises through water; a crisp packet puffs up as the aircraft climbs; ears block because of the air in the middle ear.\n- **Charles’ law:** n and P constant → `V/T = constant`. Volume is proportional to the **kelvin** temperature. Example: a hot-air balloon; the heated air expands and its density falls.\n- **Gay-Lussac’s law:** n and V constant → `P/T = constant`. Example: **aircraft tyres**. After hard braking or a hot day, the gas heats up and the pressure rises, which is why wheels carry fusible plugs that let the gas out before a burst, and why aircraft tyres are filled with dry, non-combustion-supporting **nitrogen**.\n\n**The big trap:** "the temperature doubles" must mean kelvin. Going from 20 °C to 40 °C does not double the temperature (293 K → 313 K is only 6.8% more).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สามกรณีพิเศษ (T เป็นเคลวิน)', en: 'The three special cases (T in kelvin)' },
      expr: 'Boyle (n, T const):  P₁V₁ = P₂V₂\nCharles (n, P const):  V₁/T₁ = V₂/T₂\nGay-Lussac (n, V const):  P₁/T₁ = P₂/T₂',
      vars: [
        { sym: 'T₁, T₂', meaning: { th: 'อุณหภูมิเคลวินเท่านั้น', en: 'kelvin temperatures only' } },
        { sym: 'P₁, P₂', meaning: { th: 'ความดันสัมบูรณ์ หน่วยเดียวกันทั้งสองข้าง', en: 'absolute pressures, same unit on both sides' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-gas',
      params: { mode: 1, Tc: 27 },
      caption: {
        th: 'สลับโหมดบอยล์ ชาร์ลส์ และเกย์-ลูสแซก แล้วเลื่อนตัวแปร ช่องอ่านค่าแสดง °C คู่กับ K และ PV/T คงที่ตลอด ในโหมดชาร์ลส์และเกย์-ลูสแซก เส้นประสีแดงต่อเส้นกราฟลงไปตัดศูนย์ที่ −273 °C คือศูนย์สัมบูรณ์',
        en: 'Switch between Boyle, Charles and Gay-Lussac and move the slider. The readout shows °C beside K, and PV/T never changes. In the Charles and Gay-Lussac modes the dashed red line extends the graph down to zero at −273 °C: absolute zero.',
      },
    },

    { kind: 'heading', text: { th: '5. ศูนย์สัมบูรณ์ (Absolute zero)', en: '5. Absolute zero' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าวาดกราฟปริมาตรกับอุณหภูมิ (°C) ที่ความดันคงที่ (ชาร์ลส์) จะได้เส้นตรง ลากเส้นต่อลงไปจะตัดปริมาตรศูนย์ที่ **−273.15 °C** เสมอ ไม่ว่าเป็นแก๊สชนิดใดหรือมีปริมาณเท่าใด ทำนองเดียวกัน กราฟความดันกับอุณหภูมิที่ปริมาตรคงที่ (เกย์-ลูสแซก) ก็ตัดความดันศูนย์ที่อุณหภูมิเดียวกัน อุณหภูมินี้เรียกว่า **ศูนย์สัมบูรณ์** และคือ 0 K\n\nในความจริงแก๊สกลายเป็นของเหลวก่อนถึงจุดนั้น (ส่วนที่ลากต่อจึงเป็นเส้นประ) และไม่มีสิ่งใดเย็นถึง 0 K ได้ แต่จุดนี้เป็นศูนย์ตามธรรมชาติของอุณหภูมิ เป็นเหตุผลว่าทำไมกฎของแก๊สต้องใช้เคลวิน: ปริมาตรและความดันแปรผันตรงกับอุณหภูมิที่วัดจากศูนย์สัมบูรณ์เท่านั้น',
        en: 'Plot volume against temperature (°C) at constant pressure (Charles) and you get a straight line. Extend it downward and it reaches zero volume at **−273.15 °C**, whatever the gas and however much of it. Likewise, pressure against temperature at constant volume (Gay-Lussac) reaches zero pressure at the same temperature. That temperature is **absolute zero**, 0 K.\n\nReal gases liquefy before getting there (hence the dashed extension), and nothing can actually be cooled to 0 K. But it is temperature’s natural zero, and it is why gas laws need kelvin: volume and pressure are proportional only to the temperature measured from absolute zero.',
      },
    },

    { kind: 'heading', text: { th: '6. สภาวะมาตรฐาน (Standard conditions, STP)', en: '6. Standard conditions (STP)' } },
    {
      kind: 'text',
      body: {
        th: '**STP** คือ `T = 273.15 K = 0 °C` และ `P = 1.013×10⁵ Pa = 1 atm` ที่ STP แก๊สอุดมคติ **1 mol มีปริมาตร 22.4 L** (1 kmol = 22.4 m³) ไม่ว่าเป็นแก๊สชนิดใด: H₂ 2 g, O₂ 32 g หรือ N₂ 28 g ต่างก็มีปริมาตร 22.4 L เพราะ PV = nRT ไม่มีชนิดของแก๊สอยู่ในสูตร\n\nทางลัด: ปริมาตรที่ STP = `(m/M) × 22.4 L` เช่น O₂ 8.0 g = 0.25 mol → 5.6 L\n\nอย่าสับสนกับ **ISA** ของการบิน (ระดับน้ำทะเล 15 °C, 1013.25 hPa, ความหนาแน่น 1.225 kg/m³ อุณหภูมิลดลงราว 2 °C ต่อ 1000 ft จนถึงราว 36,000 ft) ISA ไม่ใช่ STP เพราะอุณหภูมิคนละค่า',
        en: '**STP** is `T = 273.15 K = 0 °C` and `P = 1.013×10⁵ Pa = 1 atm`. At STP **1 mol of ideal gas occupies 22.4 L** (1 kmol = 22.4 m³), whatever the gas: 2 g of H₂, 32 g of O₂ and 28 g of N₂ all take 22.4 L, because the kind of gas does not appear in PV = nRT.\n\nShortcut: volume at STP = `(m/M) × 22.4 L`. For example 8.0 g of O₂ = 0.25 mol → 5.6 L.\n\nDo not confuse it with the aviation **ISA** (sea level 15 °C, 1013.25 hPa, density 1.225 kg/m³, cooling about 2 °C per 1000 ft up to about 36,000 ft). ISA is not STP: the temperatures differ.',
      },
    },
    { kind: 'formula', label: { th: 'ปริมาตรโมลาร์ที่ STP', en: 'Molar volume at STP' }, expr: 'V = n × 22.4 L   (0 °C, 1 atm)', vars: [{ sym: 'n', meaning: { th: 'จำนวนโมล = m/M', en: 'number of moles = m/M' } }] },

    { kind: 'heading', text: { th: '7. กฎความดันย่อยของดาลตัน (Dalton’s law of partial pressures)', en: "7. Dalton's law of partial pressures" } },
    {
      kind: 'text',
      body: {
        th: '**ความดันย่อย (partial pressure)** ของแก๊สหนึ่งในของผสม คือความดันที่แก๊สนั้นจะสร้างถ้าอยู่ในภาชนะทั้งใบเพียงลำพัง **กฎของดาลตัน:** ความดันรวมของแก๊สอุดมคติที่ไม่ทำปฏิกิริยากัน = ผลรวมความดันย่อย `P = P₁ + P₂ + …`\n\nเพราะ P ∝ n (ที่ V, T เดียวกัน) ความดันย่อยจึงเป็นสัดส่วนตามจำนวนโมล: `Pᵢ = (nᵢ/n_{รวม}) × P` อากาศมี O₂ ราว 21% โดยโมล ที่ระดับน้ำทะเล `P_{O₂} ≈ 0.21 × 101 ≈ 21 kPa` ขึ้นที่สูง สัดส่วน 21% เท่าเดิม แต่ความดันรวมลด P_{O₂} จึงลด ร่างกายได้ออกซิเจนน้อยลง **(ภาวะขาดออกซิเจน, hypoxia)** นี่คือเหตุผลที่ห้องโดยสารต้องอัดความดันและต้องมีหน้ากากออกซิเจน\n\n**โจทย์ผสมแก๊สสองถัง:** เปิดวาล์วเชื่อมถัง แก๊สแต่ละชนิดขยายเต็มปริมาตรรวม (อุณหภูมิคงที่ ใช้บอยล์กับแก๊สแต่ละชนิด) ความดันย่อยใหม่ `P′ᵢ = PᵢVᵢ/V_{รวม}` แล้วบวกกัน\n\n**มวลของแต่ละแก๊สในของผสม:** `mᵢ = MᵢPᵢV/(RT)` จึงแปรตาม MᵢPᵢ',
        en: 'The **partial pressure** of one gas in a mixture is the pressure it would exert if it alone filled the whole container. **Dalton’s law:** the total pressure of a mixture of non-reacting ideal gases is the sum of the partial pressures, `P = P₁ + P₂ + …`.\n\nBecause P ∝ n (same V and T), each partial pressure is in proportion to the moles: `Pᵢ = (nᵢ/n_total) × P`. Air is about 21% O₂ by moles, so at sea level `P_{O₂} ≈ 0.21 × 101 ≈ 21 kPa`. Higher up the 21% stays the same but the total pressure falls, so P_{O₂} falls and the body gets less oxygen **(hypoxia)**. That is why cabins are pressurised and oxygen masks are carried.\n\n**Mixing two flasks:** open the valve and each gas spreads through the total volume (constant temperature: Boyle for each gas), new partial pressure `P′ᵢ = PᵢVᵢ/V_total`, then add.\n\n**The mass of each gas in a mixture:** `mᵢ = MᵢPᵢV/(RT)`, so it goes as MᵢPᵢ.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของดาลตัน', en: "Dalton's law" },
      expr: 'P_total = P₁ + P₂ + P₃ + …\nPᵢ = (nᵢ / n_total) · P_total',
      vars: [
        { sym: 'Pᵢ', meaning: { th: 'ความดันย่อยของแก๊สชนิดที่ i', en: 'partial pressure of gas i' } },
        { sym: 'nᵢ/n_total', meaning: { th: 'เศษส่วนโมล (เช่น O₂ ในอากาศ ≈ 0.21)', en: 'mole fraction (e.g. O₂ in air ≈ 0.21)' } },
      ],
    },

    { kind: 'heading', text: { th: '8. โจทย์กฎของแก๊ส (Gas-law problems)', en: '8. Gas-law problems' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อแก๊สปริมาณคงที่เปลี่ยนจากสภาวะ (P₁, V₁, T₁) ไปเป็น (P₂, V₂, T₂) ใช้ **กฎรวมของแก๊ส** `P₁V₁/T₁ = P₂V₂/T₂` แล้วตัดตัวแปรที่คงที่ออก ขั้นตอนที่ไม่พลาด:\n\n1. เขียนตาราง สภาวะ 1 กับ 2\n2. **แปลงทุกอุณหภูมิเป็นเคลวิน**\n3. **แปลงความดันเกจเป็นสัมบูรณ์** (บวกความดันบรรยากาศ) ถ้าโจทย์ถามความดันเกจ ให้ลบบรรยากาศกลับตอนจบ\n4. จัดสมการเป็นอัตราส่วน เช่น `V₂ = V₁ × (P₁/P₂) × (T₂/T₁)` แล้วตรวจสามัญสำนึก: ความดันเพิ่ม ปริมาตรต้องลด ร้อนขึ้น ปริมาตรต้องเพิ่ม\n\nโจทย์แบบอื่นที่เจอ: ความหนาแน่นที่ P, T ใหม่ `P₁/(ρ₁T₁) = P₂/(ρ₂T₂)` · ฟองอากาศจากใต้น้ำ (`P = P_atm + ρgh`) · ถังทนความดันได้จำกัด หาอุณหภูมิสูงสุด · แก๊สสองชนิดในถังเดียวกันที่ V, T เท่ากัน `n₁/n₂ = P₁/P₂` แล้วแปลงเป็นมวลด้วย `m = nM`\n\n**อากาศที่ถูกขังใต้น้ำหรือใต้ปรอท (ใช้บอยล์ T คงที่):**\n\n- **หลอดทดลองหรือระฆังดำน้ำ (diving bell) คว่ำกดลงในน้ำ:** อากาศข้างในถูกบีบจนความดันเท่ากับความดันน้ำที่ระดับผิวน้ำในหลอด `P₂ = P_atm + ρgh` (h วัดจากผิวทะเลสาบถึงผิวน้ำในหลอด) และ `P_atm·V₁ = P₂·V₂` ถ้าหลอดหน้าตัดสม่ำเสมอ ปริมาตรแปรตามความยาวคอลัมน์อากาศ เช่น น้ำเข้า 1/4 ของหลอด อากาศเหลือ 3/4 → `P₂ = (4/3)P_atm`\n- **อากาศที่ถูกขังใต้คอลัมน์ปรอทยาว h ในหลอดแคบปลายบนเปิด:** `P_{อากาศ} = P_atm + h` (คิดเป็น cmHg หรือ mmHg ได้เลย) ถ้าเอียงหลอดทำมุม θ กับแนวดิ่ง ความสูงแนวดิ่งของปรอทเหลือ `h cos θ` ความดันอากาศจึงลดลง คอลัมน์อากาศยาวขึ้นตามบอยล์',
        en: 'When a fixed amount of gas goes from (P₁, V₁, T₁) to (P₂, V₂, T₂), use the **combined gas law** `P₁V₁/T₁ = P₂V₂/T₂` and cancel whatever stays constant. A routine that does not slip:\n\n1. Make a table of state 1 and state 2.\n2. **Convert every temperature to kelvin.**\n3. **Convert gauge pressure to absolute** (add the atmosphere); if a gauge reading is asked for, subtract the atmosphere at the end.\n4. Write it as ratios, e.g. `V₂ = V₁ × (P₁/P₂) × (T₂/T₁)`, and sanity-check: more pressure must mean less volume; hotter must mean more volume.\n\nOther types you will meet: density at a new P and T, `P₁/(ρ₁T₁) = P₂/(ρ₂T₂)` · a bubble rising through water (`P = P_atm + ρgh`) · a tank with a pressure limit, find the highest safe temperature · two gases in the same tank at the same V and T, `n₁/n₂ = P₁/P₂`, then masses from `m = nM`.\n\n**Air trapped under water or under mercury (Boyle, constant T):**\n\n- **A test tube or diving bell pushed open end down into water:** the trapped air is squeezed until its pressure equals the water pressure at the water level inside, `P₂ = P_atm + ρgh` (h measured from the lake surface down to the water level in the tube), and `P_atm·V₁ = P₂·V₂`. For a uniform tube the volume goes as the length of the air column: if water fills 1/4 of the tube, the air has 3/4 left → `P₂ = (4/3)P_atm`.\n- **Air trapped below a mercury column of length h in a narrow tube open at the top:** `P_air = P_atm + h` (work in cmHg or mmHg directly). Tilt the tube at θ to the vertical and the mercury’s vertical height becomes `h cos θ`, so the air pressure falls and, by Boyle, the air column gets longer.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎรวมของแก๊ส (n คงที่)', en: 'Combined gas law (n constant)' },
      expr: 'P₁V₁ / T₁ = P₂V₂ / T₂\nρ₂ = ρ₁ · (P₂/P₁) · (T₁/T₂)',
      vars: [
        { sym: 'T', meaning: { th: 'เคลวิน (K = °C + 273)', en: 'kelvin (K = °C + 273)' } },
        { sym: 'P', meaning: { th: 'ความดันสัมบูรณ์ (หน่วยใดก็ได้ ถ้าเหมือนกันทั้งสองข้าง)', en: 'absolute pressure (any unit, if the same on both sides)' } },
      ],
    },

    {
      kind: 'example',
      q: {
        th: 'ลูกโป่งมีปริมาตร 2 L ที่ 27 °C ถ้าความดันคงที่แล้วทำให้ร้อนเป็น 127 °C ปริมาตรใหม่เท่าใด',
        en: 'A balloon holds 2 L at 27 °C. At constant pressure it is heated to 127 °C. What is its new volume?',
      },
      choices: ['9.4 L', '1.5 L', '2.67 L', '4 L', NONE],
      answer: 2,
      steps: [
        { th: 'โจทย์แบบข้อสอบ 2025: ความดันคงที่ใช้กฎของชาร์ลส์ แปลงเป็นเคลวินก่อน: 27 °C = 300 K, 127 °C = 400 K', en: 'A 2025-paper type: constant pressure means Charles’ law. Kelvin first: 27 °C = 300 K, 127 °C = 400 K.' },
        { th: '`V₂ = V₁ × T₂/T₁ = 2 × 400/300 ≈ 2.67 L` ตอบ C', en: '`V₂ = V₁ × T₂/T₁ = 2 × 400/300 ≈ 2.67 L`. Answer C.' },
        { th: '9.4 L มาจากใช้ °C (2 × 127/27) ซึ่งผิด 1.5 L กลับอัตราส่วน และ 4 L คือคิดว่าร้อนขึ้น 100 องศาแล้วปริมาตรเป็น 2 เท่า', en: '9.4 L comes from using °C (2 × 127/27), which is wrong; 1.5 L flips the ratio; 4 L assumes "100 degrees hotter" doubles the volume.' },
      ],
      calc: { got: () => (2 * (127 + 273)) / (27 + 273), want: 2.67, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ยางล้อหลักของเครื่องบินเติมไนโตรเจน เกจอ่าน 1,300 kPa ที่ 15 °C บนลานจอด หลังเบรกแรงแก๊สในยางร้อนถึง 75 °C (ปริมาตรยางคงที่ ความดันบรรยากาศ 100 kPa) เกจจะอ่านเท่าใด',
        en: 'An aircraft main-gear tyre filled with nitrogen reads 1,300 kPa on its gauge at 15 °C on the ramp. After heavy braking the gas reaches 75 °C. (Tyre volume constant; atmospheric pressure 100 kPa.) What will the gauge read?',
      },
      choices: ['1,571 kPa', '1,592 kPa', '6,500 kPa', '1,692 kPa', NONE],
      answer: 1,
      steps: [
        { th: 'ปริมาตรคงที่ → เกย์-ลูสแซก ต้องใช้ความดันสัมบูรณ์: `P₁ = 1300 + 100 = 1400 kPa`, `T₁ = 288 K`, `T₂ = 348 K`', en: 'Constant volume → Gay-Lussac, with absolute pressure: `P₁ = 1300 + 100 = 1400 kPa`, `T₁ = 288 K`, `T₂ = 348 K`.' },
        { th: '`P₂ = 1400 × 348/288 ≈ 1692 kPa` (สัมบูรณ์) → เกจ = `1692 − 100 ≈ 1,592 kPa` ตอบ B', en: '`P₂ = 1400 × 348/288 ≈ 1692 kPa` (absolute) → gauge = `1692 − 100 ≈ 1,592 kPa`. Answer B.' },
        { th: '1,571 kPa ใช้ความดันเกจในอัตราส่วนโดยตรง 1,692 kPa ลืมลบบรรยากาศกลับ 6,500 kPa ใช้ °C (1300 × 75/15)', en: '1,571 kPa puts the gauge pressure straight into the ratio; 1,692 kPa forgets to subtract the atmosphere at the end; 6,500 kPa uses °C (1300 × 75/15).' },
      ],
      calc: { got: () => ((1300 + 100) * (75 + 273)) / (15 + 273) - 100, want: 1592, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ถังออกซิเจนฉุกเฉินปริมาตร 10.0 L มีความดันสัมบูรณ์ 1.50×10⁷ Pa ที่ 27 °C ในถังมีออกซิเจนกี่กิโลกรัม (M ของ O₂ = 32 g/mol, R = 8.314 J/(mol·K))',
        en: 'A 10.0 L emergency oxygen cylinder is at an absolute pressure of 1.50×10⁷ Pa at 27 °C. What mass of oxygen does it hold? (M of O₂ = 32 g/mol, R = 8.314 J/(mol·K))',
      },
      choices: ['21.4 kg', '1.92 g', '60.1 kg', '1.92 kg', NONE],
      answer: 3,
      steps: [
        { th: 'หน่วย SI: `V = 10.0 L = 0.0100 m³`, `T = 27 + 273 = 300 K`', en: 'SI units: `V = 10.0 L = 0.0100 m³`, `T = 27 + 273 = 300 K`.' },
        { th: '`n = PV/(RT) = (1.50×10⁷ × 0.0100)/(8.314 × 300) = 150,000/2494 ≈ 60.1 mol`', en: '`n = PV/(RT) = (1.50×10⁷ × 0.0100)/(8.314 × 300) = 150,000/2494 ≈ 60.1 mol`.' },
        { th: '`m = nM = 60.1 × 32 g = 1924 g ≈ 1.92 kg` ตอบ D (21.4 kg ใช้ T = 27 แทน 300 K, 60.1 คือจำนวนโมลไม่ใช่มวล, 1.92 g แปลงหน่วยผิด)', en: '`m = nM = 60.1 × 32 g = 1924 g ≈ 1.92 kg`. Answer D. (21.4 kg uses T = 27 instead of 300 K; 60.1 is the number of moles, not a mass; 1.92 g slips the unit.)' },
      ],
      calc: { got: () => (((1.5e7 * 0.01) / (8.314 * 300)) * 32) / 1000, want: 1.92, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ขวดน้ำพลาสติกปิดสนิทบรรจุอากาศ 0.50 L ขณะห้องโดยสารมีความดัน 75 kPa และ 22 °C หลังลงจอด ความดัน 101 kPa และ 30 °C อากาศในขวดมีปริมาตรเท่าใด (ขวดยุบได้อิสระ)',
        en: 'A sealed plastic bottle holds 0.50 L of air when the cabin is at 75 kPa and 22 °C. After landing the pressure is 101 kPa and the temperature 30 °C. What is the volume of the air in the bottle? (The bottle squashes freely.)',
      },
      choices: ['0.381 L', '0.371 L', '0.692 L', '0.506 L', NONE],
      answer: 0,
      steps: [
        { th: '`T₁ = 295 K`, `T₂ = 303 K` ใช้กฎรวม: `V₂ = V₁ × (P₁/P₂) × (T₂/T₁)`', en: '`T₁ = 295 K`, `T₂ = 303 K`. Combined law: `V₂ = V₁ × (P₁/P₂) × (T₂/T₁)`.' },
        { th: '`V₂ = 0.50 × (75/101) × (303/295) = 0.50 × 0.7426 × 1.0271 ≈ 0.381 L` ตอบ A ขวดยุบเพราะความดันข้างนอกมากขึ้น', en: '`V₂ = 0.50 × (75/101) × (303/295) = 0.50 × 0.7426 × 1.0271 ≈ 0.381 L`. Answer A. The bottle crumples because the outside pressure rose.' },
        { th: '0.371 L ลืมผลของอุณหภูมิ 0.692 L กลับอัตราส่วนความดัน 0.506 L ใช้ °C ในอัตราส่วนอุณหภูมิ', en: '0.371 L ignores the temperature change; 0.692 L flips the pressure ratio; 0.506 L puts °C into the temperature ratio.' },
      ],
      calc: { got: () => 0.5 * (75 / 101) * ((30 + 273) / (22 + 273)), want: 0.381, tol: 0.0005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ที่ความสูงห้องโดยสาร (cabin altitude) 8,000 ft ความดันอากาศ 75 kPa อากาศมีออกซิเจน 21% โดยจำนวนโมล ความดันย่อยของออกซิเจนเท่าใด',
        en: 'At a cabin altitude of 8,000 ft the air pressure is 75 kPa. Air is 21% oxygen by moles. What is the partial pressure of oxygen?',
      },
      choices: ['21.21 kPa', '59.25 kPa', '15.75 kPa', '75.00 kPa', NONE],
      answer: 2,
      steps: [
        { th: 'กฎของดาลตัน: ความดันย่อย = เศษส่วนโมล × ความดันรวม `P_{O₂} = 0.21 × 75 = 15.75 kPa` ตอบ C', en: 'Dalton: partial pressure = mole fraction × total pressure, `P_{O₂} = 0.21 × 75 = 15.75 kPa`. Answer C.' },
        { th: '21.21 kPa คือค่าที่ระดับน้ำทะเล (0.21 × 101) 59.25 kPa คือความดันย่อยของแก๊สส่วนที่เหลือ (0.79 × 75) และ 75.00 kPa คือความดันรวม สัดส่วน 21% ไม่เปลี่ยนตามความสูง แต่ความดันย่อยลด นี่คือสาเหตุของภาวะขาดออกซิเจน', en: '21.21 kPa is the sea-level value (0.21 × 101); 59.25 kPa is the partial pressure of the rest (0.79 × 75); 75.00 kPa is the total. The 21% does not change with height, but the partial pressure does: the cause of hypoxia.' },
      ],
      calc: { got: () => 0.21 * 75, want: 15.75, tol: 1e-6 },
    },

    {
      kind: 'check',
      q: { th: 'ศูนย์สัมบูรณ์มีค่ากี่องศาเซลเซียส', en: 'What is absolute zero in degrees Celsius?' },
      choices: ['0 °C', '−100 °C', '−273.15 °C', '−459.67 °C'],
      answer: 2,
      why: { th: '`0 K = −273.15 °C` (−459.67 คือค่าในหน่วยฟาเรนไฮต์ ไม่ใช่เซลเซียส)', en: '`0 K = −273.15 °C`. (−459.67 is the Fahrenheit value, not Celsius.)' },
      calc: { got: () => 0 - 273.15, want: -273.15, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'แก๊สที่ 101 kPa ถูกอัดช้า ๆ ที่อุณหภูมิคงที่จนปริมาตรเหลือครึ่งหนึ่ง ความดันใหม่เท่าใด', en: 'A gas at 101 kPa is compressed slowly at constant temperature to half its volume. What is the new pressure?' },
      choices: ['50.5 kPa', '202 kPa', '101 kPa', '404 kPa'],
      answer: 1,
      why: { th: 'บอยล์ `P₁V₁ = P₂V₂` → `P₂ = 101 × (V/(V/2)) = 202 kPa` ปริมาตรครึ่ง ความดันสองเท่า', en: 'Boyle, `P₁V₁ = P₂V₂` → `P₂ = 101 × (V/(V/2)) = 202 kPa`. Half the volume, twice the pressure.' },
      calc: { got: () => 101 * 2, want: 202 },
    },
    {
      kind: 'check',
      q: { th: 'แก๊สในกระบอกสูบที่ความดันคงที่ร้อนขึ้นจาก 20 °C เป็น 40 °C ปริมาตรเพิ่มขึ้นประมาณเท่าใด', en: 'Gas in a cylinder at constant pressure is warmed from 20 °C to 40 °C. By about how much does its volume increase?' },
      choices: ['100%', '20%', '50%', '6.8%'],
      answer: 3,
      why: { th: '`V₂/V₁ = 313/293 = 1.068` เพิ่ม 6.8% ไม่ใช่ 2 เท่า เพราะอุณหภูมิต้องวัดจากศูนย์สัมบูรณ์', en: '`V₂/V₁ = 313/293 = 1.068`: 6.8% more, not double, because temperature counts from absolute zero.' },
      calc: { got: () => ((40 + 273) / (20 + 273) - 1) * 100, want: 6.8, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'ออกซิเจน 8.0 g (M = 32 g/mol) ที่ STP มีปริมาตรเท่าใด', en: 'What volume does 8.0 g of oxygen (M = 32 g/mol) occupy at STP?' },
      choices: ['5.6 L', '179 L', '22.4 L', '11.2 L'],
      answer: 0,
      why: { th: '`n = 8.0/32 = 0.25 mol` → `V = 0.25 × 22.4 = 5.6 L` (179 L คือคูณ 8 × 22.4 โดยไม่หารด้วย M)', en: '`n = 8.0/32 = 0.25 mol` → `V = 0.25 × 22.4 = 5.6 L`. (179 L multiplies 8 × 22.4 without dividing by M.)' },
      calc: { got: () => (8 / 32) * 22.4, want: 5.6, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ยางแบนที่เกจวัดลมอ่านได้ 0 อากาศในยางมีความดันสัมบูรณ์เท่าใดโดยประมาณ', en: 'A flat tyre’s pressure gauge reads 0. Roughly what is the absolute pressure of the air inside?' },
      choices: [
        { th: '0 Pa (สุญญากาศ)', en: '0 Pa (a vacuum)' },
        { th: 'ครึ่งหนึ่งของบรรยากาศ', en: 'Half an atmosphere' },
        { th: 'ประมาณ 1 atm (≈ 101 kPa)', en: 'About 1 atm (≈ 101 kPa)' },
        { th: '2 atm', en: '2 atm' },
      ],
      answer: 2,
      why: { th: 'เกจอ่านส่วนที่เกินบรรยากาศ `P_{สัมบูรณ์} = P_{เกจ} + P_{บรรยากาศ} = 0 + 101 kPa` ในกฎของแก๊สต้องใช้ค่าสัมบูรณ์นี้', en: 'A gauge reads the excess over the atmosphere: `P_abs = P_gauge + P_atm = 0 + 101 kPa`. Gas laws need this absolute value.' },
    },
    {
      kind: 'check',
      q: { th: 'อากาศมีความหนาแน่น 1.225 kg/m³ ที่ 15 °C และ 101.3 kPa ที่สนามบินแห่งหนึ่งอากาศ 35 °C และ 95.0 kPa ความหนาแน่นอากาศเท่าใด', en: 'Air has density 1.225 kg/m³ at 15 °C and 101.3 kPa. At an airport where it is 35 °C and 95.0 kPa, what is the air density?' },
      choices: ['0.49 kg/m³', '1.07 kg/m³', '1.40 kg/m³', '1.23 kg/m³'],
      answer: 1,
      why: { th: '`ρ₂ = ρ₁ (P₂/P₁)(T₁/T₂) = 1.225 × (95.0/101.3) × (288/308) ≈ 1.07 kg/m³` อากาศบางลง (density altitude สูง) ทางวิ่งที่ต้องใช้ยาวขึ้น (0.49 ใช้ °C ในอัตราส่วน)', en: '`ρ₂ = ρ₁ (P₂/P₁)(T₁/T₂) = 1.225 × (95.0/101.3) × (288/308) ≈ 1.07 kg/m³`. Thinner air (high density altitude): a longer take-off run. (0.49 puts °C into the ratio.)' },
      calc: { got: () => 1.225 * (95 / 101.3) * ((15 + 273) / (35 + 273)), want: 1.07, tol: 0.005 },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกเตือน: โจทย์กฎของแก๊สผิดเพราะสองเรื่องเกือบทุกครั้ง\n\n- **ไม่แปลงเป็นเคลวิน** (บวก 273 ก่อนทำอะไรทั้งหมด)\n- **ใช้ความดันเกจแทนความดันสัมบูรณ์** (บวกบรรยากาศก่อน ลบออกตอนจบถ้าถามค่าเกจ)\n\nอีกข้อ: ตรวจคำตอบด้วยสามัญสำนึก ร้อนขึ้น → V หรือ P ต้องเพิ่ม อัดแน่นขึ้น → V ต้องลด ถ้าตัวเลขสวนทาง แปลว่ากลับอัตราส่วน ที่ STP ใช้ 22.4 L/mol ได้ทันที',
        en: 'Captain Hoot’s warning: gas-law answers go wrong for two reasons, nearly every time.\n\n- **Not converting to kelvin** (add 273 before anything else).\n- **Using gauge pressure instead of absolute** (add the atmosphere first; subtract it at the end if a gauge reading is asked).\n\nAnd sanity-check: hotter → V or P must rise; squeezed → V must fall. If your number goes the other way, you flipped a ratio. At STP, 22.4 L/mol is instant.',
      },
    },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'กฎของแก๊สกับความสูงในการบิน (ข้อสอบ 2025)', en: 'Gas laws and altitude in flight (2025 paper)' } },
    { kind: 'see', to: 'tang/physics/fluids-static', label: { th: 'ทบทวน: ความดันในของไหล ρgh และบรรยากาศ', en: 'Review: fluid pressure ρgh and the atmosphere' } },
    { kind: 'see', to: 'tang/physics/kinetic-theory', label: { th: 'ต่อด้วย: ทฤษฎีจลน์ของแก๊ส', en: 'Next up: kinetic theory' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'แก๊สจริงทำตัวใกล้เคียงแก๊สอุดมคติที่สุดในสภาวะใด', en: 'Under which conditions does a real gas behave most like an ideal gas?' },
      choices: [
        { th: 'อุณหภูมิต่ำ ความดันสูง', en: 'Low temperature, high pressure' },
        { th: 'อุณหภูมิต่ำ ความดันต่ำ', en: 'Low temperature, low pressure' },
        { th: 'อุณหภูมิสูง ความดันต่ำ', en: 'High temperature, low pressure' },
        { th: 'อุณหภูมิสูง ความดันสูง', en: 'High temperature, high pressure' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'อุณหภูมิสูงและความดันต่ำ โมเลกุลอยู่ห่างกัน แรงระหว่างโมเลกุลและขนาดโมเลกุลไม่มีผล และอยู่ไกลจากจุดควบแน่น', en: 'At high temperature and low pressure the molecules are far apart, so their forces and size do not matter, and the gas is far from condensing.' },
      lesson: 'tang/physics/gas-laws',
    },
    {
      id: 'q2',
      q: { th: 'แก๊ส 3.0 L ที่ 27 °C ร้อนขึ้นเป็น 327 °C ที่ความดันคงที่ ปริมาตรใหม่เท่าใด', en: '3.0 L of gas at 27 °C is heated to 327 °C at constant pressure. What is the new volume?' },
      choices: ['6.0 L', '36 L', '1.5 L', '3.0 L', NONE],
      answer: 0,
      explain: { th: '`T₁ = 300 K`, `T₂ = 600 K` → `V₂ = 3.0 × 600/300 = 6.0 L` (36 L ใช้ °C: 3 × 327/27, 1.5 L กลับอัตราส่วน)', en: '`T₁ = 300 K`, `T₂ = 600 K` → `V₂ = 3.0 × 600/300 = 6.0 L`. (36 L uses °C, 3 × 327/27; 1.5 L flips the ratio.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => (3 * (327 + 273)) / (27 + 273), want: 6 },
    },
    {
      id: 'q3',
      q: { th: 'กระป๋องปิดสนิทมีแก๊สที่ 27 °C ต้องให้ร้อนถึงกี่องศาเซลเซียส ความดันจึงเป็น 2 เท่า', en: 'A sealed can holds gas at 27 °C. To what Celsius temperature must it be heated for the pressure to double?' },
      choices: ['54 °C', '600 °C', '327 °C', '573 °C', NONE],
      answer: 2,
      explain: { th: 'ปริมาตรคงที่ P ∝ T(K): ต้องการ `T₂ = 2 × 300 = 600 K = 327 °C` (54 °C คือคูณ °C ด้วย 2 ซึ่งผิด 600 °C ลืมแปลง K กลับ)', en: 'At constant volume P ∝ T(K): need `T₂ = 2 × 300 = 600 K = 327 °C`. (54 °C doubles the Celsius number, which is wrong; 600 °C forgets to convert back from K.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => 2 * (27 + 273) - 273, want: 327 },
    },
    {
      id: 'q4',
      q: { th: 'แก๊ส 6.0 L ที่ความดันสัมบูรณ์ 100 kPa ถูกอัดที่อุณหภูมิคงที่จนความดันสัมบูรณ์ 150 kPa ปริมาตรใหม่เท่าใด', en: '6.0 L of gas at 100 kPa absolute is compressed at constant temperature to 150 kPa absolute. What is the new volume?' },
      choices: ['9.0 L', '6.0 L', '2.5 L', '4.0 L', NONE],
      answer: 3,
      explain: { th: 'บอยล์ `V₂ = V₁P₁/P₂ = 6.0 × 100/150 = 4.0 L` (9.0 L กลับอัตราส่วน ความดันเพิ่มปริมาตรต้องลด)', en: 'Boyle: `V₂ = V₁P₁/P₂ = 6.0 × 100/150 = 4.0 L`. (9.0 L flips the ratio; more pressure must mean less volume.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => (6 * 100) / 150, want: 4 },
    },
    {
      id: 'q5',
      q: { th: 'ไนโตรเจน (M = 28 g/mol) ที่ 100 kPa และ 27 °C มีความหนาแน่นเท่าใด (R = 8.314 J/(mol·K))', en: 'What is the density of nitrogen (M = 28 g/mol) at 100 kPa and 27 °C? (R = 8.314 J/(mol·K))' },
      choices: ['1.12 kg/m³', '1123 kg/m³', '12.5 kg/m³', '0.0112 kg/m³', NONE],
      answer: 0,
      explain: { th: '`ρ = PM/(RT) = (1.00×10⁵ × 0.028)/(8.314 × 300) ≈ 1.12 kg/m³` (M ต้องเป็น kg/mol ถ้าใส่ 28 จะได้ 1123, 12.5 ใช้ T = 27)', en: '`ρ = PM/(RT) = (1.00×10⁵ × 0.028)/(8.314 × 300) ≈ 1.12 kg/m³`. (M must be in kg/mol; putting in 28 gives 1123; 12.5 uses T = 27.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => (1e5 * 0.028) / (8.314 * 300), want: 1.12, tol: 0.005 },
    },
    {
      id: 'q6',
      q: { th: 'เกจของถังแก๊สอ่าน 400 kPa ที่ 17 °C ถังตากแดดจนแก๊สร้อน 47 °C เกจจะอ่านเท่าใด (บรรยากาศ 100 kPa ปริมาตรคงที่)', en: 'A gas tank’s gauge reads 400 kPa at 17 °C. In the sun the gas reaches 47 °C. What does the gauge read now? (Atmosphere 100 kPa; volume constant.)' },
      choices: ['441 kPa', '552 kPa', '1,106 kPa', '452 kPa', NONE],
      answer: 3,
      explain: { th: 'สัมบูรณ์ `P₁ = 500 kPa` → `P₂ = 500 × 320/290 ≈ 552 kPa` → เกจ = `552 − 100 = 452 kPa` (441 ใช้ค่าเกจในอัตราส่วน 552 ลืมลบบรรยากาศ 1,106 ใช้ °C)', en: 'Absolute `P₁ = 500 kPa` → `P₂ = 500 × 320/290 ≈ 552 kPa` → gauge = `552 − 100 = 452 kPa`. (441 uses gauge in the ratio; 552 forgets to subtract the atmosphere; 1,106 uses °C.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => (500 * (47 + 273)) / (17 + 273) - 100, want: 452, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'ถัง A ขนาด 2.0 L มีฮีเลียมความดันสัมบูรณ์ 300 kPa ถัง B ขนาด 3.0 L มีอาร์กอนความดันสัมบูรณ์ 600 kPa เปิดวาล์วเชื่อมกันที่อุณหภูมิคงที่ ความดันสัมบูรณ์สุดท้ายเท่าใด', en: 'Flask A (2.0 L) holds helium at 300 kPa absolute; flask B (3.0 L) holds argon at 600 kPa absolute. The valve between them is opened at constant temperature. What is the final absolute pressure?' },
      choices: ['480 kPa', '900 kPa', '450 kPa', '420 kPa', NONE],
      answer: 0,
      explain: { th: 'แต่ละแก๊สขยายเต็ม 5.0 L: `P_He = 300 × 2/5 = 120 kPa`, `P_Ar = 600 × 3/5 = 360 kPa` ดาลตัน: `120 + 360 = 480 kPa` (450 คือเฉลี่ยความดันโดยไม่ถ่วงปริมาตร 420 สลับปริมาตร)', en: 'Each gas spreads through 5.0 L: `P_He = 300 × 2/5 = 120 kPa`, `P_Ar = 600 × 3/5 = 360 kPa`. Dalton: `120 + 360 = 480 kPa`. (450 averages without weighting by volume; 420 swaps the volumes.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => (300 * 2 + 600 * 3) / (2 + 3), want: 480 },
    },
    {
      id: 'q8',
      q: { th: 'แก๊ส 2.0 g มีปริมาตร 1.25 L ที่ 100 kPa และ 27 °C มวลโมเลกุลของแก๊สเท่าใด (R = 8.314 J/(mol·K))', en: '2.0 g of a gas occupies 1.25 L at 100 kPa and 27 °C. What is its molecular mass? (R = 8.314 J/(mol·K))' },
      choices: ['3.6 g/mol', '0.040 g/mol', '39.9 g/mol', '16.0 g/mol', NONE],
      answer: 2,
      explain: { th: '`M = mRT/(PV) = (0.0020 × 8.314 × 300)/(1.00×10⁵ × 1.25×10⁻³) = 0.0399 kg/mol = 39.9 g/mol` (อาร์กอน) (3.6 ใช้ T = 27, 0.040 คือลืมแปลง kg/mol เป็น g/mol)', en: '`M = mRT/(PV) = (0.0020 × 8.314 × 300)/(1.00×10⁵ × 1.25×10⁻³) = 0.0399 kg/mol = 39.9 g/mol` (argon). (3.6 uses T = 27; 0.040 forgets to turn kg/mol into g/mol.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => ((0.002 * 8.314 * 300) / (1e5 * 1.25e-3)) * 1000, want: 39.9, tol: 0.05 },
    },
    {
      id: 'q9',
      q: { th: 'นักดำน้ำที่ความลึก 20 m ในน้ำจืดปล่อยฟองอากาศ 2.0 cm³ ที่ 8 °C ฟองลอยถึงผิวน้ำที่ 25 °C มีปริมาตรเท่าใด (ρ = 1000 kg/m³, g = 9.8 m/s², ความดันบรรยากาศ 101 kPa)', en: 'A diver 20 m deep in fresh water releases a 2.0 cm³ bubble at 8 °C. It reaches the surface, where the water is 25 °C. What is its volume there? (ρ = 1000 kg/m³, g = 9.8 m/s², atmosphere 101 kPa)' },
      choices: ['5.9 cm³', '4.1 cm³', '0.64 cm³', '6.2 cm³', NONE],
      answer: 3,
      explain: { th: '`P₁ = 101 + 1000 × 9.8 × 20/1000 = 297 kPa` → `V₂ = 2.0 × (297/101) × (298/281) ≈ 6.2 cm³` (5.9 ไม่คิดอุณหภูมิ 4.1 ลืมบวกบรรยากาศที่ก้นน้ำ 0.64 กลับอัตราส่วน)', en: '`P₁ = 101 + 1000 × 9.8 × 20/1000 = 297 kPa` → `V₂ = 2.0 × (297/101) × (298/281) ≈ 6.2 cm³`. (5.9 ignores the temperature; 4.1 forgets the atmosphere at depth; 0.64 flips the ratios.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => 2 * ((101 + (1000 * g * 20) / 1000) / 101) * ((25 + 273) / (8 + 273)), want: 6.2, tol: 0.05 },
    },
    {
      id: 'q10',
      q: { th: 'ทำไมเส้นกราฟปริมาตรกับอุณหภูมิ (°C) ของแก๊สที่ความดันคงที่ทุกชนิดจึงตัดแกนอุณหภูมิที่จุดเดียวกัน', en: 'Why do the volume–temperature (°C) lines of every gas at constant pressure meet the temperature axis at the same point?' },
      choices: [
        { th: 'เพราะทุกแก๊สกลายเป็นของเหลวที่ 0 °C', en: 'Because every gas liquefies at 0 °C' },
        { th: 'เพราะ V ∝ T เมื่อวัด T จากศูนย์สัมบูรณ์ −273.15 °C', en: 'Because V ∝ T when T is measured from absolute zero, −273.15 °C' },
        { th: 'เพราะทุกแก๊สมีมวลโมเลกุลเท่ากัน', en: 'Because every gas has the same molecular mass' },
        { th: 'เป็นความบังเอิญของการทดลอง', en: 'It is an experimental coincidence' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'กฎของชาร์ลส์ V/T คงที่เมื่อ T เป็นเคลวิน เส้นทุกเส้นจึงชี้ไปที่ V = 0 ที่ 0 K = −273.15 °C (ศูนย์สัมบูรณ์)', en: 'Charles’ law: V/T is constant with T in kelvin, so every line points to V = 0 at 0 K = −273.15 °C (absolute zero).' },
      lesson: 'tang/physics/gas-laws',
    },
    {
      id: 'q11',
      q: { th: 'แก๊สในภาชนะปิดที่ 10 °C ร้อนขึ้นเป็น 20 °C ความดันเปลี่ยนอย่างไร', en: 'Gas in a sealed rigid container at 10 °C is warmed to 20 °C. How does its pressure change?' },
      choices: [
        { th: 'เพิ่มเป็น 2 เท่า', en: 'It doubles' },
        { th: 'เพิ่มประมาณ 10%', en: 'It rises by about 10%' },
        { th: 'ไม่เปลี่ยน', en: 'It does not change' },
        { th: 'เพิ่มประมาณ 3.5%', en: 'It rises by about 3.5%' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`P₂/P₁ = 293/283 = 1.035` เพิ่มราว 3.5% การเพิ่มตัวเลข °C เป็นสองเท่าไม่ได้ทำให้อุณหภูมิสัมบูรณ์เป็นสองเท่า', en: '`P₂/P₁ = 293/283 = 1.035`, about 3.5% more. Doubling the Celsius number does not double the absolute temperature.' },
      lesson: 'tang/physics/gas-laws',
    },
    {
      id: 'q12',
      q: { th: 'แก๊สอุดมคติ 2.0 mol ที่ 0 °C และ 1 atm มีปริมาตรเท่าใด', en: 'What volume do 2.0 mol of ideal gas occupy at 0 °C and 1 atm?' },
      choices: ['22.4 L', '11.2 L', '44.8 L', '2.0 L', NONE],
      answer: 2,
      explain: { th: 'นี่คือ STP: `V = 2.0 × 22.4 = 44.8 L` ไม่ขึ้นกับชนิดของแก๊ส', en: 'This is STP: `V = 2.0 × 22.4 = 44.8 L`, whatever the gas.' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => 2 * 22.4, want: 44.8, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'ถังใบหนึ่งทนความดันสัมบูรณ์ได้สูงสุด 500 kPa บรรจุแก๊สที่ 400 kPa (สัมบูรณ์) และ 20 °C อุณหภูมิสูงสุดที่ปลอดภัยคือเท่าใด', en: 'A tank can stand at most 500 kPa absolute. It holds gas at 400 kPa (absolute) and 20 °C. What is the highest safe temperature?' },
      choices: ['25 °C', '93 °C', '366 °C', '73 °C', NONE],
      answer: 1,
      explain: { th: '`T₂ = T₁ × P₂/P₁ = 293 × 500/400 = 366 K = 93 °C` (25 °C ใช้ °C ในอัตราส่วน 366 °C ลืมแปลงกลับ)', en: '`T₂ = T₁ × P₂/P₁ = 293 × 500/400 = 366 K = 93 °C`. (25 °C uses °C in the ratio; 366 °C forgets to convert back.)' },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => ((20 + 273) * 500) / 400 - 273, want: 93, tol: 0.5 },
    },
    {
      id: 'q14',
      q: {
        th: 'ถังไนโตรเจนปริมาตร 40.0 L เกจอ่าน 1.90 MPa ที่ 17 °C ความดันบรรยากาศ 0.10 MPa ในถังมีไนโตรเจนกี่กิโลกรัม (M = 28 kg/kmol, R = 8314 J/(kmol·K))',
        en: 'A 40.0 L nitrogen cylinder’s gauge reads 1.90 MPa at 17 °C; atmospheric pressure is 0.10 MPa. What mass of nitrogen is in it? (M = 28 kg/kmol, R = 8314 J/(kmol·K))',
      },
      choices: ['0.883 kg', '0.929 kg', '15.8 kg', '929 kg', NONE],
      answer: 1,
      explain: {
        th: 'ความดันสัมบูรณ์ `P = 1.90 + 0.10 = 2.00 MPa`, `V = 0.0400 m³`, `T = 290 K` → `m = PVM/(RT) = (2.00×10⁶ × 0.0400 × 28)/(8314 × 290) ≈ 0.929 kg` ใช้ M เป็น kg/kmol คู่กับ R = 8314 J/(kmol·K) ได้ kg ทันที (0.883 kg ใช้ความดันเกจ, 15.8 kg ใช้ T = 17, 929 kg ใช้ R = 8.314 คู่กับ M เป็น kg/kmol ซึ่งหน่วยไม่เข้ากัน)',
        en: 'Absolute pressure `P = 1.90 + 0.10 = 2.00 MPa`, `V = 0.0400 m³`, `T = 290 K` → `m = PVM/(RT) = (2.00×10⁶ × 0.0400 × 28)/(8314 × 290) ≈ 0.929 kg`. M in kg/kmol with R = 8314 J/(kmol·K) gives kg directly. (0.883 kg uses the gauge pressure; 15.8 kg uses T = 17; 929 kg mixes R = 8.314 with M in kg/kmol, units that do not match.)',
      },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => ((1.9e6 + 0.1e6) * 0.04 * 28) / (8314 * (17 + 273)), want: 0.929, tol: 0.0005 },
    },
    {
      id: 'q15',
      q: {
        th: 'หลอดแก้วหน้าตัดสม่ำเสมอยาว 24 cm ปิดด้านบน ถูกคว่ำกดลงในทะเลสาบน้ำจืดจนน้ำเข้าไปเต็มหนึ่งในสี่ของหลอด ผิวน้ำในหลอดอยู่ลึกจากผิวทะเลสาบเท่าใด (P_atm = 100 kPa, ρ = 1000 kg/m³, g = 9.8 m/s², อุณหภูมิคงที่)',
        en: 'A uniform glass tube 24 cm long, closed at the top, is pushed open end down into a freshwater lake until water fills one quarter of the tube. How far below the lake surface is the water level inside the tube? (P_atm = 100 kPa, ρ = 1000 kg/m³, g = 9.8 m/s², constant temperature)',
      },
      choices: ['3.40 m', '2.55 m', '30.6 m', '0.34 m', NONE],
      answer: 0,
      explain: {
        th: 'อากาศเหลือ 3/4 ของความยาวเดิม บอยล์: `P₂ = 100 × 24/18 = 133.3 kPa` ความดันนี้เท่ากับความดันน้ำที่ระดับผิวน้ำในหลอด `P_atm + ρgh` → `h = (133.3 − 100)×10³/(1000 × 9.8) ≈ 3.40 m` (2.55 m คิดว่าความดันเพิ่ม 1/4 เป็น 125 kPa, 30.6 m ใช้ V₁/V₂ = 4 และ 0.34 m เลื่อนจุดทศนิยม)',
        en: 'The air keeps 3/4 of its length. Boyle: `P₂ = 100 × 24/18 = 133.3 kPa`, which equals the water pressure at the water level inside, `P_atm + ρgh` → `h = (133.3 − 100)×10³/(1000 × 9.8) ≈ 3.40 m`. (2.55 m assumes the pressure rises by 1/4, to 125 kPa; 30.6 m uses V₁/V₂ = 4; 0.34 m slips a decimal place.)',
      },
      lesson: 'tang/physics/gas-laws',
      calc: { got: () => ((100e3 * 24) / 18 - 100e3) / (1000 * g), want: 3.4, tol: 0.005 },
    },
  ],
};

// ─── Ch. 17 · Kinetic theory ─────────────────────────────────────────────────

const kineticTheory: Lesson = {
  id: 'kinetic-theory',
  title: { th: 'ทฤษฎีจลน์ของแก๊ส', en: 'Kinetic theory of gases' },
  summary: {
    th: 'แก๊สคืออนุภาคเล็ก ๆ ที่วิ่งชนกันแบบสุ่ม เลขอาโวกาโดร มวลของหนึ่งโมเลกุล m₀ = M/N_A พลังงานจลน์เฉลี่ย (3/2)k_{B}T อัตราเร็ว rms √(3RT/M) ความหมายของอุณหภูมิสัมบูรณ์ ความดันจากการชนผนัง P = ⅓ρv²_rms และระยะเสรีเฉลี่ย',
    en: 'A gas as tiny particles in random motion, Avogadro’s number, the mass of one molecule m₀ = M/N_A, the average kinetic energy (3/2)k_{B}T, the rms speed √(3RT/M), what absolute temperature means, pressure from wall collisions P = ⅓ρv²_rms, and the mean free path.',
  },
  minutes: 30,
  group: PHY.heat,
  ref: SCHAUM(17),
  covers: ['S17:kinetic-theory', 'S17:avogadro-s-number', 'S17:mass-of-a-molecule', 'S17:average-translational-kinetic-energy', 'S17:root-mean-square-speed', 'S17:absolute-temperature', 'S17:pressure', 'S17:mean-free-path'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Kinetic theory', th: 'ทฤษฎีจลน์' },
        { en: "Avogadro's number (N_A)", th: 'เลขอาโวกาโดร', note: { th: '6.022×10²³ ต่อโมล = 6.022×10²⁶ ต่อกิโลโมล', en: '6.022×10²³ per mol = 6.022×10²⁶ per kmol' } },
        { en: 'Mass of a molecule (m₀)', th: 'มวลของหนึ่งโมเลกุล' },
        { en: 'Average translational kinetic energy', th: 'พลังงานจลน์เฉลี่ยของการเลื่อนที่' },
        { en: "Boltzmann's constant (k_B)", th: 'ค่าคงที่ของโบลต์ซมันน์', note: { th: 'k_B = R/N_A = 1.38×10⁻²³ J/K', en: 'k_B = R/N_A = 1.38×10⁻²³ J/K' } },
        { en: 'Root-mean-square (rms) speed', th: 'อัตราเร็วรากที่สองของกำลังสองเฉลี่ย' },
        { en: 'Absolute temperature', th: 'อุณหภูมิสัมบูรณ์' },
        { en: 'Elastic collision', th: 'การชนแบบยืดหยุ่น' },
        { en: 'Mean free path', th: 'ระยะเสรีเฉลี่ย', note: { th: 'ระยะทางเฉลี่ยที่โมเลกุลวิ่งได้ระหว่างการชนสองครั้ง', en: 'average distance a molecule travels between collisions' } },
        { en: 'Number density (N/V)', th: 'ความหนาแน่นจำนวนโมเลกุล (ต่อ m³)' },
      ],
    },

    { kind: 'heading', text: { th: '1. ทฤษฎีจลน์ (Kinetic theory)', en: '1. The kinetic theory' } },
    {
      kind: 'text',
      body: {
        th: 'ทฤษฎีจลน์มองสสารว่าประกอบด้วยอนุภาค (โมเลกุลหรืออะตอม) ที่ **เคลื่อนที่ตลอดเวลา** ในแก๊สโมเลกุลวิ่งไปทุกทิศแบบสุ่ม มีอัตราเร็วกระจายตั้งแต่เกือบศูนย์จนสูงมาก แบบจำลองแก๊สอุดมคติตั้งสมมติฐานว่า:\n\n- โมเลกุลมีจำนวนมหาศาล และเคลื่อนที่แบบสุ่ม\n- ปริมาตรของตัวโมเลกุลเองเล็กมากเมื่อเทียบกับปริมาตรภาชนะ\n- ไม่มีแรงระหว่างโมเลกุล ยกเว้นตอนชน\n- การชนกันเองและชนผนังเป็นแบบ **ยืดหยุ่น** (พลังงานจลน์รวมไม่หาย)\n\nจากภาพง่าย ๆ นี้ เราอธิบายได้ว่าความดันคืออะไร (การชนผนัง) และอุณหภูมิคืออะไร (พลังงานจลน์เฉลี่ย) ซึ่งเป็นการเชื่อมกฎของแก๊สในบทที่ 16 เข้ากับกลศาสตร์ของนิวตัน',
        en: 'Kinetic theory pictures matter as particles (molecules or atoms) in **constant motion**. In a gas they fly in random directions, with speeds spread from nearly zero to very large. The ideal-gas model assumes:\n\n- a huge number of molecules moving at random;\n- the molecules’ own volume is tiny compared with the container;\n- no forces between molecules except during collisions;\n- collisions with each other and with the walls are **elastic** (no kinetic energy lost overall).\n\nFrom this simple picture we can explain what pressure is (molecules hitting the walls) and what temperature is (average kinetic energy), linking the gas laws of chapter 16 to Newton’s mechanics.',
      },
    },

    { kind: 'heading', text: { th: '2. เลขอาโวกาโดร (Avogadro’s number)', en: "2. Avogadro's number" } },
    {
      kind: 'text',
      body: {
        th: '**เลขอาโวกาโดร N_A** คือจำนวนอนุภาคในสาร 1 โมล มีค่าเท่ากันสำหรับทุกสาร: `N_A = 6.022×10²³ /mol` (หนังสือ Schaum เขียน 6.022×10²⁶ ต่อกิโลโมล) ดังนั้น H₂ 2 g และ O₂ 32 g ต่างมีโมเลกุล 6.022×10²³ ตัวเท่ากัน\n\nจำนวนอนุภาค `N = n × N_A = (m/M) × N_A` เช่น ไอน้ำ 9.0 g (M = 18 g/mol) = 0.50 mol = 3.01×10²³ โมเลกุล',
        en: '**Avogadro’s number N_A** is the number of particles in one mole, the same for every substance: `N_A = 6.022×10²³ /mol` (Schaum’s writes 6.022×10²⁶ per kilomole). So 2 g of H₂ and 32 g of O₂ hold the same 6.022×10²³ molecules.\n\nNumber of particles `N = n × N_A = (m/M) × N_A`. For example 9.0 g of water vapour (M = 18 g/mol) = 0.50 mol = 3.01×10²³ molecules.',
      },
    },
    { kind: 'formula', label: { th: 'จำนวนอนุภาค', en: 'Number of particles' }, expr: 'N = n · N_A = (m / M) · N_A\nN_A = 6.022×10²³ mol⁻¹', vars: [{ sym: 'n', meaning: { th: 'จำนวนโมล', en: 'number of moles' } }] },

    { kind: 'heading', text: { th: '3. มวลของหนึ่งโมเลกุล (Mass of a molecule)', en: '3. The mass of a molecule' } },
    {
      kind: 'text',
      body: {
        th: 'มวล M ของ 1 โมลมีอนุภาค N_A ตัว มวลของ 1 อนุภาคจึงเท่ากับ `m₀ = M/N_A` **ต้องใช้ M เป็น kg/mol** (หาร g/mol ด้วย 1000) จึงได้ m₀ เป็น kg เช่น O₂: `m₀ = 0.032/6.022×10²³ = 5.31×10⁻²⁶ kg` (ถ้าใช้แบบกิโลโมลของ Schaum: `M = 32 kg/kmol` หารด้วย `N_A = 6.022×10²⁶ /kmol` ได้ค่าเดียวกัน)\n\nกลับกัน ถ้าโจทย์ให้มวลรวม m (เช่น หยดปรอท ซึ่งหามวลจาก `m = ρV`) จำนวนอะตอม = m/m₀',
        en: 'A mass M (one mole) contains N_A particles, so one particle has mass `m₀ = M/N_A`. **Use M in kg/mol** (divide g/mol by 1000) to get m₀ in kg. For O₂: `m₀ = 0.032/6.022×10²³ = 5.31×10⁻²⁶ kg`. (Schaum’s kilomole way, `M = 32 kg/kmol` divided by `N_A = 6.022×10²⁶ /kmol`, gives the same.)\n\nThe other way round: given a total mass m (say a mercury droplet, mass from `m = ρV`), the number of atoms is m/m₀.',
      },
    },
    { kind: 'formula', label: { th: 'มวลของหนึ่งโมเลกุล', en: 'Mass of one molecule' }, expr: 'm₀ = M / N_A', vars: [{ sym: 'M', meaning: { th: 'มวลโมเลกุล (kg/mol) เช่น N₂ = 0.028', en: 'molecular mass (kg/mol), e.g. N₂ = 0.028' } }, { sym: 'm₀', meaning: { th: 'มวลหนึ่งโมเลกุล (kg)', en: 'mass of one molecule (kg)' } }] },

    { kind: 'heading', text: { th: '4. พลังงานจลน์เฉลี่ยของการเลื่อนที่ (Average translational KE)', en: '4. Average translational kinetic energy' } },
    {
      kind: 'text',
      body: {
        th: 'ผลลัพธ์สำคัญที่สุดของบท: พลังงานจลน์เฉลี่ยของการเลื่อนที่ต่อโมเลกุลหนึ่งตัว `(½m₀v²)_{เฉลี่ย} = (3/2)k_B T` โดย `k_B = R/N_A = 1.38×10⁻²³ J/K` คือ **ค่าคงที่ของโบลต์ซมันน์** (บางตำราเขียน k เฉย ๆ)\n\nสังเกตว่าสูตร **ไม่มีมวล** ที่อุณหภูมิเดียวกัน โมเลกุลของแก๊สทุกชนิด (H₂ ตัวเบา หรือ CO₂ ตัวหนัก) มีพลังงานจลน์เฉลี่ยเท่ากันพอดี ตัวเบาจึงต้องวิ่งเร็วกว่า\n\nพลังงานจลน์รวมของแก๊ส n โมล = `(3/2)nRT` (คูณด้วยจำนวนโมเลกุล nN_A และ k_{B}N_A = R) เช่น แก๊สอุดมคติ 1 mol ที่ 300 K มีพลังงานจลน์การเลื่อนที่รวมราว 3.74 kJ',
        en: 'The key result of the chapter: the average translational kinetic energy of one molecule is `(½m₀v²)_avg = (3/2)k_B T`, where `k_B = R/N_A = 1.38×10⁻²³ J/K` is **Boltzmann’s constant** (often written plain k).\n\nNotice **no mass** in the formula. At the same temperature, molecules of every gas (light H₂ or heavy CO₂) have exactly the same average KE, so the light ones must move faster.\n\nThe total translational KE of n moles is `(3/2)nRT` (multiply by the nN_A molecules, and k_{B}N_A = R). One mole of ideal gas at 300 K has about 3.74 kJ of translational KE.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'พลังงานจลน์เฉลี่ยต่อโมเลกุล และรวมทั้งหมด', en: 'Average KE per molecule, and in total' },
      expr: 'KE_avg = (3/2) k_B T\nKE_total = (3/2) n R T\nk_B = R / N_A = 1.38×10⁻²³ J/K',
      vars: [
        { sym: 'T', meaning: { th: 'อุณหภูมิสัมบูรณ์ (K)', en: 'absolute temperature (K)' } },
        { sym: 'k_B', meaning: { th: 'ค่าคงที่ของโบลต์ซมันน์', en: "Boltzmann's constant" } },
      ],
    },

    { kind: 'heading', text: { th: '5. อัตราเร็ว rms (Root mean square speed)', en: '5. The rms speed' } },
    {
      kind: 'text',
      body: {
        th: '**อัตราเร็ว rms** คือรากที่สองของค่าเฉลี่ยของ v² (หาค่าเฉลี่ยของ v² ก่อน แล้วค่อยถอดราก) จาก `½m₀v²_rms = (3/2)k_B T` ได้ `v_rms = √(3k_B T/m₀) = √(3RT/M)`\n\nข้อควรจำสำหรับข้อสอบ:\n\n- `v_rms ∝ √T`: อุณหภูมิ (เคลวิน) เป็น 4 เท่า อัตราเร็วเป็น 2 เท่า\n- `v_rms ∝ 1/√M`: ที่อุณหภูมิเดียวกัน H₂ (M = 2) เร็วกว่า O₂ (M = 32) อยู่ `√16 = 4` เท่า แต่พลังงานจลน์เท่ากัน\n- ในสูตร `√(3RT/M)` ใช้ R = 8.314 คู่กับ **M เป็น kg/mol** (ไม่ใช่ g/mol)\n- อากาศที่อุณหภูมิห้อง v_rms ≈ 500 m/s อยู่ในระดับเดียวกับอัตราเร็วเสียง (≈ 340 m/s) ไม่บังเอิญ เพราะเสียงส่งต่อด้วยการชนของโมเลกุล\n\nแก๊สเบาอย่าง H₂ และ He มีโมเลกุลส่วนหนึ่งเร็วถึงอัตราเร็วหลุดพ้น จึงค่อย ๆ หลุดออกจากบรรยากาศโลกไปได้',
        en: 'The **rms speed** is the square root of the average of v² (average v² first, then take the root). From `½m₀v²_rms = (3/2)k_B T`: `v_rms = √(3k_B T/m₀) = √(3RT/M)`.\n\nFor the exam:\n\n- `v_rms ∝ √T`: four times the (kelvin) temperature gives twice the speed.\n- `v_rms ∝ 1/√M`: at the same temperature H₂ (M = 2) is `√16 = 4` times faster than O₂ (M = 32), yet their KE is equal.\n- In `√(3RT/M)` use R = 8.314 with **M in kg/mol** (not g/mol).\n- Air at room temperature has v_rms ≈ 500 m/s, the same order as the speed of sound (≈ 340 m/s); no coincidence, since sound is passed on by molecular collisions.\n\nSome molecules of light gases such as H₂ and He reach escape speed, which is why they slowly leak out of Earth’s atmosphere.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็ว rms', en: 'rms speed' },
      expr: 'v_rms = √(3 k_B T / m₀) = √(3 R T / M)\nv₁/v₂ = √(T₁/T₂) ({same gas})      v₁/v₂ = √(M₂/M₁) (same T)',
      vars: [
        { sym: 'R', meaning: { th: '8.314 J/(mol·K)', en: '8.314 J/(mol·K)' } },
        { sym: 'M', meaning: { th: 'มวลโมเลกุลเป็น kg/mol', en: 'molecular mass in kg/mol' } },
        { sym: 'T', meaning: { th: 'เคลวิน', en: 'kelvin' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-molecules',
      params: { gas: 2, T: 300 },
      caption: {
        th: 'เปลี่ยนชนิดแก๊สที่อุณหภูมิเดิม: แถบพลังงานจลน์เท่าเดิมทุกแก๊ส แต่ H₂ วิ่งเร็วกว่ามาก ลองเพิ่ม T จาก 250 K เป็น 1000 K (4 เท่า) v_rms เพิ่มเป็น 2 เท่า',
        en: 'Change the gas at a fixed temperature: the KE bar does not move, but H₂ zips about far faster. Raise T from 250 K to 1000 K (×4) and v_rms doubles.',
      },
    },

    { kind: 'heading', text: { th: '6. ความหมายของอุณหภูมิสัมบูรณ์ (Absolute temperature)', en: '6. What absolute temperature means' } },
    {
      kind: 'text',
      body: {
        th: 'จัดสูตรใหม่: `T = (2/(3k_B)) × (½m₀v²_rms)` อุณหภูมิสัมบูรณ์ของแก๊สอุดมคติจึง **เป็นตัววัดพลังงานจลน์เฉลี่ยของการเลื่อนที่ต่อโมเลกุล** โดยตรง\n\n- อุณหภูมิเคลวินเป็น 2 เท่า = พลังงานจลน์เฉลี่ยเป็น 2 เท่า (ไม่ใช่ °C)\n- ที่ 0 K (ตามแบบจำลองนี้) โมเลกุลหยุดเคลื่อนที่แบบเลื่อนที่ นี่คือเหตุผลทางโมเลกุลว่าทำไมอุณหภูมิต่ำกว่าศูนย์สัมบูรณ์ไม่มี\n- เมื่อวัตถุร้อนกับเย็นแตะกัน การชนส่งพลังงานจากโมเลกุลที่เร็วไปยังตัวที่ช้า จนพลังงานจลน์เฉลี่ยเท่ากัน (อุณหภูมิเท่ากัน) นี่คือภาพโมเลกุลของการไหลของความร้อน',
        en: 'Rearranged: `T = (2/(3k_B)) × (½m₀v²_rms)`. The absolute temperature of an ideal gas **is a direct measure of the average translational KE per molecule**.\n\n- Double the kelvin temperature = double the average KE (not °C).\n- At 0 K (in this model) translational motion stops: the molecular reason there is nothing colder than absolute zero.\n- When a hot and a cold object touch, collisions pass energy from the fast molecules to the slow ones until the average KE (the temperature) is equal: the molecular picture of heat flow.',
      },
    },
    { kind: 'formula', label: { th: 'อุณหภูมิจากพลังงานจลน์', en: 'Temperature from kinetic energy' }, expr: 'T = (2 / (3k_B)) · (½ m₀ v²_rms)', vars: [{ sym: '½m₀v²_rms', meaning: { th: 'พลังงานจลน์เฉลี่ยต่อโมเลกุล (J)', en: 'average KE per molecule (J)' } }] },

    { kind: 'heading', text: { th: '7. ความดัน (Pressure) จากการชนผนัง', en: '7. Pressure from wall collisions' } },
    {
      kind: 'text',
      body: {
        th: 'โมเลกุลที่ชนผนังแล้วสะท้อนกลับ เปลี่ยนโมเมนตัม ผนังจึงได้รับแรง (การดล) ต่อเนื่องจำนวนมหาศาล แรงเฉลี่ยต่อพื้นที่คือความดัน เมื่อนำ `PV = (m/M)RT` มาแทน m = Nm₀ และ T จากหัวข้อที่แล้ว ได้ `PV = ⅓Nm₀v²_rms` และเพราะ `Nm₀/V = ρ` (ความหนาแน่น) จึงได้ `P = ⅓ρv²_rms`\n\nอีกรูปที่ใช้บ่อย: `PV = Nk_B T` → `N/V = P/(k_B T)` ใช้หาจำนวนโมเลกุลต่อลูกบาศก์เมตร เช่น ที่ STP `N/V = 2.69×10²⁵ m⁻³`\n\nความหมายเชิงฟิสิกส์: ความดันเพิ่มเมื่อโมเลกุลมากขึ้น (ρ มากขึ้น) หรือวิ่งเร็วขึ้น (ร้อนขึ้น) ตรงกับกฎของบอยล์และเกย์-ลูสแซก',
        en: 'A molecule that hits a wall and bounces back changes its momentum, so the wall feels a stream of tiny impulses; the average force per area is the pressure. Putting m = Nm₀ and the T of the previous section into `PV = (m/M)RT` gives `PV = ⅓Nm₀v²_rms`, and because `Nm₀/V = ρ` (density), `P = ⅓ρv²_rms`.\n\nAnother handy form: `PV = Nk_B T` → `N/V = P/(k_B T)`, the number of molecules per cubic metre. At STP `N/V = 2.69×10²⁵ m⁻³`.\n\nThe physics: pressure rises with more molecules (bigger ρ) or faster ones (hotter), just as Boyle’s and Gay-Lussac’s laws say.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความดันของแก๊สจากทฤษฎีจลน์', en: 'Gas pressure from kinetic theory' },
      expr: 'PV = ⅓ N m₀ v²_rms      P = ⅓ ρ v²_rms\nPV = N k_B T   →   N/V = P / (k_B T)',
      vars: [
        { sym: 'N', meaning: { th: 'จำนวนโมเลกุลในปริมาตร V', en: 'number of molecules in volume V' } },
        { sym: 'ρ', meaning: { th: 'ความหนาแน่นของแก๊ส (kg/m³)', en: 'gas density (kg/m³)' } },
      ],
    },

    { kind: 'heading', text: { th: '8. ระยะเสรีเฉลี่ย (Mean free path)', en: '8. The mean free path' } },
    {
      kind: 'text',
      body: {
        th: '**ระยะเสรีเฉลี่ย** คือระยะทางเฉลี่ยที่โมเลกุลวิ่งได้ระหว่างการชนสองครั้ง สำหรับโมเลกุลทรงกลมรัศมี b ในแก๊สที่มีโมเลกุล N/V ตัวต่อ m³: `λ = 1/(4π√2 b²(N/V))`\n\nเหตุผลของรูปสูตร: โมเลกุลจะชนตัวอื่นถ้าจุดศูนย์กลางเข้าใกล้กันไม่เกิน 2b จึง "กวาด" ทรงกระบอกหน้าตัด π(2b)² = 4πb² ระหว่างทาง ตัว √2 มาจากการที่โมเลกุลอื่นก็วิ่งด้วย\n\n- λ แปรผกผันกับ N/V: ความดันลดครึ่งหนึ่ง (T คงที่) ระยะเสรีเฉลี่ยเพิ่มเป็น 2 เท่า\n- ที่ STP ระยะเสรีเฉลี่ยเพียงราว 10⁻⁷ m (ราวหลายร้อยเท่าของขนาดโมเลกุล) แต่ในสุญญากาศสูงอาจยาวหลายเมตร\n- เวลาเฉลี่ยระหว่างการชน ≈ λ/v (ที่ STP เพียงราว 10⁻¹⁰ s)',
        en: 'The **mean free path** is the average distance a molecule travels between collisions. For spherical molecules of radius b, with N/V molecules per m³: `λ = 1/(4π√2 b²(N/V))`.\n\nWhy that shape: two molecules collide if their centres come within 2b, so a molecule sweeps out a cylinder of cross-section π(2b)² = 4πb² as it moves. The √2 accounts for the other molecules moving too.\n\n- λ is inversely proportional to N/V: halve the pressure (constant T) and the mean free path doubles.\n- At STP it is only about 10⁻⁷ m (hundreds of molecular sizes), but in a high vacuum it can be metres.\n- Average time between collisions ≈ λ/v (about 10⁻¹⁰ s at STP).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ระยะเสรีเฉลี่ย', en: 'Mean free path' },
      expr: 'λ = 1 / (4π√2 · b² · N/V)',
      vars: [
        { sym: 'b', meaning: { th: 'รัศมีของโมเลกุล (m)', en: 'molecular radius (m)' } },
        { sym: 'N/V', meaning: { th: 'จำนวนโมเลกุลต่อ m³ = P/(k_{B}T)', en: 'molecules per m³ = P/(k_{B}T)' } },
      ],
    },

    {
      kind: 'example',
      q: { th: 'ไอน้ำ 9.0 g (M = 18 g/mol) มีโมเลกุลกี่ตัว (N_A = 6.02×10²³ /mol)', en: 'How many molecules are in 9.0 g of water vapour (M = 18 g/mol)? (N_A = 6.02×10²³ /mol)' },
      choices: ['5.42×10²⁴', '3.01×10²³', '6.02×10²³', '3.01×10²⁶', NONE],
      answer: 1,
      steps: [
        { th: 'จำนวนโมล `n = m/M = 9.0/18 = 0.50 mol`', en: 'Moles: `n = m/M = 9.0/18 = 0.50 mol`.' },
        { th: '`N = nN_A = 0.50 × 6.02×10²³ = 3.01×10²³` โมเลกุล ตอบ B', en: '`N = nN_A = 0.50 × 6.02×10²³ = 3.01×10²³` molecules. Answer B.' },
        { th: '5.42×10²⁴ ลืมหารด้วย M (9 × N_A) ส่วน 3.01×10²⁶ ใช้ N_A ต่อกิโลโมลกับจำนวนโมล', en: '5.42×10²⁴ forgets to divide by M (9 × N_A); 3.01×10²⁶ uses the per-kilomole N_A with moles.' },
      ],
      calc: { got: () => (9 / 18) * 6.02e23, want: 3.01e23, tol: 1e20 },
    },
    {
      kind: 'example',
      q: { th: 'โมเลกุลออกซิเจน (M = 32 g/mol) ที่ 27 °C มีอัตราเร็ว rms เท่าใด (R = 8.314 J/(mol·K))', en: 'What is the rms speed of oxygen molecules (M = 32 g/mol) at 27 °C? (R = 8.314 J/(mol·K))' },
      choices: ['15.3 m/s', '145 m/s', '279 m/s', '484 m/s', NONE],
      answer: 3,
      steps: [
        { th: 'แปลงหน่วย: `T = 300 K`, `M = 0.032 kg/mol`', en: 'Units: `T = 300 K`, `M = 0.032 kg/mol`.' },
        { th: '`v_rms = √(3RT/M) = √(3 × 8.314 × 300 / 0.032) = √233,800 ≈ 484 m/s` ตอบ D', en: '`v_rms = √(3RT/M) = √(3 × 8.314 × 300 / 0.032) = √233,800 ≈ 484 m/s`. Answer D.' },
        { th: '15.3 m/s ใช้ M = 32 (g/mol) 145 m/s ใช้ T = 27 (°C) และ 279 m/s ลืมเลข 3', en: '15.3 m/s uses M = 32 (g/mol); 145 m/s uses T = 27 (°C); 279 m/s drops the 3.' },
      ],
      calc: { got: () => Math.sqrt((3 * 8.314 * 300) / 0.032), want: 484, tol: 0.5 },
    },
    {
      kind: 'example',
      q: { th: 'ไฮโดรเจน (M = 2) กับออกซิเจน (M = 32) อยู่ที่อุณหภูมิเดียวกัน ข้อใดถูกต้อง', en: 'Hydrogen (M = 2) and oxygen (M = 32) are at the same temperature. Which is correct?' },
      choices: [
        { th: 'KE เฉลี่ยเท่ากัน และ v_rms ของ H₂ เป็น 4 เท่าของ O₂', en: 'Equal average KE, and H₂ has 4 times the v_rms of O₂' },
        { th: 'KE เฉลี่ยของ H₂ เป็น 16 เท่า และ v_rms เป็น 4 เท่า', en: 'H₂ has 16 times the average KE and 4 times the v_rms' },
        { th: 'KE เฉลี่ยเท่ากัน และ v_rms ของ H₂ เป็น 16 เท่า', en: 'Equal average KE, and H₂ has 16 times the v_rms' },
        { th: 'v_rms เท่ากัน แต่ KE ของ O₂ มากกว่า 16 เท่า', en: 'Equal v_rms, but O₂ has 16 times the KE' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: '`KE_avg = (3/2)k_B T` ไม่มีมวล → อุณหภูมิเดียวกัน KE เท่ากันเสมอ', en: '`KE_avg = (3/2)k_B T` has no mass → same temperature, same KE, always.' },
        { th: '`v_H/v_O = √(M_O/M_H) = √(32/2) = √16 = 4` ตอบ A (16 คือลืมถอดราก)', en: '`v_H/v_O = √(M_O/M_H) = √(32/2) = √16 = 4`. Answer A. (16 forgets the square root.)' },
      ],
    },
    {
      kind: 'example',
      q: { th: 'แก๊สอยู่ที่ 27 °C ต้องทำให้ร้อนถึงกี่องศาเซลเซียส v_rms จึงเป็น 2 เท่า', en: 'A gas is at 27 °C. To what Celsius temperature must it be heated to double its v_rms?' },
      choices: ['54 °C', '327 °C', '927 °C', '1200 °C', NONE],
      answer: 2,
      steps: [
        { th: '`v_rms ∝ √T` → v เป็น 2 เท่า ต้องให้ T (เคลวิน) เป็น `2² = 4` เท่า', en: '`v_rms ∝ √T` → doubling v needs `2² = 4` times the kelvin temperature.' },
        { th: '`T₂ = 4 × 300 = 1200 K = 927 °C` ตอบ C (327 °C คือ T เพิ่มแค่ 2 เท่า, 1200 °C ลืมแปลงกลับ, 54 °C คูณ °C)', en: '`T₂ = 4 × 300 = 1200 K = 927 °C`. Answer C. (327 °C only doubles T; 1200 °C forgets to convert back; 54 °C doubles the Celsius number.)' },
      ],
      calc: { got: () => 4 * (27 + 273) - 273, want: 927 },
    },
    {
      kind: 'example',
      q: { th: 'โมเลกุลรัศมี 1.5×10⁻¹⁰ m ในแก๊สอุดมคติที่ STP (N/V = 2.69×10²⁵ m⁻³) มีระยะเสรีเฉลี่ยประมาณเท่าใด', en: 'Molecules of radius 1.5×10⁻¹⁰ m are in an ideal gas at STP (N/V = 2.69×10²⁵ m⁻³). About what is their mean free path?' },
      choices: ['5.3×10⁻⁷ m', '9.3×10⁻⁸ m', '1.5×10⁻¹⁰ m', '3.7×10⁻⁸ m', NONE],
      answer: 1,
      steps: [
        { th: '`4π√2 = 17.77` และ `b² = 2.25×10⁻²⁰ m²`', en: '`4π√2 = 17.77` and `b² = 2.25×10⁻²⁰ m²`.' },
        { th: '`λ = 1/(17.77 × 2.25×10⁻²⁰ × 2.69×10²⁵) = 1/(1.075×10⁷) ≈ 9.3×10⁻⁸ m` ตอบ B ยาวกว่าขนาดโมเลกุลราว 600 เท่า', en: '`λ = 1/(17.77 × 2.25×10⁻²⁰ × 2.69×10²⁵) = 1/(1.075×10⁷) ≈ 9.3×10⁻⁸ m`. Answer B, some 600 molecular radii.' },
        { th: '5.3×10⁻⁷ m ใช้ πb² แทน 4π√2 b² (ลืมว่าระยะชนคือ 2b และไม่คิด √2)', en: '5.3×10⁻⁷ m uses πb² instead of 4π√2 b² (forgetting the collision distance is 2b and the √2).' },
      ],
      calc: { got: () => 1 / (4 * Math.PI * Math.SQRT2 * (1.5e-10) ** 2 * 2.69e25), want: 9.3e-8, tol: 0.05e-8 },
    },

    {
      kind: 'check',
      q: { th: 'ฮีเลียมกับไนโตรเจนอยู่ในห้องเดียวกันที่อุณหภูมิเท่ากัน ปริมาณใดของโมเลกุลทั้งสองเท่ากัน', en: 'Helium and nitrogen are in the same room at the same temperature. Which quantity is the same for their molecules?' },
      choices: [
        { th: 'อัตราเร็ว rms', en: 'rms speed' },
        { th: 'โมเมนตัมเฉลี่ย', en: 'average momentum' },
        { th: 'พลังงานจลน์เฉลี่ยของการเลื่อนที่', en: 'average translational kinetic energy' },
        { th: 'มวลต่อโมเลกุล', en: 'mass per molecule' },
      ],
      answer: 2,
      why: { th: '`KE_avg = (3/2)k_B T` ขึ้นกับ T อย่างเดียว ฮีเลียมเบากว่าจึงวิ่งเร็วกว่า (v_rms ต่างกัน)', en: '`KE_avg = (3/2)k_B T` depends on T alone. Helium is lighter, so it moves faster (different v_rms).' },
    },
    {
      kind: 'check',
      q: { th: 'อุณหภูมิแก๊สเพิ่มจาก 300 K เป็น 600 K พลังงานจลน์เฉลี่ยและ v_rms เปลี่ยนอย่างไร', en: 'A gas goes from 300 K to 600 K. What happens to the average KE and to v_rms?' },
      choices: [
        { th: 'KE × 2, v_rms × √2', en: 'KE × 2, v_rms × √2' },
        { th: 'KE × 2, v_rms × 2', en: 'KE × 2, v_rms × 2' },
        { th: 'KE × 4, v_rms × 2', en: 'KE × 4, v_rms × 2' },
        { th: 'KE × √2, v_rms × 2', en: 'KE × √2, v_rms × 2' },
      ],
      answer: 0,
      why: { th: 'KE ∝ T → × 2 และ v_rms ∝ √T → × √2 ≈ 1.41', en: 'KE ∝ T → × 2, and v_rms ∝ √T → × √2 ≈ 1.41.' },
    },
    {
      kind: 'check',
      q: { th: 'อากาศมีความหนาแน่น 1.20 kg/m³ ที่ความดัน 1.00×10⁵ Pa อัตราเร็ว rms ของโมเลกุลอากาศเท่าใด', en: 'Air has density 1.20 kg/m³ at 1.00×10⁵ Pa. What is the rms speed of its molecules?' },
      choices: ['289 m/s', '500 m/s', '250 m/s', '833 m/s'],
      answer: 1,
      why: { th: '`P = ⅓ρv²` → `v_rms = √(3P/ρ) = √(3 × 1.00×10⁵/1.20) = √250,000 = 500 m/s` (289 ลืมเลข 3)', en: '`P = ⅓ρv²` → `v_rms = √(3P/ρ) = √(3 × 1.00×10⁵/1.20) = √250,000 = 500 m/s`. (289 drops the 3.)' },
      calc: { got: () => Math.sqrt((3 * 1e5) / 1.2), want: 500, tol: 1e-6 },
    },
    {
      kind: 'check',
      q: { th: 'โมเลกุลแก๊สที่ 300 K มีพลังงานจลน์เฉลี่ยของการเลื่อนที่เท่าใด (k_B = 1.38×10⁻²³ J/K)', en: 'What is the average translational KE of a gas molecule at 300 K? (k_B = 1.38×10⁻²³ J/K)' },
      choices: ['4.14×10⁻²¹ J', '1.24×10⁻²⁰ J', '6.21×10⁻²¹ J', '3.74 kJ'],
      answer: 2,
      why: { th: '`KE = (3/2)k_B T = 1.5 × 1.38×10⁻²³ × 300 = 6.21×10⁻²¹ J` (4.14×10⁻²¹ ลืม 3/2, 3.74 kJ คือ (3/2)RT ต่อโมล ไม่ใช่ต่อโมเลกุล)', en: '`KE = (3/2)k_B T = 1.5 × 1.38×10⁻²³ × 300 = 6.21×10⁻²¹ J`. (4.14×10⁻²¹ forgets the 3/2; 3.74 kJ is (3/2)RT per mole, not per molecule.)' },
      calc: { got: () => 1.5 * 1.38e-23 * 300, want: 6.21e-21, tol: 1e-24 },
    },
    {
      kind: 'check',
      q: { th: 'โมเลกุลคาร์บอนไดออกไซด์ CO₂ (M = 44 g/mol) หนึ่งตัวมีมวลเท่าใด (N_A = 6.022×10²³ /mol)', en: 'What is the mass of one CO₂ molecule (M = 44 g/mol)? (N_A = 6.022×10²³ /mol)' },
      choices: ['7.31×10⁻²³ kg', '2.65×10²² kg', '4.4×10⁻² kg', '7.31×10⁻²⁶ kg'],
      answer: 3,
      why: { th: '`m₀ = M/N_A = 0.044/6.022×10²³ = 7.31×10⁻²⁶ kg` (7.31×10⁻²³ คือใช้ M เป็น g/mol ได้คำตอบเป็นกรัม, 2.65×10²² คูณแทนหาร, 4.4×10⁻² kg คือมวลของ 1 โมล)', en: '`m₀ = M/N_A = 0.044/6.022×10²³ = 7.31×10⁻²⁶ kg`. (7.31×10⁻²³ uses M in g/mol, which gives grams; 2.65×10²² multiplies instead of dividing; 4.4×10⁻² kg is the mass of a whole mole.)' },
      calc: { got: () => 0.044 / 6.022e23, want: 7.31e-26, tol: 0.01e-26 },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกจำง่าย ๆ:\n\n- **KE ขึ้นกับ T อย่างเดียว** (3/2 k_{B}T) ไม่สนว่าแก๊สหนักหรือเบา\n- **v_rms = √(3RT/M)** ใช้ M เป็น kg/mol และ T เป็นเคลวิน\n- อัตราส่วนแบบเร็ว: v ∝ √(T/M) → T × 4 ทำให้ v × 2, M × 16 ทำให้ v ÷ 4\n- `P = ⅓ρv²` และ `PV = Nk_B T` คือกฎของแก๊สในภาษาโมเลกุล\n- ระยะเสรีเฉลี่ยแปรผกผันกับความหนาแน่นจำนวนโมเลกุล (ความดันลด → ระยะยาวขึ้น)',
        en: 'Captain Hoot’s memory hooks:\n\n- **KE depends on T only** ((3/2)k_{B}T), heavy gas or light.\n- **v_rms = √(3RT/M)**, with M in kg/mol and T in kelvin.\n- Quick ratios: v ∝ √(T/M) → T × 4 makes v × 2; M × 16 makes v ÷ 4.\n- `P = ⅓ρv²` and `PV = Nk_B T` are the gas law in molecular language.\n- The mean free path is inversely proportional to the number density (lower pressure → longer path).',
      },
    },
    { kind: 'see', to: 'tang/physics/gas-laws', label: { th: 'ทบทวน: กฎแก๊สอุดมคติ', en: 'Review: the ideal gas law' } },
    { kind: 'see', to: 'tang/physics/sound', label: { th: 'เชื่อมโยง: อัตราเร็วเสียงในอากาศขึ้นกับอุณหภูมิ', en: 'Link: the speed of sound in air depends on temperature' } },
    { kind: 'see', to: 'tang/physics/heat', label: { th: 'ต่อด้วย: ปริมาณความร้อน', en: 'Next up: heat quantities' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'เลขอาโวกาโดรคือจำนวนอนุภาคในสารปริมาณใด', en: 'Avogadro’s number is the number of particles in what amount of substance?' },
      choices: [
        { th: '1 กรัมของสารใดก็ได้', en: '1 gram of any substance' },
        { th: '22.4 L ของของเหลว', en: '22.4 L of a liquid' },
        { th: '1 กิโลกรัมของคาร์บอน-12', en: '1 kilogram of carbon-12' },
        { th: '1 โมลของสารใดก็ได้', en: '1 mole of any substance' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`N_A = 6.022×10²³` อนุภาคต่อ 1 โมล เท่ากันทุกสาร (นิยามจากคาร์บอน-12 หนัก 12 g ไม่ใช่ 1 kg และ 22.4 L ใช้กับแก๊สที่ STP)', en: '`N_A = 6.022×10²³` particles per mole, the same for every substance. (It is defined by 12 g of carbon-12, not 1 kg; 22.4 L applies to a gas at STP.)' },
      lesson: 'tang/physics/kinetic-theory',
    },
    {
      id: 'q2',
      q: { th: 'อะตอมฮีเลียม (M = 4.0 g/mol) หนึ่งอะตอมมีมวลเท่าใด (N_A = 6.022×10²³ /mol)', en: 'What is the mass of one helium atom (M = 4.0 g/mol)? (N_A = 6.022×10²³ /mol)' },
      choices: ['6.64×10⁻²⁷ kg', '6.64×10⁻²⁴ kg', '2.41×10²⁴ kg', '1.51×10²³ kg', NONE],
      answer: 0,
      explain: { th: '`m₀ = 0.0040/6.022×10²³ = 6.64×10⁻²⁷ kg` (6.64×10⁻²⁴ ใช้ M = 4 ได้ค่าเป็นกรัม, 2.41×10²⁴ คือคูณแทนหาร)', en: '`m₀ = 0.0040/6.022×10²³ = 6.64×10⁻²⁷ kg`. (6.64×10⁻²⁴ uses M = 4, which is in grams; 2.41×10²⁴ multiplies instead of dividing.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => 0.004 / 6.022e23, want: 6.64e-27, tol: 0.01e-27 },
    },
    {
      id: 'q3',
      q: { th: 'ข้อใดมีจำนวนโมเลกุลเท่ากับ ไฮโดรเจน H₂ 2 g', en: 'Which contains the same number of molecules as 2 g of hydrogen H₂?' },
      choices: [
        { th: 'ออกซิเจน O₂ 2 g', en: '2 g of oxygen O₂' },
        { th: 'ออกซิเจน O₂ 32 g', en: '32 g of oxygen O₂' },
        { th: 'ออกซิเจน O₂ 16 g', en: '16 g of oxygen O₂' },
        { th: 'ไนโตรเจน N₂ 2 g', en: '2 g of nitrogen N₂' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'H₂ 2 g = 1 mol และ O₂ 32 g = 1 mol จึงมี N_A โมเลกุลเท่ากัน (มวลเท่ากันไม่ได้แปลว่าจำนวนเท่ากัน)', en: '2 g of H₂ = 1 mol and 32 g of O₂ = 1 mol, so both hold N_A molecules. (Equal mass does not mean equal numbers.)' },
      lesson: 'tang/physics/kinetic-theory',
    },
    {
      id: 'q4',
      q: { th: 'โมเลกุลแก๊สที่ 27 °C มีพลังงานจลน์เฉลี่ยของการเลื่อนที่เท่าใด (k_B = 1.381×10⁻²³ J/K)', en: 'What is the average translational KE of a gas molecule at 27 °C? (k_B = 1.381×10⁻²³ J/K)' },
      choices: ['5.59×10⁻²² J', '4.14×10⁻²¹ J', '6.21×10⁻²¹ J', '1.24×10⁻²⁰ J', NONE],
      answer: 2,
      explain: { th: '`T = 300 K` → `KE = 1.5 × 1.381×10⁻²³ × 300 = 6.21×10⁻²¹ J` (5.59×10⁻²² ใช้ T = 27, 4.14×10⁻²¹ ลืม 3/2)', en: '`T = 300 K` → `KE = 1.5 × 1.381×10⁻²³ × 300 = 6.21×10⁻²¹ J`. (5.59×10⁻²² uses T = 27; 4.14×10⁻²¹ forgets the 3/2.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => 1.5 * 1.381e-23 * (27 + 273), want: 6.21e-21, tol: 0.01e-21 },
    },
    {
      id: 'q5',
      q: { th: 'ที่ระดับเพดานบิน อากาศเย็น −50 °C โมเลกุลไนโตรเจน (M = 28 g/mol) มีอัตราเร็ว rms เท่าใด (R = 8.314 J/(mol·K))', en: 'At cruise level the air is at −50 °C. What is the rms speed of its nitrogen molecules (M = 28 g/mol)? (R = 8.314 J/(mol·K))' },
      choices: ['14.1 m/s', '493 m/s', '257 m/s', '446 m/s', NONE],
      answer: 3,
      explain: { th: '`T = −50 + 273 = 223 K` → `v_rms = √(3 × 8.314 × 223/0.028) ≈ 446 m/s` (14.1 m/s ใช้ M = 28 แทน 0.028 kg/mol, 257 m/s ลืมเลข 3, 493 m/s ใช้ 273 K เหมือนไม่ได้ลบ 50 °C)', en: '`T = −50 + 273 = 223 K` → `v_rms = √(3 × 8.314 × 223/0.028) ≈ 446 m/s`. (14.1 m/s uses M = 28 instead of 0.028 kg/mol; 257 m/s drops the 3; 493 m/s uses 273 K, as if the −50 °C were ignored.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => Math.sqrt((3 * 8.314 * (-50 + 273)) / 0.028), want: 446, tol: 0.5 },
    },
    {
      id: 'q6',
      q: { th: 'ที่อุณหภูมิเดียวกัน v_rms ของฮีเลียม (M = 4) เป็นกี่เท่าของออกซิเจน (M = 32)', en: 'At the same temperature, how many times the v_rms of oxygen (M = 32) is that of helium (M = 4)?' },
      choices: ['8', '2.83', '0.35', '1', NONE],
      answer: 1,
      explain: { th: '`v_He/v_O = √(32/4) = √8 ≈ 2.83` (8 ลืมถอดราก, 0.35 กลับอัตราส่วน, 1 คืออัตราส่วนของพลังงานจลน์)', en: '`v_He/v_O = √(32/4) = √8 ≈ 2.83`. (8 forgets the root; 0.35 flips it; 1 is the KE ratio.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => Math.sqrt(32 / 4), want: 2.83, tol: 0.005 },
    },
    {
      id: 'q7',
      q: { th: 'แก๊สอุดมคติ 2.0 mol ที่ 300 K มีพลังงานจลน์ของการเลื่อนที่รวมเท่าใด (R = 8.314 J/(mol·K))', en: 'What is the total translational KE of 2.0 mol of ideal gas at 300 K? (R = 8.314 J/(mol·K))' },
      choices: ['3.74 kJ', '4.99 kJ', '7.48 kJ', '15.0 kJ', NONE],
      answer: 2,
      explain: { th: '`KE_total = (3/2)nRT = 1.5 × 2.0 × 8.314 × 300 = 7,483 J ≈ 7.48 kJ` (3.74 kJ คือของ 1 mol, 4.99 kJ ลืม 3/2)', en: '`KE_total = (3/2)nRT = 1.5 × 2.0 × 8.314 × 300 = 7,483 J ≈ 7.48 kJ`. (3.74 kJ is for 1 mol; 4.99 kJ forgets the 3/2.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => (1.5 * 2 * 8.314 * 300) / 1000, want: 7.48, tol: 0.005 },
    },
    {
      id: 'q8',
      q: { th: 'ฮีเลียมมีความหนาแน่น 0.18 kg/m³ และ v_rms 1300 m/s ความดันของแก๊สเท่าใด', en: 'Helium has density 0.18 kg/m³ and v_rms 1300 m/s. What is its pressure?' },
      choices: ['101 kPa', '304 kPa', '78 Pa', '34 kPa', NONE],
      answer: 0,
      explain: { th: '`P = ⅓ρv² = ⅓ × 0.18 × 1300² = 101,400 Pa ≈ 101 kPa` (304 kPa ลืม ⅓)', en: '`P = ⅓ρv² = ⅓ × 0.18 × 1300² = 101,400 Pa ≈ 101 kPa`. (304 kPa forgets the ⅓.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => (0.18 * 1300 ** 2) / 3 / 1000, want: 101, tol: 0.5 },
    },
    {
      id: 'q9',
      q: { th: 'ห้องสุญญากาศมีความดัน 1.0×10⁻³ Pa ที่ 300 K มีโมเลกุลกี่ตัวต่อลูกบาศก์เมตร (k_B = 1.381×10⁻²³ J/K)', en: 'A vacuum chamber is at 1.0×10⁻³ Pa and 300 K. How many molecules are there per cubic metre? (k_B = 1.381×10⁻²³ J/K)' },
      choices: ['2.4×10²³', '4.1×10⁻²⁴', '2.4×10¹⁷', '2.7×10²⁵', NONE],
      answer: 2,
      explain: { th: '`N/V = P/(k_B T) = 1.0×10⁻³/(1.381×10⁻²³ × 300) ≈ 2.4×10¹⁷ m⁻³` แม้เป็น "สุญญากาศ" ยังมีโมเลกุลมหาศาล (2.7×10²⁵ คือค่าที่ STP)', en: '`N/V = P/(k_B T) = 1.0×10⁻³/(1.381×10⁻²³ × 300) ≈ 2.4×10¹⁷ m⁻³`; even a "vacuum" holds a vast number of molecules. (2.7×10²⁵ is the STP value.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => 1e-3 / (1.381e-23 * 300), want: 2.4e17, tol: 0.05e17 },
    },
    {
      id: 'q10',
      q: { th: 'ถ้าลดความดันของแก๊สลงครึ่งหนึ่งที่อุณหภูมิคงที่ ระยะเสรีเฉลี่ยของโมเลกุลจะเป็นอย่างไร', en: 'If a gas’s pressure is halved at constant temperature, what happens to the mean free path?' },
      choices: [
        { th: 'ลดลงครึ่งหนึ่ง', en: 'It halves' },
        { th: 'ไม่เปลี่ยน', en: 'It does not change' },
        { th: 'เพิ่มเป็น √2 เท่า', en: 'It grows by √2' },
        { th: 'เพิ่มเป็น 2 เท่า', en: 'It doubles' },
        NONE,
      ],
      answer: 3,
      explain: { th: '`N/V = P/(k_B T)` ลดครึ่ง และ `λ ∝ 1/(N/V)` ระยะเสรีเฉลี่ยจึงเพิ่มเป็น 2 เท่า', en: '`N/V = P/(k_B T)` halves, and `λ ∝ 1/(N/V)`, so the mean free path doubles.' },
      lesson: 'tang/physics/kinetic-theory',
    },
    {
      id: 'q11',
      q: { th: 'อัตราเร็วหลุดพ้นของดวงจันทร์ราว 2.4 km/s ที่อุณหภูมิเท่าใด v_rms ของฮีเลียม (M = 4.0 g/mol) จึงเท่ากับค่านี้ (R = 8.314 J/(mol·K))', en: 'The Moon’s escape speed is about 2.4 km/s. At what temperature does the v_rms of helium (M = 4.0 g/mol) equal it? (R = 8.314 J/(mol·K))' },
      choices: ['924 K', '9.2×10⁵ K', '651 K', '2.8×10³ K', NONE],
      answer: 0,
      explain: { th: '`T = Mv²/(3R) = 0.0040 × 2400²/(3 × 8.314) ≈ 924 K` (9.2×10⁵ ใช้ M = 4, 651 คือ 924 − 273 แล้วตอบเป็นเคลวินผิด, 2.8×10³ ลืมหารด้วย 3) ฮีเลียมบนดวงจันทร์จึงหนีไปได้ง่าย', en: '`T = Mv²/(3R) = 0.0040 × 2400²/(3 × 8.314) ≈ 924 K`. (9.2×10⁵ uses M = 4; 651 subtracts 273 and still calls it kelvin; 2.8×10³ forgets the 3.) Helium escapes the Moon easily.' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => (0.004 * 2400 ** 2) / (3 * 8.314), want: 924, tol: 0.5 },
    },
    {
      id: 'q12',
      q: { th: 'แก๊สที่โมเลกุลมีพลังงานจลน์เฉลี่ย 1.0×10⁻²⁰ J มีอุณหภูมิเท่าใด (k_B = 1.381×10⁻²³ J/K)', en: 'At what temperature do gas molecules have an average KE of 1.0×10⁻²⁰ J? (k_B = 1.381×10⁻²³ J/K)' },
      choices: ['724 K', '210 K', '483 K', '322 K', NONE],
      answer: 2,
      explain: { th: '`T = 2KE/(3k_B) = 2 × 1.0×10⁻²⁰/(3 × 1.381×10⁻²³) ≈ 483 K` (724 K ใช้ T = KE/k_B โดยลืมตัวประกอบ 2/3, 210 คือ 483 − 273 ในหน่วย °C)', en: '`T = 2KE/(3k_B) = 2 × 1.0×10⁻²⁰/(3 × 1.381×10⁻²³) ≈ 483 K`. (724 K uses T = KE/k_B, dropping the 2/3; 210 is 483 − 273, the Celsius value.)' },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => (2 * 1e-20) / (3 * 1.381e-23), want: 483, tol: 0.5 },
    },
    {
      id: 'q13',
      q: {
        th: 'หยดน้ำทรงกลมรัศมี 0.10 mm มีโมเลกุลน้ำกี่โมเลกุล (ρ = 1000 kg/m³, M = 18 g/mol, N_A = 6.022×10²³ /mol)',
        en: 'How many water molecules are in a spherical droplet of radius 0.10 mm? (ρ = 1000 kg/m³, M = 18 g/mol, N_A = 6.022×10²³ /mol)',
      },
      choices: ['1.12×10¹⁸', '1.40×10¹⁷', '1.40×10¹⁴', '3.35×10¹⁶', NONE],
      answer: 1,
      explain: {
        th: '`V = (4/3)πr³ = (4/3)π(1.0×10⁻⁴)³ = 4.19×10⁻¹² m³` → `m = ρV = 4.19×10⁻⁹ kg` → `n = m/M = 4.19×10⁻⁹/0.018 = 2.33×10⁻⁷ mol` → `N = nN_A ≈ 1.40×10¹⁷` (1.12×10¹⁸ ใช้ 0.20 mm เป็นรัศมี, 1.40×10¹⁴ ใช้ M = 18 โดยไม่แปลงเป็น kg/mol, 3.35×10¹⁶ ลืม (4/3)π)',
        en: '`V = (4/3)πr³ = (4/3)π(1.0×10⁻⁴)³ = 4.19×10⁻¹² m³` → `m = ρV = 4.19×10⁻⁹ kg` → `n = m/M = 4.19×10⁻⁹/0.018 = 2.33×10⁻⁷ mol` → `N = nN_A ≈ 1.40×10¹⁷`. (1.12×10¹⁸ takes 0.20 mm as the radius; 1.40×10¹⁴ uses M = 18 without converting to kg/mol; 3.35×10¹⁶ forgets the (4/3)π.)',
      },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => ((((4 / 3) * Math.PI * (1e-4) ** 3 * 1000) / 0.018) * 6.022e23) / 1e17, want: 1.4, tol: 0.005 },
    },
    {
      id: 'q14',
      q: {
        th: 'อะตอมฮีเลียม (M = 4.0 g/mol) ที่ผิวโลกมีพลังงานจลน์เท่ากับค่าเฉลี่ยที่ 300 K ถ้ามันพุ่งขึ้นตรง ๆ โดยไม่ชนอะไรเลย และ g คงที่ 9.8 m/s² จะขึ้นไปได้สูงเท่าใด (R = 8.314 J/(mol·K))',
        en: 'A helium atom (M = 4.0 g/mol) at the Earth’s surface has the average kinetic energy for 300 K. If it flew straight up without colliding with anything, with g constant at 9.8 m/s², how high would it rise? (R = 8.314 J/(mol·K))',
      },
      choices: ['191 km', '95.4 m', '63.6 km', '95.4 km', NONE],
      answer: 3,
      explain: {
        th: 'พลังงานจลน์กลายเป็นพลังงานศักย์: `(3/2)k_B T = m₀gh` → `h = 3k_B T/(2m₀g) = 3RT/(2Mg) = (3 × 8.314 × 300)/(2 × 0.0040 × 9.8) ≈ 9.54×10⁴ m = 95.4 km` ความสูงแปรผกผันกับมวลโมเลกุล (191 km ลืมหารด้วย 2, 95.4 m ใช้ M = 4 แทน 0.0040 kg/mol, 63.6 km ใช้ k_{B}T แทน (3/2)k_{B}T)',
        en: 'Kinetic energy becomes potential energy: `(3/2)k_B T = m₀gh` → `h = 3k_B T/(2m₀g) = 3RT/(2Mg) = (3 × 8.314 × 300)/(2 × 0.0040 × 9.8) ≈ 9.54×10⁴ m = 95.4 km`; the height goes inversely with the molecular mass. (191 km forgets to divide by 2; 95.4 m uses M = 4 instead of 0.0040 kg/mol; 63.6 km uses k_{B}T instead of (3/2)k_{B}T.)',
      },
      lesson: 'tang/physics/kinetic-theory',
      calc: { got: () => (3 * 8.314 * 300) / (2 * 0.004 * 9.8) / 1000, want: 95.4, tol: 0.05 },
    },
  ],
};

// ─── Ch. 18 · Heat quantities ────────────────────────────────────────────────

const heatQuantities: Lesson = {
  id: 'heat',
  title: { th: 'ปริมาณความร้อน ความร้อนแฝง และความชื้น', en: 'Heat quantities, latent heat and humidity' },
  summary: {
    th: 'พลังงานความร้อนกับความร้อน หน่วยจูล แคลอรี และ Btu ความจุความร้อนจำเพาะ Q = mcΔT ความร้อนแฝงของการหลอมเหลว การกลายเป็นไอ และการระเหิด โจทย์แคลอริมิเตอร์ (รวมกรณีน้ำแข็งละลายไม่หมด) ความชื้นสัมบูรณ์ ความชื้นสัมพัทธ์ และจุดน้ำค้าง',
    en: 'Thermal energy and heat, the joule, calorie and Btu, specific heat Q = mcΔT, latent heats of fusion, vaporization and sublimation, calorimetry (including ice that does not all melt), absolute humidity, relative humidity and the dew point.',
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: มีข้อเรื่องจุดน้ำค้าง (ในส่วนความรู้ทั่วไป)', en: '2025 paper: a dew-point question (in the general-knowledge part)' },
  group: PHY.heat,
  ref: SCHAUM(18),
  covers: ['S18:thermal-energy', 'S18:heat', 'S18:specific-heat', 'S18:heat-gained-or-lost', 'S18:heat-of-fusion', 'S18:heat-of-vaporization', 'S18:heat-of-sublimation', 'S18:calorimetry-problems', 'S18:absolute-humidity', 'S18:relative-humidity', 'S18:dew-point'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Thermal energy', th: 'พลังงานความร้อน (พลังงานภายในจากการเคลื่อนที่ของอนุภาค)' },
        { en: 'Heat (Q)', th: 'ความร้อน', note: { th: 'พลังงานที่ถ่ายโอนเพราะอุณหภูมิต่างกัน', en: 'energy transferred because of a temperature difference' } },
        { en: 'Calorie (cal) / kilocalorie (kcal, Cal)', th: 'แคลอรี / กิโลแคลอรี', note: { th: '1 cal = 4.184 J, 1 Cal (อาหาร) = 1 kcal', en: '1 cal = 4.184 J; 1 food Calorie = 1 kcal' } },
        { en: 'British thermal unit (Btu)', th: 'บีทียู', note: { th: '1 Btu = 1054 J', en: '1 Btu = 1054 J' } },
        { en: 'Specific heat capacity (c)', th: 'ความจุความร้อนจำเพาะ' },
        { en: 'Heat capacity (C = mc)', th: 'ความจุความร้อน' },
        { en: 'Latent heat', th: 'ความร้อนแฝง' },
        { en: 'Heat of fusion (L_f)', th: 'ความร้อนแฝงของการหลอมเหลว' },
        { en: 'Heat of vaporization (L_v)', th: 'ความร้อนแฝงของการกลายเป็นไอ' },
        { en: 'Heat of sublimation', th: 'ความร้อนแฝงของการระเหิด' },
        { en: 'Calorimeter / water equivalent', th: 'แคลอริมิเตอร์ / มวลน้ำสมมูล' },
        { en: 'Absolute humidity', th: 'ความชื้นสัมบูรณ์' },
        { en: 'Relative humidity (RH)', th: 'ความชื้นสัมพัทธ์' },
        { en: 'Dew point', th: 'จุดน้ำค้าง' },
      ],
    },

    { kind: 'heading', text: { th: '1. พลังงานความร้อน (Thermal energy)', en: '1. Thermal energy' } },
    {
      kind: 'text',
      body: {
        th: '**พลังงานความร้อน (thermal energy)** คือพลังงานจลน์แบบสุ่มของอนุภาคทั้งหลายที่ประกอบเป็นระบบ (อิเล็กตรอน ไอออน อะตอม โมเลกุล) ยิ่งอนุภาควิ่งหรือสั่นแรง พลังงานความร้อนยิ่งมาก วัตถุใหญ่ที่อุ่นเล็กน้อย (ทะเลสาบ) มีพลังงานความร้อนมากกว่าวัตถุเล็กที่ร้อนจัด (ไม้ขีดที่ติดไฟ) เพราะพลังงานความร้อนขึ้นกับทั้งอุณหภูมิและจำนวนอนุภาค ขณะที่อุณหภูมิบอกแค่ "ค่าเฉลี่ยต่ออนุภาค"',
        en: '**Thermal energy** is the random kinetic energy of the particles that make up a system (electrons, ions, atoms, molecules). The harder they fly or vibrate, the more thermal energy. A large, slightly warm object (a lake) holds more thermal energy than a small, very hot one (a lit match), because thermal energy depends on both temperature and the number of particles, while temperature is only the "average per particle".',
      },
    },

    { kind: 'heading', text: { th: '2. ความร้อน (Heat)', en: '2. Heat' } },
    {
      kind: 'text',
      body: {
        th: '**ความร้อน (heat)** คือพลังงานความร้อนที่ **กำลังถ่ายโอน** จากระบบที่อุณหภูมิสูงกว่าไปยังระบบที่สัมผัสกันและอุณหภูมิต่ำกว่า วัตถุ "มี" พลังงานความร้อน แต่ไม่ได้ "มี" ความร้อน ความร้อนคือพลังงานที่เคลื่อนย้าย เหมือนงานคือพลังงานที่ส่งด้วยแรง\n\nหน่วย SI ของความร้อนคือ **จูล (J)** หน่วยอื่นที่ต้องแปลงได้:\n\n- **แคลอรี (cal):** `1 cal = 4.184 J` (เดิมนิยามเป็นความร้อนที่ทำให้น้ำ 1 g ร้อนขึ้น 1 °C)\n- **Calorie ของนักโภชนาการ (Cal ตัว C ใหญ่):** คือกิโลแคลอรี `1 {Cal} = 1 kcal = 1000 cal = 4184 J`\n- **Btu:** `1 {Btu} = 1054 J` (ใช้กับเครื่องปรับอากาศ)',
        en: '**Heat** is thermal energy **in transit** from a system at a higher temperature to a system in contact with it at a lower temperature. An object "has" thermal energy but does not "have" heat; heat is energy on the move, just as work is energy passed on by a force.\n\nThe SI unit of heat is the **joule (J)**. Other units to convert:\n\n- **calorie (cal):** `1 cal = 4.184 J` (originally the heat to warm 1 g of water by 1 °C).\n- **the nutritionist’s Calorie (capital C):** a kilocalorie, `1 {Cal} = 1 kcal = 1000 cal = 4184 J`.\n- **Btu:** `1 {Btu} = 1054 J` (used for air conditioners).',
      },
    },
    { kind: 'formula', label: { th: 'การแปลงหน่วยพลังงานความร้อน', en: 'Heat unit conversions' }, expr: '1 cal = 4.184 J      1 kcal = 1 {Cal} = 4184 J      1 {Btu} = 1054 J', vars: [{ sym: '{Cal}', meaning: { th: 'แคลอรีบนฉลากอาหาร = kcal', en: 'food-label Calorie = kcal' } }] },

    { kind: 'heading', text: { th: '3. ความจุความร้อนจำเพาะ (Specific heat)', en: '3. Specific heat' } },
    {
      kind: 'text',
      body: {
        th: '**ความจุความร้อนจำเพาะ c** คือความร้อนที่ต้องใช้ทำให้สารมวล 1 หน่วย ร้อนขึ้น 1 องศา `c = ΔQ/(mΔT)` หน่วย J/(kg·K) ซึ่งเท่ากับ J/(kg·°C) หรือ cal/(g·°C) โดย `1 cal/(g·°C) = 4184 J/(kg·°C)`\n\nสารแต่ละชนิดมีค่า c ประจำตัว (เปลี่ยนตามอุณหภูมิเล็กน้อย) **น้ำมี c สูงมาก** ราว 4180 J/(kg·K) = 1.00 cal/(g·°C) ขณะที่อะลูมิเนียมราว 900 ทองแดงราว 385 น้ำจึงร้อนช้าเย็นช้า ทะเลทำให้อากาศชายฝั่งอบอุ่นสม่ำเสมอ และน้ำเป็นสารหล่อเย็นที่ดี\n\nความหมายเชิงสัญชาตญาณ: ให้ความร้อนเท่ากันกับมวลเท่ากัน สารที่ c น้อยจะร้อนขึ้นมาก (ΔT แปรผกผันกับ c)\n\n**ความจุความร้อน (heat capacity)** ของวัตถุทั้งชิ้น `C = mc` (J/K) โจทย์บางข้อให้ "แคลอริมิเตอร์มีมวลน้ำสมมูล (water equivalent) 40 g" แปลว่าแคลอริมิเตอร์ดูดความร้อนได้เท่ากับน้ำ 40 g ให้คิดเหมือนมีน้ำเพิ่มอีก 40 g',
        en: 'The **specific heat c** is the heat needed to warm unit mass of a substance by one degree: `c = ΔQ/(mΔT)`, in J/(kg·K), which is the same as J/(kg·°C), or in cal/(g·°C), with `1 cal/(g·°C) = 4184 J/(kg·°C)`.\n\nEach substance has its own c (varying a little with temperature). **Water’s is very high**, about 4180 J/(kg·K) = 1.00 cal/(g·°C), against about 900 for aluminium and 385 for copper. So water warms and cools slowly, the sea keeps coastal weather mild, and water makes a good coolant.\n\nThe intuition: give equal masses equal heat, and the low-c substance warms more (ΔT is inversely proportional to c).\n\nThe **heat capacity** of a whole object is `C = mc` (J/K). Some problems say "the calorimeter has a water equivalent of 40 g": it soaks up heat like 40 g of water, so treat it as 40 g of extra water.',
      },
    },

    { kind: 'heading', text: { th: '4. ความร้อนที่ได้รับหรือสูญเสีย (Heat gained or lost)', en: '4. Heat gained or lost' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อวัตถุ **ไม่เปลี่ยนสถานะ** และอุณหภูมิเปลี่ยน ΔT ความร้อนที่เกี่ยวข้องคือ `ΔQ = mcΔT`\n\n**เครื่องหมายสำคัญมาก:** `ΔT = T_{สุดท้าย} − T_{เริ่มต้น}` ร้อนขึ้น ΔT บวก ΔQ บวก (ได้รับความร้อน) เย็นลง ΔT ลบ ΔQ ลบ (สูญเสียความร้อน) ถ้าใช้ค่า c เป็น J/(kg·K) ต้องใช้ m เป็น kg ถ้าใช้ cal/(g·°C) ต้องใช้ m เป็น g\n\nโจทย์พลังงานแบบอื่นที่ลงท้ายด้วย mcΔT: เครื่องทำความร้อนกำลัง P ทำงานนาน t ให้ความร้อน `Q = Pt` · กระสุนหยุดในเป้า พลังงานจลน์ ½mv² กลายเป็นความร้อนในกระสุน (มวลตัดกัน `ΔT = v²/(2c)` ใช้ c เป็น J/(kg·K)) · น้ำตกสูง h `ΔT = gh/c` · พลังงานจากอาหารเป็น Calorie\n\n**เมื่อความร้อนเข้าเป้าหมายไม่หมด (ประสิทธิภาพ η):** เชื้อเพลิงมวล m_f ที่มีความร้อนจากการเผาไหม้ H (J/kg) ให้ความร้อน m_{f}H แต่ถ้ามีเพียงสัดส่วน η ที่เข้าไปในน้ำ ต้องเขียน `η·m_f·H = mcΔT` เช่นเดียวกับสว่านหรือมอเตอร์ที่พลังงานเพียง 75% กลายเป็นความร้อนในชิ้นงาน `η·P·t = mcΔT` ลืม η จะได้เชื้อเพลิงน้อยเกินจริง',
        en: 'When an object **does not change phase** and its temperature changes by ΔT, the heat involved is `ΔQ = mcΔT`.\n\n**The sign matters:** `ΔT = T_final − T_initial`. Warming gives a positive ΔT and ΔQ (heat gained); cooling gives a negative ΔT and ΔQ (heat lost). With c in J/(kg·K) use m in kg; with c in cal/(g·°C) use m in g.\n\nOther energy problems that end in mcΔT: a heater of power P running for time t gives `Q = Pt` · a bullet stopping in a target turns ½mv² into heat in the bullet (mass cancels: `ΔT = v²/(2c)`, with c in J/(kg·K)) · water falling a height h, `ΔT = gh/c` · food energy in Calories.\n\n**When not all the heat reaches its target (efficiency η):** a fuel mass m_f with heat of combustion H (J/kg) releases m_{f}H, but if only a fraction η goes into the water, write `η·m_f·H = mcΔT`. Likewise a drill or motor that turns only 75% of its energy into heat in the work piece: `η·P·t = mcΔT`. Forget η and you underestimate the fuel needed.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความร้อนเมื่ออุณหภูมิเปลี่ยน (ไม่เปลี่ยนสถานะ)', en: 'Heat for a temperature change (no phase change)' },
      expr: 'ΔQ = m · c · ΔT      Q = P · t',
      vars: [
        { sym: 'm', meaning: { th: 'มวล (kg)', en: 'mass (kg)' } },
        { sym: 'c', meaning: { th: 'ความจุความร้อนจำเพาะ J/(kg·K) เช่น น้ำ 4180, น้ำแข็ง ~2100, ไอน้ำ ~2010, อะลูมิเนียม ~900, เหล็ก ~450, ทองแดง ~385', en: 'specific heat in J/(kg·K), e.g. water 4180, ice ~2100, steam ~2010, aluminium ~900, iron ~450, copper ~385' } },
        { sym: 'ΔT', meaning: { th: '`T_{สุดท้าย} − T_{เริ่มต้น}` (มีเครื่องหมาย)', en: '`T_final − T_initial` (signed)' } },
        { sym: 'P, t', meaning: { th: 'กำลังของเครื่องทำความร้อน (W) และเวลา (s)', en: 'heater power (W) and time (s)' } },
      ],
    },

    { kind: 'heading', text: { th: '5. ความร้อนแฝงของการหลอมเหลว (Heat of fusion)', en: '5. Heat of fusion' } },
    {
      kind: 'text',
      body: {
        th: '**ความร้อนแฝงของการหลอมเหลว L_f** คือความร้อนที่ใช้หลอมของแข็งมวล 1 หน่วยให้เป็นของเหลว **โดยอุณหภูมิไม่เปลี่ยน** และเท่ากับความร้อนที่ของเหลวมวล 1 หน่วย **ปล่อยออกมา** เมื่อแข็งตัวที่อุณหภูมิเดียวกัน น้ำแข็งที่ 0 °C: `L_f ≈ 335 kJ/kg = 80 cal/g`\n\nทำไมอุณหภูมิไม่ขึ้นทั้งที่ให้ความร้อน: พลังงานถูกใช้ทำลายพันธะที่ยึดโมเลกุลไว้ในผลึก (เพิ่มพลังงานศักย์) ไม่ได้เพิ่มพลังงานจลน์ จึงเรียกว่า "แฝง" (ซ่อนอยู่ ไม่แสดงเป็นอุณหภูมิ)',
        en: 'The **heat of fusion L_f** is the heat needed to melt unit mass of a solid **at constant temperature**, and it equals the heat **given off** by unit mass of the liquid as it freezes at that temperature. Ice at 0 °C: `L_f ≈ 335 kJ/kg = 80 cal/g`.\n\nWhy the temperature does not rise while heat goes in: the energy breaks the bonds holding molecules in the crystal (raising potential energy), not their kinetic energy. Hence "latent", hidden, not showing up as temperature.',
      },
    },

    { kind: 'heading', text: { th: '6. ความร้อนแฝงของการกลายเป็นไอ (Heat of vaporization)', en: '6. Heat of vaporization' } },
    {
      kind: 'text',
      body: {
        th: '**ความร้อนแฝงของการกลายเป็นไอ L_v** คือความร้อนที่ใช้ทำให้ของเหลวมวล 1 หน่วยกลายเป็นไอที่อุณหภูมิคงที่ (และเท่ากับความร้อนที่ไอปล่อยออกมาเมื่อควบแน่น) น้ำที่ 100 °C: `L_v ≈ 2.26 MJ/kg = 540 cal/g` **มากกว่า L_f เกือบ 7 เท่า** เพราะต้องแยกโมเลกุลออกจากกันโดยสิ้นเชิง (ที่อุณหภูมิร่างกาย L_v ของน้ำราว 2.4 MJ/kg หรือ 580–600 cal/g)\n\nผลที่เห็นในชีวิตจริง: **ไอน้ำ 100 °C ลวกผิวรุนแรงกว่าน้ำ 100 °C มาก** เพราะไอที่ควบแน่นบนผิวปล่อย L_v ก่อน แล้วยังปล่อย mcΔT ตอนเย็นตัวอีก เหงื่อระเหยดึงความร้อนออกจากร่างกาย ในอุตุนิยมวิทยา ไอน้ำที่ควบแน่นเป็นเมฆปล่อยความร้อนแฝงออกมา เป็นเชื้อเพลิงของพายุฝนฟ้าคะนอง',
        en: 'The **heat of vaporization L_v** is the heat needed to turn unit mass of liquid into vapour at constant temperature (equal to the heat released when the vapour condenses). Water at 100 °C: `L_v ≈ 2.26 MJ/kg = 540 cal/g`, **almost 7 times L_f**, because the molecules must be pulled completely apart. (At body temperature water’s L_v is about 2.4 MJ/kg, or 580–600 cal/g.)\n\nWhere you see it: **steam at 100 °C scalds far worse than water at 100 °C**, because steam condensing on skin first releases L_v and then mcΔT as it cools. Evaporating sweat carries heat away from the body. In meteorology, water vapour condensing into cloud releases latent heat, the fuel of thunderstorms.',
      },
    },

    { kind: 'heading', text: { th: '7. ความร้อนแฝงของการระเหิด (Heat of sublimation)', en: '7. Heat of sublimation' } },
    {
      kind: 'text',
      body: {
        th: '**ความร้อนแฝงของการระเหิด** คือความร้อนที่ใช้เปลี่ยนของแข็งมวล 1 หน่วยเป็นแก๊สโดยตรง (ไม่ผ่านของเหลว) ที่อุณหภูมิคงที่ ตัวอย่าง: น้ำแข็งแห้ง (CO₂ แข็ง) กลายเป็นแก๊ส ลูกเหม็นค่อย ๆ หายไป กระบวนการย้อนกลับ (แก๊ส → ของแข็งโดยตรง) เรียกว่า **การระเหิดกลับ (deposition)** เช่น น้ำค้างแข็ง (frost) ที่เกาะบนปีกเครื่องบินในคืนที่หนาวและฟ้าโปร่ง ซึ่งต้องกำจัดออกก่อนบินเพราะทำให้ผิวปีกขรุขระ แรงยกลดลง\n\nเพราะการระเหิด = หลอมเหลว + กลายเป็นไอ ความร้อนแฝงของการระเหิดจึงประมาณเท่ากับ L_f + L_v',
        en: 'The **heat of sublimation** is the heat needed to turn unit mass of a solid straight into gas (skipping the liquid) at constant temperature. Examples: dry ice (solid CO₂) turning to gas; mothballs slowly vanishing. The reverse (gas straight to solid) is **deposition**, e.g. frost forming on an aircraft’s wings on a cold, clear night; it must be removed before flight because the rough surface spoils lift.\n\nSince sublimation = melting + vaporizing, the heat of sublimation is roughly L_f + L_v.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความร้อนแฝง (อุณหภูมิคงที่ระหว่างเปลี่ยนสถานะ)', en: 'Latent heat (temperature constant during a phase change)' },
      expr: 'Q = m · L\nL_f ({ice}, 0 °C) = 335 kJ/kg = 80 cal/g\nL_v (water, 100 °C) = 2.26 MJ/kg = 540 cal/g',
      vars: [
        { sym: 'L', meaning: { th: 'ความร้อนแฝงที่ใช้กับการเปลี่ยนสถานะนั้น (J/kg)', en: 'the latent heat for that change of phase (J/kg)' } },
        { sym: 'm', meaning: { th: 'มวลที่เปลี่ยนสถานะจริง (อาจไม่ใช่มวลทั้งหมด)', en: 'the mass that actually changes phase (not always all of it)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-heating',
      params: { m: 0.5, P: 2 },
      caption: {
        th: 'น้ำแข็ง −20 °C ได้รับความร้อนสม่ำเสมอจนเป็นไอ 120 °C ช่วงราบคือการเปลี่ยนสถานะ อุณหภูมิไม่ขึ้นทั้งที่ยังให้ความร้อนอยู่ สังเกตว่าช่วงเดือด (L_v) ยาวกว่าทุกช่วงรวมกัน ลองเพิ่มมวลเป็น 2 เท่า ความร้อนทุกช่วงเป็น 2 เท่า',
        en: 'Ice at −20 °C heated steadily into steam at 120 °C. The flat parts are phase changes: heat goes in, yet the temperature stays put. The boiling plateau (L_v) is longer than all the other stages together. Double the mass and every stage needs twice the heat.',
      },
    },

    { kind: 'heading', text: { th: '8. โจทย์แคลอริมิเตอร์ (Calorimetry problems)', en: '8. Calorimetry problems' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์แคลอริมิเตอร์คือการแบ่งพลังงานความร้อนระหว่างของร้อนกับของเย็นในภาชนะที่ไม่มีความร้อนรั่ว พลังงานอนุรักษ์ จึงเขียนได้ว่า **ผลรวมความร้อนที่เปลี่ยนของทุกวัตถุ = 0** (ของร้อนเสียความร้อน ΔQ < 0 เท่ากับที่ของเย็นได้รับ ΔQ > 0)\n\nวิธีทำที่ไม่สับสนเครื่องหมาย: ใช้ `ΔT = T_f − T_i` ของทุกวัตถุ แล้วบวกทุกเทอมให้เท่ากับศูนย์ `Σ m c (T_f − T_i) + Σ (±mL) = 0` (หลอมเหลว/กลายเป็นไอ ใส่ +mL, แข็งตัว/ควบแน่น ใส่ −mL) จากนั้นแก้หา T_f\n\nกรณีพิเศษที่ต้องรู้:\n\n- วัตถุเหมือนกันสองชิ้น (m, c เท่ากัน): T_f = ค่าเฉลี่ยของอุณหภูมิ\n- ของเหลวเป็นน้ำทั้งหมด (กาแฟ นม): c ตัดกัน เหลือ `T_f = Σ mT / Σ m`\n- หา c ของโลหะ: ใส่โลหะร้อนในน้ำ วัดอุณหภูมิสุดท้าย แล้วแก้หา c\n- หาความร้อนจากการเผาไหม้ต่อกรัม: ความร้อนที่น้ำและแคลอริมิเตอร์ได้รับ ÷ มวลเชื้อเพลิง\n\n**กับดักน้ำแข็ง:** เมื่อผสมน้ำแข็งกับน้ำ ให้ **ตรวจก่อนว่าความร้อนพอหลอมน้ำแข็งหมดหรือไม่** เทียบความร้อนที่น้ำอุ่นปล่อยได้เมื่อเย็นลงถึง 0 °C กับ `m_{น้ำแข็ง} × L_f` ถ้าไม่พอ อุณหภูมิสุดท้ายคือ **0 °C** และมีน้ำแข็งเหลือ หามวลที่ละลายจาก `m = Q_{ที่มี}/L_f` ถ้าคำนวณแบบปกติแล้วได้ T_f ต่ำกว่า 0 °C แปลว่าสมมติผิด (ทำนองเดียวกันกับไอน้ำที่ผ่านเข้าไปในน้ำเย็น ถ้าได้ T_f เกิน 100 °C แปลว่าไอน้ำควบแน่นไม่หมด T_f = 100 °C)',
        en: 'Calorimetry shares thermal energy between hot and cold objects in a container that loses no heat. Energy is conserved, so **the sum of the heat changes of all objects = 0** (the heat lost by the hot ones, ΔQ < 0, equals the heat gained by the cold ones, ΔQ > 0).\n\nA routine with no sign confusion: use `ΔT = T_f − T_i` for every object and set the sum of all terms to zero, `Σ m c (T_f − T_i) + Σ (±mL) = 0` (+mL for melting/boiling, −mL for freezing/condensing), then solve for T_f.\n\nSpecial cases to know:\n\n- Two identical objects (same m and c): T_f is the average of their temperatures.\n- All liquids are water (coffee, milk): c cancels, leaving `T_f = Σ mT / Σ m`.\n- Finding a metal’s c: drop the hot metal in water, measure the final temperature, solve for c.\n- Heat of combustion per gram: heat gained by the water and calorimeter ÷ mass of fuel.\n\n**The ice trap:** when ice is mixed with water, **first check whether there is enough heat to melt all the ice**. Compare the heat the warm water can give up cooling to 0 °C with `m_ice × L_f`. If it is not enough, the final temperature is **0 °C** with ice left over, and the mass melted is `m = Q_available/L_f`. If the ordinary calculation gives T_f below 0 °C, the assumption was wrong. (Likewise for steam bubbled into cold water: a T_f above 100 °C means not all the steam condenses, and T_f = 100 °C.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการแคลอริมิเตอร์', en: 'The calorimetry equation' },
      expr: 'Σ ΔQ = 0\nΣ m c (T_f − T_i) + Σ (±m L) = 0',
      vars: [
        { sym: 'T_f', meaning: { th: 'อุณหภูมิสุดท้ายร่วมกันของทุกวัตถุ', en: 'the common final temperature of all objects' } },
        { sym: '±mL', meaning: { th: '+ เมื่อดูดความร้อนเปลี่ยนสถานะ (หลอม/เดือด) − เมื่อคายความร้อน (แข็งตัว/ควบแน่น)', en: '+ when a phase change absorbs heat (melt/boil), − when it releases heat (freeze/condense)' } },
      ],
    },

    { kind: 'heading', text: { th: '9. ความชื้นสัมบูรณ์ (Absolute humidity)', en: '9. Absolute humidity' } },
    {
      kind: 'text',
      body: {
        th: '**ความชื้นสัมบูรณ์** คือมวลของไอน้ำต่อหนึ่งหน่วยปริมาตรของอากาศ หน่วยเช่น kg/m³ หรือ g/m³ (หรือ g/cm³) มวลไอน้ำทั้งหมดในห้อง = ความชื้นสัมบูรณ์ × ปริมาตรห้อง\n\nอากาศที่อุณหภูมิหนึ่งรับไอน้ำได้ไม่เกินค่าหนึ่ง เรียกว่า **อากาศอิ่มตัว (saturated)** และ **อากาศร้อนรับไอน้ำได้มากกว่าอากาศเย็น** มาก เช่น อากาศอิ่มตัวที่ 30 °C มีไอน้ำราว 30 g/m³ แต่ที่ 0 °C เพียงราว 5 g/m³',
        en: '**Absolute humidity** is the mass of water vapour per unit volume of air, in kg/m³ or g/m³ (or g/cm³). The total vapour in a room = absolute humidity × room volume.\n\nAt any temperature air can hold only so much vapour; then it is **saturated**. And **warm air can hold far more than cold air**: saturated air at 30 °C holds about 30 g/m³ of vapour, at 0 °C only about 5 g/m³.',
      },
    },

    { kind: 'heading', text: { th: '10. ความชื้นสัมพัทธ์ (Relative humidity)', en: '10. Relative humidity' } },
    {
      kind: 'text',
      body: {
        th: '**ความชื้นสัมพัทธ์ (RH)** = มวลไอน้ำต่อปริมาตรที่ **มีอยู่จริง** ÷ มวลไอน้ำต่อปริมาตรของ **อากาศอิ่มตัวที่อุณหภูมิเดียวกัน** คูณ 100 ถ้าเป็นเปอร์เซ็นต์\n\nผลสำคัญ: ถ้าอากาศร้อนขึ้นโดยไม่มีน้ำเพิ่ม ความชื้นสัมบูรณ์เท่าเดิมแต่ค่าอิ่มตัวสูงขึ้น **RH จึงลดลง** (ห้องปรับอากาศที่ทำความร้อนในฤดูหนาวจึงแห้ง) กลับกัน อากาศเย็นลง RH สูงขึ้น จนแตะ 100% ที่จุดน้ำค้าง\n\nโจทย์ระบบปรับอากาศ: หามวลไอน้ำต่อ m³ ก่อนและหลัง ระวังว่าอากาศ 1 m³ ที่ร้อนขึ้น (ความดันคงที่) จะขยายเป็น `T₂/T₁` m³ ตามกฎของชาร์ลส์',
        en: '**Relative humidity (RH)** = vapour mass per volume **actually present** ÷ vapour mass per volume in **saturated air at the same temperature**, × 100 for a percentage.\n\nThe key consequence: if air warms with no water added, its absolute humidity stays the same but the saturation value rises, so **RH falls** (a heated room in winter feels dry). Conversely, cooling raises the RH until it reaches 100% at the dew point.\n\nAir-conditioning problems: find the vapour mass per m³ before and after, remembering that 1 m³ of air warmed at constant pressure grows to `T₂/T₁` m³ (Charles’ law).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความชื้นสัมพัทธ์', en: 'Relative humidity' },
      expr: 'RH = (vapour density present) / (saturated vapour density {at same} T) × 100%\nRH = ρ_sat(T_dew) / ρ_sat(T_air) × 100%',
      vars: [
        { sym: 'ρ_sat(T)', meaning: { th: 'มวลไอน้ำต่อ m³ ของอากาศอิ่มตัวที่อุณหภูมิ T (ดูจากตาราง)', en: 'vapour mass per m³ of saturated air at temperature T (from a table)' } },
        { sym: 'T_dew', meaning: { th: 'จุดน้ำค้าง', en: 'dew point' } },
      ],
    },

    { kind: 'heading', text: { th: '11. จุดน้ำค้าง (Dew point)', en: '11. Dew point' } },
    {
      kind: 'text',
      body: {
        th: 'อากาศเย็นที่อิ่มตัวมีไอน้ำน้อยกว่าอากาศร้อนที่อิ่มตัว เมื่อทำให้อากาศเย็นลง (โดยไอน้ำเท่าเดิม) จะถึงอุณหภูมิหนึ่งที่อากาศอิ่มตัวพอดี อุณหภูมินี้คือ **จุดน้ำค้าง (dew point)** ถ้าเย็นต่ำกว่านี้ ไอน้ำจะควบแน่นออกมาเป็นน้ำค้าง หมอก หรือเมฆ (ถ้าต่ำกว่า 0 °C เป็นน้ำค้างแข็ง)\n\n- จุดน้ำค้าง **ไม่เคยสูงกว่า** อุณหภูมิอากาศ และ **เท่ากันได้** เมื่ออากาศอิ่มตัว (RH = 100%) ข้อนี้ออกในข้อสอบ 2025\n- แก้วน้ำเย็นที่มีหยดน้ำเกาะด้านนอก: ผิวแก้วเย็นกว่าจุดน้ำค้างของอากาศรอบ ๆ\n- เพราะที่จุดน้ำค้างอากาศอิ่มตัว ไอน้ำที่มีอยู่จริง = ρ_sat(T_dew) จึงได้ `RH = ρ_sat(T_dew)/ρ_sat(T_{อากาศ})`\n\n**ในการบิน:** METAR รายงานอุณหภูมิ/จุดน้ำค้างคู่กัน เช่น 28/20 **ช่องห่าง (spread)** ยิ่งแคบ ยิ่งเสี่ยงหมอกและเมฆต่ำ ฐานเมฆคิวมูลัสเหนือพื้น (AGL) ประมาณได้ด้วยกฎง่าย ๆ (rule of thumb เป็นค่าประมาณเท่านั้น): **ความสูงฐานเมฆ ≈ ช่องห่าง (°C) × 400 ft** หรือ ≈ ช่องห่าง × 125 m (เหตุผล: อากาศที่ยกตัวขณะยังไม่อิ่มตัวเย็นลงราว 3 °C ต่อ 1000 ft ส่วนจุดน้ำค้างของมันลดเพียงราว 0.5 °C ต่อ 1000 ft ทั้งสองจึงเข้าใกล้กันราว 2.5 °C ต่อ 1000 ft และเมฆเริ่มก่อตัวตรงที่ทั้งสองเท่ากัน) อากาศชื้นยังเสี่ยงต่อ **การเกิดน้ำแข็งในคาร์บูเรเตอร์** ของเครื่องยนต์ลูกสูบ เพราะอากาศเย็นลงเมื่อผ่านคอคอดจนต่ำกว่าจุดน้ำค้างและจุดเยือกแข็ง',
        en: 'Cold saturated air holds less vapour than warm saturated air. Cool some air (keeping its vapour) and at some temperature it becomes exactly saturated: the **dew point**. Cool it further and vapour condenses out as dew, fog or cloud (as frost below 0 °C).\n\n- The dew point is **never above** the air temperature, and **can equal it** when the air is saturated (RH = 100%). This was on the 2025 paper.\n- A cold glass beading with water outside: its surface is below the dew point of the surrounding air.\n- At the dew point the air is saturated, so the vapour actually present = ρ_sat(T_dew), giving `RH = ρ_sat(T_dew)/ρ_sat(T_air)`.\n\n**In aviation:** a METAR gives temperature/dew point together, e.g. 28/20. The narrower the **spread**, the higher the risk of fog and low cloud. The cumulus base above ground (AGL) can be estimated with a rule of thumb (an approximation only): **cloud base ≈ spread (°C) × 400 ft**, or ≈ spread × 125 m. (Why: rising unsaturated air cools by about 3 °C per 1000 ft while its dew point falls only about 0.5 °C per 1000 ft, so the two close up at about 2.5 °C per 1000 ft, and cloud forms where they meet.) Humid air also brings **carburettor icing** in piston engines, because air cooling through the venturi drops below its dew point and below freezing.',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'เครื่องต้มน้ำในครัวบนเครื่องบินกำลัง 1.5 kW ต้มน้ำ 2.0 kg จาก 20 °C เป็น 95 °C ใช้เวลาเท่าใด (c น้ำ = 4180 J/(kg·K) ไม่มีความร้อนสูญเสีย)',
        en: 'A 1.5 kW galley water boiler heats 2.0 kg of water from 20 °C to 95 °C. How long does it take? (c of water = 4180 J/(kg·K); no heat lost)',
      },
      choices: ['557 s', '418 s', '627 s', '7.0 s', NONE],
      answer: 1,
      steps: [
        { th: 'ความร้อนที่ต้องใช้: `Q = mcΔT = 2.0 × 4180 × (95 − 20) = 627,000 J`', en: 'Heat needed: `Q = mcΔT = 2.0 × 4180 × (95 − 20) = 627,000 J`.' },
        { th: '`t = Q/P = 627,000/1500 = 418 s` (ราว 7.0 นาที) ตอบ B', en: '`t = Q/P = 627,000/1500 = 418 s` (about 7.0 minutes). Answer B.' },
        { th: '557 s ใช้ ΔT = 100, 627 s ใช้ P = 1 kW และ 7.0 s เขียนจำนวนนาทีเป็นวินาที', en: '557 s uses ΔT = 100; 627 s uses P = 1 kW; 7.0 s writes the minutes as seconds.' },
      ],
      calc: { got: () => (2.0 * 4180 * (95 - 20)) / 1500, want: 418, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ใส่ชิ้นอะลูมิเนียม 200 g ที่ 150 °C ลงในน้ำ 400 g ที่ 20 °C ในภาชนะฉนวน อุณหภูมิสุดท้ายเท่าใด (c อะลูมิเนียม = 900, c น้ำ = 4180 J/(kg·K))',
        en: 'A 200 g piece of aluminium at 150 °C is dropped into 400 g of water at 20 °C in an insulated container. What is the final temperature? (c of aluminium = 900, c of water = 4180 J/(kg·K))',
      },
      choices: ['85.0 °C', '63.3 °C', '20.0 °C', '32.6 °C', NONE],
      answer: 3,
      steps: [
        { th: 'ผลรวมความร้อน = 0: `0.200 × 900 × (T − 150) + 0.400 × 4180 × (T − 20) = 0`', en: 'Sum of heats = 0: `0.200 × 900 × (T − 150) + 0.400 × 4180 × (T − 20) = 0`.' },
        { th: '`180T − 27,000 + 1672T − 33,440 = 0` → `1852T = 60,440` → `T ≈ 32.6 °C` ตอบ D', en: '`180T − 27,000 + 1672T − 33,440 = 0` → `1852T = 60,440` → `T ≈ 32.6 °C`. Answer D.' },
        { th: 'ผลลัพธ์อยู่ใกล้อุณหภูมิน้ำเพราะน้ำมี mc มากกว่าเกือบ 10 เท่า (85.0 °C คือเฉลี่ยธรรมดา 63.3 °C ถ่วงด้วยมวลแต่ลืม c)', en: 'The answer sits near the water’s temperature because the water’s mc is almost 10 times larger. (85.0 °C is a plain average; 63.3 °C weights by mass but forgets c.)' },
      ],
      calc: { got: () => (0.2 * 900 * 150 + 0.4 * 4180 * 20) / (0.2 * 900 + 0.4 * 4180), want: 32.6, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ต้องใช้ความร้อนเท่าใดเปลี่ยนน้ำแข็ง 0.50 kg ที่ −10 °C เป็นไอน้ำ 100 °C ทั้งหมด (c น้ำแข็ง = 2100, c น้ำ = 4180 J/(kg·K), L_f = 335 kJ/kg, L_v = 2.26 MJ/kg)',
        en: 'How much heat turns 0.50 kg of ice at −10 °C completely into steam at 100 °C? (c of ice = 2100, c of water = 4180 J/(kg·K), L_f = 335 kJ/kg, L_v = 2.26 MJ/kg)',
      },
      choices: ['1.52 MJ', '0.22 MJ', '0.39 MJ', '1.30 MJ', NONE],
      answer: 0,
      steps: [
        { th: 'แบ่งเป็นสี่ช่วง: อุ่นน้ำแข็ง `0.50 × 2100 × 10 = 10,500 J` · หลอม `0.50 × 335,000 = 167,500 J`', en: 'Four stages: warm the ice `0.50 × 2100 × 10 = 10,500 J` · melt it `0.50 × 335,000 = 167,500 J`.' },
        { th: 'อุ่นน้ำ 0 → 100 °C `0.50 × 4180 × 100 = 209,000 J` · กลายเป็นไอ `0.50 × 2,260,000 = 1,130,000 J`', en: 'Warm the water 0 → 100 °C `0.50 × 4180 × 100 = 209,000 J` · boil it `0.50 × 2,260,000 = 1,130,000 J`.' },
        { th: 'รวม `1,517,000 J ≈ 1.52 MJ` ตอบ A ช่วงกลายเป็นไอใช้ถึงสามในสี่ของทั้งหมด (0.39 MJ ลืม L_v, 0.22 MJ ลืมความร้อนแฝงทั้งสอง, 1.30 MJ คิดแต่ความร้อนแฝง)', en: 'Total `1,517,000 J ≈ 1.52 MJ`. Answer A; boiling alone takes three-quarters of it. (0.39 MJ forgets L_v; 0.22 MJ forgets both latent heats; 1.30 MJ counts only the latent heats.)' },
      ],
      calc: { got: () => (0.5 * 2100 * 10 + 0.5 * 3.35e5 + 0.5 * 4180 * 100 + 0.5 * 2.26e6) / 1e6, want: 1.52, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ใส่น้ำแข็ง 100 g ที่ 0 °C ลงในน้ำ 300 g ที่ 20 °C ในภาชนะฉนวน สภาพสุดท้ายเป็นอย่างไร (c น้ำ = 4180 J/(kg·K), L_f = 335 kJ/kg)',
        en: '100 g of ice at 0 °C is put into 300 g of water at 20 °C in an insulated container. What is the final state? (c of water = 4180 J/(kg·K), L_f = 335 kJ/kg)',
      },
      choices: [
        { th: 'น้ำทั้งหมดที่ −5.0 °C', en: 'All water at −5.0 °C' },
        { th: 'น้ำทั้งหมดที่ 15 °C', en: 'All water at 15 °C' },
        { th: '0 °C มีน้ำแข็งเหลือประมาณ 25 g', en: '0 °C with about 25 g of ice left' },
        { th: '0 °C น้ำแข็งละลายหมดพอดี', en: '0 °C with all the ice just melted' },
        NONE,
      ],
      answer: 2,
      steps: [
        { th: '**ตรวจก่อน:** น้ำอุ่นเย็นลงถึง 0 °C ปล่อยความร้อนได้มากสุด `0.300 × 4180 × 20 = 25,080 J` แต่หลอมน้ำแข็งทั้งหมดต้องใช้ `0.100 × 335,000 = 33,500 J`', en: '**Check first:** the warm water can give up at most `0.300 × 4180 × 20 = 25,080 J` cooling to 0 °C, but melting all the ice needs `0.100 × 335,000 = 33,500 J`.' },
        { th: 'ความร้อนไม่พอ อุณหภูมิสุดท้ายจึงเป็น 0 °C น้ำแข็งละลาย `25,080/335,000 = 0.0749 kg ≈ 75 g` เหลือน้ำแข็งราว `100 − 75 = 25 g` ตอบ C', en: 'Not enough, so the final temperature is 0 °C. Ice melted `25,080/335,000 = 0.0749 kg ≈ 75 g`, leaving about `100 − 75 = 25 g`. Answer C.' },
        { th: 'ถ้าคำนวณแบบปกติโดยสมมติว่าละลายหมดจะได้ −5.0 °C ซึ่งเป็นไปไม่ได้ (น้ำเหลวต่ำกว่า 0 °C ในภาชนะที่มีน้ำแข็ง) นี่คือสัญญาณว่าสมมติฐานผิด', en: 'The ordinary calculation, assuming everything melts, gives −5.0 °C, which is impossible (liquid water below 0 °C beside ice): the sign that the assumption was wrong.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'METAR รายงานอุณหภูมิ 30 °C จุดน้ำค้าง 20 °C อากาศอิ่มตัวมีไอน้ำ 30.4 g/m³ ที่ 30 °C และ 17.3 g/m³ ที่ 20 °C ความชื้นสัมพัทธ์เท่าใด',
        en: 'A METAR gives temperature 30 °C and dew point 20 °C. Saturated air holds 30.4 g/m³ of vapour at 30 °C and 17.3 g/m³ at 20 °C. What is the relative humidity?',
      },
      choices: ['176%', '67%', '57%', '43%', NONE],
      answer: 2,
      steps: [
        { th: 'ที่จุดน้ำค้างอากาศอิ่มตัว ไอน้ำที่มีอยู่จริงจึงเท่ากับ 17.3 g/m³', en: 'At the dew point the air is saturated, so the vapour actually present is 17.3 g/m³.' },
        { th: '`RH = 17.3/30.4 × 100% ≈ 57%` ตอบ C', en: '`RH = 17.3/30.4 × 100% ≈ 57%`. Answer C.' },
        { th: '176% กลับเศษส่วน (RH เกิน 100% ไม่ได้) 67% คือ 20/30 ใช้อุณหภูมิแทนความหนาแน่นไอน้ำ ช่องห่าง 10 °C ยังบอกว่าฐานเมฆคิวมูลัสราว 10 × 400 = 4000 ft', en: '176% flips the fraction (RH cannot exceed 100%); 67% is 20/30, temperatures instead of vapour densities. The 10 °C spread also puts the cumulus base near 10 × 400 = 4000 ft.' },
      ],
      calc: { got: () => (17.3 / 30.4) * 100, want: 57, tol: 0.5 },
    },

    {
      kind: 'check',
      q: { th: 'ให้ความร้อนเท่ากันกับอะลูมิเนียม (c = 900) และทองแดง (c = 385 J/(kg·K)) มวลเท่ากัน ข้อใดถูก', en: 'Equal masses of aluminium (c = 900) and copper (c = 385 J/(kg·K)) receive the same heat. Which is true?' },
      choices: [
        { th: 'อะลูมิเนียมร้อนขึ้นมากกว่า 2.3 เท่า', en: 'The aluminium warms 2.3 times as much' },
        { th: 'ทองแดงร้อนขึ้นมากกว่า 2.3 เท่า', en: 'The copper warms 2.3 times as much' },
        { th: 'ร้อนขึ้นเท่ากัน', en: 'They warm equally' },
        { th: 'ทองแดงร้อนขึ้นมากกว่า 5.5 เท่า', en: 'The copper warms 5.5 times as much' },
      ],
      answer: 1,
      why: { th: '`ΔT = Q/(mc)` แปรผกผันกับ c: `ΔT_Cu/ΔT_Al = 900/385 ≈ 2.3` สารที่ c น้อยร้อนเร็ว', en: '`ΔT = Q/(mc)` goes as 1/c: `ΔT_Cu/ΔT_Al = 900/385 ≈ 2.3`. Low-c materials heat up fast.' },
    },
    {
      kind: 'check',
      q: { th: 'ทำไมไอน้ำ 100 °C ลวกผิวรุนแรงกว่าน้ำเดือด 100 °C ที่มวลเท่ากัน', en: 'Why does steam at 100 °C scald worse than the same mass of boiling water at 100 °C?' },
      choices: [
        { th: 'ไอน้ำร้อนกว่า 100 °C เสมอ', en: 'Steam is always hotter than 100 °C' },
        { th: 'ไอน้ำมีความจุความร้อนจำเพาะสูงกว่าน้ำ', en: 'Steam has a higher specific heat than water' },
        { th: 'ไอน้ำวิ่งเร็วกว่าจึงชนผิวแรงกว่า', en: 'Steam moves faster and hits the skin harder' },
        { th: 'ไอน้ำปล่อยความร้อนแฝงของการกลายเป็นไอ (2.26 MJ/kg) ตอนควบแน่นบนผิว ก่อนจะปล่อย mcΔT', en: 'Steam releases the heat of vaporization (2.26 MJ/kg) as it condenses on the skin, before giving up mcΔT' },
      ],
      answer: 3,
      why: { th: 'ไอน้ำ 1 g ที่ควบแน่นปล่อย 540 cal ทันที มากกว่าน้ำ 1 g ที่เย็นลงจาก 100 เป็น 37 °C (63 cal) ถึงราว 9 เท่า', en: '1 g of condensing steam releases 540 cal at once, about 9 times what 1 g of water gives cooling from 100 to 37 °C (63 cal).' },
    },
    {
      kind: 'check',
      q: { th: 'ขนม 500 Calorie (ตามฉลากอาหาร) ให้พลังงานกี่กิโลจูล', en: 'A 500 Calorie snack (food-label Calories) supplies how many kilojoules?' },
      choices: ['2.09 kJ', '2092 kJ', '119 kJ', '500 kJ'],
      answer: 1,
      why: { th: '1 Cal = 1 kcal = 4184 J → `500 × 4184 = 2,092,000 J = 2092 kJ` (2.09 kJ คิดว่า Cal เป็น cal)', en: '1 Cal = 1 kcal = 4184 J → `500 × 4184 = 2,092,000 J = 2092 kJ`. (2.09 kJ treats Cal as cal.)' },
      calc: { got: () => (500 * 4184) / 1000, want: 2092 },
    },
    {
      kind: 'check',
      q: { th: 'ขณะน้ำแข็งกำลังหลอมเหลวที่ 0 °C และได้รับความร้อนต่อเนื่อง พลังงานที่ได้รับไปไหน', en: 'While ice is melting at 0 °C and still receiving heat, where does the energy go?' },
      choices: [
        { th: 'ทำลายพันธะระหว่างโมเลกุล (เพิ่มพลังงานศักย์) อุณหภูมิจึงคงที่', en: 'Into breaking bonds between molecules (raising potential energy), so the temperature stays constant' },
        { th: 'เพิ่มพลังงานจลน์เฉลี่ย อุณหภูมิจึงสูงขึ้นช้า ๆ', en: 'Into average kinetic energy, so the temperature creeps up' },
        { th: 'สูญหายไป ไม่เป็นไปตามกฎอนุรักษ์พลังงาน', en: 'It is lost, breaking energy conservation' },
        { th: 'ทำให้น้ำแข็งขยายตัว', en: 'Into making the ice expand' },
      ],
      answer: 0,
      why: { th: 'ความร้อนแฝงใช้เปลี่ยนโครงสร้าง ไม่ใช่เพิ่มความเร็วโมเลกุล อุณหภูมิจึงไม่ขึ้นจนกว่าจะหลอมหมด (น้ำแข็งที่หลอมยังหดตัวด้วย ไม่ใช่ขยาย)', en: 'Latent heat changes the structure rather than speeding the molecules up, so the temperature holds until all is melted. (Melting ice actually shrinks, not expands.)' },
    },
    {
      kind: 'check',
      q: { th: 'อากาศในห้องถูกทำให้ร้อนขึ้นจาก 15 °C เป็น 25 °C โดยไม่มีไอน้ำเพิ่ม ความชื้นสัมพัทธ์และจุดน้ำค้างเปลี่ยนอย่างไร', en: 'Room air is warmed from 15 °C to 25 °C with no vapour added. What happens to the relative humidity and the dew point?' },
      choices: [
        { th: 'RH เพิ่ม จุดน้ำค้างเพิ่ม', en: 'RH rises, dew point rises' },
        { th: 'RH ลด จุดน้ำค้างลด', en: 'RH falls, dew point falls' },
        { th: 'RH ลด จุดน้ำค้างคงเดิม', en: 'RH falls, dew point unchanged' },
        { th: 'RH คงเดิม จุดน้ำค้างเพิ่ม', en: 'RH unchanged, dew point rises' },
      ],
      answer: 2,
      why: { th: 'ไอน้ำเท่าเดิม จึงอิ่มตัวที่อุณหภูมิเดิม (จุดน้ำค้างไม่เปลี่ยน) แต่อากาศร้อนรับไอได้มากขึ้น RH จึงลด', en: 'The vapour is unchanged, so it saturates at the same temperature (same dew point), but warmer air can hold more, so RH falls.' },
    },
    {
      kind: 'check',
      q: { th: 'กระสุนตะกั่ววิ่ง 250 m/s ฝังในเป้าแล้วหยุด ถ้าพลังงานจลน์ทั้งหมดกลายเป็นความร้อนในกระสุน อุณหภูมิกระสุนเพิ่มเท่าใด (c ตะกั่ว = 130 J/(kg·K))', en: 'A lead bullet at 250 m/s stops in a target. If all its kinetic energy heats the bullet, by how much does its temperature rise? (c of lead = 130 J/(kg·K))' },
      choices: ['481 °C', '1.9 °C', '240 °C', '0.96 °C'],
      answer: 2,
      why: { th: '`½mv² = mcΔT` มวลตัดกัน → `ΔT = v²/(2c) = 250²/(2 × 130) ≈ 240 °C` (481 ลืม ½, 1.9 คือ v/c ซึ่งไม่ใช่สูตร) ต้องใช้ c เป็น J/(kg·K) (ตะกั่วหลอมที่ 327 °C กระสุนที่เริ่มจาก 20 °C จึงยังไม่หลอม)', en: '`½mv² = mcΔT`, the mass cancels → `ΔT = v²/(2c) = 250²/(2 × 130) ≈ 240 °C`. (481 forgets the ½; 1.9 is v/c, not a formula.) c must be in J/(kg·K). (Lead melts at 327 °C, so a bullet starting at 20 °C does not melt.)' },
      calc: { got: () => 250 ** 2 / (2 * 130), want: 240, tol: 0.5 },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกเช็กลิสต์โจทย์ความร้อน:\n\n- เปลี่ยนอุณหภูมิ → `mcΔT` · เปลี่ยนสถานะ → `mL` (อุณหภูมิคงที่) แยกเป็นช่วง ๆ แล้วบวกกัน\n- แคลอริมิเตอร์: `ΣΔQ = 0` ใช้ ΔT = T_f − T_i ทุกเทอม\n- มีน้ำแข็ง: **ตรวจก่อนว่าละลายหมดไหม** ถ้าได้ T_f < 0 °C แปลว่าค้างที่ 0 °C\n- หน่วยต้องสอดคล้อง: J กับ kg กับ J/(kg·K) หรือ cal กับ g กับ cal/(g·°C) และ Calorie อาหาร = kcal\n- จุดน้ำค้าง ≤ อุณหภูมิอากาศเสมอ เท่ากันเมื่อ RH = 100%',
        en: 'Captain Hoot’s heat checklist:\n\n- Temperature change → `mcΔT` · phase change → `mL` (constant temperature). Split into stages and add.\n- Calorimetry: `ΣΔQ = 0`, with ΔT = T_f − T_i in every term.\n- Ice present: **check whether it all melts**; a T_f below 0 °C means it stops at 0 °C.\n- Keep units consistent: J with kg and J/(kg·K), or cal with g and cal/(g·°C); a food Calorie is a kcal.\n- Dew point ≤ air temperature, always; equal when RH = 100%.',
      },
    },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: งานและพลังงาน (พลังงานกลกลายเป็นความร้อน)', en: 'Review: work and energy (mechanical energy turning into heat)' } },
    { kind: 'see', to: 'tang/physics/heat-transfer', label: { th: 'ต่อด้วย: การถ่ายโอนความร้อน', en: 'Next up: heat transfer' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ข้อใดคือนิยามของ "ความร้อน" ที่ถูกต้อง', en: 'Which is the correct definition of "heat"?' },
      choices: [
        { th: 'อุณหภูมิของวัตถุ', en: 'The temperature of an object' },
        { th: 'พลังงานที่ถ่ายโอนจากระบบหนึ่งไปอีกระบบเพราะอุณหภูมิต่างกัน', en: 'Energy transferred from one system to another because of a temperature difference' },
        { th: 'พลังงานทั้งหมดที่เก็บอยู่ในวัตถุ', en: 'All the energy stored in an object' },
        { th: 'พลังงานศักย์ของโมเลกุล', en: 'The potential energy of molecules' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'ความร้อนคือพลังงานความร้อนที่ "กำลังเคลื่อนย้าย" จากที่ร้อนกว่าไปที่เย็นกว่า ส่วนพลังงานที่วัตถุเก็บไว้คือพลังงานภายใน/พลังงานความร้อน', en: 'Heat is thermal energy in transit from hotter to colder. The energy an object stores is its internal (thermal) energy.' },
      lesson: 'tang/physics/heat',
    },
    {
      id: 'q2',
      q: { th: '1 แคลอรี (cal) เท่ากับกี่จูล', en: 'One calorie (cal) equals how many joules?' },
      choices: ['1054 J', '4184 J', '4.184 J', '0.239 J', NONE],
      answer: 2,
      explain: { th: '`1 cal = 4.184 J` (4184 J คือ 1 kcal = 1 Calorie อาหาร, 1054 J คือ 1 Btu, 0.239 คือ cal ต่อ J)', en: '`1 cal = 4.184 J`. (4184 J is 1 kcal = 1 food Calorie; 1054 J is 1 Btu; 0.239 is calories per joule.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => 4184 / 1000, want: 4.184, tol: 1e-9 }, // 1 kcal = 4184 J, so 1 cal = 4184/1000 J
    },
    {
      id: 'q3',
      q: { th: 'ต้องใช้ความร้อนเท่าใดทำให้น้ำ 0.50 kg ร้อนขึ้นจาก 20 °C เป็น 80 °C (c = 4180 J/(kg·K))', en: 'How much heat warms 0.50 kg of water from 20 °C to 80 °C? (c = 4180 J/(kg·K))' },
      choices: ['125 kJ', '167 kJ', '209 kJ', '125 J', NONE],
      answer: 0,
      explain: { th: '`Q = 0.50 × 4180 × 60 = 125,400 J ≈ 125 kJ` (167 kJ ใช้ ΔT = 80, 209 kJ ใช้ ΔT = 100)', en: '`Q = 0.50 × 4180 × 60 = 125,400 J ≈ 125 kJ`. (167 kJ uses ΔT = 80; 209 kJ uses ΔT = 100.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (0.5 * 4180 * (80 - 20)) / 1000, want: 125, tol: 0.5 },
    },
    {
      id: 'q4',
      q: { th: 'ก้อนโลหะ 2.0 kg ได้รับความร้อน 36 kJ แล้วอุณหภูมิเพิ่ม 20 °C ความจุความร้อนจำเพาะของโลหะเท่าใด', en: 'A 2.0 kg metal block absorbs 36 kJ and warms by 20 °C. What is its specific heat?' },
      choices: ['1800 J/(kg·K)', '360 J/(kg·K)', '0.9 J/(kg·K)', '900 J/(kg·K)', NONE],
      answer: 3,
      explain: { th: '`c = Q/(mΔT) = 36,000/(2.0 × 20) = 900 J/(kg·K)` (ใกล้เคียงอะลูมิเนียม) 1800 ลืมหารด้วยมวล, 0.9 ลืมแปลง kJ เป็น J', en: '`c = Q/(mΔT) = 36,000/(2.0 × 20) = 900 J/(kg·K)` (close to aluminium). 1800 forgets the mass; 0.9 leaves kJ unconverted.' },
      lesson: 'tang/physics/heat',
      calc: { got: () => 36000 / (2 * 20), want: 900 },
    },
    {
      id: 'q5',
      q: { th: 'ต้องใช้ความร้อนเท่าใดหลอมน้ำแข็ง 2.0 kg ที่ 0 °C ให้เป็นน้ำ 0 °C ทั้งหมด (L_f = 335 kJ/kg)', en: 'How much heat melts 2.0 kg of ice at 0 °C into water at 0 °C? (L_f = 335 kJ/kg)' },
      choices: ['168 kJ', '670 kJ', '0 J', '4.52 MJ', NONE],
      answer: 1,
      explain: { th: '`Q = mL_f = 2.0 × 335 = 670 kJ` ไม่ใช่ศูนย์ แม้อุณหภูมิไม่เปลี่ยน (0 J คือใช้ mcΔT ซึ่ง ΔT = 0, 4.52 MJ ใช้ L_v)', en: '`Q = mL_f = 2.0 × 335 = 670 kJ`, not zero even though the temperature does not change. (0 J uses mcΔT with ΔT = 0; 4.52 MJ uses L_v.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => 2 * 335, want: 670 },
    },
    {
      id: 'q6',
      q: { th: 'ไอน้ำ 50 g ที่ 100 °C ควบแน่นแล้วเย็นลงเป็นน้ำ 40 °C ปล่อยความร้อนเท่าใด (L_v = 2.26 MJ/kg, c = 4180 J/(kg·K))', en: '50 g of steam at 100 °C condenses and cools to water at 40 °C. How much heat does it give off? (L_v = 2.26 MJ/kg, c = 4180 J/(kg·K))' },
      choices: ['113 kJ', '12.5 kJ', '126 kJ', '134 kJ', NONE],
      answer: 2,
      explain: { th: 'ควบแน่น `0.050 × 2.26×10⁶ = 113,000 J` + เย็นลง `0.050 × 4180 × 60 = 12,540 J` = `125,540 J ≈ 126 kJ` (113 kJ ลืมช่วงเย็นตัว, 12.5 kJ ลืมความร้อนแฝง)', en: 'Condensing `0.050 × 2.26×10⁶ = 113,000 J` + cooling `0.050 × 4180 × 60 = 12,540 J` = `125,540 J ≈ 126 kJ`. (113 kJ forgets the cooling; 12.5 kJ forgets the latent heat.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (0.05 * 2.26e6 + 0.05 * 4180 * (100 - 40)) / 1000, want: 126, tol: 0.5 },
    },
    {
      id: 'q7',
      q: { th: 'ผสมน้ำ 1.0 kg ที่ 80 °C กับน้ำ 3.0 kg ที่ 20 °C (ไม่มีความร้อนสูญเสีย) อุณหภูมิสุดท้ายเท่าใด', en: '1.0 kg of water at 80 °C is mixed with 3.0 kg of water at 20 °C (no heat lost). What is the final temperature?' },
      choices: ['50 °C', '65 °C', '40 °C', '35 °C', NONE],
      answer: 3,
      explain: { th: 'c เท่ากันจึงตัดกัน: `T = (1.0 × 80 + 3.0 × 20)/(1.0 + 3.0) = 140/4 = 35 °C` (50 คือเฉลี่ยไม่ถ่วงมวล, 65 สลับมวล)', en: 'Same c, so it cancels: `T = (1.0 × 80 + 3.0 × 20)/(1.0 + 3.0) = 140/4 = 35 °C`. (50 ignores the masses; 65 swaps them.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (1 * 80 + 3 * 20) / 4, want: 35 },
    },
    {
      id: 'q8',
      q: { th: 'ใส่โลหะ 0.30 kg ที่ 100 °C ลงในน้ำ 0.50 kg ที่ 20 °C อุณหภูมิสุดท้าย 25 °C ความจุความร้อนจำเพาะของโลหะเท่าใด (c น้ำ = 4180 J/(kg·K))', en: 'A 0.30 kg piece of metal at 100 °C is dropped into 0.50 kg of water at 20 °C; the final temperature is 25 °C. What is the metal’s specific heat? (c of water = 4180 J/(kg·K))' },
      choices: ['464 J/(kg·K)', '279 J/(kg·K)', '1393 J/(kg·K)', '836 J/(kg·K)', NONE],
      answer: 0,
      explain: { th: 'ความร้อนที่น้ำได้ `0.50 × 4180 × 5 = 10,450 J` = ความร้อนที่โลหะเสีย `0.30 × c × 75` → `c = 10,450/22.5 ≈ 464 J/(kg·K)` (279 ใช้ ΔT ของโลหะเป็น 125 แทน 75)', en: 'Heat gained by the water `0.50 × 4180 × 5 = 10,450 J` = heat lost by the metal `0.30 × c × 75` → `c = 10,450/22.5 ≈ 464 J/(kg·K)`. (279 uses 125 instead of 75 for the metal’s ΔT.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (0.5 * 4180 * (25 - 20)) / (0.3 * (100 - 25)), want: 464, tol: 0.5 },
    },
    {
      id: 'q9',
      q: { th: 'เครื่องทำความร้อน 2.0 kW ต้มน้ำที่ 100 °C นาน 10 นาที น้ำกลายเป็นไอได้กี่กิโลกรัม (L_v = 2.26 MJ/kg)', en: 'A 2.0 kW heater boils water already at 100 °C for 10 minutes. What mass of water turns to steam? (L_v = 2.26 MJ/kg)' },
      choices: ['0.0089 kg', '3.58 kg', '0.531 kg', '5.31 kg', NONE],
      answer: 2,
      explain: { th: '`Q = Pt = 2000 × 600 = 1.2×10⁶ J` → `m = Q/L_v = 1.2×10⁶/2.26×10⁶ ≈ 0.531 kg` (0.0089 kg ใช้ t = 10 s)', en: '`Q = Pt = 2000 × 600 = 1.2×10⁶ J` → `m = Q/L_v = 1.2×10⁶/2.26×10⁶ ≈ 0.531 kg`. (0.0089 kg uses t = 10 s.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (2000 * 10 * 60) / 2.26e6, want: 0.531, tol: 0.0005 },
    },
    {
      id: 'q10',
      q: { th: 'ก้อนเหล็ก 0.50 kg ที่ 200 °C ถูกวางลงบนก้อนน้ำแข็งใหญ่ที่ 0 °C น้ำแข็งละลายกี่กรัม (c เหล็ก = 450 J/(kg·K), L_f = 335 kJ/kg)', en: 'A 0.50 kg iron block at 200 °C is set on a large block of ice at 0 °C. How many grams of ice melt? (c of iron = 450 J/(kg·K), L_f = 335 kJ/kg)' },
      choices: ['269 g', '134 g', '67 g', '1340 g', NONE],
      answer: 1,
      explain: { th: 'เหล็กเย็นลงถึง 0 °C ปล่อย `0.50 × 450 × 200 = 45,000 J` → `m = 45,000/335,000 ≈ 0.134 kg = 134 g`', en: 'The iron cools to 0 °C, giving `0.50 × 450 × 200 = 45,000 J` → `m = 45,000/335,000 ≈ 0.134 kg = 134 g`.' },
      lesson: 'tang/physics/heat',
      calc: { got: () => ((0.5 * 450 * 200) / 3.35e5) * 1000, want: 134, tol: 0.5 },
    },
    {
      id: 'q11',
      q: { th: 'ห้องปริมาตร 50 m³ ที่ 25 °C มีความชื้นสัมพัทธ์ 60% อากาศอิ่มตัวที่ 25 °C มีไอน้ำ 23.0 g/m³ ในห้องมีไอน้ำกี่กรัม', en: 'A 50 m³ room at 25 °C has 60% relative humidity. Saturated air at 25 °C holds 23.0 g/m³. How many grams of water vapour are in the room?' },
      choices: ['1150 g', '13.8 g', '1917 g', '690 g', NONE],
      answer: 3,
      explain: { th: 'ความชื้นสัมบูรณ์ `0.60 × 23.0 = 13.8 g/m³` → `13.8 × 50 = 690 g` (1150 g คือถ้าอิ่มตัว, 13.8 g ลืมคูณปริมาตร)', en: 'Absolute humidity `0.60 × 23.0 = 13.8 g/m³` → `13.8 × 50 = 690 g`. (1150 g would be saturated air; 13.8 g forgets the volume.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => 0.6 * 23 * 50, want: 690, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: { th: 'ข้อใดถูกต้องเกี่ยวกับอุณหภูมิจุดน้ำค้าง (dew point)', en: 'Which statement about dew point temperature is correct?' },
      choices: [
        { th: 'จุดน้ำค้างสูงกว่าอุณหภูมิอากาศเสมอ', en: 'The dew point is always higher than the air temperature.' },
        { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศได้', en: 'The dew point can equal the air temperature.' },
        { th: 'จุดน้ำค้างต่ำกว่าอุณหภูมิอากาศเสมอ', en: 'The dew point is always lower than the air temperature.' },
        { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศไม่ได้', en: 'The dew point cannot equal the air temperature.' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'จุดน้ำค้าง ≤ อุณหภูมิอากาศ และเท่ากันเมื่ออากาศอิ่มตัว (RH = 100%) ตอนนั้นเกิดหมอก เมฆ หรือน้ำค้าง ข้อ C ผิดเพราะคำว่า "เสมอ" (แนวเดียวกับข้อสอบ 2025)', en: 'The dew point is ≤ the air temperature and equals it when the air is saturated (RH = 100%), when fog, cloud or dew forms. C fails because of "always". (Same idea as the 2025 paper.)' },
      lesson: 'tang/physics/heat',
    },
    {
      id: 'q13',
      q: { th: 'ความร้อนแฝงของการระเหิดคือความร้อนที่ใช้ทำอะไร', en: 'The heat of sublimation is the heat needed to do what?' },
      choices: [
        { th: 'เปลี่ยนของเหลวเป็นแก๊สที่จุดเดือด', en: 'Turn a liquid into gas at its boiling point' },
        { th: 'เปลี่ยนของแข็งเป็นของเหลว', en: 'Turn a solid into a liquid' },
        { th: 'ทำให้ของแข็งร้อนขึ้น 1 °C', en: 'Warm a solid by 1 °C' },
        { th: 'เปลี่ยนของแข็งมวลหนึ่งหน่วยเป็นแก๊สโดยตรงที่อุณหภูมิคงที่', en: 'Turn unit mass of a solid straight into gas at constant temperature' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'การระเหิดคือของแข็ง → แก๊สโดยไม่ผ่านของเหลว เช่น น้ำแข็งแห้ง ส่วนแก๊ส → ของแข็ง (น้ำค้างแข็งบนปีก) คือการระเหิดกลับ', en: 'Sublimation is solid → gas without a liquid stage, e.g. dry ice. Gas → solid (frost on a wing) is deposition.' },
      lesson: 'tang/physics/heat',
    },
    {
      id: 'q14',
      q: { th: 'อุณหภูมิผิวพื้น 28 °C จุดน้ำค้าง 20 °C ฐานเมฆคิวมูลัสเหนือพื้นโดยประมาณอยู่สูงเท่าใด (ใช้กฎประมาณ 400 ft ต่อ 1 °C ของช่องห่าง)', en: 'The surface temperature is 28 °C and the dew point 20 °C. Roughly how high above the ground is the cumulus base? (Use the rule of thumb of 400 ft per 1 °C of spread.)' },
      choices: ['3200 ft', '8000 ft', '11,200 ft', '800 ft', NONE],
      answer: 0,
      explain: { th: 'ช่องห่าง `28 − 20 = 8 °C` → `8 × 400 = 3200 ft` (11,200 ft ใช้อุณหภูมิ 28 คูณ 400)', en: 'Spread `28 − 20 = 8 °C` → `8 × 400 = 3200 ft`. (11,200 ft multiplies the 28 °C temperature by 400.)' },
      lesson: 'tang/physics/heat',
      calc: { got: () => (28 - 20) * 400, want: 3200 },
    },
    {
      id: 'q15',
      q: {
        th: 'ใส่น้ำแข็ง 50 g ที่ 0 °C ลงในน้ำ 400 g ที่ 30 °C ในภาชนะฉนวน อุณหภูมิสุดท้ายเท่าใด (c น้ำ = 4180 J/(kg·K), L_f = 335 kJ/kg)',
        en: '50 g of ice at 0 °C is dropped into 400 g of water at 30 °C in an insulated container. What is the final temperature? (c of water = 4180 J/(kg·K), L_f = 335 kJ/kg)',
      },
      choices: ['17.8 °C', '26.7 °C', '20.0 °C', '0 °C', NONE],
      answer: 0,
      explain: {
        th: 'ตรวจก่อน: น้ำอุ่นเย็นลงถึง 0 °C ปล่อยได้ `0.400 × 4180 × 30 = 50,160 J` มากกว่าที่ต้องใช้หลอมน้ำแข็ง `0.050 × 335,000 = 16,750 J` น้ำแข็งจึงละลายหมด แล้ว `16,750 + 0.050 × 4180 × (T − 0) + 0.400 × 4180 × (T − 30) = 0` → `1881T = 33,410` → `T ≈ 17.8 °C` (26.7 °C ลืมความร้อนหลอมเหลว, 20.0 °C ลืมว่าน้ำที่ละลายแล้วต้องอุ่นขึ้นจาก 0 °C ด้วย, 0 °C ใช้ได้เฉพาะกรณีน้ำแข็งละลายไม่หมด)',
        en: 'Check first: the warm water can give `0.400 × 4180 × 30 = 50,160 J` cooling to 0 °C, more than the `0.050 × 335,000 = 16,750 J` needed to melt the ice, so it all melts. Then `16,750 + 0.050 × 4180 × (T − 0) + 0.400 × 4180 × (T − 30) = 0` → `1881T = 33,410` → `T ≈ 17.8 °C`. (26.7 °C ignores the heat of fusion; 20.0 °C forgets that the melted ice must then warm up from 0 °C; 0 °C is only right when the ice does not all melt.)',
      },
      lesson: 'tang/physics/heat',
      calc: { got: () => (0.4 * 4180 * 30 - 0.05 * 3.35e5) / (0.05 * 4180 + 0.4 * 4180), want: 17.8, tol: 0.05 },
    },
    {
      id: 'q16',
      q: {
        th: 'ระบบปรับอากาศดึงอากาศภายนอก 10 °C ความชื้นสัมพัทธ์ 40% มาทำให้ร้อนเป็น 25 °C ที่ความดันคงที่ และเติมไอน้ำจนความชื้นสัมพัทธ์ 40% ที่ 25 °C ต้องเติมน้ำกี่กรัมต่ออากาศภายนอก 1 m³ (อากาศอิ่มตัวมีไอน้ำ 9.40 g/m³ ที่ 10 °C และ 23.0 g/m³ ที่ 25 °C)',
        en: 'An air-conditioning system takes outside air at 10 °C and 40% relative humidity, heats it to 25 °C at constant pressure, and adds vapour until the relative humidity is 40% at 25 °C. How many grams of water must be added per 1 m³ of outside air? (Saturated air holds 9.40 g/m³ at 10 °C and 23.0 g/m³ at 25 °C.)',
      },
      choices: ['5.44 g', '9.69 g', '5.93 g', '3.76 g', NONE],
      answer: 2,
      explain: {
        th: 'ไอน้ำที่มีอยู่ `0.40 × 9.40 = 3.76 g` ในอากาศ 1 m³ เมื่อร้อนขึ้นที่ความดันคงที่ อากาศนี้ขยายเป็น `298/283 = 1.053 m³` (ชาร์ลส์) ต้องมีไอน้ำ `0.40 × 23.0 × 1.053 = 9.69 g` จึงต้องเติม `9.69 − 3.76 ≈ 5.93 g` (5.44 g ลืมว่าอากาศขยายตัว, 9.69 g ลืมหักไอน้ำที่มีอยู่แล้ว, 3.76 g คือไอน้ำที่มีอยู่เดิม)',
        en: 'Vapour present `0.40 × 9.40 = 3.76 g` in the 1 m³. Heated at constant pressure, that air expands to `298/283 = 1.053 m³` (Charles), which must hold `0.40 × 23.0 × 1.053 = 9.69 g`, so add `9.69 − 3.76 ≈ 5.93 g`. (5.44 g forgets the air expands; 9.69 g forgets the vapour already there; 3.76 g is the vapour already there.)',
      },
      lesson: 'tang/physics/heat',
      calc: { got: () => 0.4 * 23.0 * ((25 + 273) / (10 + 273)) - 0.4 * 9.4, want: 5.93, tol: 0.005 },
    },
    {
      id: 'q17',
      q: {
        th: 'เครื่องทำน้ำร้อนเผาน้ำมันก๊าด (ความร้อนจากการเผาไหม้ 46 MJ/kg) แต่ความร้อนเข้าสู่น้ำได้เพียง 60% ต้องเผาน้ำมันกี่กิโลกรัม เพื่อทำให้น้ำ 100 kg ร้อนขึ้นจาก 15 °C เป็น 75 °C (c น้ำ = 4180 J/(kg·K))',
        en: 'A water heater burns kerosene (heat of combustion 46 MJ/kg), but only 60% of the heat reaches the water. What mass of kerosene must be burned to warm 100 kg of water from 15 °C to 75 °C? (c of water = 4180 J/(kg·K))',
      },
      choices: ['0.545 kg', '0.909 kg', '0.327 kg', '1.14 kg', NONE],
      answer: 1,
      explain: {
        th: 'น้ำต้องการ `Q = 100 × 4180 × 60 = 2.508×10⁷ J` และ `0.60 × m × 46×10⁶ = 2.508×10⁷` → `m ≈ 0.909 kg` (0.545 kg ลืมประสิทธิภาพ, 0.327 kg คูณ 0.60 แทนการหาร, 1.14 kg ใช้ ΔT = 75)',
        en: 'The water needs `Q = 100 × 4180 × 60 = 2.508×10⁷ J`, and `0.60 × m × 46×10⁶ = 2.508×10⁷` → `m ≈ 0.909 kg`. (0.545 kg ignores the efficiency; 0.327 kg multiplies by 0.60 instead of dividing; 1.14 kg uses ΔT = 75.)',
      },
      lesson: 'tang/physics/heat',
      calc: { got: () => (100 * 4180 * (75 - 15)) / (0.6 * 46e6), want: 0.909, tol: 0.0005 },
    },
  ],
};

// ─── Ch. 19 · Transfer of heat energy ───────────────────────────────────────

const heatTransfer: Lesson = {
  id: 'heat-transfer',
  title: { th: 'การถ่ายโอนความร้อน: การนำ การพา และการแผ่รังสี', en: 'Heat transfer: conduction, convection and radiation' },
  summary: {
    th: 'สามวิธีถ่ายโอนความร้อน การนำความร้อน H = kAΔT/L และเกรเดียนต์อุณหภูมิ ความต้านทานความร้อน (ค่า R) ที่ต่ออนุกรมบวกกัน การพาความร้อนในของไหล การแผ่รังสีตามกฎสเตฟาน–โบลต์ซมันน์ P = eσAT⁴ วัตถุดำ และการแผ่รังสีสุทธิกับสิ่งแวดล้อม',
    en: 'The three ways heat moves, conduction H = kAΔT/L and the temperature gradient, thermal resistance (R value) adding in series, convection in fluids, radiation by the Stefan–Boltzmann law P = eσAT⁴, the blackbody, and net radiation with the surroundings.',
  },
  minutes: 30,
  group: PHY.heat,
  ref: SCHAUM(19),
  covers: ['S19:energy-can-be-transferred', 'S19:conduction', 'S19:thermal-resistance', 'S19:convection', 'S19:radiation'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Conduction', th: 'การนำความร้อน' },
        { en: 'Convection (natural / forced)', th: 'การพาความร้อน (ตามธรรมชาติ / แบบบังคับ)' },
        { en: 'Radiation', th: 'การแผ่รังสี' },
        { en: 'Thermal conductivity (k)', th: 'สภาพนำความร้อน', note: { th: 'หน่วย W/(m·K)', en: 'unit W/(m·K)' } },
        { en: 'Temperature gradient (ΔT/L)', th: 'เกรเดียนต์อุณหภูมิ' },
        { en: 'Heat current / rate of heat flow (H = ΔQ/Δt)', th: 'อัตราการไหลของความร้อน (วัตต์)' },
        { en: 'Thermal resistance (R value)', th: 'ความต้านทานความร้อน (ค่า R)', note: { th: 'R = L/k หน่วย m²·K/W', en: 'R = L/k, in m²·K/W' } },
        { en: 'Insulator', th: 'ฉนวนความร้อน' },
        { en: 'Blackbody', th: 'วัตถุดำ', note: { th: 'ดูดกลืนรังสีที่ตกกระทบได้ทั้งหมด', en: 'absorbs all radiation falling on it' } },
        { en: 'Emissivity (e)', th: 'สภาพเปล่งรังสี', note: { th: '0 ถึง 1 วัตถุดำ e = 1', en: '0 to 1; a blackbody has e = 1' } },
        { en: 'Stefan–Boltzmann constant (σ)', th: 'ค่าคงที่สเตฟาน–โบลต์ซมันน์', note: { th: 'σ = 5.67×10⁻⁸ W/(m²·K⁴)', en: 'σ = 5.67×10⁻⁸ W/(m²·K⁴)' } },
      ],
    },

    { kind: 'heading', text: { th: '1. ความร้อนถ่ายโอนได้สามวิธี (Energy can be transferred)', en: '1. Three ways energy is transferred' } },
    {
      kind: 'text',
      body: {
        th: 'ความร้อนคือพลังงานที่ส่งจากระบบที่อุณหภูมิสูงกว่าไปยังระบบที่อุณหภูมิต่ำกว่า เกิดได้สามวิธี:\n\n- **การนำ (conduction):** ส่งต่อผ่านเนื้อวัสดุด้วยการชนของอนุภาคที่อยู่ติดกัน เนื้อวัสดุไม่เคลื่อนที่ไปไหน\n- **การพา (convection):** ของไหล (อากาศ น้ำ) ที่ร้อน **เคลื่อนที่ไปทั้งก้อน** พาพลังงานไปด้วย\n- **การแผ่รังสี (radiation):** พลังงานคลื่นแม่เหล็กไฟฟ้า เดินทางได้แม้ในสุญญากาศ ไม่ต้องอาศัยตัวกลาง\n\nในชีวิตจริงมักเกิดพร้อมกัน เช่น หม้อบนเตา: เปลวไฟแผ่รังสีและพาความร้อนให้ก้นหม้อ ก้นหม้อนำความร้อนสู่น้ำ น้ำในหม้อพาความร้อนวนขึ้นลง',
        en: 'Heat is energy passed from a system at a higher temperature to one at a lower temperature. It happens in three ways:\n\n- **Conduction:** passed through a material by collisions of neighbouring particles; the material itself does not travel.\n- **Convection:** a warm fluid (air, water) **moves bodily**, carrying its energy with it.\n- **Radiation:** electromagnetic energy, which crosses even a vacuum and needs no medium.\n\nThey usually act together. A pot on a stove: the flame radiates and convects heat to the base, the base conducts it into the water, and the water convects it round the pot.',
      },
    },

    { kind: 'heading', text: { th: '2. การนำความร้อน (Conduction)', en: '2. Conduction' } },
    {
      kind: 'text',
      body: {
        th: 'การนำความร้อนเกิดจากการชนกันของอิเล็กตรอนอิสระ ไอออน อะตอม และโมเลกุลในวัสดุ ด้านที่ร้อนกว่าอนุภาคมีพลังงานจลน์เฉลี่ยสูงกว่า เมื่อชนกับอนุภาคข้าง ๆ ก็ส่งพลังงานต่อไปเรื่อย ๆ ความร้อนจึงไหลจากร้อนไปเย็น **โลหะนำความร้อนดีมาก** เพราะมีอิเล็กตรอนอิสระวิ่งส่งพลังงานได้เร็ว ส่วนอากาศนิ่ง โฟม ขนสัตว์ เป็นฉนวน (เสื้อกันหนาวและหน้าต่างสองชั้นอาศัยอากาศที่ถูกขังไว้)\n\nพิจารณาแผ่นวัสดุหนา L พื้นที่หน้าตัด A ผิวสองด้านมีอุณหภูมิ T₁ และ T₂ ปริมาณ `ΔT/L` เรียกว่า **เกรเดียนต์อุณหภูมิ (temperature gradient)** คืออัตราการเปลี่ยนอุณหภูมิตามระยะทาง อัตราการไหลของความร้อน (วัตต์):\n\n- แปรผันตรงกับ **พื้นที่ A** (หน้าต่างใหญ่เสียความร้อนมาก)\n- แปรผันตรงกับ **ผลต่างอุณหภูมิ ΔT**\n- แปรผกผันกับ **ความหนา L** (ผนังหนาเป็น 2 เท่า ความร้อนผ่านครึ่งเดียว)\n- ขึ้นกับวัสดุผ่าน **สภาพนำความร้อน k** (ทองแดง ~400, อะลูมิเนียม ~205, เหล็ก ~50–80, แก้ว ~0.8, ไม้ ~0.1, อากาศนิ่ง ~0.025 W/(m·K))\n\n**ทำไมโลหะรู้สึกเย็นกว่าไม้** ทั้งที่อยู่ในห้องเดียวกัน (อุณหภูมิเท่ากัน): โลหะ k สูง ดึงความร้อนจากมือไปเร็วกว่า ผิวหนังรับรู้ "อัตราการเสียความร้อน" ไม่ใช่อุณหภูมิ',
        en: 'Conduction comes from collisions among the free electrons, ions, atoms and molecules of a material. On the hotter side the particles have more average KE; colliding with their neighbours, they hand energy along, so heat flows from hot to cold. **Metals conduct very well** because their free electrons carry energy quickly. Still air, foam and fur are insulators (warm clothing and double glazing rely on trapped air).\n\nTake a slab of thickness L and cross-section A with faces at T₁ and T₂. The quantity `ΔT/L` is the **temperature gradient**, the rate of change of temperature with distance. The rate of heat flow (watts) is:\n\n- proportional to the **area A** (big windows lose a lot);\n- proportional to the **temperature difference ΔT**;\n- inversely proportional to the **thickness L** (double the wall thickness, half the heat);\n- set by the material through its **thermal conductivity k** (copper ~400, aluminium ~205, steel ~50–80, glass ~0.8, wood ~0.1, still air ~0.025 W/(m·K)).\n\n**Why metal feels colder than wood** in the same room (same temperature): metal’s high k draws heat out of your hand faster. Skin senses the rate of heat loss, not the temperature.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราการนำความร้อนผ่านแผ่นวัสดุ', en: 'Rate of heat conduction through a slab' },
      expr: 'H = ΔQ/Δt = k · A · ΔT / L',
      vars: [
        { sym: 'H', meaning: { th: 'อัตราการไหลของความร้อน (W = J/s)', en: 'rate of heat flow (W = J/s)' } },
        { sym: 'k', meaning: { th: 'สภาพนำความร้อน W/(m·K) [1 cal/(s·cm·°C) = 418.4 W/(m·K), 1 Btu·in/(h·ft²·°F) = 0.144 W/(m·K)]', en: 'thermal conductivity, W/(m·K) [1 cal/(s·cm·°C) = 418.4 W/(m·K), 1 Btu·in/(h·ft²·°F) = 0.144 W/(m·K)]' } },
        { sym: 'A', meaning: { th: 'พื้นที่ที่ความร้อนไหลผ่าน (m²)', en: 'area the heat crosses (m²)' } },
        { sym: 'ΔT', meaning: { th: 'ผลต่างอุณหภูมิระหว่างสองผิว (K หรือ °C)', en: 'temperature difference between the faces (K or °C)' } },
        { sym: 'L', meaning: { th: 'ความหนา (m) ระวังแปลง mm หรือ cm', en: 'thickness (m); watch mm and cm' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-conduction',
      params: { mat: 2, A: 1.5, L: 5, dT: 20 },
      caption: {
        th: 'ค่าเริ่มต้นคือกระจกหน้าต่าง ลองเปลี่ยนเป็นทองแดง อัตราการไหลเพิ่มขึ้นหลายร้อยเท่า สลับเป็น "สองชั้นอนุกรม" แล้วให้ชั้นหนึ่ง k ต่ำ: เส้นอุณหภูมิสีแดงชันที่ชั้นฉนวน เพราะความร้อนไหลผ่านทุกชั้นเท่ากัน ชั้นที่ต้านมากจึงมีอุณหภูมิตกคร่อมมาก',
        en: 'It starts as a window pane. Switch to copper and the flow jumps hundreds of times. Switch to "two layers in series" and make one layer low-k: the red temperature line is steepest across the insulator, because the same heat flows through every layer, so the most resistive layer takes most of the temperature drop.',
      },
    },

    { kind: 'heading', text: { th: '3. ความต้านทานความร้อน (Thermal resistance, R value)', en: '3. Thermal resistance (R value)' } },
    {
      kind: 'text',
      body: {
        th: 'เขียนสูตรการนำความร้อนใหม่เป็น `H = AΔT/R` โดย `R = L/k` เรียกว่า **ความต้านทานความร้อนหรือค่า R** หน่วย SI m²·K/W (ฉนวนในสหรัฐฯ บอกค่า R เป็น ft²·h·°F/Btu โดย 1 หน่วยนั้น = 0.176 m²·K/W) ค่า R ยิ่งสูงยิ่งเป็นฉนวนที่ดี\n\n**แผ่นหลายชั้นต่ออนุกรม (พื้นที่เท่ากัน):** `R = R₁ + R₂ + …` เหมือนตัวต้านทานไฟฟ้าต่ออนุกรม ในสภาวะคงตัว **อัตราการไหลของความร้อนผ่านทุกชั้นเท่ากัน** (ถ้าไม่เท่า ความร้อนจะสะสมที่รอยต่อ) จึงหาอุณหภูมิที่รอยต่อได้จาก `k₁A(T₁ − T)/L₁ = k₂A(T − T₂)/L₂` ชั้นที่ R มากจะมีอุณหภูมิตกคร่อมมาก\n\nตัวอย่าง: หน้าต่างสองชั้นที่มีอากาศนิ่งตรงกลาง ค่า R ของอากาศ (k ต่ำมาก) มากกว่ากระจกหลายสิบเท่า จึงลดการเสียความร้อนได้มาก\n\n**โจทย์แบบอื่นที่พบบ่อย:**\n\n- **พลังงานในช่วงเวลา:** H เป็นวัตต์ (J/s) ความร้อนที่ผ่านในเวลา Δt คือ `ΔQ = H·Δt` (1 ชั่วโมง = 3600 s) แล้วนำไปหามวลน้ำแข็งที่ละลาย `m = ΔQ/L_f` หรือไอน้ำที่ควบแน่น `m = ΔQ/L_v`\n- **กล่องหรือท่อผนังบาง:** ผนังบางมากเทียบกับขนาด คิดเป็นแผ่นเดียวได้ กล่องใช้ A = พื้นที่รวมทุกด้าน (ลูกบาศก์ 6 หน้า) ท่อใช้ A ≈ ค่าเฉลี่ยของพื้นที่ผิวด้านในกับด้านนอก (2πrℓ) และ L = ความหนาผนัง\n- **โจทย์ย้อนกลับ:** รู้อุณหภูมิรอยต่อ หาความหนาหรือ k ของชั้นหนึ่ง ใช้หลัก "ความร้อนผ่านทุกชั้นเท่ากัน" ตั้งสมการแล้วแก้\n- **หน่วยสหรัฐฯ:** ค่า R ที่ให้เป็น ft²·h·°F/Btu ให้บวกกันก่อนแล้วคูณ 0.176 จะได้ m²·K/W',
        en: 'Rewrite conduction as `H = AΔT/R` with `R = L/k`, the **thermal resistance or R value**, in m²·K/W. (US insulation is rated in ft²·h·°F/Btu; one of those = 0.176 m²·K/W.) The higher the R, the better the insulator.\n\n**Layers in series (same area):** `R = R₁ + R₂ + …`, like electrical resistors in series. In steady state **the same heat current flows through every layer** (otherwise heat would pile up at a joint), so the junction temperature comes from `k₁A(T₁ − T)/L₁ = k₂A(T − T₂)/L₂`. The layer with the larger R carries the larger temperature drop.\n\nExample: double glazing with still air between the panes; the air layer’s R (very low k) is tens of times the glass’s, so heat loss drops sharply.\n\n**Other common problem types:**\n\n- **Energy over a time:** H is in watts (J/s), so the heat passing in a time Δt is `ΔQ = H·Δt` (1 hour = 3600 s). Then find the ice melted, `m = ΔQ/L_f`, or the steam condensed, `m = ΔQ/L_v`.\n- **Thin-walled boxes and tubes:** a wall that is very thin compared with the object’s size can be treated as one slab. For a box use A = the total area of all faces (6 for a cube); for a tube use A ≈ the average of its inner and outer surface areas (2πrℓ), with L = the wall thickness.\n- **Working backwards:** given the junction temperature, find one layer’s thickness or k by setting up “the same heat through every layer” and solving.\n- **US units:** R values given in ft²·h·°F/Btu are added first, then multiplied by 0.176 to get m²·K/W.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ค่า R และชั้นอนุกรม', en: 'R value and layers in series' },
      expr: 'R = L / k      H = A · ΔT / R\nR_total = R₁ + R₂ + … + R_N',
      vars: [
        { sym: 'R', meaning: { th: 'ความต้านทานความร้อน (m²·K/W)', en: 'thermal resistance (m²·K/W)' } },
        { sym: 'H', meaning: { th: 'เท่ากันทุกชั้นในสภาวะคงตัว', en: 'the same through every layer in steady state' } },
      ],
    },

    { kind: 'heading', text: { th: '4. การพาความร้อน (Convection)', en: '4. Convection' } },
    {
      kind: 'text',
      body: {
        th: '**การพาความร้อน** เกิดในของไหลเมื่อของไหลที่ร้อนเคลื่อนที่ไปแทนที่ของไหลที่เย็นกว่า ตัวอย่าง: ลมอุ่นจากช่องลมของเครื่องทำความร้อน กระแสน้ำอุ่นกัลฟ์สตรีมที่พาความร้อนจากเขตร้อนขึ้นไปทางเหนือ\n\n- **การพาตามธรรมชาติ (natural/free convection):** ของไหลร้อนขยายตัว ความหนาแน่นลดลง จึงลอยขึ้น (แรงลอยตัวของอาร์คิมิดีส) ของไหลเย็นที่หนักกว่าจมลงแทนที่ เกิดเป็นวงหมุนเวียน\n- **การพาแบบบังคับ (forced convection):** ใช้พัดลมหรือปั๊มดันของไหล เช่น ระบบหล่อเย็นเครื่องยนต์ ลมเย็นในห้องโดยสาร\n\n**ในการบิน:** พื้นดินที่ร้อนจัดทำให้อากาศลอยตัวเป็น **กระแสอากาศร้อนลอยตัว (thermals)** ซึ่งเครื่องร่อนใช้ไต่ระดับ และทำให้บินกระเทือนตอนบ่าย การพาความร้อนรุนแรงก่อตัวเป็นเมฆคิวมูโลนิมบัส (พายุฝนฟ้าคะนอง) ลมทะเลตอนกลางวัน (sea breeze) เกิดเพราะพื้นดินร้อนเร็วกว่าทะเล อากาศเหนือแผ่นดินลอยขึ้น อากาศเย็นจากทะเลไหลเข้าแทน',
        en: '**Convection** happens in a fluid when warm fluid flows in to displace cooler fluid. Examples: warm air from a heating register; the Gulf Stream carrying tropical heat north.\n\n- **Natural (free) convection:** the warm fluid expands, its density falls and it rises (Archimedes’ buoyancy); the cooler, denser fluid sinks to take its place, setting up a circulation.\n- **Forced convection:** a fan or pump drives the fluid, as in an engine’s cooling system or the cabin air supply.\n\n**In aviation:** strongly heated ground makes air rise as **thermals**, which gliders use to climb and which make afternoon flights bumpy. Vigorous convection builds cumulonimbus (thunderstorms). The daytime sea breeze arises because land heats faster than sea: air over the land rises and cooler sea air flows in.',
      },
    },

    { kind: 'heading', text: { th: '5. การแผ่รังสี (Radiation)', en: '5. Radiation' } },
    {
      kind: 'text',
      body: {
        th: '**การแผ่รังสี** คือการส่งพลังงานคลื่นแม่เหล็กไฟฟ้า (ส่วนใหญ่เป็นอินฟราเรดที่อุณหภูมิทั่วไป) ผ่านสุญญากาศและช่องว่างระหว่างอะตอม พลังงานจากดวงอาทิตย์มาถึงโลกด้วยวิธีนี้วิธีเดียว หนังสือเน้นว่าพลังงานรังสีกับความร้อนเป็นคนละสิ่ง แม้ทั้งคู่เป็นพลังงานที่กำลังเคลื่อนย้าย: รังสีจะกลายเป็นพลังงานความร้อนเมื่อถูกดูดกลืน\n\n**วัตถุดำ (blackbody)** ดูดกลืนรังสีที่ตกกระทบได้ทั้งหมด ในสมดุลความร้อน วัตถุแผ่รังสีออกเท่ากับที่ดูดกลืน ดังนั้น **ตัวดูดกลืนที่ดีคือตัวแผ่รังสีที่ดี** (ผิวดำด้าน) ผิวมันวาวสะท้อนรังสีได้ดีทั้งดูดและแผ่น้อย (กระติกน้ำร้อนจึงเคลือบเงิน ผ้าห่มฉุกเฉินเป็นฟอยล์)\n\n**กฎสเตฟาน–โบลต์ซมันน์:** ผิวพื้นที่ A ที่อุณหภูมิสัมบูรณ์ T แผ่รังสีด้วยกำลัง `P = eAσT⁴` โดย e คือ **สภาพเปล่งรังสี** (วัตถุดำ e = 1) และ `σ = 5.67×10⁻⁸ W/(m²·K⁴)`\n\n- **T ต้องเป็นเคลวิน** และยกกำลังสี่: อุณหภูมิสัมบูรณ์เป็น 2 เท่า กำลังเป็น `2⁴ = 16` เท่า\n- ทุกวัตถุที่อุณหภูมิเกิน 0 K แผ่รังสี (รวมถึงตัวเรา)\n- วัตถุที่ T อยู่ในสิ่งแวดล้อมอุณหภูมิ Tₑ ดูดกลืนรังสีจากรอบตัวด้วย กำลังสุทธิที่เสีย `P = eAσ(T⁴ − Tₑ⁴)` (ไม่ใช่ (T − Tₑ)⁴)\n- วัตถุที่ **อยู่ในสมดุล** กับสิ่งแวดล้อม (อุณหภูมิไม่เปลี่ยน) แผ่รังสีออกเท่ากับที่ดูดกลืน ถ้ารู้กำลังที่ดูดกลืน หาอุณหภูมิได้จาก `T = (P/(eAσ))^(1/4)` (ถอดรากที่สี่ ไม่ใช่รากที่สอง)\n- พลังงานที่เสียในเวลา Δt คือ `P·Δt` (เช่น ต่อนาทีคูณ 60 s)\n\nในการบิน: คืนที่ฟ้าโปร่งลมสงบ พื้นดินแผ่รังสีสู่ท้องฟ้าจนเย็นลงมาก อากาศชั้นล่างเย็นถึงจุดน้ำค้าง เกิด **หมอกแผ่รังสี (radiation fog)** ตอนเช้ามืด และน้ำค้างแข็งบนปีก',
        en: '**Radiation** carries electromagnetic energy (mostly infrared at everyday temperatures) through a vacuum and the space between atoms; it is the only way the Sun’s energy reaches Earth. The book stresses that radiant energy and heat are different things, though both are energy in transit: radiation becomes thermal energy when it is absorbed.\n\nA **blackbody** absorbs all the radiation falling on it. In thermal equilibrium an object emits as much as it absorbs, so **a good absorber is a good emitter** (matt black surfaces). Shiny surfaces reflect, absorbing and emitting little (vacuum flasks are silvered; emergency blankets are foil).\n\n**Stefan–Boltzmann law:** a surface of area A at absolute temperature T radiates power `P = eAσT⁴`, where e is the **emissivity** (blackbody e = 1) and `σ = 5.67×10⁻⁸ W/(m²·K⁴)`.\n\n- **T in kelvin**, to the fourth power: double the absolute temperature, `2⁴ = 16` times the power.\n- Everything above 0 K radiates (you included).\n- An object at T in surroundings at Tₑ also absorbs their radiation; its net loss is `P = eAσ(T⁴ − Tₑ⁴)` (not (T − Tₑ)⁴).\n- An object **in equilibrium** with its surroundings (temperature steady) emits as much as it absorbs. Given the power it absorbs, its temperature is `T = (P/(eAσ))^(1/4)` (a fourth root, not a square root).\n- The energy lost in a time Δt is `P·Δt` (per minute, multiply by 60 s).\n\nIn aviation: on a clear, calm night the ground radiates to the sky and cools sharply, the air just above cools to its dew point, and **radiation fog** forms by dawn, along with frost on wings.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎสเตฟาน–โบลต์ซมันน์', en: 'Stefan–Boltzmann law' },
      expr: 'P = e · A · σ · T⁴\nP_net = e · A · σ · (T⁴ − Tₑ⁴)',
      vars: [
        { sym: 'e', meaning: { th: 'สภาพเปล่งรังสี 0–1 (วัตถุดำ = 1)', en: 'emissivity 0–1 (blackbody = 1)' } },
        { sym: 'σ', meaning: { th: '5.67×10⁻⁸ W/(m²·K⁴)', en: '5.67×10⁻⁸ W/(m²·K⁴)' } },
        { sym: 'T, Tₑ', meaning: { th: 'อุณหภูมิสัมบูรณ์ของวัตถุและสิ่งแวดล้อม (K)', en: 'absolute temperatures of the object and surroundings (K)' } },
        { sym: 'A', meaning: { th: 'พื้นที่ผิว (ทรงกลม 4πr²)', en: 'surface area (a sphere: 4πr²)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-radiation',
      params: { T: 327, Te: 27, e: 1, A: 0.5 },
      caption: {
        th: 'เลื่อนอุณหภูมิวัตถุจาก 27 °C (300 K) เป็น 327 °C (600 K) กำลังที่แผ่ออกเป็น 16 เท่า ไม่ใช่ 12 เท่า ตั้งให้อุณหภูมิวัตถุเท่ากับสิ่งแวดล้อม กำลังสุทธิเป็นศูนย์: ยังแผ่รังสีอยู่ แต่ดูดกลืนเท่ากัน',
        en: 'Slide the object from 27 °C (300 K) to 327 °C (600 K): the radiated power goes up 16 times, not 12. Set the object equal to the surroundings and the net power is zero: it still radiates, but absorbs just as much.',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'หน้าต่างกระจกขนาด 1.2 m × 0.80 m หนา 5.0 mm ผิวด้านในอุณหภูมิ 20 °C ผิวด้านนอก 5 °C ความร้อนไหลผ่านกระจกด้วยอัตราเท่าใด (k กระจก = 0.84 W/(m·K))',
        en: 'A 1.2 m × 0.80 m window pane is 5.0 mm thick. Its inner surface is at 20 °C and its outer surface at 5 °C. At what rate does heat flow through it? (k of glass = 0.84 W/(m·K))',
      },
      choices: ['2.42 W', '0.24 kW', '2.42 kW', '4.03 kW', NONE],
      answer: 2,
      steps: [
        { th: '`A = 1.2 × 0.80 = 0.96 m²`, `ΔT = 15 K`, `L = 5.0 mm = 0.0050 m`', en: '`A = 1.2 × 0.80 = 0.96 m²`, `ΔT = 15 K`, `L = 5.0 mm = 0.0050 m`.' },
        { th: '`H = kAΔT/L = 0.84 × 0.96 × 15/0.0050 = 2419 W ≈ 2.42 kW` ตอบ C', en: '`H = kAΔT/L = 0.84 × 0.96 × 15/0.0050 = 2419 W ≈ 2.42 kW`. Answer C.' },
        { th: '2.42 W ใส่ L เป็น 5 (mm ไม่แปลง) 0.24 kW ใช้ L = 0.05 m (ผิด 10 เท่า) 4.03 kW ใช้ ΔT = 20 + 5 = 25 (บวกแทนลบ) ในความจริงชั้นอากาศนิ่งบนผิวกระจกช่วยลดค่านี้ลงมาก', en: '2.42 W puts L = 5 (mm unconverted); 0.24 kW uses L = 0.05 m (out by 10); 4.03 kW uses ΔT = 20 + 5 = 25 (adding instead of subtracting). In reality still-air films on the glass cut this a great deal.' },
      ],
      calc: { got: () => (0.84 * (1.2 * 0.8) * (20 - 5)) / 0.005 / 1000, want: 2.42, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'แผ่นทองแดง (k = 400) กับแผ่นเหล็กกล้า (k = 50 W/(m·K)) หนาเท่ากันประกบกัน ผิวนอกด้านทองแดง 100 °C ผิวนอกด้านเหล็ก 0 °C ในสภาวะคงตัว รอยต่ออุณหภูมิเท่าใด',
        en: 'A copper plate (k = 400) and a steel plate (k = 50 W/(m·K)) of equal thickness are bonded together. The copper’s outer face is at 100 °C and the steel’s outer face at 0 °C. In steady state, what is the temperature of the joint?',
      },
      choices: ['11.1 °C', '50.0 °C', '80.0 °C', '88.9 °C', NONE],
      answer: 3,
      steps: [
        { th: 'สภาวะคงตัว ความร้อนผ่านทั้งสองแผ่นเท่ากัน (A, L เท่ากันจึงตัดกัน): `400 × (100 − T) = 50 × (T − 0)`', en: 'Steady state: the same heat goes through both plates (equal A and L cancel): `400 × (100 − T) = 50 × (T − 0)`.' },
        { th: '`40,000 = 450T` → `T ≈ 88.9 °C` ตอบ D', en: '`40,000 = 450T` → `T ≈ 88.9 °C`. Answer D.' },
        { th: 'สมเหตุสมผล: เหล็กต้านความร้อนมากกว่า (R = L/k มากกว่า 8 เท่า) อุณหภูมิจึงตกคร่อมเหล็กเกือบทั้งหมด (11.1 °C สลับ k, 50.0 °C คิดว่าตกครึ่งต่อครึ่ง)', en: 'It makes sense: the steel resists 8 times more (larger R = L/k), so nearly all the drop is across the steel. (11.1 °C swaps the k values; 50.0 °C assumes an even split.)' },
      ],
      calc: { got: () => (100 * 400) / (400 + 50), want: 88.9, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ผนังพื้นที่ 12 m² ประกอบด้วยอิฐหนา 0.10 m (k = 0.70) ฉนวนหนา 0.050 m (k = 0.040) และแผ่นยิปซัมหนา 0.012 m (k = 0.16 W/(m·K)) ข้างในอุ่นกว่าข้างนอก 25 °C ความร้อนรั่วผ่านผนังด้วยอัตราเท่าใด',
        en: 'A 12 m² wall is made of 0.10 m of brick (k = 0.70), 0.050 m of insulation (k = 0.040) and 0.012 m of plasterboard (k = 0.16 W/(m·K)). Inside is 25 °C warmer than outside. At what rate does heat leak through?',
      },
      choices: ['240 W', '204 W', '14 W', '2.10 kW', NONE],
      answer: 1,
      steps: [
        { th: 'ค่า R ของแต่ละชั้น: อิฐ `0.10/0.70 = 0.143` ฉนวน `0.050/0.040 = 1.250` ยิปซัม `0.012/0.16 = 0.075` m²·K/W', en: 'Each layer’s R: brick `0.10/0.70 = 0.143`, insulation `0.050/0.040 = 1.250`, plasterboard `0.012/0.16 = 0.075` m²·K/W.' },
        { th: 'อนุกรม: `R = 0.143 + 1.250 + 0.075 = 1.468 m²·K/W` → `H = AΔT/R = 12 × 25/1.468 ≈ 204 W` ตอบ B', en: 'In series: `R = 0.143 + 1.250 + 0.075 = 1.468 m²·K/W` → `H = AΔT/R = 12 × 25/1.468 ≈ 204 W`. Answer B.' },
        { th: '240 W คิดแค่ชั้นฉนวน (ฉนวนเป็นตัวหลักแต่ไม่ใช่ทั้งหมด) 2.10 kW คิดแค่ชั้นอิฐ 14 W ใช้ k/L แทน L/k แล้วบวกกัน (กลับเศษส่วน)', en: '240 W counts only the insulation (it dominates, but is not everything); 2.10 kW counts only the brick; 14 W adds k/L instead of L/k (fraction upside down).' },
      ],
      calc: { got: () => (12 * 25) / (0.1 / 0.7 + 0.05 / 0.04 + 0.012 / 0.16), want: 204, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ทรงกลมรัศมี 5.0 cm อุณหภูมิ 727 °C แผ่รังสีแบบวัตถุดำ กำลังที่แผ่ออกเท่าใด (σ = 5.67×10⁻⁸ W/(m²·K⁴))',
        en: 'A sphere of radius 5.0 cm at 727 °C radiates as a blackbody. What power does it radiate? (σ = 5.67×10⁻⁸ W/(m²·K⁴))',
      },
      choices: ['1.78 kW', '498 W', '7.13 kW', '445 W', NONE],
      answer: 0,
      steps: [
        { th: '`T = 727 + 273 = 1000 K` และ `A = 4πr² = 4π(0.050)² = 0.0314 m²`', en: '`T = 727 + 273 = 1000 K` and `A = 4πr² = 4π(0.050)² = 0.0314 m²`.' },
        { th: '`P = eAσT⁴ = 1 × 0.0314 × 5.67×10⁻⁸ × (1000)⁴ = 0.0314 × 5.67×10⁴ ≈ 1781 W ≈ 1.78 kW` ตอบ A', en: '`P = eAσT⁴ = 1 × 0.0314 × 5.67×10⁻⁸ × (1000)⁴ = 0.0314 × 5.67×10⁴ ≈ 1781 W ≈ 1.78 kW`. Answer A.' },
        { th: '498 W ใช้ 727 (°C) ยกกำลังสี่ 7.13 kW ใช้ 10 cm เป็นรัศมี 445 W ใช้พื้นที่ πr² แทนพื้นที่ผิวทรงกลม', en: '498 W raises 727 (°C) to the fourth; 7.13 kW uses 10 cm as the radius; 445 W uses πr² instead of the sphere’s surface area.' },
      ],
      calc: { got: () => (5.67e-8 * 4 * Math.PI * 0.05 ** 2 * (727 + 273) ** 4) / 1000, want: 1.78, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'นักบินพื้นที่ผิว 1.8 m² สภาพเปล่งรังสี 0.97 ผิวหนัง 34 °C นั่งในห้องนักบินที่ผนังรอบตัว 24 °C เสียความร้อนโดยการแผ่รังสีสุทธิด้วยอัตราเท่าใด (σ = 5.67×10⁻⁸ W/(m²·K⁴))',
        en: 'A pilot with 1.8 m² of skin, emissivity 0.97 and skin temperature 34 °C sits in a cockpit whose surrounding walls are at 24 °C. At what net rate does the pilot lose heat by radiation? (σ = 5.67×10⁻⁸ W/(m²·K⁴))',
      },
      choices: ['879 W', '0.001 W', '109 W', '20 W', NONE],
      answer: 2,
      steps: [
        { th: 'เคลวิน: `T = 307 K`, `Tₑ = 297 K` → `T⁴ − Tₑ⁴ = 8.883×10⁹ − 7.781×10⁹ = 1.102×10⁹ K⁴`', en: 'Kelvin: `T = 307 K`, `Tₑ = 297 K` → `T⁴ − Tₑ⁴ = 8.883×10⁹ − 7.781×10⁹ = 1.102×10⁹ K⁴`.' },
        { th: '`P_net = eAσ(T⁴ − Tₑ⁴) = 0.97 × 1.8 × 5.67×10⁻⁸ × 1.102×10⁹ ≈ 109 W` ตอบ C (เท่ากับหลอดไฟดวงหนึ่ง)', en: '`P_net = eAσ(T⁴ − Tₑ⁴) = 0.97 × 1.8 × 5.67×10⁻⁸ × 1.102×10⁹ ≈ 109 W`. Answer C (about one light bulb).' },
        { th: '879 W ลืมรังสีที่ได้รับจากผนัง (ใช้ T⁴ อย่างเดียว) 0.001 W ใช้ (T − Tₑ)⁴ = 10⁴ ซึ่งผิด', en: '879 W ignores the radiation absorbed from the walls (T⁴ only); 0.001 W uses (T − Tₑ)⁴ = 10⁴, which is wrong.' },
      ],
      calc: { got: () => 0.97 * 1.8 * 5.67e-8 * ((34 + 273) ** 4 - (24 + 273) ** 4), want: 109, tol: 0.5 },
    },

    {
      kind: 'check',
      q: { th: 'ราวโลหะกับม้านั่งไม้อยู่กลางแจ้งในคืนเดียวกัน อุณหภูมิเท่ากัน ทำไมจับโลหะแล้วรู้สึกเย็นกว่า', en: 'A metal rail and a wooden bench are outside on the same night, at the same temperature. Why does the metal feel colder?' },
      choices: [
        { th: 'โลหะมีอุณหภูมิต่ำกว่าจริง', en: 'The metal really is colder' },
        { th: 'โลหะนำความร้อนดีกว่า ดึงความร้อนออกจากมือเร็วกว่า', en: 'Metal conducts better, drawing heat from the hand faster' },
        { th: 'ไม้แผ่รังสีความร้อนออกมามากกว่า', en: 'Wood radiates more heat' },
        { th: 'โลหะมีความจุความร้อนจำเพาะต่ำกว่า', en: 'Metal has a lower specific heat' },
      ],
      answer: 1,
      why: { th: 'อุณหภูมิเท่ากัน แต่ k ของโลหะสูงกว่าไม้หลายร้อยเท่า อัตราการเสียความร้อนจากมือ (kAΔT/L) จึงสูงกว่ามาก ผิวหนังรู้สึกถึงอัตรานี้', en: 'Same temperature, but metal’s k is hundreds of times wood’s, so the rate of heat loss from the hand (kAΔT/L) is far larger, and that rate is what skin feels.' },
    },
    {
      kind: 'check',
      q: { th: 'ความร้อนจากดวงอาทิตย์มาถึงโลกด้วยวิธีใด', en: 'How does heat from the Sun reach the Earth?' },
      choices: [
        { th: 'การนำความร้อน', en: 'Conduction' },
        { th: 'การพาความร้อน', en: 'Convection' },
        { th: 'การแผ่รังสี', en: 'Radiation' },
        { th: 'การนำและการพาร่วมกัน', en: 'Conduction and convection together' },
      ],
      answer: 2,
      why: { th: 'อวกาศเป็นสุญญากาศ ไม่มีอนุภาคให้ชนหรือของไหลให้พา มีเพียงคลื่นแม่เหล็กไฟฟ้าที่เดินทางผ่านได้', en: 'Space is a vacuum: no particles to collide and no fluid to flow. Only electromagnetic waves get through.' },
    },
    {
      kind: 'check',
      q: { th: 'อุณหภูมิสัมบูรณ์ของวัตถุดำเพิ่มเป็น 2 เท่า กำลังที่แผ่รังสีเพิ่มเป็นกี่เท่า', en: 'A blackbody’s absolute temperature doubles. By what factor does its radiated power increase?' },
      choices: ['2', '4', '8', '16'],
      answer: 3,
      why: { th: '`P ∝ T⁴` → `2⁴ = 16` เท่า', en: '`P ∝ T⁴` → `2⁴ = 16` times.' },
      calc: { got: () => 2 ** 4, want: 16 },
    },
    {
      kind: 'check',
      q: { th: 'เครื่องร่อนไต่ระดับได้โดยไม่มีเครื่องยนต์ อาศัยการถ่ายโอนความร้อนแบบใดในบรรยากาศ', en: 'A glider climbs without an engine. Which kind of heat transfer in the atmosphere does it ride?' },
      choices: [
        { th: 'การพาความร้อนตามธรรมชาติ (thermals)', en: 'Natural convection (thermals)' },
        { th: 'การนำความร้อนในอากาศ', en: 'Conduction through the air' },
        { th: 'การแผ่รังสีจากเมฆ', en: 'Radiation from clouds' },
        { th: 'การพาแบบบังคับ', en: 'Forced convection' },
      ],
      answer: 0,
      why: { th: 'พื้นที่ร้อนทำให้อากาศเหนือมันอุ่นขึ้น ความหนาแน่นลด จึงลอยตัวเป็นกระแสอากาศร้อน คือการพาความร้อนตามธรรมชาติ (ไม่มีพัดลมบังคับ)', en: 'Hot ground warms the air above it; the air’s density falls and it rises as a thermal: natural convection (no fan forcing it).' },
    },
    {
      kind: 'check',
      q: { th: 'แท่งอะลูมิเนียม (k = 205 W/(m·K)) ต้องนำความร้อน 41 kW ต่อพื้นที่หน้าตัด 1 m² ต้องมีเกรเดียนต์อุณหภูมิเท่าใด', en: 'An aluminium rod (k = 205 W/(m·K)) must carry 41 kW per square metre of cross-section. What temperature gradient is needed?' },
      choices: ['0.005 K/m', '8405 K/m', '200 K/m', '0.20 K/m'],
      answer: 2,
      why: { th: '`H/A = k(ΔT/L)` → `ΔT/L = 41,000/205 = 200 K/m` (0.005 กลับเศษส่วนเป็น 205/41,000 · 8405 คือ 41 × 205 คูณแทนหารและไม่แปลง kW · 0.20 คือ 41/205 ลืมแปลง kW เป็น W)', en: '`H/A = k(ΔT/L)` → `ΔT/L = 41,000/205 = 200 K/m`. (0.005 turns it upside down, 205/41,000 · 8405 is 41 × 205, multiplying instead of dividing with kW unconverted · 0.20 is 41/205, kW left unconverted.)' },
      calc: { got: () => 41000 / 205, want: 200 },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกสรุปสามวิธี:\n\n- **นำ** = ส่งต่อผ่านเนื้อวัสดุ `H = kAΔT/L` (แปลง mm/cm เป็น m) · หลายชั้นใช้ R = L/k บวกกัน ความร้อนผ่านทุกชั้นเท่ากัน\n- **พา** = ของไหลเคลื่อนที่ทั้งก้อน (thermals, sea breeze, พัดลม)\n- **แผ่รังสี** = คลื่นแม่เหล็กไฟฟ้า ผ่านสุญญากาศได้ `P = eAσT⁴` ใช้เคลวิน และสุทธิคือ T⁴ − Tₑ⁴ ไม่ใช่ (T − Tₑ)⁴\n- ดูดกลืนดี = แผ่รังสีดี ผิวมันวาวทั้งดูดและแผ่น้อย',
        en: 'Captain Hoot’s three-way summary:\n\n- **Conduction** = passed through the material, `H = kAΔT/L` (mm/cm to m) · layers: add R = L/k; the same heat goes through each.\n- **Convection** = the fluid itself moves (thermals, sea breeze, fans).\n- **Radiation** = electromagnetic waves, through a vacuum too, `P = eAσT⁴` in kelvin; net is T⁴ − Tₑ⁴, never (T − Tₑ)⁴.\n- Good absorber = good emitter; shiny surfaces do little of either.',
      },
    },
    { kind: 'see', to: 'tang/physics/heat', label: { th: 'ทบทวน: ความร้อนแฝงและ mcΔT', en: 'Review: latent heat and mcΔT' } },
    { kind: 'see', to: 'tang/physics/fluids-static', label: { th: 'เชื่อมโยง: แรงลอยตัวของอาร์คิมิดีส (ต้นเหตุการพาความร้อน)', en: 'Link: Archimedes’ buoyancy (what drives convection)' } },
    { kind: 'see', to: 'tang/physics/thermo-first-law', label: { th: 'ต่อด้วย: กฎข้อที่หนึ่งของอุณหพลศาสตร์', en: 'Next up: the first law of thermodynamics' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'การนำความร้อนในของแข็งเกิดขึ้นได้อย่างไร', en: 'How does conduction happen in a solid?' },
      choices: [
        { th: 'เนื้อวัสดุที่ร้อนเคลื่อนที่ไปยังด้านเย็น', en: 'Hot material moves to the cold side' },
        { th: 'คลื่นแม่เหล็กไฟฟ้าเดินทางผ่านเนื้อวัสดุเท่านั้น', en: 'Only electromagnetic waves crossing the material' },
        { th: 'อนุภาคที่มีพลังงานมากกว่าชนกับอนุภาคข้างเคียงส่งพลังงานต่อกันไป', en: 'More energetic particles collide with their neighbours, passing energy along' },
        { th: 'แรงโน้มถ่วงดึงความร้อนลงด้านล่าง', en: 'Gravity pulls the heat downward' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'การนำคือการส่งต่อพลังงานด้วยการชนของอิเล็กตรอนอิสระ อะตอม และโมเลกุล โดยเนื้อวัสดุไม่เคลื่อนที่ (ข้อ A คือการพา)', en: 'Conduction passes energy by collisions of free electrons, atoms and molecules while the material stays put. (A describes convection.)' },
      lesson: 'tang/physics/heat-transfer',
    },
    {
      id: 'q2',
      q: { th: 'แท่งทองแดงยาว 0.50 m พื้นที่หน้าตัด 2.0 cm² ปลายทั้งสองต่างกัน 80 °C ความร้อนไหลผ่านด้วยอัตราเท่าใด (k = 400 W/(m·K))', en: 'A copper rod 0.50 m long with a 2.0 cm² cross-section has an 80 °C difference between its ends. At what rate does heat flow along it? (k = 400 W/(m·K))' },
      choices: ['128 kW', '12.8 W', '6.4 W', '25.6 W', NONE],
      answer: 1,
      explain: { th: '`H = 400 × 2.0×10⁻⁴ × 80/0.50 = 12.8 W` (128 kW ไม่แปลง cm² เป็น m², 6.4 W ใช้ ΔT = 40, 25.6 W ใช้ L = 0.25 m)', en: '`H = 400 × 2.0×10⁻⁴ × 80/0.50 = 12.8 W`. (128 kW leaves cm² unconverted; 6.4 W uses ΔT = 40; 25.6 W uses L = 0.25 m.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => (400 * 2e-4 * 80) / 0.5, want: 12.8, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'แผ่นโลหะหนา 3.0 mm พื้นที่ 0.020 m² ผลต่างอุณหภูมิ 10 °C นำความร้อนได้ 2.0 kW สภาพนำความร้อนของโลหะเท่าใด', en: 'A metal plate 3.0 mm thick with area 0.020 m² and a 10 °C difference across it conducts 2.0 kW. What is its thermal conductivity?' },
      choices: ['30 W/(m·K)', '0.03 W/(m·K)', '3.0×10⁴ W/(m·K)', '300 W/(m·K)', NONE],
      answer: 0,
      explain: { th: '`k = HL/(AΔT) = 2000 × 0.0030/(0.020 × 10) = 30 W/(m·K)` (3.0×10⁴ ใส่ L เป็น 3 mm โดยไม่แปลง)', en: '`k = HL/(AΔT) = 2000 × 0.0030/(0.020 × 10) = 30 W/(m·K)`. (3.0×10⁴ leaves L as 3 mm.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => (2000 * 0.003) / (0.02 * 10), want: 30, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'ฉนวนหนา 0.10 m มี k = 0.040 W/(m·K) ค่า R เท่าใด', en: 'Insulation 0.10 m thick has k = 0.040 W/(m·K). What is its R value?' },
      choices: ['0.004 m²·K/W', '0.40 m²·K/W', '2.5 m²·K/W', '25 m²·K/W', NONE],
      answer: 2,
      explain: { th: '`R = L/k = 0.10/0.040 = 2.5 m²·K/W` (0.004 คือคูณ L × k)', en: '`R = L/k = 0.10/0.040 = 2.5 m²·K/W`. (0.004 multiplies L × k.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => 0.1 / 0.04, want: 2.5, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'กล่องโฟมใส่น้ำแข็งมีพื้นที่ผิวรวม 1.2 m² ผนังหนา 2.5 cm (k = 0.030 W/(m·K)) ข้างนอก 30 °C ข้างในเป็นน้ำแข็ง 0 °C น้ำแข็งละลายชั่วโมงละกี่กิโลกรัม (L_f = 335 kJ/kg)', en: 'A foam cool box has 1.2 m² of total wall area, walls 2.5 cm thick (k = 0.030 W/(m·K)), 30 °C outside and ice at 0 °C inside. How many kilograms of ice melt per hour? (L_f = 335 kJ/kg)' },
      choices: ['0.129 kg', '0.464 kg', '4.64 kg', '0.0077 kg', NONE],
      answer: 1,
      explain: { th: '`H = 0.030 × 1.2 × 30/0.025 = 43.2 W` → ใน 1 ชั่วโมง `43.2 × 3600 = 155,520 J` → `m = 155,520/335,000 ≈ 0.464 kg` (0.0077 kg คือค่าต่อนาที, 4.64 kg เลื่อนจุดทศนิยม)', en: '`H = 0.030 × 1.2 × 30/0.025 = 43.2 W` → in an hour `43.2 × 3600 = 155,520 J` → `m = 155,520/335,000 ≈ 0.464 kg`. (0.0077 kg is the per-minute figure; 4.64 kg slips a decimal.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => ((0.03 * 1.2 * 30) / 0.025) * 3600 / 3.35e5, want: 0.464, tol: 0.0005 },
    },
    {
      id: 'q6',
      q: { th: '"วัตถุดำ (blackbody)" ในฟิสิกส์หมายถึงอะไร', en: 'What does "blackbody" mean in physics?' },
      choices: [
        { th: 'วัตถุที่ทาสีดำ', en: 'An object painted black' },
        { th: 'วัตถุที่ไม่แผ่รังสีเลย', en: 'An object that emits no radiation' },
        { th: 'วัตถุที่อุณหภูมิ 0 K', en: 'An object at 0 K' },
        { th: 'วัตถุที่ดูดกลืนรังสีที่ตกกระทบได้ทั้งหมด (e = 1)', en: 'An object that absorbs all radiation falling on it (e = 1)' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'วัตถุดำดูดกลืนทั้งหมดและเป็นตัวแผ่รังสีที่ดีที่สุดด้วย (e = 1) วัตถุดำที่ร้อนเรืองแสงได้ เช่น รูเล็ก ๆ ของเตาหลอม', en: 'A blackbody absorbs everything and is also the best possible emitter (e = 1). A hot blackbody glows, like a small hole in a furnace.' },
      lesson: 'tang/physics/heat-transfer',
    },
    {
      id: 'q7',
      q: { th: 'ผิวพื้นที่ 0.20 m² สภาพเปล่งรังสี 0.80 อุณหภูมิ 500 K แผ่รังสีด้วยกำลังเท่าใด (σ = 5.67×10⁻⁸ W/(m²·K⁴))', en: 'A 0.20 m² surface with emissivity 0.80 is at 500 K. What power does it radiate? (σ = 5.67×10⁻⁸ W/(m²·K⁴))' },
      choices: ['709 W', '4.5 W', '567 W', '2.84 kW', NONE],
      answer: 2,
      explain: { th: '`P = 0.80 × 0.20 × 5.67×10⁻⁸ × 500⁴ = 0.16 × 5.67×10⁻⁸ × 6.25×10¹⁰ = 567 W` (709 W ลืม e)', en: '`P = 0.80 × 0.20 × 5.67×10⁻⁸ × 500⁴ = 0.16 × 5.67×10⁻⁸ × 6.25×10¹⁰ = 567 W`. (709 W forgets e.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => 0.8 * 0.2 * 5.67e-8 * 500 ** 4, want: 567, tol: 0.5 },
    },
    {
      id: 'q8',
      q: { th: 'แผ่นโลหะร้อนขึ้นจาก 27 °C เป็น 327 °C กำลังที่แผ่รังสีเพิ่มเป็นกี่เท่า', en: 'A metal plate heats from 27 °C to 327 °C. By what factor does its radiated power increase?' },
      choices: ['12', '16', '2', '2.2×10⁴', NONE],
      answer: 1,
      explain: { th: 'ใช้เคลวิน: `(600/300)⁴ = 2⁴ = 16` (2.2×10⁴ คือ (327/27)⁴ ใช้ °C ผิด, 12 คืออัตราส่วน °C)', en: 'Use kelvin: `(600/300)⁴ = 2⁴ = 16`. (2.2×10⁴ is (327/27)⁴ with °C; 12 is the Celsius ratio.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => ((327 + 273) / (27 + 273)) ** 4, want: 16, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'แผ่นวัตถุดำพื้นที่ 0.50 m² อุณหภูมิ 400 K อยู่ในห้องที่ผนัง 300 K เสียความร้อนโดยการแผ่รังสีสุทธิเท่าใด (σ = 5.67×10⁻⁸ W/(m²·K⁴))', en: 'A 0.50 m² blackbody plate at 400 K is in a room whose walls are at 300 K. What is its net radiative loss? (σ = 5.67×10⁻⁸ W/(m²·K⁴))' },
      choices: ['726 W', '2.8 W', '230 W', '496 W', NONE],
      answer: 3,
      explain: { th: '`P = σA(T⁴ − Tₑ⁴) = 5.67×10⁻⁸ × 0.50 × (2.56×10¹⁰ − 0.81×10¹⁰) ≈ 496 W` (726 W ไม่หักรังสีที่ได้รับ, 2.8 W ใช้ (T − Tₑ)⁴)', en: '`P = σA(T⁴ − Tₑ⁴) = 5.67×10⁻⁸ × 0.50 × (2.56×10¹⁰ − 0.81×10¹⁰) ≈ 496 W`. (726 W ignores what it absorbs; 2.8 W uses (T − Tₑ)⁴.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => 5.67e-8 * 0.5 * (400 ** 4 - 300 ** 4), want: 496, tol: 0.5 },
    },
    {
      id: 'q10',
      q: { th: 'กระติกน้ำร้อนสุญญากาศเก็บความร้อนได้นานเพราะอะไร', en: 'Why does a vacuum flask keep drinks hot for so long?' },
      choices: [
        { th: 'สุญญากาศกันการนำและการพา ผิวเคลือบเงินลดการแผ่รังสี', en: 'The vacuum stops conduction and convection; the silvering cuts radiation' },
        { th: 'สุญญากาศกันการแผ่รังสีได้ทั้งหมด', en: 'The vacuum blocks all radiation' },
        { th: 'แก้วมีความจุความร้อนจำเพาะสูง', en: 'Glass has a high specific heat' },
        { th: 'ผิวเคลือบเงินดูดกลืนรังสีได้ดี', en: 'The silvering absorbs radiation well' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'สุญญากาศไม่มีอนุภาคให้ชนหรือไหล การนำและการพาจึงหยุด แต่รังสีผ่านสุญญากาศได้ จึงต้องเคลือบเงินให้สะท้อน (ผิวมันวาวดูดกลืนและแผ่รังสีน้อย)', en: 'A vacuum has no particles to collide or flow, so conduction and convection stop. Radiation does cross a vacuum, hence the reflective silvering (shiny surfaces absorb and emit little).' },
      lesson: 'tang/physics/heat-transfer',
    },
    {
      id: 'q11',
      q: { th: 'ผนังสองชั้นหนาเท่ากัน ชั้นแรก k₁ = 2k₂ ผลต่างอุณหภูมิทั้งผนัง 30 °C อุณหภูมิตกคร่อมชั้นที่สองเท่าใด', en: 'A wall has two layers of equal thickness, with k₁ = 2k₂. The total temperature difference is 30 °C. How much of it is across the second layer?' },
      choices: ['10 °C', '15 °C', '20 °C', '30 °C', NONE],
      answer: 2,
      explain: { th: '`R = L/k` → `R₂ = 2R₁` อุณหภูมิตกคร่อมแบ่งตามสัดส่วน R (ความร้อนผ่านเท่ากัน) ชั้นที่สองได้ `2/3 × 30 = 20 °C` (10 °C สลับ, 15 °C แบ่งครึ่ง)', en: '`R = L/k` → `R₂ = 2R₁`. With the same heat current, the drop splits in proportion to R: layer two takes `2/3 × 30 = 20 °C`. (10 °C swaps them; 15 °C splits evenly.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => (2 / 3) * 30, want: 20, tol: 1e-9 },
    },
    {
      id: 'q12',
      q: { th: 'ลมทะเล (sea breeze) ตอนกลางวันเกิดจากกลไกใด', en: 'What drives the daytime sea breeze?' },
      choices: [
        { th: 'การนำความร้อนจากทะเลสู่แผ่นดิน', en: 'Conduction from the sea to the land' },
        { th: 'แผ่นดินร้อนเร็วกว่าทะเล อากาศเหนือแผ่นดินลอยขึ้น อากาศจากทะเลไหลเข้าแทน (การพาความร้อน)', en: 'Land heats faster than sea; air over the land rises and sea air flows in (convection)' },
        { th: 'ทะเลแผ่รังสีมากกว่าแผ่นดิน', en: 'The sea radiates more than the land' },
        { th: 'แรงโคริโอลิสเพียงอย่างเดียว', en: 'The Coriolis force alone' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'น้ำมี c สูง ร้อนช้า แผ่นดินร้อนเร็วกว่า อากาศเหนือแผ่นดินอุ่น ความหนาแน่นต่ำ ลอยขึ้น เกิดการหมุนเวียนแบบการพาความร้อน กลางคืนกลับทิศเป็นลมบก', en: 'Water’s high c makes it warm slowly; land warms faster, the air over it becomes less dense and rises, and a convective circulation forms. At night it reverses into a land breeze.' },
      lesson: 'tang/physics/heat-transfer',
    },
    {
      id: 'q13',
      q: { th: 'ผนังบ้านพื้นที่ 20 m² มีฉนวนค่า R = 11 และแผ่นผนังค่า R = 2.0 (ทั้งสองเป็นหน่วยสหรัฐฯ ft²·h·°F/Btu โดย 1 หน่วย = 0.176 m²·K/W) ข้างในอุ่นกว่าข้างนอก 18 °C ความร้อนผ่านผนังในหนึ่งชั่วโมงเท่าใด', en: 'A 20 m² house wall has insulation of R = 11 and board of R = 2.0, both in US units of ft²·h·°F/Btu (1 unit = 0.176 m²·K/W). Inside is 18 °C warmer than outside. How much heat passes through the wall in one hour?' },
      choices: ['99.7 kJ', '17.5 kJ', '157 kJ', '566 kJ', NONE],
      answer: 3,
      explain: { th: 'อนุกรม: `R = 11 + 2.0 = 13` หน่วยสหรัฐฯ `= 13 × 0.176 = 2.29 m²·K/W` → `H = AΔT/R = 20 × 18/2.29 ≈ 157 W` → ใน 1 ชั่วโมง `157 × 3600 ≈ 566 kJ` (99.7 kJ ไม่แปลงหน่วย R · 17.5 kJ หารด้วย 0.176 แทนการคูณ · 157 kJ เอากำลัง 157 W มาตอบเป็นพลังงานโดยไม่คูณเวลา)', en: 'In series: `R = 11 + 2.0 = 13` US units `= 13 × 0.176 = 2.29 m²·K/W` → `H = AΔT/R = 20 × 18/2.29 ≈ 157 W` → in one hour `157 × 3600 ≈ 566 kJ`. (99.7 kJ skips the R conversion · 17.5 kJ divides by 0.176 instead of multiplying · 157 kJ gives the 157 W power as the energy without multiplying by the time.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => ((20 * 18) / ((11 + 2.0) * 0.176)) * 3600 / 1000, want: 566, tol: 0.5 },
    },
    {
      id: 'q14',
      q: { th: 'ทรงกลมรัศมี 4.0 cm ประพฤติตัวเป็นวัตถุดำ อยู่ในสมดุลกับสิ่งแวดล้อมและดูดกลืนรังสีจากสิ่งแวดล้อม 12 kW อุณหภูมิของทรงกลมเท่าใด (σ = 5.67×10⁻⁸ W/(m²·K⁴))', en: 'A sphere of radius 4.0 cm acts as a blackbody. It is in equilibrium with its surroundings and absorbs 12 kW of radiation from them. What is the sphere’s temperature? (σ = 5.67×10⁻⁸ W/(m²·K⁴))' },
      choices: ['1.80×10³ K', '2.55×10³ K', '3.24×10⁶ K', '1.53×10³ K', NONE],
      answer: 0,
      explain: { th: 'สมดุล: แผ่รังสีออกเท่ากับที่ดูดกลืน `σAT⁴ = 12,000 W` โดย `A = 4π(0.040)² = 0.0201 m²` → `T⁴ = 12,000/(5.67×10⁻⁸ × 0.0201) = 1.05×10¹³` → `T ≈ 1.80×10³ K` (2.55×10³ K ใช้พื้นที่ πr² · 3.24×10⁶ K ถอดรากที่สองแทนรากที่สี่ · 1.53×10³ K ลบ 273 ซึ่งเป็นค่าองศาเซลเซียส ไม่ใช่เคลวิน)', en: 'Equilibrium: it emits what it absorbs, `σAT⁴ = 12,000 W`, with `A = 4π(0.040)² = 0.0201 m²` → `T⁴ = 12,000/(5.67×10⁻⁸ × 0.0201) = 1.05×10¹³` → `T ≈ 1.80×10³ K`. (2.55×10³ K uses the area πr² · 3.24×10⁶ K takes a square root instead of a fourth root · 1.53×10³ K subtracts 273, which is the Celsius value, not kelvin.)' },
      lesson: 'tang/physics/heat-transfer',
      calc: { got: () => (12000 / (5.67e-8 * 4 * Math.PI * 0.04 ** 2)) ** 0.25 / 1000, want: 1.8, tol: 0.005 },
    },
  ],
};

// ─── Ch. 20 · First law of thermodynamics ────────────────────────────────────

const firstLaw: Lesson = {
  id: 'thermo-first-law',
  title: { th: 'กฎข้อที่หนึ่งของอุณหพลศาสตร์', en: 'The first law of thermodynamics' },
  summary: {
    th: 'ความร้อนและกฎข้อที่ศูนย์ พลังงานภายใน งานที่ระบบทำ W = PΔV กฎข้อที่หนึ่ง Q = ΔU + W และเครื่องหมาย กระบวนการความดันคงที่ ปริมาตรคงที่ อุณหภูมิคงที่ และอะเดียแบติก ความจุความร้อนจำเพาะของแก๊ส c_p − c_v = R/M อัตราส่วน γ งานเท่ากับพื้นที่ใต้กราฟ P–V และประสิทธิภาพเครื่องยนต์ความร้อนกับขีดจำกัดคาร์โนต์',
    en: 'Heat and the zeroth law, internal energy, work done by a system W = PΔV, the first law Q = ΔU + W and its signs, isobaric, isovolumic, isothermal and adiabatic processes, specific heats of gases c_p − c_v = R/M, the ratio γ, work as area on a P–V diagram, and heat-engine efficiency with the Carnot limit.',
  },
  minutes: 40,
  group: PHY.heat,
  ref: SCHAUM(20),
  covers: ['S20:heat', 'S20:internal-energy', 'S20:work-done-by-a-system', 'S20:first-law-of-thermodynamics', 'S20:isobaric-process', 'S20:isovolumic-process', 'S20:isothermal-process', 'S20:adiabatic-process', 'S20:specific-heats-of-gases', 'S20:specific-heat-ratio', 'S20:work-related-to-area', 'S20:efficiency-of-a-heat-engine'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'System / surroundings', th: 'ระบบ / สิ่งแวดล้อม' },
        { en: 'Thermal equilibrium', th: 'สมดุลความร้อน' },
        { en: 'Zeroth law of thermodynamics', th: 'กฎข้อที่ศูนย์ของอุณหพลศาสตร์' },
        { en: 'Internal energy (U)', th: 'พลังงานภายใน' },
        { en: 'Work done by the system (W)', th: 'งานที่ระบบทำ', note: { th: 'บวกเมื่อระบบขยายตัวทำงานให้สิ่งแวดล้อม', en: 'positive when the system expands and does work on the surroundings' } },
        { en: 'First law of thermodynamics', th: 'กฎข้อที่หนึ่งของอุณหพลศาสตร์' },
        { en: 'Isobaric process', th: 'กระบวนการความดันคงที่' },
        { en: 'Isovolumic (isochoric) process', th: 'กระบวนการปริมาตรคงที่' },
        { en: 'Isothermal process', th: 'กระบวนการอุณหภูมิคงที่' },
        { en: 'Adiabatic process', th: 'กระบวนการอะเดียแบติก', note: { th: 'ไม่มีความร้อนเข้าออก Q = 0', en: 'no heat in or out, Q = 0' } },
        { en: 'Specific heat at constant volume / pressure (c_v, c_p)', th: 'ความจุความร้อนจำเพาะที่ปริมาตรคงที่ / ความดันคงที่' },
        { en: 'Specific heat ratio (γ = c_p/c_v)', th: 'อัตราส่วนความจุความร้อนจำเพาะ' },
        { en: 'P–V diagram', th: 'แผนภาพความดัน–ปริมาตร' },
        { en: 'Heat engine / efficiency', th: 'เครื่องยนต์ความร้อน / ประสิทธิภาพ' },
        { en: 'Carnot cycle', th: 'วัฏจักรคาร์โนต์' },
        { en: 'Refrigerator / heat pump', th: 'ตู้เย็น / ปั๊มความร้อน' },
        { en: 'Coefficient of performance (COP)', th: 'สัมประสิทธิ์สมรรถนะ', note: { th: 'ตู้เย็น Q_c/W · ปั๊มความร้อน Q_h/W', en: 'fridge Q_c/W · heat pump Q_h/W' } },
      ],
    },

    { kind: 'heading', text: { th: '1. ความร้อน (Heat) และกฎข้อที่ศูนย์', en: '1. Heat and the zeroth law' } },
    {
      kind: 'text',
      body: {
        th: '**ความร้อน ΔQ** คือพลังงานความร้อนที่ไหลจากวัตถุหรือระบบหนึ่งไปยังอีกระบบที่สัมผัสกัน **เพราะอุณหภูมิต่างกัน** ความร้อนไหลจากร้อนไปเย็นเสมอ วัตถุสองชิ้นที่สัมผัสกันจะอยู่ใน **สมดุลความร้อน (thermal equilibrium)** คือไม่มีความร้อนสุทธิไหลระหว่างกัน เมื่ออุณหภูมิเท่ากันเท่านั้น\n\n**กฎข้อที่ศูนย์ (Zeroth law):** ถ้าวัตถุ A อยู่ในสมดุลความร้อนกับ C และ B ก็อยู่ในสมดุลความร้อนกับ C แล้ว A กับ B อยู่ในสมดุลความร้อนกันด้วย นี่คือหลักการของ **เทอร์โมมิเตอร์**: เทอร์โมมิเตอร์ (C) แตะ A แล้วอ่านได้ค่าเดียวกับตอนแตะ B แปลว่า A กับ B อุณหภูมิเท่ากัน โดยไม่ต้องเอา A กับ B มาแตะกัน',
        en: '**Heat ΔQ** is thermal energy that flows from one body or system to another in contact with it **because of their temperature difference**. Heat always flows from hot to cold. Two objects in contact are in **thermal equilibrium** (no net heat flow between them) only when their temperatures are equal.\n\n**The zeroth law:** if A is in thermal equilibrium with C, and B is also in thermal equilibrium with C, then A and B are in thermal equilibrium with each other. This is what makes a **thermometer** work: the thermometer (C) touching A reads the same as when touching B, so A and B are at the same temperature without ever touching each other.',
      },
    },

    { kind: 'heading', text: { th: '2. พลังงานภายใน (Internal energy)', en: '2. Internal energy' } },
    {
      kind: 'text',
      body: {
        th: '**พลังงานภายใน U** ของระบบคือพลังงานทั้งหมดที่อะตอมและโมเลกุลของระบบมีอยู่รวมกัน (พลังงานจลน์ของการเลื่อนที่ การหมุน การสั่น และพลังงานศักย์ระหว่างโมเลกุล) U เป็น **ตัวแปรสถานะ (state variable)**: ขึ้นกับสภาวะปัจจุบันของระบบเท่านั้น ไม่ขึ้นกับว่ามาถึงสภาวะนี้ด้วยเส้นทางใด\n\nสำหรับ **แก๊สอุดมคติ** โมเลกุลไม่มีแรงต่อกัน พลังงานภายในจึงมีแต่พลังงานจลน์ **U ขึ้นกับอุณหภูมิอย่างเดียว** (แก๊สอะตอมเดี่ยว `U = (3/2)nRT`) ข้อนี้สำคัญมาก: แก๊สอุดมคติที่อุณหภูมิไม่เปลี่ยน ΔU = 0 และเมื่อวนกลับมาสภาวะเดิมครบรอบ ΔU = 0 เสมอ',
        en: 'The **internal energy U** of a system is its total energy content: the sum of all the energy its atoms and molecules have (translational, rotational and vibrational KE, plus intermolecular PE). U is a **state variable**: it depends only on the system’s present state, not on how it got there.\n\nFor an **ideal gas** the molecules exert no forces on each other, so the internal energy is all kinetic and **U depends on temperature alone** (monatomic gas: `U = (3/2)nRT`). This matters a lot: an ideal gas whose temperature does not change has ΔU = 0, and over a complete cycle back to the starting state ΔU = 0, always.',
      },
    },

    { kind: 'heading', text: { th: '3. งานที่ระบบทำ (Work done by a system)', en: '3. Work done by a system' } },
    {
      kind: 'text',
      body: {
        th: 'งานที่ระบบทำ ΔW **เป็นบวกเมื่อระบบเสียพลังงานให้สิ่งแวดล้อม** (เช่น แก๊สขยายตัวดันลูกสูบออก) และ **เป็นลบเมื่อสิ่งแวดล้อมทำงานกับระบบ** ให้พลังงานแก่ระบบ (เช่น ลูกสูบอัดแก๊ส)\n\nเมื่อของไหลที่ความดันคงที่ P ขยายตัว ΔV แรง PA ดันลูกสูบไปได้ระยะ Δx งาน = `PA·Δx = PΔV` ขยายตัว (ΔV > 0) งานบวก อัดตัว (ΔV < 0) งานลบ ไม่มีการเปลี่ยนปริมาตร ไม่มีงาน\n\nของแข็งและของเหลวขยายตัวน้อยมาก งาน PΔV ต่อบรรยากาศจึงเล็กจนละทิ้งได้เมื่อเทียบกับความร้อนที่ให้ (ΔU ≈ Q) แต่สำหรับการต้มน้ำเป็นไอ ปริมาตรเพิ่มราว 1700 เท่า งานขยายตัวจึงกินความร้อนแฝงไปราว 7–8%',
        en: 'The work done by a system ΔW is **positive when the system loses energy to its surroundings** (a gas expanding and pushing a piston out) and **negative when the surroundings do work on the system**, giving it energy (a piston compressing the gas).\n\nWhen a fluid at constant pressure P expands by ΔV, the force PA moves the piston a distance Δx, so the work is `PA·Δx = PΔV`. Expansion (ΔV > 0): positive work; compression (ΔV < 0): negative; no volume change: no work.\n\nSolids and liquids barely expand, so their PΔV work against the atmosphere is negligible next to the heat supplied (ΔU ≈ Q). But boiling water expands about 1700 times, so the expansion work takes about 7–8% of the latent heat.',
      },
    },
    { kind: 'formula', label: { th: 'งานที่ของไหลทำที่ความดันคงที่', en: 'Work done by a fluid at constant pressure' }, expr: 'ΔW = P · ΔV', vars: [{ sym: 'P', meaning: { th: 'ความดัน (Pa)', en: 'pressure (Pa)' } }, { sym: 'ΔV', meaning: { th: '`V_{สุดท้าย} − V_{เริ่มต้น}` (m³) 1 L = 10⁻³ m³', en: 'V_final − V_initial (m³); 1 L = 10⁻³ m³' } }] },

    { kind: 'heading', text: { th: '4. กฎข้อที่หนึ่งของอุณหพลศาสตร์ (First law)', en: '4. The first law of thermodynamics' } },
    {
      kind: 'text',
      body: {
        th: 'กฎข้อที่หนึ่งคือ **กฎอนุรักษ์พลังงาน** ในภาษาของความร้อน: ถ้าความร้อน ΔQ ไหลเข้าระบบ พลังงานนั้นต้องไปปรากฏเป็นพลังงานภายในที่เพิ่มขึ้น ΔU และ/หรืองาน ΔW ที่ระบบทำต่อสิ่งแวดล้อม `ΔQ = ΔU + ΔW`\n\n**ข้อตกลงเครื่องหมาย (ต้องจำให้แม่น):**\n\n- ΔQ **บวก** เมื่อความร้อน **เข้า** ระบบ ลบเมื่อความร้อน **ออก**\n- ΔW **บวก** เมื่อ **ระบบทำงาน** (ขยายตัว) ลบเมื่อ **มีงานทำกับระบบ** (ถูกอัด)\n- ΔU บวกเมื่อพลังงานภายในเพิ่ม (แก๊สอุดมคติ: อุณหภูมิสูงขึ้น)\n\nเช่น ระบบได้รับความร้อน 500 J และถูกอัดด้วยงาน 200 J: `ΔU = Q − W = 500 − (−200) = +700 J` (พลังงานเข้าทั้งสองทาง)\n\nระวังหน่วย: ถ้าโจทย์ให้ความร้อนเป็น cal หรือ kcal ต้องแปลงเป็น J (× 4.184) ก่อนรวมกับงานที่เป็น J (บางตำราใช้ ΔU = Q + W โดยนิยาม W เป็นงานที่ทำ "กับ" ระบบ ผลเหมือนกันถ้าใช้เครื่องหมายสอดคล้อง) **ในบทเรียนนี้ใช้แบบของ Schaum ตลอด: `ΔU = Q − W` โดย W คืองานที่ระบบทำ**\n\n**กรณีที่พบบ่อยในโจทย์:**\n\n- **ของแข็งและของเหลวถูกทำให้ร้อน:** งานขยายตัวเล็กมาก W ≈ 0 จึง `ΔU ≈ Q = mcΔT` · **น้ำแข็งหลอม** (ไม่คิดการเปลี่ยนปริมาตร) `ΔU = Q = mL_f`\n- **พลังงานกลกลายเป็นพลังงานภายใน:** แรงเสียดทาน สปริงที่สั่นจนหยุด มอเตอร์ที่กวนน้ำ น้ำตกที่ตกกระทบพื้น งานกลทั้งหมด (หรือตามสัดส่วนที่โจทย์บอก) กลายเป็นความร้อนที่ทำให้วัตถุร้อนขึ้น ตั้งสมการ `พลังงานกล = mcΔT` เช่น น้ำตกสูง h: `mgh = mcΔT` → `ΔT = gh/c` (มวลตัดกัน) · มอเตอร์กำลัง P ใช้เวลา `t = mcΔT/P` (1 hp = 746 W) · สปริง `½kx² = (m₁c₁ + m₂c₂)ΔT`\n- **ลูกสูบที่มีน้ำหนักวางอยู่:** แก๊สใต้ลูกสูบมีความดัน `P = P_atm + mg/A` ตลอดการขยายตัว งาน `W = PΔV = P·A·Δh`',
        en: 'The first law is **energy conservation** in the language of heat: if heat ΔQ flows into a system, that energy must appear as an increase in internal energy ΔU and/or as work ΔW done by the system on its surroundings: `ΔQ = ΔU + ΔW`.\n\n**Sign convention (learn it cold):**\n\n- ΔQ is **positive** when heat **enters** the system, negative when it **leaves**.\n- ΔW is **positive** when **the system does work** (expands), negative when **work is done on it** (compressed).\n- ΔU is positive when the internal energy rises (ideal gas: temperature up).\n\nE.g. a system receives 500 J of heat and is compressed with 200 J of work: `ΔU = Q − W = 500 − (−200) = +700 J` (energy comes in both ways).\n\nWatch the units: heat given in cal or kcal must be turned into J (× 4.184) before combining with work in J. (Some books write ΔU = Q + W with W defined as work done *on* the system; the physics is the same if the signs are consistent.) **This lesson uses Schaum’s form throughout: `ΔU = Q − W`, with W the work done by the system.**\n\n**Cases that come up often:**\n\n- **Heating a solid or liquid:** the expansion work is tiny, W ≈ 0, so `ΔU ≈ Q = mcΔT` · **ice melting** (volume change neglected): `ΔU = Q = mL_f`.\n- **Mechanical energy turned into internal energy:** friction, a spring vibrating until it stops, a motor stirring water, a waterfall hitting the bottom. All the mechanical work (or the fraction the problem gives) becomes heat that warms the object: set `mechanical energy = mcΔT`. A fall of height h: `mgh = mcΔT` → `ΔT = gh/c` (mass cancels) · a motor of power P takes `t = mcΔT/P` (1 hp = 746 W) · a spring: `½kx² = (m₁c₁ + m₂c₂)ΔT`.\n- **A piston with a weight on it:** the gas below is at `P = P_atm + mg/A` throughout the expansion, and the work is `W = PΔV = P·A·Δh`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎข้อที่หนึ่ง', en: 'The first law' },
      expr: 'ΔQ = ΔU + ΔW      ΔU = ΔQ − ΔW',
      vars: [
        { sym: 'ΔQ', meaning: { th: 'ความร้อนเข้าระบบ (+) / ออก (−)', en: 'heat into the system (+) / out (−)' } },
        { sym: 'ΔU', meaning: { th: 'การเปลี่ยนพลังงานภายใน', en: 'change in internal energy' } },
        { sym: 'ΔW', meaning: { th: 'งานที่ระบบทำ (+) / งานที่ทำกับระบบ (−)', en: 'work done by the system (+) / on it (−)' } },
      ],
    },

    { kind: 'heading', text: { th: '5–8. สี่กระบวนการหลัก', en: '5–8. The four standard processes' } },
    {
      kind: 'text',
      body: {
        th: '**5. กระบวนการความดันคงที่ (isobaric):** P คงที่ งาน `W = PΔV` ความร้อนที่ให้ส่วนหนึ่งเพิ่ม U ส่วนหนึ่งกลายเป็นงาน `Q = ΔU + PΔV` บนกราฟ P–V เป็นเส้นนอน\n\n**6. กระบวนการปริมาตรคงที่ (isovolumic หรือ isochoric):** V คงที่ `W = PΔV = 0` กฎข้อที่หนึ่งเหลือ `Q = ΔU` ความร้อนทั้งหมดที่เข้าไปกลายเป็นพลังงานภายใน (อุณหภูมิเพิ่ม) เช่น ถังแก๊สปิดสนิทถูกแดด บนกราฟ P–V เป็นเส้นตั้ง\n\n**7. กระบวนการอุณหภูมิคงที่ (isothermal):** T คงที่ สำหรับแก๊สอุดมคติ U ขึ้นกับ T อย่างเดียว จึง `ΔU = 0` และ `Q = W` ความร้อนที่เข้าไปกลายเป็นงานทั้งหมด (หรืองานที่ทำกับแก๊สไหลออกเป็นความร้อนทั้งหมด) งานในการเปลี่ยนจาก V₁ เป็น V₂: `W = nRT ln(V₂/V₁) = P₁V₁ ln(V₂/V₁) = 2.30 P₁V₁ log(V₂/V₁)` **ข้อควรระวัง:** ΔU = 0 จริงเฉพาะแก๊สอุดมคติ น้ำแข็งหลอมที่ 0 °C เป็นกระบวนการอุณหภูมิคงที่แต่ ΔU ≠ 0 (พลังงานศักย์ระหว่างโมเลกุลเพิ่ม)\n\n**8. กระบวนการอะเดียแบติก (adiabatic):** ไม่มีความร้อนเข้าออก `Q = 0` จึง `0 = ΔU + W` → `ΔU = −W` แก๊สที่ขยายตัวทำงานด้วยพลังงานภายในของตัวเอง **จึงเย็นลง** แก๊สที่ถูกอัด งานที่ทำกับมันกลายเป็นพลังงานภายใน **จึงร้อนขึ้น** เกิดขึ้นเมื่อกระบวนการเร็วมากจนความร้อนถ่ายเทไม่ทัน หรือระบบหุ้มฉนวน สำหรับแก๊สอุดมคติ: `P₁V₁^γ = P₂V₂^γ` และ `T₁V₁^(γ−1) = T₂V₂^(γ−1)` บนกราฟ P–V เส้นอะเดียแบติกชันกว่าเส้นอุณหภูมิคงที่\n\nตัวอย่างอะเดียแบติกในโลกจริง: เครื่องยนต์ดีเซลอัดอากาศเร็วจนร้อนพอจุดเชื้อเพลิงเอง · คอมเพรสเซอร์ของเครื่องยนต์ไอพ่นทำให้อากาศร้อนขึ้นหลายร้อยองศา · **อากาศที่ลอยตัวขึ้นขยายตัวและเย็นลงแบบอะเดียแบติก** ราว 3 °C ต่อ 1000 ft (อัตราลดอุณหภูมิอะเดียแบติกแห้ง 9.8 °C/km) จนถึงจุดน้ำค้างแล้วเกิดเมฆ · ลมที่ไหลลงเขาถูกอัดจนร้อน (ลมเฟิน)\n\n**งานในกระบวนการอะเดียแบติก:** เพราะ Q = 0 งานที่แก๊สทำเท่ากับพลังงานภายในที่ลดลง `W = −ΔU = −mc_vΔT` (หรือ `W = (P₁V₁ − P₂V₂)/(γ − 1)`) ถ้าแก๊สถูกอัดให้ร้อนจาก T₁ เป็น T₂ งานที่ต้องทำกับแก๊สคือ `mc_v(T₂ − T₁)` (ในรูปงานที่แก๊สทำจะติดลบ)',
        en: '**5. Isobaric (constant pressure):** P fixed, work `W = PΔV`. Part of the heat raises U and part becomes work: `Q = ΔU + PΔV`. A horizontal line on a P–V diagram.\n\n**6. Isovolumic (isochoric, constant volume):** V fixed, `W = PΔV = 0`, so the first law becomes `Q = ΔU`: all the heat goes into internal energy (the temperature rises), as in a sealed gas bottle in the sun. A vertical line on a P–V diagram.\n\n**7. Isothermal (constant temperature):** for an ideal gas U depends only on T, so `ΔU = 0` and `Q = W`: all the heat taken in becomes work (or all the work done on the gas leaves as heat). Work from V₁ to V₂: `W = nRT ln(V₂/V₁) = P₁V₁ ln(V₂/V₁) = 2.30 P₁V₁ log(V₂/V₁)`. **Caution:** ΔU = 0 only for an ideal gas. Ice melting at 0 °C is isothermal, yet ΔU ≠ 0 (intermolecular PE rises).\n\n**8. Adiabatic (no heat exchanged):** `Q = 0`, so `0 = ΔU + W` → `ΔU = −W`. An expanding gas does work out of its own internal energy and **cools**; a compressed gas turns the work done on it into internal energy and **warms**. This happens when the process is too fast for heat to flow, or the system is insulated. For an ideal gas: `P₁V₁^γ = P₂V₂^γ` and `T₁V₁^(γ−1) = T₂V₂^(γ−1)`. On a P–V diagram an adiabat is steeper than an isotherm.\n\nAdiabatic processes in the real world: a diesel engine compresses air so fast it gets hot enough to ignite the fuel · a jet engine’s compressor heats the air by hundreds of degrees · **rising air expands and cools adiabatically**, about 3 °C per 1000 ft (the dry adiabatic lapse rate, 9.8 °C/km), until it reaches its dew point and forms cloud · air flowing down a mountain is compressed and warmed (föhn wind).\n\n**Work in an adiabatic process:** since Q = 0, the work done by the gas equals the internal energy it loses, `W = −ΔU = −mc_vΔT` (or `W = (P₁V₁ − P₂V₂)/(γ − 1)`). If a gas is compressed and heated from T₁ to T₂, the work that must be done on it is `mc_v(T₂ − T₁)` (as work done by the gas, it is negative).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สรุปสี่กระบวนการ (แก๊สอุดมคติ)', en: 'The four processes at a glance (ideal gas)' },
      expr: 'Isobaric:  W = PΔV,  Q = ΔU + PΔV\nIsovolumic:  W = 0,  Q = ΔU\nIsothermal:  ΔU = 0,  Q = W = nRT ln(V₂/V₁)\nAdiabatic:  Q = 0,  ΔU = −W,  PV^γ = const,  TV^(γ−1) = const',
      vars: [
        { sym: 'ln', meaning: { th: 'ลอการิทึมฐาน e (ln x = 2.30 log x)', en: 'natural log (ln x = 2.30 log x)' } },
        { sym: 'γ', meaning: { th: 'c_p/c_v: อะตอมเดี่ยว 1.67 อะตอมคู่ 1.40', en: 'c_p/c_v: monatomic 1.67, diatomic 1.40' } },
        { sym: 'T', meaning: { th: 'เคลวิน', en: 'kelvin' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-pv',
      params: { proc: 0, r: 2 },
      caption: {
        th: 'แก๊ส 1 mol เริ่มที่ 10 L, 300 K เลือกกระบวนการแล้วเลื่อนอัตราส่วนปริมาตร ดูพื้นที่แรเงา (= งาน) และช่องอ่าน Q = ΔU + W อุณหภูมิคงที่ ΔU = 0 อะเดียแบติก Q = 0 (ลองอัดด้วย V₂/V₁ < 1 อุณหภูมิพุ่งขึ้น) และเส้นอะเดียแบติกชันกว่าเส้นประไอโซเทอร์ม',
        en: '1 mol of gas starts at 10 L and 300 K. Pick a process and move the volume ratio; watch the shaded area (= work) and the readout Q = ΔU + W. Isothermal: ΔU = 0. Adiabatic: Q = 0 (compress with V₂/V₁ < 1 and the temperature shoots up), and the adiabat is steeper than the dashed isotherm.',
      },
    },

    { kind: 'heading', text: { th: '9. ความจุความร้อนจำเพาะของแก๊ส (Specific heats of gases)', en: '9. Specific heats of gases' } },
    {
      kind: 'text',
      body: {
        th: 'แก๊สมีความจุความร้อนจำเพาะสองค่า ขึ้นกับว่าให้ความร้อนแบบใด:\n\n- **ที่ปริมาตรคงที่ (c_v):** ความร้อนทั้งหมดเพิ่มพลังงานภายในของโมเลกุล\n- **ที่ความดันคงที่ (c_p):** ความร้อนต้องเพิ่มพลังงานภายใน **และ** ทำงานขยายตัวดันความดันภายนอกด้วย จึงต้องใช้ความร้อนมากกว่าเพื่อให้อุณหภูมิขึ้นเท่ากัน **c_p > c_v เสมอ**\n\nสำหรับแก๊สอุดมคติมวลโมเลกุล M: `c_p − c_v = R/M` (ใช้ R = 8314 J/(kmol·K) กับ M เป็น kg/kmol ได้ c เป็น J/(kg·K)) ในรูปต่อโมล `C_p − C_v = R` (แก๊สอะตอมเดี่ยว `C_v = (3/2)R` อะตอมคู่ที่อุณหภูมิปกติ `C_v = (5/2)R`)\n\n**เทคนิคสำคัญ:** เพราะ U ขึ้นกับ T อย่างเดียว `ΔU = m c_v ΔT` **ใช้ได้กับทุกกระบวนการ** ของแก๊สอุดมคติ (ไม่ใช่เฉพาะปริมาตรคงที่) ส่วนที่ความดันคงที่ `Q = m c_p ΔT` และ `W = Q − ΔU = m(c_p − c_v)ΔT`',
        en: 'A gas has two specific heats, depending on how it is heated:\n\n- **At constant volume (c_v):** all the heat goes into the molecules’ internal energy.\n- **At constant pressure (c_p):** the heat must raise the internal energy **and** do expansion work against the outside pressure, so more heat is needed for the same temperature rise: **c_p > c_v, always**.\n\nFor an ideal gas of molecular mass M: `c_p − c_v = R/M` (R = 8314 J/(kmol·K) with M in kg/kmol gives c in J/(kg·K)). Per mole, `C_p − C_v = R` (monatomic gas `C_v = (3/2)R`; diatomic at ordinary temperatures `C_v = (5/2)R`).\n\n**Key technique:** because U depends only on T, `ΔU = m c_v ΔT` holds for **every process** of an ideal gas (not just constant volume). At constant pressure `Q = m c_p ΔT`, and `W = Q − ΔU = m(c_p − c_v)ΔT`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความจุความร้อนจำเพาะของแก๊สอุดมคติ', en: 'Specific heats of an ideal gas' },
      expr: 'c_p − c_v = R / M      (per mole: C_p − C_v = R)\nΔU = m c_v ΔT (any process)      Q_p = m c_p ΔT',
      vars: [
        { sym: 'R/M', meaning: { th: 'เช่น N₂: 8314/28 = 297 J/(kg·K)', en: 'e.g. N₂: 8314/28 = 297 J/(kg·K)' } },
        { sym: 'c_v, c_p', meaning: { th: 'J/(kg·K) หรือ cal/(g·°C) (ใช้ R = 1.98 cal/(mol·°C) กับ M เป็น g/mol)', en: 'J/(kg·K), or cal/(g·°C) (with R = 1.98 cal/(mol·°C) and M in g/mol)' } },
      ],
    },

    { kind: 'heading', text: { th: '10. อัตราส่วนความจุความร้อนจำเพาะ (Specific heat ratio γ)', en: '10. The specific heat ratio γ' } },
    {
      kind: 'text',
      body: {
        th: '`γ = c_p/c_v` มากกว่า 1 เสมอสำหรับแก๊ส ทฤษฎีจลน์ทำนายว่า **แก๊สอะตอมเดี่ยว (He, Ne, Ar) γ = 1.67** (= 5/3) และ **แก๊สอะตอมคู่ (O₂, N₂ และอากาศ) γ = 1.40** (= 7/5) ที่อุณหภูมิปกติ โมเลกุลอะตอมคู่หมุนได้ด้วย จึงเก็บพลังงานได้มากกว่า c_v ใหญ่กว่า γ จึงเล็กกว่า\n\nγ ปรากฏในสูตรอะเดียแบติก และใช้หา c_p จาก c_v ได้เร็ว: `c_p = γc_v`',
        en: '`γ = c_p/c_v` is always greater than 1 for a gas. Kinetic theory predicts **γ = 1.67 (5/3) for monatomic gases (He, Ne, Ar)** and **γ = 1.40 (7/5) for diatomic gases (O₂, N₂, air)** at ordinary temperatures. Diatomic molecules can also rotate, so they store more energy: a bigger c_v and a smaller γ.\n\nγ appears in the adiabatic formulas and gives c_p from c_v quickly: `c_p = γc_v`.',
      },
    },
    { kind: 'formula', label: { th: 'อัตราส่วน γ', en: 'The ratio γ' }, expr: 'γ = c_p / c_v      monatomic 1.67 · diatomic 1.40', vars: [{ sym: 'γ', meaning: { th: 'ไม่มีหน่วย > 1', en: 'dimensionless, > 1' } }] },

    { kind: 'heading', text: { th: '11. งานเท่ากับพื้นที่ (Work related to area)', en: '11. Work as an area on the P–V diagram' } },
    {
      kind: 'text',
      body: {
        th: 'บนแผนภาพ P–V **งานที่ของไหลทำตอนขยายตัว = พื้นที่ใต้เส้นกราฟของการขยายตัว** (ลงไปถึงแกน V) ตอนหดตัว งานมีขนาดเท่าพื้นที่ใต้เส้นแต่เป็นลบ เส้นตั้ง (ปริมาตรคงที่) ไม่มีพื้นที่ งานเป็นศูนย์ เส้นนอนได้สี่เหลี่ยม `P × ΔV`\n\nเพราะงานขึ้นกับพื้นที่ใต้เส้นทาง **งานและความร้อนขึ้นกับเส้นทาง** (ต่างจาก U ที่ขึ้นกับสภาวะเท่านั้น): ไปจากจุด 1 ไปจุด 2 ด้วยเส้นทางต่างกัน ได้ W และ Q ต่างกัน แต่ ΔU เท่ากัน\n\n**กระบวนการเป็นวัฏจักร (cyclic):** ระบบวนกลับมาสภาวะเดิม งานสุทธิต่อรอบ = **พื้นที่ที่ล้อมรอบ** ด้วยวงบนกราฟ ถ้าวนตามเข็มนาฬิกา งานสุทธิเป็นบวก (เครื่องยนต์ให้งานออก) ทวนเข็มเป็นลบ (ตู้เย็นต้องใส่งาน) และเพราะ ΔU = 0 ต่อรอบ **ความร้อนสุทธิที่เข้าต่อรอบ = งานสุทธิ** หน่วย: kPa × L = J (เพราะ 10³ Pa × 10⁻³ m³ = 1 J)\n\n**เทคนิคเพิ่มเติม:** เส้นทางเป็นเส้นโค้ง ให้ประมาณพื้นที่โดย **นับช่องตาราง** แล้วคูณด้วยพื้นที่ของหนึ่งช่อง (ΔP ของช่อง × ΔV ของช่อง) · เส้นตรงเอียงได้พื้นที่สี่เหลี่ยมคางหมู `½(P₁ + P₂)(V₂ − V₁)` · ถ้าโจทย์ถามอุณหภูมิที่มุมหนึ่งของวัฏจักร ใช้กฎแก๊ส `P₁V₁/T₁ = P₂V₂/T₂` (T เป็นเคลวิน) แล้วหา ΔU = mc_vΔT ของช่วงนั้นได้',
        en: 'On a P–V diagram **the work done by a fluid as it expands = the area under the expansion curve** (down to the V axis). On contraction the work has the size of the area but is negative. A vertical line (constant volume) has no area: zero work. A horizontal line gives a rectangle, `P × ΔV`.\n\nBecause work depends on the area under the path, **work and heat depend on the path** (unlike U, which depends only on the state): going from point 1 to point 2 by different routes gives different W and Q but the same ΔU.\n\n**Cyclic process:** the system returns to its starting state. The net work per cycle = **the area enclosed** by the loop. Clockwise, the net work is positive (an engine putting work out); anticlockwise it is negative (a refrigerator needing work in). And since ΔU = 0 per cycle, **net heat in per cycle = net work**. Units: kPa × L = J (10³ Pa × 10⁻³ m³ = 1 J).\n\n**More techniques:** for a curved path, estimate the area by **counting grid squares** and multiplying by the area of one square (its ΔP × its ΔV) · a sloping straight line gives a trapezium, `½(P₁ + P₂)(V₂ − V₁)` · if asked for the temperature at a corner of the cycle, use the gas law `P₁V₁/T₁ = P₂V₂/T₂` (T in kelvin), then ΔU = mc_vΔT for that leg.',
      },
    },

    { kind: 'heading', text: { th: '12. ประสิทธิภาพของเครื่องยนต์ความร้อน (Efficiency of a heat engine)', en: '12. Efficiency of a heat engine' } },
    {
      kind: 'text',
      body: {
        th: '**เครื่องยนต์ความร้อน** รับความร้อน Q_h จากแหล่งร้อน (การเผาเชื้อเพลิง) เปลี่ยนส่วนหนึ่งเป็นงาน W และทิ้งความร้อนที่เหลือ Q_c ให้แหล่งเย็น (บรรยากาศ ไอเสีย) ตามกฎข้อที่หนึ่ง `Q_h = W + Q_c`\n\n**ประสิทธิภาพ** = งานที่ได้ ÷ ความร้อนที่ให้ `e = W/Q_h = 1 − Q_c/Q_h`\n\n**วัฏจักรคาร์โนต์ (Carnot cycle)** เป็นวัฏจักรที่มีประสิทธิภาพสูงสุดที่เป็นไปได้สำหรับเครื่องยนต์ที่ทำงานระหว่างแหล่งร้อน T_h กับแหล่งเย็น T_c: `e_max = 1 − T_c/T_h` **ต้องใช้อุณหภูมิเคลวิน** ไม่มีเครื่องยนต์จริงใดทำได้ถึง และประสิทธิภาพ 100% เป็นไปไม่ได้เพราะต้องมี T_c = 0 K (ดูกฎข้อที่สองในบทถัดไป)\n\nบทเรียนเชิงวิศวกรรม: อยากได้ประสิทธิภาพสูงต้องให้ T_h สูงที่สุดหรือ T_c ต่ำที่สุด นี่คือเหตุผลที่เครื่องยนต์ไอพ่นสมัยใหม่พยายามให้อุณหภูมิในห้องเผาไหม้และเทอร์ไบน์สูงขึ้นเรื่อย ๆ (ใบเทอร์ไบน์ทำจากซูเปอร์อัลลอยและมีระบบระบายความร้อน) เครื่องยนต์ไอพ่นเป็นเครื่องยนต์ความร้อนที่ทำงานตามวัฏจักรเบรย์ตัน (อัด → เผาที่ความดันคงที่ → ขยายตัว → ปล่อยไอเสีย)',
        en: 'A **heat engine** takes heat Q_h from a hot source (burning fuel), turns part of it into work W and dumps the rest, Q_c, to a cold sink (the atmosphere, the exhaust). By the first law, `Q_h = W + Q_c`.\n\n**Efficiency** = work out ÷ heat in: `e = W/Q_h = 1 − Q_c/Q_h`.\n\nThe **Carnot cycle** is the most efficient cycle possible for an engine working between a hot reservoir T_h and a cold reservoir T_c: `e_max = 1 − T_c/T_h`, **in kelvin**. No real engine reaches it, and 100% would need T_c = 0 K, which is impossible (see the second law in the next chapter).\n\nThe engineering lesson: for high efficiency make T_h as high, or T_c as low, as possible. That is why modern jet engines keep pushing combustor and turbine temperatures up (superalloy blades with internal cooling). A jet engine is a heat engine running the Brayton cycle (compress → burn at constant pressure → expand → exhaust).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ประสิทธิภาพและขีดจำกัดคาร์โนต์', en: 'Efficiency and the Carnot limit' },
      expr: 'e = W / Q_h = 1 − Q_c / Q_h      Q_h = W + Q_c\ne_max (Carnot) = 1 − T_c / T_h   (kelvin)',
      vars: [
        { sym: 'Q_h', meaning: { th: 'ความร้อนที่รับจากแหล่งร้อน', en: 'heat taken from the hot reservoir' } },
        { sym: 'Q_c', meaning: { th: 'ความร้อนที่ทิ้งให้แหล่งเย็น', en: 'heat rejected to the cold reservoir' } },
        { sym: 'T_h, T_c', meaning: { th: 'อุณหภูมิสัมบูรณ์ของแหล่งร้อนและแหล่งเย็น (K)', en: 'absolute temperatures of the hot and cold reservoirs (K)' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**เครื่องยนต์จริงเทียบกับคาร์โนต์:** โจทย์มักบอกว่าเครื่องจริงมีประสิทธิภาพเป็นเศษส่วนหนึ่งของคาร์โนต์ เช่น 30% ของคาร์โนต์ → `e = 0.30 × (1 − T_c/T_h)` แล้วหาความร้อนที่ต้องให้ต่อวินาที `Q_h = W/e` และความร้อนที่ทิ้ง `Q_c = Q_h − W` (ระวัง: "30% ของคาร์โนต์" ไม่ใช่ "ประสิทธิภาพ 30%")\n\n**ตู้เย็นและปั๊มความร้อน (เครื่องยนต์ทำงานกลับทาง):** ใส่งาน W เพื่อดึงความร้อน Q_c จากที่เย็นแล้วทิ้ง `Q_h = Q_c + W` ให้ที่ร้อน ความคุ้มค่าวัดด้วย **สัมประสิทธิ์สมรรถนะ (coefficient of performance, COP)** ซึ่งมากกว่า 1 ได้ (ไม่ใช่ประสิทธิภาพ):\n\n- **ตู้เย็น/เครื่องปรับอากาศ** (สิ่งที่ต้องการคือความร้อนที่ดึงออก): `COP = Q_c/W` สูงสุด (คาร์โนต์) `T_c/(T_h − T_c)`\n- **ปั๊มความร้อน** (สิ่งที่ต้องการคือความร้อนที่ส่งเข้าบ้าน): `COP = Q_h/W` สูงสุด `T_h/(T_h − T_c)` และ `COP_{ปั๊ม} = COP_{ตู้เย็น} + 1`\n\nใช้เคลวินเสมอ ยิ่งอุณหภูมิสองฝั่งต่างกันมาก COP ยิ่งต่ำ (ช่องฟรีซกินไฟมากกว่าช่องธรรมดา)',
        en: '**Real engines against Carnot:** problems often give a real engine’s efficiency as a fraction of Carnot, e.g. 30% of Carnot → `e = 0.30 × (1 − T_c/T_h)`. Then the heat needed per second is `Q_h = W/e` and the heat rejected is `Q_c = Q_h − W`. (Careful: “30% of Carnot” is not “30% efficient”.)\n\n**Refrigerators and heat pumps (an engine run backwards):** work W is put in to draw heat Q_c from the cold side and dump `Q_h = Q_c + W` on the hot side. Their value is measured by the **coefficient of performance (COP)**, which can exceed 1 (it is not an efficiency):\n\n- **Refrigerator / air conditioner** (what you want is the heat removed): `COP = Q_c/W`, at most (Carnot) `T_c/(T_h − T_c)`.\n- **Heat pump** (what you want is the heat delivered to the house): `COP = Q_h/W`, at most `T_h/(T_h − T_c)`, and `COP_pump = COP_fridge + 1`.\n\nAlways in kelvin. The bigger the temperature gap, the lower the COP (a freezer uses more power than a fridge compartment).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สัมประสิทธิ์สมรรถนะ (COP)', en: 'Coefficient of performance (COP)' },
      expr: 'fridge: COP = Q_c / W ≤ T_c / (T_h − T_c)\nheat pump: COP = Q_h / W ≤ T_h / (T_h − T_c)      Q_h = Q_c + W',
      vars: [
        { sym: 'Q_c', meaning: { th: 'ความร้อนที่ดึงออกจากด้านเย็น', en: 'heat drawn from the cold side' } },
        { sym: 'Q_h', meaning: { th: 'ความร้อนที่ส่งให้ด้านร้อน', en: 'heat delivered to the hot side' } },
        { sym: 'W', meaning: { th: 'งานที่ใส่เข้าไป (ไฟฟ้าของคอมเพรสเซอร์)', en: 'work put in (compressor electricity)' } },
        { sym: 'T_h, T_c', meaning: { th: 'เคลวิน', en: 'kelvin' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pht-engine',
      params: { Th: 527, Tc: 27, frac: 60 },
      caption: {
        th: 'ความกว้างของลูกศรแสดงพลังงานต่อรอบ ความร้อนเข้า Q_h แยกเป็นงาน W กับความร้อนทิ้ง Q_c เพิ่ม T_h หรือลด T_c ประสิทธิภาพคาร์โนต์สูงขึ้น แม้ตั้งเครื่องเป็น 100% ของคาร์โนต์ ก็ยังต้องทิ้งความร้อนให้แหล่งเย็นเสมอ',
        en: 'Arrow widths show energy per cycle: heat in, Q_h, splits into work W and rejected heat Q_c. Raise T_h or lower T_c and the Carnot efficiency rises. Even at 100% of Carnot, some heat must always go to the cold reservoir.',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'ระบบได้รับความร้อน 2.0 kcal และในขณะเดียวกันถูกอัดด้วยงาน 3.0 kJ พลังงานภายในเปลี่ยนไปเท่าใด (1 cal = 4.184 J)',
        en: 'A system takes in 2.0 kcal of heat while 3.0 kJ of work is done on it. By how much does its internal energy change? (1 cal = 4.184 J)',
      },
      choices: ['5.4 kJ', '5.0 kJ', '−11.4 kJ', '11.4 kJ', NONE],
      answer: 3,
      steps: [
        { th: 'แปลงหน่วย: `Q = 2000 × 4.184 = 8368 J` (บวก ความร้อนเข้า) งานทำ "กับ" ระบบ จึง `W = −3000 J`', en: 'Units: `Q = 2000 × 4.184 = 8368 J` (positive, heat in). Work is done *on* the system, so `W = −3000 J`.' },
        { th: '`ΔU = Q − W = 8368 − (−3000) = 11,368 J ≈ 11.4 kJ` ตอบ D พลังงานเข้าระบบทั้งสองทาง', en: '`ΔU = Q − W = 8368 − (−3000) = 11,368 J ≈ 11.4 kJ`. Answer D: energy enters both ways.' },
        { th: '5.4 kJ ใช้ W = +3000 (เครื่องหมายผิด) 5.0 kJ ถือว่า 2.0 kcal = 2.0 kJ และใช้เครื่องหมายถูก', en: '5.4 kJ takes W = +3000 (wrong sign); 5.0 kJ treats 2.0 kcal as 2.0 kJ, with the right sign.' },
      ],
      calc: { got: () => (2000 * 4.184 - -3000) / 1000, want: 11.4, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ไนโตรเจน 2.0 kg ถูกทำให้ร้อนขึ้น 50 K ที่ความดันคงที่ แก๊สทำงานเท่าใด (c_v = 743 J/(kg·K), M = 28 kg/kmol, R = 8314 J/(kmol·K))',
        en: '2.0 kg of nitrogen is heated by 50 K at constant pressure. How much work does the gas do? (c_v = 743 J/(kg·K), M = 28 kg/kmol, R = 8314 J/(kmol·K))',
      },
      choices: ['74.3 kJ', '29.7 kJ', '104 kJ', '0 kJ', NONE],
      answer: 1,
      steps: [
        { th: '`c_p = c_v + R/M = 743 + 8314/28 = 743 + 297 = 1040 J/(kg·K)`', en: '`c_p = c_v + R/M = 743 + 8314/28 = 743 + 297 = 1040 J/(kg·K)`.' },
        { th: 'ความร้อนที่ใช้ `Q = mc_pΔT = 2.0 × 1040 × 50 ≈ 104.0 kJ` พลังงานภายในเพิ่ม `ΔU = mc_vΔT = 2.0 × 743 × 50 = 74.3 kJ`', en: 'Heat supplied `Q = mc_pΔT = 2.0 × 1040 × 50 ≈ 104.0 kJ`; internal energy gained `ΔU = mc_vΔT = 2.0 × 743 × 50 = 74.3 kJ`.' },
        { th: '`W = Q − ΔU ≈ 104.0 − 74.3 = 29.7 kJ` (= m(R/M)ΔT) ตอบ B 74.3 kJ คือ ΔU และ 104 kJ คือ Q ส่วน 0 คือปริมาตรคงที่', en: '`W = Q − ΔU ≈ 104.0 − 74.3 = 29.7 kJ` (= m(R/M)ΔT). Answer B. 74.3 kJ is ΔU, 104 kJ is Q, and 0 would be constant volume.' },
      ],
      calc: { got: () => (2 * (8314 / 28) * 50) / 1000, want: 29.7, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'แก๊สอุดมคติ 0.50 mol ที่ 300 K ขยายตัวแบบอุณหภูมิคงที่จาก 4.0 L เป็น 12.0 L แก๊สได้รับความร้อนเท่าใด (R = 8.314 J/(mol·K))',
        en: '0.50 mol of ideal gas at 300 K expands isothermally from 4.0 L to 12.0 L. How much heat does the gas absorb? (R = 8.314 J/(mol·K))',
      },
      choices: ['0 J', '0.60 kJ', '1.37 kJ', '3.74 kJ', NONE],
      answer: 2,
      steps: [
        { th: 'อุณหภูมิคงที่ แก๊สอุดมคติ `ΔU = 0` → `Q = W`', en: 'Isothermal ideal gas: `ΔU = 0` → `Q = W`.' },
        { th: '`W = nRT ln(V₂/V₁) = 0.50 × 8.314 × 300 × ln 3 = 1247 × 1.099 ≈ 1370 J` → `Q ≈ 1.37 kJ` ตอบ C', en: '`W = nRT ln(V₂/V₁) = 0.50 × 8.314 × 300 × ln 3 = 1247 × 1.099 ≈ 1370 J` → `Q ≈ 1.37 kJ`. Answer C.' },
        { th: '0 J สับสน "อุณหภูมิคงที่" กับ "ไม่มีความร้อน" (นั่นคืออะเดียแบติก) 0.60 kJ ใช้ log ฐาน 10 โดยไม่คูณ 2.30 และ 3.74 kJ คูณด้วยอัตราส่วน 3 แทน ln 3', en: '0 J confuses "isothermal" with "no heat" (that is adiabatic); 0.60 kJ uses log base 10 without the 2.30; 3.74 kJ multiplies by the ratio 3 instead of ln 3.' },
      ],
      calc: { got: () => (0.5 * 8.314 * 300 * Math.log(12 / 4)) / 1000, want: 1.37, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องยนต์ดีเซลอัดอากาศ (γ = 1.40) ที่ 27 °C อย่างรวดเร็ว (อะเดียแบติก) จนปริมาตรเหลือ 1/16 อุณหภูมิอากาศหลังอัดเท่าใด',
        en: 'A diesel engine compresses air (γ = 1.40) at 27 °C so quickly that it is adiabatic, down to 1/16 of its volume. What is the air temperature after compression?',
      },
      choices: ['4800 K', '909 K', '300 K', '1.92×10³ K', NONE],
      answer: 1,
      steps: [
        { th: 'อะเดียแบติก: `T₁V₁^(γ−1) = T₂V₂^(γ−1)` → `T₂ = T₁(V₁/V₂)^(γ−1) = 300 × 16^0.40`', en: 'Adiabatic: `T₁V₁^(γ−1) = T₂V₂^(γ−1)` → `T₂ = T₁(V₁/V₂)^(γ−1) = 300 × 16^0.40`.' },
        { th: '`16^0.40 = 3.03` → `T₂ ≈ 909 K` (ราว 636 °C ร้อนพอจุดน้ำมันดีเซลได้เองโดยไม่ต้องใช้หัวเทียน) ตอบ B', en: '`16^0.40 = 3.03` → `T₂ ≈ 909 K` (about 636 °C, hot enough to ignite diesel fuel without a spark plug). Answer B.' },
        { th: '4800 K คูณ 16 ตรง ๆ (ใช้ชาร์ลส์ผิดที่) 300 K คิดว่าอุณหภูมิคงที่ 1.92×10³ K ใช้ γ = 1.67 ของแก๊สอะตอมเดี่ยว', en: '4800 K multiplies by 16 outright (Charles misapplied); 300 K assumes isothermal; 1.92×10³ K uses the monatomic γ = 1.67.' },
      ],
      calc: { got: () => (27 + 273) * 16 ** 0.4, want: 909, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'แก๊สในกระบอกสูบทำวัฏจักรตามเข็มนาฬิกาบนกราฟ P–V: A (2.0 L, 300 kPa) → B (6.0 L, 300 kPa) → C (6.0 L, 100 kPa) → D (2.0 L, 100 kPa) → A งานสุทธิที่แก๊สทำต่อรอบเท่าใด',
        en: 'Gas in a cylinder runs a clockwise cycle on a P–V diagram: A (2.0 L, 300 kPa) → B (6.0 L, 300 kPa) → C (6.0 L, 100 kPa) → D (2.0 L, 100 kPa) → A. What net work does the gas do per cycle?',
      },
      choices: ['1200 J', '400 J', '1600 J', '800 J', NONE],
      answer: 3,
      steps: [
        { th: 'แต่ละช่วง: AB ขยายที่ 300 kPa `W = 300×10³ × 4.0×10⁻³ = +1200 J` · BC ปริมาตรคงที่ `W = 0` · CD อัดที่ 100 kPa `W = −400 J` · DA `W = 0`', en: 'Leg by leg: AB expands at 300 kPa, `W = 300×10³ × 4.0×10⁻³ = +1200 J` · BC constant volume, `W = 0` · CD compressed at 100 kPa, `W = −400 J` · DA, `W = 0`.' },
        { th: 'งานสุทธิ `1200 − 400 = 800 J` = พื้นที่สี่เหลี่ยมที่ล้อมรอบ `(300 − 100) kPa × 4.0 L` ตอบ D', en: 'Net `1200 − 400 = 800 J` = the enclosed rectangle, `(300 − 100) kPa × 4.0 L`. Answer D.' },
        { th: 'ครบรอบ ΔU = 0 ความร้อนสุทธิที่เข้าก็คือ 800 J ด้วย (1200 J คือเฉพาะช่วงขยาย 1600 J บวกขนาดงานโดยไม่สนเครื่องหมาย)', en: 'Over a full cycle ΔU = 0, so the net heat in is also 800 J. (1200 J is the expansion leg only; 1600 J adds the sizes, ignoring signs.)' },
      ],
      calc: { got: () => (300e3 - 100e3) * (6e-3 - 2e-3), want: 800, tol: 1e-6 },
    },

    {
      kind: 'check',
      q: { th: 'ให้ความร้อน 500 J แก่แก๊สในถังปิดที่ปริมาตรคงที่ ข้อใดถูก', en: '500 J of heat is given to gas in a sealed rigid tank. Which is correct?' },
      choices: [
        { th: 'W = 500 J, ΔU = 0', en: 'W = 500 J, ΔU = 0' },
        { th: 'W = 0, ΔU = 500 J', en: 'W = 0, ΔU = 500 J' },
        { th: 'W = 250 J, ΔU = 250 J', en: 'W = 250 J, ΔU = 250 J' },
        { th: 'W = 0, ΔU = 0', en: 'W = 0, ΔU = 0' },
      ],
      answer: 1,
      why: { th: 'ปริมาตรคงที่ ΔV = 0 → W = 0 → `Q = ΔU = 500 J` ความร้อนทั้งหมดเพิ่มพลังงานภายใน (อุณหภูมิและความดันสูงขึ้น)', en: 'Constant volume, ΔV = 0 → W = 0 → `Q = ΔU = 500 J`. All the heat raises internal energy (temperature and pressure go up).' },
    },
    {
      kind: 'check',
      q: { th: 'แก๊สอุดมคติถูกอัดช้า ๆ ที่อุณหภูมิคงที่ ด้วยงาน 600 J ความร้อนเป็นอย่างไร', en: 'An ideal gas is compressed slowly at constant temperature with 600 J of work. What about the heat?' },
      choices: [
        { th: 'ไม่มีความร้อนเข้าออก', en: 'No heat flows' },
        { th: 'ความร้อน 600 J ไหลเข้าแก๊ส', en: '600 J of heat flows into the gas' },
        { th: 'ความร้อน 300 J ไหลออก', en: '300 J of heat flows out' },
        { th: 'ความร้อน 600 J ไหลออกจากแก๊ส (Q = −600 J)', en: '600 J of heat flows out of the gas (Q = −600 J)' },
      ],
      answer: 3,
      why: { th: 'อุณหภูมิคงที่ ΔU = 0 → `Q = W = −600 J` งานที่ทำกับแก๊สต้องไหลออกเป็นความร้อนทั้งหมด ไม่เช่นนั้นแก๊สจะร้อนขึ้น', en: 'Isothermal: ΔU = 0 → `Q = W = −600 J`. All the work done on the gas must leave as heat, or the gas would warm up.' },
    },
    {
      kind: 'check',
      q: { th: 'ก้อนอากาศที่ลอยตัวขึ้นโดยไม่แลกเปลี่ยนความร้อนกับรอบข้าง อุณหภูมิของมันจะเป็นอย่างไร', en: 'A parcel of air rises without exchanging heat with its surroundings. What happens to its temperature?' },
      choices: [
        { th: 'ลดลง เพราะขยายตัวและทำงานด้วยพลังงานภายในของตัวเอง', en: 'It falls, because it expands and does work out of its own internal energy' },
        { th: 'เพิ่มขึ้น เพราะเข้าใกล้ดวงอาทิตย์', en: 'It rises, because it gets closer to the Sun' },
        { th: 'คงที่ เพราะไม่มีความร้อนเข้าออก', en: 'It stays the same, because no heat flows' },
        { th: 'เพิ่มขึ้น เพราะถูกอัด', en: 'It rises, because it is compressed' },
      ],
      answer: 0,
      why: { th: 'ความดันลดตามความสูง ก้อนอากาศขยายตัว (W > 0) แบบอะเดียแบติก Q = 0 → `ΔU = −W < 0` จึงเย็นลง ราว 3 °C ต่อ 1000 ft จนเกิดเมฆเมื่อถึงจุดน้ำค้าง ("ไม่มีความร้อน" ไม่ได้แปลว่าอุณหภูมิคงที่)', en: 'Pressure falls with height, so the parcel expands (W > 0) adiabatically, Q = 0 → `ΔU = −W < 0`: it cools, about 3 °C per 1000 ft, forming cloud at the dew point. ("No heat" does not mean "constant temperature".)' },
    },
    {
      kind: 'check',
      q: { th: 'เครื่องยนต์ทำงานระหว่างแหล่งร้อน 527 °C กับแหล่งเย็น 27 °C ประสิทธิภาพสูงสุดตามทฤษฎีเท่าใด', en: 'An engine works between a hot reservoir at 527 °C and a cold one at 27 °C. What is its maximum theoretical efficiency?' },
      choices: ['94.9%', '37.5%', '62.5%', '100%'],
      answer: 2,
      why: { th: 'เคลวิน: `T_h = 800 K`, `T_c = 300 K` → `e = 1 − 300/800 = 0.625 = 62.5%` (94.9% ใช้ °C, 37.5% คือ T_c/T_h)', en: 'Kelvin: `T_h = 800 K`, `T_c = 300 K` → `e = 1 − 300/800 = 0.625 = 62.5%`. (94.9% uses °C; 37.5% is T_c/T_h.)' },
      calc: { got: () => (1 - (27 + 273) / (527 + 273)) * 100, want: 62.5, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ทำไม c_p ของแก๊สจึงมากกว่า c_v เสมอ', en: 'Why is a gas’s c_p always larger than its c_v?' },
      choices: [
        { th: 'ที่ความดันคงที่ โมเลกุลหนักขึ้น', en: 'At constant pressure the molecules are heavier' },
        { th: 'ที่ความดันคงที่ ความร้อนต้องทั้งเพิ่มพลังงานภายในและทำงานขยายตัว', en: 'At constant pressure the heat must both raise internal energy and do expansion work' },
        { th: 'ที่ปริมาตรคงที่ แก๊สทำงานมากกว่า', en: 'At constant volume the gas does more work' },
        { th: 'เพราะ γ น้อยกว่า 1', en: 'Because γ is less than 1' },
      ],
      answer: 1,
      why: { th: 'ปริมาตรคงที่ W = 0 ความร้อนทั้งหมดเพิ่ม U ความดันคงที่ต้องจ่ายงาน PΔV เพิ่ม จึงต้องใช้ความร้อนมากกว่าเพื่อเพิ่มอุณหภูมิเท่ากัน ผลต่างคือ R/M', en: 'At constant volume W = 0 and all the heat raises U; at constant pressure the PΔV work must also be paid for, so more heat is needed for the same temperature rise. The difference is R/M.' },
    },
    {
      kind: 'check',
      q: { th: 'เทอร์โมมิเตอร์ C อ่านค่าเท่ากันเมื่อแตะวัตถุ A และเมื่อแตะวัตถุ B สรุปได้ว่าอย่างไร และอาศัยกฎข้อใด', en: 'Thermometer C reads the same touching object A and touching object B. What follows, and from which law?' },
      choices: [
        { th: 'A กับ B อยู่ในสมดุลความร้อนกัน (กฎข้อที่ศูนย์)', en: 'A and B are in thermal equilibrium (zeroth law)' },
        { th: 'A กับ B มีพลังงานภายในเท่ากัน (กฎข้อที่หนึ่ง)', en: 'A and B have equal internal energy (first law)' },
        { th: 'A กับ B มีมวลเท่ากัน', en: 'A and B have equal mass' },
        { th: 'สรุปอะไรไม่ได้จนกว่า A กับ B จะแตะกัน', en: 'Nothing, until A and B touch' },
      ],
      answer: 0,
      why: { th: 'กฎข้อที่ศูนย์: A สมดุลกับ C และ B สมดุลกับ C → A สมดุลกับ B (อุณหภูมิเท่ากัน) แต่พลังงานภายในอาจต่างกันมากถ้ามวลหรือชนิดต่างกัน', en: 'Zeroth law: A with C and B with C → A with B (same temperature). Their internal energies can differ hugely if their masses or materials differ.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกสรุปกฎข้อที่หนึ่ง:\n\n- `Q = ΔU + W` · Q เข้า + · W ที่ระบบทำ + (ถูกอัด −) · แปลง cal เป็น J ก่อนเสมอ\n- ปริมาตรคงที่ → W = 0 → Q = ΔU · อุณหภูมิคงที่ (แก๊สอุดมคติ) → ΔU = 0 → Q = W · อะเดียแบติก → Q = 0 → ΔU = −W (ขยายเย็น อัดร้อน)\n- แก๊สอุดมคติ: ΔU = mc_vΔT ทุกกระบวนการ · c_p − c_v = R/M · γ = 1.67 (อะตอมเดี่ยว) 1.40 (อะตอมคู่)\n- งาน = พื้นที่ใต้กราฟ P–V วัฏจักรตามเข็ม = งานสุทธิบวก = พื้นที่ในวง\n- คาร์โนต์ `1 − T_c/T_h` ใช้เคลวิน และเครื่องจริงต่ำกว่านี้เสมอ\n- ตู้เย็น COP = Q_c/W ≤ T_c/(T_h − T_c) · ปั๊มความร้อน COP = Q_h/W ≤ T_h/(T_h − T_c) · COP มากกว่า 1 ได้\n- พลังงานกลกลายเป็นความร้อน: `mgh = mcΔT`, `Pt = mcΔT`',
        en: 'Captain Hoot’s first-law summary:\n\n- `Q = ΔU + W` · heat in + · work by the system + (compressed −) · convert cal to J first.\n- Constant volume → W = 0 → Q = ΔU · isothermal (ideal gas) → ΔU = 0 → Q = W · adiabatic → Q = 0 → ΔU = −W (expands and cools; compressed and warms).\n- Ideal gas: ΔU = mc_vΔT in every process · c_p − c_v = R/M · γ = 1.67 (monatomic), 1.40 (diatomic).\n- Work = area under the P–V path; a clockwise cycle = positive net work = the enclosed area.\n- Carnot `1 − T_c/T_h` in kelvin; real engines always fall short.\n- Fridge COP = Q_c/W ≤ T_c/(T_h − T_c) · heat pump COP = Q_h/W ≤ T_h/(T_h − T_c) · a COP can exceed 1.\n- Mechanical energy into heat: `mgh = mcΔT`, `Pt = mcΔT`.',
      },
    },
    { kind: 'see', to: 'tang/physics/gas-laws', label: { th: 'ทบทวน: PV = nRT', en: 'Review: PV = nRT' } },
    { kind: 'see', to: 'tang/physics/energy', label: { th: 'ทบทวน: งาน พลังงาน และกำลัง', en: 'Review: work, energy and power' } },
    { kind: 'see', to: 'tang/physics/entropy', label: { th: 'ต่อด้วย: เอนโทรปีและกฎข้อที่สอง', en: 'Next up: entropy and the second law' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'กฎข้อใดของอุณหพลศาสตร์เป็นพื้นฐานของการวัดอุณหภูมิด้วยเทอร์โมมิเตอร์', en: 'Which law of thermodynamics underlies measuring temperature with a thermometer?' },
      choices: [
        { th: 'กฎข้อที่หนึ่ง', en: 'The first law' },
        { th: 'กฎข้อที่สอง', en: 'The second law' },
        { th: 'กฎข้อที่ศูนย์', en: 'The zeroth law' },
        { th: 'กฎของบอยล์', en: "Boyle's law" },
        NONE,
      ],
      answer: 2,
      explain: { th: 'กฎข้อที่ศูนย์: ถ้า A และ B ต่างอยู่ในสมดุลความร้อนกับ C (เทอร์โมมิเตอร์) แล้ว A กับ B สมดุลกัน (อุณหภูมิเท่ากัน)', en: 'The zeroth law: if A and B are each in thermal equilibrium with C (the thermometer), they are in equilibrium with each other (same temperature).' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q2',
      q: { th: 'แก๊สได้รับความร้อน 1200 J และทำงานดันลูกสูบ 450 J พลังงานภายในเปลี่ยนเท่าใด', en: 'A gas absorbs 1200 J of heat and does 450 J of work pushing a piston. By how much does its internal energy change?' },
      choices: ['1650 J', '750 J', '−750 J', '450 J', NONE],
      answer: 1,
      explain: { th: '`ΔU = Q − W = 1200 − 450 = 750 J` (1650 J บวกงานผิดเครื่องหมาย)', en: '`ΔU = Q − W = 1200 − 450 = 750 J`. (1650 J adds the work with the wrong sign.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 1200 - 450, want: 750 },
    },
    {
      id: 'q3',
      q: { th: 'ดึงความร้อน 300 cal ออกจากแก๊ส ขณะที่มีงาน 800 J ทำกับแก๊ส พลังงานภายในเปลี่ยนเท่าใด (1 cal = 4.184 J)', en: '300 cal of heat is removed from a gas while 800 J of work is done on it. What is the change in internal energy? (1 cal = 4.184 J)' },
      choices: ['−455 J', '−2055 J', '500 J', '455 J', NONE],
      answer: 0,
      explain: { th: '`Q = −300 × 4.184 = −1255 J`, `W = −800 J` → `ΔU = Q − W = −1255 − (−800) = −455 J` (−2055 J ใช้ W = +800, 500 J ไม่แปลง cal)', en: '`Q = −300 × 4.184 = −1255 J`, `W = −800 J` → `ΔU = Q − W = −1255 − (−800) = −455 J`. (−2055 J takes W = +800; 500 J leaves cal unconverted.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => -300 * 4.184 - -800, want: -455, tol: 0.5 },
    },
    {
      id: 'q4',
      q: { th: 'แก๊สขยายตัวที่ความดันคงที่ 150 kPa จาก 2.0 L เป็น 5.0 L แก๊สทำงานเท่าใด', en: 'A gas expands at a constant 150 kPa from 2.0 L to 5.0 L. How much work does it do?' },
      choices: ['750 J', '450 kJ', '300 J', '450 J', NONE],
      answer: 3,
      explain: { th: '`W = PΔV = 150×10³ × 3.0×10⁻³ = 450 J` (450 kJ ไม่แปลง L เป็น m³, 750 J ใช้ V₂ แทน ΔV)', en: '`W = PΔV = 150×10³ × 3.0×10⁻³ = 450 J`. (450 kJ leaves L unconverted; 750 J uses V₂ instead of ΔV.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 150e3 * (5e-3 - 2e-3), want: 450, tol: 1e-6 },
    },
    {
      id: 'q5',
      q: { th: 'ในกระบวนการใดที่ความร้อนทั้งหมดที่ให้แก่แก๊สอุดมคติกลายเป็นงานทั้งหมด', en: 'In which process does all the heat given to an ideal gas become work?' },
      choices: [
        { th: 'ปริมาตรคงที่', en: 'Isovolumic' },
        { th: 'อุณหภูมิคงที่', en: 'Isothermal' },
        { th: 'อะเดียแบติก', en: 'Adiabatic' },
        { th: 'ความดันคงที่', en: 'Isobaric' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'อุณหภูมิคงที่ ΔU = 0 จึง Q = W ปริมาตรคงที่ Q = ΔU (ไม่มีงาน) อะเดียแบติกไม่มีความร้อนเข้า ความดันคงที่แบ่งเป็นทั้ง ΔU และ W', en: 'Isothermal: ΔU = 0, so Q = W. Isovolumic: Q = ΔU (no work). Adiabatic: no heat goes in. Isobaric: shared between ΔU and W.' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q6',
      q: { th: 'แก๊สอุดมคติ 2.0 mol ที่ 300 K ถูกอัดแบบอุณหภูมิคงที่จาก 10 L เหลือ 5.0 L ความร้อนที่แก๊สได้รับ Q เท่าใด (R = 8.314 J/(mol·K))', en: '2.0 mol of ideal gas at 300 K is compressed isothermally from 10 L to 5.0 L. What is the heat Q absorbed by the gas? (R = 8.314 J/(mol·K))' },
      choices: ['+3.46 kJ', '0', '−1.50 kJ', '−3.46 kJ', NONE],
      answer: 3,
      explain: { th: '`Q = W = nRT ln(V₂/V₁) = 2.0 × 8.314 × 300 × ln 0.5 ≈ −3458 J ≈ −3.46 kJ` ติดลบ = ความร้อนไหลออก 3.46 kJ (−1.50 kJ ใช้ log ฐาน 10)', en: '`Q = W = nRT ln(V₂/V₁) = 2.0 × 8.314 × 300 × ln 0.5 ≈ −3458 J ≈ −3.46 kJ`; negative means 3.46 kJ of heat flows out. (−1.50 kJ uses log base 10.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => (2 * 8.314 * 300 * Math.log(5 / 10)) / 1000, want: -3.46, tol: 0.005 },
    },
    {
      id: 'q7',
      q: { th: 'แก๊สขยายตัวแบบอะเดียแบติกและทำงาน 350 J ข้อใดถูก', en: 'A gas expands adiabatically and does 350 J of work. Which is correct?' },
      choices: [
        { th: 'Q = 350 J, ΔU = 0, อุณหภูมิคงที่', en: 'Q = 350 J, ΔU = 0, temperature constant' },
        { th: 'Q = 0, ΔU = +350 J, อุณหภูมิเพิ่ม', en: 'Q = 0, ΔU = +350 J, temperature rises' },
        { th: 'Q = 0, ΔU = −350 J, อุณหภูมิลด', en: 'Q = 0, ΔU = −350 J, temperature falls' },
        { th: 'Q = −350 J, ΔU = 0', en: 'Q = −350 J, ΔU = 0' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'อะเดียแบติก Q = 0 → `ΔU = −W = −350 J` พลังงานภายในลด แก๊สจึงเย็นลง', en: 'Adiabatic: Q = 0 → `ΔU = −W = −350 J`. Internal energy drops, so the gas cools.' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q8',
      q: { th: 'แก๊สอะตอมเดี่ยว (γ = 1.67) ที่ 100 kPa ถูกอัดแบบอะเดียแบติกจนปริมาตรเหลือครึ่งหนึ่ง ความดันใหม่เท่าใด', en: 'A monatomic gas (γ = 1.67) at 100 kPa is compressed adiabatically to half its volume. What is the new pressure?' },
      choices: ['318 kPa', '200 kPa', '264 kPa', '167 kPa', NONE],
      answer: 0,
      explain: { th: '`P₂ = P₁(V₁/V₂)^γ = 100 × 2^1.67 ≈ 318 kPa` มากกว่ากรณีอุณหภูมิคงที่ (200 kPa) เพราะแก๊สร้อนขึ้นด้วย (264 kPa ใช้ γ = 1.40)', en: '`P₂ = P₁(V₁/V₂)^γ = 100 × 2^1.67 ≈ 318 kPa`, more than the isothermal 200 kPa because the gas also heats up. (264 kPa uses γ = 1.40.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 100 * 2 ** 1.67, want: 318, tol: 0.5 },
    },
    {
      id: 'q9',
      q: { th: 'ออกซิเจนมี c_v = 658 J/(kg·K) และ M = 32 kg/kmol จงหา c_p (R = 8314 J/(kmol·K))', en: 'Oxygen has c_v = 658 J/(kg·K) and M = 32 kg/kmol. Find c_p. (R = 8314 J/(kmol·K))' },
      choices: ['398 J/(kg·K)', '658 J/(kg·K)', '918 J/(kg·K)', '8972 J/(kg·K)', NONE],
      answer: 2,
      explain: { th: '`c_p = c_v + R/M = 658 + 8314/32 = 658 + 260 = 918 J/(kg·K)` (ตรวจ: γ = 918/658 ≈ 1.40 ตรงกับแก๊สอะตอมคู่) 398 คือลบแทนบวก 8972 ลืมหารด้วย M', en: '`c_p = c_v + R/M = 658 + 8314/32 = 658 + 260 = 918 J/(kg·K)`. (Check: γ = 918/658 ≈ 1.40, right for a diatomic gas.) 398 subtracts instead of adding; 8972 forgets to divide by M.' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 658 + 8314 / 32, want: 918, tol: 0.5 },
    },
    {
      id: 'q10',
      q: { th: 'แก๊สใดมีอัตราส่วน γ = c_p/c_v ประมาณ 1.67', en: 'Which gas has γ = c_p/c_v of about 1.67?' },
      choices: [
        { th: 'ไนโตรเจน (N₂)', en: 'Nitrogen (N₂)' },
        { th: 'อากาศ', en: 'Air' },
        { th: 'ออกซิเจน (O₂)', en: 'Oxygen (O₂)' },
        { th: 'ฮีเลียม (He)', en: 'Helium (He)' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'แก๊สอะตอมเดี่ยว (He, Ne, Ar) γ = 1.67 ส่วน N₂, O₂ และอากาศ (อะตอมคู่) γ = 1.40', en: 'Monatomic gases (He, Ne, Ar) have γ = 1.67; N₂, O₂ and air (diatomic) have 1.40.' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q11',
      q: { th: 'วัฏจักรบนกราฟ P–V เป็นสามเหลี่ยมตามเข็มนาฬิกา มีจุดยอด (1.0 L, 100 kPa), (4.0 L, 100 kPa) และ (1.0 L, 400 kPa) งานสุทธิต่อรอบเท่าใด', en: 'A cycle on a P–V diagram is a clockwise triangle with corners (1.0 L, 100 kPa), (4.0 L, 100 kPa) and (1.0 L, 400 kPa). What is the net work per cycle?' },
      choices: ['900 J', '450 J', '1200 J', '0 J', NONE],
      answer: 1,
      explain: { th: 'งานสุทธิ = พื้นที่ในวง = `½ × (4.0 − 1.0)×10⁻³ m³ × (400 − 100)×10³ Pa = ½ × 900 = 450 J` (900 J ลืม ½, 0 J คิดว่ากลับจุดเดิมจึงไม่มีงาน ซึ่งเป็นจริงแค่ ΔU)', en: 'Net work = enclosed area = `½ × (4.0 − 1.0)×10⁻³ m³ × (400 − 100)×10³ Pa = ½ × 900 = 450 J`. (900 J forgets the ½; 0 J thinks returning to the start means no work, which is true only of ΔU.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 0.5 * (4e-3 - 1e-3) * (400e3 - 100e3), want: 450, tol: 1e-6 },
    },
    {
      id: 'q12',
      q: { th: 'เครื่องยนต์ทำงานครบหนึ่งรอบวัฏจักร ข้อใดถูกเสมอ', en: 'An engine completes one full cycle. Which is always true?' },
      choices: [
        { th: 'ΔU = 0 และความร้อนสุทธิที่เข้า = งานสุทธิที่ได้', en: 'ΔU = 0, and the net heat in = the net work out' },
        { th: 'ความร้อนสุทธิเป็นศูนย์', en: 'The net heat is zero' },
        { th: 'งานสุทธิเป็นศูนย์', en: 'The net work is zero' },
        { th: 'พลังงานภายในเพิ่มขึ้นทุกรอบ', en: 'The internal energy grows every cycle' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'กลับสภาวะเดิม U เป็นตัวแปรสถานะ ΔU = 0 กฎข้อที่หนึ่งให้ `Q_{สุทธิ} = W_{สุทธิ}` = พื้นที่ในวง ทั้งคู่ไม่จำเป็นต้องเป็นศูนย์', en: 'Back at the starting state, and U is a state variable, so ΔU = 0, and the first law gives `Q_net = W_net` = the enclosed area. Neither needs to be zero.' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q13',
      q: { th: 'นักประดิษฐ์อ้างว่าเครื่องยนต์ทำงานระหว่าง 400 K กับ 300 K มีประสิทธิภาพ 30% ข้อใดถูกต้อง', en: 'An inventor claims an engine working between 400 K and 300 K is 30% efficient. Which is correct?' },
      choices: [
        { th: 'เป็นไปได้ เพราะน้อยกว่า 100%', en: 'Possible, because it is under 100%' },
        { th: 'เป็นไปได้ ถ้าใช้เชื้อเพลิงดี', en: 'Possible with good fuel' },
        { th: 'เป็นไปไม่ได้ เพราะเกินขีดจำกัดคาร์โนต์ 25%', en: 'Impossible, because it beats the 25% Carnot limit' },
        { th: 'เป็นไปไม่ได้ เพราะต้องได้อย่างน้อย 75%', en: 'Impossible, because it must reach at least 75%' },
        NONE,
      ],
      answer: 2,
      explain: { th: '`e_max = 1 − 300/400 = 0.25 = 25%` ไม่มีเครื่องยนต์ใดเกินคาร์โนต์ได้ ข้ออ้าง 30% จึงผิด (75% คือ T_c/T_h)', en: '`e_max = 1 − 300/400 = 0.25 = 25%`, and no engine can beat Carnot, so 30% is false. (75% is T_c/T_h.)' },
      lesson: 'tang/physics/thermo-first-law',
    },
    {
      id: 'q14',
      q: { th: 'เครื่องยนต์ประสิทธิภาพ 30% ให้กำลังกล 60 kW ทิ้งความร้อนออกไอเสียด้วยอัตราเท่าใด', en: 'An engine of 30% efficiency delivers 60 kW of mechanical power. At what rate does it reject heat to the exhaust?' },
      choices: ['200 kW', '18 kW', '42 kW', '140 kW', NONE],
      answer: 3,
      explain: { th: 'ความร้อนเข้า `Q_h = W/e = 60/0.30 = 200 kW` → ทิ้ง `Q_c = Q_h − W = 200 − 60 = 140 kW` (200 kW คือความร้อนเข้า 18 kW คือ 0.30 × 60)', en: 'Heat in `Q_h = W/e = 60/0.30 = 200 kW` → rejected `Q_c = Q_h − W = 200 − 60 = 140 kW`. (200 kW is the heat in; 18 kW is 0.30 × 60.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => 60 / 0.3 - 60, want: 140, tol: 1e-9 },
    },
    {
      id: 'q15',
      q: { th: 'น้ำไหลตกจากยอดทางระบายน้ำของเขื่อนสูง 120 m ถ้าพลังงานศักย์โน้มถ่วงทั้งหมดกลายเป็นพลังงานภายในของน้ำ อุณหภูมิน้ำเพิ่มขึ้นเท่าใด (g = 9.8 m/s², c = 4186 J/(kg·K))', en: 'Water falls from the top of a 120 m dam spillway. If all its gravitational PE becomes internal energy of the water, by how much does its temperature rise? (g = 9.8 m/s², c = 4186 J/(kg·K))' },
      choices: ['0.281 °C', '1176 °C', '281 °C', '0.0671 °C', NONE],
      answer: 0,
      explain: { th: 'พลังงานกลกลายเป็นพลังงานภายใน (W ≈ 0, Q จากภายนอก = 0): `mgh = mcΔT` → `ΔT = gh/c = 9.8 × 120/4186 ≈ 0.281 °C` มวลตัดกัน (1176 °C ใช้ c = 1 cal/(g·°C) โดยไม่แปลงเป็น J · 281 °C ใช้ c = 4.186 (หน่วย kJ) · 0.0671 °C หารด้วย 4.184 ซ้ำอีกครั้ง)', en: 'Mechanical energy becomes internal energy (W ≈ 0, no outside heat): `mgh = mcΔT` → `ΔT = gh/c = 9.8 × 120/4186 ≈ 0.281 °C`; the mass cancels. (1176 °C uses c = 1 cal/(g·°C) unconverted · 281 °C uses c = 4.186 (kJ units) · 0.0671 °C divides by 4.184 once more.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => (g * 120) / 4186, want: 0.281, tol: 0.0005 },
    },
    {
      id: 'q16',
      q: { th: 'ช่องแช่แข็งรักษาอุณหภูมิภายใน −18 °C ในครัวที่ 27 °C สัมประสิทธิ์สมรรถนะ (COP = Q_c/W) สูงสุดตามทฤษฎีเท่าใด', en: 'A freezer keeps its inside at −18 °C in a 27 °C kitchen. What is its highest possible coefficient of performance (COP = Q_c/W)?' },
      choices: ['0.85', '5.67', '6.67', '0.15', NONE],
      answer: 1,
      explain: { th: 'เคลวิน: `T_c = 255 K`, `T_h = 300 K` → `COP_max = T_c/(T_h − T_c) = 255/45 ≈ 5.67` คือดึงความร้อนได้ 5.67 J ต่องาน 1 J (0.85 คือ T_c/T_h · 6.67 คือ COP ของปั๊มความร้อน T_h/(T_h − T_c) · 0.15 คือประสิทธิภาพคาร์โนต์ของเครื่องยนต์ 1 − T_c/T_h)', en: 'Kelvin: `T_c = 255 K`, `T_h = 300 K` → `COP_max = T_c/(T_h − T_c) = 255/45 ≈ 5.67`, i.e. 5.67 J of heat removed per 1 J of work. (0.85 is T_c/T_h · 6.67 is the heat-pump COP T_h/(T_h − T_c) · 0.15 is the Carnot engine efficiency 1 − T_c/T_h.)' },
      lesson: 'tang/physics/thermo-first-law',
      calc: { got: () => (-18 + 273) / (27 + 273 - (-18 + 273)), want: 5.67, tol: 0.005 },
    },
  ],
};

// ─── Ch. 21 · Entropy and the second law ────────────────────────────────────

const entropy: Lesson = {
  id: 'entropy',
  title: { th: 'เอนโทรปีและกฎข้อที่สองของอุณหพลศาสตร์', en: 'Entropy and the second law of thermodynamics' },
  summary: {
    th: 'กฎข้อที่สองในสามรูปแบบ (ความร้อนไหลจากร้อนไปเย็น เครื่องยนต์ประสิทธิภาพ 100% เป็นไปไม่ได้ เอนโทรปีของระบบโดดเดี่ยวไม่ลดลง) เอนโทรปี ΔS = ΔQ/T สำหรับกระบวนการผันกลับได้ เอนโทรปีเป็นตัววัดความไม่เป็นระเบียบ S = k_B ln Ω และสถานะที่น่าจะเป็นที่สุด',
    en: 'The second law in three forms (heat flows hot to cold, no 100%-efficient engine, the entropy of an isolated system never decreases), entropy ΔS = ΔQ/T for a reversible change, entropy as a measure of disorder, S = k_B ln Ω, and the most probable state.',
  },
  minutes: 30,
  group: PHY.heat,
  ref: SCHAUM(21),
  covers: ['S21:second-law-of-thermodynamics', 'S21:entropy', 'S21:entropy-is-a-measure-of-disorder', 'S21:most-probable-state'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Second law of thermodynamics', th: 'กฎข้อที่สองของอุณหพลศาสตร์' },
        { en: 'Spontaneous process', th: 'กระบวนการที่เกิดขึ้นเอง' },
        { en: 'Reversible process', th: 'กระบวนการผันกลับได้', note: { th: 'ช้ามาก ใกล้สมดุลตลอด ย้อนกลับแล้วทุกอย่างคืนสภาพเดิม', en: 'very slow, always near equilibrium; reversing it restores everything' } },
        { en: 'Irreversible process', th: 'กระบวนการผันกลับไม่ได้' },
        { en: 'Entropy (S)', th: 'เอนโทรปี', note: { th: 'หน่วย J/K', en: 'unit J/K' } },
        { en: 'Isolated system', th: 'ระบบโดดเดี่ยว', note: { th: 'ไม่แลกเปลี่ยนพลังงานหรือมวลกับภายนอก', en: 'exchanges no energy or matter with the outside' } },
        { en: 'Disorder', th: 'ความไม่เป็นระเบียบ' },
        { en: 'Microstate / macrostate', th: 'สถานะจุลภาค / สถานะมหภาค' },
        { en: 'Number of ways (Ω)', th: 'จำนวนวิธีที่สถานะเกิดขึ้นได้' },
        { en: 'Boltzmann constant (k_B)', th: 'ค่าคงที่โบลต์ซมันน์', note: { th: 'k_B = 1.38×10⁻²³ J/K', en: 'k_B = 1.38×10⁻²³ J/K' } },
        { en: 'Most probable state', th: 'สถานะที่น่าจะเป็นที่สุด' },
      ],
    },

    { kind: 'heading', text: { th: '1. กฎข้อที่สองของอุณหพลศาสตร์ (Second law)', en: '1. The second law of thermodynamics' } },
    {
      kind: 'text',
      body: {
        th: 'กฎข้อที่หนึ่งบอกว่ากระบวนการหนึ่ง "เป็นไปได้หรือไม่" ในแง่พลังงาน (พลังงานต้องอนุรักษ์) แต่ไม่ได้บอก **ทิศทาง** เช่น กาแฟร้อนในห้องเย็นลงเอง ไม่เคยร้อนขึ้นเองทั้งที่พลังงานก็อนุรักษ์ได้ทั้งสองทาง กฎข้อที่สองบอกทิศทางและลักษณะที่พลังงานกระจายตัว กล่าวได้สามแบบที่สมมูลกัน:\n\n1. **ความร้อนไหลเองจากวัตถุร้อนไปวัตถุเย็นเสมอ** ไม่ไหลเองย้อนกลับจากเย็นไปร้อน (ข้อความของเคลาเซียส Clausius) ตู้เย็นและเครื่องปรับอากาศดึงความร้อนจากที่เย็นไปที่ร้อนได้ก็เพราะ **ต้องใส่งานเข้าไป**\n2. **ไม่มีเครื่องยนต์ความร้อนที่ทำงานเป็นวัฏจักรใดเปลี่ยนความร้อนที่รับเข้าทั้งหมดเป็นงานได้** ต้องทิ้งความร้อนส่วนหนึ่งให้แหล่งเย็นเสมอ ประสิทธิภาพจึงต่ำกว่า 100% (ข้อความของเคลวิน–พลังค์ Kelvin–Planck) ขีดสูงสุดคือคาร์โนต์ `1 − T_c/T_h`\n3. **ในการเปลี่ยนแปลงที่เกิดขึ้นเอง เอนโทรปีรวมของระบบโดดเดี่ยวเพิ่มขึ้น หรืออย่างดีที่สุดคงที่** (คงที่เฉพาะกระบวนการผันกลับได้ในอุดมคติ) ไม่มีวันลดลง',
        en: 'The first law says whether a process is possible as far as energy goes (energy must be conserved), but not its **direction**. Hot coffee in a cool room cools down; it never heats up by itself, even though energy would be conserved either way. The second law gives the direction and manner in which energy spreads out. It has three equivalent statements:\n\n1. **Heat flows spontaneously from a hotter to a colder body**, never by itself from colder to hotter (Clausius). Refrigerators and air conditioners move heat from cold to hot only because **work is put in**.\n2. **No cyclic heat engine can turn all the heat it takes in into work**; some heat must always go to a cold reservoir, so the efficiency is below 100% (Kelvin–Planck). The ceiling is Carnot’s `1 − T_c/T_h`.\n3. **In a spontaneous change, the total entropy of an isolated system increases, or at best stays constant** (constant only for an idealised reversible process). It never decreases.',
      },
    },

    { kind: 'heading', text: { th: '2. เอนโทรปี (Entropy)', en: '2. Entropy' } },
    {
      kind: 'text',
      body: {
        th: '**เอนโทรปี S** เป็น **ตัวแปรสถานะ** เหมือน P, V, T และ U: ระบบที่อยู่ในสภาวะสมดุลหนึ่ง ๆ มีเอนโทรปีค่าเดียว ไม่ขึ้นกับว่ามาถึงสภาวะนั้นอย่างไร\n\nเมื่อระบบที่อุณหภูมิสัมบูรณ์ T ได้รับความร้อน ΔQ ในกระบวนการ **ผันกลับได้ (reversible)** เอนโทรปีของระบบเปลี่ยน `ΔS = ΔQ/T` หน่วย **J/K** · ความร้อนเข้า (ΔQ > 0) เอนโทรปีเพิ่ม · ความร้อนออก เอนโทรปีลด\n\n**กระบวนการผันกลับได้** คือกระบวนการที่ตัวแปร P, V, T, U มีค่าแน่นอนตลอดทาง (ระบบอยู่ใกล้สมดุลทุกขณะ เปลี่ยนแปลงช้ามาก) และถ้าย้อนกระบวนการ ระบบกับสิ่งแวดล้อมกลับสู่สภาพเดิมทุกอย่าง กระบวนการจริงทุกอย่างผันกลับไม่ได้ เช่น แก๊สพุ่งเข้าที่ว่างเปล่า ความร้อนไหลผ่านผลต่างอุณหภูมิมาก ๆ แรงเสียดทาน แต่เพราะ S เป็นตัวแปรสถานะ เราหา ΔS ของกระบวนการจริงได้โดยคิดผ่านเส้นทางผันกลับได้ที่เชื่อมสองสภาวะเดียวกัน\n\n**การใช้สูตรในกรณีต่าง ๆ:**\n\n- **อุณหภูมิคงที่** (เช่น หลอมเหลว เดือด หรือแก๊สอุดมคติขยายตัวอุณหภูมิคงที่): `ΔS = Q/T` ตรง ๆ เช่น หลอมน้ำแข็ง `ΔS = mL_f/T` และแก๊สอุดมคติ `ΔS = nR ln(V₂/V₁) = (m/M)R ln(V₂/V₁)` (เพราะ Q = W = nRT ln(V₂/V₁)) ขยายตัว ΔS บวก ถูกอัด ΔS ลบ\n- **อุณหภูมิเปลี่ยนเล็กน้อย:** ใช้อุณหภูมิเฉลี่ย `ΔS ≈ mcΔT / T_avg` (วิธีของ Schaum)\n- **อุณหภูมิเปลี่ยนมาก:** แบ่งเป็นช่วงเล็ก ๆ แล้วรวม ได้สูตรที่แม่นยำ `ΔS = mc ln(T₂/T₁)` (สองวิธีให้ค่าใกล้กันมากเมื่อ ΔT เล็กเทียบกับ T)\n- **ความร้อน Q ไหลจากแหล่งร้อน T_h ไปแหล่งเย็น T_c:** `ΔS_{รวม} = −Q/T_h + Q/T_c > 0` เสมอเพราะ T_c < T_h แหล่งเย็นได้เอนโทรปีมากกว่าที่แหล่งร้อนเสีย',
        en: '**Entropy S** is a **state variable**, like P, V, T and U: a system in a given equilibrium state has one value of entropy, however it got there.\n\nWhen a system at absolute temperature T takes in heat ΔQ in a **reversible** process, its entropy changes by `ΔS = ΔQ/T`, in **J/K**. Heat in (ΔQ > 0): entropy rises. Heat out: entropy falls.\n\nA **reversible process** is one in which P, V, T and U are well defined all the way (the system is always close to equilibrium, changing very slowly), and reversing it returns the system and its surroundings exactly to how they were. Every real process is irreversible: gas rushing into a vacuum, heat flowing across a large temperature difference, friction. But since S is a state variable, we can find ΔS for a real process by working along any reversible path between the same two states.\n\n**Using the formula in different cases:**\n\n- **Constant temperature** (melting, boiling, or isothermal expansion of an ideal gas): `ΔS = Q/T` directly. Melting ice: `ΔS = mL_f/T`. Ideal gas: `ΔS = nR ln(V₂/V₁) = (m/M)R ln(V₂/V₁)` (because Q = W = nRT ln(V₂/V₁)); positive on expansion, negative on compression.\n- **Small temperature change:** use the average temperature, `ΔS ≈ mcΔT / T_avg` (Schaum’s method).\n- **Large temperature change:** add up small steps to get the exact `ΔS = mc ln(T₂/T₁)`. (The two agree closely when ΔT is small compared with T.)\n- **Heat Q flowing from a hot reservoir T_h to a cold one T_c:** `ΔS_total = −Q/T_h + Q/T_c > 0`, always, because T_c < T_h: the cold side gains more entropy than the hot side loses.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'การเปลี่ยนเอนโทรปี', en: 'Entropy change' },
      expr: 'ΔS = ΔQ / T   (reversible, T in kelvin)\nmelting/boiling: ΔS = mL / T      {ideal gas}, isothermal: ΔS = nR ln(V₂/V₁)\nheating: ΔS = mc ln(T₂/T₁) ≈ mcΔT / T_avg',
      vars: [
        { sym: 'ΔS', meaning: { th: 'การเปลี่ยนเอนโทรปี (J/K)', en: 'entropy change (J/K)' } },
        { sym: 'ΔQ', meaning: { th: 'ความร้อนที่ระบบได้รับ (J) เข้า + ออก −', en: 'heat taken in by the system (J); in +, out −' } },
        { sym: 'T', meaning: { th: 'อุณหภูมิสัมบูรณ์ขณะรับความร้อน (K)', en: 'absolute temperature while the heat flows (K)' } },
        { sym: 'L', meaning: { th: 'ความร้อนแฝง (J/kg) น้ำแข็ง 3.34×10⁵ ไอน้ำ 2.26×10⁶', en: 'latent heat (J/kg): ice 3.34×10⁵, steam 2.26×10⁶' } },
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**เอนโทรปีของระบบลดลงได้ ถ้ามีสิ่งแวดล้อมรับไป:** น้ำที่แข็งตัวในช่องฟรีซ หรือแก๊สที่ถูกอัดแบบอุณหภูมิคงที่ (ความร้อนไหลออก Q < 0) มีเอนโทรปีลดลง ไม่ผิดกฎข้อที่สอง เพราะระบบนั้นไม่โดดเดี่ยว ความร้อนที่ไหลออกไปเพิ่มเอนโทรปีของสิ่งแวดล้อม (และงานที่ตู้เย็นใช้ก็กลายเป็นความร้อนทิ้งด้วย) รวมแล้วเอนโทรปีของ "ระบบ + สิ่งแวดล้อม" ไม่ลดลง\n\n**เชื่อมกับเครื่องยนต์:** ต่อรอบ เครื่องยนต์ (กลับสภาวะเดิม ΔS = 0) ดึง Q_h จาก T_h (เอนโทรปีแหล่งร้อนลด Q_h/T_h) และทิ้ง Q_c ให้ T_c (เอนโทรปีแหล่งเย็นเพิ่ม Q_c/T_c) กฎข้อที่สองบังคับว่า `Q_c/T_c ≥ Q_h/T_h` ซึ่งให้ `e = 1 − Q_c/Q_h ≤ 1 − T_c/T_h` นี่คือที่มาของขีดจำกัดคาร์โนต์ เครื่องคาร์โนต์ (ผันกลับได้) ΔS รวม = 0 เครื่องจริง ΔS รวม > 0',
        en: '**A system’s entropy can fall if the surroundings take it up:** water freezing in a freezer, or a gas compressed isothermally (heat flows out, Q < 0), loses entropy. That does not break the second law, because the system is not isolated: the heat it gives off raises the entropy of the surroundings (and the refrigerator’s work also ends up as waste heat). The total for “system + surroundings” does not decrease.\n\n**Link to engines:** each cycle, an engine (back to its starting state, ΔS = 0) draws Q_h from T_h (the hot reservoir loses entropy Q_h/T_h) and dumps Q_c into T_c (the cold reservoir gains Q_c/T_c). The second law demands `Q_c/T_c ≥ Q_h/T_h`, which gives `e = 1 − Q_c/Q_h ≤ 1 − T_c/T_h`: that is where the Carnot limit comes from. A Carnot (reversible) engine has total ΔS = 0; a real engine has total ΔS > 0.',
      },
    },
    {
      kind: 'figure',
      id: 'pht-engine',
      params: { Th: 527, Tc: 27, frac: 70 },
      caption: {
        th: 'ดูแถว ΔS = −Q_h/T_h + Q_c/T_c ในช่องอ่าน: เครื่องจริง (ต่ำกว่า 100% ของคาร์โนต์) สร้างเอนโทรปีบวกทุกรอบ เลื่อนเป็น 100% ของคาร์โนต์ ΔS รวมเป็นศูนย์พอดี เครื่องที่ดีกว่าคาร์โนต์จะทำให้ ΔS ติดลบ ซึ่งกฎข้อที่สองห้าม',
        en: 'Watch the ΔS = −Q_h/T_h + Q_c/T_c row: a real engine (below 100% of Carnot) creates positive entropy every cycle. Slide to 100% of Carnot and the total ΔS is exactly zero. An engine better than Carnot would make ΔS negative, which the second law forbids.',
      },
    },

    { kind: 'heading', text: { th: '3. เอนโทรปีเป็นตัววัดความไม่เป็นระเบียบ (Entropy is a measure of disorder)', en: '3. Entropy is a measure of disorder' } },
    {
      kind: 'text',
      body: {
        th: 'ในระดับโมเลกุล สถานะ (มหภาค) หนึ่งของระบบเกิดได้จากการจัดเรียงโมเลกุลหลายแบบ (สถานะจุลภาค microstates) ให้ **Ω = จำนวนวิธีที่สถานะนั้นเกิดขึ้นได้** โบลต์ซมันน์พบว่า\n\n`S = k_B ln Ω`  โดย `k_B = 1.38×10⁻²³ J/K`\n\n- สถานะที่เกิดได้ **วิธีเดียว** (Ω = 1) เป็นสถานะที่ **เป็นระเบียบสูงสุด** และ `S = k_B ln 1 = 0`\n- สถานะที่เกิดได้หลายวิธี **ไม่เป็นระเบียบ** และมีเอนโทรปีสูง\n\nดังนั้นกฎข้อที่สองพูดได้อีกแบบ: **ระบบโดดเดี่ยวเปลี่ยนไปเองจากสถานะที่เกิดได้น้อยวิธีไปสู่สถานะที่เกิดได้หลายวิธี** คือจากเป็นระเบียบไปไม่เป็นระเบียบ ระบบโดดเดี่ยวคงความเป็นระเบียบไว้ได้อย่างดีที่สุด หรือไม่ก็มีความไม่เป็นระเบียบเพิ่มขึ้น ตัวอย่าง: หยดหมึกในน้ำกระจายทั่วแก้วแต่ไม่รวมตัวกลับเอง แก๊สพุ่งเข้าครึ่งที่ว่างของภาชนะแต่ไม่วิ่งกลับไปอัดอยู่ครึ่งเดียวเอง น้ำแข็ง (ผลึกเป็นระเบียบ) หลอมเป็นน้ำ (ไม่เป็นระเบียบ) เอนโทรปีจึงเพิ่ม',
        en: 'At the molecular level, a given (macro) state of a system can be produced by many different arrangements of its molecules (microstates). Let **Ω = the number of ways the state can occur**. Boltzmann found\n\n`S = k_B ln Ω`, with `k_B = 1.38×10⁻²³ J/K`.\n\n- A state that can occur in **only one way** (Ω = 1) is **perfectly ordered**, and `S = k_B ln 1 = 0`.\n- A state that can occur in many ways is **disordered** and has high entropy.\n\nSo the second law can also be put like this: **an isolated system changes by itself from states that can occur in few ways to states that can occur in many ways**, from order to disorder. An isolated system at best keeps its order, or else becomes more disordered. Examples: a drop of ink spreads through a glass of water but never gathers itself back up; a gas rushes into the empty half of a container but never crowds back into one half by itself; ice (an ordered crystal) melts into water (disordered), so the entropy rises.',
      },
    },
    { kind: 'formula', label: { th: 'สูตรของโบลต์ซมันน์', en: 'Boltzmann’s formula' }, expr: 'S = k_B ln Ω      ΔS = k_B ln(Ω₂/Ω₁)', vars: [{ sym: 'Ω', meaning: { th: 'จำนวนวิธี (สถานะจุลภาค) ที่ให้สถานะนี้', en: 'number of ways (microstates) giving this state' } }, { sym: 'k_B', meaning: { th: '1.38×10⁻²³ J/K', en: '1.38×10⁻²³ J/K' } }] },

    { kind: 'heading', text: { th: '4. สถานะที่น่าจะเป็นที่สุด (Most probable state)', en: '4. The most probable state' } },
    {
      kind: 'text',
      body: {
        th: 'ลองโยนเหรียญ 4 เหรียญ แต่ละเหรียญออกหัว (H) หรือก้อย (T) ผลแบบเรียงลำดับทั้งหมดมี `2⁴ = 16` แบบเท่า ๆ กัน แต่ถ้าเราสนใจแค่ "จำนวนหัว" (สถานะมหภาค) จำนวนวิธีจะเป็นสัมประสิทธิ์ทวินาม `Ω = C(N, k) = N!/(k!(N − k)!)`:\n\n- 4 หัว: 1 วิธี · 3 หัว: 4 วิธี · **2 หัว 2 ก้อย: 6 วิธี** · 1 หัว: 4 วิธี · 0 หัว: 1 วิธี (รวม 16)\n\nสถานะ "ครึ่งหัวครึ่งก้อย" เกิดได้หลายวิธีที่สุด จึงเป็น **สถานะที่น่าจะเป็นที่สุด (most probable state)** และเป็นสถานะที่มีเอนโทรปีสูงสุด ไม่เป็นระเบียบที่สุด ความน่าจะเป็นของสถานะ = Ω ÷ จำนวนผลทั้งหมด เช่น P(2 หัว) = 6/16 = 0.375\n\nยิ่งจำนวนอนุภาคมาก ยอดของการกระจายยิ่งแหลม: เหรียญ 100 เหรียญ สถานะ 50 หัวมี Ω = C(100, 50) ≈ 1.01×10²⁹ วิธี ขณะที่ 100 หัวมีวิธีเดียว ในแก๊สที่มีโมเลกุลราว 10²³ ตัว สถานะสมดุล (กระจายสม่ำเสมอ) น่าจะเป็นมากจนสถานะที่ "เป็นระเบียบ" แทบไม่มีโอกาสเกิดเลย **กฎข้อที่สองจึงเป็นกฎทางสถิติ:** ไม่ได้ห้ามเด็ดขาดว่าเอนโทรปีลดไม่ได้ แต่โอกาสต่ำจนไม่เคยสังเกตเห็นในระบบขนาดปกติ',
        en: 'Toss 4 coins; each lands heads (H) or tails (T). There are `2⁴ = 16` equally likely ordered outcomes. But if we only care about “how many heads” (the macrostate), the number of ways is the binomial coefficient `Ω = C(N, k) = N!/(k!(N − k)!)`:\n\n- 4 heads: 1 way · 3 heads: 4 ways · **2 heads 2 tails: 6 ways** · 1 head: 4 ways · 0 heads: 1 way (16 in all).\n\nThe “half heads, half tails” state can occur in the most ways, so it is the **most probable state**, the one with the largest entropy and the most disorder. The probability of a state = Ω ÷ total outcomes, e.g. P(2 heads) = 6/16 = 0.375.\n\nThe more particles, the sharper the peak. With 100 coins, 50 heads has Ω = C(100, 50) ≈ 1.01×10²⁹ ways, while 100 heads has just one. In a gas of about 10²³ molecules the equilibrium (evenly spread) state is so overwhelmingly probable that an “ordered” state practically never happens. **The second law is a statistical law:** it does not strictly forbid entropy from falling, but the odds are so small it is never seen in systems of ordinary size.',
      },
    },
    {
      kind: 'figure',
      id: 'pht-microstates',
      params: { N: 6 },
      caption: {
        th: 'เหรียญถูกเขย่าซ้ำ ๆ แท่งน้ำเงินคือ Ω ของแต่ละจำนวนหัว แท่งเขียวคือผลที่ได้จริงจากการเขย่า ซึ่งเข้าหารูปร่างของ Ω มากขึ้นเรื่อย ๆ เพิ่มจำนวนเหรียญ N แล้วดูว่า P(หัวทั้งหมด) = 1/2ᴺ เล็กลงเร็วแค่ไหน และยอดตรงกลางเด่นขึ้น',
        en: 'The coins are shaken again and again. Blue bars are Ω for each number of heads; green bars are the actual results of the shakes, which creep towards the shape of Ω. Raise N and see how fast P(all heads) = 1/2ᴺ shrinks while the middle peak takes over.',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'น้ำแข็ง 0.50 kg ที่ 0 °C หลอมเป็นน้ำที่ 0 °C ทั้งหมด เอนโทรปีของมันเปลี่ยนไปเท่าใด (L_f = 3.34×10⁵ J/kg, 0 °C = 273 K)',
        en: '0.50 kg of ice at 0 °C melts completely into water at 0 °C. What is its change in entropy? (L_f = 3.34×10⁵ J/kg, 0 °C = 273 K)',
      },
      choices: ['0 J/K', '−612 J/K', '612 J/K', '1.67×10⁵ J/K', NONE],
      answer: 2,
      steps: [
        { th: 'ความร้อนที่ต้องใช้ `Q = mL_f = 0.50 × 3.34×10⁵ = 1.67×10⁵ J` (เข้า บวก) ที่อุณหภูมิคงที่ 273 K', en: 'Heat needed `Q = mL_f = 0.50 × 3.34×10⁵ = 1.67×10⁵ J` (in, positive), at a constant 273 K.' },
        { th: '`ΔS = Q/T = 1.67×10⁵ / 273 ≈ 612 J/K` ตอบ C เอนโทรปีเพิ่ม เพราะผลึกที่เป็นระเบียบกลายเป็นของเหลวที่ไม่เป็นระเบียบ', en: '`ΔS = Q/T = 1.67×10⁵ / 273 ≈ 612 J/K`. Answer C. Entropy rises as the ordered crystal becomes a disordered liquid.' },
        { th: '0 J/K สับสน "อุณหภูมิคงที่" กับ "เอนโทรปีคงที่" −612 J/K ผิดเครื่องหมาย (นั่นคือน้ำแข็งตัว) 1.67×10⁵ J/K ลืมหารด้วย T (ถ้าเผลอใช้ T = 0 °C จะหารด้วยศูนย์ไม่ได้ จึงต้องใช้เคลวินเสมอ)', en: '0 J/K confuses “constant temperature” with “constant entropy”; −612 J/K has the wrong sign (that is water freezing); 1.67×10⁵ J/K forgets to divide by T. (Using T = 0 °C would mean dividing by zero, which is why kelvin is a must.)' },
      ],
      calc: { got: () => (0.5 * 3.34e5) / 273, want: 612, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ความร้อน 1200 J ไหลจากแหล่งความร้อนขนาดใหญ่ที่ 500 K ไปยังแหล่งที่ 300 K โดยตรง เอนโทรปีรวมของทั้งสองแหล่งเปลี่ยนไปเท่าใด',
        en: '1200 J of heat flows directly from a large reservoir at 500 K to another at 300 K. What is the total entropy change of the two reservoirs?',
      },
      choices: ['+1.6 J/K', '0 J/K', '−1.6 J/K', '+6.4 J/K', NONE],
      answer: 0,
      steps: [
        { th: 'แหล่งร้อนเสียความร้อน: `ΔS_h = −1200/500 = −2.4 J/K` · แหล่งเย็นได้ความร้อน: `ΔS_c = +1200/300 = +4.0 J/K`', en: 'Hot reservoir loses heat: `ΔS_h = −1200/500 = −2.4 J/K` · cold reservoir gains it: `ΔS_c = +1200/300 = +4.0 J/K`.' },
        { th: '`ΔS_{รวม} = −2.4 + 4.0 = +1.6 J/K` ตอบ A เป็นบวกตามกฎข้อที่สอง (ถ้าความร้อนไหลกลับจากเย็นไปร้อนเอง จะได้ −1.6 J/K ซึ่งเป็นไปไม่ได้)', en: '`ΔS_total = −2.4 + 4.0 = +1.6 J/K`. Answer A: positive, as the second law requires. (Heat flowing back from cold to hot by itself would give −1.6 J/K, which is impossible.)' },
        { th: '0 J/K คิดว่าพลังงานอนุรักษ์จึงเอนโทรปีอนุรักษ์ด้วย (ไม่จริง) 6.4 J/K บวกขนาดทั้งสองโดยไม่สนเครื่องหมาย', en: '0 J/K assumes that since energy is conserved, entropy must be too (it is not); 6.4 J/K adds the sizes, ignoring signs.' },
      ],
      calc: { got: () => -1200 / 500 + 1200 / 300, want: 1.6, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'แก๊สอุดมคติ 3.0 mol ขยายตัวแบบอุณหภูมิคงที่จนปริมาตรเป็นสองเท่า เอนโทรปีของแก๊สเปลี่ยนเท่าใด (R = 8.314 J/(mol·K))',
        en: '3.0 mol of an ideal gas expands isothermally to twice its volume. What is the gas’s change in entropy? (R = 8.314 J/(mol·K))',
      },
      choices: ['7.51 J/K', '0 J/K', '49.9 J/K', '17.3 J/K', NONE],
      answer: 3,
      steps: [
        { th: 'อุณหภูมิคงที่ `Q = W = nRT ln(V₂/V₁)` แล้ว `ΔS = Q/T = nR ln(V₂/V₁)` (T ตัดกันหายไป ไม่ต้องรู้ค่า T)', en: 'Isothermal: `Q = W = nRT ln(V₂/V₁)`, so `ΔS = Q/T = nR ln(V₂/V₁)` (T cancels; its value is not needed).' },
        { th: '`ΔS = 3.0 × 8.314 × ln 2 = 24.94 × 0.693 ≈ 17.3 J/K` ตอบ D แก๊สมีที่ให้กระจายมากขึ้น ไม่เป็นระเบียบมากขึ้น', en: '`ΔS = 3.0 × 8.314 × ln 2 = 24.94 × 0.693 ≈ 17.3 J/K`. Answer D. The gas has more room to spread out: more disorder.' },
        { th: '7.51 J/K ใช้ log ฐาน 10 · 49.9 J/K คูณด้วย 2 แทน ln 2 · 0 J/K สับสน ΔU = 0 กับ ΔS = 0', en: '7.51 J/K uses log base 10 · 49.9 J/K multiplies by 2 instead of ln 2 · 0 J/K confuses ΔU = 0 with ΔS = 0.' },
      ],
      calc: { got: () => 3 * 8.314 * Math.log(2), want: 17.3, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'เหรียญ 4 เหรียญถูกเขย่า สถานะ "2 หัว 2 ก้อย" เกิดได้กี่วิธี และเอนโทรปีตามสูตรโบลต์ซมันน์เท่าใด (k_B = 1.381×10⁻²³ J/K)',
        en: '4 coins are shaken. In how many ways can the state “2 heads, 2 tails” occur, and what is its Boltzmann entropy? (k_B = 1.381×10⁻²³ J/K)',
      },
      choices: [
        { th: '4 วิธี, 1.91×10⁻²³ J/K', en: '4 ways, 1.91×10⁻²³ J/K' },
        { th: '6 วิธี, 2.47×10⁻²³ J/K', en: '6 ways, 2.47×10⁻²³ J/K' },
        { th: '6 วิธี, 8.29×10⁻²³ J/K', en: '6 ways, 8.29×10⁻²³ J/K' },
        { th: '16 วิธี, 3.83×10⁻²³ J/K', en: '16 ways, 3.83×10⁻²³ J/K' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: 'นับ: HHTT, HTHT, HTTH, THHT, THTH, TTHH หรือ `Ω = C(4, 2) = 4!/(2!·2!) = 6`', en: 'Count: HHTT, HTHT, HTTH, THHT, THTH, TTHH, or `Ω = C(4, 2) = 4!/(2!·2!) = 6`.' },
        { th: '`S = k_B ln Ω = 1.381×10⁻²³ × ln 6 = 1.381×10⁻²³ × 1.792 ≈ 2.47×10⁻²³ J/K` ตอบ B เป็นสถานะที่น่าจะเป็นที่สุด (6/16 = 0.375)', en: '`S = k_B ln Ω = 1.381×10⁻²³ × ln 6 = 1.381×10⁻²³ × 1.792 ≈ 2.47×10⁻²³ J/K`. Answer B: the most probable state (6/16 = 0.375).' },
        { th: '4 วิธีคือสถานะ 3 หัว (หรือ 1 หัว) · 8.29×10⁻²³ คูณ k_B × 6 แทน ln 6 · 16 คือจำนวนผลทั้งหมด ไม่ใช่ของสถานะนี้', en: '4 ways is the 3-heads (or 1-head) state · 8.29×10⁻²³ is k_B × 6 instead of ln 6 · 16 is all outcomes, not this state’s.' },
      ],
      calc: { got: () => 1.381e-23 * Math.log(6), want: 2.47e-23, tol: 0.01e-23 },
    },
    {
      kind: 'example',
      q: {
        th: 'น้ำ 2.0 kg ถูกทำให้ร้อนจาก 20 °C เป็น 80 °C เอนโทรปีของน้ำเพิ่มขึ้นเท่าใด (c = 4186 J/(kg·K) ใช้สูตรแม่นยำ ΔS = mc ln(T₂/T₁))',
        en: '2.0 kg of water is heated from 20 °C to 80 °C. By how much does its entropy rise? (c = 4186 J/(kg·K); use the exact ΔS = mc ln(T₂/T₁))',
      },
      choices: ['10.0 kJ/K', '1.71 kJ/K', '1.56 kJ/K', '1.42 kJ/K', NONE],
      answer: 2,
      steps: [
        { th: 'แปลงเป็นเคลวิน: `T₁ = 293 K`, `T₂ = 353 K` อุณหภูมิเปลี่ยนระหว่างทาง ใช้สูตรแม่นยำ `ΔS = mc ln(T₂/T₁) = 2.0 × 4186 × ln(353/293) = 8372 × 0.1863 ≈ 1560 J/K`', en: 'To kelvin: `T₁ = 293 K`, `T₂ = 353 K`. The temperature changes along the way, so use the exact `ΔS = mc ln(T₂/T₁) = 2.0 × 4186 × ln(353/293) = 8372 × 0.1863 ≈ 1560 J/K`.' },
        { th: 'ตรวจด้วยวิธีอุณหภูมิเฉลี่ย (Schaum): `Q = mcΔT = 2.0 × 4186 × 60 = 502 kJ`, `T_avg = 323 K` → `ΔS ≈ 502,320/323 ≈ 1555 J/K` ใกล้กันมาก ทั้งสองปัดเป็น 1.56 kJ/K ตอบ C (ถ้าโจทย์ให้ใช้วิธีอุณหภูมิเฉลี่ยก็ได้คำตอบเดียวกัน)', en: 'Check with the average-temperature method (Schaum): `Q = mcΔT = 2.0 × 4186 × 60 = 502 kJ`, `T_avg = 323 K` → `ΔS ≈ 502,320/323 ≈ 1555 J/K`. Very close; both round to 1.56 kJ/K. Answer C. (A problem asking for the average-T method gets the same choice.)' },
        { th: '10.0 kJ/K หารด้วยค่าเฉลี่ย 50 °C (ต้องใช้เคลวิน) · 1.71 kJ/K หารด้วย T เริ่มต้น 293 K · 1.42 kJ/K หารด้วย T สุดท้าย 353 K', en: '10.0 kJ/K divides by the 50 °C average (kelvin needed) · 1.71 kJ/K divides by the starting 293 K · 1.42 kJ/K divides by the final 353 K.' },
      ],
      calc: { got: () => (2 * 4186 * Math.log((80 + 273) / (20 + 273))) / 1000, want: 1.56, tol: 0.005 },
    },

    {
      kind: 'check',
      q: { th: 'ข้อใด **ไม่ใช่** รูปแบบหนึ่งของกฎข้อที่สองของอุณหพลศาสตร์', en: 'Which is **not** a form of the second law of thermodynamics?' },
      choices: [
        { th: 'ความร้อนไหลเองจากร้อนไปเย็นเท่านั้น', en: 'Heat flows by itself only from hot to cold' },
        { th: 'เครื่องยนต์ความร้อนที่ทำงานเป็นวัฏจักรเปลี่ยนความร้อนเป็นงานได้ไม่หมด', en: 'A cyclic heat engine cannot turn all its heat into work' },
        { th: 'พลังงานไม่สูญหายและไม่เกิดขึ้นเอง เปลี่ยนรูปได้เท่านั้น', en: 'Energy is neither created nor destroyed, only changed in form' },
        { th: 'เอนโทรปีรวมของระบบโดดเดี่ยวไม่ลดลง', en: 'The total entropy of an isolated system never decreases' },
      ],
      answer: 2,
      why: { th: 'การอนุรักษ์พลังงานคือ **กฎข้อที่หนึ่ง** ส่วนอีกสามข้อเป็นข้อความที่สมมูลกันของกฎข้อที่สอง (บอกทิศทาง)', en: 'Energy conservation is the **first** law. The other three are equivalent statements of the second law (which gives direction).' },
    },
    {
      kind: 'check',
      q: { th: 'แก๊สอุดมคติที่ 300 K ถูกอัดแบบอุณหภูมิคงที่ด้วยงาน 600 J เอนโทรปีของแก๊สเปลี่ยนเท่าใด', en: 'An ideal gas at 300 K is compressed isothermally with 600 J of work. What is the gas’s entropy change?' },
      choices: ['+2.0 J/K', '0 J/K', '−2.0 J/K', '−600 J/K'],
      answer: 2,
      why: { th: 'ΔU = 0 → `Q = W = −600 J` (ความร้อนไหลออก) → `ΔS = Q/T = −600/300 = −2.0 J/K` แก๊สถูกบีบให้เป็นระเบียบขึ้น ไม่ผิดกฎข้อที่สอง เพราะสิ่งแวดล้อมได้เอนโทรปีอย่างน้อย +2.0 J/K', en: 'ΔU = 0 → `Q = W = −600 J` (heat flows out) → `ΔS = Q/T = −600/300 = −2.0 J/K`. The gas is squeezed into more order; no breach of the second law, since the surroundings gain at least +2.0 J/K.' },
      calc: { got: () => -600 / 300, want: -2, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ระบบที่สถานะของมันเกิดได้เพียงวิธีเดียว (Ω = 1) มีเอนโทรปีเท่าใด', en: 'A system whose state can occur in only one way (Ω = 1) has what entropy?' },
      choices: [
        { th: 'k_B', en: 'k_B' },
        { th: 'ศูนย์ (เป็นระเบียบสมบูรณ์)', en: 'Zero (perfect order)' },
        { th: 'อนันต์', en: 'Infinite' },
        { th: 'สูงสุด', en: 'The maximum' },
      ],
      answer: 1,
      why: { th: '`S = k_B ln 1 = 0` สถานะที่จัดเรียงได้แบบเดียวคือสถานะที่เป็นระเบียบที่สุด', en: '`S = k_B ln 1 = 0`. A state with only one arrangement is the most ordered state there is.' },
    },
    {
      kind: 'check',
      q: { th: 'ตู้เย็นดึงความร้อนออกจากภายในที่เย็นแล้วปล่อยออกสู่ห้องที่อุ่นกว่า ข้อใดถูก', en: 'A refrigerator draws heat out of its cold interior and releases it into the warmer room. Which is correct?' },
      choices: [
        { th: 'ผิดกฎข้อที่สอง จึงเป็นไปไม่ได้', en: 'It breaks the second law, so it is impossible' },
        { th: 'ผิดกฎข้อที่หนึ่ง', en: 'It breaks the first law' },
        { th: 'เป็นไปได้เพราะเอนโทรปีภายในตู้ลดลงแต่ห้องไม่เปลี่ยน', en: 'Possible because the inside loses entropy while the room is unchanged' },
        { th: 'เป็นไปได้เพราะต้องใส่งานเข้าไป และเอนโทรปีรวมยังเพิ่มขึ้น', en: 'Possible because work is put in, and the total entropy still rises' },
      ],
      answer: 3,
      why: { th: 'กฎข้อที่สองห้ามความร้อนไหลจากเย็นไปร้อน **เอง** ตู้เย็นใช้งานจากคอมเพรสเซอร์ ห้องได้ความร้อน Q_c + W ทำให้เอนโทรปีของห้องเพิ่มมากกว่าที่ภายในตู้ลดลง', en: 'The second law forbids heat flowing from cold to hot **by itself**. The refrigerator uses compressor work; the room gets Q_c + W, so the room’s entropy rises by more than the inside’s falls.' },
    },
    {
      kind: 'check',
      q: { th: 'เขย่าเหรียญ 100 เหรียญ ทำไมเราแทบไม่เคยเห็นผลออกหัวทั้ง 100 เหรียญ', en: 'Shake 100 coins. Why do we practically never see all 100 come up heads?' },
      choices: [
        { th: 'เพราะสถานะนั้นเกิดได้วิธีเดียว ขณะที่สถานะใกล้ 50 หัวเกิดได้ราว 10²⁹ วิธี', en: 'Because that state can occur in one way, while states near 50 heads can occur in about 10²⁹ ways' },
        { th: 'เพราะกฎฟิสิกส์ห้ามไว้เด็ดขาด', en: 'Because the laws of physics strictly forbid it' },
        { th: 'เพราะเหรียญมีด้านหัวหนักกว่า', en: 'Because the heads side is heavier' },
        { th: 'เพราะพลังงานไม่อนุรักษ์', en: 'Because energy is not conserved' },
      ],
      answer: 0,
      why: { th: 'ทุกลำดับผลมีโอกาสเท่ากัน แต่ "100 หัว" มี Ω = 1 จาก 2¹⁰⁰ ≈ 1.3×10³⁰ ผล ส่วน 50 หัวมี Ω ≈ 1.01×10²⁹ กฎข้อที่สองเป็นกฎทางสถิติ ไม่ใช่ข้อห้ามเด็ดขาด', en: 'Every ordered outcome is equally likely, but “100 heads” has Ω = 1 out of 2¹⁰⁰ ≈ 1.3×10³⁰ outcomes, while 50 heads has Ω ≈ 1.01×10²⁹. The second law is statistical, not an absolute ban.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'กัปตันฮูกสรุปกฎข้อที่สอง:\n\n- กฎข้อที่หนึ่ง = ปริมาณพลังงาน · กฎข้อที่สอง = ทิศทาง (ร้อน → เย็น, e < 100%, S รวมไม่ลด)\n- `ΔS = Q/T` เคลวินเสมอ หน่วย J/K · หลอม/เดือด `mL/T` · แก๊สอุณหภูมิคงที่ `nR ln(V₂/V₁)` · ร้อนขึ้น `mc ln(T₂/T₁)`\n- ความร้อนไหลระหว่างสองแหล่ง: `ΔS = Q(1/T_c − 1/T_h) > 0`\n- เอนโทรปีของ "ส่วนหนึ่ง" ลดได้ (น้ำแข็งตัว แก๊สถูกอัด) ถ้าสิ่งแวดล้อมได้มากกว่า\n- `S = k_B ln Ω` · Ω = 1 → S = 0 · สถานะที่เกิดได้หลายวิธีที่สุด = น่าจะเป็นที่สุด = เอนโทรปีสูงสุด',
        en: 'Captain Hoot’s second-law summary:\n\n- First law = how much energy · second law = which way (hot → cold, e < 100%, total S never falls).\n- `ΔS = Q/T`, always kelvin, in J/K · melting/boiling `mL/T` · isothermal gas `nR ln(V₂/V₁)` · heating `mc ln(T₂/T₁)`.\n- Heat flowing between two reservoirs: `ΔS = Q(1/T_c − 1/T_h) > 0`.\n- Part of a system can lose entropy (water freezing, gas compressed) if the surroundings gain more.\n- `S = k_B ln Ω` · Ω = 1 → S = 0 · the state with the most ways = most probable = highest entropy.',
      },
    },
    { kind: 'see', to: 'tang/physics/thermo-first-law', label: { th: 'ทบทวน: กฎข้อที่หนึ่งและประสิทธิภาพคาร์โนต์', en: 'Review: the first law and Carnot efficiency' } },
    { kind: 'see', to: 'tang/physics/heat', label: { th: 'ทบทวน: ความร้อนแฝงและความจุความร้อนจำเพาะ', en: 'Review: latent heat and specific heat' } },
    { kind: 'see', to: 'tang/physics/kinetic-theory', label: { th: 'ทบทวน: ทฤษฎีจลน์และ k_B', en: 'Review: kinetic theory and k_B' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ตามกฎข้อที่สอง ความร้อนไหลเองได้ในทิศทางใด', en: 'By the second law, in which direction does heat flow by itself?' },
      choices: [
        { th: 'จากวัตถุที่มีพลังงานภายในมากไปน้อยเสมอ', en: 'Always from the body with more internal energy to the one with less' },
        { th: 'จากวัตถุเย็นไปวัตถุร้อน', en: 'From a cold body to a hot one' },
        { th: 'ได้ทั้งสองทางเท่า ๆ กัน', en: 'Either way equally' },
        { th: 'จากวัตถุร้อนไปวัตถุเย็น', en: 'From a hot body to a cold one' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'ความร้อนไหลเองจากอุณหภูมิสูงไปต่ำ (ข้อความของเคลาเซียส) ไม่ใช่ตามพลังงานภายใน: อ่างน้ำอุ่นใบใหญ่มี U มากกว่าตะปูร้อนแดง แต่ความร้อนไหลจากตะปูไปน้ำ', en: 'Heat flows by itself from higher to lower temperature (Clausius), not by internal energy: a big tub of warm water has more U than a red-hot nail, yet heat flows from the nail to the water.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q2',
      q: { th: 'นักประดิษฐ์อ้างว่าสร้างเครื่องยนต์ที่ทำงานเป็นวัฏจักรซึ่งรับความร้อนจากแหล่งเดียวแล้วเปลี่ยนเป็นงานได้ทั้งหมด ข้อใดถูก', en: 'An inventor claims a cyclic engine that takes heat from a single source and turns all of it into work. Which is correct?' },
      choices: [
        { th: 'เป็นไปได้ เพราะพลังงานอนุรักษ์', en: 'Possible, because energy is conserved' },
        { th: 'เป็นไปไม่ได้ เพราะขัดกฎข้อที่สอง', en: 'Impossible, because it breaks the second law' },
        { th: 'เป็นไปไม่ได้ เพราะขัดกฎข้อที่หนึ่ง', en: 'Impossible, because it breaks the first law' },
        { th: 'เป็นไปได้ถ้าไม่มีแรงเสียดทาน', en: 'Possible if there is no friction' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'ไม่ขัดกฎข้อที่หนึ่ง (พลังงานครบ) แต่ขัดกฎข้อที่สองแบบเคลวิน–พลังค์: ต้องทิ้งความร้อนให้แหล่งเย็นเสมอ แม้ไม่มีแรงเสียดทาน ขีดสูงสุดคือ 1 − T_c/T_h', en: 'It does not break the first law (the energy adds up) but breaks the Kelvin–Planck second law: some heat must always go to a cold reservoir, even with no friction. The ceiling is 1 − T_c/T_h.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q3',
      q: { th: 'น้ำ 1.0 kg เดือดกลายเป็นไอทั้งหมดที่ 100 °C เอนโทรปีเพิ่มขึ้นเท่าใด (L_v = 2.26×10⁶ J/kg, 100 °C = 373 K)', en: '1.0 kg of water boils away completely at 100 °C. By how much does its entropy rise? (L_v = 2.26×10⁶ J/kg, 100 °C = 373 K)' },
      choices: ['22.6 kJ/K', '0 kJ/K', '6.06 kJ/K', '2.26 kJ/K', NONE],
      answer: 2,
      explain: { th: '`ΔS = mL_v/T = 2.26×10⁶ / 373 ≈ 6060 J/K = 6.06 kJ/K` (22.6 kJ/K หารด้วย 100 °C ซึ่งผิด ต้องใช้เคลวิน)', en: '`ΔS = mL_v/T = 2.26×10⁶ / 373 ≈ 6060 J/K = 6.06 kJ/K`. (22.6 kJ/K divides by 100 °C, which is wrong; kelvin is needed.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => (1 * 2.26e6) / 373 / 1000, want: 6.06, tol: 0.005 },
    },
    {
      id: 'q4',
      q: { th: 'ความร้อน 2000 J รั่วผ่านผนังจากภายในเตาที่ 400 K ออกสู่อากาศภายนอกที่ 250 K เอนโทรปีรวมเพิ่มขึ้นเท่าใด', en: '2000 J of heat leaks through a wall from an oven interior at 400 K to outside air at 250 K. By how much does the total entropy increase?' },
      choices: ['3.0 J/K', '13 J/K', '5.0 J/K', '0 J/K', NONE],
      answer: 0,
      explain: { th: '`ΔS = −2000/400 + 2000/250 = −5.0 + 8.0 = +3.0 J/K` (13 J/K บวกขนาดโดยไม่สนเครื่องหมาย, 5.0 J/K คิดเฉพาะฝั่งร้อน)', en: '`ΔS = −2000/400 + 2000/250 = −5.0 + 8.0 = +3.0 J/K`. (13 J/K adds the sizes ignoring signs; 5.0 J/K counts only the hot side.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => -2000 / 400 + 2000 / 250, want: 3, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'น้ำในถาดแข็งตัวในช่องฟรีซ เอนโทรปีของน้ำลดลง ข้อใดอธิบายถูก', en: 'Water in a tray freezes in a freezer, so its entropy falls. Which explanation is right?' },
      choices: [
        { th: 'ขัดกฎข้อที่สอง จึงต้องมีพลังงานสูญหาย', en: 'It breaks the second law, so energy must be lost' },
        { th: 'เอนโทรปีของน้ำไม่ได้ลดจริง เพราะอุณหภูมิคงที่', en: 'The water’s entropy does not really fall, since the temperature is constant' },
        { th: 'กฎข้อที่สองใช้กับของเหลวไม่ได้', en: 'The second law does not apply to liquids' },
        { th: 'ไม่ขัดกฎ เพราะน้ำไม่ใช่ระบบโดดเดี่ยว ความร้อนที่ปล่อยออกเพิ่มเอนโทรปีของสิ่งแวดล้อมมากกว่า', en: 'No breach: the water is not isolated, and the heat it releases raises the surroundings’ entropy by more' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'น้ำเสียความร้อน ΔS = −mL_f/T < 0 จริง แต่ความร้อนนั้นบวกงานของคอมเพรสเซอร์ถูกทิ้งสู่ห้อง เอนโทรปีรวมเพิ่มขึ้น', en: 'The water does lose ΔS = −mL_f/T < 0, but that heat plus the compressor’s work is dumped into the room, so the total entropy rises.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q6',
      q: { th: 'แก๊สอุดมคติขยายตัวแบบผันกลับได้ที่อุณหภูมิคงที่ 400 K เอนโทรปีเพิ่ม 5.0 J/K แก๊สได้รับความร้อนเท่าใด', en: 'An ideal gas expands reversibly at a constant 400 K and its entropy rises by 5.0 J/K. How much heat does it absorb?' },
      choices: ['2.0 kJ', '80 J', '0.0125 J', '0 J', NONE],
      answer: 0,
      explain: { th: '`Q = TΔS = 400 × 5.0 = 2000 J = 2.0 kJ` และเพราะ ΔU = 0 แก๊สก็ทำงาน W = 2.0 kJ ด้วย (80 J คือ T/ΔS, 0.0125 J คือ ΔS/T ซึ่งหารแทนที่จะคูณ, 0 J สับสนอุณหภูมิคงที่กับอะเดียแบติก)', en: '`Q = TΔS = 400 × 5.0 = 2000 J = 2.0 kJ`, and since ΔU = 0 the gas also does W = 2.0 kJ of work. (80 J is T/ΔS and 0.0125 J is ΔS/T, dividing instead of multiplying; 0 J confuses isothermal with adiabatic.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => (400 * 5.0) / 1000, want: 2, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'โยนเหรียญ 3 เหรียญ ความน่าจะเป็นที่จะได้ 2 หัวพอดีเท่าใด', en: 'Toss 3 coins. What is the probability of exactly 2 heads?' },
      choices: ['0.250', '0.667', '0.125', '0.375', NONE],
      answer: 3,
      explain: { th: 'ผลทั้งหมด 2³ = 8 แบบ สถานะ 2 หัว: HHT, HTH, THH = C(3, 2) = 3 วิธี → 3/8 = 0.375 (0.125 คือ 3 หัว หรือ 0 หัว ที่มีวิธีเดียว)', en: '2³ = 8 outcomes in all. 2 heads: HHT, HTH, THH = C(3, 2) = 3 ways → 3/8 = 0.375. (0.125 is 3 heads or 0 heads, one way each.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => 3 / 2 ** 3, want: 0.375, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'เหรียญ 6 เหรียญ สถานะมหภาคใดน่าจะเป็นที่สุด', en: 'With 6 coins, which macrostate is the most probable?' },
      choices: [
        { th: '6 หัว (Ω = 1)', en: '6 heads (Ω = 1)' },
        { th: '3 หัว 3 ก้อย (Ω = 20)', en: '3 heads, 3 tails (Ω = 20)' },
        { th: '4 หัว 2 ก้อย (Ω = 15)', en: '4 heads, 2 tails (Ω = 15)' },
        { th: 'ทุกสถานะน่าจะเป็นเท่ากัน', en: 'All macrostates are equally likely' },
        NONE,
      ],
      answer: 1,
      explain: { th: '`C(6, 3) = 20` มากที่สุด (C(6, 4) = 15, C(6, 6) = 1) สถานะที่เกิดได้หลายวิธีที่สุด = น่าจะเป็นที่สุด = เอนโทรปีสูงสุด แต่ละ "ลำดับผล" น่าจะเป็นเท่ากัน แต่สถานะมหภาคไม่เท่ากัน', en: '`C(6, 3) = 20` is the largest (C(6, 4) = 15, C(6, 6) = 1). Most ways = most probable = highest entropy. Each ordered outcome is equally likely, but the macrostates are not.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q9',
      q: { th: 'หน่วย SI ของเอนโทรปีคือข้อใด', en: 'What is the SI unit of entropy?' },
      choices: [
        { th: 'J', en: 'J' },
        { th: 'J/(kg·K)', en: 'J/(kg·K)' },
        { th: 'K/J', en: 'K/J' },
        { th: 'W/K', en: 'W/K' },
        NONE,
      ],
      answer: 4,
      explain: { th: 'เอนโทรปีมีหน่วย **J/K** (จาก ΔS = ΔQ/T) ซึ่งไม่มีในตัวเลือก J/(kg·K) คือหน่วยของความจุความร้อนจำเพาะ W/K คืออัตราการเกิดเอนโทรปี', en: 'Entropy is in **J/K** (from ΔS = ΔQ/T), which is not listed. J/(kg·K) is the unit of specific heat; W/K is a rate of entropy production.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q10',
      q: { th: 'เหรียญ 50 เหรียญวางอยู่ในถาดโดยหงายหัวเพียง 2 เหรียญ (Ω = C(50, 2) = 1225) เมื่อเขย่าถาดแล้วกลายเป็น 25 หัว (Ω = C(50, 25) ≈ 1.26×10¹⁴) เอนโทรปีเพิ่มขึ้นเท่าใด (k_B = 1.381×10⁻²³ J/K)', en: '50 coins lie in a tray with only 2 heads up (Ω = C(50, 2) = 1225). After the tray is shaken there are 25 heads (Ω = C(50, 25) ≈ 1.26×10¹⁴). By how much does the entropy rise? (k_B = 1.381×10⁻²³ J/K)' },
      choices: ['1.43×10⁻¹² J/K', '4.48×10⁻²² J/K', '3.50×10⁻²² J/K', '1.52×10⁻²² J/K', NONE],
      answer: 2,
      explain: { th: '`ΔS = k_B ln(Ω₂/Ω₁) = 1.381×10⁻²³ × ln(1.26×10¹⁴/1225) = 1.381×10⁻²³ × ln(1.03×10¹¹) = 1.381×10⁻²³ × 25.4 ≈ 3.50×10⁻²² J/K` (4.48×10⁻²² ลืมหารด้วย Ω₁ คือใช้ k_B ln Ω₂ · 1.43×10⁻¹² คูณ k_B ด้วย Ω₂/Ω₁ โดยไม่ใส่ ln · 1.52×10⁻²² ใช้ log ฐาน 10 แทน ln)', en: '`ΔS = k_B ln(Ω₂/Ω₁) = 1.381×10⁻²³ × ln(1.26×10¹⁴/1225) = 1.381×10⁻²³ × ln(1.03×10¹¹) = 1.381×10⁻²³ × 25.4 ≈ 3.50×10⁻²² J/K`. (4.48×10⁻²² forgets Ω₁, using k_B ln Ω₂ · 1.43×10⁻¹² multiplies k_B by Ω₂/Ω₁ with no ln · 1.52×10⁻²² uses log base 10 instead of ln.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => 1.381e-23 * Math.log(126410606437752 / 1225), want: 3.5e-22, tol: 0.01e-22 },
    },
    {
      id: 'q11',
      q: { th: 'ทองแดง 0.50 kg เย็นตัวจาก 100 °C เหลือ 20 °C เอนโทรปีของทองแดงเปลี่ยนเท่าใด (c = 390 J/(kg·K) ใช้สูตรแม่นยำ ΔS = mc ln(T₂/T₁))', en: '0.50 kg of copper cools from 100 °C to 20 °C. What is the copper’s entropy change? (c = 390 J/(kg·K); use the exact ΔS = mc ln(T₂/T₁))' },
      choices: ['−47.1 J/K', '+47.1 J/K', '−260 J/K', '−41.8 J/K', NONE],
      answer: 0,
      explain: { th: '`ΔS = mc ln(T₂/T₁) = 0.50 × 390 × ln(293/373) = 195 × (−0.2415) ≈ −47.1 J/K` ติดลบเพราะความร้อนไหลออก (วิธีอุณหภูมิเฉลี่ยให้ −15,600 J / 333 K ≈ −46.8 J/K ซึ่งไม่อยู่ในตัวเลือก ช่วงอุณหภูมิกว้างจึงต่างกันเล็กน้อย) +47.1 J/K ผิดเครื่องหมาย · −260 J/K หารด้วย 60 °C · −41.8 J/K หารด้วย 373 K', en: '`ΔS = mc ln(T₂/T₁) = 0.50 × 390 × ln(293/373) = 195 × (−0.2415) ≈ −47.1 J/K`, negative because heat flows out. (The average-T method gives −15,600 J / 333 K ≈ −46.8 J/K, which is not a choice; over this wide range the two differ slightly.) +47.1 J/K has the wrong sign · −260 J/K divides by 60 °C · −41.8 J/K divides by 373 K.' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => 0.5 * 390 * Math.log((20 + 273) / (100 + 273)), want: -47.1, tol: 0.05 },
    },
    {
      id: 'q12',
      q: { th: 'ข้อใดอธิบาย "กระบวนการผันกลับได้" ถูกต้อง', en: 'Which correctly describes a “reversible process”?' },
      choices: [
        { th: 'กระบวนการที่เกิดเร็วมากจนความร้อนถ่ายเทไม่ทัน', en: 'A process so fast that heat has no time to flow' },
        { th: 'กระบวนการช้ามาก ระบบใกล้สมดุลตลอด ย้อนกลับแล้วระบบและสิ่งแวดล้อมคืนสภาพเดิมทุกอย่าง', en: 'A very slow process, always near equilibrium, which when reversed returns system and surroundings exactly to their original state' },
        { th: 'กระบวนการใด ๆ ที่ระบบกลับมาสภาวะเดิม', en: 'Any process in which the system returns to its starting state' },
        { th: 'กระบวนการที่มีแรงเสียดทาน', en: 'A process with friction' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'ผันกลับได้ = ช้า ใกล้สมดุล ไม่มีการสูญเสีย ย้อนแล้วทุกอย่าง (รวมสิ่งแวดล้อม) คืนเดิม `ΔS_{รวม} = 0` กระบวนการเร็วมากคืออะเดียแบติก (ซึ่งโดยทั่วไปผันกลับไม่ได้) วัฏจักรจริงกลับสภาวะเดิมได้แต่สิ่งแวดล้อมเปลี่ยน แรงเสียดทานทำให้ผันกลับไม่ได้', en: 'Reversible = slow, near equilibrium, no losses; reversing it restores everything, surroundings included, and total ΔS = 0. A very fast process is adiabatic (and generally irreversible); a real cycle returns the system but changes the surroundings; friction makes a process irreversible.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q13',
      q: { th: 'เครื่องยนต์จริงรับความร้อน 100 kJ ต่อรอบจากแหล่ง 800 K และทิ้ง 70 kJ ให้แหล่ง 300 K เอนโทรปีรวมของสองแหล่งเพิ่มขึ้นต่อรอบเท่าใด', en: 'A real engine takes 100 kJ per cycle from an 800 K reservoir and rejects 70 kJ to a 300 K reservoir. By how much does the total entropy of the reservoirs rise per cycle?' },
      choices: ['0 J/K', '108 J/K', '358 J/K', '125 J/K', NONE],
      answer: 1,
      explain: { th: '`ΔS = −100,000/800 + 70,000/300 = −125 + 233 ≈ 108 J/K` เป็นบวก เครื่องนี้มีประสิทธิภาพ 30% ต่ำกว่าคาร์โนต์ 62.5% (0 J/K เป็นของเครื่องคาร์โนต์เท่านั้น · 358 บวกขนาดโดยไม่สนเครื่องหมาย · 125 คือเฉพาะฝั่งร้อน)', en: '`ΔS = −100,000/800 + 70,000/300 = −125 + 233 ≈ 108 J/K`, positive. This engine is 30% efficient, below Carnot’s 62.5%. (0 J/K is for a Carnot engine only · 358 adds sizes ignoring signs · 125 is the hot side only.)' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => -100000 / 800 + 70000 / 300, want: 108, tol: 0.5 },
    },
    {
      id: 'q14',
      q: { th: 'ถอดผนังกั้นออก แก๊สในครึ่งซ้ายของกล่องฉนวนพุ่งเข้าไปเต็มครึ่งขวาที่เป็นสุญญากาศ ข้อใดถูก', en: 'A partition is removed and gas in the left half of an insulated box rushes into the vacuum of the right half. Which is correct?' },
      choices: [
        { th: 'เอนโทรปีคงที่ เพราะไม่มีความร้อนเข้าออก (Q = 0)', en: 'Entropy is unchanged because no heat flows (Q = 0)' },
        { th: 'เอนโทรปีลดลง เพราะแก๊สเย็นลง', en: 'Entropy falls because the gas cools' },
        { th: 'เอนโทรปีเพิ่มขึ้น เพราะแก๊สกระจายสู่สถานะที่เกิดได้หลายวิธีกว่า และกระบวนการนี้ผันกลับไม่ได้', en: 'Entropy rises: the gas spreads into a state with far more ways, and the process is irreversible' },
        { th: 'แก๊สอาจวิ่งกลับไปอยู่ครึ่งซ้ายเองได้บ่อย ๆ', en: 'The gas will often crowd back into the left half by itself' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'การขยายตัวอิสระผันกลับไม่ได้ ΔS = Q/T ใช้กับเส้นทางจริงไม่ได้ ต้องคิดผ่านเส้นทางผันกลับได้ (อุณหภูมิคงที่) ได้ ΔS = nR ln 2 > 0 แก๊สอุดมคติไม่ทำงานและไม่ได้ความร้อน จึง ΔU = 0 อุณหภูมิคงเดิม ไม่เย็นลง', en: 'Free expansion is irreversible, so ΔS = Q/T cannot be used along the actual path; along a reversible (isothermal) path between the same states ΔS = nR ln 2 > 0. The ideal gas does no work and takes no heat, so ΔU = 0 and its temperature stays the same; it does not cool.' },
      lesson: 'tang/physics/entropy',
    },
    {
      id: 'q15',
      q: { th: 'อะลูมิเนียม 0.40 kg (c = 900 J/(kg·K)) เย็นตัวจาก 80 °C เหลือ 60 °C ใช้วิธีอุณหภูมิเฉลี่ย T ≈ ½(T₁ + T₂) หาการเปลี่ยนเอนโทรปีของอะลูมิเนียม', en: '0.40 kg of aluminium (c = 900 J/(kg·K)) cools from 80 °C to 60 °C. Using the average temperature T ≈ ½(T₁ + T₂), find the aluminium’s entropy change.' },
      choices: ['+21.0 J/K', '−103 J/K', '−21.0 J/K', '−20.4 J/K', NONE],
      answer: 2,
      explain: { th: '`Q = mcΔT = 0.40 × 900 × (60 − 80) = −7200 J` (ความร้อนออก) · `T_avg = (353 + 333)/2 = 343 K` → `ΔS ≈ Q/T_avg = −7200/343 ≈ −21.0 J/K` (สูตรแม่นยำ mc ln(333/353) ก็ได้ −21.0 J/K เท่ากันเพราะช่วงอุณหภูมิแคบ) +21.0 ผิดเครื่องหมาย · −103 หารด้วย 70 °C ไม่ใช่เคลวิน · −20.4 หารด้วย T เริ่มต้น 353 K', en: '`Q = mcΔT = 0.40 × 900 × (60 − 80) = −7200 J` (heat out) · `T_avg = (353 + 333)/2 = 343 K` → `ΔS ≈ Q/T_avg = −7200/343 ≈ −21.0 J/K`. (The exact mc ln(333/353) also gives −21.0 J/K, since the range is narrow.) +21.0 has the wrong sign · −103 divides by 70 °C, not kelvin · −20.4 divides by the starting 353 K.' },
      lesson: 'tang/physics/entropy',
      calc: { got: () => (0.4 * 900 * (60 - 80)) / ((80 + 273 + (60 + 273)) / 2), want: -21.0, tol: 0.05 },
    },
  ],
};

export const heat: Lesson[] = [thermalExpansion, gasLaws, kineticTheory, heatQuantities, heatTransfer, firstLaw, entropy];
