import clsx from 'clsx';
import { useEffect, useMemo, useState } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import type { BkNav } from './index';
import { LETTERS, QuestionText } from './Blocks';
import { FIGURES } from './figures';
import { UI, tr, useLang } from './i18n';
import { Inline, Rich } from './Rich';
import { recordExam, useProgress } from './store';
import type { Bi, Course, ExamQuestion, ExamSet, Lang } from './types';

type Item = ExamQuestion & { section: string };
type Phase = 'setup' | 'run' | 'review';

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function ExamPage({ course, exam, nav, back }: { course: Course; exam: ExamSet; nav: BkNav; back?: { to: string; label: Bi } }) {
  const { lang } = useLang();
  const [progress, update] = useProgress();
  const [phase, setPhase] = useState<Phase>('setup');
  const [picked, setPicked] = useState<Set<string>>(() => new Set(exam.sections.map((s) => s.id)));
  const [timed, setTimed] = useState(true);
  const [qLang, setQLang] = useState<Lang>('en');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [cur, setCur] = useState(0);
  const [left, setLeft] = useState(0);
  const [onlyWrong, setOnlyWrong] = useState(false);

  const total = exam.sections.reduce((a, s) => a + s.questions.length, 0);
  const items: Item[] = useMemo(
    () => exam.sections.filter((s) => picked.has(s.id)).flatMap((s) => s.questions.map((q) => ({ ...q, section: s.id }))),
    [exam, picked],
  );
  const limit = Math.max(1, Math.round((exam.minutes * 60 * items.length) / Math.max(1, total)));

  const submit = () => {
    const score = items.filter((q) => answers[q.id] === q.answer).length;
    update((p) => recordExam(p, exam.id, score, items.length));
    setPhase('review');
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (phase !== 'run' || !timed) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [phase, timed]);
  useEffect(() => {
    if (phase === 'run' && timed && left === 0) submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const start = () => {
    setAnswers({});
    setFlags(new Set());
    setCur(0);
    setLeft(limit);
    setPhase('run');
    window.scrollTo(0, 0);
  };

  const best = progress.exams[exam.id];

  if (phase === 'setup')
    return (
      <main className="max-w-3xl mx-auto px-4 md:px-8 pt-8 pb-20 space-y-6">
        <button onClick={() => nav.go(back?.to ?? course.id)} className="text-sm text-text-dim hover:text-accent">
          ← {tr(back?.label ?? UI.backToCourse, lang)}
        </button>
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h1 className="font-display text-3xl md:text-4xl font-medium">{tr(exam.title, lang)}</h1>
            <Rich text={tr(exam.blurb, lang)} className="mt-2 text-text-dim leading-relaxed" />
            {best && (
              <p className="mt-2 text-sm text-text-dim">
                {tr({ th: 'คะแนนดีสุด', en: 'Best score' }, lang)} <span className="text-text font-medium tabular-nums">{best.best}/{best.total}</span> · {tr({ th: 'ล่าสุด', en: 'last' }, lang)} {best.last}/{best.total}
              </p>
            )}
          </div>
          <span className="hidden sm:block shrink-0">
            <Mascot pose="think" size={84} />
          </span>
        </div>

        <div className="rounded-2xl bg-bg-card border border-border p-5 space-y-5">
          <fieldset>
            <legend className="text-sm font-medium mb-2">{tr({ th: 'เลือกส่วนที่จะทำ', en: 'Sections' }, lang)}</legend>
            <div className="space-y-1.5">
              {exam.sections.map((s) => (
                <label key={s.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-[3px] shrink-0 accent-[var(--accent)]"
                    checked={picked.has(s.id)}
                    onChange={() =>
                      setPicked((p) => {
                        const n = new Set(p);
                        if (n.has(s.id)) n.delete(s.id);
                        else n.add(s.id);
                        return n;
                      })
                    }
                  />
                  <span>
                    {tr(s.title, lang)} <span className="text-text-dim tabular-nums whitespace-nowrap">· {s.questions.length}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-6 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-[var(--accent)]" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
              {tr({ th: 'จับเวลา', en: 'Timed' }, lang)} <span className="text-text-dim tabular-nums">({mmss(limit)})</span>
            </label>
            <div className="flex items-center gap-2">
              <span>{tr({ th: 'ภาษาโจทย์', en: 'Question language' }, lang)}</span>
              {(['en', 'th'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setQLang(l)}
                  aria-pressed={qLang === l}
                  className={clsx('rounded-lg border px-2.5 h-8', qLang === l ? 'bg-text text-white border-text' : 'border-border text-text-dim')}
                >
                  {l === 'en' ? 'ENG' : 'ไทย'}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-text-dim">
            {tr({ th: 'ข้อสอบจริงเป็นภาษาอังกฤษทั้งหมด แนะนำให้ฝึกเป็น ENG แล้วกดดูคำแปลเฉพาะข้อที่ไม่เข้าใจ', en: 'The real paper is all in English. Practise in English and flip to Thai only when stuck.' }, lang)}
          </p>
          <button onClick={start} disabled={items.length === 0} className="rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] disabled:opacity-50">
            {tr({ th: 'เริ่มทำ', en: 'Start' }, lang)} {items.length} {tr({ th: 'ข้อ', en: 'questions' }, lang)} →
          </button>
        </div>
      </main>
    );

  if (phase === 'run') {
    const q = items[cur]!;
    const Fig = q.figure ? FIGURES[q.figure.id] : undefined;
    const answered = Object.keys(answers).length;
    return (
      <main className="max-w-5xl mx-auto px-4 md:px-8 pt-6 pb-20 grid lg:grid-cols-[1fr_220px] gap-6">
        <div className="min-w-0 space-y-4">
          <div className="flex items-center gap-3 text-sm text-text-dim">
            <span className="tabular-nums">
              {cur + 1} / {items.length}
            </span>
            <span>· {tr(exam.sections.find((s) => s.id === q.section)!.title, lang)}</span>
            {timed && <span className={clsx('ml-auto tabular-nums font-medium', left < 300 ? 'text-wrong' : 'text-text')}>{mmss(left)}</span>}
          </div>
          <div className="rounded-2xl bg-bg-card border border-border p-5 md:p-6 space-y-4">
            <QuestionText key={q.id} q={q.q} lang={qLang} className="text-lg" />
            {Fig && <Fig lang={qLang} params={q.figure?.params} />}
            <ol className="space-y-2">
              {q.choices.map((c, i) => (
                <li key={i}>
                  <button
                    onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                    aria-pressed={answers[q.id] === i}
                    className={clsx(
                      'w-full flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left',
                      answers[q.id] === i ? 'border-accent bg-bg-card-hover' : 'border-border hover:border-border-strong',
                    )}
                  >
                    <span className={clsx('w-7 h-7 shrink-0 rounded-full border text-sm flex items-center justify-center', answers[q.id] === i ? 'bg-accent text-white border-accent' : 'border-border-strong text-text-dim')}>
                      {LETTERS[i]}
                    </span>
                    <Inline text={tr(c, qLang)} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-wrap gap-2">
            <button disabled={cur === 0} onClick={() => setCur((c) => c - 1)} className="rounded-xl border border-border px-4 h-10 text-sm disabled:opacity-40">
              ← {tr(UI.prev, lang)}
            </button>
            <button
              onClick={() =>
                setFlags((f) => {
                  const n = new Set(f);
                  if (n.has(q.id)) n.delete(q.id);
                  else n.add(q.id);
                  return n;
                })
              }
              aria-pressed={flags.has(q.id)}
              className={clsx('rounded-xl border px-4 h-10 text-sm', flags.has(q.id) ? 'border-accent-warm text-accent-warm' : 'border-border text-text-dim')}
            >
              {tr({ th: 'ทำเครื่องหมายไว้กลับมาดู', en: 'Flag for review' }, lang)}
            </button>
            {cur < items.length - 1 ? (
              <button onClick={() => setCur((c) => c + 1)} className="ml-auto rounded-xl bg-accent text-white px-4 h-10 text-sm font-medium">
                {tr(UI.next, lang)} →
              </button>
            ) : (
              <button onClick={submit} className="ml-auto rounded-xl bg-accent text-white px-4 h-10 text-sm font-medium">
                {tr({ th: 'ส่งคำตอบ', en: 'Submit' }, lang)}
              </button>
            )}
          </div>
        </div>
        <aside className="space-y-3">
          <div className="text-sm text-text-dim">
            {tr({ th: 'ตอบแล้ว', en: 'Answered' }, lang)} <span className="tabular-nums text-text">{answered}/{items.length}</span>
          </div>
          <div className="grid grid-cols-8 lg:grid-cols-6 gap-1">
            {items.map((it, i) => (
              <button
                key={it.id}
                onClick={() => setCur(i)}
                aria-label={`${i + 1}`}
                className={clsx(
                  'h-8 rounded-md text-xs tabular-nums border',
                  i === cur ? 'border-accent ring-2 ring-accent/30' : 'border-border',
                  answers[it.id] !== undefined ? 'bg-accent text-white border-accent' : 'bg-bg-card text-text-dim',
                  flags.has(it.id) && 'outline outline-2 outline-accent-warm',
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              if (answered < items.length && !window.confirm(lang === 'th' ? `ยังไม่ได้ตอบ ${items.length - answered} ข้อ ส่งเลยไหม?` : `${items.length - answered} unanswered. Submit anyway?`)) return;
              submit();
            }}
            className="w-full rounded-xl border border-border-strong h-10 text-sm font-medium hover:bg-bg-card-hover"
          >
            {tr({ th: 'ส่งคำตอบ', en: 'Submit' }, lang)}
          </button>
        </aside>
      </main>
    );
  }

  // Review
  const score = items.filter((q) => answers[q.id] === q.answer).length;
  const bySection = exam.sections
    .filter((s) => picked.has(s.id))
    .map((s) => ({ s, right: s.questions.filter((q) => answers[q.id] === q.answer).length, n: s.questions.length }));
  const list = onlyWrong ? items.filter((q) => answers[q.id] !== q.answer) : items;
  const ratio = score / Math.max(1, items.length);
  return (
    <main className="max-w-3xl mx-auto px-4 md:px-8 pt-8 pb-20 space-y-6">
      <div className="rounded-2xl bg-bg-card border border-border p-6 flex items-center gap-5">
        <Mascot pose={ratio >= 0.6 ? 'cheer' : 'oops'} size={96} className="shrink-0" />
        <div>
          <div className="text-sm text-text-dim">{tr(exam.title, lang)}</div>
          <div className="font-display text-4xl font-medium tabular-nums">
            {score} / {items.length}
          </div>
          <div className="text-sm text-text-dim mt-1">
            {ratio >= 0.6
              ? tr({ th: 'ผ่านเกณฑ์ราว 60% ที่คาดไว้', en: 'Above the ~60% pass line' }, lang)
              : tr({ th: 'ยังต่ำกว่าเกณฑ์ราว 60% ดูเฉลยแล้วกลับไปอ่านบทที่เกี่ยวข้อง', en: 'Below the ~60% line. Read the explanations, then the linked lessons.' }, lang)}
          </div>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-text-dim">
            {bySection.map(({ s, right, n }) => (
              <span key={s.id}>
                {tr(s.title, lang)} <span className="tabular-nums text-text">{right}/{n}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" className="accent-[var(--accent)]" checked={onlyWrong} onChange={(e) => setOnlyWrong(e.target.checked)} />
          {tr({ th: 'เฉพาะข้อที่ผิด', en: 'Wrong only' }, lang)}
        </label>
        <button onClick={() => setPhase('setup')} className="ml-auto rounded-xl border border-border px-4 h-10 text-sm">
          {tr({ th: 'ทำอีกครั้ง', en: 'Try again' }, lang)}
        </button>
      </div>
      <ol className="space-y-3">
        {list.map((q) => {
          const i = items.indexOf(q);
          const mine = answers[q.id];
          const right = mine === q.answer;
          return (
            <li key={q.id} className={clsx('rounded-2xl border bg-bg-card p-4 md:p-5 space-y-3', right ? 'border-border' : 'border-wrong/40')}>
              <div className="flex items-center gap-2 text-xs">
                <span className="tabular-nums text-text-dim">{i + 1}.</span>
                <span className={right ? 'text-correct font-medium' : 'text-wrong font-medium'}>
                  {right ? tr(UI.correct, lang) : mine === undefined ? tr({ th: 'ไม่ได้ตอบ', en: 'Skipped' }, lang) : tr(UI.wrong, lang)}
                </span>
              </div>
              <QuestionText q={q.q} lang={qLang} />
              <ol className="grid gap-1 sm:grid-cols-2 text-sm">
                {q.choices.map((c, ci) => (
                  <li
                    key={ci}
                    className={clsx(
                      'flex gap-2 rounded-lg px-2 py-1',
                      ci === q.answer ? 'bg-[#f0fdf4] text-text' : ci === mine ? 'bg-[#fef2f2] text-text' : 'text-text-dim',
                    )}
                  >
                    <span className="font-medium">{LETTERS[ci]}.</span>
                    <Inline text={tr(c, qLang)} />
                  </li>
                ))}
              </ol>
              {q.note && <p className="text-xs text-accent-warm"><Inline text={tr(q.note, lang)} /></p>}
              <div className="rounded-xl bg-bg-card-hover px-3 py-2 text-sm">
                <Rich text={tr(q.explain, lang)} className="text-text leading-relaxed" />
              </div>
              {q.lesson && (
                <button onClick={() => nav.go(q.lesson!)} className="text-sm text-accent hover:underline">
                  {tr({ th: 'อ่านบทที่เกี่ยวข้อง', en: 'Read the lesson' }, lang)} →
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </main>
  );
}
