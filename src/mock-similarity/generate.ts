// Items and sheets. A model glyph is drawn, then four distractors, each with
// exactly one recorded change whose size (on the verification raster) falls
// in the level's band. Items and sheets are rebuilt from derived seeds when a
// gate fails; there is no fallback item.

import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import type { Pro1Level } from '@/pro1';
import { EXAM_ITEMS, LEVELS, type Band, type LevelSpec } from './difficulty';
import { candidates, type Candidate } from './glyph/changes';
import { makeModel, type Diag, type GlyphStats } from './glyph/model';
import {
  FULL,
  PX_PER_U2,
  diffCount,
  diffCountWin,
  diffMask,
  maskBox,
  openedCount,
  patch,
  rasterize,
  inkOf,
  sameRaster,
  unionWin,
  winOf,
  type Raster,
  type Win,
} from './glyph/raster';
import { readableAfter } from './glyph/model';
import { elBox } from './glyph/shapes';
import type { Change, ChangeKind, El, Glyph, Item, Option, Sheet, ShapeKind, View } from './types';
import { checkItem, features, medoidOf, oddOneOut } from './verify';

/** A change within ±1 % of the model's ink counts as ink-neutral (shift, mirror, turn). */
export const NEUTRAL = 0.01;

/** On a focal item a change kind may be used this often (with different details). */
export const FOCAL_REPEAT = 2;

