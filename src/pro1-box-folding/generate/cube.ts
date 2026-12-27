// Exact, integer model of a painted cube.
//
// The cube's corners are the points {±1}³. A face is named by its outward
// normal (an axis vector). Every pattern is drawn relative to the face's own
// corners, so its orientation is stored as *which corners* it uses:
//
//   dot / arc / tri  → the one corner the pattern sits in (tri: the corner
//                      at the right angle of the shaded half)
//   diag             → the two opposite corners the line joins
//   stripes          → two adjacent corners; the stripes run parallel to that edge
//   blank/solid/cross→ nothing (they look the same every way round)
//
// Rotating or reflecting the cube is then just a matrix applied to points,
// and "does this drawing show the same face the same way" is a string
// compare. All 8 patterns are mirror-symmetric, so a reflected cube is still
// drawable with the same 8 patterns.

import { CUBE_ROTATIONS, type M3 } from '@/net-folding/geom/vec';

export type P3 = [number, number, number];

export type Pattern = 'blank' | 'solid' | 'cross' | 'diag' | 'stripes' | 'tri' | 'dot' | 'arc';

export const PATTERNS: Pattern[] = ['blank', 'solid', 'cross', 'diag', 'stripes', 'tri', 'dot', 'arc'];

/** Quarter turns after which the pattern looks the same again. */
export const PERIOD: Record<Pattern, 1 | 2 | 4> = {
  blank: 1,
  solid: 1,
  cross: 1,
  diag: 2,
  stripes: 2,
  tri: 4,
  dot: 4,
  arc: 4,
};

export const isDirectional = (p: Pattern) => PERIOD[p] > 1;
export const isCornerPattern = (p: Pattern) => p === 'tri' || p === 'dot' || p === 'arc';

export const DIRECTIONAL: Pattern[] = ['diag', 'stripes', 'tri', 'dot', 'arc'];
export const PLAIN: Pattern[] = ['solid', 'cross'];

export type Face = { n: P3; pattern: Pattern; feat: P3[] };
export type Cube = Face[];

/** View positions: the three faces a drawing shows. */
export type Pos = 'top' | 'front' | 'right';
export const POSITIONS: Pos[] = ['top', 'front', 'right'];
export const POS_NORMAL: Record<Pos, P3> = { top: [0, 1, 0], front: [0, 0, 1], right: [1, 0, 0] };

/** A drawing: the faces at top, front, right (in that order), in view coordinates. */
export type View = [Face, Face, Face];

// ── integer vector helpers ──────────────────────────────────────────────────

export const pkey = (p: P3) => `${p[0]},${p[1]},${p[2]}`;
export const peq = (a: P3, b: P3) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
export const neg = (a: P3): P3 => [-a[0], -a[1], -a[2]];
export const pdot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const pcross = (a: P3, b: P3): P3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const padd = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const psub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const pscale = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];

export const apply = (m: M3, v: P3): P3 => [
  m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
  m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
  m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
];
export const mul = (a: M3, b: M3): M3 =>
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i]![0] * b[0]![j]! + a[i]![1] * b[1]![j]! + a[i]![2] * b[2]![j]!)) as M3;
export const transposeM = (m: M3): M3 => [
  [m[0][0], m[1][0], m[2][0]],
  [m[0][1], m[1][1], m[2][1]],
  [m[0][2], m[1][2], m[2][2]],
];
export const meq = (a: M3, b: M3) => a.every((row, i) => row.every((x, j) => x === b[i]![j]));

/** The 24 proper rotations of the cube, as exact integer matrices. */
export const ROTATIONS: M3[] = CUBE_ROTATIONS.map((m) => m.map((r) => r.map((x) => Math.round(x))) as M3);

/** Quarter turn about the axis vector `n` (right-hand rule): v ↦ (n·v)n + n×v. */
export function quarterTurn(n: P3): M3 {
  const col = (e: P3) => padd(pscale(n, pdot(n, e)), pcross(n, e));
  const c0 = col([1, 0, 0]);
  const c1 = col([0, 1, 0]);
  const c2 = col([0, 0, 1]);
  return [
    [c0[0], c1[0], c2[0]],
    [c0[1], c1[1], c2[1]],
    [c0[2], c1[2], c2[2]],
  ];
}

export function turnAbout(n: P3, quarters: number): M3 {
  let m: M3 = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];
  const q = quarterTurn(n);
  for (let i = 0; i < (((quarters % 4) + 4) % 4); i++) m = mul(q, m);
  return m;
}

