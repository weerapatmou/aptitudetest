// Pro 2 (SIAP Teamwork Exercise): useful phrases by phase and behaviour tips.
// Phrases and the do/don't list come from a candidate's prep sheet; the
// research notes are summarised in the Interview Guide.

export const PHRASES: { phase: string; thai: string; lines: string[] }[] = [
  { phase: 'Start', thai: 'เริ่มและทำความเข้าใจโจทย์', lines: [
    'Shall we start by clarifying the task and what we need to achieve?',
    'Let’s make sure we all understand the task first.',
    'Maybe we can first identify the key points.',
  ] },
  { phase: 'Contribute', thai: 'เสนอไอเดีย', lines: [
    'One possible approach could be…',
    'I think we could consider…',
    'Another option could be…',
    'From my perspective, I think…',
  ] },
  { phase: 'Acknowledge', thai: 'รับและต่อยอด', lines: [
    'That’s a good point.',
    'That makes sense to me.',
    'I’d like to build on that point.',
  ] },
  { phase: 'Disagree politely', thai: 'เห็นต่างอย่างสุภาพ', lines: [
    'I see your point, but…',
    'I understand, but I have a slightly different view.',
    'That’s a fair point. However, maybe we can also consider…',
    'Maybe we can look at it another way.',
  ] },
  { phase: 'Involve others', thai: 'ชวนคนอื่นพูด', lines: [
    'What does everybody think?',
    'Does anyone have a different opinion?',
    'Would anyone like to add something?',
    'What do you think, [name]?',
  ] },
  { phase: 'Combine', thai: 'รวมไอเดีย', lines: [
    'I think both ideas are good. Maybe we can combine them.',
    'I think we can find a middle ground.',
  ] },
  { phase: 'Keep on track', thai: 'คุมเวลาและประเด็น', lines: [
    'Let’s focus on what we need to decide.',
    'We have about ten minutes left. Shall we prioritise the key points?',
    'Maybe we should get back to the main point.',
  ] },
  { phase: 'Summarise & decide', thai: 'สรุปและตัดสินใจ', lines: [
    'Let me summarise what we have so far.',
    'So, if I understand correctly, we agree that…',
    'We have limited time. Shall we agree on a final plan?',
    'Does everyone agree with this approach?',
  ] },
  { phase: 'Close', thai: 'ปิด', lines: [
    'To summarise, our final plan is…',
    'Thanks everyone, that was great teamwork.',
  ] },
];

export const GROUP_DOS = [
  'พูดแล้วเปิดให้คนอื่นต่อ: Speak → Listen → Support → Challenge politely → Include others → Summarise → Decide',
  'เอาข้อมูลของตัวเองออกมาตั้งแต่ต้น (โจทย์ที่เคยออก แต่ละคนถือข้อมูลคนละส่วน)',
  'มีส่วนร่วมเป็นระยะ อย่าเงียบทั้งกิจกรรมแล้วพูดทีเดียวตอนท้าย',
  'ชวนคนเงียบพูดด้วยชื่อ',
  'เห็นต่างพร้อมเหตุผล และยอมรับไอเดียที่ดีกว่าอย่างเต็มใจ',
  'ถ้ามีคนจัด discussion ดีอยู่แล้ว ให้ support เขา ถ้าทีมหลุด ให้ดึงกลับ ถ้าไม่มีใครเริ่ม ให้กล้าเริ่ม',
  'ดูเวลา และพาทีมไปถึงคำตอบสุดท้าย',
  'วางกระดาษ/โน้ตไว้ตรงกลางให้ทุกคนเห็น (ผู้สอบคนหนึ่งบอกว่าถ้าได้ทำใหม่จะทำแบบนี้)',
];

export const GROUP_DONTS = [
  'พยายามเป็นคนพูดมากที่สุด หรือแย่งนำ',
  'แทรกขณะคนอื่นพูด',
  'ฟังแบบรอพูด แล้วกลับมาดันไอเดียเดิม',
  'เถียงเพื่อเอาชนะ หรือขึ้นเสียง',
  'ถกกันจนหมดเวลาโดยไม่มีข้อสรุป',
  'เดาคำตอบเองโดยไม่ใช้ข้อมูลของเพื่อน',
];

/** Formats reported for the group task (no public source for recent years). */
export const GROUP_FORMATS = [
  { name: 'Rescue mission', note: 'วางแผนช่วยเหลือภายใต้ข้อจำกัด เวลา/เชื้อเพลิง/ที่นั่ง — ทำแผนของตัวเองก่อน แล้วรวมเป็นแผนทีม', src: 'ชีทเตรียมของผู้สอบ' },
  { name: 'Zebra puzzle', note: 'ปริศนาตรรกะแบบ "บ้าน 5 หลัง" แต่ละคนถือเบาะแสคนละส่วน ต้องรวมข้อมูล', src: 'ชีทเตรียมของผู้สอบ' },
  { name: 'Ground traffic', note: 'จัดเส้นทางเครื่องบินขึ้นลงช่วง 1 ชั่วโมงให้เวลาแท็กซี่สั้นที่สุด ห้ามเขียนลงแผนที่ มีกระดาษคำตอบแผ่นเดียว แล้วส่งตัวแทนนำเสนอ', src: 'Pantip' },
  { name: 'Information puzzle', note: 'โต๊ะกลม 6 คน แต่ละคนได้ข้อมูลไม่เหมือนกัน ต้องคุยเป็นภาษาอังกฤษเพื่อแก้โจทย์ มีกระดาษใหญ่บนกระดานสำหรับคำตอบกลุ่ม', src: 'บล็อกผู้สอบ 2011' },
];
