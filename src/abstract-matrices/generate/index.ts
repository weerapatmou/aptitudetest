// Abstract-matrix generator (Carpenter et al. 1990 rule types; RAVEN-style
// attributes; I-RAVEN attribute-bisection distractors, Hu et al. 2021).
//
// Every item is built, then verified: for each attribute the full rule
// catalogue (rules.ts) must predict exactly one value for the missing cell,
// so exactly one of the six options satisfies every row rule. Failing items
// are rebuilt from a derived seed — never a silent fallback.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS } from '../difficulty';
import type { AttrKey, AttrPlay, Difficulty, Layout, MatrixItem, Panel, Rule, RuleKind } from '../types';
import { domainOf, domainValues, popcount, ringShift, type Domain } from './attributes';
import { COLUMN_KINDS, colsOf, explain, predict } from './rules';

const MAX_ATTEMPTS = 400;

// ── helpers ──────────────────────────────────────────────────────────────────

function wrap(v: number, d: Domain): number {
  if (d.kind === 'ordinal' && d.mod) return ((v % d.mod) + d.mod) % d.mod;
  return v;
}

function inDomain(v: number, d: Domain): boolean {
  return d.kind === 'ordinal' && (d.mod ? true : v >= d.min && v <= d.max);
}

function randomMask(rng: Rng, cells: number, minPop: number, maxPop: number): number {
  for (let t = 0; t < 200; t++) {
    const m = rng.int(1, 1 << cells);
    const p = popcount(m);
    if (p >= minPop && p <= maxPop) return m;
  }
  return 1;
}

function latin(values: [number, number, number], rng: Rng): number[] {
  const base = rng.shuffle(values.slice());
  const dir = rng.bool() ? 1 : 2; // cyclic shift left or right per row
  const out: number[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) out.push(base[(c + r * dir) % 3]!);
  return out;
}

// ── value grids per rule ─────────────────────────────────────────────────────

/** 9 values (row-major) for one attribute under `rule`, or null if infeasible. */
export function genValues(key: AttrKey, domain: Domain, kind: RuleKind, ruled: boolean, rng: Rng): { values: number[]; rule: Rule } | null {
  if (domain.kind === 'set') return genSet(domain, kind, ruled, rng);
  const span = domain.max - domain.min;
  const vals = domainValues(domain);

  if (!ruled) {
    const v = key === 'rotation' ? 0 : rng.pick(vals);
    return { values: Array(9).fill(v), rule: { kind: 'constant' } };
  }

  switch (kind) {
    case 'constant': {
      // Each row one value; the three row values form a progression so the columns do too.
      const es = [1, -1, 2, -2].filter((e) => domain.mod || Math.abs(e) * 2 <= span);
      const e = rng.pick(es);
      const starts = vals.filter((s) => inDomain(s + 2 * e, domain) || domain.mod);
      if (!starts.length) return null;
      const s = rng.pick(starts);
      const values: number[] = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) values.push(wrap(s + r * e, domain));
      return { values, rule: { kind } };
    }
    case 'progression': {
      const ds = [1, -1, 2, -2].filter((d) => domain.mod || Math.abs(d) * 2 <= span);
      const d = rng.bool(0.75) ? rng.pick(ds.filter((x) => Math.abs(x) === 1)) : rng.pick(ds);
      // Row offset e: columns then progress by e (0 = columns constant).
      const es = [0, 1, -1].filter((e) => domain.mod || Math.abs(2 * d) + Math.abs(2 * e) <= span);
      const e = es.length > 1 && rng.bool(0.7) ? rng.pick(es.filter((x) => x !== 0)) : rng.pick(es);
      const starts = vals.filter((s) => {
        if (domain.mod) return true;
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) if (!inDomain(s + r * e + c * d, domain)) return false;
        return true;
      });
      if (!starts.length) return null;
      const s = rng.pick(starts);
      const values: number[] = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) values.push(wrap(s + r * e + c * d, domain));
      return { values, rule: { kind, step: d } };
    }
    case 'distribute3': {
      if (vals.length < 3) return null;
      const three = rng.shuffle(vals.slice()).slice(0, 3) as [number, number, number];
      return { values: latin(three, rng), rule: { kind } };
    }
    case 'add':
    case 'sub': {
      const rows: number[][] = [];
      const seen = new Set<string>();
      for (let t = 0; t < 200 && rows.length < 3; t++) {
        const a = rng.int(domain.min, domain.max + 1);
        const b = rng.int(domain.min, domain.max + 1);
        const c = kind === 'add' ? a + b : a - b;
        if (!inDomain(c, domain)) continue;
        const k = `${a},${b}`;
        if (seen.has(k)) continue;
        seen.add(k);
        rows.push([a, b, c]);
      }
      if (rows.length < 3) return null;
      return { values: rows.flat(), rule: { kind } };
    }
    default:
      return null;
  }
}

