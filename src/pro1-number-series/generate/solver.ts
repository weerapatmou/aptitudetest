// The "one correct answer" proof. A library of simple rules a candidate could
// reach for in 18 seconds. For a given item (series with one blank), every rule
// is fitted to the shown terms; if a rule fits them with at least one term to
// spare beyond its own parameters and predicts a different value for the blank,
// the item is ambiguous and is regenerated. A wrong option that some rule
// accepts is likewise rejected.
//
// Every family returns the complete set of values it could assign to the
// blank (`candidates`), and an exact membership test (`fits`). Candidate sets
// are pooled across families, then each pooled value is tested against every
// family, so a value one family finds is still checked against the others.

import {
  add,
  div,
  eq,
  frac,
  int,
  isInt,
  isZero,
  key,
  lagrange,
  mul,
  sane,
  sqrtFrac,
  sub,
  type Frac,
} from './frac';

type Slots = (Frac | null)[];

export type Family = {
  id: string;
  /** Thai name used in diagnostics and tests. */
  name: string;
  /** Parameters the rule needs, in terms. */
  params: number;
  /**
   * Shown terms beyond what the rule needs to fix its parameters, for a series
   * of length L with the blank at b. Defaults to (L − 1) − params. Rules that
   * read the series in parts (lanes, alternating steps) count per part, so a
   * part holding the blank with no confirmation of its own is not credible.
   */
  spare?: (L: number, b: number) => number;
  fits: (s: Frac[]) => boolean;
  candidates: (s: Slots, b: number) => Frac[];
};

// ---------- helpers ----------

const diffs = (s: Frac[]): Frac[] => s.slice(1).map((x, i) => sub(x, s[i]!));
function ratios(s: Frac[]): Frac[] | null {
  const out: Frac[] = [];
  for (let i = 1; i < s.length; i++) {
    const r = div(s[i]!, s[i - 1]!);
    if (!r) return null;
    out.push(r);
  }
  return out;
}
const allEq = (xs: Frac[]) => xs.every((x) => eq(x, xs[0]!));
export const isArith = (s: Frac[]) => s.length < 3 || allEq(diffs(s));
export function isGeo(s: Frac[]): boolean {
  if (s.some(isZero)) return false;
  if (s.length < 3) return true;
  const r = ratios(s);
  return !!r && allEq(r);
}

function known(s: Slots): Array<readonly [number, Frac]> {
  const out: Array<readonly [number, Frac]> = [];
  s.forEach((v, i) => {
    if (v) out.push([i, v] as const);
  });
  return out;
}

/** First i such that s[i..i+len-1] are all known. */
function runStart(s: Slots, len: number): number {
  for (let i = 0; i + len <= s.length; i++) {
    let ok = true;
    for (let j = i; j < i + len; j++) if (!s[j]) ok = false;
    if (ok) return i;
  }
  return -1;
}

const push = (out: Frac[], v: Frac | null | undefined) => {
  if (sane(v)) out.push(v);
};

function lane(s: Frac[], count: number, l: number): Frac[] {
  const out: Frac[] = [];
  for (let i = l; i < s.length; i += count) out.push(s[i]!);
  return out;
}

/** Candidates for one blank in a lane that is arithmetic or geometric. */
function laneCandidates(vals: Slots, bl: number): Frac[] {
  const out: Frac[] = [];
  const k = known(vals);
  if (k.length >= 2) push(out, lagrange(k.slice(0, 2), bl));
  // geometric: ratio from consecutive known pair
  for (let i = 0; i + 1 < vals.length; i++) {
    const a = vals[i];
    const c = vals[i + 1];
    if (!a || !c) continue;
    const r = div(c, a);
    if (!r) continue;
    if (bl > 0 && vals[bl - 1]) push(out, mul(vals[bl - 1]!, r));
    if (bl + 1 < vals.length && vals[bl + 1]) push(out, div(vals[bl + 1]!, r));
    break;
  }
  // geometric mean of the two neighbours (blank between them)
  if (bl > 0 && bl + 1 < vals.length && vals[bl - 1] && vals[bl + 1]) {
    const g = sqrtFrac(mul(vals[bl - 1]!, vals[bl + 1]!));
    if (g) {
      push(out, g);
      push(out, frac(-g.n, g.d));
    }
  }
  return out;
}

const laneOk = (l: Frac[]) => isArith(l) || isGeo(l);

// ---------- primes ----------

const PRIMES: number[] = [];
for (let n = 2; PRIMES.length < 60; n++) if (PRIMES.every((p) => n % p !== 0)) PRIMES.push(n);
export { PRIMES };

// ---------- families ----------

