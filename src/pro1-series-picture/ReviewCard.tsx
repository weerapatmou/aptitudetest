import { useState } from 'react';
import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import { FrameSvg, type Highlight } from './FrameSvg';
import { FrameCell } from './ItemBoard';
import { LETTERS, type AttrKey, type Picks, type SeriesItem } from './types';
import { diff, domainOf } from './generate/attrs';
import { ATTR_NAME, changingRules, ruleText, stepShort } from './generate/describe';

export const RULE_COLORS = ['#1667d9', '#ea580c', '#0d9488'] as const;

export type ItemStatus = 'right' | 'half' | 'wrong' | 'blank';

export function itemStatus(item: SeriesItem, p: Picks): ItemStatus {
  if (p[0] === null && p[1] === null) return 'blank';
  const r6 = p[0] === item.answer[0];
  const r7 = p[1] === item.answer[1];
  return r6 && r7 ? 'right' : r6 || r7 ? 'half' : 'wrong';
}

const STATUS_TEXT: Record<ItemStatus, string> = {
  right: 'ถูกทั้งสองช่อง',
  half: 'ถูกช่องเดียว — ข้อนี้ยังไม่ได้คะแนน',
  wrong: 'ยังไม่ถูก',
  blank: 'ไม่ได้ตอบ',
};

/** Rules a taker must find, with a colour each (kind alternation last). */
export function ruleChips(item: SeriesItem) {
  const rules = changingRules(item).sort((a, b) => (a.key === 'kind' ? 1 : 0) - (b.key === 'kind' ? 1 : 0));
  return rules.map((r, i) => ({ rule: r, color: RULE_COLORS[i % RULE_COLORS.length]!, text: ruleText(item.scene, r) }));
}

/** Frame-by-frame chain: one entry per transition, listing each rule's change. */
export function ruleChain(item: SeriesItem): Array<{ label: string; group: 'all' | 'odd' | 'even'; parts: Array<{ key: AttrKey; text: string; color: string }> }> {
  const chips = ruleChips(item).filter((c) => c.rule.key !== 'kind');
  const pairs: Array<[number, number, 'all' | 'odd' | 'even']> = item.interleaved
    ? [
        [0, 2, 'odd'],
        [2, 4, 'odd'],
        [4, 6, 'odd'],
        [1, 3, 'even'],
        [3, 5, 'even'],
      ]
    : [0, 1, 2, 3, 4, 5].map((i) => [i, i + 1, 'all'] as [number, number, 'all']);
  return pairs.map(([a, b, group]) => ({
    label: `${a + 1}→${b + 1}`,
    group,
    parts: chips.map((c) => {
      const k = c.rule.key;
      const from = item.frames[a]![k]!;
      const to = item.frames[b]![k]!;
      return { key: k, color: c.color, text: stepShort(item.scene, k, from, to, diff(domainOf(item.scene, k), from, to)) };
    }),
  }));
}