/** Reflection x ↦ −x (the mirror cube). */
export const MIRROR_X: M3 = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

// ── faces ───────────────────────────────────────────────────────────────────

/** In-face axes (e1, e2) with e1 × e2 = n, so corners go counter-clockwise seen from outside. */
export function faceAxes(n: P3): [P3, P3] {
  const ax = n.findIndex((x) => x !== 0);
  const e1: P3 = [0, 0, 0];
  e1[(ax + 1) % 3] = 1;
  const e2 = pcross(n, e1);
  return [e1, e2];
}

/** The 4 corners of face `n`, counter-clockwise seen from outside. */
export function faceCorners(n: P3): [P3, P3, P3, P3] {
  const [e1, e2] = faceAxes(n);
  const c = (a: number, b: number) => padd(n, padd(pscale(e1, a), pscale(e2, b)));
  return [c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)];
}

export function transformFace(f: Face, m: M3): Face {
  return { n: apply(m, f.n), pattern: f.pattern, feat: f.feat.map((p) => apply(m, p)) };
}

export const transformCube = (c: Cube, m: M3): Cube => c.map((f) => transformFace(f, m));

/** A face's look, independent of how its feature points were listed. */
export function faceKey(f: Face): string {
  switch (f.pattern) {
    case 'blank':
    case 'solid':
    case 'cross':
      return f.pattern;
    case 'tri':
    case 'dot':
    case 'arc':
      return `${f.pattern}@${pkey(f.feat[0]!)}`;
    case 'diag':
      return `diag@${[pkey(f.feat[0]!), pkey(f.feat[1]!)].sort().join('|')}`;
    case 'stripes': {
      const d = psub(f.feat[1]!, f.feat[0]!);
      return `stripes@${d.findIndex((x) => x !== 0)}`;
    }
  }
}

/** A face turned by `quarters` about its own normal. */
export const turnFace = (f: Face, quarters: number): Face => transformFace(f, turnAbout(f.n, quarters));

/** Does turning this face by `quarters` change how it looks? */
export const turnVisible = (f: Face, quarters: number) => faceKey(turnFace(f, quarters)) !== faceKey(f);

// ── views ───────────────────────────────────────────────────────────────────

export const faceAt = (c: Cube, n: P3): Face => {
  const f = c.find((x) => peq(x.n, n));
  if (!f) throw new Error(`no face at ${pkey(n)}`);
  return f;
};

/** The drawing of cube `c` after rotation `q`: its top, front and right faces. */
export function viewOf(c: Cube, q: M3): View {
  const r = transformCube(c, q);
  return POSITIONS.map((p) => faceAt(r, POS_NORMAL[p])) as View;
}

export const viewKey = (v: View) => v.map(faceKey).join(' / ');

/** The rotations under which cube `c` looks exactly like drawing `v`. */
export function matchingRotations(v: View, c: Cube): M3[] {
  const want = v.map(faceKey);
  return ROTATIONS.filter((q) => {
    const got = viewOf(c, q);
    return got.every((f, i) => faceKey(f) === want[i]);
  });
}

export const consistent = (v: View, c: Cube) => matchingRotations(v, c).length > 0;

/** The cube corner (in the cube's own frame) that a pose puts at the front-top-right. */
export function poseCorner(q: M3): string {
  return pkey(apply(transposeM(q), [1, 1, 1]));
}

/** Which original faces (by normal in the cube's own frame) a pose shows at top, front, right. */
export function poseFaces(q: M3): [P3, P3, P3] {
  const qt = transposeM(q);
  return POSITIONS.map((p) => apply(qt, POS_NORMAL[p])) as [P3, P3, P3];
}

export function validCube(c: Cube): boolean {
  if (c.length !== 6) return false;
  const ns = new Set(c.map((f) => pkey(f.n)));
  if (ns.size !== 6) return false;
  return c.every((f) => {
    const corners = faceCorners(f.n).map(pkey);
    if (!f.feat.every((p) => corners.includes(pkey(p)))) return false;
    if (f.pattern === 'diag') return pdot(psub(f.feat[0]!, f.n), psub(f.feat[1]!, f.n)) === -2;
    if (f.pattern === 'stripes') return pdot(psub(f.feat[0]!, f.n), psub(f.feat[1]!, f.n)) === 0;
    if (isCornerPattern(f.pattern)) return f.feat.length === 1;
    return f.feat.length === 0;
  });
}
