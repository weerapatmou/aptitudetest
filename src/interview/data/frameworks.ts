import type { Framework, FrameworkId } from '../types';

// Answer structures. Examples are invented for a fictional candidate and are
// deliberately plain: replace every detail with your own true story.

export const FRAMEWORKS: Record<FrameworkId, Framework> = {
  intro: {
    id: 'intro',
    name: 'แนะนำตัว 60–90 วินาที',
    steps: [
      'ชื่อ อายุ (สั้น ๆ)',
      'การศึกษา: สาขาและมหาวิทยาลัย',
      'ประสบการณ์หลัก 2–3 อย่าง ไล่ตามเวลา (งาน ต่างประเทศ กิจกรรม)',
      'ปิดด้วย 1 ประโยคว่าทำไมมาสมัครนักบิน',
    ],
    pitfalls: [
      'ยาวเกิน 2 นาที หรือเล่าทุกอย่างในชีวิต',
      'พูดถึงเรื่องที่ไม่มีในใบสมัคร/ฟอร์ม แล้วโดนถามต่อจนติด',
      'ท่องเป๊ะจนเหมือนอ่านสคริปต์',
    ],
    example:
      'My name is Ken, I’m 26. I studied mechanical engineering, and during university I did a summer program abroad, which made me more independent. For the past three years I’ve worked as a production engineer, coordinating with many teams to solve problems on the line. Aviation has interested me since I was a teenager, and now I’m ready to commit to pilot training.',
  },
  work: {
    id: 'work',
    name: 'อธิบายงาน/สิ่งที่ทำ',
    steps: [
      'ตำแหน่งและหน้าที่หลักใน 1–2 ประโยค (คนนอกสายงานต้องเข้าใจ)',
      'ตัวอย่างงานจริง 1 อย่าง หรือปัญหาที่เคยแก้',
      'ทักษะที่ได้และใช้กับงานนักบินได้ เช่น วางแผน ประสานงาน ทำตามขั้นตอน ตัดสินใจภายใต้เวลา',
    ],
    pitfalls: ['ใช้ศัพท์เฉพาะสายงานจนผู้ฟังไม่เข้าใจ', 'บ่นงานหรือหัวหน้า', 'โยงกับนักบินแบบฝืน ๆ'],
    example:
      'I’m a production engineer. My job is to keep the line running on schedule and fix problems when something breaks. For example, when a machine failed before a big delivery, I followed the troubleshooting checklist, called the right team, and we restarted within two hours. It taught me to stay calm and work step by step.',
  },
  motivation: {
    id: 'motivation',
    name: 'แรงจูงใจ (ทำไมนักบิน/ทำไมที่นี่)',
    steps: [
      'จุดเริ่มที่เป็นของตัวเอง: เหตุการณ์หรือประสบการณ์จริง',
      'สิ่งที่ทำต่อจากนั้น: หาข้อมูล คุยกับคนในอาชีพ เตรียมตัวสอบ',
      'เข้าใจความจริงของงาน: ฝึกหนัก ตารางไม่แน่นอน รับผิดชอบสูง และยังอยากทำ',
      'ทำไมเข้ากับตัวเรา: นิสัยหรือทักษะที่สอดคล้อง (มีหลักฐาน)',
    ],
    pitfalls: [
      'เงิน สวัสดิการ หรือ "อยากเที่ยว" เป็นเหตุผลหลัก',
      '"ครอบครัวอยากให้เป็น" (ถ้าครอบครัวเป็นแรงบันดาลใจ ต้องชัดว่าเป็นการตัดสินใจของเราเอง)',
      'คำตอบสวยแต่ไม่มีเรื่องจริงรองรับ',
    ],
    example:
      'The first time I sat by the window on a night flight, I kept wondering how the crew managed everything so calmly. Since then I’ve read about pilot training, talked to two airline pilots, and learned that the job is mostly discipline, procedures and teamwork, with irregular hours and constant checks. That actually fits me: I like structured work and I’m at my best when I prepare well.',
  },
  star: {
    id: 'star',
    name: 'เล่าเหตุการณ์ (STAR / CAR)',
    steps: [
      'Situation: เกิดอะไร ที่ไหน เมื่อไหร่ (2–3 ประโยค)',
      'Task: เรารับผิดชอบอะไร',
      'Action: "ผม" ทำอะไร ทีละขั้น (ส่วนที่ยาวที่สุด)',
      'Result: ผลเป็นอย่างไร มีตัวเลขยิ่งดี',
      'Learning: ได้เรียนรู้อะไร และใช้กับการเป็นนักบินอย่างไร',
    ],
    pitfalls: [
      'เล่าแต่ "เรา/ทีม" จนไม่รู้ว่าตัวเองทำอะไร',
      'ไม่มีผลลัพธ์หรือบทเรียน',
      'เรื่องที่แต่งขึ้น (โดนถามต่อ 3 ชั้นแล้วจะติด)',
      'เลือกเรื่องที่ไม่มีอะไรยากจริง',
    ],
    example:
      'In my third year, our group project was two weeks behind because two members stopped replying (S). I was responsible for the final report (T). I called each of them, found out one was overloaded with another course, and we re-split the work by strengths and set two short check-ins a week (A). We submitted on time and got a B+ (R). I learned to talk to people early instead of assuming, which is the same in a crew: speak up before small problems grow (L).',
  },
  decision: {
    id: 'decision',
    name: 'อธิบายการตัดสินใจ (เลือกเรียน/เปลี่ยนงาน/เสี่ยง)',
    steps: [
      'บริบทตอนนั้น: ข้อมูลที่มีและทางเลือก',
      'เหตุผลที่เลือก (ตรงไปตรงมา รวมถึงเหตุผลด้านความจำเป็น)',
      'ผลที่เกิดขึ้น ดีหรือไม่ดีก็พูดได้',
      'มองย้อนกลับ: ได้อะไร และวันนี้จะตัดสินใจต่างไปไหม',
    ],
    pitfalls: [
      'เปลี่ยนงานบ่อยแล้วตอบว่า "เบื่อ" อย่างเดียว',
      'โทษองค์กรเก่า',
      'เส้นเรื่องไม่ต่อกันกับเหตุผลที่อยากเป็นนักบิน',
    ],
    example:
      'I moved from engineering to sales because I wanted to understand customers and business, not only machines. It was a real risk: my salary dropped at first. It taught me communication and handling pressure from clients. Looking back I’d make the same choice, and it also showed me I want a career built on teamwork and responsibility, which is what pulled me to flying.',
  },
  weakness: {
    id: 'weakness',
    name: 'จุดอ่อน / สิ่งที่ไม่เหมาะ',
    steps: [
      'จุดอ่อนจริง 1 อย่าง (ไม่ใช่จุดแข็งปลอมตัว)',
      'ตัวอย่างที่มันเคยส่งผลเสีย',
      'สิ่งที่ทำอยู่เพื่อแก้: วิธีที่จับต้องได้',
      'หลักฐานว่าดีขึ้น และยอมรับว่ายังต้องฝึกต่อ',
    ],
    pitfalls: [
      '"ผมเพอร์เฟกต์เกินไป/ทำงานหนักเกินไป" (นักจิตเห็นบ่อยจนรู้ว่าเลี่ยง)',
      'บอกว่าไม่มีจุดอ่อน',
      'จุดอ่อนที่ขัดกับนักบินโดยตรง (เช่น ไม่ชอบทำตามกฎ) โดยไม่มีแผนแก้',
      'จุดอ่อนที่ขัดกับที่เขาเห็นในกลุ่ม',
    ],
    example:
      'I tend to hesitate before speaking in a group when I’m not 100% sure. In one meeting I noticed a mistake in a schedule but waited too long, and we had to redo the plan. Now I say “I might be wrong, but…” and raise it early. It’s improving, but I still practise it.',
  },
  strength: {
    id: 'strength',
    name: 'จุดแข็ง / ทำไมต้องเลือกคุณ',
    steps: [
      'จุดแข็ง 2–3 อย่าง (เลือกที่เกี่ยวกับนักบิน: วินัย รับผิดชอบ สงบ ทีมเวิร์ก เรียนรู้เร็ว)',
      'หลักฐานเป็นเหตุการณ์จริงอย่างละประโยค',
      'จะใช้จุดแข็งนี้ในการฝึกและงานอย่างไร',
      'ถ่อมตัวพอดี: ยอมรับว่ายังต้องเรียนรู้',
    ],
    pitfalls: ['เทียบตัวเองว่าดีกว่าคนอื่น', 'พูดคุณสมบัติลอย ๆ ไม่มีหลักฐาน', 'มั่นใจเกินจนดู macho'],
    example:
      'I’m disciplined and I learn from feedback. For two years I trained for a half-marathon with a fixed plan and finished it, and at work I keep checklists so I don’t repeat mistakes. I can’t say I’m better than other candidates, but I can promise steady effort and that I’ll take instructors’ feedback seriously.',
  },
  self: {
    id: 'self',
    name: 'บุคลิก / มุมมองต่อตัวเอง',
    steps: [
      'ตอบตรงคำถามใน 1 ประโยค (เช่น "ผมค่อนข้าง introvert แต่…")',
      'ตัวอย่างพฤติกรรมจริง 1–2 อย่าง',
      'ผลต่อการทำงานกับคนอื่น ทั้งด้านดีและด้านที่ต้องระวัง',
      'สอดคล้องกับที่เขาเห็นในกลุ่มและที่เขียนในฟอร์ม',
    ],
    pitfalls: [
      'บอกว่าเป็น introvert แต่ในกลุ่มพูดเยอะมากโดยไม่อธิบาย (Pro 3 มีคนโดนซักหนักเรื่องนี้)',
      'ใช้คำคุณศัพท์เยอะแต่ไม่มีตัวอย่าง',
    ],
    example:
      'I’m more of an introvert: I recharge alone and I like to think before I speak. But in a team task I make myself contribute, because the team needs everyone’s information. That’s why I spoke up quite a lot in the group exercise: I’d prepared my part and wanted to share it early.',
  },
  personal: {
    id: 'personal',
    name: 'เรื่องส่วนตัว / ครอบครัว / ประวัติ',
    steps: [
      'ตอบข้อเท็จจริงสั้น ๆ ตรงไปตรงมา',
      'เล่าด้วยความรู้สึกที่ดี เห็นว่ามีคนคอยพยุง',
      'ถ้าเป็นเรื่องยาก บอกว่าผ่านมาอย่างไร โดยไม่ต้องเล่าทุกรายละเอียด',
    ],
    pitfalls: ['บ่นหรือวิจารณ์ครอบครัว/แฟนแรง ๆ', 'เล่ายืดยาวจนเกินคำถาม', 'ปิดบังสิ่งที่เขียนไว้ในฟอร์ม'],
    example:
      'I live with my parents and my younger sister. My parents run a small shop, and they’ve always supported my decisions, even when I changed jobs. We’re close; I talk to my mother about almost everything.',
  },
  light: {
    id: 'light',
    name: 'คำถามเบา ๆ (ไม่มีถูกผิด)',
    steps: ['ตอบตรง ๆ ใน 1 ประโยค', 'ให้เหตุผลสั้น ๆ ที่เป็นตัวเรา', 'จบ ไม่ต้องโยงเข้านักบินทุกข้อ'],
    pitfalls: ['คิดนานเพราะกลัวผิด', 'ตอบแบบเอาใจ เช่น "ชอบอ่านคู่มือเครื่องบิน" ถ้าไม่จริง'],
    example: 'ชอบวันแดดออกครับ เพราะชอบออกไปวิ่งตอนเย็น ได้เคลียร์หัวหลังเลิกงาน',
  },
  safety: {
    id: 'safety',
    name: 'สถานการณ์ความปลอดภัย (Safety first + PACE)',
    steps: [
      'ประโยคแรก: ความปลอดภัยมาก่อน',
      'ยึด SOP/กฎ และข้อเท็จจริง (ตรวจให้แน่ใจก่อนว่าเห็นถูก)',
      'สื่อสารไล่ระดับ: Probe (ถาม) → Alert (เตือน) → Challenge (ท้วงตรง ๆ) → Emergency (เข้าแทรกเมื่อจำเป็นจริง)',
      'ใช้ระบบ: ทีม ผู้ที่เกี่ยวข้อง การรายงาน',
      'หลังจบ: คุยกันอย่างให้เกียรติ รักษาความสัมพันธ์',
    ],
    pitfalls: [
      'เงียบตามผู้อาวุโส (resignation)',
      'ข้ามไปแย่งคุมเครื่องหรือทำเองทันที (impulsivity / anti-authority)',
      '"ไม่เป็นไรหรอก" (invulnerability)',
      'ตอบแบบฮีโร่ว่าจะจัดการเองทุกอย่าง (macho)',
    ],
    example:
      'Safety comes first. I’d first check the clearance to be sure, then ask: “Captain, I have 7,000 feet cleared, can we confirm?” If he doesn’t react, I’d say it clearly: “The altitude set is wrong, we’re cleared to 7,000.” If we were about to bust the altitude and he still didn’t respond, I’d follow the SOP for incapacitation or take the action the procedure allows. Afterwards I’d talk with him respectfully about what happened.',
  },
  ethics: {
    id: 'ethics',
    name: 'ทางเลือกด้านจริยธรรม',
    steps: [
      'บอกหลักที่ยึด (ความปลอดภัย ความซื่อสัตย์)',
      'พยายามหาทางที่ไม่ต้องทำร้ายใครก่อน',
      'ถ้าต้องเลือก เลือกตามหลัก และพร้อมรับผลที่ตามมา',
      'อธิบายเหตุผลอย่างสงบ ไม่ต้องรีบตอบ',
    ],
    pitfalls: ['เลี่ยงไม่ยอมเลือกเลย', 'เลือกแบบไม่มีหลัก ตามอารมณ์', 'เลือกเก็บความลับที่อันตรายเพื่อรักษาน้ำใจ'],
    example:
      'I’d first talk to my friend and encourage him to report it himself. If it could put people in danger and he refused, I’d report it, even if he got angry. I’d rather lose a friendship for a while than let someone get hurt.',
  },
  opinion: {
    id: 'opinion',
    name: 'ความคิดเห็น / เลือกข้าง',
    steps: [
      'เลือกข้างหรือให้คำตอบชัด (อย่าเลี่ยง)',
      'เหตุผล 1–2 ข้อ',
      'ยอมรับอีกมุมหนึ่ง',
      'ถ้าเข้ากันได้เอง ค่อยโยงกับงานนักบิน',
    ],
    pitfalls: ['"ก็แล้วแต่ครับ" ไม่มีจุดยืน', 'จุดยืนสุดโต่ง', 'โยงทุกข้อเข้าการบินจนดูท่องมา'],
    example:
      'I’d choose a satisfying life over success without satisfaction, but I don’t see them as opposites. For me success means reaching my goals while still being happy with how I live. If I only chased a title, I don’t think I’d keep the motivation.',
  },
  knowledge: {
    id: 'knowledge',
    name: 'ความรู้ (การบินไทย / การบิน / ข่าว)',
    steps: [
      'ข้อเท็จจริง 3–4 ข้อที่แน่ใจ และอัปเดต',
      'บอกว่าทำไมข้อมูลนี้สำคัญกับเรา หรือเราคิดอย่างไร',
      'ไม่รู้ให้บอกว่าไม่รู้ แล้วบอกว่าจะไปหาข้อมูล ดีกว่าเดา',
    ],
    pitfalls: ['ตัวเลขผิด (เช่น จำนวนเครื่อง ผู้บริหาร) ที่ไม่ได้เช็กล่าสุด', 'อ่านข่าวแค่หัวข้อ ไม่มีความเห็น'],
    example:
      'Thai Airways was founded in 1960 and is a founding member of Star Alliance. Its hub is Suvarnabhumi, and it flies both Airbus and Boeing wide-bodies, like the A350 and 787. Recently it exited business rehabilitation and returned to trading on the stock exchange, which tells me it’s rebuilding for the long term. (เช็กตัวเลขล่าสุดก่อนพูดทุกครั้ง)',
  },
  selfrate: {
    id: 'selfrate',
    name: 'ให้คะแนนตัวเอง',
    steps: ['ให้ตัวเลขที่สมจริง (มักเป็น 7–8)', 'เหตุผลที่ได้คะแนนเท่านี้', 'ส่วนที่ยังขาดและกำลังทำอะไรอยู่'],
    pitfalls: ['10/10 (มั่นใจเกิน)', 'ต่ำมากจนดูไม่มั่นใจ', 'ให้ตัวเลขแต่ไม่มีเหตุผล'],
    example:
      'I’d say 7 out of 10. I prepared seriously and I work well in a team, but I still need to be quicker under pressure, which I saw in the multitask test. That’s the part I’m practising most.',
  },
  reflection: {
    id: 'reflection',
    name: 'สะท้อนผลสอบ (multitask / จอย / Pro 1 / กลุ่ม)',
    steps: [
      'ภาพรวมตรงความจริง ไม่ดีหมดและไม่แย่หมด',
      'งานที่ยากที่สุด และเหตุผล (เจาะจง)',
      'กลยุทธ์ที่ใช้ เช่น ให้จอยเป็นงานหลักแล้วตอบคำถามเมื่อเหลือบได้',
      'ถ้าได้ทำใหม่จะปรับอะไร',
    ],
    pitfalls: [
      'บอกว่าทำได้ดีหมด (นักจิตเห็นคะแนนแล้ว)',
      'แก้ตัว: โทษเครื่อง เสียง เวลา',
      'ดิ่ง: "ผมทำไม่ได้เลย"',
    ],
    example:
      'The hardest task for me was the scale task, because I kept missing the colour change while I was writing the grid answers. I tried to scan all five tasks in a fixed order, which helped in the second half. Next time I’d start that scan pattern from the beginning.',
  },
  planb: {
    id: 'planb',
    name: 'ถ้าไม่ผ่าน / Plan B',
    steps: [
      'ยอมรับผลได้ ไม่ดราม่า',
      'ทำงานปัจจุบันต่อ (หรือแผนที่เป็นจริงได้)',
      'วิเคราะห์จุดที่ต้องพัฒนา แล้วกลับมาสมัครใหม่ตามเงื่อนไขที่สายการบินกำหนด',
      'ทางเลือกที่ยังใกล้เป้าหมาย เช่น สายการบินอื่น หรือทุนฝึกบินอื่น',
    ],
    pitfalls: ['"ไม่มี Plan B ผมต้องได้เท่านั้น" (ดูกดดันตัวเองเกิน)', 'ทิ้งการบินไปเลย (แรงจูงใจดูไม่จริง)'],
    example:
      'I’d keep working in my current job, ask for feedback where possible, and work on what I’m weakest at. Becoming a pilot is still my goal, so I’d apply again when I’m eligible, and I’d also look at other cadet programs.',
  },
  future: {
    id: 'future',
    name: 'อนาคต / เป้าหมาย',
    steps: ['เป้าหมายที่เป็นขั้นบันได: จบการฝึก → เป็น F/O ที่ไว้ใจได้ → สะสมประสบการณ์', 'สิ่งที่จะทำเพื่อไปถึง', 'ผูกกับองค์กรระยะยาว'],
    pitfalls: ['"อยากเป็นกัปตันใน 5 ปี" (ไม่สมจริง)', 'เป้าหมายที่ไม่เกี่ยวกับการบิน'],
    example:
      'In five years I hope to be a reliable first officer, known for being well prepared and easy to work with, and to keep learning from experienced captains. Command comes later, when I’m ready.',
  },
  trap: {
    id: 'trap',
    name: 'คำถามกดดัน / ยั่ว (stress question)',
    steps: [
      'หายใจ ไม่เถียง และไม่ถอย: เขาดูการควบคุมอารมณ์มากกว่าเนื้อหา',
      'ยอมรับส่วนที่จริง ("จริงครับว่า…")',
      'ให้หลักฐานหรือเหตุผลของเรา',
      'ยืนยันความตั้งใจอย่างสุภาพ',
    ],
    pitfalls: ['โต้กลับแรง หน้าเปลี่ยน', 'ยอมทันที "ครับ งั้นผมคงไม่เหมาะ"', 'แก้ตัวยาว'],
    example:
      'จริงครับว่าภาษาอังกฤษผมยังไม่คล่องเท่าที่อยากให้เป็น ผมเลยฝึกพูดทุกวันกับคลิปการบินและเรียนเพิ่มสัปดาห์ละ 2 ครั้ง ตอนนี้สื่อสารเรื่องงานได้แล้ว และผมตั้งใจพัฒนาต่อให้ถึงระดับที่นักบินต้องใช้ครับ',
  },
  closing: {
    id: 'closing',
    name: 'ช่วงปิด ("มีอะไรถามไหม" / "มีอะไรอยากบอกไหม")',
    steps: [
      'เตรียมคำถามจริง 1–2 ข้อ (เช่น อะไรทำให้นักเรียนการบินประสบความสำเร็จ / คุณมาทำงานนี้ได้อย่างไร)',
      'สรุปความตั้งใจสั้น ๆ 1 ประโยค ถ้าเขาเปิดให้พูด',
      'ขอบคุณ',
    ],
    pitfalls: ['ถามเรื่องเงินเดือนหรือผลสอบ', '"ไม่มีครับ" แล้วจบห้วน ๆ', 'พูดยาวเพื่อขายตัวรอบสุดท้าย'],
    example:
      'Yes, I’d like to ask: from your experience, what do successful cadets have in common in the first year of training? … Thank you. I just want to say this is something I really want to do, and I appreciate the chance to talk with you today.',
  },
  group: {
    id: 'group',
    name: 'สะท้อนกิจกรรมกลุ่ม',
    steps: [
      'ให้เครดิตคนอื่นแบบเจาะจง (ใครทำอะไรที่ช่วยทีม)',
      'บทบาทของเราตามจริง',
      'สิ่งที่จะทำต่างไป 1 อย่างที่เป็นรูปธรรม',
    ],
    pitfalls: ['บอกว่ามีคนแย่ที่สุดแล้ววิจารณ์ยาว', 'อ้างว่าตัวเองนำทีมทั้งหมด', 'บอกว่าไม่มีอะไรต้องปรับ'],
    example:
      'Everyone contributed, but Ann kept us on time and made sure the quieter members shared their clues. My role was to organise the information on the sheet so everyone could see it. Next time I’d suggest that structure earlier, in the first two minutes.',
  },
  observe: {
    id: 'observe',
    name: 'คำถามสังเกต / ความตื่นตัว',
    steps: [
      'ตอบตามที่เห็นจริงอย่างมั่นใจ',
      'ไม่แน่ใจให้บอกระดับความมั่นใจ เช่น "น่าจะ 12 ชั้นครับ ไม่แน่ใจ 100%"',
      'ก่อนสอบ: ระหว่างรอ สังเกตอาคาร ห้อง ป้าย ทิศ และคนที่เจอ',
    ],
    pitfalls: ['เดามั่วแบบมั่นใจ', 'ตกใจจนตอบไม่ได้'],
    example: 'ตอนนี้หันหน้าไปทางทิศเหนือครับ เพราะตอนเดินเข้ามาแดดอยู่ด้านขวามือช่วงเช้า',
  },
};
