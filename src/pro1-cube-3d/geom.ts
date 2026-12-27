// Cube labelling, the 24-element rotation group, displays and fault analysis.
//
// World frame: x right, y up, z towards the viewer. A cube's body frame
// coincides with the world frame in reference view 1. A labelling gives each
// of the 6 faces a glyph and an "up" direction (a lattice vector in the face
// plane). The options camera sees the three faces whose outward normals are
// +x (right), +y (top) and +z (front): the three "slots". A display is what
// those three slots show: glyph + up per slot, in world coordinates.

import { CUBE_ROTATIONS, mulMM, mulMV, transpose, type M3, type V3 } from '@/net-folding/geom/vec';

export type { M3, V3 };

/** Face normals, index = face id: +x, −x, +y, −y, +z, −z. */
export const FACE_NORMALS: readonly V3[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
export const OPPOSITE = [1, 0, 3, 2, 5, 4] as const;

/** Thai names of the body faces as seen in the reference views. */
export const FACE_TH = ['ขวา', 'ซ้าย', 'บน', 'ล่าง', 'หน้า', 'หลัง'] as const;

export type FaceLabel = { glyph: number; up: V3 };
/** Six labels indexed by face id. */
export type CubeLabels = FaceLabel[];

/** Visible slots of the options camera: 0 = right (+x), 1 = top (+y), 2 = front (+z). */
export type Slot = 0 | 1 | 2;
export const SLOTS: readonly Slot[] = [0, 1, 2];
export const SLOT_NORMAL: readonly V3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
export const SLOT_TH = ['ด้านขวา', 'ด้านบน', 'ด้านหน้า'] as const;

export type SlotContent = { glyph: number; up: V3 };
export type Display = [SlotContent, SlotContent, SlotContent];

const eq = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
const neg = (a: V3): V3 => [-a[0] || 0, -a[1] || 0, -a[2] || 0];
const crossI = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1] || 0,
  a[2] * b[0] - a[0] * b[2] || 0,
  a[0] * b[1] - a[1] * b[0] || 0,
];

export function faceOf(n: readonly number[]): number {
  const i = FACE_NORMALS.findIndex((f) => eq(f, n));
  if (i < 0) throw new Error(`not a face normal: ${n.join(',')}`);
  return i;
}

/** Lattice directions in the plane of face f (the four allowed "up"s). */
export function tangents(f: number): V3[] {
  const n = FACE_NORMALS[f]!;
  return FACE_NORMALS.filter((t) => t[0] * n[0] + t[1] * n[1] + t[2] * n[2] === 0) as V3[];
}

// ---- Rotation group ---------------------------------------------------------

/** The 24 proper rotations of the cube; index 0 is the identity. */
export const ROTS: readonly M3[] = (() => {
  const isId = (m: M3) => m[0][0] === 1 && m[1][1] === 1 && m[2][2] === 1;
  const id = CUBE_ROTATIONS.find(isId)!;
  return [id, ...CUBE_ROTATIONS.filter((m) => !isId(m))].map((m) => m.map((r) => r.map((x) => x || 0)) as M3);
})();

const rotKey = (m: M3) => m.flat().join(',');
const ROT_INDEX = new Map(ROTS.map((m, i) => [rotKey(m), i]));
export function rotIndex(m: M3): number {
  const i = ROT_INDEX.get(rotKey(m.map((r) => r.map((x) => Math.round(x) || 0)) as M3));
  if (i === undefined) throw new Error('not a cube rotation');
  return i;
}
export const compose = (a: number, b: number): number => rotIndex(mulMM(ROTS[a]!, ROTS[b]!)); // a after b
export const inverse = (a: number): number => rotIndex(transpose(ROTS[a]!));

/** A quarter turn (+90°, right-hand rule) about a world axis. */
export type Turn = { axis: 0 | 1 | 2; sign: 1 | -1 };

export function turnMatrix(t: Turn): M3 {
  const m: M3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const a = t.axis;
  const u = (a + 1) % 3;
  const v = (a + 2) % 3;
  m[a]![a] = 1;
  // e_u → sign·e_v, e_v → −sign·e_u
  m[v]![u] = t.sign;
  m[u]![v] = -t.sign;
  return m;
}

/** Generators, in the preferred order for decompositions: vertical axis first. */
export const TURNS: readonly Turn[] = [
  { axis: 1, sign: 1 },
  { axis: 1, sign: -1 },
  { axis: 0, sign: 1 },
  { axis: 0, sign: -1 },
  { axis: 2, sign: -1 },
  { axis: 2, sign: 1 },
];
const TURN_ROT = TURNS.map((t) => rotIndex(turnMatrix(t)));

