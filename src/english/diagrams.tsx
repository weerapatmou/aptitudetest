import clsx from 'clsx';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';
import { hasThai, Rich } from './Rich';
import type { CardsDiagram, Diagram, MorphDiagram, ScaleDiagram, SetsDiagram, TimelineDiagram, TimelineItem, Tone } from './types';

/**
 * The five picture diagrams, ported from the original engine. Each item has
 * `at` (a step index, default 0) and shows once the player reaches that step.
 * Geometry is unchanged; colours come from the site palette.
 */
const toneColor = (t?: Tone) =>
  t === 'ink' ? 'var(--gg-ink)' : t === 'muted' ? 'var(--color-border-strong)' : t === 'text' ? 'var(--color-text)' : 'var(--gg-pen)';
const labelClass = (s: string) => (/[a-z]/i.test(s) && !hasThai(s) ? 'lbl-en' : 'lbl');
const on = (at: number | undefined, step: number) => (at ?? 0) <= step;

function T({ x, y, children, cls = 'lbl', anchor = 'middle', fill }: { x: number; y: number; children: string; cls?: string; anchor?: 'start' | 'middle' | 'end'; fill?: string }) {
  return (
    <text x={x} y={y} className={cls} textAnchor={anchor} style={fill ? { fill } : undefined}>
      {children}
    </text>
  );
}

export function Timeline({ spec, step }: { spec: TimelineDiagram; step: number }) {
  const W = 720, L = 56, R = 664;
  const X = (t: number) => L + ((Math.max(-1, Math.min(1, t)) + 1) / 2) * (R - L);
  // lanes: an explicit `row`, or auto by order for items that need one
  const items = useMemo(() => {
    let auto = 0;
    return spec.items.map((it) => (it.row == null && it.k !== 'ref' ? { ...it, row: auto++ % 3 } : it));
  }, [spec.items]);
  const lanes = Math.max(1, ...items.map((i) => (i.row == null ? 0 : i.row + 1)));
  const laneH = 50, top = 24, base = top + lanes * laneH + 16, H = base + 56;
  const laneY = (r: number) => base - 28 - r * laneH;
  const ax = spec.axis ?? {};

  const item = (it: TimelineItem, i: number) => {
    const c = toneColor(it.tone);
    const y = it.row == null ? 0 : laneY(it.row);
    const label = (x: number, yy: number) => (
      <>
        {it.label && <T x={x} y={yy} cls={labelClass(it.label)}>{it.label}</T>}
        {it.note && <T x={x} y={yy + 18} cls="lbl-s">{it.note}</T>}
      </>
    );
    let body: React.ReactNode = null;
    switch (it.k) {
      case 'point': {
        const x = X(it.t);
        body = (
          <>
            <line x1={x} y1={y + 8} x2={x} y2={base} stroke={c} strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />
            <path d={`M${x - 7} ${base - 7} L${x + 7} ${base + 7} M${x + 7} ${base - 7} L${x - 7} ${base + 7}`} stroke={c} strokeWidth={2.2} strokeLinecap="round" />
            {label(x, y)}
          </>
        );
        break;
      }
      case 'span': {
        const a = X(it.from), b = X(it.to), n = Math.max(2, Math.round((b - a) / 18));
        let d = `M${a} ${y + 14}`;
        for (let k = 0; k < n; k++) {
          const x1 = a + ((k + 0.5) * (b - a)) / n, x2 = a + ((k + 1) * (b - a)) / n;
          d += ` Q${x1} ${y + (k % 2 ? 20 : 8)} ${x2} ${y + 14}`;
        }
        body = (
          <>
            <path d={d} stroke={c} strokeWidth={2.4} fill="none" strokeLinecap="round" className="draw" pathLength={1} />
            {label((a + b) / 2, y)}
          </>
        );
        break;
      }
      case 'state': {
        const a = X(it.from), b = X(it.to);
        const fill = it.tone === 'ink' ? 'var(--gg-ink-soft)' : it.tone === 'muted' || it.tone === 'text' ? 'var(--gg-raised)' : 'var(--gg-pen-soft)';
        body = (
          <>
            <rect x={a} y={y + 8} width={Math.max(4, b - a)} height={12} rx={6} fill={fill} stroke={c} strokeWidth={1} />
            {label((a + b) / 2, y)}
          </>
        );
        break;
      }
      case 'repeat': {
        const a = X(it.from), b = X(it.to), n = it.n || 7;
        body = (
          <>
            {Array.from({ length: n }, (_, k) => {
              const x = a + (k * (b - a)) / (n - 1 || 1);
              return <path key={k} d={`M${x - 5} ${y + 14} L${x - 1} ${y + 19} L${x + 6} ${y + 8}`} stroke={c} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
            })}
            {label((a + b) / 2, y)}
          </>
        );
        break;
      }
      case 'arrow': {
        const a = X(it.from), b = X(it.to);
        body = (
          <>
            <path d={`M${a} ${y + 14} L${b - 2} ${y + 14}`} stroke={c} strokeWidth={2.4} fill="none" strokeLinecap="round" className="draw" pathLength={1} />
            <path d={`M${b - 9} ${y + 8} L${b - 1} ${y + 14} L${b - 9} ${y + 20}`} stroke={c} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={a} cy={y + 14} r={3.5} fill={c} />
            {label((a + b) / 2, y)}
          </>
        );
        break;
      }
      case 'ref': {
        const x = X(it.t);
        const cc = it.tone ? c : 'var(--gg-ink)';
        body = (
          <>
            <line x1={x} y1={top - 4} x2={x} y2={base} stroke={cc} strokeWidth={1.5} strokeDasharray="5 4" />
            <circle cx={x} cy={base} r={5} fill={cc} />
            {it.label && <T x={x} y={top - 12} fill={cc}>{it.label}</T>}
          </>
        );
        break;
      }
    }
    return (
      <g key={i} className={clsx('d', on(it.at, step) && 'in')}>
        {body}
      </g>
    );
  };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="timeline" className="w-full h-auto block overflow-visible">
      <line x1={24} y1={base} x2={W - 16} y2={base} stroke="var(--color-text-dim)" strokeWidth={1.5} />
      <path d={`M${W - 22} ${base - 5} L${W - 14} ${base} L${W - 22} ${base + 5}`} stroke="var(--color-text-dim)" strokeWidth={1.5} fill="none" />
      <T x={24} y={base + 40} cls="axis-l" anchor="start">{ax.left || 'past'}</T>
      <T x={W - 16} y={base + 40} cls="axis-l" anchor="end">{ax.right || 'future'}</T>
      {!spec.noNow && (
        <>
          <line x1={X(0)} y1={top - 8} x2={X(0)} y2={base + 8} stroke="var(--color-text)" strokeWidth={1} strokeDasharray="2 4" />
          <T x={X(0)} y={base + 24} cls="axis-l">{ax.now || 'now'}</T>
        </>
      )}
      {items.map(item)}
    </svg>
  );
}

