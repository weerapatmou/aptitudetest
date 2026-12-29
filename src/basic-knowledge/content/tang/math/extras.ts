import type { Lesson } from '../../../types';
import { MATH } from './groups';
import { legacyMath } from './legacy';

const legacy = (id: string, group: Lesson['group']): Lesson => ({ ...legacyMath.lessons.find((l) => l.id === id)!, group });

/** Lessons after the book chapters: word-problem patterns the TG paper likes. */
export const mathExtras: Lesson[] = [legacy('work-rate', MATH.tg), legacy('age-word', MATH.tg)];
