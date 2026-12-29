import { COURSES } from './content';
import type { Course, CourseId, ExamSet, Lesson, LessonInfo, SubjectEntry } from './types';

export type BkView =
  | { view: 'course'; course: Course }
  | { view: 'subject'; course: Course; subject: SubjectEntry }
  | { view: 'lesson'; course: Course; subject: SubjectEntry; lesson: LessonInfo; index: number }
  | { view: 'exam'; course: Course; exam: ExamSet }
  /** The full lesson (and so the quiz) may still have to load: see `SubjectEntry.lesson`. */
  | { view: 'quiz'; course: Course; subject: SubjectEntry; lesson: LessonInfo; index: number };

const isCourse = (v: string | undefined): v is CourseId => v === 'tang' || v === 'tutor';

/**
 * Resolves the sub path after `#/bk/`:
 * "" | "tang" → course home · "tang/physics" → subject · "tang/physics/incline" → lesson ·
 * "tang/exam/sptg2025" → exam · "tang/physics/incline/quiz" → the lesson's chapter quiz. Anything unknown falls back to the nearest valid page.
 */
export function resolveBk(sub: string): BkView {
  const [c, a, b, d] = sub.split('/').filter(Boolean);
  const course = COURSES[isCourse(c) ? c : 'tang'];
  if (!isCourse(c) || !a) return { view: 'course', course };
  if (a === 'exam') {
    const exam = course.exams.find((e) => e.id === b);
    return exam ? { view: 'exam', course, exam } : { view: 'course', course };
  }
  const subject = course.subjects.find((s) => s.id === a);
  if (!subject) return { view: 'course', course };
  if (!b) return { view: 'subject', course, subject };
  const index = subject.lessons.findIndex((l) => l.id === b);
  if (index < 0) return { view: 'subject', course, subject };
  const lesson = subject.lessons[index]!;
  if (d === 'quiz' && lesson.quizCount > 0) return { view: 'quiz', course, subject, lesson, index };
  return { view: 'lesson', course, subject, lesson, index };
}

/** A lesson's end-of-chapter quiz as a one-section exam: 1.5 minutes a question. */
export function quizExam(subject: Pick<SubjectEntry, 'id'>, lesson: Lesson): ExamSet {
  const questions = lesson.quiz ?? [];
  return {
    id: quizId(subject.id, lesson.id),
    title: { th: `แบบทดสอบท้ายบท: ${lesson.title.th}`, en: `Chapter quiz: ${lesson.title.en}` },
    blurb: {
      th: `${questions.length} ข้อ ทบทวนบท “${lesson.title.th}” ทำเสร็จแล้วดูเฉลยและคำอธิบายทุกข้อ`,
      en: `${questions.length} questions on “${lesson.title.en}”. Every answer is explained in the review.`,
    },
    minutes: Math.max(5, Math.round(questions.length * 1.5)),
    sections: [{ id: 'quiz', title: lesson.title, questions }],
  };
}

export const quizId = (subject: string, lesson: string) => `quiz:${subject}/${lesson}`;

/** Splits lessons into runs that share a group header (lessons without a group form their own run). */
export function groupRuns(lessons: LessonInfo[]): { group?: LessonInfo['group']; items: { lesson: LessonInfo; index: number }[] }[] {
  const runs: { group?: LessonInfo['group']; items: { lesson: LessonInfo; index: number }[] }[] = [];
  lessons.forEach((lesson, index) => {
    const last = runs[runs.length - 1];
    if (last && last.group?.en === lesson.group?.en) last.items.push({ lesson, index });
    else runs.push({ group: lesson.group, items: [{ lesson, index }] });
  });
  return runs;
}

export const lessonKey = (course: CourseId, subject: string, lesson: string) => `${course}/${subject}/${lesson}`;
