// Exact line-arrangement model for Hidden Figures.
//
// Every drawn line lies on the integer lattice in one of four directions:
//   H  horizontal      y = k          (param p = x)
//   V  vertical        x = k          (param p = y)
//   D  diagonal "\"    x − y = k      (param p = x), screen y points down
//   A  diagonal "/"    x + y = k      (param p = x)
// Segment ends are integer points, and every diagonal line in one figure has
// offsets of the same parity, so every crossing (even D × A) is an integer
// point too. All maths below is integer arithmetic: coverage, crossings and
// placements are exact, never decided by a pixel tolerance.

export type Dir = 'H' | 'V' | 'D' | 'A';
export const DIRS: readonly Dir[] = ['H', 'V', 'D', 'A'];
export type P = readonly [number, number];

export const isDiag = (d: Dir): boolean => d === 'D' || d === 'A';
/** Euclidean length of one param step along a line of this direction. */
export const stepLen = (d: Dir): number => (isDiag(d) ? Math.SQRT2 : 1);

export function dirOf(a: P, b: P): Dir | null {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return null;
  if (dy === 0) return 'H';
  if (dx === 0) return 'V';
  if (dx === dy) return 'D';
  if (dx === -dy) return 'A';
  return null;
}

export function offsetOf(d: Dir, p: P): number {
  switch (d) {
    case 'H':
      return p[1];
    case 'V':
      return p[0];
    case 'D':
      return p[0] - p[1];
    case 'A':
      return p[0] + p[1];
  }
}

export function paramOf(d: Dir, p: P): number {
  return d === 'V' ? p[1] : p[0];
}

export function pointAt(d: Dir, k: number, p: number): P {
  switch (d) {
    case 'H':
      return [p, k];
    case 'V':
      return [k, p];
    case 'D':
      return [p, p - k];
    case 'A':
      return [p, k - p];
  }
}

/** A drawn segment: line (dir, k), params lo < hi. */
export type Seg = { dir: Dir; k: number; lo: number; hi: number };

export function segFrom(a: P, b: P): Seg {
  const dir = dirOf(a, b);
  if (!dir) throw new Error(`hidden-figures: (${a}) → (${b}) is not a lattice direction`);
  const pa = paramOf(dir, a);
  const pb = paramOf(dir, b);
  return { dir, k: offsetOf(dir, a), lo: Math.min(pa, pb), hi: Math.max(pa, pb) };
}

export const segEnds = (s: Seg): [P, P] => [pointAt(s.dir, s.k, s.lo), pointAt(s.dir, s.k, s.hi)];
export const segLength = (s: Seg): number => (s.hi - s.lo) * stepLen(s.dir);

/** Crossing point of two lines, or null when parallel or not a lattice point. */
export function lineCross(d1: Dir, k1: number, d2: Dir, k2: number): P | null {
  if (d1 === d2) return null;
  // Order the pair so each case is written once.
  const order: Record<Dir, number> = { H: 0, V: 1, D: 2, A: 3 };
  if (order[d1] > order[d2]) return lineCross(d2, k2, d1, k1);
  if (d1 === 'H' && d2 === 'V') return [k2, k1];
  if (d1 === 'H' && d2 === 'D') return [k2 + k1, k1];
  if (d1 === 'H' && d2 === 'A') return [k2 - k1, k1];
  if (d1 === 'V' && d2 === 'D') return [k1, k1 - k2];
  if (d1 === 'V' && d2 === 'A') return [k1, k2 - k1];
  // D × A: x = (kD + kA)/2, y = (kA − kD)/2.
  if ((k1 + k2) % 2 !== 0) return null;
  return [(k1 + k2) / 2, (k2 - k1) / 2];
}

const DIR_INDEX: Record<Dir, number> = { H: 0, V: 1, D: 2, A: 3 };
const lineKey = (d: Dir, k: number): number => DIR_INDEX[d] * 4096 + (k + 2048);
const keyDir = (key: number): Dir => DIRS[Math.floor(key / 4096)]!;
const keyOffset = (key: number): number => (key % 4096) - 2048;
const ptKey = (p: P): number => (p[0] + 1024) * 4096 + (p[1] + 1024);

/**
 * A line drawing: per lattice line, the sorted union of its drawn intervals.
 * Touching or overlapping pieces on one line merge, so a line is never drawn
 * twice and a gap on a line is a real gap.
 */
export class Drawing {
  private lines = new Map<number, number[]>();

  clone(): Drawing {
    const d = new Drawing();
    for (const [k, v] of this.lines) d.lines.set(k, v.slice());
    return d;
  }

  add(s: Seg): void {
    if (s.hi <= s.lo) return;
    const key = lineKey(s.dir, s.k);
    const iv = this.lines.get(key) ?? [];
    const out: number[] = [];
    let lo = s.lo;
    let hi = s.hi;
    let placed = false;
    for (let i = 0; i < iv.length; i += 2) {
      const a = iv[i]!;
      const b = iv[i + 1]!;
      if (b < lo) out.push(a, b);
      else if (a > hi) {
        if (!placed) {
          out.push(lo, hi);
          placed = true;
        }
        out.push(a, b);
      } else {
        lo = Math.min(lo, a);
        hi = Math.max(hi, b);
      }
    }
    if (!placed) out.push(lo, hi);
    this.lines.set(key, out);
  }

