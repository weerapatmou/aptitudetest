// Small 3D vector / rotation toolkit (no dependencies).

export type V3 = [number, number, number];
/** Row-major 3×3 matrix. */
export type M3 = [V3, V3, V3];

export const EPS = 1e-6;

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => {
  const l = len(a);
  return l < EPS ? [0, 0, 0] : scale(a, 1 / l);
};
export const near = (a: V3, b: V3, eps = 1e-4): boolean =>
  Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps && Math.abs(a[2] - b[2]) < eps;

export const centroid = (pts: V3[]): V3 => scale(pts.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / pts.length);

export const I3: M3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

export const mulMV = (m: M3, v: V3): V3 => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];

export function mulMM(a: M3, b: M3): M3 {
  const col = (j: number): V3 => [b[0][j], b[1][j], b[2][j]];
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => dot(a[i]!, col(j))) as V3) as M3;
}

export const transpose = (m: M3): M3 => [
  [m[0][0], m[1][0], m[2][0]],
  [m[0][1], m[1][1], m[2][1]],
  [m[0][2], m[1][2], m[2][2]],
];

export const det = (m: M3): number => dot(m[0], cross(m[1], m[2]));

/** Rotation by `angle` (rad) about unit axis `k` (Rodrigues). */
export function axisAngle(k: V3, angle: number): M3 {
  const [x, y, z] = norm(k);
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const t = 1 - c;
  return [
    [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
    [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
    [t * x * z - s * y, t * y * z + s * x, t * z * z + c],
  ];
}

/**
 * The rotation taking the orthonormal frame (f1, f3×f1, f3) to (g1, g3×g1, g3):
 * R = Σ g_i f_iᵀ. Inputs need not be exactly orthogonal; f1/g1 are
 * re-orthogonalised against f3/g3.
 */
export function frameRotation(f1: V3, f3: V3, g1: V3, g3: V3): M3 {
  const F3 = norm(f3);
  const F1 = norm(sub(f1, scale(F3, dot(f1, F3))));
  const F2 = cross(F3, F1);
  const G3 = norm(g3);
  const G1 = norm(sub(g1, scale(G3, dot(g1, G3))));
  const G2 = cross(G3, G1);
  const m: M3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const pairs: [V3, V3][] = [
    [G1, F1],
    [G2, F2],
    [G3, F3],
  ];
  for (const [g, f] of pairs) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i]![j]! += g[i]! * f[j]!;
  return m;
}

/** Round tiny float noise so integer geometry stays integer. */
export const snap = (v: V3): V3 => v.map((x) => Math.round(x * 1e6) / 1e6) as V3;

/** The 24 proper rotations of the cube (signed permutation matrices with det +1). */
export const CUBE_ROTATIONS: M3[] = (() => {
  const out: M3[] = [];
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  for (const p of perms) {
    for (let s = 0; s < 8; s++) {
      const m: M3 = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0],
      ];
      for (let i = 0; i < 3; i++) m[i]![p[i]!] = s & (1 << i) ? -1 : 1;
      if (det(m) > 0) out.push(m);
    }
  }
  return out;
})();
