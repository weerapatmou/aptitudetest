export type Pt = { x: number; y: number };

export type Polygon = Pt[];

export type BoundingBox = { minX: number; minY: number; maxX: number; maxY: number };

export type InternalElementKind =
  | 'circle'
  | 'square'
  | 'triangle'
  | 'rightTriangle'
  | 'pentagon'
  | 'hexagon'
  | 'star5'
  | 'diamond'
  | 'arrow'
  | 'crescent'
  | 'lShape'
  | 'trapezoid'
  | 'parallelogram'
  | 'plus'
  | 'teardrop'
  | 'semicircle';

export const ALL_INTERNAL_KINDS: InternalElementKind[] = [
  'circle', 'square', 'triangle', 'rightTriangle',
  'pentagon', 'hexagon', 'star5', 'diamond',
  'arrow', 'crescent', 'lShape', 'trapezoid',
  'parallelogram', 'plus', 'teardrop', 'semicircle',
];

/**
 * Handed kinds: no mirror line, so the mirror image is a different shape.
 * (The crescent is NOT here — it is mirror-symmetric about its own axis.)
 */
export const CHIRAL_KINDS: InternalElementKind[] = [
  'arrow', 'lShape', 'parallelogram', 'rightTriangle',
];

export type FillStyle = 'solid' | 'hatched' | 'dotted' | 'none';

export type InternalElement = {
  kind: InternalElementKind;
  center: Pt;
  size: number;
  filled: boolean;
  fillStyle?: FillStyle;
  rotation: number;
};

