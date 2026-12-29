import clsx from 'clsx';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useReducedMotion } from 'framer-motion';
import { UI, tr } from '../i18n';
import type { Bi, Lang } from '../types';
import { htmlText, svgText } from '../math';

// Building blocks for animated, interactive figures. A figure is an SVG plus
// sliders that change its inputs and a readout that shows the formula with the
// current numbers. Animations run on requestAnimationFrame, start when the
// figure scrolls into view, and never autoplay under reduced motion.

/** Figure palette: the site's Sky tokens, plus a few figure-only tints. */
export const C = {
  ink: '#0b1b3f',
  dim: '#4a5878',
  faint: '#b8cdeb',
  grid: '#dce7f7',
  sky: '#eaf2fe',
  paper: '#ffffff',
  accent: '#1667d9',
  warm: '#ea580c',
  green: '#16a34a',
  red: '#dc2626',
  amber: '#d97706',
  teal: '#0d9488',
  violet: '#6d28d9',
} as const;

export const fmt = (n: number, digits = 2) => {
  if (!Number.isFinite(n)) return '—';
  const r = Number(n.toFixed(digits));
  return r.toLocaleString('en-US', { maximumFractionDigits: digits });
};

export const deg = (d: number) => (d * Math.PI) / 180;

const hasRaf = () => typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function';

/** True once the element has scrolled into view (true right away where IntersectionObserver is missing). */
export function useInView<T extends Element>(): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && setSeen(true), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}

export type Anim = {
  /** Seconds since the last reset (scaled by speed). */
  t: number;
  playing: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  reset: () => void;
  /** Attach to the figure container: autoplay starts when it is in view. */
  ref: RefObject<HTMLDivElement>;
};

/**
 * Animation clock. `duration` stops (or loops, with `loop`) at that time.
 * Call `reset()` when inputs change to replay from the start.
 */
export function useAnim({ duration, loop = false, autoplay = true }: { duration?: number; loop?: boolean; autoplay?: boolean } = {}): Anim {
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);
  const last = useRef<number | null>(null);

  useEffect(() => {
    if (autoplay && !reduced && inView && !started.current) {
      started.current = true;
      setPlaying(true);
    }
  }, [autoplay, reduced, inView]);

  useEffect(() => {
    if (!playing || !hasRaf()) return;
    let id = 0;
    const step = (now: number) => {
      const dt = last.current === null ? 0 : Math.min(0.05, (now - last.current) / 1000);
      last.current = now;
      setT((prev) => {
        const next = prev + dt;
        if (duration !== undefined && next >= duration) {
          if (loop) return next % duration;
          setPlaying(false);
          return duration;
        }
        return next;
      });
      id = window.requestAnimationFrame(step);
    };
    id = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(id);
      last.current = null;
    };
  }, [playing, duration, loop]);

  const play = useCallback(() => {
    setT((prev) => (duration !== undefined && !loop && prev >= duration ? 0 : prev));
    setPlaying(true);
  }, [duration, loop]);
  const pause = useCallback(() => setPlaying(false), []);
  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);
  const reset = useCallback(() => {
    setT(0);
    if (!reduced) setPlaying(true);
  }, [reduced]);

  return { t, playing, play, pause, toggle, reset, ref };
}

