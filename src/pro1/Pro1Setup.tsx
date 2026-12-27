import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { PRO1_SOURCE, pro1Line } from './spec';
import type { Pro1Level } from './types';

export const LEVEL_LABEL: Record<Pro1Level, string> = {
  easy: 'ง่าย',
  normal: 'ระดับ Pro 1',
  hard: 'ยากกว่าจริง',
};

/** Level names for mock-file formats, where "normal" means the old paper's level. */
export const MOCK_LEVEL_LABEL: Record<Pro1Level, string> = {
  easy: 'ง่าย',
  normal: 'ระดับข้อสอบเก่า',
  hard: 'ยากกว่าข้อสอบเก่า',
};

export type Pro1Start = { mode: 'practice'; level: Pro1Level } | { mode: 'exam' };

/**
 * Start screen for a standalone Pro 1 test: Practice (pick a level, feedback
 * and review) or Exam (the real count and time, no feedback until the end).
 */
export function Pro1Setup({
  title,
  thai,
  spec,
  intro,
  howTo,
  onStart,
  defaultLevel = 'normal',
  pill = 'PRO 1',
  source = PRO1_SOURCE,
  levelLabels = LEVEL_LABEL,
}: {
  title: string;
  thai: string;
  spec: { items: number; seconds: number; estimate?: boolean; review?: string };
  intro: ReactNode;
  /** Optional worked example / rules. */
  howTo?: ReactNode;
  onStart: (s: Pro1Start) => void;
  defaultLevel?: Pro1Level;
  /** Badge above the title ("PRO 1", or "ข้อสอบเก่า" for mock-file formats). */
  pill?: string;
  /** Where the counts and times come from. */
  source?: string;
  /** Names shown on the level buttons. */
  levelLabels?: Record<Pro1Level, string>;
}) {
  const [level, setLevel] = useState<Pro1Level>(defaultLevel);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center gap-2 text-xs text-text-dim">
        <span className="rounded-full border border-accent/40 px-2 py-px text-[11px] text-accent">{pill}</span>
        <span>{thai}</span>
      </div>
      <h1 className="mt-1 font-display text-3xl font-medium">{title}</h1>
      <div className="mt-3 text-sm text-text leading-relaxed">{intro}</div>
      {spec.review && (
        <blockquote className="mt-4 border-l-2 border-border-strong pl-3 text-sm text-text-dim">
          “{spec.review}”
          <div className="mt-1 text-xs">— {source}</div>
        </blockquote>
      )}
      {howTo && <div className="mt-5">{howTo}</div>}

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-bg-card p-4">
          <div className="font-display text-lg">ฝึก</div>
          <p className="mt-1 text-sm text-text-dim">ทีละข้อ เฉลยทันทีพร้อมคำอธิบาย ไม่จับเวลา</p>
          <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="ระดับ">
            {(Object.keys(levelLabels) as Pro1Level[]).map((l) => (
              <button
                key={l}
                role="radio"
                aria-checked={level === l}
                onClick={() => setLevel(l)}
                className={clsx(
                  'rounded-full border px-3 py-1 text-sm',
                  level === l ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
                )}
              >
                {levelLabels[l]}
              </button>
            ))}
          </div>
          <button
            onClick={() => onStart({ mode: 'practice', level })}
            className="mt-4 w-full rounded-lg border border-accent px-3 py-2 text-sm font-medium text-accent hover:bg-accent/5"
          >
            เริ่มฝึก
          </button>
        </div>
        <div className="rounded-2xl border border-border bg-bg-card p-4">
          <div className="font-display text-lg">สอบเสมือนจริง</div>
          <p className="mt-1 text-sm text-text-dim">{pro1Line(spec)} · ไม่เฉลยจนกว่าจะส่งหรือหมดเวลา</p>
          <button
            onClick={() => onStart({ mode: 'exam' })}
            className="mt-4 w-full rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            เริ่มสอบ
          </button>
        </div>
      </div>
    </div>
  );
}
