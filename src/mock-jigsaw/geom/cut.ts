// Cutting a region with one chord: a straight segment or a circular arc that
// runs through the region's interior from one boundary point to another. A
// chord that stays inside splits a simple polygon into exactly two simple
// polygons, so pieces never come out disconnected.

import {
  area,
  ccw,
  clean,
  corners,
  dist,
  dot,
  len,
  lerp,
  perimeter,
  pointInPoly,
  segsIntersect,
  sub,
  type Poly,
  type Pt,
} from './vec';

/** A point on a polygon's boundary: on edge `edge` (from vertex edge to edge+1) at fraction `t`. */
export type BPoint = { edge: number; t: number; pt: Pt; s: number };

/** The boundary point at perimeter parameter `s` (any real; wraps). */
export function pointAt(p: Poly, s: number): BPoint {
  const per = perimeter(p);
  let rem = ((s % per) + per) % per;
  const s0 = rem;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!;
    const l = dist(a, b);
    if (rem <= l || i === p.length - 1) {
      const t = l < 1e-12 ? 0 : Math.min(1, rem / l);
      return { edge: i, t, pt: lerp(a, b, t), s: s0 };
    }
    rem -= l;
  }
  return { edge: 0, t: 0, pt: p[0]!, s: 0 };
}

/** Perimeter parameter of the boundary point nearest to `pt`. */
export function paramOf(p: Poly, pt: Pt): number {
  let acc = 0, best = Infinity, bestS = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!, b = p[(i + 1) % p.length]!;
    const d = sub(b, a);
    const l = len(d);
    const u = l < 1e-12 ? 0 : Math.max(0, Math.min(1, dot(sub(pt, a), d) / (l * l)));
    const q = lerp(a, b, u);
    const e = dist(q, pt);
    if (e < best) {
      best = e;
      bestS = acc + u * l;
    }
    acc += l;
  }
  return bestS;
}

/** Boundary from `from` forward (polygon order) to `to`, both included. */
function walk(p: Poly, from: BPoint, to: BPoint): Pt[] {
  const out: Pt[] = [from.pt];
  if (from.edge === to.edge && from.t <= to.t) {
    out.push(to.pt);
    return out;
  }
  const n = p.length;
  let k = (from.edge + 1) % n;
  for (let guard = 0; guard <= n; guard++) {
    out.push(p[k]!);
    if (k === to.edge) break;
    k = (k + 1) % n;
  }
  out.push(to.pt);
  return out;
}

/**
 * Split `p` along `chord` (from a.pt to b.pt, endpoints included). Returns
 * the piece on the forward boundary a→b and the piece on b→a.
 */
export function split(p: Poly, a: BPoint, b: BPoint, chord: Pt[]): [Poly, Poly] {
  const inner = chord.slice(1, -1);
  const p1 = [...walk(p, a, b), ...inner.slice().reverse()];
  const p2 = [...walk(p, b, a), ...inner];
  return [ccw(clean(p1)), ccw(clean(p2))];
}

const DEG = Math.PI / 180;

