import { useMemo } from 'react';
import type { Brick, Puzzle, Pt } from './types';
import { cameraBasis, project, type Basis } from './generate/projection';
import { buildTiles, faceTone, pathOf, type Tile } from './generate/tiles';
import { LETTER_R, NUMBER_R } from './generate/fairness';

/** Three tones per colour: top, the side turned to the camera, the other side. */
export const TONES = {
  plain: ['#F4F7FC', '#BCCDE6', '#8CA4CB'],
  target: ['#DCE8FD', '#8FB4F0', '#5D88D6'],
  touching: ['#FFE7D3', '#F7B37F', '#DB834A'],
  faded: ['#F7F9FC', '#DCE4F0', '#C3CFE2'],
} as const;
export const OUTLINE = '#0B1B3F';
const FLOOR_FILL = '#E8F0FB';
const FLOOR_LINE = '#C3D3EA';

export type Highlight = { target: number; touching: ReadonlySet<number> } | null;

export function toneSet(id: number, hl: Highlight): readonly string[] {
  if (!hl) return TONES.plain;
  if (id === hl.target) return TONES.target;
  if (hl.touching.has(id)) return TONES.touching;
  return TONES.faded;
}

/** Floor rectangle and its grid lines, projected. */
export function floorPaths(floor: Puzzle['floor'], basis: Basis): { outline: string; grid: string } {
  const P = (x: number, y: number) => project(basis, { x, y, z: 0 });
  const outline = pathOf([P(floor.x0, floor.y0), P(floor.x1, floor.y0), P(floor.x1, floor.y1), P(floor.x0, floor.y1)]);
  let grid = '';
  const seg = (a: Pt, b: Pt) => `M${a.x.toFixed(3)} ${a.y.toFixed(3)}L${b.x.toFixed(3)} ${b.y.toFixed(3)}`;
  for (let x = floor.x0 + 1; x < floor.x1; x++) grid += seg(P(x, floor.y0), P(x, floor.y1));
  for (let y = floor.y0 + 1; y < floor.y1; y++) grid += seg(P(floor.x0, y), P(floor.x1, y));
  return { outline, grid };
}

export function TileLayer({ tiles, basis, hl, edgeWidth = 0.05 }: { tiles: Tile[]; basis: Basis; hl: Highlight; edgeWidth?: number }) {
  return (
    <>
      {tiles.map((t, i) => {
        const fill = toneSet(t.brickId, hl)[faceTone(t.face, basis)]!;
        const faded = hl !== null && t.brickId !== hl.target && !hl.touching.has(t.brickId);
        return (
          <g key={i}>
            {/* Same-colour stroke hides the seams between a brick's unit faces. */}
            <path d={pathOf(t.pts)} fill={fill} stroke={fill} strokeWidth={0.03} strokeLinejoin="round" />
            {t.edges.length > 0 && (
              <path
                d={t.edges.map(([a, b]) => `M${a.x.toFixed(3)} ${a.y.toFixed(3)}L${b.x.toFixed(3)} ${b.y.toFixed(3)}`).join('')}
                fill="none"
                stroke={OUTLINE}
                strokeOpacity={faded ? 0.45 : 1}
                strokeWidth={edgeWidth}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </>
  );
}

type Props = {
  puzzle: Puzzle;
  /** After reveal: number every other brick too, and mark the targets right/wrong. */
  reveal?: boolean;
  perLabel?: Record<string, boolean>;
  highlight?: Highlight;
  /** Clicking a target letter (review only). */
  onPickTarget?: (id: number) => void;
  className?: string;
};

/** The woodpile as drawn for the question: fixed camera, floor grid, solid bricks. */
export function BlockFigure({ puzzle, reveal = false, perLabel, highlight = null, onPickTarget, className }: Props) {
  const basis = useMemo(() => cameraBasis(puzzle.camera), [puzzle.camera]);
  const tiles = useMemo(() => buildTiles(puzzle.bricks, basis), [puzzle.bricks, basis]);
  const floor = useMemo(() => floorPaths(puzzle.floor, basis), [puzzle.floor, basis]);
  const targets = puzzle.bricks.filter((b) => b.target);
  const others = puzzle.bricks.filter((b) => !b.target);

  return (
    <svg
      viewBox={puzzle.viewBox}
      className={className}
      role="img"
      aria-label={`Woodpile of ${puzzle.bricks.length} bricks; lettered bricks ${targets.map((b) => b.label).sort().join(', ')}`}
    >
      <path d={floor.outline} fill={FLOOR_FILL} stroke={FLOOR_LINE} strokeWidth={0.03} />
      <path d={floor.grid} fill="none" stroke={FLOOR_LINE} strokeWidth={0.02} />
      <TileLayer tiles={tiles} basis={basis} hl={highlight} />
      {reveal &&
        others.map((b) => (
          <BrickTag key={b.id} brick={b} r={Math.min(NUMBER_R, Math.max(0.14, b.labelRoom - 0.03))} tone="number" />
        ))}
      {targets.map((b) => (
        <BrickTag
          key={b.id}
          brick={b}
          r={LETTER_R}
          tone={!reveal || !perLabel ? 'letter' : perLabel[b.label] ? 'right' : 'wrong'}
          active={highlight?.target === b.id}
          onClick={reveal && onPickTarget ? () => onPickTarget(b.id) : undefined}
        />
      ))}
    </svg>
  );
}

function BrickTag({
  brick,
  r,
  tone,
  active,
  onClick,
}: {
  brick: Brick;
  r: number;
  tone: 'letter' | 'number' | 'right' | 'wrong';
  active?: boolean;
  onClick?: () => void;
}) {
  const ring = tone === 'right' ? '#16A34A' : tone === 'wrong' ? '#DC2626' : OUTLINE;
  const isNum = tone === 'number';
  return (
    <g
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `Show contacts of brick ${brick.label}` : undefined}
    >
      <circle
        cx={brick.labelAt.x}
        cy={brick.labelAt.y}
        r={r}
        fill="#FFFFFF"
        fillOpacity={isNum ? 0.88 : 1}
        stroke={ring}
        strokeWidth={isNum ? 0.025 : active ? 0.07 : 0.045}
      />
      <text
        x={brick.labelAt.x}
        y={brick.labelAt.y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={isNum ? r * 1.15 : r * 1.3}
        fontWeight={isNum ? 600 : 800}
        fill={isNum ? '#4A5878' : OUTLINE}
        style={{ fontFamily: 'Nunito, system-ui, sans-serif' }}
      >
        {brick.label}
      </text>
    </g>
  );
}
