import type { Part } from '../../entries';

// Tang · Mathematics, loaded one chapter group at a time (see physics/parts.ts).

export const mathParts: Record<string, Part> = {
  algebra1: () => Promise.all([import('./algebra1'), import('../../../figures/math-alg1')]).then(([m, f]) => ({ lessons: m.algebra1, figures: [f.mathAlg1Figures] })),
  algebra2: () =>
    Promise.all([import('./algebra2'), import('../../../figures/math-alg2'), import('../../../figures/math-alg1')]).then(([m, f, f1]) => ({
      lessons: m.algebra2,
      figures: [f.mathAlg2Figures, f1.mathAlg1Figures],
    })),
  algebra3: () => Promise.all([import('./algebra3'), import('../../../figures/math-alg3')]).then(([m, f]) => ({ lessons: m.algebra3, figures: [f.mathAlg3Figures] })),
  geometry: () => Promise.all([import('./geometry'), import('../../../figures/math-geo')]).then(([m, f]) => ({ lessons: m.geometry, figures: [f.mathGeoFigures] })),
  data: () => Promise.all([import('./data'), import('../../../figures/math-data')]).then(([m, f]) => ({ lessons: m.data, figures: [f.mathDataFigures] })),
  extras: () => import('./extras').then((m) => ({ lessons: m.mathExtras })),
};
