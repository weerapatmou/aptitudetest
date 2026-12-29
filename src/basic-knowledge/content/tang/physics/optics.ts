import type { Lesson } from '../../../types';
import { NONE, PHY, SCHAUM, rad } from './groups';

// Tang · Physics · Light & optics: Schaum's College Physics ch. 36–40, one
// lesson per chapter in book order. Explanations, examples and quiz questions
// are written fresh for this site; the book only sets what must be covered.
//
// Sign convention for mirrors and lenses (the book's, repeated in every
// question that needs it):
//   s_o > 0 for a real object (in front of the mirror / lens);
//   s_i > 0 for a real image, s_i < 0 for a virtual image;
//   f > 0 for a concave mirror or converging lens, f < 0 for a convex mirror or
//   diverging lens (mirrors: f = R/2).
//   m = −s_i/s_o (negative = inverted); |m| = |s_i/s_o| = image size / object size.
// Constants: c = 3.00 × 10⁸ m/s unless a question says otherwise.

const c = 3.0e8;
/** Mirror / thin-lens equation solved for s_i. */
const img = (so: number, f: number) => 1 / (1 / f - 1 / so);
const deg = (x: number) => (x * 180) / Math.PI;

// ─── Ch. 36 · Reflection of light ────────────────────────────────────────────

const SIGN_MIRROR = {
  th: '**ข้อตกลงเครื่องหมาย (Sign convention) ของบทนี้:** `s_o` เป็นบวกเมื่อวัตถุอยู่หน้ากระจก (วัตถุจริง) · `s_i` เป็น **บวก** เมื่อเป็น **ภาพจริง** (อยู่หน้ากระจก) และเป็น **ลบ** เมื่อเป็น **ภาพเสมือน** (อยู่หลังกระจก) · `f` และ `R` เป็น **บวกสำหรับกระจกเว้า** และ **ลบสำหรับกระจกนูน**',
  en: '**Sign convention for this chapter:** `s_o` is positive for an object in front of the mirror (a real object) · `s_i` is **positive** for a **real image** (in front of the mirror) and **negative** for a **virtual image** (behind it) · `f` and `R` are **positive for a concave mirror** and **negative for a convex mirror**.',
};

const reflection: Lesson = {
  id: 'reflection',
  title: { th: 'การสะท้อนของแสง', en: 'Reflection of light' },
  summary: {
    th: 'ธรรมชาติของแสง กฎการสะท้อน กระจกเงาราบ (ภาพเสมือน เท่าวัตถุ กระจกครึ่งตัว) กระจกเว้าและกระจกนูน สมการกระจก 1/s_o + 1/s_i = 1/f = 2/R ข้อตกลงเครื่องหมาย และกำลังขยาย',
    en: 'The nature of light, the law of reflection, plane mirrors (virtual, same-size images, the half-height mirror), concave and convex mirrors, the mirror equation 1/s_o + 1/s_i = 1/f = 2/R, the sign convention and magnification.',
  },
  minutes: 35,
  group: PHY.optics,
  ref: SCHAUM(36),
  covers: ['S36:nature-of-light', 'S36:law-of-reflection', 'S36:plane-mirrors', 'S36:spherical-mirrors', 'S36:mirror-equation', 'S36:size-of-the-image'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Electromagnetic wave', th: 'คลื่นแม่เหล็กไฟฟ้า' },
        { en: 'Photon', th: 'โฟตอน (อนุภาคของแสง)' },
        { en: 'Ray', th: 'รังสีของแสง', note: { th: 'เส้นตรงที่ตั้งฉากกับหน้าคลื่น บอกทิศการเดินทางของพลังงาน', en: 'a line perpendicular to the wavefronts, showing the direction energy travels' } },
        { en: 'Wavefront', th: 'หน้าคลื่น' },
        { en: 'Normal', th: 'เส้นแนวฉาก', note: { th: 'เส้นที่ตั้งฉากกับผิวสะท้อน ณ จุดตกกระทบ มุมทุกมุมวัดจากเส้นนี้', en: 'the line perpendicular to the surface at the point of incidence; every angle is measured from it' } },
        { en: 'Angle of incidence / reflection', th: 'มุมตกกระทบ / มุมสะท้อน' },
        { en: 'Plane of incidence', th: 'ระนาบตกกระทบ' },
        { en: 'Specular (mirror) reflection', th: 'การสะท้อนแบบกระจก (ผิวเรียบ)' },
        { en: 'Diffuse reflection', th: 'การสะท้อนแบบกระจาย (ผิวขรุขระ)' },
        { en: 'Real image', th: 'ภาพจริง', note: { th: 'แสงไปรวมกันจริง รับบนฉากได้', en: 'light really converges there; it can be caught on a screen' } },
        { en: 'Virtual image', th: 'ภาพเสมือน', note: { th: 'แสงเพียงดูเหมือนมาจากจุดนั้น รับบนฉากไม่ได้', en: 'light only seems to come from there; no screen can catch it' } },
        { en: 'Erect (upright) / inverted', th: 'ภาพหัวตั้ง / ภาพหัวกลับ' },
        { en: 'Lateral inversion', th: 'การกลับซ้าย-ขวา' },
        { en: 'Concave mirror', th: 'กระจกเว้า (กระจกรวมแสง)' },
        { en: 'Convex mirror', th: 'กระจกนูน (กระจกกระจายแสง)' },
        { en: 'Principal (optical) axis', th: 'แกนมุขสำคัญ' },
        { en: 'Principal focus F / focal length f', th: 'จุดโฟกัสหลัก F / ความยาวโฟกัส f' },
        { en: 'Center of curvature C / radius of curvature R', th: 'จุดศูนย์กลางความโค้ง C / รัศมีความโค้ง R' },
        { en: 'Linear magnification', th: 'กำลังขยายเชิงเส้น', note: { th: 'ขนาดภาพ ÷ ขนาดวัตถุ', en: 'image size ÷ object size' } },
        { en: 'Optical lever', th: 'คานแสง', note: { th: 'กระจกหมุน θ รังสีสะท้อนหมุน 2θ', en: 'turn the mirror θ and the reflected ray turns 2θ' } },
      ],
    },

    { kind: 'heading', text: { th: '1. ธรรมชาติของแสง (Nature of light)', en: '1. The nature of light' } },
    {
      kind: 'text',
      body: {
        th: 'แสงเป็น **คลื่นแม่เหล็กไฟฟ้า (electromagnetic wave)** ชนิดหนึ่ง คือสนามไฟฟ้าและสนามแม่เหล็กที่สั่นและแผ่ออกไป เดินทางในสุญญากาศได้ด้วยอัตราเร็ว `c ≈ 3.00 × 10⁸ m/s` โดยไม่ต้องอาศัยตัวกลาง\n\nแต่แสงแสดงพฤติกรรม **สองแบบ** ที่ดูขัดกัน (wave–particle duality):\n\n- **แบบคลื่น:** เมื่อแสงผ่านกระจก เลนส์ ปริซึม หรือช่องแคบ เราอธิบายได้ครบด้วยแบบจำลองคลื่น (การสะท้อน การหักเห การแทรกสอด การเลี้ยวเบน)\n- **แบบอนุภาค:** เมื่ออะตอมปล่อยหรือดูดกลืนแสง พลังงานมาเป็นก้อนเล็ก ๆ ที่มีทิศทางชัดเจน เรียกว่า **โฟตอน (photon)** เหมือนกระแสอนุภาค (รายละเอียดอยู่ในบทฟิสิกส์ควอนตัม)\n\nในบทที่ 36–39 เราใช้ **ทัศนศาสตร์เชิงเรขาคณิต (geometric optics)** คือแทนแสงด้วย **รังสี (ray)** ซึ่งเป็นเส้นตรงตั้งฉากกับหน้าคลื่นและชี้ทิศที่พลังงานเดินทาง วิธีนี้ใช้ได้ดีเมื่อวัตถุที่แสงผ่านใหญ่กว่าความยาวคลื่นมาก ส่วนบทที่ 40 จะกลับไปใช้ความเป็นคลื่นของแสง',
        en: 'Light is an **electromagnetic wave**: oscillating electric and magnetic fields that spread out and travel through a vacuum at `c ≈ 3.00 × 10⁸ m/s` without needing any medium.\n\nYet light shows **two behaviours** that seem to clash (wave–particle duality):\n\n- **Wave-like:** when light passes mirrors, lenses, prisms or slits, the wave model explains everything (reflection, refraction, interference, diffraction).\n- **Particle-like:** when atoms emit or absorb light, the energy comes in small, localised, well-directed bundles called **photons**, as if light were a stream of particles (see the quantum physics chapter).\n\nChapters 36–39 use **geometric optics**: light is drawn as **rays**, straight lines perpendicular to the wavefronts that show the direction the energy travels. This works well when everything the light meets is much larger than its wavelength. Chapter 40 returns to the wave nature of light.',
      },
    },

    { kind: 'heading', text: { th: '2. กฎการสะท้อน (Law of reflection)', en: '2. The law of reflection' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อแสงตกกระทบผิวเรียบ (การสะท้อนแบบกระจก specular reflection) จะเป็นไปตามกฎสองข้อ:\n\n- **มุมตกกระทบ = มุมสะท้อน** `θ_i = θ_r` โดย **วัดจากเส้นแนวฉาก (normal)** ไม่ใช่จากผิวกระจก\n- รังสีตกกระทบ รังสีสะท้อน และเส้นแนวฉาก **อยู่ในระนาบเดียวกัน** (ระนาบตกกระทบ plane of incidence)\n\nผิวขรุขระ (กระดาษ ผนัง) ก็ยังทำตามกฎนี้ที่จุดเล็ก ๆ แต่ละจุด แต่เส้นแนวฉากชี้ไปคนละทิศ แสงจึงกระจายไปทุกทาง เรียกว่า **การสะท้อนแบบกระจาย (diffuse reflection)** ซึ่งทำให้เรามองเห็นวัตถุทั่วไปได้จากทุกมุม\n\n**ผลที่ออกสอบบ่อย:**\n\n- ถ้าโจทย์ให้มุมระหว่างรังสีกับ **ผิวกระจก** เป็น α มุมตกกระทบคือ `90° − α`\n- มุมระหว่างรังสีตกกระทบกับรังสีสะท้อน = `2θ_i`\n- **คานแสง (optical lever):** หมุนกระจกไปมุม θ เส้นแนวฉากหมุน θ ด้วย มุมตกกระทบเปลี่ยน θ และมุมสะท้อนก็เปลี่ยน θ รังสีสะท้อนจึงหมุนไป **2θ** ใช้วัดการหมุนเล็ก ๆ ได้ละเอียด (จุดแสงบนสเกลที่ห่าง L เลื่อนไป `L tan2θ`)\n- กระจกสองบานตั้งฉากกัน (90°) สะท้อนแสงกลับไปทิศตรงข้ามกับที่เข้ามาพอดี (หมุน 180°) ไม่ว่าจะเข้ามาที่มุมใด (ในระนาบที่ตั้งฉากกับรอยต่อ) หลักการนี้ขยายเป็นสามมิติคือ **ตัวสะท้อนแบบมุมลูกบาศก์ (corner reflector)** ที่ใช้ในเป้าเรดาร์และป้ายสะท้อนแสง\n- กระจกเงาราบสองบานทำมุม θ ต่อกัน จะเห็นภาพหลายภาพจากการสะท้อนต่อเนื่อง ถ้า `360°/θ` เป็นจำนวนคู่ จำนวนภาพ `N = 360°/θ − 1` (90° → 3 ภาพ, 60° → 5 ภาพ) และกระจกขนานกัน → ภาพไม่จำกัด\n- **กระจกขนานสองบาน** ห่างกัน D วัตถุอยู่ห่างกระจก A เป็นระยะ x: ภาพใกล้สุดสามภาพในกระจก A อยู่หลัง A เป็นระยะ `x`, `2D − x`, `2D + x` (ภาพของภาพสะท้อนไปมา) ส่วนในกระจก B ให้ใช้ระยะ D − x แทน x',
        en: 'When light meets a smooth surface (specular reflection) it obeys two rules:\n\n- **Angle of incidence = angle of reflection**, `θ_i = θ_r`, both **measured from the normal**, not from the mirror surface.\n- The incident ray, the reflected ray and the normal **lie in one plane** (the plane of incidence).\n\nA rough surface (paper, a wall) still obeys the law at each tiny patch, but the normals point every which way, so light scatters in all directions. This **diffuse reflection** is why we can see ordinary objects from any angle.\n\n**Results that are tested often:**\n\n- If a question gives the angle between the ray and the **mirror surface** as α, the angle of incidence is `90° − α`.\n- The angle between the incident and reflected rays is `2θ_i`.\n- **Optical lever:** turn the mirror through θ and the normal turns θ, so the angle of incidence changes by θ and so does the angle of reflection: the reflected ray swings through **2θ**. This measures tiny rotations (a spot on a scale a distance L away moves `L tan2θ`).\n- Two mirrors at 90° send a ray back exactly the way it came (turned 180°), whatever its angle (in the plane perpendicular to the join). In three dimensions this is the **corner reflector** used on radar targets and reflective signs.\n- Two plane mirrors at an angle θ make several images by repeated reflection. When `360°/θ` is an even number, the number of images is `N = 360°/θ − 1` (90° → 3 images, 60° → 5). Parallel mirrors give an endless row.\n- **Two parallel mirrors** a distance D apart, object x from mirror A: the three nearest images in mirror A lie `x`, `2D − x` and `2D + x` behind A (images of images bouncing back and forth). For mirror B use D − x in place of x.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎการสะท้อนและคานแสง', en: 'Law of reflection and the optical lever' },
      expr: 'θ_i = θ_r      mirror turns θ → reflected {ray} turns 2θ      spot moves L·tan2θ',
      vars: [
        { sym: 'θ_i, θ_r', meaning: { th: 'มุมตกกระทบและมุมสะท้อน วัดจากเส้นแนวฉาก', en: 'angles of incidence and reflection, measured from the normal' } },
        { sym: 'L', meaning: { th: 'ระยะจากกระจกถึงสเกล (m)', en: 'distance from the mirror to the scale (m)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'จำนวนภาพจากกระจกเงาราบสองบานทำมุม θ (เมื่อ 360°/θ เป็นจำนวนคู่)', en: 'Images in two plane mirrors at angle θ (when 360°/θ is even)' },
      expr: 'N = 360°/θ − 1',
    },

    { kind: 'heading', text: { th: '3. กระจกเงาราบ (Plane mirrors)', en: '3. Plane mirrors' } },
    {
      kind: 'text',
      body: {
        th: 'กระจกเงาราบให้ภาพที่มีลักษณะ:\n\n- **หัวตั้ง (erect)** และ **ขนาดเท่าวัตถุ**\n- อยู่ **หลังกระจกเป็นระยะเท่ากับวัตถุอยู่หน้ากระจก** (`s_i = −s_o` ตามข้อตกลงเครื่องหมาย)\n- เป็น **ภาพเสมือน (virtual)**: แสงไม่ได้ไปรวมกันที่หลังกระจกจริง เพียงแต่รังสีสะท้อนดูเหมือนแผ่ออกมาจากจุดนั้น จึงรับภาพบนฉากไม่ได้\n- **กลับซ้าย-ขวา (lateral inversion):** ยกมือขวา ภาพในกระจกยกมือซ้าย คำว่า AMBULANCE บนรถพยาบาลจึงเขียนกลับด้านเพื่อให้อ่านถูกในกระจกมองหลัง\n\n**ผลที่ใช้บ่อย:**\n\n- ยืนห่างกระจก d ภาพอยู่ห่างตัวเรา `2d` ถ้าจะถ่ายรูปตัวเองในกระจกต้องโฟกัสกล้องที่ระยะ 2d\n- เดินเข้าหากระจกด้วยอัตราเร็ว v ภาพเคลื่อนเข้าหาเราด้วยอัตราเร็ว `2v` (ภาพเคลื่อนเข้าหากระจก v และเราเองก็เคลื่อน v)\n- **กระจกที่สั้นที่สุดที่เห็นทั้งตัว** ยาว **ครึ่งหนึ่งของความสูงตัว** ขอบล่างอยู่สูงจากพื้น **ครึ่งหนึ่งของระดับสายตา** และขอบบนอยู่กึ่งกลางระหว่างตากับยอดศีรษะ ผลนี้ **ไม่ขึ้นกับระยะที่ยืน** (เพราะรังสีจากเท้าสะท้อนเข้าตาที่จุดกึ่งกลางความสูงระหว่างเท้ากับตาเสมอ)',
        en: 'A plane mirror forms an image that is:\n\n- **erect** and the **same size** as the object;\n- **as far behind the mirror as the object is in front** (`s_i = −s_o` in the sign convention);\n- **virtual**: no light actually meets behind the mirror; the reflected rays only seem to spread from there, so no screen can catch the image;\n- **laterally inverted**: raise your right hand and the image raises its left. That is why AMBULANCE is painted backwards, to read correctly in a rear-view mirror.\n\n**Results used often:**\n\n- Standing a distance d from the mirror, your image is `2d` from you. To photograph yourself in a mirror, focus the camera at 2d.\n- Walk toward a mirror at speed v and your image approaches you at `2v` (the image moves toward the mirror at v while you also move at v).\n- **The shortest mirror that shows your full height** is **half your height**. Its bottom edge is at **half your eye height** above the floor and its top edge midway between your eyes and the top of your head. This **does not depend on how far away you stand** (the ray from your feet always reflects into your eye at half the height between feet and eyes).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กระจกเงาราบ', en: 'Plane mirror' },
      expr: 's_i = −s_o      h_i = h_o      shortest full-length mirror = H/2, {bottom edge at (eye height)}/2',
      vars: [
        { sym: 's_i < 0', meaning: { th: 'ภาพเสมือนอยู่หลังกระจก', en: 'a virtual image behind the mirror' } },
        { sym: 'H', meaning: { th: 'ความสูงของคน (m)', en: 'height of the person (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '4. กระจกทรงกลม (Spherical mirrors)', en: '4. Spherical mirrors' } },
    {
      kind: 'text',
      body: {
        th: 'กระจกทรงกลมคือส่วนหนึ่งของผิวทรงกลมรัศมี R มีจุดศูนย์กลางความโค้ง **C** เส้นที่ผ่าน C และกึ่งกลางกระจกคือ **แกนมุขสำคัญ (principal axis)**\n\n- **กระจกเว้า (concave):** ผิวสะท้อนเว้าเข้าหาวัตถุ รังสีที่ขนานและอยู่ใกล้แกนสะท้อนไป **รวมกันจริง** ที่ **จุดโฟกัสหลัก F** (โฟกัสจริง)\n- **กระจกนูน (convex):** ผิวสะท้อนนูนออก รังสีขนานสะท้อน **กระจายออก** เหมือนแผ่มาจากจุด F หลังกระจก (โฟกัสเสมือน)\n\nF อยู่บนแกน **กึ่งกลางระหว่าง C กับกระจก** จึงได้ `f = R/2` (ใช้ได้กับรังสีใกล้แกน paraxial rays ถ้ารังสีอยู่ไกลแกนมาก โฟกัสจะเลอะ เรียกว่าความคลาดทรงกลม spherical aberration)\n\n**รังสีหลัก 3 เส้น** สำหรับเขียนแผนภาพหาภาพ (ใช้แค่ 2 เส้นก็พอ):\n\n1. รังสี **ขนานแกน** → สะท้อน **ผ่าน F** (กระจกนูน: สะท้อนออกเหมือนมาจาก F)\n2. รังสี **ผ่าน F** (หรือเล็งไปที่ F ของกระจกนูน) → สะท้อน **ขนานแกน**\n3. รังสี **ผ่าน C** (เล็งไปที่ C) → ตกตั้งฉากกับกระจก จึง **สะท้อนกลับทางเดิม** (หรือรังสีที่ตกที่จุดยอดกระจก สะท้อนทำมุมเท่ากันกับแกน)\n\nจุดที่รังสีสะท้อนตัดกันคือภาพจริง ถ้ารังสีสะท้อนกระจายออก ให้ต่อเส้นประไปข้างหลังกระจก จุดตัดคือภาพเสมือน',
        en: 'A spherical mirror is part of a sphere of radius R with **center of curvature C**. The line through C and the middle of the mirror is the **principal axis**.\n\n- **Concave mirror:** the reflecting side curves in toward the object. Rays parallel and close to the axis reflect to **really meet** at the **principal focus F** (a real focus).\n- **Convex mirror:** the reflecting side bulges out. Parallel rays reflect **spreading apart**, as if from a point F behind the mirror (a virtual focus).\n\nF lies on the axis **midway between C and the mirror**, so `f = R/2`. (This holds for paraxial rays, close to the axis. Rays far from the axis focus poorly: spherical aberration.)\n\n**Three principal rays** for drawing where the image is (any two will do):\n\n1. A ray **parallel to the axis** reflects **through F** (convex: reflects as if it came from F).\n2. A ray **through F** (or heading for F behind a convex mirror) reflects **parallel to the axis**.\n3. A ray **through C** (or heading for C) hits the mirror at right angles and **reflects straight back**. (Or: a ray hitting the vertex reflects at the same angle on the other side of the axis.)\n\nWhere the reflected rays cross is a real image. If they spread apart, extend them behind the mirror as dashed lines: where those cross is a virtual image.',
      },
    },
    {
      kind: 'table',
      caption: { th: 'ภาพจากกระจกเว้า (ความยาวโฟกัส f, R = 2f) ตามตำแหน่งวัตถุ และกระจกนูน', en: 'Images in a concave mirror (focal length f, R = 2f) by object position, and in a convex mirror' },
      head: [{ th: 'ตำแหน่งวัตถุ', en: 'Object position' }, { th: 'ตำแหน่งภาพ', en: 'Image position' }, { th: 'ลักษณะภาพ', en: 'Image' }],
      rows: [
        [{ th: 'ไกลมาก (อนันต์)', en: 'Very far (infinity)' }, { th: 'ที่ F', en: 'At F' }, { th: 'จริง หัวกลับ เล็กมาก (เป็นจุด)', en: 'Real, inverted, tiny (a point)' }],
        [{ th: 'เลย C ออกไป (s_o > 2f)', en: 'Beyond C (s_o > 2f)' }, { th: 'ระหว่าง F กับ C', en: 'Between F and C' }, { th: 'จริง หัวกลับ ย่อ', en: 'Real, inverted, reduced' }],
        [{ th: 'ที่ C (s_o = 2f)', en: 'At C (s_o = 2f)' }, { th: 'ที่ C', en: 'At C' }, { th: 'จริง หัวกลับ ขนาดเท่าวัตถุ', en: 'Real, inverted, same size' }],
        [{ th: 'ระหว่าง C กับ F', en: 'Between C and F' }, { th: 'เลย C ออกไป', en: 'Beyond C' }, { th: 'จริง หัวกลับ ขยาย', en: 'Real, inverted, enlarged' }],
        [{ th: 'ที่ F', en: 'At F' }, { th: 'อนันต์ (รังสีสะท้อนขนานกัน)', en: 'At infinity (rays leave parallel)' }, { th: 'ไม่เกิดภาพ', en: 'No image' }],
        [{ th: 'ระหว่าง F กับกระจก', en: 'Between F and the mirror' }, { th: 'หลังกระจก', en: 'Behind the mirror' }, { th: 'เสมือน หัวตั้ง ขยาย', en: 'Virtual, erect, enlarged' }],
        [{ th: 'กระจกนูน ที่ใดก็ได้', en: 'Convex mirror, anywhere' }, { th: 'หลังกระจก ระหว่างกระจกกับ F', en: 'Behind the mirror, between it and F' }, { th: 'เสมือน หัวตั้ง ย่อ เสมอ', en: 'Always virtual, erect, reduced' }],
      ],
    },
    {
      kind: 'text',
      body: {
        th: '**การใช้งาน:**\n\n- **กระจกเว้า:** กระจกแต่งหน้า/โกนหนวด (วัตถุอยู่ใน F จึงเห็นภาพหัวตั้งขยาย) กระจกทันตแพทย์ จานสะท้อนของไฟหน้ารถและ **ไฟลงจอด (landing light)** ของเครื่องบิน (วางหลอดไว้ที่ F แสงสะท้อนออกเป็นลำขนาน) กล้องโทรทรรศน์แบบสะท้อน และเตาแสงอาทิตย์\n- **กระจกนูน:** กระจกโค้งตามทางแยก กระจกกันขโมยในร้าน กระจกมองข้างรถ ("วัตถุในกระจกอยู่ใกล้กว่าที่เห็น") เพราะให้ **มุมมองกว้าง** และภาพหัวตั้งเสมอ แต่ภาพย่อจึงดูไกลกว่าจริง\n- **ในห้องนักบิน:** จอ **HUD (head-up display)** ใช้กระจกผสมภาพ (combiner) และชิ้นส่วนรวมแสงที่ทำให้ภาพสัญลักษณ์ **ไปอยู่ที่อนันต์ (collimated)** หลักการเดียวกับวางแหล่งแสงที่ F ของกระจกเว้า นักบินจึงเห็นตัวเลขซ้อนบนทิวทัศน์ข้างนอกโดยไม่ต้องปรับโฟกัสตา',
        en: '**Uses:**\n\n- **Concave:** make-up and shaving mirrors (the face is inside F, so the image is erect and enlarged), dentists’ mirrors, the reflectors of car headlights and aircraft **landing lights** (the lamp sits at F, so the reflected light leaves as a parallel beam), reflecting telescopes and solar furnaces.\n- **Convex:** corner mirrors at junctions, shop security mirrors and car wing mirrors ("objects in mirror are closer than they appear"). They give a **wide field of view** and an always-erect image, but the image is reduced, so things look farther away.\n- **In the cockpit:** a **HUD (head-up display)** uses a combiner and collimating optics that put the symbols **at infinity**, the same idea as a lamp at the focus of a concave mirror. The pilot sees the numbers laid over the outside view without refocusing.',
      },
    },
    {
      kind: 'figure',
      id: 'pop-mirror',
      params: { kind: 1, so: 40, f: 25 },
      caption: {
        th: 'ค่าเริ่มต้นคือกระจกเว้า f = 25 cm วัตถุห่าง 40 cm (ตัวอย่างข้อแรก) ลองลากวัตถุเข้ามาใน F ภาพจะพลิกเป็นภาพเสมือนหัวตั้งหลังกระจก แล้วสลับเป็นกระจกนูน: ไม่ว่าวัตถุอยู่ที่ใด ภาพเสมือนหัวตั้งย่อเสมอ',
        en: 'It starts at a concave mirror, f = 25 cm, object at 40 cm (the first example). Drag the object inside F: the image flips to a virtual, erect one behind the mirror. Switch to convex: wherever the object is, the image is always virtual, erect and reduced.',
      },
    },

    { kind: 'heading', text: { th: '5. สมการกระจก (Mirror equation)', en: '5. The mirror equation' } },
    {
      kind: 'text',
      body: {
        th: 'สมการเดียวใช้ได้ทั้งกระจกเว้าและกระจกนูน ขอแค่ใส่เครื่องหมายให้ถูก\n\n' +
          SIGN_MIRROR.th +
          '\n\n**ขั้นตอนทำโจทย์:** (1) แปลงหน่วยให้เหมือนกัน (2) ใส่เครื่องหมายของ f ตามชนิดกระจก (3) แก้หา `1/s_i = 1/f − 1/s_o` (4) อ่านความหมายจากเครื่องหมายของ s_i: บวก = ภาพจริงอยู่หน้ากระจก ลบ = ภาพเสมือนอยู่หลังกระจก\n\n**ทางลัด:** วัตถุไกลมาก (เช่น ดวงอาทิตย์) `1/s_o ≈ 0` ภาพจึงอยู่ที่ F พอดี (`s_i = f`) · กระจกเงาราบคือกรณี `R → ∞` (`1/f = 0`) ได้ `s_i = −s_o`\n\n**โจทย์ย้อนกลับ** (หาตำแหน่งวัตถุหรือชนิดกระจกจากกำลังขยาย) ให้เขียน s_i ในรูป s_o ก่อน เช่น "ภาพจริงขนาดครึ่งหนึ่ง" → `s_i = +s_o/2` · "ภาพหัวตั้งใหญ่ 3 เท่า" → ภาพเสมือน `s_i = −3s_o` · "ภาพหัวตั้งเล็กลง" → ต้องเป็นกระจกนูน (f ติดลบ) ถ้าโจทย์บอกแค่ "ขยาย 4 เท่า" โดยไม่บอกหัวตั้ง/หัวกลับ จะได้ **สองคำตอบ** (ภาพจริงและภาพเสมือน) ต้องเลือกตามสถานการณ์',
        en: 'One equation serves both concave and convex mirrors, as long as the signs are right.\n\n' +
          SIGN_MIRROR.en +
          '\n\n**Method:** (1) put everything in the same unit; (2) give f its sign for the mirror type; (3) solve `1/s_i = 1/f − 1/s_o`; (4) read the sign of s_i: positive = real image in front of the mirror, negative = virtual image behind it.\n\n**Shortcuts:** a very distant object (the Sun) has `1/s_o ≈ 0`, so the image sits at F (`s_i = f`). A plane mirror is the case `R → ∞` (`1/f = 0`), giving `s_i = −s_o`.\n\n**Working backwards** (finding the object position or the mirror type from a magnification): write s_i in terms of s_o first. "A real image half the size" → `s_i = +s_o/2`. "An erect image 3 times larger" → a virtual image, `s_i = −3s_o`. "An erect, smaller image" → it must be a convex mirror (negative f). If a question only says "magnified 4 times" without erect or inverted, there are **two answers** (real and virtual): choose by the situation.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการกระจก (ใช้กับกระจกเว้าและนูน)', en: 'Mirror equation (concave and convex)' },
      expr: '1/s_o + 1/s_i = 1/f = 2/R      f = R/2',
      vars: [
        { sym: 's_o', meaning: { th: 'ระยะวัตถุจากกระจก (บวกเมื่ออยู่หน้ากระจก)', en: 'object distance from the mirror (positive in front)' } },
        { sym: 's_i', meaning: { th: 'ระยะภาพ: บวก = ภาพจริง (หน้ากระจก) ลบ = ภาพเสมือน (หลังกระจก)', en: 'image distance: positive = real (in front), negative = virtual (behind)' } },
        { sym: 'f, R', meaning: { th: 'ความยาวโฟกัสและรัศมีความโค้ง: บวกสำหรับกระจกเว้า ลบสำหรับกระจกนูน', en: 'focal length and radius of curvature: positive for concave, negative for convex' } },
      ],
    },

    { kind: 'heading', text: { th: '6. ขนาดของภาพ (Size of the image)', en: '6. The size of the image' } },
    {
      kind: 'text',
      body: {
        th: 'จากสามเหลี่ยมคล้ายในแผนภาพรังสี (รังสีที่ตกที่จุดยอดกระจก) อัตราส่วนความสูงภาพต่อความสูงวัตถุเท่ากับอัตราส่วนระยะภาพต่อระยะวัตถุ หนังสือเขียนเป็น **กำลังขยายเชิงเส้น** `|s_i/s_o|` (ค่าบวกเสมอ บอกแค่ขนาด)\n\nหลายตำราใช้แบบมีเครื่องหมาย `m = −s_i/s_o`: m **ติดลบ = ภาพหัวกลับ** (ภาพจริง) m **เป็นบวก = ภาพหัวตั้ง** (ภาพเสมือน) และขนาด |m| เท่ากับของหนังสือพอดี ใช้แบบไหนก็ได้ แต่ให้บอกลักษณะภาพแยกด้วยคำพูดเสมอ\n\n- `|m| > 1` ภาพขยาย · `|m| < 1` ภาพย่อ · `|m| = 1` เท่าวัตถุ\n- **ภาพของวัตถุไกลมาก** เช่น ดวงอาทิตย์หรือดวงจันทร์ ใช้มุมแทนความสูง: วัตถุกินมุม α (เรเดียน) ภาพที่ F มีขนาด `h_i ≈ f·α` (เพราะรังสีผ่าน C ไม่หักเห มุมที่ C เท่ากัน) ใช้กับกระจกนูนได้เช่นกัน: ภาพเสมือนอยู่ที่ F หลังกระจก ขนาด `|f|·α` (เช่น ภาพดวงจันทร์บนลูกบอลโลหะขัดเงา)',
        en: 'Similar triangles in the ray diagram (the ray that hits the vertex) show that image height over object height equals image distance over object distance. The book writes the **linear magnification** as `|s_i/s_o|` (always positive; it gives the size only).\n\nMany texts use the signed form `m = −s_i/s_o`: **negative m = inverted** (a real image), **positive m = erect** (a virtual image), and |m| equals the book’s value. Either is fine, but always state the image’s nature in words as well.\n\n- `|m| > 1` enlarged · `|m| < 1` reduced · `|m| = 1` same size.\n- **The image of a very distant object** such as the Sun or Moon uses the angle instead of a height: if it spans an angle α (radians), its image at F is `h_i ≈ f·α` across (the ray through C is undeviated, so the angles at C match). It works for a convex mirror too: the virtual image sits at F behind the mirror, `|f|·α` across (e.g. the Moon seen in a polished metal ball).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังขยายเชิงเส้น', en: 'Linear magnification' },
      expr: '|m| = h_i/h_o = |s_i/s_o|      m = −s_i/s_o      h_i ≈ f·α (distant object)',
      vars: [
        { sym: 'h_i, h_o', meaning: { th: 'ความสูงภาพ ความสูงวัตถุ', en: 'image height, object height' } },
        { sym: 'm < 0', meaning: { th: 'ภาพหัวกลับ (ภาพจริง)', en: 'inverted image (real)' } },
        { sym: 'α', meaning: { th: 'มุมที่วัตถุไกลกินที่ตาเรา หน่วยเรเดียน', en: 'angle the distant object spans, in radians' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'วัตถุสูง 4.0 cm อยู่หน้ากระจกเว้ารัศมีความโค้ง 50 cm เป็นระยะ 40 cm ภาพอยู่ที่ใด (ข้อตกลง: s_i เป็นบวก = ภาพจริงหน้ากระจก, f เป็นบวกสำหรับกระจกเว้า)',
        en: 'A 4.0 cm tall object stands 40 cm in front of a concave mirror with a 50 cm radius of curvature. Where is the image? (Convention: s_i positive = real image in front of the mirror; f positive for a concave mirror.)',
      },
      choices: ['15.4 cm', '−200 cm', '66.7 cm', '−66.7 cm', NONE],
      answer: 2,
      steps: [
        { th: 'กระจกเว้า: `f = +R/2 = +25 cm` และ `s_o = +40 cm`', en: 'Concave: `f = +R/2 = +25 cm` and `s_o = +40 cm`.' },
        { th: '`1/s_i = 1/f − 1/s_o = 1/25 − 1/40 = (8 − 5)/200 = 3/200` → `s_i = +66.7 cm` ตอบ C', en: '`1/s_i = 1/f − 1/s_o = 1/25 − 1/40 = (8 − 5)/200 = 3/200` → `s_i = +66.7 cm`. Answer C.' },
        { th: 's_i เป็นบวก ภาพจริง หัวกลับ อยู่หน้ากระจก 66.7 cm ขนาด `|m| = 66.7/40 = 1.67` ภาพสูง `1.67 × 4.0 = 6.7 cm` (วัตถุอยู่ระหว่าง F กับ C ภาพจึงขยายและอยู่เลย C ตรงกับตาราง)', en: 's_i is positive: a real, inverted image 66.7 cm in front of the mirror, `|m| = 66.7/40 = 1.67`, so it is `1.67 × 4.0 = 6.7 cm` tall. (The object is between F and C, so the image is enlarged and beyond C, as the table says.)' },
        { th: '15.4 cm มาจากการบวก `1/25 + 1/40` แทนการลบ · −200 cm มาจากการใช้ f = R = 50 cm (ลืมหาร 2) · −66.7 cm คือเครื่องหมายผิด', en: '15.4 cm adds `1/25 + 1/40` instead of subtracting; −200 cm uses f = R = 50 cm (forgets to halve); −66.7 cm has the wrong sign.' },
      ],
      calc: { got: () => img(40, 50 / 2), want: 66.7, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'นักบินส่องกระจกเว้าสำหรับแต่งหน้าที่มีความยาวโฟกัส 25 cm โดยหน้าห่างกระจก 15 cm ภาพของหน้ามีลักษณะอย่างไร (ข้อตกลง: f เป็นบวกสำหรับกระจกเว้า, s_i ลบ = ภาพเสมือนหลังกระจก)',
        en: 'A pilot uses a concave grooming mirror of focal length 25 cm, with her face 15 cm from it. What is the image of her face like? (Convention: f positive for a concave mirror; s_i negative = virtual image behind the mirror.)',
      },
      choices: [
        { th: 'ย่อ 0.63 เท่า หัวกลับ ภาพจริง', en: '0.63×, inverted, real' },
        { th: 'ขยาย 2.5 เท่า หัวกลับ ภาพจริง', en: '2.5×, inverted, real' },
        { th: 'ขยาย 1.7 เท่า หัวตั้ง ภาพเสมือน', en: '1.7×, erect, virtual' },
        { th: 'ขยาย 2.5 เท่า หัวตั้ง ภาพเสมือน', en: '2.5×, erect, virtual' },
        NONE,
      ],
      answer: 3,
      steps: [
        { th: '`1/s_i = 1/25 − 1/15 = (3 − 5)/75 = −2/75` → `s_i = −37.5 cm` ติดลบ ภาพเสมือนอยู่หลังกระจก 37.5 cm', en: '`1/s_i = 1/25 − 1/15 = (3 − 5)/75 = −2/75` → `s_i = −37.5 cm`. Negative: a virtual image 37.5 cm behind the mirror.' },
        { th: '`m = −s_i/s_o = −(−37.5)/15 = +2.5` บวก = หัวตั้ง ขยาย 2.5 เท่า ตอบ D (หน้าอยู่ใน F ของกระจกเว้า จึงได้ภาพเสมือนหัวตั้งขยาย นี่คือเหตุผลที่กระจกแต่งหน้าเป็นกระจกเว้า)', en: '`m = −s_i/s_o = −(−37.5)/15 = +2.5`: positive = erect, enlarged 2.5 times. Answer D. (The face is inside F of a concave mirror, so the image is virtual, erect and enlarged: that is why grooming mirrors are concave.)' },
        { th: '0.63 เท่าหัวกลับมาจากการบวก `1/25 + 1/15` (ได้ s_i = 9.4 cm) · ขยาย 2.5 เท่าแต่หัวกลับคือขนาดถูกแต่อ่านเครื่องหมายผิด · 1.7 เท่าคือเอา f/s_o มาใช้ผิด', en: '0.63× inverted comes from adding `1/25 + 1/15` (s_i = 9.4 cm); 2.5× inverted has the right size but misreads the sign; 1.7× wrongly uses f/s_o.' },
      ],
      calc: { got: () => -img(15, 25) / 15, want: 2.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'กระจกนูนนิรภัยที่มุมโรงซ่อมบำรุงมีรัศมีความโค้ง 1.2 m รถลากเครื่องบินสูง 1.5 m อยู่ห่างกระจก 3.0 m ภาพของรถลากสูงเท่าใด (ข้อตกลง: f และ R เป็นลบสำหรับกระจกนูน)',
        en: 'A convex safety mirror at the corner of a hangar has a radius of curvature of 1.2 m. A 1.5 m tall aircraft tug is 3.0 m from the mirror. How tall is the tug’s image? (Convention: f and R are negative for a convex mirror.)',
      },
      choices: ['0.375 m', '0.25 m', '0.43 m', '0.50 m', NONE],
      answer: 1,
      steps: [
        { th: 'กระจกนูน: `f = R/2 = −1.2/2 = −0.60 m`', en: 'Convex: `f = R/2 = −1.2/2 = −0.60 m`.' },
        { th: '`1/s_i = 1/f − 1/s_o = −1/0.60 − 1/3.0 = −1.667 − 0.333 = −2.00` → `s_i = −0.50 m` (ภาพเสมือนหลังกระจก 0.50 m)', en: '`1/s_i = 1/f − 1/s_o = −1/0.60 − 1/3.0 = −1.667 − 0.333 = −2.00` → `s_i = −0.50 m` (a virtual image 0.50 m behind the mirror).' },
        { th: '`|m| = |s_i/s_o| = 0.50/3.0 = 1/6` ภาพสูง `1.5/6 = 0.25 m` หัวตั้ง ตอบ B', en: '`|m| = |s_i/s_o| = 0.50/3.0 = 1/6`, so the image is `1.5/6 = 0.25 m` tall and erect. Answer B.' },
        { th: '0.375 m คือใช้ f เป็นบวกเหมือนกระจกเว้า (s_i = +0.75 m) · 0.43 m คือใช้ f = R = −1.2 m ลืมหาร 2 · 0.50 m คือเอาระยะภาพมาตอบเป็นความสูง', en: '0.375 m treats f as positive like a concave mirror (s_i = +0.75 m); 0.43 m uses f = R = −1.2 m, forgetting to halve; 0.50 m gives the image distance instead of its height.' },
      ],
      calc: { got: () => (1.5 * Math.abs(img(3.0, -1.2 / 2))) / 3.0, want: 0.25, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'นักบินสูง 1.80 m ระดับตาสูงจากพื้น 1.68 m ต้องการเห็นชุดเครื่องแบบเต็มตัวในกระจกเงาราบที่ติดผนังแนวดิ่ง กระจกต้องยาวอย่างน้อยเท่าใด และขอบล่างต้องสูงจากพื้นเท่าใด',
        en: 'A 1.80 m tall pilot, eyes 1.68 m above the floor, wants to see her whole uniform in a vertical plane mirror on the wall. What is the shortest mirror she needs, and how high above the floor must its bottom edge be?',
      },
      choices: [
        { th: 'ยาว 0.90 m ขอบล่างสูง 0.84 m', en: '0.90 m long, bottom edge 0.84 m up' },
        { th: 'ยาว 1.80 m ขอบล่างอยู่ที่พื้น', en: '1.80 m long, bottom edge at the floor' },
        { th: 'ยาว 0.90 m ขอบล่างสูง 0.90 m', en: '0.90 m long, bottom edge 0.90 m up' },
        { th: 'ยาว 0.84 m ขอบล่างสูง 0.84 m', en: '0.84 m long, bottom edge 0.84 m up' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: 'รังสีจากเท้าสะท้อนเข้าตาที่จุดกึ่งกลางระหว่างระดับพื้นกับระดับตา (มุมตกกระทบ = มุมสะท้อน) ขอบล่าง = `1.68/2 = 0.84 m`', en: 'The ray from the feet reflects into the eye at the point halfway between floor and eye level (angle of incidence = angle of reflection), so the bottom edge is at `1.68/2 = 0.84 m`.' },
        { th: 'รังสีจากยอดศีรษะสะท้อนที่กึ่งกลางระหว่างตากับยอดศีรษะ: ขอบบน = `1.68 + (1.80 − 1.68)/2 = 1.74 m`', en: 'The ray from the top of the head reflects halfway between eyes and head-top: the top edge is at `1.68 + (1.80 − 1.68)/2 = 1.74 m`.' },
        { th: 'ความยาว = `1.74 − 0.84 = 0.90 m` = ครึ่งหนึ่งของความสูง ตอบ A และคำตอบนี้ไม่ขึ้นกับว่ายืนห่างกระจกเท่าใด', en: 'Length = `1.74 − 0.84 = 0.90 m`, half her height. Answer A. The answer does not depend on how far from the mirror she stands.' },
      ],
      calc: { got: () => 1.68 + (1.8 - 1.68) / 2 - 1.68 / 2, want: 0.9, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'เครื่องวัดแบบคานแสงมีกระจกเล็ก ๆ ที่หมุนไป 4.0° แสงสะท้อนตกบนสเกลตรงที่อยู่ห่างกระจก 1.5 m (เดิมแสงสะท้อนตั้งฉากกับสเกล) จุดแสงบนสเกลเลื่อนไปเท่าใด',
        en: 'In an optical-lever instrument, a small mirror turns through 4.0°. The reflected beam falls on a straight scale 1.5 m away (at first it met the scale at right angles). How far does the light spot move along the scale?',
      },
      choices: ['10.5 cm', '43.0 cm', '2.1 cm', '21.1 cm', NONE],
      answer: 3,
      steps: [
        { th: 'กระจกหมุน 4.0° รังสีสะท้อนหมุน `2 × 4.0° = 8.0°`', en: 'The mirror turns 4.0°, so the reflected ray turns `2 × 4.0° = 8.0°`.' },
        { th: 'ระยะที่จุดแสงเลื่อน `= L tan8.0° = 1.5 × 0.1405 = 0.211 m = 21.1 cm` ตอบ D', en: 'Spot displacement `= L tan8.0° = 1.5 × 0.1405 = 0.211 m = 21.1 cm`. Answer D.' },
        { th: '10.5 cm คือใช้มุม 4.0° ลืมคูณ 2 · 43.0 cm คือคูณ 2 ซ้ำสองครั้ง (16°) · 2.1 cm คือแปลงหน่วยผิด', en: '10.5 cm uses 4.0°, forgetting the factor 2; 43.0 cm doubles twice (16°); 2.1 cm is a unit slip.' },
      ],
      calc: { got: () => 1.5 * Math.tan(rad(2 * 4)) * 100, want: 21.1, tol: 0.05 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'รังสีแสงทำมุม 35° กับ **ผิว** กระจกเงาราบ มุมสะท้อนเท่าใด', en: 'A ray makes 35° with the **surface** of a plane mirror. What is the angle of reflection?' },
      choices: ['35°', '55°', '70°', '110°'],
      answer: 1,
      why: { th: 'มุมวัดจากเส้นแนวฉาก: มุมตกกระทบ = `90° − 35° = 55°` = มุมสะท้อน (70° คือมุมระหว่างรังสีทั้งสองถ้าคิดผิดว่า 35° เป็นมุมตกกระทบ)', en: 'Angles are measured from the normal: angle of incidence = `90° − 35° = 55°` = angle of reflection. (70° would be the angle between the rays if 35° were wrongly taken as the angle of incidence.)' },
      calc: { got: () => 90 - 35, want: 55 },
    },
    {
      kind: 'check',
      q: { th: 'เดินเข้าหากระจกเงาราบด้วยอัตราเร็ว 1.5 m/s ภาพเคลื่อนเข้าหาตัวเราด้วยอัตราเร็วเท่าใด', en: 'You walk toward a plane mirror at 1.5 m/s. How fast does your image approach you?' },
      choices: ['0.75 m/s', '1.5 m/s', '0 m/s', '3.0 m/s'],
      answer: 3,
      why: { th: 'ภาพอยู่หลังกระจกเท่ากับที่เราอยู่หน้ากระจก ระยะเรากับภาพ = 2d เมื่อ d ลดด้วยอัตรา 1.5 m/s ระยะ 2d ลดด้วยอัตรา `2 × 1.5 = 3.0 m/s`', en: 'The image is as far behind the mirror as you are in front, so you and your image are 2d apart. When d shrinks at 1.5 m/s, 2d shrinks at `2 × 1.5 = 3.0 m/s`.' },
      calc: { got: () => 2 * 1.5, want: 3.0 },
    },
    {
      kind: 'check',
      q: { th: 'กระจกโค้งที่ทางแยกหรือบนลานจอดเครื่องบินที่ต้องให้มุมมองกว้าง ใช้กระจกชนิดใด และให้ภาพแบบใด', en: 'A curved mirror at a junction or on an apron that must give a wide view is which type, and what image does it give?' },
      choices: [
        { th: 'กระจกนูน ภาพเสมือน หัวตั้ง ย่อ', en: 'Convex; virtual, erect, reduced' },
        { th: 'กระจกเว้า ภาพจริง หัวกลับ ย่อ', en: 'Concave; real, inverted, reduced' },
        { th: 'กระจกเว้า ภาพเสมือน หัวตั้ง ขยาย', en: 'Concave; virtual, erect, enlarged' },
        { th: 'กระจกนูน ภาพจริง หัวตั้ง ขยาย', en: 'Convex; real, erect, enlarged' },
      ],
      answer: 0,
      why: { th: 'กระจกนูนกระจายแสง เก็บมุมมองได้กว้าง และสำหรับวัตถุจริงให้ภาพเสมือน หัวตั้ง ย่อ เสมอ (กระจกนูนไม่เคยให้ภาพจริงของวัตถุจริง)', en: 'A convex mirror spreads light, so it takes in a wide field, and for a real object it always gives a virtual, erect, reduced image. (A convex mirror never gives a real image of a real object.)' },
    },
    {
      kind: 'check',
      q: { th: 'วางวัตถุไว้ที่จุดศูนย์กลางความโค้ง C ของกระจกเว้า ภาพเป็นอย่างไร', en: 'An object is placed at the center of curvature C of a concave mirror. What is the image?' },
      choices: [
        { th: 'ภาพเสมือน หัวตั้ง ขนาดเท่าวัตถุ หลังกระจก', en: 'Virtual, erect, same size, behind the mirror' },
        { th: 'ไม่เกิดภาพ (ภาพอยู่ที่อนันต์)', en: 'No image (it is at infinity)' },
        { th: 'ภาพจริง หัวกลับ ขนาดเท่าวัตถุ ที่ C', en: 'Real, inverted, same size, at C' },
        { th: 'ภาพจริง หัวกลับ ขยาย ที่ F', en: 'Real, inverted, enlarged, at F' },
      ],
      answer: 2,
      why: { th: '`s_o = 2f`: `1/s_i = 1/f − 1/(2f) = 1/(2f)` → `s_i = 2f` ภาพอยู่ที่ C เช่นกัน และ `m = −2f/(2f) = −1` หัวกลับขนาดเท่าวัตถุ (ไม่เกิดภาพเป็นกรณีวัตถุอยู่ที่ F)', en: '`s_o = 2f`: `1/s_i = 1/f − 1/(2f) = 1/(2f)` → `s_i = 2f`, also at C, and `m = −2f/(2f) = −1`: inverted, same size. ("No image" is the case of an object at F.)' },
    },
    {
      kind: 'check',
      q: { th: 'กระจกเงาราบสองบานตั้งทำมุม 60° ต่อกัน วางหลอดไฟเล็ก ๆ ไว้ระหว่างกระจก จะเห็นภาพของหลอดไฟกี่ภาพ', en: 'Two plane mirrors stand at 60° to each other with a small lamp between them. How many images of the lamp are seen?' },
      choices: ['6', '3', '2', '5'],
      answer: 3,
      why: { th: '`360°/60° = 6` เป็นจำนวนคู่ จำนวนภาพ `N = 6 − 1 = 5` (6 คือนับวัตถุจริงรวมไปด้วย)', en: '`360°/60° = 6`, an even number, so `N = 6 − 1 = 5` images. (6 counts the lamp itself as well.)' },
      calc: { got: () => 360 / 60 - 1, want: 5 },
    },
    {
      kind: 'check',
      q: { th: 'ไฟลงจอดของเครื่องบินต้องการลำแสงขนาน ควรวางหลอดไฟไว้ที่ใดของจานสะท้อนเว้า', en: 'An aircraft landing light needs a parallel beam. Where should the lamp sit in its concave reflector?' },
      choices: [
        { th: 'ที่จุดโฟกัส F', en: 'At the focus F' },
        { th: 'ที่จุดศูนย์กลางความโค้ง C', en: 'At the center of curvature C' },
        { th: 'ระหว่าง C กับ F', en: 'Between C and F' },
        { th: 'ชิดผิวกระจกให้มากที่สุด', en: 'As close to the mirror as possible' },
      ],
      answer: 0,
      why: { th: 'รังสีที่ออกจาก F สะท้อนขนานแกน (ย้อนทางของรังสีขนานที่สะท้อนไปรวมที่ F) หลอดที่ C จะได้แสงสะท้อนกลับมาที่ตัวหลอดเอง', en: 'Rays leaving F reflect parallel to the axis (the reverse of parallel rays reflecting through F). A lamp at C would just send light back onto itself.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อย:\n\n- วัดมุมจาก **เส้นแนวฉาก** เสมอ ถ้าโจทย์ให้มุมกับผิวกระจก ให้ลบออกจาก 90° ก่อน\n- `f = R/2` อย่าเอารัศมีไปใส่แทน f\n- เครื่องหมาย: กระจกนูน f **ติดลบ** และ s_i ติดลบ = ภาพเสมือนหลังกระจก\n- ภาพจริง ↔ หัวกลับ ↔ หน้ากระจก · ภาพเสมือน ↔ หัวตั้ง ↔ หลังกระจก (สำหรับวัตถุจริงหน้ากระจกเดียว)\n- "หัวตั้งแต่ย่อ" → กระจกนูนแน่นอน · "หัวตั้งและขยาย" → กระจกเว้า วัตถุอยู่ใน F\n- กระจกหมุน θ รังสีสะท้อนหมุน 2θ · กระจกเต็มตัว = ครึ่งความสูง ไม่ขึ้นกับระยะ',
        en: 'Common slips:\n\n- Always measure angles from the **normal**. If the question gives the angle with the surface, subtract from 90° first.\n- `f = R/2`. Never put the radius in place of f.\n- Signs: a convex mirror has **negative** f, and negative s_i means a virtual image behind the mirror.\n- Real ↔ inverted ↔ in front; virtual ↔ erect ↔ behind (for a real object and a single mirror).\n- "Erect but reduced" → certainly convex. "Erect and enlarged" → concave, object inside F.\n- Mirror turns θ, reflected ray turns 2θ. A full-length mirror is half your height, at any distance.',
      },
    },
    { kind: 'see', to: 'tang/physics/waves', label: { th: 'ทบทวน: คลื่นและหน้าคลื่น', en: 'Review: waves and wavefronts' } },
    { kind: 'see', to: 'tang/physics/refraction', label: { th: 'ต่อด้วย: การหักเหของแสง', en: 'Next up: refraction of light' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'รังสีตกกระทบกระจกเงาราบทำมุม 25° กับเส้นแนวฉาก มุมระหว่างรังสีตกกระทบกับรังสีสะท้อนเท่าใด', en: 'A ray strikes a plane mirror at 25° to the normal. What is the angle between the incident and reflected rays?' },
      choices: ['25°', '50°', '65°', '130°', NONE],
      answer: 1,
      explain: { th: '`θ_r = θ_i = 25°` ทั้งสองอยู่คนละข้างของเส้นแนวฉาก มุมระหว่างรังสี = `25° + 25° = 50°` (130° คือ `2 × 65°` จากการวัดมุมกับผิวกระจก)', en: '`θ_r = θ_i = 25°`, on opposite sides of the normal, so the rays are `25° + 25° = 50°` apart. (130° is `2 × 65°`, measuring from the surface.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => 2 * 25, want: 50 },
    },
    {
      id: 'q2',
      q: { th: 'ข้อใดอธิบายภาพในกระจกเงาราบได้ถูกต้อง', en: 'Which statement describes the image in a plane mirror?' },
      choices: [
        { th: 'ภาพจริง หัวกลับ ขนาดเท่าวัตถุ', en: 'Real, inverted, same size' },
        { th: 'ภาพเสมือน หัวตั้ง ย่อ อยู่ใกล้กระจกกว่าวัตถุ', en: 'Virtual, erect, reduced, closer to the mirror than the object' },
        { th: 'ภาพจริง หัวตั้ง รับบนฉากได้', en: 'Real, erect, can be caught on a screen' },
        { th: 'ภาพเสมือน หัวตั้ง ขนาดเท่าวัตถุ กลับซ้าย-ขวา อยู่หลังกระจกเท่ากับระยะวัตถุ', en: 'Virtual, erect, same size, left–right reversed, as far behind as the object is in front' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'กระจกเงาราบให้ภาพเสมือน (รับบนฉากไม่ได้) หัวตั้ง เท่าวัตถุ กลับซ้าย-ขวา และ `s_i = −s_o` ภาพย่อใกล้กระจกคือกระจกนูน', en: 'A plane mirror gives a virtual image (no screen catches it), erect, same size, laterally inverted, with `s_i = −s_o`. A reduced image closer to the mirror is what a convex mirror gives.' },
      lesson: 'tang/physics/reflection',
    },
    {
      id: 'q3',
      q: { th: 'ยืนห่างกระจกเงาราบ 2.5 m แล้วถ่ายรูปตัวเองในกระจก ต้องตั้งโฟกัสกล้องที่ระยะเท่าใด', en: 'Standing 2.5 m from a plane mirror, you photograph yourself in it. At what distance should the camera be focused?' },
      choices: ['5.0 m', '2.5 m', '1.25 m', '0 m', NONE],
      answer: 0,
      explain: { th: 'ภาพอยู่หลังกระจก 2.5 m กล้องอยู่หน้ากระจก 2.5 m ระยะจากกล้องถึงภาพ `2.5 + 2.5 = 5.0 m` (2.5 m คือโฟกัสที่ผิวกระจก)', en: 'The image is 2.5 m behind the mirror and the camera 2.5 m in front, so the image is `2.5 + 2.5 = 5.0 m` away. (2.5 m would focus on the glass.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => 2 * 2.5, want: 5.0 },
    },
    {
      id: 'q4',
      q: { th: 'กระจกเว้ารัศมีความโค้ง 80 cm วัตถุอยู่ห่าง 120 cm ภาพอยู่ห่างกระจกเท่าใด (ข้อตกลง: f บวกสำหรับกระจกเว้า, s_i บวก = ภาพจริง)', en: 'A concave mirror has an 80 cm radius of curvature. An object is 120 cm away. How far from the mirror is the image? (Convention: f positive for concave; s_i positive = real image.)' },
      choices: ['−60 cm', '30 cm', '60 cm', '240 cm', NONE],
      answer: 2,
      explain: { th: '`f = 40 cm`, `1/s_i = 1/40 − 1/120 = 2/120` → `s_i = +60 cm` ภาพจริง หัวกลับ ย่อครึ่งหนึ่ง (วัตถุเลย C) · 30 cm คือบวกกลับ · 240 cm คือใช้ f = R = 80 cm', en: '`f = 40 cm`, `1/s_i = 1/40 − 1/120 = 2/120` → `s_i = +60 cm`: real, inverted, half size (the object is beyond C). 30 cm adds instead of subtracting; 240 cm uses f = R = 80 cm.' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => img(120, 80 / 2), want: 60, tol: 1e-6 },
    },
    {
      id: 'q5',
      q: { th: 'วัตถุอยู่ห่างกระจกเว้าความยาวโฟกัส 20 cm เป็นระยะ 10 cm ระยะภาพ s_i เท่าใด (ข้อตกลง: s_i ลบ = ภาพเสมือนหลังกระจก)', en: 'An object is 10 cm from a concave mirror of focal length 20 cm. What is the image distance s_i? (Convention: s_i negative = virtual image behind the mirror.)' },
      choices: ['20 cm', '6.7 cm', '−6.7 cm', '−20 cm', NONE],
      answer: 3,
      explain: { th: '`1/s_i = 1/20 − 1/10 = −1/20` → `s_i = −20 cm` ภาพเสมือนหลังกระจก 20 cm หัวตั้ง ขยาย `m = +2` · 20 cm ลืมเครื่องหมาย · ±6.7 cm มาจากการบวก `1/20 + 1/10`', en: '`1/s_i = 1/20 − 1/10 = −1/20` → `s_i = −20 cm`: a virtual image 20 cm behind the mirror, erect, `m = +2`. 20 cm drops the sign; ±6.7 cm comes from adding `1/20 + 1/10`.' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => img(10, 20), want: -20, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'กระจกนูนให้ภาพของวัตถุจริงแบบใด', en: 'What kind of image does a convex mirror give of a real object?' },
      choices: [
        { th: 'ขึ้นกับตำแหน่งวัตถุ อาจเป็นภาพจริงหรือภาพเสมือน', en: 'It depends on where the object is: real or virtual' },
        { th: 'ภาพเสมือน หัวตั้ง ย่อ เสมอ', en: 'Always virtual, erect and reduced' },
        { th: 'ภาพจริง หัวกลับ ย่อ เสมอ', en: 'Always real, inverted and reduced' },
        { th: 'ภาพเสมือน หัวตั้ง ขยาย เมื่อวัตถุอยู่ใกล้', en: 'Virtual, erect and enlarged when the object is close' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'กับกระจกนูน `f < 0` และ `s_o > 0` ทำให้ `1/s_i = 1/f − 1/s_o` ติดลบเสมอ ภาพจึงเป็นภาพเสมือน และ `|s_i| < s_o` ภาพย่อเสมอ การเปลี่ยนตำแหน่งวัตถุเปลี่ยนแค่ขนาด', en: 'For a convex mirror `f < 0` and `s_o > 0`, so `1/s_i = 1/f − 1/s_o` is always negative: the image is virtual, and `|s_i| < s_o`, so it is always reduced. Moving the object only changes the size.' },
      lesson: 'tang/physics/reflection',
    },
    {
      id: 'q7',
      q: { th: 'กระจกเงาราบในเครื่องมือวัดหมุนไป 7.5° ขณะที่ลำแสงตกกระทบคงทิศเดิม รังสีสะท้อนหมุนไปกี่องศา', en: 'A plane mirror in an instrument turns through 7.5° while the incident beam stays fixed. Through what angle does the reflected beam turn?' },
      choices: ['3.75°', '15°', '7.5°', '22.5°', NONE],
      answer: 1,
      explain: { th: 'เส้นแนวฉากหมุน 7.5° มุมตกกระทบและมุมสะท้อนเปลี่ยนอย่างละ 7.5° รังสีสะท้อนหมุน `2 × 7.5° = 15°` (7.5° คือคิดว่ารังสีหมุนเท่ากระจก · 3.75° คือหารสองแทนการคูณ)', en: 'The normal turns 7.5°, so the angles of incidence and reflection each change by 7.5° and the reflected ray turns `2 × 7.5° = 15°`. (7.5° assumes the ray turns as much as the mirror; 3.75° halves instead of doubling.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => 2 * 7.5, want: 15 },
    },
    {
      id: 'q8',
      q: { th: 'ต้องการใช้กระจกเว้าฉายภาพของหลอดไฟที่ขยาย 4 เท่าไปบนผนังซึ่งอยู่ห่างจากหลอดไฟ 6.0 m (หลอดไฟและผนังอยู่หน้ากระจกด้านเดียวกัน) รัศมีความโค้งของกระจกเท่าใด (ข้อตกลง: s_i บวก = ภาพจริงหน้ากระจก, R บวกสำหรับกระจกเว้า)', en: 'A concave mirror is to throw an image of a lamp, magnified 4 times, onto a wall 6.0 m from the lamp (lamp and wall both in front of the mirror). What radius of curvature is needed? (Convention: s_i positive = real image in front of the mirror; R positive for a concave mirror.)' },
      choices: ['3.2 m', '1.6 m', '2.4 m', '4.8 m', NONE],
      answer: 0,
      explain: { th: 'ภาพบนผนังเป็นภาพจริง `s_i = 4s_o` และผนังอยู่ไกลกว่าหลอด `s_i − s_o = 3s_o = 6.0 m` → `s_o = 2.0 m`, `s_i = 8.0 m` · `1/f = 1/2.0 + 1/8.0 = 5/8` → `f = 1.6 m`, `R = 2f = 3.2 m` (1.6 m คือตอบ f แทน R)', en: 'An image on a wall is real: `s_i = 4s_o`, and the wall is farther than the lamp: `s_i − s_o = 3s_o = 6.0 m` → `s_o = 2.0 m`, `s_i = 8.0 m`. `1/f = 1/2.0 + 1/8.0 = 5/8` → `f = 1.6 m`, so `R = 2f = 3.2 m`. (1.6 m gives f instead of R.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => 2 / (1 / (6 / 3) + 1 / ((4 * 6) / 3)), want: 3.2, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'กระจกนูนความยาวโฟกัส −15 cm ให้ภาพขนาด 1/4 ของวัตถุ วัตถุอยู่ห่างกระจกเท่าใด (ข้อตกลง: f ลบสำหรับกระจกนูน, ภาพเสมือน s_i < 0)', en: 'A convex mirror of focal length −15 cm forms an image one quarter the size of the object. How far is the object from the mirror? (Convention: f negative for convex; virtual image s_i < 0.)' },
      choices: ['60 cm', '11.25 cm', '45 cm', '3.75 cm', NONE],
      answer: 2,
      explain: { th: 'ภาพจากกระจกนูนเป็นภาพเสมือน `s_i = −s_o/4` แทนลงสมการ `1/s_o − 4/s_o = −3/s_o = −1/15` → `s_o = 45 cm` (ตรวจ: `s_i = −11.25 cm` ซึ่งคือตัวเลือก 11.25 cm ที่เป็นระยะภาพ ไม่ใช่ระยะวัตถุ)', en: 'A convex mirror’s image is virtual: `s_i = −s_o/4`. Then `1/s_o − 4/s_o = −3/s_o = −1/15` → `s_o = 45 cm`. (Check: `s_i = −11.25 cm`; the 11.25 cm choice is the image distance, not the object distance.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => -3 / (1 / -15), want: 45, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'กล้องโทรทรรศน์ใช้กระจกเว้ารัศมีความโค้ง 3.0 m ส่องดวงอาทิตย์ซึ่งกินมุม 0.53° ภาพของดวงอาทิตย์มีเส้นผ่านศูนย์กลางเท่าใด', en: 'A telescope’s concave mirror has a 3.0 m radius of curvature. It images the Sun, which spans 0.53°. What is the diameter of the Sun’s image?' },
      choices: ['27.8 mm', '0.80 mm', '13.9 mm', '795 mm', NONE],
      answer: 2,
      explain: { th: 'ดวงอาทิตย์ไกลมาก ภาพอยู่ที่ F: `f = R/2 = 1.5 m` · มุม `0.53° = 0.53 × π/180 = 9.25 × 10⁻³ rad` · ขนาดภาพ `h = fα = 1.5 × 9.25 × 10⁻³ = 0.0139 m = 13.9 mm` (27.8 mm ใช้ R แทน f · 795 mm ลืมแปลงองศาเป็นเรเดียน)', en: 'The Sun is very far, so the image is at F: `f = R/2 = 1.5 m`. Angle `0.53° = 0.53 × π/180 = 9.25 × 10⁻³ rad`. Size `h = fα = 1.5 × 9.25 × 10⁻³ = 0.0139 m = 13.9 mm`. (27.8 mm uses R instead of f; 795 mm forgets to convert degrees to radians.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => (3.0 / 2) * rad(0.53) * 1000, want: 13.9, tol: 0.05 },
    },
    {
      id: 'q11',
      q: { th: 'คนหนึ่งเห็นตัวเองเต็มตัวพอดีในกระจกเงาราบติดผนัง ถ้าเขาถอยห่างจากกระจกออกไปอีก ข้อใดถูก', en: 'A person can just see his full height in a wall-mounted plane mirror. If he steps farther back, which is true?' },
      choices: [
        { th: 'ยังเห็นเต็มตัวพอดีเหมือนเดิม เพราะความยาวกระจกที่ต้องใช้ไม่ขึ้นกับระยะ', en: 'He still just sees his full height: the mirror length needed does not depend on distance' },
        { th: 'เห็นได้มากกว่าตัวเอง เพราะภาพเล็กลง', en: 'He sees more than himself, because the image gets smaller' },
        { th: 'เห็นไม่เต็มตัว เพราะต้องใช้กระจกยาวขึ้น', en: 'He no longer sees all of himself: a longer mirror is needed' },
        { th: 'ภาพกลายเป็นภาพจริง', en: 'The image becomes real' },
        NONE,
      ],
      answer: 0,
      explain: { th: 'รังสีจากเท้าสะท้อนเข้าตาที่ครึ่งหนึ่งของระดับตาเสมอ และรังสีจากศีรษะสะท้อนที่กึ่งกลางระหว่างตากับศีรษะเสมอ ไม่ว่าอยู่ห่างเท่าใด ภาพในกระจกเงาราบมีขนาดเท่าวัตถุเสมอ (ที่ดูเล็กลงเพราะมุมที่ตาเห็นเล็กลง)', en: 'The ray from the feet always reflects at half the eye height, and the ray from the head always reflects midway between eyes and head-top, at any distance. A plane-mirror image is always the same size (it only looks smaller because it spans a smaller angle at the eye).' },
      lesson: 'tang/physics/reflection',
    },
    {
      id: 'q12',
      q: { th: 'กระจกส่องฟันของทันตแพทย์ให้ภาพหัวตั้งขยาย 3.0 เท่า เมื่อถือห่างฟัน 1.0 cm รัศมีความโค้งของกระจกเท่าใด (ข้อตกลง: ภาพหัวตั้ง = ภาพเสมือน s_i < 0)', en: 'A dentist’s mirror gives an erect image magnified 3.0 times when held 1.0 cm from a tooth. What is its radius of curvature? (Convention: erect image = virtual, s_i < 0.)' },
      choices: ['1.5 cm', '3.0 cm', '0.75 cm', '6.0 cm', NONE],
      answer: 1,
      explain: { th: 'ภาพหัวตั้งขยาย → ภาพเสมือน `s_i = −3.0 cm` · `1/f = 1/1.0 + 1/(−3.0) = 2/3` → `f = +1.5 cm` (บวก = กระจกเว้า) · `R = 2f = 3.0 cm` (1.5 cm คือตอบ f · 0.75 cm คือคิดเป็นภาพจริง s_i = +3.0 แล้วได้ f)', en: 'Erect and enlarged → virtual: `s_i = −3.0 cm`. `1/f = 1/1.0 + 1/(−3.0) = 2/3` → `f = +1.5 cm` (positive: concave). `R = 2f = 3.0 cm`. (1.5 cm gives f; 0.75 cm is f for a real image, s_i = +3.0.)' },
      lesson: 'tang/physics/reflection',
      calc: { got: () => 2 / (1 / 1.0 + 1 / -3.0), want: 3.0, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'กระจกเว้าความยาวโฟกัส 12 cm ต้องวางวัตถุห่างกระจกเท่าใดจึงได้ **ภาพจริงหัวกลับ** ขนาด 2 เท่าของวัตถุ (ข้อตกลง: f บวกสำหรับกระจกเว้า, s_i บวก = ภาพจริงหน้ากระจก)', en: 'Where must an object be placed in front of a concave mirror of focal length 12 cm to give a **real, inverted** image twice its size? (Convention: f positive for a concave mirror; s_i positive = real image in front of the mirror.)' },
      choices: ['6.0 cm', '24 cm', '36 cm', '8.0 cm', NONE],
      answer: 4,
      explain: { th: 'ภาพจริงขยาย 2 เท่า: `s_i = 2s_o` → `1/s_o + 1/(2s_o) = 3/(2s_o) = 1/12` → `s_o = 18 cm` ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (6.0 cm ให้ภาพเสมือนหัวตั้งขนาด 2 เท่า · 36 cm คือระยะภาพ · 24 cm คือจุด C ซึ่งให้ภาพเท่าวัตถุ)', en: 'A real image twice the size: `s_i = 2s_o` → `1/s_o + 1/(2s_o) = 3/(2s_o) = 1/12` → `s_o = 18 cm`, which is not listed, so the answer is "None of the above". (6.0 cm gives a virtual, erect image twice the size; 36 cm is the image distance; 24 cm is C, which gives a same-size image.)' },
      lesson: 'tang/physics/reflection',
    },
    {
      id: 'q14',
      q: { th: 'ปรากฏการณ์ใดแสดงว่าแสงมีพฤติกรรมแบบ **อนุภาค** (โฟตอน)', en: 'Which shows light behaving as **particles** (photons)?' },
      choices: [
        { th: 'แสงสะท้อนจากกระจกเงา', en: 'Light reflecting from a mirror' },
        { th: 'แสงหักเหเมื่อผ่านเลนส์', en: 'Light refracting through a lens' },
        { th: 'อะตอมปล่อยหรือดูดกลืนแสงเป็นก้อนพลังงาน', en: 'Atoms emitting or absorbing light in bundles of energy' },
        { th: 'แถบมืดสว่างจากสลิตคู่', en: 'Bright and dark bands from a double slit' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'การสะท้อน การหักเห และการแทรกสอดอธิบายด้วยแบบจำลองคลื่น แต่เมื่ออะตอมปล่อยหรือดูดกลืนแสง พลังงานมาเป็นก้อน ๆ (โฟตอน) ซึ่งเป็นพฤติกรรมแบบอนุภาค', en: 'Reflection, refraction and interference are explained by the wave model; when atoms emit or absorb light the energy comes in bundles (photons), which is particle behaviour.' },
      lesson: 'tang/physics/reflection',
    },
  ],
};

// ─── Ch. 37 · Refraction of light ────────────────────────────────────────────

/** Snell's law: refraction angle (degrees) from n1 sinθ1 = n2 sinθ2. */
const snell = (n1: number, a1: number, n2: number) => deg(Math.asin((n1 * Math.sin(rad(a1))) / n2));

const refraction: Lesson = {
  id: 'refraction',
  title: { th: 'การหักเหของแสง', en: 'Refraction of light' },
  summary: {
    th: 'อัตราเร็วแสงในตัวกลาง ดัชนีหักเห n = c/v และดัชนีหักเหสัมพัทธ์ การเบนเข้า/ออกจากเส้นแนวฉาก กฎของสเนลล์ ความลึกปรากฏ มุมวิกฤตและการสะท้อนกลับหมด (ใยแก้วนำแสง ปริซึมในกล้องสองตา) และการกระจายแสงของปริซึม',
    en: 'The speed of light in materials, the index of refraction n = c/v and the relative index, bending toward or away from the normal, Snell’s law, apparent depth, the critical angle and total internal reflection (optical fibres, binocular prisms), and dispersion by a prism.',
  },
  minutes: 35,
  group: PHY.optics,
  ref: SCHAUM(37),
  covers: ['S37:speed-of-light', 'S37:index-of-refraction', 'S37:refraction', 'S37:snell-s-law', 'S37:critical-angle-for-total-internal-reflection', 'S37:prism'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Speed of light in vacuum (c)', th: 'อัตราเร็วแสงในสุญญากาศ', note: { th: 'c = 2.998 × 10⁸ ≈ 3.00 × 10⁸ m/s', en: 'c = 2.998 × 10⁸ ≈ 3.00 × 10⁸ m/s' } },
        { en: 'Medium (pl. media)', th: 'ตัวกลาง' },
        { en: 'Index of refraction (n)', th: 'ดัชนีหักเห', note: { th: 'n = c/v ไม่มีหน่วย มีค่า ≥ 1', en: 'n = c/v, no unit, always ≥ 1' } },
        { en: 'Relative index of refraction', th: 'ดัชนีหักเหสัมพัทธ์', note: { th: 'ของตัวกลาง 1 เทียบกับตัวกลาง 2 = n₁/n₂', en: 'of material 1 with respect to material 2 = n₁/n₂' } },
        { en: 'Optically denser medium', th: 'ตัวกลางที่หนาแน่นทางแสงกว่า (n มากกว่า แสงช้ากว่า)' },
        { en: 'Refraction', th: 'การหักเห' },
        { en: 'Angle of incidence / angle of refraction (transmission)', th: 'มุมตกกระทบ / มุมหักเห' },
        { en: "Snell's law", th: 'กฎของสเนลล์' },
        { en: 'Apparent depth', th: 'ความลึกปรากฏ' },
        { en: 'Critical angle (θ_c)', th: 'มุมวิกฤต' },
        { en: 'Total internal reflection (TIR)', th: 'การสะท้อนกลับหมด' },
        { en: 'Internal / external reflection', th: 'การสะท้อนภายใน (จาก n มากไป n น้อย) / ภายนอก' },
        { en: 'Optical fibre (light pipe)', th: 'ใยแก้วนำแสง' },
        { en: 'Prism', th: 'ปริซึม' },
        { en: 'Dispersion', th: 'การกระจายแสง (แยกสี)', note: { th: 'n ขึ้นกับความยาวคลื่น แต่ละสีจึงหักเหไม่เท่ากัน', en: 'n depends on wavelength, so each colour bends differently' } },
        { en: 'Spectrum', th: 'สเปกตรัม' },
        { en: 'Angle of deviation', th: 'มุมเบี่ยงเบน' },
        { en: 'Mirage', th: 'มิราจ (ภาพลวงตาจากการหักเหในอากาศร้อน)' },
      ],
    },

    { kind: 'heading', text: { th: '1. อัตราเร็วของแสง (Speed of light)', en: '1. The speed of light' } },
    {
      kind: 'text',
      body: {
        th: 'แสงเดินทางเร็วที่สุดในสุญญากาศ `c = 2.998 × 10⁸ m/s` (ใช้ `3.00 × 10⁸ m/s` ในการคำนวณ) ในตัวกลางอื่นแสงช้าลง: ในอากาศ `c/1.0003` (แทบเท่า c) ในน้ำ `c/1.33` ในแก้วทั่วไปประมาณ `c/1.5`\n\nในระดับจุลภาค แสงคือโฟตอนซึ่งเดินทางด้วยอัตราเร็ว c เสมอ ที่ "ดูช้าลง" ในตัวกลางเป็นเพราะอะตอมดูดกลืนและปล่อยแสงต่อ ๆ กันไป ทำให้ใช้เวลาผ่านตัวกลางนานขึ้น\n\n**สิ่งที่เปลี่ยนและไม่เปลี่ยนเมื่อแสงข้ามรอยต่อ:**\n\n- **ความถี่ f ไม่เปลี่ยน** เพราะจำนวนยอดคลื่นที่เข้ารอยต่อในหนึ่งวินาทีต้องเท่ากับจำนวนที่ออก (สีของแสงจึงไม่เปลี่ยนเมื่อเข้าน้ำ)\n- **อัตราเร็วลดลง** `v = c/n`\n- **ความยาวคลื่นสั้นลง** ตามอัตราเร็ว `λ_n = v/f = λ₀/n`\n- เวลาที่แสงผ่านแผ่นหนา x: `t = x/v = nx/c`',
        en: 'Light is fastest in a vacuum, `c = 2.998 × 10⁸ m/s` (use `3.00 × 10⁸ m/s` in calculations). In other materials it is slower: in air `c/1.0003` (almost c), in water `c/1.33`, in ordinary glass about `c/1.5`.\n\nOn a microscopic level light is photons, which always travel at c. The apparent slowing in a material comes from atoms absorbing and re-emitting the light one after another, so crossing the material takes longer.\n\n**What changes and what does not when light crosses a boundary:**\n\n- **The frequency f does not change**: as many crests must leave the boundary each second as arrive (which is why light keeps its colour entering water).\n- **The speed drops**: `v = c/n`.\n- **The wavelength shrinks** with the speed: `λ_n = v/f = λ₀/n`.\n- Time for light to cross a slab of thickness x: `t = x/v = nx/c`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'อัตราเร็ว ความยาวคลื่น และความถี่ในตัวกลาง', en: 'Speed, wavelength and frequency in a material' },
      expr: 'v = c/n      λ_n = λ₀/n      f = c/λ₀ (unchanged)      t = n·x/c',
      vars: [
        { sym: 'c', meaning: { th: 'อัตราเร็วแสงในสุญญากาศ 3.00 × 10⁸ m/s', en: 'speed of light in vacuum, 3.00 × 10⁸ m/s' } },
        { sym: 'λ₀', meaning: { th: 'ความยาวคลื่นในสุญญากาศ (หรือในอากาศ)', en: 'wavelength in vacuum (or air)' } },
        { sym: 'λ_n', meaning: { th: 'ความยาวคลื่นในตัวกลางดัชนี n', en: 'wavelength in the material of index n' } },
        { sym: 'x', meaning: { th: 'ความหนาที่แสงผ่าน (m)', en: 'thickness crossed (m)' } },
      ],
    },

    { kind: 'heading', text: { th: '2. ดัชนีหักเห (Index of refraction)', en: '2. The index of refraction' } },
    {
      kind: 'text',
      body: {
        th: '**ดัชนีหักเหสัมบูรณ์ (absolute index)** ของวัสดุ คืออัตราส่วนอัตราเร็วแสงในสุญญากาศต่ออัตราเร็วในวัสดุ `n = c/v` ไม่มีหน่วย และ **ไม่น้อยกว่า 1** (สุญญากาศ n = 1 พอดี) ยิ่ง n มาก แสงยิ่งช้า เรียกว่าตัวกลาง "หนาแน่นทางแสง" กว่า (ไม่จำเป็นต้องหนาแน่นทางมวล)\n\nค่าที่ควรจำ: สุญญากาศ 1 · อากาศ 1.0003 (ใช้ 1.00) · น้ำ 1.33 (≈ 4/3) · แก้ว ~1.5 · เพชร 2.42\n\n**ดัชนีหักเหสัมพัทธ์ (relative index)** ของวัสดุ 1 เทียบกับวัสดุ 2 คือ `n₁/n₂ = v₂/v₁` เช่น แก้ว (1.50) เทียบกับน้ำ (1.33) = 1.13',
        en: 'The **absolute index of refraction** of a material is the speed of light in vacuum over its speed in the material, `n = c/v`. It has no unit and is **never less than 1** (vacuum is exactly 1). The larger n, the slower the light: the material is "optically denser" (not necessarily denser in mass).\n\nValues to know: vacuum 1 · air 1.0003 (use 1.00) · water 1.33 (≈ 4/3) · glass ~1.5 · diamond 2.42.\n\nThe **relative index** of material 1 with respect to material 2 is `n₁/n₂ = v₂/v₁`. For example glass (1.50) relative to water (1.33) is 1.13.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ดัชนีหักเหสัมบูรณ์และสัมพัทธ์', en: 'Absolute and relative index' },
      expr: 'n = c/v      n₁₂ = n₁/n₂ = v₂/v₁',
      vars: [
        { sym: 'v', meaning: { th: 'อัตราเร็วแสงในวัสดุ (m/s)', en: 'speed of light in the material (m/s)' } },
        { sym: 'n₁₂', meaning: { th: 'ดัชนีของวัสดุ 1 เทียบกับวัสดุ 2', en: 'index of material 1 relative to material 2' } },
      ],
    },

    { kind: 'heading', text: { th: '3. การหักเห (Refraction)', en: '3. Refraction' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อรังสีแสงผ่านรอยต่อของตัวกลางสองชนิดที่ n ต่างกัน **อย่างเฉียง** รังสีจะเบน เรียกว่า **การหักเห** มุมตกกระทบ θ₁ และมุมหักเห θ₂ วัดจาก **เส้นแนวฉาก** และรังสีตกกระทบ รังสีหักเห และเส้นแนวฉากอยู่ในระนาบเดียวกัน\n\n- เข้าตัวกลางที่ **n มากกว่า** (ช้าลง) → **เบนเข้าหาเส้นแนวฉาก** (θ₂ < θ₁)\n- เข้าตัวกลางที่ **n น้อยกว่า** (เร็วขึ้น) → **เบนออกจากเส้นแนวฉาก** (θ₂ > θ₁)\n- ตกตั้งฉากกับรอยต่อ (θ₁ = 0) → **ไม่เบน** แม้อัตราเร็วจะเปลี่ยน\n\n**ทำไมถึงเบน:** นึกถึงแถวทหารเดินจากถนนลาดยางลงทรายเป็นแนวเฉียง ปลายแถวที่ลงทรายก่อนเดินช้าลงก่อน แถวจึงหมุนเลี้ยวเข้าหาเส้นแนวฉาก หน้าคลื่นแสงก็เช่นกัน ที่รอยต่อแสงส่วนหนึ่งยังสะท้อนกลับด้วยเสมอ\n\n**ทางเดินแสงย้อนกลับได้ (reversibility):** ถ้ากลับทิศรังสี แสงจะเดินตามเส้นทางเดิมย้อนกลับ\n\n**ความลึกปรากฏ (apparent depth):** มองวัตถุในน้ำจากด้านบนเกือบตรง ๆ รังสีที่ออกจากน้ำเบนออกจากเส้นแนวฉาก ตาจึงเห็นวัตถุตื้นกว่าจริง `d′ = d/n` (สำหรับการมองใกล้แนวดิ่ง เพราะใช้ tanθ ≈ sinθ ที่มุมเล็ก) สระลึก 2.0 m ดูลึกแค่ 1.5 m · ถ้ามีหลายชั้น `d′ = d₁/n₁ + d₂/n₂ + …` · กล้องจุลทรรศน์ใช้หาดัชนีหักเหได้: ระยะที่ต้องเลื่อนกล้องจากผิวบนไปผิวล่างของแผ่นแก้ว คือความหนาปรากฏ `t/n` · แท่งไม้ที่จุ่มน้ำดูหักงอขึ้นที่ผิวน้ำ ด้วยเหตุผลเดียวกัน: ทุกจุดใต้น้ำดูตื้นขึ้น n เท่าแต่ตำแหน่งแนวนอนเท่าเดิม จึงได้ `tan(มุมจริงกับผิวน้ำ) = n × tan(มุมที่เห็น)` · **กระจกเงาเคลือบด้านหลัง (back-silvered mirror)** แก้วหนา t: ผิวเงินดูอยู่ลึกจากผิวหน้าเพียง `t/n` ถ้าเรายืนห่างผิวหน้า s ภาพจะอยู่หลัง "ผิวเงินที่ปรากฏ" เป็นระยะ `s + t/n` คือห่างหลังผิวหน้า `s + 2t/n`\n\n**การหักเหในบรรยากาศ (สำคัญต่อนักบิน):** ความหนาแน่นอากาศลดลงตามความสูง n ของอากาศจึงลดลงทีละน้อย รังสีจากดาวหรือดวงอาทิตย์โค้งลงเล็กน้อย เราจึงเห็นดวงอาทิตย์ **สูงกว่าตำแหน่งจริง** และยังเห็นดวงอาทิตย์ตอนตกได้อีกครู่หนึ่งหลังจากที่มันอยู่ใต้ขอบฟ้าทางเรขาคณิตแล้ว · **มิราจบนรันเวย์ร้อน:** อากาศชิดพื้นร้อนกว่า n ต่ำกว่า รังสีจากท้องฟ้าที่พุ่งลงจึงโค้งขึ้นเข้าตา พื้นไกล ๆ จึงดูเหมือนมีน้ำนอง (ไม่มีน้ำจริง ไม่ใช่การสะท้อนจากน้ำ)',
        en: 'When a ray crosses **obliquely** from one material to another of different n, it bends: **refraction**. The angle of incidence θ₁ and angle of refraction θ₂ are measured from the **normal**, and the incident ray, refracted ray and normal lie in one plane.\n\n- Into **larger n** (slower) → **bends toward the normal** (θ₂ < θ₁).\n- Into **smaller n** (faster) → **bends away from the normal** (θ₂ > θ₁).\n- Hitting the boundary along the normal (θ₁ = 0) → **no bending**, even though the speed changes.\n\n**Why it bends:** picture a marching column crossing obliquely from tarmac onto sand. The end that reaches the sand first slows first, so the column swings toward the normal. Light’s wavefronts do the same. Some light is always reflected at the boundary too.\n\n**Reversibility:** reverse a ray and the light retraces exactly the same path.\n\n**Apparent depth:** look almost straight down at something under water. The rays leaving the water bend away from the normal, so the object looks shallower than it is: `d′ = d/n` (for near-vertical viewing, using tanθ ≈ sinθ at small angles). A 2.0 m pool looks 1.5 m deep. With several layers, `d′ = d₁/n₁ + d₂/n₂ + …`. A microscope can measure n: the distance it must be lowered to refocus from the top to the bottom of a glass plate is the apparent thickness `t/n`. A stick dipped in water looks bent up at the surface for the same reason: every underwater point looks n times shallower while its horizontal position stays put, so `tan(true angle with the surface) = n × tan(apparent angle)`. A **back-silvered mirror** of glass thickness t: the silvering appears only `t/n` behind the front face. Standing s in front of the front face, your image is `s + t/n` behind the apparent silvering, i.e. `s + 2t/n` behind the front face.\n\n**Refraction in the atmosphere (matters to pilots):** air gets thinner with height, so its n falls slowly. Rays from stars or the Sun curve down slightly, so we see the Sun **higher than it really is**, and can still see the setting Sun for a short while after it is geometrically below the horizon. **A mirage on a hot runway:** the air next to the hot surface is warmer, with lower n, so rays from the sky heading down curve up into the eye. The far runway looks wet (there is no water; it is not a reflection from water).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความลึกปรากฏ (มองเกือบตั้งฉาก)', en: 'Apparent depth (viewed near the normal)' },
      expr: 'd′ = d/n      d′ = d₁/n₁ + d₂/n₂ + …',
      vars: [
        { sym: 'd', meaning: { th: 'ความลึกจริง', en: 'real depth' } },
        { sym: 'd′', meaning: { th: 'ความลึกที่ตาเห็น (มองจากอากาศ)', en: 'depth as seen from air' } },
      ],
    },

    { kind: 'heading', text: { th: "4. กฎของสเนลล์ (Snell's law)", en: "4. Snell's law" } },
    {
      kind: 'text',
      body: {
        th: 'ปริมาณ `n sinθ` มีค่าเท่ากันทั้งสองข้างของรอยต่อ:\n\n`n₁ sinθ₁ = n₂ sinθ₂`\n\nสมการนี้ใช้ได้ทั้งสองทิศ (สอดคล้องกับการย้อนทางเดินแสง)\n\n**วิธีทำ:** เขียนเส้นแนวฉาก แปลงมุมให้วัดจากเส้นแนวฉาก แล้วแก้ `sinθ₂ = n₁ sinθ₁ / n₂` ถ้าได้ค่ามากกว่า 1 แปลว่าไม่มีรังสีหักเห (การสะท้อนกลับหมด หัวข้อถัดไป)\n\n**แผ่นขนานหลายชั้น:** แสงผ่านชั้นน้ำมันที่ลอยบนน้ำ `n_{อากาศ} sinθ_{อากาศ} = n_{น้ำมัน} sinθ_{น้ำมัน} = n_{น้ำ} sinθ_{น้ำ}` ชั้นกลางตัดทิ้งได้ มุมในน้ำจึงเหมือนไม่มีน้ำมันอยู่เลย และแผ่นแก้วหน้าขนาน (เช่น กระจกหน้าต่างห้องนักบิน) รังสีออกขนานกับรังสีเข้า แค่เลื่อนออกด้านข้างเล็กน้อย',
        en: 'The quantity `n sinθ` is the same on both sides of the boundary:\n\n`n₁ sinθ₁ = n₂ sinθ₂`\n\nIt works in either direction (matching the reversibility of rays).\n\n**Method:** draw the normal, make sure the angles are from the normal, then solve `sinθ₂ = n₁ sinθ₁ / n₂`. If this comes out above 1, there is no refracted ray (total internal reflection, next section).\n\n**Parallel layers:** light through oil floating on water obeys `n_air sinθ_air = n_oil sinθ_oil = n_water sinθ_water`. The middle layer drops out, so the angle in the water is as if the oil were not there. Through a parallel-sided slab (a cockpit window pane) the ray leaves parallel to the way it came in, only shifted sideways a little.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กฎของสเนลล์', en: "Snell's law" },
      expr: 'n₁ sinθ₁ = n₂ sinθ₂',
      vars: [
        { sym: 'θ₁, θ₂', meaning: { th: 'มุมตกกระทบและมุมหักเห วัดจากเส้นแนวฉาก', en: 'angles of incidence and refraction, from the normal' } },
        { sym: 'n₁, n₂', meaning: { th: 'ดัชนีหักเหของตัวกลางที่แสงมาและที่แสงไป', en: 'indices of the incident and transmitting materials' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-snell',
      params: { n1: 1.0, n2: 1.49, angle: 40 },
      caption: {
        th: 'ค่าเริ่มต้นคือแสงจากอากาศเข้ากระจกอะคริลิก n = 1.49 ที่ 40° (ตัวอย่างข้อแรก) ลองสลับให้ n₁ = 1.49, n₂ = 1.00 แล้วเพิ่มมุมเกิน 42.2° รังสีหักเหหายไป เหลือแต่รังสีสะท้อน นั่นคือการสะท้อนกลับหมด',
        en: 'It starts at light from air into acrylic, n = 1.49, at 40° (the first example). Swap to n₁ = 1.49, n₂ = 1.00 and raise the angle past 42.2°: the refracted ray vanishes and only the reflection is left. That is total internal reflection.',
      },
    },

    { kind: 'heading', text: { th: '5. มุมวิกฤตและการสะท้อนกลับหมด (Critical angle for total internal reflection)', en: '5. The critical angle for total internal reflection' } },
    {
      kind: 'text',
      body: {
        th: 'การสะท้อนที่รอยต่อเมื่อแสงมาจากตัวกลาง n น้อยไป n มาก เรียกว่า **การสะท้อนภายนอก (external reflection)** และเมื่อมาจาก n มากไป n น้อย เรียกว่า **การสะท้อนภายใน (internal reflection)**\n\nเมื่อแสงออกจากตัวกลาง n มาก (เช่น น้ำ แก้ว) ไป n น้อย (อากาศ) รังสีหักเหเบนออกจากเส้นแนวฉาก θ₂ > θ₁ ถ้าเพิ่ม θ₁ ไปเรื่อย ๆ จะถึงมุมหนึ่งที่ `θ₂ = 90°` (รังสีหักเหเลียดผิวรอยต่อ) มุมนั้นคือ **มุมวิกฤต θ_c** และถ้า θ₁ มากกว่า θ_c จะไม่มีรังสีหักเหเลย แสงสะท้อนกลับทั้งหมด เรียกว่า **การสะท้อนกลับหมด (total internal reflection, TIR)**\n\nจาก `n₁ sinθ_c = n₂ sin90°` ได้ `sinθ_c = n₂/n₁` เนื่องจาก sin มีค่าไม่เกิน 1 **TIR เกิดได้เฉพาะเมื่อ n₁ > n₂** (แสงจากตัวกลางหนาแน่นทางแสงไปยังตัวกลางที่โปร่งกว่า) เท่านั้น\n\nค่าที่ควรจำ (ออกสู่อากาศ): น้ำ 1.33 → 48.8° (ถ้าใช้ n = 4/3 ได้ 48.6°) · แก้ว 1.50 → 41.8° · เพชร 2.42 → 24.4° (มุมวิกฤตเล็ก แสงจึงสะท้อนวนในเพชรหลายครั้งก่อนออก เพชรจึงแวววาว)\n\n**การใช้งาน:**\n\n- **ใยแก้วนำแสง (optical fibre):** แสงสะท้อนกลับหมดซ้ำ ๆ ไปตามเส้นใย ใช้ในการสื่อสารข้อมูล กล้องส่องตรวจในร่างกาย (endoscope) และระบบควบคุมการบินด้วยแสง (fly-by-light) ถ้าแท่งแก้วมี `n > √2 ≈ 1.414` รังสีทุกเส้นที่เข้าทางปลายแท่งจะสะท้อนกลับหมดที่ผิวข้าง\n- **ปริซึมมุม 45°-45°-90°** ในกล้องสองตา (binoculars) และกล้องเพอริสโคป แสงตกที่ด้านยาวด้วยมุม 45° ถ้า θ_c < 45° (ต้องการ `n > 1/sin45° = 1.41` แก้วทั่วไปผ่าน) แสงจะสะท้อนกลับหมด เลี้ยว 90° หรือ 180° ได้ดีกว่ากระจกเงา (ไม่มีแสงสูญหาย)\n- **วงกลมแสงที่ผิวน้ำ:** หลอดไฟอยู่ก้นสระลึก d แสงออกจากน้ำได้เฉพาะในกรวยมุม θ_c จึงเห็นวงแสงรัศมี `R = d tanθ_c` (นักดำน้ำมองขึ้นจะเห็นท้องฟ้าทั้งหมดอัดอยู่ในวงนี้)',
        en: 'Reflection at a boundary when light comes from lower n toward higher n is **external reflection**; from higher n toward lower n it is **internal reflection**.\n\nWhen light leaves a high-n material (water, glass) for a low-n one (air), the refracted ray bends away from the normal, θ₂ > θ₁. Increase θ₁ and at some angle `θ₂ = 90°` (the refracted ray skims along the boundary). That angle is the **critical angle θ_c**. For θ₁ larger than θ_c there is no refracted ray at all; all the light is reflected: **total internal reflection (TIR)**.\n\nFrom `n₁ sinθ_c = n₂ sin90°`, `sinθ_c = n₂/n₁`. Since a sine cannot exceed 1, **TIR can only happen when n₁ > n₂** (from the optically denser material toward the less dense one).\n\nValues to know (into air): water 1.33 → 48.8° (48.6° with n = 4/3) · glass 1.50 → 41.8° · diamond 2.42 → 24.4° (so small that light bounces around inside many times before escaping, which is why diamonds sparkle).\n\n**Uses:**\n\n- **Optical fibres:** light is totally reflected again and again along the fibre: data links, medical endoscopes and fly-by-light flight controls. If a glass rod has `n > √2 ≈ 1.414`, every ray entering its flat end is totally reflected at the sides.\n- **45°-45°-90° prisms** in binoculars and periscopes: light meets the long face at 45°. If θ_c < 45° (needs `n > 1/sin45° = 1.41`, which ordinary glass passes), it is totally reflected, turning the beam 90° or 180° better than a silvered mirror (no light is lost).\n- **A circle of light on the water:** a lamp on the bottom of a pool of depth d can only send light out within a cone of half-angle θ_c, so a bright circle of radius `R = d tanθ_c` appears. (A diver looking up sees the whole sky squeezed into this circle.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'มุมวิกฤต (เกิด TIR เมื่อ n₁ > n₂ และ θ₁ > θ_c)', en: 'Critical angle (TIR when n₁ > n₂ and θ₁ > θ_c)' },
      expr: 'sinθ_c = n₂/n₁      R = d·tanθ_c (circle of light)      {fibre traps every ray if} n > √2',
      vars: [
        { sym: 'n₁', meaning: { th: 'ดัชนีของตัวกลางที่แสงอยู่ (ค่ามากกว่า)', en: 'index of the material the light is in (the larger one)' } },
        { sym: 'n₂', meaning: { th: 'ดัชนีของตัวกลางด้านนอก (ค่าน้อยกว่า) อากาศ = 1.00', en: 'index of the outside material (the smaller one); air = 1.00' } },
        { sym: 'd', meaning: { th: 'ความลึกของแหล่งแสงใต้ผิว', en: 'depth of the source below the surface' } },
      ],
    },

    { kind: 'heading', text: { th: '6. ปริซึม (Prism)', en: '6. The prism' } },
    {
      kind: 'text',
      body: {
        th: 'ดัชนีหักเหของวัสดุ **ขึ้นกับความยาวคลื่น** เล็กน้อย ในวัสดุเกือบทุกชนิด แสงความยาวคลื่นสั้น (ม่วง น้ำเงิน) มี n มากกว่าแสงความยาวคลื่นยาว (แดง) เมื่อแสงขาวผ่านปริซึม แต่ละสีจึงหักเหไม่เท่ากัน **สีแดงหักเหน้อยที่สุด สีม่วงหักเหมากที่สุด** แสงขาวแยกออกเป็นสเปกตรัม แดง แสด เหลือง เขียว น้ำเงิน คราม ม่วง เรียกว่า **การกระจายแสง (dispersion)** (รุ้งกินน้ำเกิดจากการกระจายแสงในหยดน้ำบวกการสะท้อนภายใน)\n\n**มุมเบี่ยงเบน (angle of deviation) D** คือมุมระหว่างรังสีเข้ากับรังสีออก วิธีคิดทีละผิว: ใช้กฎของสเนลล์ที่ผิวแรก หามุมตกกระทบที่ผิวที่สองจากรูปเรขาคณิต (มุมหักเหที่ผิวแรก + มุมตกกระทบที่ผิวที่สอง = มุมยอด A) แล้วใช้กฎของสเนลล์อีกครั้ง ถ้ารังสีเข้าตั้งฉากกับผิวแรก รังสีไม่เบนที่ผิวแรก มุมตกกระทบที่ผิวที่สองจึงเท่ากับมุมยอด A และ `D = θ_{ออก} − A`\n\nการที่ n ขึ้นกับสีเป็นสาเหตุของ **ความคลาดสี (chromatic aberration)** ในเลนส์ด้วย (แต่ละสีโฟกัสคนละจุด แก้ได้ด้วยเลนส์อะโครแมติก บทถัดไป)',
        en: 'A material’s index of refraction **depends slightly on wavelength**. In nearly every material, short wavelengths (violet, blue) have a larger n than long ones (red). When white light passes through a prism, each colour bends a different amount: **red bends least, violet bends most**. White light spreads into a spectrum, red, orange, yellow, green, blue, indigo, violet: **dispersion**. (A rainbow is dispersion in raindrops plus an internal reflection.)\n\nThe **angle of deviation D** is the angle between the ray going in and the ray coming out. Work one face at a time: Snell’s law at the first face, then geometry for the angle of incidence at the second face (refraction angle at face 1 + incidence angle at face 2 = apex angle A), then Snell’s law again. If the ray enters along the normal to the first face, it does not bend there, the angle of incidence at the second face equals the apex angle A, and `D = θ_out − A`.\n\nThe colour dependence of n also causes **chromatic aberration** in lenses (each colour focuses at a different point; an achromatic lens fixes it, next chapter).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ปริซึม: ผิวที่สองและมุมเบี่ยงเบน', en: 'Prism: second face and deviation' },
      expr: 'θ₂(face 1) + θ₁(face 2) = A      D = θ_in + θ_out − A      normal entry: D = θ_out − A',
      vars: [
        { sym: 'A', meaning: { th: 'มุมยอดของปริซึม', en: 'apex angle of the prism' } },
        { sym: 'D', meaning: { th: 'มุมเบี่ยงเบนรวม', en: 'total deviation' } },
        { sym: 'n_violet > n_red', meaning: { th: 'ม่วงเบี่ยงเบนมากที่สุด', en: 'violet is deviated most' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-prism',
      params: { apex: 60, inc: 50 },
      caption: {
        th: 'แสงขาวเข้าปริซึมแก้วฟลินต์ ดูว่าแต่ละสีออกคนละมุม สีม่วงเบนมากสุด ลองเพิ่มมุมยอด A ไปมาก ๆ และลดมุมตกกระทบ บางสีจะสะท้อนกลับหมดที่ผิวที่สองและไม่ออกมา',
        en: 'White light enters a flint-glass prism and each colour leaves at a different angle, violet bent most. Make the apex angle A large and the incidence small: some colours are totally reflected at the second face and never come out.',
      },
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'แสงในอากาศตกกระทบกระจกหน้าห้องนักบินที่ทำจากอะคริลิก (n = 1.49) ด้วยมุมตกกระทบ 40° มุมหักเหในอะคริลิกเท่าใด',
        en: 'Light in air strikes an acrylic cockpit window (n = 1.49) at an angle of incidence of 40°. What is the angle of refraction in the acrylic?',
      },
      choices: ['73.3°', '25.6°', '26.8°', '40.0°', NONE],
      answer: 1,
      steps: [
        { th: '`n₁ sinθ₁ = n₂ sinθ₂` → `sinθ₂ = 1.00 × sin40° / 1.49 = 0.6428/1.49 = 0.4314`', en: '`n₁ sinθ₁ = n₂ sinθ₂` → `sinθ₂ = 1.00 × sin40° / 1.49 = 0.6428/1.49 = 0.4314`.' },
        { th: '`θ₂ = sin⁻¹(0.4314) = 25.6°` เบนเข้าหาเส้นแนวฉากเพราะเข้าตัวกลาง n มากกว่า ตอบ B', en: '`θ₂ = sin⁻¹(0.4314) = 25.6°`: bent toward the normal, as it enters a higher-n material. Answer B.' },
        { th: '73.3° คือคูณด้วย n แทนการหาร (เบนออก ผิดทิศ) · 26.8° คือเอามุมไปหารด้วย n ตรง ๆ (`40/1.49`) ซึ่งผิด ต้องหารที่ค่า sin · 40.0° คือคิดว่าไม่เบน', en: '73.3° multiplies by n instead of dividing (bends the wrong way); 26.8° divides the angle itself by n (`40/1.49`), which is wrong: divide the sine; 40.0° assumes no bending.' },
      ],
      calc: { got: () => snell(1.0, 40, 1.49), want: 25.6, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'แสงสีส้มความยาวคลื่นในอากาศ 600 nm เข้าไปในแก้ว n = 1.50 ความยาวคลื่นในแก้วเท่าใด (c = 3.00 × 10⁸ m/s)',
        en: 'Orange light of wavelength 600 nm in air enters glass of n = 1.50. What is its wavelength in the glass? (c = 3.00 × 10⁸ m/s)',
      },
      choices: ['400 nm', '900 nm', '600 nm', '267 nm', NONE],
      answer: 0,
      steps: [
        { th: 'ความถี่ไม่เปลี่ยน: `f = c/λ₀ = 3.00 × 10⁸ / 600 × 10⁻⁹ = 5.00 × 10¹⁴ Hz`', en: 'The frequency does not change: `f = c/λ₀ = 3.00 × 10⁸ / 600 × 10⁻⁹ = 5.00 × 10¹⁴ Hz`.' },
        { th: 'อัตราเร็วในแก้ว `v = c/n = 2.00 × 10⁸ m/s` ดังนั้น `λ = v/f = 2.00 × 10⁸ / 5.00 × 10¹⁴ = 4.00 × 10⁻⁷ m = 400 nm` (หรือ `λ₀/n = 600/1.50`) ตอบ A', en: 'Speed in glass `v = c/n = 2.00 × 10⁸ m/s`, so `λ = v/f = 2.00 × 10⁸ / 5.00 × 10¹⁴ = 4.00 × 10⁻⁷ m = 400 nm` (or `λ₀/n = 600/1.50`). Answer A.' },
        { th: '900 nm คือคูณ n · 600 nm คือคิดว่าความยาวคลื่นไม่เปลี่ยน (ที่ไม่เปลี่ยนคือความถี่) · 267 nm คือหารด้วย n สองครั้ง', en: '900 nm multiplies by n; 600 nm thinks the wavelength is unchanged (it is the frequency that stays); 267 nm divides by n twice.' },
      ],
      calc: { got: () => (c / 1.5 / (c / 600e-9)) * 1e9, want: 400, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: {
        th: 'ไฟใต้น้ำวางอยู่ก้นสระลึก 1.5 m (น้ำ n = 1.33) ส่องแสงขึ้นทุกทิศ ที่ผิวน้ำจะเห็นวงกลมแสงรัศมีเท่าใด',
        en: 'An underwater lamp lies on the bottom of a pool 1.5 m deep (water n = 1.33) and shines upward in all directions. What is the radius of the circle of light seen at the surface?',
      },
      choices: ['1.13 m', '1.32 m', '1.71 m', '2.00 m', NONE],
      answer: 2,
      steps: [
        { th: 'แสงที่ตกผิวน้ำด้วยมุมเกิน θ_c จะสะท้อนกลับหมด ขอบวงแสงจึงอยู่ที่มุม θ_c: `sinθ_c = 1.00/1.33 = 0.752` → `θ_c = 48.8°`', en: 'Light meeting the surface beyond θ_c is totally reflected, so the edge of the circle is at θ_c: `sinθ_c = 1.00/1.33 = 0.752` → `θ_c = 48.8°`.' },
        { th: 'จากสามเหลี่ยมมุมฉาก (ความลึกเป็นด้านประชิด) `R = d tanθ_c = 1.5 × tan48.8° = 1.5 × 1.140 = 1.71 m` ตอบ C', en: 'From the right triangle (depth adjacent), `R = d tanθ_c = 1.5 × tan48.8° = 1.5 × 1.140 = 1.71 m`. Answer C.' },
        { th: '1.13 m ใช้ sin แทน tan · 1.32 m ใช้ `d/tanθ_c` · 2.00 m คือ `1.5 × 1.33` ซึ่งไม่มีความหมายทางเรขาคณิต', en: '1.13 m uses sin instead of tan; 1.32 m uses `d/tanθ_c`; 2.00 m is `1.5 × 1.33`, which means nothing geometrically.' },
      ],
      calc: { got: () => 1.5 * Math.tan(Math.asin(1 / 1.33)), want: 1.71, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'ในถังมีน้ำมัน (n = 1.47) หนา 6.0 cm ลอยอยู่บนน้ำ (n = 1.33) หนา 8.0 cm มองลงตรง ๆ จากอากาศ ก้นถังดูอยู่ลึกจากผิวน้ำมันเท่าใด',
        en: 'A tank holds a 6.0 cm layer of oil (n = 1.47) floating on 8.0 cm of water (n = 1.33). Looking straight down from the air, how deep does the bottom of the tank appear below the oil surface?',
      },
      choices: ['14.0 cm', '19.5 cm', '9.5 cm', '10.1 cm', NONE],
      answer: 3,
      steps: [
        { th: 'แต่ละชั้นดูบางลงตามดัชนีของตัวเอง แล้วนำมารวมกัน: `d′ = d₁/n₁ + d₂/n₂`', en: 'Each layer looks thinner by its own index, and the apparent thicknesses add: `d′ = d₁/n₁ + d₂/n₂`.' },
        { th: '`d′ = 6.0/1.47 + 8.0/1.33 = 4.08 + 6.02 = 10.1 cm` ตอบ D', en: '`d′ = 6.0/1.47 + 8.0/1.33 = 4.08 + 6.02 = 10.1 cm`. Answer D.' },
        { th: '14.0 cm คือความลึกจริง · 19.5 cm คือคูณด้วย n แทนการหาร (ของในน้ำดูตื้นขึ้น ไม่ใช่ลึกขึ้น) · 9.5 cm คือหารความลึกทั้งหมดด้วยดัชนีของน้ำมันอย่างเดียว', en: '14.0 cm is the real depth; 19.5 cm multiplies by n instead of dividing (things under water look shallower, not deeper); 9.5 cm divides the whole depth by the oil’s index alone.' },
      ],
      calc: { got: () => 6.0 / 1.47 + 8.0 / 1.33, want: 10.1, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'รังสีแสงตกตั้งฉากกับผิวแรกของปริซึมแก้ว (n = 1.50) ที่มีมุมยอด 35° แล้วออกทางผิวที่สองสู่อากาศ มุมเบี่ยงเบน D ของรังสีเท่าใด',
        en: 'A ray enters the first face of a glass prism (n = 1.50, apex angle 35°) along the normal and leaves through the second face into air. What is its angle of deviation D?',
      },
      choices: ['59.4°', '22.5°', '24.4°', '35.0°', NONE],
      answer: 2,
      steps: [
        { th: 'ผิวแรก: ตกตั้งฉาก ไม่เบน รังสีในแก้วจึงตั้งฉากกับผิวแรก มุมตกกระทบที่ผิวที่สองเท่ากับมุมยอด `θ₁ = 35°` (เส้นแนวฉากของสองผิวทำมุมกันเท่ากับมุมยอด)', en: 'First face: along the normal, so no bending; inside, the ray is perpendicular to face 1 and meets face 2 at an angle of incidence equal to the apex angle, `θ₁ = 35°` (the two normals meet at the apex angle).' },
        { th: 'ผิวที่สอง (แก้ว → อากาศ): `sinθ₂ = 1.50 × sin35° = 1.50 × 0.5736 = 0.860` → `θ₂ = 59.4°` (θ_c ของแก้ว = 41.8° > 35° จึงออกได้)', en: 'Second face (glass → air): `sinθ₂ = 1.50 × sin35° = 1.50 × 0.5736 = 0.860` → `θ₂ = 59.4°` (θ_c for glass is 41.8° > 35°, so it does get out).' },
        { th: '`D = θ₂ − θ₁ = 59.4° − 35° = 24.4°` ตอบ C', en: '`D = θ₂ − θ₁ = 59.4° − 35° = 24.4°`. Answer C.' },
        { th: '59.4° คือมุมหักเห ไม่ใช่มุมเบี่ยงเบน · 22.5° คือหาร sin ด้วย n ผิดทิศ (ได้มุมหักเห 22.5° ซึ่งไม่ได้ถามหา) · 35.0° คือมุมยอด', en: '59.4° is the refraction angle, not the deviation; 22.5° divides by n the wrong way round (a refraction angle nobody asked for); 35.0° is the apex angle.' },
      ],
      calc: { got: () => snell(1.5, 35, 1.0) - 35, want: 24.4, tol: 0.05 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'แสงจากน้ำ (n = 1.33) ออกสู่อากาศด้วยมุมตกกระทบ 30° มุมหักเหในอากาศเท่าใด', en: 'Light passes from water (n = 1.33) into air at an angle of incidence of 30°. What is the angle of refraction in the air?' },
      choices: ['22.1°', '30.0°', '41.7°', '48.8°'],
      answer: 2,
      why: { th: '`sinθ₂ = 1.33 × sin30° = 0.665` → `θ₂ = 41.7°` เบนออกจากเส้นแนวฉากเพราะเข้าตัวกลาง n น้อยกว่า (22.1° คือหารด้วย n ผิดทิศ · 48.8° คือมุมวิกฤตของน้ำ)', en: '`sinθ₂ = 1.33 × sin30° = 0.665` → `θ₂ = 41.7°`, bent away from the normal into lower n. (22.1° divides by n the wrong way; 48.8° is the critical angle for water.)' },
      calc: { got: () => snell(1.33, 30, 1.0), want: 41.7, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'เมื่อแสงผ่านจากอากาศเข้าสู่น้ำ ปริมาณใดไม่เปลี่ยน', en: 'When light passes from air into water, which quantity does not change?' },
      choices: [{ th: 'ความถี่', en: 'Frequency' }, { th: 'อัตราเร็ว', en: 'Speed' }, { th: 'ความยาวคลื่น', en: 'Wavelength' }, { th: 'ทั้งอัตราเร็วและความถี่', en: 'Both speed and frequency' }],
      answer: 0,
      why: { th: 'ความถี่ถูกกำหนดโดยแหล่งกำเนิด จำนวนยอดคลื่นที่เข้าต้องเท่ากับที่ออกในแต่ละวินาที ส่วนอัตราเร็ว `v = c/n` และความยาวคลื่น `λ₀/n` ลดลงทั้งคู่', en: 'The frequency is set by the source: as many crests leave the boundary each second as arrive. The speed `v = c/n` and the wavelength `λ₀/n` both drop.' },
    },
    {
      kind: 'check',
      q: { th: 'การสะท้อนกลับหมด (TIR) เกิดขึ้นได้เมื่อใด', en: 'When can total internal reflection happen?' },
      choices: [
        { th: 'แสงจาก n น้อยไป n มาก และมุมตกกระทบมากกว่ามุมวิกฤต', en: 'Light goes from lower n to higher n at more than the critical angle' },
        { th: 'แสงตกตั้งฉากกับรอยต่อ', en: 'Light meets the boundary along the normal' },
        { th: 'ทุกครั้งที่แสงผ่านรอยต่อ', en: 'Every time light crosses a boundary' },
        { th: 'แสงจาก n มากไป n น้อย และมุมตกกระทบมากกว่ามุมวิกฤต', en: 'Light goes from higher n to lower n at more than the critical angle' },
      ],
      answer: 3,
      why: { th: '`sinθ_c = n₂/n₁` ต้องน้อยกว่า 1 จึงต้องมี n₁ > n₂ และมุมตกกระทบต้องเกิน θ_c (จาก n น้อยไป n มาก รังสีเบนเข้าหาเส้นแนวฉากเสมอ ไม่มีทางเกิน 90°)', en: '`sinθ_c = n₂/n₁` must be below 1, so n₁ > n₂, and the angle of incidence must exceed θ_c. (From lower to higher n the ray always bends toward the normal and can never reach 90°.)' },
    },
    {
      kind: 'check',
      q: { th: 'เพชร (n = 2.42) จมอยู่ในน้ำ (n = 1.33) มุมวิกฤตสำหรับแสงจากเพชรออกสู่น้ำเท่าใด', en: 'A diamond (n = 2.42) lies under water (n = 1.33). What is the critical angle for light going from the diamond into the water?' },
      choices: ['56.7°', '33.3°', '24.4°', '48.8°'],
      answer: 1,
      why: { th: '`sinθ_c = n₂/n₁ = 1.33/2.42 = 0.550` → `θ_c = 33.3°` (24.4° คือเพชรกับอากาศ · 56.7° คือ 90° − 33.3° · 48.8° คือน้ำกับอากาศ) ในน้ำมุมวิกฤตใหญ่ขึ้น เพชรจึงแวววาวน้อยลงเมื่ออยู่ใต้น้ำ', en: '`sinθ_c = n₂/n₁ = 1.33/2.42 = 0.550` → `θ_c = 33.3°`. (24.4° is diamond to air; 56.7° is 90° − 33.3°; 48.8° is water to air.) The critical angle is larger in water, so a diamond sparkles less under water.' },
      calc: { got: () => deg(Math.asin(1.33 / 2.42)), want: 33.3, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'แสงขาวผ่านปริซึมแก้ว สีใดเบี่ยงเบนมากที่สุด', en: 'White light passes through a glass prism. Which colour is deviated most?' },
      choices: [{ th: 'แดง', en: 'Red' }, { th: 'เขียว', en: 'Green' }, { th: 'ม่วง', en: 'Violet' }, { th: 'ทุกสีเบี่ยงเบนเท่ากัน', en: 'All colours equally' }],
      answer: 2,
      why: { th: 'แก้วมี n สำหรับแสงม่วง (ความยาวคลื่นสั้น) มากกว่าแสงแดง แสงม่วงจึงหักเหมากที่สุด แดงน้อยที่สุด', en: 'Glass has a larger n for violet (short wavelength) than for red, so violet bends most and red least.' },
    },
    {
      kind: 'check',
      q: { th: 'วันที่อากาศร้อน นักบินเห็นรันเวย์ไกล ๆ เหมือนมีน้ำนอง สาเหตุคืออะไร', en: 'On a hot day a pilot sees the far end of the runway looking wet. What causes it?' },
      choices: [
        { th: 'แสงจากท้องฟ้าสะท้อนจากแผ่นน้ำบาง ๆ บนรันเวย์', en: 'Sky light reflecting from a thin film of water on the runway' },
        { th: 'การเลี้ยวเบนของแสงผ่านอากาศร้อน', en: 'Diffraction of light by the hot air' },
        { th: 'ผิวรันเวย์ร้อนจนกลายเป็นกระจกเงา', en: 'The heated runway surface turns into a mirror' },
        { th: 'การหักเห: อากาศร้อนชิดพื้นมี n ต่ำกว่า รังสีจากท้องฟ้าโค้งขึ้นเข้าตา', en: 'Refraction: the hot air near the surface has lower n, so sky rays curve up into the eye' },
      ],
      answer: 3,
      why: { th: 'นี่คือมิราจ อากาศร้อนชิดพื้นมีความหนาแน่นและ n ต่ำกว่าชั้นบน รังสีจากท้องฟ้าที่พุ่งลงจึงค่อย ๆ เบนขึ้น ตาเห็นภาพท้องฟ้าที่พื้นจึงดูเหมือนน้ำ ไม่มีน้ำจริง', en: 'It is a mirage. The hot air near the ground is less dense, with lower n than the air above, so downward rays from the sky bend gradually upward. The eye sees sky on the ground, which looks like water; there is none.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อย:\n\n- มุมทุกมุมวัดจาก **เส้นแนวฉาก** ไม่ใช่จากผิว\n- หารหรือคูณที่ **ค่า sin** ไม่ใช่ที่มุม\n- เข้า n มาก เบนเข้าหาเส้นแนวฉาก · เข้า n น้อย เบนออก · ตกตั้งฉาก ไม่เบน\n- ความถี่ไม่เปลี่ยน อัตราเร็วและความยาวคลื่นลดลง n เท่า\n- TIR ต้อง n₁ > n₂ **และ** θ₁ > θ_c · `sinθ_c = n₂/n₁` (ตัวเล็กหารตัวใหญ่)\n- ความลึกปรากฏ = จริง ÷ n (ดูตื้นกว่าจริง) หลายชั้นให้หารทีละชั้นแล้วบวก\n- ปริซึม: ม่วงเบนมาก แดงเบนน้อย\n\nทางลัด: จำมุมวิกฤต น้ำ 49° แก้ว 42° เพชร 24° ไว้เช็กคำตอบเร็ว ๆ',
        en: 'Common slips:\n\n- Every angle is from the **normal**, not the surface.\n- Divide or multiply the **sine**, never the angle.\n- Into higher n: toward the normal · into lower n: away · along the normal: no bend.\n- Frequency stays; speed and wavelength drop by a factor n.\n- TIR needs n₁ > n₂ **and** θ₁ > θ_c; `sinθ_c = n₂/n₁` (small over large).\n- Apparent depth = real ÷ n (looks shallower); with layers, divide each and add.\n- Prism: violet bends most, red least.\n\nShortcut: remember the critical angles, water 49°, glass 42°, diamond 24°, to sanity-check answers fast.',
      },
    },
    { kind: 'see', to: 'tang/physics/reflection', label: { th: 'ทบทวน: การสะท้อนของแสง', en: 'Review: reflection of light' } },
    { kind: 'see', to: 'tang/physics/lenses', label: { th: 'ต่อด้วย: เลนส์บาง', en: 'Next up: thin lenses' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'แสงในของเหลวชนิดหนึ่งมีอัตราเร็ว 2.25 × 10⁸ m/s ดัชนีหักเหของของเหลวเท่าใด (c = 3.00 × 10⁸ m/s)', en: 'Light travels at 2.25 × 10⁸ m/s in a liquid. What is the liquid’s index of refraction? (c = 3.00 × 10⁸ m/s)' },
      choices: ['1.33', '0.75', '1.50', '2.25', NONE],
      answer: 0,
      explain: { th: '`n = c/v = 3.00 × 10⁸ / 2.25 × 10⁸ = 1.33` (0.75 คือ v/c กลับด้าน ซึ่งเป็นไปไม่ได้เพราะ n ≥ 1)', en: '`n = c/v = 3.00 × 10⁸ / 2.25 × 10⁸ = 1.33`. (0.75 is v/c upside down, impossible since n ≥ 1.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => c / 2.25e8, want: 1.33, tol: 0.005 },
    },
    {
      id: 'q2',
      q: { th: 'พัลส์แสงตกตั้งฉากผ่านกระจกหน้าต่างหนา 5.0 mm (n = 1.50) ใช้เวลาเท่าใด (c = 3.00 × 10⁸ m/s)', en: 'A light pulse crosses a 5.0 mm window pane (n = 1.50) at normal incidence. How long does it take? (c = 3.00 × 10⁸ m/s)' },
      choices: ['1.7 × 10⁻¹¹ s', '1.1 × 10⁻¹¹ s', '2.5 × 10⁻¹¹ s', '2.5 × 10⁻⁸ s', NONE],
      answer: 2,
      explain: { th: '`v = c/n = 2.00 × 10⁸ m/s` → `t = x/v = 5.0 × 10⁻³ / 2.00 × 10⁸ = 2.5 × 10⁻¹¹ s` (1.7 × 10⁻¹¹ s คือใช้ c ไม่คิดว่าแสงช้าลง · 1.1 × 10⁻¹¹ s คือหาร n แทนการคูณ · 2.5 × 10⁻⁸ s คือลืมแปลง mm เป็น m)', en: '`v = c/n = 2.00 × 10⁸ m/s` → `t = x/v = 5.0 × 10⁻³ / 2.00 × 10⁸ = 2.5 × 10⁻¹¹ s`. (1.7 × 10⁻¹¹ s uses c, ignoring the slowing; 1.1 × 10⁻¹¹ s divides by n instead of multiplying; 2.5 × 10⁻⁸ s forgets mm → m.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => (5.0e-3 * 1.5) / c, want: 2.5e-11, tol: 1e-14 },
    },
    {
      id: 'q3',
      q: { th: 'แสงจากอากาศตกผิวน้ำ (n = 1.33) ด้วยมุมตกกระทบ 50° มุมหักเหในน้ำเท่าใด', en: 'Light from air hits water (n = 1.33) at an angle of incidence of 50°. What is the angle of refraction in the water?' },
      choices: ['50.0°', '35.2°', '37.6°', '54.8°', NONE],
      answer: 1,
      explain: { th: '`sinθ₂ = sin50°/1.33 = 0.766/1.33 = 0.576` → `θ₂ = 35.2°` (37.6° คือ `50/1.33` หารที่มุม · 54.8° คือ 90° − 35.2°)', en: '`sinθ₂ = sin50°/1.33 = 0.766/1.33 = 0.576` → `θ₂ = 35.2°`. (37.6° is `50/1.33`, dividing the angle; 54.8° is 90° − 35.2°.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => snell(1.0, 50, 1.33), want: 35.2, tol: 0.05 },
    },
    {
      id: 'q4',
      q: { th: 'ดัชนีหักเหสัมพัทธ์ของแก้ว (n = 1.50) เทียบกับน้ำ (n = 1.33) เท่าใด', en: 'What is the relative index of glass (n = 1.50) with respect to water (n = 1.33)?' },
      choices: ['0.89', '2.83', '1.50', '1.13', NONE],
      answer: 3,
      explain: { th: '`n_{แก้ว}/n_{น้ำ} = 1.50/1.33 = 1.13` (0.89 คือกลับเศษส่วน = น้ำเทียบกับแก้ว · 2.83 คือบวกกัน)', en: '`n_glass/n_water = 1.50/1.33 = 1.13`. (0.89 is upside down, water relative to glass; 2.83 adds them.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => 1.5 / 1.33, want: 1.13, tol: 0.005 },
    },
    {
      id: 'q5',
      q: { th: 'มุมวิกฤตสำหรับแสงจากแก้ว (n = 1.50) ไปยังน้ำ (n = 1.33) เท่าใด', en: 'What is the critical angle for light going from glass (n = 1.50) into water (n = 1.33)?' },
      choices: ['41.8°', '27.5°', '62.5°', '48.8°', NONE],
      answer: 2,
      explain: { th: '`sinθ_c = n₂/n₁ = 1.33/1.50 = 0.887` → `θ_c = 62.5°` (41.8° คือแก้วกับอากาศ · 48.8° คือน้ำกับอากาศ · 27.5° คือ 90° − 62.5°) มุมวิกฤตระหว่างตัวกลางที่ n ใกล้กันจะใหญ่', en: '`sinθ_c = n₂/n₁ = 1.33/1.50 = 0.887` → `θ_c = 62.5°`. (41.8° is glass to air; 48.8° is water to air; 27.5° is 90° − 62.5°.) Close indices give a large critical angle.' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => deg(Math.asin(1.33 / 1.5)), want: 62.5, tol: 0.05 },
    },
    {
      id: 'q6',
      q: { th: 'รังสีแสงจากอากาศตกกระทบแผ่นแก้ว (n = 1.50) ในแนวเส้นแนวฉากพอดี มุมหักเหในแก้วเท่าใด', en: 'A ray from air meets a glass plate (n = 1.50) exactly along the normal. What is the angle of refraction in the glass?' },
      choices: ['90°', '41.8°', '45°', { th: 'ขึ้นกับความหนาของแก้ว', en: 'It depends on the glass thickness' }, NONE],
      answer: 4,
      explain: { th: '`θ₁ = 0` → `sinθ₂ = 0` → `θ₂ = 0°` รังสีผ่านตรงไม่เบน (แม้อัตราเร็วจะลดลง) ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (41.8° คือมุมวิกฤตของแก้ว ไม่เกี่ยว)', en: '`θ₁ = 0` → `sinθ₂ = 0` → `θ₂ = 0°`: the ray goes straight through without bending (though it slows). That is not listed, so "None of the above". (41.8° is glass’s critical angle, unrelated.)' },
      lesson: 'tang/physics/refraction',
    },
    {
      id: 'q7',
      q: { th: 'ชั้นน้ำมัน (n = 1.47) ลอยบนน้ำ (n = 1.33) แสงจากอากาศตกผิวน้ำมันด้วยมุม 45° รังสีในน้ำทำมุมกับเส้นแนวฉากเท่าใด', en: 'A layer of oil (n = 1.47) floats on water (n = 1.33). Light from air strikes the oil at 45°. What angle does the ray make with the normal in the water?' },
      choices: ['28.8°', { th: 'ขึ้นกับความหนาของชั้นน้ำมัน', en: 'It depends on the oil thickness' }, '45.0°', '32.1°', NONE],
      answer: 3,
      explain: { th: 'ผิวรอยต่อขนานกัน `n_{อากาศ} sin45° = n_{น้ำมัน} sinθ_{น้ำมัน} = n_{น้ำ} sinθ_{น้ำ}` ชั้นน้ำมันตัดทิ้ง: `sinθ_{น้ำ} = 0.707/1.33 = 0.532` → `32.1°` ไม่ขึ้นกับความหนา (28.8° คือมุมในน้ำมัน)', en: 'The boundaries are parallel: `n_air sin45° = n_oil sinθ_oil = n_water sinθ_water`, so the oil drops out: `sinθ_water = 0.707/1.33 = 0.532` → `32.1°`, whatever the thickness. (28.8° is the angle in the oil.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => snell(1.0, 45, 1.33), want: 32.1, tol: 0.05 },
    },
    {
      id: 'q8',
      q: { th: 'สระน้ำลึก 2.4 m (n = 4/3) มองลงตรง ๆ จากอากาศ จะเห็นก้นสระลึกเท่าใด', en: 'A pool is 2.4 m deep (n = 4/3). Looking straight down from the air, how deep does it appear?' },
      choices: ['3.2 m', '1.8 m', '2.4 m', '0.6 m', NONE],
      answer: 1,
      explain: { th: '`d′ = d/n = 2.4/(4/3) = 2.4 × 0.75 = 1.8 m` ดูตื้นกว่าจริง (3.2 m คือคูณด้วย n · 0.6 m คือผลต่าง 2.4 − 1.8)', en: '`d′ = d/n = 2.4/(4/3) = 2.4 × 0.75 = 1.8 m`, shallower than real. (3.2 m multiplies by n; 0.6 m is the difference 2.4 − 1.8.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => 2.4 / (4 / 3), want: 1.8, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'ส่องกล้องจุลทรรศน์ดูแผ่นแก้วหนา 9.0 mm จากด้านบน ต้องเลื่อนกล้องลง 6.0 mm เมื่อเปลี่ยนจากโฟกัสผิวบนไปโฟกัสผิวล่าง (มองผ่านแก้ว) ดัชนีหักเหของแก้วเท่าใด', en: 'A microscope views a 9.0 mm glass plate from above. It must be lowered 6.0 mm to refocus from the top surface to the bottom surface (seen through the glass). What is the glass’s index?' },
      choices: ['0.67', '1.33', '3.0', '1.50', NONE],
      answer: 3,
      explain: { th: 'ระยะที่เลื่อนกล้องคือความหนาปรากฏ `t/n = 6.0 mm` → `n = 9.0/6.0 = 1.50` (0.67 คือกลับเศษส่วน · 3.0 คือ `9.0/(9.0 − 6.0)`)', en: 'The distance moved is the apparent thickness `t/n = 6.0 mm`, so `n = 9.0/6.0 = 1.50`. (0.67 is upside down; 3.0 is `9.0/(9.0 − 6.0)`.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => 9.0 / 6.0, want: 1.5, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'แสงสีเขียวความยาวคลื่นในอากาศ 520 nm เข้าไปในน้ำ (n = 1.33) ความถี่ของแสงในน้ำเท่าใด (c = 3.00 × 10⁸ m/s)', en: 'Green light of wavelength 520 nm in air enters water (n = 1.33). What is its frequency in the water? (c = 3.00 × 10⁸ m/s)' },
      choices: ['4.34 × 10¹⁴ Hz', '7.67 × 10¹⁴ Hz', '5.77 × 10¹⁴ Hz', '1.73 × 10⁻¹⁵ Hz', NONE],
      answer: 2,
      explain: { th: 'ความถี่ไม่เปลี่ยน: `f = c/λ₀ = 3.00 × 10⁸ / 520 × 10⁻⁹ = 5.77 × 10¹⁴ Hz` (4.34 × 10¹⁴ คือหารด้วย n · 7.67 × 10¹⁴ คือคูณ n · 1.73 × 10⁻¹⁵ คือ λ/c กลับด้าน) ในน้ำความยาวคลื่นเหลือ `520/1.33 = 391 nm`', en: 'The frequency does not change: `f = c/λ₀ = 3.00 × 10⁸ / 520 × 10⁻⁹ = 5.77 × 10¹⁴ Hz`. (4.34 × 10¹⁴ divides by n; 7.67 × 10¹⁴ multiplies by n; 1.73 × 10⁻¹⁵ is λ/c upside down.) In water the wavelength becomes `520/1.33 = 391 nm`.' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => c / 520e-9, want: 5.77e14, tol: 0.005e14 },
    },
    {
      id: 'q11',
      q: { th: 'แท่งพลาสติกใสตรง (light pipe) อยู่ในอากาศ ใช้นำแสงจากหลอดไฟไปส่องหน้าปัดเครื่องวัดในห้องนักบิน ปลายแท่งตัดเรียบตั้งฉากกับผิวข้าง วัสดุต้องมีดัชนีหักเหอย่างน้อยเท่าใด รังสีทุกเส้นที่เข้าทางปลายแท่ง (ทุกมุม) จึงสะท้อนกลับหมดที่ผิวข้าง', en: 'A straight clear plastic light pipe in air carries lamp light to a cockpit instrument dial. Its end is cut flat, square to the sides. What minimum index must the material have so that every ray entering the end (at any angle) is totally reflected at the sides?' },
      choices: ['1.41', '1.33', '1.50', '2.00', NONE],
      answer: 0,
      explain: { th: 'กรณีแย่ที่สุดคือรังสีเข้าแบบเลียดผิว (θ₁ = 90°) ได้ `n sinθ₂ = 1` และที่ผิวข้างมุมตกกระทบ `90° − θ₂` ต้องอย่างน้อยเท่ามุมวิกฤต `n cosθ₂ ≥ 1` รวมกันได้ `n² ≥ 2` → `n ≥ √2 = 1.41` แก้วทั่วไป (1.5) จึงใช้ทำใยแก้วนำแสงได้', en: 'The worst case is a ray entering at grazing incidence (θ₁ = 90°): `n sinθ₂ = 1`. At the side the angle of incidence is `90° − θ₂`, which must be at least critical: `n cosθ₂ ≥ 1`. Together `n² ≥ 2` → `n ≥ √2 = 1.41`. Ordinary glass (1.5) qualifies, so it can make light pipes.' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => Math.SQRT2, want: 1.41, tol: 0.005 },
    },
    {
      id: 'q12',
      q: { th: 'แก้วคราวน์มี n = 1.514 สำหรับแสงแดง และ n = 1.532 สำหรับแสงม่วง แสงขาวจากอากาศตกผิวแก้วด้วยมุม 50° มุมระหว่างรังสีหักเหสีแดงกับสีม่วงในแก้วเท่าใด', en: 'Crown glass has n = 1.514 for red and n = 1.532 for violet light. White light from air strikes it at 50°. What is the angle between the red and violet refracted rays in the glass?' },
      choices: ['30.4°', '0.39°', '0.78°', '0°', NONE],
      answer: 1,
      explain: { th: 'แดง: `sinθ = sin50°/1.514 = 0.506` → `30.40°` · ม่วง: `sin50°/1.532 = 0.500` → `30.00°` · ต่างกัน `0.39°` (30.4° คือมุมของสีแดงอย่างเดียว · 0° คือคิดว่าไม่มีการกระจายแสง) มุมเล็กแต่ทำให้เลนส์เกิดความคลาดสี', en: 'Red: `sinθ = sin50°/1.514 = 0.506` → `30.40°`. Violet: `sin50°/1.532 = 0.500` → `30.00°`. Difference `0.39°`. (30.4° is red alone; 0° ignores dispersion.) Small, but enough to give lenses chromatic aberration.' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => snell(1.0, 50, 1.514) - snell(1.0, 50, 1.532), want: 0.39, tol: 0.005 },
    },
    {
      id: 'q13',
      q: { th: 'ขณะดวงอาทิตย์ตก เราเห็นดวงอาทิตย์อยู่สูงกว่าตำแหน่งจริงเล็กน้อย เพราะเหตุใด', en: 'At sunset we see the Sun slightly higher than it really is. Why?' },
      choices: [
        { th: 'แสงสะท้อนจากเมฆ', en: 'Light reflects off clouds' },
        { th: 'แสงเลี้ยวเบนรอบขอบโลก', en: 'Light diffracts around the edge of the Earth' },
        { th: 'แสงเดินทางช้าลงจนมาถึงช้า', en: 'Light slows so much it arrives late' },
        { th: 'บรรยากาศมี n ลดลงตามความสูง รังสีจึงโค้งลงตามผิวโลก', en: 'The atmosphere’s n falls with height, so the rays curve down around the Earth' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'อากาศหนาแน่นด้านล่างมี n มากกว่าด้านบน รังสีที่เข้ามาเฉียง ๆ จึงหักเหโค้งลงทีละน้อย ตาเห็นแสงมาจากแนวที่สูงกว่าจริง (การหักเหในบรรยากาศ) เวลากลางวันจึงยาวขึ้นไม่กี่นาที', en: 'The dense lower air has a larger n than the air above, so slanting rays bend gradually downward and the eye sees the light coming from higher than its true direction (atmospheric refraction). Daylight lasts a few minutes longer as a result.' },
      lesson: 'tang/physics/refraction',
    },
    {
      id: 'q14',
      q: { th: 'ปริซึม 45°-45°-90° ทำจากแก้ว n = 1.52 ใช้เลี้ยวลำแสงในกล้องสองตา แสงตกด้านยาวจากด้านในด้วยมุม 45° ข้อใดถูก', en: 'A 45°-45°-90° prism of glass n = 1.52 turns the beam in binoculars. Light meets the long face from inside at 45°. Which is correct?' },
      choices: [
        { th: 'θ_c = 41.1° น้อยกว่า 45° จึงสะท้อนกลับหมด', en: 'θ_c = 41.1°, less than 45°, so it is totally reflected' },
        { th: 'θ_c = 48.9° มากกว่า 45° แสงจึงทะลุออกไป', en: 'θ_c = 48.9°, more than 45°, so the light escapes' },
        { th: 'θ_c = 41.1° แต่ต้องเคลือบเงินจึงจะสะท้อน', en: 'θ_c = 41.1°, but the face must be silvered to reflect' },
        { th: 'ไม่มีมุมวิกฤตเพราะแสงออกสู่อากาศ', en: 'There is no critical angle because the light heads into air' },
        NONE,
      ],
      answer: 0,
      explain: { th: '`sinθ_c = 1/1.52 = 0.658` → `θ_c = 41.1°` มุมตกกระทบ 45° > θ_c จึงเกิดการสะท้อนกลับหมด ไม่ต้องเคลือบเงิน (48.9° คือ 90° − 41.1°) เงื่อนไขทั่วไปคือ `n > 1/sin45° = 1.41`', en: '`sinθ_c = 1/1.52 = 0.658` → `θ_c = 41.1°`. The 45° incidence exceeds θ_c, so the light is totally reflected without any silvering. (48.9° is 90° − 41.1°.) The general condition is `n > 1/sin45° = 1.41`.' },
      lesson: 'tang/physics/refraction',
    },
    {
      id: 'q15',
      q: { th: 'กระจกเงาในห้องพักลูกเรือทำจากแก้วหนา 1.2 cm (n = 1.50) เคลือบเงินด้านหลัง ลูกเรือยืนห่างผิวหน้าของกระจก 40 cm มองตั้งฉากเข้าไป ภาพของเขาดูอยู่หลังผิวหน้าของกระจกเท่าใด', en: 'A crew-room mirror is 1.2 cm thick glass (n = 1.50), silvered on the back. A crew member stands 40 cm from its front face and looks straight into it. How far behind the front face does his image appear?' },
      choices: ['42.4 cm', '41.6 cm', '40.8 cm', '43.6 cm', NONE],
      answer: 1,
      explain: { th: 'มองผ่านแก้ว ผิวเงินดูอยู่ลึกเพียง `t/n = 1.2/1.50 = 0.80 cm` หลังผิวหน้า จึงเป็น "กระจกเงาราบ" ที่อยู่ห่างตัวเขา `40 + 0.80 = 40.8 cm` ภาพอยู่หลังกระจกเงานั้น 40.8 cm คือหลังผิวหน้า `0.80 + 40.8 = 41.6 cm` (42.4 cm คือใช้ความหนาจริง 1.2 cm ไม่คิดความลึกปรากฏ · 40.8 cm คือวัดจากผิวเงินที่ปรากฏ ไม่ใช่จากผิวหน้า · 43.6 cm คือคูณด้วย n แทนการหาร)', en: 'Seen through the glass, the silvering appears only `t/n = 1.2/1.50 = 0.80 cm` behind the front face, so it acts as a plane mirror `40 + 0.80 = 40.8 cm` from him. The image is 40.8 cm behind that mirror, i.e. `0.80 + 40.8 = 41.6 cm` behind the front face. (42.4 cm uses the real 1.2 cm thickness, ignoring apparent depth; 40.8 cm measures from the apparent silvering, not the front face; 43.6 cm multiplies by n instead of dividing.)' },
      lesson: 'tang/physics/refraction',
      calc: { got: () => 1.2 / 1.5 + (40 + 1.2 / 1.5), want: 41.6, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 38 · Thin lenses ────────────────────────────────────────────────────

const SIGN_LENS = {
  th: '**ข้อตกลงเครื่องหมายของเลนส์ (ใช้ทุกข้อในบทนี้):** `s_o` เป็นบวกสำหรับ **วัตถุจริง** (อยู่ฝั่งที่แสงเข้า) และเป็นลบสำหรับวัตถุเสมือน (บทถัดไป) · `s_i` เป็น **บวก** เมื่อเป็น **ภาพจริง** (อยู่ **อีกฝั่ง** ของเลนส์ ฝั่งที่แสงออก) และเป็น **ลบ** เมื่อเป็น **ภาพเสมือน** (อยู่ **ฝั่งเดียวกับวัตถุ**) · `f` เป็น **บวกสำหรับเลนส์รวมแสง (นูน)** และ **ลบสำหรับเลนส์กระจายแสง (เว้า)**',
  en: '**Lens sign convention (used in every question in this chapter):** `s_o` is positive for a **real object** (on the side the light comes from) and negative for a virtual object (next chapter) · `s_i` is **positive** for a **real image** (on the **other side** of the lens, where the light goes) and **negative** for a **virtual image** (on the **same side as the object**) · `f` is **positive for a converging lens** and **negative for a diverging lens**.',
};

/** Lensmaker's equation: f from n (relative) and the two radii (∞ for a flat face). */
const lensmaker = (n: number, r1: number, r2: number) => 1 / ((n - 1) * (1 / r1 - 1 / r2));

const lenses: Lesson = {
  id: 'lenses',
  title: { th: 'เลนส์บาง', en: 'Thin lenses' },
  summary: {
    th: 'เลนส์รวมแสงและกระจายแสง จุดโฟกัส สมการเลนส์ 1/s_o + 1/s_i = 1/f และข้อตกลงเครื่องหมาย รังสีหลัก ภาพในแต่ละตำแหน่งวัตถุ การฉายภาพบนฉาก สมการช่างทำเลนส์ เลนส์ในตัวกลางอื่น กำลังเลนส์ (ไดออปเตอร์) และเลนส์ประกบกัน',
    en: 'Converging and diverging lenses, focal points, the lens equation 1/s_o + 1/s_i = 1/f and its sign convention, principal rays, the image for each object position, projecting onto a screen, the lensmaker’s equation, lenses in other media, lens power (diopters) and lenses in contact.',
  },
  minutes: 35,
  group: PHY.optics,
  ref: SCHAUM(38),
  covers: ['S38:type-of-lenses', 'S38:object-and-image-relation', 'S38:lensmaker-s-equation', 'S38:lens-power', 'S38:lenses-in-contact'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Converging (convex, positive) lens', th: 'เลนส์รวมแสง (เลนส์นูน เลนส์บวก)', note: { th: 'หนาตรงกลาง บางที่ขอบ', en: 'thicker at the center than at the rim' } },
        { en: 'Diverging (concave, negative) lens', th: 'เลนส์กระจายแสง (เลนส์เว้า เลนส์ลบ)', note: { th: 'บางตรงกลาง หนาที่ขอบ', en: 'thinner at the center than at the rim' } },
        { en: 'Biconvex / plano-convex / meniscus', th: 'นูนสองหน้า / นูนแบนราบ / เลนส์เสี้ยวพระจันทร์' },
        { en: 'Optical center', th: 'จุดศูนย์กลางเลนส์', note: { th: 'รังสีที่ผ่านจุดนี้ไม่เบน (สำหรับเลนส์บาง)', en: 'a ray through it is not deviated (thin lens)' } },
        { en: 'Principal focus (focal point) F', th: 'จุดโฟกัสหลัก', note: { th: 'เลนส์หนึ่งมีจุดโฟกัสสองจุด อยู่สองข้างห่างเท่ากัน', en: 'each lens has two, one on each side at the same distance' } },
        { en: 'Focal length f', th: 'ความยาวโฟกัส' },
        { en: 'Paraxial rays', th: 'รังสีใกล้แกน' },
        { en: 'Thin lens', th: 'เลนส์บาง (ความหนาน้อยมากเทียบกับ s_o, s_i, f)' },
        { en: 'Real / virtual object', th: 'วัตถุจริง / วัตถุเสมือน' },
        { en: "Lensmaker's equation", th: 'สมการช่างทำเลนส์' },
        { en: 'Radius of curvature r', th: 'รัศมีความโค้งของผิวเลนส์' },
        { en: 'Lens power P', th: 'กำลังเลนส์', note: { th: 'P = 1/f (f เป็นเมตร) หน่วยไดออปเตอร์ D = m⁻¹', en: 'P = 1/f (f in metres), unit diopter D = m⁻¹' } },
        { en: 'Diopter (D)', th: 'ไดออปเตอร์' },
        { en: 'Lenses in contact', th: 'เลนส์ประกบกัน' },
        { en: 'Achromatic lens (doublet)', th: 'เลนส์อะโครแมติก (แก้ความคลาดสี)' },
        { en: 'Chromatic / spherical aberration', th: 'ความคลาดสี / ความคลาดทรงกลม' },
      ],
    },

    { kind: 'heading', text: { th: '1. ชนิดของเลนส์ (Types of lenses)', en: '1. Types of lenses' } },
    {
      kind: 'text',
      body: {
        th: 'เลนส์ทำงานด้วยการหักเหที่ผิวโค้งสองผิว\n\n- **เลนส์รวมแสง (converging) หรือเลนส์บวก:** หนาตรงกลางกว่าที่ขอบ (นูนสองหน้า นูนแบนราบ หรือเสี้ยวพระจันทร์ที่ตรงกลางหนา) รวมลำแสงขนานไปตัดกันจริงที่ **จุดโฟกัสจริง F**\n- **เลนส์กระจายแสง (diverging) หรือเลนส์ลบ:** บางตรงกลางกว่าที่ขอบ ทำให้ลำแสงขนานกระจายออกเหมือนแผ่มาจาก **จุดโฟกัสเสมือน F** ด้านหน้าเลนส์\n\n**ความยาวโฟกัส f** คือระยะจากเลนส์ถึง F เนื่องจากกลับด้านเลนส์ได้โดยรังสีไม่เปลี่ยน เลนส์หนึ่งจึงมี **จุดโฟกัสสองจุด** ห่างเท่ากันทั้งสองข้าง\n\nระวัง: "นูน" จะรวมแสงก็ต่อเมื่อวัสดุเลนส์มี n มากกว่าตัวกลางรอบ ๆ ถ้าเอาเลนส์แก้วนูนไปแช่ในของเหลวที่ n มากกว่าแก้ว มันจะกลายเป็นเลนส์กระจายแสง (ดูหัวข้อ 3)',
        en: 'A lens works by refraction at two curved surfaces.\n\n- **Converging (positive) lens:** thicker at the center than at the rim (biconvex, plano-convex, or a meniscus that is thicker in the middle). It brings a parallel beam to a real crossing point, the **real focus F**.\n- **Diverging (negative) lens:** thinner at the center than at the rim. A parallel beam spreads out as if from a **virtual focus F** in front of the lens.\n\nThe **focal length f** is the distance from the lens to F. Because a lens can be turned around without changing the rays, every lens has **two focal points**, the same distance away on each side.\n\nCareful: a "convex" lens converges only if its material has a larger n than its surroundings. A glass convex lens dipped in a liquid of higher n than the glass becomes a diverging lens (section 3).',
      },
    },

    { kind: 'heading', text: { th: '2. ความสัมพันธ์ระหว่างวัตถุและภาพ (Object and image relation)', en: '2. The object–image relation' } },
    {
      kind: 'text',
      body: {
        th: 'สำหรับเลนส์บางและรังสีใกล้แกน ใช้สมการเดียวกับกระจก:\n\n`1/s_o + 1/s_i = 1/f`\n\n' +
          SIGN_LENS.th +
          '\n\nต่างจากกระจกตรงที่ภาพจริงของเลนส์อยู่ **อีกฝั่ง** (แสงทะลุผ่าน) ส่วนภาพจริงของกระจกอยู่ฝั่งเดียวกับวัตถุ (แสงสะท้อนกลับ)\n\n**รังสีหลักของเลนส์:**\n\n1. รังสี **ขนานแกน** → หักเหผ่าน **F ด้านหลัง** (เลนส์เว้า: กระจายออกเหมือนมาจาก F ด้านหน้า)\n2. รังสี **ผ่านจุดศูนย์กลางเลนส์** → ไปตรง ไม่เบน\n3. รังสี **ผ่าน F ด้านหน้า** (เลนส์เว้า: เล็งไปที่ F ด้านหลัง) → ออกมา **ขนานแกน**\n\n**กำลังขยาย:** `|m| = h_i/h_o = |s_i/s_o|` (หนังสือใช้ค่าสัมบูรณ์) และแบบมีเครื่องหมาย `m = −s_i/s_o` ติดลบ = หัวกลับ\n\n**การฉายภาพบนฉาก:** ภาพบนฉากต้องเป็นภาพจริง (s_i > 0) ถ้าวัตถุกับฉากห่างกัน D แล้ว `s_o + s_i = D` ถ้าต้องการกำลังขยาย M แล้ว `s_i = M·s_o` และพิสูจน์ได้ว่า **ระยะเลนส์ถึงฉาก** `s_i = f(M + 1)` · ถ้า D คงที่ จะมี **สองตำแหน่ง** ที่วางเลนส์แล้วภาพชัด (สลับค่า s_o กับ s_i กัน ภาพหนึ่งขยาย อีกภาพย่อ) แก้สมการกำลังสอง `s_o² − D·s_o + fD = 0` ซึ่งมีคำตอบจริงเมื่อ `D ≥ 4f` เท่านั้น (ระยะวัตถุถึงฉากสั้นที่สุดคือ 4f เมื่อวัตถุอยู่ที่ 2f)\n\n**กำลังขยาย M เท่า มีได้สองตำแหน่งวัตถุ:** ภาพจริงหัวกลับที่ `s_o = f(1 + 1/M)` และภาพเสมือนหัวตั้งที่ `s_o = f(1 − 1/M)`',
        en: 'For a thin lens and paraxial rays, the equation is the same as for mirrors:\n\n`1/s_o + 1/s_i = 1/f`\n\n' +
          SIGN_LENS.en +
          '\n\nThe difference from a mirror: a lens’s real image is on the **other side** (light passes through), while a mirror’s real image is on the object’s side (light bounces back).\n\n**Principal rays for a lens:**\n\n1. A ray **parallel to the axis** → refracts through the **far-side F** (diverging lens: spreads out as if from the near-side F).\n2. A ray **through the optical center** → goes straight on, undeviated.\n3. A ray **through the near-side F** (diverging: heading for the far-side F) → leaves **parallel to the axis**.\n\n**Magnification:** `|m| = h_i/h_o = |s_i/s_o|` (the book uses the absolute value); signed, `m = −s_i/s_o`, negative = inverted.\n\n**Projecting onto a screen:** an image on a screen must be real (s_i > 0). With object and screen a distance D apart, `s_o + s_i = D`. For a magnification M, `s_i = M·s_o`, and one can show the **lens-to-screen distance** is `s_i = f(M + 1)`. For a fixed D there are **two lens positions** that give a sharp image (s_o and s_i swap; one image enlarged, one reduced), from the quadratic `s_o² − D·s_o + fD = 0`, which has real solutions only if `D ≥ 4f` (the shortest object-to-screen distance is 4f, with the object at 2f).\n\n**A magnification of M happens at two object positions:** a real, inverted image at `s_o = f(1 + 1/M)` and a virtual, erect image at `s_o = f(1 − 1/M)`.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการเลนส์บางและกำลังขยาย', en: 'Thin-lens equation and magnification' },
      expr: '1/s_o + 1/s_i = 1/f      |m| = h_i/h_o = |s_i/s_o|      m = −s_i/s_o',
      vars: [
        { sym: 's_o', meaning: { th: 'ระยะวัตถุ (บวก = วัตถุจริง)', en: 'object distance (positive = real object)' } },
        { sym: 's_i', meaning: { th: 'ระยะภาพ: บวก = ภาพจริงอีกฝั่ง ลบ = ภาพเสมือนฝั่งเดียวกับวัตถุ', en: 'image distance: positive = real, far side; negative = virtual, object side' } },
        { sym: 'f', meaning: { th: 'บวก = เลนส์รวมแสง ลบ = เลนส์กระจายแสง', en: 'positive = converging, negative = diverging' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ฉายภาพบนฉาก (ภาพจริง กำลังขยาย M)', en: 'Projecting onto a screen (real image, magnification M)' },
      expr: 's_i = M·s_o      s_o + s_i = D      s_i = f(M + 1)      two positions only if D ≥ 4f',
      vars: [{ sym: 'D', meaning: { th: 'ระยะจากวัตถุถึงฉาก', en: 'object-to-screen distance' } }],
    },
    {
      kind: 'table',
      caption: { th: 'ภาพจากเลนส์รวมแสง (ความยาวโฟกัส f) และเลนส์กระจายแสง', en: 'Images in a converging lens (focal length f) and a diverging lens' },
      head: [{ th: 'ตำแหน่งวัตถุ', en: 'Object position' }, { th: 'ตำแหน่งภาพ', en: 'Image position' }, { th: 'ลักษณะภาพ', en: 'Image' }],
      rows: [
        [{ th: 'อนันต์', en: 'Infinity' }, { th: 'ที่ F อีกฝั่ง', en: 'At F, far side' }, { th: 'จริง หัวกลับ เป็นจุด', en: 'Real, inverted, a point' }],
        [{ th: 'ไกลกว่า 2f', en: 'Beyond 2f' }, { th: 'ระหว่าง f กับ 2f อีกฝั่ง', en: 'Between f and 2f, far side' }, { th: 'จริง หัวกลับ ย่อ (กล้องถ่ายรูป ตา)', en: 'Real, inverted, reduced (camera, eye)' }],
        [{ th: 'ที่ 2f', en: 'At 2f' }, { th: 'ที่ 2f อีกฝั่ง', en: 'At 2f, far side' }, { th: 'จริง หัวกลับ เท่าวัตถุ', en: 'Real, inverted, same size' }],
        [{ th: 'ระหว่าง f กับ 2f', en: 'Between f and 2f' }, { th: 'ไกลกว่า 2f อีกฝั่ง', en: 'Beyond 2f, far side' }, { th: 'จริง หัวกลับ ขยาย (เครื่องฉาย)', en: 'Real, inverted, enlarged (projector)' }],
        [{ th: 'ที่ f', en: 'At f' }, { th: 'อนันต์', en: 'Infinity' }, { th: 'ไม่เกิดภาพ (รังสีออกขนาน)', en: 'No image (rays leave parallel)' }],
        [{ th: 'ใกล้กว่า f', en: 'Inside f' }, { th: 'ฝั่งเดียวกับวัตถุ', en: 'Object side' }, { th: 'เสมือน หัวตั้ง ขยาย (แว่นขยาย)', en: 'Virtual, erect, enlarged (magnifier)' }],
        [{ th: 'เลนส์กระจายแสง ที่ใดก็ได้', en: 'Diverging lens, anywhere' }, { th: 'ฝั่งเดียวกับวัตถุ ภายใน f', en: 'Object side, inside f' }, { th: 'เสมือน หัวตั้ง ย่อ เสมอ', en: 'Always virtual, erect, reduced' }],
      ],
    },
    {
      kind: 'figure',
      id: 'pop-lens',
      params: { kind: 0, so: 25, f: 15 },
      caption: {
        th: 'ค่าเริ่มต้นคือเลนส์นูน f = 15 cm วัตถุห่าง 25 cm (ตัวอย่างข้อแรก) ลากวัตถุผ่าน 2F, F และเข้าไปใน F เทียบกับตาราง แล้วสลับเป็นเลนส์เว้า: ภาพเสมือนหัวตั้งย่อเสมอ',
        en: 'It starts at a converging lens, f = 15 cm, object at 25 cm (the first example). Drag the object past 2F, F and inside F and compare with the table, then switch to diverging: always virtual, erect and reduced.',
      },
    },

    { kind: 'heading', text: { th: "3. สมการช่างทำเลนส์ (Lensmaker's equation)", en: "3. The lensmaker's equation" } },
    {
      kind: 'text',
      body: {
        th: 'ความยาวโฟกัสของเลนส์บางขึ้นกับดัชนีหักเหของวัสดุ n และรัศมีความโค้งของสองผิว r₁ (ผิวที่แสงเข้า) และ r₂ (ผิวที่แสงออก):\n\n`1/f = (n − 1)(1/r₁ − 1/r₂)`\n\n**ข้อตกลงเครื่องหมายของรัศมี (แสงเดินจากซ้ายไปขวา):** r เป็น **บวก** เมื่อจุดศูนย์กลางความโค้งของผิวนั้นอยู่ **ทางขวา** ของผิว และเป็น **ลบ** เมื่ออยู่ทางซ้าย ผิวราบมี `r = ∞` (`1/r = 0`)\n\n- นูนสองหน้า: r₁ > 0, r₂ < 0 → วงเล็บเป็นบวก เลนส์รวมแสง\n- เว้าสองหน้า: r₁ < 0, r₂ > 0 → เลนส์กระจายแสง\n- เลนส์เสี้ยวพระจันทร์ (ผิวนูนหนึ่ง เว้าหนึ่ง): r₁ และ r₂ เครื่องหมายเดียวกัน ผิวที่โค้งมากกว่า (r เล็กกว่า) เป็นตัวตัดสิน\n\nสมการนี้ใช้ได้กับเลนส์บางทุกแบบ และไม่ว่าจะกลับเลนส์ด้านไหน f ยังเท่าเดิม\n\n**เลนส์ในตัวกลางอื่น:** ถ้าเลนส์ดัชนี n₁ อยู่ในตัวกลางดัชนี n₂ ให้แทน n ด้วย `n₁/n₂` เลนส์แก้วในน้ำจึงมี f ยาวขึ้นมาก (รวมแสงน้อยลง) และถ้า n₂ > n₁ เครื่องหมายของ f กลับ เลนส์นูนกลายเป็นเลนส์กระจายแสง (เหตุผลที่ตาคนมองใต้น้ำแล้วมัว: กระจกตาแทบหักเหแสงไม่ได้เพราะ n ใกล้น้ำ)',
        en: 'The focal length of a thin lens depends on its material’s index n and the radii of its two surfaces, r₁ (where light enters) and r₂ (where it leaves):\n\n`1/f = (n − 1)(1/r₁ − 1/r₂)`\n\n**Radius sign convention (light travelling left to right):** r is **positive** when that surface’s center of curvature lies to the **right** of the surface, **negative** when it lies to the left. A flat face has `r = ∞` (`1/r = 0`).\n\n- Biconvex: r₁ > 0, r₂ < 0 → the bracket is positive: converging.\n- Biconcave: r₁ < 0, r₂ > 0 → diverging.\n- Meniscus (one convex, one concave face): r₁ and r₂ have the same sign; the more strongly curved face (smaller r) decides.\n\nThe equation holds for every type of thin lens, and turning the lens around leaves f unchanged.\n\n**A lens in another medium:** if a lens of index n₁ sits in a medium of index n₂, replace n by `n₁/n₂`. A glass lens in water therefore has a much longer f (it converges less), and if n₂ > n₁ the sign of f flips: a convex lens diverges. (This is why human eyes see blurry under water: the cornea barely refracts because its n is close to water’s.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการช่างทำเลนส์', en: "Lensmaker's equation" },
      expr: '1/f = (n − 1)(1/r₁ − 1/r₂)      {in a medium:} n → n_lens/n_medium',
      vars: [
        { sym: 'n', meaning: { th: 'ดัชนีหักเหของวัสดุเลนส์ (เทียบกับตัวกลางรอบ ๆ)', en: 'index of the lens material (relative to its surroundings)' } },
        { sym: 'r₁, r₂', meaning: { th: 'รัศมีความโค้งผิวแรกและผิวที่สอง: บวกเมื่อจุดศูนย์กลางความโค้งอยู่ทางขวาของผิว ลบเมื่ออยู่ทางซ้าย ผิวราบ = ∞', en: 'radii of the first and second faces: positive if the center of curvature is to the right of the face, negative if to the left; flat = ∞' } },
      ],
    },

    { kind: 'heading', text: { th: '4. กำลังเลนส์ (Lens power)', en: '4. Lens power' } },
    {
      kind: 'text',
      body: {
        th: '**กำลังเลนส์** คือส่วนกลับของความยาวโฟกัส **เมื่อ f เป็นเมตร** หน่วยคือ **ไดออปเตอร์ (diopter, D = m⁻¹)** ที่จักษุแพทย์ใช้สั่งแว่น\n\n- เลนส์รวมแสง P เป็นบวก เลนส์กระจายแสง P เป็นลบ\n- f สั้น = กำลังมาก (หักเหแสงแรง) เช่น f = +25 cm → P = +4.0 D · f = −50 cm → P = −2.0 D\n- อย่าลืมแปลง cm เป็น m ก่อน ใช้ cm ตรง ๆ จะได้ค่าผิดไป 100 เท่า',
        en: '**Lens power** is the reciprocal of the focal length **in metres**. Its unit is the **diopter (D = m⁻¹)**, which optometrists use for prescriptions.\n\n- Converging lenses have positive P, diverging lenses negative P.\n- Short f = high power (bends light strongly): f = +25 cm → P = +4.0 D; f = −50 cm → P = −2.0 D.\n- Convert cm to m first; using cm directly gives a value 100 times too small.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังเลนส์', en: 'Lens power' },
      expr: 'P = 1/f      (f in metres, P in diopters {D = m⁻¹})',
      vars: [{ sym: 'P', meaning: { th: 'บวก = รวมแสง ลบ = กระจายแสง', en: 'positive = converging, negative = diverging' } }],
    },

    { kind: 'heading', text: { th: '5. เลนส์ประกบกัน (Lenses in contact)', en: '5. Lenses in contact' } },
    {
      kind: 'text',
      body: {
        th: 'เลนส์บางสองชิ้นที่วางชิดกันทำตัวเหมือนเลนส์เดียวที่มี `1/f = 1/f₁ + 1/f₂` หรือ **กำลังรวม = ผลบวกของกำลัง** `P = P₁ + P₂` (ใส่เครื่องหมายด้วย)\n\nตัวอย่างการใช้: **เลนส์อะโครแมติก (achromatic doublet)** ประกบเลนส์นูนแก้วคราวน์กับเลนส์เว้าแก้วฟลินต์ ให้ความคลาดสีหักล้างกันแต่ยังเหลือกำลังรวมแสง ใช้ในกล้องและกล้องสองตาคุณภาพดี\n\nถ้าเลนส์ไม่ได้ชิดกัน (อยู่ห่างกัน) สูตรนี้ใช้ไม่ได้ ต้องหาภาพทีละเลนส์ (บทถัดไป)',
        en: 'Two thin lenses placed together act as one lens with `1/f = 1/f₁ + 1/f₂`; that is, **the powers add**: `P = P₁ + P₂` (with their signs).\n\nA use: the **achromatic doublet** cements a crown-glass converging lens to a flint-glass diverging lens so their chromatic aberrations cancel while some converging power remains. Good cameras and binoculars use them.\n\nIf the lenses are separated, this formula does not apply: find the image one lens at a time (next chapter).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เลนส์บางประกบกัน', en: 'Thin lenses in contact' },
      expr: '1/f = 1/f₁ + 1/f₂ + …      P = P₁ + P₂ + …',
      vars: [{ sym: 'f₁, f₂', meaning: { th: 'ความยาวโฟกัสของแต่ละเลนส์ พร้อมเครื่องหมาย', en: 'focal lengths of each lens, with their signs' } }],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'วัตถุสูง 3.0 cm อยู่หน้าเลนส์รวมแสงความยาวโฟกัส +15 cm เป็นระยะ 25 cm ภาพสูงเท่าใด (ข้อตกลง: f บวกสำหรับเลนส์รวมแสง, s_i บวก = ภาพจริงอีกฝั่ง)',
        en: 'A 3.0 cm tall object stands 25 cm in front of a converging lens of focal length +15 cm. How tall is the image? (Convention: f positive for a converging lens; s_i positive = real image on the far side.)',
      },
      choices: ['1.1 cm', '4.5 cm', '2.0 cm', '37.5 cm', NONE],
      answer: 1,
      steps: [
        { th: '`1/s_i = 1/15 − 1/25 = (5 − 3)/75 = 2/75` → `s_i = +37.5 cm` ภาพจริงอีกฝั่ง', en: '`1/s_i = 1/15 − 1/25 = (5 − 3)/75 = 2/75` → `s_i = +37.5 cm`: a real image on the far side.' },
        { th: '`|m| = 37.5/25 = 1.5` → ภาพสูง `1.5 × 3.0 = 4.5 cm` หัวกลับ (วัตถุอยู่ระหว่าง f กับ 2f ภาพจึงขยาย) ตอบ B', en: '`|m| = 37.5/25 = 1.5` → image height `1.5 × 3.0 = 4.5 cm`, inverted (the object is between f and 2f, so the image is enlarged). Answer B.' },
        { th: '1.1 cm มาจากการบวก `1/15 + 1/25` · 2.0 cm คือคูณด้วย s_o/s_i กลับด้าน · 37.5 cm คือระยะภาพ ไม่ใช่ความสูง', en: '1.1 cm comes from adding `1/15 + 1/25`; 2.0 cm multiplies by s_o/s_i upside down; 37.5 cm is the image distance, not its height.' },
      ],
      calc: { got: () => (3.0 * img(25, 15)) / 25, want: 4.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'วัตถุอยู่หน้าเลนส์กระจายแสงความยาวโฟกัส −15 cm เป็นระยะ 30 cm ระยะภาพ s_i เท่าใด (ข้อตกลง: f ลบสำหรับเลนส์กระจายแสง, s_i ลบ = ภาพเสมือนฝั่งเดียวกับวัตถุ)',
        en: 'An object is 30 cm in front of a diverging lens of focal length −15 cm. What is the image distance s_i? (Convention: f negative for a diverging lens; s_i negative = virtual image on the object’s side.)',
      },
      choices: ['10 cm', '−30 cm', '30 cm', '−10 cm', NONE],
      answer: 3,
      steps: [
        { th: '`1/s_i = 1/f − 1/s_o = −1/15 − 1/30 = (−2 − 1)/30 = −3/30` → `s_i = −10 cm`', en: '`1/s_i = 1/f − 1/s_o = −1/15 − 1/30 = (−2 − 1)/30 = −3/30` → `s_i = −10 cm`.' },
        { th: 'ติดลบ: ภาพเสมือนอยู่ฝั่งเดียวกับวัตถุ ห่างเลนส์ 10 cm หัวตั้ง `|m| = 10/30 = 0.33` ตอบ D', en: 'Negative: a virtual image on the object’s side, 10 cm from the lens, erect, `|m| = 10/30 = 0.33`. Answer D.' },
        { th: '10 cm ลืมเครื่องหมาย · −30 cm คือใช้ `−1/15 + 1/30` (เครื่องหมายของ s_o ผิด) · 30 cm คือคิดเป็นเลนส์รวมแสง f = +15 cm', en: '10 cm drops the sign; −30 cm uses `−1/15 + 1/30` (wrong sign on s_o); 30 cm treats it as a converging lens, f = +15 cm.' },
      ],
      calc: { got: () => img(30, -15), want: -10, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'หลอดไฟกับฉากอยู่ห่างกัน 50 cm คงที่ เลื่อนเลนส์รวมแสงความยาวโฟกัส 8.0 cm ไปมาระหว่างทั้งสอง ตำแหน่งเลนส์ใดบ้างที่ให้ภาพชัดบนฉาก (วัดจากหลอดไฟ)',
        en: 'A lamp and a screen are fixed 50 cm apart. A converging lens of focal length 8.0 cm is moved between them. At which lens positions (measured from the lamp) is a sharp image formed on the screen?',
      },
      choices: [
        { th: '25 cm ตำแหน่งเดียว (กึ่งกลาง)', en: 'Only 25 cm (the midpoint)' },
        { th: '8.0 cm และ 42 cm', en: '8.0 cm and 42 cm' },
        { th: '10 cm และ 40 cm', en: '10 cm and 40 cm' },
        { th: '16 cm และ 34 cm', en: '16 cm and 34 cm' },
        NONE,
      ],
      answer: 2,
      steps: [
        { th: 'ภาพบนฉากเป็นภาพจริง `s_o + s_i = 50` → `1/s_o + 1/(50 − s_o) = 1/8.0`', en: 'An image on a screen is real: `s_o + s_i = 50` → `1/s_o + 1/(50 − s_o) = 1/8.0`.' },
        { th: 'คูณไขว้: `8(50 − s_o) + 8s_o = s_o(50 − s_o)` → `s_o² − 50s_o + 400 = 0` → `s_o = [50 ± √(2500 − 1600)]/2 = (50 ± 30)/2`', en: 'Cross-multiply: `8(50 − s_o) + 8s_o = s_o(50 − s_o)` → `s_o² − 50s_o + 400 = 0` → `s_o = [50 ± √(2500 − 1600)]/2 = (50 ± 30)/2`.' },
        { th: '`s_o = 10 cm` (ภาพขยาย 4 เท่า) หรือ `s_o = 40 cm` (ภาพย่อ 1/4) ตอบ C · ตรวจ: `1/10 + 1/40 = 5/40 = 1/8` ✓ ทำได้เพราะ D = 50 ≥ 4f = 32', en: '`s_o = 10 cm` (image 4 times larger) or `s_o = 40 cm` (image a quarter size). Answer C. Check: `1/10 + 1/40 = 5/40 = 1/8` ✓. Possible because D = 50 ≥ 4f = 32.' },
        { th: '25 cm ให้ `1/25 + 1/25 = 1/12.5` ไม่เท่ากับ 1/8 · 16 cm คือ 2f ซึ่งต้องใช้ฉากห่าง 4f = 32 cm', en: '25 cm gives `1/25 + 1/25 = 1/12.5`, not 1/8; 16 cm is 2f, which would need the screen at 4f = 32 cm.' },
      ],
      calc: { got: () => (50 - Math.sqrt(50 ** 2 - 4 * 8 * 50)) / 2, want: 10, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'เลนส์นูนสองหน้าทำจากแก้ว n = 1.60 ผิวทั้งสองมีรัศมีความโค้ง 30 cm ความยาวโฟกัสในอากาศเท่าใด',
        en: 'A biconvex lens of glass n = 1.60 has both faces of radius 30 cm. What is its focal length in air?',
      },
      choices: ['50 cm', '25 cm', '9.4 cm', '15 cm', NONE],
      answer: 1,
      steps: [
        { th: 'แสงเข้าจากซ้าย ผิวแรกนูนออกไปทางซ้าย จุดศูนย์กลางความโค้งอยู่ทางขวา `r₁ = +30 cm` ผิวที่สองนูนไปทางขวา จุดศูนย์กลางอยู่ทางซ้าย `r₂ = −30 cm`', en: 'Light enters from the left. The first face bulges left, so its center of curvature is on the right: `r₁ = +30 cm`. The second bulges right, center on the left: `r₂ = −30 cm`.' },
        { th: '`1/f = (1.60 − 1)(1/30 − 1/(−30)) = 0.60 × 2/30 = 0.040 cm⁻¹` → `f = +25 cm` (บวก = รวมแสง) ตอบ B', en: '`1/f = (1.60 − 1)(1/30 − 1/(−30)) = 0.60 × 2/30 = 0.040 cm⁻¹` → `f = +25 cm` (positive: converging). Answer B.' },
        { th: '50 cm คือคิดผิวเดียว (ลืมผิวที่สอง) · 9.4 cm คือใช้ n แทน (n − 1) · 15 cm คือ r/2 แบบกระจก ซึ่งใช้กับเลนส์ไม่ได้ (ถ้าใส่ r₂ = +30 ผิดเครื่องหมาย วงเล็บเป็นศูนย์ ได้ f = ∞)', en: '50 cm counts one face only; 9.4 cm uses n instead of (n − 1); 15 cm is the mirror rule r/2, which does not apply to lenses. (Putting r₂ = +30 by mistake makes the bracket zero, f = ∞.)' },
      ],
      calc: { got: () => lensmaker(1.6, 30, -30), want: 25, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'เลนส์บางสองชิ้น f₁ = +10 cm และ f₂ = −25 cm วางประกบกัน กำลังเลนส์รวมเท่าใด',
        en: 'Two thin lenses, f₁ = +10 cm and f₂ = −25 cm, are placed in contact. What is the power of the combination?',
      },
      choices: ['+6.0 D', '+14.0 D', '−6.0 D', '+0.06 D', NONE],
      answer: 0,
      steps: [
        { th: 'แปลงเป็นเมตรแล้วหากำลังของแต่ละชิ้น: `P₁ = 1/0.10 = +10 D`, `P₂ = 1/(−0.25) = −4.0 D`', en: 'Convert to metres and find each power: `P₁ = 1/0.10 = +10 D`, `P₂ = 1/(−0.25) = −4.0 D`.' },
        { th: '`P = P₁ + P₂ = +10 − 4.0 = +6.0 D` → `f = 1/6.0 = 0.167 m = +16.7 cm` (รวมแสง) ตอบ A', en: '`P = P₁ + P₂ = +10 − 4.0 = +6.0 D` → `f = 1/6.0 = 0.167 m = +16.7 cm` (converging). Answer A.' },
        { th: '+14.0 D คือลืมเครื่องหมายลบของเลนส์เว้า · −6.0 D เครื่องหมายผิด · +0.06 D คือใช้ f เป็น cm', en: '+14.0 D forgets the diverging lens’s minus sign; −6.0 D has the wrong sign; +0.06 D uses f in cm.' },
      ],
      calc: { got: () => 1 / 0.1 + 1 / -0.25, want: 6.0, tol: 1e-9 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'วัตถุอยู่ห่างเลนส์รวมแสง f = 10 cm เป็นระยะ 20 cm ภาพอยู่ห่างเลนส์เท่าใด (s_i บวก = ภาพจริงอีกฝั่ง)', en: 'An object is 20 cm from a converging lens, f = 10 cm. How far from the lens is the image? (s_i positive = real image on the far side.)' },
      choices: ['10 cm', '40 cm', '−20 cm', '20 cm'],
      answer: 3,
      why: { th: 'วัตถุอยู่ที่ 2f: `1/s_i = 1/10 − 1/20 = 1/20` → `s_i = +20 cm` ภาพจริงอีกฝั่งที่ 2f หัวกลับ ขนาดเท่าวัตถุ', en: 'The object is at 2f: `1/s_i = 1/10 − 1/20 = 1/20` → `s_i = +20 cm`, a real image at 2f on the far side, inverted, same size.' },
      calc: { got: () => img(20, 10), want: 20, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'เลนส์ความยาวโฟกัส −40 cm มีกำลังเท่าใด', en: 'What is the power of a lens of focal length −40 cm?' },
      choices: ['−0.025 D', '+2.5 D', '−2.5 D', '−40 D'],
      answer: 2,
      why: { th: '`P = 1/f = 1/(−0.40 m) = −2.5 D` (−0.025 D คือใช้ cm · เครื่องหมายลบบอกว่าเป็นเลนส์กระจายแสง)', en: '`P = 1/f = 1/(−0.40 m) = −2.5 D`. (−0.025 D uses cm; the minus sign says it is diverging.)' },
      calc: { got: () => 1 / -0.4, want: -2.5, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'เลนส์ชนิดใดให้ภาพเสมือน หัวตั้ง ย่อ ของวัตถุจริงเสมอ ไม่ว่าวัตถุอยู่ที่ใด', en: 'Which lens always gives a virtual, erect, reduced image of a real object, wherever it is?' },
      choices: [{ th: 'เลนส์กระจายแสง', en: 'A diverging lens' }, { th: 'เลนส์รวมแสง', en: 'A converging lens' }, { th: 'เลนส์รวมแสงเมื่อวัตถุอยู่ใน f', en: 'A converging lens with the object inside f' }, { th: 'ไม่มีเลนส์แบบนั้น', en: 'No lens does that' }],
      answer: 0,
      why: { th: 'เลนส์กระจายแสง `f < 0` ทำให้ s_i ติดลบเสมอและ |s_i| < s_o ภาพจึงเสมือน หัวตั้ง ย่อ เสมอ ส่วนเลนส์รวมแสงที่วัตถุอยู่ใน f ให้ภาพเสมือนหัวตั้งแต่ **ขยาย**', en: 'A diverging lens has `f < 0`, so s_i is always negative with |s_i| < s_o: always virtual, erect, reduced. A converging lens with the object inside f gives a virtual, erect but **enlarged** image.' },
    },
    {
      kind: 'check',
      q: { th: 'วางวัตถุไว้ที่จุดโฟกัสของเลนส์รวมแสงพอดี เกิดอะไรขึ้น', en: 'An object is placed exactly at the focal point of a converging lens. What happens?' },
      choices: [
        { th: 'ภาพจริงขนาดเท่าวัตถุที่ 2f', en: 'A real, same-size image at 2f' },
        { th: 'รังสีออกจากเลนส์ขนานกัน ไม่เกิดภาพ (ภาพที่อนันต์)', en: 'The rays leave parallel: no image (it is at infinity)' },
        { th: 'ภาพเสมือนที่จุดโฟกัสฝั่งเดียวกัน', en: 'A virtual image at the focal point on the same side' },
        { th: 'ภาพจริงที่จุดโฟกัสอีกฝั่ง', en: 'A real image at the focal point on the far side' },
      ],
      answer: 1,
      why: { th: '`1/s_i = 1/f − 1/f = 0` → s_i = ∞ รังสีทุกเส้นจากจุดบนวัตถุออกไปขนานกัน (หลักการของไฟฉายและไฟสปอตไลต์)', en: '`1/s_i = 1/f − 1/f = 0` → s_i = ∞: all rays from a point on the object leave parallel (the principle of a spotlight).' },
    },
    {
      kind: 'check',
      q: { th: 'เลนส์แก้วนูน (n = 1.50) ถูกจุ่มในของเหลวที่มี n = 1.60 เลนส์นี้จะเป็นอย่างไร', en: 'A convex glass lens (n = 1.50) is immersed in a liquid with n = 1.60. What does the lens become?' },
      choices: [{ th: 'ความยาวโฟกัสเท่าเดิม', en: 'Its focal length is unchanged' }, { th: 'ยังรวมแสงแต่ f ยาวขึ้น', en: 'Still converging, but with a longer f' }, { th: 'กลายเป็นเลนส์กระจายแสง', en: 'It becomes a diverging lens' }, { th: 'กลายเป็นแผ่นใสที่ไม่หักเหแสง', en: 'It becomes a plain window that does not refract' }],
      answer: 2,
      why: { th: 'ในตัวกลางใช้ `n_lens/n_medium − 1 = 1.50/1.60 − 1 = −0.0625` ติดลบ ทำให้ f ติดลบ เลนส์นูนจึงกระจายแสง (ถ้าของเหลวมี n = 1.50 พอดี เลนส์จะ "หายไป" ไม่หักเหแสง)', en: 'In a medium use `n_lens/n_medium − 1 = 1.50/1.60 − 1 = −0.0625`, which is negative, so f is negative: the convex lens diverges. (In a liquid of exactly n = 1.50 the lens would "vanish" and not refract.)' },
    },
    {
      kind: 'check',
      q: { th: 'เลนส์บาง f = +20 cm และ +30 cm วางประกบกัน ความยาวโฟกัสรวมเท่าใด', en: 'Thin lenses of f = +20 cm and +30 cm are placed in contact. What is the combined focal length?' },
      choices: ['50 cm', '25 cm', '10 cm', '12 cm'],
      answer: 3,
      why: { th: '`1/f = 1/20 + 1/30 = 5/60` → `f = 12 cm` สั้นกว่าทั้งสองชิ้น (กำลังรวมมากขึ้น) · 50 cm คือบวก f ตรง ๆ ซึ่งผิด ต้องบวกส่วนกลับ', en: '`1/f = 1/20 + 1/30 = 5/60` → `f = 12 cm`, shorter than either (more power). 50 cm adds the f values directly, which is wrong: add the reciprocals.' },
      calc: { got: () => 1 / (1 / 20 + 1 / 30), want: 12, tol: 1e-9 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อย:\n\n- ใส่เครื่องหมาย f ก่อนเสมอ: เลนส์เว้า/กระจายแสง **ติดลบ**\n- s_i บวก = ภาพจริง **อีกฝั่ง** ของเลนส์ (ต่างจากกระจกที่ภาพจริงอยู่ฝั่งเดียวกับวัตถุ)\n- ภาพบนฉากต้องเป็นภาพจริง ใช้ `s_o + s_i = D` และ `s_i = M s_o`\n- กำลังเลนส์ใช้ f เป็น **เมตร** · เลนส์ประกบกันให้บวก **กำลัง** (หรือส่วนกลับของ f) ไม่ใช่บวก f\n- สมการช่างทำเลนส์: ระวังเครื่องหมายของ r₂ นูนสองหน้า r₂ ติดลบ · ในตัวกลางอื่นใช้ n_lens/n_medium\n\nทางลัด: s_o = 2f → s_i = 2f ภาพเท่าวัตถุ · วัตถุที่ f → ไม่เกิดภาพ · วัตถุไกลมาก → ภาพที่ f',
        en: 'Common slips:\n\n- Give f its sign first: a concave/diverging lens is **negative**.\n- Positive s_i = a real image on the **far side** of the lens (unlike a mirror, whose real image is on the object’s side).\n- An image on a screen is real: use `s_o + s_i = D` and `s_i = M s_o`.\n- Power uses f in **metres**. For lenses in contact add the **powers** (reciprocals of f), never the f values.\n- Lensmaker: watch the sign of r₂; a biconvex lens has negative r₂. In another medium use n_lens/n_medium.\n\nShortcuts: s_o = 2f → s_i = 2f, same size · object at f → no image · very distant object → image at f.',
      },
    },
    { kind: 'see', to: 'tang/physics/refraction', label: { th: 'ทบทวน: การหักเหและกฎของสเนลล์', en: "Review: refraction and Snell's law" } },
    { kind: 'see', to: 'tang/physics/optical-instruments', label: { th: 'ต่อด้วย: ทัศนอุปกรณ์', en: 'Next up: optical instruments' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'ตามข้อตกลงเครื่องหมายของเลนส์ ถ้าคำนวณได้ s_i ติดลบ หมายความว่าอย่างไร', en: 'In the lens sign convention, what does a negative s_i mean?' },
      choices: [
        { th: 'ภาพเสมือน อยู่ฝั่งเดียวกับวัตถุ', en: 'A virtual image on the same side as the object' },
        { th: 'ภาพจริง อยู่อีกฝั่งของเลนส์', en: 'A real image on the far side of the lens' },
        { th: 'เลนส์เป็นเลนส์กระจายแสงเสมอ', en: 'The lens must be diverging' },
        { th: 'ภาพหัวกลับ', en: 'The image is inverted' },
        NONE,
      ],
      answer: 0,
      explain: { th: 's_i ลบ = ภาพเสมือนฝั่งเดียวกับวัตถุ (หัวตั้ง) เลนส์รวมแสงก็ให้ s_i ลบได้เมื่อวัตถุอยู่ใน f จึงไม่จำเป็นต้องเป็นเลนส์กระจายแสง', en: 'Negative s_i = a virtual image on the object’s side (erect). A converging lens also gives negative s_i when the object is inside f, so the lens need not be diverging.' },
      lesson: 'tang/physics/lenses',
    },
    {
      id: 'q2',
      q: { th: 'วัตถุอยู่หน้าเลนส์รวมแสง f = +12 cm เป็นระยะ 18 cm ภาพอยู่ห่างเลนส์เท่าใด (s_i บวก = ภาพจริงอีกฝั่ง)', en: 'An object is 18 cm in front of a converging lens, f = +12 cm. How far from the lens is the image? (s_i positive = real image on the far side.)' },
      choices: ['36 cm', '7.2 cm', '−36 cm', '6.0 cm', NONE],
      answer: 0,
      explain: { th: '`1/s_i = 1/12 − 1/18 = (3 − 2)/36 = 1/36` → `s_i = +36 cm` ภาพจริงขยาย 2 เท่า (7.2 cm คือบวกส่วนกลับ · 6.0 cm คือ 18 − 12)', en: '`1/s_i = 1/12 − 1/18 = (3 − 2)/36 = 1/36` → `s_i = +36 cm`, real and twice the size. (7.2 cm adds the reciprocals; 6.0 cm is 18 − 12.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => img(18, 12), want: 36, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'วัตถุสูง 5.0 cm อยู่ห่างเลนส์รวมแสง f = +20 cm เป็นระยะ 30 cm ภาพสูงเท่าใด', en: 'A 5.0 cm tall object is 30 cm from a converging lens, f = +20 cm. How tall is the image?' },
      choices: ['2.5 cm', '2.0 cm', '5.0 cm', '10 cm', NONE],
      answer: 3,
      explain: { th: '`1/s_i = 1/20 − 1/30 = 1/60` → `s_i = 60 cm` · `|m| = 60/30 = 2` → `h_i = 10 cm` หัวกลับ (2.5 cm คือคูณด้วย s_o/s_i · 2.0 cm มาจากการบวกส่วนกลับได้ s_i = 12 cm)', en: '`1/s_i = 1/20 − 1/30 = 1/60` → `s_i = 60 cm`; `|m| = 60/30 = 2` → `h_i = 10 cm`, inverted. (2.5 cm multiplies by s_o/s_i; 2.0 cm comes from adding the reciprocals, s_i = 12 cm.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => (5.0 * img(30, 20)) / 30, want: 10, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'วัตถุอยู่ห่างเลนส์รวมแสง f = +20 cm เป็นระยะ 8.0 cm ภาพเป็นอย่างไร', en: 'An object is 8.0 cm from a converging lens, f = +20 cm. What is the image?' },
      choices: [
        { th: 'ภาพจริง หัวกลับ ขยาย 1.7 เท่า ห่างเลนส์ 13.3 cm อีกฝั่ง', en: 'Real, inverted, 1.7×, 13.3 cm on the far side' },
        { th: 'ภาพเสมือน หัวตั้ง ย่อ 0.71 เท่า ห่างเลนส์ 5.7 cm ฝั่งวัตถุ', en: 'Virtual, erect, 0.71×, 5.7 cm on the object side' },
        { th: 'ภาพเสมือน หัวตั้ง ขยาย 1.7 เท่า ห่างเลนส์ 13.3 cm ฝั่งวัตถุ', en: 'Virtual, erect, 1.7×, 13.3 cm on the object side' },
        { th: 'ไม่เกิดภาพ', en: 'No image' },
        NONE,
      ],
      answer: 2,
      explain: { th: '`1/s_i = 1/20 − 1/8 = (2 − 5)/40 = −3/40` → `s_i = −13.3 cm` ภาพเสมือนฝั่งวัตถุ `m = −(−13.3)/8 = +1.67` หัวตั้ง ขยาย (วัตถุอยู่ใน f แบบแว่นขยาย) · 5.7 cm มาจากการบวก `1/20 + 1/8`', en: '`1/s_i = 1/20 − 1/8 = (2 − 5)/40 = −3/40` → `s_i = −13.3 cm`: virtual, object side, `m = −(−13.3)/8 = +1.67`, erect and enlarged (object inside f, like a magnifier). 5.7 cm comes from adding `1/20 + 1/8`.' },
      lesson: 'tang/physics/lenses',
    },
    {
      id: 'q5',
      q: { th: 'วัตถุสูง 5.0 cm อยู่ห่างเลนส์กระจายแสง f = −10 cm เป็นระยะ 15 cm ภาพสูงเท่าใด (ข้อตกลง: f ลบสำหรับเลนส์กระจายแสง)', en: 'A 5.0 cm tall object is 15 cm from a diverging lens, f = −10 cm. How tall is the image? (Convention: f negative for a diverging lens.)' },
      choices: ['10 cm', '5.0 cm', '2.0 cm', '3.3 cm', NONE],
      answer: 2,
      explain: { th: '`1/s_i = −1/10 − 1/15 = −5/30` → `s_i = −6.0 cm` (ภาพเสมือน) · `|m| = 6.0/15 = 0.40` → `h_i = 0.40 × 5.0 = 2.0 cm` หัวตั้ง (10 cm คือคิดเป็นเลนส์รวมแสง s_i = +30 · 3.3 cm คือใช้ |f|/s_o · 5.0 cm คือคิดว่าขนาดเท่าเดิม)', en: '`1/s_i = −1/10 − 1/15 = −5/30` → `s_i = −6.0 cm` (virtual); `|m| = 6.0/15 = 0.40` → `h_i = 0.40 × 5.0 = 2.0 cm`, erect. (10 cm treats it as converging, s_i = +30; 3.3 cm uses |f|/s_o; 5.0 cm assumes no change in size.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => (5.0 * Math.abs(img(15, -10))) / 15, want: 2.0, tol: 1e-9 },
    },
    {
      id: 'q6',
      q: { th: 'ฉากอยู่ห่างเลนส์รวมแสง f = +20 cm เป็นระยะ 1.2 m คงที่ ต้องวางวัตถุห่างเลนส์เท่าใดจึงได้ภาพชัดบนฉาก', en: 'A screen is fixed 1.2 m from a converging lens, f = +20 cm. How far from the lens must the object be for a sharp image on the screen?' },
      choices: ['17.1 cm', '100 cm', '20 cm', '24 cm', NONE],
      answer: 3,
      explain: { th: 'ภาพจริง `s_i = +120 cm`: `1/s_o = 1/20 − 1/120 = 5/120` → `s_o = 24 cm` (17.1 cm คือบวกส่วนกลับ · 100 cm คือ 120 − 20)', en: 'Real image, `s_i = +120 cm`: `1/s_o = 1/20 − 1/120 = 5/120` → `s_o = 24 cm`. (17.1 cm adds the reciprocals; 100 cm is 120 − 20.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => img(120, 20), want: 24, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'เลนส์ f = 15 cm ฉายภาพของสไลด์ขยาย 9 เท่าบนฉาก ฉากอยู่ห่างเลนส์เท่าใด', en: 'A lens of f = 15 cm projects a slide onto a screen magnified 9 times. How far is the screen from the lens?' },
      choices: ['135 cm', '120 cm', '150 cm', '16.7 cm', NONE],
      answer: 2,
      explain: { th: 'ภาพจริง `s_i = f(M + 1) = 15 × 10 = 150 cm` (ตรวจ: `s_o = 150/9 = 16.7 cm`, `1/16.7 + 1/150 = 0.0667 = 1/15` ✓) · 135 cm คือ fM · 16.7 cm คือระยะวัตถุ', en: 'Real image: `s_i = f(M + 1) = 15 × 10 = 150 cm`. (Check: `s_o = 150/9 = 16.7 cm`, `1/16.7 + 1/150 = 0.0667 = 1/15` ✓.) 135 cm is fM; 16.7 cm is the object distance.' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => 15 * (9 + 1), want: 150, tol: 1e-9 },
    },
    {
      id: 'q8',
      q: { th: 'เลนส์นูนสองหน้า n = 1.50 มี r₁ = +20 cm และ r₂ = −30 cm (บวกเมื่อจุดศูนย์กลางความโค้งอยู่ทางขวาของผิว) ความยาวโฟกัสเท่าใด', en: 'A biconvex lens of n = 1.50 has r₁ = +20 cm and r₂ = −30 cm (positive when the center of curvature is to the right of the face). What is its focal length?' },
      choices: ['12 cm', '24 cm', '120 cm', '−24 cm', NONE],
      answer: 1,
      explain: { th: '`1/f = 0.50 × (1/20 − 1/(−30)) = 0.50 × (0.0500 + 0.0333) = 0.0417` → `f = +24 cm` (12 cm ลืม (n − 1) · 120 cm คือใส่ r₂ เป็นบวกผิดเครื่องหมาย)', en: '`1/f = 0.50 × (1/20 − 1/(−30)) = 0.50 × (0.0500 + 0.0333) = 0.0417` → `f = +24 cm`. (12 cm forgets (n − 1); 120 cm takes r₂ as positive, the wrong sign.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => lensmaker(1.5, 20, -30), want: 24, tol: 1e-9 },
    },
    {
      id: 'q9',
      q: { th: 'เลนส์เสี้ยวพระจันทร์ n = 1.60 มีผิวนูนรัศมี 10 cm และผิวเว้ารัศมี 15 cm (r₁ = +10 cm, r₂ = +15 cm: แสงเดินจากซ้ายไปขวา r บวกเมื่อจุดศูนย์กลางความโค้งอยู่ทางขวาของผิว) ความยาวโฟกัสเท่าใด และเป็นเลนส์ชนิดใด', en: 'A meniscus lens of n = 1.60 has a convex face of radius 10 cm and a concave face of radius 15 cm (r₁ = +10 cm, r₂ = +15 cm: light travels left to right, r positive when the center of curvature is to the right of the face). What is its focal length, and what kind of lens is it?' },
      choices: [
        { th: '+10 cm รวมแสง', en: '+10 cm, converging' },
        { th: '−50 cm กระจายแสง', en: '−50 cm, diverging' },
        { th: '+50 cm รวมแสง', en: '+50 cm, converging' },
        { th: '+25 cm รวมแสง', en: '+25 cm, converging' },
        NONE,
      ],
      answer: 2,
      explain: { th: '`1/f = 0.60 × (1/10 − 1/15) = 0.60 × (1/30) = 0.020` → `f = +50 cm` บวก รวมแสง (ผิวนูนโค้งมากกว่า ตรงกลางเลนส์จึงหนากว่า) · +10 cm มาจากการบวก `1/10 + 1/15`', en: '`1/f = 0.60 × (1/10 − 1/15) = 0.60 × (1/30) = 0.020` → `f = +50 cm`: positive, converging (the convex face is more curved, so the middle is thicker). +10 cm comes from adding `1/10 + 1/15`.' },
      lesson: 'tang/physics/lenses',
    },
    {
      id: 'q10',
      q: { th: 'เลนส์แก้ว (n = 1.50) มีความยาวโฟกัส +15 cm ในอากาศ เมื่อจุ่มในน้ำ (n = 1.33) ความยาวโฟกัสเป็นเท่าใด', en: 'A glass lens (n = 1.50) has a focal length of +15 cm in air. What is its focal length in water (n = 1.33)?' },
      choices: ['15 cm', '20 cm', '44 cm', '59 cm', NONE],
      answer: 3,
      explain: { th: 'รูปทรงเลนส์เท่าเดิม ส่วน (1/r₁ − 1/r₂) คงที่: `f_{น้ำ}/f_{อากาศ} = (1.50 − 1)/(1.50/1.33 − 1) = 0.50/0.128 = 3.91` → `f = 15 × 3.91 = 58.7 ≈ 59 cm` รวมแสงน้อยลง (44 cm คือใช้ 1.50 − 1.33 แทน 1.50/1.33 − 1 · 20 cm คือคูณ 1.33)', en: 'The shape is unchanged, so (1/r₁ − 1/r₂) is fixed: `f_water/f_air = (1.50 − 1)/(1.50/1.33 − 1) = 0.50/0.128 = 3.91` → `f = 15 × 3.91 = 58.7 ≈ 59 cm`; it converges less. (44 cm uses 1.50 − 1.33 instead of 1.50/1.33 − 1; 20 cm multiplies by 1.33.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => (15 * (1.5 - 1)) / (1.5 / 1.33 - 1), want: 59, tol: 0.5 },
    },
    {
      id: 'q11',
      q: { th: 'เลนส์กำลัง +2.5 D และ −4.0 D วางประกบกัน ความยาวโฟกัสรวมเท่าใด', en: 'Lenses of power +2.5 D and −4.0 D are placed in contact. What is the combined focal length?' },
      choices: ['+15.4 cm', '−66.7 cm', '+66.7 cm', '−1.5 cm', NONE],
      answer: 1,
      explain: { th: '`P = 2.5 − 4.0 = −1.5 D` → `f = 1/(−1.5) = −0.667 m = −66.7 cm` กระจายแสง (+15.4 cm คือบวกขนาดโดยไม่สนเครื่องหมาย 6.5 D · −1.5 cm สับสนระหว่าง D กับ cm)', en: '`P = 2.5 − 4.0 = −1.5 D` → `f = 1/(−1.5) = −0.667 m = −66.7 cm`, diverging. (+15.4 cm adds the sizes ignoring signs, 6.5 D; −1.5 cm confuses D with cm.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => (1 / (2.5 - 4.0)) * 100, want: -66.7, tol: 0.05 },
    },
    {
      id: 'q12',
      q: { th: 'เลนส์บาง f = +25 cm และ f = −40 cm วางประกบกัน ต้องเพิ่มเลนส์ชิ้นที่สามที่มีความยาวโฟกัสเท่าใดประกบด้วย จึงได้ความยาวโฟกัสรวม +10 cm', en: 'Thin lenses of f = +25 cm and f = −40 cm are in contact. What focal length must a third lens in contact have to make the combination +10 cm?' },
      choices: ['11.8 cm', '28.6 cm', '6.1 cm', '−11.8 cm', NONE],
      answer: 0,
      explain: { th: '`1/f₃ = 1/10 − 1/25 − 1/(−40) = 0.100 − 0.040 + 0.025 = 0.085` → `f₃ = +11.8 cm` (28.6 cm คือลืมเครื่องหมายลบของ −40 · 6.1 cm คือบวกทุกตัว)', en: '`1/f₃ = 1/10 − 1/25 − 1/(−40) = 0.100 − 0.040 + 0.025 = 0.085` → `f₃ = +11.8 cm`. (28.6 cm drops the minus on −40; 6.1 cm adds everything.)' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => 1 / (1 / 10 - 1 / 25 - 1 / -40), want: 11.8, tol: 0.05 },
    },
    {
      id: 'q13',
      q: { th: 'เลนส์รวมแสง f = 12 cm ต้องวางวัตถุห่างเลนส์เท่าใดจึงได้ **ภาพหัวตั้ง** ขยาย 4 เท่า', en: 'Where must an object be placed in front of a converging lens of f = 12 cm to get an **erect** image 4 times larger?' },
      choices: ['15 cm', '48 cm', '3.0 cm', '9.0 cm', NONE],
      answer: 3,
      explain: { th: 'ภาพหัวตั้งจากเลนส์รวมแสง = ภาพเสมือน `s_i = −4s_o` → `1/s_o − 1/(4s_o) = 3/(4s_o) = 1/12` → `s_o = 9.0 cm` (= f(1 − 1/M)) · 15 cm คือ f(1 + 1/M) ให้ภาพจริงหัวกลับขยาย 4 เท่า', en: 'An erect image from a converging lens is virtual: `s_i = −4s_o` → `1/s_o − 1/(4s_o) = 3/(4s_o) = 1/12` → `s_o = 9.0 cm` (= f(1 − 1/M)). 15 cm is f(1 + 1/M), which gives a real, inverted image 4 times larger.' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => 12 * (1 - 1 / 4), want: 9.0, tol: 1e-9 },
    },
    {
      id: 'q14',
      q: { th: 'ใช้เลนส์รวมแสง f = 25 cm ฉายภาพจริงของวัตถุลงบนฉาก ระยะจากวัตถุถึงฉากที่สั้นที่สุดที่ยังเกิดภาพชัดได้เท่าใด', en: 'A converging lens of f = 25 cm projects a real image of an object onto a screen. What is the shortest object-to-screen distance that still gives a sharp image?' },
      choices: ['0.50 m', '0.25 m', '2.0 m', '4.0 m', NONE],
      answer: 4,
      explain: { th: 'สมการ `s_o² − D·s_o + fD = 0` มีคำตอบจริงเมื่อ `D² ≥ 4fD` → `D ≥ 4f = 4 × 0.25 = 1.0 m` (วัตถุและภาพอยู่ที่ 2f ทั้งคู่) ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (0.50 m คือ 2f เป็นระยะวัตถุ ไม่ใช่ระยะวัตถุถึงฉาก)', en: '`s_o² − D·s_o + fD = 0` has real roots only if `D² ≥ 4fD` → `D ≥ 4f = 4 × 0.25 = 1.0 m` (object and image both at 2f). That is not listed, so "None of the above". (0.50 m is 2f, the object distance, not object to screen.)' },
      lesson: 'tang/physics/lenses',
    },
    {
      id: 'q15',
      q: { th: 'เลนส์นูนแบนราบ (ผิวหนึ่งโค้งรัศมี 15 cm อีกผิวแบนราบ) วัดความยาวโฟกัสในอากาศได้ +25 cm ดัชนีหักเหของวัสดุเลนส์เท่าใด', en: 'A plano-convex lens (one face curved with radius 15 cm, the other flat) has a measured focal length of +25 cm in air. What is the index of refraction of the lens material?' },
      choices: ['0.60', '1.60', '1.67', '1.30', NONE],
      answer: 1,
      explain: { th: 'ผิวแบนราบมี `1/r = 0` เหลือ `1/f = (n − 1)/15` → `n − 1 = 15/25 = 0.60` → `n = 1.60` (กลับเลนส์ด้านไหนก็ได้ค่าเท่ากัน) · 0.60 คือลืมบวก 1 (และ n < 1 เป็นไปไม่ได้) · 1.67 คือ 25/15 กลับเศษส่วน · 1.30 คือใส่ 2/15 เหมือนผิวโค้งสองผิว', en: 'The flat face has `1/r = 0`, leaving `1/f = (n − 1)/15` → `n − 1 = 15/25 = 0.60` → `n = 1.60` (either way round gives the same). 0.60 forgets to add 1 (and n < 1 is impossible); 1.67 is 25/15 upside down; 1.30 puts 2/15 as if both faces were curved.' },
      lesson: 'tang/physics/lenses',
      calc: { got: () => 1 + 15 / 25, want: 1.6, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 39 · Optical instruments ────────────────────────────────────────────

const opticalInstruments: Lesson = {
  id: 'optical-instruments',
  title: { th: 'ทัศนอุปกรณ์', en: 'Optical instruments' },
  summary: {
    th: 'การหาภาพจากเลนส์หลายชิ้น (วัตถุเสมือน กำลังขยายรวม) ตาคน จุดใกล้ จุดไกล สายตาสั้น สายตายาวและแว่นแก้ไข กล้องถ่ายรูป ค่า f-number เครื่องฉาย แว่นขยาย กล้องจุลทรรศน์ และกล้องโทรทรรศน์แบบหักเหและแบบสะท้อน',
    en: 'Images through several lenses (virtual objects, total magnification), the eye, near and far points, nearsightedness, farsightedness and corrective lenses, the camera and f-number, projectors, the magnifying glass, the microscope, and refracting and reflecting telescopes.',
  },
  minutes: 35,
  group: PHY.optics,
  ref: SCHAUM(39),
  covers: ['S39:combination-of-thin-lenses', 'S39:the-eye', 'S39:magnifying-glass', 'S39:microscope', 'S39:telescope'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Virtual object', th: 'วัตถุเสมือน', note: { th: 'ภาพจากเลนส์แรกที่ตกเลยเลนส์ที่สองไป ให้ s_o ติดลบ', en: 'an image from the first lens that falls beyond the second lens; its s_o is negative' } },
        { en: 'Total (overall) magnification', th: 'กำลังขยายรวม', note: { th: 'ผลคูณของกำลังขยายแต่ละเลนส์', en: 'the product of the individual magnifications' } },
        { en: 'Cornea / lens / retina / pupil', th: 'กระจกตา / เลนส์ตา / จอตา / รูม่านตา' },
        { en: 'Accommodation', th: 'การปรับโฟกัสของตา', note: { th: 'กล้ามเนื้อซิลิอารีเปลี่ยนความโค้งของเลนส์ตา', en: 'the ciliary muscles change the lens’s curvature' } },
        { en: 'Near point (d_n)', th: 'จุดใกล้', note: { th: 'ระยะใกล้สุดที่มองชัด ตาปกติ ≈ 25 cm', en: 'closest distance seen clearly; normal eye ≈ 25 cm' } },
        { en: 'Far point', th: 'จุดไกล', note: { th: 'ระยะไกลสุดที่มองชัด ตาปกติ = อนันต์', en: 'farthest distance seen clearly; normal eye = infinity' } },
        { en: 'Nearsighted (myopia)', th: 'สายตาสั้น', note: { th: 'เห็นชัดแต่ใกล้ แก้ด้วยเลนส์เว้า (ลบ)', en: 'sees only near things clearly; corrected by a diverging (negative) lens' } },
        { en: 'Farsighted (hyperopia)', th: 'สายตายาว', note: { th: 'เห็นชัดแต่ไกล แก้ด้วยเลนส์นูน (บวก)', en: 'sees only far things clearly; corrected by a converging (positive) lens' } },
        { en: 'Presbyopia', th: 'สายตายาวตามอายุ' },
        { en: 'f-number (f-stop)', th: 'ค่าเอฟนัมเบอร์ (ช่องรับแสง)', note: { th: 'f/N: เส้นผ่านศูนย์กลางรูรับแสง D = f/N', en: 'f/N: aperture diameter D = f/N' } },
        { en: 'Exposure time', th: 'เวลาเปิดรับแสง' },
        { en: 'Magnifying glass (simple microscope)', th: 'แว่นขยาย' },
        { en: 'Angular magnification (magnifying power)', th: 'กำลังขยายเชิงมุม' },
        { en: 'Compound microscope', th: 'กล้องจุลทรรศน์แบบประกอบ' },
        { en: 'Objective / eyepiece (ocular)', th: 'เลนส์ใกล้วัตถุ / เลนส์ใกล้ตา' },
        { en: 'Refracting (astronomical) telescope', th: 'กล้องโทรทรรศน์แบบหักเหแสง' },
        { en: 'Reflecting telescope', th: 'กล้องโทรทรรศน์แบบสะท้อนแสง' },
        { en: 'Galilean telescope / opera glass', th: 'กล้องแบบกาลิเลโอ / กล้องส่องละคร', note: { th: 'เลนส์ใกล้ตาเป็นเลนส์เว้า ภาพหัวตั้ง', en: 'diverging eyepiece, erect image' } },
        { en: 'Binoculars', th: 'กล้องสองตา' },
      ],
    },

    { kind: 'heading', text: { th: '1. เลนส์บางหลายชิ้น (Combination of thin lenses)', en: '1. Combinations of thin lenses' } },
    {
      kind: 'text',
      body: {
        th: 'ทัศนอุปกรณ์ส่วนใหญ่มีเลนส์มากกว่าหนึ่งชิ้นที่วางห่างกัน วิธีหาภาพสุดท้ายมีสองขั้น:\n\n1. หาภาพที่เกิดจาก **เลนส์แรกเพียงชิ้นเดียว** (ทำเหมือนไม่มีเลนส์ที่สอง)\n2. ใช้ภาพนั้นเป็น **วัตถุของเลนส์ที่สอง** แล้วหาภาพจากเลนส์ที่สองเพียงชิ้นเดียว ภาพนี้คือภาพสุดท้าย\n\nระยะวัตถุของเลนส์ที่สอง = ระยะห่างระหว่างเลนส์ − ระยะภาพของเลนส์แรก ถ้าภาพแรกเกิด **เลยเลนส์ที่สองไป** (แสงถูกเลนส์ที่สองดักไว้ก่อนจะไปรวมกัน) ภาพนั้นเป็น **วัตถุเสมือน (virtual object)** สำหรับเลนส์ที่สอง ให้ใส่ s_o เป็น **ลบ**\n\n**กำลังขยายรวม = ผลคูณของกำลังขยายแต่ละเลนส์** `m = m₁ × m₂` (ถ้าใช้แบบมีเครื่องหมาย ผลคูณบอกด้วยว่าภาพสุดท้ายหัวตั้งหรือหัวกลับ: กลับสองครั้ง = หัวตั้ง)\n\nตัวอย่างคือ **เลนส์เทเลโฟโต้ (telephoto)**: เลนส์นูนตามด้วยเลนส์เว้า เลนส์เว้ารับแสงก่อนจะไปรวม (วัตถุเสมือน) ทำให้ภาพเกิดไกลขึ้นและใหญ่ขึ้น ได้ภาพใหญ่แบบเลนส์ f ยาวโดยตัวเลนส์สั้นกว่า\n\n**เลนส์กับกระจก:** ใช้วิธีเดียวกัน กระจกเป็น "ชิ้นที่สอง" (ใช้สมการกระจก กระจกเงาราบให้ภาพหลังกระจกระยะเท่ากัน) แล้วแสงสะท้อนกลับผ่านเลนส์อีกครั้ง ภาพจากกระจกจึงเป็นวัตถุของเลนส์ในเที่ยวกลับ (คราวนี้แสงเดินจากขวาไปซ้าย ฝั่ง "ภาพจริง" ของเลนส์จึงเป็นฝั่งซ้าย) ระบบแบบนี้ให้ภาพได้หลายภาพ',
        en: 'Most instruments use more than one lens, spaced apart. Find the final image in two steps:\n\n1. Find the image formed by the **first lens alone** (as if the second were absent).\n2. Use that image as the **object for the second lens**, and find the image it forms alone. That is the final image.\n\nThe second lens’s object distance = the lens separation − the first image distance. If the first image would form **beyond the second lens** (the second lens intercepts the light before it converges), it is a **virtual object** for the second lens: give it a **negative** s_o.\n\n**Total magnification = the product of the individual magnifications**, `m = m₁ × m₂`. (With signed m, the product also says whether the final image is erect or inverted: two inversions = erect.)\n\nAn example is the **telephoto lens**: a converging lens followed by a diverging one. The diverging lens catches the light before it converges (a virtual object), pushing the image farther back and making it larger: the big image of a long-f lens in a shorter body.\n\n**A lens with a mirror:** same method. The mirror is the "second element" (use the mirror equation; a plane mirror images as far behind as the object is in front), and the light then reflects back through the lens, so the mirror’s image becomes the lens’s object on the return trip (the light now travels right to left, so the lens’s real-image side is on the left). Such systems can form several images.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เลนส์สองชิ้นห่างกัน L', en: 'Two lenses a distance L apart' },
      expr: 's_o2 = L − s_i1      (s_o2 < 0: virtual object)      m = m₁ × m₂',
      vars: [
        { sym: 's_i1', meaning: { th: 'ระยะภาพของเลนส์แรก', en: 'image distance of the first lens' } },
        { sym: 's_o2', meaning: { th: 'ระยะวัตถุของเลนส์ที่สอง ติดลบถ้าภาพแรกเลยเลนส์ที่สอง', en: 'object distance for the second lens; negative if the first image lies beyond it' } },
      ],
    },

    { kind: 'heading', text: { th: '2. ตาคน (The eye) กล้องถ่ายรูป และเครื่องฉาย', en: '2. The eye, the camera and the projector' } },
    {
      kind: 'text',
      body: {
        th: 'ตาคนเป็นระบบเลนส์รวมแสง: **กระจกตา (cornea)** หักเหแสงมากที่สุด **เลนส์ตา** ปรับโฟกัส **รูม่านตา (pupil)** คุมปริมาณแสง และ **จอตา (retina)** รับภาพจริง หัวกลับ ย่อ (สมองกลับให้เอง) ต่างจากกล้องถ่ายรูปที่โฟกัสโดยเลื่อนเลนส์ ตาโฟกัสโดย **เปลี่ยนความยาวโฟกัสของเลนส์ตา** ด้วยกล้ามเนื้อซิลิอารี เรียกว่า **การปรับโฟกัส (accommodation)**\n\n- **จุดใกล้ (near point, d_n):** ระยะใกล้สุดที่มองชัด ตาปกติประมาณ **25 cm** (ระยะมองชัดปกติ) และยืดออกเมื่ออายุมากขึ้น (สายตายาวตามอายุ presbyopia)\n- **จุดไกล (far point):** ตาปกติเห็นชัดถึงอนันต์\n\n**สายตาสั้น (nearsighted, myopia):** เห็นชัดเฉพาะของใกล้ จุดไกลอยู่ที่ระยะจำกัด (ภาพของวัตถุไกลไปตกหน้าจอตา) แก้ด้วย **เลนส์เว้า (กำลังลบ)** ที่ทำให้วัตถุไกลมาก (`s_o = ∞`) เกิดภาพเสมือนที่จุดไกลของผู้นั้น: `s_i = −(จุดไกล)` → `f = −(จุดไกล)`\n\n**สายตายาว (farsighted, hyperopia):** เห็นชัดเฉพาะของไกล จุดใกล้อยู่ไกลกว่า 25 cm แก้ด้วย **เลนส์นูน (กำลังบวก)** ที่ทำให้หนังสือที่ 25 cm เกิดภาพเสมือนที่จุดใกล้ของผู้นั้น: `s_o = 25 cm`, `s_i = −(จุดใกล้)` (ในโจทย์ถือว่าแว่นชิดตา ไม่คิดระยะแว่นถึงตา)\n\n**สายตานักบิน:** ข้อกำหนดแพทย์การบินโดยทั่วไปยอมให้ใช้แว่นหรือคอนแทคเลนส์แก้สายตาได้ แต่ต้องพกแว่นสำรองขณะบิน และเมื่อมองท้องฟ้าโล่งที่ไม่มีอะไรให้โฟกัส ตาจะผ่อนไปโฟกัสที่ระยะเพียงราว 1–2 เมตร (empty-field myopia) ทำให้มองเห็นเครื่องบินลำอื่นช้า นักบินจึงฝึกกวาดตาเป็นช่วง ๆ และโฟกัสวัตถุไกลเป็นระยะ\n\n**กล้องถ่ายรูป:** เลนส์รวมแสงสร้างภาพจริง หัวกลับ ย่อ บนฟิล์ม/เซนเซอร์ ตั้งโฟกัสวัตถุไกล ระยะเลนส์ถึงฟิล์ม = f ถ้าถ่ายวัตถุใกล้ ต้องเลื่อนเลนส์ **ออกห่างฟิล์ม** (s_i มากกว่า f) · **ค่า f-number** `f/N` บอกว่าเส้นผ่านศูนย์กลางรูรับแสง `D = f/N` แสงที่ผ่านแปรตามพื้นที่ `∝ D² ∝ 1/N²` ดังนั้น **เวลาเปิดรับแสงแปรตาม N²**: เปลี่ยนจาก f/8 เป็น f/4 แสงเข้ามากขึ้น 4 เท่า ใช้เวลาเปิดสั้นลง 4 เท่า · ค่า f-number ต่ำสุด (รูรับแสงกว้างสุด) ของเลนส์ = f/D\n\n**เครื่องฉาย (projector):** วางสไลด์ไว้เลย f ไปเล็กน้อย ได้ภาพจริงขยายบนฉาก กำลังขยาย `s_i/s_o` ใช้กับทั้งความกว้างและความยาว (พื้นที่ภาพขยาย m² เท่า) สไลด์ต้องใส่กลับหัวเพราะภาพจริงหัวกลับ',
        en: 'The eye is a converging lens system: the **cornea** does most of the bending, the **lens** fine-tunes the focus, the **pupil** controls how much light enters, and the **retina** receives a real, inverted, reduced image (the brain turns it round). Unlike a camera, which focuses by moving its lens, the eye focuses by **changing its lens’s focal length** with the ciliary muscles: **accommodation**.\n\n- **Near point (d_n):** the closest distance seen clearly, about **25 cm** for a normal eye (the standard viewing distance). It moves out with age (presbyopia).\n- **Far point:** a normal eye sees clearly out to infinity.\n\n**Nearsighted (myopia):** sees only near things clearly; the far point is at a finite distance (images of distant objects fall in front of the retina). Corrected by a **diverging (negative-power) lens** that makes a very distant object (`s_o = ∞`) form a virtual image at the person’s far point: `s_i = −(far point)` → `f = −(far point)`.\n\n**Farsighted (hyperopia):** sees only distant things clearly; the near point is farther than 25 cm. Corrected by a **converging (positive-power) lens** that makes print at 25 cm form a virtual image at the person’s near point: `s_o = 25 cm`, `s_i = −(near point)`. (Questions treat the glasses as right at the eye.)\n\n**Pilot vision:** aviation medical rules generally allow vision corrected with glasses or contact lenses, but a spare pair must be carried in flight. When looking at an empty sky with nothing to focus on, the eye relaxes to focus only about 1–2 metres away (empty-field myopia), so other aircraft are spotted late; pilots learn to scan in steps and refocus on distant objects regularly.\n\n**The camera:** a converging lens forms a real, inverted, reduced image on the film or sensor. Focused on distant objects, the lens-to-film distance is f; for a near object the lens must move **away from the film** (s_i is larger than f). The **f-number** `f/N` means the aperture diameter is `D = f/N`. The light let through goes with the area, `∝ D² ∝ 1/N²`, so **the exposure time goes as N²**: from f/8 to f/4 lets in 4 times the light, so the shutter needs a quarter of the time. A lens’s lowest f-number (widest aperture) is f/D.\n\n**The projector:** the slide sits just beyond f, giving a real, enlarged image on the screen. The magnification `s_i/s_o` applies to both width and height (the area grows m² times). The slide goes in upside down because a real image is inverted.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'แว่นแก้สายตา (แว่นชิดตา)', en: 'Corrective lenses (glasses at the eye)' },
      expr: 'myopia: f = −(far point)      hyperopia: 1/f = 1/0.25 m − 1/(near point)      P = 1/f',
      vars: [
        { sym: 'far point', meaning: { th: 'ระยะไกลสุดที่ผู้สายตาสั้นเห็นชัด (m)', en: 'the farthest distance the nearsighted person sees clearly (m)' } },
        { sym: 'near point', meaning: { th: 'ระยะใกล้สุดที่ผู้สายตายาวเห็นชัด (m)', en: 'the closest distance the farsighted person sees clearly (m)' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'กล้องถ่ายรูป: ค่า f-number และเวลาเปิดรับแสง', en: 'Camera: f-number and exposure' },
      expr: 'D = f/N      light ∝ 1/N²      t₂ = t₁ (N₂/N₁)²',
      vars: [
        { sym: 'N', meaning: { th: 'ตัวเลขบนวงแหวนรูรับแสง (f/N)', en: 'the number on the aperture ring (f/N)' } },
        { sym: 't', meaning: { th: 'เวลาเปิดชัตเตอร์ที่ได้แสงพอดี', en: 'shutter time for correct exposure' } },
      ],
    },

    { kind: 'heading', text: { th: '3. แว่นขยาย (Magnifying glass)', en: '3. The magnifying glass' } },
    {
      kind: 'text',
      body: {
        th: 'แว่นขยายคือเลนส์รวมแสงที่วางวัตถุไว้ **ภายในจุดโฟกัส** ได้ภาพเสมือน หัวตั้ง ขยาย ฝั่งเดียวกับวัตถุ\n\nสิ่งที่ทำให้เห็นรายละเอียดคือ **มุม** ที่ภาพกินที่ตา ถ้าไม่มีแว่น ของชิ้นเล็กที่ดูได้ใกล้สุดคือที่จุดใกล้ 25 cm แว่นขยายทำให้เอาของเข้าใกล้ตาได้มากกว่านั้นโดยยังเห็นชัด กำลังขยายเชิงมุมจึงเทียบกับการดูที่ 25 cm:\n\n- ภาพอยู่ที่ **จุดใกล้ 25 cm** (ขยายมากสุด แต่ตาต้องเพ่ง): `M = d_n/f + 1`\n- ภาพอยู่ที่ **อนันต์** (วางวัตถุที่ F พอดี ตาผ่อนคลาย): `M = d_n/f`\n\nf ยิ่งสั้น ขยายยิ่งมาก (`d_n = 25 cm` สำหรับตาปกติ)',
        en: 'A magnifying glass is a converging lens with the object placed **inside its focal point**, giving a virtual, erect, enlarged image on the object’s side.\n\nWhat lets us see detail is the **angle** the image spans at the eye. Without a lens, the closest we can view a small thing clearly is the near point, 25 cm. A magnifier lets us bring it much closer and still see it sharply, so its angular magnification compares with viewing at 25 cm:\n\n- Image at the **near point, 25 cm** (most magnification, but the eye strains): `M = d_n/f + 1`.\n- Image at **infinity** (object exactly at F, relaxed eye): `M = d_n/f`.\n\nThe shorter f, the greater the magnification (`d_n = 25 cm` for a normal eye).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังขยายของแว่นขยาย', en: 'Magnifier magnification' },
      expr: 'M = d_n/f + 1 {(image at near point)}      M = d_n/f {(image at infinity)}',
      vars: [
        { sym: 'd_n', meaning: { th: 'ระยะจุดใกล้ 25 cm (ตาปกติ)', en: 'near-point distance, 25 cm (normal eye)' } },
        { sym: 'f', meaning: { th: 'ความยาวโฟกัสของแว่นขยาย หน่วยเดียวกับ d_n', en: 'focal length of the magnifier, same unit as d_n' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-lens',
      params: { kind: 0, so: 6, f: 8 },
      caption: {
        th: 'แว่นขยาย: เลนส์นูน f = 8 cm วัตถุอยู่ที่ 6 cm (ภายใน F) ได้ภาพเสมือนหัวตั้งขยาย 4 เท่า ห่างเลนส์ 24 cm ฝั่งเดียวกับวัตถุ (s_i = −24 cm) ลองเลื่อนวัตถุเข้าใกล้ F ภาพจะไกลและใหญ่ขึ้น',
        en: 'A magnifier: a converging lens, f = 8 cm, object at 6 cm (inside F), gives a virtual, erect image 4 times larger, 24 cm from the lens on the object’s side (s_i = −24 cm). Move the object toward F and the image grows and moves away.',
      },
    },

    { kind: 'heading', text: { th: '4. กล้องจุลทรรศน์ (Microscope)', en: '4. The microscope' } },
    {
      kind: 'text',
      body: {
        th: 'กล้องจุลทรรศน์แบบประกอบใช้เลนส์รวมแสงสองชิ้น:\n\n1. **เลนส์ใกล้วัตถุ (objective)** ความยาวโฟกัสสั้นมาก (f_o เป็นมิลลิเมตร) วางวัตถุเลย f_o ไปเล็กน้อย ได้ **ภาพจริง หัวกลับ ขยายมาก** ที่ระยะ q_o (โดยทั่วไปราว 16–18 cm) กำลังขยาย `m_o = q_o/s_o = q_o/f_o − 1`\n2. **เลนส์ใกล้ตา (eyepiece)** ทำหน้าที่เป็นแว่นขยายส่องภาพจริงนั้น ได้ภาพสุดท้ายเป็น **ภาพเสมือน** (หัวกลับเมื่อเทียบกับวัตถุ) กำลังขยาย `m_e = d_n/f_e + 1` (ภาพสุดท้ายที่ 25 cm)\n\n**กำลังขยายรวม = m_o × m_e** สูตรของหนังสือ `M = (d_n/f_e + 1)(q_o/f_o − 1)` ถ้าตัวเลขใหญ่ ๆ ประมาณได้ `M ≈ (q_o/f_o)(25/f_e)` แต่ถ้าโจทย์ให้สูตรเต็มหรือบอกว่าภาพสุดท้ายอยู่ที่ 25 cm ให้ใช้สูตรเต็ม',
        en: 'A compound microscope uses two converging lenses:\n\n1. The **objective**, with a very short focal length (f_o in millimetres). The object sits just beyond f_o, giving a **real, inverted, much-enlarged image** at a distance q_o (typically about 16–18 cm). Its magnification is `m_o = q_o/s_o = q_o/f_o − 1`.\n2. The **eyepiece**, used as a magnifier on that real image. The final image is **virtual** (and inverted relative to the object), with `m_e = d_n/f_e + 1` (final image at 25 cm).\n\n**Total magnification = m_o × m_e**. The book’s formula is `M = (d_n/f_e + 1)(q_o/f_o − 1)`. With large numbers it is roughly `M ≈ (q_o/f_o)(25/f_e)`, but when a question gives the full formula or says the final image is at 25 cm, use the full one.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กำลังขยายของกล้องจุลทรรศน์', en: 'Microscope magnification' },
      expr: 'M = m_o × m_e = (d_n/f_e + 1)(q_o/f_o − 1)',
      vars: [
        { sym: 'f_o, f_e', meaning: { th: 'ความยาวโฟกัสเลนส์ใกล้วัตถุและเลนส์ใกล้ตา', en: 'focal lengths of the objective and eyepiece' } },
        { sym: 'q_o', meaning: { th: 'ระยะจากเลนส์ใกล้วัตถุถึงภาพจริงที่มันสร้าง', en: 'distance from the objective to the real image it forms' } },
        { sym: 'd_n', meaning: { th: '25 cm', en: '25 cm' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-scope',
      params: { mode: 0, fo: 0.4, fe: 2.5, qo: 18 },
      caption: {
        th: 'ค่าเริ่มต้นคือกล้องจุลทรรศน์ในตัวอย่าง (f_o = 0.40 cm, f_e = 2.5 cm, q_o = 18 cm) ภาพจริงจากเลนส์ใกล้วัตถุ (สีเขียว) เป็นวัตถุของเลนส์ใกล้ตา สลับเป็นกล้องโทรทรรศน์แล้วดูว่า M = f_o/f_e',
        en: 'It starts at the microscope in the example (f_o = 0.40 cm, f_e = 2.5 cm, q_o = 18 cm). The objective’s real image (green) is the eyepiece’s object. Switch to the telescope and see that M = f_o/f_e.',
      },
    },

    { kind: 'heading', text: { th: '5. กล้องโทรทรรศน์ (Telescope)', en: '5. The telescope' } },
    {
      kind: 'text',
      body: {
        th: '**กล้องโทรทรรศน์แบบหักเห (astronomical/refracting)** ใช้เลนส์ใกล้วัตถุความยาวโฟกัส **ยาว** f_o และเลนส์ใกล้ตาความยาวโฟกัส **สั้น** f_e วัตถุไกลมากเกิดภาพจริงหัวกลับที่จุดโฟกัสของเลนส์ใกล้วัตถุ เลนส์ใกล้ตาวางให้จุดโฟกัสของมันทับจุดเดียวกัน ภาพสุดท้ายจึงอยู่ที่อนันต์ (ตาผ่อนคลาย):\n\n- กำลังขยายเชิงมุม `M = f_o/f_e`\n- ความยาวกล้อง (ระยะระหว่างเลนส์) `= f_o + f_e`\n- ภาพสุดท้าย **หัวกลับ** (ไม่เป็นปัญหาเมื่อดูดาว)\n- ส่องวัตถุที่ **อยู่ใกล้** (ไม่ใช่ที่อนันต์): ภาพจากเลนส์ใกล้วัตถุเกิดไกลกว่า f_o (หาด้วยสมการเลนส์) ต้องดึงเลนส์ใกล้ตาออกเท่าระยะที่ภาพเลื่อนไป · ถ้าจะ **ฉายภาพจริงลงฉาก** ให้เลื่อนเลนส์ใกล้ตาออกจนภาพจริงของเลนส์ใกล้วัตถุอยู่เลย f_e แล้วใช้สมการเลนส์กับเลนส์ใกล้ตา\n\n**กล้องโทรทรรศน์แบบสะท้อน (reflecting):** ใช้ **กระจกเว้า** แทนเลนส์ใกล้วัตถุ `f_o = R/2` และ `M = f_o/f_e` เหมือนเดิม ข้อดีคือไม่มีความคลาดสีและทำกระจกขนาดใหญ่ได้ง่ายกว่าเลนส์ (กล้องดาราศาสตร์ขนาดใหญ่เป็นแบบสะท้อนแทบทั้งหมด)\n\n**กล้องแบบกาลิเลโอ / กล้องส่องละคร (opera glass):** ใช้ **เลนส์เว้า** เป็นเลนส์ใกล้ตา วางก่อนถึงจุดโฟกัสของเลนส์ใกล้วัตถุ ระยะห่าง `f_o − |f_e|` กล้องจึงสั้น และภาพ **หัวตั้ง** `M = f_o/|f_e|`\n\n**กล้องสองตา (binoculars):** ใช้ปริซึม (การสะท้อนกลับหมด บทที่ 37) พลิกภาพให้หัวตั้งและพับทางเดินแสงให้ตัวกล้องสั้น ตัวเลข "7×50" แปลว่ากำลังขยาย 7 เท่า เลนส์ใกล้วัตถุกว้าง 50 mm (กว้างมาก รับแสงมาก ดูตอนแสงน้อยได้ดี)',
        en: 'A **refracting (astronomical) telescope** uses an objective of **long** focal length f_o and an eyepiece of **short** focal length f_e. A very distant object forms a real, inverted image at the objective’s focal point; the eyepiece is placed so its own focal point is at the same spot, so the final image is at infinity (relaxed eye):\n\n- angular magnification `M = f_o/f_e`;\n- length of the telescope (lens separation) `= f_o + f_e`;\n- final image **inverted** (no problem for stars).\n- Viewing a **nearer** object (not at infinity): the objective’s image forms beyond f_o (find it with the lens equation), so the eyepiece must be pulled out by the distance the image moved. To **project a real image onto a screen**, move the eyepiece out until the objective’s image lies beyond f_e, then apply the lens equation to the eyepiece.\n\n**Reflecting telescope:** a **concave mirror** replaces the objective lens, `f_o = R/2`, and still `M = f_o/f_e`. It has no chromatic aberration, and a big mirror is easier to make than a big lens (almost all large astronomical telescopes are reflectors).\n\n**Galilean telescope / opera glass:** a **diverging** eyepiece placed before the objective’s focal point, separation `f_o − |f_e|`, so the instrument is short and the image is **erect**, `M = f_o/|f_e|`.\n\n**Binoculars** use prisms (total internal reflection, chapter 37) to turn the image upright and fold the light path so the body is short. "7×50" means 7 times magnification and a 50 mm wide objective (wide, so it gathers plenty of light for dim conditions).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'กล้องโทรทรรศน์ (ภาพสุดท้ายที่อนันต์)', en: 'Telescope (final image at infinity)' },
      expr: 'M = f_o/f_e      length = f_o + f_e      reflector: f_o = R/2      Galilean: length = f_o − |f_e|',
      vars: [
        { sym: 'f_o', meaning: { th: 'ความยาวโฟกัสของเลนส์ใกล้วัตถุหรือกระจก (ยาว)', en: 'focal length of the objective lens or mirror (long)' } },
        { sym: 'f_e', meaning: { th: 'ความยาวโฟกัสของเลนส์ใกล้ตา (สั้น)', en: 'focal length of the eyepiece (short)' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'ผู้สมัครนักบินคนหนึ่งสายตาสั้น มองเห็นชัดได้ไกลสุดเพียง 2.0 m ต้องใช้แว่น (ถือว่าชิดตา) กำลังเท่าใดจึงมองเห็นวัตถุไกลมากได้ชัด (ข้อตกลง: ภาพเสมือน s_i < 0 · f และ P เป็นลบสำหรับเลนส์กระจายแสง)',
        en: 'A pilot applicant is nearsighted and sees clearly only up to 2.0 m. What power of glasses (taken as at the eye) lets him see very distant objects clearly? (Convention: virtual image s_i < 0; f and P are negative for a diverging lens.)',
      },
      choices: ['+0.50 D', '−0.005 D', '−0.50 D', '−2.0 D', NONE],
      answer: 2,
      steps: [
        { th: 'แว่นต้องทำให้วัตถุที่อนันต์เกิดภาพเสมือนที่จุดไกล 2.0 m (ฝั่งเดียวกับวัตถุ): `s_o = ∞`, `s_i = −2.0 m`', en: 'The glasses must make an object at infinity form a virtual image at the 2.0 m far point (on the object’s side): `s_o = ∞`, `s_i = −2.0 m`.' },
        { th: '`1/f = 1/∞ + 1/(−2.0) = −0.50 m⁻¹` → `P = −0.50 D` (เลนส์เว้า) ตอบ C', en: '`1/f = 1/∞ + 1/(−2.0) = −0.50 m⁻¹` → `P = −0.50 D` (a diverging lens). Answer C.' },
        { th: '+0.50 D เครื่องหมายผิด (เลนส์นูนทำให้แย่ลง) · −0.005 D คือใช้ 200 cm แทน 2.0 m · −2.0 D คือเอาค่า f มาตอบเป็นกำลัง', en: '+0.50 D has the wrong sign (a converging lens makes it worse); −0.005 D uses 200 cm instead of 2.0 m; −2.0 D gives f as if it were the power.' },
      ],
      calc: { got: () => 1 / -2.0, want: -0.5, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ผู้มีสายตายาวมีจุดใกล้อยู่ที่ 1.0 m ต้องใช้แว่น (ถือว่าชิดตา) กำลังเท่าใดจึงอ่านหนังสือที่ระยะ 25 cm ได้ (ข้อตกลง: ภาพเสมือน s_i < 0 · f และ P เป็นบวกสำหรับเลนส์รวมแสง)',
        en: 'A farsighted person’s near point is 1.0 m. What power of glasses (taken as at the eye) lets her read at 25 cm? (Convention: virtual image s_i < 0; f and P are positive for a converging lens.)',
      },
      choices: ['+5.0 D', '−3.0 D', '+4.0 D', '+3.0 D', NONE],
      answer: 3,
      steps: [
        { th: 'แว่นต้องทำให้หนังสือที่ 25 cm เกิดภาพเสมือนที่จุดใกล้ 1.0 m ของเธอ: `s_o = 0.25 m`, `s_i = −1.0 m`', en: 'The glasses must put a virtual image of print at 25 cm at her 1.0 m near point: `s_o = 0.25 m`, `s_i = −1.0 m`.' },
        { th: '`P = 1/f = 1/0.25 + 1/(−1.0) = 4.0 − 1.0 = +3.0 D` (เลนส์นูน f = +33 cm) ตอบ D', en: '`P = 1/f = 1/0.25 + 1/(−1.0) = 4.0 − 1.0 = +3.0 D` (converging, f = +33 cm). Answer D.' },
        { th: '+5.0 D คือใส่ s_i เป็นบวก (ภาพจริง ซึ่งตามองไม่ได้) · +4.0 D คือคิดแค่ 1/0.25 · −3.0 D เครื่องหมายผิด', en: '+5.0 D takes s_i as positive (a real image, which the eye cannot use); +4.0 D uses only 1/0.25; −3.0 D has the wrong sign.' },
      ],
      calc: { got: () => 1 / 0.25 + 1 / -1.0, want: 3.0, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'แว่นขยายความยาวโฟกัส 5.0 cm ใช้แบบให้ภาพเสมือนอยู่ที่จุดใกล้ 25 cm กำลังขยายเท่าใด',
        en: 'A magnifier of focal length 5.0 cm is used with the virtual image at the 25 cm near point. What is its magnification?',
      },
      choices: ['5.0', '6.0', '4.0', '30', NONE],
      answer: 1,
      steps: [
        { th: 'ภาพที่จุดใกล้: `M = d_n/f + 1 = 25/5.0 + 1 = 6.0` ตอบ B', en: 'Image at the near point: `M = d_n/f + 1 = 25/5.0 + 1 = 6.0`. Answer B.' },
        { th: 'ตรวจด้วยสมการเลนส์: `s_i = −25 cm` → `1/s_o = 1/5 + 1/25 = 6/25` → `s_o = 4.17 cm` และ `|s_i/s_o| = 25/4.17 = 6.0` ✓', en: 'Check with the lens equation: `s_i = −25 cm` → `1/s_o = 1/5 + 1/25 = 6/25` → `s_o = 4.17 cm`, and `|s_i/s_o| = 25/4.17 = 6.0` ✓.' },
        { th: '5.0 คือกรณีภาพที่อนันต์ (ตาผ่อนคลาย) ซึ่งไม่ใช่เงื่อนไขของข้อนี้ · 4.0 คือลบ 1 แทนการบวก · 30 คือบวก f แทนการหาร', en: '5.0 is the image-at-infinity (relaxed eye) case, not this one; 4.0 subtracts 1 instead of adding; 30 adds f instead of dividing.' },
      ],
      calc: { got: () => 25 / 5.0 + 1, want: 6.0, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'กล้องจุลทรรศน์มีเลนส์ใกล้วัตถุ f_o = 0.40 cm และเลนส์ใกล้ตา f_e = 2.5 cm ภาพจริงจากเลนส์ใกล้วัตถุอยู่ห่างมัน 18 cm และผู้ดูเห็นภาพสุดท้ายที่ 25 cm กำลังขยายรวมเท่าใด ใช้ M = (d_n/f_e + 1)(q_o/f_o − 1)',
        en: 'A microscope has an objective of f_o = 0.40 cm and an eyepiece of f_e = 2.5 cm. The objective’s real image is 18 cm from it, and the viewer sees the final image at 25 cm. What is the total magnification? Use M = (d_n/f_e + 1)(q_o/f_o − 1).',
      },
      choices: ['440', '495', '484', '48', NONE],
      answer: 2,
      steps: [
        { th: 'เลนส์ใกล้วัตถุ: `m_o = q_o/f_o − 1 = 18/0.40 − 1 = 45 − 1 = 44`', en: 'Objective: `m_o = q_o/f_o − 1 = 18/0.40 − 1 = 45 − 1 = 44`.' },
        { th: 'เลนส์ใกล้ตา (ภาพที่ 25 cm): `m_e = 25/2.5 + 1 = 11`', en: 'Eyepiece (image at 25 cm): `m_e = 25/2.5 + 1 = 11`.' },
        { th: '`M = 44 × 11 = 484 ≈ 4.8 × 10²` ตอบ C', en: '`M = 44 × 11 = 484 ≈ 4.8 × 10²`. Answer C.' },
        { th: '440 คือลืม +1 ของเลนส์ใกล้ตา (10 × 44) · 495 คือลืม −1 ของเลนส์ใกล้วัตถุ (11 × 45) · 48 คือหลักผิด (ค่าประมาณ (18/0.40)(25/2.5) = 450 ใกล้เคียงแต่ข้อนี้ให้สูตรเต็ม)', en: '440 forgets the eyepiece’s +1 (10 × 44); 495 forgets the objective’s −1 (11 × 45); 48 is off by a factor of 10. (The rough form (18/0.40)(25/2.5) = 450 is close, but this question gives the full formula.)' },
      ],
      calc: { got: () => (25 / 2.5 + 1) * (18 / 0.4 - 1), want: 484, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: {
        th: 'เลนส์รวมแสง f₁ = +10 cm และ f₂ = +15 cm วางห่างกัน 50 cm วัตถุอยู่หน้าเลนส์แรก 15 cm ภาพสุดท้ายอยู่ที่ใด (s_i บวก = ภาพจริงหลังเลนส์ที่สอง)',
        en: 'Converging lenses f₁ = +10 cm and f₂ = +15 cm are 50 cm apart. An object is 15 cm in front of the first lens. Where is the final image? (s_i positive = real image beyond the second lens.)',
      },
      choices: ['60 cm', '30 cm', '20 cm', '−60 cm', NONE],
      answer: 0,
      steps: [
        { th: 'เลนส์แรกชิ้นเดียว: `1/s_i1 = 1/10 − 1/15 = 1/30` → `s_i1 = 30 cm` ภาพจริงหัวกลับ `m₁ = −30/15 = −2`', en: 'First lens alone: `1/s_i1 = 1/10 − 1/15 = 1/30` → `s_i1 = 30 cm`, real and inverted, `m₁ = −30/15 = −2`.' },
        { th: 'ภาพนี้อยู่หน้าเลนส์ที่สอง `50 − 30 = 20 cm` เป็นวัตถุจริง: `1/s_i2 = 1/15 − 1/20 = 1/60` → `s_i2 = +60 cm` `m₂ = −60/20 = −3`', en: 'It lies `50 − 30 = 20 cm` in front of the second lens, a real object: `1/s_i2 = 1/15 − 1/20 = 1/60` → `s_i2 = +60 cm`, `m₂ = −60/20 = −3`.' },
        { th: 'ภาพสุดท้ายเป็นภาพจริงห่างเลนส์ที่สอง 60 cm ตอบ A · กำลังขยายรวม `m = (−2)(−3) = +6` หัวตั้ง (กลับสองครั้ง) ใหญ่ 6 เท่า', en: 'The final image is real, 60 cm beyond the second lens. Answer A. Total `m = (−2)(−3) = +6`: erect (inverted twice) and 6 times larger.' },
        { th: '30 cm คือภาพของเลนส์แรก · 20 cm คือระยะวัตถุของเลนส์ที่สอง · −60 cm เครื่องหมายผิด', en: '30 cm is the first lens’s image; 20 cm is the object distance for the second lens; −60 cm has the wrong sign.' },
      ],
      calc: { got: () => img(50 - img(15, 10), 15), want: 60, tol: 1e-6 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'กล้องโทรทรรศน์มีเลนส์ใกล้วัตถุ f_o = 120 cm และเลนส์ใกล้ตา f_e = 4.0 cm (ตาผ่อนคลาย) กำลังขยายเท่าใด', en: 'A telescope has an objective of f_o = 120 cm and an eyepiece of f_e = 4.0 cm (relaxed eye). What is its magnification?' },
      choices: ['30', '124', '480', '0.033'],
      answer: 0,
      why: { th: '`M = f_o/f_e = 120/4.0 = 30` (124 คือความยาวกล้อง f_o + f_e · 480 คือคูณ · 0.033 คือกลับเศษส่วน)', en: '`M = f_o/f_e = 120/4.0 = 30`. (124 is the length f_o + f_e; 480 multiplies; 0.033 is upside down.)' },
      calc: { got: () => 120 / 4.0, want: 30, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'คนสายตาสั้นต้องใช้แว่นแบบใด', en: 'What kind of glasses does a nearsighted person need?' },
      choices: [{ th: 'เลนส์นูน กำลังบวก', en: 'Converging, positive power' }, { th: 'เลนส์ทรงกระบอก', en: 'Cylindrical lenses' }, { th: 'เลนส์เว้า กำลังลบ', en: 'Diverging, negative power' }, { th: 'แผ่นกระจกใสไม่มีกำลัง', en: 'Plain glass with no power' }],
      answer: 2,
      why: { th: 'ตาสายตาสั้นรวมแสงแรงเกินไป ภาพของวัตถุไกลตกหน้าจอตา เลนส์เว้าลดการรวมแสงลง ทำให้วัตถุไกลเกิดภาพเสมือนที่จุดไกลของผู้นั้น (เลนส์ทรงกระบอกใช้แก้สายตาเอียง)', en: 'A nearsighted eye converges too strongly, so distant images land in front of the retina. A diverging lens reduces the convergence, imaging distant objects at the person’s far point. (Cylindrical lenses correct astigmatism.)' },
    },
    {
      kind: 'check',
      q: { th: 'กล้องตั้งที่ f/8 ต้องเปิดชัตเตอร์ 1/250 s ถ้าเปลี่ยนเป็น f/4 ภายใต้แสงเดิม ต้องเปิดชัตเตอร์นานเท่าใด', en: 'A camera at f/8 needs a 1/250 s exposure. At f/4 in the same light, what exposure is needed?' },
      choices: ['1/500 s', '1/125 s', '1/62 s', '1/1000 s'],
      answer: 3,
      why: { th: 'f/4 มีรูรับแสงกว้างเป็น 2 เท่าของ f/8 พื้นที่ 4 เท่า แสงเข้า 4 เท่า เวลาเปิดจึงสั้นลง 4 เท่า: `(1/250) × (4/8)² = 1/1000 s` (1/500 s คิดแค่ 2 เท่าจากเส้นผ่านศูนย์กลาง)', en: 'f/4 has twice the aperture diameter of f/8, so 4 times the area and 4 times the light; the exposure is a quarter: `(1/250) × (4/8)² = 1/1000 s`. (1/500 s uses only the factor 2 in diameter.)' },
      calc: { got: () => (1 / 250) * (4 / 8) ** 2, want: 0.001, tol: 1e-12 },
    },
    {
      kind: 'check',
      q: { th: 'กล้องโทรทรรศน์แบบสะท้อนใช้กระจกเว้ารัศมีความโค้ง 4.0 m กับเลนส์ใกล้ตา f_e = 2.5 cm กำลังขยายเท่าใด', en: 'A reflecting telescope has a concave mirror of 4.0 m radius of curvature and an eyepiece of f_e = 2.5 cm. What is its magnification?' },
      choices: ['160', '80', '1.6', '40'],
      answer: 1,
      why: { th: '`f_o = R/2 = 2.0 m = 200 cm` → `M = 200/2.5 = 80` (160 คือใช้ R แทน f · 1.6 คือไม่แปลงหน่วย)', en: '`f_o = R/2 = 2.0 m = 200 cm` → `M = 200/2.5 = 80`. (160 uses R instead of f; 1.6 mixes units.)' },
      calc: { got: () => (400 / 2) / 2.5, want: 80, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'กล้องถ่ายรูปเลนส์ f = 50 mm ตั้งโฟกัสที่อนันต์ (เลนส์ห่างเซนเซอร์ 50 mm) ถ้าจะถ่ายวัตถุที่ห่าง 2.0 m ต้องปรับเลนส์อย่างไร', en: 'A camera with a 50 mm lens is focused at infinity (lens 50 mm from the sensor). To photograph something 2.0 m away, how must the lens move?' },
      choices: [
        { th: 'ห่างออกจากเซนเซอร์ 1.3 mm', en: '1.3 mm farther from the sensor' },
        { th: 'เข้าใกล้เซนเซอร์ 1.3 mm', en: '1.3 mm closer to the sensor' },
        { th: 'ห่างออกจากเซนเซอร์ 25 mm', en: '25 mm farther from the sensor' },
        { th: 'ไม่ต้องปรับ', en: 'No change' },
      ],
      answer: 0,
      why: { th: '`1/s_i = 1/50 − 1/2000 = 0.0195` → `s_i = 51.3 mm` เลนส์ต้องอยู่ห่างเซนเซอร์มากขึ้น `51.3 − 50 = 1.3 mm` (วัตถุใกล้ ภาพเกิดไกลกว่า f)', en: '`1/s_i = 1/50 − 1/2000 = 0.0195` → `s_i = 51.3 mm`, so the lens must sit `51.3 − 50 = 1.3 mm` farther from the sensor (a nearer object images beyond f).' },
      calc: { got: () => img(2000, 50) - 50, want: 1.3, tol: 0.05 },
    },
    {
      kind: 'check',
      q: { th: 'ภาพสุดท้ายที่เห็นในกล้องจุลทรรศน์แบบประกอบ (เทียบกับวัตถุ) เป็นแบบใด', en: 'What is the final image seen in a compound microscope like (compared with the object)?' },
      choices: [{ th: 'ภาพจริง หัวตั้ง', en: 'Real, erect' }, { th: 'ภาพเสมือน หัวตั้ง', en: 'Virtual, erect' }, { th: 'ภาพจริง หัวกลับ', en: 'Real, inverted' }, { th: 'ภาพเสมือน หัวกลับ', en: 'Virtual, inverted' }],
      answer: 3,
      why: { th: 'เลนส์ใกล้วัตถุสร้างภาพจริงหัวกลับ เลนส์ใกล้ตาเป็นแว่นขยายที่ให้ภาพเสมือนแต่ไม่กลับซ้ำ ภาพสุดท้ายจึงเป็นภาพเสมือนหัวกลับ', en: 'The objective makes a real, inverted image; the eyepiece is a magnifier that makes a virtual image without flipping it again, so the final image is virtual and inverted.' },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อย:\n\n- เลนส์หลายชิ้น: ทำทีละเลนส์ ระยะวัตถุของเลนส์ที่สอง = ระยะห่างเลนส์ − s_i ของเลนส์แรก ถ้าติดลบคือวัตถุเสมือน\n- กำลังขยายรวม **คูณ** กัน ไม่ใช่บวก\n- สายตาสั้น: `f = −จุดไกล` (เลนส์ลบ) · สายตายาว: `1/f = 1/0.25 − 1/จุดใกล้` (เลนส์บวก) ใช้เมตรเมื่อหาไดออปเตอร์\n- แว่นขยาย: `25/f + 1` (ภาพที่ 25 cm) หรือ `25/f` (ภาพที่อนันต์) อ่านโจทย์ให้ดีว่าแบบไหน\n- กล้องโทรทรรศน์: `M = f_o/f_e` ยาว `f_o + f_e` · แบบสะท้อน f_o = R/2\n- f-number: แสง ∝ 1/N² เวลาเปิดชัตเตอร์ ∝ N²',
        en: 'Common slips:\n\n- Several lenses: one at a time; the second lens’s object distance = separation − first s_i; negative means a virtual object.\n- Total magnification **multiplies**, never adds.\n- Nearsighted: `f = −far point` (negative lens). Farsighted: `1/f = 1/0.25 − 1/near point` (positive lens). Use metres for diopters.\n- Magnifier: `25/f + 1` (image at 25 cm) or `25/f` (image at infinity); read which one the question means.\n- Telescope: `M = f_o/f_e`, length `f_o + f_e`; reflector f_o = R/2.\n- f-number: light ∝ 1/N², shutter time ∝ N².',
      },
    },
    { kind: 'see', to: 'tang/physics/lenses', label: { th: 'ทบทวน: เลนส์บาง', en: 'Review: thin lenses' } },
    { kind: 'see', to: 'tang/physics/interference', label: { th: 'ต่อด้วย: การแทรกสอดและการเลี้ยวเบน (ขีดจำกัดการแยกภาพ)', en: 'Next up: interference and diffraction (the limit of resolution)' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'จุดใกล้ของตาปกติอยู่ที่ประมาณเท่าใด', en: 'Roughly where is the near point of a normal eye?' },
      choices: [{ th: 'ประมาณ 2.5 cm', en: 'About 2.5 cm' }, { th: 'ประมาณ 25 cm', en: 'About 25 cm' }, { th: 'ประมาณ 2.5 m', en: 'About 2.5 m' }, { th: 'ที่อนันต์', en: 'At infinity' }, NONE],
      answer: 1,
      explain: { th: 'ตาปกติมองเห็นชัดใกล้สุดราว 25 cm (ระยะมองชัดปกติ d_n ที่ใช้ในสูตรแว่นขยายและกล้องจุลทรรศน์) ส่วนอนันต์คือจุดไกลของตาปกติ', en: 'A normal eye sees clearly no closer than about 25 cm (the standard d_n used in the magnifier and microscope formulas). Infinity is the normal eye’s far point.' },
      lesson: 'tang/physics/optical-instruments',
    },
    {
      id: 'q2',
      q: { th: 'คนสายตาสั้นมองเห็นชัดไกลสุด 40 cm ต้องใช้แว่น (ชิดตา) กำลังเท่าใดจึงเห็นวัตถุไกลมากชัด (ข้อตกลง: ภาพเสมือน s_i < 0 · P ลบ = เลนส์กระจายแสง)', en: 'A nearsighted person sees clearly up to 40 cm. What power of glasses (at the eye) lets him see distant objects clearly? (Convention: virtual image s_i < 0; negative P = diverging lens.)' },
      choices: ['+2.5 D', '−0.025 D', '−40 D', '−2.5 D', NONE],
      answer: 3,
      explain: { th: '`f = −(จุดไกล) = −0.40 m` → `P = 1/(−0.40) = −2.5 D` (−0.025 D คือใช้ cm · +2.5 D เครื่องหมายผิด)', en: '`f = −(far point) = −0.40 m` → `P = 1/(−0.40) = −2.5 D`. (−0.025 D uses cm; +2.5 D has the wrong sign.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => 1 / -0.4, want: -2.5, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'คนสายตายาวมีจุดใกล้ 50 cm ต้องใช้แว่น (ชิดตา) กำลังเท่าใดจึงอ่านหนังสือที่ 25 cm ได้ (ข้อตกลง: ภาพเสมือน s_i < 0 · P บวก = เลนส์รวมแสง)', en: 'A farsighted person has a near point of 50 cm. What power of glasses (at the eye) lets her read at 25 cm? (Convention: virtual image s_i < 0; positive P = converging lens.)' },
      choices: ['+2.0 D', '+6.0 D', '−2.0 D', '+4.0 D', NONE],
      answer: 0,
      explain: { th: '`s_o = 0.25 m`, `s_i = −0.50 m`: `P = 1/0.25 − 1/0.50 = 4.0 − 2.0 = +2.0 D` (+6.0 D คือใส่ s_i เป็นบวก · +4.0 D คือคิดแค่ 1/0.25)', en: '`s_o = 0.25 m`, `s_i = −0.50 m`: `P = 1/0.25 − 1/0.50 = 4.0 − 2.0 = +2.0 D`. (+6.0 D takes s_i as positive; +4.0 D uses only 1/0.25.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => 1 / 0.25 - 1 / 0.5, want: 2.0, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'แว่นขยาย f = 4.0 cm ใช้แบบตาผ่อนคลาย (ภาพสุดท้ายที่อนันต์) กำลังขยายเท่าใด', en: 'A magnifier of f = 4.0 cm is used with a relaxed eye (final image at infinity). What is its magnification?' },
      choices: ['7.25', '6.25', '4.0', '100', NONE],
      answer: 1,
      explain: { th: 'ภาพที่อนันต์: `M = d_n/f = 25/4.0 = 6.25` (7.25 คือกรณีภาพที่จุดใกล้ 25/f + 1 · 100 คือคูณ)', en: 'Image at infinity: `M = d_n/f = 25/4.0 = 6.25`. (7.25 is the near-point case, 25/f + 1; 100 multiplies.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => 25 / 4.0, want: 6.25, tol: 1e-9 },
    },
    {
      id: 'q5',
      q: { th: 'กล้องจุลทรรศน์มี f_o = 0.60 cm, f_e = 2.5 cm วัตถุอยู่ห่างเลนส์ใกล้วัตถุ 0.625 cm และภาพสุดท้ายอยู่ที่ 25 cm กำลังขยายรวมเท่าใด (M = (d_n/f_e + 1)(q_o/f_o − 1))', en: 'A microscope has f_o = 0.60 cm and f_e = 2.5 cm. The object is 0.625 cm from the objective and the final image is at 25 cm. What is the total magnification? (M = (d_n/f_e + 1)(q_o/f_o − 1))' },
      choices: ['240', '275', '264', '250', NONE],
      answer: 2,
      explain: { th: 'หา q_o ก่อน: `1/q_o = 1/0.60 − 1/0.625 = 1.6667 − 1.6000 = 0.0667` → `q_o = 15 cm` · `m_o = 15/0.60 − 1 = 24` · `m_e = 25/2.5 + 1 = 11` · `M = 24 × 11 = 264` (240 ลืม +1 · 275 ลืม −1 · 250 คือสูตรประมาณ)', en: 'Find q_o first: `1/q_o = 1/0.60 − 1/0.625 = 1.6667 − 1.6000 = 0.0667` → `q_o = 15 cm`. `m_o = 15/0.60 − 1 = 24`, `m_e = 25/2.5 + 1 = 11`, `M = 24 × 11 = 264`. (240 drops the +1; 275 drops the −1; 250 is the rough formula.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => (25 / 2.5 + 1) * (img(0.625, 0.6) / 0.6 - 1), want: 264, tol: 1e-6 },
    },
    {
      id: 'q6',
      q: { th: 'กล้องโทรทรรศน์หักเหแสงมี f_o = 75 cm และ f_e = 2.5 cm ปรับให้ตาผ่อนคลาย เลนส์ทั้งสองห่างกันเท่าใด', en: 'A refracting telescope has f_o = 75 cm and f_e = 2.5 cm, adjusted for a relaxed eye. How far apart are the lenses?' },
      choices: ['72.5 cm', '30 cm', '187.5 cm', '37.5 cm', NONE],
      answer: 4,
      explain: { th: 'ปรับให้ภาพสุดท้ายที่อนันต์ จุดโฟกัสของสองเลนส์ทับกัน ระยะห่าง `= f_o + f_e = 75 + 2.5 = 77.5 cm` ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (72.5 cm คือ f_o − f_e ของกล้องกาลิเลโอ · 30 คือกำลังขยาย)', en: 'For a final image at infinity the two focal points coincide, so the separation is `f_o + f_e = 75 + 2.5 = 77.5 cm`, which is not listed: "None of the above". (72.5 cm is f_o − f_e, the Galilean spacing; 30 is the magnification.)' },
      lesson: 'tang/physics/optical-instruments',
    },
    {
      id: 'q7',
      q: { th: 'กล้องส่องละคร (แบบกาลิเลโอ) มีเลนส์ใกล้วัตถุ f = +12 cm และเลนส์ใกล้ตา f = −3.0 cm เลนส์ห่างกันเท่าใด (ตาผ่อนคลาย) และภาพเป็นอย่างไร', en: 'An opera glass (Galilean) has an objective of f = +12 cm and an eyepiece of f = −3.0 cm. How far apart are the lenses (relaxed eye), and what is the image like?' },
      choices: [
        { th: '15 cm ภาพหัวกลับ', en: '15 cm, inverted' },
        { th: '9.0 cm ภาพหัวตั้ง', en: '9.0 cm, erect' },
        { th: '9.0 cm ภาพหัวกลับ', en: '9.0 cm, inverted' },
        { th: '15 cm ภาพหัวตั้ง', en: '15 cm, erect' },
        NONE,
      ],
      answer: 1,
      explain: { th: 'เลนส์เว้าวางก่อนถึงจุดโฟกัสของเลนส์ใกล้วัตถุ ระยะห่าง `f_o − |f_e| = 12 − 3.0 = 9.0 cm` ภาพหัวตั้ง กำลังขยาย `12/3.0 = 4` (15 cm คือ f_o + |f_e| ของกล้องแบบดาราศาสตร์)', en: 'The diverging eyepiece sits before the objective’s focal point, separation `f_o − |f_e| = 12 − 3.0 = 9.0 cm`, image erect, magnification `12/3.0 = 4`. (15 cm is f_o + |f_e|, the astronomical spacing.)' },
      lesson: 'tang/physics/optical-instruments',
    },
    {
      id: 'q8',
      q: { th: 'เลนส์กล้องความยาวโฟกัส 50 mm เปิดรูรับแสงกว้าง 12.5 mm ค่า f-number เท่าใด', en: 'A 50 mm camera lens has its aperture opened to 12.5 mm. What is the f-number?' },
      choices: ['f/4', 'f/0.25', 'f/62.5', 'f/625', NONE],
      answer: 0,
      explain: { th: '`N = f/D = 50/12.5 = 4` → f/4 (f/0.25 คือกลับเศษส่วน · f/62.5 คือบวกกัน)', en: '`N = f/D = 50/12.5 = 4` → f/4. (f/0.25 is upside down; f/62.5 adds them.)' },
      lesson: 'tang/physics/optical-instruments',
    },
    {
      id: 'q9',
      q: { th: 'ที่ f/4 ต้องเปิดชัตเตอร์ 1/500 s ถ้าหรี่เป็น f/8 ภายใต้แสงเดิม ต้องเปิดนานเท่าใด', en: 'At f/4 the correct exposure is 1/500 s. Stopped down to f/8 in the same light, what exposure is needed?' },
      choices: ['1/1000 s', '1/250 s', '1/2000 s', '1/125 s', NONE],
      answer: 3,
      explain: { th: 'f/8 รูรับแสงแคบลงครึ่งหนึ่ง พื้นที่เหลือ 1/4 ต้องเปิดนาน 4 เท่า: `(1/500) × (8/4)² = 4/500 = 1/125 s` (1/250 s คิดแค่ 2 เท่า · 1/2000 s คิดกลับทิศ)', en: 'At f/8 the aperture is half as wide, a quarter of the area, so it needs 4 times as long: `(1/500) × (8/4)² = 4/500 = 1/125 s`. (1/250 s uses only a factor 2; 1/2000 s goes the wrong way.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => (1 / 500) * (8 / 4) ** 2, want: 1 / 125, tol: 1e-12 },
    },
    {
      id: 'q10',
      q: { th: 'เลนส์เทเลโฟโต้: เลนส์นูน f = +8.0 cm อยู่หน้าเลนส์เว้า f = −6.0 cm เป็นระยะ 4.0 cm วัตถุอยู่ไกลมาก ภาพสุดท้ายอยู่หลังเลนส์เว้าเท่าใด (วัตถุเสมือนมี s_o เป็นลบ)', en: 'A telephoto lens: a converging lens of f = +8.0 cm sits 4.0 cm in front of a diverging lens of f = −6.0 cm. The object is very distant. How far beyond the diverging lens is the final image? (A virtual object has negative s_o.)' },
      choices: ['−2.4 cm', '8.0 cm', '12 cm', '4.0 cm', NONE],
      answer: 2,
      explain: { th: 'เลนส์แรกชิ้นเดียวจะสร้างภาพที่ 8.0 cm คือเลยเลนส์เว้าไป `8.0 − 4.0 = 4.0 cm` จึงเป็นวัตถุเสมือน `s_o = −4.0 cm` · `1/s_i = 1/(−6.0) − 1/(−4.0) = −0.1667 + 0.25 = 0.0833` → `s_i = +12 cm` ภาพจริง (−2.4 cm คือใช้ s_o = +4.0 ผิดเครื่องหมาย)', en: 'The first lens alone would image at 8.0 cm, which is `8.0 − 4.0 = 4.0 cm` beyond the diverging lens: a virtual object, `s_o = −4.0 cm`. `1/s_i = 1/(−6.0) − 1/(−4.0) = −0.1667 + 0.25 = 0.0833` → `s_i = +12 cm`, real. (−2.4 cm takes s_o = +4.0, the wrong sign.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => img(4.0 - 8.0, -6.0), want: 12, tol: 1e-6 },
    },
    {
      id: 'q11',
      q: { th: 'เครื่องฉายใช้เลนส์ f = 10 cm ฉายสไลด์ขนาด 24 mm × 36 mm ลงบนฉากที่ห่างเลนส์ 4.0 m ด้านยาวของภาพบนฉากยาวเท่าใด', en: 'A projector lens of f = 10 cm throws a 24 mm × 36 mm slide onto a screen 4.0 m from the lens. How long is the long side of the image?' },
      choices: ['1.44 m', '0.94 m', '1.40 m', '0.36 m', NONE],
      answer: 2,
      explain: { th: '`1/s_o = 1/0.10 − 1/4.0 = 10 − 0.25 = 9.75` → `s_o = 0.1026 m` · `m = 4.0/0.1026 = 39` · ด้านยาว `36 mm × 39 = 1.40 m` (1.44 m คือใช้ m = 4.0/0.10 = 40 · 0.94 m คือด้านสั้น)', en: '`1/s_o = 1/0.10 − 1/4.0 = 10 − 0.25 = 9.75` → `s_o = 0.1026 m`; `m = 4.0/0.1026 = 39`; long side `36 mm × 39 = 1.40 m`. (1.44 m uses m = 4.0/0.10 = 40; 0.94 m is the short side.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => (0.036 * 4.0) / img(4.0, 0.1), want: 1.4, tol: 0.005 },
    },
    {
      id: 'q12',
      q: { th: 'ปริซึมในกล้องสองตามีหน้าที่หลักอะไร', en: 'What is the main job of the prisms in binoculars?' },
      choices: [
        { th: 'แยกแสงขาวเป็นสีต่าง ๆ', en: 'To split white light into colours' },
        { th: 'เพิ่มกำลังขยายโดยตรง', en: 'To raise the magnification directly' },
        { th: 'ลดความยาวคลื่นของแสง', en: 'To shorten the wavelength of light' },
        { th: 'กลับภาพให้หัวตั้งและพับทางเดินแสงให้กล้องสั้น ด้วยการสะท้อนกลับหมด', en: 'To turn the image upright and fold the light path, by total internal reflection' },
        NONE,
      ],
      answer: 3,
      explain: { th: 'กล้องแบบดาราศาสตร์ให้ภาพหัวกลับ ปริซึม 45°-45°-90° สะท้อนแสงกลับหมดหลายครั้งเพื่อพลิกภาพและพับทางเดินแสง กำลังขยายยังคงเป็น f_o/f_e', en: 'An astronomical arrangement gives an inverted image. 45°-45°-90° prisms totally reflect the light several times to flip the image and fold the path; the magnification is still f_o/f_e.' },
      lesson: 'tang/physics/optical-instruments',
    },
    {
      id: 'q13',
      q: { th: 'กล้องโทรทรรศน์แบบสะท้อนมีกระจกเว้ารัศมีความโค้ง 6.0 m ใช้เลนส์ใกล้ตา f = 2.0 cm กำลังขยายเท่าใด', en: 'A reflecting telescope has a concave mirror of 6.0 m radius of curvature and a 2.0 cm eyepiece. What is its magnification?' },
      choices: ['300', '150', '3.0', '75', NONE],
      answer: 1,
      explain: { th: '`f_o = R/2 = 3.0 m = 300 cm` → `M = 300/2.0 = 150` (300 คือใช้ R = 600 cm · 3.0 คือไม่แปลงหน่วย)', en: '`f_o = R/2 = 3.0 m = 300 cm` → `M = 300/2.0 = 150`. (300 uses R = 600 cm; 3.0 mixes units.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => (600 / 2) / 2.0, want: 150, tol: 1e-9 },
    },
    {
      id: 'q14',
      q: { th: 'ระบบเลนส์สองชิ้น เลนส์แรกให้ภาพขยาย 3 เท่า เลนส์ที่สองขยายภาพนั้นอีก 5 เท่า กำลังขยายรวมเท่าใด', en: 'In a two-lens system the first lens magnifies 3 times and the second magnifies that image 5 more times. What is the total magnification?' },
      choices: ['15', '8', '0.6', '1.67', NONE],
      answer: 0,
      explain: { th: 'กำลังขยายรวม = ผลคูณ `3 × 5 = 15` (8 คือบวกกัน ซึ่งผิด)', en: 'Total magnification = the product, `3 × 5 = 15`. (8 adds them, which is wrong.)' },
      lesson: 'tang/physics/optical-instruments',
      calc: { got: () => 3 * 5, want: 15, tol: 1e-9 },
    },
  ],
};

// ─── Ch. 40 · Interference and diffraction of light ─────────────────────────

const interference: Lesson = {
  id: 'interference',
  title: { th: 'การแทรกสอดและการเลี้ยวเบนของแสง', en: 'Interference and diffraction of light' },
  summary: {
    th: 'คลื่นอาพันธ์ เฟสสัมพัทธ์ การแทรกสอดแบบเสริมและหักล้าง สลิตคู่ของยัง ฟิล์มบาง ลิ่มอากาศ วงแหวนนิวตัน อินเทอร์เฟอโรมิเตอร์ การเลี้ยวเบน สลิตเดี่ยว ขีดจำกัดการแยกภาพ เกรตติง การเลี้ยวเบนของรังสีเอกซ์ (กฎของแบรกก์) และความยาวทางแสง',
    en: 'Coherent waves, relative phase, constructive and destructive interference, Young’s double slit, thin films, air wedges, Newton’s rings, the interferometer, diffraction, the single slit, the limit of resolution, the diffraction grating, X-ray diffraction (Bragg’s law) and optical path length.',
  },
  minutes: 40,
  group: PHY.optics,
  ref: SCHAUM(40),
  covers: [
    'S40:coherent-waves',
    'S40:relative-phase',
    'S40:interference-effects',
    'S40:diffraction',
    'S40:single-slit-diffraction',
    'S40:limit-of-resolution',
    'S40:diffraction-grating-equation',
    'S40:diffraction-of-x-rays',
    'S40:optical-path-length',
  ],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Coherent waves', th: 'คลื่นอาพันธ์', note: { th: 'รูปคลื่นเหมือนกัน ความถี่เท่ากัน ผลต่างเฟสคงที่', en: 'same form, same frequency, fixed phase difference' } },
        { en: 'In phase / 180° out of phase', th: 'เฟสตรงกัน / เฟสต่างกัน 180° (ครึ่งความยาวคลื่น)' },
        { en: 'Phase difference / path difference', th: 'ผลต่างเฟส / ผลต่างระยะทาง' },
        { en: 'Superposition', th: 'การซ้อนทับของคลื่น' },
        { en: 'Constructive interference (reinforcement)', th: 'การแทรกสอดแบบเสริม (สว่าง)' },
        { en: 'Destructive interference (cancellation)', th: 'การแทรกสอดแบบหักล้าง (มืด)' },
        { en: 'Fringe', th: 'แถบสว่าง/แถบมืด (ริ้ว)' },
        { en: "Young's double slit", th: 'การทดลองสลิตคู่ของยัง' },
        { en: 'Thin film', th: 'ฟิล์มบาง' },
        { en: 'Air wedge / Newton’s rings', th: 'ลิ่มอากาศ / วงแหวนนิวตัน' },
        { en: 'Interferometer (Michelson)', th: 'อินเทอร์เฟอโรมิเตอร์ (ของไมเคิลสัน)' },
        { en: 'Diffraction', th: 'การเลี้ยวเบน' },
        { en: 'Single slit / central maximum', th: 'สลิตเดี่ยว / แถบสว่างกลาง' },
        { en: 'Order number (m)', th: 'อันดับ' },
        { en: 'Limit of resolution (Rayleigh criterion)', th: 'ขีดจำกัดการแยกภาพ (เกณฑ์ของเรย์ลี)' },
        { en: 'Diffraction grating / grating spacing', th: 'เกรตติง / ระยะห่างระหว่างช่องของเกรตติง' },
        { en: 'Bragg equation / glancing angle', th: 'สมการของแบรกก์ / มุมเฉียด (วัดจากผิวผลึก)' },
        { en: 'Optical path length (nd)', th: 'ความยาวทางแสง' },
      ],
    },

    { kind: 'heading', text: { th: '1. คลื่นอาพันธ์ (Coherent waves)', en: '1. Coherent waves' } },
    {
      kind: 'text',
      body: {
        th: '**คลื่นอาพันธ์ (coherent)** คือคลื่นที่มีรูปคลื่นเหมือนกัน ความถี่เท่ากัน และ **ผลต่างเฟสคงที่** (ยอดคลื่นของคลื่นหนึ่งนำหรือตามอีกคลื่นหนึ่งเป็นระยะเท่าเดิมตลอดเวลา)\n\nการแทรกสอดที่มองเห็นได้นิ่ง ๆ ต้องใช้คลื่นอาพันธ์ หลอดไฟสองดวงแยกกันไม่อาพันธ์กัน เพราะอะตอมแต่ละตัวปล่อยแสงด้วยเฟสสุ่มเปลี่ยนตลอดเวลา ลวดลายจึงเปลี่ยนเร็วจนตาเห็นแค่ความสว่างเฉลี่ย วิธีได้แสงอาพันธ์คือ **แบ่งแสงจากแหล่งเดียว** เป็นสองส่วน (ผ่านสองช่อง หรือสะท้อนจากผิวบนและผิวล่างของฟิล์ม) หรือใช้ **เลเซอร์** ซึ่งให้แสงอาพันธ์สูง',
        en: '**Coherent waves** have the same form, the same frequency and a **fixed phase difference** (the crests of one lead or lag the other’s by the same amount all the time).\n\nA steady interference pattern needs coherent waves. Two separate lamps are not coherent: each atom emits with a random, ever-changing phase, so any pattern shifts too fast and the eye sees only the average brightness. Coherent light comes from **splitting one source** in two (through two slits, or by reflection from the top and bottom of a film) or from a **laser**, which is highly coherent.',
      },
    },

    { kind: 'heading', text: { th: '2. เฟสสัมพัทธ์ (Relative phase)', en: '2. Relative phase' } },
    {
      kind: 'text',
      body: {
        th: '**เฟสสัมพัทธ์** ของคลื่นอาพันธ์สองคลื่นที่เดินทางไปด้วยกัน บอกตำแหน่งเทียบกันของมัน\n\n- **เฟสตรงกัน (in phase):** ยอดทับยอด ท้องทับท้อง\n- **เฟสต่างกัน 180° (out of phase):** ยอดของคลื่นหนึ่งทับท้องของอีกคลื่น เท่ากับเลื่อนกัน **ครึ่งความยาวคลื่น**\n\nผลต่างระยะทาง (path difference) Δ แปลงเป็นผลต่างเฟสได้: `ผลต่างเฟส = (Δ/λ) × 360°` เลื่อน λ หนึ่งความยาวคลื่น = 360° = กลับมาเฟสตรงกัน\n\n**การสะท้อนก็เปลี่ยนเฟสได้:** แสงที่สะท้อนจากผิวของตัวกลางที่มี **n มากกว่า** (เช่น อากาศ → แก้ว) จะกลับเฟส 180° (เหมือนเดินเพิ่ม λ/2) ส่วนการสะท้อนจากตัวกลางที่ n น้อยกว่า (แก้ว → อากาศ) ไม่เปลี่ยนเฟส (กฎนี้ใช้ได้ดีเมื่อแสงตกเกือบตั้งฉาก) แสงที่หักเหผ่านเข้าไปไม่เปลี่ยนเฟส',
        en: 'The **relative phase** of two coherent waves travelling together gives their positions relative to each other.\n\n- **In phase:** crest on crest, trough on trough.\n- **180° out of phase:** the crests of one fall on the troughs of the other, a shift of **half a wavelength**.\n\nA path difference Δ converts to a phase difference: `phase difference = (Δ/λ) × 360°`. A shift of one whole λ = 360° = back in phase.\n\n**Reflection can shift the phase too:** light reflecting off a medium of **higher n** (air → glass) is flipped by 180° (as if it travelled an extra λ/2). Reflection off a lower-n medium (glass → air) causes no shift. (The rule works well near normal incidence.) Transmitted light is not shifted.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ผลต่างเฟสจากผลต่างระยะทาง', en: 'Phase difference from path difference' },
      expr: 'phase difference = (Δ/λ) × 360°      λ/2 ↔ 180°',
      vars: [{ sym: 'Δ', meaning: { th: 'ผลต่างระยะทางที่คลื่นทั้งสองเดิน', en: 'difference in the distances the two waves travel' } }],
    },

    { kind: 'heading', text: { th: '3. ปรากฏการณ์การแทรกสอด (Interference effects)', en: '3. Interference effects' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อคลื่นอาพันธ์สองคลื่นมาซ้อนกัน (superposition):\n\n- **เฟสตรงกัน → แทรกสอดแบบเสริม (constructive)** สว่างที่สุด เกิดเมื่อผลต่างระยะทาง `Δ = mλ` (m = 0, 1, 2, …)\n- **เฟสต่างกัน 180° → แทรกสอดแบบหักล้าง (destructive)** ถ้าแอมพลิจูดเท่ากันจะมืดสนิท เกิดเมื่อ `Δ = (m + ½)λ`\n\n(ถ้ามีการกลับเฟสจากการสะท้อนเพิ่มเข้ามาหนึ่งครั้ง เงื่อนไขสว่างกับมืดจะสลับกัน)\n\n**สลิตคู่ของยัง (Young’s double slit):** แสงสีเดียวผ่านสองช่องแคบห่างกัน d (หนังสือเขียนเป็น a) ถึงฉากที่ห่าง L ผลต่างระยะทางจากสองช่อง `Δ = d sinθ`\n\n- แถบสว่าง: `d sinθ = mλ` (m = 0 คือแถบสว่างกลาง)\n- แถบมืด: `d sinθ = (m + ½)λ`\n- บนฉาก (มุมเล็ก sinθ ≈ tanθ = y/L): แถบสว่างที่ `y_m = mλL/d` แถบห่างกันเท่า ๆ กัน `Δy = λL/d` แถบมืดอยู่กึ่งกลางระหว่างแถบสว่าง (แถบมืดแรกที่ `Δy/2`)\n- d มากขึ้น → แถบถี่ขึ้น · λ หรือ L มากขึ้น → แถบห่างขึ้น (แสงแดงห่างกว่าแสงน้ำเงิน)\n\n**ฟิล์มบาง (thin film):** แสงสะท้อนจากผิวบนและผิวล่างของฟิล์มหนา d (ดัชนี n) มาแทรกสอดกัน ที่การตกเกือบตั้งฉาก รังสีที่สะท้อนจากผิวล่างเดินเพิ่ม 2d ในฟิล์ม เทียบกับ **ความยาวคลื่นในฟิล์ม** `λ_f = λ₀/n` (หรือเทียบความยาวทางแสง 2nd กับ λ₀ หัวข้อ 9) แล้วนับการกลับเฟสจากการสะท้อน:\n\n- กลับเฟส **0 หรือ 2 ครั้ง** (เช่น n₁ < n_f < n₂ เคลือบบนแก้ว): สว่าง `2nd = mλ₀` มืด `2nd = (m + ½)λ₀`\n- กลับเฟส **1 ครั้ง** (เช่น ฟองสบู่ในอากาศ ฟิล์มอากาศระหว่างแก้ว): มืด `2nd = mλ₀` สว่าง `2nd = (m + ½)λ₀` ฟิล์มที่บางมาก ๆ (d ≈ 0) จึงดูมืด\n\nตัวอย่างการใช้: สีรุ้งบนฟองสบู่และคราบน้ำมัน **ฟิล์มกันสะท้อน (anti-reflection coating)** บนเลนส์กล้อง แว่นตา และกระจกจอแสดงผลในห้องนักบิน (หนา `λ/(4n)` ให้แสงสะท้อนหักล้างกัน)\n\n**ลิ่มอากาศ (air wedge):** แผ่นแก้วสองแผ่นแตะกันที่ขอบหนึ่ง อีกขอบมีของคั่น ที่ขอบที่แตะกันมืด (กลับเฟส 1 ครั้ง) จากแถบมืดหนึ่งไปแถบถัดไป ความหนาอากาศเพิ่ม **λ/2** (เพราะแสงเดินผ่านสองรอบ) ถ้านับแถบมืดได้ N แถบจากขอบที่แตะถึงของคั่น (นับแถบที่ขอบแตะด้วย) ความหนาของคั่น `= (N − 1)λ/2` (อ่านโจทย์ให้ดี: ถ้านับ N แถบ **ไม่รวม** แถบมืดที่ขอบแตะ ความหนาคือ `Nλ/2` เฉลยท้ายบทของหนังสือบางข้อใช้แบบนี้) ถ้าในลิ่มเป็นของเหลวดัชนี n ใช้ `λ/(2n)`\n\n**วงแหวนนิวตัน (Newton’s rings):** เลนส์นูนแบนวางบนแผ่นแก้วเรียบ เห็นวงสว่างสลับมืดรอบจุดสัมผัสซึ่งมืด วงมืดที่ m (ไม่นับจุดกลาง) มีช่องอากาศหนา `mλ/2` และวงสว่างอยู่ที่ `λ/4, 3λ/4, …` ใช้ตรวจความเรียบของผิวเลนส์\n\n**อินเทอร์เฟอโรมิเตอร์ของไมเคิลสัน:** แบ่งลำแสงไปสองแขนแล้วนำกลับมารวม เลื่อนกระจกแขนหนึ่งไป x ระยะทางเปลี่ยน 2x ทุก ๆ λ/2 ของการเลื่อนจะเห็นแถบเลื่อนผ่านหนึ่งแถบ: `x = Nλ/2` ใช้วัดระยะได้ละเอียดระดับนาโนเมตร (ไจโรสโคปเลเซอร์วงแหวน ring laser gyro ในระบบนำร่องเฉื่อยของเครื่องบินก็อาศัยการแทรกสอดของลำแสงสองลำที่วิ่งสวนกัน)',
        en: 'When two coherent waves overlap (superposition):\n\n- **In phase → constructive interference**, brightest, when the path difference is `Δ = mλ` (m = 0, 1, 2, …).\n- **180° out of phase → destructive interference**, completely dark if the amplitudes are equal, when `Δ = (m + ½)λ`.\n\n(If one reflection phase flip is added, the bright and dark conditions swap.)\n\n**Young’s double slit:** single-colour light passes two narrow slits a distance d apart (the book writes a) onto a screen a distance L away. The path difference from the two slits is `Δ = d sinθ`.\n\n- Bright fringes: `d sinθ = mλ` (m = 0 is the central bright fringe).\n- Dark fringes: `d sinθ = (m + ½)λ`.\n- On the screen (small angles, sinθ ≈ tanθ = y/L): bright fringes at `y_m = mλL/d`, evenly spaced by `Δy = λL/d`, with dark fringes halfway between (the first dark one at `Δy/2`).\n- Larger d → fringes closer together; larger λ or L → farther apart (red fringes are wider than blue).\n\n**Thin films:** light reflected from the top and bottom of a film of thickness d (index n) interferes. Near normal incidence the ray from the bottom travels an extra 2d inside the film; compare it with the **wavelength in the film** `λ_f = λ₀/n` (or compare the optical path 2nd with λ₀, section 9), then count the reflection phase flips:\n\n- **0 or 2 flips** (e.g. n₁ < n_f < n₂, a coating on glass): bright `2nd = mλ₀`, dark `2nd = (m + ½)λ₀`.\n- **1 flip** (a soap film in air, an air film between glass plates): dark `2nd = mλ₀`, bright `2nd = (m + ½)λ₀`. So a very thin film (d ≈ 0) looks dark.\n\nUses: the colours of soap bubbles and oil slicks, and **anti-reflection coatings** on camera lenses, glasses and cockpit display glass (thickness `λ/(4n)` so the reflections cancel).\n\n**Air wedge:** two glass plates touch along one edge with a spacer at the other. The touching edge is dark (one phase flip). From one dark fringe to the next the air gets **λ/2** thicker (the light crosses it twice). With N dark fringes counted from the touching edge to the spacer (including the one at the edge), the spacer is `(N − 1)λ/2` thick. (Read the question carefully: if the N fringes are counted **not** including the dark one at the touching edge, the thickness is `Nλ/2`; some of the book’s answers count this way.) With a liquid of index n in the wedge, use `λ/(2n)`.\n\n**Newton’s rings:** a plano-convex lens on a flat plate shows bright and dark rings around the dark contact point. The m-th dark ring (not counting the centre) has an air gap of `mλ/2`; bright rings are at gaps of `λ/4, 3λ/4, …`. Used to test how true a lens surface is.\n\n**Michelson interferometer:** a beam is split down two arms and recombined. Move one mirror by x and that path changes by 2x; one fringe passes for every λ/2 of movement: `x = Nλ/2`. It measures distances to nanometres. (The ring laser gyro in an aircraft’s inertial reference system also works by interference, of two laser beams going opposite ways round a loop.)',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สลิตคู่ (มุมเล็ก)', en: 'Double slit (small angles)' },
      expr: 'bright: d sinθ = mλ      dark: d sinθ = (m + ½)λ      y_m = mλL/d      Δy = λL/d',
      vars: [
        { sym: 'd', meaning: { th: 'ระยะห่างระหว่างสองช่อง (หนังสือใช้ a)', en: 'slit separation (the book writes a)' } },
        { sym: 'L', meaning: { th: 'ระยะจากสลิตถึงฉาก', en: 'slit-to-screen distance' } },
        { sym: 'm', meaning: { th: 'อันดับ 0, 1, 2, …', en: 'order 0, 1, 2, …' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'ฟิล์มบาง (ตกตั้งฉาก) ลิ่มอากาศ และอินเทอร์เฟอโรมิเตอร์', en: 'Thin film (normal incidence), air wedge and interferometer' },
      expr: '0 or 2 flips: bright 2nd = mλ₀      1 flip: dark 2nd = mλ₀      wedge: t = (N − 1)λ/2      Michelson: x = Nλ/2',
      vars: [
        { sym: 'n, d', meaning: { th: 'ดัชนีและความหนาของฟิล์ม', en: 'index and thickness of the film' } },
        { sym: 'flip', meaning: { th: 'การกลับเฟส 180° เมื่อสะท้อนจากตัวกลางที่ n มากกว่า', en: 'a 180° phase flip on reflection from higher n' } },
        { sym: 'N', meaning: { th: 'จำนวนแถบมืด (ลิ่ม: นับแถบที่ขอบแตะด้วย) หรือจำนวนแถบที่เลื่อนผ่าน', en: 'number of dark fringes (wedge: including the one at the touching edge) or fringes that pass' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-slits',
      params: { mode: 0, lambda: 550, d: 0.25, L: 1.2 },
      caption: {
        th: 'ค่าเริ่มต้นคือสลิตคู่ในตัวอย่าง (λ = 550 nm, d = 0.25 mm, L = 1.2 m) ลองเพิ่ม d แถบถี่ขึ้น เพิ่ม λ (ไปทางสีแดง) แถบห่างขึ้น แล้วสลับเป็นสลิตเดี่ยว: แถบสว่างกลางกว้างเป็นสองเท่าของแถบอื่น และยิ่งช่องแคบ แถบยิ่งกว้าง',
        en: 'It starts at the double slit in the example (λ = 550 nm, d = 0.25 mm, L = 1.2 m). Raise d: the fringes crowd together. Raise λ (toward red): they spread. Switch to a single slit: the central band is twice as wide as the others, and the narrower the slit, the wider the pattern.',
      },
    },

    { kind: 'heading', text: { th: '4. การเลี้ยวเบน (Diffraction)', en: '4. Diffraction' } },
    {
      kind: 'text',
      body: {
        th: '**การเลี้ยวเบน** คือการที่แสงเบี่ยงออกจากแนวเส้นตรง โดยเฉพาะการแผ่และอ้อมผ่านขอบของช่องเปิดหรือสิ่งกีดขวาง จะเห็นได้ชัดเมื่อขนาดช่องใกล้เคียงกับความยาวคลื่น เสียง (λ ยาวเป็นเมตร) จึงเลี้ยวผ่านประตูได้ง่ายจนเราได้ยินคนพูดหลังมุมตึก แต่แสง (λ ประมาณ 400–700 nm) เลี้ยวเบนน้อยมากกับวัตถุทั่วไป เงาจึงดูคม\n\nการเลี้ยวเบน **จำกัดขนาดรายละเอียดเล็กที่สุดที่ทัศนอุปกรณ์มองเห็นได้** เพราะแม้เลนส์สมบูรณ์แบบ ภาพของจุดก็ยังเป็นจุดพร่าที่มีวงรอบ (หัวข้อ 6)',
        en: '**Diffraction** is the deviation of light from straight-line travel, mainly its bending and spreading around the edges of openings and obstacles. It is obvious when the opening is about the size of the wavelength. Sound (λ of metres) bends through doorways so easily that we hear people round a corner, but light (λ about 400–700 nm) hardly bends around everyday objects, which is why shadows look sharp.\n\nDiffraction **limits the smallest detail an optical instrument can show**: even a perfect lens images a point as a small blur with rings around it (section 6).',
      },
    },

    { kind: 'heading', text: { th: '5. การเลี้ยวเบนผ่านสลิตเดี่ยว (Single-slit diffraction)', en: '5. Single-slit diffraction' } },
    {
      kind: 'text',
      body: {
        th: 'แสงขนานความยาวคลื่น λ ตกตั้งฉากบนช่องแคบกว้าง D จะเห็นแถบสว่างกลางกว้าง ขนาบด้วยแถบมืดและแถบสว่างจาง ๆ **มืดสนิท** ที่มุม\n\n`m′λ = D sinθ` (m′ = 1, 2, 3, … คืออันดับของแถบมืด)\n\nเหตุผล: ที่มุมแถบมืดแรก แบ่งช่องเป็นครึ่งบนกับครึ่งล่าง แสงจากแต่ละจุดในครึ่งบนกับจุดคู่กันในครึ่งล่างต่างระยะทาง λ/2 พอดี จึงหักล้างกันหมดทุกคู่\n\n- บนฉากที่ห่าง L: แถบมืดที่ m′ อยู่ที่ `y = L tanθ ≈ m′λL/D`\n- **แถบสว่างกลางกว้าง `2λL/D`** (สองเท่าของแถบอื่น)\n- ช่อง **แคบลง** → แถบ **กว้างขึ้น** (แสงแผ่มากขึ้น)\n\n**ระวังสูตรสลับกัน:** สลิตเดี่ยว `D sinθ = m′λ` ให้ **มืด** ส่วนสลิตคู่/เกรตติง `d sinθ = mλ` ให้ **สว่าง**',
        en: 'Parallel light of wavelength λ falling normally on a slit of width D gives a wide central bright band flanked by dark bands and fainter bright ones. **Complete darkness** occurs at angles\n\n`m′λ = D sinθ` (m′ = 1, 2, 3, … is the order of the dark band).\n\nWhy: at the first dark angle, split the slit into a top half and a bottom half. Light from each point in the top half and its partner in the bottom half differ in path by exactly λ/2, so every pair cancels.\n\n- On a screen a distance L away: dark band m′ is at `y = L tanθ ≈ m′λL/D`.\n- **The central bright band is `2λL/D` wide** (twice the others).\n- A **narrower** slit gives a **wider** pattern (the light spreads more).\n\n**Do not mix them up:** single slit `D sinθ = m′λ` gives **dark**; double slit / grating `d sinθ = mλ` gives **bright**.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สลิตเดี่ยว (แถบมืด)', en: 'Single slit (dark bands)' },
      expr: 'm′λ = D sinθ (m′ = 1, 2, 3…)      y ≈ m′λL/D      central width = 2λL/D',
      vars: [{ sym: 'D', meaning: { th: 'ความกว้างของช่อง', en: 'slit width' } }],
    },

    { kind: 'heading', text: { th: '6. ขีดจำกัดการแยกภาพ (Limit of resolution)', en: '6. The limit of resolution' } },
    {
      kind: 'text',
      body: {
        th: 'มองวัตถุสองชิ้นผ่านช่องเปิดวงกลม (รูม่านตา เลนส์กล้อง) ลวดลายการเลี้ยวเบนจากช่องเปิดทำให้ภาพของแต่ละชิ้นเป็นจุดพร่า ถ้าสองชิ้นใกล้กันเกินไป จุดพร่าซ้อนกันจนแยกไม่ออก **เกณฑ์ของเรย์ลี:** จะแยกได้เมื่อมุมที่สองวัตถุกินที่ช่องเปิดมากกว่ามุมวิกฤต\n\n`sinθ_cr = 1.22 λ/D` (D = เส้นผ่านศูนย์กลางช่องเปิด)\n\nมุมนี้เล็กมาก ใช้ `θ ≈ s/L` ได้ (s = ระยะห่างของสองวัตถุ L = ระยะจากตา) ดังนั้นระยะไกลสุดที่ยังแยกได้ `L ≈ sD/(1.22λ)`\n\n- ช่องเปิด **ใหญ่** → แยกรายละเอียดได้ดีกว่า (กล้องโทรทรรศน์ใช้กระจกใหญ่ไม่ใช่แค่เพื่อรับแสงมาก แต่เพื่อความละเอียดด้วย)\n- λ **สั้น** → แยกได้ดีกว่า (กล้องจุลทรรศน์อิเล็กตรอนเห็นละเอียดกว่ากล้องแสง)\n- ค่าที่ได้เป็นขีดจำกัดทางทฤษฎี ตาจริงแยกได้แย่กว่านี้เพราะความคลาดของเลนส์ตาและขนาดเซลล์รับแสง',
        en: 'View two objects through a circular opening (a pupil, a camera lens). Diffraction at the opening makes each image a small blur; if the objects are too close, the blurs overlap and cannot be told apart. **Rayleigh’s criterion:** they can be resolved when the angle they span at the opening exceeds the critical value\n\n`sinθ_cr = 1.22 λ/D` (D = diameter of the opening).\n\nThe angle is tiny, so `θ ≈ s/L` (s = separation of the objects, L = distance away). The farthest distance at which they are still resolved is `L ≈ sD/(1.22λ)`.\n\n- A **bigger** opening resolves finer detail (telescopes use big mirrors not just to gather light but for resolution).\n- A **shorter** λ resolves better (electron microscopes beat light microscopes).\n- This is a theoretical limit; real eyes do worse because of lens aberrations and the size of the light-sensing cells.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เกณฑ์ของเรย์ลี (ช่องเปิดวงกลม)', en: 'Rayleigh criterion (circular opening)' },
      expr: 'sinθ_cr = 1.22 λ/D      θ ≈ s/L      L_max ≈ sD/(1.22λ)',
      vars: [
        { sym: 'D', meaning: { th: 'เส้นผ่านศูนย์กลางช่องเปิด (m)', en: 'diameter of the opening (m)' } },
        { sym: 's', meaning: { th: 'ระยะห่างระหว่างสองวัตถุ', en: 'separation of the two objects' } },
        { sym: 'θ', meaning: { th: 'หน่วยเรเดียน', en: 'in radians' } },
      ],
    },

    { kind: 'heading', text: { th: '7. สมการเกรตติง (Diffraction grating equation)', en: '7. The diffraction grating equation' } },
    {
      kind: 'text',
      body: {
        th: '**เกรตติง (diffraction grating)** คือแผ่นที่มีช่องหรือร่องขนานเท่า ๆ กันจำนวนมาก ระยะห่างระหว่างช่อง a (grating spacing) หาจาก `a = 1/(จำนวนเส้นต่อหน่วยความยาว)` เช่น 5000 เส้นต่อ cm → `a = 1/5000 cm = 2.0 × 10⁻⁴ cm = 2.0 μm`\n\nแสงความยาวคลื่น λ ตกตั้งฉาก จะเกิดแถบสว่างหลักที่มุม θ (วัดจากแนวตั้งฉากกับเกรตติง):\n\n`mλ = a sinθ` (m = 1, 2, 3, … คืออันดับ และ m = 0 คือแสงที่ผ่านตรงไป)\n\nสมการเดียวกันใช้กับสลิตสองหรือสามช่องได้ แต่เมื่อมีหลายร้อยช่อง แถบสว่าง **คมและสว่างกว่ามาก** จึงใช้วัดความยาวคลื่นได้แม่นยำ\n\n- **อันดับสูงสุด:** `sinθ ≤ 1` → `m ≤ a/λ` (ปัดลง) ถ้าได้ sinθ > 1 แปลว่าไม่มีอันดับนั้น\n- **แสงขาว:** แต่ละอันดับแยกเป็นสเปกตรัม ม่วงเบนน้อยที่สุด แดงมากที่สุด (กลับกับปริซึม!) แถบ m = 0 เป็นสีขาว และสเปกตรัมอันดับสูงซ้อนกันได้ เช่น แดง 700 nm อันดับ 2 (`2 × 700 = 1400`) เลยไปทับม่วง 400 nm อันดับ 3 (`3 × 400 = 1200`)\n- ถ้าโจทย์ให้ระยะบนฉาก ใช้ `tanθ = y/L` หามุมก่อน (มุมในเกรตติงมักใหญ่ ประมาณ sinθ ≈ tanθ ไม่ได้)',
        en: 'A **diffraction grating** is a plate with a large number of equally spaced parallel slits or grooves. The grating spacing a is `a = 1/(lines per unit length)`: 5000 lines per cm → `a = 1/5000 cm = 2.0 × 10⁻⁴ cm = 2.0 μm`.\n\nLight of wavelength λ falling normally gives major bright maxima at angles θ (from the normal to the grating):\n\n`mλ = a sinθ` (m = 1, 2, 3, … is the order; m = 0 is the straight-through beam).\n\nThe same equation applies to two or three slits, but with hundreds of slits the maxima are **far sharper and brighter**, so gratings measure wavelengths precisely.\n\n- **Highest order:** `sinθ ≤ 1` → `m ≤ a/λ` (round down). If sinθ comes out above 1, that order does not exist.\n- **White light:** each order spreads into a spectrum, violet bent least and red most (the opposite of a prism!). The m = 0 line is white, and higher-order spectra can overlap: red 700 nm in order 2 (`2 × 700 = 1400`) lies beyond violet 400 nm in order 3 (`3 × 400 = 1200`).\n- If a question gives a distance on a screen, find the angle from `tanθ = y/L` first (grating angles are often large, so sinθ ≈ tanθ fails).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการเกรตติง', en: 'Grating equation' },
      expr: 'mλ = a sinθ      a = 1/N      m_max ≤ a/λ',
      vars: [
        { sym: 'a', meaning: { th: 'ระยะห่างระหว่างช่อง (ส่วนกลับของจำนวนเส้นต่อความยาว)', en: 'grating spacing (reciprocal of lines per length)' } },
        { sym: 'θ', meaning: { th: 'มุมจากแนวตั้งฉากกับเกรตติง', en: 'angle from the normal to the grating' } },
      ],
    },
    {
      kind: 'figure',
      id: 'pop-grating',
      params: { lines: 600, lambda: 656, white: 0 },
      caption: {
        th: 'ค่าเริ่มต้นคือเกรตติง 600 เส้น/mm กับแสงแดง 656 nm ในตัวอย่าง: มีถึงอันดับ 2 เท่านั้น ลองเพิ่มจำนวนเส้น อันดับจะกางออกและหายไป แล้วสลับเป็นแสงขาวที่ 250 เส้น/mm ดูสเปกตรัมอันดับ 2 กับ 3 ซ้อนกัน',
        en: 'It starts at the example: 600 lines/mm with 656 nm red light, which only reaches order 2. Add lines and the orders fan out and vanish. Switch to white light at 250 lines/mm and watch the order-2 and order-3 spectra overlap.',
      },
    },

    { kind: 'heading', text: { th: '8. การเลี้ยวเบนของรังสีเอกซ์ (Diffraction of X-rays)', en: '8. Diffraction of X-rays' } },
    {
      kind: 'text',
      body: {
        th: 'รังสีเอกซ์มีความยาวคลื่นสั้นมาก (ราว 0.1 nm ใกล้เคียงระยะห่างอะตอมในผลึก) ผลึกจึงทำหน้าที่เป็นเกรตติงสามมิติ รังสีที่สะท้อนจากระนาบอะตอมที่อยู่ติดกันต่างระยะทาง `2d sinφ` จะสะท้อนแรงเมื่อ\n\n`mλ = 2d sinφ` (**สมการของแบรกก์**)\n\nโดย d = ระยะห่างระหว่างระนาบในผลึก และ **φ = มุมเฉียด (glancing angle) วัดระหว่างผิวผลึกกับลำรังสี ไม่ใช่มุมจากเส้นแนวฉาก** (ต่างจากบทอื่น) m = 1, 2, 3, … เป็นอันดับของการสะท้อน ใช้หาโครงสร้างผลึกหรือวัดความยาวคลื่นรังสีเอกซ์ (1 อังสตรอม Å = 0.1 nm = 10⁻¹⁰ m)',
        en: 'X-rays have very short wavelengths (around 0.1 nm, close to the spacing of atoms in a crystal), so a crystal acts as a three-dimensional grating. Rays reflected from neighbouring planes of atoms differ in path by `2d sinφ`, and strong reflection occurs when\n\n`mλ = 2d sinφ` (**the Bragg equation**),\n\nwhere d = the spacing of the crystal planes and **φ = the glancing angle, between the crystal face and the beam, not the angle from the normal** (unlike the rest of optics). m = 1, 2, 3, … is the order of reflection. It is used to find crystal structures or to measure X-ray wavelengths (1 ångström Å = 0.1 nm = 10⁻¹⁰ m).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'สมการของแบรกก์', en: 'Bragg equation' },
      expr: 'mλ = 2d sinφ',
      vars: [
        { sym: 'd', meaning: { th: 'ระยะห่างระหว่างระนาบอะตอมในผลึก', en: 'spacing of atomic planes in the crystal' } },
        { sym: 'φ', meaning: { th: 'มุมเฉียด วัดจากผิวผลึก (ไม่ใช่จากเส้นแนวฉาก)', en: 'glancing angle, from the crystal face (not from the normal)' } },
      ],
    },

    { kind: 'heading', text: { th: '9. ความยาวทางแสง (Optical path length)', en: '9. Optical path length' } },
    {
      kind: 'text',
      body: {
        th: 'ในเวลาที่แสงเดินได้ระยะ d ในวัสดุดัชนี n แสงจะเดินได้ระยะ **nd** ในอากาศหรือสุญญากาศ (เพราะในวัสดุแสงช้าลง n เท่า) จึงนิยาม **ความยาวทางแสง (optical path length)** ของวัสดุว่า `nd`\n\nประโยชน์: เทียบเฟสของแสงที่ผ่านวัสดุต่างกันได้ด้วยความยาวคลื่นในสุญญากาศ λ₀ ตัวเดียว เช่น แผ่นพลาสติกหนา d ดัชนี n วางขวางลำแสงหนึ่ง ทำให้ความยาวทางแสงเพิ่มขึ้น `(n − 1)d` เมื่อเทียบกับอากาศ แถบแทรกสอดจะเลื่อนไป `(n − 1)d/λ₀` แถบ · และในฟิล์มบาง ผลต่างทางแสงคือ `2nd` (หัวข้อ 3)',
        en: 'In the time light travels a distance d in a material of index n, it would travel **nd** in air or vacuum (it is n times slower in the material). So the **optical path length** of the material is defined as `nd`.\n\nWhy it helps: it lets us compare the phase of light through different materials using one vacuum wavelength λ₀. A plastic sheet of thickness d and index n placed across one beam adds `(n − 1)d` of optical path compared with air, shifting the interference pattern by `(n − 1)d/λ₀` fringes. In a thin film the optical path difference is `2nd` (section 3).',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ความยาวทางแสง', en: 'Optical path length' },
      expr: '{OPL} = n·d      {extra path of a sheet} = (n − 1)·d      fringe shift = (n − 1)d/λ₀',
      vars: [
        { sym: 'n', meaning: { th: 'ดัชนีหักเหของวัสดุ', en: 'index of the material' } },
        { sym: 'd', meaning: { th: 'ความหนาจริงที่แสงผ่าน', en: 'actual thickness crossed' } },
      ],
    },

    { kind: 'heading', text: { th: 'ตัวอย่างแบบข้อสอบ', en: 'Exam-style examples' } },
    {
      kind: 'example',
      q: {
        th: 'การทดลองสลิตคู่ใช้แสงความยาวคลื่น 550 nm ช่องห่างกัน 0.25 mm ฉากอยู่ห่าง 1.2 m แถบสว่างอันดับที่ 3 อยู่ห่างแถบสว่างกลางเท่าใด',
        en: 'A double-slit experiment uses 550 nm light, slits 0.25 mm apart and a screen 1.2 m away. How far from the central bright fringe is the third-order bright fringe?',
      },
      choices: ['6.60 mm', '2.64 mm', '7.92 mm', '0.79 mm', NONE],
      answer: 2,
      steps: [
        { th: 'ระยะห่างแถบ `Δy = λL/d = (550 × 10⁻⁹)(1.2)/(0.25 × 10⁻³) = 2.64 × 10⁻³ m = 2.64 mm`', en: 'Fringe spacing `Δy = λL/d = (550 × 10⁻⁹)(1.2)/(0.25 × 10⁻³) = 2.64 × 10⁻³ m = 2.64 mm`.' },
        { th: 'แถบสว่าง m = 3: `y₃ = 3Δy = 7.92 mm` ตอบ C', en: 'Bright fringe m = 3: `y₃ = 3Δy = 7.92 mm`. Answer C.' },
        { th: '6.60 mm คือ 2.5Δy ซึ่งเป็นแถบ **มืด** ลำดับที่ 3 · 2.64 mm คือระยะห่างแถบเดียว · 0.79 mm คือแปลงหน่วยผิด', en: '6.60 mm is 2.5Δy, the third **dark** fringe; 2.64 mm is one spacing; 0.79 mm is a unit slip.' },
      ],
      calc: { got: () => ((3 * 550e-9 * 1.2) / 0.25e-3) * 1000, want: 7.92, tol: 0.005 },
    },
    {
      kind: 'example',
      q: {
        th: 'แสงเลเซอร์ 630 nm ผ่านสลิตเดี่ยวกว้าง 0.090 mm ไปตกบนฉากที่ห่าง 2.0 m แถบสว่างกลางกว้างเท่าใด',
        en: '630 nm laser light passes a single slit 0.090 mm wide onto a screen 2.0 m away. How wide is the central bright band?',
      },
      choices: ['14.0 mm', '28.0 mm', '7.0 mm', '56.0 mm', NONE],
      answer: 1,
      steps: [
        { th: 'แถบมืดแรก (m′ = 1): `y₁ = λL/D = (630 × 10⁻⁹)(2.0)/(0.090 × 10⁻³) = 0.0140 m = 14.0 mm` จากกลาง', en: 'First dark band (m′ = 1): `y₁ = λL/D = (630 × 10⁻⁹)(2.0)/(0.090 × 10⁻³) = 0.0140 m = 14.0 mm` from the centre.' },
        { th: 'แถบสว่างกลางกว้างจากแถบมืดแรกด้านหนึ่งถึงอีกด้าน: `2y₁ = 28.0 mm` ตอบ B', en: 'The central band runs from the first dark band on one side to the other: `2y₁ = 28.0 mm`. Answer B.' },
        { th: '14.0 mm คือครึ่งเดียว (กลางถึงแถบมืดแรก) · 7.0 mm คือหาร 2 ผิดทาง · 56.0 mm คือคูณ 2 ซ้ำ', en: '14.0 mm is only half (centre to first dark); 7.0 mm halves instead of doubling; 56.0 mm doubles twice.' },
      ],
      calc: { got: () => ((2 * 630e-9 * 2.0) / 0.09e-3) * 1000, want: 28.0, tol: 1e-6 },
    },
    {
      kind: 'example',
      q: {
        th: 'เกรตติง 600 เส้นต่อมิลลิเมตร ใช้กับแสงแดงของไฮโดรเจน 656 nm ที่ตกตั้งฉาก แถบสว่างอันดับ 2 ทำมุมกับแนวตั้งฉากเท่าใด',
        en: 'A grating with 600 lines per millimetre is lit normally by hydrogen’s 656 nm red line. At what angle from the normal is the second-order maximum?',
      },
      choices: ['23.2°', '46.4°', { th: 'ไม่มีอันดับ 2', en: 'There is no second order' }, '51.9°', NONE],
      answer: 3,
      steps: [
        { th: '`a = 1/600 mm = 1.667 × 10⁻⁶ m`', en: '`a = 1/600 mm = 1.667 × 10⁻⁶ m`.' },
        { th: '`sinθ₂ = 2λ/a = 2 × 656 × 10⁻⁹ / 1.667 × 10⁻⁶ = 0.787` → `θ₂ = 51.9°` ตอบ D', en: '`sinθ₂ = 2λ/a = 2 × 656 × 10⁻⁹ / 1.667 × 10⁻⁶ = 0.787` → `θ₂ = 51.9°`. Answer D.' },
        { th: '23.2° คืออันดับ 1 · 46.4° คือเอามุมอันดับ 1 คูณ 2 (ผิด ต้องคูณที่ sinθ) · อันดับสูงสุด `a/λ = 2.54` จึงมีถึงอันดับ 2 (อันดับ 3 ไม่มี)', en: '23.2° is the first order; 46.4° doubles the first-order angle (wrong: double the sine); the highest order is `a/λ = 2.54`, so order 2 exists (order 3 does not).' },
      ],
      calc: { got: () => deg(Math.asin((2 * 656e-9) / (1e-3 / 600))), want: 51.9, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'เลนส์แก้ว (n = 1.52) เคลือบฟิล์ม MgF₂ (n = 1.38) เพื่อลดแสงสะท้อนที่ 550 nm (ตกตั้งฉาก) ฟิล์มต้องบางที่สุดเท่าใด',
        en: 'A glass lens (n = 1.52) is coated with MgF₂ (n = 1.38) to cut reflection at 550 nm (normal incidence). What is the thinnest coating that works?',
      },
      choices: ['99.6 nm', '199 nm', '137.5 nm', '275 nm', NONE],
      answer: 0,
      steps: [
        { th: 'นับการกลับเฟส: อากาศ (1.00) → MgF₂ (1.38) กลับเฟส และ MgF₂ (1.38) → แก้ว (1.52) กลับเฟสอีก รวม 2 ครั้ง หักล้างกันเอง ใช้ผลต่างทางแสงอย่างเดียว', en: 'Count the flips: air (1.00) → MgF₂ (1.38) flips, and MgF₂ (1.38) → glass (1.52) flips again: 2 flips cancel out, so only the optical path difference matters.' },
        { th: 'ให้หักล้าง: `2nd = ½λ₀` (m = 0) → `d = λ₀/(4n) = 550/(4 × 1.38) = 99.6 nm` ตอบ A', en: 'For cancellation: `2nd = ½λ₀` (m = 0) → `d = λ₀/(4n) = 550/(4 × 1.38) = 99.6 nm`. Answer A.' },
        { th: '199 nm คือ λ₀/(2n) ซึ่งให้แสงสะท้อนเสริมกัน (ตรงข้ามกับที่ต้องการ) · 137.5 nm คือ λ₀/4 ลืมหารด้วย n · 275 nm คือ λ₀/2', en: '199 nm is λ₀/(2n), which makes the reflections reinforce (the opposite of what is wanted); 137.5 nm is λ₀/4, forgetting n; 275 nm is λ₀/2.' },
      ],
      calc: { got: () => 550 / (4 * 1.38), want: 99.6, tol: 0.05 },
    },
    {
      kind: 'example',
      q: {
        th: 'ตอนกลางคืนรูม่านตาของนักบินกว้าง 5.0 mm ถ้าตาเป็นอุปกรณ์สมบูรณ์แบบที่จำกัดด้วยการเลี้ยวเบนอย่างเดียว ไฟลงจอดสองดวงที่ห่างกัน 4.0 m จะยังแยกเป็นสองดวงได้ไกลสุดเท่าใด (ใช้ λ = 550 nm)',
        en: 'At night a pilot’s pupil is 5.0 mm wide. If the eye were perfect and limited only by diffraction, from how far away could two landing lights 4.0 m apart still be seen as two? (Use λ = 550 nm.)',
      },
      choices: ['36.4 km', '29.8 km', '2.98 km', '298 km', NONE],
      answer: 1,
      steps: [
        { th: 'มุมวิกฤต: `θ_cr ≈ 1.22λ/D = 1.22 × 550 × 10⁻⁹ / 5.0 × 10⁻³ = 1.34 × 10⁻⁴ rad`', en: 'Critical angle: `θ_cr ≈ 1.22λ/D = 1.22 × 550 × 10⁻⁹ / 5.0 × 10⁻³ = 1.34 × 10⁻⁴ rad`.' },
        { th: 'มุมเล็ก `θ ≈ s/L` → `L = s/θ_cr = 4.0/1.34 × 10⁻⁴ = 2.98 × 10⁴ m = 29.8 km` ตอบ B (ตาจริงทำได้แย่กว่านี้มาก ค่านี้เป็นขีดจำกัดทางทฤษฎี)', en: 'Small angle `θ ≈ s/L` → `L = s/θ_cr = 4.0/1.34 × 10⁻⁴ = 2.98 × 10⁴ m = 29.8 km`. Answer B. (A real eye does much worse; this is the theoretical limit.)' },
        { th: '36.4 km คือลืม 1.22 · 2.98 km และ 298 km คือหลักผิดจากการแปลงหน่วย', en: '36.4 km forgets the 1.22; 2.98 km and 298 km are unit slips.' },
      ],
      calc: { got: () => 4.0 / ((1.22 * 550e-9) / 5.0e-3) / 1000, want: 29.8, tol: 0.05 },
    },

    { kind: 'heading', text: { th: 'เช็กความเข้าใจ', en: 'Quick checks' } },
    {
      kind: 'check',
      q: { th: 'คลื่นแสงอาพันธ์สองคลื่นแอมพลิจูดเท่ากันมาถึงจุดหนึ่งโดยมีผลต่างระยะทาง 1.5λ (ไม่มีการกลับเฟสจากการสะท้อน) ที่จุดนั้นเป็นอย่างไร', en: 'Two coherent light waves of equal amplitude reach a point with a path difference of 1.5λ (no reflection phase flips). What is seen there?' },
      choices: [{ th: 'มืด (แทรกสอดแบบหักล้าง)', en: 'Dark (destructive)' }, { th: 'สว่างที่สุด (แทรกสอดแบบเสริม)', en: 'Brightest (constructive)' }, { th: 'สว่างครึ่งหนึ่ง', en: 'Half bright' }, { th: 'ขึ้นกับแอมพลิจูด', en: 'It depends on the amplitude' }],
      answer: 0,
      why: { th: '`1.5λ = (1 + ½)λ` อยู่ในรูป (m + ½)λ เฟสต่างกัน 540° = 180° จึงหักล้างกัน ได้แถบมืด', en: '`1.5λ = (1 + ½)λ`, of the form (m + ½)λ: a 540° = 180° phase difference, so they cancel: a dark fringe.' },
    },
    {
      kind: 'check',
      q: { th: 'ในสมการของแบรกก์ mλ = 2d sinφ มุม φ วัดจากอะไร', en: 'In the Bragg equation mλ = 2d sinφ, what is φ measured from?' },
      choices: [{ th: 'เส้นแนวฉากของผิวผลึก', en: 'The normal to the crystal face' }, { th: 'ลำรังสีที่สะท้อน', en: 'The reflected beam' }, { th: 'ผิวผลึก (มุมเฉียด)', en: 'The crystal face (glancing angle)' }, { th: 'แนวดิ่ง', en: 'The vertical' }],
      answer: 2,
      why: { th: 'สมการของแบรกก์ใช้ **มุมเฉียด** ระหว่างผิวผลึก (ระนาบอะตอม) กับลำรังสี ต่างจากกฎการสะท้อนและการหักเหที่วัดจากเส้นแนวฉาก', en: 'Bragg’s law uses the **glancing angle** between the crystal face (atomic planes) and the beam, unlike reflection and refraction, which measure from the normal.' },
    },
    {
      kind: 'check',
      q: { th: 'ในการทดลองสลิตคู่ ถ้าเพิ่มระยะห่างระหว่างช่อง d ขณะที่ λ และ L คงเดิม แถบบนฉากจะเป็นอย่างไร', en: 'In a double-slit experiment, if the slit separation d is increased with λ and L unchanged, what happens to the fringes?' },
      choices: [{ th: 'ห่างกันมากขึ้น', en: 'They spread farther apart' }, { th: 'สีเปลี่ยน', en: 'They change colour' }, { th: 'เท่าเดิม', en: 'They stay the same' }, { th: 'ถี่ขึ้น (อยู่ชิดกันมากขึ้น)', en: 'They crowd closer together' }],
      answer: 3,
      why: { th: '`Δy = λL/d` d อยู่ตัวส่วน d มากขึ้น Δy เล็กลง แถบจึงชิดกันมากขึ้น', en: '`Δy = λL/d`: d is in the denominator, so a larger d gives a smaller Δy and the fringes crowd together.' },
    },
    {
      kind: 'check',
      q: { th: 'ถ้าทำให้สลิตเดี่ยว **แคบลง** แถบสว่างกลางบนฉากจะเป็นอย่างไร', en: 'If a single slit is made **narrower**, what happens to the central bright band on the screen?' },
      choices: [{ th: 'แคบลง', en: 'It gets narrower' }, { th: 'กว้างขึ้น', en: 'It gets wider' }, { th: 'กว้างเท่าเดิม', en: 'It stays the same width' }, { th: 'หายไป', en: 'It disappears' }],
      answer: 1,
      why: { th: 'ความกว้างแถบกลาง `2λL/D` แปรผกผันกับความกว้างช่อง D ช่องแคบ แสงเลี้ยวเบนแผ่ออกมากขึ้น', en: 'The central width `2λL/D` is inversely proportional to the slit width D: a narrower slit makes the light spread more.' },
    },
    {
      kind: 'check',
      q: { th: 'แผ่นแก้วหนา 2.0 mm (n = 1.50) มีความยาวทางแสงเท่าใด', en: 'What is the optical path length of a 2.0 mm glass plate (n = 1.50)?' },
      choices: ['1.3 mm', '2.0 mm', '3.0 mm', '3.5 mm'],
      answer: 2,
      why: { th: '`{OPL} = nd = 1.50 × 2.0 = 3.0 mm` (1.3 mm คือหารด้วย n · 3.5 mm คือบวก n เข้าไป)', en: '`{OPL} = nd = 1.50 × 2.0 = 3.0 mm`. (1.3 mm divides by n; 3.5 mm adds n.)' },
      calc: { got: () => 1.5 * 2.0, want: 3.0, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'อินเทอร์เฟอโรมิเตอร์ของไมเคิลสันใช้แสง 600 nm เลื่อนกระจกแขนหนึ่งไป 0.12 mm จะเห็นแถบเลื่อนผ่านกี่แถบ', en: 'A Michelson interferometer uses 600 nm light. One mirror moves 0.12 mm. How many fringes pass?' },
      choices: ['200', '800', '40', '400'],
      answer: 3,
      why: { th: 'ระยะทางเปลี่ยน 2x หนึ่งแถบต่อ λ/2 ของการเลื่อน: `N = 2x/λ = 2 × 0.12 × 10⁻³ / 600 × 10⁻⁹ = 400` (200 คือลืมว่าแสงเดินไปกลับ · 800 คือคูณ 2 ซ้ำ)', en: 'The path changes by 2x, one fringe per λ/2 of movement: `N = 2x/λ = 2 × 0.12 × 10⁻³ / 600 × 10⁻⁹ = 400`. (200 forgets the light goes there and back; 800 doubles twice.)' },
      calc: { got: () => (2 * 0.12e-3) / 600e-9, want: 400, tol: 1e-6 },
    },
    {
      kind: 'tip',
      body: {
        th: 'จุดที่พลาดบ่อย:\n\n- สลิตคู่/เกรตติง `mλ = d sinθ` ให้ **สว่าง** · สลิตเดี่ยว `m′λ = D sinθ` ให้ **มืด** อย่าสลับกัน\n- แถบสว่างกลางของสลิตเดี่ยวกว้าง `2λL/D` (สองเท่า)\n- แปลงหน่วยให้หมดก่อน: nm = 10⁻⁹ m, mm = 10⁻³ m, "เส้นต่อ cm" → a = 1/N\n- เกรตติง: ต้องได้ sinθ ≤ 1 ไม่งั้นไม่มีอันดับนั้น · มุมเกรตติงใหญ่ ใช้ tanθ = y/L หามุมจริง\n- ฟิล์มบาง: นับการกลับเฟส (สะท้อนจาก n มากกว่า = กลับ) แล้วใช้ λ ในฟิล์ม หรือ 2nd เทียบ λ₀\n- แบรกก์: มุมเฉียดวัดจาก **ผิวผลึก** และมีเลข 2 ใน 2d\n- ความละเอียด: 1.22λ/D ใช้เรเดียน และ θ ≈ s/L',
        en: 'Common slips:\n\n- Double slit / grating `mλ = d sinθ` gives **bright**; single slit `m′λ = D sinθ` gives **dark**. Do not swap them.\n- A single slit’s central band is `2λL/D` wide (double).\n- Convert units first: nm = 10⁻⁹ m, mm = 10⁻³ m, "lines per cm" → a = 1/N.\n- Grating: sinθ must be ≤ 1 or that order does not exist. Grating angles are large: use tanθ = y/L for the true angle.\n- Thin films: count the phase flips (reflection off higher n = flip), then use λ in the film, or 2nd against λ₀.\n- Bragg: the glancing angle is from the **crystal face**, and remember the 2 in 2d.\n- Resolution: 1.22λ/D is in radians, and θ ≈ s/L.',
      },
    },
    { kind: 'see', to: 'tang/physics/waves', label: { th: 'ทบทวน: คลื่นและการซ้อนทับ', en: 'Review: waves and superposition' } },
    { kind: 'see', to: 'tang/physics/sound', label: { th: 'เปรียบเทียบ: การแทรกสอดของเสียง', en: 'Compare: interference of sound' } },
    { kind: 'see', to: 'tang/physics/quantum', label: { th: 'ต่อด้วย: ฟิสิกส์ควอนตัม (แสงเป็นอนุภาค)', en: 'Next up: quantum physics (light as particles)' } },
  ],
  quiz: [
    {
      id: 'q1',
      q: { th: 'คลื่นอาพันธ์ (coherent waves) หมายถึงข้อใด', en: 'What are coherent waves?' },
      choices: [
        { th: 'คลื่นที่มีแอมพลิจูดเท่ากันเสมอ', en: 'Waves that always have equal amplitudes' },
        { th: 'คลื่นที่เดินทางในตัวกลางเดียวกัน', en: 'Waves travelling in the same medium' },
        { th: 'คลื่นที่มีรูปคลื่นและความถี่เหมือนกัน และผลต่างเฟสคงที่', en: 'Waves of the same form and frequency with a fixed phase difference' },
        { th: 'คลื่นจากหลอดไฟสองดวงที่เหมือนกัน', en: 'Waves from two identical lamps' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'นิยามของคลื่นอาพันธ์: รูปคลื่นเหมือนกัน ความถี่เท่ากัน ผลต่างเฟสคงที่ หลอดไฟสองดวงแม้เหมือนกันก็ไม่อาพันธ์เพราะเฟสสุ่มเปลี่ยนตลอด', en: 'The definition: same form, same frequency, fixed phase difference. Two lamps, even identical ones, are not coherent because their phases change randomly all the time.' },
      lesson: 'tang/physics/interference',
    },
    {
      id: 'q2',
      q: { th: 'คลื่นอาพันธ์สองคลื่นมีผลต่างระยะทางครึ่งความยาวคลื่น ผลต่างเฟสเท่าใด', en: 'Two coherent waves have a path difference of half a wavelength. What is their phase difference?' },
      choices: ['180°', '90°', '360°', '720°', NONE],
      answer: 0,
      explain: { th: '`(Δ/λ) × 360° = 0.5 × 360° = 180°` คือเฟสตรงข้าม ยอดทับท้อง', en: '`(Δ/λ) × 360° = 0.5 × 360° = 180°`: opposite phase, crest on trough.' },
      lesson: 'tang/physics/interference',
      calc: { got: () => 0.5 * 360, want: 180, tol: 1e-9 },
    },
    {
      id: 'q3',
      q: { th: 'สลิตคู่ห่างกัน 0.40 mm ใช้แสง 480 nm ฉากห่าง 1.50 m แถบสว่างที่อยู่ติดกันห่างกันเท่าใด', en: 'Slits 0.40 mm apart are lit with 480 nm light; the screen is 1.50 m away. How far apart are adjacent bright fringes?' },
      choices: ['0.90 mm', '1.80 mm', '3.60 mm', '18.0 mm', NONE],
      answer: 1,
      explain: { th: '`Δy = λL/d = (480 × 10⁻⁹)(1.50)/(0.40 × 10⁻³) = 1.80 × 10⁻³ m = 1.80 mm` (0.90 mm คือระยะจากแถบสว่างถึงแถบมืดถัดไป)', en: '`Δy = λL/d = (480 × 10⁻⁹)(1.50)/(0.40 × 10⁻³) = 1.80 × 10⁻³ m = 1.80 mm`. (0.90 mm is bright to the next dark.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => ((480e-9 * 1.5) / 0.4e-3) * 1000, want: 1.8, tol: 1e-9 },
    },
    {
      id: 'q4',
      q: { th: 'สลิตคู่ห่างกัน 0.12 mm ใช้แสง 600 nm แถบสว่างอันดับแรกทำมุมกับแนวตรงเท่าใด', en: 'Slits 0.12 mm apart are lit with 600 nm light. At what angle from the straight-through direction is the first-order bright fringe?' },
      choices: ['0.14°', '5.0°', '0.0050°', '0.29°', NONE],
      answer: 3,
      explain: { th: '`sinθ = λ/d = 600 × 10⁻⁹ / 0.12 × 10⁻³ = 5.0 × 10⁻³` → `θ = 0.29°` (0.0050 คือค่า sinθ หรือมุมเป็นเรเดียน ไม่ใช่องศา · 0.14° คือแถบมืดแรก)', en: '`sinθ = λ/d = 600 × 10⁻⁹ / 0.12 × 10⁻³ = 5.0 × 10⁻³` → `θ = 0.29°`. (0.0050 is sinθ, or the angle in radians, not degrees; 0.14° is the first dark fringe.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => deg(Math.asin(600e-9 / 0.12e-3)), want: 0.29, tol: 0.005 },
    },
    {
      id: 'q5',
      q: { th: 'สลิตคู่ห่างกัน 0.30 mm ฉากห่าง 1.0 m วัดระยะระหว่างแถบสว่างที่อยู่ติดกันได้ 2.0 mm ความยาวคลื่นของแสงเท่าใด', en: 'Slits 0.30 mm apart, screen 1.0 m away: adjacent bright fringes are 2.0 mm apart. What is the wavelength?' },
      choices: ['300 nm', '1200 nm', '600 nm', '6.0 nm', NONE],
      answer: 2,
      explain: { th: '`λ = Δy·d/L = (2.0 × 10⁻³)(0.30 × 10⁻³)/1.0 = 6.0 × 10⁻⁷ m = 600 nm` (300 nm คือคิดว่า 2.0 mm เป็นระยะสองเท่าของแถบ · 6.0 nm คือแปลงหน่วยผิด)', en: '`λ = Δy·d/L = (2.0 × 10⁻³)(0.30 × 10⁻³)/1.0 = 6.0 × 10⁻⁷ m = 600 nm`. (300 nm treats 2.0 mm as two spacings; 6.0 nm is a unit slip.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => ((2.0e-3 * 0.3e-3) / 1.0) * 1e9, want: 600, tol: 1e-6 },
    },
    {
      id: 'q6',
      q: { th: 'สลิตเดี่ยวกว้าง 0.10 mm ใช้แสง 500 nm ฉากห่าง 1.5 m แถบมืดอันดับที่ 2 อยู่ห่างกลางแถบสว่างกลางเท่าใด', en: 'A single slit 0.10 mm wide is lit with 500 nm light; the screen is 1.5 m away. How far from the centre is the second dark band?' },
      choices: ['7.5 mm', '15 mm', '30 mm', '3.75 mm', NONE],
      answer: 1,
      explain: { th: 'มืดที่ `m′λ = D sinθ` → `y = m′λL/D = 2 × 500 × 10⁻⁹ × 1.5 / 0.10 × 10⁻³ = 0.015 m = 15 mm` (7.5 mm คือแถบมืดแรก)', en: 'Dark at `m′λ = D sinθ` → `y = m′λL/D = 2 × 500 × 10⁻⁹ × 1.5 / 0.10 × 10⁻³ = 0.015 m = 15 mm`. (7.5 mm is the first dark band.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => ((2 * 500e-9 * 1.5) / 0.1e-3) * 1000, want: 15, tol: 1e-9 },
    },
    {
      id: 'q7',
      q: { th: 'กล้องโทรทรรศน์มีเลนส์ใกล้วัตถุกว้าง 10 cm มุมแยกภาพที่เล็กที่สุดตามเกณฑ์ของเรย์ลีสำหรับแสง 550 nm เท่าใด', en: 'A telescope has a 10 cm wide objective. What is its smallest resolvable angle by Rayleigh’s criterion for 550 nm light?' },
      choices: ['5.5 × 10⁻⁶ rad', '6.7 × 10⁻⁶ rad', '6.7 × 10⁻⁴ rad', '1.2 × 10⁻⁷ rad', NONE],
      answer: 1,
      explain: { th: '`θ ≈ 1.22λ/D = 1.22 × 550 × 10⁻⁹ / 0.10 = 6.7 × 10⁻⁶ rad` (5.5 × 10⁻⁶ คือลืม 1.22 · 6.7 × 10⁻⁴ คือใช้ D = 0.10 cm ผิดหน่วย)', en: '`θ ≈ 1.22λ/D = 1.22 × 550 × 10⁻⁹ / 0.10 = 6.7 × 10⁻⁶ rad`. (5.5 × 10⁻⁶ forgets the 1.22; 6.7 × 10⁻⁴ uses D = 0.10 cm, the wrong unit.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => (1.22 * 550e-9) / 0.1, want: 6.71e-6, tol: 0.01e-6 },
    },
    {
      id: 'q8',
      q: { th: 'เกรตติง 6000 เส้นต่อเซนติเมตร ให้แถบสว่างอันดับแรกที่มุม 21.0° จากแนวตั้งฉาก ความยาวคลื่นของแสงเท่าใด', en: 'A grating with 6000 lines per centimetre gives a first-order maximum at 21.0° from the normal. What is the wavelength?' },
      choices: ['597 nm', '1194 nm', '299 nm', '5.97 nm', NONE],
      answer: 0,
      explain: { th: '`a = 1/6000 cm = 1.667 × 10⁻⁶ m` → `λ = a sinθ = 1.667 × 10⁻⁶ × sin21.0° = 1.667 × 10⁻⁶ × 0.3584 = 597 nm` (1194 nm คือคูณ 2 · 299 nm คือหาร 2 · 5.97 nm คือแปลงหน่วยผิด)', en: '`a = 1/6000 cm = 1.667 × 10⁻⁶ m` → `λ = a sinθ = 1.667 × 10⁻⁶ × sin21.0° = 1.667 × 10⁻⁶ × 0.3584 = 597 nm`. (1194 nm doubles; 299 nm halves; 5.97 nm is a unit slip.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => (1e-2 / 6000) * Math.sin(rad(21.0)) * 1e9, want: 597, tol: 0.5 },
    },
    {
      id: 'q9',
      q: { th: 'เกรตติง 400 เส้นต่อมิลลิเมตร ใช้แสง 700 nm ตกตั้งฉาก เห็นแถบสว่างได้สูงสุดถึงอันดับใด', en: 'A grating of 400 lines per millimetre is lit normally with 700 nm light. What is the highest order that can be seen?' },
      choices: ['4', '2', '3', '5', NONE],
      answer: 2,
      explain: { th: '`a = 1/400 mm = 2.5 μm` · `m ≤ a/λ = 2500/700 = 3.57` → อันดับสูงสุดคือ 3 (อันดับ 4 ให้ sinθ = 1.12 > 1 เป็นไปไม่ได้)', en: '`a = 1/400 mm = 2.5 μm`; `m ≤ a/λ = 2500/700 = 3.57` → the highest order is 3 (order 4 would need sinθ = 1.12 > 1, impossible).' },
      lesson: 'tang/physics/interference',
      calc: { got: () => Math.floor(1e6 / 400 / 700), want: 3, tol: 1e-9 },
    },
    {
      id: 'q10',
      q: { th: 'รังสีเอกซ์ความยาวคลื่น 0.154 nm สะท้อนจากผลึกที่ระนาบห่างกัน 0.20 nm การสะท้อนแรงอันดับแรกเกิดที่มุมเฉียดเท่าใด', en: 'X-rays of wavelength 0.154 nm reflect from a crystal with planes 0.20 nm apart. At what glancing angle is the first-order strong reflection?' },
      choices: ['67.4°', '50.4°', '11.1°', '22.6°', NONE],
      answer: 3,
      explain: { th: '`sinφ = mλ/(2d) = 0.154/(2 × 0.20) = 0.385` → `φ = 22.6°` (50.4° คือลืมเลข 2 · 67.4° คือมุมจากเส้นแนวฉาก ไม่ใช่มุมเฉียด · 11.1° คือใช้ 4d แทน 2d)', en: '`sinφ = mλ/(2d) = 0.154/(2 × 0.20) = 0.385` → `φ = 22.6°`. (50.4° forgets the 2; 67.4° is the angle from the normal, not the glancing angle; 11.1° uses 4d instead of 2d.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => deg(Math.asin(0.154 / (2 * 0.2))), want: 22.6, tol: 0.05 },
    },
    {
      id: 'q11',
      q: { th: 'ฟิล์มน้ำสบู่ (n = 1.33) ในอากาศ มองแสงสะท้อนในแนวตั้งฉากด้วยแสง 600 nm ฟิล์มที่บางที่สุด (ที่ไม่ใช่ศูนย์) ซึ่งดูมืดหนาเท่าใด', en: 'A soap film (n = 1.33) in air is viewed by reflected 600 nm light at normal incidence. What is the thinnest non-zero thickness that looks dark?' },
      choices: ['226 nm', '113 nm', '300 nm', '450 nm', NONE],
      answer: 0,
      explain: { th: 'กลับเฟสครั้งเดียว (ผิวบน อากาศ→สบู่) จึงมืดเมื่อ `2nd = mλ₀` ค่า m = 1: `d = λ₀/(2n) = 600/(2 × 1.33) = 226 nm` (113 nm คือ λ₀/(4n) ซึ่งให้สว่าง · 300 nm คือลืมหารด้วย n)', en: 'One flip (top surface, air → soap), so dark when `2nd = mλ₀`; with m = 1, `d = λ₀/(2n) = 600/(2 × 1.33) = 226 nm`. (113 nm is λ₀/(4n), which is bright; 300 nm forgets n.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => 600 / (2 * 1.33), want: 226, tol: 0.5 },
    },
    {
      id: 'q12',
      q: { th: 'ลิ่มอากาศระหว่างแผ่นแก้วสองแผ่น ส่องด้วยแสง 600 nm ในแนวตั้งฉาก นับแถบมืดได้ 9 แถบ โดยแถบแรกอยู่ที่ขอบที่แก้วแตะกันและแถบที่ 9 อยู่ที่ของคั่นพอดี ของคั่นหนาเท่าใด', en: 'An air wedge between two glass plates is lit normally with 600 nm light. Nine dark fringes are counted, the first at the touching edge and the ninth exactly at the spacer. How thick is the spacer?' },
      choices: ['2.7 μm', '4.8 μm', '1.2 μm', '2.4 μm', NONE],
      answer: 3,
      explain: { th: 'ระหว่างแถบมืด 9 แถบมี 8 ช่วง แต่ละช่วงอากาศหนาขึ้น λ/2 = 300 nm: `t = 8 × 300 nm = 2.4 μm` (2.7 μm คือนับ 9 ช่วง · 4.8 μm คือใช้ λ ต่อช่วงแทน λ/2)', en: 'Nine dark fringes span 8 gaps, each adding λ/2 = 300 nm of air: `t = 8 × 300 nm = 2.4 μm`. (2.7 μm counts 9 gaps; 4.8 μm uses λ per gap instead of λ/2.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => ((9 - 1) * 600e-9) / 2 * 1e6, want: 2.4, tol: 1e-9 },
    },
    {
      id: 'q13',
      q: { th: 'ในการทดลองวงแหวนนิวตันด้วยแสง 550 nm (มองจากด้านบน จุดกลางมืด) ช่องอากาศที่วงมืดวงที่ 5 (ไม่นับจุดกลาง) หนาเท่าใด', en: 'In a Newton’s rings experiment with 550 nm light (viewed from above, dark centre), how thick is the air gap at the 5th dark ring (not counting the central spot)?' },
      choices: ['2.75 μm', '0.69 μm', '1.10 μm', '0.55 μm', NONE],
      answer: 4,
      explain: { th: 'จากจุดกลางที่มืด (ช่องหนา 0) ไปแต่ละวงมืด ช่องหนาขึ้น λ/2 = 275 nm วงมืดที่ 5 หนา `5 × 275 = 1375 nm ≈ 1.38 μm` ซึ่งไม่มีในตัวเลือก จึงตอบ "ไม่มีข้อใดถูก" (1.10 μm คือนับจุดกลางเป็นวงที่ 1 · 2.75 μm คือใช้ λ ต่อวง)', en: 'From the dark centre (gap 0) the gap grows by λ/2 = 275 nm per dark ring, so the 5th is `5 × 275 = 1375 nm ≈ 1.38 μm`, which is not listed: "None of the above". (1.10 μm counts the centre as ring 1; 2.75 μm uses λ per ring.)' },
      lesson: 'tang/physics/interference',
    },
    {
      id: 'q14',
      q: { th: 'แผ่นพลาสติกหนา 10 μm (n = 1.60) วางขวางลำแสงหนึ่งในสองลำ ความยาวทางแสงของลำนั้นเพิ่มขึ้นเท่าใดเมื่อเทียบกับเดินในอากาศระยะเท่ากัน', en: 'A 10 μm plastic sheet (n = 1.60) is placed across one of two beams. By how much does that beam’s optical path increase compared with the same distance of air?' },
      choices: ['6.0 μm', '16 μm', '10 μm', '3.8 μm', NONE],
      answer: 0,
      explain: { th: 'ความยาวทางแสงในพลาสติก `nd = 16 μm` เทียบกับอากาศ `10 μm` เพิ่มขึ้น `(n − 1)d = 0.60 × 10 = 6.0 μm` (16 μm คือ OPL ทั้งหมด ไม่ใช่ส่วนที่เพิ่ม · 3.8 μm คือ (1 − 1/n)d)', en: 'The optical path in the plastic is `nd = 16 μm` versus `10 μm` of air: an increase of `(n − 1)d = 0.60 × 10 = 6.0 μm`. (16 μm is the whole OPL, not the increase; 3.8 μm is (1 − 1/n)d.)' },
      lesson: 'tang/physics/interference',
      calc: { got: () => (1.6 - 1) * 10, want: 6.0, tol: 1e-9 },
    },
    {
      id: 'q15',
      q: { th: 'ในสเปกตรัมแสงขาวจากเกรตติง ทำไมแสงแดง (680 nm) อันดับ 2 จึงซ้อนทับกับแสงม่วง (420 nm) อันดับ 3', en: 'In a white-light grating spectrum, why does order-2 red (680 nm) overlap order-3 violet (420 nm)?' },
      choices: [
        { th: 'เพราะแสงแดงหักเหน้อยกว่าในแก้ว', en: 'Because red refracts less in glass' },
        { th: 'เพราะอันดับสูงมีความเข้มน้อย', en: 'Because higher orders are dimmer' },
        { th: 'เพราะ sinθ ∝ mλ: 2 × 680 = 1360 มากกว่า 3 × 420 = 1260 แดงอันดับ 2 จึงเบนมากกว่าม่วงอันดับ 3', en: 'Because sinθ ∝ mλ: 2 × 680 = 1360 exceeds 3 × 420 = 1260, so order-2 red bends more than order-3 violet' },
        { th: 'เพราะเกรตติงแยกสีไม่ได้', en: 'Because gratings cannot separate colours' },
        NONE,
      ],
      answer: 2,
      explain: { th: 'จาก `sinθ = mλ/a` มุมขึ้นกับผลคูณ mλ แดงอันดับ 2 ให้ 1360 nm ม่วงอันดับ 3 ให้ 1260 nm ปลายแดงของอันดับ 2 จึงเลยเข้าไปในช่วงของอันดับ 3 ไม่ว่าเกรตติงจะมี a เท่าใด (ข้อ A เป็นเรื่องปริซึม ไม่ใช่เกรตติง)', en: 'From `sinθ = mλ/a` the angle depends on the product mλ: order-2 red gives 1360 nm, order-3 violet 1260 nm, so the red end of order 2 reaches into order 3, whatever the grating spacing a. (Choice A is about prisms, not gratings.)' },
      lesson: 'tang/physics/interference',
    },
  ],
};

export const optics: Lesson[] = [reflection, refraction, lenses, opticalInstruments, interference];