export function Scale({ spec, step }: { spec: ScaleDiagram; step: number }) {
  const W = 720, L = 60, R = 660, base = 120, H = 200;
  const lane = useMemo(() => {
    const m: Record<number, number> = {};
    spec.items.map((it, i) => ({ it, i })).sort((a, b) => a.it.v - b.it.v).forEach((o, k) => (m[o.i] = k % 2));
    return m;
  }, [spec.items]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="scale" className="w-full h-auto block overflow-visible">
      <line x1={L} y1={base} x2={R} y2={base} stroke="var(--color-text-dim)" strokeWidth={1.5} />
      {Array.from({ length: 11 }, (_, i) => {
        const x = L + (i * (R - L)) / 10;
        return <line key={i} x1={x} y1={base - (i % 5 ? 4 : 8)} x2={x} y2={base + (i % 5 ? 4 : 8)} stroke="var(--color-border-strong)" strokeWidth={1} />;
      })}
      <T x={L} y={base + 32} cls="axis-l" anchor="start">{spec.left || '0%'}</T>
      <T x={R} y={base + 32} cls="axis-l" anchor="end">{spec.right || '100%'}</T>
      {spec.title && <T x={(L + R) / 2} y={base + 32} cls="lbl-s">{spec.title}</T>}
      {spec.items.map((it, i) => {
        const x = L + Math.max(0, Math.min(1, it.v)) * (R - L);
        const y = lane[i] ? base - 70 : base - 28;
        const c = toneColor(it.tone);
        const shown = on(it.at, step);
        return (
          <g key={i} className={clsx('d', shown && 'in')} style={{ transform: shown ? 'none' : 'translateY(6px)' }}>
            <line x1={x} y1={y + 6} x2={x} y2={base - 6} stroke={c} strokeWidth={1} opacity={0.5} />
            <circle cx={x} cy={base} r={6} fill={c} />
            <T x={x} y={y} cls={hasThai(it.label) ? 'lbl' : 'lbl-en'}>{it.label}</T>
            {it.note && <T x={x} y={base + 52 + (lane[i] ? 16 : 0)} cls="lbl-s">{it.note}</T>}
          </g>
        );
      })}
    </svg>
  );
}

