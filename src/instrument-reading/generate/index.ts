import { makeRng, type Rng } from '@/rotation-puzzle/generate/rng';
import { LEVELS, picturePitch, type LevelSpec } from '../difficulty';
import type { Design, Difficulty, Dim, Item, PanelState, PitchCat, Picture, Session } from '../types';
import { CAMERA_ELEVATIONS, bodyAxes, deriveAttitude, headingDelta, keypointDistance, norm360, readability } from './attitude';
import { pitchCatOf } from './instruments';

export const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;
export const K_OPTIONS = 4;

/** Compass points a picture may face: never straight away from or toward the viewer. */
export const ALLOWED_POINTS = [45, 90, 135, 225, 270, 315] as const;
/** A heading is drawable when it is at least this far from north and south. */
export const MIN_OFF_NS = 35;

/** Picture-matching tolerances (what "this picture shows the instruments" means). */
export const MATCH = { bank: 7.5, heading: 22.5 } as const;
/** Visible-difference floors between a distractor and the correct picture. */
export const VISIBLE = {
  bank: 15,
  pitchDeg: 12,
  heading: 90,
  /** Min on-screen keypoint displacement, in body units (≈ 13 px in the 200-wide picture). */
  keypoint: 1.0,
} as const;

/** Readability floors for every picture (see `readability`). */
export const READABLE = { wingFace: 0.22, crossAngle: 35 } as const;

/** min(wingFace, crossAngle) relative to its floor: ≥ 1 means readable. */
export function readableScore(p: Picture, elev: number): number {
  const r = readability(p.bank, p.pitchDeg, p.heading, elev);
  return Math.min(r.wingFace / READABLE.wingFace, r.crossAngle / READABLE.crossAngle);
}

export function pictureReadable(p: Picture, elev: number): boolean {
  return readableScore(p, elev) >= 1;
}

/**
 * The camera elevation for an item: the one nearest a natural 20° view where
 * every picture is comfortably readable (score ≥ 1.15), else the one that
 * shows the weakest picture best.
 */
export function bestElevation(options: Picture[]): number {
  const worst = (e: number) => Math.min(...options.map((o) => readableScore(o, e)));
  const byPreference = [...CAMERA_ELEVATIONS].sort((a, b) => Math.abs(a - 20) - Math.abs(b - 20) || a - b);
  for (const e of byPreference) if (worst(e) >= 1.15) return e;
  let best: number = CAMERA_ELEVATIONS[0];
  for (const e of CAMERA_ELEVATIONS) if (worst(e) > worst(best) + 1e-9) best = e;
  return best;
}

export function drawable(heading: number): boolean {
  const h = norm360(heading);
  const offN = Math.min(h, 360 - h);
  const offS = Math.abs(180 - h);
  return offN >= MIN_OFF_NS && offS >= MIN_OFF_NS;
}

// ── Reading a picture back ──────────────────────────────────────────────────────

/** (bank, pitch, heading) recovered from the 3D pose a picture is drawn with. */
export function readPicture(p: Picture): { bank: number; pitch: number; heading: number; pitchCat: PitchCat } {
  const a = deriveAttitude(bodyAxes(p.bank, p.pitchDeg, p.heading));
  const pitchCat: PitchCat = a.pitch > 5 ? 'up' : a.pitch < -5 ? 'down' : 'level';
  return { ...a, pitchCat };
}

/** What the panel says, in picture terms. */
export function readPanel(panel: PanelState, showVsi: boolean): { bank: number; pitchCat: PitchCat; heading: number } {
  return {
    bank: panel.bank,
    pitchCat: pitchCatOf(panel.pitch, showVsi ? panel.vsi : undefined),
    heading: panel.heading,
  };
}

/** Features in which a picture disagrees with the panel (empty = it matches). */
export function mismatches(p: Picture, panel: PanelState, showVsi: boolean): Dim[] {
  const pic = readPicture(p);
  const want = readPanel(panel, showVsi);
  const out: Dim[] = [];
  if (Math.abs(pic.bank - want.bank) > MATCH.bank) out.push('bank');
  if (pic.pitchCat !== want.pitchCat) out.push('pitch');
  if (Math.abs(headingDelta(pic.heading, want.heading)) > MATCH.heading) out.push('heading');
  return out;
}

// ── Building one item ───────────────────────────────────────────────────────────

const pickWeighted = <T,>(rng: Rng, items: Array<[T, number]>): T => {
  const total = items.reduce((s, [, w]) => s + w, 0);
  let r = rng.next() * total;
  for (const [v, w] of items) {
    r -= w;
    if (r < 0) return v;
  }
  return items[items.length - 1]![0];
};

