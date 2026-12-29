import type { Subject } from '../../types';
import { RESEARCHED_AT } from '../researched';

// Tutor · General knowledge. Topics follow the tutor pack (2027 current-affairs
// set, the THAI aircraft-names sheet, the key-terms sheet, CAAT announcements
// and the 2014 paper). Everything is written fresh; facts that change carry an
// "as of" badge.

export const tutorGK: Subject = {
  id: 'gk',
  title: { th: 'ความรู้ทั่วไป', en: 'General knowledge' },
  blurb: {
    th: 'ข่าวและเศรษฐศาสตร์สายการบิน นามพระราชทานเครื่องบิน คำศัพท์บรรยากาศ/อากาศพลศาสตร์ กฎหมายการบินและ CAAT และหัวข้อจากข้อสอบปี 2014',
    en: 'Airline news and economics, royal aircraft names, atmosphere and aero terms, air law and the CAAT, and topics from the 2014 paper.',
  },
  color: '#d97706',
  lessons: [
    // ─── 1. Current affairs 2027 ─────────────────────────────────────────
    {
      id: 'current-affairs-2027',
      title: { th: 'ข่าวการบินและเศรษฐศาสตร์สายการบิน (เตรียมปี 2027)', en: 'Aviation news and airline economics (2027 prep)' },
      summary: {
        th: 'ข้อสอบ GK ยุคใหม่ไม่ถามแค่ “ใครเป็นใคร” แต่ให้คิดเลขจากข่าว: ค่าเงิน น้ำมัน กำไร และถามความหมายของเทคโนโลยี/องค์กรที่อยู่ในข่าว',
        en: 'Modern GK questions do more than ask “who is who”: they make you calculate from the news (currency, fuel, margins) and explain the technology and bodies behind the headlines.',
      },
      minutes: 15,
      weight: { th: 'GK 40 ข้อ: ข่าว/องค์กรราว 8–12 ข้อ', en: 'GK 40: roughly 8–12 news/company questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ชุดฝึก GK ของสถาบันติวสำหรับปี 2027 แบ่งหัวข้อได้ 5 กลุ่ม ลองจัดข่าวที่อ่านทุกวันเข้ากลุ่มเหล่านี้\n\n- **การบินไทยและพันธมิตร:** ผู้บริหาร แผนฝูงบิน เส้นทางใหม่ ผลประกอบการรายไตรมาส Star Alliance\n- **องค์กรการบิน:** ICAO, IATA, CAAT, FAA, EASA ใครทำหน้าที่อะไร\n- **เศรษฐศาสตร์สายการบิน:** ค่าน้ำมัน ค่าเงิน กำไรจากการดำเนินงาน รายได้เสริม (Ancillary revenue)\n- **เทคโนโลยี:** ADS-B, GNSS/GPS, การยืนยันตัวตนด้วยไบโอเมตริกซ์ (IATA One ID)\n- **ความยั่งยืน:** SAF, CORSIA, เป้าหมาย Net-zero ของ ICAO',
            en: 'The tutoring school’s 2027 GK set falls into five groups. Sort the news you read every day into them:\n\n- **THAI and partners:** executives, fleet plan, new routes, quarterly results, Star Alliance\n- **Aviation bodies:** ICAO, IATA, CAAT, FAA, EASA and who does what\n- **Airline economics:** fuel, exchange rates, operating profit, ancillary revenue\n- **Technology:** ADS-B, GNSS/GPS, biometric identity (IATA One ID)\n- **Sustainability:** SAF, CORSIA, ICAO’s net-zero goal',
          },
        },
        {
          kind: 'terms',
          items: [
            { en: 'Operating profit', th: 'กำไรจากการดำเนินงาน', note: { th: 'รายได้ − ค่าใช้จ่ายดำเนินงาน (ก่อนดอกเบี้ยและภาษี)', en: 'Revenue − operating expenses (before interest and tax)' } },
            { en: 'Operating margin', th: 'อัตรากำไรจากการดำเนินงาน', note: { th: 'กำไรจากการดำเนินงาน ÷ รายได้ × 100', en: 'Operating profit ÷ revenue × 100' } },
            { en: 'Ancillary revenue', th: 'รายได้เสริม', note: { th: 'ค่าเลือกที่นั่ง สัมภาระเพิ่ม อาหาร Wi-Fi (ไม่ใช่ภาษีที่เก็บแทนรัฐ)', en: 'Seat selection, extra bags, meals, Wi-Fi (not taxes collected for the state)' } },
            { en: 'Hedging', th: 'การป้องกันความเสี่ยง', note: { th: 'ล็อกราคาน้ำมันหรือค่าเงินล่วงหน้า', en: 'Locking in fuel prices or exchange rates in advance' } },
            { en: 'ADS-B', th: 'ระบบที่เครื่องบินกระจายสัญญาณตำแหน่งของตัวเอง', note: { th: 'Out = ส่ง, In = รับ (ตำแหน่ง ความสูง ความเร็วจาก GNSS)', en: 'Out = broadcasts, In = receives (position, altitude and speed from GNSS)' } },
            { en: 'GNSS', th: 'ระบบนำทางด้วยดาวเทียมทั้งหมด', note: { th: 'GPS (สหรัฐฯ) เป็นระบบหนึ่ง เช่นเดียวกับ Galileo, GLONASS, BeiDou, QZSS', en: 'GPS (USA) is one system, alongside Galileo, GLONASS, BeiDou and QZSS' } },
            { en: 'SAF', th: 'เชื้อเพลิงการบินแบบยั่งยืน (Sustainable Aviation Fuel)' },
            { en: 'CORSIA', th: 'โครงการชดเชยและลดคาร์บอนของ ICAO สำหรับเที่ยวบินระหว่างประเทศ' },
          ],
        },
        {
          kind: 'heading',
          text: { th: 'คิดเลขจากข่าว: ค่าเงินและน้ำมัน', en: 'Maths from the news: currency and fuel' },
        },
        {
          kind: 'text',
          body: {
            th: 'สายการบินไทยมีรายได้ส่วนหนึ่งเป็นบาท แต่จ่ายค่าเช่าเครื่องบิน ค่าน้ำมัน และค่าซ่อมบำรุงเป็น **USD** เมื่อบาทอ่อน (ตัวเลขบาท/USD สูงขึ้น) ต้นทุนเป็นบาทจะสูงขึ้นทันที\n\nส่วนงบน้ำมันขึ้นกับ **ราคา × ปริมาณ** ถ้าทั้งสองเปลี่ยน ให้ **คูณ** ตัวคูณทั้งสอง ห้ามเอาเปอร์เซ็นต์มาบวกลบกัน ลองเลื่อนดูในรูป',
            en: 'A Thai airline earns partly in baht but pays leases, fuel and maintenance in **USD**. When the baht weakens (more THB per USD), the cost in baht rises at once.\n\nA fuel bill is **price × quantity**. If both change, **multiply** the two factors; never just add the percentages. Try it in the figure.',
          },
        },
        { kind: 'figure', id: 'tut2-costs', caption: { th: 'โหมด USD: ค่าเช่า × อัตราแลกเปลี่ยน · โหมดน้ำมัน: (1 + ราคา%) × (1 + ปริมาณ%)', en: 'USD mode: lease × rate · Fuel mode: (1 + price%) × (1 + quantity%)' } },
        {
          kind: 'example',
          q: {
            th: 'สายการบินต้องจ่ายค่าเช่าเครื่องบิน 3 ล้าน USD ต่อเดือน ถ้าค่าเงินแข็งขึ้นจาก 35 เป็น 33.5 บาท/USD (ไม่มีการป้องกันความเสี่ยง) ค่าเช่าเป็นเงินบาทเปลี่ยนไปอย่างไร',
            en: 'An airline pays a USD 3 million monthly lease. The baht strengthens from 35 to 33.5 THB per USD (no hedging). How does the lease cost in baht change?',
          },
          choices: [
            { th: 'ลดลง 4.5 ล้านบาท', en: 'Falls by THB 4.5 million' },
            { th: 'เพิ่มขึ้น 4.5 ล้านบาท', en: 'Rises by THB 4.5 million' },
            { th: 'ลดลง 1.5 ล้านบาท', en: 'Falls by THB 1.5 million' },
            { th: 'ไม่เปลี่ยน', en: 'Unchanged' },
            { th: 'ไม่มีข้อถูก', en: 'None of the above' },
          ],
          answer: 0,
          steps: [
            { th: 'ก่อน: `3 × 35 = 105` ล้านบาท', en: 'Before: `3 × 35 = 105` million baht.' },
            { th: 'หลัง: `3 × 33.5 = 100.5` ล้านบาท', en: 'After: `3 × 33.5 = 100.5` million baht.' },
            { th: 'ต่างกัน `105 − 100.5 = 4.5` ล้านบาท บาทแข็ง = จ่าย USD ถูกลง ตอบ A', en: 'Difference `105 − 100.5 = 4.5` million baht. A stronger baht makes USD bills cheaper. Answer A.' },
          ],
          calc: { got: () => 3 * 35 - 3 * 33.5, want: 4.5 },
        },
        {
          kind: 'example',
          q: {
            th: 'งบน้ำมันเดือนหนึ่งคือ 200,000 USD เดือนถัดไปราคาน้ำมันสูงขึ้น 15% แต่ใช้น้ำมันน้อยลง 10% งบใหม่เป็นเท่าใด',
            en: 'A monthly fuel budget is USD 200,000. Next month the fuel price rises 15% while fuel burned falls 10%. What is the new budget?',
          },
          choices: ['USD 210,000', 'USD 207,000', 'USD 230,000', 'USD 180,000', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 1,
          steps: [
            { th: 'ราคา × 1.15 และปริมาณ × 0.90 ต้องคูณกัน: `200,000 × 1.15 × 0.90`', en: 'Price × 1.15 and quantity × 0.90 multiply: `200,000 × 1.15 × 0.90`.' },
            { th: '`= 207,000 {USD}` ตอบ B (กับดัก: 15% − 10% = 5% ได้ 210,000 ซึ่งผิด)', en: '`= {USD} 207,000`. Answer B. (Trap: 15% − 10% = 5% gives 210,000, which is wrong.)' },
          ],
          calc: { got: () => 200000 * 1.15 * 0.9, want: 207000 },
        },
        {
          kind: 'example',
          q: {
            th: 'สายการบินมีรายได้ไตรมาสหนึ่ง 48,000 ล้านบาท ค่าใช้จ่ายดำเนินงาน 44,160 ล้านบาท อัตรากำไรจากการดำเนินงานเป็นกี่เปอร์เซ็นต์',
            en: 'An airline has quarterly revenue of THB 48,000 million and operating expenses of THB 44,160 million. What is its operating margin?',
          },
          choices: ['8.0%', '8.7%', '92.0%', '7.2%', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 0,
          steps: [
            { th: 'กำไรจากการดำเนินงาน `= 48,000 − 44,160 = 3,840` ล้านบาท', en: 'Operating profit `= 48,000 − 44,160 = 3,840` million.' },
            { th: 'หารด้วย **รายได้** (ไม่ใช่ค่าใช้จ่าย): `3,840 ÷ 48,000 × 100 = 8%` ตอบ A', en: 'Divide by **revenue** (not expenses): `3,840 ÷ 48,000 × 100 = 8%`. Answer A.' },
          ],
          calc: { got: () => ((48000 - 44160) / 48000) * 100, want: 8 },
        },
        {
          kind: 'check',
          q: { th: 'ข้อใดถูกต้องเกี่ยวกับ GPS และ GNSS', en: 'Which statement about GPS and GNSS is correct?' },
          choices: [
            { th: 'GNSS เป็นระบบหนึ่งของ GPS', en: 'GNSS is one part of GPS' },
            { th: 'GPS เป็นระบบหนึ่งในกลุ่ม GNSS', en: 'GPS is one system within GNSS' },
            { th: 'GPS และ GNSS คือระบบเดียวกันของยุโรป', en: 'GPS and GNSS are the same European system' },
            { th: 'GNSS ใช้เฉพาะในญี่ปุ่น', en: 'GNSS is used only in Japan' },
          ],
          answer: 1,
          why: {
            th: 'GNSS เป็นชื่อเรียกรวมของระบบดาวเทียมนำทาง GPS (สหรัฐฯ) เป็นหนึ่งในนั้น ส่วน QZSS ของญี่ปุ่นก็เป็นอีกระบบ (ข้อสอบปี 2025 ถามชื่อระบบของญี่ปุ่น)',
            en: 'GNSS is the umbrella term for satellite navigation. GPS (USA) is one system in it; Japan’s QZSS is another (the 2025 paper asked for Japan’s system).',
          },
        },
        {
          kind: 'check',
          q: { th: 'ICAO ใช้โครงการใดชดเชยและลดการปล่อยคาร์บอนของเที่ยวบินระหว่างประเทศ', en: 'Which ICAO scheme offsets and reduces carbon emissions from international flights?' },
          choices: ['ADS-B', 'One ID', 'CORSIA', 'RNP'],
          answer: 2,
          why: {
            th: 'CORSIA = Carbon Offsetting and Reduction Scheme for International Aviation ส่วน One ID คือการยืนยันตัวตนผู้โดยสาร และ ADS-B คือการติดตามตำแหน่งเครื่องบิน',
            en: 'CORSIA = Carbon Offsetting and Reduction Scheme for International Aviation. One ID is passenger identity; ADS-B is aircraft surveillance.',
          },
        },
        {
          kind: 'asof',
          asOf: RESEARCHED_AT,
          body: {
            th: 'ชุดฝึกของสถาบันติวถามเรื่อง: การแต่งตั้ง CEO คนใหม่ของการบินไทย, แผนลดแบบเครื่องบินให้เหลือ 4 แบบ (THAI Talk ก.ย. 2026), ผลประกอบการไตรมาส 3/2026 ที่ค่าน้ำมันเป็นต้นทุนหลักที่เพิ่มขึ้น และการรับ A321neo ลำแรก (HS-TOA)\n\n**ผลค้นข่าวล่าสุด:** CEO คนใหม่คือ **วรางคณา ลือโรจน์วงศ์ (Varangkana Luerojvong)** CEO หญิงคนแรกของการบินไทย บอร์ดเห็นชอบ 25 ธ.ค. 2026 เริ่มงานต้นปี 2027 (ข่าวไทยส่วนใหญ่ระบุ 1 ม.ค. 2027 ส่วนชุดฝึกระบุ 1 ก.พ. 2027 ซึ่งตรงกับวันหลังสิ้นวาระเดิมของ CEO คนก่อน) แทนชาย เอี่ยมศิริ ที่ถูกให้พ้นตำแหน่ง 2 ต.ค. 2026 ตรวจวันที่ทางการจากประกาศของการบินไทยหรือ SET อีกครั้งก่อนสอบ',
            en: 'The tutor set asks about: THAI’s new CEO appointment, the plan to cut the fleet to four aircraft types (THAI Talk, Sept 2026), Q3 2026 results where jet fuel was the main cost driver, and the first A321neo (HS-TOA).\n\n**Latest news check:** the new CEO is **Varangkana Luerojvong**, THAI’s first female CEO, approved by the board on 25 Dec 2026 and starting in early 2027. Most Thai reports say 1 Jan 2027; the tutor set says 1 Feb 2027, the day after the previous CEO’s original term would have ended. She replaces Chai Eamsiri, who was removed on 2 Oct 2026. Check the official date in THAI’s or the SET’s announcement before the exam.',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'ผู้สอบผ่านปี 2012 เล่าว่าฟังสรุปข่าวทุกวัน **3–4 เดือนก่อนสอบ** ทำแบบนี้: จดข่าววันละ 3 บรรทัด แยกตาม 5 กลุ่มข้างบน และ **จดคำภาษาอังกฤษของชื่อหน่วยงาน/เทคโนโลยีด้วย** เพราะข้อสอบเป็นภาษาอังกฤษ',
            en: 'A 2012 candidate who passed listened to a news summary every day for **3–4 months** before the exam. Do this: note three lines of news a day under the five groups above, and **write down the English names of bodies and technologies**, because the paper is in English.',
          },
        },
        { kind: 'see', to: 'tang/gk/current-affairs', label: { th: 'ต่อด้วย: ข่าวและเศรษฐกิจใน Tang (วิกฤตต้มยำกุ้ง ฯลฯ)', en: 'Next: current affairs in Tang (the 1997 crisis and more)' } },
      ],
    },

    // ─── 2. Royal aircraft names ────────────────────────────────────────────
    {
      id: 'royal-aircraft-names',
      title: { th: 'นามพระราชทานเครื่องบินการบินไทย', en: 'THAI’s royal aircraft names' },
      summary: {
        th: 'เครื่องบินการบินไทยแต่ละลำมีนามพระราชทาน (ส่วนใหญ่เป็นชื่อเมือง/อำเภอ) ต้องจำพร้อมรุ่นและทะเบียน และใช้อักษรในทะเบียนช่วยเดารุ่น',
        en: 'Each THAI aircraft carries a royal-bestowed name (mostly towns and districts). Learn names together with type and registration, and use the registration letters to tell the type.',
      },
      minutes: 12,
      weight: { th: 'ความรู้องค์กร: 1–3 ข้อ', en: 'Company knowledge: 1–3 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การบินไทยได้รับพระราชทานนามสำหรับเครื่องบิน และ **นามหนึ่งอาจถูกนำกลับมาใช้กับเครื่องลำใหม่** เช่น “บวรรังษี” เคยอยู่บน Boeing 747-400 (HS-TGO) และปัจจุบันอยู่บน Airbus A321neo (HS-TOA) ข้อสอบจึงมักถามนามคู่กับรุ่นหรือทะเบียน ไม่ใช่นามอย่างเดียว\n\nเคล็ดลับ: ทะเบียนไทยขึ้นต้น **HS-** และ **อักษรตัวที่ 4** บอกรุ่นได้ เช่น HS-T**H**x = A350-900, HS-T**Q**x = 787-8, HS-T**W**x = 787-9',
            en: 'THAI’s aircraft carry royal-bestowed names, and **a name can be reused on a newer aircraft**. “Bowonrangsi” was on a Boeing 747-400 (HS-TGO) and is now on an Airbus A321neo (HS-TOA). So questions pair a name with a type or registration, not the name alone.\n\nTrick: Thai registrations start **HS-**, and the **fourth letter** gives the type away: HS-T**H**x = A350-900, HS-T**Q**x = 787-8, HS-T**W**x = 787-9.',
          },
        },
        { kind: 'figure', id: 'tut2-names', caption: { th: 'โหมดดูทีละรุ่นวนแสดงนามทุกลำ โหมดทายรุ่นสุ่มนามมาให้เลือกรุ่น', en: 'Learn mode cycles through every name for a type; Quiz mode shows a name and asks for the type.' } },
        {
          kind: 'table',
          caption: { th: 'ลำแรกของแต่ละรุ่นที่มักออกสอบ', en: 'First aircraft of each type (often asked)' },
          head: [{ th: 'รุ่น', en: 'Type' }, { th: 'นาม', en: 'Name' }, { th: 'ทะเบียน', en: 'Registration' }],
          rows: [
            ['A350-900', { th: 'วิเชียรบุรี (Wichian Buri)', en: 'Wichian Buri' }, 'HS-THB'],
            ['787-8', { th: 'องครักษ์ (Ongkharak)', en: 'Ongkharak' }, 'HS-TQA'],
            ['787-9', { th: 'พัฒนานิคม (Phatthana Nikhom)', en: 'Phatthana Nikhom' }, 'HS-TWA'],
            ['A321neo', { th: 'บวรรังษี (Bowonrangsi)', en: 'Bowonrangsi' }, 'HS-TOA'],
          ],
        },
        {
          kind: 'table',
          caption: { th: 'อักษรทะเบียนกับรุ่น (รวมเครื่องที่ปลดระวางแล้ว)', en: 'Registration letters and type (including retired types)' },
          head: [{ th: 'ทะเบียน', en: 'Registration' }, { th: 'รุ่น', en: 'Type' }, { th: 'สถานะ', en: 'Status' }],
          rows: [
            ['HS-TO…', 'Airbus A321neo', { th: 'ใช้งาน', en: 'In service' }],
            ['HS-TH…', 'Airbus A350-900', { th: 'ใช้งาน', en: 'In service' }],
            ['HS-TK… / HS-TT…', 'Boeing 777-300ER', { th: 'ใช้งาน', en: 'In service' }],
            ['HS-TJ…', 'Boeing 777-200 / -200ER', { th: '-200ER ยังใช้งาน', en: '-200ER still in service' }],
            ['HS-TQ…', 'Boeing 787-8', { th: 'ใช้งาน', en: 'In service' }],
            ['HS-TW…', 'Boeing 787-9', { th: 'ใช้งาน', en: 'In service' }],
            ['HS-TG…', 'Boeing 747-400', { th: 'ปลดระวาง', en: 'Retired' }],
            ['HS-TU…', 'Airbus A380-800', { th: 'ปลดระวาง', en: 'Retired' }],
            ['HS-TN… / HS-TL…', 'Airbus A340-600 / -500', { th: 'ปลดระวาง', en: 'Retired' }],
          ],
        },
        {
          kind: 'asof',
          asOf: '8 Dec 2026',
          body: {
            th: 'ตามเอกสารของสถาบันติว ฝูงบินโดยสารมี A320-200, A321neo, A330-300, A350-900, 777-200ER, 777-300ER, 787-8 และ 787-9 · HS-TQA (องครักษ์) อยู่ในสถานะพักการใช้งาน (Parked) · A321neo ลำแรก HS-TOA เริ่มบินผู้โดยสาร TG413 กรุงเทพฯ–สิงคโปร์ 22 ม.ค. 2026 ผังที่นั่ง Royal Silk 16 + Economy 159 = 175 ที่นั่ง',
            en: 'Per the tutor sheet, the passenger fleet is A320-200, A321neo, A330-300, A350-900, 777-200ER, 777-300ER, 787-8 and 787-9 · HS-TQA (Ongkharak) is parked · The first A321neo, HS-TOA, flew its first passenger service TG413 Bangkok–Singapore on 22 Jan 2026 with 16 Royal Silk + 159 Economy = 175 seats.',
          },
        },
        {
          kind: 'example',
          q: {
            th: 'เที่ยวบิน A321neo หนึ่งมีผู้โดยสารชั้น Royal Silk 14 คน (ผัง 16 + 159 ที่นั่ง) อัตราการใช้ที่นั่งชั้น Royal Silk เป็นเท่าใด',
            en: 'An A321neo flight carries 14 Royal Silk passengers (layout 16 + 159 seats). What is the Royal Silk seat load factor?',
          },
          choices: ['8.0%', '87.5%', '92.3%', '14.0%', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 1,
          steps: [
            { th: 'ถามเฉพาะชั้น Royal Silk ต้องหารด้วยความจุชั้นนั้น (16) ไม่ใช่ทั้งลำ (175)', en: 'The question is about Royal Silk only, so divide by that cabin’s capacity (16), not the whole aircraft (175).' },
            { th: '`14 ÷ 16 × 100 = 87.5%` ตอบ B (8.0% คือ 14 ÷ 175 ซึ่งเป็นกับดัก)', en: '`14 ÷ 16 × 100 = 87.5%`. Answer B. (8.0% is 14 ÷ 175, the trap.)' },
          ],
          calc: { got: () => (14 / 16) * 100, want: 87.5 },
        },
        {
          kind: 'check',
          q: { th: 'เครื่องบินทะเบียน HS-TWB เป็นรุ่นใด', en: 'Which type is registration HS-TWB?' },
          choices: ['Airbus A350-900', 'Boeing 787-8', 'Boeing 787-9', 'Boeing 777-300ER'],
          answer: 2,
          why: { th: 'HS-TW… คือ 787-9 (HS-TWB = พรหมบุรี ลำที่สองของรุ่น)', en: 'HS-TW… is the 787-9 (HS-TWB = Phrom Buri, the type’s second aircraft).' },
        },
        {
          kind: 'check',
          q: { th: 'นามใดเคยอยู่บน Boeing 747-400 และปัจจุบันอยู่บน Airbus A321neo', en: 'Which name was on a Boeing 747-400 and is now on an Airbus A321neo?' },
          choices: [
            { th: 'วิเชียรบุรี', en: 'Wichian Buri' },
            { th: 'บวรรังษี', en: 'Bowonrangsi' },
            { th: 'องครักษ์', en: 'Ongkharak' },
            { th: 'นครปฐม', en: 'Nakhon Pathom' },
          ],
          answer: 1,
          why: {
            th: 'บวรรังษี: 747-400 HS-TGO → A321neo HS-TOA ส่วน เทพประสิทธิ์ ก็ย้ายจาก 747-400 (HS-TGP) มา A321neo (HS-TOB) เช่นกัน',
            en: 'Bowonrangsi: 747-400 HS-TGO → A321neo HS-TOA. Thepprasit also moved from a 747-400 (HS-TGP) to an A321neo (HS-TOB).',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'อย่าพยายามจำทั้ง 40 นามในวันเดียว จำ **ลำแรกของแต่ละรุ่น 4 ลำ** + **อักษรทะเบียน 6 รุ่น** ก่อน ที่เหลือเล่นโหมดทายรุ่นวันละ 5 นาที',
            en: 'Don’t try to learn all 40 names in one go. Learn the **four “first of type” aircraft** and the **six registration letters** first, then play Quiz mode for five minutes a day.',
          },
        },
        { kind: 'see', to: 'tutor/about-tg/history', label: { th: 'ต่อด้วย: ประวัติการบินไทย', en: 'Next: THAI’s history' } },
      ],
    },

    // ─── 3. Vocabulary ────────────────────────────────────────────────────
    {
      id: 'vocabulary',
      title: { th: 'คำศัพท์บรรยากาศและอากาศพลศาสตร์', en: 'Atmosphere and aerodynamics terms' },
      summary: {
        th: 'ศัพท์ที่ข้อสอบชอบถามนิยาม: Lapse rate, Dew point, Density altitude, Mach number, Adiabatic ฯลฯ พร้อมรูปอากาศยกตัวจนเกิดเมฆ',
        en: 'Terms the paper likes to define: lapse rate, dew point, density altitude, Mach number, adiabatic and more, with a figure of rising air forming cloud.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ศัพท์กลุ่มนี้มาเป็นคู่: ถ้าเข้าใจภาพเดียว (อากาศที่ลอยขึ้น) จะตอบได้หลายข้อ อากาศที่ยกตัวจะขยายตัวและ **เย็นลงโดยไม่แลกความร้อนกับรอบข้าง** เรียกว่ากระบวนการ **Adiabatic** อากาศแห้งเย็นลงราว **3 °C ต่อ 1,000 ft** ส่วนจุดน้ำค้างลดลงเพียงราว 0.5 °C ต่อ 1,000 ft เมื่อสองค่ามาเจอกัน อากาศอิ่มตัว ไอน้ำควบแน่นเป็น **ฐานเมฆ**\n\nบรรยากาศมาตรฐาน (ISA) ที่ระดับน้ำทะเล: 15 °C, 1013.25 hPa และอุณหภูมิลดลง 2 °C ต่อ 1,000 ft (ถึงราว 36,000 ft)',
            en: 'These terms come in pairs: understand one picture (rising air) and you can answer several questions. Rising air expands and **cools without exchanging heat with its surroundings**: an **adiabatic** process. Dry air cools about **3 °C per 1,000 ft**, while the dew point falls only about 0.5 °C per 1,000 ft. Where they meet, the air saturates and water vapour condenses: the **cloud base**.\n\nISA at sea level: 15 °C, 1013.25 hPa, with temperature falling 2 °C per 1,000 ft (up to about 36,000 ft).',
          },
        },
        { kind: 'figure', id: 'tut2-lapse', params: { temp: 30, dew: 20 }, caption: { th: 'ลองให้ `T` กับ `T_d` ใกล้กัน: ฐานเมฆต่ำลง (ชื้นมาก) ห่างกัน: ฐานเมฆสูง', en: 'Bring `T` and `T_d` together: the cloud base drops (humid air). Spread them: the base rises.' } },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'Thermodynamics', en: 'Thermodynamics' }, back: { th: 'วิชาว่าด้วยอุณหภูมิ พลังงานภายใน ความร้อนและงาน', en: 'The study of temperature, internal energy, heat and work' } },
            { front: { th: 'Adiabatic process', en: 'Adiabatic process' }, back: { th: 'กระบวนการที่ไม่มีความร้อนเข้าออกระบบ (อุณหภูมิเปลี่ยนจากการขยาย/อัดตัว)', en: 'No heat flows in or out; temperature changes from expansion or compression' } },
            { front: { th: 'Isentropic process', en: 'Isentropic process' }, back: { th: 'Adiabatic และย้อนกลับได้ เอนโทรปีคงที่', en: 'Adiabatic and reversible: entropy stays constant' } },
            { front: { th: 'Lapse rate', en: 'Lapse rate' }, back: { th: 'อัตราที่อุณหภูมิลดลงเมื่อสูงขึ้น (ISA 2 °C/1,000 ft)', en: 'Rate temperature falls with height (ISA 2 °C per 1,000 ft)' } },
            { front: { th: 'Dew point', en: 'Dew point' }, back: { th: 'อุณหภูมิที่ต้องเย็นลงถึงจึงอิ่มตัวและควบแน่น ต่ำกว่าหรือเท่ากับอุณหภูมิอากาศเสมอ', en: 'Temperature air must cool to for saturation; always at or below air temperature' } },
            { front: { th: 'Troposphere', en: 'Troposphere' }, back: { th: 'ชั้นล่างสุด มีลมฟ้าอากาศ อุณหภูมิลดตามความสูง', en: 'Lowest layer, where weather happens; temperature falls with height' } },
            { front: { th: 'Tropopause', en: 'Tropopause' }, back: { th: 'รอยต่อ Troposphere กับ Stratosphere อุณหภูมิหยุดลด', en: 'Boundary between troposphere and stratosphere; temperature stops falling' } },
            { front: { th: 'Stratosphere', en: 'Stratosphere' }, back: { th: 'อุณหภูมิเพิ่มตามความสูงเพราะโอโซนดูดกลืน UV', en: 'Temperature rises with height because ozone absorbs UV' } },
            { front: { th: 'Static pressure', en: 'Static pressure' }, back: { th: 'ความดันของอากาศนิ่งที่ดันตั้งฉากกับผิว (ใช้กับ Altimeter)', en: 'Pressure of still air acting at right angles to a surface (used by the altimeter)' } },
            { front: { th: 'Dynamic pressure', en: 'Dynamic pressure' }, back: { th: '½ρv² ความดันจากการเคลื่อนที่ (Pitot − Static = ความเร็ว)', en: '½ρv², pressure from motion (pitot − static gives airspeed)' } },
            { front: { th: 'Mach number', en: 'Mach number' }, back: { th: 'ความเร็วจริง (TAS) ÷ ความเร็วเสียงในอากาศรอบตัว', en: 'True airspeed ÷ local speed of sound' } },
            { front: { th: 'Density altitude', en: 'Density altitude' }, back: { th: 'ความสูงใน ISA ที่มีความหนาแน่นเท่าอากาศจริง วันร้อน = สูงขึ้น = สมรรถนะแย่ลง', en: 'ISA height with the same density as the actual air; hot day = higher = worse performance' } },
            { front: { th: 'Virtual temperature', en: 'Virtual temperature' }, back: { th: 'อุณหภูมิที่อากาศแห้งต้องมีเพื่อหนาแน่นเท่าอากาศชื้นที่ความดันเดียวกัน', en: 'Temperature dry air would need to match the density of moist air at the same pressure' } },
            { front: { th: 'Hydrostatics', en: 'Hydrostatics' }, back: { th: 'การศึกษาของไหลที่อยู่นิ่ง (ความดันเพิ่มตามความลึก)', en: 'Study of fluids at rest (pressure grows with depth)' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'อุณหภูมิที่พื้น 28 °C จุดน้ำค้าง 18 °C ฐานเมฆคิวมูลัสโดยประมาณอยู่ที่ความสูงเท่าใด',
            en: 'Surface temperature is 28 °C and dew point 18 °C. Roughly how high is the cumulus cloud base?',
          },
          choices: ['2,500 ft', '4,000 ft', '5,000 ft', '10,000 ft', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 1,
          steps: [
            { th: 'ผลต่าง (Spread) `= 28 − 18 = 10 °C`', en: 'Spread `= 28 − 18 = 10 °C`.' },
            { th: 'ทั้งสองค่าวิ่งเข้าหากันราว 2.5 °C ต่อ 1,000 ft (3 − 0.5)', en: 'They close in at about 2.5 °C per 1,000 ft (3 − 0.5).' },
            { th: '`10 ÷ 2.5 × 1,000 = 4,000 ft` ตอบ B', en: '`10 ÷ 2.5 × 1,000 = 4,000 ft`. Answer B.' },
          ],
          calc: { got: () => ((28 - 18) / 2.5) * 1000, want: 4000 },
        },
        {
          kind: 'example',
          q: {
            th: 'ที่ FL200 อุณหภูมิตาม ISA เป็นเท่าใด ถ้าวัดได้จริง −31 °C อากาศเย็นกว่า ISA กี่องศา',
            en: 'What is the ISA temperature at FL200? If the actual temperature is −31 °C, how much colder than ISA is it?',
          },
          steps: [
            { th: 'FL200 = 20,000 ft ลดลง `2 × 20 = 40 °C` จาก 15 °C → ISA `= −25 °C`', en: 'FL200 = 20,000 ft. It falls `2 × 20 = 40 °C` from 15 °C → ISA `= −25 °C`.' },
            { th: 'จริง −31 °C จึงเย็นกว่า ISA `6 °C` (เขียนว่า ISA −6)', en: 'Actual −31 °C is `6 °C` colder (written ISA −6).' },
          ],
          calc: { got: () => 15 - 2 * 20 - -31, want: 6 },
        },
        {
          kind: 'check',
          q: {
            th: 'เครื่องบินบินด้วย TAS 480 kt ในอากาศที่ความเร็วเสียง 600 kt (ภาคพื้นมีลมส่ง GS 520 kt) Mach number เป็นเท่าใด',
            en: 'An aircraft flies at 480 kt TAS where the speed of sound is 600 kt (a tailwind gives 520 kt groundspeed). What is its Mach number?',
          },
          choices: ['0.80', '0.87', '0.92', '1.25'],
          answer: 0,
          why: {
            th: 'Mach ใช้ **TAS** เทียบกับอากาศรอบตัว ไม่ใช่ GS: `480 ÷ 600 = 0.80` (0.87 คือใช้ GS ผิด)',
            en: 'Mach uses **TAS** relative to the surrounding air, not groundspeed: `480 ÷ 600 = 0.80`. (0.87 wrongly uses groundspeed.)',
          },
          calc: { got: () => 480 / 600, want: 0.8 },
        },
        {
          kind: 'check',
          q: { th: 'วันร้อนและความชื้นสูง Density altitude เปลี่ยนอย่างไร และส่งผลต่อการบินขึ้นอย่างไร', en: 'On a hot, humid day, what happens to density altitude and to take-off performance?' },
          choices: [
            { th: 'ลดลง บินขึ้นได้ระยะสั้นลง', en: 'It falls; take-off run gets shorter' },
            { th: 'สูงขึ้น ต้องใช้ระยะวิ่งขึ้นยาวขึ้น', en: 'It rises; a longer take-off run is needed' },
            { th: 'ไม่เปลี่ยน', en: 'No change' },
            { th: 'สูงขึ้น แต่ระยะวิ่งขึ้นสั้นลง', en: 'It rises, but the take-off run gets shorter' },
          ],
          answer: 1,
          why: {
            th: 'อากาศร้อนและชื้นเบาบางลง (ไอน้ำเบากว่าอากาศแห้ง) เครื่องบินจึง “รู้สึก” เหมือนอยู่สูงขึ้น: แรงยกและแรงขับลดลง ต้องวิ่งไกลขึ้น',
            en: 'Hot, humid air is thinner (water vapour is lighter than dry air), so the aircraft performs as if it were higher: less lift and thrust, a longer take-off run.',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'ข้อสอบชอบถาม “Dew point สูงกว่าอุณหภูมิอากาศได้ไหม” คำตอบ: **ไม่ได้** เท่ากันได้ (อากาศอิ่มตัว เกิดหมอก/เมฆ) แต่ไม่เคยสูงกว่า',
            en: 'A favourite: “Can the dew point be higher than the air temperature?” **No.** It can equal it (saturated air, fog or cloud) but never exceed it.',
          },
        },
        { kind: 'see', to: 'tang/gk/weather', label: { th: 'ต่อด้วย: ชั้นบรรยากาศและสภาพอากาศ', en: 'Next: atmosphere and weather' } },
      ],
    },

    // ─── 4. Air law and the CAAT ────────────────────────────────────────────
    {
      id: 'air-law-caat',
      title: { th: 'กฎหมายการบินและหน่วยงาน (CAAT, ICAO, AOT…)', en: 'Air law and the bodies (CAAT, ICAO, AOT…)' },
      summary: {
        th: 'ใครกำกับดูแล ใครให้บริการ: ICAO ออกมาตรฐาน CAAT บังคับใช้ในไทย AEROTHAI ควบคุมจราจรทางอากาศ AOT บริหารสนามบิน และสาระสำคัญของ พ.ร.บ.การเดินอากาศและใบสำคัญแพทย์',
        en: 'Who regulates and who provides: ICAO sets standards, CAAT enforces them in Thailand, AEROTHAI runs air traffic control, AOT runs airports; plus the essentials of the Air Navigation Act and medical certificates.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การบินพลเรือนระหว่างประเทศตั้งอยู่บน **อนุสัญญาชิคาโก (Chicago Convention) ปี 1944** ซึ่งก่อตั้ง **ICAO** หน่วยงานของสหประชาชาติ สำนักงานใหญ่ที่ Montreal ICAO ออกมาตรฐานในรูป **Annex** (เช่น Annex 1 ใบอนุญาตบุคลากร) แต่ละประเทศนำไปออกเป็นกฎหมายของตัวเอง\n\nในไทย กฎหมายหลักคือ **พระราชบัญญัติการเดินอากาศ พ.ศ. 2497** (แก้ไขเพิ่มเติมหลายครั้ง) และผู้กำกับดูแลคือ **สำนักงานการบินพลเรือนแห่งประเทศไทย (CAAT)** ที่ตั้งขึ้นในปี 2558 (2015) แทนกรมการบินพลเรือนเดิม หลัง ICAO พบข้อบกพร่องด้านความปลอดภัยที่มีนัยสำคัญ (SSC) ในปี 2015 ซึ่งไทยแก้ไขจนปลดได้ในปี 2017',
            en: 'International civil aviation rests on the **Chicago Convention (1944)**, which created **ICAO**, the UN agency headquartered in Montreal. ICAO issues standards as **Annexes** (Annex 1 covers personnel licensing), and each state turns them into its own law.\n\nIn Thailand the main law is the **Air Navigation Act B.E. 2497 (1954)**, amended many times, and the regulator is the **Civil Aviation Authority of Thailand (CAAT)**, set up in 2015 to replace the old Department of Civil Aviation after ICAO raised a Significant Safety Concern (SSC) in 2015, which Thailand resolved in 2017.',
          },
        },
        { kind: 'figure', id: 'tut2-orgs', caption: { th: 'แตะชื่อหน่วยงานเพื่อดูหน้าที่ เส้นประ = ใครกำกับใคร/ใครเกี่ยวกับใคร', en: 'Tap a body to see its role. Dashed lines show who oversees or works with whom.' } },
        {
          kind: 'table',
          caption: { th: 'ใบอนุญาตนักบินและใบสำคัญแพทย์ (หลักการตาม ICAO Annex 1)', en: 'Pilot licences and medical classes (ICAO Annex 1 principles)' },
          head: [{ th: 'ใบอนุญาต', en: 'Licence' }, { th: 'ทำอะไรได้', en: 'Allows' }, { th: 'ใบสำคัญแพทย์', en: 'Medical' }],
          rows: [
            [{ th: 'Student pilot', en: 'Student pilot' }, { th: 'ฝึกบินภายใต้ครูการบิน', en: 'Training flights under an instructor' }, { th: 'Class 2 (นักเรียนนักบินสายการบินมักต้องผ่าน Class 1 ตั้งแต่แรก)', en: 'Class 2 (airline cadets usually need Class 1 from the start)' }],
            ['PPL', { th: 'บินส่วนตัว ไม่รับค่าจ้าง', en: 'Private flying, no pay' }, 'Class 2'],
            ['CPL', { th: 'บินรับค่าจ้าง', en: 'Flying for pay' }, 'Class 1'],
            ['MPL', { th: 'ฝึกตรงเป็น First Officer สายการบิน (หลายนักบิน)', en: 'Trained straight for airline first officer (multi-crew)' }, 'Class 1'],
            ['ATPL', { th: 'เป็นกัปตันเครื่องบินพาณิชย์หลายนักบิน', en: 'Captain of multi-crew airliners' }, 'Class 1'],
            [{ th: 'ผู้ควบคุมจราจรทางอากาศ', en: 'Air traffic controller' }, { th: 'ควบคุมจราจรทางอากาศ', en: 'Air traffic control' }, 'Class 3'],
          ],
        },
        {
          kind: 'list',
          title: { th: 'ใบสำคัญแพทย์ชั้น 1 ตามประกาศ CAAT (สรุปประเด็น)', en: 'CAAT Class 1 medical: key points (summary)' },
          items: [
            { th: 'ตรวจคลื่นไฟฟ้าหัวใจ 12 ลีด (Resting ECG) ครั้งแรก แล้วทุกปีจนอายุ 60 หลังจากนั้นทุก 6 เดือน', en: '12-lead resting ECG at the first exam, then yearly until 60, then every 6 months' },
            { th: 'ความดันโลหิตตั้งแต่ 160/95 mmHg ขึ้นไป ถือว่าไม่ผ่าน ไม่ว่ากำลังรักษาอยู่หรือไม่', en: 'Blood pressure of 160/95 mmHg or more is unfit, treated or not' },
            { th: 'ตรวจตาอย่างละเอียดครั้งแรก แล้วทุก 5 ปีจนอายุ 40 หลังจากนั้นทุก 2 ปี', en: 'Full eye exam at the first assessment, then every 5 years until 40, then every 2 years' },
            { th: 'ตรวจการได้ยิน การเห็นสี X-ray ปอด เลือด ปัสสาวะ และสารออกฤทธิ์ต่อจิตประสาท', en: 'Hearing, colour vision, chest X-ray, blood, urine and psychoactive-substance tests' },
          ],
        },
        {
          kind: 'asof',
          asOf: '2026',
          body: {
            th: 'อายุใบสำคัญแพทย์และรายละเอียดการตรวจเปลี่ยนได้ตามประกาศ CAAT ฉบับล่าสุด ตรวจที่เว็บไซต์ CAAT ก่อนนัดตรวจร่างกายจริง (ดูวิธีเตรียมตัวตรวจร่างกายในแท็บ Interview › เวชศาสตร์การบิน)',
            en: 'Validity periods and exam details follow the latest CAAT announcement. Check the CAAT website before booking a real medical (see Interview › Aviation medicine for how to prepare).',
          },
        },
        {
          kind: 'example',
          q: {
            th: 'ข้อใดคือหน่วยงานที่ออกใบรับรองผู้ดำเนินการเดินอากาศ (AOC) ให้การบินไทย',
            en: 'Which body issues THAI’s Air Operator Certificate (AOC)?',
          },
          choices: ['ICAO', 'IATA', 'CAAT', 'AOT', 'AEROTHAI'],
          answer: 2,
          steps: [
            { th: 'AOC คือใบอนุญาตให้ทำการบินพาณิชย์ ออกโดยผู้กำกับดูแลของประเทศที่สายการบินจดทะเบียน', en: 'An AOC permits commercial air transport and is issued by the regulator of the airline’s home state.' },
            { th: 'ในไทยคือ CAAT ส่วน ICAO ออกมาตรฐาน ไม่ได้ออกใบอนุญาตให้สายการบิน ตอบ C', en: 'In Thailand that is the CAAT. ICAO writes standards but licenses no airline. Answer C.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'หน่วยงานใดให้บริการควบคุมจราจรทางอากาศในประเทศไทย', en: 'Who provides air traffic control in Thailand?' },
          choices: ['AOT', 'AEROTHAI', 'CAAT', { th: 'กรมท่าอากาศยาน', en: 'Department of Airports' }],
          answer: 1,
          why: {
            th: 'บริษัท วิทยุการบินแห่งประเทศไทย (AEROTHAI) ให้บริการ ATC ส่วน AOT บริหารสนามบินหลัก และ CAAT เป็นผู้กำกับดูแล',
            en: 'Aeronautical Radio of Thailand (AEROTHAI) provides ATC. AOT runs the main airports; CAAT regulates.',
          },
        },
        {
          kind: 'check',
          q: { th: 'สำนักงานใหญ่ของ ICAO อยู่ที่เมืองใด', en: 'Where is ICAO headquartered?' },
          choices: ['Geneva', 'Montreal', 'Chicago', 'New York'],
          answer: 1,
          why: {
            th: 'ICAO ตั้งอยู่ที่ Montreal ประเทศแคนาดา ส่วน Chicago คือเมืองที่ลงนามอนุสัญญาปี 1944 และ IATA ก็มีสำนักงานหลักที่ Montreal กับ Geneva',
            en: 'ICAO is in Montreal, Canada. Chicago is where the 1944 convention was signed; IATA has head offices in Montreal and Geneva.',
          },
        },
        {
          kind: 'tip',
          body: {
            th: 'จำง่าย ๆ: **ICAO = กฎของโลก (รัฐบาล)** · **IATA = สมาคมของสายการบิน (ธุรกิจ)** · **CAAT = ตำรวจการบินของไทย** · **AEROTHAI = หอบังคับการบิน** · **AOT = เจ้าของสนามบินใหญ่**',
            en: 'Easy memory: **ICAO = world rules (governments)** · **IATA = airlines’ club (business)** · **CAAT = Thailand’s aviation police** · **AEROTHAI = the control tower** · **AOT = owner of the big airports**.',
          },
        },
        { kind: 'see', to: 'tutor/aviation/airspace', label: { th: 'ต่อด้วย: ประเภทห้วงอากาศ', en: 'Next: airspace classes' } },
      ],
    },

    // ─── 5. SPTG 2014 topics ─────────────────────────────────────────────
    {
      id: 'sptg-2014',
      title: { th: 'หัวข้อจากข้อสอบ Basic Knowledge ปี 2014', en: 'Topics from the 2014 Basic Knowledge paper' },
      summary: {
        th: 'ข้อสอบปี 2014 เริ่มด้วยคำถามนิยามส่วนประกอบเครื่องบินง่าย ๆ แล้วต่อด้วยข่าว คณิต และฟิสิกส์ ม.ปลาย บทนี้ทวนส่วนที่ยังออกซ้ำได้',
        en: 'The 2014 paper opened with simple “what does this part do” questions, then news, maths and high-school physics. This lesson reviews what can still come up.',
      },
      minutes: 12,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'จากข้อสอบที่ผู้สอบจดไว้ ข้อแรก ๆ ถามหน้าที่ของ **Rudder, Wing, Flap, Engine, Aileron, Fuselage** ซึ่งเป็นคะแนนฟรีถ้าตอบเป็นภาษาอังกฤษคล่อง ตามด้วยความรู้บริการของการบินไทย ข่าวปีนั้น (เปลี่ยนทุกปี ไม่ต้องจำ) แล้วจึงเป็นคณิต (ค่าเฉลี่ย ความน่าจะเป็น พาราโบลา ตรีโกณ) และฟิสิกส์ (แรงลัพธ์ ความต้านทาน การหักเห โปรเจกไทล์)',
            en: 'From the candidate’s notes, the first questions asked what the **rudder, wing, flap, engine, aileron and fuselage** do: free marks if you can answer fluently in English. Then THAI services, that year’s news (changes every year, no need to memorise), and finally maths (mean, probability, parabolas, trig) and physics (resultant force, resistance, refraction, projectiles).',
          },
        },
        { kind: 'figure', id: 'tut2-controls', caption: { th: 'เลือกพื้นบังคับ แล้วดูว่าเครื่องหมุนรอบแกนไหน', en: 'Pick a control surface and watch which axis the aircraft turns about.' } },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'Rudder', en: 'Rudder' }, back: { th: 'หางเสือ: หันหัวซ้าย/ขวา (Yaw) รอบแกนตั้ง', en: 'Yaws the nose left/right about the vertical axis' } },
            { front: { th: 'Aileron', en: 'Aileron' }, back: { th: 'แพนปีกเอียง: เอียงตัวซ้าย/ขวา (Roll) รอบแกนตามยาว', en: 'Rolls the aircraft about the longitudinal axis' } },
            { front: { th: 'Elevator', en: 'Elevator' }, back: { th: 'แพนหางระดับ: ก้ม/เงย (Pitch) รอบแกนขวาง', en: 'Pitches the nose up/down about the lateral axis' } },
            { front: { th: 'Flap', en: 'Flap' }, back: { th: 'เพิ่มแรงยก (และแรงต้าน) ช่วงความเร็วต่ำ ขึ้น-ลงจอด', en: 'Adds lift (and drag) at low speed for take-off and landing' } },
            { front: { th: 'Wing', en: 'Wing' }, back: { th: 'สร้างแรงยก (Lift)', en: 'Produces lift' } },
            { front: { th: 'Engine', en: 'Engine' }, back: { th: 'สร้างแรงขับ (Thrust)', en: 'Produces thrust' } },
            { front: { th: 'Fuselage', en: 'Fuselage' }, back: { th: 'ลำตัวเครื่องบิน รับผู้โดยสาร สินค้า และยึดปีก/หาง', en: 'The aircraft body: carries people and cargo, holds wings and tail' } },
            { front: { th: 'Flight manifest', en: 'Flight manifest' }, back: { th: 'เอกสารรายชื่อผู้โดยสาร/สินค้าของเที่ยวบิน ที่กัปตันดูได้', en: 'The flight’s list of passengers/cargo the captain can check' } },
            { front: { th: 'Smoking on board?', en: 'Smoking on board?' }, back: { th: 'ไม่อนุญาตทุกพื้นที่บนเครื่อง', en: 'Not allowed anywhere on board' } },
            { front: { th: 'Thai blood-alcohol limit (drivers)', en: 'Thai blood-alcohol limit (drivers)' }, back: { th: '50 mg% = 0.05 g% (ผู้ขับขี่ทั่วไป)', en: '50 mg% = 0.05 g% (ordinary drivers)' } },
          ],
        },
        {
          kind: 'example',
          from: '2014-style',
          q: {
            th: 'ข้อมูล 5 ค่ามีค่าเฉลี่ย 12 ต่อมาพบว่าจดค่าหนึ่งผิดจาก 9 แทนที่จะเป็น 14 ค่าเฉลี่ยที่ถูกต้องเป็นเท่าใด',
            en: 'Five values have a mean of 12. One value was recorded as 9 instead of 14. What is the correct mean?',
          },
          choices: ['12', '13', '14', '11', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 1,
          steps: [
            { th: 'ผลรวมเดิม `= 5 × 12 = 60`', en: 'Old total `= 5 × 12 = 60`.' },
            { th: 'แก้ค่า: `60 − 9 + 14 = 65`', en: 'Fix the value: `60 − 9 + 14 = 65`.' },
            { th: 'ค่าเฉลี่ยใหม่ `= 65 ÷ 5 = 13` ตอบ B', en: 'New mean `= 65 ÷ 5 = 13`. Answer B.' },
          ],
          calc: { got: () => (5 * 12 - 9 + 14) / 5, want: 13 },
        },
        {
          kind: 'example',
          q: {
            th: 'แรง 2 แรงขนาด 30 N เท่ากัน ทำมุมกัน 120° แรงลัพธ์มีขนาดเท่าใด',
            en: 'Two equal 30 N forces act at 120° to each other. How large is the resultant?',
          },
          choices: ['60 N', '30 N', '15 N', '52 N', { th: 'ไม่มีข้อถูก', en: 'None of the above' }],
          answer: 1,
          steps: [
            { th: 'แรงเท่ากันสองแรง: `R = 2F cos(θ/2)`', en: 'Two equal forces: `R = 2F cos(θ/2)`.' },
            { th: '`= 2 × 30 × cos 60° = 60 × 0.5 = 30 N` ตอบ B (ที่ 120° แรงลัพธ์เท่ากับแรงเดี่ยวพอดี)', en: '`= 2 × 30 × cos 60° = 60 × 0.5 = 30 N`. Answer B. (At 120° the resultant equals one force.)' },
          ],
          calc: { got: () => 2 * 30 * Math.cos(Math.PI / 3), want: 30, tol: 1e-9 },
        },
        {
          kind: 'check',
          q: { th: 'โยนเหรียญ 4 เหรียญพร้อมกัน ความน่าจะเป็นที่ออกหัวทั้งหมดเป็นเท่าใด', en: 'Four coins are tossed. What is the probability that all show heads?' },
          choices: ['1/4', '1/8', '1/16', '1/32'],
          answer: 2,
          why: { th: 'แต่ละเหรียญ 1/2 อิสระต่อกัน: `(1/2)⁴ = 1/16`', en: 'Each coin is 1/2, independently: `(1/2)⁴ = 1/16`.' },
          calc: { got: () => Math.pow(0.5, 4), want: 1 / 16 },
        },
        {
          kind: 'check',
          q: { th: 'พื้นบังคับใดทำให้เครื่องบินเอียงตัว (Roll)', en: 'Which control surface rolls the aircraft?' },
          choices: ['Rudder', 'Elevator', 'Aileron', 'Flap'],
          answer: 2,
          why: { th: 'Aileron ที่ปลายปีกทั้งสองขยับสวนกัน ทำให้ปีกข้างหนึ่งยกมากกว่า เครื่องจึงเอียง', en: 'The ailerons near the wingtips move opposite ways, so one wing lifts more and the aircraft rolls.' },
        },
        {
          kind: 'tip',
          body: {
            th: 'ข้อข่าวของปี 2014 (MH370, เรือเซวอล, รางวัลออสการ์) จะไม่ออกซ้ำ แต่ **รูปแบบ** จะซ้ำ: ข่าวใหญ่ด้านการบิน/อุบัติเหตุ และข่าวบันเทิง-กีฬาระดับโลกในปีนั้น ให้ใช้วิธีจดข่าวในบทข่าวการบิน',
            en: 'The 2014 news items (MH370, the Sewol ferry, the Oscars) won’t return, but the **pattern** will: the year’s big aviation stories and accidents, plus global entertainment and sports. Use the news-log method from the news lesson.',
          },
        },
        { kind: 'practice', mode: 'instrument-reading', label: { th: 'ฝึกอ่านเครื่องวัดและท่าทางเครื่องบิน', en: 'Practise reading instruments and aircraft attitude' } },
      ],
    },
  ],
};
