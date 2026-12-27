import type { AttrKey, FigName, PolygonFig, Scene } from '../types';

/**
 * Value domains.
 * - `cyclic`: values wrap (rotation, track place, corner, and the 3-level
 *   shade / size cycles).
 * - `bounded`: an integer range (copy count).
 * - `nominal`: labels with no order (which figure).
 */
export type Domain = { type: 'cyclic'; m: number } | { type: 'bounded'; lo: number; hi: number } | { type: 'nominal'; n: number };

export const POLY_N: Record<PolygonFig, number> = { triangle: 3, square: 4, pentagon: 5, hexagon: 6 };

export const COUNT_MIN = 1;
export const COUNT_MAX = 9;

export function isPolygon(f: FigName): f is PolygonFig {
  return f === 'triangle' || f === 'square' || f === 'pentagon' || f === 'hexagon';
}

export function domainOf(scene: Scene, key: AttrKey): Domain {
  switch (key) {
    case 'rot':
    case 'pos':
      return { type: 'cyclic', m: 8 };
    case 'shade':
    case 'size':
      return { type: 'cyclic', m: 3 };
    case 'mark': {
      const f = scene.kinds[0]!;
      if (!isPolygon(f)) throw new Error('mark needs a polygon');
      return { type: 'cyclic', m: POLY_N[f] };
    }
    case 'count':
      return { type: 'bounded', lo: COUNT_MIN, hi: COUNT_MAX };
    case 'kind':
      return { type: 'nominal', n: scene.kinds.length };
  }
}

/** All values of a domain. */
export function domainValues(d: Domain): number[] {
  const out: number[] = [];
  if (d.type === 'cyclic') for (let v = 0; v < d.m; v++) out.push(v);
  else if (d.type === 'bounded') for (let v = d.lo; v <= d.hi; v++) out.push(v);
  else for (let v = 0; v < d.n; v++) out.push(v);
  return out;
}

/** Representative of a cyclic difference in (−m/2, m/2]. */
export function rep(d: number, m: number): number {
  let r = ((d % m) + m) % m;
  if (r > m / 2) r -= m;
  return r;
}

/** b − a in the domain's terms (NaN for different nominal labels). */
export function diff(dom: Domain, a: number, b: number): number {
  if (dom.type === 'cyclic') return rep(b - a, dom.m);
  if (dom.type === 'bounded') return b - a;
  return a === b ? 0 : NaN;
}

/** v + d in the domain, or null when it leaves a bounded range. */
export function add(dom: Domain, v: number, d: number): number | null {
  if (dom.type === 'cyclic') return (((v + d) % dom.m) + dom.m) % dom.m;
  if (dom.type === 'bounded') {
    const x = v + d;
    return x >= dom.lo && x <= dom.hi ? x : null;
  }
  return d === 0 ? v : null;
}

/**
 * Attributes a template draws, given its figure family. The first entries are
 * the ones a rule may act on; `kind` is added for interleaved items.
 */
export function templateAttrs(scene: Scene): AttrKey[] {
  const { template, family } = scene;
  const out: AttrKey[] = [];
  if (scene.kinds.length > 1) out.push('kind');
  switch (template) {
    case 'centre':
      out.push(family === 'polygon' ? 'mark' : 'rot', 'size', 'shade');
      break;
    case 'orbit':
      out.push('pos', family === 'polygon' ? 'mark' : 'rot', 'shade');
      break;
    case 'grid':
      out.push('pos', 'rot', 'shade');
      break;
    case 'pips':
      out.push('count', 'shade');
      if (family === 'oriented') out.push('rot');
      break;
  }
  return out;
}
