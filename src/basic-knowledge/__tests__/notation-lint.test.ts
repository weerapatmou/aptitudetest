import { beforeAll, describe, expect, it } from 'vitest';
import { COURSES } from '../content';
import type { ExamSet, Lesson } from '../types';

// House rules for formula notation in the lesson text (see ../math.tsx for how
// it is typeset). A failure lists the offending formulas: fix the content, or,
// for a new descriptive subscript, add it to SUBSCRIPTS after checking it.

/** Multi-letter subscripts in use. A new one must be checked by hand: is it a label (v_av) or a glued product (k_BT)? */
const SUBSCRIPTS = new Set(
  (
    'av avg out in eq air atm max min rms total net new old beat wind cm cg PO AB BA AC water sat gauge load abs He Hg oil ground dew mech rel ' +
    'friction sub lens medium line gas model real final initial cut field brake effort cr top tank over liquid ice boat rebound drop sound ' +
    'delivered push balloon fluid power pump static rod tape container Ar Cu Al terminal up down planet Earth other tight slack near far ' +
    'person platform before after aircraft bottom current absolute atmospheric submerged payload object wood outlet manometer hole fuel can ' +
    'available fridge armature clockwise counterclockwise exhaust next orbit photon violet red glass ISA Carnot cold group left right coil ' +
    'mol new old steam hot ext int app true ind gen eff th ac dc pk pp ab bc fi ex ref obj img inc tr ' +
    'o1 o2 i1 i2 NE T,max top,min net,up'
  ).split(/\s+/),
);

const strings: string[] = [];
const formulas: string[] = [];
function walk(v: unknown) {
  if (typeof v === 'string') strings.push(v);
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (o.kind === 'formula' && typeof o.expr === 'string') {
      formulas.push(...o.expr.split(/\n|\s{2,}/));
      for (const x of (o.vars as { sym: string }[] | undefined) ?? []) formulas.push(x.sym);
    }
    Object.values(o).forEach(walk);
  }
}

beforeAll(async () => {
  for (const c of Object.values(COURSES)) {
    for (const s of c.subjects) walk((await s.loadAll()) as Lesson[]);
    walk(c.exams as ExamSet[]);
  }
  for (const s of strings) for (const m of s.matchAll(/`([^`]+)`/g)) formulas.push(m[1]!);
});

const offenders = (re: RegExp, pool = formulas) => [...new Set(pool.filter((f) => re.test(f)))].slice(0, 40);

describe('formula notation', () => {
  it('collects the formulas', () => {
    expect(formulas.length).toBeGreaterThan(5000);
  });

  it('every multi-letter subscript is a checked label, not a glued product (k_B T, not k_BT)', () => {
    const bad = new Map<string, string>();
    for (const f of [...formulas, ...strings])
      for (const m of f.matchAll(/(?<![A-Za-z0-9_])[A-Za-z\u0391-\u03C9]_([A-Za-z0-9]{2,}(?:,[A-Za-z0-9]+)*)/g))
        if (!SUBSCRIPTS.has(m[1]!) && !/^[0-9]+$/.test(m[1]!) && !bad.has(m[1]!)) bad.set(m[1]!, f.slice(0, 80));
    expect([...bad].map(([k, f]) => `${k}: ${f}`)).toEqual([]);
  });

  it('subscripts are marked with _ (μ_k, θ_c), not run together (μk, θc)', () => {
    // "2.20 μs" after a number is microseconds, not μ_s.
    expect(offenders(/(?<![A-Za-z\u0391-\u03C9]|\d )(μ[ks]|θ[cirtB])(?![A-Za-z\u0391-\u03C9])/)).toEqual([]);
  });

  it('a constant’s zero subscript is a real subscript (μ₀, ε₀), not an ASCII digit', () => {
    expect(offenders(/[με]0(?![0-9.,])/)).toEqual([]);
  });

  it('"max" in a formula is a subscript (F_max), never a bare word that reads as m·a·x', () => {
    expect(offenders(/(?<![_A-Za-z,])max(?![A-Za-z])/)).toEqual([]);
  });

  it('minus in a formula is − (U+2212), not a hyphen', () => {
    expect(offenders(/[\w)²³] - [\w(√]/)).toEqual([]);
  });

  it('an exponent uses the minus sign and brackets a fraction: 2^(−m), x^(1/2), not 2^-m or x^1/2', () => {
    expect(offenders(/\^-|\^[0-9]+\/[0-9]/, [...formulas, ...strings])).toEqual([]);
  });
});