const arith: Family = {
  id: 'arith',
  name: 'ผลต่างคงที่',
  params: 2,
  fits: isArith,
  candidates: (s, b) => {
    const out: Frac[] = [];
    push(out, lagrange(known(s).slice(0, 2), b));
    return out;
  },
};

const geo: Family = {
  id: 'geo',
  name: 'อัตราส่วนคงที่',
  params: 2,
  fits: isGeo,
  candidates: (s, b) => laneCandidates(s, b),
};

const poly2: Family = {
  id: 'poly2',
  name: 'ผลต่างชั้นที่สองคงที่',
  params: 3,
  fits: (s) => isArith(diffs(s)),
  candidates: (s, b) => {
    const out: Frac[] = [];
    const k = known(s);
    push(out, lagrange(k.slice(0, 3), b));
    push(out, lagrange(k.slice(-3), b));
    return out;
  },
};

const poly3: Family = {
  id: 'poly3',
  name: 'ผลต่างชั้นที่สามคงที่',
  params: 4,
  fits: (s) => isArith(diffs(diffs(s))),
  candidates: (s, b) => {
    const out: Frac[] = [];
    push(out, lagrange(known(s).slice(0, 4), b));
    return out;
  },
};

const gapsGeo: Family = {
  id: 'gapsGeo',
  name: 'ผลต่างคูณคงที่',
  params: 3,
  fits: (s) => {
    const d = diffs(s);
    return isGeo(d) && !allEq(d);
  },
  candidates: (s, b) => {
    const out: Frac[] = [];
    const i = runStart(s, 3);
    if (i < 0) return out;
    const d0 = sub(s[i + 1]!, s[i]!);
    const d1 = sub(s[i + 2]!, s[i + 1]!);
    const r = div(d1, d0);
    if (!r) return out;
    if (b >= 2 && s[b - 1] && s[b - 2]) push(out, add(s[b - 1]!, mul(sub(s[b - 1]!, s[b - 2]!), r)));
    if (b + 2 < s.length && s[b + 1] && s[b + 2]) {
      const dn = div(sub(s[b + 2]!, s[b + 1]!), r);
      if (dn) push(out, sub(s[b + 1]!, dn));
    }
    return out;
  },
};

const ratioArith: Family = {
  id: 'ratioArith',
  name: 'ตัวคูณเพิ่มคงที่',
  params: 3,
  fits: (s) => {
    const r = ratios(s);
    return !!r && isArith(r) && !allEq(r);
  },
  candidates: (s, b) => {
    const out: Frac[] = [];
    // known ratios r_i = s[i+1]/s[i]
    const rs: Slots = [];
    for (let i = 0; i + 1 < s.length; i++) {
      const a = s[i];
      const c = s[i + 1];
      rs.push(a && c ? div(c, a) : null);
    }
    const k = known(rs);
    if (k.length < 2) return out;
    if (b >= 1 && s[b - 1]) {
      const r = lagrange(k.slice(0, 2), b - 1);
      if (r) push(out, mul(s[b - 1]!, r));
    }
    if (b + 1 < s.length && s[b + 1]) {
      const r = lagrange(k.slice(0, 2), b);
      if (r) push(out, div(s[b + 1]!, r));
    }
    return out;
  },
};

function fibK(s: Frac[]): Frac | null {
  if (s.length < 3) return null;
  return sub(sub(s[2]!, s[1]!), s[0]!);
}

const fib: Family = {
  id: 'fib',
  name: 'บวกสองตัวก่อนหน้า',
  params: 2,
  fits: (s) => s.every((x, i) => i < 2 || eq(x, add(s[i - 1]!, s[i - 2]!))),
  candidates: (s, b) => fibCandidates(s, b, int(0)),
};

function fibCandidates(s: Slots, b: number, k: Frac): Frac[] {
  const out: Frac[] = [];
  if (b >= 2 && s[b - 1] && s[b - 2]) push(out, add(add(s[b - 1]!, s[b - 2]!), k));
  if (b >= 1 && b + 1 < s.length && s[b - 1] && s[b + 1]) push(out, sub(sub(s[b + 1]!, s[b - 1]!), k));
  if (b + 2 < s.length && s[b + 1] && s[b + 2]) push(out, sub(sub(s[b + 2]!, s[b + 1]!), k));
  return out;
}

const fibk: Family = {
  id: 'fibk',
  name: 'บวกสองตัวก่อนหน้าแล้วบวกค่าคงที่',
  params: 3,
  fits: (s) => {
    const k = fibK(s);
    return !!k && s.every((x, i) => i < 2 || eq(x, add(add(s[i - 1]!, s[i - 2]!), k)));
  },
  candidates: (s, b) => {
    const i = runStart(s, 3);
    if (i < 0) return [];
    const k = sub(sub(s[i + 2]!, s[i + 1]!), s[i]!);
    return fibCandidates(s, b, k);
  },
};

