import clsx from 'clsx';
import type { CSSProperties } from 'react';
import { CAP_EM, FS } from './difficulty';
import { shapePath } from './generate/shapes';
import type { Picture, Shape, ShapeKind } from './types';

export const INK = '#111827';
const STROKE = '#1f2937';
/** Bold sans with well-known metrics (the label boxes are sized for them). */
export const LABEL_FONT = 'Arial, Helvetica, "Liberation Sans", Roboto, sans-serif';

export type Ring = { shapeIndex: number; color: string; dashed?: boolean };

/** Baseline that centres the caps on the label box. */
export const labelBaseline = (s: Shape) => s.label.cy + (CAP_EM * FS) / 2;

/**
 * The picture: thin black outlines, no fill, each with its upright bold label
 * centred inside. `focus` fades every other kind (the review's "scan only
 * this kind" view).
 */
export function PictureView({
  picture,
  rings,
  focus,
  className,
  style,
}: {
  picture: Picture;
  rings?: Ring[];
  focus?: ShapeKind | null;
  className?: string;
  style?: CSSProperties;
}) {
  const faded = (s: Shape) => !!focus && s.kind !== focus;
  return (
    <svg
      viewBox={`0 0 ${picture.width} ${picture.height}`}
      className={clsx('block select-none bg-white', className)}
      style={{ aspectRatio: `${picture.width} / ${picture.height}`, ...style }}
      role="img"
      aria-label={`ภาพที่ ${picture.index + 1}`}
      data-picture={picture.index}
    >
      <rect x={0} y={0} width={picture.width} height={picture.height} fill="#ffffff" />
      <g fill="none" stroke={STROKE} strokeWidth={1.25} strokeLinejoin="round">
        {picture.shapes.map((s, i) => (
          <path key={i} d={shapePath(s.kind, s.cx, s.cy, s.s, s.rot)} opacity={faded(s) ? 0.12 : 1} data-kind={s.kind} />
        ))}
      </g>
      <g fill={INK} fontFamily={LABEL_FONT} fontWeight={700} fontSize={FS} textAnchor="middle">
        {picture.shapes.map((s, i) => (
          <text key={i} x={s.label.cx} y={labelBaseline(s)} opacity={faded(s) ? 0.15 : 1} data-label>
            {s.number}
            {s.letter}
          </text>
        ))}
      </g>
      {rings?.map((r, i) => {
        const s = picture.shapes[r.shapeIndex]!;
        return (
          <path
            key={`r${i}`}
            pointerEvents="none"
            data-ring={r.color}
            d={shapePath(s.kind, s.cx, s.cy, s.s + 5, s.rot)}
            fill="none"
            stroke={r.color}
            strokeWidth={3.2}
            strokeLinejoin="round"
            strokeDasharray={r.dashed ? '6 4' : undefined}
          />
        );
      })}
    </svg>
  );
}

/** Icon outline of a kind in a 64×64 box (upright, no label). */
function iconPath(kind: ShapeKind): string {
  switch (kind) {
    case 'circle':
      return shapePath('circle', 32, 32, 25, 0);
    case 'square':
      return shapePath('square', 32, 32, 22, 0);
    case 'triangle':
      return shapePath('triangle', 32, 38, 30, 0);
    case 'pentagon':
      return shapePath('pentagon', 32, 34, 28, 0);
    case 'hexagon':
      return shapePath('hexagon', 32, 32, 28, 0);
    case 'diamond':
      return shapePath('diamond', 32, 32, 18.5, 0);
    case 'trapezoid':
      return shapePath('trapezoid', 32, 32, 28, 0);
  }
}

/** A kind as a plain outline icon (the prompt shows it next to the number). */
export function KindIcon({ kind, size = 40, className, strokeWidth = 3 }: { kind: ShapeKind; size?: number; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden>
      <path d={iconPath(kind)} fill="#fff" stroke={INK} strokeWidth={strokeWidth} strokeLinejoin="round" />
    </svg>
  );
}

/** The prompt: kind icon + the number, e.g. ⬡ 43. */
export function TargetPrompt({ kind, number, size = 56, className }: { kind: ShapeKind; number: number; size?: number; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-2', className)} data-testid="prompt" data-kind={kind} data-number={number}>
      <KindIcon kind={kind} size={size} />
      <span className="font-bold tabular-nums leading-none text-text" style={{ fontFamily: LABEL_FONT, fontSize: size * 0.62 }}>
        {number}
      </span>
    </span>
  );
}

