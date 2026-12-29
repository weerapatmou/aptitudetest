import clsx from 'clsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PageTitle } from '@/shared/layout';
import { Icon } from '@/shared/Icon';
import { CATALOG, ORDER, STAGING, stageOf, type LessonMap } from './content';
import { useT } from './i18n';
import type { EnNav } from './index';
import { Rich } from './Rich';
import { enPath } from './route';
import { ScenePlayer, type SceneHandle } from './ScenePlayer';
import { btnGhost, btnPrimary } from './ui';

/** Stage picker shared by Watch and Shadowing. */
export function StageChips({ current, onPick, extra }: { current: number | 'all'; onPick: (n: number) => void; extra?: React.ReactNode }) {
  const { lang } = useT();
  return (
    <nav aria-label="Stage" className="flex flex-wrap gap-2 mb-6">
      {CATALOG.map((s) => (
        <button
          key={s.stage}
          type="button"
          onClick={() => onPick(s.stage)}
          aria-current={s.stage === current ? 'page' : undefined}
          className={clsx(
            'rounded-full border px-3 py-1.5 text-sm transition-colors',
            s.stage === current ? 'border-accent bg-accent text-white' : 'border-border bg-bg-card text-text-dim hover:text-text hover:border-border-strong',
          )}
        >
          {s.stage} · {lang === 'th' ? s.titleTh : s.title}
        </button>
      ))}
      {extra}
    </nav>
  );
}

const shuffle = <T,>(a: T[]) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Every scene of a stage played back to back, like a short cartoon. */
export function WatchPage({ stage, lessons, nav }: { stage: number | 'all'; lessons: LessonMap; nav: EnNav }) {
  const { t } = useT();
  const ids = useMemo(() => {
    const list = ORDER.filter((id) => lessons[id]?.scene && (stage === 'all' || stageOf(id) === stage));
    return stage === 'all' ? shuffle(list) : list;
  }, [lessons, stage]);
  const [k, setK] = useState(0);
  const [started, setStarted] = useState(false);
  const [auto, setAuto] = useState(true);
  const scene = useRef<SceneHandle>(null);
  const autoplayNext = useRef(false);
  const timer = useRef<number>();

  const id = ids[k];
  const L = lessons[id];

  const load = (i: number, autoplay: boolean) => {
    window.clearTimeout(timer.current);
    autoplayNext.current = autoplay;
    setK(((i % ids.length) + ids.length) % ids.length);
  };

  // A newly loaded lesson starts by itself once the learner has pressed play once.
  useEffect(() => {
    if (!autoplayNext.current) return;
    timer.current = window.setTimeout(() => scene.current?.play(), 900);
    return () => window.clearTimeout(timer.current);
  }, [k]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === ' ') {
        e.preventDefault();
        setStarted(true);
        if (scene.current?.playing) scene.current.pause();
        else scene.current?.play();
      }
      if (e.key === 'ArrowRight') load(k + 1, started);
      if (e.key === 'ArrowLeft') load(k - 1, started);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!L) return null;
  return (
    <div className="max-w-4xl">
      <PageTitle title={t.watchTitle} lead={t.watchLead} />
      <div className="mt-6">
        <StageChips
          current={stage}
          onPick={(n) => nav.go(enPath.watch(n))}
          extra={
            <button type="button" onClick={() => nav.go(enPath.watch('all'))} aria-current={stage === 'all' ? 'page' : undefined} className={clsx('rounded-full border px-3 py-1.5 text-sm inline-flex items-center gap-1.5', stage === 'all' ? 'border-accent bg-accent text-white' : 'border-border bg-bg-card text-text-dim hover:text-text')}>
              <Icon name="shuffle" size={14} />
              {t.shuffle}
            </button>
          }
        />
      </div>
      <div className="rounded-2xl border border-border bg-bg-card p-5">
        <div className="flex flex-wrap items-start gap-3 justify-between mb-3">
          <div className="min-w-0">
            <div className="text-xs text-accent tabular-nums">
              {id} · {k + 1} / {ids.length}
            </div>
            <h2 className="font-display text-2xl font-medium">{L.title}</h2>
            {L.core && <Rich as="p" text={L.core} className="text-sm text-text-dim mt-1" />}
            {L.scene?.where && <Rich as="p" text={L.scene.where} className="text-sm text-text-dim mt-1" />}
          </div>
          <button type="button" onClick={() => nav.go(enPath.lesson(id))} className={btnGhost}>
            {t.openLesson} →
          </button>
        </div>
        <div className="relative">
          <ScenePlayer key={id} ref={scene} scene={L.scene!} staging={STAGING[id]} onDone={() => auto && (timer.current = window.setTimeout(() => load(k + 1, true), 1600))} />
          {!started && (
            <button
              type="button"
              onClick={() => {
                setStarted(true);
                scene.current?.play();
              }}
              className={clsx(btnPrimary, 'absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 shadow-sm')}
            >
              <Icon name="play" />
              {t.startWatch}
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <button type="button" onClick={() => load(k - 1, started)} className={btnGhost}>
            <Icon name="chevron-left" />
            {t.prevL}
          </button>
          <button type="button" onClick={() => load(k + 1, started)} className={btnGhost}>
            {t.nextL}
            <Icon name="chevron-right" />
          </button>
          <span className="flex-1" />
          <label className="inline-flex items-center gap-2 text-sm text-text-dim">
            <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-[var(--color-accent)]" />
            {t.auto}
          </label>
        </div>
      </div>
    </div>
  );
}