/** Card around a figure: SVG stage, optional play bar, sliders and a live readout. */
export function FigureFrame({
  lang,
  title,
  anim,
  children,
  controls,
  readout,
  className,
}: {
  lang: Lang;
  title?: Bi;
  anim?: Anim;
  /** The SVG stage. */
  children: ReactNode;
  /** Sliders and toggles. */
  controls?: ReactNode;
  /** Live numbers, usually <Readout rows>. */
  readout?: ReactNode;
  className?: string;
}) {
  return (
    <div ref={anim?.ref} className={clsx('rounded-2xl border border-border bg-bg-card overflow-hidden', className)}>
      {(title || anim) && (
        <div className="flex items-center gap-2 px-4 pt-3">
          {title && <div className="text-sm font-medium text-text">{htmlText(tr(title, lang))}</div>}
          {anim && (
            <div className="ml-auto flex items-center gap-1">
              <button
                onClick={anim.toggle}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 h-8 text-xs font-medium text-text hover:bg-bg-card-hover"
                aria-label={tr(anim.playing ? UI.pause : UI.play, lang)}
              >
                {anim.playing ? <PauseIcon /> : <PlayIcon />}
                {tr(anim.playing ? UI.pause : UI.play, lang)}
              </button>
              <button
                onClick={anim.reset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 h-8 text-xs font-medium text-text-dim hover:text-text hover:bg-bg-card-hover"
              >
                <ResetIcon />
                {tr(UI.reset, lang)}
              </button>
            </div>
          )}
        </div>
      )}
      <div className="px-2 sm:px-4 pt-2">{children}</div>
      {(controls || readout) && (
        <div className="grid gap-4 p-4 md:grid-cols-[1fr_auto] items-start border-t border-border mt-2 bg-bg/40">
          {controls ? <div className="grid gap-3 sm:grid-cols-2">{controls}</div> : <div />}
          {readout}
        </div>
      )}
    </div>
  );
}

/** The SVG stage: a responsive viewBox with a light sky background. */
export function Stage({ w, h, children, label, className }: { w: number; h: number; children: ReactNode; label?: string; className?: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={clsx('w-full h-auto block select-none', className)} role="img" aria-label={label} style={{ maxHeight: 420 }}>
      <rect x={0} y={0} width={w} height={h} rx={12} fill={C.sky} />
      {children}
    </svg>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  digits,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
  digits?: number;
}) {
  const id = useId();
  return (
    <label htmlFor={id} className="block">
      <span className="flex items-baseline justify-between text-xs text-text-dim">
        <span>{htmlText(label)}</span>
        <span className="tabular-nums text-text font-medium">
          {fmt(value, digits ?? (step < 1 ? 2 : 0))}
          {unit && ` ${unit}`}
        </span>
      </span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-[var(--accent)]"
      />
    </label>
  );
}

/** A two- or three-way switch inside figures. */
export function Toggle<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-lg border border-border bg-bg-card p-0.5 self-start">
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={clsx('rounded-md px-2.5 py-1 text-xs', o.value === value ? 'bg-accent text-white font-medium' : 'text-text-dim hover:text-text')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Live readout: label on the left, value on the right, optional highlight. */
export function Readout({ rows }: { rows: { label: ReactNode; value: ReactNode; strong?: boolean; color?: string }[] }) {
  return (
    <dl className="min-w-[13rem] rounded-xl border border-border bg-bg-card px-3 py-2 text-sm space-y-1">
      {rows.map((r, i) => (
        <div key={i} className="flex items-baseline justify-between gap-4">
          <dt className="text-text-dim text-xs">{typeof r.label === 'string' ? htmlText(r.label) : r.label}</dt>
          <dd className={clsx('tabular-nums', r.strong ? 'font-medium text-text' : 'text-text')} style={r.color ? { color: r.color } : undefined}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A force / velocity arrow with an optional label at its tip. */
export function Vec({
  x1,
  y1,
  x2,
  y2,
  color = C.accent,
  label,
  width = 3,
  labelDx = 6,
  labelDy = -6,
  dashed,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  label?: string;
  width?: number;
  labelDx?: number;
  labelDy?: number;
  dashed?: boolean;
}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 1) return null;
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  const head = Math.min(12, len * 0.45);
  const bx = x2 - ux * head;
  const by = y2 - uy * head;
  const px = -uy * head * 0.5;
  const py = ux * head * 0.5;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? '6 5' : undefined} />
      <path d={`M ${x2} ${y2} L ${bx + px} ${by + py} L ${bx - px} ${by - py} Z`} fill={color} />
      {label && (
        <text x={x2 + labelDx} y={y2 + labelDy} fontSize={13} fill={color} fontWeight={600} fontFamily="Nunito, Anuphan, sans-serif">
          {svgText(label, 13)}
        </text>
      )}
    </g>
  );
}

/** SVG text in the site's UI font. */
export function Label({
  x,
  y,
  children,
  size = 13,
  color = C.ink,
  anchor = 'start',
  weight = 500,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  color?: string;
  anchor?: 'start' | 'middle' | 'end';
  weight?: number;
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontWeight={weight} fontFamily="Nunito, Anuphan, sans-serif">
      {typeof children === 'string' ? svgText(children, size) : children}
    </text>
  );
}

/** Simple plot axes with ticks, for graphs inside figures. */
export function Axes({
  x,
  y,
  w,
  h,
  xLabel,
  yLabel,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  xLabel?: string;
  yLabel?: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={C.paper} stroke={C.grid} />
      {[0.25, 0.5, 0.75].map((f) => (
        <g key={f}>
          <line x1={x + w * f} y1={y} x2={x + w * f} y2={y + h} stroke={C.grid} />
          <line x1={x} y1={y + h * f} x2={x + w} y2={y + h * f} stroke={C.grid} />
        </g>
      ))}
      <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={C.dim} strokeWidth={1.5} />
      <line x1={x} y1={y} x2={x} y2={y + h} stroke={C.dim} strokeWidth={1.5} />
      {xLabel && (
        <Label x={x + w} y={y + h + 16} anchor="end" size={11} color={C.dim}>
          {xLabel}
        </Label>
      )}
      {yLabel && (
        <Label x={x + 4} y={y - 6} size={11} color={C.dim}>
          {yLabel}
        </Label>
      )}
    </g>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="currentColor" aria-hidden>
      <path d="M7 5l12 7-12 7z" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="currentColor" aria-hidden>
      <rect x={6} y={5} width={4} height={14} rx={1} />
      <rect x={14} y={5} width={4} height={14} rx={1} />
    </svg>
  );
}
function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
      <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />
    </svg>
  );
}
