import { useMemo, useState } from 'react';
import clsx from 'clsx';
import { GlyphSvg } from './Glyph';
import { CHANGE_LABEL, LETTERS, type Answer, type ChangeKind, type Item } from './types';

/** Flicker: a distractor alternates with the model, so the changed detail "jumps". */
export const FLICKER_CSS = `@keyframes sim-flick{0%,49%{opacity:1}50%,100%{opacity:0}}.sim-flick{animation:sim-flick 1.1s steps(1,end) infinite}`;

const LETTER_KEY = 'สังเกตทีละส่วนตามลำดับเดิมทุกข้อ: ตัวรูปหลัก → ส่วนที่ยื่นออก → รู / รอยบาก แล้วเทียบกับต้นแบบ อย่าเทียบตัวเลือกกันเอง';

/** One-line lesson for a row. */
export function rowLesson(item: Item, answer: Answer): string {
  if (answer === item.answer) return item.focal ? 'ถูก — ทุกตัวเลือกต่างกันตรงส่วนเดียว ดูส่วนนั้นเทียบกับต้นแบบ' : 'ถูก';
  if (answer === null) return `ไม่ได้ตอบ — เฉลย ${LETTERS[item.answer]}`;
  const ch = item.options[answer]!.change!;
  return `เลือก ${LETTERS[answer]} แต่ใน ${LETTERS[answer]} ${ch.text} — เฉลย ${LETTERS[item.answer]}`;
}

/**
 * The teaching view of a row: the model, then every option with the changed
 * region circled in red and one sentence per distractor. "กะพริบ" flickers
 * each distractor with the model so the change jumps out.
 */
export function RowExplain({ item, answer, index }: { item: Item; answer: Answer; index?: number }) {
  const [flicker, setFlicker] = useState(false);
  const right = answer === item.answer;
  return (
    <div className="mt-2 rounded-lg border border-border bg-bg px-2.5 py-2 md:px-3" data-review aria-label="Review">
      <div className="flex flex-wrap items-end gap-1.5 md:gap-2.5">
        <figure className="text-center">
          <div className="h-[52px] w-[52px] rounded-md border-2 border-text/60 bg-white p-[2px] md:h-[76px] md:w-[76px]">
            <GlyphSvg glyph={item.model} size="100%" view={item.view} pad={1} />
          </div>
          <figcaption className="mt-0.5 text-[11px] text-text-dim">ต้นแบบ</figcaption>
        </figure>
        <span className="mb-5 text-text-dim" aria-hidden>
          →
        </span>
        {item.options.map((o, k) => {
          const isKey = k === item.answer;
          const picked = answer === k;
          return (
            <figure key={k} className="text-center" data-option={LETTERS[k]}>
              <div
                className={clsx(
                  'relative h-[52px] w-[52px] rounded-md border-2 bg-white p-[2px] md:h-[76px] md:w-[76px]',
                  isKey ? 'border-correct' : picked ? 'border-wrong' : 'border-border',
                )}
              >
                {flicker && !isKey ? (
                  <div className="relative h-full w-full">
                    <div className="absolute inset-0">
                      <GlyphSvg glyph={item.model} size="100%" view={item.view} pad={1} />
                    </div>
                    <div className="sim-flick absolute inset-0 bg-white">
                      <GlyphSvg glyph={o.glyph} size="100%" view={item.view} pad={1} ring={o.change} />
                    </div>
                  </div>
                ) : (
                  <GlyphSvg glyph={o.glyph} size="100%" view={item.view} pad={1} ring={o.change} />
                )}
              </div>
              <figcaption className={clsx('mt-0.5 text-[11px] font-semibold', isKey ? 'text-correct' : picked ? 'text-wrong' : 'text-text-dim')}>
                {LETTERS[k]}
                {isKey ? ' ✓ เหมือน' : picked ? ' ✗' : ''}
              </figcaption>
            </figure>
          );
        })}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFlicker((f) => !f);
          }}
          aria-pressed={flicker}
          className={clsx(
            'mb-5 ml-auto rounded-full border px-2.5 py-1 text-xs',
            flicker ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim hover:text-text',
          )}
        >
          {flicker ? 'หยุดกะพริบ' : 'กะพริบเทียบต้นแบบ'}
        </button>
      </div>
      <ul className="mt-1.5 grid gap-x-4 gap-y-0.5 text-xs text-text md:grid-cols-2">
        {item.options.map((o, k) =>
          o.change ? (
            <li key={k} className={clsx(answer === k && 'font-medium text-wrong')}>
              <b>{LETTERS[k]}</b> — {o.change.text}
            </li>
          ) : null,
        )}
      </ul>
      <p className={clsx('mt-1.5 text-sm', right ? 'text-correct' : answer === null ? 'text-text-dim' : 'text-wrong')}>
        {index !== undefined && <span className="mr-1 text-text-dim">ข้อ {index + 1}:</span>}
        {rowLesson(item, answer)}
      </p>
    </div>
  );
}

/** Which kinds of change the candidate missed (picked a distractor with that change). */
export function missedKinds(items: Item[], answers: Answer[]): [ChangeKind, number][] {
  const m = new Map<ChangeKind, number>();
  items.forEach((it, i) => {
    const a = answers[i];
    if (a === null || a === undefined || a === it.answer) return;
    const k = it.options[a]!.change!.kind;
    m.set(k, (m.get(k) ?? 0) + 1);
  });
  return [...m].sort((a, b) => b[1] - a[1]);
}

/** Full review after a run: wrong and blank rows first (or all rows), each with its explanation. */
export function Review({ items, answers }: { items: Item[]; answers: Answer[] }) {
  const missed = useMemo(() => items.flatMap((it, i) => (answers[i] !== it.answer ? [i] : [])), [items, answers]);
  const [all, setAll] = useState(missed.length === 0);
  const rows = all ? items.map((_, i) => i) : missed;
  const kinds = missedKinds(items, answers);
  return (
    <section className="mt-6" data-review-list>
      <style>{FLICKER_CSS}</style>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-xl">เฉลยทีละข้อ</h2>
        <button
          onClick={() => setAll(false)}
          aria-pressed={!all}
          className={clsx('rounded-full border px-3 py-1 text-sm', !all ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim')}
        >
          ผิด / ไม่ได้ตอบ ({missed.length})
        </button>
        <button
          onClick={() => setAll(true)}
          aria-pressed={all}
          className={clsx('rounded-full border px-3 py-1 text-sm', all ? 'border-accent bg-accent/10 text-accent' : 'border-border text-text-dim')}
        >
          ทั้งหมด ({items.length})
        </button>
      </div>
      <p className="mt-2 text-sm text-text-dim">{LETTER_KEY}</p>
      {kinds.length > 0 && (
        <p className="mt-1 text-sm" data-missed-kinds>
          จุดต่างที่มองข้าม:{' '}
          {kinds.map(([k, n]) => (
            <span key={k} className="mr-1.5 inline-block rounded-full border border-border bg-bg-card px-2 py-px text-xs">
              {CHANGE_LABEL[k]} ×{n}
            </span>
          ))}
        </p>
      )}
      <div className="mt-3 space-y-2">
        {rows.map((i) => (
          <RowExplain key={i} item={items[i]!} answer={answers[i] ?? null} index={i} />
        ))}
        {rows.length === 0 && <p className="text-sm text-text-dim">ไม่มีข้อผิด — กด “ทั้งหมด” เพื่อดูทุกข้อ</p>}
      </div>
    </section>
  );
}
