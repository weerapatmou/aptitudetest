// Spread grid of the typed layouts: targets fall into a cols × rows grid of cells.

import type { TypedSpec } from '../difficulty';

type Grid = Pick<TypedSpec, 'cols' | 'rows' | 'width' | 'height'>;

export const cellRegion = (spec: Grid, cell: number) => {
  const c = cell % spec.cols;
  const r = Math.floor(cell / spec.cols);
  return { x0: (c * spec.width) / spec.cols, y0: (r * spec.height) / spec.rows, x1: ((c + 1) * spec.width) / spec.cols, y1: ((r + 1) * spec.height) / spec.rows };
};

export const cellOf = (spec: Grid, x: number, y: number) =>
  Math.min(spec.rows - 1, Math.max(0, Math.floor((y / spec.height) * spec.rows))) * spec.cols +
  Math.min(spec.cols - 1, Math.max(0, Math.floor((x / spec.width) * spec.cols)));
