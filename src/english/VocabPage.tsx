import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@/shared/Icon';
import { PageTitle, ScrollTabs } from '@/shared/layout';
import { useT } from './i18n';
import type { EnNav } from './index';
import { plain, Rich } from './Rich';
import { enPath } from './route';
import { AccentPicker, LoopButton, RecordPanel } from './Speak';
import { say } from './speech';
import { itemStatus, review, useBook, VOCAB_KEY, type SrsBook } from './store';
import type { VocabCard } from './types';
import { btnGhost, btnPrimary, btnSecondary, Card, SayButton, Steps } from './ui';
import { useRecorder } from './useRecorder';
import { blanked, distractors, imgUrl, loadCatalog, loadPack, loadPacks, markedForm, shuffle, type Catalog } from './vocab';
import { CardArt } from './vocab/art';

/** A promise's value once it settles (null until then, and while `key` changes). */
function useLoad<T>(key: string, load: () => Promise<T>): T | null {
  const [got, setGot] = useState<{ key: string; value: T } | null>(null);
  useEffect(() => {
    let live = true;
    load().then((value) => live && setGot({ key, value }));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return got && got.key === key ? got.value : null;
}

const REVIEW = 'review';
const ROUND = 10;

/** Card ids due for review today, among the cards that still exist. */
const dueIds = (book: SrsBook, catalog: Catalog) => Object.keys(book.items).filter((id) => catalog.where[id] && itemStatus(book, id) === 'due');

/** Picture Vocab: the packs, one pack's practice modes, or today's review. */
export function VocabPage({ pack, nav }: { pack?: string; nav: EnNav }) {
  const { t } = useT();
  const catalog = useLoad('catalog', loadCatalog);
  const book = useBook(VOCAB_KEY);
  useEffect(() => {
    window.scrollTo?.(0, 0);
  }, [pack]);
  if (!catalog) return <p className="py-20 text-center text-text-dim">{t.loading}</p>;
  if (pack === REVIEW) return <ReviewView catalog={catalog} book={book} nav={nav} />;
  const known = pack && catalog.sections.some((s) => s.packs.some((p) => p.id === pack));
  if (pack && known) return <OnePack id={pack} nav={nav} />;
  return <PackList catalog={catalog} book={book} nav={nav} missing={!!pack} />;
}

function OnePack({ id, nav }: { id: string; nav: EnNav }) {
  const { t } = useT();
  const p = useLoad(id, () => loadPack(id));
  if (!p) return <p className="py-20 text-center text-text-dim">{t.loading}</p>;
  return <PackView key={p.id} title={p.title} sub={p.th} cards={p.cards} all={p.cards} nav={nav} />;
}

function ReviewView({ catalog, book, nav }: { catalog: Catalog; book: SrsBook; nav: EnNav }) {
  const { t } = useT();
  // Fixed when the review opens, so grading a card does not reshuffle the round.
  const [ids] = useState(() => dueIds(book, catalog));
  const packIds = [...new Set(ids.map((id) => catalog.where[id]))];
  const packs = useLoad(`review:${packIds.join(',')}`, () => loadPacks(packIds));
  if (!packs) return <p className="py-20 text-center text-text-dim">{t.loading}</p>;
  const all = packs.flatMap((p) => p.cards);
  const want = new Set(ids);
  return <PackView key={REVIEW} title={t.reviewTitle} cards={all.filter((c) => want.has(c.id))} all={all} nav={nav} review />;
}

/** The card's picture: a chosen image, else its drawing, else its emoji. */
export function Picture({ card, className }: { card: VocabCard; className?: string }) {
  const url = imgUrl(card);
  return (
    <div className={clsx('aspect-square rounded-2xl border border-border bg-white flex items-center justify-center overflow-hidden', className)}>
      {url ? (
        <img src={url} alt="" loading="lazy" className="w-full h-full object-contain p-[6%]" />
      ) : card.art ? (
        <CardArt art={card.art} bg={card.bg} className="w-full h-full" />
      ) : (
        <span aria-hidden="true" className="leading-none select-none" style={{ fontSize: 'clamp(3rem, 18vw, 7rem)' }}>
          {card.emoji}
        </span>
      )}
    </div>
  );
}

function Credits({ cards }: { cards: VocabCard[] }) {
  const { t } = useT();
  const parts = [
    cards.some((c) => !c.img && c.art) && t.creditDrawn,
    cards.some((c) => c.by === 'irasutoya') && t.creditIrasutoya,
    cards.some((c) => c.by === 'ai') && t.creditAi,
    cards.some((c) => !c.img && !c.art) && t.creditEmoji,
  ].filter(Boolean);
  return parts.length ? <p className="mt-12 text-xs text-text-dim">{parts.join(' · ')}</p> : null;
}

function PackList({ catalog, book, nav, missing }: { catalog: Catalog; book: SrsBook; nav: EnNav; missing: boolean }) {
  const { lang, t } = useT();
  const due = dueIds(book, catalog).length;
  const learned = (packId: string) => Object.keys(book.items).filter((id) => catalog.where[id] === packId).length;
  const [open, setOpen] = useState(() => {
    // Open the first section that is started but not finished, else the first.
    const started = catalog.sections.find((s) => {
      const n = s.packs.reduce((a, p) => a + p.n, 0);
      const seen = s.packs.reduce((a, p) => a + learned(p.id), 0);
      return seen > 0 && seen < n;
    });
    return (started ?? catalog.sections[0])?.id ?? '';
  });
  return (
    <div>
      <PageTitle title={t.vocabTitle} lead={t.vocabLead} />
      <AccentPicker className="mt-5" />
      {missing && <p className="mt-4 text-sm text-wrong">{t.notFound}</p>}
      <Card className="mt-6 p-5 flex flex-wrap items-center gap-4">
        <div className="min-w-0 flex-1">
          <div className="font-medium text-text">{due ? t.dueCards(due) : t.reviewTitle}</div>
          {!due && <p className="mt-1 text-sm text-text-dim">{t.noDue}</p>}
        </div>
        {due > 0 && (
          <button type="button" onClick={() => nav.go(enPath.vocab(REVIEW))} className={btnPrimary}>
            {t.reviewNow}
          </button>
        )}
      </Card>
      <div className="mt-8 space-y-3">
        {catalog.sections.map((s) => {
          const total = s.packs.reduce((a, p) => a + p.n, 0);
          const seen = s.packs.reduce((a, p) => a + learned(p.id), 0);
          const isOpen = open === s.id;
          return (
            <section key={s.id} className="rounded-2xl border border-border bg-bg-card">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? '' : s.id)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-bg-card-hover rounded-2xl transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <h2 className="font-medium text-text">{lang === 'th' ? s.th : s.title}</h2>
                  <div className="mt-0.5 text-xs text-text-dim tabular-nums">
                    {lang === 'th' && <span>{s.title} · </span>}
                    {t.packsN(s.packs.length)} · {seen ? t.learnedOf(seen, total) : t.cardsN(total)}
                  </div>
                  <div className="mt-2 h-1 max-w-xs rounded-full bg-border overflow-hidden" aria-hidden="true">
                    <div className="h-full bg-accent" style={{ width: `${(seen / Math.max(1, total)) * 100}%` }} />
                  </div>
                </div>
                <Icon name="chevron-right" className={clsx('shrink-0 transition-transform', isOpen && 'rotate-90')} />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                  {s.packs.map((p) => {
                    const n = learned(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => nav.go(enPath.vocab(p.id))}
                        className="text-left rounded-2xl border border-border bg-bg p-3 hover:border-border-strong hover:bg-bg-card-hover transition-colors"
                      >
                        {p.cover ? (
                          <div className="aspect-square rounded-xl border border-border overflow-hidden">
                            <CardArt art={p.cover} bg={p.bg} className="w-full h-full" />
                          </div>
                        ) : (
                          <div className="aspect-square rounded-xl bg-white border border-border flex items-center justify-center text-5xl" aria-hidden="true">
                            {p.emoji}
                          </div>
                        )}
                        <div className="mt-3 font-medium text-text">{lang === 'th' ? p.th : p.title}</div>
                        {lang === 'th' && <div className="text-xs text-text-dim">{p.title}</div>}
                        <div className="mt-2 text-xs text-text-dim tabular-nums">{n ? t.learnedOf(n, p.n) : t.cardsN(p.n)}</div>
                        <div className="mt-1.5 h-1 rounded-full bg-border overflow-hidden" aria-hidden="true">
                          <div className="h-full bg-accent" style={{ width: `${(n / p.n) * 100}%` }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
      <p className="mt-12 text-xs text-text-dim">{t.creditDrawn}</p>
    </div>
  );
}

type Mode = 'learn' | 'see' | 'hear' | 'gap';

function PackView({ title, sub, cards, all, nav, review: isReview }: { title: string; sub?: string; cards: VocabCard[]; all: VocabCard[]; nav: EnNav; review?: boolean }) {
  const { t } = useT();
  const [mode, setMode] = useState<Mode>(isReview ? 'see' : 'learn');
  const tabs: { id: Mode; label: string }[] = [
    { id: 'learn', label: t.modeLearn },
    { id: 'see', label: t.modeSee },
    { id: 'hear', label: t.modeHear },
    { id: 'gap', label: t.modeGap },
  ];
  return (
    <div className="max-w-3xl">
      <button type="button" onClick={() => nav.go(enPath.vocab())} className={clsx(btnGhost, '-ml-3 mb-2')}>
        <Icon name="chevron-left" />
        {t.allPacks}
      </button>
      <PageTitle title={title} lead={sub} />
      <AccentPicker className="mt-5" />
      {cards.length === 0 ? (
        <p className="mt-8 text-text-dim">{t.noDue}</p>
      ) : (
        <>
          <div className="mt-6 mb-5">
            <ScrollTabs tabs={tabs} current={mode} onSelect={setMode} label={title} />
          </div>
          {mode === 'learn' && <Learn key="learn" cards={cards} />}
          {mode === 'see' && <SeeSay key="see" cards={cards} />}
          {mode === 'hear' && <HearPick key="hear" cards={cards} all={all} />}
          {mode === 'gap' && <FillGap key="gap" cards={cards} all={all} />}
        </>
      )}
      <Credits cards={cards} />
    </div>
  );
}

/** The back of a card: word, sentence, meaning, partners, "your turn". */
function CardFace({ c, rec }: { c: VocabCard; rec: ReturnType<typeof useRecorder> }) {
  const { lang, t } = useT();
  const [th, setTh] = useState(false);
  const [recOpen, setRecOpen] = useState(false);
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-3xl font-medium text-text">{c.word}</span>
          <span className="text-sm text-text-dim">{c.pos}</span>
        </div>
        <div className="mt-2 flex items-start gap-2">
          <Rich as="div" text={c.en} en className="flex-1" />
          <SayButton text={c.en} />
        </div>
        <div className="mt-1 -ml-3">
          <LoopButton text={c.en} />
        </div>
      </div>
      <p className="text-text-dim">{c.def}</p>
      <div className="text-sm">
        <span className="text-text-dim">{t.partners}: </span>
        {c.col.map((x, i) => (
          <span key={i} className="inline-block mr-1.5 mb-1 rounded-lg bg-bg px-2 py-0.5 text-text">
            {x}
          </span>
        ))}
      </div>
      <div className="rounded-xl bg-bg p-4">
        <div className="text-xs text-accent font-medium">{t.yourTurn}</div>
        <p className="mt-1 text-text">{c.you}</p>
        <button type="button" aria-expanded={recOpen} onClick={() => (rec.reset(), setRecOpen((x) => !x))} className={clsx(btnGhost, '-ml-3 mt-1')}>
          <Icon name="mic" />
          {recOpen ? t.closePractice : t.practiceThis}
        </button>
        {recOpen && <RecordPanel rec={rec} target={plain(c.en)} onOriginal={(then) => !say(c.en, { onEnd: then }) && then()} />}
      </div>
      {lang === 'th' && (
        <button type="button" aria-pressed={th} onClick={() => setTh((x) => !x)} className={clsx(btnGhost, '-ml-3')}>
          {th ? c.th : t.thHint}
        </button>
      )}
    </div>
  );
}

function Pager({ k, n, onMove }: { k: number; n: number; onMove: (i: number) => void }) {
  const { t } = useT();
  return (
    <div className="flex items-center gap-2 border-t border-border pt-4 mt-5">
      <button type="button" onClick={() => onMove(k - 1)} disabled={k === 0} className={btnGhost}>
        <Icon name="chevron-left" />
        {t.prev}
      </button>
      <span className="flex-1" />
      <Steps>
        {k + 1} / {n}
      </Steps>
      <span className="flex-1" />
      <button type="button" onClick={() => onMove(k + 1)} disabled={k >= n - 1} className={btnGhost}>
        {t.next}
        <Icon name="chevron-right" />
      </button>
    </div>
  );
}

/** Learn: picture first, then everything about the word. */
function Learn({ cards }: { cards: VocabCard[] }) {
  const { t } = useT();
  const [k, setK] = useState(0);
  const [open, setOpen] = useState(false);
  const rec = useRecorder();
  const c = cards[k];
  const move = (i: number) => {
    setK(Math.max(0, Math.min(cards.length - 1, i)));
    setOpen(false);
    rec.reset();
  };
  return (
    <Card className="p-5">
      <p className="mb-4 text-sm text-text-dim">{t.learnHint}</p>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
        <button type="button" onClick={() => (setOpen(true), say(c.en))} aria-label={t.reveal} className="block w-full">
          <Picture card={c} />
        </button>
        {open ? (
          <CardFace key={c.id} c={c} rec={rec} />
        ) : (
          <div className="flex h-full items-center">
            <button type="button" onClick={() => (setOpen(true), say(c.en))} className={btnPrimary}>
              {t.reveal}
            </button>
          </div>
        )}
      </div>
      <Pager k={k} n={cards.length} onMove={move} />
    </Card>
  );
}

/** See → Say: picture only, say it, reveal, grade yourself; the grade schedules the card's next review. */
function SeeSay({ cards }: { cards: VocabCard[] }) {
  const { t } = useT();
  const [round, setRound] = useState(0);
  const deck = useMemo(() => shuffle(cards).slice(0, 2 * ROUND), [cards, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [k, setK] = useState(0);
  const [open, setOpen] = useState(false);
  const [tally, setTally] = useState({ good: 0, almost: 0, again: 0 });
  const rec = useRecorder();

  if (k >= deck.length)
    return (
      <Card className="p-5">
        <div className="font-display text-2xl font-medium">{t.roundDone}</div>
        <p className="mt-2 text-text-dim tabular-nums">
          {t.gradeGood} {tally.good} · {t.gradeAlmost} {tally.almost} · {t.gradeAgain} {tally.again}
        </p>
        <button
          type="button"
          onClick={() => {
            setRound((r) => r + 1);
            setK(0);
            setTally({ good: 0, almost: 0, again: 0 });
          }}
          className={clsx(btnSecondary, 'mt-4')}
        >
          <Icon name="replay" />
          {t.anotherRound}
        </button>
      </Card>
    );

  const c = deck[k];
  const grade = (g: 'good' | 'almost' | 'again') => {
    review(VOCAB_KEY, c.id, g);
    setTally((x) => ({ ...x, [g]: x[g] + 1 }));
    setOpen(false);
    rec.reset();
    setK(k + 1);
  };
  return (
    <Card className="p-5">
      <p className="mb-4 text-sm text-text-dim">{t.seeHint}</p>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start">
        <Picture card={c} />
        {open ? (
          <div>
            <CardFace key={c.id} c={c} rec={rec} />
            <div className="mt-5 grid grid-cols-3 gap-2">
              <button type="button" onClick={() => grade('again')} className={clsx(btnSecondary, '!border-wrong !text-wrong')}>
                {t.gradeAgain}
              </button>
              <button type="button" onClick={() => grade('almost')} className={btnSecondary}>
                {t.gradeAlmost}
              </button>
              <button type="button" onClick={() => grade('good')} className={clsx(btnSecondary, '!border-correct !text-correct')}>
                {t.gradeGood}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-start justify-center gap-4">
            <div className="w-full rounded-xl bg-bg p-4">
              <p className="mb-3 text-sm text-text-dim">{t.sayFirst}</p>
              <RecordPanel rec={rec} target={markedForm(c.en)} checkDefault />
            </div>
            <button type="button" onClick={() => (rec.stop(), setOpen(true), say(c.en))} className={btnPrimary}>
              {t.reveal}
            </button>
          </div>
        )}
      </div>
      <div className="mt-5 text-right">
        <Steps>
          {k + 1} / {deck.length}
        </Steps>
      </div>
    </Card>
  );
}

type PickQ = { card: VocabCard; options: VocabCard[]; answer: number };
function makeRound(cards: VocabCard[], all: VocabCard[]): PickQ[] {
  return shuffle(cards)
    .slice(0, ROUND)
    .map((card) => {
      const options = shuffle([card, ...distractors(card, cards, all, 3)]);
      return { card, options, answer: options.indexOf(card) };
    });
}

function RoundEnd({ right, total, onAgain }: { right: number; total: number; onAgain: () => void }) {
  const { t } = useT();
  return (
    <Card className="p-5">
      <div className="font-display text-3xl font-medium tabular-nums">{t.scoreOf(right, total)}</div>
      <button type="button" onClick={onAgain} className={clsx(btnSecondary, 'mt-4')}>
        <Icon name="replay" />
        {t.anotherRound}
      </button>
    </Card>
  );
}

/** Hear → Pick: hear the sentence, pick one of four pictures. */
function HearPick({ cards, all }: { cards: VocabCard[]; all: VocabCard[] }) {
  const { t } = useT();
  const [round, setRound] = useState(0);
  const qs = useMemo(() => makeRound(cards, all), [cards, all, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const q = qs[k];
  useEffect(() => {
    if (q) say(q.card.en);
  }, [q]);
  if (!q)
    return (
      <RoundEnd
        right={right}
        total={qs.length}
        onAgain={() => {
          setRound((r) => r + 1);
          setK(0);
          setRight(0);
        }}
      />
    );
  const done = picked !== null;
  return (
    <Card className="p-5">
      <p className="mb-3 text-sm text-text-dim">{t.hearHint}</p>
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={() => say(q.card.en)} className={btnSecondary}>
          <Icon name="volume-on" />
          {t.playAgain}
        </button>
        {done && <Rich text={q.card.en} en />}
      </div>
      <div className="grid grid-cols-2 gap-3 max-w-md">
        {q.options.map((o, i) => {
          const isRight = done && i === q.answer;
          const isWrong = done && i === picked && i !== q.answer;
          return (
            <button
              key={o.id}
              type="button"
              disabled={done}
              aria-label={`${t.pictureOf} ${i + 1}`}
              onClick={() => {
                setPicked(i);
                if (i === q.answer) setRight((n) => n + 1);
              }}
              className={clsx('rounded-2xl border-2 transition-colors', isRight ? 'border-correct' : isWrong ? 'border-wrong' : 'border-transparent', done && !isRight && !isWrong && 'opacity-50')}
            >
              <Picture card={o} />
              {done && <div className="py-1 text-sm text-text-dim">{o.word}</div>}
            </button>
          );
        })}
      </div>
      <div className="mt-5 flex items-center gap-2">
        <Steps>
          {k + 1} / {qs.length}
        </Steps>
        <span className="flex-1" />
        {done && (
          <button type="button" onClick={() => (setPicked(null), setK(k + 1))} className={btnPrimary}>
            {t.nextQ}
            <Icon name="chevron-right" />
          </button>
        )}
      </div>
    </Card>
  );
}

/** Fill the gap: picture + sentence with the word missing, pick the form that fits. */
function FillGap({ cards, all }: { cards: VocabCard[]; all: VocabCard[] }) {
  const { t } = useT();
  const [round, setRound] = useState(0);
  const qs = useMemo(() => makeRound(cards, all), [cards, all, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const q = qs[k];
  if (!q)
    return (
      <RoundEnd
        right={right}
        total={qs.length}
        onAgain={() => {
          setRound((r) => r + 1);
          setK(0);
          setRight(0);
        }}
      />
    );
  const done = picked !== null;
  return (
    <Card className="p-5">
      <p className="mb-4 text-sm text-text-dim">{t.gapHint}</p>
      <div className="grid gap-5 sm:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] items-start">
        <Picture card={q.card} />
        <div>
          {done ? <Rich as="div" text={q.card.en} en /> : <div className="gg-en">{blanked(q.card.en)}</div>}
          <div className="mt-4 grid gap-2">
            {q.options.map((o, i) => {
              const isRight = done && i === q.answer;
              const isWrong = done && i === picked && i !== q.answer;
              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setPicked(i);
                    say(q.card.en);
                    if (i === q.answer) setRight((n) => n + 1);
                  }}
                  className={clsx(
                    'text-left rounded-xl border px-4 py-2.5 transition-colors gg-en !text-[17px]',
                    isRight ? 'border-correct bg-[#eefaf2]' : isWrong ? 'border-wrong bg-[#fdf0f0]' : 'border-border bg-bg-card',
                    !done && 'hover:border-border-strong hover:bg-bg-card-hover',
                    done && !isRight && !isWrong && 'opacity-60',
                  )}
                >
                  {markedForm(o.en)}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-2">
        <Steps>
          {k + 1} / {qs.length}
        </Steps>
        <span className="flex-1" />
        {done && (
          <button type="button" onClick={() => (setPicked(null), setK(k + 1))} className={btnPrimary}>
            {t.nextQ}
            <Icon name="chevron-right" />
          </button>
        )}
      </div>
    </Card>
  );
}
