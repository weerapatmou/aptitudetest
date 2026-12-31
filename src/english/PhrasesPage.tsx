import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/shared/Icon';
import { PageTitle } from '@/shared/layout';
import { useT } from './i18n';
import type { EnNav } from './index';
import { allSituations, buildDrill, loadPhrases, type DrillQ } from './phrases';
import { plain, Rich } from './Rich';
import { enPath } from './route';
import { ScenePlayer } from './ScenePlayer';
import { AccentPicker, LoopButton, RecordPanel } from './Speak';
import { say } from './speech';
import { itemStatus, PHRASES_KEY, review, useBook, type SrsBook } from './store';
import type { Chunk, PhraseGroup, Situation } from './types';
import { BeatHead, btnGhost, btnPrimary, btnSecondary, Card, SayButton } from './ui';
import { useRecorder } from './useRecorder';

function usePhrases(): PhraseGroup[] | null {
  const [groups, setGroups] = useState<PhraseGroup[] | null>(null);
  useEffect(() => {
    let live = true;
    loadPhrases().then((g) => live && setGroups(g));
    return () => {
      live = false;
    };
  }, []);
  return groups;
}

/** Real-life Phrases: every situation, or one situation with its scene, chunks and drill. */
export function PhrasesPage({ id, nav }: { id?: string; nav: EnNav }) {
  const { t } = useT();
  const groups = usePhrases();
  const book = useBook(PHRASES_KEY);
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [id]);
  if (!groups) return <p className="py-20 text-center text-text-dim">{t.loading}</p>;
  const list = allSituations(groups);
  const s = id ? list.find((x) => x.id === id) : undefined;
  if (id && s) return <SituationView key={s.id} s={s} next={list[list.indexOf(s) + 1]} nav={nav} book={book} />;
  return <PhraseList groups={groups} nav={nav} book={book} missing={!!id} />;
}

function StatusLine({ book, id }: { book: SrsBook; id: string }) {
  const { t } = useT();
  const st = itemStatus(book, id);
  if (st === 'new') return <span className="text-text-dim">{t.stNew}</span>;
  if (st === 'due') return <span className="text-accent font-medium">{t.stDue}</span>;
  return (
    <span className="text-text-dim">
      <span className="text-correct" aria-hidden="true">✓ </span>
      {t.stNext} {book.items[id]?.due}
    </span>
  );
}