const mix = (seed: number, attempt: number) => (seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0;

/** Solid part of a change: what survives an opening of 3 raster px (0.5 u). */
export function solidPx(mask: Raster, win: Win = FULL): number {
  return openedCount(mask, 1, win);
}

export type Measured = {
  raster: Raster;
  diffPx: number;
  share: number;
  box: [number, number, number, number];
  win: Win;
  /** Ink gained (+) or lost (−), px. */
  inkDelta: number;
};

const sameEl = (a: El, b: El) => {
  const ka = Object.keys(a) as (keyof El)[];
  const kb = Object.keys(b) as (keyof El)[];
  return ka.length === kb.length && ka.every((k) => a[k] === b[k]);
};

/**
 * The pixels a candidate can differ in: the boxes of the elements that are
 * new, gone or changed (everything else is painted identically, in the same
 * order). The whole raster for a mirrored glyph.
 */
export function changedWin(model: Glyph, g: Glyph): Win {
  if (!!g.mirror !== !!model.mirror) return FULL;
  const a = new Map(model.els.map((e) => [e.id, e]));
  const b = new Map(g.els.map((e) => [e.id, e]));
  let win: Win | null = null;
  const add = (e: El) => {
    const w = winOf(elBox(e), 2);
    win = win ? unionWin(win, w) : w;
  };
  for (const [id, e] of a) {
    const f = b.get(id);
    if (!f) add(e);
    else if (!sameEl(e, f)) {
      add(e);
      add(f);
    }
  }
  for (const [id, f] of b) if (!a.has(id)) add(f);
  return win ?? FULL;
}

/** Size of a candidate's change; null as soon as it is outside [lo, hi] px (only the touched window is drawn). */
export function measure(model: Glyph, modelRaster: Raster, ink: number, g: Glyph, lo = 0, hi = Infinity): Measured | null {
  const win = changedWin(model, g);
  let raster: Raster;
  if (win === FULL) raster = rasterize(g);
  else {
    const part = rasterize(g, win);
    const d = diffCountWin(modelRaster, part, win);
    if (d < lo || d > hi) return null;
    raster = patch(modelRaster, part, win);
  }
  const mask = diffMask(modelRaster, raster);
  const diffPx = inkOf(mask);
  if (diffPx < lo || diffPx > hi) return null;
  let inkDelta = 0;
  for (let p = 0; p < mask.length; p++) if (mask[p]) inkDelta += raster[p] ? 1 : -1;
  return { raster, diffPx, share: diffPx / ink, box: maskBox(mask) ?? [0, 0, 0, 0], win, inkDelta };
}

type Chosen = { glyph: Glyph; change: Change; raster: Raster };

/** Per-model memo: each candidate's measurement (null = outside every band) and its gates. */
type Cache = Map<Candidate, { m: Measured | null; ok?: boolean }>;

/** A candidate's measured change (memoised: it is tried for several bands and focus elements). */
function measured(c: Candidate, model: Glyph, stats: GlyphStats, floorPx: number, cache: Cache): Measured | null {
  let e = cache.get(c);
  if (!e) {
    e = { m: measure(model, stats.raster, stats.ink, c.glyph, floorPx, stats.ink * 0.5) };
    cache.set(c, e);
  }
  return e.m;
}

/** The change is solid (not a hairline) and the candidate is readable (memoised). */
function gatesPass(c: Candidate, m: Measured, stats: GlyphStats, floorPx: number, cache: Cache): boolean {
  const e = cache.get(c)!;
  if (e.ok === undefined)
    e.ok = solidPx(diffMask(stats.raster, m.raster), m.win) >= Math.min(floorPx, m.diffPx * 0.6) && readableAfter(c.glyph, m.raster, stats, m.win);
  return e.ok;
}

/**
 * Four distractors for a model, one per band, or null when a band finds no
 * usable change.
 *
 * Focal item: all four changes hit the same element, each in its own way, so
 * the five options disagree in one place only and every version of that
 * element appears once — comparing the options with each other (instead of
 * with the model) cannot find the answer. A kind may then repeat once (e.g.
 * shifted left / shifted up). Elements are tried in random order until one
 * takes a full set.
 */
function pickDistractors(
  spec: LevelSpec,
  rng: Rng,
  model: Glyph,
  stats: GlyphStats,
  all: Map<ChangeKind, Candidate[]>,
  focal: boolean,
  no: (why: string) => null,
  cache: Cache,
  up?: number,
): Chosen[] | null {
  if (!focal) return pickSet(spec, rng, model, stats, all, spec.bands, 1, cache, up) ?? no(`no set`);
  const els = rng.shuffle(model.els.filter((e) => e.role !== 'body'));
  for (const e of els) {
    // The changes lean one way (shifts towards one corner, sizes one way, turns
    // one way), so the model is not the "middle" version of the five.
    const lean = new Set([rng.pick(['x+', 'x-']), rng.pick(['y+', 'y-']), rng.pick(['+', '-']), rng.pick(['cw', 'ccw'])]);
    const only = new Map<ChangeKind, Candidate[]>();
    let kinds = 0;
    for (const k of spec.kinds) {
      const cs = all.get(k)!.filter((c) => c.target === e.id && (!c.sense || lean.has(c.sense)));
      only.set(k, cs);
      if (cs.length) kinds++;
    }
    if (kinds < 2) continue;
    // (Ink direction is left free here: four changes of one element rarely all gain or all lose.)
    const set = pickSet(spec, rng, model, stats, only, spec.focalBands, FOCAL_REPEAT, cache);
    if (set) return set;
  }
  return no('no focal set');
}

/** Greedy: for each band in random order, the first usable candidate of a random kind. */
function pickSet(
  spec: LevelSpec,
  rng: Rng,
  model: Glyph,
  stats: GlyphStats,
  pool: Map<ChangeKind, Candidate[]>,
  bands: readonly Band[],
  perKind: number,
  cache: Cache,
  up?: number,
): Chosen[] | null {
  const floorPx = spec.floorU2 * PX_PER_U2;
  const chosen: Chosen[] = [];
  const used = new Map<ChangeKind, number>();
  const taken = new Set<Candidate>();
  // Ink direction per slot: `up` of the four distractors gain ink, the rest
  // lose it (ink-neutral changes fit either), so the model's rank by amount
  // of black is spread evenly and "pick the middle one" is no strategy.
  const slots = rng.shuffle(bands.map((band, i) => ({ band, sign: up === undefined ? 0 : i < up ? 1 : -1 })));
  for (const { band, sign } of slots) {
    let got = false;
    for (const kind of rng.shuffle(spec.kinds.filter((k) => (used.get(k) ?? 0) < perKind))) {
      for (const c of pool.get(kind)!.slice(0, 14)) {
        if (taken.has(c)) continue;
        const m = measured(c, model, stats, floorPx, cache);
        if (!m || m.diffPx < Math.max(floorPx, band[0] * stats.ink) || m.diffPx > band[1] * stats.ink) continue;
        if (sign !== 0 && Math.abs(m.inkDelta) > NEUTRAL * stats.ink && Math.sign(m.inkDelta) !== sign) continue;
        if (!gatesPass(c, m, stats, floorPx, cache)) continue;
        if (chosen.some((o) => diffCount(o.raster, m.raster) < floorPx)) continue;
        chosen.push({
          glyph: c.glyph,
          raster: m.raster,
          change: { kind: c.kind, target: c.target, text: c.text(), diffPx: m.diffPx, diffShare: m.share, box: m.box },
        });
        taken.add(c);
        used.set(kind, (used.get(kind) ?? 0) + 1);
        got = true;
        break;
      }
      if (got) break;
    }
    if (!got) return null;
  }
  return chosen;
}

/** The square that holds all of an item's pictograms, plus 0.5 u, snapped to half units. */
export function viewOf(rs: Raster[]): View {
  let b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rs) {
    const m = maskBox(r);
    if (m) b = [Math.min(b[0]!, m[0]), Math.min(b[1]!, m[1]), Math.max(b[2]!, m[2]), Math.max(b[3]!, m[3])];
  }
  const side = Math.ceil((Math.max(b[2]! - b[0]!, b[3]! - b[1]!) + 1) * 2) / 2;
  const cx = (b[0]! + b[2]!) / 2;
  const cy = (b[1]! + b[3]!) / 2;
  return [Math.round((cx - side / 2) * 4) / 4, Math.round((cy - side / 2) * 4) / 4, side];
}