/**
 * Shortest decomposition of every rotation into world-axis quarter turns
 * (BFS on the Cayley graph; each step is applied after the previous ones).
 */
export const PATHS: readonly Turn[][] = (() => {
  const paths: (Turn[] | null)[] = ROTS.map(() => null);
  paths[0] = [];
  let frontier = [0];
  while (frontier.length) {
    const next: number[] = [];
    for (const r of frontier)
      TURNS.forEach((t, k) => {
        const s = compose(TURN_ROT[k]!, r);
        if (paths[s] === null) {
          paths[s] = [...paths[r]!, t];
          next.push(s);
        }
      });
    frontier = next;
  }
  return paths as Turn[][];
})();

/** Quarter-turn distance from reference view 1 (0–3). */
export const dist = (r: number): number => PATHS[r]!.length;

/** Distinct world axes used by the shortest decomposition. */
export const axesUsed = (r: number): number => new Set(PATHS[r]!.map((t) => t.axis)).size;

/** Body corner (sign triple) a rotation brings to the visible (+,+,+) corner. */
export function shownCorner(r: number): V3 {
  return mulMV(transpose(ROTS[r]!), [1, 1, 1]);
}
export const cornerKey = (c: readonly number[]) => c.map((x) => (x > 0 ? '+' : '-')).join('');
/** Even corners: sign product +1 (the tetrahedron that holds +++). */
export const cornerParity = (c: readonly number[]) => (c[0]! * c[1]! * c[2]! > 0 ? 'even' : 'odd');

/** Rotation class of an orientation. */
export type RotClass = 'identity' | 'quarter' | 'face180' | 'vertex120' | 'edge180';
export function rotClass(r: number): RotClass {
  const m = ROTS[r]!;
  const tr = m[0][0] + m[1][1] + m[2][2];
  if (tr === 3) return 'identity';
  if (tr === 1) return 'quarter';
  if (tr === 0) return 'vertex120';
  // tr === −1: 180° about a face axis (diagonal entries ±1) or an edge axis.
  return m[0][0] !== 0 && m[1][1] !== 0 && m[2][2] !== 0 ? 'face180' : 'edge180';
}

// ---- Displays ---------------------------------------------------------------

/** What the options camera shows of `cube` turned by rotation r. */
export function displayOf(cube: CubeLabels, r: number): Display {
  const m = ROTS[r]!;
  const mt = transpose(m);
  return SLOTS.map((s) => {
    const f = faceOf(mulMV(mt, SLOT_NORMAL[s]! as V3));
    return { glyph: cube[f]!.glyph, up: mulMV(m, cube[f]!.up).map((x) => x || 0) as V3 };
  }) as Display;
}

export const sameContent = (a: SlotContent, b: SlotContent) => a.glyph === b.glyph && eq(a.up, b.up);
export const sameDisplay = (a: Display, b: Display) => SLOTS.every((s) => sameContent(a[s], b[s]));

/** Rotations under which `cube` shows exactly `d` (0 or 1 entries for a valid labelling). */
export function consistentRotations(cube: CubeLabels, d: Display): number[] {
  return ROTS.map((_, r) => r).filter((r) => sameDisplay(displayOf(cube, r), d));
}

/**
 * The mirror cube: the reference reflected in the plane x = 0. Glyphs keep
 * their own handedness (they are not drawn reversed): only where each one
 * sits and where it points are reflected, so the difference shows only in
 * the arrangement.
 */
export function mirrorCube(cube: CubeLabels): CubeLabels {
  const p = (v: V3): V3 => [-v[0] || 0, v[1], v[2]];
  const out: CubeLabels = new Array(6);
  FACE_NORMALS.forEach((n, f) => {
    out[faceOf(p(n))] = { glyph: cube[f]!.glyph, up: p(cube[f]!.up) };
  });
  return out;
}

// ---- Display edits (distractor faults; each is also its own repair) --------

/** Turn the glyph in slot s by k quarter turns (counter-clockwise seen from outside). */
export function turnSlot(d: Display, s: Slot, k: number): Display {
  const out = d.map((c) => ({ ...c, up: [...c.up] as V3 })) as Display;
  let up = out[s].up;
  for (let i = 0; i < (((k % 4) + 4) % 4); i++) up = crossI(SLOT_NORMAL[s]! as V3, up);
  out[s].up = up;
  return out;
}

