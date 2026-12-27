import { Fragment } from 'react';
import clsx from 'clsx';
import type { MOption, MQuestion, Passage } from './types';
import { factSentence } from './generate';

export type FactMark = { n: number; tone: 'right' | 'wrong' | 'blank' };

/**
 * The passage as plain paragraphs. In review, each asked fact is marked
 * with its question number; the focused question's fact and the passage
 * value that fooled the taker are highlighted.
 */
export function PassageView({
  passage,
  marks,
  focusFact,
  sourceFact,
  onFactClick,
  reading,
}: {
  passage: Passage;
  marks?: Map<string, FactMark>;
  focusFact?: string | null;
  sourceFact?: string | null;
  onFactClick?: (factId: string) => void;
  /** Reading phase: larger type, no selection (no notes). */
  reading?: boolean;
}) {
  const factText = new Map(passage.facts.map((f) => [f.id, f.text]));
  return (
    <article
      className={clsx(
        'rounded-2xl border border-border bg-bg-card p-4 md:p-7',
        reading && 'select-none',
      )}
      lang="en"
      aria-label="Passage"
    >
      <h2 className={clsx('font-display font-medium text-text', reading ? 'text-xl md:text-2xl' : 'text-lg')}>{passage.title}</h2>
      <div className={clsx('mt-3 space-y-3 text-text', reading ? 'text-[17px] md:text-lg leading-[1.75]' : 'text-[15px] leading-relaxed')}>
        {passage.paragraphs.map((segs, pi) => (
          <p key={pi}>
            {segs.map((s, si) => {
              if (s.t === 'text') return <Fragment key={si}>{s.text}</Fragment>;
              const m = marks?.get(s.id);
              const isFocus = focusFact === s.id;
              const isSource = sourceFact === s.id;
              const text = factText.get(s.id) ?? '';
              if (!m && !isSource) return <Fragment key={si}>{text}</Fragment>;
              return (
                <span
                  key={si}
                  data-fact={s.id}
                  onClick={onFactClick && m ? () => onFactClick(s.id) : undefined}
                  className={clsx(
                    'rounded px-0.5 whitespace-nowrap',
                    m && 'underline decoration-2 underline-offset-4',
                    m?.tone === 'right' && 'decoration-correct',
                    m?.tone === 'wrong' && 'decoration-wrong',
                    m?.tone === 'blank' && 'decoration-text-dim/50',
                    isFocus && 'bg-accent/15 ring-1 ring-accent',
                    isSource && 'bg-accent-warm/20 ring-1 ring-accent-warm',
                    onFactClick && m && 'cursor-pointer',
                  )}
                >
                  {m && (
                    <sup
                      className={clsx(
                        'mr-0.5 font-mono text-[10px] font-semibold',
                        m.tone === 'right' ? 'text-correct' : m.tone === 'wrong' ? 'text-wrong' : 'text-text-dim',
                      )}
                    >
                      {m.n}
                    </sup>
                  )}
                  {text}
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </article>
  );
}

export const KIND_TAG: Record<MOption['kind'], string> = {
  correct: 'คำตอบ',
  swap: 'สลับเหตุการณ์',
  intrusion: 'ค่าจากเรื่องอื่นในบทความ',
  near: 'ค่าใกล้เคียง ไม่มีในบทความ',
  far: 'ไม่มีในบทความ',
};

/** One-line reason for an option (Thai), with the passage sentence for passage values. */
export function optionReason(q: MQuestion, o: MOption, passage: Passage, withSentence: boolean): string {
  if (o.kind === 'correct') {
    return withSentence ? `บทความเขียนว่า “${factSentence(passage, q.factId)}”` : 'ตรงกับบทความ';
  }
  if (o.kind === 'swap' || o.kind === 'intrusion') {
    const head = o.kind === 'swap' ? 'มีในบทความ แต่เป็นค่าของเหตุการณ์ใกล้ ๆ กัน (สลับเหตุการณ์)' : 'มีในบทความ แต่เป็นค่าของอีกเรื่องหนึ่ง';
    return withSentence && o.sourceFact ? `${head}: “${factSentence(passage, o.sourceFact)}”` : head;
  }
  if (o.kind === 'near') return 'ไม่มีในบทความ — ใกล้กับคำตอบหรือค่าอื่นในบทความ (จำได้คร่าว ๆ แต่ไม่แม่น)';
  return 'ไม่มีในบทความ';
}