export type OuterShape =
  | { kind: 'irregularPolygon'; vertices: Pt[] }
  | { kind: 'notchedRectangle'; vertices: Pt[] }
  | { kind: 'arrowhead'; vertices: Pt[] }
  | { kind: 'lShape'; vertices: Pt[] }
  | { kind: 'asymmetricEllipse'; rx: number; ry: number; flatSide?: 'top' | 'left' }
  | { kind: 'irregularHexagon'; vertices: Pt[] }
  | { kind: 'kite'; vertices: Pt[] }
  | { kind: 'chevron'; vertices: Pt[] }
  | { kind: 'teardrop'; vertices: Pt[] }
  | { kind: 'gear'; vertices: Pt[] }
  | { kind: 'pinwheel'; vertices: Pt[] }
  | { kind: 'combBar'; vertices: Pt[] }
  | { kind: 'unevenStar'; vertices: Pt[] }
  | { kind: 'pennant'; vertices: Pt[] }
  // Arrow family
  | { kind: 'arrowFat'; vertices: Pt[] }
  | { kind: 'arrowThin'; vertices: Pt[] }
  | { kind: 'arrowBent'; vertices: Pt[] }
  | { kind: 'arrowDouble'; vertices: Pt[] }
  | { kind: 'notchedArrow'; vertices: Pt[] }
  // Star family
  | { kind: 'starFour'; vertices: Pt[] }
  | { kind: 'starSix'; vertices: Pt[] }
  | { kind: 'starSeven'; vertices: Pt[] }
  | { kind: 'starEight'; vertices: Pt[] }
  // Letter / symbol shapes
  | { kind: 'tShape'; vertices: Pt[] }
  | { kind: 'zShape'; vertices: Pt[] }
  | { kind: 'fShape'; vertices: Pt[] }
  | { kind: 'crossShape'; vertices: Pt[] }
  | { kind: 'boltShape'; vertices: Pt[] }
  | { kind: 'lShapeWide'; vertices: Pt[] }
  // Organic / natural shapes
  | { kind: 'leafShape'; vertices: Pt[] }
  | { kind: 'crescentShape'; vertices: Pt[] }
  | { kind: 'cloudShape'; vertices: Pt[] }
  | { kind: 'dropletLong'; vertices: Pt[] }
  | { kind: 'dropletFat'; vertices: Pt[] }
  | { kind: 'blobAsym'; vertices: Pt[] }
  // Geometric variants
  | { kind: 'trapezoidRight'; vertices: Pt[] }
  | { kind: 'trapezoidSkew'; vertices: Pt[] }
  | { kind: 'parallelogramAsym'; vertices: Pt[] }
  | { kind: 'shieldShape'; vertices: Pt[] }
  | { kind: 'homeShape'; vertices: Pt[] }
  | { kind: 'diamondAsym'; vertices: Pt[] }
  | { kind: 'rectangleWave'; vertices: Pt[] }
  | { kind: 'rectangleStep'; vertices: Pt[] }
  // Gear / mechanical
  | { kind: 'gearFew'; vertices: Pt[] }
  | { kind: 'gearMany'; vertices: Pt[] }
  | { kind: 'sawblade'; vertices: Pt[] }
  | { kind: 'ratchet'; vertices: Pt[] }
  // Extended polygon variants
  | { kind: 'irregularOctagon'; vertices: Pt[] }
  | { kind: 'concavePolygon'; vertices: Pt[] }
  // Round 2 – Arrow / Pointer
  | { kind: 'arrowHook'; vertices: Pt[] }
  | { kind: 'arrowWide'; vertices: Pt[] }
  | { kind: 'bannerArrow'; vertices: Pt[] }
  // Round 2 – Letter / Symbol
  | { kind: 'eShape'; vertices: Pt[] }
  | { kind: 'rShape'; vertices: Pt[] }
  | { kind: 'pShape'; vertices: Pt[] }
  | { kind: 'yShape'; vertices: Pt[] }
  | { kind: 'vShape'; vertices: Pt[] }
  | { kind: 'nShape'; vertices: Pt[] }
  | { kind: 'uShape'; vertices: Pt[] }
  // Round 2 – Organic / Natural
  | { kind: 'fishShape'; vertices: Pt[] }
  | { kind: 'mushroomShape'; vertices: Pt[] }
  | { kind: 'waveRibbon'; vertices: Pt[] }
  | { kind: 'fanShape'; vertices: Pt[] }
  | { kind: 'pawShape'; vertices: Pt[] }
  | { kind: 'speechBubble'; vertices: Pt[] }
  // Round 2 – Geometric / Architectural
  | { kind: 'archShape'; vertices: Pt[] }
  | { kind: 'keystone'; vertices: Pt[] }
  | { kind: 'bracketShape'; vertices: Pt[] }
  | { kind: 'crenellated'; vertices: Pt[] }
  | { kind: 'fanSector'; vertices: Pt[] }
  // Round 2 – Tool / Industrial
  | { kind: 'keyShape'; vertices: Pt[] }
  | { kind: 'wrenchHead'; vertices: Pt[] }
  | { kind: 'zigzagShape'; vertices: Pt[] }
  | { kind: 'hexBolt'; vertices: Pt[] };

export type Figure = {
  outer: OuterShape;
  internals: InternalElement[];
};

export type Transform = {
  rotate: number;
  flipX: boolean;
};

export type DistractorKind =
  | 'correct'
  | 'mirror'
  | 'mirror-swap'
  | 'swap'
  | 'shift'
  | 'inner-rotated'
  | 'kind-changed';

export type Candidate = {
  figure: Figure;
  transform: Transform;
  kind: DistractorKind;
  explanation: string;
  /**
   * Indices (into `figure.internals`) of the element(s) this distractor
   * changed — ringed in the review. Absent for the correct option and mirrors.
   */
  changed?: number[];
};

export type Difficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type PracticeMode = 'sequential' | 'sheet';

export type RotationSettings = {
  count: number;
  difficulty: Difficulty;
  /** Layout: one at a time, or the whole sheet. */
  mode: PracticeMode;
  /** Practice (feedback as before) or exam (timed, formula-scored). Absent in old saves = practice. */
  testMode?: 'practice' | 'exam';
};

export type Puzzle = {
  original: Figure;
  candidates: Candidate[];
  correctIndex: number;
  /** The correct option's rotation, normalised to (−180, 180]. */
  rotation: number;
  difficulty: Difficulty;
  /** Half-size of the shared square viewBox (original + all options). */
  viewHalf?: number;
};

export type SessionResult = {
  puzzle: Puzzle;
  pickedIndex: number;
  correct: boolean;
};
