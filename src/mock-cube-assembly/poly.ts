// Coloured polycubes on the integer lattice — the structural core.
//
// Cube frame: x right, y up, z towards the viewer; cells are min corners in
// {0,1,2}³ for the finished 3×3×3 cube. Every unit cube carries the colour of
// its LAYER in the finished cube: colour = y (0 = bottom, dark; 1 = middle;
// 2 = top, light). A piece's colours therefore travel with it when it is
// turned, and tell which way is up.

export type Cell = [number, number, number];
/** 0 = bottom layer (dark), 1 = middle (mid grey), 2 = top (light). */
export type Tone = 0 | 1 | 2;
export type Block = { p: Cell; c: Tone };
export type Piece = Block[];
/** Integer rotation matrix, row-major 3×3. */
export type IM3 = [[number, number, number], [number, number, number], [number, number, number]];

export const cellKey = (c: readonly number[]) => `${c[0]},${c[1]},${c[2]}`;
export const blockKey = (b: Block) => `${b.p[0]},${b.p[1]},${b.p[2]}:${b.c}`;

export const DIRS: readonly Cell[] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

export const add = (a: readonly number[], b: readonly number[]): Cell => [a[0]! + b[0]!, a[1]! + b[1]!, a[2]! + b[2]!];

// ---- The 24 proper rotations ------------------------------------------------

function det3(m: IM3): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

/** All 24 proper rotations of the cube (signed permutation matrices, det +1). Index 0 = identity. */
export const ROTS: readonly IM3[] = (() => {
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  const out: IM3[] = [];
  for (const p of perms)
    for (let s = 0; s < 8; s++) {
      const m: IM3 = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let r = 0; r < 3; r++) m[r]![p[r]!] = s & (1 << r) ? -1 : 1;
      if (det3(m) === 1) out.push(m);
    }
  return out; // perms[0] with s = 0 comes first: the identity
})();

export const applyM = (m: IM3, v: readonly number[]): Cell => [
  m[0][0] * v[0]! + m[0][1] * v[1]! + m[0][2] * v[2]! || 0,
  m[1][0] * v[0]! + m[1][1] * v[1]! + m[1][2] * v[2]! || 0,
  m[2][0] * v[0]! + m[2][1] * v[1]! + m[2][2] * v[2]! || 0,
];

export function mulIM(a: IM3, b: IM3): IM3 {
  const r: IM3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) r[i]![j] += a[i]![k]! * b[k]![j]!;
  return r;
}
export const transposeIM = (m: IM3): IM3 => [
  [m[0][0], m[1][0], m[2][0]],
  [m[0][1], m[1][1], m[2][1]],
  [m[0][2], m[1][2], m[2][2]],
];
const rotKeyOf = (m: IM3) => m.flat().join(',');
const ROT_INDEX = new Map(ROTS.map((m, i) => [rotKeyOf(m), i]));
export function rotIndex(m: IM3): number {
  const i = ROT_INDEX.get(rotKeyOf(m.map((r) => r.map((x) => x || 0)) as IM3));
  if (i === undefined) throw new Error('not a lattice rotation');
  return i;
}
export const inverseRot = (r: number) => rotIndex(transposeIM(ROTS[r]!));

/**
 * Pose classes of a drawing (how the piece is turned from its place in the cube):
 *  - upright: turned only about the vertical axis (light layer still on top);
 *  - tilt1: a single quarter or half turn about one horizontal axis;
 *  - tilt2: everything else — turned on two axes (tilt + turn), incl. upside down + turn.
 */
export type PoseClass = 'upright' | 'tilt1' | 'tilt2';
export function poseClass(r: number): PoseClass {
  const m = ROTS[r]!;
  if (m[1][1] === 1) return 'upright';
  // A pure rotation about x fixes e_x; about z fixes e_z.
  if (m[0][0] === 1 || m[2][2] === 1) return 'tilt1';
  return 'tilt2';
}
export const ROTS_OF = (cls: PoseClass) => ROTS.map((_, i) => i).filter((i) => poseClass(i) === cls);

/** Quarter turns about the vertical axis for an upright rotation (CCW seen from above), else null. */
export function yawQuarters(r: number): number | null {
  const m = ROTS[r]!;
  if (m[1][1] !== 1) return null;
  // e_x → (m00, 0, m20). CCW from above (right-hand about +y): x → −z.
  const x = m[0][0];
  const z = m[2][0];
  if (x === 1) return 0;
  if (z === -1) return 1;
  if (x === -1) return 2;
  return 3;
}

// ---- Piece operations ---------------------------------------------------------

export function rotatePiece(piece: Piece, r: number): Piece {
  const m = ROTS[r]!;
  return piece.map((b) => ({ p: applyM(m, b.p), c: b.c }));
}

export function bboxMin(piece: Piece): Cell {
  const m: Cell = [Infinity, Infinity, Infinity];
  for (const b of piece) for (let k = 0; k < 3; k++) m[k] = Math.min(m[k]!, b.p[k]!);
  return m;
}
export function bboxDims(piece: Piece): Cell {
  const lo = bboxMin(piece);
  const hi: Cell = [-Infinity, -Infinity, -Infinity];
  for (const b of piece) for (let k = 0; k < 3; k++) hi[k] = Math.max(hi[k]!, b.p[k]!);
  return [hi[0] - lo[0] + 1, hi[1] - lo[1] + 1, hi[2] - lo[2] + 1];
}

export function translatePiece(piece: Piece, t: readonly number[]): Piece {
  return piece.map((b) => ({ p: add(b.p, t), c: b.c }));
}