// ── string versions for the PDF sheet ────────────────────────────────────────

const esc = (s: string | number) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function pictureSvgString(picture: Picture, ringShapes: number[] = []): string {
  const outlines = picture.shapes.map((s) => `<path d="${shapePath(s.kind, s.cx, s.cy, s.s, s.rot)}"/>`).join('');
  const labels = picture.shapes
    .map((s) => `<text x="${s.label.cx.toFixed(2)}" y="${labelBaseline(s).toFixed(2)}">${esc(s.number)}${esc(s.letter)}</text>`)
    .join('');
  const rings = ringShapes
    .map((i) => {
      const s = picture.shapes[i]!;
      return `<path d="${shapePath(s.kind, s.cx, s.cy, s.s + 5, s.rot)}" fill="none" stroke="#16a34a" stroke-width="3"/>`;
    })
    .join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${picture.width} ${picture.height}" style="width:100%;height:auto;background:#fff">` +
    `<g fill="none" stroke="${STROKE}" stroke-width="1.25" stroke-linejoin="round">${outlines}</g>` +
    `<g fill="${INK}" font-family='${LABEL_FONT}' font-weight="700" font-size="${FS}" text-anchor="middle">${labels}</g>${rings}</svg>`
  );
}

export function kindIconString(kind: ShapeKind, size = 22): string {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" style="display:inline-block;vertical-align:middle;width:${size}px;height:${size}px">` +
    `<path d="${iconPath(kind)}" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/></svg>`
  );
}

// ── question cards of the typed layouts ──────────────────────────────────────

/** Where the number sits inside each kind's 64×64 card outline (its visual centre), and the font size. */
const CARD_ANCHOR: Record<ShapeKind, { y: number; fs: number }> = {
  circle: { y: 32, fs: 21 },
  square: { y: 32, fs: 21 },
  triangle: { y: 44, fs: 18 },
  pentagon: { y: 35, fs: 20 },
  hexagon: { y: 32, fs: 21 },
  diamond: { y: 32, fs: 18 },
  trapezoid: { y: 33, fs: 20 },
};

/** Card outline: the kind's icon path with a little more room for the number. */
function cardPath(kind: ShapeKind): string {
  switch (kind) {
    case 'circle':
      return shapePath('circle', 32, 32, 28, 0);
    case 'square':
      return shapePath('square', 32, 32, 26, 0);
    case 'triangle':
      return shapePath('triangle', 32, 38.5, 33, 0);
    case 'pentagon':
      return shapePath('pentagon', 32, 34.5, 30, 0);
    case 'hexagon':
      return shapePath('hexagon', 32, 32, 30, 0);
    case 'diamond':
      return shapePath('diamond', 32, 32, 19.5, 0);
    case 'trapezoid':
      return shapePath('trapezoid', 32, 32, 30, 0);
  }
}

/** A question card's picture: the kind outline with the number written inside it. */
export function CardIcon({ kind, number, size = 44, className }: { kind: ShapeKind; number: number; size?: number; className?: string }) {
  const a = CARD_ANCHOR[kind];
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={clsx('shrink-0', className)} role="img" aria-label={`${kind} ${number}`} data-testid="card-icon" data-kind={kind} data-number={number}>
      <path d={cardPath(kind)} fill="#fff" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <text x={32} y={a.y + (CAP_EM * a.fs) / 2} fontSize={a.fs} fontWeight={700} textAnchor="middle" fill={INK} fontFamily={LABEL_FONT}>
        {number}
      </text>
    </svg>
  );
}

export function cardIconString(kind: ShapeKind, number: number, size = 40): string {
  const a = CARD_ANCHOR[kind];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" style="display:inline-block;vertical-align:middle;width:${size}px;height:${size}px">` +
    `<path d="${cardPath(kind)}" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
    `<text x="32" y="${(a.y + (CAP_EM * a.fs) / 2).toFixed(2)}" font-size="${a.fs}" font-weight="700" text-anchor="middle" fill="${INK}" font-family='${LABEL_FONT}'>${esc(number)}</text></svg>`
  );
}
