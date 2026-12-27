// Rule-family builders. Each builds one series (one extra term past the end,
// so "one step too far" can be offered as a trap), the Thai rule line, the
// worked-steps annotation, and the near-rule traps for a blank at index b.
//
// A builder returns null when its random parameters leave the level's range;
// the caller retries with a derived seed.

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import type { LevelSpec } from '../difficulty';
import type { Annot, RuleKind, TrapKind } from '../types';
import { add, div, eq, fmt, frac, gcd, int, isInt, mul, signed, sub, type Frac } from './frac';
import { PRIMES } from './solver';

export type TrapCand = { value: Frac | null; trap: TrapKind; why: string };

export type Built = {
  kind: RuleKind;
  sub: string;
  /** Length L + 1: the series plus the term after it. */
  terms: Frac[];
  rule: string;
  annot: Annot;
  /** Solver family the series must follow (with ≥ 2 spare terms). */
  family: string;
  traps: (b: number) => TrapCand[];
};

export type Ctx = { rng: Rng; spec: LevelSpec; level: Pro1Level; L: number };

const ri = (rng: Rng, lo: number, hi: number) => rng.int(lo, hi + 1);
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const nz = (rng: Rng, lo: number, hi: number) => {
  const v = ri(rng, lo, hi);
  return v === 0 ? hi : v;
};

/** "×2", "÷3", "×1.5". */
export function mulLabel(m: Frac): string {
  if (m.n === 1 && m.d > 1) return `÷${m.d}`;
  if (m.n === -1 && m.d > 1) return `÷(−${m.d})`;
  if (m.d === 2 && m.n === 3) return '×1.5';
  if (m.n < 0) return `×(${fmt(m)})`;
  return `×${fmt(m)}`;
}

// ---------- generic traps (from the shown terms) ----------

function keptDiff(t: Frac[], b: number, why: (d: Frac) => string, trap: TrapKind = 'kept-step'): TrapCand | null {
  if (b < 2) return null;
  const d = sub(t[b - 1]!, t[b - 2]!);
  return { value: add(t[b - 1]!, d), trap, why: why(d) };
}

function keptRatio(t: Frac[], b: number, why: (r: Frac) => string, trap: TrapKind = 'wrong-op'): TrapCand | null {
  if (b < 2) return null;
  const r = div(t[b - 1]!, t[b - 2]!);
  if (!r) return null;
  return { value: mul(t[b - 1]!, r), trap, why: why(r) };
}

function skip(t: Frac[], b: number, L: number): TrapCand | null {
  if (b !== L - 1) return null;
  return { value: t[L]!, trap: 'over-step', why: `เลยไปหนึ่งขั้น — ${fmt(t[L]!)} คือตัวที่มาหลังคำตอบ` };
}

/**
 * Near-rule readings any series invites, used after the family's own traps:
 * the last difference kept, the last ratio kept, and the next term of the
 * series the other way round.
 */
export function genericTraps(t: Frac[], b: number): TrapCand[] {
  return compact([
    keptDiff(t, b, (d) => `ใช้ผลต่างล่าสุด (${signed(d)}) ซ้ำ — แต่ชุดนี้ไม่ได้บวกคงที่`),
    keptRatio(t, b, (r) => `คูณด้วยอัตราส่วนล่าสุด (${mulLabel(r)}) — แต่ชุดนี้ไม่ได้คูณคงที่`),
    b >= 3
      ? (() => {
          // second difference kept (quadratic reading)
          const d1 = sub(t[b - 1]!, t[b - 2]!);
          const d0 = sub(t[b - 2]!, t[b - 3]!);
          const dn = add(d1, sub(d1, d0));
          return { value: add(t[b - 1]!, dn), trap: 'second-slip' as const, why: `คิดว่าผลต่างเปลี่ยนคงที่ (${signed(sub(d1, d0))}) ได้ผลต่าง ${signed(dn)} — แต่กฎของชุดนี้ไม่ใช่แบบนั้น` };
        })()
      : null,
  ]);
}

const compact = (xs: (TrapCand | null)[]): TrapCand[] => xs.filter((x): x is TrapCand => !!x && !!x.value);

// ---------- arithmetic ----------