function PhraseList({ groups, nav, book, missing }: { groups: PhraseGroup[]; nav: EnNav; book: SrsBook; missing: boolean }) {
  const { lang, t } = useT();
  return (
    <div>
      <PageTitle title={t.phrasesTitle} lead={t.phrasesLead} />
      <AccentPicker className="mt-5" />
      {missing && <p className="mt-4 text-sm text-wrong">{t.notFound}</p>}
      {groups.map((g) => (
        <section key={g.id} id={`group-${g.id}`} className="mt-10">
          <h2 className="font-display text-2xl font-medium text-text">
            {lang === 'th' ? g.th : g.title}
            {lang === 'th' && <span className="ml-3 text-base font-normal text-text-dim">{g.title}</span>}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.situations.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => nav.go(enPath.phrases(s.id))}
                className="text-left rounded-2xl border border-border bg-bg-card p-4 hover:border-border-strong hover:bg-bg-card-hover transition-colors"
              >
                <div className="font-medium text-text">{s.title}</div>
                <div className="mt-1 text-sm text-text-dim leading-relaxed">{s.th}</div>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 text-xs">
                  <span className="text-text-dim tabular-nums">{t.chunksN(s.chunks.length)}</span>
                  <StatusLine book={book} id={s.id} />
                </div>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function SituationView({ s, next, nav, book }: { s: Situation; next?: Situation; nav: EnNav; book: SrsBook }) {
  const { t } = useT();
  const rec = useRecorder();
  const [open, setOpen] = useState<number | null>(null);
  const [allTh, setAllTh] = useState(false);
  const staging = useMemo(() => ({ place: s.place, cast: s.cast, moods: s.moods ?? [] }), [s]);

  return (
    <div className="max-w-4xl">
      <button type="button" onClick={() => nav.go(enPath.phrases())} className={clsx(btnGhost, '-ml-3 mb-2')}>
        <Icon name="chevron-left" />
        {t.allSituations}
      </button>
      <PageTitle title={s.title} lead={s.th} meta={<StatusLine book={book} id={s.id} />} />
      <AccentPicker className="mt-5" />

      <section id="scene" className="mt-10">
        <BeatHead no="01" title={t.sceneH} sub={t.sceneSub2} />
        <ScenePlayer scene={{ lines: s.scene }} staging={staging} />
      </section>

      <section id="chunks" className="mt-12">
        <BeatHead no="02" title={t.chunksH} sub={t.chunksSub} />
        <label className="mb-2 flex items-center gap-2 text-sm text-text-dim">
          <input type="checkbox" checked={allTh} onChange={(e) => setAllTh(e.target.checked)} className="accent-[var(--color-accent)]" />
          {t.showAllTh}
        </label>
        <Card className="px-5">
          <ul>
            {s.chunks.map((c, i) => (
              <ChunkRow
                key={i}
                c={c}
                showTh={allTh}
                open={open === i}
                onOpen={(on) => {
                  rec.reset();
                  setOpen(on ? i : null);
                }}
                rec={rec}
              />
            ))}
          </ul>
        </Card>
      </section>

      <section id="drill" className="mt-12">
        <BeatHead no="03" title={t.drillH} sub={t.drillSub} />
        <Drill s={s} />
      </section>

      <div className="mt-10 flex flex-wrap gap-2">
        {next && (
          <button type="button" onClick={() => nav.go(enPath.phrases(next.id))} className={btnPrimary}>
            {t.nextSituation}: {next.title}
            <Icon name="chevron-right" />
          </button>
        )}
        <button type="button" onClick={() => nav.go(enPath.phrases())} className={btnSecondary}>
          {t.allSituations}
        </button>
      </div>
    </div>
  );
}

function ChunkRow({ c, showTh, open, onOpen, rec }: { c: Chunk; showTh: boolean; open: boolean; onOpen: (on: boolean) => void; rec: ReturnType<typeof useRecorder> }) {
  const { lang, t } = useT();
  const [th, setTh] = useState(false);
  const shown = th || showTh;
  const note = lang === 'en' ? (c.useEn ?? c.use) : c.use;
  return (
    <li className="py-4 border-b border-border last:border-b-0">
      {c.hear && <div className="text-xs text-text-dim mb-0.5">{t.youHear}</div>}
      <Rich as="div" text={c.en} en />
      {shown && (
        <div className="mt-1 text-sm leading-relaxed">
          <span className="text-text">{c.th}</span>
          {note && <span className="text-text-dim"> · {note}</span>}
        </div>
      )}
      {(c.alt?.length || c.avoid || c.back) && (
        <dl className="mt-2 space-y-0.5 text-sm text-text-dim">
          {c.back && (
            <div>
              <dt className="inline">{c.hear ? t.youReply : t.theyReply}: </dt>
              <dd className="inline text-text">{c.back}</dd>
            </div>
          )}
          {!!c.alt?.length && (
            <div>
              <dt className="inline">{t.alsoSay}: </dt>
              <dd className="inline text-text">{c.alt.join(' · ')}</dd>
            </div>
          )}
          {c.avoid && (
            <div>
              <dt className="inline">{t.avoid}: </dt>
              <dd className="inline line-through decoration-wrong">{c.avoid}</dd>
            </div>
          )}
        </dl>
      )}
      <div className="mt-2 -ml-3 flex flex-wrap items-center gap-1">
        <button type="button" onClick={() => say(c.en)} className={btnGhost}>
          <Icon name="volume-on" />
          {t.listen}
        </button>
        <LoopButton text={c.en} />
        <button type="button" aria-pressed={shown} onClick={() => setTh((x) => !x)} disabled={showTh} className={btnGhost}>
          {shown ? t.hideTh : t.showTh}
        </button>
        <button type="button" aria-expanded={open} onClick={() => onOpen(!open)} className={clsx(btnGhost, open && '!text-accent')}>
          <Icon name="mic" />
          {open ? t.closePractice : t.practiceThis}
        </button>
      </div>
      {open && (
        <div className="mt-3 rounded-xl bg-bg p-4">
          <RecordPanel rec={rec} target={c.en} onOriginal={(then) => !say(c.en, { onEnd: then }) && then()} />
        </div>
      )}
    </li>
  );
}

/** "What would you say?": one item at a time; the score schedules the situation's next review. */
function Drill({ s }: { s: Situation }) {
  const { lang, t } = useT();
  const [round, setRound] = useState(0);
  const qs = useMemo(() => buildDrill(s), [s, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [due, setDue] = useState<string | null>(null);

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setPicked(null);
    setRight(0);
    setDue(null);
  };

  if (i >= qs.length) {
    const pct = Math.round((right / qs.length) * 100);
    return (
      <Card className="p-5">
        <div className="font-display text-3xl font-medium tabular-nums">{t.scoreOf(right, qs.length)}</div>
        <p className="mt-2 text-text-dim">
          {pct >= 80 ? t.drillGood : t.drillWeak}
          {due}
        </p>
        <button type="button" onClick={restart} className={clsx(btnSecondary, 'mt-4')}>
          <Icon name="replay" />
          {t.tryAgain}
        </button>
      </Card>
    );
  }

  const q: DrillQ = qs[i];
  const done = picked !== null;
  const ok = picked === q.answer;
  const pick = (k: number) => {
    if (done) return;
    setPicked(k);
    say(q.options[q.answer]);
    if (k === q.answer) setRight((n) => n + 1);
  };
  const goNext = () => {
    const n = i + 1;
    if (n >= qs.length) {
      const pct = Math.round((right / qs.length) * 100);
      setDue(review(PHRASES_KEY, s.id, pct).due ?? null);
    }
    setPicked(null);
    setI(n);
  };

  return (
    <Card className="p-5">
      <div className="text-xs text-text-dim mb-2 tabular-nums">
        {t.qno}
        {i + 1} / {qs.length} · {q.kind === 'say' ? t.drillSay : t.drillReply}
      </div>
      {q.kind === 'say' ? (
        <p className="text-lg text-text mb-4">{q.prompt}</p>
      ) : (
        <div className="flex items-center gap-3 mb-4">
          <Rich text={plain(q.prompt)} en />
          <SayButton text={q.prompt} />
        </div>
      )}
      <div className="grid gap-2">
        {q.options.map((o, k) => {
          const isRight = done && k === q.answer;
          const isWrong = done && k === picked && !ok;
          return (
            <button
              key={k}
              type="button"
              disabled={done}
              onClick={() => pick(k)}
              className={clsx(
                'text-left rounded-xl border px-4 py-3 transition-colors gg-en !text-[17px]',
                isRight ? 'border-correct bg-[#eefaf2]' : isWrong ? 'border-wrong bg-[#fdf0f0]' : 'border-border bg-bg-card',
                !done && 'hover:border-border-strong hover:bg-bg-card-hover',
                done && !isRight && !isWrong && 'opacity-60',
              )}
            >
              {isRight && <span className="text-correct mr-2" aria-hidden="true">✓</span>}
              {isWrong && <span className="text-wrong mr-2" aria-hidden="true">✗</span>}
              {o}
            </button>
          );
        })}
      </div>
      {done && (
        <div role="status" className={clsx('mt-3 rounded-xl px-4 py-3 text-sm leading-relaxed border-l-[3px]', ok ? 'bg-[#eefaf2] border-correct' : 'bg-[#fdf0f0] border-wrong')}>
          <b className="font-semibold">{ok ? t.right : t.notyet}</b>
          {q.chunk.avoid && plain(q.chunk.avoid) === q.options[picked!] && (
            <>
              {' · '}
              {t.avoid}: <span className="line-through">{q.chunk.avoid}</span>
            </>
          )}
          {(lang === 'en' ? (q.chunk.useEn ?? q.chunk.use) : q.chunk.use) && <> · {lang === 'en' ? (q.chunk.useEn ?? q.chunk.use) : q.chunk.use}</>}
          <div className="mt-1 text-text-dim">{t.sayItNow}</div>
        </div>
      )}
      {done && (
        <div className="mt-4 flex flex-wrap gap-2">
          <LoopButton text={q.options[q.answer]} times={2} className="-ml-3" />
          <span className="flex-1" />
          <button type="button" onClick={goNext} className={btnPrimary}>
            {t.nextQ}
            <Icon name="chevron-right" />
          </button>
        </div>
      )}
    </Card>
  );
}
