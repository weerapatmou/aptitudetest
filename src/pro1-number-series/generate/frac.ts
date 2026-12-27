// Exact rationals for series terms. Every term, option and solver prediction is
// a reduced fraction n/d (d > 0), so "1/2", "2/4" and "0.5" are one value and
// the uniqueness checks never depend on floating point.

export type Frac = { readonly n: number; readonly d: number };

/** Values beyond this are treated as "not a sensible term" by the solver. Kept
 * small so a product of two sane parts stays exact in a double (< 2^53). */
const LIMIT = 1e7;

export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function frac(n: number, d = 1): Frac {
  if (d === 0 || !Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`bad fraction ${n}/${d}`);
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g + 0, d: d / g };
}

export const int = (n: number): Frac => frac(n, 1);

/** True when the value is small enough to compute with exactly. */
export function sane(f: Frac | null | undefined): f is Frac {
  return !!f && Math.abs(f.n) < LIMIT && f.d < LIMIT;
}

export const add = (a: Frac, b: Frac): Frac => frac(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac): Frac => frac(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac): Frac => frac(a.n * b.n, a.d * b.d);
export function div(a: Frac, b: Frac): Frac | null {
  if (b.n === 0) return null;
  return frac(a.n * b.d, a.d * b.n);
}
export const eq = (a: Frac, b: Frac): boolean => a.n === b.n && a.d === b.d;
export const isInt = (a: Frac): boolean => a.d === 1;
export const isZero = (a: Frac): boolean => a.n === 0;
export const toNum = (a: Frac): number => a.n / a.d;
export const cmp = (a: Frac, b: Frac): number => a.n * b.d - b.n * a.d;
export const key = (a: Frac): string => `${a.n}/${a.d}`;
export const neg = (a: Frac): Frac => frac(-a.n, a.d);

const MINUS = '−';

/** "12", "−3", "1/2", "−3/4" (true minus sign). */
export function fmt(a: Frac): string {
  const s = a.n < 0 ? MINUS : '';
  return a.d === 1 ? `${s}${Math.abs(a.n)}` : `${s}${Math.abs(a.n)}/${a.d}`;
}

/** "+3", "−3", "+1/2". */
export function signed(a: Frac): string {
  return a.n < 0 ? fmt(a) : `+${fmt(a)}`;
}

/** Width of one digit (Nunito tabular figures, semibold), in em. Measured in Chrome. */
export const DIGIT_EM = 0.62;

/** Rendered width of a term in em of the row font (a stacked fraction is as wide as its longer part, at 0.74 size). */
export function widthEm(a: Frac): number {
  const sign = a.n < 0 ? 0.62 : 0;
  if (a.d === 1) return String(Math.abs(a.n)).length * DIGIT_EM + sign;
  return Math.max(String(Math.abs(a.n)).length, String(a.d).length) * DIGIT_EM * 0.74 + 0.18 + sign;
}

/** Exact rational square root, or null. */
export function sqrtFrac(a: Frac): Frac | null {
  if (a.n < 0) return null;
  const rn = Math.round(Math.sqrt(a.n));
  const rd = Math.round(Math.sqrt(a.d));
  return rn * rn === a.n && rd * rd === a.d ? frac(rn, rd) : null;
}

/**
 * Lagrange interpolation through `pts` (index, value), evaluated at `x`.
 * Exact over the rationals.
 */
export function lagrange(pts: ReadonlyArray<readonly [number, Frac]>, x: number): Frac | null {
  let v = int(0);
  for (let j = 0; j < pts.length; j++) {
    let w = pts[j]![1];
    for (let m = 0; m < pts.length; m++) {
      if (m === j) continue;
      w = mul(w, frac(x - pts[m]![0], pts[j]![0] - pts[m]![0]));
      if (!sane(w)) return null;
    }
    v = add(v, w);
    if (!sane(v)) return null;
  }
  return v;
}
