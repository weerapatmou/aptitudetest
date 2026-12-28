import type { QuestionSource } from '../types';

// Research sources behind the Interview Guide. `kind` keeps official, academic,
// first-hand and second-hand material apart, so the guide can label each claim.

export type SourceKind = 'official' | 'academic' | 'firsthand' | 'secondhand';

export type ResearchSource = { id: string; kind: SourceKind; label: string; url?: string };

export const RESEARCH_SOURCES = {
  tg2017: {
    kind: 'official',
    label: 'Thai Airways — TG Pilot Recruitment 2017 (ขั้นที่ 6 ยกข้อความจาก siap.se)',
    url: 'https://engineer-tutor.com/wp-content/uploads/2017/02/TG-Pilot-Recruitment-2017-1.pdf',
  },
  tg2026: {
    kind: 'official',
    label: 'Thai Airways — Student Pilot Recruitment 2026',
    url: 'https://career.thaiairways.com/student-pilot-recruitment-2026/',
  },
  siapSe: { kind: 'official', label: 'SIAP (Sweden) — siap.se', url: 'https://www.siap.se/?lang=2' },
  siapNo: {
    kind: 'official',
    label: 'SIAP Norway — Pilot assessments (คำแนะนำผู้สมัครและหัวข้อสัมภาษณ์)',
    url: 'https://www.siap.no/pilot-pilot-assessments/',
  },
  easa: {
    kind: 'official',
    label: 'EASA AMC1/GM1 CAT.GEN.MPA.175(b) — pilot assessment before employment (ED Decision 2018/012/R)',
    url: 'https://www.easa.europa.eu/en/downloads/66825/en',
  },
  iata: {
    kind: 'official',
    label: 'IATA — Competency Assessment and Evaluation for Pilots (4th ed., 2025), ICAO observable behaviours',
    url: 'https://www.iata.org/contentassets/c0f61fc821dc4f62bb6441d7abedb076/competency-assessment-and-evaluation-for-pilots-instructors-and-evaluators-gm.pdf',
  },
  faa: {
    kind: 'official',
    label: 'FAA Pilot’s Handbook of Aeronautical Knowledge, ch. 2 — hazardous attitudes',
    url: "https://www.faasafety.gov/files/events/GL/GL09/2017/GL0974066/Pilot's_Handbook_(Ch_2).pdf",
  },
  gordon: {
    kind: 'official',
    label: 'สัมภาษณ์ Hans Gordon ผู้ร่วมก่อตั้ง SIAP (HR-nytt, ภาษาสวีเดน)',
    url: 'https://hrnytt.se/aktuellt/vart-upprepningstvang-en-forutsattning-for-personbedomning-del-1/',
  },
  lager2024: {
    kind: 'academic',
    label: 'Lager, Sorjonen & Melin (2024), Frontiers in Psychology 15:1402645 — แบตเตอรี SIAP',
    url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2024.1402645/full',
  },
  lager2026: {
    kind: 'academic',
    label: 'Lager, Sorjonen & Melin (2026, poster) — Expert judgement as integrative signal in pilot selection',
    url: 'https://contextualscience.org/sites/default/files/2026-07/Expert%20Judgement%20as%20Integrative%20Signal%20in%20Multi-Stage%20Operational%20Selection-%20Evidence%20from%20Pilot%20Training%20Emil%20Lager.pdf',
  },
  eaap: {
    kind: 'academic',
    label: 'EAAP (2022) — Selection in Aviation',
    url: 'https://www.eaap.net/get/10022.pdf',
  },
  dlr: {
    kind: 'academic',
    label: 'Hoermann & Goerke (2014, DLR) — Assessment of social skills for pilot selection',
    url: 'https://elib.dlr.de/95098/1/HoermannGoerke_Assessment%20of%20Social%20Skills%20for%20Pilot%20Selection%20(Preprint%20for%20Self-Archiving).pdf',
  },
  gap: {
    kind: 'academic',
    label: 'DLR Group Assessment Performance test (GAP) — behavioural checklists',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6322305/',
  },
  wingestad: {
    kind: 'academic',
    label: 'Wingestad (2005) — psychologist interview in helicopter-pilot selection (r = .54)',
    url: 'https://wingestad.no/files/Helikopterpiloter_eng.pdf',
  },
  neo: {
    kind: 'academic',
    label: 'Fitzgibbons, Davis & Schutte (2004, NASA) — pilot personality profile (NEO-PI-R)',
    url: 'https://ntrs.nasa.gov/api/citations/20040191539/downloads/20040191539.pdf',
  },
  bloggang2011: {
    kind: 'firsthand',
    label: 'บล็อกผู้สอบ (Bloggang) — สอบตกขั้น Professor ปี 2008, ผ่านปี 2011',
    url: 'https://www.bloggang.com/viewdiary.php?id=tartgsp2011&month=10-2011&date=16&group=1&gblog=7',
  },
  bloggang2007: {
    kind: 'firsthand',
    label: 'บล็อกผู้สอบ (Bloggang) — ผ่านปี 2007',
    url: 'https://www.bloggang.com/viewdiary.php?id=peerapoom&month=08-2007&date=05&group=1&gblog=15',
  },
  pantip: { kind: 'firsthand', label: 'Pantip 38908000 — อดีตผู้สมัคร', url: 'https://pantip.com/topic/38908000' },
  friends: { kind: 'firsthand', label: 'ผู้สอบที่ผ่านเป็นนักบินแล้ว 2 คน — บันทึก Pro 3 (ส่งให้โดยตรง)' },
  form: { kind: 'firsthand', label: 'Pilot Candidate Information Form — ฟอร์มจริงที่เขียนหลัง Pro 2 (ภาพถ่าย)' },
  sheet: { kind: 'firsthand', label: 'ชีทเตรียมสัมภาษณ์ของผู้สอบอีกคน (Captain, Pro 2, Pro 3) — ใช้เฉพาะคำถาม' },
  tutorferry: {
    kind: 'secondhand',
    label: 'Tutor Ferry (2018) — เล่าการสอบปี 2001 (สถาบันติว)',
    url: 'https://www.tutorferry.com/2018/11/TG-Pilot.html',
  },
  lemon8: {
    kind: 'secondhand',
    label: 'Lemon8 @silppilot — เคล็ดลับทั่วไป',
    url: 'https://www.lemon8-app.com/@silppilot/7498568091798995472',
  },
  pilotest: {
    kind: 'secondhand',
    label: 'Pilotest — airline pilot interview preparation (เว็บติวฝรั่งเศส)',
    url: 'https://www.pilotest.com/en/blog/airline-pilot-interview-preparation',
  },
} as const satisfies Record<string, Omit<ResearchSource, 'id'>>;

export type ResearchSourceId = keyof typeof RESEARCH_SOURCES;

export const SOURCE_KIND_LABEL: Record<SourceKind, string> = {
  official: 'ทางการ',
  academic: 'งานวิจัย',
  firsthand: 'ผู้สอบเล่าเอง',
  secondhand: 'มือสอง/สถาบันติว',
};

/** Short chip label for where a question was reported. */
export const QUESTION_SOURCE_LABEL: Record<QuestionSource, string> = {
  sheet: 'ชีทเตรียมของผู้สอบ',
  friends: 'ผู้สอบผ่าน 2 คน',
  form: 'ฟอร์มจริง Pro 2',
  blog: 'บล็อกผู้สอบ',
  pantip: 'Pantip',
  tutor: 'สถาบันติว',
  siap: 'หัวข้อของ SIAP',
  common: 'คำถามทั่วไปสายนักบิน (เพิ่มไว้ฝึก)',
};