function genSet(domain: Extract<Domain, { kind: 'set' }>, kind: RuleKind, ruled: boolean, rng: Rng): { values: number[]; rule: Rule } | null {
  const N = domain.cells;
  const L = domain.ring.length;
  if (!ruled) {
    const m = randomMask(rng, N, 2, N - 1);
    return { values: Array(9).fill(m), rule: { kind: 'constant' } };
  }
  switch (kind) {
    case 'constant': {
      const m0 = randomMask(rng, N, 1, N - 1);
      const j = rng.int(1, L);
      const rowsM = [0, 1, 2].map((r) => ringShift(m0, r * j, domain.ring));
      if (new Set(rowsM).size !== 3) return null;
      const values: number[] = [];
      for (const m of rowsM) values.push(m, m, m);
      return { values, rule: { kind } };
    }
    case 'progression': {
      const k = rng.pick(N === 4 ? [1, 3] : [1, 2, 7, 6]); // one/two steps clockwise or anticlockwise
      const m0 = randomMask(rng, N, 1, N === 4 ? 2 : 3);
      if (ringShift(m0, k, domain.ring) === m0) return null;
      const j = rng.bool(0.3) ? 0 : rng.int(1, L);
      const values: number[] = [];
      for (let r = 0; r < 3; r++) {
        const s = ringShift(m0, r * j, domain.ring);
        for (let c = 0; c < 3; c++) values.push(ringShift(s, c * k, domain.ring));
      }
      return { values, rule: { kind, step: k } };
    }
    case 'distribute3': {
      const set = new Set<number>();
      for (let t = 0; t < 50 && set.size < 3; t++) set.add(randomMask(rng, N, 1, N - 1));
      if (set.size < 3) return null;
      return { values: latin([...set] as [number, number, number], rng), rule: { kind } };
    }
    case 'union':
    case 'xor': {
      const rows: number[][] = [];
      for (let t = 0; t < 300 && rows.length < 3; t++) {
        const a = randomMask(rng, N, 1, N === 4 ? 2 : 4);
        const b = randomMask(rng, N, 1, N === 4 ? 2 : 4);
        if (a === b || (a & b) === a || (a & b) === b) continue; // both must contribute
        const c = kind === 'union' ? a | b : a ^ b;
        if (c === 0) continue;
        if (rows.length < 2 && (a & b) === 0) continue; // rows 1–2 must tell union from XOR
        if (rows.some((r) => r[0] === a && r[1] === b)) continue;
        rows.push([a, b, c]);
      }
      if (rows.length < 3) return null;
      return { values: rows.flat(), rule: { kind } };
    }
    default:
      return null;
  }
}

// ── layout + rule plan ───────────────────────────────────────────────────────

type Plan = { layout: Layout; plays: Array<{ key: AttrKey; kind: RuleKind; ruled: boolean }> };

function attrsOf(layout: Layout): AttrKey[] {
  if (layout.kind === 'center') return ['type', 'size', 'fill', 'rotation'];
  if (layout.kind === 'grid') return [layout.numPos, 'type', 'size', 'fill'];
  return ['outer', layout.numPos, 'type', 'fill'];
}