function arith({ rng, spec, level, L }: Ctx): Built | null {
  let d = ri(rng, level === 'easy' ? 2 : 3, spec.step);
  const down = spec.negative && rng.bool(0.3);
  let a0: number;
  if (down) {
    d = -d;
    const lo = spec.negativeTerms ? -20 : -d * L + 1;
    a0 = ri(rng, lo, lo + (level === 'hard' ? 200 : 60));
  } else {
    a0 = ri(rng, spec.negativeTerms ? -40 : 1, level === 'easy' ? 20 : level === 'normal' ? 90 : 300);
  }
  const terms = range(L + 1).map((i) => int(a0 + i * d));
  const D = int(d);
  return {
    kind: 'arith',
    sub: down ? 'down' : 'up',
    terms,
    family: 'arith',
    rule: d > 0 ? `บวกเพิ่มทีละ ${d} ทุกตัว (ผลต่างคงที่)` : `ลบทีละ ${-d} ทุกตัว (ผลต่างคงที่)`,
    annot: { steps: range(L - 1).map(() => signed(D)) },
    traps: (b) =>
      compact([
        skip(terms, b, L),
        keptRatio(terms, b, (r) => `คูณด้วยอัตราส่วนล่าสุด (${mulLabel(r)}) — แต่ชุดนี้บวกคงที่ ${signed(D)}`),
        {
          value: add(terms[b - 1]!, int(d + (d > 0 ? 1 : -1))),
          trap: 'second-slip',
          why: `คิดว่าผลต่างค่อยๆ เพิ่ม (${signed(int(d + (d > 0 ? 1 : -1)))}) — ผลต่างคงที่ ${signed(D)} ทุกช่อง`,
        },
        {
          value: add(terms[b - 1]!, int(2 * d)),
          trap: 'over-step',
          why: `บวกผลต่างสองเท่า (${signed(int(2 * d))}) — ต้อง ${signed(D)} ครั้งเดียว`,
        },
      ]),
  };
}

// ---------- geometric ----------

function geo({ rng, spec, level, L }: Ctx): Built | null {
  const g = rng.pick(spec.geo);
  const shown = L; // terms 0..L-1 must be integers; term L may not be
  let m: Frac;
  let a0: number;
  let sign = 1;
  if (g === 1.5) {
    m = frac(3, 2);
    a0 = 2 ** (shown - 1) * ri(rng, 1, level === 'hard' ? 3 : 1);
  } else if (g < 0) {
    const k = -g;
    m = frac(1, k);
    a0 = k ** (shown - 1) * ri(rng, 1, level === 'easy' ? 2 : 4);
  } else {
    m = int(g);
    a0 = ri(rng, 1, level === 'easy' ? 4 : level === 'normal' ? 8 : 12);
    if (spec.negativeTerms && rng.bool(0.15)) sign = -1;
  }
  let v = int(a0 * sign);
  const terms: Frac[] = [];
  for (let i = 0; i <= L; i++) {
    terms.push(v);
    v = mul(v, m);
  }
  if (!terms.slice(0, L).every(isInt)) return null;
  const word = m.n === 1 ? `หารด้วย ${m.d}` : g === 1.5 ? 'คูณ 1.5 (บวกครึ่งหนึ่งของตัวเอง)' : `คูณ ${fmt(m)}`;
  return {
    kind: 'geo',
    sub: g === 1.5 ? 'x1.5' : g < 0 ? 'div' : 'mul',
    terms,
    family: 'geo',
    rule: `${word} ทุกตัว (อัตราส่วนคงที่ ${mulLabel(m)})`,
    annot: { steps: range(L - 1).map(() => mulLabel(m)) },
    traps: (b) => {
      const p = terms[b - 1]!;
      const out: (TrapCand | null)[] = [
        skip(terms, b, L),
        keptDiff(terms, b, (d) => `บวกผลต่างล่าสุด (${signed(d)}) — แต่ชุดนี้ ${mulLabel(m)} ทุกตัว`, 'wrong-op'),
      ];
      if (isInt(m) && m.n >= 2) {
        out.push({ value: mul(p, int(m.n + 1)), trap: 'wrong-op', why: `คูณ ${m.n + 1} แทน ${m.n}` });
        if (m.n >= 3) out.push({ value: mul(p, int(m.n - 1)), trap: 'wrong-op', why: `คูณ ${m.n - 1} แทน ${m.n}` });
        out.push({ value: add(p, int(m.n)), trap: 'wrong-op', why: `บวก ${m.n} แทนการคูณ ${m.n}` });
      } else if (m.n === 1) {
        out.push({ value: div(p, int(m.d + 1)), trap: 'wrong-op', why: `หาร ${m.d + 1} แทน ${m.d}` });
        if (m.d >= 3) out.push({ value: div(p, int(m.d - 1)), trap: 'wrong-op', why: `หาร ${m.d - 1} แทน ${m.d}` });
        out.push({ value: sub(p, int(m.d)), trap: 'wrong-op', why: `ลบ ${m.d} แทนการหาร ${m.d}` });
      } else {
        out.push({ value: mul(p, int(2)), trap: 'wrong-op', why: 'คูณ 2 แทน 1.5' });
        out.push({ value: add(p, div(p, int(3))!), trap: 'wrong-op', why: 'บวกหนึ่งในสามแทนครึ่งหนึ่ง (×4/3 แทน ×1.5)' });
      }
      return compact(out);
    },
  };
}

