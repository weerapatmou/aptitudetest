import type { Course, CourseId } from '../types';
import { tangPhysics } from './tang/physics';
import { tangMath } from './tang/math';
import { tangGK } from './tang/gk';
import { sptg2025 } from './tang/exam2025';
import { gkMock2026 } from './tang/mock2026';
import { tutorMath } from './tutor/math';
import { tutorPhysics } from './tutor/physics';
import { tutorAviation } from './tutor/aviation';
import { tutorGK } from './tutor/gk';
import { tutorEnglish } from './tutor/english';
import { tutorAboutTG } from './tutor/aboutTG';
import { tutorAptitude } from './tutor/aptitude';
import { tutorExams } from './tutor/exams';

export const TANG: Course = {
  id: 'tang',
  title: { th: 'Basic Knowledge · Tang', en: 'Basic Knowledge · Tang' },
  blurb: {
    th: 'สรุปจากที่เตรียมสอบปี 2026 และข้อสอบปี 2025–2026 ที่จดมา เรียงตามโครงข้อสอบจริง: Math 25 · Physics 25 · General Knowledge 40 · Aptitude 10 รวม 100 ข้อ 150 นาที',
    en: 'Built from my 2026 prep and the 2025–2026 papers I noted down, in the order of the real paper: Math 25 · Physics 25 · General Knowledge 40 · Aptitude 10, 100 questions in 150 minutes.',
  },
  subjects: [tangPhysics, tangMath, tangGK],
  exams: [sptg2025, gkMock2026],
};

export const TUTOR: Course = {
  id: 'tutor',
  title: { th: 'Basic Knowledge · Tutor', en: 'Basic Knowledge · Tutor' },
  blurb: {
    th: 'บทเรียนตามหัวข้อในชุดเอกสารจากสถาบันติว: คณิต ฟิสิกส์ ความรู้การบิน ความรู้ทั่วไป ภาษาอังกฤษ เรื่องการบินไทย และ Aptitude ทุกบทเขียนใหม่และมีภาพเคลื่อนไหวประกอบ',
    en: 'Lessons that follow the topics in the tutoring-school pack: math, physics, aviation, general knowledge, English, Thai Airways and aptitude. Every lesson is written fresh, with animated figures.',
  },
  subjects: [tutorMath, tutorPhysics, tutorAviation, tutorGK, tutorEnglish, tutorAboutTG, tutorAptitude],
  exams: tutorExams,
};

export const COURSES: Record<CourseId, Course> = { tang: TANG, tutor: TUTOR };
