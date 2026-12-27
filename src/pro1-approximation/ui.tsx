// Small UI kit for one-item-at-a-time Pro 1 sheets (shared with the Memory
// Passage module): option buttons sized for speed, a numbered navigator, a
// keyboard hook (A–E / 1–5 answer, ← → move, Enter next) and a dwell timer.

import { useCallback, useEffect, useRef, type ReactNode } from 'react';
import clsx from 'clsx';
import { LogoMark } from '@/shared/LogoMark';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'missed' | 'dim';

export function OptionButton({
  letter,
  state,
  disabled,
  onClick,
  children,
  className,
}: {
  letter: string;
  state: OptionState;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === 'selected'}
      data-state={state}
      className={clsx(
        'flex min-h-12 w-full items-center gap-3 rounded-xl border-2 px-3 py-2 text-left transition-colors',
        state === 'idle' && 'border-border bg-bg-card enabled:hover:border-accent/60 enabled:hover:bg-bg-card-hover',
        state === 'selected' && 'border-accent bg-accent/10',
        state === 'correct' && 'border-correct bg-correct/10',
        state === 'wrong' && 'border-wrong bg-wrong/10',
        state === 'missed' && 'border-correct border-dashed bg-correct/5',
        state === 'dim' && 'border-border bg-bg-card opacity-60',
        disabled && 'cursor-default',
        className,
      )}
    >
      <span
        className={clsx(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-mono text-xs font-semibold',
          state === 'selected' ? 'border-accent bg-accent text-white' : 'border-border-strong text-text-dim',
          state === 'correct' && 'border-correct bg-correct text-white',
          state === 'wrong' && 'border-wrong bg-wrong text-white',
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </button>
  );
}

/** Numbered chips: jump to any item; shows answered / right / wrong. */
export function ItemNavigator({
  total,
  active,
  answered,
  marks,
  onJump,
}: {
  total: number;
  active: number;
  answered: (i: number) => boolean;
  /** After reveal: true right, false wrong, null blank. */
  marks?: (i: number) => boolean | null;
  onJump: (i: number) => void;
}) {
  return (
    <nav aria-label="เลือกข้อ" className="flex flex-wrap gap-1.5">
      {Array.from({ length: total }, (_, i) => {
        const m = marks ? marks(i) : undefined;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onJump(i)}
            aria-current={i === active ? 'step' : undefined}
            aria-label={`ข้อ ${i + 1}`}
            className={clsx(
              'h-8 min-w-8 rounded-md border px-1 font-mono text-xs tabular-nums',
              i === active && 'ring-2 ring-accent ring-offset-1 ring-offset-bg',
              m === true
                ? 'border-correct bg-correct/15 text-correct'
                : m === false
                  ? 'border-wrong bg-wrong/15 text-wrong'
                  : answered(i)
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-border text-text-dim',
            )}
          >
            {i + 1}
          </button>
        );
      })}
    </nav>
  );
}

/**
 * Keyboard for a one-item sheet: letters A..(A+k-1) and digits 1..k answer,
 * ← / → move, Enter = `onEnter`. Ignored while typing in an input.
 */
export function useSheetKeys({
  enabled,
  k,
  onAnswer,
  onMove,
  onEnter,
}: {
  enabled: boolean;
  k: number;
  onAnswer: (c: number) => void;
  onMove: (delta: number) => void;
  onEnter?: () => void;
}) {
  const ref = useRef({ onAnswer, onMove, onEnter });
  ref.current = { onAnswer, onMove, onEnter };
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      const key = e.key.toUpperCase();
      const li = LETTERS.indexOf(key as (typeof LETTERS)[number]);
      const di = /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
      const c = li >= 0 && li < k ? li : di >= 0 && di < k ? di : -1;
      if (c >= 0) {
        e.preventDefault();
        ref.current.onAnswer(c);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        ref.current.onMove(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        ref.current.onMove(-1);
      } else if (e.key === 'Enter' && ref.current.onEnter) {
        e.preventDefault();
        ref.current.onEnter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, k]);
}

