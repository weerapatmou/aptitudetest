import { rotateSolid } from './geom/solids';
import type { V3 } from './geom/vec';
import { OBLIQUE, TOP, project, type Camera } from './geom/view';
import type { Face3, Net, NetItem, SolidView } from './types';

/** Intrinsic SVG sizes (CSS px). Every option of an item shares one px-per-unit scale. */
export const OPTION_BOX = 150;
export const NET_OPTION_BOX = { w: 300, h: 210 };
export const STEM_NET_BOX = { w: 380, h: 270 };
export const STEM_VIEW_BOX = 210;
const PAD = 10;

/** Glyph width as a fraction of the unit edge, per face shape. */
export const GLYPH_SIZE = 0.62;
export const TRIANGLE_GLYPH_SIZE = 0.4;
export const glyphSizeFor = (f: { verts: unknown[] }) => (f.verts.length === 3 ? TRIANGLE_GLYPH_SIZE : GLYPH_SIZE);

export type Bounds = { minX: number; minY: number; maxX: number; maxY: number };

export function boundsOf(pts: [number, number][]): Bounds {
  return {
    minX: Math.min(...pts.map((p) => p[0])),
    minY: Math.min(...pts.map((p) => p[1])),
    maxX: Math.max(...pts.map((p) => p[0])),
    maxY: Math.max(...pts.map((p) => p[1])),
  };
}

const projectAll = (cam: Camera, faces: { verts: V3[] }[]) => faces.flatMap((f) => f.verts.map((v) => project(cam, v)));

export const viewBounds = (v: SolidView): Bounds => boundsOf(projectAll(OBLIQUE, rotateSolid(v.solid, v.pose).faces));
export const netBounds = (n: Net): Bounds => boundsOf(projectAll(TOP, n.faces.map((f) => ({ verts: f.poly }))));

const fit = (b: Bounds, w: number, h: number) => Math.min((w - 2 * PAD) / (b.maxX - b.minX), (h - 2 * PAD) / (b.maxY - b.minY));

/** Smallest glyph on the solid, in units. */
const minGlyph = (faces: Face3[]) => Math.min(...faces.map(glyphSizeFor));

export type ItemLayout = {
  /** px per unit shared by all four options. */
  optionScale: number;
  /** px per unit of the stem (the net, or the solid in a reverse item). */
  stemScale: number;
  /** Smallest glyph, in px, across stem and options. */
  minGlyphPx: number;
};

export function itemLayout(item: NetItem): ItemLayout {
  const g = minGlyph(item.truth.faces);
  if (item.direction === 'forward') {
    const optionScale = Math.min(...item.options.map((o) => fit(viewBounds(o), OPTION_BOX, OPTION_BOX)));
    const stemScale = Math.min(70, fit(netBounds(item.net), STEM_NET_BOX.w, STEM_NET_BOX.h));
    return { optionScale, stemScale, minGlyphPx: g * Math.min(optionScale, stemScale) };
  }
  const optionScale = Math.min(...item.options.map((n) => fit(netBounds(n), NET_OPTION_BOX.w, NET_OPTION_BOX.h)));
  const stemScale = fit(viewBounds(item.stem), STEM_VIEW_BOX, STEM_VIEW_BOX);
  return { optionScale, stemScale, minGlyphPx: g * Math.min(optionScale, stemScale) };
}
