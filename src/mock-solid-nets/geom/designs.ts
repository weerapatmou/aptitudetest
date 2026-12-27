// Face designs: where each one sits on its face, as real geometry. Every
// comparison ("is this the same design?") is made on that geometry, so a
// symmetric face (a band on a square turned 180° is a different band; a line
// across a square turned 180° is the same line) is handled without special
// cases, and turning, mirroring or folding a face carries its design along.

import { add, mulMV, scale, sub, type M3, type V3 } from '@/net-folding/geom/vec';
import { clipConvex, convexCorner, from2, isConvex2, minWidth2, planeFrame, polyCentroid, to2, type P2 } from './poly';
import { near } from './shapes';
import type { DesignGeo, DesignKind, DesignSpec, DFace } from '../types';

export const DIRECTIONAL: DesignKind[] = ['half', 'band', 'line', 'corner'];
export const isDirectional = (k: DesignKind) => DIRECTIONAL.includes(k);

/** Smallest face width (units) that may carry a directional design or an inner shape. */
export const MIN_DESIGN_WIDTH = 0.48;
/** Edge length a band or corner may sit on. */
const MIN_EDGE = 0.4;
const BAND_W = 0.26;
const CORNER_FRAC = 0.5;
const INNER_SCALE = 0.42;

type Face2 = { fr: ReturnType<typeof planeFrame>; ps: P2[] };

function face2(verts: V3[]): Face2 {
  const fr = planeFrame(verts);
  return { fr, ps: verts.map((v) => to2(fr, v)) };
}