const third = (a: Slot, b: Slot): Slot => (3 - a - b) as Slot;

/**
 * Swap the contents of slots a and b. Each glyph is carried over the shared
 * edge (a quarter turn about the third axis), so it keeps its relation to
 * that edge's direction. An involution.
 */
export function swapSlots(d: Display, a: Slot, b: Slot): Display {
  const c = third(a, b);
  const R = ROTS.find(
    (m) => eq(mulMV(m, SLOT_NORMAL[a]! as V3), SLOT_NORMAL[b]!) && eq(mulMV(m, SLOT_NORMAL[b]! as V3), neg(SLOT_NORMAL[a]! as V3)),
  )!;
  const Ri = transpose(R);
  const out = d.map((x) => ({ ...x, up: [...x.up] as V3 })) as Display;
  out[b] = { glyph: d[a].glyph, up: mulMV(R, d[a].up).map((x) => x || 0) as V3 };
  out[a] = { glyph: d[b].glyph, up: mulMV(Ri, d[b].up).map((x) => x || 0) as V3 };
  out[c] = { ...d[c], up: [...d[c].up] as V3 };
  return out;
}

/** Reflect the display in the plane that swaps slots a and b (the third slot stays, its glyph's up reflected). */
export function mirrorDisplay(d: Display, fixed: Slot): Display {
  const a = ((fixed + 1) % 3) as Slot;
  const b = ((fixed + 2) % 3) as Slot;
  const p = (v: V3): V3 => {
    const w: V3 = [v[0], v[1], v[2]];
    w[a] = v[b];
    w[b] = v[a];
    return w;
  };
  const out = new Array(3) as Display;
  out[b] = { glyph: d[a].glyph, up: p(d[a].up) };
  out[a] = { glyph: d[b].glyph, up: p(d[b].up) };
  out[fixed] = { glyph: d[fixed].glyph, up: p(d[fixed].up) };
  return out;
}

// ---- Faults -----------------------------------------------------------------

export type Fault =
  | { kind: 'turn'; slot: Slot; quarter: 1 | 2 | 3 }
  | { kind: 'swap'; slots: [Slot, Slot] }
  | { kind: 'mirror' }
  | { kind: 'opposite'; slots: [Slot, Slot] };

export const faultKey = (f: Fault): string => {
  switch (f.kind) {
    case 'turn':
      return `turn:${f.slot}`;
    case 'swap':
    case 'opposite':
      return `${f.kind}:${[...f.slots].sort().join('')}`;
    case 'mirror':
      return 'mirror';
  }
};

/** Slots the review marks for a fault. */
export function faultSlots(f: Fault): Slot[] {
  switch (f.kind) {
    case 'turn':
      return [f.slot];
    case 'swap':
    case 'opposite':
      return [...f.slots];
    case 'mirror':
      return [0, 1, 2];
  }
}

export type Diagnosis = {
  /** Rotations of the reference that show this display. */
  consistent: number[];
  /** Every single-step explanation of why the display is impossible. */
  explanations: Fault[];
};

/**
 * Independent check of a display against the reference: brute force over all
 * 24 rotations, then every single-step repair (turn one glyph back, swap two
 * faces back, or "is it the mirror cube?"), plus the opposite-faces test.
 */
export function diagnose(cube: CubeLabels, d: Display): Diagnosis {
  const faceOfGlyph = (g: number) => cube.findIndex((l) => l.glyph === g);
  const faces = d.map((c) => faceOfGlyph(c.glyph));
  const explanations: Fault[] = [];
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 3; j++)
      if (faces[i]! < 0 || faces[j]! < 0 || faces[i] === faces[j] || OPPOSITE[faces[i]!] === faces[j])
        explanations.push({ kind: 'opposite', slots: [i as Slot, j as Slot] });
  const consistent = consistentRotations(cube, d);
  if (explanations.length || consistent.length) return { consistent, explanations };
  for (const s of SLOTS)
    for (const k of [1, 2, 3] as const)
      if (consistentRotations(cube, turnSlot(d, s, -k)).length) explanations.push({ kind: 'turn', slot: s, quarter: k });
  for (const [a, b] of [
    [0, 1],
    [0, 2],
    [1, 2],
  ] as [Slot, Slot][])
    if (consistentRotations(cube, swapSlots(d, a, b)).length) explanations.push({ kind: 'swap', slots: [a, b] });
  if (consistentRotations(mirrorCube(cube), d).length) explanations.push({ kind: 'mirror' });
  return { consistent, explanations };
}
