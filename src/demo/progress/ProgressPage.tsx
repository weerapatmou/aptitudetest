import { useState, type ReactNode } from 'react';
import clsx from 'clsx';
import { AppHeader } from '@/shared/AppHeader';
import { Mascot } from '@/shared/brand/Mascot';
import { PRO1_PARTS } from '@/pro1/spec';
import { DOMAINS, domainDef, isArchived } from '@/shared/progress/domains';
import { DIAGNOSIS_TEXT, activity, sessionScore, type DomainStats, type TestStats } from '@/shared/progress/analytics';
import { counted } from '@/shared/progress/sessionLog';
import { dayKey } from '@/shared/progress/keys';
import { isTestId, type Mode, type TestId } from '../home/catalog';
import { LevelBar, Sparkline, StatusChip, TrendText } from './charts';
import { TestDetail } from './TestDetail';
import { useProgressData } from './useProgressData';
import { SectionTitle, daysAgo, testDef } from './ui';

// "พัฒนาการ": where each ability stands against the practice target, which
// way it's moving, and what to practise next. `sub` is a test id for that
// test's detail page (#/progress/<testId>).

export function ProgressPage({
  sub,
  onSub,
  onSelect,
  onNav,
}: {
  sub: string;
  onSub: (sub: string) => void;
  onSelect: (id: TestId) => void;
  onNav: (m: Mode) => void;
}) {
  const data = useProgressData();
  const detail = isTestId(sub) ? sub : null;

  return (
    <div className="min-h-full bg-bg">
      <AppHeader section="aptitude" onNav={onNav} subtitle="พัฒนาการรายด้านและรายแบบฝึก" />
      <main className="max-w-6xl mx-auto px-4 md:px-8 pt-6 md:pt-10 pb-28 space-y-10">
        <button
          onClick={() => (detail ? onSub('') : onNav('home'))}
          className="inline-flex items-center gap-1 text-sm text-text-dim hover:text-text"
        >
          ← {detail ? 'พัฒนาการทั้งหมด' : 'Aptitude Test'}
        </button>
        {detail ? (
          <TestDetail test={detail} data={data} onSelect={onSelect} />
        ) : (
          <Overview data={data} onSub={onSub} onSelect={onSelect} onNav={onNav} />
        )}
      </main>
    </div>
  );
}

type Data = ReturnType<typeof useProgressData>;

