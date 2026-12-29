import clsx from 'clsx';
import type { ReactNode } from 'react';
import { AppHeader } from '@/shared/AppHeader';
import { NextStep, ScrollTabs } from '@/shared/layout';
import type { Mode } from '@/demo/home/catalog';
import type { CompetencyId } from './types';
import { COMPETENCY_BY_ID } from './data/competencies';

export type Nav = (m: Mode) => void;

/** Interview pages in the order you prepare: understand, then write, then practise out loud. */
export const TABS: { id: Mode; label: string; text: string }[] = [
  { id: 'interview-prep', label: 'แผนเตรียมตัว', text: 'ภาพรวมทุกรอบ และแผนรายสัปดาห์ให้ติ๊กตาม' },
  { id: 'interview-guide', label: 'คู่มือ: เขาวัดอะไร', text: 'แต่ละรอบเขาดูอะไร และคำตอบแบบไหนผ่าน' },
  { id: 'interview', label: 'คลังคำถาม', text: 'คำถามที่ผู้สอบเจอจริง เขียนคำตอบของคุณเก็บไว้ทีละข้อ' },
  { id: 'interview-form', label: 'ฟอร์ม Pro 2', text: 'กรอกฟอร์มประวัติ แล้วให้ระบบซักต่อแบบนักจิต' },
  { id: 'interview-mock', label: 'จำลองสัมภาษณ์', text: 'ฟังคำถามเป็นเสียง ตอบออกเสียง และอัดเสียงไว้ฟังย้อน' },
  { id: 'captain-drill', label: 'Drill กัปตัน', text: 'คูณเลข ย้อนเวลา สะกดย้อนหลัง จำตาราง หันทิศ บรรยายภาพ' },
  { id: 'interview-tech', label: 'Technical Q&A', text: 'การ์ดความรู้การบินแบบพลิกทวน' },
  { id: 'interview-avmed', label: 'เวชศาสตร์การบิน', text: 'ความรู้และการเตรียมตัวก่อนตรวจร่างกาย' },
];

export function InterviewShell({
  current,
  title,
  onNav,
  children,
  wide = false,
  next = true,
}: {
  current: Mode;
  title: string;
  /** Kept for callers; the logo in the header goes home. */
  onHome: () => void;
  onNav: Nav;
  children: ReactNode;
  wide?: boolean;
  /** Show the "next step" card for the following tab at the bottom. */
  next?: boolean;
}) {
  const at = TABS.findIndex((t) => t.id === current);
  const following = at >= 0 ? TABS[at + 1] : undefined;
  return (
    <div className="min-h-full bg-bg text-text">
      <AppHeader section="interview" onNav={onNav} subtitle={title}>
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <ScrollTabs tabs={TABS} current={current} onSelect={onNav} label="เตรียมสัมภาษณ์" />
        </div>
      </AppHeader>
      <main className={clsx('mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-20', wide ? 'max-w-6xl' : 'max-w-3xl')}>
        {children}
        {next && following && (
          <div className={clsx('mt-16', wide && 'max-w-[46rem]')}>
            <NextStep
              kicker={`ขั้นต่อไป · ${at + 2}/${TABS.length}`}
              title={following.label}
              text={following.text}
              onClick={() => onNav(following.id)}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-2xl bg-bg-card border border-border p-5 md:p-6', className)}>{children}</div>;
}

export function Section({ title, kicker, children, id }: { title: string; kicker?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section className="space-y-4" id={id}>
      <div>
        <h2 className="font-display text-2xl font-medium text-text">{title}</h2>
        {kicker && <p className="text-sm text-text-dim mt-1">{kicker}</p>}
      </div>
      {children}
    </section>
  );
}

export function Chip({ children, tone = 'plain', title }: { children: ReactNode; tone?: 'plain' | 'accent' | 'warm'; title?: string }) {
  return (
    <span
      title={title}
      className={clsx(
        'inline-flex items-center rounded-full border px-2 py-px text-[11px] leading-5 whitespace-nowrap',
        tone === 'accent' && 'border-accent/40 text-accent',
        tone === 'warm' && 'border-accent-warm/40 text-accent-warm',
        tone === 'plain' && 'border-border text-text-dim',
      )}
    >
      {children}
    </span>
  );
}

export function CompetencyChips({ ids }: { ids: CompetencyId[] }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {ids.map((id) => (
        <Chip key={id} tone="accent" title={COMPETENCY_BY_ID[id].looksFor}>
          {COMPETENCY_BY_ID[id].name}
        </Chip>
      ))}
    </span>
  );
}

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform] disabled:opacity-50 disabled:pointer-events-none';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-border-strong text-text px-4 h-10 text-sm font-medium hover:bg-bg-card-hover transition-colors disabled:opacity-50 disabled:pointer-events-none';
export const btnSmall =
  'inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-text-dim hover:text-text hover:bg-bg-card-hover transition-colors';

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-xl border border-border bg-bg-card p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={clsx(
            'rounded-[10px] px-3 py-1.5 text-sm transition-colors',
            o.value === value ? 'bg-accent text-white font-medium' : 'text-text-dim hover:text-text',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