/** Word order changes: the same word keeps its identity and slides to its new place. */
export function Morph({ spec, step }: { spec: MorphDiagram; step: number }) {
  const reduce = useReducedMotion();
  const row = spec.rows[Math.min(step, spec.rows.length - 1)];
  const tokens = useMemo(() => {
    if (!row) return [];
    const seen: Record<string, number> = {};
    return String(row.s)
      .trim()
      .split(/\s+/)
      .map((raw) => {
        const hl = raw[0] === '*';
        const w = hl ? raw.slice(1) : raw;
        const base = w.toLowerCase().replace(/[.,!?]$/, '') || w;
        seen[base] = (seen[base] ?? 0) + 1;
        return { k: `${base}#${seen[base]}`, text: w.replace(/_/g, ' '), hl };
      });
  }, [row]);
  return (
    <div className="grid gap-4 py-2">
      <div className="flex flex-wrap gap-2 items-center min-h-12">
        <AnimatePresence initial={false} mode="popLayout">
          {tokens.map((tk) => (
            <motion.span
              key={tk.k}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className={clsx(
                'gg-tok rounded-lg border px-3 py-2.5 text-xl leading-none',
                tk.hl ? 'border-accent bg-[var(--gg-pen-soft)]' : 'border-border-strong bg-bg',
              )}
            >
              {tk.text}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
      {row?.note && <div className="text-sm text-text-dim">{row.note}</div>}
    </div>
  );
}

export function Sets({ spec, step }: { spec: SetsDiagram; step: number }) {
  return (
    <div className="grid gap-4 py-2 [grid-template-columns:repeat(auto-fit,minmax(150px,1fr))]">
      {spec.groups.map((gr, i) => {
        const n = gr.n == null ? 5 : gr.n;
        return (
          <div
            key={i}
            className={clsx(
              'gg-reveal rounded-xl px-3 pt-4 pb-3 text-center',
              gr.ring ? 'border-[1.5px] border-accent' : 'border border-dashed border-border-strong',
              on(gr.at, step) && 'in',
            )}
          >
            <div className="flex flex-wrap gap-2 justify-center items-center min-h-12">
              {gr.fluid ? (
                <div
                  className={clsx('w-24 h-10 border-[1.5px]', gr.pick?.length ? 'border-accent bg-[var(--gg-pen-soft)]' : 'border-[var(--gg-ink)] bg-[var(--gg-ink-soft)]')}
                  style={{ borderRadius: '40% 60% 55% 45% / 60% 45% 55% 40%' }}
                />
              ) : n === 0 ? (
                <span className="text-sm text-text-dim">∅</span>
              ) : (
                Array.from({ length: n }, (_, k) => {
                  const pick = gr.pick?.includes(k);
                  const ghost = gr.ghost?.includes(k);
                  return (
                    <span
                      key={k}
                      className={clsx(
                        'w-[18px] h-[18px] rounded-full border-[1.5px]',
                        pick ? 'bg-accent border-accent' : 'bg-bg-card border-text-dim',
                        ghost && 'border-dashed opacity-50',
                      )}
                    />
                  );
                })
              )}
            </div>
            {gr.label && <Rich as="div" text={gr.label} className="mt-3 text-lg leading-snug font-medium" />}
            {gr.note && <div className="mt-1 text-[13px] text-text-dim leading-normal">{gr.note}</div>}
          </div>
        );
      })}
    </div>
  );
}

export function Cards({ spec, step }: { spec: CardsDiagram; step: number }) {
  return (
    <div className="grid gap-3 py-2 [grid-template-columns:repeat(auto-fit,minmax(180px,1fr))]">
      {spec.items.map((c, i) => (
        <div key={i} className={clsx('gg-reveal rounded-xl border border-border bg-bg px-4 py-3.5', on(c.at, step) && 'in')}>
          {c.h && <Rich as="div" text={c.h} className="text-lg leading-snug font-medium text-text mb-1" />}
          {c.p && <Rich as="p" text={c.p} className="text-sm text-text-dim leading-relaxed" />}
        </div>
      ))}
    </div>
  );
}

export function DiagramView({ spec, step }: { spec: Diagram; step: number }) {
  switch (spec.type) {
    case 'timeline':
      return <Timeline spec={spec} step={step} />;
    case 'scale':
      return <Scale spec={spec} step={step} />;
    case 'morph':
      return <Morph spec={spec} step={step} />;
    case 'sets':
      return <Sets spec={spec} step={step} />;
    case 'cards':
      return <Cards spec={spec} step={step} />;
  }
}
