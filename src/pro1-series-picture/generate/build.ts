// Series Picture generator.
//
// An item is a plan (template, figure, one rule per attribute), the frames the
// rules produce, and six options built by attribute bisection (design.ts).
// Every item is verified before it is returned:
//   1. every attribute's frames 1–5 admit exactly one (frame 6, frame 7)
//      prediction across the whole rule library (rules.ts);
//   2. exactly one option fits slot 6 and exactly one fits slot 7;
//   3. the six options differ pairwise by a visible number of rendered pixels
//      at phone size (raster.ts).
// A failing item is rebuilt from a derived seed — never a silent fallback.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { GATE, LEVELS } from '../difficulty';
import {
  ATTR_ORDER,
  type AttrKey,
  type AttrRule,
  type FigName,
  type Frame,
  type OptionNote,
  type PlainFig,
  type Scene,
  type SeriesItem,
  type TemplateKind,
} from '../types';
import { POLY_N, add, domainOf, domainValues, templateAttrs, type Domain } from './attrs';
import { pickDesign, type CoordSpec } from './design';
import { ATTR_NAME, valueName } from './describe';
import { diffCount, inkCount, rasterFrame } from './raster';
import { predictedPairs } from './rules';

const MAX_ATTEMPTS = 400;
const PLAIN: PlainFig[] = ['circle', 'square', 'triangle'];

// ── plan ─────────────────────────────────────────────────────────────────────

type Plan = {
  scene: Scene;
  attrs: AttrKey[];
  rules: AttrRule[];
  ruled: AttrKey[];
  interleaved: boolean;
  constCoord: AttrKey | null;
  /**
   * Keep an oriented figure axis-aligned (0°, 90°, 180°, 270°) when its size
   * also changes: at 45° a figure's outline looks bigger or smaller than it is,
   * which would muddle the size rule.
   */
  evenRot: boolean;
};

function weightedPick<T extends string>(w: Partial<Record<T, number>>, rng: Rng): T {
  const entries = Object.entries(w) as Array<[T, number]>;
  const total = entries.reduce((s, [, x]) => s + x, 0);
  let r = rng.next() * total;
  for (const [k, x] of entries) {
    r -= x;
    if (r < 0) return k;
  }
  return entries[entries.length - 1]![0];
}

const signed = (rng: Rng, a: number) => (rng.bool() ? a : -a);

function stepFor(key: AttrKey, scene: Scene, level: Pro1Level, rng: Rng, evenRot: boolean): number {
  const spec = LEVELS[level];
  switch (key) {
    case 'rot':
      return signed(rng, scene.template === 'pips' || evenRot ? 2 : rng.pick(spec.rotSteps));
    case 'pos':
      return signed(rng, rng.pick(spec.posSteps));
    case 'mark': {
      const n = POLY_N[scene.kinds[0] as keyof typeof POLY_N];
      const steps = spec.markSteps.filter((s) => s === 1 || n === 5);
      return signed(rng, rng.pick(steps));
    }
    default:
      return signed(rng, 1);
  }
}

