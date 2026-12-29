import { useEffect, useMemo, useState } from 'react';
import { NextStep, ReadingPage, useActiveSection, type TocGroup } from '@/shared/layout';
import { metaOf, ORDER, STAGING, type LessonMap } from './content';
import { useT } from './i18n';
import type { EnNav } from './index';
import { PicturePlayer } from './PicturePlayer';
import { Practice } from './Practice';
import { Rich } from './Rich';
import { enPath } from './route';
import { ScenePlayer } from './ScenePlayer';
import { record, setLastId, useProgress, type LessonRecord } from './store';
import type { Lesson } from './types';
import { BeatHead, Card, SayButton } from './ui';

type Beat = { id: string; no: string; title: string };

function beatsOf(l: Lesson): Beat[] {
  if (l.kind === 'check') return [{ id: 'practice', no: '✓', title: 'Native Check' }];
  const b: Beat[] = [];
  if (l.scene) b.push({ id: 'scene', no: '01', title: 'Scene' });
  if (l.picture) b.push({ id: 'picture', no: '02', title: 'Picture' });
  if (l.contrast?.length) b.push({ id: 'contrast', no: '03', title: 'Contrast' });
  if (l.notice) b.push({ id: 'notice', no: '04', title: 'Notice' });
  if (l.practice?.length) b.push({ id: 'practice', no: '05', title: 'Use it' });
  return b;
}

function Transcript({ scene }: { scene: NonNullable<Lesson['scene']> }) {
  const { t } = useT();
  const whos = [...new Set(scene.lines.map((l) => l.who))];
  return (
    <details className="mt-3 group">
      <summary className="cursor-pointer text-sm text-text-dim hover:text-text py-1.5">{t.transcript}</summary>
      <div className="grid gap-3 pt-3">
        {scene.lines.map((ln, i) => (
          <div key={i} className="grid grid-cols-[64px_1fr_32px] gap-3 items-start">
            <div className={whos.indexOf(ln.who) % 2 ? 'text-xs leading-7 text-accent' : 'text-xs leading-7 text-text-dim'}>{ln.who}</div>
            <div>
              <Rich as="div" text={ln.en} en />
              {ln.th && <Rich as="div" text={ln.th} className="text-sm text-text-dim mt-0.5" />}
            </div>
            <SayButton text={ln.en} />
          </div>
        ))}
      </div>
    </details>
  );
}

function ContrastPair({ c }: { c: NonNullable<Lesson['contrast']>[number] }) {
  const { t } = useT();
  const [shown, setShown] = useState<[boolean, boolean]>([false, false]);
  const side = (k: 0 | 1) => {
    const en = k ? c.b : c.a;
    const feel = k ? c.bf : c.af;
    return (
      <div className="p-4 md:px-5">
        <div className="flex gap-2 items-start justify-between">
          <Rich text={en} en />
          <SayButton text={en} />
        </div>
        {shown[k] ? (
          <Rich as="p" text={feel} className="mt-2 text-sm text-text-dim leading-relaxed" />
        ) : (
          <button type="button" onClick={() => setShown((s) => (k ? [s[0], true] : [true, s[1]]))} className="mt-2 text-sm text-accent hover:underline underline-offset-4">
            {t.showFeel}
          </button>
        )}
      </div>
    );
  };
  return (
    <Card className="overflow-hidden">
      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
        {side(0)}
        {side(1)}
      </div>
      {c.tip && <Rich as="div" text={c.tip} className="border-t border-border bg-bg px-4 md:px-5 py-3 text-sm text-text-dim" />}
    </Card>
  );
}

