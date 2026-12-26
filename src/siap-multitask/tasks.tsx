// The five task panels. Each one is a view over (schedule, logs, t); every
// user action goes back up through a callback that logs it with its time.

import clsx from 'clsx';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/shared/Icon';
import { gradeTyped, type VerbalLang } from '@/shared/verbal';
import { BAND, GRID_COLS, GRID_ROWS, ZONES, coordLabel } from './difficulty';
import { arrowYAt, needleAt } from './schedule';
import type { GaugeReport, LampEvent, Logs, MathItem, Schedule, VerbalEvent } from './types';

export function TaskCard({
  n,
  title,
  en,
  children,
  className,
  right,
}: {
  n: number;
  title: string;
  en: string;
  children: ReactNode;
  className?: string;
  right?: ReactNode;
}) {
  return (
    <section className={clsx('rounded-2xl border border-border bg-bg-card p-3 flex flex-col min-h-0', className)}>
      <header className="flex items-baseline gap-2 mb-2">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-accent/10 text-accent font-mono text-[11px] font-semibold">
          {n}
        </span>
        <h2 className="text-sm font-medium text-text">{title}</h2>
        <span className="text-[11px] text-text-dim/70">{en}</span>
        {right && <span className="ml-auto">{right}</span>}
      </header>
      {children}
    </section>
  );
}

// ── 1 · plot ─────────────────────────────────────────────────────────────────

export function PlotTask({
  lamp,
  clickedInWindow,
  lastClick,
  onPlot,
}: {
  /** The lamp event that is green right now, if any. */
  lamp: LampEvent | null;
  /** The user already clicked during this green window (only the first click counts). */
  clickedInWindow: boolean;
  lastClick: { col: number; row: number; t: number } | null;
  onPlot: (col: number, row: number) => void;
}) {
  const green = !!lamp;
  return (
    <TaskCard n={1} title="พล็อตพิกัด" en="Plot" className="h-full">
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-3 w-full max-w-[400px]">
          <span
            aria-label={green ? 'ไฟเขียว' : 'ไฟแดง'}
            className={clsx(
              'w-12 h-12 rounded-full border-4 shrink-0 transition-colors duration-150',
              green ? 'bg-correct border-correct/40' : 'bg-wrong/80 border-wrong/30',
            )}
          />
          <div
            className="flex-1 h-12 rounded-xl border border-border bg-bg flex items-center px-4 font-mono text-2xl font-semibold tabular-nums text-text"
            aria-live="polite"
          >
            {green && !clickedInWindow ? coordLabel(lamp.col, lamp.row) : ''}
            {green && clickedInWindow && <span className="text-xs font-normal text-text-dim">พล็อตแล้ว</span>}
          </div>
        </div>
        <div
          className="grid gap-1 w-full max-w-[400px] aspect-square"
          style={{ gridTemplateColumns: `1.2rem repeat(${GRID_COLS.length}, 1fr)`, gridTemplateRows: `1.2rem repeat(${GRID_ROWS}, 1fr)` }}
        >
          <span />
          {GRID_COLS.map((c) => (
            <span key={c} className="flex items-end justify-center font-mono text-[11px] text-text-dim">
              {c}
            </span>
          ))}
          {Array.from({ length: GRID_ROWS }, (_, row) => (
            <Row key={row} row={row} lastClick={lastClick} onPlot={onPlot} />
          ))}
        </div>
      </div>
    </TaskCard>
  );
}

function Row({
  row,
  lastClick,
  onPlot,
}: {
  row: number;
  lastClick: { col: number; row: number; t: number } | null;
  onPlot: (col: number, row: number) => void;
}) {
  return (
    <>
      <span className="flex items-center justify-end pr-1 font-mono text-[11px] text-text-dim">{row + 1}</span>
      {GRID_COLS.map((c, col) => {
        const marked = lastClick && lastClick.col === col && lastClick.row === row;
        return (
          <button
            key={c}
            aria-label={coordLabel(col, row)}
            onPointerDown={(e) => {
              e.preventDefault();
              onPlot(col, row);
            }}
            className={clsx(
              'rounded-md border transition-colors',
              marked ? 'bg-accent/25 border-accent' : 'bg-bg border-border hover:bg-bg-card-hover',
            )}
          />
        );
      })}
    </>
  );
}

