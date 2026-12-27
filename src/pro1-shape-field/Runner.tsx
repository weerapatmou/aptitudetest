import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import clsx from 'clsx';
import { PartShell, pro1Part, useNoSkipCursor } from '@/pro1';
import { reportResult } from '@/shared/progress';
import { CHOICES, CHROME_H, ITEMS_PER_PICTURE, PANEL_GAP, PANEL_W, PHONE_ZOOM_SCALE, REF_H, REF_W, WIDE_MAX } from './difficulty';
import type { Outcome } from './grade';
import { PictureView, TargetPrompt, type Ring } from './PictureView';
import { AMBER, GREEN, RED, explain, scanTip } from './Review';
import { TEST_ID } from './testId';
import { KIND_TH, type Session } from './types';

export { TEST_ID };
const SPEC = pro1Part('shape-scanning');

export type RunMode = 'practice' | 'exam' | 'simulation';

const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

const isPhone = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 767px)').matches;

/**
 * One run of the part. Answers go strictly in order (useNoSkipCursor): only
 * the current item can be answered and the next prompt appears at once; after
 * every 10th item the next picture replaces the last. In practice, each
 * answer is checked and explained (with the picture ringed) before "next".
 */
export function Runner({
  session,
  mode,
  badge,
  onHome,
  onFinish,
}: {
  session: Session;
  mode: RunMode;
  badge?: string;
  onHome?: () => void;
  onFinish: (o: Outcome) => void;
}) {
  const total = session.items.length;
  const { cursor, answer } = useNoSkipCursor<number>(total);
  const picks = useRef<(number | null)[]>(Array(total).fill(null));
  const ms = useRef<number[]>(Array(total).fill(0));
  const startAt = useRef(now());
  const shownAt = useRef(now());
  const doneRef = useRef(false);
  /** Answered count, updated synchronously so two fast presses never answer one item twice. */
  const posRef = useRef(0);
  const [done, setDone] = useState(false);
  /** Practice: the item whose feedback is showing (the cursor has already moved on). */
  const [feedback, setFeedback] = useState<number | null>(null);
  /** Phone: the picture at reading size (pans sideways) or whole. */
  const [zoom, setZoom] = useState(isPhone);
  const scroller = useRef<HTMLDivElement>(null);
  const practice = mode === 'practice';
  const limit = practice ? null : SPEC.seconds;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    const elapsed = (now() - startAt.current) / 1000;
    onFinish({ picks: picks.current.slice(), ms: ms.current.slice(), elapsedSec: limit ? Math.min(limit, elapsed) : elapsed });
  }, [onFinish, limit]);

  const choose = useCallback(
    (choice: number) => {
      const i = posRef.current;
      if (doneRef.current || feedback !== null || i >= total || choice < 0 || choice >= CHOICES) return;
      posRef.current = i + 1;
      picks.current[i] = choice;
      ms.current[i] = now() - shownAt.current;
      shownAt.current = now();
      answer(choice);
      if (practice) {
        reportResult(TEST_ID, choice === session.items[i]!.answer ? 1 : 0, 1);
        setFeedback(i);
      } else if (i + 1 >= total) finish();
    },
    [total, feedback, answer, practice, session.items, finish],
  );

  const next = useCallback(() => {
    if (feedback === null) return;
    setFeedback(null);
    shownAt.current = now();
    if (feedback + 1 >= total) finish();
  }, [feedback, total, finish]);

  const shown = feedback ?? Math.min(cursor, total - 1);
  const item = session.items[shown]!;
  const pic = session.pictures[item.picture]!;

  // A new picture starts at its left edge on a phone; practice feedback brings the target into view.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = 0;
  }, [item.picture]);
  useEffect(() => {
    const el = scroller.current;
    if (feedback === null || !el || el.scrollWidth <= el.clientWidth) return;
    const it = session.items[feedback]!;
    const t = session.pictures[it.picture]!.shapes[it.shapeIndex]!;
    el.scrollLeft = Math.max(0, (t.cx / session.pictures[it.picture]!.width) * el.scrollWidth - el.clientWidth / 2);
  }, [feedback, session]);

  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (feedback !== null) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next();
        }
        return;
      }
      if (/^[1-5]$/.test(e.key)) {
        e.preventDefault();
        choose(Number(e.key) - 1);
        return;
      }
      if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
        const k = item.choices.findIndex((c) => c.letter === e.key.toUpperCase());
        if (k >= 0) {
          e.preventDefault();
          choose(k);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, feedback, next, choose, item]);

  const fbPick = feedback !== null ? picks.current[feedback]! : null;
  const fbOk = feedback !== null && fbPick === item.answer;
  const rings: Ring[] = [];
  if (feedback !== null) {
    // Colours only: text on the picture would cover other labels (the note below names them).
    rings.push({ shapeIndex: item.shapeIndex, color: GREEN });
    const pc = item.choices[fbPick!]!;
    if (!fbOk && pc.shapeIndex !== null) rings.push({ shapeIndex: pc.shapeIndex, color: RED });
    for (const d of item.decoys) if (d.shapeIndex !== pc.shapeIndex) rings.push({ shapeIndex: d.shapeIndex, color: AMBER, dashed: true });
  }

  const inPic = (shown % ITEMS_PER_PICTURE) + 1;
  // One px-per-unit scale for every level on desktop (the largest picture fills the space), fixed reading size on a phone.
  const sizing = {
    '--wide': `min(calc(100vw - 48px), ${WIDE_MAX}px)`,
    '--panel': `${PANEL_W}px`,
    '--gap': `${PANEL_GAP}px`,
    '--fw': `min(calc((var(--wide) - ${PANEL_W + PANEL_GAP}px) * ${(pic.width / REF_W).toFixed(4)}), calc((100vh - ${CHROME_H}px) * ${(pic.width / REF_H).toFixed(4)}))`,
    '--zw': `${Math.round(pic.width * PHONE_ZOOM_SCALE)}px`,
  } as CSSProperties;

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
      {/* Desktop: the part takes the full window width (the picture is the test), centred on the page column. */}
      <div
        className="flex flex-col gap-3 md:relative md:left-1/2 md:w-[var(--wide)] md:-translate-x-1/2 md:flex-row md:items-start md:justify-center md:gap-[var(--gap)]"
        style={sizing}
      >
        <div className="min-w-0 md:w-[var(--fw)] md:flex-none">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-text-dim">
            <span className="tabular-nums" data-testid="picture-no">
              ภาพ {item.picture + 1}/{session.pictures.length} · ข้อ {inPic}/{ITEMS_PER_PICTURE} ของภาพนี้
            </span>
            <span className="flex items-center gap-2">
              <span className="text-accent-warm sm:hidden">ห้ามข้ามข้อ</span>
              <button
                onClick={() => setZoom((z) => !z)}
                className="rounded-md border border-border px-2 py-0.5 text-[11px] md:hidden"
                aria-pressed={zoom}
              >
                {zoom ? 'ดูทั้งภาพ' : 'ขยาย'}
              </button>
            </span>
          </div>
          <div ref={scroller} className="overflow-x-auto rounded-xl border border-border bg-white md:overflow-visible md:border-0 md:bg-transparent">
            <PictureView
              key={pic.index}
              picture={pic}
              rings={rings}
              className={clsx('h-auto md:w-full md:max-w-none md:rounded-xl md:border md:border-border', zoom ? 'w-[var(--zw)] max-w-none' : 'w-full')}
            />
          </div>
        </div>

        <aside
          className={clsx(
            // Phone: pinned under the picture while answering; the taller practice feedback flows below it instead of covering it.
            feedback === null ? 'sticky bottom-0' : 'relative',
            'z-20 -mx-3 border-t border-border bg-bg px-3 pb-3 pt-2 md:sticky md:top-20 md:mx-0 md:w-[var(--panel)] md:flex-none md:rounded-2xl md:border md:bg-bg-card md:p-4',
          )}
        >
          <div className="flex items-center gap-3 md:flex-col md:items-stretch">
            <div className="flex shrink-0 items-center gap-2 md:flex-col md:items-start md:gap-2" data-testid="target">
              <span className="md:hidden">
                <TargetPrompt kind={item.kind} number={item.number} size={40} />
              </span>
              <span className="hidden md:block">
                <TargetPrompt kind={item.kind} number={item.number} size={64} />
              </span>
              <div className="text-xs leading-tight text-text-dim">
                <div className="tabular-nums">
                  ข้อ {shown + 1}/{total}
                </div>
                <div className="hidden md:block">
                  หา<b className="text-text">{KIND_TH[item.kind]}</b>ที่มีเลข <b className="text-text">{item.number}</b> แล้วเลือกตัวอักษรในป้าย
                </div>
              </div>
            </div>
            <div className="grid flex-1 grid-cols-5 gap-1.5 md:gap-2" role="group" aria-label="ตัวเลือก">
              {item.choices.map((c, k) => {
                const isPick = feedback !== null && fbPick === k;
                const isAns = feedback !== null && k === item.answer;
                return (
                  <button
                    key={k}
                    onClick={() => choose(k)}
                    disabled={feedback !== null || done}
                    aria-label={`ตัวเลือก ${c.letter}`}
                    className={clsx(
                      'relative flex h-12 items-center justify-center rounded-lg border-2 text-xl font-bold md:h-14 md:text-2xl',
                      isAns
                        ? 'border-correct bg-correct/10 text-correct'
                        : isPick
                          ? 'border-wrong bg-wrong/10 text-wrong'
                          : 'border-border bg-bg-card text-text hover:border-accent enabled:active:bg-accent/10',
                    )}
                    style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
                  >
                    {c.letter}
                    <span className="absolute right-1 top-0.5 hidden text-[10px] font-normal text-text-dim md:inline">{k + 1}</span>
                  </button>
                );
              })}
            </div>
          </div>
          {practice && feedback !== null && (
            <div className="mt-2 rounded-lg border border-border bg-bg-card p-2.5 text-sm md:mt-3" aria-live="polite">
              <div className={clsx('font-medium', fbOk ? 'text-correct' : 'text-wrong')}>{fbOk ? 'ถูกต้อง' : `ยังไม่ถูก — เฉลย ${item.choices[item.answer]!.letter}`}</div>
              <p className="mt-1 text-xs leading-relaxed text-text-dim">
                <span className="font-medium text-correct">กรอบเขียว</span> = เป้าหมาย
                {!fbOk && item.choices[fbPick!]!.shapeIndex !== null && (
                  <>
                    {' · '}
                    <span className="font-medium text-wrong">กรอบแดง</span> = ที่เลือก
                  </>
                )}
                {item.decoys.length > 0 && ' · เส้นประส้ม = กับดักอื่น'}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-dim">{explain(session, item, fbPick)}</p>
              <p className="mt-1 hidden text-xs leading-relaxed text-text-dim md:block">{scanTip(session, item)}</p>
              <button onClick={next} className="mt-2 w-full rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white hover:opacity-90">
                {feedback + 1 >= total ? 'ดูสรุป' : 'ถัดไป'} <span className="opacity-70">(Enter)</span>
              </button>
            </div>
          )}
          {!practice && <p className="mt-2 hidden text-xs text-text-dim md:block">กดตัวอักษรนั้น หรือ 1–5 · ตอบแล้วไปข้อถัดไปทันที ย้อนกลับไม่ได้ · ครบ 10 ข้อเปลี่ยนภาพ</p>}
        </aside>
      </div>
    </PartShell>
  );
}
