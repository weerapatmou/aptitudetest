// Procedural pictograms: a solid body with ink parts attached to it and
// white holes or notches cut into it, on a 12 × 12 half-unit grid. Nothing is
// drawn from a picture; every glyph is composed from primitives and then
// gated for readability (no hairlines, every element visible, asymmetric).

import type { Rng } from '@/rotation-puzzle/generate/rng';
import type { LevelSpec } from '../difficulty';
import { GRID, type El, type Glyph, type ShapeKind } from '../types';
import { elBox, insideEl } from './shapes';
import {
  PX_PER_U2,
  components,
  diffCount,
  diffCountWin,
  inkOf,
  mirrorRaster,
  FULL,
  grow,
  rasterize,
  thinCount,
  thinMap,
  countIn,
  winOf,
  type Raster,
  type Win,
} from './raster';

export const snap = (v: number) => Math.round(v * 2) / 2;

/** Glyph elements stay inside this margin of the 12 × 12 canvas. */
export const MARGIN = 0.5;

export function inBounds(e: El, margin = MARGIN): boolean {
  const b = elBox(e);
  return b[0] >= margin - 1e-9 && b[1] >= margin - 1e-9 && b[2] <= GRID - margin + 1e-9 && b[3] <= GRID - margin + 1e-9;
}

// ── readability gates ────────────────────────────────────────────────────────

/** Thin ink or thin paper gaps (< 3 raster px, 0.5 u) allowed, px (≈ 0.67 u²: triangle tips only). */
export const THIN_MAX = 24;
/** Every element changes at least this much when removed, px. */
export const VISIBLE_MIN = 1 * PX_PER_U2;

/** Rejection counts, for tuning. */
export type Diag = Record<string, number>;

export type Thin = { ink: number; paper: number };

export type GlyphStats = {
  raster: Raster;
  ink: number;
  asym: number;
  parts: number;
  thin: Thin;
  /** Where the model's thin ink / paper pixels are, for re-counting around a change. */
  thinInk: Raster;
  thinPaper: Raster;
};

/** Thin ink and thin paper pixels of a raster (inside a window). */
export function thinOf(r: Raster, win: Win = FULL): Thin {
  return { ink: thinCount(r, 1, win), paper: thinCount(r, 1, win, true) };
}

/** Readability of any glyph shown on the sheet (models and distractors alike). */
export function readable(g: Glyph, r: Raster = rasterize(g)): boolean {
  if (!g.els.every((e) => inBounds(e, 0.25))) return false;
  const t = thinOf(r);
  return t.ink <= THIN_MAX && t.paper <= THIN_MAX;
}

/**
 * `readable` for a candidate that differs from the model only inside `win`:
 * thin pixels are re-counted around the change only (same result).
 */
export function readableAfter(g: Glyph, r: Raster, model: GlyphStats, win: Win): boolean {
  if (win === FULL) return readable(g, r);
  if (!g.els.every((e) => inBounds(e, 0.25))) return false;
  const w = grow(win, 2);
  const after = thinOf(r, w);
  return (
    model.thin.ink - countIn(model.thinInk, w) + after.ink <= THIN_MAX && model.thin.paper - countIn(model.thinPaper, w) + after.paper <= THIN_MAX
  );
}

/** Pixels that change if element `i` is left out. */
export function ownPx(g: Glyph, i: number, base: Raster = rasterize(g)): number {
  if (g.mirror) return diffCount(base, rasterize({ ...g, els: g.els.filter((_, j) => j !== i) }));
  const win = winOf(elBox(g.els[i]!), 2);
  return diffCountWin(base, rasterize({ ...g, els: g.els.filter((_, j) => j !== i) }, win), win);
}

// ── element builders ────────────────────────────────────────────────────────

function el(p: Omit<El, 'id'>): El {
  return { id: 0, ...p };
}

function makeBody(kind: ShapeKind, rng: Rng, big: boolean): El {
  const off = () => snap(rng.range(-1, 1));
  const sz = sizer(rng, big);
  switch (kind) {
    case 'disc': {
      const w = sz([6, 7, 8]);
      return el({ role: 'body', kind, cx: 6 + off(), cy: 6 + off(), w, h: w, rot: 0, ink: true });
    }
    case 'half': {
      const w = sz([8, 9, 10]);
      return el({ role: 'body', kind, cx: 6 + off(), cy: 6 + off(), w, h: w / 2, rot: rng.int(0, 4), ink: true });
    }
    case 'trap': {
      const w = sz([6, 7, 8]);
      const h = sz([4, 5, 6]);
      return el({ role: 'body', kind, cx: 6 + off(), cy: 6 + off(), w, h, rot: rng.int(0, 4), ink: true });
    }
    default: {
      const w = sz([5, 6, 7, 8]);
      let h = sz([4, 5, 6, 7]);
      if (h === w) h = w - 1;
      return el({ role: 'body', kind, cx: 6 + off(), cy: 6 + off(), w, h, rot: rng.int(0, 2), ink: true });
    }
  }
}