// ── 2 · arrow ────────────────────────────────────────────────────────────────

export function ArrowTask({
  sched,
  t,
  value,
  onEnter,
  lastEntry,
}: {
  sched: Schedule;
  t: number;
  value: number;
  onEnter: (v: number) => void;
  lastEntry: number | null;
}) {
  const [text, setText] = useState('');
  const y = arrowYAt(sched.arrowMotion, t);
  return (
    <TaskCard n={2} title="ตัวเลขบนลูกศร" en="Arrow" className="h-full">
      <div className="flex-1 min-h-0 flex gap-3">
        <div className="relative flex-1 min-h-[140px] rounded-xl bg-bg border border-border overflow-hidden">
          <div className="absolute left-1/2 top-2 bottom-2 w-px bg-border-strong" />
          <div
            className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ top: `${(1 - y) * 100}%` }}
            aria-hidden
          >
            <svg width="96" height="40" viewBox="0 0 96 40">
              <path d="M2 8 H66 V2 L94 20 L66 38 V32 H2 Z" fill="#ffffff" stroke="#4a5878" strokeWidth="2" strokeLinejoin="round" />
              <text x="36" y="26" textAnchor="middle" fontSize="17" fontWeight="600" fill="#0b1b3f" fontFamily="Nunito, sans-serif">
                {value}
              </text>
            </svg>
          </div>
        </div>
      </div>
      <form
        className="mt-2 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.length === 2) {
            onEnter(Number(text));
            setText('');
          }
        }}
      >
        <input
          value={text}
          inputMode="numeric"
          aria-label="เลขบนลูกศร"
          placeholder="เลข 2 หลัก"
          onChange={(e) => {
            const d = e.target.value.replace(/\D/g, '').slice(0, 2);
            if (d.length === 2) {
              onEnter(Number(d));
              setText('');
            } else setText(d);
          }}
          className="w-full rounded-lg border border-border bg-bg px-3 py-1.5 font-mono text-base tabular-nums text-text outline-none focus:border-accent"
        />
        <span className="shrink-0 font-mono text-[11px] text-text-dim/70 w-16 text-right">
          {lastEntry !== null ? `ส่ง ${lastEntry}` : ''}
        </span>
      </form>
    </TaskCard>
  );
}

// ── 3 · arithmetic ───────────────────────────────────────────────────────────

export function MathTask({
  items,
  answers,
  onAnswer,
}: {
  items: MathItem[];
  answers: Logs['mathAnswers'];
  onAnswer: (id: number, value: number | null) => void;
}) {
  const [text, setText] = useState('');
  const done = new Map(answers.map((a) => [a.id, a.value]));
  // Skipped items are logged as a null answer in the parent (not scored), so the cursor is the next untouched item.
  const [cursor, setCursor] = useState(0);
  const cur = items[cursor];
  const prev = items.slice(Math.max(0, cursor - 2), cursor);
  const next = items.slice(cursor + 1, cursor + 4);
  const submit = () => {
    if (!cur || text.trim() === '') return;
    onAnswer(cur.id, Number(text));
    setText('');
    setCursor((c) => c + 1);
  };
  return (
    <TaskCard
      n={3}
      title="คิดเลข"
      en="Arithmetic"
      className="h-full"
      right={<span className="font-mono text-[11px] text-text-dim">ทำแล้ว {done.size}</span>}
    >
      <ol className="flex-1 min-h-0 flex flex-col justify-center gap-1 font-mono tabular-nums">
        {prev.map((m) => (
          <li key={m.id} className="flex items-center gap-2 px-2 text-sm text-text-dim/60">
            <span className="w-24">{m.text} =</span>
            <span>{done.has(m.id) ? done.get(m.id) : '—'}</span>
          </li>
        ))}
        {cur && (
          <li className="flex items-center gap-2 rounded-lg bg-accent/5 border border-accent/30 px-2 py-1">
            <span className="w-24 text-lg text-text">{cur.text} =</span>
            <form
              className="flex-1 flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <input
                value={text}
                inputMode="numeric"
                aria-label={`คำตอบ ${cur.text}`}
                onChange={(e) => setText(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
                className="w-20 rounded-md border border-border bg-bg-card px-2 py-1 text-lg text-text outline-none focus:border-accent"
              />
              <button type="submit" className="px-2 py-1 rounded-md bg-accent text-bg text-xs" aria-label="ส่งคำตอบ">
                <Icon name="enter" size={14} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onAnswer(cur.id, null);
                  setText('');
                  setCursor((c) => c + 1);
                }}
                className="ml-auto px-2 py-1 rounded-md border border-border text-[11px] text-text-dim hover:text-text"
              >
                ข้าม
              </button>
            </form>
          </li>
        )}
        {next.map((m) => (
          <li key={m.id} className="px-2 text-sm text-text-dim">
            {m.text} =
          </li>
        ))}
      </ol>
    </TaskCard>
  );
}

