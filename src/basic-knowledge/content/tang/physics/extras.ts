import type { Lesson } from '../../../types';
import { PHY } from './groups';
import { legacyPhysics } from './legacy';

const legacy = (id: string, group: Lesson['group']): Lesson => ({ ...legacyPhysics.lessons.find((l) => l.id === id)!, group });

/** Lessons after the book chapters: the TG-specific aviation items from the 2025 paper. */
export const physicsExtras: Lesson[] = [legacy('flight-physics', PHY.aviation)];