/** Where a ray from the body centre at angle `a` leaves the body. */
function boundary(body: El, a: number): [number, number] {
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  let t = 0;
  while (t < 9 && insideEl(body, body.cx + dx * t, body.cy + dy * t)) t += 0.1;
  return [body.cx + dx * t, body.cy + dy * t];
}

/** Size picker: the upper half of each size list when `big` (Easy: large, salient parts). */
function sizer(rng: Rng, big: boolean) {
  return <T>(list: T[]): T => rng.pick(big ? list.slice(Math.floor(list.length / 2)) : list);
}

type PartKind = 'disc' | 'square' | 'bar' | 'tri' | 'rtri' | 'ring' | 'arc' | 'dots' | 'ticks';

function makePart(kind: PartKind, body: El, rng: Rng, big: boolean): El | null {
  const sz = sizer(rng, big);
  const a = rng.range(0, Math.PI * 2);
  const [bx, by] = boundary(body, a);
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  // Radial axis rotation: which quarter turn points "outwards".
  const out = Math.abs(ux) > Math.abs(uy) ? (ux > 0 ? 1 : 3) : uy > 0 ? 2 : 0;
  const float = rng.bool(0.22);
  const place = (size: number, push: number): [number, number] => {
    const d = float ? size / 2 + rng.pick([1, 1.5]) : push;
    return [snap(bx + ux * d), snap(by + uy * d)];
  };
  switch (kind) {
    case 'disc': {
      const w = sz([1.5, 2, 2.5, 3]);
      const [cx, cy] = place(w, rng.range(0, w * 0.4));
      return el({ role: 'part', kind: 'disc', cx, cy, w, h: w, rot: 0, ink: true });
    }
    case 'square': {
      const w = sz([1.5, 2, 2.5]);
      const [cx, cy] = place(w, rng.range(0, w * 0.4));
      return el({ role: 'part', kind: 'rect', cx, cy, w, h: w, rot: 0, ink: true });
    }
    case 'bar': {
      // A leg / antenna along the outward axis.
      const len = sz([2.5, 3, 3.5, 4]);
      const w = rng.pick([1, 1, 1.5]);
      const radialX = out === 1 || out === 3;
      const d = len / 2 - 0.5;
      const cx = snap(bx + (radialX ? Math.sign(ux) * d : 0));
      const cy = snap(by + (radialX ? 0 : Math.sign(uy) * d));
      return el({ role: 'part', kind: 'rect', cx, cy, w: radialX ? len : w, h: radialX ? w : len, rot: 0, ink: true });
    }
    case 'tri':
    case 'rtri': {
      const w = sz([2, 2.5, 3]);
      const h = sz([2, 2.5, 3]);
      const [cx, cy] = place(Math.max(w, h), rng.range(0.25, h * 0.5));
      const rot = kind === 'tri' ? out : rng.int(0, 4);
      return el({ role: 'part', kind, cx, cy, w, h, rot, ink: true });
    }
    case 'ring': {
      const w = sz([3, 3.5, 4]);
      const [cx, cy] = place(w, rng.range(w * 0.25, w * 0.5));
      return el({ role: 'part', kind: 'ring', cx, cy, w, h: w, rot: 0, ink: true, t: 1 });
    }
    case 'arc': {
      const w = sz([3, 4, 5]);
      const [cx, cy] = place(w, rng.range(0, w * 0.35));
      return el({ role: 'part', kind: 'arc', cx, cy, w, h: w / 2, rot: out, ink: true, t: 1 });
    }
    case 'dots':
    case 'ticks': {
      const n = rng.int(2, 5);
      const sub = kind === 'dots' ? 'disc' : 'rect';
      const sw = kind === 'dots' ? sz([1, 1.25, 1.5]) : 1;
      const sh = kind === 'dots' ? sw : sz([1.5, 2, 2.5]);
      const gap = kind === 'dots' ? sw + rng.pick([0.75, 1]) : rng.pick([1.75, 2]);
      // The row runs along the body edge, just outside it.
      const along = out === 0 || out === 2 ? 0 : 1;
      const len = (n - 1) * gap;
      const d = (kind === 'dots' ? sw : sh) / 2 + rng.pick([0.5, 1]);
      let cx = bx + ux * d;
      let cy = by + uy * d;
      if (along === 0) cx -= len / 2;
      else cy -= len / 2;
      return el({ role: 'part', kind: 'group', cx: snap(cx), cy: snap(cy), w: 0, h: 0, rot: along, ink: true, n, gap, sub, sw, sh });
    }
  }
}

