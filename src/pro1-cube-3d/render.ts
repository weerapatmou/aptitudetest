// Pure orthographic renderer for one labelled cube (no DOM).
//
// Camera: a generic, non-isometric direction from the top-front-right corner
// (view 1 and every option) or, for reference view 2, the same camera turned
// 180° about its vertical screen axis, so it looks up at the bottom, back and
// left faces with world "up" still up on screen. A single convex cube needs
// no depth sort: back-face culling leaves non-overlapping faces.
//
// Each glyph is mapped onto its face plane by the exact affine image of the
// face frame (orthographic projection is affine), so a glyph turned on the
// cube is drawn turned in the picture.

import { cross, dot, mulMV, norm, type M3, type V3 } from '@/net-folding/geom/vec';
import { glyphPath } from './glyphs';
import { FACE_NORMALS, SLOTS, SLOT_NORMAL, type CubeLabels, type Display, type Slot } from './geom';

export type Camera = { R: V3; U: V3; T: V3 };

function makeCamera(towards: V3): Camera {
  const T = norm(towards);
  const y: V3 = [0, 1, 0];
  const U = norm([y[0] - T[0] * T[1], y[1] - T[1] * T[1], y[2] - T[2] * T[1]]);
  return { R: cross(U, T), U, T };
}

/** View 1 and the options: from above, in front, to the right (not isometric). */
export const CAM1: Camera = makeCamera([0.75, 0.85, 1]);
/** View 2: from below, behind, to the left; world up stays up on screen. */
export const CAM2: Camera = { R: [-CAM1.R[0], -CAM1.R[1], -CAM1.R[2]], U: CAM1.U, T: [-CAM1.T[0], -CAM1.T[1], -CAM1.T[2]] };

/** Glyph box as a fraction of the face edge. */
export const GLYPH_FRAC = 0.74;
/** Drawing units per cube edge (SVG user units). */
export const UNIT = 100;

/** A face in world space: outward normal, glyph up, glyph id (−1 = blank). */
export type WorldFace = { n: V3; up: V3; glyph: number; key: string };

export type DrawnFace = {
  key: string;
  /** SVG points (y down). */
  pts: [number, number][];
  /** Glyph transform (SVG matrix a b c d e f) mapping glyph units → drawing. */
  glyph: number;
  matrix: [number, number, number, number, number, number];
  /** View-space normal z (how squarely the face looks at the camera). */
  facing: number;
  /** Lambert term of the view-space normal. */
  lambert: number;
};

/** Key light in view space (x right, y up, z to the viewer): upper left. */
const LIGHT: V3 = norm([-0.45, 0.8, 0.55]);

/**
 * Half-width of the square drawing box that holds the cube in any pose (the
 * circumradius, √3/2) plus a margin. One box for every cube: one scale.
 */
export const BOX_HALF = (Math.sqrt(3) / 2) * UNIT * 1.04;

/** Half-extent that holds the cube in the two fixed cameras (tighter than any pose). */
export const STATIC_HALF = (() => {
  let hx = 0;
  let hy = 0;
  for (const cam of [CAM1, CAM2])
    for (let i = 0; i < 8; i++) {
      const p: V3 = [i & 1 ? 0.5 : -0.5, i & 2 ? 0.5 : -0.5, i & 4 ? 0.5 : -0.5];
      hx = Math.max(hx, Math.abs(dot(p, cam.R)));
      hy = Math.max(hy, Math.abs(dot(p, cam.U)));
    }
  return Math.max(hx, hy) * UNIT + 6;
})();

const r3 = (x: number) => Math.round(x * 1000) / 1000 || 0;

