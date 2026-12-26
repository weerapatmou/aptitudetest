import { useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import clsx from 'clsx';
import { LogoMark } from '@/shared/LogoMark';
import { ALL_TESTS, CATEGORIES, TEST_IDS, type CategoryDef, type TestDef, type TestId } from './catalog';
import { badges, dayKey, greeting, lastDays, type Badge, type Score } from './progress';
import { loadHome, setGoal } from './store';

const GOAL_PRESETS = [10, 20, 30, 50, 100];
const TH_DAYS = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];

const pct = (s: Score | undefined) => (s && s.total > 0 ? Math.round((s.correct / s.total) * 100) : null);

export function HomePage({ onSelect }: { onSelect: (id: TestId) => void }) {
  const [snap] = useState(() => loadHome(TEST_IDS));
  const [goal, setGoalState] = useState(snap.goal);
  const [filter, setFilter] = useState<string>('all');
  const reduced = useReducedMotion();

  const today = dayKey();
  const week = lastDays(snap.days, today, 7);
  const accuracy = pct(snap.totals);
  const goalPct = Math.min(100, Math.round((snap.todayCount / goal) * 100));
  const earned = badges({
    bestStreak: snap.bestStreak,
    totals: snap.totals,
    visitedCount: snap.visited.size,
    moduleCount: TEST_IDS.length,
  });

  const lastTest = snap.last ? ALL_TESTS.find((t) => t.id === snap.last) : undefined;
  const recommendation = useMemo(() => {
    const fresh = ALL_TESTS.find((t) => !snap.visited.has(t.id));
    const scored = ALL_TESTS.map((t) => ({ t, p: pct(snap.scores[t.id]) }))
      .filter((x): x is { t: (typeof ALL_TESTS)[number]; p: number } => x.p !== null && (snap.scores[x.t.id]?.total ?? 0) >= 5)
      .sort((a, b) => a.p - b.p);
    const weak = scored[0];
    if (weak && weak.p < 75) return { test: weak.t, reason: `จุดที่ควรฝึก · แม่นยำ ${weak.p}%` };
    if (fresh) return { test: fresh, reason: 'ยังไม่เคยลอง' };
    if (weak) return { test: weak.t, reason: `ฝึกต่อให้แม่นขึ้น · ${weak.p}%` };
    return { test: ALL_TESTS[0]!, reason: 'เริ่มจากตรงนี้' };
  }, [snap]);

  const cycleGoal = () => {
    const i = GOAL_PRESETS.indexOf(goal);
    const next = GOAL_PRESETS[(i + 1) % GOAL_PRESETS.length]!;
    setGoalState(next);
    setGoal(next);
  };

  const shown = filter === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === filter);

  return (
    <div className="min-h-full bg-instrument">
      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-20 border-b border-border/70 bg-bg/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 md:px-8 py-3 flex items-center gap-3">
          <LogoMark />
          <div className="leading-tight">
            <div className="font-display text-lg font-semibold text-text">TG Aptitude</div>
            <div className="hidden sm:block text-[11px] text-text-dim">ฝึกแบบทดสอบความถนัด · Pilot aptitude practice</div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Pill title="วันที่ฝึกต่อเนื่อง" className="bg-[#FFF1E8] text-[#C2410C] border-[#FED7BF]">
              <FlameIcon className={clsx('w-4 h-4', snap.streak > 0 ? 'text-[#EA580C]' : 'text-[#C2410C]/40')} />
              <span className="tabular-nums font-bold">{snap.streak}</span>
              <span className="hidden sm:inline">วัน</span>
            </Pill>
            <Pill title="เป้าหมายวันนี้" className="bg-bg-card text-text border-border">
              <GoalRing value={goalPct} />
              <span className="tabular-nums font-bold">
                {snap.todayCount}/{goal}
              </span>
            </Pill>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-16 space-y-10">
        {/* ── Hero dashboard ─────────────────────────────────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative overflow-hidden lg:col-span-2 rounded-3xl p-6 md:p-8 text-white shadow-[0_24px_48px_-24px_rgba(79,70,229,0.75)]"
            style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #DB2777 115%)' }}
          >
            <HeroArt />
            <div className="relative">
              <div className="text-white/80 text-sm font-semibold">{greeting(new Date().getHours())}</div>
              <h1 className="font-display text-3xl md:text-4xl font-semibold mt-1 leading-tight">
                วันนี้ฝึกอะไรดี?
              </h1>
              <p className="text-white/80 text-sm md:text-base mt-2 max-w-md">
                {TEST_IDS.length} แบบทดสอบ ครบทั้งมิติสัมพันธ์ ตัวเลข และ multitask — สุ่มโจทย์ใหม่ทุกครั้ง จับเวลา และตรวจให้ทันที
              </p>

              <div className="mt-6 max-w-md">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-semibold">
                    เป้าวันนี้ <span className="tabular-nums">{snap.todayCount}</span> /{' '}
                    <button
                      onClick={cycleGoal}
                      title="กดเพื่อเปลี่ยนเป้าหมาย"
                      className="tabular-nums underline decoration-dotted underline-offset-4 hover:text-white/90"
                    >
                      {goal}
                    </button>{' '}
                    ข้อ
                  </span>
                  <span className="text-white/80 tabular-nums">{goalPct}%</span>
                </div>
                <div className="mt-2 h-3 rounded-full bg-white/20 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[#FDE68A] to-[#FB923C]"
                    initial={reduced ? false : { width: 0 }}
                    animate={{ width: `${Math.max(goalPct, snap.todayCount > 0 ? 4 : 0)}%` }}
                    transition={{ duration: 0.9, ease: 'easeOut', delay: 0.2 }}
                  />
                </div>
                {goalPct >= 100 && (
                  <div className="mt-2 text-sm font-semibold text-[#FDE68A]">ถึงเป้าแล้ว เยี่ยมมาก!</div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {lastTest && (
                  <button
                    onClick={() => onSelect(lastTest.id)}
                    className="inline-flex items-center gap-2 rounded-2xl bg-white text-[#4338CA] px-5 py-3 font-bold shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)] hover:-translate-y-0.5 transition"
                  >
                    <PlayIcon className="w-4 h-4" />
                    ฝึกต่อ: {lastTest.thai}
                  </button>
                )}
                <button
                  onClick={() => onSelect(recommendation.test.id)}
                  className={clsx(
                    'inline-flex items-center gap-2 rounded-2xl px-5 py-3 font-bold transition hover:-translate-y-0.5',
                    lastTest
                      ? 'bg-white/15 text-white border border-white/30 hover:bg-white/25'
                      : 'bg-white text-[#4338CA] shadow-[0_8px_20px_-8px_rgba(0,0,0,0.35)]',
                  )}
                >
                  <SparkIcon className="w-4 h-4" />
                  <span>
                    แนะนำ: {recommendation.test.thai}
                    <span className="block text-[11px] font-semibold opacity-75 text-left">{recommendation.reason}</span>
                  </span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Stats card */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.08 }}
            className="rounded-3xl bg-bg-card border border-border p-6 flex flex-col gap-5"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#FFF1E8] flex items-center justify-center">
                <FlameIcon className="w-8 h-8 text-[#EA580C]" />
              </div>
              <div>
                <div className="font-display text-3xl font-semibold text-text tabular-nums leading-none">
                  {snap.streak} <span className="text-base text-text-dim font-body">วันติดต่อกัน</span>
                </div>
                <div className="text-xs text-text-dim mt-1">สถิติสูงสุด {snap.bestStreak} วัน</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-text-dim mb-2">7 วันล่าสุด</div>
              <div className="flex justify-between">
                {week.map((d) => {
                  const [y, m, dd] = d.key.split('-').map(Number) as [number, number, number];
                  const isToday = d.key === today;
                  return (
                    <div key={d.key} className="flex flex-col items-center gap-1.5">
                      <div
                        className={clsx(
                          'w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition',
                          d.done
                            ? 'bg-gradient-to-br from-[#FB923C] to-[#EA580C] text-white shadow-[0_4px_10px_-4px_#EA580C]'
                            : 'bg-bg-card-hover text-text-dim',
                          isToday && !d.done && 'ring-2 ring-accent/40',
                        )}
                        title={d.key}
                      >
                        {d.done ? '✓' : dd}
                      </div>
                      <span className={clsx('text-[10px]', isToday ? 'text-accent font-bold' : 'text-text-dim')}>
                        {TH_DAYS[new Date(y, m - 1, dd).getDay()]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between text-xs font-bold text-text-dim mb-1.5">
                <span>ลองแล้ว</span>
                <span className="tabular-nums text-text">
                  {snap.visited.size} / {TEST_IDS.length} แบบทดสอบ
                </span>
              </div>
              <div className="h-2 rounded-full bg-bg-card-hover overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#818CF8] to-[#4F46E5]"
                  style={{ width: `${Math.round((snap.visited.size / TEST_IDS.length) * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-auto">
              <MiniStat label="ข้อที่ทำ" value={snap.totals.total.toLocaleString()} tone="text-accent" />
              <MiniStat label="ความแม่นยำ" value={accuracy === null ? '—' : `${accuracy}%`} tone="text-correct" />
            </div>
          </motion.div>
        </section>

        {/* ── Badges ─────────────────────────────────────────────────────── */}
        <section>
          <SectionTitle
            title="เหรียญรางวัล"
            sub={`${earned.filter((b) => b.earned).length} / ${earned.length} ปลดล็อกแล้ว`}
          />
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
            {earned.map((b) => (
              <BadgeChip key={b.id} badge={b} />
            ))}
          </div>
        </section>

        {/* ── Tests ──────────────────────────────────────────────────────── */}
        <section className="space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')} color="#1E1B4B">
              ทั้งหมด <span className="opacity-60">{TEST_IDS.length}</span>
            </FilterChip>
            {CATEGORIES.map((c) => (
              <FilterChip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)} color={c.color}>
                <span style={{ color: filter === c.id ? undefined : c.color }}>{c.icon}</span>
                {c.thai}
              </FilterChip>
            ))}
          </div>

          {shown.map((cat) => (
            <CategoryBlock
              key={cat.id}
              cat={cat}
              scores={snap.scores}
              visited={snap.visited}
              onSelect={onSelect}
            />
          ))}
        </section>

        <footer className="pt-4 text-center text-xs text-text-dim">
          ข้อมูลความคืบหน้าเก็บไว้ในเบราว์เซอร์นี้เท่านั้น · ฝึกสม่ำเสมอวันละนิด ดีกว่าหักโหมวันเดียว ✈︎
        </footer>
      </main>
    </div>
  );
}

// ─── Pieces ─────────────────────────────────────────────────────────────────

function CategoryBlock({
  cat,
  scores,
  visited,
  onSelect,
}: {
  cat: CategoryDef;
  scores: Partial<Record<TestId, Score>>;
  visited: Set<TestId>;
  onSelect: (id: TestId) => void;
}) {
  const reduced = useReducedMotion();
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: cat.tint, color: cat.color }}
        >
          {cat.icon}
        </div>
        <div className="min-w-0">
          <h2 className="font-display text-xl font-semibold text-text leading-tight">
            {cat.thai} <span className="hidden sm:inline text-text-dim text-sm font-body font-semibold">· {cat.label}</span>
          </h2>
          <p className="text-sm text-text-dim">{cat.description}</p>
        </div>
        <span
          className="ml-auto shrink-0 hidden sm:inline rounded-full px-2.5 py-1 text-xs font-bold"
          style={{ background: cat.tint, color: cat.color }}
        >
          {cat.tests.length} แบบทดสอบ
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cat.tests.map((t, i) => (
          <motion.div
            key={t.id}
            initial={reduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-30px' }}
            transition={{ duration: 0.35, delay: i * 0.05, ease: 'easeOut' }}
          >
            <TestCard test={t} cat={cat} score={scores[t.id]} isNew={!visited.has(t.id)} onSelect={onSelect} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function TestCard({
  test,
  cat,
  score,
  isNew,
  onSelect,
}: {
  test: TestDef;
  cat: CategoryDef;
  score: Score | undefined;
  isNew: boolean;
  onSelect: (id: TestId) => void;
}) {
  const p = pct(score);
  const reduced = useReducedMotion();
  return (
    <motion.button
      onClick={() => onSelect(test.id)}
      whileHover={reduced ? undefined : { y: -4 }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      style={{ '--cat': cat.color } as CSSProperties}
      className="group h-full w-full text-left rounded-3xl bg-bg-card border border-border p-5 flex flex-col gap-3 card-focus-ring transition-shadow hover:border-[color:var(--cat)]/40 hover:shadow-[0_22px_40px_-22px_var(--cat)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-[-6deg] group-hover:scale-105"
          style={{ background: cat.tint, color: cat.color }}
        >
          {test.icon}
        </div>
        {isNew ? (
          <span className="rounded-full bg-[#FEF3C7] text-[#92400E] px-2.5 py-1 text-[11px] font-extrabold">ใหม่</span>
        ) : p !== null ? (
          <span
            className={clsx(
              'rounded-full px-2.5 py-1 text-[11px] font-extrabold tabular-nums',
              p >= 80 ? 'bg-[#DCFCE7] text-[#166534]' : p >= 50 ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#FEE2E2] text-[#991B1B]',
            )}
          >
            {p}%
          </span>
        ) : null}
      </div>

      <div>
        <div className="text-xs font-bold" style={{ color: cat.color }}>
          {test.thai}
        </div>
        <div className="font-display text-lg font-semibold text-text leading-snug">{test.title}</div>
        <p className="mt-1 text-sm text-text-dim leading-relaxed line-clamp-2">{test.description}</p>
      </div>

      <div className="mt-auto flex items-center gap-3 pt-1">
        {score && score.total > 0 ? (
          <div className="flex-1 min-w-0">
            <div className="h-1.5 rounded-full bg-bg-card-hover overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${p ?? 0}%`, background: cat.color }} />
            </div>
            <div className="mt-1 text-[11px] text-text-dim tabular-nums">
              ถูก {score.correct} / {score.total} ข้อ
            </div>
          </div>
        ) : (
          <div className="flex-1 text-[11px] text-text-dim">{test.tagline}</div>
        )}
        <span
          className="shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold text-white transition group-hover:gap-2"
          style={{ background: cat.color }}
        >
          เริ่ม <ArrowIcon className="w-3.5 h-3.5" />
        </span>
      </div>
    </motion.button>
  );
}

function BadgeChip({ badge }: { badge: Badge }) {
  const glyph: Record<Badge['id'], ReactNode> = {
    first: <path d="M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z" />,
    streak3: <path d="M12 3c.5 3 3.5 4.5 3.5 8.5A3.5 3.5 0 0 1 12 15a3.5 3.5 0 0 1-3.5-3.5C8.5 9 10 8 10 6c1 .8 1.5 1.8 1.5 3C12.8 7.5 12.5 5 12 3z" />,
    streak7: <path d="M12 2c.7 3.5 4.5 5.5 4.5 10a4.5 4.5 0 0 1-9 0c0-3 1.8-4.2 1.8-6.6 1.2 1 1.8 2.2 1.8 3.6C12.6 7 12.6 4.5 12 2z" />,
    q100: <text x="12" y="15.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="currentColor" stroke="none">100</text>,
    q500: <text x="12" y="15.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="currentColor" stroke="none">500</text>,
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
        'shrink-0 w-[108px] rounded-2xl border p-3 flex flex-col items-center gap-2 text-center transition',
        badge.earned ? 'bg-bg-card border-border' : 'bg-bg-card/60 border-dashed border-border-strong',
      )}
    >
      <div
        className={clsx(
          'w-12 h-12 rounded-full flex items-center justify-center',
          badge.earned
            ? 'bg-gradient-to-br from-[#FDE68A] via-[#FBBF24] to-[#F59E0B] text-[#78350F] shadow-[0_6px_14px_-6px_#F59E0B]'
            : 'bg-bg-card-hover text-text-dim/50',
        )}
      >
        <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden="true">
          {glyph[badge.id]}
        </svg>
      </div>
      <div className={clsx('text-xs font-bold leading-tight', badge.earned ? 'text-text' : 'text-text-dim')}>
        {badge.title}
      </div>
      <div className="text-[10px] text-text-dim leading-tight">{badge.earned ? 'ปลดล็อกแล้ว' : badge.hint}</div>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  color,
  children,
}: {
  active: boolean;
  onClick: () => void;
  color: string;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-bold transition [&_svg]:w-4 [&_svg]:h-4',
        active ? 'text-white border-transparent shadow-[0_8px_18px_-10px_var(--chip)]' : 'bg-bg-card text-text border-border hover:border-border-strong',
      )}
      style={{ '--chip': color, background: active ? color : undefined } as CSSProperties}
    >
      {children}
    </button>
  );
}

function SectionTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="flex items-baseline gap-3 mb-3">
      <h2 className="font-display text-xl font-semibold text-text">{title}</h2>
      {sub && <span className="text-sm text-text-dim">{sub}</span>}
    </div>
  );
}

function MiniStat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl bg-bg-card-hover px-4 py-3">
      <div className={clsx('font-display text-2xl font-semibold tabular-nums', tone)}>{value}</div>
      <div className="text-[11px] font-bold text-text-dim">{label}</div>
    </div>
  );
}

function Pill({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div title={title} className={clsx('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm', className)}>
      {children}
    </div>
  );
}

function GoalRing({ value }: { value: number }) {
  const r = 7;
  const c = 2 * Math.PI * r;
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" aria-hidden="true" className="-rotate-90">
      <circle cx={9} cy={9} r={r} fill="none" stroke="var(--border)" strokeWidth={3} />
      <circle
        cx={9}
        cy={9}
        r={r}
        fill="none"
        stroke={value >= 100 ? 'var(--correct)' : 'var(--accent)'}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
      />
    </svg>
  );
}

// Decorative clouds + flight path for the hero.
function HeroArt() {
  return (
    <svg
      className="pointer-events-none absolute -right-6 -top-4 w-[340px] h-[240px] opacity-90 hidden sm:block"
      viewBox="0 0 340 240"
      aria-hidden="true"
    >
      <circle cx="270" cy="60" r="90" fill="white" opacity="0.07" />
      <circle cx="300" cy="190" r="60" fill="white" opacity="0.06" />
      <path d="M20 200 C 110 190, 150 120, 230 95" stroke="white" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      <g transform="translate(250 82) rotate(-28)">
        <path d="M0 -18 L4.5 0 L3.6 12.6 L0 18 L-3.6 12.6 L-4.5 0 Z" fill="white" />
        <path d="M-3.6 0 L-18 14.4 L-14.4 18 L-1 9 Z" fill="white" opacity="0.85" />
        <path d="M3.6 0 L18 14.4 L14.4 18 L1 9 Z" fill="white" opacity="0.85" />
      </g>
      <g fill="white" opacity="0.18">
        <ellipse cx="120" cy="60" rx="34" ry="12" />
        <ellipse cx="142" cy="52" rx="22" ry="12" />
        <ellipse cx="200" cy="170" rx="28" ry="9" />
      </g>
    </svg>
  );
}

// ─── Icons (SVG, currentColor) ─────────────────────────────────────────────
// Flame path adapted from Lucide (ISC licence).
function FlameIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z" />
    </svg>
  );
}

function SparkIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2l2.2 6.3L20.5 10.5l-6.3 2.2L12 19l-2.2-6.3L3.5 10.5l6.3-2.2z" />
    </svg>
  );
}

function ArrowIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