export function makePlan(level: Pro1Level, rng: Rng, forced?: TemplateKind): Plan | null {
  const spec = LEVELS[level];
  let template: TemplateKind = forced ?? weightedPick(spec.templates, rng);
  const interleaved = spec.interleaveShare > 0 && template !== 'pips' && rng.bool(spec.interleaveShare);
  if (interleaved && template === 'pips') template = 'centre';

  let family: Scene['family'];
  if (interleaved || template === 'grid') family = 'oriented';
  else if (template === 'pips') family = spec.rules >= 3 || rng.bool(0.35) ? 'oriented' : 'plain';
  else family = rng.bool() ? 'oriented' : 'polygon';

  let kinds: FigName[];
  if (family === 'oriented') {
    if (template === 'pips') kinds = ['arrow'];
    else {
      const sh = rng.shuffle(spec.oriented.slice());
      kinds = interleaved ? [sh[0]!, sh[1]!] : [sh[0]!];
    }
  } else if (family === 'polygon') kinds = [rng.pick(spec.polygons)];
  else kinds = [rng.pick(PLAIN)];

  const scene: Scene = { template, kinds, family };
  const attrs = templateAttrs(scene).sort((a, b) => ATTR_ORDER.indexOf(a) - ATTR_ORDER.indexOf(b));
  const rules: AttrRule[] = [];
  let ruled: AttrKey[];
  let constCoord: AttrKey | null = null;

  if (!interleaved) {
    const cands = rng.shuffle(attrs.filter((a) => a !== 'kind'));
    if (cands.length < spec.rules) return null;
    ruled = cands.slice(0, spec.rules);
    if (spec.constCoord) constCoord = cands[spec.rules] ?? null;
    if (spec.constCoord && !constCoord) return null;
    const evenRot = attrs.includes('rot') && attrs.includes('size') && (ruled.includes('size') || constCoord === 'size');
    for (const key of attrs) {
      rules.push(ruled.includes(key) ? { key, kind: 'step', step: stepFor(key, scene, level, rng, evenRot) } : { key, kind: 'const' });
    }
    return { scene, attrs, rules, ruled: ruled.sort((x, y) => ATTR_ORDER.indexOf(x) - ATTR_ORDER.indexOf(y)), interleaved, constCoord, evenRot };
  } else {
    const primary: AttrKey = template === 'centre' ? 'rot' : rng.pick(['rot', 'pos'] as AttrKey[]);
    const steps = primary === 'rot' ? spec.rotSteps : spec.posSteps;
    const a = signed(rng, rng.pick(steps));
    let b = signed(rng, rng.pick(steps));
    for (let t = 0; t < 10 && b === a; t++) b = signed(rng, rng.pick(steps));
    if (a === b) return null;
    ruled = ['kind', primary];
    // No size rule next to 45° turns (see `evenRot`).
    const rest = attrs.filter((k) => k !== 'kind' && k !== primary && k !== 'size');
    const secondary = rng.bool() ? rng.pick(rest) : null;
    let secRule: AttrRule | null = null;
    if (secondary) {
      ruled.push(secondary);
      const big = secondary === 'rot' || secondary === 'pos';
      const pattern = rng.int(0, big ? 3 : 2);
      const s1 = big ? signed(rng, rng.pick(secondary === 'rot' ? spec.rotSteps : spec.posSteps)) : signed(rng, 1);
      if (pattern === 0) secRule = { key: secondary, kind: 'inter', odd: 0, even: s1 };
      else if (pattern === 1) secRule = { key: secondary, kind: 'inter', odd: s1, even: 0 };
      else secRule = { key: secondary, kind: 'inter', odd: s1, even: -s1 };
    }
    for (const key of attrs) {
      if (key === 'kind') rules.push({ key, kind: 'inter', odd: 0, even: 0 });
      else if (key === primary) rules.push({ key, kind: 'inter', odd: a, even: b });
      else if (secRule && key === secondary) rules.push(secRule);
      else rules.push({ key, kind: 'const' });
    }
  }
  return { scene, attrs, rules, ruled: ruled.sort((x, y) => ATTR_ORDER.indexOf(x) - ATTR_ORDER.indexOf(y)), interleaved, constCoord, evenRot: false };
}

// ── values ───────────────────────────────────────────────────────────────────

/** Values of frames 1–8 (index 0–7); null where a bounded range runs out. */
function sequence(rule: AttrRule, dom: Domain, rng: Rng, evenOnly = false): Array<number | null> | null {
  const vals = domainValues(dom).filter((v) => !evenOnly || v % 2 === 0);
  if (rule.key === 'kind') return [0, 1, 0, 1, 0, 1, 0, 1];
  if (rule.kind === 'const') {
    const pool = rule.key === 'count' ? vals.filter((v) => v >= 2 && v <= 6) : vals;
    return Array(8).fill(rng.pick(pool));
  }
  if (rule.kind === 'step') {
    // Frames 1–7 must stay in range; frame 8 may run out (null).
    const starts = vals.filter((s) => {
      for (let i = 0; i < 7; i++) if (add(dom, s, i * rule.step) === null) return false;
      return true;
    });
    if (!starts.length) return null;
    const s = rng.pick(starts);
    return Array.from({ length: 8 }, (_, i) => add(dom, s, i * rule.step));
  }
  const so = rng.pick(vals);
  const se = rng.pick(vals);
  return Array.from({ length: 8 }, (_, i) => (i % 2 === 0 ? add(dom, so, (i / 2) * rule.odd) : add(dom, se, ((i - 1) / 2) * rule.even)));
}

// ── option levels ────────────────────────────────────────────────────────────

type Coord = CoordSpec & { key: AttrKey; values: number[] };

