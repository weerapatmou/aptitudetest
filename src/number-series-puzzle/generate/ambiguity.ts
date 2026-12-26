// "One correct answer" guard. A set of simple rule families a solver might
// reach for. If a family fits the visible terms well (≥ 2 confirmations beyond
// the terms it needs to set its parameters) and predicts a different value for
// the blank, the item is ambiguous and is regenerated. A wrong option that
// completes the series into such a family is also rejected — it would be a
// defensible answer.

type Family = {
  name: string;
  /** Number of terms needed to fix the family's parameters. */
  params: number;
  /** Does the complete run follow the family? */
  fits: (s: number[]) => boolean;
};

const diffsOf = (s: number[]) => s.slice(1).map((x, i) => x - s[i]!);
const allEqual = (s: number[]) => s.every((x) => x === s[0]);

function lane(s: number[], count: number, l: number): number[] {
  const out: number[] = [];
  for (let i = l; i < s.length; i += count) out.push(s[i]!);
  return out;
}

const isArith = (s: number[]) => s.length < 3 || allEqual(diffsOf(s));
const isGeo = (s: number[]) => {
  if (s.length < 3) return true;
  if (s.some((x) => x === 0)) return false;
  for (let i = 2; i < s.length; i++) if (s[i]! * s[i - 2]! !== s[i - 1]! * s[i - 1]!) return false;
  return true;
};

export const FAMILIES: Family[] = [
  { name: 'constant difference', params: 2, fits: isArith },
  { name: 'constant ratio', params: 2, fits: isGeo },
  { name: 'constant 2nd difference', params: 3, fits: (s) => isArith(diffsOf(s)) },
  { name: 'constant 3rd difference', params: 4, fits: (s) => isArith(diffsOf(diffsOf(s))) },
  { name: 'gaps in constant ratio', params: 3, fits: (s) => isGeo(diffsOf(s)) && !allEqual(diffsOf(s)) },
  {
    name: 'sum of previous two',
    params: 2,
    fits: (s) => s.every((x, i) => i < 2 || x === s[i - 1]! + s[i - 2]!),
  },
  {
    name: 'sum of previous two + k',
    params: 3,
    fits: (s) => {
      const k = s[2]! - s[1]! - s[0]!;
      return s.every((x, i) => i < 2 || x === s[i - 1]! + s[i - 2]! + k);
    },
  },
  {
    name: 'sum of previous three',
    params: 3,
    fits: (s) => s.every((x, i) => i < 3 || x === s[i - 1]! + s[i - 2]! + s[i - 3]!),
  },
  {
    name: 'p·previous + q',
    params: 3,
    fits: (s) => {
      const d0 = s[1]! - s[0]!;
      if (d0 === 0) return allEqual(s);
      const p = (s[2]! - s[1]!) / d0;
      if (!Number.isInteger(p) || p === 0) return false;
      const q = s[1]! - p * s[0]!;
      return s.every((x, i) => i < 1 || x === p * s[i - 1]! + q);
    },
  },
  {
    name: 'two arithmetic lanes',
    params: 4,
    fits: (s) => isArith(lane(s, 2, 0)) && isArith(lane(s, 2, 1)),
  },
  {
    name: 'arithmetic + geometric lanes',
    params: 4,
    fits: (s) =>
      (isArith(lane(s, 2, 0)) && isGeo(lane(s, 2, 1))) ||
      (isGeo(lane(s, 2, 0)) && isArith(lane(s, 2, 1))),
  },
  {
    name: 'three arithmetic lanes',
    params: 6,
    fits: (s) => [0, 1, 2].every((l) => isArith(lane(s, 3, l))),
  },
];

/**
 * Candidate values a family could assign to the blank. Polynomial families are
 * solved from the other terms; recurrences are run forward from the prefix.
 * Rather than solving each family, we probe a set of candidate values — the
 * only ones that matter are those a family predicts, and each family's
 * prediction is one of: forward extrapolation of the prefix, or the value
 * that makes a polynomial of low degree fit.
 */