function Overview({ data, onSub, onSelect, onNav }: { data: Data; onSub: (s: string) => void; onSelect: (id: TestId) => void; onNav: (m: Mode) => void }) {
  const { analysis, sessions, target, setTarget, now } = data;
  const week = activity(sessions, now, 7, dayKey);
  const month = activity(sessions, now, 30, dayKey);
  const hasData = counted(sessions).length > 0;
  const focus = analysis.domains
    .filter((d) => d.status === 'focus' || d.status === 'improving')
    .sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
  const keep = analysis.domains.filter((d) => d.status === 'maintain' || d.status === 'refresh');

  return (
    <>
      {/* ── Briefing ─────────────────────────────────────────────── */}
      <section className="rounded-2xl bg-bg-card border border-border overflow-hidden grid grid-cols-1 sm:grid-cols-[1fr_200px]">
        <div className="p-6 md:p-8">
          <h1 className="font-display text-3xl md:text-4xl font-medium text-text leading-tight">พัฒนาการ</h1>
          <p className="mt-2 text-text-dim leading-relaxed max-w-xl">
            {!hasData ? (
              <>
                ยังไม่มีรอบที่บันทึก ลองทำ<span className="text-text">โหมดสอบจับเวลา</span>ของชุดไหนก็ได้สัก 1 รอบ
                พอจบรอบจะมีถามว่าจะบันทึกเข้าสถิติไหม จากนั้นหน้านี้จะเริ่มบอกว่าด้านไหนควรฝึกเพิ่ม
              </>
            ) : focus.length ? (
              <>
                ด้านที่ควรเน้นตอนนี้: <span className="text-text">{focus.slice(0, 3).map((d) => domainDef(d.domain).thai).join(' · ')}</span>
                {keep.length ? (
                  <>
                    {' '}
                    — ส่วน <span className="text-text">{keep.map((d) => domainDef(d.domain).thai).join(' · ')}</span> ถึงเป้าแล้ว
                    แค่รักษาระดับไว้
                  </>
                ) : null}
              </>
            ) : keep.length ? (
              <>ทุกด้านที่วัดแล้วถึงเป้า ฝึกทบทวนสม่ำเสมอเพื่อรักษาระดับ และลองด้านที่ยังไม่เคยวัด</>
            ) : (
              <>ยังมีข้อมูลน้อย ทำโหมดสอบจับเวลาเพิ่มอีกสักสองสามรอบเพื่อให้เห็นแนวโน้ม</>
            )}
          </p>

          <dl className="mt-6 grid grid-cols-3 gap-4 max-w-md">
            <Fig label="วันที่ฝึก (7 วัน)" value={week.days} />
            <Fig label="รอบ (7 วัน)" value={week.rounds} />
            <Fig label="ข้อ (30 วัน)" value={month.items.toLocaleString()} />
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
            <span className="text-text-dim">เป้าฝึก</span>
            <div className="inline-flex items-center rounded-lg border border-border">
              <button onClick={() => setTarget(target - 5)} className="w-9 h-9 text-text-dim hover:text-text" aria-label="ลดเป้า">
                −
              </button>
              <span className="w-10 text-center font-medium text-text tabular-nums">{target}</span>
              <button onClick={() => setTarget(target + 5)} className="w-9 h-9 text-text-dim hover:text-text" aria-label="เพิ่มเป้า">
                +
              </button>
            </div>
            <span className="text-xs text-text-dim max-w-xs">
              คะแนน 0–100 ที่ใช้แบ่ง "ฝึกเพิ่ม" กับ "รักษาระดับ" เป็นเป้าฝึกของเราเอง ไม่ใช่เกณฑ์ผ่านทางการ (SIAP ไม่เปิดเผยเกณฑ์)
            </span>
          </div>
        </div>
        <div className="relative flex h-40 sm:h-auto items-end justify-center bg-bg-card-hover border-t sm:border-t-0 sm:border-l border-border">
          <span className="relative -mb-1">
            <Mascot pose={!hasData ? 'hello' : focus.length ? 'think' : 'cheer'} size={150} />
          </span>
        </div>
      </section>

      {/* ── What to practise today ───────────────────────────────── */}
      {analysis.recommendations.length > 0 && (
        <section>
          <SectionTitle title="วันนี้ควรฝึก" meta="เลือกจากช่องว่างถึงเป้า และสิ่งที่ห่างไปนาน · ไม่ซ้ำด้าน" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {analysis.recommendations.map((r, i) => {
              const s = analysis.byTest.get(r.test)!;
              return (
                <div key={r.test} className="rounded-2xl bg-bg-card border border-border p-5 flex flex-col gap-3">
                  <div className="flex items-center gap-2 text-xs text-text-dim">
                    <span className="tabular-nums">{i + 1}</span>
                    <span>{domainDef(r.domain).thai}</span>
                    <StatusChip status={s.status} className="ml-auto" />
                  </div>
                  <div>
                    <div className="font-display text-lg font-medium text-text leading-snug">{testDef(r.test)?.thai}</div>
                    <div className="text-xs text-text-dim">{testDef(r.test)?.title}</div>
                  </div>
                  <p className="text-sm text-text">{r.reason}</p>
                  {s.diagnosis && <p className="text-sm text-text-dim">{DIAGNOSIS_TEXT[s.diagnosis]}</p>}
                  <button
                    onClick={() => onSelect(r.test)}
                    className="mt-auto self-start inline-flex items-center gap-2 rounded-xl bg-accent text-white px-4 h-10 text-sm font-medium hover:bg-[#0b4fbf]"
                  >
                    ฝึกเลย →
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ── Ability profile ──────────────────────────────────────── */}
      <section>
        <SectionTitle title="โปรไฟล์ความสามารถ" meta={`${DOMAINS.length} ด้าน · ระดับ 0–100 · ขีดตั้ง = เป้า ${target}`} />
        <div className="rounded-2xl bg-bg-card border border-border divide-y divide-border">
          {analysis.domains.map((d) => (
            <DomainRow key={d.domain} d={d} target={target} onSub={onSub} onSelect={onSelect} />
          ))}
        </div>
        <p className="mt-2 text-xs text-text-dim">
          ระดับของแต่ละด้านถ่วงน้ำหนักให้ชุดรูปแบบสอบจริง (Pro 1 / ข้อสอบเก่า) มากกว่าชุดฝึกพื้นฐาน · คิดจากรอบสอบจับเวลาเป็นหลัก
          ถ้ายังไม่มีจะใช้ความแม่นจากโหมดฝึกแทน
        </p>
      </section>

      {/* ── Pro 1 readiness ─────────────────────────────────────── */}
      <Pro1Readiness data={data} onSub={onSub} onSelect={onSelect} />

      {/* ── What aviation psychologists measure ─────────────────── */}
      <Explainer onNav={onNav} />
    </>
  );
}

function DomainRow({ d, target, onSub, onSelect }: { d: DomainStats; target: number; onSub: (s: string) => void; onSelect: (id: TestId) => void }) {
  const [open, setOpen] = useState(false);
  const def = domainDef(d.domain);
  const tests = d.tests.filter((t) => !isArchived(t.test) || t.rounds.length > 0);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full text-left px-4 md:px-6 py-4 grid grid-cols-[1fr_auto] md:grid-cols-[220px_1fr_150px] items-center gap-x-6 gap-y-2 hover:bg-bg-card-hover/60"
      >
        <div className="min-w-0">
          <div className="font-medium text-text">{def.thai}</div>
          <div className="text-xs text-text-dim">
            {def.label} · ทำแล้ว {d.tried}/{d.total} ชุด · {daysAgo(d.daysSince)}
          </div>
        </div>
        <div className="md:order-none order-last col-span-2 md:col-span-1">
          <LevelBar level={d.level} target={target} status={d.status} />
        </div>
        <div className="flex items-center justify-end gap-3">
          <TrendText delta={d.delta} className="hidden sm:inline" />
          <StatusChip status={d.status} />
          <span className={clsx('text-text-dim transition-transform', open && 'rotate-180')} aria-hidden>
            ▾
          </span>
        </div>
      </button>
      {open && (
        <div className="px-4 md:px-6 pb-5">
          <p className="text-sm text-text-dim max-w-3xl">
            <span className="text-text">{def.measures}</span> — {def.why}
          </p>
          <div className="mt-3 space-y-2">
            {tests.map((t) => (
              <TestRow key={t.test} s={t} target={target} onSub={onSub} onSelect={onSelect} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function TestRow({ s, target, onSub, onSelect, label }: { s: TestStats; target: number; onSub: (sub: string) => void; onSelect: (id: TestId) => void; label?: ReactNode }) {
  const def = testDef(s.test);
  return (
    <div className="rounded-xl border border-border bg-bg p-3 md:p-4 grid grid-cols-[1fr_auto] md:grid-cols-[1fr_120px_70px_120px_auto] items-center gap-x-4 gap-y-2">
      <div className="min-w-0">
        <div className="text-sm font-medium text-text truncate">
          {label}
          {def?.thai}
          {isArchived(s.test) && <span className="ml-1 text-xs font-normal text-text-dim">· ชุดเดิม</span>}
        </div>
        <div className="text-xs text-text-dim">
          {s.rounds.length ? `${s.rounds.length} รอบ · ${daysAgo(s.daysSince)}` : 'ยังไม่มีรอบที่บันทึก'}
          {s.levelFrom === 'practice' && ' · จากโหมดฝึก'}
          {s.provisional && ' · ประเมินเบื้องต้น'}
          {s.unsteady && ' · คะแนนยังไม่นิ่ง'}
        </div>
        {s.diagnosis && <div className="text-xs text-text mt-0.5">{DIAGNOSIS_TEXT[s.diagnosis]}</div>}
      </div>
      <div className="hidden md:block">
        <Sparkline rounds={s.basis} target={target} />
      </div>
      <div className="hidden md:flex flex-col items-end">
        <span className="font-display text-lg font-medium text-text tabular-nums leading-none">{s.level === null ? '—' : Math.round(s.level)}</span>
        <TrendText delta={s.delta} className="mt-1" />
      </div>
      <div className="flex md:justify-start justify-end">
        <StatusChip status={s.status} />
      </div>
      <div className="col-span-2 md:col-span-1 flex items-center gap-2 justify-end">
        {s.rounds.length > 0 && (
          <button onClick={() => onSub(s.test)} className="rounded-lg border border-border px-3 h-8 text-xs text-text hover:border-border-strong">
            รายละเอียด
          </button>
        )}
        <button onClick={() => onSelect(s.test)} className="rounded-lg bg-accent px-3 h-8 text-xs font-medium text-white hover:bg-[#0b4fbf]">
          ฝึก
        </button>
      </div>
    </div>
  );
}

function Pro1Readiness({ data, onSub, onSelect }: { data: Data; onSub: (s: string) => void; onSelect: (id: TestId) => void }) {
  const { analysis, sessions, target } = data;
  const sims = counted(sessions)
    .filter((s) => s.test === 'pro1-sim')
    .sort((a, b) => b.t - a.t)
    .slice(0, 5);
  const parts = (sim: string) => counted(sessions).filter((s) => s.sim === sim && s.test !== 'pro1-sim');
  return (
    <section>
      <SectionTitle title="ความพร้อม Pro 1" meta="7 พาร์ทตามลำดับในข้อสอบจริง (จากรีวิวผู้สอบ 1 คน)" />
      <div className="space-y-2">
        {PRO1_PARTS.map((p) => (
          <TestRow
            key={p.id}
            s={analysis.byTest.get(p.testId)!}
            target={target}
            onSub={onSub}
            onSelect={onSelect}
            label={<span className="mr-2 text-text-dim tabular-nums">{p.order}.</span>}
          />
        ))}
      </div>
      <div className="mt-6">
        <h3 className="font-medium text-text">จำลองสอบทั้งชุดล่าสุด</h3>
        {sims.length === 0 ? (
          <p className="mt-1 text-sm text-text-dim">
            ยังไม่มี —{' '}
            <button onClick={() => onSelect('pro1-sim')} className="text-accent hover:underline underline-offset-4">
              ลองจำลองสอบ 7 พาร์ท
            </button>{' '}
            เพื่อดูว่าทำต่อเนื่องได้ไหม และพาร์ทไหนตกเมื่อเหนื่อย
          </p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-text-dim">
                  <th className="py-2 pr-4 font-normal">วันที่</th>
                  <th className="py-2 pr-4 font-normal">รวม</th>
                  {PRO1_PARTS.map((p) => (
                    <th key={p.id} className="py-2 pr-3 font-normal whitespace-nowrap" title={p.title}>
                      {p.order}. {p.thai}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sims.map((s) => {
                  const ps = parts(s.sim ?? '');
                  return (
                    <tr key={s.id}>
                      <td className="py-2 pr-4 text-text-dim whitespace-nowrap">{new Date(s.t).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</td>
                      <td className="py-2 pr-4 font-medium text-text tabular-nums">{Math.round(sessionScore(s))}</td>
                      {PRO1_PARTS.map((p) => {
                        const x = ps.find((q) => q.test === p.testId);
                        return (
                          <td key={p.id} className="py-2 pr-3 tabular-nums text-text">
                            {x ? Math.round(sessionScore(x)) : <span className="text-text-dim">—</span>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function Explainer({ onNav }: { onNav: (m: Mode) => void }) {
  return (
    <section>
      <details className="group rounded-2xl border border-border bg-bg-card p-5 md:p-6">
        <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
          <div>
            <h2 className="font-display text-xl font-medium text-text">นักจิตวิทยาการบินวัดอะไร และควรฝึกแต่ละด้านอย่างไร</h2>
            <p className="text-sm text-text-dim mt-0.5">อิงแบบทดสอบของ SIAP และคู่มือรับสมัครนักบินการบินไทย</p>
          </div>
          <span className="ml-auto shrink-0 text-sm text-accent">
            <span className="group-open:hidden">อ่าน ▾</span>
            <span className="hidden group-open:inline">ซ่อน ▴</span>
          </span>
        </summary>
        <div className="mt-5 space-y-6 text-sm leading-relaxed">
          <div className="grid gap-3 md:grid-cols-2 text-text-dim">
            <p>
              <span className="text-text font-medium">คะแนนเทียบกับคนอื่น ไม่ใช่เทียบกับเกณฑ์</span> — SIAP แปลงคะแนนแต่ละแบบทดสอบเป็นคะแนนมาตรฐาน
              เทียบกับผู้สมัครรุ่นเดียวกัน และไม่เปิดเผยเกณฑ์ผ่าน ไม่มีด้านไหนต้องได้เต็ม แต่การมีด้านที่ต่ำมากด้านเดียวเป็นความเสี่ยง
              เป้าหมายของการฝึกจึงเป็น "ไม่มีจุดอ่อนชัด ๆ" มากกว่า "เก่งสุดด้านเดียว"
            </p>
            <p>
              <span className="text-text font-medium">ฝึกแล้วคะแนนขึ้นเร็วช่วงแรก แล้วทรงตัว</span> — งานวิจัยเรื่องการสอบซ้ำพบว่าคะแนนเพิ่มชัดในไม่กี่รอบแรก
              จากความคุ้นเคยกับรูปแบบ แล้วจะคงที่ เมื่อทรงตัวที่ระดับสูงแล้วให้เปลี่ยนเป็นโหมดรักษาระดับ และเอาเวลาไปฝึกด้านที่ยังต่ำ
            </p>
            <p>
              <span className="text-text font-medium">ความเร็วกับความแม่นแยกกันดู</span> — ข้อสอบจริงจับเวลาและหักคะแนนเมื่อตอบผิด
              ถ้าแม่นแต่ทำไม่ทันให้ฝึกเร่งความเร็ว ถ้าทำทันแต่ผิดเยอะให้ช้าลงและตัดตัวเลือกก่อนตอบ ระบบจะบอกให้ในแต่ละชุด
            </p>
            <p>
              <span className="text-text font-medium">ความถี่ที่แนะนำ</span> — ด้านที่ต้องฝึกเพิ่ม: ทุกวัน วันละ 1–2 รอบสั้น ๆ ·
              ด้านที่รักษาระดับ: สอบจับเวลาสัปดาห์ละครั้ง · ก่อนสอบจริง 2–3 สัปดาห์: จำลองสอบทั้งชุดสัปดาห์ละครั้งเพื่อฝึกความอึด
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {DOMAINS.map((d) => (
              <div key={d.id} className="rounded-xl border border-border bg-bg p-4">
                <div className="font-medium text-text">
                  {d.thai} <span className="text-xs font-normal text-text-dim">· {d.basis}</span>
                </div>
                <p className="mt-1 text-text-dim">
                  <span className="text-text">วัด:</span> {d.measures}
                </p>
                <p className="mt-1 text-text-dim">
                  <span className="text-text">ทำไมนักบินต้องมี:</span> {d.why}
                </p>
                <ul className="mt-2 list-disc pl-5 text-text-dim space-y-1">
                  {d.tips.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="text-xs text-text-dim">
            ที่มา: Lager, Sorjonen & Melin (2024) Frontiers in Psychology 15:1402645 · คู่มือรับสมัครนักบินการบินไทย 2017 · งานวิจัยเรื่อง retest
            effect ในแบบทดสอบความสามารถ (เช่น Hausknecht et al., 2007) —{' '}
            <button onClick={() => onNav('about-siap')} className="text-accent hover:underline underline-offset-4">
              อ่านเรื่อง SIAP เพิ่มเติม
            </button>
          </p>
        </div>
      </details>
    </section>
  );
}

function Fig({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-text-dim">{label}</dt>
      <dd className="font-display text-2xl font-medium text-text mt-0.5">{value}</dd>
    </div>
  );
}