/** Plausible wrong values near `c`, for a constant coordinate. */
function nearAlternatives(key: AttrKey, dom: Domain, c: number, rng: Rng): number[] {
  const steps = key === 'rot' ? [2, -2, 1, -1] : key === 'pos' ? [1, -1, 2, -2] : [1, -1, 2, -2];
  const out: number[] = [];
  for (const s of rng.shuffle(steps.slice(0, 2)).concat(steps.slice(2))) {
    const v = add(dom, c, s);
    if (v !== null && v !== c && !out.includes(v)) out.push(v);
  }
  return out;
}

function coordFor(key: AttrKey, dom: Domain, seq: Array<number | null>, rng: Rng): Coord | null {
  const v5 = seq[4]!;
  const v6 = seq[5]!;
  const v7 = seq[6]!;
  const v8 = seq[7];
  if (v6 !== v7) {
    if (dom.type === 'nominal' && dom.n === 2) {
      return { key, values: [v6, v7], levels: 2, a6: 0, a7: 1, trap: v8 === v7 ? 1 : 0 };
    }
    const cands = [v8, v5, ...rng.shuffle(domainValues(dom))].filter((x): x is number => x !== null && x !== v6 && x !== v7);
    if (!cands.length) return null;
    const t = cands[0]!;
    const values = [v6, v7, t];
    const trap = v8 === null ? 2 : values.indexOf(v8) >= 0 ? values.indexOf(v8) : 2;
    return { key, values, levels: 3, a6: 0, a7: 1, trap };
  }
  const cands = [v8, v5, ...nearAlternatives(key, dom, v6, rng)].filter((x): x is number => x !== null && x !== v6);
  if (!cands.length) return null;
  const values = [v6, cands[0]!];
  return { key, values, levels: 2, a6: 0, a7: 0, trap: v8 === values[1] ? 1 : 0 };
}

// ── checks ───────────────────────────────────────────────────────────────────

/** Per attribute, the (frame 6, frame 7) pairs the rule library predicts from frames 1–5. */
export function attributePredictions(item: Pick<SeriesItem, 'scene' | 'attrs' | 'frames'>): Record<string, Array<[number, number]>> {
  const out: Record<string, Array<[number, number]>> = {};
  for (const key of item.attrs) {
    const dom = domainOf(item.scene, key);
    out[key] = predictedPairs(
      dom,
      item.frames.slice(0, 5).map((f) => f[key]!),
    );
  }
  return out;
}

/** Option indices that some rule set fits for slot 6 and for slot 7. */
export function validOptions(item: SeriesItem): [number[], number[]] {
  const pred = attributePredictions(item);
  const fits = (o: Frame, slot: 0 | 1) => item.attrs.every((k) => pred[k]!.some((p) => p[slot] === o[k]));
  return [
    item.options.map((o, i) => (fits(o, 0) ? i : -1)).filter((i) => i >= 0),
    item.options.map((o, i) => (fits(o, 1) ? i : -1)).filter((i) => i >= 0),
  ];
}

/** Smallest pairwise rendered difference among the options, relative to the gate. */
export function optionDiffs(item: Pick<SeriesItem, 'scene' | 'options'>, px: number = GATE.minFramePx) {
  const masks = item.options.map((o) => rasterFrame(item.scene, o, px));
  const ink = masks.map(inkCount);
  let minPx = Infinity;
  let minRel = Infinity;
  for (let i = 0; i < masks.length; i++)
    for (let j = i + 1; j < masks.length; j++) {
      const d = diffCount(masks[i]!, masks[j]!);
      minPx = Math.min(minPx, d);
      minRel = Math.min(minRel, d / Math.max(ink[i]!, ink[j]!, 1));
    }
  return { minPx, minRel };
}

export function optionsVisible(item: Pick<SeriesItem, 'scene' | 'options'>): boolean {
  const { minPx, minRel } = optionDiffs(item);
  return minPx >= GATE.minOptionDiffPx && minRel >= GATE.minOptionDiffRel;
}

// ── notes ────────────────────────────────────────────────────────────────────

const same = (a: Frame, b: Frame, keys: AttrKey[]) => keys.every((k) => a[k] === b[k]);

