import clsx from 'clsx';
import { useRef, useState, type ReactNode } from 'react';
import { useT } from './i18n';
import { hasThai, plain, Rich } from './Rich';
import { say } from './speech';
import type { BuildQ, ChooseQ, FeelQ, Question } from './types';
import { btnPrimary, btnSecondary, Card, SayButton } from './ui';

const shuffle = <T,>(a: T[]): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ').trim();

/** Is a built sentence right? Same rule as the original: the answer or any listed alternative. */
export function buildIsRight(q: BuildQ, got: string) {
  return norm(got) === norm(plain(q.answer)) || (q.also ?? []).some((a) => norm(a) === norm(got));
}

function Why({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div role="status" className={clsx('mt-3 rounded-xl px-4 py-3 text-sm leading-relaxed border-l-[3px]', ok ? 'bg-[#eefaf2] border-correct' : 'bg-[#fdf0f0] border-wrong')}>
      {children}
    </div>
  );
}

function Options({ q, onAnswer }: { q: ChooseQ | FeelQ; onAnswer: (ok: boolean) => void }) {
  const { t } = useT();
  const [picked, setPicked] = useState<number | null>(null);
  const isEn = q.type === 'choose';
  return (
    <>
      <div className="grid gap-2">
        {q.options.map((o, k) => {
          const done = picked !== null;
          const right = done && k === q.answer;
          const wrong = done && k === picked && k !== q.answer;
          return (
            <button
              key={k}
              type="button"
              disabled={done}
              onClick={() => {
                setPicked(k);
                if (isEn) say(q.options[q.answer]);
                onAnswer(k === q.answer);
              }}
              className={clsx(
                'text-left rounded-xl border px-4 py-3 transition-colors',
                right ? 'border-correct bg-[#eefaf2]' : wrong ? 'border-wrong bg-[#fdf0f0]' : 'border-border bg-bg-card',
                !done && 'hover:border-border-strong hover:bg-bg-card-hover',
                done && !right && !wrong && 'opacity-60',
              )}
            >
              <span className="flex items-start gap-2">
                {right && <span className="text-correct" aria-hidden="true">✓</span>}
                {wrong && <span className="text-wrong" aria-hidden="true">✗</span>}
                <Rich text={o} en={isEn && !hasThai(o)} className={clsx(!(isEn && !hasThai(o)) && 'text-base')} />
              </span>
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <Why ok={picked === q.answer}>
          <b className="font-semibold">{picked === q.answer ? t.right : t.notyet}</b>
          {q.why && (
            <>
              {' · '}
              <Rich text={q.why} />
            </>
          )}
        </Why>
      )}
    </>
  );
}

function Build({ q, onAnswer }: { q: BuildQ; onAnswer: (ok: boolean) => void }) {
  const { t } = useT();
  const [bank] = useState(() => shuffle(q.words.map((w, i) => ({ w, i }))));
  const [slot, setSlot] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const done = result !== null;
  const tok = 'rounded-lg border border-border-strong bg-bg px-2.5 py-2 text-lg leading-none';
  return (
    <>
      <div
        className={clsx('min-h-[52px] p-2 rounded-xl border border-dashed flex flex-wrap gap-2 mb-3', result === null ? 'border-border-strong' : result ? 'border-correct' : 'border-wrong')}
        aria-label={t.build}
      >
        {slot.map((i) => (
          <button key={i} type="button" disabled={done} className={tok} onClick={() => setSlot((s) => s.filter((x) => x !== i))}>
            {q.words[i]}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {bank.map(({ w, i }) => (
          <button key={i} type="button" disabled={done || slot.includes(i)} className={clsx(tok, slot.includes(i) && 'opacity-25')} onClick={() => setSlot((s) => [...s, i])}>
            {w}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          className={btnPrimary}
          disabled={done || slot.length === 0}
          onClick={() => {
            const ok = buildIsRight(q, slot.map((i) => q.words[i]).join(' '));
            setResult(ok);
            onAnswer(ok);
          }}
        >
          {t.check}
        </button>
        {!done && slot.length > 0 && (
          <button type="button" className={btnSecondary} onClick={() => setSlot([])}>
            {t.clear}
          </button>
        )}
        <SayButton text={q.answer} />
      </div>
      {done && (
        <Why ok={!!result}>
          <b className="font-semibold">{result ? `${t.right} · ` : t.answer}</b>
          <Rich text={q.answer} en />
          {q.why && (
            <>
              <br />
              <Rich text={q.why} />
            </>
          )}
        </Why>
      )}
    </>
  );
}

/**
 * A practice round (lesson "Use it", Native Check, Daily Mix). When every item
 * is answered, `onDone` gets the score and per-item results; `result` is then
 * shown under the last item.
 */
export function Practice({ items, onDone, result }: { items: Question[]; onDone: (pct: number, correct: number, total: number, results: boolean[]) => void; result?: ReactNode }) {
  const { t } = useT();
  const results = useRef<boolean[]>([]);
  const [answered, setAnswered] = useState(0);
  const total = items.length;
  const label = { choose: t.choose, build: t.build, feel: t.feel };

  const answer = (i: number, ok: boolean) => {
    if (results.current[i] !== undefined) return;
    results.current[i] = ok;
    const n = results.current.filter((x) => x !== undefined).length;
    setAnswered(n);
    if (n === total) {
      const correct = results.current.filter(Boolean).length;
      onDone(Math.round((correct / total) * 100), correct, total, results.current.slice());
    }
  };

  return (
    <div className="space-y-4">
      {items.map((q, i) => (
        <Card key={i} className="p-5">
          <div className="text-xs text-text-dim mb-2">
            {t.qno}
            {i + 1} / {total} · {label[q.type]}
          </div>
          {q.type === 'feel' ? (
            <>
              <div className="flex items-center gap-3 mb-1">
                <Rich text={q.en} en />
                <SayButton text={q.en} />
              </div>
              {q.q && <Rich as="p" text={q.q} className="text-sm text-text-dim mb-3" />}
            </>
          ) : (
            <Rich as="p" text={q.q} className="text-base mb-3" />
          )}
          {q.type === 'build' ? <Build q={q} onAnswer={(ok) => answer(i, ok)} /> : <Options q={q} onAnswer={(ok) => answer(i, ok)} />}
        </Card>
      ))}
      {answered === total && result}
    </div>
  );
}