const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len2 = (a: P2, b: P2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Where the ray from p in direction d leaves polygon ps (largest hit parameter). */
function exitPoint(ps: P2[], p: P2, d: P2): P2 | null {
  let best = -1;
  for (let i = 0; i < ps.length; i++) {
    const a = ps[i]!;
    const b = ps[(i + 1) % ps.length]!;
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const den = d[0] * ey - d[1] * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / den;
    const s = ((a[0] - p[0]) * d[1] - (a[1] - p[1]) * d[0]) / den;
    if (t > 1e-6 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.max(best, t);
  }
  return best < 0 ? null : [p[0] + d[0] * best, p[1] + d[1] * best];
}

/** The design's geometry on a face (2D in the face frame), or null if it does not fit there. */
function geo2(f: Face2, spec: DesignSpec): { fills: P2[][]; lines: [P2, P2][] } | null {
  const { ps } = f;
  const n = ps.length;
  const convex = isConvex2(ps);
  const width = minWidth2(ps);
  const e = ((spec.anchor % n) + n) % n;
  switch (spec.kind) {
    case 'blank':
      return { fills: [], lines: [] };
    case 'full':
    case 'light':
      return { fills: [ps], lines: [] };
    case 'inner': {
      if (!convex || width < MIN_DESIGN_WIDTH) return null;
      const c3 = polyCentroid(ps.map(([x, y]) => [x, y, 0] as V3));
      const c: P2 = [c3[0], c3[1]];
      return { fills: [ps.map((p) => lerp2(c, p, INNER_SCALE))], lines: [] };
    }
    case 'half': {
      if (!convex || width < MIN_DESIGN_WIDTH) return null;
      if (n === 4) return spec.flip ? null : { fills: [[ps[e]!, ps[(e + 1) % 4]!, ps[(e + 2) % 4]!]], lines: [] };
      if (n === 3) {
        const m = lerp2(ps[(e + 1) % 3]!, ps[(e + 2) % 3]!, 0.5);
        return {
          fills: [spec.flip ? [ps[e]!, m, ps[(e + 2) % 3]!] : [ps[e]!, ps[(e + 1) % 3]!, m]],
          lines: [],
        };
      }
      return null;
    }
    case 'band': {
      if (spec.flip || width < MIN_DESIGN_WIDTH) return null;
      const a = ps[e]!;
      const b = ps[(e + 1) % n]!;
      const l = len2(a, b);
      if (l < MIN_EDGE) return null;
      // Faces are CCW, so the inside is to the left of a→b.
      const nx = -(b[1] - a[1]) / l;
      const ny = (b[0] - a[0]) / l;
      const w = Math.min(BAND_W, width * 0.34);
      const rect: P2[] = [a, b, [b[0] + nx * w, b[1] + ny * w], [a[0] + nx * w, a[1] + ny * w]];
      const clip = clipConvex(ps, rect);
      return clip.length >= 3 ? { fills: [clip], lines: [] } : null;
    }
    case 'line': {
      if (spec.flip || !convex || width < MIN_DESIGN_WIDTH) return null;
      const a = ps[e]!;
      const b = ps[(e + 1) % n]!;
      const m = lerp2(a, b, 0.5);
      const c3 = polyCentroid(ps.map(([x, y]) => [x, y, 0] as V3));
      const d: P2 = [c3[0] - m[0], c3[1] - m[1]];
      const end = exitPoint(ps, m, d);
      return end ? { fills: [], lines: [[m, end]] } : null;
    }
    case 'corner': {
      if (spec.flip || width < MIN_DESIGN_WIDTH || !convexCorner(ps, e)) return null;
      const v = ps[e]!;
      const nx = ps[(e + 1) % n]!;
      const pv = ps[(e + n - 1) % n]!;
      const la = len2(v, nx);
      const lb = len2(v, pv);
      if (Math.min(la, lb) < MIN_EDGE) return null;
      const L = CORNER_FRAC * Math.min(la, lb, 1.2);
      return { fills: [[v, lerp2(v, nx, L / la), lerp2(v, pv, L / lb)]], lines: [] };
    }
  }
}

/** The design's 3D geometry on a face, or null if the spec does not fit the face. */
export function designGeo(verts: V3[], spec: DesignSpec): DesignGeo | null {
  const f = face2(verts);
  const g = geo2(f, spec);
  if (!g) return null;
  return {
    fills: g.fills.map((ps) => ps.map((p) => from2(f.fr, p))),
    lines: g.lines.map(([a, b]) => [from2(f.fr, a), from2(f.fr, b)] as [V3, V3]),
  };
}

const sameSet = (a: V3[], b: V3[]) => a.length === b.length && a.every((p) => b.some((q) => near(p, q, 1e-4)));

/** Same drawn design (geometry equal as point sets). */
export function sameGeo(a: DesignGeo, b: DesignGeo): boolean {
  if (a.fills.length !== b.fills.length || a.lines.length !== b.lines.length) return false;
  const fillsOk = a.fills.every((p) => b.fills.some((q) => sameSet(p, q)));
  const linesOk = a.lines.every(([p, q]) => b.lines.some(([r, s]) => (near(p, r, 1e-4) && near(q, s, 1e-4)) || (near(p, s, 1e-4) && near(q, r, 1e-4))));
  return fillsOk && linesOk;
}

export const sameDesign = (a: Pick<DFace, 'kind' | 'geo'>, b: Pick<DFace, 'kind' | 'geo'>) =>
  a.kind === b.kind && sameGeo(a.geo, b.geo);

const placementCache = new WeakMap<V3[], Map<DesignKind, { spec: DesignSpec; geo: DesignGeo }[]>>();

/** Every distinct placement of `kind` on a face (deduplicated by geometry). Cached per face array. */
export function placements(verts: V3[], kind: DesignKind): { spec: DesignSpec; geo: DesignGeo }[] {
  let per = placementCache.get(verts);
  if (!per) placementCache.set(verts, (per = new Map()));
  const hit = per.get(kind);
  if (hit) return hit;
  const out: { spec: DesignSpec; geo: DesignGeo }[] = [];
  for (let anchor = 0; anchor < verts.length; anchor++)
    for (const flip of [false, true]) {
      const spec: DesignSpec = { kind, anchor, flip };
      const geo = designGeo(verts, spec);
      if (geo && !out.some((o) => sameGeo(o.geo, geo))) out.push({ spec, geo });
    }
  per.set(kind, out);
  return out;
}

/** Kinds a face can carry. Directional kinds only where they have ≥ 2 distinct placements. */
export function kindsFor(verts: V3[]): DesignKind[] {
  const ks: DesignKind[] = ['blank', 'full', 'light'];
  for (const k of ['inner', 'half', 'band', 'line', 'corner'] as DesignKind[]) {
    const n = placements(verts, k).length;
    if (n >= (isDirectional(k) ? 2 : 1)) ks.push(k);
  }
  return ks;
}

/** Rigid map of a design's geometry. */
export function mapGeo(g: DesignGeo, f: (v: V3) => V3): DesignGeo {
  return { fills: g.fills.map((p) => p.map(f)), lines: g.lines.map(([a, b]) => [f(a), f(b)] as [V3, V3]) };
}

export const rotGeo = (g: DesignGeo, m: M3) => mapGeo(g, (v) => mulMV(m, v));

/** A rough "where is the design" point (for distance checks and labels). */
export function geoAnchor(g: DesignGeo): V3 | null {
  const pts = [...g.fills.flat(), ...g.lines.flat()];
  if (!pts.length) return null;
  return scale(pts.reduce((s, p) => add(s, p), [0, 0, 0] as V3), 1 / pts.length);
}

export const geoShift = (a: DesignGeo, b: DesignGeo): number => {
  const p = geoAnchor(a);
  const q = geoAnchor(b);
  return p && q ? Math.hypot(...sub(p, q)) : Infinity;
};

/** Thai names of the designs. */
export const DESIGN_TH: Record<DesignKind, string> = {
  blank: 'หน้าว่าง',
  full: 'หน้าทึบเข้ม',
  light: 'หน้าเทาอ่อน',
  half: 'แรเงาครึ่งหน้า',
  band: 'แถบริมขอบ',
  inner: 'รูปเล็กตรงกลาง',
  line: 'เส้นเดียว',
  corner: 'สามเหลี่ยมที่มุม',
};
