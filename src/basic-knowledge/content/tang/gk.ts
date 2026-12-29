import type { Subject } from '../../types';
import { arrival, walk } from '../../figures/gk';
import { RESEARCHED_AT } from '../researched';

// Tang · General & company knowledge. About 40 questions in the real paper:
// Thai Airways and Star Alliance, aviation basics, weather, geography, time,
// aeromedical, navigation, science and current affairs. Written fresh from the
// topic lists in my notes, the AERO MATE quiz and the 2025/2026 papers.

const none = { th: 'ไม่มีข้อถูก', en: 'None of the above' };

export const tangGK: Subject = {
  id: 'gk',
  title: { th: 'ความรู้ทั่วไปและความรู้องค์กร (General Knowledge)', en: 'General & company knowledge' },
  blurb: {
    th: 'ประมาณ 40 ข้อ หลากหลายแต่จับทางได้: การบินไทยและ Star Alliance, ความรู้การบิน, อากาศ, ภูมิศาสตร์, เขตเวลา, เวชศาสตร์การบิน, การนำร่อง, วิทยาศาสตร์ และข่าวรอบตัว',
    en: 'About 40 questions. Broad but predictable: Thai Airways and Star Alliance, aviation basics, weather, geography, time zones, aeromedical, navigation, science and current affairs.',
  },
  color: '#d97706',
  lessons: [
    // ─── 1. Thai Airways & Star Alliance ────────────────────────────────────
    {
      id: 'thai-airways',
      title: { th: 'การบินไทยและ Star Alliance', en: 'Thai Airways and Star Alliance' },
      summary: {
        th: 'ประวัติ รหัส ฐานบิน ฝูงบิน และพันธมิตร: หัวข้อที่ออกทุกปี ข้อมูลที่เปลี่ยนได้ (CEO, ฝูงบิน, สถานะบริษัท) ต้องเช็กก่อนสอบ',
        en: 'History, codes, hub, fleet and alliance: asked every year. The changing facts (CEO, fleet, company status) need a check before the exam.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 6–8 ข้อ', en: '2025 paper: 6–8 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ความรู้องค์กร (Company knowledge) คือส่วนที่ได้คะแนนง่ายที่สุดถ้าจำ เพราะคำถามซ้ำแนวเดิมทุกปี: ก่อตั้งเมื่อไร รหัสอะไร ฐานบินอยู่ไหน เครื่องลำใหญ่สุดคืออะไร อยู่พันธมิตรไหน และใครเป็นผู้บริหาร\n\nเลื่อนปีในรูปข้างล่างเพื่อดูเหตุการณ์สำคัญตามลำดับ',
            en: 'Company knowledge is the easiest score if you memorise it, because the questions repeat every year: when it was founded, its codes, where the hub is, the largest aircraft, which alliance, and who runs it.\n\nDrag the year in the figure below to walk through the milestones.',
          },
        },
        { kind: 'figure', id: 'gk-tg-timeline' },
        {
          kind: 'terms',
          items: [
            { en: 'IATA code: TG', th: 'รหัสสายการบิน 2 ตัวอักษร (ใช้บนตั๋ว เช่น TG 910)' },
            { en: 'ICAO code: THA', th: 'รหัส 3 ตัวอักษร ใช้ในแผนการบิน', note: { th: 'Call sign วิทยุ: “THAI”', en: 'Radio call sign: “THAI”' } },
            { en: 'Hub: Suvarnabhumi (BKK / VTBS)', th: 'ท่าอากาศยานสุวรรณภูมิ อำเภอบางพลี จังหวัดสมุทรปราการ' },
            { en: 'Don Mueang (DMK / VTBD)', th: 'ฐานเดิมก่อนปี 2006 เปิดปี 1914 หนึ่งในสนามบินเก่าแก่ที่สุดของโลก' },
            { en: 'Royal Orchid Plus', th: 'โปรแกรมสะสมไมล์ของการบินไทย' },
            { en: 'Slogan: “Smooth as Silk”', th: 'สโลแกน “รักคุณเท่าฟ้า” ภาษาอังกฤษใช้ Smooth as Silk' },
            { en: 'SET', th: 'Stock Exchange of Thailand ตลาดหลักทรัพย์แห่งประเทศไทย' },
            { en: 'Business rehabilitation', th: 'แผนฟื้นฟูกิจการ (ศาลล้มละลายกลางรับคำร้องปี 2020)' },
          ],
        },
        {
          kind: 'heading',
          text: { th: 'Star Alliance', en: 'Star Alliance' },
        },
        {
          kind: 'text',
          body: {
            th: 'Star Alliance ก่อตั้ง 14 พฤษภาคม 1997 เป็นพันธมิตรสายการบินแห่งแรกของโลก มีสมาชิกผู้ก่อตั้ง 5 สาย: **Air Canada, Lufthansa, SAS, Thai Airways และ United** พันธมิตรใหญ่อีก 2 กลุ่มคือ **oneworld** (เช่น Cathay Pacific, Qatar, Japan Airlines) และ **SkyTeam** (เช่น Air France, KLM, Korean Air)\n\n**กับดักที่ออกจริงปี 2025:** SAS เป็นผู้ก่อตั้ง Star Alliance แต่ **ออกไปเข้า SkyTeam เมื่อปี 2024** ถ้าโจทย์ถามว่า “สายไหน *ไม่ได้* อยู่ใน Star Alliance ในปัจจุบัน” แล้วมี SAS อยู่ในตัวเลือก ให้ระวัง',
            en: 'Star Alliance was founded on 14 May 1997, the first airline alliance. Its five founders: **Air Canada, Lufthansa, SAS, Thai Airways and United**. The other two big alliances are **oneworld** (e.g. Cathay Pacific, Qatar, Japan Airlines) and **SkyTeam** (e.g. Air France, KLM, Korean Air).\n\n**A trap that appeared in 2025:** SAS was a Star Alliance founder but **left for SkyTeam in 2024**. If a question asks which airline is *not currently* in Star Alliance and SAS is a choice, be careful.',
          },
        },
        {
          kind: 'table',
          caption: { th: 'สมาชิก Star Alliance ที่มักโผล่ในข้อสอบ (ตัวอย่าง ไม่ครบ)', en: 'Star Alliance members that show up in questions (examples, not the full list)' },
          head: [{ th: 'ภูมิภาค', en: 'Region' }, { th: 'สายการบิน', en: 'Airlines' }],
          rows: [
            [{ th: 'เอเชีย', en: 'Asia' }, 'Thai Airways, Singapore Airlines, ANA, Asiana, EVA Air, Air China, Air India, Shenzhen Airlines'],
            [{ th: 'ยุโรป', en: 'Europe' }, 'Lufthansa, Swiss, Austrian, Brussels Airlines, TAP Air Portugal, LOT, Turkish Airlines, Aegean, Croatia Airlines'],
            [{ th: 'อเมริกา', en: 'Americas' }, 'United, Air Canada, Avianca, Copa Airlines'],
            [{ th: 'อื่น ๆ', en: 'Others' }, 'Air New Zealand, EgyptAir, Ethiopian Airlines, South African Airways'],
          ],
        },
        {
          kind: 'asof',
          asOf: RESEARCHED_AT,
          body: {
            th: '- **CEO คนใหม่:** คุณ **วรางคณา ลือโรจน์วงศ์ (Varangkana Luerojvong)** บอร์ดเห็นชอบ 25 ธ.ค. 2026 เริ่มงานต้นปี 2027 (ข่าวส่วนใหญ่ระบุ 1 ม.ค. 2027) **CEO หญิงคนแรก** ในประวัติศาสตร์ 66 ปีของการบินไทย เริ่มงานกับการบินไทยปี 1997 เป็นพนักงานบริการภาคพื้น ก่อนหน้านี้เป็นประธานเจ้าหน้าที่หน่วยธุรกิจการบิน\n- **CEO คนก่อน:** คุณชาย เอี่ยมศิริ (Chai Eamsiri, CEO ตั้งแต่ 1 ก.พ. 2023) ถูกบอร์ดให้พ้นตำแหน่งเมื่อ 2 ต.ค. 2026 หลังวิกฤตสัมภาระตกค้างช่วงน้ำท่วมสุวรรณภูมิ (ปลาย ก.ย. 2026) · ระหว่างนั้น คุณสัมฤทธิ์ สำเนียง (กรรมการ) รักษาการ CEO\n- **สถานะบริษัท:** ศาลล้มละลายกลางสั่งยกเลิกการฟื้นฟูกิจการ **16 มิ.ย. 2025** · หุ้นกลับมาซื้อขายใน SET **4 ส.ค. 2025**\n- **ฝูงบิน:** ราว 84 ลำ (มิ.ย. 2026) · ลำตัวกว้าง 777-300ER (ลำใหญ่สุดที่ยังบิน หลังปลด A380 และ 747), A350-900, A330-300, 787-8/-9 · ลำตัวแคบ A320 (จากไทยสมายล์) และ **A321neo** (ลำแรก HS-TOA รับมอบ ธ.ค. 2025 เช่ารวม 32 ลำ) · มีแผนลดแบบเครื่องบินให้เหลือ 4 แบบ\n- **เส้นทาง:** กลับมาบินโอ๊คแลนด์ (2026), อัมสเตอร์ดัมรายวัน (ก.ค. 2026), กรุงเทพฯ–ดานัง (ธ.ค. 2026) · ยังไม่มีเส้นทางสหรัฐฯ\n- **Star Alliance:** **26 สาย** หลัง ITA Airways เข้าร่วม 1 เม.ย. 2026 (SAS ออกไป SkyTeam ปี 2024)',
            en: '- **New CEO:** **Varangkana Luerojvong**, approved by the board on 25 Dec 2026, starting in early 2027 (most reports say 1 Jan 2027). She is THAI’s **first female CEO** in its 66-year history. She joined THAI in 1997 as ground staff and was previously chief of the airline business unit.\n- **Previous CEO:** Chai Eamsiri (CEO from 1 Feb 2023) was removed by the board on 2 Oct 2026 after the baggage backlog during the Suvarnabhumi floods (late Sept 2026). Director Samrit Samniang was acting CEO in between.\n- **Company status:** the Central Bankruptcy Court ended the rehabilitation on **16 June 2025**; shares resumed trading on the SET on **4 Aug 2025**.\n- **Fleet:** about 84 aircraft (June 2026). Widebodies 777-300ER (the largest type still flying, after the A380 and 747 retired), A350-900, A330-300, 787-8/-9. Narrowbodies A320 (from Thai Smile) and the **A321neo** (first one HS-TOA delivered Dec 2025; 32 leased in total). A plan to cut the fleet to four types.\n- **Routes:** Auckland back (2026), Amsterdam daily (July 2026), Bangkok–Da Nang (Dec 2026). Still no US routes.\n- **Star Alliance:** **26 members** after ITA Airways joined on 1 Apr 2026 (SAS left for SkyTeam in 2024).',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'ใครได้รับแต่งตั้งเป็น CEO ของการบินไทยคนใหม่ที่เริ่มงานปี 2027 และเป็นผู้หญิงคนแรกในตำแหน่งนี้',
            en: 'Who was appointed Thai Airways’ new CEO from 2027, the first woman in the role?',
          },
          choices: ['Varangkana Luerojvong', 'Chai Eamsiri', 'Piyasvasti Amranand', 'Samrit Samniang'],
          answer: 0,
          why: {
            th: 'วรางคณา ลือโรจน์วงศ์ (บอร์ดเห็นชอบ 25 ธ.ค. 2026) ส่วนชาย เอี่ยมศิริ คือ CEO คนก่อน (2023–ต.ค. 2026) และสัมฤทธิ์ สำเนียง เป็นรักษาการช่วงสั้น ๆ',
            en: 'Varangkana Luerojvong (board approval 25 Dec 2026). Chai Eamsiri was the previous CEO (2023 to Oct 2026), and Samrit Samniang was briefly acting CEO.',
          },
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q67',
          q: {
            th: 'การบินไทยก่อตั้งเมื่อวันที่เท่าไร',
            en: "What is Thai Airways' establishment date?",
          },
          choices: ['1 May 1960', '1 May 1961', '1 May 1962', '1 May 1963', none],
          answer: 0,
          steps: [
            { th: 'บริษัทร่วมทุนระหว่างบริษัทเดินอากาศไทยกับ SAS จดทะเบียนปลายปี 1959 แต่การบินไทยนับ **1 พฤษภาคม 1960** วันเปิดเที่ยวบินระหว่างประเทศเที่ยวแรก เป็นวันก่อตั้ง (ฉลองครบรอบทุก 1 พ.ค.)', en: 'The joint venture between Thai Airways Company and SAS was registered in late 1959, but Thai Airways counts **1 May 1960**, the day its first international flights began, as its founding day (it celebrates every 1 May).' },
            { th: 'ตอบ A · จำคู่: 1 พ.ค. 2503', en: 'Answer A. Memorise it as 1 May 1960 (B.E. 2503).' },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q68',
          q: {
            th: 'สายการบินใดไม่ได้เป็นสมาชิก Star Alliance ในปัจจุบัน',
            en: 'Which airline is not currently a member of Star Alliance?',
          },
          choices: ['Brussels Airlines', 'Swiss International Air Lines', 'SAS', 'Turkish Airlines', none],
          answer: 2,
          steps: [
            { th: 'Brussels, Swiss และ Turkish ยังอยู่ใน Star Alliance', en: 'Brussels, Swiss and Turkish are all still in Star Alliance.' },
            { th: 'SAS ย้ายไป SkyTeam ปี 2024 แม้จะเป็นผู้ก่อตั้ง ตอบ C', en: 'SAS moved to SkyTeam in 2024 even though it was a founder. Answer C.' },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q66',
          q: {
            th: 'เครื่องบินลำใหญ่ที่สุดในฝูงบินการบินไทยที่ยังใช้งานอยู่คือแบบใด',
            en: 'Which aircraft currently operating in the Thai Airways fleet is the largest?',
          },
          choices: ['A350-900', 'B777-300ER', 'A330-900', 'B787-10', none],
          answer: 1,
          steps: [
            { th: 'A380 และ 747 ปลดประจำการแล้ว ที่เหลือลำใหญ่สุดคือ Boeing 777-300ER (ยาวราว 74 m ใหญ่กว่า A350-900 ราว 67 m)', en: 'The A380 and 747 are retired. The largest left is the Boeing 777-300ER (about 74 m long, versus about 67 m for the A350-900).' },
            { th: 'A330-900 และ 787-10 การบินไทยไม่ได้ใช้ ตอบ B', en: 'Thai Airways does not fly the A330-900 or 787-10. Answer B.' },
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'ท่าอากาศยานสุวรรณภูมิตั้งอยู่ในอำเภอใด',
            en: 'In which district is Suvarnabhumi Airport located?',
          },
          choices: ['Bang Phli', 'Lat Krabang', 'Bang Bo', 'King Kaew'],
          answer: 0,
          why: {
            th: 'สุวรรณภูมิอยู่ **อำเภอบางพลี จังหวัดสมุทรปราการ** (ติดเขตลาดกระบังของกรุงเทพฯ จึงเป็นตัวลวงยอดนิยม) โจทย์ 2025 ข้อ 52',
            en: 'Suvarnabhumi is in **Bang Phli district, Samut Prakan** (it borders Bangkok’s Lat Krabang, the favourite distractor). 2025 paper, Q52.',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'สนามบินแห่งแรกของประเทศไทยคือที่ใด (ใช้บินสาธิตครั้งแรกปี 1911)',
            en: "Which was Thailand's first airfield (used for the first flight demonstration in 1911)?",
          },
          choices: ['Don Mueang', { th: 'สนามบินกำแพงแสน', en: 'Kamphaeng Saen Airport' }, { th: 'สนามบินสระปทุม (สนามม้าราชกรีฑาสโมสร)', en: 'Sa Pathum airfield (the Royal Bangkok Sports Club)' }, 'Suvarnabhumi'],
          answer: 2,
          why: {
            th: 'การบินครั้งแรกในไทยเกิดที่ **สนามสระปทุม** ปี 1911 แต่พื้นที่น้ำท่วมบ่อย จึงย้ายไปสร้าง **ดอนเมือง** ซึ่งเปิดปี 1914 ถ้าโจทย์ถาม “สนามบินพาณิชย์/ท่าอากาศยานแห่งแรกที่ยังใช้อยู่” คำตอบคือดอนเมือง อ่านโจทย์ให้ดี',
            en: 'The first flight in Thailand took off from **Sa Pathum** in 1911. The site flooded often, so **Don Mueang** was built and opened in 1914. If a question asks for the first proper airport still in use, the answer is Don Mueang, so read carefully.',
          },
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'ผู้ก่อตั้ง Star Alliance 5 สาย', en: 'Five Star Alliance founders' }, back: { th: 'Air Canada, Lufthansa, SAS, Thai, United (1997)', en: 'Air Canada, Lufthansa, SAS, Thai, United (1997)' } },
            { front: { th: 'ย้ายฐานไปสุวรรณภูมิปี?', en: 'Moved to Suvarnabhumi in?' }, back: { th: 'กันยายน 2006', en: 'September 2006' } },
            { front: { th: 'เข้าตลาดหลักทรัพย์ (SET) ปี?', en: 'Listed on the SET in?' }, back: { th: '1991', en: '1991' } },
            { front: { th: 'ควบรวมกับเดินอากาศไทย (ในประเทศ)', en: 'Merged with the domestic carrier' }, back: { th: '1988', en: '1988' } },
            { front: { th: 'สำนักงานใหญ่', en: 'Head office' }, back: { th: '89 ถนนวิภาวดีรังสิต จตุจักร กรุงเทพฯ', en: '89 Vibhavadi Rangsit Road, Chatuchak, Bangkok' } },
            { front: { th: 'ICAO ของสุวรรณภูมิ / ดอนเมือง', en: 'ICAO codes: Suvarnabhumi / Don Mueang' }, back: { th: 'VTBS / VTBD (IATA: BKK / DMK)', en: 'VTBS / VTBD (IATA: BKK / DMK)' } },
          ],
        },
        {
          kind: 'tip',
          body: {
            th: 'ข้อมูลองค์กรเปลี่ยนทุกปี เปิดเว็บ thaiairways.com หน้า “เกี่ยวกับการบินไทย” และข่าวล่าสุด 1–2 สัปดาห์ก่อนสอบ จดชื่อ CEO, ประธานกรรมการ, จำนวนเครื่องแต่ละแบบ, เส้นทางใหม่ และวิสัยทัศน์ปัจจุบัน',
            en: 'Company facts change every year. One or two weeks before the exam, read the “About Thai” pages on thaiairways.com and recent news. Note the CEO, chairman, fleet counts by type, new routes and the current vision.',
          },
        },
      ],
    },

    // ─── 2. Aviation basics ─────────────────────────────────────────────────
    {
      id: 'aviation-basics',
      title: { th: 'ความรู้การบินพื้นฐาน', en: 'Aviation basics' },
      summary: {
        th: 'แรง 4 แรง, พื้นบังคับกับแกนทั้ง 3, adverse yaw, กล่องดำ, น้ำมัน Jet A-1, winglet, วัสดุ และไฟสนามบิน',
        en: 'The four forces, control surfaces and the three axes, adverse yaw, black boxes, Jet A-1, winglets, materials and airport lights.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 5–6 ข้อ', en: '2025 paper: 5–6 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'เครื่องบินมี **แรง 4 แรง (Four forces):** แรงยก (Lift) สู้กับน้ำหนัก (Weight) และแรงขับ (Thrust) สู้กับแรงต้าน (Drag) ตอนบินระดับด้วยความเร็วคงที่ `Lift = Weight` และ `Thrust = Drag`\n\nนักบินบังคับเครื่องรอบ **3 แกน** ที่ผ่านจุดศูนย์ถ่วง (CG) แต่ละแกนมีพื้นบังคับของตัวเอง ลองสลับ Pitch / Roll / Yaw ในรูป',
            en: 'An aircraft has **four forces:** Lift against Weight, and Thrust against Drag. In steady level flight `Lift = Weight` and `Thrust = Drag`.\n\nThe pilot controls the aircraft about **three axes** through the centre of gravity (CG), each with its own control surface. Switch between Pitch, Roll and Yaw in the figure.',
          },
        },
        { kind: 'figure', id: 'gk-control-surfaces' },
        {
          kind: 'table',
          head: [{ th: 'การเคลื่อนที่', en: 'Motion' }, { th: 'แกน', en: 'Axis' }, { th: 'พื้นบังคับ', en: 'Control surface' }, { th: 'ในห้องนักบิน', en: 'In the cockpit' }],
          rows: [
            [{ th: 'Pitch ก้ม-เงย', en: 'Pitch' }, { th: 'Lateral (แกนขวาง ปลายปีกถึงปลายปีก)', en: 'Lateral (wingtip to wingtip)' }, 'Elevator', { th: 'ดึง/ดันคันบังคับ', en: 'Stick back/forward' }],
            [{ th: 'Roll เอียงปีก', en: 'Roll' }, { th: 'Longitudinal (แกนตามยาว หัวถึงหาง)', en: 'Longitudinal (nose to tail)' }, 'Ailerons', { th: 'โยกคันบังคับซ้าย/ขวา', en: 'Stick left/right' }],
            [{ th: 'Yaw หันหัว', en: 'Yaw' }, { th: 'Vertical (แกนตั้ง)', en: 'Vertical' }, 'Rudder', { th: 'เหยียบ pedal', en: 'Rudder pedals' }],
          ],
        },
        {
          kind: 'heading',
          text: { th: 'Adverse yaw: หน้าที่ของหางเสือตอนเลี้ยว', en: 'Adverse yaw: what the rudder does in a turn' },
        },
        {
          kind: 'text',
          body: {
            th: 'เวลาโยกคันบังคับเพื่อเลี้ยวขวา aileron ซ้ายจะ **ลดลง** ทำให้ปีกซ้ายมีแรงยกมากขึ้นและ **แรงต้านเหนี่ยวนำ (Induced drag) มากขึ้นด้วย** ปีกซ้ายจึงถูกดึงไปข้างหลัง หัวเครื่องหันไป **ทางซ้าย** สวนทิศที่จะเลี้ยว นี่คือ **adverse yaw**\n\nนักบินแก้โดยเหยียบหางเสือ (Rudder) ไปทางเดียวกับที่เลี้ยว ให้ลูกบอลอยู่กลาง เรียกว่า **เลี้ยวแบบประสาน (Coordinated turn)** ลองสลับเปิด/ปิดหางเสือในรูป',
            en: 'Roll right and the left aileron goes **down**. The left wing makes more lift and **more induced drag**, so it is pulled back and the nose swings **left**, away from the turn. That is **adverse yaw**.\n\nThe pilot fixes it with rudder in the direction of the turn, keeping the ball centred: a **coordinated turn**. Switch the rudder on and off in the figure.',
          },
        },
        { kind: 'figure', id: 'gk-adverse-yaw' },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q51',
          q: {
            th: 'ในการเลี้ยวแบบประสาน (coordinated turn) หางเสือ (rudder) มีหน้าที่อะไร',
            en: 'During a coordinated turn, what is the role of the rudder?',
          },
          choices: [
            { th: 'ป้องกันไม่ให้หัวเครื่องตก', en: 'It keeps the nose from dropping' },
            { th: 'แก้ adverse yaw', en: 'To counter adverse yaw' },
            { th: 'เพิ่มแรงยกระหว่างเลี้ยว', en: 'It increases lift during the turn' },
            { th: 'ทำให้ปีกกลับมาระดับเอง', en: 'It keeps the wings level automatically' },
            none,
          ],
          answer: 1,
          steps: [
            { th: 'หัวไม่ตก = ใช้ elevator (ดึงคันบังคับ) ไม่ใช่ rudder · แรงยกในการเลี้ยวมาจากปีก', en: 'Holding the nose up is the elevator’s job, not the rudder’s. Lift in a turn comes from the wings.' },
            { th: 'Rudder ใช้แก้หัวที่หันสวนทางจาก aileron drag ตอบ B', en: 'The rudder cancels the nose swing caused by aileron drag. Answer B.' },
          ],
        },
        {
          kind: 'terms',
          items: [
            { en: 'Flaps', th: 'แฟลป: เพิ่มแรงยกที่ความเร็วต่ำ (ขึ้น-ลงจอด)' },
            { en: 'Slats', th: 'สแลต: แผ่นหน้าปีก ช่วยให้บินช้าได้โดยไม่ stall' },
            { en: 'Spoilers / speed brakes', th: 'สปอยเลอร์: ลดแรงยก เพิ่มแรงต้าน (ลดความเร็ว หลังแตะพื้น)' },
            { en: 'Winglet', th: 'ปลายปีกงอขึ้น ลดกระแสวนปลายปีก (wingtip vortices) → ลด induced drag → ประหยัดน้ำมัน' },
            { en: 'FDR (Flight Data Recorder)', th: 'กล่องบันทึกข้อมูลการบิน' },
            { en: 'CVR (Cockpit Voice Recorder)', th: 'กล่องบันทึกเสียงในห้องนักบิน', note: { th: '“กล่องดำ” จริง ๆ ทาสีส้ม หาง่าย อยู่ท้ายเครื่อง', en: 'The “black boxes” are painted orange so they are easy to find, and sit in the tail' } },
            { en: 'ELT (Emergency Locator Transmitter)', th: 'เครื่องส่งสัญญาณระบุตำแหน่งฉุกเฉิน' },
            { en: 'Jet A-1', th: 'น้ำมันเชื้อเพลิงเครื่องยนต์ไอพ่น (kerosene) จุดเยือกแข็ง −47 °C', note: { th: 'Jet A (ใช้ในสหรัฐฯ) แข็งตัวที่ −40 °C · เครื่องลูกสูบใช้ Avgas 100LL', en: 'Jet A (US) freezes at −40 °C · piston aircraft use Avgas 100LL' } },
            { en: 'CFRP (carbon-fibre-reinforced plastic)', th: 'วัสดุคอมโพสิต: B787 และ A350 ใช้ราว 50% ของน้ำหนักโครงสร้าง', note: { th: 'เครื่องรุ่นเก่าส่วนใหญ่เป็นอะลูมิเนียมอัลลอย', en: 'Older airliners are mostly aluminium alloy' } },
          ],
        },
        {
          kind: 'table',
          caption: { th: 'ไฟสนามบินที่ถูกถามบ่อย', en: 'Airport lights that get asked' },
          head: [{ th: 'ไฟ', en: 'Light' }, { th: 'สี / ความหมาย', en: 'Colour / meaning' }],
          rows: [
            [{ th: 'ขอบทางขับ (Taxiway edge)', en: 'Taxiway edge' }, { th: 'สีน้ำเงิน', en: 'Blue' }],
            [{ th: 'กึ่งกลางทางขับ (Taxiway centreline)', en: 'Taxiway centreline' }, { th: 'สีเขียว', en: 'Green' }],
            [{ th: 'ขอบทางวิ่ง (Runway edge)', en: 'Runway edge' }, { th: 'สีขาว (ช่วงท้าย 600 m เป็นเหลือง)', en: 'White (yellow on the last 600 m)' }],
            [{ th: 'หัวทางวิ่ง / ท้ายทางวิ่ง', en: 'Threshold / runway end' }, { th: 'เขียว / แดง', en: 'Green / red' }],
            ['PAPI', { th: '2 ขาว 2 แดง = อยู่บนแนวร่อน 3° · ขาวมาก = สูงไป · แดงมาก = ต่ำไป', en: '2 white 2 red = on the 3° glide path · more white = high · more red = low' }],
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'ทำไมน้ำมัน Jet A-1 จึงเหมาะกับการบินในอากาศหนาวเย็น',
            en: 'Why is Jet A-1 the preferred fuel for cold-temperature operations?',
          },
          choices: [
            { th: 'จุดเยือกแข็งต่ำ ประมาณ −47 °C', en: 'Its freezing point is low, about −47 °C' },
            { th: 'จุดวาบไฟ (flash point) สูงมาก', en: 'Its flash point is very high' },
            { th: 'มีค่าออกเทนสูง', en: 'It has a high octane rating' },
            { th: 'มีความหนาแน่นต่ำกว่าน้ำมันเบนซิน', en: 'It is less dense than gasoline' },
          ],
          answer: 0,
          why: {
            th: 'ที่ระดับเพดานบิน อากาศภายนอกเย็นราว −50 °C น้ำมันต้องไม่แข็งตัว Jet A-1 แข็งตัวที่ −47 °C (Jet A −40 °C) ค่าออกเทนใช้กับน้ำมันเครื่องยนต์ลูกสูบ (2025 ข้อ 62)',
            en: 'At cruise the outside air is around −50 °C, so the fuel must not freeze. Jet A-1 freezes at −47 °C (Jet A at −40 °C). Octane rating is for piston-engine fuel. (2025 Q62)',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'Winglet ช่วยอะไรเป็นหลัก',
            en: 'What do winglets mainly do?',
          },
          choices: [
            { th: 'ลดกระแสวนปลายปีกและ induced drag จึงประหยัดน้ำมัน', en: 'Reduce wingtip vortices and induced drag, saving fuel' },
            { th: 'เพิ่มความเร็วสูงสุด', en: 'Raise the top speed' },
            { th: 'ใช้แทนหางเสือ', en: 'Replace the rudder' },
            { th: 'เพิ่มน้ำหนักให้ปีกสมดุล', en: 'Add weight to balance the wing' },
          ],
          answer: 0,
          why: {
            th: 'อากาศใต้ปีกความดันสูงจะม้วนขึ้นไปบนปีกที่ปลายปีก เกิดกระแสวน winglet ขวางการม้วนนี้ induced drag จึงลดลง ได้ผลมากในเที่ยวบินไกล',
            en: 'High-pressure air under the wing curls round the tip to the low-pressure top, forming a vortex. A winglet blocks part of that curl, cutting induced drag. The saving matters most on long flights.',
          },
        },
        {
          kind: 'see',
          to: 'tang/physics/flight-physics',
          label: { th: 'ฟิสิกส์ของแรงยกและแรงต้าน (Bernoulli, induced drag)', en: 'The physics of lift and drag (Bernoulli, induced drag)' },
        },
      ],
    },

    // ─── 3. Atmosphere & weather ────────────────────────────────────────────
    {
      id: 'weather',
      title: { th: 'บรรยากาศและอุตุนิยมวิทยา', en: 'Atmosphere and weather' },
      summary: {
        th: 'ชั้นบรรยากาศ, tropopause, ISA, จุดน้ำค้างกับเมฆและหมอก, wind shear, เมฆ CB และชื่อพายุตามมหาสมุทร',
        en: 'Atmosphere layers, the tropopause, ISA, dew point with cloud and fog, wind shear, CB clouds and storm names by ocean.',
      },
      minutes: 18,
      weight: { th: 'ข้อสอบ 2025: 4–5 ข้อ', en: '2025 paper: 4–5 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'บรรยากาศแบ่งชั้นตาม **การเปลี่ยนแปลงของอุณหภูมิ** ในชั้นล่างสุด **โทรโพสเฟียร์ (Troposphere)** อุณหภูมิลดลงเมื่อสูงขึ้น มีไอน้ำเกือบทั้งหมด จึงเป็นที่เกิดเมฆ ฝน และพายุ เส้นแบ่งด้านบนเรียกว่า **โทรโพพอส (Tropopause)** ซึ่งสูงราว 8 km ที่ขั้วโลกถึง 17 km ที่เส้นศูนย์สูตร\n\nเหนือขึ้นไปคือ **สตราโทสเฟียร์ (Stratosphere)** อุณหภูมิคงที่แล้วกลับอุ่นขึ้นเพราะโอโซนดูดกลืน UV เครื่องบินพาณิชย์บินในโทรโพสเฟียร์ตอนบนถึงสตราโทสเฟียร์ตอนล่าง (ราว 10–12 km)',
            en: 'The atmosphere is layered by **how temperature changes**. In the lowest layer, the **troposphere**, temperature falls with height and almost all the water vapour sits there, so that is where clouds, rain and storms form. Its top boundary is the **tropopause**, about 8 km high at the poles and 17 km at the equator.\n\nAbove is the **stratosphere**, where temperature holds steady and then rises because ozone absorbs UV. Airliners cruise in the upper troposphere to lower stratosphere (about 10–12 km).',
          },
        },
        { kind: 'figure', id: 'gk-atmosphere' },
        {
          kind: 'formula',
          label: { th: 'บรรยากาศมาตรฐาน (ISA) ในโทรโพสเฟียร์', en: 'International Standard Atmosphere (ISA) in the troposphere' },
          expr: 'T = 15 °C − 2 °C × ({ft} ÷ 1,000)',
          vars: [
            { sym: '15 °C', meaning: { th: 'อุณหภูมิมาตรฐานที่ระดับน้ำทะเล (ความดัน 1013.25 hPa)', en: 'standard sea-level temperature (pressure 1013.25 hPa)' } },
            { sym: '2 °C', meaning: { th: 'ลดลงทุก 1,000 ft (= 6.5 °C ต่อ km) จนถึง −56.5 °C ที่ 36,000 ft', en: 'drop per 1,000 ft (= 6.5 °C per km) down to −56.5 °C at 36,000 ft' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'ที่ FL200 (20,000 ft) อุณหภูมิจริงวัดได้ −28 °C อุณหภูมินี้ต่างจาก ISA อย่างไร',
            en: 'At FL200 (20,000 ft) the actual temperature is −28 °C. How does it compare with ISA?',
          },
          choices: ['ISA + 3 °C', 'ISA − 3 °C', 'ISA − 13 °C', 'ISA + 13 °C'],
          answer: 1,
          steps: [
            { th: 'ISA ที่ 20,000 ft = `15 − 2 × 20 = −25 °C`', en: 'ISA at 20,000 ft = `15 − 2 × 20 = −25 °C`.' },
            { th: 'จริง −28 °C เย็นกว่า ISA 3 °C → เขียนว่า **ISA − 3** ตอบ B', en: 'Actual −28 °C is 3 °C colder than ISA → **ISA − 3**. Answer B.' },
          ],
          calc: { got: () => -28 - (15 - 2 * 20), want: -3 },
        },
        {
          kind: 'heading',
          text: { th: 'จุดน้ำค้าง เมฆ และหมอก', en: 'Dew point, cloud and fog' },
        },
        {
          kind: 'text',
          body: {
            th: '**จุดน้ำค้าง (Dew point)** คืออุณหภูมิที่ต้องทำให้อากาศเย็นลงจนไอน้ำอิ่มตัวและเริ่มควบแน่น จุดน้ำค้าง **ไม่มีทางสูงกว่าอุณหภูมิอากาศ** แต่ **เท่ากันได้** (ความชื้นสัมพัทธ์ 100%) ช่วงต่าง `T − T_d` ยิ่งน้อยยิ่งใกล้เกิดเมฆหรือหมอก\n\nอากาศที่ยกตัวขึ้นเย็นลงราว 3 °C ต่อ 1,000 ft ส่วนจุดน้ำค้างลดราว 0.5 °C จึงไล่กันทันที่ความสูงประมาณ `400 ft × (T − T_d)` คือฐานเมฆ',
            en: 'The **dew point** is the temperature air must cool to before its water vapour saturates and starts to condense. The dew point **can never be higher than the air temperature** but **can equal it** (100% relative humidity). The smaller the spread `T − T_d`, the closer you are to cloud or fog.\n\nRising air cools about 3 °C per 1,000 ft while its dew point drops about 0.5 °C, so they meet near `400 ft × (T − T_d)`: the cloud base.',
          },
        },
        { kind: 'figure', id: 'gk-dew-point' },
        {
          kind: 'example',
          q: {
            th: 'อุณหภูมิที่พื้น 30 °C จุดน้ำค้าง 22 °C ฐานเมฆคิวมูลัสน่าจะอยู่ที่ความสูงประมาณเท่าใด',
            en: 'Surface temperature 30 °C, dew point 22 °C. About how high is the cumulus cloud base?',
          },
          choices: ['800 ft', '2,000 ft', '3,200 ft', '8,000 ft'],
          answer: 2,
          steps: [
            { th: 'ช่วงต่าง `30 − 22 = 8 °C`', en: 'Spread `30 − 22 = 8 °C`.' },
            { th: 'ฐานเมฆ ≈ `400 × 8 = 3,200 ft` ตอบ C', en: 'Cloud base ≈ `400 × 8 = 3,200 ft`. Answer C.' },
          ],
          calc: { got: () => 400 * (30 - 22), want: 3200 },
        },
        {
          kind: 'check',
          q: {
            th: 'ข้อใดถูกต้องเกี่ยวกับอุณหภูมิจุดน้ำค้าง',
            en: 'Which statement about dew point temperature is correct?',
          },
          choices: [
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศไม่ได้', en: 'Dew point cannot equal air temperature' },
            { th: 'จุดน้ำค้างสูงกว่าอุณหภูมิอากาศเสมอ', en: 'Dew point is always higher than air temperature' },
            { th: 'จุดน้ำค้างต่ำกว่าอุณหภูมิอากาศเสมอ', en: 'Dew point is always lower than air temperature' },
            { th: 'จุดน้ำค้างเท่ากับอุณหภูมิอากาศได้', en: 'Dew point can be equal to air temperature' },
          ],
          answer: 3,
          why: {
            th: 'เมื่ออากาศอิ่มตัว (RH 100%) จุดน้ำค้าง = อุณหภูมิ เช่น ตอนเกิดหมอก ข้อ C ผิดเพราะคำว่า “เสมอ” (2025 ข้อ 83)',
            en: 'When air is saturated (100% RH) the dew point equals the temperature, as in fog. C is wrong because of “always”. (2025 Q83)',
          },
        },
        {
          kind: 'heading',
          text: { th: 'อันตรายจากอากาศ และชื่อพายุ', en: 'Weather hazards and storm names' },
        },
        {
          kind: 'list',
          items: [
            { th: '**Wind shear** ลมเปลี่ยนทิศ/ความเร็วกะทันหันในระยะสั้น อันตรายที่สุดตอน **ขึ้นและลงจอด** เพราะเครื่องอยู่ใกล้พื้น ความเร็วต่ำ เช่น microburst ใต้เมฆพายุ', en: '**Wind shear**: a sudden change in wind speed or direction over a short distance. Most dangerous at **take-off and landing**, when the aircraft is low and slow, e.g. a microburst under a storm cloud.' },
            { th: '**Cumulonimbus (CB)** เมฆที่อันตรายที่สุด: ฟ้าผ่า ลูกเห็บ turbulence รุนแรง น้ำแข็งเกาะ (icing) wind shear', en: '**Cumulonimbus (CB)**: the most dangerous cloud. Lightning, hail, severe turbulence, icing and wind shear.' },
            { th: '**ITCZ** (Intertropical Convergence Zone) แนวลมบรรจบใกล้เส้นศูนย์สูตร มีพายุฝนฟ้าคะนองหนาแน่น', en: '**ITCZ** (Intertropical Convergence Zone): where the trade winds meet near the equator; full of thunderstorms.' },
            { th: '**Clear-air turbulence (CAT)** turbulence ในอากาศใส มักอยู่ใกล้ jet stream มองไม่เห็นบนเรดาร์', en: '**Clear-air turbulence (CAT)**: turbulence in clear air, often near the jet stream, invisible on radar.' },
            { th: '**Icing** ต้องมีความชื้นที่มองเห็นได้ (เมฆ ฝน) และผิวเครื่องต่ำกว่า 0 °C · ฝนเยือกแข็ง (freezing rain) อันตรายที่สุด', en: '**Icing** needs visible moisture (cloud, rain) and a surface below 0 °C. Freezing rain is the worst.' },
          ],
        },
        { kind: 'figure', id: 'gk-storms' },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q65',
          q: {
            th: 'สภาพอากาศใดเป็นอันตรายเฉพาะหน้าที่สุดระหว่างการขึ้นและลงจอด',
            en: 'Which weather condition poses the most immediate danger during take-off and landing?',
          },
          choices: ['Wind shear', 'Clear-air turbulence', 'Fog', 'Heavy rain', none],
          answer: 0,
          steps: [
            { th: 'CAT เกิดที่ระดับสูง ไม่ใช่ตอนขึ้นลง · หมอกทำให้มองไม่เห็นแต่เครื่องบินลงจอดด้วย ILS ได้', en: 'CAT happens at altitude, not near the runway. Fog hides the runway, but aircraft can still land with ILS.' },
            { th: 'Wind shear ทำให้ความเร็วอากาศหายกะทันหันตอนเครื่องต่ำและช้า เสี่ยงตกทันที ตอบ A', en: 'Wind shear can wipe out airspeed suddenly while the aircraft is low and slow, risking an immediate crash. Answer A.' },
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'พายุหมุนเขตร้อนในมหาสมุทรอินเดียเรียกว่าอะไร',
            en: 'What is a tropical storm in the Indian Ocean called?',
          },
          choices: ['Hurricane', 'Cyclone', 'Typhoon', 'Tornado'],
          answer: 1,
          why: {
            th: 'แอตแลนติก/แปซิฟิกตะวันออก = Hurricane · แปซิฟิกตะวันตก (ใกล้ไทย จีน ญี่ปุ่น) = Typhoon · มหาสมุทรอินเดีย/ออสเตรเลีย = Cyclone · Tornado คือพายุงวงช้างบนบก ไม่ใช่พายุหมุนเขตร้อน (2025 ข้อ 79)',
            en: 'Atlantic/East Pacific = hurricane · West Pacific (near Thailand, China, Japan) = typhoon · Indian Ocean/Australia = cyclone. A tornado is a small land vortex, not a tropical storm. (2025 Q79)',
          },
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'ส่วนประกอบอากาศแห้ง', en: 'Dry air composition' }, back: { th: 'ไนโตรเจน 78% · ออกซิเจน 21% · อาร์กอน 0.93% · CO₂ ราว 0.04%', en: 'Nitrogen 78% · oxygen 21% · argon 0.93% · CO₂ about 0.04%' } },
            { front: { th: 'ชั้นที่มีโอโซนมากที่สุด', en: 'Layer with most ozone' }, back: { th: 'สตราโทสเฟียร์ (ราว 20–30 km)', en: 'Stratosphere (about 20–30 km)' } },
            { front: { th: 'แสงเหนือ/แสงใต้ (Aurora) เกิดชั้นไหน', en: 'Where do auroras happen?' }, back: { th: 'เทอร์โมสเฟียร์ / ไอโอโนสเฟียร์', en: 'Thermosphere / ionosphere' } },
            { front: { th: 'Virga', en: 'Virga' }, back: { th: 'ฝนที่ระเหยก่อนถึงพื้น', en: 'Rain that evaporates before reaching the ground' } },
            { front: { th: 'Jet stream ฤดูหนาว', en: 'Jet stream in winter' }, back: { th: 'เลื่อนลงใต้และแรงขึ้น (ฤดูร้อนขึ้นเหนือ)', en: 'Moves south and strengthens (north in summer)' } },
            { front: { th: 'เกณฑ์ลมของไต้ฝุ่น/เฮอริเคน', en: 'Typhoon/hurricane wind threshold' }, back: { th: '≥ 118 km/h (64 kt)', en: '≥ 118 km/h (64 kt)' } },
          ],
        },
        {
          kind: 'see',
          to: 'tutor/aviation/weather-theory',
          label: { th: 'อ่านต่อ: ทฤษฎีอากาศเชิงลึก (Tutor)', en: 'More: weather theory in depth (Tutor)' },
        },
      ],
    },

    // ─── 4. Geography ───────────────────────────────────────────────────────
    {
      id: 'geography',
      title: { th: 'ภูมิศาสตร์โลกและประเทศไทย', en: 'World and Thai geography' },
      summary: {
        th: 'ละติจูด/ลองจิจูด เส้นสำคัญ พิกัดประเทศไทย ประเทศเพื่อนบ้านและทิวเขาชายแดน เมืองหลวง ทวีป แม่น้ำ และมหาสมุทรบนเส้นทางบิน',
        en: 'Latitude and longitude, key lines, where Thailand is, neighbours and border ranges, capitals, continents, rivers and the oceans under flight routes.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 4–5 ข้อ', en: '2025 paper: 4–5 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**ละติจูด (Latitude)** วัดเหนือ-ใต้จากเส้นศูนย์สูตร 0° ถึงขั้วโลก 90° **ลองจิจูด (Longitude)** วัดตะวันออก-ตะวันตกจากเส้นเมริเดียนแรก (Prime Meridian) ที่กรีนิช 0° ถึง 180°\n\nเส้นสำคัญ: **Tropic of Cancer 23.5°N** คือเส้นเหนือสุดที่ดวงอาทิตย์ตั้งฉากได้ (ราว 21 มิ.ย.) **Tropic of Capricorn 23.5°S** คือเส้นใต้สุด (ราว 21 ธ.ค.) ส่วน Arctic/Antarctic Circle อยู่ที่ 66.5°\n\nลองกดเมืองต่าง ๆ ในรูป ประเทศไทยอยู่ราว **15°N 100°E** ในเขตร้อน',
            en: '**Latitude** measures north–south from the equator (0°) to the poles (90°). **Longitude** measures east–west from the Prime Meridian at Greenwich (0°) to 180°.\n\nKey lines: the **Tropic of Cancer, 23.5°N**, is the northernmost place the Sun can be directly overhead (around 21 June). The **Tropic of Capricorn, 23.5°S**, is the southernmost (around 21 December). The Arctic and Antarctic Circles sit at 66.5°.\n\nTap the cities in the figure. Thailand is near **15°N 100°E**, in the tropics.',
          },
        },
        { kind: 'figure', id: 'gk-latlong' },
        {
          kind: 'formula',
          label: { th: 'ระยะทางตามละติจูด', en: 'Distance along a meridian' },
          expr: '1° latitude = 60 NM ≈ 111 km',
          vars: [{ sym: "1'", meaning: { th: '1 ลิปดา (1/60 องศา) ของละติจูด = 1 NM พอดี นี่คือที่มาของไมล์ทะเล', en: '1 minute of latitude = exactly 1 NM: where the nautical mile comes from' } }],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q71',
          q: {
            th: 'ข้อใดถูกต้องเกี่ยวกับเส้น Tropic of Cancer',
            en: 'Which statement about the Tropic of Cancer is correct?',
          },
          choices: [
            { th: 'อยู่ที่ละติจูด 23.5° ใต้', en: 'It is at 23.5° south latitude' },
            { th: 'ผ่านเส้นศูนย์สูตร', en: 'It passes through the Equator' },
            { th: 'เป็นเส้นเหนือสุดที่ดวงอาทิตย์ตั้งฉากได้', en: 'It is the northernmost point where the Sun can be directly overhead' },
            { th: 'คือเส้นเมริเดียนแรก', en: 'It is the Prime Meridian' },
            none,
          ],
          answer: 2,
          steps: [
            { th: '23.5°S คือ Tropic of Capricorn · เส้นศูนย์สูตรคือ 0° · Prime Meridian คือลองจิจูด 0°', en: '23.5°S is the Tropic of Capricorn. The equator is 0°. The Prime Meridian is longitude 0°.' },
            { th: 'Tropic of Cancer 23.5°N เหนือสุดที่ดวงอาทิตย์อยู่กลางศีรษะได้ ตอบ C', en: 'The Tropic of Cancer (23.5°N) is the northernmost latitude with the Sun overhead. Answer C.' },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'กรุงเทพฯ อยู่ราว 13.7°N เชียงใหม่ราว 18.8°N ระยะทางแนวเหนือ-ใต้ประมาณกี่ไมล์ทะเล',
            en: 'Bangkok is near 13.7°N and Chiang Mai near 18.8°N. About how far apart are they north–south, in nautical miles?',
          },
          choices: ['51 NM', '186 NM', '306 NM', '566 NM'],
          answer: 2,
          steps: [
            { th: 'ต่างกัน `18.8 − 13.7 = 5.1°`', en: 'Difference `18.8 − 13.7 = 5.1°`.' },
            { th: '`5.1 × 60 = 306 NM` (≈ 567 km) ตอบ C', en: '`5.1 × 60 = 306 NM` (≈ 567 km). Answer C.' },
          ],
          calc: { got: () => (18.8 - 13.7) * 60, want: 306, tol: 0.01 },
        },
        {
          kind: 'heading',
          text: { th: 'ประเทศไทย', en: 'Thailand' },
        },
        {
          kind: 'table',
          head: [{ th: 'ทิศ', en: 'Side' }, { th: 'ติดกับ', en: 'Borders' }, { th: 'ทิวเขา / แม่น้ำชายแดน', en: 'Border ranges / rivers' }],
          rows: [
            [{ th: 'ตะวันตก', en: 'West' }, { th: 'เมียนมา', en: 'Myanmar' }, { th: 'ทิวเขาตะนาวศรี (Tenasserim), ถนนธงชัย, แดนลาว (เหนือ)', en: 'Tenasserim, Thanon Thong Chai, Daen Lao (north)' }],
            [{ th: 'เหนือ / ตะวันออกเฉียงเหนือ', en: 'North / Northeast' }, { th: 'ลาว', en: 'Laos' }, { th: 'แม่น้ำโขง, ทิวเขาหลวงพระบาง', en: 'Mekong River, Luang Prabang Range' }],
            [{ th: 'ตะวันออก', en: 'East' }, { th: 'กัมพูชา', en: 'Cambodia' }, { th: 'ทิวเขาพนมดงรัก, บรรทัด', en: 'Phanom Dongrak, Banthat' }],
            [{ th: 'ใต้', en: 'South' }, { th: 'มาเลเซีย', en: 'Malaysia' }, { th: 'ทิวเขาสันกาลาคีรี, แม่น้ำโก-ลก', en: 'Sankalakhiri Range, Kolok River' }],
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'ทิวเขาใดกั้นพรมแดนไทยกับเมียนมา',
            en: 'Which mountain range lies between Thailand and Myanmar?',
          },
          choices: ['Sankamphaeng', 'Dong Phaya Yen', 'Tenasserim', 'Phu Phan'],
          answer: 2,
          why: {
            th: 'ทิวเขาตะนาวศรี (Tenasserim) อยู่ชายแดนตะวันตก ส่วนสันกำแพง ดงพญาเย็น และภูพานอยู่ในประเทศ (2025 ข้อ 74)',
            en: 'The Tenasserim Range runs along the western border. Sankamphaeng, Dong Phaya Yen and Phu Phan are all inside Thailand. (2025 Q74)',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'พิกัดใดใกล้ประเทศไทยที่สุด',
            en: 'Which coordinates are closest to Thailand?',
          },
          choices: ['15°N 100°E', '5°S 100°E', '15°N 100°W', '20°S 120°E'],
          answer: 0,
          why: {
            th: 'ไทยอยู่ซีกโลกเหนือ (N) และตะวันออก (E) ราว 5°37′–20°27′N, 97°22′–105°37′E · 100°W คือแถบเม็กซิโก (2025 ข้อ 72)',
            en: 'Thailand is in the northern and eastern hemispheres, about 5°37′–20°27′N and 97°22′–105°37′E. 100°W is around Mexico. (2025 Q72)',
          },
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'เมืองหลวงออสเตรเลีย', en: 'Capital of Australia' }, back: { th: 'แคนเบอร์รา (Canberra) ไม่ใช่ซิดนีย์', en: 'Canberra (not Sydney)' } },
            { front: { th: 'เมืองหลวงแคนาดา', en: 'Capital of Canada' }, back: { th: 'ออตตาวา (Ottawa)', en: 'Ottawa' } },
            { front: { th: 'เมืองหลวงบราซิล', en: 'Capital of Brazil' }, back: { th: 'บราซิเลีย (Brasília)', en: 'Brasília' } },
            { front: { th: 'เมืองหลวงสวิตเซอร์แลนด์', en: 'Capital of Switzerland' }, back: { th: 'เบิร์น (Bern)', en: 'Bern' } },
            { front: { th: 'เมืองหลวงเมียนมา / ตุรกี', en: 'Capital of Myanmar / Turkey' }, back: { th: 'เนปิดอว์ / อังการา', en: 'Naypyidaw / Ankara' } },
            { front: { th: 'เมืองหลวงนิวซีแลนด์', en: 'Capital of New Zealand' }, back: { th: 'เวลลิงตัน (Wellington)', en: 'Wellington' } },
            { front: { th: 'ทวีปใหญ่สุด (พื้นที่และประชากร)', en: 'Largest continent (area and people)' }, back: { th: 'เอเชีย', en: 'Asia' } },
            { front: { th: 'ทิวเขากั้นยุโรปกับเอเชีย', en: 'Range between Europe and Asia' }, back: { th: 'เทือกเขาอูราล (Ural)', en: 'The Ural Mountains' } },
            { front: { th: 'ยอดเขาสูงสุดในโลก', en: 'Highest mountain' }, back: { th: 'เอเวอเรสต์ ราว 8,849 m', en: 'Everest, about 8,849 m' } },
            { front: { th: 'แม่น้ำยาวที่สุด', en: 'Longest river' }, back: { th: 'ไนล์ (Nile) โดยทั่วไป · บางแหล่งว่าแอมะซอน', en: 'Usually the Nile; some sources say the Amazon' } },
            { front: { th: 'บิน LA → ญี่ปุ่น ผ่านมหาสมุทรใด', en: 'LA to Japan crosses which ocean?' }, back: { th: 'แปซิฟิก (ใหญ่ที่สุด)', en: 'The Pacific (the largest ocean)' } },
            { front: { th: 'ช่องแคบฮอร์มุซเชื่อม', en: 'The Strait of Hormuz links' }, back: { th: 'อ่าวเปอร์เซียกับอ่าวโอมาน', en: 'The Persian Gulf and the Gulf of Oman' } },
            { front: { th: 'ไทยมีกี่จังหวัด', en: 'How many Thai provinces?' }, back: { th: '77 จังหวัด (76 + กรุงเทพฯ)', en: '77 (76 plus Bangkok)' } },
          ],
        },
        {
          kind: 'tip',
          body: {
            th: 'ข้อสอบชอบถามเมืองหลวงที่ **ไม่ใช่เมืองใหญ่ที่สุด** (ออสเตรเลีย แคนาดา บราซิล สวิตเซอร์แลนด์ ตุรกี เมียนมา) จำชุดนี้ไว้ก่อน',
            en: 'The exam likes capitals that are **not the biggest city** (Australia, Canada, Brazil, Switzerland, Turkey, Myanmar). Learn that set first.',
          },
        },
      ],
    },

    // ─── 5. Time zones ──────────────────────────────────────────────────────
    {
      id: 'time-zones',
      title: { th: 'เขตเวลาและ UTC', en: 'Time zones and UTC' },
      summary: {
        th: 'แปลงเวลาท้องถิ่น ↔ UTC แล้วคำนวณเวลาถึงปลายทาง ด้วยสูตรเดียว: ออก − ต้นทาง + เวลาบิน + ปลายทาง',
        en: 'Convert local time to and from UTC, then find the arrival time with one rule: departure − origin + flight time + destination.',
      },
      minutes: 10,
      weight: { th: 'ข้อสอบ 2025: 1–2 ข้อ', en: '2025 paper: 1–2 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การบินใช้ **UTC (Coordinated Universal Time)** เป็นเวลากลาง เรียกอีกชื่อว่า Zulu (Z) โลกหมุน 360° ใน 24 ชั่วโมง = **15° ต่อ 1 ชั่วโมง** ไทยใช้ **UTC+7** ตลอดปี (ไม่มีเวลาออมแสง)\n\nวิธีที่ไม่พลาด: แปลงทุกอย่างเป็น UTC ก่อน บวกเวลาบิน แล้วแปลงเป็นเวลาท้องถิ่นปลายทาง ลองตั้งค่าในรูป',
            en: 'Aviation runs on **UTC (Coordinated Universal Time)**, also called Zulu (Z). Earth turns 360° in 24 hours = **15° per hour**. Thailand uses **UTC+7** all year (no daylight saving).\n\nThe safe method: convert everything to UTC, add the flight time, then convert to destination local time. Try it in the figure.',
          },
        },
        { kind: 'figure', id: 'gk-time-zones', params: { dep: 8, dur: 12, from: 7, to: 0 } },
        {
          kind: 'formula',
          label: { th: 'เวลาถึงปลายทาง (ท้องถิ่น)', en: 'Local arrival time' },
          expr: 'arrive = depart − origin offset + flight time + destination offset',
          vars: [
            { sym: 'offset', meaning: { th: 'ค่า UTC±… ของแต่ละเมือง (ไทย +7, ลอนดอน 0 ในฤดูหนาว / +1 ในฤดูร้อน)', en: 'each city’s UTC±… (Thailand +7, London 0 in winter / +1 in summer)' } },
            { sym: '±24', meaning: { th: 'ถ้าผลเกิน 24 หรือติดลบ ให้ปรับวัน (+1 / −1 วัน)', en: 'if the result passes 24 or goes negative, change the day (+1 / −1)' } },
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q69',
          q: {
            th: 'เที่ยวบินออกจากประเทศไทยเวลา 08:00 (UTC+7) ถึงลอนดอน (UTC+0) ใน 12 ชั่วโมงต่อมา จะถึงลอนดอนเวลาเท่าใด (เวลาท้องถิ่น)',
            en: 'A flight departs Thailand at 08:00 (UTC+7) and arrives in London (UTC+0) 12 hours later. What is the local arrival time in London?',
          },
          choices: ['13:00', '20:00', '02:00', '22:00', none],
          answer: 0,
          steps: [
            { th: 'แปลงเป็น UTC: `08:00 − 7 = 01:00 {UTC}`', en: 'To UTC: `08:00 − 7 = 01:00 {UTC}`.' },
            { th: 'บวกเวลาบิน: `01:00 + 12 = 13:00 {UTC}`', en: 'Add the flight: `01:00 + 12 = 13:00 {UTC}`.' },
            { th: 'ลอนดอน UTC+0 → **13:00** ตอบ A (20:00 คือเวลาไทยตอนถึง)', en: 'London is UTC+0 → **13:00**. Answer A. (20:00 is the time in Thailand on arrival.)' },
          ],
          calc: { got: () => arrival(8, 12, 7, 0).local, want: 13 },
        },
        {
          kind: 'example',
          q: {
            th: 'ออกจากกรุงเทพฯ 23:00 (UTC+7) บินไปโตเกียว (UTC+9) ใช้เวลา 6 ชั่วโมง ถึงโตเกียวกี่โมง',
            en: 'Depart Bangkok at 23:00 (UTC+7) for Tokyo (UTC+9), a 6-hour flight. What time do you land in Tokyo?',
          },
          choices: ['05:00 next day', '07:00 next day', '04:00 next day', '07:00 same day'],
          answer: 1,
          steps: [
            { th: '`23 − 7 = 16:00 {UTC}` → `+6 = 22:00 {UTC}`', en: '`23 − 7 = 16:00 {UTC}` → `+6 = 22:00 {UTC}`.' },
            { th: '`22 + 9 = 31` → เกิน 24 → **07:00 วันรุ่งขึ้น** ตอบ B', en: '`22 + 9 = 31` → past 24 → **07:00 the next day**. Answer B.' },
          ],
          calc: { got: () => arrival(23, 6, 7, 9).local + 24 * arrival(23, 6, 7, 9).days, want: 31 },
        },
        {
          kind: 'check',
          q: {
            th: 'ที่กรุงเทพฯ (UTC+7) เวลา 14:00 ตอนนั้นเป็นเวลา UTC เท่าไร',
            en: 'When it is 14:00 in Bangkok (UTC+7), what time is it in UTC?',
          },
          choices: ['21:00', '07:00', '14:00', '02:00'],
          answer: 1,
          why: {
            th: 'เวลาท้องถิ่น − offset = UTC → `14 − 7 = 07:00 {UTC}` (ไทยเดินหน้า UTC 7 ชั่วโมง)',
            en: 'Local − offset = UTC → `14 − 7 = 07:00 {UTC}`. Thailand runs 7 hours ahead of UTC.',
          },
          calc: { got: () => 14 - 7, want: 7 },
        },
        {
          kind: 'terms',
          items: [
            { en: 'UTC / Zulu (Z)', th: 'เวลามาตรฐานสากล ใช้ในแผนการบิน METAR และวิทยุ' },
            { en: 'GMT', th: 'เวลามาตรฐานกรีนิช (เกือบเท่ากับ UTC)' },
            { en: 'ICT (Indochina Time)', th: 'เวลาประเทศไทย UTC+7' },
            { en: 'Daylight saving time (DST)', th: 'เวลาออมแสง: ยุโรป/อเมริกาเลื่อนนาฬิกา +1 ช่วงฤดูร้อน (ลอนดอนเป็น BST = UTC+1)' },
            { en: 'International Date Line', th: 'เส้นแบ่งเขตวันสากล ราวลองจิจูด 180° ข้ามไปทางตะวันตก = วันเพิ่ม 1 วัน' },
          ],
        },
        {
          kind: 'tip',
          body: {
            th: 'อ่านโจทย์ให้ดีว่าถาม **เวลาท้องถิ่นปลายทาง** หรือ **เวลาต้นทาง** ตัวเลือกหลอกมักเป็นเวลาไทยตอนเครื่องถึง (08:00 + 12 = 20:00)',
            en: 'Check whether the question wants **destination local time** or **origin time**. The usual distractor is Thai time at arrival (08:00 + 12 = 20:00).',
          },
        },
      ],
    },

    // ─── 6. Aeromedical ─────────────────────────────────────────────────────
    {
      id: 'aeromedical',
      title: { th: 'ร่างกายกับการบิน (Aeromedical)', en: 'The body in flight (aeromedical)' },
      summary: {
        th: 'ภาวะขาดออกซิเจน (Hypoxia) และ TUC, CO₂ ควบคุมการหายใจ, หายใจเร็วเกิน, แรง G บวก และอาการอื่นที่ข้อสอบถาม',
        en: 'Hypoxia and TUC, CO₂ drives breathing, hyperventilation, positive G and the other effects the exam asks about.',
      },
      minutes: 14,
      weight: { th: 'ข้อสอบ 2025: 2–3 ข้อ', en: '2025 paper: 2–3 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ยิ่งสูง ความดันอากาศยิ่งต่ำ แม้ออกซิเจนยังเป็น 21% เท่าเดิม แต่ **ความดันย่อยของออกซิเจน (pO₂)** ลดลง ปอดดึงออกซิเจนเข้าเลือดได้น้อยลง จึงเกิด **Hypoxia (ภาวะขาดออกซิเจน)**\n\nอันตรายที่สุดคือ **มักไม่รู้ตัว** อาการแรกที่พบบ่อยคือ **ร่าเริงผิดปกติ (Euphoria) และตัดสินใจผิดพลาด** ถ้าห้องโดยสารสูญเสียความดัน เวลาที่ยังทำอะไรได้ถูกต้องเรียกว่า **TUC (Time of Useful Consciousness)** ลองเลื่อนความสูงในรูป',
            en: 'The higher you go, the lower the air pressure. Oxygen is still 21% of the air, but its **partial pressure (pO₂)** drops, so the lungs move less oxygen into the blood: **hypoxia**.\n\nThe danger is that **you often do not notice it**. The most common early signs are **euphoria and poor judgement**. After a cabin pressure loss, the time you can still act correctly is the **TUC (Time of Useful Consciousness)**. Drag the altitude in the figure.',
          },
        },
        { kind: 'figure', id: 'gk-tuc' },
        {
          kind: 'example',
          q: {
            th: 'ที่ระดับน้ำทะเลความดันอากาศ 760 mmHg ออกซิเจน 20.95% ความดันย่อยของออกซิเจน (pO₂) ประมาณเท่าใด',
            en: 'At sea level the air pressure is 760 mmHg and oxygen is 20.95%. What is the oxygen partial pressure (pO₂)?',
          },
          choices: ['21 mmHg', '159 mmHg', '380 mmHg', '760 mmHg'],
          answer: 1,
          steps: [
            { th: 'pO₂ = ความดันรวม × สัดส่วนออกซิเจน', en: 'pO₂ = total pressure × oxygen fraction.' },
            { th: '`760 × 0.2095 ≈ 159 mmHg` ตอบ B · ที่ 18,000 ft ความดันเหลือราวครึ่งหนึ่ง pO₂ ก็เหลือครึ่งหนึ่งด้วย', en: '`760 × 0.2095 ≈ 159 mmHg`. Answer B. At 18,000 ft the pressure is about half, so pO₂ halves too.' },
          ],
          calc: { got: () => 760 * 0.2095, want: 159.2, tol: 0.1 },
        },
        {
          kind: 'table',
          head: [{ th: 'ชนิด Hypoxia', en: 'Type of hypoxia' }, { th: 'สาเหตุ', en: 'Cause' }],
          rows: [
            ['Hypoxic', { th: 'ความสูง ความดันออกซิเจนต่ำ (พบบ่อยที่สุดในการบิน)', en: 'Altitude: low oxygen pressure (the commonest in flying)' }],
            ['Hypemic (anaemic)', { th: 'เลือดขนออกซิเจนไม่ได้ เช่น คาร์บอนมอนอกไซด์ (CO) โลหิตจาง', en: 'Blood cannot carry oxygen, e.g. carbon monoxide (CO), anaemia' }],
            ['Stagnant', { th: 'เลือดไหลเวียนไม่ดี เช่น แรง G สูง', en: 'Poor circulation, e.g. high G' }],
            ['Histotoxic', { th: 'เซลล์ใช้ออกซิเจนไม่ได้ เช่น แอลกอฮอล์ สารพิษ', en: 'Cells cannot use oxygen, e.g. alcohol, toxins' }],
          ],
        },
        {
          kind: 'heading',
          text: { th: 'อะไรควบคุมการหายใจ', en: 'What controls breathing' },
        },
        {
          kind: 'text',
          body: {
            th: 'ร่างกายไม่ได้วัดออกซิเจนเป็นหลัก แต่วัด **คาร์บอนไดออกไซด์ (CO₂) ในเลือด** ถ้า CO₂ สูง สมองสั่งให้หายใจเร็วและลึกขึ้น\n\nเพราะอย่างนี้ **หายใจเร็วเกิน (Hyperventilation)** ตอนตื่นเต้นจึงทำให้ CO₂ ต่ำเกินไป มีอาการเวียนศีรษะ ชาปลายนิ้วรอบปาก คล้าย hypoxia แก้โดย **หายใจช้าลง** หรือพูดออกเสียง',
            en: 'The body does not mainly sense oxygen; it senses **carbon dioxide (CO₂) in the blood**. High CO₂ makes the brain drive faster, deeper breathing.\n\nThat is why **hyperventilation** (breathing too fast when stressed) drives CO₂ too low: dizziness and tingling in the fingers and around the mouth, much like hypoxia. The fix is to **slow your breathing**, or to talk out loud.',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'ร่างกายตรวจจับสิ่งใดเป็นหลักเพื่อควบคุมอัตราและความลึกของการหายใจ',
            en: 'What does the body primarily detect to regulate the rate and depth of breathing?',
          },
          choices: [{ th: 'ไนโตรเจน', en: 'Nitrogen' }, { th: 'ความดันอากาศ', en: 'Pressure' }, { th: 'ระดับคาร์บอนไดออกไซด์ที่สูง', en: 'A high concentration of carbon dioxide' }, { th: 'คาร์บอนมอนอกไซด์', en: 'Carbon monoxide' }],
          answer: 2,
          why: {
            th: 'ตัวรับสารเคมี (chemoreceptors) ไวต่อ CO₂ ในเลือดมากที่สุด (2025 ข้อ 70)',
            en: 'The chemoreceptors are most sensitive to CO₂ in the blood. (2025 Q70)',
          },
        },
        {
          kind: 'heading',
          text: { th: 'แรง G', en: 'G-force' },
        },
        {
          kind: 'text',
          body: {
            th: 'ตอนดึงเครื่องเลี้ยวแคบหรือดึงขึ้นแรง ๆ เกิด **+Gz** (แรงจากศีรษะไปเท้า) เลือดถูกเหวี่ยงลงขา **ความดันเลือดที่สมองและตาลดลง** อาการเรียงตามลำดับ: ภาพสีจาง (grey-out) → มองแคบเป็นอุโมงค์ (tunnel vision) → มืดสนิท (black-out) → หมดสติ (G-LOC)\n\nถ้าเป็น **−Gz** (ดันหัวลง) เลือดไปศีรษะมาก ตาแดงพร่า เรียก red-out',
            en: 'A tight turn or hard pull-up creates **+Gz** (head to foot). Blood is pushed into the legs and **blood pressure at the brain and eyes falls**. In order: grey-out → tunnel vision → black-out → loss of consciousness (G-LOC).\n\nWith **−Gz** (pushing over) blood floods the head: red-out.',
          },
        },
        { kind: 'figure', id: 'gk-gz' },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q77',
          q: {
            th: 'เมื่อร่างกายได้รับแรง G บวกตามแนวตั้ง (+Gz) จะเกิดอะไรขึ้น',
            en: 'When a person experiences positive G along the vertical axis (+Gz), what happens?',
          },
          choices: [
            { th: 'ความดันเลือดในสมองเพิ่มขึ้น', en: 'Blood pressure in the brain increases' },
            { th: 'ความดันเลือดในสมองลดลง', en: 'Blood pressure in the brain decreases' },
            { th: 'รู้สึกไร้น้ำหนัก', en: 'They feel weightless' },
            { th: 'อัตราการเต้นหัวใจเพิ่มขึ้น', en: 'Heart rate increases' },
            none,
          ],
          answer: 1,
          steps: [
            { th: '+Gz ดันเลือดลงเท้า หัวใจสูบขึ้นไปถึงสมองยากขึ้น', en: '+Gz pushes blood toward the feet; the heart struggles to lift it to the brain.' },
            { th: 'ความดันเลือดที่สมองลด → grey-out / black-out ตอบ B · (หัวใจอาจเต้นเร็วขึ้นเพื่อชดเชย แต่ไม่ใช่ผลหลักที่โจทย์ถาม)', en: 'Brain blood pressure falls → grey-out / black-out. Answer B. (Heart rate may rise to compensate, but that is not the main effect.)' },
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'อาการที่พบบ่อยที่สุดของ Hypoxia คืออะไร',
            en: 'Which is the most common symptom of hypoxia?',
          },
          choices: [
            { th: 'ร่าเริงผิดปกติและตัดสินใจผิดพลาด', en: 'Euphoria and impaired decision-making' },
            { th: 'เจ็บหน้าอก', en: 'Chest pain' },
            { th: 'หมดสติทันทีที่ระดับสูง', en: 'Immediate unconsciousness at high altitude' },
            { th: 'ปวดท้อง', en: 'Stomach ache' },
          ],
          answer: 0,
          why: {
            th: 'Hypoxia ค่อย ๆ ทำให้สมองทำงานแย่ลงโดยรู้สึกดี จึงอันตราย การหมดสติทันทีเกิดเฉพาะที่สูงมากและเร็วมากเท่านั้น (2025 ข้อ 78)',
            en: 'Hypoxia slowly dulls the brain while you feel fine, which is why it is dangerous. Instant unconsciousness only happens very high and very fast. (2025 Q78)',
          },
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'TUC ที่ 35,000 ft', en: 'TUC at 35,000 ft' }, back: { th: '30–60 วินาที', en: '30–60 seconds' } },
            { front: { th: 'TUC ที่ 25,000 ft', en: 'TUC at 25,000 ft' }, back: { th: '3–5 นาที', en: '3–5 minutes' } },
            { front: { th: 'ก๊าซขยายตัวเมื่อขึ้นสูง', en: 'Gas expands as you climb' }, back: { th: 'หู ไซนัส ฟัน ท้อง · หวัดคัดจมูกห้ามบิน', en: 'Ears, sinuses, teeth, gut · do not fly with a blocked nose' } },
            { front: { th: 'ดำน้ำลึก (SCUBA) แล้วบิน', en: 'Flying after SCUBA diving' }, back: { th: 'รออย่างน้อย 12–24 ชม. เสี่ยงโรคน้ำหนีบ (DCS)', en: 'Wait at least 12–24 h; risk of decompression sickness' } },
            { front: { th: 'Spatial disorientation', en: 'Spatial disorientation' }, back: { th: 'หูชั้นในหลอกทิศทางเมื่อมองไม่เห็นขอบฟ้า เชื่อเครื่องวัด', en: 'The inner ear misleads you without a horizon; trust the instruments' } },
            { front: { th: 'ป้องกัน G-LOC', en: 'Preventing G-LOC' }, back: { th: 'เกร็งกล้ามเนื้อ + หายใจแบบ AGSM และ g-suit', en: 'The anti-G straining manoeuvre (AGSM) and a g-suit' } },
          ],
        },
        {
          kind: 'practice',
          mode: 'interview-avmed',
          label: { th: 'เวชศาสตร์การบินแบบละเอียด (ส่วนสัมภาษณ์/ตรวจร่างกาย)', en: 'Aviation medicine in depth (interview / medical prep)' },
        },
      ],
    },

    // ─── 7. Navigation ──────────────────────────────────────────────────────
    {
      id: 'navigation',
      title: { th: 'การนำร่อง หน่วยวัด เฟือง และการอ่านแผนที่', en: 'Navigation, units, gears and map reading' },
      summary: {
        th: 'กฎ 1 ใน 60, น็อต/ไมล์ทะเล/กิโลเมตร, ทิศและรอบของเฟือง, และการเดินตามคำสั่งบนแผนที่',
        en: 'The 1-in-60 rule, knots / nautical miles / kilometres, gear direction and speed, and following directions on a map.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 6–7 ข้อ (รวมแผนที่ 3 ข้อ)', en: '2025 paper: 6–7 questions (incl. 3 map questions)' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**กฎ 1 ใน 60 (1-in-60 rule):** ถ้าบินเพี้ยนไป 1° เป็นระยะ 60 NM จะห่างจากแนวที่ตั้งใจไว้ราว 1 NM ใช้ได้ดีกับมุมเล็ก (ไม่เกินราว 20°) นักบินใช้ทั้งหาว่าเพี้ยนเท่าไร และต้องหันกลับกี่องศา',
            en: '**The 1-in-60 rule:** fly 1° off course for 60 NM and you end up about 1 NM off track. It works well for small angles (up to about 20°). Pilots use it to find how far off they are and how much to turn back.',
          },
        },
        { kind: 'figure', id: 'gk-one-in-sixty', params: { dist: 90, err: 3 } },
        {
          kind: 'formula',
          expr: 'off-track ({NM}) = distance ({NM}) × error (°) ÷ 60',
          vars: [{ sym: '÷ 60', meaning: { th: 'มาจาก 1 เรเดียน ≈ 57.3° ปัดเป็น 60 เพื่อคิดในใจ', en: 'from 1 radian ≈ 57.3°, rounded to 60 for mental maths' } }],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q81',
          q: {
            th: 'นักบินบินจาก A ไป B ระยะ 90 NM แต่เพี้ยนจากแนวเดิม 3° เมื่อบินครบระยะจะห่างจากแนวกี่ไมล์ (ใช้กฎ 1 ใน 60)',
            en: 'A pilot flies from A to B, 90 NM, but is 3° off the planned course. How far off track is the aircraft at the end? (Use the 1-in-60 rule.)',
          },
          choices: ['1 mile', '3 miles', '4.5 miles', '6 miles', none],
          answer: 2,
          steps: [
            { th: '`90 × 3 ÷ 60 = 4.5 NM` ตอบ C', en: '`90 × 3 ÷ 60 = 4.5 NM`. Answer C.' },
            { th: 'ตรวจด้วยตรีโกณมิติ: `90 × tan 3° ≈ 4.72` ใกล้เคียงกัน', en: 'Check with trig: `90 × tan 3° ≈ 4.72`, close enough.' },
          ],
          calc: { got: () => (90 * 3) / 60, want: 4.5 },
        },
        {
          kind: 'example',
          q: {
            th: 'บินตามแนวโค้ง DME 15 NM จากเรเดียล 105° ไปเรเดียล 141° เป็นระยะทางประมาณเท่าใด',
            en: 'Flying a 15 DME arc from the 105° radial to the 141° radial covers about how far?',
          },
          choices: ['4 NM', '9 NM', '15 NM', '36 NM'],
          answer: 1,
          steps: [
            { th: 'ที่ 60 NM จากสถานี 1° = 1 NM ดังนั้นที่ 15 NM 1° = `15 ÷ 60 = 0.25 NM`', en: 'At 60 NM from the station 1° = 1 NM, so at 15 NM, 1° = `15 ÷ 60 = 0.25 NM`.' },
            { th: 'มุมที่บิน `141 − 105 = 36°` → `36 × 0.25 = 9 NM` ตอบ B', en: 'Angle flown `141 − 105 = 36°` → `36 × 0.25 = 9 NM`. Answer B.' },
          ],
          calc: { got: () => (141 - 105) * (15 / 60), want: 9 },
        },
        {
          kind: 'heading',
          text: { th: 'หน่วยวัดในการบิน', en: 'Aviation units' },
        },
        {
          kind: 'table',
          head: [{ th: 'หน่วย', en: 'Unit' }, { th: 'เท่ากับ', en: 'Equals' }],
          rows: [
            [{ th: '1 ไมล์ทะเล (NM)', en: '1 nautical mile (NM)' }, '1.852 km'],
            [{ th: '1 ไมล์บก (statute mile)', en: '1 statute mile' }, '1.609 km'],
            [{ th: '1 น็อต (kt)', en: '1 knot (kt)' }, { th: '1 NM ต่อชั่วโมง = 1.852 km/h', en: '1 NM per hour = 1.852 km/h' }],
            [{ th: '1 km', en: '1 km' }, '0.54 NM'],
            [{ th: '1 ฟุต (ft)', en: '1 foot (ft)' }, '0.3048 m'],
          ],
        },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q80',
          q: {
            th: 'นักบินบินด้วยความเร็ว 120 น็อต นาน 2.5 ชั่วโมง เครื่องบินเดินทางได้กี่กิโลเมตร',
            en: 'A pilot flies at 120 knots for 2.5 hours. How many kilometres does the aircraft travel?',
          },
          choices: ['240 km', '300 km', '630 km', '560 km', none],
          answer: 3,
          steps: [
            { th: 'ระยะทาง = `120 × 2.5 = 300 NM` (300 เป็นตัวลวง หน่วยยังเป็น NM)', en: 'Distance = `120 × 2.5 = 300 NM` (300 is the trap: still in NM).' },
            { th: 'แปลง: `300 × 1.852 = 555.6 km` ใกล้ 560 ที่สุด ตอบ D', en: 'Convert: `300 × 1.852 = 555.6 km`, closest to 560. Answer D.' },
          ],
          calc: { got: () => 120 * 2.5 * 1.852, want: 555.6, tol: 0.01 },
        },
        {
          kind: 'check',
          q: {
            th: '50 ไมล์ทะเลเท่ากับกี่กิโลเมตร',
            en: 'How many kilometres is 50 nautical miles?',
          },
          choices: ['27 km', '80.5 km', '92.6 km', '100 km'],
          answer: 2,
          why: {
            th: '`50 × 1.852 = 92.6 km` · 80.5 km คือ 50 ไมล์บก (×1.609) · 27 km คือหารแทนคูณ (2025 ข้อ 84 ตัวเลือกที่จำได้มี 85 กับ 95 ให้เลือกค่าที่ใกล้ 92.6)',
            en: '`50 × 1.852 = 92.6 km`. 80.5 km is 50 statute miles (×1.609); 27 km comes from dividing. (2025 Q84 had 85 and 95 among the choices; pick the one nearest 92.6.)',
          },
          calc: { got: () => 50 * 1.852, want: 92.6, tol: 0.001 },
        },
        {
          kind: 'heading',
          text: { th: 'เฟือง', en: 'Gears' },
        },
        {
          kind: 'text',
          body: {
            th: 'เฟืองที่ขบกันจะ **หมุนสวนทางกันเสมอ** ถ้าต่อกันเป็นแถว เฟืองลำดับคี่ (1, 3, 5) หมุนทางเดียวกับเฟืองแรก ลำดับคู่หมุนสวนทาง และ **รอบ × จำนวนฟัน เท่ากันทุกเฟือง** เฟืองใหญ่จึงหมุนช้า เฟืองเล็กหมุนเร็ว',
            en: 'Meshing gears **always turn opposite ways**. In a row, gears 1, 3, 5 turn the same way as the first; gears 2, 4 turn the other way. And **rpm × teeth is the same for every gear**, so big gears turn slowly and small gears quickly.',
          },
        },
        { kind: 'figure', id: 'gk-gears' },
        {
          kind: 'example',
          q: {
            th: 'เฟืองเล็ก 12 ฟันหมุนตามเข็มนาฬิกา 10 รอบ/นาที ขบกับเฟืองใหญ่ 30 ฟัน เฟืองใหญ่หมุนอย่างไร',
            en: 'A 12-tooth gear turns clockwise at 10 rpm and drives a 30-tooth gear. How does the large gear turn?',
          },
          choices: [
            { th: '4 rpm ตามเข็ม', en: '4 rpm clockwise' },
            { th: '4 rpm ทวนเข็ม', en: '4 rpm anticlockwise' },
            { th: '25 rpm ทวนเข็ม', en: '25 rpm anticlockwise' },
            { th: '10 rpm ทวนเข็ม', en: '10 rpm anticlockwise' },
          ],
          answer: 1,
          steps: [
            { th: 'ทิศ: ขบกันโดยตรง → สวนทาง → ทวนเข็ม', en: 'Direction: directly meshed → opposite → anticlockwise.' },
            { th: 'รอบ: `10 × 12 = rpm × 30` → `rpm = 4` ตอบ B (ใหญ่กว่า → ช้ากว่า)', en: 'Speed: `10 × 12 = rpm × 30` → `rpm = 4`. Answer B (bigger → slower).' },
          ],
          calc: { got: () => (10 * 12) / 30, want: 4 },
        },
        {
          kind: 'heading',
          text: { th: 'อ่านแผนที่และเดินตามทิศ', en: 'Map reading and following directions' },
        },
        {
          kind: 'text',
          body: {
            th: 'ท้ายชุด GK ปี 2025 มีโจทย์แผนที่ถนน: เดินใต้ 1 ช่วงตึก ตะวันตก 3 ช่วง ตะวันออกเฉียงใต้ 1 ช่วง … แล้วถามว่าจบใกล้สถานที่ใด หรือถนนทางเดียว/ปิดถนนต้องอ้อมอย่างไร\n\nวิธีคิด: ตั้งจุดเริ่มเป็น (0, 0) ตะวันออก = +x เหนือ = +y แล้วบวกทีละขั้น ทิศเฉียง (NE, SE, …) ขยับทั้ง x และ y อย่างละ 1 ต่อช่วง',
            en: 'The end of the 2025 GK part had street-map questions: walk south 1 block, west 3, south-east 1 … then which place are you nearest, or how do you get round a one-way street or a closed road.\n\nMethod: call the start (0, 0), east = +x, north = +y, and add each step. A diagonal (NE, SE, …) moves 1 in x and 1 in y per block.',
          },
        },
        { kind: 'figure', id: 'gk-grid-walk' },
        {
          kind: 'example',
          q: {
            th: 'เริ่มที่สี่แยก เดินเหนือ 2 ช่วง ตะวันออก 3 ช่วง ตะวันออกเฉียงใต้ 1 ช่วง ใต้ 2 ช่วง ตะวันตก 1 ช่วง ตอนจบอยู่ตรงไหนเทียบกับจุดเริ่ม',
            en: 'Start at a junction. Walk north 2 blocks, east 3, south-east 1, south 2, west 1. Where do you end up relative to the start?',
          },
          choices: [
            { th: 'ตะวันออก 3 ใต้ 1', en: '3 east, 1 south' },
            { th: 'ตะวันออก 4 เหนือ 1', en: '4 east, 1 north' },
            { th: 'ตะวันออก 3 เหนือ 1', en: '3 east, 1 north' },
            { th: 'ตะวันออก 2 ใต้ 1', en: '2 east, 1 south' },
          ],
          answer: 0,
          steps: [
            { th: 'x: `+3 ({E}) +1 ({SE}) −1 ({W}) = +3` → ตะวันออก 3', en: 'x: `+3 ({E}) +1 ({SE}) −1 ({W}) = +3` → 3 east.' },
            { th: 'y: `+2 ({N}) −1 ({SE}) −2 ({S}) = −1` → ใต้ 1 ตอบ A', en: 'y: `+2 ({N}) −1 ({SE}) −2 ({S}) = −1` → 1 south. Answer A.' },
          ],
          calc: { got: () => walk([['N', 2], ['E', 3], ['SE', 1], ['S', 2], ['W', 1]])[0] * 10 + walk([['N', 2], ['E', 3], ['SE', 1], ['S', 2], ['W', 1]])[1], want: 29 },
        },
        {
          kind: 'practice',
          mode: 'dot-walking',
          label: { th: 'ฝึกเดินตามทิศแบบจับเวลา (Dot walking)', en: 'Timed direction drill (dot walking)' },
        },
      ],
    },

    // ─── 8. Science ─────────────────────────────────────────────────────────
    {
      id: 'science',
      title: { th: 'วิทยาศาสตร์ทั่วไปและอวกาศ', en: 'General science and space' },
      summary: {
        th: 'NASA และโครงการอวกาศ, ดาวเคราะห์ (ชื่อภาษาอังกฤษ), คลื่นแม่เหล็กไฟฟ้า, สถานะของสาร, การถ่ายเทความร้อน, คำนำหน้าหน่วย และ GNSS',
        en: 'NASA and space programmes, the planets (in English), the electromagnetic spectrum, states of matter, heat transfer, unit prefixes and GNSS.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 2–4 ข้อ', en: '2025 paper: 2–4 questions' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ข้อสอบเป็นภาษาอังกฤษ ผู้สอบปี 2012 เล่าว่ารู้คำตอบแต่ไม่รู้ศัพท์ เช่น รู้ว่าดาวที่ใกล้ดวงอาทิตย์ที่สุดคือดาวพุธ แต่ไม่รู้ว่าคือ **Mercury** บทนี้จึงเน้น **ชื่อภาษาอังกฤษ** ของสิ่งที่เรารู้อยู่แล้ว',
            en: 'The paper is in English. A 2012 candidate knew the answers but not the words: they knew the planet closest to the Sun, but not that it is called **Mercury**. So this lesson focuses on the **English names** for things you already know.',
          },
        },
        { kind: 'figure', id: 'gk-planets' },
        {
          kind: 'table',
          caption: { th: 'อวกาศ: เหตุการณ์ที่ถูกถาม', en: 'Space: the events that get asked' },
          head: [{ th: 'ปี', en: 'Year' }, { th: 'เหตุการณ์', en: 'Event' }],
          rows: [
            ['1957', { th: 'Sputnik 1 ดาวเทียมดวงแรก (สหภาพโซเวียต USSR)', en: 'Sputnik 1, the first satellite (USSR)' }],
            ['1958', { th: 'ก่อตั้ง NASA (National Aeronautics and Space Administration)', en: 'NASA founded (National Aeronautics and Space Administration)' }],
            ['1961', { th: 'ยูริ กาการิน มนุษย์คนแรกในอวกาศ', en: 'Yuri Gagarin, first human in space' }],
            ['1969', { th: 'Apollo 11 ลงดวงจันทร์ · Neil Armstrong ก้าวแรก · ยานลงจอดชื่อ Eagle · ร่วมกับ Buzz Aldrin, Michael Collins', en: 'Apollo 11 Moon landing · Neil Armstrong first step · lander “Eagle” · with Buzz Aldrin and Michael Collins' }],
            ['1970', { th: 'Apollo 13 ภารกิจล้มเหลวแต่ลูกเรือรอดกลับมา', en: 'Apollo 13: mission failed, crew came home safely' }],
            ['1972', { th: 'Apollo 17 การลงดวงจันทร์ครั้งสุดท้าย', en: 'Apollo 17, the last Moon landing' }],
            ['2022', { th: 'Artemis I ยาน Orion บินรอบดวงจันทร์แบบไม่มีคน', en: 'Artemis I: the uncrewed Orion capsule orbits the Moon' }],
            ['Artemis II', { th: 'ภารกิจมีลูกเรือบินอ้อมดวงจันทร์โดยไม่ลงจอด', en: 'A crewed flight around the Moon without landing' }],
          ],
        },
        {
          kind: 'heading',
          text: { th: 'คลื่นแม่เหล็กไฟฟ้า', en: 'The electromagnetic spectrum' },
        },
        {
          kind: 'text',
          body: {
            th: 'เรียงจากความยาวคลื่นสั้นไปยาว: **Gamma → X-ray → Ultraviolet → Visible → Infrared → Microwave → Radio** ทุกชนิดเดินทางด้วยความเร็วแสง `c = 3 × 10⁸ m/s` คลื่นสั้น = ความถี่สูง = พลังงานสูง\n\nวิทยุการบินใช้ย่าน **VHF 30–300 MHz** (เสียงพูด 118–137 MHz) ซึ่งเป็นคลื่นวิทยุ',
            en: 'From short to long wavelength: **Gamma → X-ray → Ultraviolet → Visible → Infrared → Microwave → Radio**. All travel at the speed of light, `c = 3 × 10⁸ m/s`. Shorter wave = higher frequency = more energy.\n\nAviation voice radio uses the **VHF band, 30–300 MHz** (voice at 118–137 MHz), which is radio.',
          },
        },
        { kind: 'figure', id: 'gk-spectrum' },
        {
          kind: 'formula',
          expr: 'c = f λ',
          vars: [
            { sym: 'c', meaning: { th: 'ความเร็วแสง 3 × 10⁸ m/s', en: 'speed of light, 3 × 10⁸ m/s' } },
            { sym: 'f', meaning: { th: 'ความถี่ (Hz)', en: 'frequency (Hz)' } },
            { sym: 'λ', meaning: { th: 'ความยาวคลื่น (m)', en: 'wavelength (m)' } },
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'คลื่นวิทยุความยาวคลื่น 3 m มีความถี่เท่าใด',
            en: 'A radio wave has a wavelength of 3 m. What is its frequency?',
          },
          choices: ['1 MHz', '10 MHz', '100 MHz', '1 GHz'],
          answer: 2,
          steps: [
            { th: '`f = c ÷ λ = 3 × 10⁸ ÷ 3 = 1 × 10⁸ Hz`', en: '`f = c ÷ λ = 3 × 10⁸ ÷ 3 = 1 × 10⁸ Hz`.' },
            { th: '10⁸ Hz = 100 MHz (คลื่น FM) ตอบ C', en: '10⁸ Hz = 100 MHz (FM radio). Answer C.' },
          ],
          calc: { got: () => 3e8 / 3, want: 1e8 },
        },
        {
          kind: 'heading',
          text: { th: 'สถานะของสารและความร้อน', en: 'States of matter and heat' },
        },
        { kind: 'figure', id: 'gk-states' },
        {
          kind: 'terms',
          items: [
            { en: 'Conduction', th: 'การนำความร้อน: ผ่านการสัมผัสโดยตรง (ช้อนโลหะร้อน)' },
            { en: 'Convection', th: 'การพาความร้อน: ของไหลร้อนลอยขึ้น (อากาศร้อนยกตัวเกิดเมฆคิวมูลัส)' },
            { en: 'Radiation', th: 'การแผ่รังสี: ผ่านคลื่นแม่เหล็กไฟฟ้า ไม่ต้องมีตัวกลาง (แดดจากดวงอาทิตย์)' },
            { en: 'Evaporation / Condensation', th: 'การระเหย / การควบแน่น' },
            { en: 'Sublimation / Deposition', th: 'การระเหิด (แข็ง→แก๊ส) / การตกผลึกจากไอ (แก๊ส→แข็ง เช่น น้ำค้างแข็ง frost)' },
          ],
        },
        {
          kind: 'table',
          caption: { th: 'คำนำหน้าหน่วย (ถามบ่อยใน AERO MATE)', en: 'Unit prefixes (common in quiz sets)' },
          head: [{ th: 'คำนำหน้า', en: 'Prefix' }, { th: 'สัญลักษณ์', en: 'Symbol' }, { th: 'ค่า', en: 'Value' }],
          rows: [
            ['giga', 'G', '10⁹'],
            ['mega', 'M', '10⁶'],
            ['kilo', 'k', '10³'],
            ['milli', 'm', '10⁻³'],
            ['micro', 'μ', '10⁻⁶'],
            ['nano', 'n', '10⁻⁹'],
          ],
        },
        {
          kind: 'example',
          q: {
            th: 'เห็นฟ้าแลบ แล้วได้ยินเสียงฟ้าร้องตามมา 3 วินาที ฟ้าผ่าอยู่ห่างประมาณเท่าใด (เสียงเดินทาง 340 m/s)',
            en: 'You see lightning and hear the thunder 3 seconds later. About how far away was the strike? (Sound travels at 340 m/s.)',
          },
          choices: ['113 m', '340 m', '1,020 m', '3,400 m'],
          answer: 2,
          steps: [
            { th: 'แสงมาถึงเกือบทันที (3 × 10⁸ m/s) จึงคิดแค่เวลาของเสียง', en: 'The light arrives almost instantly (3 × 10⁸ m/s), so only the sound’s time counts.' },
            { th: '`ระยะ = 340 × 3 = 1,020 m` ≈ 1 km ตอบ C', en: '`distance = 340 × 3 = 1,020 m` ≈ 1 km. Answer C.' },
          ],
          calc: { got: () => 340 * 3, want: 1020 },
        },
        {
          kind: 'check',
          q: {
            th: 'ระบบดาวเทียมนำทาง (GNSS) ของญี่ปุ่นชื่ออะไร',
            en: "What is Japan's satellite navigation (GNSS) system called?",
          },
          choices: ['QZSS', 'Galileo', 'BeiDou', 'GLONASS'],
          answer: 0,
          why: {
            th: 'GPS = สหรัฐฯ · GLONASS = รัสเซีย · Galileo = สหภาพยุโรป · BeiDou = จีน · QZSS (Quasi-Zenith) = ญี่ปุ่น · NavIC (IRNSS) = อินเดีย (2025 ข้อ 58)',
            en: 'GPS = USA · GLONASS = Russia · Galileo = EU · BeiDou = China · QZSS (Quasi-Zenith) = Japan · NavIC (IRNSS) = India. (2025 Q58)',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'ดาวเคราะห์ดวงใดใหญ่ที่สุดในระบบสุริยะ',
            en: 'Which is the largest planet in the solar system?',
          },
          choices: ['Saturn', 'Jupiter', 'Neptune', 'Venus'],
          answer: 1,
          why: {
            th: 'Jupiter (ดาวพฤหัสบดี) ใหญ่ที่สุด · Saturn มีวงแหวนเด่น · Venus ร้อนที่สุด',
            en: 'Jupiter is the largest. Saturn has the famous rings; Venus is the hottest.',
          },
        },
        {
          kind: 'see',
          to: 'tang/physics/waves',
          label: { th: 'ฟิสิกส์ของคลื่นและเสียง (v = fλ)', en: 'The physics of waves and sound (v = fλ)' },
        },
      ],
    },

    // ─── 9. Current affairs & economics ─────────────────────────────────────
    {
      id: 'current-affairs',
      title: { th: 'ข่าวรอบตัว เศรษฐกิจ และองค์กรโลก', en: 'Current affairs, economics and world organisations' },
      summary: {
        th: 'วิกฤตต้มยำกุ้ง 1997, องค์กรระหว่างประเทศ, วันสำคัญ, SAF และ Net Zero 2050 รวมรายชื่อผู้นำ/เหตุการณ์ที่ต้องเช็กก่อนสอบ',
        en: 'The 1997 Tom Yum Kung crisis, international organisations, special days, SAF and Net Zero 2050, plus the leaders and events to check before the exam.',
      },
      minutes: 15,
      weight: { th: 'ข้อสอบ 2025: 4–6 ข้อ · Mock 2026 Part 4 ทั้งส่วน', en: '2025 paper: 4–6 questions · all of Mock 2026 Part 4' },
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ข่าวรอบตัววัดว่าเราติดตามโลกหรือไม่ ผู้สอบผ่านแนะนำให้ฟังสรุปข่าวทุกวัน 3–4 เดือนก่อนสอบ บทนี้แยก **สิ่งที่ไม่เปลี่ยน** (ประวัติศาสตร์ องค์กร วันสำคัญ) ออกจาก **สิ่งที่ต้องเช็ก** (ผู้นำ เจ้าภาพ ข่าวปีนี้)',
            en: 'Current affairs test whether you follow the world. Past candidates suggest listening to a daily news summary for 3–4 months before the exam. This lesson separates **what does not change** (history, organisations, special days) from **what you must check** (leaders, hosts, this year’s news).',
          },
        },
        {
          kind: 'heading',
          text: { th: 'วิกฤตต้มยำกุ้ง 1997', en: 'The 1997 Tom Yum Kung crisis' },
        },
        {
          kind: 'text',
          body: {
            th: 'ก่อนปี 1997 ไทยใช้ **ระบบอัตราแลกเปลี่ยนคงที่ (Fixed exchange rate)** ผูกเงินบาทไว้ราว 25 บาทต่อดอลลาร์ ภาคเอกชนกู้เงินตราต่างประเทศระยะสั้นจำนวนมากไปลงอสังหาริมทรัพย์ เมื่อนักเก็งกำไรโจมตีค่าเงิน ธนาคารแห่งประเทศไทยใช้ทุนสำรองปกป้องจนเกือบหมด สุดท้าย **2 กรกฎาคม 1997 ประกาศลอยตัวค่าเงินบาท** เงินบาทอ่อนลงจนเกิน 50 บาทต่อดอลลาร์ หนี้ต่างประเทศเพิ่มเท่าตัว ต้องขอความช่วยเหลือจาก **IMF** และลามไปทั่วเอเชีย',
            en: 'Before 1997 Thailand ran a **fixed exchange rate**, holding the baht near 25 to the dollar. Companies borrowed heavily in short-term foreign currency and poured it into property. When speculators attacked the baht, the Bank of Thailand spent almost all its reserves defending it. On **2 July 1997 it floated the baht**. The currency fell past 50 to the dollar, foreign debts doubled in baht terms, Thailand turned to the **IMF**, and the crisis spread across Asia.',
          },
        },
        { kind: 'figure', id: 'gk-baht-1997' },
        {
          kind: 'example',
          from: 'SPTG 2025 · Q73',
          q: {
            th: 'อะไรเป็นชนวนของวิกฤตการเงินเอเชียปี 1997 (วิกฤตต้มยำกุ้ง)',
            en: 'What triggered the 1997 Asian financial crisis (the Tom Yum Kung crisis)?',
          },
          choices: [
            { th: 'ระบบอัตราแลกเปลี่ยนคงที่ / แรงกดดันต่อเงินบาท', en: 'The fixed exchange rate and pressure on the baht' },
            { th: 'การคอร์รัปชัน', en: 'Corruption' },
            { th: 'ระบบอัตราแลกเปลี่ยนลอยตัว', en: 'A floating exchange rate' },
            'IMF',
            none,
          ],
          answer: 0,
          steps: [
            { th: 'การลอยตัวเป็น **ผล** ที่เกิดหลังปกป้องค่าเงินไม่ไหว ไม่ใช่ต้นเหตุ · IMF เข้ามาช่วยทีหลัง', en: 'The float was the **result**, after the defence failed, not the cause. The IMF came in afterwards.' },
            { th: 'ต้นเหตุคือการตรึงค่าเงิน + หนี้ต่างประเทศระยะสั้น ถูกโจมตีค่าเงิน ตอบ A', en: 'The root was the peg plus short-term foreign debt, which invited a speculative attack. Answer A.' },
          ],
        },
        {
          kind: 'heading',
          text: { th: 'องค์กรระหว่างประเทศ', en: 'International organisations' },
        },
        {
          kind: 'table',
          head: [{ th: 'องค์กร', en: 'Organisation' }, { th: 'จำ', en: 'Remember' }],
          rows: [
            ['ICAO', { th: 'องค์การการบินพลเรือนระหว่างประเทศ (หน่วยงาน UN) ตั้งจากอนุสัญญาชิคาโก 1944 สำนักงานใหญ่มอนทรีออล แคนาดา · ไทยเป็นสมาชิก', en: 'International Civil Aviation Organization (a UN agency), from the 1944 Chicago Convention, HQ Montreal · Thailand is a member' }],
            ['IATA', { th: 'สมาคมขนส่งทางอากาศระหว่างประเทศ (สมาคมของสายการบิน) ตั้งปี 1945 · กำหนดรหัส 2 ตัวอักษร เช่น TG', en: 'International Air Transport Association (the airlines’ trade body), 1945 · assigns 2-letter codes such as TG' }],
            ['CAAT', { th: 'สำนักงานการบินพลเรือนแห่งประเทศไทย ผู้กำกับการบินพลเรือนของไทย', en: 'Civil Aviation Authority of Thailand, the Thai regulator' }],
            ['EASA / FAA', { th: 'หน่วยงานความปลอดภัยการบินของสหภาพยุโรป / สหรัฐฯ', en: 'The EU / US aviation safety regulators' }],
            ['ASEAN', { th: 'ตั้งด้วยปฏิญญากรุงเทพฯ 8 ส.ค. 1967 สำนักเลขาธิการที่จาการ์ตา', en: 'Founded by the Bangkok Declaration, 8 Aug 1967; secretariat in Jakarta' }],
            ['UN', { th: 'สหประชาชาติ ตั้งปี 1945 สำนักงานใหญ่นิวยอร์ก', en: 'United Nations, 1945, HQ New York' }],
            ['WEF', { th: 'World Economic Forum ประชุมประจำปีที่ดาวอส สวิตเซอร์แลนด์', en: 'World Economic Forum; annual meeting in Davos, Switzerland' }],
          ],
        },
        {
          kind: 'heading',
          text: { th: 'การบินกับสิ่งแวดล้อม: SAF และ Net Zero', en: 'Aviation and the environment: SAF and Net Zero' },
        },
        {
          kind: 'text',
          body: {
            th: '**SAF (Sustainable Aviation Fuel)** คือน้ำมันอากาศยานยั่งยืน ผลิตจากวัตถุดิบหมุนเวียน เช่น **น้ำมันใช้แล้ว (used cooking oil) ไขมันสัตว์ ของเสียทางการเกษตร** ลดคาร์บอนตลอดวงจรได้ถึงราว 80% ผสมกับ Jet A-1 ได้โดยไม่ต้องแก้เครื่องยนต์\n\nIATA และอุตสาหกรรมตั้งเป้า **ปล่อยคาร์บอนสุทธิเป็นศูนย์ (Net Zero) ภายในปี 2050** แต่ยังใช้ SAF 100% ไม่ได้เพราะ **ราคาแพงกว่าหลายเท่าและผลิตได้น้อย** สหภาพยุโรปบังคับผสม SAF ตามกฎ **ReFuelEU Aviation** (2% ปี 2025 → 6% ปี 2030 → 70% ปี 2050)',
            en: '**SAF (Sustainable Aviation Fuel)** is made from renewable feedstocks such as **used cooking oil, animal fats and farm waste**. It can cut life-cycle carbon by up to about 80% and blends with Jet A-1 without engine changes.\n\nIATA and the industry aim for **net-zero carbon emissions by 2050**. Airlines cannot switch to 100% SAF yet because it is **several times more expensive and in short supply**. The EU mandates blending under **ReFuelEU Aviation** (2% in 2025 → 6% in 2030 → 70% in 2050).',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'ในอุตสาหกรรมการบิน SAF ย่อมาจากอะไร',
            en: 'In the aviation industry, what does “SAF” stand for?',
          },
          choices: ['Sustainable Aviation Fuel', 'Safety Assessment of Flights', 'Standard Aircraft Fuel', 'Synthetic Air Filter'],
          answer: 0,
          why: {
            th: 'Sustainable Aviation Fuel น้ำมันอากาศยานยั่งยืน (Mock 2026 Part 4 ถามเรื่องนี้หลายข้อ)',
            en: 'Sustainable Aviation Fuel. (Mock 2026 Part 4 asks several questions on it.)',
          },
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'วันสตรีสากล', en: "International Women's Day" }, back: { th: '8 มีนาคม', en: '8 March' } },
            { front: { th: 'วันคุ้มครองโลก (Earth Day)', en: 'Earth Day' }, back: { th: '22 เมษายน', en: '22 April' } },
            { front: { th: 'อีสเตอร์ระลึกถึง', en: 'Easter celebrates' }, back: { th: 'การฟื้นคืนชีพของพระเยซู (วันที่เปลี่ยนทุกปี)', en: 'The resurrection of Jesus (the date moves every year)' } },
            { front: { th: 'วันพ่อแห่งชาติ / วันแม่แห่งชาติ', en: "Thai Father's Day / Mother's Day" }, back: { th: '5 ธันวาคม / 12 สิงหาคม', en: '5 December / 12 August' } },
            { front: { th: 'วันรัฐธรรมนูญ / วันจักรี', en: 'Constitution Day / Chakri Day' }, back: { th: '10 ธันวาคม / 6 เมษายน', en: '10 December / 6 April' } },
            { front: { th: 'Expo 2025 / Expo 2030', en: 'Expo 2025 / Expo 2030' }, back: { th: 'โอซากา ญี่ปุ่น / ริยาด ซาอุดีอาระเบีย', en: 'Osaka, Japan / Riyadh, Saudi Arabia' } },
            { front: { th: 'ฟุตบอลโลก 2026', en: 'FIFA World Cup 2026' }, back: { th: 'เจ้าภาพสหรัฐฯ แคนาดา เม็กซิโก (48 ทีม) · แชมป์ **สเปน** ชนะอาร์เจนตินา 1–0 (ต่อเวลา) 19 ก.ค. 2026', en: 'Hosts USA, Canada and Mexico (48 teams) · champions **Spain**, 1–0 over Argentina after extra time, 19 Jul 2026' } },
            { front: { th: 'วัตถุดิบหลักของ SAF ตอนนี้', en: 'Main SAF feedstock today' }, back: { th: 'น้ำมันใช้แล้ว ไขมันสัตว์ (กระบวนการ HEFA)', en: 'Used cooking oil and animal fats (the HEFA process)' } },
          ],
        },
        {
          kind: 'asof',
          asOf: RESEARCHED_AT,
          body: {
            th: '- **ผู้นำ:** ประธานาธิบดีสหรัฐฯ Donald Trump (คนที่ 47, สมัยที่ 2) · ประธานาธิบดีจีน สี จิ้นผิง · ประธานาธิบดีฝรั่งเศส Emmanuel Macron · นายกฯ อังกฤษ **Andy Burnham** (รับตำแหน่ง 20 ก.ค. 2026 ต่อจาก Keir Starmer) · นายกฯ ญี่ปุ่น **ทาคาอิจิ ซานาเอะ (Sanae Takaichi)** นายกฯ หญิงคนแรกของญี่ปุ่น · นายกฯ อิสราเอล Benjamin Netanyahu · ผู้บริหารสูงสุดฮ่องกง John Lee\n- **UN:** António Guterres หมดวาระ 31 ธ.ค. 2026 · ต้นปี 2027 ยังไม่ได้เลขาธิการคนใหม่ ตรวจชื่อก่อนสอบ\n- **ไทย:** นายกฯ **อนุทิน ชาญวีรกูล** (เข้ารับตำแหน่งครั้งแรก ก.ย. 2025 · หลังเลือกตั้ง 8 ก.พ. 2026 ที่พรรคภูมิใจไทยได้ที่นั่งมากที่สุด สภาเลือกอีกครั้ง 19 มี.ค. 2026) ตรวจชื่อรัฐมนตรีคมนาคมล่าสุดด้วย\n- **ASEAN:** ติมอร์-เลสเตเป็นสมาชิกลำดับที่ 11 (ต.ค. 2025) · ประธาน 2026 ฟิลิปปินส์ → **2027 สิงคโปร์** (ครบ 60 ปีอาเซียน)\n- **โครงการใหญ่ของไทย:** แลนด์บริดจ์ (ชุมพร–ระนอง), รถไฟความเร็วสูงเชื่อม 3 สนามบิน (EEC), ขยายสุวรรณภูมิและอู่ตะเภา\n- **เทรนด์เศรษฐกิจ:** Generative AI / ปัญญาประดิษฐ์ และศูนย์ข้อมูล',
            en: '- **Leaders:** US President Donald Trump (47th, second term) · China’s President Xi Jinping · France’s President Emmanuel Macron · UK Prime Minister **Andy Burnham** (took office 20 Jul 2026, succeeding Keir Starmer) · Japan’s Prime Minister **Sanae Takaichi**, Japan’s first female PM · Israel’s Prime Minister Benjamin Netanyahu · Hong Kong Chief Executive John Lee\n- **UN:** António Guterres’s term ended on 31 Dec 2026; in early 2027 no successor had been chosen yet. Check the name before the exam.\n- **Thailand:** Prime Minister **Anutin Charnvirakul** (first took office Sept 2025; after the 8 Feb 2026 election, where Bhumjaithai won the most seats, parliament re-elected him on 19 Mar 2026). Also check the current Transport Minister.\n- **ASEAN:** Timor-Leste became the 11th member (Oct 2025). Chair 2026 the Philippines → **2027 Singapore** (ASEAN’s 60th anniversary).\n- **Thai mega-projects:** the Land Bridge (Chumphon–Ranong), the high-speed rail linking three airports (EEC), Suvarnabhumi and U-Tapao expansion\n- **Economic trend:** generative AI and data centres',
          },
        },
        {
          kind: 'heading',
          text: { th: 'ข่าวรอบตัวสำหรับสอบ 2027 (อัปเดต ธ.ค. 2026)', en: 'News for the 2027 exam (updated Dec 2026)' },
        },
        {
          kind: 'table',
          caption: { th: 'ข่าวที่น่าจะออกสอบ ตรวจซ้ำอีกครั้งก่อนวันสอบ', en: 'Stories likely to be asked: check again before exam day' },
          head: [{ th: 'หัวข้อ', en: 'Topic' }, { th: 'สิ่งที่ต้องจำ', en: 'What to remember' }],
          rows: [
            [{ th: 'การบินไทย', en: 'Thai Airways' }, { th: 'CEO หญิงคนแรก วรางคณา ลือโรจน์วงศ์ (เริ่มต้นปี 2027) · ชาย เอี่ยมศิริ พ้นตำแหน่ง ต.ค. 2026 · ออกจากแผนฟื้นฟู มิ.ย. 2025 · หุ้นกลับมาเทรด ส.ค. 2025', en: 'First female CEO Varangkana Luerojvong (from early 2027) · Chai Eamsiri removed Oct 2026 · rehabilitation ended June 2025 · shares back on the SET Aug 2025' }],
            [{ th: 'น้ำท่วมกรุงเทพฯ 2026', en: 'Bangkok floods 2026' }, { th: 'ปลาย ก.ย. 2026 ฝนราว 300 มม. ใน 1–2 วัน กทม. ประกาศทั้ง 50 เขตเป็นพื้นที่ภัยพิบัติ สุวรรณภูมิเปิดบินแต่สัมภาระตกค้างหลายพันใบ', en: 'Late Sept 2026: about 300 mm of rain in 1–2 days; all 50 Bangkok districts declared disaster zones; Suvarnabhumi stayed open but thousands of bags were stranded' }],
            [{ th: 'Star Alliance', en: 'Star Alliance' }, { th: 'ITA Airways (อิตาลี) เข้าร่วม 1 เม.ย. 2026 เป็นสมาชิกที่ 26', en: 'ITA Airways (Italy) joined on 1 Apr 2026 as the 26th member' }],
            [{ th: 'Skytrax 2026', en: 'Skytrax 2026' }, { th: 'สายการบินยอดเยี่ยมของโลก: Singapore Airlines (อันดับ 2 Qatar, 3 Cathay) · สนามบินยอดเยี่ยม: ชางงี สิงคโปร์', en: 'World’s best airline: Singapore Airlines (2nd Qatar, 3rd Cathay) · best airport: Singapore Changi' }],
            [{ th: 'IATA AGM', en: 'IATA AGM' }, { th: '2026 ริโอเดจาเนโร บราซิล (LATAM เจ้าภาพ) · 2027 เซี่ยเหมิน จีน (Xiamen Airlines เจ้าภาพ 30 พ.ค.–1 มิ.ย. 2027)', en: '2026 Rio de Janeiro, Brazil (hosted by LATAM) · 2027 Xiamen, China (hosted by Xiamen Airlines, 30 May–1 Jun 2027)' }],
            ['ICAO', { th: 'ประธานคณะมนตรี (Council President) **โอนุมะ โทชิยูกิ** (ญี่ปุ่น) วาระ 2026–2028 · เลขาธิการ Juan Carlos Salazar (วาระที่ 2 เริ่ม ส.ค. 2024) · สมัชชาครั้งที่ 42 ก.ย.–ต.ค. 2025', en: 'Council President **Toshiyuki Onuma** (Japan), term 2026–2028 · Secretary General Juan Carlos Salazar (second term from Aug 2024) · 42nd Assembly Sept–Oct 2025' }],
            [{ th: 'SAF ในไทย', en: 'SAF in Thailand' }, { th: 'เริ่มผสม SAF ราว 1% ตั้งแต่ 1 ม.ค. 2026 (เที่ยวบินระหว่างประเทศ) บางจากผลิต SAF จากน้ำมันใช้แล้วที่โรงกลั่นพระโขนง', en: 'About 1% SAF blending from 1 Jan 2026 (international flights); Bangchak makes SAF from used cooking oil at its Phra Khanong refinery' }],
            [{ th: 'การประชุมใหญ่', en: 'Summits' }, { th: 'APEC 2026 จีน (เซินเจิ้น) → 2027 เวียดนาม (ฟูก๊วก) · ASEAN 2027 สิงคโปร์ · G20 2026 สหรัฐฯ (ไมแอมี)', en: 'APEC 2026 China (Shenzhen) → 2027 Vietnam (Phu Quoc) · ASEAN 2027 Singapore · G20 2026 USA (Miami)' }],
            [{ th: 'รางวัล', en: 'Awards' }, { th: 'โนเบลสันติภาพ 2025 María Corina Machado (เวเนซุเอลา) · 2026 Navi Pillay (แอฟริกาใต้) · TIME Person of the Year 2026: Dario Amodei', en: 'Nobel Peace Prize 2025 María Corina Machado (Venezuela) · 2026 Navi Pillay (South Africa) · TIME Person of the Year 2026: Dario Amodei' }],
            [{ th: 'กีฬา', en: 'Sport' }, { th: 'ฟุตบอลโลก 2026 แชมป์สเปน · โอลิมปิกฤดูหนาว 2026 มิลาน-กอร์ตินา อิตาลี · โอลิมปิก 2028 ลอสแอนเจลิส', en: 'World Cup 2026 won by Spain · Winter Olympics 2026 Milan–Cortina, Italy · Olympics 2028 Los Angeles' }],
          ],
        },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'CEO การบินไทย (2027)', en: 'Thai Airways CEO (2027)' }, back: { th: 'วรางคณา ลือโรจน์วงศ์ (CEO หญิงคนแรก)', en: 'Varangkana Luerojvong (first female CEO)' } },
            { front: { th: 'นายกรัฐมนตรีไทย (ธ.ค. 2026)', en: 'Thai Prime Minister (Dec 2026)' }, back: { th: 'อนุทิน ชาญวีรกูล', en: 'Anutin Charnvirakul' } },
            { front: { th: 'นายกฯ อังกฤษ (ตั้งแต่ ก.ค. 2026)', en: 'UK Prime Minister (since Jul 2026)' }, back: { th: 'Andy Burnham', en: 'Andy Burnham' } },
            { front: { th: 'นายกฯ ญี่ปุ่น', en: 'Japanese Prime Minister' }, back: { th: 'ทาคาอิจิ ซานาเอะ (Sanae Takaichi)', en: 'Sanae Takaichi' } },
            { front: { th: 'ประธานอาเซียน 2027', en: 'ASEAN chair 2027' }, back: { th: 'สิงคโปร์ (ครบรอบ 60 ปีอาเซียน)', en: 'Singapore (ASEAN’s 60th anniversary)' } },
            { front: { th: 'เจ้าภาพ APEC 2027', en: 'APEC 2027 host' }, back: { th: 'เวียดนาม', en: 'Vietnam' } },
            { front: { th: 'สมาชิกใหม่ล่าสุดของ Star Alliance', en: 'Newest Star Alliance member' }, back: { th: 'ITA Airways (1 เม.ย. 2026) รวมเป็น 26 สาย', en: 'ITA Airways (1 Apr 2026), making 26' } },
            { front: { th: 'Skytrax World’s Best Airline 2026', en: 'Skytrax World’s Best Airline 2026' }, back: { th: 'Singapore Airlines', en: 'Singapore Airlines' } },
            { front: { th: 'ประธานคณะมนตรี ICAO (2026–2028)', en: 'ICAO Council President (2026–2028)' }, back: { th: 'โอนุมะ โทชิยูกิ (ญี่ปุ่น)', en: 'Toshiyuki Onuma (Japan)' } },
            { front: { th: 'IATA AGM 2027', en: 'IATA AGM 2027' }, back: { th: 'เซี่ยเหมิน จีน', en: 'Xiamen, China' } },
          ],
        },
        {
          kind: 'check',
          q: {
            th: 'ประเทศใดดำรงตำแหน่งประธานอาเซียนในปี 2027',
            en: 'Which country chairs ASEAN in 2027?',
          },
          choices: ['Philippines', 'Singapore', 'Thailand', 'Malaysia'],
          answer: 1,
          why: {
            th: 'สิงคโปร์รับต่อจากฟิลิปปินส์ (2026) และปี 2027 เป็นปีครบรอบ 60 ปีของอาเซียน (ตั้ง 8 ส.ค. 1967 ที่กรุงเทพฯ)',
            en: 'Singapore takes over from the Philippines (2026), and 2027 is ASEAN’s 60th anniversary (founded 8 Aug 1967 in Bangkok).',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'สายการบินใดเข้าร่วม Star Alliance ในปี 2026',
            en: 'Which airline joined Star Alliance in 2026?',
          },
          choices: ['ITA Airways', 'SAS', 'Vietnam Airlines', 'Emirates'],
          answer: 0,
          why: {
            th: 'ITA Airways (สายการบินแห่งชาติอิตาลี ที่ Lufthansa Group ถือหุ้น) เข้าร่วม 1 เม.ย. 2026 ส่วน SAS ออกไป SkyTeam ปี 2024 Vietnam Airlines อยู่ SkyTeam และ Emirates ไม่อยู่ในพันธมิตรใด',
            en: 'ITA Airways (Italy’s national carrier, part-owned by the Lufthansa Group) joined on 1 Apr 2026. SAS left for SkyTeam in 2024, Vietnam Airlines is SkyTeam, and Emirates is in no alliance.',
          },
        },
        {
          kind: 'check',
          q: {
            th: 'การประชุมประจำปีของ World Economic Forum จัดที่ประเทศใด',
            en: 'Which country hosts the annual World Economic Forum meeting?',
          },
          choices: ['Switzerland', 'Germany', 'Singapore', { th: 'สหราชอาณาจักร', en: 'United Kingdom' }],
          answer: 0,
          why: {
            th: 'จัดที่เมืองดาวอส (Davos) สวิตเซอร์แลนด์ทุกเดือนมกราคม (2025 ข้อ 54 ตัวเลือก “London” เป็นชื่อเมือง ไม่ใช่ประเทศ)',
            en: 'It meets in Davos, Switzerland, every January. (In 2025 Q54 the choice “London” was a city, not a country.)',
          },
        },
        {
          kind: 'tip',
          pose: 'hello',
          body: {
            th: 'สองสัปดาห์ก่อนสอบ ทำ “ชีตข่าว” หน้าเดียว: ผู้นำ 10 ประเทศหลัก, เจ้าภาพงานใหญ่ปีนี้, ข่าวการบิน (สายการบินใหม่ เครื่องบินใหม่ อุบัติเหตุ), ข่าวการบินไทย และวันสำคัญในเดือนที่สอบ',
            en: 'Two weeks before the exam, make a one-page news sheet: leaders of the 10 main countries, this year’s big-event hosts, aviation news (new airlines, aircraft, accidents), Thai Airways news, and special days in the exam month.',
          },
        },
        {
          kind: 'see',
          to: 'tutor/gk/current-affairs-2027',
          label: { th: 'ข่าวรอบตัว 2027 (Tutor)', en: 'Current affairs 2027 (Tutor)' },
        },
      ],
    },
  ],
};