function makePlan(d: Difficulty, rng: Rng): Plan | null {
  const spec = LEVELS[d];
  const lk = rng.pick(spec.layouts);
  let layout: Layout;
  let numPosKind: RuleKind | null = null;
  if (spec.numPosRuled) {
    numPosKind = rng.pick(spec.numPosKinds);
    const numPos = numPosKind === 'add' || numPosKind === 'sub' ? 'number' : 'position';
    layout = lk === 'outIn' ? { kind: 'outIn', numPos } : { kind: 'grid', n: numPos === 'number' ? 3 : rng.bool(0.6) ? 3 : 2, numPos };
  } else if (lk === 'center') {
    layout = { kind: 'center' };
  } else {
    layout = { kind: 'grid', n: rng.bool() ? 3 : 2, numPos: rng.bool() ? 'number' : 'position' };
  }

  const all = attrsOf(layout);
  const isNumPos = (k: AttrKey) => k === 'number' || k === 'position';
  const kindsFor = (k: AttrKey) => (isNumPos(k) ? (spec.numPosRuled ? spec.numPosKinds : [...spec.numPosKinds, 'constant' as RuleKind]) : spec.visualKinds);
  const nRuled = rng.int(spec.ruledCount[0], spec.ruledCount[1] + 1);

  const ruled: Array<{ key: AttrKey; kind: RuleKind }> = [];
  if (numPosKind) ruled.push({ key: layout.kind === 'center' ? 'number' : (layout as { numPos: AttrKey }).numPos, kind: numPosKind });
  if (layout.kind === 'outIn') ruled.push({ key: 'outer', kind: rng.pick(spec.visualKinds) });

  const sharedKind = rng.pick(spec.visualKinds);
  const pool = rng.shuffle(all.filter((k) => !ruled.some((r) => r.key === k)));
  for (const key of pool) {
    if (ruled.length >= nRuled) break;
    let kinds = spec.singleKind ? [sharedKind].filter((k) => kindsFor(key).includes(k)) : kindsFor(key);
    if (spec.distinctKinds) kinds = kinds.filter((k) => !ruled.some((r) => r.kind === k));
    if (!kinds.length) continue;
    ruled.push({ key, kind: rng.pick(kinds) });
  }
  if (ruled.length < spec.ruledCount[0]) return null;

  const plays = all
    .filter((k) => k !== 'rotation' || ruled.some((r) => r.key === 'rotation'))
    .map((key) => {
      const r = ruled.find((x) => x.key === key);
      return r ? { key, kind: r.kind, ruled: true } : { key, kind: 'constant' as RuleKind, ruled: false };
    });
  return { layout, plays };
}

// ── distractors (attribute bisection) ────────────────────────────────────────

function altCandidates(key: AttrKey, domain: Domain, values: number[], correct: number): number[] {
  const shown = new Set(values.slice(0, 8));
  if (domain.kind === 'set') {
    const [a, b] = [values[6]!, values[7]!];
    const near: number[] = [a | b, a ^ b, a & b, a & ~b, b & ~a];
    for (let c = 0; c < domain.cells; c++) near.push(correct ^ (1 << c));
    const pref = near.filter((m) => m !== 0 && m !== correct);
    const seen = [...shown].filter((m) => m !== correct);
    return [...new Set([...pref, ...seen])];
  }
  const all = domainValues(domain).filter((v) => v !== correct);
  if (key === 'number') {
    const [a, b] = [values[6]!, values[7]!];
    const near = [a + b, a - b, b - a, correct + 1, correct - 1, correct + 2, correct - 2].filter((v) => all.includes(v));
    return [...new Set([...near, ...all])];
  }
  // Prefer values already visible in the matrix (they can't be ruled out as "never seen").
  return [...all.filter((v) => shown.has(v)), ...all.filter((v) => !shown.has(v))];
}

