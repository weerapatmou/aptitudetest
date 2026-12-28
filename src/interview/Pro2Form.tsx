import clsx from 'clsx';
import { useEffect, useState, type ReactNode } from 'react';
import { Mascot } from '@/shared/brand/Mascot';
import { FORM_CHECKLIST, FORM_FIELDS, FORM_TITLE, type FormField } from './data/pro2Form';
import { emptyForm, setLaunch, useForm, type FormState, type TimelineRow } from './store';
import { InterviewShell, Card, Chip, btnPrimary, btnSecondary, btnSmall, type Nav } from './ui';

const TIMER_MIN = 20;

export function Pro2Form({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [form, setForm] = useForm();
  const [showReported, setShowReported] = useState(() => FORM_FIELDS.some((f) => f.kind === 'reported' && form.fields[f.id]?.trim()));
  const [timerEnd, setTimerEnd] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timerEnd === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [timerEnd]);

  const left = timerEnd === null ? null : Math.max(0, Math.round((timerEnd - now) / 1000));
  const patch = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p, submittedAt: p.submittedAt ?? f.submittedAt }));
  const setField = (id: string, v: string) => setForm((f) => ({ ...f, fields: { ...f.fields, [id]: v } }));
  const setRow = (i: number, p: Partial<TimelineRow>) => setForm((f) => ({ ...f, rows: f.rows.map((r, k) => (k === i ? { ...r, ...p } : r)) }));

  const fields = FORM_FIELDS.filter((f) => f.kind === 'official' || showReported);
  const filled = fields.filter((f) => form.fields[f.id]?.trim()).length;
  const rowsFilled = form.rows.filter((r) => r.desc.trim()).length;

  const submit = () => {
    setTimerEnd(null);
    patch({ submittedAt: Date.now() });
    window.setTimeout(() => document.getElementById('form-checklist')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  return (
    <InterviewShell current="interview-form" title="ฟอร์ม Pro 2" onHome={onHome} onNav={onNav}>
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <div>
            <h1 className="font-display text-3xl font-medium">ฟอร์มหลังกิจกรรมกลุ่ม</h1>
            <p className="mt-2 text-text-dim leading-relaxed">
              หลัง Pro 2 ผู้สอบจะเขียนฟอร์มนี้ด้วยภาษาอังกฤษ แล้วนักจิตใช้ซักใน Pro 3 ทุกบรรทัด ลองเขียนจริงแบบจับเวลา แล้วกด “เริ่ม Pro 3 จากฟอร์มนี้” เพื่อฝึกถูกซัก
            </p>
          </div>
          <div className="hidden sm:block shrink-0">
            <Mascot pose="think" size={80} />
          </div>
        </div>

        <Card className="flex flex-wrap items-center gap-3 justify-between">
          <div className="text-sm text-text-dim">
            เขียนแล้ว {filled}/{fields.length} ข้อ · ไทม์ไลน์ {rowsFilled} บรรทัด · บันทึกอัตโนมัติในเบราว์เซอร์นี้
          </div>
          <div className="flex items-center gap-2">
            {left !== null ? (
              <>
                <span className={clsx('tabular-nums font-medium', left <= 120 && 'text-accent-warm')} aria-live="polite">
                  {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
                </span>
                <button className={btnSmall} onClick={() => setTimerEnd(null)}>
                  หยุดเวลา
                </button>
              </>
            ) : (
              <button className={btnSmall} onClick={() => setTimerEnd(Date.now() + TIMER_MIN * 60_000)}>
                จับเวลา {TIMER_MIN} นาที
              </button>
            )}
          </div>
        </Card>

        {/* The paper form */}
        <div className="rounded-2xl bg-white border border-border-strong p-5 md:p-8 space-y-6 text-[15px]">
          <div className="text-center font-display text-xl font-medium">{FORM_TITLE}</div>
          <div className="grid sm:grid-cols-[1fr_200px] gap-4">
            <Line label="Name">
              <input className={inputCls} value={form.name} onChange={(e) => patch({ name: e.target.value })} placeholder="(ใช้ชื่อเล่นก็ได้ ไม่ต้องใส่ข้อมูลจริง)" />
            </Line>
            <Line label="Birthday">
              <input className={inputCls} value={form.birthday} onChange={(e) => patch({ birthday: e.target.value })} placeholder="DD/MM/YYYY" />
            </Line>
          </div>

          <div>
            <div className="font-medium">What you have done after high school</div>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-sm">
                <thead>
                  <tr className="text-left text-text-dim">
                    <th className="w-20 font-normal pb-1">Year</th>
                    <th className="w-20 font-normal pb-1">to Year</th>
                    <th className="font-normal pb-1">Education / work</th>
                  </tr>
                </thead>
                <tbody>
                  {form.rows.map((r, i) => (
                    <tr key={i} className="border-t border-border">
                      <td className="pr-2 py-1">
                        <input className={cellCls} value={r.from} onChange={(e) => setRow(i, { from: e.target.value })} aria-label={`Year from, row ${i + 1}`} inputMode="numeric" />
                      </td>
                      <td className="pr-2 py-1">
                        <input className={cellCls} value={r.to} onChange={(e) => setRow(i, { to: e.target.value })} aria-label={`Year to, row ${i + 1}`} inputMode="numeric" />
                      </td>
                      <td className="py-1">
                        <input className={cellCls} value={r.desc} onChange={(e) => setRow(i, { desc: e.target.value })} aria-label={`What did you do, row ${i + 1}`} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <ol className="space-y-5">
            {fields.map((f, i) => (
              <FieldRow key={f.id} n={i + 1} field={f} value={form.fields[f.id] ?? ''} onChange={(v) => setField(f.id, v)} />
            ))}
          </ol>
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={showReported} onChange={(e) => setShowReported(e.target.checked)} className="mt-1 accent-[var(--color-accent)]" />
          <span>
            เพิ่มข้อที่มีรายงานว่าเคยอยู่ในฟอร์มปีอื่น (ไม่อยู่ในฟอร์มจริงที่เรามี แต่ฝึกไว้ไม่เสียหาย)
          </span>
        </label>

        <div className="flex flex-wrap gap-3">
          <button className={btnPrimary} onClick={submit} disabled={filled === 0}>
            ส่งฟอร์ม
          </button>
          <button
            className={btnSecondary}
            disabled={filled === 0 && rowsFilled === 0}
            onClick={() => {
              setLaunch({ kind: 'form' });
              onNav('interview-mock');
            }}
          >
            เริ่ม Pro 3 จากฟอร์มนี้ →
          </button>
          <button
            className={btnSmall}
            onClick={() => {
              if (window.confirm('ล้างฟอร์มทั้งหมด?')) setForm(emptyForm());
            }}
          >
            ล้างฟอร์ม
          </button>
        </div>

        {form.submittedAt && (
          <Card className="space-y-3 scroll-mt-28">
            <div id="form-checklist" className="font-display text-xl font-medium scroll-mt-28">
              ก่อนเข้า Pro 3: เช็กฟอร์มของคุณ
            </div>
            <ul className="space-y-2 text-sm leading-relaxed">
              {FORM_CHECKLIST.map((c) => (
                <li key={c} className="flex gap-2">
                  <span className="text-accent">✓</span>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <p className="text-sm text-text-dim">
              ทดสอบตัวเอง: อ่านแต่ละข้อแล้วถามว่า “Why?” “Give me an example.” “What did you learn?” ถ้าตอบต่อไม่ได้ 3 ชั้น ให้แก้ข้อนั้น
            </p>
            <button
              className={btnPrimary}
              onClick={() => {
                setLaunch({ kind: 'form' });
                onNav('interview-mock');
              }}
            >
              เริ่ม Pro 3 จากฟอร์มนี้
            </button>
          </Card>
        )}
      </div>
    </InterviewShell>
  );
}

const inputCls = 'w-full border-b border-border-strong bg-transparent px-1 py-1 outline-none focus:border-accent';
const cellCls = 'w-full rounded border border-transparent bg-transparent px-1 py-1 outline-none hover:border-border focus:border-accent';

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex items-end gap-2">
      <span className="shrink-0 font-medium">{label}:</span>
      {children}
    </label>
  );
}

function FieldRow({ n, field, value, onChange }: { n: number; field: FormField; value: string; onChange: (v: string) => void }) {
  return (
    <li>
      <label className="block">
        <span className="font-medium">
          {n}. {field.label}
        </span>
        {field.kind === 'reported' && (
          <span className="ml-2 align-middle">
            <Chip tone="warm">รายงานจากปีอื่น</Chip>
          </span>
        )}
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={Math.max(2, field.lines)}
          className="mt-2 w-full resize-y rounded-lg border border-border bg-transparent px-3 py-2 leading-7 outline-none focus:border-accent"
          style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 27px, var(--color-border) 27px 28px)', backgroundPositionY: '8px' }}
        />
      </label>
    </li>
  );
}
