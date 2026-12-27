import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import clsx from 'clsx';
import { PartShell, pro1Part, useNoSkipCursor } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { CARD_ICON, CARD_ICON_PHONE, PANEL_GAP, PHONE_SHEET_SCALE, PHONE_STRIP_SCALE, SHEET_PANEL_W, WIDE_MAX } from './difficulty';
import { normLetter, typedHit, type Outcome } from './grade';
import { CardIcon, PictureView, type Ring } from './PictureView';
import { GREEN, RED, explainTyped } from './Review';
import { TEST_ID } from './testId';
import type { Item, Session } from './types';
import { SHEET_CHROME_H, SHEET_MIN_SCALE } from './verify';

const SPEC = pro1Part('shape-scanning');
/** Height of the PartShell header on a phone (the sticky picture sits under it). */
const HEADER_H = 61;
/** Phone: the sheet's picture pane takes this share of the screen height. */
const PHONE_SHEET_PANE = '42vh';

export type TypedRunMode = 'practice' | 'exam' | 'simulation';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const isPhone = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches;

type CardState = 'done' | 'current' | 'later';

/**
 * One question card: the kind outline with the number inside, and a box for
 * one letter. Only the current card takes input; earlier cards show what was
 * typed (locked), later ones are visible but disabled.
 */
function Card({
  item,
  state,
  value,
  verdict,
  reason,
  iconSize,
  compact,
  scrollMargin,
  inputRef,
  onLetter,
}: {
  item: Item;
  state: CardState;
  value: string | null;
  verdict: 'right' | 'wrong' | null;
  reason?: string;
  iconSize: number;
  compact: boolean;
  scrollMargin?: string;
  inputRef: (el: HTMLInputElement | null) => void;
  onLetter: (raw: string) => void;
}) {
  const n = item.index + 1;
  return (
    <div
      className={clsx(
        'relative flex min-w-0 items-center justify-center gap-1 rounded-lg border bg-bg-card py-0.5',
        compact ? 'px-0.5' : 'px-1',
        state === 'current' ? 'border-accent ring-2 ring-accent/30' : 'border-border',
        state === 'later' && 'opacity-70',
        verdict === 'right' && 'border-correct/60 bg-correct/5',
        verdict === 'wrong' && 'border-wrong/60 bg-wrong/5',
      )}
      style={scrollMargin ? { scrollMarginTop: scrollMargin, scrollMarginBottom: '12px' } : undefined}
      data-testid="card"
      data-state={state}
      data-item={item.index}
      title={reason}
    >
      <span className={clsx('w-5 shrink-0 text-right text-[11px] tabular-nums text-text-dim', compact && 'sr-only')}>{n}</span>
      <CardIcon kind={item.kind} number={item.number} size={iconSize} />
      <input
        ref={inputRef}
        data-card={item.index}
        value={value ?? ''}
        onChange={(e) => {
          if (state !== 'current') return;
          const v = e.target.value.trim();
          onLetter(v.slice(-1));
        }}
        onKeyDown={(e) => {
          // Letters only; a committed card is locked (Backspace does nothing).
          if (e.key === 'Backspace' || e.key === 'Delete') e.preventDefault();
        }}
        disabled={state !== 'current'}
        maxLength={1}
        inputMode="text"
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="next"
        aria-label={`ข้อ ${n} ตัวอักษร`}
        className={clsx(
          'shrink-0 rounded-md border-2 bg-white text-center font-bold uppercase text-text outline-none disabled:bg-bg-card',
          compact ? 'h-8 w-6 text-lg' : 'h-9 w-9 text-xl',
          state === 'current' ? 'border-accent' : 'border-border',
          verdict === 'right' && 'border-correct text-correct',
          verdict === 'wrong' && 'border-wrong text-wrong',
          state === 'done' && !verdict && 'text-text',
        )}
        style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
      />
      {verdict && (
        <span
          className={clsx(
            'absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-white',
            verdict === 'right' ? 'bg-correct' : 'bg-wrong',
          )}
          aria-label={verdict === 'right' ? 'ถูก' : 'ผิด'}
          data-verdict={verdict}
        >
          {verdict === 'right' ? '✓' : '✗'}
        </span>
      )}
    </div>
  );
}

/**
 * A run of the typed layouts. `strip`: one strip at a time with its 10 cards
 * in a row below it; after card 10 the next strip replaces it. `sheet`: one
 * picture with all 50 cards in 4 columns beside it. Answers go strictly in
 * order (useNoSkipCursor): typing a letter commits the current card and moves
 * focus to the next one; there is no way back. Practice marks each card ✓/✗
 * at once (with a reason when wrong) and pauses after each strip to show it.
 */