function breakText(item: SeriesItem, key: AttrKey, v: number, slot: 6 | 7, seq: Array<number | null>): string {
  const expected = seq[slot - 1]!;
  const rule = item.rules.find((r) => r.key === key)!;
  // The step this attribute takes into the slot (interleaved: the slot's own sub-series).
  const d = rule.kind === 'const' ? 0 : rule.kind === 'step' ? rule.step : slot % 2 === 1 ? rule.odd : rule.even;
  let why: string;
  if (key === 'kind') why = slot % 2 === 1 ? 'ภาพคี่ต้องเป็นรูปของภาพ 1, 3, 5' : 'ภาพคู่ต้องเป็นรูปของภาพ 2, 4';
  else if (d === 0) why = 'ต้องคงเดิม';
  else {
    const dom = domainOf(item.scene, key);
    let k = 0;
    for (const c of [1, -1, 2, -2, 3, -3]) {
      if (add(dom, expected, c * d) === v) {
        k = c;
        break;
      }
    }
    why = k > 0 ? `เลยไป ${k} ขั้น` : k < 0 ? (k === -1 ? 'ยังไม่ขยับจากภาพก่อน' : `ช้าไป ${-k} ขั้น`) : 'ไม่ตรงกฎ';
  }
  return `${ATTR_NAME[key]}: ${valueName(item.scene, key, v)} แต่ควรเป็น ${valueName(item.scene, key, expected)} (${why})`;
}

function makeNotes(item: SeriesItem, seqs: Record<string, Array<number | null>>, frame8: Frame | null, trapPos: number): OptionNote[] {
  const A6 = item.options[item.answer[0]]!;
  const A7 = item.options[item.answer[1]]!;
  return item.options.map((o, i): OptionNote => {
    if (i === item.answer[0]) return { answerFor: 6, text: 'ภาพที่ 6 — ทำตามกฎครบทุกข้อ', near: null, broken: [], trap: null };
    if (i === item.answer[1]) return { answerFor: 7, text: 'ภาพที่ 7 — ทำตามกฎครบทุกข้อ', near: null, broken: [], trap: null };
    if (frame8 && same(o, frame8, item.attrs)) {
      return { answerFor: null, text: 'นี่คือภาพที่ 8 — ต่อจากภาพที่ 7 ไปอีกขั้น (เลยไป)', near: 7, broken: item.coords.filter((k) => o[k] !== A7[k]), trap: 'next' };
    }
    if (i === trapPos) {
      // The trap where frame 8 is not drawable (e.g. a count that would run out): every rule pushed off by one.
      const broken = item.coords.filter((k) => o[k] !== A7[k]);
      const parts = broken.map((k) => breakText(item, k, o[k]!, 7, seqs[k]!));
      return { answerFor: null, text: `ไม่ใช่ภาพถัดไป — ${parts.join(' และ ')}`, near: 7, broken, trap: 'next' };
    }
    if (same(o, item.frames[4]!, item.attrs)) {
      return { answerFor: null, text: 'ซ้ำกับภาพที่ 5 — ยังไม่ขยับ', near: 6, broken: item.coords.filter((k) => o[k] !== A6[k]), trap: 'stuck' };
    }
    const b6 = item.coords.filter((k) => o[k] !== A6[k]);
    const b7 = item.coords.filter((k) => o[k] !== A7[k]);
    const near: 6 | 7 = b7.length < b6.length ? 7 : 6;
    const broken = near === 6 ? b6 : b7;
    const parts = broken.map((k) => breakText(item, k, o[k]!, near, seqs[k]!));
    return { answerFor: null, text: `ถ้าเป็นภาพที่ ${near}: ${parts.join(' และ ')}`, near, broken, trap: 'mix' };
  });
}

// ── item ─────────────────────────────────────────────────────────────────────

