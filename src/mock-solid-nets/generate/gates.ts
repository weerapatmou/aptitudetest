// Readability gates in rendered px. The smallest place an item is drawn is
// a 390 px phone: the net in a ~340×200 px box and each option in a ~100 px
// square. Everything is checked at those sizes.

import type { V3 } from '@/net-folding/geom/vec';
import { minWidth2, type P2 } from '../geom/poly';
import { project, screenBounds } from '../geom/view';
import type { DesignGeo, Net, Option } from '../types';

/** Smallest option box (px) — a third of a 390 px phone. */
export const OPTION_PX = 108;
/** Smallest net box (px) on a phone. */
export const NET_PX = { w: 340, h: 200 } as const;
/** Padding inside an option box, in solid units, around the largest drawing. */
export const OPTION_PAD = 0.08;

export const GATE = {
  /** A seen face is at least this wide on screen. */
  faceMinPx: 12,
  /** A filled design part is at least this wide on screen. */
  fillMinPx: 4.5,
  /** A line design is at least this long on screen. */
  lineMinPx: 12,
  /** A wrongly turned design sits at least this far (px) from where it should be. */
  turnDiffPx: 8,
  /** Narrowest net face. */
  netFaceMinPx: 18,
  /** A filled design part on the net. */
  netFillMinPx: 6,
} as const;

/** Largest drawing extent (units) among options — sets one shared scale per item. */
export function optionExtent(options: Pick<Option, 'solid'>[]): number {
  let e = 0;
  for (const o of options) {
    const b = screenBounds(o.solid.faces.map((f) => f.verts));
    e = Math.max(e, b.maxX - b.minX, b.maxY - b.minY);
  }
  return e * (1 + 2 * OPTION_PAD);
}

const proj = (vs: V3[]): P2[] => vs.map(project);

/** Px size checks for one drawing at `pxPerUnit`: null when readable, else what fails. */
export function drawingReadable(o: Pick<Option, 'solid' | 'visible'>, pxPerUnit: number): string | null {
  for (const v of o.visible) {
    const f = o.solid.faces[v]!;
    if (minWidth2(proj(f.verts)) * pxPerUnit < GATE.faceMinPx) return 'face';
    const g = geoReadable(f.geo, pxPerUnit, proj);
    if (g) return `${f.kind} ${g}`;
  }
  return null;
}

function geoReadable(g: DesignGeo, k: number, to2: (vs: V3[]) => P2[]): string | null {
  for (const fill of g.fills) if (minWidth2(to2(fill)) * k < GATE.fillMinPx) return 'fill';
  for (const [a, b] of g.lines) {
    const [p, q] = to2([a, b]);
    if (Math.hypot(q![0] - p![0], q![1] - p![1]) * k < GATE.lineMinPx) return 'line';
  }
  return null;
}

/** Px distance between two designs as drawn (max over parts of the nearest-vertex distance). */
export function geoDiffPx(a: DesignGeo, b: DesignGeo, pxPerUnit: number): number {
  const pa = [...a.fills.flat(), ...a.lines.flat()].map(project);
  const pb = [...b.fills.flat(), ...b.lines.flat()].map(project);
  if (!pa.length || !pb.length) return Infinity;
  const one = (xs: P2[], ys: P2[]) => Math.max(...xs.map((p) => Math.min(...ys.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])))));
  return Math.max(one(pa, pb), one(pb, pa)) * pxPerUnit;
}

/** px per unit when the net fills the phone box. */
export function netScale(net: Net): number {
  const xs = net.faces.flatMap((f) => f.poly.map((v) => v[0]));
  const ys = net.faces.flatMap((f) => f.poly.map((v) => v[1]));
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  return Math.min(NET_PX.w / w, NET_PX.h / h);
}

/** Every net face and every design on it is big enough on a phone. */
export function netReadable(net: Net): boolean {
  const k = netScale(net);
  const flat = (vs: V3[]): P2[] => vs.map((v) => [v[0], v[1]]);
  for (const f of net.faces) {
    if (minWidth2(flat(f.poly)) * k < GATE.netFaceMinPx) return false;
    for (const fill of f.geo.fills) if (minWidth2(flat(fill)) * k < GATE.netFillMinPx) return false;
  }
  return true;
}