// ---------- second-order differences ----------

function second({ rng, spec, level, L }: Ctx): Built | null {
  const e = level === 'easy' ? ri(rng, 1, 3) : level === 'normal' ? nz(rng, -3, 5) : nz(rng, -8, 8);
  const d0 = level === 'easy' ? ri(rng, 1, 6) : level === 'normal' ? ri(rng, 1, 12) : ri(rng, -12, 15);
  if (!spec.negative && e < 0) return null;
  const a0 = ri(rng, spec.negativeTerms ? -30 : 1, level === 'hard' ? 400 : level === 'normal' ? 60 : 20);
  const ds = range(L).map((i) => d0 + i * e);
  if (level !== 'hard' && ds.some((d) => d <= 0)) return null; // gaps keep their sign below Hard
  if (ds.slice(0, L - 1).some((d) => d === 0)) return null;
  const terms: Frac[] = [int(a0)];
  for (let i = 0; i < L; i++) terms.push(int(terms[i]!.n + ds[i]!));
  const E = int(e);
  return {
    kind: 'second',
    sub: e > 0 ? 'grow' : 'shrink',
    terms,
    family: 'poly2',
    rule: `ผลต่าง${e > 0 ? 'เพิ่ม' : 'ลด'}ทีละ ${Math.abs(e)} (${ds
      .slice(0, 3)
      .map((d) => signed(int(d)))
      .join(', ')}, …)`,
    annot: { steps: ds.slice(0, L - 1).map((d) => signed(int(d))), second: range(L - 2).map(() => signed(E)) },
    traps: (b) => {
      const p = terms[b - 1]!;
      const dPrev = int(ds[b - 2]!);
      const dRight = int(ds[b - 1]!);
      return compact([
        skip(terms, b, L),
        { value: add(p, dPrev), trap: 'kept-step', why: `ใช้ผลต่างเดิม ${signed(dPrev)} ซ้ำ — ลืมว่าผลต่าง${e > 0 ? 'เพิ่ม' : 'ลด'}ทีละ ${Math.abs(e)}` },
        {
          value: add(p, add(dRight, E)),
          trap: 'second-slip',
          why: `เปลี่ยนผลต่างสองครั้ง (${signed(add(dRight, E))}) — ผลต่างที่ถูกคือ ${signed(dRight)}`,
        },
        { value: add(p, mul(dPrev, int(2))), trap: 'wrong-op', why: `คิดว่าผลต่างคูณ 2 (${signed(mul(dPrev, int(2)))})` },
        keptRatio(terms, b, (r) => `คูณด้วยอัตราส่วนล่าสุด (${mulLabel(r)}) — แต่กฎอยู่ที่ผลต่าง`),
      ]);
    },
  };
}

// ---------- two interleaved series ----------

type LaneRule = { start: number; step: number; mul: boolean };
const laneAt = (r: LaneRule, j: number) => (r.mul ? r.start * r.step ** j : r.start + j * r.step);
const laneStep = (r: LaneRule) => (r.mul ? mulLabel(int(r.step)) : signed(int(r.step)));
const laneWord = (r: LaneRule) => (r.mul ? `คูณ ${r.step}` : r.step > 0 ? `บวก ${r.step}` : `ลบ ${-r.step}`);

