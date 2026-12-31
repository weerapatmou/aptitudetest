import clsx from 'clsx';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/shared/Icon';
import { useT } from './i18n';
import { ACCENTS, hasAccent, sayLoop, stopSpeech } from './speech';
import { setAccent, useAccent, type Accent } from './store';
import { btnGhost, btnPrimary } from './ui';
import type { useRecorder } from './useRecorder';

const LABEL: Record<Accent, string> = { us: 'US', gb: 'UK', au: 'AU', mix: 'Mix' };

/** Re-render once the browser has loaded its voices (they arrive after first paint). */
function useVoicesReady() {
  const [, bump] = useState(0);
  useEffect(() => {
    const s = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
    if (!s) return;
    const on = () => bump((n) => n + 1);
    s.addEventListener?.('voiceschanged', on);
    return () => s.removeEventListener?.('voiceschanged', on);
  }, []);
}

/** US / UK / AU / Mix. Says so when the chosen accent has no voice installed. */
export function AccentPicker({ className }: { className?: string }) {
  const { t } = useT();
  const accent = useAccent();
  useVoicesReady();
  const missing = accent !== 'mix' && accent !== 'us' && !hasAccent(accent);
  const fewForMix = accent === 'mix' && ACCENTS.filter(hasAccent).length < 2;
  return (
    <div className={clsx('flex flex-wrap items-center gap-x-3 gap-y-1', className)}>
      <span className="text-sm text-text-dim">{t.accent}</span>
      <div role="radiogroup" aria-label={t.accent} className="inline-flex rounded-lg border border-border bg-bg-card p-0.5">
        {(['us', 'gb', 'au', 'mix'] as const).map((a) => (
          <button
            key={a}
            type="button"
            role="radio"
            aria-checked={accent === a}
            onClick={() => setAccent(a)}
            className={clsx('rounded-md px-2.5 h-8 text-sm', accent === a ? 'bg-text text-white font-medium' : 'text-text-dim hover:text-text')}
          >
            {LABEL[a]}
          </button>
        ))}
      </div>
      {(missing || fewForMix) && <span className="text-xs text-text-dim">{t.noAccentVoice}</span>}
    </div>
  );
}

/**
 * Loop ×N: the sentence N times with a pause after each one long enough to
 * say it back. In Mix every repeat comes in the next accent.
 */
export function LoopButton({ text, times = 3, design, rate, className }: { text: string; times?: number; design?: string; rate?: number; className?: string }) {
  const { t } = useT();
  const [rep, setRep] = useState(0);
  const cancel = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      cancel.current?.();
    },
    [],
  );
  // a new sentence stops the old loop
  useEffect(() => {
    cancel.current?.();
    cancel.current = null;
    setRep(0);
  }, [text]);
  const on = rep > 0;
  return (
    <button
      type="button"
      aria-pressed={on}
      title={t.loopHint}
      onClick={() => {
        if (on) {
          cancel.current?.();
          cancel.current = null;
          setRep(0);
          return;
        }
        cancel.current = sayLoop(text, times, { design, rate, onRep: setRep, onEnd: () => setRep(0) });
      }}
      className={clsx(btnGhost, on && '!text-accent', className)}
    >
      <Icon name="replay" />
      {on ? `${rep} / ${times}` : `${t.loop} ×${times}`}
    </button>
  );
}

/** Record · play mine · compare with the original · optional word check. */
export function RecordPanel({
  rec,
  target,
  onOriginal,
  checkDefault = false,
}: {
  rec: ReturnType<typeof useRecorder>;
  target: string;
  /** Play the original, then call `then` (compare: original → mine). Leave out to hide the compare button. */
  onOriginal?: (then: () => void) => void;
  checkDefault?: boolean;
}) {
  const { t } = useT();
  const [check, setCheck] = useState(checkDefault);
  const { heard } = rec;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (rec.recording) rec.stop();
            else {
              stopSpeech();
              void rec.start(target, check);
            }
          }}
          className={clsx(btnPrimary, '!h-10 !px-4 text-sm', rec.recording && 'gg-recording')}
        >
          <span className="gg-recdot" aria-hidden="true" />
          {rec.recording ? t.stop : t.rec}
        </button>
        <button type="button" onClick={rec.playMine} disabled={!rec.mine} className={btnGhost}>
          <Icon name="play" />
          {t.mine}
        </button>
        {onOriginal && (
          <button type="button" onClick={() => onOriginal(() => window.setTimeout(rec.playMine, 300))} disabled={!rec.mine} className={btnGhost}>
            {t.compare}
          </button>
        )}
      </div>
      {rec.statusMsg && <p className="text-sm text-wrong">{rec.statusMsg}</p>}
      <label className="flex items-start gap-2 text-sm text-text-dim">
        <input type="checkbox" checked={check} onChange={(e) => setCheck(e.target.checked)} className="mt-1 accent-[var(--color-accent)]" />
        {t.recog}
      </label>
      {heard &&
        (typeof heard === 'string' ? (
          <p className="text-sm text-text-dim">{heard}</p>
        ) : (
          <div className="text-sm">
            <small className="text-text-dim">
              {t.heard} “{heard.said}”
            </small>
            <div className="mt-1 flex flex-wrap gap-x-1.5">
              {heard.words.map((x, i) => (
                <span key={i} className={x.hit ? 'text-correct' : 'text-wrong line-through'}>
                  {x.w}
                </span>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
