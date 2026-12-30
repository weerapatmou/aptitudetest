import type { ReactNode } from 'react';
import clsx from 'clsx';
import { DIAGNOSIS_TEXT, accuracy, completion, perMinute, sessionScore } from '@/shared/progress/analytics';
import { domainDef, isArchived } from '@/shared/progress/domains';
import { setCounted } from '@/shared/progress/sessions';
import type { Session, SkipReason } from '@/shared/progress/sessionLog';
import type { TestId } from '../home/catalog';
import { StatusChip, TrendChart, TrendText, type ChartSeries } from './charts';
import { SectionTitle, daysAgo, testDef } from './ui';
import { readLegacy, type useProgressData } from './useProgressData';

const MODE_TEXT: Record<Session['mode'], string> = { exam: 'สอบจับเวลา', sim: 'จำลองสอบ', practice: 'ฝึก' };
const WHY_TEXT: Record<SkipReason, string> = { disturbed: 'ถูกรบกวน', tech: 'เครื่อง/เน็ต', trial: 'แค่ลองดู', other: 'อื่น ๆ' };

const fmtDate = (t: number) => new Date(t).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
const fmtDateTime = (t: number) =>
  new Date(t).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);
const fmtSec = (s?: number) => (s === undefined ? '—' : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`);

export function TestDetail({
  test,
  data,
  onSelect,
}: {
  test: TestId;
  data: ReturnType<typeof useProgressData>;
  onSelect: (id: TestId) => void;
}) {
  const { analysis, sessions, target } = data;
  const s = analysis.byTest.get(test);
  const def = testDef(test);
  const all = sessions.filter((x) => x.test === test).sort((a, b) => a.t - b.t);
  const legacy = readLegacy(test);

  if (!s) return <p className="text-text-dim">ไม่พบแบบทดสอบนี้</p>;

  const rounds = s.rounds;
  const timed = rounds.filter((r) => r.mode !== 'practice');
  const scoreSeries: ChartSeries[] = [
    {
      id: 'timed',
      label: 'สอบจับเวลา · คะแนนหักตอบผิด',
      color: 'var(--accent)',
      kind: 'line',
      points: rounds.flatMap((r, i) => (r.mode !== 'practice' ? [{ i, v: sessionScore(r) }] : [])),
    },
    {
      id: 'practice',
      label: 'ฝึก · ความแม่น',
      color: '#7e9fd6',
      kind: 'dots',
      points: rounds.flatMap((r, i) => (r.mode === 'practice' ? [{ i, v: sessionScore(r) }] : [])),
    },
  ].filter((x) => x.points.length > 0) as ChartSeries[];

  const splitSeries: ChartSeries[] = [
    { id: 'acc', label: 'ความแม่น (ถูก ÷ ที่ตอบ)', color: '#257de0', kind: 'line', points: timed.map((r, i) => ({ i, v: (accuracy(r) ?? 0) * 100 })) },
    { id: 'done', label: 'ทำทัน (ที่ตอบ ÷ ทั้งหมด)', color: '#f47230', kind: 'line', points: timed.map((r, i) => ({ i, v: completion(r) * 100 })) },
  ];

  const tipFor = (r: Session) => (
    <>
      <div className="text-text font-medium">
        {Math.round(sessionScore(r))} <span className="font-normal text-text-dim">· {MODE_TEXT[r.mode]}</span>
      </div>
      <div>{fmtDateTime(r.t)}</div>
      <div className="tabular-nums">
        ถูก {r.r} · ผิด {r.w}
        {r.b ? ` · เว้น ${r.b}` : ''} / {r.n}
      </div>
      {r.sec !== undefined && <div>เวลา {fmtSec(r.sec)}</div>}
    </>
  );

  return (
    <>
      <section className="rounded-2xl bg-bg-card border border-border p-6 md:p-8">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0">
            <div className="text-sm text-text-dim">
              {s.domain ? domainDef(s.domain).thai : ''}
              {isArchived(test) && ' · ชุดเดิม'}
            </div>
            <h1 className="font-display text-3xl font-medium text-text leading-tight">{def?.thai}</h1>
            <div className="text-sm text-text-dim">{def?.title}</div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <StatusChip status={s.status} />
            <button onClick={() => onSelect(test)} className="rounded-xl bg-accent px-5 h-11 font-medium text-white hover:bg-[#0b4fbf]">
              ฝึกชุดนี้ →
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <Fig label={`ระดับ${s.levelFrom === 'practice' ? ' (จากโหมดฝึก)' : ''}`} value={s.level === null ? '—' : Math.round(s.level)} sub={`เป้า ${target}`} />
          <Fig label="แนวโน้ม" value={<TrendText delta={s.delta} className="!text-base" />} sub="3 รอบล่าสุดเทียบก่อนหน้า" />
          <Fig label="ดีที่สุด" value={s.best === null ? '—' : Math.round(s.best)} />
          <Fig label="ความแม่น" value={pct(s.recentAccuracy)} sub="3 รอบสอบล่าสุด" />
          <Fig label="ทำทัน" value={pct(s.recentCompletion)} sub="3 รอบสอบล่าสุด" />
          <Fig label="รอบที่นับ" value={rounds.length} sub={daysAgo(s.daysSince)} />
        </dl>
        {(s.diagnosis || s.unsteady || s.provisional) && (
          <ul className="mt-4 space-y-1 text-sm text-text">
            {s.diagnosis && <li>{DIAGNOSIS_TEXT[s.diagnosis]}</li>}
            {s.unsteady && <li className="text-text-dim">คะแนนแต่ละรอบยังแกว่งมาก — ทำซ้ำอีกหลายรอบก่อนสรุประดับ</li>}
            {s.provisional && <li className="text-text-dim">มีรอบเดียว ระดับนี้เป็นการประเมินเบื้องต้น</li>}
          </ul>
        )}
      </section>

      {rounds.length > 0 && (
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-bg-card border border-border p-5">
            <h2 className="font-medium text-text">คะแนนแต่ละรอบ</h2>
            <p className="text-xs text-text-dim mb-3">0–100 · เรียงตามลำดับรอบ</p>
            <TrendChart
              series={scoreSeries}
              count={rounds.length}
              target={target}
              xLabel={(i) => fmtDate(rounds[i]!.t)}
              tip={(i) => tipFor(rounds[i]!)}
              ariaLabel={`คะแนน ${rounds.length} รอบของ ${def?.thai} ตารางรอบอยู่ด้านล่าง`}
            />
          </div>
          {timed.length >= 2 ? (
            <div className="rounded-2xl bg-bg-card border border-border p-5">
              <h2 className="font-medium text-text">ความแม่นกับความเร็ว</h2>
              <p className="text-xs text-text-dim mb-3">เฉพาะรอบสอบจับเวลา · คะแนนต่ำเพราะทำไม่ทันหรือเพราะตอบผิด</p>
              <TrendChart
                series={splitSeries}
                count={timed.length}
                xLabel={(i) => fmtDate(timed[i]!.t)}
                tip={(i) => {
                  const r = timed[i]!;
                  return (
                    <>
                      <div className="text-text">{fmtDateTime(r.t)}</div>
                      <div className="tabular-nums">ความแม่น {pct(accuracy(r))}</div>
                      <div className="tabular-nums">ทำทัน {pct(completion(r))}</div>
                      {perMinute(r) !== null && <div className="tabular-nums">{perMinute(r)} ข้อ/นาที</div>}
                    </>
                  );
                }}
                ariaLabel="ความแม่นและสัดส่วนที่ทำทันของรอบสอบจับเวลา ตารางรอบอยู่ด้านล่าง"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border-strong p-5 text-sm text-text-dim flex items-center">
              ทำโหมดสอบจับเวลาอย่างน้อย 2 รอบ เพื่อดูว่าคะแนนหายไปกับการทำไม่ทันหรือการตอบผิด
            </div>
          )}
        </section>
      )}

      <section>
        <SectionTitle title="ทุกรอบ" meta="กด “ไม่นับ” กับรอบที่มีปัญหา ระดับและแนวโน้มจะคิดใหม่ทันที" />
        {all.length === 0 ? (
          <p className="text-sm text-text-dim">ยังไม่มีรอบที่บันทึก</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-bg-card">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-text-dim border-b border-border">
                  <Th>วันที่</Th>
                  <Th>โหมด</Th>
                  <Th right>คะแนน</Th>
                  <Th right>ถูก / ผิด / เว้น</Th>
                  <Th right>ความแม่น</Th>
                  <Th right>เวลา</Th>
                  <Th>สถิติ</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {all
                  .slice()
                  .reverse()
                  .map((r) => (
                    <tr key={r.id} className={clsx(r.x && 'text-text-dim')}>
                      <Td>{fmtDateTime(r.t)}</Td>
                      <Td>
                        {MODE_TEXT[r.mode]}
                        {r.lvl ? <span className="text-xs text-text-dim"> · {r.lvl}</span> : null}
                      </Td>
                      <Td right>
                        <span className={clsx('font-medium tabular-nums', r.x ? 'line-through' : 'text-text')}>{Math.round(sessionScore(r))}</span>
                      </Td>
                      <Td right>
                        <span className="tabular-nums">
                          {r.r} / {r.w} / {r.b}
                          <span className="text-text-dim"> จาก {r.n}</span>
                        </span>
                      </Td>
                      <Td right>
                        <span className="tabular-nums">{pct(accuracy(r))}</span>
                      </Td>
                      <Td right>
                        <span className="tabular-nums">
                          {fmtSec(r.sec)}
                          {r.lim ? <span className="text-text-dim"> / {fmtSec(r.lim)}</span> : null}
                        </span>
                      </Td>
                      <Td>
                        <button
                          onClick={() => setCounted(r.id, !!r.x, r.x ? undefined : 'other')}
                          className="rounded-lg border border-border px-2.5 h-7 text-xs text-text hover:border-border-strong whitespace-nowrap"
                          title={r.sim ? 'รอบนี้เป็นส่วนหนึ่งของการจำลองสอบ จะเปลี่ยนทั้งชุด' : undefined}
                        >
                          {r.x ? `ไม่นับ${r.why ? ` (${WHY_TEXT[r.why]})` : ''} · นับกลับ` : 'ไม่นับรอบนี้'}
                        </button>
                      </Td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
        {legacy.total > 0 && (
          <p className="mt-3 text-xs text-text-dim">
            คะแนนสะสมทั้งหมดของชุดนี้ (รวมช่วงก่อนเริ่มเก็บประวัติรายรอบ): ถูก {legacy.correct.toLocaleString()} จาก {legacy.total.toLocaleString()} ข้อ (
            {Math.round((legacy.correct / legacy.total) * 100)}%) — ไม่นำมาคิดแนวโน้ม เพราะไม่รู้ว่าทำวันไหน
          </p>
        )}
      </section>
    </>
  );
}

function Fig({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div>
      <dt className="text-xs text-text-dim">{label}</dt>
      <dd className="font-display text-2xl font-medium text-text mt-0.5 leading-tight">{value}</dd>
      {sub && <dd className="text-xs text-text-dim">{sub}</dd>}
    </div>
  );
}

function Th({ children, right }: { children: ReactNode; right?: boolean }) {
  return <th className={clsx('px-3 py-2.5 font-normal whitespace-nowrap', right && 'text-right')}>{children}</th>;
}

function Td({ children, right }: { children: ReactNode; right?: boolean }) {
  return <td className={clsx('px-3 py-2.5 whitespace-nowrap', right && 'text-right')}>{children}</td>;
}