function interleave({ rng, spec, level }: Ctx): Built | null {
  const L = 7;
  const mk = (canMul: boolean): LaneRule => {
    if (canMul && level === 'hard' && rng.bool(0.4)) return { start: ri(rng, 1, 6), step: 2, mul: true };
    const step = nz(rng, spec.negative ? -spec.step : 2, spec.step);
    const lo = spec.negativeTerms ? -30 : Math.max(1, -step * 4 + 1);
    return { start: ri(rng, lo, lo + (level === 'hard' ? 400 : level === 'normal' ? 50 : 25)), step, mul: false };
  };
  const A = mk(true);
  const B = mk(!A.mul);
  if (!A.mul && !B.mul && A.step === B.step) return null;
  if (Math.abs(A.start - B.start) < 3) return null;
  if (level === 'easy' && (A.step < 0) === (B.step < 0) && rng.bool(0.5)) return null; // easy: lanes usually move apart
  const terms = range(L + 1).map((i) => int(i % 2 === 0 ? laneAt(A, i / 2) : laneAt(B, (i - 1) / 2)));
  const ruleOf = (i: number) => (i % 2 === 0 ? A : B);
  return {
    kind: 'interleave',
    sub: A.mul || B.mul ? 'mixed' : 'arith',
    terms,
    family: 'lanes2',
    rule: `สองชุดสลับกัน — ตัวที่ 1, 3, 5, … ${laneWord(A)} · ตัวที่ 2, 4, 6, … ${laneWord(B)}`,
    annot: { lanes: range(L - 2).map((i) => laneStep(ruleOf(i))) },
    traps: (b) => {
      const own = ruleOf(b);
      const other = ruleOf(b + 1);
      const pOwn = terms[b - 2]!;
      const step = (x: Frac, r: LaneRule) => (r.mul ? mul(x, int(r.step)) : add(x, int(r.step)));
      return compact([
        b === L - 1 ? { value: terms[L]!, trap: 'wrong-lane', why: `ต่ออีกชุดหนึ่ง — ${fmt(terms[L]!)} คือตัวถัดไปของชุด${(b + 1) % 2 === 0 ? 'คี่' : 'คู่'}` } : null,
        { value: step(pOwn, other), trap: 'wrong-lane', why: `ใช้ก้าวของอีกชุด (${laneStep(other)}) กับชุดนี้ — ชุดนี้ ${laneStep(own)}` },
        keptDiff(terms, b, (d) => `มองเป็นชุดเดียว ใช้ผลต่างล่าสุด ${signed(d)} — ไม่เห็นว่าเป็นสองชุดสลับกัน`, 'missed-alt'),
        { value: step(step(pOwn, own), own), trap: 'over-step', why: `ก้าวสองครั้งในชุดเดียวกัน (ข้ามไปหนึ่งตัวของชุด)` },
        { value: step(terms[b - 1]!, own), trap: 'missed-alt', why: `ใช้ ${laneStep(own)} กับตัวติดกัน (${fmt(terms[b - 1]!)}) — ต้องใช้กับตัวเว้นหนึ่ง (${fmt(pOwn)})` },
      ]);
    },
  };
}

// ---------- alternating operations ----------

type Op = { add: boolean; v: number };
const opApply = (x: Frac, o: Op) => (o.add ? add(x, int(o.v)) : mul(x, int(o.v)));
const opLabel = (o: Op) => (o.add ? signed(int(o.v)) : `×${o.v}`);

