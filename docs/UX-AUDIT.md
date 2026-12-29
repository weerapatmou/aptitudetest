# UX audit · TG Aptitude (2026-12-29)

ตรวจทั้งเว็บด้วยหลักจากชุด ux-design ของ [wondelai/skills](https://github.com/wondelai/skills) (MIT) ที่ติดตั้งไว้ใน `.claude/skills/`:
`ux-heuristics` (Krug + Nielsen), `refactoring-ui`, `web-typography`, `design-everyday-things`

ความรุนแรง: 0 ไม่ใช่ปัญหา · 1 แค่หน้าตา · 2 ทำให้ช้า/หงุดหงิด · 3 ทำงานไม่สำเร็จบ่อย · 4 ทำงานไม่ได้เลย

| # | ปัญหา | ที่ | Sev | สถานะ |
|---|---|---|---|---|
| A1 | ลิงก์ `#anchor` ในหน้า (สารบัญ, ชิปที่มา) ถูก router อ่านเป็นชื่อหน้า → เด้งกลับหน้าแรก | `demo/App.tsx`, `interview/InterviewGuide.tsx` | 4 | แก้แล้ว: `shared/inPage.tsx` + router ไม่สนใจ hash ที่ไม่ขึ้นต้น `#/` |
| A2 | หน้ายาว (คู่มือ 13 ส่วน, เวชศาสตร์ 8 ส่วน) ซ่อนสารบัญบนมือถือโดยไม่มีอะไรแทน | InterviewGuide, AvMed | 3 | |
| A3 | หน้าทดสอบ ~34 โมดูลทำ header เองคนละแบบ ไม่มี breadcrumb ออกได้ทางเดียวคือกลับหน้าแรก | เช่น `rotation-puzzle/index.tsx` | 3 | |
| A4 | Drill กัปตัน → Dot walking → กด "← Aptitude Practice" หลุดออกจากส่วน Interview | `interview/CaptainDrill.tsx` | 3 | |
| A5 | แท็บย่อย Interview 8 แท็บ เลื่อนข้างไม่มีสัญญาณ ลำดับไม่ตามการเตรียมตัว ไม่มี "ขั้นต่อไป" | `interview/ui.tsx` | 2 | |
| A6 | ลำดับรอบในคู่มือ (กัปตัน→Pro 2→Pro 3) ขัดกับแผนเตรียมตัว (Pro 2→Pro 3→กัปตัน); `CHECK_BEFORE_EXAM` ซ้ำสองหน้า | InterviewGuide, InterviewPrep | 2 | |
| A7 | คลังคำถาม/Technical Q&A: กล่องลิงก์ซ้ำกับแท็บ ไปกองท้ายรายการยาวบนมือถือ ตัวกรอง 6 ตัว | `interview/InterviewHub.tsx`, `TechQA.tsx` | 2 | |
| A8 | สารบัญคนละฝั่ง (คู่มือซ้าย เวชศาสตร์ขวา), Mascot ซ่อนคนละ breakpoint | InterviewGuide, AvMed | 1 | |
| A9 | หน้าแรก: ตัวนับ "ลองแล้ว" ใช้จำนวนรวม archive + Drill กัปตัน ไม่ตรงกับจำนวนใน hero; หน้ายาวไม่มีทางลัดไปหมวด; `INTERVIEW_TOOLS` ไม่มีที่ใช้ | `demo/home/HomePage.tsx`, `catalog.tsx` | 2 | |
| A10 | หน้า SIAP มี header ของตัวเอง ไม่มีแท็บส่วน | `demo/about/SiapPage.tsx` | 2 | |
| A11 | เนื้อหาอ่านยาวใช้ตัว 14–16px ความกว้างบรรทัดไม่คุม | interview/*, about | 1 | |

แพทเทิร์นที่ดีอยู่แล้ว: บทเรียน Basic Knowledge (`basic-knowledge/LessonPage.tsx`) มีลิงก์กลับ แถบความคืบหน้าบนมือถือ และปุ่มก่อน/ถัดไป ใช้เป็นต้นแบบของหน้าอ่านอื่น

## หลักที่ใช้ตอนออกแบบใหม่

- **รู้ว่าอยู่ตรงไหน** (Trunk test): ทุกหน้าบอกได้ว่าอยู่ส่วนไหน หน้าไหน ทำอะไรต่อได้ สารบัญไฮไลต์หัวข้อที่กำลังอ่าน
- **จำน้อยลง** (recognition over recall): สรุปเป็นข้อน้อย ๆ ที่จำได้ แล้วค่อยเปิดรายละเอียด
- **หนึ่งปุ่มหลักต่อส่วน**: ทุกบทจบด้วยปุ่ม "ไปฝึก" ปุ่มเดียวที่เด่น
- **ระยะห่างบอกความสัมพันธ์**: ระยะระหว่างกลุ่มมากกว่าในกลุ่ม ใช้สเกล 4/8/16/24/32/48/64
- **ตัวอักษรอ่านยาว**: 17px, line-height 1.75 (ไทยมีสระบน-ล่าง), กว้างไม่เกิน ~68 ตัวอักษร
- **สีไม่ทำงานคนเดียว**: ✓/✗ คู่กับสีเขียว/แดงเสมอ
- คงหน้าตาเดิมของแบรนด์: Sky palette, accent เดียว, ไม่มี gradient/glow/emoji, น้ำหนักตัวอักษรไม่เกิน 600, กัปตันฮูก