/** Chord points from a to b: straight when `sag` is 0, else a circular arc bulging `sag` units to the left of a→b. */
export function chordPts(a: Pt, b: Pt, sag: number, stepDeg = 5): Pt[] {
  if (Math.abs(sag) < 1e-9) return [a, b];
  const L = dist(a, b);
  const m = lerp(a, b, 0.5);
  const u = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
  const nrm = { x: -u.y, y: u.x };
  const h = sag;
  const r = (L * L) / 4 / Math.abs(h) / 2 + Math.abs(h) / 2;
  const c = { x: m.x + nrm.x * (h - Math.sign(h) * r), y: m.y + nrm.y * (h - Math.sign(h) * r) };
  const a0 = Math.atan2(a.y - c.y, a.x - c.x);
  let a1 = Math.atan2(b.y - c.y, b.x - c.x);
  const apex = { x: m.x + nrm.x * h, y: m.y + nrm.y * h };
  const am = Math.atan2(apex.y - c.y, apex.x - c.x);
  // pick the sweep direction that passes through the apex
  const norm = (x: number) => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const ccwSweep = norm(a1 - a0);
  const viaCcw = norm(am - a0) < ccwSweep;
  const sweep = viaCcw ? ccwSweep : ccwSweep - 2 * Math.PI;
  a1 = a0 + sweep;
  const k = Math.max(4, Math.ceil(Math.abs(sweep) / (stepDeg * DEG)));
  const out: Pt[] = [a];
  for (let i = 1; i < k; i++) {
    const t = a0 + (sweep * i) / k;
    out.push({ x: c.x + r * Math.cos(t), y: c.y + r * Math.sin(t) });
  }
  out.push(b);
  return out;
}

export type ChordRules = {
  /** Least angle (deg) between the chord and the boundary at each end. */
  minAngle: number;
  /** Least distance of a chord end from a true corner of the region. */
  cornerGap: number;
  /** Least chord length. */
  minLen: number;
};

/** Angle (deg, 0..180) between directions u and v. */
function angleBetween(u: Pt, v: Pt): number {
  const c = dot(u, v) / (len(u) * len(v));
  return Math.acos(Math.max(-1, Math.min(1, c))) / DEG;
}

/**
 * The chord lies inside the region, crosses no edge, meets the boundary at
 * a clear angle at both ends, and keeps away from the region's corners.
 */
export function chordOk(p: Poly, a: BPoint, b: BPoint, chord: Pt[], rules: ChordRules): boolean {
  if (dist(a.pt, b.pt) < rules.minLen) return false;
  for (const ci of corners(p)) {
    const c = p[ci]!;
    if (dist(c, a.pt) < rules.cornerGap || dist(c, b.pt) < rules.cornerGap) return false;
  }
  // end angles against the boundary edge they sit on
  const ea = sub(p[(a.edge + 1) % p.length]!, p[a.edge]!);
  const eb = sub(p[(b.edge + 1) % p.length]!, p[b.edge]!);
  const da = sub(chord[1]!, chord[0]!);
  const db = sub(chord[chord.length - 2]!, chord[chord.length - 1]!);
  const angA = angleBetween(ea, da), angB = angleBetween(eb, db);
  if (angA < rules.minAngle || angA > 180 - rules.minAngle) return false;
  if (angB < rules.minAngle || angB > 180 - rules.minAngle) return false;
  // trimmed chord: strictly inside, crossing nothing
  const eps = 0.02;
  const t = chord.slice();
  t[0] = lerp(chord[0]!, chord[1]!, eps / Math.max(eps * 2, dist(chord[0]!, chord[1]!)));
  const k = chord.length - 1;
  t[k] = lerp(chord[k]!, chord[k - 1]!, eps / Math.max(eps * 2, dist(chord[k]!, chord[k - 1]!)));
  if (!pointInPoly(t[0]!, p) || !pointInPoly(t[k]!, p)) return false;
  for (let i = 0; i < k; i++) {
    const s0 = t[i]!, s1 = t[i + 1]!;
    for (let j = 0; j < p.length; j++) {
      if (segsIntersect(s0, s1, p[j]!, p[(j + 1) % p.length]!)) return false;
    }
  }
  for (let i = 1; i < k; i++) if (!pointInPoly(t[i]!, p)) return false;
  return true;
}

export type PieceRules = {
  /** Least piece area. */
  minArea: number;
  /** Least "thickness" 2·area/perimeter (a 10-wide strip scores ~10). */
  minThick: number;
};

export function pieceOk(q: Poly, rules: PieceRules): boolean {
  if (q.length < 3) return false;
  const A = area(q);
  if (A < rules.minArea) return false;
  return (2 * A) / perimeter(q) >= rules.minThick;
}
