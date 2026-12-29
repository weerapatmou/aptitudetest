import { useState } from 'react';
import { PageTitle } from '@/shared/layout';
import { ORDER, type LessonMap } from './content';
import { useT, type Strings } from './i18n';
import type { EnNav } from './index';
import { openLesson } from './MapPage';
import { Practice } from './Practice';
import { plain } from './Rich';
import { enPath } from './route';
import { currentStreak, loadDaily, loadProgress, logDaily, record, status, ymd, type DailyLog } from './store';
import type { Question } from './types';
import { btnPrimary, btnSecondary, Card } from './ui';

const shuffle = <T,>(a: T[]) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/**
 * Build today's 10 items, as the original Daily Mix did: due lessons first,
 * then the weakest / most recent studied ones, one item per lesson per round.
 * Contrast pairs also become "which sentence gives this feeling?" items.
 */
export function buildDaily(lessons: LessonMap, t: Strings, now = new Date()) {
  const p = loadProgress();
  const due = ORDER.filter((id) => status(id, p, now) === 'due' && lessons[id]);
  const studied = ORDER.filter((id) => p.lessons[id] && lessons[id]).sort(
    (a, b) => (p.lessons[a].best ?? 0) - (p.lessons[b].best ?? 0) || String(p.lessons[b].done).localeCompare(String(p.lessons[a].done)),
  );
  const src = [...due, ...studied.filter((id) => !due.includes(id))];
  const picked: Question[] = [];
  const owner: string[] = [];
  let round = 0;
  let added = 1;
  while (picked.length < 10 && added && round < 12) {
    added = 0;
    for (const id of src) {
      if (picked.length >= 10) break;
      const L = lessons[id];
      const pool: Question[] = [...(L.practice ?? [])];
      (L.contrast ?? []).forEach((c) => {
        const flip = Math.random() < 0.5;
        pool.push({ type: 'choose', q: `${t.whichFits}: ${plain(flip ? c.bf : c.af)}`, options: [c.a, c.b], answer: flip ? 1 : 0, why: c.tip ?? '' });
      });
      const fresh = shuffle(pool).find((x) => !picked.includes(x));
      if (fresh) {
        picked.push(fresh);
        owner.push(id);
        added++;
      }
    }
    round++;
  }
  return { picked, owner, due, studied };
}

/** Score a Daily Mix round per lesson: a miss sends it back to tomorrow, all right on a due lesson moves it up. */
export function scoreDaily(owner: string[], results: boolean[], due: string[]) {
  const per: Record<string, { ok: number; n: number }> = {};
  owner.forEach((id, i) => {
    per[id] ??= { ok: 0, n: 0 };
    per[id].n++;
    if (results[i]) per[id].ok++;
  });
  for (const [id, r] of Object.entries(per)) {
    const pct = Math.round((r.ok / r.n) * 100);
    if (r.ok < r.n) record(id, pct >= 80 ? 79 : pct);
    else if (due.includes(id)) record(id, 100);
  }
}

export function DailyPage({ lessons, nav }: { lessons: LessonMap; nav: EnNav }) {
  const { t } = useT();
  const [round, setRound] = useState(0);
  const [mix, setMix] = useState(() => buildDaily(lessons, t));
  const [log, setLog] = useState<DailyLog>(loadDaily);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const today = ymd(new Date());

  return (
    <div className="max-w-3xl">
      <PageTitle title={t.dailyTitle} lead={t.dailyLead} mascot="think" />
      <div className="mt-6 flex items-center gap-3">
        <Card className="px-4 py-3">
          <div className="text-[13px] text-text-dim">{t.streak}</div>
          <div className="mt-1 font-display text-2xl font-medium tabular-nums">
            {currentStreak(log)} <small className="text-sm text-text-dim font-normal">{t.days}</small>
          </div>
        </Card>
        {log.last === today && <p className="text-sm text-text-dim">{t.todayDone}</p>}
      </div>

      {!mix.studied.length ? (
        <Card className="mt-6 p-6">
          <p className="text-text-dim">{t.nothing}</p>
          <button type="button" onClick={() => openLesson(nav, ORDER[0])} className={`${btnPrimary} mt-4`}>
            {t.startFirst} →
          </button>
        </Card>
      ) : (
        <>
          <p className="mt-6 mb-3 text-sm text-text-dim">{mix.due.length ? `${t.fromDue} ${mix.due.length}` : t.fromRecent}</p>
          <Practice
            key={round}
            items={mix.picked}
            onDone={(pct, correct, total, results) => {
              scoreDaily(mix.owner, results, mix.due);
              setLog(logDaily(pct));
              setResult({ correct, total });
            }}
            result={
              result && (
                <Card className="p-6">
                  <div className="font-display text-3xl font-medium tabular-nums">
                    {result.correct} / {result.total}
                  </div>
                  <p className="mt-2 text-text-dim">
                    {t.dailyDone} · {t.streak} {log.streak} {t.days}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => {
                        setMix(buildDaily(lessons, t));
                        setResult(null);
                        setRound((r) => r + 1);
                      }} className={btnSecondary}>
                      {t.anotherSet}
                    </button>
                    <button type="button" onClick={() => nav.go(enPath.map())} className={btnPrimary}>
                      {t.map} →
                    </button>
                  </div>
                </Card>
              )
            }
          />
        </>
      )}
    </div>
  );
}