export function TypedRunner({
  session,
  mode,
  badge,
  onHome,
  onFinish,
}: {
  session: Session;
  mode: TypedRunMode;
  badge?: string;
  onHome?: () => void;
  onFinish: (o: Outcome) => void;
}) {
  const total = session.items.length;
  const strip = session.layout === 'strip';
  const { cursor, answers, answer } = useNoSkipCursor<string>(total);
  const typed = useRef<(string | null)[]>(Array(total).fill(null));
  const ms = useRef<number[]>(Array(total).fill(0));
  const startAt = useRef(now());
  const shownAt = useRef(now());
  const doneRef = useRef(false);
  /** Answered count, updated synchronously so two fast keys never answer one card twice. */
  const posRef = useRef(0);
  const [done, setDone] = useState(false);
  /** Practice: the last answered item, and the last one answered wrong (its rings stay until the next mistake). */
  const [last, setLast] = useState<number | null>(null);
  const [lastWrong, setLastWrong] = useState<number | null>(null);
  /** Practice: the mistake whose rings are shown when picked from the list. */
  const [ringFocus, setRingFocus] = useState<number | null>(null);
  /** Practice strip: the strip under review after its 10th card. */
  const [pause, setPause] = useState<number | null>(null);
  const pauseRef = useRef<number | null>(null);
  const [phone] = useState(isPhone);
  /** Phone: the picture at reading size (pans) or whole. */
  const [zoom, setZoom] = useState(phone);
  const inputs = useRef(new Map<number, HTMLInputElement>());
  const scroller = useRef<HTMLDivElement>(null);
  const practice = mode === 'practice';
  const limit = practice ? null : SPEC.seconds;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    const elapsed = (now() - startAt.current) / 1000;
    onFinish({ picks: Array(total).fill(null), typed: typed.current.slice(), ms: ms.current.slice(), elapsedSec: limit ? Math.min(limit, elapsed) : elapsed });
  }, [onFinish, limit, total]);

  /** Focus a card's box inside the user's own key or tap handler (phones keep the keyboard up), and bring it into view. */
  const focusCard = useCallback(
    (i: number) => {
      const el = inputs.current.get(i);
      if (!el) return;
      el.focus({ preventScroll: true });
      if (phone || !strip) el.closest('[data-testid="card"]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    },
    [phone, strip],
  );

  const commit = useCallback(
    (raw: string) => {
      const L = normLetter(raw);
      const i = posRef.current;
      if (!L || doneRef.current || pauseRef.current !== null || i >= total) return;
      posRef.current = i + 1;
      typed.current[i] = L;
      ms.current[i] = now() - shownAt.current;
      shownAt.current = now();
      const endOfStrip = strip && session.items[i + 1]?.picture !== session.items[i]!.picture;
      const stop = practice && endOfStrip;
      flushSync(() => {
        answer(L);
        if (practice) {
          reportResult(TEST_ID, L === session.items[i]!.letter ? 1 : 0, 1);
          setLast(i);
          setRingFocus(null);
          if (L !== session.items[i]!.letter) setLastWrong(i);
        }
        if (stop) {
          pauseRef.current = session.items[i]!.picture;
          setPause(pauseRef.current);
        }
      });
      if (stop) return;
      if (i + 1 >= total) finish();
      else focusCard(i + 1);
    },
    [total, strip, practice, session.items, answer, finish, focusCard],
  );

  const resume = useCallback(() => {
    if (pauseRef.current === null) return;
    pauseRef.current = null;
    flushSync(() => {
      setPause(null);
      setLast(null);
      setLastWrong(null);
      setRingFocus(null);
    });
    shownAt.current = now();
    if (posRef.current >= total) finish();
    else focusCard(posRef.current);
  }, [total, finish, focusCard]);

  // First card focused at the start (desktop types at once; a phone opens its keyboard on tap).
  useEffect(() => {
    inputs.current.get(0)?.focus({ preventScroll: true });
  }, []);

  // Keys typed while no card box has focus (e.g. after a click elsewhere) still answer the current card.
  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (pauseRef.current !== null) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          resume();
        }
        return;
      }
      const t = e.target as HTMLElement | null;
      if (t && t.tagName === 'INPUT' && t.dataset.card !== undefined && !(t as HTMLInputElement).disabled) return; // its onChange answers
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        e.preventDefault();
        commit(e.key);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, commit, resume]);

  const shownItem = session.items[Math.min(cursor, total - 1)]!;
  const picIdx = pause ?? shownItem.picture;
  const pic = session.pictures[picIdx]!;
  const items = session.items.filter((it) => it.picture === picIdx);

  // A new strip starts at its left edge on a phone; a practice mistake brings its target into view.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = 0;
  }, [picIdx]);
  const verdictOf = (i: number): 'right' | 'wrong' | null => {
    if (!practice || answers[i] == null) return null;
    return answers[i] === session.items[i]!.letter ? 'right' : 'wrong';
  };
  // Practice: the mistakes on this strip (sheet: the last few), newest first.
  const wrongs = items
    .filter((it) => verdictOf(it.index) === 'wrong')
    .map((it) => it.index)
    .reverse()
    .slice(0, strip ? 10 : phone ? 1 : 3);
  // Rings (practice only) for one mistake at a time: the one picked in the list, else the latest.
  const ringTarget = !practice ? null : (ringFocus ?? (pause !== null ? (wrongs[0] ?? null) : lastWrong));
  const rings: Ring[] = [];
  if (ringTarget !== null && session.items[ringTarget]!.picture === picIdx) {
    const it = session.items[ringTarget]!;
    rings.push({ shapeIndex: it.shapeIndex, color: GREEN });
    for (const sh of typedHit(session, it, answers[ringTarget]!).shapes) rings.push({ shapeIndex: sh, color: RED });
  }
  useEffect(() => {
    const el = scroller.current;
    if (ringTarget === null || !el) return;
    const it = session.items[ringTarget]!;
    const p = session.pictures[it.picture]!;
    const t = p.shapes[it.shapeIndex]!;
    if (el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, (t.cx / p.width) * el.scrollWidth - el.clientWidth / 2);
    if (el.scrollHeight > el.clientHeight) el.scrollTop = Math.max(0, (t.cy / p.height) * el.scrollHeight - el.clientHeight / 2);
  }, [ringTarget, session]);

  const stateOf = (i: number): CardState => (i < cursor ? 'done' : i === cursor && !done && pause === null ? 'current' : 'later');
  const reasonOf = (i: number) => (verdictOf(i) === 'wrong' ? explainTyped(session, session.items[i]!, answers[i]!) : undefined);
  const right = items.filter((it) => verdictOf(it.index) === 'right').length;

  // Sizes: the strip spans the part's width; the sheet is as large as fits the window height (≥ 13 px labels).
  const W = pic.width;
  const H = pic.height;
  const sizing = {
    '--wide': `min(calc(100vw - 48px), ${WIDE_MAX}px)`,
    '--sw': `max(${(W * SHEET_MIN_SCALE).toFixed(1)}px, min(calc(var(--wide) - ${SHEET_PANEL_W + PANEL_GAP}px), calc((100vh - ${SHEET_CHROME_H}px) * ${(W / H).toFixed(4)})))`,
    '--zw': `${Math.round(W * (strip ? PHONE_STRIP_SCALE : PHONE_SHEET_SCALE))}px`,
  } as CSSProperties;
  const iconSize = phone ? CARD_ICON_PHONE - (strip ? 6 : 2) : strip ? CARD_ICON : CARD_ICON - 6;
  const scrollMargin = phone
    ? strip
      ? `${HEADER_H + Math.round(H * PHONE_STRIP_SCALE) + 44}px`
      : `calc(${HEADER_H}px + ${PHONE_SHEET_PANE} + 12px)`
    : `${HEADER_H + 24}px`;

  const lastNote =
    practice && last !== null ? (
      <div className="space-y-1" aria-live="polite" data-testid="last-note">
        {pause === null && verdictOf(last) === 'right' && (
          <p className="rounded-lg border border-correct/40 px-3 py-1 text-xs text-correct">ข้อ {last + 1} ✓ ถูก</p>
        )}
        {wrongs.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setRingFocus(i)}
            aria-pressed={ringTarget === i}
            className={clsx(
              'block w-full rounded-lg border px-3 py-1 text-left text-xs leading-relaxed text-wrong',
              ringTarget === i ? 'border-wrong bg-wrong/5' : 'border-wrong/40 hover:bg-wrong/5',
            )}
            data-testid="reason"
          >
            ข้อ {i + 1} ✗ {reasonOf(i)}
          </button>
        ))}
      </div>
    ) : null;

  const pausePanel =
    pause !== null ? (
      <div className="rounded-xl border border-border bg-bg-card p-3 text-sm" data-testid="strip-pause">
        <div className="font-medium">
          แถบที่ {pause + 1} เสร็จ · ถูก {right}/{items.length}
        </div>
        <p className="mt-1 text-xs text-text-dim">
          {right < items.length ? (
            <>
              <span className="font-medium text-correct">กรอบเขียว</span> = คำตอบที่ถูกของข้อที่พลาด · <span className="font-medium text-wrong">กรอบแดง</span> = รูปที่มีตัวอักษรที่พิมพ์ · กดข้อที่พลาดด้านล่างเพื่อดูทีละข้อ
            </>
          ) : (
            'ถูกครบทั้งแถบ'
          )}
        </p>
        <button onClick={resume} className="mt-2 w-full rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90 md:w-auto">
          {posRef.current >= total ? 'ดูสรุป' : 'แถบถัดไป'} <span className="opacity-70">(Enter)</span>
        </button>
      </div>
    ) : null;

  const cards = (
    <div
      className={clsx(
        'grid',
        strip ? 'grid-cols-5 gap-1.5 sm:grid-cols-10' : 'grid-cols-3 gap-1 md:grid-flow-col md:grid-cols-4 md:[grid-template-rows:repeat(13,auto)]',
      )}
      role="group"
      aria-label="โจทย์"
    >
      {items.map((it) => (
        <Card
          key={it.index}
          item={it}
          state={stateOf(it.index)}
          value={answers[it.index] ?? null}
          verdict={verdictOf(it.index)}
          reason={reasonOf(it.index)}
          iconSize={iconSize}
          compact={phone && strip}
          scrollMargin={scrollMargin}
          inputRef={(el) => {
            if (el) inputs.current.set(it.index, el);
            else inputs.current.delete(it.index);
          }}
          onLetter={commit}
        />
      ))}
    </div>
  );

  const zoomToggle = (
    <button onClick={() => setZoom((z) => !z)} className="rounded-md border border-border px-2 py-0.5 text-[11px] md:hidden" aria-pressed={zoom}>
      {zoom ? (strip ? 'ดูทั้งแถบ' : 'ดูทั้งภาพ') : 'ขยาย'}
    </button>
  );

  return (
    <PartShell
      title={SPEC.title}
      thai={SPEC.thai}
      badge={badge}
      limitSec={limit}
      running={!done}
      onExpire={finish}
      done={cursor}
      total={total}
      onSubmit={finish}
      submitLabel={practice ? 'จบการฝึก' : 'ส่งคำตอบ'}
      onHome={onHome}
      noSkip
    >
      <div className="md:relative md:left-1/2 md:w-[var(--wide)] md:-translate-x-1/2" style={sizing} data-layout={session.layout}>
        {strip ? (
          <div className="flex flex-col gap-3">
            {/* Phone: the strip stays pinned under the header while the cards scroll and the keyboard is up. */}
            <div className="sticky z-20 -mx-3 bg-bg px-3 pb-1 pt-1 md:static md:mx-0 md:px-0" style={{ top: HEADER_H }}>
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-text-dim">
                <span className="tabular-nums" data-testid="picture-no">
                  แถบ {picIdx + 1}/{session.pictures.length} · ข้อ {items[0]!.index + 1}–{items[items.length - 1]!.index + 1}
                </span>
                <span className="flex items-center gap-2">
                  <span className="hidden md:inline">พิมพ์ตัวอักษรในป้ายของรูปตามโจทย์ · ครบ 10 ข้อเปลี่ยนแถบ · ย้อนกลับไม่ได้</span>
                  {zoomToggle}
                </span>
              </div>
              <div ref={scroller} className="overflow-x-auto rounded-xl border border-border bg-white md:overflow-visible">
                <PictureView key={pic.index} picture={pic} rings={rings} className={clsx('h-auto md:w-full md:max-w-none', zoom ? 'w-[var(--zw)] max-w-none' : 'w-full')} />
              </div>
            </div>
            {cards}
            {pausePanel}
            {lastNote}
          </div>
        ) : (
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-center" style={{ columnGap: PANEL_GAP }}>
            <div
              ref={scroller}
              className="sticky z-20 -mx-3 overflow-auto border-y border-border bg-white md:mx-0 md:max-h-[calc(100vh_-_6rem)] md:flex-none md:rounded-xl md:border"
              style={{ top: HEADER_H, height: phone ? PHONE_SHEET_PANE : undefined }}
            >
              <PictureView picture={pic} rings={rings} className={clsx('h-auto md:w-[var(--sw)] md:max-w-none', zoom ? 'w-[var(--zw)] max-w-none' : 'w-full')} />
            </div>
            <div className="min-w-0 space-y-2 md:flex-none" style={{ width: phone ? undefined : SHEET_PANEL_W }}>
              <div className="flex items-center justify-between gap-2 text-xs text-text-dim">
                <span className="tabular-nums" data-testid="picture-no">
                  ภาพเดียว {total} ข้อ · ข้อ {Math.min(cursor + 1, total)}/{total}
                </span>
                {zoomToggle}
              </div>
              <p className="hidden text-xs text-text-dim md:block">พิมพ์ตัวอักษรในป้ายของรูปตามโจทย์ ตามลำดับ (ลงทีละคอลัมน์) · ย้อนกลับไม่ได้</p>
              {lastNote}
              {cards}
            </div>
          </div>
        )}
      </div>
    </PartShell>
  );
}
