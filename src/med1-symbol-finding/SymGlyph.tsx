import type { Sym } from './generate';

/** A square, circle or triangle, solid black or open white. */
export function SymGlyph({ s, size = 22 }: { s: Sym; size?: number }) {
  const fill = s.fill === 'black' ? 'currentColor' : 'none';
  return (
    <svg width={size} height={size} viewBox="-10 -10 20 20" aria-hidden>
      {s.shape === 'square' && <rect x={-6.5} y={-6.5} width={13} height={13} fill={fill} stroke="currentColor" strokeWidth={1.6} />}
      {s.shape === 'circle' && <circle r={7} fill={fill} stroke="currentColor" strokeWidth={1.6} />}
      {s.shape === 'triangle' && <path d="M 0 -7.5 L 7.5 6.5 L -7.5 6.5 Z" fill={fill} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />}
    </svg>
  );
}
