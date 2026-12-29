import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import type { BkNav } from './index';
import { BlockView } from './Blocks';
import { UI, tr, useLang } from './i18n';
import { groupRuns, lessonKey, quizId } from './route';
import { recordCheck, setLast, toggleDone, useProgress } from './store';
import type { Course, Lesson, LessonInfo, SubjectEntry } from './types';
import { Inline } from './Rich';

export function LessonPage({ course, subject, lesson, index, nav }: { course: Course; subject: SubjectEntry; lesson: Lesson; index: number; nav: BkNav }) {
  const { lang } = useLang();
  const [progress, update] = useProgress();
  const reduced = useReducedMotion();
  const key = lessonKey(course.id, subject.id, lesson.id);
  const isDone = progress.done.includes(key);
  const total = subject.lessons.length;
  const prev = subject.lessons[index - 1];
  const next = subject.lessons[index + 1];

  useEffect(() => update((p) => setLast(p, key)), [key, update]);

  const go = (l: LessonInfo) => nav.go(`${course.id}/${subject.id}/${l.id}`);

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
          <div className="space-y-3 max-h-[calc(100vh-10rem)] overflow-y-auto pr-1">
          {groupRuns(subject.lessons).map((run, r) => (
          <div key={r}>
          {run.group && <div className="px-2 pb-1 text-xs font-medium text-text-dim">{tr(run.group, lang)}</div>}
          <ol className="space-y-0.5">
            {run.items.map(({ lesson: l, index: i }) => {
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
          ))}
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-3xl">
        {/* Lesson counter: "Lesson 2/48" over one continuous bar (a segment per lesson vanishes on phones). */}
        <div className="flex items-center gap-3 text-sm text-text-dim">
          <button onClick={() => nav.go(`${course.id}/${subject.id}`)} className="lg:hidden min-w-0 truncate hover:text-accent">
            ← {tr(subject.title, lang)}
          </button>
          <span className="ml-auto lg:ml-0 shrink-0 whitespace-nowrap tabular-nums">
            {tr(UI.lesson, lang)} {index + 1}/{total}
          </span>
        </div>
        <div className="mt-2 h-1 rounded-full bg-border overflow-hidden" aria-hidden>
          <div className="h-full rounded-full" style={{ width: `${((index + 1) / total) * 100}%`, background: subject.color }} />
        </div>

        <motion.header
          key={key}
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mt-4"
        >
          {lesson.group && <div className="text-sm font-medium" style={{ color: subject.color }}>{tr(lesson.group, lang)}</div>}
          <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">{tr(lesson.title, lang)}</h1>
          <p className="mt-2 text-text-dim leading-relaxed"><Inline text={tr(lesson.summary, lang)} /></p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            {lesson.minutes && (
              <span className="rounded-lg border border-border px-2.5 py-0.5 text-text-dim">
                ~{lesson.minutes} {tr(UI.minutes, lang)}
              </span>
            )}
            {lesson.weight && <span className="rounded-lg border border-accent/40 px-2.5 py-0.5 text-accent"><Inline text={tr(lesson.weight, lang)} /></span>}
            {lesson.ref && (
              <span className="rounded-lg border border-border px-2.5 py-0.5 text-text-dim">
                {tr({ th: 'อ้างอิงหัวข้อ', en: 'Follows' }, lang)}: {lesson.ref}
              </span>
            )}
          </div>
        </motion.header>

        <div className="reading mt-8 space-y-6">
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

        {lesson.quiz && lesson.quiz.length > 0 && (
          <QuizCard
            count={lesson.quiz.length}
            best={progress.exams[quizId(subject.id, lesson.id)]}
            color={subject.color}
            onStart={() => nav.go(`${course.id}/${subject.id}/${lesson.id}/quiz`)}
          />
        )}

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
          <div className="flex w-full gap-2 sm:ml-auto sm:w-auto">
            {prev && (
              <button onClick={() => go(prev)} className="min-w-0 flex-1 sm:flex-none rounded-xl border border-border px-4 h-11 text-sm text-text hover:bg-bg-card-hover sm:max-w-[14rem] truncate">
                ← {tr(prev.title, lang)}
              </button>
            )}
            {next ? (
              <button
                onClick={() => {
                  if (!isDone) update((p) => toggleDone(p, key));
                  go(next);
                }}
                className="min-w-0 flex-1 sm:flex-none rounded-xl bg-accent text-white px-4 h-11 text-sm font-medium hover:bg-[#0b4fbf] sm:max-w-[16rem] truncate"
              >
                {tr(UI.next, lang)}: {tr(next.title, lang)} →
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!isDone) update((p) => toggleDone(p, key));
                  nav.go(course.id);
                }}
                className="flex-1 sm:flex-none rounded-xl bg-accent text-white px-4 h-11 text-sm font-medium hover:bg-[#0b4fbf]"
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

function QuizCard({ count, best, color, onStart }: { count: number; best?: { best: number; total: number }; color: string; onStart: () => void }) {
  const { lang } = useLang();
  return (
    <section className="mt-10 rounded-2xl border border-border bg-bg-card p-5 flex flex-wrap items-center gap-4">
      <span className="self-stretch w-1 rounded-full shrink-0" style={{ background: color }} aria-hidden />
      <div className="flex-1 min-w-[12rem]">
        <div className="font-display text-xl font-medium">{tr({ th: `แบบทดสอบท้ายบท (${count} ข้อ)`, en: `Chapter quiz (${count} questions)` }, lang)}</div>
        <p className="text-sm text-text-dim mt-1">
          {best
            ? tr({ th: `คะแนนดีที่สุด ${best.best}/${best.total}`, en: `Best score ${best.best}/${best.total}` }, lang)
            : tr({ th: 'จับเวลาได้ ทำเสร็จแล้วดูเฉลยละเอียดทุกข้อ', en: 'Timed if you like; every answer is explained afterwards.' }, lang)}
        </p>
      </div>
      <button onClick={onStart} className="rounded-xl border border-accent bg-bg-card text-accent px-4 h-11 text-sm font-medium hover:bg-bg-card-hover">
        {tr(best ? { th: 'ทำอีกครั้ง', en: 'Try again' } : { th: 'เริ่มทำแบบทดสอบ', en: 'Start the quiz' }, lang)} →
      </button>
    </section>
  );
}
