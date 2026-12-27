// Pure drawing helpers shared by the React figure and the PDF export.

import { centroid, outline, type Cell, type Mark, type Shape } from './generate/poly';
import type { Display } from './model';

/** Figure colours (hex, so the print window needs no CSS variables). */
export const INK = {
  fill: '#dbe7f8',
  grid: '#9db4d8',
  edge: '#0b1b3f',
  mark: '#0b1b3f',
  markHollow: '#ffffff',
  change: '#ea580c',
  axis: '#1667d9',
  ghost: '#16a34a',
} as const;

export function outlinePath(cells: readonly Cell[]): string {
  const pts = outline(cells);
  return `M${pts.map((p) => `${p.x} ${p.y}`).join('L')}Z`;
}

/**
 * SVG transform (inside a y-up group) that draws the base shape: centred on
 * its centroid, reflected if mirrored, turned CCW.
 */
export function displayTransform(shape: Shape, d: Display): string {
  const c = centroid(shape.cells);
  return `rotate(${d.rotation.toFixed(3)}) scale(${d.mirrored ? -1 : 1} 1) translate(${(-c.x).toFixed(4)} ${(-c.y).toFixed(4)})`;
}

/** Mark geometry in cell units. */
export const MARK_SIZE = { dot: 0.2, ring: 0.24, square: 0.4 } as const;

/** Static SVG markup of one mark (used by the PDF export). */
export function markSvg(m: Mark): string {
  const x = m.cell[0] + 0.5;
  const y = m.cell[1] + 0.5;
  switch (m.kind) {
    case 'dot':
      return `<circle cx="${x}" cy="${y}" r="${MARK_SIZE.dot}" fill="${INK.mark}"/>`;
    case 'ring':
      return `<circle cx="${x}" cy="${y}" r="${MARK_SIZE.ring}" fill="${INK.markHollow}" stroke="${INK.mark}" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
    case 'square': {
      const h = MARK_SIZE.square / 2;
      return `<rect x="${x - h}" y="${y - h}" width="${MARK_SIZE.square}" height="${MARK_SIZE.square}" fill="${INK.mark}"/>`;
    }
  }
}

/** A complete static SVG of a figure, for the print window. */
export function figureSvgString(shape: Shape, d: Display, extent: number): string {
  const E = extent;
  const cells = shape.cells
    .map(
      ([x, y]) =>
        `<rect x="${x}" y="${y}" width="1" height="1" fill="${INK.fill}" stroke="${INK.grid}" stroke-width="0.75" vector-effect="non-scaling-stroke"/>`,
    )
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-E} ${-E} ${2 * E} ${2 * E}">` +
    `<g transform="scale(1 -1)"><g transform="${displayTransform(shape, d)}">` +
    cells +
    `<path d="${outlinePath(shape.cells)}" fill="none" stroke="${INK.edge}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
    shape.marks.map(markSvg).join('') +
    `</g></g></svg>`
  );
}
