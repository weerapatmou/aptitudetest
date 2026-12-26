import type { Page } from './types';

const INK = '#0b1b3f';

export type Ring = { cellIndex: number; color: string; dashed?: boolean; label?: string };

/**
 * The busy page. Drawn at a fixed scale (CSS var --ps px per page unit, set
 * by the host) so the print stays legible on a phone; the host scrolls it.
 */
export function PageView({ page, rings, onCellClick }: { page: Page; rings?: Ring[]; onCellClick?: (i: number) => void }) {
  return (
    <svg
      viewBox={`0 0 ${page.width} ${page.height}`}
      style={{ width: `calc(${page.width}px * var(--ps, 1))`, height: `calc(${page.height}px * var(--ps, 1))` }}
      className="block bg-white select-none"
      role="img"
      aria-label="Perceptual speed page"
    >
      <rect x={0} y={0} width={page.width} height={page.height} fill="#ffffff" />
      <g fill="none" stroke="#9aa6bd" strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round">
        {page.clutter.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
      <g fill="none" stroke="#56627c" strokeWidth={1.3} strokeLinejoin="round">
        {page.cells.map((c, i) => (
          <path key={i} d={c.frame} />
        ))}
      </g>
      <g
        fill={INK}
        stroke="#ffffff"
        strokeWidth={4}
        strokeLinejoin="round"
        style={{ paintOrder: 'stroke', fontVariantNumeric: 'tabular-nums' }}
        fontFamily="Nunito, Anuphan, system-ui, sans-serif"
      >
        {page.cells.map((c, i) => (
          <g key={i} onClick={onCellClick ? () => onCellClick(i) : undefined} className={onCellClick ? 'cursor-pointer' : undefined}>
            <text x={c.numEndX} y={c.numBaseY} fontSize={page.numSize} fontWeight={700} textAnchor="end">
              {c.number}
            </text>
            <text x={c.letX} y={c.letBaseY} fontSize={page.letSize} fontWeight={600} textAnchor="start">
              {c.letter}
            </text>
          </g>
        ))}
      </g>
      {rings?.map((r, i) => {
        const c = page.cells[r.cellIndex]!;
        const x0 = Math.min(c.numBox.cx - c.numBox.w / 2, c.letBox.cx - c.letBox.w / 2) - 5;
        const x1 = Math.max(c.numBox.cx + c.numBox.w / 2, c.letBox.cx + c.letBox.w / 2) + 5;
        const y0 = Math.min(c.numBox.cy - c.numBox.h / 2, c.letBox.cy - c.letBox.h / 2) - 5;
        const y1 = Math.max(c.numBox.cy + c.numBox.h / 2, c.letBox.cy + c.letBox.h / 2) + 5;
        return (
          <g key={`r${i}`} pointerEvents="none">
            <rect
              x={x0}
              y={y0}
              width={x1 - x0}
              height={y1 - y0}
              rx={6}
              fill="none"
              stroke={r.color}
              strokeWidth={3}
              strokeDasharray={r.dashed ? '6 4' : undefined}
            />
            {r.label && (
              <text
                x={x1 + 2}
                y={y0 - 2}
                fontSize={13}
                fontWeight={700}
                fill={r.color}
                stroke="#fff"
                strokeWidth={3}
                style={{ paintOrder: 'stroke' }}
                fontFamily="Nunito, system-ui, sans-serif"
              >
                {r.label}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
