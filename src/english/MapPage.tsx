import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { scrollToId } from '@/shared/inPage';
import { PageTitle } from '@/shared/layout';
import { CATALOG, checkId, metaOf, ORDER, type LessonMap } from './content';
import { useT } from './i18n';
import type { EnNav } from './index';
import { Rich } from './Rich';
import { enPath } from './route';
import { status, useProgress, type Progress } from './store';
import { btnPrimary, Card } from './ui';

/** Open a lesson; `practice` jumps straight to its "Use it" beat (for reviews). */
export function openLesson(nav: EnNav, id: string, practice = false) {
  nav.go(enPath.lesson(id));
  if (practice) window.setTimeout(() => scrollToId('practice'), 80);
}

/** The 8 stages as one line, filled up to where the learner has reached. */
function Route({ p }: { p: Progress }) {
  const { lang } = useT();
  const W = 960, H = 120;
  const xs = CATALOG.map((_, i) => 40 + (i * (W - 80)) / Math.max(1, CATALOG.length - 1));
  const ys = CATALOG.map((_, i) => (i % 2 ? 70 : 44));
  let d = `M${xs[0]} ${ys[0]}`;
  for (let i = 1; i < xs.length; i++) {
    const mx = (xs[i - 1] + xs[i]) / 2;
    d += ` C${mx} ${ys[i - 1]} ${mx} ${ys[i]} ${xs[i]} ${ys[i]}`;
  }
  let reached = 0;
  const fracs = CATALOG.map((s, i) => {
    const ids = [...s.lessons.map((l) => l.id), checkId(s.stage)];
    const f = ids.filter((id) => p.lessons[id]).length / ids.length;
    if (f > 0) reached = i + f;
    return f;
  });
  const target = CATALOG.length > 1 ? Math.min(1, Math.max(0, (reached - 1) / (CATALOG.length - 1))) : 0;
  const [offset, setOffset] = useState(1);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOffset(1 - target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="progress across 8 stages" className="w-full h-auto block">
      <path d={d} stroke="var(--color-border-strong)" strokeWidth={2} fill="none" strokeDasharray="2 6" strokeLinecap="round" />
      <path
        d={d}
        stroke="var(--color-accent)"
        strokeWidth={2.6}
        fill="none"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 1200ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
      {CATALOG.map((s, i) => {
        const f = fracs[i];
        return (
          <g key={s.stage} role="link" tabIndex={0} className="cursor-pointer" onClick={() => scrollToId(`stage-${s.stage}`)} onKeyDown={(e) => e.key === 'Enter' && scrollToId(`stage-${s.stage}`)}>
            <circle cx={xs[i]} cy={ys[i]} r={9} fill={f >= 1 ? 'var(--color-accent)' : '#fff'} stroke={f > 0 ? 'var(--color-accent)' : 'var(--color-text-dim)'} strokeWidth={1.5} />
            <text x={xs[i]} y={ys[i] + 4} textAnchor="middle" fontSize={12} fill={f >= 1 ? '#fff' : 'var(--color-text-dim)'}>
              {s.stage}
            </text>
            <text
              x={i === 0 ? xs[i] - 12 : i === CATALOG.length - 1 ? xs[i] + 12 : xs[i]}
              y={i % 2 ? ys[i] + 34 : ys[i] - 20}
              textAnchor={i === 0 ? 'start' : i === CATALOG.length - 1 ? 'end' : 'middle'}
              fontSize={12}
              fill="var(--color-text-dim)"
            >
              {lang === 'th' ? s.titleTh : s.title}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** The learning map: where you are, what is due, and every stage. */
export function MapPage({ lessons, nav }: { lessons: LessonMap; nav: EnNav }) {
  const { lang, t } = useT();
  const p = useProgress();
  const done = ORDER.filter((id) => p.lessons[id]).length;
  const dueIds = ORDER.filter((id) => status(id, p) === 'due');
  const next = ORDER.find((id) => !p.lessons[id]) ?? ORDER[0];
  const titleOf = (id: string) => lessons[id]?.title ?? metaOf(id)?.title ?? id;

  useEffect(() => {
    document.title = 'English · TG Aptitude';
  }, []);

  return (
    <div className="space-y-12">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end">
        <div>
          <PageTitle title={t.mapTitle} lead={t.mapLead} mascot="hello" />
          <button type="button" onClick={() => openLesson(nav, next)} className={clsx(btnPrimary, 'mt-6 max-w-full')}>
            <span className="truncate">
              {done ? t.cont : t.start}
              {titleOf(next)}
            </span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: t.statDone, fig: <>{done} <small className="text-sm text-text-dim font-normal">/ {ORDER.length}</small></> },
            { label: t.statDue, fig: dueIds.length },
            { label: t.statLast, fig: <span className="text-lg">{p.lastId ?? '–'}</span> },
          ].map((s) => (
            <Card key={s.label} className="p-4">
              <div className="text-[13px] text-text-dim">{s.label}</div>
              <div className="mt-2 font-display text-[28px] leading-none font-medium tabular-nums">{s.fig}</div>
            </Card>
          ))}
        </div>
      </section>

      {dueIds.length > 0 && (
        <section aria-labelledby="due-h">
          <h2 id="due-h" className="font-display text-xl font-medium mb-3">
            {t.dueH(dueIds.length)}
          </h2>
          <div className="flex flex-wrap gap-2">
            {dueIds.slice(0, 24).map((id) => (
              <button key={id} type="button" onClick={() => openLesson(nav, id, true)} className="rounded-full border border-border bg-bg-card px-3 py-1.5 text-sm hover:border-accent hover:text-accent">
                {id} · {titleOf(id)}
              </button>
            ))}
          </div>
        </section>
      )}

      <section>
        {/* Readable size on phones: keep the line wide and let it scroll sideways. */}
        <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 [scrollbar-width:thin]">
          <div className="min-w-[720px]">
            <Route p={p} />
          </div>
        </div>
        <p className="text-sm text-text-dim">{t.routeCap}</p>
      </section>

      <section aria-label={t.method}>
        <h2 className="text-sm text-text-dim mb-3">{t.method}</h2>
        <ol className="grid gap-3 sm:grid-cols-5">
          {t.methodSteps.map(([b, s], i) => (
            <li key={b} className="rounded-xl border border-border bg-bg-card p-4">
              <div className="text-xs text-accent tabular-nums">0{i + 1} {['Scene', 'Picture', 'Contrast', 'Notice', 'Use it'][i]}</div>
              <div className="mt-1 font-medium">{b}</div>
              <div className="mt-1 text-sm text-text-dim leading-relaxed">{s}</div>
            </li>
          ))}
        </ol>
      </section>

      <div className="space-y-10">
        {CATALOG.map((s) => {
          const ids = [...s.lessons.map((l) => l.id), checkId(s.stage)];
          const n = ids.filter((id) => p.lessons[id]).length;
          return (
            <section key={s.stage} id={`stage-${s.stage}`}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pb-3 border-b border-border-strong">
                <span className="text-xs text-accent">
                  {t.stage} {s.stage}
                </span>
                <h2 className="font-display text-2xl font-medium">{s.title}</h2>
                {lang === 'th' && <span className="text-sm text-text-dim">{s.titleTh}</span>}
                <span className="ml-auto text-xs text-text-dim tabular-nums">{t.lessonsOf(n, ids.length)}</span>
                <button type="button" onClick={() => nav.go(enPath.watch(s.stage))} className="text-xs text-text-dim hover:text-accent">
                  {t.watchStage}
                </button>
              </div>
              <Rich as="p" text={lang === 'en' ? s.introEn : s.intro} className="mt-3 mb-2 text-sm text-text-dim max-w-3xl leading-relaxed" />
              <ul className="divide-y divide-border">
                {ids.map((id) => {
                  const isCheck = id === checkId(s.stage);
                  const st = status(id, p);
                  const r = p.lessons[id];
                  return (
                    <li key={id}>
                      <button type="button" onClick={() => openLesson(nav, id, st === 'due')} className="w-full grid grid-cols-[56px_1fr_auto] gap-3 items-baseline py-3 text-left hover:bg-bg-card-hover rounded-lg px-2 -mx-2">
                        <span className="text-xs text-text-dim tabular-nums">{isCheck ? '✓' : id}</span>
                        <span className="min-w-0">
                          <span className={clsx('block', isCheck && 'font-medium')}>{isCheck ? 'Native Check' : s.lessons.find((x) => x.id === id)?.title}</span>
                          <span className="block text-sm text-text-dim truncate">{isCheck ? t.checkRow : lessons[id]?.th}</span>
                        </span>
                        <span className="flex items-center gap-2 text-xs text-text-dim tabular-nums">
                          {st === 'due' ? <span className="text-accent">{t.dueToday}</span> : st === 'done' ? `${r?.best ?? 0}%` : ''}
                          <i className={clsx('inline-block w-2 h-2 rounded-full border', st === 'done' ? 'bg-correct border-correct' : st === 'due' ? 'bg-accent border-accent' : 'border-border-strong')} />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-text-dim border-t border-border pt-6">{t.credit}</p>
    </div>
  );
}
