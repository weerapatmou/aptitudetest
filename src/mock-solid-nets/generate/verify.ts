// The proof: brute force over the solid's rotation group.
//
// A drawing is consistent with the folded net when some rotation symmetry
// g of the blank solid makes pose·g carry the decorated solid onto the
// drawing: every face the drawing shows has the same design, in the same
// place and orientation (compared as geometry).

import { mulMM, mulMV, transpose, type M3, type V3 } from '@/net-folding/geom/vec';
import { rotGeo, sameDesign } from '../geom/designs';
import { symmetries } from '../geom/group';
import { polyCentroid } from '../geom/poly';
import { near } from '../geom/shapes';
import type { DesignKind, DFace, DSolid, Option } from '../types';

const centroidCache = new WeakMap<V3[], V3>();
/** Centroid of a face polygon, cached per vertex array. */
export function centre(verts: V3[]): V3 {
  let c = centroidCache.get(verts);
  if (!c) centroidCache.set(verts, (c = polyCentroid(verts)));
  return c;
}

/** The face of `faces` whose centroid is at c, after mapping by m. */
function faceAt(faces: DFace[], m: M3, c: V3): DFace | undefined {
  return faces.find((t) => near(mulMV(m, centre(t.verts)), c, 1e-4));
}

/** Rotations g (as pose·g) under which `truth` shows exactly what option `o` shows. */
export function matchingRotations(o: Pick<Option, 'solid' | 'pose' | 'visible'>, truth: DSolid): M3[] {
  const out: M3[] = [];
  for (const g of symmetries(truth.shape)) {
    const R = mulMM(o.pose, g);
    const ok = o.visible.every((v) => {
      const f = o.solid.faces[v]!;
      const t = faceAt(truth.faces, R, centre(f.verts));
      return !!t && sameDesign(f, { kind: t.kind, geo: rotGeo(t.geo, R) });
    });
    if (ok) out.push(R);
  }
  return out;
}

export const consistent = (o: Pick<Option, 'solid' | 'pose' | 'visible'>, truth: DSolid) =>
  matchingRotations(o, truth).length > 0;

/** How many faces of each design the net has. */
export function kindCounts(s: DSolid): Map<DesignKind, number> {
  const m = new Map<DesignKind, number>();
  for (const f of s.faces) m.set(f.kind, (m.get(f.kind) ?? 0) + 1);
  return m;
}

/** Designs a drawing shows, per kind. */
export function visibleCounts(o: Pick<Option, 'solid' | 'visible'>): Map<DesignKind, number> {
  const m = new Map<DesignKind, number>();
  for (const v of o.visible) {
    const k = o.solid.faces[v]!.kind;
    m.set(k, (m.get(k) ?? 0) + 1);
  }
  return m;
}

/** No drawing shows more faces of a design than the net has (a pure counting give-away). */
export function countsFit(o: Pick<Option, 'solid' | 'visible'>, net: Map<DesignKind, number>): boolean {
  for (const [k, n] of visibleCounts(o)) if (n > (net.get(k) ?? 0)) return false;
  return true;
}

/**
 * Could drawings a and b show one and the same decorated solid (any solid
 * with the net's design counts)? Some rotation symmetry lines b up with a so
 * that faces seen in both agree, and no design ends up on more faces than
 * the net has. Used to check that comparing options with each other (not
 * with the net) says nothing about the answer.
 */
export function compatible(a: Option, b: Option, net: Map<DesignKind, number>, shape: DSolid['shape']): boolean {
  return symmetries(shape).some((g) => {
    // b's world → reference (bᵀ) → g → a's world.
    const R = mulMM(a.pose, mulMM(g, transpose(b.pose)));
    const assigned = new Map<number, DFace>();
    for (const v of a.visible) assigned.set(v, a.solid.faces[v]!);
    for (const w of b.visible) {
      const fb = b.solid.faces[w]!;
      const c = mulMV(R, centre(fb.verts));
      const pos = a.solid.faces.findIndex((f) => near(centre(f.verts), c, 1e-4));
      if (pos < 0) return false;
      const moved = { kind: fb.kind, geo: rotGeo(fb.geo, R) };
      const prev = assigned.get(pos);
      if (prev) {
        if (!sameDesign(prev, moved)) return false;
      } else assigned.set(pos, { ...a.solid.faces[pos]!, ...moved });
    }
    const per = new Map<DesignKind, number>();
    for (const f of assigned.values()) per.set(f.kind, (per.get(f.kind) ?? 0) + 1);
    for (const [k, n] of per) if (n > (net.get(k) ?? 0)) return false;
    return true;
  });
}

export function compatCounts(options: Option[], net: Map<DesignKind, number>, shape: DSolid['shape']): number[] {
  return options.map((x, i) => options.filter((y, j) => j !== i && compatible(x, y, net, shape)).length);
}