export function ReviewCard({
  item,
  index,
  picks,
  animate = true,
}: {
  item: SeriesItem;
  index: number;
  picks: Picks;
  animate?: boolean;
}) {
  const reduced = !!useReducedMotion();
  const chips = ruleChips(item);
  const [on, setOn] = useState<Set<AttrKey>>(() => new Set(chips.map((c) => c.rule.key)));
  const highlights: Highlight[] = chips.filter((c) => on.has(c.rule.key)).map((c) => ({ key: c.rule.key, color: c.color }));
  const status = itemStatus(item, picks);
  const chain = ruleChain(item);
  const anim = animate && !reduced;
  const toggle = (k: AttrKey) =>
    setOn((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  return (
    <section id={`review-${index}`} data-review={index} className="rounded-2xl border border-border bg-bg-card p-3 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="font-mono text-xs text-text-dim">
          ข้อ <span className="text-text">{index + 1}</span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span
            className={clsx(
              'font-medium',
              status === 'right' ? 'text-correct' : status === 'blank' ? 'text-text-dim' : status === 'half' ? 'text-accent-warm' : 'text-wrong',
            )}
          >
            {STATUS_TEXT[status]}
          </span>
          <span className="font-mono text-xs text-text-dim">
            เฉลย 6 = <b className="text-correct">{LETTERS[item.answer[0]]}</b> · 7 = <b className="text-correct">{LETTERS[item.answer[1]]}</b>
          </span>
          {status !== 'blank' && (
            <span className="font-mono text-xs text-text-dim">
              คุณตอบ 6 = {picks[0] !== null ? LETTERS[picks[0]] : '–'} · 7 = {picks[1] !== null ? LETTERS[picks[1]] : '–'}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="กฎของข้อนี้">
        {chips.map((c) => (
          <button
            key={c.rule.key}
            type="button"
            onClick={() => toggle(c.rule.key)}
            aria-pressed={on.has(c.rule.key)}
            className={clsx('rounded-full border px-2.5 py-1 text-xs text-left transition', on.has(c.rule.key) ? 'bg-white' : 'opacity-50')}
            style={{ borderColor: c.color, color: c.color }}
          >
            <span className="font-semibold">{ATTR_NAME[c.rule.key]}</span> · {c.text}
          </button>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-4 sm:grid-cols-7 gap-1 sm:gap-2">
        {item.frames.map((f, i) => {
          const svg = <FrameSvg scene={item.scene} frame={f} highlights={highlights} className="block w-full h-full" title={`ภาพที่ ${i + 1}`} />;
          const countHi = highlights.find((h) => h.key === 'count');
          const note = countHi ? (
            <span className="ml-1 font-semibold" style={{ color: countHi.color }}>
              ({f.count})
            </span>
          ) : undefined;
          if (i < 5)
            return (
              <FrameCell key={i} n={i + 1} note={note}>
                {svg}
              </FrameCell>
            );
          return (
            <FrameCell key={i} n={i + 1} note={note} className="border-2 border-correct">
              {anim ? (
                <motion.div
                  className="absolute inset-0"
                  initial={{ opacity: 0, y: 28, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2 + (i - 5) * 0.35, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  {svg}
                </motion.div>
              ) : (
                svg
              )}
              <span className="absolute left-1 top-0.5 font-mono text-[11px] font-semibold text-correct">{LETTERS[item.answer[i - 5]!]}</span>
            </FrameCell>
          );
        })}
      </div>

      <div className="mt-3 rounded-xl border border-border bg-bg/60 p-2.5">
        <div className="mb-1.5 text-xs text-text-dim">ทีละภาพ{item.interleaved ? ' — ภาพคี่กับภาพคู่แยกกันคนละชุด' : ''}</div>
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 text-xs">
          {chain.map((c) => (
            <li key={c.label} className="rounded-lg border border-border bg-white px-2 py-1 leading-snug">
              <span className="font-mono text-text-dim">
                {c.group === 'odd' ? 'คี่ ' : c.group === 'even' ? 'คู่ ' : ''}
                {c.label}
              </span>
              {c.parts.map((p) => (
                <div key={p.key} style={{ color: p.color }}>
                  {p.text}
                </div>
              ))}
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-[minmax(0,300px)_1fr]">
        <div className="grid grid-cols-6 md:grid-cols-3 gap-1.5 self-start">
          {item.options.map((o, i) => {
            const ans = item.answer[0] === i ? 6 : item.answer[1] === i ? 7 : null;
            const mine = picks[0] === i ? 6 : picks[1] === i ? 7 : null;
            return (
              <div
                key={i}
                className={clsx(
                  'relative aspect-square rounded-lg border-2 bg-white',
                  ans !== null ? 'border-correct' : mine !== null ? 'border-wrong' : 'border-border',
                )}
              >
                <FrameSvg scene={item.scene} frame={o} className="block w-full h-full" />
                <span className="absolute left-1 top-0.5 font-mono text-[11px] font-semibold text-text-dim">{LETTERS[i]}</span>
                {ans !== null && (
                  <span className="absolute right-0.5 top-0.5 rounded bg-correct px-1 font-mono text-[10px] font-semibold text-white">{ans}</span>
                )}
              </div>
            );
          })}
        </div>
        <ul className="grid gap-1 text-xs">
          {item.notes.map((n, i) => {
            const mine = picks[0] === i || picks[1] === i;
            return (
              <li
                key={i}
                className={clsx(
                  'rounded-md border px-2 py-1.5 leading-snug',
                  n.answerFor !== null ? 'border-correct/30 bg-correct/5 text-text' : mine ? 'border-wrong/30 bg-wrong/5 text-text' : 'border-border text-text-dim',
                )}
              >
                <span className={clsx('mr-1.5 font-mono font-semibold', n.answerFor !== null ? 'text-correct' : mine ? 'text-wrong' : '')}>{LETTERS[i]}</span>
                {n.text}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
