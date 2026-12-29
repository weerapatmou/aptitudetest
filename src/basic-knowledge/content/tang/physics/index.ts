import type { Subject } from '../../../types';
import { physicsHead } from './head';
import { mechanics1 } from './mechanics1';
import { mechanics2 } from './mechanics2';
import { fluids } from './fluids';
import { heat } from './heat';
import { waves } from './waves';
import { electricity } from './electricity';
import { magnetism } from './magnetism';
import { optics } from './optics';
import { modern } from './modern';
import { physicsExtras } from './extras';

// Tang · Physics, one lesson per chapter of Schaum's College Physics, grouped
// by unit, then the aviation extras. This static list is for tests and for
// generating meta.ts; the app lists lessons from meta.ts and loads them from
// parts.ts, so nothing in the app should import this file.

export const tangPhysics: Subject = {
  ...physicsHead,
  lessons: [...mechanics1, ...mechanics2, ...fluids, ...heat, ...waves, ...electricity, ...magnetism, ...optics, ...modern, ...physicsExtras],
};
