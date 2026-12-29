import type { ComponentType } from 'react';
import type { FigureProps } from '../types';
import { physicsFigures } from './physics';
import { mathFigures } from './math';
import { gkFigures } from './gk';
import { tutorFigures } from './tutor';
import { tutor2Figures } from './tutor2';
import { avmedFigures } from './avmed';

/** One figure file's figures, by id. */
export type FigurePart = Record<string, ComponentType<FigureProps>>;

/**
 * Every registered figure by id. The files above are always here; the chapter
 * figure files (phy-*, math-alg*, math-geo, math-data) are registered when the
 * chapter group that uses them loads (see content/entries.ts).
 */
export const FIGURES: FigurePart = {};

const registered = new Set<FigurePart>();
const owners = new Map<string, number>();

/** Adds figure files to FIGURES. Registering the same file again does nothing. */
export function registerFigures(...parts: FigurePart[]) {
  for (const part of parts) {
    if (registered.has(part)) continue;
    registered.add(part);
    for (const [id, fig] of Object.entries(part)) {
      owners.set(id, (owners.get(id) ?? 0) + 1);
      FIGURES[id] = fig;
    }
  }
}

/** Ids that appear in more than one registered figure file (a bug; the content test checks it). */
export const duplicateFigureIds = () => [...owners].filter(([, n]) => n > 1).map(([id]) => id);

registerFigures(physicsFigures, mathFigures, gkFigures, tutorFigures, tutor2Figures, avmedFigures);