export function drawFaces(faces: WorldFace[], cam: Camera, minFacing = 1e-4): DrawnFace[] {
  const out: DrawnFace[] = [];
  const proj = (p: V3): [number, number] => [r3(dot(p, cam.R) * UNIT), r3(-dot(p, cam.U) * UNIT)];
  for (const f of faces) {
    const facing = dot(f.n, cam.T);
    if (facing <= minFacing) continue;
    const n = f.n;
    const u = f.up;
    const r = cross(u, n);
    const c: V3 = [n[0] * 0.5, n[1] * 0.5, n[2] * 0.5];
    const corner = (a: number, b: number): V3 => [
      c[0] + a * 0.5 * r[0] + b * 0.5 * u[0],
      c[1] + a * 0.5 * r[1] + b * 0.5 * u[1],
      c[2] + a * 0.5 * r[2] + b * 0.5 * u[2],
    ];
    const pts = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)].map(proj);
    // Glyph units: 10 = the glyph box = GLYPH_FRAC of the edge. Glyph x → r, glyph y (down) → −u.
    const k = (GLYPH_FRAC * UNIT) / 10;
    const [ex, ey] = proj(c);
    const matrix: DrawnFace['matrix'] = [
      r3(k * dot(r, cam.R)),
      r3(-k * dot(r, cam.U)),
      r3(-k * dot(u, cam.R)),
      r3(k * dot(u, cam.U)),
      ex,
      ey,
    ];
    const vn: V3 = [dot(n, cam.R), dot(n, cam.U), facing];
    out.push({ key: f.key, pts, glyph: f.glyph, matrix, facing, lambert: dot(vn, LIGHT) });
  }
  return out;
}

/** Fill tones (Sky palette, cool blue-greys): lit, mid, dark. */
export const TONES = ['#f7fbff', '#d6e4f3', '#b2c6dd'] as const;
export const INK = '#0b1b3f';
export const EDGE = '#36507a';

/** Static drawings: rank the visible faces by Lambert term → three clearly different tones. */
export function toneOf(face: DrawnFace, all: DrawnFace[]): string {
  const rank = all.filter((g) => g.lambert > face.lambert + 1e-9).length;
  return TONES[Math.min(2, rank)]!;
}

/** Moving drawings: continuous tone from the Lambert term (same range as TONES). */
export function lambertTone(lam: number): string {
  const t = Math.max(0, Math.min(1, (lam + 0.2) / 1.1));
  const l = 72 + 26 * t;
  return `hsl(212 45% ${l.toFixed(1)}%)`;
}

/** Smallest scale factor of the face's projection (σ_min of the glyph map / glyph units). */
export function glyphSigmaMin(f: DrawnFace): number {
  const [a, b, c, d] = f.matrix;
  // Singular values of [[a c], [b d]].
  const s1 = a * a + b * b + c * c + d * d;
  const det = Math.abs(a * d - b * c);
  const disc = Math.sqrt(Math.max(0, s1 * s1 - 4 * det * det));
  return Math.sqrt((s1 - disc) / 2);
}

/** Standalone SVG string for a list of faces (PDF export). */
export function svgString(
  faces: DrawnFace[],
  opts: { size: number; half?: number; continuous?: boolean; marks?: string[]; markColor?: string } = { size: 120 },
): string {
  const h = opts.half ?? STATIC_HALF;
  const polys = faces
    .map((f) => {
      const fill = opts.continuous ? lambertTone(f.lambert) : toneOf(f, faces);
      const pts = f.pts.map((p) => p.join(',')).join(' ');
      const g =
        f.glyph >= 0
          ? `<path d="${glyphPath(f.glyph)}" transform="matrix(${f.matrix.join(' ')})" fill="${INK}" fill-rule="evenodd"/>`
          : '';
      return `<polygon points="${pts}" fill="${fill}" stroke="${EDGE}" stroke-width="2" stroke-linejoin="round"/>${g}`;
    })
    .join('');
  const marks = (opts.marks ?? [])
    .map((k) => faces.find((f) => f.key === k))
    .filter(Boolean)
    .map(
      (f) =>
        `<polygon points="${f!.pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${opts.markColor ?? '#dc2626'}" stroke-width="5" stroke-linejoin="round"/>`,
    )
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-h} ${-h} ${2 * h} ${2 * h}" width="${opts.size}" height="${opts.size}">${polys}${marks}</svg>`;
}

// ---- Faces from labellings ---------------------------------------------------

/** All six faces of `cube` turned by matrix `m` (any rotation, not only lattice ones). */
export function cubeFaces(cube: CubeLabels, m: M3): WorldFace[] {
  return FACE_NORMALS.map((n, f) => ({
    n: mulMV(m, n),
    up: mulMV(m, cube[f]!.up),
    glyph: cube[f]!.glyph,
    key: `f${f}`,
  }));
}

/** The three visible faces of an option display (keys s0–s2 = right, top, front). */
export function displayFaces(d: Display): WorldFace[] {
  return SLOTS.map((s) => ({ n: SLOT_NORMAL[s]!, up: d[s].up, glyph: d[s].glyph, key: `s${s}` }));
}

/** Face key of a slot in `displayFaces`. */
export const slotKey = (s: Slot) => `s${s}`;
