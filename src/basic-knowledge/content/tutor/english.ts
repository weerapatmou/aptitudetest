import type { Subject } from '../../types';

// Tutor · English. Topics follow the tutor pack (aviation vocabulary, a
// TOEIC-style reading and grammar section, the 2012 candidate's note on
// pacing). The passages and sentences here are written for this site.

export const tutorEnglish: Subject = {
  id: 'english',
  title: { th: 'ภาษาอังกฤษ', en: 'English' },
  blurb: {
    th: 'ศัพท์การบินและการสะกดทางวิทยุ เทคนิคอ่านเร็วให้ทันเวลา และไวยากรณ์แบบ TOEIC ที่ออกบ่อย',
    en: 'Aviation vocabulary and the radio alphabet, reading fast enough to finish, and the TOEIC-style grammar that comes up most.',
  },
  color: '#16a34a',
  lessons: [
    // ─── Aviation vocabulary ─────────────────────────────────────────────
    {
      id: 'aviation-vocab',
      title: { th: 'ศัพท์การบินและการสะกดแบบ ICAO', en: 'Aviation vocabulary and the ICAO alphabet' },
      summary: {
        th: 'ศัพท์ที่โผล่ทั้งในข้อสอบเขียนและสัมภาษณ์: ส่วนต่าง ๆ ของสนามบิน เอกสารการบิน และคำย่อ พร้อมการสะกดตัวอักษร/ตัวเลขทางวิทยุ',
        en: 'Words that turn up in both the written test and the interview: airport areas, flight documents and abbreviations, plus spelling letters and numbers on the radio.',
      },
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'การสื่อสารทางวิทยุใช้ **ตัวอักษรสะกดของ ICAO** (Alfa, Bravo, Charlie…) เพื่อไม่ให้ตัวอักษรที่เสียงคล้ายกันสับสน และตัวเลขบางตัวออกเสียงต่างจากปกติ: 3 = **Tree**, 5 = **Fife**, 9 = **Niner** ตัวเลขอ่านทีละหลัก เช่น FL350 = “flight level tree fife zero”\n\nข้อสอบเขียนชอบถามความหมายของคำย่อและคำที่ใช้ในสนามบิน ส่วนสัมภาษณ์อาจขอให้สะกดชื่อตัวเองแบบ ICAO',
            en: 'Radio calls use the **ICAO spelling alphabet** (Alfa, Bravo, Charlie…) so letters that sound alike don’t get mixed up, and some numbers are said differently: 3 = **Tree**, 5 = **Fife**, 9 = **Niner**. Numbers are read digit by digit: FL350 = “flight level tree fife zero”.\n\nThe written test likes abbreviations and airport words; the interview may ask you to spell your own name the ICAO way.',
          },
        },
        { kind: 'figure', id: 'tut2-phonetic', caption: { th: 'พิมพ์ชื่อ ทะเบียน หรือเลขเที่ยวบิน แล้วดูการอ่านแบบวิทยุ', en: 'Type a name, registration or flight number and see how it is read on the radio.' } },
        {
          kind: 'flashcards',
          cards: [
            { front: { th: 'Apron / Ramp', en: 'Apron / Ramp' }, back: { th: 'ลานจอดเครื่องบิน (ขึ้นลงผู้โดยสาร เติมน้ำมัน)', en: 'Area where aircraft park, board and refuel' } },
            { front: { th: 'Taxiway', en: 'Taxiway' }, back: { th: 'ทางขับ เชื่อมลานจอดกับทางวิ่ง', en: 'Path linking the apron and the runway' } },
            { front: { th: 'Threshold', en: 'Threshold' }, back: { th: 'จุดเริ่มต้นของทางวิ่งที่ใช้ลงจอดได้', en: 'Start of the runway usable for landing' } },
            { front: { th: 'Go-around', en: 'Go-around' }, back: { th: 'ยกเลิกการลงจอด เร่งเครื่องไต่ขึ้นใหม่', en: 'Abandoning a landing and climbing away' } },
            { front: { th: 'Holding pattern', en: 'Holding pattern' }, back: { th: 'บินวนรูปสนามแข่งรอคิว', en: 'Racetrack-shaped orbit while waiting' } },
            { front: { th: 'ETA / ETD', en: 'ETA / ETD' }, back: { th: 'เวลาถึง / ออกโดยประมาณ', en: 'Estimated time of arrival / departure' } },
            { front: { th: 'NOTAM', en: 'NOTAM' }, back: { th: 'ประกาศแจ้งนักบินเรื่องการเปลี่ยนแปลงชั่วคราว (ทางวิ่งปิด ฯลฯ)', en: 'Notice to airmen about temporary changes (closed runway, etc.)' } },
            { front: { th: 'METAR / TAF', en: 'METAR / TAF' }, back: { th: 'รายงานอากาศปัจจุบัน / พยากรณ์อากาศสนามบิน', en: 'Current airport weather report / airport forecast' } },
            { front: { th: 'Squawk', en: 'Squawk' }, back: { th: 'รหัส 4 หลักที่ตั้งใน Transponder (7700 = ฉุกเฉิน)', en: 'Four-digit transponder code (7700 = emergency)' } },
            { front: { th: 'Mayday / Pan-pan', en: 'Mayday / Pan-pan' }, back: { th: 'ขอความช่วยเหลือฉุกเฉิน (อันตรายร้ายแรง) / เร่งด่วนแต่ไม่ถึงขั้นอันตรายทันที', en: 'Distress (grave danger) / urgency (serious but not immediate danger)' } },
            { front: { th: 'Roger / Wilco', en: 'Roger / Wilco' }, back: { th: 'ได้รับข้อความแล้ว / จะปฏิบัติตาม', en: 'Message received / will comply' } },
            { front: { th: 'Jet lag', en: 'Jet lag' }, back: { th: 'อาการเพลียจากนาฬิกาชีวิต (Circadian rhythm) ไม่ตรงกับเวลาท้องถิ่น', en: 'Fatigue when the body clock (circadian rhythm) is out of step with local time' } },
          ],
        },
        {
          kind: 'example',
          q: { th: 'เที่ยวบิน TG 935 ขอระดับบิน 390 ควรพูดทางวิทยุอย่างไร', en: 'Flight TG 935 requests flight level 390. How is it said on the radio?' },
          choices: [
            '“Thai nine three five, request flight level three nine zero”',
            '“Thai niner tree fife, request flight level tree niner zero”',
            '“Thai nine hundred thirty-five, request three hundred ninety”',
            '“Tango Golf niner tree fife, request level thirty-nine”',
          ],
          answer: 1,
          steps: [
            { th: 'นามเรียกขาน (Call sign) ของการบินไทยคือ “Thai” ตามด้วยเลขเที่ยวบิน', en: 'THAI’s radio call sign is “Thai” followed by the flight number.' },
            { th: 'อ่านทีละหลัก 9 = niner, 3 = tree, 5 = fife ตอบ B', en: 'Read digit by digit: 9 = niner, 3 = tree, 5 = fife. Answer B.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'Transponder code ใดหมายถึงสถานการณ์ฉุกเฉินทั่วไป', en: 'Which transponder code means a general emergency?' },
          choices: ['7500', '7600', '7700', '2000'],
          answer: 2,
          why: { th: '7700 = ฉุกเฉิน, 7600 = วิทยุสื่อสารขัดข้อง, 7500 = ถูกจี้เครื่องบิน', en: '7700 = emergency, 7600 = radio failure, 7500 = unlawful interference (hijack).' },
        },
        {
          kind: 'check',
          q: { th: 'คำว่า “Wilco” หมายความว่าอะไร', en: 'What does “Wilco” mean?' },
          choices: [
            { th: 'ได้รับแล้วเท่านั้น', en: 'Received only' },
            { th: 'ได้รับและจะปฏิบัติตาม', en: 'Understood and will comply' },
            { th: 'พูดซ้ำอีกครั้ง', en: 'Say again' },
            { th: 'ยกเลิกคำสั่ง', en: 'Cancel the instruction' },
          ],
          answer: 1,
          why: { th: 'Wilco ย่อจาก “will comply” จึงไม่ต้องพูด Roger นำหน้า', en: 'Wilco is short for “will comply”, so you don’t say “Roger” before it.' },
        },
        { kind: 'tip', body: { th: 'ฝึกสะกดชื่อ-นามสกุลตัวเองแบบ ICAO ให้คล่องก่อนวันสัมภาษณ์ และจำ 7500/7600/7700 ด้วยประโยค “Hijack (75), Radio (76), Emergency (77)”', en: 'Get fluent at spelling your full name the ICAO way before the interview, and remember 7500/7600/7700 as “hijack, radio, emergency”.' } },
        { kind: 'see', to: 'tutor/english/reading-strategy', label: { th: 'ต่อด้วย: เทคนิคอ่านให้ทันเวลา', en: 'Next: reading fast enough' } },
      ],
    },

    // ─── Reading strategy ────────────────────────────────────────────────
    {
      id: 'reading-strategy',
      title: { th: 'อ่านให้ทันเวลา (Reading strategy)', en: 'Reading against the clock' },
      summary: {
        th: 'ข้อสอบภาษาอังกฤษแบบ TOEIC มีข้อมากและเวลาน้อย เทคนิคคืออ่านคำถามก่อน สแกนหาคำสำคัญ และคุมเวลาต่อข้อ',
        en: 'TOEIC-style English papers have many questions and little time. Read the questions first, scan for key words and keep to a time per question.',
      },
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: {
            th: 'ผู้สอบผ่านปี 2012 เล่าว่าข้อสอบภาษาอังกฤษมี **100 ข้อในเวลา 50 นาที** หรือราว **30 วินาทีต่อข้อ** ทำไม่ทันเป็นเรื่องปกติถ้าอ่านทุกคำ\n\n- **อ่านคำถามก่อนบทความ** แล้วขีดคำสำคัญ (ชื่อ ตัวเลข วันที่)\n- **Scan** หาคำนั้นในบทความ อ่านเฉพาะประโยครอบ ๆ\n- **Skim** ย่อหน้าแรกและประโยคแรกของแต่ละย่อหน้า เมื่อถามใจความหลัก (Main idea)\n- ข้อที่ติดเกิน 1 นาที ให้เดาแล้วไปต่อ ข้อสอบนี้ไม่หักคะแนน (ตรวจกติกาของปีที่สอบอีกครั้ง)',
            en: 'A candidate who passed in 2012 recalled **100 English questions in 50 minutes**: about **30 seconds a question**. Reading every word means not finishing.\n\n- **Read the questions before the passage** and mark key words (names, numbers, dates)\n- **Scan** for those words in the passage and read only the sentences around them\n- **Skim** the first paragraph and the first sentence of each paragraph for main-idea questions\n- If a question holds you past a minute, guess and move on; the paper had no negative marking (check your year’s rules)',
          },
        },
        { kind: 'figure', id: 'tut2-pace', params: { questions: 100, minutes: 50, seconds: 36 }, caption: { th: 'ค่าเริ่มต้น: ใช้ 36 วินาทีต่อข้อ จะทำได้ไม่ครบ ลองลดเวลาต่อข้อจนแถบเขียวถึงเส้นชัย', en: 'Default: at 36 seconds a question you won’t finish. Lower the time per question until the bar reaches the line.' } },
        {
          kind: 'text',
          body: {
            th: '**บทความฝึก (เขียนขึ้นใหม่):**\n\nFrom 1 March, passengers on all domestic flights may bring one cabin bag of up to 7 kg and one small personal item, such as a laptop bag. Passengers who check in online at least 24 hours before departure will receive priority boarding at no extra cost. Bags above the cabin limit will be moved to the hold at the gate, and a fee of 500 baht will apply. Passengers travelling with infants are exempt from the gate fee.',
            en: '**Practice passage (written for this site):**\n\nFrom 1 March, passengers on all domestic flights may bring one cabin bag of up to 7 kg and one small personal item, such as a laptop bag. Passengers who check in online at least 24 hours before departure will receive priority boarding at no extra cost. Bags above the cabin limit will be moved to the hold at the gate, and a fee of 500 baht will apply. Passengers travelling with infants are exempt from the gate fee.',
          },
        },
        {
          kind: 'example',
          q: { th: 'ตามบทความ ผู้โดยสารคนใดไม่ต้องจ่ายค่าธรรมเนียมที่ประตูขึ้นเครื่อง แม้กระเป๋าเกิน 7 kg', en: 'According to the passage, who does not pay the gate fee even with a bag over 7 kg?' },
          choices: [
            { th: 'ผู้ที่เช็กอินออนไลน์ล่วงหน้า 24 ชั่วโมง', en: 'Passengers who checked in online 24 hours ahead' },
            { th: 'ผู้ที่เดินทางพร้อมทารก', en: 'Passengers travelling with infants' },
            { th: 'ผู้ที่มีกระเป๋าแล็ปท็อป', en: 'Passengers with a laptop bag' },
            { th: 'ผู้โดยสารเที่ยวบินระหว่างประเทศ', en: 'Passengers on international flights' },
          ],
          answer: 1,
          steps: [
            { th: 'คำสำคัญในคำถาม: “gate fee” → สแกนหาคำนี้ เจอในสองประโยคสุดท้าย', en: 'Key words in the question: “gate fee” → scan for them; they appear in the last two sentences.' },
            { th: 'ประโยคสุดท้าย: “Passengers travelling with infants are exempt” ตอบ B (ข้อ A เป็นตัวหลอก ได้แค่ Priority boarding)', en: 'Last sentence: “Passengers travelling with infants are exempt”. Answer B. (A is the decoy: it only earns priority boarding.)' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'คำว่า “exempt” ในบทความมีความหมายใกล้เคียงกับข้อใด', en: 'In the passage, “exempt” is closest in meaning to:' },
          choices: ['charged', 'excused', 'invited', 'required'],
          answer: 1,
          why: { th: 'exempt from = ได้รับการยกเว้นจาก ใกล้กับ excused from', en: '“Exempt from” means freed from an obligation, close to “excused from”.' },
        },
        {
          kind: 'check',
          q: { th: 'ถ้าข้อสอบมี 100 ข้อ 50 นาที และคุณทำ 40 ข้อแรกไป 25 นาทีแล้ว ต้องทำข้อที่เหลือเฉลี่ยข้อละกี่วินาที', en: 'With 100 questions in 50 minutes, you have spent 25 minutes on the first 40. How many seconds per question are left for the rest?' },
          choices: ['20', '25', '30', '37.5'],
          answer: 1,
          why: { th: 'เหลือ 25 นาที = 1,500 วินาที สำหรับ 60 ข้อ: `1,500 ÷ 60 = 25` วินาที', en: '25 minutes = 1,500 seconds remain for 60 questions: `1,500 ÷ 60 = 25` seconds.' },
          calc: { got: () => (25 * 60) / 60, want: 25 },
        },
        { kind: 'tip', body: { th: 'ตั้งจุดเช็กเวลา: ข้อ 25 ควรอยู่ที่นาทีที่ 12–13, ข้อ 50 ที่นาทีที่ 25 ถ้าช้ากว่านี้ให้เร่งในส่วนที่ถนัดที่สุด', en: 'Set checkpoints: question 25 by minute 12–13, question 50 by minute 25. If you are behind, speed up on your strongest part.' } },
        { kind: 'see', to: 'tutor/english/toeic-grammar', label: { th: 'ต่อด้วย: ไวยากรณ์ที่ออกบ่อย', en: 'Next: grammar that comes up most' } },
      ],
    },

    // ─── TOEIC grammar ─────────────────────────────────────────────────────
    {
      id: 'toeic-grammar',
      title: { th: 'ไวยากรณ์แบบ TOEIC ที่ออกบ่อย', en: 'TOEIC-style grammar that comes up most' },
      summary: {
        th: 'ข้อเติมคำส่วนใหญ่ทดสอบ 4 เรื่อง: Tense, ชนิดของคำ (Part of speech), คำบุพบท และ Passive voice ดูคำบอกเวลาและตำแหน่งในประโยคก็ตอบได้',
        en: 'Most fill-in-the-blank items test four things: tense, part of speech, prepositions and the passive. Time words and the blank’s position usually decide it.',
      },
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: {
            th: '**Tense:** หา “คำบอกเวลา” ในประโยคก่อน\n\n- yesterday, ago, in 2019 → **Past simple**\n- since, for, so far, already, yet → **Present perfect**\n- by the time + อดีต, before + อดีต → **Past perfect** (เหตุการณ์ที่เกิดก่อน)\n- by + อนาคต → **Future perfect**\n\n**ชนิดของคำ:** ดูตำแหน่ง หน้า Noun ใช้ Adjective, ขยาย Verb ใช้ Adverb (-ly), หลัง a/the ใช้ Noun\n\n**Passive:** ถ้าประธานไม่ได้ทำเอง ใช้ be + V3 เช่น The flight **was delayed** by fog',
            en: '**Tense:** find the time word first.\n\n- yesterday, ago, in 2019 → **past simple**\n- since, for, so far, already, yet → **present perfect**\n- by the time + past, before + past → **past perfect** (for the earlier event)\n- by + future → **future perfect**\n\n**Part of speech:** look at the position: before a noun, an adjective; modifying a verb, an adverb (-ly); after a/the, a noun.\n\n**Passive:** if the subject doesn’t do the action, use be + past participle: The flight **was delayed** by fog.',
          },
        },
        { kind: 'figure', id: 'tut2-tenses', caption: { th: 'เลือก Tense แล้วดูว่าเหตุการณ์อยู่ตรงไหนบนเส้นเวลาเทียบกับ “ตอนนี้”', en: 'Choose a tense and see where the action sits on the timeline compared with “now”.' } },
        {
          kind: 'example',
          q: { th: 'เติมคำ: By the time the passengers arrived at the gate, the aircraft ____ the stand.', en: 'Fill in: By the time the passengers arrived at the gate, the aircraft ____ the stand.' },
          choices: ['leaves', 'has left', 'had left', 'will leave'],
          answer: 2,
          steps: [
            { th: '“By the time + อดีต (arrived)” บอกว่าอีกเหตุการณ์เกิดก่อนหน้านั้น', en: '“By the time + past (arrived)” signals that the other event happened earlier.' },
            { th: 'เหตุการณ์ที่เกิดก่อนในอดีตใช้ Past perfect: **had left** ตอบ C', en: 'The earlier past event takes the past perfect: **had left**. Answer C.' },
          ],
        },
        {
          kind: 'example',
          q: { th: 'เติมคำ: The new crew schedule was introduced ____ to reduce fatigue.', en: 'Fill in: The new crew schedule was introduced ____ to reduce fatigue.' },
          choices: ['special', 'specially', 'speciality', 'specialise'],
          answer: 1,
          steps: [
            { th: 'ช่องว่างขยายกริยา “was introduced … to reduce” จึงต้องเป็น Adverb', en: 'The blank modifies the verb phrase “was introduced … to reduce”, so it needs an adverb.' },
            { th: 'Adverb ลงท้าย -ly → **specially** ตอบ B', en: 'The -ly adverb → **specially**. Answer B.' },
          ],
        },
        {
          kind: 'check',
          q: { th: 'เติมคำ: Captain Lee ____ for this airline since 2015.', en: 'Fill in: Captain Lee ____ for this airline since 2015.' },
          choices: ['works', 'worked', 'has worked', 'is working'],
          answer: 2,
          why: { th: '“since 2015” = เริ่มในอดีตและยังทำอยู่ → Present perfect: has worked', en: '“Since 2015” means it started in the past and continues → present perfect: has worked.' },
        },
        {
          kind: 'check',
          q: { th: 'เติมคำ: All passengers are requested to remain seated ____ the seat-belt sign is switched off.', en: 'Fill in: All passengers are requested to remain seated ____ the seat-belt sign is switched off.' },
          choices: ['during', 'until', 'by', 'since'],
          answer: 1,
          why: { th: 'ตามด้วยประโยค (มีกริยา is switched) และหมายถึง “จนกว่า” → until ส่วน during และ by ตามด้วยคำนาม', en: 'A clause follows (with the verb “is switched”) and the meaning is “up to the time” → until. “During” and “by” take a noun.' },
        },
        { kind: 'tip', body: { th: 'ข้อไวยากรณ์ควรใช้ไม่เกิน 20 วินาที อ่านแค่คำรอบช่องว่าง ไม่ต้องแปลทั้งประโยค เก็บเวลาไว้ให้ส่วนอ่าน', en: 'Grammar items should take under 20 seconds: read only the words around the blank, don’t translate the whole sentence, and save the time for reading.' } },
        { kind: 'see', to: 'tutor/english/aviation-vocab', label: { th: 'ทวน: ศัพท์การบิน', en: 'Review: aviation vocabulary' } },
      ],
    },
  ],
};