  /** Is [lo, hi] on line (d, k) fully drawn? */
  covers(d: Dir, k: number, lo: number, hi: number): boolean {
    const iv = this.lines.get(lineKey(d, k));
    if (!iv) return false;
    for (let i = 0; i < iv.length; i += 2) {
      if (iv[i]! <= lo && iv[i + 1]! >= hi) return true;
      if (iv[i]! > lo) return false;
    }
    return false;
  }

  /** Undrawn param length of [lo, hi] on line (d, k). */
  uncovered(d: Dir, k: number, lo: number, hi: number): number {
    const iv = this.lines.get(lineKey(d, k));
    let gap = hi - lo;
    if (!iv) return gap;
    for (let i = 0; i < iv.length; i += 2) {
      const a = Math.max(lo, iv[i]!);
      const b = Math.min(hi, iv[i + 1]!);
      if (b > a) gap -= b - a;
    }
    return gap;
  }

  /** Drawn intervals of one line (flat [lo, hi, lo, hi, …]). */
  intervals(d: Dir, k: number): readonly number[] {
    return this.lines.get(lineKey(d, k)) ?? [];
  }

  segments(): Seg[] {
    const out: Seg[] = [];
    const keys = [...this.lines.keys()].sort((a, b) => a - b);
    for (const key of keys) {
      const iv = this.lines.get(key)!;
      for (let i = 0; i < iv.length; i += 2) out.push({ dir: keyDir(key), k: keyOffset(key), lo: iv[i]!, hi: iv[i + 1]! });
    }
    return out;
  }

  /** Is point p on a drawn segment of a direction other than `except`? */
  onOther(p: P, except: Dir): boolean {
    for (const d of DIRS) {
      if (d === except) continue;
      const k = offsetOf(d, p);
      const t = paramOf(d, p);
      const iv = this.lines.get(lineKey(d, k));
      if (!iv) continue;
      for (let i = 0; i < iv.length; i += 2) if (iv[i]! <= t && t <= iv[i + 1]!) return true;
    }
    return false;
  }

  /**
   * Params along line (d, k) where it meets a drawn segment of another
   * direction, sorted and unique. These are the only places a new line may
   * start or stop, so the drawing never gets a loose end.
   */
  stops(d: Dir, k: number): number[] {
    const out = new Set<number>();
    for (const [key, iv] of this.lines) {
      const d2 = keyDir(key);
      if (d2 === d) continue;
      const p = lineCross(d, k, d2, keyOffset(key));
      if (!p) continue;
      const t2 = paramOf(d2, p);
      for (let i = 0; i < iv.length; i += 2) {
        if (iv[i]! <= t2 && t2 <= iv[i + 1]!) {
          out.add(paramOf(d, p));
          break;
        }
      }
    }
    return [...out].sort((a, b) => a - b);
  }

  /** Every segment end and crossing (the arrangement's vertices). */
  vertices(): P[] {
    const segs = this.segments();
    const seen = new Set<number>();
    const out: P[] = [];
    const push = (p: P) => {
      const key = ptKey(p);
      if (seen.has(key)) return;
      seen.add(key);
      out.push(p);
    };
    for (const s of segs) for (const e of segEnds(s)) push(e);
    for (let i = 0; i < segs.length; i++) {
      const s = segs[i]!;
      for (let j = i + 1; j < segs.length; j++) {
        const t = segs[j]!;
        if (s.dir === t.dir) continue;
        const p = lineCross(s.dir, s.k, t.dir, t.k);
        if (!p) continue;
        const ps = paramOf(s.dir, p);
        const pt = paramOf(t.dir, p);
        if (ps >= s.lo && ps <= s.hi && pt >= t.lo && pt <= t.hi) push(p);
      }
    }
    return out;
  }

  /** Segment ends that lie on no other segment (loose ends). */
  looseEnds(): { seg: Seg; end: 'lo' | 'hi'; p: P }[] {
    const out: { seg: Seg; end: 'lo' | 'hi'; p: P }[] = [];
    for (const s of this.segments()) {
      const [a, b] = segEnds(s);
      if (!this.onOther(a, s.dir)) out.push({ seg: s, end: 'lo', p: a });
      if (!this.onOther(b, s.dir)) out.push({ seg: s, end: 'hi', p: b });
    }
    return out;
  }

  get lineCount(): number {
    return this.lines.size;
  }
}

/** Twice the signed area (shoelace), y down: positive = clockwise on screen. */
export function area2(pts: readonly P[]): number {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % pts.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a;
}

/** Point strictly inside a simple polygon (even–odd rule; p never on an edge here). */
export function insidePoly(p: readonly [number, number], poly: readonly P[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function bboxOf(pts: readonly P[]): { minX: number; minY: number; maxX: number; maxY: number } {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

export const translatePts = (pts: readonly P[], t: P): P[] => pts.map((p) => [p[0] + t[0], p[1] + t[1]] as P);
