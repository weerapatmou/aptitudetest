import type { M3 } from '@/net-folding/geom/vec';
import type { Pro1Level } from '@/pro1';
import type { Cube, P3, View } from './generate/cube';
import type { NetLayout } from './generate/net';

export type { Pro1Level };

/** How a distractor was made from a true drawing (exactly one per distractor). */
export type Fault =
  /** One face's pattern turned by `quarters` quarter turns about its own normal. */
  | { kind: 'turn'; pos: number; quarters: 1 | 2 | 3 }
  /** Two adjacent faces exchanged, each folded over their shared edge. */
  | { kind: 'swap'; pos: [number, number] }
  /** A drawing of the mirror-image cube. */
  | { kind: 'mirror' }
  /** Face `pos` replaced by the face opposite face `oppositeOf` (both shown together). */
  | { kind: 'opposite'; pos: number; oppositeOf: number };

export type FaultKind = Fault['kind'];

/**
 * What the review highlights for an option, in the TRUE cube's own frame
 * (so it can be found on the net): the faces involved (by normal) and, when
 * there is one, the cube edge where the decision is made.
 */
export type Decider = { faces: P3[]; edge: [P3, P3] | null };

export type BoxOption = {
  view: View;
  /** Rotation from the (true or mirrored) cube's frame to the drawing. */
  pose: M3;
  /** True when drawn from the mirror-image cube. */
  mirrored: boolean;
  /** null for the correct option. */
  fault: Fault | null;
  /** Edge/face highlight for the review, in the true cube's frame. */
  decider: Decider;
  /** Edge to highlight on this option's drawing, in view coordinates. */
  viewEdge: [P3, P3] | null;
};

export type BoxItem = {
  id: string;
  level: Pro1Level;
  layout: NetLayout;
  cube: Cube;
  options: BoxOption[];
  correctIndex: number;
};