/** Pick `k` alternative values; ordinal values get a uniformly random rank for the correct one. */
function pickAlts(cands: number[], correct: number, k: number, ordinal: boolean, rng: Rng): number[] | null {
  if (cands.length < k) return null;
  if (!ordinal) {
    const head = cands.slice(0, Math.max(k + 2, Math.ceil(cands.length / 2)));
    return rng.shuffle(head).slice(0, k);
  }
  const below = cands.filter((v) => v < correct);
  const above = cands.filter((v) => v > correct);
  const ranks = [];
  for (let r = 0; r <= k; r++) if (below.length >= r && above.length >= k - r) ranks.push(r);
  if (!ranks.length) return null;
  const r = rng.pick(ranks);
  // Within a side, keep the preference order (seen-in-matrix first) but allow a little variety.
  const take = (arr: number[], n: number) => rng.shuffle(arr.slice(0, n + 1)).slice(0, n);
  return [...take(below, r), ...take(above, k - r)];
}

const PAIRS: Array<[number, number]> = [
  [0b100, 0b011],
  [0b010, 0b101],
  [0b001, 0b110],
];

// ── item ─────────────────────────────────────────────────────────────────────

export function tryBuild(seed: number, d: Difficulty, rng: Rng): MatrixItem | null {
  const plan = makePlan(d, rng);
  if (!plan) return null;
  const { layout } = plan;

  const columns: Record<string, number[]> = {};
  const attrs: AttrPlay[] = [];
  for (const p of plan.plays) {
    const domain = domainOf(layout, p.key);
    const g = genValues(p.key, domain, p.kind, p.ruled, rng);
    if (!g) return null;
    columns[p.key] = g.values;
    attrs.push({ key: p.key, rule: g.rule, ruled: p.ruled });
  }
  // A ruled attribute must actually change somewhere (else it is just a constant).
  for (const a of attrs) if (a.ruled && new Set(columns[a.key]).size < 2) return null;

  // 1. Every attribute: the catalogue predicts exactly the built value.
  for (const a of attrs) {
    const domain = domainOf(layout, a.key);
    const vals = columns[a.key]!;
    const pred = predict(a.key, domain, vals);
    if (pred.size !== 1 || !pred.has(vals[8]!)) return null;
    // Columns agree too (arithmetic/logic rules are row-wise only).
    if (COLUMN_KINDS.includes(a.rule.kind) && !explain(COLUMN_KINDS, colsOf(vals), domain)) return null;
  }
  // 2. A derived count (position layouts) must not point elsewhere.
  if (layout.kind !== 'center' && layout.numPos === 'position') {
    const counts = columns.position!.map(popcount);
    const cells = layout.kind === 'grid' ? layout.n * layout.n : 4;
    const pred = predict('number', { kind: 'ordinal', min: 1, max: cells }, counts);
    if (pred.size > 0 && !pred.has(counts[8]!)) return null;
  }

  const grid: Panel[] = [];
  for (let i = 0; i < 9; i++) {
    const p: Panel = {};
    for (const a of attrs) p[a.key] = columns[a.key]![i];
    grid.push(p);
  }
  const answer = grid[8]!;

  // 3. Distractors by attribute bisection.
  const ruledKeys = rng.shuffle(attrs.filter((a) => a.ruled).map((a) => a.key));
  const constKeys = rng.shuffle(attrs.filter((a) => !a.ruled).map((a) => a.key));
  const numPosFirst: AttrKey[] = ruledKeys.filter((k) => k === 'number' || k === 'position');
  const ordered = [...numPosFirst, ...ruledKeys.filter((k) => !numPosFirst.includes(k)), ...constKeys];

  const altsOf = (key: AttrKey, k: number) => {
    const domain = domainOf(layout, key);
    const cands = altCandidates(key, domain, columns[key]!, answer[key]!);
    return pickAlts(cands, answer[key]!, k, domain.kind === 'ordinal' && !domain.mod, rng);
  };

  let vectors: Array<Partial<Record<AttrKey, number>>>;
  let splitAttrs: AttrKey[];
  if (ruledKeys.length >= 3) {
    splitAttrs = ordered.slice(0, 3);
    const alts = splitAttrs.map((k) => altsOf(k, 1));
    if (alts.some((x) => !x)) return null;
    const [p1, p2] = rng.pick(PAIRS);
    const codes = [0, 1, 2, 3, 4, 5, 6, 7].filter((c) => c !== p1 && c !== p2);
    vectors = codes.map((code) => {
      const v: Partial<Record<AttrKey, number>> = {};
      splitAttrs.forEach((k, i) => {
        v[k] = code & (4 >> i) ? alts[i]![0]! : answer[k]!;
      });
      return v;
    });
  } else {
    // Ternary × binary: A has the answer + 2 alternatives, B the answer + 1.
    const pair = ruledKeys.length >= 2 ? ruledKeys.slice(0, 2) : [ruledKeys[0]!, constKeys[0]!];
    if (pair.some((k) => !k)) return null;
    const [A, B] = rng.bool() || ruledKeys.length < 2 ? pair : [pair[1]!, pair[0]!];
    splitAttrs = [A!, B!];
    const altA = altsOf(A!, 2);
    const altB = altsOf(B!, 1);
    if (!altA || !altB) return null;
    vectors = [];
    for (const va of [answer[A!]!, ...altA]) for (const vb of [answer[B!]!, altB[0]!]) vectors.push({ [A!]: va, [B!]: vb });
  }

  const shuffled = rng.shuffle(vectors);
  const options: Panel[] = shuffled.map((v) => ({ ...answer, ...v }));
  const same = (p: Panel) => attrs.every((a) => p[a.key] === answer[a.key]);
  const answerIndex = options.findIndex(same);
  if (answerIndex < 0) return null;
  const broken = options.map((o) => attrs.filter((a) => o[a.key] !== answer[a.key]).map((a) => a.key));

  const item: MatrixItem = { seed, difficulty: d, layout, attrs, grid, options, answerIndex, broken, splitAttrs };
  return validOptions(item).length === 1 && validOptions(item)[0] === answerIndex && optionsDistinct(item) ? item : null;
}

