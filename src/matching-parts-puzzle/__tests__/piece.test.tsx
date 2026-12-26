import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Piece } from '../Piece';
import { posePolygon } from '../generate/layout';
import { centroid } from '../../rotation-puzzle/generate/geometry';
import type { Piece as PieceT, Pt } from '../types';

/** Apply an SVG transform list of translate/rotate to a point (right-most first). */
function applyTransform(transform: string, p: Pt): Pt {
  const ops = [...transform.matchAll(/(translate|rotate)\(([^)]*)\)/g)].map((m) => ({
    op: m[1]!,
    args: m[2]!.trim().split(/[\s,]+/).map(Number),
  }));
  let q = { ...p };
  for (const { op, args } of ops.reverse()) {
    if (op === 'translate') q = { x: q.x + args[0]!, y: q.y + (args[1] ?? 0) };
    else {
      const r = (args[0]! * Math.PI) / 180;
      q = { x: q.x * Math.cos(r) - q.y * Math.sin(r), y: q.x * Math.sin(r) + q.y * Math.cos(r) };
    }
  }
  return q;
}

const piece: PieceT = {
  polygon: [
    { x: 10, y: -40 },
    { x: 70, y: -20 },
    { x: 50, y: 30 },
  ],
  displayRotation: 135,
  displayCenter: { x: -90, y: 12 },
};

function drawnPoints(snap: boolean): Pt[] {
  const { container } = render(
    <svg>
      <Piece piece={piece} snap={snap} />
    </svg>,
  );
  const g = container.querySelector('g')!;
  const t = g.getAttribute('transform')!;
  return piece.polygon.map((p) => applyTransform(t, p));
}

describe('Piece — rendered poses', () => {
  it('scrambled pose matches posePolygon (rotation about the centroid, then moved to displayCenter)', () => {
    const drawn = drawnPoints(false);
    const expected = posePolygon(piece);
    drawn.forEach((p, i) => {
      expect(p.x).toBeCloseTo(expected[i]!.x, 1);
      expect(p.y).toBeCloseTo(expected[i]!.y, 1);
    });
    const c = centroid(drawn);
    expect(c.x).toBeCloseTo(piece.displayCenter.x, 1);
  });

  it('snapped pose puts the piece at its own coordinates (not stacked on the origin)', () => {
    const drawn = drawnPoints(true);
    drawn.forEach((p, i) => {
      expect(p.x).toBeCloseTo(piece.polygon[i]!.x, 1);
      expect(p.y).toBeCloseTo(piece.polygon[i]!.y, 1);
    });
  });
});