const linrec: Family = {
  id: 'linrec',
  name: 'คูณแล้วบวกคงที่ (p·x + q)',
  params: 3,
  fits: (s) => {
    if (s.length < 3) return true;
    const d0 = sub(s[1]!, s[0]!);
    if (isZero(d0)) return s.every((x) => eq(x, s[0]!));
    const p = div(sub(s[2]!, s[1]!), d0);
    if (!p) return false;
    const q = sub(s[1]!, mul(p, s[0]!));
    return s.every((x, i) => i < 1 || eq(x, add(mul(p, s[i - 1]!), q)));
  },
  candidates: (s, b) => {
    const out: Frac[] = [];
    const i = runStart(s, 3);
    if (i < 0) return out;
    const d0 = sub(s[i + 1]!, s[i]!);
    const p = isZero(d0) ? null : div(sub(s[i + 2]!, s[i + 1]!), d0);
    if (!p || !sane(p)) return out;
    const q = sub(s[i + 1]!, mul(p, s[i]!));
    if (b >= 1 && s[b - 1]) push(out, add(mul(p, s[b - 1]!), q));
    if (b + 1 < s.length && s[b + 1]) push(out, div(sub(s[b + 1]!, q), p));
    return out;
  },
};

type Op = { kind: 'add' | 'mul'; v: Frac };
function opOf(a: Frac, c: Frac, kind: 'add' | 'mul'): Op | null {
  if (kind === 'add') return { kind, v: sub(c, a) };
  const r = div(c, a);
  return r ? { kind, v: r } : null;
}
const applyOp = (x: Frac, o: Op): Frac => (o.kind === 'add' ? add(x, o.v) : mul(x, o.v));
const undoOp = (x: Frac, o: Op): Frac | null => (o.kind === 'add' ? sub(x, o.v) : div(x, o.v));

const alt: Family = {
  id: 'alt',
  name: 'สลับการดำเนินการสองแบบ',
  params: 3,
  spare: (L, b) => {
    // known (i, i+1) pairs per phase; the blank's own step needs one to spare
    const pairs = [0, 1].map((ph) => {
      let n = 0;
      for (let i = ph; i + 1 < L; i += 2) if (i !== b && i + 1 !== b) n++;
      return n;
    });
    const near = [b - 1, b].filter((i) => i >= 0 && i + 1 < L).map((i) => pairs[i % 2]!);
    if (pairs.some((n) => n < 1) || !near.some((n) => n >= 2)) return 0;
    return pairs[0]! - 1 + pairs[1]! - 1;
  },
  fits: (s) => {
    for (const ph of [0, 1]) {
      const pairs: [Frac, Frac][] = [];
      for (let i = ph; i + 1 < s.length; i += 2) pairs.push([s[i]!, s[i + 1]!]);
      if (pairs.length < 1) continue;
      const okAdd = allEq(pairs.map(([a, c]) => sub(c, a)));
      const rs = pairs.map(([a, c]) => div(c, a));
      const okMul = rs.every((r) => r) && allEq(rs as Frac[]);
      if (!okAdd && !okMul) return false;
    }
    return true;
  },
  candidates: (s, b) => {
    const out: Frac[] = [];
    // op for a phase, from a known pair of that phase
    const opsFor = (ph: number): Op[] => {
      for (let i = ph; i + 1 < s.length; i += 2) {
        const a = s[i];
        const c = s[i + 1];
        if (!a || !c) continue;
        const ops: Op[] = [];
        for (const kind of ['add', 'mul'] as const) {
          const o = opOf(a, c, kind);
          if (o && sane(o.v)) ops.push(o);
        }
        return ops;
      }
      return [];
    };
    if (b >= 1 && s[b - 1]) for (const o of opsFor((b - 1) % 2)) push(out, applyOp(s[b - 1]!, o));
    if (b + 1 < s.length && s[b + 1]) for (const o of opsFor(b % 2)) push(out, undoOp(s[b + 1]!, o));
    return out;
  },
};

const lanes2: Family = {
  id: 'lanes2',
  name: 'สองชุดสลับกัน',
  params: 4,
  spare: (L, b) => {
    const size = (l: number) => Math.ceil((L - l) / 2);
    const knownIn = (l: number) => size(l) - (b >= 0 && b % 2 === l ? 1 : 0);
    const own = b >= 0 ? knownIn(b % 2) : Math.min(knownIn(0), knownIn(1));
    if (own < 3) return 0;
    return knownIn(0) - 2 + knownIn(1) - 2;
  },
  fits: (s) => laneOk(lane(s, 2, 0)) && laneOk(lane(s, 2, 1)),
  candidates: (s, b) => {
    const l = b % 2;
    const vals: Slots = [];
    for (let i = l; i < s.length; i += 2) vals.push(s[i]!);
    return laneCandidates(vals, (b - l) / 2);
  },
};