/** Item-level shortcut gates on a distractor set. */
function acceptable(model: Raster, set: Chosen[], focal: boolean, no: (why: string) => null): boolean {
  const rasters = [model, ...set.map((c) => c.raster)];
  // No simple feature (ink, pieces, holes, width, height) singles out the model.
  const fs = rasters.map(features);
  for (const k of Object.keys(fs[0]!) as (keyof (typeof fs)[0])[])
    if (oddOneOut(fs.map((f) => f[k])) === 0) return no(`odd one out: ${k}`) ?? false;
  // On a focal item the model must not be the option closest to all the others.
  if (focal && medoidOf(rasters) === 0) return no('focal: model is the medoid') ?? false;
  return true;
}

export type BuildOpts = {
  focal: boolean;
  /** How many distractors gain ink (0–4); unset: no constraint. */
  up?: number;
  avoidBody?: ShapeKind;
  prev?: Raster[];
};

export function buildItem(spec: LevelSpec, rng: Rng, answer: number, opts: BuildOpts, diag?: Diag): Item | null {
  const no = (why: string) => {
    if (diag) diag[why] = (diag[why] ?? 0) + 1;
    return null;
  };
  const made = makeModel(spec, rng, opts.avoidBody, diag);
  if (!made) return null;
  const { glyph: model, stats } = made;
  // A new pictogram on every row: far from the recent ones.
  for (const r of opts.prev ?? []) if (diffCount(r, stats.raster) < 0.35 * stats.ink) return no('like a recent model');

  const pool = new Map<ChangeKind, Candidate[]>();
  for (const k of spec.kinds) pool.set(k, rng.shuffle(candidates(k, model, rng)));

  // A model that cannot take a distractor set is given up to three tries
  // (another focus element, another order) before it is dropped.
  let chosen: Chosen[] | null = null;
  const cache: Cache = new Map();
  for (let t = 0; t < 3 && !chosen; t++) {
    const set = pickDistractors(spec, rng, model, stats, pool, opts.focal, no, cache, opts.up);
    if (set && acceptable(stats.raster, set, opts.focal, no)) chosen = set;
  }
  if (!chosen) return null;
  const view = viewOf([stats.raster, ...chosen.map((c) => c.raster)]);
  const distractors = rng.shuffle(chosen);
  const options: Option[] = [];
  for (let i = 0, d = 0; i < 5; i++) {
    if (i === answer) options.push({ glyph: model, change: null });
    else {
      const o = distractors[d++]!;
      options.push({ glyph: o.glyph, change: o.change });
    }
  }
  return { model, options, answer, inkPx: stats.ink, focal: opts.focal, view };
}

/**
 * Answer positions for a sheet: each letter equally often (exact quotas),
 * shuffled, with no letter more than 3 rows in a row.
 */
export function answerSequence(n: number, rng: Rng): number[] {
  for (let attempt = 0; attempt < 200; attempt++) {
    const seq: number[] = [];
    for (let i = 0; i < n; i++) seq.push(i % 5);
    const s = rng.shuffle(seq);
    let run = 1;
    let ok = true;
    for (let i = 1; i < s.length && ok; i++) {
      run = s[i] === s[i - 1] ? run + 1 : 1;
      if (run > 3) ok = false;
    }
    if (ok) return s;
  }
  throw new Error('answerSequence: no arrangement');
}

