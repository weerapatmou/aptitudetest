import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, g } from './groups';

// Tang · Physics · Waves & sound: Schaum's College Physics ch. 22–23, one
// lesson per chapter in book order. Explanations, examples and quiz questions
// are written fresh for this site; the book only sets what must be covered.
// The two real 2025-paper items from the old "waves" lesson stay as printed:
// Q38 (v = fλ) lives in `waves`, Q26 (speed of sound, 331 + 0.6T) in `sound`.

const dB = (I: number) => 10 * Math.log10(I / 1e-12);

// ─── Ch. 22 · Wave motion ────────────────────────────────────────────────────

const wavesLesson: Lesson = {
  id: 'waves',
  title: { th: 'การเคลื่อนที่แบบคลื่น', en: 'Wave motion' },
  summary: {
    th: 'คลื่นพาพลังงานไปโดยตัวกลางไม่ไปด้วย คลื่นตามขวางกับตามยาว คาบ ความถี่ แอมพลิจูด ความยาวคลื่น v = fλ การสั่นตรงเฟส อัตราเร็วคลื่นในเส้นเชือก v = √(F/μ) คลื่นนิ่ง บัพ ปฏิบัพ เงื่อนไขการสั่นพ้องของเชือก ท่อปิด ท่อเปิด และแท่งโลหะ',
    en: 'Waves carry energy while the medium stays put; transverse vs longitudinal; period, frequency, amplitude, wavelength and v = fλ; in-phase points; wave speed on a string v = √(F/μ); standing waves, nodes and antinodes; resonance in strings, closed pipes, open pipes and rods.',
  },
  minutes: 35,
  weight: { th: 'ข้อสอบ 2025: 1 ข้อ (Q38)', en: '2025 paper: 1 question (Q38)' },
  group: PHY.waves,
  ref: SCHAUM(22),
  covers: [
    'S22:propagating-wave',
    'S22:wave-terminology',
    'S22:in-phase-vibrations',
    'S22:speed-of-a-transverse-wave',
    'S22:standing-waves',
    'S22:conditions-for-resonance',
    'S22:longitudinal-waves',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Propagating (travelling) wave', th: 'คลื่นเคลื่อนที่ (คลื่นที่แผ่ออกไป)' },
        { en: 'Medium', th: 'ตัวกลาง', note: { th: 'สิ่งที่คลื่นกลวิ่งผ่าน เช่น เชือก อากาศ น้ำ เหล็ก', en: 'what a mechanical wave runs through: a string, air, water, steel' } },
        { en: 'Direction (line) of propagation', th: 'ทิศ (แนว) การเคลื่อนที่ของคลื่น', note: { th: 'ทิศที่พลังงานถูกส่งไป', en: 'the direction energy is carried' } },
        { en: 'Transverse wave', th: 'คลื่นตามขวาง', note: { th: 'อนุภาคสั่นตั้งฉากกับทิศคลื่น', en: 'particles vibrate at right angles to the wave' } },
        { en: 'Longitudinal (compressional) wave', th: 'คลื่นตามยาว (คลื่นอัด)', note: { th: 'อนุภาคสั่นแนวเดียวกับทิศคลื่น เช่น เสียง', en: 'particles vibrate along the wave, e.g. sound' } },
        { en: 'Period (T)', th: 'คาบ', note: { th: 'เวลาครบหนึ่งรอบ (s)', en: 'time for one cycle (s)' } },
        { en: 'Frequency (f), hertz (Hz)', th: 'ความถี่ หน่วยเฮิรตซ์', note: { th: '1 Hz = 1 รอบต่อวินาที = 1 s⁻¹', en: '1 Hz = 1 cycle per second = 1 s⁻¹' } },
        { en: 'Crest / trough', th: 'สันคลื่น / ท้องคลื่น' },
        { en: 'Amplitude (y₀)', th: 'แอมพลิจูด', note: { th: 'การกระจัดสูงสุดจากแนวสมดุล ไม่ใช่ระยะสันถึงท้อง', en: 'maximum displacement from equilibrium, not crest-to-trough' } },
        { en: 'Wavelength (λ)', th: 'ความยาวคลื่น' },
        { en: 'In phase / 180° out of phase', th: 'ตรงเฟส / ต่างเฟส 180° (ตรงข้ามเฟส)' },
        { en: 'Tension (F_T)', th: 'แรงตึง' },
        { en: 'Mass per unit length (μ)', th: 'มวลต่อหน่วยความยาว', note: { th: 'μ = m/L หน่วย kg/m', en: 'μ = m/L, in kg/m' } },
        { en: 'Standing wave', th: 'คลื่นนิ่ง' },
        { en: 'Node / antinode', th: 'บัพ / ปฏิบัพ', note: { th: 'บัพ = จุดนิ่ง, ปฏิบัพ = จุดสั่นแรงสุด', en: 'node = still point, antinode = point of largest motion' } },
        { en: 'Segment (loop)', th: 'ลูป (ช่วงระหว่างบัพสองบัพ)', note: { th: 'ยาว λ/2', en: 'λ/2 long' } },
        { en: 'Resonance', th: 'การสั่นพ้อง' },
        { en: 'Fundamental / overtone / harmonic', th: 'ความถี่มูลฐาน / โอเวอร์โทน / ฮาร์มอนิก', note: { th: 'โอเวอร์โทนที่ 1 ของเชือก = ฮาร์มอนิกที่ 2', en: "a string's 1st overtone = 2nd harmonic" } },
      ],
    },

    { kind: 'heading', text: { th: '1. คลื่นเคลื่อนที่ (Propagating wave)', en: '1. The propagating wave' } },
    {
      kind: 'text',
      body: {
        th: '**คลื่น** คือการรบกวน (disturbance) ที่ส่งต่อตัวเองไปในตัวกลางจากที่หนึ่งไปอีกที่หนึ่ง และ **พาพลังงานกับโมเมนตัมไปด้วย** แต่ **ไม่ได้พาเนื้อตัวกลางไป** อนุภาคของตัวกลางแค่สั่นอยู่รอบตำแหน่งเดิม สิ่งที่เดินทางคือ "รูปแบบ" ของการสั่น\n\nลองนึกถึงมือที่สะบัดปลายเชือกขึ้นลงเป็นจังหวะ (การสั่นแบบไซน์) เชือกแต่ละท่อนรับการสั่นต่อจากท่อนข้าง ๆ รูปคลื่นที่เห็นบนเชือกจึงเหมือน "บันทึก" ว่ามือขยับอย่างไรในช่วงก่อนหน้า ทิศที่พลังงานถูกส่งออกไปจากแหล่งกำเนิดเรียกว่า **ทิศ (แนว) การเคลื่อนที่ของคลื่น**\n\nแบ่งตามทิศการสั่นของอนุภาคเทียบกับทิศคลื่น:\n\n- **คลื่นตามขวาง (Transverse):** อนุภาคสั่นตั้งฉากกับทิศคลื่น เช่น คลื่นในเชือก และคลื่นแม่เหล็กไฟฟ้า (แสง คลื่นวิทยุ เรดาร์) ซึ่งเดินทางในสุญญากาศได้ด้วยอัตราเร็ว `c = 3.00 × 10⁸ m/s`\n- **คลื่นตามยาว (Longitudinal / compressional):** อนุภาคสั่นไปมาในแนวเดียวกับทิศคลื่น เกิดเป็นส่วนอัด (compression) กับส่วนขยาย (rarefaction) เช่น **เสียง** ซึ่งเป็นคลื่นกล ต้องมีตัวกลาง เดินทางในสุญญากาศไม่ได้',
        en: 'A **wave** is a self-sustaining disturbance of a medium that travels from one place to another, **carrying energy and momentum**, but **not carrying the medium along**. The particles of the medium only oscillate about where they are; what travels is the pattern of the vibration.\n\nPicture a hand shaking the end of a rope up and down steadily (a sinusoidal vibration). Each piece of rope picks up the motion from its neighbour, so the shape you see along the rope is a "record" of how the hand moved earlier. The direction in which energy leaves the source is the **direction (line) of propagation**.\n\nWaves are sorted by how the particles move compared with the wave:\n\n- **Transverse:** particles vibrate at right angles to the direction of propagation: waves on a string, and electromagnetic waves (light, radio, radar), which cross a vacuum at `c = 3.00 × 10⁸ m/s`.\n- **Longitudinal (compressional):** particles vibrate back and forth along the direction of propagation, making compressions and rarefactions: **sound**, a mechanical wave that needs a medium and cannot cross a vacuum.',
      },
    },

    { kind: 'heading', text: { th: '2. ศัพท์ของคลื่น (Wave terminology)', en: '2. Wave terminology' } },
    {
      kind: 'text',
      body: {
        th: '- **คาบ (Period, T):** เวลาที่จุดหนึ่งบนตัวกลางสั่นครบหนึ่งรอบ เช่น จากตำแหน่งสูงสุด ลงไปต่ำสุด แล้วกลับมาที่สูงสุด หน่วยวินาทีต่อรอบ\n- **ความถี่ (Frequency, f):** จำนวนรอบต่อวินาที `f = 1/T` หน่วยเฮิรตซ์ (Hz = s⁻¹) คาบและความถี่ของคลื่น **เท่ากับของแหล่งกำเนิด** เสมอ\n- **สันคลื่น (crest)** คือจุดสูงสุด **ท้องคลื่น (trough)** คือจุดต่ำสุด สันและท้องเคลื่อนไปด้วยอัตราเร็วคลื่น v\n- **แอมพลิจูด (Amplitude, y₀):** การกระจัดสูงสุดจากแนวสมดุล ระวัง: ระยะจากสันถึงท้องคือ `2y₀`\n- **ความยาวคลื่น (Wavelength, λ):** ระยะตามแนวคลื่นระหว่างจุดที่ "ตรงกัน" สองจุดที่อยู่ติดกัน เช่น สันถึงสันถัดไป หรือท้องถึงท้องถัดไป\n\nในเวลาหนึ่งคาบ T สันคลื่นเคลื่อนที่ไปได้หนึ่งความยาวคลื่นพอดี จาก `s = vt` จึงได้ `λ = vT = v/f` หรือ **`v = fλ`** สมการนี้ใช้ได้กับ **คลื่นทุกชนิด** ทั้งคลื่นในเชือก เสียง และแสง\n\n**อ่านกราฟคลื่น:** กราฟ y กับ x (ภาพถ่ายคลื่นขณะหนึ่ง) ให้ λ จากระยะที่รูปซ้ำ และ y₀ จากความสูงของสันจากแกนกลาง ถ้าโจทย์บอกระยะจากสันแรกถึงสันที่ n ให้หารด้วยจำนวนช่วง (n − 1) ไม่ใช่ n',
        en: '- **Period (T):** the time for one point of the medium to go through one full cycle, e.g. from its top position down to the bottom and back to the top. Seconds per cycle.\n- **Frequency (f):** cycles per second, `f = 1/T`, in hertz (Hz = s⁻¹). The period and frequency of a wave are **always those of its source**.\n- **Crests** are the top points, **troughs** the bottom points; they move along at the wave speed v.\n- **Amplitude (y₀):** the maximum displacement from equilibrium. Careful: crest to trough is `2y₀`.\n- **Wavelength (λ):** the distance along the wave between neighbouring "matching" points: crest to next crest, or trough to next trough.\n\nIn one period T a crest moves exactly one wavelength. From `s = vt`, `λ = vT = v/f`, or **`v = fλ`**. This holds for **every kind of wave**: strings, sound and light.\n\n**Reading a wave graph:** on a y-against-x graph (a snapshot of the wave), λ is the repeat distance and y₀ is the crest height above the centre line. If a question gives the distance from the first crest to the n-th crest, divide by the number of gaps (n − 1), not by n.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'คาบ ความถี่ และสมการคลื่น', en: 'Period, frequency and the wave equation' },
      expr: 'f = 1/T      λ = vT = v/f      v = f λ',
      vars: [
        { sym: 'T', meaning: { th: 'คาบ (s)', en: 'period (s)' } },
        { sym: 'f', meaning: { th: 'ความถี่ (Hz = s⁻¹)', en: 'frequency (Hz = s⁻¹)' } },
        { sym: 'λ', meaning: { th: 'ความยาวคลื่น (m)', en: 'wavelength (m)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วคลื่น (m/s) ใช้ได้กับคลื่นทุกชนิด', en: 'wave speed (m/s); true for every wave' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-wave',
      params: { f: 2, lambda: 2 },
      caption: {
        th: 'จุดส้มคือสันคลื่นที่วิ่งด้วยอัตราเร็ว v ส่วนจุดแดงอยู่ที่เดิมแค่ขึ้นลง: คลื่นพาพลังงานไป ตัวกลางไม่ได้ไปด้วย ลองเพิ่ม f โดยคง λ ไว้ คลื่นจะวิ่งเร็วขึ้นตาม `v = fλ`',
        en: 'The orange dot is a crest moving at v; the red dot stays put and only bobs: the wave travels, the medium does not. Raise f at fixed λ and the wave runs faster, as `v = fλ` says.',
      },
    },

    { kind: 'heading', text: { th: '3. การสั่นตรงเฟส (In-phase vibrations)', en: '3. In-phase vibrations' } },
    {
      kind: 'text',
      body: {
        th: 'สองจุดบนคลื่น **สั่นตรงเฟส (in phase)** ถ้าขยับไปทางเดียวกันพร้อมกันตลอด ขึ้นพร้อมกัน ลงพร้อมกัน ซึ่งเกิดเมื่อสองจุดนั้นห่างกัน **เป็นจำนวนเต็มเท่าของความยาวคลื่น** (λ, 2λ, 3λ, …) เช่น สันคลื่นสองสันที่อยู่ติดกัน\n\nถ้าห่างกัน **ครึ่งความยาวคลื่น** (หรือ λ/2, 3λ/2, 5λ/2, …) สองจุดจะเคลื่อนที่สวนทางกันตลอด จุดหนึ่งอยู่ที่สันขณะอีกจุดอยู่ที่ท้อง เรียกว่า **ต่างเฟส 180° (out of phase)** หรือต่างกันครึ่งรอบ\n\nระยะอื่น ๆ ให้ความต่างเฟสเป็นสัดส่วน: ระยะ d ให้ความต่างเฟส `360° × d/λ` เช่น ห่าง λ/4 ต่างเฟส 90°',
        en: 'Two points on a wave vibrate **in phase** when they move the same way at the same time, up together and down together. That happens when they are **a whole number of wavelengths apart** (λ, 2λ, 3λ, …), like two neighbouring crests.\n\nPoints **half a wavelength apart** (or λ/2, 3λ/2, 5λ/2, …) always move opposite ways: one is at a crest while the other is at a trough. They are **180° out of phase**, half a cycle apart.\n\nOther distances give a proportional phase gap: a separation d gives `360° × d/λ`, so λ/4 apart means 90°.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เงื่อนไขเฟสจากระยะห่าง', en: 'Phase from separation' },
      expr: 'in phase: d = nλ      180° out of phase: d = (n + ½)λ      phase gap = 360° × d/λ',
      vars: [
        { sym: 'd', meaning: { th: 'ระยะห่างของสองจุดตามแนวคลื่น (m)', en: 'distance between the two points along the wave (m)' } },
        { sym: 'n', meaning: { th: 'จำนวนเต็ม 0, 1, 2, …', en: 'a whole number 0, 1, 2, …' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pwv-phase',
      params: { d: 1 },
      caption: {
        th: 'เลื่อน d ไปที่ 1λ หรือ 2λ จุดแดงกับจุดส้มขึ้นลงพร้อมกัน ลองที่ 0.5λ หรือ 1.5λ จะสวนทางกันตลอด',
        en: 'Set d to 1λ or 2λ and the red and orange points rise and fall together; at 0.5λ or 1.5λ they always move opposite ways.',
      },
    },

    { kind: 'heading', text: { th: '4. อัตราเร็วของคลื่นตามขวางในเส้นเชือก (Speed of a transverse wave)', en: '4. The speed of a transverse wave on a string' } },
    {
      kind: 'text',
      body: {
        th: 'อัตราเร็วคลื่นในเชือกหรือเส้นลวดที่ขึงตึงขึ้นกับตัวกลางเท่านั้น: **แรงตึงมาก** เชือกดึงกลับเร็ว คลื่นจึงเร็ว **เชือกหนัก (μ มาก)** มีความเฉื่อยมาก คลื่นจึงช้า\n\n`v = √(F_T / μ)` โดย `μ = m/L` คือมวลต่อหน่วยความยาว (kg/m) ระวังแปลง g เป็น kg และ cm เป็น m ก่อนเสมอ ถ้าโจทย์ให้เป็นลวดกลม หา μ จากความหนาแน่น ρ: `μ = ρ × (พื้นที่หน้าตัด) = ρπr²`\n\nเรื่องสำคัญที่ใช้บ่อย:\n\n- **ความถี่ไม่เปลี่ยน** เมื่อคลื่นวิ่งเข้าบริเวณที่อัตราเร็วต่างไป (สันคลื่นไม่กองรวมกันที่ใดที่หนึ่ง จำนวนสันที่ผ่านทุกจุดต่อวินาทีต้องเท่ากัน) สิ่งที่เปลี่ยนคือ v และ λ ตาม `λ = v/f`\n- **เชือกห้อยในแนวดิ่ง:** แรงตึงที่จุดใดเท่ากับน้ำหนักของเชือกส่วนที่อยู่ **ใต้** จุดนั้น คลื่นจึงเร็วขึ้นเมื่อขึ้นไปด้านบน เชือกสม่ำเสมอที่ไม่มีของแขวน ที่ระยะ y เหนือปลายล่าง: `v = √(μgy/μ) = √(gy)`\n- **แขวนมวลผ่านรอก:** แรงตึง `F_T = mg`\n- **โจทย์ให้ "น้ำหนัก" ของเชือกเป็นนิวตัน:** แปลงเป็นมวลก่อน `m = W/g` จึงได้ `μ = W/(gL)`\n- **เวลาเดินทาง:** คลื่นวิ่งด้วยอัตราเร็วคงที่ เวลาไปถึงปลาย `t = L/v` ไปแล้วสะท้อนกลับ `t = 2L/v`\n- **สัดส่วน:** v ∝ √F_T เพิ่มแรงตึง 4 เท่า อัตราเร็วเพิ่ม 2 เท่า ลวดขนาดเท่ากันแต่ต่างวัสดุ (แรงตึงเท่ากัน): μ ∝ ρ จึง `v ∝ 1/√ρ`',
        en: 'The wave speed on a stretched string or wire depends only on the medium: **more tension** pulls the string back faster, so the wave is faster; **a heavier string (larger μ)** has more inertia, so the wave is slower.\n\n`v = √(F_T / μ)`, where `μ = m/L` is the mass per unit length (kg/m). Always convert g to kg and cm to m first. For a round wire, get μ from the density ρ: `μ = ρ × (cross-section area) = ρπr²`.\n\nPoints that come up often:\n\n- **Frequency does not change** when a wave runs into a region of different speed (crests cannot pile up anywhere, so as many must pass every point each second). What changes is v, and λ through `λ = v/f`.\n- **A rope hanging vertically:** the tension at a point equals the weight of the rope **below** that point, so the wave speeds up as it climbs. For a uniform rope with nothing hung on it, at height y above the lower end: `v = √(μgy/μ) = √(gy)`.\n- **A mass hung over a pulley:** tension `F_T = mg`.\n- **The rope\'s "weight" given in newtons:** turn it into mass first, `m = W/g`, so `μ = W/(gL)`.\n- **Travel time:** the wave moves at a steady speed, so reaching the far end takes `t = L/v`, and there and back `t = 2L/v`.\n- **Scaling:** v ∝ √F_T; four times the tension doubles the speed. Wires of the same size but different material (same tension): μ ∝ ρ, so `v ∝ 1/√ρ`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วคลื่นในเส้นเชือก', en: 'Wave speed on a stretched string' },
      expr: 'v = √(F_T / μ)      μ = m / L = ρπr²',
      vars: [
        { sym: 'F_T', meaning: { th: 'แรงตึงในเชือก (N)', en: 'tension in the string (N)' } },
        { sym: 'μ', meaning: { th: 'มวลต่อหน่วยความยาว (kg/m)', en: 'mass per unit length (kg/m)' } },
        { sym: 'ρ, r', meaning: { th: 'ความหนาแน่นของวัสดุ (kg/m³) และรัศมีลวด (m)', en: 'density of the material (kg/m³) and wire radius (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '5. คลื่นนิ่ง (Standing waves)', en: '5. Standing waves' } },
    {
      kind: 'text',
      body: {
        th: 'ที่ความถี่บางค่า ระบบ (เชือก ท่ออากาศ แท่งโลหะ) จะ **สั่นพ้อง (resonance)** คือรับพลังงานจากตัวขับที่สั่นด้วยความถี่นั้นได้อย่างมีประสิทธิภาพ แอมพลิจูดจึงโตมาก รูปแบบที่เห็นเรียกว่า **คลื่นนิ่ง** เกิดจากคลื่นสองขบวนที่วิ่งสวนกัน (คลื่นตกกระทบกับคลื่นสะท้อนจากปลาย) ซ้อนทับกัน รูปคลื่นไม่วิ่งไปไหน และ **ไม่ส่งพลังงานหรือโมเมนตัมไปตามเชือกสุทธิ** จึงบางทีไม่นับว่าเป็น "คลื่น" จริง\n\n- **บัพ (Node):** จุดที่อยู่นิ่งตลอด\n- **ปฏิบัพ (Antinode):** จุดที่สั่นแรงที่สุด\n- บัพถึงบัพถัดไป (หรือปฏิบัพถึงปฏิบัพ) ห่างกัน **λ/2** ช่วงระหว่างบัพสองบัพเรียกว่า **ลูป (segment)** ยาว λ/2\n- บัพถึงปฏิบัพที่ติดกันห่าง **λ/4**\n- จุดทุกจุดในลูปเดียวกันสั่นตรงเฟสกัน ลูปที่อยู่ติดกันสั่นสวนทางกัน',
        en: 'At certain frequencies a system (a string, an air column, a rod) **resonates**: it absorbs energy efficiently from a driver vibrating at that frequency, so the amplitude grows large. The pattern is a **standing wave**, made by two waves running in opposite directions (the outgoing wave and its reflection from the end) adding together. The pattern goes nowhere and **carries no net energy or momentum along the string**, which is why some say it is not really a "wave" at all.\n\n- **Node:** a point that stays still.\n- **Antinode:** a point of greatest motion.\n- Node to next node (or antinode to antinode) is **λ/2**. The stretch between two nodes is a **segment (loop)**, λ/2 long.\n- Node to the neighbouring antinode is **λ/4**.\n- All points in one loop move in phase; neighbouring loops move opposite ways.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ระยะในคลื่นนิ่ง', en: 'Distances in a standing wave' },
      expr: 'node → node = antinode → antinode = λ/2      node → antinode = λ/4',
      vars: [{ sym: 'λ', meaning: { th: 'ความยาวคลื่นของคลื่นที่วิ่งไปกลับซึ่งประกอบกันเป็นคลื่นนิ่ง', en: 'wavelength of the travelling waves that make up the standing wave' } }],
    },

    { kind: 'heading', text: { th: '6. เงื่อนไขการสั่นพ้อง (Conditions for resonance)', en: '6. Conditions for resonance' } },
    {
      kind: 'text',
      body: {
        th: 'เชือกจะสั่นพ้องได้ก็ต่อเมื่อ **ลูป (ยาว λ/2 แต่ละลูป) จำนวนเต็มลงพอดีกับความยาวเชือก** เพราะตำแหน่งบัพและปฏิบัพต้องสอดคล้องกับเงื่อนไขที่ปลาย ปลายที่ตรึงไว้ต้องเป็นบัพ เชือกยาว L ตรึงสองปลายจึงต้องมี `L = n(λ/2)` โดย n = 1, 2, 3, …\n\nแทน `λ = v/f` ได้ `fₙ = n·v/(2L) = n·f₁` ความถี่มูลฐาน `f₁ = v/2L` ลูปยิ่งสั้น ความถี่ยิ่งสูง\n\n**ชื่อเรียก (ระวังสับสน):**\n\n- n = 1 (1 ลูป): **ความถี่มูลฐาน (fundamental)** = ฮาร์มอนิกที่ 1\n- n = 2 (2 ลูป): **โอเวอร์โทนที่ 1** = ฮาร์มอนิกที่ 2\n- n = 3 (3 ลูป): **โอเวอร์โทนที่ 2** = ฮาร์มอนิกที่ 3 ฯลฯ\n\n**เทคนิคที่ออกบ่อย:**\n\n- รู้ความถี่เมื่อสั่น n ลูป หา f₁ = fₙ/n แล้วคูณจำนวนลูปใหม่\n- ความถี่สั่นพ้องสองค่าที่ **ติดกัน** (ไม่มีค่าอื่นคั่น) ต่างกันเท่ากับ f₁ พอดี: `fₙ₊₁ − fₙ = f₁`\n- กดนิ้วลงบนสายให้สั้นลง (v เท่าเดิม): `f ∝ 1/L` จึง `L₂/L₁ = f₁/f₂`\n- เปลี่ยนหลายอย่างพร้อมกัน: `f₁ = (1/2L)√(F_T/μ)` เช่น ความยาวครึ่งหนึ่ง f เพิ่ม 2 เท่า ลวดหนาขึ้น 2 เท่า (เส้นผ่านศูนย์กลาง) μ เพิ่ม 4 เท่า f ลดครึ่งหนึ่ง\n- ดีดสายตรงจุดใด จุดนั้นจะเป็นปฏิบัพ แตะเบา ๆ ตรงจุดใด จุดนั้นเป็นบัพ ดีดกลางสายจึงได้ความถี่มูลฐานเด่น อยากให้โอเวอร์โทนที่ 1 (2 ลูป) เด่น: ดีดที่ L/4 จากปลาย (ปฏิบัพ) แล้วแตะกลางสาย (บัพ) อยากให้โอเวอร์โทนที่ 2 (3 ลูป) เด่น: ดีดที่ L/6 แล้วแตะที่ L/3 จากปลายเดียวกัน',
        en: 'A string resonates only when **a whole number of loops (each λ/2) fits its length exactly**, because the nodes and antinodes must match the conditions at the ends: a fixed end must be a node. For a string of length L fixed at both ends, `L = n(λ/2)` with n = 1, 2, 3, …\n\nWith `λ = v/f` this gives `fₙ = n·v/(2L) = n·f₁`, fundamental `f₁ = v/2L`. Shorter loops mean higher frequency.\n\n**Names (easy to mix up):**\n\n- n = 1 (1 loop): the **fundamental** = 1st harmonic\n- n = 2 (2 loops): the **1st overtone** = 2nd harmonic\n- n = 3 (3 loops): the **2nd overtone** = 3rd harmonic, and so on\n\n**Favourite exam tricks:**\n\n- Given the frequency for n loops, find f₁ = fₙ/n, then multiply by the new number of loops.\n- Two **neighbouring** resonant frequencies (none in between) differ by exactly f₁: `fₙ₊₁ − fₙ = f₁`.\n- Pressing a finger to shorten a string (same v): `f ∝ 1/L`, so `L₂/L₁ = f₁/f₂`.\n- Several changes at once: `f₁ = (1/2L)√(F_T/μ)`. Half the length doubles f; a wire twice as thick (diameter) has 4 × μ, which halves f.\n- Where you pluck becomes an antinode; where you lightly touch becomes a node. Plucking at the middle brings out the fundamental. To bring out the 1st overtone (2 loops), pluck L/4 from one end (an antinode) and touch the middle (a node); for the 2nd overtone (3 loops), pluck at L/6 and touch at L/3 from the same end.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เชือกตรึงสองปลาย (และท่อเปิดสองปลาย)', en: 'String fixed at both ends (and pipe open at both ends)' },
      expr: 'L = n(λₙ/2)      fₙ = n·v/(2L) = n·f₁      n = 1, 2, 3, …',
      vars: [
        { sym: 'n', meaning: { th: 'จำนวนลูป = เลขฮาร์มอนิก', en: 'number of loops = harmonic number' } },
        { sym: 'f₁ = v/(2L)', meaning: { th: 'ความถี่มูลฐาน (Hz)', en: 'fundamental frequency (Hz)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วคลื่นในเชือก `√(F_T/μ)` (m/s)', en: 'wave speed on the string, `√(F_T/μ)` (m/s)' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pwv-standing',
      params: { kind: 0, m: 1, L: 0.6, v: 245 },
      caption: {
        th: 'เพิ่มโหมดทีละขั้น: บัพ (N) เพิ่มขึ้นทีละหนึ่ง ความถี่เพิ่มเป็น 2f₁, 3f₁, … ค่าเริ่มต้นตรงกับลวดในตัวอย่างข้อ 4',
        en: 'Step the mode up: one more node (N) each time and the frequency goes 2f₁, 3f₁, … The defaults match the wire in example 4.',
      },
    },

    { kind: 'heading', text: { th: '7. คลื่นตามยาว (คลื่นอัด) ในท่อและแท่ง (Longitudinal waves)', en: '7. Longitudinal (compressional) waves in pipes and rods' } },
    {
      kind: 'text',
      body: {
        th: 'คลื่นตามยาวเกิดเป็นการสั่นตามความยาวของลำอากาศในท่อ แท่งของแข็ง ฯลฯ ใช้หลักการคลื่นนิ่งแบบเดียวกัน แต่แผนภาพเป็นเพียง **แผนผังบอกตำแหน่งบัพและปฏิบัพ** (อนุภาคจริงสั่นตามแนวท่อ ไม่ได้ขึ้นลง)\n\n**กฎที่ปลาย:**\n\n- **ปลายปิดของท่อ** หรือ **จุดที่หนีบ (clamp) แท่ง** อากาศหรือเนื้อแท่งขยับไม่ได้ → **บัพ (N)**\n- **ปลายเปิดของท่อ** หรือ **ปลายอิสระของแท่ง** ขยับได้เต็มที่ → **ปฏิบัพ (A)**\n- ระยะ N ถึง A ที่ติดกัน = **λ/4**\n\n**ท่อปิดหนึ่งปลาย:** N ที่ปลายปิด A ที่ปลายเปิด ความยาวต้องเป็นจำนวน **คี่** เท่าของ λ/4: `L = n(λ/4)`, n = 1, 3, 5, … จึงได้ `fₙ = n·v/(4L)` **มีเฉพาะฮาร์มอนิกคี่** (f₁, 3f₁, 5f₁, …) โอเวอร์โทนที่ 1 = 3f₁ โอเวอร์โทนที่ 2 = 5f₁ ความยาวสั้นที่สุดที่สั่นพ้องคือ λ/4\n\n**ท่อเปิดสองปลาย:** A ทั้งสองปลาย สูตรเหมือนเชือก `fₙ = n·v/(2L)` ได้ทุกฮาร์มอนิก ท่อปิดที่มีความถี่มูลฐานเท่ากับท่อเปิดจะยาวเพียง **ครึ่งหนึ่ง** (`L_c = L_o/2`)\n\n**ท่อเรโซแนนซ์ (ปรับความยาวลำอากาศ):** ส้อมเสียงเดิม สั่นพ้องครั้งแรกที่ L = λ/4 ครั้งถัดไปที่ 3λ/4 ความยาวที่สั่นพ้องติดกันต่างกัน **λ/2**\n\n**แท่งโลหะ:** หนีบกลางแท่ง ปลายทั้งสองอิสระ (A–N–A) โหมดต่ำสุด `L = 2(λ/4) = λ/2` → `λ = 2L` แท่งที่ตกกระแทกพื้นก็ปลายอิสระทั้งสองเช่นกัน โหมดถัดไปที่จุดกลางยังเป็นบัพได้ (โอเวอร์โทนที่ 1 ของแท่งหนีบกลาง) คือ A–N–A–N–A–N–A: `L = 3(λ/2)` → `λ = 2L/3` ความถี่ `3f₁` บัพอยู่ที่ L/6, L/2 และ 5L/6 จึงหนีบที่ L/6 จากปลายใดปลายหนึ่งก็ได้เสียงเดียวกัน ถ้าหนีบที่จุดอื่น ให้วาง N ที่จุดหนีบ A ที่ปลายทั้งสอง แล้วหาลูปที่ยาวที่สุดที่ลงตัว เช่น หนีบที่ L/4 จากปลาย โหมดต่ำสุดคือ A–N–A–N–A ได้ `λ = L` อัตราเร็วคลื่นอัดในของแข็งสูงหลายพัน m/s',
        en: 'Longitudinal waves appear as lengthwise vibrations of air columns, solid rods and so on. The standing-wave rules are the same, but the diagrams are only **schematics showing where the nodes and antinodes are** (the real particles move along the pipe, not up and down).\n\n**End rules:**\n\n- **A closed end of a pipe** or **the clamp point of a rod**: the air or metal cannot move → **node (N)**.\n- **An open end of a pipe** or **a free end of a rod**: free to move → **antinode (A)**.\n- Neighbouring N to A = **λ/4**.\n\n**Pipe closed at one end:** N at the closed end, A at the open end, so the length must be an **odd** number of quarter wavelengths: `L = n(λ/4)`, n = 1, 3, 5, … giving `fₙ = n·v/(4L)`, **odd harmonics only** (f₁, 3f₁, 5f₁, …). The 1st overtone is 3f₁, the 2nd is 5f₁. The shortest resonating length is λ/4.\n\n**Pipe open at both ends:** A at both ends, the same formula as a string, `fₙ = n·v/(2L)`, every harmonic. A closed pipe with the same fundamental as an open pipe is only **half as long** (`L_c = L_o/2`).\n\n**Resonance tube (adjustable air column):** with the same tuning fork, the first resonance is at L = λ/4, the next at 3λ/4; neighbouring resonance lengths differ by **λ/2**.\n\n**Rods:** clamped at the middle with both ends free (A–N–A), the lowest mode has `L = 2(λ/4) = λ/2`, so `λ = 2L`. A rod bouncing off the floor also has two free ends. The next mode that still keeps a node at the middle (the 1st overtone of a centre-clamped rod) is A–N–A–N–A–N–A: `L = 3(λ/2)`, so `λ = 2L/3` and the frequency is `3f₁`; its nodes sit at L/6, L/2 and 5L/6, so clamping L/6 from either end gives the same tone. Clamped elsewhere, put N at the clamp and A at both ends and find the longest loops that fit: clamped L/4 from one end, the lowest mode is A–N–A–N–A, so `λ = L`. Compressional waves in solids run at several thousand m/s.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ท่อปิดหนึ่งปลาย (ฮาร์มอนิกคี่เท่านั้น)', en: 'Pipe closed at one end (odd harmonics only)' },
      expr: 'L = n(λₙ/4)      fₙ = n·v/(4L) = n·f₁      n = 1, 3, 5, …',
      vars: [
        { sym: 'f₁ = v/(4L)', meaning: { th: 'ความถี่มูลฐานของท่อปิด (Hz)', en: 'fundamental of the closed pipe (Hz)' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วเสียงในอากาศในท่อ (m/s)', en: 'speed of sound in the air in the pipe (m/s)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'แท่งหนีบกลาง ปลายอิสระ', en: 'Rod clamped at its middle, free ends' },
      expr: 'lowest: L = 2(λ/4)  →  λ = 2L,  f₁ = v/(2L)      {1st overtone:} L = 3(λ/2)  →  f = 3f₁',
      vars: [{ sym: 'v', meaning: { th: 'อัตราเร็วคลื่นอัดในแท่ง (m/s)', en: 'speed of compressional waves in the rod (m/s)' } }],
    },
    {
      kind: 'figure',
      id: 'pwv-standing',
      params: { kind: 1, m: 1, L: 0.85, v: 340 },
      caption: {
        th: 'ท่อปิดหนึ่งปลาย: เลื่อนโหมดดู ฮาร์มอนิกกระโดดเป็น 1, 3, 5, … เสมอ สลับเป็นท่อเปิดสองปลายแล้วเทียบ f₁ ที่ความยาวเดียวกัน (ท่อเปิดได้ f₁ สองเท่า)',
        en: 'Closed pipe: step the mode and the harmonic jumps 1, 3, 5, … Switch to an open pipe of the same length and compare f₁ (the open pipe gives twice as much).',
      },
    },
    {
      kind: 'figure',
      id: 'pwv-phase',
      params: { long: 1, d: 0.5 },
      caption: {
        th: 'คลื่นตามยาว: เส้นแต่ละเส้นคือชั้นอากาศที่สั่นซ้ายขวา ส่วนอัดและส่วนขยายห่างกัน λ/2 และวิ่งไปทางขวาด้วยอัตราเร็ว v',
        en: 'A longitudinal wave: each line is a layer of air shaking left and right. Compressions and rarefactions are λ/2 apart and run to the right at v.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q38',
      q: { th: 'คลื่นมีความเร็ว 10 m/s และความยาวคลื่น 2 m ความถี่เท่าใด', en: 'A wave has speed 10 m/s and wavelength 2 m. Find its frequency.' },
      choices: ['50 Hz', '5 Hz', '10 Hz', '20 Hz', NONE],
      answer: 1,
      steps: [
        { th: 'จาก `v = fλ` ได้ `f = v/λ = 10 / 2 = 5 Hz` ตอบ B', en: 'From `v = fλ`, `f = v/λ = 10 / 2 = 5 Hz`. Answer B.' },
        { th: '20 Hz คือคูณแทนหาร (v × λ) ส่วน 50 Hz และ 10 Hz ไม่ได้มาจากสูตรที่ถูก', en: '20 Hz multiplies instead of dividing (v × λ); 50 Hz and 10 Hz come from no valid formula.' },
      ],
      calc: { got: () => 10 / 2, want: 5 },
    },
    {
      kind: 'example',
      q: {
        th: 'วิทยุสื่อสารการบินใช้ความถี่ 118 MHz (ย่าน VHF) ความยาวคลื่นประมาณเท่าใด (c = 3.00 × 10⁸ m/s)',
        en: 'An airband radio transmits at 118 MHz (VHF). Roughly what is its wavelength? (c = 3.00 × 10⁸ m/s)',
      },
      choices: ['2.54 m', '0.39 m', '25.4 m', '254 m'],
      answer: 0,
      steps: [
        { th: 'คลื่นวิทยุก็ใช้ `v = fλ` โดย v = c: `λ = c/f = 3.00 × 10⁸ / (118 × 10⁶)`', en: 'Radio waves obey `v = fλ` too, with v = c: `λ = c/f = 3.00 × 10⁸ / (118 × 10⁶)`.' },
        { th: '`= 300/118 ≈ 2.54 m` ตอบ A ย่าน VHF คือ 30–300 MHz ความยาวคลื่น 1–10 m (25.4 m และ 254 m คือเลื่อนจุดทศนิยมจากการแปลง MHz ผิด, 0.39 m คือหารกลับด้าน f/c ไม่คิดเลขยกกำลัง)', en: '`= 300/118 ≈ 2.54 m`. Answer A. VHF is 30–300 MHz, wavelengths of 1–10 m. (25.4 m and 254 m slip the decimal point when converting MHz; 0.39 m divides upside down, f/c, ignoring the powers of ten.)' },
      ],
      calc: { got: () => 3e8 / 118e6, want: 2.54, tol: 0.01 },
    },
    {
      kind: 'example',
      q: {
        th: 'เชือกลากยาว 4.0 m มวล 0.20 kg ขึงตึงในแนวราบ ตัวสั่นความถี่ 25 Hz ทำให้เกิดคลื่นตามขวางความยาวคลื่น 0.80 m แรงตึงในเชือกเท่าใด',
        en: 'A 4.0 m tow rope of mass 0.20 kg is stretched horizontally. A 25 Hz vibrator sends transverse waves of wavelength 0.80 m along it. What is the tension in the rope?',
      },
      choices: ['400 N', '1.0 N', '48.8 N', '20 N', NONE],
      answer: 3,
      steps: [
        { th: 'อัตราเร็วคลื่น: `v = fλ = 25 Hz × 0.80 m = 20 m/s`', en: 'Wave speed: `v = fλ = 25 Hz × 0.80 m = 20 m/s`.' },
        { th: 'มวลต่อหน่วยความยาว: `μ = m/L = 0.20 kg / 4.0 m = 0.050 kg/m`', en: 'Mass per unit length: `μ = m/L = 0.20 kg / 4.0 m = 0.050 kg/m`.' },
        { th: 'จาก `v = √(F_T/μ)` ได้ `F_T = μv² = 0.050 × 20² = 20 N` ตอบ D', en: 'From `v = √(F_T/μ)`, `F_T = μv² = 0.050 × 20² = 20 N`. Answer D.' },
        { th: '400 N คือ v² ลืมคูณ μ, 1.0 N คือ μv ลืมยกกำลังสอง, 48.8 N คือคิด v = f/λ = 31.25 m/s ผิด', en: '400 N is v² without μ; 1.0 N is μv without squaring; 48.8 N uses v = f/λ = 31.25 m/s by mistake.' },
      ],
      calc: { got: () => (0.2 / 4.0) * (25 * 0.8) ** 2, want: 20, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ลวดยาว 0.60 m ตรึงสองปลาย มวล 1.5 g แรงตึง 150 N ความถี่ของโอเวอร์โทนที่ 2 (second overtone) เท่าใด',
        en: 'A 0.60 m wire fixed at both ends has mass 1.5 g and tension 150 N. What is the frequency of its second overtone?',
      },
      choices: ['204 Hz', '408 Hz', '612 Hz', '816 Hz', NONE],
      answer: 2,
      steps: [
        { th: '`μ = 1.5 × 10⁻³ kg / 0.60 m = 2.5 × 10⁻³ kg/m` แล้ว `v = √(150 / 2.5 × 10⁻³) = √60,000 ≈ 244.9 m/s`', en: '`μ = 1.5 × 10⁻³ kg / 0.60 m = 2.5 × 10⁻³ kg/m`, so `v = √(150 / 2.5 × 10⁻³) = √60,000 ≈ 244.9 m/s`.' },
        { th: 'ความถี่มูลฐาน (1 ลูป, λ = 2L = 1.20 m): `f₁ = v/2L = 244.9/1.20 ≈ 204.1 Hz`', en: 'Fundamental (1 loop, λ = 2L = 1.20 m): `f₁ = v/2L = 244.9/1.20 ≈ 204.1 Hz`.' },
        { th: 'โอเวอร์โทนที่ 2 = ฮาร์มอนิกที่ 3 (3 ลูป): `f₃ = 3f₁ ≈ 612 Hz` ตอบ C', en: 'The 2nd overtone is the 3rd harmonic (3 loops): `f₃ = 3f₁ ≈ 612 Hz`. Answer C.' },
        { th: '204 Hz คือความถี่มูลฐาน, 408 Hz คือนึกว่าโอเวอร์โทนที่ 2 = 2f₁, 816 Hz คือ 4f₁ (โอเวอร์โทนที่ 3)', en: '204 Hz is the fundamental; 408 Hz takes the 2nd overtone as 2f₁; 816 Hz is 4f₁ (the 3rd overtone).' },
      ],
      calc: { got: () => (3 * Math.sqrt(150 / (1.5e-3 / 0.6))) / (2 * 0.6), want: 612, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ท่อยาว 0.85 m ปิดหนึ่งปลาย อัตราเร็วเสียง 340 m/s ความถี่สั่นพ้องค่าถัดไปที่สูงกว่าความถี่มูลฐานเท่าใด',
        en: 'A 0.85 m pipe is closed at one end; the speed of sound is 340 m/s. What is the next resonant frequency above the fundamental?',
      },
      choices: ['200 Hz', '100 Hz', '400 Hz', '600 Hz', NONE],
      answer: 4,
      steps: [
        { th: 'ท่อปิด: `f₁ = v/4L = 340 / (4 × 0.85) = 340/3.4 = 100 Hz`', en: 'Closed pipe: `f₁ = v/4L = 340 / (4 × 0.85) = 340/3.4 = 100 Hz`.' },
        { th: 'ท่อปิดมีเฉพาะฮาร์มอนิกคี่ ค่าถัดไปคือ `3f₁ = 300 Hz` ซึ่งไม่มีในตัวเลือก ตอบ E (ไม่มีข้อใดถูก)', en: 'A closed pipe has odd harmonics only, so the next one is `3f₁ = 300 Hz`, which is not listed. Answer E (none of the above).' },
        { th: '200 Hz คือคิดว่ามีฮาร์มอนิกคู่ (2f₁), 100 Hz คือความถี่มูลฐานเอง, 400 Hz และ 600 Hz คือใช้สูตรท่อเปิด f₁ = v/(2L) = 200 Hz แล้วคูณ 2 และ 3', en: '200 Hz assumes even harmonics (2f₁); 100 Hz is the fundamental itself; 400 Hz and 600 Hz use the open-pipe f₁ = v/(2L) = 200 Hz times 2 and 3.' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'เมื่อคลื่นตามขวางวิ่งไปตามเชือกจากมือถึงปลายอีกด้าน สิ่งใดเดินทางจากต้นทางไปถึงปลายทาง', en: 'As a transverse wave runs along a rope from the hand to the far end, what travels from one end to the other?' },
      choices: [
        { th: 'อนุภาคของเชือก', en: 'The particles of the rope' },
        { th: 'มวลของเชือก', en: 'The mass of the rope' },
        { th: 'พลังงาน (และโมเมนตัม)', en: 'Energy (and momentum)' },
        { th: 'ไม่มีอะไรเดินทางเลย', en: 'Nothing travels at all' },
      ],
      answer: 2,
      why: { th: 'คลื่นพาพลังงานและโมเมนตัมไป อนุภาคเชือกแค่สั่นขึ้นลงรอบตำแหน่งเดิม ไม่ได้เคลื่อนไปกับคลื่น', en: 'A wave carries energy and momentum; the rope particles only bob up and down about their own positions and do not travel with the wave.' },
    },
    {
      kind: 'check',
      q: { th: 'คลื่นในน้ำมีระยะจากสันถึงท้อง 6.0 cm และระยะจากสันหนึ่งถึงสันที่สามถัดจากมัน 1.5 m แอมพลิจูดและความยาวคลื่นเป็นเท่าใด', en: 'A water wave measures 6.0 cm from crest to trough, and 1.5 m from one crest to the third crest after it. What are its amplitude and wavelength?' },
      choices: ['3.0 cm, 0.50 m', '6.0 cm, 0.50 m', '3.0 cm, 0.75 m', '6.0 cm, 1.5 m'],
      answer: 0,
      why: {
        th: 'แอมพลิจูดคือครึ่งหนึ่งของสันถึงท้อง: `6.0/2 = 3.0 cm` สันที่สามถัดไปอยู่ห่าง 3 ความยาวคลื่น: `λ = 1.5/3 = 0.50 m` (6.0 cm ใช้สันถึงท้องเป็นแอมพลิจูด, 0.75 m นับเป็น 2 ช่วง)',
        en: 'Amplitude is half of crest-to-trough: `6.0/2 = 3.0 cm`. The third crest after it is 3 wavelengths away: `λ = 1.5/3 = 0.50 m`. (6.0 cm takes crest-to-trough as the amplitude; 0.75 m counts only 2 gaps.)',
      },
    },
    {
      kind: 'check',
      q: { th: 'สองจุดบนคลื่นที่วิ่งไปตามเชือกอยู่ห่างกัน 1.5λ จุดทั้งสองสั่นอย่างไรเทียบกัน', en: 'Two points on a wave travelling along a string are 1.5λ apart. How do their vibrations compare?' },
      choices: [
        { th: 'ตรงเฟส (ขึ้นลงพร้อมกัน)', en: 'In phase (moving together)' },
        { th: 'ต่างเฟส 90°', en: '90° apart' },
        { th: 'ต่างเฟส 45°', en: '45° apart' },
        { th: 'ต่างเฟส 180° (สวนทางกันตลอด)', en: '180° out of phase (always opposite)' },
      ],
      answer: 3,
      why: { th: 'ความต่างเฟส `= 360° × 1.5 = 540° ≡ 180°` ห่างกันเป็นจำนวนคี่เท่าของ λ/2 จึงสวนทางกันตลอด', en: 'Phase gap `= 360° × 1.5 = 540° ≡ 180°`. An odd number of half-wavelengths apart means always opposite.' },
    },
    {
      kind: 'check',
      q: { th: 'เพิ่มแรงตึงในเส้นเชือกเส้นเดิมเป็น 4 เท่า อัตราเร็วคลื่นตามขวางเปลี่ยนเป็นกี่เท่า', en: 'The tension in the same string is made 4 times larger. By what factor does the transverse wave speed change?' },
      choices: [{ th: '4 เท่า', en: '× 4' }, { th: '2 เท่า', en: '× 2' }, { th: '√2 เท่า', en: '× √2' }, { th: '16 เท่า', en: '× 16' }],
      answer: 1,
      why: { th: '`v = √(F_T/μ)` จึง v ∝ √F_T: `√4 = 2` เท่า (4 เท่าคือลืมถอดราก, 16 เท่าคือยกกำลังสองแทนถอดราก, √2 คือถอดรากสองครั้ง)', en: '`v = √(F_T/μ)`, so v ∝ √F_T: `√4 = 2`. (× 4 forgets the root; × 16 squares instead of rooting; × √2 roots twice.)' },
    },
    {
      kind: 'check',
      q: { th: 'เชือกตรึงสองปลายสั่นพ้องที่ 360 Hz และ 450 Hz โดยไม่มีความถี่สั่นพ้องอื่นคั่นกลาง ความถี่มูลฐานเท่าใด', en: 'A string fixed at both ends resonates at 360 Hz and at 450 Hz, with no resonance in between. What is its fundamental frequency?' },
      choices: ['810 Hz', '45 Hz', '90 Hz', '180 Hz'],
      answer: 2,
      why: { th: '`fₙ = nf₁` และ `fₙ₊₁ = (n + 1)f₁` ลบกันได้ `f₁ = 450 − 360 = 90 Hz` (ตรวจ: 360 = 4 × 90, 450 = 5 × 90) 810 Hz คือบวกกัน, 45 Hz คือหารครึ่ง, 180 Hz คือสองเท่าของผลต่าง', en: '`fₙ = nf₁` and `fₙ₊₁ = (n + 1)f₁`; subtract: `f₁ = 450 − 360 = 90 Hz` (check: 360 = 4 × 90, 450 = 5 × 90). 810 Hz adds them; 45 Hz halves the gap; 180 Hz doubles it.' },
      calc: { got: () => 450 - 360, want: 90 },
    },
    {
      kind: 'check',
      q: { th: 'แท่งโลหะยาว 1.2 m หนีบตรงกลาง ปลายทั้งสองอิสระ อัตราเร็วคลื่นอัดในแท่ง 4,800 m/s ความถี่มูลฐานของการสั่นตามยาวเท่าใด', en: 'A 1.2 m metal rod is clamped at its middle with both ends free. Compressional waves travel at 4,800 m/s in it. What is its fundamental frequency of longitudinal vibration?' },
      choices: ['2.0 kHz', '1.0 kHz', '4.0 kHz', '6.0 kHz'],
      answer: 0,
      why: {
        th: 'จุดหนีบเป็นบัพ ปลายอิสระเป็นปฏิบัพ (A–N–A): `L = 2(λ/4)` → `λ = 2L = 2.4 m` แล้ว `f = v/λ = 4800/2.4 = 2000 Hz = 2.0 kHz` (1.0 kHz ใช้ λ = 4L แบบท่อปิด, 4.0 kHz ใช้ λ = L, 6.0 kHz คือโอเวอร์โทนที่ 1 = 3f₁)',
        en: 'The clamp is a node, the free ends antinodes (A–N–A): `L = 2(λ/4)`, so `λ = 2L = 2.4 m` and `f = v/λ = 4800/2.4 = 2000 Hz = 2.0 kHz`. (1.0 kHz uses λ = 4L like a closed pipe; 4.0 kHz uses λ = L; 6.0 kHz is the 1st overtone, 3f₁.)',
      },
      calc: { got: () => 4800 / (2 * 1.2) / 1000, want: 2 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- แอมพลิจูดวัดจากแนวกลางถึงสัน ไม่ใช่สันถึงท้อง\n- นับช่วงให้ถูก: สันแรกถึงสันที่ n มี (n − 1) ความยาวคลื่น\n- แปลงหน่วยก่อน: g → kg, cm → m, MHz → Hz\n- ความถี่เป็นของแหล่งกำเนิด เปลี่ยนตัวกลางแล้ว f ไม่เปลี่ยน มีแต่ v กับ λ ที่เปลี่ยน\n- "โอเวอร์โทนที่ k" ของเชือก/ท่อเปิด = ฮาร์มอนิกที่ k + 1 แต่ของท่อปิด = ฮาร์มอนิกที่ 2k + 1\n- วาดรูปทุกครั้ง: ใส่ N ที่ปลายตรึง/ปลายปิด/จุดหนีบ A ที่ปลายเปิด/ปลายอิสระ แล้วนับเป็น λ/4 จะไม่หลงสูตร\n- ความถี่สั่นพ้องสองค่าที่ติดกันต่างกัน f₁ (ท่อปิดต่างกัน 2f₁ เพราะข้ามฮาร์มอนิกคู่)',
        en: 'Where people slip in this chapter:\n\n- Amplitude is centre line to crest, not crest to trough.\n- Count gaps: from the first crest to the n-th there are (n − 1) wavelengths.\n- Convert first: g → kg, cm → m, MHz → Hz.\n- Frequency belongs to the source: a new medium changes v and λ, never f.\n- The "k-th overtone" of a string or open pipe is harmonic k + 1, but of a closed pipe it is harmonic 2k + 1.\n- Always sketch: N at fixed ends, closed ends and clamps; A at open and free ends; then count quarter wavelengths and you will not lose the formula.\n- Neighbouring resonances differ by f₁ (by 2f₁ in a closed pipe, which skips the even harmonics).',
      },
    },
    { kind: 'see', to: 'tang/physics/springs', label: { th: 'ทบทวน: การเคลื่อนที่แบบฮาร์มอนิกอย่างง่าย (ต้นกำเนิดของคลื่น)', en: 'Review: simple harmonic motion (what drives a wave)' } },
    { kind: 'see', to: 'tang/physics/interference', label: { th: 'เชื่อมโยง: การแทรกสอดของแสง', en: 'Related: interference of light' } },
    { kind: 'see', to: 'tang/physics/sound', label: { th: 'ต่อด้วย: เสียง', en: 'Next up: sound' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ข้อใดเป็นคลื่นตามยาว', en: 'Which of these is a longitudinal wave?' },
      choices: [
        { th: 'แสงจากดวงอาทิตย์', en: 'Sunlight' },
        { th: 'คลื่นวิทยุ VHF', en: 'A VHF radio wave' },
        { th: 'คลื่นบนสายกีตาร์', en: 'A wave on a guitar string' },
        { th: 'เสียงในอากาศ', en: 'Sound in air' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'เสียงในอากาศเป็นคลื่นอัด อากาศสั่นไปมาในแนวเดียวกับทิศคลื่น แสงและคลื่นวิทยุเป็นคลื่นแม่เหล็กไฟฟ้า (ตามขวาง) คลื่นบนสายกีตาร์ก็ตามขวาง', en: 'Sound in air is a compressional wave: the air vibrates along the direction of travel. Light and radio are electromagnetic (transverse) waves, and a wave on a guitar string is transverse too.' },
      lesson: 'tang/physics/waves',
    },
    {
      id: 'q2',
      q: { th: 'คลื่นความถี่ 50 Hz มีคาบเท่าใด', en: 'What is the period of a 50 Hz wave?' },
      choices: ['0.020 s', '50 s', '0.20 s', '2.0 s', NONE],
      answer: 0,
      explain: { th: '`T = 1/f = 1/50 = 0.020 s` (50 s คือสับสน T กับ f, 0.20 s และ 2.0 s คือเลื่อนจุดทศนิยม)', en: '`T = 1/f = 1/50 = 0.020 s`. (50 s confuses T with f; 0.20 s and 2.0 s slip the decimal point.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => 1 / 50, want: 0.02 },
    },
    {
      id: 'q3',
      q: { th: 'เรดาร์ตรวจอากาศบนเครื่องบินทำงานที่ 9.3 GHz ความยาวคลื่นประมาณเท่าใด (c = 3.00 × 10⁸ m/s)', en: "An aircraft's weather radar works at 9.3 GHz. Roughly what is its wavelength? (c = 3.00 × 10⁸ m/s)" },
      choices: ['32 cm', '3.2 cm', '0.32 cm', '3.2 m', NONE],
      answer: 1,
      explain: { th: '`λ = c/f = 3.00 × 10⁸ / 9.3 × 10⁹ = 0.032 m = 3.2 cm` ตัวเลือกอื่นคือเลื่อนเลขยกกำลังของ GHz (10⁹) หรือการแปลง m → cm ผิด', en: '`λ = c/f = 3.00 × 10⁸ / 9.3 × 10⁹ = 0.032 m = 3.2 cm`. The others slip the power of ten for GHz (10⁹) or the m → cm conversion.' },
      lesson: 'tang/physics/waves',
      calc: { got: () => (3e8 / 9.3e9) * 100, want: 3.2, tol: 0.03 },
    },
    {
      id: 'q4',
      q: { th: 'ทุ่นลอยน้ำขึ้นลงครบ 12 รอบในหนึ่งนาที สันคลื่นห่างกัน 15 m คลื่นมีอัตราเร็วเท่าใด', en: 'A buoy bobs up and down 12 times a minute, and the wave crests are 15 m apart. How fast are the waves moving?' },
      choices: ['180 m/s', '1.25 m/s', '3.0 m/s', '75 m/s', NONE],
      answer: 2,
      explain: { th: '`f = 12 รอบ / 60 s = 0.20 Hz` แล้ว `v = fλ = 0.20 × 15 = 3.0 m/s` (180 คือลืมแปลงนาทีเป็นวินาที, 1.25 คือ 15/12, 75 คือ λ/f)', en: '`f = 12 cycles / 60 s = 0.20 Hz`, so `v = fλ = 0.20 × 15 = 3.0 m/s`. (180 forgets minutes → seconds; 1.25 is 15/12; 75 is λ/f.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => (12 / 60) * 15, want: 3, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'สองจุดบนคลื่นที่วิ่งไปจะสั่นตรงเฟสกันเมื่ออยู่ห่างกันเท่าใด', en: 'Two points on a travelling wave vibrate in phase when they are how far apart?' },
      choices: ['λ/4', 'λ/2', '3λ/2', '2λ', NONE],
      answer: 3,
      explain: { th: 'ตรงเฟสเมื่อห่างเป็นจำนวนเต็มเท่าของ λ: 2λ ใช้ได้ (λ/2 และ 3λ/2 ต่างเฟส 180°, λ/4 ต่างเฟส 90°)', en: 'In phase means a whole number of wavelengths apart: 2λ works. (λ/2 and 3λ/2 are 180° out of phase; λ/4 is 90°.)' },
      lesson: 'tang/physics/waves',
    },
    {
      id: 'q6',
      q: { th: 'ลวดยาว 1.0 m มวล 20 g ขึงด้วยแรงตึง 200 N คลื่นตามขวางในลวดมีอัตราเร็วเท่าใด', en: 'A 1.0 m wire of mass 20 g is stretched with a tension of 200 N. What is the speed of transverse waves on it?' },
      choices: ['10,000 m/s', '3.2 m/s', '2.0 m/s', '0.010 m/s', NONE],
      answer: 4,
      explain: {
        th: '`μ = 0.020 kg / 1.0 m = 0.020 kg/m` แล้ว `v = √(200/0.020) = √10,000 = 100 m/s` ไม่มีในตัวเลือก จึงตอบ E (10,000 ลืมถอดราก, 3.2 ใช้ μ เป็น g/m, 2.0 คูณ F × μ แทนหาร, 0.010 กลับเศษส่วน)',
        en: '`μ = 0.020 kg / 1.0 m = 0.020 kg/m`, so `v = √(200/0.020) = √10,000 = 100 m/s`, which is not listed: answer E. (10,000 forgets the root; 3.2 uses μ in g/m; 2.0 multiplies F × μ; 0.010 inverts the fraction.)',
      },
      lesson: 'tang/physics/waves',
    },
    {
      id: 'q7',
      q: { th: 'คลื่นวิ่งจากเชือกเบาเข้าสู่เชือกที่หนักกว่า (แรงตึงเท่ากัน) ปริมาณใดไม่เปลี่ยน', en: 'A wave passes from a light rope into a heavier rope under the same tension. Which quantity does not change?' },
      choices: [
        { th: 'ความถี่', en: 'The frequency' },
        { th: 'อัตราเร็วคลื่น', en: 'The wave speed' },
        { th: 'ความยาวคลื่น', en: 'The wavelength' },
        { th: 'ทั้งอัตราเร็วและความยาวคลื่น', en: 'Both the speed and the wavelength' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'ความถี่ถูกกำหนดโดยแหล่งกำเนิด และสันคลื่นไม่กองรวมที่รอยต่อ f จึงคงที่ เชือกหนัก μ มาก v = √(F/μ) ลดลง และ λ = v/f ลดลงด้วย', en: 'The source sets the frequency and crests cannot pile up at the joint, so f stays the same. In the heavier rope μ is larger, so v = √(F/μ) drops, and λ = v/f drops with it.' },
      lesson: 'tang/physics/waves',
    },
    {
      id: 'q8',
      q: {
        th: 'เชือกสม่ำเสมอยาว 12 m มวล 3.0 kg ห้อยลงในแนวดิ่งจากตะขอใต้เฮลิคอปเตอร์ (ไม่มีของแขวน) คลื่นตามขวางที่จุดสูง 3.0 m เหนือปลายล่างมีอัตราเร็วเท่าใด (g = 9.8 m/s²)',
        en: 'A uniform 12 m rope of mass 3.0 kg hangs vertically from a helicopter hook with nothing on its end. How fast does a transverse wave travel at a point 3.0 m above the lower end? (g = 9.8 m/s²)',
      },
      choices: ['10.8 m/s', '9.4 m/s', '5.4 m/s', '29.4 m/s', NONE],
      answer: 2,
      explain: {
        th: '`μ = 3.0/12 = 0.25 kg/m` แรงตึงที่จุดนั้น = น้ำหนักเชือก 3.0 m ด้านล่าง `= 0.25 × 3.0 × 9.8 = 7.35 N` จึง `v = √(7.35/0.25) = √29.4 ≈ 5.4 m/s` (= √(gy)) (10.8 ใช้น้ำหนักทั้งเส้น, 9.4 ใช้เชือก 9 m ด้านบน, 29.4 ลืมถอดราก)',
        en: '`μ = 3.0/12 = 0.25 kg/m`. The tension there equals the weight of the 3.0 m of rope below: `0.25 × 3.0 × 9.8 = 7.35 N`, so `v = √(7.35/0.25) = √29.4 ≈ 5.4 m/s` (= √(gy)). (10.8 uses the whole rope’s weight; 9.4 uses the 9 m above; 29.4 forgets the root.)',
      },
      lesson: 'tang/physics/waves',
      calc: { got: () => Math.sqrt((0.25 * 3.0 * g) / 0.25), want: 5.4, tol: 0.03 },
    },
    {
      id: 'q9',
      q: { th: 'ลวดเส้นหนึ่งมีความถี่มูลฐาน 300 Hz ถ้าใช้ลวดชนิดเดิมแต่ยาวเป็น 2 เท่า และแรงตึงเป็น 4 เท่า ความถี่มูลฐานใหม่เท่าใด', en: 'A wire has a fundamental of 300 Hz. The same kind of wire is used at twice the length and four times the tension. What is the new fundamental?' },
      choices: ['150 Hz', '300 Hz', '600 Hz', '1200 Hz', NONE],
      answer: 1,
      explain: {
        th: '`f₁ = (1/2L)√(F_T/μ)`: ยาว 2 เท่า → ×½ แรงตึง 4 เท่า → ×√4 = ×2 รวม `300 × ½ × 2 = 300 Hz` (150 คิดแค่ความยาว, 600 คิดแค่แรงตึง, 1200 ใช้แรงตึงโดยไม่ถอดรากและลืมความยาว)',
        en: '`f₁ = (1/2L)√(F_T/μ)`: twice the length → ×½; four times the tension → ×√4 = ×2. Together `300 × ½ × 2 = 300 Hz`. (150 counts only the length; 600 only the tension; 1200 uses the tension without the root and ignores the length.)',
      },
      lesson: 'tang/physics/waves',
      calc: { got: () => 300 * 0.5 * Math.sqrt(4), want: 300 },
    },
    {
      id: 'q10',
      q: { th: 'เชือกยาว 1.5 m ตรึงสองปลาย สั่นเป็น 3 ลูปเมื่อขับด้วยความถี่ 120 Hz อัตราเร็วคลื่นในเชือกเท่าใด', en: 'A 1.5 m string fixed at both ends vibrates in 3 loops when driven at 120 Hz. What is the wave speed on the string?' },
      choices: ['120 m/s', '60 m/s', '180 m/s', '360 m/s', NONE],
      answer: 0,
      explain: { th: '3 ลูป: `3(λ/2) = 1.5` → `λ = 1.0 m` แล้ว `v = fλ = 120 × 1.0 = 120 m/s` (60 ใช้ λ = L/3, 180 ใช้ λ = L, 360 ใช้ λ = 2L ของความถี่มูลฐาน)', en: '3 loops: `3(λ/2) = 1.5`, so `λ = 1.0 m` and `v = fλ = 120 × 1.0 = 120 m/s`. (60 uses λ = L/3; 180 uses λ = L; 360 uses the fundamental’s λ = 2L.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => 120 * ((2 * 1.5) / 3), want: 120 },
    },
    {
      id: 'q11',
      q: { th: 'เชือกสั่นเป็น 5 ลูปที่ความถี่ 400 Hz ต้องใช้ความถี่เท่าใดเชือกจึงจะสั่นเป็น 2 ลูป', en: 'A string vibrates in 5 loops at 400 Hz. At what frequency will it vibrate in 2 loops?' },
      choices: ['1000 Hz', '160 Hz', '80 Hz', '200 Hz', NONE],
      answer: 1,
      explain: { th: '`f₁ = 400/5 = 80 Hz` แล้ว `f₂ = 2 × 80 = 160 Hz` (1000 กลับสัดส่วน, 80 คือ f₁, 200 คือหาร 400 ด้วย 2)', en: '`f₁ = 400/5 = 80 Hz`, then `f₂ = 2 × 80 = 160 Hz`. (1000 inverts the ratio; 80 is f₁; 200 just halves 400.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => (400 / 5) * 2, want: 160 },
    },
    {
      id: 'q12',
      q: { th: 'ท่อปิดหนึ่งปลายที่สั้นที่สุดซึ่งสั่นพ้องกับเสียง 425 Hz ยาวเท่าใด (อัตราเร็วเสียง 340 m/s)', en: 'What is the shortest pipe closed at one end that resonates with a 425 Hz sound? (Speed of sound 340 m/s.)' },
      choices: ['0.40 m', '0.80 m', '0.60 m', '0.20 m', NONE],
      answer: 3,
      explain: { th: '`λ = v/f = 340/425 = 0.80 m` ท่อปิดสั้นสุด `L = λ/4 = 0.20 m` (0.40 m คือ λ/2 ของท่อเปิด, 0.80 m คือ λ, 0.60 m คือ 3λ/4 ซึ่งเป็นความยาวสั่นพ้องค่าถัดไป ไม่ใช่สั้นสุด)', en: '`λ = v/f = 340/425 = 0.80 m`; the shortest closed pipe is `L = λ/4 = 0.20 m`. (0.40 m is the open pipe’s λ/2; 0.80 m is λ; 0.60 m is 3λ/4, the next resonance length, not the shortest.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => 340 / 425 / 4, want: 0.2, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'ท่อปิดหนึ่งปลายยาว 0.50 m มีความถี่มูลฐานเท่ากับท่อเปิดสองปลายที่ยาวเท่าใด', en: 'A pipe closed at one end is 0.50 m long. An open pipe with the same fundamental frequency must be how long?' },
      choices: ['0.25 m', '0.50 m', '2.0 m', '0.125 m', NONE],
      answer: 4,
      explain: {
        th: 'ท่อปิด `f₁ = v/(4L_c)` ท่อเปิด `f₁ = v/(2L_o)` เท่ากันเมื่อ `L_o = 2L_c = 1.0 m` ไม่มีในตัวเลือก ตอบ E (0.25 m หารแทนคูณ, 0.50 m คิดว่ายาวเท่ากัน, 2.0 m คือ λ = 4L_c, 0.125 m หาร 4)',
        en: 'Closed `f₁ = v/(4L_c)`, open `f₁ = v/(2L_o)`; equal when `L_o = 2L_c = 1.0 m`, which is not listed: answer E. (0.25 m halves instead of doubling; 0.50 m assumes equal lengths; 2.0 m is λ = 4L_c; 0.125 m divides by 4.)',
      },
      lesson: 'tang/physics/waves',
    },
    {
      id: 'q14',
      q: { th: 'ท่อปิดหนึ่งปลายมีความถี่มูลฐาน 110 Hz ความถี่ใดต่อไปนี้ท่อนี้ **ไม่** สั่นพ้อง', en: 'A pipe closed at one end has a fundamental of 110 Hz. At which of these frequencies will it **not** resonate?' },
      choices: ['330 Hz', '550 Hz', '220 Hz', '770 Hz', NONE],
      answer: 2,
      explain: { th: 'ท่อปิดมีเฉพาะฮาร์มอนิกคี่: 110, 330, 550, 770 Hz, … ส่วน 220 Hz = 2f₁ เป็นฮาร์มอนิกคู่ จึงไม่เกิด', en: 'A closed pipe has odd harmonics only: 110, 330, 550, 770 Hz, … 220 Hz is 2f₁, an even harmonic, so it does not occur.' },
      lesson: 'tang/physics/waves',
      calc: { got: () => 2 * 110, want: 220 },
    },
    {
      id: 'q15',
      q: { th: 'ส้อมเสียง 500 Hz จ่อปากท่อเรโซแนนซ์ เมื่อค่อย ๆ เพิ่มความยาวลำอากาศ ได้ยินเสียงดังครั้งแรกที่ 17 cm และครั้งถัดไปที่ 51 cm อัตราเร็วเสียงเท่าใด', en: 'A 500 Hz tuning fork is held over a resonance tube. As the air column is lengthened, loud resonances occur first at 17 cm and next at 51 cm. What is the speed of sound?' },
      choices: ['340 m/s', '170 m/s', '1020 m/s', '255 m/s', NONE],
      answer: 0,
      explain: { th: 'ความยาวสั่นพ้องที่ติดกันต่างกัน λ/2: `λ/2 = 51 − 17 = 34 cm` → `λ = 0.68 m` (ตรงกับ 4 × 17 cm) `v = fλ = 500 × 0.68 = 340 m/s` (170 ใช้ 0.34 m เป็น λ, 1020 คิด 51 cm เป็น λ/4, 255 คิด 51 cm เป็น λ)', en: 'Neighbouring resonance lengths differ by λ/2: `λ/2 = 51 − 17 = 34 cm`, so `λ = 0.68 m` (matching 4 × 17 cm) and `v = fλ = 500 × 0.68 = 340 m/s`. (170 takes 0.34 m as λ; 1020 takes 51 cm as λ/4; 255 takes 51 cm as λ.)' },
      lesson: 'tang/physics/waves',
      calc: { got: () => 500 * 2 * (0.51 - 0.17), want: 340, tol: 1e-9 },
    },
    {
      id: 'q16',
      q: {
        th: 'สายเคเบิลยาว 40 m หนัก 98 N ขึงระหว่างเสาสองต้นด้วยแรงตึง 1,600 N ตีสายที่ปลายด้านหนึ่ง คลื่นตามขวางใช้เวลาเท่าใดจึงวิ่งไปถึงปลายอีกด้านแล้วสะท้อนกลับมา (g = 9.8 m/s²)',
        en: 'A 40 m cable weighing 98 N is stretched between two poles with a tension of 1,600 N. It is struck at one end. How long does the transverse pulse take to reach the other end and come back? (g = 9.8 m/s²)',
      },
      choices: ['0.50 s', '3.1 s', '1.0 s', '0.013 s', NONE],
      answer: 2,
      explain: {
        th: 'มวล `m = W/g = 98/9.8 = 10 kg` → `μ = 10/40 = 0.25 kg/m` → `v = √(1600/0.25) = √6,400 = 80 m/s` ไปกลับ `t = 2L/v = 80/80 = 1.0 s` (0.50 s คือเที่ยวเดียว, 3.1 s ใช้น้ำหนัก 98 N เป็นมวล ได้ μ = 2.45, 0.013 s ลืมถอดราก)',
        en: 'Mass `m = W/g = 98/9.8 = 10 kg` → `μ = 10/40 = 0.25 kg/m` → `v = √(1600/0.25) = √6,400 = 80 m/s`. There and back: `t = 2L/v = 80/80 = 1.0 s`. (0.50 s is one way only; 3.1 s uses the 98 N weight as a mass, μ = 2.45; 0.013 s forgets the root.)',
      },
      lesson: 'tang/physics/waves',
      calc: { got: () => (2 * 40) / Math.sqrt(1600 / (98 / g / 40)), want: 1.0, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 23 · Sound ──────────────────────────────────────────────────────────

const sound: Lesson = {
  id: 'sound',
  title: { th: 'เสียง', en: 'Sound' },
  summary: {
    th: 'เสียงเป็นคลื่นอัด ช่วงความถี่ที่ได้ยิน อัตราเร็วเสียงในแก๊ส ของเหลว ของแข็ง 331 m/s ที่ 0°C กับอุณหภูมิ ความเข้มเสียงและกฎกำลังสองผกผัน ความดัง ระดับความเข้มเสียง (dB) บีตส์ ปรากฏการณ์ดอปเพลอร์ เลขมัคและเสียงบูม และการแทรกสอดของเสียง',
    en: 'Sound as a compressional wave, the audible range, sound speed in gases, liquids and solids, 331 m/s at 0°C and temperature, intensity and the inverse-square law, loudness, intensity level in dB, beats, the Doppler effect, Mach number and the sonic boom, and interference of sound.',
  },
  minutes: 40,
  weight: { th: 'ข้อสอบ 2025: 1 ข้อ (Q26)', en: '2025 paper: 1 question (Q26)' },
  group: PHY.waves,
  ref: SCHAUM(23),
  covers: [
    'S23:sound-waves',
    'S23:equations-for-sound-speed',
    'S23:speed-of-sound-in-air',
    'S23:intensity',
    'S23:loudness',
    'S23:intensity-level',
    'S23:beats',
    'S23:doppler-effect',
    'S23:interference-effects',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Sound wave', th: 'คลื่นเสียง', note: { th: 'คลื่นอัด (ตามยาว) ต้องมีตัวกลาง', en: 'a compressional (longitudinal) wave; needs a medium' } },
        { en: 'Compression / rarefaction', th: 'ส่วนอัด / ส่วนขยาย' },
        { en: 'Audible range (20 Hz – 20 kHz)', th: 'ช่วงความถี่ที่หูได้ยิน' },
        { en: 'Ultrasonic / infrasonic', th: 'อัลตราโซนิก (> 20 kHz) / อินฟราโซนิก (< 20 Hz)' },
        { en: 'Echo', th: 'เสียงสะท้อน' },
        { en: 'Ratio of specific heats (γ = c_p/c_v)', th: 'อัตราส่วนความจุความร้อนจำเพาะ', note: { th: '≈ 1.67 แก๊สอะตอมเดี่ยว, ≈ 1.40 แก๊สอะตอมคู่ (รวมอากาศ)', en: '≈ 1.67 monatomic, ≈ 1.40 diatomic (including air)' } },
        { en: "Young's modulus (Y) / bulk modulus (B)", th: 'มอดุลัสของยัง / มอดุลัสเชิงปริมาตร' },
        { en: 'Intensity (I, W/m²)', th: 'ความเข้มเสียง' },
        { en: 'Loudness', th: 'ความดัง (การรับรู้ของหู)' },
        { en: 'Intensity (loudness) level (β, dB)', th: 'ระดับความเข้มเสียง หน่วยเดซิเบล' },
        { en: 'Threshold of hearing (I₀ = 10⁻¹² W/m²)', th: 'ความเข้มเสียงต่ำสุดที่ได้ยิน' },
        { en: 'Beats', th: 'บีตส์ (เสียงดังค่อยสลับ)' },
        { en: 'Doppler effect', th: 'ปรากฏการณ์ดอปเพลอร์', note: { th: 'แหล่งกำเนิดเข้าใกล้ เสียงสูงขึ้น', en: 'a source coming closer sounds higher' } },
        { en: 'Mach number', th: 'เลขมัค', note: { th: 'อัตราเร็ววัตถุ ÷ อัตราเร็วเสียงที่ตรงนั้น', en: 'object speed ÷ local speed of sound' } },
        { en: 'Shock wave / sonic boom', th: 'คลื่นกระแทก / เสียงบูม' },
        { en: 'Constructive / destructive interference', th: 'การแทรกสอดแบบเสริม / แบบหักล้าง' },
        { en: 'Path difference', th: 'ผลต่างระยะทาง' },
      ],
    },

    { kind: 'heading', text: { th: '1. คลื่นเสียง (Sound waves)', en: '1. Sound waves' } },
    {
      kind: 'text',
      body: {
        th: '**เสียง** คือคลื่นอัด (คลื่นตามยาว) ในตัวกลางที่เป็นสสาร เช่น อากาศ น้ำ เหล็ก เมื่อส่วนอัดและส่วนขยายมากระทบแก้วหู จะเกิดความรู้สึกว่า "ได้ยิน" ก็ต่อเมื่อความถี่อยู่ราว **20 Hz ถึง 20,000 Hz**\n\n- ความถี่ **สูงกว่า 20 kHz** เรียก **อัลตราโซนิก (ultrasonic)** เช่น ค้างคาว อัลตราซาวด์ทางการแพทย์\n- ความถี่ **ต่ำกว่า 20 Hz** เรียก **อินฟราโซนิก (infrasonic)** เช่น คลื่นจากแผ่นดินไหว พายุ\n- เสียงเป็นคลื่นกล **ต้องมีตัวกลาง** เดินทางในสุญญากาศไม่ได้ (ต่างจากแสงและคลื่นวิทยุ)\n\n**โจทย์ระยะทาง–เวลา:** เสียงเดินทางด้วยอัตราเร็วคงที่ จึงใช้ `s = vt` ได้เลย\n\n- **เสียงสะท้อน (echo):** เสียงไปและกลับ ระยะถึงสิ่งสะท้อน `d = vt/2`\n- **ฟ้าแลบ–ฟ้าร้อง:** แสงมาถึงแทบทันที (3 × 10⁸ m/s) เวลาที่นับได้จึงเป็นเวลาที่เสียงใช้ เสียงเดินทางราว 1 km ทุก 3 วินาที (v ≈ 333 m/s ≈ ⅓ km/s) จึงได้กฎ "นับวินาทีแล้วหาร 3 = ระยะเป็น km"\n- **สองช่วงต่อกัน:** เช่น ยิงกระสุนไปเป้าแล้วได้ยินเสียงกระทบเป้า เวลาที่จับได้ = เวลากระสุนบินไป + เวลาเสียงเดินทางกลับ หาเวลาของเสียง `d/v` ก่อน แล้วลบออก\n\n**จานไซเรน (siren disk):** จานมีรู N รู หมุน n รอบต่อวินาที เป่าลมผ่านรู ลมพุ่งเป็นจังหวะ N·n ครั้งต่อวินาที ความถี่เสียง `f = N·n` (แปลง rpm เป็นรอบต่อวินาทีด้วยการหาร 60) แล้วหา λ จาก `λ = v/f`',
        en: '**Sound** is a compressional (longitudinal) wave in a material medium such as air, water or steel. When its compressions and rarefactions strike the eardrum we hear it, provided the frequency is roughly **20 Hz to 20,000 Hz**.\n\n- Above **20 kHz** is **ultrasonic** (bats, medical ultrasound).\n- Below **20 Hz** is **infrasonic** (earthquakes, storms).\n- Sound is a mechanical wave and **needs a medium**; it cannot cross a vacuum (unlike light and radio).\n\n**Distance–time questions:** sound moves at a steady speed, so `s = vt` applies directly.\n\n- **Echo:** the sound goes there and back, so the distance to the reflector is `d = vt/2`.\n- **Lightning and thunder:** the light arrives almost instantly (3 × 10⁸ m/s), so the delay is the sound’s travel time. Sound covers about 1 km every 3 s (v ≈ 333 m/s ≈ ⅓ km/s), hence the rule "count the seconds, divide by 3, get km".\n- **Two legs in a row:** e.g. a shell fired at a target, then the sound of the hit coming back. The time measured = the shell’s flight time + the sound’s return time; find the sound’s part `d/v` first and subtract it.\n\n**Siren disk:** a disk with N holes spinning at n revolutions per second, with air blown through the holes, makes N·n puffs per second, so the tone has `f = N·n` (divide rpm by 60 to get rev/s); then `λ = v/f`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ระยะทางกับเวลาของเสียง', en: 'Sound distance and time' },
      expr: 's = v t      echo: d = v t / 2      siren disk: f = N · n',
      vars: [
        { sym: 'N, n', meaning: { th: 'จำนวนรูบนจาน และจำนวนรอบต่อวินาที (rev/s)', en: 'number of holes in the disk, and revolutions per second' } },
        { sym: 'v', meaning: { th: 'อัตราเร็วเสียง (m/s)', en: 'speed of sound (m/s)' } },
        { sym: 't', meaning: { th: 'เวลาเดินทาง (s) สำหรับเสียงสะท้อนคือเวลาไปกลับ', en: 'travel time (s); for an echo, the round trip' } },
      ],
    },

    { kind: 'heading', text: { th: '2. สมการอัตราเร็วเสียง (Equations for sound speed)', en: '2. Equations for sound speed' } },
    {
      kind: 'text',
      body: {
        th: 'อัตราเร็วเสียงขึ้นกับ "ความแข็ง" ของตัวกลาง (ดันกลับแรงแค่ไหนเมื่อถูกอัด) หารด้วย "ความเฉื่อย" (ความหนาแน่น)\n\n**แก๊สอุดมคติ:** `v = √(γRT/M)` โดย T เป็น **เคลวิน** M เป็นมวลโมเลกุล (มวลต่อโมล) และ γ = c_p/c_v ≈ **1.67** สำหรับแก๊สอะตอมเดี่ยว (He, Ne, Ar) ≈ **1.40** สำหรับแก๊สอะตอมคู่ (N₂, O₂, H₂ และอากาศ) ใช้ R = 8.314 J/(mol·K) คู่กับ M เป็น kg/mol (เช่น He = 0.004 kg/mol, อากาศ ≈ 0.029 kg/mol) หรือ R = 8314 J/(kmol·K) คู่กับ M เป็น kg/kmol ได้ผลเท่ากัน\n\nจากกฎแก๊ส `PV = (m/M)RT` ได้ `RT/M = P/ρ` จึงเขียนได้อีกแบบ `v = √(γP/ρ)` ใช้เมื่อโจทย์ให้ความดันและความหนาแน่น\n\n- แก๊สเบา (M น้อย) เสียงเร็ว: ไฮโดรเจนเร็วกว่าอากาศเกือบ 4 เท่า ฮีเลียมราว 1 km/s\n- เทียบสองแก๊สที่ γ เท่ากันและความดันเท่ากัน: `v₂/v₁ = √(ρ₁/ρ₂) = √(M₁/M₂)` เช่น ถ้าโจทย์ให้ความถ่วงจำเพาะ (specific gravity) ของแก๊สเทียบอากาศ s ได้ `v_{แก๊ส} = v_{อากาศ}/√s`\n- ร้อนขึ้น (T มาก) เสียงเร็วขึ้น\n- ย้อนกลับได้: รู้ v, γ, T หามวลโมเลกุล `M = γRT/v²` ระบุชนิดแก๊สได้\n\n**ของแข็งและของเหลว:** `v = √(มอดุลัส/ความหนาแน่น)` แท่งของแข็งใช้ **มอดุลัสของยัง Y** ของเหลวใช้ **มอดุลัสเชิงปริมาตร B** (เช่น น้ำ B ≈ 2.2 × 10⁹ Pa ได้ราว 1.5 km/s) ลำดับโดยทั่วไป: อากาศ (~340 m/s) < น้ำ (~1,500 m/s) < เหล็ก (~5,000 m/s) ถ้าโจทย์ให้ความถี่สั่นพ้องของแท่ง ให้หา v จากบทที่แล้วก่อน แล้ว `Y = ρv²` เมื่อได้ Y แล้วยังใช้ต่อกับเรื่องสภาพยืดหยุ่นได้ เช่น แท่งถูกดึงด้วยแรง F จะยืด `ΔL = FL/(AY)` ส่วนของเหลว หา B จากความดันที่เพิ่ม ÷ สัดส่วนปริมาตรที่ลด (`B = ΔP/(ΔV/V)`) ก่อน',
        en: 'The speed of sound depends on how "stiff" the medium is (how hard it pushes back when squeezed) divided by its "inertia" (its density).\n\n**Ideal gas:** `v = √(γRT/M)`, with T in **kelvin**, M the molar mass, and γ = c_p/c_v ≈ **1.67** for monatomic gases (He, Ne, Ar) and ≈ **1.40** for diatomic gases (N₂, O₂, H₂, and air). Use R = 8.314 J/(mol·K) with M in kg/mol (He = 0.004 kg/mol, air ≈ 0.029 kg/mol), or R = 8314 J/(kmol·K) with M in kg/kmol; the result is the same.\n\nFrom the gas law `PV = (m/M)RT`, `RT/M = P/ρ`, so another form is `v = √(γP/ρ)`, for when a question gives pressure and density.\n\n- Lighter gas (small M), faster sound: hydrogen is nearly 4 times faster than air, helium about 1 km/s.\n- Two gases with the same γ at the same pressure: `v₂/v₁ = √(ρ₁/ρ₂) = √(M₁/M₂)`. Given a gas’s specific gravity s relative to air, `v_gas = v_air/√s`.\n- Hotter gas (large T), faster sound.\n- It works backwards too: from v, γ and T, the molar mass `M = γRT/v²` identifies the gas.\n\n**Solids and liquids:** `v = √(modulus/density)`. A solid bar uses **Young’s modulus Y**; a liquid uses the **bulk modulus B** (water, B ≈ 2.2 × 10⁹ Pa, gives about 1.5 km/s). The usual order: air (~340 m/s) < water (~1,500 m/s) < steel (~5,000 m/s). If a question gives a rod’s resonant frequency, find v as in the last chapter, then `Y = ρv²`. Once you have Y it carries over to elasticity: a rod pulled by a force F stretches `ΔL = FL/(AY)`. For a liquid, get B first from the pressure rise ÷ the fractional volume drop (`B = ΔP/(ΔV/V)`).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วเสียงในแก๊สอุดมคติ', en: 'Speed of sound in an ideal gas' },
      expr: 'v = √(γRT / M) = √(γP / ρ)',
      vars: [
        { sym: 'γ', meaning: { th: 'c_p/c_v: 1.67 อะตอมเดี่ยว, 1.40 อะตอมคู่', en: 'c_p/c_v: 1.67 monatomic, 1.40 diatomic' } },
        { sym: 'R', meaning: { th: '8.314 J/(mol·K)', en: '8.314 J/(mol·K)' } },
        { sym: 'T', meaning: { th: 'อุณหภูมิสัมบูรณ์ (K) = °C + 273.15', en: 'absolute temperature (K) = °C + 273.15' } },
        { sym: 'M', meaning: { th: 'มวลโมเลกุล (kg/mol) เช่น อากาศ 0.029', en: 'molar mass (kg/mol), e.g. air 0.029' } },
        { sym: 'P, ρ', meaning: { th: 'ความดัน (Pa) และความหนาแน่น (kg/m³) ของแก๊ส', en: 'pressure (Pa) and density (kg/m³) of the gas' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วเสียงในของแข็ง (แท่ง) และของเหลว', en: 'Speed of sound in a solid bar and in a liquid' },
      expr: '{bar:} v = √(Y / ρ)      liquid: v = √(B / ρ)',
      vars: [
        { sym: 'Y', meaning: { th: 'มอดุลัสของยัง (N/m² = Pa)', en: "Young's modulus (N/m² = Pa)" } },
        { sym: 'B', meaning: { th: 'มอดุลัสเชิงปริมาตร (Pa) = ความดันที่เพิ่ม ÷ สัดส่วนปริมาตรที่ลด', en: 'bulk modulus (Pa) = pressure rise ÷ fractional volume decrease' } },
        { sym: 'ρ', meaning: { th: 'ความหนาแน่น (kg/m³) ห้ามใช้ g/cm³', en: 'density (kg/m³), never g/cm³' } },
      ],
    },

    { kind: 'heading', text: { th: '3. อัตราเร็วเสียงในอากาศ (Speed of sound in air)', en: '3. The speed of sound in air' } },
    {
      kind: 'text',
      body: {
        th: 'ที่ **0°C อัตราเร็วเสียงในอากาศ = 331 m/s** และเพิ่มขึ้นราว **0.6 m/s ทุก 1°C** (หนังสือ Schaum ใช้ 0.61) ใกล้ ๆ อุณหภูมิห้องจึงใช้ `v ≈ 331 + 0.6t` (t เป็น °C) เช่น 15°C ได้ราว 340 m/s ซึ่งเป็นค่ามาตรฐาน ISA ที่ระดับน้ำทะเล\n\nสูตรที่แม่นกว่ามาจาก `v ∝ √T`: `v₁/v₂ = √(T₁/T₂)` ต้องใช้ **เคลวิน** เท่านั้น\n\nอัตราเร็วเสียงในอากาศ **แทบไม่ขึ้นกับความดัน ความถี่ หรือความยาวคลื่น** เสียงทุกความถี่จึงมาถึงหูพร้อมกัน (ฟังดนตรีไกล ๆ ก็ยังเป็นเพลงเดิม) สิ่งที่สำคัญคืออุณหภูมิ\n\n**ผลที่ใช้บ่อย:**\n\n- ท่อออร์แกนยาวคงที่: λ ถูกกำหนดโดยความยาวท่อ ร้อนขึ้น v เพิ่ม ความถี่จึงสูงขึ้นตาม `f₂ = f₁(v₂/v₁)`\n- **ลม:** เสียงเดินทางด้วย v เทียบกับอากาศ ถ้าอากาศเคลื่อน (ลม w) อัตราเร็วเทียบพื้นคือ `v + w` เมื่อตามลม และ `v − w` เมื่อทวนลม การวัดอัตราเร็วเสียงจึงยิงสัญญาณจากสองฝั่งสวนกัน (ระยะ d เวลา t₁ และ t₂) แล้ว `v = ½(d/t₁ + d/t₂)` ผลของลมหักล้างกัน และ `w = ½(d/t₁ − d/t₂)` (ใช้ได้ไม่ว่าฝั่งไหนจะตามลม)\n- **การบิน:** ขึ้นสูง อากาศเย็นลง อัตราเร็วเสียงลดลง ที่ระดับเดินทาง (ราว −50°C) เหลือราว 300 m/s **เลขมัค (Mach number)** `M = v_{เครื่องบิน} / v_{เสียง}` จึงขึ้นกับอุณหภูมิ ไม่ใช่แค่ความเร็ว',
        en: 'At **0°C the speed of sound in air is 331 m/s**, and it rises about **0.6 m/s for each 1°C** (Schaum uses 0.61). Near room temperature `v ≈ 331 + 0.6t` (t in °C): 15°C gives about 340 m/s, the ISA sea-level value.\n\nThe more exact rule comes from `v ∝ √T`: `v₁/v₂ = √(T₁/T₂)`, in **kelvin** only.\n\nThe speed of sound in air **hardly depends on pressure, frequency or wavelength**, so every frequency reaches you together (distant music still sounds like the same tune). Temperature is what matters.\n\n**Results used often:**\n\n- An organ pipe of fixed length: λ is fixed by the pipe, so when it warms up v rises and the frequency rises with it, `f₂ = f₁(v₂/v₁)`.\n- **Wind:** sound moves at v relative to the air. If the air itself moves (wind w), the speed over the ground is `v + w` downwind and `v − w` upwind. So the speed of sound is measured by sending signals both ways over the same distance d (times t₁ and t₂): `v = ½(d/t₁ + d/t₂)`, where the wind cancels, and `w = ½(d/t₁ − d/t₂)` (whichever way the wind blows).\n- **Aviation:** air gets colder with altitude, so the speed of sound drops: about 300 m/s at cruise (around −50°C). The **Mach number** `M = v_aircraft / v_sound` therefore depends on temperature, not just on speed.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็วเสียงในอากาศกับอุณหภูมิ', en: 'Speed of sound in air and temperature' },
      expr: 'v ≈ 331 + 0.6t  (t in {°C})      v₁/v₂ = √(T₁/T₂)  (T in {K})      M = v_aircraft / v_sound',
      vars: [
        { sym: '331 m/s', meaning: { th: 'อัตราเร็วเสียงในอากาศที่ 0°C', en: 'speed of sound in air at 0°C' } },
        { sym: '0.6', meaning: { th: 'm/s ต่อ °C (ประมาณ ใช้ได้ดีใกล้อุณหภูมิห้อง; หนังสือใช้ 0.61)', en: 'm/s per °C (approximate, good near room temperature; the book uses 0.61)' } },
        { sym: 'M', meaning: { th: 'เลขมัค ไม่มีหน่วย', en: 'Mach number, no unit' } },
      ],
    },
    {
      kind: 'figure',
      id: 'phy-sound-temp',
      params: { temp: 15 },
      caption: {
        th: 'ทุก 1°C ที่เพิ่มขึ้น เสียงเร็วขึ้นราว 0.6 m/s ที่ 0°C คือ 331 m/s และที่ 15°C (ISA ระดับน้ำทะเล) ราว 340 m/s ลองเลื่อนไป −40°C ใกล้อุณหภูมิที่ระดับเดินทาง',
        en: 'Each extra 1°C adds about 0.6 m/s: 331 m/s at 0°C, about 340 m/s at 15°C (ISA sea level). Slide to −40°C, close to cruise-level air.',
      },
    },

    { kind: 'heading', text: { th: '4. ความเข้มเสียง (Intensity)', en: '4. Intensity' } },
    {
      kind: 'text',
      body: {
        th: '**ความเข้ม (I)** ของคลื่นคือพลังงานที่ผ่านพื้นที่หนึ่งตารางเมตรที่ตั้งฉากกับทิศคลื่นในหนึ่งวินาที คือกำลังเฉลี่ยต่อพื้นที่ `I = ΔE/(ΔA Δt) = P/A` หน่วย **W/m²**\n\nสำหรับคลื่นเสียงแอมพลิจูดการกระจัด a₀ (การขยับสูงสุดของโมเลกุล) ความถี่ f ในตัวกลางความหนาแน่น ρ ที่อัตราเร็ว v: `I = 2π²f²ρva₀²` ผลสำคัญคือ **I ∝ a₀²** และ **I ∝ f²** แอมพลิจูด 2 เท่า ความเข้ม 4 เท่า\n\n**แหล่งกำเนิดจุดที่แผ่เสียงเท่ากันทุกทิศ:** พลังงานกระจายออกบนผิวทรงกลมพื้นที่ 4πr² จึง `I = P/(4πr²)` นี่คือ **กฎกำลังสองผกผัน (inverse-square law)** ไกลเป็น 2 เท่า ความเข้มเหลือ ¼ ไกลเป็น 3 เท่า เหลือ ⅑ ย้อนกลับก็ได้: รู้ I ที่ระยะ r หากำลังของแหล่ง `P = I × 4πr²` จะเห็นว่าเสียงพากำลังน้อยมาก แหล่งที่ดัง 90 dB (I = 10⁻³ W/m²) ที่ระยะ 5 m ปล่อยกำลังเสียงเพียง `10⁻³ × 4π × 5² ≈ 0.3 W`\n\n**หาแอมพลิจูดจากความเข้ม:** จัดสูตรใหม่ `a₀ = (1/(πf))√(I/(2ρv))` (ใช้ ρ ของอากาศ ≈ 1.2–1.3 kg/m³) แอมพลิจูดของโมเลกุลอากาศเล็กมาก ระดับไมโครเมตรหรือเล็กกว่า',
        en: 'The **intensity (I)** of a wave is the energy passing each square metre perpendicular to the wave each second: the average power per area, `I = ΔE/(ΔA Δt) = P/A`, in **W/m²**.\n\nFor a sound wave of displacement amplitude a₀ (the largest movement of the molecules) and frequency f, in a medium of density ρ with speed v: `I = 2π²f²ρva₀²`. The key results: **I ∝ a₀²** and **I ∝ f²**; twice the amplitude gives four times the intensity.\n\n**A point source radiating equally in all directions** spreads its power over a sphere of area 4πr², so `I = P/(4πr²)`. This is the **inverse-square law**: twice as far, a quarter of the intensity; three times as far, a ninth. It works backwards too: knowing I at distance r, the source power is `P = I × 4πr²`, which shows how little power sound carries. A source giving 90 dB (I = 10⁻³ W/m²) at 5 m radiates only `10⁻³ × 4π × 5² ≈ 0.3 W`.\n\n**Amplitude from intensity:** rearrange to `a₀ = (1/(πf))√(I/(2ρv))` (air ρ ≈ 1.2–1.3 kg/m³). The air molecules’ amplitude is tiny, micrometres or less.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความเข้มเสียง', en: 'Sound intensity' },
      expr: 'I = P / A      I = 2π² f² ρ v a₀²      point source: I = P / (4πr²)',
      vars: [
        { sym: 'P', meaning: { th: 'กำลังเสียงเฉลี่ย (W)', en: 'average sound power (W)' } },
        { sym: 'a₀', meaning: { th: 'แอมพลิจูดการกระจัดของโมเลกุล (m)', en: 'displacement amplitude of the molecules (m)' } },
        { sym: 'ρ, v', meaning: { th: 'ความหนาแน่นตัวกลาง (kg/m³) และอัตราเร็วเสียง (m/s)', en: 'density of the medium (kg/m³) and speed of sound (m/s)' } },
        { sym: 'r', meaning: { th: 'ระยะจากแหล่งกำเนิดจุด (m)', en: 'distance from a point source (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '5. ความดัง (Loudness)', en: '5. Loudness' } },
    {
      kind: 'text',
      body: {
        th: '**ความดัง** คือการรับรู้ของมนุษย์ ไม่ใช่ปริมาณทางฟิสิกส์ตรง ๆ เสียงที่ความเข้มมากกว่าฟังดังกว่าก็จริง แต่ **ไม่เป็นเส้นตรง**: ความรู้สึกดังแปรตาม **ลอการิทึมของความเข้ม** โดยประมาณ ความเข้มเพิ่ม 10 เท่า ฟังดังขึ้นราว 2 เท่าเท่านั้น และความสัมพันธ์จริงซับซ้อน ต่างกันในแต่ละคนและแต่ละความถี่ (หูไวที่สุดราว 1–4 kHz) นี่คือเหตุผลที่ใช้สเกล log (เดซิเบล) ในหัวข้อถัดไป',
        en: '**Loudness** is a human perception, not a direct physical quantity. A more intense sound does sound louder, but **not in proportion**: the sensation goes roughly with the **logarithm of the intensity**. Ten times the intensity sounds only about twice as loud, and the true relation is complicated and differs between people and frequencies (the ear is most sensitive around 1–4 kHz). That is why a log scale, the decibel, is used next.',
      },
    },

    { kind: 'heading', text: { th: '6. ระดับความเข้มเสียง (Intensity level)', en: '6. Intensity level' } },
    {
      kind: 'text',
      body: {
        th: '**ระดับความเข้มเสียง (β)** เป็นสเกลที่ตั้งขึ้นให้ใกล้กับความรู้สึกของหู ศูนย์ของสเกลอยู่ที่ `I₀ = 1.00 × 10⁻¹² W/m²` (เสียงเบาที่สุดที่ได้ยินโดยประมาณ) แล้วนิยาม `β = 10 log(I/I₀)` หน่วย **เดซิเบล (dB)** ซึ่งไม่มีมิติ หูปกติแยกความต่างได้ราว 1 dB\n\n**กฎลัดที่ต้องจำ:**\n\n- ความเข้ม ×10 → **+10 dB**; ×100 → +20 dB; ×1000 → +30 dB\n- ความเข้ม ×2 → **+3 dB** (log 2 = 0.301)\n- ต่างกัน Δβ dB → อัตราส่วนความเข้ม `I₂/I₁ = 10^(Δβ/10)` เช่น ต่าง 7 dB → `10^0.7 ≈ 5.0` เท่า\n- ย้อนกลับ: `I = I₀ × 10^(β/10)` เช่น 65 dB → `10⁻¹² × 10^6.5 ≈ 3.2 × 10⁻⁶ W/m²`\n- ระยะ ×2 (แหล่งกำเนิดจุด) → I ÷ 4 → **−6 dB**\n\n**รวมแหล่งกำเนิดหลายแหล่ง: บวก "ความเข้ม" ไม่ใช่บวก dB** แปลงแต่ละแหล่งเป็น W/m² รวมกัน แล้วแปลงกลับ แหล่งที่เหมือนกัน N แหล่ง: `β_{รวม} = β₁ + 10 log N` เช่น เครื่องยนต์ 3 เครื่องที่ดังเครื่องละ 60 dB รวมได้ `60 + 10 log 3 = 64.8 dB` (ไม่ใช่ 180 dB และไม่ใช่ 60.5 dB ซึ่งเกิดจากลืมคูณ 10 หน้า log) ระวัง: หนังสือ Schaum ข้อ 23.15 พิมพ์คำตอบ 60.5 dB สำหรับโจทย์แบบนี้ ซึ่งผิด ค่าที่ถูกคือ 64.8 dB',
        en: 'The **intensity level (β)** is a scale built to follow the ear roughly. Its zero is `I₀ = 1.00 × 10⁻¹² W/m²` (about the faintest audible sound), and `β = 10 log(I/I₀)`, in **decibels (dB)**, a dimensionless unit. A normal ear can tell apart levels about 1 dB different.\n\n**Shortcuts to know:**\n\n- Intensity ×10 → **+10 dB**; ×100 → +20 dB; ×1000 → +30 dB.\n- Intensity ×2 → **+3 dB** (log 2 = 0.301).\n- A difference of Δβ dB means an intensity ratio `I₂/I₁ = 10^(Δβ/10)`: 7 dB → `10^0.7 ≈ 5.0` times.\n- Backwards: `I = I₀ × 10^(β/10)`: 65 dB → `10⁻¹² × 10^6.5 ≈ 3.2 × 10⁻⁶ W/m²`.\n- Distance ×2 (point source) → I ÷ 4 → **−6 dB**.\n\n**Combining sources: add the intensities, never the decibels.** Convert each to W/m², add, convert back. For N identical sources: `β_total = β₁ + 10 log N`. Three engines at 60 dB each give `60 + 10 log 3 = 64.8 dB` (not 180 dB, and not 60.5 dB, which comes from dropping the 10 in front of the log). Careful: Schaum’s problem 23.15 prints 60.5 dB for this kind of sum, which is wrong; the correct value is 64.8 dB.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ระดับความเข้มเสียง (เดซิเบล)', en: 'Intensity level (decibels)' },
      expr: 'β = 10 log(I / I₀)      I₀ = 1.00 × 10⁻¹² W/m²      β₂ − β₁ = 10 log(I₂ / I₁)',
      vars: [
        { sym: 'β', meaning: { th: 'ระดับความเข้มเสียง (dB)', en: 'intensity level (dB)' } },
        { sym: 'I₀', meaning: { th: 'ความเข้มอ้างอิง = 0 dB (เริ่มได้ยิน)', en: 'reference intensity = 0 dB (threshold of hearing)' } },
        { sym: 'log', meaning: { th: 'ลอการิทึมฐาน 10', en: 'base-10 logarithm' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'รวมแหล่งกำเนิดเสียง', en: 'Combining sources' },
      expr: 'I_total = I₁ + I₂ + …      N identical: β_total = β₁ + 10 log N',
    },
    {
      kind: 'table',
      caption: { th: 'ระดับเสียงโดยประมาณ (ค่าโดยประมาณ ใช้เพื่อเทียบลำดับ)', en: 'Typical sound levels (rough values, for a sense of scale)' },
      head: [{ th: 'แหล่งเสียง', en: 'Source' }, 'β (dB)', 'I (W/m²)'],
      rows: [
        [{ th: 'เริ่มได้ยิน', en: 'Threshold of hearing' }, '0', '10⁻¹²'],
        [{ th: 'เสียงกระซิบ', en: 'Whisper' }, '≈ 20', '10⁻¹⁰'],
        [{ th: 'คุยกันปกติ', en: 'Normal conversation' }, '≈ 60', '10⁻⁶'],
        [{ th: 'ห้องโดยสารขณะบินระดับ', en: 'Airliner cabin at cruise' }, '≈ 80', '10⁻⁴'],
        [{ th: 'เริ่มเจ็บหู', en: 'Threshold of pain' }, '≈ 120', '1'],
        [{ th: 'ใกล้เครื่องยนต์เจ็ทขณะเร่ง', en: 'Close to a jet engine at full power' }, '≈ 140', '10²'],
      ],
    },
    {
      kind: 'figure',
      id: 'pwv-db',
      params: { logP: 0, r: 10, n: 1 },
      caption: {
        th: 'ลองเพิ่ม r เป็น 2 เท่า ระดับเสียงลด 6 dB เพิ่ม N เป็น 2 เพิ่ม 3 dB และเป็น 10 เพิ่ม 10 dB ระดับเสียงขึ้นช้ามากเมื่อเพิ่มจำนวนแหล่งกำเนิด',
        en: 'Double r and the level drops 6 dB; set N to 2 for +3 dB and to 10 for +10 dB. The level grows very slowly as sources are added.',
      },
    },

    { kind: 'heading', text: { th: '7. บีตส์ (Beats)', en: '7. Beats' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อเสียงสองเสียงที่ **ความถี่ต่างกันเล็กน้อย** ซ้อนทับกัน บางขณะสันมาตรงกัน (เสริมกัน ดัง) บางขณะสันตรงกับท้อง (หักล้าง ค่อย) ได้ยินเป็นเสียงดัง–ค่อยสลับกันเป็นจังหวะ เรียกว่า **บีตส์** จำนวนบีตส์ต่อวินาทีเท่ากับ **ผลต่างของความถี่**: `f_beat = |f₁ − f₂|` เสียงที่ได้ยินมีระดับเสียงราวค่าเฉลี่ย `(f₁ + f₂)/2`\n\n- "ได้ยินหนึ่งบีตทุก 0.25 s" → `f_beat = 1/0.25 = 4 Hz`\n- บีตส์บอกแค่ผลต่าง ไม่บอกว่าเสียงไหนสูงกว่า: f₂ อาจเป็น f₁ + f_beat หรือ f₁ − f_beat\n- **หาว่าข้างไหนสูงกว่า:** ติดดินน้ำมันหรือขี้ผึ้งที่ขาส้อมเสียง มวลเพิ่ม ความถี่ **ลดลง** ถ้าบีตส์ช้าลง (ผลต่างลดลง) แปลว่าส้อมนั้นเดิมสูงกว่า ถ้าบีตส์เร็วขึ้น แปลว่าเดิมต่ำกว่า ขันสายให้ตึงขึ้นความถี่ **สูงขึ้น** ใช้เหตุผลเดียวกัน\n- ใช้ตั้งเสียงเครื่องดนตรี: ปรับจนบีตส์หายไป (f₁ = f₂)\n- **การบิน:** เครื่องบินใบพัดสองเครื่องยนต์ ถ้ารอบใบพัดไม่เท่ากัน จะได้ยินเสียง "วู้–วู้" เป็นจังหวะ นักบินปรับรอบ (synchronise) จนเสียงนั้นหายไป',
        en: 'When two sounds of **slightly different frequency** overlap, at some moments their crests line up (reinforce, loud) and at others crest meets trough (cancel, soft). You hear a regular loud–soft throbbing called **beats**. The number of beats per second equals the **difference of the frequencies**: `f_beat = |f₁ − f₂|`. The pitch you hear is about the average `(f₁ + f₂)/2`.\n\n- "One beat every 0.25 s" → `f_beat = 1/0.25 = 4 Hz`.\n- Beats give only the difference, not which is higher: f₂ could be f₁ + f_beat or f₁ − f_beat.\n- **Finding which is higher:** stick wax or gum on a tuning-fork prong; the extra mass **lowers** its frequency. If the beats slow down (the gap shrinks), that fork was the higher one; if they speed up, it was the lower one. Tightening a string **raises** its frequency; reason the same way.\n- Tuning instruments: adjust until the beats vanish (f₁ = f₂).\n- **Aviation:** on a twin-propeller aircraft whose engines turn at slightly different rpm you hear a rhythmic "wow-wow"; pilots synchronise the propellers until it disappears.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความถี่บีตส์', en: 'Beat frequency' },
      expr: 'f_beat = |f₁ − f₂|      beat period = 1 / f_beat',
      vars: [{ sym: 'f₁, f₂', meaning: { th: 'ความถี่ของสองเสียง (Hz) ต้องใกล้กัน', en: 'frequencies of the two sounds (Hz), close together' } }],
    },
    {
      kind: 'figure',
      id: 'pwv-beats',
      params: { f1: 12, f2: 14 },
      caption: {
        th: 'ภาพใช้ความถี่ต่ำเพื่อให้มองเห็น แต่หลักเดียวกับเสียง 440 Hz กับ 442 Hz: ผลต่าง 2 Hz ได้ยินดังสุด 2 ครั้งต่อวินาที ตั้ง f₁ = f₂ บีตส์หายไป',
        en: 'The figure uses low frequencies so you can see them, but 440 Hz with 442 Hz works the same way: a 2 Hz gap gives 2 loud swells a second. Set f₁ = f₂ and the beats vanish.',
      },
    },

    { kind: 'heading', text: { th: '8. ปรากฏการณ์ดอปเพลอร์ (Doppler effect)', en: '8. The Doppler effect' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อแหล่งกำเนิดเสียงกับผู้ฟัง **เคลื่อนที่เข้าหากัน** สันคลื่นมากระทบหูต่อวินาทีมากขึ้น ได้ยินความถี่ **สูงขึ้น** เมื่อ **ถอยห่างกัน** ได้ยินความถี่ **ต่ำลง** เช่น เสียงเครื่องบินหรือรถไฟที่แหลมขึ้นตอนเข้าใกล้ แล้วทุ้มลงทันทีหลังผ่านไป\n\nให้ v = อัตราเร็วเสียง, v_s = อัตราเร็วแหล่งกำเนิด, v_o = อัตราเร็วผู้ฟัง **ทั้งหมดวัดเทียบกับอากาศ (ตัวกลาง)** แหล่งกำเนิดปล่อยความถี่ f_s ผู้ฟังได้ยิน\n\n`f_o = f_s (v + v_o)/(v − v_s)`\n\n**ข้อตกลงเครื่องหมาย:** v_o เป็น **บวก** เมื่อผู้ฟังเคลื่อน **เข้าหา** แหล่งกำเนิด v_s เป็น **บวก** เมื่อแหล่งกำเนิดเคลื่อน **เข้าหา** ผู้ฟัง ถ้าใครเคลื่อน **ออกห่าง** ให้เปลี่ยนเครื่องหมายของอัตราเร็วนั้น วิธีตรวจ: เข้าหากันต้องได้ f_o > f_s\n\nความหมาย: `v + v_o` คืออัตราเร็วของสันคลื่นเทียบกับผู้ฟัง และ `v − v_s` คืออัตราเร็วของสันคลื่นเทียบกับแหล่งกำเนิด จึงเขียนได้ว่า `f_o = f_s × (อัตราเร็วสันคลื่นเทียบผู้ฟัง)/(อัตราเร็วสันคลื่นเทียบแหล่ง)`\n\n**กรณีที่ออกบ่อย:**\n\n- แหล่งกำเนิดวิ่งผ่านผู้ฟังที่ยืนนิ่ง: ขาเข้า `f_s·v/(v − v_s)` ขาออก `f_s·v/(v + v_s)` เสียงลดลงทันทีขณะผ่าน\n- ไล่ตาม (แหล่งกำเนิดตามหลังผู้ฟังที่วิ่งหนีไปทางเดียวกัน): `f_o = f_s (v − v_o)/(v − v_s)`\n- สองคันวิ่งเข้าหากันด้วยอัตราเร็ว u เท่ากัน: `f_o = f_s (v + u)/(v − u)` ถ้าโจทย์ให้อัตราส่วน `r = f_o/f_s` แล้วถาม u ให้จัดรูป `u = v(r − 1)/(r + 1)`\n- **เสียงสะท้อนจากผนังหรือวัตถุ:** คิดสองขั้น ขั้นแรกผนังเป็น "ผู้ฟัง" รับความถี่ f′ ขั้นที่สองผนังเป็น "แหล่งกำเนิด" ส่ง f′ กลับ ถ้าได้ยินทั้งเสียงตรงและเสียงสะท้อนพร้อมกัน จะได้บีตส์ = ผลต่างของสองความถี่ ถ้าตัวสะท้อนเคลื่อนที่เอง (เช่น โซนาร์จับวัตถุที่สั่นหรือวิ่ง) จะเลื่อนความถี่สองครั้ง ขาไป (ตัวสะท้อนเป็นผู้ฟังที่เคลื่อนที่) และขากลับ (ตัวสะท้อนเป็นแหล่งกำเนิดที่เคลื่อนที่) ถ้าอัตราเร็ว u ≪ v ความถี่ที่สะท้อนกลับเลื่อนไปราว `Δf ≈ 2f·u/v`\n- **เร็วกว่าเสียง (v_s > v):** หน้าคลื่นซ้อนกันเป็นกรวย (**กรวยมัค, Mach cone**) ครึ่งมุมยอดกรวย `sinθ = v/v_s = 1/M` เมื่อกรวยกวาดผ่านพื้น ได้ยินเป็น **เสียงบูม (sonic boom)** สูตรดอปเพลอร์ใช้ไม่ได้สำหรับผู้ฟังข้างหน้า',
        en: 'When a sound source and a listener **approach each other**, more crests reach the ear each second and the frequency heard is **higher**; when they **move apart**, it is **lower**. Think of an aircraft or train whose note is high as it approaches and drops the moment it passes.\n\nLet v = speed of sound, v_s = speed of the source, v_o = speed of the observer, **all measured relative to the air (the medium)**. The source emits f_s; the observer hears\n\n`f_o = f_s (v + v_o)/(v − v_s)`\n\n**Sign convention:** v_o is **positive** when the observer moves **toward** the source; v_s is **positive** when the source moves **toward** the observer. For motion **away**, change the sign of that speed. Check: approaching must give f_o > f_s.\n\nMeaning: `v + v_o` is the speed of a crest relative to the observer and `v − v_s` the speed of a crest relative to the source, so `f_o = f_s × (crest speed relative to observer)/(crest speed relative to source)`.\n\n**Cases that come up:**\n\n- A source passing a standing listener: approaching `f_s·v/(v − v_s)`, receding `f_s·v/(v + v_s)`; the note drops the moment it passes.\n- A chase (source behind an observer running away the same way): `f_o = f_s (v − v_o)/(v − v_s)`.\n- Two vehicles approaching each other at the same speed u: `f_o = f_s (v + u)/(v − u)`. Given the ratio `r = f_o/f_s` and asked for u, rearrange: `u = v(r − 1)/(r + 1)`.\n- **Echo from a wall or object:** two steps. First the wall is an "observer" receiving f′; then it is a "source" sending f′ back. If you hear the direct sound and the echo together, you hear beats equal to the difference. If the reflector itself moves (sonar on a vibrating or moving object), the frequency shifts twice: on the way out (reflector = moving observer) and on the way back (reflector = moving source). For a speed u ≪ v the returning frequency is shifted by about `Δf ≈ 2f·u/v`.\n- **Faster than sound (v_s > v):** the wavefronts pile into a cone (the **Mach cone**) with half-angle `sinθ = v/v_s = 1/M`. When the cone sweeps over the ground it is heard as a **sonic boom**. The Doppler formula does not apply for a listener ahead.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สูตรดอปเพลอร์ (อัตราเร็วเทียบกับอากาศ)', en: 'Doppler formula (speeds relative to the air)' },
      expr: 'f_o = f_s (v + v_o) / (v − v_s)',
      vars: [
        { sym: 'v', meaning: { th: 'อัตราเร็วเสียงในอากาศ (m/s)', en: 'speed of sound in air (m/s)' } },
        { sym: 'v_o', meaning: { th: 'อัตราเร็วผู้ฟัง: + เมื่อเข้าหาแหล่งกำเนิด, − เมื่อออกห่าง', en: 'observer speed: + toward the source, − away' } },
        { sym: 'v_s', meaning: { th: 'อัตราเร็วแหล่งกำเนิด: + เมื่อเข้าหาผู้ฟัง, − เมื่อออกห่าง', en: 'source speed: + toward the observer, − away' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'กรวยมัค', en: 'The Mach cone' },
      expr: 'sinθ = v / v_s = 1 / M      (only when M > 1)',
      vars: [{ sym: 'θ', meaning: { th: 'ครึ่งมุมยอดของกรวย', en: 'half-angle of the cone' } }],
    },
    {
      kind: 'figure',
      id: 'pwv-doppler',
      params: { mach: 0.5, fs: 400 },
      caption: {
        th: 'ที่ M = 0.5 หน้าคลื่นข้างหน้าอัดกัน (เสียงสูง) ข้างหลังห่างกัน (เสียงต่ำ) เลื่อนไป M = 1 หน้าคลื่นซ้อนกันที่จมูกเครื่อง และเกิน 1 จะเห็นกรวยมัค M = 2 ได้ครึ่งมุมกรวย 30°',
        en: 'At M = 0.5 the fronts crowd ahead (higher pitch) and spread behind (lower pitch). At M = 1 they pile up at the nose; above 1 a Mach cone appears. M = 2 gives a 30° half-angle.',
      },
    },

    { kind: 'heading', text: { th: '9. การแทรกสอดของเสียง (Interference effects)', en: '9. Interference effects' } },
    {
      kind: 'text',
      body: {
        th: 'คลื่นเสียงสองขบวนที่ **ความถี่และแอมพลิจูดเท่ากัน** ผ่านจุดเดียวกันจะแทรกสอดกันให้เห็นชัด:\n\n- สันของคลื่นหนึ่งตรงกับสันของอีกคลื่น → **ตรงเฟส** เสริมกัน (constructive) เสียงดังมาก\n- สันของคลื่นหนึ่งตรงกับท้องของอีกคลื่น → **ต่างเฟส 180°** (ครึ่งความยาวคลื่น) หักล้างกันหมด ไม่ได้ยินเสียงที่จุดนั้น (destructive)\n- ความต่างเฟสคงที่ค่าอื่น → ได้ผลระหว่างกลาง\n\n**แหล่งกำเนิดสองแหล่งที่ปล่อยเฟสตรงกัน** (S₁, S₂) ไปยังจุด P ระยะ L₁ และ L₂: สิ่งที่ตัดสินคือ **ผลต่างระยะทาง (path difference)** `ΔL = L₁ − L₂`\n\n- `ΔL = nλ` (0, ±λ, ±2λ, …) → ดัง\n- `ΔL = (n + ½)λ` (±λ/2, ±3λ/2, …) → เงียบ\n- เลื่อนจุดฟังไปเรื่อย ๆ จุดเงียบที่อยู่ติดกันมี ΔL ต่างกัน λ ใช้หา λ แล้ว `f = v/λ`\n- ลำโพงสองตัวหันเข้าหากัน: เดินไปทางลำโพงหนึ่งระยะ d ผลต่างระยะทางเปลี่ยน 2d จากจุดดัง จุดเงียบแรกอยู่ห่าง λ/4 และจุดดังถัดไปห่าง λ/2\n\nนี่คือหลักของหูฟังตัดเสียงรบกวน (active noise cancelling) ที่นักบินใช้: ไมโครโฟนรับเสียงเครื่องยนต์แล้วลำโพงปล่อยคลื่นต่างเฟส 180° มาหักล้าง',
        en: 'Two sound waves of **equal frequency and amplitude** passing the same point give clear interference:\n\n- Crests of one fall on crests of the other → **in phase**, they reinforce (constructive): loud.\n- Crests of one fall on troughs of the other → **180° out of phase** (half a wavelength); they cancel completely and nothing is heard there (destructive).\n- Any other fixed phase difference → something in between.\n\n**Two sources emitting in phase** (S₁, S₂) reaching a point P over distances L₁ and L₂: what decides is the **path difference** `ΔL = L₁ − L₂`.\n\n- `ΔL = nλ` (0, ±λ, ±2λ, …) → loud.\n- `ΔL = (n + ½)λ` (±λ/2, ±3λ/2, …) → quiet.\n- Moving the listening point, neighbouring quiet spots differ in ΔL by λ; that gives λ, then `f = v/λ`.\n- Two speakers facing each other: walk a distance d toward one and the path difference changes by 2d. From a loud spot, the first quiet spot is λ/4 away and the next loud spot λ/2 away.\n\nThis is how the active noise-cancelling headsets pilots wear work: a microphone picks up engine noise and the speaker plays a wave 180° out of phase to cancel it.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เงื่อนไขการแทรกสอด (แหล่งกำเนิดเฟสตรงกัน)', en: 'Interference conditions (in-phase sources)' },
      expr: 'loud: L₁ − L₂ = nλ      quiet: L₁ − L₂ = (n + ½)λ      n = 0, ±1, ±2, …',
      vars: [{ sym: 'L₁, L₂', meaning: { th: 'ระยะจากแหล่งกำเนิดแต่ละแหล่งถึงจุดฟัง (m)', en: 'distance from each source to the listening point (m)' } }],
    },
    {
      kind: 'figure',
      id: 'pwv-interf',
      params: { lambda: 0.5, py: 0 },
      caption: {
        th: 'ที่แนวกลาง ΔL = 0 เสียงดังเสมอ เลื่อนจุด P ขึ้นลงจนได้ ΔL/λ = 0.5 คลื่นสองขบวนที่ P สวนเฟสกันและผลรวมเกือบเป็นเส้นตรง',
        en: 'On the centre line ΔL = 0, always loud. Move P until ΔL/λ = 0.5: the two waves at P are opposite and their sum is nearly flat.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q26',
      q: { th: 'ความเร็วเสียงในอากาศที่ 0°C เท่าใด', en: 'What is the speed of sound in air at 0°C?' },
      choices: ['331 m/s', '340 m/s', '320 m/s', '300 m/s', NONE],
      answer: 0,
      steps: [
        { th: 'ที่ 0°C แทน t = 0 ใน `v ≈ 331 + 0.6t`: `v = 331 m/s` ตอบ A', en: 'At 0°C, t = 0 in `v ≈ 331 + 0.6t`: `v = 331 m/s`. Answer A.' },
        { th: '340 m/s คือค่าที่ราว 15°C (ISA ระดับน้ำทะเล) ไม่ใช่ 0°C', en: '340 m/s is the value around 15°C (ISA sea level), not 0°C.' },
      ],
      calc: { got: () => 331 + 0.6 * 0, want: 331 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องบินโดยสารบินด้วยความเร็วจริง (true airspeed) 240 m/s ในอากาศอุณหภูมิ −50°C เลขมัคเท่าใด (อากาศ: γ = 1.40, M = 0.0290 kg/mol, R = 8.314 J/(mol·K))',
        en: 'An airliner flies at a true airspeed of 240 m/s in air at −50°C. What is its Mach number? (Air: γ = 1.40, M = 0.0290 kg/mol, R = 8.314 J/(mol·K).)',
      },
      choices: ['0.73', '0.71', '1.25', '0.80', NONE],
      answer: 3,
      steps: [
        { th: 'แปลงเป็นเคลวิน: `T = −50 + 273.15 = 223.15 K`', en: 'Convert to kelvin: `T = −50 + 273.15 = 223.15 K`.' },
        { th: '`v = √(γRT/M) = √(1.40 × 8.314 × 223.15 / 0.0290) = √89,565 ≈ 299 m/s` (สูตรประมาณ `331 + 0.6(−50) = 301 m/s` ได้ใกล้เคียงกัน)', en: '`v = √(γRT/M) = √(1.40 × 8.314 × 223.15 / 0.0290) = √89,565 ≈ 299 m/s`. (The rough rule `331 + 0.6(−50) = 301 m/s` agrees closely.)' },
        { th: '`M = 240 / 299 ≈ 0.80` ตอบ D', en: '`M = 240 / 299 ≈ 0.80`. Answer D.' },
        { th: '0.73 ใช้ 331 m/s (อากาศ 0°C), 0.71 ใช้ 340 m/s (ระดับน้ำทะเล), 1.25 คือหารกลับด้าน ความเร็วเท่าเดิมแต่ที่สูงอากาศเย็น เลขมัคจึงสูงกว่าที่ระดับน้ำทะเล', en: '0.73 uses 331 m/s (0°C air); 0.71 uses 340 m/s (sea level); 1.25 divides upside down. The same speed gives a higher Mach number up high because the air is colder.' },
      ],
      calc: { got: () => 240 / Math.sqrt((1.4 * 8.314 * 223.15) / 0.029), want: 0.8, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'พนักงานลานจอดยืนใกล้เครื่องยนต์ไฟฟ้าช่วย (APU) ความเข้มเสียงที่ตำแหน่งนั้น 3.2 × 10⁻³ W/m² ระดับความเข้มเสียงเท่าใด (I₀ = 1.0 × 10⁻¹² W/m²)',
        en: 'A ramp worker stands near an APU where the sound intensity is 3.2 × 10⁻³ W/m². What is the intensity level? (I₀ = 1.0 × 10⁻¹² W/m²)',
      },
      choices: ['9.5 dB', '90 dB', '95 dB', '−25 dB', NONE],
      answer: 2,
      steps: [
        { th: '`I/I₀ = 3.2 × 10⁻³ / 10⁻¹² = 3.2 × 10⁹`', en: '`I/I₀ = 3.2 × 10⁻³ / 10⁻¹² = 3.2 × 10⁹`.' },
        { th: '`β = 10 log(3.2 × 10⁹) = 10(log 3.2 + 9) = 10(0.505 + 9) ≈ 95 dB` ตอบ C (ดังพอจะต้องใส่ที่ครอบหู)', en: '`β = 10 log(3.2 × 10⁹) = 10(log 3.2 + 9) = 10(0.505 + 9) ≈ 95 dB`. Answer C (loud enough to need ear defenders).' },
        { th: '9.5 dB ลืมคูณ 10 (ได้หน่วยเบล), 90 dB ปัด I เป็น 10⁻³ ทิ้ง 3.2, −25 dB ลืมหารด้วย I₀', en: '9.5 dB forgets the ×10 (that is bels); 90 dB rounds I to 10⁻³ and drops the 3.2; −25 dB forgets to divide by I₀.' },
      ],
      calc: { got: () => dB(3.2e-3), want: 95, tol: 0.1 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องบินบินตรงเข้าหาผู้สังเกตที่ยืนนิ่งบนพื้นด้วยอัตราเร็ว 85 m/s เครื่องยนต์ปล่อยเสียง 400 Hz อัตราเร็วเสียง 340 m/s (อากาศนิ่ง) ผู้สังเกตได้ยินความถี่เท่าใด',
        en: 'An aircraft flies straight toward a stationary observer at 85 m/s. Its engine note is 400 Hz and the speed of sound is 340 m/s (still air). What frequency does the observer hear?',
      },
      choices: ['500 Hz', '533 Hz', '320 Hz', '300 Hz', NONE],
      answer: 1,
      steps: [
        { th: 'แหล่งกำเนิดเคลื่อนเข้าหา: `v_s = +85 m/s` ผู้ฟังนิ่ง `v_o = 0`', en: 'The source moves toward the observer: `v_s = +85 m/s`; the observer is still, `v_o = 0`.' },
        { th: '`f_o = f_s · v/(v − v_s) = 400 × 340/(340 − 85) = 400 × 340/255 ≈ 533 Hz` ตอบ B', en: '`f_o = f_s · v/(v − v_s) = 400 × 340/(340 − 85) = 400 × 340/255 ≈ 533 Hz`. Answer B.' },
        { th: '500 Hz ใช้สูตรผู้ฟังเคลื่อนที่ `(v + 85)/v` ผิดฝั่ง, 320 Hz คือตอนเครื่องบินผ่านไปแล้ว `400 × 340/425`, 300 Hz คือ `400 × (340 − 85)/340`', en: '500 Hz uses the moving-observer form `(v + 85)/v` by mistake; 320 Hz is after it has passed, `400 × 340/425`; 300 Hz is `400 × (340 − 85)/340`.' },
      ],
      calc: { got: () => (400 * 340) / (340 - 85), want: 533, tol: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'ขณะทดสอบเครื่องยนต์เจ็ท (engine run-up) ที่ระยะ 50 m วัดระดับเสียงได้ 120 dB ถือเครื่องยนต์เป็นแหล่งกำเนิดจุดและไม่มีการดูดกลืน ที่ระยะ 200 m ระดับเสียงเท่าใด',
        en: 'During a jet engine run-up the level 50 m away is 120 dB. Treating the engine as a point source with no absorption, what is the level 200 m away?',
      },
      choices: ['30 dB', '7.5 dB', '114 dB', '120 dB', NONE],
      answer: 4,
      steps: [
        { th: 'ระยะเพิ่ม `200/50 = 4` เท่า ความเข้มลดตามกฎกำลังสองผกผัน: `I₂/I₁ = (1/4)² = 1/16`', en: 'The distance grows `200/50 = 4` times; by the inverse-square law `I₂/I₁ = (1/4)² = 1/16`.' },
        { th: '`Δβ = 10 log(1/16) = −12.0 dB` → `β₂ = 120 − 12 = 108 dB` ไม่มีในตัวเลือก ตอบ E (ไม่มีข้อใดถูก)', en: '`Δβ = 10 log(1/16) = −12.0 dB` → `β₂ = 120 − 12 = 108 dB`, not listed. Answer E (none of the above).' },
        { th: '30 dB และ 7.5 dB เอาเดซิเบลไปหารด้วย 4 และ 16 ตรง ๆ (dB เป็นสเกล log หารไม่ได้), 114 dB คิดว่า I ∝ 1/r (ลดแค่ 6 dB), 120 dB คิดว่าระดับเสียงไม่ขึ้นกับระยะ', en: '30 dB and 7.5 dB divide the decibels by 4 and 16 (dB is a log scale; you cannot divide it); 114 dB treats I ∝ 1/r (only −6 dB); 120 dB assumes the level does not depend on distance.' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'ความเร็วเสียงในอากาศที่ 30°C ประมาณเท่าใด (ใช้ v = 331 + 0.6t)', en: 'Roughly what is the speed of sound in air at 30°C? (Use v = 331 + 0.6t.)' },
      choices: ['340 m/s', '349 m/s', '361 m/s', '331 m/s'],
      answer: 1,
      why: { th: '`v = 331 + 0.6 × 30 = 331 + 18 = 349 m/s` (361 คือบวก 30 ตรง ๆ, 340 คือค่าที่ 15°C, 331 คือค่าที่ 0°C)', en: '`v = 331 + 0.6 × 30 = 331 + 18 = 349 m/s`. (361 adds 30 directly; 340 is the 15°C value; 331 the 0°C value.)' },
      calc: { got: () => 331 + 0.6 * 30, want: 349, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'คลื่นชนิดใดเดินทางผ่านสุญญากาศไม่ได้', en: 'Which wave cannot travel through a vacuum?' },
      choices: [{ th: 'แสง', en: 'Light' }, { th: 'คลื่นวิทยุ', en: 'Radio waves' }, { th: 'รังสีเอกซ์', en: 'X-rays' }, { th: 'เสียง', en: 'Sound' }],
      answer: 3,
      why: { th: 'เสียงเป็นคลื่นกล (ตามยาว) ต้องมีตัวกลาง ที่เหลือเป็นคลื่นแม่เหล็กไฟฟ้า เดินทางในสุญญากาศได้', en: 'Sound is a mechanical (longitudinal) wave and needs a medium. The others are electromagnetic and cross a vacuum.' },
    },
    {
      kind: 'check',
      q: { th: 'เครื่องบินใบพัดสองเครื่องยนต์ เสียงใบพัดซ้าย 96 Hz ขวา 100 Hz นักบินได้ยินบีตส์กี่ครั้งต่อวินาที', en: 'On a twin-propeller aircraft the left propeller tone is 96 Hz and the right is 100 Hz. How many beats per second does the pilot hear?' },
      choices: ['4 Hz', '98 Hz', '196 Hz', '2 Hz'],
      answer: 0,
      why: { th: '`f_beat = |100 − 96| = 4 Hz` (98 Hz คือระดับเสียงที่ได้ยิน ไม่ใช่บีตส์, 196 คือผลบวก, 2 Hz คือหารผลต่างด้วยสอง)', en: '`f_beat = |100 − 96| = 4 Hz`. (98 Hz is the pitch heard, not the beat rate; 196 is the sum; 2 Hz halves the difference.)' },
      calc: { got: () => 100 - 96, want: 4 },
    },
    {
      kind: 'check',
      q: { th: 'APU หนึ่งเครื่องทำให้ระดับเสียงที่จุดหนึ่งเป็น 80 dB ถ้ามี APU แบบเดียวกันสองเครื่องที่ระยะเท่ากัน ระดับเสียงรวมเท่าใด', en: 'One APU produces 80 dB at a certain point. With two identical APUs at the same distance, what is the total level?' },
      choices: ['160 dB', '80 dB', '83 dB', '90 dB'],
      answer: 2,
      why: { th: 'ความเข้มเป็น 2 เท่า: `β = 80 + 10 log 2 = 80 + 3.0 = 83 dB` (160 dB คือบวก dB ตรง ๆ ซึ่งผิด, 90 dB คือความเข้ม 10 เท่า)', en: 'The intensity doubles: `β = 80 + 10 log 2 = 80 + 3.0 = 83 dB`. (160 dB adds decibels, which is wrong; 90 dB would need ten times the intensity.)' },
      calc: { got: () => 80 + 10 * Math.log10(2), want: 83, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'ลำโพงสองตัวปล่อยเสียงเฟสตรงกัน ความยาวคลื่น 0.40 m ที่จุด P ผลต่างระยะทางจากลำโพงทั้งสองเป็น 1.0 m ที่ P ได้ยินเสียงอย่างไร', en: 'Two speakers emit in phase with wavelength 0.40 m. At point P the path difference from the two speakers is 1.0 m. What is heard at P?' },
      choices: [
        { th: 'ดัง (เสริมกัน)', en: 'Loud (constructive)' },
        { th: 'เงียบ (หักล้างกัน)', en: 'Quiet (destructive)' },
        { th: 'ได้ยินบีตส์', en: 'Beats' },
        { th: 'ความถี่สูงขึ้นแบบดอปเพลอร์', en: 'A Doppler-raised pitch' },
      ],
      answer: 1,
      why: { th: '`ΔL/λ = 1.0/0.40 = 2.5` เป็นจำนวนเต็มบวกครึ่ง → สันตรงท้อง หักล้างกัน (บีตส์ต้องใช้สองความถี่ต่างกัน ดอปเพลอร์ต้องมีการเคลื่อนที่)', en: '`ΔL/λ = 1.0/0.40 = 2.5`, a whole number plus a half → crest meets trough and they cancel. (Beats need two different frequencies; Doppler needs motion.)' },
    },
    {
      kind: 'check',
      q: { th: 'น้ำทะเลมีมอดุลัสเชิงปริมาตร 2.3 × 10⁹ Pa และความหนาแน่น 1,025 kg/m³ อัตราเร็วเสียงในน้ำทะเลเท่าใด', en: 'Seawater has a bulk modulus of 2.3 × 10⁹ Pa and a density of 1,025 kg/m³. What is the speed of sound in seawater?' },
      choices: ['1.50 km/s', '47 km/s', '2.2 × 10⁶ m/s', '331 m/s'],
      answer: 0,
      why: { th: '`v = √(B/ρ) = √(2.3 × 10⁹ / 1025) = √(2.24 × 10⁶) ≈ 1,498 m/s ≈ 1.50 km/s` (47 km/s ใช้ ρ = 1.025 เป็น g/cm³, 2.2 × 10⁶ ลืมถอดราก, 331 คือค่าในอากาศ)', en: '`v = √(B/ρ) = √(2.3 × 10⁹ / 1025) = √(2.24 × 10⁶) ≈ 1,498 m/s ≈ 1.50 km/s`. (47 km/s uses ρ = 1.025 in g/cm³; 2.2 × 10⁶ forgets the root; 331 is the value in air.)' },
      calc: { got: () => Math.sqrt(2.3e9 / 1025) / 1000, want: 1.5, tol: 0.005 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อยในบทนี้:\n\n- สูตร √T ใช้เคลวินเสมอ สูตร 331 + 0.6t ใช้ °C\n- เสียงสะท้อนต้องหารสอง (ไปกลับ)\n- เดซิเบลบวกหรือหารตรง ๆ ไม่ได้: แปลงเป็น W/m² ก่อน จำ ×2 = +3 dB, ×10 = +10 dB, ระยะ ×2 = −6 dB\n- ลืม 10 หน้า log คือผิดคลาสสิก (ได้หน่วยเบล)\n- ดอปเพลอร์: ตั้งเครื่องหมายจาก "เข้าหา = ความถี่สูงขึ้น" แล้วตรวจคำตอบว่าทิศถูก อัตราเร็วทุกตัวเทียบกับอากาศ\n- บีตส์บอกผลต่าง ไม่บอกว่าใครสูงกว่า ต้องใช้ข้อมูลเพิ่ม (ติดขี้ผึ้ง = ความถี่ลด)\n- แทรกสอด: ดูผลต่างระยะทางเป็นจำนวนเท่าของ λ จำนวนเต็ม = ดัง ครึ่ง = เงียบ',
        en: 'Where people slip in this chapter:\n\n- The √T rule always uses kelvin; 331 + 0.6t uses °C.\n- Echoes need the divide-by-two (there and back).\n- You cannot add or divide decibels directly: convert to W/m² first. Remember ×2 = +3 dB, ×10 = +10 dB, distance ×2 = −6 dB.\n- Dropping the 10 in front of the log is the classic slip (it gives bels).\n- Doppler: set signs from "approaching = higher" and check the answer goes the right way; every speed is relative to the air.\n- Beats give the difference, not which is higher; you need more information (wax lowers a frequency).\n- Interference: express the path difference in wavelengths; whole = loud, half = quiet.',
      },
    },
    { kind: 'see', to: 'tang/physics/waves', label: { th: 'ทบทวน: การเคลื่อนที่แบบคลื่นและท่อสั่นพ้อง', en: 'Review: wave motion and resonant pipes' } },
    { kind: 'see', to: 'tang/physics/kinetic-theory', label: { th: 'เชื่อมโยง: ทฤษฎีจลน์ของแก๊ส (ที่มาของ √T)', en: 'Related: kinetic theory of gases (where √T comes from)' } },
    { kind: 'see', to: 'tang/physics/flight-physics', label: { th: 'เชื่อมโยง: ฟิสิกส์การบิน', en: 'Related: flight physics' } },
    { kind: 'see', to: 'tang/physics/electric-field', label: { th: 'ต่อด้วย: แรงและสนามไฟฟ้า', en: 'Next up: electric forces and fields' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'คลื่นใดต่อไปนี้เป็นคลื่นอัลตราโซนิก', en: 'Which of these is ultrasonic?' },
      choices: [
        { th: 'คลื่นความถี่ 15 Hz', en: 'A 15 Hz wave' },
        { th: 'คลื่นความถี่ 440 Hz', en: 'A 440 Hz wave' },
        { th: 'คลื่นความถี่ 15 kHz', en: 'A 15 kHz wave' },
        { th: 'คลื่นความถี่ 30 kHz', en: 'A 30 kHz wave' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'อัลตราโซนิกคือสูงกว่า 20 kHz: 30 kHz ใช่ (15 Hz เป็นอินฟราโซนิก, 440 Hz และ 15 kHz อยู่ในช่วงที่ได้ยิน)', en: 'Ultrasonic means above 20 kHz: 30 kHz. (15 Hz is infrasonic; 440 Hz and 15 kHz are audible.)' },
      lesson: 'tang/physics/sound',
    },
    {
      id: 'q2',
      q: { th: 'ตะโกนหน้าผนังโรงเก็บเครื่องบินแล้วได้ยินเสียงสะท้อนหลัง 0.60 s อากาศ 20°C (ใช้ v = 331 + 0.6t) ผนังอยู่ห่างเท่าใด', en: 'A shout toward a hangar wall echoes back after 0.60 s. The air is at 20°C (use v = 331 + 0.6t). How far away is the wall?' },
      choices: ['206 m', '103 m', '572 m', '99 m', NONE],
      answer: 1,
      explain: { th: '`v = 331 + 0.6 × 20 = 343 m/s` เสียงไปกลับ: `d = vt/2 = 343 × 0.60 / 2 ≈ 103 m` (206 ลืมหารสอง, 572 คือ v/t, 99 ใช้ 331 m/s ไม่คิดอุณหภูมิ)', en: '`v = 331 + 0.6 × 20 = 343 m/s`. There and back: `d = vt/2 = 343 × 0.60 / 2 ≈ 103 m`. (206 forgets to halve; 572 is v/t; 99 uses 331 m/s, ignoring temperature.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => ((331 + 0.6 * 20) * 0.6) / 2, want: 103, tol: 0.15 },
    },
    {
      id: 'q3',
      q: { th: 'อัตราเร็วเสียงในอากาศที่ 35°C ประมาณเท่าใด (ใช้ v = 331 + 0.6t)', en: 'Roughly what is the speed of sound in air at 35°C? (Use v = 331 + 0.6t.)' },
      choices: ['331 m/s', '366 m/s', '352 m/s', '340 m/s', NONE],
      answer: 2,
      explain: { th: '`v = 331 + 0.6 × 35 = 331 + 21 = 352 m/s` (366 บวก 35 ตรง ๆ, 331 ไม่คิดอุณหภูมิ, 340 คือค่าที่ 15°C)', en: '`v = 331 + 0.6 × 35 = 331 + 21 = 352 m/s`. (366 adds 35 directly; 331 ignores temperature; 340 is the 15°C value.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => 331 + 0.6 * 35, want: 352, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'อัตราเร็วเสียงในอากาศที่ 0°C เป็น 331 m/s ใช้ความสัมพันธ์ v ∝ √T (T เป็นเคลวิน) หาอัตราเร็วเสียงที่ 100°C', en: 'The speed of sound in air at 0°C is 331 m/s. Using v ∝ √T (T in kelvin), find the speed at 100°C.' },
      choices: ['452 m/s', '387 m/s', '283 m/s', '331 m/s', NONE],
      answer: 1,
      explain: { th: '`v = 331 × √(373.15/273.15) = 331 × 1.169 ≈ 387 m/s` (452 ลืมถอดราก, 283 กลับเศษส่วน, 331 คิดว่าไม่ขึ้นกับอุณหภูมิ)', en: '`v = 331 × √(373.15/273.15) = 331 × 1.169 ≈ 387 m/s`. (452 forgets the root; 283 inverts the ratio; 331 assumes no temperature effect.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => 331 * Math.sqrt(373.15 / 273.15), want: 387, tol: 0.5 },
    },
    {
      id: 'q5',
      q: { th: 'หาอัตราเร็วเสียงในฮีเลียมที่ 20°C (γ = 1.67, M = 0.0040 kg/mol, R = 8.314 J/(mol·K))', en: 'Find the speed of sound in helium at 20°C. (γ = 1.67, M = 0.0040 kg/mol, R = 8.314 J/(mol·K))' },
      choices: ['0.92 km/s', '263 m/s', '31.9 m/s', '1.01 km/s', NONE],
      answer: 3,
      explain: {
        th: '`T = 293.15 K` แล้ว `v = √(γRT/M) = √(1.67 × 8.314 × 293.15 / 0.0040) ≈ √1.018 × 10⁶ ≈ 1,009 m/s ≈ 1.01 km/s` (0.92 km/s ใช้ γ = 1.40 ของแก๊สอะตอมคู่, 263 m/s ใช้ T = 20 เป็น °C, 31.9 m/s ใช้ M = 4 เป็น g/mol)',
        en: '`T = 293.15 K`, so `v = √(γRT/M) = √(1.67 × 8.314 × 293.15 / 0.0040) ≈ √1.018 × 10⁶ ≈ 1,009 m/s ≈ 1.01 km/s`. (0.92 km/s uses the diatomic γ = 1.40; 263 m/s puts T = 20 in °C; 31.9 m/s uses M = 4 in g/mol.)',
      },
      lesson: 'tang/physics/sound',
      calc: { got: () => Math.sqrt((1.67 * 8.314 * 293.15) / 0.004) / 1000, want: 1.01, tol: 0.005 },
    },
    {
      id: 'q6',
      q: { th: 'แท่งอะลูมิเนียมมีมอดุลัสของยัง 7.0 × 10¹⁰ Pa ความหนาแน่น 2,700 kg/m³ คลื่นอัดในแท่งมีอัตราเร็วเท่าใด', en: "An aluminium rod has Young's modulus 7.0 × 10¹⁰ Pa and density 2,700 kg/m³. How fast do compressional waves travel in it?" },
      choices: ['5.1 km/s', '2.6 × 10⁷ m/s', '161 km/s', NONE],
      answer: 0,
      explain: { th: '`v = √(Y/ρ) = √(7.0 × 10¹⁰ / 2700) = √(2.59 × 10⁷) ≈ 5,090 m/s ≈ 5.1 km/s` (2.6 × 10⁷ ลืมถอดราก, 161 km/s ใช้ ρ = 2.7 g/cm³)', en: '`v = √(Y/ρ) = √(7.0 × 10¹⁰ / 2700) = √(2.59 × 10⁷) ≈ 5,090 m/s ≈ 5.1 km/s`. (2.6 × 10⁷ forgets the root; 161 km/s uses ρ = 2.7 in g/cm³.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => Math.sqrt(7e10 / 2700) / 1000, want: 5.1, tol: 0.01 },
    },
    {
      id: 'q7',
      q: { th: 'ไซเรนปล่อยกำลังเสียง 2.0 W เท่ากันทุกทิศ ความเข้มเสียงที่ระยะ 10 m เท่าใด', en: 'A siren radiates 2.0 W of sound equally in all directions. What is the intensity 10 m away?' },
      choices: ['0.020 W/m²', '6.4 × 10⁻³ W/m²', '1.6 × 10⁻³ W/m²', '1.6 × 10⁻² W/m²', NONE],
      answer: 2,
      explain: { th: '`I = P/(4πr²) = 2.0/(4π × 10²) = 2.0/1257 ≈ 1.6 × 10⁻³ W/m²` (0.020 หารด้วย r² อย่างเดียว, 6.4 × 10⁻³ ใช้ πr² แทน 4πr², 1.6 × 10⁻² ใช้ r แทน r²)', en: '`I = P/(4πr²) = 2.0/(4π × 10²) = 2.0/1257 ≈ 1.6 × 10⁻³ W/m²`. (0.020 divides by r² only; 6.4 × 10⁻³ uses πr² instead of 4πr²; 1.6 × 10⁻² uses r instead of r².)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => (2 / (4 * Math.PI * 10 ** 2)) * 1000, want: 1.6, tol: 0.01 },
    },
    {
      id: 'q8',
      q: { th: 'เสียงความถี่เดิมแต่แอมพลิจูดเพิ่มเป็น 3 เท่า ความเข้มและระดับความเข้มเสียงเปลี่ยนอย่างไร', en: 'A sound keeps its frequency but its amplitude triples. How do its intensity and intensity level change?' },
      choices: [
        { th: 'ความเข้ม ×3, เพิ่ม 4.8 dB', en: 'Intensity ×3, +4.8 dB' },
        { th: 'ความเข้ม ×9, เพิ่ม 9.5 dB', en: 'Intensity ×9, +9.5 dB' },
        { th: 'ความเข้ม ×9, เพิ่ม 19 dB', en: 'Intensity ×9, +19 dB' },
        { th: 'ความเข้ม ×6, เพิ่ม 7.8 dB', en: 'Intensity ×6, +7.8 dB' },
        NONE,
      ],
      answer: 1,
      explain: { th: '`I ∝ a₀²` → ×3² = ×9 และ `Δβ = 10 log 9 = 9.5 dB` (×3 ลืมยกกำลังสอง, 19 dB ใช้ 20 log แทน 10 log, ×6 คูณ 2 × 3 แทนการยกกำลังสอง)', en: '`I ∝ a₀²` → ×3² = ×9, and `Δβ = 10 log 9 = 9.5 dB`. (×3 forgets to square; 19 dB uses 20 log instead of 10 log; ×6 multiplies 2 × 3 instead of squaring.)' },
      lesson: 'tang/physics/sound',
    },
    {
      id: 'q9',
      q: { th: 'ระดับความเข้มเสียง 70 dB ตรงกับความเข้มเท่าใด (I₀ = 1.0 × 10⁻¹² W/m²)', en: 'What intensity corresponds to a level of 70 dB? (I₀ = 1.0 × 10⁻¹² W/m²)' },
      choices: ['1.0 × 10⁻⁵ W/m²', '7.0 × 10⁻¹¹ W/m²', '1.0 × 10⁷ W/m²', '1.0 × 10⁻¹⁹ W/m²', NONE],
      answer: 0,
      explain: { th: '`I = I₀ × 10^(β/10) = 10⁻¹² × 10⁷ = 1.0 × 10⁻⁵ W/m²` (7.0 × 10⁻¹¹ คือคูณ I₀ ด้วย 70, 10⁷ ลืมคูณ I₀, 10⁻¹⁹ ใช้เลขชี้กำลังติดลบผิด)', en: '`I = I₀ × 10^(β/10) = 10⁻¹² × 10⁷ = 1.0 × 10⁻⁵ W/m²`. (7.0 × 10⁻¹¹ multiplies I₀ by 70; 10⁷ forgets I₀; 10⁻¹⁹ uses a negative exponent.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => 1e-12 * 10 ** (70 / 10) * 1e5, want: 1, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'เสียงหนึ่งดังกว่าอีกเสียง 30 dB ความเข้มของเสียงที่ดังกว่าเป็นกี่เท่า', en: 'One sound is 30 dB louder than another. How many times greater is its intensity?' },
      choices: [{ th: '30 เท่า', en: '30 times' }, { th: '3 เท่า', en: '3 times' }, { th: '300 เท่า', en: '300 times' }, { th: '100 เท่า', en: '100 times' }, NONE],
      answer: 4,
      explain: { th: '`I₂/I₁ = 10^(30/10) = 10³ = 1,000 เท่า` ไม่มีในตัวเลือก ตอบ E (30 เท่าคิดว่า dB เป็นอัตราส่วน, 3 เท่าหาร 10, 300 เท่าคูณ 10, 100 เท่าคือ 20 dB)', en: '`I₂/I₁ = 10^(30/10) = 10³ = 1,000 times`, not listed: answer E. (30 times treats dB as a ratio; 3 times divides by 10; 300 times multiplies by 10; 100 times is 20 dB.)' },
      lesson: 'tang/physics/sound',
    },
    {
      id: 'q11',
      q: { th: 'เสียงสองเสียงมีระดับ 70 dB และ 73 dB เมื่อดังพร้อมกันได้ระดับรวมเท่าใด', en: 'Two sounds have levels of 70 dB and 73 dB. What is the level when both play together?' },
      choices: ['74.8 dB', '143 dB', '71.5 dB', '76.0 dB', NONE],
      answer: 0,
      explain: {
        th: 'บวกความเข้ม: `I = 10⁻⁵ + 10^(−4.7) = 1.0 × 10⁻⁵ + 2.0 × 10⁻⁵ = 3.0 × 10⁻⁵ W/m²` → `β = 10 log(3.0 × 10⁷) ≈ 74.8 dB` (143 บวก dB ตรง ๆ, 71.5 เฉลี่ย dB, 76.0 คิดเหมือนสองเสียงเท่ากัน 73 + 3)',
        en: 'Add intensities: `I = 10⁻⁵ + 10^(−4.7) = 1.0 × 10⁻⁵ + 2.0 × 10⁻⁵ = 3.0 × 10⁻⁵ W/m²` → `β = 10 log(3.0 × 10⁷) ≈ 74.8 dB`. (143 adds decibels; 71.5 averages them; 76.0 treats them as equal, 73 + 3.)',
      },
      lesson: 'tang/physics/sound',
      calc: { got: () => dB(1e-12 * 10 ** 7 + 1e-12 * 10 ** 7.3), want: 74.8, tol: 0.05 },
    },
    {
      id: 'q12',
      q: { th: 'ส้อมเสียง A ความถี่ 440 Hz ดังพร้อมส้อม B ได้ยินบีตส์ 4 ครั้งต่อวินาที เมื่อติดขี้ผึ้งก้อนเล็ก ๆ ที่ขาของส้อม B (ความถี่ของ B ลดลงเล็กน้อย ไม่ถึง 4 Hz) บีตส์กลายเป็น 6 ครั้งต่อวินาที ความถี่เดิมของ B เท่าใด', en: 'Fork A (440 Hz) sounded with fork B gives 4 beats per second. With a small blob of wax on a prong of B (lowering B by less than 4 Hz) the beats become 6 per second. What was B’s original frequency?' },
      choices: ['444 Hz', '434 Hz', '446 Hz', '436 Hz', NONE],
      answer: 3,
      explain: { th: 'เดิม B = 444 หรือ 436 Hz ขี้ผึ้งทำให้ B ต่ำลง ถ้า B = 444 จะเข้าใกล้ 440 บีตส์ต้องช้าลง แต่บีตส์เร็วขึ้น จึงต้องเป็น 436 Hz (ต่ำลงเป็น 434 ได้ 6 บีตส์) (434 และ 446 ใช้บีตส์ 6 ครั้งของหลังติดขี้ผึ้ง)', en: 'B was 444 or 436 Hz. Wax lowers B. If B were 444 it would move toward 440 and the beats would slow, but they speed up, so B = 436 Hz (dropping to 434 gives 6 beats). (434 and 446 use the 6 beats measured after the wax.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => 440 - 4, want: 436 },
    },
    {
      id: 'q13',
      q: { th: 'เครื่องบินแท็กซี่ด้วยอัตราเร็ว 20 m/s เข้าหาไซเรนแจ้งเหตุที่ติดอยู่กับที่ ความถี่ 600 Hz อัตราเร็วเสียง 340 m/s (อากาศนิ่ง) นักบินได้ยินความถี่เท่าใด', en: 'An aircraft taxis at 20 m/s toward a fixed 600 Hz alarm siren. The speed of sound is 340 m/s (still air). What frequency does the pilot hear?' },
      choices: ['635 Hz', '638 Hz', '565 Hz', '600 Hz', NONE],
      answer: 0,
      explain: { th: 'ผู้ฟังเคลื่อนเข้าหา `v_o = +20` แหล่งนิ่ง: `f_o = 600 × (340 + 20)/340 ≈ 635 Hz` (638 ใช้สูตรแหล่งกำเนิดเคลื่อนที่ 600 × 340/320, 565 ใช้เครื่องหมายผิด, 600 ลืมผลดอปเพลอร์)', en: 'Observer moving toward, `v_o = +20`, source still: `f_o = 600 × (340 + 20)/340 ≈ 635 Hz`. (638 uses the moving-source form 600 × 340/320; 565 has the wrong sign; 600 ignores the Doppler effect.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => (600 * (340 + 20)) / 340, want: 635, tol: 0.5 },
    },
    {
      id: 'q14',
      q: { th: 'รถนำทาง (follow-me car) เปิดไซเรน 800 Hz วิ่ง 30 m/s ตามหลังเครื่องบินที่แท็กซี่หนีไปทางเดียวกันด้วย 20 m/s อัตราเร็วเสียง 340 m/s (อากาศนิ่ง) นักบินได้ยินความถี่เท่าใด', en: 'A follow-me car with an 800 Hz siren drives at 30 m/s behind an aircraft taxiing away in the same direction at 20 m/s. The speed of sound is 340 m/s (still air). What frequency does the pilot hear?' },
      choices: ['929 Hz', '775 Hz', '826 Hz', '800 Hz', NONE],
      answer: 2,
      explain: { th: 'แหล่งกำเนิดเข้าหา `v_s = +30` ผู้ฟังออกห่าง `v_o = −20`: `f_o = 800 × (340 − 20)/(340 − 30) = 800 × 320/310 ≈ 826 Hz` (929 ใช้ +20 ผิดเครื่องหมาย, 775 กลับเศษส่วน, 800 ลืมผลดอปเพลอร์)', en: 'Source toward, `v_s = +30`; observer away, `v_o = −20`: `f_o = 800 × (340 − 20)/(340 − 30) = 800 × 320/310 ≈ 826 Hz`. (929 uses +20, the wrong sign; 775 inverts the fraction; 800 ignores the Doppler effect.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => (800 * (340 - 20)) / (340 - 30), want: 826, tol: 0.5 },
    },
    {
      id: 'q15',
      q: { th: 'เครื่องบินขับไล่บินที่ M = 2.0 ครึ่งมุมยอดของกรวยมัคเท่าใด', en: 'A fighter flies at M = 2.0. What is the half-angle of its Mach cone?' },
      choices: ['60°', '45°', '27°', '63°', NONE],
      answer: 4,
      explain: { th: '`sinθ = 1/M = 0.5` → `θ = 30°` ไม่มีในตัวเลือก ตอบ E (60° ใช้ cosθ = 1/M, 27° ใช้ tanθ = 1/M, 63° ใช้ tanθ = M, 45° จะต้องใช้ M = √2 ≈ 1.41)', en: '`sinθ = 1/M = 0.5` → `θ = 30°`, not listed: answer E. (60° uses cosθ = 1/M; 27° uses tanθ = 1/M; 63° uses tanθ = M; 45° would need M = √2 ≈ 1.41.)' },
      lesson: 'tang/physics/sound',
    },
    {
      id: 'q16',
      q: { th: 'ลำโพงสองตัวปล่อยเสียงเฟสตรงกัน ผู้ฟังพบจุดเงียบที่ผลต่างระยะทาง 0.25 m, 0.75 m และ 1.25 m อัตราเร็วเสียง 343 m/s ความถี่ของเสียงเท่าใด', en: 'Two speakers emit in phase. A listener finds quiet spots at path differences of 0.25 m, 0.75 m and 1.25 m. The speed of sound is 343 m/s. What is the frequency?' },
      choices: ['1372 Hz', '343 Hz', '686 Hz', '172 Hz', NONE],
      answer: 2,
      explain: { th: 'จุดเงียบติดกันมี ΔL ต่างกัน λ: `λ = 0.75 − 0.25 = 0.50 m` (ตรวจ: จุดเงียบแรก λ/2 = 0.25 m) `f = v/λ = 343/0.50 = 686 Hz` (1372 ใช้ 0.25 m เป็น λ, 343 คิดว่า 0.50 m เป็น λ/2, 172 คิดว่า 0.50 m เป็น λ/4)', en: 'Neighbouring quiet spots differ by λ: `λ = 0.75 − 0.25 = 0.50 m` (check: the first quiet spot is λ/2 = 0.25 m). `f = v/λ = 343/0.50 = 686 Hz`. (1372 takes 0.25 m as λ; 343 treats 0.50 m as λ/2; 172 treats it as λ/4.)' },
      lesson: 'tang/physics/sound',
      calc: { got: () => 343 / (0.75 - 0.25), want: 686 },
    },
    {
      id: 'q17',
      q: {
        th: 'เสียงความถี่ 500 Hz ในอากาศ (ρ = 1.20 kg/m³, v = 343 m/s) โมเลกุลอากาศสั่นด้วยแอมพลิจูด 1.0 × 10⁻⁶ m ความเข้มเสียงเท่าใด (ใช้ I = 2π²f²ρva₀²)',
        en: 'A 500 Hz sound in air (ρ = 1.20 kg/m³, v = 343 m/s) makes the air molecules vibrate with amplitude 1.0 × 10⁻⁶ m. What is its intensity? (Use I = 2π²f²ρva₀².)',
      },
      choices: ['6.5 × 10⁻⁴ W/m²', '2.0 × 10⁻³ W/m²', '4.1 × 10⁻⁶ W/m²', '2.0 × 10³ W/m²', NONE],
      answer: 1,
      explain: {
        th: '`I = 2π² × 500² × 1.20 × 343 × (1.0 × 10⁻⁶)² = 2 × 9.87 × 2.5 × 10⁵ × 411.6 × 10⁻¹² ≈ 2.0 × 10⁻³ W/m²` (ราว 93 dB) (6.5 × 10⁻⁴ ใช้ π แทน π², 4.1 × 10⁻⁶ ลืมยกกำลังสอง f, 2.0 × 10³ ลืมยกกำลังสอง a₀)',
        en: '`I = 2π² × 500² × 1.20 × 343 × (1.0 × 10⁻⁶)² = 2 × 9.87 × 2.5 × 10⁵ × 411.6 × 10⁻¹² ≈ 2.0 × 10⁻³ W/m²` (about 93 dB). (6.5 × 10⁻⁴ uses π instead of π²; 4.1 × 10⁻⁶ forgets to square f; 2.0 × 10³ forgets to square a₀.)',
      },
      lesson: 'tang/physics/sound',
      calc: { got: () => 2 * Math.PI ** 2 * 500 ** 2 * 1.2 * 343 * (1e-6) ** 2 * 1000, want: 2.0, tol: 0.05 },
    },
  ],
};

export const waves: Lesson[] = [wavesLesson, sound];
