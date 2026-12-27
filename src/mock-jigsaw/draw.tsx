// SVG drawing for Jigsaw: the loose-piece panel and the cut-up figures. Both
// are drawn at one px-per-unit scale (chosen by ItemRow), so a piece and its
// region are the same size on screen. Strokes do not scale.

import { VIEW_SIDE } from './difficulty';
import { lineD, pathD, type Poly } from './geom/vec';
import type { Figure, JigsawItem, ShownPiece } from './types';

export const INK = 'var(--text)';
export const PIECE_FILL = 'var(--accent)';

const f2 = (n: number) => n.toFixed(2);

/** SVG transform that shows a piece in the panel. */
export function pieceTransform(p: Pick<ShownPiece, 'at' | 'deg' | 'flip'>): string {
  return `translate(${f2(p.at.x)} ${f2(p.at.y)}) rotate(${f2(p.deg)})${p.flip ? ' scale(-1 1)' : ''}`;
}

/** The loose pieces, scattered as generated. */
export function PiecePanel({
  item,
  scale,
  showFlips = false,
  label = true,
}: {
  item: JigsawItem;
  /** px per unit */
  scale: number;
  /** Review: tag pieces that are shown turned over. */
  showFlips?: boolean;
  label?: boolean;
}) {
  const { w, h } = item.panel;
  return (
    <svg
      width={w * scale}
      height={h * scale}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={label ? `ชิ้นส่วน ${item.pieces.length} ชิ้น` : undefined}
      data-testid="piece-panel"
      className="block"
    >
      {item.pieces.map((p, i) => (
        <g key={i} transform={pieceTransform(p)}>
          <path
            d={pathD(p.shape)}
            fill={PIECE_FILL}
            fillOpacity={0.16}
            stroke={INK}
            strokeWidth={1.6}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      ))}
      {showFlips &&
        item.pieces.map((p, i) =>
          p.flip ? (
            <text
              key={`f${i}`}
              x={p.at.x}
              y={p.at.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11 / Math.max(scale, 0.6)}
              fontWeight={700}
              fill="var(--accent-warm, #b45309)"
            >
              พลิก
            </text>
          ) : null,
        )}
    </svg>
  );
}

/** One cut-up figure (an option). */
export function FigureSvg({
  outline,
  figure,
  scale,
  bad = [],
  worst,
  ghost,
}: {
  outline: Poly;
  figure: Figure;
  scale: number;
  /** Review: regions that match no piece. */
  bad?: number[];
  /** Review: the farthest-off region, drawn strongest. */
  worst?: number;
  /** Review: the right cut lines, dashed, over a wrong figure. */
  ghost?: Figure;
}) {
  const s = VIEW_SIDE;
  return (
    <svg width={s * scale} height={s * scale} viewBox={`${-s / 2} ${-s / 2} ${s} ${s}`} className="block" aria-hidden>
      {bad.map((ri) => (
        <path
          key={ri}
          d={pathD(figure.regions[ri]!)}
          fill="var(--wrong)"
          fillOpacity={ri === worst ? 0.32 : 0.16}
          stroke="none"
        />
      ))}
      {ghost?.cuts.map((c, i) => (
        <path
          key={`g${i}`}
          d={lineD(c.pts)}
          fill="none"
          stroke="var(--correct)"
          strokeWidth={2}
          strokeDasharray="5 4"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {figure.cuts.map((c, i) => (
        <path
          key={i}
          d={lineD(c.pts)}
          fill="none"
          stroke={INK}
          strokeWidth={1.5}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      <path d={pathD(outline)} fill="none" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