function altops({ rng, spec, level, L }: Ctx): Built | null {
  const mulV = level === 'easy' ? 2 : rng.pick([2, 2, 3]);
  let addV = level === 'easy' ? ri(rng, 1, 5) : ri(rng, 1, level === 'hard' ? 19 : 9);
  if (spec.negative && level !== 'easy' && rng.bool(0.35)) addV = -addV;
  const mulFirst = level !== 'easy' && rng.bool(0.5);
  const o0: Op = mulFirst ? { add: false, v: mulV } : { add: true, v: addV };
  const o1: Op = mulFirst ? { add: true, v: addV } : { add: false, v: mulV };
  const a0 = ri(rng, spec.negativeTerms ? -5 : 1, level === 'hard' ? 30 : 6);
  const opAt = (i: number) => (i % 2 === 0 ? o0 : o1);
  const terms: Frac[] = [int(a0)];
  for (let i = 0; i < L; i++) terms.push(opApply(terms[i]!, opAt(i)));
  // Lanes must not stall (e.g. ×2 then −a back to the start) or turn trivial.
  if (new Set(terms.map((t) => t.n)).size < terms.length) return null;
  return {
    kind: 'altops',
    sub: mulFirst ? 'mul-add' : 'add-mul',
    terms,
    family: 'alt',
    rule: `สลับกันสองขั้น: ${opLabel(o0)} แล้ว ${opLabel(o1)} แล้ว ${opLabel(o0)} …`,
    annot: { steps: range(L - 1).map((i) => opLabel(opAt(i))), stepTone: range(L - 1).map((i) => (i % 2) as 0 | 1) },
    traps: (b) => {
      const p = terms[b - 1]!;
      const right = opAt(b - 1);
      const wrong = opAt(b);
      return compact([
        skip(terms, b, L),
        { value: opApply(p, wrong), trap: 'missed-alt', why: `สลับผิดจังหวะ — ขั้นนี้ต้อง ${opLabel(right)} ไม่ใช่ ${opLabel(wrong)}` },
        { value: opApply(opApply(p, wrong), right), trap: 'missed-alt', why: `ทำสองขั้นกลับลำดับ (${opLabel(wrong)} แล้ว ${opLabel(right)})` },
        keptDiff(terms, b, (d) => `มองเป็นผลต่างคงที่ ${signed(d)} — ไม่เห็นว่าสลับสองการดำเนินการ`, 'missed-alt'),
        right.add
          ? null
          : { value: add(p, int(right.v)), trap: 'wrong-op', why: `บวก ${right.v} แทนการคูณ ${right.v}` },
      ]);
    },
  };
}

// ---------- squares / cubes / primes with an offset ----------

function power({ rng, spec, level, L }: Ctx): Built | null {
  const sub0 = rng.pick(spec.power);
  const c = level === 'easy' ? rng.pick([0, 0, 1]) : level === 'normal' ? ri(rng, -3, 5) : ri(rng, -10, 10);
  let base: (n: number) => number;
  let n0: number;
  let note: (n: number) => string;
  let name: string;
  if (sub0 === 'sq') {
    n0 = level === 'easy' ? ri(rng, 1, 5) : level === 'normal' ? ri(rng, 1, 9) : ri(rng, 3, 14);
    base = (n) => n * n;
    note = (n) => `${n}²`;
    name = `กำลังสองของ ${n0}, ${n0 + 1}, ${n0 + 2}, …`;
  } else if (sub0 === 'cube') {
    n0 = ri(rng, 1, 4);
    base = (n) => n * n * n;
    note = (n) => `${n}³`;
    name = `กำลังสามของ ${n0}, ${n0 + 1}, ${n0 + 2}, …`;
  } else {
    n0 = ri(rng, 0, level === 'hard' ? 8 : 4);
    base = (n) => PRIMES[n]!;
    note = (n) => `${PRIMES[n]}`;
    name = `จำนวนเฉพาะเรียงกัน (${PRIMES[n0]}, ${PRIMES[n0 + 1]}, ${PRIMES[n0 + 2]}, …)`;
  }
  const terms = range(L + 1).map((i) => int(base(n0 + i) + c));
  const cTxt = c === 0 ? '' : c > 0 ? ` แล้วบวก ${c}` : ` แล้วลบ ${-c}`;
  const noteTxt = (n: number) => (c === 0 ? (sub0 === 'prime' ? '' : note(n)) : `${note(n)}${c > 0 ? '+' : '−'}${Math.abs(c)}`);
  return {
    kind: 'power',
    sub: sub0,
    terms,
    family: sub0 === 'sq' ? 'poly2' : sub0,
    rule: `${name}${cTxt}`,
    annot: {
      notes: range(L).map((i) => noteTxt(n0 + i)),
      steps: sub0 === 'sq' ? range(L - 1).map((i) => signed(sub(terms[i + 1]!, terms[i]!))) : undefined,
    },
    traps: (b) => {
      const n = n0 + b;
      const out: (TrapCand | null)[] = [skip(terms, b, L)];
      if (c !== 0) {
        out.push({ value: int(base(n)), trap: 'offset', why: `ลืม${c > 0 ? 'บวก' : 'ลบ'} ${Math.abs(c)} — ${note(n)} = ${base(n)}` });
        out.push({ value: int(base(n) - c), trap: 'offset', why: `${c > 0 ? 'ลบ' : 'บวก'} ${Math.abs(c)} แทน${c > 0 ? 'บวก' : 'ลบ'} (กลับเครื่องหมาย)` });
      }
      if (sub0 === 'sq') {
        out.push({ value: int(n * (n + 1) + c), trap: 'wrong-op', why: `ใช้ ${n}×${n + 1} แทน ${n}²` });
        out.push(keptDiff(terms, b, (d) => `ใช้ผลต่างเดิม ${signed(d)} ซ้ำ — ผลต่างของกำลังสองเพิ่มทีละ 2`));
      } else if (sub0 === 'cube') {
        out.push({ value: int(n * n + c), trap: 'wrong-op', why: `ใช้ ${n}² แทน ${n}³` });
        if (b >= 3) {
          const d1 = sub(terms[b - 1]!, terms[b - 2]!);
          const d0 = sub(terms[b - 2]!, terms[b - 3]!);
          const v = add(terms[b - 1]!, add(d1, sub(d1, d0)));
          out.push({ value: v, trap: 'second-slip', why: 'คิดว่าผลต่างเพิ่มคงที่ (ผลต่างชั้นที่สอง) — แต่นี่คือกำลังสาม' });
        }
      } else {
        // the odd non-prime a hurried solver takes for a prime
        const prev = PRIMES[n - 1] ?? 1;
        for (let q = prev + 2; q < PRIMES[n + 1]!; q += 2) {
          if (PRIMES.includes(q) || q < 9) continue;
          const f = PRIMES.find((p) => q % p === 0)!;
          out.push({ value: int(q + c), trap: 'wrong-op', why: `${q} ไม่ใช่จำนวนเฉพาะ (${f}×${q / f})` });
          break;
        }
        out.push({ value: int(prev + 2 + c), trap: 'kept-step', why: 'คิดว่าเป็นจำนวนคี่ถัดไป (+2)' });
        out.push(keptDiff(terms, b, (d) => `ใช้ผลต่างเดิม ${signed(d)} ซ้ำ — ระยะห่างของจำนวนเฉพาะไม่คงที่`));
      }
      return compact(out);
    },
  };
}

