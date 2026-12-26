import type { Angle, Command, Face, Glyph, HiddenFace } from '../types';
import { cross, FACE_CENTER, FACES, glyphUpFor, HIDDEN_FACE_CENTER, HIDDEN_FACES, type Vec3 } from './cube';

// 2:1 dimetric isometric projection, matching cube-counting-puzzle/iso.ts.
export const TW = 24; // tile half-width  (per x or y)
export const TH = 12; // tile half-height (per x or y)
export const CH = 24; // cube height (per z)

export type Pt = { x: number; y: number };

/** Project a lattice vector/point. x → lower-right, y → lower-left, z → up. */
export function projVec(d: Vec3): Pt {
  return { x: (d.x - d.y) * TW, y: (d.x + d.y) * TH - d.z * CH };
}
export function project(x: number, y: number, z: number): Pt {
  return projVec({ x, y, z });
}

/** The three camera-facing faces of the unit cube spanning [0,1]³. */
export const CUBE_FACES: Record<Face, Pt[]> = {
  top: [project(0, 0, 1), project(1, 0, 1), project(1, 1, 1), project(0, 1, 1)],
  right: [project(1, 0, 0), project(1, 1, 0), project(1, 1, 1), project(1, 0, 1)],
  left: [project(0, 1, 0), project(1, 1, 0), project(1, 1, 1), project(0, 1, 1)],
};

/** The three hidden back edges meeting at the occluded corner (0,0,0). */
export const HIDDEN_EDGES: Array<[Pt, Pt]> = [
  [project(0, 0, 0), project(1, 0, 0)],
  [project(0, 0, 0), project(0, 1, 0)],
  [project(0, 0, 0), project(0, 0, 1)],
];

/** Constant viewBox: the cube is a fixed size, so every figure shares one frame. */
export const VIEWBOX = '-36 -38 72 74';

/** Fraction of a face edge the mark glyph spans (half-extent). */
const MARK_SCALE = 0.34;

/**
 * Map glyph-local coords (gx → right, gy → up, both in [-1,1]) to screen space
 * for a face with world `normal`, glyph `up` and lattice `center`. Linear in the
 * lattice, so the parallelogram's foreshortening is handled automatically.
 *
 * The glyph's right is normal × up. The world → screen projection here is a
 * reflection (x → lower-right, y → lower-left viewed from (1,1,1)), and that
 * flip cancels the left-handed in-plane frame, so on screen every glyph reads
 * un-mirrored (an "el" reads as L, never J). iso.test.ts checks this on every
 * face and angle.
 */
function mapperFor(center: Vec3, normal: Vec3, up: Vec3): (gx: number, gy: number) => Pt {
  const right = cross(normal, up);
  const C = projVec(center);
  const PU = projVec(up);
  const PV = projVec(right);
  return (gx, gy) => ({
    x: C.x + MARK_SCALE * (gx * PV.x + gy * PU.x),
    y: C.y + MARK_SCALE * (gx * PV.y + gy * PU.y),
  });
}

/** Glyph mapper for a visible face + in-plane angle. */
export function markMapper(face: Face, angle: Angle): (gx: number, gy: number) => Pt {
  const f = FACES.find((d) => d.face === face)!;
  return mapperFor(FACE_CENTER[face], f.normal, glyphUpFor(face, angle));
}

/**
 * Glyph mapper for a hidden face, as seen *through* a translucent cube (so it
 * appears mirrored — exactly how a decal on the far side would look).
 */
export function hiddenMarkMapper(face: HiddenFace, up: Vec3): (gx: number, gy: number) => Pt {
  const f = HIDDEN_FACES.find((d) => d.face === face)!;
  return mapperFor(HIDDEN_FACE_CENTER[face], f.normal, up);
}

/**
 * The tip-direction arrow for a command, drawn just above the top face in
 * lattice space: tips (forwards/backwards/flips) arc from above the centre
 * toward the edge the top rolls over; turns sweep around the vertical axis.
 * Returns the polyline and the two arrowhead barbs.
 */
