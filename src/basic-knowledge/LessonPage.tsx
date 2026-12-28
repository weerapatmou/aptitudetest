import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import type { BkNav } from './index';
import { BlockView } from './Blocks';
import { UI, tr, useLang } from './i18n';
import { lessonKey } from './route';
import { recordCheck, toggleDone, useProgress } from './store';
import type { Course, Lesson, Subject } from './types';

export function LessonPage({ course, subject, lesson, index, nav }: { course: Course; subject: Subject; lesson: Lesson; index: number; nav: BkNav }) {
  const { lang } = useLang();
  const [progress, update] = useProgress();
  const reduced = useReducedMotion();
  const key = lessonKey(course.id, subject.id, lesson.id);
  const isDone = progress.done.includes(key);
  const total = subject.lessons.length;
  const prev = subject.lessons[index - 1];
  const next = subject.lessons[index + 1];

  const go = (l: Lesson) => nav.go(`${course.id}/${subject.id}/${l.id}`);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-8 pb-24 grid lg:grid-cols-[240px_1fr] gap-8">
      {/* Chapter list */}
      <aside className="hidden lg:block">
        <div className="sticky top-32 space-y-3">
          <button onClick={() => nav.go(`${course.id}`)} className="text-sm text-text-dim hover:text-accent">
            ← {tr(UI.backToCourse, lang)}
          </button>
          <div className="flex items-center gap-2 font-display text-lg font-medium">
            <span className="w-2 h-2 rounded-full" style={{ background: subject.color }} aria-hidden />
            {tr(subject.title, lang)}
          </div>
          <ol className="space-y-0.5">
            {subject.lessons.map((l, i) => {
              const done = progress.done.includes(lessonKey(course.id, subject.id, l.id));
              const active = i === index;
              return (
                <li key={l.id}>
                  <button
                    onClick={() => go(l)}
                    aria-current={active ? 'page' : undefined}
                    className={clsx(
                      'w-full flex items-start gap-2 rounded-lg px-2 py-1.5 text-left text-sm',
                      active ? 'bg-bg-card border border-border text-text font-medium' : 'text-text-dim hover:text-text hover:bg-bg-card-hover',
                    )}
                  >
                    <span className="w-5 shrink-0 tabular-nums text-xs mt-0.5" style={{ color: done ? subject.color : undefined }}>
                      {done ? '✓' : i + 1}
                    </span>
                    <span className="leading-snug">{tr(l.title, lang)}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      <main className="min-w-0 max-w-3xl">
        {/* Lesson counter: "Lesson 2/9" with one segment per lesson */}
        <div className="flex items-center gap-3 text-sm text-text-dim">
          <button onClick={() => nav.go(`${course.id}/${subject.id}`)} className="lg:hidden hover:text-accent">
            ← {tr(subject.title, lang)}
          </button>
          <span className="tabular-nums">
            {tr(UI.lesson, lang)} {index + 1}/{total}
          </span>
          <div className="flex-1 flex gap-1" aria-hidden>
            {subject.lessons.map((l, i) => (
              <span
                key={l.id}
                className="h-1 flex-1 rounded-full"
                style={{ background: i <= index ? subject.color : 'var(--border)', opacity: i < index ? 0.45 : 1 }}
              />
            ))}
          </div>
        </div>

        <motion.header
          key={key}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-4"
        >
          <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">{tr(lesson.title, lang)}</h1>
          <p className="mt-2 text-text-dim leading-relaxed">{tr(lesson.summary, lang)}</p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {lesson.minutes && (
              <span className="rounded-full border border-border px-2.5 py-0.5 text-text-dim">
                ~{lesson.minutes} {tr(UI.minutes, lang)}
              </span>
            )}
            {lesson.weight && <span className="rounded-full border border-accent/40 px-2.5 py-0.5 text-accent">{tr(lesson.weight, lang)}</span>}
          </div>
        </motion.header>

        <div className="mt-8 space-y-6">
          {lesson.blocks.map((b, i) => {
            const checkKey = `${key}#${i}`;
            return (
              <BlockView
                key={`${key}-${i}`}
                block={b}
                ctx={{
                  lang,
                  checkKey,
                  checked: progress.checks[checkKey],
                  onCheck: (k, right) => update((p) => recordCheck(p, k, right)),
                  onSee: nav.go,
                  onPractice: nav.site,
                }}
              />
            );
          })}
        </div>

        <div className="mt-12 pt-6 border-t border-border flex flex-wrap items-center gap-3">
          <button
            onClick={() => update((p) => toggleDone(p, key))}
            aria-pressed={isDone}
            className={clsx(
              'rounded-xl px-4 h-11 text-sm font-medium border transition-colors',
              isDone ? 'bg-[#f0fdf4] border-correct text-correct' : 'border-border-strong text-text hover:bg-bg-card-hover',
            )}
          >
            {isDone ? `✓ ${tr(UI.done, lang)}` : tr(UI.markDone, lang)}
          </button>
          <div className="ml-auto flex gap-2">
            {prev && (
              <button onClick={() => go(prev)} className="rounded-xl border border-border px-4 h-11 text-sm text-text hover:bg-bg-card-hover max-w-[14rem] truncate">
                ← {tr(prev.title, lang)}
              </button>
            )}
            {next ? (
              <button
                onClick={() => {
                  if (!isDone) update((p) => toggleDone(p, key));
                  go(next);
                }}
                className="rounded-xl bg-accent text-white px-4 h-11 text-sm font-medium hover:bg-[#0b4fbf] max-w-[16rem] truncate"
              >
                {tr(UI.next, lang)}: {tr(next.title, lang)} →
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!isDone) update((p) => toggleDone(p, key));
                  nav.go(course.id);
                }}
                className="rounded-xl bg-accent text-white px-4 h-11 text-sm font-medium hover:bg-[#0b4fbf]"
              >
                {tr(UI.backToCourse, lang)} →
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