const round5 = (x: number) => Math.round(x / 5) * 5;

function makePanel(rng: Rng, spec: LevelSpec): PanelState {
  const bank = round5(rng.range(spec.bank[0], spec.bank[1])) * (rng.bool() ? 1 : -1);
  const level = rng.bool(spec.levelP);
  const pitch = level ? 0 : Math.round(rng.range(spec.pitch[0], spec.pitch[1])) * (rng.bool() ? 1 : -1);
  const point = rng.pick(ALLOWED_POINTS);
  const jitter = spec.headingJitter > 0 ? round5(rng.range(-spec.headingJitter, spec.headingJitter)) : 0;
  const heading = norm360(point + jitter);
  const vsi = pitch === 0 ? 0 : Math.round((pitch * rng.range(spec.vsiPerDeg[0], spec.vsiPerDeg[1])) / 50) * 50;
  const altitude = Math.round(rng.range(1500, 9500) / 10) * 10;
  return { bank, pitch, heading, altitude, vsi };
}

const CAT_SIGN: Record<PitchCat, number> = { up: 1, level: 0, down: -1 };

/** A picture-pitch value for a category, scaled like the panel's own pitch. */
function pictureFor(bank: number, cat: PitchCat, absPitch: number, heading: number): Picture {
  return { bank, pitchCat: cat, pitchDeg: picturePitch(CAT_SIGN[cat] * absPitch), heading: norm360(heading) };
}

/** The "other" value of each feature for this item. */
function alternatives(rng: Rng, spec: LevelSpec, panel: PanelState, cat: PitchCat) {
  const bankAlt = -panel.bank;
  let pitchAlt: PitchCat;
  if (cat === 'level') pitchAlt = rng.bool() ? 'up' : 'down';
  else if (rng.bool(spec.pitchToLevelP)) pitchAlt = 'level';
  else pitchAlt = cat === 'up' ? 'down' : 'up';
  const headingChoices = [180, 90, -90].map((d) => norm360(panel.heading + d)).filter(drawable);
  const headingAlt = rng.pick(headingChoices);
  return { bankAlt, pitchAlt, headingAlt };
}

type Built = { options: Picture[]; design: Design };

function buildOptions(rng: Rng, spec: LevelSpec, panel: PanelState, cat: PitchCat): Built {
  const design = pickWeighted(rng, spec.designs);
  const absPitch = Math.abs(panel.pitch) || (spec.pitch[0] + spec.pitch[1]) / 2;
  const alt = alternatives(rng, spec, panel, cat);
  const val = (dim: Dim, flip: boolean) =>
    dim === 'bank'
      ? flip
        ? alt.bankAlt
        : panel.bank
      : dim === 'pitch'
        ? flip
          ? alt.pitchAlt
          : cat
        : flip
          ? alt.headingAlt
          : panel.heading;
  const make = (fb: boolean, fp: boolean, fh: boolean) =>
    pictureFor(val('bank', fb) as number, val('pitch', fp) as PitchCat, absPitch, val('heading', fh) as number);

  if (design === 'half') {
    // 2^(3−1): every distractor flips exactly two features; each feature splits 2/2.
    return { design, options: [make(false, false, false), make(true, true, false), make(true, false, true), make(false, true, true)] };
  }
  if (design === 'factorial') {
    const pairs: Array<[Dim, Dim]> = [
      ['bank', 'pitch'],
      ['bank', 'heading'],
      ['pitch', 'heading'],
    ];
    const [d1, d2] = rng.pick(pairs);
    const f = (dim: Dim, a: boolean, b: boolean) => (dim === d1 ? a : dim === d2 ? b : false);
    const opts = [
      [false, false],
      [true, false],
      [false, true],
      [true, true],
    ].map(([a, b]) => make(f('bank', a!, b!), f('pitch', a!, b!), f('heading', a!, b!)));
    return { design, options: opts };
  }
  // 'headings': four directions, same bank and pitch. Needs a diagonal heading.
  const hs = [0, 90, 180, 270].map((d) => norm360(panel.heading + d));
  if (!hs.every(drawable)) throw new Retry('headings design needs a diagonal heading');
  return { design, options: hs.map((h) => pictureFor(panel.bank, cat, absPitch, h)) };
}

class Retry extends Error {}