export function commandArrow(cmd: Command): { line: Pt[]; head: Pt[] } {
  const c = { x: 0.5, y: 0.5, z: 1 };
  const pts: Vec3[] = [];
  if (cmd === 'turn-left' || cmd === 'turn-right') {
    // World +θ runs x → y, which is what turn-left does (right side → front →
    // left side). Both arcs sweep across the half of the top nearest the viewer
    // (centred on θ = 45°, the front corner) so their motion reads directly.
    const dir = cmd === 'turn-left' ? 1 : -1;
    const start = (cmd === 'turn-left' ? -35 : 125) * (Math.PI / 180);
    for (let i = 0; i <= 16; i++) {
      const t = start + dir * (i / 16) * ((160 * Math.PI) / 180);
      pts.push({ x: c.x + 0.42 * Math.cos(t), y: c.y + 0.42 * Math.sin(t), z: 1.12 });
    }
  } else {
    const d: Record<string, Vec3> = {
      'turn-forwards': { x: 0, y: 1, z: 0 },
      'turn-backwards': { x: 0, y: -1, z: 0 },
      'flip-right': { x: 1, y: 0, z: 0 },
      'flip-left': { x: -1, y: 0, z: 0 },
    };
    const v = d[cmd]!;
    for (let i = 0; i <= 12; i++) {
      const t = (i / 12) * (Math.PI / 2);
      const r = 0.62 * Math.sin(t);
      pts.push({ x: c.x + v.x * r, y: c.y + v.y * r, z: 1 + 0.55 * Math.cos(t) });
    }
  }
  const line = pts.map(projVec);
  const tip = line[line.length - 1]!;
  const prev = line[line.length - 3]!;
  const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
  const len = 5;
  const head = [
    { x: tip.x - len * Math.cos(ang - 0.5), y: tip.y - len * Math.sin(ang - 0.5) },
    tip,
    { x: tip.x - len * Math.cos(ang + 0.5), y: tip.y - len * Math.sin(ang + 0.5) },
  ];
  return { line, head };
}

/** The available glyphs the generator can pick from. */
export const GLYPHS: readonly Glyph[] = ['arrow-cross', 'arrow', 'flag', 'tee', 'el'] as const;

/**
 * Each glyph is a set of polylines in local coords. Every glyph is asymmetric
 * (no rotational symmetry) so the four 90° in-plane angles stay visually
 * distinct — essential because the choices differ only by face + rotation.
 */
export const GLYPH_STROKES: Record<Glyph, Array<Array<[number, number]>>> = {
  // The classic asymmetric cross: a vertical bar with an arrowhead at the top.
  'arrow-cross': [
    [
      [0, -0.78],
      [0, 0.92],
    ], // vertical bar
    [
      [-0.7, 0.06],
      [0.7, 0.06],
    ], // horizontal bar
    [
      [-0.26, 0.62],
      [0, 0.92],
      [0.26, 0.62],
    ], // arrowhead at top
  ],
  // A plain up-arrow.
  arrow: [
    [
      [0, -0.85],
      [0, 0.85],
    ],
    [
      [-0.32, 0.5],
      [0, 0.85],
      [0.32, 0.5],
    ],
  ],
  // A pennant flag on a pole.
  flag: [
    [
      [-0.45, -0.85],
      [-0.45, 0.85],
    ], // pole
    [
      [-0.45, 0.85],
      [0.6, 0.5],
      [-0.45, 0.15],
    ], // pennant
  ],
  // A capital T.
  tee: [
    [
      [-0.7, 0.78],
      [0.7, 0.78],
    ], // top bar
    [
      [0, 0.78],
      [0, -0.82],
    ], // stem
  ],
  // A capital L.
  el: [
    [
      [-0.4, 0.85],
      [-0.4, -0.7],
    ], // upright
    [
      [-0.4, -0.7],
      [0.6, -0.7],
    ], // foot
  ],
};

/**
 * Backwards-compatible default glyph (the asymmetric arrow-cross). Kept so any
 * caller that renders without a per-puzzle glyph still gets a valid mark.
 */
export const MARK_STROKES = GLYPH_STROKES['arrow-cross'];

export function polygonPath(pts: Pt[]): string {
  if (pts.length === 0) return '';
  let d = `M ${pts[0]!.x.toFixed(2)} ${pts[0]!.y.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) d += ` L ${pts[i]!.x.toFixed(2)} ${pts[i]!.y.toFixed(2)}`;
  return d + ' Z';
}
