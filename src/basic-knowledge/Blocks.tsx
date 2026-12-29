import clsx from 'clsx';
import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Mascot } from '@/shared/brand/Mascot';
import type { Mode } from '@/demo/home/catalog';
import { FIGURES } from './figures';
import { UI, tr } from './i18n';
import { MathText } from './math';
import { Inline, Rich } from './Rich';
import type { Bi, Block, Choice, Lang } from './types';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

type Ctx = {
  lang: Lang;
  /** Progress key for quick checks: "course/subject/lesson#index". */
  checkKey: string;
  checked?: boolean;
  onCheck: (key: string, right: boolean) => void;
  onSee: (to: string) => void;
  onPractice: (m: Mode) => void;
};

export function BlockView({ block, ctx }: { block: Block; ctx: Ctx }) {
  const { lang } = ctx;
  switch (block.kind) {
    case 'heading':
      return <h2 className="font-display text-2xl font-medium text-text pt-4"><Inline text={tr(block.text, lang)} /></h2>;
    case 'text':
      return <Rich text={tr(block.body, lang)} className="text-text leading-relaxed" />;
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul';
      return (
        <div>
          {block.title && <div className="font-medium text-text mb-1"><Inline text={tr(block.title, lang)} /></div>}
          <Tag className={clsx('pl-5 space-y-1.5 text-text leading-relaxed', block.ordered ? 'list-decimal' : 'list-disc')}>
            {block.items.map((it, i) => (
              <li key={i}>
                <Inline text={tr(it, lang)} />
              </li>
            ))}
          </Tag>
        </div>
      );
    }
    case 'terms':
      return (
        <div className="rounded-2xl border border-border bg-bg-card overflow-hidden">
          <div className="px-4 py-2 text-xs font-medium text-text-dim border-b border-border bg-bg/50">{tr(UI.keyTerms, lang)}</div>
          <dl className="divide-y divide-border">
            {block.items.map((t) => (
              /* A fixed first column so every row lines up; on phones the term sits above its meaning. */
              <div key={t.en} className="grid sm:grid-cols-[13rem_1fr] gap-x-4 gap-y-0.5 px-4 py-2 text-sm">
                <dt className="font-medium text-accent">
                  <Inline text={t.en} />
                </dt>
                <dd className="text-text">
                  <Inline text={t.th} />
                  {t.note && (
                    <span className="block text-text-dim text-xs mt-0.5">
                      <Inline text={tr(t.note, lang)} />
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      );
    case 'formula':
      return (
        <div className="rounded-2xl border border-accent/25 bg-bg-card-hover px-5 py-4">
          {block.label && <div className="text-xs font-medium text-accent mb-1"><Inline text={tr(block.label, lang)} /></div>}
          {/* Several formulas in one card are separated by a newline or a run of 2+ spaces. */}
          <div className="text-2xl md:text-[1.7rem] text-text flex flex-wrap gap-x-10 gap-y-1">
            {block.expr
              .split(/\n|\s{2,}/)
              .filter((p) => p.trim())
              .map((p, i) => (
                <MathText key={i} text={p.trim()} />
              ))}
          </div>
          {block.vars && (
            <dl className="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
              {block.vars.map((v) => (
                <div key={v.sym} className="flex gap-2">
                  <dt className="font-medium text-text min-w-10 shrink-0">
                    <MathText text={v.sym} />
                  </dt>
                  <dd className="text-text-dim"><Inline text={tr(v.meaning, lang)} /></dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      );
    case 'figure': {
      const Fig = FIGURES[block.id];
      if (!Fig) return null;
      return (
        <figure className="space-y-2">
          <Fig lang={lang} params={block.params} />
          {block.caption && <figcaption className="text-sm text-text-dim px-1"><Inline text={tr(block.caption, lang)} /></figcaption>}
        </figure>
      );
    }
    case 'example':
      return <ExampleCard block={block} lang={lang} />;
    case 'check':
      return <CheckCard block={block} ctx={ctx} />;
    case 'tip':
      return (
        <div className="flex items-start gap-3">
          <Mascot pose={block.pose ?? 'think'} size={64} className="shrink-0 -mt-1" />
          <div className="relative rounded-2xl rounded-tl-sm border border-accent-warm/30 bg-[#fff7ed] px-4 py-3 text-sm text-text leading-relaxed">
            <Rich text={tr(block.body, lang)} />
          </div>
        </div>
      );
    case 'table':
      return (
        <div className="overflow-x-auto rounded-2xl border border-border bg-bg-card">
          <table className="w-full text-sm">
            {block.caption && <caption className="text-left px-4 pt-3 text-xs text-text-dim"><Inline text={tr(block.caption, lang)} /></caption>}
            <thead>
              <tr className="border-b border-border">
                {block.head.map((h, i) => (
                  <th key={i} className="text-left font-medium text-text px-4 py-2 whitespace-nowrap">
                    <Inline text={tr(h, lang)} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {block.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci} className={clsx('px-4 py-2 align-top', ci === 0 ? 'text-text font-medium' : 'text-text-dim')}>
                      <Inline text={tr(c, lang)} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'asof':
      return (
        <div className="rounded-2xl border border-dashed border-accent-warm/50 bg-bg-card px-4 py-3">
          <div className="text-xs font-medium text-accent-warm">
            {tr(UI.asOf, lang)} {block.asOf} · {tr(UI.verify, lang)}
          </div>
          <Rich text={tr(block.body, lang)} className="mt-1 text-sm text-text leading-relaxed" />
        </div>
      );
    case 'flashcards':
      return <Flashcards cards={block.cards} lang={lang} />;
    case 'practice':
      return (
        <button
          onClick={() => ctx.onPractice(block.mode)}
          className="w-full text-left rounded-2xl border border-border bg-bg-card px-4 py-3 hover:border-accent transition-colors flex items-center gap-3"
        >
          <span className="w-9 h-9 rounded-xl bg-bg-card-hover text-accent flex items-center justify-center shrink-0" aria-hidden>
            ▶
          </span>
          <span className="flex-1 text-text">
            <span className="text-xs text-text-dim block">{tr(UI.practise, lang)}</span>
            <Inline text={tr(block.label, lang)} />
          </span>
          <span className="text-accent">→</span>
        </button>
      );
    case 'see':
      return (
        <button onClick={() => ctx.onSee(block.to)} className="text-sm font-medium text-accent hover:underline underline-offset-4">
          <Inline text={tr(block.label, lang)} /> →
        </button>
      );
  }
}

/** One question shown in the page language, with a button to flip to the other one. */
export function QuestionText({ q, lang, className }: { q: Bi; lang: Lang; className?: string }) {
  const [flip, setFlip] = useState(false);
  const shown: Lang = flip ? (lang === 'th' ? 'en' : 'th') : lang;
  return (
    <div className={className}>
      <Rich text={q[shown]} className="text-text leading-relaxed" />
      <button onClick={() => setFlip((f) => !f)} className="mt-1 text-xs text-text-dim hover:text-accent">
        {shown === 'th' ? tr(UI.showEnglish, lang) : tr(UI.showThai, lang)}
      </button>
    </div>
  );
}

function ChoiceList({
  choices,
  lang,
  answer,
  picked,
  reveal,
  onPick,
}: {
  choices: Choice[];
  lang: Lang;
  answer?: number;
  picked?: number | null;
  reveal: boolean;
  onPick?: (i: number) => void;
}) {
  return (
    <ol className="grid gap-1.5 sm:grid-cols-2">
      {choices.map((c, i) => {
        const isAns = reveal && i === answer;
        const isWrongPick = reveal && picked === i && i !== answer;
        const inner = (
          <>
            <span
              className={clsx(
                'w-6 h-6 shrink-0 rounded-full border text-xs flex items-center justify-center font-medium',
                isAns ? 'bg-correct border-correct text-white' : isWrongPick ? 'bg-wrong border-wrong text-white' : 'border-border-strong text-text-dim',
              )}
            >
              {LETTERS[i]}
            </span>
            <span className="text-text">
              <Inline text={tr(c, lang)} />
            </span>
          </>
        );
        const cls = clsx(
          'w-full flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-sm',
          isAns ? 'border-correct bg-[#f0fdf4]' : isWrongPick ? 'border-wrong bg-[#fef2f2]' : 'border-border bg-bg-card',
          onPick && !reveal && 'hover:border-accent cursor-pointer',
        );
        return (
          <li key={i}>
            {onPick ? (
              <button className={cls} onClick={() => onPick(i)} disabled={reveal}>
                {inner}
              </button>
            ) : (
              <div className={cls}>{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ExampleCard({ block, lang }: { block: Extract<Block, { kind: 'example' }>; lang: Lang }) {
  const [shown, setShown] = useState(0);
  const reduced = useReducedMotion();
  const all = block.steps.length;
  return (
    <div className="rounded-2xl border border-border bg-bg-card p-4 md:p-5 space-y-3">
      <div className="flex items-center gap-2 text-xs">
        <span className="font-medium text-accent">{tr(UI.example, lang)}</span>
        {block.from && <span className="rounded-full border border-border px-2 py-px text-text-dim">{block.from}</span>}
      </div>
      <QuestionText q={block.q} lang={lang} />
      {block.choices && <ChoiceList choices={block.choices} lang={lang} answer={block.answer} reveal={shown >= all} />}
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {block.steps.slice(0, shown).map((s, i) => (
            <motion.div
              key={i}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="flex gap-3 rounded-xl bg-bg-card-hover px-3 py-2 text-sm"
            >
              <span className="w-5 h-5 shrink-0 rounded-full bg-accent text-white text-[11px] flex items-center justify-center mt-0.5">{i + 1}</span>
              <Rich text={tr(s, lang)} className="text-text leading-relaxed" />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="flex flex-wrap gap-2">
        {shown < all ? (
          <>
            <button onClick={() => setShown((n) => n + 1)} className="rounded-lg bg-accent text-white px-3 h-9 text-sm font-medium hover:bg-[#0b4fbf]">
              {shown === 0 ? tr(UI.showSolution, lang) : lang === 'th' ? `ขั้นต่อไป (${shown + 1}/${all})` : `Next step (${shown + 1}/${all})`}
            </button>
            {shown > 0 && (
              <button onClick={() => setShown(all)} className="rounded-lg border border-border px-3 h-9 text-sm text-text-dim hover:text-text">
                {lang === 'th' ? 'ดูทั้งหมด' : 'Show all'}
              </button>
            )}
          </>
        ) : (
          <button onClick={() => setShown(0)} className="rounded-lg border border-border px-3 h-9 text-sm text-text-dim hover:text-text">
            {tr(UI.hideSolution, lang)}
          </button>
        )}
      </div>
    </div>
  );
}

function CheckCard({ block, ctx }: { block: Extract<Block, { kind: 'check' }>; ctx: Ctx }) {
  const { lang } = ctx;
  const [picked, setPicked] = useState<number | null>(null);
  const right = picked === block.answer;
  return (
    <div className="rounded-2xl border border-accent/30 bg-bg-card p-4 md:p-5 space-y-3">
      <div className="flex items-center gap-2 text-xs font-medium text-accent">
        {tr(UI.check, lang)}
        {ctx.checked !== undefined && picked === null && (
          <span className={clsx('font-normal', ctx.checked ? 'text-correct' : 'text-text-dim')}>· {ctx.checked ? (lang === 'th' ? 'เคยตอบถูก' : 'answered before') : lang === 'th' ? 'เคยตอบผิด' : 'missed before'}</span>
        )}
      </div>
      <QuestionText q={block.q} lang={lang} />
      <ChoiceList
        choices={block.choices}
        lang={lang}
        answer={block.answer}
        picked={picked}
        reveal={picked !== null}
        onPick={(i) => {
          setPicked(i);
          ctx.onCheck(ctx.checkKey, i === block.answer);
        }}
      />
      {picked !== null && (
        <div className={clsx('rounded-xl px-3 py-2 text-sm', right ? 'bg-[#f0fdf4]' : 'bg-[#fef2f2]')}>
          <div className={clsx('font-medium', right ? 'text-correct' : 'text-wrong')}>{tr(right ? UI.correct : UI.wrong, lang)}</div>
          <Rich text={tr(block.why, lang)} className="text-text mt-1 leading-relaxed" />
          {!right && (
            <button onClick={() => setPicked(null)} className="mt-2 text-xs text-accent hover:underline">
              {lang === 'th' ? 'ลองใหม่' : 'Try again'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function Flashcards({ cards, lang }: { cards: { front: Bi; back: Bi }[]; lang: Lang }) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const reduced = useReducedMotion();
  return (
    <div>
      <div className="text-xs text-text-dim mb-2">{tr(UI.flip, lang)}</div>
      <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c, i) => {
          const isOpen = open.has(i);
          return (
            <button
              key={i}
              onClick={() =>
                setOpen((s) => {
                  const n = new Set(s);
                  if (n.has(i)) n.delete(i);
                  else n.add(i);
                  return n;
                })
              }
              aria-pressed={isOpen}
              className="relative h-28 [perspective:800px] text-left"
            >
              <motion.span
                className="absolute inset-0 [transform-style:preserve-3d]"
                animate={{ rotateY: isOpen ? 180 : 0 }}
                transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="absolute inset-0 rounded-2xl border border-border bg-bg-card p-3 flex items-center justify-center text-center font-medium text-text [backface-visibility:hidden]">
                  <Inline text={tr(c.front, lang)} />
                </span>
                <span className="absolute inset-0 rounded-2xl border border-accent/40 bg-bg-card-hover p-3 flex items-center justify-center text-center text-sm text-text [backface-visibility:hidden] [transform:rotateY(180deg)] overflow-auto">
                  <Inline text={tr(c.back, lang)} />
                </span>
              </motion.span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
