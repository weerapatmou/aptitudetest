// Symmetries of a blank solid, found by brute force: every orthogonal map
// that sends the vertex set onto itself and every face onto a face.

import { cross, det, dot, mulMV, norm, scale, sub, type M3, type V3 } from '@/net-folding/geom/vec';
import { vertexMean } from './poly';
import { near, shapeOf, uniqueVerts } from './shapes';
import type { ShapeKind } from '../types';

/** The orthogonal matrix taking orthonormal frame F (columns) to G. */
function frameMap(f: [V3, V3, V3], g: [V3, V3, V3]): M3 {
  const m: M3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) m[i]![j]! += g[k]![i]! * f[k]![j]!;
  return m;
}

function frameOf(a: V3, b: V3, hand: 1 | -1): [V3, V3, V3] {
  const e1 = norm(a);
  const e2 = norm(sub(b, scale(e1, dot(b, e1))));
  return [e1, e2, scale(cross(e1, e2), hand)];
}

const sameM = (a: M3, b: M3) => a.every((r, i) => near(r, b[i]!, 1e-6));

/** Does m map the face list onto itself (as vertex sets)? */
export function mapsOnto(faces: V3[][], m: M3): boolean {
  const verts = uniqueVerts(faces);
  if (!verts.every((v) => verts.some((w) => near(mulMV(m, v), w, 1e-4)))) return false;
  return faces.every((f) => {
    const img = f.map((v) => mulMV(m, v));
    return faces.some((g) => g.length === f.length && img.every((v) => g.some((w) => near(v, w, 1e-4))));
  });
}

const groups = new Map<string, M3[]>();

/** Rotation group (proper: det +1) or the full group incl. reflections, of a blank solid. */
export function symmetries(kind: ShapeKind, proper = true): M3[] {
  const key = `${kind}:${proper}`;
  const hit = groups.get(key);
  if (hit) return hit;
  const faces = shapeOf(kind).faces;
  const verts = uniqueVerts(faces);
  const c = vertexMean(verts);
  if (Math.hypot(...c) > 1e-6) throw new Error(`${kind} is not centred`);
  const a = verts.reduce((best, v) => (Math.hypot(...v) > Math.hypot(...best) + 1e-9 ? v : best), verts[0]!);
  let b = verts[0]!;
  let bestCross = -1;
  for (const v of verts) {
    const x = Math.hypot(...cross(a, v));
    if (x > bestCross + 1e-9) {
      bestCross = x;
      b = v;
    }
  }
  const out: M3[] = [];
  const la = Math.hypot(...a);
  const lb = Math.hypot(...b);
  const ab = dot(a, b);
  const F = frameOf(a, b, 1);
  for (const a2 of verts) {
    if (Math.abs(Math.hypot(...a2) - la) > 1e-5) continue;
    for (const b2 of verts) {
      if (Math.abs(Math.hypot(...b2) - lb) > 1e-5 || Math.abs(dot(a2, b2) - ab) > 1e-5) continue;
      for (const hand of proper ? ([1] as const) : ([1, -1] as const)) {
        const m = frameMap(F, frameOf(a2, b2, hand));
        if (proper && det(m) < 0) continue;
        if (!mapsOnto(faces, m)) continue;
        if (!out.some((x) => sameM(x, m))) out.push(m);
      }
    }
  }
  groups.set(key, out);
  return out;
}

/** One reflection symmetry of the blank solid (every solid in the set has one). */
export function mirrorOf(kind: ShapeKind): M3 {
  const m = symmetries(kind, false).find((x) => det(x) < 0);
  if (!m) throw new Error(`${kind} has no mirror symmetry`);
  return m;
}