/** Time spent on each item while it is the active one (ms). */
export function useDwell(total: number, active: number, running: boolean) {
  const dwell = useRef<number[]>(Array(total).fill(0));
  const since = useRef<number>(0);
  const last = useRef<number>(active);
  useEffect(() => {
    if (dwell.current.length !== total) dwell.current = Array(total).fill(0);
  }, [total]);
  useEffect(() => {
    if (!running) return;
    since.current = performance.now();
    last.current = active;
    return () => {
      const i = last.current;
      if (i >= 0 && i < dwell.current.length) dwell.current[i] = (dwell.current[i] ?? 0) + performance.now() - since.current;
    };
  }, [active, running]);
  const read = useCallback(() => {
    const out = dwell.current.slice();
    if (running && last.current >= 0 && last.current < out.length) out[last.current] = (out[last.current] ?? 0) + performance.now() - since.current;
    return out.map((x) => Math.round(x));
  }, [running]);
  const reset = useCallback(() => {
    dwell.current = Array(total).fill(0);
    since.current = performance.now();
  }, [total]);
  return { read, reset };
}

/** Scroll to the top (skipped under jsdom). */
export function toTop() {
  if (typeof window === 'undefined' || /jsdom/i.test(window.navigator.userAgent)) return;
  window.scrollTo({ top: 0 });
}

export function KeyHint({ k, practice }: { k: number; practice?: boolean }) {
  return (
    <p className="hidden md:block font-mono text-[11px] text-text-dim/80">
      แป้นพิมพ์: {LETTERS.slice(0, k).join(' ')} หรือ 1–{k} เลือกคำตอบ · ← → เปลี่ยนข้อ{practice ? ' · Enter ข้อต่อไป' : ''}
    </p>
  );
}

/** Page frame for a standalone Pro 1 test's setup and result screens. */
export function PageFrame({
  title,
  thai,
  onHome,
  onHelp,
  children,
}: {
  title: string;
  thai: string;
  onHome?: () => void;
  onHelp?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-bg text-text">
      <header className="sticky top-0 z-30 border-b border-border bg-bg">
        <div className="max-w-6xl mx-auto px-3 md:px-8 py-3 flex items-center gap-3">
          <button
            onClick={onHome}
            disabled={!onHome}
            aria-label="Back to home"
            className="group flex items-center gap-3 rounded-md px-1 -mx-1 enabled:hover:bg-bg-card-hover transition"
          >
            <LogoMark />
            <div className="font-mono text-xs text-text-dim leading-tight text-left">
              <div className="group-enabled:group-hover:text-text">
                Pro 1 · {title} <span className="text-text-dim">· {thai}</span>
              </div>
              {onHome && <div className="text-[11px] text-text-dim/70 group-hover:text-accent">← Aptitude Practice</div>}
            </div>
          </button>
          {onHelp && (
            <button
              onClick={onHelp}
              aria-label="How to play"
              className="ml-auto px-2.5 py-1.5 rounded-md border border-border bg-bg-card hover:bg-bg-card-hover text-text-dim hover:text-text font-mono text-xs"
            >
              ?
            </button>
          )}
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-3 md:px-8 py-6 md:py-10">{children}</main>
    </div>
  );
}

/** Modal "how to play" dialog (Esc or backdrop closes). */
export function HelpModal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-text/40"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-border-strong bg-bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium">
            วิธีทำ <span className="text-text-dim text-sm font-normal">({title})</span>
          </h2>
          <button onClick={onClose} aria-label="Close" className="text-text-dim hover:text-text px-2 py-1 rounded-md hover:bg-bg-card-hover">
            ✕
          </button>
        </div>
        <div className="space-y-3 text-sm text-text-dim leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

/** Read a saved level, ignoring old or garbage values. */
export function readLevel(key: string): 'easy' | 'normal' | 'hard' {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 'normal';
    const v = JSON.parse(raw) as unknown;
    const lv = typeof v === 'string' ? v : v && typeof v === 'object' ? (v as { level?: unknown }).level : undefined;
    return lv === 'easy' || lv === 'normal' || lv === 'hard' ? lv : 'normal';
  } catch {
    return 'normal';
  }
}

export function saveLevel(key: string, level: string) {
  try {
    window.localStorage.setItem(key, JSON.stringify({ level }));
  } catch {
    /* quota / privacy mode */
  }
}

export const newSeed = () => ((Date.now() ^ Math.floor((typeof performance !== 'undefined' ? performance.now() : 0) * 1000)) >>> 0) % 1_000_000_000;
