import clsx from 'clsx';
import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mascot } from '@/shared/brand/Mascot';
import { TECH_CARDS, TECH_CAT_LABEL, type TechCat } from './data/techQA';
import { LEITNER_MAX, leitnerMark, useTechBoxes } from './store';
import { InterviewShell, Card, Chip, Segmented, btnPrimary, btnSecondary, btnSmall, type Nav } from './ui';

// Technical Q&A flashcards with a Leitner box per card: "รู้แล้ว" moves a
// card up a box, "ทวนอีก" sends it back to box 1. The deck always shows the
// lowest boxes first.

type CatFilter = TechCat | 'all';
const CATS = Object.keys(TECH_CAT_LABEL) as TechCat[];

function shuffled<T>(xs: T[], seed: number): T[] {
  const a = [...xs];
  let s = seed || 1;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export function TechQA({ onHome, onNav }: { onHome: () => void; onNav: Nav }) {
  const [boxes, setBoxes] = useTechBoxes();
  const [cat, setCat] = useState<CatFilter>('all');
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [seed, setSeed] = useState(1);
  const [flipped, setFlipped] = useState(false);
  const [showList, setShowList] = useState(false);
  const reduced = useReducedMotion();

  const pool = useMemo(() => TECH_CARDS.filter((c) => cat === 'all' || c.cat === cat), [cat]);
  // Order once per filter/shuffle; boxes only decide which comes first.
  const order = useMemo(() => shuffled(pool, seed), [pool, seed]);
  const box = (id: string) => boxes[id] ?? 1;
  const due = order.filter((c) => box(c.id) < LEITNER_MAX);
  const deck = [...due].sort((a, b) => box(a.id) - box(b.id));
  const card = deck[0];
  const known = pool.length - due.length;
  const counts = Array.from({ length: LEITNER_MAX }, (_, i) => pool.filter((c) => box(c.id) === i + 1).length);

  const mark = (k: boolean) => {
    if (!card) return;
    setBoxes((b) => leitnerMark(b, card.id, k));
    setFlipped(false);
  };

  return (
    <InterviewShell current="interview-tech" title="Technical Q&A" onHome={onHome} onNav={onNav} wide>
      <div className="grid lg:grid-cols-[1fr_280px] gap-6 lg:gap-8">
        <div className="space-y-6 min-w-0">
          <div className="flex items-start gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight">Technical Q&A</h1>
              <p className="mt-2 text-text-dim leading-relaxed max-w-2xl">
                {TECH_CARDS.length} คำถามเทคนิคที่ผู้สอบเล่าว่าเจอในรอบกัปตันและข้อเขียนเทคนิค: Nav/ATC อุตุฯ อากาศพลศาสตร์ เครื่องวัด และกฎการบิน ตอบในใจก่อน แล้วพลิกดูเฉลย
              </p>
            </div>
            <Mascot pose="think" size={80} className="hidden md:inline-block shrink-0 ml-auto" />
          </div>

          <div className="flex flex-wrap gap-3 items-center">
            <Segmented<CatFilter>
              label="หมวด"
              value={cat}
              onChange={(v) => {
                setCat(v);
                setFlipped(false);
              }}
              options={[{ value: 'all', label: 'ทั้งหมด' }, ...CATS.map((c) => ({ value: c, label: TECH_CAT_LABEL[c].th }))]}
            />
            <Segmented label="ภาษา" value={lang} onChange={setLang} options={[{ value: 'th', label: 'ไทย' }, { value: 'en', label: 'EN' }]} />
          </div>

          {card ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm text-text-dim">
                <Chip>{TECH_CAT_LABEL[card.cat][lang]}</Chip>
                <span>กล่อง {box(card.id)}/{LEITNER_MAX}</span>
                <span className="ml-auto tabular-nums">เหลือ {deck.length} ใบ</span>
              </div>
              <button
                onClick={() => setFlipped((f) => !f)}
                aria-pressed={flipped}
                aria-label={flipped ? 'ดูคำถาม' : 'พลิกดูเฉลย'}
                className="relative block w-full min-h-[16rem] [perspective:1200px] text-left"
              >
                <motion.span
                  className="absolute inset-0 [transform-style:preserve-3d]"
                  animate={{ rotateY: flipped ? 180 : 0 }}
                  transition={reduced ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="absolute inset-0 rounded-2xl border border-border bg-bg-card p-6 flex flex-col justify-center [backface-visibility:hidden]">
                    <span className="text-xs text-text-dim mb-2">คำถาม</span>
                    <span className="font-display text-2xl leading-snug text-text">{card.q[lang]}</span>
                    <span className="mt-4 text-xs text-text-dim">{lang === 'th' ? card.q.en : card.q.th}</span>
                    <span className="mt-auto pt-4 text-sm text-accent">แตะเพื่อพลิกดูเฉลย</span>
                  </span>
                  <span className="absolute inset-0 rounded-2xl border border-accent/40 bg-bg-card-hover p-6 flex flex-col overflow-auto [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span className="text-xs text-accent mb-2">เฉลย</span>
                    <span className="text-lg leading-relaxed text-text">{card.a[lang]}</span>
                    {card.why && <span className="mt-3 text-sm leading-relaxed text-text-dim">{card.why[lang]}</span>}
                  </span>
                </motion.span>
              </button>
              <div className="flex flex-wrap gap-2">
                <button className={btnSecondary} onClick={() => mark(false)}>
                  ทวนอีก
                </button>
                <button className={btnPrimary} onClick={() => mark(true)}>
                  รู้แล้ว
                </button>
                <button className={clsx(btnSmall, 'ml-auto self-center')} onClick={() => setSeed((s) => s + 1)}>
                  สลับลำดับ
                </button>
              </div>
            </div>
          ) : (
            <Card className="text-center space-y-3">
              <Mascot pose="cheer" size={96} />
              <p className="text-text">ครบทุกใบในหมวดนี้แล้ว (อยู่ในกล่องสุดท้ายหมด)</p>
              <button
                className={btnSecondary}
                onClick={() => setBoxes((b) => Object.fromEntries(Object.entries(b).filter(([id]) => !pool.some((c) => c.id === id))))}
              >
                เริ่มหมวดนี้ใหม่
              </button>
            </Card>
          )}

          <div>
            <button className="text-sm text-accent hover:underline" onClick={() => setShowList((s) => !s)} aria-expanded={showList}>
              {showList ? 'ซ่อนรายการทั้งหมด' : `อ่านทั้งหมด ${pool.length} ข้อแบบรายการ`}
            </button>
            {showList && (
              <ol className="mt-3 space-y-2">
                {pool.map((c) => (
                  <li key={c.id} className="rounded-2xl border border-border bg-bg-card p-4 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="font-medium text-text flex-1">{c.q[lang]}</span>
                      <span className="text-xs text-text-dim shrink-0">กล่อง {box(c.id)}</span>
                    </div>
                    <p className="mt-1 text-text">{c.a[lang]}</p>
                    {c.why && <p className="mt-1 text-text-dim">{c.why[lang]}</p>}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>

        <aside className="space-y-3 lg:sticky lg:top-32 self-start">
          <Card className="space-y-3 !p-4">
            <div className="text-sm font-medium">ความคืบหน้า</div>
            <div className="text-sm text-text-dim">
              รู้แล้ว <span className="tabular-nums text-text font-medium">{known}</span>/{pool.length}
            </div>
            <div className="flex items-end gap-1.5 h-24" aria-label="จำนวนใบในแต่ละกล่อง">
              {counts.map((n, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full rounded-t-md bg-accent" style={{ height: `${pool.length ? Math.max(4, (n / pool.length) * 80) : 4}px`, opacity: 0.35 + (i / (LEITNER_MAX - 1)) * 0.65 }} />
                  <span className="text-[11px] text-text-dim tabular-nums">{n}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-text-dim">กล่อง 1 → {LEITNER_MAX} จากซ้ายไปขวา กล่องสุดท้ายคือรู้แล้ว ระบบแสดงกล่องต่ำก่อนเสมอ</p>
          </Card>
          <Card className="space-y-2 !p-4 text-sm">
            <div className="font-medium">ตอบในห้องสัมภาษณ์อย่างไร</div>
            <ul className="space-y-1 text-text-dim list-disc pl-4">
              <li>ตอบนิยามสั้น ๆ ก่อน แล้วค่อยขยาย 1 ประโยค</li>
              <li>ไม่รู้ให้บอกตรง ๆ ว่าไม่แน่ใจ แล้วบอกว่าจะหาคำตอบจากที่ไหน อย่าเดา</li>
              <li>ใช้คำศัพท์ภาษาอังกฤษตามจริง เช่น transition level, QNH</li>
            </ul>
          </Card>
        </aside>
      </div>
    </InterviewShell>
  );
}