// ---------- sum of the previous two ----------

function fib({ rng, level, L }: Ctx): Built | null {
  const top = level === 'easy' ? 5 : level === 'normal' ? 9 : 30;
  const s0 = ri(rng, 1, top);
  const s1 = ri(rng, 1, top);
  const terms: Frac[] = [int(s0), int(s1)];
  for (let i = 2; i <= L; i++) terms.push(add(terms[i - 1]!, terms[i - 2]!));
  return {
    kind: 'fib',
    sub: 'sum2',
    terms,
    family: 'fib',
    rule: 'แต่ละตัว = ผลบวกของสองตัวก่อนหน้า',
    annot: { notes: range(L).map((i) => (i < 2 ? '' : `${fmt(terms[i - 2]!)}+${fmt(terms[i - 1]!)}`)) },
    traps: (b) => {
      const p = terms[b - 1]!;
      return compact([
        skip(terms, b, L),
        keptDiff(terms, b, (d) => `บวกผลต่างล่าสุด ${signed(d)} — กฎคือบวกสองตัวก่อนหน้า`),
        { value: mul(p, int(2)), trap: 'wrong-op', why: `คูณ 2 ตัวล่าสุด — ต้องบวก ${fmt(terms[b - 2]!)} ไม่ใช่ ${fmt(p)}` },
        b >= 3
          ? { value: add(p, terms[b - 3]!), trap: 'wrong-lane', why: `บวกผิดคู่ (${fmt(p)} + ${fmt(terms[b - 3]!)})` }
          : null,
        b >= 3
          ? { value: add(add(p, terms[b - 2]!), terms[b - 3]!), trap: 'over-step', why: 'บวกสามตัวก่อนหน้า — กฎใช้แค่สองตัว' }
          : null,
      ]);
    },
  };
}

// ---------- n × (n + 1) ----------

