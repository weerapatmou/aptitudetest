// Coverage syllabus for Tang Physics and Tang Math: the subsection headings
// from the contents pages of the two books the user studies from (titles only).
//   S = Schaum's Outline of College Physics (9th ed.), 46 chapters + appendices
//   P = The College Panda, SAT Math Advanced Guide and Workbook, 27 chapters
// Each rebuilt lesson lists the ids it teaches in `covers`; the content test
// fails if a rebuilt chapter leaves any of its subsections uncovered.

export type SyllabusChapter = {
  /** "S14" or "P5". */
  id: string;
  subject: 'physics' | 'math';
  /** The lesson that teaches this chapter. */
  lesson: string;
  title: string;
  /** Subsection ids are `${id}:${slug}`. */
  sections: Record<string, string>;
};

const ch = (id: string, subject: SyllabusChapter['subject'], lesson: string, title: string, names: string[]): SyllabusChapter => ({
  id,
  subject,
  lesson,
  title,
  sections: Object.fromEntries(names.map((n) => [`${id}:${slug(n)}`, n])),
});

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const S = (n: number, lesson: string, title: string, names: string[]) => ch(`S${n}`, 'physics', lesson, title, names);
const P = (n: number, lesson: string, title: string, names: string[]) => ch(`P${n}`, 'math', lesson, title, names);

