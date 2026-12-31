import { useMemo, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import { AppHeader } from '@/shared/AppHeader';
import { Mascot } from '@/shared/brand/Mascot';
import { ALL_TESTS, CATEGORIES, INTERVIEW_CATEGORY_ID, TEST_IDS, type CategoryDef, type Mode, type TestDef, type TestId } from './catalog';
import { badges, dayKey, lastDays, type Badge, type Score } from './progress';
import { loadHome, setGoal } from './store';
import { useProgressData } from '../progress/useProgressData';
import { useAccount } from '@/shared/sync/account';
import { StatusChip } from '../progress/charts';
import type { Status } from '@/shared/progress/analytics';
import { domainDef } from '@/shared/progress/domains';

const GOAL_PRESETS = [10, 20, 30, 50, 100];
const TH_DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const EASE = [0.22, 1, 0.36, 1] as const;

/** The aptitude tests: everything except the interview category, which has its own part. */
const APTITUDE_CATEGORIES = CATEGORIES.filter((c) => c.id !== INTERVIEW_CATEGORY_ID);
const APTITUDE_IDS = new Set(APTITUDE_CATEGORIES.flatMap((c) => c.tests.map((t) => t.id)));
const APTITUDE_COUNT = APTITUDE_IDS.size;

const pct = (s: Score | undefined) => (s && s.total > 0 ? Math.round((s.correct / s.total) * 100) : null);

export function HomePage({
  onSelect,
  onOpenSiap,
  onOpenPage,
}: {
  onSelect: (id: TestId) => void;
  onOpenSiap?: () => void;
  /** Opens a page such as the interview tools. */
  onOpenPage?: (m: Mode) => void;
}) {
  const [snap] = useState(() => loadHome(TEST_IDS));
  const [goal, setGoalState] = useState(snap.goal);
  const [filter, setFilter] = useState<string>('all');
  const reduced = useReducedMotion();
  const { analysis } = useProgressData();
  const signedIn = useAccount() !== null;

  const now = new Date();
  const today = dayKey(now);
  const dateLabel = now.toLocaleDateString('th-TH', { weekday: 'long', day: 'numeric', month: 'long' });
  const week = lastDays(snap.days, today, 7);
  const accuracy = pct(snap.totals);
  const goalPct = Math.min(100, Math.round((snap.todayCount / goal) * 100));
  const goalDone = goalPct >= 100;
  // Count only the aptitude tests, the same set the hero names (the captain
  // drill lives in Interview).
  const triedCount = [...snap.visited].filter((id) => APTITUDE_IDS.has(id)).length;
  const earned = badges({
    bestStreak: snap.bestStreak,
    totals: snap.totals,
    visitedCount: triedCount,
    moduleCount: APTITUDE_COUNT,
  });
  const earnedCount = earned.filter((b) => b.earned).length;

  // One line under the progress button: which abilities need work right now.
  const progressHint = useMemo(() => {
    const focus = analysis.domains
      .filter((d) => d.status === 'focus' || d.status === 'improving')
      .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
    if (focus.length) return `ควรเน้น: ${focus.slice(0, 2).map((d) => domainDef(d.domain).thai).join(' · ')}`;
    if (analysis.domains.some((d) => d.status !== 'nodata')) return 'ทุกด้านที่วัดแล้วถึงเป้า · ดูว่าอะไรควรทบทวน';
    return 'ด้านไหนควรฝึกเพิ่ม ด้านไหนรักษาระดับ';
  }, [analysis]);

  const lastTest = snap.last ? ALL_TESTS.find((t) => t.id === snap.last) : undefined;
  const recommendation = useMemo(() => {
    // Once rounds are logged, the progress page's first pick leads.
    const top = analysis.recommendations[0];
    const topTest = top && ALL_TESTS.find((t) => t.id === top.test);
    if (top && topTest) return { test: topTest, reason: top.reason };
    // The archive ("· ชุดเดิม") is kept for practice but never recommended.
    const active = ALL_TESTS.filter((t) => !t.category.collapsible && t.category.id !== INTERVIEW_CATEGORY_ID);
    const fresh = active.find((t) => !snap.visited.has(t.id));
    const scored = active.map((t) => ({ t, p: pct(snap.scores[t.id]) }))
      .filter((x): x is { t: (typeof active)[number]; p: number } => x.p !== null && (snap.scores[x.t.id]?.total ?? 0) >= 5)
      .sort((a, b) => a.p - b.p);
    const weak = scored[0];
    if (weak && weak.p < 75) return { test: weak.t, reason: `แม่นยำ ${weak.p}%` };
    if (fresh) return { test: fresh, reason: 'ยังไม่เคยลอง' };
    if (weak) return { test: weak.t, reason: `แม่นยำ ${weak.p}%` };
    return { test: active[0]!, reason: 'เริ่มจากตรงนี้' };
  }, [snap, analysis]);

  const cycleGoal = () => {
    const i = GOAL_PRESETS.indexOf(goal);
    const next = GOAL_PRESETS[(i + 1) % GOAL_PRESETS.length]!;
    setGoalState(next);
    setGoal(next);
  };

  const shown = filter === 'all' ? APTITUDE_CATEGORIES : APTITUDE_CATEGORIES.filter((c) => c.id === filter);

  return (
    <div className="min-h-full bg-bg">
      <AppHeader
        section="aptitude"
        onNav={(m) => onOpenPage?.(m)}
        right={
          <>
            <span title="วันที่ฝึกต่อเนื่อง" className="inline-flex items-center gap-1.5">
              <FlameIcon className={clsx('w-4 h-4', snap.streak > 0 ? 'text-accent-warm' : 'text-text-dim/50')} />
              <span className="tabular-nums text-text font-medium">{snap.streak}</span>
              <span className="hidden lg:inline">วันติดต่อกัน</span>
            </span>
            <span className="w-px h-4 bg-border" aria-hidden />
            <span title="เป้าหมายวันนี้" className="inline-flex items-center gap-1.5">
              <span className="tabular-nums text-text font-medium">
                {snap.todayCount}/{goal}
              </span>
              <span className="hidden lg:inline">ข้อวันนี้</span>
            </span>
          </>
        }
      />

      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-8 md:pt-12 pb-16 space-y-12">
        {/* ── Today ─────────────────────────────────────────────────────── */}
        <motion.section
          initial={reduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6"
        >
          {/* Briefing card: plan on the left, Captain Hoot on the right */}
          <div className="lg:col-span-2 rounded-2xl bg-bg-card border border-border overflow-hidden grid grid-cols-1 sm:grid-cols-[1fr_220px]">
            <div className="p-6 md:p-8 flex flex-col">
              <div className="text-sm text-text-dim">{dateLabel}</div>
              <h1 className="font-display text-3xl md:text-4xl font-medium text-text mt-1 leading-tight">แผนฝึกวันนี้</h1>
              <p className="text-text-dim mt-2 max-w-md leading-relaxed">
                {APTITUDE_COUNT} แบบทดสอบ ทั้งมิติสัมพันธ์ ตัวเลข และ multitask สุ่มโจทย์ใหม่ทุกครั้ง จับเวลา และตรวจทันที
              </p>
              <p className="text-sm text-text-dim mt-2 max-w-md leading-relaxed">
                คู่มือรับสมัครนักบินของการบินไทยระบุว่าข้อสอบจริงไม่ออกซ้ำแบบเดิม ฝึกให้คุ้นกับรูปแบบ ไม่ใช่จำโจทย์
              </p>
              {onOpenSiap && (
                <button
                  onClick={onOpenSiap}
                  className="mt-4 self-start inline-flex items-center gap-2 rounded-lg border border-border-strong h-9 px-3 text-sm font-medium text-text hover:bg-bg-card-hover active:scale-[0.98] transition-[background-color,transform] card-focus-ring"
                >
                  <BookIcon className="w-4 h-4 text-accent" />
                  SIAP คือใคร สอบอะไรบ้าง
                </button>
              )}

              <div className="mt-8 max-w-md">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="text-text">
                    {goalDone ? 'ถึงเป้าวันนี้แล้ว' : 'ทำแล้ว'}{' '}
                    <span className="tabular-nums font-medium">{snap.todayCount}</span> /{' '}
                    <button
                      onClick={cycleGoal}
                      title="กดเพื่อเปลี่ยนเป้าหมาย"
                      className="tabular-nums font-medium underline decoration-dotted decoration-text-dim underline-offset-4 hover:text-accent transition-colors"
                    >
                      {goal}
                    </button>{' '}
                    ข้อ
                  </span>
                  <span className="text-text-dim tabular-nums">{goalPct}%</span>
                </div>
                <RouteLine value={goalPct} className="mt-3" />
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {lastTest && (
                  <button
                    onClick={() => onSelect(lastTest.id)}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent text-white px-5 h-11 font-medium hover:bg-[#0b4fbf] active:scale-[0.98] transition-[background-color,transform]"
                  >
                    ฝึกต่อ: {lastTest.thai}
                    <ArrowIcon className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() => onSelect(recommendation.test.id)}
                  className={clsx(
                    'inline-flex items-center gap-2 rounded-xl px-5 h-11 font-medium active:scale-[0.98] transition-[background-color,border-color,transform]',
                    lastTest
                      ? 'border border-border-strong text-text hover:bg-bg-card-hover'
                      : 'bg-accent text-white hover:bg-[#0b4fbf]',
                  )}
                >
                  แนะนำ: {recommendation.test.thai}
                  <span className={clsx('text-sm font-normal', lastTest ? 'text-text-dim' : 'text-white/80')}>
                    · {recommendation.reason}
                  </span>
                </button>
              </div>
            </div>

            {/* The one bright moment */}
            <div className="relative flex h-44 sm:h-auto items-end justify-center bg-bg-card-hover border-t sm:border-t-0 sm:border-l border-border">
              <svg className="absolute inset-x-0 top-10 w-full" height="40" viewBox="0 0 220 40" fill="none" aria-hidden="true">
                <path d="M-4 34 C 60 30, 120 6, 228 8" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="2 6" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-x-0 bottom-0 h-12 sm:h-16 bg-bg-card border-t border-border" aria-hidden />
              <span className="relative -mb-1 sm:hidden">
                <Mascot pose={goalDone ? 'cheer' : 'hello'} size={136} />
              </span>
              <span className="relative -mb-1 hidden sm:block">
                <Mascot pose={goalDone ? 'cheer' : 'hello'} size={176} />
              </span>
            </div>
          </div>

          {/* Logbook */}
          <div className="rounded-2xl bg-bg-card border border-border p-6 flex flex-col gap-6">
            <div>
              <div className="text-sm text-text-dim">ฝึกต่อเนื่อง</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-4xl font-medium text-text tabular-nums leading-none">{snap.streak}</span>
                <span className="text-text-dim">วัน</span>
                <span className="ml-auto text-xs text-text-dim tabular-nums">สูงสุด {snap.bestStreak} วัน</span>
              </div>
            </div>

            <WeekRoute week={week} today={today} />

            <div>
              <div className="flex items-baseline justify-between text-sm mb-2">
                <span className="text-text-dim">ลองแล้ว</span>
                <span className="tabular-nums text-text">
                  {triedCount} / {APTITUDE_COUNT}
                </span>
              </div>
              <div className="h-1 rounded-full bg-border overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.round((triedCount / APTITUDE_COUNT) * 100)}%` }}
                />
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-4 mt-auto pt-4 border-t border-border">
              <Stat label="ข้อที่ทำทั้งหมด" value={snap.totals.total.toLocaleString()} />
              <Stat label="ความแม่นยำ" value={accuracy === null ? '—' : `${accuracy}%`} />
            </dl>
            <button
              onClick={() => onOpenPage?.('progress')}
              aria-label="ดูพัฒนาการรายด้าน"
              aria-describedby="progress-hint"
              className="group -mt-2 flex w-full items-center gap-3 rounded-xl border border-accent/30 bg-bg-card-hover p-3 text-left hover:border-accent active:scale-[0.99] transition-[border-color,transform] card-focus-ring"
            >
              <span className="grid place-items-center w-10 h-10 shrink-0 rounded-lg bg-bg-card border border-border">
                <ChartIcon className="w-5 h-5 text-accent" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-text">ดูพัฒนาการรายด้าน</span>
                <span id="progress-hint" className="block text-xs text-text-dim mt-0.5 leading-snug">{progressHint}</span>
              </span>
              <ArrowIcon className="w-5 h-5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </motion.section>

        {/* ── Aptitude tests ─────────────────────────────────────────────── */}
        <section className="space-y-10" aria-labelledby="part-aptitude">
          <PartHeader
            id="part-aptitude"
            kicker="Aptitude Test"
            title="แบบทดสอบความถนัด"
            meta={`${APTITUDE_COUNT} แบบทดสอบ`}
            description="Pro 1 ข้อสอบข้อเขียน, multitask และ joystick ของ SIAP สุ่มโจทย์ใหม่ทุกครั้ง"
            color="var(--color-accent)"
          />
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="กรองหมวด">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
              ทั้งหมด <span className="tabular-nums opacity-60">{APTITUDE_COUNT}</span>
            </FilterChip>
            {APTITUDE_CATEGORIES.map((c) => (
              <FilterChip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
                <Dot color={c.color} />
                {c.thai}
              </FilterChip>
            ))}
          </div>

          {shown.map((cat) => (
            <CategoryBlock
              key={cat.id}
              cat={cat}
              open={!cat.collapsible || filter === cat.id}
              scores={snap.scores}
              visited={snap.visited}
              statusOf={(id) => analysis.byTest.get(id)?.status}
              onSelect={onSelect}
            />
          ))}
        </section>

        {/* ── Badges ─────────────────────────────────────────────────────── */}
        <section>
          <SectionTitle title="เหรียญรางวัล" meta={`${earnedCount} / ${earned.length}`} />
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {earned.map((b) => (
              <BadgeChip key={b.id} badge={b} />
            ))}
          </div>
        </section>

        <footer className="pt-4 text-center text-xs text-text-dim">
          {signedIn ? 'ความคืบหน้าบันทึกในบัญชี ใช้ต่อได้ทุกเครื่อง' : 'ข้อมูลความคืบหน้าเก็บไว้ในเบราว์เซอร์นี้เท่านั้น'} · ฝึกสม่ำเสมอวันละนิด ดีกว่าหักโหมวันเดียว
        </footer>
      </main>
    </div>
  );
}

// ─── Signature: progress drawn as a flight route with waypoints ─────────────

function RouteLine({ value, className, compact }: { value: number; className?: string; compact?: boolean }) {
  const v = Math.max(0, Math.min(100, value));
  const done = v >= 100;
  return (
    <div className={clsx('relative', compact ? 'h-2' : 'h-3', className)} role="img" aria-label={`${v}%`}>
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-border-strong" />
      <div className="absolute left-0 top-1/2 -translate-y-1/2 h-0.5 rounded-full bg-accent" style={{ width: `${v}%` }} />
      <span
        className={clsx(
          'absolute right-0 top-1/2 -translate-y-1/2 rounded-full border',
          compact ? 'w-2 h-2' : 'w-3 h-3',
          done ? 'bg-accent border-accent' : 'bg-bg-card border-border-strong',
        )}
      />
      {!done && (
        <span
          className={clsx(
            'absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent',
            compact ? 'w-2 h-2' : 'w-3 h-3 ring-4 ring-accent/15',
          )}
          style={{ left: `${v}%` }}
        />
      )}
    </div>
  );
}

function WeekRoute({ week, today }: { week: { key: string; done: boolean }[]; today: string }) {
  return (
    <div>
      <div className="text-sm text-text-dim mb-3">7 วันล่าสุด</div>
      <div className="relative">
        <div className="absolute left-3 right-3 top-3 border-t border-dashed border-border-strong" aria-hidden />
        <ol className="relative flex justify-between">
          {week.map((d) => {
            const [y, m, dd] = d.key.split('-').map(Number) as [number, number, number];
            const isToday = d.key === today;
            return (
              <li key={d.key} className="flex flex-col items-center gap-2" title={d.key}>
                <span className="w-6 h-6 flex items-center justify-center">
                  <span
                    className={clsx(
                      'rounded-full',
                      d.done ? 'w-3 h-3 bg-accent' : 'w-2.5 h-2.5 bg-bg-card border border-border-strong',
                      isToday && 'ring-4 ring-accent/15',
                    )}
                  />
                </span>
                <span className={clsx('text-xs', isToday ? 'text-text font-medium' : 'text-text-dim')}>
                  {TH_DAYS[new Date(y, m - 1, dd).getDay()]}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// ─── Pieces ─────────────────────────────────────────────────────────────────

function PartHeader({
  id,
  kicker,
  title,
  meta,
  description,
  color,
}: {
  id: string;
  kicker: string;
  title: string;
  meta: string;
  description: string;
  color: string;
}) {
  return (
    <div className="flex items-end gap-4 border-b border-border pb-4">
      <span className="self-stretch w-1 rounded-full shrink-0" style={{ background: color }} aria-hidden />
      <div className="min-w-0">
        <div className="text-sm font-medium" style={{ color }}>
          {kicker}
        </div>
        <h2 id={id} className="font-display text-2xl md:text-3xl font-medium text-text leading-tight">
          {title}
        </h2>
        <p className="text-sm text-text-dim mt-1">{description}</p>
      </div>
      <span className="ml-auto shrink-0 hidden sm:inline text-sm text-text-dim tabular-nums pb-1">{meta}</span>
    </div>
  );
}

function CategoryBlock({
  cat,
  open,
  scores,
  visited,
  statusOf,
  onSelect,
}: {
  cat: CategoryDef;
  /** A collapsible category (the archive) starts closed unless filtered to. */
  open: boolean;
  scores: Partial<Record<TestId, Score>>;
  visited: Set<TestId>;
  statusOf: (id: TestId) => Status | undefined;
  onSelect: (id: TestId) => void;
}) {
  const grid = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cat.tests.map((t) => (
        <TestCard key={t.id} test={t} score={scores[t.id]} status={statusOf(t.id)} isNew={!visited.has(t.id)} onSelect={onSelect} />
      ))}
    </div>
  );
  if (cat.collapsible) {
    return (
      <details key={String(open)} open={open} className="group/arch rounded-2xl border border-border bg-bg-card/50 p-4 md:p-5">
        <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-medium text-text leading-tight flex items-center gap-2.5">
              <Dot color={cat.color} />
              {cat.thai} <span className="hidden sm:inline text-text-dim text-sm font-body font-normal">· {cat.label}</span>
            </h2>
            <p className="text-sm text-text-dim mt-0.5 pl-[18px]">{cat.description}</p>
          </div>
          <span className="ml-auto shrink-0 text-sm text-accent">
            <span className="group-open/arch:hidden">แสดง {cat.tests.length} แบบทดสอบ ▾</span>
            <span className="hidden group-open/arch:inline">ซ่อน ▴</span>
          </span>
        </summary>
        <div className="mt-4">{grid}</div>
      </details>
    );
  }
  return (
    <div>
      <div className="flex items-end gap-3 mb-4">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-medium text-text leading-tight flex items-center gap-2.5">
            <Dot color={cat.color} />
            {cat.thai} <span className="hidden sm:inline text-text-dim text-sm font-body font-normal">· {cat.label}</span>
          </h2>
          <p className="text-sm text-text-dim mt-0.5 pl-[18px]">{cat.description}</p>
        </div>
        <span className="ml-auto shrink-0 hidden sm:inline text-xs text-text-dim tabular-nums pb-0.5">
          {cat.tests.length} แบบทดสอบ
        </span>
      </div>
      {grid}
    </div>
  );
}

function TestCard({
  test,
  score,
  status,
  isNew,
  onSelect,
}: {
  test: TestDef;
  score: Score | undefined;
  /** From the progress page, once the test has logged rounds. */
  status?: Status;
  isNew: boolean;
  onSelect: (id: TestId) => void;
}) {
  const p = pct(score);
  return (
    <button
      onClick={() => onSelect(test.id)}
      className="group h-full w-full text-left rounded-2xl bg-bg-card border border-border p-5 flex flex-col gap-4 card-focus-ring hover:border-border-strong active:scale-[0.99] transition-[border-color,transform]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="w-12 h-12 rounded-xl bg-bg border border-border text-text-dim flex items-center justify-center [&_svg]:w-7 [&_svg]:h-7 group-hover:text-accent transition-colors">
          {test.icon}
        </div>
        {status && status !== 'nodata' ? (
          <StatusChip status={status} />
        ) : p !== null ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-text-dim tabular-nums">
            <Dot color={p >= 80 ? 'var(--correct)' : p < 50 ? 'var(--wrong)' : 'var(--border-strong)'} />
            {p}%
          </span>
        ) : isNew ? (
          <span className="text-xs text-text-dim">ยังไม่เคยลอง</span>
        ) : null}
      </div>

      <div>
        <div className="flex items-center gap-2 text-xs text-text-dim">
          <span>{test.thai}</span>
          {test.source === 'PRO1' ? (
            <span
              className="rounded-full border border-accent/40 px-2 py-px text-[11px] leading-4 text-accent"
              title="จำนวนข้อ เวลา และรูปแบบตามรีวิวผู้สอบ TG Pro 1 จริง (1 คน ไม่ใช่ข้อมูลทางการ)"
            >
              PRO 1
            </span>
          ) : test.source === 'MOCK' ? (
            <span
              className="rounded-full border border-border px-2 py-px text-[11px] leading-4 text-text-dim"
              title="รูปแบบ จำนวนข้อ และเวลาตามไฟล์ข้อสอบ Mock ที่เคยออก ข้อทั้งหมดสร้างใหม่ (ไม่ใช่ข้อมูลทางการ)"
            >
              ข้อสอบเก่า
            </span>
          ) : test.source === 'MED1' ? (
            <span
              className="rounded-full border border-accent/40 px-2 py-px text-[11px] leading-4 text-accent"
              title="รูปแบบแบบทดสอบจิตวิทยาตอนตรวจ Medical Class 1 ทุกข้อสร้างใหม่ เวลาเป็นค่าประมาณสำหรับฝึก (ไม่ใช่ข้อมูลทางการ)"
            >
              MED 1
            </span>
          ) : test.source === 'EXTRA' ? (
            <span
              className="rounded-full border border-border px-2 py-px text-[11px] leading-4 text-text-dim"
              title="รูปแบบจากแบบฝึกออนไลน์ที่ส่งมาเป็นตัวอย่าง ทุกข้อสร้างใหม่ (ไม่ใช่ข้อมูลทางการ)"
            >
              ฝึกเพิ่ม
            </span>
          ) : test.source ? (
            <span
              className="rounded-full border border-border px-2 py-px text-[11px] leading-4 text-text-dim"
              title={test.source === 'SIAP' ? 'รูปแบบตามแบบทดสอบของ SIAP (สถาบันจิตวิทยาการบินสแกนดิเนเวีย)' : 'อยู่ในรายการข้อสอบของคู่มือรับสมัครนักบินการบินไทย'}
            >
              {test.source === 'SIAP' ? 'รูปแบบ SIAP' : 'ตามคู่มือ TG'}
            </span>
          ) : null}
        </div>
        <div className="font-display text-lg font-medium text-text leading-snug">{test.title}</div>
        {test.pro1Line && <div className="mt-0.5 text-xs text-accent tabular-nums">{test.pro1Line}</div>}
        <p className="mt-1 text-sm text-text-dim leading-relaxed line-clamp-2">{test.description}</p>
      </div>

      <div className="mt-auto flex items-center gap-4">
        {score && score.total > 0 ? (
          <div className="flex-1 min-w-0">
            <RouteLine value={p ?? 0} compact />
            <div className="mt-1.5 text-xs text-text-dim tabular-nums">
              ถูก {score.correct} / {score.total} ข้อ
            </div>
          </div>
        ) : (
          <div className="flex-1 text-xs text-text-dim">{test.tagline}</div>
        )}
        <span className="shrink-0 inline-flex items-center gap-1 text-sm font-medium text-accent">
          เริ่ม <ArrowIcon className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}

function BadgeChip({ badge }: { badge: Badge }) {
  const glyph: Record<Badge['id'], ReactNode> = {
    first: <path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z" />,
    streak3: <path d="M12 3c.5 3 3.5 4.5 3.5 8.5A3.5 3.5 0 0 1 12 15a3.5 3.5 0 0 1-3.5-3.5C8.5 9 10 8 10 6c1 .8 1.5 1.8 1.5 3C12.8 7.5 12.5 5 12 3z" />,
    streak7: <path d="M12 2c.7 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-3 1.8-4.2 1.8-6.6 1.2 1 1.8 2.2 1.8 3.6C12.6 7 12.6 4.5 12 2z" />,
    q100: <text x="12" y="15.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="currentColor" stroke="none">100</text>,
    q500: <text x="12" y="15.5" textAnchor="middle" fontSize="9" fontWeight="600" fill="currentColor" stroke="none">500</text>,
    sharp: (
      <>
        <circle cx="12" cy="12" r="7" />
        <circle cx="12" cy="12" r="3.5" />
        <circle cx="12" cy="12" r="0.8" fill="currentColor" />
      </>
    ),
    explorer: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M15.5 8.5l-2 5-5 2 2-5z" />
      </>
    ),
  };
  return (
    <div
      title={badge.hint}
      className={clsx(
        'shrink-0 w-28 rounded-xl border p-3 flex flex-col items-center gap-2 text-center',
        badge.earned ? 'bg-bg-card border-border' : 'bg-transparent border-dashed border-border-strong',
      )}
    >
      <div
        className={clsx(
          'w-11 h-11 rounded-full flex items-center justify-center border',
          badge.earned ? 'bg-bg-card-hover border-accent/30 text-accent' : 'border-border text-text-dim/50',
        )}
      >
        <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" aria-hidden="true">
          {glyph[badge.id]}
        </svg>
      </div>
      <div className={clsx('text-xs font-medium leading-tight', badge.earned ? 'text-text' : 'text-text-dim')}>
        {badge.title}
      </div>
      <div className="text-[11px] text-text-dim leading-tight">{badge.earned ? 'ได้แล้ว' : badge.hint}</div>
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'inline-flex items-center gap-2 rounded-lg border px-3 h-9 text-sm transition-colors',
        active ? 'bg-text text-white border-text' : 'bg-bg-card text-text border-border hover:border-border-strong',
      )}
    >
      {children}
    </button>
  );
}

function Dot({ color, className }: { color: string; className?: string }) {
  return <span className={clsx('inline-block w-2 h-2 rounded-full shrink-0', className)} style={{ background: color }} aria-hidden />;
}

function SectionTitle({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex items-baseline gap-3 mb-4">
      <h2 className="font-display text-xl font-medium text-text">{title}</h2>
      {meta && <span className="text-sm text-text-dim tabular-nums">{meta}</span>}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-dim">{label}</dt>
      <dd className="font-display text-2xl font-medium text-text tabular-nums mt-0.5">{value}</dd>
    </div>
  );
}

// ─── Icons (Lucide, ISC licence) ────────────────────────────────────────────
function FlameIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="m19 9-5 5-4-4-3 3" />
    </svg>
  );
}

function BookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 7v14" />
      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
    </svg>
  );
}