function product({ rng, level, L }: Ctx): Built | null {
  const n0 = level === 'hard' ? ri(rng, 2, 12) : ri(rng, 1, 6);
  const terms = range(L + 1).map((i) => int((n0 + i) * (n0 + i + 1)));
  return {
    kind: 'product',
    sub: 'n(n+1)',
    terms,
    family: 'poly2',
    rule: `จำนวนติดกันคูณกัน: ${n0}×${n0 + 1}, ${n0 + 1}×${n0 + 2}, ${n0 + 2}×${n0 + 3}, …`,
    annot: {
      notes: range(L).map((i) => `${n0 + i}×${n0 + i + 1}`),
      steps: range(L - 1).map((i) => signed(sub(terms[i + 1]!, terms[i]!))),
    },
    traps: (b) => {
      const n = n0 + b;
      return compact([
        skip(terms, b, L),
        { value: int(n * n), trap: 'wrong-op', why: `ใช้ ${n}² แทน ${n}×${n + 1}` },
        { value: int((n + 1) * (n + 1)), trap: 'wrong-op', why: `ใช้ ${n + 1}² แทน ${n}×${n + 1}` },
        { value: int(n * (n + 2)), trap: 'wrong-op', why: `ใช้ ${n}×${n + 2} — ตัวคูณต้องติดกัน` },
        keptDiff(terms, b, (d) => `ใช้ผลต่างเดิม ${signed(d)} ซ้ำ — ผลต่างเพิ่มทีละ 2`),
      ]);
    },
  };
}

// ---------- fractions ----------

