// Exact geometry of the glyph primitives: a point-inside test (for the
// verification raster) and SVG path data (for drawing), both from the same
// local-frame definitions so the picture and the proof agree.

import { GRID, type El, type Glyph } from '../types';

const r2 = (n: number) => Math.round(n * 1000) / 1000;

/** Rotate a vector by k quarter turns clockwise (screen coordinates, y down). */
export function rotQ(x: number, y: number, k: number): [number, number] {
  const q = ((k % 4) + 4) % 4;
  if (q === 0) return [x, y];
  if (q === 1) return [-y, x];
  if (q === 2) return [-x, -y];
  return [y, -x];
}

/** One sub-shape placement of an element: its kind, size, centre and turn. */
export type Prim = { kind: El['kind']; w: number; h: number; t?: number; cx: number; cy: number; rot: number; flip?: boolean };

/** A group expands to its sub-shapes; every other element is one primitive. */
export function prims(e: El): Prim[] {
  if (e.kind !== 'group') return [{ kind: e.kind, w: e.w, h: e.h, t: e.t, cx: e.cx, cy: e.cy, rot: e.rot, flip: e.flip }];
  const n = e.n ?? 1;
  const gap = e.gap ?? 2;
  const out: Prim[] = [];
  for (let i = 0; i < n; i++) {
    const [dx, dy] = rotQ(i * gap, 0, e.rot);
    out.push({ kind: e.sub ?? 'disc', w: e.sw ?? 1, h: e.sh ?? e.sw ?? 1, cx: e.cx + dx, cy: e.cy + dy, rot: e.rot });
  }
  return out;
}

/** Point inside a primitive, in its local rot-0 frame centred on (0, 0). */
export function insideLocal(p: Prim, x: number, y: number): boolean {
  const { w, h } = p;
  switch (p.kind) {
    case 'rect':
      return Math.abs(x) <= w / 2 && Math.abs(y) <= h / 2;
    case 'rrect': {
      const rr = Math.min(w, h) * 0.3;
      const ax = Math.abs(x);
      const ay = Math.abs(y);
      if (ax > w / 2 || ay > h / 2) return false;
      const qx = ax - (w / 2 - rr);
      const qy = ay - (h / 2 - rr);
      if (qx <= 0 || qy <= 0) return true;
      return qx * qx + qy * qy <= rr * rr;
    }
    case 'disc':
      return x * x + y * y <= (w / 2) * (w / 2);
    case 'half': {
      const r = w / 2;
      const yy = y - h / 2;
      return yy <= 0 && x * x + yy * yy <= r * r;
    }
    case 'trap': {
      if (Math.abs(y) > h / 2) return false;
      const f = (y + h / 2) / h; // 0 at the top, 1 at the base
      const half = (w * 0.55) / 2 + ((w - w * 0.55) / 2) * f;
      return Math.abs(x) <= half;
    }
    case 'tri': {
      if (Math.abs(y) > h / 2) return false;
      const f = (y + h / 2) / h;
      return Math.abs(x) <= (w / 2) * f;
    }
    case 'rtri': {
      if (x < -w / 2 || y > h / 2) return false;
      return (x + w / 2) / w + (h / 2 - y) / h <= 1;
    }
    case 'ring': {
      const r = w / 2;
      const ri = r - (p.t ?? 1);
      const d = x * x + y * y;
      return d <= r * r && d >= ri * ri;
    }
    case 'arc': {
      const r = w / 2;
      const ri = r - (p.t ?? 1);
      const yy = y - h / 2;
      if (yy > 0) return false;
      const d = x * x + yy * yy;
      return d <= r * r && d >= ri * ri;
    }
    default:
      return false;
  }
}

/**
 * World → local map of a primitive as plain coefficients, so the raster loop
 * allocates nothing per pixel: lx = a·dx + b·dy, ly = c·dx + d·dy.
 */
export function localMap(p: Prim): { a: number; b: number; c: number; d: number } {
  const k = (4 - p.rot) % 4;
  const [ax, ay] = rotQ(1, 0, k);
  const [bx, by] = rotQ(0, 1, k);
  const f = p.flip ? -1 : 1;
  return { a: ax * f, b: bx * f, c: ay, d: by };
}

export function insidePrim(p: Prim, x: number, y: number): boolean {
  const [lx, ly] = rotQ(x - p.cx, y - p.cy, 4 - p.rot);
  return insideLocal(p, p.flip ? -lx : lx, ly);
}

export function insideEl(e: El, x: number, y: number): boolean {
  for (const p of prims(e)) if (insidePrim(p, x, y)) return true;
  return false;
}