function Notice({ l }: { l: Lesson }) {
  const { t } = useT();
  const n = l.notice!;
  return (
    <>
      <Card className="p-5">
        {n.examples && (
          <div className="divide-y divide-border">
            {n.examples.map((e, i) => (
              <div key={i} className="grid grid-cols-[1fr_32px] gap-3 py-2.5 first:pt-0 last:pb-0">
                <div>
                  <Rich as="div" text={e.en} en />
                  {e.th && <Rich as="div" text={e.th} className="text-sm text-text-dim mt-0.5" />}
                </div>
                <SayButton text={e.en} />
              </div>
            ))}
          </div>
        )}
        {n.form?.length ? (
          <div className="mt-4 grid gap-2">
            {n.form.map((r, i) => (
              <div key={i} className="grid sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 items-baseline rounded-lg bg-bg px-3.5 py-2.5">
                <Rich text={r.label} className="text-[13px] text-text-dim" />
                <Rich text={r.pattern} className="text-[17px] leading-normal font-medium" />
              </div>
            ))}
          </div>
        ) : null}
        {n.tip && <Rich as="p" text={n.tip} className="mt-4 text-sm text-text-dim leading-relaxed" />}
      </Card>
      {l.traps?.length ? (
        <>
          <h3 className="mt-8 mb-3 font-display text-lg font-medium">{t.traps}</h3>
          <div className="grid gap-2">
            {l.traps.map((x, i) => (
              <div key={i} className="grid sm:grid-cols-2 gap-1 sm:gap-4 rounded-lg border border-border bg-bg-card px-3.5 py-3">
                <div className="flex gap-2 items-baseline">
                  <span className="text-wrong" aria-hidden="true">✗</span>
                  <Rich text={x.wrong} className="text-[17px] text-text-dim line-through decoration-wrong" />
                </div>
                <div className="flex gap-2 items-baseline">
                  <span className="text-correct" aria-hidden="true">✓</span>
                  <Rich text={x.right} en className="!text-[17px]" />
                </div>
                {x.why && <Rich as="div" text={x.why} className="sm:col-span-2 text-[13px] text-text-dim" />}
              </div>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

/** One lesson: the five beats (or a Native Check), with contents and a next step. */
export function LessonPage({ id, lessons, nav }: { id: string; lessons: LessonMap; nav: EnNav }) {
  const { t } = useT();
  const l = lessons[id];
  const meta = metaOf(id);
  const idx = ORDER.indexOf(id);
  const prevId = ORDER[idx - 1];
  const nextId = ORDER[idx + 1];
  const progress = useProgress();
  const rec = progress.lessons[id];
  const [result, setResult] = useState<{ correct: number; total: number; pct: number; r: LessonRecord } | null>(null);
  const beats = useMemo(() => beatsOf(l), [l]);
  const active = useActiveSection(beats.map((b) => b.id));
  const [passed, setPassed] = useState<string[]>([]);

  useEffect(() => setLastId(id), [id]);
  useEffect(() => {
    document.title = `${l.title} · English · TG Aptitude`;
  }, [l.title]);
  // A beat counts as read once the reader has moved on past it.
  useEffect(() => {
    const k = beats.findIndex((b) => b.id === active);
    if (k > 0) setPassed((p) => [...new Set([...p, ...beats.slice(0, k).map((b) => b.id)])]);
  }, [active, beats]);

  const isCheck = l.kind === 'check';
  const titleOf = (x: string) => lessons[x]?.title ?? metaOf(x)?.title ?? x;
  const toc: TocGroup[] = [{ items: beats.map((b) => ({ id: b.id, label: `${b.no} ${b.title}` })) }];
  const read = rec ? [...passed, 'practice'] : passed;

  return (
    <>
      <button type="button" onClick={() => nav.go(enPath.map())} className="mb-6 text-sm text-text-dim hover:text-accent">
        ← {t.map}
      </button>
      <ReadingPage
        title={l.title}
        lead={l.th}
        meta={
          <span className="text-accent">
            {id}
            {meta && ` · ${t.stage} ${meta.stage.stage} · ${meta.stage.title}`}
            {rec?.due && <span className="text-text-dim">{` · ${t.nextReview} ${rec.due} · ${t.best} ${rec.best ?? 0}%`}</span>}
          </span>
        }
        toc={toc}
        read={read}
      >
        {l.core && (
          <div className="rounded-xl border-l-[3px] border-accent bg-bg-card px-5 py-4 text-[17px] leading-relaxed -mt-4">
            <Rich text={l.core} />
          </div>
        )}

        {l.scene && !isCheck && (
          <section id="scene">
            <BeatHead no="01" title="Scene" sub={t.sceneSub} />
            {l.scene.where && <Rich as="p" text={l.scene.where} className="mb-4 text-sm text-text-dim" />}
            <ScenePlayer scene={l.scene} staging={STAGING[id]} />
            <Transcript scene={l.scene} />
          </section>
        )}

        {l.picture && !isCheck && (
          <section id="picture">
            <BeatHead no="02" title="Picture" sub={t.pictureSub} />
            <PicturePlayer picture={l.picture} />
          </section>
        )}

        {l.contrast?.length && !isCheck ? (
          <section id="contrast">
            <BeatHead no="03" title="Contrast" sub={t.contrastSub} />
            <div className="grid gap-4">
              {l.contrast.map((c, i) => (
                <ContrastPair key={i} c={c} />
              ))}
            </div>
          </section>
        ) : null}

        {l.notice && !isCheck && (
          <section id="notice">
            <BeatHead no="04" title="Notice" sub={t.noticeSub} />
            <Notice l={l} />
          </section>
        )}

        {l.practice?.length ? (
          <section id="practice">
            <BeatHead no={isCheck ? '✓' : '05'} title={isCheck ? 'Native Check' : 'Use it'} sub={isCheck ? t.checkSub : t.useSub} />
            <Practice
              items={l.practice}
              onDone={(pct, correct, total) => setResult({ pct, correct, total, r: record(id, pct) })}
              result={
                result && (
                  <Card className="p-6" >
                    <div className="font-display text-3xl font-medium tabular-nums">
                      {result.correct} / {result.total}
                    </div>
                    <p className="mt-2 text-text-dim">
                      {result.pct >= 80 ? `${t.good}${result.r.due}` : `${t.weak}(${result.r.due})`}
                    </p>
                  </Card>
                )
              }
            />
          </section>
        ) : null}

        {nextId ? (
          <NextStep
            kicker={t.nextLesson}
            title={titleOf(nextId)}
            text={nextId}
            cta={`${t.after} →`}
            onClick={() => nav.go(enPath.lesson(nextId))}
            secondary={prevId ? [{ label: `← ${t.before}: ${titleOf(prevId)}`, onClick: () => nav.go(enPath.lesson(prevId)) }] : undefined}
          />
        ) : (
          <NextStep kicker={t.map} title={t.mapTitle} cta={`${t.map} →`} onClick={() => nav.go(enPath.map())} />
        )}
      </ReadingPage>
    </>
  );
}
