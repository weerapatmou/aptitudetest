import { registerFigures, type FigurePart } from '../figures';
import type { Lesson, LessonInfo, Subject, SubjectEntry } from '../types';

/** What the course and subject pages need to list a lesson. */
export function infoOf(lesson: Lesson, part?: string): LessonInfo {
  const info: LessonInfo = { id: lesson.id, title: lesson.title, summary: lesson.summary, quizCount: lesson.quiz?.length ?? 0 };
  if (lesson.minutes !== undefined) info.minutes = lesson.minutes;
  if (lesson.weight) info.weight = lesson.weight;
  if (lesson.group) info.group = lesson.group;
  if (lesson.ref) info.ref = lesson.ref;
  if (part) info.part = part;
  return info;
}

/** A subject whose lessons are already in memory. */
export function eagerSubject({ lessons, ...head }: Subject): SubjectEntry {
  const byId = new Map(lessons.map((l) => [l.id, l]));
  return {
    ...head,
    lessons: lessons.map((l) => infoOf(l)),
    lesson: (id) => byId.get(id)!,
    loadAll: async () => lessons,
  };
}

/** Loads one chapter group: its full lessons and the figure files they draw. */
export type Part = () => Promise<{ lessons: Lesson[]; figures?: FigurePart[] }>;

/**
 * A subject that lists `infos` up front and loads each part (chapter group)
 * the first time one of its lessons opens. A failed load is forgotten, so the
 * next attempt tries again.
 */
export function onDemandSubject(head: Omit<Subject, 'lessons'>, infos: LessonInfo[], parts: Record<string, Part>): SubjectEntry {
  const loaded = new Map<string, Map<string, Lesson>>();
  const pending = new Map<string, Promise<Map<string, Lesson>>>();

  const load = (part: string) => {
    let p = pending.get(part);
    if (!p) {
      p = parts[part]!().then(({ lessons, figures = [] }) => {
        registerFigures(...figures);
        const byId = new Map(lessons.map((l) => [l.id, l]));
        loaded.set(part, byId);
        return byId;
      });
      p.catch(() => pending.delete(part));
      pending.set(part, p);
    }
    return p;
  };
  const partOf = (id: string) => {
    const part = infos.find((i) => i.id === id)?.part;
    if (!part) throw new Error(`No lesson "${id}" in ${head.id}`);
    return part;
  };

  return {
    ...head,
    lessons: infos,
    lesson: (id) => {
      const part = partOf(id);
      const ready = loaded.get(part);
      return ready ? ready.get(id)! : load(part).then((byId) => byId.get(id)!);
    },
    loadAll: async () => {
      await Promise.all([...new Set(infos.map((i) => i.part!))].map(load));
      return infos.map((i) => loaded.get(i.part!)!.get(i.id)!);
    },
  };
}