/** One verified item (tests and the review use it directly). */
export function generateItem(seed: number, level: Pro1Level, answer: number): Item {
  const spec = LEVELS[level];
  for (let attempt = 0; attempt < 400; attempt++) {
    const rng = makeRng(mix(seed, attempt));
    const pick = makeRng(seed);
    const item = buildItem(spec, rng, answer, { focal: pick.bool(spec.focalP), up: pick.int(0, 5) });
    if (item && checkItem(item, level).ok) return item;
  }
  throw new Error(`generateItem: no item for seed ${seed} at ${level}`);
}

/**
 * The items of a sheet, one at a time (so the page can build a 60-item sheet
 * in small slices without freezing). Answer positions follow exact quotas,
 * focal items an exact share; consecutive models never share a body shape and
 * each is far from the last eight.
 */
export function* sheetItems(seed: number, level: Pro1Level, count: number = EXAM_ITEMS): Generator<Item, void, void> {
  const spec = LEVELS[level];
  const plan = makeRng(mix(seed, 0x51));
  const answers = answerSequence(count, plan);
  const nFocal = Math.round(spec.focalP * count);
  const focal = plan.shuffle(Array.from({ length: count }, (_, i) => i < nFocal));
  const ups = plan.shuffle(Array.from({ length: count }, (_, i) => i % 5));
  const recent: Raster[] = [];
  let lastBody: ShapeKind | undefined;
  for (let i = 0; i < count; i++) {
    let item: Item | null = null;
    for (let attempt = 0; attempt < 600 && !item; attempt++) {
      const rng = makeRng(mix(seed + i * 7919, attempt + 1));
      item = buildItem(spec, rng, answers[i]!, { focal: focal[i]!, up: ups[i], avoidBody: lastBody, prev: recent.slice(-8) });
    }
    if (!item) throw new Error(`generateSheet: no item ${i} for seed ${seed} at ${level}`);
    recent.push(rasterize(item.model));
    lastBody = item.model.els[0]!.kind;
    yield item;
  }
}

const SHEETS = new Map<string, Sheet>();

/** A whole sheet (memoised: the last few sheets are kept, so a replayed seed is instant). */
export function generateSheet(seed: number, level: Pro1Level, count: number = EXAM_ITEMS): Sheet {
  const key = `${seed}:${level}:${count}`;
  const hit = SHEETS.get(key);
  if (hit) return hit;
  const sheet: Sheet = { seed, level, items: [...sheetItems(seed, level, count)] };
  remember(key, sheet);
  return sheet;
}

function remember(key: string, sheet: Sheet) {
  SHEETS.set(key, sheet);
  while (SHEETS.size > 12) SHEETS.delete(SHEETS.keys().next().value!);
}

/** The memoised sheet, if it was built already. */
export function cachedSheet(seed: number, level: Pro1Level, count: number): Sheet | undefined {
  return SHEETS.get(`${seed}:${level}:${count}`);
}

/**
 * Build a sheet in slices of about `sliceMs`, yielding to the page between
 * slices. Resolves to the same sheet `generateSheet` returns.
 */
export async function buildSheetAsync(
  seed: number,
  level: Pro1Level,
  count: number,
  onProgress?: (done: number) => void,
  isCancelled?: () => boolean,
  sliceMs = 40,
): Promise<Sheet | null> {
  const hit = cachedSheet(seed, level, count);
  if (hit) return hit;
  const items: Item[] = [];
  const it = sheetItems(seed, level, count);
  for (;;) {
    const t0 = Date.now();
    let next = it.next();
    while (!next.done) {
      items.push(next.value);
      if (Date.now() - t0 >= sliceMs) break;
      next = it.next();
    }
    onProgress?.(items.length);
    if (next.done || items.length >= count) break;
    await new Promise((r) => setTimeout(r, 0));
    if (isCancelled?.()) return null;
  }
  const sheet: Sheet = { seed, level, items };
  remember(`${seed}:${level}:${count}`, sheet);
  return sheet;
}

/** True when two glyphs draw the same pixels. */
export function identical(a: Glyph, b: Glyph): boolean {
  return sameRaster(rasterize(a), rasterize(b));
}
