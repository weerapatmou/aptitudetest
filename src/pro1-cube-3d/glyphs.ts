// Face symbols for the 3D Cube test. Each glyph is one or more filled
// polygons (even-odd fill) in a 10×10 box, SVG coordinates (y down, "up" is
// −y), drawn about the box centre (5, 5). None has rotational or mirror
// symmetry, and no glyph looks like another one turned or flipped — both are
// checked on a raster by the tests (`glyphDiff`).

export type GPt = [number, number];
export type Glyph = { name: string; th: string; parts: GPt[][] };

function arc(cx: number, cy: number, r: number, a0: number, a1: number, n: number): GPt[] {
  const out: GPt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return out;
}

export const GLYPHS: Glyph[] = [
  {
    name: 'F',
    th: 'ตัว F',
    parts: [[[2, 1], [8.6, 1], [8.6, 3.4], [4.6, 3.4], [4.6, 4.7], [7.6, 4.7], [7.6, 7], [4.6, 7], [4.6, 9], [2, 9]]],
  },
  {
    name: 'J',
    th: 'ตัว J',
    parts: [
      [[3.4, 1], [8.6, 1], [8.6, 7.4], [7, 9], [3, 9], [1.4, 7.4], [1.4, 5.6], [3.8, 5.6], [3.8, 6.7], [6.2, 6.7], [6.2, 3.3], [3.4, 3.3]],
    ],
  },
  {
    name: '4',
    th: 'เลข 4',
    parts: [[[1.4, 1], [3.8, 1], [3.8, 4.6], [6, 4.6], [6, 1], [8.4, 1], [8.4, 9], [6, 9], [6, 7], [1.4, 7]]],
  },
  { name: 'flag', th: 'ธง', parts: [[[2, 1], [4.3, 1], [9, 3.4], [4.3, 5.8], [4.3, 9], [2, 9]]] },
  {
    name: 'arrow',
    th: 'ลูกศรมีขีด',
    parts: [[[5, 0.6], [8.8, 4.6], [6.1, 4.6], [6.1, 5.9], [9.2, 5.9], [9.2, 8.3], [6.1, 8.3], [6.1, 9.4], [3.9, 9.4], [3.9, 4.6], [1.2, 4.6]]],
  },
  {
    name: 'moon',
    th: 'ครึ่งวงกลมมีจุด',
    parts: [arc(2.4, 5.6, 3.8, -Math.PI / 2, Math.PI / 2, 14), arc(7.7, 2.2, 1.35, 0, 2 * Math.PI, 16).slice(0, 16)],
  },
  { name: 'bolt', th: 'สายฟ้า', parts: [[[4.4, 0.6], [8.8, 0.6], [6.6, 4], [8.9, 4], [3.2, 9.6], [4.6, 5.7], [2, 5.7]]] },
  { name: 'wedge', th: 'สามเหลี่ยมมุมฉาก', parts: [[[2.2, 1], [2.2, 9], [7.9, 9]]] },
];

/** SVG path of glyph `i` centred on the origin, in glyph units (10 = box). */
export function glyphPath(i: number): string {
  return GLYPHS[i]!.parts
    .map((pts) => pts.map(([x, y], j) => `${j ? 'L' : 'M'}${(x - 5).toFixed(3)} ${(y - 5).toFixed(3)}`).join(' ') + 'Z')
    .join(' ');
}

/** Even-odd point-in-glyph test in box coordinates. */
export function insideGlyph(i: number, x: number, y: number): boolean {
  let inside = false;
  for (const p of GLYPHS[i]!.parts) {
    for (let a = 0, b = p.length - 1; a < p.length; b = a++) {
      const [xa, ya] = p[a]!;
      const [xb, yb] = p[b]!;
      if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
    }
  }
  return inside;
}

/**
 * Raster of glyph i under one of the 8 symmetries of the square about the box
 * centre: `quarter` clockwise quarter turns, after an optional left-right
 * flip. n×n samples over the box.
 */
export function rasterGlyph(i: number, quarter: number, flip = false, n = 48): Uint8Array {
  const out = new Uint8Array(n * n);
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      let x = ((c + 0.5) / n) * 10 - 5;
      let y = ((r + 0.5) / n) * 10 - 5;
      // Map the output sample back into the glyph frame.
      for (let q = 0; q < (((quarter % 4) + 4) % 4); q++) [x, y] = [y, -x];
      if (flip) x = -x;
      out[r * n + c] = insideGlyph(i, x + 5, y + 5) ? 1 : 0;
    }
  return out;
}

/** Fraction of differing samples over the union (0 = identical). */
export function rasterDiff(a: Uint8Array, b: Uint8Array): number {
  let x = 0;
  let u = 0;
  for (let k = 0; k < a.length; k++) {
    if (a[k] || b[k]) u++;
    if (a[k] !== b[k]) x++;
  }
  return u === 0 ? 0 : x / u;
}

/** Glyph i (plain) against glyph j under symmetry (quarter, flip). */
export function glyphDiff(i: number, j: number, quarter: number, flip: boolean): number {
  return rasterDiff(rasterGlyph(i, 0), rasterGlyph(j, quarter, flip));
}
