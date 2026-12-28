import clsx from 'clsx';
import type { Mode } from '@/demo/home/catalog';
import { AppHeader } from '@/shared/AppHeader';
import { COURSES } from './content';
import { CourseHome, SubjectPage } from './CourseHome';
import { ExamPage } from './ExamPage';
import { LangProvider, tr, useLang } from './i18n';
import { LessonPage } from './LessonPage';
import { resolveBk } from './route';
import type { CourseId } from './types';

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
        <nav className="max-w-6xl mx-auto px-4 md:px-8 flex gap-1 overflow-x-auto -mb-px" aria-label="Basic Knowledge">
          {(Object.keys(COURSES) as CourseId[]).map((id) => (
            <button
              key={id}
              onClick={() => nav.go(id)}
              aria-current={id === course ? 'page' : undefined}
              className={clsx(
                'shrink-0 px-3 py-2 text-sm border-b-2 transition-colors',
                id === course ? 'border-accent text-text font-medium' : 'border-transparent text-text-dim hover:text-text',
              )}
            >
              {id === 'tang' ? 'Basic Knowledge Tang' : 'Basic Knowledge Tutor'}
              <span className="hidden sm:inline text-text-dim font-normal">
                {' · '}
                {tr(id === 'tang' ? { th: 'ที่เตรียม + ข้อสอบเก่า', en: 'my prep + past papers' } : { th: 'จากสถาบันติว', en: 'tutoring school pack' }, lang)}
              </span>
            </button>
          ))}
        </nav>
      </AppHeader>
      {v.view === 'course' && <CourseHome course={v.course} nav={nav} />}
      {v.view === 'subject' && <SubjectPage course={v.course} subject={v.subject} nav={nav} />}
      {v.view === 'lesson' && <LessonPage key={`${course}/${v.subject.id}/${v.lesson.id}`} course={v.course} subject={v.subject} lesson={v.lesson} index={v.index} nav={nav} />}
      {v.view === 'exam' && <ExamPage key={v.exam.id} course={v.course} exam={v.exam} nav={nav} />}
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
