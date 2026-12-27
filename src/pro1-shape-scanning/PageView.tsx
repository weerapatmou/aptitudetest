import clsx from 'clsx';
import { BASE_LIFT, DIGIT_H, LET_FS, LET_H, NUM_FS } from './difficulty';
import { bounds, fitNumber, shapePath } from './generate/geometry';
import type { Cell, Page, ShapeKind } from './types';

export const INK = '#0b1b3f';
const OUTLINE = '#3b4866';
const FONT = 'Nunito, Anuphan, system-ui, sans-serif';

export type Ring = { cellIndex: number; color: string; dashed?: boolean; label?: string; pulse?: boolean; below?: boolean };

const numBaseline = (c: Cell) => c.numBox.cy + DIGIT_H / 2 - BASE_LIFT * NUM_FS;
const letBaseline = (c: Cell) => c.letBox.cy + LET_H / 2 - BASE_LIFT * LET_FS;
const letLeft = (c: Cell) => c.letBox.cx - c.letBox.w / 2;

/**
 * The scanning page. Numbers are drawn with textLength equal to their box, so
 * the geometry checked by the generator is the geometry on screen. Letters
 * start at their box's left edge, at the fixed gap right of their shape.
 */
export function PageView({ page, rings, className }: { page: Page; rings?: Ring[]; className?: string }) {
  return (
    <svg
      viewBox={`0 0 ${page.width} ${page.height}`}
      className={clsx('block select-none bg-white', className)}
      style={{ aspectRatio: `${page.width} / ${page.height}` }}
      role="img"
      aria-label={`หน้า ${page.index + 1}`}
      data-page={page.index}
    >
      <rect x={0} y={0} width={page.width} height={page.height} fill="#ffffff" />
      <g fill="none" stroke={OUTLINE} strokeWidth={1.4} strokeLinejoin="round">
        {page.cells.map((c, i) => (
          <path key={i} d={shapePath(c.kind, c.cx, c.cy, c.r, c.rot)} />
        ))}
      </g>
      <g fill={INK} fontFamily={FONT} style={{ fontVariantNumeric: 'tabular-nums' }}>
        {page.cells.map((c, i) => (
          <g key={i}>
            <text
              x={c.numBox.cx}
              y={numBaseline(c)}
              fontSize={NUM_FS}
              fontWeight={700}
              textAnchor="middle"
              textLength={c.numBox.w}
              lengthAdjust="spacingAndGlyphs"
            >
              {c.number}
            </text>
            <text x={letLeft(c)} y={letBaseline(c)} fontSize={LET_FS} fontWeight={600} textAnchor="start" data-letter>
              {c.letter}
            </text>
          </g>
        ))}
      </g>
      {rings?.map((r, i) => {
        const c = page.cells[r.cellIndex]!;
        const b = bounds(c.poly);
        // Label above the shape (or below when asked / when there is no room above).
        const above = b.y0 - 8;
        const below = b.y1 + 18;
        const ly = r.below ? (below < page.height - 2 ? below : above) : above > 12 ? above : below;
        const lx = Math.max(4, Math.min(page.width - 4, c.cx));
        const anchor = lx < 70 ? 'start' : lx > page.width - 70 ? 'end' : 'middle';
        return (
          <g key={`r${i}`} pointerEvents="none">
            <path
              d={shapePath(c.kind, c.cx, c.cy, c.r + 5, c.rot)}
              fill="none"
              stroke={r.color}
              strokeWidth={3}
              strokeLinejoin="round"
              strokeDasharray={r.dashed ? '5 4' : undefined}
            >
              {r.pulse && <animate attributeName="stroke-width" values="3;7;3" dur="0.9s" repeatCount="2" />}
            </path>
            <rect
              x={letLeft(c) - 2}
              y={c.letBox.cy - c.letBox.h / 2 - 3}
              width={c.letBox.w + 2}
              height={c.letBox.h + 6}
              rx={3}
              fill="none"
              stroke={r.color}
              strokeWidth={2}
              strokeDasharray={r.dashed ? '3 3' : undefined}
            />
            {r.label && (
              <text
                x={anchor === 'start' ? Math.max(4, b.x0) : anchor === 'end' ? Math.min(page.width - 4, b.x1) : lx}
                y={ly}
                textAnchor={anchor}
                fontSize={12}
                fontWeight={700}
                fill={r.color}
                stroke="#fff"
                strokeWidth={3.5}
                style={{ paintOrder: 'stroke' }}
                fontFamily={FONT}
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

/** Icon geometry in a 64×64 box: the fitted size at rot 0, centred on its bounding box. */
function iconGeom(kind: ShapeKind) {
  const f = fitNumber(kind, 0);
  const r = Math.min(f.r * 1.04, kind === 'triangle' ? 33 : 30);
  // An upright triangle spans −r … +r/2 vertically: centre that span.
  const cy = kind === 'triangle' ? 32 + r / 4 : 32;
  return { r, cy, ny: cy + f.oy * (r / f.r) };
}

/** A shape with a number inside, for the target card and review lists. */
export function TargetIcon({ kind, number, size = 56, className }: { kind: ShapeKind; number?: number; size?: number; className?: string }) {
  // Same proportions as the page: a 2-digit number box fitted at rot 0.
  const { r, cy, ny } = iconGeom(kind);
  const box = 64;
  return (
    <svg viewBox={`0 0 ${box} ${box}`} width={size} height={size} className={className} aria-hidden>
      <path d={shapePath(kind, 32, cy, r, 0)} fill="#fff" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
      {number !== undefined && (
        <text
          x={32}
          y={ny + DIGIT_H / 2 - BASE_LIFT * NUM_FS}
          fontSize={NUM_FS}
          fontWeight={800}
          textAnchor="middle"
          fill={INK}
          fontFamily={FONT}
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {number}
        </text>
      )}
    </svg>
  );
}

// ── string versions for the PDF sheet ────────────────────────────────────────

const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function pageSvgString(page: Page, ringCells: number[] = []): string {
  const shapes = page.cells.map((c) => `<path d="${shapePath(c.kind, c.cx, c.cy, c.r, c.rot)}"/>`).join('');
  const text = page.cells
    .map(
      (c) =>
        `<text x="${c.numBox.cx.toFixed(2)}" y="${numBaseline(c).toFixed(2)}" font-size="${NUM_FS}" font-weight="700" text-anchor="middle" textLength="${c.numBox.w.toFixed(2)}" lengthAdjust="spacingAndGlyphs">${esc(c.number)}</text>` +
        `<text x="${letLeft(c).toFixed(2)}" y="${letBaseline(c).toFixed(2)}" font-size="${LET_FS}" font-weight="600">${esc(c.letter)}</text>`,
    )
    .join('');
  const rings = ringCells
    .map((i) => {
      const c = page.cells[i]!;
      return `<path d="${shapePath(c.kind, c.cx, c.cy, c.r + 5, c.rot)}" fill="none" stroke="#16a34a" stroke-width="3"/>`;
    })
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${page.width} ${page.height}" style="width:100%;height:auto;background:#fff">` +
    `<g fill="none" stroke="${OUTLINE}" stroke-width="1.4" stroke-linejoin="round">${shapes}</g>` +
    `<g fill="${INK}" font-family="${FONT}" style="font-variant-numeric:tabular-nums">${text}</g>${rings}</svg>`
  );
}

export function targetIconString(kind: ShapeKind, number: number, size = 34): string {
  const { r, cy, ny } = iconGeom(kind);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" style="display:inline-block;vertical-align:middle;width:${size}px;height:${size}px">` +
    `<path d="${shapePath(kind, 32, cy, r, 0)}" fill="#fff" stroke="${INK}" stroke-width="2"/>` +
    `<text x="32" y="${(ny + DIGIT_H / 2 - BASE_LIFT * NUM_FS).toFixed(2)}" font-size="${NUM_FS}" font-weight="800" text-anchor="middle" fill="${INK}" font-family="${FONT}">${esc(number)}</text></svg>`
  );
}
