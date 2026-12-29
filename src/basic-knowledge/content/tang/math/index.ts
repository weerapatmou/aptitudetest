import type { Subject } from '../../../types';
import { mathHead } from './head';
import { algebra1 } from './algebra1';
import { algebra2 } from './algebra2';
import { algebra3 } from './algebra3';
import { geometry } from './geometry';
import { data } from './data';
import { mathExtras } from './extras';

// Tang · Mathematics, one lesson per chapter of The College Panda SAT Math,
// grouped by unit, then the TG patterns. Static list for tests and meta.ts
// generation only (see physics/index.ts).

export const tangMath: Subject = {
  ...mathHead,
  lessons: [...algebra1, ...algebra2, ...algebra3, ...geometry, ...data, ...mathExtras],
};
