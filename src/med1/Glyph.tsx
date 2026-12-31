// Solid SVG shapes used as "symbols" in Symbol Addition. Drawn by us, so they
// look the same on every device (no font glyph fallback).

export type ShapeId = 'circle' | 'square' | 'triangle' | 'diamond' | 'star' | 'cross' | 'hexagon' | 'ring' | 'moon' | 'bolt';

export const SHAPES: readonly ShapeId[] = ['circle', 'square', 'triangle', 'diamond', 'star', 'cross', 'hexagon', 'ring', 'moon', 'bolt'];

export const SHAPE_NAME: Record<ShapeId, string> = {
  circle: 'วงกลม',
  square: 'สี่เหลี่ยม',
  triangle: 'สามเหลี่ยม',
  diamond: 'ข้าวหลามตัด',
  star: 'ดาว',
  cross: 'กากบาท',
  hexagon: 'หกเหลี่ยม',
  ring: 'วงแหวน',
  moon: 'พระจันทร์',
  bolt: 'สายฟ้า',
};

function starPath(): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 9 : 4;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

function hexPath(): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    pts.push(`${(8.5 * Math.cos(a)).toFixed(2)},${(8.5 * Math.sin(a)).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

const PATHS: Record<ShapeId, string> = {
  circle: 'M 0 -8 A 8 8 0 1 1 0 8 A 8 8 0 1 1 0 -8 Z',
  square: 'M -7.5 -7.5 H 7.5 V 7.5 H -7.5 Z',
  triangle: 'M 0 -8.5 L 8.5 7 L -8.5 7 Z',
  diamond: 'M 0 -9 L 8 0 L 0 9 L -8 0 Z',
  star: starPath(),
  cross: 'M -3 -9 H 3 V -3 H 9 V 3 H 3 V 9 H -3 V 3 H -9 V -3 H -3 Z',
  hexagon: hexPath(),
  ring: 'M 0 -8.5 A 8.5 8.5 0 1 1 0 8.5 A 8.5 8.5 0 1 1 0 -8.5 Z M 0 -4.5 A 4.5 4.5 0 1 0 0 4.5 A 4.5 4.5 0 1 0 0 -4.5 Z',
  moon: 'M 3 -8.5 A 8.5 8.5 0 1 0 3 8.5 A 6.5 6.5 0 1 1 3 -8.5 Z',
  bolt: 'M 2 -9 L -6 1 H -0.5 L -2 9 L 6 -1 H 0.5 Z',
};

export function Glyph({ shape, size = 28, className }: { shape: ShapeId; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" className={className} role="img" aria-label={SHAPE_NAME[shape]}>
      <path d={PATHS[shape]} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