/** Translate so the bounding-box min corner is the origin. */
export function normalizePiece(piece: Piece): Piece {
  const m = bboxMin(piece);
  return translatePiece(piece, [-m[0], -m[1], -m[2]]);
}

const sortedKey = (piece: Piece) =>
  piece
    .map(blockKey)
    .sort()
    .join(' ');

/** Exact key of a piece in this position (translation-normalised, no rotation). */
export const poseKey = (piece: Piece) => sortedKey(normalizePiece(piece));

/** Key that is equal for two pieces iff one is a rotation (+ translation) of the other, colours included. */
export function canonicalKey(piece: Piece): string {
  const d = bboxDims(piece);
  if (d[0] > 3 || d[1] > 3 || d[2] > 3) {
    let best = '';
    for (let r = 0; r < ROTS.length; r++) {
      const k = poseKey(rotatePiece(piece, r));
      if (best === '' || k < best) best = k;
    }
    return best;
  }
  // Fast path: every pose fits a 3×3×3 box; the key is that box's 27 cells.
  const lo = bboxMin(piece);
  const pts = piece.map((b) => [b.p[0] - lo[0], b.p[1] - lo[1], b.p[2] - lo[2], b.c + 1] as const);
  let best = '';
  const buf = new Array<number>(27);
  for (const m of ROTS) {
    buf.fill(48);
    let mx = 9;
    let my = 9;
    let mz = 9;
    const rp = pts.map(([x, y, z, c]) => {
      const rx = m[0][0] * x + m[0][1] * y + m[0][2] * z;
      const ry = m[1][0] * x + m[1][1] * y + m[1][2] * z;
      const rz = m[2][0] * x + m[2][1] * y + m[2][2] * z;
      if (rx < mx) mx = rx;
      if (ry < my) my = ry;
      if (rz < mz) mz = rz;
      return [rx, ry, rz, c] as const;
    });
    for (const [x, y, z, c] of rp) buf[x - mx + 3 * (y - my) + 9 * (z - mz)] = 48 + c;
    const k = String.fromCharCode(...buf);
    if (best === '' || k < best) best = k;
  }
  return best;
}

/** Same rigid piece (rotation + translation), colours included. */
export const samePiece = (a: Piece, b: Piece) => a.length === b.length && canonicalKey(a) === canonicalKey(b);

/** Reflection in a vertical plane (x → −x). Keeps every block's colour (its layer). */
export function mirrorPiece(piece: Piece): Piece {
  return normalizePiece(piece.map((b) => ({ p: [-b.p[0], b.p[1], b.p[2]] as Cell, c: b.c })));
}

/** True when the coloured piece equals its own mirror image under some rotation. */
export const isAchiral = (piece: Piece) => samePiece(piece, mirrorPiece(piece));

export function toneCounts(piece: Piece): [number, number, number] {
  const n: [number, number, number] = [0, 0, 0];
  for (const b of piece) n[b.c]++;
  return n;
}
export const countsKey = (piece: Piece) => toneCounts(piece).join('/');

export function isConnected(cells: readonly Cell[]): boolean {
  if (cells.length === 0) return false;
  const set = new Set(cells.map(cellKey));
  const seen = new Set<string>([cellKey(cells[0]!)]);
  const stack = [cells[0]!];
  while (stack.length) {
    const c = stack.pop()!;
    for (const d of DIRS) {
      const k = cellKey(add(c, d));
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        stack.push(add(c, d));
      }
    }
  }
  return seen.size === set.size;
}

/** All cells in one plane (x, y or z constant). */
export function isFlat(cells: readonly Cell[]): boolean {
  return [0, 1, 2].some((k) => cells.every((c) => c[k] === cells[0]![k]));
}

/** All cells on one line. */
export function isBar(cells: readonly Cell[]): boolean {
  let varying = 0;
  for (let k = 0; k < 3; k++) if (!cells.every((c) => c[k] === cells[0]![k])) varying++;
  return varying <= 1;
}

/** Cells with no empty face neighbour (fully buried in the piece). */
export function buriedCells(cells: readonly Cell[]): Cell[] {
  const set = new Set(cells.map(cellKey));
  return cells.filter((c) => DIRS.every((d) => set.has(cellKey(add(c, d)))));
}

/** The structural rules every piece (answer or distractor) must meet. */
export function pieceOk(piece: Piece): boolean {
  const cells = piece.map((b) => b.p);
  if (new Set(cells.map(cellKey)).size !== cells.length) return false;
  if (!isConnected(cells) || isFlat(cells) || isBar(cells)) return false;
  if (buriedCells(cells).length) return false;
  const tones = new Set(piece.map((b) => b.c));
  if (tones.size < 2) return false;
  const d = bboxDims(piece);
  return d.every((x) => x <= 3);
}

/** The colour each cell of a piece placed in the cube frame must have. */
export const layerTone = (c: readonly number[]) => c[1] as Tone;

/** Colours of a piece match the layers of the position it occupies. */
export const coloursMatchLayers = (piece: Piece) => piece.every((b) => b.c === layerTone(b.p));

export const inCube = (c: readonly number[]) => c.every((x) => x >= 0 && x <= 2);

export const ALL_CELLS: Cell[] = (() => {
  const out: Cell[] = [];
  for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) for (let x = 0; x < 3; x++) out.push([x, y, z]);
  return out;
})();

/** Bit index of a cube-frame cell. */
export const cellBit = (c: readonly number[]) => c[0]! + 3 * c[2]! + 9 * c[1]!;

/** A cube-frame cell set as a piece coloured by layer. */
export const pieceFromCells = (cells: readonly Cell[]): Piece => cells.map((p) => ({ p: [...p] as Cell, c: layerTone(p) }));
