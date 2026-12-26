// Oriented face symbols. Each glyph is a filled polygon drawn in a 10×10 box
// (SVG coordinates, y down; "up" is −y). None has any rotational symmetry,
// so a quarter turn always shows — checked by a raster test.

export type Glyph = { name: string; th: string; pts: [number, number][] };

export const GLYPHS: Glyph[] = [
  {
    name: 'F',
    th: 'ตัว F',
    pts: [[2, 1], [8.5, 1], [8.5, 3.2], [4.4, 3.2], [4.4, 4.6], [7.4, 4.6], [7.4, 6.6], [4.4, 6.6], [4.4, 9], [2, 9]],
  },
  { name: 'flag', th: 'ธง', pts: [[2, 1], [9, 3.4], [4.3, 5.8], [4.3, 9], [2, 9]] },
  { name: '7', th: 'เลข 7', pts: [[1.5, 1], [8.5, 1], [8.5, 3.1], [5.7, 9], [3.2, 9], [6, 3.1], [1.5, 3.1]] },
  { name: 'harpoon', th: 'ลูกศรครึ่งหัว', pts: [[3.8, 1], [8.8, 5.6], [6.2, 5.6], [6.2, 9], [3.8, 9]] },
  {
    name: 'J',
    th: 'ตัว J',
    pts: [[3.5, 1], [8.5, 1], [8.5, 7.5], [7, 9], [3, 9], [1.5, 7.5], [1.5, 5.8], [3.8, 5.8], [3.8, 6.8], [6.2, 6.8], [6.2, 3.1], [3.5, 3.1]],
  },
  { name: 'L', th: 'ตัว L', pts: [[2, 1], [4.6, 1], [4.6, 6.6], [8.5, 6.6], [8.5, 9], [2, 9]] },
  {
    name: 'hook',
    th: 'ตะขอ',
    pts: [[2, 1], [8.5, 1], [8.5, 3.2], [4.4, 3.2], [4.4, 6.8], [6.2, 6.8], [6.2, 5.2], [8.5, 5.2], [8.5, 9], [2, 9]],
  },
  { name: 'bolt', th: 'สายฟ้า', pts: [[5.2, 1], [8.8, 1], [6.4, 4.4], [8.6, 4.4], [3.2, 9.4], [4.6, 5.6], [2.2, 5.6]] },
];

/** SVG path of a glyph centred on the origin, `size` wide. */
export function glyphPath(i: number, size = 1): string {
  const g = GLYPHS[i]!;
  const k = size / 10;
  return (
    g.pts.map(([x, y], j) => `${j ? 'L' : 'M'}${((x - 5) * k).toFixed(4)} ${((y - 5) * k).toFixed(4)}`).join(' ') + 'Z'
  );
}

/** Point-in-polygon (even-odd) for raster checks. */
export function insideGlyph(i: number, x: number, y: number): boolean {
  const p = GLYPHS[i]!.pts;
  let inside = false;
  for (let a = 0, b = p.length - 1; a < p.length; b = a++) {
    const [xa, ya] = p[a]!;
    const [xb, yb] = p[b]!;
    if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) inside = !inside;
  }
  return inside;
}

/** Raster of glyph i turned by `quarter` quarter-turns clockwise, n×n samples over the 10×10 box. */
export function rasterGlyph(i: number, quarter: number, n = 40): boolean[] {
  const out: boolean[] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      // Sample point in rotated frame → rotate back to the glyph frame.
      let x = ((c + 0.5) / n) * 10 - 5;
      let y = ((r + 0.5) / n) * 10 - 5;
      for (let q = 0; q < (quarter & 3); q++) [x, y] = [y, -x];
      out.push(insideGlyph(i, x + 5, y + 5));
    }
  }
  return out;
}
