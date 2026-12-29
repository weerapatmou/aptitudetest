import clsx from 'clsx';
import { useState } from 'react';
import { InPageLink } from '@/shared/inPage';
import { PageTitle } from '@/shared/layout';
import { DOCUMENTS, OUTFIT, ROADMAP, SELECTION_STAGES, type CheckItem, type PrepTask } from './data/prep';
import { CHECK_BEFORE_EXAM } from './data/tgFacts';
import { setGuideTarget, usePrepChecks } from './store';
import { InterviewShell, Card, Chip, Section, btnSecondary, type Nav } from './ui';

// The Interview landing page: the whole selection process, a phased prep
// roadmap and checklists. Checked items stay in this browser.

/** Rounds that have a chapter in the guide. */
const GUIDE_CHAPTERS = new Set(['pro2', 'pro3', 'captain']);

const JUMPS = [
  { id: 'stages', label: 'ขั้นตอนคัดเลือก' },
  { id: 'roadmap', label: 'แผนรายช่วง' },
  { id: 'checklists', label: 'เอกสารและการแต่งกาย' },
  { id: 'check', label: 'เช็กก่อนสอบ' },
];

export function InterviewPrep({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [checked, setChecked] = usePrepChecks();
  const [phase, setPhase] = useState(ROADMAP[0]!.id);
  const isOn = (id: string) => checked.includes(id);
  const toggle = (id: string) => setChecked((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const allTasks = ROADMAP.flatMap((p) => p.tasks.map((t) => ({ ...t, phase: p.label })));
  const doneTasks = allTasks.filter((t) => isOn(t.id)).length;
  const next = allTasks.filter((t) => !isOn(t.id)).slice(0, 3);
  const current = ROADMAP.find((p) => p.id === phase)!;

  return (
    <InterviewShell current="interview-prep" title="แผนเตรียมตัว" onHome={onHome} onNav={onNav} wide>
      <div className="space-y-12">
        <PageTitle
          title="แผนเตรียมสอบนักบินฝึกหัดการบินไทย"
          lead="ภาพรวมทุกรอบตั้งแต่ข้อเขียนจนตรวจร่างกาย แต่ละรอบวัดอะไร และควรเตรียมอย่างไร พร้อมแผนรายสัปดาห์ให้ติ๊กตามได้ (บันทึกในเบราว์เซอร์นี้เท่านั้น)"
          meta={
            <>
              ทำแล้ว <span className="tabular-nums text-text font-medium">{doneTasks}</span>/{allTasks.length} งาน
            </>
          }
          mascot="hello"
        />

        <nav aria-label="ไปยังส่วน" className="flex flex-wrap gap-2 -mt-4">
          {JUMPS.map((j) => (
            <InPageLink
              key={j.id}
              to={j.id}
              className="rounded-full border border-border bg-bg-card px-3 py-1.5 text-sm text-text-dim hover:text-text hover:border-border-strong"
            >
              {j.label}
            </InPageLink>
          ))}
        </nav>

        {/* Next things to do */}
        <Card className="space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-xl font-medium">3 อย่างที่ควรทำต่อ</h2>
            <span className="text-xs text-text-dim">จากรายการที่ยังไม่ติ๊ก เรียงตามลำดับเวลา</span>
          </div>
          {next.length === 0 ? (
            <p className="text-sm text-text-dim">ครบทุกข้อแล้ว ขอให้โชคดีในวันสอบ</p>
          ) : (
            <ol className="space-y-2">
              {next.map((t, i) => (
                <li key={t.id} className="flex items-start gap-3">
                  <span className="w-6 h-6 shrink-0 rounded-full bg-accent text-white text-xs flex items-center justify-center tabular-nums mt-0.5">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-text">{t.text}</div>
                    <div className="text-xs text-text-dim">{t.phase}</div>
                  </div>
                  {t.mode && (
                    <button className="shrink-0 text-sm text-accent hover:underline" onClick={() => onNav(t.mode!)}>
                      ไปฝึก →
                    </button>
                  )}
                  <button className="shrink-0 text-sm text-text-dim hover:text-text" onClick={() => toggle(t.id)}>
                    ทำแล้ว
                  </button>
                </li>
              ))}
            </ol>
          )}
        </Card>

        {/* Selection timeline */}
        <Section id="stages" title="ขั้นตอนคัดเลือก" kicker="ลำดับ จำนวนข้อ และเวลาเปลี่ยนได้ทุกปี ตรวจกับประกาศรับสมัครปีของคุณเสมอ">
          <ol className="relative space-y-4">
            <span className="absolute left-[15px] top-2 bottom-2 w-px bg-border-strong" aria-hidden />
            {SELECTION_STAGES.map((s, i) => (
              <li key={s.id} className="relative pl-12">
                <span className="absolute left-0 top-4 w-8 h-8 rounded-full bg-bg-card border-2 border-accent text-accent text-sm font-medium flex items-center justify-center tabular-nums">
                  {i + 1}
                </span>
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display text-xl font-medium">{s.name}</h3>
                    <span className="text-sm text-text-dim">{s.en}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {s.format.map((f) => (
                      <Chip key={f}>{f}</Chip>
                    ))}
                  </div>
                  <p className="text-sm text-text leading-relaxed">
                    <span className="font-medium">วัดอะไร: </span>
                    {s.tests}
                  </p>
                  <div>
                    <div className="text-sm font-medium">เตรียมอย่างไร</div>
                    <ul className="mt-1 space-y-1 text-sm text-text-dim list-disc pl-5">
                      {s.prep.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {s.tool && (
                      <button className={btnSecondary} onClick={() => onNav(s.tool!.mode)}>
                        {s.tool.label} →
                      </button>
                    )}
                    {GUIDE_CHAPTERS.has(s.id) && (
                      <button
                        className="text-sm text-accent hover:underline underline-offset-4"
                        onClick={() => {
                          setGuideTarget(s.id);
                          onNav('interview-guide');
                        }}
                      >
                        อ่านในคู่มือ: เขาดูอะไร →
                      </button>
                    )}
                    <span className="text-xs text-text-dim">ที่มา: {s.source}</span>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </Section>

        {/* Roadmap */}
        <Section id="roadmap" title="แผนเตรียมตัวรายช่วง" kicker="ติ๊กเมื่อทำเสร็จ ระบบจะดึงงานที่ยังไม่ทำขึ้นไปไว้ด้านบน">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2" role="tablist" aria-label="ช่วงเวลา">
            {ROADMAP.map((p) => {
              const n = p.tasks.filter((t) => isOn(t.id)).length;
              const active = p.id === phase;
              return (
                <button
                  key={p.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPhase(p.id)}
                  className={clsx(
                    'rounded-xl border px-3 py-2 text-left transition-colors',
                    active ? 'border-accent bg-bg-card' : 'border-border bg-bg-card/60 hover:border-border-strong',
                  )}
                >
                  <div className={clsx('text-sm', active ? 'font-medium text-text' : 'text-text')}>{p.label}</div>
                  <div className="text-xs text-text-dim">{p.when}</div>
                  <div className="mt-2 h-1 rounded-full bg-border overflow-hidden">
                    <div className="h-full bg-accent rounded-full" style={{ width: `${(n / p.tasks.length) * 100}%` }} />
                  </div>
                  <div className="mt-1 text-[11px] text-text-dim tabular-nums">
                    {n}/{p.tasks.length}
                  </div>
                </button>
              );
            })}
          </div>
          <Card className="!p-3 sm:!p-4">
            <TaskList tasks={current.tasks} isOn={isOn} toggle={toggle} onNav={onNav} />
          </Card>
        </Section>

        {/* Checklists */}
        <Section id="checklists" title="เอกสารและการแต่งกาย" kicker="ตรวจรายการเอกสารจริงกับประกาศรับสมัครปีนั้น">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="space-y-2">
              <h3 className="font-medium">เอกสาร</h3>
              <CheckList items={DOCUMENTS} isOn={isOn} toggle={toggle} />
            </Card>
            <Card className="space-y-2">
              <h3 className="font-medium">การแต่งกาย</h3>
              <CheckList items={OUTFIT} isOn={isOn} toggle={toggle} />
            </Card>
          </div>
        </Section>

        <Section id="check" title="ข้อมูลที่ต้องเช็กล่าสุดก่อนสอบ" kicker="เปลี่ยนบ่อย จึงไม่ใส่ตัวเลขไว้ในเว็บ">
          <Card>
            <ul className="space-y-1.5 text-sm list-disc pl-5">
              {CHECK_BEFORE_EXAM.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </Card>
        </Section>
      </div>
    </InterviewShell>
  );
}

function TaskList({ tasks, isOn, toggle, onNav }: { tasks: PrepTask[]; isOn: (id: string) => boolean; toggle: (id: string) => void; onNav: Nav }) {
  return (
    <ul className="divide-y divide-border">
      {tasks.map((t) => (
        <li key={t.id} className="flex items-start gap-3 py-2.5">
          <input
            id={`task-${t.id}`}
            type="checkbox"
            checked={isOn(t.id)}
            onChange={() => toggle(t.id)}
            className="mt-1 w-4 h-4 accent-[var(--accent)] shrink-0"
          />
          <label htmlFor={`task-${t.id}`} className="flex-1 min-w-0 cursor-pointer">
            <span className={clsx('block', isOn(t.id) ? 'text-text-dim line-through' : 'text-text')}>{t.text}</span>
            {t.detail && <span className="block text-xs text-text-dim mt-0.5">{t.detail}</span>}
          </label>
          {t.mode && (
            <button className="shrink-0 text-sm text-accent hover:underline" onClick={() => onNav(t.mode!)}>
              ไปฝึก →
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

function CheckList({ items, isOn, toggle }: { items: CheckItem[]; isOn: (id: string) => boolean; toggle: (id: string) => void }) {
  return (
    <ul className="space-y-1.5">
      {items.map((it) => (
        <li key={it.id}>
          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input type="checkbox" checked={isOn(it.id)} onChange={() => toggle(it.id)} className="mt-0.5 w-4 h-4 accent-[var(--accent)] shrink-0" />
            <span>
              <span className={isOn(it.id) ? 'text-text-dim line-through' : 'text-text'}>{it.text}</span>
              {it.detail && <span className="block text-xs text-text-dim">{it.detail}</span>}
            </span>
          </label>
        </li>
      ))}
    </ul>
  );
}