type HoleKind = 'disc' | 'square' | 'tri' | 'windows' | 'slot';

function makeHole(kind: HoleKind, body: El, rng: Rng, big: boolean): El | null {
  const sz = sizer(rng, big);
  const notch = kind !== 'windows' && rng.bool(0.35);
  let cx: number;
  let cy: number;
  if (notch) {
    const [bx, by] = boundary(body, rng.range(0, Math.PI * 2));
    cx = snap(bx);
    cy = snap(by);
  } else {
    const b = elBox(body);
    cx = snap(rng.range(b[0] + 1.5, b[2] - 1.5));
    cy = snap(rng.range(b[1] + 1.5, b[3] - 1.5));
  }
  switch (kind) {
    case 'disc': {
      const w = sz([1.5, 2, 2.5]);
      return el({ role: 'hole', kind: 'disc', cx, cy, w, h: w, rot: 0, ink: false });
    }
    case 'square': {
      const w = sz([1.5, 2]);
      return el({ role: 'hole', kind: 'rect', cx, cy, w, h: w, rot: 0, ink: false });
    }
    case 'slot': {
      const long = sz([2.5, 3]);
      const v = rng.bool();
      return el({ role: 'hole', kind: 'rect', cx, cy, w: v ? 1 : long, h: v ? long : 1, rot: 0, ink: false });
    }
    case 'tri':
      return el({ role: 'hole', kind: rng.bool() ? 'tri' : 'rtri', cx, cy, w: 2, h: 2, rot: rng.int(0, 4), ink: false });
    case 'windows': {
      const n = rng.int(2, 4);
      const sw = sz([1, 1.25]);
      const gap = sw + rng.pick([0.75, 1]);
      const rot = rng.int(0, 2);
      const len = (n - 1) * gap;
      return el({
        role: 'hole',
        kind: 'group',
        cx: snap(rot === 0 ? cx - len / 2 : cx),
        cy: snap(rot === 0 ? cy : cy - len / 2),
        w: 0,
        h: 0,
        rot,
        ink: false,
        n,
        gap,
        sub: rng.bool(0.6) ? 'rect' : 'disc',
        sw,
        sh: sw,
      });
    }
  }
}

const PART_KINDS: PartKind[] = ['disc', 'square', 'bar', 'tri', 'rtri', 'ring', 'arc'];
const HOLE_KINDS: HoleKind[] = ['disc', 'square', 'tri', 'slot'];

/**
 * One model glyph for the level, or null when this attempt fails a gate
 * (the caller retries with a derived seed).
 */