function offsetFamily(id: string, name: string, base: (n: number) => number | null, range: [number, number]): Family {
  const fitsAt = (s: Frac[], n0: number): boolean => {
    const b0 = base(n0);
    if (b0 === null) return false;
    const c = sub(s[0]!, int(b0));
    return s.every((x, i) => {
      const v = base(n0 + i);
      return v !== null && eq(x, add(int(v), c));
    });
  };
  return {
    id,
    name,
    params: 2,
    fits: (s) => {
      for (let n0 = range[0]; n0 <= range[1]; n0++) if (fitsAt(s, n0)) return true;
      return false;
    },
    candidates: (s, b) => {
      const out: Frac[] = [];
      const k = known(s);
      for (let n0 = range[0]; n0 <= range[1]; n0++) {
        const [i0, v0] = k[0]!;
        const bi = base(n0 + i0);
        const bb = base(n0 + b);
        if (bi === null || bb === null) continue;
        const c = sub(v0, int(bi));
        const ok = k.every(([i, v]) => {
          const bv = base(n0 + i);
          return bv !== null && eq(v, add(int(bv), c));
        });
        if (ok) push(out, add(int(bb), c));
      }
      return out;
    },
  };
}

const cube = offsetFamily('cube', 'กำลังสาม + ค่าคงที่', (n) => n * n * n, [-6, 25]);
const prime = offsetFamily('prime', 'จำนวนเฉพาะ + ค่าคงที่', (n) => (n >= 0 && n < PRIMES.length ? PRIMES[n]! : null), [0, 40]);

const fracLanes: Family = {
  id: 'fracLanes',
  name: 'ตัวเศษและตัวส่วนแยกกัน',
  params: 2,
  fits: (s) => {
    if (s.every(isInt)) return false; // the same as arith / geo on integers
    return laneOk(s.map((x) => int(x.n))) && laneOk(s.map((x) => int(x.d)));
  },
  candidates: (s, b) => {
    const out: Frac[] = [];
    const nums = laneCandidates(s.map((x) => (x ? int(x.n) : null)), b);
    const dens = laneCandidates(s.map((x) => (x ? int(x.d) : null)), b);
    for (const n of nums) for (const d of dens) if (isInt(n) && isInt(d) && d.n !== 0) push(out, frac(n.n, d.n));
    return out;
  },
};

export const FAMILIES: Family[] = [
  arith,
  geo,
  poly2,
  poly3,
  gapsGeo,
  ratioArith,
  fib,
  fibk,
  linrec,
  alt,
  lanes2,
  cube,
  prime,
  fracLanes,
];

/** Spare shown terms for rule `f` on a series of length L with the blank at b (−1: none). */
export function spareOf(f: Family, L: number, b: number): number {
  return f.spare ? f.spare(L, b) : L - (b >= 0 ? 1 : 0) - f.params;
}

/** Families the complete series follows, with at least `spare` shown terms to spare. */
export function fittingFamilies(full: Frac[], b: number, spare = 1): Family[] {
  return FAMILIES.filter((f) => spareOf(f, full.length, b) >= spare && f.fits(full));
}

/** Every value any library family could put in the blank (unverified pool). */
export function candidatePool(terms: Frac[], b: number): Frac[] {
  const slots: Slots = terms.map((t, i) => (i === b ? null : t));
  const seen = new Map<string, Frac>();
  for (const f of FAMILIES) {
    for (const v of f.candidates(slots, b)) if (sane(v) && !seen.has(key(v))) seen.set(key(v), v);
  }
  return [...seen.values()];
}

export type Rival = { value: Frac; family: string };

/**
 * Values other than the answer that a credible library rule accepts for the
 * blank. Empty means the item has one answer under every rule in the library.
 */
export function rivals(terms: Frac[], b: number): Rival[] {
  const answer = terms[b]!;
  const out: Rival[] = [];
  for (const v of candidatePool(terms, b)) {
    if (eq(v, answer)) continue;
    const fam = acceptedBy(terms, b, v);
    if (fam) out.push({ value: v, family: fam.id });
  }
  return out;
}

/** The first credible library rule that accepts `v` in the blank, if any. */
export function acceptedBy(terms: Frac[], b: number, v: Frac): Family | null {
  const full = terms.slice();
  full[b] = v;
  return fittingFamilies(full, b)[0] ?? null;
}
