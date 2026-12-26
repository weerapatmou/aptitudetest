import { useMemo } from 'react';
import clsx from 'clsx';
import type { Block, Pt, Puzzle } from './types';
import { U, floorGrid } from './generate/projection';
import { blockTiles, tileEdges, tilePoints } from './generate/tiles';

// Monochrome, paper-like fills with isometric shading (top lit, sides shaded). Every
// block uses the SAME shades — telling blocks apart is the spatial skill.
const FILL = { top: '#eef0f4', left: '#cdd2dd', right: '#b0b6c4' } as const;
const GRID = '#243044'; // thin unit-cube grid + face edges
const OUTLINE = '#0b0e16'; // bold per-block outline

const GRID_W = U * 0.04;
const OUTLINE_W = U * 0.1;
const FLOOR_W = U * 0.03;

type Props = {
  puzzle: Puzzle;
  className?: string;
  /**
   * Review mode: per-target correctness. Targets are tinted green/red and the
   * other blocks get their number labels so the review can name partners.
   */
  perLabel?: Record<string, boolean>;
};

function pts(p: Pt[]): string {
  return p.map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(' ');
}

/**
 * The static figure, drawn triangle by triangle from exact tile ownership: each
 * triangle of the isometric grid shows the nearest unit face, so occlusion is
 * right for any arrangement of beams. Bold lines mark where one block meets
 * another (or the background); thin lines mark unit-cube seams.
 */
export function BlockFigure({ puzzle, className, perLabel }: Props) {
  const scene = useMemo(() => {
    const tiles = blockTiles(puzzle.blocks);
    const tris = [...tiles.values()].map((t) => ({
      owner: t.owner,
      face: t.face,
      pts: tilePoints(t.corners),
    }));
    return { tris, edges: tileEdges(tiles), floor: floorGrid(puzzle.blocks) };
  }, [puzzle.blocks]);

  const byId = useMemo(() => new Map(puzzle.blocks.map((b) => [b.id, b])), [puzzle.blocks]);
  const review = perLabel !== undefined;
  const tint = (b: Block): string | null =>
    review && b.target ? (perLabel![b.label] ? 'var(--correct)' : 'var(--wrong)') : null;

  return (
    <svg
      viewBox={puzzle.viewBox}
      className={clsx('block', className)}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      {/* Faint ground grid (depth anchor), behind everything. */}
      <g stroke="#3a465c" strokeWidth={FLOOR_W} opacity={0.35}>
        {scene.floor.map((s, i) => (
          <line key={i} x1={s[0].x} y1={s[0].y} x2={s[1].x} y2={s[1].y} />
        ))}
      </g>

      {/* Shaded faces (stroked in their own fill so no hairline gaps show). */}
      <g strokeWidth={0.6} strokeLinejoin="round">
        {scene.tris.map((t, i) => (
          <polygon key={i} points={pts(t.pts)} fill={FILL[t.face]} stroke={FILL[t.face]} />
        ))}
      </g>

      {review && (
        <g stroke="none">
          {scene.tris.map((t, i) => {
            const c = tint(byId.get(t.owner)!);
            return c ? (
              <polygon key={i} points={pts(t.pts)} style={{ fill: c }} fillOpacity={0.3} />
            ) : null;
          })}
        </g>
      )}

      <g strokeLinecap="round">
        {scene.edges
          .filter((e) => e.kind === 'grid')
          .map((e, i) => (
            <line key={i} x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} stroke={GRID} strokeWidth={GRID_W} />
          ))}
        {scene.edges
          .filter((e) => e.kind === 'outline')
          .map((e, i) => (
            <line key={`o${i}`} x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y} stroke={OUTLINE} strokeWidth={OUTLINE_W} />
          ))}
      </g>

      {/* Labels last, on top: targets always, other blocks only in review. */}
      {puzzle.blocks
        .filter((b) => b.target || review)
        .map((b) => (
          <Label key={b.id} text={b.label} at={b.labelAt} minor={!b.target} />
        ))}
    </svg>
  );
}

function Label({ text, at, minor }: { text: string; at: Pt; minor: boolean }) {
  const common = {
    x: at.x.toFixed(2),
    y: at.y.toFixed(2),
    fontSize: U * (minor ? 0.38 : 0.46),
    fontWeight: minor ? 600 : 700,
    fontFamily: 'ui-monospace, monospace',
    textAnchor: 'middle' as const,
    dominantBaseline: 'central' as const,
  };
  return (
    <g>
      <text {...common} fill="none" stroke="#f8fafc" strokeWidth={3.5} strokeLinejoin="round">
        {text}
      </text>
      <text {...common} fill={minor ? '#475569' : '#0b0e16'}>
        {text}
      </text>
    </g>
  );
}