/** Indices of the options whose every attribute is predicted by some row rule. */
export function validOptions(item: MatrixItem): number[] {
  const preds = item.attrs.map((a) => {
    const vals = item.grid.map((p) => p[a.key]!);
    return { key: a.key, set: predict(a.key, domainOf(item.layout, a.key), vals) };
  });
  return item.options.map((o, i) => (preds.every((p) => p.set.has(o[p.key]!)) ? i : -1)).filter((i) => i >= 0);
}

/** Render key of a panel: every drawn attribute. */
export function panelKey(item: MatrixItem, p: Panel): string {
  return item.attrs.map((a) => `${a.key}=${p[a.key]}`).join('|');
}

export function optionsDistinct(item: MatrixItem): boolean {
  return new Set(item.options.map((o) => panelKey(item, o))).size === item.options.length;
}

export function generateItem(seed: number, d: Difficulty): MatrixItem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryBuild(seed, d, rng);
    if (item) return item;
  }
  throw new Error(`abstract-matrices: no valid item for seed ${seed} (${d})`);
}

export function signatureOf(item: MatrixItem): string {
  return `${item.layout.kind}:${item.attrs.map((a) => `${a.key}${a.rule.kind}`).join(',')}:${item.grid.map((p) => panelKey(item, p)).join(';')}`;
}

export type MatrixSession = { seed: number; difficulty: Difficulty; items: MatrixItem[] };

export function generateSession(seed: number, count: number, d: Difficulty): MatrixSession {
  const rng = makeRng(seed >>> 0);
  const items: MatrixItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; items.length < count; i++) {
    const item = generateItem(rng.int(1, 2 ** 31 - 1), d);
    const sig = signatureOf(item);
    if (seen.has(sig) && i < count * 4) continue;
    seen.add(sig);
    items.push(item);
  }
  return { seed, difficulty: d, items };
}
