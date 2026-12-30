import { useEffect, useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';
import type { Status } from '@/shared/progress/analytics';
import { STATUS_TEXT, sessionScore } from '@/shared/progress/analytics';
import type { Session } from '@/shared/progress/sessionLog';

// Hand-drawn SVG charts for the progress page (no chart library in the app).
// Specs follow the dataviz method: 2px lines, ≥8px markers with a 2px surface
// ring, hairline solid grid, dashed reference line in secondary ink with its
// name and number, text in text tokens, a legend for two or more series, and
// a hover readout that never holds the only copy of a value (the round table
// below each chart lists them all).

const INK_DIM = '#4a5878';
const GRID = '#e3ebf7';
const AXIS = '#b8cdeb';

/** Reserved status colours: always shown with their label, never alone. */
export const STATUS_STYLE: Record<Status, { color: string; tint: string }> = {
  focus: { color: '#dc3c3d', tint: '#fdecec' },
  improving: { color: '#f2a600', tint: '#fff5dc' },
  maintain: { color: '#0aac23', tint: '#e6f6e9' },
  refresh: { color: '#f18a59', tint: '#fdeee6' },
  nodata: { color: '#94a3b8', tint: '#f1f5f9' },
};

export function StatusChip({ status, className }: { status: Status; className?: string }) {
  const s = STATUS_STYLE[status];
  return (
    <span
      className={clsx('inline-flex items-center gap-1.5 rounded-full px-2.5 h-6 text-xs text-text whitespace-nowrap', className)}
      style={{ background: s.tint }}
    >
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} aria-hidden />
      {STATUS_TEXT[status]}
    </span>
  );
}

/** Up / down / flat arrow with the signed change, in text ink. */
export function TrendText({ delta, className }: { delta: number | null; className?: string }) {
  if (delta === null)
    return (
      <span className={clsx('text-xs text-text-dim', className)} title="ต้องมีอย่างน้อย 3 รอบถึงจะดูแนวโน้มได้">
        — <span className="sr-only">ยังไม่พอดูแนวโน้ม</span>
      </span>
    );
  const d = Math.round(delta);
  const arrow = d > 5 ? '↗' : d < -5 ? '↘' : '→';
  return (
    <span className={clsx('text-xs tabular-nums whitespace-nowrap', d > 5 ? 'text-[#006c10]' : d < -5 ? 'text-wrong' : 'text-text-dim', className)}>
      {arrow} {d > 0 ? '+' : ''}
      {d}
    </span>
  );
}

