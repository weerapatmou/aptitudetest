// The Pilot Candidate Information Form that candidates fill in after the
// Pro 2 group exercise. `official` fields are worded exactly as on the real
// form; `reported` fields come from a prep sheet describing another year.

export type FormField = {
  id: string;
  label: string;
  /** Rows of lines on the paper form (sizes the textarea). */
  lines: number;
  kind: 'official' | 'reported';
  /** The psychologist's probe when the field is filled (spoken). */
  probe: string;
  /** Follow-ups the probe may lead to. */
  followUps: string[];
};

export const FORM_TITLE = 'Pilot Candidate Information Form';

export const TIMELINE_ROWS = 6;

export const FORM_FIELDS: FormField[] = [
  {
    id: 'liveWith',
    label: 'Who do you live with? (Parents / Partner / Others)',
    lines: 2,
    kind: 'official',
    probe: 'You wrote about who you live with. Tell me a little about your home life.',
    followUps: ['How do you get along?', 'How will training away from home affect them?'],
  },
  {
    id: 'currentWork',
    label: 'Please describe your current work',
    lines: 2,
    kind: 'official',
    probe: 'Tell me more about your current work.',
    followUps: ['What is the hardest part of it?', 'Why do you want to leave it?', 'Which skills from it can you use as a pilot?'],
  },
  {
    id: 'married',
    label: 'Are you married or engaged? (If yes, please provide name and year)',
    lines: 2,
    kind: 'official',
    probe: 'You wrote about your relationship status. Can you tell me more?',
    followUps: ['How did you meet?', 'Does your partner support your plan to become a pilot?'],
  },
  {
    id: 'abroad',
    label: 'Have you ever been abroad after high school? (If yes, please specify)',
    lines: 2,
    kind: 'official',
    probe: 'You wrote that you have been abroad. Tell me about each time.',
    followUps: ['Why did you decide to go?', 'Was it hard to adapt?', 'What did you gain from it?'],
  },
  {
    id: 'challenge',
    label: 'Challenge or failure during university',
    lines: 2,
    kind: 'official',
    probe: 'You wrote about a challenge during university. Can you tell me more about it?',
    followUps: ['What was the most difficult part?', 'What did you learn?', 'How can this help you as a pilot?'],
  },
  {
    id: 'leader',
    label: 'Have you ever been a leader in any activity (university/high school)?',
    lines: 2,
    kind: 'official',
    probe: 'Tell me more about the leadership experience you wrote about.',
    followUps: ['Why do you consider this leadership?', 'What if someone didn’t agree with your plan?', 'Do you prefer to lead or to follow?'],
  },
  {
    id: 'conflicts',
    label: 'Have you ever had any conflicts when you were a student at university?',
    lines: 2,
    kind: 'official',
    probe: 'You wrote about a conflict at university. What happened?',
    followUps: ['How did it end?', 'What would you do differently now?'],
  },
  {
    id: 'nervous',
    label: 'Situation that makes you feel nervous',
    lines: 2,
    kind: 'official',
    probe: 'You wrote about a situation that makes you nervous. Why does it make you nervous?',
    followUps: ['How do you handle it?', 'What happens to you physically?', 'Can you give me a recent example?'],
  },
  {
    id: 'stressed',
    label: 'Situation that makes you feel stressed or demanding',
    lines: 2,
    kind: 'official',
    probe: 'Tell me more about the situation that makes you feel stressed.',
    followUps: ['How do you handle it?', 'What mistakes did you make in that situation?', 'How will you handle pressure as a pilot?'],
  },
  {
    id: 'opposes',
    label: 'Person who opposes you',
    lines: 2,
    kind: 'official',
    probe: 'Tell me about the person who opposes you.',
    followUps: ['How do you work with that person?', 'What do you think they think of you?', 'What have you learned from them?'],
  },
  {
    id: 'skill',
    label: 'Which skill do you want to develop to become a good pilot?',
    lines: 2,
    kind: 'official',
    probe: 'Why did you choose that skill to develop?',
    followUps: ['How will you improve it?', 'Why is it important for a pilot?'],
  },
  {
    id: 'family',
    label: 'Describe your family',
    lines: 2,
    kind: 'reported',
    probe: 'Tell me about your family.',
    followUps: ['Are they supportive of your decision?', 'What do you like and dislike about your parents?'],
  },
  {
    id: 'studyElse',
    label: 'What else did you study, in Thailand or abroad?',
    lines: 2,
    kind: 'reported',
    probe: 'You wrote about other things you have studied. Why did you choose them?',
    followUps: ['What did you learn from them?'],
  },
  {
    id: 'strongest',
    label: 'The strongest quality you think you already have as a pilot, and how you use it',
    lines: 2,
    kind: 'reported',
    probe: 'You wrote about your strongest quality. Can you give me examples from your personal life and from work?',
    followUps: ['Can it ever become a weakness?', 'What if you try your best but still fail?'],
  },
  {
    id: 'handleStress',
    label: 'How do you handle stress?',
    lines: 2,
    kind: 'reported',
    probe: 'You wrote how you handle stress. Does it always work?',
    followUps: ['When did it not work?'],
  },
  {
    id: 'opposite',
    label: 'Person opposite to you',
    lines: 2,
    kind: 'reported',
    probe: 'Describe the person you wrote is opposite to you.',
    followUps: ['Could you work with that person?'],
  },
  {
    id: 'support',
    label: 'Type of support you want during training',
    lines: 2,
    kind: 'reported',
    probe: 'What kind of support would you like during training, and why?',
    followUps: ['What if your instructor gives you negative feedback?'],
  },
];

/** Generic probes the psychologist uses on anything you wrote. */
export const GENERIC_PROBES = [
  'Can you tell me more about that?',
  'Why?',
  'Can you give me an example?',
  'What did you learn from it?',
  'How would that affect you as a pilot?',
];

/** Things to check before handing the form in (from research + candidates). */
export const FORM_CHECKLIST = [
  'นักจิตอ่านฟอร์มนี้ก่อนสัมภาษณ์และไฮไลต์จุดที่สงสัย ทุกบรรทัดถูกถามต่อได้ (ผู้สอบผ่าน 2 คน)',
  'เขียนเฉพาะเรื่องจริงที่เล่าต่อได้อย่างน้อย 3 ชั้น: เกิดอะไร → ทำอะไร → ได้เรียนรู้อะไร',
  'คำที่ใช้อธิบายตัวเอง (introvert, determined, …) ต้องตรงกับที่เขาเห็นในกิจกรรมกลุ่ม หรืออธิบายความต่างได้',
  'ไทม์ไลน์ต้องไม่มีช่วงว่างที่อธิบายไม่ได้ และตรงกับใบสมัคร',
  'จุดอ่อน/สิ่งที่ทำให้เครียดเป็นเรื่องจริง ไม่ใช่จุดแข็งปลอมตัว แต่ไม่ใช่เรื่องที่ขัดกับงานนักบินโดยตรงโดยไม่มีวิธีรับมือ',
  'คนที่ขัดแย้งด้วย: เขียนแบบให้เกียรติ แยกพฤติกรรมออกจากตัวคน',
  'ภาษาอังกฤษสั้นและชัดพอ ไม่ต้องสวย (ฟอร์มจริงมีที่เขียนข้อละ 2 บรรทัด)',
];
