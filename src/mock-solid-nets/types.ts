import type { M3, V3 } from '@/net-folding/geom/vec';
import type { Pro1Level } from '@/pro1';

export type { Pro1Level, M3, V3 };

export type ShapeKind =
  | 'cube'
  | 'box'
  | 'pyramid'
  | 'prism'
  | 'house'
  | 'frustum'
  | 'octahedron'
  | 'chamfer'
  | 'lshape'
  | 'vnotch'
  | 'step';

/**
 * Face designs, as in the booklet: a fully shaded face (dark, or light
 * grey), half shaded along a diagonal, a band along one edge, a small inner
 * shape, a single line, or a corner triangle. `half`, `band`, `line` and
 * `corner` are directional.
 */
export type DesignKind = 'blank' | 'full' | 'light' | 'half' | 'band' | 'inner' | 'line' | 'corner';

/** A design placed on a face: kind, the anchor edge/vertex index, and (triangle halves) which side. */
export type DesignSpec = { kind: DesignKind; anchor: number; flip: boolean };

/** The drawn geometry of a design, in the same space as its face. */
export type DesignGeo = { fills: V3[][]; lines: [V3, V3][] };

/**
 * One decorated face. `id` = which face of the reference solid sits here;
 * `src` = the face whose design is drawn on it (differs only in a faulted
 * or mirrored drawing).
 */
export type DFace = { id: number; verts: V3[]; kind: DesignKind; geo: DesignGeo; src?: number };

/** A decorated solid (faces in any pose). */
export type DSolid = { shape: ShapeKind; faces: DFace[] };

/** A face of a flat net (plane z = 0, outside facing +z). */
export type NetFace = {
  /** The reference solid face this net face becomes. */
  faceId: number;
  poly: V3[];
  /** Index of the parent face in `Net.faces` (−1 for the root). */
  parent: number;
  /** Hinge with the parent: the shared edge, net coordinates. */
  hinge: [V3, V3] | null;
  /** Signed fold angle (rad): > 0 folds away from the viewer (convex edge), < 0 toward (reflex edge). */
  angle: number;
  kind: DesignKind;
  geo: DesignGeo;
};

export type Net = { faces: NetFace[] };

/** How a distractor was made (exactly one fault each). */
export type Fault =
  /** A design that belongs to face `from` (hidden here) drawn on face `face`. */
  | { kind: 'wrong'; face: number; from: number }
  /** The design on `face` turned or mirrored within its face. */
  | { kind: 'turn'; face: number }
  /** The designs of two visible faces exchanged. */
  | { kind: 'swap'; faces: [number, number] }
  /** The mirror-image solid. `faces`: an adjacent pair of designed faces to compare. */
  | { kind: 'mirror'; faces: [number, number] }
  /** Face `face` shows the design of `from`, which is opposite visible face `opposite`. */
  | { kind: 'opposite'; face: number; from: number; opposite: number };

export type FaultKind = Fault['kind'];

/** One drawn option: a decorated solid already in its drawing pose. */
export type Option = {
  solid: DSolid;
  /** Rotation from the reference frame to the drawing (after the mirror, for a mirror option). */
  pose: M3;
  /** Faces (by id) that are seen in the drawing. */
  visible: number[];
  fault: Fault | null;
};

export type SolidItem = {
  id: string;
  level: Pro1Level;
  shape: ShapeKind;
  /** The decorated solid in its reference pose. */
  truth: DSolid;
  net: Net;
  options: Option[];
  correctIndex: number;
};