/** Level 0–100 as a thin bar, coloured by status, with a tick at the target. */
export function LevelBar({ level, target, status }: { level: number | null; target: number; status: Status }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1 h-2 rounded-full bg-border" role="img" aria-label={level === null ? 'ยังไม่มีข้อมูล' : `ระดับ ${Math.round(level)} เป้า ${target}`}>
        {level !== null && (
          <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${Math.max(2, level)}%`, background: STATUS_STYLE[status].color }} />
        )}
        <div className="absolute -top-1 -bottom-1 w-0.5 rounded-full bg-text-dim" style={{ left: `calc(${target}% - 1px)` }} title={`เป้า ${target}`} />
      </div>
      <span className="w-9 text-right font-display text-lg font-medium text-text tabular-nums leading-none">
        {level === null ? '—' : Math.round(level)}
      </span>
    </div>
  );
}

/** The last rounds as a small line: filled dots = timed rounds, hollow = practice. */
export function Sparkline({ rounds, target, width = 112, height = 32 }: { rounds: Session[]; target: number; width?: number; height?: number }) {
  const pts = rounds.slice(-10);
  if (pts.length === 0) return <div style={{ width, height }} className="text-xs text-text-dim flex items-center">—</div>;
  const pad = 4;
  const x = (i: number) => (pts.length === 1 ? width / 2 : pad + (i * (width - 2 * pad)) / (pts.length - 1));
  const y = (v: number) => pad + ((100 - v) * (height - 2 * pad)) / 100;
  const scores = pts.map(sessionScore);
  const d = scores.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} role="img" aria-label={`${pts.length} รอบล่าสุด: ${scores.map((v) => Math.round(v)).join(', ')}`}>
      <line x1={0} x2={width} y1={y(target)} y2={y(target)} stroke={AXIS} strokeWidth={1} strokeDasharray="3 3" />
      {pts.length > 1 && <path d={d} fill="none" stroke="var(--accent)" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />}
      {pts.map((s, i) => (
        <circle
          key={s.id}
          cx={x(i)}
          cy={y(scores[i]!)}
          r={2.75}
          fill={s.mode === 'practice' ? '#fff' : 'var(--accent)'}
          stroke="var(--accent)"
          strokeWidth={1.25}
        />
      ))}
    </svg>
  );
}

function useWidth<T extends HTMLElement>(): [React.RefObject<T>, number] {
  const ref = useRef<T>(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const set = () => setW(Math.max(240, el.clientWidth));
    set();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

export type ChartSeries = {
  id: string;
  label: string;
  color: string;
  /** `line`: joined with dots; `dots`: hollow dots only. */
  kind: 'line' | 'dots';
  points: { i: number; v: number }[];
};

/**
 * A 0–100 chart over rounds in order (x = round number, so a busy day and a
 * quiet week take the same room). Optional target line; hover shows the
 * round's details from `tip`.
 */
export function TrendChart({
  series,
  count,
  xLabel,
  tip,
  target,
  height = 220,
  ariaLabel,
}: {
  series: ChartSeries[];
  /** Number of rounds on the x axis. */
  count: number;
  xLabel: (i: number) => string;
  tip: (i: number) => ReactNode;
  target?: number;
  height?: number;
  ariaLabel: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { l: 34, r: 52, t: 14, b: 26 };
  const iw = width - m.l - m.r;
  const ih = height - m.t - m.b;
  const x = (i: number) => m.l + (count <= 1 ? iw / 2 : (i * iw) / (count - 1));
  const y = (v: number) => m.t + ((100 - v) * ih) / 100;
  const ticks = [0, 25, 50, 75, 100];
  const xTicks = count <= 1 ? [0] : Array.from(new Set([0, Math.floor((count - 1) / 2), count - 1]));

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left;
    const i = count <= 1 ? 0 : Math.round(((px - 0) / box.width) * (count - 1));
    setHover(Math.min(count - 1, Math.max(0, i)));
  };

  return (
    <div ref={ref} className="relative w-full">
      {series.length > 1 && (
        <div className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-dim">
          {series.map((s) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              {s.kind === 'line' ? (
                <span className="w-4 h-0.5 rounded-full" style={{ background: s.color }} aria-hidden />
              ) : (
                <span className="w-2.5 h-2.5 rounded-full border-2 bg-white" style={{ borderColor: s.color }} aria-hidden />
              )}
              {s.label}
            </span>
          ))}
        </div>
      )}
      <svg width={width} height={height} role="img" aria-label={ariaLabel} className="block select-none">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={width - m.r} y1={y(t)} y2={y(t)} stroke={t === 0 ? AXIS : GRID} strokeWidth={1} />
            <text x={m.l - 8} y={y(t)} dy="0.35em" textAnchor="end" fontSize={11} fill={INK_DIM} className="tabular-nums">
              {t}
            </text>
          </g>
        ))}
        {xTicks.map((i) => (
          <text key={i} x={x(i)} y={height - 6} textAnchor={count <= 1 ? 'middle' : i === 0 ? 'start' : i === count - 1 ? 'end' : 'middle'} fontSize={11} fill={INK_DIM}>
            {xLabel(i)}
          </text>
        ))}
        {target !== undefined && (
          <g>
            <line x1={m.l} x2={width - m.r} y1={y(target)} y2={y(target)} stroke={INK_DIM} strokeWidth={1.5} strokeDasharray="6 4" />
            <text x={width - m.r + 6} y={y(target)} dy="0.35em" fontSize={11} fill={INK_DIM}>
              เป้า {target}
            </text>
          </g>
        )}
        {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke={AXIS} strokeWidth={1} />}
        {series.map((s) => {
          const pts = s.points;
          const d = pts.map((p, k) => `${k ? 'L' : 'M'}${x(p.i).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
          const last = pts[pts.length - 1];
          return (
            <g key={s.id}>
              {s.kind === 'line' && pts.length > 1 && (
                <path d={d} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
              )}
              {pts.map((p) => (
                <circle
                  key={p.i}
                  cx={x(p.i)}
                  cy={y(p.v)}
                  r={hover === p.i ? 5.5 : 4}
                  fill={s.kind === 'line' ? s.color : '#fff'}
                  stroke={s.kind === 'line' ? '#fff' : s.color}
                  strokeWidth={2}
                />
              ))}
              {s.kind === 'line' && last && (
                <text x={x(last.i) + 9} y={y(last.v)} dy="0.35em" fontSize={12} fontWeight={600} fill="var(--text)" className="tabular-nums">
                  {Math.round(last.v)}
                </text>
              )}
            </g>
          );
        })}
        <rect
          x={m.l - 8}
          y={0}
          width={iw + 16}
          height={height}
          fill="transparent"
          onPointerMove={onMove}
          onPointerDown={onMove}
          onPointerLeave={() => setHover(null)}
        />
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-6 z-10 w-max max-w-[220px] rounded-xl border border-border bg-bg-card px-3 py-2 text-xs text-text-dim shadow-[0_8px_24px_rgba(11,27,63,0.12)]"
          style={x(hover) > width / 2 ? { right: width - x(hover) + 12 } : { left: x(hover) + 12 }}
        >
          {tip(hover)}
        </div>
      )}
    </div>
  );
}
