import type { Part } from '../../entries';

// Tang · Physics, loaded one chapter group at a time. Each part brings its
// lessons and the figure files they draw (the shared figure files physics.tsx
// and math.tsx are always loaded). meta.test.ts checks every lesson sits in
// exactly one part and every figure it uses is available.

export const physicsParts: Record<string, Part> = {
  mechanics1: () => Promise.all([import('./mechanics1'), import('../../../figures/phy-mech1')]).then(([m, f]) => ({ lessons: m.mechanics1, figures: [f.phyMech1Figures] })),
  mechanics2: () => Promise.all([import('./mechanics2'), import('../../../figures/phy-mech2')]).then(([m, f]) => ({ lessons: m.mechanics2, figures: [f.phyMech2Figures] })),
  fluids: () => Promise.all([import('./fluids'), import('../../../figures/phy-fluids')]).then(([m, f]) => ({ lessons: m.fluids, figures: [f.phyFluidsFigures] })),
  heat: () => Promise.all([import('./heat'), import('../../../figures/phy-heat')]).then(([m, f]) => ({ lessons: m.heat, figures: [f.phyHeatFigures] })),
  waves: () => Promise.all([import('./waves'), import('../../../figures/phy-waves')]).then(([m, f]) => ({ lessons: m.waves, figures: [f.phyWavesFigures] })),
  electricity: () => Promise.all([import('./electricity'), import('../../../figures/phy-elec')]).then(([m, f]) => ({ lessons: m.electricity, figures: [f.phyElecFigures] })),
  magnetism: () => Promise.all([import('./magnetism'), import('../../../figures/phy-mag')]).then(([m, f]) => ({ lessons: m.magnetism, figures: [f.phyMagFigures] })),
  optics: () => Promise.all([import('./optics'), import('../../../figures/phy-optics')]).then(([m, f]) => ({ lessons: m.optics, figures: [f.phyOpticsFigures] })),
  modern: () => Promise.all([import('./modern'), import('../../../figures/phy-modern')]).then(([m, f]) => ({ lessons: m.modern, figures: [f.phyModernFigures] })),
  extras: () => import('./extras').then((m) => ({ lessons: m.physicsExtras })),
};
