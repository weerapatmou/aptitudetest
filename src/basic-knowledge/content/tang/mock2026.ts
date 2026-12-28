import type { Bi, Choice, ExamSet } from '../../types';

// GK Mock 2026: 40 new questions in the four-part structure of the 2026 GK mock
// (TG & Star Alliance · aviation basics · geography & weather · current events
// & SAF). Written fresh for this site; no question is taken from the mock.

const NOTA: Choice = { th: 'ไม่มีข้อใดถูก', en: 'None of the above' };

const asOf = (th: string, en: string): Bi => ({
  th: `ข้อมูล ณ ปี 2026 ตรวจสอบอีกครั้งก่อนสอบ · ${th}`,
  en: `As of 2026, check again before the exam · ${en}`,
});

import { researchedNote } from '../researched';

const G = (id: string) => `tang/gk/${id}`;

export const gkMock2026: ExamSet = {
  id: 'gk-mock-2026',
  title: { th: 'GK Mock 2026 (40 ข้อ)', en: 'GK Mock 2026 (40 questions)' },
  blurb: {
    th: 'ชุดฝึก General Knowledge 40 ข้อ แบ่ง 4 ส่วนตามแนวข้อสอบปี 2026: การบินไทยและ Star Alliance · ความรู้การบินพื้นฐาน · ภูมิศาสตร์และสภาพอากาศ · ข่าวปัจจุบันและเชื้อเพลิงการบินยั่งยืน (SAF) ข้อทั้งหมดเขียนใหม่ ไม่ใช่ข้อสอบจริง ข้อที่ข้อมูลเปลี่ยนได้มีหมายเหตุ',
    en: 'A 40-question General Knowledge set in the four parts of the 2026 pattern: Thai Airways & Star Alliance · aviation basics · geography & weather · current events & Sustainable Aviation Fuel (SAF). Every question is new, not from a real paper. Facts that can change are marked.',
  },
  minutes: 40,
  sections: [
    // ─────────────────────── Part 1: Thai Airways & Star Alliance ──────────────────────
    {
      id: 'tg',
      title: { th: 'ส่วนที่ 1: การบินไทยและ Star Alliance', en: 'Part 1: Thai Airways & Star Alliance' },
      questions: [
        {
          id: 't1',
          q: { en: 'What is Thai Airways International’s three-letter ICAO airline designator?', th: 'รหัสสายการบิน 3 ตัวอักษรตามมาตรฐาน ICAO ของการบินไทยคืออะไร' },
          choices: ['THA', 'TGA', 'THI', 'TAI', NOTA],
          answer: 0,
          explain: {
            th: 'การบินไทยมีรหัส IATA 2 ตัว **TG** และรหัส ICAO 3 ตัว **THA** (IATA ใช้บนตั๋วและป้ายเที่ยวบิน ส่วน ICAO ใช้ในแผนการบินและการควบคุมจราจรทางอากาศ)',
            en: 'THAI’s two-letter IATA code is **TG** and its three-letter ICAO code is **THA**. IATA codes go on tickets and flight boards; ICAO codes on flight plans and in air traffic control.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't2',
          q: { en: 'What radiotelephony call sign do Thai Airways flights use with air traffic control?', th: 'เที่ยวบินของการบินไทยใช้ call sign ใดในการติดต่อกับหน่วยควบคุมจราจรทางอากาศ' },
          choices: ['THAI', 'SIAM', 'ORCHID', 'TANGO GOLF', NOTA],
          answer: 0,
          explain: {
            th: 'call sign คือ **"THAI"** เช่น TG 930 จะเรียกทางวิทยุว่า "THAI nine three zero"',
            en: 'The call sign is **"THAI"**: flight TG 930 is called "THAI nine three zero" on the radio.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't3',
          q: { en: 'Which airport is Thai Airways’ main hub?', th: 'ท่าอากาศยานใดเป็นศูนย์กลาง (hub) หลักของการบินไทย' },
          choices: ['Don Mueang (DMK)', 'Suvarnabhumi (BKK)', 'U-Tapao (UTP)', 'Chiang Mai (CNX)', NOTA],
          answer: 1,
          explain: {
            th: 'hub หลักคือ **ท่าอากาศยานสุวรรณภูมิ** รหัส IATA BKK / ICAO VTBS เปิดใช้ปี 2549 ส่วนดอนเมือง (DMK/VTBD) เป็นฐานของสายการบินต้นทุนต่ำเป็นส่วนใหญ่',
            en: 'The main hub is **Suvarnabhumi** (IATA BKK, ICAO VTBS), opened in 2006. Don Mueang (DMK/VTBD) is now mostly a low-cost base.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't4',
          q: { en: 'In which year was Star Alliance founded?', th: 'Star Alliance ก่อตั้งขึ้นในปีใด' },
          choices: ['1992', '1995', '1997', '2000', '2003'],
          answer: 2,
          explain: {
            th: 'Star Alliance ก่อตั้ง **14 พฤษภาคม 1997 (2540)** เป็นพันธมิตรสายการบินแห่งแรกของโลก ผู้ก่อตั้ง 5 สายคือ การบินไทย Air Canada Lufthansa SAS และ United',
            en: 'Star Alliance was founded on **14 May 1997**, the world’s first airline alliance, by THAI, Air Canada, Lufthansa, SAS and United.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't5',
          q: { en: 'In which city is Star Alliance’s head office?', th: 'สำนักงานใหญ่ของ Star Alliance ตั้งอยู่ที่เมืองใด' },
          choices: ['Frankfurt', 'Singapore', 'Chicago', 'Montreal', NOTA],
          answer: 0,
          explain: {
            th: 'สำนักงานใหญ่อยู่ที่ **แฟรงก์เฟิร์ต เยอรมนี** และตั้งแต่ปี 2021 มีสำนักงานแห่งที่ 2 ที่ Changi Business Park สิงคโปร์ (ตัวลวง) ส่วนมอนทรีออลคือที่ตั้งของ ICAO',
            en: 'The head office is in **Frankfurt, Germany**. Since 2021 there is a second office at Changi Business Park, Singapore (the trap). Montreal is ICAO’s home.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't6',
          q: {
            en: 'Thai Airways International began in 1960 as a joint venture between Thai Airways Company and which foreign airline?',
            th: 'การบินไทยเริ่มต้นในปี 1960 จากการร่วมทุนระหว่างบริษัทเดินอากาศไทยกับสายการบินต่างชาติใด',
          },
          choices: ['Lufthansa', 'Scandinavian Airlines System (SAS)', 'KLM', 'BOAC', NOTA],
          answer: 1,
          explain: {
            th: 'ร่วมทุนกับ **SAS** (ถือหุ้น 30%) ซึ่งช่วยด้านการบริหาร การฝึกอบรม และการตลาดช่วงแรก จนรัฐบาลไทยซื้อหุ้นคืนทั้งหมดในปี 2520 (1977)',
            en: 'The partner was **SAS** (30% stake), which supplied management, training and marketing in the early years until the Thai government bought out its share in 1977.',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't7',
          q: { en: 'Which of these airlines is a Star Alliance member?', th: 'สายการบินใดต่อไปนี้เป็นสมาชิก Star Alliance' },
          choices: ['Singapore Airlines', 'Cathay Pacific', 'Emirates', 'Qatar Airways', 'Garuda Indonesia'],
          answer: 0,
          explain: {
            th: '**Singapore Airlines** เป็นสมาชิก Star Alliance (เข้าร่วมปี 2000) ส่วน Cathay Pacific และ Qatar Airways อยู่ oneworld, Garuda Indonesia อยู่ SkyTeam และ Emirates ไม่ได้อยู่ในพันธมิตรใด',
            en: '**Singapore Airlines** is in Star Alliance (since 2000). Cathay Pacific and Qatar Airways are oneworld, Garuda Indonesia is SkyTeam, and Emirates belongs to no alliance.',
          },
          note: researchedNote('Star Alliance มี 26 สายหลัง ITA Airways เข้าร่วม 1 เม.ย. 2026', 'Star Alliance has 26 members after ITA Airways joined on 1 Apr 2026'),
          lesson: G('thai-airways'),
        },
        {
          id: 't8',
          q: {
            en: 'Which Thai Airways subsidiary, operating Airbus A320s on regional routes, had its flights moved into THAI’s own operation in 2024?',
            th: 'สายการบินลูกของการบินไทยที่ใช้ Airbus A320 บินเส้นทางภูมิภาค และถูกรวมเข้ามาให้การบินไทยทำการบินเองในปี 2024 คือสายการบินใด',
          },
          choices: ['Thai AirAsia', 'Thai Smile', 'Nok Air', 'Thai Lion Air', NOTA],
          answer: 1,
          explain: {
            th: '**ไทยสมายล์ (Thai Smile)** ตั้งปี 2555 เพื่อบินเส้นทางระยะสั้น-กลาง ต่อมาในแผนฟื้นฟูได้รวมเที่ยวบินและเครื่อง A320 เข้ามาเป็นของการบินไทยตั้งแต่ปี 2024 ส่วนนกแอร์เคยมีการบินไทยถือหุ้น แต่ไม่ใช่บริษัทลูกที่ถูกรวมเข้ามา',
            en: '**Thai Smile**, set up in 2012 for short- and medium-haul routes, had its flights and A320s folded into THAI from 2024 under the rehabilitation plan. THAI once held shares in Nok Air, but Nok Air was not merged in.',
          },
          note: asOf('ฝูงบินและแบรนด์เปลี่ยนได้', 'fleet and brands can change'),
          lesson: G('thai-airways'),
        },
        {
          id: 't9',
          q: { en: 'The Thai Airways logo and its “Royal Orchid” branding are based on which flower?', th: 'โลโก้และแบรนด์ "Royal Orchid" ของการบินไทยได้แรงบันดาลใจจากดอกไม้ชนิดใด' },
          choices: [
            { th: 'ดอกบัว (Lotus)', en: 'Lotus' },
            { th: 'ดอกกล้วยไม้ (Orchid)', en: 'Orchid' },
            { th: 'ดอกราชพฤกษ์ (Golden shower)', en: 'Golden shower (ratchaphruek)' },
            { th: 'ดอกมะลิ (Jasmine)', en: 'Jasmine' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: 'โลโก้รูป **กล้วยไม้** สีม่วง ทอง และชมพูบานเย็น สะท้อนความเป็นไทย ชื่อโปรแกรมสะสมไมล์ Royal Orchid Plus และบริการ Royal Silk/Royal First ก็มาจากแนวคิดเดียวกัน (ราชพฤกษ์คือดอกไม้ประจำชาติ เป็นตัวลวง)',
            en: 'The logo is a stylised **orchid** in purple, gold and magenta. The Royal Orchid Plus frequent-flyer programme and the Royal Silk/Royal First cabins share the theme. (The golden shower is Thailand’s national flower: the trap.)',
          },
          lesson: G('thai-airways'),
        },
        {
          id: 't10',
          q: { en: 'On which stock exchange are Thai Airways’ shares listed?', th: 'หุ้นของการบินไทยจดทะเบียนซื้อขายในตลาดหลักทรัพย์ใด' },
          choices: ['Stock Exchange of Thailand (SET)', 'Singapore Exchange (SGX)', 'New York Stock Exchange', 'Hong Kong Stock Exchange', NOTA],
          answer: 0,
          explain: {
            th: 'การบินไทยจดทะเบียนใน **ตลาดหลักทรัพย์แห่งประเทศไทย (SET)** ตั้งแต่ปี 2534 ช่วงแผนฟื้นฟูกิจการหุ้นถูกพักการซื้อขาย และเป้าหมายสำคัญช่วง 2025–2026 คือออกจากแผนฟื้นฟูและกลับมาซื้อขาย',
            en: 'THAI has been listed on the **Stock Exchange of Thailand (SET)** since 1991. Trading was suspended during the rehabilitation plan; exiting the plan and resuming trading was the key goal in 2025–2026.',
          },
          note: researchedNote('ศาลยกเลิกแผนฟื้นฟู 16 มิ.ย. 2025 และหุ้นกลับมาซื้อขายใน SET 4 ส.ค. 2025', 'the court ended the rehabilitation on 16 June 2025 and shares resumed SET trading on 4 Aug 2025'),
          lesson: G('thai-airways'),
        },
      ],
    },

    // ───────────────────────────── Part 2: Aviation basics ─────────────────────────────
    {
      id: 'aviation',
      title: { th: 'ส่วนที่ 2: ความรู้การบินพื้นฐาน', en: 'Part 2: Aviation basics' },
      questions: [
        {
          id: 'a1',
          q: { en: 'What is the main purpose of extending the flaps for takeoff and landing?', th: 'การกางแฟลป (flaps) ตอนวิ่งขึ้นและร่อนลงมีจุดประสงค์หลักเพื่ออะไร' },
          choices: [
            { th: 'เพิ่มแรงยกที่ความเร็วต่ำ (และเพิ่มแรงต้าน)', en: 'To increase lift at low speed (also adding drag)' },
            { th: 'เพิ่มความเร็วสูงสุดของเครื่อง', en: 'To increase the aircraft’s top speed' },
            { th: 'ควบคุมการเอียง (roll)', en: 'To control roll' },
            { th: 'ลดน้ำหนักเครื่องบิน', en: 'To reduce the aircraft’s weight' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'แฟลปที่ขอบหลังปีกเพิ่มความโค้ง (camber) และพื้นที่ปีก ทำให้ **ได้แรงยกพอที่ความเร็วต่ำ** วิ่งขึ้นและลงจอดได้ในระยะสั้นลง แรงต้านที่เพิ่มยังช่วยให้ร่อนลงชันได้โดยความเร็วไม่เพิ่ม การเอียงเป็นหน้าที่ของ aileron',
            en: 'Trailing-edge flaps add camber and area, giving **enough lift at low speed** for shorter takeoffs and landings. The extra drag also allows a steeper approach without speeding up. Roll is the ailerons’ job.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a2',
          q: { en: 'Why are ground spoilers raised just after touchdown?', th: 'ทำไมจึงกาง ground spoiler ทันทีหลังล้อแตะพื้น' },
          choices: [
            { th: 'ลดแรงยกและเพิ่มแรงต้าน ให้น้ำหนักลงล้อและเบรกได้ผล', en: 'To dump lift and add drag, putting weight on the wheels so the brakes work' },
            { th: 'เพิ่มแรงยกเผื่อต้องบินขึ้นใหม่', en: 'To increase lift in case of a go-around' },
            { th: 'ระบายความร้อนเครื่องยนต์', en: 'To cool the engines' },
            { th: 'ช่วยเลี้ยวบนทางขับ', en: 'To help steer on the taxiway' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'spoiler ยกขึ้นบนผิวปีกเพื่อ **ทำลายแรงยกและเพิ่มแรงต้าน** น้ำหนักจึงกดลงล้อ เบรกล้อเกาะถนนได้ดี ระหว่างบินยังใช้เป็น speed brake และช่วย aileron เอียงเครื่อง',
            en: 'Spoilers pop up on top of the wing to **kill lift and add drag**, so weight settles on the wheels and the brakes grip. In flight they also serve as speed brakes and help the ailerons roll.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a3',
          q: { en: 'To a pilot on final approach, what colour are the runway threshold lights?', th: 'สำหรับนักบินที่กำลังร่อนลง ไฟหัวทางวิ่ง (runway threshold lights) เป็นสีอะไร' },
          choices: [
            { th: 'เขียว', en: 'Green' },
            { th: 'แดง', en: 'Red' },
            { th: 'น้ำเงิน', en: 'Blue' },
            { th: 'เหลืองอำพัน', en: 'Amber' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'ไฟ threshold เป็น **สีเขียว** มองจากด้านที่บินเข้ามา (ด้านหลังของไฟชุดเดียวกันเป็นสีแดงคือไฟปลายทางวิ่ง) ไฟขอบทางวิ่งสีขาว ไฟขอบทางขับสีน้ำเงิน ไฟกลางทางขับสีเขียว',
            en: 'Threshold lights show **green** towards approaching aircraft (their back side shows red as runway-end lights). Runway edge lights are white, taxiway edge lights blue, and taxiway centreline lights green.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a4',
          q: { en: 'On approach, a pilot sees all four PAPI lights red. What does this mean?', th: 'ขณะร่อนลง นักบินเห็นไฟ PAPI เป็นสีแดงทั้ง 4 ดวง หมายความว่าอะไร' },
          choices: [
            { th: 'ต่ำกว่ามุมร่อนมาก', en: 'Well below the glide path' },
            { th: 'อยู่บนมุมร่อนพอดี', en: 'Exactly on the glide path' },
            { th: 'สูงกว่ามุมร่อนมาก', en: 'Well above the glide path' },
            { th: 'ทางวิ่งปิด', en: 'The runway is closed' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'PAPI: ขาว 4 = สูงมาก, ขาว 3 แดง 1 = สูงเล็กน้อย, ขาว 2 แดง 2 = พอดี (ราว 3°), ขาว 1 แดง 3 = ต่ำเล็กน้อย, **แดง 4 = ต่ำมาก** ต้องเพิ่มความสูงทันที จำว่า "Red over red, you’re dead"',
            en: 'PAPI: 4 white = well high, 3 white 1 red = slightly high, 2 and 2 = on slope (about 3°), 1 white 3 red = slightly low, **4 red = well low**: climb now. Memory aid: "red over red, you’re dead".',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a5',
          q: { en: 'What causes a wing to stall?', th: 'อะไรทำให้ปีกเกิดอาการร่วงหล่น (stall)' },
          choices: [
            { th: 'มุมปะทะ (angle of attack) เกินมุมวิกฤต', en: 'Exceeding the critical angle of attack' },
            { th: 'เครื่องยนต์ดับเท่านั้น', en: 'Only an engine failure' },
            { th: 'บินสูงเกินเพดานบิน', en: 'Flying above the service ceiling' },
            { th: 'ความเร็วสูงเกินไป', en: 'Flying too fast' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'stall เกิดเมื่อ **มุมปะทะเกินมุมวิกฤต** (ราว 15–18° สำหรับปีกทั่วไป) อากาศแยกตัวจากผิวบนปีก แรงยกลดฮวบ เกิดได้ทุกความเร็วและทุกท่าทาง ความเร็ว stall ที่ระบุในคู่มือใช้ได้เฉพาะที่น้ำหนักและ load factor นั้น',
            en: 'A stall happens when the wing **exceeds its critical angle of attack** (around 15–18° for typical wings): airflow separates from the upper surface and lift collapses. It can happen at any speed or attitude; a published stall speed holds only for that weight and load factor.',
          },
          lesson: 'tang/physics/flight-physics',
        },
        {
          id: 'a6',
          q: { en: 'What is the Mach number?', th: 'เลขมัค (Mach number) คืออะไร' },
          choices: [
            { th: 'ความเร็วจริง (TAS) หารด้วยความเร็วเสียงที่ระดับนั้น', en: 'True airspeed divided by the local speed of sound' },
            { th: 'ความเร็วเสียงหารด้วยความเร็วจริง', en: 'The speed of sound divided by true airspeed' },
            { th: 'ความเร็วเทียบกับพื้นดิน', en: 'Speed relative to the ground' },
            { th: 'ความเร็วที่อ่านได้จากมาตรวัด (IAS) คูณ 2', en: 'Indicated airspeed times 2' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: '`M = TAS / a` โดย a คือความเร็วเสียงที่ระดับนั้น ซึ่งขึ้นกับอุณหภูมิ ยิ่งสูงยิ่งหนาว ความเร็วเสียงยิ่งลด เช่น cruise M0.85 ราว 490 kt TAS ที่ FL370 เครื่องเจ็ตจึงใช้ Mach ในระดับสูง',
            en: '`M = TAS / a`, where a is the local speed of sound, which depends on temperature: colder air higher up means a lower a. M0.85 at FL370 is roughly 490 kt TAS, which is why jets fly Mach at altitude.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a7',
          q: { en: 'An aircraft lines up on runway 27. Approximately which magnetic heading is it pointing?', th: 'เครื่องบินตั้งลำบนทางวิ่ง 27 หัวเครื่องชี้ทิศแม่เหล็กประมาณกี่องศา' },
          choices: ['027°', '090°', '270°', '360°', NOTA],
          answer: 2,
          explain: {
            th: 'เลขทางวิ่ง = ทิศแม่เหล็กหาร 10 ปัดเศษ: ทางวิ่ง 27 ≈ **270°** (ทิศตะวันตก) อีกปลายของทางวิ่งเดียวกันคือ 09 (090°) ต่างกัน 18 เสมอ',
            en: 'Runway numbers are the magnetic heading divided by 10 and rounded: runway 27 ≈ **270°** (west). The other end is 09 (090°); the two always differ by 18.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a8',
          q: { en: 'What colour are flight data and cockpit voice recorders ("black boxes") painted?', th: '"กล่องดำ" (flight data recorder และ cockpit voice recorder) ทาสีอะไร' },
          choices: [
            { th: 'ดำ', en: 'Black' },
            { th: 'ส้มสด', en: 'Bright orange' },
            { th: 'แดงเข้ม', en: 'Dark red' },
            { th: 'เงิน', en: 'Silver' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: 'ทาสี **ส้มสด** มีแถบสะท้อนแสง เพื่อให้หาเจอในซากเครื่อง ติดตั้งที่หางเครื่องซึ่งมักเสียหายน้อยที่สุด และมีเครื่องส่งสัญญาณใต้น้ำ (ULB) ส่งสัญญาณราว 30–90 วัน',
            en: 'They are **bright orange** with reflective strips so they can be found in wreckage. They sit in the tail, which usually survives best, and carry an underwater locator beacon that pings for about 30–90 days.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a9',
          q: { en: 'Which transponder code signals a general emergency?', th: 'รหัส transponder ใดใช้แจ้งเหตุฉุกเฉินทั่วไป' },
          choices: ['7500', '7600', '7700', '1200', NOTA],
          answer: 2,
          explain: {
            th: '**7700** = ฉุกเฉินทั่วไป, 7600 = วิทยุสื่อสารขัดข้อง, 7500 = ถูกจี้เครื่อง จำว่า "75 taken alive, 76 radio fix, 77 going to heaven" (1200 คือ VFR ในสหรัฐฯ)',
            en: '**7700** = general emergency, 7600 = radio failure, 7500 = unlawful interference (hijack). Memory aid: "75 taken alive, 76 radio fix, 77 going to heaven". (1200 is US VFR.)',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 'a10',
          q: { en: 'Which flight instrument needs both pitot (ram) pressure and static pressure?', th: 'มาตรวัดการบินใดต้องใช้ทั้งความดันจากท่อพิโต (pitot) และความดันสถิต (static)' },
          choices: [
            { th: 'มาตรความสูง (Altimeter)', en: 'Altimeter' },
            { th: 'มาตรอัตราไต่/ร่อน (VSI)', en: 'Vertical speed indicator' },
            { th: 'มาตรความเร็วอากาศ (Airspeed indicator)', en: 'Airspeed indicator' },
            { th: 'มาตรท่าบิน (Attitude indicator)', en: 'Attitude indicator' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: 'มาตรความเร็ววัด **ความดันพลวัต = pitot − static** จึงต้องใช้ทั้งสอง ส่วน altimeter กับ VSI ใช้ static อย่างเดียว และ attitude indicator ใช้ไจโร ถ้าท่อ pitot และ static อุดตันพร้อมกัน มาตรความเร็วจะค้างที่ค่าเดิม',
            en: 'The airspeed indicator measures **dynamic pressure = pitot − static**, so it needs both. The altimeter and VSI use static only; the attitude indicator is gyroscopic. If pitot and static both block, airspeed freezes at its last value.',
          },
          lesson: G('aviation-basics'),
        },
      ],
    },

    // ────────────────────────── Part 3: Geography & weather ─────────────────────────
    {
      id: 'geo',
      title: { th: 'ส่วนที่ 3: ภูมิศาสตร์และสภาพอากาศ', en: 'Part 3: Geography & weather' },
      questions: [
        {
          id: 'w1',
          q: { en: 'What is the capital of New Zealand?', th: 'เมืองหลวงของนิวซีแลนด์คือเมืองใด' },
          choices: ['Auckland', 'Wellington', 'Christchurch', 'Queenstown', NOTA],
          answer: 1,
          explain: {
            th: '**เวลลิงตัน (Wellington)** ทางใต้ของเกาะเหนือ ส่วนโอ๊คแลนด์เป็นเมืองใหญ่ที่สุดและเป็นตัวลวงที่พบบ่อย',
            en: '**Wellington**, at the south of the North Island. Auckland is the largest city and the usual trap.',
          },
          lesson: G('geography'),
        },
        {
          id: 'w2',
          q: { en: 'What is the capital of Myanmar?', th: 'เมืองหลวงของเมียนมาคือเมืองใด' },
          choices: ['Yangon', 'Mandalay', 'Naypyidaw', 'Bago', NOTA],
          answer: 2,
          explain: {
            th: '**เนปิดอว์ (Naypyidaw)** เป็นเมืองหลวงตั้งแต่ปี 2005–2006 แทนย่างกุ้ง (Yangon) ซึ่งยังเป็นเมืองใหญ่ที่สุด',
            en: '**Naypyidaw** has been the capital since 2005–2006, replacing Yangon, which is still the largest city.',
          },
          lesson: G('geography'),
        },
        {
          id: 'w3',
          q: { en: 'What is the highest mountain in Thailand?', th: 'ภูเขาที่สูงที่สุดในประเทศไทยคือ' },
          choices: ['Doi Inthanon', 'Doi Chiang Dao', 'Khao Luang', 'Phu Kradueng', NOTA],
          answer: 0,
          explain: {
            th: '**ดอยอินทนนท์** จังหวัดเชียงใหม่ สูงราว 2,565 m จากระดับน้ำทะเล ส่วนดอยเชียงดาวสูงเป็นอันดับต้น ๆ รองลงมา',
            en: '**Doi Inthanon**, Chiang Mai, about 2,565 m above sea level. Doi Chiang Dao is among the next highest.',
          },
          lesson: G('geography'),
        },
        {
          id: 'w4',
          q: { en: 'Which river forms much of the border between Thailand and Laos?', th: 'แม่น้ำใดเป็นแนวพรมแดนส่วนใหญ่ระหว่างไทยกับลาว' },
          choices: ['Chao Phraya', 'Salween', 'Mekong', 'Mun', NOTA],
          answer: 2,
          explain: {
            th: '**แม่น้ำโขง (Mekong)** กั้นพรมแดนไทย-ลาวยาวหลายร้อยกิโลเมตร ส่วนสาละวิน (Salween) กั้นพรมแดนไทย-เมียนมาบางช่วง แม่น้ำมูลไหลลงโขงที่อุบลฯ',
            en: 'The **Mekong** runs along the Thai–Lao border for hundreds of kilometres. The Salween marks part of the Thai–Myanmar border, and the Mun joins the Mekong near Ubon.',
          },
          lesson: G('geography'),
        },
        {
          id: 'w5',
          q: {
            en: 'Which strait links the Andaman Sea with the South China Sea and is one of the world’s busiest shipping lanes?',
            th: 'ช่องแคบใดเชื่อมทะเลอันดามันกับทะเลจีนใต้ และเป็นเส้นทางเดินเรือที่พลุกพล่านที่สุดแห่งหนึ่งของโลก',
          },
          choices: ['Strait of Malacca', 'Strait of Hormuz', 'Bosphorus', 'Strait of Gibraltar', NOTA],
          answer: 0,
          explain: {
            th: '**ช่องแคบมะละกา** ระหว่างคาบสมุทรมลายูกับเกาะสุมาตรา ส่วน Hormuz อยู่ปากอ่าวเปอร์เซีย Bosphorus อยู่อิสตันบูล และ Gibraltar อยู่ระหว่างสเปนกับโมร็อกโก',
            en: 'The **Strait of Malacca**, between the Malay Peninsula and Sumatra. Hormuz guards the Persian Gulf, the Bosphorus runs through Istanbul, and Gibraltar lies between Spain and Morocco.',
          },
          lesson: G('geography'),
        },
        {
          id: 'w6',
          q: { en: 'Radiation fog most often forms under which conditions?', th: 'หมอกจากการแผ่รังสี (radiation fog) มักเกิดในสภาพใด' },
          choices: [
            { th: 'คืนฟ้าโปร่ง ลมสงบ ความชื้นสูง พื้นดินเย็นตัวลง', en: 'A clear, calm, humid night as the ground cools' },
            { th: 'กลางวันแดดจัด ลมแรง', en: 'A hot, windy afternoon' },
            { th: 'อากาศอุ่นชื้นพัดผ่านผิวน้ำทะเลเย็น', en: 'Warm moist air blowing over cold sea' },
            { th: 'อากาศถูกยกขึ้นตามไหล่เขา', en: 'Air forced up a mountain slope' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'คืนฟ้าโปร่ง พื้นดินแผ่รังสีความร้อนออกไป อากาศชั้นล่างเย็นลงจนถึงจุดน้ำค้าง ลมสงบทำให้ไม่ผสมกับอากาศชั้นบน มักหายไปเมื่อแดดออกตอนสาย ส่วน C คือ advection fog และ D คือ upslope fog',
            en: 'On a clear night the ground radiates heat away and the air above cools to its dew point; calm wind stops it mixing. It usually burns off by mid-morning. C describes advection fog and D upslope fog.',
          },
          lesson: G('weather'),
        },
        {
          id: 'w7',
          q: {
            en: 'In which stage of a thunderstorm are updrafts and downdrafts both present, with the heaviest rain, hail and turbulence?',
            th: 'พายุฝนฟ้าคะนองในระยะใดมีทั้งกระแสอากาศไหลขึ้นและไหลลง พร้อมฝนหนัก ลูกเห็บ และความปั่นป่วนรุนแรงที่สุด',
          },
          choices: [
            { th: 'ระยะก่อตัว (Cumulus stage)', en: 'Cumulus (developing) stage' },
            { th: 'ระยะเติบโตเต็มที่ (Mature stage)', en: 'Mature stage' },
            { th: 'ระยะสลายตัว (Dissipating stage)', en: 'Dissipating stage' },
            { th: 'ระยะก่อนก่อตัว', en: 'Pre-cumulus stage' },
            NOTA,
          ],
          answer: 1,
          explain: {
            th: 'วงจรพายุ 3 ระยะ: **cumulus** มีแต่กระแสขึ้น → **mature** ฝนเริ่มตก กระแสลงเกิดขึ้นคู่กับกระแสขึ้น อันตรายที่สุด (ลูกเห็บ microburst ฟ้าผ่า) → **dissipating** เหลือแต่กระแสลง',
            en: 'Three stages: **cumulus**, updrafts only → **mature**, rain begins and downdrafts join the updrafts, the most dangerous phase (hail, microbursts, lightning) → **dissipating**, downdrafts only.',
          },
          lesson: G('weather'),
        },
        {
          id: 'w8',
          q: { en: 'Thailand’s rainy season (about mid-May to mid-October) is driven mainly by which wind?', th: 'ฤดูฝนของไทย (ราวกลางเดือนพฤษภาคมถึงกลางเดือนตุลาคม) เกิดจากลมใดเป็นหลัก' },
          choices: [
            { th: 'ลมมรสุมตะวันตกเฉียงใต้ (Southwest monsoon)', en: 'The southwest monsoon' },
            { th: 'ลมมรสุมตะวันออกเฉียงเหนือ (Northeast monsoon)', en: 'The northeast monsoon' },
            { th: 'ลมตะวันตก (Westerlies)', en: 'The westerlies' },
            { th: 'ลมบก-ลมทะเล', en: 'Land and sea breezes' },
            NOTA,
          ],
          answer: 0,
          explain: {
            th: '**มรสุมตะวันตกเฉียงใต้** พัดความชื้นจากมหาสมุทรอินเดียเข้ามา ทำให้ฝนตกชุก ส่วนมรสุมตะวันออกเฉียงเหนือ (ราวกลาง ต.ค.–ก.พ.) นำอากาศเย็นแห้งจากจีนมา เป็นฤดูหนาว (แต่ทำให้ภาคใต้ฝั่งตะวันออกมีฝน)',
            en: 'The **southwest monsoon** carries moisture in from the Indian Ocean, bringing heavy rain. The northeast monsoon (about mid-October to February) brings cool, dry air from China, the cool season (though it rains on the southern east coast).',
          },
          lesson: G('weather'),
        },
        {
          id: 'w9',
          q: { en: 'In the International Standard Atmosphere (ISA), what are the sea-level temperature and pressure?', th: 'ในบรรยากาศมาตรฐานสากล (ISA) อุณหภูมิและความดันที่ระดับน้ำทะเลเป็นเท่าใด' },
          choices: ['15 °C, 1013.25 hPa', '0 °C, 1013.25 hPa', '15 °C, 1000 hPa', '20 °C, 29.92 hPa', NOTA],
          answer: 0,
          explain: {
            th: 'ISA ที่ระดับน้ำทะเล: **15 °C และ 1013.25 hPa (= 29.92 inHg)** ค่านี้คือค่าที่ตั้งบนมาตรความสูงเมื่อบินเหนือระดับ transition (QNE / Standard)',
            en: 'ISA at sea level: **15 °C and 1013.25 hPa (= 29.92 inHg)**. This is the altimeter setting above the transition level (QNE / standard).',
          },
          lesson: G('weather'),
          calc: { got: () => 29.92 * 33.8639, want: 1013.25, tol: 0.1 },
        },
        {
          id: 'w10',
          q: { en: 'In the ISA troposphere, by about how much does temperature fall per 1,000 ft of climb?', th: 'ในชั้นโทรโพสเฟียร์ตาม ISA อุณหภูมิลดลงประมาณเท่าใดต่อความสูงที่เพิ่ม 1,000 ft' },
          choices: ['1 °C', '2 °C', '3 °C', '6.5 °C', NOTA],
          answer: 1,
          explain: {
            th: 'อัตราลดอุณหภูมิมาตรฐาน **6.5 °C ต่อ 1 km ≈ 1.98 °C ต่อ 1,000 ft (ประมาณ 2 °C)** ตัวลวง 6.5 คือค่าต่อกิโลเมตร ตัวอย่าง ISA ที่ FL200 = 15 − 2 × 20 = −25 °C',
            en: 'The standard lapse rate is **6.5 °C per km ≈ 1.98 °C per 1,000 ft (about 2 °C)**. 6.5 is the per-kilometre trap. Example: ISA at FL200 = 15 − 2 × 20 = −25 °C.',
          },
          lesson: G('weather'),
          calc: { got: () => (6.5 * 304.8) / 1000, want: 1.98, tol: 0.005 },
        },
      ],
    },

    // ──────────────────── Part 4: Current events & Sustainable Aviation Fuel ────────────────────
    {
      id: 'current',
      title: { th: 'ส่วนที่ 4: ข่าวปัจจุบันและ SAF', en: 'Part 4: Current events & SAF' },
      questions: [
        {
          id: 's1',
          q: {
            en: 'Under the current ASTM D7566 jet fuel specification, up to what share of synthetic SAF may be blended with conventional jet fuel?',
            th: 'ตามมาตรฐาน ASTM D7566 ปัจจุบัน ผสม SAF สังเคราะห์กับน้ำมันเครื่องบินทั่วไปได้สูงสุดกี่เปอร์เซ็นต์',
          },
          choices: ['10%', '25%', '50%', '100%', NOTA],
          answer: 2,
          explain: {
            th: 'มาตรฐานปัจจุบันอนุญาตผสมได้ **สูงสุด 50%** (ขึ้นกับกระบวนการผลิต) เพราะ SAF บางชนิดขาดสารอะโรมาติกที่ช่วยให้ซีลยางในระบบเชื้อเพลิงพองตัว การบินด้วย SAF 100% ยังอยู่ในขั้นทดสอบ',
            en: 'Current specs allow **up to 50%** (depending on the production pathway), because some SAF lacks the aromatics that keep fuel-system seals swollen. 100% SAF flights are still in testing.',
          },
          note: asOf('มาตรฐานกำลังพัฒนาไปสู่ 100%', 'standards are moving towards 100%'),
          lesson: G('current-affairs'),
        },
        {
          id: 's2',
          q: { en: 'In SAF production, what does “HEFA” stand for?', th: 'ในการผลิต SAF คำว่า "HEFA" ย่อมาจากอะไร' },
          choices: [
            'Hydroprocessed Esters and Fatty Acids',
            'High-Efficiency Fuel Additive',
            'Hybrid Electric Fuel Alternative',
            'Hydrogen-Enriched Fossil Aviation fuel',
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'HEFA = **Hydroprocessed Esters and Fatty Acids** ผลิตจากน้ำมันใช้แล้ว ไขมันสัตว์ และน้ำมันพืช โดยเติมไฮโดรเจน เป็นกระบวนการที่ใช้มากที่สุดในปัจจุบัน',
            en: 'HEFA = **Hydroprocessed Esters and Fatty Acids**: used cooking oil, animal fats and plant oils treated with hydrogen. It is the most widely used pathway today.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 's3',
          q: {
            en: 'Compared with fossil jet fuel, roughly how much can SAF cut lifecycle CO₂ emissions?',
            th: 'เมื่อเทียบกับน้ำมันเครื่องบินจากฟอสซิล SAF ช่วยลดการปล่อย CO₂ ตลอดวงจรชีวิตได้ประมาณเท่าใด',
          },
          choices: [
            { th: 'ประมาณ 5%', en: 'About 5%' },
            { th: 'ประมาณ 20%', en: 'About 20%' },
            { th: 'สูงสุดราว 80% ขึ้นกับวัตถุดิบ', en: 'Up to about 80%, depending on feedstock' },
            { th: '100% เสมอ', en: 'Always 100%' },
            NOTA,
          ],
          answer: 2,
          explain: {
            th: 'SAF ยังปล่อย CO₂ ตอนเผาไหม้เท่าเดิม แต่วัตถุดิบดูดซับ CO₂ ไว้ตอนเติบโต (หรือเป็นของเสียที่นำกลับมาใช้) จึงลดได้ **สูงสุดราว 80%** ตลอดวงจรชีวิต ขึ้นกับวัตถุดิบและกระบวนการ',
            en: 'SAF still emits CO₂ when burned, but its feedstock absorbed CO₂ while growing (or is recycled waste), so lifecycle emissions fall by **up to about 80%**, depending on feedstock and process.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 's4',
          q: { en: 'What does ICAO’s scheme “CORSIA” stand for?', th: 'โครงการ "CORSIA" ของ ICAO ย่อมาจากอะไร' },
          choices: [
            'Carbon Offsetting and Reduction Scheme for International Aviation',
            'Committee on Regional Safety in Aviation',
            'Carbon Output Reporting System for Airlines',
            'Civil Organisation for Renewable Sustainable Industrial Aviation',
            NOTA,
          ],
          answer: 0,
          explain: {
            th: 'CORSIA = **Carbon Offsetting and Reduction Scheme for International Aviation** กำหนดให้สายการบินชดเชยการปล่อย CO₂ ของเที่ยวบินระหว่างประเทศที่เกินระดับฐาน การใช้ SAF นับลดภาระการชดเชยได้',
            en: 'CORSIA = **Carbon Offsetting and Reduction Scheme for International Aviation**. Airlines offset international CO₂ above a baseline; using SAF reduces what they must offset.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 's5',
          q: { en: 'Where is the International Civil Aviation Organization (ICAO) headquartered?', th: 'องค์การการบินพลเรือนระหว่างประเทศ (ICAO) มีสำนักงานใหญ่อยู่ที่ใด' },
          choices: ['Geneva, Switzerland', 'Montreal, Canada', 'Paris, France', 'New York, USA', NOTA],
          answer: 1,
          explain: {
            th: 'ICAO เป็นองค์การชำนัญพิเศษของสหประชาชาติ สำนักงานใหญ่ที่ **มอนทรีออล แคนาดา** (IATA ซึ่งเป็นสมาคมของสายการบิน ก็มีสำนักงานใหญ่ที่มอนทรีออล และสำนักงานบริหารที่เจนีวา)',
            en: 'ICAO is a UN specialised agency headquartered in **Montreal, Canada**. (IATA, the airlines’ trade association, is also based in Montreal, with executive offices in Geneva.)',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 's6',
          q: { en: 'Which 1944 treaty created ICAO and set the basic rules of international civil aviation?', th: 'สนธิสัญญาปี 1944 ฉบับใดก่อตั้ง ICAO และวางหลักการบินพลเรือนระหว่างประเทศ' },
          choices: ['Warsaw Convention', 'Chicago Convention', 'Tokyo Convention', 'Montreal Protocol', NOTA],
          answer: 1,
          explain: {
            th: '**อนุสัญญาชิคาโก (Chicago Convention, 1944)** ก่อตั้ง ICAO และมีภาคผนวก (Annex) 19 ฉบับ เช่น Annex 1 ใบอนุญาตบุคลากร, Annex 2 กฎการบิน ส่วน Warsaw (1929) ว่าด้วยความรับผิดของผู้ขนส่ง และ Montreal Protocol (1987) ว่าด้วยสารทำลายโอโซน',
            en: 'The **Chicago Convention (1944)** created ICAO; it has 19 Annexes, e.g. Annex 1 personnel licensing and Annex 2 rules of the air. Warsaw (1929) covers carrier liability; the Montreal Protocol (1987) covers ozone-depleting substances.',
          },
          lesson: G('aviation-basics'),
        },
        {
          id: 's7',
          q: { en: 'Which country hosted the 2026 Winter Olympic Games?', th: 'ประเทศใดเป็นเจ้าภาพโอลิมปิกฤดูหนาว 2026' },
          choices: ['France', 'Italy', 'Japan', 'Canada', NOTA],
          answer: 1,
          explain: {
            th: 'โอลิมปิกฤดูหนาว 2026 จัดที่ **มิลาน-กอร์ตินาดัมเปซโซ อิตาลี** (ก.พ. 2026) ส่วนฟุตบอลโลก 2026 จัดร่วมกันในสหรัฐฯ แคนาดา และเม็กซิโก',
            en: 'The 2026 Winter Olympics were held in **Milan–Cortina d’Ampezzo, Italy** (February 2026). The 2026 FIFA World Cup is co-hosted by the USA, Canada and Mexico.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 's8',
          q: { en: 'Which city will host the 2028 Summer Olympic Games?', th: 'เมืองใดเป็นเจ้าภาพโอลิมปิกฤดูร้อน 2028' },
          choices: ['Brisbane', 'Los Angeles', 'Paris', 'Tokyo', NOTA],
          answer: 1,
          explain: {
            th: '**ลอสแอนเจลิส (LA28)** ส่วนปารีสจัดปี 2024 และบริสเบนจะจัดปี 2032',
            en: '**Los Angeles (LA28)**. Paris hosted in 2024 and Brisbane will host in 2032.',
          },
          lesson: G('current-affairs'),
        },
        {
          id: 's9',
          q: { en: 'The UN climate conference COP30 (November 2025) was held in which country?', th: 'การประชุมสหประชาชาติว่าด้วยการเปลี่ยนแปลงสภาพภูมิอากาศ COP30 (พ.ย. 2025) จัดที่ประเทศใด' },
          choices: ['United Arab Emirates', 'Azerbaijan', 'Brazil', 'Egypt', NOTA],
          answer: 2,
          explain: {
            th: 'COP30 จัดที่เมือง **เบเลง (Belém) บราซิล** ปากแม่น้ำแอมะซอน ส่วน COP28 จัดที่ดูไบ (UAE) COP29 ที่บากู (อาเซอร์ไบจาน) และ COP27 ที่ชาร์มเอลชีค (อียิปต์)',
            en: 'COP30 was in **Belém, Brazil**, at the mouth of the Amazon. COP28 was in Dubai (UAE), COP29 in Baku (Azerbaijan) and COP27 in Sharm el-Sheikh (Egypt).',
          },
          note: asOf('ข่าวปัจจุบันเปลี่ยนทุกปี ทบทวนข่าวช่วง 3–4 เดือนก่อนสอบ', 'current affairs change every year; review the news of the 3–4 months before the exam'),
          lesson: G('current-affairs'),
        },
        {
          id: 's10',
          q: { en: 'Which country holds the ASEAN chairmanship in 2026?', th: 'ประเทศใดดำรงตำแหน่งประธานอาเซียนในปี 2026' },
          choices: ['Malaysia', 'Myanmar', 'Philippines', 'Thailand', NOTA],
          answer: 2,
          explain: {
            th: 'ตำแหน่งประธานอาเซียนหมุนเวียนตามลำดับตัวอักษร: 2024 ลาว, 2025 มาเลเซีย ส่วนปี 2026 เมียนมาถึงคิวแต่ไม่ได้รับตำแหน่ง **ฟิลิปปินส์** จึงเป็นประธานแทน',
            en: 'The ASEAN chair rotates alphabetically: 2024 Laos, 2025 Malaysia. Myanmar was next in line for 2026 but did not take it, so the **Philippines** is chair.',
          },
          note: researchedNote('ประธานอาเซียนปี 2027 คือสิงคโปร์ (ครบรอบ 60 ปีอาเซียน)', 'the 2027 ASEAN chair is Singapore (ASEAN’s 60th anniversary)'),
          lesson: G('current-affairs'),
        },
      ],
    },
  ],
};

