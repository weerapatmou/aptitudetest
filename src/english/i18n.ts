import type { Lang } from './types';
import { useLangValue } from './store';

/** Interface text, carried over from the original site (engine.js UI + modes.js) plus the section shell. */
const TH = {
  // section shell
  section: 'ภาษาอังกฤษ · Picture Grammar',
  tabMap: 'แผนที่การเรียน',
  tabDaily: 'ทวนวันนี้',
  tabWatch: 'ดูต่อเนื่อง',
  tabShadow: 'ฝึกพูดตาม',
  loading: 'กำลังโหลดบทเรียน…',
  // map
  mapTitle: 'เห็นภาษาอังกฤษแบบที่เจ้าของภาษาเห็นในหัว',
  mapLead: 'ไวยากรณ์ที่เข้าใจจากภาพในหัว ไม่ต้องท่องสูตร: ทุกบทเริ่มจากสถานการณ์ เห็นภาพ เทียบความรู้สึก แล้วค่อยเห็นรูปแบบ',
  statDone: 'เรียนแล้ว',
  statDue: 'ถึงรอบทวน',
  statLast: 'บทล่าสุด',
  routeCap: 'เส้นทาง 8 stages เรียงตามลำดับที่ภาพในหัวต่อยอดกันได้',
  method: 'บทเรียนหนึ่งบทมี 5 ขั้น',
  methodSteps: [
    ['ฟังก่อน', 'บทสนทนาสั้นจากชีวิตจริง ยังไม่ต้องรู้กฎ'],
    ['เห็นภาพ', 'ภาพเคลื่อนไหวของ "ภาพในหัว" ที่เจ้าของภาษาเห็น'],
    ['เทียบความรู้สึก', 'ประโยคคู่ต่างกันนิดเดียว เดาก่อนว่ารู้สึกต่างยังไง'],
    ['เห็นแพทเทิร์น', 'รูปแบบตามความหมายมา + จุดที่คนไทยพลาด'],
    ['ใช้จริง', 'ตอบจากภาพในหัว แล้วระบบนัดทวน 1, 3, 7, 16, 35 วัน'],
  ] as [string, string][],
  credit: 'ลำดับหัวข้ออิงสารบัญของ English for Everyone: English Grammar Guide (DK) ส่วนคำอธิบาย ตัวอย่าง และภาพทั้งหมดเขียนขึ้นใหม่',
  stage: 'Stage',
  lessonsOf: (n: number, total: number) => `${n} / ${total} บท`,
  // lesson
  listen: 'ฟังเสียง', prev: 'ย้อน', play: 'เล่น', next: 'ถัดไป', again: 'อีกครั้ง', pause: 'หยุด',
  qno: 'ข้อ ', choose: 'เลือกประโยคที่เข้ากับสถานการณ์', build: 'เรียงประโยค', feel: 'ประโยคนี้ให้ความรู้สึกแบบไหน',
  check: 'ตรวจ', right: 'ถูก', answer: 'คำตอบ: ', notyet: 'ยังไม่ใช่', clear: 'ล้าง',
  sceneSub: 'ฟังก่อน ยังไม่ต้องคิดเรื่องกฎ สังเกตว่าเขาพูดกันยังไง', playScene: 'เล่นบทสนทนา',
  pictureSub: 'ภาพในหัวของเจ้าของภาษา กดเล่นแล้วดูทีละขั้น',
  contrastSub: 'ประโยคคู่ที่ต่างกันนิดเดียว ลองเดาความรู้สึกก่อนกดดู', showFeel: 'ดูความรู้สึก',
  noticeSub: 'เห็นแพทเทิร์นจากประโยคจริง แล้วรูปแบบจะตามความหมายมาเอง', traps: 'จุดที่คนไทยมักพลาด',
  checkSub: 'รวมทุกบทใน stage นี้ ตอบจากความรู้สึกก่อน ไม่ต้องนึกกฎ',
  useSub: 'ใช้จริง ตอบจากภาพในหัว ได้ 80% ขึ้นไป บทนี้จะกลับมาให้ทวนในอีกไม่กี่วัน',
  good: 'ภาพในหัวชัดแล้ว จะนัดทวนอีกครั้ง ', weak: 'ยังไม่นิ่ง ลองกลับไปดู Picture กับ Contrast อีกรอบ แล้วจะนัดทวนพรุ่งนี้ ',
  nextLesson: 'บทต่อไป', before: 'ก่อนหน้า', after: 'ถัดไป', map: 'แผนที่การเรียน',
  cont: 'เรียนต่อ: ', start: 'เริ่มบทแรก: ', dueH: (n: number) => `ถึงรอบทวน ${n} บท`, dueToday: 'ทวนวันนี้', checkRow: 'แบบทดสอบรวมของ stage นี้',
  repeat: 'ฟังประโยคนี้อีกครั้ง', speed: 'ความเร็ว', transcript: 'บทสนทนาทั้งหมด', readAloud: 'อ่านให้ฟัง',
  watchStage: 'ดู stage นี้แบบการ์ตูน', nextReview: 'ทวนครั้งถัดไป', best: 'ดีที่สุด',
  // modes
  watchTitle: 'ดูต่อเนื่อง (Watch)', watchLead: 'ดูบทสนทนาทุกบทใน stage ต่อกันเหมือนดูการ์ตูนสั้น ฟังอย่างเดียวก็ได้ ไม่ต้องอ่าน',
  startWatch: 'เริ่มดู', prevL: 'บทก่อน', nextL: 'บทถัดไป', shuffle: 'สุ่มทุก stage', openLesson: 'เปิดบทเรียน', auto: 'เล่นบทต่อไปอัตโนมัติ',
  shadowTitle: 'ฝึกพูดตาม (Shadowing)', shadowLead: 'ฟังประโยคจริง พูดตามให้จังหวะและน้ำเสียงเหมือน แล้วอัดเสียงตัวเองมาเทียบ',
  slow: 'ช้า', rec: 'อัดเสียง', stop: 'หยุดอัด', mine: 'ฟังเสียงฉัน', compare: 'เทียบ (ต้นฉบับ → ฉัน)', gotit: 'พูดได้แล้ว',
  recog: 'ตรวจคำด้วย speech recognition (ส่งเสียงไป cloud ของ browser)', heard: 'ระบบได้ยิน:', noMic: 'เปิดไมค์ไม่ได้ ลองอนุญาตไมค์ใน browser', noRecog: 'browser นี้ไม่รองรับ speech recognition (ใช้ Chrome หรือ Edge)',
  tips: 'เทคนิค: ฟัง 2 รอบ → พูดพร้อมเสียง (ซ้อนทับ) → พูดเองแล้วอัด → เทียบจังหวะ เสียงเน้น และเสียงท้ายคำ (-s, -ed)', done: 'พูดได้แล้ว',
  dailyTitle: 'ทวนวันนี้ (Daily Mix)', dailyLead: '10 ข้อจากบทที่ถึงรอบทวน ทำวันละครั้งพอ ตอบผิดบทนั้นจะกลับมาพรุ่งนี้', streak: 'ทำต่อเนื่อง', days: 'วัน',
  nothing: 'ยังไม่มีบทที่เรียนไป เริ่มจากบทแรกก่อน แล้วการทวนวันนี้จะเริ่มทำงาน', startFirst: 'เริ่มบทแรก', fromDue: 'จากบทที่ถึงรอบ', fromRecent: 'จากบทที่เรียนล่าสุด',
  dailyDone: 'เสร็จแล้ววันนี้', anotherSet: 'ทำอีกชุด', whichFits: 'ประโยคไหนให้ความรู้สึกแบบนี้', todayDone: 'วันนี้ทวนแล้ว ทำซ้ำได้ถ้าอยากทวนเพิ่ม',
  allStages: 'ทุก stage',
};

