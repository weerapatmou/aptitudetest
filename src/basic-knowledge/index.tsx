import clsx from 'clsx';
import { useEffect, useReducer, useState, type ReactNode } from 'react';
import type { Mode } from '@/demo/home/catalog';
import { AppHeader } from '@/shared/AppHeader';
import { ScrollTabs } from '@/shared/layout';
import { COURSES } from './content';
import { CourseHome, SubjectPage } from './CourseHome';
import { ExamPage } from './ExamPage';
import { LangProvider, tr, useLang } from './i18n';
import { LessonPage } from './LessonPage';
import './math.css';
import { quizExam, resolveBk } from './route';
import type { CourseId, Lesson, SubjectEntry } from './types';

export type BkNav = {
  /** Go to a sub path inside Basic Knowledge, e.g. "tang/physics/incline". */
  go: (sub: string) => void;
  /** Go to another part of the site (a practice module). */
  site: (m: Mode) => void;
};

export function BasicKnowledge({ sub, onSub, onNav }: { sub: string; onSub: (s: string) => void; onNav: (m: Mode) => void }) {
  return (
    <LangProvider>
      <BkInner sub={sub} nav={{ go: onSub, site: onNav }} />
    </LangProvider>
  );
}

function BkInner({ sub, nav }: { sub: string; nav: BkNav }) {
  const { lang } = useLang();
  const v = resolveBk(sub);
  const course = v.course.id;
  return (
    <div className="min-h-full bg-bg text-text">
      <AppHeader section="bk" onNav={nav.site} subtitle={lang === 'th' ? 'ข้อเขียนความรู้พื้นฐาน' : 'Written knowledge round'} right={<LangSwitch />}>
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <ScrollTabs
            label="Basic Knowledge"
            current={course}
            onSelect={nav.go}
            tabs={(Object.keys(COURSES) as CourseId[]).map((id) => ({
              id,
              label: id === 'tang' ? 'Basic Knowledge Tang' : 'Basic Knowledge Tutor',
              hint: tr(id === 'tang' ? { th: 'ที่เตรียม + ข้อสอบเก่า', en: 'my prep + past papers' } : { th: 'จากสถาบันติว', en: 'tutoring school pack' }, lang),
            }))}
          />
        </div>
      </AppHeader>
      {v.view === 'course' && <CourseHome course={v.course} nav={nav} />}
      {v.view === 'subject' && <SubjectPage course={v.course} subject={v.subject} nav={nav} />}
      {v.view === 'lesson' && (
        <WithLesson key={`${course}/${v.subject.id}/${v.lesson.id}`} subject={v.subject} id={v.lesson.id} next={v.subject.lessons[v.index + 1]?.id}>
          {(lesson) => <LessonPage course={v.course} subject={v.subject} lesson={lesson} index={v.index} nav={nav} />}
        </WithLesson>
      )}
      {v.view === 'exam' && <ExamPage key={v.exam.id} course={v.course} exam={v.exam} nav={nav} />}
      {v.view === 'quiz' && (
        <WithLesson key={`${course}/${v.subject.id}/${v.lesson.id}/quiz`} subject={v.subject} id={v.lesson.id}>
          {(lesson) => (
            <ExamPage course={v.course} exam={quizExam(v.subject, lesson)} nav={nav} back={{ to: `${course}/${v.subject.id}/${v.lesson.id}`, label: v.lesson.title }} />
          )}
        </WithLesson>
      )}
    </div>
  );
}

/**
 * Renders a full lesson, loading its chapter group first when the subject
 * loads on demand. Then fetches the next lesson's group in the background so
 * "Next" opens at once.
 */
function WithLesson({ subject, id, next, children }: { subject: SubjectEntry; id: string; next?: string; children: (lesson: Lesson) => ReactNode }) {
  const { lang } = useLang();
  const [, refresh] = useReducer((n: number) => n + 1, 0);
  const [failed, setFailed] = useState(false);
  const got = failed ? undefined : subject.lesson(id);
  const ready = got && !(got instanceof Promise) ? got : undefined;

  useEffect(() => {
    if (!(got instanceof Promise)) return;
    let live = true;
    got.then(
      () => live && refresh(),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, [got]);

  useEffect(() => {
    if (!ready || !next) return;
    const after = subject.lesson(next);
    if (after instanceof Promise) after.catch(() => {}); // only a head start; the real open retries
  }, [ready, next, subject]);

  if (ready) return <>{children(ready)}</>;
  return (
    <div className="max-w-6xl mx-auto px-4 md:px-8 py-16 text-center text-text-dim" role="status">
      {failed ? (
        <div className="space-y-3">
          <p>{tr({ th: 'โหลดบทเรียนไม่สำเร็จ ตรวจการเชื่อมต่ออินเทอร์เน็ตแล้วลองอีกครั้ง', en: 'The lesson didn’t load. Check your connection and try again.' }, lang)}</p>
          <button onClick={() => setFailed(false)} className="rounded-lg border border-border bg-bg-card px-4 h-10 text-sm text-text hover:border-accent">
            {tr({ th: 'ลองอีกครั้ง', en: 'Try again' }, lang)}
          </button>
        </div>
      ) : (
        <p>{tr({ th: 'กำลังโหลดบทเรียน…', en: 'Loading the lesson…' }, lang)}</p>
      )}
    </div>
  );
}

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div role="radiogroup" aria-label="ภาษา / Language" className="inline-flex rounded-lg border border-border bg-bg-card p-0.5">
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