/** World bounding box [x0, y0, x1, y1] of a primitive. */
export function primBox(p: Prim): [number, number, number, number] {
  const odd = p.rot % 2 === 1;
  const bw = odd ? p.h : p.w;
  const bh = odd ? p.w : p.h;
  return [p.cx - bw / 2, p.cy - bh / 2, p.cx + bw / 2, p.cy + bh / 2];
}

export function elBox(e: El): [number, number, number, number] {
  let b: [number, number, number, number] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of prims(e)) {
    const q = primBox(p);
    b = [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[2]), Math.max(b[3], q[3])];
  }
  return b;
}

/** Local rot-0 SVG path of a primitive (centred on 0, 0). */
function localPath(p: Prim): { d: string; evenodd?: boolean } {
  const { w, h } = p;
  const hw = r2(w / 2);
  const hh = r2(h / 2);
  switch (p.kind) {
    case 'rect':
      return { d: `M${-hw} ${-hh}H${hw}V${hh}H${-hw}Z` };
    case 'rrect': {
      const rr = r2(Math.min(w, h) * 0.3);
      return {
        d:
          `M${r2(-hw + rr)} ${-hh}H${r2(hw - rr)}A${rr} ${rr} 0 0 1 ${hw} ${r2(-hh + rr)}` +
          `V${r2(hh - rr)}A${rr} ${rr} 0 0 1 ${r2(hw - rr)} ${hh}H${r2(-hw + rr)}` +
          `A${rr} ${rr} 0 0 1 ${-hw} ${r2(hh - rr)}V${r2(-hh + rr)}A${rr} ${rr} 0 0 1 ${r2(-hw + rr)} ${-hh}Z`,
      };
    }
    case 'disc':
      return { d: `M${-hw} 0A${hw} ${hw} 0 1 1 ${hw} 0A${hw} ${hw} 0 1 1 ${-hw} 0Z` };
    case 'half':
      return { d: `M${-hw} ${hh}A${hw} ${hw} 0 0 1 ${hw} ${hh}Z` };
    case 'trap': {
      const tw = r2((w * 0.55) / 2);
      return { d: `M${-tw} ${-hh}L${tw} ${-hh}L${hw} ${hh}L${-hw} ${hh}Z` };
    }
    case 'tri':
      return { d: `M0 ${-hh}L${hw} ${hh}L${-hw} ${hh}Z` };
    case 'rtri':
      return { d: `M${-hw} ${-hh}L${hw} ${hh}L${-hw} ${hh}Z` };
    case 'ring': {
      const ri = r2(w / 2 - (p.t ?? 1));
      return {
        d: `M${-hw} 0A${hw} ${hw} 0 1 1 ${hw} 0A${hw} ${hw} 0 1 1 ${-hw} 0ZM${-ri} 0A${ri} ${ri} 0 1 0 ${ri} 0A${ri} ${ri} 0 1 0 ${-ri} 0Z`,
        evenodd: true,
      };
    }
    case 'arc': {
      const ri = r2(w / 2 - (p.t ?? 1));
      return { d: `M${-hw} ${hh}A${hw} ${hw} 0 0 1 ${hw} ${hh}L${ri} ${hh}A${ri} ${ri} 0 0 0 ${-ri} ${hh}Z` };
    }
    default:
      return { d: '' };
  }
}

export type SvgPath = { d: string; transform: string; fill: 'ink' | 'paper'; evenodd?: boolean };

/** Paths of a glyph in painter's order, in glyph units (viewBox 0 0 GRID GRID). */
export function glyphPaths(g: Glyph): SvgPath[] {
  const out: SvgPath[] = [];
  for (const e of g.els)
    for (const p of prims(e)) {
      const { d, evenodd } = localPath(p);
      out.push({
        d,
        transform: `translate(${r2(p.cx)} ${r2(p.cy)})${p.rot ? ` rotate(${p.rot * 90})` : ''}${p.flip ? ' scale(-1 1)' : ''}`,
        fill: e.ink ? 'ink' : 'paper',
        evenodd,
      });
    }
  return out;
}

/** The group transform that mirrors a glyph left–right inside its viewBox. */
export const MIRROR_TRANSFORM = `translate(${GRID} 0) scale(-1 1)`;

/** A standalone SVG string (for the PDF sheet). */
export function glyphSvgString(g: Glyph, size: number, view: readonly [number, number, number] = [0, 0, GRID], extra = ''): string {
  const body = glyphPaths(g)
    .map(
      (p) =>
        `<path d="${p.d}" transform="${p.transform}" fill="${p.fill === 'ink' ? '#111' : '#fff'}"${p.evenodd ? ' fill-rule="evenodd"' : ''}/>`,
    )
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view.join(' ')} ${view[2]}" width="${size}" height="${size}" style="display:block;background:#fff">` +
    `<g${g.mirror ? ` transform="${MIRROR_TRANSFORM}"` : ''}>${body}</g>${extra}</svg>`
  );
}
