import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { PageTitle } from '@/shared/layout';
import { Icon } from '@/shared/Icon';
import { Chibi } from './chibi';
import { ORDER, STAGING, stageOf, type LessonMap } from './content';
import { useT } from './i18n';
import type { EnNav } from './index';
import { plain, Rich } from './Rich';
import { enPath } from './route';
import { AccentPicker, LoopButton, RecordPanel } from './Speak';
import { say, stopSpeech, voiceFor } from './speech';
import { loadShadow, toggleShadow } from './store';
import { btnGhost, btnSecondary, Steps } from './ui';
import { useRecorder } from './useRecorder';
import { StageChips } from './WatchPage';

type Item = { id: string; en: string; who?: string; design?: string };
const keyOf = (it: Item) => `${it.id}|${plain(it.en)}`;

/** Listen, speak along, record yourself and compare. */
export function ShadowPage({ stage, lessons, nav }: { stage: number; lessons: LessonMap; nav: EnNav }) {
  const { t } = useT();
  const items = useMemo(() => {
    const out: Item[] = [];
    ORDER.filter((id) => stageOf(id) === stage && lessons[id] && lessons[id].kind !== 'check').forEach((id) => {
      const L = lessons[id];
      (L.scene?.lines ?? []).forEach((ln) => out.push({ id, en: ln.en, who: ln.who, design: STAGING[id]?.cast[ln.who] }));
      (L.notice?.examples ?? []).forEach((e) => out.push({ id, en: e.en }));
    });
    return out;
  }, [lessons, stage]);

  const [doneMap, setDoneMap] = useState(loadShadow);
  const [k, setK] = useState(() => Math.max(0, items.findIndex((it) => !doneMap[keyOf(it)])));
  const rec = useRecorder();

  const it = items[k];
  const doneCount = Object.keys(doneMap).filter((x) => items.some((y) => keyOf(y) === x)).length;

  const show = (i: number) => {
    stopSpeech();
    setK(((i % items.length) + items.length) % items.length);
    rec.reset();
  };

  if (!it) return <p className="text-text-dim">–</p>;

  const speak = (rate: number, then?: () => void) => {
    if (!say(it.en, { rate, voice: it.design ? voiceFor(it.design) : undefined, onEnd: then })) then?.();
  };

  return (
    <div className="max-w-4xl">
      <PageTitle title={t.shadowTitle} lead={t.shadowLead} />
      <div className="mt-6">
        <StageChips current={stage} onPick={(n) => nav.go(enPath.shadow(n))} />
      </div>
      <p className="mb-3 text-sm text-text-dim leading-relaxed">{t.tips}</p>
      <AccentPicker className="mb-4" />
      <div className="rounded-2xl border border-border bg-bg-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          {it.design && (
            <div className="w-14 shrink-0">
              <Chibi design={it.design} />
            </div>
          )}
          <div className="min-w-0 text-sm text-text-dim">
            {it.who && <div>{it.who}</div>}
            <button type="button" onClick={() => nav.go(enPath.lesson(it.id))} className="hover:text-accent">
              {it.id} · {lessons[it.id]?.title}
            </button>
          </div>
        </div>
        <Rich as="div" text={it.en} en className="!text-2xl" />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => speak(0.92)} className={btnSecondary}>
            <Icon name="volume-on" />
            {t.listen}
          </button>
          <button type="button" onClick={() => speak(0.7)} className={btnGhost}>
            {t.slow} 0.7×
          </button>
          <LoopButton text={it.en} design={it.design} />
        </div>
        <RecordPanel rec={rec} target={it.en} onOriginal={(then) => speak(0.92, then)} />
        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <button type="button" onClick={() => show(k - 1)} className={btnGhost}>
            <Icon name="chevron-left" />
            {t.prev}
          </button>
          <button
            type="button"
            aria-pressed={!!doneMap[keyOf(it)]}
            onClick={() => {
              const m = toggleShadow(keyOf(it));
              setDoneMap({ ...m });
              if (m[keyOf(it)]) window.setTimeout(() => show(k + 1), 300);
            }}
            className={clsx(btnSecondary, doneMap[keyOf(it)] && '!border-correct !text-correct')}
          >
            {doneMap[keyOf(it)] && <span aria-hidden="true">✓</span>}
            {t.gotit}
          </button>
          <button type="button" onClick={() => show(k + 1)} className={btnGhost}>
            {t.next}
            <Icon name="chevron-right" />
          </button>
          <span className="flex-1" />
          <Steps>
            {k + 1} / {items.length} · {t.done} {doneCount}
          </Steps>
        </div>
      </div>
    </div>
  );
}
