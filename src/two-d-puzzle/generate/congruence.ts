// An independent, continuous congruence test for drawn outlines. Used by the
// tests to re-prove what the lattice code decides: it works on the polygons
// exactly as drawn (rotated by any angle, floating point), with no lattice and
// no list of candidate rotations.
//
// Two simple polygons are congruent by a proper motion (rotation +
// translation, no flip) iff, both traversed with the same winding, their
// cyclic sequences of (edge length, turn angle) agree up to a cyclic shift.
// A mirror image reverses the sequence, so it only matches when the shape is
// achiral.

import type { Pt } from './lattice';

type Step = { len: number; turn: number };

function signedArea(poly: readonly Pt[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p.x * q.y - q.x * p.y;
  }
  return a / 2;
}

/** Drop vertices where the outline runs straight on (within tolerance). */
function simplify(poly: readonly Pt[], eps: number): Pt[] {
  const out: Pt[] = [];
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n]!;
    const b = poly[i]!;
    const c = poly[(i + 1) % n]!;
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    const l = Math.hypot(b.x - a.x, b.y - a.y) * Math.hypot(c.x - b.x, c.y - b.y);
    if (Math.abs(cross) > eps * l) out.push(b);
  }
  return out;
}

function steps(poly: readonly Pt[]): Step[] {
  let p = simplify(poly, 1e-9);
  if (signedArea(p) < 0) p = p.slice().reverse();
  const n = p.length;
  const out: Step[] = [];
  for (let i = 0; i < n; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % n]!;
    const c = p[(i + 2) % n]!;
    const ux = b.x - a.x;
    const uy = b.y - a.y;
    const vx = c.x - b.x;
    const vy = c.y - b.y;
    out.push({ len: Math.hypot(ux, uy), turn: Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) });
  }
  return out;
}

/** Proper congruence of two drawn outlines, scale included (tolerance in units and radians). */
export function outlinesCongruent(a: readonly Pt[], b: readonly Pt[], tol = 1e-6): boolean {
  const sa = steps(a);
  const sb = steps(b);
  if (sa.length !== sb.length) return false;
  const n = sa.length;
  for (let s = 0; s < n; s++) {
    let ok = true;
    for (let i = 0; i < n && ok; i++) {
      const x = sa[i]!;
      const y = sb[(i + s) % n]!;
      if (Math.abs(x.len - y.len) > tol || Math.abs(x.turn - y.turn) > tol) ok = false;
    }
    if (ok) return true;
  }
  return false;
}

/** |area| of a drawn outline. */
export const outlineArea = (poly: readonly Pt[]): number => Math.abs(signedArea(poly));

/** Smallest interior angle (degrees) and shortest edge (units) of a drawn outline. */
export function outlineMinima(poly: readonly Pt[]): { minAngle: number; minEdge: number } {
  const st = steps(poly);
  let minAngle = 360;
  let minEdge = Infinity;
  for (const s of st) {
    minEdge = Math.min(minEdge, s.len);
    minAngle = Math.min(minAngle, 180 - (s.turn * 180) / Math.PI);
  }
  return { minAngle, minEdge };
}
