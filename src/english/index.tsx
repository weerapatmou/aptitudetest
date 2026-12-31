import clsx from 'clsx';
import { useEffect, useState } from 'react';
import type { Mode } from '@/demo/home/catalog';
import { AppHeader } from '@/shared/AppHeader';
import { ScrollTabs } from '@/shared/layout';
import { loadLessons, stageOf, type LessonMap } from './content';
import { DailyPage } from './DailyPage';
import { useT } from './i18n';
import { LessonPage } from './LessonPage';
import { MapPage } from './MapPage';
import { enPath, resolveEn, type EnView } from './route';
import { PhrasesPage } from './PhrasesPage';
import { ShadowPage } from './ShadowPage';
import { setLang, useProgress } from './store';
import type { Lang } from './types';
import { VocabPage } from './VocabPage';
import { WatchPage } from './WatchPage';
import './english.css';

export type EnNav = {
  /** Go to a sub path inside English, e.g. "lesson/s1-04" (see route.ts). */
  go: (sub: string) => void;
  /** Go to another part of the site. */
  site: (m: Mode) => void;
};

type Tab = 'map' | 'daily' | 'watch' | 'shadow' | 'phrases' | 'vocab';
const tabOf = (v: EnView): Tab => (v.view === 'lesson' ? 'map' : v.view);

/** Lessons of the current language (each language is its own chunk). */
function useLessons(lang: Lang): LessonMap | null {
  const [state, setState] = useState<{ lang: Lang; map: LessonMap } | null>(null);
  useEffect(() => {
    let live = true;
    loadLessons(lang).then((map) => live && setState({ lang, map }));
    return () => {
      live = false;
    };
  }, [lang]);
  return state && state.lang === lang ? state.map : null;
}

/** The English section: Picture Grammar, ported from the user's own study site. */
export function English({ sub, onSub, onNav }: { sub: string; onSub: (s: string) => void; onNav: (m: Mode) => void }) {
  const { lang, t } = useT();
  const nav: EnNav = { go: onSub, site: onNav };
  const v = resolveEn(sub);
  const lessons = useLessons(lang);
  const progress = useProgress();
  const lastStage = progress.lastId ? stageOf(progress.lastId) || 1 : 1;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'map', label: t.tabMap },
    { id: 'daily', label: t.tabDaily },
    { id: 'watch', label: t.tabWatch },
    { id: 'shadow', label: t.tabShadow },
    { id: 'phrases', label: t.tabPhrases },
    { id: 'vocab', label: t.tabVocab },
  ];
  const goTab = (id: Tab) =>
    nav.go(
      id === 'map'
        ? enPath.map()
        : id === 'daily'
          ? enPath.daily()
          : id === 'watch'
            ? enPath.watch(lastStage)
            : id === 'shadow'
              ? enPath.shadow(lastStage)
              : id === 'phrases'
                ? enPath.phrases()
                : enPath.vocab(),
    );

  return (
    <div className="gg min-h-full bg-bg text-text">
      <AppHeader section="english" onNav={onNav} subtitle={t.section} right={<LangSwitch lang={lang} />}>
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <ScrollTabs tabs={tabs} current={tabOf(v)} onSelect={goTab} label="English" />
        </div>
      </AppHeader>
      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-20">
        {v.view === 'phrases' ? (
          <PhrasesPage id={v.id} nav={nav} />
        ) : v.view === 'vocab' ? (
          <VocabPage pack={v.pack} nav={nav} />
        ) : !lessons ? (
          <p className="py-20 text-center text-text-dim">{t.loading}</p>
        ) : v.view === 'lesson' ? (
          <LessonPage key={v.id} id={v.id} lessons={lessons} nav={nav} />
        ) : v.view === 'watch' ? (
          <WatchPage key={String(v.stage)} stage={v.stage} lessons={lessons} nav={nav} />
        ) : v.view === 'shadow' ? (
          <ShadowPage key={v.stage} stage={v.stage} lessons={lessons} nav={nav} />
        ) : v.view === 'daily' ? (
          <DailyPage lessons={lessons} nav={nav} />
        ) : (
          <MapPage lessons={lessons} nav={nav} />
        )}
      </main>
    </div>
  );
}

function LangSwitch({ lang }: { lang: Lang }) {
  return (
    <div role="radiogroup" aria-label="ภาษาคำอธิบาย / Explanations" className="inline-flex rounded-lg border border-border bg-bg-card p-0.5">
      {(['th', 'en'] as const).map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={clsx('rounded-md px-2.5 h-8 text-sm', lang === l ? 'bg-text text-white font-medium' : 'text-text-dim hover:text-text')}
        >
          {l === 'th' ? 'ไทย' : 'ENG'}
        </button>
      ))}
    </div>
  );
}
