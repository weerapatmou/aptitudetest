import { makeShape, type ShapeDef } from './shapes';

// Small closed regions used as camouflage: drawn so one of their edges shares
// part of a target edge's line. They are smaller than any legend shape (box
// ≤ 3), so they can never be mistaken for one; the verifier still checks that
// adding one lets no legend shape fit.
export const REGION_SHAPES: ShapeDef[] = [
  makeShape('r-sq2', 'region', [[0, 0], [2, 0], [2, 2], [0, 2]]),
  makeShape('r-31', 'region', [[0, 0], [3, 0], [3, 1], [0, 1]]),
  makeShape('r-13', 'region', [[0, 0], [1, 0], [1, 3], [0, 3]]),
  makeShape('r-32', 'region', [[0, 0], [3, 0], [3, 2], [0, 2]]),
  makeShape('r-23', 'region', [[0, 0], [2, 0], [2, 3], [0, 3]]),
  makeShape('r-tri2a', 'region', [[0, 0], [2, 0], [0, 2]]),
  makeShape('r-tri2b', 'region', [[0, 0], [2, 0], [2, 2]]),
  makeShape('r-tri2c', 'region', [[0, 0], [2, 2], [0, 2]]),
  makeShape('r-tri2d', 'region', [[2, 0], [2, 2], [0, 2]]),
  makeShape('r-tri3a', 'region', [[0, 0], [3, 0], [0, 3]]),
  makeShape('r-tri3b', 'region', [[0, 0], [3, 3], [0, 3]]),
  makeShape('r-dia', 'region', [[1, 0], [2, 1], [1, 2], [0, 1]]),
  makeShape('r-para', 'region', [[1, 0], [3, 0], [2, 1], [0, 1]]),
];