export function tryBuild(seed: number, level: Pro1Level, rng: Rng, forced?: TemplateKind): SeriesItem | null {
  const plan = makePlan(level, rng, forced);
  if (!plan) return null;
  const { scene, attrs, rules } = plan;

  const seqs: Record<string, Array<number | null>> = {};
  for (const r of rules) {
    const s = sequence(r, domainOf(scene, r.key), rng, r.key === 'rot' && plan.evenRot);
    if (!s) return null;
    seqs[r.key] = s;
  }
  // Frames 1–7 always exist; a ruled attribute must change within frames 1–5.
  for (const k of attrs) for (let i = 0; i < 7; i++) if (seqs[k]![i] === null) return null;
  for (const k of plan.ruled) if (new Set(seqs[k]!.slice(0, 5)).size < 2) return null;

  const frames: Frame[] = Array.from({ length: 7 }, (_, i) => Object.fromEntries(attrs.map((k) => [k, seqs[k]![i]!])) as Frame);
  const frame8: Frame | null = attrs.every((k) => seqs[k]![7] !== null)
    ? (Object.fromEntries(attrs.map((k) => [k, seqs[k]![7]!])) as Frame)
    : null;

  // 1. Every attribute has exactly one reading-independent continuation.
  const pred = attributePredictions({ scene, attrs, frames });
  for (const k of attrs) {
    const p = pred[k]!;
    if (p.length !== 1 || p[0]![0] !== frames[5]![k] || p[0]![1] !== frames[6]![k]) return null;
  }

  // 2. Options by attribute bisection.
  const coordKeys = plan.constCoord ? [...plan.ruled, plan.constCoord] : plan.ruled;
  const coords: Coord[] = [];
  for (const k of coordKeys) {
    const c = coordFor(k, domainOf(scene, k), seqs[k]!, rng);
    if (!c) return null;
    coords.push(c);
  }
  if (coords.every((c) => c.a6 === c.a7)) return null;
  const design = pickDesign(coords, rng);
  if (!design) return null;
  const optionFrames = design.vectors.map((vec) => {
    const f: Frame = { ...frames[5]! };
    coords.forEach((c, j) => {
      f[c.key] = c.values[vec[j]!]!;
    });
    return f;
  });

  // Uniform answer letters: slot 6 anywhere, slot 7 anywhere else.
  const p6 = rng.int(0, 6);
  const others = [0, 1, 2, 3, 4, 5].filter((i) => i !== p6);
  const p7 = rng.pick(others);
  const restSlots = rng.shuffle(others.filter((i) => i !== p7));
  const options: Frame[] = Array(6);
  options[p6] = optionFrames[0]!;
  options[p7] = optionFrames[1]!;
  optionFrames.slice(2).forEach((f, i) => {
    options[restSlots[i]!] = f;
  });

  const item: SeriesItem = {
    id: `sp-${level}-${seed}`,
    seed,
    level,
    scene,
    attrs,
    rules,
    ruled: plan.ruled,
    interleaved: plan.interleaved,
    frames,
    options,
    answer: [p6, p7],
    coords: coordKeys,
    notes: [],
  };

  // 3. Exactly one option per slot under every rule set of the library.
  const [ok6, ok7] = validOptions(item);
  if (ok6.length !== 1 || ok6[0] !== p6 || ok7.length !== 1 || ok7[0] !== p7) return null;

  // 4. Options visibly different at phone size.
  if (!optionsVisible(item)) return null;

  const trapPos = design.trapIndex >= 0 ? options.indexOf(optionFrames[design.trapIndex]!) : -1;
  item.notes = makeNotes(item, seqs, frame8, trapPos);
  return item;
}

export function generateItem(seed: number, level: Pro1Level, forced?: TemplateKind): SeriesItem {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    const item = tryBuild(seed, level, rng, forced);
    if (item) return item;
  }
  throw new Error(`series-picture: no valid item for seed ${seed} (${level}${forced ? `, ${forced}` : ''})`);
}

export function signatureOf(item: SeriesItem): string {
  const r = item.rules.map((x) => (x.kind === 'const' ? `${x.key}c` : x.kind === 'step' ? `${x.key}${x.step}` : `${x.key}${x.odd}/${x.even}`));
  return `${item.scene.template}:${item.scene.kinds.join('+')}:${r.join(',')}:${item.frames
    .slice(0, 5)
    .map((f) => item.attrs.map((k) => f[k]).join('.'))
    .join(';')}`;
}

/** A practice or exam set: templates spread evenly, no repeated item. */
export function generateSession(seed: number, count: number, level: Pro1Level): SeriesItem[] {
  const rng = makeRng(seed >>> 0 || 1);
  const spec = LEVELS[level];
  const bag: TemplateKind[] = [];
  const refill = () => {
    const b: TemplateKind[] = [];
    for (const [t, w] of Object.entries(spec.templates) as Array<[TemplateKind, number]>) for (let i = 0; i < w; i++) b.push(t);
    bag.push(...rng.shuffle(b));
  };
  const items: SeriesItem[] = [];
  const seen = new Set<string>();
  for (let i = 0; items.length < count; i++) {
    if (!bag.length) refill();
    const t = bag.shift()!;
    const item = generateItem(rng.int(1, 2 ** 31 - 1), level, t);
    const sig = signatureOf(item);
    if (seen.has(sig) && i < count * 4) continue;
    seen.add(sig);
    items.push(item);
  }
  return items;
}