export const SYLLABUS: SyllabusChapter[] = [
  // ─── Schaum's College Physics ───────────────────────────────────────────
  S(1, 'vectors', 'Introduction to Vectors', ['Scalar quantity', 'Vector quantity', 'Resultant', 'Graphical addition of vectors', 'Parallelogram method', 'Subtraction of vectors', 'Trigonometric functions', 'Component of a vector', 'Component method for adding vectors', 'Unit vectors', 'Displacement']),
  S(2, 'kinematics', 'Uniformly Accelerated Motion', ['Speed', 'Velocity', 'Acceleration', 'Uniformly accelerated motion along a straight line', 'Direction is important', 'Instantaneous velocity', 'Graphical interpretations', 'Acceleration due to gravity', 'Velocity components', 'Projectile problems']),
  S(3, 'incline', "Newton's Laws", ['Mass', 'Standard kilogram', 'Force', 'Net external force', 'The newton', "Newton's First Law", "Newton's Second Law", "Newton's Third Law", 'Law of universal gravitation', 'Weight', 'Relation between mass and weight', 'Tensile force', 'Friction force', 'Normal force', 'Coefficient of kinetic friction', 'Coefficient of static friction', 'Dimensional analysis', 'Mathematical operations with units']),
  S(4, 'equilibrium', 'Equilibrium under the Action of Concurrent Forces', ['Concurrent forces', 'An object is in equilibrium', 'First condition for equilibrium', 'Problem solution method', 'Weight of an object', 'Tensile force', 'Friction force', 'Normal force']),
  S(5, 'torque', 'Equilibrium of a Rigid Body under Coplanar Forces', ['Torque', 'Two conditions for equilibrium', 'Center of gravity', 'Position of the axis is arbitrary']),
  S(6, 'energy', 'Work, Energy, and Power', ['Work', 'Unit of work', 'Energy', 'Kinetic energy', 'Gravitational potential energy', 'Work-energy theorem', 'Conservation of energy', 'Power', 'Kilowatt-hour']),
  S(7, 'machines', 'Simple Machines', ['A machine', 'Principle of work', 'Mechanical advantage', 'Efficiency']),
  S(8, 'momentum', 'Impulse and Momentum', ['Linear momentum', 'Impulse', 'Impulse causes change in momentum', 'Conservation of linear momentum', 'Collisions and explosions', 'Perfectly elastic collision', 'Coefficient of restitution', 'Center of mass']),
  S(9, 'circular-motion', 'Angular Motion in a Plane', ['Angular displacement', 'Angular speed', 'Angular acceleration', 'Equations for uniformly accelerated motion', 'Relations between angular and tangential quantities', 'Centripetal acceleration', 'Centripetal force']),
  S(10, 'rotation', 'Rigid-Body Rotation', ['Torque', 'Moment of inertia', 'Torque and angular acceleration', 'Kinetic energy of rotation', 'Combined rotation and translation', 'Work', 'Power', 'Angular momentum', 'Angular impulse', 'Parallel-axis theorem', 'Analogous linear and angular quantities']),
  S(11, 'springs', 'Simple Harmonic Motion and Springs', ['Period', 'Frequency', 'Graph of a vibratory motion', 'Displacement', 'Restoring force', 'Simple harmonic motion', 'Hookean system', 'Elastic potential energy', 'Energy interchange', 'Speed in SHM', 'Acceleration in SHM', 'Reference circle', 'Period in SHM', 'Acceleration in terms of T', 'Simple pendulum']),
  S(12, 'elasticity', 'Density; Elasticity', ['Mass density', 'Specific gravity', 'Elasticity', 'Stress', 'Strain', 'Elastic limit', "Young's modulus", 'Bulk modulus', 'Shear modulus']),
  S(13, 'fluids-static', 'Fluids at Rest', ['Average pressure', 'Standard atmospheric pressure', 'Hydrostatic pressure', "Pascal's principle", "Archimedes' principle"]),
  S(14, 'fluids-flow', 'Fluids in Motion', ['Fluid flow or discharge', 'Equation of continuity', 'Shear rate', 'Viscosity', "Poiseuille's Law", 'Work done by a piston', 'Work done by a pressure', "Bernoulli's equation", "Torricelli's theorem", 'Reynolds number']),
  S(15, 'thermal-expansion', 'Thermal Expansion', ['Temperature', 'Linear expansion of solids', 'Area expansion', 'Volume expansion']),
  S(16, 'gas-laws', 'Ideal Gases', ['Ideal gas', 'One mole of a substance', 'Ideal Gas Law', 'Special cases', 'Absolute zero', 'Standard conditions', "Dalton's Law of partial pressures", 'Gas-law problems']),
  S(17, 'kinetic-theory', 'Kinetic Theory', ['Kinetic theory', "Avogadro's number", 'Mass of a molecule', 'Average translational kinetic energy', 'Root mean square speed', 'Absolute temperature', 'Pressure', 'Mean free path']),
  S(18, 'heat', 'Heat Quantities', ['Thermal energy', 'Heat', 'Specific heat', 'Heat gained or lost', 'Heat of fusion', 'Heat of vaporization', 'Heat of sublimation', 'Calorimetry problems', 'Absolute humidity', 'Relative humidity', 'Dew point']),
  S(19, 'heat-transfer', 'Transfer of Heat Energy', ['Energy can be transferred', 'Conduction', 'Thermal resistance', 'Convection', 'Radiation']),
  S(20, 'thermo-first-law', 'First Law of Thermodynamics', ['Heat', 'Internal energy', 'Work done by a system', 'First Law of Thermodynamics', 'Isobaric process', 'Isovolumic process', 'Isothermal process', 'Adiabatic process', 'Specific heats of gases', 'Specific heat ratio', 'Work related to area', 'Efficiency of a heat engine']),
  S(21, 'entropy', 'Entropy and the Second Law', ['Second Law of Thermodynamics', 'Entropy', 'Entropy is a measure of disorder', 'Most probable state']),
  S(22, 'waves', 'Wave Motion', ['Propagating wave', 'Wave terminology', 'In-phase vibrations', 'Speed of a transverse wave', 'Standing waves', 'Conditions for resonance', 'Longitudinal waves']),
  S(23, 'sound', 'Sound', ['Sound waves', 'Equations for sound speed', 'Speed of sound in air', 'Intensity', 'Loudness', 'Intensity level', 'Beats', 'Doppler effect', 'Interference effects']),
  S(24, 'electric-field', "Coulomb's Law and Electric Fields", ["Coulomb's Law", 'Charge quantized', 'Conservation of charge', 'Test-charge concept', 'Electric field', 'Strength of the electric field', 'Electric field due to a point charge', 'Superposition principle']),
  S(25, 'capacitance', 'Potential; Capacitance', ['Potential difference', 'Absolute potential', 'Electrical potential energy', 'V related to E', 'Electron volt energy unit', 'Capacitor', 'Parallel-plate capacitor', 'Capacitors in parallel and series', 'Energy stored in a capacitor']),
  S(26, 'ohms-law', "Current, Resistance, and Ohm's Law", ['Current', 'Battery', 'Resistance', "Ohm's Law", 'Measurement of resistance by ammeter and voltmeter', 'Terminal potential difference', 'Resistivity', 'Resistance varies with temperature', 'Potential changes']),
  S(27, 'electric-power', 'Electrical Power', ['Electrical work', 'Electrical power', 'Power loss in a resistor', 'Thermal energy generated in a resistor', 'Convenient conversions']),
  S(28, 'circuits', 'Equivalent Resistance; Simple Circuits', ['Resistors in series', 'Resistors in parallel']),
  S(29, 'kirchhoff', "Kirchhoff's Laws", ["Kirchhoff's node rule", "Kirchhoff's loop rule", 'Set of equations obtained']),
  S(30, 'magnetic-force', 'Forces in Magnetic Fields', ['Magnetic field', 'Magnetic field lines', 'Magnet', 'Magnetic poles', 'Charge moving through a magnetic field', 'Direction of the force', 'Magnitude of the force', 'Magnetic field at a point', 'Force on a current in a magnetic field', 'Torque on a flat coil']),
  S(31, 'magnetic-sources', 'Sources of Magnetic Fields', ['Magnetic fields are produced', 'Direction of the magnetic field', 'Ferromagnetic materials', 'Magnetic moment', 'Magnetic field of a current element']),
  S(32, 'induction', 'Induced EMF; Magnetic Flux', ['Magnetic effects of matter', 'Magnetic field lines', 'Magnetic flux', 'Induced emf', "Faraday's Law for induced emf", "Lenz's Law", 'Motional emf']),
  S(33, 'generators-motors', 'Electric Generators and Motors', ['Electric generators', 'Electric motors']),
  S(34, 'rc-rl', 'Inductance; R-C and R-L Time Constants', ['Self-inductance', 'Mutual inductance', 'Energy stored in an inductor', 'R-C time constant', 'R-L time constant', 'Exponential functions']),
  S(35, 'ac', 'Alternating Current', ['Emf generated by a rotating coil', 'Meters', 'Thermal energy generated or power lost', "Forms of Ohm's Law", 'Phase', 'Impedance', 'Phasors', 'Resonance', 'Power loss', 'Transformer']),
  S(36, 'reflection', 'Reflection of Light', ['Nature of light', 'Law of reflection', 'Plane mirrors', 'Spherical mirrors', 'Mirror equation', 'Size of the image']),
  S(37, 'refraction', 'Refraction of Light', ['Speed of light', 'Index of refraction', 'Refraction', "Snell's Law", 'Critical angle for total internal reflection', 'Prism']),
  S(38, 'lenses', 'Thin Lenses', ['Type of lenses', 'Object and image relation', "Lensmaker's equation", 'Lens power', 'Lenses in contact']),
  S(39, 'optical-instruments', 'Optical Instruments', ['Combination of thin lenses', 'The eye', 'Magnifying glass', 'Microscope', 'Telescope']),
  S(40, 'interference', 'Interference and Diffraction of Light', ['Coherent waves', 'Relative phase', 'Interference effects', 'Diffraction', 'Single-slit diffraction', 'Limit of resolution', 'Diffraction grating equation', 'Diffraction of X-rays', 'Optical path length']),
  S(41, 'relativity', 'Relativity', ['Reference frame', 'Special theory of relativity', 'Relativistic linear momentum', 'Limiting speed', 'Relativistic energy', 'Time dilation', 'Simultaneity', 'Length contraction', 'Velocity addition formula']),
  S(42, 'quantum', 'Quantum Physics and Wave Mechanics', ['Quanta of radiation', 'Photoelectric effect', 'Momentum of a photon', 'Compton effect', 'De Broglie waves', 'Resonance of de Broglie waves', 'Quantized energies']),
  S(43, 'hydrogen-atom', 'The Hydrogen Atom', ['Hydrogen atom', 'Electron orbits', 'Energy-level diagrams', 'Emission of light', 'Spectral lines', 'Origin of spectral series', 'Absorption of light']),
  S(44, 'multielectron-atoms', 'Multielectron Atoms', ['Neutral atom', 'Quantum numbers', 'Pauli exclusion principle']),
  S(45, 'nuclei', 'Nuclei and Radioactivity', ['Nucleus', 'Nuclear charge and atomic number', 'Atomic mass unit', 'Mass number', 'Isotopes', 'Binding energies', 'Radioactivity', 'Nuclear equations']),
  S(46, 'nuclear-applied', 'Applied Nuclear Physics', ['Nuclear binding energies', 'Fission reaction', 'Fusion reaction', 'Radiation dose', 'Radiation damage potential', 'Effective radiation dose', 'High-energy accelerators', 'Momentum of a particle']),
  ch('SA', 'physics', 'math-toolkit', 'Appendices A–H', ['Significant figures', 'Trigonometry needed for college physics', 'Exponents', 'Logarithms', 'Prefixes for multiples of SI units', 'The Greek alphabet', 'Factors for conversions to SI units', 'Physical constants', 'Table of the elements']),

  // ─── The College Panda SAT Math ────────────────────────────────────────
  P(1, 'exponents-radicals', 'Exponents & Radicals', ['Laws of exponents', 'Evaluating expressions with exponents', 'Solving equations with exponents', 'Simplifying square roots']),
  P(2, 'percent-interest', 'Percent', ['Percent change', 'Simple interest and compound interest', 'Percent word problems']),
  P(3, 'growth', 'Exponential vs. Linear Growth', ['Linear growth and decay', 'Exponential growth and decay', 'Positive and negative association']),
  P(4, 'proportion', 'Proportion', ['Proportion']),
  P(5, 'speed-units', 'Rates', ['Rates', 'Conversion factors']),
  P(6, 'expressions', 'Expressions', ['Combining like terms', 'Expansion and factoring', 'Combining, dividing, and splitting fractions']),
  P(7, 'solving-equations', 'Manipulating & Solving Equations', ['Common mistakes to avoid', 'Tools for isolating variables', 'How to deal with complicated equations']),
  P(8, 'equation-strategies', 'More Equation Solving Strategies', ['Matching coefficients', 'Clearing denominators']),
  P(9, 'systems', 'Systems of Equations', ['Substitution', 'Elimination', 'Systems with no solutions and infinite solutions', 'Word problems', 'More complex systems', 'Graphs of systems of equations']),
  P(10, 'inequalities', 'Inequalities', ['How to solve inequalities', 'Inequality word problems', 'Graphs of inequalities']),
  P(11, 'word-problems', 'Word Problems', ['Word problems']),
  P(12, 'lines', 'Lines', ['Slope and y-intercept', 'Slope-intercept form and point-slope form', 'Finding the intersection of two lines', 'Parallel and perpendicular lines', 'Horizontal and vertical lines']),
  P(13, 'linear-models', 'Interpreting Linear Models', ['Interpreting linear models']),
  P(14, 'functions', 'Functions', ['What is a function', 'When is a function undefined', 'Composite functions', 'Finding the solutions to a function', 'Identifying function graphs']),
  P(15, 'quadratics', 'Quadratics', ['Tactics for finding the roots', 'Completing the square', 'The vertex and vertex form', 'The discriminant', 'Quadratic models']),
  P(16, 'synthetic-division', 'Synthetic Division', ['Performing synthetic division', 'Equivalent expressions', 'The remainder theorem']),
  P(17, 'complex-numbers', 'Complex Numbers', ['Complex numbers']),
  P(18, 'absolute-value', 'Absolute Value', ['Absolute value']),
  P(19, 'angles', 'Angles', ['Exterior angle theorem', 'Parallel lines', 'Polygons']),
  P(20, 'triangles', 'Triangles', ['Isosceles and equilateral triangles', 'Right triangles', 'Special right triangles', 'Similar triangles', 'Radians']),
  P(21, 'circles', 'Circles', ['Area and circumference', 'Arc length', 'Area of a sector', 'Central and inscribed angles', 'Equations of circles']),
  P(22, 'trig', 'Trigonometry', ['Sine, cosine, and tangent', 'Trigonometric identities', 'Evaluating trigonometric expressions']),
  P(23, 'reading-data', 'Reading Data', ['Reading data']),
  P(24, 'probability', 'Probability', ['Probability']),
  P(25, 'statistics', 'Statistics I', ['Mean, median, and mode', 'Range and standard deviation', 'Histograms and dot plots', 'Word problems involving averages']),
  P(26, 'statistics-2', 'Statistics II', ['Statistical sampling', 'Using and interpreting the line of best fit', 'Margin of error', 'Confidence intervals', 'Experimental design and conclusions']),
  P(27, 'volume', 'Volume', ['Volume']),
];

/** All subsection ids of one chapter. */
export const sectionIds = (chapterId: string) => Object.keys(SYLLABUS.find((c) => c.id === chapterId)?.sections ?? {});
