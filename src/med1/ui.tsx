// Small UI pieces shared by the Medical Class 1 tests (Symbol Addition,
// Symbol Finding, D2) and UDLR. Same look as the other test pages.

import clsx from 'clsx';
import type { ReactNode } from 'react';
import { fmtClock } from '@/shared/exam';
import type { Score } from '@/shared/progress';

export function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="radio"
      aria-checked={active}
      className={clsx(
        'px-3 py-1.5 rounded-lg text-xs font-mono transition',
        active ? 'bg-accent text-bg' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
      )}
    >
      {children}
    </button>
  );
}

/** A labelled row of radio chips for a setup screen. */
export function ChipRow<T extends string | number>({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  hint?: ReactNode;
}) {
  return (
    <div>
      <div className="block font-mono text-[11px] text-text-dim mb-2">{label}</div>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-bg p-1.5">
        {options.map((o) => (
          <Chip key={String(o.value)} active={value === o.value} onClick={() => onChange(o.value)}>
            {o.label}
          </Chip>
        ))}
      </div>
      {hint && <p className="mt-2 text-[11px] text-text-dim/80 leading-relaxed">{hint}</p>}
    </div>
  );
}

export function Stat({ label, value, tone = 'text-text' }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-border bg-bg/40 px-3 py-2 text-center">
      <div className={clsx('text-xl font-semibold tabular-nums', tone)}>{value}</div>
      <div className="text-[11px] text-text-dim mt-0.5">{label}</div>
    </div>
  );
}

/** Cumulative score readout with a reset button, for the header. */
export function ScorePill({ score, onReset }: { score: Score; onReset: () => void }) {
  const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  return (
    <div className="hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-border bg-bg-card font-mono text-xs">
      <span className="text-text-dim/70">Score</span>
      <span className="text-text tabular-nums">
        {score.correct}
        <span className="text-text-dim/60">/{score.total}</span>
      </span>
      <span className="text-accent tabular-nums">{pct}%</span>
      <button
        type="button"
        onClick={() => {
          if (score.total === 0) return;
          if (typeof window !== 'undefined' && !window.confirm('Reset score to 0/0?')) return;
          onReset();
        }}
        disabled={score.total === 0}
        aria-label="Reset score"
        className="text-text-dim/70 hover:text-wrong disabled:opacity-30"
      >
        ↺
      </button>
    </div>
  );
}

export function ClockPill({ sec, warnAt = 10, label }: { sec: number; warnAt?: number; label?: string }) {
  return (
    <div
      className={clsx(
        'px-2.5 py-1.5 rounded-md border bg-bg-card tabular-nums font-mono text-xs',
        sec <= warnAt ? 'border-wrong text-wrong' : 'border-border text-text',
      )}
      aria-label={label ?? 'เวลาที่เหลือ'}
    >
      ⏱ {fmtClock(sec)}
    </div>
  );
}

export function HelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="How to play"
      className="px-2.5 py-1.5 rounded-md border border-border bg-bg-card text-text-dim hover:text-text text-[11px]"
    >
      ?
    </button>
  );
}

/** "How to play" modal: numbered steps plus an optional note box. */
export function HelpModal({
  title,
  steps,
  note,
  onClose,
}: {
  title: string;
  steps: ReactNode[];
  note?: ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40" onClick={onClose}>
      <div
        role="dialog"
        aria-label={title}
        className="relative max-w-md w-full max-h-[90dvh] overflow-y-auto rounded-2xl border border-border bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-text-dim hover:text-text font-mono text-sm" aria-label="Close">
          ✕
        </button>
        <h2 className="font-display text-lg font-medium text-text mb-4">{title}</h2>
        <ol className="space-y-3 text-sm text-text-dim leading-relaxed">
          {steps.map((s, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-mono text-accent font-semibold shrink-0">{i + 1}.</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        {note && <div className="mt-5 rounded-lg border border-border/50 bg-bg p-3 text-[11px] text-text-dim/90 leading-relaxed">{note}</div>}
        <button onClick={onClose} className="mt-5 w-full py-2 rounded-lg bg-accent text-bg font-mono text-xs transition">
          เข้าใจแล้ว →
        </button>
      </div>
    </div>
  );
}

/** Standard practice-time disclaimer shown on every Med 1 setup screen. */
export const PRACTICE_TIME_NOTE = 'เวลาและจำนวนข้อเป็นค่าประมาณสำหรับฝึก ไม่ใช่ข้อมูลทางการ';
