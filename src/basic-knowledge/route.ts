import { COURSES } from './content';
import type { Course, CourseId, ExamSet, Lesson, Subject } from './types';

export type BkView =
  | { view: 'course'; course: Course }
  | { view: 'subject'; course: Course; subject: Subject }
  | { view: 'lesson'; course: Course; subject: Subject; lesson: Lesson; index: number }
  | { view: 'exam'; course: Course; exam: ExamSet };

const isCourse = (v: string | undefined): v is CourseId => v === 'tang' || v === 'tutor';

/**
 * Resolves the sub path after `#/bk/`:
 * "" | "tang" → course home · "tang/physics" → subject · "tang/physics/incline" → lesson ·
 * "tang/exam/sptg2025" → exam. Anything unknown falls back to the nearest valid page.
 */
export function resolveBk(sub: string): BkView {
  const [c, a, b] = sub.split('/').filter(Boolean);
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
  return { view: 'lesson', course, subject, lesson: subject.lessons[index]!, index };
}

export const lessonKey = (course: CourseId, subject: string, lesson: string) => `${course}/${subject}/${lesson}`;
