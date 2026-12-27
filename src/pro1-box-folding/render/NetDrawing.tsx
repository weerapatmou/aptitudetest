import { cellCorners, featureCornerIdx, type NetLayout } from '../generate/net';
import type { Pt } from './camera';
import { EDGE, FACE_FILL, HILITE, Ink } from './Ink';
import { insetCorners } from './CubeDrawing';

/** Nominal px per net square (viewBox units). */
export const NET_CELL = 60;
export const NET_PAD = 6;

const NB: [number, number][] = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];

export type NetHighlight = {
  /** Cells to outline. */
  cells: number[];
  /** Cell edges to mark: [cell, edge j] where edge j runs from corner j to j+1. */
  segs: [number, number][];
};

/** Anchor for drawing a net square's pattern (index into TL, TR, BR, BL). */
export const netAnchor = (pattern: NetLayout['cells'][number]['pattern'], anchor: number) =>
  featureCornerIdx(pattern, anchor)[0] ?? 0;

const pts = (ps: Pt[]) => ps.map((p) => p.map((x) => x.toFixed(2)).join(',')).join(' ');

export function NetDrawing({
  layout,
  highlight,
  className,
  title = 'รูปคลี่',
}: {
  layout: NetLayout;
  highlight?: NetHighlight | null;
  className?: string;
  title?: string;
}) {
  const at = ([x, y]: [number, number]): Pt => [x * NET_CELL + NET_PAD, y * NET_CELL + NET_PAD];
  const occupied = new Set(layout.cells.map((c) => `${c.c},${c.r}`));
  const w = layout.cols * NET_CELL + 2 * NET_PAD;
  const h = layout.rows * NET_CELL + 2 * NET_PAD;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={className} role="img" aria-label={title}>
      {layout.cells.map((cell, i) => {
        const cs = cellCorners(cell.c, cell.r).map(at);
        return (
          <g key={i} data-cell={i}>
            <polygon points={pts(cs)} fill={FACE_FILL.net} />
            <Ink corners={cs} anchor={netAnchor(cell.pattern, cell.anchor)} pattern={cell.pattern} stroke={3} />
          </g>
        );
      })}
      {layout.cells.flatMap((cell, i) => {
        const cs = cellCorners(cell.c, cell.r).map(at);
        return NB.map(([dx, dy], j) => {
          const shared = occupied.has(`${cell.c + dx},${cell.r + dy}`);
          // Draw each fold line once (from the cell on its top/left side).
          if (shared && (j === 0 || j === 3)) return null;
          const a = cs[j]!;
          const b = cs[(j + 1) % 4]!;
          return (
            <line
              key={`${i}-${j}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke={EDGE}
              strokeWidth={shared ? 1 : 2}
              strokeDasharray={shared ? '4 3' : undefined}
              strokeLinecap="round"
              opacity={shared ? 0.55 : 1}
            />
          );
        });
      })}
      {highlight?.cells.map((i) => {
        const cell = layout.cells[i];
        if (!cell) return null;
        return (
          <polygon
            key={`hc-${i}`}
            points={pts(insetCorners(cellCorners(cell.c, cell.r).map(at), 4))}
            fill="none"
            stroke={HILITE}
            strokeWidth={2.4}
            strokeDasharray="6 3"
            data-hl-cell={i}
          />
        );
      })}
      {highlight?.segs.map(([i, j]) => {
        const cell = layout.cells[i];
        if (!cell) return null;
        const cs = cellCorners(cell.c, cell.r).map(at);
        const a = cs[j]!;
        const b = cs[(j + 1) % 4]!;
        return (
          <line
            key={`hs-${i}-${j}`}
            x1={a[0]}
            y1={a[1]}
            x2={b[0]}
            y2={b[1]}
            stroke={HILITE}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={0.9}
            data-hl-seg
          />
        );
      })}
    </svg>
  );
}