// ── 4 · gauge ────────────────────────────────────────────────────────────────

const GAUGE_H = 220;

export function GaugeTask({
  sched,
  t,
  resolved,
  report,
  reported,
  onPress,
  onReport,
}: {
  sched: Schedule;
  t: number;
  resolved: Record<number, number>;
  report: GaugeReport | null;
  reported: boolean;
  onPress: (dir: 'up' | 'down') => void;
  onReport: (zone: number, pos: number) => void;
}) {
  const pos = needleAt(sched, t, resolved);
  const yOf = (v: number) => GAUGE_H - (v / 100) * GAUGE_H;
  const asking = !!report && !reported;
  return (
    <TaskCard n={4} title="เกจ" en="Indicator" className="h-full">
      <div className="flex-1 min-h-0 flex items-center justify-center gap-4">
        <svg width="84" height={GAUGE_H + 8} viewBox={`-4 -4 84 ${GAUGE_H + 8}`} aria-label="เกจ">
          <rect x="0" y="0" width="44" height={GAUGE_H} rx="6" fill="#f3f8ff" stroke="#b8cdeb" />
          <rect x="1" y={yOf(BAND[1])} width="42" height={yOf(BAND[0]) - yOf(BAND[1])} fill="#16a34a" opacity="0.16" />
          <line x1="0" x2="44" y1={yOf(BAND[1])} y2={yOf(BAND[1])} stroke="#16a34a" strokeWidth="1.5" />
          <line x1="0" x2="44" y1={yOf(BAND[0])} y2={yOf(BAND[0])} stroke="#16a34a" strokeWidth="1.5" />
          {Array.from({ length: ZONES - 1 }, (_, i) => {
            const v = (100 / ZONES) * (i + 1);
            return <line key={i} x1="44" x2="54" y1={yOf(v)} y2={yOf(v)} stroke="#4a5878" strokeWidth="1" />;
          })}
          {Array.from({ length: ZONES }, (_, i) => (
            <text
              key={i}
              x="66"
              y={yOf((100 / ZONES) * (i + 0.5)) + 4}
              textAnchor="middle"
              fontSize="12"
              fill="#4a5878"
              fontFamily="Nunito, sans-serif"
            >
              {i + 1}
            </text>
          ))}
          <g transform={`translate(0 ${yOf(pos)})`}>
            <line x1="2" x2="42" y1="0" y2="0" stroke="#0b1b3f" strokeWidth="3" strokeLinecap="round" />
            <path d="M42 0 L52 -5 L52 5 Z" fill="#0b1b3f" />
          </g>
        </svg>
        <div className="flex flex-col gap-2">
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onPress('up');
            }}
            className="w-16 h-12 rounded-xl border border-border bg-bg hover:bg-bg-card-hover text-text text-lg"
            aria-label="Up — เข็มสูงเกินแถบ"
          >
            ▲
          </button>
          <button
            onPointerDown={(e) => {
              e.preventDefault();
              onPress('down');
            }}
            className="w-16 h-12 rounded-xl border border-border bg-bg hover:bg-bg-card-hover text-text text-lg"
            aria-label="Down — เข็มต่ำกว่าแถบ"
          >
            ▼
          </button>
        </div>
      </div>
      <div className="mt-2">
        <div className={clsx('text-[11px] mb-1 h-4', asking ? 'text-accent-warm font-semibold' : 'text-text-dim/60')}>
          {asking ? 'รายงานตำแหน่ง: เข็มอยู่โซนไหน' : reported && report ? 'รายงานแล้ว' : 'รายงานตำแหน่ง (เมื่อมีคำสั่ง)'}
        </div>
        <div className="grid grid-cols-5 gap-1">
          {Array.from({ length: ZONES }, (_, i) => (
            <button
              key={i}
              disabled={!asking}
              onPointerDown={(e) => {
                e.preventDefault();
                if (asking) onReport(i + 1, pos);
              }}
              className={clsx(
                'py-1.5 rounded-md border font-mono text-sm transition',
                asking ? 'border-accent-warm/60 bg-accent-warm/5 text-text hover:bg-accent-warm/15' : 'border-border text-text-dim/40',
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </TaskCard>
  );
}

// ── 5 · spoken questions ─────────────────────────────────────────────────────

export type VerbalState = { typed?: string; revealed?: boolean; result?: boolean };

export function VerbalTask({
  ev,
  index,
  t,
  lang,
  showText,
  state,
  onTyped,
  onReveal,
  onSelfGrade,
}: {
  ev: VerbalEvent | null;
  index: number;
  t: number;
  lang: VerbalLang;
  showText: boolean;
  state: VerbalState | undefined;
  onTyped: (correct: boolean, typed: string) => void;
  onReveal: () => void;
  onSelfGrade: (correct: boolean) => void;
}) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => setText(''), [ev?.id]);
  const left = ev ? Math.max(0, (ev.deadline - t) / (ev.deadline - ev.t)) : 0;
  return (
    <TaskCard n={5} title="คำถามเสียง" en="Questions" className="h-full">
      {!ev ? (
        <div className="flex-1 flex items-center justify-center text-sm text-text-dim/60">รอคำถาม…</div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs text-text-dim">
            <Icon name="volume-on" size={14} className="text-accent" />
            <span>คำถามที่ {index + 1}</span>
            <div className="ml-auto w-24 h-1.5 rounded-full bg-border overflow-hidden">
              <div className="h-full bg-accent/60" style={{ width: `${left * 100}%` }} />
            </div>
          </div>
          {showText && <p className="text-base text-text leading-snug">{ev.item.prompt[lang]}</p>}
          {state?.result !== undefined ? (
            <div
              className={clsx(
                'rounded-lg px-3 py-2 text-sm',
                state.result ? 'bg-correct/10 text-correct' : 'bg-wrong/10 text-wrong',
              )}
            >
              {state.result ? '✓ ถูก' : '✗ ไม่ถูก'} · เฉลย <strong className="font-mono">{ev.item.answer[lang]}</strong>
            </div>
          ) : state?.revealed ? (
            <div className="flex flex-col gap-2">
              <div className="rounded-lg bg-bg border border-border px-3 py-2 text-sm text-text">
                เฉลย: <strong className="font-mono">{ev.item.answer[lang]}</strong>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => onSelfGrade(true)}
                  className="flex-1 py-1.5 rounded-lg border border-correct/50 text-correct hover:bg-correct/10 text-sm"
                >
                  ✓ ตอบถูก
                </button>
                <button
                  onClick={() => onSelfGrade(false)}
                  className="flex-1 py-1.5 rounded-lg border border-wrong/50 text-wrong hover:bg-wrong/10 text-sm"
                >
                  ✗ ตอบผิด
                </button>
              </div>
            </div>
          ) : (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (text.trim()) onTyped(gradeTyped(ev.item, text), text);
              }}
            >
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  aria-label="พิมพ์คำตอบ"
                  placeholder="พิมพ์คำตอบ แล้ว Enter"
                  className="flex-1 min-w-0 rounded-lg border border-border bg-bg px-3 py-1.5 text-base text-text outline-none focus:border-accent"
                />
                <button type="submit" className="px-3 rounded-lg bg-accent text-bg text-xs">
                  ส่ง
                </button>
              </div>
              <button
                type="button"
                onClick={onReveal}
                className="self-start text-[11px] text-accent hover:underline"
              >
                พูดตอบแล้ว → ดูเฉลยแล้วให้คะแนนตัวเอง
              </button>
            </form>
          )}
        </div>
      )}
    </TaskCard>
  );
}