function fraction({ rng, spec, level, L }: Ctx): Built | null {
  const sub0 = rng.pick(spec.fraction);
  if (sub0 === 'lanes') {
    const dn = level === 'easy' ? 1 : rng.pick([1, 1, 2]);
    const denMul = level === 'hard' && rng.bool(0.35);
    const dd = denMul ? 2 : level === 'easy' ? 1 : rng.pick([1, 1, 2, 3]);
    const n0 = level === 'easy' ? ri(rng, 1, 2) : ri(rng, 1, 4);
    const d0 = denMul ? 2 : n0 + ri(rng, 1, level === 'easy' ? 1 : 3);
    const N = (i: number) => n0 + i * dn;
    const Dn = (i: number) => (denMul ? d0 * 2 ** i : d0 + i * dd);
    for (let i = 0; i <= L; i++) if (gcd(N(i), Dn(i)) !== 1 || N(i) >= Dn(i)) return null;
    const terms = range(L + 1).map((i) => frac(N(i), Dn(i)));
    const dLab = denMul ? '×2' : signed(int(dd));
    return {
      kind: 'fraction',
      sub: 'lanes',
      terms,
      family: 'fracLanes',
      rule: `ตัวเศษ ${signed(int(dn))} · ตัวส่วน ${dLab} (ดูบนกับล่างแยกกัน)`,
      annot: { num: range(L - 1).map(() => signed(int(dn))), den: range(L - 1).map(() => dLab) },
      traps: (b) => {
        const out: (TrapCand | null)[] = [
          skip(terms, b, L),
          { value: frac(N(b), Dn(b - 1)), trap: 'frac-part', why: `เลื่อนแค่ตัวเศษ — ตัวส่วนต้องเป็น ${Dn(b)}` },
          { value: frac(N(b - 1), Dn(b)), trap: 'frac-part', why: `เลื่อนแค่ตัวส่วน — ตัวเศษต้องเป็น ${N(b)}` },
          { value: frac(Dn(b), N(b)), trap: 'frac-part', why: 'กลับเศษเป็นส่วน' },
          keptDiff(terms, b, (d) => `บวกผลต่างของค่า (${signed(d)}) — กฎอยู่ที่ตัวเศษกับตัวส่วนแยกกัน`, 'wrong-op'),
          { value: frac(N(b), Dn(b) + 1), trap: 'frac-part', why: `ตัวส่วนเพิ่มเกิน — ต้องเป็น ${Dn(b)}` },
        ];
        if (!denMul && dn !== dd) out.push({ value: frac(N(b - 1) + dd, Dn(b - 1) + dn), trap: 'frac-part', why: 'สลับก้าวของตัวเศษกับตัวส่วน' });
        // wrong step on one part (the other part right)
        for (const e of [-1, 1, 2]) {
          if (dn + e > 0)
            out.push({ value: frac(N(b - 1) + dn + e, Dn(b)), trap: 'frac-part', why: `ตัวเศษ ${signed(int(dn + e))} — ก้าวตัวเศษคือ ${signed(int(dn))}` });
          if (!denMul && dd + e > 0)
            out.push({ value: frac(N(b), Dn(b - 1) + dd + e), trap: 'frac-part', why: `ตัวส่วน ${signed(int(dd + e))} — ก้าวตัวส่วนคือ ${signed(int(dd))}` });
        }
        if (denMul) out.push({ value: frac(N(b), Dn(b - 1) + 2), trap: 'frac-part', why: 'ตัวส่วนบวก 2 แทนการคูณ 2' });
        return compact(out);
      },
    };
  }
  if (sub0 === 'halve') {
    const k = level === 'hard' && rng.bool(0.4) ? 3 : 2;
    const m = frac(1, k);
    // The last two shown terms are fractions, the answer too.
    const nInt = L - 3; // integer terms before the first fraction (index of value 1 when m0 = 1)
    const m0 = level === 'easy' ? 1 : rng.pick([1, 1, 3]);
    const a0 = m0 * k ** nInt;
    let v = int(a0);
    const terms: Frac[] = [];
    for (let i = 0; i <= L; i++) {
      terms.push(v);
      v = mul(v, m);
    }
    if (isInt(terms[L - 2]!)) return null;
    return {
      kind: 'fraction',
      sub: 'halve',
      terms,
      family: 'geo',
      rule: k === 2 ? 'หารด้วย 2 ทุกตัว (×½) — ต่ำกว่า 1 ก็เป็นเศษส่วน' : 'หารด้วย 3 ทุกตัว (×⅓) — ต่ำกว่า 1 ก็เป็นเศษส่วน',
      annot: { steps: range(L - 1).map(() => `÷${k}`) },
      traps: (b) => {
        const p = terms[b - 1]!;
        const out: (TrapCand | null)[] = [
          skip(terms, b, L),
          { value: div(p, int(k + 1)), trap: 'wrong-op', why: `หาร ${k + 1} แทน ${k}` },
          { value: div(p, int(k * k)), trap: 'over-step', why: `หาร ${k} สองครั้ง` },
        ];
        if (!isInt(p)) {
          out.push({ value: frac(p.n, p.d + 1), trap: 'frac-part', why: `บวกตัวส่วนทีละ 1 แทนการหาร ${k}` });
          out.push({ value: frac(p.n, p.d + k), trap: 'frac-part', why: `บวก ${k} ที่ตัวส่วนแทนการคูณตัวส่วนด้วย ${k}` });
        }
        return compact(out);
      },
    };
  }
  // fstep: arithmetic with a fractional step
  const den = rng.pick([2, 3, 4]);
  const num = den === 2 ? 1 : den === 3 ? rng.pick([1, 2]) : rng.pick([1, 3]);
  const step = frac(num, den);
  const a0 = frac(ri(rng, 1, 2 * den), den);
  const terms = range(L + 1).map((i) => add(a0, mul(step, int(i))));
  if (isInt(terms[L - 1]!)) return null;
  return {
    kind: 'fraction',
    sub: 'fstep',
    terms,
    family: 'arith',
    rule: `บวกทีละ ${fmt(step)} ทุกตัว (ผลต่างคงที่เป็นเศษส่วน)`,
    annot: { steps: range(L - 1).map(() => signed(step)) },
    traps: (b) => {
      const p = terms[b - 1]!;
      return compact([
        skip(terms, b, L),
        { value: frac(p.n + step.n, p.d + step.d), trap: 'frac-part', why: 'บวกเศษกับเศษ ส่วนกับส่วน — ต้องทำส่วนให้เท่ากันก่อน' },
        { value: add(p, frac(1, den + 1)), trap: 'wrong-op', why: `บวก 1/${den + 1} แทน ${fmt(step)}` },
        keptRatio(terms, b, (r) => `คูณด้วยอัตราส่วนล่าสุด (${mulLabel(r)}) — แต่ชุดนี้บวกคงที่`),
        { value: add(p, mul(step, int(2))), trap: 'over-step', why: `บวก ${fmt(mul(step, int(2)))} (สองก้าว)` },
      ]);
    },
  };
}

export const BUILDERS: Record<RuleKind, (c: Ctx) => Built | null> = {
  arith,
  geo,
  second,
  interleave,
  altops,
  power,
  fib,
  product,
  fraction,
};

/** Used by tests: does the value equal any of the terms? */
export const inTerms = (v: Frac, ts: Frac[]) => ts.some((t) => eq(t, v));
