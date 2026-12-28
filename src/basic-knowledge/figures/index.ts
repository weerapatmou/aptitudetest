import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { physicsFigures } from './physics';
import { mathFigures } from './math';
import { gkFigures } from './gk';
import { tutorFigures } from './tutor';
import { tutor2Figures } from './tutor2';
import { avmedFigures } from './avmed';

const parts = [physicsFigures, mathFigures, gkFigures, tutorFigures, tutor2Figures, avmedFigures];

/** Every figure by id. A duplicate id across files is a bug (the content test checks it). */
export const FIGURES: Record<string, ComponentType<FigureProps>> = Object.assign({}, ...parts);

/** Ids that appear in more than one figure file. */
export const DUPLICATE_FIGURE_IDS: string[] = (() => {
  const seen = new Map<string, number>();
  for (const p of parts) for (const id of Object.keys(p)) seen.set(id, (seen.get(id) ?? 0) + 1);
  return [...seen].filter(([, n]) => n > 1).map(([id]) => id);
})();
