import type { PracticeMode } from '@/shared/exam';
import type { M3, V3 } from './geom/vec';

export type Difficulty = 'easy' | 'normal' | 'hard';
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };

export type SolidKind = 'cube' | 'box' | 'prism';

/** One face of a solid: vertices CCW seen from outside, a glyph and its "up" direction (unit, in the face plane). */
export type Face3 = {
  /** Identity of the face on the reference solid (stable across poses and nets). */
  id: number;
  verts: V3[];
  glyph: number;
  up: V3;
};

/** A solid with painted faces, centred on the origin. */
export type Solid = { kind: SolidKind; faces: Face3[] };

/** A face of a flat net. Coordinates live in the plane z = 0, outside facing +z. */
export type NetFace = {
  /** The solid face this net face becomes. */
  faceId: number;
  poly: V3[];
  /** Index of the parent face in `Net.faces` (−1 for the root). */
  parent: number;
  /** Hinge with the parent: two points on the shared edge (net coordinates). */
  hinge: [V3, V3] | null;
  /** Fold angle at the hinge (rad): the angle between the two faces' outward normals on the solid. */
  foldAngle: number;
  glyph: number;
  up: V3;
};

export type Net = { faces: NetFace[]; kind: SolidKind; shape: string };

export type ErrorType = 'rotate' | 'swap' | 'mirror' | 'opposite';

export type OptionError = {
  type: ErrorType;
  /** Glyph ids the review should highlight. */
  glyphs: number[];
};

/** A drawing of a solid in a pose. */
export type SolidView = {
  solid: Solid;
  pose: M3;
};

export type ForwardItem = {
  direction: 'forward';
  kind: SolidKind;
  truth: Solid;
  net: Net;
  options: SolidView[];
  errors: (OptionError | null)[];
  correctIndex: number;
};

export type ReverseItem = {
  direction: 'reverse';
  kind: SolidKind;
  truth: Solid;
  stem: SolidView;
  options: Net[];
  errors: (OptionError | null)[];
  correctIndex: number;
};

export type NetItem = ForwardItem | ReverseItem;

export type NetSession = {
  seed: number;
  difficulty: Difficulty;
  items: NetItem[];
};

export type Settings = {
  difficulty: Difficulty;
  questionCount: number;
  mode: PracticeMode;
};