export type Strings = typeof TH;

const EN: Strings = {
  section: 'English · Picture Grammar',
  tabMap: 'Learning map',
  tabDaily: 'Daily Mix',
  tabWatch: 'Watch',
  tabShadow: 'Shadowing',
  loading: 'Loading lessons…',
  mapTitle: 'See English the way native speakers picture it',
  mapLead: 'Grammar you understand from pictures in your head, not formulas. Every lesson starts with a real situation, shows the picture, compares how sentences feel, and only then shows the form.',
  statDone: 'Done',
  statDue: 'Due for review',
  statLast: 'Last lesson',
  routeCap: '8 stages, ordered so each picture builds on the one before',
  method: 'Every lesson has 5 beats',
  methodSteps: [
    ['Listen first', 'A short real-life dialogue. No rules yet.'],
    ['See it', 'An animation of the picture a native speaker has in mind.'],
    ['Feel the difference', 'Two almost identical sentences. Guess how they feel different.'],
    ['Spot the pattern', 'The form follows the meaning, plus common mistakes.'],
    ['Use it', 'Answer from the picture. Reviews come back after 1, 3, 7, 16 and 35 days.'],
  ],
  credit: 'Topic order follows the contents of English for Everyone: English Grammar Guide (DK). All explanations, examples and pictures are written fresh.',
  stage: 'Stage',
  lessonsOf: (n, total) => `${n} / ${total} lessons`,
  listen: 'Listen', prev: 'Back', play: 'Play', next: 'Next', again: 'Again', pause: 'Pause',
  qno: 'Q', choose: 'Pick the sentence that fits', build: 'Build the sentence', feel: 'How does this sentence feel?',
  check: 'Check', right: 'Right', answer: 'Answer: ', notyet: 'Not quite', clear: 'Clear',
  sceneSub: "Just listen first. Don't think about rules yet. Notice how they talk.", playScene: 'Play the dialogue',
  pictureSub: "The picture in a native speaker's head. Press play and watch it step by step.",
  contrastSub: 'Two sentences, one small difference. Guess the feeling before you reveal it.', showFeel: 'Show the feeling',
  noticeSub: 'Spot the pattern in real sentences. The form follows the meaning.', traps: 'Common mistakes',
  checkSub: 'Everything from this stage. Answer by feel first, not by rules.',
  useSub: 'Answer from the picture in your head. Score 80% or more and this lesson comes back for review in a few days.',
  good: 'The picture is clear. Next review: ', weak: 'Not solid yet. Go back to Picture and Contrast once more. Next review tomorrow ',
  nextLesson: 'Next lesson', before: 'Previous', after: 'Next', map: 'Learning map',
  cont: 'Continue: ', start: 'Start: ', dueH: (n) => `${n} lesson${n === 1 ? '' : 's'} due for review`, dueToday: 'Review today', checkRow: 'Mixed check for this stage',
  repeat: 'Repeat this line', speed: 'Speed', transcript: 'Full transcript', readAloud: 'Read aloud',
  watchStage: 'Watch this stage', nextReview: 'Next review', best: 'Best',
  watchTitle: 'Watch', watchLead: "Every dialogue in a stage, played back to back like a short cartoon. Just listen. You don't have to read.",
  startWatch: 'Start watching', prevL: 'Previous lesson', nextL: 'Next lesson', shuffle: 'Shuffle all stages', openLesson: 'Open lesson', auto: 'Autoplay next lesson',
  shadowTitle: 'Shadowing', shadowLead: 'Listen to real sentences, copy the rhythm and tone, then record yourself and compare.',
  slow: 'Slow', rec: 'Record', stop: 'Stop', mine: 'Play mine', compare: 'Compare (native → me)', gotit: 'Got it',
  recog: "Check my words with speech recognition (sends audio to the browser's cloud)", heard: 'Heard:', noMic: "Couldn't open the microphone. Allow mic access in the browser.", noRecog: "This browser doesn't support speech recognition (use Chrome or Edge).",
  tips: 'Method: listen twice → speak along with the audio → say it alone and record → compare rhythm, stress and word endings (-s, -ed).', done: 'Got it',
  dailyTitle: 'Daily Mix', dailyLead: '10 items from lessons due for review. Once a day is enough. Miss one and that lesson comes back tomorrow.', streak: 'Streak', days: 'days',
  nothing: "You haven't studied any lessons yet. Start with the first one and Daily Mix will kick in.", startFirst: 'Start the first lesson', fromDue: 'from lessons due', fromRecent: 'from recent lessons',
  dailyDone: 'Done for today', anotherSet: 'Another set', whichFits: 'Which sentence gives this feeling?', todayDone: "You've done today's Daily Mix. Run another set if you want extra review.",
  allStages: 'All stages',
};

const STRINGS: Record<Lang, Strings> = { th: TH, en: EN };

export function useT(): { lang: Lang; t: Strings } {
  const lang = useLangValue();
  return { lang, t: STRINGS[lang] };
}
