import type { PracticeMode } from '@/shared/exam';

export type Difficulty = 'easy' | 'normal' | 'hard';
export type DifficultyOrMixed = Difficulty | 'mixed';

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

/** The six canonical rotation commands the solver applies in order. */
export type Command =
  | 'turn-left'
  | 'turn-right'
  | 'turn-forwards'
  | 'turn-backwards'
  | 'flip-left'
  | 'flip-right';

export const COMMANDS: readonly Command[] = [
  'turn-left',
  'turn-right',
  'turn-forwards',
  'turn-backwards',
  'flip-left',
  'flip-right',
] as const;

export const COMMAND_LABEL: Record<Command, string> = {
  'turn-left': 'Turn left',
  'turn-right': 'Turn right',
  'turn-forwards': 'Turn forwards',
  'turn-backwards': 'Turn backwards',
  'flip-left': 'Flip left',
  'flip-right': 'Flip right',
};

/** The mark glyph variants the generator can choose from (cosmetic only). */
export type Glyph = 'arrow-cross' | 'arrow' | 'flag' | 'tee' | 'el';

/**
 * One of the three camera-facing faces of the isometric cube. Internal names
 * follow the screen: 'left' is the lower-left face, 'right' the lower-right.
 * In the commands' frame the lower-left face is the cube's FRONT ("turn
 * forwards" tips the top onto it) and the lower-right face is its RIGHT side
 * ("flip right" tips the top onto it) — see FACE_NAME.
 */
export type Face = 'top' | 'right' | 'left';
/** The three faces turned away from the viewer. */
export type HiddenFace = 'bottom' | 'back' | 'left-side';
/** In-plane rotation of the mark on its face, in degrees. */
export type Angle = 0 | 90 | 180 | 270;

export type Vec3 = { x: number; y: number; z: number };

/**
 * Where the mark sits after some rotation: a visible face + its in-plane angle,
 * or hidden (face null). For a hidden mark, `hidden` names the face and
 * `hiddenUp` is the glyph's world-space up, so the replay can ghost it.
 */
export type Placement = { face: Face | null; angle: Angle; hidden?: HiddenFace; hiddenUp?: Vec3 };

/** Face names in the commands' frame (front = lower-left, right = lower-right). */
export const FACE_NAME: Record<Face, string> = {
  top: 'top',
  left: 'front',
  right: 'right side',
};

export const HIDDEN_FACE_NAME: Record<HiddenFace, string> = {
  bottom: 'bottom',
  back: 'back',
  'left-side': 'left side',
};

export type DistractorKind = 'correct' | 'same-face-rotated' | 'other-face' | 'off-by-one' | 'reversed-step';

export const DISTRACTOR_EXPLANATION: Record<Exclude<DistractorKind, 'correct'>, string> = {
  'same-face-rotated': 'right face, but the mark is turned the wrong way.',
  'other-face': 'the mark ends up on a different face.',
  'off-by-one': 'where you land with one turn too many, too few, or one step skipped.',
  'reversed-step': 'where you land if one command is turned the wrong way.',
};

export type Choice = {
  placement: Placement;
  isCorrect: boolean;
  kind: DistractorKind;
};

export type Puzzle = {
  id: string;
  /** Which glyph is drawn for the mark (cosmetic; same on every cube in the question). */
  glyph: Glyph;
  /** Mark position before any command (always on a visible face). */
  initial: Placement;
  /** The rotation sequence to apply, in order. */
  commands: Command[];
  /** Mark position after each command (steps[last] is the final answer). For replay. */
  steps: Placement[];
  /** Six choices (A–F), shuffled. */
  choices: Choice[];
  correctIndex: number;
  difficulty: Difficulty;
  /** Shared SVG viewBox for every cube in the question. */
  viewBox: string;
};

export type Settings = {
  count: number;
  difficulty: DifficultyOrMixed;
  /** Optional: settings saved before exam mode existed load as practice. */
  mode?: PracticeMode;
};

export type SheetResult = {
  puzzle: Puzzle;
  /** Choice index the solver selected, or null if unanswered. */
  selected: number | null;
  correct: boolean;
};