function predictions(terms: (number | null)[], blank: number): number[] {
  const out = new Set<number>();
  const known = terms.map((t, i) => [i, t] as const).filter(([, t]) => t !== null) as Array<
    readonly [number, number]
  >;
  // Polynomial (Lagrange) predictions, degree 1..3, through several choices of known points.
  for (let deg = 1; deg <= 3; deg++) {
    if (known.length < deg + 1) continue;
    const sets = [known.slice(0, deg + 1), known.slice(-deg - 1)];
    // nearest points to the blank
    const near = [...known].sort((a, b) => Math.abs(a[0] - blank) - Math.abs(b[0] - blank)).slice(0, deg + 1);
    sets.push(near.sort((a, b) => a[0] - b[0]));
    for (const pts of sets) {
      let v = 0;
      for (let j = 0; j < pts.length; j++) {
        let w = pts[j]![1];
        for (let m = 0; m < pts.length; m++) {
          if (m !== j) w *= (blank - pts[m]![0]) / (pts[j]![0] - pts[m]![0]);
        }
        v += w;
      }
      const r = Math.round(v);
      if (Math.abs(v - r) < 1e-6) out.add(r);
    }
  }
  // Forward predictions from the prefix (blank at the end or mid-series).
  const prefix = terms.slice(0, blank) as number[];
  if (prefix.length >= 2) {
    const [a, b] = [prefix[prefix.length - 2]!, prefix[prefix.length - 1]!];
    out.add(a + b);
    if (a !== 0 && b % a === 0) out.add((b * b) / a);
    for (let lanes = 2; lanes <= 3; lanes++) {
      if (prefix.length >= 2 * lanes) {
        const p1 = prefix[prefix.length - lanes]!;
        const p2 = prefix[prefix.length - 2 * lanes]!;
        out.add(p1 + (p1 - p2));
        if (p2 !== 0 && p1 % p2 === 0) out.add((p1 * p1) / p2);
      }
    }
  }
  if (prefix.length >= 3) {
    const [a, b, c] = prefix.slice(-3) as [number, number, number];
    out.add(a + b + c);
    if (b - a !== 0) {
      const p = (c - b) / (b - a);
      if (Number.isInteger(p)) out.add(p * c + (b - p * a));
    }
    const d1 = b - a;
    const d2 = c - b;
    if (d1 !== 0 && d2 % d1 === 0) out.add(c + (d2 * d2) / d1);
  }
  // Backward from the suffix for symmetric families (mid-series blanks).
  const suffix = terms.slice(blank + 1) as number[];
  if (suffix.length >= 2) {
    const [a, b] = [suffix[0]!, suffix[1]!];
    out.add(a - (b - a));
    out.add(b - a); // a recurrence s[i+2] = s[i+1] + s[i] run backwards
    if (b !== 0 && a % b === 0) out.add((a * a) / b);
  }
  return [...out].filter((v) => Number.isFinite(v));
}

/** Families the full run follows with ≥ `minConfirm` confirmations among `visibleCount` terms. */
export function fittingFamilies(full: number[], visibleCount: number, minConfirm = 2): string[] {
  return FAMILIES.filter((f) => visibleCount - f.params >= minConfirm && f.fits(full)).map(
    (f) => f.name,
  );
}

/**
 * Values (≠ correct) that some simple family would accept for the blank,
 * given the visible terms. An empty list means the item has one answer
 * among the simple rule families.
 */
export function rivalAnswers(terms: number[], blank: number): Array<{ value: number; family: string }> {
  const correct = terms[blank]!;
  const visible = terms.map((t, i) => (i === blank ? null : t));
  const out: Array<{ value: number; family: string }> = [];
  for (const v of predictions(visible, blank)) {
    if (v === correct) continue;
    const full = terms.slice();
    full[blank] = v;
    const fams = fittingFamilies(full, terms.length - 1);
    if (fams.length > 0) out.push({ value: v, family: fams[0]! });
  }
  return out;
}

/** True when filling the blank with `v` turns the run into a simple family. */
export function completesSimpleFamily(terms: number[], blank: number, v: number): boolean {
  const full = terms.slice();
  full[blank] = v;
  return fittingFamilies(full, terms.length - 1).length > 0;
}
