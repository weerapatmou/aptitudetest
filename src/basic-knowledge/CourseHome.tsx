import clsx from 'clsx';
import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import type { Mode } from '@/demo/home/catalog';
import type { BkNav } from './index';
import { RESEARCHED_AT_BI } from './content/researched';
import { UI, tr, useLang } from './i18n';
import { groupRuns, lessonKey } from './route';
import { useProgress } from './store';
import type { Course, LessonInfo, SubjectEntry } from './types';
import { Inline } from './Rich';

/** Subjects longer than this show their first lessons and a button for the rest. */
const PREVIEW = 6;

/** The lesson to resume: the last one opened in this course, else the first lesson. */
function resumeTarget(course: Course, last?: string): { subject: SubjectEntry; lesson: LessonInfo; resumed: boolean } | undefined {
  if (last) {
    const [c, sid, lid] = last.split('/');
    const subject = c === course.id ? course.subjects.find((s) => s.id === sid) : undefined;
    const lesson = subject?.lessons.find((l) => l.id === lid);
    if (subject && lesson) return { subject, lesson, resumed: true };
  }
  const subject = course.subjects.find((s) => s.lessons.length > 0);
  return subject ? { subject, lesson: subject.lessons[0]!, resumed: false } : undefined;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** The exam blueprint (from the tutor infographic, matching the 2025 recalled paper). */
const BLUEPRINT = [
  { label: 'Math', n: 25, color: '#0d9488' },
  { label: 'Physics', n: 25, color: '#1667d9' },
  { label: 'General / Company', n: 40, color: '#d97706' },
  { label: 'Aptitude', n: 10, color: '#ea580c' },
];

const APTITUDE_LINKS: { mode: Mode; th: string; en: string }[] = [
  { mode: 'pro1-number-series', th: 'อนุกรมตัวเลข (Number series)', en: 'Number series' },
  { mode: 'pro1-series-picture', th: 'อนุกรมภาพ (Picture series)', en: 'Picture series' },
  { mode: 'pro1-cube-3d', th: 'มองลูกบาศก์จากด้าน X/Y (3D view)', en: 'Cube views from X/Y (3D)' },
  { mode: 'pro1-box-folding', th: 'พับกล่อง (Box folding)', en: 'Box folding' },
  { mode: 'dot-walking', th: 'เดินตามจุด / อ่านแผนที่', en: 'Walking the dots / map reading' },
];

export function CourseHome({ course, nav }: { course: Course; nav: BkNav }) {
  const { lang } = useLang();
  const [progress] = useProgress();
  const reduced = useReducedMotion();
  const all = course.subjects.flatMap((s) => s.lessons.map((l) => lessonKey(course.id, s.id, l.id)));
  const doneCount = all.filter((k) => progress.done.includes(k)).length;
  const resume = resumeTarget(course, progress.last);

  return (
    <main className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-10 pb-20 space-y-12">
      <motion.section
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE }}
        className="rounded-2xl bg-bg-card border border-border overflow-hidden grid sm:grid-cols-[1fr_200px]"
      >
        <div className="p-6 md:p-8">
          <div className="text-sm text-accent font-medium">{course.id === 'tang' ? 'Basic Knowledge Tang' : 'Basic Knowledge Tutor'}</div>
          <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight mt-1">
            {course.id === 'tang' ? tr({ th: 'รอบข้อเขียน: เรียนให้เห็นภาพ', en: 'The written round, made visual' }, lang) : tr({ th: 'เนื้อหาจากสถาบันติว', en: 'From the tutoring school pack' }, lang)}
          </h1>
          <p className="text-text-dim mt-2 max-w-2xl leading-relaxed">{tr(course.blurb, lang)}</p>
          {course.id === 'tang' && (
            <div className="mt-6">
              <div className="flex h-3 rounded-full overflow-hidden max-w-xl" role="img" aria-label="Math 25, Physics 25, General 40, Aptitude 10">
                {BLUEPRINT.map((b) => (
                  <span key={b.label} style={{ width: `${b.n}%`, background: b.color }} />
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-dim">
                {BLUEPRINT.map((b) => (
                  <span key={b.label} className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ background: b.color }} />
                    {b.label} <span className="tabular-nums text-text">{b.n}</span>
                  </span>
                ))}
                <span>· 150 {tr(UI.minutes, lang)}</span>
                <span>· {tr({ th: 'คาดว่าผ่านที่ราว 60 ข้อ', en: 'pass mark around 60 correct' }, lang)}</span>
              </div>
            </div>
          )}
          <p className="mt-4 w-fit rounded-lg border border-dashed border-accent-warm/50 px-3 py-1.5 text-xs text-accent-warm">
            {tr({ th: 'ข่าวรอบตัวและข้อมูลการบินไทย ค้นล่าสุดเมื่อ', en: 'Current affairs and THAI facts last researched' }, lang)}{' '}
            <span className="font-medium tabular-nums">{tr(RESEARCHED_AT_BI, lang)}</span>
          </p>
          <div className="mt-6 text-sm text-text-dim">
            {tr({ th: 'เรียนแล้ว', en: 'Done' }, lang)} <span className="tabular-nums text-text font-medium">{doneCount}</span> / {all.length} {tr(UI.lessons, lang)}
            <div className="mt-2 h-1 max-w-xs rounded-full bg-border overflow-hidden">
              <div className="h-full bg-accent rounded-full" style={{ width: `${all.length ? (doneCount / all.length) * 100 : 0}%` }} />
            </div>
          </div>
          {resume && (
            <button
              onClick={() => nav.go(`${course.id}/${resume.subject.id}/${resume.lesson.id}`)}
              className="mt-5 max-w-full truncate rounded-xl bg-accent text-white px-5 h-11 text-sm font-medium hover:bg-[#0b4fbf]"
            >
              {resume.resumed ? tr({ th: 'เรียนต่อ', en: 'Continue' }, lang) : tr({ th: 'เริ่มบทแรก', en: 'Start lesson 1' }, lang)}: {tr(resume.lesson.title, lang)} →
            </button>
          )}
        </div>
        <div className="hidden sm:flex items-end justify-center bg-bg-card-hover border-l border-border">
          <Mascot pose="hello" size={168} className="-mb-1" />
        </div>
      </motion.section>

      <section className="space-y-6">
        {course.subjects.map((s) => (
          <SubjectBlock key={s.id} course={course} subject={s} nav={nav} done={progress.done} />
        ))}
      </section>

      {course.id === 'tang' && (
        <section className="space-y-3">
          <SectionHead title={tr({ th: 'Aptitude 10 ข้อ', en: 'Aptitude (10 questions)' }, lang)} meta={tr({ th: 'ฝึกในส่วน Aptitude Test ของเว็บ', en: 'Practise in the Aptitude Test part of the site' }, lang)} />
          <p className="text-sm text-text-dim max-w-2xl">
            {tr(
              {
                th: 'ปี 2025 มีอนุกรมตัวเลข 2 ข้อ อนุกรมภาพ 3 ข้อ มองลูกบาศก์จากด้าน X/Y 2 ข้อ และพับกล่อง 3 ข้อ ส่วน GK ท้ายชุดมีโจทย์อ่านแผนที่เดินตามทิศ',
                en: 'In 2025: 2 number series, 3 picture series, 2 cube views from X/Y and 3 box folding. The end of the GK part also had map-reading questions.',
              },
              lang,
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {APTITUDE_LINKS.map((a) => (
              <button key={a.mode} onClick={() => nav.site(a.mode)} className="rounded-xl border border-border bg-bg-card px-3 h-10 text-sm hover:border-accent">
                {lang === 'th' ? a.th : a.en} →
              </button>
            ))}
          </div>
        </section>
      )}

      {course.exams.length > 0 && (
        <section className="space-y-3">
          <SectionHead title={tr(UI.pastExams, lang)} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {course.exams.map((e) => {
              const n = e.sections.reduce((a, s) => a + s.questions.length, 0);
              const sc = progress.exams[e.id];
              return (
                <button
                  key={e.id}
                  onClick={() => nav.go(`${course.id}/exam/${e.id}`)}
                  className="text-left rounded-2xl bg-bg-card border border-border p-5 hover:border-border-strong card-focus-ring flex flex-col gap-2"
                >
                  <div className="font-display text-lg font-medium">{tr(e.title, lang)}</div>
                  <p className="text-sm text-text-dim leading-relaxed line-clamp-3">{tr(e.blurb, lang)}</p>
                  <div className="mt-auto flex items-center gap-3 text-xs text-text-dim tabular-nums">
                    <span>
                      {n} {tr({ th: 'ข้อ', en: 'questions' }, lang)}
                    </span>
                    <span>
                      {e.minutes} {tr(UI.minutes, lang)}
                    </span>
                    {sc && (
                      <span className="ml-auto text-text">
                        {tr({ th: 'ดีสุด', en: 'best' }, lang)} {sc.best}/{sc.total}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      <footer className="text-center text-xs text-text-dim">
        {tr(
          {
            th: 'เนื้อหาและโจทย์ทั้งหมดเขียนใหม่สำหรับเว็บนี้ ไม่ใช่ข้อสอบทางการ · ความคืบหน้าเก็บในเบราว์เซอร์นี้เท่านั้น',
            en: 'All lessons and questions are written for this site; none are official. Progress stays in this browser.',
          },
          lang,
        )}
      </footer>
    </main>
  );
}

function SectionHead({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-border pb-2">
      <h2 className="font-display text-2xl font-medium">{title}</h2>
      {meta && <span className="text-sm text-text-dim">{meta}</span>}
    </div>
  );
}

function SubjectBlock({ course, subject, nav, done }: { course: Course; subject: SubjectEntry; nav: BkNav; done: string[] }) {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  if (subject.lessons.length === 0) return null;
  const keys = subject.lessons.map((l) => lessonKey(course.id, subject.id, l.id));
  const next = subject.lessons.find((_, i) => !done.includes(keys[i]!)) ?? subject.lessons[0]!;
  const n = keys.filter((k) => done.includes(k)).length;
  const long = subject.lessons.length > PREVIEW + 2;
  const runs = groupRuns(subject.lessons)
    .map((run) => ({ ...run, items: long && !open ? run.items.filter((it) => it.index < PREVIEW) : run.items }))
    .filter((run) => run.items.length > 0);
  return (
    <div className="rounded-2xl bg-bg-card border border-border p-5 md:p-6">
      <div className="flex flex-wrap items-start gap-3">
        <span className="self-stretch w-1 rounded-full shrink-0" style={{ background: subject.color }} aria-hidden />
        <div className="min-w-[15rem] flex-1">
          <button onClick={() => nav.go(`${course.id}/${subject.id}`)} className="font-display text-2xl font-medium text-left hover:text-accent">
            {tr(subject.title, lang)}
          </button>
          <p className="text-sm text-text-dim mt-1 max-w-2xl"><Inline text={tr(subject.blurb, lang)} /></p>
        </div>
        <button
          onClick={() => nav.go(`${course.id}/${subject.id}/${next.id}`)}
          className="shrink-0 rounded-xl border border-accent bg-bg-card text-accent px-4 h-10 text-sm font-medium hover:bg-bg-card-hover"
        >
          {n === 0 ? tr({ th: 'เริ่มเรียน', en: 'Start' }, lang) : n === keys.length ? tr({ th: 'ทบทวน', en: 'Review' }, lang) : tr({ th: 'เรียนต่อ', en: 'Continue' }, lang)} →
        </button>
      </div>
      {runs.map((run, r) => (
      <div key={r} className="mt-4">
      {run.group && <div className="px-2.5 pb-1 text-xs font-medium text-text-dim">{tr(run.group, lang)}</div>}
      <ol className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
        {run.items.map(({ lesson: l, index: i }) => {
          const isDone = done.includes(keys[i]!);
          return (
            <li key={l.id}>
              <button
                onClick={() => nav.go(`${course.id}/${subject.id}/${l.id}`)}
                className="w-full flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-bg-card-hover"
              >
                <span
                  className={clsx('w-6 h-6 shrink-0 rounded-full text-[11px] flex items-center justify-center tabular-nums border', isDone ? 'text-white border-transparent' : 'border-border-strong text-text-dim')}
                  style={isDone ? { background: subject.color } : undefined}
                >
                  {isDone ? '✓' : i + 1}
                </span>
                <span className="text-text leading-snug">{tr(l.title, lang)}</span>
              </button>
            </li>
          );
        })}
      </ol>
      </div>
      ))}
      {long && (
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-3 ml-2.5 text-sm font-medium text-accent hover:underline"
        >
          {open
            ? tr({ th: 'ย่อรายการ', en: 'Show fewer' }, lang)
            : tr({ th: `ดูทั้งหมด ${subject.lessons.length} บท`, en: `Show all ${subject.lessons.length} lessons` }, lang)}
        </button>
      )}
    </div>
  );
}

export function SubjectPage({ course, subject, nav }: { course: Course; subject: SubjectEntry; nav: BkNav }) {
  const { lang } = useLang();
  const [progress] = useProgress();
  return (
    <main className="max-w-4xl mx-auto px-4 md:px-8 pt-8 pb-20 space-y-6">
      <button onClick={() => nav.go(course.id)} className="text-sm text-text-dim hover:text-accent">
        ← {tr(UI.backToCourse, lang)}
      </button>
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-medium">{tr(subject.title, lang)}</h1>
        <p className="mt-2 text-text-dim max-w-2xl"><Inline text={tr(subject.blurb, lang)} /></p>
      </div>
      {groupRuns(subject.lessons).map((run, r) => (
      <section key={r} className="space-y-3">
      {run.group && <h2 className="font-display text-xl font-medium pt-2">{tr(run.group, lang)}</h2>}
      <ol className="space-y-3">
        {run.items.map(({ lesson: l, index: i }) => {
          const isDone = progress.done.includes(lessonKey(course.id, subject.id, l.id));
          return (
            <li key={l.id}>
              <button
                onClick={() => nav.go(`${course.id}/${subject.id}/${l.id}`)}
                className="w-full text-left rounded-2xl bg-bg-card border border-border p-4 md:p-5 hover:border-border-strong flex gap-4 card-focus-ring"
              >
                <span className="font-display text-2xl tabular-nums w-8 shrink-0" style={{ color: subject.color }}>
                  {i + 1}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-text text-lg">{tr(l.title, lang)}</span>
                    {isDone && <span className="text-xs text-correct">✓ {tr(UI.done, lang)}</span>}
                  </span>
                  <span className="block text-sm text-text-dim mt-1 leading-relaxed"><Inline text={tr(l.summary, lang)} /></span>
                  <span className="mt-2 flex gap-3 text-xs text-text-dim">
                    {l.minutes && (
                      <span>
                        ~{l.minutes} {tr(UI.minutes, lang)}
                      </span>
                    )}
                    {l.weight && <span><Inline text={tr(l.weight, lang)} /></span>}
                    {l.ref && <span>{l.ref}</span>}
                    {l.quizCount ? <span>{tr({ th: `แบบทดสอบ ${l.quizCount} ข้อ`, en: `${l.quizCount}-question quiz` }, lang)}</span> : null}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      </section>
      ))}
    </main>
  );
}