export function makeModel(spec: LevelSpec, rng: Rng, avoidBody?: ShapeKind, diag?: Diag): { glyph: Glyph; stats: GlyphStats } | null {
  const no = (why: string) => {
    if (diag) diag[why] = (diag[why] ?? 0) + 1;
    return null;
  };
  const bodies = spec.bodies.filter((b) => b !== avoidBody);
  const body = makeBody(rng.pick(bodies.length ? bodies : spec.bodies), rng, spec.bigBody);
  if (!inBounds(body)) return no('body bounds');
  const nParts = rng.int(spec.parts[0], spec.parts[1] + 1);
  const nHoles = rng.int(spec.holes[0], spec.holes[1] + 1);
  const group = rng.bool(spec.groupP) ? (rng.bool(0.7) ? 'part' : 'hole') : null;

  const parts: El[] = [];
  const kinds = rng.shuffle(PART_KINDS);
  for (let i = 0; i < nParts; i++) {
    const k: PartKind = group === 'part' && i === 0 ? (rng.bool(0.6) ? 'dots' : 'ticks') : kinds[i % kinds.length]!;
    let placed: El | null = null;
    for (let tries = 0; tries < 20 && !placed; tries++) {
      const p = makePart(k, body, rng, spec.bigParts);
      if (!p || !inBounds(p)) continue;
      // Parts keep apart from each other (≥ 0.5 u between boxes).
      const pb = elBox(p);
      const clash = parts.some((q) => {
        const qb = elBox(q);
        return pb[0] < qb[2] + 0.5 && qb[0] < pb[2] + 0.5 && pb[1] < qb[3] + 0.5 && qb[1] < pb[3] + 0.5;
      });
      if (!clash) placed = p;
    }
    if (!placed) return no('part place');
    parts.push(placed);
  }
  const holes: El[] = [];
  const hk = rng.shuffle(HOLE_KINDS);
  for (let i = 0; i < nHoles; i++) {
    const k: HoleKind = group === 'hole' && i === 0 ? 'windows' : hk[i % hk.length]!;
    let placed: El | null = null;
    for (let tries = 0; tries < 20 && !placed; tries++) {
      const h = makeHole(k, body, rng, spec.bigParts);
      if (!h || !inBounds(h)) continue;
      const hb = elBox(h);
      // Holes keep 0.75 u from each other and 0.25 u from the parts' boxes.
      const clash = [...holes, ...parts].some((q) => {
        const qb = elBox(q);
        const g = q.ink ? 0.25 : 0.75;
        return hb[0] < qb[2] + g && qb[0] < hb[2] + g && hb[1] < qb[3] + g && qb[1] < hb[3] + g;
      });
      if (!clash) placed = h;
    }
    if (!placed) return no('hole place');
    holes.push(placed);
  }
  // Ids are positions in painter's order, so a seed always replays the same glyph.
  const glyph: Glyph = { els: [body, ...parts, ...holes].map((e, id) => ({ ...e, id })) };
  const stats = modelStats(glyph, spec, diag);
  return stats ? { glyph, stats } : null;
}

/** All model gates; null when one fails. */
export function modelStats(glyph: Glyph, spec: Pick<LevelSpec, 'minAsym' | 'inkU2'>, diag?: Diag): GlyphStats | null {
  const no = (why: string) => {
    if (diag) diag[why] = (diag[why] ?? 0) + 1;
    return null;
  };
  const raster = rasterize(glyph);
  const ink = inkOf(raster);
  const u2 = ink / PX_PER_U2;
  if (u2 < spec.inkU2[0] || u2 > spec.inkU2[1]) return no('ink area');
  for (let i = 0; i < glyph.els.length; i++) {
    const e = glyph.els[i]!;
    const own = ownPx(glyph, i, raster);
    if (own < VISIBLE_MIN) return no(`hidden ${e.role}`);
    // A part must mostly show, not hide behind the body.
    if (e.role === 'part' && own < 0.35 * partArea(e) * PX_PER_U2) return no('part covered');
  }
  const asym = diffCount(raster, mirrorRaster(raster)) / ink;
  if (asym < spec.minAsym) return no('symmetric');
  const parts = components(raster);
  if (parts > 3) return no('scattered');
  if (!glyph.els.every((e) => inBounds(e, 0.25))) return no('bounds');
  const thinInk = thinMap(raster, 1);
  const thinPaper = thinMap(raster, 1, FULL, true);
  const thin = { ink: inkOf(thinInk), paper: inkOf(thinPaper) };
  if (thin.ink > THIN_MAX || thin.paper > THIN_MAX) return no('thin');
  return { raster, ink, asym, parts, thin, thinInk, thinPaper };
}

/** Nominal area of an element, square units (for the "mostly visible" gate). */
export function partArea(e: El): number {
  const one = (k: El['kind'], w: number, h: number, t = 1): number => {
    switch (k) {
      case 'disc':
        return (Math.PI * w * w) / 4;
      case 'half':
        return (Math.PI * w * w) / 8;
      case 'tri':
      case 'rtri':
        return (w * h) / 2;
      case 'trap':
        return ((w + w * 0.55) / 2) * h;
      case 'ring':
        return Math.PI * ((w / 2) ** 2 - (w / 2 - t) ** 2);
      case 'arc':
        return (Math.PI * ((w / 2) ** 2 - (w / 2 - t) ** 2)) / 2;
      default:
        return w * h;
    }
  };
  if (e.kind === 'group') return (e.n ?? 1) * one(e.sub ?? 'disc', e.sw ?? 1, e.sh ?? 1);
  return one(e.kind, e.w, e.h, e.t);
}
