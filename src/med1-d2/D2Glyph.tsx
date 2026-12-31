import type { D2Char } from './generate';

/** One letter with its marks: 1 mark is centred, 2 marks sit side by side. */
export function D2Glyph({ c, size = 1, struck = false, ring }: { c: D2Char; size?: number; struck?: boolean; ring?: string }) {
  const w = 26 * size;
  const h = 46 * size;
  const xs = (n: number) => (n === 1 ? [13] : n === 2 ? [9, 17] : []);
  return (
    <svg width={w} height={h} viewBox="0 0 26 46" aria-hidden>
      {ring && <rect x={1} y={1} width={24} height={44} rx={5} fill="none" stroke={ring} strokeWidth={2} />}
      {xs(c.top).map((x) => (
        <line key={`t${x}`} x1={x} y1={5} x2={x} y2={11} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      ))}
      <text x={13} y={29} textAnchor="middle" fontSize={20} fontFamily="ui-sans-serif, system-ui, sans-serif" fill="currentColor">
        {c.letter}
      </text>
      {xs(c.bottom).map((x) => (
        <line key={`b${x}`} x1={x} y1={35} x2={x} y2={41} stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      ))}
      {struck && <line x1={4} y1={38} x2={22} y2={8} stroke="var(--accent, #1667d9)" strokeWidth={2.4} strokeLinecap="round" />}
    </svg>
  );
}

export const d2Label = (c: D2Char) => `${c.letter} บน ${c.top} ล่าง ${c.bottom}`;