/** Why a built item is not acceptable (null = fine). */
export function itemIssue(item: Pick<Item, 'panel' | 'options' | 'correctIndex' | 'instruments' | 'camElev'>): string | null {
  const elev = item.camElev;
  const showVsi = item.instruments.includes('vsi');
  const matching = item.options.map((o, i) => (mismatches(o, item.panel, showVsi).length === 0 ? i : -1)).filter((i) => i >= 0);
  if (matching.length !== 1 || matching[0] !== item.correctIndex) return `matching options ${matching.join(',')}`;
  const c = item.options[item.correctIndex]!;
  for (const [i, o] of item.options.entries()) {
    if (!drawable(o.heading)) return `option ${i} faces straight toward/away`;
    if (!pictureReadable(o, elev)) return `option ${i} seen edge-on`;
    if (i === item.correctIndex) continue;
    const vis =
      Math.abs(o.bank - c.bank) >= VISIBLE.bank ||
      (o.pitchCat !== c.pitchCat && Math.abs(o.pitchDeg - c.pitchDeg) >= VISIBLE.pitchDeg) ||
      Math.abs(headingDelta(o.heading, c.heading)) >= VISIBLE.heading;
    if (!vis) return `option ${i} too close in features`;
    if (keypointDistance({ ...o, pitch: o.pitchDeg }, { ...c, pitch: c.pitchDeg }, elev) < VISIBLE.keypoint)
      return `option ${i} looks too similar on screen`;
  }
  // Every pair of options must also look different from each other.
  for (let i = 0; i < item.options.length; i++)
    for (let j = i + 1; j < item.options.length; j++) {
      const a = item.options[i]!;
      const b = item.options[j]!;
      if (keypointDistance({ ...a, pitch: a.pitchDeg }, { ...b, pitch: b.pitchDeg }, elev) < VISIBLE.keypoint)
        return `options ${i},${j} look alike`;
    }
  return null;
}

/**
 * Build one item from its own seed. Retries use a derived seeded RNG, so a
 * seed always replays the same item; there is no silent fallback.
 */
export function makeItem(seed: number, difficulty: Difficulty, number: number, answerSlot: number): Item {
  const spec = LEVELS[difficulty];
  const hasVsi = spec.instruments.includes('vsi');
  for (let attempt = 0; attempt < 60; attempt++) {
    const rng = makeRng((seed ^ Math.imul(attempt, 0x9e3779b1)) >>> 0);
    try {
      const panel = makePanel(rng, spec);
      const cat = pitchCatOf(panel.pitch, hasVsi ? panel.vsi : undefined);
      const built = buildOptions(rng, spec, panel, cat);
      // options[0] is correct; move it to the requested slot, shuffle the rest.
      const rest = rng.shuffle(built.options.slice(1));
      const options = [...rest.slice(0, answerSlot), built.options[0]!, ...rest.slice(answerSlot)];
      const item: Item = {
        number,
        seed,
        panel,
        instruments: spec.instruments,
        options,
        correctIndex: answerSlot,
        camElev: bestElevation(options),
        design: built.design,
        diffs: options.map((o) => mismatches(o, panel, hasVsi)),
      };
      if (itemIssue(item) === null) return item;
    } catch (e) {
      if (!(e instanceof Retry)) throw e;
    }
  }
  throw new Error(`instrument-reading: no valid item for seed ${seed} (${difficulty})`);
}

/** Balanced answer slots: each of A–D used ⌊n/4⌋ or ⌈n/4⌉ times, in shuffled order. */
export function answerSlots(rng: Rng, n: number): number[] {
  const deck: number[] = [];
  while (deck.length < n) deck.push(...rng.shuffle([0, 1, 2, 3]));
  return rng.shuffle(deck.slice(0, n));
}

export function itemSignature(it: Item): string {
  const p = it.panel;
  return `${p.bank}|${p.pitch}|${p.heading}|${it.design}`;
}

export function generateSession(seed: number, count: number, difficulty: Difficulty): Session {
  const rng = makeRng(seed);
  const slots = answerSlots(rng, count);
  const seen = new Set<string>();
  const items: Item[] = [];
  for (let i = 0; i < count; i++) {
    // A few seeded redraws keep two items of a session from repeating a panel.
    let it = makeItem(rng.int(1, 0x7fffffff), difficulty, i + 1, slots[i]!);
    for (let r = 0; r < 8 && seen.has(itemSignature(it)); r++)
      it = makeItem(rng.int(1, 0x7fffffff), difficulty, i + 1, slots[i]!);
    seen.add(itemSignature(it));
    items.push(it);
  }
  return { seed, difficulty, items };
}

/** Preview signature for fresh-seed picking. */
export function sessionSignature(s: Session): string {
  return s.items.map(itemSignature).join(';');
}
