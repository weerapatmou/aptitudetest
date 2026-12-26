import { useMemo } from 'react';
import type { Arrangement, Cell, Pt } from './types';
import {
  computeViewBox,
  cubeFaces,
  faceVisibility,
  floorPolygon,
  occupancySet,
  paintOrder,
  cellKey,
} from './generate/iso';
import { visibleCellKeys } from './generate/visibility';

type Props = {
  arrangement: Arrangement;
  viewBox: string;
  viewAngle?: 0 | 1 | 2 | 3;
  /**
   * Review only: show the stack up to this layer (1 = ground layer). Upper
   * layers are lifted off so the hidden support cubes come into view.
   */
  layer?: number | null;
  /** Review only: tint the cubes that are hidden in the original picture. */
  markHidden?: boolean;
  className?: string;
};

// Grayscale cube shading (matches the printed test aesthetic and reads clearly
// on the dark card). Top is lightest, right darkest; dark seams aid counting.
const FACE_FILL = {
  top: '#dce3ec',
  left: '#9aa6b6',
  right: '#6c7889',
} as const;
const SEAM = '#1b2330';
// Faint ground shadow that anchors the stack so columns don't read as floating.
const FLOOR_FILL = 'rgba(148,163,184,0.10)';
const FLOOR_STROKE = 'rgba(148,163,184,0.35)';

function pts(p: Pt[]): string {
  return p.map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' ');
}

type RotCell = Cell & { orig: string };

function rotateCells(
  arr: Arrangement,
  angle: 0 | 1 | 2 | 3,
): { cells: RotCell[]; cols: number; rows: number } {
  const { cols, rows } = arr;
  const maxX = cols - 1;
  const maxY = rows - 1;
  const cells = arr.cells.map(({ x, y, z }): RotCell => {
    const orig = cellKey(x, y, z);
    if (angle === 0) return { x, y, z, orig };
    if (angle === 1) return { x: maxY - y, y: x, z, orig };
    if (angle === 2) return { x: maxX - x, y: maxY - y, z, orig };
    return { x: y, y: maxX - x, z, orig }; // angle === 3
  });
  const turned = angle === 1 || angle === 3;
  return { cells, cols: turned ? rows : cols, rows: turned ? cols : rows };
}

export function CubeFigure({
  arrangement,
  viewBox,
  viewAngle = 0,
  layer = null,
  markHidden = false,
  className,
}: Props) {
  const hiddenKeys = useMemo(() => {
    if (!markHidden) return null;
    const vis = visibleCellKeys(arrangement);
    return new Set(
      arrangement.cells.map((c) => cellKey(c.x, c.y, c.z)).filter((k) => !vis.has(k)),
    );
  }, [arrangement, markHidden]);

  const scene = useMemo(() => {
    const rot = rotateCells(arrangement, viewAngle);
    const shown = layer ? rot.cells.filter((c) => c.z < layer) : rot.cells;
    const occ = occupancySet(shown);
    const ordered = paintOrder(shown) as RotCell[];
    return {
      cubes: ordered.map((cell) => ({
        cell,
        faces: cubeFaces(cell),
        show: faceVisibility(cell, occ),
      })),
      floor: floorPolygon(rot.cols, rot.rows),
      viewBox: computeViewBox(rot.cells, { cols: rot.cols, rows: rot.rows }),
    };
  }, [arrangement, viewAngle, layer]);

  const effectiveViewBox = viewAngle !== 0 ? scene.viewBox : viewBox;

  return (
    <svg
      viewBox={effectiveViewBox}
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <polygon
        points={pts(scene.floor)}
        fill={FLOOR_FILL}
        stroke={FLOOR_STROKE}
        strokeWidth={1}
        strokeLinejoin="round"
      />
      <g stroke={SEAM} strokeWidth={1.1} strokeLinejoin="round">
        {scene.cubes.map(({ cell, faces, show }) => {
          // Accent tint marks the cubes the original picture hides; they show
          // once the layers above are lifted off or the stack is turned.
          const tint = hiddenKeys?.has(cell.orig) ? 0.55 : 0;
          return (
            <g key={cell.orig}>
              {show.right && <polygon points={pts(faces.right)} fill={FACE_FILL.right} />}
              {show.left && <polygon points={pts(faces.left)} fill={FACE_FILL.left} />}
              {show.top && <polygon points={pts(faces.top)} fill={FACE_FILL.top} />}
              {tint > 0 && (
                <g style={{ fill: 'var(--accent)' }} fillOpacity={tint} stroke="none">
                  {show.right && <polygon points={pts(faces.right)} />}
                  {show.left && <polygon points={pts(faces.left)} />}
                  {show.top && <polygon points={pts(faces.top)} />}
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/**
 * Review aid: the footprint seen from straight above (drawn on the same
 * isometric floor so it lines up with the figure), with every column's height.
 */
export function ColumnHeightMap({
  arrangement,
  className,
}: {
  arrangement: Arrangement;
  className?: string;
}) {
  const { cols, rows, height } = arrangement;
  const tiles: Array<{ key: string; poly: Pt[]; c: Pt; h: number }> = [];
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      const poly = floorPolygon(1, 1, 0).map((p) => ({
        x: p.x + (x - y) * 24,
        y: p.y + (x + y) * 12,
      }));
      const c = { x: (x - y) * 24, y: (x + y + 1) * 12 };
      tiles.push({ key: `${x},${y}`, poly, c, h: height[x]![y]! });
    }
  }
  const vb = computeViewBox([], { cols, rows }, 6);
  return (
    <svg viewBox={vb} className={className} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {tiles.map((t) => (
        <g key={t.key}>
          <polygon
            points={pts(t.poly)}
            fill={t.h > 0 ? FACE_FILL.top : 'transparent'}
            stroke={SEAM}
            strokeOpacity={t.h > 0 ? 0.7 : 0.2}
            strokeWidth={1}
          />
          {t.h > 0 && (
            <text
              x={t.c.x}
              y={t.c.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={12}
              fontWeight={700}
              fontFamily="ui-monospace, monospace"
              fill={SEAM}
            >
              {t.h}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
